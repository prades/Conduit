// THE WAYS TO PLAY A CARD, AND WHAT THEY DO TO A DECK: FIRE's BURN, TOXIC's DUMP and REFILL (its part below, "DUMP AND REFILL"), WATER's RECYCLE ("RECYCLE"), ELECTRIC's DRAW and MOREWATT!'s MULTIPACK ("DRAW, MULTIPACK"), ICE's ON ICE and KELVIN+CROSS's REFUND ("ON ICE AND REFUND"), FLUX's TRADE and ELSEWHERE's NEVER HERE ("TRADE AND NEVER HERE"), BLOSSOM's RECYCLE you pick ("A RECYCLE YOU PICK"), GROUND's DIG ("DIG"), ROCK's cards for what is in your discard pile ("ROCK").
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
    // ROCK's four and the older ones of GRUDGE HEAVY's: no CHEAP (the owner, 2026-12-27: "build Rock"; docs/CARD-REDESIGN.md §6.10). Not QUICK STEP: a second turn, stronger, would be too much
    heavy_load: { over: { haul: 0.08, haulMax: 1.2 }, say: "+8% each, up to +120%", face: "<<This attack:>> {{+8%}} damage for each card in your discard pile, up to {{+120%}}." },
    dump_truck: { over: { push: 2 }, say: "pushes 2 hexes", face: "[[DUMP]] {{4}} cards of your own deck. [[PUSH]] every enemy in {{2 hexes}} back {{2 hexes}}." },
    wrecking_ball: { over: { mult: 2.5 }, say: "2.5 times the damage", face: "<<This attack:>> {{2.5 times}} the damage. [[BURN]] the {{6}} oldest cards of your discard pile." },
    landslide: { over: { slideEach: 0.12, slideMax: 1.5 }, say: "12% a card, up to 1.5 basic hits", face: "Enemies in {{3 hexes}}: {{12%}} of a basic hit per card in your discard pile. [[BURN]] {{1}} of theirs each." },
    raw_power: { over: { mult: 1.75 }, say: "+75% damage", face: "<<This attack:>> {{+75%}} damage. <<But:>> it causes {{no}} status." },
    tag_team: { over: { tag: 1.75 }, say: "+75% on the next attack", face: "<<This attack:>> tags each enemy hit. <<This round:>> your next attack on one does {{+75%}}." },
    temper: { over: { temper: 2 }, say: "+0.5", face: "The dice face it is showing: {{+0.5}} until it rolls again." },
    for_the_fallen: { over: { teamFallen: 0.4 }, say: "+40% for each", face: "<<This round:>> your attacks do {{+40%}} for each follower you have lost." },
    shoulder_to_shoulder: { over: { teamShoulder: 0.4 }, say: "+40%, spread hits still +25%", face: "<<This round:>> yours beside an ally do {{+40%}}. <<But:>> spread hits on yours do {{+25%}}." },
    nothing_left_to_lose: { cheap: true, over: { pyre: 0.15, pyreMax: 0.9 }, say: "+15% each, up to +90%", face: "<<This attack:>> {{+15%}} damage for each card you have burned this battle, up to {{+90%}}." },
    // EACH COMPANY IN TWO OR THREE ELEMENTS (the owner, 2026-12-28; docs/CARD-REDESIGN.md §6.14): a company's own way goes with its list (js/cardmakers.js): OVERLOAD for GRUDGE HEAVY's (ROCK BOTTOM, HURL, PRECISION CUT and BLOOD
    // THINNER theirs now: how much stronger is THE AGENT'S, PROVISIONAL), REFILL for HONEYBANE's (the last lines). A card that left GRUDGE HEAVY has no OVERLOAD any more, one that left HONEYBANE no REFILL. FIRE's keep the element's own ways,
    // whoever makes them (FIREWALL and CAUTERIZE burn a card already: no CHEAP, as FEED THE FIRE)
    rock_bottom: { over: { mult: 1.5, bottom: 2.5 }, say: "+50%, or 2.5 times", face: "<<This attack:>> {{+50%}} damage. If your deck is empty: {{2.5 times}}." },
    hurl: { over: { feed: [0.5, 0.5] }, say: "+50% damage", face: "<<This attack:>> discard another card of your hand for {{+50%}} damage." },
    precision_cut: { over: { turns: 5 }, say: "BLEEDING for 5 turns", face: "<<This attack:>> each enemy hit is [[BLEEDING]] for {{5 turns}}." },
    blood_thinner: { over: { thin: 3 }, say: "3 turns longer", face: "Every [[BLEEDING]] enemy bleeds {{3 turns}} longer." },
    firewall: { over: { firewall: 3 }, say: "BURNING for 3 turns", face: "[[BURN]] a card of your hand. <<This block:>> the first hit does {{no}} damage, its attacker is [[BURNING]] {{3 turns}}." },
    heat_seeker: { cheap: true, over: { mult: 1.8 }, say: "+80% damage", face: "<<On a [[BURNING]] enemy:>> this attack cannot miss and does {{+80%}} damage." },
    cauterize: { over: { care: 0.4 }, say: "heals 40%", face: "[[BURN]] a card of your hand. It heals {{40%}} health and loses every harmful status." },
    // METAL's (2026-12-28, §6.11): GRUDGE HEAVY's two, OVERLOAD and no CHEAP
    battering_ram: { over: { ram: 0.2, ramMax: 1 }, say: "+20% a PLATE, up to +100%", face: "<<This attack:>> {{+20%}} damage for each [[PLATE]] on it, up to {{+100%}}. It keeps them." },
    shrapnel: { over: { shrapEach: 0.35 }, say: "35% of a basic hit a PLATE", face: "Its [[PLATES]] fly off: {{35%}} of a basic hit each. [[BLEEDING]] {{2 turns}}. [[BURN]] {{1}} card for each enemy." },
    // TOXIC: NORMAL or REFILL. None on REAP THE ROT (it would pay for itself and come back), BAD BATCH (one deck could empty the other by itself) or MIASMA (it stays all battle)
    seep: { refill: true }, fester: { refill: true }, linger: { refill: true }, contagion: { refill: true }, virulence: { refill: true }, noxious_cloud: { refill: true }, expiration_date: { refill: true },
    // HONEYBANE's other cards (BLOSSOM, 2026-12-27; docs/CARD-REDESIGN.md §6.8), and the four that came to it (§6.14). None on RESTORE (up to 3 energy: it would pay for itself for ever), EARLY BLOOM, SECOND SPRING and WASH AWAY (BURNED) or GREENHOUSE (it stays all battle)
    // THIRTEEN CARDS (2027-01-02, js/companycards.js): their companies' own ways. None on HIGH DOSE and REORDER (back in the deck, the one brings the other round for ever), CALIBRATE (ELECTRIC has none) or CRYOSTASIS
    pedal_down: { over: { pedal: 0.55 }, say: "+55% each", face: "<<This attack:>> [[BURN]] the rest of your hand. {{+55%}} damage for each card burned." },   // (BLAZE's own; no CHEAP: it is all in, or not)
    full_throttle: { cheap: true, over: { throttle: 0.5 }, say: "+50% each", face: "<<This attack:>> {{+10%}} damage, and {{+50%}} for each other GRUDGE HEAVY card on it." },
    grudge_match: { over: { mult: 1.25 }, say: "+25% damage", face: "<<This attack:>> {{+25%}} damage. If it knocks an enemy out, its other GRUDGE HEAVY cards come back to your hand." },
    double_shift: { over: { double: 2 }, say: "two cards work twice", face: "{{Two}} other GRUDGE HEAVY cards on this attack work {{twice}}. <<Alone:>> nothing." },
    double_tap: { cheap: true, over: { tap: 0.75 }, say: "the second hit for three quarters", face: "<<This attack:>> with {{1}} other KELVIN+CROSS card on it, it hits {{again}} for {{75%}}. <<Alone:>> nothing." },
    time_release: { refill: true },
    mend: { refill: true }, cleanse: { refill: true }, bloom_burst: { refill: true }, late_bloom: { refill: true }, handoff: { refill: true }, perennial: { refill: true },
    corrode: { refill: true }, heavy_petal: { refill: true }, stand_firm: { refill: true }, breakwater: { refill: true },
};
const CARD_WAY_WORD = { cheap: "CHEAP", over: "OVERLOADED", refill: "REFILL", here: "FROM THE DISCARD PILE" };   // (here: NEVER HERE, below; never picked with a button)
function cardWayBurns(way) { return way === "cheap" || way === "over" || way === "here"; }   // (REFILL does not: its card goes back into the deck)
function cardPlayBurns(id, way) { return cardWayBurns(way) || !!(cardWaysOn() && CARD_CHANCE[id] && CARD_CHANCE[id].burns); }   // (a card BURNED once used, however it is played: one that RECYCLES)
function cardWaysOn() { return typeof cardBattleDeckOn === "function" && cardBattleDeckOn() && cardBattleOneHand(); }
function cardWays(id) { return cardWaysOn() && Object.prototype.hasOwnProperty.call(CARD_WAYS, id) ? CARD_WAYS[id] : null; }
function cardWay(id) { if (cardHereOut(_cb, id)) return "here"; const W = cardWays(id), T = _cb.tc, w = W && T && T.way ? T.way[id] : null; return w && W[w] ? w : ""; }   // (yours: "", "cheap", "over" or "refill"; "here": the one out of your discard pile, played before any other of it)
function _cwPlanning() { return _cb.phase === "on" && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing; }
function cardWaySet(id, way) {   // the way picked for a card of your hand; true when it changed
    const W = cardWays(id), T = _cb.tc; if (!W || !_cwPlanning() || T.hand.indexOf(id) < 0 || (way && !W[way]) || cardWay(id) === way) return false;
    if (!T.way) T.way = {}; if (way) T.way[id] = way; else delete T.way[id]; if (_cb.ashPick && _cb.ashPick.id === id) _cb.ashPick = null; _cbRefresh(); return true;
}
function _cwReset(id) { if (_cb.tc && _cb.tc.way) delete _cb.tc.way[id]; }
function cardWayCost(way, n) { return way === "cheap" ? Math.max(0, n - 1) : way === "refill" ? n + 1 : n; }
// a card as it is played that way: its own table's row, with the way's numbers over it (`base`: the row it is, js/cardbattle.js _cbChanceId)
function cardWayCard(id, way) { if (way === "here" && CARD_CHANCE[id]) return Object.assign({}, CARD_CHANCE[id], CARD_CHANCE[id].here || null, { base: CARD_CHANCE[id], way }, CARD_CHANCE[id].hereFace ? { fx: cardFacePlain(CARD_CHANCE[id].hereFace) } : null); const C = CARD_CHANCE[id], W = C && way && Object.prototype.hasOwnProperty.call(CARD_WAYS, id) ? CARD_WAYS[id] : null; return !W ? C : Object.assign({}, C, way === "over" ? W.over : null, { base: C, way }, way === "over" ? { fx: cardFacePlain(W.face) } : null); }
function cardWaySay(C) { return C && C.way ? " \u00b7 " + CARD_WAY_WORD[C.way] + (cardWayBurns(C.way) ? ", BURNED" : ", BACK INTO THE DECK") : ""; }   // (after its name in the banner and the log)

