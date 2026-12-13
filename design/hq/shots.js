// DRAFT PICTURES OF THE CORPORATE HEADQUARTERS (docs/CORPORATE-HQ.md §4; the agent's draft, nothing in the game).
//   node design/hq/shots.js [take ...]      takes: today, hallA, hallB, shop, plazaA, plazaB (all when none named); then the contact sheet
//   node design/hq/shots.js r2 | r2hallA ... round 2 (§7): r2hallA, r2hallB, r2plazaA, r2plazaB; then the round-2 contact sheet. A pic with cam: 'low' is taken in a page with ?cam=low
//                                            (the game's own camera over the web), looking along the floor the way its `look` says (VIEW3D.twist)
// The game itself (game.html, the players' game off the web: ?engine=3d&battles=cards&instinct&tutorial=skip) in Chromium at 1024x768, deviceScaleFactor 2, its own 3D view and
// camera. For a draft take, a COPY of dist/view3d.js is served with two things spliced in (nothing on disk changes): the draft pieces (design/hq/_hqdraft.js, inside the props'
// scope) and a call to window.__HQ(map) right after the view reads the game's map, where the take's layout below edits the map's records before anything is built: the
// floor's look, the pieces taken out and the draft pieces put in. Each take has a game-camera shot (zoom 1, centred on the player as in play) and a wide shot (zoomed out).
// The 2D drawn over the picture (the HUD, the bars, the names) is hidden for every picture, today's too, so they compare. Needs Playwright (the environment's) and ImageMagick.
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), OUT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
let INJECT = null;
function serve() { return new Promise(res => { const s = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); r.end(); return; }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } if (p === '/dist/view3d.js' && INJECT) d = INJECT(String(d)); r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(d); }); });
  s.listen(0, '127.0.0.1', () => res(s)); }); }
function splice(src) {
  const MARK = '/* design/props/models/whiteboard.js */', MAP = 'const map = view3dMap(VIEW3D_GAME.fp.F, VIEW3D_ROOMS, true);', LC = 'function view3dLowCam() {';
  if (src.indexOf(MARK) < 0 || src.indexOf(MAP) < 0 || src.indexOf(LC) < 0) throw new Error('dist/view3d.js: the splice points were not found');
  return src.replace(LC, LC + ' window.__LOWCAM = LOWCAM;').replace(MARK, '/* design/hq/_hqdraft.js (DRAFT, spliced for the pictures) */\n' + fs.readFileSync(path.join(__dirname, '_hqdraft.js'), 'utf8') + '\n;\n' + MARK)
    .replace(MAP, MAP + '\nif (typeof window.__HQ === "function") window.__HQ(map);');
}

