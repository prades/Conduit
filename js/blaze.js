// ─────────────────────────────────────────────────────────
//  BLAZE, YOUR RIVAL (docs/FACILITY-CIRCUIT.md §0, "BLAZE, the interview"; docs/QUEST-LINE.md 1.3 and 1.4)
// ─────────────────────────────────────────────────────────
// ASKED (the owner, 2027-01-02, by question box): an overheating gaming PC with a face of pixel fire; "How about 2 but lean into the dune buggy vibe", "Thats him make him be doing laps in the arena"; he burns rubber; he was the
// Crystal's favorite until you came, told only by an old poster; the Beginner tournament first, and no battle before it. His two scenes are approved word for word (2026-12-05), two lines changed (2027-01-02).
//   LAPS        round the floor of the arena's bowl, up on its lowest step and down off it again where a barrier and a flask are in his way, his tail out in the bends, dust behind him. Somebody in his lane: he brakes, gets madder, and after a while goes the other way round.
//   THE PACK    the first pack you win upstairs after the tutorial: before it opens he races in, wants one too, and the Crystal says he opens nothing today. That pack has ELEMENTAL SURGE in it (the owner, 2026-12-05: "The first
//               pack's shiny rare card"), so it is its maker's.
//   FORMATIONS  with three of the board's four beaten and three followers, he waits at THE BOARD: who stands where, the FORMATIONS page opens, and off he goes. A game saved past that point has this scene first, and then not the other.
//   HIS MATCH   the Beginner tournament's second, his deck, his card PEDAL DOWN and his reboot: js/tournament.js. Here: he drives into the middle for it and stands there till it is over. NOT BUILT: his rematches after it.
// His body and what he leaves on the floor: view3d/blazebot.js. Saved: questState("story").blazeAt and formAt. EVERY NUMBER HERE, and the words marked (the agent's), ARE PROVISIONAL.
const BLAZE = {
    bowl: "r_arena_bowl", inside: 0.85, out: 0.5,    // his lane: this far inside the court's edge; and, where something stands in the way, this far out on the lowest step
    hops: [0.72, 3.74], hop: [0.3, 0.3],     // where he takes the step (radians round the bowl: the flask, the barrier), half how long he stays up on it, how long he takes getting up and down
    speed: 0.1, gain: 0.0016, brake: 0.0065, // tiles a frame, how fast he gets there and how fast he stops
    dash: 0.17, turn: 0.15,                  // tiles a frame on his way to you and away; how fast he can turn then
    drift: 0.46,                             // how far his tail comes out in a bend (radians)
    look: [0.9, 1.5, 2.1], clear: 0.8,       // how far ahead he looks in his lane, how much room he wants there (tiles)
    fedUp: 200,                              // frames he waits for the lane before he goes the other way
    from: 15, stop: 2.4, room: 1.5, near: 4.2,   // he comes from this far off; how near you he stops; the room he leaves you as he drives by; how near the board you start his second scene (tiles)
    see: 34,                                 // tiles: further off than this he is not worked out
    markLife: 800, gap: 1500,                // frames a tyre mark lasts; frames between two things he says from his lane
    surge: "elem_surge", pack: "morewatt",
    board: [[-2.9, 2.0], [2.9, 2.0], [-3.6, 2.6], [0, 2.6]],   // where he waits at THE BOARD, from the middle of its foot
    poster: { x: 29.96, y: 25.5, src: "img/props/blaze-poster.png" },   // his old poster, THE CRYSTAL'S NUMBER ONE: on the Main Hallway's wall past the vending machine (tiles; the agent's spot). Nobody says a word about it
};
const BLAZE_WHO = { isRobot: true, id: "blaze", name: "BLAZE", col: "#ff6a2a", sub: "YOUR RIVAL" };
// who: "c" the Crystal, "b" Blaze; mad: how hot he burns from there on; do: what happens before the next line
const BLAZE_SCENES = {
    pack: [{ do: "in", who: "c", text: "A win. And winners get packs." },
        { do: "here", who: "b", text: "Hold up! Crystal! I've won FOUR matches today. Where's MY pack? Skip the rookie!", mad: 1 },
        { who: "c", text: "Interrupting my show? New rule, effective now: Blaze opens nothing today.", mad: 0.8 },
        { who: "b", text: "You can't just... ugh.", mad: 0.25 }, { who: "b", text: "Fine. Open your little pack.", mad: 0.35 },
        { do: "open", who: "b", text: "...Lucky.", mad: 0.3 },
        { who: "b", text: "Listen. Packs don't win brackets. Standing in the right place does. Don't say I never told you.", mad: 0.45 }],
    board: [{ who: "b", text: "Three followers. And you WON them, off robots. Respect.", mad: 0.4 },
        { who: "b", text: "But a squad's no good if it's standing all wrong. Who's in front? Who's at the back? That's your formation.", mad: 0.45 },
        { do: "form", who: "b", text: "Save the good ones. You get three. Pick one before every fight.", mad: 0.4 },
        { who: "b", text: "I'll see you in the bracket, and I won't go easy.", mad: 0.9 }],   // ("Now sign the board." went with the signing, the owner, 2027-01-02)
};
const BLAZE_LANE = ["Move it, rookie! I'm on a fast lap!", "You want to battle? Save it for the bracket."];   // (the agent's: you stand in his lane)
const _bz = { F: null, at: null, v: null, mode: "laps", a: 0, way: 1, speed: 0, slip: 0, wait: 0, spun: 0, pts: null, i: 0, head: 0, skid: 0, face: null, scene: null, owed: null, said: -1e9, lane: 0, markAt: 0, f: -1 };
function _bzF() { return typeof frame !== "undefined" ? frame : 0; }
function blazeReset() { Object.assign(_bz, { F: null, at: null, v: null, mode: "laps", speed: 0, slip: 0, wait: 0, spun: 0, pts: null, scene: null, owed: null, said: -1e9, lane: 0 }); }
function _bzPlace() {   // the bowl's middle and its court's reach, read off the map once a building: [x, y, r]
    if (_bz.F === _fp.F) return _bz.at; blazeReset(); _bz.F = _fp.F; const r = (_fp.F.ramps || []).find(q => q.id === BLAZE.bowl), B = r && r.zone && r.zone.bowl; _bz.at = B && B.round ? [B.cx, B.cy, B.r] : null; return _bz.at;
}
// he is about: the quest line on (so after the tutorial), the arena there
function blazeOn() { return typeof storyOn === "function" && storyOn() && !!_bzPlace(); }
function _bzKnown() { const Q = storyState(); return Q.blazeAt > 0 || Q.formAt > 0; }
function blazeView() {   // him for the 3D view (view3d/gameview.js), or null
    if (!blazeOn()) return null; if (!_bz.v) { _bz.v = { id: "blaze", x: 0, y: 0, dir: 0, mad: 0.45, walked: 0, spin: 0, steer: 0, lean: 0, dive: 0, marks: [], puffs: [], markLife: BLAZE.markLife }; _bz.a = 2.4; _bzOnLane(); }
    return _bz.v;
}
let _bzPost = null;
function blazePoster() { if (!blazeOn()) return null; return _bzPost || (_bzPost = { x: BLAZE.poster.x, y: BLAZE.poster.y, src: typeof imgSrc === "function" ? imgSrc(BLAZE.poster.src) : BLAZE.poster.src }); }
const _bzTurn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function _bzLane(a) { let u = 0; const [up, ease] = BLAZE.hop; for (const h of BLAZE.hops) { const d = Math.abs(_bzTurn(h, a)), k = Math.max(0, Math.min(1, (up + ease - d) / ease)); u = Math.max(u, k * k * (3 - 2 * k)); } return _bz.at[2] - BLAZE.inside + (BLAZE.inside + BLAZE.out) * u; }   // (how far out his lane is at this angle)
function _bzAt(a) { const r = _bzLane(a); return [_bz.at[0] + Math.cos(a) * r, _bz.at[1] + Math.sin(a) * r]; }
function _bzOnLane() { const V = _bz.v, p = _bzAt(_bz.a), q = _bzAt(_bz.a + _bz.way * 0.02); V.x = p[0]; V.y = p[1]; V.dir = Math.atan2(q[1] - p[1], q[0] - p[0]) + _bz.way * _bz.slip + _bz.spun; }