// ── BURNING ──
function _cbHolderOf(u) { return _cb.rob && _cb.foes && _cb.foes.indexOf(u) >= 0 ? _cb.rob : _cb; }   // (whose cards a creature's are: yours, or the robot's)
function cardBurned(H) { return H && H.tc ? H.tc.burned | 0 : 0; }
function cardBurnAdd(H, id) { const T = H.tc; (T.gone = T.gone || []).push(id); T.burned = (T.burned | 0) + 1; }   // (a card its own side burns, already out of its hand)
function cardBurnBack(H, id) { const T = H.tc, i = (T.gone || []).lastIndexOf(id); if (i >= 0) { T.gone.splice(i, 1); T.burned = Math.max(0, (T.burned | 0) - 1); } return i >= 0; }   // (its card taken back)
function cardBurnTop(H, n) {   // the top n cards of a deck burned, by the other side (energy or not); the cards, by name
    if (!H || !H.en || !H.tc || H.en.gives) return []; const P = _cbPileSync(H), out = [];
    for (let i = 0; i < n && P.length; i++) { const e = P.pop() === "e", id = e ? H.en.pool.pop() : H.tc.pool.pop(); (H.tc.gone = H.tc.gone || []).push(id); out.push(_cbDullName(e ? "energy" : "tactic", id)); }
    if (out.length && typeof instinctResult === "function") instinctResult(_instOther(H), "status");   // (ARCHETYPES, js/cardbattle.js: a card of a deck burned by the other side is that side's STATUS, since SABOTAGE was merged into it)
    return out;
}
function cardBurnList(H) { const o = { energy: [], tactic: [] }; for (const id of (H && H.tc && H.tc.gone) || []) (typeof tacticIs === "function" && tacticIs(id) ? o.tactic : o.energy).push(id); return o; }
function cardIsFire(kind, id) { return kind === "energy" ? energyIs(id, "fire") : typeof tacticElement === "function" && tacticElement(id) === "fire"; }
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
    const P = _cbPileSync(H), k = Math.floor(_cbRnd() * (P.length + 1)); let n = 0; H.tc.home = (H.tc.home | 0) + 1; if (typeof habitHome === "function") habitHome(H);   /* (every card that goes back in passes here: PERENNIAL counts them, cardHomeN) */ for (let i = 0; i < k; i++) if (P[i] === kind) n++;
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
    const H = cardFoeDeck(source), L = n > 0 ? cardDumpTop(H, n) : []; if (!L.length) return 0; if (typeof repDump === "function") repDump(source, L.length, name); if (typeof comboJobBy === "function") comboJobBy(source, "dump", L.length); if (typeof instinctResult === "function") instinctResult(_instOther(H), "status");   /* (ARCHETYPES: a card dumped from the other side's deck is STATUS's) */ const mine = H !== _cb, w = L.length + (L.length === 1 ? " CARD" : " CARDS");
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
    if (out.length && typeof instinctResult === "function") instinctResult(H, "supply");   // (ARCHETYPES: cards recycled are SUPPLY's result)
    return out;
}
function cardRecycle(source, n, name) {   // one of a side's recycles its own side's cards: said in the log, and over it; how many came back
    const H = _cbHolderOf(source), L = n > 0 ? cardRecycleTake(H, n) : []; if (!L.length) return 0; if (typeof comboJobBy === "function") comboJobBy(source, "back", L.length); const mine = H === _cb, w = L.length + (L.length === 1 ? " CARD" : " CARDS");
    _cbLogAdd(name + " \u00b7 " + w + " BACK INTO " + (mine ? "YOUR" : H.name + "'S") + " DECK \u00b7 " + L.join(", "), mine ? "you" : "foe");
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: source.x, y: source.y, text: w + " RECYCLED", color: "#5fb4ff", size: 14, life: 80, vy: -0.04 });
    return L.length;
}
function cardRecycleWhy(f) { return cardRecyclable(_cbHolderOf(f)).length ? "" : !cardWaysOn() || !cardDiscardN(_cbHolderOf(f)) ? "YOUR DISCARD PILE IS EMPTY" : "ONLY THIS ROUND'S CARDS ARE IN YOUR DISCARD PILE"; }   // (SPRING TIDE with nothing to bring back: refused, never wasted)
// HIGH WATER: what its hit is multiplied by, for the cards in its own side's deck as it lands (js/cardbattle.js _cbModsMerge); a card played as REFILL this round is in the deck by then
function cardBackN(H) { const T = H && H.tc; return T ? (T.back || []).length + (T.rec || []).length : 0; }   // (yours, waiting beside the deck till the round plays out: REFILLs, and a RECYCLE you picked)
function cardFullN(H) { return H ? _cbPileLeft(H) + cardBackN(H) : 0; }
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
function cardTeamCost(H, id) { return Math.max(0, cardPackCut(H, id, cardThawCut(H, id, tacticCost(id))) - (typeof teamworkLess === "function" ? teamworkLess(H) : 0)); }   // (a TEAM card's cost, yours or a robot's)
function cardRoundAdd(H, id, off) { const L = cardRound(H), c = { id, r: _cb.round | 0, pack: cardIsPack(id), second: cardPackIs(H, id), off: off | 0 }; if (typeof cryoHas === "function" && H.tc.cryo && H.tc.cryo[id] > 0) { c.cryo = true; cryoAdd(H, id, -1); }   /* (CRYOSTASIS: js/companycards.js) */ if (H.tc.thaw && H.tc.thaw[id] > 0) { c.thaw = true; _cwThawAdd(H, id, -1); } L.push(c); if (typeof teamworkAdd === "function") teamworkAdd(H, c);   /* (TEAMWORK: js/teamwork.js) */ if (typeof cardD8Add === "function") cardD8Add(H, id, 1);   /* (BULK BUY counts DOUBLE EIGHT's cards played this battle: js/cardbudget.js) */ return c; }   // (thaw: back from the ice, its 1 less spent with it)
function cardRoundBack(H, id, c) { const L = cardRound(H); let i = c ? L.indexOf(c) : -1; if (!c) for (let k = L.length - 1; k >= 0 && i < 0; k--) if (L[k].id === id) i = k; if (i >= 0) { if (L[i].thaw) _cwThawAdd(H, id, 1, L[i].cryo ? 99 : 0); if (L[i].cryo) cryoAdd(H, id, 1); if (typeof teamworkBack === "function") teamworkBack(H, L[i]); L.splice(i, 1); if (typeof cardD8Add === "function") cardD8Add(H, id, -1); } }
function cardPackOwes(c) { if (!c || !c.pack || c.second) return null; const L = cardRound(_cb).filter(x => x.pack && x !== c); return L.length === 1 && L[0].second ? L[0] : null; }   // (the card that would no longer be the second, this one taken back)
function cardPackSettle(d) {   // it is no longer the second: its 1 energy paid now, given back with it if it is taken back too; what to say
    if (!d) return ""; const off = d.off; d.second = false; d.off = 0; if (!off) return ""; const got = _cbTeamPay(1, null), q = (_cb.tcPlaced || []).find(r => r.rnd === d); if (!got.length) return "";
    if (q) { const P = q.paid || (q.paid = []); P.hand = P.hand || []; P.splice(P.hand.length, 0, got[0]); P.hand.push(got[0]); }
    return " \u00b7 " + CARD_CHANCE[d.id].name + " NOW COSTS ITS FULL PRICE: 1 ENERGY PAID";
}
function cardDraw(source, n, name) {   // one of a side's draws for its side: said in the log, and over it; how many came
    const H = _cbHolderOf(_cbFrom(source)), mine = H === _cb, L = []; let en = 0; if (!(n > 0) || !cardBattleDeckOn() || !H.en || !H.tc || H.en.gives) return 0;
    for (let i = 0; i < n; i++) { const t = _cbPileTop(H); if (!t || !_cbPileDraw(H, 1)) break; if (t.kind === "energy") en++; L.push(_cbDullName(t.kind, t.id)); } if (!L.length) return 0; if (typeof instinctResult === "function") instinctResult(H, "supply");   /* (ARCHETYPES: a card drawn by a card's effect is SUPPLY's result) */ const w = L.length + (L.length === 1 ? " CARD" : " CARDS"); if (typeof repDraw === "function") repDraw(source, L.length, en, name);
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

// ── ON ICE AND REFUND (ICE; the owner, 2026-12-26: "build Ice", of the agent's draft, docs/CARD-REDESIGN.md §6.5) ──
//   ON ICE     one card of a side's hand, energy or tactic, set aside in `tc.ice` ({ kind, id, r: the round it was put there }): out of the hand's seven, seen by its owner; the other side sees only that
//              there is one. COLD CASE and MARK offer it once they are played (_cb.ashPick with `ice`): an ICE chip on every card of the hand, a tap on one puts it there; none tapped, nothing is frozen
//   BACK       from the next round on, with room in the hand: yours by a tap on it (js/battleui.js _uniIce), free. A tactic card back costs 1 less once (`tc.thaw`: id -> how many of the hand's are so);
//              the mark is spent as it is played (on the round's list, so taking it back gives it back) and gone if the card is discarded
//   UNDO       takes back both, while you plan (notes "iced" and "thaw", js/cardbattle.js cardBattleUndo); COLD CASE taken back brings its card back with it
//   REFUND     KELVIN+CROSS's: a MODIFY card that was paid for remembers the energy (`refund`), and as the attack lands one of those goes back into its side's deck, once an attack however many cards
//              are on it; nothing on a miss or a blow stopped whole (the blow never lands, js/helpers.js), for a free card, or for energy that is no card of the deck
//   FINISH     the hit that knocks an enemy out burns the top 3 cards of the other side's deck
// THE AGENT'S, PROVISIONAL: a free take-back once a round is not limited; the numbers; which energy of the price goes back (the first paid that is in the discard pile)
// HOW MANY, AND THE BANK'S ICE (the owner, 2026-12-27, asked how many cards may be on ice: "Equal to how many ice type creatures you have", then "you can have one if you have no followers";
// "I've got a cool mechanic. You have to have ice in the bank", asked how: "One ICE energy per frozen card"): a side keeps on ice ONE card, or as many as it has ICE creatures standing if that is
// more (cardIceCap); and each card on ice needs its own ICE energy in its bank (cardIceBank): none to spare, no card goes on; the energy spent or taken out, the newest card thaws straight back
// into the hand (cardIceSettle). `tc.ice` is the oldest card on ice, `tc.iceMore` the rest in the order they went. Where there is no bank (the screen before the uniform one) the bank asks nothing.
// THE AGENT'S, PROVISIONAL: a creature that falls takes no card off the ice (no more go on); a card thawed by the bank is 1 less only if it waited a round; it may pass the hand's seven.
function cardIce(H) { return (H && H.tc && H.tc.ice) || null; }   // (the oldest on ice)
function cardIceList(H) { const T = H && H.tc; return T ? (T.ice ? [T.ice] : []).concat(T.ice ? T.iceMore || [] : []) : []; }
function cardIceN(H) { return cardIceList(H).length; }
function _cwIceAdd(H, c) { const T = H.tc; if (!T.ice) { T.ice = c; T.iceMore = []; } else (T.iceMore = T.iceMore || []).push(c); return c; }
function _cwIceDel(H, c) { const T = H.tc; if (T.ice === c) { T.ice = (T.iceMore && T.iceMore.shift()) || null; return true; } const i = (T.iceMore || []).indexOf(c); if (i < 0) return false; T.iceMore.splice(i, 1); return true; }
function cardIceCap(H) { const L = H === _cb ? _cbSquad().filter(u => u && u.isFollower && _cbAlive(u)) : (_cb.foes || []).filter(a => a && !a.dead && a.health > 0); return Math.max(1, L.filter(u => u.element === "ice").length); }
function cardIceBank(H) { return typeof cardBattleStoreOn === "function" && cardBattleStoreOn() && !!H && !!H.en ? _cbStoreOf(H).filter(el => energyIs(el, "ice")).length : Infinity; }   // (its bank's ICE energy: a TWO IN ONE with ICE is one)
function cardIceRoom(H) { return Math.max(0, Math.min(cardIceCap(H), cardIceBank(H)) - cardIceN(H)); }   // (how many more may go on)
function cardIceWaitedOf(c) { return c ? Math.max(0, (_cb.round | 0) - c.r) : 0; }
function cardIceWaited(H) { return cardIceWaitedOf(cardIce(H)); }   // (the rounds its oldest has waited: DEEP FREEZE)
function _cwHandOf(H, kind) { return kind === "energy" ? H.en.hand : H.tc.hand; }
function cardThaw(H, id) { const T = H && H.tc; return !!(T && T.thaw && T.thaw[id] > 0 && T.hand.indexOf(id) >= 0); }
function cardThawCut(H, id, n) { return n > 0 && cardThaw(H, id) ? Math.max(0, n - Math.max(1, (H.tc.thawBy && H.tc.thawBy[id]) | 0)) : n; }   // (1 less; LONG WINTER: as many as it waited, `thawBy`)
function _cwThawAdd(H, id, k, by) { const T = H.tc, W = T.thaw || (T.thaw = {}); W[id] = (W[id] | 0) + k; if (!(W[id] > 0)) { delete W[id]; if (T.thawBy) delete T.thawBy[id]; } else if (by > 1) (T.thawBy = T.thawBy || {})[id] = Math.max((T.thawBy[id] | 0), by | 0); }
function cardThawTrim(H) { const T = H && H.tc; if (typeof cryoTrim === "function") cryoTrim(H); if (T && T.thaw) for (const id in T.thaw) { const n = T.hand.filter(x => x === id).length; if (n) T.thaw[id] = Math.min(T.thaw[id], n); else { delete T.thaw[id]; if (T.thawBy) delete T.thawBy[id]; } } }   // (a card that left the hand unplayed takes its mark with it: js/cardbattle.js _cbDullFlush)
function cardIcePut(H, kind, id) {   // a card of the hand ON ICE; its record, or null
    const L = _cwHandOf(H, kind), i = L.indexOf(id); if (i < 0 || id === "shuffle" || cardIceRoom(H) < 1) return null; L.splice(i, 1); if (typeof instinctResult === "function") instinctResult(H, "supply");   /* (ARCHETYPES: a card put ON ICE) */
    const thaw = kind !== "energy" && !!H.tc.thaw && H.tc.thaw[id] > L.filter(x => x === id).length; if (thaw) _cwThawAdd(H, id, -1); const cryo = kind !== "energy" && !!H.tc.cryo && H.tc.cryo[id] > L.filter(x => x === id).length; if (cryo) cryoAdd(H, id, -1);   /* (back from CRYOSTASIS and on ice again: still so) */ H.tc.iced = (H.tc.iced | 0) + 1;   /* (iced: how many it has put on ice this battle, SNOWBALL) */ return _cwIceAdd(H, { kind, id, r: _cb.round | 0, thaw, cryo, cryoWas: cryo });
}
function cardIceBack(H, c) { c = c || cardIceList(H).slice(-1)[0]; if (!c || !_cwIceDel(H, c)) return false; _cwHandOf(H, c.kind).push(c.id); if (c.thaw) _cwThawAdd(H, c.id, 1, c.cryoWas ? 99 : 0); if (c.cryoWas) cryoAdd(H, c.id, 1); H.tc.iced = Math.max(0, (H.tc.iced | 0) - 1); return true; }   // (undone: as if it never went; the newest, or the one named)
// LONG WINTER (js/cardbattle.js `teamWinter`): what a card back from the ice is cheaper by: 1, or with LONG WINTER on its side 1 for each round it waited, up to its most
function cardIceCheap(H, c) { if (c && c.cryo) return 99;   /* (CRYOSTASIS: free) */ const w = (H.tc.winter | 0); return w > 0 ? Math.max(1, Math.min(w, cardIceWaitedOf(c))) : 1; }
function cardIceOff(H, c) { c = c || cardIce(H); if (!c || !_cwIceDel(H, c)) return null; _cwHandOf(H, c.kind).push(c.id); if (c.kind !== "energy") _cwThawAdd(H, c.id, 1, cardIceCheap(H, c)); if (c.cryo) cryoAdd(H, c.id, 1); return c; }   // (taken back: cheaper, once; the oldest, or the one named)
// THE BANK'S ICE GONE: while a side has more cards on ice than ICE energy in its bank, its newest thaws straight back into its hand (cheaper only if it waited a round); how many thawed
function cardIceSettle(H) {
    if (!H || !H.tc || !cardWaysOn() || cardIceBank(H) === Infinity) return 0; let n = 0;
    while (cardIceN(H) > cardIceBank(H)) { const c = cardIceList(H).slice(-1)[0]; if (!_cwIceDel(H, c)) break; _cwHandOf(H, c.kind).push(c.id); if (c.kind !== "energy" && (c.cryo || cardIceWaitedOf(c) >= 1)) _cwThawAdd(H, c.id, 1, cardIceCheap(H, c)); if (c.cryo) cryoAdd(H, c.id, 1); n++;
        const mine = H === _cb, nm = mine ? _cbDullName(c.kind, c.id) : "A CARD"; _cbLogAdd((mine ? "YOUR " : H.name + " \u00b7 ") + nm + " THAWS \u00b7 NO ICE ENERGY IN " + (mine ? "YOUR" : "ITS") + " BANK FOR IT", mine ? "you" : "foe"); if (mine) _cb.say = { text: nm + " THAWS \u00b7 ITS ICE ENERGY LEFT YOUR BANK", until: _cbF() + 150 }; }
    return n;
}
function cardIceWhy(id) {   // why no card of yours can go on ice now ("" when one can): COLD CASE and COLD STORAGE with nothing to do are refused, never wasted
    const n = cardIceN(_cb), cap = cardIceCap(_cb); if (n >= cap) return cap > 1 ? "THE ICE IS FULL \u00b7 " + n + " OF " + cap : "A CARD IS ON ICE ALREADY";
    if (cardIceBank(_cb) <= n) return "NEEDS " + (n ? "ANOTHER " : "") + "ICE ENERGY IN YOUR BANK"; return _cb.en.hand.length || cardFreeHand(_cb, id).length ? "" : "NO OTHER CARD TO PUT ON ICE";
}
function cardIceOffer(f, keep, draw, cryo) { if (!cardWaysOn() || cardIceWhy(null)) return ""; _cb.ashPick = { f, round: _cb.round, id: "on_ice", ice: true, keep: keep || null, draw: draw | 0, cryo: !!cryo, instX: _cb.instCtx || null };   /* (instX: the card that offers it, ARCHETYPES: what the pick causes is that card's) */ return cryo ? " \u00b7 TAP ICE ON A KELVIN+CROSS CARD" : " \u00b7 TAP ICE ON A CARD"; }   // (draw: FLASH FREEZE's card in its place)
function cardIcePicking() { const P = _cb.ashPick; return !!P && !!P.ice && P.round === _cb.round && _cwPlanning(); }
function cardIceNone() { if (!cardIcePicking()) return false; _cb.ashPick = null; _cb.say = { text: "NO CARD PUT ON ICE", until: _cbF() + 90 }; _cbRefresh(); return true; }
function cardIcePick(kind, id) {   // an ICE chip tapped
    const P = _cb.ashPick; if (!cardIcePicking()) { _cb.ashPick = null; return false; } if (P.cryo && !coIceMay(kind, id)) { _cb.say = { text: "ONLY A KELVIN+CROSS CARD", until: _cbF() + 120 }; _cbRefresh(); return false; }   /* (CRYOSTASIS) */ const c = instinctCtxOf(P.instX, () => cardIcePut(_cb, kind === "energy" ? "energy" : "tactic", id)); if (!c) return false;
    c.keep = P.keep; if (P.cryo) c.cryo = true; _cb.ashPick = null; _cbShuffleCheck(); const nm = _cbDullName(kind, id); let drew = "";
    if (P.draw > 0) { const by = _cbSquad().find(u => u && _cbAlive(u)) || null, k = by && typeof cardDraw === "function" ? cardDraw(by, P.draw, "FLASH FREEZE") : 0; drew = " \u00b7 " + (k ? k + " DRAWN" : "NOTHING TO DRAW"); _cbUndoNote("final", { name: "FLASH FREEZE" }); }   // (FLASH FREEZE: a card in its place; a card drawn is not taken back)
    else _cbUndoNote("iced", { rec: c, P });
    _cb.say = { text: nm + " \u00b7 ON ICE \u00b7 BACK FROM NEXT ROUND" + (c.cryo ? ", FREE, AND IT WORKS TWICE" : "") + drew, until: _cbF() + 120 }; _cbLogAdd("YOU PUT " + nm + " ON ICE" + drew, "you"); _cbRefresh(); return true;
}
function cardIceTakeWhy(c) { c = c || cardIce(_cb); return !c ? "NOTHING ON ICE" : !_cwPlanning() ? "ONLY WHILE YOU PLAN" : cardIceWaitedOf(c) < 1 ? "BACK FROM NEXT ROUND" : _cbHandRoom(_cb) < 1 ? "YOUR HAND IS FULL" : ""; }
function cardIceTake(at) {   // yours, tapped: back in the hand (at: which of the cards on ice, the oldest when not said)
    const c = cardIceList(_cb)[at | 0] || null, w = cardIceTakeWhy(c); if (w) { _cb.say = { text: (c ? _cbDullName(c.kind, c.id) + " \u00b7 " : "") + w, until: _cbF() + 120 }; _cbRefresh(); return false; }
    const less = cardIceCheap(_cb, c); cardIceOff(_cb, c); _cbShuffleCheck(); _cbUndoNote("thaw", { rec: c }); const nm = _cbDullName(c.kind, c.id); _cb.say = { text: nm + " \u00b7 BACK IN YOUR HAND" + (c.cryo ? " \u00b7 FREE, AND IT WORKS TWICE" : c.kind !== "energy" && tacticCost(c.id) > 0 ? " \u00b7 " + less + " LESS" : ""), until: _cbF() + 120 }; _cbLogAdd("YOU TAKE " + nm + " OFF THE ICE", "you"); _cbRefresh(); return true;
}
function cardIceUndoLive(u) { const c = u.rec, on = cardIceList(_cb).indexOf(c) >= 0; return u.k === "iced" ? on : !on && cardIceN(_cb) < cardIceCap(_cb) && _cwHandOf(_cb, c.kind).indexOf(c.id) >= 0 && (c.kind === "energy" || cardThaw(_cb, c.id)); }
function cardIceUndo(u) {
    if (!cardIceUndoLive(u)) return false; const c = u.rec; if (u.k === "iced") { cardIceBack(_cb, c); _cb.ashPick = u.P; if (typeof freezeBack === "function") freezeBack(c); return true; }   // (the offer stands again: another may be picked)
    const L = _cwHandOf(_cb, c.kind); L.splice(L.lastIndexOf(c.id), 1); if (c.kind !== "energy") _cwThawAdd(_cb, c.id, -1); if (c.cryo) cryoAdd(_cb, c.id, -1); _cwIceAdd(_cb, c); return true;
}
function cardIceRefund(r) { const P = _cb.ashPick, c = cardIceList(_cb).find(x => x.keep === r); if (P && P.ice && P.keep === r) _cb.ashPick = null; if (c) { cardIceBack(_cb, c); return true; } return false; }   // (COLD CASE taken back: js/cardbattle.js cardBattleTcRefund)
// DEEP FREEZE: what its hit is multiplied by, for the rounds its side's card has been ON ICE as it lands (its oldest)
function cardIcedMult(C, source) { return C.iced > 0 ? 1 + Math.min(C.icedMax, C.iced * cardIceWaited(_cbHolderOf(_cbFrom(source)))) : 1; }
// SNOWBALL: +15% for every card its side has put on ice this battle, up to its most
function cardSnowMult(C, source) { const H = _cbHolderOf(_cbFrom(source)); return C.snow > 0 && H && H.tc ? 1 + Math.min(C.snowMax, C.snow * (H.tc.iced | 0)) : 1; }
function cardIsRefund(id) { const C = CARD_CHANCE[id]; return !!C && !!C.attack && typeof cardMakerOf === "function" && cardMakerOf(id) === "kelvin"; }
function cardRefundCard(C, id, paid) { return C && paid && paid.length && cardWaysOn() && cardIsRefund(id) ? Object.assign({ base: C }, C, { refund: paid }) : C; }   // (the list itself: what SAVE or OPEN CIRCUIT took of it is gone from it)
function cardRefundHit(source, L) {   // (js/cardbattle.js _cbModHit, as the attack's first blow lands)
    const S = L.filter(C => C && C.refund), T = _cb.turn; if (!S.length || !source || (_cb.refundAt && _cb.refundAt.T === T && _cb.refundAt.u === source)) return 0; _cb.refundAt = { T, u: source };
    const H = _cbHolderOf(source); if (!H || !H.en || H.en.gives) return 0; if (typeof coRefundAll === "function" && coRefundAll(L)) return coRefundPay(source, H, S);   /* (CALIBRATE: js/companycards.js) */ for (const C of S) { const el = cardPaidBack(H, C.refund); if (!el) continue;
        _cbLogAdd(C.name + " \u00b7 REFUND \u00b7 1 " + _cbDullName("energy", el) + " BACK INTO " + (H === _cb ? "YOUR" : H.name + "'S") + " DECK", H === _cb ? "you" : "foe");
        if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: source.x, y: source.y, text: "REFUND +1", color: "#8fdcff", size: 13, life: 70, vy: -0.04 }); if (typeof repBack === "function") repBack(H, "refund", 1); return 1; }
    return 0;
}
function cardFellHit(source, L, target) {   // FINISH: an enemy its attack knocks out; each once an attack
    const n = L.reduce((k, C) => k + ((C && C.fellBurn) || 0), 0), T = _cb.turn; if (!n || !source || !target || !(target.dead || !(target.health > 0))) return 0;
    let F = _cb.fellAt; if (!F || F.T !== T || F.u !== source) F = _cb.fellAt = { T, u: source, hit: new Set() }; if (F.hit.has(target)) return 0; F.hit.add(target); return cardFoeBurn(source, n, L.find(C => C && C.fellBurn).name);
}

