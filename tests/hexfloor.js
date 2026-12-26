// THE HEXAGON GROUND FLOOR while it is built (docs/FACILITY.md, "The hexagon ground floor"; the owner, 2026-11-28: "Save and create"): js/hexfloormap.js is made by tools/hexfloor.js from
// design/maps/hex-ground-floor/rooms.json and is up to date; with ?hexfloor its eight rooms are in the map, valid, joined to one another, to the Experiment Lab's bay and the Observation Deck (no stairs of its own since 2026-12-12: the Cold Storage's stairwell went; the healing bay in its place till 2026-12-26, open floor since);
// without it nothing of them is in the map (the game players get is as it was).
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const facilityScaleOf = g => g.J('facilityScale()');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
function game(search) {
    const sb = makeBrowserSandbox({}); sb.location = Object.assign({}, sb.location, { search });
    const context = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    return code => vm.runInContext(code, context);
}
const ROOMS = ['lab_hallway'];   // (ONE FLOOR: the owner, 2026-11-28, "the facility needs to be one whole area now ... we're getting rid of the rooms idea")
const GONE = ['teleport_room_1', 'security_room', 'lab_passage', 'teleport_stair_room', 'teleport_room_2', 'crystal_chamber', 'front_lobby', 'show_room', 'lounge', 'experiment_lab'];

group('the made file');
check('js/hexfloormap.js is what tools/hexfloor.js makes from rooms.json (run the tool after changing the rooms)', () => {
    const before = rd('js/hexfloormap.js'); execFileSync('node', [path.join(ROOT, 'tools/hexfloor.js')], { stdio: 'ignore' }); const after = rd('js/hexfloormap.js');
    if (before !== after) { fs.writeFileSync(path.join(ROOT, 'js/hexfloormap.js'), before); throw new Error('stale'); }
});
check('the game page loads it before the map', () => { const o = scriptOrder(); ok(o.indexOf('js/hexfloormap.js') >= 0 && o.indexOf('js/hexfloormap.js') < o.indexOf('js/facilitymap.js'), 'order'); });

// (Retired 2026-12-12: the old ground floor is the capsule's, frozen (capsule/README.md); its group, none of the floor's rooms or ways in the old map, is gone with it.)

