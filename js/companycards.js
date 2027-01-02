// ── THIRTEEN CARDS (docs/CARD-REDESIGN.md §6.18; the owner, 2027-01-01, of block cards against what no block stops: "Turn it into energy"; of more rare cards for GRUDGE HEAVY, KELVIN+CROSS and
// HONEYBANE: "Clever combo pieces"; 2027-01-02, by question box, of the thirteen drafts: all of them) ── Four BLOCK cards that turn an Elemental or Earthquake hit into energy, and nine PRECISION cards
// that each work with the other cards of their own company. Their rows are in js/cardbattle.js CARD_CHANCE; every rule is here, for your side and a robot's alike. What each key does:
//   sink      GROUND WIRE, HEAT SINK, DETOUR, BREAKER BOX, on a block: an Elemental or Earthquake HIT (the attack's type, as its card says it; not the elemental part of a Crushing, Slashing or Piercing
//             one, which goes on as it did) does `cut` of its damage, `n` times at most, and gives `gain` energy of the one who struck it: to the blocker, or (`least`) to the one of its side that holds
//             the least; `most`: no more than that from one card. One card answers a hit, the one that stops the most first; the next waits for the next hit. PIERCE goes through it, GUARD BREAK ends it
//   throttle  FULL THROTTLE: that much more damage for each other GRUDGE HEAVY card on its attack
//   rematch   GRUDGE MATCH: its attack knocks an enemy out: the other GRUDGE HEAVY cards on it come from the discard pile back into the hand, and stay there through the next round's fresh hand
//   double    DOUBLE SHIFT: so many other GRUDGE HEAVY cards on its attack work TWICE: those that count on that enemy first, then the dearest, then the last put on
//   aim       CALIBRATE: ACCURACY more on that attack            refundAll   ... and each KELVIN+CROSS card on it gives back ALL its energy as it lands (REFUND gives back 1)
//   cryo      CRYOSTASIS: a KELVIN+CROSS card of the hand ON ICE, by the ice's own rules; back, it is free and works TWICE, once
//   tap       DOUBLE TAP: with `tapNeed` other KELVIN+CROSS cards on it, its attack hits a second time, for that share
//   teamDose  HIGH DOSE: this round this side's HONEYBANE cards heal twice as much and their poison lasts twice as long, those already put on an attack too
//   teamReorder  REORDER: the next HONEYBANE card played this round comes straight back into the hand (not one that is BURNED as it is used)
//   release   TIME RELEASE: POISONED `turns`, and so many more for each other HONEYBANE card its side played this round
// WORKS TWICE: what the card adds counts two times: +50% is +100%, double is triple; twice the hexes pushed, the turns, the cards burned. What cannot be had twice (a broken block, a hit that cannot miss) is as it was.
// THE AGENT'S, PROVISIONAL: every number, as the drafts showed them; the above readings where the card's words leave room; the OVERLOADED, CHEAP and REFILL numbers (js/cardburn.js CARD_WAYS).
const CO_TWICE = { gain: ["mult", "bottom", "tag", "bonus", "focus"], add: ["push", "turns", "haul", "haulMax", "pyre", "pyreMax", "ram", "ramMax", "iced", "icedMax", "snow", "snowMax", "deckBurn", "fellBurn", "care", "iceDraw", "firewall", "teamWinter", "stalk", "throttle", "aim", "tap"] };
const _coIds = new WeakMap();
function _coId(C) { if (!C) return null; while (C.base) C = C.base; let id = _coIds.get(C); if (id === undefined) { id = _cbChanceId(C); _coIds.set(C, id); } return id; }   // (which card a played one is)
function _coBy(x, maker) { const id = typeof x === "string" ? x : _coId(x); return !!id && typeof cardMakerOf === "function" && cardMakerOf(id) === maker; }
function _coWord(u, text, col, dy) { if (u && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: u.x, y: u.y, text, color: col || "#ffe733", size: 13, life: 60, vy: -0.04 - (dy || 0) }); }
function _coLog(H, text) { _cbLogAdd((H === _cb ? "" : H.name + " \u00b7 ") + text, H === _cb ? "you" : "foe"); }

