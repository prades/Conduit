// ── THE SPECIES' HABITS (docs/CARD-REDESIGN.md §7; the owner, 2026-12-28: "Start on the species", then "That sounds great." of building the agent's draft with its three picks) ──
// What each species does with its side's deck and discard pile, by itself, in a card battle. Never on a card; an egg has no species and no habit; a Circuit robot's creatures have the same ones
// (FETCH and HOLD by its own choice: js/circuitcards.js). EVERY NUMBER, NAME AND LIMIT IS THE AGENT'S, PROVISIONAL.
//   GOLEM, REBUILD       it blocks a hit and the block holds: the last guard card its side used before this round, out of the discard pile and back into the deck; with none there, the last energy spent before this
//                        round. Once a round each. A block broken or gone through (GUARD BREAK, PIERCE, all of it Elemental or Earthquake) brings nothing (js/helpers.js applyDamage asks it where Instinct counts a block)
//   SPINE-LEG, SHED      it attacks with energy on it: 1 of it to the discard pile, another element's first, and that attack's every blow +30%. By itself; once an attack, its Ultimate too; a miss or a block wastes it.
//                        What it sheds no longer gives the matching energy's +10%, nor RUNNING CURRENT's hex
//   ELEMENTAL, RETURN    the first energy of its own element spent on its attacks or cards in the round goes back into its side's deck as the round plays out (END TURN, after CORE's SAVE; a robot's paid later in the
//                        round, a Mage's basic hit, as the round is over). Once a round each. One energy is never given back twice (js/cardburn.js cardPaidBack takes it off the price it was paid in)
//   MOLLUSK, HOLD, PEARL energy of any element stays on it (nothing lapses). One that has been there two whole rounds is a PEARL: it pays for 2 of its own attacks and cards, first of all for anything that costs 2 or
//                        more. One pearl at a time. It keeps its element. In the bank or on another it is plain energy; it is lost with its MOLLUSK
//   JELLY, SOAK UP       every card that goes back into its side's deck (js/cardburn.js cardDeckIn: SAVE, REFUND, RECYCLE, WARRANTY, REFILL, a habit's...) heals it 3% of its health, 9% a round at most. Not the
//                        cards of the hand that go back unplayed each round
//   DRONE, FETCH         once a battle, in place of its attack: any card that was in its side's discard pile before this round, into the hand at once. Yours: a button on its own card, then the pile opens and a tap takes one;
//                        UNDO gives it back until the card is used
const HABITS = {
    golem:       { name: "REBUILD", who: "GOLEM", rule: "When it <<blocks>> a hit, the last <<guard card>> you used before this round goes from your discard pile back into your deck. With none there, the last <<energy>>. Once a round.", foe: "When it <<blocks>> a hit, its side's last used <<guard card>> or <<energy>> goes back into its deck. Once a round.", short: "BLOCK: 1 CARD TO DECK" },
    spinelegged: { name: "SHED", who: "SPINE-LEG", rule: "When it attacks with energy on it, it drops <<1 energy>> to the discard pile and that attack does <<30% more>>.", short: "DROPS 1: HITS +30%" },
    elemental:   { name: "RETURN", who: "ELEMENTAL", rule: "The first energy of <<its own element>> it spends each round goes back into your deck, not to the discard pile.", foe: "The first energy of <<its own element>> it spends each round goes back into its side's deck.", short: "1 ENERGY TO DECK" },
    mollusk:     { name: "PEARL", who: "MOLLUSK", rule: "<<Any energy>> stays on it. One left on it for 2 rounds becomes a <<pearl>> and pays for <<2>>. One pearl at a time.", short: "A PEARL PAYS 2" },
    jelly:       { name: "SOAK UP", who: "JELLY", rule: "Each card that goes <<back into your deck>> heals it <<3%>>, up to 9% a round.", foe: "Each card that goes <<back into its side's deck>> heals it <<3%>>, up to 9% a round.", short: "CARDS TO DECK HEAL IT" },
    drone:       { name: "FETCH", who: "DRONE", rule: "<<Once a battle>>, in place of its attack: take any card from your discard pile into your hand.", foe: "<<Once a battle>>, in place of its attack: it takes a card from its side's discard pile.", short: "TAKES BACK A CARD" },
};
const HABIT = { shed: 1.3, soak: 0.03, soakMost: 3, pearl: 2, held: 2 };   // (soakMost: the cards a round that heal; held: the rounds an energy waits to be a pearl, said in the words above)
function habitOf(f) { const s = typeof equipSubclassOf === "function" ? equipSubclassOf(f) : null; return s && HABITS[s] ? s : null; }
function habitDef(f) { const s = habitOf(f); return s ? HABITS[s] : null; }
function habitsOn(H) { return typeof cardWaysOn === "function" && cardWaysOn() && !!H && !!H.en && !!H.tc && !H.en.gives; }   // (the Circuit tutorial's scripted battles, with no deck yet: none)
function _hbRec(f) { const H = _cbHolderOf(f); if (!f || !habitsOn(H)) return null; const M = H.en.hab || (H.en.hab = new Map()); let r = M.get(f); if (!r) { r = {}; M.set(f, r); } return r; }   // (what a creature's habit remembers, gone with the battle)
function _hbIs(f, s) { return !!f && !!s && habitOf(f) === s && habitsOn(_cbHolderOf(f)); }
function _hbSide(H) { return H === _cb ? _cbSquad().filter(u => u && u.isFollower !== false && _cbAlive(u)) : (_cb.foes || []).filter(a => a && !a.dead && a.health > 0); }
function _hbSay(f, what, w, col) {   // in the log, and over it
    const mine = _cbHolderOf(f) === _cb; _cbLogAdd(_cbLogName(f) + " \u00b7 " + what, mine ? "you" : "foe");
    if (w && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: w, color: col || "#ffd66b", size: 13, life: 70, vy: -0.04 });
}
function _hbDeck(H) { return (H === _cb ? "YOUR" : "ITS") + " DECK"; }

