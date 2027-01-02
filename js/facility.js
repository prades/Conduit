// ─────────────────────────────────────────────────────────
//  THE FACILITY — compiles the authored map (js/facilitymap.js) into collision and navigation, validates it (the tests run the validator), and draws the inspection map
// ─────────────────────────────────────────────────────────
// Data and logic are apart on purpose: this file never names a room. It reads FACILITY_MAP and builds, in WORLD TILES (sketch pixels / px_per_tile):
//   walls       every edge of every room outline, minus the CONFIRMED openings cut into it
//   solids      props with collision (benches, machines, the arena's circular structures), the outer path (as a no-go region)
//   rooms       the walkable outlines; a point is walkable only inside one, and outside every solid
//   nav graph   rooms joined by CONFIRMED connections (candidates can be switched in to look at, never by default)
// The arena's and the nest area's perimeters are real collision, and nothing outside every room is walkable. Nothing here invents a doorway.
// Nothing in the game calls the movement helpers yet: this is the map, its rules and its inspection map, for the facility to be wired into play once its
// geometry has been confirmed (docs/FACILITY.md).

const FAC_EPS = 1e-6;
let _facility = null, _facilitySig = "";

function facilityScale() { return (FACILITY_MAP.scale && FACILITY_MAP.scale.px_per_tile) || 20; }
// SNAP (play): every corner is moved onto the tile grid (a tile's centre is an integer, so its edges are at k + 0.5), so a wall always runs along tile edges and a floor tile is
// wholly inside or outside a room. The authored data is never changed; this only affects the copy built with { snap: true }.
let _facSnap = false;
function _facP(pt) { const s = facilityScale(); let x = pt[0] / s, y = pt[1] / s; if (_facSnap) { x = Math.round(x - 0.5) + 0.5; y = Math.round(y - 0.5) + 0.5; } return [x, y]; }
function _facPoly(poly) { return poly.map(_facP); }

// ── geometry ──
function facilityPointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
}
function _facCross(ax, ay, bx, by, cx, cy) { return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); }
// A proper crossing: the two segments cross at a point interior to both (touching, or running along one another, is not a crossing).
function facilitySegmentsCross(a, b, c, d) {
    const d1 = _facCross(a[0], a[1], b[0], b[1], c[0], c[1]), d2 = _facCross(a[0], a[1], b[0], b[1], d[0], d[1]);
    const d3 = _facCross(c[0], c[1], d[0], d[1], a[0], a[1]), d4 = _facCross(c[0], c[1], d[0], d[1], b[0], b[1]);
    return ((d1 > FAC_EPS && d2 < -FAC_EPS) || (d1 < -FAC_EPS && d2 > FAC_EPS)) && ((d3 > FAC_EPS && d4 < -FAC_EPS) || (d3 < -FAC_EPS && d4 > FAC_EPS));
}
function _facDistToLine(a, b, p) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / l; }
function _facSegPointDist(a, b, x, y) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2)) : 0;
    return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y);
}
function _facPolyArea(poly) { let s = 0; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) s += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1]; return s / 2; }

// Cut the CONFIRMED openings out of a wall segment: an opening is a segment lying on the wall's line; the part of the wall it covers is removed.
function _facTrim(a, b, openings) {
    let pieces = [[0, 1]];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    for (const o of openings) {
        const oa = o.a, ob = o.b;
        if (_facSegPointDist(a, b, oa[0], oa[1]) > 0.05 || _facSegPointDist(a, b, ob[0], ob[1]) > 0.05) continue;   // not on this wall
        let t0 = ((oa[0] - a[0]) * dx + (oa[1] - a[1]) * dy) / (len * len), t1 = ((ob[0] - a[0]) * dx + (ob[1] - a[1]) * dy) / (len * len);
        if (t0 > t1) [t0, t1] = [t1, t0];
        const next = [];
        for (const [p0, p1] of pieces) {
            if (t1 <= p0 || t0 >= p1) { next.push([p0, p1]); continue; }
            if (t0 > p0) next.push([p0, t0]);
            if (t1 < p1) next.push([t1, p1]);
        }
        pieces = next;
    }
    return pieces.filter(p => (p[1] - p[0]) * len > 0.02).map(p => [[a[0] + dx * p[0], a[1] + dy * p[0]], [a[0] + dx * p[1], a[1] + dy * p[1]]]);
}

