// THE ROCK LINE'S SECOND ATTACKS, ABILITIES AND ULTIMATES (docs/ROCK-LINE.md §2 to §4 and §8; the owner, 2026-12-26: "Now build their second attacks, abilities and Ultimates"). Made for the card
// battles, both sides (a robot's forms cast them through the same code: js/cardbattle.js _cbFoeCast, sideAct "red"). ROCK comes from GRAVEL, its robot (js/circuit.js).
//   GRINDSTONE  BREATHE IN      its second attack. The owner: "breathes in", "pulled and hurt": everyone in front of it is dragged closer and hurt a little, more those who reach its teeth.
//               CHEWS ITS ARMOR BACK  its ability. The owner: each time it chews an enemy it heals a little.
//               FEEDING FRENZY  its Ultimate. The owner: "chews its way across the field, running over and grinding everyone in its path"; 2026-12-26: "GRINDSTONE: straight line".
//   CAPSTONE    RING OF STONES  its second attack. The owner: "ring of stones", "around itself": rocks circle it and hit enemies that come next to it, for a few turns.
//               CRYSTAL CHARGES its ability. The owner: a turn without attacking stores power, its next beam hits harder; 2026-12-26: "CAPSTONE: up to 2 charges" (+50% each, the next beam uses all).
//               GREAT BEAM      its Ultimate. The owner: "one huge beam from the crystal straight across the whole field".
//   AMBERLASH   TONGUE GRAB     its second attack. The owner: "grabs and pulls": a friend or an enemy a few hexes away, pulled to its side; "enemies are hurt", a friend is moved safely.
//               JUST A ROCK     its ability. The owner: after a turn without moving or attacking its tongue slips in, enemies take it for a rock and do not target it; 2026-12-26: "AMBERLASH: yes,
//                               still hurt" (an area or a path that covers its hex still hits it, and being hurt brings it out).
//               GIANT SWEEP     its Ultimate. The owner: "one huge tongue sweeps across the field, hitting enemies and pushing them back"; 2026-12-26: "AMBERLASH: half circle" (4 deep, pushed 2).
// THE NAMES ARE PLACE-HOLDERS from the owner's words. THE AGENT'S, PROVISIONAL: every number the owner did not give (ROCK_MOVES, the costs in js/cardbattle.js ENERGY_COSTS), and these readings:
//   - the teeth's extra bite falls as GRINDSTONE's turn ends, on each enemy it breathed in that is next to it by then; the frenzy ends on the last free hex of its line;
//   - RING OF STONES moves with CAPSTONE, hits each enemy once a round at most (as cast, as a round begins, as one steps or is pushed next to it), and playing it counts as attacking;
//   - CRYSTAL CHARGES count for its everyday beam and GREAT BEAM; a beam that misses spends them;
//   - TONGUE GRAB follows the one it was aimed at if that one moves first (an enemy that moved may dodge it, by INTELLIGENCE); one that nothing can pull stays where it is (an enemy still hurt);
//   - JUST A ROCK: blocking does not bring it out; the last of its side still in sight cannot hide (else a fight could stand still for good).
// In a fight in real time (not developed any more: AGENTS.md) each has a plain stand-in: the same shape's damage, nothing pulled, pushed or stored.
const ROCK_MOVES = {
    moves: { breathe_in: true, stone_ring: true, tongue_grab: true },
    breath: { len: 3, cos: 0.5, pull: 2, teeth: 0.4 },   // hexes deep; how wide (60° each way); hexes dragged; the teeth's extra, × its basic hit (60% + 40%: a whole one)
    ring: { turns: 3 },                                  // rounds the stones circle, the one it is played in counted
    grab: { reach: 4 },                                  // hexes
    chew: 0.06,                                          // its health back each chew, × its most (1 at least)
    charge: { most: 2, each: 0.5 },                      // (the owner's)
    frenzy: { reach: 12, mult: 2 }, beam: { reach: 12, mult: 2 },   // hexes (the field is nine across); × its power
    sweep: { reach: 4, len: 4, cos: 0, push: 2, mult: 2 },          // (the owner's half circle, 4 deep, pushed 2); × its power
    ult: { grindstone: "frenzy", capstone: "beam", amberlash: "sweep" },
    life: { breath: 40, grab: 34, frenzy: 48, beam: 46, sweep: 44, teeth: 30, fade: 24, hold: 1e5 },   // frames: the looks
    col: { stone: "#9fb0bd", amber: "#ffb74a", heal: "#7dff9a" },
};
const _rk = { rings: [] };   // the battle's rings { by, left, hit: Map(enemy → round), fx }
const DMG_HIT_FRENZY = Object.freeze({ which: "special", stat: "atk", type: "crushing" }), DMG_HIT_SWEEP = Object.freeze({ which: "special", stat: "atk", type: "slashing" }), DMG_HIT_GREATBEAM = Object.freeze({ which: "special", stat: "sp", type: "elemental" });
function rockMoveIs(id) { return !!id && ROCK_MOVES.moves[id] === true; }
function rockMoveReach(id) { return id === "breathe_in" ? ROCK_MOVES.breath.len : id === "tongue_grab" ? ROCK_MOVES.grab.reach : id === "stone_ring" ? 1 : undefined; }
function rockOwnClock(id) { return id === "stone_ring" || id === "tongue_grab"; }   // (at once, then RECHARGE, as DUST FEELER's TUNNEL: never a charge)
function rockClockTell(id) { return id === "stone_ring" ? { text: "CIRCLES AT ONCE", ok: "now" } : id === "tongue_grab" ? { text: "GRABS AT ONCE", ok: "now" } : null; }
function rockUltIs(f) { return !!(f && f.evolved && ROCK_MOVES.ult[f.evolved]); }
function _rkOn() { return typeof _cb !== "undefined" && _cb.phase === "on"; }
function _rkF() { return typeof frame !== "undefined" ? frame : 0; }
function _rkShare() { return typeof CARD_SPREAD !== "undefined" && CARD_SPREAD.share > 0 ? CARD_SPREAD.share : 0.6; }
function _rkWord(a, text, col) { if (a && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text, color: col, size: 13, life: 50, vy: -0.04 }); }
function _rkFx(e) { if (typeof elementEffects === "undefined") return null; e._rk = true; e.element = "rock"; if (!e.color) e.color = ROCK_MOVES.col.amber; elementEffects.push(e); return e; }
function _rkLog(u, words) { if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(u) + " · " + words, u && u.isRival ? "foe" : "you"); }
function _rkSide(by, fn, x) { return typeof sideActOn === "function" ? sideActOn(by, fn, x) : fn(x); }   // (what it left acts as its own side: a robot's hurts yours)
function _rkUp(a) { return !!a && !a.dead && a.health > 0; }