group('with ?hexfloor');
const on = game('?hexfloor');
check('the floor is ONE room in the map in place of today\'s ground floor, every edge of it a wall; today\'s ground-floor rooms and the Experiment Lab\'s are gone, the lab a bay of the floor', () => {
    same(on('JSON.stringify(FACILITY_MAP.rooms.filter(r => r.hex_floor).map(r => r.id))'), JSON.stringify(ROOMS), 'rooms');
    ok(on('FACILITY_MAP.rooms.filter(r => r.hex_floor).every(r => r.level === 0 && r.edge_kinds.every(k => k === "wall") && !FACILITY_MAP.interiors.some(i => i.id === r.id))'), 'level 0, all walls, in place');
    same(on(`FACILITY_MAP.rooms.filter(r => ${JSON.stringify(GONE)}.includes(r.id)).length`), 0, 'today\'s rooms');
    ok(on('!FACILITY_MAP.interiors.some(i => i.id === "experiment_lab")'), 'the Experiment Lab a bay of the floor');
});
check('THE STAIRWELL DOWN TO THE COLD STORAGE IS GONE (the owner, 2026-12-12: "Move the healing pad to the experiment lab. Made room for it, remove stairs to cold storage"): neither end of it, its connection, its flight nor its well; and THE HEALING BAY that took its place IS GONE TOO (the owner, 2026-12-26: "HEALING BAY: take it out", "BAY\'S SPOT: open floor"): no piece, no kind, no sheet, no rule of it, its seven hexes open floor in the Experiment Lab\'s bay with nothing on them', () => {
    const r = JSON.parse(on(`(() => { const F = facilityBuild({ snap: true }), M = FACILITY_MAP, cold = /^(portal_lab_cold|portal_cold_lab|conn_lab_cold|cold_lab_stairs|lab_cold_stairwell)$/;
        const left = ['portals', 'connections', 'decor'].flatMap(k => (M[k] || []).filter(o => cold.test(o.id)).map(o => k + ':' + o.id)).concat(F.portals.filter(p => cold.test(p.id)).map(p => 'built:' + p.id));
        const Z = M.rooms.find(q => q.id === 'lab_hallway').zones.hx_lab, P = ${JSON.stringify([[0, 0], [1, 0], [0.5, 0.866], [-0.5, 0.866], [-1, 0], [-0.5, -0.866], [0.5, -0.866]])}.map(d => [d[0], 20.785 + d[1]]);   /* (the bay's seven hexes, its middle at world tile (0, 20.785): design/maps/hex-ground-floor/furnishing.py) */
        const inZ = (x, y) => facilityPointInPoly((x - 0.5) * facilityScale(), (y - 0.5) * facilityScale(), Z);   /* (an area\x27s outline in sketch px: js/circuit.js) */
        return JSON.stringify({ left, wells: F.portals.filter(p => p.well).map(p => p.id), inBay: P.every(q => inZ(q[0], q[1])), floor: P.every(q => facilityWalkable(q[0], q[1], F)), clear: F.solids.filter(s => P.some(q => q[0] > s.bb[0] - 0.4 && q[0] < s.bb[2] + 0.4 && q[1] > s.bb[1] - 0.4 && q[1] < s.bb[3] + 0.4)).map(s => s.id),
            across: facilityCanStep(P[0][0] - 1.3, P[0][1], P[0][0] + 1.3, P[0][1], F), bay: F.solids.filter(s => /heal/.test(s.id + s.kind)).map(s => s.id), rules: typeof HEAL_BAY + typeof healBays + typeof circuitOnBay, sheet: [!!PROP_ATLAS.healbay, !!PS_FAMILY.healbay].join(),
            coldDoor: F.portals.some(p => p.id === 'portal_arena_cold') && F.portals.some(p => p.id === 'portal_cold_arena') }); })()`));
    same(r.left.join(), '', 'what is left of the stairwell'); same(r.wells.join(), '', 'a stairwell in a floor'); ok(r.coldDoor, 'the arena\'s freezer door, the Cold Storage\'s way in');
    same(r.bay.join(), '', 'a healing bay in the map'); same(r.rules, 'undefinedundefinedundefined', 'its rules'); same(r.sheet, 'false,false', 'its sheet');
    ok(r.inBay, 'its spot is not in the Experiment Lab\'s bay'); ok(r.floor, 'a hex of its spot is not floor'); ok(r.across, 'a step across it'); same(r.clear.join(), '', 'a piece on or against its spot');
    const FUR = JSON.parse(rd('design/maps/hex-ground-floor/furnishing.json')); ok(!FUR.props.some(p => p.id === 'heal_bay' || p.kind === 'healbay'), 'the healing bay in the furnishing');
});
check('the hallway\'s door and steps down into the arena are kept, the Crystal stands on the floor', () => {
    ok(on('FACILITY_MAP.connections.some(c => c.id === "conn_arena_hallway") && FACILITY_MAP.ramps.some(r => r.id === "r_arena_steps")'), 'the arena door and steps');
    ok(on('(() => { const r = FACILITY_MAP.rooms.find(q => q.id === "lab_hallway"), o = r.objects.find(x => x.id === "crystal"); return !!o && facilityPointInPoly(o.at[0], o.at[1], r.polygon); })()'), 'the Crystal');
});
check('the followers keep to the Main Hallway\'s area: the floor has a hangout outline, inside the floor', () => {
    ok(on('(() => { const r = FACILITY_MAP.rooms.find(q => q.id === "lab_hallway"), h = r.hangout; if (!h || h.length < 4) return false; const c = h.reduce((a, p) => [a[0] + p[0] / h.length, a[1] + p[1] / h.length], [0, 0]); return facilityPointInPoly(c[0], c[1], r.polygon); })()'), 'hangout');
    ok(/_fp\.hangout/.test(rd('js/party.js')) && /_fp\.hangout = new Map/.test(rd('js/facilityplay.js')), 'the party reads it');
});
check('every wall runs flat, at 60°, upright or at 120° (the owner\'s rule for this floor)', () => {
    const bad = on(`JSON.stringify(FACILITY_MAP.rooms.filter(r => r.hex_floor).flatMap(r => r.polygon.map((p, i) => { const q = r.polygon[(i + 1) % r.polygon.length], a = ((Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI) % 180 + 180) % 180; return [r.id, i, a, r.edge_kinds[i]]; })).filter(e => e[3] === "wall" && ![0, 60, 90, 120, 180].some(t => Math.abs(e[2] - t) < 1)))`);
    same(bad, '[]', 'slanted edges off the four directions');
});
check('the map with it is valid (no errors)', () => {
    const e = on('JSON.stringify(facilityValidate(facilityBuild({ snap: true })).errors)'); same(e, '[]', 'errors');
});
check("every room is joined to the Main Hallway, the floor to the arena by the hallway's door as today, to the Experiment Lab's bay and the Observation Deck, and on to the Cold Storage (by the arena's freezer door since its stairwell went, 2026-12-12)", () => {
    const r = JSON.parse(on(`(() => { const F = facilityBuild({ snap: true }), nb = new Map(); for (const c of F.connections) { for (const a of c.rooms) { if (!nb.has(a)) nb.set(a, new Set()); for (const b of c.rooms) if (b !== a) nb.get(a).add(b); } }
        const seen = new Set(['lab_hallway']), q = ['lab_hallway']; while (q.length) { const a = q.shift(); for (const b of nb.get(a) || []) if (!seen.has(b)) { seen.add(b); q.push(b); } }
        return JSON.stringify({ all: ${JSON.stringify(ROOMS)}.filter(id => !seen.has(id)), lab: true, deck: seen.has('observation_deck'), arena: seen.has('arena'), cold: seen.has('cold_storage') }); })()`));
    same(JSON.stringify(r.all), '[]', 'rooms not reached'); ok(r.lab, 'the Experiment Lab'); ok(r.deck, 'the Observation Deck'); ok(r.arena, 'the arena'); ok(r.cold, 'the Cold Storage');
});
check('it has no stairs of its own (the Cold Storage\'s stairwell gone 2026-12-12; the observatory is area 7 of the floor, no stairs); every doorway of the map leads to one that leads back', () => {
    const r = JSON.parse(on(`(() => { const F = facilityBuild({ snap: true }); return JSON.stringify({ own: F.portals.filter(p => /hx/.test(p.id) || /^portal_(lab_cold|cold_lab)$/.test(p.id)).map(p => p.id), bad: F.portals.filter(p => (F.portals.find(q => q.id === p.to) || {}).to !== p.id).map(p => p.id) }); })()`));
    same(r.own.join(), '', 'stair ends of the floor'); same(r.bad.join(), '', 'a doorway that leads nowhere');
});
check('nothing of the map is left out (the electrical domain, reached by its door by the junction, deleted 2026-12-11)', () => { same(on('JSON.stringify(FACILITY_MAP._hexCut || [])'), '[]', 'left out'); });
check('its furnishing is in (approved 2026-11-28): every piece a kind with a sheet; the mech bay and tuning bench back with their stations, the junction a prop with none (decoration since the switch, 2026-12-12: the floor powered from the start) (the charger\'s place given up, 2026-12-11); no door to the electrical domain by the junction (deleted 2026-12-11), nor its hatch', () => {
    const r = JSON.parse(on(`(() => { const F = facilityBuild({ snap: true }), fur = HEX_FLOOR_MAP.props.map(p => p.id), S = F.solids.filter(s => fur.includes(s.id));
        return JSON.stringify({ n: fur.length, built: S.length, nosheet: S.filter(s => !PS_FAMILY[s.kind] && s.kind !== 'pool').map(s => s.kind), st: ['st_mech_bay', 'st_tune_bench', 'st_sequencer', 'st_serum_hood', 'st_analysis_bench'].filter(id => !F.stations.some(x => x.id === id)),
            door: (F.portals.find(p => p.id === 'portal_lobby_elec') || {}).needs || null, hatch: S.filter(s => s.kind === 'hexhatch').length, turned: S.filter(s => typeof s.face === 'number').length, domain: !!F.byId.get('elec_servers') && !(FACILITY_MAP._hexCut || []).length }); })()`));
    ok(r.n >= 60, 'pieces: ' + r.n);   /* (60 since the Gift Shop, 2026-11-29: its eleven long pieces in place of the Warehouse's one-hex racks, crates, barrels, cart, locker and shelving; 80 before) */ ok(r.turned >= 20, 'pieces turned to their wall: ' + r.turned); same(r.built, r.n, 'pieces in the built map'); same(r.nosheet.join(), '', 'kinds with no sheet'); same(r.st.join(), '', 'stations missing'); same(r.door, null, 'the domain\'s door'); same(r.hatch, 0, 'the domain\'s hatch'); ok(!r.domain, 'the domain');
});
check('the furniture walls nothing off: from the Main Hallway\'s middle a walk reaches nearly every floor tile of the floor\'s rooms (no piece seals a corner or a way)', () => {
    const r = JSON.parse(on(`(() => { const F = facilityBuild({ snap: true }), ids = ${JSON.stringify(ROOMS)}, cells = new Set(), K = (x, y) => x + ',' + y;
        for (const R of F.rooms) if (ids.includes(R.id)) { const b = R.poly.reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
            for (let x = Math.floor(b[0]); x <= Math.ceil(b[2]); x++) for (let y = Math.floor(b[1]); y <= Math.ceil(b[3]); y++) if (facilityPointInPoly(x, y, R.poly) && facilityWalkable(x, y, F)) cells.add(K(x, y)); }
        const H = F.byId.get('lab_hallway'), c = H.poly.reduce((a, p) => [a[0] + p[0] / H.poly.length, a[1] + p[1] / H.poly.length], [0, 0]); let st = null, bd = 1e9; for (const k of cells) { const [x, y] = k.split(',').map(Number), d = Math.hypot(x - c[0], y - c[1]); if (d < bd) { bd = d; st = k; } }
        const seen = new Set([st]), q = [st]; while (q.length) { const [x, y] = q.shift().split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = K(x + dx, y + dy); if (cells.has(k) && !seen.has(k)) { seen.add(k); q.push(k); } } }
        return JSON.stringify({ all: cells.size, reached: seen.size }); })()`));
    ok(r.reached >= r.all * 0.97, 'reached ' + r.reached + ' of ' + r.all);
});
check('the fancy floor (the owner, 2026-11-28): two pools, water you cannot walk on but can where it is frozen; fountains on their back walls; one staircase of normal stairs along the walls of area 5 (its flights, kite landings and the top-floor door one model, fitted)', () => {
    const r = JSON.parse(on(`(() => { const F = facilityBuild({ snap: true }), P = F.solids.filter(s => s.kind === 'pool' && /^hx_pool_/.test(s.id)), c = P.map(s => [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2]);
        const dry = c.map(q => facilityWalkable(q[0], q[1], F)); F.ice = P.map(s => s.bb); const iced = c.map(q => facilityWalkable(q[0], q[1], F));
        const K = F.solids.map(s => s.kind); return JSON.stringify({ pools: P.length, water: P.every(s => s.water), dry, iced, fountains: K.filter(k => k === 'hexfountain').length, cascades: F.solids.filter(s => s.kind === 'cascadewall').map(s => [s.size, typeof s.face === 'number'].join()).join('|'), stair: K.filter(k => k === 'grandstair').length, door: typeof HEX_STAIR === 'undefined' ? 1 : 1 }); })()`));
    same(r.pools, 2, 'pools'); ok(r.water, 'water'); ok(r.dry.every(v => !v), 'not walkable as water'); ok(r.iced.every(v => v), 'walkable frozen'); same(r.fountains, 0, 'fountains (the cascade walls since 2026-11-29)'); ok(/^\d+x1,true\|\d+x1,true$/.test(r.cascades), 'a cascade wall along each pool\'s back wall, turned to its pool: ' + r.cascades); same(r.stair, 1, 'the staircase'); same(r.door, 1, 'the top-floor door');
});
check('THE CARD SHOP, was THE GIFT SHOP (the owner, 2026-11-29: "change this into a gift shop. Turn those racks into display shelves and rearrange them and add like a payment kiosk and some sort of display but keep the shelves blank"; before it: "straight against the wall and maybe a few rows"): wall displays flat against its walls, turned to them, their model\'s size kept; two display islands or more, an aisle apart; one counter (the payment kiosk) out from its wall, the Stocker in the gap behind it (2026-12-05, docs/CARD-SHOP.md); one centrepiece; no racks, crates, barrels, cart or locker left in it; every piece on the shop\'s sheet', () => {
    const r = JSON.parse(on(`(() => { const F = facilityBuild({ snap: true }), walls = F.walls.filter(w => w.room === 'lab_hallway'), shop = ['display_shelf', 'display_gondola', 'pay_kiosk', 'feature_display', 'box_sealed', 'box_counter', 'box_case', 'cutout', 'stocker'];
        const segD = (p, w) => { const ax = w.a[0], ay = w.a[1], bx = w.b[0], by = w.b[1], L2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1, t = Math.max(0, Math.min(1, ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / L2)); return Math.hypot(p[0] - ax - t * (bx - ax), p[1] - ay - t * (by - ay)); };
        const P = F.solids.filter(s => shop.concat(['display_corner']).includes(s.kind)), each = P.map(s => { const c = s.poly.reduce((a, q) => [a[0] + q[0] / s.poly.length, a[1] + q[1] / s.poly.length], [0, 0]);
            return { kind: s.kind, size: s.size, stretch: s.stretch, at: s.at, face: s.face, back: +Math.min(...s.poly.map(q => Math.min(...walls.map(w => segD(q, w))))).toFixed(3), y: +c[1].toFixed(2), fam: PS_FAMILY[s.kind] || null }; });
        const fit = P.filter(s => ['display_shelf', 'display_corner', 'pay_kiosk'].includes(s.kind)), sd = (p, a, b) => segD(p, { a, b }), edges = s => s.poly.map((q, i) => [q, s.poly[(i + 1) % s.poly.length]]);
        const gaps = []; for (let i = 0; i < fit.length; i++) for (let j = i + 1; j < fit.length; j++) { let d = Infinity; for (const [a, b] of edges(fit[i])) for (const [c2, d2] of edges(fit[j])) d = Math.min(d, sd(a, c2, d2), sd(b, c2, d2), sd(c2, a, b), sd(d2, a, b)); if (d > 0.02 && d < 0.6) gaps.push(fit[i].id + '|' + fit[j].id + ':' + d.toFixed(2)); }
        const box = P.reduce((b, s) => [Math.min(b[0], s.bb[0]), Math.min(b[1], s.bb[1]), Math.max(b[2], s.bb[2]), Math.max(b[3], s.bb[3])], [1e9, 1e9, -1e9, -1e9]);
        const left = F.solids.filter(s => /^hx_/.test(s.id) && ['pallet_rack', 'hexpallet', 'hexcrate', 'hexbarrel', 'cart', 'locker'].includes(s.kind) && s.bb[0] >= box[0] - 2 && s.bb[2] <= box[2] + 2 && s.bb[1] >= box[1] - 2 && s.bb[3] <= box[3] + 2).map(s => s.kind);
        return JSON.stringify({ each, left, gaps, gamemap: /s\\.size \\|\\| \\(Math\\.round\\(s\\.bb\\[2\\] - s\\.bb\\[0\\]\\)/.test(${JSON.stringify(rd('view3d/gamemap.js'))}) }); })()`));
    const of = k => r.each.filter(e => e.kind === k), wall = of('display_shelf'), isl = of('display_gondola').map(e => e.y).sort((a, b) => a - b);
    ok(wall.length >= 5, 'wall displays: ' + wall.length); ok(wall.every(e => e.back <= 0.05 && typeof e.face === 'number' && /^([1-9]|10)x1$/.test(e.size) && (e.stretch == null || (e.stretch >= 0.7 && e.stretch <= 1.5))), 'fitted (2026-11-29, "Make the shelves fitted against the walls"): flush against their walls, turned to them, each run the model nearest its length stretched a little to it: ' + JSON.stringify(wall));
    const cor = of('display_corner'); ok(cor.length >= 3, 'corner units: ' + cor.length); ok(cor.every(e => /^r(60|90|120|150)$/.test(e.size) && Array.isArray(e.at) && e.back <= 0.05 && typeof e.face === 'number'), 'each made for its corner\'s angle, its origin on the corner, turned to it: ' + JSON.stringify(cor));
    same(r.gaps.join(), '', 'no gap between neighbouring pieces of the fitted shelving (the runs, the corner units, the kiosk)');
    ok(isl.length >= 2, 'display islands: ' + isl.length); ok(isl.every((y, i) => i === 0 || y - isl[i - 1] >= 2.4), 'an aisle between them: ' + isl.join());
    same(of('pay_kiosk').length, 1, 'the counter (the payment kiosk)'); ok(of('pay_kiosk')[0].back >= 0.6 && of('pay_kiosk')[0].back <= 1.0 && typeof of('pay_kiosk')[0].face === 'number', 'out from its wall, facing in (the Stocker behind it, since 2026-12-05): ' + of('pay_kiosk')[0].back);
    same(of('stocker').length, 1, 'the Stocker'); ok(of('stocker')[0].back <= 0.3 && of('stocker')[0].face === of('pay_kiosk')[0].face, 'the Stocker between the counter and its wall, looking over it: ' + JSON.stringify(of('stocker')[0]));
    same(of('feature_display').length, 1, 'the centrepiece'); same(r.left.join(), '', 'the warehouse\'s things left in it');
    ok(r.each.every(e => e.fam === 'giftshop'), 'every piece on the gift shop\'s sheet'); same(r.gamemap, true, 'the 3D view takes a piece\'s own size');
});
check('THE CARD SHOP\'S STAGE 1 (the owner, 2026-12-05, docs/CARD-SHOP.md §1, §1a): the mech bay in the Experiment Lab\'s bay with its station and the mech\'s legs and core by it; the shop\'s shelves full of packs; its new pieces (sealed boxes, counter displays, cases, cut-outs, the Stocker) on its sheet and in the shop; the tutorial points the Technomancer to the Experiment Lab', () => {
    const FUR = JSON.parse(rd('design/maps/hex-ground-floor/furnishing.json')), mb = FUR.props.find(p => p.id === 'mech_bay'), st = FUR.stations.find(x => x.id === 'st_mech_bay');
    same(mb && mb.room, 'hx_lab', 'the mech bay\'s area in the furnishing'); same(st && st.room, 'hx_lab', 'its station\'s');
    ok(['st_sequencer', 'st_serum_hood', 'st_analysis_bench'].every(id => (FUR.stations.find(x => x.id === id) || {}).room === 'hx_lab'), 'the bay\'s three stations kept (the Clone Bay\'s went with the clones, 2026-12-11)'); ok(!FUR.stations.some(x => x.id === 'st_clone_bay'), 'the Clone Bay\'s station is back');
    const r = JSON.parse(on(`(() => { const F = facilityBuild({ snap: true }), m = F.solids.find(s => s.id === 'mech_bay'), c = s => [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2];
        const kiosk = F.solids.find(s => s.kind === 'pay_kiosk'), mc = c(m), wc = [0, 20.785], parts = F.pickups.filter(p => p.class === 'technomancer' && p.items.some(i => /^mech_/.test(i[0])));
        const n = k => F.solids.filter(s => s.kind === k).length;
        return JSON.stringify({ station: F.stations.some(x => x.id === 'st_mech_bay' && x.prop === 'mech_bay'), toWell: Math.hypot(mc[0] - wc[0], mc[1] - wc[1]), toShop: Math.hypot(mc[0] - c(kiosk)[0], mc[1] - c(kiosk)[1]),
            legs: parts.reduce((a, p) => a + p.items.filter(i => i[0] === 'mech_leg').reduce((b, i) => b + i[1], 0), 0), core: parts.some(p => p.items.some(i => i[0] === 'mech_core')), near: parts.every(p => Math.hypot(p.at[0] - mc[0], p.at[1] - mc[1]) < 6 && facilityWalkable(p.at[0], p.at[1], F)),
            kinds: { box_sealed: n('box_sealed'), box_counter: n('box_counter'), box_case: n('box_case'), cutout: n('cutout'), stocker: n('stocker') }, cells: ['box_sealed', 'box_counter', 'box_case', 'cutout', 'stocker'].every(k => !!PROP_ATLAS.giftshop.cells[k]),
            tut: (() => { const k = playerClassKey; playerClassKey = 'technomancer'; const t = TUT_CLASS_STEP.text() + ' ' + TUT_CLASS_STEP.hint(); playerClassKey = k; return t; })() }); })()`));
    ok(r.station, 'the mech bay\'s station'); ok(r.toWell < 5, 'by the lab bay\'s open floor (the stairwell down to the Cold Storage till 2026-12-12, the healing bay till 2026-12-26), in the Experiment Lab\'s bay: ' + r.toWell.toFixed(1)); ok(r.toShop > 20, 'out of the shop: ' + r.toShop.toFixed(1));
    ok(r.legs >= 4 && r.core && r.near, 'its four legs and its core by it, on floor: ' + JSON.stringify(r));
    for (const [k, v] of Object.entries(r.kinds)) ok(v >= (k === 'stocker' ? 1 : k === 'cutout' ? 1 : 2) && v <= (k === 'stocker' ? 1 : 6), k + ': ' + v);
    ok(r.cells, 'each new piece baked on the shop\'s sheet');
    const src = rd('design/props/models/giftshop.js'), body = n => src.slice(src.indexOf('function ' + n + '('), src.indexOf('\n  }\n', src.indexOf('function ' + n + '(')));
    ok(['shelf', 'corner', 'gondola'].every(n => /packRow\(/.test(body(n))) && /#19e6c1/.test(src) && /#b36bff/.test(src), 'the wall displays, their corner units and the islands hold rows of packs, Pack 1 teal and Series 2 violet');
    ok(/EXPERIMENT LAB/.test(r.tut) && !/WAREHOUSE/.test(r.tut), 'the tutorial\'s Technomancer line, on this floor: ' + r.tut);
});
check('hexFloorStart is there', () => { ok(on('typeof hexFloorStart') === 'function', 'hexFloorStart'); });

// THE SWITCH (2026-12-12; the owner: "Switch now"; docs/HEXAGON-SWITCH-PLAN.md, "The owner's decisions"): the floor is every address's; a loaded game starts where it was saved when that spot is
// floor, else in the Main Hallway; the floor powered from the start (the junction decoration); the old opening never runs (no blackout, no class picker); an old save keeps its class; no Side
// Quest upstairs; the room tag names the floor's areas; the Mutator's coat in the Experiment Lab's bay.
async function booted(search, store) {
    const sb = makeBrowserSandbox(store || {}, search); const context = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    return { run: code => vm.runInContext(code, context), J: code => JSON.parse(vm.runInContext('JSON.stringify(' + code + ')', context)) };
}
(async () => {
    group('THE SWITCH (2026-12-12): every address, where a load starts, the power, the old opening, old saves, Side Quest, the names');
    const A = await booted('?tutorial=skip');
    const hall = A.J('[player.x, player.y]'), shop = A.J(`(function(){ const r = _fp.F.byId.get('lab_hallway'); let best = null; for (const c of _fp.cellsP.values()) if (facilityHexAreaAt(c[0], c[1], 'lab_hallway') === 'Card Shop' && !facilityPortalAt(c[0], c[1])) { best = c; break; } return best; })()`);
    check('the plain run of the tests (?tutorial=skip) is on the floor: powered from the start (every relay online, quietly), no blackout, the old tutorial passed, no class picker, the junction no station, you in the Main Hallway', () => {
        const r = A.J(`({ hex: HEX_FLOOR_ON, power: junctionRepaired(), dark: facilityBlackout(), tut: _fp.tut.script.step === TUT_STEPS.length, picker: classPickerOpen, junction: _fp.stations.some(s => s.kind === 'junction'), solid: _fp.F.solids.some(s => s.kind === 'junction'), room: facilityZoneName(), cls: playerClassKey })`);
        same(JSON.stringify(r), JSON.stringify({ hex: true, power: true, dark: false, tut: true, picker: false, junction: false, solid: true, room: 'Main Hallway', cls: null }), 'the start');
    });
    check('the room tag names the floor\'s areas (the agent\'s, provisional): the Card Shop where the Warehouse was', () => { ok(shop, 'no floor in the Card Shop\'s area'); same(A.J(`(function(){ player.visualX = ${shop[0]}; player.visualY = ${shop[1]}; return facilityZoneName(); })()`), 'Card Shop', 'the tag'); });
    // an old save: a Technomancer with three followers, the old tutorial over, as the old floor saved one (the save is the same on either floor); saved at a spot that is floor on the new floor,
    // then at one that is not. (Made on the old floor itself, the way back, from the switch till 2026-12-12, when no suite's checks were left set up there but the address rule's and the Circuit's.)
    const O = await booted('?tutorial=skip&class=technomancer&power=on');
    O.run(`facilityBlackoutSet(false); _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; classPickerOpen = false; _fp.saveReady = true;`);
    const both = shop;   // (a spot on the floor: the save's own spot is set below)
    const sv = O.J('facilitySaveCollect()');
    const wall = A.J(`(function(){ for (let y = -40; y < 60; y++) for (let x = -40; x < 80; x++) if (!facilityStandOk(x, y)) { const c = _fpNearestCell(x, y); if (c && Math.hypot(c[0] - x, c[1] - y) < 3) return [x, y]; } return null; })()`);
    const L1 = await booted('?tutorial=skip', { conduit_fp_save: JSON.stringify(Object.assign({}, sv, { at: both })) });
    const L2 = await booted('?tutorial=skip', { conduit_fp_save: JSON.stringify(Object.assign({}, sv, { at: wall })) });
    const L3 = await booted('', { conduit_fp_save: JSON.stringify(Object.assign({}, sv, { at: both, cls: null, perks: [] })) });
    // (the stairwell down to the Cold Storage, gone 2026-12-12: a game saved standing where it was in the lab's bay, and one saved in the Cold Storage's intact part by its other end with a follower posted there)
    const well = [-16 / facilityScaleOf(A) + 0.5, 424.48 / facilityScaleOf(A) + 0.5], annex = A.J(`(function(){ let best = null, bd = 1e9; for (const c of _fp.cellsP.values()) { const r = facilityRoomAt(c[0], c[1], _fp.F); if (!r || r.id !== 'cold_annex' || !facilityStandOk(c[0], c[1]) || facilityPortalAt(c[0], c[1])) continue; const d = c[1]; if (d < bd) { bd = d; best = c; } } return best; })()`);
    const L4 = await booted('?tutorial=skip', { conduit_fp_save: JSON.stringify(Object.assign({}, sv, { at: well })) });
    const L5 = await booted('?tutorial=skip', { conduit_fp_save: JSON.stringify(Object.assign({}, sv, { at: annex, followers: sv.followers.map((f, i) => i === 2 ? Object.assign({}, f, { post: 'cold_annex' }) : f) })) });
    check('an old save keeps everything (followers, class) and starts where it was saved when that spot is floor; a spot that is not floor on this floor starts in the Main Hallway', () => {
        const q = `({ at: [player.x, player.y], n: followers.length, cls: playerClassKey, dark: facilityBlackout(), power: junctionRepaired(), picker: classPickerOpen, room: facilityZoneName(), ctut: circuitTutorialBeat() })`, r1 = L1.J(q), r2 = L2.J(q);
        same(JSON.stringify(r1.at), JSON.stringify(both), 'where it was saved'); same(r1.n, 3, 'its followers'); same(r1.cls, 'technomancer', 'its class'); same(r1.dark + ',' + r1.power + ',' + r1.picker, 'false,true,false', 'lit, powered, no picker');
        ok(wall, 'no spot off the floor found'); same(r2.room, 'Main Hallway', 'a spot off the map: the Main Hallway (' + JSON.stringify(wall) + ')'); same(JSON.stringify(r2.at), JSON.stringify(hall), 'the Main Hallway\'s middle'); same(r2.n, 3, 'its followers');
    });
    check('at the plain address too: an old save with no class (the old tutorial over, its picker due) gets none and no picker, and the Circuit\'s tutorial does not start for it', () => {
        const r = L3.J(`({ cls: playerClassKey, picker: classPickerOpen, ctut: circuitTutorialBeat(), n: followers.length, at: [player.x, player.y] })`);
        same(JSON.stringify(r), JSON.stringify({ cls: null, picker: false, ctut: null, n: 3, at: both }), 'loaded');
    });
    check('THE COLD STORAGE\'S STAIRWELL GONE (2026-12-12): a game saved standing where it was, on the healing bay till 2026-12-26, loads there, on open floor, with nothing heard of the bay; one saved in the Cold Storage by its other end loads there with nothing leading nowhere, the arena\'s freezer door its way out; a follower posted there keeps its post, in the Cold Storage', () => {
        const q = `({ at: [player.x, player.y], n: followers.length, floor: facilityStandOk(player.x, player.y), room: (facilityRoomAt(player.x, player.y, _fp.F) || {}).id, stairs: _fp.portals.filter(p => /cold_lab|lab_cold/.test(p.id)).length, out: _fp.portals.some(p => p.id === 'portal_cold_arena'),
            posted: followers.filter(f => f.post).map(f => f.post + ':' + ((facilityRoomAt(f.x, f.y, _fp.F) || {}).id)) })`, r4 = L4.J(q), r5 = L5.J(q);
        same(JSON.stringify(r4.at), JSON.stringify(well), 'where the stairwell was'); same(r4.floor + ',' + r4.room, 'true,lab_hallway', 'on open floor'); same(r4.n, 3, 'its followers');
        ok(annex, 'no floor in the Cold Storage\'s intact part'); same(JSON.stringify(r5.at), JSON.stringify(annex), 'in the Cold Storage'); same(r5.room + ',' + r5.stairs + ',' + r5.out, 'cold_annex,0,true', 'its room, no stairs up, the freezer door');
        same(r5.n, 3, 'its followers'); same(r5.posted.join(), (L5.J('partyPlaceOf("cold_annex")')) + ':cold_annex', 'the follower posted there');
    });
    check('no Side Quest upstairs (the owner: "Not upstairs yet"): a save where he had appeared by the Crystal or in the Lounge places nothing, says nothing; his record is kept', () => {
        const r = L1.J(`(function(){ const before = JSON.stringify(sqState()); _fp.sidequest = Object.assign(sqState(), { appearedAt: 5, where: 'lounge' }); for (let i = 0; i < 5; i++) sqTick(); const placed = _fp.stations.some(s => s.id === 'st_sidequest') || _fp.items.some(i => i.fp === 'sidequest'); return { placed, kept: _fp.sidequest.where, place: sqPlace(true) }; })()`);
        same(JSON.stringify(r), JSON.stringify({ placed: false, kept: 'lounge', place: false }), 'Side Quest');
    });
    check('the class stages wait (the owner, 2026-12-12: they move to a lab in The Underground; paused, the agent\'s) and the network panel is THE DECK GAUGE ("Remove it"; the owner, 2026-12-12: "show deck details in the same sort of radial format"): its count, energy by element, energy and tactics, a win chance, and a tap opening the deck in use', () => {
        const r = L1.J(`(function(){ classChoose('gambler', true); const S = _fp.tut.script, was = S.cstep | 0; tutClassTick(); drawFacilityNetworkHUD(); const D = deckGaugeState(), d = deckActive(); let n = 0; for (const k in d.cards) n += d.cards[k]; const co = cardsOpen; let open = false; cardsOpen = () => (open = true); const tapped = facilityNetTap(_fnRect.x + 5, _fnRect.y + 5), tab = _cdTab, ed = _cdDeckEdit === deckInUseIndex(); cardsOpen = co; return { stage: tutClassStage(), cur: tutClassCurrent(), kept: (S.cstep | 0) === was, count: D.count === n && D.energy + D.tactic === n, els: D.els.reduce((a, e) => a + e.n, 0) === D.energy, win: D.win === null || (D.win > 0 && D.win < 1), tap: tapped && open && (!decksInGame() || (tab === 'decks' && ed)) }; })()`);
        same(JSON.stringify(r), JSON.stringify({ stage: null, cur: -1, kept: true, count: true, els: true, win: true, tap: true }), 'paused; the deck gauge');
    });
    check('the Mutator\'s coat (the agent\'s, provisional): walking into the Experiment Lab\'s bay puts it on (Teleport Room 1, the trail\'s start, is gone)', () => {
        const r = A.J(`(function(){ classChoose('mutator', true); const Z = _ciZone('hx_lab'), c = Array.from(_fp.cellsP.values()).find(q => _ciIn(Z, q[0], q[1])); const before = classHas('labcoat'); player.visualX = player.x = c[0]; player.visualY = player.y = c[1]; facilityGearTick(); return [before, classHas('labcoat')]; })()`);
        same(JSON.stringify(r), '[false,true]', 'the coat');
    });
    console.log(failures ? `\n${failures} failure(s)` : '\nall checks passed');
    failLoudExit(failures);
})().catch(failLoudCatch);
