// THE WAYS TO PLAY A CARD, AND WHAT THEY DO TO A DECK: FIRE's BURN, TOXIC's DUMP and REFILL (its part below, "DUMP AND REFILL"), WATER's RECYCLE ("RECYCLE"), ELECTRIC's DRAW and MOREWATT!'s MULTIPACK ("DRAW, MULTIPACK").
// BURN, AND THE THREE WAYS TO PLAY A FIRE CARD (the owner, 2026-12-26: "Another way to make [a fire] card would be like pay less energy to use it, and then it's gone forever"; "build Fire", of the
// agent's list, docs/CARD-REDESIGN.md §6.1). A card BURNED is gone for the rest of the battle: never in the discard pile, nothing brings it back; the next battle's deck has it again.
//   NORMAL      its full price; it goes to the discard pile
//   CHEAP       1 energy less (never more; nothing for a card already free), and it is BURNED
//   OVERLOADED  its full price, stronger, and it is BURNED
// One way at a time, never both. Which cards have them, whether CHEAP is one, and what OVERLOADED does: CARD_WAYS (approved: the three ways, the cards, no CHEAP on FLASHPOINT and FEED THE FIRE.
// HOW MUCH stronger OVERLOADED is on each: THE AGENT'S, PROVISIONAL). Fire's cards and Toxic's so far.
//   REFILL      (TOXIC's; the owner, 2026-12-26: "build Toxic", docs/CARD-REDESIGN.md §6.2) 1 energy more, and the card is shuffled back into its deck instead of going to the discard pile
//   the burn pile   a holder's `tc.gone` (ASH LEDGER's, js/cardbattle.js): energy and tactic cards out of the battle; `tc.burned`: how many of them its own side burned (NOTHING LEFT TO LOSE counts
//                   those; a card burned off its deck by the other side's FLASHPOINT is not one of them)
//   the way picked  `_cb.tc.way`: card id -> "cheap", "over" or "refill"; read by the cost (js/cardbattle.js cardBattleCost), by the play (_cbTcPlace) and by the hand; back to NORMAL once the card is played
//   a robot         picks for itself (js/circuitcards.js _ccWay), by the same table
// over: what of the card's own numbers it changes; face: its words then (js/cardface.js's markup); say: the same in a few words, on the button
const CARD_WAYS = {
    charge: { cheap: true, over: { mult: 1.75 }, say: "+75% damage", face: "<<This attack:>> {{+75%}} damage if it moved this round or last round." },
    hair_trigger: { cheap: true, over: { clean: true }, say: "acts first and loses nothing", face: "<<This round:>> it acts {{first}}. Its attack loses {{nothing}}." },
    on_a_roll: { cheap: true, over: { roll: 0.4 }, say: "+40% a knockout", face: "<<All battle:>> each knockout it makes gives its attacks {{+40%}} damage." },
    breakthrough: { cheap: true, over: { push: 2 }, say: "pushes 2 hexes", face: "<<This attack:>> [[PUSH]] the enemy {{2 hexes}}. It steps into the hex they left." },
    inferno_lash: { cheap: true, over: { turns: 3 }, say: "BURNING for 3 turns", face: "<<This attack:>> all fire damage. Each enemy hit is [[BURNING]] for {{3 turns}}." },
    res_ember_forge: { cheap: true, over: { resHit: 1.5, line: "EVERY FIRE CREATURE'S ATTACKS +50% (NOT A BRAWLER'S)" }, say: "+50% damage", face: "<<Both sides:>> fire followers' attacks do {{+50%}} damage, except Brawlers'." },
    flashpoint: { cheap: false, over: { turns: 3 }, say: "both statuses for 3 turns", face: "<<On a [[BURNING]] enemy:>> [[SHREDDED]] {{3 turns}}, fire spreads. Each burns {{1}} deck card." },
    feed_the_fire: { cheap: false, over: { feed: [0.9, 1.3] }, say: "+90%, or +130%", face: "<<This attack:>> burn a card in your hand for {{+90%}} damage, {{+130%}} if it was a FIRE card." },
    nothing_left_to_lose: { cheap: true, over: { pyre: 0.15, pyreMax: 0.9 }, say: "+15% each, up to +90%", face: "<<This attack:>> {{+15%}} damage for each card you have burned this battle, up to {{+90%}}." },
    // TOXIC: NORMAL or REFILL. None on REAP THE ROT (it would pay for itself and come back), BAD BATCH (one deck could empty the other by itself) or MIASMA (it stays all battle)
    seep: { refill: true }, fester: { refill: true }, linger: { refill: true }, contagion: { refill: true }, corrode: { refill: true }, virulence: { refill: true }, noxious_cloud: { refill: true }, expiration_date: { refill: true },
};
const CARD_WAY_WORD = { cheap: "CHEAP", over: "OVERLOADED", refill: "REFILL" };
function cardWayBurns(way) { return way === "cheap" || way === "over"; }   // (REFILL does not: its card goes back into the deck)
function cardPlayBurns(id, way) { return cardWayBurns(way) || !!(cardWaysOn() && CARD_CHANCE[id] && CARD_CHANCE[id].burns); }   // (a card BURNED once used, however it is played: one that RECYCLES)
function cardWaysOn() { return typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && cardBattleOneHand(); }
function cardWays(id) { return cardWaysOn() && Object.prototype.hasOwnProperty.call(CARD_WAYS, id) ? CARD_WAYS[id] : null; }
function cardWay(id) { const W = cardWays(id), T = _cb.tc, w = W && T && T.way ? T.way[id] : null; return w && W[w] ? w : ""; }   // (yours: "", "cheap", "over" or "refill")
function _cwPlanning() { return _cb.phase === "on" && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing; }
function cardWaySet(id, way) {   // the way picked for a card of your hand; true when it changed
    const W = cardWays(id), T = _cb.tc; if (!W || !_cwPlanning() || T.hand.indexOf(id) < 0 || (way && !W[way]) || cardWay(id) === way) return false;
    if (!T.way) T.way = {}; if (way) T.way[id] = way; else delete T.way[id]; if (_cb.ashPick && _cb.ashPick.id === id) _cb.ashPick = null; _cbRefresh(); return true;
}
function _cwReset(id) { if (_cb.tc && _cb.tc.way) delete _cb.tc.way[id]; }
function cardWayCost(way, n) { return way === "cheap" ? Math.max(0, n - 1) : way === "refill" ? n + 1 : n; }
// a card as it is played that way: its own table's row, with the way's numbers over it (`base`: the row it is, js/cardbattle.js _cbChanceId)
function cardWayCard(id, way) { const C = CARD_CHANCE[id], W = C && way && Object.prototype.hasOwnProperty.call(CARD_WAYS, id) ? CARD_WAYS[id] : null; return !W ? C : Object.assign({}, C, way === "over" ? W.over : null, { base: C, way }, way === "over" ? { fx: cardFacePlain(W.face) } : null); }
function cardWaySay(C) { return C && C.way ? " \u00b7 " + CARD_WAY_WORD[C.way] + (cardWayBurns(C.way) ? ", BURNED" : ", BACK INTO THE DECK") : ""; }   // (after its name in the banner and the log)