// ── WORKS TWICE ──
function cardTwice(C) {
    if (!C || C.twiced) return C; const o = Object.assign({}, C, { base: C, twiced: true });
    for (const k of CO_TWICE.gain) if (C[k] > 1) o[k] = 1 + 2 * (C[k] - 1); for (const k of CO_TWICE.add) if (C[k] > 0) o[k] = C[k] * 2; return o;
}
function cardTwiceDoes(C) { const o = cardTwice(C); return !!C && CO_TWICE.gain.concat(CO_TWICE.add).some(k => o[k] !== C[k]); }   // (is there anything of it to have twice?)

// ── THE CARDS ON ONE ATTACK, TOGETHER ── (js/cardbattle.js _cbModsMerge, on each of its blows: the list as its cards' own companies make it)
function _coOn(m, s, t, hit) { return m.cond === "status" ? _cbHasStatus(t) : m.cond && _CB_COND[m.cond] ? !!_CB_COND[m.cond](s, t, hit) : true; }
function coMods(L, target, source, hit) {
    const H = _cbHolderOf(_cbFrom(source)), dose = doseOn(H); if (!dose && !L.some(m => m.double || m.throttle)) return L;
    const G = L.map(m => _coBy(m, "grudge")), out = L.map(m => dose ? cardDosed(m) : m); let n = L.reduce((k, m) => k + (m.double | 0), 0);
    if (n > 0) { const at = L.map((m, i) => i).filter(i => G[i] && !L[i].double && cardTwiceDoes(L[i])).sort((i, j) => (_coOn(L[j], source, target, hit) ? 1 : 0) - (_coOn(L[i], source, target, hit) ? 1 : 0) || tacticCost(_coId(L[j])) - tacticCost(_coId(L[i])) || j - i); for (const i of at.slice(0, n)) out[i] = cardTwice(out[i]); }
    const g = G.filter(Boolean).length; return out.map((m, i) => m.throttle ? Object.assign({}, m, { base: m, mult: m.mult + m.throttle * (g - (G[i] ? 1 : 0)) }) : m);
}
function coTap(L) { const n = L.filter(x => _coBy(x, "kelvin")).length; let k = 0; for (const m of L) if (m.tap > 0 && n - (_coBy(m, "kelvin") ? 1 : 0) >= m.tapNeed) k = Math.max(k, m.tap); return k; }   // (what share its second hit is, or 0)
function coAim(u, kind) { let n = 0; const see = C => { if (C && C.aim) n += C.aim; }; if (!u) return 0; if (u._cbModsOn) u._cbModsOn.forEach(see); if (u._cbMods) u._cbMods.forEach(m => { if (m.on === (kind || "basic")) see(m.C); }); return n; }   // (CALIBRATE: js/cardbattle.js _cbRolls, a chain's links too)
// DOUBLE TAP: js/helpers.js applyDamage, once the blow has landed: the same blow again at that share, its cards on it as on the first; once an attack for each enemy
function coTapHit(source, target, m, raw, element, hit) {
    const T = _cb.turn || null; if (_cb.tapping || !(m.tap > 0) || !(raw > 0) || !source || !target || target.dead || !(target.health > 0)) return false;
    let A = _cb.tapAt; if (!A || A.T !== T || A.u !== source) A = _cb.tapAt = { T, u: source, hit: new Set() }; if (A.hit.has(target)) return false; A.hit.add(target);
    _cb.tapping = true; _coWord(target, "DOUBLE TAP", "#8fdcff", 0.03); try { applyDamage(target, raw * m.tap, source, element, false, false, hit); } finally { _cb.tapping = false; } return true;
}
// GRUDGE MATCH: js/cardbattle.js _cbModHit, as an enemy falls to its attack; once an attack. A card BURNED as it was played is in no pile: it stays gone
function coRematch(source, L, target) {
    const T = _cb.turn || null; if (!L.some(C => C && C.rematch) || !source || !target || !(target.dead || !(target.health > 0)) || (_cb.rematchAt && _cb.rematchAt.T === T && _cb.rematchAt.u === source)) return 0; _cb.rematchAt = { T, u: source };
    const H = _cbHolderOf(_cbFrom(source)), back = []; if (!H || !H.tc || !cardBattleDeckOn()) return 0;
    for (const C of L) { if (!C || C.rematch || !_coBy(C, "grudge")) continue; const id = _coId(C), i = H.tc.used.lastIndexOf(id); if (i < 0) continue; H.tc.used.splice(i, 1); H.tc.hand.push(id); (H.tc.stays = H.tc.stays || []).push(id); back.push(CARD_CHANCE[id].name); }
    if (!back.length) return 0; _coLog(H, "GRUDGE MATCH \u00b7 " + back.join(", ") + " BACK IN " + (H === _cb ? "YOUR" : "ITS") + " HAND"); _coWord(source, "GRUDGE MATCH", "#ff9a5c"); if (typeof instinctResult === "function") instinctResult(H, "supply"); return back.length;
}
function coStays(H, id) { const L = H && H.tc && H.tc.stays, i = L ? L.indexOf(id) : -1; if (i < 0) return false; L.splice(i, 1); return true; }   // (js/cardbattle.js _cbHandBack: one that came back stays in the fresh hand, over the cards drawn, as STAYS FRESH's do)
function coGrudgeMost(f) { const n = {}; for (const m of (f && f._cbMods) || []) if (_coBy(m.C, "grudge") && !m.C.throttle) n[m.on] = (n[m.on] | 0) + 1; return Math.max(0, ...Object.values(n)); }   // (the most GRUDGE HEAVY cards on one of its attacks: FULL THROTTLE's pane)
function coRefundAll(L) { return L.some(C => C && C.refundAll); }   // (CALIBRATE: js/cardburn.js cardRefundHit)
function coRefundPay(source, H, S) {   // ... every energy each KELVIN+CROSS card on it was paid with, out of the discard pile and into its side's deck: how many
    let n = 0; for (const C of S) for (let k = 0; k < 9 && cardPaidBack(H, C.refund); k++) n++; if (!n) return 0;
    _coLog(H, "CALIBRATE \u00b7 REFUND \u00b7 " + n + " ENERGY BACK INTO " + (H === _cb ? "YOUR" : "ITS") + " DECK"); _coWord(source, "REFUND +" + n, "#8fdcff"); if (typeof repBack === "function") repBack(H, "refund", n); return n;
}

