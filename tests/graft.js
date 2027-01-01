// GRAFT AND HIS GARDEN (js/graft.js, view3d/graftlab.js, design/props/models/graftlab.js; docs/FACILITY-CIRCUIT.md §0, "GRAFT AS BUILT"). ASKED (the owner, 2027-01-01): "Yes, build GRAFT and his greenhouse lab";
// then of its place: "You should have the room right next to the casino and we should have that room accessible because it's currently not accessible and it should be open. It should be like a mall corner where like it has
// an open floor and everybody anybody could just step right into is lavish underground garden". His story, question boxes the same day: a walking greenhouse, always misting; always lived down here, banned from nothing;
// followers grown from burned-out cards with no egg. Held: the garden on the map beside the Casino, every tile of its two open sides stepped over both ways, no door; a way in from everywhere near; GRAFT's round on free
// floor; what he says and when; the save, spoilt ones and ones made where the old room's floor was; his body and the garden's pieces light enough to draw. His words are the agent's, provisional: held to his story only.
const fs = require('fs'), vm = require('vm'), path = require('path'); const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js'), { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'); let bad = 0; const ok = (c, m) => { if (!c) throw new Error(m || 'no'); }, same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ': expected ' + JSON.stringify(b) + ', got ' + JSON.stringify(a));
const check = (n, f) => { try { f(); console.log('  ok   ' + n); } catch (e) { bad++; console.log('  FAIL ' + n + ' — ' + (e.message || e).toString().slice(0, 600)); } };
async function boot(store) { const sb = makeBrowserSandbox(store || {}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'), errs = []; sb.console = Object.assign({}, console, { error: (...a) => errs.push(a.map(String).join(' ')) }); const cx = vm.createContext(sb);
  for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), cx, { filename: rel }); } catch (e) { errs.push(rel + ': ' + e.message); } } for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r)); const run = s => vm.runInContext(s, cx);
  run(`facilityBlackoutSet(false); gameState.running = true; canvas.width = 1280; canvas.height = 860; classPickerOpen = false;
    globalThis.__at = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
    globalThis.__tick = n => { for (let i = 0; i < n; i++) { frame++; graftTick(); } };
    globalThis.__rm = (x, y) => (facilityRoomAt(x, y, _fp.F) || {}).id;
    globalThis.__way = (a, b) => { const p = facilityPath(a[0], a[1], b[0], b[1]); if (!p || !p.length) return false; const e = p[p.length - 1]; return Math.hypot((Array.isArray(e) ? e[0] : e.x) - b[0], (Array.isArray(e) ? e[1] : e.y) - b[1]) < 1; };
    globalThis.__visit = () => { const s = []; for (let i = 0; i < 20; i++) { const c = dialogueCurrent(); if (!c || c.group !== 'graft') break; s.push(dialogueLines()[0].text); c.onTap(); } return s; };`);
  return { run, J: s => JSON.parse(run('JSON.stringify(' + s + ')')), errs }; }
