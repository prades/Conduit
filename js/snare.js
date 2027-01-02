// ─────────────────────────────────────────────────────────
//  SNARE, THE TRAPPER, AND THE UNDERGROUND LEAGUE'S OPENING NIGHT (docs/FACILITY-CIRCUIT.md §0.L)
// ─────────────────────────────────────────────────────────
// ASKED (the owner, 2026-12-29 and 2027-01-01, by interview): "Opening night: SNARE"; "I'm thinking battle bots"; "SNARE: a wire winch"; "SNARE: three hidden at the start"; "SNARE's wire: hook and yank"; "SNARE's wires: push him on
// them"; "SNARE: circles the ring"; "SNARE: toward him"; "SNARE: cards you know"; "SNARE: level 8"; "SNARE: they walk around"; "SNARE's wire: a small hit"; "SNARE's wires: DUST FEELER feels them"; "SNARE: wires move,
// deck grows"; "SNARE: rematches only" (the cards bet); "SNARE's wires: one at a time"; "SNARE's fight: full beach"; "SNARE: in the clinic"; "SNARE's beach: sunset"; "a few things"; "SNARE: tell Side Quest".
//   THE WIRES     three, under the sand from before the fight, on hexes nobody starts on and nobody is shown. The first creature of EITHER side to step on one (a walk, a push, a pull, a swap) is hooked: pulled one hex
//                 toward wherever SNARE is on the edge at that moment, a small hit, then held through its next turn (ROOTED: no MOVE, it can still attack). One that cannot be pulled is held where it stands. A
//                 sprung wire is seen by everyone and does nothing more. One on the hook trips no other. His own three know where the wires are and never walk onto one: only a push or a pull puts them on one.
//   DUST FEELER   of yours, near one: its feelers point at it, and the hex is marked for you from then on.
//   HE CIRCLES    the field the whole fight, spooling wire, saying nothing and looking at nobody.
//   THE SAND      two palms and two rocks on hexes of the field: nobody walks onto them, nothing is pushed through them, no attack passes them. They do not break.
//   THE BET       in a rematch only: one of your cards against one of his, each drawn at random from that side's dearest (js/cardmarket.js), shown before you say yes; the winner keeps both.
//   HIS EGG       DEADWEIGHT's, for your first win; owed until SIR SALVAGE is beaten (METAL is his to give first).
// How he is started: Side Quest, by the ring (js/league.js leagueTalk). His body view3d/snarebot.js, his beach view3d/beachstage.js, his cards js/circuitcards.js. EVERY NUMBER AND WORD HERE THE AGENT'S, PROVISIONAL.
const SNARE = {
    id: "snare", wires: 3,
    apart: 2,                       // hexes between two wires, at the least
    band: 2.1, wide: 2.3,           // hexes from the field's middle a wire may lie at, along the battle's line and across it: where both sides come through (measured by battles played out, tools/card-sim.js's way: 0.7 of yours hooked a battle at 2.6 and any width, 1.0 here)
    hurt: 0.08,                     // the yank's hit, a share of the hooked one's full health; it never takes the last point
    lap: 4200,                      // frames he takes to go once round the field (70 s)
    ring: 5.55,                     // tiles from the field's middle he circles at
    feel: 2,                        // hexes DUST FEELER feels a wire within
    taut: 46,                       // frames the wire is seen pulled tight as it springs
    bet: { top: 6 },                // the stake is drawn from this many of a side's dearest cards
    // the palms and rocks: [hexes along the battle's line, hexes across it, away from the camera] from the middle. BOTH PALMS ON THE FAR SIDE, by the water, one on each side's half (the owner, 2027-01-01, of the one that stood on
    // the near side, over the creatures: "Move this tree and that looks really good"); each rock has its mirror image, so neither side has the better ground
    sand: [["palm", -2.5, 2.6], ["palm", 1.2, 3], ["rock", -0.9, 1.35], ["rock", 0.9, -1.35]],
    col: "#e7b45a",
};
const _sn = { on: false, wires: [], sand: [], hooks: [], fx: [], ang: 0, a0: 0, dir: 1, f0: 0, offAt: 0, said: false, bet: null, night: null };
function _snF() { return typeof frame !== "undefined" ? frame : 0; }
function snareOn() { return _sn.on && typeof _cb !== "undefined" && _cb.phase !== "off"; }   // (his battle is on)
function snareFight() { return typeof _ci !== "undefined" && !!_ci.active && !!_ci.active.r && _ci.active.r.id === SNARE.id; }   // (his challenge is under way, his forms out or coming)
function snareRobot() { return typeof circuitRobots === "function" ? circuitRobots().find(r => r.id === SNARE.id) || null : null; }
function snareBeach() { return snareFight(); }   // (js/battlestage.js battleStageLook: his fight is on the beach)
function _snKey(h) { return cardHexKey(h[0], h[1]); }
function _snIs(a) { return !!a && a.circuitRobot === SNARE.id; }   // (one of his three)

