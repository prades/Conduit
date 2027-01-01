// ─────────────────────────────────────────────────────────
//  THE METAL LINE'S MOVES: DEADWEIGHT, SILVERHOOD and the ACCELERATOR BUG (docs/METAL-LINE.md §6)
// ─────────────────────────────────────────────────────────
// The owner, 2026-12-27: "METAL: build everything", from the interview (docs/METAL-LINE.md §1 to §4). What each does, in the owner's words, and how it is read here:
//   DEADWEIGHT        CHAIN HOOK       "it throws its chain, hooks one far enemy and drags it onto its spikes": one enemy it sees within 4 hexes is dragged to its side, and hurt again by the spikes
//                                      if it ends up next to it.
//                     BUILDS UP SPEED  "the farther it rolls in a turn, the harder its next hit": each hex it walks itself makes its next attack harder (a push or a pull is not its rolling).
//                     SKY DROP         "it flings itself high and crashes down on a spot the player picks": a hex and the 6 round it; it ends on that hex, or the free one nearest it.
//   SILVERHOOD        THERE AND BACK   "its knives fly through everyone in a line and hit them again on the way back": everyone in a line is hit as it is played, and again as its turn ends.
//                     OPENS WOUNDS     "its knives do more damage to an enemy already bleeding": every hit of its own.
//                     ONE FOR EVERYONE "one big knife at every enemy on the field at once".
//   ACCELERATOR BUG   FAST LANE        "a forward facing attack that grants extra movement spaces for 2 turns it's 2 hex wide and 3 in one direction", "friends only": two rows of three hexes from its
//                                      side, along one of the six ways; the card's hex picks the way and the side. Friends in it walk farther in their next 2 turns. No damage.
//                     FRIENDS NEARBY ARE FAST   "a friend that starts its turn next to it can move a little farther": looked at as a round begins.
//                     LAUNCHES THE TEAM         "it shoots each friend straight at an enemy, and they hit as they land": each friend goes to a free hex next to the enemy nearest it (the player does not
//                                      pick who goes where) and hits for its own power, in its own element.
// EVERY NUMBER AND EVERY NAME HERE IS THE AGENT'S, PROVISIONAL (METAL_MOVES); the names are place-holders made of the owner's words. Both sides play them by the same rules (js/circuitcards.js).
// IN REAL TIME (the 2D fallback): plain stand-ins, the shape's damage alone.
const METAL_MOVES = {
    moves: { chain_hook: true, there_and_back: true, fast_lane: true },
    hook: { reach: 4, spikes: 0.4 },                 // hexes; the spikes' extra, x its basic hit (60% + 40%: a whole one)
    line: { len: 4, each: 0.35 },                    // hexes; each way's share of its basic hit
    lane: { wide: 2, long: 3, more: 2, turns: 2 },   // (the owner's 2 by 3, 2 turns); hexes a friend walks farther
    near: { more: 1 },                               // hexes
    speed: { each: 0.1, most: 0.5 },                 // a hex rolled; at most
    wound: 1.3,                                      // x its damage to one that is BLEEDING
    drop: { reach: 5, r: 1.05, mult: 2 }, everyone: { mult: 1.2 }, launch: { mult: 1.5 },   // hexes; x its power (the launch: each friend's own)
    ult: { deadweight: "drop", silverhood: "everyone", acceleratorbug: "launch" },
    life: { hook: 34, line: 44, lane: 46, drop: 54, everyone: 46, launch: 46, spikes: 24 },   // frames: the looks
    col: { steel: "#c3cede", bright: "#e6eefb", fast: "#8fd0ff" },
};
const DMG_HIT_SKYDROP = Object.freeze({ which: "special", stat: "atk", type: "crushing" }), DMG_HIT_BIGKNIFE = Object.freeze({ which: "special", stat: "sp", type: "piercing" }), _ML_SPIKES = Object.freeze({ which: "alt", stat: "atk", type: "piercing" });
function metalMoveIs(id) { return !!id && METAL_MOVES.moves[id] === true; }
function metalMoveReach(id) { return id === "chain_hook" ? METAL_MOVES.hook.reach : id === "there_and_back" ? METAL_MOVES.line.len : id === "fast_lane" ? METAL_MOVES.lane.long + 0.7 : undefined; }
function metalOwnClock(id) { return id === "there_and_back" || id === "fast_lane"; }   // (at once, then RECHARGE, as the ROCK line's)
function metalClockTell(id) { return id === "there_and_back" ? { text: "THROWS AT ONCE", ok: "now" } : id === "fast_lane" ? { text: "OPENS AT ONCE", ok: "now" } : null; }
function metalUltIs(f) { return !!(f && f.evolved && METAL_MOVES.ult[f.evolved]); }
function _mlOn() { return typeof _cb !== "undefined" && _cb.phase === "on"; }
function _mlUp(a) { return !!a && !a.dead && a.health > 0; }
function _mlShare() { return typeof CARD_SPREAD !== "undefined" && CARD_SPREAD.share > 0 ? CARD_SPREAD.share : 0.6; }
function _mlWord(a, text, col) { if (a && typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: a.x, y: a.y, text, color: col, size: 13, life: 50, vy: -0.04 }); }
function _mlFx(e) { if (typeof elementEffects === "undefined") return null; e.element = "metal"; if (!e.color) e.color = METAL_MOVES.col.steel; elementEffects.push(e); return e; }
function _mlLog(u, words) { if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(u) + " · " + words, u && u.isRival ? "foe" : "you"); }
function _mlSide(by, fn) { return typeof sideActOn === "function" ? sideActOn(by, fn) : fn(); }   // (what it left acts as its own side: a robot's hurts yours)
// a blow of `f`'s second attack worth `k` of its basic hit
function _mlBlow(a, f, k, hit) { if (!_mlUp(a)) return; const s = cardBattleSpreadAmt(f); applyDamage(a, s.amount / _mlShare() * k, f, f.element || "metal", false, false, hit || s.hit); }

