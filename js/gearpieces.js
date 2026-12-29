// THE EIGHTEEN PIECES OF GEAR (docs/CARD-REDESIGN.md §5.3; the owner, 2026-12-29: "Sure go ahead", then of the drafts, by question box: ELSEWHERE "Keep all 10", KELVIN+CROSS "Keep all 5", HONEYBANE
// "Keep all 3"): what each does in a card battle. Their rows, numbers and words are js/cards.js's (EQUIP_TACTICS and the element cards, `special_pickup`); the battle asks here, each of its places
// guarded by typeof. Whoever wears a piece has it, either side (a Circuit robot's forms wear no gear today); RELAY and RETURN RECEIPT are your plan's and your hand's, so a robot has neither.
// WHAT THE WORDS LEFT OPEN IS THE AGENT'S READING, PROVISIONAL:
//   "its MOVE"        a walk on its own turn, an attack from too far that only walks closer too (RELAY: its MOVE card, since the step is given as you plan); RELAY's step is no MOVE of its own (it sets off neither RUNNING START nor HARD TO FIND, nor another RELAY)
//   RELAY             "the next ally to act": the next of yours by speed after the wearer; the wearer last, the first to act next round. The step is an order beside its own, 1 hex, for nothing: given
//                     before its order or after, it plays in the order given; lost if the wearer never got to walk. The first MOVE ordered on a wearer each round
//   HARD TO FIND      attacks aimed at one (those that roll ACCURACY), and a chain's links; till its slot next round, or that round's end when it has none
//   NO SHOW           an attack that cannot miss (FOCUS, STEADY, HEAT SEEKER, ONE SHOT) hits, and does not use it up; of an attack that hits many, only its part on the wearer misses
//   ONE SHOT          used up by the first attack that lands a blow, a Secondary or an Ultimate too; a Secondary that strikes nobody does not
//   RUNNING START     used up by its next attack, hit or missed
//   RETURN TO SENDER  a status whose sender is known: the one whose attack or card put it on (a field's, a floor's: not); sent on for the same time
//   BODYGUARD         the hit as it was struck, met with the wearer's own block and defense; it may fall to it
//   PATIENT HUNTER    an enemy that blocked last round and blocks no more, or whose block was broken this round
//   CHORUS            every other of yours standing, one at the least
const GEAR_PIECES = { col: "#bfe0ff", heal: "#7dff9a", warn: "#ffcf73",
    ids: ["long_stride", "sure_footing", "relay", "running_start", "hard_to_find", "return_receipt", "special_pickup", "bodyguard", "return_to_sender", "no_show",
        "level_sight", "patient_hunter", "reach", "chorus", "one_shot", "bedside_manner", "slow_release", "shared_remedy"] };

function _gpUp() { return typeof _cb !== "undefined" && _cb.phase === "on"; }
function gearOn(u, kind) { return u && Array.isArray(u.cards) && _gpUp() && typeof equipTactic === "function" && _equipInBattle(u) ? equipTactic(u, kind) : null; }   // the piece `u` wears in this battle, or null
function _gp(u) { const F = _cb.fights || 0; let s = u._gp; if (!s || s.f !== F) s = u._gp = { f: F }; return s; }   // what its gear has done this battle (made anew with the next, so nothing to clear)
function _gpFoe(u) { return Array.isArray(_cb.foes) && _cb.foes.indexOf(u) >= 0; }
function _gpAgainst(a, b) { return !!a && !!b && a !== b && _gpFoe(a) !== _gpFoe(b); }
function _gpSide(u) { return (_gpFoe(u) ? _cb.foes : _cbSquad()).filter(a => a && a !== u && !a.dead && a.health > 0 && !_cb.out.has(a) && !(typeof player !== "undefined" && a === player)); }   // (its allies standing)
function _gpBeside(u) { return _gpSide(u).filter(a => _cbHexDist(a, u) <= 1); }
function _gpActor() { const T = _cb.turn; return !T ? null : T.who === "act" ? T.f : T.who === "foe" ? T.a : null; }   // (whose turn plays now)
function _gpAttack(T) { return !!T && !T.walk && (T.who === "foe" ? !T.run && !T.lost : T.who === "act" && (T.kind === "basic" || T.kind === "move" || T.kind === "ult" || T.kind === "chance")); }
function _gpOwn(u) { const T = _cb.turn; return _gpAttack(T) && _gpActor() === u ? T : null; }   // (its own attack's turn, or null)
function _gpSay(u, word, line, col) { if (word && typeof _equipSay === "function") _equipSay(u, word, col || GEAR_PIECES.col); if (line) _cbLogAdd(_cbLogName(u) + " \u00b7 " + line, _gpFoe(u) ? "foe" : "you"); }

