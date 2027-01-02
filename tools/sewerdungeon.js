// THE SEWER DUNGEON'S MAP, MADE FROM ITS TRACE (docs/SEWER-DUNGEON.md): node tools/sewerdungeon.js writes js/sewerdungeonmap.js (SEWER_DUNGEON_MAP: the rooms, the doorways between those
// on one floor, the flights between floors, the water) from design/sewer-dungeon/trace.js, the owner's picture traced by hand. Never edit js/sewerdungeonmap.js by hand: change the trace.
// A traced piece is a room of its own (a room has one floor height); two that share a wall on one floor get a doorway its whole length (they read as one space); two on different floors
// get a doorway and a flight only where FLIGHTS says the picture draws stairs. Tiles to the map's sketch pixels: 20 to a tile.
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..');
const { SHAPES, snap, VALVES, BRIDGES } = require(path.join(ROOT, 'design/sewer-dungeon/trace.js')), { joins } = require(path.join(ROOT, 'design/sewer-dungeon/joins.js'));
const G = 20, OFFSET = [-5000, 5000], P = 'sd_', px = p => [Math.round(p[0] * G), Math.round(p[1] * G)];
const LABEL = { west_channel2: 'West Channel', channel_steps3: 'West Channel', channel_stair3: 'West Channel', west_channel3: 'West Channel', channel_steps: 'West Channel', channel_stair: 'West Channel', channel_steps_s: 'West Channel', channel_stair_s: 'West Channel', west_walk_n: 'West Channel', west_walk_n2: 'West Channel', west_walk_n3: 'West Channel', west_walk_s: 'West Channel', west_walk_s2: 'West Channel', west_walk_s3: 'West Channel', central_walk_w: 'Central Channel', central_walk_w_s: 'Central Channel', central_walk_e: 'Central Channel', hall_stair: 'West Hall', hall_south: 'West Hall', pur_pass: 'Purification Chamber', hl_approach: 'High Ledge Room', er_approach: 'East Rubble', ne_door: 'The Clinic', ne_crack: 'The Clinic', subway_diag: 'Subway Exit',   /* (a walkway or a way in takes the name of the channel it runs along or the room it leads to: the agent's; the rest are 'The Underground') */
  drain_west: 'Drain Hall', drain_north: 'Drain Hall', drain_walk: 'Drain Hall', drain_east: 'Drain Hall', drain_south: 'Drain Hall', drain_pool: 'Drain Pool', west_entrance: 'West Entrance', west_channel: 'West Channel', central_channel: 'Central Channel', low_drain: 'Low Drain Tunnel', nw_gallery: 'The Casino', nw_wing: 'Graft\'s Garden', west_cell: 'West Hall', west_hall: 'West Hall', sw_storage: 'Southwest Storage',
  subway_exit: 'Subway Exit', junction_ring_w: 'Round Junction', junction_ring_e: 'Round Junction', junction_nest: 'Round Junction', purification: 'Purification Chamber', ne_offices: 'The Clinic', high_ledge: 'High Ledge Room', hl_foot: 'High Ledge Room', east_rubble: 'East Rubble' };