// ── compile ──
// `extra` lets a test add openings/connections WITHOUT touching the authored data: { openings: [...], connections: [...] }.
function facilityBuild(extra) {
    const ex = extra || {}; _facSnap = !!ex.snap;
    try { return _facilityBuild(ex); } finally { _facSnap = false; }
}
function _facilityBuild(ex) {
    const M = FACILITY_MAP;
    const closed = ex.closed || [];   // rooms whose openings are CLOSED in this copy (the validator's sealed-room test)
    const widen = (o) => { const pa = _facP(o.a), pb = _facP(o.b), l = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]); if (_facSnap && l > 0 && l < 2) { pb[0] = pa[0] + (pb[0] - pa[0]) / l * 2; pb[1] = pa[1] + (pb[1] - pa[1]) / l * 2; } return [pa, pb]; };   // a door is at least two tiles wide on the grid
    const openings = (M.openings || []).concat(ex.openings || []).filter(o => !closed.some(id => (o.rooms || []).includes(id))).map(o => { const [wa, wb] = widen(o); return { id: o.id, a: wa, b: wb, rooms: o.rooms || [], door: ("door" in o) ? o.door : (M.door_type || "sliding_access_door"), cave: !!o.cave, open: !!o.open }; });   // (cave: a mouth in the rock, no frame; open: a whole side open onto the next room, no frame: the Lounge's, build 2026-11-13g)
    const rooms = M.rooms.map(r => ({ id: r.id, label: r.label, level: r.level, status: r.status, poly: _facPoly(r.polygon), edgeKinds: r.edge_kinds || null, boundary: r.boundary_type || null, objects: (r.objects || []).map(o => Object.assign({}, o, { at: _facP(o.at) })), raw: r }));
    const walls = [], rim = new Set([].concat(...rooms.filter(r => r.raw.rail_low).map(r => r.poly.map(q => q.join()))));   // (rail_low: a railing all round the room, walked into as a wall, seen over and shot over: the pool with the flask afloat, js/hazards.js)
    for (const r of rooms) {
        const p = r.poly;
        for (let i = 0; i < p.length; i++) {
            const a = p[i], b = p[(i + 1) % p.length], k0 = r.edgeKinds ? r.edgeKinds[i] : "wall", low = k0 === "rock_low" || k0 === "cliff", kind = low ? "rock" : k0, face = k0 === "cliff";   // (rock_low: a low rim of rock; cliff: one that is a raised floor's open face: build 2026-11-12a, the Nest's tunnels)
            for (const seg of _facTrim(a, b, openings)) walls.push(Object.assign({ a: seg[0], b: seg[1], room: r.id, kind, arena: !!r.raw.boundary_blocks_movement }, low ? { low: true } : {}, face ? { face: true } : {}, rim.has(a.join()) && rim.has(b.join()) ? { over: true } : {}));
        }
    }
    // DECKS (js/facilitymap.js `decks`): a bridge laid over a room's water. The water under it is floor at the deck's height (facilityDeckAt); its two long sides are edges nothing walks over, seen and shot
    // over, no wall drawn (the 3D view draws the bridge: view3d/channelbridges.js)
    const deckH = new Map((M.levels || []).map(l => [l.id, l.height || 0]));
    const decks = (M.decks || []).filter(d => rooms.some(r => r.id === d.room)).map(d => { const p = _facP([d.rect[0], d.rect[1]]), q = _facP([d.rect[2], d.rect[3]]); return { id: d.id, room: d.room, kind: d.kind, axis: d.axis || "x", x0: Math.min(p[0], q[0]), y0: Math.min(p[1], q[1]), x1: Math.max(p[0], q[0]), y1: Math.max(p[1], q[1]), h: deckH.get(d.level) || 0, rise: d.rise || [[0, 0], [1, 0]] }; });
    for (const d of decks) for (const [a, b] of d.axis === "x" ? [[[d.x0, d.y0], [d.x1, d.y0]], [[d.x0, d.y1], [d.x1, d.y1]]] : [[[d.x0, d.y0], [d.x0, d.y1]], [[d.x1, d.y0], [d.x1, d.y1]]]) walls.push({ a, b, room: d.room, kind: "open", arena: false, over: true, deck: d.id });
    // windows: glass stretches of wall. They stay in `walls` (solid to movement); a piece lying on a window is marked so that it is drawn as glass.
    const windows = (M.windows || []).map(w => ({ id: w.id, a: _facP(w.a), b: _facP(w.b), rooms: w.rooms || [], divider: !!w.divider }));   // (divider: a thin wall that is not glass, THE LOUNGE's south side: drawn solid, js/facilityplay.js)
    // Split any wall piece a window only partly covers, so the glass part is its own piece (a long wall can be glass along one stretch only).
    for (let i = walls.length - 1; i >= 0; i--) {
        const wl = walls[i], dx = wl.b[0] - wl.a[0], dy = wl.b[1] - wl.a[1], len = Math.hypot(dx, dy) || 1;
        for (const w of windows) {
            if (w.rooms.length && !w.rooms.includes(wl.room)) continue;
            if (_facDistToLine(wl.a, wl.b, w.a) > 0.05 || _facDistToLine(wl.a, wl.b, w.b) > 0.05) continue;
            let t0 = ((w.a[0] - wl.a[0]) * dx + (w.a[1] - wl.a[1]) * dy) / (len * len), t1 = ((w.b[0] - wl.a[0]) * dx + (w.b[1] - wl.a[1]) * dy) / (len * len);
            if (t0 > t1) [t0, t1] = [t1, t0]; t0 = Math.max(0, t0); t1 = Math.min(1, t1); if ((t1 - t0) * len < 0.02) continue;
            const at = t => [wl.a[0] + dx * t, wl.a[1] + dy * t], parts = [];
            if (t0 > 1e-6) parts.push(Object.assign({}, wl, { a: at(0), b: at(t0), window: undefined }));
            parts.push(Object.assign({}, wl, { a: at(t0), b: at(t1), window: w.id }, w.divider ? { divider: true } : {}));
            if (t1 < 1 - 1e-6) parts.push(Object.assign({}, wl, { a: at(t1), b: at(1), window: undefined }));
            walls.splice(i, 1, ...parts); break;
        }
    }
    const fixtures = (M.fixtures || []).map(f => ({ id: f.id, type: f.type, room: f.room, edge: f.edge, a: _facP(f.a), b: _facP(f.b), status: f.status, note: f.note }));
    const s = facilityScale();
    // the dressing: floor coverings and decor (paint and light), compiled to tiles; positions are snapped like every other point
    const floors = (M.floors || []).map(f => ({ room: f.room, style: f.style, colour: f.colour || null }));
    const rawP = p => [p[0] / facilityScale(), p[1] / facilityScale()];   // floor decor is not snapped to the grid (a ring or a cable can lie across it); wall decor and rugs are, to lie on an edge / fill whole tiles
    const decor = (M.decor || []).map(d => { const o = Object.assign({}, d), wall = FAC_WALL_DECOR.has(d.kind), axis = d.a && d.b && (Math.abs(d.a[0] - d.b[0]) < 1e-6 || Math.abs(d.a[1] - d.b[1]) < 1e-6), pt = wall && axis ? _facP : rawP;   // (decor on a diagonal wall is given on the line itself, not snapped)
        for (const k of ["at", "a", "b", "pipe"]) if (Array.isArray(d[k])) o[k] = pt(d[k]);   // (a ring or a light also has a number `a`: its alpha; an overflow grate has its pipe's foot)
        if (d.rect) { const a = _facP([d.rect[0], d.rect[1]]), b = _facP([d.rect[2], d.rect[3]]); o.rect = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; }
        if (d.path) o.path = d.path.map(pt); if (d.radius) o.radius = d.radius / s; return o; });
    const solids = (M.props || []).map(pr => {
        if (pr.shape === "circle") return { id: pr.id, room: pr.room, shape: "circle", at: _facP(pr.at), r: pr.radius / s, cargo: pr.cargo || null, provisional: !!pr.provisional_collision, status: pr.status, kind: pr.kind || null };
        if (pr.shape === "poly") return { id: pr.id, room: pr.room, shape: "rect", poly: pr.poly.map(q => _facSnap ? [q[0] / s + 0.5, q[1] / s + 0.5] : [q[0] / s, q[1] / s]), provisional: false, status: pr.status, kind: pr.kind || null, cargo: pr.cargo || null, tilted: true, face: typeof pr.face === "number" ? pr.face : null, size: typeof pr.size === "string" ? pr.size : null, stretch: typeof pr.stretch === "number" ? pr.stretch : null, at: Array.isArray(pr.at) ? (_facSnap ? [pr.at[0] / s + 0.5, pr.at[1] / s + 0.5] : [pr.at[0] / s, pr.at[1] / s]) : null };   /* (stretch: a run of shelving made the model nearest its length, stretched along it; at: where its model's origin stands, a corner unit's on its corner: the Gift Shop, 2026-11-29) */   /* (face: the way its front looks, radians from +y towards +x, for the 3D view: a piece set against a slanted wall; size: its model's, "4x1", where its outline's box is not: a straight rack turned to a slanted wall) */   // an outline as drawn (a toppled rack): not snapped, but in the snapped grid's frame
        const [x0, y0, x1, y1] = pr.rect; return { id: pr.id, room: pr.room, shape: "rect", poly: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(_facP), provisional: false, status: pr.status, kind: pr.kind || null, cargo: pr.cargo || null,
            flux: pr.flux ? { range: Math.max(1, pr.flux.range | 0 || 2), turn: !!pr.flux.turn, turned: false } : null, ...(pr.mast ? { mast: true } : {}) };   // (mast: one of THE ARENA'S STADIUM LAMPS, a floodlight the 3D view draws as a tall light mast, 2026-12-13)   // (flux: the Flux technician can move it, js/fluxmove.js; `turned` is its state in play, along the other axis)
    });
    for (const so of solids) { so.cover = FAC_COVER.has(so.kind); so.low = FAC_LOW.has(so.kind); so.water = so.kind === "river" || so.kind === "pool"; }   // (what it does besides blocking walking: FAC_COVER, FAC_LOW below; water can freeze: facilityIced)
    const bridges = (M.bridges || []).map(b => ({ id: b.id, from: b.from, to: b.to, note: b.note }));
    const pickups = (M.pickups || []).map(p => ({ id: p.id, room: p.room, at: rawP(p.at), items: (p.items || []).map(i => i.slice()), class: p.class || null, needs: p.needs || null, respawn: p.respawn || 0, note: p.note }));   // (a tile's middle, not snapped; `needs` is a relay that must be online before the case is there; `respawn`: frames until a taken one is back)
    const launchSites = (M.launchSites || []).map(s => ({ id: s.id, room: s.room, to: s.to, label: s.label, at: rawP(s.at), land: rawP(s.land), drop: s.drop ? rawP(s.drop) : null, dropTo: s.dropTo ? rawP(s.dropTo) : null, pocket: !!s.pocket, rider: !!s.rider, lift: !!s.lift, only: s.only || null, note: s.note }));   // (tiles' middles, like a pickup: js/techabilities.js; a pocket site may have no broken section; `rider`: the launcher carries the player too)
    const ledges = (M.ledges || []).map(l => ({ id: l.id, room: l.room, toRoom: l.toRoom, label: l.label || "", at: rawP(l.at), to: rawP(l.to), w: l.w || 2, note: l.note }));   // (the one way down from a raised floor, build 2026-11-07qq: js/techabilities.js)
    const rubble = (M.rubble || []).map(r => { const a = rawP(r.a), b = rawP(r.b); return { id: r.id, room: r.room, label: r.label, a, b, at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], work: rawP(r.work), solid: r.solid || null, inside: !!r.inside, tag: r.tag || null, say: r.say || null, opened: r.opened || null, note: r.note }; });   // (tag, say, opened: a choke's own words, when it is not a tunnel's)   // (on the room's edge, or a CHOKE across a passage's mouth (`solid`): js/techabilities.js, the Thermite Drill)
    const relays = (M.relays || []).map(r => ({ id: r.id, name: r.name, room: r.room, node: r.node, powers: (r.powers || []).slice(), feeds: (r.feeds || []).slice() }));   // (node: its wall node, since build 2026-11-07qq)
    const stations = (M.stations || []).map(st => ({ id: st.id, room: st.room, prop: st.prop, kind: st.kind }));
    // portals (js/facilityportals.js): the doorway's floor as a box of whole tiles, and where you stand when you come out of the other end (a tile's middle: snapped to the floor when it is used)
    const portals = (M.portals || []).map(p => { const a = _facP([p.rect[0], p.rect[1]]), b = _facP([p.rect[2], p.rect[3]]); return { id: p.id, room: p.room, to: p.to, label: p.label || "", kind: p.kind || "stairs", rect: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])], arrive: rawP(p.arrive), well: !!p.well, within: !!p.within, shut: !!p.shut, rubble: p.rubble || null, needs: p.needs || null, ...(p.secret ? { secret: true } : {}), note: p.note }; });   // (well: a stairwell in the floor, not an alcove; needs: what must be done before it opens, "junction": the electrical domain's)
    const interiors = (M.interiors || []).map(i => ({ id: i.id, under: i.under || null, offset: (i.offset || [0, 0]).slice() }));
    const outer = M.outer_path ? { id: M.outer_path.id, poly: _facPoly(M.outer_path.polygon), walkable: M.outer_path.walkable === true, navigation_link: M.outer_path.navigation_link === true } : null;
    const conns = (M.connections || []).concat(ex.connections || []).filter(c => !c.opening || openings.some(o => o.id === c.opening)).map(c => ({ id: c.id, rooms: c.rooms, opening: c.opening || null, ramp: c.ramp || null, portal: c.portal || null, deck: c.deck || null, confirmed: true }));
    const cands = ((M.candidates && M.candidates.connections) || []).map(c => ({ id: c.id, rooms: c.rooms, at: _facP(c.at), evidence: c.evidence, ramp: c.ramp_candidate || null, confirmed: false }));
    // heights: tiles above the ground floor, per level; a ramp's zone is where the floor slopes between the heights of the two levels it joins
    const levelH = new Map((M.levels || []).map(l => [l.id, l.height || 0]));
    const one = (v) => { let t = v / s; if (_facSnap) t = Math.round(t - 0.5) + 0.5; return t; };
    const ramps = (M.ramps || []).concat(ex.ramps || []).map(r => {
        const o = r.centre ? Object.assign({}, r, { centre: _facP(r.centre), r_inner: r.r_inner / s, r_outer: r.r_outer / s }) : Object.assign({}, r);
        if (r.zone) { const a = _facP([r.zone.rect[0], r.zone.rect[1]]), b = _facP([r.zone.rect[2], r.zone.rect[3]]); const bl = r.between_levels || [0, 0];
            o.zone = { x0: Math.min(a[0], b[0]), y0: Math.min(a[1], b[1]), x1: Math.max(a[0], b[0]), y1: Math.max(a[1], b[1]), axis: r.zone.axis, c0: one(r.zone.c0), c1: one(r.zone.c1), steps: r.zone.steps | 0, hA: levelH.get(bl[0]) || 0, hB: levelH.get(bl[1]) || 0 };
            if (r.zone.poly) o.zone.poly = r.zone.poly.map(q => [q[0] / s + 0.5, q[1] / s + 0.5]);   /* (poly: the slope only inside this outline, sketch px: a staircase that is not a rectangle, the hexagon ground floor's triangle of stairs) */
            if (r.zone.square) o.zone.square = { cx: r.zone.square.cx / s + 0.5, hw: r.zone.square.hw };   /* (square: the treads wrap round the top, see facilityHeightAt) */
            if (r.zone.round) { const c = _facP(r.zone.round.c); o.zone.round = { cx: c[0], cy: c[1], r0: r.zone.round.r0, r1: r.zone.round.r1 }; }   // (a BOWL: the height goes by how far from a centre, not along an axis: the sewer dungeon's round pool, docs/SEWER-DUNGEON.md)
            if (r.zone.bowl && r.zone.bowl.c) { const B = r.zone.bowl, cx = B.c[0] / s, cy = B.c[1] / s, R = (B.r || 0) / s; o.zone.bowl = { x0: cx - R, y0: cy - R, x1: cx + R, y1: cy + R, r: R, round: true, cx, cy }; }   // (THE ROUND ARENA, 2026-12-18: a CIRCLE, its middle `c` (sketch px, not put on the grid: the same in the sketch's copy and the game's) and its court's radius; the terraces rings round it)
            else if (r.zone.bowl) { const B = r.zone.bowl, p0 = _facP([B.rect[0], B.rect[1]]), p1 = _facP([B.rect[2], B.rect[3]]); o.zone.bowl = { x0: Math.min(p0[0], p1[0]), y0: Math.min(p0[1], p1[1]), x1: Math.max(p0[0], p1[0]), y1: Math.max(p0[1], p1[1]), r: (B.r || 0) / s }; } }   // (THE ARENA'S BOWL: its flat floor, a rectangle, its corners rounded by r (none: square terraces); terraces of a tile each round it, see facilityHeightAt)
        return o; });
    const candRamps = ((M.candidates && M.candidates.ramps) || []).map(r => Object.assign({}, r, { at: _facP(r.at) }));
    // bounding boxes, so a query only looks at the walls and rooms near it (the validator walks thousands of steps)
    const bbox = pts => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const q of pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); } return [x0, y0, x1, y1]; };
    for (const r of rooms) r.bb = bbox(r.poly);
    for (const w of walls) w.bb = bbox([w.a, w.b]);
    for (const so of solids) so.bb = so.shape === "circle" ? [so.at[0] - so.r, so.at[1] - so.r, so.at[0] + so.r, so.at[1] + so.r] : bbox(so.poly);
    if (outer) outer.bb = bbox(outer.poly);
    const b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
    for (const poly of rooms.map(r => r.poly).concat(outer ? [outer.poly] : [])) for (const q of poly) { b.minX = Math.min(b.minX, q[0]); b.minY = Math.min(b.minY, q[1]); b.maxX = Math.max(b.maxX, q[0]); b.maxY = Math.max(b.maxY, q[1]); }
    return { margin: ex.margin || FAC_WALL_MARGIN, snapped: !!ex.snap, levelH, rooms, walls, windows, fixtures, floors, decor, solids, pickups, launchSites, ledges, rubble, bridges, decks, stations, relays, portals, interiors, outer, openings, connections: conns, candidates: cands, ramps, candidateRamps: candRamps, exits: (M.external_exits || []).map(e => Object.assign({}, e, { at: _facP(e.at) })), bounds: b, byId: new Map(rooms.map(r => [r.id, r])) };
}
// The compiled map of the authored data (built once, again if the data changes).
function facilityGet() {
    const sig = JSON.stringify([FACILITY_MAP.scale, FACILITY_MAP.openings, FACILITY_MAP.connections, FACILITY_MAP.rooms.length]);
    if (!_facility || sig !== _facilitySig) { _facility = facilityBuild(); _facilitySig = sig; }
    return _facility;
}

