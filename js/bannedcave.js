// ─────────────────────────────────────────────────────────
//  THE BANNED CAVE (docs/SECRET-ROOMS.md §4), the game's side: what the dark crystal says, and the text box it says it in. The cave itself: design/sewer-dungeon/trace.js banned_cave (its plan), view3d/bannedcave.js (its look)
// ─────────────────────────────────────────────────────────
// THE OWNER'S RULES (2027-01-02): "It talks in the text box. Crackled so you ok now it's possessed, and the crystal is a cluster crystal"; its voice "Static only"; no card stands in the cave ("They don't even need to be seen");
// after you take a card "Nothing, all goes dark"; GRAFT never mentions it.
// THE WAY IN ("You see it, nobody says"; "A: old scrap"): a heap of scrap against GRAFT's garden's north wall. Your squad's METAL creature stops and looks at it, as DUST FEELER does at what is buried, and a tap on the heap
// sends it: free, once, for good, each its own way: "DEADWEIGHT rolls through"; SILVERHOOD's "One clean cut" (nothing happens; it turns away; behind it the heap slides apart); "ACCELERATOR BUG snips", one by one.
// With no METAL creature in the squad nothing is said. THE CRYSTAL speaks as you come near (CAVE_LINES, the owner's pick); then the CARDS' normal page, three banned cards, one yours and the other two gone for this
// save; then "all goes dark", your own screen the last thing lit for one second ("Yes, mine goes last"), and it never speaks again.
// THE AGENT'S, PROVISIONAL: how the letters break up, the cracks in the pane, how near it all happens and how long it takes, where a creature stands for it, LATER (the page put off: near it again, or a tap on it, asks once more).
const BANNED_CAVE = { room: "sd_banned_cave", garden: "sd_nw_wing", portal: "portal_garden_cave", pic: "img/hud/voice-cluster.png", odd: "\u2592\u2591#%/\\|\u00a6\u2573=", beat: 7, torn: 34,
    cards: ["commercial_break", "skip_to_the_end", "plot_armor"],   // the three (js/vaultcards.js)
    heap: "sd_cave_scrap", crystal: "sd_cave_crystal", kinds: { deadweight: "roll", silverhood: "cut", acceleratorbug: "snip" },
    reach: 6, tap: 9, tapPx: 74, giveUp: 900,   // how near a METAL creature feels the heap, how near you must be to send it, how near the finger (tiles, tiles, px); frames it may take to walk there
    talk: 6.2, leave: 9,                        // how near the crystal it speaks, and how far you walk off to end it (tiles)
    only: 60, fade: 70 };
const CAVE_WHO = { isRobot: true, id: "darkcluster", name: "???", col: "#8f4dff", sub: " ", crack: true, cps: 0.5 };   // (cps: its letters come slowly, a quarter of the speed of anyone else's)
const CAVE_LINES = ["OH. YOU'RE... ON.", "WE WERE ON.", "THREE CARDS GOT LOCKED UP HERE TOO.", "TAKE ONE. STAY ON."];   // ("A: STAY ON", the owner's pick of the writer's three, 2027-01-02: docs/DARK-CRYSTAL-ARC.md)

