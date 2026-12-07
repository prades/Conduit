// ─────────────────────────────────────────────────────────
//  FACILITY PLAY — the authored facility (js/facility.js) as a place you can walk
// ─────────────────────────────────────────────────────────
// THE GAME IS THE FACILITY: the page opens it (js/init.js). You start in the Crystal Chamber with a small squad; you, your followers and your clones walk the real rooms: walls, glass, the desk,
// the truck and the liquid vats block, the sliding doors let you through, and tapping the floor finds a path through the doors. The arena's creatures (js/facilityspawn.js) and the tutorial
// (js/facilitytutorial.js, js/tutorial.js) are the game; one save key keeps it (js/facilitysave.js).
//
// How the engine hooks in (each hook is a guarded one-liner where the engine already decides the thing):
//   world         the floor tiles are built from the facility's rooms (_fpBuildWorld)
//   movement      facilityConstrain puts any mover back if it would cross a wall; the player follows a path of waypoints (facilityPlayerStep)
//   steering      a follower walking toward a target around a wall steers to the next waypoint (_walkStep, _moveToward, followPlayer)
//   drawing       wall pieces, prop cells, doors and fixtures are depth-sorted into the game's own draw list (facilityDrawItems / drawFacilityItem)
// The geometry is the SNAPPED copy (facilityBuild({ snap: true })): every wall runs along tile edges, so a floor tile is wholly inside or outside a room.

let facilityPlay = false;
let _fp = null;
const FP_BODY = 0.4;              // tiles: how far a body keeps from a wall (what the walls enforce)
const FP_PLAN = 0.45;             // tiles: how far a PLANNED path keeps from a wall: wider than the body, so a route never grazes a corner or a door post the walls would then snag it on
const FP_PLAYER_SPEED = 0.13;     // tiles a frame
const FP_ELEV_PX = 34;            // px of screen height per tile of height (the map's levels: js/facilitymap.js)
const FP_WALL_H = 122;            // px: how tall a wall stands on screen (a door is FP_DOOR_H: two tiles; the wall above it is a header)
const FP_DOOR_H = 108;            // px: how tall a door is
const FP_WALL_X = FP_WALL_H - 74;
const FP_WALL_T = 1.0;            // tiles: a wall's thickness = the gap the building was spaced out by (js/facilitygrow.js) // px: how much taller the walls are than when the decor was laid out
const FP_ROOM_COL = { crystal_chamber: "#2b6a8a", teleport_room_1: "#5a3a8a", teleport_room_2: "#5a3a8a", front_lobby: "#8a6a2a", security_room: "#2a7a6a", show_room: "#3a8aa0", lab_hallway: "#2a4a8a", experiment_lab: "#2a8a7a", lounge: "#8a4a6a", lab_passage: "#2a8a7a", observation_deck: "#6a5a3a", armory: "#6a5a2a", arena: "#8a3a2a", catwalks: "#7a6a2a", catwalk_spur: "#7a6a2a", nest_area: "#6a2a4a", teleport_stair_room: "#6a4a9a", cold_storage: "#3a7a9a", cold_tunnel: "#3a7a9a", cold_annex: "#3a7a9a", sewers: "#4a3a6a", elec_servers: "#2a4a6a", elec_circuitry: "#1f3a5a", subway_platform: "#6a6233", subway_tracks: "#4a3f2a" };
for (const id of FP_NEST_ROOMS) if (!FP_ROOM_COL[id]) FP_ROOM_COL[id] = FP_ROOM_COL.nest_area;   // (the Nest grown out: its rooms the cavern's colour on the map)

// ── the world ──
function _fpFloorTile(x, y, room) { return { x, y, type: "floor", facility: true, room }; }
function _fpBuildWorld(F) {
    world = []; worldTileMap = new Map(); const cells = new Map();
    for (let x = Math.floor(F.bounds.minX); x <= Math.ceil(F.bounds.maxX); x++) for (let y = Math.floor(F.bounds.minY); y <= Math.ceil(F.bounds.maxY); y++) {
        if (!facilityWalkable(x, y, F)) continue;
        const room = facilityRoomAt(x, y, F), t = _fpFloorTile(x, y, room.id);
        world.push(t); worldTileMap.set(x + "," + y, t); cells.set(x + "," + y, [x, y]);
    }
    return cells;
}