// ── queries (all take an optional compiled map F, so tests can ask about a variant) ──
function _facIn(x, y, bb, m) { m = m || 0; return x >= bb[0] - m && x <= bb[2] + m && y >= bb[1] - m && y <= bb[3] + m; }
// A grid of 4 x 4 tile buckets over a compiled map: which rooms, solids and walls can touch each (a wall by its box grown by the body margin). The queries below look at the buckets a point or a short step
// is in instead of every wall and solid in the building (every unit asks several times a frame, and a route is hundreds of questions); the items keep their order, so the answers are exactly the same.
const FAC_BUCKET = 4, _FAC_NONE = [];
function _facIndex(F) {
    if (F._ix) return F._ix;
    const ix = { rooms: new Map(), solids: new Map(), walls: new Map() }, B = FAC_BUCKET, key = (bx, by) => (bx + 4096) * 8192 + (by + 4096);
    const put = (m, bb, g, item) => { for (let by = Math.floor((bb[1] - g) / B), y1 = Math.floor((bb[3] + g) / B); by <= y1; by++) for (let bx = Math.floor((bb[0] - g) / B), x1 = Math.floor((bb[2] + g) / B); bx <= x1; bx++) { const k = key(bx, by); let l = m.get(k); if (!l) m.set(k, l = []); l.push(item); } };
    for (const r of F.rooms) put(ix.rooms, r.bb, 0, r);
    for (const s of F.solids) put(ix.solids, s.bb, 0, s);
    for (const w of F.walls) put(ix.walls, w.bb, F.margin, w);
    ix.key = key; Object.defineProperty(F, "_ix", { value: ix, enumerable: false, writable: true }); return ix;
}
function _facNear(m, ix, x, y) { return m.get(ix.key(Math.floor(x / FAC_BUCKET), Math.floor(y / FAC_BUCKET))) || _FAC_NONE; }
function facilityRoomAt(x, y, F) {
    F = F || facilityGet();
    if (F.outer && _facIn(x, y, F.outer.bb) && facilityPointInPoly(x, y, F.outer.poly)) return null;   // the outer path is never a room
    const ix = _facIndex(F); for (const r of _facNear(ix.rooms, ix, x, y)) if (_facIn(x, y, r.bb) && facilityPointInPoly(x, y, r.poly)) return r;
    return null;
}
function facilitySolidAt(x, y, F) {
    F = F || facilityGet();
    const ix = _facIndex(F); for (const s of _facNear(ix.solids, ix, x, y)) if (!s.open && !(s.water && facilityIced(F, x, y)) && _facIn(x, y, s.bb) && (s.shape === "circle" ? Math.hypot(x - s.at[0], y - s.at[1]) < s.r : facilityPointInPoly(x, y, s.poly))) return s;   // (open: a gate or a choke taken away in play, js/facilityplay.js facilitySolidOpen: no longer in the way)
    return null;
}
// Walkable: inside a room, outside every solid, and not ON a wall (a body exactly on a wall line could slip along it into the next room).
const FAC_WALL_MARGIN = 0.02;
function facilityWalkable(x, y, F) {
    F = F || facilityGet();
    if (!facilityRoomAt(x, y, F) || facilitySolidAt(x, y, F)) return false;
    const ix = _facIndex(F); for (const w of _facNear(ix.walls, ix, x, y)) if (_facIn(x, y, w.bb, F.margin) && _facSegPointDist(w.a, w.b, x, y) < F.margin) return false;
    return true;
}
// Can a body go in a straight line from (x0,y0) to (x1,y1)? No if it ends somewhere unwalkable, crosses any wall, or cuts through a solid.
function facilityCanStep(x0, y0, x1, y1, F) {
    F = F || facilityGet();
    if (!facilityWalkable(x1, y1, F)) return false;
    const a = [x0, y0], b = [x1, y1], sx0 = Math.min(x0, x1), sx1 = Math.max(x0, x1), sy0 = Math.min(y0, y1), sy1 = Math.max(y0, y1);
    const near = bb => !(sx1 < bb[0] || sx0 > bb[2] || sy1 < bb[1] || sy0 > bb[3]);
    // ONLY THE GRID'S BUCKETS THE STEP PASSES THROUGH (the owner, 2026-11-09, the optimization audit's 1B; build 2026-11-09q): a wall or solid the step hits has its box round the point where it hits, that point
    // is on the step, and the bucket it is in holds everything whose box touches it; so these buckets hold everything the step can hit, and the answer is the one the whole building gives. A long step once
    // looked at every wall in the building, and a short one gathered its buckets' walls into a new set on every call. An item in two of these buckets is looked at twice (the answer is the same).
    const ix = _facIndex(F), B = FAC_BUCKET, dy = y1 - y0;
    for (let by = Math.floor(sy0 / B), by1 = Math.floor(sy1 / B); by <= by1; by++) {
        let xa = sx0, xb = sx1;   // (the step's stretch of x in this row of buckets: all of it, for a level step)
        if (dy) { const xA = x0 + (x1 - x0) * (Math.max(sy0, by * B) - y0) / dy, xB = x0 + (x1 - x0) * (Math.min(sy1, (by + 1) * B) - y0) / dy; xa = Math.min(xA, xB); xb = Math.max(xA, xB); }
        for (let bx = Math.floor(xa / B - 1e-9), bx1 = Math.floor(xb / B + 1e-9); bx <= bx1; bx++) {   // (a hair wider at the bucket's edges: the rounding of the stretch never drops one)
            const k = ix.key(bx, by), walls = ix.walls.get(k), solids = ix.solids.get(k);
            if (walls) for (const w of walls) if (near(w.bb) && facilitySegmentsCross(a, b, w.a, w.b)) return false;
            if (solids) for (const s of solids) {
                if (s.open || !near(s.bb)) continue;   // (open: taken away in play, js/facilityplay.js facilitySolidOpen)
                if (s.shape === "circle") { if (_facSegPointDist(a, b, s.at[0], s.at[1]) < s.r) return false; }
                else for (let i = 0; i < s.poly.length; i++) {
                    const c = s.poly[i], d = s.poly[(i + 1) % s.poly.length]; if (!facilitySegmentsCross(a, b, c, d)) continue;
                    if (s.water && ((F.ice && F.ice.length) || F.decks.length)) { const q = _facSegHit(a, b, c, d); if (q && facilityIced(F, q[0], q[1])) continue; }   // (onto the ice from the bank: water frozen there is floor)
                    return false;
                }
            }
        }
    }
    return true;
}
// ICE ON WATER (the ice technician's bridge, js/techabilities.js techIceBridge): rectangles [x0, y0, x1, y1] of frozen water, shared by the map and its planning copy (js/facilityplay.js facilityIceSet).
// Water under them is floor: it is walked on (facilityWalkable, facilityCanStep) and nothing else changes (water is low: seen over, shot over). Gone when it thaws.
// A DECK OVER WATER (F.decks: the Underground's bridges over the Central Channel): the one at this point, or null. The water under it is floor as under ice, but always, and at the deck's own height.
function facilityDeckAt(F, x, y, end) { const L = F && F.decks, e = 1e-6, g = end || e; if (L) for (const d of L) { const gx = d.axis === "x" ? g : e, gy = d.axis === "x" ? e : g; if (x >= d.x0 - gx && x <= d.x1 + gx && y >= d.y0 - gy && y <= d.y1 + gy) return d; } return null; }
// (end: that far past its two ends too. A river's solid is put on whole tiles and its room on half ones, so it reaches half a tile in under the walkway to its east and south, unseen behind the railing; where a bridge lands the walkway is walked to its edge)
const FAC_DECK_END = 0.6;
function _facDeckH(d, x, y) { const t = Math.max(0, Math.min(1, d.axis === "x" ? (x - d.x0) / (d.x1 - d.x0) : (y - d.y0) / (d.y1 - d.y0))), R = d.rise; let i = 0; while (i < R.length - 2 && t > R[i + 1][0]) i++; const a = R[i], b = R[i + 1]; return d.h + a[1] + (b[1] - a[1]) * (t - a[0]) / ((b[0] - a[0]) || 1); }
function facilityIced(F, x, y) { if (F && F.decks && F.decks.length && facilityDeckAt(F, x, y, FAC_DECK_END)) return true; const L = F && F.ice; if (!L || !L.length) return false; for (const r of L) if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return true; return false; }
function _facSegHit(a, b, c, d) {   // where segment ab crosses segment cd, or null
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], den = rx * sy - ry * sx; if (!den) return null;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den, u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t >= -1e-9 && t <= 1 + 1e-9 && u >= -1e-9 && u <= 1 + 1e-9 ? [a[0] + t * rx, a[1] + t * ry] : null;
}
// WHAT A KIND OF PROP DOES BESIDES BLOCKING WALKING (Milestone Two; the owner, 2026-11-06: docs/FLUX-MOVEMENT.md §13, docs/DECISION-LOG.md). Every solid still blocks walking for everyone.
//   COVER  a shot that reaches it stops there ("Stops shots"): "Barriers", "Crates and stacks", "Barrels", "Desks and consoles" (the desks, consoles and lab benches); a shot fired from right behind
//          it passes over it ("Shoot over own cover"), a crate stack's or a console's too (cover too high to see over). A TALL object (neither cover nor low: a generator, a locker, a vending machine,
//          a teleporter, a rubble pile) stops a shot too ("Yes, they stop shots"), and it is nobody's own cover. A low object that gives no cover (a table, a cart, water, a barred gate) is passed over.
//   LOW    sight passes over it ("See over low ones"): waist high or less by its 3D model (design/props/models; the player is about 70 px tall), a barred gate (seen through) or water (seen across).
//          Everything else blocks sight as it always did, the middle heights too (a crate stack, a console's screens, a generator). The heights are a reading: docs/OPEN-QUESTIONS.md §1x.
const FAC_COVER = new Set(["barrier", "crate", "crate_stack", "barrel", "desk", "computer_desk", "reception_desk", "console", "lab_bench", "pump", "valve", "hazard_explosive", "hazard_corrosive", "chest", "boulder"]);   // (the Nest's chest and boulder, build 2026-11-12a: cover, and seen over;) (a pump: the sewer's machinery, Milestone Four; the hazard containers, build 2026-11-09yy: a shot stops on one and sets it off, js/hazards.js)
const FAC_LOW = new Set(["barrier", "crate", "barrel", "pump", "valve", "hazard_explosive", "hazard_corrosive", "desk", "computer_desk", "reception_desk", "lab_bench", "cart", "table", "couch", "river", "pool", "gate", "boss_gate", "chest", "boulder"]);
// the first wall line the segment (x0,y0)-(x1,y1) crosses, or null: the walls are every room's outline but its openings, so this is a band between rooms and a thin wall (glass) alike
function _facWallCrossed(x0, y0, x1, y1, F) {
    const ix = _facIndex(F), B = FAC_BUCKET, a = [x0, y0], b = [x1, y1], seen = new Set();
    for (let by = Math.floor(Math.min(y0, y1) / B), y2 = Math.floor(Math.max(y0, y1) / B); by <= y2; by++) for (let bx = Math.floor(Math.min(x0, x1) / B), x2 = Math.floor(Math.max(x0, x1) / B); bx <= x2; bx++)
        for (const w of ix.walls.get(ix.key(bx, by)) || _FAC_NONE) { if (w.over || seen.has(w)) continue; seen.add(w); if (facilitySegmentsCross(a, b, w.a, w.b)) return w; }
    return null;
}
// THE SIGHT LINE: can one see from (x0,y0) to (x1,y1)? Not through a wall, nor through a solid that is not LOW. A solid at either end is the one looking or the one looked at (a turret, a rubble pile being
// aimed at) and does not hide itself. Walking is another question (facilityCanStep): a crate is seen over and still not walked through.
function facilitySees(x0, y0, x1, y1, F) {
    F = F || facilityGet();
    const e0 = facilitySolidAt(x0, y0, F), e1 = facilitySolidAt(x1, y1, F), n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.25));
    for (let i = 1; i < n; i++) {
        const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        if (!facilityRoomAt(x, y, F)) return false;   // (a wall's band, or outside the building)
        const so = facilitySolidAt(x, y, F); if (so && !so.low && so !== e0 && so !== e1) return false;
    }
    return !_facWallCrossed(x0, y0, x1, y1, F);
}
// A SHOT'S STEP ("Walls stop shots"; cover "Stops shots"; "Shoot over own cover"; tall objects "stop shots"): does the step from (x0,y0) to (x1,y1) stop at a wall, at an object that gives COVER or at
// a tall one? A cover object within FAC_SHOT.own tiles of where the shot was fired (ox, oy) is the shooter's own, and the shot passes over it. A low object that gives no cover (a table, water, a barred
// gate) is passed over. Returns where it stops ({ x, y, wall } or { x, y, solid }) or null. Nothing is changed.
const FAC_SHOT = { own: 1.0 };
function facilityShotStop(x0, y0, x1, y1, ox, oy, F) {
    F = F || facilityGet();
    const w = _facWallCrossed(x0, y0, x1, y1, F); if (w) return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, wall: w };
    if (!facilityRoomAt(x1, y1, F)) return { x: x0, y: y0, wall: true };
    const ix = _facIndex(F), a = [x0, y0], b = [x1, y1], seen = new Set(), own = so => { const dx = Math.max(so.bb[0] - ox, 0, ox - so.bb[2]), dy = Math.max(so.bb[1] - oy, 0, oy - so.bb[3]); return Math.hypot(dx, dy) <= FAC_SHOT.own; };
    const over = typeof cardBattleOverLow === "function" && cardBattleOverLow(ox, oy);   // (a shot fired in a card battle passes over every LOW object, cover too: js/cardbattle.js)
    for (const q of [[x0, y0], [x1, y1]]) for (const so of _facNear(ix.solids, ix, q[0], q[1])) {
        if (seen.has(so)) continue; seen.add(so); if (so.open || !(so.cover || !so.low) || (so.cover && own(so)) || (over && so.low)) continue;
        if (facilitySolidAt(x1, y1, F) === so) return { x: x1, y: y1, solid: so };
        if (so.shape !== "circle") for (let i = 0; i < so.poly.length; i++) if (facilitySegmentsCross(a, b, so.poly[i], so.poly[(i + 1) % so.poly.length])) return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, solid: so };
    }
    return null;
}
// how far along the line from (x0,y0) to (x1,y1) a shot fired at (x0,y0) gets before a wall or cover stops it (tiles; the whole length when nothing does): whether a shot's line is clear (js/facilityplay.js facilityShotClear; the laser's beam went by it until the rifle went, build 2026-11-17at)
function facilityShotReach(x0, y0, x1, y1, F) {
    F = F || facilityGet();
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 0.25));
    for (let i = 0; i < n; i++) { const ta = i / n, tb = (i + 1) / n; if (facilityShotStop(x0 + (x1 - x0) * ta, y0 + (y1 - y0) * ta, x0 + (x1 - x0) * tb, y0 + (y1 - y0) * tb, x0, y0, F)) return L * ta; }
    return L;
}
// The movement helper for when the facility is wired in: the furthest the body gets toward (x+dx, y+dy), sliding along a wall on one axis if the diagonal is blocked.
function facilityMove(x, y, dx, dy, F) {
    F = F || facilityGet();
    if (facilityCanStep(x, y, x + dx, y + dy, F)) return [x + dx, y + dy];
    if (dx && facilityCanStep(x, y, x + dx, y, F)) return [x + dx, y];
    if (dy && facilityCanStep(x, y, x, y + dy, F)) return [x, y + dy];
    return [x, y];
}

