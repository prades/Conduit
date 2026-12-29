// THE CARRIERS' BODIES AND THEIR DOOR, IN 3D (view3d/robot.js view3dCarrier, view3dPeek; view3d/carrierdoor.js; docs/FACILITY-CIRCUIT.md §2.16). ASKED (the owner, 2026-12-29): "they do need to have a unevolved
// follower pop out of his little 3 cases up top, and then [...] investigate around curiously at the battle, and then hop back inside the thing"; "the followers need to be the actual top of these little nodes";
// "each of the different elements needs to move around in a elemental way"; "just leave toasty alone"; "the floor is warped in with the flux car"; "a doorway back near the observatory tower".
// Checked: five bodies, each with three followers for tops and a way of moving of its own; a form sent out darkens its cup; the peek wakes, climbs out, looks round, climbs back and settles where it began, and only
// in a battle of that robot's; only FLUX bends the floor, and it is asked of the floor alone; the door shut, open, its lamps; TOASTY's body untouched. (Who is out and who goes in: tests/arenabots.js.)
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, makeBrowserSandbox } = require('./domstub.js');
const { failLoud } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) throw new Error(`${m}: expected ${b}, got ${a}`); }

const c = vm.createContext(makeBrowserSandbox({}, '')); vm.runInContext(rd('vendor/three.min.js') + ';var T = THREE;', c);
vm.runInContext('function cbox(w, h, d, b, m) { return new T.Mesh(new T.BoxGeometry(w, h, d), m); }', c); vm.runInContext(rd('view3d/robot.js') + ';' + rd('view3d/clinicbots.js') + ';' + rd('view3d/carrierdoor.js') + ';globalThis.PEEK_ = PEEK;', c);
const J = s => JSON.parse(vm.runInContext('JSON.stringify(' + s + ')', c));

console.log('\nTHE FIVE BODIES');
check('each made with three.js itself: on the floor, taller than a tile\'s half and no wider than two, three cups with a follower for a top; one whose fighter is sent out goes dark; none has a fault standing, moving, or with every form out', () => {
    const r = J(`['core', 'ice', 'toxic', 'electric', 'flux'].map(s => { const C = view3dCarrier(T, '#ffffff', s), o = { s }; C.setFull(3); const on = C.cores[0].material, lit = () => C.cores.slice(0, 3).filter(g => g.material === on).length; for (let f = 0; f < 200; f += 7) C.tick(f, f * 0.02, f > 40); C.holder.updateMatrixWorld(true); const B = new T.Box3(); C.holder.traverse(m => { if (m.isMesh && m.visible && !m.material.transparent) B.expandByObject(m); });
        o.low = B.min.y; o.h = B.max.y; o.w = Math.max(B.max.x - B.min.x, B.max.z - B.min.z); let bad = 0; C.holder.traverse(m => { if (m.isMesh && m.geometry.attributes.position) for (const v of m.geometry.attributes.position.array) if (!isFinite(v)) bad++; if (!isFinite(m.matrixWorld.elements.reduce((a, b) => a + b, 0))) bad++; }); o.bad = bad; o.cases = C.cases.length; o.full = lit(); C.setFull(1); o.one = lit(); C.setFull(0); o.none = lit(); o.warp = !!C.warp; o.mv = C.moving.length; return o; })`);
    for (const q of r) { ok(q.low > -0.9 && q.h > 0.7 && q.h < 2.2 && q.w > 0.6 && q.w < 2.6, q.s + ': its size: ' + JSON.stringify(q)); same([q.bad, q.cases, q.full, q.one, q.none], [0, 3, 3, 1, 0], q.s + ': faults, cups, followers awake with 3, 1 and 0 forms in'); }
    same(r.filter(q => q.warp).map(q => q.s), ['flux'], 'who bends the floor');
});
check('they do not move alike: each its own moving parts, and five gaits in the source', () => { const g = J('Object.keys(CARRIER_GAIT).sort()'); same(g, ['core', 'electric', 'flux', 'ice', 'toxic'], 'the gaits'); });
check('the floor\'s bend is drawn on the floor alone, in the pass over the screen, and lasts one frame unless asked again; the view asks it for a body that has one', () => { const k = rd('view3d/core.js'), v = rd('view3d/gameview.js'); ok(/onFloor/.test(k) && /warp\(x, y, z, r, k, col, t\)/.test(k), 'the pass'); ok(/C\.warp/.test(v), 'the view'); });