// ── WHAT HE LEAVES ON THE FLOOR ──
function _bzMarks(f, len) { const V = _bz.v, c = Math.cos(V.dir), s = Math.sin(V.dir); for (const k of [-1, 1]) V.marks.push({ x: V.x - c * 0.32 - s * 0.45 * k, y: V.y - s * 0.32 + c * 0.45 * k, dir: V.dir - _bz.slip * _bz.way, t: f, w: 0.19, l: len }); if (V.marks.length > 160) V.marks.splice(0, V.marks.length - 160); }
function _bzPuff(f, n, big) {
    const V = _bz.v, c = Math.cos(V.dir), s = Math.sin(V.dir), dust = _bz.at ? Math.hypot(V.x - _bz.at[0], V.y - _bz.at[1]) < 9.5 : false;
    for (let i = 0; i < n; i++) { const k = Math.random() < 0.5 ? -1 : 1, r = Math.random; V.puffs.push({ x: V.x - c * 0.5 - s * 0.45 * k + (r() - 0.5) * 0.2, y: V.y - s * 0.5 + c * 0.45 * k + (r() - 0.5) * 0.2, vx: -c * (0.3 + r() * 0.5) + (r() - 0.5) * 0.5, vy: -s * (0.3 + r() * 0.5) + (r() - 0.5) * 0.5, up: 0.25 + r() * 0.4, t: f, life: 34 + r() * 34, s: (big ? 0.3 : 0.2) * (0.6 + r() * 0.8), r: r() * 6.28, g: r(), dust }); }
    if (V.puffs.length > 90) V.puffs.splice(0, V.puffs.length - 90);
}
function _bzTidy(f) { const V = _bz.v; if (V.marks.length && (f - V.marks[0].t > BLAZE.markLife || f < V.marks[0].t)) V.marks.shift(); if (V.puffs.length && f % 8 === 0) V.puffs = V.puffs.filter(p => f >= p.t && f - p.t < p.life); }

