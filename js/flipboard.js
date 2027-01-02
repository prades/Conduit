// ─────────────────────────────────────────────────────────
//  THE BOARD: the Circuit's flip board on the Main Hallway's wall (docs/QUEST-LINE.md, Chapter 1)
// ─────────────────────────────────────────────────────────
// PICKED (the owner, 2027-01-01, of three drawn looks, design/story/board-drafts.jpg): first "BOARD: A, the marquee", then, having seen them again, "I don't like the marquee. I didn't see it at first I like the second one more": B, THE FLIP
// BOARD, an old station's, its letters on flaps that rattle as they turn. "BOARD SPOT: yes, there" (the wall between the west pool and the first palm), "BOARD: four wins" (beat CORE, TOXIC, ELECTRIC and FLUX CARRIER once each:
// the fourth WIN is the end of Chapter 1). NOBODY SIGNS IT (the owner, 2027-01-02: "I don't wanna have it to where you draw your name"; the day before "SIGN: with your finger", then "Nothing where you draw your name"): the names
// are the robots', yours are the WINs, and there is no line for you.
//   ON THE WALL   its case, its rails, its clock are design/props/models/flipboard.js (the map's prop hx_board); what changes on it, the flaps, the WINs, the clock's hands, is the view's (view3d/flipboard.js), drawn by boardPaint.
//   UP CLOSE      a station (js/stations.js STATION_KINDS.the_board): walk up and tap it, or press E. boardShow() shows it large.
// The names on it are the robots' own (js/circuit.js); the top line is under dust and nobody asks about it. The panel's layout, the times of the flaps, the limits below: the agent's, PROVISIONAL.
const BOARD = {
    prop: "hx_board", four: ["carrier_core", "carrier_toxic", "carrier_electric", "carrier_flux"],
    rows: ["", "BLAZE", "TOASTY", "ICE CARRIER", "CORE CARRIER", "TOXIC CARRIER", "ELECTRIC CARRIER", "FLUX CARRIER"],   // (top to bottom; yours is under them)
    win: ["#ffd27a", "#8cff5a", "#ffe733", "#d9a6ff"],   // the four's WIN flaps
    cols: 19, from: 3,         // how many flaps a line has; the one a name starts on (before it a WIN, two wide)
    top: 0.125,                // how high the yellow band is, of the whole
    ground: 0.6, up: [22, 178],   // (the tap: how far past its ends, tiles; from how low to how high up the wall, px)
    turn: 62, near: 9, again: 1800,   // a flap's turn, ms; on the wall the names rattle in as you come this near, tiles, after being away this long, frames
};
function boardBeaten() { const R = typeof circuitRobots === "function" ? circuitRobots() : []; return BOARD.four.map(id => { const r = R.find(q => q.id === id); return !!(r && r.beaten); }); }
function boardCount() { return boardBeaten().filter(Boolean).length; }