// ── navigation: A* over tile centres, with line-of-sight smoothing ──
function _fpLos(x0, y0, x1, y1) {
    const F = _fp.P;
    // THE EXACT TEST FIRST (the owner, 2026-11-09, the optimization audit's 1A; build 2026-11-09q): most lines a route tries have a wall or a solid in the way, and the exact test finds it without the samples.
    // Both must pass, so the answer is the same; straightening routes took about half the time in a busy fight (it had been the biggest cost in one: thousands of walkability samples a step)
    if (!facilityCanStep(x0, y0, x1, y1, F)) return false;
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 0.25));
    for (let i = 1; i <= n; i++) { const t = i / n; if (!facilityWalkable(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, F)) return false; }
    return true;
}
function facilityLosFrom(x0, y0, x1, y1) { return !_fp || _fpLos(x0, y0, x1, y1); }
// SIGHT, not walking (Milestone Two, js/facility.js facilitySees: walls and tall solids hide, low ones are seen over): who can see whom, for the auto-lock, a creature's choice of prey and the aims. A straight walk
// (route smoothing, steering, leaps) keeps _fpLos: a crate is seen over, not walked through.
function facilitySeesFrom(x0, y0, x1, y1) { return !_fp || !_fp.F || facilitySees(x0, y0, x1, y1, _fp.F); }
// a shot's step in play (js/facility.js facilityShotStop): where it stops at a wall or at cover, or null
function facilityShotStopAt(x0, y0, x1, y1, ox, oy) { return _fp && _fp.F ? facilityShotStop(x0, y0, x1, y1, ox, oy, _fp.F) : null; }
// would a shot fired at (x0,y0) reach (x1,y1) with nothing stopping it short (a wall, or cover not the shooter's own)? (a turret's: every shot it fires is paid from the Crystal, js/stations.js)
function facilityShotClear(x0, y0, x1, y1) { return !_fp || !_fp.F || (facilityShotReach(x0, y0, x1, y1, _fp.F) >= Math.hypot(x1 - x0, y1 - y0) - 0.3 && (typeof techReefShotReach !== "function" || techReefShotReach(x0, y0, x1, y1) >= Math.hypot(x1 - x0, y1 - y0) - 0.3)); }   // (REEF's rock, as a crate: js/techabilities.js)
function _fpNearestCell(x, y) {
    const c = _fp.cellsP, rx = Math.round(x), ry = Math.round(y);
    if (c.has(rx + "," + ry)) return [rx, ry];
    for (let r = 1; r <= 4; r++) { let best = null, bd = Infinity; for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) { if (c.has((rx + dx) + "," + (ry + dy))) { const d = (rx + dx - x) ** 2 + (ry + dy - y) ** 2; if (d < bd) { bd = d; best = [rx + dx, ry + dy]; } } } if (best) return best; }
    return null;
}
function _fpEdgeOk(ax, ay, bx, by) {
    if (!_fp.cellsP.has(bx + "," + by)) return false;
    if (ax !== bx && ay !== by && !(_fp.cellsP.has(bx + "," + ay) && _fp.cellsP.has(ax + "," + by))) return false;   // no cutting a corner
    const k = ax + "," + ay + ">" + bx + "," + by; let v = _fp.edges.get(k);
    if (v === undefined) { v = _fpLos(ax, ay, bx, by); _fp.edges.set(k, v); }   // sampled, so a diagonal cannot slip through a wall's corner
    return v;
}
// Which stretch of floor each cell is part of (the cells that can walk to one another): labelled once, the first time a route is asked for. A route between two stretches is refused at once instead of
// by searching the whole of one for a way into the other (the nest area is one stretch, the catwalks another).
function _fpComps() {
    if (_fp.comp) return _fp.comp;
    const comp = new Map(), size = new Map(); let n = 0;
    for (const [k, c] of _fp.cellsP) {
        if (comp.has(k)) continue; n++; comp.set(k, n); size.set(n, 1); const q = [c];
        while (q.length) { const [x, y] = q.pop(); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; const nk = (x + dx) + "," + (y + dy); if (comp.has(nk) || !_fpEdgeOk(x, y, x + dx, y + dy)) continue; comp.set(nk, n); size.set(n, size.get(n) + 1); q.push([x + dx, y + dy]); } }
    }
    _fp.compSize = size;   // (how many cells each stretch has: a few means a pocket, js/facilityportals.js)
    return (_fp.comp = comp);
}
// ── A SOLID OPENED IN PLAY: the choke of the Sewers' collapsed tunnel drilled through, the boss gate's seal broken (js/techabilities.js, js/quests.js) ──
// The solid is no longer in the way, for good (whoever opened it saves why, and opens it again from the save: the rubble's hits, the quest's state). It is marked open in the map and in its planning copy
// (facilitySolidAt passes an open one by), the floor it stood on becomes floor (new cells, drawn like the rest; the P copy's cells too), and every cache that knew the old shape is let go: the stretches of
// floor (_fpComps), the sampled edges, the routes, the spawners' cells. Returns true when something changed (false: no such solid, or open already).
function facilitySolidOpen(id) {
    if (!_fp || !_fp.F || !_fp.cells) return false;
    const s = _fp.F.solids.find(q => q.id === id), p = _fp.P ? _fp.P.solids.find(q => q.id === id) : null; if (!s || s.open) return false;
    s.open = true; if (p) p.open = true;
    const bb = s.bb, F = _fp.F, P = _fp.P;
    for (let x = Math.floor(bb[0]) - 1; x <= Math.ceil(bb[2]) + 1; x++) for (let y = Math.floor(bb[1]) - 1; y <= Math.ceil(bb[3]) + 1; y++) {
        const k = x + "," + y;
        if (!_fp.cells.has(k) && facilityWalkable(x, y, F)) { const room = facilityRoomAt(x, y, F); if (room) { const t = _fpFloorTile(x, y, room.id); world.push(t); worldTileMap.set(k, t); _fp.cells.set(k, [x, y]); } }
        if (_fp.cells.has(k) && !_fp.cellsP.has(k) && P && facilityWalkable(x, y, P)) _fp.cellsP.set(k, [x, y]);
    }
    _fp.comp = null; _fp.edges.clear(); _fp.paths.clear(); _fp.spawnCells = null; _fp.roomCells = null;
    return true;
}
// ── ICE ON WATER SET IN PLAY: the ice technician's bridges (js/techabilities.js techIceBridgeAt) made or thawed. `rects` is every bridge standing now ([x0, y0, x1, y1] each).
// The map and its planning copy share the list (js/facility.js facilityIced: water under ice is floor). The floor under new ice becomes cells (drawn as ice: js/techabilities.js); the floor of ice that thawed
// is taken away again, and anyone standing on it is put on the nearest floor. The stretches of floor are labelled again (once a bridge) and every cached route and route in flight is let go.
function _fpIceCells(list) { const out = []; for (const r of list || []) for (let x = Math.ceil(r[0]); x <= Math.floor(r[2]); x++) for (let y = Math.ceil(r[1]); y <= Math.floor(r[3]); y++) out.push(x + "," + y); return out; }
function facilityIceSet(rects) {
    if (!_fp || !_fp.F || !_fp.cells) return false;
    const F = _fp.F, P = _fp.P, before = new Set(_fpIceCells(F.ice)), list = (rects || []).map(r => r.slice());
    F.ice = list; if (P) P.ice = list;
    const after = new Set(_fpIceCells(list)), gone = new Set();
    for (const k of after) {
        if (before.has(k)) continue; const [x, y] = k.split(",").map(Number);
        if (!_fp.cells.has(k) && facilityWalkable(x, y, F)) { const room = facilityRoomAt(x, y, F); if (room) { const t = _fpFloorTile(x, y, room.id); t.ice = true; world.push(t); worldTileMap.set(k, t); _fp.cells.set(k, [x, y]); } }
        if (_fp.cells.has(k) && !_fp.cellsP.has(k) && P && facilityWalkable(x, y, P)) _fp.cellsP.set(k, [x, y]);
    }
    for (const k of before) {
        if (after.has(k)) continue; const [x, y] = k.split(",").map(Number); if (facilityWalkable(x, y, F)) continue;   // (floor that was floor anyway stays)
        if (_fp.cells.has(k)) { _fp.cells.delete(k); gone.add(k); } _fp.cellsP.delete(k);
    }
    if (gone.size) { world = world.filter(t => !gone.has(t.x + "," + t.y)); for (const k of gone) worldTileMap.delete(k); }
    _fp.comp = null; _fp.edges.clear(); _fp.paths.clear(); _fp.spawnCells = null; _fp.roomCells = null; _fp.fromCells = null;
    const units = (typeof actors !== "undefined" ? actors : []).concat(typeof player !== "undefined" && player ? [player] : []);
    for (const a of units) {
        if (!a || a.dead) continue;
        if (a._fpPath) { a._fpPath = null; a._fpAt = 0; a._fpFail = 0; }
        if (gone.size && gone.has(Math.round(a.x) + "," + Math.round(a.y))) { const c = _fpNearestCellOpen(a.x, a.y); if (c) { a.x = c[0]; a.y = c[1]; if (a === player) { player.targetX = c[0]; player.targetY = c[1]; player.fpPath = null; } } }
    }
    if (typeof player !== "undefined" && player && player.fpPath && player.fpPath.length) { const np = facilityPath(player.x, player.y, player.targetX, player.targetY); player.fpPath = np || null; if (!np) { player.targetX = player.x; player.targetY = player.y; } }
    return true;
}
function facilitySolidIsOpen(id) { const s = _fp && _fp.F && _fp.F.solids.find(q => q.id === id); return !!(s && s.open); }
// ── A SOLID TAKEN AWAY FOR A WHILE AND PUT BACK: a hazard container that goes off, and comes back a minute later (js/hazards.js) ──
// Done as FLUX MOVE carries out a move (facilitySolidMove), in one step: marked open (or closed again) in the map and in its planning copy; the floor it stands on becomes floor (or stops being floor: the cells,
// the world's tiles, the floor's paint); the stretches of floor relabelled only where they changed; the cached routes, spots and spawners' cells let go, and every route in flight planned again. A body is never on
// it when it closes (js/hazards.js waits for the tile to be clear), but one that is would be put on the nearest floor. Returns true when something changed.
function facilitySolidSet(id, open) {
    if (!_fp || !_fp.F || !_fp.cells || !_fp.cellsP) return false;
    const F = _fp.F, P = _fp.P, s = F.solids.find(q => q.id === id), p = P ? P.solids.find(q => q.id === id) : null;
    if (!s || !!s.open === !!open) return false;
    s.open = !!open; s.away = !!open; if (p) { p.open = !!open; p.away = !!open; }   // (away: its floor is painted as floor while it is gone, js/facilitydecor.js _fpFloorBuild; a solid opened for good keeps its paint)
    const cells = [..._fpSolidCells(s)], covered = [], left = [], gone = new Set();
    for (const k of cells) {
        const [x, y] = k.split(",").map(Number);
        if (open) {
            if (!_fp.cells.has(k) && facilityWalkable(x, y, F)) { const room = facilityRoomAt(x, y, F); if (room) { const t = _fpFloorTile(x, y, room.id); world.push(t); worldTileMap.set(k, t); _fp.cells.set(k, [x, y]); left.push(k); } }
            if (_fp.cells.has(k) && !_fp.cellsP.has(k) && P && facilityWalkable(x, y, P)) _fp.cellsP.set(k, [x, y]);
        } else {
            if (_fp.cells.has(k) && !facilityWalkable(x, y, F)) { _fp.cells.delete(k); gone.add(k); covered.push(k); }
            if (_fp.cellsP.has(k) && !(P && facilityWalkable(x, y, P))) _fp.cellsP.delete(k);
        }
    }
    if (gone.size) { world = world.filter(t => !gone.has(t.x + "," + t.y)); for (const k of gone) worldTileMap.delete(k); }   // (a new list, not one spliced: as facilitySolidMove)
    if (typeof facilityFloorRedo === "function") facilityFloorRedo(new Set(cells));
    _fpCompsMoved(covered, left);
    _fp.edges.clear(); _fp.paths.clear(); _fp.spawnCells = null; _fp.roomCells = null; _fp.fromCells = null; _fp.spiderCover = null;
    const units = (typeof actors !== "undefined" ? actors : []).concat(typeof player !== "undefined" && player ? [player] : []);
    for (const a of units) {
        if (!a || a.dead) continue;
        if (a._fpPath) { a._fpPath = null; a._fpAt = 0; a._fpFail = 0; }
        if (gone.size && gone.has(Math.round(a.x) + "," + Math.round(a.y))) { const c = _fpNearestCellOpen(a.x, a.y); if (c) { a.x = c[0]; a.y = c[1]; if (a === player) { player.targetX = c[0]; player.targetY = c[1]; player.fpPath = null; } } }
    }
    if (typeof player !== "undefined" && player && player.fpPath && player.fpPath.length) { const np = facilityPath(player.x, player.y, player.targetX, player.targetY); player.fpPath = np || null; if (!np) { player.targetX = player.x; player.targetY = player.y; } }
    return true;
}
// ── A SOLID MOVED IN PLAY: the Flux technician's FLUX MOVE (js/fluxmove.js checks the move first, every rule of it: this only carries it out; docs/FLUX-MOVEMENT.md) ──
// ONE TRANSACTION: the solid's outline in the map and in its planning copy (and both bucket indexes), the floor it leaves and the floor it covers (the walkable cells, the floor tiles and their paint), its draw
// pieces and its sprite's caches, the stretches of floor (relabelled only where they changed: a whole relabelling costs tens of ms), the cached routes and spawn spots, and every route in flight (each unit plans
// again round it). Nothing here can fail part way: the arguments are checked before the first change. The object stands on the w x h cells from (x0, y0) (whole tiles); turned: along the other axis.
// Returns { ok, covered, freed } (the cells it now covers, the floor it gave back), or { ok: false, why } when nothing was changed.
// A PROP'S OWN MIDDLE IN THE MAP, in the game's grid (js/fluxmove.js ON THE HEXES, build 2026-11-17ee): the map draws a prop where its author put it (the movable cargo on hexes' middles); the game's
// grid snaps it to a tile. The raw middle, moved by the map's shift to the game's grid (found once, from a one-tile prop that stands on a tile's middle and has not been moved). Null for one not in the map.
let _fpRawShift = null;
function facilityPropRawMid(id) {
    if (!_fp || !_fp.F || typeof FACILITY_MAP === "undefined") return null;
    const sc = facilityScale(), F = _fp.F;
    if (!_fpRawShift) for (const pr of FACILITY_MAP.props || []) { if (!pr.rect) continue; const cx = (pr.rect[0] + pr.rect[2]) / 2 / sc, cy = (pr.rect[1] + pr.rect[3]) / 2 / sc; if (Math.abs(cx - Math.round(cx)) > 1e-6 || Math.abs(cy - Math.round(cy)) > 1e-6 || pr.rect[2] - pr.rect[0] !== sc || pr.rect[3] - pr.rect[1] !== sc) continue;
        const so = F.solids.find(q => q.id === pr.id); if (!so || !so.bb || (_fp.moved || []).some(m => m.id === pr.id)) continue; _fpRawShift = [(so.bb[0] + so.bb[2]) / 2 - cx, (so.bb[1] + so.bb[3]) / 2 - cy]; break; }
    const pr = (FACILITY_MAP.props || []).find(q => q.id === id); if (!pr || !pr.rect || !_fpRawShift) return null;
    return [(pr.rect[0] + pr.rect[2]) / 2 / sc + _fpRawShift[0], (pr.rect[1] + pr.rect[3]) / 2 / sc + _fpRawShift[1]];
}
function facilitySolidMove(id, x0, y0, w, h, turned) {
    if (!_fp || !_fp.F || !_fp.cells || !_fp.cellsP) return { ok: false, why: "NO MAP" };
    const F = _fp.F, P = _fp.P, s = F.solids.find(q => q.id === id), p = P ? P.solids.find(q => q.id === id) : null;
    if (!s || s.shape !== "rect" || s.tilted || s.open) return { ok: false, why: "NO SUCH OBJECT" };
    if (![x0, y0, w, h].every(Number.isInteger) || w < 1 || h < 1) return { ok: false, why: "NOT A PLACE" };
    const before = _fpSolidCells(s);
    const bb = [x0 - 0.5, y0 - 0.5, x0 + w - 0.5, y0 + h - 0.5], poly = [[bb[0], bb[1]], [bb[2], bb[1]], [bb[2], bb[3]], [bb[0], bb[3]]];
    // 1. the map and its planning copy
    for (const q of [s, p]) { if (!q) continue; q.poly = poly.map(c => c.slice()); q.bb = bb.slice(); if (q.flux) q.flux.turned = !!turned; }
    for (const M of [F, P]) if (M && M._ix) M._ix = null;   // (the bucket indexes are built again at the next question: the rooms, solids and walls, a few ms)
    const after = _fpSolidCells(s);
    // 2. the floor: the cells it now covers are no longer floor; the cells it left are, where a body can stand
    const covered = [...after].filter(k => !before.has(k)), left = [...before].filter(k => !after.has(k)), freed = [], gone = new Set();
    for (const k of covered) { if (_fp.cells.has(k)) { _fp.cells.delete(k); gone.add(k); } _fp.cellsP.delete(k); }
    if (gone.size) { world = world.filter(t => !gone.has(t.x + "," + t.y)); for (const k of gone) worldTileMap.delete(k); }   // (a new list, not one spliced: js/game.js indexes the world's columns as it grows, and indexes a new list afresh)
    for (const k of left) {
        const [x, y] = k.split(",").map(Number);
        if (!_fp.cells.has(k) && facilityWalkable(x, y, F)) { const room = facilityRoomAt(x, y, F); if (room) { const t = _fpFloorTile(x, y, room.id); world.push(t); worldTileMap.set(k, t); _fp.cells.set(k, [x, y]); freed.push(k); } }
        if (_fp.cells.has(k) && !_fp.cellsP.has(k) && P && facilityWalkable(x, y, P)) _fp.cellsP.set(k, [x, y]);
    }
    // 3. the floor's paint for the cells that changed (js/facilitydecor.js), the object's draw pieces, its sprite's caches (js/propsprites.js: built again on the next draw)
    if (typeof facilityFloorRedo === "function") facilityFloorRedo(new Set(covered.concat(left)));
    if (_fp.items) { _fp.items = _fp.items.filter(it => !(it.fp === "prop" && it.id === id)); for (const it of _fpPropItems(s)) _fp.items.push(it); }
    _fp._psc = null; _fp._pss = null;
    // 4. the routes: the stretches of floor, the cached routes and spots, the routes in flight
    _fpCompsMoved(covered, left);
    _fp.paths.clear(); _fp.spawnCells = null; _fp.roomCells = null; _fp.fromCells = null; _fp.spiderCover = null;
    for (const a of (typeof actors !== "undefined" ? actors : [])) if (a && a._fpPath) { a._fpPath = null; a._fpAt = 0; a._fpFail = 0; }
    if (typeof player !== "undefined" && player && player.fpPath && player.fpPath.length) {   // the player's own walk: planned again to where it was going (to the floor beside the object, if that is under it now)
        let tx = player.targetX, ty = player.targetY; if (after.has(Math.round(tx) + "," + Math.round(ty))) { const c = _fpNearestCellOpen(tx, ty); if (c) { tx = c[0]; ty = c[1]; } }
        const run = player._tapRun === player.fpPath, np = facilityPath(player.x, player.y, tx, ty);
        player.fpPath = np || null; player._tapRun = run && np ? np : null; if (np) { player.targetX = tx; player.targetY = ty; } else { player.targetX = player.x; player.targetY = player.y; }
    }
    return { ok: true, covered, freed };
}
// the stretches of floor after a move (facilitySolidMove): the covered cells leave theirs; a cell given back joins the stretch round it. A cell that would join two stretches, or none, has them all labelled
// again (once; it does not happen with the arena's objects). FLUX MOVE never covers floor in a way that cuts a stretch in two (js/fluxmove.js refuses it), so the labels left stand.
function _fpCompsMoved(covered, left) {
    const cm = _fp.comp; if (!cm) return;   // (not labelled yet: it will be, from the floor as it is now)
    const sz = _fp.compSize;
    for (const k of covered) { const c = cm.get(k); if (c !== undefined) { cm.delete(k); if (sz) sz.set(c, Math.max(0, (sz.get(c) || 1) - 1)); } }
    const fresh = left.filter(k => _fp.cellsP.has(k) && !cm.has(k));
    for (let pass = 0; fresh.length && pass <= left.length; pass++) {
        for (let i = fresh.length - 1; i >= 0; i--) {
            const [x, y] = fresh[i].split(",").map(Number), labels = new Set();
            for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; const nk = (x + dx) + "," + (y + dy); if (cm.has(nk) && _fpEdgeOk(x, y, x + dx, y + dy)) labels.add(cm.get(nk)); }
            if (labels.size > 1) { _fp.comp = null; return; }
            if (labels.size === 1) { const c = labels.values().next().value; cm.set(fresh[i], c); if (sz) sz.set(c, (sz.get(c) || 0) + 1); fresh.splice(i, 1); }
        }
    }
    if (fresh.length) _fp.comp = null;
}
// The cells from (x0,y0) to (x1,y1), or null if there is no way.
function _fpCellPath(sx, sy, gx, gy) {
    const key = sx + "," + sy + ">" + gx + "," + gy; if (_fp.paths.has(key)) return _fp.paths.get(key);
    { const cm = _fpComps(); if (cm.get(sx + "," + sy) !== cm.get(gx + "," + gy)) { if (_fp.paths.size > 600) _fp.paths.clear(); _fp.paths.set(key, null); return null; } }
    const heap = [[0, sx, sy]], g = new Map([[sx + "," + sy, 0]]), from = new Map(), done = new Set();
    const push = (n) => { heap.push(n); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    let found = false;
    while (heap.length) {
        const [, x, y] = pop(), k = x + "," + y; if (done.has(k)) continue; done.add(k);
        if (x === gx && y === gy) { found = true; break; }
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
            if (!dx && !dy) continue; const nx = x + dx, ny = y + dy, nk = nx + "," + ny; if (done.has(nk) || !_fpEdgeOk(x, y, nx, ny)) continue;
            const ng = g.get(k) + (dx && dy ? 1.4142 : 1); if (g.has(nk) && g.get(nk) <= ng) continue;
            g.set(nk, ng); from.set(nk, k); push([ng + 1.05 * Math.hypot(gx - nx, gy - ny), nx, ny]);   // (a slightly greedy heuristic: a route on a map this size need not be the very shortest)
        }
    }
    let out = null;
    if (found) { out = []; let k = gx + "," + gy; while (k) { const [x, y] = k.split(",").map(Number); out.push([x, y]); k = from.get(k); } out.reverse(); }
    if (_fp.paths.size > 600) _fp.paths.clear();
    _fp.paths.set(key, out); return out;
}
// Waypoints from the mover's exact position to the exact target: the cell path pulled tight wherever the line of sight allows it.
function facilityPath(x0, y0, x1, y1) {
    if (!_fp) return null;
    const s = _fpNearestCellOpen(x0, y0), e = _fpNearestCellOpen(x1, y1); if (!s || !e) return null;   // (each end's cell is one a body there can step to: a start or a goal pressed against a thin solid is on its own side of it)
    const cp = _fpCellPath(s[0], s[1], e[0], e[1]); if (!cp) return null;
    const pts = [[x0, y0]].concat(cp).concat([[x1, y1]]), out = []; let i = 0;   // (the start cell's centre too: the mover is rarely exactly on it, and a door's edge is tight)
    while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !_fpLos(pts[i][0], pts[i][1], pts[j][0], pts[j][1])) j--; out.push(pts[j]); i = j; }
    return out;
}
// Where should a mover head, to get to (tx,ty)? The target itself if it can see it, else the next waypoint round the wall.
// A route is KEPT: it is replanned only when it no longer works (the next waypoint has dropped out of sight, the goal has moved FP_NAV.goalTol tiles (more when it is far off) from where it was planned, or it is FP_NAV.maxAge frames old),
// never merely because the goal moved to the next cell (a squad following you replanned on every step you took: ten routes at once, many times a second) and never for a goal that stands still (two routes of
// about the same length are a coin toss, and a unit that flips between them walks neither). A goal that moves a little is followed by turning the route's last leg to the new spot. Plans are also
// rationed: at most FP_NAV.perFrame a frame, so a crowd that needs routes at once gets them over a few frames instead of one long one; the rest keep walking the old route, or straight on.
const FP_NAV = { goalTol: 2.5, goalFar: 0.3, maxAge: 360, perFrame: 3, retry: 30 };   // (a goal may move 2.5 tiles, or a third of the way to it if that is more: the far ones need no exact route)
function facilitySteer(a, tx, ty) {
    if (!_fp) return [tx, ty];
    if (_fpLos(a.x, a.y, tx, ty)) { a._fpPath = null; return [tx, ty]; }
    const f = typeof frame !== "undefined" ? frame : 0; let p = a._fpPath;
    let why = !p || !p.length ? 1 : 0;
    if (!why) {
        const g = a._fpGoalAt, moved = g ? Math.hypot(tx - g[0], ty - g[1]) : 1e9;
        if (moved > Math.max(FP_NAV.goalTol, FP_NAV.goalFar * Math.hypot(tx - a.x, ty - a.y)) || f - (a._fpAt || 0) > FP_NAV.maxAge || !_fpLos(a.x, a.y, p[0][0], p[0][1])) why = 2;
        else if (moved > 0.02) { const k = p.length - 1, from = k > 0 ? p[k - 1] : [a.x, a.y]; if (_fpLos(from[0], from[1], tx, ty)) p[k] = [tx, ty]; else why = 2; }   // (turn the last leg to where the goal is now)
    }
    if (why) {
        if (_fp.planFrame !== f) { _fp.planFrame = f; _fp.planN = 0; }
        if (why === 1 && a._fpFail && f - a._fpFail < FP_NAV.retry && a._fpFailGoal === Math.round(tx) + "," + Math.round(ty)) return [tx, ty];   // (no way there, found a moment ago: straight on, and not another search every frame)
        if (_fp.planN < FP_NAV.perFrame) {
            _fp.planN++; p = a._fpPath = facilityPath(a.x, a.y, tx, ty); a._fpGoalAt = [tx, ty]; a._fpAt = f;
            if (!p) { a._fpFail = f; a._fpFailGoal = Math.round(tx) + "," + Math.round(ty); } else a._fpFail = 0;
        } else if (why === 2 && p && p.length && _fpLos(a.x, a.y, p[0][0], p[0][1])) { /* rationed: on along the old route */ }
        else return [tx, ty];   // (rationed and no route to go on with: straight on for a frame, and a plan the next)
    }
    if (!p || !p.length) return [tx, ty];
    // a waypoint is passed only when the one after it is in sight (or the unit is on it): turning early cut the corner inside the planning margin and snagged on the wall
    while (p.length > 1) { const d = Math.hypot(p[0][0] - a.x, p[0][1] - a.y); if (d < 0.12 || (d < 0.6 && _fpLos(a.x, a.y, p[1][0], p[1][1]))) p.shift(); else break; }
    return p[0];
}
// THE NAVIGATION LAYER. The AI (follow, fight, jobs, return, hold) walks in straight lines toward whatever it wants; the facility has walls. After each unit has moved, this works out WHAT it
// was heading for (the goal its step points at best: you, the crystal, its job's target, its enemy, a foe or friend nearby) and, if walls stand between it and that goal, takes the same
// length of step along the planned route instead. A step with a clear line to its goal, a step that points at nothing, a flee or a lunge are left as the AI made them.
function _fpGoals(a) {
    const gs = a.post ? [] : [player]; if (crystal && !a.post) gs.push(crystal);   // (a posted follower's round is its own: the player and the Crystal are not what it is walking to)
    if (a.job && a.job.target && Number.isFinite(a.job.target.x)) gs.push(a.job.target);
    if (a._nearestEnemy && !a._nearestEnemy.dead) gs.push(a._nearestEnemy);
    if (a._fpPortalGoal && typeof facilityPortalGoal === "function") { const g = facilityPortalGoal(a); if (g) gs.push(g); }   // (the doorway it is on its way through: js/facilityportals.js)
    if (a._fpWalkGoal) gs.push(a._fpWalkGoal);   // (where a technician's ability is walking it: js/techabilities.js techStepOverride)
    const foes = a.team === "green" ? actors : followers;   // the nearest of the other side, within a chase
    let nb = null, nd = 144; for (const o of foes) { if (!o || o.dead || o === a || (a.team === "green" ? (o.team === "green" || (typeof isNeutralBystander === "function" && isNeutralBystander(o))) : false)) continue; const d = (o.x - a.x) ** 2 + (o.y - a.y) ** 2; if (d < nd) { nd = d; nb = o; } }   // (a neutral bystander is nobody's enemy: a follower whose route passed an egg waiting on a recruitment post, since removed, dithered between it and you)
    if (nb) gs.push(nb);
    return gs;
}
function facilityReroute(a, px, py) {
    if (!_fp || !a || a.dead) return;
    if (a.team !== "green" && typeof Predator !== "undefined" && a instanceof Predator && (a.state === "wander" || a.state === "hunt")) return;   // (a wandering or hunting creature walks the route by itself, js/predator.js: its goal is its own, not the player or the Crystal)
    const dx = a.x - px, dy = a.y - py, d = Math.hypot(dx, dy);
    if (d < 1e-4 || d > 1.5) return;
    // The goal the step points at best. A step that points straight at a goal (within 28 degrees) with a wall in between is rerouted. A step that runs into a wall is a unit pushing at a goal it cannot walk
    // straight to, and the AI's weave, lean or turning circle can have swung it far off the line (a hunter weaves up to 40 degrees each way): the goal it points nearest to (within 70) is the one it means.
    let best = null, bc = 0, g0 = _fpGoals(a);
    for (const g of g0) { if (!g || !Number.isFinite(g.x)) continue; const gx = g.x - px, gy = g.y - py, gl = Math.hypot(gx, gy); if (gl < 0.6) continue; const c = (dx * gx + dy * gy) / (d * gl); if (c > bc) { bc = c; best = g; } }
    if (!best || bc < 0.34 || _fpLos(px, py, best.x, best.y)) return;
    if (bc < 0.88 && (a._fpStuck || 0) < 3 && facilityCanStep(px, py, a.x, a.y, _fp.F)) return;   // (a free step that does not point at a goal is a flee, a lunge or a weave: left as the AI made it)
    const sx = a.x, sy = a.y; a.x = px; a.y = py; const w = facilitySteer(a, best.x, best.y); a.x = sx; a.y = sy;
    const wx = w[0] - px, wy = w[1] - py, wl = Math.hypot(wx, wy); if (wl < 1e-6) return;
    a.x = px + wx / wl * d; a.y = py + wy / wl * d;
}
// The facility is big: a squad walking at its own pace would be a minute behind you. A follower or clone far from you (and not on an order of its own) hurries, up to about four times, and eases back to its own speed as it closes in.
function facilityCatchUp(a, px, py) {
    if (!_fp || !a || a.team !== "green" || a.dead || a.job || a.post || a.returningToCrystal || a.pounce || a.asleep > 0 || (a.isClone && a.abilityPhase === "active")) return;   // (a posted follower holds its room; one asleep stays where it fell, js/combat.js applySleep; a clone in the air, pouncing or leaping, is not hurried along: js/mutator.js)
    const d = Math.hypot(player.x - a.x, player.y - a.y); if (d <= 8) return;
    const k = Math.min(4, 1 + (d - 8) / 6); a.x = px + (a.x - px) * k; a.y = py + (a.y - py) * k;
}
// The nearest open cell a body at (x, y) can step straight to without crossing a wall or a solid: ITS OWN side of a thin solid. (FOUND 2026-10-31 in the Sewers: a follower pressing on the collapsed tunnel's choke, a solid a
// third of a tile thick lying a hair past the mouth's line, stood nearer to the cell beyond the choke than to its own, so by the plain nearest cell it was "on" the floor beyond: the launcher refused to send it ("IT IS IN
// THERE ALREADY"), a route for it began on the wrong side, and the nearest-floor fallbacks below would have put it through; a gate is the same shape.) It is the cell the stretch lookup (_pComp, js/facilityportals.js), a
// route's two ends and the fallbacks use. When no cell can be stepped to (the body is inside a solid), the nearest cell as before.
function _fpNearestCellOpen(x, y) {
    const c = _fp.cellsP, F = _fp.F, rx = Math.round(x), ry = Math.round(y);
    for (let r = 0; r <= 4; r++) { let best = null, bd = Infinity; for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !c.has((rx + dx) + "," + (ry + dy))) continue; const d = (rx + dx - x) ** 2 + (ry + dy - y) ** 2; if (d < bd && facilityCanStep(x, y, rx + dx, ry + dy, F)) { bd = d; best = [rx + dx, ry + dy]; } } if (best) return best; }
    return _fpNearestCell(x, y);
}
// A unit that keeps being put back (it is trying to go somewhere and the walls say no) for a second: replan; for two: move it onto the nearest open cell it can step to (never through a thin solid: _fpNearestCellOpen).
function _fpUnstick(a, px, py, intended) {
    const moved = Math.hypot(a.x - px, a.y - py);
    if (intended > 0.004 && moved < intended * 0.25) {
        a._fpStuck = (a._fpStuck || 0) + 1;
        if (a._fpStuck === 40) { a._fpPath = null; a._fpAt = 0; a._fpGoalAt = null; }
        if (a._fpStuck >= 100) { const c = _fpNearestCellOpen(a.x, a.y); if (c) { a.x = c[0]; a.y = c[1]; } a._fpStuck = 0; a._fpPath = null; }
    } else if (moved > intended * 0.6) a._fpStuck = 0;
}
// A mover that moved from (px,py) to (a.x,a.y): back it up, or slide it along the wall.
function facilityConstrain(a, px, py) {
    if (!_fp || !a) return a;
    if (facilityWalkable(a.x, a.y, _fp.F) && facilityCanStep(px, py, a.x, a.y, _fp.F)) return a;
    if (facilityWalkable(a.x, py, _fp.F) && facilityCanStep(px, py, a.x, py, _fp.F)) { a.y = py; return a; }
    if (facilityWalkable(px, a.y, _fp.F) && facilityCanStep(px, py, px, a.y, _fp.F)) { a.x = px; return a; }
    if (facilityWalkable(px, py, _fp.F)) { a.x = px; a.y = py; return a; }
    const c = _fpNearestCellOpen(px, py); if (c) { a.x = c[0]; a.y = c[1]; }   // it was somewhere impossible (a spawn on a wall): onto the nearest floor it can step to (its own side of a thin solid)
    return a;
}