// ── THE BLOCK THAT TAKES THE CHARGE ── (js/helpers.js applyDamage, where a block meets a blow no block touches: { cut } when a card of it answered, else null)
function sinkIs(source, hit, free) { const s = _cbFrom(source), ty = hit ? hit.type || (typeof dmgFormType === "function" ? dmgFormType(s, hit.which) : null) : null; return free >= 1 || ty === "earthquake"; }
function _sinkEl(s, element) { const el = element || (s && s.element); return el && typeof energyCardOk === "function" && energyCardOk(el) ? el : ENERGY_NONE; }
function _sinkEnN(H, u) { if (H === _cb) return _cbEnCount(u); const L = H.en && H.en.on ? H.en.on.get(u) : null; return L ? L.length : 0; }
function sinkGive(u, el, n) {   // so much energy of that element onto it, either side's: how much it got
    const H = _cbHolderOf(u); let k = 0; if (H !== _cb) return typeof circuitEnergyGive === "function" ? circuitEnergyGive(u, el, n) | 0 : 0; for (let i = 0; i < n; i++) if (_cbEnMake(u, el)) k++; return k;
}
function sinkHit(target, source, element, hit, free) {
    const L = target && target._cbSink; if (!L || !L.length || !target._cbBlock || _cb.phase !== "on") return null; const s = _cbFrom(source); if (!s || s === target || _cbHolderOf(s) === _cbHolderOf(target) || !sinkIs(source, hit, free)) return null;
    let at = 0; for (let i = 1; i < L.length; i++) if (L[i].cut < L[at].cut || (L[i].cut === L[at].cut && L[i].n < L[at].n)) at = i; const c = L[at], H = _cbHolderOf(target);
    const give = c.most > 0 ? Math.min(c.gain, c.most - (c.got | 0)) : c.gain, left = Object.assign({}, c, { n: c.n - 1, got: (c.got | 0) + give }); target._cbSink = L.map((x, i) => i === at ? left : x).filter(x => x.n > 0);
    const to = c.least ? _cbMatesOf(target).filter(u => u && !u.dead && u.health > 0 && !u.isClone).sort((p, q) => _sinkEnN(H, p) - _sinkEnN(H, q) || (p === target) - (q === target))[0] || target : target, el = _sinkEl(s, element), got = give > 0 ? sinkGive(to, el, give) : 0, lab = typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(), col = typeof energyColor === "function" ? energyColor(el) : "#ffe733";
    _coWord(target, c.name, CARD_BATTLE_BLOCK.col); if (got) _coWord(to, "+" + got + " " + lab, col, 0.03);
    _cbLogAdd(_cbLogName(target) + " \u00b7 " + c.name + " \u00b7 THE HIT DOES " + (c.cut > 0 ? "HALF" : "NOTHING") + (got ? " \u00b7 +" + got + " " + lab + " ENERGY" + (to !== target ? " TO " + _cbLogName(to) : "") : ""), H === _cb ? "you" : "foe");
    if (typeof instinctBlocked === "function") instinctBlocked(target, source); return { cut: c.cut };   // (a hit its block answered: a block that held, as any)
}
function sinkMarks(f, C, st) { f._cbSink = (st && f._cbSink ? f._cbSink : []).concat(C.sink ? [Object.assign({ name: C.name }, C.sink)] : []); }   // (js/cardbattle.js _cbTcMarks: on its block, over the others on it)
function sinkSay(C) { const S = C.sink; return (S.n > 1 ? "EVERY" : "THE FIRST") + " ELEMENTAL OR EARTHQUAKE HIT DOES " + (S.cut > 0 ? "HALF" : "NOTHING") + " \u00b7 +" + S.gain + " ENERGY" + (S.least ? " TO THE ONE WITH THE LEAST" : ""); }