// ── BURNING ──
function _cbHolderOf(u) { return _cb.rob && _cb.foes && _cb.foes.indexOf(u) >= 0 ? _cb.rob : _cb; }   // (whose cards a creature's are: yours, or the robot's)
function cardBurned(H) { return H && H.tc ? H.tc.burned | 0 : 0; }
function cardBurnAdd(H, id) { const T = H.tc; (T.gone = T.gone || []).push(id); T.burned = (T.burned | 0) + 1; }   // (a card its own side burns, already out of its hand)
function cardBurnBack(H, id) { const T = H.tc, i = (T.gone || []).lastIndexOf(id); if (i >= 0) { T.gone.splice(i, 1); T.burned = Math.max(0, (T.burned | 0) - 1); } return i >= 0; }   // (its card taken back)
function cardBurnTop(H, n) {   // the top n cards of a deck burned, by the other side (energy or not); the cards, by name
    if (!H || !H.en || !H.tc || H.en.gives) return []; const P = _cbPileSync(H), out = [];
    for (let i = 0; i < n && P.length; i++) { const e = P.pop() === "e", id = e ? H.en.pool.pop() : H.tc.pool.pop(); (H.tc.gone = H.tc.gone || []).push(id); out.push(_cbDullName(e ? "energy" : "tactic", id)); }
    return out;
}
function cardBurnList(H) { const o = { energy: [], tactic: [] }; for (const id of (H && H.tc && H.tc.gone) || []) (typeof tacticIs === "function" && tacticIs(id) ? o.tactic : o.energy).push(id); return o; }
function cardIsFire(kind, id) { return kind === "energy" ? id === "fire" : typeof tacticElement === "function" && tacticElement(id) === "fire"; }
// FLASHPOINT (js/cardbattle.js _cbModHitOne, once an attack, after its fire has spread): the top card of the other side's deck burned for each enemy of its follower's on fire
function cardFlashBurn(source) {
    const T = _cb.turn; if (!source || _cb.flashAt === T) return 0; _cb.flashAt = T;
    return cardFoeBurn(source, _cbFoesOf(source).filter(e => e && !e.dead && e.health > 0 && e.burning > 0).length, "FLASHPOINT");
}
function cardFoeBurn(source, n, name) {   // one of a side's burns the top n cards of the other side's deck: said in the log, and over the one that did it; how many went (FLASHPOINT, CRUSHING TIDE)
    const H = cardFoeDeck(source), mine = H !== _cb, L = H && n > 0 ? cardBurnTop(H, n) : []; if (!L.length) return 0;
    _cbLogAdd(name + " \u00b7 " + L.length + (L.length === 1 ? " CARD" : " CARDS") + " OF " + (mine ? H.name + "'S" : "YOUR") + " DECK BURNED \u00b7 " + L.join(", "), mine ? "you" : "foe");
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: source.x, y: source.y, text: L.length + (L.length === 1 ? " CARD" : " CARDS") + " BURNED", color: "#ff8844", size: 14, life: 70, vy: -0.04 });
    return L.length;
}
// what a MODIFY card's hit is multiplied by, for the card that counts the burned (NOTHING LEFT TO LOSE); js/cardbattle.js _cbModsMerge
function cardPyreMult(C, source) { return C.pyre > 0 ? 1 + Math.min(C.pyreMax, C.pyre * cardBurned(_cbHolderOf(_cbFrom(source)))) : 1; }

