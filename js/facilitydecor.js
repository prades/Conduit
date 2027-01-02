// ─────────────────────────────────────────────────────────
//  THE FACILITY'S DRESSING: floors, light, wall decor and furniture (drawing only)
// ─────────────────────────────────────────────────────────
// The data is `floors` and `decor` in js/facilitymap.js (and the solid pieces in `props`); js/facility.js compiles and validates it; js/facilityplay.js calls this file.
//   FLOORS  are painted by the floor tile itself (facilityDrawFloorOn, called from the tile's own draw), so a unit standing on a tile is always drawn over its decals. Everything on the
//           floor (a style for the room, rugs, rings, cables, stains, light) is cut into small per-tile ops once, when play starts.
//   WALL DECOR  (posters, pipes, lights, signs, screens) are items in the draw list, drawn flat on the visible (+y / +x facing) side of a wall, just after the wall pieces under them.
//   FURNITURE   (couches, plants, vending machines, crates, barriers, consoles...) are the solid `props`, drawn here by kind (_fpDecorProp).
// Nothing here is saved, and nothing here changes movement: the solid pieces are collision because they are `props`; the rest is paint.

// ── small helpers ──
function _fpRgba(hex, a) { const n = parseInt(hex.slice(1), 16); return "rgba(" + (n >>> 16) + "," + ((n >>> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
function _fpShade(hex, k) { const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * k))); return "rgb(" + c(n >>> 16) + "," + c((n >>> 8) & 255) + "," + c(n & 255) + ")"; }
// a box from world (x0,y0) to (x1,y1), z0..z1 px up: the faces the camera sees (the +y face, the +x face, the top)
function _fpBox(x0, y0, x1, y1, z0, z1, top, sideY, sideX, rim) {
    const P = _fpP, t = [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], b = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)];
    _fpQuad([t[3], t[2], b[2], b[3]], sideY, "rgba(5,7,15,0.5)", 1);
    _fpQuad([t[2], t[1], b[1], b[2]], sideX, "rgba(5,7,15,0.5)", 1);
    _fpQuad(t, top, rim || "rgba(255,255,255,0.2)", 1);
    return { t, b };
}
function _fpDisc(x, y, z, r, fill, stroke) {   // a flat circle of radius r tiles in the floor plane
    const c = _fpP(x, y, z); ctx.beginPath(); ctx.ellipse(c[0], c[1], r * TILE_W * 1.4142, r * TILE_H * 1.4142, 0, 0, 6.2832);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}
function _fpFrame() { return typeof frame !== "undefined" ? frame : 0; }