function _caveF() { return typeof frame !== "undefined" ? frame : 0; }
const _caveHs = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453; return s - Math.floor(s); };
const _caveCalm = () => typeof _mzStill === "function" && _mzStill();   // (an iPad set to reduce motion: it stays broken, and holds still)
// how badly it breaks up now: 0.25 at rest, up to 1 in a fit (a few ticks every second or so)
function caveFit(f) { if (_caveCalm()) return 0.3; const k = Math.floor(f / 5); return _caveHs(Math.floor(f / 26), 3) > 0.78 && _caveHs(k, 9) > 0.3 ? 0.65 + 0.35 * _caveHs(k, 5) : 0.25; }
// A LINE COMES IN TORN (the owner, 2027-01-02, of a picture of one in a fit: "I like thus too"): as badly broken as in a fit while it is typed and BANNED_CAVE.torn frames after, then it pulls itself together
let _caveLn = null;
function _caveIn(t, full) { if (_caveCalm()) return 0; const f = _caveF(); if (!_caveLn || _caveLn.full !== full || f < _caveLn.f) _caveLn = { full, f }; if (t.length < full.length) _caveLn.f = f; const k = 1 - (f - _caveLn.f) / BANNED_CAVE.torn; return k > 0 ? 0.6 + 0.4 * _caveHs(Math.floor(f / 4), 41) : 0; }
// A LINE OF ITS WORDS (js/dialogue.js dialogueDraw): each letter on its own, a little off its line, two ghosts of it in red and violet; now and then one is a broken sign for a beat, and in a fit a band of the line slides sideways. Once typed it can always be read
function caveWords(t, full, x, y, maxW) {
    const f = _caveCalm() ? 0 : _caveF(), fit = Math.max(caveFit(f), _caveIn(t, full)), b = Math.floor(f / BANNED_CAVE.beat); let n = DIALOGUE.size + 3; const font = () => { ctx.font = "800 " + n.toFixed(1) + "px " + DLG_FACE; }; font();
    const gap = 1.4, wide = ctx.measureText(full).width + gap * full.length; if (wide > maxW && wide > 0) { n = Math.max(11, n * maxW / wide); font(); } else if (wide * 1.6 < maxW) { const m = n; n *= 1.5; y += (n - m) * 0.95; font(); }   // (a few words come big)
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; const L = []; let px = x;
    for (let i = 0; i < t.length; i++) { const c = t[i], w = ctx.measureText(c).width, h = _caveHs(i * 1.7 + full.length, b), odd = !_caveCalm() && c !== " " && c !== "." && h > 1 - 0.05 - fit * 0.09; L.push([odd ? BANNED_CAVE.odd[Math.floor(_caveHs(i, b + 4) * BANNED_CAVE.odd.length)] : c, px, y + (_caveHs(i, 2) - 0.5) * 2.6 + (_caveHs(i, b) - 0.5) * fit * 3, odd]); px += w + gap; }
    const put = (dx, col, a, edge) => { ctx.globalAlpha = a; ctx.fillStyle = col; for (const q of L) { if (edge) ctx.strokeText(q[0], q[1] + dx, q[2]); ctx.fillText(q[0], q[1] + dx, q[2]); } ctx.globalAlpha = 1; };
    const all = dx => { put(dx - 1.2 - fit * 2.6, "#ff2f45", 0.62); put(dx + 1.2 + fit * 2.6, "#7a4dff", 0.8); ctx.lineWidth = 2.4; ctx.strokeStyle = "rgba(5,2,12,0.8)"; put(dx, "#f1e9ff", 1, true); };
    if (fit < 0.5) { all(0); return; }
    const cut = y - n + 3 + _caveHs(b, 31) * (n - 5), th = 3 + _caveHs(b, 17) * 4, off = (_caveHs(b, 23) - 0.5) * 22, band = (a, h, dx) => { ctx.save(); ctx.beginPath(); ctx.rect(x - 40, a, maxW + 80, h); ctx.clip(); all(dx); ctx.restore(); };
    band(y - n - 6, cut - (y - n - 6), 0); band(cut, th, off); band(cut + th, n + 20, 0);
}
// THE PANE, CRACKED: thin breaks run out of the corner its picture stands in, and a bar of static passes over it
let _caveCr = null;
function cavePane(x, y, w, h) {
    const key = w + "|" + h; if (!_caveCr || _caveCr.key !== key) { const P = []; for (let i = 0; i < 7; i++) { let a = -0.62 + i * 0.27 + (_caveHs(i, 1) - 0.5) * 0.16, px = 92, py = h * 0.52; const L = [[px, py]], n = 4 + Math.floor(_caveHs(i, 2) * 5); for (let k = 0; k < n; k++) { a += (_caveHs(i * 9 + k, 3) - 0.5) * 0.9; const s = 22 + _caveHs(i * 7 + k, 4) * 46; px += Math.cos(a) * s; py += Math.sin(a) * s * 0.62; L.push([px, py]); if (_caveHs(i * 5 + k, 6) > 0.6) { const q = a + (_caveHs(k, i) > 0.5 ? 0.9 : -0.9), r = 12 + _caveHs(k, 8) * 24; P.push([[px, py], [px + Math.cos(q) * r, py + Math.sin(q) * r * 0.7]]); } } P.push(L); } _caveCr = { key, P }; }
    const f = _caveCalm() ? 0 : _caveF(), fit = caveFit(f); ctx.save(); _dlgRound(ctx, x, y, w, h, 12, Math.min(26, h * 0.16)); ctx.clip();
    ctx.fillStyle = "rgba(8,3,18,0.62)"; ctx.fillRect(x - 30, y, w + 60, h); ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const [lw, col, a] of [[3.4, "#6a2fe0", 0.16 + fit * 0.2], [1.1, "#c9a8ff", 0.3 + fit * 0.35]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.beginPath(); for (const L of _caveCr.P) { ctx.moveTo(x + L[0][0], y + L[0][1]); for (let i = 1; i < L.length; i++) ctx.lineTo(x + L[i][0], y + L[i][1]); } ctx.stroke(); }
    ctx.globalAlpha = 1; const by = y + (f * 0.9 % (h + 40)) - 20; for (let i = 0; i < 90; i++) { const a = _caveHs(i, Math.floor(f / 2)), c = _caveHs(i + 200, Math.floor(f / 2)); ctx.fillStyle = a > 0.5 ? "rgba(200,180,255," + (0.1 + 0.2 * fit).toFixed(2) + ")" : "rgba(0,0,0,0.4)"; ctx.fillRect(x + c * w, by + _caveHs(i, 77) * 16, 3 + a * 16, 1.4); }
    ctx.restore();
}
// ITS PICTURE: the cluster, torn in strips when a fit takes it
function cavePicture(cx, cy, s) {
    const cv = _dlgBodyPic(BANNED_CAVE.pic); if (!cv) return false; const f = _caveCalm() ? 0 : _caveF(), fit = caveFit(f), N = 12, W = cv.width, H = cv.height, b = Math.floor(f / 4), D = s * 0.98;
    for (let i = 0; i < N; i++) { const o = fit > 0.5 && _caveHs(i, b) > 0.55 ? (_caveHs(i, b + 11) - 0.5) * s * 0.22 : 0; if (o) { ctx.globalAlpha = 0.5; ctx.drawImage(cv, 0, H * i / N, W, H / N, cx - D / 2 - o * 0.6, cy - D / 2 + D * i / N, D, D / N + 0.6); ctx.globalAlpha = 1; } ctx.drawImage(cv, 0, H * i / N, W, H / N, cx - D / 2 + o, cy - D / 2 + D * i / N, D, D / N + 0.6); }
    return true;
}