// ── THE SHAPES ──
CARD_SHAPES.chain_hook = { kind: "hook", metal: true };
CARD_SHAPES.there_and_back = { kind: "line", len: () => METAL_MOVES.line.len, toWall: true, metal: true };
CARD_SHAPES.fast_lane = { kind: "lane", aim: "tile", metal: true };
if (typeof _CS_FACE_ICON !== "undefined") Object.assign(_CS_FACE_ICON, { hook: "one", lane: "area" });
CARD_ULTS.deadweight = { kind: "drop", aim: "tile", reach: () => METAL_MOVES.drop.reach, metal: true, ult: true };
CARD_ULTS.silverhood = { kind: "all", metal: true, ult: true };
CARD_ULTS.acceleratorbug = { kind: "launch", aim: "any", metal: true, ult: true };
// FAST LANE's hexes from A toward T: along the nearest of the six ways, the second row on the side T lies to
function metalLane(A, T) {
    const N = cardHexNb(A[0], A[1]), a = Math.atan2(T[1] - A[1], T[0] - A[0]), L = METAL_MOVES.lane, off = q => { let d = Math.atan2(q[1] - A[1], q[0] - A[0]) - a; while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; return Math.abs(d); };
    const S = N.slice().sort((p, q) => off(p) - off(q)), d = [S[0][0] - A[0], S[0][1] - A[1]], out = [];
    for (const s of S.slice(0, L.wide)) for (let k = 0; k < L.long; k++) out.push(cardHex(s[0] + d[0] * k, s[1] + d[1] * k));
    return { hexes: out, ux: d[0], uy: d[1] };
}
// the friends of whoever plays it standing on these hexes (all of them, no hexes given), not `f` itself
function _mlFriends(f, hexes) { const set = hexes ? new Set(hexes.map(c => cardHexKey(c[0], c[1]))) : null; return cardBattleAllies().filter(a => { if (a === f || !_mlUp(a) || a._swallowedBy || !_cb.slots.has(a) || (typeof player !== "undefined" && a === player)) return false; if (!set) return true; const s = _cbSq(a); return set.has(cardHexKey(s[0], s[1])); }); }
// LAUNCHES THE TEAM: each friend, the enemy nearest it with a free hex beside it, and that hex (the nearest friend to an enemy first)
function _mlLaunch(f, foes) {
    const left = _mlFriends(f), taken = _tsTaken(null), out = []; if (typeof cardUltWalls === "function") for (const c of cardUltWalls()) taken.add(cardHexKey(c[0], c[1]));
    const ok = foes.filter(e => _mlUp(e) && !(typeof rockHid === "function" && rockHid(e)));
    const best = a => { const s = _cbSq(a), k0 = cardHexKey(s[0], s[1]); let B = null;
        for (const e of ok) { const q = _cbSq(e), D = Math.hypot(q[0] - s[0], q[1] - s[1]); if (B && D >= B.D) continue;
            const free = cardHexNb(q[0], q[1]).filter(c => (cardHexKey(c[0], c[1]) === k0 || !taken.has(cardHexKey(c[0], c[1]))) && _csFloor(c[0], c[1])); if (!free.length) continue;
            free.sort((p, o) => Math.hypot(p[0] - s[0], p[1] - s[1]) - Math.hypot(o[0] - s[0], o[1] - s[1])); B = { a, e, D, from: [s[0], s[1]], to: free[0] }; }
        return B; };
    while (left.length) { let pick = null; for (const a of left) { const B = best(a); if (B && (!pick || B.D < pick.D)) pick = B; } if (!pick) break;
        left.splice(left.indexOf(pick.a), 1); taken.delete(cardHexKey(pick.from[0], pick.from[1])); taken.add(cardHexKey(pick.to[0], pick.to[1])); out.push(pick); }
    return out;
}
function metalMoveShape(def, S, C) {
    const { f, A, foes, E, T, q, bad } = C, done = () => { S.maskSet = new Set(S.mask); return S; };
    if (def.kind === "hook") {
        if (!_csSees(A[0], A[1], q[0], q[1])) return bad("IT CANNOT SEE THERE");
        S.hit = [q]; S.links = [[A, q]]; S.main = E; S.mask = [E]; S.aim = [E]; return done();
    }
    if (def.kind === "lane") {
        if (T[0] === A[0] && T[1] === A[1]) return bad("PICK A SIDE OF IT");
        const L = metalLane(A, T); S.tile = T; S.lane = L; S.hit = L.hexes.filter(c => _csFloor(c[0], c[1]) && _csSees(A[0], A[1], c[0], c[1])); S.friends = _mlFriends(f, S.hit); S.mask = []; S.aim = [{ x: T[0], y: T[1], _csTile: true }];
        return S.friends.length ? done() : bad("NO FRIEND IN ITS LANE");
    }
    if (def.kind === "drop") {
        S.tile = T; S.hit = _csDisc(T[0], T[1], METAL_MOVES.drop.r, false).filter(c => _csFloor(c[0], c[1])); S.mask = _csOn(foes, S.hit); S.aim = [{ x: T[0], y: T[1], _csTile: true }];
        return S.mask.length ? done() : bad("NOBODY UNDER IT");
    }
    if (def.kind === "launch") {
        if (!_mlFriends(f).length) return bad("NO FRIEND TO LAUNCH");
        const P = _mlLaunch(f, foes); if (!P.length) return bad("NO ROOM TO LAND");
        S.plan = P; S.hit = P.map(p => p.to); S.links = P.map(p => [p.from, p.to]); S.mask = [...new Set(P.map(p => p.e))]; S.aim = S.mask.slice(); return done();
    }
    return null;
}

