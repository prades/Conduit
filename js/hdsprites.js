// ─────────────────────────────────────────────────────────
//  THE PLAYER AND THE FOLLOWER EGG, IN 3D (img/hd/, baked from design/evolutions/forms29.js)
// ─────────────────────────────────────────────────────────
// The player (the black cube with the green visor) and the follower egg (before it evolves) were drawn flat, with canvas paths, while the evolved crew are baked 3D
// sprites. These two now are too: the same sheets (8 facings x 16 frames: 8 idle, 8 walk, 144 px cells, seen from the game's iso angle, drawn by js/evolution.js's rules).
//   THE PLAYER   its body, modelled (img/hd/player.png, and player_angry.png with red eyes; since 2026-12-27 the tall one with the old monitor, baked in 212 px cells over 5.015 units: the same pixels per unit). It turns to the way it moves, walks while it moves, and the smoke still
//                comes out of its vent.
//   THE EGG      a clear glass egg with the element crystal turning inside it, on three dark metal scythe legs, one sheet per element (img/hd/egg_<element>.png; design/evolutions/forms29.js Nos. 821 and 835).
// Until a sheet has arrived (or if it never does) the old flat drawing is used, so nothing is ever missing.
// The sheets are CROPPED to the part of a cell the figure ever covers (img/hd: tools in design/evolutions/bake.js baked 144 px cells, mostly empty): a cell is HD_BOX[family].cw x .ch, cut from
// the original cell at (ox, oy). Decoded they were ten times the memory; this is a fifth to a quarter of it.
const HD_CELL = 144, HD_ANCHOR = [72, 114.18], HD_PX_PER_UNIT = 144 / 3.4;
const HD_BOX = { player: { ox: 62, oy: 9, cw: 88, ch: 125, ax: 106, ay: 148.1 }, egg: { ox: 41, oy: 43, cw: 62, ch: 85 },
    // the player with its class gear (design/evolutions/forms30.js): baked in 212 px cells over 5.015 units (the same pixels per unit), so each has its own anchor (ax, ay) in the original cell
    player_gun: { ox: 29, oy: 1, cw: 154, ch: 133, ax: 106, ay: 148.1 }, player_gun_aim: { ox: 29, oy: 1, cw: 154, ch: 133, ax: 106, ay: 148.1 },   // (THE GAMBLER since build 2026-11-17ia: forms30.js No. 840, no gun)
    player_mech: { ox: 29, oy: 18, cw: 154, ch: 161, ax: 106, ay: 148.1 }, player_coat: { ox: 49, oy: 3, cw: 114, ch: 139, ax: 106, ay: 148.1 } };
// Draw one frame (col, row) of a sheet with the figure's anchor at (ax, ay) on screen, at scale s.
function _hdBlit(g, img, box, col, row, ax, ay, s) {
    const an = box.ax === undefined ? HD_ANCHOR : [box.ax, box.ay];
    g.drawImage(img, col * box.cw, row * box.ch, box.cw, box.ch, ax - (an[0] - box.ox) * s, ay - (an[1] - box.oy) * s, box.cw * s, box.ch * s);
}
const HD_PLAYER_SCALE = 0.82, HD_EGG_SCALE = 1.0;
const HD_ELEMENTS = ["fire", "electric", "ice", "flux", "core", "toxic", "blossom"];   // (blossom: BLOOM, js/config.js; its egg baked in build 2026-11-08i)
// AN EGG WITH NO SHEET OF ITS OWN, TINTED (THE AGENT'S, PROVISIONAL; docs/WATER-LINE.md stage 5): the grey-crystal egg (egg_neutral) washed with the element's colour, and its glow in that colour,
// until the element's own egg is baked. WATER only (#2f8cff, js/config.js); a tinted copy of the sheet is made once.
const HD_EGG_TINT = { water: "#2f8cff" };
const _hdTints = {};
function _hdTinted(el, img) {
    if (_hdTints[el] !== undefined) return _hdTints[el] || img;
    const c = typeof document !== "undefined" && document.createElement ? document.createElement("canvas") : null, g = c && c.getContext ? c.getContext("2d") : null;
    if (!g || typeof g.drawImage !== "function") { _hdTints[el] = false; return img; }
    c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
    g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-atop"; g.globalAlpha = 0.45; g.fillStyle = HD_EGG_TINT[el]; g.fillRect(0, 0, c.width, c.height);
    _hdTints[el] = c; return c;
}
const HD_EGG_CORE_Y = 73;          // where the crystal sits in an egg cell (the glow goes there)
const _hdImgs = {};