// ── HIS LAPS ──
function _bzInLane() {   // somebody in front of him, in his lane: who, or null
    const R = _bz.at[2], L = (typeof followers !== "undefined" ? followers : []).concat(typeof circuitRobots === "function" ? circuitRobots().filter(r => !r.in) : []); for (const d of BLAZE.look) { const [x, y] = _bzAt(_bz.a + _bz.way * d / R);
        if (Math.hypot(player.x - x, player.y - y) < BLAZE.clear) return player; for (const q of L) if (q && !q.dead && Math.hypot(q.x - x, q.y - y) < BLAZE.clear) return q; } return null;
}
function _bzLaps(f) {
    const V = _bz.v, R = _bzLane(_bz.a), who = _bzInLane(), known = _bzKnown();
    if (_bz.spun !== 0) { _bz.spun -= Math.sign(_bz.spun) * Math.min(Math.abs(_bz.spun), 0.11); _bz.speed = 0; V.spin += 0.12; V.mad = Math.max(V.mad, 0.9); if (f % 3 === 0) { _bzPuff(f, 2, true); _bzMarks(f, 0.16); } _bzOnLane(); _bzEase(0, 0.1, 0); return; }   // (turning round on the spot, wheels spinning)
    const was = _bz.speed, bend = Math.sin(_bz.a * 2 - 3.0) > 0.35, want = who ? 0 : BLAZE.speed * (bend ? 0.86 : 1); _bz.speed = was > want ? Math.max(want, was - (who ? BLAZE.brake : 0.0008)) : Math.min(want, was + BLAZE.gain);
    const hard = who && was > 0.02; _bz.slip += ((who ? 0.1 : bend && _bz.speed > 0.06 ? BLAZE.drift : 0.06) - _bz.slip) * 0.055; _bz.a += _bz.way * _bz.speed / R; if (Math.abs(_bz.a) > 7) _bz.a -= Math.sign(_bz.a) * Math.PI * 2;
    V.walked += _bz.speed; V.spin += _bz.speed * (bend ? 0.7 : 0) + (who && !hard ? 0.05 : 0); _bzOnLane(); _bzEase(-_bz.way * (_bz.slip * 0.9 - 0.1), hard ? 0.1 : was < want ? -0.035 : 0, _bz.way * 0.07 * _bz.speed / BLAZE.speed);
    if ((hard || _bz.slip > 0.26) && _bz.speed > 0.02) { if (f - _bz.markAt >= 2) { _bz.markAt = f; _bzMarks(f, _bz.speed * 2 + 0.06); } if (f % 3 === 0) _bzPuff(f, 1, hard); } else if (_bz.speed > 0.05 && f % 9 === 0) _bzPuff(f, 1);
    if (!who) { _bz.wait = 0; V.mad += (0.45 - V.mad) * 0.006; return; }
    V.mad += (1 - V.mad) * 0.02; if (_bz.speed < 0.004) _bz.wait++; if (_bz.wait % 46 === 20) _bzPuff(f, 3, true);   // (revving)
    if (known && who === player && _bz.wait > 20 && f - _bz.said > BLAZE.gap && !_bzBusy() && !_stBusy() && !(typeof tourneyAt === "function" && tourneyAt())) { _bz.said = f; const met = typeof tourneyState === "function" && tourneyState().beat2 > 0; _bzSay(BLAZE_LANE[met ? 0 : _bz.lane++ % BLAZE_LANE.length]); }   // (not while the tournament is on; and once you have beaten him in it, no more about saving it for the bracket)
    if (_bz.wait > BLAZE.fedUp) { _bz.wait = 0; _bz.way = -_bz.way; _bz.slip = 0; _bz.spun = Math.PI * _bz.way; _bzOnLane(); }
}
function _bzEase(steer, dive, lean) { const V = _bz.v; V.steer += (Math.max(-0.5, Math.min(0.5, steer)) - V.steer) * 0.14; V.dive += (dive - V.dive) * 0.12; V.lean += (lean - V.lean) * 0.1; }