// ── THE FIGHT IS LAID OUT (js/cardbattle.js _cbBegin, everyone on their starting hexes) ──
function snareBegin() {
    snareEnd(); if (!snareFight() || typeof battleStageHexes !== "function" || !battleStageHexes() || !_cb.lay || !_cb.slots) return false;
    const H = battleStageHexes(), L = _cb.lay, c = H.centre, px = -L.uy, py = L.ux, start = new Set([..._cb.slots].map(([, s]) => cardHexKey(s.x, s.y)));
    const cells = H.cells, near = (x, y, no) => { let b = null, bd = Infinity; for (const h of cells) { if (no(h)) continue; const d = Math.hypot(h[0] - x, h[1] - y); if (d < bd) { bd = d; b = h; } } return b; };
    _sn.on = true; _sn.f0 = _snF(); _sn.offAt = 0; _sn.said = false; _sn.wires = []; _sn.sand = []; _sn.hooks = []; _sn.fx = [];
    const away = typeof _cbCamDir === "function" ? _cbCamDir(L) + Math.PI : 0, far = px * Math.cos(away) + py * Math.sin(away) < 0 ? -1 : 1;   // (the way the camera looks: js/battlestage.js `_bs.away`)
    for (const [k, al, a1] of SNARE.sand) { const ac = a1 * far, h = near(c[0] + L.ux * al + px * ac, c[1] + L.uy * al + py * ac, q => start.has(_snKey(q)) || _sn.sand.some(s => _snKey(s.hex) === _snKey(q) || Math.hypot(s.hex[0] - q[0], s.hex[1] - q[1]) < 1.05)); if (h) _sn.sand.push({ k, hex: [h[0], h[1]] }); }
    if (typeof _tsZone === "function" && _sn.sand.length) _tsZone("wall", _sn.sand.map(s => s.hex), null, Infinity, { solid: true, hp: new Map() });   // (as a wall is: js/techsecond.js; never struck down, never drawn as ice)
    const taken = new Set(_sn.sand.map(s => _snKey(s.hex))), pool = cells.filter(h => !start.has(_snKey(h)) && !taken.has(_snKey(h)) && Math.abs((h[0] - c[0]) * L.ux + (h[1] - c[1]) * L.uy) <= SNARE.band && Math.abs((h[0] - c[0]) * px + (h[1] - c[1]) * py) <= SNARE.wide);
    while (_sn.wires.length < SNARE.wires && pool.length) { const h = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; if (_sn.wires.some(w => Math.hypot(w.hex[0] - h[0], w.hex[1] - h[1]) < SNARE.apart - 0.05)) continue; _sn.wires.push({ hex: [h[0], h[1]], sprung: null, felt: false }); }
    const r = snareRobot(); _sn.a0 = r ? Math.atan2(r.y - c[1], r.x - c[0]) : Math.atan2(L.uy, L.ux); _sn.dir = _sn.a0 === _sn.a0 ? 1 : 1;
    return true;
}
function snareEnd() { const was = _sn.on; if (was && typeof _ts !== "undefined") _ts.zones = _ts.zones.filter(Z => !Z.solid); for (const [u] of _sn.hooks.map(q => [q.u])) if (u) u._snSkip = false; if (was && typeof followers !== "undefined") for (const f of followers) if (f) f._snFeel = null; _sn.on = false; _sn.wires = []; _sn.sand = []; _sn.hooks = []; _sn.fx = []; return was; }