(async () => {
  const G = await boot(), { J, run } = G;
  console.log('THE GARDEN');
  const PIECES = ['tree', 'pond', 'planter', 'console', 'mister', 'bed_w', 'bed_c', 'bed_e'].map(k => 'sd_graft_' + k);
  check('beside the Casino, down at the main tunnel\'s height; its eight pieces there, each with its picture; no secret door; the map valid', () => {
    const r = J(`(function(){ const o = {}, F = _fp.F, R = FACILITY_MAP.rooms.find(q => q.id === GRAFT.room), C = FACILITY_MAP.rooms.find(q => q.id === 'sd_nw_gallery'), X = q => q.polygon.map(p => p[0]); o.name = R.label; o.gap = (Math.min(...X(R)) - Math.max(...X(C))) / 20; o.flat = [facilityHeightAt(-226, 255, F), facilityHeightAt(-218, 262, F)].map(h => h - facilityHeightAt(-213, 255, F));
      o.miss = ${JSON.stringify(PIECES)}.filter(id => !F.solids.find(s => s.id === id)); o.fam = F.solids.filter(s => /^sd_graft_/.test(s.id)).filter(s => PS_FAMILY[s.kind] !== 'graftlab').map(s => s.id); o.n = F.solids.filter(s => /^sd_graft_/.test(s.id)).length; o.door = FACILITY_MAP.props.filter(p => p.id === 'sd_secret_nw').length; o.err = facilityValidate(F).errors; return o; })()`);
    ok(/graft/i.test(r.name), 'its name ' + r.name); ok(r.gap >= 0 && r.gap < 6, 'from the Casino ' + r.gap); same(r.flat, [0, 0], 'its height'); same(r.miss, [], 'missing'); same(r.fam, [], 'no picture'); same(r.n, 8, 'pieces'); same(r.door, 0, 'the secret door'); same(r.err, [], 'the map');
  });
  check('OPEN ("anybody could just step right into"): every tile of its east side and of its south side is stepped over, both ways, at a level; from THE BRIDGE\'s walkway, down the wide steps (between the two stands the planter, two tiles, where the walkway\'s own steps run)', () => {
    const r = J(`(function(){ const F = _fp.F, o = { stop: [], n: 0, rooms: [] }, go = (a, b) => { o.n++; if (!facilityCanStep(a[0], a[1], b[0], b[1], F) || !facilityCanStep(b[0], b[1], a[0], a[1], F)) o.stop.push([a, b]); };
      for (let y = 253; y <= 263; y++) { go([-215, y], [-214, y]); o.rooms.push(__rm(-214, y)); } for (let x = -219; x <= -215; x++) { go([x, 263], [x, 264]); o.rooms.push(__rm(x, 264)); }
      o.rooms = [...new Set(o.rooms)]; o.steps = []; for (let x = -229; x <= -223; x++) for (let y = 260; y < 265; y++) if (!facilityCanStep(x, y, x, y + 1, F) || !facilityCanStep(x, y + 1, x, y, F)) o.steps.push([x, y]); o.top = facilityHeightAt(-226, 265, F); o.foot = facilityHeightAt(-226, 260, F); return o; })()`);
    same(r.stop, [], 'stopped at'); same(r.n, 16, 'tiles'); ok(r.rooms.every(id => /walk/.test(id)), 'what it opens on: ' + r.rooms); same(r.steps, [], 'the steps'); ok(r.top > r.foot, 'steps down: ' + r.top + ' to ' + r.foot);
  });
  check('a way in, and out again, from the West Entrance, over THE BRIDGE, from the Casino, the Central Channel, the clinic\'s side and Round Junction', () => {
    const r = J(`(function(){ const mid = id => { const c = partyRoomCells(id); return c[c.length >> 1]; }, to = [-218, 257.5], o = {}; for (const id of ['sd_west_entrance', 'sd_west_walk_s2', 'sd_nw_gallery', 'sd_central_walk_w', 'sd_central_walk_e', 'sd_junction_ring_w']) { const a = mid(id); o[id] = a ? [__way(a, to), __way(to, a)].join() : 'no floor'; } return o; })()`);
    for (const [k, v] of Object.entries(r)) same(v, 'true,true', k);
  });
  check('its floor all one: every free tile of it is reached from its middle, none cut off behind a piece', () => { same(J(`partyRoomCells(GRAFT.room).filter(c => facilityStandOk(c[0], c[1]) && !__way([-218, 257.5], c))`), [], 'cut off'); });

  console.log('GRAFT');
  check('he goes round his garden for ever, on free floor every step, watering at each stop, and back where he began', () => {
    const r = J(`(function(){ __at(-214, 262.5); _gf = { met: true, n: 0 }; _gfv.away = false; const o = { off: [], far: 0, stops: 0 }, r = graftView(), a = [r.x, r.y]; let px = r.x, py = r.y, i0 = 0, laps = 0; o.room = new Set();
      for (let n = 0; n < 26000 && laps < 1; n++) { frame++; graftTick(); if (_gfv.visit) { _gfLeave(); _gfv.away = false; } const s = Math.hypot(r.x - px, r.y - py); if (s > 0.02) o.jump = s; o.far += s; px = r.x; py = r.y; if (n % 10 === 0) { if (!facilityStandOk(r.x, r.y)) o.off.push([r.x, r.y]); o.room.add(__rm(r.x, r.y)); } if (_gfv.i !== i0) { if (GRAFT.way[i0].length > 2) o.stops++; if (_gfv.i === 0) laps++; i0 = _gfv.i; } }
      for (let n = 0; n < 3000; n++) { frame++; graftTick(); if (_gfv.i) break; } o.laps = laps; o.back = Math.hypot(r.x - a[0], r.y - a[1]); o.room = [...o.room]; return o; })()`);
    same(r.laps, 1, 'a lap'); same(r.off.slice(0, 3), [], 'off the floor'); ok(!r.jump, 'jumped ' + r.jump); ok(r.far > 20, 'went ' + r.far); same(r.stops, 5, 'stops'); ok(r.back < 0.1, 'back ' + r.back); same(r.room, ['sd_nw_wing'], 'where');
  });
  check('he says hello to whoever comes near inside, and not to you on the walkway; the whole hello once, a tap a line; turned to you, standing still', () => {
    const r = J(`(function(){ const o = {}; dialogueClear(); graftApply(null); const r = graftView(); __at(-214, 264.5); __tick(30); o.out = !!dialogueCurrent(); __at(r.x, r.y + 2); __tick(1); const x = r.x; o.a = dialogueLines()[0].name; __tick(200); o.still = r.x === x; o.face = Math.abs(Math.atan2(Math.sin(r.dir - Math.PI / 2), Math.cos(r.dir - Math.PI / 2))) < 0.1; o.met0 = _gf.met; o.said = __visit(); o.met = _gf.met; __tick(300); o.again = !!dialogueCurrent(); return o; })()`);
    same(r.out, false, 'from the walkway'); same(r.a, 'GRAFT', 'who'); same([r.still, r.face], [true, true], 'still, facing you'); same(r.met0, false, 'not before the last line'); same(r.said, J('GRAFT_LINES.hello'), 'the hello'); same(r.met, true, 'met'); same(r.again, false, 'not twice a visit');
  });
  check('each time you come back, the next of his small talk, round and round; walk off and he stops; a tap on him, another', () => {
    const r = J(`(function(){ const o = { said: [] }, r = graftView(); for (let i = 0; i < GRAFT_LINES.chat.length + 1; i++) { __at(-214, 262.5); __tick(2); __at(r.x, r.y + 2); __tick(2); o.said.push(...__visit()); } o.same = o.said.join('|') === [...GRAFT_LINES.chat, GRAFT_LINES.chat[0]].join('|');
      __at(-214, 262.5); __tick(2); __at(r.x, r.y + 2); __tick(2); o.on = !!dialogueCurrent(); __at(r.x + 7, r.y + 6); __tick(2); o.off = !!dialogueCurrent(); __at(r.x, r.y + 2); _gfv.away = false; __tick(2); o.quiet = !dialogueCurrent(); const p = _ciScreen(r, 30); o.tap = graftTap(p[0], p[1]); o.said2 = __visit().length; o.miss = graftTap(p[0] + 200, p[1]); return o; })()`);
    ok(r.same, 'the small talk: ' + r.said.join(' / ')); same([r.on, r.off], [true, false], 'walked off'); same([r.quiet, r.tap, r.said2, r.miss], [true, true, 1, false], 'a tap');
  });
  check('he keeps out of a battle: nothing said, and he stands where he was', () => { const r = J(`(function(){ dialogueClear(); const r = graftView(), b = _clBusy; __at(-214, 262.5); __tick(2); _clBusy = () => true; __at(r.x, r.y + 2); const x = r.x, y = r.y; __tick(400); const o = [!!dialogueCurrent(), r.x === x && r.y === y]; _clBusy = b; return o; })()`); same(r, [false, true], 'busy'); });
  check('what he says keeps to his story: followers from burned-out cards, no egg; always down here; no word of upstairs, a ban or a job he lost; the Crystal never a he', () => {
    const T = J('[...GRAFT_LINES.hello, ...GRAFT_LINES.chat]'), all = T.join(' '); ok(/burned-out cards/.test(all) && /No egg/i.test(all) && /always lived down here/.test(all), 'his story'); ok(!/upstairs|banned?\b|fired|thrown out|design|High Rollers/i.test(all), 'not his story'); ok(T.every(t => t.length < 130), 'too long for the box');
  });

  console.log('THE SAVE');
  check('whether you have met and where his small talk is are kept; a new game has not met him; a spoilt save is read as far as it makes sense', () => {
    const r = J(`(function(){ const o = {}; _gf = { met: true, n: 3 }; o.s = graftSave(); o.in = facilitySaveCollect().graft; graftApply(JSON.parse(JSON.stringify(o.s))); o.b = _gf; o.bad = [null, 5, 'x', { met: 1, n: 'a' }, { n: -4 }, { n: 1e99 }, []].map(s => { graftApply(s); return [_gf.met, Number.isInteger(_gf.n) && _gf.n >= 0]; }); graftApply(null); o.none = graftSave() === undefined; return o; })()`);
    same(r.s, { met: true, n: 3 }, 'saved'); same(r.in, r.s, 'in the save'); same(r.b, r.s, 'read'); ok(r.bad.every(b => b[1]), JSON.stringify(r.bad)); ok(r.none, 'nothing kept before you meet');
  });
  for (const [what, x, y] of [['in the old room, a storey up', -221, 258], ['on the old ledge by its door', -225, 262.8], ['on the ledge where a bed stands now', -223, 259], ['on the end of that ledge, a wall now', -233, 263], ['in the garden, by the pond', -219, 257]]) {
    const K = J(`(function(){ __at(-218, 257.5); _fp.saveReady = true; return facilitySaveCollect(); })()`); K.at = [x, y].concat(K.at.slice(2));
    const L = await boot({ conduit_fp_save: JSON.stringify(K) }); check('a game saved ' + what + ' loads on floor you can walk from', () => { const r = L.J(`[player.x, player.y, facilityStandOk(player.x, player.y), __way([player.x, player.y], [-214, 262.5])]`); ok(r[2] && r[3], JSON.stringify(r)); ok(Math.hypot(r[0] - x, r[1] - y) < 5, 'set down far off: ' + r.slice(0, 2)); ok(!L.errs.length, L.errs.join()); });
  }

  console.log('THE LOOK');
  const box = { console, Math, performance, Float32Array, Uint16Array, Uint32Array }; box.window = box.self = box.globalThis = box; const ctx2d = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : /create(Radial|Linear)Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' || k === 'createImageData' ? (w, h, a, b) => ({ data: new Uint8ClampedArray((a || w) * (b || h) * 4) }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
  box.document = { createElement: () => ({ width: 0, height: 0, getContext: ctx2d }) }; vm.createContext(box); vm.runInContext(rd('vendor/three.min.js') + ';var T = this.THREE || self.THREE, PI = Math.PI, PROPS = {}; function px(h) { return h / 73.48469; }', box);
  let built = true; try { vm.runInContext("const G = () => new T.Group(), TAU = PI * 2, M = {}, cbox = (w, h, d, b, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);" + rd('design/props/models/_style.js') + rd('design/props/models/graftlab.js') + "const GARDEN_ROOM = 'sd_nw_wing';" + rd('view3d/graftlab.js') + ';this.PR = PROPS; this.mk = () => view3dGraft(T, PROPS.graftlab.greens()); this.GM = GRAFT_MIST;', box); } catch (e) { built = e; }
  const tri = o => { let n = 0; o.traverse(q => { if (q.isMesh) { const g = q.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return Math.round(n); };
  check('his body, made with three.js itself: on the floor, wider than a follower, a roof over his garden; his feelers and his body move as he goes; light enough', () => {
    if (built !== true) throw built; const C = box.mk(); C.tick(0, 0, 0); C.holder.updateMatrixWorld(true); const b = new box.T.Box3(), v = new box.T.Vector3(); C.holder.traverse(q => { if (!q.isMesh) return; const p = q.geometry.attributes.position; for (let i = 0; i < p.count; i++) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(q.matrixWorld)); }); ok(b.min.y < 0.01 && b.min.y > -0.06, 'its foot, the sole pressed a little into the floor ' + b.min.y); ok(b.max.y > 0.6 && b.max.y < 1.3, 'its height ' + b.max.y); ok(tri(C.holder) < 17000, 'triangles ' + tri(C.holder)); const pose = () => C.moving.map(g => [g.rotation.x, g.rotation.y, g.rotation.z, g.position.y, g.scale.y].map(v => v.toFixed(3)).join()).join('|'); const a = pose(); C.tick(40, 0.4, 1); ok(pose() !== a, 'does not move'); ok(C.tips.length === 2, 'two feelers the mist comes out of');
  });
  check('the garden\'s pieces light enough for an iPad; the mist one drawing of ' + '72' + ' puffs at most', () => {
    if (built !== true) throw built; let all = 0; const n = { 'graft_bed.1x3': 2 }, V = box.PR.graftlab.variants; ok(V.length === 7, V.join()); for (const k of V) { const t = tri(box.PR.graftlab.build(k).g); ok(t < 12500, k + ' ' + t); all += t * (n[k] || 1); } ok(all < 60000, 'all of them ' + all); ok(box.GM.most === 72, 'the mist');
  });
  check('the view draws him and dresses his garden, apart from everything else, so a fault in it stops nothing; his picture is in the talking box; the pieces are in the atlas', () => {
    const v = rd('view3d/gameview.js'), c = rd('view3d/core.js'); ok(/graftDraw\(/.test(v) && /bad\.add\('graft'\)/.test(v) && /graftError/.test(c) && /graftView\(\)/.test(rd('view3d/gamemap.js')) && /view3d\/graftlab\.js/.test(rd('tools/view3d.js')), 'the view'); for (const f of ['img/hud/robot-graft.png', 'img/props/graftlab.png']) ok(fs.existsSync(path.join(ROOT, f)), f); ok(/robot-graft\.png/.test(rd('js/dialogue.js')), 'the talking box');
    same(J('Object.keys(PROP_ATLAS.graftlab.cells).length'), 7, 'the atlas'); ok(/cellAt\.get\(k\) === GARDEN_ROOM/.test(rd('view3d/sewerdress.js')), 'the sewer\'s covers, cracks and grates keep off its floor');
  });
  check('nothing it started failed', () => ok(!G.errs.length, G.errs.join(' | ')));
  console.log(bad ? bad + ' FAILING' : 'all passed'); failLoudExit(bad);
})().catch(failLoudCatch);