// ── A SECOND ATTACK PLAYED (js/cardshapes.js cardShapeFire); true when it went off ──
function metalMoveFire(f, id, S) {
    if (!f || !S || !S.ok || !_mlOn()) return false;
    const L = METAL_MOVES.life, q = _cbSq(f);
    if (id === "chain_hook") {
        const a = S.main; if (!_mlUp(a) || !cardBattleStrikeOk(a)) return false;
        _mlFx({ type: "chainhook", by: f, on: a, fx: f.x, fy: f.y, x: a.x, y: a.y, radius: 0.5, life: L.hook, maxLife: L.hook });
        _mlBlow(a, f, _mlShare()); if (_mlUp(a)) cardBattlePull(a, q[0], q[1], METAL_MOVES.hook.reach);
        f._mlAfter = { round: _cb.round, spikes: a }; _mlLog(f, "HOOKS " + _cbLogName(a)); return true;
    }
    if (id === "there_and_back") {
        const hit = S.mask.filter(cardBattleStrikeOk); if (!hit.length) return false;
        const far = S.hit.slice().sort((a, b) => Math.hypot(b[0] - q[0], b[1] - q[1]) - Math.hypot(a[0] - q[0], a[1] - q[1]))[0] || q;
        _mlFx({ type: "thereandback", by: f, fx: f.x, fy: f.y, x: far[0], y: far[1], hits: hit.map(a => [a.x, a.y]), color: METAL_MOVES.col.bright, radius: 0.5, life: L.line, maxLife: L.line });
        for (const a of hit) _mlBlow(a, f, METAL_MOVES.line.each);
        f._mlAfter = { round: _cb.round, back: hit }; return true;
    }
    if (id === "fast_lane") {
        const G = S.friends || []; if (!G.length) return false;
        for (const a of G) { a._mlFastR = _cb.round; _mlWord(a, "+" + METAL_MOVES.lane.more + " MOVE", METAL_MOVES.col.fast); }
        _mlFx({ type: "fastlane", by: f, fx: f.x, fy: f.y, x: S.tile[0], y: S.tile[1], ux: S.lane.ux, uy: S.lane.uy, hexes: S.hit.map(c => [c[0], c[1]]), on: G.slice(), color: METAL_MOVES.col.fast, radius: METAL_MOVES.lane.long, life: L.lane, maxLife: L.lane });
        _mlLog(f, G.map(a => _cbLogName(a)).join(", ") + " · +" + METAL_MOVES.lane.more + " MOVE FOR " + METAL_MOVES.lane.turns + " TURNS"); return true;
    }
    return false;
}
// a turn of its own over (js/passives.js passivesSlotEnd): the spikes, the knives on their way back; the speed its attack used
function metalSlotEnd(u) {
    if (!u) return; const B = u._mlAfter; u._mlAfter = null;
    if (B && B.round === _cb.round && _mlUp(u) && _mlOn()) _mlSide(u, () => {
        if (B.spikes && _mlUp(B.spikes) && _cbHexDist(u, B.spikes) <= 1) { const a = B.spikes; _mlFx({ type: "spikes", by: u, x: a.x, y: a.y, radius: 0.5, life: METAL_MOVES.life.spikes, maxLife: METAL_MOVES.life.spikes }); _mlBlow(a, u, METAL_MOVES.hook.spikes, _ML_SPIKES); }
        if (B.back) for (const a of B.back) if (_mlUp(a) && !a._swallowedBy) _mlBlow(a, u, METAL_MOVES.line.each);
    });
    if (u._mlUsed) { u._mlUsed = false; if (u._mlRoll > 0) { _mlLog(u, "SPEED SPENT · +" + Math.round(metalSpeed(u) * 100) + "%"); u._mlRoll = 0; } }
}