// ── STAYS FRESH, SIDE EFFECTS AND PASS IT ON (NEWPEAK; the owner, 2026-12-29, by question box: its trait "STAYS FRESH", "A NEWPEAK card you didn't play stays in your hand for next round, while your other unplayed cards go
//    back into the deck"; its PRECISION card "PASS IT ON", "Every bad status on your squad jumps to one enemy"; then "Should build cards that poison the user with that combo"; docs/CARD-REDESIGN.md §6.15) ──
//   STAYS FRESH    as a side's hand is made anew (js/cardbattle.js _cbHandBack) its NEWPEAK tactic cards stay in it, and its new cards are drawn as ever, over them, while the hand has room (seven). `tc.fresh`: those that stayed
//   SIDE EFFECTS   `side`: the follower that plays the card is POISONED so many turns, as it is played: yours by the followers' own poison (js/combat.js applyFollowerPoison: health each turn), from its own strength; a robot's
//                  form by an enemy's (it hits 40% weaker), once the attack the card is on is made. Taken back, the poison goes with the card (`_cb.sides`: what the follower carried before); once it is washed off or passed
//                  on, the card is used. SHUT LID keeps it out; a SEEPER already poisoned vents it (PRESSURE VALVE)
//   PASS IT ON     every kind of harmful status on the squad, once each, with the longest time left of it (a turn at least), off all of them and onto one enemy, as that side wears it: POISONED on an enemy is hitting 40% weaker
//   BITTER END     `bitter`: that share of damage for each different harmful status on the attacker, as the blow lands
// THE AGENT'S, PROVISIONAL: a card that stays takes no place of the new ones; energy cards do not stay (they go to the bank); a frozen one passes on as SLOWED; no most for BITTER END
function cardIsFresh(id) { return typeof cardMakerOf === "function" && cardMakerOf(id) === "newpeak" && !!tacticIs(id); }
function cardFreshHeld(H) { const T = H && H.tc, out = {}; if (!T || !T.fresh || !cardBattleRefresh(H)) return out; for (const id of T.fresh) if (T.hand.indexOf(id) >= 0) out[id] = (out[id] | 0) + 1; return out; }   // (the cards of its hand that stayed from last round, how many of each)
function cardFreshFace(d, id, held) {   // a card of your hand that stayed: the mark that says why it is still here (not over another mark). `held`: cardFreshHeld's, counted down as they are drawn
    if (!held || !(held[id] > 0) || !d.querySelector || d.querySelector(".cf-way")) return; held[id]--; d.classList.add("cf-way-fresh"); const t = document.createElement("i"); t.className = "cf-way"; t.textContent = "STAYS FRESH"; d.appendChild(t);
}
function cardSideOn(u, C, keep) {   // its side effect; what the banner adds
    const n = _cbTurnFrames(C.side), say = " \u00b7 POISONED " + C.side + (C.side === 1 ? " TURN" : " TURNS"); if (!u || u.dead) return "";
    if (typeof diceKitNoStatus === "function" && diceKitNoStatus(u)) return " \u00b7 SHUT LID KEEPS THE POISON OUT";
    if (typeof passivesValve === "function" && passivesValve(u, "poison", u)) { if (keep) keep.used = true; return " \u00b7 POISON VENTED"; }   // (it is on the enemies beside it: no taking that back)
    if (_cb.foes.indexOf(u) >= 0) { u.toxicWeakenFactor = Math.min(u.toxicWeakened > 0 && u.toxicWeakenFactor > 0 ? u.toxicWeakenFactor : 1, 0.6); u.toxicWeakened = Math.max(u.toxicWeakened || 0, n); return say; }   // (a robot's form; not applyWeaken, which would pay you Instinct for it)
    const S = _cb.sides || (_cb.sides = new Map()), r = S.get(u) || { was: [u.poisoned || 0, u.poisonDamage || 0], n: 0 }; r.n++; S.set(u, r); if (keep) keep.side = true;
    applyFollowerPoison(u, (u.power || 10) * FOLLOWER_POISON.perTick, n); return say;
}
function cardSideOff(u) { const S = _cb.sides, r = S && S.get(u); if (!r || --r.n > 0) return; u.poisoned = r.was[0]; u.poisonDamage = r.was[1]; S.delete(u); }   // (the last of its cards with a side effect taken back: as it was before the first)
function cardSideGone(u) { const S = _cb.sides; if (!S || !S.has(u)) return; S.delete(u); for (const r of _cb.tcPlaced) if (r.f === u && r.side) { r.side = false; r.used = true; } }
function cardBitterMult(C, source) { const u = _cbFrom(source); return C.bitter > 0 && u ? 1 + C.bitter * _cbHarmN(u) : 1; }
function _cardHarms(L) {   // every kind of harmful status on them: { kind: its longest time }, and the hardest tick of a burn, a wound and a poison
    const got = {}, tick = {}, one = _cbTurnFrames(1), put = (k, n) => { got[k] = Math.max(got[k] || 0, n, one); };
    for (const g of L || []) { if (!g || g.dead || !(g.health > 0)) continue; for (const k of _CB_HARM) if (g[k] > 0) put(k === "toxicWeakened" ? "poisoned" : k, g[k]); if (g.frozen) put("slowed", one);
        for (const [k, d] of [["burning", "burnDamage"], ["bleeding", "bleedDamage"], ["poisoned", "poisonDamage"]]) if (g[k] > 0) tick[d] = Math.max(tick[d] || 0, g[d] || 0); }
    return { got, tick };
}
function cardPassN(L) { return Object.keys(_cardHarms(L).got).length; }
const CARD_PASS_AS = { burning: "burn", bleeding: "bleed", poisoned: "poison", slowed: "slow", glitched: "glitch", soaked: "soak", blinded: "blind", defenseShredded: "shred" };   // (js/cardbattle.js _cbTcStatus's kinds; STUNNED, ASLEEP and DISORIENTED: below)
function cardPassOn(by, L, e) {   // PASS IT ON, either side's: off all of L, onto e. How many went over
    const H = _cardHarms(L), one = _cbTurnFrames(1), boss = !!(e.bossId || e.bossName || e.isBoss), ks = Object.keys(H.got); for (const g of L) if (g && !g.dead && g.health > 0) _cbTcWash(g);
    for (const k of ks) { const n = H.got[k]; if (CARD_PASS_AS[k]) _cbTcStatus(e, CARD_PASS_AS[k], n / one, by); else { const was = _cb.tcFree; _cb.tcFree = true; try { if (k === "stunned") { if (!boss) applyStun(e, n); } else if (k === "asleep") { if (!boss) applySleep(e, n); } else e[k] = Math.max(e[k] || 0, n); } finally { _cb.tcFree = was; } } }
    for (const [k, d] of [["burning", "burnDamage"], ["bleeding", "bleedDamage"], ["poisoned", "poisonDamage"]]) if (e[k] > 0 && H.tick[d] > (e[d] || 0)) e[d] = H.tick[d];   // (it hurts as much as it did)
    return ks.length;
}