// ── MOVING ──
function gearStride(u) { const t = gearOn(u, "long_stride"); return t ? t.hexes : 0; }   // LONG STRIDE (js/cardbattle.js _cbTiles)
function gearFirm(u) { if (!gearOn(u, "sure_footing")) return false; const s = _gp(u); if (s.firmT !== _cb.turn) { s.firmT = _cb.turn; _gpSay(u, "SURE FOOTING", "SURE FOOTING \u00b7 NOT MOVED"); } return true; }   // SURE FOOTING (cardBattlePush: said once a turn)
function gearReach(u, kind) { if (kind !== "basic" && kind !== "chance") return 0; const t = gearOn(u, "reach"); return t ? t.hexes : 0; }   // REACH (_cbReachBonus)
// its own walk is done (_cbWalkTick)
function gearWalked(u, T) {
    if (!u || !_gpUp() || (T && T.step)) return; const s = gearOn(u, "running_start") || gearOn(u, "hard_to_find") ? _gp(u) : null; if (!s) return;
    if (gearOn(u, "running_start")) { s.run = true; s.runT = null; _gpSay(u, "RUNNING START", null); }
    if (gearOn(u, "hard_to_find")) { s.hide = _cb.round; _gpSay(u, "HARD TO FIND", "HARD TO FIND \u00b7 UNTIL ITS NEXT TURN"); }
}
function gearHideCut(t) {   // HARD TO FIND: what an attack on `t` loses of its ACCURACY now
    const w = gearOn(t, "hard_to_find"); if (!w) return 0; const r = _gp(t).hide; if (!(r > 0) || (_cb.round !== r && _cb.round !== r + 1)) return 0;
    if (_cb.round === r + 1 && _cb.playing && ((_cb.slot && _cb.slot.u === t) || (_cb.sqAll || []).some(S => S.u === t && S.done))) return 0; return w.miss;   // (its next turn has come)
}
function gearHideAny(by) { return _gpUp() && (_gpFoe(by) ? _cbSquad() : _cb.foes || []).some(t => t && !t.dead && gearHideCut(t) > 0); }