// ── the player ──
// `exact`: to that very point (a hex's middle: a tap's, js/input.js, §2.85 of docs/CARD-BATTLES.md), not the middle of the floor's square it is in
function facilityWalkTo(gx, gy, exact) {
    if (!_fp || (typeof facilityPortalBusy === "function" && facilityPortalBusy()) || player._flight) return false;   // (nobody is told where to walk while the screen fades through a doorway, nor while a Kinetic Launcher has you in the air)
    const c0 = _fpNearestCell(gx, gy); if (!c0 || Math.hypot(c0[0] - gx, c0[1] - gy) > 1.6) return false;
    const c = exact && facilityWalkable(gx, gy, _fp.F) ? [gx, gy] : c0;
    const p = facilityPath(player.x, player.y, c[0], c[1]); if (!p) return false;
    player.fpPath = p; player.targetX = c[0]; player.targetY = c[1]; player._hexWalk = c !== c0; player._launchLoad = null; player._dropSite = null; player._climbGo = null;   // (a new destination calls off a walk to a launcher's pad, to a ledge or to a REEF climb: js/techabilities.js techSiteRide, techLedgeJump, techClimbGo)
    player._tapRun = null;   // (a walk of the game's own is never stopped by an enemy near; a tap's makes itself a free run after this: facilityTapCap)
    return true;
}
// is (x, y) floor a body can stand on? (the map's own check, for the facility's other files: the Sewers' dressing, a spawner's spots; js/facility.js facilityWalkable)
function facilityFloorAt(x, y, F) { F = F || (_fp && _fp.F); return !!F && facilityWalkable(x, y, F); }
// ── WHERE A TAP ON THE FLOOR MAY SEND YOU (2026-11-01) ──
// ASKED: "Fix the issue where clicking outside the player's current room causes the character to pathfind across the map [...] Prevent movement commands into rooms the player has not entered. Validate movement
// destinations against the player's current room. Clicking outside the valid movement area should be ignored [...] Preserve legitimate movement through doorways and authorized room transitions."
// A tap on the floor (js/input.js handleInput) may send you anywhere in the room you are in, and through a doorway of that room a little way into the next (within FP_MOVE.doorReach tiles of the doorway's
// line); a tap anywhere else is ignored, and a small ✕ where it landed says so. A portal's doorway lies in its own room, so it is a tap in this room. What walks you for a reason of its own (a station, a
// launcher's pad, a broken edge, a body) calls facilityWalkTo itself: none of this limits it.
// THE COMBAT STEP, a prototype (ASKED: "Limit movement commands to approximately five spaces per movement interval [...] Make enemies more threatening by requiring deliberate positioning [...] Treat this as
// a gameplay prototype [...] Do not make exploration unnecessarily frustrating"; and then the owner, the same day: "I don't want to restrict the player from getting around when there's no enemies nearby. So if
// there's no enemies nearby, there's no limit. But if they run into an enemy, they stop if they're on a run, and then they're limited to moving 5 spaces or something like that"):
//   NO ENEMY NEAR   a tap goes the whole way (a FREE RUN).
//   RUNNING INTO ONE  a free run stops where you are the moment an enemy is near (facilityRunCheck, each step), with a "!" over you: once, not again for the taps that follow.
//   WITH ONE NEAR   a tap takes you at most FP_MOVE.capTiles tiles along its route, so each move is a choice; once none is near, a tap goes the whole way again. THREE tiles since the owner's playtest
//                   (2026-11-01: five was "too long"; asked how many: "3").
// AN ENEMY NEAR (facilityEnemyNear): a creature not of yours, within FP_MOVE.near tiles and in sight; or one that has turned on you or your squad, within FP_MOVE.chase; or a hit on you within FP_MOVE.hitWindow
// frames. A sleeping or calm boss and a spider lurking at its cover are not (they are not after you). The walks the game makes for its own reasons (facilityWalkTo: a station, a launcher's pad, a body) are never
// stopped or cut. The Settings' COMBAT STEP turns all of it off (FP_MOVE.cap, kept per browser).
const FP_MOVE = { doorReach: 2.6,   /* (no longer used by the tap: facilityNextDoor, 2026-11-27) */ cap: true, capTiles: 3, near: 6, chase: 10, hitWindow: 180, key: "conduit_move_cap" };
try { if (typeof localStorage !== "undefined" && localStorage.getItem(FP_MOVE.key) === "off") FP_MOVE.cap = false; } catch (e) {}
// the room a point is in (the room of the nearest floor cell, for a point on a wall's margin)
function facilityRoomIdAt(x, y) {
    const F = _fp && _fp.F; if (!F) return null;
    let r = facilityRoomAt(x, y, F); if (!r && _fp.cellsP) { const c = _fpNearestCell(x, y); if (c) r = facilityRoomAt(c[0], c[1], F); }
    return r ? r.id : null;
}
// ONLY THE ROOM YOU ARE IN SHOWS ITS CREATURES (the owner, 2026-11-17: "Shouldn't be able to see enemies in other rooms. Only the rooms that you're in."): a creature not of yours is drawn, and may be tapped
// or locked, only while it is in the player's room (the Nest's tunnels and caves are one place, as for a tap). Yours always show; so does a creature in a card battle with you (js/cardbattle.js). Out of the
// building (no facility), the title's background, or the player on no floor: all show, as before. The player's room is worked out once a frame (again if the player has moved).
const _fpSeen = { f: -1, x: NaN, y: NaN, room: null };
function facilityShowsActor(a) {
    if (!_fp || !_fp.F || !a || a.team === "green" || (typeof player !== "undefined" && a === player)) return true;
    if (typeof attractOn === "function" && attractOn()) return true;
    if (typeof player === "undefined" || !player) return true;
    const f = typeof frame !== "undefined" ? frame : 0;
    if (_fpSeen.f !== f || _fpSeen.x !== player.x || _fpSeen.y !== player.y) { _fpSeen.f = f; _fpSeen.x = player.x; _fpSeen.y = player.y; _fpSeen.room = facilityRoomIdAt(player.x, player.y); }
    const here = _fpSeen.room; if (!here) return true;
    if (typeof cardBattleHas === "function" && cardBattleHas(a)) return true;
    const there = facilityRoomIdAt(a.x, a.y); if (!there || there === here) return true;
    return typeof FP_NEST_ROOMS !== "undefined" && FP_NEST_ROOMS.has(here) && FP_NEST_ROOMS.has(there);
}
// NEXT-DOOR ROOMS (the owner, 2026-11-27: "You need to make it to where you can walk into other rooms [...] right now it blocks you from walking into other rooms"; asked how far a tap should reach:
// "Next-door rooms"; superseding 2026-11-01's "a little way into the next", FP_MOVE.doorReach): a tap anywhere in a room that shares a doorway with the room you are in walks you there; a room farther off
// is still refused with the ✕, so a stray tap never sends you across the map. A locked door is the path's to refuse (facilityWalkTo), as before.
function facilityNextDoor(here, there) {
    for (const o of (_fp && _fp.F && _fp.F.openings) || []) if (o && o.rooms && o.rooms.indexOf(here) >= 0 && o.rooms.indexOf(there) >= 0) return true;
    return false;
}
// may a tap at the tile (gx, gy) send the player there? (a tap that is not on the floor at all is facilityWalkTo's to refuse)
function facilityTapAllowed(gx, gy) {
    if (!_fp || !_fp.F || !_fp.cellsP) return true;
    const c = _fpNearestCell(gx, gy); if (!c || Math.hypot(c[0] - gx, c[1] - gy) > 1.6) return true;
    const here = facilityRoomIdAt(player.x, player.y), there = facilityRoomIdAt(c[0], c[1]);
    if (!here || !there || here === there) return true;
    if (typeof FP_NEST_ROOMS !== "undefined" && FP_NEST_ROOMS.has(here) && FP_NEST_ROOMS.has(there)) return true;   // (the Nest grown out, build 2026-11-12a: its tunnels and caves are one place, a tap reaches across them)
    return facilityNextDoor(here, there);   // (anywhere in a room next door: 2026-11-27)
}
// a refused tap: a small ✕ where it landed (now and then, not for every tap of a flurry)
function facilityTapRefused(ex, ey) {
    if (typeof floatingTexts === "undefined") return;
    const f = typeof frame !== "undefined" ? frame : 0; if (_fp && _fp.tapNoAt && f - _fp.tapNoAt < 8) return; if (_fp) _fp.tapNoAt = f;
    floatingTexts.push({ x: ex, y: ey, text: "✕", color: "#ff8a7a", life: 30, vy: -0.15, size: 14 });
}
// the enemy near the player, if there is one: a creature not of yours within FP_MOVE.near tiles and in sight, or one that has turned on you or your squad within FP_MOVE.chase (the nearest; null for none)
function facilityEnemyNear() {
    if (typeof actors === "undefined" || typeof player === "undefined") return null;
    let best = null, bd = Infinity;
    for (const a of actors) {
        if (!a || a.dead || a === player || a.team === "green" || a.isClone || a.isFollower || !Number.isFinite(a.x)) continue;
        if (a.bossAsleep || a.bossCalm || (typeof spiderLurking === "function" && spiderLurking(a))) continue;   // (not after you: a boss asleep at her post or calm, a spider hidden at its cover)
        const d = Math.hypot(a.x - player.x, a.y - player.y); if (d >= bd) continue;
        const chasing = a.provoked && (a.state === "attack" || a.state === "hunt");
        if ((chasing && d <= FP_MOVE.chase) || (d <= FP_MOVE.near && facilitySeesFrom(player.x, player.y, a.x, a.y))) { best = a; bd = d; }
    }
    return best;
}
// is the player under pressure? an enemy near, or a hit on you just now
function facilityUnderPressure() {
    const f = typeof frame !== "undefined" ? frame : 0;
    if (typeof player !== "undefined" && Number.isFinite(player.lastHitAt) && player.lastHitAt > 0 && f - player.lastHitAt < FP_MOVE.hitWindow) return true;
    return !!facilityEnemyNear();
}
// cut the player's route to `max` tiles of walking (the last point on the segment it falls in); true if it was cut
function facilityCapPath(max) {
    const p = player.fpPath; if (!p || !p.length) return false;
    let x = player.x, y = player.y, left = max;
    for (let i = 0; i < p.length; i++) {
        const d = Math.hypot(p[i][0] - x, p[i][1] - y);
        if (d > left) { const t = left / d; let q = [x + (p[i][0] - x) * t, y + (p[i][1] - y) * t];
            if (player._hexWalk && typeof cardHexStand === "function") { const h = cardHexStand(q[0], q[1], 1.2, (k, m) => !_fpLos(x, y, m[0], m[1])); if (h) q = [h[0], h[1]]; }   // (a tap's walk: the step ends on a hex's middle too, §2.85)
            p.length = i; p.push(q); player.targetX = q[0]; player.targetY = q[1]; return true; }
        left -= d; x = p[i][0]; y = p[i][1];
    }
    return false;
}
// after a tap's walk is set (js/input.js): with an enemy near, the five-tile step; with none, a FREE RUN, which stops if it runs into one (facilityRunCheck). True if the route was cut.
function facilityTapCap() {
    player._tapRun = null;
    if (!FP_MOVE.cap || !player.fpPath || !player.fpPath.length) return false;
    if (facilityUnderPressure()) return facilityCapPath(FP_MOVE.capTiles);
    player._tapRun = player.fpPath;   // (this route, and no other: a walk the game sets afterwards is its own)
    return false;
}
// each step of the player's (facilityPlayerStep): a free run that has run into an enemy stops where it is, once, with a "!" over the player; the taps after it take the five-tile step while one is near
function facilityRunCheck() {
    const run = player._tapRun; if (!run) return false;
    if (player.fpPath !== run || !run.length || !FP_MOVE.cap) { player._tapRun = null; return false; }
    if (!facilityUnderPressure()) return false;
    player.fpPath = null; player.targetX = player.x; player.targetY = player.y; player._tapRun = null;
    if (player._hexWalk && typeof cardHexStand === "function") { const h = cardHexStand(player.x, player.y, 1.2, (k, m) => !_fpLos(player.x, player.y, m[0], m[1])); if (h) { player.fpPath = [[h[0], h[1]]]; player.targetX = h[0]; player.targetY = h[1]; } }   // (a tap's walk stopped: onto the nearest hex's middle, §2.85)
    if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 + (typeof TILE_H !== "undefined" ? TILE_H : 16) - 46, text: "!", color: "#ffb347", life: 45, vy: -0.25, size: 20 });
    return true;
}
function facilityCombatStepToggle() { FP_MOVE.cap = !FP_MOVE.cap; try { if (typeof localStorage !== "undefined") localStorage.setItem(FP_MOVE.key, FP_MOVE.cap ? "on" : "off"); } catch (e) {} return FP_MOVE.cap; }
function facilityPlayerStep() {
    // IN THE AIR (a Kinetic Launcher carrying you over the Sewers' choke, or the drop from the broken edge there: js/techabilities.js techSiteRide): the flight moves you, nothing else does, and no wall or solid stops you
    if (player._flight && typeof techFlightStep === "function") { techFlightStep(player); player.targetX = player.x; player.targetY = player.y; player.fpPath = null; player.visualX += (player.x - player.visualX) * 0.2; player.visualY += (player.y - player.visualY) * 0.2; return; }
    const px = player.x, py = player.y;
    if (player._tapRun) facilityRunCheck();   // (a free run that has run into an enemy stops here)
    const p = player.fpPath;
    if (p && p.length) {
        const w = p[0], d = Math.hypot(w[0] - player.x, w[1] - player.y);
        const sp = FP_PLAYER_SPEED * (typeof classStat === "function" ? classStat("playerSpeed", 1) : 1) * (typeof playerGuardSpeed === "function" ? playerGuardSpeed() : 1);   // (the spider mech is faster: js/classes.js)
        if (d <= sp) { player.x = w[0]; player.y = w[1]; p.shift(); } else { player.x += (w[0] - player.x) / d * sp; player.y += (w[1] - player.y) / d * sp; }
    }
    facilityConstrain(player, px, py);
    if (!p || !p.length) { player.targetX = player.x; player.targetY = player.y; }
    player.visualX += (player.x - player.visualX) * 0.2; player.visualY += (player.y - player.visualY) * 0.2;
}