// ── A WIRE ──
function _snWire(k) { return _sn.wires.find(w => !w.sprung && _snKey(w.hex) === k) || null; }
function snareWireAt(x, y) { return _sn.on ? _snWire(cardHexKey(x, y)) : null; }
// the hexes none of his three walks onto (js/cardbattle.js _cbGrid, a walk's: a push's or a pull's asks nobody)
function snareAvoid(u) { return _sn.on && _snIs(u) ? _sn.wires.filter(w => !w.sprung).map(w => w.hex) : []; }
// a creature enters a hex (js/cardbattle.js _cbWalkTick, _cbPushes; js/metalmoves.js _mlPut): true when it is hooked there, and goes no further
function snareStep(u, c) {
    if (!_sn.on || !u || u.dead || !c || u._snHook || u._tsRoot || !_cb.slots || !_cb.slots.has(u)) return false;
    const w = _snWire(cardHexKey(c[0], c[1])); if (!w) return false;
    const T = _cb.turn; w.sprung = { at: _snF(), u }; u._snHook = true; u._snSkip = !!T && (T.f === u || T.a === u) && (T.who === "act" || T.who === "foe");   // (hooked in its own turn: that turn's end does not let it go, its next one's does)
    _sn.hooks.push({ u, w, t: _snF(), step: 0 }); _sn.fx.push({ w, u, t0: _snF() });
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: c[0], y: c[1], text: "A WIRE!", color: SNARE.col, size: 16, life: 70, vy: -0.03 });
    if (typeof shake !== "undefined") shake = Math.max(shake || 0, 7); if (typeof sfx === "function") sfx("snap");
    return true;
}
// THE YANK, a frame after: a pull of one hex toward him as he stands (refused as any pull is: a GOLEM's weight, ANCHORED, a block, a hex taken), then the hit, then held
function _snYank(q) {
    const u = q.u, r = snareRobot(), at = r ? [r.x, r.y] : [u.x + 1, u.y]; q.step = 1; q.t = _snF(); q.from = { x: _cb.slots.get(u).x, y: _cb.slots.get(u).y };
    const firm = u._cbBlock || (typeof passivesPushRefuse === "function" && passivesPushRefuse(u, false)) || (typeof diceKitStand === "function" && diceKitStand(u)) || (typeof gearFirm === "function" && gearFirm(u)) || (typeof equipSubclassOf === "function" && equipSubclassOf(u) === "golem"); if (firm) return;
    // the free hex beside it nearest him
    const s = q.from, G = _cbGrid(u, true); let best = null, bd = Math.hypot(at[0] - s.x, at[1] - s.y); if (!G) return;
    for (const c of cardHexNb(s.x, s.y)) { const d = Math.hypot(c[0] - at[0], c[1] - at[1]); if (d < bd - 1e-6) { bd = d; best = c; } }
    if (best && G.open(s.x, s.y, best[0], best[1])) (_cb.pushQ || (_cb.pushQ = [])).push({ rep: null, job: null, t: u, dx: 0, dy: 0, less: 0, own: false, n: 1, to: cardHex(best[0], best[1]), k: 0, by: null, snare: true });   // (straight onto the squares' pushes: nobody's card did it, so no Instinct and no job for anyone)
}
function _snHold(q) {
    const u = q.u, s = _cb.slots.get(u), moved = !!s && !!q.from && cardHexKey(s.x, s.y) !== cardHexKey(q.from.x, q.from.y); q.step = 2; if (!u || u.dead || !(u.health > 0)) return;
    const n = Math.min(Math.max(0, u.health - 1), Math.max(1, Math.round(u.maxHealth * SNARE.hurt))); if (n > 0) { u.health -= n; u.hitFlash = 8; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: u.x, y: u.y, text: "-" + n, color: "#ffd9a0", size: 15, life: 60, vy: -0.04 }); }
    u._tsRoot = true; if (typeof _ts !== "undefined") _ts.rooted.add(u); if (typeof _tsWord === "function") _tsWord(u, "HOOKED", SNARE.col);
    if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(u) + " \u00b7 HITS A WIRE" + (moved ? " \u00b7 YANKED TOWARD SNARE" : "") + " \u00b7 ROOTED", _snIs(u) ? "you" : "foe");
    if (typeof _cbRefresh === "function") _cbRefresh();
}
// ROOTED is let go at the end of its next turn (js/techsecond.js techSecondUnroot asks): true, keep it, for the turn it was hooked in
function snareKeeps(a) { if (a && a._snSkip) { a._snSkip = false; return true; } if (a && a._snHook) a._snHook = false; return false; }
// SIDE QUEST, at the first wire sprung
function _snSay() { if (_sn.said) return; _sn.said = true; if (typeof leagueNightSay === "function") leagueNightSay("wire"); }