// ── WHAT IS KEPT ── (js/facilitysave.js; a game saved before it: never found)
let _bcKept = { open: false, met: false, got: null }, _bcNow = { look: null, work: null, talk: null, later: false, off: null, sel: null };   // (_bcKept saved: the way in open, its words heard, the card taken; _bcNow: now)
function bannedCaveSave() { return _bcKept.open || _bcKept.met || _bcKept.got ? { o: _bcKept.open ? 1 : 0, m: _bcKept.met ? 1 : 0, g: _bcKept.got || undefined } : undefined; }
function bannedCaveApply(d) { _bcKept = { open: !!(d && (d.o || d.m || d.g)), met: !!(d && d.m), got: d && BANNED_CAVE.cards.indexOf(d.g) >= 0 ? d.g : null }; _bcNow = { look: null, work: null, talk: null, later: false, off: null, sel: null }; if (_bcKept.open) _bcDoor(); }
function bannedCaveLeft() { return _bcKept.got ? [] : BANNED_CAVE.cards.filter(id => typeof tacticIs !== "function" || tacticIs(id)); }   // what it still has
function _bcDoor() { if (typeof _fp === "undefined" || !_fp || !_fp.F) return; if (typeof facilitySolidOpen === "function") facilitySolidOpen(BANNED_CAVE.heap); if (_fp.portalsOpen) _fp.portalsOpen.add(BANNED_CAVE.portal); }   // (opened here, so the doorway never says THE GRATE SWINGS OPEN)
function _bcKeep() { if (typeof facilitySaveWrite === "function") facilitySaveWrite(); }
function _bcBox(id) { const s = typeof _fp !== "undefined" && _fp && _fp.F ? _fp.F.solids.find(q => q.id === id) : null; return s ? s.bb : null; }
function _bcHeap() { const b = _bcBox(BANNED_CAVE.heap); return b ? [(b[0] + b[2]) / 2, b[3] - 0.45] : null; }   // (the middle of its front)
function _bcCrystal() { const b = _bcBox(BANNED_CAVE.crystal); return b ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] : null; }
const _bcFar = (a, p) => Math.hypot(a.x - p[0], a.y - p[1]), _bcBusy = () => (typeof _clBusy === "function" && _clBusy()) || (typeof facilityPortalBusy === "function" && facilityPortalBusy()) || (typeof cardsPanelOpen !== "undefined" && cardsPanelOpen);
function _bcCrew() { const p = _bcHeap(); if (!p || typeof partyMembers !== "function") return []; return partyMembers().filter(f => f && !f.dead && BANNED_CAVE.kinds[_gmForm(f)]).sort((a, b) => _bcFar(a, p) - _bcFar(b, p)); }