// HEIGHT: tiles above the ground floor at a point: the floor's level, or a slope between two levels inside a ramp's zone. (Drawing only: movement is flat.)
function facilityHeightAt(x, y, F, under) {   // (under: the floor below a bridge, not the bridge)
    F = F || facilityGet(); const deck = under ? null : facilityDeckAt(F, x, y); if (deck) return _facDeckH(deck, x, y);
    for (const r of F.ramps) {
        const z = r.zone; if (!z || x < z.x0 || x > z.x1 || y < z.y0 || y > z.y1 || (z.poly && !facilityPointInPoly(x, y, z.poly))) continue;
        if (z.bowl) { const B = z.bowl, cx = Math.max(B.x0 + B.r, Math.min(B.x1 - B.r, x)), cy = Math.max(B.y0 + B.r, Math.min(B.y1 - B.r, y)), d = B.r > 0 ? Math.max(0, Math.hypot(x - cx, y - cy) - B.r) : Math.max(Math.abs(x - cx), Math.abs(y - cy)), n = Math.max(1, z.steps || 1);   /* (r 0: square terraces, straight on the tiles) */   // (THE ARENA'S BOWL: flat inside its floor; a tile out of it, a terrace a drop up, and so on to the rim, the level above)
            const k = Math.ceil(d - 1e-6); if (k >= n) continue; return z.hB + (z.hA - z.hB) * k / n; }
        if (z.round) { const d = Math.hypot(x - z.round.cx, y - z.round.cy), r0 = z.round.r0; if (d >= r0) continue; const D = Math.max(1e-6, z.hA - z.hB), R = (r0 * r0 + D * D) / (2 * D); return z.hB + R - Math.sqrt(R * R - d * d); }   // (a bowl: a cap of a sphere, as deep in its middle as the two levels are apart, up to the higher level at its rim)
        // (SQUARE: treads that wrap round the top: the height goes by how far a point is from the top's middle, sideways or along, whichever is more, so each tread is a band round the one
        //  above and the top a small piece: the hexagon ground floor's stairs up to the Observation Deck. The owner, 2026-11-29: "It should wrap around the entire staircase and then the next one
        //  should maybe as well until it ends up being just a square at the top")
        const v = z.square ? (y >= z.c1 ? z.c1 : z.c1 - Math.max(Math.abs(x - z.square.cx) - z.square.hw, z.c1 - y)) :   /* (past the top, the floor above: flat, at the top's height; it dipped either side of the door, a hole in the Observation Deck's floor by its entrance) */ z.axis === "x" ? x : y; let t = Math.max(0, Math.min(1, (v - z.c0) / ((z.c1 - z.c0) || 1)));
        if (z.steps) t = Math.round(t * z.steps) / z.steps;   // a staircase: flat treads, not a slope
        return z.hA + (z.hB - z.hA) * t;
    }
    const room = facilityRoomAt(x, y, F); return room ? (F.levelH.get(room.level) || 0) : 0;
}
function facilityRoomHeight(id, F) { F = F || facilityGet(); const r = F.byId.get(id); return r ? (F.levelH.get(r.level) || 0) : 0; }

// the kinds of decor that hang on a wall (the rest lie on the floor)
const FAC_WALL_DECOR = new Set(["relay_node", "poster", "vent", "pipe", "wall_light", "screen", "board", "whiteboard", "exit_sign", "clock", "graffiti", "panel", "banner", "mirror", "shelf", "sign", "hazard_sign", "cable_run", "window_blind", "crack", "vein", "beam", "chain", "claw", "ooze_drip", "lamp", "ladder", "scoreboard", "plate", "moss", "bulbs", "monitor_bank", "garage_door", "gun_rack", "portal_door", "outfall", "collapse", "sealed_hatch", "sewer_arch", "brood_hole", "resin"]);   // (the last three: the Nest, js/facilitysewers.js)