// ── RELAY: a step beside its own order (js/cardbattle.js _cbOrder, _cbDropOrder, _cbSpeedOrder, cardBattleCards) ──
function gearStep(f) { if (!f || !f._gp || !_gpUp() || _cb.playing) return 0; const s = _gp(f); return s.stepR === _cb.round ? s.steps || 0 : 0; }   // the free steps it has left this round
function gearStepOn(f, x, y) {   // may this MOVE be its free step? One hex on, from where it stands (for the plan)
    if (!(gearStep(f) > 0)) return false; const q = _cbSq(f), c = cardHex(x, y), k = cardHexKey(c[0], c[1]); return cardHexNb(q[0], q[1]).some(n => cardHexKey(n[0], n[1]) === k);
}
function _gpStepGive(g, from, wearer) {
    const s = _gp(g); if (s.stepR !== _cb.round) { s.stepR = _cb.round; s.steps = 0; s.from = null; } s.steps = (s.steps || 0) + 1; s.from = from || null;
    _gpSay(g, "FREE STEP", "FREE STEP \u00b7 1 HEX \u00b7 " + _cbLogName(wearer) + "'S RELAY");
}
function gearStepUse(f, o) { const s = _gp(f); s.steps--; o.step = true; o.stepFrom = s.from; }
function gearStepBack(o) { const s = _gp(o.f); if (s.stepR !== _cb.round) { s.stepR = _cb.round; s.steps = 0; } s.steps = (s.steps || 0) + 1; s.from = o.stepFrom || null; }   // (the step's order taken back: the step its own again)
function _gpCanStep(g) { return _cbAlive(g) && !g._cbStunLost && !(g.stunned > 0) && !_cbResting(g) && !_cb.charge.has(g) && !g._consume; }
function gearRelay(f, o) {   // the wearer's MOVE is ordered (not a step): the next of yours by speed has a step
    const w = gearOn(f, "relay"); if (!w || o.step || _cb.orders.some(x => x !== o && x.f === f && x.relay)) return; const L = cardBattleSquadOrder().map(s => s.u), i = L.indexOf(f); if (i < 0) return;
    o.relay = true; const g = L.slice(i + 1).find(_gpCanStep); if (g) { o.relayTo = g; _gpStepGive(g, o, f); return; }
    _cb.relayNext = { o, r: _cb.round, f }; _gpSay(f, null, "RELAY \u00b7 THE FIRST TO ACT NEXT ROUND GETS A FREE STEP");
}
function gearRelayBack(o) {   // that MOVE is taken back: the step it gave goes with it, used or not (js/cardbattle.js _cbDropOrder)
    if (!o.relay) return; if (_cb.relayNext && _cb.relayNext.o === o) _cb.relayNext = null; const g = o.relayTo; o.relayTo = null; if (!g) return;
    const w = _cb.orders.find(x => x.step && x.stepFrom === o); if (w) _cbBackGive(w); const s = _gp(g); if (s.stepR === _cb.round && s.steps > 0) s.steps--;
}
function gearStepLost(o) {   // as its step plays: the wearer had its turn and never walked (stunned, knocked out, held)
    const from = o.step && o.stepFrom; if (!from || from.went || (_cb.moveWait || []).indexOf(from) >= 0) return false; const g = from.f; return !_cbAlive(g) || (_cb.sqAll || []).some(S => S.u === g && S.done);
}
function gearRoundStart() {   // your round has begun (_cbYourTurn): a step left over from last round's last to act
    const N = _cb.relayNext; _cb.relayNext = null; if (!N || N.r !== _cb.round - 1 || !N.o.went) return; const g = cardBattleSquadOrder().map(s => s.u).find(a => a !== N.f && _gpCanStep(a)); if (g) _gpStepGive(g, null, N.f);
}

// ── HITTING ──
function gearSight(f) { if (!f || !Array.isArray(f.cards) || typeof equipTactic !== "function") return 0; const t = equipTactic(f, "level_sight"); return t ? t.hit : 0; }   // LEVEL SIGHT (js/evolution.js accuracyOf, intelligenceOf: shown outside a battle too)
function _gpShot(u) { if (!gearOn(u, "one_shot")) return null; const s = _gp(u); return !s.shotT || s.shotT === _cb.turn ? s : null; }   // (ONE SHOT, its first attack not made yet, or being made)
function gearSure(u) { return !!_gpShot(u); }   // it cannot miss
function gearMult(source, target, ask) {   // what its gear adds to a blow (js/cards.js equipTacticOut); ask: a guess, nothing used
    if (!Array.isArray(source.cards) || !_gpUp() || !_equipInBattle(source)) return 0; let m = 0, t; const own = _gpOwn(source), plan = ask && !_cb.playing;
    if ((t = gearOn(source, "running_start"))) { const s = _gp(source); if (plan ? s.run || cardBattleOrderOf(source, "walk") > 0 : own && (s.run || s.runT === own)) { m += t.bonus; if (!ask) { s.run = false; s.runT = own; } } }
    if ((t = gearOn(source, "one_shot")) && (plan || own)) { const s = _gpShot(source); if (s) { m += t.bonus; if (!ask) { if (!s.shotT) _gpSay(source, "ONE SHOT", "ONE SHOT"); s.shotT = own; } } }
    if ((t = gearOn(source, "patient_hunter")) && !target._cbBlock) { const k = (_cb.fights || 0) * 1e4 + _cb.round, b = target._cbBlockAt; if (b === k || b === k - 1) m += t.bonus; }
    if ((t = gearOn(source, "chorus"))) { const h = target._tacHits, A = _gpSide(source); if (A.length && h && h.k === _equipTacticKey() && A.every(a => h.by.indexOf(a) >= 0)) { m += t.bonus; if (!ask) _gpSay(source, "CHORUS", null); } }
    return m;
}
function gearActOver(u, T) { if (u && u._gp && T && T.miss && _gpUp() && _gpAttack(T)) _gp(u).run = false; }   // (its attack is over: a miss was its next attack too, RUNNING START)
function gearPickup(src, target, dealt) {   // SPECIAL PICKUP: its basic hit pulls the enemy closer, each once an attack (js/cards.js equipOnHit)
    const p = equipBattle(src, "pickup"), T = p && _gpOwn(src); if (!T || !(dealt > 0) || (T.who === "act" && T.kind !== "basic") || T.cast || target.dead || !(target.health > 0) || !_gpAgainst(src, target)) return;
    const did = T._gpPull || (T._gpPull = new Set()); if (did.has(target) || _cbHexDist(src, target) <= 1) return; did.add(target); const q = _cbSq(src); if (cardBattlePull(target, q[0], q[1], p.hexes)) _gpSay(target, "PULLED", null);
}