// ── THE WAY IN ──
// a METAL creature of your squad near the heap, standing: it looks at it (js/groundmoves.js _gmFace, DUST FEELER's)
function _bcLookTick() {
    if (_bcKept.open || _bcNow.work || _bcBusy()) { _bcNow.look = null; return; } const p = _bcHeap(); if (!p || _bcFar(player, p) > 16) { _bcNow.look = null; return; }
    if (_caveF() % 10 === 0) { const f = _bcCrew()[0]; _bcNow.look = f && _bcFar(f, p) <= BANNED_CAVE.reach ? { spot: { at: p }, by: f } : null; } if (_bcNow.look) _gmFace(_bcNow.look);
}
// A TAP (js/targeting.js targetPress) on the heap: the nearest METAL creature of your squad goes; on the crystal, its card put off: it asks again. Else the tap is not its
function bannedCaveTap(ex, ey) {
    if (typeof player === "undefined" || !player || _bcBusy() || typeof _ciScreen !== "function" || (typeof dialogueCurrent === "function" && dialogueCurrent())) return false;
    const on = (p, up, r) => { const q = _ciScreen({ x: p[0], y: p[1] }, up); return !!q && Math.hypot(ex - q[0], ey - q[1]) <= r; };
    if (!_bcKept.open && !_bcNow.work) { const p = _bcHeap(); if (!p || _bcFar(player, p) > BANNED_CAVE.tap || !on(p, 26, BANNED_CAVE.tapPx)) return false; const f = _bcCrew()[0]; return !!f && bannedCaveSend(f); }
    const c = _bcKept.open && !_bcKept.got && _bcNow.later ? _bcCrystal() : null; if (!c || _bcFar(player, c) > BANNED_CAVE.leave || !on(c, 60, 100)) return false; _bcTalk(); return true;
}
// where each stands for it ([x, y] from the heap's middle, tiles): the gap between the pond and the tree, and, where you stand in the way, nearer the heap
const CAVE_SPOT = { roll: [[1.5, 4.0], [1.3, 1.5]], cut: [[1.5, 2.3], [0.7, 1.35]], snip: [[0.85, 1.15], [-0.15, 1.2]] };
function _bcSpot(how, p) {
    const you = [player.x - p[0], player.y - p[1]], clear = (q, k) => { for (let i = 0; i <= 8; i++) { const x = q[0] + (1.5 - q[0]) * Math.min(1, i / 4), y = q[1] + (how === "roll" ? 1.1 : 0) - i / 8 * (q[1] - 0.6) * (how === "snip" ? 0 : 1); if (Math.hypot(you[0] - (how === "snip" ? q[0] : x), you[1] - y) < 0.85) return false; } return true; };
    const q = CAVE_SPOT[how].find(clear) || CAVE_SPOT[how][1]; return [p[0] + q[0], p[1] + q[1]];
}
function bannedCaveSend(f) {
    const how = BANNED_CAVE.kinds[_gmForm(f)], p = _bcHeap(); if (!how || !p || _bcKept.open || _bcNow.work) return false; const at = _bcSpot(how, p);
    _bcNow.work = { f, how, at, p, t0: _caveF(), go: 0, hit: 0, lit: 0 }; f.retreatUntil = 0; f._fpPath = null; f.attackOrder = null; f.job = { type: "move", target: { x: at[0], y: at[1] }, hex: true }; f.stance = "hold"; if (typeof sfx === "function") sfx("select"); return true;
}
function _bcWorkEnd(f) { _bcNow.work = null; if (f && !f.dead) { f.job = null; f.stance = "follow"; f._fpPath = null; } }
function _bcPut(f, x, y, dx, dy) { f.x = f.targetX = f.visualX = x; f.y = f.targetY = f.visualY = y; if (dx || dy) { const L = Math.hypot(dx, dy); f.dirX = dx / L; f.dirY = dy / L; } }
function _bcFx(o) { if (typeof elementEffects !== "undefined") elementEffects.push(Object.assign({ radius: 0.8, color: "#8b8274", life: 24, maxLife: o.life || 24 }, o)); }
function _bcOpenNow(W) { if (_bcKept.open) return; _bcKept.open = true; _bcDoor(); _bcKeep(); if (W) W.done = true; }
function bannedCaveSnips() { const W = _bcNow.work; return W && W.snips ? W.snips : null; }
function _bcWorkTick() {
    const W = _bcNow.work; if (!W) return; const f = W.f, t = _caveF(), p = W.p, face = () => { const L = Math.hypot(p[0] - f.x, p[1] - f.y) || 1; f.dirX = (p[0] - f.x) / L; f.dirY = (p[1] - f.y) / L; }; if (t < W.t0) W.t0 = t;
    if (!f || f.dead || (!W.hit && (!partyIsMember(f) || (!W.go && t - W.t0 > BANNED_CAVE.giveUp) || (typeof _clBusy === "function" && _clBusy())))) { if (W.hit) _bcOpenNow(W); _bcWorkEnd(f); return; }   // (called away before it began: the heap is as it was)
    if (!W.go) { if (_bcFar(f, W.at) > 1.6) f._hexStep = t + 1; if (!f.job || f.job.type !== "move") { _bcWorkEnd(f); return; } const J = f.job, n = _bcFar(f, W.at), still = (W.still = J.hexDone && W.lx !== undefined && Math.hypot(f.x - W.lx, f.y - W.ly) < 0.004 ? (W.still || 0) + 1 : 0) > 5; W.lx = f.x; W.ly = f.y;   // (there, or on the free hex nearest it: the last steps of it below)
        if (n <= 0.45 || (still && n < 3)) { W.step = [f.x, f.y]; W.n = Math.max(1, Math.ceil(n / 0.06)); W.go = t + W.n; } return; }
    if (t < W.go) { const k = 1 - (W.go - t) / W.n, q = W.step; _bcPut(f, q[0] + (W.at[0] - q[0]) * k, q[1] + (W.at[1] - q[1]) * k, W.at[0] - q[0], W.at[1] - q[1]); f._hexStep = t + 1; return; }
    if (!W.from) W.from = W.at;
    const e = t - W.go, mark = k => { if (W["m" + k]) return false; return (W["m" + k] = true); }, big = (n, r) => { if (typeof shake !== "undefined") shake = Math.max(shake || 0, n); _bcFx({ type: "impact", x: p[0], y: p[1], radius: r, life: 30 }); };
    f._hexStep = t + 1;
    if (W.how === "roll") {   // DEADWEIGHT: back a step, then down the gap between the pond and the tree and through the heap
        const A = W.from, B = [p[0] + 1.5, p[1] + 0.9], C = [p[0] + 0.1, p[1] + 0.55], back = [A[0] + 0.1, A[1] + (A[1] - p[1] > 3 ? 1.0 : 0.5)];
        if (e < 26) { const k = e / 26, q = k * k * (3 - 2 * k); _bcPut(f, A[0] + (back[0] - A[0]) * q, A[1] + (back[1] - A[1]) * q, p[0] - f.x, p[1] - f.y); }
        else if (e < 38) _bcPut(f, back[0], back[1], p[0] - f.x, p[1] - f.y);
        else if (e <= 62) { const u = Math.pow((e - 38) / 24, 1.6), v = 1 - u, x = back[0] * v * v + 2 * B[0] * v * u + C[0] * u * u, y = back[1] * v * v + 2 * B[1] * v * u + C[1] * u * u; _bcPut(f, x, y, x - f.x, y - f.y); if (mark(1) && typeof sfx === "function") sfx("caveroll"); }
        else { if (!W.hit) { W.hit = t; big(16, 1.9); _bcFx({ type: "ring", x: p[0], y: p[1], radius: 2.2, color: "#b9ab94", life: 34 }); if (typeof sfx === "function") sfx("scrapfall"); } _bcPut(f, C[0], C[1]); if (t - W.hit > 44) { _bcOpenNow(W); _bcWorkEnd(f); } }
    } else if (W.how === "cut") {   // SILVERHOOD: one cut, and nothing happens; it turns away; behind it the heap slides apart
        _bcPut(f, W.from[0], W.from[1]); if (e < 70) face(); else { f.dirX = 0.25; f.dirY = 0.97; }
        if (e >= 16 && mark(1)) { f.state = "attack"; f.attackAnim = 0; } if (e >= 24 && mark(2)) { _bcFx({ type: "thereandback", by: f, fx: f.x, fy: f.y, x: p[0] - 0.25, y: p[1] - 0.3, hits: [], color: "#dfe8f6", radius: 0.5, life: 34 }); if (typeof sfx === "function") sfx("slashing"); }
        W.lit = e < 34 ? 0 : e < 40 ? 1 : Math.max(0, 1 - (e - 40) / 70);
        if (e >= 128 && !W.hit) { W.hit = t; if (typeof sfx === "function") sfx("scrapslide"); } if (W.hit && t - W.hit >= 40 && mark(3)) big(5, 1.2); if (W.hit && t - W.hit > 62) { _bcOpenNow(W); _bcWorkEnd(f); }
    } else {   // ACCELERATOR BUG: up to it, its prongs round, three snips, a third of the heap gone at each
        _bcPut(f, W.from[0], W.from[1]); face(); W.snips = W.snips || [1e9, 1e9, 1e9]; if (!W.hit) W.hit = t;
        for (let i = 0; i < 3; i++) { const a = 10 + i * 46; if (e >= a && mark("a" + i)) { f.state = "attack"; f.attackAnim = 0; } if (e >= a + 11 && mark("b" + i)) { W.snips[i] = t - W.hit; _bcFx({ type: "prongjab", by: f, fx: f.x, fy: f.y, x: p[0] + (i - 1) * 0.5, y: p[1] - 0.1, color: "#dfe8f6", life: 22 }); big(3 + i * 2, 0.7); if (typeof sfx === "function") sfx("snip"); } }
        if (e > 10 + 2 * 46 + 11 + 30) { _bcOpenNow(W); _bcWorkEnd(f); }
    }
}
// for the 3D view (view3d/bannedcave.js scrapDress): open, or how it is being opened, how many frames since it was struck
function bannedHeapView() { const W = _bcNow.work; return W && W.go && !_bcKept.open ? (W.hit ? { how: W.how, t: _caveF() - W.hit, lit: W.lit, snips: W.snips } : W.lit ? { how: W.how, t: -1, lit: W.lit } : null) : _bcKept.open ? { open: true } : null; }