// ── REBUILD ──
function habitIsGuard(id) { const C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null; return !!C && !!(C.guard || C.wall || C.intercept || C.cover || C.firm || C.teamShield || C.teamBlast); }
function _hbLastOld(H, kind, okId) {   // the newest card of a side's discard pile that was there before this round: its place in the used list, or -1
    const O = H.tc.old && H.tc.old[kind]; if (!O) return -1; const U = kind === "energy" ? H.en.used : H.tc.used, now = _cwTally(_cbDiscardOf(H)[kind]), fresh = {}; for (const id in now) fresh[id] = Math.max(0, now[id] - (O[id] | 0));
    for (let i = U.length - 1; i >= 0; i--) { const id = U[i]; if (!(now[id] > 0)) continue; if (fresh[id] > 0) { fresh[id]--; continue; } if ((O[id] | 0) > 0 && (!okId || okId(id))) return i; } return -1;
}
function habitBlocked(t, src) {   // a block of t's held against a blow of the other side's (js/helpers.js applyDamage)
    if (!_hbIs(t, "golem") || !t._cbBlock || t.dead || !src) return null; const s = _cbFrom(src), H = _cbHolderOf(t); if (!s || s === t || (_cbMine(t) ? (_cb.foes || []).indexOf(s) < 0 : !_cbMine(s))) return null;
    const r = _hbRec(t), k = _cwRoundKey(); if (!r || r.built === k) return null;
    let kind = "tactic", i = _hbLastOld(H, kind, habitIsGuard); if (i < 0) { kind = "energy"; i = _hbLastOld(H, kind, null); } if (i < 0) return null;
    r.built = k; const U = kind === "energy" ? H.en.used : H.tc.used, id = U.splice(i, 1)[0]; H.tc.old[kind][id]--; cardDeckIn(H, kind === "energy" ? "e" : "t", id);
    _hbSay(t, "REBUILD \u00b7 " + (kind === "energy" ? "1 " : "") + _cbDullName(kind, id) + " BACK INTO " + _hbDeck(H), "REBUILD", "#d8d0c4"); habitSoakNow(); return id;
}

// ── SHED ── (js/cardbattle.js: as its attack begins, before anything is struck, yours and a robot's)
function habitShed(f) {   // true when it dropped one
    const r = _hbIs(f, "spinelegged") ? _hbRec(f) : null; if (!r) return false; r.shed = null; const H = _cbHolderOf(f), a = H.en.on.get(f); if (!a || !a.length) return false;
    let i = a.findIndex(el => !energyIs(el, f.element)); if (i < 0) i = 0; const fr = H === _cb ? _cbEnNwOf(f) : null, el = a.splice(i, 1)[0]; if (fr) fr.splice(i, 1); if (!a.length) H.en.on.delete(f); if (fr) _cbEnNwSet(f, fr); H.en.used.push(el);
    r.shed = { k: _cwRoundKey(), el }; _hbSay(f, "SHED \u00b7 1 " + _cbDullName("energy", el) + " \u00b7 +" + Math.round((HABIT.shed - 1) * 100) + "%", "SHED +" + Math.round((HABIT.shed - 1) * 100) + "%", "#ffb36b"); return true;
}
function habitShedBack(f) {   // the attack did not go off after all: what it shed back on it
    const r = _hbIs(f, "spinelegged") ? _hbRec(f) : null; if (!r || !r.shed) return; const H = _cbHolderOf(f), i = H.en.used.lastIndexOf(r.shed.el); if (i >= 0) H.en.used.splice(i, 1); let a = H.en.on.get(f); if (!a) { a = []; H.en.on.set(f, a); } a.push(r.shed.el); r.shed = null;
}
function habitDamageMult(source) {   // its blow, in its own attack (js/helpers.js applyDamage)
    const T = _cb.turn; if (!T || _cb.phase !== "on" || !source) return 1; const s = _cbFrom(source); if (!s || !(T.f === s || T.a === s || (T.cast && T.cast.f === s)) || !_hbIs(s, "spinelegged")) return 1;
    const r = _hbRec(s); return r && r.shed && r.shed.k === _cwRoundKey() ? HABIT.shed : 1;
}

