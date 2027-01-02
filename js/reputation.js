// ── REPUTATION: THE COMPANIES' CHALLENGES (docs/CARD-REDESIGN.md §5.2; the owner, 2026-12-26 to 28: "quests or little like challenges you can do to like upgrade your reputation with the companies and get
// shards that way"; "A ladder"; "Only your sponsor's"; "Lower prices"; "On the deck screen"; "No, never lose any"; "something easier, like [...] healing followers with their cards specifically, or gathering
// energy for other ones"; "build the company challenges") ──
//   SPONSOR    a deck names one company (js/decks.js `sponsor`, picked on the deck's own screen) and holds REP.need of its tactic cards at least: then that company's three challenges count in its battles
//   LADDER     REP.levels levels a company, three challenges each; all three done, the next level's three begin with the next battle. The top reached, it is over; nothing is ever lost
//   COUNTED    every card battle against a robot, won or lost; not a FORFEIT, not the Circuit's tutorial, not the test chamber, not the website's background. A count carries on from battle to battle
//   PAID       each challenge pays its shards as the battle ends (REP.pay, by level); each level takes REP.off more off that company's single cards, packs and boxes (js/cards.js shopPrice), and gives you
//              one of three of its GEAR cards (js/gear.js; the owner, 2026-12-29)
// Outside the battle altogether, so a robot has nothing to match (docs/FACILITY-CIRCUIT.md §4). THE AGENT'S, PROVISIONAL: every number here but the levels and the three; every challenge's wording.
// HOW IT COUNTS: the battle's code calls the notes below (repHit, repHeal, ...) as things happen; each adds to `_repB.n`, by the challenge's key; repBattleEnd settles it. Nothing is counted while you plan
// that you could still take back: the cards placed are read at END TURN (repPlan), and only what can never be undone (a heal, a swap, an energy given) as it happens.
const REP = { need: 8, levels: 5, off: 0.05, pay: [10, 20, 30, 40, 50], show: 9000, held: 1200 };
const REP_LADDER = {   // a company: what it cares about; its levels, three each: [key, how many, words]
    grudge: { likes: "damage", col: "#ff6a2b", font: "MK Stencil", steps: [
        [["play", 5, "Play 5 of our cards"], ["hitc", 3, "Land 3 attacks with our cards on them"], ["ko", 3, "Knock out 3 enemies"]],
        [["hitc", 8, "Land 8 attacks with our cards on them"], ["back", 5, "Push enemies back 5 times"], ["ko2r", 1, "Knock out 2 enemies in one round"]],
        [["over", 5, "OVERLOAD 5 of our cards"], ["ko", 10, "Knock out 10 enemies"], ["half", 1, "Take half an enemy's health with one hit"]],
        [["hitc", 25, "Land 25 attacks with our cards on them"], ["two", 5, "Put 2 of our cards on one attack, 5 times"], ["win5", 1, "Win by the end of round 5"]],
        [["over", 15, "OVERLOAD 15 of our cards"], ["ko", 25, "Knock out 25 enemies"], ["ko2a", 1, "Knock out 2 enemies with one attack"]] ] },
    motherwall: { likes: "blocking", col: "#e9edf2", font: "MK Unbounded", steps: [
        [["play", 5, "Play 5 of our cards"], ["stop", 3, "Stop 3 hits with our cards"], ["block", 5, "Block 5 hits"]],
        [["stop", 8, "Stop 8 hits with our cards"], ["warr", 3, "Get 3 of our cards back by WARRANTY"], ["winup", 1, "Win with nobody knocked out"]],
        [["who", 3, "Guard 3 different followers with our cards"], ["block", 15, "Block 15 hits"], ["clean", 1, "Take no damage in a round they attack you"]],
        [["stop", 20, "Stop 20 hits with our cards"], ["warr", 10, "Get 10 of our cards back by WARRANTY"], ["winup", 3, "Win 3 battles with nobody knocked out"]],
        [["stop", 40, "Stop 40 hits with our cards"], ["block3", 1, "Block 3 hits in one round"], ["winhalf", 1, "Win with every follower above half health"]] ] },
    morewatt: { likes: "energy", col: "#ffe21f", font: "MK Dela", steps: [
        [["play", 5, "Play 5 of our cards"], ["gather", 5, "Gather 5 energy"], ["spend", 15, "Spend 15 energy"]],
        [["gatherc", 5, "Gather 5 energy with our cards"], ["onall", 1, "Put energy on every follower in one round"], ["ult", 1, "Use an Ultimate"]],
        [["gather", 25, "Gather 25 energy"], ["drawc", 5, "Draw 5 cards with our cards"], ["play2", 5, "Play 2 of our cards in one round, 5 times"]],
        [["gatherc", 15, "Gather 15 energy with our cards"], ["spend", 60, "Spend 60 energy"], ["ult", 5, "Use 5 Ultimates"]],
        [["gather", 75, "Gather 75 energy"], ["play2", 15, "Play 2 of our cards in one round, 15 times"], ["ult2", 1, "Use 2 Ultimates in one battle"]] ] },
    kelvin: { likes: "aim", col: "#8fd4ff", font: "MK Michroma", steps: [
        [["play", 5, "Play 5 of our cards"], ["hitc", 3, "Land 3 attacks with our cards on them"], ["hit", 10, "Land 10 attacks"]],
        [["hitc", 8, "Land 8 attacks with our cards on them"], ["ice", 3, "Put 3 cards ON ICE"], ["far", 5, "Land 5 attacks from 3 hexes away or more"]],
        [["refund", 5, "Get energy back by REFUND 5 times"], ["hit", 30, "Land 30 attacks"], ["winaim", 1, "Win with 1 miss at most"]],
        [["hitc", 25, "Land 25 attacks with our cards on them"], ["ice", 10, "Put 10 cards ON ICE"], ["allone", 1, "Hit one enemy with every follower in one round"]],
        [["refund", 15, "Get energy back by REFUND 15 times"], ["hit", 80, "Land 80 attacks"], ["row", 10, "Land 10 attacks in a row"]] ] },
    honeybane: { likes: "poison and healing", col: "#e8b64a", font: "MK Bodoni", steps: [
        [["play", 5, "Play 5 of our cards"], ["healc", 3, "Heal your followers 3 times with our cards"], ["poison", 3, "Poison 3 enemies"]],
        [["healc", 8, "Heal your followers 8 times with our cards"], ["refill", 3, "REFILL 3 of our cards"], ["poison2", 1, "Have 2 enemies POISONED at once"]],
        [["heallow", 5, "Heal a follower under half health with our cards, 5 times"], ["poison", 15, "Poison 15 enemies"], ["dumpc", 5, "DUMP 5 enemy cards with our cards"]],
        [["healc", 25, "Heal your followers 25 times with our cards"], ["refill", 10, "REFILL 10 of our cards"], ["kopoison", 8, "Knock out 8 POISONED enemies"]],
        [["healc", 40, "Heal your followers 40 times with our cards"], ["healall", 1, "Heal every follower in one round"], ["poisonall", 1, "Have every enemy POISONED at once, with 2 or more standing"]] ] },
    elsewhere: { likes: "moving things", col: "#c08bff", font: "MK Syncopate", steps: [
        [["play", 5, "Play 5 of our cards"], ["movec", 3, "Move anyone 3 times with our cards, yours or theirs"], ["walk", 20, "Walk 20 hexes"]],
        [["movec", 8, "Move anyone 8 times with our cards"], ["shove", 5, "Push, pull or swap enemies 5 times"], ["shove2", 1, "Move 2 different enemies in one round"]],
        [["here", 3, "Play 3 of our cards from your discard pile"], ["trade", 3, "TRADE 3 cards"], ["crash", 1, "Push an enemy into a wall or another enemy"]],
        [["movec", 25, "Move anyone 25 times with our cards"], ["here", 10, "Play 10 of our cards from your discard pile"], ["dodge", 10, "Make enemies miss 10 times"]],
        [["movec", 40, "Move anyone 40 times with our cards"], ["shove", 40, "Push, pull or swap enemies 40 times"], ["winmoved", 1, "Win with every enemy moved at least once"]] ] },
};
const REP_MAKERS = Object.keys(REP_LADDER);   // (DOUBLE EIGHT and OFFBRAND sponsor nobody)