// ── TRADE AND NEVER HERE (FLUX and ELSEWHERE; the owner, 2026-12-27: "Build", of the agent's draft, docs/CARD-REDESIGN.md §6.7) ──
//   THE PILE'S OLD CARDS  `tc.old` ({ energy, tactic }: how many of each were in the discard pile as the round began, its draw done): only those may be picked or played, never one that went there this round
//   TRADE      a card of the hand for any old card of its own side's discard pile, energy or tactic: the one given goes to the pile, the one picked to the hand, ready this round. LOST AND FOUND and SWAP
//              offer it once they are played (_cb.ashPick with `trade`): GIVE on every card of the hand, then the pile opens and a tap takes one. A card that trades is BURNED (`burns`)
//   NEVER HERE ELSEWHERE's cards (js/cardmakers.js; not one that is BURNED once used) may be played straight from the pile: one a round, at the full price, then BURNED. Yours is tapped in the pile and
//              stands with the hand (`tc.here`: the ids out of the pile), outside its seven, till END TURN, when it goes back unplayed; played, its way is "here" (cardWay). `tc.hereAt`: the round's one is used
//   DEJA VU    `here`: what its numbers are when it is played from the pile
//   UNDO       takes back both, while you plan (notes "here" and "trade"); LOST AND FOUND taken back trades back too, unless the card it brought is in use
//   a robot    has every such card of its pile to choose from as it plans (js/circuitcards.js), and one a round all the same
// THE AGENT'S, PROVISIONAL: one a round; the full price; from the round after; which of a robot's cards it gives and takes
function _cwTally(L) { const n = {}; for (const x of L) n[x] = (n[x] | 0) + 1; return n; }
function cardPileMark(H) { const T = H && H.tc; if (!T || !cardWaysOn()) return; const D = _cbDiscardOf(H); T.old = { energy: _cwTally(D.energy), tactic: _cwTally(D.tactic) }; _cwAges(T, D); }   // (its round's draw done: js/cardbattle.js _cbYourTurn; js/circuitcards.js _ccDraw)
function cardPileOldN(H, kind, id) { const T = H && H.tc, O = T && T.old; if (!O || !H.en || H.en.gives || !cardWaysOn()) return 0; let n = 0; for (const x of _cbDiscardOf(H)[kind]) if (x === id) n++; return Math.min(n, O[kind][id] | 0); }
function cardPileOld(H) { const out = []; if (!H || !H.en || !H.tc || !H.tc.old) return out; for (const kind of ["energy", "tactic"]) for (const id in H.tc.old[kind]) if (cardPileOldN(H, kind, id) > 0) out.push([kind, id]); return out; }   // (each once)
function _cwPileOut(H, kind, id) { if (cardPileOldN(H, kind, id) < 1) return false; const L = kind === "energy" ? H.en.used : H.tc.used; L.splice(L.indexOf(id), 1); H.tc.old[kind][id]--; return true; }
function _cwPileIn(H, kind, id, old) { (kind === "energy" ? H.en.used : H.tc.used).push(id); if (old && H.tc.old) H.tc.old[kind][id] = (H.tc.old[kind][id] | 0) + 1; }   // (old: put back, as if it never left)

function cardIsHere(id) { const C = CARD_CHANCE[id]; return !!C && !C.burns && typeof cardMakerOf === "function" && cardMakerOf(id) === "elsewhere" && !!tacticIs(id); }
function cardHereOut(H, id) { const L = H && H.tc && H.tc.here; return !!L && L.indexOf(id) >= 0 && H.tc.hand.indexOf(id) >= 0; }
function cardHereN(H) { const L = H && H.tc && H.tc.here; return L ? L.length : 0; }   // (out of the pile, not of the hand's seven: js/cardbattle.js _cbPileHandN)
function cardHereOnly(H, id) { return cardHereOut(H, id) && H.tc.hand.indexOf(id) === H.tc.hand.lastIndexOf(id); }   // (the hand holds no other of it)
function cardHereUsed(H) { return !!H && !!H.tc && H.tc.hereAt === _cwRoundKey(); }
function cardHereList(H) { return !H || cardHereUsed(H) ? [] : cardPileOld(H).filter(c => c[0] === "tactic" && cardIsHere(c[1])).map(c => c[1]); }   // (what could be played from it now)
function cardHereUp(H, id) { if (!_cwPileOut(H, "tactic", id)) return false; H.tc.hand.push(id); (H.tc.here = H.tc.here || []).push(id); return true; }
function cardHereBack(H) { const T = H && H.tc, L = T && T.here; if (!L || !L.length) return 0; T.here = null; for (const id of L) { const i = T.hand.lastIndexOf(id); if (i < 0) continue; T.hand.splice(i, 1); _cwPileIn(H, "tactic", id, true); } return L.length; }   // (unplayed: back in the pile)
function cardHereSpent(H, id) { const T = H.tc; T.hereAt = _cwRoundKey(); T.here = (T.here || []).filter(x => x !== id); cardHereBack(H); }   // (the round's one, played; a robot's others go back)
function cardHereUnspent(H, id) { H.tc.hereAt = 0; H.tc.here = [id]; }   // (yours taken back: it stands with the hand again)
function cardFreeHand(H, not) { const L = H.tc.hand.filter(x => x !== "shuffle"); for (const id of (H.tc.here || []).concat(not ? [not] : [])) { const i = L.lastIndexOf(id); if (i >= 0) L.splice(i, 1); } return L; }   // (the tactic cards of the hand itself, one of `not` aside: what may be given, burned or frozen)
function cardHereWhy(id) { return !_cwPlanning() ? "ONLY WHILE YOU PLAN" : cardHereUsed(_cb) ? "ONE CARD A ROUND FROM THE DISCARD PILE" : !cardIsHere(id) ? "ONLY ELSEWHERE'S CARDS PLAY FROM THE PILE" : cardPileOldN(_cb, "tactic", id) < 1 ? "FROM NEXT ROUND" : ""; }
function cardHereTake(id) {   // yours, tapped in the pile: it stands with the hand, to be played (another one out already goes back)
    const say = w => { _cb.say = { text: _cbDullName("tactic", id) + " \u00b7 " + w, until: _cbF() + 120 }; _cbRefresh(); }; const w = cardHereWhy(id); if (w) { say(w); return false; }
    cardHereBack(_cb); if (!cardHereUp(_cb, id)) return false; _cb.ashPick = null; _cbUndoNote("here", { id }); say("PLAY IT FROM YOUR DISCARD PILE, THEN IT IS BURNED"); return true;
}
function cardHerePut() { const id = (_cb.tc.here || [])[0]; if (!id || !_cwPlanning() || !cardHereBack(_cb)) return false; _cb.say = { text: _cbDullName("tactic", id) + " \u00b7 BACK IN YOUR DISCARD PILE", until: _cbF() + 90 }; _cbRefresh(); return true; }