// ── THE LAYOUTS: run in the page (window.__HQ), the take from the address (&hqtake=) ──
function pageLayouts() {
  const take = (/[?&]hqtake=(\w+)/.exec(location.search) || [])[1] || 'today';
  window.__HQ_TAKE = take; window.__HQ_GROUND = {};
  window.__HQ = function (map) {
    if (take === 'today') return;
    const recs = map.lab.rooms, R = id => recs.find(r => r.id === id); let n = 0;
    const P = (room, variant, x, y, o) => { o = o || {}; const w = o.w || 1, d = o.d || 1, s = { id: 'hq_' + (n++), kind: 'hqdraft', room, bb: [x - w / 2, y - d / 2, x + w / 2, y + d / 2], c: [x, y], fam: 'hqdraft', variant, cover: false, low: false };
      if (typeof o.face === 'number') s.face = o.face; R(room).solids.push(s); return s; };
    // THE WHOLE FLOOR, SLEEK HQ: the floor a near-white, the walls' base band light wood, the building's cyan kept for light; the clutter taken out (vending machines, coolers, bins, pot plants)
    const H = R('lab_hallway');
    H.style = Object.assign({}, H.style, { acc: '#6ff2ff', wain: '#cfa77a', fa: '#f6f8f9', fb: '#e6ecee' });
    H.solids = H.solids.filter(s => !/^hx_(vending|cooler|bin|plant)_/.test(s.id));
    const N = 26.0, Sy = 33.0, BACK = Math.PI;   // (the hallway's north row, its south row; a piece facing north)
    if (take === 'hallA') {   // A: glass cases and wall screens alternating along both walls
      P('lab_hallway', 'case.card:1', 22.9, N, { d: 0.8 }); P('lab_hallway', 'screen.match:0', 24.7, N, { w: 2 }); P('lab_hallway', 'case.statue:2', 26.5, N, { d: 0.8 });
      P('lab_hallway', 'screen.rank:1', 28.3, N, { w: 2 }); P('lab_hallway', 'case.pack:0', 30.0, N, { d: 0.8 });
      P('lab_hallway', 'case.statue:4', 26.7, Sy, { d: 0.8, face: BACK }); P('lab_hallway', 'totem.rank:2', 28.5, Sy + 0.1, { w: 1.8, face: BACK }); P('lab_hallway', 'case.card:5', 30.3, Sy, { d: 0.8, face: BACK });
      P('lab_hallway', 'totem.match:3', 32.1, Sy + 0.1, { w: 1.8, face: BACK }); P('lab_hallway', 'case.pack:1', 33.9, Sy, { d: 0.8, face: BACK }); P('lab_hallway', 'totem.rank:4', 35.6, Sy + 0.1, { w: 1.8, face: BACK });
    }
    if (take === 'hallB') {   // B: low white plinths with statues between tall card display walls (on the north wall flat; on the south wall standing out from it, cards on both faces)
      P('lab_hallway', 'cardwall:2', 23.5, 25.62, { w: 2, d: 0.2 }); P('lab_hallway', 'plinth:949', 25.3, 26.15); P('lab_hallway', 'cardwall:2', 27.1, 25.62, { w: 2, d: 0.2 });
      P('lab_hallway', 'plinth:927', 28.9, 26.15); P('lab_hallway', 'cardwall:1', 29.95, 25.62, { w: 1, d: 0.2 });
      for (const x of [26.6, 29.6, 32.6, 35.6]) P('lab_hallway', 'cardwall:1.5', x, 32.7, { w: 0.2, d: 1.5, face: Math.PI / 2 });
      P('lab_hallway', 'plinth:947', 28.1, 32.9); P('lab_hallway', 'plinth:857', 31.1, 32.9); P('lab_hallway', 'plinth:953', 34.1, 32.9);
    }
    if (take === 'shop') {   // THE CARD SHOP, sleek HQ: the shelves kept (the game's own); the islands, the boxes and the cut-outs taken out; a logo wall, glass display tables, two statues
      H.solids = H.solids.filter(s => !/^hx_(display_gondola|box_|cutout)/.test(s.id) && s.id !== 'hx_display_shelf_5');
      P('lab_hallway', 'logo:4.6', 40.5, 4.95, { w: 4.6, d: 0.2 });
      P('lab_hallway', 'plinth:949', 38.9, 6.5); P('lab_hallway', 'plinth:947', 42.1, 6.5);
      P('lab_hallway', 'table', 39.3, 9.6, { w: 1.5, d: 0.9 }); P('lab_hallway', 'table', 42.3, 9.6, { w: 1.5, d: 0.9 }); P('lab_hallway', 'table', 40.8, 12.2, { w: 1.5, d: 0.9 });
      P('lab_hallway', 'totem.match:6', 46.0, 13.0, { w: 1.8, face: -Math.PI / 3 });
    }
    // ── ROUND 2 (docs/CORPORATE-HQ.md §7; the owner: "Think larger displays", "Taller features, I should feel small"; the notes §6). The Main Hallway's walk: x 23.5 to 37.5, from the
    // lounge's edge (y 25.5) to the south wall (y 33.5); its west end the pool's edge (x 21.3), the way to the plaza's door south-west of it. The iso camera looks from the south-east,
    // so what is tall stands on the north and west sides, and the front (south) is kept low or open.
    const E = Math.PI / 2;   // (a piece facing east)
    if (take === 'r2hallA') {   // A: AN ATRIUM AND A GIANT STATUE
      P('lab_hallway', 'giant:855:4.8:own', 23.2, 28.9, { w: 2.6, d: 2.6, face: E });
      P('lab_hallway', 'atrium:14:5.8', 30.7, 25.65, { w: 14, d: 0.3 });
      for (const x of [28.4, 32.0, 35.6]) P('lab_hallway', 'bannerpole:5.6', x, 33.1, { w: 0.4, d: 0.4 });
      for (const x of [26.6, 30.2, 33.8]) P('lab_hallway', 'case.card:' + (x | 0), x, 32.9, { d: 0.8, face: Math.PI });
    }
    if (take === 'r2hallB') {   // B: A HALL OF CHAMPIONS, A CARD WALL AND A WALL-SIZED SCREEN
      P('lab_hallway', 'led:6.2x3.5', 22.75, 29.6, { w: 0.9, d: 6.4, face: E });
      P('lab_hallway', 'bigcards:13x4.8', 30.8, 25.7, { w: 13, d: 0.25 });
      ['951', '953', '781', '855', '881'].forEach((f, i) => P('lab_hallway', 'champion:' + f, 26.2 + i * 2.45, 32.6, { w: 1.2, d: 1.2, face: Math.PI }));
    }
    if (/^r2plaza/.test(take)) {   // THE PLAZA, ROUND 2: the arena's floor a garden, its north edge the building's tall glass front (y 39.5), the way in from the hallway at its north-west corner
      const A = R('arena');
      A.style = { acc: '#6ff2ff', wain: '#cfa77a', fa: '#cfe3c6', fb: '#bcd6b0' }; A.floor = { room: 'arena', style: 'plate', colour: null };
      for (const id of ['arena', 'catwalks', 'catwalk_spur']) { const Q = R(id); if (Q) Q.walls = Q.walls.map(w => Object.assign({}, w, { kind: w.kind === 'rock' ? 'wall' : w.kind })); } A.decor = []; A.fixtures = []; A.solids = [];
      const G = { rects: [[17.5, 39.5, 50.5, 60.5, 'lawn']], discs: [], segs: [], at: [34, 50] }; window.__HQ_GROUND[take] = G;
      const tall = (x, y, h, s, up) => P('arena', 'talltree:' + (s || Math.round(x * 3 + y)) + ':' + h + (up ? '^' + up : ''), x, y, { w: 1.6, d: 1.6 }), mast = (x, y, h) => P('arena', 'mast:' + (h || 6.5), x, y, { w: 0.5, d: 0.5 });
      const benchAt = (x, y, face, w, up) => P('arena', 'bench:' + (w || 1.6) + (up ? '^' + up : ''), x, y, { w: w || 1.6, d: 0.5, face });
      if (take === 'r2plazaA') {   // A: A GRAND AXIS: an entry canopy, the glass front, an avenue between allées of tall trees to a monument on a compass
        P('arena', 'facade:19.8:7.2:-0.5', 32.5, 39.67, { w: 19.8, d: 0.35 });
        P('arena', 'canopy:8.2x5.6:4.4', 22.4, 42.3, { w: 8.2, d: 5.6 });
        G.rects.push([17.5, 39.5, 50.5, 44.6, 'path'], [31, 44.6, 37, 60.5, 'stone']);
        const cx = 34, cy = 53; G.discs.push([cx, cy, 4.7, 'kerb'], [cx, cy, 4.5, 'stone']);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; G.segs.push([cx + Math.cos(a) * 1.9, cy + Math.sin(a) * 1.9, cx + Math.cos(a) * 4.4, cy + Math.sin(a) * 4.4, i % 2 ? 0.14 : 0.26, 'dark']); }
        P('arena', 'monument:953:5.6', cx, cy, { w: 6, d: 6, face: Math.PI });
        for (const x of [29.6, 38.4]) for (const y of [46.0, 48.8, 57.4, 60.0]) tall(x, y, 6.4);
        for (const x of [22.5, 45.5]) for (const y of [47.5, 51.5, 55.5, 59.3]) tall(x, y, 5.6);
        for (const [x, y] of [[31.4, 47.4], [36.6, 47.4], [30.6, 52.0], [37.4, 52.0], [30.6, 54.0], [37.4, 54.0]]) mast(x, y, 6.8);
        for (const y of [46.0, 49.4, 58.7]) { benchAt(30.5, y + 1.4, E, 1.4); benchAt(37.5, y + 1.4, -E, 1.4); }
        for (const x of [27.5, 41.5]) { P('arena', 'planter:3', x, 40.3, { w: 3, d: 0.6 }); }
      } else {   // B: TERRACES AND A WATER WALL: the building raised on tall columns over the walk, lawns stepping up westward to a tall water wall, a monumental hand of cards, a grove
        P('arena', 'facade:19.8:8.6:-0.5', 32.5, 39.67, { w: 19.8, d: 0.35 });
        P('arena', 'pilotis:19.8x3.6:4.2', 32.5, 41.65, { w: 19.8, d: 3.6 });
        G.rects.push([17.5, 39.5, 50.5, 45.2, 'path'], [17.5, 52.0, 32, 55.0, 'stone']);
        // the terraces (the stair cut through them, y 52 to 55), a wide flight up the middle, the water wall along the west edge on the top terrace
        for (const [y0, y1] of [[45.5, 52], [55, 60.5]]) { const yc = (y0 + y1) / 2, d = y1 - y0;
          P('arena', 'terrace:9.5x' + d + 'x0.45', 22.25, yc, { w: 9.5, d }); P('arena', 'terrace:6.5x' + d + 'x0.9', 20.75, yc, { w: 6.5, d }); P('arena', 'terrace:3.5x' + d + 'x1.35', 19.25, yc, { w: 3.5, d }); }
        P('arena', 'steps:3x9x0.15x0.6667', 24.0, 53.5, { w: 6, d: 3, face: E });
        P('arena', 'waterwall:14.6:5.8^1.35', 18.3, 53.25, { w: 1.6, d: 14.6, face: E });
        tall(22.4, 47.2, 5.8, 3, 0.9); tall(22.4, 59.0, 5.8, 5, 0.9); tall(25.6, 47.0, 5.4, 7, 0.45); tall(25.6, 59.4, 5.4, 9, 0.45);
        benchAt(25.4, 50.6, E, 1.6, 0.45); benchAt(25.4, 56.4, E, 1.6, 0.45);
        // the court: a monumental hand of cards, masts round it
        const cx = 35.8, cy = 52.4; G.discs.push([cx, cy, 4.4, 'kerb'], [cx, cy, 4.2, 'stone']); G.rects.push([33.5, 45.2, 38.1, 48.4, 'stone']);
        P('arena', 'cardfan:6.6', cx, cy, { w: 5.4, d: 5.4 });
        for (const [x, y] of [[40.0, 48.8], [31.2, 46.6], [40.0, 56.0]]) mast(x, y, 6.8);
        for (const a of [0.6, 2.55]) benchAt(cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 3.6, Math.atan2(-Math.cos(a), -Math.sin(a)), 1.6);
        // the grove: tall trees in rows on the east lawn
        for (const x of [43.4, 47.6]) for (const y of [47.6, 51.6, 55.6, 59.4]) tall(x, y, 6.0);
        G.rects.push([17.5, 60.0, 50.5, 60.5, 'kerb']);
      }
    }
    if (take === 'plazaA' || take === 'plazaB') {   // THE PLAZA GARDEN in the arena's place: its rock walls the building's own, its floor a garden; everything of the arena taken out
      const A = R('arena');
      A.style = { acc: '#6ff2ff', wain: '#cfa77a', fa: '#cfe3c6', fb: '#bcd6b0' }; A.floor = { room: 'arena', style: 'plate', colour: null };
      for (const id of ['arena', 'catwalks', 'catwalk_spur']) { const Q = R(id); if (Q) Q.walls = Q.walls.map(w => Object.assign({}, w, { kind: w.kind === 'rock' ? 'wall' : w.kind })); } A.decor = []; A.fixtures = []; A.solids = [];
      const G = { rects: [[17.5, 43.5, 50.5, 60.5, 'lawn'], [17.5, 40.5, 45.5, 43.5, 'lawn'], [17.5, 40.5, 45.5, 42.6, 'path'], [30.5, 39.5, 33.5, 40.5, 'path'], [39.5, 39.5, 42.5, 40.5, 'path']], discs: [], segs: [], at: [34, 50.5] };
      window.__HQ_GROUND[take] = G; const gs = P('arena', 'ground:' + take, 34, 50.5); gs.bb = [17.5, 39.5, 50.5, 60.5];
      // the building's face onto the plaza: a logo wall and white planters along it
      P('arena', 'logo:5', 26.0, 40.62, { w: 5, d: 0.2 }); P('arena', 'planter:2.4', 36.9, 40.9, { w: 2.4, d: 0.6 }); P('arena', 'planter:2.4', 44.0, 40.9, { w: 2.4, d: 0.6 });
      const tree = (x, y, i) => P('arena', 'tree:' + (i || 1), x, y, { w: 1.3, d: 1.3 }), lamp = (x, y) => P('arena', 'lamp', x, y, { w: 0.3, d: 0.3 });
      const benchAt = (x, y, face, w) => P('arena', 'bench:' + (w || 1.6), x, y, { w: w || 1.6, d: 0.5, face });
      if (take === 'plazaA') {   // A: formal and symmetrical, the fountain in the middle, paths radiating
        const cx = 34, cy = 50.5;
        G.rects.push([33, 42.6, 35, 60.5, 'path'], [17.5, 49.5, 50.5, 51.5, 'path']);
        G.discs.push([cx, cy, 3.9, 'kerb'], [cx, cy, 3.7, 'path']);
        for (const [ex, ey] of [[21, 44.2], [47, 45.2], [21, 58.6], [47, 58.6]]) G.segs.push([cx, cy, ex, ey, 1.3, 'path']);
        P('arena', 'fountain', cx, cy, { w: 4, d: 4 });
        // low clipped hedges framing each lawn along the cross paths (stopping short of the round plaza and the diagonals)
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
          P('arena', 'hedge:' + 9 + 'x0.45x0.55', cx + sx * 10.2, cy + sy * 1.45, { w: 9, d: 0.45 });
          P('arena', 'hedge:0.45x' + 4 + 'x0.55', cx + sx * 1.45, cy + sy * (sy < 0 ? 5.9 : 7.6), { w: 0.45, d: 4 });
        }
        for (const [x, y] of [[31, 45], [37, 45], [31, 56.5], [37, 56.5], [24.5, 47.7], [24.5, 53.3], [43.5, 47.7], [43.5, 53.3], [19.5, 58.8], [48.5, 58.8], [27.5, 59], [40.5, 59]]) tree(x, y, Math.round(x * 3 + y));
        for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4, bx = cx + Math.cos(a) * 3.05, by = cy + Math.sin(a) * 3.05; benchAt(bx, by, Math.atan2(-Math.cos(a), -Math.sin(a)), 1.4); }
        for (const x of [24, 29, 39, 44]) { lamp(x, 49.25); lamp(x, 51.75); } for (const y of [44.5, 56.5]) { lamp(32.75, y); lamp(35.25, y); }
        for (const x of [22, 30, 38]) benchAt(x, 43.0, 0, 1.6);
      } else {   // B: a modern lawn with a long reflecting pool and lines of trees
        for (let x = 17.5; x < 50.5; x += 3) G.rects.push([x, 43.5, Math.min(50.5, x + 1.5), 60.5, 'lawn2']);
        G.rects.push([21.4, 48.6, 43.6, 53.4, 'path']);   // (the paved band round the pool)
        G.rects.push([26.0, 42.6, 27.3, 48.6, 'path'], [39.7, 42.6, 41.0, 48.6, 'path'], [43.6, 50.0, 45.0, 52.0, 'path']);
        G.discs.push([46.4, 51.0, 2.9, 'kerb'], [46.4, 51.0, 2.7, 'path']);
        P('arena', 'pool:20.6x2.4', 32.5, 51.0, { w: 21, d: 2.8 }); P('arena', 'fountain', 46.4, 51.0, { w: 4, d: 4 });
        for (let x = 20; x <= 45; x += 3.125) { tree(x, 45.6, Math.round(x * 7)); tree(x, 56.4, Math.round(x * 5 + 1)); }
        for (const x of [24.5, 30.5, 36.5]) { benchAt(x, 48.2, 0, 1.8); benchAt(x + 3, 53.8, Math.PI, 1.8); }
        for (let x = 21.6; x <= 44; x += 6.25) { lamp(x, 47.6); lamp(x + 3.1, 54.4); }
        P('arena', 'hedge:31x0.6x0.7', 34.0, 59.9, { w: 31, d: 0.6 });
        for (const x of [22, 33, 44]) benchAt(x, 43.0, 0, 1.6);
      }
    }
  };
}