// ── ON HIS WAY SOMEWHERE ── along the floor's own path, cutting its corners; the last of it a skid, side on
function _bzRound(L) {   // a way that goes round you, not through you: a corner put in beside you where it passes too near
    const V = _bz.v, out = []; let a = [V.x, V.y]; for (const b of L) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, t = ((player.x - a[0]) * dx + (player.y - a[1]) * dy) / l, px = a[0] + dx * t / l, py = a[1] + dy * t / l, d = Math.hypot(player.x - px, player.y - py);
        if (t > 0.6 && t < l - 0.6 && d < BLAZE.room) { const nx = -dy / l, ny = dx / l, s = (px - player.x) * nx + (py - player.y) * ny >= 0 ? 1 : -1; for (const k of [s, -s]) { const q = [player.x + nx * k * (BLAZE.room + 0.5), player.y + ny * k * (BLAZE.room + 0.5)]; if (facilityFloorAt(q[0], q[1], _fp.F)) { out.push(q); break; } } } out.push(b); a = b; } return out;
}
function _bzGo(x, y, from, then) {
    const V = _bz.v; let L = typeof facilityPath === "function" ? facilityPath(V.x, V.y, x, y) : null; if (!L || !L.length) { V.x = x; V.y = y; L = [[x, y]]; } L = _bzRound(L);
    if (from > 0) {   // (he comes into sight `from` tiles off, on that way)
        let P = [[V.x, V.y]].concat(L), d = 0, i = P.length - 1; while (i > 0 && d < from) { d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); i--; } const over = d - from, a = P[i], b = P[i + 1]; if (b && over > 0) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; V.x = a[0] + (b[0] - a[0]) * over / l; V.y = a[1] + (b[1] - a[1]) * over / l; L = P.slice(i + 1); _bz.speed = BLAZE.dash; } }
    _bz.pts = L; _bz.i = 0; _bz.mode = "go"; _bz.then = then || null; _bz.skid = 0; _bz.slip = 0; _bz.spun = 0; _bz.head = from > 0 && L[0] ? Math.atan2(L[0][1] - V.y, L[0][0] - V.x) : V.dir; V.dir = _bz.head;
}
function _bzDrive(f) {
    const V = _bz.v, P = _bz.pts, last = P[P.length - 1]; let p = P[_bz.i]; while (_bz.i < P.length - 1 && Math.hypot(p[0] - V.x, p[1] - V.y) < 0.9) p = P[++_bz.i];
    const d = Math.hypot(p[0] - V.x, p[1] - V.y), end = p === last, off = _bzTurn(_bz.head, Math.atan2(p[1] - V.y, p[0] - V.x)), lane = _bz.then === "laps";
    if (end && !_bz.skid && d < (lane ? 0.5 : 2.3)) { if (lane) { _bzJoin(); return; } _bz.skid = Math.sin(off) >= 0 ? 1 : -1; }
    if (_bz.skid) {   // (the skid: he slides on straight at the spot while his tail comes round)
        _bz.head += off * 0.3; _bz.speed = Math.min(_bz.speed, Math.max(0, d * 0.075)); _bz.slip += (1.35 * _bz.skid - _bz.slip) * 0.09; if (f % 2 === 0) { _bzMarks(f, 0.2); _bzPuff(f, 2, true); }
        if (d < 0.1 || _bz.speed < 0.006) { V.dir = _bz.head + _bz.slip; _bz.slip = 0; _bz.speed = 0; _bz.mode = "stand"; _bz.pts = null; return; }
    } else { const t = BLAZE.turn * (0.4 + 0.6 * _bz.speed / BLAZE.dash); _bz.head += Math.max(-t, Math.min(t, off)); const want = BLAZE.dash * (lane ? 0.8 : 1) * Math.max(0.22, 1 - Math.abs(off) * 0.9); _bz.speed += Math.max(-0.01, Math.min(0.0045, want - _bz.speed)); _bz.slip += (Math.max(-0.6, Math.min(0.6, off)) - _bz.slip) * 0.14;
        if (Math.abs(_bz.slip) > 0.24 && f % 2 === 0) _bzMarks(f, _bz.speed * 2 + 0.06); if (f % 5 === 0) _bzPuff(f, 1); }
    V.x += Math.cos(_bz.head) * _bz.speed; V.y += Math.sin(_bz.head) * _bz.speed; V.walked += _bz.speed; V.spin += _bz.speed * 0.25; V.dir = _bz.head + _bz.slip; _bzEase(-off, _bz.skid ? 0.09 : -0.02, -_bz.slip * 0.12);
}
function _bzJoin() {   // into his lane from where he is, the way he is heading
    const [cx, cy] = _bz.at, V = _bz.v, a = Math.atan2(V.y - cy, V.x - cx); _bz.way = Math.sin(_bz.head - a) >= 0 ? 1 : -1; _bz.a = a; _bz.slip = 0; _bz.spun = 0; _bz.wait = 0; _bz.pts = null; _bz.mode = "laps"; _bzOnLane();
}
function _bzAway() { const [cx, cy] = _bz.at, V = _bz.v, p = _bzAt(Math.atan2(V.y - cy, V.x - cx)); _bzGo(p[0], p[1], 0, "laps"); _bzPuff(_bzF(), 6, true); }
function _bzStand(f) {   // stopped: his screen turns to you
    const V = _bz.v, to = _bz.face === null ? Math.atan2(player.y - V.y, player.x - V.x) : _bz.face, off = _bzTurn(V.dir, to), t = Math.max(-0.07, Math.min(0.07, off * 0.12)); V.dir += t; if (Math.abs(t) > 0.02 && f % 6 === 0) _bzPuff(f, 1); V.spin += Math.abs(t) * 0.4; _bzEase(-off * 0.6, 0, 0);
    if (V.mad > 0.7 && f % 50 === 7) _bzPuff(f, 2, true);
}
// a spot by you for him to stop on: room round it, a little behind you and to one side as you look at the screen, so that his face is to it and you are not in front of him
function _bzSpot() {
    const free = (x, y) => facilityFloorAt(x, y, _fp.F) && [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].every(q => facilityFloorAt(x + q[0], y + q[1], _fp.F)), R = (typeof circuitRobots === "function" ? circuitRobots() : []).filter(r => !r.in);
    const back = -Math.PI * 0.75 - (typeof VIEW3D !== "undefined" && VIEW3D.showing && Number.isFinite(VIEW3D.turn) ? VIEW3D.turn : 0);   // (away from the camera)
    for (const d of [BLAZE.stop, 3.1, 1.8]) for (const k of [1, -1, 1.3, -1.3, 0.7, -0.7, 1.7, -1.7, 2.2, -2.2, 0, 3.1]) { const a = back + k, x = player.x + Math.cos(a) * d, y = player.y + Math.sin(a) * d; if (free(x, y) && !R.some(r => Math.hypot(r.x - x, r.y - y) < 1.4)) return [x, y]; }
    return null;
}

