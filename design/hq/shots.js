// DRAFT PICTURES OF THE CORPORATE HEADQUARTERS (docs/CORPORATE-HQ.md §4; the agent's draft, nothing in the game).
//   node design/hq/shots.js [take ...]      takes: today, hallA, hallB, shop, plazaA, plazaB (all when none named); then the contact sheet
//   node design/hq/shots.js r2 | r2hallA ... round 2 (§7): r2hallA, r2hallB, r2plazaA, r2plazaB; then the round-2 contact sheet. A pic with cam: 'low' is taken in a page with ?cam=low
//                                            (the game's own camera over the web), looking along the floor the way its `look` says (VIEW3D.twist)
//   node design/hq/shots.js r3 | r3hallA ... round 3 (§10, feng shui): r3hallA, r3hallB, r3lounge, r3plazaA, r3plazaB; then the round-3 contact sheet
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
    // ── ROUND 3 (docs/CORPORATE-HQ.md §9 the feng shui notes, §10 the drafts; the owner: feng shui for the whole HQ, "Calm, open flow", "Nature inside", "The five elements",
    // "Fewer, calmer"; the plaza "Taller features, I should feel small"). Curves: a cubic through four points, laid as segments with a disc at every joint.
    const bez = (a, b, c, d, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } return o; };
    const lay = (G, pts, w, kind) => { for (let i = 0; i < pts.length - 1; i++) G.segs.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, kind]); for (const p of pts) G.discs.push([p[0], p[1], w / 2, kind]); };
    const pond = (G, discs, edge, kind) => { for (const [x, y, r] of discs) G.discs.push([x, y, r + (edge || 0.35), 'pebble']); for (const [x, y, r] of discs) G.discs.push([x, y, r, kind || 'water']); };
    const ground = (room, key, G, bb) => { window.__HQ_GROUND[key] = G; const gs = P(room, 'ground:' + key, G.at[0], G.at[1]); gs.bb = bb; return gs; };
    const S_ = Math.PI, W_ = -Math.PI / 2;   // (a piece facing north; a piece facing west)
    if (take === 'r3hallA' || take === 'r3hallB') {
      // The Main Hallway's walk (x 23.5 to 37.5, y 25.5 to 33.5); the way in from the plaza at its south-west (the door at x 18.5 to 22.5, y 38.5), the pool and its cascade wall
      // west of that way in (kept: water by the entrance); the grand stair at the east end. Nothing stands in the way in; the walk 3 tiles wide or more everywhere.
      const G = { rects: [], segs: [], discs: [], at: [30, 30], low: true };
      if (take === 'r3hallA') {   // A: A GARDEN WALK: a light-wood walk curving gently from the way in to the stair, rounded beds on alternate sides, one statue, one basin, a living wall
        lay(G, bez([21.2, 37.4], [22.0, 32.4], [24.6, 29.6], [28.2, 30.0], 14).concat(bez([28.2, 30.0], [31.8, 30.4], [33.4, 31.4], [36.2, 30.2], 12), bez([36.2, 30.2], [37.6, 29.6], [38.6, 29.3], [40.0, 29.6], 6)), 2.4, 'oakLt');
        ground('lab_hallway', take, G, [20, 26, 41, 38]);
        P('lab_hallway', 'livingwall:4.4:1.3', 27.6, 25.68, { w: 4.4, d: 0.3 });                           // wood: a living wall on the lounge's wall
        P('lab_hallway', 'bed:2.4x1.1:3', 25.4, 26.9, { w: 4.8, d: 2.2 }); P('lab_hallway', 'gstatue:855:1.5:own', 24.7, 26.9, { w: 1.4, d: 1.4, face: 0.6 });   // the one statue, its back to the wall, facing the way in
        P('lab_hallway', 'bed:2.2x1.2:5', 33.4, 27.3, { w: 4.4, d: 2.4 }); P('lab_hallway', 'tree3:4:3.2:maple', 33.9, 27.2, { w: 1, d: 1 });                 // fire: a red-leaved maple
        P('lab_hallway', 'basin:0.85', 31.2, 32.3, { w: 2.2, d: 2.2 });                                    // metal and water: a round basin with a brass rim
        P('lab_hallway', 'sbench:1.8', 27.6, 32.95, { w: 1.8, d: 0.5, face: S_ });                          // earth: a stone bench, its back to the wall, the walk and the way in in view
        P('lab_hallway', 'pot:1.1', 25.8, 32.9, { w: 0.7, d: 0.7 }); P('lab_hallway', 'pot:1.2', 35.2, 32.9, { w: 0.7, d: 0.7 });
        P('lab_hallway', 'lantern:1.25', 23.9, 34.6, { w: 0.5, d: 0.5 }); P('lab_hallway', 'lantern:1.25', 36.8, 32.4, { w: 0.5, d: 0.5 });
      } else {   // B: A QUIET COURT: a quiet water wall with one framed card, an oval island bed the walk curves round, a round gate to the stair
        lay(G, bez([21.2, 37.4], [22.6, 31.2], [26.0, 30.4], [29.6, 30.8], 14).concat(bez([29.6, 30.8], [33.0, 31.2], [35.0, 31.6], [37.0, 30.4], 10), bez([37.0, 30.4], [38.0, 29.8], [39.0, 29.6], [40.2, 29.6], 5)), 2.2, 'gravel');
        ground('lab_hallway', take, G, [20, 26, 41, 38]);
        P('lab_hallway', 'qwall:5.4:1.9:card', 27.0, 25.72, { w: 5.4, d: 1.2 });                           // water: the quiet wall; the one card in its lit niche
        P('lab_hallway', 'bed:2.7x1.4:8', 33.0, 27.9, { w: 5.4, d: 2.8 }); P('lab_hallway', 'tree3:6:3.6:olive', 33.6, 27.7, { w: 1, d: 1 }); P('lab_hallway', 'tree3:9:2.4:maple', 31.6, 28.2, { w: 1, d: 1 });
        P('lab_hallway', 'boulder:0.5:3', 34.9, 28.6, { w: 0.8, d: 0.8 }); P('lab_hallway', 'boulder:0.35:4', 31.0, 27.2, { w: 0.6, d: 0.6 });
        P('lab_hallway', 'moongate:1.55', 38.2, 29.7, { w: 0.6, d: 3.4, face: W_ });                     // metal: the round gate the walk passes through to the stair
        P('lab_hallway', 'sbench:1.8', 26.6, 32.95, { w: 1.8, d: 0.5, face: S_ });                          // earth: a stone bench facing the water wall, its back to the wall
        P('lab_hallway', 'pot:1.1', 30.6, 32.9, { w: 0.7, d: 0.7 }); P('lab_hallway', 'pot:1.2', 34.6, 32.9, { w: 0.7, d: 0.7 });
        P('lab_hallway', 'lantern:1.25', 23.9, 34.6, { w: 0.5, d: 0.5 }); P('lab_hallway', 'lantern:1.4', 35.9, 26.5, { w: 0.5, d: 0.5 });
      }
    }
    if (take === 'r3lounge') {   // THE LOUNGE in the same language: one rounded sitting group, backs to the wall, facing the room and the way in (from the east); the pool's view kept open
      H.solids = H.solids.filter(s => !/^hx_hexsofaart_/.test(s.id));   // (the four sofas and their paintings)
      const cx = 25.0, cy = 21.0, G = { rects: [], segs: [], discs: [[cx, cy, 2.5, 'rug']], at: [cx, cy], low: true };
      ground('lab_hallway', take, G, [22, 18, 28, 24]);
      P('lab_hallway', 'sofaarc:1.9:25:155', cx, cy, { w: 4.2, d: 2.4 });
      P('lab_hallway', 'rtable:0.7', cx, cy, { w: 1.4, d: 1.4 });
      P('lab_hallway', 'basin:0.6', 20.3, 22.4, { w: 1.6, d: 1.6 });                                          // water: a small round basin in the corner
      P('lab_hallway', 'bed:1.5x1.3:12', 18.7, 20.0, { w: 3, d: 2.6 }); P('lab_hallway', 'tree3:12:3.0:olive', 18.8, 19.9, { w: 1, d: 1 });   // wood
      P('lab_hallway', 'pot:1.2', 28.7, 23.7, { w: 0.7, d: 0.7 }); P('lab_hallway', 'pot:1.0', 21.6, 23.8, { w: 0.7, d: 0.7 });
      P('lab_hallway', 'lantern:1.3', 27.6, 23.8, { w: 0.5, d: 0.5 });                                         // fire: warm light
      P('lab_hallway', 'sbench:1.4', 29.2, 19.4, { w: 1.4, d: 0.5, face: -Math.PI / 2 - 0.4 });              // earth: a stone seat by the pool's edge
    }
    if (/^r3plaza/.test(take)) {   // THE PLAZA, ROUND 3: the arena's floor a lawn of hexes, its north edge the building's tall glass front; the door from the hallway at its north-west (x 20.5)
      const A = R('arena');
      A.style = { acc: '#6ff2ff', wain: '#cfa77a', fa: '#cfe3c6', fb: '#bcd6b0' }; A.floor = { room: 'arena', style: 'plate', colour: null };
      for (const id of ['arena', 'catwalks', 'catwalk_spur']) { const Q = R(id); if (Q) Q.walls = Q.walls.map(w => Object.assign({}, w, { kind: w.kind === 'rock' ? 'wall' : w.kind })); } A.decor = []; A.fixtures = []; A.solids = [];
      const G = { rects: [[17.5, 39.5, 50.5, 40.6, 'path']], segs: [], discs: [], at: [34, 50] };
      const tall = (x, y, h, s, leaf) => P('arena', 'tree3:' + s + ':' + h + ':' + (leaf || 'green') + ':bed', x, y, { w: 1.6, d: 1.6 }), pine = (x, y, h, s) => P('arena', 'pine:' + s + ':' + h, x, y, { w: 1.4, d: 1.4 });
      const lan = (x, y, h) => P('arena', 'lantern:' + (h || 1.6), x, y, { w: 0.5, d: 0.5 }), bo = (x, y, s, sd) => P('arena', 'boulder:' + s + ':' + sd, x, y, { w: s * 2, d: s * 2 });
      if (take === 'r3plazaA') {   // A: A STREAM VALLEY: a tall rock cascade in the west, a stream winding to a pond by the door, a path winding in from the south-east over a bridge
        P('arena', 'facade:33:9.4:-13.5', 34, 39.67, { w: 33, d: 0.35 });
        pond(G, [[24.6, 43.4, 1.9], [26.6, 44.4, 1.5], [23.2, 44.8, 1.2], [25.6, 45.6, 1.1]]);                       // the pond by the door, the stream flowing into it (toward the door)
        pond(G, [[21.4, 54.6, 1.7]]); lay(G, bez([21.6, 54.4], [25.6, 54.0], [28.6, 50.6], [26.6, 47.6], 16).concat(bez([26.6, 47.6], [25.8, 46.6], [25.6, 46.2], [25.6, 45.6], 4)), 1.7, 'pebble');
        lay(G, bez([21.6, 54.4], [25.6, 54.0], [28.6, 50.6], [26.6, 47.6], 16).concat(bez([26.6, 47.6], [25.8, 46.6], [25.6, 46.2], [25.6, 45.6], 4)), 1.0, 'water');
        lay(G, bez([46.0, 60.4], [43.6, 55.0], [37.4, 57.6], [33.4, 53.4], 16).concat(bez([33.4, 53.4], [30.6, 50.6], [29.6, 49.6], [27.4, 49.4], 10), bez([27.4, 49.4], [23.6, 49.2], [20.6, 47.6], [20.6, 44.0], 14), bez([20.6, 44.0], [20.6, 42.4], [20.5, 41.0], [20.5, 39.6], 4)), 1.9, 'path');
        ground('arena', take, G, [17.5, 39.5, 50.5, 60.5]);
        P('arena', 'cascade:5.6:6.8', 19.2, 54.6, { w: 2.6, d: 5.6, face: Math.PI / 2 });                         // water, tall: the cascade
        P('arena', 'bridge:3.2:1.9', 27.9, 49.3, { w: 3.2, d: 1.9 });                                         // wood: the bridge over the stream
        P('arena', 'tallstone:5.6:7', 32.0, 45.6, { w: 2.4, d: 2.4 });                                         // earth, tall: a standing stone
        P('arena', 'moongate:1.7', 41.7, 56.8, { w: 0.6, d: 3.6, face: Math.PI / 2 + 0.25 });                // metal: a round gate on the way in
        pine(18.8, 44.4, 8.4, 2); pine(18.6, 48.8, 9.0, 4); pine(22.0, 58.6, 8.6, 6); pine(18.8, 59.2, 7.8, 8);
        tall(29.4, 58.6, 8.2, 3); tall(36.6, 44.4, 7.6, 5); tall(41.0, 48.2, 8.4, 7); tall(45.6, 44.0, 8.8, 9); tall(47.8, 50.6, 7.8, 11); tall(36.4, 60.0, 7.4, 13); tall(48.4, 57.4, 7.0, 15);
        tall(30.4, 46.2, 4.4, 17, 'maple'); tall(35.6, 51.0, 4.0, 19, 'maple');                               // fire: red maples by the water and the path
        lan(34.8, 54.8); lan(29.6, 51.2); lan(22.2, 46.6); lan(22.2, 41.4);
        bo(23.2, 52.8, 0.6, 3); bo(28.8, 52.4, 0.45, 5); bo(27.6, 46.6, 0.5, 7); bo(22.6, 56.8, 0.7, 9); bo(27.3, 42.6, 0.55, 11);
        P('arena', 'rbench:3.2:200:250', 25.2, 44.6, { w: 3, d: 3 });                                         // a curved bench by the pond, facing the water and the door
      } else {   // B: A LAKE AND A MOUNTAIN: the building behind, a still lake before it with a tall stone on an island, a tall water column by the door, a boardwalk winding in
        P('arena', 'facade:33:10.2:-13.5', 34, 39.67, { w: 33, d: 0.35 });
        pond(G, [[26.0, 47.4, 3.4], [31.0, 49.6, 3.3], [35.6, 48.6, 2.5], [23.4, 51.6, 2.3], [28.8, 53.0, 2.0], [33.6, 52.6, 1.8]], 0.45, 'dwater');
        G.discs.push([30.4, 49.6, 1.35, 'pebble'], [30.4, 49.6, 1.15, 'island']);
        lay(G, bez([46.6, 60.4], [44.6, 54.0], [40.6, 56.4], [37.8, 53.8], 14), 1.7, 'deck');
        lay(G, bez([37.8, 53.8], [35.6, 51.6], [36.8, 47.4], [33.8, 45.2], 14), 1.7, 'deck2');                   // the boardwalk across the lake's east lobe
        lay(G, bez([33.8, 45.2], [30.6, 42.8], [25.0, 43.0], [21.4, 42.2], 14).concat(bez([21.4, 42.2], [20.7, 41.6], [20.5, 40.6], [20.5, 39.6], 3)), 1.7, 'deck');
        ground('arena', take, G, [17.5, 39.5, 50.5, 60.5]);
        P('arena', 'tallstone:7.2:11', 30.4, 49.6, { w: 2.4, d: 2.4 });                                        // earth, tall: the standing stone on its island
        P('arena', 'wcolumn:5.4', 25.6, 41.4, { w: 3, d: 3 });                                                // water, tall, by the door: the water column (metal: its round brass-rimmed basin)
        pine(18.8, 45.0, 8.8, 2); pine(18.6, 49.8, 9.4, 4); pine(19.2, 56.4, 8.6, 6); pine(22.6, 59.2, 9.0, 8);
        tall(27.6, 59.0, 8.8, 3); tall(33.6, 59.6, 8.2, 5); tall(41.6, 44.4, 9.0, 7); tall(46.0, 47.4, 8.6, 9); tall(44.6, 51.6, 8.0, 11); tall(48.4, 55.0, 8.8, 13); tall(37.6, 60.0, 7.8, 15);
        tall(34.6, 57.2, 4.2, 17, 'maple'); tall(20.6, 52.4, 4.0, 19, 'maple');                               // fire: red maples on the shore
        lan(40.6, 55.2); lan(34.8, 50.0); lan(32.6, 43.6); lan(22.6, 43.6);
        bo(22.0, 48.6, 0.7, 3); bo(27.6, 55.6, 0.6, 5); bo(36.2, 50.8, 0.5, 7); bo(33.2, 46.2, 0.45, 9); bo(24.6, 54.4, 0.5, 11);
        P('arena', 'sbench:2.2', 30.8, 56.6, { w: 2.2, d: 0.5, face: S_ });                                     // earth: a stone bench on the south shore, the lake and the door in view, trees at its back
        G.rects.push([29.0, 56.0, 32.6, 57.4, 'stone']);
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
  // ROUND 3 (§10): feng shui. The game camera (?cam=low as players get it), low and close by the player, and wide (the iso camera zoomed out)
  r3hallA: { take: 'r3hallA', round: 3, pics: [['r3-1a-hallway-garden-walk-game', { cam: 'low', look: 'west', x: 35.0, y: 30.2, zoom: 1 }], ['r3-1a-hallway-garden-walk-low', { cam: 'low', close: true, look: 'northwest', x: 30.0, y: 31.4, zoom: 1 }],
    ['r3-1a-hallway-garden-walk-wide', { x: 29.5, y: 29.5, zoom: 0.55 }]] },
  r3hallB: { take: 'r3hallB', round: 3, pics: [['r3-1b-hallway-quiet-court-game', { cam: 'low', look: 'east', x: 26.0, y: 31.4, zoom: 1 }], ['r3-1b-hallway-quiet-court-low', { cam: 'low', close: true, look: 'north', x: 27.4, y: 31.6, zoom: 1 }],
    ['r3-1b-hallway-quiet-court-wide', { x: 29.5, y: 29.5, zoom: 0.55 }]] },
  r3lounge: { take: 'r3lounge', round: 3, pics: [['r3-2-lounge-game', { cam: 'low', look: 'west', x: 29.6, y: 20.2, zoom: 1 }], ['r3-2-lounge-low', { cam: 'low', close: true, look: 'west', x: 29.2, y: 21.6, zoom: 1 }],
    ['r3-2-lounge-wide', { x: 25, y: 21.5, zoom: 0.62 }]] },
  r3plazaA: { take: 'r3plazaA', round: 3, pics: [['r3-3a-plaza-stream-valley-game', { cam: 'low', look: 'northwest', x: 36.4, y: 56.2, zoom: 1 }], ['r3-3a-plaza-stream-valley-low', { cam: 'low', close: true, look: 'west', x: 30.6, y: 51.6, zoom: 1 }],
    ['r3-3a-plaza-stream-valley-wide', { x: 31.5, y: 49.5, zoom: 0.38 }]] },
  r3plazaB: { take: 'r3plazaB', round: 3, pics: [['r3-3b-plaza-lake-mountain-game', { cam: 'low', look: 'northwest', x: 38.4, y: 54.6, zoom: 1 }], ['r3-3b-plaza-lake-mountain-low', { cam: 'low', close: true, look: 'west', x: 35.2, y: 47.6, zoom: 1 }],
    ['r3-3b-plaza-lake-mountain-wide', { x: 31.5, y: 49.5, zoom: 0.38 }]] },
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
    if (/^(r[23])?plaza/.test(window.__HQ_TAKE) && VIEW3D.view) { const W = VIEW3D.view.world; for (const id of ['catwalks', 'catwalk_spur']) if (W.rooms[id]) W.rooms[id].g.visible = false;
      for (const k of Object.keys(W.props || {})) { const p = W.props[k]; if (p && p.g && (!p.s || p.s.room === 'arena' || /^rubble:/.test(k)) && !/^hq_/.test(k)) p.g.visible = false; }
      for (const G of W.groups || []) if (/catwalk/.test(String(G.key))) G.g.visible = false; }
    return { view: VIEW3D.state, error: VIEW3D.error }; });
  if (st.view !== 'ready') throw new Error('the 3D view: ' + JSON.stringify(st));
  for (const [file, o0] of S.pics) {
    const o = Object.assign({}, o0, { twist: o0.look ? LOOK[o0.look] : 0 });
    if (S.round === 3 && o.look && !o.squad) { const a = Math.PI / 4 - o.twist, fx = -Math.cos(a), fy = -Math.sin(a), sx = -fy, sy = fx;   // (round 3: the squad beside the player, a step ahead, as they walk)
      o.squad = [[o.x + sx * 1.1 + fx * 0.5, o.y + sy * 1.1 + fy * 0.5], [o.x - sx * 1.1 + fx * 0.5, o.y - sy * 1.1 + fy * 0.5], [o.x + sx * 1.9 - fx * 0.3, o.y + sy * 1.9 - fy * 0.3]]; }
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
function contactR3() {
  const L = [['r3-1a-hallway-garden-walk-game', '1A  Hallway: a garden walk (game camera)'], ['r3-1a-hallway-garden-walk-low', '1A  low, by the player'], ['r3-1a-hallway-garden-walk-wide', '1A  wide'],
    ['r3-1b-hallway-quiet-court-game', '1B  Hallway: a quiet court (game camera)'], ['r3-1b-hallway-quiet-court-low', '1B  low, by the player'], ['r3-1b-hallway-quiet-court-wide', '1B  wide'],
    ['r3-2-lounge-game', '2  The Lounge (game camera)'], ['r3-2-lounge-low', '2  low, by the player'], ['r3-2-lounge-wide', '2  wide'],
    ['r3-3a-plaza-stream-valley-game', '3A  Plaza: a stream valley (game camera)'], ['r3-3a-plaza-stream-valley-low', '3A  low, by the player'], ['r3-3a-plaza-stream-valley-wide', '3A  wide'],
    ['r3-3b-plaza-lake-mountain-game', '3B  Plaza: a lake and a mountain (game camera)'], ['r3-3b-plaza-lake-mountain-low', '3B  low, by the player'], ['r3-3b-plaza-lake-mountain-wide', '3B  wide']];
  const tiles = L.filter(([f]) => fs.existsSync(path.join(OUT, f + '.jpg'))); if (!tiles.length) return;
  const args = []; for (const [f, label] of tiles) args.push('-label', label, path.join(OUT, f + '.jpg'));
  execFileSync('montage', args.concat(['-tile', '3x', '-geometry', '560x420+8+8', '-pointsize', '18', '-background', '#10202a', '-fill', '#e8f3f6', '-title', 'Corporate HQ, round 3: feng shui (the agent\'s draft, for approval)', path.join(OUT, 'r3-contact-sheet.jpg')]));
  console.log('contact sheet -> design/hq/r3-contact-sheet.jpg');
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
  const args = process.argv.slice(2), want = args.filter(a => SHOTS[a]), round = args.includes('r3') ? 3 : args.includes('r2') ? 2 : 0;
  for (const n of (want.length ? want : Object.keys(SHOTS).filter(k => round ? SHOTS[k].round === round : !SHOTS[k].round))) await run(n);
  if (want.some(n => SHOTS[n].round === 2) || round === 2) contactR2(); if (want.some(n => SHOTS[n].round === 3) || round === 3) contactR3();
  if (!want.length && !round || want.some(n => !SHOTS[n].round)) contact(); process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