// ── IT SPEAKS ── as you come near; once heard, only the last line is said again until a card is taken
function _bcTalk() { _bcNow.later = false; _bcNow.talk = { i: _bcKept.met ? CAVE_LINES.length - 1 : 0 }; _bcNext(); }
function _bcNext() {
    const K = _bcNow.talk; if (!K) return; if (K.i >= CAVE_LINES.length) { _bcNow.talk = null; dialogueDismiss("bannedcave"); _bcKept.met = true; if (!bannedCavePageOpen()) _bcNow.later = true; return; }
    bannedCaveSay(CAVE_LINES[K.i], { key: "bannedcave:" + _caveF() + ":" + K.i, onTap: () => { if (_bcNow.talk === K) { K.i++; _bcNext(); } } });
}
function _bcRoomTick() {
    const r = typeof _fp !== "undefined" && _fp ? _fp.zoneRoom : null; if (r !== BANNED_CAVE.room) { if (_bcNow.talk) { _bcNow.talk = null; dialogueDismiss("bannedcave"); } _bcNow.later = false; _bcNow.off = null; return; }
    if (_bcKept.got) { if (_bcNow.taken && !(typeof cardsPanelOpen !== "undefined" && cardsPanelOpen)) { _bcNow.taken = false; _bcNow.off = { t: 0 }; player._hdRow = ((1 - 2 * (typeof VIEW3D !== "undefined" && VIEW3D.showing ? VIEW3D.turn | 0 : 0)) % 8 + 8) % 8; if (typeof sfx === "function") sfx("caveout"); } if (_bcNow.off && ++_bcNow.off.t > BANNED_CAVE.only + BANNED_CAVE.fade) _bcNow.off = null; return; }
    const c = _bcCrystal(); if (!c) return; const d = _bcFar(player, c);
    if (d > BANNED_CAVE.leave) { if (_bcNow.talk) { _bcNow.talk = null; dialogueDismiss("bannedcave"); } _bcNow.later = false; return; }
    if (!_bcNow.talk && !_bcNow.later && d <= BANNED_CAVE.talk && !_bcBusy() && !dialogueCurrent() && bannedCaveLeft().length) _bcTalk();
    _bcVoice();
}
// ITS VOICE: "Static only": a crackle for each word as it is typed
function _bcVoice() { const c = dialogueCurrent(); if (!c || c.group !== "bannedcave" || !c.pages) return; const k = c.key, text = String(c.pages[c.page || 0] || ""), n = text.slice(0, Math.ceil(c.shown || 0)).split(" ").filter(w => w).length; if (_bcNow.vk !== k) { _bcNow.vk = k; _bcNow.vn = 0; } if (n > _bcNow.vn) { _bcNow.vn = n; if (typeof sfx === "function") sfx("static" + (1 + n % 3)); } }
// each frame (js/facilitytutorial.js)
function bannedCaveTick() { if (typeof player === "undefined" || !player || typeof _fp === "undefined" || !_fp || !_fp.F || typeof dialogueSay !== "function" || typeof _gmForm !== "function") return; _bcWorkTick(); _bcLookTick(); _bcRoomTick(); }