// ── DUMP AND REFILL (TOXIC; the owner, 2026-12-26: "build Toxic", of the agent's draft, docs/CARD-REDESIGN.md §6.2) ──
//   DUMP n     the top n cards of the OTHER side's deck go to its discard pile, energy or tactic, named in the log for both to see. An empty deck: nothing to dump, and no defeat
//   REFILL     yours waits in `tc.back` while you still plan (so RESET and UNDO give it back: no card you draw meanwhile can be it) and is shuffled in as your round plays out; a robot's goes in at once
function cardDeckIn(H, kind, id) {   // a card ("e" energy, "t" tactic) into a deck, at a place of chance: the deck's order and its two lists kept in step
    const P = _cbPileSync(H), k = Math.floor(_cbRnd() * (P.length + 1)); let n = 0; for (let i = 0; i < k; i++) if (P[i] === kind) n++;
    P.splice(k, 0, kind); (kind === "e" ? H.en.pool : H.tc.pool).splice(n, 0, id);
}
function cardRefillIn(H, id) { cardDeckIn(H, "t", id); }
function cardRefillFlush(H) { const T = H && H.tc; if (!T || !T.back || !T.back.length) return; const L = T.back; T.back = []; for (const id of L) cardRefillIn(H, id); }
function cardDumpTop(H, n) {   // the top n cards of a deck to its discard pile; the cards, by name
    if (!H || !H.en || !H.tc || H.en.gives) return []; const P = _cbPileSync(H), out = [];
    for (let i = 0; i < n && P.length; i++) { const e = P.pop() === "e", id = e ? H.en.pool.pop() : H.tc.pool.pop(); (e ? H.en.used : H.tc.used).push(id); out.push(_cbDullName(e ? "energy" : "tactic", id)); }
    return out;
}
function cardFoeDeck(u) { return !cardWaysOn() ? null : _cb.foes && _cb.foes.indexOf(u) >= 0 ? _cb : _cb.rob || null; }   // (the other side's cards, from one of a side's creatures; an enemy with no deck: null)
function cardDump(source, n, name) {   // one of a side's makes the other side dump: said in the log, and over the one that did it; how many went
    const H = cardFoeDeck(source), L = n > 0 ? cardDumpTop(H, n) : []; if (!L.length) return 0; const mine = H !== _cb, w = L.length + (L.length === 1 ? " CARD" : " CARDS");
    _cbLogAdd(name + " \u00b7 " + w + " OF " + (mine ? H.name + "'S" : "YOUR") + " DECK DUMPED \u00b7 " + L.join(", "), mine ? "you" : "foe");
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: source.x, y: source.y, text: (mine ? "" : "YOUR DECK: ") + w + " DUMPED", color: "#a8ff4a", size: 14, life: 80, vy: -0.04 });
    return L.length;
}
// a MODIFY card that dumps (SEEP): once an attack, however many it hits, as its first blow lands (js/cardbattle.js _cbModHit; L: every card on the attack)
function cardDumpHit(source, L) {
    const D = L.filter(C => C && C.dump > 0 && !C.off), T = _cb.turn; if (!D.length || !source || (_cb.dumpAt && _cb.dumpAt.T === T && _cb.dumpAt.u === source)) return 0;
    _cb.dumpAt = { T, u: source }; return cardDump(source, D.reduce((n, C) => n + C.dump, 0), D[0].name);
}
function cardDumpWhy(f) { const H = cardFoeDeck(f); return !H || !H.en || H.en.gives ? "THIS ENEMY HAS NO DECK" : !_cbPileLeft(H) ? "THE ENEMY'S DECK IS EMPTY" : ""; }   // (BAD BATCH with nothing to dump: refused, never wasted)
// EXPIRATION DATE: what its hit is multiplied by, for the cards in the other side's discard pile as it lands (js/cardbattle.js _cbModsMerge)
function cardDiscardN(H) { if (!H) return 0; const D = _cbDiscardOf(H); return D.energy.length + D.tactic.length; }
function cardExpireMult(C, source) { return C.expire > 0 ? 1 + Math.min(C.expireMax, C.expire * cardDiscardN(cardFoeDeck(_cbFrom(source)))) : 1; }