// ── THE SHAPES ──
CARD_SHAPES.breathe_in = { kind: "breath", rock: true };
CARD_SHAPES.stone_ring = { kind: "stones", self: true, rock: true };
CARD_SHAPES.tongue_grab = { kind: "grab", aim: "tile", rock: true };
if (typeof _CS_FACE_ICON !== "undefined") Object.assign(_CS_FACE_ICON, { breath: "fan", stones: "ring", grab: "one" });
CARD_ULTS.grindstone = { kind: "line", reach: () => ROCK_MOVES.frenzy.reach, len: () => ROCK_MOVES.frenzy.reach, toWall: true, rock: true, ult: true };
CARD_ULTS.capstone = { kind: "line", reach: () => ROCK_MOVES.beam.reach, len: () => ROCK_MOVES.beam.reach, toWall: true, rock: true, ult: true };
const _RK_SWEEP = { waves: 1, step: 0, len: ROCK_MOVES.sweep.len, cos: ROCK_MOVES.sweep.cos }, _RK_BREATH = { waves: 1, step: 0, len: ROCK_MOVES.breath.len, cos: ROCK_MOVES.breath.cos };
CARD_ULTS.amberlash = { kind: "cone", reach: () => ROCK_MOVES.sweep.reach, wave: () => _RK_SWEEP, rock: true, ult: true };
// who stands on a hex, either side (js/cardbattle.js): what TONGUE GRAB may take
function _rkAt(x, y) { const k = cardHexKey(x, y); for (const a of _cb.slots.keys()) { if (!_rkUp(a) || _cb.out.has(a) || a._swallowedBy || (typeof player !== "undefined" && a === player)) continue; const s = _cbSq(a); if (cardHexKey(s[0], s[1]) === k) return a; } return null; }
function rockMoveShape(def, S, C) {
    const { f, A, foes, T, bad } = C;
    if (def.kind === "breath") return cardUltShape({ kind: "cone", wave: () => _RK_BREATH }, S, C);
    if (def.kind === "stones") { S.hit = cardHexDisc(A[0], A[1], 1.05, true).filter(c => _csFloor(c[0], c[1])); S.mask = _csOn(foes, S.hit); S.aim = S.mask.slice(); S.maskSet = new Set(S.mask); return S; }
    if (def.kind !== "grab") return null;
    if (Math.hypot(T[0] - A[0], T[1] - A[1]) > ROCK_MOVES.grab.reach + _cbReachBonus(f, "move") + 0.05) return bad("OUT OF ITS REACH");
    const who = _rkAt(T[0], T[1]); if (!who || who === f) return bad("NOBODY THERE TO GRAB");
    if (!_csSees(A[0], A[1], T[0], T[1])) return bad("IT CANNOT SEE THERE");
    const foe = foes.indexOf(who) >= 0; if (!foe && cardBattleAllies().indexOf(who) < 0) return bad("NOBODY THERE TO GRAB");
    if (foe && rockHid(who)) return bad(rockHidSay(who) + " · NOT A TARGET");
    S.tile = T; S.hit = [T]; S.links = [[A, T]]; S.main = foe ? who : null; S.friend = foe ? null : who; S.mask = foe ? [who] : []; S.aim = [{ x: T[0], y: T[1], _csTile: true }]; S.maskSet = new Set(S.mask); return S;
}
// TONGUE GRAB keeps to the one it was aimed at: noted as it is ordered (js/cardbattle.js _cbOrder), found again as it plays (_cbSpeedOrder): { target: its hex now, miss: an enemy's rolls }
function rockGrabWho(id, target) { return id === "tongue_grab" && target ? _rkAt(target.x, target.y) : null; }
function rockGrabNow(f, who) {
    if (!_rkUp(who) || _cb.out.has(who)) return null;
    const s = _cbSq(who), h = cardHex(s[0], s[1]), foe = cardBattleStrikeList().indexOf(who) >= 0;
    return { target: { x: h[0], y: h[1], tile: true }, miss: foe && _cbCanHit(f, who, "move", "tongue_grab") ? _cbRolls(f, who, true, _cbMovedSince(who), false, "move") : null };
}

