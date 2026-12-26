// GRAVEL, THE ROCK ROBOT, round 2 (docs/ROCK-LINE.md §9). The owner, 2026-12-26, of round 1 (gravel-drafts.js): none of the three, "no eyes", "Think claptrap", "too cartoony", "not rocky enough".
// So: small, upright, balancing on ONE wheel, thin arms; a design of our own. Quarried stone for a body, a millstone for the wheel, worn dark iron holding it, no face; a slot of turning grinders where he
// chews. Same shape as view3d/robot.js's makers: (T, accentHex) -> { holder, cores, setFull(n), tick(frame) }; a tile is 1, front is +z, it stands on y = 0. Drawn by design/robots/render-gravel.js.
const GRAVEL_KIT2 = (T, acc) => {
  const lin = hex => new T.Color(hex).convertSRGBToLinear();
  const std = (hex, metal, rough, flat) => { const m = new T.MeshStandardMaterial({ metalness: metal, roughness: rough, flatShading: !!flat }); m.color = lin(hex); return m; };
  const glow = (hex, k) => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(hex); if (k != null && k !== 1) m.color.multiplyScalar(k); return m; };
  const rock = () => { const m = new T.MeshStandardMaterial({ metalness: 0, roughness: 0.97, flatShading: true, vertexColors: true }); return m; };
  const M = { iron: std('#2b2f35', 0.45, 0.6), ironLt: std('#4a4f57', 0.4, 0.55), rust: std('#5a4336', 0.25, 0.8), black: std('#08090b', 0.1, 0.9), dark: std('#23272d', 0.4, 0.7), rock: rock(), lit: glow(acc, 0.95), deep: glow('#b8641a', 0.8) };
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; }, mesh = (g, m) => new T.Mesh(g, m), noInk = o => { o.userData.noInk = true; return o; };
  const cyl = (r0, r1, h, n, m) => mesh(new T.CylinderGeometry(r0, r1, h, n), m), axX = o => { o.rotation.z = Math.PI / 2; return o; };
  const h3 = (x, y, z, s) => { const n = Math.sin(Math.round(x * 97) * 12.9898 + Math.round(y * 97) * 78.233 + Math.round(z * 97) * 37.719 + s * 11.13) * 43758.5453; return n - Math.floor(n); };   // (by place, so shared corners move together and no crack opens)
  // stone: a geometry roughened corner by corner, each face its own shade of slate; `cut(v)` may shape it first
  const stone = (g0, amp, seed, cut, tone) => { const base = g0.attributes.position, v = new T.Vector3(); for (let i = 0; i < base.count; i++) { v.fromBufferAttribute(base, i); const a = h3(v.x, v.y, v.z, seed) - 0.5, b = h3(v.x, v.y, v.z, seed + 1) - 0.5, c = h3(v.x, v.y, v.z, seed + 2) - 0.5; if (cut) cut(v); base.setXYZ(i, v.x + a * amp, v.y + b * amp, v.z + c * amp); }
    const g = g0.index ? g0.toNonIndexed() : g0, n = g.attributes.position.count, col = new Float32Array(n * 3), lo = lin(tone ? tone[0] : '#333c48'), hi = lin(tone ? tone[1] : '#66717f'), C = new T.Color();
    for (let i = 0; i < n; i += 3) { C.copy(lo).lerp(hi, h3(i * 0.13, i * 0.07, seed, 5)); for (let k = 0; k < 3; k++) { col[(i + k) * 3] = C.r; col[(i + k) * 3 + 1] = C.g; col[(i + k) * 3 + 2] = C.b; } }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); return mesh(g, M.rock); };
  const chip = (r, seed, tone) => stone(new T.DodecahedronGeometry(r, 0), r * 0.35, seed, null, tone);
  // the one wheel: a millstone in an iron tyre, on a fork
  const wheel = (rig, r, w) => { const g = new T.Group(); g.position.y = r; rig.add(g); g.add(axX(stone(new T.CylinderGeometry(r * 0.96, r * 0.96, w, 20, 1), 0.012, 3, null, ['#3d444e', '#5d6672'])));
    const tyre = mesh(new T.TorusGeometry(r * 0.94, r * 0.075, 6, 28), M.rust); tyre.rotation.y = Math.PI / 2; g.add(at(tyre, w * 0.33, 0, 0)); g.add(at(tyre.clone(), -w * 0.33, 0, 0));
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, d = cbox(0.012, r * 0.5, 0.018, 0.003, M.black); d.rotation.x = a + 0.35; g.add(at(d, s * (w / 2 + 0.001), Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52)); } g.add(at(axX(cyl(r * 0.2, r * 0.2, 0.05, 6, M.iron)), s * (w / 2 + 0.012), 0, 0)); }
    return g; };
  // a thin arm: shoulder, two rods, a stone fist held by an iron cuff. `s` the side
  const arm = (body, s, x, y, z, seed) => { const a = new T.Group(); a.position.set(s * x, y, z); body.add(a); a.add(axX(cyl(0.055, 0.055, 0.07, 10, M.iron))); const up = new T.Group(); up.position.x = s * 0.045; up.rotation.z = s * 0.3; a.add(up); up.add(at(cbox(0.034, 0.24, 0.04, 0.006, M.ironLt), 0, -0.12, 0));
    const lo = new T.Group(); lo.position.y = -0.24; lo.rotation.x = -1.0; lo.rotation.z = -s * 0.25; up.add(lo); lo.add(axX(cyl(0.034, 0.034, 0.06, 10, M.iron))); lo.add(at(cbox(0.03, 0.2, 0.034, 0.006, M.ironLt), 0, -0.11, 0)); lo.add(at(cyl(0.05, 0.058, 0.05, 8, M.rust), 0, -0.21, 0)); lo.add(at(chip(0.092, seed), 0, -0.285, 0)); return { a, lo }; };
  // the grinders: a dark slot with two knurled rollers turning against each other, a low amber heat behind them
  const grinder = (body, y, z, w, h) => { body.add(at(noInk(cbox(w, h, 0.1, 0.006, M.black)), 0, y, z - 0.035)); body.add(at(noInk(cbox(w * 0.9, 0.012, 0.01, 0.002, M.deep)), 0, y, z + 0.018)); const R = []; for (const k of [-1, 1]) { const g = new T.Group(); g.position.set(0, y + k * h * 0.25, z); body.add(g); g.add(axX(cyl(h * 0.17, h * 0.17, w * 0.94, 8, M.iron))); for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const a = (j + (i % 2) * 0.5) / 5 * Math.PI * 2; const p = cbox(w * 0.075, h * 0.09, h * 0.09, 0.004, M.ironLt); p.rotation.x = -a; g.add(at(p, (i - 3) * w * 0.128, Math.cos(a) * h * 0.18, Math.sin(a) * h * 0.18)); } R.push(g); }
    for (const k of [-1, 1]) body.add(at(cbox(w * 1.12, 0.035, 0.07, 0.008, M.rust), 0, y + k * h * 0.56, z - 0.005)); return R; };
  const strap = (body, w, h, d, y, t) => { const f = [[w, t, 0.022, 0, d / 2], [w, t, 0.022, 0, -d / 2]]; for (const q of f) body.add(at(cbox(q[0], h, q[2], 0.006, M.iron), q[3], y, q[4])); for (const s of [-1, 1]) { body.add(at(cbox(0.022, h, d, 0.006, M.iron), s * w / 2, y, 0)); for (const z of [-1, 1]) body.add(at(cyl(0.014, 0.014, 0.05, 6, M.ironLt), s * w * 0.42, y, z * d / 2).rotateX(Math.PI / 2)); } };
  const lights = (body, cores, x0, y, z, dx) => { for (let i = 0; i < 3; i++) { const r = mesh(new T.CylinderGeometry(0.027, 0.027, 0.03, 10), M.iron); r.rotation.x = Math.PI / 2; body.add(at(r, x0 + i * dx, y, z)); const c = noInk(mesh(new T.CircleGeometry(0.017, 12), M.lit)); body.add(at(c, x0 + i * dx, y, z + 0.0165)); cores.push(c); } };
  const mast = (body, x, y, z, h) => { const g = new T.Group(); g.position.set(x, y, z); body.add(g); g.add(at(cyl(0.007, 0.01, h, 6, M.ironLt), 0, h / 2, 0)); g.add(at(cyl(0.018, 0.018, 0.03, 8, M.rust), 0, h, 0)); return g; };
  const finish = (holder, cores, move) => { holder.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); const on = cores.map(c => c.material), setFull = n => { cores.forEach((c, i) => { c.material = i < n ? on[i] : M.dark; }); }; move(0); return { holder, cores, setFull, tick: move }; };
  // how he keeps his balance: the wheel rolls a little to and fro, the body leans against it, the arms swing, the grinders turn in bursts
  const balance = (P) => f => { const t = f / 24, roll = Math.sin(t) * 0.05; P.rig.position.z = roll; P.w.rotation.x = roll / P.r; P.body.rotation.x = -Math.cos(t) * 0.055; P.body.rotation.z = Math.sin(f / 37) * 0.03; P.arms.forEach((A, i) => { A.a.rotation.x = Math.cos(t + i * 0.5) * 0.16; }); const chew = f % 300 < 150 ? f * 0.09 : 0; P.R.forEach((g, i) => { g.rotation.x = (i ? -1 : 1) * chew; }); if (P.ant) P.ant.rotation.z = Math.sin(f / 9) * 0.05; };
  return { M, at, mesh, noInk, cyl, axX, stone, chip, wheel, arm, grinder, strap, lights, mast, finish, balance };
};
const _grFork = (K, rig, r, w, y1) => { for (const s of [-1, 1]) rig.add(K.at(cbox(0.03, y1 - r + 0.04, 0.09, 0.008, K.M.iron), s * (w / 2 + 0.045), (y1 + r) / 2, 0)); };