// ── RECYCLE (WATER; the owner, 2026-12-26: "Build water.", of the agent's draft, docs/CARD-REDESIGN.md §6.3) ──
//   RECYCLE n  n cards of its own side's discard pile, energy or tactic, picked at random, back into its deck, each at a place of chance; named in the log for both to see. A card BURNED never
//              comes back, and a card that recycles is burned once used (`burns`, js/cardbattle.js CARD_CHANCE), so no pile goes round and round
//   YOURS THIS ROUND  what you played or paid this round and could still take back (UNDO, RESET) is not picked: taken back, it would be in your hand and in your deck. The card's own price can be
function cardRecyclable(H) {   // the cards of a discard pile that may come back: [kind, id], oldest first
    if (!H || !H.en || !H.tc || H.en.gives || !cardWaysOn()) return []; const D = _cbDiscardOf(H), en = D.energy.slice(), tc = D.tactic.slice(), cut = (L, x) => { const i = L.lastIndexOf(x); if (i >= 0) L.splice(i, 1); };
    if (H === _cb && !_cb.playing) { for (const q of _cb.tcPlaced || []) if (!q.used) { cut(tc, q.id); for (const el of q.paid || []) cut(en, el); } for (const o of _cb.orders || []) for (const el of o.paid || []) cut(en, el); }
    return en.map(el => ["e", el]).concat(tc.map(id => ["t", id]));
}
function cardRecycleTake(H, n) {   // n of them back into its deck; the cards, by name
    const all = cardRecyclable(H), out = []; _cbShuffle(all);
    for (const [k, id] of all.slice(0, n)) { const e = k === "e", L = e ? H.en.used : H.tc.used, i = L.lastIndexOf(id); if (i < 0) continue; L.splice(i, 1); cardDeckIn(H, k, id); out.push(_cbDullName(e ? "energy" : "tactic", id)); }
    return out;
}
function cardRecycle(source, n, name) {   // one of a side's recycles its own side's cards: said in the log, and over it; how many came back
    const H = _cbHolderOf(source), L = n > 0 ? cardRecycleTake(H, n) : []; if (!L.length) return 0; const mine = H === _cb, w = L.length + (L.length === 1 ? " CARD" : " CARDS");
    _cbLogAdd(name + " \u00b7 " + w + " BACK INTO " + (mine ? "YOUR" : H.name + "'S") + " DECK \u00b7 " + L.join(", "), mine ? "you" : "foe");
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: source.x, y: source.y, text: w + " RECYCLED", color: "#5fb4ff", size: 14, life: 80, vy: -0.04 });
    return L.length;
}
function cardRecycleWhy(f) { return cardRecyclable(_cbHolderOf(f)).length ? "" : !cardWaysOn() || !cardDiscardN(_cbHolderOf(f)) ? "YOUR DISCARD PILE IS EMPTY" : "ONLY THIS ROUND'S CARDS ARE IN YOUR DISCARD PILE"; }   // (SPRING TIDE with nothing to bring back: refused, never wasted)
// HIGH WATER: what its hit is multiplied by, for the cards in its own side's deck as it lands (js/cardbattle.js _cbModsMerge); a card played as REFILL this round is in the deck by then
function cardFullN(H) { return H ? _cbPileLeft(H) + ((H.tc && H.tc.back) || []).length : 0; }
function cardFullMult(C, source) { return C.full > 0 ? 1 + Math.min(C.fullMax, C.full * cardFullN(_cbHolderOf(_cbFrom(source)))) : 1; }