function _hdImg(key) {
    if (_hdImgs[key] !== undefined) { const e = _hdImgs[key]; if (e && e.complete && e.naturalWidth) return e; if (e && typeof startupWant === "function") startupWant(e); return null; }   // (a sheet that has not arrived: the start screen is told: js/init.js)
    _hdImgs[key] = null;
    if (typeof document === "undefined" || !document.createElement) return null;
    const im = document.createElement("img");
    im.onload = () => { _hdImgs[key] = im; };
    const p = "img/hd/" + key + ".png"; im.src = typeof imgSrc === "function" ? imgSrc(p) : p;
    _hdImgs[key] = im; if (typeof startupAsset === "function") startupAsset(im, "hd/" + key);
    return null;
}
// The row of a sheet for a facing (dirX, dirY in grid steps): row 1 looks at the camera.
function hdRow(dx, dy) {
    const a = Math.atan2(dy, dx);
    return ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
}
// The column: a breath while it stands (every 7 frames), a step every 4 frames while it moves.
function hdCol(walking, f0) { return walking ? 8 + (Math.floor(f0 / 4) % 8) : Math.floor(f0 / 7) % 8; }

// ── THE PLAYER ─────────────────────────────────────────────
// What it is doing this frame, remembered on the player: its facing row and whether it moved since the last frame.
function hdPlayerState() {
    const f0 = typeof frame !== "undefined" ? frame : 0, p = player;
    const x = p.visualX === undefined ? p.x : p.visualX, y = p.visualY === undefined ? p.y : p.visualY;
    if (p._hdAt !== undefined && p._hdAt !== f0) {
        const dx = x - p._hdX, dy = y - p._hdY;
        if (Math.abs(dx) + Math.abs(dy) > 0.004) { p._hdRow = hdRow(dx, dy); p._hdMoveAt = f0; }
    }
    p._hdX = x; p._hdY = y; p._hdAt = f0;
    if (p._hdRow === undefined) p._hdRow = 1;
    return { row: p._hdRow, walking: p._hdMoveAt !== undefined && f0 - p._hdMoveAt < 6, f0 };
}
// Where the vent's smoke leaves the cube, in screen pixels from the player's feet: the vent is on its right flank, a little forward, up the side.
function hdVentOffset(row, s) {
    const phi = row * Math.PI / 4, lx = 0.88, lz = 0.04, wx = lx * Math.cos(phi) + lz * Math.sin(phi), wz = -lx * Math.sin(phi) + lz * Math.cos(phi);
    const k = HD_PX_PER_UNIT * Math.SQRT1_2 * s;
    return { x: (wx - wz) * k, y: (wx + wz) * 0.5 * k - 2.72 * HD_PX_PER_UNIT * 0.866 * s };
}
// Draws the player; false if the sheet is not there yet (the caller draws the flat one).
function drawHdPlayer(p) {
    const st = hdPlayerState(), s = HD_PLAYER_SCALE, gear = typeof playerGearSheet === "function" ? playerGearSheet(st.walking) : null;
    let key = gear ? gear.key : null, img = key ? _hdImg(key) : null;   // the class gear's own sheet (js/playergear.js), until it has arrived the plain one
    if (!img) { key = player.angryTimer > 0 ? "player_angry" : "player"; img = _hdImg(key); }
    if (!img) return false;
    if (gear) st.row = playerGearFacing(st.row);   // (the gunslinger turns the gun on the enemy it has locked)
    const walking = img && key === (gear && gear.key) ? gear.action : st.walking;
    ctx.save();
    // the shadow on the floor, well under it: that gap is what makes it float
    ctx.fillStyle = "rgba(0,0,0,0.26)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, 26 * s * (key === "player_mech" ? 1.3 : 1), 10 * s * (key === "player_mech" ? 1.3 : 1), 0, 0, Math.PI * 2); ctx.fill();
    _hdBlit(ctx, img, HD_BOX[key] || HD_BOX.player, hdCol(walking, st.f0), st.row, p.x, p.y + 2, s);
    ctx.restore();
    if (frame % cfg.exhaustFrequency === 0) { const vo = hdVentOffset(st.row, s); smoke.push({ x: p.x + vo.x, y: p.y + vo.y, vx: 0.2 + Math.random() * 0.4, vy: -0.15 - Math.random() * 0.2, life: 1, size: 4 + Math.random() * 6 }); }
    return true;
}