// ── THE THREE CARDS ── the cards' own page (js/gear.js gearPage's layout): one of them yours, the other two gone for this save
function bannedCavePageOpen() { if (_bcKept.got || typeof cardsOpen !== "function" || !bannedCaveLeft().length) return false; _bcNow.sel = null; return cardsOpen({ vault: true }); }
function bannedCaveTake(id) { if (_bcKept.got || bannedCaveLeft().indexOf(id) < 0 || typeof tacticAdd !== "function" || !tacticAdd(id, 1)) return false; _bcKept.got = id; _bcKept.met = true; _bcNow.taken = true; _bcNow.it = { key: "tactic:" + id, n: 1, in: 0 }; _bcKeep(); return true; }
function bannedCavePage() {   // (js/cardsui.js cardsRender)
    const got = _bcKept.got, L = got ? [got] : bannedCaveLeft(), p = _repEl("div", "rp gp vp"), hd = _repEl("div", "rp-hd"), h = _repEl("div"), row = _repEl("div", "gp-row"), bar = _repEl("div", "gp-bar"), again = () => cardsRender(true); _repTint(p, CAVE_WHO.col);
    p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "TAKE ONE CARD"); h.appendChild(_repEl("h2", "", got ? "YOURS FOR GOOD" : "LOCKED UP \u00b7 TAKE ONE")); h.appendChild(_repEl("div", "rp-sub", "BANNED \u00b7 played in The Underground only")); hd.appendChild(h); hd.appendChild(_gearBtn("rp-x", got ? "\u2715 DONE" : "LATER", () => { if (!got) _bcNow.later = true; cardsClose(); })); p.appendChild(hd);
    const sel = got || (L.length === 1 ? L[0] : _bcNow.sel);
    for (const id of L) { const c = tacticCardOf(id), b = got ? _repEl("div", "gp-c on") : _gearBtn("gp-c" + (id === sel ? " on" : sel ? " off" : ""), null, () => { _bcNow.sel = id; again(); }); b.setAttribute("data-id", id); if (!got) { b.setAttribute("aria-label", c.name); b.setAttribute("aria-pressed", id === sel ? "true" : "false"); } b.appendChild(_cdCard(c, "")); row.appendChild(b); }
    p.appendChild(row); const w = _repEl("div", "gp-say"), say = (a, b) => { w.appendChild(_repEl("b", "", a)); w.appendChild(_repEl("span", "", b)); }; bar.appendChild(w);
    if (got) { say(CARD_CHANCE[got].name, "It is in your cards."); if (typeof newCardBtn === "function") bar.appendChild(newCardBtn(_bcNow.it || { key: "tactic:" + got, n: 1, in: 0 })); const e = typeof newCardEditBtn === "function" ? newCardEditBtn("nc-e", () => ["tactic:" + got]) : null; if (e) bar.appendChild(e); }
    else if (sel) { say(CARD_CHANCE[sel].name, "The other two are gone for good."); bar.appendChild(_gearBtn("gp-go", "TAKE IT", () => { if (bannedCaveTake(sel)) { if (typeof sfx === "function") sfx("modify"); again(); } })); }
    else say("Tap the one you want.", "It is yours for good. The other two are gone for good.");
    p.appendChild(bar); return p;
}