// ── THE ABILITIES ──
// BUILDS UP SPEED: a hex it walked itself (js/cardbattle.js, a walk's step), counted fresh each turn it rolls; kept until its next attack
function metalWalked(u) { if (!u || u.evolved !== "deadweight" || !_mlOn()) return; if (u._mlRollR !== _cb.round) { u._mlRollR = _cb.round; u._mlRoll = 0; } u._mlRoll++; }
function metalSpeed(u) { return u && u.evolved === "deadweight" && u._mlRoll > 0 ? Math.min(METAL_MOVES.speed.most, METAL_MOVES.speed.each * u._mlRoll) : 0; }
function metalOutMult(src, hit) { return hit && _mlOn() ? 1 + metalSpeed(src) : 1; }   // (js/passives.js passivesOutMult: its everyday hit, its hook and spikes, its SKY DROP)
// an attack of `f` begun, or not made after all (its energy back): beside rockActed
function metalActed(f, undo) { if (f && f.evolved === "deadweight") f._mlUsed = !undo; }
// OPENS WOUNDS (js/helpers.js applyDamage): either side's, in both kinds of fight
function metalWoundMult(src, target) { return src && src.evolved === "silverhood" && target && target.bleeding > 0 ? METAL_MOVES.wound : 1; }
// FRIENDS NEARBY ARE FAST: who stands next to one as the round begins (js/passives.js passivesRoundStart)
function metalRoundStart() {
    if (!_mlOn()) return;
    for (const L of [_psSquad(), _psFoes()]) for (const a of L) if (L.some(b => b !== a && b.evolved === "acceleratorbug" && !b._swallowedBy && _psAdj(a, b))) a._mlNearR = _cb.round;
}
// the hexes it may walk (js/passives.js passivesTiles): the round's FRIENDS NEARBY ARE FAST, and FAST LANE's in the two rounds after it was played
function metalTiles(u, n) {
    if (!u || !(n > 0)) return n;
    if (u._mlNearR === _cb.round) n += METAL_MOVES.near.more;
    if (u._mlFastR < _cb.round && _cb.round <= u._mlFastR + METAL_MOVES.lane.turns) n += METAL_MOVES.lane.more;
    return n;
}
function _mlForget(a) { a._mlNearR = a._mlFastR = a._mlRollR = undefined; a._mlRoll = 0; a._mlUsed = false; a._mlAfter = null; }
function metalTurn(at) { if (at === "end" && typeof _cb !== "undefined") for (const a of (_cb.squad || []).concat(_cb.foes || [])) if (a) _mlForget(a); }   // (js/cardshapes.js cardShapeStays: the battle over)