// ── RETURN ──
function habitReturn(H) {   // END TURN, and a robot's again as the round is over: how many came home
    const S = habitsOn(H) && H.en.spent; if (!S || S.r !== _cwRoundKey()) return 0; let n = 0;
    for (const f of _hbSide(H)) { if (habitOf(f) !== "elemental" || !f.element || f.element === ENERGY_NONE) continue; const r = _hbRec(f), k = _cwRoundKey(); if (r.back === k) continue;
        for (const paid of S.L) { if (paid.f !== f || paid._un || !paid.some(el => energyIs(el, f.element))) continue; const el = cardPaidBack(H, paid, f.element); if (!el) continue; r.back = k; n++; _hbSay(f, "RETURN \u00b7 1 " + _cbDullName("energy", el) + " BACK INTO " + _hbDeck(H), "RETURN +1", "#bfe6ff"); break; } }
    return n;
}

// ── HOLD AND PEARL ──
function habitHolds(f) { return _hbIs(f, "mollusk"); }   // (js/cardbudget.js cardSpareSplit: nothing on it lapses)
function habitPearl(f) {   // the element of the pearl on it, or null. The pearl is the first of its element on it; with none of that element left there is no pearl
    if (!_hbIs(f, "mollusk")) return null; const r = _hbRec(f); if (!r || !r.pearl) return null; const a = _cbHolderOf(f).en.on.get(f); if (!a || a.indexOf(r.pearl) < 0) { r.pearl = null; return null; } return r.pearl;
}
function habitPearlAt(f) { const p = habitPearl(f); return p ? _cbHolderOf(f).en.on.get(f).indexOf(p) : -1; }   // (its place among the energy on it, or -1)
function habitPearlSet(f, el) { const r = _hbIs(f, "mollusk") ? _hbRec(f) : null; if (r) r.pearl = el || null; }
function habitWorth(f, L) { return (L ? L.length : 0) + (habitPearl(f) ? HABIT.pearl - 1 : 0); }   // (what the energy on it pays for)
function _hbCounts(H, f) { return _cwTally(H.en.on.get(f) || []); }
function habitHeldCut(H, f, fresh) {   // some of it was spent or moved, some put on since: only what was there as the last round ended has been waiting (fresh: which of it was put on this round)
    const r = _hbIs(f, "mollusk") ? _hbRec(f) : null; if (!r || !r.held) return; const n = {}; (H.en.on.get(f) || []).forEach((el, i) => { if (!(fresh && fresh[i])) n[el] = (n[el] | 0) + 1; }); for (const el in r.held) r.held[el] = Math.min(r.held[el], n[el] | 0);
}
function habitConvert(f, el) { const r = _hbIs(f, "mollusk") ? _hbRec(f) : null; if (!r) return; if (r.pearl) r.pearl = el; if (r.held) { let n = 0; for (const k in r.held) n += r.held[k] | 0; r.held = { [el]: n }; } }   // (CONVERTER, js/cubeoptions.js: its energy changed where it lies; what has waited has still waited)
function habitHeldSpent(f, el) { const r = _hbIs(f, "mollusk") ? _hbRec(f) : null; if (r && r.held && r.held[el] > 0) r.held[el]--; }   // (a robot's, paid: its oldest goes first)
function habitPlanOver(H) { if (habitsOn(H)) for (const f of _hbSide(H)) if (habitOf(f) === "mollusk") habitHeldCut(H, f, H === _cb ? _cbEnNwOf(f) : null); }   // (END TURN, while it is still known what was put on this round)
function habitRoundEnd(H) {   // the round over, before anything lapses or is put on for the next: what has now waited two rounds is a pearl
    if (!habitsOn(H)) return; for (const f of _hbSide(H)) { if (habitOf(f) !== "mollusk") continue; const r = _hbRec(f); habitHeldCut(H, f, null); const a = H.en.on.get(f) || [], was = r.held || {};
        if (!habitPearl(f)) { const el = a.find(x => was[x] > 0); if (el) { r.pearl = el; _hbSay(f, "PEARL \u00b7 ITS " + _cbDullName("energy", el) + " NOW PAYS FOR " + HABIT.pearl, "PEARL", "#f4ecff"); } } r.held = _hbCounts(H, f); }
}
function habitPearlPays(f, n, ask) {   // may the pearl pay for 2 of a cost of n? (ask: { el, k }, the element a card asks, js/cardbattle.js _cbOwnAsk)
    const p = n >= HABIT.pearl ? habitPearl(f) : null; return p && (!ask || energyIs(p, ask.el) || n - HABIT.pearl >= ask.k) ? p : null;
}

