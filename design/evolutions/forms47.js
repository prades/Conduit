// ── DIVEPOD AS A SLEEK TURTLE · No. 962, WATER's TECHNICIAN (id divepod) · docs/WATER-LINE.md §2b ─────────────────────────────────────────────────
// The owner, 2026-12-26: "fix Dive Pod. Dive Pod needs a new, cuter look. He looks kind of generic."; of round 1, "it just needs to look more sleek like an apple product"; then "Give them 10 different looks";
// of the ten (design/robots/divepod-drafts3.png), number 9: "Okay, I like that turtle. Let's go with it." It replaces the white pod, No. 951 (forms43.js, kept as history).
// A low, seamless dome of black glass on a satin aluminium rim, a thin line of blue light where they meet, a white ceramic belly, four slim aluminium paddles that row, the water line's blue crystal lying on
// the dome towards its front, no head and no face; a small black slot at its rear puffs its bubbles, as the owner's first words had it ("a lil submarine drone that poops bubbles"). It floats.
// The 3D view shades in flat steps, so the glass's shine is drawn on it: a soft blue rise towards the rim and two pale reflections. The sizes, shades and timing are the agent's, PROVISIONAL. Its front is +z.
(function () {
  const P = TAU / 1.6, S = { x: 0.27, t: 0.19, b: 0.1, f: 0.31, r: 0.31, p: 2.3 }, K = S.p;   // (P: the idle loop; everything below comes round in it)
  const lin = h => new T.Color(h).convertSRGBToLinear(), sg = v => v < 0 ? -1 : 1, pw = (v, p) => Math.pow(Math.abs(v), p);
  const std = (h, o) => { const m = new T.MeshStandardMaterial(Object.assign({ metalness: 0.1, roughness: 0.3 }, o || {})); m.color = lin(h); return m; };
  const lit = h => { const m = new T.MeshBasicMaterial({ toneMapped: false, side: T.DoubleSide }); m.color = lin(h); m.userData.noInk = true; return m; };
  // the shell: a rounded box that is all one curve (a superellipsoid); its point in a direction, and its normal there
  const R = (y, z) => [S.x, y > 0 ? S.t : S.b, z > 0 ? S.f : S.r];
  const on = (x, y, z) => { const r = R(y, z), d = Math.pow(pw(x / r[0], K) + pw(y / r[1], K) + pw(z / r[2], K), -1 / K); return [x * d, y * d, z * d]; };
  const nor = (x, y, z) => { const r = R(y, z); return new T.Vector3(sg(x) * pw(x / r[0], K - 1) / r[0], sg(y) * pw(y / r[1], K - 1) / r[1], sg(z) * pw(z / r[2], K - 1) / r[2]).normalize(); };
  const ringAt = (c, y, s) => { const r = R(y, s), u = Math.pow(Math.max(0, 1 - pw(y / r[1], K)), 1 / K), d = u * Math.pow(pw(c / r[0], K) + pw(s / r[2], K), -1 / K); return [c * d, y, s * d]; };
  // half of it, cut level at y; `col` gives each point its shade
  function half(up, cut, m, col) { const g = new T.SphereGeometry(1, 56, 36), p = g.attributes.position, n = g.attributes.normal, C = [];
    for (let i = 0; i < p.count; i++) { let q = on(p.getX(i) || 1e-6, p.getY(i) || 1e-6, p.getZ(i) || 1e-6); if (up ? q[1] < cut : q[1] > cut) { const e = Math.hypot(q[0], q[2]) || 1; q = ringAt(q[0] / e, cut, q[2] / e); } const v = nor(q[0], q[1], q[2]); p.setXYZ(i, q[0], q[1], q[2]); n.setXYZ(i, v.x, v.y, v.z); if (col) { const c = col(q); C.push(c.r, c.g, c.b); } }
    if (col) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return new T.Mesh(g, m); }
  const line = (y, w, m) => { const V = []; for (let i = 0; i < 80; i++) { const a = i / 80 * TAU, q = ringAt(Math.cos(a), y, Math.sin(a)); V.push(new T.Vector3(q[0], q[1], q[2])); } return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(V, true), 110, w, 8, true), m); };
  // a flush patch of the dome: between two turns round it (0 the front, + to its right) and two heights, its ends rounded off
  function patch(a0, a1, y0, y1, m, lift) { const N = 20, M = 5, V = [], Q = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const u = i / N, e = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 6))), a = a0 + (a1 - a0) * u, y = (y0 + y1) / 2 + (y1 - y0) * (j / M - 0.5) * e, q = ringAt(Math.sin(a), y, Math.cos(a)), v = nor(q[0], q[1], q[2]); V.push(q[0] + v.x * lift, q[1] + v.y * lift, q[2] + v.z * lift); Q.push(v.x, v.y, v.z); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; I.push(a, a + M + 1, a + 1, a + 1, a + M + 1, a + M + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I); return new T.Mesh(g, m); }
  // a paddle: a slim blade growing out along +x from the origin, swept back, thin, its tip rounded
  function paddle(len, c0, c1, th, sweep, m) { const L = 12, W = 14, V = [], I = []; for (let i = 0; i <= L; i++) { const t = i / L, e = Math.sqrt(Math.max(0, 1 - Math.pow(t, 5))), hw = (c0 + (c1 - c0) * t) * e / 2, hh = th * (1 - 0.5 * t) * e / 2; for (let j = 0; j < W; j++) { const a = j / W * TAU; V.push(t * len, Math.sin(a) * hh, -sweep * t * t + Math.cos(a) * hw); } }
    for (let i = 0; i < L; i++) for (let j = 0; j < W; j++) { const a = i * W + j, b = i * W + (j + 1) % W; I.push(a, a + W, b, b, a + W, b + W); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); return new T.Mesh(g, m); }
  function turtle() {
    const g = G(), b = G(); g.add(b); b.scale.setScalar(2.7); const body = G(); b.add(body); const LIFT = 0.3;
    const alu = () => std('#cfd6de', { metalness: 0.55, roughness: 0.32 }), blue = lit('#4fb0ff'), deep = lin('#0a1119'), rise = lin('#1b4468');
    const glass = std('#ffffff', { metalness: 0.2, roughness: 0.08, vertexColors: true });
    body.add(half(true, 0.012, glass, q => { const k = Math.min(1, Math.max(0, 1 - (q[1] - 0.02) / 0.13)); return deep.clone().lerp(rise, k * k * 0.85); }));
    body.add(half(false, -0.012, std('#f4f6f8', { roughness: 0.25 }))); body.add(line(0, 0.021, alu())); body.add(line(0.027, 0.0055, blue));
    // the glass's shine: a long pale reflection over its left shoulder, a short one after it, a thin one at the back on the right
    const shA = lit('#9fc0d8'), shB = lit('#4a6b86'); body.add(patch(-1.75, -0.85, 0.105, 0.135, shA, 0.002)); body.add(patch(-0.72, -0.56, 0.105, 0.133, shA, 0.002)); body.add(patch(1.5, 2.5, 0.075, 0.088, shB, 0.002));
    // the water line's crystal, a cut diamond lying on the dome, tipped to its front: the Hydra Stone's blue, each of its faces a shade of its own, so its cut shows in the view's flat steps
    const cg = new T.OctahedronGeometry(1, 0), cc = [], CS = ['#7cc4ff', '#2f8cff', '#4aa2ff', '#1f63e6']; for (let i = 0, p = cg.attributes.position; i < p.count; i += 3) { const x = p.getX(i) + p.getX(i + 1) + p.getX(i + 2), z = p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2), c = lin(CS[(x > 0 ? 1 : 0) + (z > 0 ? 0 : 2)]); for (let j = 0; j < 3; j++) cc.push(c.r, c.g, c.b); }
    cg.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); const cry = new T.Mesh(cg, new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); cry.scale.set(0.068, 0.05, 0.105); cry.rotation.x = 0.2; cry.position.set(0, 0.186, 0.075); body.add(cry);
    // the slot its bubbles come out of, in the white belly at its rear
    const slot = new T.Mesh(new T.SphereGeometry(1, 18, 10), std('#05070b', { roughness: 0.6 })); slot.scale.set(0.045, 0.02, 0.012); slot.position.set(0, -0.045, -0.293); body.add(slot);
    const oars = []; for (const [x, z, L, out] of [[1, 0.17, 0.27, 0.3], [-1, 0.17, 0.27, 0.3], [1, -0.2, 0.17, 0.75], [-1, -0.2, 0.17, 0.75]]) { const o = G(), y = G(); o.position.set(x * (z > 0 ? 0.235 : 0.2), -0.012, z); o.scale.x = x; y.rotation.y = out; y.add(paddle(L, 0.14, 0.09, 0.03, 0.08, alu())); o.add(y); body.add(o); oars.push([o, x, z]); }
    // the bubbles: a cluster leaves the slot, drifts back and rises, then a pause (the white pod's own way)
    const mat = std('#cfeeff', { transparent: true, opacity: 0.75, roughness: 0.05, metalness: 0, emissive: 0x3a8fff, emissiveIntensity: 0.2 }), bs = []; for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.SphereGeometry(0.026 + 0.013 * ((i * 7) % 5) / 4, 14, 10), mat); b.add(m); bs.push(m); }
    const puff = (t, act) => bs.forEach((m, i) => { const u = (((t / P) * 1 - i * 0.07) % 1 + 1) % 1, a = u / 0.75; if (a > 1) { m.scale.setScalar(0.001); return; }
      m.position.set(0.03 * Math.sin(i * 2.4 + a * 5), LIFT - 0.03 + 0.42 * a * a + 0.03 * a, -0.31 - 0.17 * Math.sqrt(a)); m.scale.setScalar(Math.min(1, a * 6) * (0.8 + 0.5 * a) * (1 + 0.6 * act)); });
    return { g, core: 0.85, update(t, act) { const k = act || 0, w = 1.6 * t; body.position.y = LIFT + 0.016 * Math.sin(w); body.rotation.x = 0.03 * Math.sin(w + 0.8);
      for (const [o, x, z] of oars) { const f = z > 0 ? 0 : 1.4; o.rotation.z = x * (0.3 * Math.sin(w + f) - 0.05 - 0.55 * k); o.rotation.y = x * (0.16 * Math.cos(w + f) + (z > 0 ? 0.5 : 0.3) * k); }   // (they row: down and back, then up and round; as it acts, one hard stroke)
      puff(t, k); } };
  }
  fx(962, 'DIVEPOD, the water Technician, as a sleek turtle (approved 2026-12-26, of ten drafts: "I like that turtle. Let\'s go with it"): a low dome of black glass on an aluminium rim with a thin line of blue light, a white belly, four slim paddles that row, the water line\'s blue crystal lying on the dome, no head or face, a small slot at its rear puffing bubbles that rise; it floats.', () => turtle());
})();