function cardTradeWhy(H, not) { return !cardFreeHand(H, not).length && !H.en.hand.length ? "NO OTHER CARD TO TRADE" : cardPileOld(H).length ? "" : cardDiscardN(H) ? "ONLY THIS ROUND'S CARDS ARE IN YOUR DISCARD PILE" : "YOUR DISCARD PILE IS EMPTY"; }   // (LOST AND FOUND with nothing to do: refused, never wasted)
function cardTradeOffer(f, keep) { if (!cardWaysOn() || cardTradeWhy(_cb, null)) return ""; _cb.ashPick = { f, round: _cb.round, id: "trade", trade: true, keep: keep || null, give: null, instX: _cb.instCtx || null }; return " \u00b7 TAP GIVE ON A CARD TO TRADE"; }
function cardTradePicking() { const P = _cb.ashPick; return !P || !P.trade || P.round !== _cb.round || !_cwPlanning() ? "" : P.give ? "take" : "give"; }   // (which half of it is waited for)
function cardTradeNone() { if (!cardTradePicking()) return false; _cb.ashPick = null; _cb.say = { text: "NOTHING TRADED", until: _cbF() + 90 }; _cbRefresh(); return true; }
function cardTradeGive(kind, id) {   // GIVE tapped: the card to give up; the pile opens to pick from (js/cardfan.js)
    if (!cardTradePicking()) { _cb.ashPick = null; return false; } kind = kind === "energy" ? "energy" : "tactic"; if ((kind === "energy" ? _cb.en.hand : cardFreeHand(_cb)).indexOf(id) < 0) return false;
    _cb.ashPick.give = { kind, id }; _cb.say = { text: _cbDullName(kind, id) + " \u00b7 TAP THE CARD YOU WANT FOR IT", until: _cbF() + 150 }; _cbRefresh(); return true;
}
function cardTradeDo(H, give, got) {   // the two cards change places; true when they did
    const L = _cwHandOf(H, give.kind), i = L.indexOf(give.id); if (i < 0 || !_cwPileOut(H, got.kind, got.id)) return false; if (typeof instinctResult === "function") instinctResult(H, "supply");   /* (ARCHETYPES: a TRADE) */ L.splice(i, 1); _cwPileIn(H, give.kind, give.id); _cwHandOf(H, got.kind).push(got.id); cardThawTrim(H); return true;
}
function cardTradeTake(kind, id) {   // a card of the pile tapped: the trade made
    const P = _cb.ashPick; if (cardTradePicking() !== "take") return false; const rec = { give: P.give, got: { kind: kind === "energy" ? "energy" : "tactic", id } };
    if (!instinctCtxOf(P.instX, () => cardTradeDo(_cb, rec.give, rec.got))) { _cb.say = { text: _cbDullName(kind, id) + " \u00b7 IT WENT THERE THIS ROUND", until: _cbF() + 120 }; _cbRefresh(); return false; }
    _cb.ashPick = null; if (P.keep) P.keep.traded = rec; _cbShuffleCheck(); _cbUndoNote("trade", { rec, P }); if (typeof repBack === "function") repBack(_cb, "trade", 1); const a = _cbDullName(rec.give.kind, rec.give.id), b = _cbDullName(rec.got.kind, rec.got.id);
    _cb.say = { text: a + " TRADED FOR " + b, until: _cbF() + 120 }; _cbLogAdd("YOU TRADE " + a + " FOR " + b, "you"); _cbRefresh(); return true;
}
function cardTradeLive(rec) { return _cwHandOf(_cb, rec.got.kind).indexOf(rec.got.id) >= 0 && (rec.give.kind === "energy" ? _cb.en.used : _cb.tc.used).indexOf(rec.give.id) >= 0; }   // (both still where the trade put them)
function _cwTradeBack(rec) { if (typeof repBack === "function") repBack(_cb, "trade", -1); const L = _cwHandOf(_cb, rec.got.kind), U = rec.give.kind === "energy" ? _cb.en.used : _cb.tc.used; L.splice(L.lastIndexOf(rec.got.id), 1); U.splice(U.lastIndexOf(rec.give.id), 1); _cwPileIn(_cb, rec.got.kind, rec.got.id, true); _cwHandOf(_cb, rec.give.kind).push(rec.give.id); }
function cardFluxUndoLive(u) { return u.k === "here" ? cardHereOut(_cb, u.id) : cardTradeLive(u.rec); }
function cardFluxUndo(u) {   // (a trade undone: the offer stands again)
    if (!cardFluxUndoLive(u)) return false; if (u.k === "here") { cardHereBack(_cb); return true; } _cwTradeBack(u.rec); if (u.P.keep) u.P.keep.traded = null; _cb.ashPick = Object.assign({}, u.P, { give: null }); return true;
}

// ── A RECYCLE YOU PICK, AND PERENNIAL (BLOSSOM; the owner, 2026-12-27: "build Blossom", of the agent's draft, docs/CARD-REDESIGN.md §6.8) ──
//   `pick: n`  (SECOND SPRING, EARLY BLOOM; each BURNED once used) up to n cards of your discard pile, energy or tactic, that YOU pick go back into your deck. Only those there before this round (`tc.old`, above).
//              Played, the pile opens (_cb.picks: the offers waiting, the first is asked for): a tap marks a card, a tap on DONE takes them out of the pile. They wait in `tc.rec` ([kind, id]) and are shuffled
//              in as your round plays out (cardPickFlush), so UNDO and RESET give them back. The pile shut, the strip over your tile opens it again; END TURN takes what is marked
//   PERENNIAL  `spring`: every follower of the squad heals so much for each card that has gone back into its side's deck this battle, however it did (cardDeckIn: RECYCLE, REFILL, SAVE, WARRANTY, REFUND,
//              OPEN CIRCUIT), those waiting to go back this round too, itself not
// No robot plays them (docs/FACILITY-CIRCUIT.md §4)
function cardHomeN(H, own) { return H && H.tc ? Math.max(0, (H.tc.home | 0) + cardBackN(H) - (own ? 1 : 0)) : 0; }   // (own: PERENNIAL itself, played as REFILL)
function cardSpringShare(C, H) { return Math.min(C.springMax, C.spring * cardHomeN(H, C.way === "refill")); }
function cardPickOffer(f, keep, C) { if (!cardWaysOn() || !cardPileOld(_cb).length) return ""; (_cb.picks = _cb.picks || []).push({ instX: _cb.instCtx || null, f, round: _cb.round, n: C.pick, name: C.name, keep: keep || null, marks: [], fresh: true }); return " \u00b7 PICK UP TO " + C.pick; }
function cardPicking() { const P = (_cb.picks || [])[0]; return P && P.round === _cb.round && _cwPlanning() ? P : null; }   // (the offer that waits for its cards)
function cardPickN(P, kind, id) { return P.marks.filter(m => m[0] === kind && m[1] === id).length; }
function cardPickTap(kind, id) {   // a card of the pile tapped: marked, once more if there are more of it, else its marks off
    const P = cardPicking(); kind = kind === "energy" ? "energy" : "tactic"; if (!P) return false; const n = cardPickN(P, kind, id), all = cardPileOldN(_cb, kind, id); if (all < 1) return false;
    if (n < all && P.marks.length < P.n) { P.marks.push([kind, id]); return true; } if (!n) { _cb.say = { text: P.n + " AT MOST \u00b7 TAP A MARKED ONE TO LEAVE IT", until: _cbF() + 90 }; _cbRefresh(); return false; }
    P.marks = P.marks.filter(m => m[0] !== kind || m[1] !== id); return true;
}
function _cwPickTake(P) {   // what is marked, out of the pile and beside the deck
    const T = _cb.tc, L = P.marks.filter(m => _cwPileOut(_cb, m[0], m[1])); _cb.picks = (_cb.picks || []).filter(x => x !== P); if (!L.length) return L;
    for (const m of L) (T.rec = T.rec || []).push(m); P.marks = L; if (P.keep) P.keep.picked = L; return L;
}
function _cwCards(n) { return n + (n === 1 ? " CARD" : " CARDS"); }
function cardPickDone() {   // DONE
    const P = cardPicking(); if (!P) return false; const L = _cwPickTake(P); if (L.length) { _cbUndoNote("repick", { P, rec: L }); _cbShuffleCheck(); }
    _cb.say = { text: P.name + " \u00b7 " + (L.length ? _cwCards(L.length) + " BACK INTO YOUR DECK" : "NOTHING PUT BACK"), until: _cbF() + 120 }; _cbRefresh(); return true;
}
function _cwPickBack(L) { const T = _cb.tc; T.rec = (T.rec || []).filter(m => L.indexOf(m) < 0); for (const m of L) _cwPileIn(_cb, m[0], m[1], true); }   // (into the pile again, as if they never left)
function cardPickUndoLive(u) { const R = _cb.tc.rec || []; return u.rec.length > 0 && u.rec.every(m => R.indexOf(m) >= 0); }
function cardPickUndo(u) { if (!cardPickUndoLive(u)) return false; _cwPickBack(u.rec); if (u.P.keep) u.P.keep.picked = null; u.P.fresh = true; (_cb.picks = _cb.picks || []).unshift(u.P); return true; }   // (the offer stands again, its marks as they were)
function cardPickRefund(r) { _cb.picks = (_cb.picks || []).filter(P => P.keep !== r); if (r.picked && r.picked.length) _cwPickBack(r.picked); r.picked = null; }   // (its card taken back: js/cardbattle.js cardBattleTcRefund)
function cardPickFlush() {   // your round plays out: what is marked taken, and all of it into the deck, said in the log
    const T = _cb.tc; for (const P of (_cb.picks || []).slice()) if (P.round === _cb.round && T) { const n0 = (T.rec || []).length; _cwPickTake(P); if ((T.rec || []).length > n0) (_cb.coPicked = _cb.coPicked || []).push(P.f); if ((T.rec || []).length > n0) instinctCtxOf(P.instX, () => instinctResult(_cb, "supply")); }   /* (ARCHETYPES: SECOND SPRING's picks are that card's doing) */ _cb.picks = []; const L = T && T.rec; if (!L || !L.length) return 0; T.rec = [];
    for (const m of L) cardDeckIn(_cb, m[0] === "energy" ? "e" : "t", m[1]); _cbLogAdd(_cwCards(L.length) + " YOU PICKED BACK INTO YOUR DECK \u00b7 " + L.map(m => _cbDullName(m[0], m[1])).join(", "), "you"); return L.length;
}
function cardTradeRefund(r) { const P = _cb.ashPick; if (P && P.trade && P.keep === r) _cb.ashPick = null; if (r.traded) { _cwTradeBack(r.traded); r.traded = null; } }   // (LOST AND FOUND taken back: js/cardbattle.js cardBattleTcRefund, which refuses first when it cannot be)