// THE LOW CAMERA's way round: a twist (VIEW3D.twist, radians) that has it looking along the floor: west, north, south, north-east (view3d/gameview.js: a = PI/4 - yaw, forward (-cos a, -sin a))
const LOOK = { west: Math.PI / 4, north: -Math.PI / 4, south: 3 * Math.PI / 4, east: -3 * Math.PI / 4, northeast: -Math.PI / 2, northwest: 0, southwest: Math.PI / 2 };
const SHOTS = {
  // each: the take, and its pictures: the game camera (zoom 1 on the player) and a wide one. squad: where the three followers stand
  today: { take: 'today', pics: [['1-main-hallway-today', { x: 28.5, y: 29.5, zoom: 1 }], ['1-main-hallway-today-wide', { x: 28, y: 30, zoom: 0.55 }]] },
  hallA: { take: 'hallA', pics: [['2a-hallway-gallery-cases-screens', { x: 28.5, y: 29.5, zoom: 1 }], ['2a-hallway-gallery-cases-screens-wide', { x: 28, y: 30, zoom: 0.55 }]] },
  hallB: { take: 'hallB', pics: [['2b-hallway-gallery-plinths-cardwalls', { x: 28.5, y: 29.5, zoom: 1 }], ['2b-hallway-gallery-plinths-cardwalls-wide', { x: 28, y: 30, zoom: 0.55 }]] },
  shop: { take: 'shop', pics: [['3-card-shop-sleek', { x: 40.2, y: 14.4, zoom: 1 }], ['3-card-shop-sleek-wide', { x: 41, y: 13.5, zoom: 0.6 }]] },
  plazaA: { take: 'plazaA', pics: [['4a-plaza-formal', { x: 34, y: 45.3, zoom: 1, squad: [[33.5, 46.2], [34.5, 46.2], [34, 44.3]] }], ['4a-plaza-formal-wide', { x: 34, y: 45.6, zoom: 0.42, squad: [[33.5, 46.4], [34.5, 46.4], [34, 44.6]] }]] },
  plazaB: { take: 'plazaB', pics: [['4b-plaza-reflecting-pool', { x: 33.2, y: 46.8, zoom: 1 }], ['4b-plaza-reflecting-pool-wide', { x: 33.5, y: 47.4, zoom: 0.42 }]] },
  // ROUND 2 (§7): each take at the game's own camera over the web (the low camera, ?cam=low: behind the player, looking along the floor) and a wide shot from the iso camera, zoomed out
  r2hallA: { take: 'r2hallA', round: 2, pics: [['r2-1a-hallway-atrium-statue-game', { cam: 'low', look: 'west', x: 31.6, y: 30.4, zoom: 1 }], ['r2-1a-hallway-atrium-statue-low', { cam: 'low', close: true, look: 'west', x: 31.0, y: 31.6, zoom: 1, squad: [[31.6, 30.8], [31.8, 32.3], [32.4, 31.5]] }],
    ['r2-1a-hallway-atrium-statue-wide', { x: 28.5, y: 29.5, zoom: 0.55 }]] },
  r2hallB: { take: 'r2hallB', round: 2, pics: [['r2-1b-hallway-champions-cardwall-game', { cam: 'low', look: 'west', x: 31.6, y: 30.0, zoom: 1 }], ['r2-1b-hallway-champions-cardwall-low', { cam: 'low', close: true, look: 'west', x: 31.0, y: 29.4, zoom: 1, squad: [[31.6, 28.6], [31.8, 30.1], [32.4, 29.3]] }],
    ['r2-1b-hallway-champions-cardwall-wide', { x: 28.5, y: 29.5, zoom: 0.55 }]] },
  r2plazaA: { take: 'r2plazaA', round: 2, pics: [['r2-2a-plaza-grand-axis-game', { cam: 'low', look: 'south', x: 34, y: 47.6, zoom: 1, squad: [[33.2, 48.3], [34.8, 48.3], [34, 49.0]] }],
    ['r2-2a-plaza-grand-axis-low', { cam: 'low', close: true, look: 'south', x: 34, y: 45.6, zoom: 1, squad: [[33.2, 46.3], [34.8, 46.3], [34, 47.0]] }],
    ['r2-2a-plaza-grand-axis-low-back', { cam: 'low', close: true, look: 'north', x: 25.4, y: 50.0, zoom: 1, squad: [[24.4, 49.4], [26.4, 49.4], [25.4, 48.8]] }],
    ['r2-2a-plaza-grand-axis-wide', { x: 34, y: 49, zoom: 0.42, squad: [[33.5, 45.4], [34.5, 45.4], [34, 46.2]] }]] },
  r2plazaB: { take: 'r2plazaB', round: 2, pics: [['r2-2b-plaza-terraces-waterwall-game', { cam: 'low', look: 'west', x: 30.6, y: 50.2, zoom: 1, squad: [[29.8, 49.4], [29.8, 51.0], [29.2, 50.2]] }],
    ['r2-2b-plaza-terraces-waterwall-low', { cam: 'low', close: true, look: 'west', x: 29.4, y: 53.5, zoom: 1, squad: [[28.6, 52.8], [28.6, 54.2], [28.0, 53.5]] }],
    ['r2-2b-plaza-terraces-waterwall-low-back', { cam: 'low', close: true, look: 'northeast', x: 29.2, y: 58.4, zoom: 1, squad: [[28.4, 58.0], [29.4, 59.2], [28.6, 59.0]] }],
    ['r2-2b-plaza-terraces-waterwall-wide', { x: 34, y: 49, zoom: 0.42, squad: [[33.5, 45.4], [34.5, 45.4], [34, 46.2]] }]] },
};