// ── WHERE YOU STAND ── { company: { l: the levels reached, p: its three counts, row: attacks landed in a row, who: the followers guarded; t, g, o: its gear, js/gear.js } }; kept with your cards and decks (js/decks.js), a NEW GAME too
let _rep = {}, _repB = null, _repNews = null;
function _repOf(m) { return _rep[m] || (_rep[m] = { l: 0, p: [0, 0, 0], row: 0, who: [], t: 0, g: [], o: [] }); }
function repReset() { _rep = {}; _repB = null; _repNews = null; gearPageReset(); }
function repIs(m) { return typeof m === "string" && Object.prototype.hasOwnProperty.call(REP_LADDER, m); }
function repLevel(m) { return repIs(m) && _rep[m] ? _rep[m].l : 0; }
function repSteps(m) { return repIs(m) ? REP_LADDER[m].steps[repLevel(m)] || null : null; }   // (null: its ladder is over)
function repRows(m) { const L = repSteps(m), S = L && _repOf(m); return L ? L.map(([key, need, text], i) => ({ key, need, text, at: Math.min(need, S.p[i] | 0), done: (S.p[i] | 0) >= need, pay: REP.pay[S.l] })) : []; }
function repSaveCollect() { const co = {}; for (const m in _rep) { const S = _rep[m]; if (S.l || S.row || S.p.some(Boolean) || S.o.length) co[m] = gearSave(S, { l: S.l, p: S.p.slice(), row: S.row, who: S.who.slice() }); } return { v: 1, co }; }
function repSaveApply(o) {   // (a game saved before it, or anything odd: from the start; a count past its goal is held to it)
    repReset(); if (!o || typeof o !== "object" || o.v !== 1 || !o.co || typeof o.co !== "object") return;
    const int = (v, most) => Number.isFinite(v) ? Math.max(0, Math.min(most, Math.floor(v))) : 0;
    for (const m of REP_MAKERS) { const r = Object.prototype.hasOwnProperty.call(o.co, m) ? o.co[m] : null; if (!r || typeof r !== "object") continue; const S = _repOf(m); S.l = int(r.l, REP.levels); gearLoad(m, S, r); const L = REP_LADDER[m].steps[S.l]; if (!L) continue;
        S.p = L.map((c, i) => int(Array.isArray(r.p) ? r.p[i] : 0, c[1])); if (S.p.every((n, i) => n >= L[i][1])) { S.l++; S.p = [0, 0, 0]; continue; } S.row = int(r.row, 999); S.who = Array.isArray(r.who) ? r.who.filter(u => typeof u === "string" || typeof u === "number").slice(0, 12) : []; }
}