// ── A SECOND ATTACK PLAYED (js/cardshapes.js cardShapeFire); true when it went off ──
function rockMoveFire(f, id, S) {
    if (!f || !S || !S.ok || !_rkOn()) return false;
    const L = ROCK_MOVES.life, q = _cbSq(f);
    if (id === "breathe_in") {
        const hit = S.mask.filter(cardBattleStrikeOk); if (!hit.length) return false;
        _rkFx({ type: "rockbreath", by: f, x: f.x, y: f.y, hexes: S.hit.map(c => [c[0], c[1]]), from: hit.map(a => [a.x, a.y]), color: ROCK_MOVES.col.stone, radius: ROCK_MOVES.breath.len, life: L.breath, maxLife: L.breath });
        hit.sort((a, b) => _cbHexDist(f, a) - _cbHexDist(f, b));   // (the nearest dragged first, so the one behind it has its hex)
        for (const a of hit) { cardBattleSpreadBlow(a, f, f.element || "rock"); if (_rkUp(a)) cardBattlePull(a, q[0], q[1], ROCK_MOVES.breath.pull); }
        f._rkTeeth = { round: _cb.round, on: hit }; return true;
    }
    if (id === "stone_ring") {
        for (const R of _rk.rings) if (R.by === f) { R.left = 0; _rkFade(R); }
        const R = { by: f, left: ROCK_MOVES.ring.turns, hit: new Map(), fx: null };
        R.fx = _rkFx({ type: "stonering", by: f, x: f.x, y: f.y, color: ROCK_MOVES.col.stone, radius: 1, life: L.hold, maxLife: L.hold });
        _rk.rings = _rk.rings.filter(o => o.left > 0); _rk.rings.push(R); _rkRingHits(R); return true;
    }
    if (id === "tongue_grab") {
        const foe = S.main, who = foe || S.friend; if (!_rkUp(who)) return false;
        _rkFx({ type: "tonguegrab", by: f, on: who, fx: f.x, fy: f.y, x: who.x, y: who.y, friend: !foe, radius: 0.5, life: L.grab, maxLife: L.grab });
        if (foe) cardBattleSpreadBlow(foe, f, f.element || "rock");
        if (_rkUp(who)) cardBattlePull(who, q[0], q[1], ROCK_MOVES.grab.reach, !foe);   // (a friend's is a step of its own: no knockback, no Instinct for it)
        _rkLog(f, (foe ? "GRABS " : "PULLS IN ") + _cbLogName(who)); return true;
    }
    return false;
}
// RING OF STONES: each enemy next to CAPSTONE, once a round
function _rkRingFoes(R) { return R.by && R.by.isRival ? (_cb.squad || []).filter(a => _rkUp(a) && !a._swallowedBy && !a.untargetable) : _cb.foes.filter(_cbFoeOk); }
function _rkRingHit(R, a) {
    if (!(R.left > 0) || !_rkUp(R.by) || !_rkUp(a) || R.by._swallowedBy || R.hit.get(a) === _cb.round) return;
    R.hit.set(a, _cb.round); if (R.fx) { R.fx.hitAt = _rkF(); R.fx.hx = a.x; R.fx.hy = a.y; }
    _rkSide(R.by, () => cardBattleSpreadBlow(a, R.by, R.by.element || "rock"));
}
function _rkRingHits(R) { for (const a of _rkRingFoes(R)) if (_cbHexDist(R.by, a) <= 1) _rkRingHit(R, a); }
function _rkFade(R) { if (R.fx) R.fx.life = Math.min(R.fx.life, ROCK_MOVES.life.fade); }
// a hex entered, on a walk, a push or a pull (js/passives.js passivesStep)
function rockStep(u, c) {
    if (!_rkOn() || !_rk.rings.length || !u || !c) return;
    for (const R of _rk.rings) { const q = _cbSq(R.by);
        if (u === R.by) { for (const a of _rkRingFoes(R)) { const s = _cbSq(a); if (Math.hypot(s[0] - c[0], s[1] - c[1]) < 1.2) _rkRingHit(R, a); } }
        else if (Math.hypot(q[0] - c[0], q[1] - c[1]) < 1.2 && _rkRingFoes(R).indexOf(u) >= 0) _rkRingHit(R, u); }
}
// the battle's clock (js/cardshapes.js cardShapeStays): "you" as a round begins, "end" with the battle
function rockTurn(at) {
    if (typeof _cb === "undefined") return;
    if (at === "end") { for (const R of _rk.rings) _rkFade(R); _rk.rings = []; for (const a of (_cb.squad || []).concat(_cb.foes || [])) if (a) _rkForget(a); return; }
    if (at !== "you") return;
    for (const R of _rk.rings) { if (--R.left <= 0 || !_rkUp(R.by)) { R.left = 0; _rkFade(R); } else _rkRingHits(R); }
    _rk.rings = _rk.rings.filter(R => R.left > 0);
}
function _rkForget(a) { a._rkCharge = 0; a._rkHid = false; a._rkActR = 0; a._rkBeam = false; a._rkTeeth = null; }