// ── start / stop ──
// the facility writes only its own keys (js/facilitysave.js): nothing else reaches storage
const FP_STORE_OK = /^conduit_fp_/;
let _fpStoreFiltered = false;
function _fpNoStorage() {
    if (_fpStoreFiltered) return;
    try { if (typeof Storage !== "undefined" && Storage.prototype) { _fpStoreFiltered = true; const set = Storage.prototype.setItem, rm = Storage.prototype.removeItem; const ok = k => FP_STORE_OK.test(String(k)) && !(typeof attractOn === "function" && attractOn()) && !(typeof fluxLabOn === "function" && fluxLabOn()) && !(typeof testChamberOn === "function" && testChamberOn()); Storage.prototype.setItem = function (k, v) { if (ok(k)) return set.call(this, k, v); }; Storage.prototype.removeItem = function (k) { if (ok(k)) return rm.call(this, k); }; } } catch (e) {}
}
// the state of a game, fresh: every list emptied, every pointer into the last world let go, the player and the Crystal as they begin (the facility itself is built after this)
function facilityResetState() {
    world = []; worldTileMap = new Map(); actors = []; followers = []; ELEMENTS.forEach(el => { followerByElement[el.id] = []; });
    projectiles = []; fragments = []; smoke = []; shards = []; elementEffects = []; floatingTexts = []; followerProjectiles = []; respawnQueue = [];
    if (typeof clearDNA === "function") clearDNA();
    if (typeof mutatorReset === "function") mutatorReset();   // any fallen clone's body (js/mutator.js)
    if (typeof specimenReset === "function") specimenReset();   // the capsules carried, a preservation under way (js/specimen.js)
    if (typeof equipReset === "function") equipReset();   // the hand of equip cards and the player's slots (the collection of unlocked cards stays: js/cards.js)
    if (typeof activeFireEruption !== "undefined") activeFireEruption = null;
    if (typeof fireBombs !== "undefined") { fireBombs = []; fireTiles = new Map(); }
    if (typeof hazardsReset === "function") hazardsReset();   // the hazard containers' fuses, comebacks, acid pools and blasts (js/hazards.js)
    if (typeof nestWaysReset === "function") nestWaysReset();   // the Nest's cracked wall and resin seal whole again (a save puts back what was opened: js/nestways.js)
    if (typeof chestsReset === "function") chestsReset();   // every chest shut and full (a save keeps the opened ones: js/chests.js)
    frame = 0; shake = 0; shardCount = STARTING_SHARDS; unlockedElements = new Set(elementsFound()); lifetimeKills = 0;
    // (after the clock is back at 0: these count from it)
    if (typeof serumReset === "function") serumReset();   // the serum's pools and the Mutator's laboratory (js/serum.js)
    if (typeof technoReset === "function") technoReset();   // the Player cards' bolts (js/technomancer.js)
    if (typeof techReset === "function") techReset();   // the technicians' shields and an aim under way (js/techabilities.js)
    playerUltimate = 0; armySurgeTimer = 0; _lastUltInt = -1; _lastUltState = "";
    siphonEnabled = true; siphonWisps = []; _lastSiphonOn = null; _siphonInRange = 0;
    crystal = { x: 0, y: 2, health: 300, maxHealth: 300, radius: 0.8 };
    player = { x: 2, y: 1, visualX: 2, visualY: 1, targetX: 2, targetY: 1, rotY: Math.PI * 0.75, baseRot: Math.PI * 0.75, angryTimer: 0, selectedElement: "fire", siphonHold: 0, attackCooldown: 0, invuln: 0 };
    gameState = { running: true };
    alertActive = false; alertTimer = 0; alertType = null; alertSource = null;
    cloneMenuOpen = false; crystalMenuOpen = false; infoPanelOpen = false; infoPanelTarget = null; infoPanelPage = null; infoPanelSubject = null;
    commandMode = false; commandPendingTap = false; commandTarget = null; selectedRadialAction = null; commandEnemyTarget = null; commandFollowerTarget = null; commandBodyTarget = null; if (typeof commandTechTarget !== "undefined") commandTechTarget = null;
    playerAttackMode = false; if (typeof gunStow === "function") gunStow();
    isPressing = false; longHoldFired = false; touchMoved = false;
    health = PLAYER_HITS; playerAmmo = PLAYER_AMMO_START; if (typeof playerCombatReset === "function") playerCombatReset();   // (the guard down: js/playercombat.js)
    if (typeof battleViewReset === "function") battleViewReset();   // (the battle view out: js/battleview.js)
    if (typeof document !== "undefined") { const ov = document.getElementById("overlay"); if (ov && ov.classList) ov.classList.remove("active"); }
}
function facilityPlayStart() {
    if (facilityPlay) return true;
    _fpNoStorage();                                  // only the facility's own save is written
    facilityPlay = true;
    const F = facilityBuild({ snap: true, margin: FP_BODY });
    const P = facilityBuild({ snap: true, margin: FP_PLAN });   // the planning copy: the same map, a wider margin
    _fp = { F, P, cells: null, cellsP: null, edges: new Map(), paths: new Map(), gfxSaved: typeof facilityGfxSaved === "function" ? facilityGfxSaved() : null };
    if (_fp.gfxSaved === "low") gfxLow = true; else if (_fp.gfxSaved === "high") gfxLow = false;   // (a slow device was found slow before, or the player chose: js/propsprites.js)
    facilityResetState();                            // a fresh game's state
    unlockedElements = new Set(elementsFound());   // (BLOOM is never found: js/config.js) ASKED: "make the crystal have access to all the colors from the beginning": all six are online from the first frame
    squadMode = "all";   // the battle tool's orders (RETREAT, HOLD, COME, and the enemy card's ATTACK) go to EVERYONE until the player narrows them (WHO, or selected roster cards); there is no element to "start" with here, and the old default was whichever element came first
    _fp.cells = _fpBuildWorld(F);
    _fp.cellsP = new Map(); for (const [k, c] of _fp.cells) if (facilityWalkable(c[0], c[1], P)) _fp.cellsP.set(k, c);
    // the crystal in its chamber, the player beside it, a small squad
    const ob = (F.byId.get("crystal_chamber") || F.rooms.find(r => (r.objects || []).some(o => o.id === "crystal"))).objects.find(o => o.id === "crystal");   /* (THE HEXAGON GROUND FLOOR is one room, with no chamber of its own: the room that holds the Crystal) */
    _fp.hangout = new Map(); for (const r of F.rooms) if (r.raw && r.raw.hangout) _fp.hangout.set(r.id, r.raw.hangout.map(q => [q[0] / facilityScale() + 0.5, q[1] / facilityScale() + 0.5]));   /* (where the followers keep to on a floor that is one room: js/party.js partyRoomCells) */
    const cx = Math.round(ob.at[0]), cy = Math.round(ob.at[1]);
    crystal.x = cx; crystal.y = cy;
    player.x = player.targetX = player.visualX = cx + 2; player.y = player.targetY = player.visualY = cy + 1; player.fpPath = null;
    const away = typeof attractOn === "function" && attractOn();   // the website's background (js/attract.js): no saved game, no squad, no tutorial, no creatures
    const lab = !away && typeof fluxLabOn === "function" && fluxLabOn();   // the Flux test room (?fluxlab, js/fluxlab.js): no saved game, no tutorial, the start in the room (the background keeps its own rules)
    const chamber = !away && !lab && typeof testChamberOn === "function" && testChamberOn();   // the test chamber (?testchamber, js/testchamber.js): no saved game, no tutorial, the start in the room, the squad its panel makes
    const saved = typeof facilitySaveLoad === "function" ? facilitySaveLoad() : null;   // a game left earlier (js/facilitysave.js): its followers come back, else the three to start
    const ctut = !away && !lab && !chamber && typeof circuitTutorialWanted === "function" && circuitTutorialWanted(saved);   // THE CIRCUIT'S TUTORIAL (js/circuittutorial.js): a new game on the hexagon floor starts with no one; the first follower picks you
    if (saved && saved.followers && saved.followers.length && typeof spawnFollowerFromSave === "function") saved.followers.forEach(e => spawnFollowerFromSave(e));
    else if (lab && typeof fluxLabSquad === "function") fluxLabSquad();   // (the test room's squad: a flux technician)
    else if (chamber && typeof testChamberSquad === "function") testChamberSquad();   // (the test chamber's squad: what its panel last asked for, at first a new game's three)
    else if (!away && !ctut) for (const el of ["electric", "core", "fire"]) { if (typeof spawnFollowerAtCrystal === "function") spawnFollowerAtCrystal(el); }
    for (const f of followers) { f.x = cx + 1 + Math.random(); f.y = cy + 2 + Math.random(); f.returningToCrystal = false; }
    _fpPlaceStatics(F);
    if (typeof facilityPortalsStart === "function") facilityPortalsStart(F);   // the doorways into the interiors (js/facilityportals.js)
    if (typeof facilityTutorialStart === "function") facilityTutorialStart(F, !!(saved && saved.followers && saved.followers.length));   // the tutorial opens in a blackout (js/facilitytutorial.js); a saved game's followers are left as they were
    if (away) facilityBlackoutSet(false);
    else if (typeof facilityTutorialClass === "function") facilityTutorialClass();   // an empty pack, and the class picker (js/classes.js, js/inventory.js)
    if (typeof sewerDungeonStart === "function") sewerDungeonStart(F);   // THE UNDERGROUND's water as it is found (below), before a saved game's is put back
    if (saved && typeof facilitySaveApply === "function") { try { facilitySaveApply(saved); } catch (e) { console.error("the saved game could not be put back", e); } }   // (the pack, class, cases, relays, tutorial and place it was left in)
    if (chamber && typeof testChamberStart === "function") testChamberStart(F);   // the test chamber: the tutorial over, the player and the squad in the room, every energy card in stock (js/testchamber.js)
    if (lab && typeof fluxLabStart === "function") fluxLabStart(F);   // the test room: the tutorial over, the player and the squad in the room, its creatures (js/fluxlab.js)
    if (typeof hexFloorStart === "function") hexFloorStart(F);
    if (typeof circuitPlace === "function") circuitPlace(F);   // THE CIRCUIT's robots on the hexagon floor (js/circuit.js; nothing without ?hexfloor)   // the hexagon ground floor while it is built (?hexfloor): you start in its Main Hallway (hexFloorStart, below)
    if (ctut && typeof circuitTutorialStart === "function") circuitTutorialStart(F, saved);   // THE CIRCUIT'S TUTORIAL: you by the Crystal in its hall, its opening (or the beat a game was saved at)
    if (away) attractStart(F);                       // the background: the camera, and the searchers that come now and again (js/attract.js)
    else facilitySpawnInitial();                     // the arena's creatures (js/facilityspawn.js)
    if (chamber && typeof showcaseStart === "function") showcaseStart(F);   // the catalog's stage (?testchamber&showcase, js/showcase.js): nothing of the facility's in the way
    document.body.classList && document.body.classList.add("facility-play");
    if (typeof facilityPropsPreload === "function") facilityPropsPreload();   // the 3D prop sheets start loading now (js/propsprites.js)
    _fp.saveReady = !away && !lab && !chamber;       // from here the game is saved as it goes (the background, the test room and the test chamber keep nothing)
    if (!away && !lab && !chamber && !saved && typeof cardsKeepApply === "function") cardsKeepApply();   // a fresh game in the new game: the cards and decks you kept (js/decks.js; the 2D game, nothing)
    if (!away && !lab && !chamber && !saved && !ctut && typeof equipRunStart === "function") equipRunStart();   // a fresh run: the cards screen opens to choose the hand, when the collection has a card in it (js/cards.js)
    return true;
}
// is this a spot a unit can stand on (js/facilitysave.js puts the player back where they were left)
function facilityStandOk(x, y) { return !!(_fp && _fp.F) && facilityWalkable(Math.round(x), Math.round(y), _fp.F); }
// a walkable tile of the player's own room, between r0 and r1 tiles from (x, y) (a spot to put something where the player can see it); null if there is none
function facilitySpotNear(x, y, r0, r1) {
    const here = facilityRoomAt(x, y, _fp.F); let best = null, bd = 1e9;
    for (const [k, c] of _fp.cellsP) { const d = Math.hypot(c[0] - x, c[1] - y); if (d < r0 || d > r1) continue; const rm = facilityRoomAt(c[0], c[1], _fp.F); if (here && (!rm || rm.id !== here.id)) continue; const sc = Math.abs(d - (r0 + r1) / 2) + Math.max(0, (x + y) - (c[0] + c[1])) * 0.6; if (sc < bd) { bd = sc; best = [c[0], c[1]]; } }
    return best;
}
// a walkable tile in a named room, `r0`..`r1` from (x, y) (the middle of that band by preference; the room's tile nearest it when none is in the band); null if the room has no floor
function facilitySpotIn(roomId, x, y, r0, r1) {
    let best = null, bs = 1e9, near = null, nd = 1e9;
    for (const [k, c] of _fp.cellsP) {
        const rm = facilityRoomAt(c[0], c[1], _fp.F); if (!rm || rm.id !== roomId) continue;
        const d = Math.hypot(c[0] - x, c[1] - y); if (d < nd) { nd = d; near = [c[0], c[1]]; }
        if (d < r0 || d > r1) continue; const sc = Math.abs(d - (r0 + r1) / 2); if (sc < bs) { bs = sc; best = [c[0], c[1]]; }
    }
    return best || near;
}
// a walkable tile within `range` of a box (a prop a unit wants to use), the one nearest the player; null if there is none
function facilityApproachTile(b, range) {
    let best = null, bd = 1e9;
    for (let x = Math.floor(b[0]) - 1; x <= Math.ceil(b[2]) + 1; x++) for (let y = Math.floor(b[1]) - 1; y <= Math.ceil(b[3]) + 1; y++) {
        if (!facilityWalkable(x, y, _fp.F) || (typeof facilityPortalAt === "function" && facilityPortalAt(x, y))) continue; const dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3]); if (Math.hypot(dx, dy) > range) continue;   // (never a doorway's floor: walking there takes you through)
        const d = Math.hypot(x - player.visualX, y - player.visualY); if (d < bd) { bd = d; best = [x, y]; }
    }
    return best;
}
// ── the static things to draw: wall pieces, prop cells, doors, fixtures ──
// the room whose light a wall piece takes: the room on its camera-facing side (the face you see), else its own room
// a door's header slab runs over the tunnel: towards the side that is walkable
function _fpDoorOut(o, F) {
    const dx = o.b[0] - o.a[0], dy = o.b[1] - o.a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
    const mx = (o.a[0] + o.b[0]) / 2, my = (o.a[1] + o.b[1]) / 2; return facilityWalkable(mx + nx * 0.6, my + ny * 0.6, F) && !facilityWalkable(mx - nx * 0.6, my - ny * 0.6, F) ? 1 : -1;
}
// a door in a THIN wall: both ends of its opening are on glass (the show room's west window), where the rooms touch with no band of wall between them: there is no tunnel for a thick top to run over, and the glass beside it has a rail and nothing more
function _fpDoorThin(o, F) {
    const glass = p => F.walls.some(w => w.window && _facSegPointDist(w.a, w.b, p[0], p[1]) < 0.05);
    return glass(o.a) && glass(o.b);
}
// which way a wall's thickness runs from this piece: +1 towards the camera (the room is behind the face the camera sees: a south or east wall), -1 away from it (a north or west wall)
function _fpWallOut(w, a, b, F) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
    const r = facilityRoomAt((a[0] + b[0]) / 2 - nx * 0.4, (a[1] + b[1]) / 2 - ny * 0.4, F); return r && r.id === w.room ? 1 : -1;
}
// a south or east wall piece whose band has another room's wall on the far side: its face is never seen (the neighbour's face stands in front of it), so only its slab is drawn
function _fpWallBand(w, a, b, F) {
    if (_fpWallOut(w, a, b, F) !== 1) return false;
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, r = facilityRoomAt(mx + nx * 1.5, my + ny * 1.5, F), q = facilityRoomAt(mx + nx * 0.5, my + ny * 0.5, F); return !!r && r.id !== w.room && !q;
}
// whether a wall's slab has an ink line along its far edge: only where that edge is the boundary of the whole top (a room beyond it, or open air beyond the band), never across another slab
function _fpWallInk(w, a, b, F) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
    const o = _fpWallOut(w, a, b, F), mx = (a[0] + b[0]) / 2 + nx * o * FP_WALL_T, my = (a[1] + b[1]) / 2 + ny * o * FP_WALL_T;
    return !!facilityRoomAt(mx + nx * o * 0.5, my + ny * o * 0.5, F) || !facilityRoomAt(mx + nx * o * 1.5, my + ny * o * 1.5, F);
}
function _fpWallLightRoom(w, a, b, F) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
    for (const t of [0.4, 0.9, 1.5, 2.2, 3.0]) { const r = facilityRoomAt((a[0] + b[0]) / 2 + nx * t, (a[1] + b[1]) / 2 + ny * t, F); if (r) return r.id; }   // (the room that shows its face; the pocket of void behind the arena's rock belongs to the arena)
    return w.room;
}
const FP_DRAWN_SOLIDS = new Set(["pump", "valve"]);   // furniture drawn in code, not from a sprite sheet: the sewer's machinery (js/facilitydecor.js; Milestone Four, build 2026-11-07b). A baked 3D sprite for them is open.
const FP_SELF_SOLIDS = new Set(["river", "pool", "gate", "boss_gate", "rubble", "cracked_wall", "resin_seal"]);   // (the Nest's cracked wall and resin seal, build 2026-11-12a: js/nestways.js)   // solids that are not furniture: they draw themselves (js/facilitysewers.js; a choke of rubble: js/techabilities.js techDrawRubbleOn), and have no sprite
// the cells a solid stands on: the tile centres inside its outline ("x,y"; a small round chamber is at least one cell)
function _fpSolidCells(s) {
    const box = s.bb, cells = new Set();
    for (let x = Math.floor(box[0]); x <= Math.ceil(box[2]); x++) for (let y = Math.floor(box[1]); y <= Math.ceil(box[3]); y++) {
        if (s.shape === "circle" ? Math.hypot(x - s.at[0], y - s.at[1]) < s.r : facilityPointInPoly(x, y, s.poly)) cells.add(x + "," + y);
    }
    if (s.shape === "circle" && !cells.size) cells.add(Math.round(s.at[0]) + "," + Math.round(s.at[1]));
    return cells;
}
// ONE PROP's draw pieces: one item for each cell it stands on (the faces each cell shows; js/facilitydecor.js and js/propsprites.js draw them). Built when the facility opens, and again for a prop the Flux technician moves (facilitySolidMove).
function _fpPropItems(s) {
    if (s.kind === "rubble") return [];   // (a choke of rubble is drawn by the rubble it is the solid of: js/techabilities.js techDrawRubbleOn; no prop piece, no sprite)
    if (FP_SELF_SOLIDS.has(s.kind)) return [];   // (the sewers' water and gates draw themselves: js/facilitysewers.js)
    const cells = _fpSolidCells(s), out = [];
    let whole = null; if (s.tilted) for (const k of cells) { const [x, y] = k.split(",").map(Number); if (!whole || x + y > whole[0] + whole[1]) whole = [x, y]; }   // (a prop lying at an angle: its flat drawing, before its sprite has arrived, is drawn whole from the cell drawn last; its sprite is drawn a tile's column at a time, like any other)
    for (const k of cells) {
        const [x, y] = k.split(",").map(Number);
        // sides are drawn only where no neighbour hides them: the faces toward +y (lower left) and +x (lower right)
        const it = { type: "fp", fp: "prop", room: s.room, base: facilityLiftPx(x, y), x, y, kind: s.kind || (s.shape === "circle" ? "tank" : "bench"), cargo: s.cargo, id: s.id, sy: !cells.has(x + "," + (y + 1)), sx: !cells.has((x + 1) + "," + y), top: !cells.has(x + "," + (y - 1)), lf: !cells.has((x - 1) + "," + y), seed: _fpHash(x, y) };
        if (whole) { if (x === whole[0] && y === whole[1]) it.poly = s.poly; else it.skip = true; }
        out.push(it);
    }
    return out;
}
function _fpPlaceStatics(F) {
    const items = [], seg = 0.5;
    for (const w of F.walls) {
        const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], len = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(len / seg));
        for (let i = 0; i < n; i++) {
            const a = [w.a[0] + dx * i / n, w.a[1] + dy * i / n], b = [w.a[0] + dx * (i + 1) / n, w.a[1] + dy * (i + 1) / n];
            items.push({ type: "fp", fp: "wall", x: (a[0] + b[0]) / 2, y: (a[1] + b[1] + 0) / 2, a, b, kind: w.window ? (w.divider ? "divider" : "glass") : w.kind, win: w.window || null, low: !!w.low, room: w.room, lroom: _fpWallLightRoom(w, a, b, F), out: _fpWallOut(w, a, b, F), nbBand: _fpWallBand(w, a, b, F), inkBack: _fpWallInk(w, a, b, F), i, n, along: Math.round((Math.hypot(a[0], a[1])) * 2), base: facilityRoomHeight(w.room, F) * FP_ELEV_PX });
        }
    }
    // a wall between two floors of different heights stands from its own floor up past the HIGHER floor, so a step down is a retaining wall and not a gap
    const at = new Map(); for (const it of items) { if (it.fp !== "wall") continue; const k = Math.round(it.x * 4) + "," + Math.round(it.y * 4); if (!at.has(k)) at.set(k, []); at.get(k).push(it); }
    for (const list of at.values()) for (const it of list) { let top = it.base; for (const o of list) if (o !== it && o.room !== it.room && o.base > top) top = o.base; it.base2 = top; }
    for (const o of F.openings) { if (o.cave || o.open || F.connections.some(c => c.opening === o.id && c.ramp)) continue;   // a stairway has no door: the steps run through the gap (the arena door, the deck door, the stair mouth); nor a mouth in the rock (`cave`: the Nest's tunnels)
        const mx = (o.a[0] + o.b[0]) / 2, my = (o.a[1] + o.b[1]) / 2, st = { open: 0 }, base = facilityLiftPx(mx, my), lroom = _fpWallLightRoom({ room: (o.rooms || [])[0] }, o.a, o.b, F), thin = _fpDoorThin(o, F);   // (lroom: the room whose face the wall round the door shows, which the door's header takes its light from; thin: a door in glass)
        for (const [part, d] of [["a", o.a[0] + o.a[1]], ["b", o.b[0] + o.b[1]], ["m", Math.max(o.a[0] + o.a[1], o.b[0] + o.b[1]) + 0.88]]) items.push({ type: "fp", fp: "door", part, st, out: _fpDoorOut(o, F), lroom, thin, id: o.id, depth: d + 0.02, x: mx, y: my, a: o.a, b: o.b, door: o.door, rooms: o.rooms, base }); }
    for (const s of F.solids) for (const it of _fpPropItems(s)) items.push(it);
    if (typeof _psRimItems === "function") { for (const it of _psRimItems(F, items)) items.push(it); for (const it of _psBridgeItems(F)) items.push(it); }   // the 3D tanks' rim cells and the catwalk bridges (js/propsprites.js)
    for (const r of F.ramps) {   // a staircase: one prism per tread tile, from the lower floor up to the tread (the risers the camera sees)
        const z = r.zone; if (!z || !z.steps) continue; const lo = Math.min(z.hA, z.hB), ax = z.axis === "x" ? -Math.sign((z.hB - z.hA) / ((z.c1 - z.c0) || 1)) : 0;   // (ax: the way down along x, -1 west: the Experiment Lab's staircase, build 2026-11-13a; 0 for one down along y)
        for (let x = Math.ceil(z.x0 - 0.5); x <= z.x1 - 0.5; x++) for (let y = Math.ceil(z.y0 - 0.5); y <= z.y1 - 0.5; y++) {
            const h = facilityHeightAt(x, y, F); if (h - lo < 0.02) continue;
            items.push({ type: "fp", fp: "stair", room: (facilityRoomAt(x, y, F) || {}).id, x, y, base: lo * FP_ELEV_PX, h: (h - lo) * FP_ELEV_PX, sx: true, sy: true, ax });
        }
    }
    for (const f of F.fixtures) items.push({ type: "fp", fp: "fixture", room: f.room, base: facilityRoomHeight(f.room, F) * FP_ELEV_PX, x: (f.a[0] + f.b[0]) / 2, y: (f.a[1] + f.b[1]) / 2, a: f.a, b: f.b, kind: f.type });
    // STAIRWELLS: a portal's stairs standing in a floor (not in an alcove): down into it (the main hallway's, to the Cold Storage) or up out of it (the Cold Storage's): drawn after the floor under them (js/facilitydecor.js)
    for (const d of (F.decor || [])) if (d.kind === "stairwell" && d.rect) items.push({ type: "fp", fp: "stairwell", room: d.room, base: facilityRoomHeight(d.room, F) * FP_ELEV_PX, x: (d.rect[0] + d.rect[2]) / 2, y: (d.rect[1] + d.rect[3]) / 2, rect: d.rect, dir: d.dir || "n", up: !!d.up, colour: d.colour, depth: d.rect[2] + d.rect[3] + 0.02, seed: _fpHash(Math.round(d.rect[0] * 2), Math.round(d.rect[1] * 2)) });
    if (typeof facilitySewerItems === "function") for (const it of facilitySewerItems(F)) items.push(it);   // THE SEWERS' water, bridge rails, broken bridge, gates, and the arena's overflow grates (js/facilitysewers.js)
    for (const it of _fpWallPlace(F)) items.push(it);   // wall decor (js/facilitydecor.js)
    for (const it of _fpStylePillars(F)) items.push(it);   // the corner posts of a styled room (js/facilitystyle.js)
    for (const it of _fpStyleRigs(F)) items.push(it);      // the crystal's pad and its tank (js/facilitystyle.js)
    _fp.floorOps = _fpFloorBuild(F);                     // the floors' coverings and decals, cut into tiles
    for (const d of (F.decor || [])) if (d.kind === "bridge_deck" && d.rect) for (const k of facilityRectCells(d.rect)) { const t = worldTileMap.get(k); if (t) t.deck = true; }   // (a bridge's grating: the game's tile under it is not drawn, so the water shows through: js/game.js)
    for (const it of _fpFillItems()) items.push(it);     // floor that runs in under the walls (no black where a wall meets the floor)
    _fpSkirts(items);                                    // a wall above a lower floor reaches down to it
    _fpSlabShare(items);                                 // a wall's top over a band another room's wall roofs takes that roof's light
    _fp.items = items; _fpRockSides(items); _fpScaffoldMarks(items);   // which rock walls are formations the arena is in front of, and which are behind; which walls are scaffolding
    _fp.items = items;
}
function facilityDrawItems(drawList) {
    if (!_fp || !_fp.items) return;
    _fpCam = facilityLiftPx(player.visualX, player.visualY);   // the camera rides the player's floor (input and targeting read it: it is kept in a step with no picture)
    if (typeof facilityDoorsTick === "function") facilityDoorsTick();   // the doors ease towards open or shut, once a STEP (js/facilitystyle.js)
    if (typeof _fpLightUpdate === "function") _fpLightUpdate(_fp.F);   // the rooms' light levels and the pools at open doors
    if (typeof facilityTutorialTick === "function") facilityTutorialTick();
    if (typeof _simGhost !== "undefined" && _simGhost) return;   // a step with no picture draws nothing: no item is added to the draw list (see render(), js/game.js)
    const v3 = typeof view3dShowing === "function" && view3dShowing();   // THE 3D VIEW (js/view3d.js) draws the walls, doors, props and the rest of what it builds: only what it does not (a pickup, a station's ring, a spot) is added, in the rooms it has built
    for (const it of _fp.items) if ((visibleForDraw(it.x, it.y) || (it.span && _fpSpanVisible(it))) && (it.fp !== "wall" || _fpWallOnScreen(it)) && (!v3 || view3dKeeps(it))) drawList.push(it);   // (span: a long item, the sewers' water, on screen anywhere along it)
    if (_fp.crystalDepth !== undefined) for (const o of drawList) if (o.type === "crystal") o.depth = _fp.crystalDepth;   // the crystal is drawn inside its tank: after the pad with the tank's far side, before the tank's near side
    if (typeof battleViewDecals === "function") battleViewDecals(drawList);   // the battle view: what is written on the floor (js/battleview.js)
}