// ── ITS FACE ── one drawing for the wall (view3d/flipboard.js) and the close-up.
// o: { beat: [four], t: ms since the flaps began to turn (left out: all still), turn: "all" (every name rattles in), or [which of the four's WINs turn now] }
// Each flap is drawn by what is printed on it; one that is turning shows the next one's top half, its own lower half, and the leaf between them falling.
function boardRows(w, h) { const n = BOARD.rows.length, y0 = h * BOARD.top, u = (h - y0) / n, cw = w * 0.965 / BOARD.cols; return { u, y0, cw, x0: w * 0.0175, y: i => y0 + i * u, h: () => u }; }
const _BD_LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function _bdHash(r, c, k) { const v = Math.sin(r * 127.1 + c * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); }
// how many turns a flap still has to make at t (0: it is still): a name's run along the line, line after line
function _bdTurns(o, r, c) {
    if (o.t === undefined) return 0; const T = BOARD.turn, w = o.turn; let end = 0; if (w === "all") end = 260 + r * 70 + c * 26 + _bdHash(r, c, 1) * 260; else { const i = Array.isArray(w) && c < 2 ? w.indexOf(r - 4) : -1; if (i < 0) return 0; end = 620 + i * 420; }
    return o.t >= end ? 0 : (end - o.t) / T;
}
function boardTurning(o) { const n = BOARD.rows.length; return o.t !== undefined && o.t < (o.turn === "all" ? 260 + n * 70 + BOARD.cols * 26 + 260 : 620 + 420 * o.turn.length); }
function boardPaint(g, w, h, o) {
    const R = boardRows(w, h), u = R.u, n = BOARD.rows.length, gap = Math.max(1, R.cw * 0.06), F = px => "900 " + Math.round(px) + 'px "BV Chakra", "Arial Black", sans-serif';
    g.textBaseline = "middle"; g.lineJoin = "round"; g.fillStyle = "#10161c"; g.fillRect(0, 0, w, h); g.fillStyle = "#f2b632"; g.fillRect(0, 0, w, R.y0); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 0, w, R.y0 * 0.42); g.fillStyle = "#10161c"; g.font = 'italic 900 ' + Math.round(R.y0 * 0.84) + 'px "BV Barlow", "Arial Black", sans-serif';
    g.textAlign = "left"; g.fillText("THE CIRCUIT", w * 0.025, R.y0 * 0.54); g.textAlign = "right"; g.fillText("WHO IS IN", w * 0.975, R.y0 * 0.54); g.textAlign = "center";
    const shade = (r, c) => 0.055 + _bdHash(r, c, 9) * 0.05;
    // what is printed on a flap: p { ch, ink, paper, size, edge }
    const print = (p, x, y, cw, ch, r, c) => { g.fillStyle = p.paper; g.fillRect(x, y, cw, ch); g.fillStyle = "rgba(255,255,255," + shade(r, c).toFixed(3) + ")"; g.fillRect(x, y, cw, ch / 2); if (p.edge) { g.strokeStyle = p.edge; g.lineWidth = Math.max(1.5, u * 0.05); g.strokeRect(x + g.lineWidth, y + g.lineWidth, cw - g.lineWidth * 2, ch - g.lineWidth * 2); }
        if (p.ch && p.ch !== " ") { g.font = F(p.size); g.fillStyle = p.ink; g.fillText(p.ch, x + cw / 2, y + ch * 0.53); } };
    const cell = (r, c, wide, p, roll) => {
        const x = R.x0 + c * R.cw, y = R.y(r) + gap, cw = R.cw * wide - gap, ch = R.h(r) - gap * 2, left = _bdTurns(o, r, c), mid = y + ch / 2;
        if (!left) print(p, x, y, cw, ch, r, c); else { const k = Math.ceil(left), f = k - left, now = roll(k), next = k > 1 ? roll(k - 1) : p, half = (q, top, sy) => { g.save(); g.beginPath(); g.rect(x - 1, top ? y - 1 : mid, cw + 2, ch / 2 + 1); g.clip(); if (sy !== 1) { g.translate(0, mid); g.scale(1, sy); g.translate(0, -mid); } print(q, x, y, cw, ch, r, c); g.restore(); };
            half(next, true, 1); half(now, false, 1); if (f < 0.5) half(now, true, Math.max(0.02, 1 - f * 2)); else half(next, false, Math.max(0.02, f * 2 - 1)); }
        g.fillStyle = "rgba(0,0,0,0.72)"; g.fillRect(x, mid - Math.max(1, u * 0.022), cw, Math.max(2, u * 0.045));
    };
    for (let r = 0; r < n; r++) {
        const four = r - (n - 4), s = BOARD.rows[r], paper = r === 0 ? "#5d5a50" : "#232d37", ink = four >= 0 ? "#ffffff" : "#f2b632", size = u * 0.84;
        for (let c = 0; c < BOARD.cols; c++) {
            if (four >= 0 && c < 2) { if (c) continue; const on = { ch: "WIN", ink: "#10161c", paper: BOARD.win[four], size: u * 0.66 }, off = { paper: "#1b242d", edge: BOARD.win[four] }, beat = o.beat[four]; cell(r, 0, 2, beat ? on : off, k => o.turn === "all" ? (k % 2 ? off : on) : off); continue; }
            const ch = s[c - BOARD.from] || "", p = { ch, ink, paper, size }; if (!ch) { const x = R.x0 + c * R.cw, y = R.y(r) + gap; print(p, x, y, R.cw - gap, R.h(r) - gap * 2, r, c); g.fillStyle = "rgba(0,0,0,0.72)"; g.fillRect(x, R.y(r) + R.h(r) / 2 - Math.max(1, u * 0.022), R.cw - gap, Math.max(2, u * 0.045)); continue; }
            cell(r, c, 1, p, k => ({ ch: k > 8 ? "" : _BD_LET[Math.floor(_bdHash(r, c, k) * 36)], ink, paper, size }));
        }
    }
    // the dust nobody wipes off the top line, and its cobwebs
    { let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, y = R.y(0), PI = Math.PI; g.fillStyle = "#a89a80"; for (let i = 0; i < 150; i++) { g.globalAlpha = 0.06 + rnd() * 0.17; const q = u * (0.03 + rnd() * 0.4); g.beginPath(); g.ellipse(rnd() * w, y + u * (0.1 + 0.78 * rnd()), q * (1.2 + rnd() * 2), q * 0.6, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
      for (const [x, q, k] of [[0, u * 1.35, 1], [w, u * 1.05, -1]]) { g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = Math.max(1, u * 0.018); for (let i = 0; i <= 4; i++) { const a = i * PI / 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * Math.cos(a) * q, y + Math.sin(a) * q); g.stroke(); }
        for (let m = 1; m <= 4; m++) { g.beginPath(); for (let i = 0; i <= 4; i++) { const a = i * PI / 8, e = q * m / 4.4 * (i % 2 ? 0.93 : 1); g.lineTo(x + k * Math.cos(a) * e, y + Math.sin(a) * e); } g.stroke(); } } }
}
// its clock: the face (the hands are apart: on the wall they are the view's own pieces, in the close-up CSS turns them), and how far round each hand is now, in turns
function boardClock(g, w) { const c = w / 2; g.fillStyle = "#fbf7ea"; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 2; g.lineTo(c + Math.cos(a) * w * 0.49, c + Math.sin(a) * w * 0.49); } g.closePath(); g.fill(); g.fillStyle = "#10161c"; for (let i = 0; i < 12; i++) { g.save(); g.translate(c, c); g.rotate(i * Math.PI / 6); g.fillRect(-w * 0.014, -w * 0.385, w * 0.028, w * (i % 3 ? 0.055 : 0.115)); g.restore(); } }
function boardHands() { const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60; return [h / 12, m / 60, s / 60]; }