// The dressing (floors and decor): floors name a room, floor decor lies inside its room, wall decor is flat on a real solid wall, on the side of it that the camera sees, and (but for signs over a door) not across a doorway.
function facilityValidateDressing(F) {
    const errors = [];
    // the dressing: floors name a room, floor decor lies inside its room, wall decor is flat on a real wall, on the side of it that the camera sees, and (but for signs over a door) not across a doorway
    for (const f of F.floors) { if (!F.byId.has(f.room)) errors.push("floor " + f.room + " names a room that does not exist"); }
    const FAC_OVER_DOOR = new Set(["exit_sign", "pipe", "banner", "wall_light", "sign"]);
    const FAC_ON_GLASS = new Set(["garage_door"]);   // set into the rock under the deck's window: the arena side of a wall that is glass above, a cliff below
    for (const d of (F.snapped ? F.decor : [])) {   // (the dressing is authored on the tile grid the game plays on, so it is checked on the snapped copy)
        const room = F.byId.get(d.room); if (!room) { errors.push("decor " + d.id + " names a room that does not exist"); continue; }
        if (FAC_WALL_DECOR.has(d.kind)) {
            if (!d.a || !d.b) { errors.push("wall decor " + d.id + " has no a and b"); continue; }
            const dx = d.b[0] - d.a[0], dy = d.b[1] - d.a[1], L = Math.hypot(dx, dy); if (L < 0.3) { errors.push("wall decor " + d.id + " is too short"); continue; }
            let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }   // the side of the wall the camera sees (towards larger x + y)
            const mx = (d.a[0] + d.b[0]) / 2, my = (d.a[1] + d.b[1]) / 2, front = facilityRoomAt(mx + nx * 0.4, my + ny * 0.4, F), behind = facilityRoomAt(mx - nx * 0.4, my - ny * 0.4, F);
            if (d.outside) { if (!behind || behind.id !== d.room) errors.push("wall decor " + d.id + " is flagged outside but " + d.room + " is not behind that wall"); }
            else { if (!front || front.id !== d.room) errors.push("wall decor " + d.id + " does not face " + d.room + " (the side of a wall the camera sees is its +y / +x side)"); if (behind && behind.id === d.room) errors.push("wall decor " + d.id + " is not on a wall of " + d.room); }
            if (!FAC_OVER_DOOR.has(d.kind) && !FAC_ON_GLASS.has(d.kind) && !F.walls.some(w => !w.window && _facSegPointDist(w.a, w.b, mx, my) < 0.06)) errors.push("wall decor " + d.id + " is not on a solid wall (it is across a gap or glass)");
            if (!FAC_OVER_DOOR.has(d.kind)) for (const o of F.openings) if (_facSegPointDist(d.a, d.b, (o.a[0] + o.b[0]) / 2, (o.a[1] + o.b[1]) / 2) < 0.1 || _facSegPointDist(o.a, o.b, mx, my) < 0.6) errors.push("wall decor " + d.id + " (" + d.kind + ") is across the opening " + o.id);
        } else if (d.rect) {
            for (const c of [[d.rect[0] + 0.2, d.rect[1] + 0.2], [d.rect[2] - 0.2, d.rect[1] + 0.2], [d.rect[2] - 0.2, d.rect[3] - 0.2], [d.rect[0] + 0.2, d.rect[3] - 0.2]]) { const r = facilityRoomAt(c[0], c[1], F); if (!r || r.id !== d.room) { errors.push("floor decor " + d.id + " (" + d.kind + ") leaves " + d.room); break; } }
        } else if (d.at) { const r = facilityRoomAt(d.at[0], d.at[1], F); if (!r || r.id !== d.room) errors.push("floor decor " + d.id + " (" + d.kind + ") is not in " + d.room); }
        else if (d.path || (d.a && d.b)) { for (const c of (d.path || [d.a, d.b])) { const r = facilityRoomAt(c[0], c[1], F); if (!r || r.id !== d.room) { errors.push("floor decor " + d.id + " (" + d.kind + ") leaves " + d.room); break; } } }
    }
    // the pickups: a known room, a tile of that room's floor that a body can stand on, items that exist (when the item table is loaded)
    for (const b of (F.bridges || [])) { const t = F.solids.find(s => s.id === b.from); if (!t || t.shape !== "circle") errors.push("bridge " + b.id + " starts at " + b.from + ", which is not a round prop"); if (!F.byId.get(b.to)) errors.push("bridge " + b.id + " ends at " + b.to + ", which is not a room"); }
    for (const p of (F.pickups || [])) {
        const rm = F.byId.get(p.room); if (!rm) { errors.push("pickup " + p.id + " names a room that does not exist"); continue; }
        const r = facilityRoomAt(p.at[0], p.at[1], F); if (!r || r.id !== p.room) errors.push("pickup " + p.id + " is not in " + p.room);
        else if (F.snapped && !facilityWalkable(p.at[0], p.at[1], F)) errors.push("pickup " + p.id + " is not on a tile a body can stand on");
        if (!p.items.length) errors.push("pickup " + p.id + " holds nothing");
        if (p.class && typeof CLASSES !== "undefined" && !CLASSES[p.class]) errors.push("pickup " + p.id + " is for " + p.class + ", which is not a class");
        if (p.needs && !(F.relays || []).some(r => r.id === p.needs)) errors.push("pickup " + p.id + " waits for " + p.needs + ", which is not a relay");
        if (typeof ITEMS !== "undefined") for (const it of p.items) if (!ITEMS[it[0]] || !(it[1] > 0)) errors.push("pickup " + p.id + " holds " + it[0] + ", which is not an item");
    }
    // the launcher sites: each point on the floor of its room a body can stand on (the launcher's and the landing under the broken section on the site's room, the landing and the broken section on the room it reaches), and two different rooms
    for (const s of (F.launchSites || [])) {
        if (!F.byId.get(s.room) || !F.byId.get(s.to)) { errors.push("launcher site " + s.id + " names a room that does not exist"); continue; }
        if (s.lift && s.pocket) errors.push("launcher site " + s.id + " is a lift and a pocket");   // (a lift reaches another room, straight up: js/techabilities.js)
        if (s.pocket ? s.room !== s.to : s.room === s.to) errors.push("launcher site " + s.id + (s.pocket ? " is a pocket of another room" : " reaches its own room"));   // (a pocket site lands in a cut-off part of its OWN room; any other reaches another room)
        if (!s.pocket && (!s.drop || !s.dropTo) && !(F.ledges || []).some(l => l.room === s.to)) { errors.push("launcher site " + s.id + " has no way back down (a ledge in " + s.to + ")"); continue; }   // (the catwalks' ledge, since build 2026-11-07qq; before, the site's own broken section)
        if (!!s.drop !== !!s.dropTo) { errors.push("launcher site " + s.id + " has a broken section with no floor under it (or the other way about)"); continue; }   // (a pocket site may have none, or both: the Sewers' broken edge)
        for (const [k, pt, room] of [["at", s.at, s.room], ["land", s.land, s.to]].concat(s.drop ? [["dropTo", s.dropTo, s.room], ["drop", s.drop, s.to]] : [])) {
            let r = facilityRoomAt(pt[0], pt[1], F); if ((!r || r.id !== room) && s.lift) for (const [dx, dy] of [[-0.01, 0], [0.01, 0], [0, -0.01], [0, 0.01]]) { const q = facilityRoomAt(pt[0] + dx, pt[1] + dy, F); if (q && q.id === room) { r = q; break; } }   // (a lift stands at the foot of the floor it reaches: on its room's very edge as the map is drawn, a tile of its room on the game's grid)
            if (!r || r.id !== room) errors.push("launcher site " + s.id + ": its " + k + " is not in " + room);
            else if (F.snapped && !facilityWalkable(pt[0], pt[1], F)) errors.push("launcher site " + s.id + ": its " + k + " is not on a tile a body can stand on");
        }
    }
    // ledges: the tile you step off on the floor of its room, where you land on the floor of the room below, both tiles a body can stand on, and the two floors at different heights (it is a way DOWN)
    for (const l of (F.ledges || [])) {
        if (!F.byId.get(l.room) || !F.byId.get(l.toRoom)) { errors.push("ledge " + l.id + " names a room that does not exist"); continue; }
        for (const [k, pt, room] of [["at", l.at, l.room], ["to", l.to, l.toRoom]]) {
            const r = facilityRoomAt(pt[0], pt[1], F); if (!r || r.id !== room) errors.push("ledge " + l.id + ": its " + k + " is not in " + room);
            else if (F.snapped && !facilityWalkable(pt[0], pt[1], F)) errors.push("ledge " + l.id + ": its " + k + " is not on a tile a body can stand on");
        }
        if (facilityRoomHeight(l.room, F) <= facilityRoomHeight(l.toRoom, F)) errors.push("ledge " + l.id + " does not go down");
    }
    // rubble: on a wall of its room (its middle on the wall's line), and the spot it is drilled from on that room's floor, a body can stand on, in sight of it
    for (const r of (F.rubble || [])) {
        if (!F.byId.get(r.room)) { errors.push("rubble " + r.id + " names a room that does not exist"); continue; }
        if (r.solid) {   // a CHOKE: its line is the long middle line of the thin solid that fills the mouth (which must be a solid of kind rubble, of its room)
            const s = F.solids.find(q => q.id === r.solid);
            if (s && s.kind === "rubble_heap" && s.room === r.room && s.bb) { if (![r.at, r.a, r.b].every(p => p[0] > s.bb[0] - 0.8 && p[0] < s.bb[2] + 0.8 && p[1] > s.bb[1] - 0.8 && p[1] < s.bb[3] + 0.8)) errors.push("rubble " + r.id + " is not at its heap"); }   // (THE SEWER KIT's heap, a prop across a way, the Underground's: its face is the rubble's line)
            else if (!s || (s.kind !== "rubble" && s.kind !== "cracked_wall") || s.room !== r.room || !s.poly) errors.push("rubble " + r.id + " names " + r.solid + ", which is not a rubble solid of " + r.room);   // (or the Nest's cracked rock, which a blast breaks too: build 2026-11-13r)
            else { const xs = s.poly.map(q => q[0]), ys = s.poly.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), alongX = x1 - x0 >= y1 - y0, la = alongX ? [x0, (y0 + y1) / 2] : [(x0 + x1) / 2, y0], lb = alongX ? [x1, (y0 + y1) / 2] : [(x0 + x1) / 2, y1];
                   const sn = p => F.snapped ? [Math.round(p[0] - 0.5) + 0.5, Math.round(p[1] - 0.5) + 0.5] : p;   // (the rubble's ends are raw tile coordinates; the solid is snapped to the grid, as a wall is)
                   if (![r.at, r.a, r.b].map(sn).every(p => _facSegPointDist(la, lb, p[0], p[1]) < 0.3)) errors.push("rubble " + r.id + " is not on its choke's line"); }
        } else if (F.snapped && !F.walls.some(w => _facSegPointDist(w.a, w.b, r.at[0], r.at[1]) < 0.05 && _facSegPointDist(w.a, w.b, r.a[0], r.a[1]) < 0.05 && _facSegPointDist(w.a, w.b, r.b[0], r.b[1]) < 0.05)) errors.push("rubble " + r.id + " is not on a wall");   // (the built map's walls: the sketch's are not on the grid)
        const wr = facilityRoomAt(r.work[0], r.work[1], F); if (!wr || wr.id !== r.room) errors.push("rubble " + r.id + ": its work spot is not in " + r.room);
        else if (F.snapped && !facilityWalkable(r.work[0], r.work[1], F)) errors.push("rubble " + r.id + ": its work spot is not on a tile a body can stand on");
        else { const dx = r.work[0] - r.at[0], dy = r.work[1] - r.at[1], L = Math.hypot(dx, dy) || 1, fx = r.at[0] + dx / L * 0.5, fy = r.at[1] + dy / L * 0.5; if (F.snapped && !facilityCanStep(r.work[0], r.work[1], fx, fy, F)) errors.push("rubble " + r.id + " cannot be seen from its work spot"); }
    }
    for (const r of (F.relays || [])) {   // a relay is a NODE on a wall of its room (decor of kind relay_node, since build 2026-11-07qq: no relay box is repaired now), powering rooms that exist and feeding props that exist
        const nd = (F.decor || []).find(d => d.id === r.node); if (!nd) errors.push("relay " + r.id + " names a node that does not exist"); else if (nd.room !== r.room || nd.kind !== "relay_node") errors.push("relay " + r.id + ": " + r.node + " is not a relay node of " + r.room);
        if (!r.powers.length) errors.push("relay " + r.id + " powers nothing"); for (const id of r.powers) if (!F.byId.has(id)) errors.push("relay " + r.id + " powers " + id + ", which is not a room");
        for (const id of r.feeds) if (!F.solids.some(p => p.id === id)) errors.push("relay " + r.id + " feeds " + id + ", which is not a prop");
    }
    for (const st of (F.stations || [])) {   // a station is a prop of its room, and (when the kinds are loaded) a known kind
        const pr = F.solids.find(p => p.id === st.prop); if (!pr) errors.push("station " + st.id + " names a prop that does not exist"); else if (pr.room !== st.room) errors.push("station " + st.id + ": " + st.prop + " is not in " + st.room);
        if (typeof STATION_KINDS !== "undefined" && !STATION_KINDS[st.kind]) errors.push("station " + st.id + " is a " + st.kind + ", which is not a kind");
    }
    return errors;
}