// ═════════════ FLOORS ═════════════
// A style gives each tile its base and its little marks. (u, v) are inside the tile, -0.5..0.5.
const FP_FLOOR_STYLES = {
    carpet:   { base: "#4a2a38", a: 0.52, mark: (h, o) => { if (h % 5 === 0) o.push({ t: "C", c: "rgba(20,8,12,0.45)", u: ((h >>> 3) % 9 - 4) / 10, v: ((h >>> 6) % 9 - 4) / 10, r: 0.1 + (h % 3) * 0.04 }); if (h % 7 === 0) o.push({ t: "L", c: "rgba(255,190,120,0.10)", w: 1, p: [-0.3, -0.2, 0.3, -0.2] }); } },
    plate:    { base: "#2a3a4c", a: 0.62, mark: (h, o) => { o.push({ t: "L", c: "rgba(160,200,235,0.16)", w: 1, p: [-0.5, 0, 0.5, 0] }, { t: "L", c: "rgba(160,200,235,0.16)", w: 1, p: [0, -0.5, 0, 0.5] }); for (const [u, v] of [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]]) o.push({ t: "C", c: "rgba(190,215,240,0.35)", u, v, r: 0.04 }); if (h % 9 === 0) o.push({ t: "L", c: "rgba(255,255,255,0.12)", w: 1, p: [-0.3, 0.3, 0.1, -0.1] }); } },
    tile:     { base: "#a6d0d4", a: 0.34, alt: "#3f7e88", mark: (h, o) => { o.push({ t: "L", c: "rgba(20,50,60,0.45)", w: 1, p: [-0.5, -0.5, 0.5, -0.5] }, { t: "L", c: "rgba(20,50,60,0.45)", w: 1, p: [-0.5, -0.5, -0.5, 0.5] }); if (h % 13 === 0) o.push({ t: "L", c: "rgba(10,25,30,0.5)", w: 1, p: [-0.4, -0.1, 0.1, 0.3] }); } },
    labtile:  { base: "#c9e0e6", a: 0.3, alt: "#7fa5b0", mark: (h, o) => { o.push({ t: "L", c: "rgba(40,70,85,0.4)", w: 1, p: [-0.5, -0.5, 0.5, -0.5] }, { t: "L", c: "rgba(40,70,85,0.4)", w: 1, p: [-0.5, -0.5, -0.5, 0.5] }); } },
    concrete: { base: "#4d5666", a: 0.42, mark: (h, o) => { if (h % 3 === 0) o.push({ t: "C", c: "rgba(15,18,26,0.32)", u: ((h >>> 2) % 9 - 4) / 10, v: ((h >>> 5) % 9 - 4) / 10, r: 0.06 + (h % 4) * 0.02 }); if (h % 11 === 0) o.push({ t: "L", c: "rgba(10,12,18,0.5)", w: 1, p: [-0.4, -0.3, -0.1, 0.0], }, { t: "L", c: "rgba(10,12,18,0.5)", w: 1, p: [-0.1, 0.0, 0.2, 0.35] }); } },
    grate:    { base: "#0c1219", a: 0.7, mark: (h, o) => { for (const v of [-0.33, 0, 0.33]) o.push({ t: "L", c: "rgba(120,150,180,0.38)", w: 1, p: [-0.5, v, 0.5, v] }); o.push({ t: "L", c: "rgba(255,255,255,0.08)", w: 1, p: [-0.5, -0.5, -0.5, 0.5] }); } },
    polished: { base: "#1e2a4c", a: 0.6, mark: (h, o) => { o.push({ t: "L", c: "rgba(190,215,255,0.16)", w: 2, p: [-0.35, 0.2, 0.05, -0.2] }); if (h % 4 === 0) o.push({ t: "L", c: "rgba(255,225,150,0.18)", w: 1, p: [0.1, 0.4, 0.4, 0.1] }); } },
    wood:     { base: "#6d4a30", a: 0.62, mark: (h, o) => { for (const v of [-0.3, 0, 0.3]) o.push({ t: "L", c: "rgba(30,16,8,0.5)", w: 1, p: [-0.5, v, 0.5, v] }); o.push({ t: "L", c: "rgba(30,16,8,0.55)", w: 1, p: [((h % 7) - 3) / 7, -0.3, ((h % 7) - 3) / 7, 0] }); } },
    sand:     { base: "#84714c", a: 0.4, mark: (h, o) => { for (let k = 0; k < 2; k++) o.push({ t: "C", c: "rgba(255,235,190,0.16)", u: (((h >>> (k * 3)) % 9) - 4) / 10, v: (((h >>> (k * 3 + 2)) % 9) - 4) / 10, r: 0.035 }); if (h % 8 === 0) o.push({ t: "L", c: "rgba(40,28,14,0.35)", w: 1, p: [-0.35, 0.1, 0.25, 0.2] }); if (h % 17 === 0) o.push({ t: "C", c: "rgba(60,45,28,0.5)", u: 0.1, v: -0.1, r: 0.11 }); } },
    dirt:     { base: "#6a553c", a: 0.4, mark: (h, o) => { for (let k = 0; k < 2; k++) o.push({ t: "C", c: "rgba(255,235,190,0.16)", u: (((h >>> (k * 3)) % 9) - 4) / 10, v: (((h >>> (k * 3 + 2)) % 9) - 4) / 10, r: 0.035 }); if (h % 8 === 0) o.push({ t: "L", c: "rgba(40,28,14,0.35)", w: 1, p: [-0.35, 0.1, 0.25, 0.2] }); if (h % 17 === 0) o.push({ t: "C", c: "rgba(60,45,28,0.5)", u: 0.1, v: -0.1, r: 0.11 }); } },   // (THE ARENA's packed earth since 2026-12-13: the sand's marks on a darker earth; its 3D look: design/style-evolution/live/floor.js dirtTexture)
};
// (_fpOpsOnly: while the floor of a few cells is built again, js/facilityplay.js facilitySolidMove: the other cells' ops go to a sink and are thrown away)
let _fpOpsOnly = null; const _FP_OPS_SINK = [];
function _fpCellOps(map, x, y) { const k = x + "," + y; if (_fpOpsOnly && !_fpOpsOnly.has(k)) { _FP_OPS_SINK.length = 0; return _FP_OPS_SINK; } let o = map.get(k); if (!o) { o = []; map.set(k, o); } return o; }
// a segment given in world tiles goes into every tile it touches, in that tile's own (u, v)
function _fpSeg(map, x0, y0, x1, y1, op, F) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.4)), seen = new Set();
    for (let i = 0; i < n; i++) {
        const ax = x0 + (x1 - x0) * i / n, ay = y0 + (y1 - y0) * i / n, bx = x0 + (x1 - x0) * (i + 1) / n, by = y0 + (y1 - y0) * (i + 1) / n;
        for (const [px, py] of [[ax, ay], [bx, by], [(ax + bx) / 2, (ay + by) / 2]]) {
            const cx = Math.round(px), cy = Math.round(py), key = cx + "," + cy + "#" + i; if (seen.has(key) || !_fp.cells.has(cx + "," + cy)) continue; seen.add(key);
            _fpCellOps(map, cx, cy).push(Object.assign({}, op, { t: "L", p: [ax - cx, ay - cy, bx - cx, by - cy] }));
        }
    }
}
// which edges of which floor tiles a wall stands on ("x,y,N|W|S|E": N is the tile's far-right edge on screen, W its far-left, S its near-left, E its near-right): the floor there is darkened (ambient occlusion)
function _fpWallEdges(F) {
    const E = new Set(), r = Math.round;
    for (const w of F.walls) {
        const ax = w.a[0], ay = w.a[1], bx = w.b[0], by = w.b[1];
        if (Math.abs(ay - by) < 1e-6) { for (let x = r(Math.min(ax, bx) + 0.5); x <= r(Math.max(ax, bx) - 0.5); x++) { E.add(x + "," + r(ay - 0.5) + ",S"); E.add(x + "," + r(ay + 0.5) + ",N"); } }
        else if (Math.abs(ax - bx) < 1e-6) { for (let y = r(Math.min(ay, by) + 0.5); y <= r(Math.max(ay, by) - 0.5); y++) { E.add(r(ax - 0.5) + "," + y + ",E"); E.add(r(ax + 0.5) + "," + y + ",W"); } }
    }
    return E;
}
// only: a set of cells ("x,y") to build alone, for a prop moved in play (facilityFloorRedo): their ops come back as { map, under }, and nothing kept is touched
function _fpFloorBuild(F, only) {
    const map = new Map(), solid = new Set();
    // (only: what can touch those cells is the solids, the water and the decor whose boxes come near them; the rest of the building is passed over)
    let oBox = null; if (only) { oBox = [Infinity, Infinity, -Infinity, -Infinity]; for (const k of only) { const [x, y] = k.split(",").map(Number); oBox = [Math.min(oBox[0], x), Math.min(oBox[1], y), Math.max(oBox[2], x), Math.max(oBox[3], y)]; } }
    const nearO = bb => !oBox || !bb || !(bb[2] < oBox[0] - 1.5 || bb[0] > oBox[2] + 1.5 || bb[3] < oBox[1] - 1.5 || bb[1] > oBox[3] + 1.5);
    for (const s of F.solids) { if (s.away || !nearO(s.bb)) continue; const box = s.bb;   // (away: a hazard container that went off, for a minute: its tile is floor, js/facilityplay.js facilitySolidSet)
        for (let x = Math.floor(box[0]); x <= Math.ceil(box[2]); x++) for (let y = Math.floor(box[1]); y <= Math.ceil(box[3]); y++) if (s.shape === "circle" ? Math.hypot(x - s.at[0], y - s.at[1]) < s.r : facilityPointInPoly(x, y, s.poly)) solid.add(x + "," + y); }
    // 1. the room's own floor
    const style = new Map(); for (const f of (F.floors || [])) style.set(f.room, f);
    const under = new Map();   // the floor under a solid cell: a small piece of furniture stands on it, and a bare black tile would show
    const fills = only ? (_fp.fills || new Map()) : _fpFillCells(F, solid); if (!only) _fp.fills = fills; const wallEdges = only && _fp.wallEdges ? _fp.wallEdges : (_fp.wallEdges = _fpWallEdges(F));   // (the walls never move: kept for a redo)   // (a moved prop changes no fill: it leaves floor and covers floor)
    let cellsAll;
    if (only) { cellsAll = new Map(); for (const k of only) { const [x, y] = k.split(",").map(Number); if (_fp.cells.has(k) || (solid.has(k) && facilityRoomAt(x, y, F))) cellsAll.set(k, [x, y]); else if (fills.has(k)) cellsAll.set(k, [fills.get(k).x, fills.get(k).y]); } }
    else { cellsAll = new Map(_fp.cells); for (const k of solid) { const [x, y] = k.split(",").map(Number); if (facilityRoomAt(x, y, F)) cellsAll.set(k, [x, y]); } for (const [k, f] of fills) cellsAll.set(k, [f.x, f.y]); }
    // THE SEWERS: a bridge's grating has no floor under it (the water shows through: js/facilitysewers.js), and a floor that drops into the water has a lit lip along its edge
    const deck = new Set(), water = new Set();
    for (const d of (F.decor || [])) if (d.kind === "bridge_deck" && d.rect) for (const k of facilityRectCells(d.rect)) deck.add(k);
    for (const s of F.solids) if ((s.kind === "river" || s.kind === "pool") && nearO(s.bb)) { const box = s.bb; for (let x = Math.floor(box[0]); x <= Math.ceil(box[2]); x++) for (let y = Math.floor(box[1]); y <= Math.ceil(box[3]); y++) if (s.shape === "circle" ? Math.hypot(x - s.at[0], y - s.at[1]) < s.r : facilityPointInPoly(x, y, s.poly)) water.add(x + "," + y); }
    _fpOpsOnly = only || null;
    try {
    for (const [k, c] of cellsAll) {
        if (deck.has(k) || (only && !only.has(k))) continue;
        const room = fills.has(k) ? F.byId.get(fills.get(k).room) : facilityRoomAt(c[0], c[1], F), f = room && style.get(room.id), sty = !!room && facilityStyleRoom(room.id), S = sty ? _fpStyleFloorFor(room.id) : (f && FP_FLOOR_STYLES[f.style]); if (!S) continue;
        const h = _fpHash(c[0], c[1]), o = _fpCellOps(solid.has(k) ? under : map, c[0], c[1]), alt = S.alt && ((c[0] + c[1]) & 1);
        o.push({ t: "D", c: _fpRgba(alt ? S.alt : ((!sty && f.colour) || (S.baseAt && S.baseAt(c[0], c[1])) || S.base), (S.a || 0.5) * (sty ? 1 : 0.82 + (h % 7) * 0.05)), x: sty && (S.a || 0.5) >= 1 });   // (baseAt: a base of its own for some cells: the Sewers' refit, js/facilitysewers.js)   // (x: an opaque base: painted a hair wide, so it covers the fringe of the tile under it)
        S.mark(h, o, c[0], c[1]);
        if (sty) for (const e of "NWSE") if (wallEdges.has(c[0] + "," + c[1] + "," + e)) o.push({ t: "A", e, a: (e === "N" || e === "W" ? 0.34 : 0.16) * (S.ao === undefined ? 1 : S.ao) });   // ambient darkening where a wall meets the floor
        if (water.size && !solid.has(k)) for (const [dx, dy, p] of [[0, -1, [-0.5, -0.5, 0.5, -0.5]], [0, 1, [-0.5, 0.5, 0.5, 0.5]], [-1, 0, [-0.5, -0.5, -0.5, 0.5]], [1, 0, [0.5, -0.5, 0.5, 0.5]]]) if (water.has((c[0] + dx) + "," + (c[1] + dy))) {
            o.push({ t: "L", c: "rgba(205,212,220,0.6)", w: 2, p }, { t: "L", c: "rgba(12,16,18,0.35)", w: 1, p: [p[0] - dx * 0.09, p[1] - dy * 0.09, p[2] - dx * 0.09, p[3] - dy * 0.09] });   // the lit lip, and its shadow on the floor
        }
    }
    // 2. what lies on it
    const rect = (r, fn) => { for (let x = Math.ceil(r[0] - 0.5); x <= r[2] - 0.5; x++) for (let y = Math.ceil(r[1] - 0.5); y <= r[3] - 0.5; y++) if (_fp.cells.has(x + "," + y)) fn(x, y, _fpCellOps(map, x, y), r); };
    for (const d of (F.decor || [])) {
        if (only && !nearO(_fpDecorBox(d))) continue;
        let col = d.colour || "#ffffff"; const k = d.kind; if (FAC_WALL_DECOR.has(k)) continue; if ((k === "hazard" || k === "lane" || k === "arrows") && facilityStyleRoom(d.room)) continue;   // (the style has a simple floor: no caution stripes, lane lines or arrows)
        const sty = facilityStyleRoom(d.room); if (sty && !_fpRoomStyle(d.room).dark) col = _fpStyleCol(k, col);   // (a dark room, the arena, keeps its own muted colours)   // (a styled room's decals are brought into its palette)   // (wall decor is drawn as items; "plate" is both a wall patch and a floor style)
        if (k === "rug") {   // a rectangle with a border two strokes wide
            rect(d.rect, (x, y, o, r) => { o.push({ t: "D", c: _fpRgba(col, 0.6), k: 0.0 });
                if (x - 0.5 < r[0] + 0.01) o.push({ t: "L", c: _fpRgba(d.border || "#ffd34d", 0.8), w: 2, p: [-0.42, -0.42, -0.42, 0.42] }); if (y - 0.5 < r[1] + 0.01) o.push({ t: "L", c: _fpRgba(d.border || "#ffd34d", 0.8), w: 2, p: [-0.42, -0.42, 0.42, -0.42] });
                if (x + 0.5 > r[2] - 0.01) o.push({ t: "L", c: _fpRgba(d.border || "#ffd34d", 0.8), w: 2, p: [0.42, -0.42, 0.42, 0.42] }); if (y + 0.5 > r[3] - 0.01) o.push({ t: "L", c: _fpRgba(d.border || "#ffd34d", 0.8), w: 2, p: [-0.42, 0.42, 0.42, 0.42] }); });
        } else if (k === "hazard") {   // yellow and black bands across a threshold
            rect(d.rect, (x, y, o) => { for (let i = 0; i < 4; i++) { const u0 = -0.5 + i * 0.25; o.push({ t: "P", c: i & 1 ? (sty ? "rgba(112,147,159,0.85)" : "rgba(20,20,24,0.78)") : _fpRgba(col === "#ffffff" ? "#ffd21a" : col, sty ? 0.92 : 0.8), p: [u0, -0.5, u0 + 0.25, -0.5, u0 + 0.25, 0.5, u0, 0.5] }); } });
        } else if (k === "plate" || k === "grate" || k === "panel_floor") {
            rect(d.rect, (x, y, o) => { const S = FP_FLOOR_STYLES[k === "grate" ? "grate" : "plate"], h = _fpHash(x, y); o.push({ t: "D", c: _fpRgba(S.base, 0.85) }); S.mark(h, o); });
        } else if (k === "tint") {   // a plain wash of colour over a rectangle: a puddle of light, a painted zone
            rect(d.rect, (x, y, o) => o.push({ t: "D", c: _fpRgba(col, d.a || 0.25) }));
        } else if (k === "lane") {   // a painted line (dashed if asked)
            const a = d.a, b = d.b, len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = d.dashed ? Math.floor(len / 1.0) : 1;
            for (let i = 0; i < n; i++) { const t0 = d.dashed ? i / n : 0, t1 = d.dashed ? (i + 0.55) / n : 1; _fpSeg(map, a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0, a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1, { c: _fpRgba(col === "#ffffff" ? "#ffd21a" : col, 0.75), w: d.w || 3 }, F); }
        } else if (k === "cables") {   // cables on the floor: a dark core and a bright thread
            for (let i = 0; i + 1 < d.path.length; i++) { const a = d.path[i], b = d.path[i + 1]; _fpSeg(map, a[0], a[1], b[0], b[1], { c: "rgba(8,10,14,0.9)", w: 4 }, F); _fpSeg(map, a[0], a[1], b[0], b[1], { c: _fpRgba(col === "#ffffff" ? "#ffb347" : col, 0.55), w: 1 }, F); }
        } else if (k === "ring") {   // a painted ring (a pad, a circle of light): short segments round it
            const R = d.radius, steps = Math.max(24, Math.round(R * 14));
            if (sty && d.glow) for (let x = Math.floor(d.at[0] - R); x <= Math.ceil(d.at[0] + R); x++) for (let y = Math.floor(d.at[1] - R); y <= Math.ceil(d.at[1] + R); y++) if (Math.hypot(x - d.at[0], y - d.at[1]) < R - 0.35 && _fp.cells.has(x + "," + y)) _fpCellOps(map, x, y).push({ t: "G", c: col, a: 0.16 });   // a flat glowing pad inside a glow ring
            for (let i = 0; i < steps; i++) { if (d.dashed && (i & 1)) continue; const a0 = i / steps * 6.2832, a1 = (i + 1) / steps * 6.2832; _fpSeg(map, d.at[0] + Math.cos(a0) * R, d.at[1] + Math.sin(a0) * R, d.at[0] + Math.cos(a1) * R, d.at[1] + Math.sin(a1) * R, { c: _fpRgba(col, d.a || 0.7), w: d.w || 2, glow: !!d.glow }, F); }
        } else if (k === "arrows") {   // chevrons along a line, pointing from a to b
            const a = d.a, b = d.b, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, n = Math.max(1, Math.floor(len / 1.6));
            for (let i = 0; i < n; i++) { const cx = a[0] + ux * (i + 0.5) * len / n, cy = a[1] + uy * (i + 0.5) * len / n, wx = -uy * 0.38, wy = ux * 0.38, tx = ux * 0.3, ty = uy * 0.3, c = { c: _fpRgba(col === "#ffffff" ? "#ffd21a" : col, 0.55), w: 2 };
                _fpSeg(map, cx - tx + wx, cy - ty + wy, cx + tx, cy + ty, c, F); _fpSeg(map, cx - tx - wx, cy - ty - wy, cx + tx, cy + ty, c, F); }
        } else if (k === "bridge_deck") {   // a steel bridge's grating (the sewers): bars across it, two stringers along it, its edge beams; nothing under them, so the water shows through
            const r = d.rect, along = (r[3] - r[1]) >= (r[2] - r[0]), L = (a, b, c2, d2, col, w) => along ? { t: "L", c: col, w, p: [a, b, c2, d2] } : { t: "L", c: col, w, p: [b, a, d2, c2] };
            for (const key of facilityRectCells(r)) { if (!_fp.cells.has(key)) continue; const [x, y] = key.split(",").map(Number), o = _fpCellOps(map, x, y);   // (its own tiles exactly: the tiles whose middles are inside it)
                for (let i = 0; i < 5; i++) { const t = -0.4 + i * 0.2; o.push(L(-0.5, t, 0.5, t, "rgba(14,18,24,0.96)", 3.2), L(-0.5, t - 0.035, 0.5, t - 0.035, "rgba(160,176,192,0.8)", 1)); }
                for (const u of [-0.17, 0.17]) o.push(L(u, -0.5, u, 0.5, "rgba(20,26,32,0.9)", 2.2));
                const side = along ? [x - 0.5 <= r[0] + 0.01, x + 0.5 >= r[2] - 0.01] : [y - 0.5 <= r[1] + 0.01, y + 0.5 >= r[3] - 0.01];
                if (side[0]) o.push(along ? { t: "P", c: "#4a5560", p: [-0.5, -0.5, -0.34, -0.5, -0.34, 0.5, -0.5, 0.5] } : { t: "P", c: "#4a5560", p: [-0.5, -0.5, 0.5, -0.5, 0.5, -0.34, -0.5, -0.34] });
                if (side[1]) o.push(along ? { t: "P", c: "#56626e", p: [0.34, -0.5, 0.5, -0.5, 0.5, 0.5, 0.34, 0.5] } : { t: "P", c: "#56626e", p: [-0.5, 0.34, 0.5, 0.34, 0.5, 0.5, -0.5, 0.5] });
            }
        } else if (k === "rails") {   // A RAILWAY TRACK (the subway's, build 2026-11-15c): two steel rails along the rectangle's long side on its middle line, timber sleepers across them every half tile
            const r = d.rect, along = (r[2] - r[0]) >= (r[3] - r[1]), mid = along ? (r[1] + r[3]) / 2 : (r[0] + r[2]) / 2, G = 0.36, S = 0.62;   // (G: half the gauge; S: half a sleeper's length; tiles)
            const L = (a, b, c2, d2, c, w) => along ? { t: "L", c, w, p: [a, b, c2, d2] } : { t: "L", c, w, p: [b, a, d2, c2] };
            for (const key of facilityRectCells(r)) { if (!_fp.cells.has(key)) continue; const [x, y] = key.split(",").map(Number), o = _fpCellOps(map, x, y), m = mid - (along ? y : x);   // (the middle line in the tile's own frame)
                const v0 = Math.max(-0.5, m - S), v1 = Math.min(0.5, m + S); if (v1 > v0) for (const t of [-0.25, 0.25]) o.push(L(t, v0, t, v1, "rgba(96,74,54,0.95)", 5));   // the sleepers
                for (const g of [-G, G]) { const v = m + g; if (v < -0.5 || v > 0.5) continue; o.push(L(-0.5, v, 0.5, v, "rgba(10,12,14,0.92)", 3.4), L(-0.5, v - 0.03, 0.5, v - 0.03, "rgba(196,204,212,0.9)", 1.4)); }   // the rails: a dark foot, a bright head
            }
        } else if (k === "platform_edge") {   // the yellow safety line along a platform's edge (the subway's, build 2026-11-15c): painted in a styled room too, unlike a lane
            _fpSeg(map, d.a[0], d.a[1], d.b[0], d.b[1], { c: _fpRgba(d.colour || "#ffcc33", 0.85), w: 7 }, F);
        } else if (k === "ice_sheet") {   // glassy ice over the floor (the Cold Storage's cave, the frost before its door): a pale blue glaze on every tile inside the outline, a sheen streak, now and then a crack
            const off = F.snapped ? 0.5 : 0, xs = d.path.map(q => q[0]), ys = d.path.map(q => q[1]);   // (the outline is unsnapped, the tiles are on the snapped grid: half a tile apart)
            for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)) + 1; x++) for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)) + 1; y++) {
                if (!_fp.cells.has(x + "," + y) || !facilityPointInPoly(x - off, y - off, d.path)) continue;
                const o = _fpCellOps(map, x, y), h = _fpHash(x, y);
                o.push({ t: "D", c: "rgba(165,222,248,0.42)" });
                if (h % 2) o.push({ t: "P", c: "rgba(255,255,255,0.24)", p: [-0.36, 0.1, -0.08, -0.18, 0.02, -0.08, -0.26, 0.2] });   // a sheen
                if (h % 5 === 0) o.push({ t: "L", c: "rgba(255,255,255,0.65)", w: 1, p: [-0.25, -0.3, 0.05, 0.02] }, { t: "L", c: "rgba(255,255,255,0.65)", w: 1, p: [0.05, 0.02, 0.3, -0.1] });   // a crack
                if (h % 7 === 0) o.push({ t: "C", c: "rgba(255,255,255,0.4)", u: ((h >>> 3) % 7 - 3) / 10, v: ((h >>> 6) % 7 - 3) / 10, r: 0.05 });
            }
        } else if (k === "stain" || k === "puddle" || k === "scorch") {   // an irregular mark: a few overlapping blots
            const R = d.radius, seed = _fpHash(Math.round(d.at[0] * 7), Math.round(d.at[1] * 7)), n = 5 + (seed % 4);
            for (let i = 0; i < n; i++) { const a = ((seed >>> i) % 628) / 100, rr = ((seed >>> (i + 3)) % 100) / 100 * R * 0.7, bx = d.at[0] + Math.cos(a) * rr, by = d.at[1] + Math.sin(a) * rr, br = R * (0.32 + ((seed >>> (i + 5)) % 40) / 100), cx = Math.round(bx), cy = Math.round(by);
                for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const tx = cx + dx, ty = cy + dy; if (!_fp.cells.has(tx + "," + ty) || Math.hypot(bx - tx, by - ty) > br + 0.75) continue; _fpCellOps(map, tx, ty).push({ t: "C", c: _fpRgba(col, (k === "puddle" ? 0.38 : k === "scorch" ? 0.38 : 0.34) * (sty ? 0.55 : 1)), u: bx - tx, v: by - ty, r: br, shine: k === "puddle" }); } }
        } else if (k === "papers" || k === "debris") {   // scattered sheets (or rubble)
            const seed = _fpHash(Math.round(d.at[0] * 5), Math.round(d.at[1] * 5)), n = d.n || 5;
            for (let i = 0; i < n; i++) { const bx = d.at[0] + (((seed >>> i) % 21) - 10) / 10 * (d.radius || 1), by = d.at[1] + (((seed >>> (i + 4)) % 21) - 10) / 10 * (d.radius || 1), cx = Math.round(bx), cy = Math.round(by); if (!_fp.cells.has(cx + "," + cy)) continue;
                const u = bx - cx, v = by - cy; _fpCellOps(map, cx, cy).push(k === "papers" ? { t: "P", c: i & 1 ? "rgba(225,225,215,0.75)" : "rgba(200,215,230,0.7)", p: [u - 0.09, v - 0.06, u + 0.09, v - 0.1, u + 0.1, v + 0.06, u - 0.08, v + 0.09] } : { t: "C", c: i & 1 ? "rgba(88,92,104,0.85)" : "rgba(62,66,78,0.85)", u, v, r: 0.05 + (i % 3) * 0.03 }); }
        } else if (k === "light") {   // a pool of light: every tile within the radius is warmed, most at the middle
            const R = d.radius, a = d.a || 0.2, fl = d.flicker ? 1 + (_fpHash(Math.round(d.at[0]), Math.round(d.at[1])) % 7) : 0;
            for (let x = Math.floor(d.at[0] - R); x <= Math.ceil(d.at[0] + R); x++) for (let y = Math.floor(d.at[1] - R); y <= Math.ceil(d.at[1] + R); y++) { const q = Math.hypot(x - d.at[0], y - d.at[1]) / R; if (q >= 1 || !_fp.cells.has(x + "," + y) || solid.has(x + "," + y)) continue; _fpCellOps(map, x, y).push({ t: "G", c: col, a: a * 0.6 * Math.pow(1 - q, 1.4), fl }); }
        }
    }
    } finally { _fpOpsOnly = null; _FP_OPS_SINK.length = 0; }
    if (only) return { map, under };
    _fp.underOps = under; if (_fp.spr) for (const c of _fp.spr.values()) if (c) c.width = c.height = 0; _fp.spr = new Map(); _fp.sprPx = 0;   // (the old pictures released: build 2026-11-15a)
    return map;
}
// the box a floor decor can paint into (its rectangle, its points, its path; a mark round a point reaches out by its radius and a little more), or null when it says nothing of where it is
function _fpDecorBox(d) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; const add = (p, r) => { if (!Array.isArray(p) || !Number.isFinite(p[0])) return; r = r || 0; x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); };
    if (d.rect) { add([d.rect[0], d.rect[1]]); add([d.rect[2], d.rect[3]]); }
    add(d.at, (d.radius || 0) * 1.5 + 1.5); add(d.a); add(d.b); if (Array.isArray(d.path)) for (const p of d.path) add(p);
    return x0 === Infinity ? null : [x0 - 1, y0 - 1, x1 + 1, y1 + 1];
}
// THE FLOOR UNDER A MOVED PROP (js/facilityplay.js facilitySolidMove): the cells that changed, built again exactly as the whole floor is built (the covering, the decals, the light: a cell it leaves is
// painted as if it had never stood there, one it covers keeps its paint under it), and their cached tile pictures let go; the rest of the floor is kept as it was
function facilityFloorRedo(keys) {
    if (!_fp || !_fp.F || !_fp.floorOps || !keys || !keys.size) return;
    const got = _fpFloorBuild(_fp.F, keys);
    if (!_fp.underOps) _fp.underOps = new Map();
    for (const k of keys) {
        _fp.floorOps.delete(k); _fp.underOps.delete(k);
        if (got.map.has(k)) _fp.floorOps.set(k, got.map.get(k));
        if (got.under.has(k)) _fp.underOps.set(k, got.under.get(k));
        if (_fp.spr) { _fpSprDrop(k); _fpSprDrop("u" + k); }
    }
}
// FILL CELLS: floor that is not walkable but must be there, so no black shows where a wall meets the floor. A cell that a room only partly covers (the arena's rock edge is diagonal) gets
// the room's floor, which runs in under the wall and is hidden by it; and the pocket of void behind the arena's north rock (between the rock teeth and the hallway) gets the arena's floor too.
// (Only walls the camera sees the arena in front of are filled behind: the void beyond the south and east rock is in front of those walls and stays empty.)
function _fpFillCells(F, solid) {
    const out = new Map(), have = _fp.cells, b = F.bounds, PX = FP_ELEV_PX;
    for (let x = Math.floor(b.minX) - 1; x <= Math.ceil(b.maxX) + 1; x++) for (let y = Math.floor(b.minY) - 1; y <= Math.ceil(b.maxY) + 1; y++) {
        const k = x + "," + y; if (have.has(k) || solid.has(k)) continue;
        for (const [dx, dy] of [[0, 0], [0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) { const r = facilityRoomAt(x + dx, y + dy, F); if (r) { out.set(k, { x, y, room: r.id, base: facilityHeightAt(x + dx, y + dy, F) * PX }); break; } }
    }
    for (const w of F.walls) {
        if (w.room !== "arena" || w.kind !== "rock" || w.window) continue;
        const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; let nx = uy, ny = -ux; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
        const mx = (w.a[0] + w.b[0]) / 2, my = (w.a[1] + w.b[1]) / 2, face = facilityRoomAt(mx + nx * 0.4, my + ny * 0.4, F); if (!face || face.id !== "arena") continue;   // the camera sees the arena in front of this wall
        for (let x = Math.floor(Math.min(w.a[0], w.b[0]) - 3.5); x <= Math.ceil(Math.max(w.a[0], w.b[0]) + 3.5); x++) for (let y = Math.floor(Math.min(w.a[1], w.b[1]) - 3.5); y <= Math.ceil(Math.max(w.a[1], w.b[1]) + 3.5); y++) {
            const k = x + "," + y; if (have.has(k) || solid.has(k) || out.has(k) || facilityRoomAt(x, y, F)) continue;
            const t = (x - w.a[0]) * ux + (y - w.a[1]) * uy, sd = -((x - mx) * nx + (y - my) * ny); if (!(t > -0.5 && t < L + 0.5 && sd > 0 && sd <= 3)) continue;
            if (_fpPocketBacked(x, y, nx, ny, F)) out.set(k, { x, y, room: "arena", base: facilityRoomHeight("arena", F) * PX, pocket: true });
        }
    }
    // a cell a room only partly covers is cut to the room's outline, so its floor stops at the edge: past an edge the camera sees side-on (the Cold Storage's cave, south-west) nothing hides it, and a pale
    // floor would show as teeth in the void. (Not beside the pocket: there the floor goes on behind the rock on purpose.)
    for (const f of out.values()) {
        if (f.pocket) continue;
        let byPocket = false; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const n = out.get((f.x + dx) + "," + (f.y + dy)); if (n && n.pocket) byPocket = true; }
        if (!byPocket) f.clip = _fpClipSquare(F.byId.get(f.room).poly, f.x, f.y, 0.52);   // (a hair over half a tile: it still overlaps the tiles beside it, so no seam shows)
    }
    return out;
}
// a pocket is floored only where another room lies behind it, within 3 tiles (back from the rock, or north): the hallway behind the north rock. Behind the west rock there is only void, and its floor
// floated in it beside the Armory's door (the owner, 2026-11-09: "a floor that is kind of strangely positioned behind the door")
function _fpPocketBacked(x, y, nx, ny, F) {
    for (let t = 0.5; t <= 3; t += 0.5) for (const [dx, dy] of [[-nx, -ny], [0, -1]]) { const r = facilityRoomAt(x + dx * t, y + dy * t, F); if (r && r.id !== "arena") return true; }
    return false;
}
// the part of a polygon inside the square of half-side h round (cx, cy) (Sutherland-Hodgman, one side of the square at a time)
function _fpClipSquare(poly, cx, cy, h) {
    let pts = poly;
    for (const [ax, sg] of [[0, -1], [0, 1], [1, -1], [1, 1]]) {
        const lim = (ax ? cy : cx) + sg * h, inside = q => sg < 0 ? q[ax] >= lim : q[ax] <= lim, out = [];
        for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ia = inside(a); if (ia) out.push(a); if (ia !== inside(b)) { const t = (lim - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
        pts = out; if (!pts.length) break;
    }
    return pts;
}
function _fpFillItems() { const items = []; for (const [k, f] of _fp.fills) items.push({ type: "fp", fp: "fill", x: f.x, y: f.y, base: f.base, depth: f.x + f.y - 1.5, room: f.room, key: k, clip: f.clip }); return items; }
function _fpDrawFill(it) {
    if (it.clip) { ctx.save(); ctx.beginPath(); it.clip.forEach((q, i) => { const p = _fpP(q[0], q[1], 0); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.clip(); _fpDrawFillTile(it); ctx.restore(); return; }
    _fpDrawFillTile(it);
}
function _fpDrawFillTile(it) {
    const c = _fpP(it.x, it.y, 0), dist = Math.hypot(it.x - player.visualX, it.y - player.visualY);
    const spr = typeof _floorTileSprite === "function" ? _floorTileSprite(Math.round(dist / FLOOR_DIST_STEP)) : null;
    if (spr) ctx.drawImage(spr, c[0] - TILE_W - 1, c[1] - TILE_H - 1); else { ctx.fillStyle = "#0d1424"; ctx.beginPath(); ctx.moveTo(c[0], c[1] - TILE_H); ctx.lineTo(c[0] + TILE_W, c[1]); ctx.lineTo(c[0], c[1] + TILE_H); ctx.lineTo(c[0] - TILE_W, c[1]); ctx.closePath(); ctx.fill(); }
    const ops = _fp.floorOps && _fp.floorOps.get(it.key); if (ops) _fpDrawOps(ops, c[0], c[1], it.key);
    if (typeof _fpTileLight === "function") { const lv = _fpTileLight(it.x, it.y, it.room); if (ops) _fpDarkTileOver(c[0], c[1], lv); else if (lv < 0.98) _fpDarkTile(c[0], c[1], lv); }   // (its sprite already as dark as a lit room: js/facilitystyle.js)
}
// ROCK: a wall of kind rock is a rock formation, not a thin wall: a brown face with strata, boulders and cracks, and a ragged rocky top edge. Nothing here depends on where the player is: walls
// never react to the player. A BACK wall (the camera sees the arena in front of it: the north rock) stands 120-170 px with a ragged skyline and a shadowed, overhanging top; a FRONT wall (the arena is
// behind it: the south and east rock) keeps a lower 70-130 px skyline, and the rock carries on DOWN below its base, fading to black, so the void beyond it is rock too.
const FP_ROCK_DOWN = 170;
// ROUNDED ROCK (the owner, 2026-11-09, of the rock by the Cold Storage door: "it looks really jank. You need to make it to where the wall bends in, the cave wall bends in with a circular sort of look,
// rounded off sort of look. And then just fix it up all around"; then "Rock curves into the alcove"): where two rock pieces meet at a bend, each stops short of the corner (FP_ROCK_ROUND.t) and a curved
// stretch of rock face sweeps round between them (a "rockbend" item of its own, in the depth order), its lip, its roof and its cliff carried round. A run's END stays flush with what it meets (rounded,
// it opened a gap against the wall or door beside it). A short run of rock between two back rock pieces whose camera-facing side is solid rock (a notch's side seen from behind: the Cold Storage alcove's
// east side) is drawn as back rock too, tall, its roof running back like theirs, so the rock round the alcove is one mass (the owner: "the right side still needs work"; drawn low with a lid, it was a slab).
// Built on the preview ?rock=round in builds 2026-11-09oo and pp; approved in the game ("Approve it for everyone"), for everyone since 2026-11-09qq, with the Cold Storage alcove's sides rock in the map.
const FP_ROCK_ROUND = { t: 0.45, seg: 8 };   // a bend's inset along each piece (tiles; at most nearly all of a piece, half of one bent at both ends), points on its curve (the agent's numbers, provisional)
function _fpRockHAt(hs, u) { return u < 0.5 ? hs[0] + (hs[1] - hs[0]) * u * 2 : hs[1] + (hs[2] - hs[1]) * (u * 2 - 1); }   // a rock piece's height at u (0 at a, 1 at b)
function _fpRockWallH(it) { return FP_WALL_H + Math.max(0, (it.base2 || it.base || 0) - (it.base || 0)); }
function _fpRockNormal(it) { const dx = it.b[0] - it.a[0], dy = it.b[1] - it.a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; } return [nx, ny]; }   // (its camera-facing side)
// each rock piece's two ends: a BEND with the next piece (both stop short; a bend item sweeps round), or not (the end of a run, or straight on: nothing)
function _fpRockJoints(items) {
    const R = FP_ROCK_ROUND, key = p => Math.round(p[0] * 1000) + "," + Math.round(p[1] * 1000), at = new Map();
    for (const it of items) if (it.fp === "wall" && it.kind === "rock") for (const e of ["a", "b"]) { const k = key(it[e]); if (!at.has(k)) at.set(k, []); at.get(k).push({ it, e }); }
    const into = (it, e) => { const p = it[e], q = e === "a" ? it.b : it.a, L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / L, (q[1] - p[1]) / L, L]; };
    const other = (it, e) => { const l = at.get(key(it[e])) || []; const o = l.find(x => x.it !== it); return o ? o.it : null; };
    // (a NOTCH'S SIDE seen from behind: a short straight run of front rock, up to 2 tiles, with back rock at both its ends: back rock, its roof as theirs)
    const along = (it, o) => Math.abs((it.b[0] - it.a[0]) * (o.b[1] - o.a[1]) - (it.b[1] - it.a[1]) * (o.b[0] - o.a[0])) < 1e-6;
    for (const list of at.values()) for (const { it } of list) {
        if (it.back || it._notch) continue;
        const run = [it], ends = [];
        for (const e of ["a", "b"]) { let cur = it, ce = e; for (let n = 0; n < 4; n++) { const o = other(cur, ce); if (!o || o.back || !along(cur, o)) { ends.push(o); break; } run.push(o); ce = key(o.a) === key(cur[ce]) ? "b" : "a"; cur = o; if (n === 3) ends.push(null); } }
        if (run.length <= 4 && ends.length === 2 && ends.every(o => o && o.back)) for (const p of run) { p.back = true; p._notch = true; p.cap = _fpRockBackCap(p); }
    }
    const bent = list => { if (list.length !== 2) return false; const [P, Q] = list, u = into(P.it, P.e), w = into(Q.it, Q.e); return u[0] * w[0] + u[1] * w[1] >= -0.985; };   // (not straight on)
    for (const list of at.values()) if (bent(list)) for (const { it } of list) it._bends = (it._bends || 0) + 1;
    const lim = (it, L) => L * (it._bends > 1 ? 0.475 : 0.95);   // (a piece bent at both ends leaves room for both)
    for (const list of at.values()) {
        if (!bent(list)) continue;
        const [P, Q] = list, u = into(P.it, P.e), w = into(Q.it, Q.e);
        const t = Math.min(R.t, lim(P.it, u[2]), lim(Q.it, w[2])), K = P.it[P.e];
        (P.it.round || (P.it.round = {}))[P.e] = { t }; (Q.it.round || (Q.it.round = {}))[Q.e] = { t };
        items.push({ type: "fp", fp: "rockbend", kind: "rock", P: P.it, Pe: P.e, Q: Q.it, Qe: Q.e, K, s0: [K[0] + u[0] * t, K[1] + u[1] * t], s1: [K[0] + w[0] * t, K[1] + w[1] * t],
            room: P.it.room, lroom: P.it.lroom, base: P.it.base || 0, x: K[0], y: K[1], depth: Math.max(P.it.depth, Q.it.depth) + 0.001 });
    }
}
// A CURVED STRETCH OF ROCK FACE (a bend, or a run's rounded end): pts the floor line (world x, y), hs its heights, back its style, lits its shading at its two ends, far(i) the far edge of its roof at
// point i (or null: no roof). One face polygon under one gradient, shaded across by a second, the cliff below a front one, the roof, the lip: a handful of canvas calls, whatever its length.
function _fpRockCurve(pts, hs, back, lit0, lit1, far) {
    const n = pts.length, P = (i, z) => _fpP(pts[i][0], pts[i][1], z), bot = pts.map((p, i) => P(i, 0)), top = pts.map((p, i) => P(i, hs[i]));
    let ty = 1e9, by = -1e9, lx = 1e9, rx = -1e9; for (let i = 0; i < n; i++) { ty = Math.min(ty, top[i][1]); by = Math.max(by, bot[i][1]); lx = Math.min(lx, bot[i][0]); rx = Math.max(rx, bot[i][0]); }
    const face = bot.concat(top.slice().reverse());
    if (!back) { const g = ctx.createLinearGradient(0, by, 0, by + FP_ROCK_DOWN); g.addColorStop(0, _fpShade("#4a413b", (lit0 + lit1) / 2)); g.addColorStop(1, "#0e0b0a"); _fpQuad(bot.concat(pts.map((p, i) => P(n - 1 - i, -FP_ROCK_DOWN))), g, null); }   // the cliff below it
    const g = ctx.createLinearGradient(0, ty, 0, by); if (back) { g.addColorStop(0, "#1c1714"); g.addColorStop(0.22, "#38302b"); g.addColorStop(1, "#4a413b"); } else { g.addColorStop(0, "#403731"); g.addColorStop(1, "#4a413b"); }
    _fpQuad(face, g, g, 1);
    const xl = bot[0][0] <= bot[n - 1][0] ? 0 : n - 1, sl = ctx.createLinearGradient(lx, 0, Math.max(rx, lx + 1), 0), dl = 1 - (xl === 0 ? lit0 : lit1), dr = 1 - (xl === 0 ? lit1 : lit0);   // (shaded across, from one end's light to the other's)
    sl.addColorStop(0, "rgba(0,0,0," + Math.max(0, dl).toFixed(3) + ")"); sl.addColorStop(1, "rgba(0,0,0," + Math.max(0, dr).toFixed(3) + ")"); if (dl > 0.01 || dr > 0.01) _fpQuad(face, sl, null);
    if (far) {   // its roof, a flat rock top running back from its lip
        const fr = pts.map((p, i) => { const f = far(i); return f ? _fpP(f[0], f[1], hs[i]) : null; }); if (fr.every(Boolean)) {
            const cg = ctx.createLinearGradient(0, Math.min(...fr.map(p => p[1])), 0, Math.max(...top.map(p => p[1]))); cg.addColorStop(0, _fpShade("#352d28", lit0)); cg.addColorStop(1, _fpShade("#5a4f47", lit1));
            _fpQuad(top.concat(fr.slice().reverse()), cg, cg, 1); } }
    _fpWallGradCurve(bot, back);
    ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(10,6,4,0.6)"; ctx.lineWidth = 2.6; ctx.beginPath(); top.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] - 1) : ctx.moveTo(p[0], p[1] - 1)); ctx.stroke();
    ctx.strokeStyle = "rgba(255,236,212," + (0.3 * (lit0 + lit1) / 2).toFixed(3) + ")"; ctx.lineWidth = 1.6; ctx.beginPath(); top.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + 1.5) : ctx.moveTo(p[0], p[1] + 1.5)); ctx.stroke(); ctx.lineJoin = "miter";   // the lip, carried round
}
function _fpWallGradCurve(bot, back) {   // the dark at the foot of a curved stretch, as along a straight piece's (a band 26 px up from the floor)
    const g = ctx.createLinearGradient(0, Math.max(...bot.map(p => p[1])), 0, Math.min(...bot.map(p => p[1])) - 26); g.addColorStop(0, back ? "rgba(0,0,0,0.45)" : "rgba(0,0,0,0.3)"); g.addColorStop(1, "rgba(0,0,0,0)");
    _fpQuad(bot.concat(bot.slice().reverse().map(p => [p[0], p[1] - 26])), g, null);
}
// the top of a plain wall built into the rock (_fpInRock): the rock's roof (its colours, as _fpDrawRock's cap: darker away from the camera), a dark crease along its far edge (p0 p1 its near edge, p2 p3 far)
function _fpRockSlab(p0, p1, p2, p3) {
    const y0 = Math.min(p0[1], p1[1], p2[1], p3[1]), y1 = Math.max(p0[1], p1[1], p2[1], p3[1]), g = ctx.createLinearGradient(0, y0, 0, Math.max(y1, y0 + 1)); g.addColorStop(0, "#352d28"); g.addColorStop(1, "#5a4f47");
    _fpQuad([p0, p1, p2, p3], g, g, 1);
    ctx.strokeStyle = "rgba(10,6,4,0.55)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p3[0], p3[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
}
// the far edge of a rock piece's roof at a point on its lip (the roof runs back from the lip: a back wall's north to the wall behind it, a front wall's 1 tile into the rock), or null if it has no roof
function _fpRockFar(it, u, p) {
    const c = it.cap; if (!c) return null;
    if (c.da === undefined) { const n = _fpRockNormal(it); return [p[0] - n[0] * c.d, p[1] - n[1] * c.d]; }
    return [p[0], p[1] - (c.da + (c.db - c.da) * u)];
}
function _fpRockU(it, p) { const dx = it.b[0] - it.a[0], dy = it.b[1] - it.a[1], L2 = dx * dx + dy * dy || 1; return Math.max(0, Math.min(1, ((p[0] - it.a[0]) * dx + (p[1] - it.a[1]) * dy) / L2)); }
// a bend's roof at its two ends, from its pieces' (o0, o1: each the offset from the lip to the far edge, or null): it runs back as far as the pieces' do; where one piece has none, as far as the other's.
// A north-south piece's roof, run north along its own line, is all but nothing deep: it counts as none, or the roof pinched to a point at the corner and stuck out as a hook beside the Cold Storage's door
// (the owner's screenshot, 2026-11-09)
function _fpBendRoof(o0, o1) { const some = o => o && Math.hypot(o[0], o[1]) >= 0.15 ? o : null; return [some(o0) || some(o1), some(o1) || some(o0)]; }
// A BEND: a curve from where one piece stops to where the other starts, round its corner (a quadratic curve: it meets both pieces along their own line), its heights from theirs
function _fpDrawRockBend(it) {
    if (typeof caveWallsOn === "function" && caveWallsOn()) return;   // (the modelled walls' preview draws its own)
    const P = it.P, Q = it.Q, hP = _fpRockHeights(P, _fpRockWallH(P)), hQ = _fpRockHeights(Q, _fpRockWallH(Q)), uP = _fpRockU(P, it.s0), uQ = _fpRockU(Q, it.s1), uK = it.Pe === "a" ? 0 : 1;
    const h0 = _fpRockHAt(hP, uP), h1 = _fpRockHAt(hQ, uQ), hK = (_fpRockHAt(hP, uK) + _fpRockHAt(hQ, it.Qe === "a" ? 0 : 1)) / 2, N = FP_ROCK_ROUND.seg, pts = [], hs = [];
    for (let i = 0; i < N; i++) { const s = i / (N - 1), a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, c = s * s; pts.push([a * it.s0[0] + b * it.K[0] + c * it.s1[0], a * it.s0[1] + b * it.K[1] + c * it.s1[1]]); hs.push(a * h0 + b * hK + c * h1); }
    const fP = P.cap ? _fpRockFar(P, uP, it.s0) : null, fQ = Q.cap ? _fpRockFar(Q, uQ, it.s1) : null, o0 = fP ? [fP[0] - it.s0[0], fP[1] - it.s0[1]] : null, o1 = fQ ? [fQ[0] - it.s1[0], fQ[1] - it.s1[1]] : null;
    const [oa, ob] = _fpBendRoof(o0, o1);
    const far = oa ? (i => { const s = i / (N - 1); return [pts[i][0] + oa[0] * (1 - s) + ob[0] * s, pts[i][1] + oa[1] * (1 - s) + ob[1] * s]; }) : null;
    _fpRockCurve(pts, hs, !!P.back, P.lit || 1, Q.lit || 1, far);
}
// a BACK rock piece's CAP: the rock's top surface is ONE roof running back (north, away from the camera) from the rock to the wall behind it; each end finds its own distance, so neighbouring pieces share an
// edge and the roof is smooth (null: nothing behind it within 4 tiles)
function _fpRockBackCap(it) {
    const march = (px, py) => { for (let t = 0.1; t <= 4.2; t += 0.2) { const q = facilityRoomAt(px, py - t, _fp.F); if (q) { let lo = Math.max(0, t - 0.2), hi = t; for (let i = 0; i < 4; i++) { const mid = (lo + hi) / 2; if (facilityRoomAt(px, py - mid, _fp.F)) hi = mid; else lo = mid; } return { d: hi, room: q }; } } return null; };
    const ea = march(it.a[0], it.a[1]), eb = march(it.b[0], it.b[1]), em = march((it.a[0] + it.b[0]) / 2, (it.a[1] + it.b[1]) / 2), ref = em || ea || eb;
    if (ref) { const same = ref.room.id === it.room, da = ea ? (same ? Math.min(ea.d, 0.5) : ea.d) : ref.d, db = eb ? (same ? Math.min(eb.d, 0.5) : eb.d) : ref.d; if (Math.max(da, db) >= 0.15 || same) return { da, db, zb: null }; }   // (the roof is flat at the rock's own height, so the wall behind it and its corner posts rise above it)
    return null;
}
function _fpRockSides(items) {
    _fpRockStubs(items);   // (a lone stub of rock keeps the rock's own height)
    for (const it of items) {
        if (it.fp !== "wall" || it.kind !== "rock") continue;
        const dx = it.b[0] - it.a[0], dy = it.b[1] - it.a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
        const face = facilityRoomAt(it.x + nx * 0.4, it.y + ny * 0.4, _fp.F); it.back = !!face && face.id === it.room; it.lit = nx > ny ? 1 : 0.8; it.depth = it.x + it.y + 0.02;   // (after a steel wall on the same line)
        // the rock beside the ends of the observation deck's glass rises to the deck's wall top, so no gap shows between the deck and the rock (it tapers back to its own height within 1.5 tiles)
        if (!_fp.glassEnds) { const Ws = _fp.F.windows.filter(w => /^deck_window_arena/.test(w.id)), A = _fp.F.byId.get("arena"), D = _fp.F.byId.get("observation_deck"); _fp.glassEnds = Ws.reduce((l, w) => l.concat([w.a, w.b]), []); _fp.deckRise = D && A ? (facilityRoomHeight("observation_deck", _fp.F) - facilityRoomHeight("arena", _fp.F)) * FP_ELEV_PX + FP_WALL_H + 6 : 0; }
        const wd = (px, py) => { let d = 9; for (const e of _fp.glassEnds) d = Math.min(d, Math.hypot(px - e[0], py - e[1])); return Math.max(0, 1 - d / 1.5); };
        it.dk = _fp.glassEnds.length && !it.stub ? [wd(it.a[0], it.a[1]), wd((it.a[0] + it.b[0]) / 2, (it.a[1] + it.b[1]) / 2), wd(it.b[0], it.b[1])] : null; if (it.dk && !(it.dk[0] || it.dk[1] || it.dk[2])) it.dk = null;   // (a lone stub: none)
        if (it.stub) { const r = facilityRoomAt(it.x, it.y - 2, _fp.F) || facilityRoomAt(it.x, it.y - 3, _fp.F); if (r && r.id !== it.room) it.lo = Math.max(0, facilityRoomHeight(r.id, _fp.F) * FP_ELEV_PX - (it.base || 0)) + FP_WALL_H + 6; }   // (a stub stands at least as tall as the walls of the room behind it, so their tops do not show over it; that room two tiles back, or three behind a wall two tiles thick: the arena's north wall since build 2026-11-16e)
        it.cap = it.back ? _fpRockBackCap(it) : { d: 1.0, nx, ny, zb: null };   // a front wall's cap is the thickness of the rock, 1 tile, running back toward the arena
    }
    _fpRockJoints(items);   // (the rounded rock: its bends)
    _fpInRock(items); _fpUnderRock(items);   // (the tops of the walls built into the rock, and of the walls under its roof)
}
// THE WALL PIECES' RUNS: each run of pieces of one room, one kind (`same`), joined end to end, with the pieces met at its two tips (the pieces of other runs at a tip that is no other piece of its own)
function _fpWallRuns(items, same) {
    const key = p => Math.round(p[0] * 1000) + "," + Math.round(p[1] * 1000), at = new Map(), runs = [], seen = new Set();
    for (const it of items) if (it.fp === "wall") for (const e of [it.a, it.b]) { const k = key(e); if (!at.has(k)) at.set(k, []); at.get(k).push(it); }
    for (const r0 of items) {
        if (r0.fp !== "wall" || !same(r0) || seen.has(r0)) continue;
        const run = [], st = [r0]; seen.add(r0);
        while (st.length) { const w = st.pop(); run.push(w); for (const e of [w.a, w.b]) for (const o of at.get(key(e)) || []) if (o.room === w.room && same(o) && !seen.has(o)) { seen.add(o); st.push(o); } }
        const n = new Map(); for (const w of run) for (const e of [w.a, w.b]) { const k = key(e); n.set(k, (n.get(k) || 0) + 1); }
        const tips = [...n].filter(e => e[1] === 1).map(e => (at.get(e[0]) || []).filter(o => run.indexOf(o) < 0));
        runs.push({ run, tips, len: run.reduce((s, w) => s + Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), 0) });
    }
    return runs;
}
// A LONE STUB OF ROCK: a run of rock a tile long or less with walls, not rock, at both its tips (the arena's north-west corner, between the observation deck's glass and the steps' alcove) rose to the deck's
// top like the rock beside the deck's glass, and stood up alone as a chimney (the owner's screenshot of the Main Hallway, 2026-11-09: "a few spots where the geometry just doesn't look right"): it keeps the
// rock's own height (`stub`: no rise, below)
function _fpRockStubs(items) {
    for (const r of _fpWallRuns(items, it => it.kind === "rock")) if (r.len <= 1.01 && r.tips.length === 2 && r.tips.every(t => t.some(o => o.kind !== "rock"))) for (const w of r.run) w.stub = true;
}
// PLAIN WALLS BUILT INTO THE ROCK: a short run of plain wall (4 tiles or less) with rock at both its tips (the arena's door alcoves: the Cold Storage's door wall, the Armory's alcove) has the rock's roof for its
// top, not a lab wall's pale one, which read as a floor behind the Armory's door (the owner, 2026-11-09: "a floor that is kind of strangely positioned behind the door"). `inRock`: js/facilitystyle.js _fpStyleWall
function _fpInRock(items) {
    for (const r of _fpWallRuns(items, it => it.kind === "wall" && !it.win && !it.scaffold && !it.support)) if (r.len <= 4.01 && r.tips.length === 2 && r.tips.every(t => t.some(o => o.kind === "rock"))) for (const w of r.run) w.inRock = true;
}
// A WALL'S TOP UNDER THE ROCK'S ROOF: a wall whose slab lies under a back rock piece's roof, and which is drawn after that piece (the hallway's wall at the east corner of the Cold Storage's alcove: the two
// sort level), drew its pale slab on the rock's roof, though it is lower, inside the rock (the owner's screenshot, 2026-11-09): its slab is not drawn (`underRock`: js/facilitystyle.js _fpStyleWall)
function _fpUnderRock(items) {
    const roofs = items.filter(it => it.fp === "wall" && it.kind === "rock" && it.back && it.cap && it.cap.da !== undefined && Math.abs(it.b[0] - it.a[0]) > 1e-6 && Math.max(it.cap.da, it.cap.db) > 0.15);
    const inRoof = (r, x, y) => { const u = (x - r.a[0]) / (r.b[0] - r.a[0]); if (u < 0 || u > 1) return false; const ly = r.a[1] + (r.b[1] - r.a[1]) * u, d = r.cap.da + (r.cap.db - r.cap.da) * u; return y <= ly + 1e-6 && y >= ly - d; };
    for (const it of items) {
        if (it.fp !== "wall" || it.kind === "rock" || it.kind === "glass") continue;
        const n = _fpRockNormal(it), m = it.out || -1, dep = it.depth !== undefined ? it.depth : it.x + it.y;
        for (const u of [0.25, 0.75]) for (const s of [0.3, 0.7]) {
            const sx = it.a[0] + (it.b[0] - it.a[0]) * u + n[0] * m * FP_WALL_T * s, sy = it.a[1] + (it.b[1] - it.a[1]) * u + n[1] * m * FP_WALL_T * s;   // (a point of its slab)
            for (const r of roofs) if (Math.abs(r.x - sx) < 1.5 && Math.abs(r.y - sy) < 2.5 && r.depth < dep && inRoof(r, sx, sy)) { it.underRock = true; break; }
            if (it.underRock) break;
        }
    }
}
// the heights (px) of a rock wall piece at its two ends and its middle: a ragged skyline, the same for every piece at the same place
function _fpRockHeights(it, H) {
    const hs = _fpRockHeightsBase(it, H); if (it.lo) return hs.map(h => Math.max(h, it.lo));   // (a lone stub: _fpRockStubs)
    if (!it.dk) return hs;
    const top = _fp.deckRise + 14 + _fpHash(Math.round(it.a[0] * 4), Math.round(it.a[1] * 4)) % 12; return hs.map((h, i) => h + Math.max(0, top - h) * it.dk[i]);   // rock beside the deck's glass rises to the deck's wall top
}
function _fpRockHeightsBase(it, H) {
    const ext = H - FP_WALL_H, j = (x, y, m) => _fpHash(Math.round(x * 4), Math.round(y * 4)) % m, mx = (it.a[0] + it.b[0]) / 2, my = (it.a[1] + it.b[1]) / 2;
    if (it.low) { const r = it.back ? 30 : 20; return [ext + r + j(it.a[0], it.a[1], 10), ext + r + 4 + j(mx, my, 12), ext + r + j(it.b[0], it.b[1], 10)]; }   // A LOW RIM (rock_low, the Nest's tunnels and caves: docs/DOMAINS.md, draft 8 A): you always see into a tunnel
    if (it.back) return [ext + 120 + FP_WALL_X + j(it.a[0], it.a[1], 40), ext + 120 + FP_WALL_X + j(mx, my, 50), ext + 120 + FP_WALL_X + j(it.b[0], it.b[1], 40)];
    return [ext + 70 + FP_WALL_X + j(it.a[0], it.a[1], 40), ext + 70 + FP_WALL_X + j(mx, my, 60), ext + 70 + FP_WALL_X + j(it.b[0], it.b[1], 40)];
}
function _fpDrawRock(it, H) {
    const back = !!it.back, lit = it.lit || 1, hs = _fpRockHeights(it, H), rd = it.round, L = rd ? Math.hypot(it.b[0] - it.a[0], it.b[1] - it.a[1]) || 1 : 1;
    // (the rounded rock, FP_ROCK_ROUND: an end at a bend stops short; the bend item is drawn round the corner)
    const ua = rd && rd.a ? (rd.a.t || 0) / L : 0, ub = rd && rd.b ? 1 - (rd.b.t || 0) / L : 1, um = (ua + ub) / 2, ha = _fpRockHAt(hs, ua), hm = _fpRockHAt(hs, um), hb = _fpRockHAt(hs, ub);
    const P = (u, z) => _fpP(it.a[0] + (it.b[0] - it.a[0]) * u, it.a[1] + (it.b[1] - it.a[1]) * u, z);
    const a0 = P(ua, 0), b0 = P(ub, 0), a1 = P(ua, ha), m1 = P(um, hm), b1 = P(ub, hb), ty = Math.min(a1[1], m1[1], b1[1]), by = Math.max(a0[1], b0[1]);
    if (!back) { const g = ctx.createLinearGradient(0, by, 0, by + FP_ROCK_DOWN); g.addColorStop(0, _fpShade("#4a413b", lit)); g.addColorStop(1, "#0e0b0a"); _fpQuad([a0, b0, P(ub, -FP_ROCK_DOWN), P(ua, -FP_ROCK_DOWN)], g, null); }   // the cliff below it
    const g = ctx.createLinearGradient(0, ty, 0, by); if (back) { g.addColorStop(0, "#1c1714"); g.addColorStop(0.22, _fpShade("#38302b", lit)); g.addColorStop(1, _fpShade("#4a413b", lit)); } else { g.addColorStop(0, _fpShade("#403731", lit)); g.addColorStop(1, _fpShade("#4a413b", lit)); }   // (a back wall's top is in shadow: it overhangs)
    _fpQuad([a0, b0, b1, m1, a1], g, g, 1);
    if (it.cap) {   // the 3-D cap: the top of the rock, a flat rock roof running back to the wall behind it
        const c = it.cap, back = (u, z) => c.da === undefined ? _fpP(it.a[0] + (it.b[0] - it.a[0]) * u - c.nx * c.d, it.a[1] + (it.b[1] - it.a[1]) * u - c.ny * c.d, z === null ? 0 : z) : _fpP(it.a[0] + (it.b[0] - it.a[0]) * u, it.a[1] + (it.b[1] - it.a[1]) * u - (c.da + (c.db - c.da) * u), z === null ? 0 : z), zb = c.zb === null ? null : c.zb;
        const A1 = back(ua, zb === null ? ha : zb), M1 = back(um, zb === null ? hm : zb), B1 = back(ub, zb === null ? hb : zb), lip = [a1, m1, b1];
        const cg = ctx.createLinearGradient(0, Math.min(A1[1], B1[1]), 0, Math.max(a1[1], b1[1])); cg.addColorStop(0, _fpShade("#352d28", lit)); cg.addColorStop(1, _fpShade("#5a4f47", lit));
        _fpQuad([a1, m1, b1, B1, M1, A1], cg, cg, 1);
        const cs = _fpHash(Math.round(it.a[0] * 2), Math.round(it.a[1] * 2));
        for (let k = 0; k < 3; k++) { const u = ((cs >>> (k * 5)) % 80 + 10) / 100, v = 0.25 + ((cs >>> (k * 4 + 2)) % 50) / 100, p0 = [a1[0] + (b1[0] - a1[0]) * u, a1[1] + (b1[1] - a1[1]) * u], p1 = [A1[0] + (B1[0] - A1[0]) * u, A1[1] + (B1[1] - A1[1]) * u];
            ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(p0[0] + (p1[0] - p0[0]) * v, p0[1] + (p1[1] - p0[1]) * v, 5 + k * 2, 2.5 + k, 0, 0, 6.2832); ctx.fill(); }   // pits and pebbles on the roof
        ctx.strokeStyle = "rgba(10,6,4,0.55)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(A1[0], A1[1]); ctx.lineTo(M1[0], M1[1]); ctx.lineTo(B1[0], B1[1]); ctx.stroke();   // where the roof meets the wall behind: a dark crease
    }
    _fpWallGrad(it, ua, ub, 0, 26, back ? FP_GS.foot : FP_GS.footSoft, back ? "rockfoot" : "rockfoot2");   // the foot of the rock: dark where it meets the floor
    const zTop = Math.max(ha, hm, hb), zLow = Math.min(ha, hm, hb), seed = _fpHash(Math.round(it.a[0] * 2), Math.round(it.a[1] * 2));
    for (let k = 0; k * 36 < zTop; k++) { const z = k * 36 + _fpHash(k, 7) % 12; if (z > zLow - 4) continue; _fpQuad([P(ua, z), P(ub, z), P(ub, z + 3), P(ua, z + 3)], "rgba(0,0,0,0.3)", null); _fpQuad([P(ua, z + 3), P(ub, z + 3), P(ub, z + 5), P(ua, z + 5)], "rgba(255,240,220,0.06)", null); }   // strata
    const cap = Math.max(20, zLow - 20);
    for (let s2 = 0; s2 < 4; s2++) { const h = _fpHash(seed, s2 + 3), u = ua + (ub - ua) * (((h >>> 3) % 80) / 100 + 0.1), z = 8 + ((h >>> 9) % 100) / 100 * Math.min(cap, 120), w = 0.12 + ((h >>> 5) % 6) / 100, hh = 12 + (h % 16);   // boulders
        _fpQuad([P(u - w, z), P(u + w, z + 2), P(u + w * 0.8, z + hh), P(u, z + hh + 4), P(u - w * 0.8, z + hh - 2)], "rgba(255,240,220,0.07)", null); }
    for (let s2 = 0; s2 < 2; s2++) { const u = ua + (ub - ua) * ((((seed >>> (s2 * 4)) % 90) + 5) / 100), zh = zLow - 6; ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2; const p = P(u, 0), q = P(u, Math.min(zh, 120)); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
    ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(10,6,4,0.6)"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(a1[0], a1[1] - 1); ctx.lineTo(m1[0], m1[1] - 1); ctx.lineTo(b1[0], b1[1] - 1); ctx.stroke(); ctx.strokeStyle = "rgba(255,236,212," + (0.3 * lit).toFixed(3) + ")"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(a1[0], a1[1] + 1.5); ctx.lineTo(m1[0], m1[1] + 1.5); ctx.lineTo(b1[0], b1[1] + 1.5); ctx.stroke(); ctx.lineJoin = "miter";   // the rocky lip: a dark crease with a pale lit edge under it
    _fpRockIce(it, ha, hm, hb);   // (in an ice room: frost over it, icicles off its lip)
}

// ── THE ROCK PAINTED ONCE (build 2026-11-12c) ──
// The owner, 2026-11-12, of a fight with THE ANT QUEEN that ran at a very low frame rate, chose "Paint walls once" (of: paint the walls once, a package of every picture loaded at the start, measure on
// the iPad first). Measured in headless Chromium, the Nest's queen fight: no picture was loading mid-fight; the rock walls were drawn afresh every frame, some 25 shapes and 2 or 3 gradients a piece and a
// bend's curve of many points, about 1,800 fills, 700 strokes and 220 gradients a frame on the screen's canvas. So each rock piece and each bend is PAINTED ONCE, by its own drawing (_fpDrawRock,
// _fpDrawRockBend), into a picture of its own, in its light (the dimmed pen's factor: js/facilitystyle.js _fpDimCtx), and that picture is stamped every frame, as a floor tile's marks are (_fpDrawOps).
// The same drawing makes it, so it looks the same (compared pixel by pixel: within a few levels of 255, a picture stamped between pixels). It is drawn as before, live, while: its light is still changing
// (painted again once its light has held FP_ROCK_SPR.settle frames), the battle view draws it faint (its ghost, js/battleview.js battleFadeWall), there is no real canvas (the tests' sandbox, a step with
// no picture). The pictures are kept within FP_ROCK_SPR.budget pixels, the least recently drawn let go first (a soft limit: those drawn this frame are never let go).
const FP_ROCK_SPR = { budget: 8e6, pad: 6, settle: 12 };
function _fpRockStamp(it, H) { return _fpRockPic(it, H, _fpRockBox, _fpDrawRock); }   // a straight piece (js/facilityplay.js _fpDrawWall)
function _fpRockBendStamp(it) { return !(typeof caveWallsOn === "function" && caveWallsOn()) && _fpRockPic(it, 0, _fpRockBendBox, _fpDrawRockBend); }   // a bend (js/facilityplay.js drawFacilityItem)
// the box on the screen that a piece's drawing covers: from under its cliff to over its top (a boulder's light reaches a little over a low rim), a little past its ends, and its cap's back
function _fpRockBox(it, H) {
    const hs = _fpRockHeights(it, H), zMax = Math.max(hs[0], hs[1], hs[2]), zLow = Math.min(hs[0], hs[1], hs[2]), z1 = Math.max(zMax + 4, 8 + Math.min(Math.max(20, zLow - 20), 120) + 32), z0 = it.back ? -6 : -(FP_ROCK_DOWN + 4);   // (only a front piece has the cliff under it)
    const ax = it.a[0], ay = it.a[1], dx = it.b[0] - ax, dy = it.b[1] - ay, c = it.cap; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const add = (p) => { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; };
    for (const u of [-0.08, 1.08]) for (const z of [z0, z1]) add(_fpP(ax + dx * u, ay + dy * u, z));   // (a boulder's light reaches 0.07 of the piece past its ends)
    if (c) for (const u of [0, 1]) for (const z of [0, zMax]) add(c.da === undefined ? _fpP(ax + dx * u - c.nx * c.d, ay + dy * u - c.ny * c.d, z) : _fpP(ax + dx * u, ay + dy * u - (c.da + (c.db - c.da) * u), z));
    return [x0, y0, x1, y1];
}
// a bend's box: its curve lies within the corner's three points (s0, K, s1), as high as the higher of its two pieces, its cliff under a front one, its roof's far edge (as _fpDrawRockBend works it out)
function _fpRockBendBox(it) {
    const P = it.P, Q = it.Q, hP = _fpRockHeights(P, _fpRockWallH(P)), hQ = _fpRockHeights(Q, _fpRockWallH(Q)), zMax = Math.max(...hP, ...hQ) + 4, z0 = P.back ? -6 : -(FP_ROCK_DOWN + 4);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const add = (p) => { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; };
    for (const q of [it.s0, it.K, it.s1]) for (const z of [z0, zMax]) add(_fpP(q[0], q[1], z));
    const uP = _fpRockU(P, it.s0), uQ = _fpRockU(Q, it.s1), fP = P.cap ? _fpRockFar(P, uP, it.s0) : null, fQ = Q.cap ? _fpRockFar(Q, uQ, it.s1) : null, [oa, ob] = _fpBendRoof(fP ? [fP[0] - it.s0[0], fP[1] - it.s0[1]] : null, fQ ? [fQ[0] - it.s1[0], fQ[1] - it.s1[1]] : null);
    if (oa) for (const q of [it.s0, it.K, it.s1]) for (const o of [oa, ob]) add(_fpP(q[0] + o[0], q[1] + o[1], zMax));
    return [x0, y0, x1, y1];
}
// a picture painted (again), on the one painting canvas, then kept in a canvas of its own; false when it cannot be (live, then)
function _fpRockPaint(it, H, e, k, S, real, boxFn, drawFn) {
    const pad = FP_ROCK_SPR.pad, bx = boxFn(it, H), x0 = Math.floor(bx[0]) - pad, y0 = Math.floor(bx[1]) - pad, w = Math.ceil(bx[2]) + pad - x0, h = Math.ceil(bx[3]) + pad - y0;
    if (!(w > 0 && h > 0) || w * h > 4e6) return false;
    let P = S.paint;
    if (!P || P.c.width < w || P.c.height < h) { const c = P ? P.c : document.createElement("canvas"); c.width = Math.max(w, P ? P.c.width : 0); c.height = Math.max(h, P ? P.c.height : 0); const g = c.getContext("2d"); if (!g) return false; P = S.paint = { c, g }; }
    if (!e.c || e.w !== w || e.h !== h) { if (!e.c) e.c = document.createElement("canvas"); S.px += w * h - e.w * e.h; e.c.width = w; e.c.height = h; e.w = w; e.h = h; e.g = e.c.getContext("2d"); if (!e.g) return false; }
    const g = P.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, w, h); g.setTransform(1, 0, 0, 1, -x0, -y0);
    g.lineJoin = real.lineJoin; g.lineCap = real.lineCap; g.miterLimit = real.miterLimit;
    const keep = ctx, keepW = _fpDimW, keepFor = _fpDimFor, keepK = keep._k;
    ctx = k < 1 ? _fpDimCtx(g, k) : g;
    try { if (H) drawFn(it, H); else drawFn(it); }
    finally { ctx = keep; _fpDimW = keepW; _fpDimFor = keepFor; if (keepK !== undefined) keep._k = keepK; }
    e.g.setTransform(1, 0, 0, 1, 0, 0); e.g.clearRect(0, 0, w, h); e.g.drawImage(P.c, 0, 0, w, h, 0, 0, w, h);
    const A = _fpRockAnchor(it); e.ox = x0 - A[0]; e.oy = y0 - A[1]; e.H = H; e.dirty = false;
    return true;
}
function _fpRockAnchor(it) { return it.a ? _fpP(it.a[0], it.a[1], 0) : _fpP(it.x, it.y, 0); }   // (where a picture is pinned: a piece's end a, a bend's corner)
// a rock piece or bend stamped from its picture (painted first if it has none, or its light or height changed): true when stamped; false to draw it live
function _fpRockPic(it, H, boxFn, drawFn) {
    if (typeof document === "undefined" || !document.createElement || typeof CanvasRenderingContext2D === "undefined" || !_fp) return false;
    const pen = ctx._k !== undefined, real = pen ? _fpDimFor : ctx; if (!(real instanceof CanvasRenderingContext2D)) return false;
    if (typeof _bvDraw !== "undefined" && _bvDraw && _bvDraw.ghosting) return false;   // (its ghost in a fight: live, as before)
    const S = _fp.rockSpr || (_fp.rockSpr = { m: new Map(), px: 0, paint: null }), k = pen ? ctx._k : 1, f = _fpFrame();
    let e = S.m.get(it);
    if (!e) { e = { c: null, g: null, w: 0, h: 0, ox: 0, oy: 0, k, kAt: -1e9, H, dirty: true, used: f }; S.m.set(it, e); }
    else if (Math.abs(e.k - k) > 1e-4) { e.k = k; e.kAt = f; e.dirty = true; }
    if (f - e.kAt < FP_ROCK_SPR.settle) return false;   // (its light is changing: live until it holds)
    if (e.H !== H) e.dirty = true;
    if (e.dirty && !_fpRockPaint(it, H, e, k, S, real, boxFn, drawFn)) { if (e.c) { S.px -= e.w * e.h; e.c.width = e.c.height = 0; } S.m.delete(it); return false; }
    e.used = f;
    const A = _fpRockAnchor(it); ctx.drawImage(e.c, A[0] + e.ox, A[1] + e.oy);   // (through the pen too: it darkens colours, never pictures, and the picture has its light in it)
    if (S.px > FP_ROCK_SPR.budget) _fpRockTrim(S, f);
    return true;
}
// over the budget: the least recently drawn pictures let go, down to three quarters of it (never one drawn this frame)
function _fpRockTrim(S, f) {
    const old = Array.from(S.m.entries()).filter(([, e]) => e.c && e.used < f).sort((p, q) => p[1].used - q[1].used);
    for (const [it, e] of old) { if (S.px <= FP_ROCK_SPR.budget * 0.75) break; S.px -= e.w * e.h; e.c.width = e.c.height = 0; S.m.delete(it); }
}