// ── DIG (GROUND; the owner, 2026-12-27: "build Ground", of the agent's draft, docs/CARD-REDESIGN.md §6.9) ──
//   DIG n      the last n ENERGY cards spent come back from the discard piles, YOURS AND THE ENEMY'S AS ONE, to the hand of the one that digs (the owner, 2026-12-27: "ground being able to dig for energy that
//              has been discarded on either side of the field"; "can't you just, like, go to both piles?"); never a tactic card, nothing to pick. Only energy there before this round (`tc.old`, above), so none
//              paid this round. The newest first by the round it went in (`tc.ages`), whichever pile; of the same round, its own side's first. A card that digs is BURNED once used (`burns`)
//   AN ENEMY'S leaves its side's battle: it is a card of the one that dug it from then on, and goes to ITS discard pile when spent (`en.total`, the count of a side's own cards, moves with it)
//   WHERE      PAY DIRT, played while you plan: in your hand at once, as far as it has room. Dug as the round plays out (DIRTY WORK; every robot's DIG): it waits in `tc.digs` and is in its side's next
//              hand, over the cards its Instinct level gives (cardDugIn, js/cardbattle.js _cbOneDraw)
//   GOLD RUSH  counts every energy its side DUG this battle (`tc.dug`), from either pile (the owner, 2026-12-28: "Keep Gold Rush on both piles")
// THE AGENT'S, PROVISIONAL: a tie to its own side; a hand with no room leaves the rest in the piles; the ones dug are named in the log for both sides
function _cwDigSide(H) {   // one side's old energy, the newest first: { H, el, r }
    const E = H && H.en, T = H && H.tc; if (!T || !T.old || !E || E.gives) return []; const left = {}, out = []; for (const el in T.old.energy) left[el] = cardPileOldN(H, "energy", el);
    for (let i = (T.ages || []).length - 1; i >= 0; i--) { const c = T.ages[i]; if (c[0] === "energy" && left[c[1]] > 0) { left[c[1]]--; out.push({ H, el: c[1], r: c[2] | 0 }); } } return out;
}
function cardDigList(H, n) {   // the last n old energy cards of both piles, as H would dig them, the newest first
    if (!H || !H.en || H.en.gives || !cardWaysOn() || !(n > 0)) return []; const O = H === _cb ? _cb.rob : _cb, A = _cwDigSide(H), B = O ? _cwDigSide(O) : [], out = [];
    while (out.length < n && (A.length || B.length)) out.push(!B.length || (A.length && A[0].r >= B[0].r) ? A.shift() : B.shift()); return out;
}
function _cwDigOut(H, c) {   // one leaves the pile it is in for H's: the newest of its element that is not this round's
    const F = c.H, U = F.en.used, T = F.tc; let skip = _cwTally(U)[c.el] - cardPileOldN(F, "energy", c.el); for (let i = U.length - 1; i >= 0; i--) if (U[i] === c.el && skip-- <= 0) { U.splice(i, 1); break; }
    T.old.energy[c.el]--; for (let i = T.ages.length - 1; i >= 0; i--) if (T.ages[i][0] === "energy" && T.ages[i][1] === c.el) { T.ages.splice(i, 1); break; }
    if (F !== H) { for (const [G, k] of [[F, -1], [H, 1]]) if (G.en.total) G.en.total[c.el] = Math.max(0, (G.en.total[c.el] | 0) + k); }
}
function cardDig(source, n, name) {   // one of a side's digs for its side: said in the log, and over it; how many came
    const H = _cbHolderOf(_cbFrom(source)), mine = H === _cb, now = mine && _cwPlanning(), L = cardDigList(H, now ? Math.min(n, _cbHandRoom(H)) : n), theirs = L.filter(c => c.H !== H).length; if (!L.length) return 0;
    for (const c of L) { _cwDigOut(H, c); if (now) H.en.hand.push(c.el); else (H.tc.digs = H.tc.digs || []).push(c.el); } H.tc.dug = (H.tc.dug | 0) + L.length; if (typeof instinctResult === "function") instinctResult(H, "harvest");   /* (ARCHETYPES: energy dug is HARVEST's) */
    _cbLogAdd((mine ? "" : H.name + " \u00b7 ") + name + " \u00b7 " + L.length + " ENERGY DUG \u00b7 " + L.map(c => _cbDullName("energy", c.el)).join(", ") + (theirs ? " \u00b7 " + theirs + " FROM " + (mine ? _cb.rob.name + "'S" : "YOUR") + " PILE" : "") + (now ? " \u00b7 IN YOUR HAND" : " \u00b7 IN " + (mine ? "YOUR" : "ITS") + " NEXT HAND"), mine ? "you" : "foe");
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: source.x, y: source.y, text: "DUG +" + L.length + (theirs ? " \u00b7 " + theirs + (mine ? " OF THEIRS" : " OF YOURS") : ""), color: "#e0b070", size: 14, life: 80, vy: -0.04 });
    return L.length;
}
function cardDugIn(H) { const L = H && H.tc && H.tc.digs; if (!L || !L.length) return 0; H.tc.digs = []; for (const el of L) H.en.hand.push(el); return L.length; }   // (its next hand dealt: what it dug is in it too)
function cardDugN(H) { return H && H.tc ? H.tc.dug | 0 : 0; }
function cardDigWhy(H) { const O = H === _cb ? _cb.rob : _cb; return cardDigList(H, 1).length ? "" : [H, O].some(G => G && G.en && _cbDiscardOf(G).energy.length) ? "ONLY THIS ROUND'S ENERGY IS IN THE DISCARD PILES" : "NO ENERGY IN EITHER DISCARD PILE"; }   // (PAY DIRT with nothing to dig: refused, never wasted)
function cardDigHit(source, L) {   // DIRTY WORK: once an attack, on a SLOWED enemy (js/cardbattle.js _cbModHit; the slow it had before the blow: `cond`)
    const S = L.filter(C => C && !C.off && C.digHit > 0), T = _cb.turn; if (!S.length || !source || (_cb.digAt && _cb.digAt.T === T && _cb.digAt.u === source)) return 0;
    _cb.digAt = { T, u: source }; return cardDig(source, S.reduce((n, C) => n + C.digHit, 0), S[0].name);
}
// GOLD RUSH: what its hit is multiplied by (js/cardbattle.js _cbModsMerge)
function cardGoldMult(C, source) { return C.gold > 0 ? 1 + Math.min(C.goldMax, C.gold * cardDugN(_cbHolderOf(_cbFrom(source)))) : 1; }

// ── ROCK: WHAT YOU THREW AWAY IS WEIGHT (the owner, 2026-12-27: "build Rock", of the agent's draft, docs/CARD-REDESIGN.md §6.10) ──
//   No word of its own: its cards are worth more for each card in their OWN side's discard pile, energy and tactic, however it came there (EXPIRATION DATE counts the other side's), or fill it, or spend it
//   HEAVY LOAD     `haul` more for each, to `haulMax`; read as the blow lands, so what was paid for it, and itself, are in it
//   ROCK BOTTOM    `bottom` times the damage in place of `mult` while its side's deck is empty (a card waiting to go back into it is in it)
//   WRECKING BALL  `wreck`: BURNS so many of the OLDEST cards of its pile as it is played (not as it lands: a HEAVY LOAD on the same attack counts so many fewer), only cards there before this round, as DIG and TRADE
//                  take; refused with fewer; they count as burned by its side (NOTHING LEFT TO LOSE). Taken back, they are back in the pile
//   DUMP TRUCK     `dumpOwn`: the top cards of its own deck to its own discard pile
//   HURL           `toPile`: FEED THE FIRE's pick, the card discarded, not burned
//   LANDSLIDE      `slideEach` of a basic hit for each card, to `slideMax` of one, to every enemy within `slide` hexes
//   GABION         each hit its block takes loses `gabion` more for each card, to `gabionMax` (js/cardbattle.js cardBattleGuard: the part of a hit a block can stop)
//   QUARRY         on the field: each side's blows +`resEach` for each card in its own pile, to `resMax`
//   THE AGE of a card in the pile is the round it went there (`tc.ages`, made at each round's start; within a round energy before tactics)
// THE AGENT'S, PROVISIONAL: every number, "only from before this round", and the order within a round
function _cwAges(T, D) {   // the pile at a round's start, the oldest first, each with the round it was first there at ([kind, id, round]): those still there in the order they had, then the new ones
    const n = { energy: _cwTally(D.energy), tactic: _cwTally(D.tactic) }, out = [], take = (k, id, r) => { if (n[k][id] > 0) { n[k][id]--; out.push([k, id, r]); } };
    for (const c of T.ages || []) take(c[0], c[1], c[2]); for (const id of D.energy) take("energy", id, _cb.round | 0); for (const id of D.tactic) take("tactic", id, _cb.round | 0); T.ages = out;
}
function cardOwnPileN(source) { const s = _cbFrom(source), H = s ? _cbHolderOf(s) : null; return !H || (H === _cb && _cb.foes && _cb.foes.indexOf(s) >= 0) ? 0 : cardDiscardN(H); }   // (a wild enemy has no pile)
function cardDeckEmpty(H) { return !!H && !!H.en && !H.en.gives && _cbPileLeft(H) + cardBackN(H) === 0; }
function cardRockMult(C, source) {   // HEAVY LOAD, ROCK BOTTOM: over the card's own `mult` (js/cardbattle.js _cbModsMerge)
    return (C.haul > 0 ? 1 + Math.min(C.haulMax, C.haul * cardOwnPileN(source)) : 1) * (C.bottom > 0 && cardDeckEmpty(_cbHolderOf(_cbFrom(source))) ? C.bottom / C.mult : 1);
}
function cardRockSay(C, source) { return C.haul || C.bottom ? " \u00b7 +" + Math.round((cardRockMult(C, source) * (C.mult || 1) - 1) * 100) + "% NOW" : C.wreck ? " \u00b7 " + C.wreck + " OLD CARDS BURNED" : ""; }
function cardSlideShare(C, source) { return Math.min(C.slideMax, C.slideEach * cardOwnPileN(source)); }
function cardOldN(H) { let n = 0; for (const c of cardPileOld(H)) n += cardPileOldN(H, c[0], c[1]); return n; }   // (how many of its pile were there before this round)
function cardWreckWhy(C, H) { const n = cardOldN(H); return n >= C.wreck ? "" : "NEEDS " + C.wreck + " CARDS IN YOUR DISCARD PILE FROM BEFORE THIS ROUND \u00b7 HAS " + n; }
function cardWreck(H, n) {   // the n oldest of a side's pile burned; which, the oldest first ([kind, id])
    const out = []; for (const c of (H.tc.ages || []).slice()) { if (out.length >= n) break; if (!_cwPileOut(H, c[0], c[1])) continue; H.tc.ages.splice(H.tc.ages.indexOf(c), 1); cardBurnAdd(H, c[1]); out.push(c); } return out;
}
function cardWreckBack(H, L) { for (const c of (L || []).slice().reverse()) { cardBurnBack(H, c[1]); (c[0] === "energy" ? H.en.used : H.tc.used).unshift(c[1]); H.tc.old[c[0]][c[1]] = (H.tc.old[c[0]][c[1]] | 0) + 1; H.tc.ages.unshift(c); } }   // (the card taken back)
// PEDAL DOWN: the rest of a side's hand burned, its tactic cards and its energy cards (not one of ELSEWHERE's out of the discard pile); which, in the hand's order ([kind, id, place]), and the card with its bonus
function cardPedalN(H, not) { return cardFreeHand(H, not).length + H.en.hand.length; }   // (not: the card itself, while it is still in the hand)
function cardPedal(H, C) {
    const L = [], stay = (H.tc.here || []).slice(); for (const [kind, A] of [["tactic", H.tc.hand], ["energy", H.en.hand]]) for (let i = A.length - 1; i >= 0; i--) { const id = A[i], s = kind === "tactic" ? stay.indexOf(id) : -1; if (id === "shuffle") continue; if (s >= 0) { stay.splice(s, 1); continue; } A.splice(i, 1); cardBurnAdd(H, id); L.push([kind, id, i]); }
    return { C: Object.assign({ base: C }, C, { mult: (C.mult || 1) + C.pedal * L.length, pedaled: L.length }), L };
}
function cardPedalBack(H, L) { for (const [kind, id, i] of (L || []).slice().reverse()) { cardBurnBack(H, id); (kind === "energy" ? H.en.hand : H.tc.hand).splice(i, 0, id); } }   // (the card taken back: each in its old place)
function cardDumpOwn(source, n, name) {   // one of a side's dumps its own side's deck: said in the log, and over it; how many went
    const H = _cbHolderOf(_cbFrom(source)), mine = H === _cb, L = cardDumpTop(H, n), w = L.length + (L.length === 1 ? " CARD" : " CARDS"); if (!L.length) return 0; if (typeof comboJobBy === "function") comboJobBy(source, "pile", L.length); if (typeof instinctResult === "function") instinctResult(H, "supply");   /* (ARCHETYPES: its own deck's cards moved) */
    _cbLogAdd((mine ? "" : H.name + " \u00b7 ") + name + " \u00b7 " + w + " OF " + (mine ? "YOUR" : "ITS") + " OWN DECK DUMPED \u00b7 " + L.join(", "), mine ? "you" : "foe");
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: source.x, y: source.y, text: (mine ? "YOUR" : "ITS") + " DECK: " + w + " DUMPED", color: "#b9b2a6", size: 14, life: 80, vy: -0.04 });
    return L.length;
}
function cardGabionCut(target) { const G = target._cbGabion; return !G ? 0 : Math.min(G[1], G[0] * cardOwnPileN(target)); }   // (js/cardbattle.js cardBattleGuard)