// ── HIGH DOSE, REORDER, TIME RELEASE ──
function doseOn(H) { return !!H && !!H.tc && H.tc.doseK === _cwRoundKey(); }
function cardDosed(C) {   // a HONEYBANE card under HIGH DOSE: what it heals and how long its poison lasts, twice
    if (!C || C.dosed || !_coBy(C, "honeybane")) return C; const o = Object.assign({}, C, { base: C, dosed: true }); for (const k of ["mend", "restore", "spring", "springMax", "bloom"]) if (C[k] > 0) o[k] = C[k] * 2;
    if (C.turns > 0 && (C.status === "poison" || C.contagion || C.cloud || C.virulent)) o.turns = C.turns * 2; return o;
}
function doseTurns(u, n) { return doseOn(_cbHolderOf(_cbFrom(u))) ? n * 2 : n; }   // (VIRULENCE's poison, put on by each of its hits)
function _coHoneyN(H, but) { return cardRound(H).filter(c => c !== but && _coBy(c.id, "honeybane")).length; }   // (this round's HONEYBANE cards of a side, one aside)
function releaseTurns(C, H, but) { return C.turns + C.release * _coHoneyN(H, but); }
function reorderOn(H) { return !!H && !!H.tc && H.tc.reorderK === _cwRoundKey(); }
function _coFromPile(H, id) { for (const L of [H.tc.used, H.tc.back || []]) { const i = L.lastIndexOf(id); if (i >= 0) { L.splice(i, 1); return true; } } return false; }
function reorderBack(H, c) {   // a card just played (its record on the round's list): back in the hand when REORDER waits for it. What the banner says
    if (!c || !reorderOn(H) || c.id === "reorder" || !_coBy(c.id, "honeybane") || !_coFromPile(H, c.id)) return ""; H.tc.reorderK = 0; c.reordered = true; H.tc.hand.push(c.id); const nm = CARD_CHANCE[c.id].name;
    _coLog(H, "REORDER \u00b7 " + nm + " BACK IN " + (H === _cb ? "YOUR" : "ITS") + " HAND"); if (H === _cb) _cbShuffleCheck(); if (typeof instinctResult === "function") instinctResult(H, "supply"); return " \u00b7 REORDERED: BACK IN " + (H === _cb ? "YOUR" : "ITS") + " HAND";
}
function reorderUndo(H, id, c) {   // (js/cardbattle.js _cbTcBack) a card that came back by REORDER, its play taken back: REORDER waits again, and the card is in the hand once, not twice
    if (!c || !c.reordered) return false; H.tc.reorderK = _cwRoundKey(); c.reordered = false;
    const o = cardRound(H).find(x => x.id === id && !x.reordered); if (o) reorderBack(H, o); return true;   // (played again since: it is that one that comes back now. Else the one that came back is the one in the hand)
}
function coPlayed(H, id, C, c) {   // a card as it is played, either side's (c: its record on the round's list): back from CRYOSTASIS twice, TIME RELEASE's turns counted, HIGH DOSE on it (one on an attack: on its blows, coMods)
    if (c && c.cryo) C = cardTwice(C); if (C.release) C = Object.assign({}, C, { base: C, turns: releaseTurns(C, H, c) }); return doseOn(H) && !C.attack ? cardDosed(C) : C;
}
function coRecOf(H, id, f) { const L = cardRound(H); for (let i = L.length - 1; i >= 0; i--) if (L[i].id === id && L[i].f === f) return L[i]; return null; }   // (a robot form's card of the round, as it was played)
function coTeamWhy(C, id) {   // why HIGH DOSE or REORDER cannot be played now ("" when it can): refused, never wasted
    const held = cardFreeHand(_cb, id).some(x => _coBy(x, "honeybane") && x !== "reorder"); if (C.teamDose) return doseOn(_cb) ? "HIGH DOSE IS ON ALREADY" : held || _coHoneyN(_cb, null) ? "" : "NO OTHER HONEYBANE CARD IN YOUR HAND";
    return reorderOn(_cb) ? "REORDER IS WAITING ALREADY" : held ? "" : "NO OTHER HONEYBANE CARD IN YOUR HAND";
}
function coTeamPlay(H, C) { if (C.teamDose) { H.tc.doseK = _cwRoundKey(); return "THIS ROUND " + (H === _cb ? "YOUR" : "ITS") + " HONEYBANE CARDS HEAL TWICE AS MUCH, POISON TWICE AS LONG"; } H.tc.reorderK = _cwRoundKey(); return "THE NEXT HONEYBANE CARD " + (H === _cb ? "YOU PLAY" : "IT PLAYS") + " COMES BACK"; }