// ── BEING HIT ──
function _gpNever(u, t) { const T = _cb.turn, k = T && T.who === "act" && T.f === u ? T.kind : "basic"; return u._cbFocus > 1 || !!u._cbSteady || gearSure(u) || (t.burning > 0 && !!_cbModFlag(u, k, "seek")); }   // (an attack that cannot miss)
function gearNoShowRoll(u, t) {   // NO SHOW, an attack aimed at `t` alone (_cbRolls, which has let what cannot miss through): true, it misses, and that was the one
    if (!gearOn(t, "no_show") || !_gpAgainst(u, t)) return false; const s = _gp(t); if (s.noShow) return false; s.noShow = true; return true;
}
function gearNoShowOn(t, by) {   // and one that hits many, or that rolls nothing: its part on `t` misses, its blow, its status and its push, all that turn (_cbMissOn, cardBattleMissed)
    if (!gearOn(t, "no_show")) return false; const u = by || _gpActor(), T = _gpAgainst(u, t) ? _gpOwn(u) : null; if (!T) return false; const s = _gp(t); if (s.noShow) return s.noShow === T;
    if (_gpNever(u, t)) return false; s.noShow = T; if (typeof repMiss === "function") repMiss(u, t); _gpSay(t, "NO SHOW", null); _cbLogAdd(_cbLogName(u) + " \u2192 " + _cbLogName(t) + " \u00b7 NO SHOW \u00b7 MISSES", _gpFoe(u) ? "foe" : "you"); return true;
}
function gearGuard(t, source, dmg) {   // BODYGUARD: who takes this hit for `t`, or null (js/helpers.js applyDamage)
    if (!t || !source || !(t.health > 0) || !(dmg >= t.health) || !_gpUp() || _cb.guardFor || !_equipInBattle(t)) return null; const src = typeof hitSource === "function" ? hitSource(source.by && !source.isFollower ? source.by : source) : source;
    if (src && !_gpAgainst(src, t)) return null;
    const g = _gpBeside(t).find(a => gearOn(a, "bodyguard") && !_gp(a).guard); if (!g) return null; _gp(g).guard = true;
    _gpSay(g, "BODYGUARD", "BODYGUARD \u00b7 TAKES THE HIT FOR " + _cbLogName(t)); return g;
}
function gearGuarded(g, hit) { _cb.guardFor = g; try { hit(); } finally { _cb.guardFor = null; } }   // (the hit lands on it, wherever the attack was aimed: js/cardshapes.js cardShapeSpared, js/cardbattle.js cardBattleSpread)
let _gpSending = false;
function gearReturn(t, kind, frames, src, card) {   // RETURN TO SENDER: a status about to go on `t`: true, it went back instead. src: who sends it, when it is known (else whose turn it is); card: a card's own, no shape asked
    if (_gpSending || !gearOn(t, "return_to_sender") || !(frames > 0)) return false; const s = _gp(t), e = src || _gpActor(); if (s.sent || !_gpAgainst(e, t) || e.dead || !(e.health > 0)) return false;
    if (typeof diceKitNoStatus === "function" && diceKitNoStatus(t)) return false; if ((!card && !cardBattleStatusOk(t)) || (kind === "glitch" && !_gpFoe(t))) return false;   // (one that would not have gone on, GLITCHED on one of yours among them: not this one)
    s.sent = true; _gpSending = true; const was = _cb.tcFree; _gpSay(t, "RETURN TO SENDER", "RETURN TO SENDER \u00b7 " + _cbLogName(e) + " GETS IT");
    try { if (kind === "stun") { _cb.tcFree = true; applyStun(e, frames); } else _cbTcStatus(e, kind, frames / _cbTurnFrames(1), t); } finally { _cb.tcFree = was; _gpSending = false; } return true;
}