async function run(name) {
  const S0 = SHOTS[name], cams = [...new Set(S0.pics.map(p => p[1].cam || 'iso'))];
  for (const cam of cams) await runCam(name, Object.assign({}, S0, { pics: S0.pics.filter(p => (p[1].cam || 'iso') === cam) }), cam);
}
async function runCam(name, S, cam) {
  INJECT = S.take === 'today' ? null : splice;
  const { chromium } = require('/opt/node22/lib/node_modules/playwright');
  const srv = await serve(), b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2 }); pg.setDefaultTimeout(300000);
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/GL Driver/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await pg.addInitScript('(' + pageLayouts.toString() + ')();');
  await pg.goto('http://127.0.0.1:' + srv.address().port + '/game.html?dev&engine=3d&battles=cards&instinct&tutorial=skip&hqtake=' + S.take + (cam === 'low' ? '&cam=low' : ''));
  await pg.waitForFunction(() => typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'), null, { timeout: 240000 });
  const st = await pg.evaluate(() => { try { facilityBlackoutSet(false); gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); } catch (e) {}
    // the plaza: the catwalks, the spur and the arena's rubble are not drawn (the arena's, gone with it in the draft)
    if (/^(r2)?plaza/.test(window.__HQ_TAKE) && VIEW3D.view) { const W = VIEW3D.view.world; for (const id of ['catwalks', 'catwalk_spur']) if (W.rooms[id]) W.rooms[id].g.visible = false;
      for (const k of Object.keys(W.props || {})) { const p = W.props[k]; if (p && p.g && (!p.s || p.s.room === 'arena' || /^rubble:/.test(k)) && !/^hq_/.test(k)) p.g.visible = false; }
      for (const G of W.groups || []) if (/catwalk/.test(String(G.key))) G.g.visible = false; }
    return { view: VIEW3D.state, error: VIEW3D.error }; });
  if (st.view !== 'ready') throw new Error('the 3D view: ' + JSON.stringify(st));
  for (const [file, o0] of S.pics) {
    const o = Object.assign({}, o0, { twist: o0.look ? LOOK[o0.look] : 0 });
    const hold = o => { player.x = player.targetX = player.visualX = o.x; player.y = player.targetY = player.visualY = o.y; player.fpPath = null;
      const sq = typeof partyMembers === 'function' ? partyMembers() : []; sq.forEach((f, i) => { const p = (o.squad || [[o.x - 1.3, o.y + 0.9], [o.x + 1.3, o.y + 0.9], [o.x + 0.2, o.y + 1.7]])[i % 3]; f.x = f.targetX = p[0]; f.y = f.targetY = p[1]; f.path = null; f.returningToCrystal = false; });
      VIEW3D.zoom = o.zoom; VIEW3D.turn = 0; VIEW_TURN = 0; VIEW3D.twist = o.twist || 0; canvas.style.opacity = '0';
      if (window.__LOWCAM) { const L = window.__LOWCAM; if (!window.__LOWCAM0) window.__LOWCAM0 = Object.assign({}, L); Object.assign(L, window.__LOWCAM0, o.close ? { pitch: 16, dist: 7, lift: 1.2, ahead: 2.4, see: 26, seeRoom: 26 } : {}); }   // (a low, closer angle: the agent's, for the pictures only)
      document.querySelectorAll('body > *').forEach(e => { if (e !== canvas && e.id !== 'view3dCanvas' && e.tagName !== 'SCRIPT') e.style.visibility = 'hidden'; }); };
    await pg.evaluate(hold, o);
    for (let i = 0; i < 45; i++) { await pg.evaluate(hold, o); await pg.waitForTimeout(50); }
    await pg.waitForTimeout(1500);
    const png = path.join(OUT, file + '.png'); await pg.screenshot({ path: png });
    execFileSync('convert', [png, '-quality', '86', path.join(OUT, file + '.jpg')]); fs.unlinkSync(png);
    console.log(name + ' -> design/hq/' + file + '.jpg');
  }
  const dbg = await pg.evaluate(() => ({ err: window.__HQ_ERR || [], forms: window.__HQ_FORMS ? { f2: (window.__HQ_FORMS.f2 || []).join(','), f: (window.__HQ_FORMS.f || []).join(',') } : null }));
  if (dbg.err.length) console.log('  statues: ' + dbg.err.slice(0, 8).join(' | ')); if (process.env.HQ_FORMS) console.log(JSON.stringify(dbg.forms));
  if (errs.length) console.log('  page errors: ' + errs.slice(0, 5).join(' | '));
  await b.close(); srv.close();
}
function contactR2() {
  const L = [['r2-1a-hallway-atrium-statue-game', '1A  Hallway: atrium + giant statue (game camera)'], ['r2-1a-hallway-atrium-statue-low', '1A  low, close'], ['r2-1a-hallway-atrium-statue-wide', '1A  wide'],
    ['r2-1b-hallway-champions-cardwall-game', '1B  Hallway: champions + card wall + big screen (game camera)'], ['r2-1b-hallway-champions-cardwall-low', '1B  low, close'], ['r2-1b-hallway-champions-cardwall-wide', '1B  wide'],
    ['r2-2a-plaza-grand-axis-game', '2A  Plaza: grand axis to a monument (game camera)'], ['r2-2a-plaza-grand-axis-low', '2A  low, close: the monument'], ['r2-2a-plaza-grand-axis-low-back', '2A  low, close: the canopy and the glass front'], ['r2-2a-plaza-grand-axis-wide', '2A  wide'],
    ['r2-2b-plaza-terraces-waterwall-game', '2B  Plaza: terraces + water wall (game camera)'], ['r2-2b-plaza-terraces-waterwall-low', '2B  low, close: the water wall'], ['r2-2b-plaza-terraces-waterwall-low-back', '2B  low, close: the hand of cards, the building'], ['r2-2b-plaza-terraces-waterwall-wide', '2B  wide']];
  const tiles = L.filter(([f]) => fs.existsSync(path.join(OUT, f + '.jpg'))); if (!tiles.length) return;
  const args = []; for (const [f, label] of tiles) args.push('-label', label, path.join(OUT, f + '.jpg'));
  execFileSync('montage', args.concat(['-tile', '3x', '-geometry', '560x420+8+8', '-pointsize', '18', '-background', '#10202a', '-fill', '#e8f3f6', '-title', 'Corporate HQ, round 2: larger displays, taller features (the agent\'s draft, for approval)', path.join(OUT, 'r2-contact-sheet.jpg')]));
  console.log('contact sheet -> design/hq/r2-contact-sheet.jpg');
}
function contact() {
  const L = [['1-main-hallway-today', '1  Main Hallway today'], ['2a-hallway-gallery-cases-screens', '2A  Gallery: glass cases + wall screens'], ['2b-hallway-gallery-plinths-cardwalls', '2B  Gallery: plinths + card walls'],
    ['3-card-shop-sleek', '3  Card Shop, sleek HQ'], ['4a-plaza-formal', '4A  Plaza: formal, fountain'], ['4b-plaza-reflecting-pool', '4B  Plaza: reflecting pool'],
    ['1-main-hallway-today-wide', '1  wide'], ['2a-hallway-gallery-cases-screens-wide', '2A  wide'], ['2b-hallway-gallery-plinths-cardwalls-wide', '2B  wide'],
    ['3-card-shop-sleek-wide', '3  wide'], ['4a-plaza-formal-wide', '4A  wide'], ['4b-plaza-reflecting-pool-wide', '4B  wide']];
  const tiles = L.filter(([f]) => fs.existsSync(path.join(OUT, f + '.jpg')));
  const args = []; for (const [f, label] of tiles) args.push('-label', label, path.join(OUT, f + '.jpg'));
  execFileSync('montage', args.concat(['-tile', '3x', '-geometry', '512x384+8+8', '-pointsize', '18', '-background', '#10202a', '-fill', '#e8f3f6', '-title', 'Corporate HQ: drafts (the agent\'s, for approval)', path.join(OUT, '5-contact-sheet.jpg')]));
  console.log('contact sheet -> design/hq/5-contact-sheet.jpg');
}
(async () => {
  const args = process.argv.slice(2), want = args.filter(a => SHOTS[a]), r2 = args.includes('r2');
  for (const n of (want.length ? want : Object.keys(SHOTS).filter(k => r2 ? SHOTS[k].round === 2 : !SHOTS[k].round))) await run(n);
  if (want.some(n => SHOTS[n].round === 2) || r2) contactR2(); if (!want.length && !r2 || want.some(n => !SHOTS[n].round)) contact(); process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