// ── THE EGG ────────────────────────────────────────────────
// The two things an egg is drawn with besides its sheet, as small cached stamps (a gradient built per egg per frame was most of the cost): the soft floor shadow, and the crystal's glow in
// the element's colour (plain blending: switching to additive for every egg broke the batching of the canvas).
let _hdShadow = null; const _hdGlow = {};
function _hdStamp(w, h, draw) {
    if (typeof document === "undefined" || !document.createElement) return null;
    const c = document.createElement("canvas"); if (!c || !c.getContext) return null;
    c.width = w; c.height = h; const g = c.getContext("2d"); if (!g || typeof g.createRadialGradient !== "function") return null;
    draw(g, w, h); return c;
}
function _hdShadowStamp() {
    if (_hdShadow === null) _hdShadow = _hdStamp(40, 18, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, "rgba(0,0,0,0.42)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.save(); g.translate(0, h / 2); g.scale(1, h / w); g.translate(0, -w / 2); g.fillRect(0, 0, w, w); g.restore(); }) || false;
    return _hdShadow || null;
}
function _hdGlowStamp(el, col) {
    if (_hdGlow[el] === undefined) _hdGlow[el] = _hdStamp(32, 32, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) || false;
    return _hdGlow[el] || null;
}
// A follower that has not evolved (and is not a clone), or a wild recruit that has not been converted yet (the same egg with a grey crystal, sheet egg_neutral): its row from the way it faces,
// walking while its walk cycle moves.
function hdEggSheet(f) {
    if (!f || f.evolved) return null;
    if (f.isFollower && HD_ELEMENTS.indexOf(f.element) >= 0) return "egg_" + f.element;
    if (f.isFollower && HD_EGG_TINT[f.element]) return "egg_neutral";   // (tinted when drawn: above)
    if (f.isNeutralRecruit && !f.isFollower) return "egg_neutral";
    if (f.isFollower && f.element === "none") return "egg_neutral";   // NO ELEMENT (no energy card: docs/ENERGY-CARDS.md rule 14, "Clear crystal"): the colourless crystal, unlit (no glow, below)
    return null;
}
function drawHdEgg(f, px, py, g, flash) {
    const key = hdEggSheet(f); if (!key) return false;
    let img = _hdImg(key); if (!img) return false;
    if (f.isFollower && HD_EGG_TINT[f.element]) img = _hdTinted(f.element, img);
    const f0 = typeof frame !== "undefined" ? frame : 0, wc = f.walkCycle || 0;
    if (f._hdWc !== undefined && Math.abs(wc - f._hdWc) > 1e-4) f._hdMoveAt = f0;
    f._hdWc = wc;
    const walking = f._hdMoveAt !== undefined && f0 - f._hdMoveAt < 6, s = HD_EGG_SCALE;
    // it faces the way it last went (dirX, dirY); one that has not moved yet faces the camera
    const row = f.dirX || f.dirY ? hdRow(f.dirX || 0, f.dirY || 0) : 1;
    const col = hdCol(walking, f0 + ((f.x || 0) * 13 | 0));   // eggs do not all breathe together
    const sh = _hdShadowStamp(); if (sh) g.drawImage(sh, px - 20, py - 8, 40, 18);
    _hdBlit(g, img, HD_BOX.egg, col, row, px, py + 2, s);
    // the crystal's glow, and white for a moment when it is hit
    const def = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === f.element) : null, gl = def && def.none ? null : def ? _hdGlowStamp(f.element, def.color) : _hdGlowStamp("neutral", "#b4bcc8");   // (no element: unlit)
    if (gl) { const cy = py + 2 - (HD_ANCHOR[1] - HD_EGG_CORE_Y) * s, a0 = g.globalAlpha; g.globalAlpha = a0 * (0.4 + 0.15 * Math.sin(f0 * 0.12)); g.drawImage(gl, px - 14, cy - 14, 28, 28); g.globalAlpha = a0; }
    if (flash) { const a0 = g.globalAlpha; g.globalAlpha = a0 * 0.5; _hdBlit(g, img, HD_BOX.egg, col, row, px, py + 2, s); g.globalAlpha = a0; }
    return true;
}