// ── THE ONE ON THE WALL ── where it stands and what shows on it (the 3D view: view3d/gamemap.js `board`, view3d/flipboard.js). Its names rattle in as you come near it, a new WIN turns over
let _bdv = null;
function boardView() {
    if (typeof _fp === "undefined" || !_fp || !_fp.F || typeof circuitOn !== "function" || !circuitOn()) return null; const f = typeof frame !== "undefined" ? frame : 0;
    if (!_bdv || _bdv.F !== _fp.F) { const s = _fp.F.solids.find(q => q.id === BOARD.prop); _bdv = { F: _fp.F, id: "board", none: !s, x: s ? (s.bb[0] + s.bb[2]) / 2 : 0, y: s ? (s.bb[1] + s.bb[3]) / 2 : 0, bb: s ? s.bb.slice() : null, key: null, beat: [], lit: 1, at: -1e9, near: -1e9, turn: null, told: null, was: -1, stamp: "", o: {} }; }
    const V = _bdv; if (V.none) return null; if (V.was === f) return V; if (f < V.was) { V.at = V.near = -1e9; V.told = null; } V.was = f; const B = boardBeaten(), key = B.map(Number).join("");
    if (key !== V.key) { V.key = key; V.beat = B; }
    if (typeof player !== "undefined" && player && Math.hypot(player.x - V.x, player.y - V.y) < BOARD.near && !(typeof cardBattleActive === "function" && cardBattleActive()) && !boardOpen) {
        const fresh = V.told ? [0, 1, 2, 3].filter(i => B[i] && !V.told[i]) : []; if (!V.told || f - V.near > BOARD.again) _bdTurn(V, "all", f); else if (fresh.length) _bdTurn(V, fresh, f); V.told = B; V.near = f; }
    const t = (f - V.at) * 1000 / 60, o = V.o; o.beat = V.beat; o.turn = V.turn; o.t = t; if (!V.turn || _bdCalm() || !boardTurning(o)) { V.turn = null; o.t = undefined; }
    V.lit = typeof storyFlick === "function" ? storyFlick() : 1; V.stamp = key + (o.t === undefined ? "" : ":" + Math.floor(f / 3)); return V;   // (stamp: what the view draws it again for: a thing changed on it, or its flaps turning, 20 times a second)
}
function _bdTurn(V, turn, f) { V.turn = turn; V.at = f; if (typeof sfx === "function") sfx("flaps", turn === "all" ? 0.7 : 0.45); }