// ── SAVE AND WARRANTY (CORE and motherwall; the owner, 2026-12-26: "build Core", of the agent's draft, docs/CARD-REDESIGN.md §6.6) ──
//   SAVE       CORE's habit: once a round, the first CORE tactic card a side plays that cost energy puts 1 of the energy paid for it back into its deck. It asks nothing else. As the round plays out
//              (END TURN), so nothing is brought back that UNDO could take back; a card that was free saves nothing. `tc.saved`: how many this battle (NEST EGG counts them)
//   WARRANTY   motherwall's: a guard card goes back into the deck when whoever it guarded took no damage while it guarded. Looked at as your next round begins (BRACE: the one after). Damage is a hit
//              that landed (js/helpers.js applyDamage, `_cbHurtK`): not poison or burning. A creature nobody attacked took none. INTERCEPT, COVER: the ally it took the hit for; TEAM cards: every follower
//   OPEN CIRCUIT  both sides: the first energy a side spent in the round (`en.spent`: each price paid, in order; one taken back or given back is out) goes back into its deck as the round ends
// One energy card never comes back twice: whoever takes it (SAVE, REFUND, OPEN CIRCUIT) takes it off the list it was paid in (cardPaidBack), and only a card of the deck (js/cardbattle.js _cbDiscardOf).
// THE AGENT'S, PROVISIONAL: which energy of a price it is (the first paid that is in the discard pile); a robot's are said without the card's name
function cardPaidNote(H, paid) { const E = H && H.en; if (!E || !paid || !paid.length) return paid; if (!E.spent || E.spent.r !== _cwRoundKey()) E.spent = { r: _cwRoundKey(), L: [] }; if (E.spent.L.indexOf(paid) < 0) E.spent.L.push(paid); return paid; }
function cardPaidBack(H, paid, only) {   // 1 energy of a price paid, from the discard pile into its side's deck: its element, or null (only: of that element alone, js/habits.js RETURN)
    if (!paid || paid._un || !H || !H.en || H.en.gives || !cardWaysOn()) return null; const D = _cbDiscardOf(H).energy;
    for (let j = 0; j < paid.length; j++) { const el = paid[j]; if (only && !energyIs(el, only)) continue; const i = D.indexOf(el) < 0 ? -1 : H.en.used.lastIndexOf(el); if (i < 0) continue; H.en.used.splice(i, 1); _cbPaidCut(paid, j); cardDeckIn(H, "e", el); return el; }
    return null;
}
function _cwHomeSay(H, what, el, at, w) {   // an energy come home: in the log, and over the one it is about
    _cbLogAdd((H === _cb ? "" : H.name + " \u00b7 ") + what + " \u00b7 1 " + _cbDullName("energy", el) + " BACK INTO " + (H === _cb ? "YOUR" : "ITS") + " DECK", H === _cb ? "you" : "foe");
    if (at && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: at.x, y: at.y, text: w, color: "#ffd66b", size: 13, life: 70, vy: -0.04 });
}
function cardIsCore(id) { return typeof tacticElement === "function" && tacticElement(id) === "core"; }
function cardSaveNext(H) { return cardWaysOn() && !!H && !!H.en && !H.en.gives && (!H.tc.saveAt || H.tc.saveAt !== _cwRoundKey()) ? cardRound(H).find(c => cardIsCore(c.id) && c.paid && c.paid.length && !c.paid._un) || null : null; }   // (the card that will save this round, or null)
function cardSave(H) {   // END TURN (js/cardbattle.js _cbSpeedStart): the element saved, or null
    const c = cardSaveNext(H); if (!c) return null; H.tc.saveAt = _cwRoundKey(); const el = cardPaidBack(H, c.paid); if (!el) return null;
    H.tc.saved = (H.tc.saved | 0) + 1; _cwHomeSay(H, H === _cb ? CARD_CHANCE[c.id].name + " \u00b7 SAVE" : "SAVES", el, H === _cb ? c.f : null, "SAVE +1"); return el;
}
function cardSavedN(H) { return H && H.tc ? (H.tc.saved | 0) + (_cwPlanning() && cardSaveNext(H) ? 1 : 0) : 0; }   // (while you plan, the one this round's card will save is counted: it is there as the attack lands)
// NEST EGG: what its hit is multiplied by (js/cardbattle.js _cbModsMerge)
function cardEggMult(C, source) { return C.egg > 0 ? 1 + Math.min(C.eggMax, C.egg * cardSavedN(_cbHolderOf(_cbFrom(source)))) : 1; }
function cardOpenBack(H) {   // OPEN CIRCUIT, the round over: the first energy spent
    const S = H && H.en && H.en.spent; if (_cbResKey() !== "open_circuit" || !S || S.r !== _cwRoundKey()) return null;
    for (const paid of S.L) { const el = cardPaidBack(H, paid); if (el) { _cwHomeSay(H, "OPEN CIRCUIT", el, null, ""); return el; } } return null;
}
function cardIsWarranty(id) { const C = CARD_CHANCE[id]; return !!C && typeof cardMakerOf === "function" && cardMakerOf(id) === "motherwall" && !!(C.guard || C.wall || C.intercept || C.cover || C.firm || C.bait || C.teamShield || C.teamBlast); }   // (FROSTED GROUND guards nobody)
function cardGuarded(f, C) {   // whom a guard card guards, as it is played
    const S = _cbHolderOf(f) === _cb ? _cbSquad().filter(_cbAlive) : _cb.foes.filter(_cbFoeOk);
    if (C.bait) { const L = S.filter(g => g !== f); return L.length ? L : null; }   // (BAIT: it draws the enemy off the others; alone, there is nobody to guard, so no WARRANTY)
    return C.wall ? S.filter(g => g === f || _cbHexDist(f, g) <= 1) : C.firm ? S.filter(g => g._cbFirm) : C.guard ? [f] : C.team ? S : [];   // (INTERCEPT, COVER: the one it takes a hit for, once it does: cardStepped)
}
function cardRoundPlayed(H, c, f, C, paid) { if (!c) return; c.f = f; c.way = (C && C.way) || ""; c.paid = cardPaidNote(H, paid); if (cardIsWarranty(c.id)) { c.who = cardGuarded(f, C); c.until = (_cb.round | 0) + (C.brace ? 1 : 0); c.k = _cwRoundKey(); } }
function cardStepped(g, t, key) { for (const H of [_cb, _cb.rob]) if (H && H.tc) for (const c of cardRound(H)) if (c.f === g && c.who && CARD_CHANCE[c.id][key]) { c.who.push(t); if (H === _cb && typeof repStepped === "function") repStepped(c, t); } }   // (js/cardbattle.js cardBattleCover: g took the hit for t)
function cardHurt(t) { if (_cb.phase === "on" && t) t._cbHurtK = _cwRoundKey(); }   // (a hit landed on it: js/helpers.js applyDamage)
function cardWarrantyBack(H) {   // your round begins (js/cardbattle.js _cbYourTurn), `_cb.round` still the one just played: the guard cards whose guard is over
    if (!H || !H.tc || !H.en || H.en.gives || !cardWaysOn()) return 0; const T = H.tc, L = (T.warr || []).concat(cardRound(H).filter(c => c.who && !c.warr)), out = []; T.warr = [];
    for (const c of L) { c.warr = true; if (c.until > _cb.round) { T.warr.push(c); continue; } if (c.who.some(u => !u || u.dead || !(u.health > 0) || u._cbHurtK >= c.k)) continue; const i = T.used.lastIndexOf(c.id); if (i < 0) continue; T.used.splice(i, 1); cardDeckIn(H, "t", c.id); out.push(c); }
    if (!out.length) return 0; if (typeof repBack === "function") repBack(H, "warr", out.length); _cbLogAdd((H === _cb ? "" : H.name + " \u00b7 ") + "WARRANTY \u00b7 " + out.map(c => CARD_CHANCE[c.id].name).join(", ") + " BACK INTO " + (H === _cb ? "YOUR" : "ITS") + " DECK", H === _cb ? "you" : "foe");
    for (const c of out) if (c.f && !c.f.dead && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: c.f.x, y: c.f.y, text: "WARRANTY", color: "#5fe0d8", size: 13, life: 80, vy: -0.04 }); return out.length;
}
function cardRoundOver() { if (!(_cb.round > 0)) return; if (typeof repRoundOver === "function") repRoundOver(); for (const H of [_cb, _cb.rob]) if (H) { cardOpenBack(H); cardWarrantyBack(H); } }   // (both sides)

// ── THE COMPANY PLAN: MORE COMPANIES IN EVERY ELEMENT (the owner, 2026-12-28: "Company plan, build it all. Yes."; docs/CARD-REDESIGN.md §6.12) ──
//   (Superseded the same day by EACH COMPANY IN TWO OR THREE ELEMENTS, §6.14: whose each card is, js/cardmakers.js. The eight cards' own rules below stand)
//   Nine cards changed company and eight are new: a company's trait comes with its list (js/cardmakers.js), its OVERLOAD or REFILL from CARD_WAYS. The numbers the Quests and Storyline session's and THE AGENT'S, PROVISIONAL
//   FIREWALL    `burnHand`: FEED THE FIRE's pick, a card of the hand burned as it is played (none to burn: refused). PERFECT BLOCK's first hit, and whoever struck it is BURNING `firewall` turns
//   HAZMAT      each enemy that strikes its block: POISONED `hazmat` turns and 1 card of its side's deck DUMPED, once for each attacker, as BASTION's
//   BREAKWATER  each hit on its block by an enemy: 1 random card RECYCLED, `breakwater` at most
//   CAUTERIZE   `burnHand`; heals `care` of its health and washes its harmful statuses off
//   COLD PACK   `ice` as COLD CASE's (refused with nothing to put there or no room on the ice); heals `care`
//   HEAT SEEKER only on a BURNING enemy (cond "burned"): `seek`, it cannot be missed (js/cardbattle.js _cbRolls, _cbChainMiss)
//   BLINDSIDE   cond "shoved": an enemy pushed, pulled or swapped this round, by anyone (js/cardbattle.js _cbShoved)
//   HEAVY PETAL `petal` more for each card that went back into its side's deck this battle (cardHomeN: PERENNIAL's count), to `petalMax`
// The three block cards act on a hit a block can stop (THE BLOCK RULE: not an all-Elemental or Earthquake one), as every guard card
function cardPetalMult(C, source) { return C.petal > 0 ? 1 + Math.min(C.petalMax, C.petal * cardHomeN(_cbHolderOf(_cbFrom(source)))) : 1; }
function cardCare(f, C) { if (typeof healUnit === "function") healUnit(f, f.maxHealth * C.care, f); return C.careWash ? _cbTcWash(f) : 0; }   // (how many statuses went)
function cardGuardStruck(t, s) {   // an enemy's hit on a block (js/cardbattle.js cardBattleGuard, before what stops it)
    const say = (w, col) => { if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: t.x, y: t.y, text: w, color: col, size: 13, life: 50, vy: -0.04 }); };
    if (t._cbFirewall > 0 && t._cbPerfect) { _cbTcStatus(s, "burn", t._cbFirewall, t); t._cbFirewall = 0; say("FIREWALL", "#ff8844"); }
    if (t._cbHazmat > 0) { const k = _cwRoundKey(); let B = t._cbHazBy; if (!B || B.k !== k) B = t._cbHazBy = { k, by: new Set() }; if (!B.by.has(s)) { B.by.add(s); _cbTcStatus(s, "poison", t._cbHazmat, t); cardDump(t, 1, "HAZMAT"); say("HAZMAT", "#a8ff4a"); } }
    if (t._cbBreakwater > 0 && cardRecycle(t, 1, "BREAKWATER")) t._cbBreakwater--;   // (a hit with nothing to bring back spends none of its three)
    if (t._cbLayered > 0) forgeLayer(t);   // (LAYERED STEEL: js/forge.js)
}