// ── EACH FRAME OF HIS BATTLE (js/cardbattle.js cardBattleTick) ──
function snareTick() {
    if (!_sn.on) return; if (typeof _cb === "undefined" || _cb.phase === "off") { snareEnd(); return; }
    snareCircle();
    for (const [u, s] of _cb.slots) if (u && !u.dead && u !== (typeof player !== "undefined" ? player : null) && !_cb.out.has(u)) snareStep(u, [s.x, s.y]);   // (set down on one without a step: a swap, a leap, a throw)
    for (const q of _sn.hooks) { if (q.step === 2) continue; const u = q.u; if (!u || u.dead) { q.step = 2; continue; }
        if (q.step === 0) { const T = _cb.turn, walking = !!T && !!T.walk && !T.arrived && (T.f === u || T.a === u); if (!walking && _snF() > q.t) { _snYank(q); _snSay(); } }
        else if (_snF() - q.t >= 2) _snHold(q); }
    _sn.hooks = _sn.hooks.filter(q => q.step < 2); _sn.fx = _sn.fx.filter(e => _snF() - e.t0 < SNARE.taut * 6);
    snareFeel();
    if (!_sn.offAt && ((_cb.foes || []).every(f => !f || f.dead || !(f.health > 0)) || !_cbSquad().length)) _sn.offAt = _snF();   // (one side is down: the beach goes)
}
function snareCircle() {
    const r = snareRobot(), H = typeof battleStageHexes === "function" ? battleStageHexes() : null; if (!r || !H || typeof battleStageOn !== "function" || !battleStageOn() || !r._stageBack) return;
    if (_sn.at0 !== _sn.f0) { _sn.at0 = _sn.f0; _sn.a0 = Math.atan2(r.y - H.centre[1], r.x - H.centre[0]); _sn.c0 = _snF(); }
    const a = _sn.a0 + (_snF() - _sn.c0) / SNARE.lap * Math.PI * 2, c = H.centre, k = Math.min(1, (_snF() - _sn.c0) / 90), R0 = Math.hypot(r._stageBack.sx - c[0], r._stageBack.sy - c[1]) || SNARE.ring, R = R0 + (SNARE.ring - R0) * k;
    _sn.ang = a; r.x = c[0] + Math.cos(a) * R; r.y = c[1] + Math.sin(a) * R; r.dir = a + Math.PI / 2; r.goal = { x: r.x, y: r.y, dir: r.dir }; if ("visualX" in r) { r.visualX = r.x; r.visualY = r.y; }
}
// DUST FEELER OF YOURS: a wire within SNARE.feel hexes of it is felt, and known to you from then on
function snareFeel() {
    const sq = typeof _cbSquad === "function" ? _cbSquad() : []; for (const f of sq) { if (!f || f.evolved !== "dustfeeler" || f.dead || !(f.health > 0) || _cb.out.has(f)) continue; const s = _cb.slots.get(f); if (!s) continue;
        let n = null, nd = SNARE.feel + 0.05; for (const w of _sn.wires) { if (w.sprung) continue; const d = Math.hypot(w.hex[0] - s.x, w.hex[1] - s.y); if (d > SNARE.feel + 0.05) continue; if (!w.felt) { w.felt = true; if (typeof _tsWord === "function") _tsWord(f, "IT FEELS A WIRE", SNARE.col); if (typeof _cbLogAdd === "function") _cbLogAdd(_cbLogName(f) + " \u00b7 FEELS A WIRE UNDER THE SAND", "you"); } if (d <= nd) { nd = d; n = w; } }
        f._snFeel = n ? n.hex : null; }   // (it turns to it, its feelers leaning forward: js/cardbattle.js)
}