// ── A DECK'S SPONSOR ── (js/decks.js: `sponsor` on the deck)
function repSponsor(d) { return d && repIs(d.sponsor) ? d.sponsor : null; }
function repDeckN(d, m) { let n = 0; if (d && d.cards) for (const key in d.cards) if (deckKeyKind(key) === "tactic" && cardMakerOf(deckKeyId(key)) === m) n += Math.min(deckHas(d, key), deckKeyOwned(key)); return n; }   // (its cards of the company, those you own: what a battle deals)
function repSponsorSet(i, m) { const d = deckAt(i); if (!d || (m && !repIs(m)) || (typeof cardBattleActive === "function" && cardBattleActive())) return false; if (m) d.sponsor = m; else delete d.sponsor; return true; }
function repCounts(d) { const m = repSponsor(d); return !!m && repDeckN(d, m) >= REP.need; }

// ── THE LOWER PRICES ── (js/cards.js shopPrice, packPrice: what you pay; what a card is worth and what a sale pays are not touched)
function repOff(m) { return repLevel(m) * REP.off; }
function repPrice(m, v) { const k = repOff(m); return k > 0 && v > 0 ? Math.max(1, Math.round(v * (1 - k))) : v; }

// ── THE COUNT OF A BATTLE ──
function repBattleBegin() {   // (js/cardbattle.js _cbBegin, once the enemies and the decks are there)
    _repB = null; const off = f => typeof f === "function" && f();
    if (typeof cardBattleOneHand !== "function" || !cardBattleOneHand() || off(typeof testChamberOn === "function" && testChamberOn) || off(typeof attractOn === "function" && attractOn) || off(typeof circuitTutorialOn === "function" && circuitTutorialOn)) return false;
    if (!(_cb.foes || []).some(a => a && a.circuitRobot)) return false; const d = typeof deckActive === "function" ? deckActive() : null; if (!repCounts(d)) return false;
    _repB = { m: repSponsor(d), n: {}, r: null, t: null, ice: 0, down: new Set(), moved: new Set(), poison: 0, miss: 0, row: _repOf(repSponsor(d)).row, best: 0, who: new Set(_repOf(repSponsor(d)).who), paid: [], ults: 0, card: null };
    return true;
}
function _repOn() { return _repB && typeof _cb !== "undefined" && _cb.phase === "on" ? _repB : null; }
function _repAdd(key, n) { if (_repB) _repB.n[key] = (_repB.n[key] | 0) + (n === undefined ? 1 : n); }
function _repR() { const k = _cwRoundKey(); return _repB.r && _repB.r.k === k ? _repB.r : (_repB.r = { k, ko: 0, block: 0, shoved: new Set(), by: new Map(), healed: new Set(), hit: false, onAll: false }); }   // (this round's)
function _repT() { const T = _cb.turn; return _repB.t && _repB.t.T === T ? _repB.t : (_repB.t = { T, land: false, ko: 0, stop: new Set(), block: new Set(), miss: new Set(), push: new Set() }); }   // (this turn's: one creature's, or your planning)
function _repOurs(id) { return !!id && cardMakerOf(id) === _repB.m; }
function _repFoe(a) { return !!a && _cb.foes.indexOf(a) >= 0; }
function _repYours(a) { return !!a && !!_cb.squad && _cb.squad.indexOf(a) >= 0; }
function _repUp(a) { return !!a && !a.dead && a.health > 0; }
function _repMine() { return (_cb.squad || []).filter(f => f && f.isFollower && _repUp(f)); }   // (yours still standing)
function _repOursOn(T) { return T && T.mods ? T.mods.filter(C => _repOurs(_cbChanceId(C))).length : 0; }   // (the sponsor's MODIFY cards on an attack)