// ── navigation ──
// Nodes are rooms; edges are CONFIRMED connections. `withCandidates` adds the unconfirmed ones (to see what they would join), never the default.
function facilityNavEdges(F, withCandidates) {
    F = F || facilityGet();
    const out = F.connections.map(c => ({ a: c.rooms[0], b: c.rooms[1], confirmed: true, id: c.id }));
    if (withCandidates) for (const c of F.candidates) out.push({ a: c.rooms[0], b: c.rooms[1], confirmed: false, id: c.id });
    return out;
}
function facilityComponents(F, withCandidates) {
    F = F || facilityGet();
    const parent = new Map(F.rooms.map(r => [r.id, r.id])), find = x => { while (parent.get(x) !== x) x = parent.get(x); return x; };
    for (const e of facilityNavEdges(F, withCandidates)) if (parent.has(e.a) && parent.has(e.b)) parent.set(find(e.a), find(e.b));
    const groups = new Map(); for (const r of F.rooms) { const k = find(r.id); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r.id); }
    return [...groups.values()];
}
function facilityReachable(from, to, F, withCandidates) { return facilityComponents(F, withCandidates).some(g => g.includes(from) && g.includes(to)); }

// Flood-fill the walkable floor on a fine grid, stepping only where facilityCanStep allows: what can an agent actually reach from a start point?
function facilityFlood(sx, sy, F, cell) {
    F = F || facilityGet(); cell = cell || (facilityScale() <= 12 ? 1 : 0.5);   // a cell is about half a metre of the sketch's floor either way
    const key = (i, j) => i + "," + j, seen = new Set(), q = [[Math.round(sx / cell), Math.round(sy / cell)]], cells = [];
    if (!facilityWalkable(q[0][0] * cell, q[0][1] * cell, F)) return cells;
    seen.add(key(q[0][0], q[0][1]));
    while (q.length) {
        const [i, j] = q.pop(); cells.push([i * cell, j * cell]);
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ni = i + di, nj = j + dj, k = key(ni, nj); if (seen.has(k)) continue;
            if (facilityCanStep(i * cell, j * cell, ni * cell, nj * cell, F)) { seen.add(k); q.push([ni, nj]); }
        }
    }
    return cells;
}

// ── validation ──
// Returns { errors, warnings, info }. errors are rule breaks; warnings are things waiting for the user (every candidate); info is counts.
// a flight of THE UNDERGROUND's (the sewer dungeon's map, ids sd_): its steps are short treads (a step of the trace's heights is 0.4 of a tile: docs/SEWER-DUNGEON.md), so up to four to a tile;
// and the Round Junction it may land on keeps its corners off the half-tile lines (its trace), so its zone may stop half a tile short of that room's box before the map is snapped
function _facShortFlight(r) { return !!r && Array.isArray(r.rooms) && r.rooms.length > 0 && r.rooms.every(id => typeof id === "string" && id.slice(0, 3) === "sd_"); }
function facilityValidate(F) {
    F = F || facilityGet();
    const errors = [], warnings = [], info = {};
    const M = FACILITY_MAP, ids = new Set();
    for (const r of F.rooms) {
        if (ids.has(r.id)) errors.push("duplicate room id " + r.id); ids.add(r.id);
        if (r.poly.length < 3 || Math.abs(_facPolyArea(r.poly)) < 1) errors.push(r.id + ": the outline has no area");
        if (r.edgeKinds && r.edgeKinds.length !== r.poly.length) errors.push(r.id + ": edge_kinds does not match the outline");
        if (!F.byId.has(r.id)) errors.push(r.id + ": missing");
    }
    // no two room outlines cross each other (rooms may share an edge or a corner, never overlap)
    for (let i = 0; i < F.rooms.length; i++) for (let j = i + 1; j < F.rooms.length; j++) {
        const A = F.rooms[i].poly, B = F.rooms[j].poly; let bad = false;
        for (let p = 0; p < A.length && !bad; p++) for (let q = 0; q < B.length && !bad; q++) if (facilitySegmentsCross(A[p], A[(p + 1) % A.length], B[q], B[(q + 1) % B.length])) bad = true;
        if (bad) errors.push(F.rooms[i].id + " and " + F.rooms[j].id + " overlap");
    }
    // an outer path, if the data has one: boundary only, in no link, touching no room's floor
    if (F.outer) {
        if (F.outer.walkable) errors.push("the outer path is marked walkable");
        if (F.outer.navigation_link) errors.push("the outer path is marked as a navigation link");
        for (const r of F.rooms) { const c = _facCentroid(r.poly); if (facilityPointInPoly(c[0], c[1], F.outer.poly)) errors.push(r.id + " sits inside the outer path"); }
        for (const e of facilityNavEdges(F, true)) if (e.a === F.outer.id || e.b === F.outer.id) errors.push("a navigation link uses the outer path: " + e.id);
    }
    // every room marked as a blocking boundary (the arena, the nest area): a wall on every edge
    const sealed = F.rooms.filter(r => r.raw.boundary_blocks_movement);
    if (!F.byId.get("arena")) errors.push("no arena");
    for (const r of sealed) {
        // (an edge that is a door's end, a tunnel's mouth, is open by design: a one-tile wall thickness is cut through the room's outline)
        let open = 0; for (let i = 0; i < r.poly.length; i++) { const p = r.poly[i], q = r.poly[(i + 1) % r.poly.length]; if (F.openings.some(o => o.rooms.includes(r.id) && _facSegPointDist(o.a, o.b, p[0], p[1]) < 0.06 && _facSegPointDist(o.a, o.b, q[0], q[1]) < 0.06)) open++; }
        const edges = r.poly.length - open, have = F.walls.filter(w => w.room === r.id).length;
        if (have < edges) errors.push(r.id + " perimeter has " + have + " wall pieces for " + edges + " edges: something is cut open");
        for (const o of F.openings) if ((o.rooms || []).includes(r.id) && !F.connections.some(c => c.opening === o.id)) warnings.push(r.id + " has an opening with no connection: check it is meant");
    }
    // nothing outside every room is walkable: sample the whole bounding box
    { let bad = 0; for (let t = 0; t < 3000; t++) { const x = F.bounds.minX - 2 + (F.bounds.maxX - F.bounds.minX + 4) * ((t * 0.6180339) % 1), y = F.bounds.minY - 2 + (F.bounds.maxY - F.bounds.minY + 4) * ((t * 0.4142135) % 1); if (!facilityRoomAt(x, y, F) && facilityWalkable(x, y, F)) bad++; } if (bad) errors.push(bad + " walkable points lie outside every room"); }
    // windows lie on the walls of the rooms they name
    for (const w of F.windows) {
        for (const id of w.rooms) { const room = F.byId.get(id); if (!room) { errors.push("window " + w.id + " names a room that does not exist"); continue; } let on = false; for (let i = 0; i < room.poly.length; i++) { const a = room.poly[i], b = room.poly[(i + 1) % room.poly.length]; if (_facSegPointDist(a, b, w.a[0], w.a[1]) < 0.05 && _facSegPointDist(a, b, w.b[0], w.b[1]) < 0.05) on = true; } if (!on) errors.push("window " + w.id + " is not on a wall of " + id); }
        if (!F.walls.some(wl => wl.window === w.id)) errors.push("window " + w.id + " has no wall under it");
    }
    // wall fixtures sit on the wall of their room, on the named edge, and not across a doorway
    for (const f of F.fixtures) {
        const room = F.byId.get(f.room); if (!room) { errors.push("fixture " + f.id + " names a room that does not exist"); continue; }
        const a = room.poly[f.edge], b = room.poly[(f.edge + 1) % room.poly.length];
        if (!a || _facSegPointDist(a, b, f.a[0], f.a[1]) > 0.05 || _facSegPointDist(a, b, f.b[0], f.b[1]) > 0.05) errors.push("fixture " + f.id + " is not on edge " + f.edge + " of " + f.room);
        for (const o of F.openings) if (_facSegPointDist(o.a, o.b, (f.a[0] + f.b[0]) / 2, (f.a[1] + f.b[1]) / 2) < 0.6 || _facSegPointDist(f.a, f.b, (o.a[0] + o.b[0]) / 2, (o.a[1] + o.b[1]) / 2) < 0.1) errors.push("fixture " + f.id + " sits across the opening " + o.id);
    }
    for (const e of facilityValidateDressing(F)) errors.push(e);
    // wall material: a solid (walled-off) room has no glass on its own walls; a glass room has some
    for (const r of F.rooms) {
        const glass = F.walls.filter(w => w.room === r.id && w.window).length;
        if (r.raw.wall_material === "solid" && glass) errors.push(r.id + " is walled off (solid) but has " + glass + " glass wall pieces");
        if (r.raw.wall_material === "glass" && !glass) errors.push(r.id + " is a glass room but has no glass walls");
    }
    // openings and connections agree
    for (const c of F.connections) {
        if (!F.byId.has(c.rooms[0]) || !F.byId.has(c.rooms[1])) errors.push("connection " + c.id + " names a room that does not exist");
        if (c.opening && !F.openings.some(o => o.id === c.opening)) errors.push("connection " + c.id + " names an opening that does not exist");
        const A = F.byId.get(c.rooms[0]), B = F.byId.get(c.rooms[1]);
        if (A && B && A.level !== B.level && !c.ramp && !c.portal && !(c.deck && F.decks.some(d => d.id === c.deck))) errors.push("connection " + c.id + " joins two levels with no ramp");
        if (c.portal && !F.portals.some(p => p.id === c.portal)) errors.push("connection " + c.id + " names a portal that does not exist");
        if (c.ramp && !F.ramps.some(r => r.id === c.ramp)) errors.push("connection " + c.id + " names a ramp that does not exist");
    }
    for (const o of F.openings) if (!F.connections.some(c => c.opening === o.id)) warnings.push("opening " + o.id + " has no connection (it joins nothing for navigation)");
    // portals come in pairs, each in its own room, on its floor, with a connection that joins the two rooms; an interior has no door onto any other room (it is reached through its portal only)
    for (const p of F.portals) {
        const room = F.byId.get(p.room), other = F.portals.find(q => q.id === p.to);
        if (!room) { errors.push("portal " + p.id + " names a room that does not exist"); continue; }
        if (!other || other.to !== p.id) errors.push("portal " + p.id + " has no partner that points back at it");
        else if (other.room === p.room) { if (!(p.within && other.within)) errors.push("portal " + p.id + " joins a room to itself"); }   // (`within`: a pair inside one room, the Sewers' drain pipe)
        else if (!F.connections.some(c => c.portal === p.id || c.portal === other.id) ) errors.push("the pair " + p.id + " / " + other.id + " has no connection joining " + p.room + " and " + other.room);
        const mx = (p.rect[0] + p.rect[2]) / 2, my = (p.rect[1] + p.rect[3]) / 2, at = facilityRoomAt(mx, my, F);
        if (!at || at.id !== p.room) errors.push("portal " + p.id + "'s doorway is not on the floor of " + p.room); else if (!p.secret && !facilityWalkable(Math.round(mx), Math.round(my), F)) errors.push("portal " + p.id + "'s doorway has no floor to stand on");
        const ar = facilityRoomAt(p.arrive[0], p.arrive[1], F); if (!ar || ar.id !== p.room) errors.push("portal " + p.id + ": the spot in front of it is not in " + p.room);
        if (p.rubble) { const rb = (F.rubble || []).find(r => r.id === p.rubble); if (!rb || rb.room !== p.room || rb.solid) errors.push("portal " + p.id + " is shut by " + p.rubble + ", which is not rubble in the rock of " + p.room); continue; }   // (a doorway through drilled rubble: the rubble draws it, the hole)
        if (p.secret) continue;   // (THE BANNED CAVE's hole and its way out: no door is drawn at either, view3d/bannedcave.js draws the hole)
        if (p.well ? !F.decor.some(d => d.kind === "stairwell" && d.room === p.room && d.rect && d.rect.every((v, k) => Math.abs(v - p.rect[k]) < 0.01))
                   : !F.decor.some(d => d.kind === "portal_door" && d.room === p.room && d.a && d.b && Math.abs(d.a[0] + d.b[0] - p.rect[0] - p.rect[2]) < 1.01 && Math.abs(d.a[1] + d.b[1] - p.rect[1] - p.rect[3]) < 1.01)) warnings.push("portal " + p.id + " has no door drawn at it");   // (a stairwell's is its own floor decor, over the same rectangle)
    }
    for (const i of F.interiors) {
        const room = F.byId.get(i.id); if (!room) { errors.push("interior " + i.id + " is not a room"); continue; }
        // (an interior of several rooms, the subway's: they share one offset; a door or steps may join them to each other, never to a room outside, and a doorway into any of them does for all)
        const mine = F.interiors.filter(j => j.offset[0] === i.offset[0] && j.offset[1] === i.offset[1]).map(j => j.id);
        if (F.openings.some(o => (o.rooms || []).includes(i.id) && (o.rooms || []).some(r => !mine.includes(r)))) errors.push("interior " + i.id + " has a door onto another room: it is reached through its portal only");
        if (!F.portals.some(p => mine.includes(p.room)) && !(room.raw && room.raw.stage)) errors.push("interior " + i.id + " has no portal");   // (THE BATTLE STAGE has none: the battle's cut carries everyone there and back, js/battlestage.js)
        if (i.under && !F.byId.has(i.under)) errors.push("interior " + i.id + " is under a room that does not exist");
    }
    for (const r of F.ramps) if (!r.between_levels || r.between_levels[0] === r.between_levels[1]) errors.push("ramp " + r.id + " does not join two different levels");
    // every level a room stands on has a height; a ramp's slope runs between the heights of the two levels it joins, inside the two rooms it joins
    for (const room of F.rooms) if (!F.levelH.has(room.level)) errors.push(room.id + " is on level " + room.level + ", which has no height");
    for (const r of F.ramps) {
        if (!r.zone) { if (r.shape !== "curved" || r.id !== "r_teleport_stairs") if (!(r.zone)) warnings.push("ramp " + r.id + " has no zone: it draws no slope"); continue; }
        const z = r.zone;
        if (!(z.hA !== z.hB)) errors.push("ramp " + r.id + " joins two levels of the same height");
        if (z.steps && (z.steps < 1 || z.steps > Math.abs(z.c1 - z.c0) * (_facShortFlight(r) ? 4 : 1))) errors.push("ramp " + r.id + " has " + z.steps + " steps over " + Math.abs(z.c1 - z.c0).toFixed(1) + " tiles");
        if (Math.abs(z.c1 - z.c0) < 0.5) errors.push("ramp " + r.id + " slopes over less than half a tile");
        const tol = _facShortFlight(r) ? 0.5 : 0, inside = (id) => { const rm = F.byId.get(id); return !!rm && !(z.x1 < rm.bb[0] - tol || z.x0 > rm.bb[2] + tol || z.y1 < rm.bb[1] - tol || z.y0 > rm.bb[3] + tol); };   // (tol: THE UNDERGROUND's Round Junction keeps its corners off the half-tile lines, docs/SEWER-DUNGEON.md: unsnapped, a flight onto it can stop half a tile short of its box)
        for (const id of (r.rooms || [])) if (!inside(id)) errors.push("ramp " + r.id + "'s slope does not reach " + id);
    }
    // the agents: nobody walks out of the arena or the nest area through a WALL, from any start, in any direction (a confirmed door is the one way out)
    info.arenaAgents = 0; info.arenaLeaks = 0;
    for (const room of sealed) {
        const Fs = facilityBuild({ closed: [room.id] });   // this room's doors shut: the walls alone must hold every agent in
        let seed = 12345, rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, leaks = 0, tried = 0;
        const rs = Fs.byId.get(room.id), b = { minX: rs.bb[0], maxX: rs.bb[2], minY: rs.bb[1], maxY: rs.bb[3] };
        for (let n = 0; n < 4000 && tried < 100; n++) {
            const x = b.minX + (b.maxX - b.minX) * rnd(), y = b.minY + (b.maxY - b.minY) * rnd();
            if (!facilityPointInPoly(x, y, rs.poly) || !facilityWalkable(x, y, Fs)) continue;
            tried++;
            for (let k = 0; k < 8; k++) {
                const ang = k * Math.PI / 4 + rnd() * 0.3; let px = x, py = y;
                for (let s = 0; s < 160; s++) { const m = facilityMove(px, py, Math.cos(ang) * 0.6, Math.sin(ang) * 0.6, Fs); px = m[0]; py = m[1]; }
                const at = facilityRoomAt(px, py, Fs);
                if (!at || at.id !== room.id) leaks++;
            }
        }
        info.arenaAgents += tried * 8; info.arenaLeaks += leaks;
        if (leaks) errors.push(leaks + " agent walks left " + room.id + " through its walls");
        if (tried < 40) errors.push("could not place agents in " + room.id + " (" + tried + ")");
    }
    // the route test: from any room, a flood of the floor never reaches another room unless a confirmed connection joins them, and never the outer path
    const comps = facilityComponents(F, false);
    info.rooms = F.rooms.length; info.confirmedOpenings = F.openings.length; info.confirmedConnections = F.connections.length; info.candidates = F.candidates.length; info.navComponents = comps.length;
    for (const r of F.rooms) {
        let start = null; const c = _facCentroid(r.poly);
        { const at = facilityRoomAt(c[0], c[1], F); if (at && at.id === r.id && facilityWalkable(c[0], c[1], F)) start = c; }   // (the centroid of a C-shaped room can lie in another room)
        if (!start) { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const q of r.poly) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }   // (a narrow tunnel's: points in its own box first)
            for (let t = 0; t < 200 && !start; t++) { const x = x0 + (x1 - x0) * ((t * 0.6180339) % 1), y = y0 + (y1 - y0) * ((t * 0.4142135) % 1); const rr = facilityRoomAt(x, y, F); if (rr && rr.id === r.id && facilityWalkable(x, y, F)) start = [x, y]; } }
        if (!start) for (let t = 0; t < 400 && !start; t++) { const x = F.bounds.minX + (F.bounds.maxX - F.bounds.minX) * ((t * 0.6180339) % 1), y = F.bounds.minY + (F.bounds.maxY - F.bounds.minY) * ((t * 0.4142135) % 1); const rr = facilityRoomAt(x, y, F); if (rr && rr.id === r.id && facilityWalkable(x, y, F)) start = [x, y]; }
        if (!start) { warnings.push(r.id + ": no walkable floor found to test"); continue; }
        const cells = facilityFlood(start[0], start[1], F), reached = new Set();
        for (const q of cells) { const rr = facilityRoomAt(q[0], q[1], F); if (rr) reached.add(rr.id); else errors.push(r.id + ": a flood reached a cell outside every room"); if (F.outer && facilityPointInPoly(q[0], q[1], F.outer.poly)) errors.push(r.id + ": a flood reached the outer path"); }
        const comp = comps.find(g => g.includes(r.id)) || [r.id];
        for (const id of reached) if (!comp.includes(id)) errors.push(r.id + " can walk into " + id + " with no confirmed connection");
    }
    if (F.candidates.length) warnings.push(F.candidates.length + " candidate connections are unconfirmed, so " + (comps.length > 1 ? "the rooms are not joined: " + comps.length + " separate areas" : "all rooms are joined"));
    for (const u of (M.unresolved || [])) warnings.push("unresolved: " + u);
    return { errors, warnings, info };
}
let _facValid = null, _facValidSig = "";
function facilityValidateCached(F) { F = F || facilityGet(); if (!_facValid || _facValidSig !== _facilitySig) { _facValid = facilityValidate(F); _facValidSig = _facilitySig; } return _facValid; }
function _facCentroid(poly) { let x = 0, y = 0; for (const p of poly) { x += p[0]; y += p[1]; } return [x / poly.length, y / poly.length]; }