// ── DRAW, MULTIPACK AND THE ROUND'S CARDS (ELECTRIC; the owner, 2026-12-26: "build Electric", of the agent's draft, docs/CARD-REDESIGN.md §6.4) ──
//   DRAW n     the top n cards of its own side's deck, energy or tactic, into its hand; what does not fit in the hand stays on the deck. KINDLE and CAPACITOR draw as they are played (never taken
//              back: the cards are seen), ATTUNE and LIVE FEED as the attack lands, for the next round (a miss draws nothing). Yours are named in the log; a robot's are only counted
//   MULTIPACK  MOREWATT!'s (js/cardmakers.js): the SECOND of its cards a side plays in a round costs 1 less (never under 0), a TEAM card too. On its own, no button. A card that is free is a card
//              played all the same. The first taken back, the second is no longer the second: its 1 energy is paid then, or, with none to pay, the first stays
//   THE ROUND'S CARDS  `tc.rnd`: every tactic card a side has played this round, in order ({ id, pack, second, off }); CHAIN REACTION counts them as its attack lands, so those played after it too
function _cwRoundKey() { return (_cb.fights || 0) * 1e4 + (_cb.round | 0); }
function cardRound(H) { const T = H && H.tc; if (!T) return []; if (!T.rnd || T.rnd.r !== _cwRoundKey()) T.rnd = { r: _cwRoundKey(), L: [] }; return T.rnd.L; }
function cardIsPack(id) { return typeof cardMakerOf === "function" && cardMakerOf(id) === "morewatt"; }
function cardPackIs(H, id) { if (!cardWaysOn() || !cardIsPack(id)) return false; const L = cardRound(H).filter(c => c.pack); return L.length > 0 && !L.some(c => c.second); }   // (this card, played now, is the second)
let _cwNoPack = false;
function cardPackCut(H, id, n) { return n > 0 && !_cwNoPack && cardPackIs(H, id) ? n - 1 : n; }
function cardPackOff(f, id) { const n = cardBattleCost(f, "chance", id); _cwNoPack = true; try { return cardBattleCost(f, "chance", id) - n; } finally { _cwNoPack = false; } }   // (what MULTIPACK takes off it on this follower)
function cardTeamCost(H, id) { return cardPackCut(H, id, tacticCost(id)); }   // (a TEAM card's cost, yours or a robot's)
function cardRoundAdd(H, id, off) { const L = cardRound(H), c = { id, pack: cardIsPack(id), second: cardPackIs(H, id), off: off | 0 }; L.push(c); if (typeof cardD8Add === "function") cardD8Add(H, id, 1);   /* (BULK BUY counts DOUBLE EIGHT's cards played this battle: js/cardbudget.js) */ return c; }
function cardRoundBack(H, id, c) { const L = cardRound(H); let i = c ? L.indexOf(c) : -1; if (!c) for (let k = L.length - 1; k >= 0 && i < 0; k--) if (L[k].id === id) i = k; if (i >= 0) { L.splice(i, 1); if (typeof cardD8Add === "function") cardD8Add(H, id, -1); } }
function cardPackOwes(c) { if (!c || !c.pack || c.second) return null; const L = cardRound(_cb).filter(x => x.pack && x !== c); return L.length === 1 && L[0].second ? L[0] : null; }   // (the card that would no longer be the second, this one taken back)
function cardPackSettle(d) {   // it is no longer the second: its 1 energy paid now, given back with it if it is taken back too; what to say
    if (!d) return ""; const off = d.off; d.second = false; d.off = 0; if (!off) return ""; const got = _cbTeamPay(1, null), q = (_cb.tcPlaced || []).find(r => r.rnd === d); if (!got.length) return "";
    if (q) { const P = q.paid || (q.paid = []); P.hand = P.hand || []; P.splice(P.hand.length, 0, got[0]); P.hand.push(got[0]); }
    return " \u00b7 " + CARD_CHANCE[d.id].name + " NOW COSTS ITS FULL PRICE: 1 ENERGY PAID";
}
function cardDraw(source, n, name) {   // one of a side's draws for its side: said in the log, and over it; how many came
    const H = _cbHolderOf(_cbFrom(source)), mine = H === _cb, L = []; if (!(n > 0) || !cardBattleDeckOn() || !H.en || !H.tc || H.en.gives) return 0;
    for (let i = 0; i < n; i++) { const t = _cbPileTop(H); if (!t || !_cbPileDraw(H, 1)) break; L.push(_cbDullName(t.kind, t.id)); } if (!L.length) return 0; const w = L.length + (L.length === 1 ? " CARD" : " CARDS");
    _cbLogAdd(name + " \u00b7 " + (mine ? w + " DRAWN \u00b7 " + L.join(", ") : H.name + " DRAWS " + w), mine ? "you" : "foe");
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: source.x, y: source.y, text: "+" + w, color: "#ffe733", size: 14, life: 70, vy: -0.04 });
    return L.length;
}
function cardDrawSay(H, k, n) { return k < n ? k + " DRAWN: " + (_cbPileLeft(H) ? "THE HAND IS FULL" : "THE DECK IS EMPTY") : k + (k === 1 ? " CARD" : " CARDS") + " DRAWN"; }
// the MODIFY cards that draw, as a blow of the attack lands on `target` (js/cardbattle.js _cbModHit; L: every card on the attack): ATTUNE once an attack, LIVE FEED once for each enemy, 3 at most
function cardDrawHit(source, L, target) {
    const S = L.filter(C => C && !C.off && (C.hitDraw > 0 || C.feedDraw > 0)), T = _cb.turn; if (!S.length || !source || !target) return 0;
    let D = _cb.drawAt; if (!D || D.T !== T || D.u !== source) D = _cb.drawAt = { T, u: source, hit: new Set() }; if (D.hit.has(target)) return 0; D.hit.add(target); const k = D.hit.size; let n = 0;
    for (const C of S) n += cardDraw(source, (C.hitDraw > 0 && k === 1 ? C.hitDraw : 0) + (C.feedDraw > 0 && k <= C.feedDraw ? 1 : 0), C.name); return n;
}
// CHAIN REACTION: what its hit is multiplied by, for the other tactic cards its side played this round (js/cardbattle.js _cbModsMerge)
function cardChainMult(C, source) { return C.chain > 0 ? 1 + Math.min(C.chainMax, C.chain * Math.max(0, cardRound(_cbHolderOf(_cbFrom(source))).length - 1)) : 1; }