// A · THE BLOCK: a tall block of quarried slate, one top corner broken off, two iron straps round it, no face at all
function gravelBlock(T, acc) {
  const K = GRAVEL_KIT2(T, acc), { M, at } = K, holder = new T.Group(), rig = new T.Group(), cores = []; holder.add(rig); const r = 0.2, w = K.wheel(rig, r, 0.17); _grFork(K, rig, r, 0.17, 0.46);
  const body = new T.Group(); body.position.y = 0.44; rig.add(body);
  body.add(at(K.stone(new T.BoxGeometry(0.5, 0.66, 0.42, 6, 8, 5), 0.035, 11, v => { const k = 1 - (v.y + 0.33) * 0.12; v.x *= k; v.z *= k; const d = v.x * 0.7 + v.y * 0.75 + v.z * 0.25 - 0.355; if (d > 0) { v.x -= d * 0.75; v.y -= d * 0.8; v.z -= d * 0.25; } }), 0, 0.33, 0));
  const R = K.grinder(body, 0.3, 0.215, 0.32, 0.15); K.strap(body, 0.53, 0.05, 0.45, 0.1); K.strap(body, 0.5, 0.05, 0.425, 0.49); K.lights(body, cores, -0.15, 0.49, 0.225, 0.075);
  const arms = [K.arm(body, -1, 0.265, 0.4, 0.02, 21), K.arm(body, 1, 0.265, 0.4, 0.02, 22)], ant = K.mast(body, -0.15, 0.62, -0.1, 0.13);
  return K.finish(holder, cores, K.balance({ rig, w, r, body, arms, R, ant }));
}
// B · THE BOULDER: a rough boulder caged in iron ribs, squatter, bigger fists
function gravelBoulder(T, acc) {
  const K = GRAVEL_KIT2(T, acc), { M, at, mesh } = K, holder = new T.Group(), rig = new T.Group(), cores = []; holder.add(rig); const r = 0.21, w = K.wheel(rig, r, 0.2); _grFork(K, rig, r, 0.2, 0.46);
  const body = new T.Group(); body.position.y = 0.42; rig.add(body);
  body.add(at(K.stone(new T.IcosahedronGeometry(0.34, 2), 0.05, 31, v => { v.y *= 0.96; v.z *= 0.86; if (v.z > 0.235) v.z = 0.235; }), 0, 0.32, 0));
  for (const s of [-1, 1]) { const q = mesh(new T.TorusGeometry(0.335, 0.02, 6, 30), M.iron); q.scale.set(1, 1, 1); q.rotation.y = Math.PI / 2; q.scale.set(0.93, 1.02, 1); body.add(at(q, s * 0.15, 0.32, 0)); }
  const belt = mesh(new T.TorusGeometry(0.352, 0.024, 6, 34), M.rust); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.87, 1); body.add(at(belt, 0, 0.42, 0)); body.add(at(K.cyl(0.13, 0.15, 0.06, 8, M.iron), 0, 0.02, 0));
  const R = K.grinder(body, 0.27, 0.262, 0.28, 0.16); K.lights(body, cores, -0.07, 0.42, 0.318, 0.07);
  const arms = [K.arm(body, -1, 0.335, 0.38, 0.0, 41), K.arm(body, 1, 0.335, 0.38, 0.0, 42)];
  for (const [x, y, z, q] of [[-0.12, 0.64, -0.02, 51], [0.05, 0.66, -0.08, 52], [0.14, 0.62, 0.03, 53]]) body.add(at(K.chip(0.075, q), x, y, z));
  return K.finish(holder, cores, K.balance({ rig, w, r, body, arms, R }));
}
// C · THE STACK: three rough slabs piled on an iron spine, gaps between them with a low amber light, the top one set askew
function gravelStack(T, acc) {
  const K = GRAVEL_KIT2(T, acc), { M, at, noInk } = K, holder = new T.Group(), rig = new T.Group(), cores = []; holder.add(rig); const r = 0.2, w = K.wheel(rig, r, 0.17); _grFork(K, rig, r, 0.17, 0.46);
  const body = new T.Group(); body.position.y = 0.44; rig.add(body); body.add(at(K.cyl(0.075, 0.075, 0.6, 8, M.iron), 0, 0.33, 0));
  const slab = (W, H, D, y, turn, s) => { const g = new T.Group(); g.position.y = y; g.rotation.y = turn; body.add(g); g.add(K.stone(new T.BoxGeometry(W, H, D, 5, 2, 4), 0.026, s, v => { if (Math.abs(v.x) > W * 0.36 && Math.abs(v.z) > D * 0.36) { v.x *= 0.88; v.z *= 0.88; } })); return g; };
  slab(0.42, 0.13, 0.4, 0.075, 0.12, 61); slab(0.58, 0.24, 0.44, 0.33, 0, 62); const top = slab(0.44, 0.13, 0.4, 0.58, -0.35, 63);
  for (const y of [0.175, 0.484]) body.add(at(noInk(K.cyl(0.17, 0.17, 0.03, 14, M.deep)), 0, y, 0));
  const R = K.grinder(body, 0.33, 0.225, 0.32, 0.14); K.lights(body, cores, -0.07, 0.078, 0.212, 0.07);
  const arms = [K.arm(body, -1, 0.285, 0.37, 0.02, 71), K.arm(body, 1, 0.285, 0.37, 0.02, 72)], ant = K.mast(top, 0.14, 0.05, -0.08, 0.13), bal = K.balance({ rig, w, r, body, arms, R, ant });
  return K.finish(holder, cores, f => { bal(f); top.rotation.y = -0.35 + Math.sin(f / 50) * 0.18; });
}
const GRAVEL_DRAFTS2 = { block: gravelBlock, boulder: gravelBoulder, stack: gravelStack };