// ── HIS SCENES ──
function _bzSay(text, o) { return typeof dialogueSay === "function" ? dialogueSay(BLAZE_WHO, text, Object.assign({ key: "blaze:" + text.slice(0, 24), group: "blaze" }, o || {})) : null; }
function _bzBusy() { const c = dialogueCurrent(); return _lgBusy() || (typeof boardOpen !== "undefined" && boardOpen) || (!!c && c.group !== "circuit:ask") || (typeof dialoguePaused === "function" && dialoguePaused()) || (typeof cardsPanelOpen !== "undefined" && cardsPanelOpen) || (typeof resultsOn === "function" && resultsOn()); }
function blazeScene() { return _bz.scene ? _bz.scene.id : null; }
// THE FIRST PACK (js/circuit.js circuitReward): is this win's pack the one he cuts in on
function blazePackDue() { if (!blazeOn() || _stDown()) return false; const Q = storyState(); return !Q.blazeAt && !Q.formAt && !_bz.scene; }
function blazePackOf(pack) { return blazePackDue() && typeof equipPackById === "function" && equipPackById(BLAZE.pack) || pack; }   // (its maker's: ELEMENTAL SURGE's)
function blazePackSeed(pack) {   // a deal of it with ELEMENTAL SURGE in, or undefined (any deal)
    if (typeof equipPackRoll !== "function") return undefined; const key = "tactic:" + BLAZE.surge, s0 = Math.floor(Math.random() * 1e9); for (let i = 0; i < 400; i++) { const L = equipPackRoll(s0 + i, pack); if (!L) return undefined; if (L.indexOf(key) >= 0) return s0 + i; } return undefined;
}
function blazePackHold(show) {   // what opens it: his scene first. `last`: that pack, whatever is opened in between
    if (!blazePackDue()) return show; const last = typeof equipPackLast !== "undefined" ? equipPackLast : null, open = () => { if (last) equipPackLast = last; return show(); };
    return () => { if (!blazePackDue()) return open(); blazeView(); _bz.scene = { id: "pack", i: -1, t: _bzF(), open, key: null }; return true; };
}
function blazeBoardDue() { if (!blazeOn()) return false; const Q = storyState(); return !Q.formAt && Q.seenAt > 0 && boardCount() >= 3 && typeof formationsInGame === "function" && formationsInGame() && _fmnSquad().length >= 3; }
function _bzEnd() { const S = _bz.scene; if (!S) return; _bz.scene = null; const Q = storyState(); if (S.id === "pack") Q.blazeAt = Q.blazeAt || _stNow(); else Q.formAt = Q.formAt || _stNow(); if (S.open) _bz.owed = S.open; _bz.face = null; _bz.said = _bzF(); _bzAway(); if (typeof facilitySaveWrite === "function") facilitySaveWrite(); }
function _bzScene(f) {
    const S = _bz.scene, L = BLAZE_SCENES[S.id]; if (S.i < 0 && S.did === undefined && _lgBusy()) { S.t = f; return; }   // (the battle is still closing)
    if (_lgBusy() || _stDown()) { dialogueDismiss("blaze"); _bzEnd(); return; }   // (a battle, a way down: he is gone, and your pack opens all the same)
    const c = dialogueCurrent(); if (S.key) { if (c && c.key === S.key) return; if (dialogueLines().some(l => l.key === S.key)) return; S.key = null; S.t = f; }
    if (S.hold) { if (typeof cardsPanelOpen !== "undefined" && cardsPanelOpen) { S.t = f; return; } S.hold = false; S.t = f; }
    const N = L[S.i + 1]; if (!N) { if (f - S.t > 20) _bzEnd(); return; }
    if (S.did !== S.i + 1) {   // what happens before the line
        if (N.do === "in") { if (_bzBusy() || f - S.t < 45) { if (_bzBusy()) S.t = f; return; } const p = _bzSpot(); if (p) _bzGo(p[0], p[1], BLAZE.from, null); else { _bz.mode = "stand"; } _bz.v.mad = 0.9; }
        if (N.do === "here" && _bz.mode === "go" && !_bz.skid && f - S.t < 420) return;
        if (N.do === "open") { const go = S.open; S.open = null; storyState().blazeAt = _stNow(); S.did = S.i + 1; if (go && go()) { S.hold = true; return; } }
        if (N.do === "form") { S.did = S.i + 1; storyState().formAt = _stNow(); _cdTab = "formations"; if (typeof cardsOpen === "function" && cardsOpen()) { S.hold = true; return; } }
        S.did = S.i + 1;
    }
    if (c || (typeof dialoguePaused === "function" && dialoguePaused())) return; if (f - S.t < 8 && S.i >= 0) return;
    S.i++; if (N.mad !== undefined) S.mad = N.mad; const o = { key: "blaze:" + S.id + S.i, group: "blaze" }; S.key = o.key; if (N.who === "c") dialogueSay("crystal", N.text, o); else _bzSay(N.text, o);
}