// ── THE ABILITIES ──
// an attack of `f` begun (js/cardbattle.js, js/circuitcards.js, beside the dice's own note), or not made after all (its energy back)
function rockActed(f, kind, id, undo) {
    if (!f || !ROCK_MOVES.ult[f.evolved]) return;
    if (undo) { f._rkActR = 0; f._rkBeam = false; return; }
    f._rkActR = _cb.round; if (f.evolved === "capstone") f._rkBeam = kind === "basic" || kind === "ult";
    if (f._rkHid) rockOut(f);
}
// CRYSTAL CHARGES: what its beam is multiplied by (js/passives.js passivesOutMult, its everyday beam and GREAT BEAM alone)
function rockOutMult(src, hit) { return src && src.evolved === "capstone" && src._rkCharge > 0 && hit && (hit.which === "main" || hit.which === "special") && _rkOn() ? 1 + ROCK_MOVES.charge.each * src._rkCharge : 1; }
// CHEWS ITS ARMOR BACK: an enemy hurt by its chew (its everyday hit, its teeth, its frenzy; not the breath): js/helpers.js applyDamage
const _RK_TEETH = Object.freeze({ which: "alt", stat: "atk", type: "crushing", chew: true });
function rockChewed(src, hit) { if (src.evolved !== "grindstone" || src.dead || !hit || !(hit.which === "main" || hit.which === "special" || hit.chew) || typeof healUnit !== "function") return; healUnit(src, Math.max(1, Math.round((src.maxHealth || 0) * ROCK_MOVES.chew)), src); }
// JUST A ROCK: is it hidden from being picked as a target? Not the last of its side in sight
function rockHidSay(u) { return typeof teamworkGone === "function" && teamworkGone(u) ? "IT HAS VANISHED" : "JUST A ROCK"; }   // (why it cannot be picked)
function rockHid(u) { if (u && typeof teamworkGone === "function" && teamworkGone(u)) return true;   /* (ELSEWHERE's 2nd card: js/teamwork.js) */ if (!u || !u._rkHid || !_rkOn()) return false; const L = _cb.foes.indexOf(u) >= 0 ? _cb.foes : _cb.squad || []; return L.some(a => a !== u && _rkUp(a) && !a._rkHid && !a._swallowedBy && !_cb.out.has(a)); }
function rockOut(u) { if (!u || !u._rkHid) return; u._rkHid = false; if (_rkOn()) { _rkLog(u, "OUT OF HIDING"); _rkWord(u, "FOUND", ROCK_MOVES.col.amber); } }
// a turn of its own over (js/passives.js passivesSlotEnd): the teeth's bite; the charges its beam used
function rockSlotEnd(u) {
    if (!u) return;
    if (u._rkBeam) { u._rkBeam = false; if (u._rkCharge > 0) { u._rkCharge = 0; _rkLog(u, "CRYSTAL CHARGES SPENT"); } }
    const B = u._rkTeeth; u._rkTeeth = null; if (!B || B.round !== _cb.round || !_rkUp(u) || !_rkOn()) return;
    const s = cardBattleSpreadAmt(u), amt = s.amount / _rkShare() * ROCK_MOVES.breath.teeth;
    _rkSide(u, () => { for (const a of B.on) if (_rkUp(a) && _cbHexDist(u, a) <= 1) {
        _rkFx({ type: "rockchew", by: u, x: a.x, y: a.y, color: ROCK_MOVES.col.stone, radius: 0.5, life: ROCK_MOVES.life.teeth, maxLife: ROCK_MOVES.life.teeth });
        applyDamage(a, amt, u, u.element || "rock", false, false, _RK_TEETH); } });
}
// a round over (js/passives.js passivesRoundEnd): CAPSTONE that did not attack stores a charge; AMBERLASH that neither moved nor attacked hides, one that moved comes out
function rockRoundEnd() {
    if (!_rkOn()) return;
    for (const u of _psSquad().concat(_psFoes())) {
        const idle = u._rkActR !== _cb.round;
        if (u.evolved === "capstone" && idle && (u._rkCharge || 0) < ROCK_MOVES.charge.most) { u._rkCharge = (u._rkCharge || 0) + 1; _rkLog(u, "CRYSTAL CHARGE " + u._rkCharge + " OF " + ROCK_MOVES.charge.most); _rkWord(u, "CHARGE " + u._rkCharge, ROCK_MOVES.col.amber); }
        if (u.evolved === "amberlash") { if (_psMoved(u)) rockOut(u); else if (idle && !u._rkHid) { u._rkHid = true; _rkLog(u, "JUST A ROCK · NOT A TARGET"); _rkWord(u, "JUST A ROCK", ROCK_MOVES.col.stone); } }
    }
}