// ── SOAK UP ──
function habitHome(H) { if (habitsOn(H) && _cb.phase === "on") H.tc.soak = (H.tc.soak | 0) + 1; }   // (js/cardburn.js cardDeckIn: one more card has gone back)
function habitSoakNow() {   // what went back since it was last asked: its side's Jellies healed
    for (const H of [_cb, _cb.rob]) { const n = H && H.tc ? H.tc.soak | 0 : 0; if (!n) continue; H.tc.soak = 0; if (!habitsOn(H)) continue;
        for (const f of _hbSide(H)) { if (habitOf(f) !== "jelly" || !(f.health < f.maxHealth)) continue; const r = _hbRec(f), k = _cwRoundKey(); if (!r.soak || r.soak.k !== k) r.soak = { k, n: 0 }; const m = Math.min(n, HABIT.soakMost - r.soak.n); if (m < 1) continue;
            r.soak.n += m; const got = typeof healUnit === "function" ? healUnit(f, f.maxHealth * HABIT.soak * m, f) : 0; _hbSay(f, "SOAK UP \u00b7 HEALS " + Math.round(got) + " HEALTH", "SOAK UP", "#ff9bd4"); } }
}

// ── FETCH, YOURS ── (a robot's: js/circuitcards.js _ccFetch)
function habitFetchLeft(f) { const r = _hbIs(f, "drone") ? _hbRec(f) : null; return !!r && !r.fetched; }
function habitFetchWhy(f) {   // why it cannot now, or ""
    if (!_hbIs(f, "drone") || _cbHolderOf(f) !== _cb) return "NOT A DRONE"; if (!habitFetchLeft(f)) return "USED THIS BATTLE"; if (!_cwPlanning() || !_cbAlive(f)) return "ONLY WHILE YOU PLAN";
    if (_cbSpent(f)) return _cbTurnSay(f); if (!cardPileOld(_cb).length) return cardDiscardN(_cb) ? "ONLY THIS ROUND'S CARDS ARE IN YOUR DISCARD PILE" : "YOUR DISCARD PILE IS EMPTY"; if (_cbHandRoom(_cb) < 1) return "YOUR HAND IS FULL";
    const W = _cbModsWaiting(f), k = Object.keys(W)[0]; return k && _cbLastThing(f) ? _cbModsSay(W, k) : "";
}
function habitFetching() { const P = _cb.fetch; return P && P.round === _cb.round && _cwPlanning() && !habitFetchWhy(P.f) ? P : null; }   // (the Drone whose card is being picked)
function habitFetchAsk(f) {   // its FETCH tapped: the pile opens to pick from
    const why = habitFetchWhy(f); if (why) { _cb.say = { text: _cbLogName(f) + " \u00b7 " + why, until: _cbF() + 120 }; _cbRefresh(); return false; }
    _cb.ashPick = null; _cb.fetch = { f, round: _cb.round }; _cb.say = { text: _cbLogName(f) + " \u00b7 TAP THE CARD YOU WANT", until: _cbF() + 150 }; _cbRefresh(); if (typeof _cfPileOpen === "function") _cfPileOpen(); return true;
}
function habitFetchNone() { _cb.fetch = null; return true; }
function habitFetchTake(kind, id) {   // a card of the pile tapped: in the hand, its turn spent
    const P = habitFetching(); if (!P) return false; const f = P.f, k = kind === "energy" ? "energy" : "tactic"; if (!_cwPileOut(_cb, k, id)) return false; _cb.fetch = null;
    const r = _hbRec(f), again = _cb.acted.has(f); _cwHandOf(_cb, k).push(id); if (again) _cbSecondUse(f); _cb.acted.add(f); f._cbActWord = "FETCH"; r.fetched = { r: _cwRoundKey(), f, kind: k, id, again }; _cbUndoNote("fetch", { f, rec: r.fetched });
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "FETCH", color: "#9fd8ff", size: 13, life: 60, vy: -0.04 });
    _cb.say = { text: _cbLogName(f) + " \u00b7 FETCH \u00b7 " + _cbDullName(k, id) + " IS IN YOUR HAND", until: _cbF() + 150 }; _cbLogAdd(_cbLogName(f) + " \u00b7 FETCH \u00b7 " + _cbDullName(k, id) + " INTO YOUR HAND", "you"); _cbShuffleCheck(); _cbRefresh(); return true;
}
function habitFetchedNow(f) {   // what it fetched this round and may still be taken back (its card still in the hand), or null
    const r = _hbIs(f, "drone") && _cbHolderOf(f) === _cb ? _hbRec(f) : null, q = r && r.fetched; return q && q.r === _cwRoundKey() && _cwPlanning() && _cwHandOf(_cb, q.kind).indexOf(q.id) >= 0 ? q : null;
}
function habitFetchBack(f) {   // UNDO, RESET: the card in the pile again, its turn its own
    const q = habitFetchedNow(f); if (!q) return false; const L = _cwHandOf(_cb, q.kind); L.splice(L.lastIndexOf(q.id), 1); _cwPileIn(_cb, q.kind, q.id, true); _hbRec(f).fetched = null; f._cbActWord = null;
    if (q.again || _cb.orders.some(o => o.f === f)) _cbSecondBack(f); else _cb.acted.delete(f); _cb.undo = (_cb.undo || []).filter(u => u.rec !== q); return true;
}
function habitFetchedAny() { return _cbSquad().some(f => f && !!habitFetchedNow(f)) || (habitsOn(_cb) && !!_cb.en.hab && [..._cb.en.hab.values()].some(r => r.fetched && r.fetched.r === _cwRoundKey())); }   // (END TURN may be pressed though nothing was ordered)