// ICE on a rock wall (a room whose style has `ice`: the Cold Storage's cave): a pale frost glazing the rock, and icicles hanging from its lip
function _fpRockIce(it, ha, hm, hb) {
    if (typeof _fpRoomStyle !== "function" || !_fpRoomStyle(it.room).ice) return;
    const P = (u, z) => _fpP(it.a[0] + (it.b[0] - it.a[0]) * u, it.a[1] + (it.b[1] - it.a[1]) * u, z), zAt = u => u < 0.5 ? ha + (hm - ha) * u * 2 : hm + (hb - hm) * (u - 0.5) * 2;
    const t0 = P(0, zAt(0)), t1 = P(1, zAt(1)), b0 = P(0, 0), gr = ctx.createLinearGradient(t0[0], Math.min(t0[1], t1[1]), b0[0], b0[1]); gr.addColorStop(0, "rgba(225,245,255,0.42)"); gr.addColorStop(1, "rgba(150,205,235,0.16)");
    _fpQuad([P(0, 0), P(1, 0), P(1, zAt(1)), P(0.5, zAt(0.5)), P(0, zAt(0))], gr, null);
    const seed = _fpHash(Math.round(it.a[0] * 3), Math.round(it.a[1] * 3));
    for (let k = 0; k < 4; k++) {   // icicles off the lip
        const u = 0.1 + k * 0.24 + ((seed >>> k) % 7) / 100, z = zAt(u) - 2, len = 10 + ((seed >>> (k + 3)) % 14), p = P(u - 0.035, z), q = P(u + 0.035, z), t = P(u, z - len);
        _fpQuad([p, q, t], "rgba(235,250,255,0.85)", "rgba(110,170,200,0.7)", 1);
    }
}
// A STAIRWELL (js/facilityplay.js places it: a portal's stairs standing in a floor). Down: an opening in the floor, its steps going down out of sight, dark at the bottom with a cold glow, a rail round three sides
// (open at the end you step in), a hazard stripe at the lip. Up: a flight standing on the floor, its treads rising to a dark doorway at the top, a rail up each side. `dir` is the way the steps go (n: toward smaller y).
function _fpDrawStairwell(it) {
    const r = it.rect, x0 = r[0], y0 = r[1], x1 = r[2], y1 = r[3], ink = FP_PAL.ink, col = it.colour || "#9be8ff", f = _fpFrame(), N = 5, L = y1 - y0;
    const rail = (pts, z) => { ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); pts.forEach((p, i) => { const q = _fpP(p[0], p[1], z); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); ctx.strokeStyle = "#c9d6de"; ctx.lineWidth = 2; ctx.stroke(); ctx.lineCap = "butt"; };
    const post = (x, y, z) => { const a = _fpP(x, y, 0), b = _fpP(x, y, z); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = "#c9d6de"; ctx.lineWidth = 2; ctx.stroke(); };
    if (!it.up) {
        const mouth = [_fpP(x0, y0, 0), _fpP(x1, y0, 0), _fpP(x1, y1, 0), _fpP(x0, y1, 0)];
        ctx.save(); ctx.beginPath(); mouth.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.clip();
        _fpQuad(mouth, "#04070c", null);
        _fpQuad([_fpP(x0, y0, 0), _fpP(x1, y0, 0), _fpP(x1, y0, -70), _fpP(x0, y0, -70)], "#1a2630", null);   // the far wall of the shaft
        _fpQuad([_fpP(x0, y0, 0), _fpP(x0, y1, 0), _fpP(x0, y1, -70), _fpP(x0, y0, -70)], "#22303b", null);   // its side wall
        for (let k = N - 1; k >= 0; k--) {   // the treads, going down to the far end (the deepest drawn first)
            const ya = y1 - (k + 1) * L / N, yb = y1 - k * L / N, z = -(k + 1) * 11, sh = Math.max(0.12, 0.85 - k * 0.16);
            _fpQuad([_fpP(x0 + 0.06, ya, z), _fpP(x1 - 0.06, ya, z), _fpP(x1 - 0.06, yb, z), _fpP(x0 + 0.06, yb, z)], "rgba(190,210,222," + sh.toFixed(3) + ")", "rgba(8,26,34,0.6)", 1.5);
            _fpQuad([_fpP(x0 + 0.06, yb, z), _fpP(x1 - 0.06, yb, z), _fpP(x1 - 0.06, yb, z + 11), _fpP(x0 + 0.06, yb, z + 11)], "rgba(70,95,110," + sh.toFixed(3) + ")", null);   // its riser
        }
        const g = _fpP((x0 + x1) / 2, y0 + 0.4, -60); _fpGlow(g[0], g[1], 30, col, 0.25 + 0.1 * Math.sin(f * 0.05 + it.seed));   // the cold coming up from below
        ctx.restore();
        ctx.lineJoin = "round"; _fpQuad(mouth, null, ink, 3); ctx.lineJoin = "miter";
        for (let k = 0; k < 6; k++) { const ua = x0 + (x1 - x0) * k / 6, ub = x0 + (x1 - x0) * (k + 1) / 6; _fpQuad([_fpP(ua, y1, 0), _fpP(ub, y1, 0), _fpP(ub, y1 + 0.14, 0), _fpP(ua, y1 + 0.14, 0)], k & 1 ? ink : "#ffd21a", null); }   // the hazard stripe at the lip
        for (const [x, y] of [[x0, y0], [x1, y0], [x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2], [x0, y1], [x1, y1]]) post(x, y, 18);
        rail([[x0, y1], [x0, y0], [x1, y0], [x1, y1]], 18);   // the rail: the two sides and the far end
        return;
    }
    // UP: a flight on the floor, the far (north) end highest; drawn from the top step down to the bottom one
    const top = N * 12;
    for (let k = N - 1; k >= 0; k--) { const ya = y1 - (k + 1) * L / N, yb = y1 - k * L / N; _fpSBox(x0, ya, x1, yb, 0, (k + 1) * 12, "#dbe8ee", "#a9bfcc", "#93aab8", 2.5); }
    _fpQuad([_fpP(x0, y0, top), _fpP(x1, y0, top), _fpP(x1, y0, top + 64), _fpP(x0, y0, top + 64)], "#2f4553", ink, 3);   // the frame at the top
    _fpQuad([_fpP(x0 + 0.18, y0, top), _fpP(x1 - 0.18, y0, top), _fpP(x1 - 0.18, y0, top + 54), _fpP(x0 + 0.18, y0, top + 54)], "#05080d", null);   // the dark way up
    const g = _fpP((x0 + x1) / 2, y0, top + 30); _fpGlow(g[0], g[1], 26, col, 0.14);
    for (const x of [x0, x1]) { post(x, y1, 16); post(x, y0, top + 16); const a = _fpP(x, y1, 16), b = _fpP(x, y0, top + 16); ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = "#c9d6de"; ctx.lineWidth = 2; ctx.stroke(); ctx.lineCap = "butt"; }
}