// ── WHAT HIS THREE ARE AFTER (js/circuitcards.js): a wire on the way of a pull or a push ──
// would `t`, drawn `n` hexes toward (x, y), cross a wire that is still set? how many hexes along, or 0
function snarePull(t, x, y, n) {
    if (!_sn.on || !t || t._tsRoot || t._cbBlock || !_cb.slots.has(t)) return 0; const s = _cb.slots.get(t), G = _cbGrid(t, true); if (!G) return 0; let c = [s.x, s.y];
    if (typeof equipSubclassOf === "function" && equipSubclassOf(t) === "golem") n--;
    for (let k = 1; k <= n; k++) { let b = null, bd = Math.hypot(c[0] - x, c[1] - y); for (const h of cardHexNb(c[0], c[1])) { const d = Math.hypot(h[0] - x, h[1] - y); if (d < bd - 1e-9) { bd = d; b = h; } } if (!b || !G.open(c[0], c[1], b[0], b[1])) return 0; c = b; if (_snWire(_snKey(c))) return k; }
    return 0;
}
function snareDrag(a, t) {   // how far one of his three could drag `t` onto a wire with its second attack: CHAIN HOOK, TONGUE GRAB
    if (!_sn.on || !a || !t || !_snIs(a)) return 0; const R = a.evolved === "deadweight" ? METAL_MOVES.hook.reach : a.evolved === "amberlash" ? ROCK_MOVES.grab.reach : 0; if (!R) return 0;
    const s = _cb.slots.get(a); return s && _cbHexDist(a, t) <= R ? snarePull(t, s.x, s.y, R) : 0;
}