// ── AN ULTIMATE PLAYED (js/cardults.js cardUltFire); true when it went off (its meter spent) ──
function rockUltFire(f, S) {
    if (!f || !S || !S.ok || !_rkOn() || !(f.ultimateCharge >= 100) || !rockUltIs(f)) return false;
    const k = ROCK_MOVES.ult[f.evolved], C = ROCK_MOVES[k], L = ROCK_MOVES.life[k], hit = S.mask.filter(cardBattleStrikeOk), q = S.A; if (!hit.length) return false;
    f.ultimateCharge = 0; const amt = (f.power || 10) * C.mult, x0 = f.x, y0 = f.y;
    const far = S.hit.slice().sort((a, b) => Math.hypot(b[0] - q[0], b[1] - q[1]) - Math.hypot(a[0] - q[0], a[1] - q[1]));
    const at = hit.map(a => [a.x, a.y]), blow = h => { for (const a of hit) applyDamage(a, amt, f, f.element || "rock", false, false, h); };
    if (k === "frenzy") {
        blow(DMG_HIT_FRENZY);
        const taken = _tsTaken(f); for (const c of cardUltWalls()) taken.add(cardHexKey(c[0], c[1]));
        const to = far.find(c => !taken.has(cardHexKey(c[0], c[1])));   // (the last free hex of its line; none: it stays)
        if (to) { _cb.slots.set(f, { x: to[0], y: to[1] }); f.x = to[0]; f.y = to[1]; if (Number.isFinite(f.visualX)) { f.visualX = f.x; f.visualY = f.y; } rockStep(f, to); }
        _rkFx({ type: "rockfrenzy", by: f, fx: x0, fy: y0, x: f.x, y: f.y, hits: at, color: ROCK_MOVES.col.stone, radius: 1, life: L, maxLife: L });
    } else if (k === "beam") {
        blow(DMG_HIT_GREATBEAM); const e = far[0] || q;
        _rkFx({ type: "greatbeam", by: f, fx: x0, fy: y0, x: e[0], y: e[1], hits: at, charge: f._rkCharge || 0, radius: 1, life: L, maxLife: L });
    } else {
        blow(DMG_HIT_SWEEP); hit.sort((a, b) => _cbHexDist(f, b) - _cbHexDist(f, a));   // (the farthest pushed first: its hex is free for the one behind it)
        for (const a of hit) if (_rkUp(a)) { const s = _cbSq(a), d = Math.hypot(s[0] - q[0], s[1] - q[1]) || 1; cardBattlePush(a, (s[0] - q[0]) / d, (s[1] - q[1]) / d, C.push); }
        const m = S.main ? _csSq(S.main) : far[0];
        _rkFx({ type: "tonguesweep", by: f, x: x0, y: y0, ang: Math.atan2(m[1] - q[1], m[0] - q[0]), hits: at, radius: C.len, life: L, maxLife: L });
    }
    if (typeof _ultSay === "function") _ultSay(f, FORM_ULTIMATES[f.evolved].name.toUpperCase(), ROCK_MOVES.col.amber);
    return true;
}