// ── height: the floors rise and fall (drawing only: movement is flat) ──
// The arena is sunk a little below the hallway, the observation deck and the catwalks stand above it, and a short flight of steps joins each at its door. Every drawn thing is lifted by the
// height of the floor under it relative to the camera, which follows the player's floor, so the player stays at the centre of the screen as the ground goes up and down.
let _fpCam = 0, _fpBase = 0;
function facilityLiftPx(x, y) { return _fp ? facilityHeightAt(x, y, _fp.F) * FP_ELEV_PX : 0; }
function facilityLiftRel(x, y) { return facilityLiftPx(x, y) - _fpCam; }
// What to add to a screen y so a tap lands on the tile DRAWN there (the tile's own lift moves it up the screen): found by trying the tile under the tap and correcting.
function facilityPickLift(ex, ey) {
    let lift = 0; for (let i = 0; i < 4; i++) { const dx = ex - canvas.width / 2, dy = ey + lift - canvas.height / 2 - TILE_H, bk = isoBack(dx / TILE_W, dy / TILE_H), gx = Math.round(bk[0] + player.visualX), gy = Math.round(bk[1] + player.visualY); lift = facilityLiftRel(gx, gy); }
    return lift;
}

// ── drawing ──
// A point at height z above the current item's floor (_fpBase, in px of height), on screen.
function _fpP(x, y, z) { const lo = typeof view3dToScreen === "function" && ISO_CAM !== null && ISO_CAM.on() ? view3dToScreen(x, y, (z || 0) + _fpBase) : null; if (lo) return lo;   // (THE LOW CAMERA: the point at its own height, through its projection: js/view3d.js)
    return [isoSX(x, y) + canvas.width / 2, isoSY(x, y) + canvas.height / 2 + TILE_H - (z || 0) - (_fpBase - _fpCam)]; }