console.log('\nTHE LOOK ROUND');
check('at rest, out, at rest: it begins and ends in its cup with no jump, climbs right out, looks four ways, and rests between; one follower at a time, not always the same', () => {
    const r = J(`[0, 1, 2, 3, 9].map(seed => { const o = { who: {}, times: 0, looks: {}, jump: 0, ends: 0, most: 0, rest: 0 }; let was = null; for (let f = 0; f < 9000; f++) { const P = view3dPeek(f, seed); if (!P) { o.rest++; if (was) o.ends = Math.max(o.ends, Math.abs(was.up), Math.abs(was.cock) * 0.5); was = null; continue; } if (!was) { o.times++; o.who[P.i] = 1; o.ends = Math.max(o.ends, Math.abs(P.up)); } else o.jump = Math.max(o.jump, Math.abs(P.up - was.up)); for (const k of ['up', 'squash', 'turn', 'lean', 'cock', 'rise']) if (!isFinite(P[k])) o.nan = k; o.most = Math.max(o.most, P.up); if (P.up === 1) o.looks[P.look] = 1; was = P; } o.who = Object.keys(o.who).length; o.looks = Object.keys(o.looks).length; return o; })`);
    for (const q of r) { ok(!q.nan, 'no number: ' + q.nan); ok(q.times >= 8 && q.who >= 2 && q.looks === 4, 'how often, who, looks: ' + JSON.stringify(q)); ok(q.jump < 0.16, 'a jump: ' + q.jump); ok(q.ends < 0.06, 'begins or ends out of its cup: ' + q.ends); ok(q.most >= 1, 'never out: ' + q.most); ok(q.rest > 3000, 'never at rest: ' + q.rest); }
    ok(J('view3dPeek(PEEK_.first - 1, 2)') === null, 'before the first'); ok(/GM\.robotOut === r/.test(rd('view3d/gameview.js')) && /function circuitFoe/.test(rd('js/circuit.js')), 'only the robot you are fighting');
});

console.log('\nTHE DOOR');
check('shut: every slat down, its lamps steady; open: the slats up in its head, the way clear, lamps running up its sides; as wide and tall as a Carrier', () => {
    const r = J(`(() => { const D = view3dCarrierDoor(T), n = D.moving.length - 4, vis = () => D.moving.map(g => g.visible ? 1 : 0), o = {}; D.tick(0, 0); o.shut = vis().slice(0, n).every(Boolean) && vis()[n] === 1 && !vis().slice(n + 1).some(Boolean); const y0 = D.moving[0].position.y; D.tick(5, 0.5); o.up = D.moving[0].position.y > y0; o.lamps = new Set(); for (let f = 0; f < 60; f++) { D.tick(f, 1); o.lamps.add(vis().slice(n + 1).join('')); } o.lamps = o.lamps.size; o.clear = !vis().slice(0, n).some(Boolean); const B = new T.Box3().setFromObject(D.holder); o.low = B.min.y >= -0.01; o.size = B.max.x - B.min.x > 1.6 && B.max.x - B.min.x < 2.6 && B.max.y > 1.4 && B.max.y < 2; return o; })()`);
    same(r, { shut: true, up: true, lamps: 3, clear: true, low: true, size: true }, 'the door'); ok(/view3dCarrierDoor/.test(rd('dist/view3d.js')), 'not in the view\'s bundle');
});

console.log('\nTOASTY, LEFT ALONE');
check('TOASTY has his own body still, not a Carrier\'s; every other Carrier its own picture in the talking box', () => { ok(/toasty \? view3dToasty\(T, r\.col\)/.test(rd('view3d/gameview.js')), 'his body'); for (const s of ['ice', 'core', 'toxic', 'electric', 'flux']) ok(fs.existsSync(path.join(ROOT, 'img/hud/robot-carrier-' + s + '.png')), 'no picture: ' + s); });
console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); process.exit(failures ? 1 : 0);