// ── IN A FIGHT IN REAL TIME: plain stand-ins (the shape's damage alone) ──
function _rkRt(f, r, cos, wide, amt, hit, e) {
    if (!f || typeof _evoFoesSeen !== "function" || typeof applyDamage !== "function" || (typeof cardBattleActive === "function" && cardBattleActive())) return false;
    const seen = _evoFoesSeen(f.x, f.y, r), t = _evoNearest(f.x, f.y, seen); if (!t) return false;
    const L = Math.hypot(t.x - f.x, t.y - f.y) || 1, ux = (t.x - f.x) / L, uy = (t.y - f.y) / L;
    const on = seen.filter(a => { if (a === t) return true; if (wide < 0) return false; const dx = a.x - f.x, dy = a.y - f.y, d = Math.hypot(dx, dy) || 1, s = dx * ux + dy * uy; return wide > 0 ? s >= 0 && Math.abs(dx * uy - dy * ux) <= wide : s / d >= cos; });
    f.dirX = ux; f.dirY = uy; f.state = "attack"; f.attackAnim = 0;
    const at = on.map(a => [a.x, a.y]); for (const a of on) applyDamage(a, amt, f, "rock", false, false, hit);
    _rkFx(Object.assign({ by: f, x: f.x, y: f.y, fx: f.x, fy: f.y, from: at, hits: at, ang: Math.atan2(uy, ux), radius: r }, e, e.far ? { x: f.x + ux * r, y: f.y + uy * r } : e.type === "tonguegrab" ? { x: t.x, y: t.y } : null)); return true;
}
function _rkAlt(f) { const st = f.stats || {}; return (f.role === "sniper" ? (st.specialAttack || 10) * 0.5 : (st.attack || 10) * 0.5) * _rkShare(); }
function rockBreathRt(f) { return _rkMoveRt(f, "breathe_in", moveWindupFrames("breathe_in")); }
function rockRingRt(f) { return _rkMoveRt(f, "stone_ring", moveWindupFrames("stone_ring")); }
function rockGrabRt(f) { return _rkMoveRt(f, "tongue_grab", moveWindupFrames("tongue_grab")); }
function _rkMoveRt(f, id, wait) {
    const L = ROCK_MOVES.life, sig = () => { f._sigAt = _rkF(); f._sigCd = wait; return true; };
    if (id === "breathe_in") return _rkRt(f, ROCK_MOVES.breath.len, ROCK_MOVES.breath.cos, 0, _rkAlt(f), DMG_HIT_ALT, { type: "rockbreath", color: ROCK_MOVES.col.stone, life: L.breath, maxLife: L.breath }) && sig();
    if (id === "stone_ring") return _rkRt(f, 1.6, -1, 0, _rkAlt(f), DMG_HIT_ALT, { type: "stonering", color: ROCK_MOVES.col.stone, radius: 1, life: 60, maxLife: 60 }) && sig();
    return _rkRt(f, ROCK_MOVES.grab.reach, 1, -1, _rkAlt(f), DMG_HIT_ALT, { type: "tonguegrab", life: L.grab, maxLife: L.grab }) && sig();
}
function rockUltRt(f) {
    if (!rockUltIs(f) || !(f.ultimateCharge >= 100)) return false;
    const k = ROCK_MOVES.ult[f.evolved], L = ROCK_MOVES.life[k], amt = (f.power || 10) * ROCK_MOVES[k].mult;
    const ok = k === "sweep" ? _rkRt(f, 4, 0, 0, amt, DMG_HIT_SWEEP, { type: "tonguesweep", life: L, maxLife: L }) : _rkRt(f, 6, 0, 0.6, amt, k === "beam" ? DMG_HIT_GREATBEAM : DMG_HIT_FRENZY, { type: k === "beam" ? "greatbeam" : "rockfrenzy", far: true, still: true, life: L, maxLife: L });
    if (ok) { f.ultimateCharge = 0; if (typeof _ultSay === "function") _ultSay(f, FORM_ULTIMATES[f.evolved].name.toUpperCase(), ROCK_MOVES.col.amber); }
    return ok;
}