// A CARD AT WORK: what `fn` does is done by card `id` (js/cardbattle.js: a card placed, a TEAM card, a MODIFY card's effect as its blow lands): heals and pushes read it (`card`); the energy it brings and who
// it moves by swapping are seen by comparing before and after
function _repEnergy() { const E = _cb.en; let n = (E.hand || []).length + (Array.isArray(E.bank) ? E.bank.length : 0); for (const a of E.on.values()) n += a.length; return n; }
function _repSpent() { const S = _cb.en && _cb.en.spent; return S && S.r === _cwRoundKey() ? S.L : []; }
function repCard(id, fn) {
    if (!_repOn() || !_cb.en || !_cb.en.on || _repB.card) return fn(); const B = _repB, e0 = _repEnergy(), had = _repSpent().slice(), at = new Map(_cb.slots); let out; B.card = id;
    try { out = fn(); } finally { B.card = null; }
    if (_repB !== B || _cb.phase !== "on") return out;
    const paid = _repSpent().filter(p => had.indexOf(p) < 0).reduce((n, p) => n + p.length, 0), got = _repEnergy() - e0 + paid; if (got > 0) { _repAdd("gather", got); if (_repOurs(id)) _repAdd("gatherc", got); }
    for (const [u, q] of _cb.slots) { const p = at.get(u); if (p && (Math.abs(p.x - q.x) > 1e-6 || Math.abs(p.y - q.y) > 1e-6)) _repMoved(u, id, false); }   // (SWAP, PHASE SWAP: they stand elsewhere at once)
    return out;
}
function repMod(source, C, fn) { return _repOn() && _repYours(_cbFrom(source)) ? repCard(_cbChanceId(C), fn) : fn(); }
// SOMEONE MOVED by a push, a pull or a swap of yours (card: the card that did it, or none; own: a step of its own, by a card)
function _repMoved(u, card, own) {
    if (_repOurs(card)) _repAdd("movec"); if (own || !_repFoe(u)) return;
    _repAdd("shove"); _repB.moved.add(u); const R = _repR(); R.shoved.add(u); if (R.shoved.size === 2) _repAdd("shove2");
}
function repPushTag() { if (!_repOn()) return null; const T = _cb.turn; return _repB.card || (T && T.who === "act" && _repYours(T.f)) ? { card: _repB.card, T } : null; }   // (js/cardbattle.js cardBattlePush: whose doing it is, yours alone)
function repPushed(Q) {   // (js/cardbattle.js _cbPushes, each one where it stopped)
    if (!_repOn()) return; for (const q of Q) { if (!q.rep || !q.t) continue; const foe = _repFoe(q.t);
        if (q.k > 0) { const P = _repT().push; if (q.rep.card || q.own || !P.has(q.t)) { if (!q.rep.card) P.add(q.t);   // (a move that pulls frame by frame moves it once)
            _repMoved(q.t, q.rep.card, q.own); if (foe && !q.own && !q.to) _repAdd("back"); } }
        if (foe && !q.own && !q.to && q.n > 0 && q.k < q.n && _repUp(q.t)) _repAdd("crash"); }
}
// END TURN: the cards placed and staying (js/cardbattle.js _cbSpeedStart), before any goes back into the deck
function repPlan() {
    if (!_repOn()) return; const B = _repB, L = cardRound(_cb); let ours = 0;
    for (const c of L) { if (!_repOurs(c.id)) continue; ours++; _repAdd("play"); if (c.way) _repAdd(c.way); if (c.who && !(CARD_CHANCE[c.id].intercept || CARD_CHANCE[c.id].cover)) for (const g of c.who) _repGuards(g); }   // (way: "over", "refill", "here")
    if (ours >= 2) _repAdd("play2");
    const ice = _cb.tc.iced | 0; if (ice > B.ice) _repAdd("ice", ice - B.ice); B.ice = ice;
    const S = _repSpent(), on = new Set(); for (const p of S) { B.paid.push([p, p.length]); if (p.f && p.onNew && p.onNew.some(Boolean)) on.add(p.f); }
    const sq = _repMine(); if (sq.length && sq.every(f => on.has(f) || _cbEnNwOf(f).some(Boolean))) _repAdd("onall");
    repSweep();
}
function _repPay() { const B = _repB; for (const [p, n] of B.paid) if (!p._un) _repAdd("spend", n); B.paid = []; }   // (once its orders are played: one that could not be is given back)
function _repGuards(g) { const u = g && (g.uid || g.name || g.evolved); if (u) _repB.who.add(u); }
function repStepped(c, t) { if (_repOn() && _repOurs(c.id) && _repYours(t)) { _repGuards(t); _repStop(t); } }   // (js/cardburn.js cardStepped: INTERCEPT, COVER take the hit for t)
function repRoundOver() {   // (js/cardburn.js cardRoundOver, the round just played)
    if (!_repOn()) return; _repPay(); repSweep(); const k = _cwRoundKey(), R = _repR(); if (R.hit && !(_cb.squad || []).some(f => f && f._cbHurtK === k)) _repAdd("clean");
}
// YOUR ATTACKS
function repPlayed(kind, T) { if (!_repOn() || !T || !_repYours(T.f)) return; if (_repOursOn(T) >= 2) _repAdd("two"); if (kind === "ult") { _repAdd("ult"); if (++_repB.ults === 2) _repAdd("ult2"); } }   // (js/cardbattle.js cardBattlePlay)
function repHit(t, src, dmg) {   // (js/cardbattle.js cardBattleHurt: a blow of yours took `dmg` of an enemy's health)
    if (!_repOn() || !_repFoe(t) || !_repYours(src)) return; const T = _cb.turn, R = _repR(), was = t.health + dmg;
    if (t.maxHealth > 0 && Math.min(dmg, was) >= t.maxHealth / 2) _repAdd("half");
    let S = R.by.get(t); if (!S) R.by.set(t, S = new Set()); const sq = _repMine(), full = () => sq.length >= 2 && sq.every(f => S.has(f)), had = full(); S.add(src); if (!had && full()) _repAdd("allone");
    if (!T || T.who !== "act" || T.f !== src) return; const A = _repT(); if (A.land) return; A.land = true;
    _repAdd("hit"); if (_repOursOn(T)) _repAdd("hitc"); if (_cbHexDist(src, t) >= 3) _repAdd("far"); _repB.row++; _repB.best = Math.max(_repB.best, _repB.row);
}
function repMiss(by, t) {   // an attack missed (js/cardbattle.js _cbMissSay; js/helpers.js, a BLINDED one's), once a turn for each it missed
    if (!_repOn()) return; const s = _cbFrom(by), A = _repT(); if (A.miss.has(t)) return; A.miss.add(t);
    if (_repFoe(s)) { _repAdd("dodge"); _repR().hit = true; } else if (_repYours(s)) { _repB.miss++; _repB.row = 0; }
}
function repFelled(t, src) {   // (js/cardbattle.js cardBattleFelled; whoever falls without a blow, a burn's or a poison's, is found by the sweep)
    if (!_repOn() || !_repFoe(t) || _repB.down.has(t)) return; _repB.down.add(t); _repAdd("ko"); const R = _repR(), T = _cb.turn; if (++R.ko === 2) _repAdd("ko2r"); if (t.toxicWeakened > 0 || t.poisoned > 0) _repAdd("kopoison");
    if (src && T && T.who === "act" && T.f === _cbFrom(src) && _repYours(T.f) && ++_repT().ko === 2) _repAdd("ko2a");
}
function repSweep() { if (!_repOn()) return; for (const a of _cb.foes) if (a && !_repUp(a)) repFelled(a, null); _repPoisoned(); }
// THEIRS ON YOU
function repBlocked(t, src) { if (!_repOn() || !_repYours(t) || !_repFoe(_cbFrom(src))) return; const A = _repT(); if (A.block.has(t)) return; A.block.add(t); _repAdd("block"); if (++_repR().block === 3) _repAdd("block3"); }   // (js/cardbattle.js instinctBlocked)
function _repStop(t) { const A = _repT(); _repR().hit = true; if (A.stop.has(t)) return; A.stop.add(t); _repAdd("stop"); }
function repStruck(t, src, by) {   // an enemy's blow reached one of yours (js/cardbattle.js cardBattleStruck), or a TEAM card turned it away (by: "teamShield", "teamBlast"): is a guard of the sponsor's on?
    if (!_repOn() || !_repYours(t) || !_repFoe(_cbFrom(src))) return; _repR().hit = true;
    for (const c of (_cb.tc.warr || []).concat(cardRound(_cb))) { const C = CARD_CHANCE[c.id]; if (!C || !c.who || !_repOurs(c.id) || !(c.until >= _cb.round)) continue;
        if (by ? C[by] : C.bait ? c.f === t : !(C.teamShield || C.teamBlast || C.intercept || C.cover) && c.who.indexOf(t) >= 0) { _repStop(t); return; } }
}
// THE REST
function repHeal(t, got, was) {   // (js/combat.js healUnit)
    if (!_repOn() || !(got > 0) || !_repYours(t)) return; if (_repOurs(_repB.card)) { _repAdd("healc"); if (was < t.maxHealth / 2) _repAdd("heallow"); }
    const S = _repR().healed, sq = _repMine(), full = () => sq.length >= 2 && sq.every(f => S.has(f)), had = full(); S.add(t); if (!had && full()) _repAdd("healall");
}
function _repPoisoned() { const L = _cb.foes.filter(_repUp), n = L.filter(a => a.toxicWeakened > 0 || a.poisoned > 0).length; if (n >= 2) { _repAdd("poison2"); if (n === L.length) _repAdd("poisonall"); } }
function repStatus(t, kind) { if (_repOn() && kind === "poison" && _repFoe(t)) { _repAdd("poison"); _repPoisoned(); } }   // (js/cardbattle.js instinctStatus: put on afresh)
function repWalk(u, n) { if (_repOn() && _repYours(u) && n > 0) _repAdd("walk", n); }   // (js/cardbattle.js _cbWalkTick: arrived)
function repBank(n) { if (_repOn()) _repAdd("gather", n); }   // (an energy harvested off a follower: +1; its UNDO: -1)
function _repNamed(name) { return Object.keys(CARD_CHANCE).find(id => CARD_CHANCE[id].name === name) || null; }
function repDraw(source, n, en, name) { if (!_repOn() || !_repYours(_cbFrom(source))) return; const ours = _repOurs(_repNamed(name)); if (ours) _repAdd("drawc", n); if (en > 0 && !_repB.card) { _repAdd("gather", en); if (ours) _repAdd("gatherc", en); } }   // (js/cardburn.js cardDraw; a card placed: repCard sees its energy)
function repDump(source, n, name) { if (_repOn() && _repYours(_cbFrom(source)) && _repOurs(_repNamed(name))) _repAdd("dumpc", n); }
function repBack(H, key, n) { if (_repOn() && H === _cb) _repAdd(key, n); }   // ("warr" a card back by WARRANTY; "refund"; "trade", -1 as it is undone)

