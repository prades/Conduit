// THE FACILITY (js/facilitymap.js = the authored data, js/facility.js = collision, navigation, validation and the inspection map).
// ASKED: authored fixed geometry from the sketch; the outer path is a boundary only (not walkable, in no navigation link); the arena perimeter is real collision;
// nothing invented (no doorway, ramp or shortcut that is not confirmed); a map to look the facility over (its debugging features were taken out); agents cannot walk through the arena walls or use the outer boundary as a route.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
process.on('unhandledRejection', () => {});
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
// The real page: the MAP button, the bar, the drawing (lit pixels on its canvas), the zoom, CLOSE, F3.
const PROBE = `<script>window.addEventListener('load', function(){ setTimeout(async function(){
  var out = { errors: [] }, wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };
  window.addEventListener('error', function(e){ out.errors.push(String(e.message)); }); var ce = console.error; console.error = function(){ out.errors.push(Array.prototype.slice.call(arguments).join(' ')); ce.apply(console, arguments); };
  try {
    gameState.running = true; facilityBlackoutSet(false); if (typeof classPickerClose === 'function') classPickerClose(); classPickerOpen = false; await wait(100);
    var root0 = document.getElementById('facilityInspect'); out.startedClosed = !root0 || !root0.classList.contains('open');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F3' })); await wait(80); var r1 = document.getElementById('facilityInspect'); out.f3 = !!r1 && r1.classList.contains('open');
    var btn = document.getElementById('btnFacility'); out.title = btn.getAttribute('title');
    btn.dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(300);
    var root = document.getElementById('facilityInspect'); out.open = !!root && root.classList.contains('open');
    out.buttons = Array.prototype.slice.call(root.querySelectorAll('.fi-bar button')).map(function(b){ return b.textContent; }); out.layers = root.querySelectorAll('[data-layer]').length; out.oldView = !!document.getElementById('facilityDebug');
    var cv = root.querySelector('canvas'), g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data, lit = 0; for (var i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 120) lit++; out.lit = lit;
    var press = function(label){ var b = Array.prototype.slice.call(root.querySelectorAll('.fi-bar button')).filter(function(x){ return x.textContent === label; })[0]; b.dispatchEvent(new MouseEvent('click', { bubbles: true })); };
    out.z0 = facilityInspect.cam.z; press('+'); out.zoomIn = facilityInspect.cam.z; press('−'); out.zoomOut = facilityInspect.cam.z; press('+'); press('FIT'); out.fit = facilityInspect.cam.z;
    press('✕ CLOSE'); await wait(80); out.closed = !root.classList.contains('open');
  } catch (err) { out.err = String(err && err.stack || err); }
  var pre = document.createElement('pre'); pre.id = '__fi'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
}, 2500); });</script></body>`;
function measure(w, h, query) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fi-')), file = path.join(dir, 'game.html');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => PROBE));
    let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', '--window-size=' + w + ',' + h, '--virtual-time-budget=30000', '--dump-dom', 'file://' + file + (query || '')], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 120000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__fi">([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : undefined;
}

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));

    // Geometry-agnostic helpers (the rooms have been moved before and will be again): where a door is, and what stands beside it.
    run(`globalThis.__door = function (id, F) { F = F || facilityGet(); const o = F.openings.find(x => x.id === id), mx = (o.a[0] + o.b[0]) / 2, my = (o.a[1] + o.b[1]) / 2, h = Math.abs(o.a[1] - o.b[1]) < 1e-6, half = Math.hypot(o.a[0] - o.b[0], o.a[1] - o.b[1]) / 2; return { o, mx, my, h, half }; };
         // a step ACROSS the wall at the door's own middle (s = 0) or one and a half tiles beyond the door's end on side s (+1 or -1): true when a body can go through
         globalThis.__cross = function (id, s, F) { F = F || facilityGet(); const d = __door(id, F), al = s ? s * (d.half + 1.5) : 0, p = (u, v) => d.h ? [d.mx + u, d.my + v] : [d.mx + v, d.my + u]; const a = p(al, -3), b = p(al, 3); return { fwd: facilityCanStep(a[0], a[1], b[0], b[1], F), back: facilityCanStep(b[0], b[1], a[0], a[1], F) }; };
         globalThis.__hp = function () { const F = facilityGet(), L = F.byId.get('lounge'), H = F.byId.get('lab_hallway'), cd = __door('door_crystal_hallway'), ad = __door('door_arena_hallway'), mx = (L.bb[0] + L.bb[2]) / 2, my = (L.bb[1] + L.bb[3]) / 2, ex = (L.bb[2] + H.bb[2]) / 2, ny = (H.bb[1] + L.bb[1]) / 2, sy = (L.bb[3] + H.bb[3]) / 2;
             return { nw: [cd.mx + 3, cd.my], north: [mx, ny], ne: [ex, ny], east: [ex, my], se: [ex, sy], south: [mx, sy], sw: [(H.bb[0] + L.bb[0]) / 2, sy], arenaDoor: [ad.mx, ad.my - 3] }; };`);

    group('THE DATA');
    check('the map is data: every room is an explicit polygon with an id, a level and a status; ids are unique', () => {
        const M = J('FACILITY_MAP'); same(new Set(M.rooms.map(r => r.id)).size, M.rooms.length, 'duplicate ids');
        for (const r of M.rooms) { ok(r.polygon.length >= 3 && r.polygon.every(p => p.length === 2), r.id + ' outline'); ok(typeof r.level === 'number' && r.status, r.id + ' level/status'); }
        for (const id of ['crystal_chamber', 'experiment_lab', 'teleport_room_1', 'teleport_room_2', 'observation_deck', 'arena', 'catwalks', 'nest_area']) ok(M.rooms.some(r => r.id === id), id + ' missing');
        ok(M.scale.px_per_tile > 0, 'no scale');
    });
    check('NOTHING IS INVENTED: only what the user confirmed is a connection (the doors the user listed, and the stair room\'s opening, door and staircase); the rest the sketch suggests is a flagged candidate', () => {
        const M = J('FACILITY_MAP'), sd = o => (o.rooms || []).some(id => /^sd_/.test(id)); M.openings = M.openings.filter(o => !/^open_sd_/.test(o.id)); M.connections = M.connections.filter(c => !sd(c)); M.ramps = M.ramps.filter(r => !/^r_sd_/.test(r.id));   // (THE UNDERGROUND's doorways, flights and ways in, made from its trace: tests/underground.js; the old Sewers' one way in, from the arena, went with them, 2026-12-07)
        same(M.openings.map(o => o.id).sort().join(), 'door_arena_hallway,door_chamber_teleport_1,door_crystal_hallway,door_lab_passage,door_lobby_hallway_east,door_lobby_hallway_west,door_passage_teleport_1,door_security_hallway,door_security_lobby,door_showroom_hallway,door_stair_teleport_2,door_teleport_1_deck,open_cold_annex,open_cold_tunnel,open_lab_stair,open_lounge_east,open_lounge_north,open_nest_brood_t3,open_nest_deep_down,open_nest_deep_t7,open_nest_down,open_nest_t1,open_nest_t1_brood,open_nest_t3_deep,open_nest_t3_t4,open_nest_t4_stream,open_nest_t6,open_nest_t6_burrow,open_nest_t7_larder,open_stair_mouth,open_subway_steps', 'openings (and the Ant Nest\'s twelve mouths since build 2026-11-12a; the subway\'s steps since build 2026-11-15c)'); same(M.connections.length, 36, 'connections (the electrical domain\'s two gone, 2026-12-11; the old Sewers\' two gone with them, 2026-12-07; the Cold Storage\'s ice tunnel\'s two ends since build 2026-11-17h; the subway\'s doorway and steps since build 2026-11-15c; the Ant Nest\'s twelve mouths since build 2026-11-12a; the Experiment Lab\'s staircase since build 2026-11-13a; the Lounge\'s two open sides since build 2026-11-13g; thirteen doors, the Armory\'s two portals, the Cold Storage\'s two, the Sewers\' one, the Ant Nest\'s one, and the electrical domain\'s doorway and steps)'); same(M.ramps.map(x => x.id).join(), 'r_arena_steps,r_deck_door_steps,r_teleport_stairs,r_subway_steps,r_nest_down,r_lab_stair', 'ramps (and the Nest\'s way down since build 2026-11-12a, the Experiment Lab\'s staircase since build 2026-11-13a, the subway\'s steps since build 2026-11-15c)');
        for (const o of M.openings) same(o.position_status, 'approximate', o.id + ' position');
        ok(M.candidates.connections.length >= 3 && M.candidates.ramps.length >= 1, 'candidates were not recorded');
        for (const c of M.candidates.connections) { ok(c.rooms.every(id => M.rooms.some(r => r.id === id)), c.id + ' names a missing room'); ok(c.evidence, c.id + ' has no evidence'); ok(!c.rooms.includes('outer_path'), c.id + ' uses the outer path'); }
        ok(M.unresolved.length >= 5, 'the unresolved list is missing');
    });
    check('the logic file names no room but the arena, and holds no coordinates (the data is separate)', () => {
        const src = rd('js/facility.js'), M = J('FACILITY_MAP');
        for (const r of M.rooms) if (r.id !== 'arena') ok(src.indexOf('"' + r.id + '"') < 0, 'facility.js names ' + r.id);
        ok(rd('js/facilitymap.js').indexOf('function ') < 0, 'logic in the data file');
    });
    check('only the facility\'s own files use the map and its movement helpers (the engine reaches them through js/facilityplay.js)', () => {
        for (const f of fs.readdirSync(path.join(ROOT, 'js'))) if (f !== 'facility.js' && f !== 'facilitymap.js' && f !== 'facilityplay.js' && f !== 'facilitydecor.js' && f !== 'facilitygrow.js') ok(!/facilityCanStep|facilityMove|facilityWalkable|FACILITY_MAP/.test(rd('js/' + f)), f + ' uses the facility');
    });

    group('VALIDATION');
    check('the authored map passes every rule: no overlaps, an outer path in no link, a sealed arena, no unconfirmed route', () => {
        const v = J('facilityValidateCached()'); same(v.errors.length, 0, 'errors: ' + v.errors.join(' | '));
        same(v.info.rooms, 85, 'rooms (the electrical domain\'s two gone, 2026-12-11; THE UNDERGROUND\'s fifty in place of the old Sewers\' one since 2026-12-07; the Cold Storage\'s ice tunnel and intact part since build 2026-11-17h, and the Ant Nest\'s thirteen since build 2026-11-12a, the Catwalk Spur since build 2026-11-12v, the new Experiment Lab since build 2026-11-13a, the subway\'s two since build 2026-11-15c)'); same(v.info.navComponents, 4, 'the rooms form one area through the doors and the doorways (the Ant Nest\'s too, since build 2026-11-07ll; and the Nest\'s shelf on its own since build 2026-11-12a, reached by a REEF climb; the Catwalk Spur on its own since build 2026-11-12v, the same); the blocked-off catwalks stand alone');
        ok(v.warnings.some(w => /unconfirmed/.test(w)), 'the candidates are not reported'); ok(v.warnings.some(w => /^unresolved/.test(w)), 'unresolved items are not reported');
    });

    group('THE ARENA');
    check('every arena edge is a real wall segment, and a body cannot cross any of them in either direction', () => {
        const r = J(`(function(){ const F = facilityGet(), A = F.byId.get('arena'), out = { edges: A.poly.length - A.poly.filter((p, i) => { const q = A.poly[(i + 1) % A.poly.length]; return F.openings.some(o => o.rooms.includes('arena') && _facSegPointDist(o.a, o.b, p[0], p[1]) < 0.06 && _facSegPointDist(o.a, o.b, q[0], q[1]) < 0.06); }).length, walls: F.walls.filter(w => w.room === 'arena').length, crossed: 0, tested: 0 };
            for (let i = 0; i < A.poly.length; i++) { const a = A.poly[i], b = A.poly[(i + 1) % A.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
                if (F.openings.some(o => Math.hypot((o.a[0] + o.b[0]) / 2 - mx, (o.a[1] + o.b[1]) / 2 - my) < 3)) continue;   // the arena's door is in this edge
                for (const s of [1, -1]) { const x0 = mx - nx * 0.6 * s, y0 = my - ny * 0.6 * s, x1 = mx + nx * 0.6 * s, y1 = my + ny * 0.6 * s; out.tested++; if (facilityCanStep(x0, y0, x1, y1)) out.crossed++; } }
            return out; })()`);
        ok(r.walls >= r.edges, 'only ' + r.walls + ' wall pieces for ' + r.edges + ' edges'); same(r.crossed, 0, 'steps through the perimeter (of ' + r.tested + ')');
    });
    check('agent walks from inside the arena, in every direction, never leave it', () => { const v = J('facilityValidateCached()'); ok(v.info.arenaAgents >= 800, 'only ' + v.info.arenaAgents + ' walks');   /* (the arena's walls alone since build 2026-11-07ll: the sketch's open nest area, walked as well before, became the Ant Nest, an interior) */ same(v.info.arenaLeaks, 0, 'leaks'); });
    check('the two circular structures are giant liquid reserves: solid tanks nobody walks through', () => {
        const M = J('FACILITY_MAP'), t = M.props.filter(p => p.shape === 'circle' && p.room === 'arena'); same(t.length, 2, 'reserves');
        ok(t.every(p => p.kind === 'liquid_reserve' && !p.provisional_collision), 'not marked as solid liquid reserves');
        const r = J(`(function(){ const F = facilityGet(); return F.solids.filter(s => s.kind === 'liquid_reserve').map(s => [s.id, !facilityWalkable(s.at[0], s.at[1]), !facilityWalkable(s.at[0] + s.r * 0.9, s.at[1]), facilityCanStep(s.at[0] - s.r - 0.5, s.at[1], s.at[0] + s.r + 0.5, s.at[1])]); })()`);
        ok(r.length === 2 && r.every(x => x[1] && x[2] && x[3] === false), JSON.stringify(r));
    });
    check('THE VATS LEAVE ROOM: a body walks from the arena\'s west side, between the two vats and past them to the right-hand edge', () => {
        const r = J(`(function(){ const F = facilityGet(), sc = facilityScale(), V = F.solids.filter(s => s.kind === 'liquid_reserve'), A = F.byId.get('arena');
            const gap = (a, b) => Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) - a.r - b.r;
            let wall = Infinity; for (const v of V) for (let i = 0; i < A.poly.length; i++) wall = Math.min(wall, _facSegPointDist(A.poly[i], A.poly[(i + 1) % A.poly.length], v.at[0], v.at[1]) - v.r);
            const midY = (V[0].at[1] + V[1].at[1]) / 2, midX = (V[0].at[0] + V[1].at[0]) / 2, west = Math.min(V[0].at[0], V[1].at[0]) - Math.max(V[0].r, V[1].r) - 4, cells = facilityFlood(west, midY, F), has = (x, y) => cells.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.1);
            return { between: gap(V[0], V[1]), wall, eastOfVats: has(Math.max(V[0].at[0], V[1].at[0]) + Math.max(V[0].r, V[1].r) + 3, midY), betweenVats: has(midX, midY), eastEdge: has(A.bb[2] - 3, midY), radius: V.map(v => v.r) }; })()`);
        ok(r.between >= 3, 'only ' + r.between.toFixed(1) + ' tiles between the vats'); ok(r.wall >= 1.8, 'a vat is ' + r.wall.toFixed(1) + ' tiles from the arena wall'); ok(r.radius.every(x => x <= 5), 'the vats are still huge: radius ' + r.radius);
        same(r.betweenVats, true, 'cannot walk between the vats'); same(r.eastOfVats, true, 'cannot reach the right-hand side'); same(r.eastEdge, true, 'cannot reach the right-hand edge');
    });
    check('the arena\'s machine is a semi-truck carrying three missiles, and it is solid', () => {
        const M = J('FACILITY_MAP'), t = M.props.find(p => p.kind === 'semi_truck'); ok(t && t.room === 'arena', 'no semi-truck'); same(t.cargo.length, 1, 'cargo lines'); same(t.cargo[0].type, 'missile', 'cargo'); same(t.cargo[0].count, 3, 'missiles');
        same(J(`(function(){ const s = facilityGet().solids.find(x => x.kind === 'semi_truck'); return !facilityWalkable((s.poly[0][0] + s.poly[2][0]) / 2, (s.poly[0][1] + s.poly[2][1]) / 2); })()`), true, 'a body can stand in the truck');
        ok(!M.props.some(p => p.id === 'arena_machine'), 'the old unlabelled machine is still there');
    });
    check('an agent exactly on a wall line cannot slip along it into the next room', () => {
        const r = J(`(function(){ const F = facilityGet(), w = F.walls.find(w => w.room === 'arena' && w.kind === 'railing_wall'); const mx = (w.a[0] + w.b[0]) / 2, my = (w.a[1] + w.b[1]) / 2; return [facilityWalkable(mx, my), facilityCanStep(mx, my, mx + 1, my)]; })()`);
        same(r[0], false, 'a point on a wall is walkable');
    });

    group('THE ANT NEST: a big egg cavern beyond the arena\'s south rock, an interior (docs/NEST.md)');
    check('it is an interior under the arena, sixteen tiles across and twelve deep (and its tunnel mouth), walled in rock: a flood from its middle covers it and stays in it', () => {
        const M = J('FACILITY_MAP'), N = M.rooms.find(r => r.id === 'nest_area'), I = M.interiors.find(i => i.id === 'nest_area');
        same(N.label, 'Ant Nest', 'its name'); same(N.interior, true, 'an interior'); same(I && I.under, 'arena', 'under the arena'); ok(N.edge_kinds.every(k => k === 'rock' || k === 'rock_low'), 'edge kinds ' + N.edge_kinds);   /* (its west wall a low rim since build 2026-11-12a) */ same(N.edge_kinds.length, N.polygon.length, 'an edge kind for each edge');
        same(M.outer_path, null, 'a separate outer path is still in the data');
        const r = J(`(function(){ const F = facilityGet(), N = F.byId.get('nest_area'), c = [(N.bb[0] + N.bb[2]) / 2, (N.bb[1] + N.bb[3]) / 2], cells = facilityFlood(c[0], c[1], F, 0.5); return { w: N.bb[2] - N.bb[0], h: N.bb[3] - N.bb[1], cells: cells.length, allIn: cells.every(q => FP_NEST_ROOMS.has(facilityRoomAt(q[0], q[1]).id)) };   /* (it stays in the Nest: its tunnels since build 2026-11-12a) */ })()`);
        same(r.w, 16, 'across'); same(r.h, 13, 'deep, with the tunnel mouth\'s alcove'); ok(r.cells > 4 * 16 * 12 * 0.85, 'the flood covered only ' + r.cells + ' half-tile cells: something is blocking the cavern'); same(r.allIn, true, 'the flood left the room');
    });
    check('every edge is a wall: a body cannot cross any of them in either direction, and nothing outside every room is walkable', () => {
        const r = J(`(function(){ const F = facilityGet(), N = F.byId.get('nest_area'); let crossed = 0, tested = 0;
            for (let i = 0; i < N.poly.length; i++) { const a = N.poly[i], b = N.poly[(i + 1) % N.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
                if (F.openings.some(o => o.cave && _facSegPointDist(o.a, o.b, mx, my) < 0.06)) continue;   // (its mouths to the tunnels, build 2026-11-12a)
                for (const s of [1, -1]) { tested++; if (facilityCanStep(mx - nx * 0.6 * s, my - ny * 0.6 * s, mx + nx * 0.6 * s, my + ny * 0.6 * s)) crossed++; } }
            let outside = 0; for (let t = 0; t < 4000; t++) { const x = F.bounds.minX + (F.bounds.maxX - F.bounds.minX) * ((t * 0.6180339) % 1), y = F.bounds.minY + (F.bounds.maxY - F.bounds.minY) * ((t * 0.4142135) % 1); if (!facilityRoomAt(x, y) && facilityWalkable(x, y)) outside++; }
            return { crossed, tested, outside }; })()`);
        same(r.crossed, 0, 'steps through the nest area\'s edge (of ' + r.tested + ')'); same(r.outside, 0, 'walkable points outside every room');
    });
    check('agents walking from inside the arena never leave it through a wall (the validator walks them), and the map has no errors', () => { const v = J('facilityValidateCached()'); same(v.info.arenaLeaks, 0, 'leaks'); same(v.errors.length, 0, v.errors.join(' | ')); });
    check('the Ant Nest is joined to the arena by its pair of doorways only: the hole drilled through the arena\'s south rubble and the tunnel mouth back up', () => {
        const M = J('FACILITY_MAP'), a = M.portals.find(p => p.id === 'portal_arena_nest'), b = M.portals.find(p => p.id === 'portal_nest_arena');
        same([a.room, a.to, a.rubble, b.room, b.to, b.kind].join(), 'arena,portal_nest_arena,rubble_arena_south,nest_area,portal_arena_nest,stairs_up', 'the pair');
        ok(M.connections.some(c => c.portal === 'portal_arena_nest' && c.rooms.join() === 'arena,nest_area'), 'no connection names the pair'); ok(!M.candidates.connections.some(c => c.id === 'c_arena_nest'), 'the sketch\'s candidate is still listed');
        const r = J(`(function(){ const F = facilityGet(); return { reach: facilityReachable('arena', 'nest_area', F, false), onFoot: facilityFlood((F.byId.get('nest_area').bb[0] + F.byId.get('nest_area').bb[2]) / 2, (F.byId.get('nest_area').bb[1] + F.byId.get('nest_area').bb[3]) / 2, F, 0.5).some(q => facilityRoomAt(q[0], q[1]).id === 'arena') }; })()`);
        same(r.reach, true, 'the doorways do not join the rooms'); same(r.onFoot, false, 'a body walks from the Nest to the arena');
    });
    check('the teleport is a feature for later: two placeholder rooms and no teleport object in the data', () => {
        const M = J('FACILITY_MAP'); ok(M.rooms.some(r => r.id === 'teleport_room_1' && /Room 1/.test(r.label)) && M.rooms.some(r => r.id === 'teleport_room_2' && /Room 2/.test(r.label)), 'rooms');
        ok(!M.rooms.some(r => (r.objects || []).some(o => /teleport/.test(o.type))), 'a teleport object is in the data');
    });

    group('NAVIGATION: only confirmed openings join rooms');
    check('only the confirmed links join rooms: the unconfirmed candidates are listed but never walked', () => {
        same(J('facilityComponents(null, false).length'), 4, 'areas (the Nest\'s shelf on its own since build 2026-11-12a, the Catwalk Spur since build 2026-11-12v)'); same(J('facilityComponents(null, true).length'), 3, 'areas if every candidate were real (and the Nest\'s shelf, the Catwalk Spur)');
        const f = J(`(function(){ const F = facilityGet(), c = facilityFlood(F.byId.get('catwalks').poly[0][0] + 2, F.byId.get('catwalks').poly[0][1] + 3.5, F, 0.5); return Array.from(new Set(c.map(q => facilityRoomAt(q[0], q[1]).id))); })()`);   // (the spot it always started from: the catwalks' north end is a tile and a half further north since build 2026-11-16e)
        same(f.length, 1, 'a flood left the catwalks: ' + f.join());
    });
    check('a confirmed opening (added to a COPY, not the data) cuts the wall, lets a body through; the arena\'s other walls and the catwalks stay shut', () => {
        const r = J(`(function(){ const sc = facilityScale(), base = facilityGet(), D = base.byId.get('observation_deck'), xw = D.bb[2], ym = (D.bb[1] + D.bb[3]) / 2 + 3; const F = facilityBuild({ openings: [{ id: 't_open', a: [xw * sc, (ym - 1.5) * sc], b: [xw * sc, (ym + 1.5) * sc], rooms: ['observation_deck', 'arena'] }], connections: [{ id: 't_conn', rooms: ['observation_deck', 'arena'], opening: 't_open', ramp: 'r_arena_steps' }] });
            const y = ym, x0 = xw - 1.5, x1 = xw + 1.5;
            return { through: facilityCanStep(x0, y, x1, y, F), before: facilityCanStep(x0, y, x1, y, base), above: facilityCanStep(x0, D.bb[1] + 3, x1, D.bb[1] + 3, F), catwalks: facilityReachable('observation_deck', 'catwalks', F, false), nest: facilityReachable('observation_deck', 'nest_area', F, false), errs: facilityValidate(F).errors, walls: [base.walls.length, F.walls.length] }; })()`);
        same(r.before, false, 'the authored data has a gap it should not'); same(r.through, true, 'the opening does not let a body through'); same(r.above, false, 'the wall above the opening is open'); same(r.catwalks, false, 'the catwalks opened');
        same(r.errs.length, 0, r.errs.join(' | ')); ok(r.walls[1] >= r.walls[0], 'the wall was not cut');
    });
    check('a connection between two levels needs a ramp, and an opening with no connection is flagged', () => {
        const r = J(`(function(){ const F = facilityBuild({ openings: [{ id: 't_open', a: [255, 700], b: [300, 700], rooms: ['teleport_room_1', 'catwalks'] }], connections: [{ id: 't_conn', rooms: ['teleport_room_1', 'catwalks'], opening: 't_open' }] }); const v = facilityValidate(F);
            const F2 = facilityBuild({ openings: [{ id: 'lone', a: [255, 700], b: [300, 700] }] }); return { errs: v.errors, warns: facilityValidate(F2).warnings }; })()`);
        ok(r.errs.some(e => /no ramp/.test(e)), 'a level jump with no ramp passed: ' + r.errs.join(' | ')); ok(r.warns.some(w => /lone/.test(w)), 'an opening with no connection was not flagged');
    });

    group('THE STAIR ROOM: leads to Teleport Room 2; a curved staircase goes down to the hallway');
    check('the stair room is raised with Teleport Room 2, and the staircase is a curved ramp from level 1 down to the hallway round the lab', () => {
        const M = J('FACILITY_MAP'), S = M.rooms.find(r => r.id === 'teleport_stair_room'), T = M.rooms.find(r => r.id === 'teleport_room_2'), L = M.rooms.find(r => r.id === 'lab_hallway'), R = M.ramps.find(x => x.id === 'r_teleport_stairs');
        ok(S && S.level === 1 && T.level === 1 && L.level === 0, 'levels'); same(R.shape, 'curved', 'shape'); same(R.between_levels.join(), '1,0', 'direction'); same(R.descends_toward, 'lab_hallway', 'down toward'); ok(R.r_outer > R.r_inner && R.to_deg - R.from_deg >= 90, 'not an arc');
        same(M.connections.find(c => c.id === 'conn_stair_hallway').ramp, 'r_teleport_stairs', 'the stair connection names its ramp');
    });
    check('a body walks from the hallway, up the stair mouth, through the stair room and its sliding door into Teleport Room 2 (and back), and the catwalks and nest area stay out of reach', () => {
        const r = J(`(function(){ const F = facilityGet(), M = __door('open_stair_mouth'), cells = facilityFlood(M.mx - 4, M.my, F), ids = Array.from(new Set(cells.map(q => facilityRoomAt(q[0], q[1]).id)));
            return { ids: ids.sort(), mouth: __cross('open_stair_mouth', 0).fwd, door: __cross('door_stair_teleport_2', 0).fwd, wallAboveDoor: __cross('door_stair_teleport_2', -1).fwd, wallBelowMouth: __cross('open_stair_mouth', 1).fwd }; })()`);
        same(r.mouth, true, 'the staircase foot does not let a body onto the stairs'); same(r.door, true, 'the sliding door does not let a body into Teleport Room 2'); same(r.wallAboveDoor, false, 'the wall beside the door is open'); same(r.wallBelowMouth, false, 'the wall beside the stair mouth is open');
        ok(r.ids.includes('teleport_stair_room') && r.ids.includes('teleport_room_2') && r.ids.includes('lab_hallway'), 'the flood reached ' + r.ids); ok(!r.ids.some(id => ['catwalks', 'nest_area'].includes(id)), 'the flood reached the blocked-off catwalks or the nest area: ' + r.ids);
    });

    group('THE CRYSTAL CHAMBER\'S DOOR AND THE HALLWAY');
    check('a sliding access door joins the Crystal Chamber to the hallway past the experiment lab: a body walks through it, the wall beside it holds', () => {
        const r = J(`(function(){ const F = facilityGet(), D = F.openings.find(o => o.id === 'door_crystal_hallway'), cn = F.connections.find(c => c.id === 'conn_crystal_hallway'), mid = __cross('door_crystal_hallway', 0), up = __cross('door_crystal_hallway', -1), down = __cross('door_crystal_hallway', 1);
            return { door: D.door, rooms: cn.rooms.join(), through: mid.fwd, back: mid.back, wallAbove: up.fwd, wallBelow: down.fwd, joined: facilityReachable('crystal_chamber', 'lab_hallway', F, false), notArena: facilityReachable('crystal_chamber', 'catwalks', F, false) }; })()`);
        same(r.door, 'sliding_access_door', 'door type'); same(r.rooms, 'crystal_chamber,lab_hallway', 'rooms'); same(r.through, true, 'cannot walk through'); same(r.back, true, 'cannot walk back'); same(r.joined, true, 'not joined'); same(r.notArena, false, 'it joined the catwalks too');
        same(r.wallAbove, false, 'the wall above the door is open'); same(r.wallBelow, false, 'the wall below the door is open');
    });
    check('THE HALLWAY IS SIX TILES WIDE (the strip\'s lane) round the old lab\'s room (The Lounge since build 2026-11-13a) on every side, and a body walks it from the Crystal Chamber\'s door to the arena\'s door', () => {
        const r = J(`(function(){ const F = facilityGet(), L = F.byId.get('lounge'), H = F.byId.get('lab_hallway'), P = __hp(), cd = __door('door_crystal_hallway');
            const gaps = { north: L.bb[1] - H.bb[1], south: H.bb[3] - L.bb[3], west: L.bb[0] - H.bb[0], east: F.openings.find(o => o.id === 'open_stair_mouth').a[0] - L.bb[2] };
            const cells = facilityFlood(P.nw[0], P.nw[1], F), has = (pt) => cells.some(q => Math.hypot(q[0] - pt[0], q[1] - pt[1]) < 1.1);
            return { gaps, nw: has(P.nw), north: has(P.north), ne: has(P.ne), east: has(P.east), se: has(P.se), south: has(P.south), sw: has(P.sw), arenaDoor: has(P.arenaDoor) }; })()`);
        ok(r.gaps.north >= 5.5 && r.gaps.south >= 5.5 && r.gaps.west >= 5.5 && r.gaps.east >= 5.5, 'the hallway is too narrow: ' + JSON.stringify(r.gaps)); for (const k of ['nw', 'north', 'ne', 'east', 'se', 'south', 'sw', 'arenaDoor']) same(r[k], true, 'cannot reach the hallway\'s ' + k + ' side from the Crystal Chamber\'s door');
    });

    group('THE LOUNGE (the old Experiment Lab\'s room, build 2026-11-13a): windowed off, joined to Teleport Room 1 by a narrow passage');
    check('the lounge is OPEN onto the hallway on its north and east (no glass since build 2026-11-13g), has glass on the west\'s last tile and a full DIVIDER wall on the south (not glass: thin, solid); the glass and the divider are solid like walls', () => {
        const r = J(`(function(){ const F = facilityGet(), sc = facilityScale(); const glass = F.walls.filter(w => w.window); let through = 0; for (const w of glass) { const mx = (w.a[0] + w.b[0]) / 2, my = (w.a[1] + w.b[1]) / 2, dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; if (facilityCanStep(mx - nx * 0.6, my - ny * 0.6, mx + nx * 0.6, my + ny * 0.6)) through++; }
            return { n: glass.length, rooms: Array.from(new Set(glass.map(w => w.room))).sort(), ids: Array.from(new Set(glass.map(w => w.window))).sort(), through, windows: F.windows.length, divider: F.walls.filter(w => w.divider).map(w => w.window + ':' + w.room), lroom: F.windows.filter(w => /^lab_|^lounge_/.test(w.id)).map(w => w.rooms.join('+')) }; })()`);
        ok(r.n >= 4, 'only ' + r.n + ' window pieces'); same(r.through, 0, 'a body walked through a window'); same(r.ids.filter(x => /^lab_/.test(x)).length, 1, 'lounge glass ' + r.ids); same(r.windows, 4, 'compiled windows (the west\'s last pane and the divider on the lounge, one on the warehouse: its pane onto the hallway, one on the observation deck)');
        same(Array.from(new Set(r.divider)).sort().join(), 'lounge_divider_south:lab_hallway,lounge_divider_south:lounge', 'the lounge\'s south divider (both rooms\' pieces)'); ok(r.lroom.every(x => x === 'lounge+lab_hallway'), 'a lounge window names another room: ' + r.lroom.join());   // (the glass is drawn in the game: js/facilitystyle.js; the inspection map draws rooms only)
    });
    check('the lounge opens onto the hallway along its whole north and east sides (build 2026-11-13g: no glass, no door, no frame) and keeps its door to the passage on the west: with the passage shut a walk from the hallway still reaches it, and no wall stands on its open sides', () => {
        const r = J(`(function(){ const F = facilityGet(), sc = facilityScale(), C = facilityBuild({ closed: ['lab_passage'] }); const L0 = F.byId.get('lounge'), st = (() => { const cx = Math.round((L0.bb[0] + L0.bb[2]) / 2), cy = Math.round((L0.bb[1] + L0.bb[3]) / 2); for (let d = 0; d < 8; d++) for (const s of [-1, 1]) if (facilityWalkable(cx + s * d, cy, C)) return [cx + s * d, cy]; return [cx, cy]; })(), cells = facilityFlood(st[0], st[1], C), ad = __door('door_arena_hallway', C), out = facilityFlood(ad.mx, ad.my - 2, C);
            const L = F.byId.get('lounge'), sides = F.openings.filter(o => /^open_lounge_/.test(o.id)), onSide = w => sides.some(o => _facSegPointDist(o.a, o.b, w.a[0], w.a[1]) < 0.05 && _facSegPointDist(o.a, o.b, w.b[0], w.b[1]) < 0.05);
            return { doors: F.connections.filter(c => c.rooms.includes('lounge') && c.opening).map(c => c.id).sort(), portals: F.connections.filter(c => c.rooms.includes('lounge') && c.portal).map(c => c.id), hall: (facilityRoomAt(ad.mx, ad.my - 2, C) || {}).id, shut: out.some(q => (facilityRoomAt(q[0], q[1], C) || {}).id === 'lounge'), sides: sides.map(o => [o.id, o.open, o.door === null, Math.round(Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]))].join(':')).sort(), walls: F.walls.filter(onSide).length, inside: Array.from(new Set(cells.map(q => facilityRoomAt(q[0], q[1], C).id))).sort() }; })()`);
        same(r.doors.join(), 'conn_lab_passage,conn_lounge_east,conn_lounge_north', 'the lounge\'s ways in'); same(r.portals.join(), '', 'its doorways (none: the stairs down to the Cold Storage are the new lab\'s)'); same(r.hall, 'lab_hallway', 'the walk does not start in the hallway'); same(r.shut, true, 'a walk from the hallway does not reach the lounge with the passage shut');
        same(r.sides.join(), 'open_lounge_east:true:true:6,open_lounge_north:true:true:16', 'the open sides (open, no door, their length)'); same(r.walls, 0, 'a wall stands on an open side'); ok(r.inside.includes('lounge') && r.inside.includes('lab_hallway') && !r.inside.includes('lab_passage'), 'a flood from inside the lounge (the passage shut) does not reach the hallway, or reaches the passage: ' + r.inside.join());
    });
    check('the passage is narrow (about 2 tiles wide and a few long, against the hallway\'s 6), runs from the lab\'s west wall to Teleport Room 1, and both ends are sliding doors', () => {
        const r = J(`(function(){ const F = facilityGet(), P = F.byId.get('lab_passage'), W = F.openings.filter(o => /passage/.test(o.id)); return { w: P.bb[3] - P.bb[1], len: P.bb[2] - P.bb[0], doors: W.map(o => o.door) }; })()`);
        ok(r.w >= 1.5 && r.w <= 2.5, 'passage width ' + r.w); ok(r.len >= 4, 'length ' + r.len); same(r.doors.length, 2, 'doors'); ok(r.doors.every(d => d === 'sliding_access_door'), r.doors.join());
    });
    check('the hallway runs from the arena round the lounge into the Crystal Chamber: with the lab passage shut, arena to chamber is still one walk, and the lounge is part of it (open onto the hallway since build 2026-11-13g)', () => {
        const r = J(`(function(){ const sc = facilityScale(), C = facilityBuild({ closed: ['lab_passage'] }), ad = __door('door_arena_hallway', C), cells = facilityFlood(ad.mx, ad.my + 3, C); return { rooms: Array.from(new Set(cells.map(q => facilityRoomAt(q[0], q[1], C).id))).sort(), arenaChamber: facilityReachable('arena', 'crystal_chamber', C, false), arenaLounge: facilityReachable('arena', 'lounge', C, false) }; })()`);
        same(r.arenaChamber, true, 'arena to chamber'); same(r.arenaLounge, true, 'arena to the lounge with the passage shut (through its open sides)'); ok(r.rooms.includes('arena') && r.rooms.includes('crystal_chamber') && r.rooms.includes('lab_hallway') && r.rooms.includes('lounge'), 'a body from the arena reached ' + r.rooms); ok(!r.rooms.includes('lab_passage'), 'it got into the shut passage: ' + r.rooms);
    });
    check('the arena\'s door is the one way out of it: agent walks leave only into rooms the confirmed doors reach', () => { const v = J('facilityValidateCached()'); same(v.info.arenaLeaks, 0, 'illegal leaks'); ok(v.info.arenaAgents >= 800, 'agents ' + v.info.arenaAgents); });

    group('THE NOOK IS GONE: where the Crystal Chamber, the hallway and the lab passage meet');
    check('the nook is gone for good: the corner north-west of the lab is outside every room (the walls are one tile thick now, and Teleport Room 1 no longer reaches the lab)', () => {
        const r = J(`(function(){ const sc = facilityScale(), at = (x, y) => (facilityRoomAt(x / sc, y / sc) || {}).id;
            return { nook: at(400, 548), corridor: at(400, 470), hallNW: at(390, 470), lab: at(430, 548), tele1East: at(300, 530) }; })()`);
        same(r.nook, undefined, 'the nook cell is in ' + r.nook); same(r.corridor, 'lab_hallway', 'the corridor north of the lab'); same(r.hallNW, 'lab_hallway', 'the hallway\'s north-west end'); same(r.tele1East, 'teleport_room_1', 'Teleport Room 1');
    });
    check('the hallway\'s north-west end is a clean dead end at the Crystal Chamber\'s door: with Teleport Room 1\'s doors shut, a body walks from the door to the far end and no pocket opens off it', () => {
        const r = J(`(function(){ const sc = facilityScale(), C = facilityBuild({ closed: ['teleport_room_1'] }), P = __hp(), cd = __door('door_crystal_hallway', C), cells = facilityFlood(P.nw[0], P.nw[1], C), has = (x, y) => cells.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.1);
            const L = C.byId.get('lounge'); let west = Infinity; for (const q of cells) if (facilityRoomAt(q[0], q[1], C).id === 'lab_hallway' && q[1] < L.bb[1]) west = Math.min(west, q[0]);
            return { door: __cross('door_crystal_hallway', 0, C).fwd, westEnd: west - cd.mx, southWest: has(P.sw[0], P.sw[1]), pocket: has(400 / sc, 548 / sc), nookWall: facilityCanStep(400 / sc, 495 / sc, 400 / sc, 548 / sc, C) }; })()`);
        same(r.door, true, 'the chamber door no longer works'); ok(r.westEnd >= -0.6, 'the hallway reaches ' + r.westEnd.toFixed(1) + ' tiles west of the chamber door: a pocket still opens off it'); same(r.pocket, false, 'a body walks into the old nook'); same(r.nookWall, false, 'the alcove is open to the hallway');
        same(r.southWest, true, 'the south-west leg lost its connection');
    });
    check('Teleport Room 1 is bigger (it took the nook), is one solid room, and has four ways out: to the Crystal Chamber, to the Observation Deck, (by the passage) to the Lounge and down the staircase to the Experiment Lab', () => {
        const r = J(`(function(){ const F = facilityGet(), T = F.byId.get('teleport_room_1'); let a = 0; for (let i = 0; i < T.poly.length; i++) { const p = T.poly[i], q = T.poly[(i + 1) % T.poly.length]; a += p[0] * q[1] - q[0] * p[1]; }
            return { area: Math.abs(a / 2), doors: F.connections.filter(c => c.rooms.includes('teleport_room_1')).map(c => c.rooms.filter(x => x !== 'teleport_room_1')[0]).sort() }; })()`);
        ok(r.area > 50, 'area ' + r.area); same(r.doors.join(), 'crystal_chamber,experiment_lab,lab_passage,observation_deck', 'doors');
    });

    group('THE THEME: a rundown 2010s tech-startup headquarters');
    check('the map records the theme, and the old front lobby is the SERVER ROOM (build 2026-11-07qq): its sign and reception desk are gone, the MAIN POWER JUNCTION stands in it', () => {
        const M = J('FACILITY_MAP'); same(M.theme.condition, 'rundown', 'condition'); ok(/2010s tech startup/.test(M.theme.era), 'era');
        const L = M.rooms.find(r => r.id === 'front_lobby'); ok(L && L.label === 'Server Room' && /server/i.test(L.dressing), 'the server room'); same(M.rooms.some(r => r.id === 'front_office'), false, 'the old name is still there');
        same(M.fixtures.filter(f => f.room === 'front_lobby' && f.type === 'wall_sign').length, 0, 'the lobby sign'); same(M.props.filter(p => p.kind === 'reception_desk').length, 0, 'the reception desk');
        same(M.props.filter(p => p.kind === 'junction').map(p => p.room).join(), 'front_lobby', 'the junction'); same(M.stations.filter(s => s.kind === 'junction').map(s => s.prop).join(), 'junction', 'the junction\'s station');
    });
    check('the server room keeps its TWO sliding doors to the hallway (the wall between them is shut), and its racks and junction are solid', () => {
        const r = J(`(function(){ const F = facilityGet(), mid = s => s.shape === 'circle' ? s.at : [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2], W = __door('door_lobby_hallway_west'), E = __door('door_lobby_hallway_east');
            const solid = F.solids.filter(s => s.room === 'front_lobby' && (s.kind === 'junction' || s.kind === 'server_rack'));
            return { doors: [W.o.door, E.o.door], wmid: __cross('door_lobby_hallway_west', 0), emid: __cross('door_lobby_hallway_east', 0), wallW: __cross('door_lobby_hallway_west', 1).fwd, wallE: __cross('door_lobby_hallway_east', -1).fwd, n: solid.length, junction: solid.some(s => s.kind === 'junction'), open: solid.filter(s => facilityWalkable(mid(s)[0], mid(s)[1], F)).map(s => s.id) }; })()`);
        ok(r.doors.every(d => d === 'sliding_access_door'), r.doors.join()); same(r.wmid.fwd, true, 'the west door does not work'); same(r.emid.fwd, true, 'the east door does not work'); same(r.wmid.back, true, 'cannot come back');
        same(r.wallW, false, 'the wall east of the west door is open'); same(r.wallE, false, 'the wall west of the east door is open'); ok(r.n >= 5 && r.junction, 'the racks and the junction are not solids: ' + r.n); same(r.open.join(), '', 'walkable racks');
    });
    check('the show room is the WAREHOUSE (build 2026-11-07qq): shelving, crates, barrels, a cart and lockers beside the mech bay; solid walls but for its pane onto the hallway; one sliding door in the glass to the hallway', () => {
        const M = J('FACILITY_MAP'), S = M.rooms.find(r => r.id === 'show_room'); same(S.label, 'Warehouse', 'its name'); ok(/warehouse/i.test(S.contents), 'contents not described');
        const kinds = M.props.filter(p => p.room === 'show_room').map(p => p.kind), allowed = ['pallet_rack', 'crate', 'crate_stack', 'barrel', 'cart', 'locker', 'mech_bay'];
        ok(kinds.filter(k => k === 'pallet_rack').length >= 3 && kinds.includes('mech_bay') && kinds.every(k => allowed.includes(k)) && !(S.objects || []).length, 'the warehouse holds something besides its shelves, crates, barrels, cart, lockers and the mech bay: ' + kinds.join());
        same(kinds.filter(k => k === 'display_case').length, 0, 'a display case is left');
        const w = J(`(function(){ const F = facilityGet(); return Array.from(new Set(F.walls.filter(x => x.room === 'show_room' && x.window).map(x => x.window))).sort(); })()`); same(w.join(), 'show_window_west', 'its windows');
        const d = J(`(function(){ const F = facilityGet(), D = F.openings.find(o => o.id === 'door_showroom_hallway'); return { door: D.door, rooms: D.rooms.join(), conns: F.connections.filter(c => c.rooms.includes('show_room')).length, through: __cross('door_showroom_hallway', 0).fwd, glass: __cross('door_showroom_hallway', 1).fwd || __cross('door_showroom_hallway', -1).fwd, glassPieces: F.walls.filter(x => x.room === 'show_room' && x.window === 'show_window_west').length }; })()`);
        same(d.door, 'sliding_access_door', 'door'); same(d.rooms, 'show_room,lab_hallway', 'rooms'); same(d.conns, 1, 'the show room has more than the one door'); same(d.through, true, 'cannot walk through the door'); same(d.glass, false, 'the glass beside the door is open'); ok(d.glassPieces >= 2, 'the door did not leave glass on both sides of it: ' + d.glassPieces);
    });
    check('the Crystal Chamber, both teleport rooms and the new Experiment Lab are walled off (solid, no glass); the Lounge (the old lab\'s room) and the warehouse (its pane onto the hallway) have glass', () => {
        const M = J('FACILITY_MAP'); const mat = id => M.rooms.find(r => r.id === id).wall_material;
        for (const id of ['crystal_chamber', 'teleport_room_1', 'teleport_room_2', 'experiment_lab']) same(mat(id), 'solid', id);
        for (const id of ['lounge', 'show_room']) same(mat(id), 'glass', id);
        const g = J(`(function(){ const F = facilityGet(), out = {}; for (const r of F.rooms) out[r.id] = F.walls.filter(w => w.room === r.id && w.window).length; return out; })()`);
        for (const id of ['crystal_chamber', 'teleport_room_1', 'teleport_room_2', 'experiment_lab']) same(g[id], 0, id + ' has glass pieces'); ok(g.lounge > 0 && g.show_room > 0, 'the glass rooms have no glass');
    });
    check('the Crystal Chamber has a power / battery pack area on its north wall, clear of its doors', () => {
        const M = J('FACILITY_MAP'), f = M.fixtures.find(x => x.id === 'power_pack_area'); same(f.type, 'power_pack_area', 'type'); same(f.room, 'crystal_chamber', 'room'); same(f.edge, 0, 'wall: the north edge');
        ok(f.a[1] === f.b[1] && f.b[0] - f.a[0] >= 40, 'span ' + JSON.stringify([f.a, f.b])); ok(f.a[1] === J("FACILITY_MAP.rooms.find(r => r.id === 'crystal_chamber').polygon[0][1]"), 'not on the chamber\'s north wall'); same(f.status, 'approximate', 'position status');
        same(J('facilityValidateCached().errors.filter(e => /fixture/.test(e)).length'), 0, 'the validator flagged a fixture');
    });
    check('a fixture off its wall, or across a doorway, is an error', () => {
        const r = J(`(function(){ const keep = FACILITY_MAP.fixtures.slice(); FACILITY_MAP.fixtures.push({ id: 'bad_off', type: 'x', room: 'crystal_chamber', edge: 0, a: [300, 400], b: [340, 400] }, { id: 'bad_door', type: 'x', room: 'crystal_chamber', edge: 1, a: [FACILITY_MAP.openings.find(o => o.id === 'door_crystal_hallway').a[0], FACILITY_MAP.openings.find(o => o.id === 'door_crystal_hallway').a[1] + 5], b: [FACILITY_MAP.openings.find(o => o.id === 'door_crystal_hallway').a[0], FACILITY_MAP.openings.find(o => o.id === 'door_crystal_hallway').b[1] - 5] }); const F = facilityBuild(); const e = facilityValidate(F).errors.filter(x => /fixture/.test(x)); FACILITY_MAP.fixtures.length = 0; for (const f of keep) FACILITY_MAP.fixtures.push(f); return e; })()`);
        ok(r.some(e => /bad_off/.test(e)) && r.some(e => /bad_door/.test(e)), r.join(' | '));
    });

    group('THE DOORS: chamber and Teleport Room 1, Teleport Room 1 and the deck, the Security Room');
    const walkDoor = (id) => J(`(function(){ const m = __cross('${id}', 0), a = __cross('${id}', 1), b = __cross('${id}', -1); return { door: __door('${id}').o.door, through: m.fwd, back: m.back, beside: a.fwd || b.fwd }; })()`);
    check('Crystal Chamber to Teleport Room 1: a sliding door that works both ways, with solid wall either side of it', () => { const r = walkDoor('door_chamber_teleport_1'); same(r.door, 'sliding_access_door', 'door'); same(r.through, true, 'through'); same(r.back, true, 'back'); same(r.beside, false, 'the wall beside it is open'); same(J("facilityReachable('crystal_chamber', 'teleport_room_1', null, false)"), true, 'joined'); });
    check('Teleport Room 1 to the Observation Deck: a sliding door that works both ways, with solid wall beside it', () => { const r = walkDoor('door_teleport_1_deck'); same(r.door, 'sliding_access_door', 'door'); same(r.through, true, 'through'); same(r.back, true, 'back'); same(r.beside, false, 'the wall beside it is open'); same(J("facilityReachable('teleport_room_1', 'observation_deck', null, false)"), true, 'joined'); });
    check('the Security Room (once taken for a bathroom) has exactly two sliding doors: to the Front Lobby and to the hallway', () => {
        const M = J('FACILITY_MAP'), B = M.rooms.find(r => r.id === 'security_room'); ok(B && B.label === 'Security Room', 'the room is not the Security Room'); same(M.rooms.some(r => r.id === 'upper_annex'), false, 'the old name is still there');
        const c = J(`facilityGet().connections.filter(c => c.rooms.includes('security_room')).map(c => c.rooms.filter(x => x !== 'security_room')[0]).sort()`); same(c.join(), 'front_lobby,lab_hallway', 'doors');
        const a = walkDoor('door_security_lobby'), b = walkDoor('door_security_hallway'); for (const r of [a, b]) { same(r.door, 'sliding_access_door', 'door'); same(r.through, true, 'through'); same(r.back, true, 'back'); } same(a.beside, false, 'wall beside the lobby door');
    });
    check('the Security Room is full of monitors and drawers: a bank of TV monitors on every wall you can see, a console desk, a chair and at least three filing cabinets', () => {
        const M = J('FACILITY_MAP'), dec = M.decor.filter(d => d.room === 'security_room'), props = M.props.filter(p => p.room === 'security_room');
        ok(dec.filter(d => d.kind === 'monitor_bank').length >= 3, 'monitor banks: ' + dec.filter(d => d.kind === 'monitor_bank').length);
        ok(props.filter(p => p.kind === 'cabinet').length >= 3, 'drawers: ' + props.filter(p => p.kind === 'cabinet').length); ok(props.some(p => p.kind === 'computer_desk') && props.some(p => p.kind === 'chair'), 'no console desk and chair');
        ok(!props.some(p => /sink|stall/.test(p.kind)), 'a bathroom fitting is still there');
    });
    check('the armory is an INTERIOR under the Observation Deck, at the arena\'s level: it has no door onto any other room, it is joined to the deck and to the arena by two pairs of portals (alcoves in the deck\'s and the arena\'s walls, two alcoves in its own north wall) and the built map keeps it in a part of the map of its own; the arena\'s two garage doors stay as scenery, and the arena\'s doorway is just south of them on the same west wall', () => {
        const M = J('FACILITY_MAP'), A = M.rooms.find(r => r.id === 'armory'); ok(A && A.label === 'Armory' && A.level === -1 && A.interior === true, 'the armory is missing, not at the arena level or not an interior');
        same(JSON.stringify(M.interiors.filter(i => i.id.slice(0, 3) !== 'sd_').map(i => [i.id, i.under])), JSON.stringify([['armory', 'observation_deck'], ['cold_storage', 'experiment_lab'], ['nest_area', 'arena'], ['nest_t1', 'arena'], ['nest_brood', 'arena'], ['nest_shelf', 'arena'], ['nest_t3', 'arena'], ['nest_t4', 'arena'], ['nest_stream', 'arena'], ['nest_t6', 'arena'], ['nest_burrow', 'arena'], ['nest_deep', 'arena'], ['nest_t7', 'arena'], ['nest_larder', 'arena'], ['nest_down', 'arena'], ['nest_down_low', 'arena'], ['subway_platform', 'arena'], ['subway_tracks', 'arena'], ['cold_tunnel', 'experiment_lab'], ['cold_annex', 'experiment_lab']]), 'interiors (the subway\'s two since build 2026-11-15c; under the arena, and the old Sewers\' gone, since THE UNDERGROUND took their place, 2026-12-07: its own, tests/underground.js)');
        const g = M.decor.filter(d => d.kind === 'garage_door' && d.room === 'arena'); same(g.length, 2, 'garage doors'); ok(g[0].a[0] === g[1].a[0] && g[0].a[0] === 340 && g[0].b[1] === g[1].a[1], 'the two garage doors are not side by side on the west wall');
        same(M.openings.filter(o => (o.rooms || []).includes('armory')).length, 0, 'the armory has a door onto another room');
        same(JSON.stringify(M.portals.filter(p => /armory/.test(p.id)).map(p => [p.id, p.room, p.to]).sort()), JSON.stringify([['portal_arena_armory', 'arena', 'portal_armory_arena'], ['portal_armory_arena', 'armory', 'portal_arena_armory'], ['portal_armory_deck', 'armory', 'portal_deck_armory'], ['portal_deck_armory', 'observation_deck', 'portal_armory_deck']]), 'the portals'); { const ap = M.portals.find(p => p.id === 'portal_arena_armory'); ok(ap.rect[0] === 320 && ap.rect[2] === 340 && ap.rect[1] >= g[1].b[1] + 19, 'the arena\'s doorway is not on the garage doors\' wall, south of them'); }
        const r = J(`(function(){ const F = facilityGet(), a = F.byId.get('armory'), d = F.byId.get('observation_deck'), c = F.connections.filter(c => c.rooms.includes('armory')); const near = F.rooms.filter(q => q.id !== 'armory' && !(q.bb[2] < a.bb[0] - 3 || q.bb[0] > a.bb[2] + 3 || q.bb[3] < a.bb[1] - 3 || q.bb[1] > a.bb[3] + 3)).map(q => q.id);
            const p = F.portals.find(q => q.id === 'portal_deck_armory'), q = F.portals.find(x => x.id === 'portal_armory_deck'); return { aBox: a.bb, dBox: d.bb, conns: c.map(x => x.id + ':' + x.rooms.join('/') + ':' + x.portal), near, reach: facilityReachable('observation_deck', 'armory', F, false), reachArena: facilityReachable('arena', 'armory', F, false), apart: a.bb[0] - Math.max(...F.rooms.filter(x => x.id !== 'armory' && !F.interiors.some(i => i.id === x.id)).map(x => x.bb[2])), pr: p.rect, qr: q.rect, pDeck: facilityRoomAt((p.rect[0] + p.rect[2]) / 2, (p.rect[1] + p.rect[3]) / 2, F).id, qArm: facilityRoomAt((q.rect[0] + q.rect[2]) / 2, (q.rect[1] + q.rect[3]) / 2, F).id }; })()`);
        same(r.conns.join(), 'conn_deck_armory:observation_deck/armory:portal_deck_armory,conn_arena_armory:arena/armory:portal_arena_armory', 'the armory joins the deck and the arena, by its portals'); same(r.near.length, 0, 'a room is near the armory: ' + r.near.join()); ok(r.apart > 10, 'the armory is only ' + r.apart + ' tiles from the rest of the building');
        same(r.reach, true, 'the armory cannot be reached from the deck'); same(r.reachArena, true, 'the armory cannot be reached from the arena'); same(r.pDeck, 'observation_deck', 'the deck\'s doorway is not in the deck'); same(r.qArm, 'armory', 'the armory\'s doorway is not in the armory');
        ok(r.pr[2] - r.pr[0] >= 0.9 && r.pr[3] - r.pr[1] >= 1.9 && r.qr[2] - r.qr[0] >= 1.9 && r.qr[3] - r.qr[1] >= 0.9, 'a doorway is not an alcove one tile deep and two wide: ' + JSON.stringify([r.pr, r.qr]));
        const v = J('facilityValidateCached()'); same(v.errors.length, 0, v.errors.join(' | '));
    });
    check('THE COLD STORAGE (the user\'s floor plan): an INTERIOR under the Experiment Lab at the arena\'s level, powered by the Lab Relay, in a part of the map of its own out of sight of every other room; two pairs of portals join it: the freezer door in the arena\'s north cave wall and a stairwell in the Experiment Lab\'s floor north of the foot of its staircase (in the new lab since build 2026-11-13a; the lab\'s floor stays one walk round it), each with its partner inside (the door back out in the west wall at the top, the stairs up in the floor)', () => {
        const M = J('FACILITY_MAP'), C = M.rooms.find(r => r.id === 'cold_storage'); ok(C && C.label === 'Cold Storage' && C.level === -1 && C.interior === true, 'the cold storage is missing, not at the arena\'s level or not an interior');
        ok(M.interiors.some(i => i.id === 'cold_storage' && i.under === 'experiment_lab'), 'it is not an interior under the lab'); ok(M.relays.find(r => r.id === 'relay_lab').powers.includes('cold_storage'), 'the Lab Relay does not power it');
        same(JSON.stringify(M.portals.filter(p => /cold/.test(p.id)).map(p => [p.id, p.room, p.to, p.kind, !!p.well]).sort()), JSON.stringify([['portal_arena_cold', 'arena', 'portal_cold_arena', 'door', false], ['portal_cold_arena', 'cold_storage', 'portal_arena_cold', 'door', false], ['portal_cold_lab', 'cold_annex', 'portal_lab_cold', 'stairs_up', true], ['portal_lab_cold', 'experiment_lab', 'portal_cold_lab', 'stairs_down', true]]), 'the portals');
        same(M.openings.filter(o => (o.rooms || []).includes('cold_storage')).map(o => o.rooms.find(x => x !== 'cold_storage')).join(), 'cold_tunnel', 'the cold storage has a door onto a room not its own (its one opening, since build 2026-11-17h, is its ice cave\'s mouth into its ice tunnel)');
        const r = J(`(function(){ const F = facilityBuild({ snap: true, margin: 0.4 }), lab = F.byId.get('experiment_lab'), pb = q => { let a = 1e9, b = -1e9, s = 1e9, t = -1e9; for (const [x, y] of q.poly) { a = Math.min(a, x - y); b = Math.max(b, x - y); s = Math.min(s, x + y); t = Math.max(t, x + y); } return [a, b, s, t]; }, COLD = ['cold_storage', 'cold_tunnel', 'cold_annex'], A = COLD.map(id => pb(F.byId.get(id))).reduce((u, b) => [Math.min(u[0], b[0]), Math.max(u[1], b[1]), Math.min(u[2], b[2]), Math.max(u[3], b[3])]);   /* (with its ice tunnel and intact part since build 2026-11-17h) */
            let gap = 1e9, near = ''; for (const q of F.rooms) { if (COLD.includes(q.id)) continue; const B = pb(q), g = Math.max(Math.max(0, B[0] - A[1], A[0] - B[1]) * 60, Math.max(0, B[2] - A[3], A[2] - B[3]) * 30); if (g < gap) { gap = g; near = q.id; } }   // (how far apart on screen: x - y across in 60 px steps, x + y down in 30)
            const hp = F.portals.find(p => p.id === 'portal_lab_cold'), m = [(hp.rect[0] + hp.rect[2]) / 2, (hp.rect[1] + hp.rect[3]) / 2], door = F.openings.find(o => o.id === 'open_lab_stair'), inRect = (x, y) => x > hp.rect[0] && x < hp.rect[2] && y > hp.rect[1] && y < hp.rect[3];
            const cells = []; for (let x = Math.ceil(lab.bb[0]); x <= lab.bb[2]; x++) for (let y = Math.ceil(lab.bb[1]); y <= lab.bb[3]; y++) { const q = facilityRoomAt(x, y, F); if (q && q.id === 'experiment_lab' && facilityWalkable(x, y, F)) cells.push(x + ',' + y); }
            const free = new Set(cells.filter(k => { const [x, y] = k.split(',').map(Number); return !inRect(x, y); })), start = Math.floor(door.a[0]) + ',' + Math.round((door.a[1] + door.b[1]) / 2);   /* (the lab is west of its staircase's mouth) */
            const flood = set => { const seen = new Set([start]), todo = [start]; while (todo.length) { const [x, y] = todo.pop().split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (set.has(k) && !seen.has(k)) { seen.add(k); todo.push(k); } } } return seen; };
            const all = flood(new Set(cells)), seen = flood(free), lost = [...all].filter(k => { const [x, y] = k.split(',').map(Number); return !inRect(x, y) && !seen.has(k); });   // (the tiles a walk from the door reached before, and does not without crossing the stairwell)
            return { gap, near, lab: facilityRoomAt(m[0], m[1], F).id, fromDoor: Math.hypot(m[0] - door.a[0], m[1] - (door.a[1] + door.b[1]) / 2), northRows: hp.rect[3] <= lab.bb[1] + 2.01, lost: lost.join(' '), reached: seen.size, start: free.has(start), reachArena: facilityReachable('arena', 'cold_storage', F, false), reachLab: facilityReachable('experiment_lab', 'cold_storage', F, false), conns: F.connections.filter(q => q.rooms.includes('cold_storage')).map(q => q.id + ':' + q.portal).sort() }; })()`);
        ok(r.gap > 900, 'the cold storage is only ' + Math.round(r.gap) + ' px of screen from ' + r.near + ': it would be in sight of it'); same(r.lab, 'experiment_lab', 'the stairwell is not in the lab'); ok(r.fromDoor < 8, 'the stairwell is ' + r.fromDoor.toFixed(1) + ' tiles from the mouth of the lab\'s staircase');
        same(r.northRows, true, 'the stairwell reaches into the aisle'); same(r.start, true, 'no floor inside the lab\'s door'); same(r.lost, '', 'lab floor the stairwell cuts off from the door'); ok(r.reached >= 30, 'only ' + r.reached + ' of the lab\'s tiles are reached from its door');
        same(r.reachArena, true, 'the cold storage cannot be reached from the arena'); same(r.reachLab, true, 'the cold storage cannot be reached from the lab'); same(r.conns.join(), 'conn_arena_cold:portal_arena_cold,conn_cold_tunnel:null', 'its connections (the stairs from the lab come down in its intact part since build 2026-11-17h, through its ice tunnel)');
        const v = J('facilityValidateCached()'); same(v.errors.length, 0, v.errors.join(' | '));
    });
    check('the generator is gone and the freezer door is where it stood: the arena\'s north side is cave rock with an alcove five tiles wide and one deep (rock at its sides since 2026-11-09qq: the owner, "Rock curves into the alcove"), the double door on its middle three tiles with a tile of rock either side of it at the back (so the rock in front of the alcove\'s corner never hides the door), the doorway the whole alcove, frost on the floor before it', () => {
        const M = J('FACILITY_MAP'); ok(!M.props.some(p => p.kind === 'main_generator' || p.id === 'arena_generator'), 'the generator is still a prop'); ok(!M.decor.some(d => /generator/.test(d.id || '')), 'the generator\'s decor is still there');
        const d = M.decor.find(x => x.id === 'arena_cold_door'); ok(d && d.kind === 'portal_door' && d.room === 'arena' && d.cold && d.flat && d.a[1] === d.b[1] && d.b[0] - d.a[0] === 60, 'the freezer door is not a three-tile door of the arena');
        const A = M.rooms.find(r => r.id === 'arena'), x0 = d.a[0] - 20, x1 = d.b[0] + 20, y0 = d.a[1], y1 = y0 + 20, i = A.polygon.findIndex(q => q[0] === x0 && q[1] === y1);
        same(JSON.stringify(A.polygon.slice(i, i + 6)), JSON.stringify([[x0, y1], [x0, y0], [d.a[0], y0], [d.b[0], y0], [x1, y0], [x1, y1]]), 'the alcove is not five tiles wide and one deep round the door'); same(A.edge_kinds.slice(i, i + 5).join(), 'rock,rock,wall,rock,rock', 'its walls: rock sides, the door\'s wall plain, rock either side of it');
        same(A.edge_kinds[i - 1] + ',' + A.edge_kinds[i + 5], 'rock,rock', 'the cave wall either side of the alcove'); same(A.edge_kinds.length, A.polygon.length, 'the edge kinds do not match the outline');
        same(JSON.stringify(M.portals.find(x => x.id === 'portal_arena_cold').rect), JSON.stringify([x0, y0, x1, y1]), 'the doorway is not the whole alcove');
        ok(M.decor.some(x => x.id === 'arena_cold_frost' && x.kind === 'ice_sheet' && x.room === 'arena'), 'no frost before the door'); ok(M.decor.some(x => x.id === 'cold_arena_door' && x.kind === 'portal_door' && x.cold && x.flat && x.room === 'cold_storage'), 'no freezer door on the inside');
        const kinds = J("facilityGet().rooms.find(r => r.id === 'arena').edgeKinds"); same(kinds.length, J("facilityGet().rooms.find(r => r.id === 'arena').poly.length"), 'the built edge kinds do not match the outline');
    });
    check('inside the Cold Storage, as the plan draws it: the entrance an alcove in the west wall at the top, a bank of five freezers (ten tiles by three) against the north wall, no stairs: out of the ice cave\'s east edge a tunnel of icy rock runs to the cold storage\'s intact part, whole walls and not frozen, where the stairs up stand against its north wall at its east (the owner, 2026-11-17: "the ice chamber or the cold storage, it should not have the staircase there. Let\'s do it to where there\'s a bit of a tunnel of rocky or icy rock material until you reach another part of the cold storage that is still put together and not frozen"; in the ice chamber\'s floor in the west until build 2026-11-17f, then against its east wall), two storage racks toppled over in the middle (lying at 15 degrees, the angle their sprites are baked at) and solid, and in the south and east an ice cave of rock, its floor glazed with ice; no piece of the cave runs at 45 degrees from north-west to south-east (the camera would see it exactly side-on: no rock would show)', () => {
        const M = J('FACILITY_MAP'), C = M.rooms.find(r => r.id === 'cold_storage'), xs = C.polygon.map(q => q[0]), ys = C.polygon.map(q => q[1]), minX = Math.min(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
        const pe = M.portals.find(p => p.id === 'portal_cold_arena'); ok(pe.rect[2] === minX + 20 && pe.rect[0] === minX && pe.rect[1] < minY + (maxY - minY) / 3, 'the entrance is not an alcove in the west wall at the top: ' + JSON.stringify(pe.rect));
        const fb = M.props.find(p => p.room === 'cold_storage' && p.kind === 'freezer_bank'); ok(fb && fb.shape === 'rect' && fb.rect[1] === minY, 'the freezers are not against the north wall'); same([(fb.rect[2] - fb.rect[0]) / 20, (fb.rect[3] - fb.rect[1]) / 20].join('x'), '10x3', 'the freezers\' size (the sprite is ten by three: five compartments)');
        const st = M.decor.find(x => x.id === 'cold_lab_stairs'), pu = M.portals.find(p => p.id === 'portal_cold_lab'); ok(st && st.kind === 'stairwell' && st.up === true && JSON.stringify(st.rect) === JSON.stringify(pu.rect), 'the stairs up are not drawn on the stairs\' doorway');
        const An = M.rooms.find(r => r.id === 'cold_annex'), Tn = M.rooms.find(r => r.id === 'cold_tunnel'), ax = An ? An.polygon.map(q => q[0]) : [0], ay = An ? An.polygon.map(q => q[1]) : [0], STY = J('FP_ROOM_STYLE');
        same(pu.room + ' ' + st.room, 'cold_annex cold_annex', 'the stairs up are not in the cold storage\'s intact part');
        ok(pu.rect[1] === Math.min(...ay) && pu.rect[0] > (Math.min(...ax) + Math.max(...ax)) / 2, 'the stairs are not against the intact part\'s north wall at its east: ' + JSON.stringify(pu.rect));
        same(M.portals.filter(p => p.room === 'cold_storage').map(p => p.id).join(), 'portal_cold_arena', 'the ice chamber has a way out but its freezer door and its tunnel');
        ok(Tn && Tn.edge_kinds.filter(k => k === 'rock' || k === 'rock_low').length === Tn.edge_kinds.length - 1 && An.edge_kinds.every(k => k === 'wall'), 'the tunnel is not rock all round but its doorway, or the intact part\'s walls are not whole');
        same(M.openings.filter(o => (o.rooms || []).includes('cold_tunnel')).map(o => o.id + (o.cave ? ':cave' : '')).sort().join(), 'open_cold_annex,open_cold_tunnel:cave', 'the tunnel\'s two ends: the cave\'s mouth and the intact part\'s doorway');
        ok(STY.cold_tunnel && STY.cold_tunnel.ice && STY.cold_annex && !STY.cold_annex.ice, 'the tunnel is not icy, or the intact part is frozen');
        ok(M.props.filter(p => p.room === 'cold_annex').length >= 3, 'the intact part has no equipment');
        const hw = M.decor.find(x => x.id === 'lab_cold_stairwell'), pd = M.portals.find(p => p.id === 'portal_lab_cold'); ok(hw && hw.kind === 'stairwell' && !hw.up && hw.room === 'experiment_lab' && JSON.stringify(hw.rect) === JSON.stringify(pd.rect), 'the lab\'s stairwell is not drawn on its doorway');
        const racks = M.props.filter(p => p.room === 'cold_storage' && p.kind === 'toppled_rack'); same(racks.length, 2, 'toppled racks');
        for (const k of racks) { same(k.shape, 'poly', k.id + ' is not an outline'); let best = null; for (let i = 0; i < 4; i++) { const a = k.poly[i], b = k.poly[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!best || L > best.L) best = { L, dx: (b[1] > a[1] ? 1 : -1) * (b[0] - a[0]), dy: Math.abs(b[1] - a[1]) }; }
            const ang = Math.atan2(best.dx, best.dy) * 180 / Math.PI; ok(Math.abs(ang + 15) < 1.5, k.id + ' lies at ' + ang.toFixed(1) + ' degrees, not the -15 of its sprite'); ok(best.L / 20 > 3.8 && best.L / 20 < 4.4, k.id + ' is ' + (best.L / 20).toFixed(2) + ' tiles long'); }
        ok(M.decor.some(x => x.room === 'cold_storage' && x.kind === 'ice_sheet' && x.path.length > 8), 'no ice on the cave\'s floor'); ok(M.floors.some(f => f.room === 'cold_storage'), 'no floor style');
        const r = J(`(function(){ const F = facilityBuild({ snap: true, margin: 0.4 }), c = F.byId.get('cold_storage'), n = c.poly.length, side = []; let rock = 0; for (let i = 0; i < n; i++) { if (c.edgeKinds[i] !== 'rock') continue; rock++; const a = c.poly[i], b = c.poly[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1]; if (dx * dy > 0 && Math.abs(Math.abs(dx) - Math.abs(dy)) < 1e-6) side.push(i); }
            const solid = F.solids.filter(s => /cold_rack/.test(s.id)).map(s => !facilityWalkable((s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2, F) && s.tilted); return { rock, side, solid, kinds: c.edgeKinds.length === n }; })()`);
        ok(r.rock >= 10, 'rock edges: ' + r.rock); same(r.side.join(), '', 'cave pieces at 45 degrees (seen side-on)'); same(r.solid.join(), 'true,true', 'the racks are not solid or not lying at an angle'); same(r.kinds, true, 'the edge kinds do not match the outline');
    });
    check('every door is on a wall its two rooms share, none overlaps another, and no candidate duplicates a confirmed door', () => {
        const v = J('facilityValidateCached()'); same(v.errors.length, 0, v.errors.join(' | '));
        const r = J(`(function(){ const F = facilityGet(), pairs = new Set(F.connections.map(c => c.rooms.slice().sort().join('|'))); let overlap = 0; for (let i = 0; i < F.openings.length; i++) for (let j = i + 1; j < F.openings.length; j++) { const a = F.openings[i], b = F.openings[j]; if (Math.hypot((a.a[0] + a.b[0]) / 2 - (b.a[0] + b.b[0]) / 2, (a.a[1] + a.b[1]) / 2 - (b.a[1] + b.b[1]) / 2) < 1.2) overlap++; }
            return { dupes: F.candidates.filter(c => pairs.has(c.rooms.slice().sort().join('|'))).map(c => c.id), overlap }; })()`);
        same(r.dupes.length, 0, 'candidates already confirmed: ' + r.dupes.join()); same(r.overlap, 0, 'two doors overlap');
    });

    group('FURNITURE: a server room at the front, science lab equipment in the lab, and glass');
    check('the Server Room is rows of server racks, a console and the junction (build 2026-11-07qq: its computer desks went), and the Experiment Lab a science lab (benches, a fume hood, glass test chambers beside the tank); every piece is solid', () => {
        const M = J('FACILITY_MAP'), count = (room, kind) => M.props.filter(p => p.room === room && p.kind === kind).length;
        ok(count('front_lobby', 'server_rack') >= 4, 'server racks'); same(count('front_lobby', 'console'), 1, 'the console'); same(count('front_lobby', 'junction'), 1, 'the junction'); same(count('front_lobby', 'computer_desk') + count('front_lobby', 'reception_desk'), 0, 'the lobby furniture');
        ok(count('experiment_lab', 'lab_bench') >= 2, 'lab benches'); same(count('experiment_lab', 'fume_hood'), 1, 'fume hood'); ok(count('experiment_lab', 'test_chamber') >= 2, 'test chambers'); ok(M.props.some(p => p.id === 'lab_tank'), 'the big tank');
        const bad = J(`(function(){ const F = facilityGet(); return F.solids.filter(s => ['server_rack', 'junction', 'pallet_rack', 'lab_bench', 'fume_hood', 'test_chamber'].includes(s.kind)).filter(s => { const c = s.shape === 'circle' ? s.at : [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2]; return facilityWalkable(c[0], c[1], F); }).map(s => s.id); })()`);
        same(bad.length, 0, 'walkable pieces of furniture: ' + bad.join());
    });
    check('nothing stands in a doorway: every door has two clear tiles of floor on each side of it, and no piece of furniture touches a door\'s span', () => {
        const r = J(`(function(){ const F = facilityGet(), bad = []; for (const o of F.openings) { if (o.cave || o.open) continue; /* (a mouth in the rock is no door: the Nest's ways stand near some on purpose, build 2026-11-12a; nor a room's whole side open onto the next: the Lounge's, build 2026-11-13g) */ const mx = (o.a[0] + o.b[0]) / 2, my = (o.a[1] + o.b[1]) / 2, h = Math.abs(o.a[1] - o.b[1]) < 1e-6, half = Math.hypot(o.a[0] - o.b[0], o.a[1] - o.b[1]) / 2;
            for (const side of [-1, 1]) for (const along of [-half + 0.6, 0, half - 0.6]) for (const dist of [1, 2]) { const x = h ? mx + along : mx + side * dist, y = h ? my + side * dist : my + along; if (!facilityWalkable(x, y, F)) bad.push(o.id + '@' + side + ',' + along.toFixed(1) + ',' + dist); } } return bad; })()`);
        same(r.length, 0, 'blocked in front of a door: ' + r.slice(0, 6).join(' '));
    });
    check('the server room stays walkable: from the west door round the racks to the east door and the bathroom door, all inside the room', () => {
        const r = J(`(function(){ const F = facilityBuild({ closed: ['front_lobby'] }), W = __door('door_lobby_hallway_west'), E = __door('door_lobby_hallway_east'), B = __door('door_security_lobby'), cells = facilityFlood(W.mx - 1, W.my - 3, F), rooms = new Set(), has = (x, y) => cells.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.1);   // (the lobby's doors shut, so the flood is the lobby's own floor)
            for (const q of cells) rooms.add(facilityRoomAt(q[0], q[1], F).id); return { east: has(E.mx, E.my - 3), bath: has(B.mx - 3, B.my), rooms: Array.from(rooms), n: cells.length }; })()`);
        same(r.east, true, 'the east door is cut off'); same(r.bath, true, 'the bathroom door is cut off'); same(r.rooms.join(), 'front_lobby', 'the flood left the lobby'); ok(r.n > 150, 'only ' + r.n + ' cells of lobby floor');
    });
    check('the lab stays walkable (the new lab, build 2026-11-13a): from the foot of its staircase along the aisles between the benches and the tanks to the far west end, and in front of the fume hood and the Cold Storage\'s stairwell', () => {
        const r = J(`(function(){ const F = facilityBuild({ closed: ['experiment_lab'] }), L = F.byId.get('experiment_lab'), z = F.ramps.find(q => q.id === 'r_lab_stair').zone, hood = F.solids.find(s => s.id === 'lab_hood'), tank = F.solids.find(s => s.id === 'lab_tank'), well = F.portals.find(p => p.id === 'portal_lab_cold'), cells = facilityFlood(z.c1 - 0.5, (z.y0 + z.y1) / 2, F), has = (x, y) => cells.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.1), rooms = new Set(cells.map(q => facilityRoomAt(q[0], q[1], F).id));
            return { hood: has((hood.bb[0] + hood.bb[2]) / 2, hood.bb[3] + 1.5), tank: has(tank.at[0] - tank.r - 1.5, tank.at[1]), west: has(L.bb[0] + 2.5, (L.bb[1] + L.bb[3]) / 2), well: has(well.arrive[0], well.arrive[1]), rooms: Array.from(rooms), aisle: has((L.bb[0] + L.bb[2]) / 2, (L.bb[1] + L.bb[3]) / 2) }; })()`);
        same(r.hood, true, 'cannot reach the fume hood'); same(r.tank, true, 'cannot reach the old tank\'s end'); same(r.west, true, 'cannot reach the far west end'); same(r.well, true, 'cannot reach the stairwell'); same(r.aisle, true, 'the aisle is blocked'); same(r.rooms.join(), 'experiment_lab', 'the flood left the lab');
    });
    check('the observation deck looks onto the arena through glass: the whole shared wall is a window on both sides, solid to movement, and the arena is still sealed', () => {
        const r = J(`(function(){ const F = facilityGet(), w = F.windows.find(x => x.id === 'deck_window_arena'), pieces = F.walls.filter(x => x.window === 'deck_window_arena'), rooms = Array.from(new Set(pieces.map(x => x.room))).sort(); const D = F.byId.get('observation_deck'), y = (D.bb[1] + D.bb[3]) / 2, x = D.bb[2];
            return { rooms, n: pieces.length, through: facilityCanStep(x - 2, y, x + 2, y, F), back: facilityCanStep(x + 2, y, x - 2, y, F), len: Math.hypot(w.a[0] - w.b[0], w.a[1] - w.b[1]) }; })()`);
        same(r.rooms.join(), 'arena,observation_deck', 'glass on both sides'); ok(r.n >= 1 && r.len > 5, 'glass pieces ' + r.n); same(r.through, false, 'walked through the deck window'); same(r.back, false, 'walked back through it'); same(J('facilityValidateCached().errors.length'), 0, 'the validator is unhappy');
    });

    group('DOORS AND THE BLOCKED ZONE');
    check('every door is a sliding access door: the map says so, and a confirmed opening carries it', () => {
        same(J('FACILITY_MAP.door_type'), 'sliding_access_door', 'door type');
        const o = J(`facilityBuild({ openings: [{ id: 'd', a: [760, 470], b: [785, 470], rooms: ['front_lobby', 'experiment_lab'] }] }).openings.find(x => x.id === 'd').door`); same(o, 'sliding_access_door', 'compiled opening');
        const D = J(`facilityGet().openings.map(x => [x.id, x.door])`); same(D.find(x => x[0] === 'door_stair_teleport_2')[1], 'sliding_access_door', 'the stair room door'); same(D.find(x => x[0] === 'open_stair_mouth')[1], null, 'the staircase foot has no door');
    });
    check('the zone to the right (the catwalks) is blocked off for now: marked so, in no connection, with its exits not walkable', () => {
        const M = J('FACILITY_MAP'), c = M.rooms.find(r => r.id === 'catwalks'); same(c.development, 'blocked_off_for_now', 'marker'); ok(!M.connections.some(x => x.rooms.includes('catwalks')), 'a confirmed connection into it');
        ok(M.external_exits.filter(e => e.room === 'catwalks').every(e => !e.walkable), 'an exit is walkable'); same(J('facilityReachable(\'arena\', \'catwalks\', null, false)'), false, 'reachable');
    });

    group('ELEVATION: the arena is sunken, the observation deck is raised, with steps at their doors (drawing only)');
    check('levels carry heights: the arena is below the ground floor, the deck and catwalks above it, and every room\'s level has one', () => {
        const M = J('FACILITY_MAP'), H = {}; for (const l of M.levels) H[l.id] = l.height;
        ok(H[-1] < 0 && H[0] === 0 && H[1] > 0 && H[2] > H[1], 'heights ' + JSON.stringify(H)); const lv = id => M.rooms.find(r => r.id === id).level;
        same(lv('arena'), -1, 'arena'); same(lv('observation_deck'), 2, 'deck'); same(lv('catwalks'), 2, 'catwalks'); same(lv('lab_hallway'), 0, 'hallway');
        ok(M.rooms.every(r => H[r.level] !== undefined), 'a room has a level with no height');
        ok(-H[-1] >= 1.5 && H[2] - H[0] >= 3 && H[2] - H[0] > -H[-1], 'the drop into the arena and the rise to the deck should be drastic, the deck the higher spike');
    });
    check('the floor height is exact in the middle of a room and slopes continuously through each ramp zone', () => {
        const r = J(`(function(){ const F = facilityGet(), sc = facilityScale(), out = {}; const hz = id => facilityRoomHeight(id, F);
            const arena = F.byId.get('arena'), deck = F.byId.get('observation_deck'), hall = F.byId.get('lab_hallway');
            out.arena = facilityHeightAt((arena.bb[0] + arena.bb[2]) / 2, (arena.bb[1] + arena.bb[3]) / 2 + 6, F); out.deck = facilityHeightAt((deck.bb[0] + deck.bb[2]) / 2, (deck.bb[1] + deck.bb[3]) / 2, F);
            out.hz = [hz('arena'), hz('observation_deck'), hz('lab_hallway')];
            out.ramps = F.ramps.filter(q => q.zone && !/^r_sd_/.test(q.id)).map(q => {   /* (THE UNDERGROUND's flights and banks, r_sd_: tests/underground.js) */ const z = q.zone, pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, v = z.c0 + (z.c1 - z.c0) * t, x = z.axis === 'x' ? v : (z.x0 + z.x1) / 2, y = z.axis === 'x' ? (z.y0 + z.y1) / 2 : v; pts.push(facilityHeightAt(x, y, F)); } let worst = 0; for (let i = 1; i < pts.length; i++) worst = Math.max(worst, Math.abs(pts[i] - pts[i - 1])); return { id: q.id, a: pts[0], b: pts[40], hA: z.hA, hB: z.hB, step: worst, steps: z.steps, levels: Array.from(new Set(pts.map(v => v.toFixed(6)))).length, mono: pts.every((v, i) => !i || (z.hB > z.hA ? v >= pts[i - 1] - 1e-9 : v <= pts[i - 1] + 1e-9)) }; });
            return out; })()`);
        same(r.arena, r.hz[0], 'arena floor'); same(r.deck, r.hz[1], 'deck floor');
        ok(r.ramps.length === 6, 'ramps with zones: ' + r.ramps.length);   // (the electrical domain's steps gone 2026-12-11; and the Nest's way down, a slope, since build 2026-11-12a; the Experiment Lab's staircase since build 2026-11-13a; the subway's steps since build 2026-11-15c)
        for (const q of r.ramps) { ok(Math.abs(q.a - q.hA) < 1e-9 && Math.abs(q.b - q.hB) < 1e-9, q.id + ' does not start and end at its two levels'); if (q.steps) { ok(q.mono && q.levels === q.steps + 1, q.id + ' is not ' + q.steps + ' clean treads: ' + q.levels + ' levels'); } else ok(q.step <= Math.abs(q.hB - q.hA) / 40 * 1.5 + 1e-9, q.id + ' jumps instead of sloping: ' + q.step); }
    });
    check('the arena door steps down and the deck door steps up, and each connection across levels names its ramp', () => {
        const M = J('FACILITY_MAP'), r = J(`(function(){ const F = facilityGet(), A = __door('door_arena_hallway', F), D = __door('door_teleport_1_deck', F); const hh = (m, d) => [facilityHeightAt(m.mx - (m.h ? 0 : d), m.my - (m.h ? d : 0), F), facilityHeightAt(m.mx + (m.h ? 0 : d), m.my + (m.h ? d : 0), F)]; return { a: hh(A, 4), d: hh(D, 4) }; })()`);
        const lo = Math.min(...r.a), hi = Math.max(...r.a); ok(lo < 0 && hi >= -1e-9 && hi - lo > 0.1, 'no drop at the arena door ' + r.a.join()); ok(Math.max(...r.d) > 0.1, 'no rise at the deck door ' + r.d.join());
        same(M.connections.find(c => c.id === 'conn_arena_hallway').ramp, 'r_arena_steps', 'arena ramp'); same(M.connections.find(c => c.id === 'conn_teleport_1_deck').ramp, 'r_deck_door_steps', 'deck ramp');
    });
    check('the two door ramps are little staircases with a riser prism per tread tile, a flat tread under each; the curved stair stays smooth', () => {
        const M = J('FACILITY_MAP'), n = id => M.ramps.find(r => r.id === id).zone.steps | 0; ok(n('r_arena_steps') >= 2 && n('r_deck_door_steps') >= 2, 'no steps'); same(n('r_teleport_stairs'), 0, 'the curved stair is stepped');
        const src = rd('js/facilityplay.js'); ok(/fp: "stair"/.test(src) && /fp === "stair"/.test(src), 'no stair item drawn');
    });
    check('the validator rejects a level with no height and a ramp zone that is not a proper rectangle', () => {
        const r = J(`(function(){ const M = FACILITY_MAP, lv = M.levels.slice(), rp = M.ramps[0].zone; M.levels = lv.filter(l => l.id !== -1); let a; try { a = facilityValidate(facilityBuild({})).errors; } catch (e) { a = [String(e)]; } M.levels = lv;
            const keep = rp.rect; M.ramps[0].zone.rect = [10, 10, 5, 5]; let b; try { b = facilityValidate(facilityBuild({})).errors; } catch (e) { b = [String(e)]; } M.ramps[0].zone.rect = keep; return { a, b, ok: facilityValidate(facilityBuild({})).errors }; })()`);
        ok(r.a.length > 0, 'a level with no height passed'); ok(r.b.length > 0, 'an inside-out ramp zone passed'); same(r.ok.length, 0, 'the data stopped validating after the probe: ' + r.ok.join(' | '));
    });
    group('THE DRESSING: floors, decor and furniture fill the rooms out (paint and light, plus solid pieces)');
    check('every room you can walk in has a floor covering from the known styles, and the decor and furniture are plentiful', () => {
        const M = J('FACILITY_MAP'), src = rd('js/facilitydecor.js'), styles = ['carpet', 'plate', 'tile', 'labtile', 'concrete', 'grate', 'polished', 'wood', 'sand'];
        for (const st of styles) ok(new RegExp('\\b' + st + ':\\s+\\{ base').test(src), st + ' is not a floor style in the drawing code');
        const dressed = new Set(M.floors.map(f => f.room)); for (const f of M.floors) ok(styles.includes(f.style), f.room + ' has the unknown floor ' + f.style);
        for (const r of M.rooms) ok(dressed.has(r.id), r.id + ' has no floor covering');
        ok(M.decor.length >= 200, 'decor: ' + M.decor.length); const dressing = M.props.filter(p => !/^(lobby_desk|lab_tank|computers_|racks_|lab_bench_|lab_hood|chamber_|arena_)/.test(p.id)); ok(dressing.length >= 60, 'dressing props: ' + dressing.length);
        for (const r of M.rooms) if (r.id.slice(0, 3) !== 'sd_') ok(M.decor.filter(d => d.room === r.id).length >= 4, r.id + ' has little decor');   // (not THE UNDERGROUND's pieces: its layout only for now, the owner, 2026-12-07: "Layout only"; dressed in 3D by the sewer look)
    });
    check('every kind of decor and furniture in the data has drawing code, and every id is unique', () => {
        const M = J('FACILITY_MAP'), src = rd('js/facilitydecor.js') + rd('js/facilitystyleall.js') + rd('js/facilitysewers.js') + rd('js/nestways.js') + rd('js/propsprites.js'),   /* (the Nest's ways and its chests' sprites, build 2026-11-12a) */ play = rd('js/facilityplay.js');
        const wall = new Set(['poster', 'vent', 'pipe', 'wall_light', 'screen', 'board', 'whiteboard', 'exit_sign', 'clock', 'graffiti', 'panel', 'banner', 'mirror', 'shelf', 'sign', 'hazard_sign', 'cable_run', 'window_blind', 'crack', 'vein', 'beam', 'chain', 'claw', 'ooze_drip', 'lamp', 'ladder', 'scoreboard', 'plate', 'moss', 'bulbs', 'monitor_bank', 'garage_door', 'gun_rack', 'portal_door', 'outfall', 'collapse', 'sealed_hatch', 'sewer_arch', 'brood_hole', 'resin', 'relay_node']);   // (brood_hole, resin: the Sewers' Nest; relay_node: a relay's small wall node, build 2026-11-07qq)
        const missing = []; for (const d of M.decor) { if (d.kind === 'area') { if (!/d\.kind === "area"/.test(rd('js/facilitynet.js'))) missing.push(d.kind); continue; }   // (an AREA is not drawn: it names a part of a room for the zone tag, js/facilitynet.js facilityAreaAt)
            if (wall.has(d.kind)) { if (!new RegExp('\\b' + d.kind + ':\\s*\\(it, f\\)').test(src)) missing.push(d.kind); } else if (!new RegExp('k === "' + d.kind + '"').test(src) && !new RegExp('d\\.kind === "' + d.kind + '"').test(play)) missing.push(d.kind); }   // (a stairwell is an item of its own: js/facilityplay.js places it by its kind)
        const kit = rd('js/propsprites.js'), view = rd('design/style-evolution/live/floor.js');
        for (const p of M.props) if (p.kind && !new RegExp('(kind|k) === "' + p.kind + '"').test(src + play) && !new RegExp('\\b' + p.kind + ': "sewer"').test(kit) && !(p.kind === 'culvert' && /'culvert'/.test(view))) missing.push(p.kind);   // (THE UNDERGROUND's: the sewer kit's kinds drawn from its sheet, js/propsprites.js PS_FAMILY; a culvert in the 3D view only)
        same(Array.from(new Set(missing)).join(), '', 'kinds with no drawing code');
        const ids = M.decor.map(d => d.id).concat(M.props.map(p => p.id)); same(new Set(ids).size, ids.length, 'duplicate ids');
    });
    check('the dressing validates on the snapped copy the game plays on: wall decor is on a real solid wall, on the side the camera sees, and floor decor lies inside its room', () => {
        const r = J(`(function(){ const M = FACILITY_MAP, keep = M.decor, bad = [
            { id: 'x_wrong_side', room: 'front_lobby', kind: 'poster', a: [410, 410], b: [450, 410] },
            { id: 'x_on_glass', room: 'experiment_lab', kind: 'poster', a: [470, 530], b: [510, 530] },
            { id: 'x_not_wall', room: 'front_lobby', kind: 'poster', a: [510, 330], b: [550, 330] },
            { id: 'x_over_door', room: 'lab_hallway', kind: 'vent', a: [410, 410], b: [450, 410] },
            { id: 'x_outside', room: 'crystal_chamber', kind: 'stain', at: [1500, 1500], radius: 20, colour: '#000000' },
            { id: 'x_rug_leaves', room: 'security_room', kind: 'rug', rect: [800, 270, 1100, 410], colour: '#ffffff' },
            { id: 'x_hidden_diag', room: 'arena', kind: 'crack', a: [530, 770], b: [550, 810] },
            { id: 'x_outside_but_front', room: 'arena', kind: 'crack', outside: true, a: [610, 828], b: [680, 812] }];
            const out = {}; for (const b of bad) { M.decor = [b]; let e; try { e = facilityValidateDressing(facilityBuild({ snap: true, margin: 0.3 })); } catch (err) { e = [String(err)]; } out[b.id] = e.length; }
            M.decor = keep; out.good = facilityValidateDressing(facilityBuild({ snap: true, margin: 0.3 })).length; return out; })()`);
        for (const id of ['x_wrong_side', 'x_on_glass', 'x_not_wall', 'x_over_door', 'x_outside', 'x_rug_leaves', 'x_hidden_diag', 'x_outside_but_front']) ok(r[id] > 0, id + ' passed'); same(r.good, 0, 'the real data stopped validating after the probe');
    });
    check('the arena\'s rock walls are detailed (outside faces; straight since build 2026-11-16e, the owner: "less nooks", so nothing hangs on a slant), and the catwalks are scaffolding, not a room: marked so in the data, no wall decor (there are no walls to hang it on), floor markings and furniture on the deck', () => {
        const M = J('FACILITY_MAP'), A = M.decor.filter(d => d.room === 'arena' && d.a && d.b && d.kind !== 'lane'), K = M.decor.filter(d => d.room === 'catwalks');
        ok(A.length >= 40, 'arena wall decor: ' + A.length); same(A.filter(d => d.a[0] !== d.b[0] && d.a[1] !== d.b[1]).map(d => d.id).join(), '', 'rock decor on a slant (the arena\'s walls run straight)'); ok(A.filter(d => d.outside).length >= 12, 'outside-face decor: ' + A.filter(d => d.outside).length);
        ok(new Set(A.map(d => d.kind)).size >= 12, 'arena decor kinds: ' + new Set(A.map(d => d.kind)).size); for (const k of ['vein', 'beam', 'chain', 'claw', 'ooze_drip', 'lamp', 'scoreboard', 'bulbs', 'moss', 'crack']) ok(A.some(d => d.kind === k), 'no ' + k + ' on the arena walls');
        same(M.rooms.find(r => r.id === 'catwalks').structure, 'scaffold', 'the catwalks are not marked as scaffolding'); same(K.filter(d => d.a && d.b && d.kind !== 'lane' && d.kind !== 'arrows').length, 0, 'wall decor on the catwalks'); ok(K.length >= 10, 'catwalk floor decor: ' + K.length); ok(M.props.filter(p => p.room === 'catwalks').length >= 12, 'catwalk furniture: ' + M.props.filter(p => p.room === 'catwalks').length);
        for (const k of ['speaker', 'floodlight', 'spool', 'generator', 'console', 'chair', 'toolbox']) ok(M.props.some(p => p.room === 'catwalks' && p.kind === k), 'no ' + k + ' on the catwalks');
    });
    check('the furniture never walls anything off: from the crystal you can walk to nearly every floor tile of every room (an interior from its own doorway), so a prop never seals a pocket or a door (a gate seals its area on purpose: the walk goes through the gates)', () => {
        const r = J(`(function(){ const F = facilityBuild({ snap: true, margin: 0.3 }); F.solids = F.solids.filter(s => s.kind !== 'gate' && s.kind !== 'boss_gate' && s.kind !== 'rubble' && s.kind !== 'secret_door' && s.kind !== 'rubble_heap'); for (const s of F.solids) if (/^sd_.*_water$/.test(s.id)) s.open = true; F._ix = null;   /* (THE UNDERGROUND: its secret door and rubble heap close their ways as found, on purpose; its water walked LOW, as a Technomancer's mech lets it be) */ const cr = F.byId.get('crystal_chamber').objects[0].at, fl = facilityFlood(Math.round(cr[0]) + 2, Math.round(cr[1]) + 1, F), reach = new Set(fl.map(c => Math.round(c[0]) + ',' + Math.round(c[1]))), tot = {}, got = {};   // (a gate, and the choke of rubble across the Sewers' collapsed tunnel, seal their floor on purpose and open in play: the walk goes through them)
            for (const p of F.portals) { if (!F.interiors.some(i => i.id === p.room)) continue; const m = [(p.rect[0] + p.rect[2]) / 2, (p.rect[1] + p.rect[3]) / 2]; for (const c of facilityFlood(Math.round(m[0]), Math.round(m[1]), F)) reach.add(Math.round(c[0]) + ',' + Math.round(c[1])); }   // (an interior is reached from its own doorway)
            for (let x = Math.floor(F.bounds.minX); x <= Math.ceil(F.bounds.maxX); x++) for (let y = Math.floor(F.bounds.minY); y <= Math.ceil(F.bounds.maxY); y++) { if (!facilityWalkable(x, y, F)) continue; const room = facilityRoomAt(x, y, F); if (!room || room.id === 'nest_area' || FP_NEST_ROOMS.has(room.id) || room.id === 'catwalks' || room.id === 'catwalk_spur') continue;   /* (the Catwalk Spur is reached by a REEF climb, as the Nest's shelf is) */ tot[room.id] = (tot[room.id] || 0) + 1; if (reach.has(x + ',' + y)) got[room.id] = (got[room.id] || 0) + 1; }
            const out = {}; for (const id in tot) out[id] = (got[id] || 0) / tot[id]; return out; })()`);
        for (const id in r) ok(r[id] >= 0.9, id + ': only ' + Math.round(r[id] * 100) + '% of its floor is reachable from the crystal');
        ok(Object.keys(r).length >= 11, 'rooms checked: ' + Object.keys(r).length);
    });

    group('THE INSPECTION MAP (the dock\'s MAP button)');
    check('it toggles and draws without throwing, and it has no layers: the builder\'s debug view (layer switches, the readout and rule check, PLAY, F3, ?facility) is gone, and only the dock\'s MAP button opens it', () => {
        same(J('typeof facilityInspect.layers'), 'undefined', 'layers'); same(run('facilityInspectToggle()'), true, 'on'); same(run('facilityInspectToggle()'), false, 'off');
        run('facilityInspect.on = true; facilityInspectDraw(); facilityInspect.on = false;');
        const src = rd('js/facility.js'), html = rd('game.html'), view = src.slice(src.indexOf('THE INSPECTION MAP')).replace(/\/\/.*$/gm, '');   // (its code, without the comments)
        ok(!/addEventListener\("keydown"/.test(src) && !/location\.search/.test(src), 'a key or an address flag can still open it'); ok(!/facilityDebug/.test(src + html + rd('js/facilityplay.js')), 'the debug view\'s names are still there');
        ok(!/RULES OK|CONFIRMED OPENINGS|data-layer|"OUTLINES"|"COLLISION"|"OPENINGS"|"NAV"|PLAY|facilityValidate|facilityNavEdges|facilityComponents/.test(view), 'a debug layer, the readout or PLAY is still in the view\'s code');
        ok(/id="btnFacility"[^>]*onclick="facilityInspectToggle\(\)"/.test(html), 'the dock button does not open it');
    });
    check('it draws on its own canvas with the game\'s isometric projection and does not touch the game canvas', () => {
        const src = rd('js/facility.js'); ok(/TILE_W/.test(src) && /TILE_H/.test(src), 'not the game projection'); ok(!/\bctx\./.test(src), 'it draws on the game canvas');
        const p = J('[facilityProjectProbe = _facProject(20, 30, 0, 800, 600), _facProject(21, 30, 0, 800, 600)]'); ok(p[1][0] > p[0][0] && p[1][1] > p[0][1], 'x does not run down-right on screen');
    });

    group('THE INSPECTION MAP (real browser)');
    const P = measure(1180, 820, ''), Q = measure(1180, 820, '?facility');
    if (P === null) console.log('  (no Chromium here: skipped)');
    else {
        check('the dock\'s MAP button opens it over the page: a bar of FIT, +, − and ✕ CLOSE and nothing else (no layer switches, no PLAY), the rooms drawn on its canvas; + and − zoom, FIT puts it back, ✕ CLOSE closes it; F3 and ?facility open nothing; no page error', () => {
            ok(P && !P.err, 'the probe: ' + JSON.stringify(P)); same(P.errors.length, 0, 'page errors: ' + P.errors.join(' | ')); same(P.startedClosed, true, 'it was open at the start'); same(P.f3, false, 'F3 opened it'); same(P.title, 'Facility map: look the facility over', 'the button\'s title');
            same(P.open, true, 'the MAP button did not open it'); same(P.buttons.join(), 'FIT,+,−,✕ CLOSE', 'the bar'); same(P.layers, 0, 'layer switches'); same(P.oldView, false, 'the old debug view\'s element is there'); ok(P.lit > 3000, 'little is drawn: ' + P.lit + ' lit pixels');
            ok(Math.abs(P.zoomIn / P.z0 - 1.25) < 1e-6, '+ did not zoom by a quarter: ' + P.zoomIn / P.z0); ok(Math.abs(P.zoomOut / P.zoomIn - 0.8) < 1e-6, '− did not zoom back: ' + P.zoomOut / P.zoomIn); ok(Math.abs(P.fit - P.z0) < 1e-9, 'FIT did not put the zoom back: ' + P.fit + ' vs ' + P.z0); same(P.closed, true, '✕ CLOSE did not close it');
        });
        check('?facility on the address opens nothing', () => { ok(Q && !Q.err, 'the probe: ' + JSON.stringify(Q)); same(Q.startedClosed, true, '?facility opened it'); });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