// ── UP CLOSE ──
let boardOpen = false, _bdp = null;   // _bdp, the panel while it is open: { root, cv, t0, turn, raf, first (not looked at before) }
if (typeof STATION_KINDS !== "undefined") STATION_KINDS.the_board = { name: "THE BOARD", classes: null, col: "#f2b632", arrow: false, verbFn: () => "LOOK AT THE BOARD", hitFn: boardHit, gone: () => !(typeof storyOn === "function" && storyOn()),
    use: () => boardShow() ? { ok: true, msg: "", quiet: true } : { ok: false, why: "NOT NOW" } };
function boardHit(s, ex, ey) {   // (a tap anywhere on it, not only at its foot)
    if (typeof _ciScreen !== "function") return false; const b = s.bb, e = BOARD.ground, [lo, hi] = BOARD.up, P = [[b[0] - e, lo], [b[2] + e, lo], [b[2] + e, hi], [b[0] - e, hi]].map(q => _ciScreen({ x: q[0], y: b[3] }, q[1])); if (P.some(p => !p)) return false; let side = 0;
    for (let i = 0; i < 4; i++) { const a = P[i], c = P[(i + 1) % 4], k = (c[0] - a[0]) * (ey - a[1]) - (c[1] - a[1]) * (ex - a[0]); if (!k) continue; if (side && Math.sign(k) !== side) return false; side = Math.sign(k); } return true;
}
function _bdE(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; return e; }
function _bdB(cls, text, fn) { const b = _bdE("button", cls, text); b.type = "button"; b.addEventListener("click", e => { e.stopPropagation(); fn(b); }); return b; }
function _bdCalm() { return typeof matchMedia === "function" && !!(matchMedia("(prefers-reduced-motion: reduce)") || {}).matches; }
function _bdClock() { return typeof performance !== "undefined" ? performance.now() : Date.now(); }
function boardShow() {
    if (typeof document === "undefined" || !document.body || !(typeof storyOn === "function" && storyOn())) return false; if (boardOpen) return true; if (typeof dialogueDismiss === "function") dialogueDismiss("story");
    let root = document.getElementById("bdRoot"); if (!root) { _bdStyle(); root = document.createElement("div"); root.id = "bdRoot"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "THE BOARD"); document.body.appendChild(root); }
    boardOpen = true; const Q = storyState(), B = boardBeaten(), fresh = [0, 1, 2, 3].filter(i => B[i] && !(Q.shown >> i & 1)), turn = fresh.length && Q.seenAt ? fresh : "all"; _bdp = { root, t0: _bdClock(), turn, raf: 0, sec: 0, first: !Q.seenAt }; root.classList.add("open"); _bdBuild(); Q.shown = B.reduce((m, v, i) => m | (v ? 1 << i : 0), 0); if (typeof sfx === "function") sfx("flaps");
    try { if (document.fonts && document.fonts.load) Promise.all(['italic 900 40px "BV Barlow"', 'italic 700 40px "BV Chakra"'].map(f => document.fonts.load(f))).then(() => { if (_bdp) _bdFace(); }, () => {}); } catch (e) { /* its own letters come later */ }
    return true;
}
function boardClose() {
    if (!boardOpen) return false; const P = _bdp; if (P.raf) cancelAnimationFrame(P.raf); clearTimeout(P.sec); P.root.classList.remove("open"); P.root.textContent = ""; boardOpen = false; _bdp = null;
    if (P.first && typeof storyLook === "function") storyLook(); return true;
}
try { if (typeof window !== "undefined" && window.addEventListener) { window.addEventListener("keydown", e => { if (!e || e.key !== "Escape" || !boardOpen) return; boardClose(); }); window.addEventListener("resize", () => { if (_bdp) _bdFace(); }); } } catch (e) { /* no page */ }
function _bdBuild() {
    const P = _bdp, root = P.root; root.textContent = ""; const box = _bdE("div", "bd-box"), frame = _bdE("div", "bd-frame"), face = _bdE("div", "bd-face"), clock = _bdE("div", "bd-clock"); P.cv = _bdE("canvas", "bd-cv"); P.cv.setAttribute("role", "img"); face.appendChild(P.cv); frame.appendChild(face); P.face = face;
    { const c = _bdE("canvas"); c.width = c.height = 240; const g = c.getContext("2d"); if (g && g.fillRect) boardClock(g, 240); clock.appendChild(c); P.hands = ["h", "m", "s"].map(k => { const e = _bdE("i", "bd-hand " + k); clock.appendChild(e); return e; }); clock.setAttribute("aria-hidden", "true"); frame.appendChild(clock); } box.appendChild(frame);
    const bar = _bdE("div", "bd-bar"); P.say = _bdE("div", "bd-say"); bar.appendChild(P.say); P.acts = _bdE("div", "bd-acts"); bar.appendChild(P.acts); box.appendChild(bar); root.appendChild(box); const x = _bdB("bd-x", "\u2715", boardClose); x.setAttribute("aria-label", "CLOSE"); root.appendChild(x);
    root.onclick = e => { if (e.target === root) boardClose(); };
    _bdFoot(); _bdRun(); const sec = () => { if (_bdp !== P) return; boardHands().forEach((q, i) => { P.hands[i].style.transform = "rotate(" + (q * 360).toFixed(1) + "deg)"; }); P.sec = setTimeout(sec, 1000); }; sec();
}
function _bdFoot() {
    const P = _bdp; if (!P) return; const n = boardCount(), B = boardBeaten(), left = BOARD.four.filter((id, i) => !B[i]).map(id => id.replace("carrier_", "").toUpperCase()); P.acts.textContent = "";
    P.say.textContent = n >= 4 ? "YOU BEAT ALL FOUR." : n ? n + " OF 4 BEATEN. STILL TO BEAT: " + left.join(", ") + "." : "BEAT THESE FOUR: " + left.join(", ") + ".";
    P.cv.setAttribute("aria-label", "THE CONTESTANTS: " + BOARD.rows.slice(1).map((r, i) => r + (i > 2 && B[i - 3] ? " (BEATEN)" : "")).join(", ")); P.acts.appendChild(_bdB("bd-b main", "DONE", boardClose));
}
function _bdFace() {   // the face, at the size it has on the screen; true while there is more to come
    const P = _bdp; if (!P || !P.cv) return false; const b = P.face.getBoundingClientRect(), K = Math.min(2, (typeof devicePixelRatio === "number" && devicePixelRatio) || 1), w = Math.max(300, Math.round(b.width * K)), h = Math.max(160, Math.round(b.height * K)); if (P.cv.width !== w || P.cv.height !== h) { P.cv.width = w; P.cv.height = h; }
    const o = { beat: boardBeaten(), turn: P.turn, t: _bdClock() - P.t0 }; if (!P.turn || P.calm || !boardTurning(o)) { P.turn = null; o.t = undefined; } const g = P.cv.getContext("2d"); if (g && g.fillRect) boardPaint(g, w, h, o); return !!P.turn;
}
function _bdRun() { const P = _bdp; P.calm = _bdCalm(); const go = () => { if (_bdp === P) P.raf = _bdFace() ? requestAnimationFrame(go) : 0; }; if (P.raf) cancelAnimationFrame(P.raf); P.raf = 0; if (_bdFace() && typeof requestAnimationFrame === "function") P.raf = requestAnimationFrame(go); }
function _bdStyle() {
    if (document.getElementById("bdStyle")) return; const st = document.createElement("style"); st.id = "bdStyle";
    st.textContent = `
#bdRoot { display: none; position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 60; box-sizing: border-box; padding: 14px; font: 700 17px/1.25 var(--gl-ff, sans-serif); color: #fff; background: radial-gradient(75% 70% at 50% 42%, rgba(34,48,62,0.94), rgba(7,11,18,0.98)); -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
#bdRoot.open { display: grid; place-items: center; } #bdRoot button { font: inherit; color: inherit; border: 0; cursor: pointer; touch-action: manipulation; } #bdRoot button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
#bdRoot .bd-box { --w: min(95vw, calc((100vh - 150px) * 1.62), 1180px); width: var(--w); display: flex; flex-direction: column; align-items: center; }
#bdRoot .bd-frame { position: relative; width: 100%; box-sizing: border-box; height: calc(var(--w) / 1.66); padding: calc(var(--w) * 0.019) calc(var(--w) * 0.03); border-radius: 5px; background: linear-gradient(90deg, #f0c25c, #c98d28 1.6%, #28323c 1.7%, #28323c 98.3%, #c98d28 98.4%, #f0c25c); box-shadow: inset 0 calc(var(--w) * 0.011) 0 #45525f, inset 0 calc(var(--w) * -0.011) 0 #1b232b, 0 20px 70px rgba(0,0,0,0.6); }
#bdRoot .bd-face { position: relative; width: 100%; height: 100%; box-shadow: 0 0 0 3px #0a0e12, 0 0 0 5px #55636f; } #bdRoot .bd-cv { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; }
#bdRoot .bd-clock { position: absolute; left: 55.5%; top: calc(var(--w) * -0.016); width: calc(var(--w) * 0.12); height: calc(var(--w) * 0.12); -webkit-clip-path: polygon(50% 0, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%); transform: translateX(-50%); clip-path: polygon(50% 0, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%); background: linear-gradient(180deg, #f0c25c, #b97e1e); } #bdRoot .bd-clock canvas { position: absolute; left: 6%; top: 6%; width: 88%; height: 88%; }
#bdRoot .bd-hand { position: absolute; left: 50%; bottom: 50%; transform-origin: 50% 100%; border-radius: 3px; background: #10161c; } #bdRoot .bd-hand.h { width: 7%; margin-left: -3.5%; height: 20%; } #bdRoot .bd-hand.m { width: 5%; margin-left: -2.5%; height: 30%; } #bdRoot .bd-hand.s { width: 2.4%; margin-left: -1.2%; height: 33%; background: #e0362c; }
#bdRoot .bd-bar { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 16px; } #bdRoot .bd-say { font-size: 19px; line-height: 1.3; text-shadow: 0 1px 3px #000; } #bdRoot .bd-acts { display: flex; flex: none; gap: 10px; justify-content: flex-end; }
#bdRoot .bd-b { min-height: 52px; padding: 0 24px; border-radius: 7px; font: italic 900 19px/1.1 var(--gl-ff, sans-serif); background: rgba(255,255,255,0.12); box-shadow: inset 0 0 0 2px rgba(255,255,255,0.32); } #bdRoot .bd-b.main { color: #10161c; background: linear-gradient(180deg, #ffd569, #f2b632); box-shadow: inset 0 0 0 2px rgba(255,255,255,0.45), 0 3px 0 #85590c; } #bdRoot .bd-b:disabled { opacity: 0.4; cursor: default; }
#bdRoot .bd-x { position: absolute; right: max(10px, env(safe-area-inset-right)); top: max(10px, env(safe-area-inset-top)); width: 52px; height: 52px; border-radius: 50%; font-size: 22px; background: #10161c; box-shadow: inset 0 0 0 2px rgba(255,255,255,0.45); }
@media (max-width: 760px) { #bdRoot .bd-b { padding: 0 16px; font-size: 17px; } #bdRoot .bd-say { font-size: 17px; } }`;
    document.head.appendChild(st);
}