// ── AN ULTIMATE PLAYED (js/cardults.js cardUltFire); true when it went off (its meter spent) ──
function _mlPut(a, c) { _cb.slots.set(a, { x: c[0], y: c[1] }); a.x = c[0]; a.y = c[1]; if (Number.isFinite(a.visualX)) { a.visualX = a.x; a.visualY = a.y; } if (typeof techSecondStep === "function") techSecondStep(a, c); if (typeof passivesStep === "function") passivesStep(a, c); }   // (one of SNARE's wires under it: js/snare.js snareTick)
function metalUltFire(f, S) {
    if (!f || !S || !S.ok || !_mlOn() || !(f.ultimateCharge >= 100) || !metalUltIs(f)) return false;
    const k = METAL_MOVES.ult[f.evolved], C = METAL_MOVES[k], L = METAL_MOVES.life[k], hit = S.mask.filter(cardBattleStrikeOk), amt = (f.power || 10) * C.mult, x0 = f.x, y0 = f.y, at = hit.map(a => [a.x, a.y]); if (!hit.length) return false;
    if (k === "launch") {
        const P = _mlLaunch(f, cardBattleStrikeList()); if (!P.length) return false;
        f.ultimateCharge = 0; const go = [];
        for (const p of P) { go.push({ a: p.a, fx: p.a.x, fy: p.a.y, x: p.to[0], y: p.to[1], tx: p.e.x, ty: p.e.y }); _mlPut(p.a, p.to); }
        _mlFx({ type: "launchteam", by: f, x: f.x, y: f.y, go, color: METAL_MOVES.col.bright, radius: 1, life: L, maxLife: L });
        for (const p of P) { const t = typeof dmgFormType === "function" ? dmgFormType(p.a, "main") : null; if (_mlUp(p.e)) applyDamage(p.e, (p.a.power || 10) * C.mult, f, p.a.element || null, false, false, { which: "special", stat: p.a.role === "sniper" ? "sp" : "atk", type: t }); _mlLog(p.a, "LAUNCHED AT " + _cbLogName(p.e)); }
    } else {
        f.ultimateCharge = 0;
        if (k === "drop") {
            for (const a of hit) applyDamage(a, amt, f, f.element || "metal", false, false, DMG_HIT_SKYDROP);
            const taken = _tsTaken(f); if (typeof cardUltWalls === "function") for (const c of cardUltWalls()) taken.add(cardHexKey(c[0], c[1]));
            const to = S.hit.slice().sort((a, b) => Math.hypot(a[0] - S.tile[0], a[1] - S.tile[1]) - Math.hypot(b[0] - S.tile[0], b[1] - S.tile[1])).find(c => !taken.has(cardHexKey(c[0], c[1])));   // (no free hex there: it bounces back to its own)
            if (to) _mlPut(f, to);
            _mlFx({ type: "skydrop", by: f, fx: x0, fy: y0, x: f.x, y: f.y, cx: S.tile[0], cy: S.tile[1], hexes: S.hit.map(c => [c[0], c[1]]), hits: at, radius: 1.5, life: L, maxLife: L });
        } else {
            for (const a of hit) applyDamage(a, amt, f, f.element || "metal", false, false, DMG_HIT_BIGKNIFE);
            _mlFx({ type: "oneforall", by: f, fx: x0, fy: y0, x: f.x, y: f.y, hits: at, color: METAL_MOVES.col.bright, radius: 1, life: L, maxLife: L });
        }
    }
    if (typeof _ultSay === "function") _ultSay(f, FORM_ULTIMATES[f.evolved].name.toUpperCase(), METAL_MOVES.col.bright);
    return true;
}