// ── EACH FRAME (js/facilitytutorial.js facilityTutorialTick) ──
function blazeTick() {
    if (typeof player === "undefined" || !player || !blazeOn()) return; const V = blazeView(), f = _bzF(); if (f === _bz.f) return; _bz.f = f;   // (a step once: a picture drawn again is the same picture)
    if (_bz.owed && !_bzBusy() && !_bz.scene) { const g = _bz.owed; _bz.owed = null; try { g(); } catch (e) { /* the cards are yours already */ } }
    if (_bz.scene) { _bzScene(f); if (_bz.scene && _bz.scene.mad !== undefined) V.mad += (_bz.scene.mad - V.mad) * 0.05; }
    const fight = !_bz.scene && typeof tourneyBlaze === "function" && tourneyBlaze(); if (fight && (_bz.mode === "laps" || (_bz.mode === "go" && _bz.then !== "tourney"))) { const s = tourneySpot(); _bzGo(s[0], s[1], 0, "tourney"); _bz.face = null; }   // (HIS MATCH in the Beginner tournament: off his laps, into the middle, and there he stays till it is over: js/tournament.js)
    const due = !_bz.scene && !fight && blazeBoardDue(), B = due && typeof boardView === "function" ? boardView() : null;
    if (due && B) {   // HE WAITS AT THE BOARD
        if (_bz.mode === "laps" || (_bz.mode === "go" && _bz.then === "laps")) { const s = BLAZE.board.map(q => [B.x + q[0], B.y + q[1]]).find(q => facilityFloorAt(q[0], q[1], _fp.F)); if (s) { _bzGo(s[0], s[1], Math.hypot(player.x - s[0], player.y - s[1]) > 16 ? 1 : 0, "board"); _bz.face = -Math.PI / 2; } }
        if (_bz.mode === "stand") { _bz.face = Math.hypot(player.x - V.x, player.y - V.y) < 6 ? null : -Math.PI / 2; if (!_bzBusy() && storyState().stamps >= boardCount() && Math.hypot(player.x - B.x, player.y - B.y) <= BLAZE.near) _bz.scene = { id: "board", i: -1, t: f, key: null }; }   // (staring at his own name till you come)
    } else if (!_bz.scene && !fight && _bz.mode === "stand") { _bz.face = null; _bzAway(); }
    if (typeof cardBattleActive === "function" && cardBattleActive()) return; if (Math.hypot(player.x - V.x, player.y - V.y) > BLAZE.see && _bz.mode === "laps") return;   // (nobody there to see him)
    if (_bz.mode === "laps") _bzLaps(f); else if (_bz.mode === "go") _bzDrive(f); else _bzStand(f); _bzTidy(f);
}