// ── ON THE SCREEN ── a tile of the creature's own card, under its die's (js/battleui.js _uniUnitFill): the habit's name, its rule, and for a Drone of yours its button; an enemy's the same, without
function habitTell(f) { const D = habitDef(f); if (!D) return null; const mine = _cbHolderOf(f) === _cb; return { name: D.name, who: D.who, rule: (!mine && D.foe) || D.rule, short: D.short }; }
function habitPlain(t) { return String(t).replace(/<<|>>/g, ""); }
function habitSig(u) { if (!_hbIs(u, habitOf(u))) return ""; const h = habitOf(u); return h + (h === "drone" ? (habitFetchLeft(u) ? 1 : 0) + habitFetchWhy(u) : h === "mollusk" ? habitPearlAt(u) : ""); }
function habitRowHTML(u) {
    if (!_hbIs(u, habitOf(u))) return ""; const D = habitTell(u), h = habitOf(u), mine = _cbHolderOf(u) === _cb, col = typeof CARD_ART !== "undefined" && CARD_ART.species && CARD_ART.species[h] ? CARD_ART.species[h] : "#cfe0ff", left = h !== "drone" || habitFetchLeft(u), why = mine && h === "drone" ? habitFetchWhy(u) : "";
    return '<div class="fx-r hb-r" data-habit="' + h + '" style="--c:' + col + '"><i class="fx-p hb-ic"></i><div class="fx-w"><b>' + D.name + "</b><small>" + D.who + "'S HABIT" + (left ? "" : " \u00b7 USED") + "</small></div><p>" + _cfEsc(D.rule).replace(/&lt;&lt;/g, "<b>").replace(/&gt;&gt;/g, "</b>") + '</p><div class="fx-js"><span class="un-tok">' + D.short + "</span></div>"
        + (mine && h === "drone" && left ? '<button type="button" class="hb-go' + (why ? " no" : "") + '" aria-label="Fetch a card from your discard pile' + (why ? ". Not now: " + _cfEsc(why.toLowerCase()) : "") + '">FETCH A CARD</button>' : "") + "</div>";
}
function habitRowOn(box, u) {   // its emblem drawn, its button live
    const i = box.querySelector(".hb-ic"); if (i && typeof cardArtMark === "function" && typeof cardArtEmblemClass === "function") { try { cardArtMark(i, cardArtEmblemClass(habitOf(u)), "emb"); } catch (e) { /* its name alone */ } }
    const b = box.querySelector(".hb-go"); if (b) b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); habitFetchAsk(u); });
}