// ── FEED THE FIRE: the card to burn, picked ── (as ASH LEDGER's: let go on one of its follower's attacks it waits, every other card of the hand shows BURN; a tap on one burns it and the card is played.
// Its own chip, or letting it go there again, puts it away; so does END TURN)
function cardFeedArm(f, id, foe, on, say) {   // (js/cardbattle.js _cbTcPlace, once everything else about the card is in order)
    const P = _cb.ashPick; if (P && P.id === id && P.f === f && P.on === on && P.round === _cb.round) { _cb.ashPick = null; return say(CARD_CHANCE[id].name + " PUT AWAY"); }
    if (!_cb.tc.hand.some(x => x !== id && x !== "shuffle") && !_cb.en.hand.length) return say("NO OTHER CARD TO BURN");
    _cb.ashPick = { f, round: _cb.round, id, foe, on }; say("TAP BURN ON A CARD"); return true;
}
function cardFeedPick(kind, id) {   // a BURN chip tapped while FEED THE FIRE waits
    const P = _cb.ashPick; if (!P || !P.id) return false; if (P.round !== _cb.round || !_cwPlanning()) { _cb.ashPick = null; return false; }
    if (id === P.id) { _cb.ashPick = null; _cbRefresh(); return true; }   // (its own chip: put away)
    const L = kind === "energy" ? _cb.en.hand : _cb.tc.hand, i = L.indexOf(id); if (i < 0 || id === "shuffle") return false;
    L.splice(i, 1); cardBurnAdd(_cb, id); _cb.ashPick = null; _cb.feeding = { kind, id, fire: cardIsFire(kind, id) }; let done = false;
    try { done = _cbTcPlace(P.f, P.id, P.foe, P.on); } finally { _cb.feeding = null; }
    if (!done) { cardBurnBack(_cb, id); (kind === "energy" ? _cb.en.hand : _cb.tc.hand).splice(i, 0, id); _cb.ashPick = P; _cbRefresh(); }   // (it cannot be paid without that card: the card back in its place, another may be picked)
    return done;
}
function cardFeedCard(C, fed) { return !C || !C.feed || !fed ? C : Object.assign({ base: C }, C, { mult: 1 + C.feed[fed.fire ? 1 : 0], fed }); }
function cardBurnPicking() { const P = _cb.ashPick; return P && P.round === _cb.round && _cwPlanning() ? (P.id || "ash_ledger") : ""; }   // (the card that waits for one to burn: the hand shows BURN chips, js/cardfan.js)