// SCAFFOLDING: the catwalks are not a room but an open steel deck at the top of the arena, on legs, with railings. (The map still has their walls: they are the collision, and they are drawn as railings.)
//   - a wall piece of a room whose `structure` is "scaffold" is drawn as a deck edge with a rail (and legs down to the arena floor); the arena's own railing wall under the deck's west edge is the open
//     frame that holds the deck up (posts every two tiles, beams, X braces), so you see through it.
function _fpScaffoldMarks(items) {
    for (const it of items) {
        if (it.fp !== "wall") continue; const rm = _fp.F.byId.get(it.room);
        it.scaffold = !!rm && rm.raw.structure === "scaffold" && it.kind !== "rock"; it.support = it.kind === "railing_wall";   // (a scaffold's back against the cave, the Catwalk Spur's, is the cave's rock: drawn as rock)
        if (it.support) {   // THE SKIRT (build 2026-11-12v): a frame the camera looks at from its own floor (the Catwalk Spur's south face; the catwalks' frame is seen from behind) has a dark panel behind it, so the low deck never shows a hole under its edge
            const dx = it.b[0] - it.a[0], dy = it.b[1] - it.a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
            const front = facilityRoomAt(it.x + nx * 0.4, it.y + ny * 0.4, _fp.F); it.skirt = !!front && front.id === it.room;
        }
        if (it.scaffold) {   // legs under every edge but the one that is held up by the arena's frame (the arena is behind it)
            const dx = it.b[0] - it.a[0], dy = it.b[1] - it.a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
            const behind = facilityRoomAt(it.x - nx * 0.4, it.y - ny * 0.4, _fp.F); it.legs = !(behind && behind.id === "arena"); it.legH = (it.base || 0) - facilityRoomHeight("arena", _fp.F) * FP_ELEV_PX;
            // (and none where another deck meets this one, the Catwalk Spur against the catwalks, or where the arena's frame stands under the edge already, as under the spur's two open faces)
            const front = facilityRoomAt(it.x + nx * 0.4, it.y + ny * 0.4, _fp.F), deck = r => !!r && r.id !== it.room && r.raw.structure === "scaffold";
            if (it.legs && (deck(behind) || deck(front) || _fp.F.walls.some(w => w.kind === "railing_wall" && _facSegPointDist(w.a, w.b, it.x, it.y) < 0.1))) it.legs = false;
            it.gap = null;   // THE LEDGE (build 2026-11-07qq: js/facilitymap.js `ledges`): the rail stops where the deck's edge is the way down; `gap` is that stretch, along the piece
            for (const L of (_fp.F.ledges || [])) {
                if (L.room !== it.room) continue; const ldx = L.to[0] - L.at[0], ldy = L.to[1] - L.at[1], ax = Math.abs(ldx) >= Math.abs(ldy), E = ax ? [L.at[0] + Math.sign(ldx) * 0.5, L.at[1]] : [L.at[0], L.at[1] + Math.sign(ldy) * 0.5], half = (L.w || 2) / 2;
                const vert = Math.abs(it.b[0] - it.a[0]) < 1e-6, hor = Math.abs(it.b[1] - it.a[1]) < 1e-6;
                if (ax && vert && Math.abs(it.a[0] - E[0]) < 0.05) { const lo = Math.min(it.a[1], it.b[1]), hi = Math.max(it.a[1], it.b[1]); if (E[1] + half > lo && E[1] - half < hi) it.gap = [Math.max(lo, E[1] - half), Math.min(hi, E[1] + half)]; }
                else if (!ax && hor && Math.abs(it.a[1] - E[1]) < 0.05) { const lo = Math.min(it.a[0], it.b[0]), hi = Math.max(it.a[0], it.b[0]); if (E[0] + half > lo && E[0] - half < hi) it.gap = [Math.max(lo, E[0] - half), Math.min(hi, E[0] + half)]; }
            }
        }
    }
}
const FP_STEEL = { post: "#b8cad2", beam: "#d6e4e9", brace: "#7f98a4", dark: "#4b6772", ink: "#16303a", rail: "#f2b13a" };
// an open steel frame along a wall piece between heights z0 (low) and z1 (high): posts every 2 tiles, a beam at every band, X braces between the posts. Round steel, lit from above: each member is a shaded under-stroke, the
// steel itself and a thin highlight along its lit side, so it reads as a bar and not as a drawn line.
function _fpDrawFrame(it, z0, z1) {
    const ax = it.a[0], ay = it.a[1], dx = it.b[0] - ax, dy = it.b[1] - ay, horiz = Math.abs(dx) >= Math.abs(dy), sa = horiz ? ax : ay, sb = horiz ? it.b[0] : it.b[1], lo = Math.min(sa, sb), hi = Math.max(sa, sb);
    if (z1 - z0 < 12) return;
    const a0 = _fpP(ax, ay, 0), b0 = _fpP(it.b[0], it.b[1], 0), X0 = a0[0], Y0 = a0[1], DX = b0[0] - X0, DY = b0[1] - Y0, K = 1 / ((sb - sa) || 1);   // a point at (s along the wall, z up) is (X0 + DX u, Y0 + DY u - z), u = (s - sa) K
    const mv = (sv, z, ox, oy) => ctx.moveTo(X0 + DX * (sv - sa) * K + (ox || 0), Y0 + DY * (sv - sa) * K - z + (oy || 0)), ln = (sv, z, ox, oy) => ctx.lineTo(X0 + DX * (sv - sa) * K + (ox || 0), Y0 + DY * (sv - sa) * K - z + (oy || 0));
    const n = Math.max(1, Math.round((z1 - z0) / 56)), bh = (z1 - z0) / n, stroke = (col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
    ctx.lineCap = "round";
    // beams: a shaded under-stroke, the steel, a thin highlight: each in one stroke for every beam
    ctx.beginPath(); for (let k = 0; k <= n; k++) { mv(lo, z0 + k * bh, 0, 2); ln(hi, z0 + k * bh, 0, 2); } stroke("rgba(8,26,34,0.28)", 4);
    ctx.beginPath(); for (let k = 0; k < n; k++) { mv(lo, z0 + k * bh); ln(hi, z0 + k * bh); } stroke(FP_STEEL.brace, 3);
    ctx.beginPath(); mv(lo, z1); ln(hi, z1); stroke(FP_STEEL.beam, 3);
    ctx.beginPath(); for (let k = 0; k <= n; k++) { mv(lo, z0 + k * bh, 0, -0.8); ln(hi, z0 + k * bh, 0, -0.8); } stroke("rgba(255,255,255,0.4)", 1);
    // each two-tile bay: X braces (a shadow under them, the steel)
    ctx.beginPath(); for (let j = Math.floor(lo / 2); j * 2 <= hi + 1e-6; j++) { const s0 = Math.max(lo, j * 2), s1 = Math.min(hi, j * 2 + 2); if (s1 - s0 < 1e-6) continue; for (let k = 0; k < n; k++) { const dir = ((j + k) & 1) ? 1 : -1, zf = sv => { const t = (sv - j * 2) / 2; return z0 + k * bh + (dir > 0 ? t : 1 - t) * bh; }; mv(s0, zf(s0)); ln(s1, zf(s1)); } }
    ctx.save(); ctx.strokeStyle = "rgba(8,26,34,0.22)"; ctx.lineWidth = 3.2; ctx.stroke(); ctx.strokeStyle = FP_STEEL.brace; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    // posts: a shaded side, the steel, a lit edge
    ctx.beginPath(); for (let m = Math.ceil(lo / 2) * 2; m <= hi + 1e-6; m += 2) { mv(m, z0, 1.8); ln(m, z1, 1.8); } stroke("rgba(8,26,34,0.4)", 3.4);
    ctx.beginPath(); for (let m = Math.ceil(lo / 2) * 2; m <= hi + 1e-6; m += 2) { mv(m, z0); ln(m, z1); } stroke(FP_STEEL.post, 4);
    ctx.beginPath(); for (let m = Math.ceil(lo / 2) * 2; m <= hi + 1e-6; m += 2) { mv(m, z0, -1.1); ln(m, z1, -1.1); } stroke("rgba(255,255,255,0.5)", 1.2);
    ctx.lineCap = "butt";
}
// the deck's edge: a fascia, a kickboard, a post every tile and two rails; legs under it where the arena's frame is not
function _fpDrawRail(it) {
    const ax = it.a[0], ay = it.a[1], dx = it.b[0] - ax, dy = it.b[1] - ay, horiz = Math.abs(dx) >= Math.abs(dy), sa = horiz ? ax : ay, sb = horiz ? it.b[0] : it.b[1], lo = Math.min(sa, sb), hi = Math.max(sa, sb);
    const P = (sv, z) => { const u = (sv - sa) / ((sb - sa) || 1); return _fpP(ax + dx * u, ay + dy * u, z); };
    const a0 = _fpP(ax, ay, 0), b0 = _fpP(it.b[0], it.b[1], 0), X0 = a0[0], Y0 = a0[1], DX = b0[0] - X0, DY = b0[1] - Y0, K = 1 / ((sb - sa) || 1);
    const mv = (sv, z, ox, oy) => ctx.moveTo(X0 + DX * (sv - sa) * K + (ox || 0), Y0 + DY * (sv - sa) * K - z + (oy || 0)), ln = (sv, z, ox, oy) => ctx.lineTo(X0 + DX * (sv - sa) * K + (ox || 0), Y0 + DY * (sv - sa) * K - z + (oy || 0)), stroke = (col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
    _fpQuad([P(lo, -10), P(hi, -10), P(hi, 0), P(lo, 0)], FP_STEEL.dark, null);   // the deck's fascia
    _fpWallGrad(it, 0, 1, -10, 0, FP_GS.fascia, "fascia");
    _fpQuad([P(lo, 0), P(hi, 0), P(hi, 6), P(lo, 6)], "#3a4258", null);            // the kickboard
    ctx.lineCap = "round"; ctx.beginPath(); mv(lo, 0); ln(hi, 0); stroke("rgba(255,255,255,0.4)", 1.2); ctx.beginPath(); mv(lo, -10); ln(hi, -10); stroke("rgba(8,26,34,0.45)", 1.6);
    // the rails and posts, in the stretches either side of a LEDGE's gap (it.gap: js/facilitydecor.js _fpScaffoldMarks), or the whole piece
    const G = it.gap, spans = G ? [[lo, G[0]], [G[1], hi]].filter(q => q[1] - q[0] > 1e-6) : [[lo, hi]], posts = []; for (const [p0, p1] of spans) { for (let m = Math.ceil(p0 - 1e-6); m <= p1 + 1e-6; m++) posts.push(m); if (G) posts.push(p0, p1); }
    ctx.beginPath(); for (const [p0, p1] of spans) { mv(p0, 36, 0, 2); ln(p1, 36, 0, 2); mv(p0, 20, 0, 2); ln(p1, 20, 0, 2); } stroke("rgba(8,26,34,0.3)", 5);          // the rails: a shade under each, the metal, a highlight on top
    ctx.beginPath(); for (const [p0, p1] of spans) { mv(p0, 36); ln(p1, 36); } stroke(FP_STEEL.rail, 3.5); ctx.beginPath(); for (const [p0, p1] of spans) { mv(p0, 20); ln(p1, 20); } stroke(FP_STEEL.post, 2.5);
    ctx.beginPath(); for (const [p0, p1] of spans) { mv(p0, 36, 0, -1); ln(p1, 36, 0, -1); mv(p0, 20, 0, -0.8); ln(p1, 20, 0, -0.8); } stroke("rgba(255,255,255,0.4)", 1);
    ctx.beginPath(); for (const m of posts) { mv(m, 0, 1.4); ln(m, 38, 1.4); } stroke("rgba(8,26,34,0.4)", 3.4);   // posts
    ctx.beginPath(); for (const m of posts) { mv(m, 0); ln(m, 38); } stroke(FP_STEEL.post, 3.2);
    ctx.beginPath(); for (const m of posts) { mv(m, 0, -0.9); ln(m, 38, -0.9); } stroke("rgba(255,255,255,0.5)", 1);
    if (G) {   // THE LEDGE: hazard paint along the lip where the rail stops (the way down: js/techabilities.js draws its arrows)
        const n = Math.max(2, Math.round((G[1] - G[0]) * 4)); for (let k = 0; k < n; k++) { const u0 = G[0] + (G[1] - G[0]) * k / n, u1 = G[0] + (G[1] - G[0]) * (k + 1) / n; _fpQuad([P(u0, 0), P(u1, 0), P(u1, 6), P(u0, 6)], k % 2 ? "#14161c" : "#ffd21a", null); }
        ctx.beginPath(); for (const e of [G[0], G[1]]) { mv(e, 36); ln(e + (e === G[0] ? 0.18 : -0.18), 30); } stroke(FP_STEEL.rail, 3);   // the rail's cut ends, bent down
    }
    ctx.lineCap = "butt";
    if (it.legs && it.legH > 20) _fpDrawFrame(it, -it.legH, -10);
}
// how tall a frame stands: from its floor up to the deck it holds (base2 is that deck's floor; one at height 0, the Catwalk Spur's, is a real height, not a missing one)
function _fpSupportExt(it) { const b = it.base || 0, b2 = typeof it.base2 === "number" ? it.base2 : b; return Math.max(0, b2 - b); }
function _fpDrawSupport(it, ext) {
    if (it.skirt && ext > 0) _fpQuad([_fpP(it.a[0], it.a[1], 0), _fpP(it.b[0], it.b[1], 0), _fpP(it.b[0], it.b[1], ext), _fpP(it.a[0], it.a[1], ext)], "#1c2730", null);   // (the skirt: _fpScaffoldMarks)
    _fpDrawFrame(it, 0, ext);
}

// THE DECK'S CLIFF: the observation deck is raised above the arena and looks down into it through glass. Below that glass the arena's own pane of the window is drawn as a THICK ROCK FACE instead (the deck is
// cut into the rock): from the arena floor up to the underside of the deck, with strata, boulders, cracks, a dark foot and a lit lip under the deck. It is drawn per wall piece, so it runs the whole length.
function _fpDrawDeckCliff(it) {
    const rise = (facilityRoomHeight("observation_deck", _fp.F) - facilityRoomHeight("arena", _fp.F)) * FP_ELEV_PX + 4, x0 = it.a[0], ya = it.a[1], yb = it.b[1], P = (u, z) => _fpP(it.a[0] + (it.b[0] - it.a[0]) * u, it.a[1] + (it.b[1] - it.a[1]) * u, z);
    const Q = (y, z, dx) => _fpP(x0 + dx, y, z), a0 = P(0, 0), b0 = P(1, 0), a1 = P(0, rise), b1 = P(1, rise), ymid = (ya + yb) / 2;
    // the whole wall shares one set of ledges (set by the world position along the wall, not by the piece), so the rock runs on unbroken from piece to piece
    const hv = (i, k) => (_fpHash(i * 31 + 7, k * 17 + 3) % 1000) / 1000, sm = (y, k) => { const f = y * 2, i = Math.floor(f), t = f - i, e = t * t * (3 - 2 * t); return hv(i, k) * (1 - e) + hv(i + 1, k) * e; };
    const bands = []; for (let z = 0, k = 0; z < rise - 8; k++) { const h = 24 + hv(k, 90) * 22; bands.push({ k, z0: z, z1: Math.min(rise - 4, z + h) }); z += h; }
    // 1. the dark back wall
    const g = ctx.createLinearGradient(0, Math.min(a1[1], b1[1]), 0, Math.max(a0[1], b0[1])); g.addColorStop(0, "#3b332d"); g.addColorStop(1, "#16120f"); _fpQuad([a0, b0, b1, a1], g, g, 1);
    // 2. the ledges, lowest first, each swelling and thinning along the wall; its top catches the light, its face is shaded, and it throws a shadow on the ledge below
    for (const bd of bands) {
        const k = bd.k, dd = (y) => 0.04 + 0.24 * Math.pow(sm(y, k), 1.3), ys = [ya, ymid, yb], ds = ys.map(dd), tone = 0.9 + 0.2 * hv(k, 50);
        const top = ys.map((y, i) => Q(y, bd.z1, ds[i])), bot = ys.map((y, i) => Q(y, bd.z0, ds[i])), back = ys.map(y => Q(y, bd.z1, 0));
        _fpQuad([bot[0], bot[1], bot[2], top[2], top[1], top[0]], _fpShade("#584d44", tone), null);                                                // the face
        ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.moveTo(bot[0][0], bot[0][1]); bot.forEach(q => ctx.lineTo(q[0], q[1])); ctx.lineTo(bot[2][0], bot[2][1] - 7); ctx.lineTo(bot[1][0], bot[1][1] - 9); ctx.lineTo(bot[0][0], bot[0][1] - 7); ctx.closePath(); ctx.fill();   // the shaded underside of the face
        _fpQuad([back[0], back[1], back[2], top[2], top[1], top[0]], _fpShade("#85796c", tone), null);                                              // the lit top of the ledge
        ctx.strokeStyle = "rgba(235,220,200,0.22)"; ctx.lineWidth = 2; ctx.beginPath(); top.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();   // its lit edge
        if (hv(k, 120) > 0.55) { const u = 0.25 + 0.5 * hv(k, 130), c0 = Q(ya + (yb - ya) * u, bd.z1, dd(ya + (yb - ya) * u)), c1 = Q(ya + (yb - ya) * (u + 0.08), bd.z0 + 2, dd(ya + (yb - ya) * u)); ctx.strokeStyle = "rgba(0,0,0,0.38)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.stroke(); }   // a fissure
    }
    // 3. teeth of rock hanging from the top ledge, and a little rubble at the foot
    { const bd = bands[bands.length - 1], d = 0.05 + 0.2 * Math.pow(sm(ymid, bd.k), 1.3), c = Q(ymid, bd.z0, d), y1 = Q(ymid - 0.14, bd.z0, d), y2 = Q(ymid + 0.14, bd.z0, d), tip = Q(ymid, bd.z0 - 12 - 10 * hv(bd.k, 140), d); ctx.fillStyle = "#3d352e"; ctx.beginPath(); ctx.moveTo(y1[0], y1[1]); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(y2[0], y2[1]); ctx.closePath(); ctx.fill(); ctx.fillStyle = "rgba(255,240,220,0.12)"; ctx.beginPath(); ctx.moveTo(y1[0], y1[1]); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill(); }
    if (hv(Math.round(ymid * 2), 150) > 0.6) { const r = Q(ymid, 3, 0.2); ctx.fillStyle = "#5a4f46"; ctx.beginPath(); ctx.ellipse(r[0], r[1], 9, 4.5, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(r[0] + 2, r[1] + 3, 10, 3, 0, 0, 6.2832); ctx.fill(); }
    // 4. the lip under the deck
    ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(10,6,4,0.6)"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(a1[0], a1[1] - 1); ctx.lineTo(b1[0], b1[1] - 1); ctx.stroke(); ctx.strokeStyle = "rgba(255,236,212,0.3)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(a1[0], a1[1] + 2); ctx.lineTo(b1[0], b1[1] + 2); ctx.stroke(); ctx.lineJoin = "miter";
    _fpWallGrad(it, 0, 1, 0, 22, FP_GS.foot, "cliffoot");   // the cliff's foot
}

// Called by every facility floor tile from the game's own tile draw: px, py are the tile's top-left corner as for the tile sprite.
// A tile's static marks are painted ONCE into a small sprite (cut to the tile's diamond) and stamped each frame; only the light (which flickers) is painted live.
function facilityDrawFloorOn(obj, px, py) {
    if (!_fp || !_fp.floorOps) return;
    const key = obj.x + "," + obj.y, ops = _fp.floorOps.get(key); if (!ops) return;
    _fpDrawOps(ops, px, py + TILE_H, key);
    if (typeof _fpTileLight === "function" && obj.room) _fpDarkTileOver(px, py + TILE_H, _fpTileLight(obj.x, obj.y, obj.room));   // the tile's light: its room's, or a pool from an open door, over the lit room's dark its sprite carries (js/facilitystyle.js)
}
// THE GAME'S OWN TILE UNDER A FACILITY TILE (build 2026-11-15b): a facility tile whose first mark is an opaque base (painted a hair wider than the tile: FP_BASE_EX, FP_BASE_EY) covers
// the game's own tile under it whole, so js/game.js leaves that one out. The owner's iPad readout in the Main Hallway, 2026-11-15: 27 frames a second, the browser's painting 25 of every
// 37 ms; the floor was 894 of the 941 pictures drawn a frame, 7.0 of their 7.3 M pixels, half of it hidden. Only once the tile's picture is made (its first frame draws both, as before).
function facilityFloorHides(obj) {
    const S = _fp && _fp.spr; if (!S) return false;
    const key = obj.x + "," + obj.y; if (!S.get(key)) return false;
    const ops = _fp.floorOps && _fp.floorOps.get(key), o = ops && ops[0]; return !!(o && o.t === "D" && o.x);
}
// (cx, cy) is the middle of the tile on screen; key names the tile's cached sprite
// The opaque base of a floor tile is painted this many pixels wider (EX) and higher (EY) than the tile's diamond, over the fringe of the tile sprite under it and so that two tiles overlap and no hair of the ground shows between them.
// The DARK of an unlit tile (js/facilitystyle.js _fpDarkTile) must cover that whole base, and a hair more for its antialiased edge, or the base's fringe stays bright along every edge of every tile: a dotted white grid on an unlit floor.
const FP_BASE_EX = 2, FP_BASE_EY = 1;
// THE FLOOR TILES' PICTURES, BOUNDED (the owner, 2026-11-15: "every single time I be playing my game, it starts lagging, or so the frame rate dips to about half after like 5 minutes of play"): a
// picture was kept for every floor tile ever on screen and none was let go: the diagnostics counted 3,556 after 5 minutes of exploring, about 115 MB of canvases, and the more a browser holds the
// slower an iPad draws. Now, past FP_FLOOR_SPR.budget pixels, the ones least recently drawn are let go (their memory released at once, as the rock walls' are: FP_ROCK_SPR), down to three quarters
// of it, never one drawn this frame; one is painted again the next time its tile is on the screen (the same picture). Build 2026-11-15a.
// The budget is FP_FLOOR_SPR.budget pixels, or `screens` times the screen's own pixels on a big screen: a budget smaller than one screen of floor would paint the same tiles again every frame (measured
// on a screen of 1180 by 820, 0.97 M px: a room's floor holds up to 3.7 M, 460 tiles, the under-floor ones counted).
const FP_FLOOR_SPR = { budget: 6e6, screens: 6 };   // pixels (about 24 MB): the agent's, provisional
function _fpSprBudget() { const a = typeof canvas !== "undefined" && canvas && canvas.width ? canvas.width * canvas.height : 0; return Math.max(FP_FLOOR_SPR.budget, FP_FLOOR_SPR.screens * a); }
function _fpSprTrim(f) {
    const B = _fpSprBudget() * 0.75, old = []; for (const [k, c] of _fp.spr) if (c && c._u < f) old.push([k, c]);
    old.sort((p, q) => p[1]._u - q[1]._u);
    for (const [k, c] of old) { if ((_fp.sprPx || 0) <= B) break; _fp.sprPx -= c.width * c.height; c.width = c.height = 0; _fp.spr.delete(k); }
}
// a tile's picture let go (its floor changed: facilityFloorRedo)
function _fpSprDrop(k) { const c = _fp.spr.get(k); if (c) { _fp.sprPx = Math.max(0, (_fp.sprPx || 0) - c.width * c.height); c.width = c.height = 0; } _fp.spr.delete(k); }
function _fpDrawOps(ops, cx, cy, key) {
    const W = TILE_W, H = TILE_H, EX = FP_BASE_EX, EY = FP_BASE_EY; const f = _fpFrame();
    let spr = _fp.spr.get(key);
    if (spr === undefined) {   // not painted yet: paint it (null if there is no canvas to paint on, as in the tests)
        spr = null;
        try {
            if (typeof document !== "undefined" && document.createElement) {
                const c = document.createElement("canvas"); c.width = W * 2 + 2 + EX * 2; c.height = H * 2 + 2 + EY * 2; const g = c.getContext("2d"), wide = !!(ops[0] && ops[0].t === "D" && ops[0].x), ex = wide ? EX : 0, ey = wide ? EY : 0, mx = W + 1 + EX, my = H + 1 + EY;
                if (g && g.clip) { g.beginPath(); g.moveTo(mx, my - H - ey); g.lineTo(mx + W + ex, my); g.lineTo(mx, my + H + ey); g.lineTo(mx - W - ex, my); g.closePath(); g.clip(); _fpPaintOps(g, ops, mx, my, true, wide ? [ex, ey] : null);
                    const A0 = typeof _fpFloorA0 === "function" ? _fpFloorA0() : 0; if (A0 > 0.002) { g.fillStyle = "rgba(6,11,22," + A0.toFixed(3) + ")"; g.fillRect(0, 0, c.width, c.height); }   // (a lit room's dark, painted in once)
                    spr = c; }
            }
        } catch (e) { spr = null; }
        _fp.spr.set(key, spr);
        if (spr) { spr._u = f; _fp.sprPx = (_fp.sprPx || 0) + spr.width * spr.height; if (_fp.sprPx > _fpSprBudget()) _fpSprTrim(f); }
    } else if (spr) spr._u = f;
    if (spr) ctx.drawImage(spr, cx - W - 1 - EX, cy - H - 1 - EY); else { ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy - H); ctx.lineTo(cx + W, cy); ctx.lineTo(cx, cy + H); ctx.lineTo(cx - W, cy); ctx.closePath(); ctx.clip(); _fpPaintOps(ctx, ops, cx, cy, true);
        const A0 = typeof _fpFloorA0 === "function" ? _fpFloorA0() : 0; if (A0 > 0.002) { ctx.fillStyle = "rgba(6,11,22," + A0.toFixed(3) + ")"; ctx.fill(); } ctx.restore(); }   // (the same lit room's dark, with no sprite to carry it)
    for (let i = 0; i < ops.length; i++) if (ops[i].t === "G" && ops[i].fl) _fpPaintOps(ctx, [ops[i]], cx, cy, false);
}
// A FLICKERING POOL OF LIGHT ON A TILE (`light` decor with `flicker`: the G marks painted live, below): the tile's diamond in the light's colour, added (lighter) at its strength this
// frame. Stamped from a diamond painted once per colour (build 2026-11-15b: it was a shape built and filled every frame, 244 of them a frame in the Main Hallway, where the owner's iPad
// ran at 27 frames a second); the same light. Null with no canvas to paint on (the tests), and then it is filled as before.
const _fpGlowPics = new Map();
function _fpGlowPic(hex) {
    let c = _fpGlowPics.get(hex); if (c !== undefined) return c;
    c = null;
    try {
        if (typeof document !== "undefined" && document.createElement) {
            const W = TILE_W, H = TILE_H, cv = document.createElement("canvas"); cv.width = W * 2 + 2; cv.height = H * 2 + 2; const g = cv.getContext("2d");
            if (g && g.fill) { g.fillStyle = _fpRgba(hex, 1); g.beginPath(); g.moveTo(W + 1, 1); g.lineTo(W * 2 + 1, H + 1); g.lineTo(W + 1, H * 2 + 1); g.lineTo(1, H + 1); g.closePath(); g.fill(); c = cv; }
        }
    } catch (e) { c = null; }
    _fpGlowPics.set(hex, c); return c;
}
// staticPass: paint the marks (not the light); otherwise only the light
function _fpPaintOps(g, ops, cx, cy, staticPass, wide) {
    const W = TILE_W, H = TILE_H, f = _fpFrame();
    const X = (u, v) => cx + (u - v) * W, Y = (u, v) => cy + (u + v) * H;
    for (let i = 0; i < ops.length; i++) {
        const o = ops[i], t = o.t;
        if (t === "G" && !o.fl) { if (!staticPass) continue; g.fillStyle = _fpRgba(o.c, o.a * 0.8); g.beginPath(); g.moveTo(cx, cy - H); g.lineTo(cx + W, cy); g.lineTo(cx, cy + H); g.lineTo(cx - W, cy); g.closePath(); g.fill(); continue; }   // a steady light is baked into the sprite as a warm wash
        if (t === "G") { if (staticPass) continue; const fl = o.fl ? 0.7 + 0.3 * Math.sin(f * 0.07 * o.fl + o.fl * 3) * (Math.sin(f * 0.013 * o.fl) > 0.2 ? 1 : 0.4) : 1; g.globalCompositeOperation = "lighter";
            const pic = g._k < 1 ? null : _fpGlowPic(o.c);   // (stamped: _fpGlowPic; through the dimmed pen, which darkens a colour and never a picture, filled as before)
            if (pic) { const a0 = g.globalAlpha; g.globalAlpha = a0 * o.a * fl; g.drawImage(pic, cx - W - 1, cy - H - 1); g.globalAlpha = a0; }
            else { g.fillStyle = _fpRgba(o.c, o.a * fl); g.beginPath(); g.moveTo(cx, cy - H); g.lineTo(cx + W, cy); g.lineTo(cx, cy + H); g.lineTo(cx - W, cy); g.closePath(); g.fill(); }
            g.globalCompositeOperation = "source-over"; continue; }
        if (!staticPass) continue;
        if (t === "D") { const ex = wide && o.x ? wide[0] : 0, ey = wide && o.x ? wide[1] : 0; g.fillStyle = o.c; g.beginPath(); g.moveTo(cx, cy - H - ey); g.lineTo(cx + W + ex, cy); g.lineTo(cx, cy + H + ey); g.lineTo(cx - W - ex, cy); g.closePath(); g.fill(); }
        else if (t === "A") {   // ambient darkening along one edge: a gradient in the tile's own (u, v) frame, so its lines run parallel to the edge, from the edge in over 0.55 tile
            const e = o.e, d = 0.55, v0 = e === "N" ? -0.5 : e === "S" ? 0.5 : 0, u0 = e === "W" ? -0.5 : e === "E" ? 0.5 : 0, alongV = e === "N" || e === "S", s = e === "N" || e === "W" ? 1 : -1;
            g.save(); g.transform(W, H, -W, H, cx, cy); const gr = alongV ? g.createLinearGradient(0, v0, 0, v0 + s * d) : g.createLinearGradient(u0, 0, u0 + s * d, 0);
            gr.addColorStop(0, "rgba(8,26,34," + o.a + ")"); gr.addColorStop(1, "rgba(8,26,34,0)"); g.fillStyle = gr;
            if (alongV) g.fillRect(-0.5, s > 0 ? v0 : v0 - d, 1, d); else g.fillRect(s > 0 ? u0 : u0 - d, -0.5, d, 1);
            g.restore(); }
        else if (t === "S") {   // a sheen: lighter towards the far corner, a little darker at the near one (the light is up and behind)
            const gr = g.createLinearGradient(0, cy - H, 0, cy + H); gr.addColorStop(0, "rgba(255,255,255," + o.a + ")"); gr.addColorStop(0.55, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(8,26,34," + (o.b === undefined ? o.a : o.b) + ")");
            g.fillStyle = gr; g.beginPath(); g.moveTo(cx, cy - H); g.lineTo(cx + W, cy); g.lineTo(cx, cy + H); g.lineTo(cx - W, cy); g.closePath(); g.fill(); }
        else if (t === "L") { g.strokeStyle = o.c; g.lineWidth = o.w || 1; g.beginPath(); g.moveTo(X(o.p[0], o.p[1]), Y(o.p[0], o.p[1])); g.lineTo(X(o.p[2], o.p[3]), Y(o.p[2], o.p[3])); g.stroke(); }
        else if (t === "M") { g.strokeStyle = o.c; g.lineWidth = o.w || 1; if (o.cap) g.lineCap = o.cap; g.beginPath(); for (let j = 0; j < o.p.length; j += 4) { g.moveTo(X(o.p[j], o.p[j + 1]), Y(o.p[j], o.p[j + 1])); g.lineTo(X(o.p[j + 2], o.p[j + 3]), Y(o.p[j + 2], o.p[j + 3])); } g.stroke(); if (o.cap) g.lineCap = "butt"; }   // many short lines in one stroke (p: x0, y0, x1, y1, ...): the Sewers' checker plate
        else if (t === "P") { g.fillStyle = o.c; g.beginPath(); for (let j = 0; j < o.p.length; j += 2) j ? g.lineTo(X(o.p[j], o.p[j + 1]), Y(o.p[j], o.p[j + 1])) : g.moveTo(X(o.p[0], o.p[1]), Y(o.p[0], o.p[1])); g.closePath(); g.fill(); }
        else if (t === "C") { g.fillStyle = o.c; g.beginPath(); g.ellipse(X(o.u, o.v), Y(o.u, o.v), o.r * W * 1.4142, o.r * H * 1.4142, 0, 0, 6.2832); g.fill(); if (o.shine) { g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.ellipse(X(o.u - o.r * 0.25, o.v - o.r * 0.25), Y(o.u - o.r * 0.25, o.v - o.r * 0.25), o.r * W * 0.5, o.r * H * 0.5, 0, 0, 6.2832); g.fill(); } }
    }
}

// ═════════════ WALL DECOR ═════════════
// Each is drawn flat on the wall between a and b. u runs 0..1 along it, z is px up from the floor (the wall is FP_WALL_H = 74 tall).
function _fpWallPlace(F) {
    const items = [];
    for (const d of (F.decor || [])) {
        if (!FP_WALL_KINDS[d.kind]) continue;
        const a = d.a, b = d.b, h = Math.abs(a[1] - b[1]) < 1e-6, end = a[0] + a[1] > b[0] + b[1] ? a : b, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        items.push({ type: "fp", fp: "wdecor", room: d.room, kind: d.kind, x: mid[0], y: mid[1], a, b, colour: d.colour, text: d.text, z: d.z, h: d.h, id: d.id, flat: d.flat, up: d.up, cold: d.cold, culvert: d.culvert, burrow: d.burrow, base: facilityRoomHeight(d.room, F) * FP_ELEV_PX, depth: end[0] + end[1] + 0.02, seed: _fpHash(Math.round(mid[0] * 4), Math.round(mid[1] * 4)) });   // (flat, up, cold, culvert: a portal door's kind of door)
    }
    // the RUBBLE a fire technician can drill (js/techabilities.js), on the face of its room's edge like the decor: the pile, or once it is drilled through, the dark hole
    for (const r of (F.rubble || [])) {
        const a = r.a, b = r.b, end = a[0] + a[1] > b[0] + b[1] ? a : b;
        items.push({ type: "fp", fp: "wdecor", room: r.room, kind: "rubble", rubble: r.id, x: r.at[0], y: r.at[1], a, b, id: r.id, base: facilityRoomHeight(r.room, F) * FP_ELEV_PX, depth: end[0] + end[1] + 0.03, seed: _fpHash(Math.round(r.at[0] * 4), Math.round(r.at[1] * 4)) });
    }
    return items;
}
const FP_HIGH_DECOR = new Set(["pipe", "wall_light", "exit_sign", "banner", "bulbs", "cable_run", "chain", "ooze_drip", "crack", "window_blind", "lamp", "clock", "vent"]);   // the kinds that hang near the top of the wall: they rise with it
function _fpWP(it, u, z) { return _fpP(it.a[0] + (it.b[0] - it.a[0]) * u, it.a[1] + (it.b[1] - it.a[1]) * u, z + (FP_HIGH_DECOR.has(it.kind) ? FP_WALL_X : 0)); }
function _fpWQuad(it, u0, u1, z0, z1, fill, stroke, lw) {
    const pts = [_fpWP(it, u0, z0), _fpWP(it, u1, z0), _fpWP(it, u1, z1), _fpWP(it, u0, z1)];
    if (stroke === FP_PAL.ink && lw >= 2) { _fpQuad(pts.map(p => [p[0] + 1.5, p[1] + 2]), "rgba(8,26,34,0.14)", null); _fpQuad(pts, fill, FP_EDGE.darker, Math.max(1, lw * 0.4)); _fpEdge(pts[3], pts[2], FP_EDGE.lightSoft, 1); return; }   // a framed thing on the wall: a soft shadow under it, a thin dark edge, a lit top edge (not a bold ink outline)
    _fpQuad(pts, fill, stroke, lw);
}
function _fpWLine(it, u0, z0, u1, z1, col, w) { const p = _fpWP(it, u0, z0), q = _fpWP(it, u1, z1); ctx.strokeStyle = col; ctx.lineWidth = w || 1; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
const FP_WALL_KINDS = {
    rubble: (it, f) => { if (typeof techDrawRubbleOn === "function") techDrawRubbleOn(it, f); },   // a fire technician's rubble, or the hole it leaves (js/techabilities.js)
    poster: (it, f) => {   // a framed poster: a faded print, a title bar, a few lines of text
        const z0 = it.z || 26, z1 = z0 + (it.h || 34), pal = [["#2b5a8a", "#ffd34d"], ["#7a2f3f", "#f4e6c8"], ["#2f6a4a", "#e8ffd8"], ["#5a3a8a", "#8fe3ff"], ["#8a5a2a", "#fff1cf"]][it.seed % 5];
        _fpWQuad(it, 0.12, 0.88, z0 - 2, z1 + 2, "#0c0f16", "rgba(200,210,235,0.45)", 1); _fpWQuad(it, 0.17, 0.83, z0 + 1, z1 - 1, pal[0], null);
        _fpWQuad(it, 0.24, 0.76, z1 - 11, z1 - 5, pal[1], null); for (let k = 0; k < 3; k++) _fpWQuad(it, 0.24, 0.76 - (k === 2 ? 0.2 : 0), z1 - 17 - k * 5, z1 - 15 - k * 5, _fpRgba(pal[1], 0.5), null);
        if (it.seed % 3 === 0) _fpWLine(it, 0.3, z0 + 2, 0.7, z1 - 2, "rgba(0,0,0,0.25)", 1);   // a tear / crease
    },
    // A RELAY NODE (since build 2026-11-07qq; the owner: "Make them smaller wall nodes"): a small junction box on the wall with a conduit down to the floor, a little screen and a lamp. Off: a dark screen and a red lamp that
    // blinks. Online (js/stations.js relayOnline: every relay comes on with the main power junction): a green lamp with a glow and a slow pulse on the screen. Nothing is repaired at it.
    relay_node: (it, f) => {
        const R = typeof _fp !== "undefined" && _fp && _fp.F && _fp.F.relays ? _fp.F.relays.find(r => r.node === it.id) : null, on = !!R && typeof relayOnline === "function" && relayOnline(R.id), z0 = 30, z1 = 52;
        _fpWQuad(it, 0.45, 0.55, 0, z0, "#3a4458", null);   // the conduit down to the floor
        _fpWQuad(it, 0.16, 0.84, z0, z1, "#56627a", FP_PAL.ink, 2);   // the box
        _fpWQuad(it, 0.25, 0.75, z0 + 9, z1 - 4, on ? "#0d3a33" : "#0a1420", null);   // its little screen
        if (on) _fpWQuad(it, 0.29, 0.29 + 0.42 * (0.5 + 0.5 * Math.sin(f * 0.06 + it.seed)), z0 + 12, z0 + 15, "rgba(120,255,190,0.9)", null);   // a slow pulse
        _fpWQuad(it, 0.43, 0.57, z0 + 3, z0 + 7, on ? "#43e0a8" : ((Math.floor(f / 24) + it.seed) % 2 ? "#ff4a3a" : "#5a1d16"), null);   // the lamp
        if (on && typeof _fpGlow === "function") { const c = _fpWP(it, 0.5, z0 + 5); _fpGlow(c[0], c[1], 14, "#43e0a8", 0.35); }
    },
    vent: (it, f) => {   // a louvred vent grille
        const z0 = it.z || 40; _fpWQuad(it, 0.1, 0.9, z0, z0 + 16, "#1b2230", "rgba(180,200,230,0.5)", 1); for (let k = 0; k < 4; k++) _fpWLine(it, 0.14, z0 + 3 + k * 3.4, 0.86, z0 + 3 + k * 3.4, "rgba(150,170,200,0.55)", 1);
    },
    pipe: (it, f) => {   // a run of pipe (or two) along the wall, with a flange at each end
        const z = it.z || 60, col = it.colour || "#7d8aa6"; _fpWQuad(it, 0, 1, z, z + 6, col, "rgba(5,7,15,0.5)", 1); _fpWLine(it, 0, z + 5, 1, z + 5, "rgba(255,255,255,0.35)", 1);
        const n = Math.max(1, Math.round(Math.hypot(it.b[0] - it.a[0], it.b[1] - it.a[1]) / 2.5)); for (let k = 0; k <= n; k++) _fpWQuad(it, Math.max(0, k / n - 0.012), Math.min(1, k / n + 0.012), z - 1, z + 7, "#4a566e", null);
        if (it.seed % 4 === 0) { const t = 0.3 + (it.seed % 5) * 0.1, d = (f * 0.4) % 18; _fpWQuad(it, t - 0.01, t + 0.01, z - d, z, "rgba(120,200,255,0.5)", null); }   // a drip from a joint
    },
    wall_light: (it, f) => {   // a strip light, flickering when the wall says so
        const z = it.z || 62, c = it.colour || "#fff2c0", fl = it.h ? (0.55 + 0.45 * Math.sin(f * 0.11 + it.seed) * (Math.sin(f * 0.017 + it.seed) > 0.1 ? 1 : 0.2)) : 1;
        _fpWQuad(it, 0.05, 0.95, z, z + 5, "#242b3a", "rgba(5,7,15,0.5)", 1); _fpWQuad(it, 0.08, 0.92, z + 1, z + 4, _fpRgba(c, 0.5 + 0.5 * Math.max(0, fl)), null);
        ctx.globalCompositeOperation = "lighter"; _fpWQuad(it, 0.0, 1.0, z - 22, z + 4, _fpRgba(c, 0.08 * Math.max(0, fl)), null); ctx.globalCompositeOperation = "source-over";
    },
    screen: (it, f) => {   // a wall monitor: dark glass, a glow, a scrolling bar chart
        const c = it.colour || "#6dff5a", z0 = it.z || 34; _fpWQuad(it, 0.08, 0.92, z0, z0 + 28, "#0a0e14", "rgba(200,210,235,0.55)", 1.5); _fpWQuad(it, 0.14, 0.86, z0 + 4, z0 + 24, _fpRgba(c, 0.14), null);
        for (let k = 0; k < 7; k++) { const hh = 4 + 14 * (0.5 + 0.5 * Math.sin(f * 0.04 + k * 1.3 + it.seed)); _fpWQuad(it, 0.18 + k * 0.095, 0.24 + k * 0.095, z0 + 5, z0 + 5 + hh, _fpRgba(c, 0.8), null); }
    },
    board: (it, f) => {   // a notice board: cork, pinned pages
        const z0 = it.z || 30; _fpWQuad(it, 0.06, 0.94, z0, z0 + 34, "#8a6a40", "#3a2a18", 2);
        for (let k = 0; k < 5; k++) { const u = 0.12 + ((it.seed >>> k) % 6) * 0.12, zz = z0 + 5 + ((it.seed >>> (k + 3)) % 3) * 9; _fpWQuad(it, u, u + 0.12, zz, zz + 10, k & 1 ? "#f0eadb" : "#cfe0f4", null); _fpWQuad(it, u + 0.05, u + 0.07, zz + 8, zz + 10, "#d94a3a", null); }
    },
    whiteboard: (it, f) => {
        const z0 = it.z || 30; _fpWQuad(it, 0.06, 0.94, z0, z0 + 32, "#dfe8ee", "#58687a", 2);
        for (let k = 0; k < 4; k++) _fpWLine(it, 0.12, z0 + 6 + k * 6, 0.12 + ((it.seed >>> k) % 5) * 0.14 + 0.2, z0 + 6 + k * 6 + ((k & 1) ? 1 : -1), k & 1 ? "#2a62d8" : "#d83a3a", 1.5);
    },
    exit_sign: (it, f) => {   // a green EXIT box over a door
        const z0 = it.z || 62; _fpWQuad(it, 0.2, 0.8, z0, z0 + 10, "#0d2a1a", "#3aff7a", 1.5); _fpWQuad(it, 0.28, 0.72, z0 + 3, z0 + 7, _fpRgba("#6dff9a", 0.55 + 0.25 * Math.sin(f * 0.05 + it.seed)), null);
    },
    clock: (it, f) => {   // a round wall clock (stopped on a wrong time: rundown)
        const c = _fpWP(it, 0.5, it.z || 46); ctx.fillStyle = "#e8e6dc"; ctx.beginPath(); ctx.ellipse(c[0], c[1], 9, 9, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "#2a2a30"; ctx.lineWidth = 2; ctx.stroke();
        const ha = it.seed * 0.7; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + Math.cos(ha) * 5, c[1] + Math.sin(ha) * 5); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + Math.cos(ha * 2.3) * 7, c[1] + Math.sin(ha * 2.3) * 7); ctx.stroke();
    },
    graffiti: (it, f) => {   // a sprayed scrawl
        const c = it.colour || "#ff3da6", z0 = it.z || 28; ctx.lineCap = "round"; for (let k = 0; k < 6; k++) { const u0 = 0.12 + k * 0.13, s = (it.seed >>> k) % 3; _fpWLine(it, u0, z0 + 6 + s * 6, u0 + 0.08, z0 + 24 - s * 4, c, 3); _fpWLine(it, u0 + 0.08, z0 + 24 - s * 4, u0 + 0.14, z0 + 8 + s * 5, c, 3); }
        ctx.lineCap = "butt"; _fpWLine(it, 0.1, z0 + 2, 0.9, z0 + 2, _fpRgba(c, 0.5), 1);
    },
    panel: (it, f) => {   // an access panel with a hazard stripe and a status lamp
        const z0 = it.z || 22; _fpWQuad(it, 0.15, 0.85, z0, z0 + 30, "#2b3446", "rgba(190,205,235,0.5)", 1.5); _fpWQuad(it, 0.15, 0.85, z0 + 22, z0 + 30, "rgba(255,210,26,0.55)", null);
        const lamp = _fpWP(it, 0.8, z0 + 10); ctx.fillStyle = Math.floor(f / 30 + it.seed) % 4 === 0 ? "#ff4a3a" : "#6dff5a"; ctx.beginPath(); ctx.arc(lamp[0], lamp[1], 2.5, 0, 6.2832); ctx.fill();
        _fpWLine(it, 0.25, z0 + 12, 0.65, z0 + 12, "rgba(200,215,240,0.5)", 1);
    },
    banner: (it, f) => {   // a hanging cloth banner with a stripe and a tattered hem
        const c = it.colour || "#8a1f2a", z1 = it.z || 70; _fpWQuad(it, 0.15, 0.85, z1 - 46, z1, c, "rgba(5,7,15,0.5)", 1); _fpWQuad(it, 0.15, 0.85, z1 - 24, z1 - 18, "#e8d8a8", null);
        _fpQuad([_fpWP(it, 0.15, z1 - 46), _fpWP(it, 0.32, z1 - 46), _fpWP(it, 0.235, z1 - 53)], c, null); _fpQuad([_fpWP(it, 0.5, z1 - 46), _fpWP(it, 0.68, z1 - 46), _fpWP(it, 0.59, z1 - 51)], c, null);
    },
    mirror: (it, f) => {   // a mirror with a crack across it
        const z0 = it.z || 34; _fpWQuad(it, 0.08, 0.92, z0, z0 + 30, "rgba(160,205,225,0.6)", "#aebbc8", 2); _fpWQuad(it, 0.14, 0.4, z0 + 3, z0 + 27, "rgba(255,255,255,0.14)", null); _fpWLine(it, 0.55, z0 + 28, 0.8, z0 + 4, "rgba(30,50,60,0.7)", 1); _fpWLine(it, 0.68, z0 + 17, 0.88, z0 + 21, "rgba(30,50,60,0.6)", 1);
    },
    shelf: (it, f) => {   // two shelves with jars and boxes
        const z0 = it.z || 22; for (let r = 0; r < 2; r++) { const zz = z0 + r * 24; _fpWQuad(it, 0.04, 0.96, zz, zz + 3, "#5a4a38", "rgba(5,7,15,0.5)", 1);
            for (let k = 0; k < 6; k++) { const u = 0.08 + k * 0.14, hh = 8 + ((it.seed >>> (k + r * 3)) % 3) * 4; _fpWQuad(it, u, u + 0.1, zz + 3, zz + 3 + hh, ["#6adfff", "#ffb347", "#a64dff", "#6dff5a", "#e8e0c8", "#ff6a4a"][(k + r * 2 + it.seed) % 6], "rgba(0,0,0,0.3)", 1); } }
    },
    sign: (it, f) => {   // a lettered sign: a bright plate and a few strokes of lettering (the wording is not decided)
        const z0 = it.z || 40, c = it.colour || "#8fe3ff"; _fpWQuad(it, 0.05, 0.95, z0, z0 + 18, "#101828", c, 1.5); for (let k = 0; k < 5; k++) _fpWQuad(it, 0.12 + k * 0.16, 0.12 + k * 0.16 + 0.1, z0 + 5, z0 + 13, _fpRgba(c, 0.6 + 0.2 * Math.sin(f * 0.04 + k)), null);
    },
    hazard_sign: (it, f) => {   // a yellow warning diamond
        const c = _fpWP(it, 0.5, it.z || 44); ctx.fillStyle = "#ffd21a"; ctx.strokeStyle = "#1b1b1f"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c[0], c[1] - 11); ctx.lineTo(c[0] + 11, c[1]); ctx.lineTo(c[0], c[1] + 11); ctx.lineTo(c[0] - 11, c[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#1b1b1f"; ctx.fillRect(c[0] - 1.3, c[1] - 6, 2.6, 7); ctx.fillRect(c[0] - 1.3, c[1] + 3, 2.6, 2.6);
    },
    cable_run: (it, f) => {   // cables looping down a wall
        for (let k = 0; k < 3; k++) { const u0 = 0.15 + k * 0.28, p = _fpWP(it, u0, 74), q = _fpWP(it, u0 + 0.04, 30 + k * 8), m = _fpWP(it, u0 + 0.14, 20 + k * 8); ctx.strokeStyle = k & 1 ? "#2a2e3a" : "#3a2a2a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(q[0], q[1] - 8, m[0], m[1]); ctx.stroke(); }
    },
    // ── rock, steel and cave dressing (the arena's walls and the catwalks) ──
    crack: (it, f) => {   // a jagged crack running down the wall
        const n = 2 + it.seed % 2; for (let k = 0; k < n; k++) { let u = 0.12 + (k + ((it.seed >>> k) % 4) * 0.1) * 0.28, z = 70 - (it.seed >>> (k + 2)) % 12; const pts = [[u, z]]; for (let i = 0; i < 6; i++) { u += (((it.seed >>> (i + k)) % 7) - 3) * 0.012; z -= 8 + ((it.seed >>> (i + 2)) % 6); pts.push([u, Math.max(2, z)]); }
            for (const [col, w, du] of [["rgba(0,0,0,0.75)", 2, 0], ["rgba(255,235,200,0.18)", 1, 0.008]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((q, i) => { const p = _fpWP(it, q[0] + du, q[1]); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); } }
    },
    vein: (it, f) => {   // a glowing mineral vein wandering across the rock, with a branch
        const c = it.colour || "#6adfff", pul = 0.55 + 0.35 * Math.sin(f * 0.04 + it.seed), z0 = it.z || 26; let u = 0.04, z = z0 + (it.seed % 20); const pts = [[u, z]]; for (let i = 0; i < 9; i++) { u += 0.1; z += (((it.seed >>> i) % 9) - 4) * 2.4; pts.push([Math.min(0.97, u), Math.max(6, Math.min(66, z))]); }
        const path = (a) => { ctx.beginPath(); a.forEach((q, i) => { const p = _fpWP(it, q[0], q[1]); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); };
        ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = _fpRgba(c, 0.14 * pul); ctx.lineWidth = 8; path(pts); ctx.globalCompositeOperation = "source-over"; ctx.strokeStyle = _fpRgba(c, 0.9 * pul); ctx.lineWidth = 2; path(pts);
        const br = pts.slice(4, 7).map((q, i) => [q[0] + i * 0.05, q[1] - 6 - i * 7]); ctx.lineWidth = 1.5; path([pts[4]].concat(br));
    },
    beam: (it, f) => {   // a timber support: two posts, a lintel and a cross brace
        const H = FP_WALL_H; for (const u of [0.04, 0.93]) _fpWQuad(it, u, u + 0.04, 0, H, "#6a4a2c", "rgba(5,7,15,0.55)", 1); _fpWQuad(it, 0.02, 0.98, H - 9, H - 2, "#7a5a36", "rgba(5,7,15,0.55)", 1);
        _fpWLine(it, 0.08, 6, 0.93, H - 9, "#5a3e24", 3); _fpWLine(it, 0.93, 6, 0.08, H - 9, "rgba(90,62,36,0.6)", 2); for (const u of [0.05, 0.94]) for (const z of [14, 40]) { const p = _fpWP(it, u + 0.02, z); ctx.fillStyle = "#c9b890"; ctx.fillRect(p[0] - 1.5, p[1] - 1.5, 3, 3); }
    },
    chain: (it, f) => {   // hanging chains: links alternating, swaying a little, ending in a hook
        const n = 2 + it.seed % 2; for (let k = 0; k < n; k++) { const u = 0.15 + k * 0.3, len = 26 + ((it.seed >>> k) % 22), sway = Math.sin(f * 0.03 + it.seed + k) * 2; for (let l = 0; l < len / 5; l++) { const p = _fpWP(it, u + sway * 0.002 * l, 74 - l * 5); ctx.strokeStyle = l & 1 ? "#8a93a6" : "#5a6272"; ctx.lineWidth = 2; ctx.beginPath(); if (l & 1) ctx.ellipse(p[0], p[1], 1.5, 3, 0, 0, 6.2832); else ctx.ellipse(p[0], p[1], 3, 1.5, 0, 0, 6.2832); ctx.stroke(); }
            const h = _fpWP(it, u, 74 - len); ctx.strokeStyle = "#b8c0d0"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(h[0], h[1] + 3, 4, 0, 3.6); ctx.stroke(); }
    },
    claw: (it, f) => {   // four deep gouges: something very large lives here
        const z0 = it.z || 22; for (let k = 0; k < 4; k++) { const u = 0.3 + k * 0.07; _fpWLine(it, u, z0 + 40 - k * 2, u + 0.1, z0, "rgba(0,0,0,0.7)", 3); _fpWLine(it, u + 0.006, z0 + 40 - k * 2, u + 0.106, z0, "rgba(255,225,190,0.35)", 1); }
    },
    ooze_drip: (it, f) => {   // streaks of ooze running down the wall, a bead sliding down each
        const c = it.colour || "#8a4aff"; for (let k = 0; k < 4; k++) { const u = 0.12 + k * 0.22 + ((it.seed >>> k) % 5) * 0.01, len = 20 + ((it.seed >>> (k + 1)) % 40), top = 74 - ((it.seed >>> k) % 8);
            _fpWQuad(it, u, u + 0.035, top - len, top, _fpRgba(c, 0.42), null); const p = _fpWP(it, u + 0.0175, top - len); ctx.fillStyle = _fpRgba(c, 0.6); ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, 6.2832); ctx.fill();
            const ph = ((f * 0.6 + k * 17 + it.seed) % 60) / 60, b = _fpWP(it, u + 0.0175, top - len * ph); ctx.fillStyle = _fpRgba(c, 0.85); ctx.beginPath(); ctx.arc(b[0], b[1], 2, 0, 6.2832); ctx.fill(); }
    },
    lamp: (it, f) => {   // a caged work lamp on a bracket, with a glare
        const c = it.colour || "#ffe9a0", fl = it.h ? (0.55 + 0.45 * Math.sin(f * 0.13 + it.seed) * (Math.sin(f * 0.019 + it.seed) > 0.05 ? 1 : 0.15)) : 1, z = it.z || 52, p = _fpWP(it, 0.5, z);
        ctx.strokeStyle = "#3a4050"; ctx.lineWidth = 3; ctx.beginPath(); const q = _fpWP(it, 0.5, z - 12); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        ctx.fillStyle = "#1d222c"; ctx.fillRect(p[0] - 9, p[1] - 8, 18, 14); ctx.fillStyle = _fpRgba(c, 0.55 + 0.45 * Math.max(0, fl)); ctx.fillRect(p[0] - 7, p[1] - 6, 14, 10); ctx.strokeStyle = "rgba(10,12,18,0.8)"; ctx.lineWidth = 1; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(p[0] + i * 4, p[1] - 6); ctx.lineTo(p[0] + i * 4, p[1] + 4); ctx.stroke(); }
        ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(p[0], p[1], 2, p[0], p[1], 46); g.addColorStop(0, _fpRgba(c, 0.5 * Math.max(0, fl))); g.addColorStop(1, _fpRgba(c, 0)); ctx.fillStyle = g; ctx.fillRect(p[0] - 46, p[1] - 46, 92, 92); ctx.globalCompositeOperation = "source-over";
    },
    ladder: (it, f) => {   // a steel ladder bolted to the wall
        _fpWQuad(it, 0.3, 0.335, 0, 70, "#7d8aa6", "rgba(5,7,15,0.5)", 1); _fpWQuad(it, 0.665, 0.7, 0, 70, "#7d8aa6", "rgba(5,7,15,0.5)", 1); for (let z = 8; z < 70; z += 9) _fpWLine(it, 0.31, z, 0.69, z, "#aab6cc", 2);
    },
    scoreboard: (it, f) => {   // the arena scoreboard: a title bar and two lit counters ticking over
        const z0 = it.z || 22, c = it.colour || "#ff4a3a"; _fpWQuad(it, 0.03, 0.97, z0, z0 + 46, "#0a0c12", "rgba(200,210,235,0.6)", 2); _fpWQuad(it, 0.08, 0.92, z0 + 36, z0 + 42, _fpRgba(c, 0.7 + 0.2 * Math.sin(f * 0.05)), null);
        for (let side = 0; side < 2; side++) for (let d = 0; d < 3; d++) { const u0 = 0.1 + side * 0.44 + d * 0.12, on = ((Math.floor(f / 40) + d * 3 + side * 5 + it.seed) % 4) > 0; _fpWQuad(it, u0, u0 + 0.09, z0 + 6, z0 + 30, on ? _fpRgba(c, 0.85) : _fpRgba(c, 0.18), null); _fpWQuad(it, u0 + 0.02, u0 + 0.07, z0 + 16, z0 + 20, "#0a0c12", null); }
        _fpWQuad(it, 0.47, 0.53, z0 + 14, z0 + 22, _fpRgba("#ffd34d", 0.8), null);
    },
    plate: (it, f) => {   // a riveted, rusty metal patch bolted over the rock
        const z0 = it.z || 18, hh = it.h || 36; _fpWQuad(it, 0.06, 0.94, z0, z0 + hh, "#6a5a4a", "rgba(5,7,15,0.55)", 1.5); _fpWQuad(it, 0.06, 0.94, z0 + hh - 8, z0 + hh, "rgba(160,90,40,0.5)", null); _fpWLine(it, 0.06, z0 + hh * 0.5, 0.94, z0 + hh * 0.5, "rgba(10,10,12,0.4)", 1);
        for (const u of [0.1, 0.9]) for (const z of [z0 + 4, z0 + hh - 4]) { const p = _fpWP(it, u, z); ctx.fillStyle = "#c9b890"; ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, 6.2832); ctx.fill(); }
    },
    moss: (it, f) => {   // patches of moss and fungus in the damp low part of the wall
        for (let k = 0; k < 6; k++) { const p = _fpWP(it, 0.08 + k * 0.15 + ((it.seed >>> k) % 5) * 0.01, 4 + ((it.seed >>> (k + 2)) % 4) * 7); ctx.fillStyle = k & 1 ? "rgba(70,140,70,0.75)" : "rgba(50,110,60,0.75)"; ctx.beginPath(); ctx.ellipse(p[0], p[1], 8 + (k % 3) * 3, 4 + (k % 2) * 2, 0, 0, 6.2832); ctx.fill();
            if ((it.seed + k) % 4 === 0) { ctx.fillStyle = "rgba(150,255,180," + (0.5 + 0.3 * Math.sin(f * 0.05 + k)) + ")"; ctx.beginPath(); ctx.arc(p[0] + 2, p[1] - 3, 1.6, 0, 6.2832); ctx.fill(); } }
    },
    bulbs: (it, f) => {   // a string of coloured bulbs sagging along the top of the wall
        const n = Math.max(4, Math.round(Math.hypot(it.b[0] - it.a[0], it.b[1] - it.a[1]) * 1.6)), cols = ["#ff4a3a", "#ffd34d", "#6dff5a", "#6adfff", "#d94aff"]; ctx.strokeStyle = "#1a1d26"; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 0; k <= n; k++) { const u = k / n, p = _fpWP(it, u, 68 - Math.sin(u * 3.1416) * 7); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        for (let k = 0; k <= n; k++) { const u = k / n, p = _fpWP(it, u, 68 - Math.sin(u * 3.1416) * 7 - 2), on = (Math.floor(f / 24) + k + it.seed) % 6 !== 0; ctx.fillStyle = on ? cols[(k + it.seed) % 5] : "#2a2e3a"; ctx.beginPath(); ctx.arc(p[0], p[1], 2.4, 0, 6.2832); ctx.fill(); if (on) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = _fpRgba(cols[(k + it.seed) % 5], 0.18); ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, 6.2832); ctx.fill(); ctx.globalCompositeOperation = "source-over"; } }
    },
    window_blind: (it, f) => {   // hanging window blinds
        const z1 = it.z || 70; for (let k = 0; k < 7; k++) _fpWQuad(it, 0.05, 0.95, z1 - 3 - k * 5, z1 - 1 - k * 5, "#b8b098", "rgba(60,50,30,0.5)", 1);
    },
};
function _fpDrawWDecor(it) { const fn = (facilityStyleRoom(it.room) && FP_STYLE_WALL[it.kind]) || FP_WALL_KINDS[it.kind]; if (fn) fn(it, _fpFrame()); }

// ═════════════ FURNITURE ═════════════
// Returns true if it drew the kind. `it` is one tile of a solid prop (sx / sy: whether its +x / +y face is exposed, as for the desks).
const FP_SMALL_PROPS = new Set(["plant", "cooler", "bin", "barrel", "beanbag", "telescope", "floodlight", "cart", "teleporter", "table", "pingpong", "rail", "spool", "toolbox", "chair", "toppled_rack"]);   // (a toppled rack lies at an angle: the floor shows round it in its cells)
// the floor under a solid piece (its own tile is solid, so the tile itself is not drawn): the plain floor, the decals that lie under props, and the room's darkness
function _fpFloorUnder(it) {
    const x = it.x, y = it.y, c = _fpP(x, y, 0); ctx.fillStyle = "#0d1424"; ctx.beginPath(); ctx.moveTo(c[0], c[1] - TILE_H); ctx.lineTo(c[0] + TILE_W, c[1]); ctx.lineTo(c[0], c[1] + TILE_H); ctx.lineTo(c[0] - TILE_W, c[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(60,90,140,0.25)"; ctx.lineWidth = 1; ctx.stroke(); const u = _fp.underOps && _fp.underOps.get(x + "," + y); if (u) _fpDrawOps(u, c[0], c[1], "u" + x + "," + y); if (typeof _fpTileLight === "function") _fpDarkTile(c[0], c[1], _fpTileLight(x, y, it.room));
}
function _fpDecorProp(it) {
    const k = it.kind, f = _fpFrame(), seed = it.seed || 0, x = it.x, y = it.y;
    if (FP_SMALL_PROPS.has(k)) _fpFloorUnder(it);   // the floor the piece stands on (its tile is solid, so the tile itself is not drawn)
    if (facilityStyleRoom(it.room) && _fpStyleProp(it)) return true;   // (the crystal laboratory style: js/facilitystyle.js)
    if (k === "plant") {   // a potted plant: a pot, then fronds (dead and brown if the seed says)
        const dead = seed % 3 === 0; _fpBox(x - 0.28, y - 0.28, x + 0.28, y + 0.28, 0, 16, "#6a3a22", "#8a4a2a", "#6e3a20");
        const cols = dead ? ["#7a6a3a", "#5a4a28", "#8a7a46"] : ["#2f9a4a", "#1f7a3a", "#4ab85a"]; for (let i = 0; i < 7; i++) { const a = i * 0.9 + seed, b = _fpP(x, y, 16), dx = Math.cos(a) * (10 + (i % 3) * 3), dy = -18 - (i % 4) * 7; ctx.strokeStyle = cols[i % 3]; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.quadraticCurveTo(b[0] + dx, b[1] + dy, b[0] + dx * 1.5, b[1] + dy * 0.7 + 6); ctx.stroke(); } ctx.lineCap = "butt";
    } else if (k === "vending") {   // a vending machine: a lit window of products, a coin slot, a dispenser flap
        _fpPrism(it, 66, "#3a4560", "#1d2438", "#161c2e");
        if (it.sy) { _fpFaceY(it, 0.08, 0.92, 6, 62, "#0c1220", "rgba(190,205,235,0.5)"); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) _fpFaceY(it, 0.14 + c * 0.17, 0.26 + c * 0.17, 26 + r * 11, 33 + r * 11, ["#ff6a4a", "#ffd34d", "#6adfff", "#6dff5a", "#d94aff"][(r * 4 + c + seed) % 5], null);
            _fpFaceY(it, 0.2, 0.8, 8, 17, "#05070c", "rgba(180,190,210,0.4)"); const g = _fpP(x, y + 0.5, 58); ctx.fillStyle = "rgba(143,227,255," + (0.6 + 0.3 * Math.sin(f * 0.06 + seed)) + ")"; ctx.fillRect(g[0] - 10, g[1], 20, 2); }
    } else if (k === "cooler") {   // a water cooler
        _fpBox(x - 0.3, y - 0.3, x + 0.3, y + 0.3, 0, 30, "#cfd8e0", "#9fb0c0", "#7d8ea0"); const b = _fpP(x, y, 30), t = _fpP(x, y, 58); ctx.fillStyle = "rgba(120,200,255,0.55)"; ctx.beginPath(); ctx.ellipse(b[0], (b[1] + t[1]) / 2, 11, 14, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "rgba(220,245,255,0.8)"; ctx.lineWidth = 1.5; ctx.stroke();
        const d = _fpP(x, y + 0.3, 22); ctx.fillStyle = "#3a8ad0"; ctx.fillRect(d[0] - 3, d[1], 6, 3);
    } else if (k === "couch") {   // a long low sofa along +x: seat cushions, a backrest on the far (-y) side, arms at the ends
        _fpPrism(it, 18, it.seed % 2 ? "#6a3a4a" : "#3a4a6a", "#2a1a22", "#22141b");
        _fpBox(x - 0.5, y - 0.5, x + 0.5, y - 0.28, 18, 40, it.seed % 2 ? "#5a2f3e" : "#2f3d5a", "#241520", "#1c1018");
        const c = _fpP(x, y, 19); ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(c[0] - TILE_W * 0.5, c[1] - TILE_H * 0.5); ctx.lineTo(c[0] + TILE_W * 0.5, c[1] + TILE_H * 0.5); ctx.stroke();
    } else if (k === "table") {   // a low table: a slab on legs, a couple of things on it
        _fpBox(x - 0.5, y - 0.5, x + 0.5, y + 0.5, 20, 25, "#7a5a3a", "#4a3422", "#3a2818"); for (const [a, b] of [[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]]) { const p = _fpP(x + a, y + b, 0), q = _fpP(x + a, y + b, 20); ctx.strokeStyle = "#2a1c10"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
        if (seed % 2) { const m = _fpP(x - 0.1, y, 26); ctx.fillStyle = "#e8e0c8"; ctx.fillRect(m[0] - 4, m[1] - 5, 8, 5); }
    } else if (k === "pingpong") {   // a table-tennis table: a green slab, a white centre line, a net
        _fpBox(x - 0.5, y - 0.5, x + 0.5, y + 0.5, 20, 26, "#1f6a4a", "#14402e", "#0f3022"); if (it.sx) { const a = _fpP(x, y - 0.5, 26), b = _fpP(x, y + 0.5, 26); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        const p = _fpP(x + 0.5, y, 20), q = _fpP(x + 0.5, y, 0); ctx.strokeStyle = "#1a1a20"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    } else if (k === "pump") {   // A SEWER PUMP HOUSING (Milestone Four; the Flux Technician moves it): a squat dark-steel box, a motor drum on top, a toxic-green gauge glowing on its side
        _fpPrism(it, 28, "#46505a", "#2a323b", "#20262e", "rgba(190,220,200,0.18)");
        if (it.sy) { _fpFaceY(it, 0.08, 0.92, 4, 6, "rgba(10,14,12,0.6)", null); _fpFaceY(it, 0.18, 0.36, 12, 21, "rgba(125,255,74,0.85)", "#0b120c"); }
        if (it.sx) { _fpFaceX(it, 0.08, 0.92, 4, 6, "rgba(10,14,12,0.6)", null); _fpFaceX(it, 0.62, 0.8, 12, 21, "rgba(125,255,74,0.7)", "#0b120c"); }
        const c0 = _fpP(x, y, 28), c1 = _fpP(x, y, 42), rx = TILE_W * 0.32, ry = TILE_H * 0.32;
        ctx.fillStyle = "#2c343c"; ctx.beginPath(); ctx.ellipse(c0[0], c0[1], rx, ry, 0, 0, 3.1416); ctx.lineTo(c1[0] - rx, c1[1]); ctx.ellipse(c1[0], c1[1], rx, ry, 0, 3.1416, 0, true); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#56616c"; ctx.beginPath(); ctx.ellipse(c1[0], c1[1], rx, ry, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "rgba(125,255,74,0.45)"; ctx.lineWidth = 1; ctx.stroke();
    } else if (k === "valve") {   // A SEWER VALVE HOUSING (Milestone Four; the Flux Technician moves it): a low steel block, a stub of pipe rising from it, a rust-red handwheel on top, a green tell-tale
        _fpPrism(it, 18, "#46505a", "#2a323b", "#20262e", "rgba(190,220,200,0.18)");
        if (it.sy) _fpFaceY(it, 0.6, 0.8, 8, 13, "rgba(125,255,74,0.85)", "#0b120c");
        const p0 = _fpP(x, y, 18), p1 = _fpP(x, y, 34); ctx.strokeStyle = "#1c2228"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); ctx.strokeStyle = "#5c6873"; ctx.lineWidth = 4.5; ctx.stroke();
        const rx = TILE_W * 0.3, ry = TILE_H * 0.3; ctx.strokeStyle = "#8a2e22"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p1[0], p1[1], rx, ry, 0, 0, 6.2832); ctx.stroke();
        ctx.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const an = i * 1.0472 + seed; ctx.beginPath(); ctx.moveTo(p1[0] - Math.cos(an) * rx, p1[1] - Math.sin(an) * ry); ctx.lineTo(p1[0] + Math.cos(an) * rx, p1[1] + Math.sin(an) * ry); ctx.stroke(); }
    } else if (k === "crate") {   // a wooden crate with slats, stencilled
        _fpPrism(it, 34, "#9a7a4a", "#6a5030", "#54401f", "rgba(255,230,160,0.3)"); if (it.sy) { _fpFaceY(it, 0.0, 1.0, 14, 16, "rgba(40,24,10,0.6)", null); _fpFaceY(it, 0.0, 1.0, 26, 28, "rgba(40,24,10,0.6)", null); _fpFaceY(it, 0.06, 0.94, 3, 5, "rgba(40,24,10,0.45)", null); } if (it.sx) { _fpFaceX(it, 0.0, 1.0, 14, 16, "rgba(40,24,10,0.5)", null); }
        if (seed % 3 === 0 && it.sy) _fpFaceY(it, 0.3, 0.7, 14, 24, "rgba(255,210,26,0.65)", null);   // a hazard label
    } else if (k === "cave_scrap") {   // the old scrap over its way in, in GRAFT's garden: brown, a plate on it
        _fpPrism(it, 24, "#564733", "#4a3c2c", "#3a2f22", "rgba(255,230,190,0.16)"); if (it.sy) _fpFaceY(it, 0.1, 0.7, 6, 20, "#6b4a36", null);
    } else if (k === "cave_crystal") {   // THE BANNED CAVE's dark cluster, a plain stand-in for a device the 3D view fails on (the real one: view3d/bannedcave.js)
        _fpPrism(it, 74, "#26124c", "#140a26", "#0a0613", "rgba(143,77,255,0.7)");
    } else if (k === "cave_heap") {   // ... and its dead monitors: a dark box, a red power light
        _fpPrism(it, 26, "#4a525c", "#2c323a", "#1c2128", "rgba(255,255,255,0.14)"); if (it.sy) { _fpFaceY(it, 0.14, 0.86, 7, 22, "#07090c", null); _fpFaceY(it, 0.8, 0.88, 2, 5, "#ff3a2a", null); }
    } else if (k === "crate_stack") {   // two crates high
        _fpPrism(it, 64, "#8a6a40", "#5e4628", "#4a361c", "rgba(255,230,160,0.3)"); if (it.sy) { for (const z of [30, 32]) _fpFaceY(it, 0, 1, z, z + 2, "rgba(30,18,8,0.7)", null); _fpFaceY(it, 0, 1, 14, 16, "rgba(40,24,10,0.55)", null); _fpFaceY(it, 0, 1, 46, 48, "rgba(40,24,10,0.55)", null); }
    } else if (k === "barrel") {   // an oil drum: ribs, a coloured band, a rusty lid
        const c0 = _fpP(x, y, 0), c1 = _fpP(x, y, 38), rx = TILE_W * 0.45, ry = TILE_H * 0.45, col = ["#8a3a2a", "#2a5a8a", "#6a6a2a"][seed % 3];
        ctx.fillStyle = _fpShade(col, 0.7); ctx.beginPath(); ctx.ellipse(c0[0], c0[1], rx, ry, 0, 0, 3.1416); ctx.lineTo(c1[0] - rx, c1[1]); ctx.ellipse(c1[0], c1[1], rx, ry, 0, 3.1416, 0, true); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(c1[0], c1[1], rx, ry, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1; ctx.stroke(); for (const z of [10, 26]) { const q = _fpP(x, y, z); ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.beginPath(); ctx.ellipse(q[0], q[1], rx, ry, 0, 0, 3.1416); ctx.stroke(); }
        if (seed % 4 === 0) { const q = _fpP(x, y, 38); ctx.fillStyle = "rgba(255,210,26,0.9)"; ctx.beginPath(); ctx.ellipse(q[0], q[1], rx * 0.45, ry * 0.45, 0, 0, 6.2832); ctx.fill(); }
    } else if (k === "locker") {   // a tall metal locker, a door slit, a handle, a dent
        _fpPrism(it, 66, "#5a6a7e", "#33404f", "#28323f"); if (it.sy) { for (let i = 0; i < 2; i++) { _fpFaceY(it, 0.04 + i * 0.5, 0.46 + i * 0.5, 4, 62, "rgba(255,255,255,0.05)", "rgba(10,14,22,0.7)"); _fpFaceY(it, 0.1 + i * 0.5, 0.4 + i * 0.5, 50, 56, "rgba(10,14,22,0.65)", null); _fpFaceY(it, 0.38 + i * 0.5, 0.42 + i * 0.5, 28, 36, "#c8d4e0", null); } }
    } else if (k === "cabinet") {   // a filing / lab cabinet: drawers with handles
        _fpPrism(it, 46, "#8a98a8", "#566272", "#454f5c", "rgba(255,255,255,0.3)"); if (it.sy) for (let r = 0; r < 3; r++) { _fpFaceY(it, 0.06, 0.94, 3 + r * 14, 15 + r * 14, "rgba(255,255,255,0.05)", "rgba(10,14,22,0.6)"); _fpFaceY(it, 0.4, 0.6, 8 + r * 14, 10 + r * 14, "#e0e6ee", null); }
    } else if (k === "bin") {   // a rubbish bin, overflowing
        _fpBox(x - 0.25, y - 0.25, x + 0.25, y + 0.25, 0, 22, "#3a4250", "#2a303c", "#222832"); const t = _fpP(x, y, 24); ctx.fillStyle = "rgba(225,225,215,0.8)"; ctx.fillRect(t[0] - 6, t[1] - 6, 6, 6); ctx.fillStyle = "rgba(180,190,200,0.8)"; ctx.fillRect(t[0] + 1, t[1] - 4, 5, 5);
    } else if (k === "sink") {   // a washroom counter with a basin and taps
        _fpPrism(it, 34, "#dfe8ec", "#9aaab2", "#7d8e98", "rgba(255,255,255,0.5)"); const t = _fpP(x, y, 35); ctx.fillStyle = "#6f8e9a"; ctx.beginPath(); ctx.ellipse(t[0], t[1], 12, 6, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "#c0ccd4"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(t[0], t[1] - 6); ctx.lineTo(t[0], t[1] - 13); ctx.lineTo(t[0] + 4, t[1] - 13); ctx.stroke();
    } else if (k === "stall") {   // a toilet stall: partition walls, a door with a lock
        _fpPrism(it, 58, "#4a8a96", "#2c5660", "#224650"); if (it.sy) { _fpFaceY(it, 0.1, 0.9, 6, 52, "rgba(255,255,255,0.06)", "rgba(10,30,36,0.7)"); _fpFaceY(it, 0.42, 0.58, 28, 34, seed % 2 ? "#ff4a3a" : "#6dff5a", null); }
    } else if (k === "pallet") {   // a loaded pallet: boxes wrapped in film
        _fpPrism(it, 26, "#b8b4a0", "#7e7a68", "#68644f", "rgba(255,255,255,0.4)"); if (it.sy) { _fpFaceY(it, 0.03, 0.97, 0, 6, "#6a5232", null); _fpFaceY(it, 0.05, 0.95, 10, 22, "rgba(255,255,255,0.1)", "rgba(20,20,20,0.3)"); }
    } else if (k === "barrier") {   // a concrete jersey barrier striped orange and white, scuffed
        _fpPrism(it, 30, "#a8a39a", "#6e6a60", "#585449", "rgba(255,255,255,0.3)"); if (it.sy) for (let i = 0; i < 3; i++) _fpFaceY(it, 0.05 + i * 0.32, 0.25 + i * 0.32, 4, 26, i & 1 ? "rgba(240,240,232,0.55)" : "rgba(255,106,26,0.7)", null);
    } else if (k === "generator") {   // a diesel generator: ribbed housing, a gauge, a running lamp, a puff of exhaust
        _fpPrism(it, 44, "#8a6a2a", "#5a4418", "#483510"); if (it.sy) { _fpFaceY(it, 0.1, 0.9, 6, 38, "rgba(0,0,0,0.25)", "rgba(10,10,10,0.5)"); for (let i = 0; i < 4; i++) _fpFaceY(it, 0.14 + i * 0.2, 0.2 + i * 0.2, 8, 34, "rgba(0,0,0,0.35)", null); _fpFaceY(it, 0.62, 0.88, 28, 36, "#0a1a12", "rgba(200,210,200,0.5)"); }
        const l = _fpP(x - 0.3, y + 0.45, 38); ctx.fillStyle = Math.floor(f / 20 + seed) % 5 ? "#6dff5a" : "#ff4a3a"; ctx.beginPath(); ctx.arc(l[0], l[1], 2.5, 0, 6.2832); ctx.fill();
        if (seed % 2 === 0) { const e = _fpP(x + 0.3, y - 0.3, 44); for (let i = 0; i < 3; i++) { const ph = ((f * 0.5 + i * 12 + seed * 5) % 36) / 36; ctx.fillStyle = "rgba(170,170,180," + 0.3 * (1 - ph) + ")"; ctx.beginPath(); ctx.arc(e[0] + Math.sin(ph * 6 + i) * 4, e[1] - ph * 26, 3 + ph * 5, 0, 6.2832); ctx.fill(); } }
    } else if (k === "console") {   // a control console: a sloped panel of screens and lit keys, scrolling data
        _fpPrism(it, 28, "#3a4258", "#222a3c", "#1a2030"); const t = _fpP(x, y, 29), c = it.seed % 3 === 0 ? "#ff6a4a" : it.seed % 3 === 1 ? "#6adfff" : "#6dff5a";
        ctx.fillStyle = "#07090e"; ctx.fillRect(t[0] - 13, t[1] - 17, 26, 13); ctx.fillStyle = _fpRgba(c, 0.18 + 0.08 * Math.sin(f * 0.05 + seed)); ctx.fillRect(t[0] - 11, t[1] - 15, 22, 9);
        for (let i = 0; i < 5; i++) { ctx.fillStyle = _fpRgba(c, 0.85); ctx.fillRect(t[0] - 10, t[1] - 14 + i * 1.8, 4 + ((f / 6 + i * 3 + seed) % 14), 1); }
        for (let i = 0; i < 4; i++) { ctx.fillStyle = Math.floor(f / 25 + i * 2 + seed) % 5 === 0 ? "#ffd34d" : "rgba(143,227,255,0.6)"; ctx.fillRect(t[0] - 9 + i * 5, t[1] - 1, 3, 2); }
    } else if (k === "display_case") {   // a plinth with a glass case and a glowing exhibit inside
        _fpPrism(it, 18, "#2a3040", "#1a2030", "#141a28"); const g = it.id === "case_b" ? "#ffb347" : it.id === "case_c" ? "#a64dff" : "#6adfff"; _fpBox(x - 0.4, y - 0.4, x + 0.4, y + 0.4, 18, 56, "rgba(160,225,255,0.14)", "rgba(160,225,255,0.2)", "rgba(160,225,255,0.12)", "rgba(220,245,255,0.7)");
        const c = _fpP(x, y, 34); ctx.fillStyle = _fpRgba(g, 0.8); ctx.beginPath(); ctx.moveTo(c[0], c[1] - 9); ctx.lineTo(c[0] + 6, c[1]); ctx.lineTo(c[0], c[1] + 9); ctx.lineTo(c[0] - 6, c[1]); ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = _fpRgba(g, 0.15 + 0.08 * Math.sin(f * 0.06 + seed)); ctx.beginPath(); ctx.arc(c[0], c[1], 16, 0, 6.2832); ctx.fill(); ctx.globalCompositeOperation = "source-over";
    } else if (k === "telescope") {   // a viewing scope on a stand
        const b = _fpP(x, y, 0), t = _fpP(x, y, 40); ctx.strokeStyle = "#2a2e38"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b[0] - 8, b[1] + 2); ctx.lineTo(t[0], t[1]); ctx.lineTo(b[0] + 8, b[1] + 2); ctx.stroke();
        ctx.strokeStyle = "#c9d6f0"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(t[0] - 14, t[1] - 4); ctx.lineTo(t[0] + 8, t[1] + 8); ctx.stroke(); ctx.lineCap = "butt"; ctx.strokeStyle = "#8fe3ff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(t[0] + 8, t[1] + 8); ctx.lineTo(t[0] + 12, t[1] + 10); ctx.stroke();
    } else if (k === "floodlight") {   // a tall floodlight on a pole with a glare
        const b = _fpP(x, y, 0), t = _fpP(x, y, 96); ctx.strokeStyle = "#3a4050"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(t[0], t[1]); ctx.stroke(); _fpBox(x - 0.28, y - 0.28, x + 0.28, y + 0.28, 0, 8, "#2a303c", "#1d222c", "#161a22");
        ctx.fillStyle = "#222836"; ctx.fillRect(t[0] - 13, t[1] - 8, 26, 12); for (let i = 0; i < 4; i++) { ctx.fillStyle = "rgba(255,244,200,0.95)"; ctx.fillRect(t[0] - 11 + i * 6, t[1] - 5, 4, 6); }
        ctx.globalCompositeOperation = "lighter"; const gl = ctx.createRadialGradient(t[0], t[1], 2, t[0], t[1], 40); gl.addColorStop(0, "rgba(255,240,190,0.5)"); gl.addColorStop(1, "rgba(255,240,190,0)"); ctx.fillStyle = gl; ctx.fillRect(t[0] - 40, t[1] - 40, 80, 80); ctx.globalCompositeOperation = "source-over";
    } else if (k === "teleporter") {   // a teleport pad's emitter pylon: a post with a ring of light spinning
        _fpBox(x - 0.3, y - 0.3, x + 0.3, y + 0.3, 0, 14, "#3a2f6a", "#241d46", "#1a1534"); for (let i = 0; i < 3; i++) { const z = 22 + i * 14 + Math.sin(f * 0.05 + i) * 3, c = _fpP(x, y, z); ctx.strokeStyle = _fpRgba("#a64dff", 0.55 + 0.3 * Math.sin(f * 0.07 + i)); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(c[0], c[1], 14 - i * 2, 6 - i, 0, 0, 6.2832); ctx.stroke(); }
        ctx.globalCompositeOperation = "lighter"; const g = _fpP(x, y, 40); ctx.fillStyle = "rgba(166,77,255,0.14)"; ctx.beginPath(); ctx.arc(g[0], g[1], 22, 0, 6.2832); ctx.fill(); ctx.globalCompositeOperation = "source-over";
    } else if (k === "rail") {   // a safety rail: posts and two bars
        const a = _fpP(x - 0.5, y, 0), b = _fpP(x + 0.5, y, 0); for (const z of [14, 28]) { const p = _fpP(x - 0.5, y, z), q = _fpP(x + 0.5, y, z); ctx.strokeStyle = z === 28 ? "#ffd21a" : "#c9d6f0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); } ctx.strokeStyle = "#3a4258"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0], a[1] - 30); ctx.stroke();
    } else if (k === "desk") {   // an office desk with a lamp and a mug
        _fpPrism(it, 28, "#8a7a5a", "#5a4a30", "#463a20"); const t = _fpP(x, y, 29); if (seed % 3 === 0) { ctx.fillStyle = "#e8e0c8"; ctx.fillRect(t[0] - 3, t[1] - 5, 6, 5); } else if (seed % 3 === 1) { ctx.strokeStyle = "#2a2e38"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(t[0] - 3, t[1] - 12); ctx.stroke(); ctx.fillStyle = "#ffe9a0"; ctx.fillRect(t[0] - 8, t[1] - 15, 8, 3); }
    } else if (k === "beanbag") {   // a slouched beanbag
        const c = _fpP(x, y, 6); ctx.fillStyle = ["#d94a6a", "#4ab8d9", "#e0b83a", "#6ad94a"][seed % 4]; ctx.beginPath(); ctx.ellipse(c[0], c[1], 20, 12, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.2)"; ctx.beginPath(); ctx.ellipse(c[0] - 4, c[1] - 4, 10, 5, 0, 0, 6.2832); ctx.fill();
    } else if (k === "cart") {   // a lab trolley: two shelves of glassware on wheels
        _fpBox(x - 0.4, y - 0.25, x + 0.4, y + 0.25, 0, 3, "#2a303c", "#1d222c", "#161a22"); _fpBox(x - 0.4, y - 0.25, x + 0.4, y + 0.25, 24, 27, "#cfd8e0", "#8e9eae", "#6e7e8e"); const t = _fpP(x, y, 27); ctx.fillStyle = "rgba(120,230,255,0.7)"; ctx.fillRect(t[0] - 9, t[1] - 9, 5, 9); ctx.fillStyle = "rgba(160,255,150,0.7)"; ctx.fillRect(t[0] + 2, t[1] - 7, 5, 7);
    } else if (k === "speaker") {   // a PA speaker stack: a cabinet with two cones and a horn on top
        _fpPrism(it, 52, "#2a2e38", "#1b1e26", "#15171e"); if (it.sy) { for (const [u, z, r] of [[0.5, 14, 0.32], [0.5, 36, 0.24]]) { const c = _fpP(x, y + 0.5, z); ctx.fillStyle = "#0b0c10"; ctx.beginPath(); ctx.ellipse(c[0], c[1], 14 * r / 0.32 * 0.9, 9 * r / 0.32 * 0.9, 0, 0, 6.2832); ctx.fill(); ctx.strokeStyle = "rgba(160,170,190,0.55)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = "#3a3f4c"; ctx.beginPath(); ctx.ellipse(c[0], c[1], 5, 3, 0, 0, 6.2832); ctx.fill(); } }
        const h = _fpP(x, y, 56); ctx.fillStyle = "#4a505e"; ctx.beginPath(); ctx.moveTo(h[0] - 9, h[1]); ctx.lineTo(h[0] + 9, h[1]); ctx.lineTo(h[0] + 14, h[1] - 10); ctx.lineTo(h[0] - 14, h[1] - 10); ctx.closePath(); ctx.fill();
    } else if (k === "spool") {   // a cable drum on its side
        const c0 = _fpP(x, y, 0), c1 = _fpP(x, y, 26), rx = TILE_W * 0.42, ry = TILE_H * 0.42; ctx.fillStyle = "#6a4a2c"; ctx.beginPath(); ctx.ellipse(c0[0], c0[1], rx, ry, 0, 0, 3.1416); ctx.lineTo(c1[0] - rx, c1[1]); ctx.ellipse(c1[0], c1[1], rx, ry, 0, 3.1416, 0, true); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#8a6a40"; ctx.beginPath(); ctx.ellipse(c1[0], c1[1], rx, ry, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = seed % 2 ? "#d94a3a" : "#e0b83a"; ctx.beginPath(); ctx.ellipse(c1[0], c1[1], rx * 0.62, ry * 0.62, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = "#2a1c10"; ctx.beginPath(); ctx.ellipse(c1[0], c1[1], rx * 0.18, ry * 0.18, 0, 0, 6.2832); ctx.fill();
    } else if (k === "toolbox") {   // a red steel toolbox with a lid and a handle
        _fpBox(x - 0.32, y - 0.22, x + 0.32, y + 0.22, 0, 14, "#c0392b", "#8a281e", "#6e1f17", "rgba(255,200,190,0.35)"); const h = _fpP(x, y, 14); ctx.strokeStyle = "#2a2e38"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(h[0] - 7, h[1]); ctx.lineTo(h[0] - 5, h[1] - 6); ctx.lineTo(h[0] + 5, h[1] - 6); ctx.lineTo(h[0] + 7, h[1]); ctx.stroke();
    } else if (k === "chair") {   // a swivel chair: a seat, a backrest, a star base
        const b = _fpP(x, y, 0), t = _fpP(x, y, 20); ctx.strokeStyle = "#1a1d26"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(t[0], t[1]); for (const a of [0, 1.26, 2.5, 3.8, 5.0]) { ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + Math.cos(a) * 11, b[1] + Math.sin(a) * 5); } ctx.stroke();
        _fpBox(x - 0.28, y - 0.28, x + 0.28, y + 0.28, 18, 23, "#3a4a6a", "#26324a", "#1c2538"); _fpBox(x - 0.28, y - 0.3, x + 0.28, y - 0.18, 23, 44, "#33425e", "#222c42", "#19212f");
    } else return false;
    return true;
}

// ═════════════ OFF-SCREEN CULLING FOR WALLS ═════════════
// The anchor test (visibleForDraw) keeps a wall whose tall picture is far off the screen. A wall's real extent is worked out from its shape (once), and one that cannot touch the screen is skipped.
function _fpWallBounds(it) {
    const H = FP_WALL_H + Math.max(0, (it.base2 || it.base || 0) - (it.base || 0)); let zlo = -(it.drop || 0) - 6, zhi = H + 10, mx = 14, my = 14;
    const pts = [[it.a[0], it.a[1]], [it.b[0], it.b[1]]];
    if (it.kind === "rock") { const hs = _fpRockHeights(it, H); zhi = Math.max(hs[0], hs[1], hs[2]) + 12; if (!it.back) zlo = -FP_ROCK_DOWN - 6; if (it.cap) { const d = Math.max(it.cap.da === undefined ? it.cap.d : it.cap.da, it.cap.db === undefined ? 0 : it.cap.db); pts.push([it.a[0], it.a[1] - d], [it.b[0], it.b[1] - d]); if (it.cap.zb) zhi = Math.max(zhi, it.cap.zb + 8); } }
    else if (it.scaffold) { zlo = -(it.legs ? (it.legH || 0) : 10) - 14; zhi = 50; }
    else if (it.support) { zlo = -8; zhi = _fpSupportExt(it) + 10; }
    else if (/^deck_window_arena/.test(it.win || "") && it.room === "arena") { const rise = (facilityRoomHeight("observation_deck", _fp.F) - facilityRoomHeight("arena", _fp.F)) * FP_ELEV_PX + 4; zlo = -8; zhi = rise + 12; mx = 46; my = 30; pts.push([it.a[0] + 0.5, it.a[1]], [it.b[0] + 0.5, it.b[1]]); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of pts) for (const z of [zlo, zhi]) { const sx = (q[0] - it.x - (q[1] - it.y)) * TILE_W, sy = (q[0] - it.x + q[1] - it.y) * TILE_H - z; if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy; }
    const cb = it.kind === "rock" && typeof caveWallBox === "function" ? caveWallBox(it) : null;   // (the modelled rock's own strip: js/cavewalls.js)
    if (cb) { x0 = Math.min(x0, cb[0]); y0 = Math.min(y0, cb[1]); x1 = Math.max(x1, cb[2]); y1 = Math.max(y1, cb[3]); }
    return [Math.floor(x0 - mx), Math.floor(y0 - my), Math.ceil(x1 + mx), Math.ceil(y1 + my)];   // relative to the piece's ground anchor (screen of (it.x, it.y, 0))
}

function _fpWallOnScreen(it) {
    const b = it.bb || (it.bb = _fpWallBounds(it)); _fpBase = it.base || 0; const a = _fpP(it.x, it.y, 0);
    return a[0] + b[2] > 0 && a[0] + b[0] < canvas.width && a[1] + b[3] > 0 && a[1] + b[1] < canvas.height;
}
