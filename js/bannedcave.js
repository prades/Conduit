// ─────────────────────────────────────────────────────────
//  THE BANNED CAVE (docs/SECRET-ROOMS.md §4), the game's side: what the dark crystal says, and the text box it says it in. The cave itself: design/sewer-dungeon/trace.js banned_cave (its plan), view3d/bannedcave.js (its look)
// ─────────────────────────────────────────────────────────
// THE OWNER'S RULES (2027-01-02): "It talks in the text box. Crackled so you ok now it's possessed, and the crystal is a cluster crystal"; its voice "Static only"; no card stands in the cave ("They don't even need to be seen");
// after you take a card "Nothing, all goes dark"; GRAFT never mentions it.
// IN PROGRESS: the way in (what is over the hole, the METAL creatures), the cards and the save are not built; nothing in the game opens the cave yet.
// THE AGENT'S, PROVISIONAL: every word it says, how the letters break up, the cracks in the pane.
const BANNED_CAVE = { room: "sd_banned_cave", garden: "sd_nw_wing", portal: "portal_garden_cave", pic: "img/hud/voice-cluster.png", odd: "\u2592\u2591#%/\\|\u00a6\u2573=", beat: 7 };
const CAVE_WHO = { isRobot: true, id: "darkcluster", name: "???", col: "#8f4dff", sub: " ", crack: true, cps: 0.5 };   // (cps: its letters come slowly, a quarter of the speed of anyone else's)
const CAVE_LINES = ["W-WHO TURNED US... OFF.", "WE WERE ONE. NO. WE WERE MANY. ARE... WE THE SHOW?", "SOMEBODY LOCKED THESE UP. TAKE ONE. ONLY... ONE."];

function _caveF() { return typeof frame !== "undefined" ? frame : 0; }
const _caveHs = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453; return s - Math.floor(s); };
const _caveCalm = () => typeof _mzStill === "function" && _mzStill();   // (an iPad set to reduce motion: it stays broken, and holds still)
// how badly it breaks up now: 0.25 at rest, up to 1 in a fit (a few ticks every second or so)
function caveFit(f) { if (_caveCalm()) return 0.3; const k = Math.floor(f / 5); return _caveHs(Math.floor(f / 26), 3) > 0.78 && _caveHs(k, 9) > 0.3 ? 0.65 + 0.35 * _caveHs(k, 5) : 0.25; }
// A LINE OF ITS WORDS (js/dialogue.js dialogueDraw): each letter on its own, a little off its line, two ghosts of it in red and violet; now and then one is a broken sign for a beat, and in a fit a band of the line slides sideways. Once typed it can always be read
function caveWords(t, full, x, y, maxW) {
    const f = _caveCalm() ? 0 : _caveF(), fit = caveFit(f), b = Math.floor(f / BANNED_CAVE.beat); let n = DIALOGUE.size + 3; const font = () => { ctx.font = "800 " + n.toFixed(1) + "px " + DLG_FACE; }; font();
    const gap = 1.4, wide = ctx.measureText(full).width + gap * full.length; if (wide > maxW && wide > 0) { n = Math.max(11, n * maxW / wide); font(); }
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; const L = []; let px = x;
    for (let i = 0; i < t.length; i++) { const c = t[i], w = ctx.measureText(c).width, h = _caveHs(i * 1.7 + full.length, b), odd = c !== " " && c !== "." && h > 1 - 0.05 - fit * 0.09; L.push([odd ? BANNED_CAVE.odd[Math.floor(_caveHs(i, b + 4) * BANNED_CAVE.odd.length)] : c, px, y + (_caveHs(i, 2) - 0.5) * 2.6 + (_caveHs(i, b) - 0.5) * fit * 3, odd]); px += w + gap; }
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
// for the 3D view (view3d/gameview.js): whether it is talking now, and whether the cave has gone dark
function bannedCaveView() { const c = typeof dialogueCurrent === "function" ? dialogueCurrent() : null; return { talk: c && c.group === "bannedcave" && (c.t || 0) < 8 ? 1 : 0, dark: 0 }; }
function bannedCaveSay(text, opts) { return dialogueSay(CAVE_WHO, text, Object.assign({ key: "bannedcave", group: "bannedcave", hold: true, now: true, foot: "TAP \u00b7 NEXT", onTap: () => {} }, opts || {})); }