// ── THE WORDS: the cards' faces (js/cardshapes.js CARD_SAYS, js/cardults.js CARD_ULT_SAYS) and INFO (js/unitinfo.js) ──
CARD_SAYS.breathe_in = () => _csKw("PULL") + " " + _csN(ROCK_MOVES.breath.pull + " hexes") + ", " + _csN(Math.round(_rkShare() * 100) + "%") + " of its basic hit. At its teeth: " + _csN(Math.round((_rkShare() + ROCK_MOVES.breath.teeth) * 100) + "%") + ".";
CARD_SAYS.stone_ring = () => "<<For " + _csN(ROCK_MOVES.ring.turns + " turns") + ":>> an enemy next to it takes " + _csN(Math.round(_rkShare() * 100) + "%") + " of its basic hit, once a turn.";
CARD_SAYS.tongue_grab = () => _csKw("PULL") + " a friend or an enemy to its side. An enemy takes " + _csN(Math.round(_rkShare() * 100) + "%") + " of its basic hit.";
CARD_ULT_SAYS.grindstone = () => "A line, wall to wall · Grinds every enemy in the line, and ends on the far side.";
CARD_ULT_SAYS.capstone = () => "A line, wall to wall · One huge beam hits every enemy in the line.";
CARD_ULT_SAYS.amberlash = () => "Half circle, " + ROCK_MOVES.sweep.len + " deep · Hits every enemy in it. " + _cuK("PUSH") + " " + _cuN(ROCK_MOVES.sweep.push + " hexes") + " back.";
function rockMoveTarget(kind) { return kind === "breath" ? "A cone " + ROCK_MOVES.breath.len + " hexes deep" : kind === "stones" ? "The 6 hexes round it" : kind === "grab" ? "Anyone in " + ROCK_MOVES.grab.reach + " hexes" : ""; }
function rockMoveRows(id) {
    const p = Math.round(_rkShare() * 100) + "% of its basic hit", C = ROCK_MOVES, wind = ["WIND-UP", typeof _uiSec === "function" && rockMoveIs(id) ? _uiSec(moveWindupFrames(id)) : "2.5 s"];
    if (id === "breathe_in") return [["IN A CARD BATTLE", "every enemy in a cone " + C.breath.len + " hexes deep is dragged " + C.breath.pull + " hexes closer: " + p + ", and " + Math.round(C.breath.teeth * 100) + "% more to each that ends up next to it"], ["EFFECT", "It breathes in, and whoever is in front of it is pulled toward its teeth"], wind];
    if (id === "stone_ring") return [["IN A CARD BATTLE", "for " + C.ring.turns + " turns each enemy next to it, or that comes next to it, takes " + p + ", once a turn; the stones move with it"], ["EFFECT", "Rocks circle it and strike enemies that come close"], wind];
    if (id === "tongue_grab") return [["IN A CARD BATTLE", "a friend or an enemy within " + C.grab.reach + " hexes is pulled to its side; an enemy takes " + p + ", a friend is not hurt"], ["EFFECT", "Its tongue wraps someone and pulls them in"], wind];
    return [];
}
function rockUltRows(a) {
    if (!rockUltIs(a)) return null; const k = ROCK_MOVES.ult[a.evolved], C = ROCK_MOVES[k], cost = typeof ENERGY_COSTS !== "undefined" && ENERGY_COSTS[a.evolved] ? ENERGY_COSTS[a.evolved][1] : null;
    return [["WHERE", k === "sweep" ? "a half circle in front of it, " + C.len + " hexes deep" : "a straight line from it across the field"], ["DAMAGE", "×" + C.mult + " its power to each enemy" + (k === "beam" ? ", more with CRYSTAL CHARGES" : "")],
        ["EFFECT", k === "frenzy" ? "it ends on the last free hex of the line, and heals a little for each enemy it grinds" : k === "beam" ? "a beam cannot be blocked" : "each is pushed " + C.push + " hexes back"]].concat(cost !== null ? [["ENERGY", cost + " in a card battle"]] : []);
}
function rockAbilityInfo(a) {
    const id = a && a.evolved, C = ROCK_MOVES;
    if (id === "grindstone") return { h: "ABILITY · CHEWS ITS ARMOR BACK", note: "Each time it chews an enemy it heals a little.", rows: [["HEALS", Math.round(C.chew * 100) + "% of its health an enemy: its everyday chew, its teeth in BREATHE IN, its FEEDING FRENZY"]] };
    if (id === "capstone") return { h: "ABILITY · CRYSTAL CHARGES", note: "In a card battle: a turn without attacking stores a charge. Its next beam uses them all.", rows: [["EACH CHARGE", "+" + Math.round(C.charge.each * 100) + "% damage, " + C.charge.most + " charges at most"], ["BEAMS", "its everyday beam and its GREAT BEAM"]] };
    if (id === "amberlash") return { h: "ABILITY · JUST A ROCK", note: "In a card battle: after a turn without moving or attacking, enemies take it for a rock and do not target it.", rows: [["STILL HURT BY", "attacks that cover an area or a line with its hex in it"], ["COMES OUT", "when it is hurt, moves or attacks; the last one of its side cannot hide"]] };
    return null;
}