// THE BATTLE OVER (js/cardbattle.js _cbMarketEnd; result "win", "loss", "run" a FORFEIT, or null: ended any other way): what was counted goes onto the three, what is done is paid
function repBattleEnd(result) {
    const B = _repB; if (B && (result === "win" || result === "loss")) {
        _repPay(); repSweep(); if (result === "win") { const sq = (_cb.squad || []).filter(f => f && f.isFollower), k = _cwRoundKey(); if (B.r && B.r.k === k && B.r.hit && !sq.some(f => f._cbHurtK === k)) _repAdd("clean");
            if (_cb.round <= 5) _repAdd("win5"); if (sq.every(_repUp)) _repAdd("winup"); if (sq.every(f => f.health > f.maxHealth / 2 && !f.dead)) _repAdd("winhalf"); if (B.miss <= 1) _repAdd("winaim"); if (_cb.foes.length && _cb.foes.every(a => B.moved.has(a))) _repAdd("winmoved"); }
        repSettle(B);
    }
    _repB = null;
}
function repSettle(B) {
    const S = _repOf(B.m), L = REP_LADDER[B.m].steps[S.l]; S.row = B.row; S.who = Array.from(B.who).slice(0, 12); if (!L) return null;
    const rows = L.map(([key, need, text], i) => { const from = Math.min(need, S.p[i] | 0), n = Math.max(0, B.n[key] | 0), to = Math.min(need, from >= need ? need : key === "row" ? (B.best >= need ? need : B.row) : key === "who" ? B.who.size : from + n), pay = to >= need && from < need ? REP.pay[S.l] : 0; S.p[i] = to; return { text, need, from, to, pay }; });   // (in a row: the row as it stands now)
    const paid = rows.reduce((n, r) => n + r.pay, 0), up = rows.every(r => r.to >= r.need); if (paid && typeof shardCount === "number") shardCount += paid;
    if (up) { S.l++; S.p = [0, 0, 0]; S.who = []; }
    if (up || rows.some(r => r.to !== r.from)) _repNews = { m: B.m, rows, paid, up: up ? S.l : 0, gear: gearOwed(B.m) > 0 }; return rows;
}