// ── HEALING AND POISON ──
function gearRoundHeal() {   // BEDSIDE MANNER, as your round begins (js/cardbattle.js _cbEquipRound)
    for (const f of _cbSquad()) { const w = gearOn(f, "bedside_manner"); if (!w || !_cbAlive(f)) continue; const a = _gpBeside(f).filter(b => b.health < b.maxHealth).sort((p, q) => p.health / p.maxHealth - q.health / q.maxHealth)[0]; if (!a) continue;
        const k = healUnit(a, a.maxHealth * w.share, f); if (k > 0) _gpSay(f, null, "BEDSIDE MANNER \u00b7 " + _cbLogName(a) + " +" + Math.max(1, Math.round(k))); }
}
let _gpSharing = false;
function gearRemedy(u, got) {   // SHARED REMEDY: it was healed `got` (js/combat.js healUnit)
    if (_gpSharing || !(got > 0)) return; const w = gearOn(u, "shared_remedy"); if (!w) return; _gpSharing = true;
    try { let n = 0; for (const a of _gpBeside(u)) if (a.health < a.maxHealth && healUnit(a, got * w.share / (typeof cardBattleResHeal === "function" ? cardBattleResHeal(a) || 1 : 1), u) > 0) n++; if (n) _gpSay(u, null, "SHARED REMEDY \u00b7 " + n + (n === 1 ? " ALLY" : " ALLIES") + " HEALED TOO"); } finally { _gpSharing = false; }
}
function gearSlowRelease(t, src) { if (_gpSending || !_gpUp()) return 0; const e = src || _gpActor(), w = _gpAgainst(e, t) ? gearOn(e, "slow_release") : null; return w ? _cbTurnFrames(w.turns) : 0; }   // SLOW RELEASE: frames more on the POISONED it puts on (js/combat.js applyWeaken)

// ── RETURN RECEIPT: your hand's (js/cardbattle.js _cbSpeedStart, _cbHandBack) ──
function gearReceipt() {   // END TURN, while the cards placed are still known: a wearer's first MODIFY card out of the used, to come back
    const T = _cb.tc; if (!T) return; for (const r of _cb.tcPlaced || []) { const f = r.f; if (!gearOn(f, "return_receipt") || _gp(f).back || tacticType(r.id) !== "modify" || cardPlayBurns(r.id, r.way)) continue;
        const i = T.used.lastIndexOf(r.id); if (i < 0) continue; T.used.splice(i, 1); (T.receipt = T.receipt || []).push(r.id); _gp(f).back = r.id; _gpSay(f, "RETURN RECEIPT", "RETURN RECEIPT \u00b7 " + (r.C && r.C.name ? r.C.name : "ITS CARD") + " COMES BACK NEXT ROUND"); }
}
function gearReceiptIn(H) { if (H !== _cb || !H.tc || !H.tc.receipt || !H.tc.receipt.length) return []; const L = H.tc.receipt; H.tc.receipt = []; return L; }

// ── WHAT IS ON IT NOW, for the marks (js/effectmarks.js fxEntries): [name, the mark, the words] ──
function gearMarks(u) {
    const out = []; if (!u || !_gpUp()) return out; let t;
    if (gearStep(u) > 0) out.push(["FREE STEP", "move=FREE STEP", "It can walk 1 hex for nothing this round, beside its own order."]);
    if (!Array.isArray(u.cards)) return out;
    if ((t = gearOn(u, "running_start")) && _gp(u).run) out.push(["RUNNING START", "hard=NEXT ATTACK +" + Math.round(t.bonus * 100) + "%", "Its next attack does +" + Math.round(t.bonus * 100) + "%."]);
    if ((t = gearHideCut(u)) > 0) out.push(["HARD TO FIND", "miss=HARDER TO HIT", "Attacks on it are " + Math.round(t * 100) + "% likelier to miss, until its next turn."]);
    return out;
}