// ── FEED THE FIRE: the card to burn, picked ── (as ASH LEDGER's: let go on one of its follower's attacks it waits, every other card of the hand shows BURN; a tap on one burns it and the card is played.
// Its own chip, or letting it go there again, puts it away; so does END TURN)
function cardFeedArm(f, id, foe, on, say) {   // (js/cardbattle.js _cbTcPlace, once everything else about the card is in order)
    const P = _cb.ashPick; if (P && P.id === id && P.f === f && P.on === on && P.round === _cb.round) { _cb.ashPick = null; return say(CARD_CHANCE[id].name + " PUT AWAY"); }
    if (!cardFreeHand(_cb).some(x => x !== id) && !_cb.en.hand.length) return say(CARD_CHANCE[id].toPile ? "NO OTHER CARD TO DISCARD" : "NO OTHER CARD TO BURN");
    _cb.ashPick = { f, round: _cb.round, id, foe, on }; say(CARD_CHANCE[id].toPile ? "TAP DISCARD ON A CARD" : "TAP BURN ON A CARD"); return true;
}
function cardFeedPick(kind, id) {   // a BURN chip tapped while FEED THE FIRE waits
    const P = _cb.ashPick; if (!P || !P.id) return false; if (P.ice) return cardIcePick(kind, id); if (P.trade) return cardTradeGive(kind, id); if (P.forge) return forgePick(kind, id); if (P.round !== _cb.round || !_cwPlanning()) { _cb.ashPick = null; return false; }
    if (id === P.id) { _cb.ashPick = null; _cbRefresh(); return true; }   // (its own chip: put away)
    const L = kind === "energy" ? _cb.en.hand : _cb.tc.hand, i = L.indexOf(id); if (i < 0 || id === "shuffle") return false;
    const pile = !!CARD_CHANCE[P.id].toPile, U = kind === "energy" ? _cb.en.used : _cb.tc.used;   // (HURL: to the discard pile, not burned)
    L.splice(i, 1); if (pile) U.push(id); else cardBurnAdd(_cb, id); _cb.ashPick = null; _cb.feeding = { kind, id, fire: cardIsFire(kind, id), pile }; let done = false;
    try { done = _cbTcPlace(P.f, P.id, P.foe, P.on); } finally { _cb.feeding = null; }
    if (!done) { if (pile) U.splice(U.lastIndexOf(id), 1); else cardBurnBack(_cb, id); (kind === "energy" ? _cb.en.hand : _cb.tc.hand).splice(i, 0, id); _cb.ashPick = P; _cbRefresh(); }   // (it cannot be paid without that card: the card back in its place, another may be picked)
    return done;
}
function cardFedSay(C) { return !C.fed ? "" : " \u00b7 " + _cbDullName(C.fed.kind, C.fed.id) + (C.fed.pile ? " DISCARDED" : " BURNED"); }   // (what it took, in the banner)
function cardFedBack(fed) { const U = fed.kind === "energy" ? _cb.en.used : _cb.tc.used, i = U.lastIndexOf(fed.id); if (fed.pile ? i < 0 : !cardBurnBack(_cb, fed.id)) return false; if (fed.pile) U.splice(i, 1); (fed.kind === "energy" ? _cb.en.hand : _cb.tc.hand).push(fed.id); return true; }   // (the card taken back: the one it burned or discarded back in the hand)
function cardFeedCard(C, fed) { return !C || !fed || !(C.feed || C.burnHand) ? C : C.burnHand ? Object.assign({ base: C }, C, { fed }) : Object.assign({ base: C }, C, { mult: 1 + C.feed[fed.fire ? 1 : 0], fed }); }
function cardBurnPicking() { const P = _cb.ashPick; return P && P.round === _cb.round && _cwPlanning() ? (P.id || "ash_ledger") : ""; }   // (the card that waits for one to burn: the hand shows BURN chips, js/cardfan.js)

// ── ON THE SCREEN ── the three ways as buttons at the top of the risen card's pop-out (js/cardinfo.js), and the way picked marked on the card itself (js/cardfan.js)
function cardWaysHTML(id, f) {
    const W = cardWays(id); if (!W || !_cwPlanning() || _cb.tc.hand.indexOf(id) < 0) return ""; const now = cardWay(id), T = _cb.tc; let n;
    if (f) { const w = T.way && T.way[id]; if (T.way) delete T.way[id]; n = cardBattleCost(f, "chance", id); if (w) T.way[id] = w; } else n = tacticCost(id);
    return _cwRow(W, now, n);
}
function _cwRow(W, now, n) {   // (n: its price as it is)
    const b = (way, name, what, c, off) => '<button type="button" class="cw-b ' + (way || "normal") + (now === way ? " on" : "") + '" data-way="' + way + '" aria-pressed="' + (now === way) + '"' + (off ? " disabled" : "") + "><b>" + name + '</b><i>' + (c ? c : "FREE") + "</i><span>" + what + "</span></button>";
    return '<div class="cw-row" role="group" aria-label="How to play it">' + b("", "NORMAL", "then to your discard pile", n) + (W.refill ? b("refill", "REFILL", "1 energy more, back into your deck", cardWayCost("refill", n)) : "") + (W.cheap ? b("cheap", "CHEAP", n > 0 ? "1 energy less, <u>card burned</u>" : "it is free already", cardWayCost("cheap", n), !(n > 0)) : "")
        + (W.over ? b("over", "OVERLOAD", W.say + ", <u>card burned</u>", n) : "") + "</div>";
}
function cardWaysWire(el, id) {
    const R = el && el.querySelector ? el.querySelector(".cw-row") : null; if (!R) return;
    R.addEventListener("click", ev => { const b = ev.target && ev.target.closest ? ev.target.closest(".cw-b") : null; if (!b || b.disabled) return; if (cardWaySet(id, b.getAttribute("data-way")) && typeof _cf !== "undefined" && _cf) { _cf.key = ""; cardBattleScreen(); } });
}
// OUT OF A BATTLE (the owner, 2026-12-27: "whenever I go look at my collection, I could tap a card and it pulls up the information like it would in a battle, about, like how you can upgrade the card"):
// the same buttons to look at (js/cardinfo.js cardInfoEl2): a tap plays nothing, it draws the card's face as that way plays it. The price is the card's own (a class card's, its class's)
function _cwLookCost(id) { const m = typeof tacticFaceModel === "function" ? tacticFaceModel(id) : null; return m && typeof m.cost === "number" ? m.cost : tacticCost(id); }
function cardWaysLookHTML(id, way) { const W = cardBattleOneHand() && Object.prototype.hasOwnProperty.call(CARD_WAYS, id) ? CARD_WAYS[id] : null;   /* (cardWays is a battle's) */ return W ? '<div class="cw-h">WAYS TO PLAY IT \u00b7 TAP ONE TO SEE IT</div>' + _cwRow(W, way, _cwLookCost(id)) : ""; }
function cardWaysLookWire(el, id, face) {
    const plain = face.innerHTML, wire = () => el.querySelector(".cw-row").addEventListener("click", ev => {
        const b = ev.target && ev.target.closest ? ev.target.closest(".cw-b") : null; if (!b || b.disabled) return; const w = b.getAttribute("data-way");
        face.innerHTML = plain; ["cheap", "over", "refill"].forEach(k => face.classList.remove("cf-way-" + k)); if (w) cardWayFace(face, id, w, _cwLookCost(id));
        const h = document.createElement("div"); h.innerHTML = cardWaysLookHTML(id, w); el.replaceChild(h.querySelector(".cw-row"), el.querySelector(".cw-row")); { const k = el.querySelector(".ci-stack"); if (k && typeof cardStackHTML === "function") { h.innerHTML = cardStackHTML(id, w); el.contains(k) && k.replaceWith(h.firstChild); } } wire();
    }); wire();
}
function cardWayFace(d, id, as, cost) {   // a card of the hand drawn as it will be played: its price, its words, a mark on it (`as`, `cost`: a way to look at and the price it starts from, out of a battle)
    const w = as || cardWay(id); if (!w || !d.querySelector) return; const H = w === "here"; d.classList.add("cf-way-" + w);
    const g = d.querySelector(".fc-cost b"); if (g && w !== "over") { const n = cardWayCost(w, cost === undefined ? tacticCost(id) : cost); g.textContent = n ? String(n) : "FREE"; if (g.parentNode.classList) g.parentNode.classList.toggle("free", !n); }
    const x = d.querySelector(".fc-fx"), fc = H ? CARD_CHANCE[id].hereFace : CARD_WAYS[id].face; if (x && (w === "over" || (H && fc))) x.innerHTML = typeof _cfFaceWords === "function" ? _cfFaceWords(id, fc) : cardFaceFx(fc);
    const t = document.createElement("i"); t.className = "cf-way"; t.textContent = H ? "NEVER HERE" : CARD_WAY_WORD[w]; d.appendChild(t);
}
function cardPackFace(d, id, f) {   // the card of the hand that MULTIPACK makes cheaper now: its price, and the mark that says why (f: the follower whose cards are shown, or none)
    if (!d.querySelector || !cardPackIs(_cb, id)) return; const C = CARD_CHANCE[id], n = f && !C.team ? cardBattleCost(f, "chance", id) : cardPackCut(_cb, id, cardThawCut(_cb, id, tacticClassCard(id) ? 0 : tacticCost(id))); if (f && !C.team ? !cardPackOff(f, id) : tacticClassCard(id) || !tacticCost(id)) return;
    d.classList.add("cf-way-pack"); const g = d.querySelector(".fc-cost b"); if (g) { g.textContent = n ? String(n) : "FREE"; if (g.parentNode.classList) g.parentNode.classList.toggle("free", !n); }
    for (const x of d.querySelectorAll(".fc-foot span")) if (/^1 of the \d must be/.test(x.textContent)) x.innerHTML = x.innerHTML.replace(/^1 of the \d/, "1 of the " + n);   // (JOLT, DOUBLE TIME: the lower price in its foot too)
    const t = document.createElement("i"); t.className = "cf-way"; t.textContent = "MULTIPACK \u22121"; d.appendChild(t);
}
function cardThawFace(d, id, f) {   // a card back from the ice: 1 less, once: its price and the mark that says why (on a card MULTIPACK makes cheaper too, or played another way, that mark stands: the price is both)
    if (!d.querySelector || !cardThaw(_cb, id)) return; const C = CARD_CHANCE[id], base = tacticClassCard(id) ? 0 : tacticCost(id); if (!f && !base) return;
    const n = f && !C.team ? cardBattleCost(f, "chance", id) : cardPackCut(_cb, id, cardThawCut(_cb, id, cardWayCost(cardWay(id), base))); d.classList.add("cf-way-ice"); const g = d.querySelector(".fc-cost b"); if (g) { g.textContent = n ? String(n) : "FREE"; if (g.parentNode.classList) g.parentNode.classList.toggle("free", !n); }
    for (const x of d.querySelectorAll(".fc-foot span")) if (/^1 of the \d must be/.test(x.textContent)) x.innerHTML = x.innerHTML.replace(/^1 of the \d/, "1 of the " + n);
    if (d.querySelector(".cf-way")) return; const t = document.createElement("i"); t.className = "cf-way"; t.textContent = typeof cryoHas === "function" && cryoHas(_cb, id) ? "FREE \u00d72" : "ICE \u22121"; d.appendChild(t);
}
function cardWayCould(f, id, live) {   // a card its follower could play CHEAP though not at its full price: shown among its cards, so CHEAP can be picked
    const W = cardWays(id), T = _cb.tc; if (!W || !W.cheap || cardWay(id) === "cheap" || !f) return false; if (!T.way) T.way = {}; const was = T.way[id]; T.way[id] = "cheap"; try { return _cfMayPlay(f, "chance", id, live, null); } finally { if (was) T.way[id] = was; else delete T.way[id]; }
}