// ── ON THE SCREEN ──
function _repTint(e, col) { if (e.style && e.style.setProperty) e.style.setProperty("--c", col); }   // (its company's colour)
function _repEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function _repName(m) { return typeof CARD_MAKERS !== "undefined" ? CARD_MAKERS[m].name.toUpperCase() : m; }
function _repBrand(m, cls) { const e = _repEl("b", "rp-n " + (cls || ""), _repName(m)); e.style.fontFamily = "'" + REP_LADDER[m].font + "', var(--gl-ff, sans-serif)"; return e; }
function _repPips(m) { const w = _repEl("span", "rp-pips"), n = repLevel(m); w.setAttribute("aria-label", "LEVEL " + n + " OF " + REP.levels); for (let i = 0; i < REP.levels; i++) w.appendChild(_repEl("i", i < n ? "on" : "")); return w; }
function _repPct(m) { return Math.round(repOff(m) * 100); }
function _repBar(r, at, from) {   // a challenge: its words, how far, its shards
    const done = at >= r.need, q = _repEl("div", "rp-q" + (done ? " done" : "")), k = _repEl("div", "rp-k"), b = _repEl("div", "rp-b"), f = _repEl("i"); q.appendChild(_repEl("div", "rp-o", done ? "\u2713" : "")); q.appendChild(_repEl("div", "rp-t", r.text));
    k.appendChild(_repEl("span", "", done ? "DONE" : at + " of " + r.need + (from !== undefined && at > from ? "  (+" + (at - from) + ")" : ""))); f.style.width = Math.round(100 * at / r.need) + "%"; b.appendChild(f); k.appendChild(b); q.appendChild(k); q.appendChild(_repEl("div", "rp-p", r.pay ? "\u25c6" + r.pay : "")); return q;
}
// the deck's own screen (js/cardsui.js _cdGdBuilder): a strip in the deck's column, the page it opens over your cards
let _repPage = false;
function repPageOpen() { return _repPage; }
function repPageClose() { const was = _repPage; _repPage = false; gearPageReset(); return was; }
function repPageOpenAt() { gearPageReset(); _repPage = true; }
function repStrip(d) {
    const owed = gearOwedAt(repSponsor(d))[0], m = repSponsor(d), e = _repEl("button", "rp-s" + (m ? "" : " none")), top = _repEl("span", "rp-top"); e.type = "button"; if (m) _repTint(e, REP_LADDER[m].col);
    top.appendChild(_repEl("span", "", "SPONSOR")); top.appendChild(_repEl("span", "", _repPage ? "CLOSE \u2715" : m ? "OPEN \u25b8" : "PICK \u25b8")); e.appendChild(top);
    if (!m) { e.appendChild(_repEl("b", "rp-n", "NO SPONSOR YET")); e.appendChild(_repEl("span", "rp-low", "Do a company's challenges for its gear, shards and lower prices.")); }
    else { const n = repDeckN(d, m), l = _repEl("span", "rp-low"), done = repRows(m).filter(r => r.done).length; e.appendChild(_repBrand(m)); l.appendChild(_repEl("span", "", "LEVEL " + repLevel(m) + (repLevel(m) >= REP.levels ? " \u00b7 THE TOP" : " \u00b7 " + done + " OF 3 DONE"))); l.appendChild(_repEl("span", n >= REP.need ? "ok" : "bad", n >= REP.need ? n + " CARDS \u2713" : n + " OF " + REP.need + " CARDS")); e.appendChild(l); }
    if (owed && !_repPage) e.appendChild(_repEl("span", "rp-gear", "PICK YOUR GEAR \u25b8"));   // (a level's gear waits to be picked: js/gear.js)
    e.addEventListener("click", ev => { ev.stopPropagation(); _repPage = !_repPage; gearPageReset(); if (_repPage && typeof _cdDeckFull !== "undefined") _cdDeckFull = "coll";   /* (it lies over your cards, in full) */ if (typeof cardsRender === "function") cardsRender(true); }); return e;
}
function repPage(i, d) {
    if (gearPageUp(repSponsor(d))) return gearPage(repSponsor(d));   // (a pick waiting comes first: js/gear.js)
    const p = _repEl("div", "rp"), hd = _repEl("div", "rp-hd"), h = _repEl("div"), x = _repEl("button", "rp-x", "\u2715 DONE"), g = _repEl("div", "rp-co"), m = repSponsor(d), go = () => { if (typeof cardsRender === "function") cardsRender(true); }; x.type = "button"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "THIS DECK'S SPONSOR");
    h.appendChild(_repEl("h2", "", "PICK THIS DECK'S SPONSOR")); h.appendChild(_repEl("div", "rp-sub", "Only its challenges count in battle. The deck needs " + REP.need + " of its cards.")); hd.appendChild(h); hd.appendChild(x); p.appendChild(hd); x.addEventListener("click", ev => { ev.stopPropagation(); repPageClose(); go(); });
    for (const k of REP_MAKERS) { const b = _repEl("button", "rp-c" + (k === m ? " on" : "")), r = _repEl("span", "rp-r"), n = repDeckN(d, k); b.type = "button"; b.setAttribute("aria-pressed", k === m ? "true" : "false"); b.setAttribute("data-maker", k); _repTint(b, REP_LADDER[k].col); b.appendChild(_repBrand(k)); r.appendChild(_repPips(k)); r.appendChild(_repEl("span", n >= REP.need ? "ok" : "", n >= REP.need ? n + " cards \u2713" : n + " of " + REP.need + " cards")); b.appendChild(r);
        b.addEventListener("click", ev => { ev.stopPropagation(); if (repSponsorSet(i, k)) go(); }); g.appendChild(b); }
    p.appendChild(g); if (!m) { p.appendChild(_repEl("div", "rp-none", "Tap a company to see what it wants and the gear it gives. You can change it any time, and every company remembers how far you got.")); return p; }
    const s = _repEl("div", "rp-pg"), t = _repEl("div", "rp-ph"), a = _repEl("div"), c = _repEl("div", "rp-lv"), l = repLevel(m), top = l >= REP.levels, n = repDeckN(d, m); _repTint(s, REP_LADDER[m].col);
    a.appendChild(_repBrand(m, "big")); a.appendChild(_repEl("div", "rp-sub", "Cares about " + REP_LADDER[m].likes + ". " + (top ? "You are at the top: every challenge is done." : "Finish all 3 to reach level " + (l + 1) + ".")));
    { const r = _repEl("div"); r.appendChild(_repEl("b", "", "LEVEL " + l + " ")); r.appendChild(_repPips(m)); c.appendChild(r); c.appendChild(_repEl("div", "", "Its cards and packs: " + (l ? _repPct(m) + "% off" : "full price"))); if (!top) c.appendChild(_repEl("div", "", "Next level: " + Math.round((l + 1) * REP.off * 100) + "% off")); }
    t.appendChild(a); t.appendChild(c); s.appendChild(t); if (n < REP.need) s.appendChild(_repEl("div", "rp-warn", "NOT COUNTING YET \u00b7 " + n + " of its cards in this deck, it needs " + REP.need));
    for (const r of repRows(m)) s.appendChild(_repBar(r, r.at)); { const g = gearNext(m); if (g) s.appendChild(g); } p.appendChild(s); return p;
}
// after a battle, once you can see it (js/circuit.js circuitTick): the three, how far each went, what was paid; a tap puts it away
function repNewsTick() {
    const N = _repNews; if (!N || newCardsWaiting() || cardsPanelOpen || (typeof dialoguePaused === "function" && dialoguePaused()) || (typeof cardBattleActive === "function" && cardBattleActive()) || (typeof battleStageOn === "function" && battleStageOn()) || (typeof cardBattleSurrenderOn === "function" && cardBattleSurrenderOn())) return false;
    if (typeof dialogueOn === "function" && dialogueOn() && (N.held = (N.held || 0) + 1) < REP.held) return false;   // (not over what somebody is saying: the robot you beat was cut off by it. The novice's play test, 2027-01-02)
    _repNews = null; repNewsShow(N); return true;
}
function repNewsShow(N) {
    if (typeof document === "undefined" || !document.body || !document.body.appendChild) return null; const was = document.getElementById("repNews"); if (was && was.remove) was.remove();
    const e = _repEl("div", ""), t = _repEl("div", "rp-ph"); e.id = "repNews"; e.setAttribute("role", "status"); _repTint(e, REP_LADDER[N.m].col); t.appendChild(_repBrand(N.m, "big")); t.appendChild(_repEl("div", "rp-lv", N.paid ? "+\u25c6" + N.paid + " SHARDS" : "CHALLENGES")); e.appendChild(t);
    for (const r of N.rows) e.appendChild(_repBar({ text: r.text, need: r.need, pay: r.pay }, r.to, r.from));
    if (N.up) e.appendChild(_repEl("div", "rp-up", "LEVEL " + N.up + " \u00b7 ITS CARDS AND PACKS " + Math.round(N.up * REP.off * 100) + "% OFF" + (N.up >= REP.levels ? " \u00b7 THE TOP" : " \u00b7 3 NEW CHALLENGES")));
    const off = () => { if (e.remove) e.remove(); }; if (N.gear) e.appendChild(_gearBtn("gp-go", "PICK YOUR GEAR \u25b8", () => { off(); gearGo(N.m); }));   // (it stays up till you tap it)
     e.addEventListener("click", ev => { ev.stopPropagation(); off(); }); e.addEventListener("pointerdown", ev => ev.stopPropagation()); document.body.appendChild(e); if (typeof setTimeout === "function" && !N.gear) setTimeout(off, REP.show); return e;
}