// ── ON THE SCREEN ── the three ways as buttons at the top of the risen card's pop-out (js/cardinfo.js), and the way picked marked on the card itself (js/cardfan.js)
function cardWaysHTML(id, f) {
    const W = cardWays(id); if (!W || !_cwPlanning() || _cb.tc.hand.indexOf(id) < 0) return ""; const now = cardWay(id), T = _cb.tc; let n;
    if (f) { const w = T.way && T.way[id]; if (T.way) delete T.way[id]; n = cardBattleCost(f, "chance", id); if (w) T.way[id] = w; } else n = tacticCost(id);
    const b = (way, name, what, c, off) => '<button type="button" class="cw-b ' + (way || "normal") + (now === way ? " on" : "") + '" data-way="' + way + '" aria-pressed="' + (now === way) + '"' + (off ? " disabled" : "") + "><b>" + name + '</b><i>' + (c ? c : "FREE") + "</i><span>" + what + "</span></button>";
    return '<div class="cw-row" role="group" aria-label="How to play it">' + b("", "NORMAL", "then to your discard pile", n) + (W.refill ? b("refill", "REFILL", "1 energy more, back into your deck", cardWayCost("refill", n)) : "") + (W.cheap ? b("cheap", "CHEAP", n > 0 ? "1 energy less, <u>card burned</u>" : "it is free already", cardWayCost("cheap", n), !(n > 0)) : "")
        + (W.over ? b("over", "OVERLOAD", W.say + ", <u>card burned</u>", n) : "") + "</div>";
}
function cardWaysWire(el, id) {
    const R = el && el.querySelector ? el.querySelector(".cw-row") : null; if (!R) return;
    R.addEventListener("click", ev => { const b = ev.target && ev.target.closest ? ev.target.closest(".cw-b") : null; if (!b || b.disabled) return; if (cardWaySet(id, b.getAttribute("data-way")) && typeof _cf !== "undefined" && _cf) { _cf.key = ""; cardBattleScreen(); } });
}
function cardWayFace(d, id) {   // a card of the hand drawn as it will be played: its price, its words, a mark on it
    const w = cardWay(id); if (!w || !d.querySelector) return; d.classList.add("cf-way-" + w);
    const g = d.querySelector(".fc-cost b"); if (g && w !== "over") { const n = cardWayCost(w, tacticCost(id)); g.textContent = n ? String(n) : "FREE"; if (g.parentNode.classList) g.parentNode.classList.toggle("free", !n); }
    const x = d.querySelector(".fc-fx"), fc = CARD_WAYS[id].face; if (x && w === "over") x.innerHTML = typeof _cfFaceWords === "function" ? _cfFaceWords(id, fc) : cardFaceFx(fc);
    const t = document.createElement("i"); t.className = "cf-way"; t.textContent = CARD_WAY_WORD[w]; d.appendChild(t);
}
function cardPackFace(d, id, f) {   // the card of the hand that MULTIPACK makes cheaper now: its price, and the mark that says why (f: the follower whose cards are shown, or none)
    if (!d.querySelector || !cardPackIs(_cb, id)) return; const C = CARD_CHANCE[id], n = f && !C.team ? cardBattleCost(f, "chance", id) : cardPackCut(_cb, id, tacticClassCard(id) ? 0 : tacticCost(id)); if (f && !C.team ? !cardPackOff(f, id) : tacticClassCard(id) || !tacticCost(id)) return;
    d.classList.add("cf-way-pack"); const g = d.querySelector(".fc-cost b"); if (g) { g.textContent = n ? String(n) : "FREE"; if (g.parentNode.classList) g.parentNode.classList.toggle("free", !n); }
    for (const x of d.querySelectorAll(".fc-foot span")) if (/^1 of the \d must be/.test(x.textContent)) x.innerHTML = x.innerHTML.replace(/^1 of the \d/, "1 of the " + n);   // (JOLT, DOUBLE TIME: the lower price in its foot too)
    const t = document.createElement("i"); t.className = "cf-way"; t.textContent = "MULTIPACK \u22121"; d.appendChild(t);
}
function cardWayCould(f, id, live) {   // a card its follower could play CHEAP though not at its full price: shown among its cards, so CHEAP can be picked
    const W = cardWays(id), T = _cb.tc; if (!W || !W.cheap || cardWay(id) === "cheap" || !f) return false; if (!T.way) T.way = {}; const was = T.way[id]; T.way[id] = "cheap"; try { return _cfMayPlay(f, "chance", id, live, null); } finally { if (was) T.way[id] = was; else delete T.way[id]; }
}