// ── THE FLOOR'S MARKS (js/techsecond.js techSecondDraw's hexes, drawn with them): a wire DUST FEELER has felt, and a sprung one ──
function snareMarks() { return _sn.on ? _sn.wires.filter(w => w.sprung || w.felt).map(w => ({ hex: w.hex, sprung: !!w.sprung })) : []; }
function snareDraw(V) {
    const M = snareMarks(); if (!M.length || !V || typeof ctx === "undefined") return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const m of M) { const [x, y] = m.hex, L = typeof cardBattleLift === "function" ? cardBattleLift(x, y) : 0, P = cardHexCorners(x, y, 0.1); ctx.beginPath(); P.forEach((p, i) => { const q = V.screenNow(p[0], p[1], L); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
        ctx.strokeStyle = m.sprung ? "#4a3b2a" : "#ff5a3c"; ctx.lineWidth = m.sprung ? 1.5 : 2.5; ctx.globalAlpha = m.sprung ? 0.55 : 0.75 + 0.25 * Math.sin(_snF() * 0.12); if (ctx.setLineDash) ctx.setLineDash(m.sprung ? [3, 5] : [7, 5]); ctx.stroke(); }
    if (ctx.setLineDash) ctx.setLineDash([]); ctx.restore();
}
// WHAT THE 3D VIEW DRAWS (view3d/gamemap.js `snare`): the palms and rocks, the sprung wires, and the ones pulled tight now
// THE HOLOGRAM'S STRENGTH, 0 (the cave) to 1 (the beach), for the picture (view3d/beachstage.js): the dark cave first, then the beach comes on; now and then it drops to the cave for a blink; as the last creature
// of a side goes down it goes off. (The owner, 2027-01-01: "the whole cave", "a flicker to the cave now and then", "back to the cave when the fight ends".) Frames: the agent's, PROVISIONAL
const SNARE_HOLO = { wait: 50, on: 55, every: 1500, blink: 26, off: 34 };
function snareHolo() {
    if (!_sn.on) return 0; const Z = SNARE_HOLO, t = _snF() - _sn.f0;
    if (_sn.offAt) return Math.max(0, 1 - (_snF() - _sn.offAt) / Z.off); if (t < Z.wait) return 0; if (t < Z.wait + Z.on) return (t - Z.wait) / Z.on;
    const u = (t - Z.wait - Z.on) % Z.every, n = Math.floor((t - Z.wait - Z.on) / Z.every); return n > 0 && u < Z.blink ? 1 - Math.sin(Math.PI * u / Z.blink) : 1;
}
// WHAT THE 3D VIEW DRAWS OF HIM (view3d/gamemap.js): on: his battle; ribbons: his mullet's; dark: the lights are to be down (they are told he is coming, or his fight is on and the beach is not); holo: the beach
const _snV = { on: false, f0: 0, sand: null, wires: null, fx: null, taut: 0, robot: null, ribbons: 0, dark: false, holo: 0, a0: 0, a: 0, at: [] };
function snareView() {
    const V = _snV, r = snareRobot(); V.on = _sn.on; V.f0 = _sn.f0; V.sand = _sn.sand; V.wires = _sn.wires; V.fx = _sn.fx; V.taut = SNARE.taut; V.robot = r; V.a0 = _sn.a0; V.a = _sn.ang; V.holo = snareHolo(); V.at.length = 0; if (_sn.on && _cb.slots) for (const [u, s] of _cb.slots) if (u && !u.dead) V.at.push([s.x, s.y]);   // (at: who stands where, for a palm to thin out in front of them)
    V.ribbons = r && !r.in && typeof leagueState === "function" ? snareRibbons() : 0; V.dark = !!_sn.night || (snareFight() && V.holo < 0.5); return V;
}

// ─────────────────────────────────────────────────────────
//  OPENING NIGHT, AND HIS REMATCHES: told to SIDE QUEST, by the ring (js/league.js leagueTalk)
// ─────────────────────────────────────────────────────────
// SIDE QUEST's words on the night are the drafts of 2026-12-29 (docs/FACILITY-CIRCUIT.md §0.L); what he says to ask you, and about the cards: the agent's. ALL PROVISIONAL.
const SNARE_LINES = {
    ask: ["Opening night. You, the ring, and SNARE. He's been practising. I think that's what he's doing.", "Say the word and I'll drop the lights."],
    askAgain: "Same odds, same wires, any time you like. Is that now?",
    rematch: "SNARE wants it back. House rules now: a card each, drawn from your dearest, and the winner keeps both. Yours is {Y}. His is {H}.",
    rematchFree: "SNARE wants it back. You've nothing worth betting, so this one's on the house.",
    night: ["Pipes and ledges, bolts and buckets! Welcome to the FIRST NIGHT of the UNDERGROUND LEAGUE!", "On that side, banned upstairs for rigging the floor, always second, never sorry: SNARE!", "And on this side, the one who unblocked the drains! Three to one, and I'm not saying which way."],
    nightNo: "And on this side, the one who said no to me! Three to one, and I'm not saying which way.",   // (you turned his offer down: you unblocked nothing)
    again: ["Pipes and ledges, bolts and buckets! He's back, he's annoyed, and he's moved the wires: SNARE!", "{Y} against {H}! Winner keeps both! Lights!"],
    againFree: ["Pipes and ledges, bolts and buckets! He's back, he's annoyed, and he's moved the wires: SNARE!", "No cards on it tonight. Just pride. Lights!"],
    wire: "That's a WIRE! That's a dirty trick! That's perfectly legal down here!",
    won: "It's OVER! And the first name on the board is YOURS!", wonAgain: "It's OVER! Second again! He's going to need more ribbons!",
    lost: "Down goes the plumber! Same odds, same wires, any time you like.", lostNo: "Down they go! Same odds, same wires, any time you like.", lostAgain: "And SNARE takes the card! He almost smiled. I almost saw it.",
    egg: "SNARE pays up! DEADWEIGHT's egg, fair and square. He counted it twice.", eggOwed: "He owes you an egg. DEADWEIGHT's. He says SIR SALVAGE has his METAL, so beat SIR SALVAGE and SNARE pays up.",
};
function snareLeague() { return typeof leagueHere === "function" && leagueHere() && (leagueState().doneAt > 0 || leagueState().openAt > 0); }   // (the league has its ring, and SNARE is at it)
function snareBeaten() { return leagueState().nightAt > 0; }
function snareRibbons() { const Q = leagueState(); return Math.max(0, (Q && Q.snWins) | 0); }   // (one more ribbon in his mullet for each time you beat him: view3d/snarebot.js)
// ── THE CARDS BET ── each side's stake: one at random of its SNARE.bet.top dearest tactic cards (a card of a deck of yours counts as any other)
function _snDearest(ids) { const v = id => typeof shopValue === "function" ? shopValue(deckKeyTactic(id)) : 0; return ids.filter(id => v(id) > 0).sort((a, b) => v(b) - v(a)).slice(0, SNARE.bet.top); }
function snareYours() { return typeof tacticIds !== "function" || (typeof equipDev !== "undefined" && equipDev === "all") ? [] : _snDearest(tacticIds().filter(id => tacticOwned(id) > 0 && !!tacticCardOf(id) && !(typeof tacticVault === "function" && tacticVault(id)))); }   // (never the cave's card, yours for good: js/vaultcards.js)
function snareHis() { const D = typeof circuitDeckOf === "function" ? circuitDeckOf(SNARE.id, circuitStageOf(SNARE.id)) : null; return D ? _snDearest([...new Set(D.tactics)].filter(id => tacticFound(id) && !!tacticCardOf(id))) : []; }   // (none of an element whose cards you have not found)
function snareStakes() { const a = snareYours(), b = snareHis(), p = L => L[Math.floor(Math.random() * L.length)]; return snareBeaten() && a.length && b.length ? { yours: p(a), his: p(b) } : null; }
function _snName(id) { const C = typeof tacticDef === "function" ? tacticDef(id) : null; return C ? C.name : String(id).toUpperCase(); }
// it leaves your collection, and any deck that needed that copy (as a card sold to NO REFUNDS: js/norefunds.js norefundsDecks)
function _snLose(id) {
    if (tacticOwned(id) < 1) return null; const out = typeof norefundsDecks === "function" ? norefundsDecks(id) : []; for (const d of out) for (let k = 0; k < d.n; k++) deckRemove(d.i, deckKeyTactic(id)); tacticAdd(id, -1); return out;
}
function snareSettle(won) {   // the bet paid, once
    const B = _sn.bet; _sn.bet = null; if (!B) return null; const r = snareRobot(), col = r ? r.col : SNARE.col;
    if (won) { tacticAdd(B.his, 1); if (!(typeof newCardWon === "function" && newCardWon(deckKeyTactic(B.his), 1, "YOU WON"))) _ciNotice("YOU KEEP " + _snName(B.yours) + " AND TAKE " + _snName(B.his), col, 136); return { won, id: B.his }; }
    const decks = _snLose(B.yours) || []; if (!(typeof resultsTook === "function" && resultsTook(r && r.def ? r.def.name : "SNARE", deckKeyTactic(B.yours), decks))) _ciNotice("SNARE TAKES YOUR " + _snName(B.yours) + (decks.length ? " \u00b7 OUT OF " + decks.map(d => d.name + (d.short ? " (TOO FEW CARDS NOW)" : "")).join(", ") : ""), col, 0); return { won, id: B.yours, decks };
}
// ── SIDE QUEST ASKS ── (js/league.js leagueTalk, once there is a ring)
function snareOffer() {
    const Q = leagueState(), L = SNARE_LINES, S = snareRobot(), U = S && typeof circuitLineup === "function" ? circuitLineup(S) : null, lv = U ? "LEVEL " + U.level : ""; let text, sub, B = null;
    if (!snareBeaten()) { text = (Q.snLost > 0 ? [L.askAgain] : (!Q.yesAt && Q.openAt ? [LEAGUE.lines.open] : []).concat(L.ask)); sub = "OPENING NIGHT \u00b7 SNARE, " + lv; }
    else { B = _sn.offer && snareOfferOk(_sn.offer) ? _sn.offer : snareStakes(); _sn.offer = B; text = B ? L.rematch.replace("{Y}", _snName(B.yours)).replace("{H}", _snName(B.his)) : L.rematchFree; sub = B ? _snName(B.yours) + " AGAINST " + _snName(B.his) : "SNARE, " + lv + " \u00b7 NO BET"; }   // (the same two cards till it is fought: asking again draws nothing new)
    return _lgSay(text, { key: "league:snare", hold: true, choices: [{ label: B ? "BET IT" : "I'M READY", sub, col: SNARE.col, fn: () => snareNight(B) }, { label: "NOT YET", sub: "SNARE WILL WAIT. HE LIKES WAITING", col: "#8aa0c8", fn: () => dialogueDismiss("league") }] });
}
function snareOfferOk(B) { return !!B && tacticOwned(B.yours) > 0 && snareHis().indexOf(B.his) >= 0; }
// ── THE NIGHT ── he announces you both, the lights go down, and SNARE's challenge begins (js/circuit.js circuitChallenge)
function snareNight(B) {
    const Q = leagueState(), L = SNARE_LINES, r = snareRobot(); if (!snareLeague() || !r || _lgBusy() || _sn.night) return false; dialogueDismiss("league");
    if (B && !snareOfferOk(B)) B = null; _sn.night = { f0: _snF(), bet: B || null }; const first = !snareBeaten(), on = s => B ? s.replace("{Y}", _snName(B.yours)).replace("{H}", _snName(B.his)) : s;
    _lgSay(first ? [L.night[0], L.night[1], Q.yesAt ? L.night[2] : L.nightNo] : (B ? L.again : L.againFree).map(on), { key: "league:night" }); return true;
}
function snareNightOn() { return _sn.night ? Math.min(1, (_snF() - _sn.night.f0) / 120) : 0; }   // (the lights going down, 0 to 1: view3d/gameview.js)
function snareNightTick() {   // (js/league.js leagueTick, each frame)
    const r = snareRobot(); if (r) r.in = !snareLeague(); const N = _sn.night; if (!N) { snareEggTick(); return; }
    if (!r || r.in || _lgBusy() || _lgAway(LEAGUE.rail[0], LEAGUE.rail[1]) > LEAGUE.leave + 4) { _sn.night = null; return; }   // (walked off: not tonight)
    const c = dialogueCurrent(); if (c && c.key === "league:night") return;
    _sn.night = null; _sn.bet = N.bet; _sn.offer = null; r.dir = Math.atan2(player.y - r.y, player.x - r.x); if (!circuitChallenge(SNARE.id, true)) _sn.bet = null;
}
// a line of SIDE QUEST's as it goes (the first wire on opening night; the end)
function leagueNightSay(k) {
    const Q = leagueState(), L = SNARE_LINES; if (k === "wire") return Q.nightAt ? null : _lgSay(L.wire, { key: "league:wire", group: "league:night", life: 240 });
    return L[k] ? dialogueSay("sidequest", L[k], { key: "league:" + k + ":" + _snF(), group: "league:night" }) : null;
}
// ── HOW IT ENDED ── (js/circuit.js circuitTick, after the robot's own line)
function snareWon(r) {
    if (!r || r.id !== SNARE.id) return false; const Q = leagueState(), first = !Q.nightAt; if (first) Q.nightAt = _lgNow(); Q.snWins = ((Q.snWins | 0) + 1); leagueNightSay(first ? "won" : "wonAgain"); snareSettle(true);
    if (first && !Q.egg) { Q.egg = "owed"; if (!snareMetal()) leagueNightSay("eggOwed"); } return true;
}
function snareLost(r) { if (!r || r.id !== SNARE.id) return false; const Q = leagueState(), bet = !!_sn.bet; Q.snLost = ((Q.snLost | 0) + 1); leagueNightSay(bet ? "lostAgain" : Q.yesAt ? "lost" : "lostNo"); snareSettle(false); _lgSave(); return true; }   // (a battle forfeited is lost, its bet with it)
// HIS EGG: DEADWEIGHT's, a METAL Brawler's, for the first win; owed while METAL is not yours yet (SIR SALVAGE gives it), and paid the next time you are down here with it
function snareMetal() { return typeof elementsHad !== "undefined" && elementsHad.has("metal"); }
function snareEggTick() {
    const Q = leagueState(); if (!Q || Q.egg !== "owed" || !snareMetal() || _lgBusy() || !_lgDown() || _snF() % 30 || dialogueCurrent()) return false;
    const e = typeof spawnFollowerAtCrystal === "function" ? spawnFollowerAtCrystal("metal", "brawler") : null; if (!e) return false; Q.egg = "paid";
    const h = typeof cardHexStand === "function" ? cardHexStand(player.x + 1, player.y, 1.2) : null; e.x = h ? h[0] : player.x + 1; e.y = h ? h[1] : player.y;
    if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: player.x, y: player.y + 0.6, text: "DEADWEIGHT'S EGG JOINS YOUR SQUAD!", color: SNARE.col, life: 150, vy: -0.03 });
    leagueNightSay("egg"); _lgSave(); return true;
}