// ─────────────────────────────────────────────────────────
//  THE INSPECTION MAP — an isometric view of the facility with its own camera (pan, zoom)
// ─────────────────────────────────────────────────────────
// For looking the facility over, and nothing more: the dock's MAP button opens it. The builder's debug view (layer switches for the walls and props, the doors and the doors nobody has confirmed, the navigation graph, a readout with the rule check, a PLAY
// button, and F3 and ?facility to open it) was taken out. ASKED: "get rid of the facility maps debugging features and just have it for just the facility inspection"; chosen from a pop-up: rooms, names and levels.
// It draws the authored map with the game's own isometric projection (TILE_W x TILE_H), on its own canvas over the page, so it needs nothing from the game loop: each room's outline with its name and level (a raised room is lifted by its height), the arena,
// and the outer boundary. FIT, + and − set the zoom, a drag pans, a wheel or a pinch zooms, CLOSE puts it away.
const facilityInspect = { on: false, cam: { x: 0, y: 0, z: 1 }, fitted: false };
const FAC_ELEV_PX = 34;   // how far a room is lifted on screen per tile of height
const FAC_COLOURS = { ground: "#19e6c1", raised: "#ffe733", outer: "#8a94b8" };

function _facTW() { return typeof TILE_W === "number" ? TILE_W : 64; }
function _facTH() { return typeof TILE_H === "number" ? TILE_H : 32; }
// a level (or a level part-way between two, on a stair) in screen pixels of height
function _facLevelPx(F, level) { level = level || 0; const lo = Math.floor(level), hi = Math.ceil(level), a = F.levelH.get(lo) || 0, b = F.levelH.get(hi) || 0; return (a + (b - a) * (level - lo)) * FAC_ELEV_PX; }
// world (tiles) + level -> screen px
function _facProject(x, y, level, W, H) {
    const c = facilityInspect.cam, F = facilityGet(), cx = (F.bounds.minX + F.bounds.maxX) / 2 + c.x, cy = (F.bounds.minY + F.bounds.maxY) / 2 + c.y, z = c.z;
    return [(x - cx - (y - cy)) * _facTW() * z + W / 2, (x - cx + (y - cy)) * _facTH() * z + H / 2 - _facLevelPx(F, level) * z];
}
// FIT: the rooms near where you are (2026-12-25: it fitted the whole map, whose far places, the Sewers, the subway and the battle stage, are hundreds of tiles off, so the floor you stood on was off
// the screen). Rooms whose boxes are within 8 tiles of each other are one place; a drag still pans to the others
const FAC_NEAR = 8;
function _facHere(F) {
    const box = r => { let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; for (const [x, y] of r.poly) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return [a, b, c, d]; };
    const all = F.rooms.filter(_facOnMap).map(r => ({ r, b: box(r) })); if (!all.length) return [];
    const P = typeof player !== "undefined" && player ? player : null, gap = (b, x, y) => Math.max(b[0] - x, x - b[1], b[2] - y, y - b[3], 0);
    const at = P ? all.slice().sort((m, n) => gap(m.b, P.x, P.y) - gap(n.b, P.x, P.y))[0] : all[0], got = new Set([at]), todo = [at];
    while (todo.length) { const m = todo.pop().b; for (const o of all) if (!got.has(o) && o.b[0] - m[1] <= FAC_NEAR && m[0] - o.b[1] <= FAC_NEAR && o.b[2] - m[3] <= FAC_NEAR && m[2] - o.b[3] <= FAC_NEAR) { got.add(o); todo.push(o); } }
    return [...got].map(o => o.r);
}
function _facOnMap(r) { return !(r.raw && r.raw.stage) && r.id !== "sd_banned_cave"; }   // (the battle stage is no place to walk to: docs/BATTLE-STAGE.md; and the secret cave is not given away: docs/SECRET-ROOMS.md)
function facilityFit(W, H) {
    const F = facilityGet(), b = F.bounds, tw = _facTW(), th = _facTH(); let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const r of _facHere(F)) for (const [x, y] of r.poly) { const sx = (x - y) * tw, sy = (x + y) * th - _facLevelPx(F, r.level); minX = Math.min(minX, sx); maxX = Math.max(maxX, sx); minY = Math.min(minY, sy); maxY = Math.max(maxY, sy); }
    if (!(maxX > minX)) { minX = -tw; maxX = tw; minY = -th; maxY = th; }
    const u = (minX + maxX) / 2 / tw, v = (minY + maxY) / 2 / th;
    facilityInspect.cam = { x: (u + v) / 2 - (b.minX + b.maxX) / 2, y: (v - u) / 2 - (b.minY + b.maxY) / 2, z: Math.max(0.05, Math.min(1, (W * 0.9) / (maxX - minX), (H - 170) / (maxY - minY))) }; facilityInspect.fitted = true;
}
function facilityInspectDraw() {
    const root = typeof document !== "undefined" ? document.getElementById("facilityInspect") : null; if (!root || !facilityInspect.on) return;
    const cv = root.querySelector("canvas"); if (!cv || !cv.getContext) return;
    const W = cv.width = Math.max(300, window.innerWidth), H = cv.height = Math.max(300, window.innerHeight), g = cv.getContext("2d");
    if (!facilityInspect.fitted) facilityFit(W, H);
    const F = facilityGet(), P = (p, lv) => _facProject(p[0], p[1], lv, W, H), z = facilityInspect.cam.z;
    const gl = typeof glassOn === "function" && glassOn(); g.fillStyle = "#060914"; g.fillRect(0, 0, W, H);
    if (gl) { const bg = g.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.46, Math.max(W, H) * 0.7); bg.addColorStop(0, "#1c3260"); bg.addColorStop(0.55, "#0d1838"); bg.addColorStop(1, "#050a1a"); g.fillStyle = bg; g.fillRect(0, 0, W, H); }   // (the glass look: rooms as lit panes on a deep blue, their names in its lettering, YOU where you stand, 2026-12-25)
    const path = (pts, lv) => { g.beginPath(); pts.forEach((p, i) => { const q = P(p, lv); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); };
    // the outer boundary: drawn, hatched, and labelled as not walkable
    if (F.outer) { path(F.outer.poly, 0); g.fillStyle = "rgba(138,148,184,0.16)"; g.fill(); g.setLineDash([8, 6]); g.lineWidth = 2; g.strokeStyle = FAC_COLOURS.outer; g.stroke(); g.setLineDash([]); const c = P(_facCentroidOfBand(F.outer.poly), 0); _facLabel(g, "OUTER PATH · BOUNDARY ONLY · NOT WALKABLE", c[0], c[1], FAC_COLOURS.outer, 11 * Math.max(0.8, Math.min(1.4, z * 3))); }
    // rooms, low to high, so a raised room covers what is behind it
    for (const r of F.rooms.filter(_facOnMap).sort((a, b) => a.level - b.level)) {
        const col = r.level ? FAC_COLOURS.raised : FAC_COLOURS.ground;
        if (r.level) { for (let i = 0; i < r.poly.length; i++) { const a = r.poly[i], b = r.poly[(i + 1) % r.poly.length], a0 = P(a, 0), b0 = P(b, 0), a1 = P(a, r.level), b1 = P(b, r.level); g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(b0[0], b0[1]); g.lineTo(b1[0], b1[1]); g.lineTo(a1[0], a1[1]); g.closePath(); g.fillStyle = "rgba(255,231,51,0.10)"; g.fill(); } }
        path(r.poly, r.level); g.fillStyle = r.id === "arena" ? "rgba(255,45,149,0.08)" : r.level ? "rgba(255,231,51,0.12)" : "rgba(25,230,193,0.09)"; g.fill();
        if (gl) { let y0 = Infinity, y1 = -Infinity; for (const p of r.poly) { const q = P(p, r.level); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const pg = g.createLinearGradient(0, y0, 0, y1 + 1); pg.addColorStop(0, "rgba(255,255,255,0.34)"); pg.addColorStop(0.5, "rgba(255,255,255,0.08)"); pg.addColorStop(1, "rgba(120,170,255,0.16)"); g.fillStyle = pg; g.fill(); g.lineWidth = 5; g.strokeStyle = col + "44"; g.stroke(); }
        g.lineWidth = 2; g.strokeStyle = col; g.stroke();
        const c = P(_facCentroid(r.poly), r.level);
        // THE HEXAGON GROUND FLOOR is one room with named parts: each part's own name, where it is (2027-01-02, the novice's play test: sent to THE MAIN HALLWAY, he found no such name on the map)
        const parts = typeof facilityHexParts === "function" ? facilityHexParts(r) : null;
        if (parts && parts.length) for (const a of parts) { const q = P(_facCentroid(a.poly), r.level); _facLabel(g, a.label.toUpperCase(), q[0], q[1], col, 11 * Math.max(0.8, Math.min(1.5, z * 3))); }
        else _facLabel(g, r.label.toUpperCase() + "  L" + r.level + (r.raw.development === "blocked_off_for_now" ? " · BLOCKED OFF" : ""), c[0], c[1], col, 11 * Math.max(0.8, Math.min(1.5, z * 3)));
    }
    { const t = typeof circuitTutorialGoal === "function" ? circuitTutorialGoal() : null; if (t) { const q = P([t.x, t.y], 0); g.beginPath(); g.arc(q[0], q[1], 9, 0, 6.2832); g.fillStyle = t.col; g.fill(); g.lineWidth = 3; g.strokeStyle = "#ffffff"; g.stroke(); _facLabel(g, t.name, q[0], q[1] + 22, "#ffffff", 13); } }   // (the robot the tutorial sends you to)
    if (gl && typeof player !== "undefined" && player && typeof player.x === "number") { const rm = facilityRoomAt(player.x, player.y, F), q = P([player.x, player.y], rm ? rm.level : 0); g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] - 9, q[1] - 15); g.arc(q[0], q[1] - 20, 10.5, Math.PI * 0.84, Math.PI * 0.16); g.closePath(); g.fillStyle = "#19e6c1"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#ffffff"; g.stroke(); g.beginPath(); g.arc(q[0], q[1] - 20, 4, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); _facLabel(g, "YOU", q[0], q[1] - 40, "#ffffff", 14); }
}
function _facCentroidOfBand(poly) { const b = poly.reduce((m, p) => ({ x0: Math.min(m.x0, p[0]), x1: Math.max(m.x1, p[0]), y0: Math.min(m.y0, p[1]), y1: Math.max(m.y1, p[1]) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity }); return [(b.x0 + b.x1) / 2, b.y0 + 2.2]; }
function _facLabel(g, text, x, y, col, size) {
    g.save(); g.font = typeof glassOn === "function" && glassOn() ? "italic 800 " + Math.round(size * 1.1) + 'px "GL Saira", "Segoe UI", system-ui, sans-serif' : "italic 900 " + Math.round(size) + "px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 3; g.strokeStyle = "rgba(5,7,15,0.85)"; g.strokeText(text, x, y); g.fillStyle = col; g.fillText(text, x, y); g.restore();
}

function facilityInspectBuild() {
    if (typeof document === "undefined" || !document.createElement || !document.body) return null;
    let root = document.getElementById("facilityInspect"); if (root && root.getAttribute && root.getAttribute("data-built")) return root;
    if (!root) { root = document.createElement("div"); root.id = "facilityInspect"; document.body.appendChild(root); }
    root.setAttribute("data-built", "1");
    const cv = document.createElement("canvas"); root.appendChild(cv);
    const bar = document.createElement("div"); bar.className = "fi-bar"; root.appendChild(bar);
    const mk = (label, fn) => { const b = document.createElement("button"); b.textContent = label; b.addEventListener("click", ev => { ev.stopPropagation(); fn(b); facilityInspectDraw(); }); bar.appendChild(b); return b; };
    mk("FIT", () => { facilityInspect.fitted = false; }); mk("+", () => { facilityInspect.cam.z *= 1.25; }); mk("−", () => { facilityInspect.cam.z /= 1.25; });
    const x = mk("✕ CLOSE", () => facilityInspectSet(false)); x.className = "fi-close";
    // pan (drag) and zoom (wheel, pinch)
    const ptr = new Map(); let pinch = 0;
    cv.addEventListener("pointerdown", e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; if (cv.setPointerCapture) { try { cv.setPointerCapture(e.pointerId); } catch (_) {} } });
    cv.addEventListener("pointermove", e => {
        if (!ptr.has(e.pointerId)) return; const p = ptr.get(e.pointerId), c = facilityInspect.cam, z = c.z; ptr.set(e.pointerId, [e.clientX, e.clientY]);
        if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) c.z = Math.max(0.03, Math.min(6, c.z * d / pinch)); pinch = d; }
        else { const dx = e.clientX - p[0], dy = e.clientY - p[1], u = dx / (_facTW() * z), v = dy / (_facTH() * z); c.x -= (u + v) / 2; c.y -= (v - u) / 2; }
        facilityInspectDraw();
    });
    const up = e => { ptr.delete(e.pointerId); pinch = 0; };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", e => { e.preventDefault(); facilityInspect.cam.z = Math.max(0.03, Math.min(6, facilityInspect.cam.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); facilityInspectDraw(); }, { passive: false });
    return root;
}
function facilityInspectSet(on) {
    facilityInspect.on = !!on;
    const root = on ? facilityInspectBuild() : (typeof document !== "undefined" ? document.getElementById("facilityInspect") : null);
    if (root && root.classList) root.classList.toggle("open", !!on);
    if (on) { facilityInspect.fitted = false; facilityInspectDraw(); }
    return facilityInspect.on;
}
function facilityInspectToggle() { return facilityInspectSet(!facilityInspect.on); }
function initFacilityInspect() {
    if (typeof window === "undefined" || !window.addEventListener) return;
    window.addEventListener("resize", () => { if (facilityInspect.on) { facilityInspect.fitted = false; facilityInspectDraw(); } });
}
try { initFacilityInspect(); } catch (e) { /* no page (the test sandbox) */ }