// ── IN A FIGHT IN REAL TIME: plain stand-ins ──
function _mlAlt(f, k) { const st = f.stats || {}; return (f.role === "sniper" ? (st.specialAttack || 10) : (st.attack || 10)) * 0.5 * k; }
// the nearest enemy within r, and (wide) those within `wide` of the line to it
function _mlRt(f, r, wide, amt, hit, e) {
    if (!f || typeof _evoFoesSeen !== "function" || typeof applyDamage !== "function" || (typeof cardBattleActive === "function" && cardBattleActive())) return false;
    const seen = _evoFoesSeen(f.x, f.y, r), t = _evoNearest(f.x, f.y, seen); if (!t) return false;
    const L = Math.hypot(t.x - f.x, t.y - f.y) || 1, ux = (t.x - f.x) / L, uy = (t.y - f.y) / L;
    const on = seen.filter(a => { if (a === t || wide === Infinity) return true; const dx = a.x - f.x, dy = a.y - f.y; return wide > 0 && dx * ux + dy * uy >= 0 && Math.abs(dx * uy - dy * ux) <= wide; });
    f.dirX = ux; f.dirY = uy; f.state = "attack"; f.attackAnim = 0; const at = on.map(a => [a.x, a.y]); for (const a of on) applyDamage(a, amt, f, "metal", false, false, hit);
    _mlFx(Object.assign({ by: f, on: t, x: t.x, y: t.y, fx: f.x, fy: f.y, hits: at, radius: 1 }, e)); return true;
}
function _mlSig(f, wait) { f._sigAt = typeof frame !== "undefined" ? frame : 0; f._sigCd = wait; return true; }
function metalHookRt(f) { const L = METAL_MOVES.life.hook; return _mlRt(f, METAL_MOVES.hook.reach, 0, _mlAlt(f, 1), DMG_HIT_ALT, { type: "chainhook", life: L, maxLife: L }) && _mlSig(f, moveWindupFrames("chain_hook")); }
function metalLineRt(f) { const L = METAL_MOVES.life.line; return _mlRt(f, METAL_MOVES.line.len, 0.6, _mlAlt(f, 2 * METAL_MOVES.line.each), DMG_HIT_ALT, { type: "thereandback", life: L, maxLife: L }) && _mlSig(f, moveWindupFrames("there_and_back")); }
function metalLaneRt(f) {   // (friends within 3 tiles are quicker for a while: the pace the Manta Ray lends, js/abilities.js)
    if (!f || (typeof cardBattleActive === "function" && cardBattleActive()) || typeof followers === "undefined" || typeof _evoFoesSeen !== "function" || !_evoFoesSeen(f.x, f.y, 7).length) return false;
    const G = followers.filter(a => a !== f && _mlUp(a) && a.team === f.team && Math.hypot(a.x - f.x, a.y - f.y) <= METAL_MOVES.lane.long); if (!G.length) return false;
    for (const a of G) { a._voltMove = Math.max(a._voltMove || 1, 1.3); a._voltUntil = (typeof frame !== "undefined" ? frame : 0) + 240; }
    const L = METAL_MOVES.life.lane; _mlFx({ type: "fastlane", by: f, x: G[0].x, y: G[0].y, fx: f.x, fy: f.y, ux: f.dirX || 1, uy: f.dirY || 0, hexes: G.map(a => [a.x, a.y]), on: G, color: METAL_MOVES.col.fast, radius: METAL_MOVES.lane.long, life: L, maxLife: L }); return _mlSig(f, moveWindupFrames("fast_lane"));
}
// (LAUNCH THE TEAM's stand-in: nobody is moved in a fight in real time; every enemy near is hit, a streak to each from a friend near, or from itself)
function metalLaunchRt(f, amt, L) {
    const seen = typeof _evoFoesSeen === "function" ? _evoFoesSeen(f.x, f.y, 6) : [], G = typeof followers === "undefined" ? [] : followers.filter(a => a !== f && _mlUp(a) && a.team === f.team && Math.hypot(a.x - f.x, a.y - f.y) <= 6);
    const go = seen.map((e, i) => { const a = G[i % (G.length || 1)] || f; return { fx: a.x, fy: a.y, x: e.x, y: e.y, tx: e.x, ty: e.y }; });
    return _mlRt(f, 6, Infinity, amt, DMG_HIT_SKYDROP, { type: "launchteam", x: f.x, y: f.y, go, color: METAL_MOVES.col.bright, life: L, maxLife: L });
}
function metalUltRt(f) {
    if (!metalUltIs(f) || !(f.ultimateCharge >= 100)) return false;
    const k = METAL_MOVES.ult[f.evolved], L = METAL_MOVES.life[k], amt = (f.power || 10) * METAL_MOVES[k].mult;
    const ok = k === "drop" ? _mlRt(f, METAL_MOVES.drop.reach, 0, amt, DMG_HIT_SKYDROP, { type: "skydrop", still: true, life: L, maxLife: L }) : k === "launch" ? metalLaunchRt(f, amt, L) : _mlRt(f, 6, Infinity, amt, DMG_HIT_BIGKNIFE, { type: "oneforall", x: f.x, y: f.y, life: L, maxLife: L });
    if (ok) { f.ultimateCharge = 0; if (typeof _ultSay === "function") _ultSay(f, FORM_ULTIMATES[f.evolved].name.toUpperCase(), METAL_MOVES.col.bright); }
    return ok;
}