// ── CRYOSTASIS ── (the ice's own rules: js/cardburn.js ON ICE. `tc.cryo`: id -> how many of the hand's came back from it, as `tc.thaw` counts the cheaper ones)
function cryoHas(H, id) { const W = H && H.tc && H.tc.cryo; return !!W && W[id] > 0 && H.tc.hand.indexOf(id) >= 0; }
function cryoAdd(H, id, k) { const W = H.tc.cryo || (H.tc.cryo = {}); W[id] = (W[id] | 0) + k; if (!(W[id] > 0)) delete W[id]; }
function cryoTrim(H) { const W = H && H.tc && H.tc.cryo; if (W) for (const id in W) { const n = H.tc.hand.filter(x => x === id).length; if (n) W[id] = Math.min(W[id], n); else delete W[id]; } }
function cryoPicks(H, id) { return cardFreeHand(H, id).filter(x => _coBy(x, "kelvin")); }   // (what it may put there)
function coIceMay(kind, id) { const P = _cb.ashPick; return !P || !P.ice || !P.cryo || (kind !== "energy" && _coBy(id, "kelvin")); }   // (an ICE chip on this card of the hand, while CRYOSTASIS asks)

// ── ON ITS ATTACK, SAID ── (the banner, as it is placed: what it waits for)
function coSay(C, f, on) {
    if (!C || !(C.throttle || C.double || C.rematch || C.refundAll || C.tap)) return ""; const L = (f && f._cbMods || []).filter(m => m.on === on).map(m => m.C), g = Math.max(0, L.filter(m => _coBy(m, "grudge")).length - 1), k = Math.max(0, L.filter(m => _coBy(m, "kelvin")).length - 1);
    return " \u00b7 " + (C.throttle ? "+" + Math.round((C.mult - 1 + C.throttle * g) * 100) + "% NOW" : C.double ? g ? "ANOTHER GRUDGE HEAVY CARD WORKS TWICE" : "WAITS FOR ANOTHER GRUDGE HEAVY CARD" : C.rematch ? "A KNOCKOUT BRINGS ITS GRUDGE HEAVY CARDS BACK"
        : C.refundAll ? "ACCURACY +" + Math.round(C.aim * 100) : k >= C.tapNeed ? "IT HITS TWICE" : "WAITS FOR " + (C.tapNeed - k) + " MORE KELVIN+CROSS");
}