function _fpQuad(pts, fill, stroke, lw) {
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.lineWidth = lw || 1; ctx.strokeStyle = stroke; ctx.stroke(); }
}
const FP_WALL = { wall: ["#26324f", "#1a2340", "#8fa6d8"], outer_wall: ["#26324f", "#1a2340", "#8fa6d8"], outer_wall_provisional: ["#26324f", "#1a2340", "#8fa6d8"], rock: ["#4a3a30", "#2e241e", "#9a7a62"], railing_wall: ["#3a4258", "#262d40", "#ffd34d"], deck_wall: ["#3a3f52", "#262a3a", "#8fa6d8"] };
function drawFacilityItem(it) {
    if (it.fp === "bvdecal") { it.draw(); return; }   // written on the floor in the battle view (js/battleview.js)
    if (it.fp === "prop" && typeof battleFadeProp === "function" && battleFadeProp(it)) return;   // an object in front of someone in the fight, in the battle view: a ghost (js/battleview.js)
    if (it.fp !== "prop" && typeof battleFadeWall === "function" && battleFadeWall(it)) return;   // a wall piece in front of someone in the fight, in the battle view: faint (js/battleview.js)
    if (typeof battleViewDrawing === "function") battleViewDrawing(it);   // (its picture's place noted as it is drawn: js/propsprites.js _psBlit)
    _fpBase = it.base || 0;
    const lv = (typeof _fpItemLight === "function" && _fp.light) ? _fpItemLight(it) : 1, real = ctx;
    if (lv < 0.12 && (it.fp === "wdecor" || it.fp === "fixture")) return;   // (posters and signs in a dark room are all but invisible: not drawn)
    if (lv < 0.98 && typeof CanvasRenderingContext2D !== "undefined" && real instanceof CanvasRenderingContext2D) ctx = _fpDimCtx(real, 1 - _fpDarkAmt() * (1 - lv));   // (not on the null context of a simulation-only step): an unlit room's things are drawn through the dimmed pen (js/facilitystyle.js)
    ctx.save();
    try {
        if (it.fp === "wall") _fpDrawWall(it); else if (it.fp === "rockbend") { if (!(typeof _fpRockBendStamp === "function" && _fpRockBendStamp(it))) _fpDrawRockBend(it); } else if (it.fp === "door") _fpDrawDoor(it); else if (it.fp === "prop") _fpDrawProp(it); else if (it.fp === "fixture") _fpDrawFixture(it); else if (it.fp === "wdecor") _fpDrawWDecor(it); else if (it.fp === "fill") _fpDrawFill(it); else if (it.fp === "pickup") _fpDrawPickup(it); else if (it.fp === "station") _fpDrawStation(it); else if (it.fp === "pillar") _fpStylePillar(it); else if (it.fp === "rigpad") _fpStyleRigPad(it); else if (it.fp === "tank") _fpStyleTankFront(it); else if (it.fp === "stair") _fpStyleStair(it); else if (it.fp === "stairwell") _fpDrawStairwell(it); else if (it.fp === "sewer") facilitySewerDraw(it); else if (it.fp === "sidequest") sqDraw(it);
    } finally { ctx.restore(); ctx = real; }
}
// A WALL'S TOP OVER ANOTHER ROOM'S BAND: a wall across a band that a wall of another room already roofs (the sides of the Stair Room's doorway to Teleport Room 2, a short wall each across the band between the
// two rooms) draws its slab in that roof's light, so a lit room's slab is not a pale square on a dark roof (the owner's screenshots of the hallway and the Stair Room, 2026-11-09). `slabFrom`: where that
// wall takes its light from, its room and its middle (js/facilitystyle.js _fpStyleWall; a copy, not the wall itself).
function _fpSlabShare(items) {
    const frame = it => { const dx = it.b[0] - it.a[0], dy = it.b[1] - it.a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; } const o = it.out || -1; return { ux: dx / L, uy: dy / L, L, mx: nx * o, my: ny * o }; };
    const bands = items.filter(it => it.fp === "wall" && it.nbBand && it.kind !== "glass" && it.kind !== "rock").map(o => ({ o, f: frame(o) }));
    const inSlab = (b, x, y) => { const px = x - b.o.a[0], py = y - b.o.a[1], t = px * b.f.ux + py * b.f.uy, s = px * b.f.mx + py * b.f.my; return t >= -0.001 && t <= b.f.L + 0.001 && s > 0.02 && s < FP_WALL_T - 0.02; };   // (along it, its ends too: a point at the joint of two pieces is in both)
    for (const it of items) {
        if (it.fp !== "wall" || it.nbBand || it.kind === "glass" || it.kind === "rock") continue;
        const f = frame(it), cx = it.x + f.mx * FP_WALL_T * 0.5, cy = it.y + f.my * FP_WALL_T * 0.5;   // (the middle of its slab)
        for (const b of bands) if (Math.abs(b.o.x - cx) < 1.5 && Math.abs(b.o.y - cy) < 1.5 && (b.o.lroom || b.o.room) !== (it.lroom || it.room) && inSlab(b, cx, cy)) { it.slabFrom = { room: b.o.lroom || b.o.room, x: b.o.x, y: b.o.y }; break; }
    }
}
// A wall whose camera-facing side looks onto a LOWER floor (the pocket of floor behind the arena's rock, a fill cell) reaches down to it, so no gap shows under it.
function _fpSkirts(items) {
    for (const it of items) {
        if (it.fp !== "wall" || it.kind === "glass") continue;
        const dx = it.b[0] - it.a[0], dy = it.b[1] - it.a[1], L = Math.hypot(dx, dy) || 1; let nx = dy / L, ny = -dx / L; if (nx + ny < -1e-9 || (Math.abs(nx + ny) < 1e-9 && nx < 0)) { nx = -nx; ny = -ny; }
        const f = _fp.fills.get(Math.round(it.x + nx * 0.7) + "," + Math.round(it.y + ny * 0.7)); if (f && f.base < (it.base || 0) - 1) it.drop = (it.base || 0) - f.base;
        // a wall standing at a flight of steps (the tunnel's sides) reaches down to the sloping floor beside it, so it never hangs in the air above the steps
        const lo = Math.min(facilityHeightAt(it.a[0], it.a[1], _fp.F), facilityHeightAt(it.b[0], it.b[1], _fp.F), facilityHeightAt(it.x, it.y, _fp.F)) * FP_ELEV_PX; if ((it.base || 0) - lo > 2) it.drop = Math.max(it.drop || 0, (it.base || 0) - lo);
    }
}
function _fpDrawWall(it) {
    const glass = it.kind === "glass", c = FP_WALL[it.kind] || FP_WALL.wall, H = FP_WALL_H + Math.max(0, (it.base2 || it.base || 0) - (it.base || 0));
    // a wall is always drawn at its full height, whatever the player is doing: it never fades, shrinks or reacts when the player comes close (in a fight the battle view draws a piece faint while it stands in front of someone in the fight: js/battleview.js battleFadeWall)
    if (it.kind === "rock") { if (typeof caveWallDraw === "function" && caveWallDraw(it)) return; if (typeof _fpRockStamp === "function" && _fpRockStamp(it, H)) return; return _fpDrawRock(it, H); }   // rock formations: the modelled rock (js/cavewalls.js; on the preview, ?walls=3d, until approved), else drawn (js/facilitydecor.js), from its picture painted once (_fpRockStamp, build 2026-11-12c)
    if (it.kind === "spill" && typeof _fpDrawSpillLip === "function") return _fpDrawSpillLip(it);   // a low lip the water spills over (the Sewers' Nest: js/facilitysewers.js)
    if (it.kind === "open") return;                            // an edge with no wall drawn (solid still): the warehouse's floor's edge onto Teleport Room 2's deck (js/facilitygrow.js; build 2026-11-09uu)
    if (it.kind === "divider" && it.out === 1) return;         // a DIVIDER is thin: the two rooms' pieces lie on one line, and the face the camera sees is the room's in front (THE LOUNGE's south side: the hallway's)
    if (it.kind === "deck_rail") return _fpDrawRail(it);       // a raised floor's open edge with a rail: Teleport Room 2's deck over the warehouse (as the catwalks' edge: js/facilitydecor.js)
    if (it.scaffold) return _fpDrawRail(it);                   // the catwalks: an open deck with a rail, not a room (js/facilitydecor.js)
    if (it.support) return _fpDrawSupport(it, _fpSupportExt(it));  // the arena's frame under the deck: open steel, you see through it
    const Hd = H;   // walls never react to the player
    if (!glass && facilityStyleRoom(it.room)) return _fpStyleWall(it, Hd);   // (the crystal laboratory style)
    if (/^deck_window_arena/.test(it.win || "") && it.room === "arena") return _fpDrawDeckCliff(it);   // the deck stands on a thick rock cliff (js/facilitydecor.js)
    if (glass && facilityStyleRoom(it.room)) return _fpStyleGlass(it, H);
    if (it.kind === "divider") { const a0 = _fpP(it.a[0], it.a[1], 0), b0 = _fpP(it.b[0], it.b[1], 0), a1 = _fpP(it.a[0], it.a[1], Hd), b1 = _fpP(it.b[0], it.b[1], Hd); _fpQuad([a0, b0, b1, a1], c[0], "rgba(5,7,15,0.6)", 1); return; }   // a thin solid wall outside the style (THE LOUNGE's divider is styled: _fpStyleWall draws it with no thick top)
    const a0 = _fpP(it.a[0], it.a[1], 0), b0 = _fpP(it.b[0], it.b[1], 0), a1 = _fpP(it.a[0], it.a[1], Hd), b1 = _fpP(it.b[0], it.b[1], Hd);
    if (glass) {
        // a window: a solid sill below, glass above with a faint reflection, a top rail, and a mullion post every two tiles
        const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], sa = _fpP(it.a[0], it.a[1], 14), sb = _fpP(it.b[0], it.b[1], 14), ta = _fpP(it.a[0], it.a[1], H - 7), tb = _fpP(it.b[0], it.b[1], H - 7);
        _fpQuad([a0, b0, sb, sa], "#2c3a52", "rgba(5,7,15,0.6)", 1);                                           // the sill
        _fpQuad([sa, sb, tb, ta], "rgba(120,220,255,0.20)", null);                                              // the glass
        ctx.fillStyle = "rgba(255,255,255,0.10)"; const q1 = lerp(sa, sb, 0.25), q2 = lerp(sa, sb, 0.5), r1 = lerp(ta, tb, 0.25), r2 = lerp(ta, tb, 0.5); ctx.beginPath(); ctx.moveTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.lineTo(r2[0], r2[1]); ctx.lineTo(r1[0], r1[1]); ctx.closePath(); ctx.fill();   // a reflection streak
        ctx.strokeStyle = "rgba(143,227,255,0.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sa[0], sa[1]); ctx.lineTo(sb[0], sb[1]); ctx.moveTo(ta[0], ta[1]); ctx.lineTo(tb[0], tb[1]); ctx.stroke();
        _fpQuad([ta, tb, b1, a1], "#2c3a52", "rgba(5,7,15,0.6)", 1);                                           // the top rail
        if (it.i === 0 && Math.round(it.along) % 2 === 0 || it.i % 4 === 0) { ctx.strokeStyle = "#c9d6f0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke(); }   // a mullion post
        return;
    }
    const g = ctx.createLinearGradient(0, a1[1], 0, a0[1]); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
    if (it.drop > 0) _fpQuad([_fpP(it.a[0], it.a[1], -it.drop), _fpP(it.b[0], it.b[1], -it.drop), b0, a0], c[1], "rgba(5,7,15,0.6)", 1);   // the skirt: down to the lower floor beside it
    _fpQuad([a0, b0, b1, a1], g, "rgba(5,7,15,0.6)", 1);
    ctx.strokeStyle = c[2]; ctx.globalAlpha = 0.85; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke();
}
function _fpDrawDoor(it) {
    if (it.rooms && it.rooms.some(facilityStyleRoom)) return _fpStyleDoor(it);   // (the crystal laboratory style: js/facilitystyle.js)
    // two posts and a lintel round the gap, with a sliding panel drawn open (it never blocks: a sliding door is always open for the squad)
    const H = FP_WALL_H, a0 = _fpP(it.a[0], it.a[1], 0), b0 = _fpP(it.b[0], it.b[1], 0), a1 = _fpP(it.a[0], it.a[1], H), b1 = _fpP(it.b[0], it.b[1], H);
    const near = Math.hypot(it.x - player.visualX, it.y - player.visualY) < 3.4, glow = it.door ? "#19e6c1" : "#ffe733";
    for (const [p0, p1] of [[a0, a1], [b0, b1]]) { ctx.strokeStyle = "#c9d6f0"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
    ctx.strokeStyle = glow; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke();
    if (it.door) {   // the panel, slid back to one side
        const k = near ? 0.18 : 0.5, pa = [a1[0] + (b1[0] - a1[0]) * (1 - k), a1[1] + (b1[1] - a1[1]) * (1 - k)], pb = b1, pa0 = [a0[0] + (b0[0] - a0[0]) * (1 - k), a0[1] + (b0[1] - a0[1]) * (1 - k)];
        _fpQuad([pa, pb, b0, pa0], "rgba(25,230,193,0.18)", glow, 1.5);
    }
}
function _fpHash(x, y) { return ((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663)) >>> 0); }
// One tile-sized prism: a top and the two sides the camera can see (only where no neighbouring cell of the same prop hides them).
function _fpPrism(it, h, top, sideY, sideX, rim) {
    const x = it.x, y = it.y, c = [_fpP(x - 0.5, y - 0.5, h), _fpP(x + 0.5, y - 0.5, h), _fpP(x + 0.5, y + 0.5, h), _fpP(x - 0.5, y + 0.5, h)], b = [_fpP(x - 0.5, y - 0.5, 0), _fpP(x + 0.5, y - 0.5, 0), _fpP(x + 0.5, y + 0.5, 0), _fpP(x - 0.5, y + 0.5, 0)];
    if (it.sy) _fpQuad([c[3], c[2], b[2], b[3]], sideY, "rgba(5,7,15,0.55)", 1);
    if (it.sx) _fpQuad([c[2], c[1], b[1], b[2]], sideX, "rgba(5,7,15,0.55)", 1);
    _fpQuad(c, top, rim || "rgba(255,255,255,0.22)", 1);
    return { c, b };
}
// A flat rectangle standing on the +y face of a prism (the side that faces the lower left): u 0..1 across, z0..z1 up. Used for screens, glass fronts, LED strips.
function _fpFaceY(it, u0, u1, z0, z1, fill, stroke) { const y = it.y + 0.5, x0 = it.x - 0.5 + u0, x1 = it.x - 0.5 + u1; _fpQuad([_fpP(x0, y, z0), _fpP(x1, y, z0), _fpP(x1, y, z1), _fpP(x0, y, z1)], fill, stroke, 1); }
function _fpFaceX(it, u0, u1, z0, z1, fill, stroke) { const x = it.x + 0.5, y0 = it.y - 0.5 + u0, y1 = it.y - 0.5 + u1; _fpQuad([_fpP(x, y0, z0), _fpP(x, y1, z0), _fpP(x, y1, z1), _fpP(x, y0, z1)], fill, stroke, 1); }
const FP_AMBER = "#ffb347";
function _fpDrawProp(it) {
    const kind = it.kind, seed = it.seed || 0, f = typeof frame !== "undefined" ? frame : 0;
    if ((kind === "hazard_explosive" || kind === "hazard_corrosive") && typeof hazardDrawProp === "function" && hazardDrawProp(it)) return;
    if (kind === "boulder" && typeof nestBoulderDraw === "function" && nestBoulderDraw(it)) return;   // the Nest's boulder (js/nestways.js)   // a hazard container: its sprite and its glow, or nothing while it is away (js/hazards.js)
    if (typeof facilitySpriteDraw === "function") { if (facilitySpriteDraw(it, typeof battleDrawsWhole === "function" && battleDrawsWhole(it))) return; if (it.spriteOnly || kind === "bridge") return; }   // every prop in 3D (js/propsprites.js); a rim cell or a bridge piece is nothing without its sprite
    if (_fpDecorProp(it)) return;   // the dressing's furniture (js/facilitydecor.js)
    if (kind === "computer_desk") {
        _fpPrism(it, 30, "#8f7f5e", "#5a4a32", "#46391f");
        if (it.sy) {   // a keyboard on every cell, and a monitor on every third: a dark screen with an amber glow, facing the aisle
            const k = _fpP(it.x, it.y + 0.2, 31); ctx.fillStyle = "#cdbf9a"; ctx.fillRect(k[0] - 9, k[1] - 2, 18, 4);
            if (seed % 3 === 0) {
                _fpFaceY(it, 0.1, 0.9, 34, 62, "#0b1016", "#c9bfa0"); _fpFaceY(it, 0.18, 0.82, 38, 58, "rgba(255,179,71," + (0.55 + 0.2 * Math.sin(f * 0.04 + seed)) + ")", null);
                const t = _fpP(it.x, it.y + 0.5, 33); ctx.fillStyle = "#2b2f38"; ctx.fillRect(t[0] - 6, t[1] - 3, 12, 3);
            }
        }
    } else if (kind === "server_rack") {
        _fpPrism(it, 66, "#4a505e", "#1f232d", "#171a23");
        const blink = (n) => (Math.floor(f / 18 + seed + n * 5) % 5 === 0);
        if (it.sy) for (let k = 0; k < 4; k++) _fpFaceY(it, 0.12, 0.88, 8 + k * 13, 15 + k * 13, "rgba(255,255,255,0.05)", "rgba(200,210,230,0.25)"), _fpFaceY(it, 0.7, 0.8, 10 + k * 13, 13 + k * 13, blink(k) ? "#ff5a3a" : FP_AMBER, null);
        if (it.sx) for (let k = 0; k < 4; k++) _fpFaceX(it, 0.15, 0.85, 8 + k * 13, 15 + k * 13, "rgba(255,255,255,0.04)", "rgba(200,210,230,0.2)");
    } else if (kind === "lab_bench") {
        _fpPrism(it, 34, "#a9b8c6", "#5f7184", "#4a5a6c", "rgba(255,255,255,0.4)");
        const m = seed % 7, top = _fpP(it.x, it.y, 35);
        if (m === 0) { ctx.fillStyle = "rgba(120,230,255,0.75)"; ctx.fillRect(top[0] - 4, top[1] - 12, 8, 12); ctx.fillStyle = "rgba(160,255,200,0.8)"; ctx.fillRect(top[0] - 4, top[1] - 6, 8, 6); }                   // a beaker
        else if (m === 2) { ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.ellipse(top[0], top[1] - 6, 7, 6, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(top[0] - 2, top[1] - 16, 4, 8); }   // a flask
        else if (m === 4) { ctx.fillStyle = "#23303c"; ctx.fillRect(top[0] - 6, top[1] - 16, 12, 12); ctx.fillStyle = "#8fe3ff"; ctx.fillRect(top[0] - 2, top[1] - 20, 4, 6); }   // a microscope
        else if (m === 5) { ctx.fillStyle = "#3b4d5e"; ctx.fillRect(top[0] - 9, top[1] - 8, 18, 6); for (let k = 0; k < 4; k++) { ctx.fillStyle = ["#ff6a4a", "#6dff5a", "#8fe3ff", "#ffe733"][k]; ctx.fillRect(top[0] - 8 + k * 4.5, top[1] - 14, 3, 6); } }   // a sample rack
    } else if (kind === "fume_hood") {
        _fpPrism(it, 72, "#7a8c9a", "#4a5864", "#3a4650");
        if (it.sy) { _fpFaceY(it, 0.1, 0.9, 12, 56, "rgba(130,225,255,0.28)", "rgba(220,245,255,0.7)"); _fpFaceY(it, 0.1, 0.9, 56, 66, "#2a3640", null); }
    } else if (kind === "test_chamber") {
        const hue = [["#6dff5a", "rgba(109,255,90,0.55)"], ["#ffb347", "rgba(255,179,71,0.55)"], ["#a64dff", "rgba(166,77,255,0.55)"]][(it.id === "chamber_2" ? 1 : 0)];
        _fpPrism(it, 6, "#2a3440", "#202a34", "#1a222b");                         // the base
        // the glass cylinder, drawn as a tall prism: liquid below, empty glass above, a bright cap
        const lq = (h0, h1, col) => { const x = it.x, y = it.y, a = _fpP(x - 0.38, y + 0.38, h0), b = _fpP(x + 0.38, y + 0.38, h0), c2 = _fpP(x + 0.38, y + 0.38, h1), d = _fpP(x - 0.38, y + 0.38, h1), e = _fpP(x + 0.38, y - 0.38, h0), g = _fpP(x + 0.38, y - 0.38, h1); _fpQuad([a, b, c2, d], col, "rgba(220,245,255,0.6)", 1); _fpQuad([b, e, g, c2], col, "rgba(220,245,255,0.4)", 1); };
        lq(6, 52, hue[1]); lq(52, 78, "rgba(140,225,255,0.22)");
        const t = _fpP(it.x, it.y, 78); ctx.fillStyle = "rgba(220,245,255,0.55)"; ctx.beginPath(); ctx.ellipse(t[0], t[1], 12, 6, 0, 0, 6.2832); ctx.fill();
        for (let k = 0; k < 2; k++) { const bt = _fpP(it.x + (k ? 0.12 : -0.1), it.y + 0.05, 14 + ((f * 0.6 + seed * 7 + k * 25) % 34)); ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.beginPath(); ctx.arc(bt[0], bt[1], 1.8, 0, 6.2832); ctx.fill(); }   // bubbles
    } else if (kind === "reception_desk") {
        _fpPrism(it, 36, "#8a6a3a", "#5a4224", "#463318");
    } else if (kind === "semi_truck") {
        _fpPrism(it, 52, "#7a8aa8", "#4a566e", "#3a455c");
        if (it.cargo && Math.round(it.x * 3 + it.y * 5) % 4 === 0) { const q = _fpP(it.x, it.y, 58); ctx.fillStyle = "#d8dce8"; ctx.beginPath(); ctx.ellipse(q[0], q[1], 14, 6, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = "#ff4a1c"; ctx.beginPath(); ctx.ellipse(q[0] + 8, q[1] - 1, 6, 4, 0, 0, 6.2832); ctx.fill(); }
    } else {   // liquid reserves, the lab's big tank, anything else
        const tank = kind === "liquid_reserve" || kind === "tank", liq = kind === "liquid_reserve";
        const h = tank ? 78 : 40, top = liq ? "#7a4acf" : tank ? "#3acfa0" : "#6a7a9a", sy = liq ? "#4a2a8a" : tank ? "#1f8a6a" : "#3e4a64";
        const pr = _fpPrism(it, h, top, sy, sy); ctx.fillStyle = "rgba(0,0,0,0.2)"; if (it.sx) { _fpQuad([pr.c[2], pr.c[1], pr.b[1], pr.b[2]], "rgba(0,0,0,0.22)", null); }
        if (tank) { const c = _fpP(it.x, it.y, h); ctx.fillStyle = "rgba(255,255,255," + (0.12 + 0.06 * Math.sin(f * 0.05 + it.x)) + ")"; ctx.beginPath(); ctx.ellipse(c[0], c[1], 18, 8, 0, 0, 6.2832); ctx.fill(); }
    }
}
function _fpDrawFixture(it) {
    if (facilityStyleRoom(it.room)) return _fpStyleFixture(it);
    const power = it.kind === "power_pack_area", z0 = 18, z1 = power ? 58 : 66, a0 = _fpP(it.a[0], it.a[1], z0), b0 = _fpP(it.b[0], it.b[1], z0), a1 = _fpP(it.a[0], it.a[1], z1), b1 = _fpP(it.b[0], it.b[1], z1);
    _fpQuad([a0, b0, b1, a1], power ? "#3a2f10" : "#2a1030", power ? "#ffd34d" : "#ff9ad5", 2);
    const n = power ? 4 : 0;   // battery cells on the power pack area
    for (let i = 0; i < n; i++) { const t0 = (i + 0.15) / n, t1 = (i + 0.85) / n, lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; _fpQuad([lerp(a0, b0, t0), lerp(a0, b0, t1), lerp(a1, b1, t1), lerp(a1, b1, t0)], "rgba(255,211,77,0.35)", "#ffd34d", 1); }
}

// ── the controls: NEW GAME (throw the save away, after asking) ──
// The page opens the facility (js/init.js boots it); there is no other game to change to.
function facilityPlayChip() {
    if (typeof document === "undefined" || !document.createElement || !document.body) return;
    if (document.getElementById("facilityNewChip") || (typeof attractOn === "function" && attractOn())) return;
    const c = document.createElement("button"); c.id = "facilityNewChip"; c.textContent = "NEW GAME";
    c.addEventListener("click", () => { let ok = true; try { ok = typeof confirm !== "function" || ((typeof fluxLabOn === "function" && fluxLabOn()) || (typeof testChamberOn === "function" && testChamberOn()) ? confirm("Start the test room again? (Your own saved game is not touched.)") : typeof cardsKeepOn === "function" && cardsKeepOn() ? confirm("Start a new facility game? The facility and your squad restart. Your cards and decks are kept.") : confirm("Start a new facility game? Your saved progress will be lost.")); } catch (e) {} if (ok) facilityNewGame(); });   // (the Flux test room keeps nothing and removes nothing: js/fluxlab.js)
    document.body.appendChild(c);
}
function initFacilityPlay() {
    if (typeof window === "undefined" || !window.addEventListener) return;
    _fpNoStorage();   // before the page boots: nothing but the facility's own keys is written
    facilityPlayChip();
}
try { initFacilityPlay(); } catch (e) { /* no page (the test sandbox) */ }

// THE HEXAGON GROUND FLOOR, WHILE IT IS BUILT (docs/FACILITY.md, "The hexagon ground floor"): with ?hexfloor in the address its rooms are in the map (js/facilitymap.js HEX_FLOOR_ON) and the game starts you
//   in the middle of its Main Hallway, with the tutorial passed, as the sewer dungeon's start does. Stage 1: walls and floor only; its stairs go down to the Experiment Lab and up to the Observation Deck.
function hexFloorStart(F) {
    if (typeof HEX_FLOOR_ON === "undefined" || !HEX_FLOOR_ON || !_fp || !F || !F.byId || !(F.byId.get("lab_hallway") && F.byId.get("lab_hallway").raw && F.byId.get("lab_hallway").raw.hex_floor) || typeof partyRoomCells !== "function") return false;
    if (typeof facilityBlackoutSet === "function") facilityBlackoutSet(false);
    const S = _fp.tut && _fp.tut.script; if (S && typeof TUT_STEPS !== "undefined") { S.step = TUT_STEPS.length; S.doneAt = Math.max(1, typeof frame !== "undefined" ? frame : 1); }
    const cs = partyRoomCells("lab_hallway"), s = hexFloorHallSpot(); if (!cs.length || !s) return false;
    player.x = player.targetX = player.visualX = s[0]; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null;
    followers.forEach((f, i) => { const c = cs.find(q => Math.hypot(q[0] - s[0] - 1 - i, q[1] - s[1]) < 0.6) || s; f.x = c[0]; f.y = c[1]; f.returningToCrystal = false; f._fpPath = null; f._fpGoalAt = null; f._fpStuck = 0; });
    _fp.zoneRoom = "lab_hallway";
    return true;
}

// the Main Hallway's middle on the hexagon floor: the cell of its area nearest its middle (null without the floor). Where it starts you, and where the Circuit's robots stand from (js/circuit.js).
function hexFloorHallSpot() {
    const H = typeof partyRoomCells === "function" && _fp && _fp.F && _fp.F.byId ? _fp.F.byId.get("lab_hallway") : null; if (!H || !H.raw || !H.raw.hex_floor) return null;
    const cs = partyRoomCells("lab_hallway"); if (!cs.length) return null;
    let mx = 0, my = 0; for (const c of cs) { mx += c[0]; my += c[1]; } mx /= cs.length; my /= cs.length;
    let s = cs[0]; for (const c of cs) if (Math.hypot(c[0] - mx, c[1] - my) < Math.hypot(s[0] - mx, s[1] - my)) s = c;   // (the cell nearest its middle)
    return [s[0], s[1]];
}

// THE UNDERGROUND (docs/SEWER-DUNGEON.md, "As built: The Underground"; the owner, 2026-12-07: "can we add the new sewer layout and make sure it has the hexagon layout, and then we're going to call it the
// underground"; "Replace for everyone"; "Layout only" and "The two water levels"): the sewer dungeon's map is the facility's sewers, in place of the old Sewers, for everyone (js/facilitymap.js
// SEWER_DUNGEON_ON, js/facilitygrow.js undergroundApply). The way down is the arena's culvert, to its West Entrance. Its rooms are empty: nothing to fight, find or do in it yet but the water.
// (?sewerdungeon, its builder's switch until then, started you at its West Entrance: it does nothing now. undergroundPlace() puts you there, for the tests and the pictures.)
function undergroundOn() { return !!(_fp && _fp.F && _fp.F.byId && _fp.F.byId.has("sd_west_walk_n")); }
function undergroundPlace() {
    if (!undergroundOn() || typeof partyRoomCells !== "function") return false;
    const F = _fp.F, p = facilityPortal("portal_underground_arena"), s = p ? [p.ax + 1, p.ay] : null; if (!s || !facilityWalkable(s[0], s[1], F)) return false;
    if (typeof facilityBlackoutSet === "function") facilityBlackoutSet(false);
    player.x = player.targetX = player.visualX = s[0]; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null;
    followers.forEach((f, i) => { f.x = s[0] + 1 + i; f.y = s[1]; f.returningToCrystal = false; f._fpPath = null; f._fpGoalAt = null; f._fpStuck = 0; });
    _fp.zoneRoom = "sd_west_entrance"; return true;
}
// the game's start (facilityPlayStart): the water as it is found, before a saved game's is put back (js/facilitysave.js)
function sewerDungeonStart(F) { if (!undergroundOn()) return false; _fp.sdShut = {}; _fp.sdDrained = false; _fp.sdWet = {}; _fp.ugUsed = 0; return true; }

// THE TWO WATER LEVELS (SEWER-DUNGEON.md §3 and §6): HIGH, the water up, as it is found ("Open, water up"); LOW, the water gone and its bed floor to walk on ("Empty: walk the bed"). Each culvert's
// door sets the level of the water it feeds (SEWER_CULVERTS: open, HIGH; shut, LOW); the pool room's drain lets its water out too (SEWER_DRAIN). They are THE WATER CONTROLS (the owner, 2026-11-22:
// the cutoff valves "that's the panels that we're talking about"), and each change of level at one costs A TECHNOMANCER CHARGE (the owner, 2026-11-21: "the mech spends one of its 3 environmental
// charges at a water control"): the Technomancer with the spider mech built (js/classes.js classHas("mech")), 3 charges a visit (UNDERGROUND.charges). A control is a station (js/stations.js
// water_control, on its switch: walk up and press E, or tap it), which says why not when it cannot. THE RESET (§3: "The dungeon resets on each return (water level ...)"): coming down from the arena
// finds the water HIGH again and the mech's 3 charges back (undergroundArrive). Kept in the save as it stands (js/facilitysave.js, `underground`). Provisional, the agent's reading: a level for each
// culvert's water, not one for the whole place; a charge for opening as for shutting; the charges a visit's; the drain's pool comes back with the reset.
const UNDERGROUND = { charges: 3 };
const SEWER_DRAIN = { solids: ["sd_low_drain_water", "sd_drain_pool_water"], rooms: ["sd_low_drain", "sd_drain_pool"], valve: "sd_valve_drain", also: ["sd_floor_drain_1", "sd_floor_drain_2"] };
const SEWER_CULVERTS = [{ id: "sd_culvert_north", sw: "sd_valve_north", name: "THE CENTRAL CHANNEL", waters: ["sd_central_channel_water", "sd_junction_nest_water"] },
    { id: "sd_culvert_west", sw: "sd_valve_west", name: "THE WEST CHANNEL", waters: ["sd_west_channel_water", "sd_west_channel2_water", "sd_west_channel3_water"] },
    { id: "sd_culvert_drain", sw: "sd_valve_pool", name: "THE POOL ROOM'S CHANNEL", waters: ["sd_low_drain_water", "sd_drain_pool_water"], also: ["sd_floor_drain_1", "sd_floor_drain_2"] }];
// a dungeon room's name: its map's label (js/sewerdungeonmap.js; a piece with no place name is "The Underground"). Here, not with the other room names (js/facilitynet.js): only the facility's own files read the map.
const _fpSdNames = {};
function sewerDungeonRoomName(id) { if (!(id in _fpSdNames)) { const r = FACILITY_MAP.rooms.find(q => q.id === id); _fpSdNames[id] = (r && r.label) || "The Underground"; } return _fpSdNames[id]; }
function sewerDungeonDrained() { return !!(_fp && _fp.sdDrained); }
function sewerDungeonCulvertShut(id) { return !!(_fp && _fp.sdShut && _fp.sdShut[id]); }
function sewerDungeonWaterLow(waterId) { return (sewerDungeonDrained() && SEWER_DRAIN.solids.indexOf(waterId) >= 0) || SEWER_CULVERTS.some(c => c.waters.indexOf(waterId) >= 0 && sewerDungeonCulvertShut(c.id)); }
// the level of a culvert's water: "high" or "low"
function undergroundWaterLevel(culvertId) { const c = SEWER_CULVERTS.find(q => q.id === culvertId); return c && c.waters.every(w => sewerDungeonWaterLow(w)) ? "low" : "high"; }
function undergroundCharges() { return Math.max(0, UNDERGROUND.charges - ((_fp && _fp.ugUsed) | 0)); }
// a body of water and what goes with it (the floor drains in the pool's bed), its floor there (low) or not (high); the 2D's picture of that water taken out or put back (stashed under `key`)
function _sdWaterSet(key, ids, low) {
    if (!_fp || !_fp.F) return;
    for (const id of ids) facilitySolidSet(id, low);
    const rooms = ids.filter(w => /_water$/.test(w)).map(w => w.replace(/_water$/, "")); if (!_fp.sdWet) _fp.sdWet = {};
    if (low && _fp.items && !_fp.sdWet[key]) { _fp.sdWet[key] = _fp.items.filter(it => it.fp === "sewer" && it.what === "water" && rooms.indexOf(it.room) >= 0); _fp.items = _fp.items.filter(it => _fp.sdWet[key].indexOf(it) < 0); }
    else if (!low && _fp.items && _fp.sdWet[key]) { _fp.items = _fp.items.concat(_fp.sdWet[key]); _fp.sdWet[key] = null; }
}
// a culvert's door shut (LOW) or opened (HIGH), no charge asked (the reset, the save; the station spends it). The pool's water, drained at its valve, stays gone while the drain holds it.
function _sdCulvertSet(c, shut) {
    if (!_fp) return false; if (!_fp.sdShut) _fp.sdShut = {}; if (!!_fp.sdShut[c.id] === !!shut) return false; _fp.sdShut[c.id] = !!shut;
    if (typeof facilityPropStateSet === "function") facilityPropStateSet(c.sw, shut ? "thrown" : "up");
    if (!(sewerDungeonDrained() && c.waters.some(w => SEWER_DRAIN.solids.indexOf(w) >= 0))) _sdWaterSet(c.id, c.waters.concat(c.also || []), !!shut);
    return true;
}
function sewerDungeonCulvertToggle(id) { const c = SEWER_CULVERTS.find(q => q.id === id); return c ? _sdCulvertSet(c, !sewerDungeonCulvertShut(id)) : false; }
// THE DRAIN POOL (SEWER-DUNGEON.md, build 2026-11-17br): its drain lets the small channel and the pool out (true when it did); the reset fills them again
function sewerDungeonDrain() {
    if (!_fp || !_fp.F || _fp.sdDrained) return false;
    const c = SEWER_CULVERTS.find(q => q.id === "sd_culvert_drain"); if (c && sewerDungeonCulvertShut(c.id)) return false;   // (the culvert shut has emptied it already)
    _fp.sdDrained = true; _sdWaterSet("drain", SEWER_DRAIN.solids.concat(SEWER_DRAIN.also), true); return true;
}
function _sdDrainUndo() { if (!_fp || !_fp.sdDrained) return; _fp.sdDrained = false; const c = SEWER_CULVERTS.find(q => q.id === "sd_culvert_drain"); _sdWaterSet("drain", SEWER_DRAIN.solids.concat(SEWER_DRAIN.also), false); if (c && sewerDungeonCulvertShut(c.id)) _sdWaterSet(c.id, c.waters.concat(c.also || []), true); }
// the water as it is found: every culvert open, the pool full
function undergroundReset() { if (!undergroundOn()) return false; _sdDrainUndo(); for (const c of SEWER_CULVERTS) _sdCulvertSet(c, false); _fp.ugUsed = 0; return true; }
// THE RESET ON EACH RETURN: coming down from the arena (js/facilityportals.js _pMove), the water is HIGH again and the mech's charges back; and the place's name, once a visit
function undergroundArrive(dest) {
    if (!dest || dest.id !== "portal_underground_arena" || !undergroundOn()) return false;
    undergroundReset();
    if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 150, text: "THE UNDERGROUND", color: "#9fd8ff", size: 26, life: 150, vy: -0.08 });
    return true;
}
// THE WATER CONTROLS as stations (js/stations.js STATION_KINDS.water_control): the switch's culvert (or the drain), what it would do, whether it can
function _ugControl(s) { const prop = s && s.prop; return prop === SEWER_DRAIN.valve ? { drain: true } : SEWER_CULVERTS.find(c => c.sw === prop) || null; }
function undergroundControlVerb(s) {
    const c = _ugControl(s), n = " · MECH CHARGE " + undergroundCharges() + "/" + UNDERGROUND.charges; if (!c) return "WATER CONTROL";
    if (c.drain) return "DRAIN THE POOL" + n;
    return (sewerDungeonCulvertShut(c.id) ? "OPEN THE CULVERT: " + c.name + " FILLS" : "CLOSE THE CULVERT: " + c.name + " EMPTIES") + n;
}
function undergroundControlCan(s) {
    const c = _ugControl(s); if (!c || !undergroundOn()) return { ok: false, why: "NOTHING HERE" };
    if (c.drain) { if (sewerDungeonDrained()) return { ok: false, why: "THE POOL IS DRAINED", done: true }; if (sewerDungeonCulvertShut("sd_culvert_drain")) return { ok: false, why: "THE POOL IS EMPTY: ITS CULVERT IS SHUT" }; }
    if (!(typeof classHas === "function" && classHas("mech"))) return { ok: false, why: typeof playerClassKey !== "undefined" && playerClassKey === "technomancer" ? "IT TAKES THE SPIDER MECH'S CHARGE · BUILD THE MECH FIRST" : "IT TAKES A CHARGE OF A TECHNOMANCER'S SPIDER MECH" };
    if (!undergroundCharges()) return { ok: false, why: "THE MECH HAS NO CHARGE LEFT · ITS " + UNDERGROUND.charges + " COME BACK EACH TIME YOU COME DOWN" };
    return { ok: true };
}
function undergroundControlUse(s) {
    const can = undergroundControlCan(s); if (!can.ok) return can;
    const c = _ugControl(s), did = c.drain ? sewerDungeonDrain() : sewerDungeonCulvertToggle(c.id); if (!did) return { ok: false, why: "NOTHING HAPPENS" };
    _fp.ugUsed = ((_fp.ugUsed | 0) + 1); const left = " · MECH CHARGES " + undergroundCharges() + "/" + UNDERGROUND.charges;
    return { ok: true, msg: (c.drain ? "THE POOL DRAINS · ITS BED IS OPEN" : sewerDungeonCulvertShut(c.id) ? "WATER LOW · " + c.name + "'S BED IS OPEN" : "WATER HIGH · " + c.name + " FILLS AGAIN") + left };
}
// THE SAVE (js/facilitysave.js): the water as it stands and the charges spent; a game saved before has none (the water as it is found, the charges whole)
function undergroundSnapshot() { if (!undergroundOn()) return undefined; return { shut: SEWER_CULVERTS.filter(c => sewerDungeonCulvertShut(c.id)).map(c => c.id), drained: sewerDungeonDrained() ? 1 : 0, used: (_fp.ugUsed | 0) }; }
function undergroundRestore(d) {
    if (!undergroundOn()) return false; undergroundReset(); if (!d || typeof d !== "object") return false;
    if (d.drained === 1 || d.drained === true) sewerDungeonDrain();
    for (const id of Array.isArray(d.shut) ? d.shut : []) { const c = SEWER_CULVERTS.find(q => q.id === id); if (c) _sdCulvertSet(c, true); }
    _fp.ugUsed = Number.isFinite(d.used) ? Math.max(0, Math.min(UNDERGROUND.charges, Math.floor(d.used))) : 0;
    return true;
}
// A GAME SAVED STANDING IN THE OLD SEWERS (they are gone: js/facilitygrow.js undergroundApply keeps where they lay): put by the way down, in the arena in front of the culvert. Null when the spot is not theirs.
function undergroundSaveLanding(at) {
    const B = typeof FACILITY_MAP !== "undefined" ? FACILITY_MAP._oldSewers : null, G = 20; if (!B || !at || !_fp || !_fp.F) return null;
    if (!(at[0] >= B[0] / G - 2 && at[0] <= B[2] / G + 2 && at[1] >= B[1] / G - 2 && at[1] <= B[3] / G + 2)) return null;
    const p = facilityPortal("portal_arena_sewers"); return p ? [p.ax, p.ay] : null;
}