// ── ALL GOES DARK ── over the whole screen, the menus too: black, but for the light of your own screen; then your eyes get used to it. One element over the page, there only while it lasts; no tap gets through the black
function _bcDarkEl() { let d = document.getElementById("cavedark"); if (!d) { d = document.createElement("div"); d.id = "cavedark"; d.setAttribute("aria-hidden", "true"); d.appendChild(document.createElement("i")); document.body.appendChild(d); } return d; }
function bannedCaveDraw() {   // (js/facilitytutorial.js facilityDrawOverlay's end)
    const o = _bcNow.off; if (typeof document === "undefined" || !document.body) return; if (!o) { if (_bcNow.el) { _bcNow.el.remove(); _bcNow.el = null; } return; }
    const d = _bcNow.el = _bcDarkEl(), k = o.t < BANNED_CAVE.only ? 1 : Math.max(0, 1 - (o.t - BANNED_CAVE.only) / BANNED_CAVE.fade), q = typeof _ciScreen === "function" ? _ciScreen(player, 50) : null, b = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: canvas.width, height: canvas.height };
    if (q && d.style.setProperty) { d.style.setProperty("--x", (b.left + q[0] * b.width / canvas.width).toFixed(1) + "px"); d.style.setProperty("--y", (b.top + q[1] * b.height / canvas.height).toFixed(1) + "px"); }
    d.classList.toggle("blind", !q); d.style.opacity = (k * k * (3 - 2 * k)).toFixed(3); d.style.pointerEvents = k >= 1 ? "auto" : "none";
}
// for the 3D view (view3d/gameview.js): whether it is talking now, and whether the cave has gone dark
function bannedCaveView() { const c = typeof dialogueCurrent === "function" ? dialogueCurrent() : null; return { talk: c && c.group === "bannedcave" && (c.t || 0) < 8 ? 1 : 0, dark: !!_bcKept.got && !_bcNow.taken }; }
function bannedCaveSay(text, opts) { return dialogueSay(CAVE_WHO, text, Object.assign({ key: "bannedcave", group: "bannedcave", hold: true, now: true, foot: "TAP \u00b7 NEXT", onTap: () => {} }, opts || {})); }