// ── THE WORDS: the cards' faces (js/cardshapes.js CARD_SAYS, js/cardults.js CARD_ULT_SAYS) and INFO (js/unitinfo.js) ──
function _mlPc(k) { return Math.round(k * 100) + "%"; }
CARD_SAYS.chain_hook = () => _csKw("PULL") + " an enemy to its side, " + _csN(_mlPc(_mlShare())) + " of its basic hit. On its spikes: " + _csN(_mlPc(_mlShare() + METAL_MOVES.hook.spikes)) + ".";
CARD_SAYS.there_and_back = () => "Out and back: hits each enemy twice, " + _csN(_mlPc(METAL_MOVES.line.each)) + " of its basic hit each time.";
CARD_SAYS.fast_lane = () => "<<For " + _csN(METAL_MOVES.lane.turns + " turns") + ":>> friends in its lane move " + _csN("+" + METAL_MOVES.lane.more + " hexes") + ". No damage.";
CARD_ULT_SAYS.deadweight = () => "A hex and 6 round it · It crashes down there and hits every enemy in it.";
CARD_ULT_SAYS.silverhood = () => "Every enemy · One big knife each.";
CARD_ULT_SAYS.acceleratorbug = () => "Each friend · Shot at the enemy nearest it, and hits as it lands.";
function metalMoveTarget(kind) { const L = METAL_MOVES.lane; return kind === "hook" ? "An enemy in " + METAL_MOVES.hook.reach + " hexes" : kind === "lane" ? "A lane, " + L.wide + " by " + L.long + " hexes" : ""; }
function metalMoveRows(id) {
    const C = METAL_MOVES, wind = ["WIND-UP", typeof _uiSec === "function" && metalMoveIs(id) ? _uiSec(moveWindupFrames(id)) : "2.5 s"];
    if (id === "chain_hook") return [["IN A CARD BATTLE", "one enemy within " + C.hook.reach + " hexes is dragged to its side: " + _mlPc(_mlShare()) + " of its basic hit, and " + _mlPc(C.hook.spikes) + " more on its spikes if it ends up next to it"], ["EFFECT", "It throws its chain, hooks an enemy and drags it in"], wind];
    if (id === "there_and_back") return [["IN A CARD BATTLE", "every enemy in a line " + C.line.len + " hexes long takes " + _mlPc(C.line.each) + " of its basic hit, and the same again as the knives come back"], ["EFFECT", "Its knives fly through everyone in a line and back"], wind];
    if (id === "fast_lane") return [["IN A CARD BATTLE", "friends in a lane " + C.lane.wide + " hexes wide and " + C.lane.long + " long, in front of it, walk " + C.lane.more + " hexes farther in their next " + C.lane.turns + " turns; no damage, and enemies feel nothing"], ["EFFECT", "It opens a fast lane for its friends"], wind];
    return [];
}
function metalUltRows(a) {
    if (!metalUltIs(a)) return null; const k = METAL_MOVES.ult[a.evolved], C = METAL_MOVES[k], cost = typeof ENERGY_COSTS !== "undefined" && ENERGY_COSTS[a.evolved] ? ENERGY_COSTS[a.evolved][1] : null;
    return [["WHERE", k === "drop" ? "a hex you pick within " + C.reach + " hexes, and the 6 round it" : k === "everyone" ? "every enemy of the battle" : "each friend, at the enemy nearest it"], ["DAMAGE", "×" + C.mult + (k === "launch" ? " each friend's own power, in its own element" : " its power to each enemy")],
        ["EFFECT", k === "drop" ? "it ends up where it lands" : k === "everyone" ? "more to an enemy that is BLEEDING" : "each friend lands next to its enemy; with no friend standing it cannot be played"]].concat(cost !== null ? [["ENERGY", cost + " in a card battle"]] : []);
}
function metalAbilityInfo(a) {
    const id = a && a.evolved, C = METAL_MOVES;
    if (id === "deadweight") return { h: "ABILITY · BUILDS UP SPEED", note: "In a card battle: the farther it rolls in a turn, the harder its next attack.", rows: [["EACH HEX", "+" + _mlPc(C.speed.each) + " damage, +" + _mlPc(C.speed.most) + " at most"], ["COUNTS", "hexes it rolls itself, not a push or a pull; kept until it attacks"]] };
    if (id === "silverhood") return { h: "ABILITY · OPENS WOUNDS", note: "Its knives do more damage to an enemy that is BLEEDING.", rows: [["DAMAGE", "+" + _mlPc(C.wound - 1) + " on every hit of its own"]] };
    if (id === "acceleratorbug") return { h: "ABILITY · FRIENDS NEARBY ARE FAST", note: "In a card battle: a friend that starts its turn next to it can walk farther that turn.", rows: [["FARTHER", "+" + C.near.more + " hex"]] };
    return null;
}