// ── THE ROBOTS, BY THE SAME RULES (docs/FACILITY-CIRCUIT.md §4, stage RI; WHICH AND WHEN THE AGENT'S, PROVISIONAL) ──
// the BLOCK cards: on a form one of yours can come at with an Elemental or Earthquake hit, where its other block cards do nothing (js/circuitcards.js _ccGuardPick)
function coRobSink(a, yours) { return yours.some(t => _ccThreat(a, [t]) && /^(elemental|earthquake)$/.test((typeof dmgFormType === "function" && dmgFormType(t, "main")) || "")); }
const _coLate = C => C.double ? 1 : C.rematch ? 2 : C.throttle ? 3 : C.refundAll ? 1 : C.tap ? 2 : 0;   // (the cards that count the others go on after them: _ccMods)
function coRobMod(C, mods, t, h) {   // is one of them worth it, over the cards already on that hit? (h: the chance it lands)
    const g = mods.filter(m => _coBy(m.id, "grudge")), k = mods.filter(m => _coBy(m.id, "kelvin"));
    return C.throttle ? g.length > 0 : C.double ? g.some(m => cardTwiceDoes(m.C)) : C.rematch ? g.some(m => !m.burnt) && t.health < t.maxHealth * 0.4 : C.refundAll ? h < 0.9 || k.reduce((n, m) => n + ((m.C.refund && m.C.refund.length) | 0), 0) > 1 : C.tap ? k.length >= C.tapNeed : true;
}
function _coRobPay(R, n, keepIce) { const out = []; for (let k = 0; k < n; k++) { const P = _ccPoolOf(R), i = keepIce ? P.findIndex(e => !energyIs(e, "ice")) : 0; const el = _ccPoolCut(R, Math.max(0, i)); out.push(el); R.en.used.push(el); } return out; }
function coRobTeam(R, id, C, n, forms, yours) {   // HIGH DOSE, REORDER and CRYOSTASIS, played by the robot itself, before its forms plan: true when played
    const P = _ccPoolOf(R), held = R.tc.hand.filter((x, i) => x !== id && R.tc.hand.indexOf(x) === i && _coBy(x, "honeybane") && !CARD_CHANCE[x].team && _ccPayable(x, forms));
    if (C.cryo) {   // (its dearest KELVIN+CROSS card it cannot use or pay for yet; never with the ICE energy that keeps it there)
        if (!cardWaysOn() || P.filter(e => !energyIs(e, "ice")).length < n || !_ccIceRoom(R, forms)) return false;
        const pick = cryoPicks(R, id).filter(x => !CARD_CHANCE[x].team && tacticCost(x) > 0 && (_ccIceTime(x, yours) === false || !_ccPayable(x, forms))).sort((p, q) => tacticCost(q) - tacticCost(p))[0]; if (!pick) return false;
        _ccUse(id, "", null, _coRobPay(R, n, true)); const c = cardIcePut(R, "tactic", pick); if (c) c.cryo = true; _ccTell(null, id, "PUTS A CARD ON ICE: IT COMES BACK FREE, AND WORKS TWICE"); return true;
    }
    const hurt = forms.some(a => a.health < a.maxHealth * 0.7), does = held.filter(x => { const D = CARD_CHANCE[x]; return D.mend || D.restore || D.spring ? hurt : D.bloom ? hurt : D.status === "poison" || D.contagion || D.cloud || D.virulent; });
    if (C.teamDose ? doseOn(R) || does.length < 2 || P.length < n + 2 : reorderOn(R) || !held.some(x => !CARD_CHANCE[x].burns) || P.length < n + 2) return false;
    _ccUse(id, "", null, _coRobPay(R, n, false)); _ccTell(null, id, coTeamPlay(R, C)); return true;
}
function coRobRelease(R, N, a, play, reach, forms, yours, afford) {   // TIME RELEASE: by a form that can strike nobody, or for three turns or more; on its round's focus, else the one with the most health not POISONED
    const id = "time_release"; if (R.tc.hand.indexOf(id) < 0 || N.freeOnly.has(a) || (reach && releaseTurns(CARD_CHANCE[id], R, null) < 3)) return false; const L = yours.filter(t => !_ccPoisoned(t)), t = L.indexOf(N.focus) >= 0 ? N.focus : L.sort((p, q) => q.health - p.health)[0]; if (!t) return false;
    const way = _ccWay(id, 1, afford), paid = way === null ? null : _ccWayPay(a, id, way); if (!paid) return false; _ccUse(id, way, a, paid); play.act = id; play.way = way; play.tgt = t; play.paid = paid; play.why = null; return true;
}