// THE UNDERGROUND (the owner, 2026-12-06: "It'll be renamed The Underground"; 2026-12-07: "Replace for everyone"): a piece with no place name of its own is called that. HEX TILES (the owner,
// 2026-12-07: "Keep shape, hex tiles"): every piece's floor is laid with the hexagon floor's hex tiles in the 3D view (view3d/sewerdress.js reads `hex_tiles`), the walls as traced.
const UNNAMED = 'The Underground';
const WATER = new Set(['water']), BOWL_LV = 43, BOWL_DEEP = 3.5;   // (the Round Junction's bowl: its middle 3.5 tiles under the ring. 1.6 at first; the owner, 2026-11-22: "It does not look like it's really sunken in there at all". The agent's number, provisional)
// (so the prototype reads: walkways pale, rooms a little darker, a drain's bed and the nest their own colours; stand-ins till the approved concrete and checker plate are in: docs/SEWER-PROPS.md)
const FLOOR = { bridge: '#7b858c', walk: '#7b858c', steps: '#7b858c', ring: '#7b858c', floor: '#5a646c', upper: '#6e6450', drain: '#3f6672', nest: '#5a3a70' };
// THE HEIGHTS (the owner, 2026-11-21, walking the bare rooms: "when I say it needs to be multiple stories, I'm not talking about actual stories. I'm talking about how it has stairs and whatnot to make it
// feel like it's underground"): a step of the trace's `lvl` is a short flight, STEP tiles, not a storey; the walkways lie where the old Sewers did (BASE). A channel's room lies DEEP below its
// walkways: its water is drawn below that again (js/facilitysewers.js), so the channel reads deep and not full. Levels of the dungeon's own (ids 47 to 52), so no other room's height moves.
const BASE = -1.8, STEP = 0.4, DEEP = 2.0,   /* (DEEP: 0.9 till build 2026-11-17ce; the owner, 2026-11-22, of the channels in 3D: "Make the channels deeper". How deep is the agent's, provisional) */ LV = l => 50 + l, WATER_LV = l => 40 + (l || 0);   // (a stretch of water `wl` flights up lies that much higher: the West Channel comes down with its tunnel)
// THE FLIGHTS: [upper piece, lower piece, where on their shared wall (a tile range along x or y, or null: all of it), the flight's zone (a rectangle, in tiles) and the way it runs]
const FLIGHTS = [
  { id: 'channel_steps', rooms: ['channel_steps', 'channel_stair'], on: { x: [7.5, 7.5] }, zone: [7.5, 16.5, 11.5, 18.5], axis: 'x', steps: 8, wet: true },   /* (it runs along the bank, west and down, from its landing: "Rotate the stairs like this") */   // (THE FLOODED STAIRCASE: it runs down into the channel; nothing walks off its foot)
  { id: 'channel_steps_s', rooms: ['channel_steps_s', 'channel_stair_s'], on: { x: [14.5, 14.5] }, zone: [14.5, 19.5, 18.5, 21.5], axis: 'x', steps: 8, wet: true },   /* (the south bank's: "Stairs on both banks") */
  { id: 'channel_steps3', rooms: ['channel_steps3', 'channel_stair3'], on: { x: [31.5, 31.5] }, zone: [31.5, 16.5, 35.5, 18.5], axis: 'x', steps: 8, wet: true },   /* (east of the bridge: the bed beyond it reached) */
  { id: 'ent_n1', rooms: ['west_walk_n', 'west_walk_n2'], on: null, zone: [18.5, 13.5, 20.5, 16.5], axis: 'x', steps: 3 },   // (THE ENTRANCE TUNNEL'S TWO FLIGHTS, on each bank)
  { id: 'ent_n2', rooms: ['west_walk_n2', 'west_walk_n3'], on: null, zone: [28.5, 13.5, 30.5, 16.5], axis: 'x', steps: 3 },
  { id: 'ent_s1', rooms: ['west_walk_s', 'west_walk_s2'], on: null, zone: [18.5, 21.5, 20.5, 24.5], axis: 'x', steps: 3 },
  { id: 'ent_s2', rooms: ['west_walk_s2', 'west_walk_s3'], on: null, zone: [28.5, 21.5, 30.5, 24.5], axis: 'x', steps: 3 },
  { id: 'gallery', rooms: ['nw_gallery', 'west_walk_n'], on: { x: [9.5, 11.5] }, zone: [9.5, 11.5, 11.5, 13.5], axis: 'y', steps: 3 },
  { id: 'garden', rooms: ['west_walk_n2', 'nw_wing'], on: { x: [19.5, 28.5] }, zone: [19.5, 11.5, 28.5, 13.5], axis: 'y', steps: 3, down: 'low' },   // (GRAFT'S GARDEN, 2027-01-01: wide steps down into it from the walkway THE BRIDGE lands on; level with the walkways on its other two sides)
  { id: 'cell', rooms: ['west_walk_s', 'west_cell'], on: { x: [4.5, 7.5] }, zone: [4.5, 24.4, 7, 26.4], axis: 'y', steps: 5 },   // (the owner, 2026-11-21: "The room right under the main entrance tunnel is inaccessible from it. It should have access from the main entrance.")
  { id: 'hall', rooms: ['hall_stair', 'west_hall'], on: null, zone: [14.5, 25.5, 16.5, 29.5], axis: 'y', steps: 7 },
  { id: 'ring_w', rooms: ['central_walk_w_s', 'junction_ring_w'], on: null, zone: [35.2, 33.2, 38.4, 35.5], axis: 'y', steps: 3 },
  { id: 'ring_e', rooms: ['central_walk_e', 'junction_ring_e'], on: null, zone: [46.2, 34.2, 49.6, 36.4], axis: 'y', steps: 3 },
  { id: 'pur', rooms: ['pur_pass', 'junction_ring_e'], on: null, zone: [55, 44.8, 57.2, 49.2], axis: 'x', steps: 3, down: 'low' },
  { id: 'nest_w', rooms: ['junction_ring_w', 'junction_nest'], on: { x: [33.5, 33.5] }, zone: [33.5, 45.11, 35.6, 48.89], axis: 'x', steps: 3, flat: true },   /* (flat: a gap in the ring's rail and no flight: the bowl's own slope is the way down) */
  { id: 'nest_e', rooms: ['junction_ring_e', 'junction_nest'], on: { x: [52.5, 52.5] }, zone: [50.4, 45.11, 52.5, 48.89], axis: 'x', steps: 3, down: 'low', flat: true },
  { id: 'ledge', rooms: ['high_ledge', 'hl_foot'], on: { y: [23.5, 23.5] }, zone: [55, 20.6, 57.5, 23], axis: 'y', steps: 5 },
  { id: 'pool', rooms: ['low_drain', 'drain_pool'], on: null, zone: [69.5, 34.5, 71.5, 36.5], axis: 'x', steps: 3 },   // (from the small channel's bed down onto the pool's)
  { id: 'pool_s', rooms: ['drain_south', 'low_drain'], on: { x: [57.5, 59.5] }, zone: [57.5, 34.5, 59.5, 36.5], axis: 'y', steps: 3, down: 'low' },   // (the way down once it is drained: from the south walkway into the small channel)
];
function build() {
  const S = SHAPES.map(s => Object.assign({}, s, { p: s.p.filter((q, i, a) => i === 0 || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 0.02) })), by = Object.fromEntries(S.map(s => [s.id, s])), J = joins().filter(j => !j.rooms.some(r => by[r].off));   // (a room carried off is joined by its portals only)
  // every end of a shared wall is a corner of both rooms (an edge half shared with water and half with a room would be all wall: the owner, 2026-11-21, of the rail along the channel turned to a wall
  // when the steps were cut into it: "U added a wall lining the entire channel")
  for (const sh of S) { const pts = J.filter(j => j.rooms.includes(sh.id)).flatMap(j => [j.a, j.b]); let out = [];
    for (let i = 0; i < sh.p.length; i++) { const a0 = sh.p[i], a1 = sh.p[(i + 1) % sh.p.length], L = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]); out.push(a0); if (L < 1e-6) continue;
      const mid = pts.map(q => ({ q, t: ((q[0] - a0[0]) * (a1[0] - a0[0]) + (q[1] - a0[1]) * (a1[1] - a0[1])) / (L * L), d: Math.abs((q[0] - a0[0]) * (a1[1] - a0[1]) - (q[1] - a0[1]) * (a1[0] - a0[0])) / L })).filter(o => o.d < 0.05 && o.t > 0.01 && o.t < 0.99).sort((x, y) => x.t - y.t);
      let last = -1; for (const o of mid) { if (o.t - last > 0.005) out.push(o.q); last = o.t; } }
    sh.p = out; }
  const wet = id => WATER.has(by[id].kind), sunk = id => wet(id) || by[id].kind === 'drain', rooms = [], interiors = [], openings = [], connections = [], ramps = [], props = [], floors = [];
  const along = (seg, j) => { const dx = seg[1][0] - seg[0][0], dy = seg[1][1] - seg[0][1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; return [j.a, j.b].every(q => Math.abs((q[0] - seg[0][0]) * uy - (q[1] - seg[0][1]) * ux) < 0.09 && (q[0] - seg[0][0]) * ux + (q[1] - seg[0][1]) * uy > -0.09 && (q[0] - seg[0][0]) * ux + (q[1] - seg[0][1]) * uy < L + 0.09); };
  for (const s of S) {
    const n = s.p.length, kinds = [];
    for (let i = 0; i < n; i++) { const seg = [s.p[i], s.p[(i + 1) % n]];   // (a wall shared with water, or water's with a walkway: an open edge with a rail, the water in sight)
      const j = J.find(j => j.rooms.includes(s.id) && along(seg, j) && Math.hypot(seg[1][0] - seg[0][0], seg[1][1] - seg[0][1]) - j.len < 0.3 && (sunk(j.rooms[0]) || sunk(j.rooms[1]) || (j.rooms.includes('junction_nest') && j.lv[0] !== j.lv[1]) || ((by[j.rooms[0]].kind === 'steps' || by[j.rooms[1]].kind === 'steps') && j.lv[0] !== j.lv[1])));   /* (and a walkway along the flooded staircase's flight: a rail over it) */   // (water against water too: one channel running into another, nothing drawn between)
      kinds.push(s.kind === 'drain' ? 'open' : !j ? (s.rock ? 'rock' : 'wall') : wet(s.id) || s.id === 'junction_nest' || s.kind === 'steps' ? 'open' : 'deck_rail'); }   /* (a drain room has no wall drawn at all: it is looked into from every side) */   // (ONE rail, the walkway's: the owner, "you don't need to have 2 or 4 sets of railings. It's one set of railing"; the water's own side of that edge draws nothing)
    rooms.push({ id: P + s.id, label: LABEL[s.id] || UNNAMED, level: s.bowl ? BOWL_LV : wet(s.id) || (s.kind === 'steps' && s.wl !== undefined) ? WATER_LV(s.wl) : LV(s.lvl), status: 'placed', wall_material: 'solid', interior: true, sewer_dungeon: s.kind, hex_tiles: true, ...(s.id === 'junction_nest' ? { rail_low: true } : {}), polygon: s.p.map(px), edge_kinds: kinds });
    interiors.push({ id: P + s.id, under: 'arena', offset: s.off ? [OFFSET[0] + s.off[0] * G, OFFSET[1] + s.off[1] * G] : OFFSET });   // (off: a room carried off further still, THE BANNED CAVE)
    floors.push({ room: P + s.id, style: s.rock ? 'dirt' : 'concrete', colour: s.rock ? '#333a45' : FLOOR[s.kind] || '#59626a' });
    if (wet(s.id) || s.kind === 'drain') props.push({ id: P + s.id + '_water', room: P + s.id, shape: 'poly', poly: s.p.map(px), status: 'placed', kind: wet(s.id) ? 'river' : 'pool', sewer_dungeon: s.kind });
  }
  const open = (id, a, b, r) => { openings.push({ id: 'open_' + P + id, a: px(a), b: px(b), rooms: r.map(x => P + x), door: null, open: true, position_status: 'placed' }); };   // (open: a plain gap, no door frame drawn in it. The owner, 2026-11-22, circling a frame standing across a walkway: "Remove this dumb arc doorway")
  // (WATER TO WATER: when a channel is emptied its bed is walked, so two stretches of water that meet are joined like floors: on one level a plain doorway; at a fall, steps two tiles long in the
  // lower stretch. The owner, 2026-11-22, of what low water is: "Empty: walk the bed". While the water stands, nothing walks there and none of it shows.)
  for (const j of J) { if (!(wet(j.rooms[0]) && wet(j.rooms[1]))) continue; const [ra, rb] = j.rooms, la = by[ra].wl || 0, lb = by[rb].wl || 0, id = 'bed_' + ra + '__' + rb; open(id, j.a, j.b, j.rooms);
    if (la === lb) { connections.push({ id: 'conn_' + P + id, rooms: j.rooms.map(x => P + x), opening: 'open_' + P + id }); continue; }
    const up = la > lb ? ra : rb, dn = la > lb ? rb : ra, vert = Math.abs(j.a[0] - j.b[0]) < 0.01, cdn = by[dn].p.reduce((t, q) => t + q[vert ? 0 : 1], 0) / by[dn].p.length, at = vert ? j.a[0] : j.a[1], sg = cdn > at ? 1 : -1, lo2 = Math.min(j.a[vert ? 1 : 0], j.b[vert ? 1 : 0]), hi2 = Math.max(j.a[vert ? 1 : 0], j.b[vert ? 1 : 0]);
    const rect = vert ? [Math.min(at, at + sg * 2), lo2, Math.max(at, at + sg * 2), hi2] : [lo2, Math.min(at, at + sg * 2), hi2, Math.max(at, at + sg * 2)];
    ramps.push({ id: 'r_' + P + id, rooms: [P + up, P + dn], shape: 'steps', between_levels: [WATER_LV(Math.max(la, lb)), WATER_LV(Math.min(la, lb))], descends_toward: P + dn, position_status: 'placed', zone: { rect: rect.map(v => Math.round(v * G)), axis: vert ? 'x' : 'y', c0: Math.round(at * G), c1: Math.round((at + sg * 2) * G), steps: 3 } });
    connections.push({ id: 'conn_' + P + id, rooms: [P + up, P + dn], opening: 'open_' + P + id, ramp: 'r_' + P + id }); }
  for (const j of J) { if (wet(j.rooms[0]) || wet(j.rooms[1]) || j.lv[0] !== j.lv[1]) continue; const id = j.rooms.join('__') + (openings.some(o => o.id === 'open_' + P + j.rooms.join('__')) ? '_2' : '');
    open(id, j.a, j.b, j.rooms); connections.push({ id: 'conn_' + P + id, rooms: j.rooms.map(x => P + x), opening: 'open_' + P + id }); }
  for (const f of FLIGHTS) { const cand = J.filter(j => f.rooms.every(r => j.rooms.includes(r)));
    const j = cand.find(j => !f.on || (f.on.x ? Math.min(j.a[0], j.b[0]) <= f.on.x[0] + 0.01 && Math.max(j.a[0], j.b[0]) >= f.on.x[1] - 0.01 && (f.on.x[0] !== f.on.x[1] || Math.abs(j.a[0] - j.b[0]) < 0.01) : Math.min(j.a[1], j.b[1]) <= f.on.y[0] + 0.01 && Math.max(j.a[1], j.b[1]) >= f.on.y[1] - 0.01 && Math.abs(j.a[1] - j.b[1]) < 0.01 && (f.id !== 'ledge' || Math.min(j.a[0], j.b[0]) <= 55.51)));
    if (!j) throw new Error('the flight ' + f.id + ' has no shared wall to stand on');
    let a = j.a, b = j.b; if (f.on && f.on.x && f.on.x[0] !== f.on.x[1]) { a = [f.on.x[0], j.a[1]]; b = [f.on.x[1], j.a[1]]; } if (f.id === 'ledge') { a = [55.5, 23.5]; b = [57.5, 23.5]; }
    const hi = LV(by[f.rooms[0]].lvl), lo = f.wet ? WATER_LV(by[f.rooms[1]].wl) : LV(by[f.rooms[1]].lvl), zA = snap([f.zone[0], f.zone[1]]), zB = snap([f.zone[2], f.zone[3]]), z = [zA[0], zA[1], zB[0], zB[1]], c = f.axis === 'x' ? [z[0], z[2]] : [z[1], z[3]];
    a = snap(a); b = snap(b); open('flight_' + f.id, a, b, f.rooms); if (f.flat) { connections.push({ id: 'conn_' + P + 'flight_' + f.id, rooms: f.rooms.map(x => P + x), opening: 'open_' + P + 'flight_' + f.id, ramp: 'r_' + P + 'bowl_junction_nest' }); continue; }   /* (its way down is the bowl's own slope: that ramp, below) */   // (the flooded staircase too: it is the way down into the West Channel once that is emptied)   // (on the game's grid, as the trace is)
    // (c0 is the upper floor's end of the flight, c1 the lower's: the game reads the height from the first room to the second along the axis)
    const upFirst = f.down !== 'low', c0 = (upFirst ? c[0] : c[1]) * G, c1 = (upFirst ? c[1] : c[0]) * G;
    ramps.push({ id: 'r_' + P + f.id, rooms: f.rooms.map(x => P + x), shape: 'steps', between_levels: [hi, lo], descends_toward: P + f.rooms[1], position_status: 'placed', zone: { rect: [z[0] * G, z[1] * G, z[2] * G, z[3] * G].map(Math.round), axis: f.axis, c0: Math.round(c0), c1: Math.round(c1), steps: f.steps } });
    connections.push({ id: 'conn_' + P + 'flight_' + f.id, rooms: f.rooms.map(x => P + x), opening: 'open_' + P + 'flight_' + f.id, ramp: 'r_' + P + f.id }); }
  open('stair_foot', [9.5, 18.5], [11.5, 18.5], ['channel_stair', 'west_channel']); connections.push({ id: 'conn_' + P + 'stair_foot', rooms: [P + 'channel_stair', P + 'west_channel'], opening: 'open_' + P + 'stair_foot' });   // (the flooded staircase's foot: off its last two tiles onto the bed)
  open('stair_foot3', [33.5, 18.5], [35.5, 18.5], ['channel_stair3', 'west_channel3']); connections.push({ id: 'conn_' + P + 'stair_foot3', rooms: [P + 'channel_stair3', P + 'west_channel3'], opening: 'open_' + P + 'stair_foot3' });
  open('stair_foot_s', [16.5, 19.5], [18.5, 19.5], ['channel_stair_s', 'west_channel']); connections.push({ id: 'conn_' + P + 'stair_foot_s', rooms: [P + 'channel_stair_s', P + 'west_channel'], opening: 'open_' + P + 'stair_foot_s' });
  // THE BRIDGES (trace.js BRIDGES): each a deck over the water (js/facility.js facilityDeckAt) and a gap in the railing at each end, on the walkway's edge
  const decks = [];
  for (const b of BRIDGES) { const [x0, y0, x1, y1] = b.r, wt = by[b.over]; if (!wt || !wet(b.over) || by[b.from].lvl !== by[b.to].lvl) throw new Error('the bridge ' + b.id + ' is not over water between two walkways of one height');
    const Y = b.axis === 'y', k = Y ? 1 : 0, c0 = Y ? x0 : y0, c1 = Y ? x1 : y1;   // (k: which way it is walked; c0, c1: its two sides)
    for (const [end, at, wk] of [[Y ? 'n' : 'w', Y ? y0 : x0, b.from], [Y ? 's' : 'e', Y ? y1 : x1, b.to]]) { const j = J.find(j => j.rooms.includes(b.over) && j.rooms.includes(wk) && Math.abs(snap(j.a)[k] - at) < 0.01 && Math.abs(snap(j.b)[k] - at) < 0.01 && Math.min(snap(j.a)[1 - k], snap(j.b)[1 - k]) <= c0 + 0.01 && Math.max(snap(j.a)[1 - k], snap(j.b)[1 - k]) >= c1 - 0.01); if (!j) throw new Error('the bridge ' + b.id + ' does not land on ' + wk);
      open(b.id + '_' + end, Y ? [x0, at] : [at, y0], Y ? [x1, at] : [at, y1], [wk, b.over]); connections.push({ id: 'conn_' + P + b.id + '_' + end, rooms: [P + wk, P + b.over], opening: 'open_' + P + b.id + '_' + end, deck: P + b.id }); }
    decks.push({ id: P + b.id, room: P + b.over, kind: b.kind, rect: b.r.map(v => Math.round(v * G)), axis: b.axis || 'x', level: LV(by[b.from].lvl), rise: b.rise, note: b.note }); }
  // THE BOWL (the owner, 2026-11-22: "make the actual circular junction pool [...] have a large you know, bowl area"): a water piece with `bowl` has a bed that goes down from its rim (r0, the height of
  // the floor round it) to its flat middle (r1, its own depth), by how far from its centre (js/facility.js facilityHeightAt, a zone with `round`). Its radii are the agent's, provisional.
  for (const s of S) if (s.bowl) { const xs = s.p.map(q => q[0]), ys = s.p.map(q => q[1]), c = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], rim = J.find(j => j.rooms.includes(s.id) && !wet(j.rooms[0] === s.id ? j.rooms[1] : j.rooms[0])), up = rim ? by[rim.rooms[0] === s.id ? rim.rooms[1] : rim.rooms[0]] : null; if (!up) continue;
    ramps.push({ id: 'r_' + P + 'bowl_' + s.id, rooms: [P + up.id, P + s.id], shape: 'slope', between_levels: [LV(up.lvl), BOWL_LV], descends_toward: P + s.id, position_status: 'placed', zone: { rect: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(v => Math.round(v * G)), axis: 'x', c0: Math.round(Math.min(...xs) * G), c1: Math.round(c[0] * G), round: { c: px(c), r0: s.bowl.r0, r1: s.bowl.r1 } } }); }
  // THE CHANNEL'S SHAPE: AN INVERTED TRAPEZOID (the owner, 2026-11-22: "The shape of the channel should be like a inverted trapezoid"): each side of a channel slopes in from its walkway's edge down to the
  // bed, BANK tiles across (the bed between them narrower than the top). A slope along every straight edge a walkway shares with its water, the ring's and the landing's too; not at the flooded steps.
  const BANK = 1.5; let nb = 0;
  for (const j of J) { const w = wet(j.rooms[0]) ? j.rooms[0] : wet(j.rooms[1]) ? j.rooms[1] : null, d = w === j.rooms[0] ? j.rooms[1] : j.rooms[0]; if (!w || wet(d) || by[d].kind === 'steps' || j.len < 2 || by[w].bowl) continue;
    const horiz = Math.abs(j.a[1] - j.b[1]) < 0.01, vert = Math.abs(j.a[0] - j.b[0]) < 0.01; if (!horiz && !vert) continue;
    // (no slope where a culvert stands: the channel's head under the entrance landing is a plain wall with the culvert in it. With a slope there the bed rose over the culvert's mouth and hid it:
    // the owner, 2026-11-22, circling that head: "I don't see the water pipe here")
    if (VALVES.some(v => v.kind === 'culvert' && v.room === w && (vert ? Math.abs(v.r[0] - j.a[0]) < 0.3 && Math.abs(v.r[2] - j.a[0]) < 0.3 : Math.abs(v.r[1] - j.a[1]) < 0.3 && Math.abs(v.r[3] - j.a[1]) < 0.3))) continue;
    const cx = by[w].p.reduce((t, q) => t + q[0], 0) / by[w].p.length, cy = by[w].p.reduce((t, q) => t + q[1], 0) / by[w].p.length, hi = LV(by[d].lvl), lo = WATER_LV(by[w].wl); if (hi === lo) continue;
    let rect, c0, c1; if (horiz) { const y = j.a[1], sg = cy > y ? 1 : -1; rect = [Math.min(j.a[0], j.b[0]), Math.min(y, y + sg * BANK), Math.max(j.a[0], j.b[0]), Math.max(y, y + sg * BANK)]; c0 = y; c1 = y + sg * BANK; }
    else { const x = j.a[0], sg = cx > x ? 1 : -1; rect = [Math.min(x, x + sg * BANK), Math.min(j.a[1], j.b[1]), Math.max(x, x + sg * BANK), Math.max(j.a[1], j.b[1])]; c0 = x; c1 = x + sg * BANK; }
    ramps.push({ id: 'r_' + P + 'bank_' + (++nb), rooms: [P + d, P + w], shape: 'slope', between_levels: [hi, lo], descends_toward: P + w, position_status: 'placed', zone: { rect: rect.map(v => Math.round(v * G)), axis: horiz ? 'y' : 'x', c0: Math.round(c0 * G), c1: Math.round(c1 * G) } }); }
  for (const v of VALVES) props.push({ id: P + v.id, room: P + v.room, shape: 'rect', rect: v.r.map(t => Math.round(t * G)), status: 'placed', kind: v.kind, note: v.note });   // (a piece of the approved kit: js/propsprites.js PS_FAMILY, docs/SEWER-PROPS.md §10)
  // THE LAMPS (the owner, 2026-11-22, of the dungeon in the Sewers' new look, which hangs a lamp where the map has a light: "Add the lights at least please"): a light a little inside every wall of
  // a walked room that is 4 tiles long or more, one every 7 tiles along it. The 3D look hangs its lamp on the wall nearest each (view3d/sewerdress.js); the 2D game draws the light's glow. How many,
  // how far apart and their colour are the agent's, provisional.
  const decor = [], inPoly = (x, y, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const a2 = Q[i], b2 = Q[j]; if ((a2[1] > y) !== (b2[1] > y) && x < (b2[0] - a2[0]) * (y - a2[1]) / (b2[1] - a2[1]) + a2[0]) c = !c; } return c; };
  for (const r of rooms) { const s0 = by[r.id.slice(P.length)]; if (wet(s0.id) || s0.kind === 'drain' || s0.kind === 'steps' || s0.kind === 'nest') continue; let n = 0;
    r.edge_kinds.forEach((k, i) => { if (k !== 'wall') return; const a2 = s0.p[i], b2 = s0.p[(i + 1) % s0.p.length], L = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]); if (L < 4 || J.some(j => j.rooms.includes(s0.id) && along([a2, b2], j))) return;   // (not on a wall shared with another room: a doorway may be there)
      const ux = (b2[0] - a2[0]) / L, uy = (b2[1] - a2[1]) / L, m = Math.max(1, Math.round(L / 7));
      for (let q = 0; q < m; q++) { const t = (q + 0.5) / m * L, x = a2[0] + ux * t, y = a2[1] + uy * t; let nx = uy, ny = -ux; if (!inPoly(x + nx * 0.6, y + ny * 0.6, s0.p)) { nx = -nx; ny = -ny; } if (!inPoly(x + nx * 0.6, y + ny * 0.6, s0.p)) continue;
        decor.push({ id: r.id + '_light_' + (++n), room: r.id, kind: 'light', at: px([x + nx * 0.6, y + ny * 0.6]), radius: 110, colour: '#ffcf8a', a: 0.16 }); } }); }
  // THE WAYS IN AND OUT (THE UNDERGROUND in place of the old Sewers, the owner, 2026-12-07: "Replace for everyone"): the arena's culvert comes out at the West Entrance ("From the Arena", the
  // picture's), a doorway in the back (west) wall of its alcove; the subway's stairs go down from the Subway Exit (the picture's, south-west), a doorway in its north wall. Their partners are the
  // arena's culvert and the subway's stairs up, kept from the old Sewers and pointed here (js/facilitygrow.js undergroundApply). Where each stands is the agent's, provisional. (The picture's
  // channel-bed key that opens the Subway Exit is a later stage, not built: the way is open.)
  const portals = [
    { id: 'portal_underground_arena', room: P + 'west_entrance', rect: [10, 290, 30, 330], arrive: [40, 310], to: 'portal_arena_sewers', label: 'ARENA', kind: 'door', note: 'The culvert back up to the arena, in the back wall of the West Entrance\'s alcove.' },
    { id: 'portal_underground_subway', room: P + 'subway_exit', rect: [400, 1190, 440, 1210], arrive: [420, 1230], to: 'portal_subway_sewers', label: 'SUBWAY', kind: 'stairs_down', note: 'The stairwell door down to the subway, in the Subway Exit\'s north wall.' },
  ];
  // THE BANNED CAVE's hole (docs/SECRET-ROOMS.md §4): secret: nothing on the screen names it, and it is shut until a METAL creature has cut the roots (js/bannedcave.js; opened for good, js/facilityportals.js portalsOpen)
  portals.push({ id: 'portal_garden_cave', room: P + 'nw_wing', rect: [450, 50, 490, 70], arrive: [470, 80], to: 'portal_cave_garden', label: '', kind: 'door', shut: true, secret: true, note: 'The hole behind the dark roots in the garden\'s north wall, between the old tree and the pond.' },
    { id: 'portal_cave_garden', room: P + 'banned_cave', rect: [450, 30, 490, 50], arrive: [470, 0], to: 'portal_garden_cave', label: 'GRAFT\'S GARDEN', kind: 'door', secret: true, note: 'The way back out, at the foot of the neck.' });
  decor.push({ id: P + 'arena_door', room: P + 'west_entrance', kind: 'portal_door', a: [10, 290], b: [10, 330], colour: '#c08aff', culvert: true, portal: 'portal_underground_arena' },
    { id: P + 'subway_door', room: P + 'subway_exit', kind: 'portal_door', a: [400, 1190], b: [440, 1190], colour: '#ffcc33', portal: 'portal_underground_subway' });
  connections.push({ id: 'conn_garden_cave', rooms: [P + 'nw_wing', P + 'banned_cave'], portal: 'portal_garden_cave' });
  connections.push({ id: 'conn_underground_arena', rooms: ['arena', P + 'west_entrance'], portal: 'portal_underground_arena' }, { id: 'conn_underground_subway', rooms: [P + 'subway_exit', 'subway_platform'], portal: 'portal_underground_subway' });
  // NO WATER CONTROLS (the owner, 2026-12-07: "only have it to where you change the water level [during] a scripted fight"): the switches and the drain's valve are scenery; the water
  // changes only by the FLOOD story (docs/FACILITY-CIRCUIT.md §0, not built). The water controls of 2026-12-07's first build (a Technomancer's mech charge a change) are gone.
  const stations = [];
  const levels = [{ id: BOWL_LV, label: 'sewer bowl', height: +(BASE - STEP - BOWL_DEEP).toFixed(2) }].concat([0, 1, 2].map(l => ({ id: WATER_LV(l), label: 'sewer channel ' + l, height: +(BASE + l * STEP - DEEP).toFixed(2) })).concat([-2, -1, 0, 1, 2, 3].map(l => ({ id: LV(l), label: 'sewer ' + l, height: +(BASE + l * STEP).toFixed(2) }))));
  return { levels, rooms, interiors, portals, openings, connections, ramps, props, stations, floors, decor, decks };
}
function text() { const M = build(), line = o => '        ' + JSON.stringify(o);
  return '// GENERATED by tools/sewerdungeon.js from design/sewer-dungeon/trace.js (docs/SEWER-DUNGEON.md): the sewer dungeon\'s rooms, doorways, flights and water. Do not edit: change the trace and run the tool.\n'
    + 'const SEWER_DUNGEON_MAP = {\n' + Object.keys(M).map(k => '    ' + k + ': [\n' + M[k].map(line).join(',\n') + '\n    ]').join(',\n') + '\n};\n'; }
module.exports = { build, text, OUT: 'js/sewerdungeonmap.js' };
if (require.main === module) { const t = text(); fs.writeFileSync(path.join(ROOT, 'js/sewerdungeonmap.js'), t); const M = build(); console.log('js/sewerdungeonmap.js:', M.rooms.length, 'rooms,', M.portals.length, 'portals,', M.openings.length, 'doorways,', M.ramps.length, 'flights,', M.props.length, 'waters and valves,', M.decor.length, 'lights,', M.decks.length, 'bridges'); }
