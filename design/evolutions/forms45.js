// ── STONEPETAL AS A STONE TULIP · No. 955, BLOOM's TECHNICIAN (id coralcrab) · docs/STONEPETAL-TULIP.md ─────────────────────────────────────────────────
// The owner, 2026-12-25, with a pen sketch (design/evolutions/stonepetal/owner-sketch-2026-12-25.jpg): "This it the new design for the stone pedal, it's a stone tulip with pink grass
// hairs on the head and around the base". Of draft 1 (stonepetal/rounds/round1.jpg): "shape is right", "grey stone"; then, the same day: "I like the darker shell
// actually. Less texture. Thicker looking shell, I think, and definitely no circular or ball-like body. He doesn't open it up that much"; of its grass: "I want it to be grass. Pink grass". It "rocks and shuffles"; its hit a "body slam"; for TAPROOT it "digs
// in"; for REEF PILLAR it "blooms open"; "no face". It replaces the rocky, legged No. 914 / 923 (forms38.js, kept as history).
// From the sketch: a squat closed bud of two big stone petals meeting at a wavy seam in front, the left one broader with a chipped, notched outer edge, the right one smoother and rising
// to a point; the little heart-shaped tip in the notch; three long blades of grass out of the notch, the middle one tall; three small flowers on the stone (white, so the grass is its only pink); short creases on the petals;
// short blades across the front of its base, one taller, and three long ones leaning out at the right.
// The exact shades, the back, the sizes and the timing are the agent's, PROVISIONAL. Its front is +z. Uses forms31.js (_prog31) and forms38.js (_ccS).
function _stoneTulip(o) {
  o = Object.assign({ stone: '#3a3640', stoneDark: '#2a272e', flower: '#f6f3ee', heart: '#e9d9a6', S: 1 }, o || {});
  const lin = c => new T.Color(c).convertSRGBToLinear();
  let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, D = PI / 180;
  const lut = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i], u = (x - a) / (b - a); return p + (q - p) * u * u * (3 - 2 * u); } return pts[pts.length - 1][1]; };
  // the bud's outline: its radius at each height (the bud is 1 tall at the right petal's point)
  const R = y => lut([[0, 0.25], [0.1, 0.36], [0.3, 0.49], [0.5, 0.49], [0.7, 0.425], [0.86, 0.35], [1.0, 0.27]], y);
  // seen from above it is not round (the owner: "definitely no circular or ball-like body"): each petal is a shield of its own, fullest along its middle and falling away to a crease where two meet
  const TALL = 1.16, KEEL = { left: [-74, 86], right: [80, 84], back: [180, 70] }, keel = (k, a) => { const [c, w] = KEEL[k], u = Math.min(1.15, Math.abs(a / D - c) / w); return 1.09 - 0.25 * Math.pow(u, 1.7); };
  // the left petal's broken outline, read off the sketch (its radius at each height, on its outer side)
  const RL = y => lut([[0, 0.27], [0.05, 0.31], [0.2, 0.43], [0.27, 0.495], [0.36, 0.455], [0.46, 0.53], [0.55, 0.43], [0.62, 0.385], [0.7, 0.405], [0.8, 0.44], [0.86, 0.405], [1.0, 0.33]], y);
  // the stone broken into chips: cells, each a flat face at its own depth and tilt
  const chips = Array.from({ length: 46 }, () => { const a = -(20 + 150 * rnd()) * D, y = rnd(); return { x: Math.sin(a) * 0.48, y, z: Math.cos(a) * 0.48, h: rnd(), tx: rnd() - 0.5, ty: rnd() - 0.5, tz: rnd() - 0.5 }; });
  const chip = (x, y, z) => { let d1 = 9, b = null; for (const c of chips) { const d = (x - c.x) ** 2 + 0.8 * (y - c.y) ** 2 + (z - c.z) ** 2; if (d < d1) { d1 = d; b = c; } } return (b.h - 0.55) * 0.045 + 0.5 * (b.tx * (x - b.x) + b.ty * (y - b.y) + b.tz * (z - b.z)); };
  const wob = (x, y, z) => 0.007 * Math.sin(5 * x + 3 * y + 1) * Math.sin(4 * z + 4.4 * y);
  const SEAM = y => lut([[0, 13], [0.14, 11], [0.24, 5], [0.45, 4], [0.62, 3], [0.8, 2]], y) * D;   // the wavy line where the two meet, in front
  // each petal: the angle of its two edges (0 in front, + to the right), its top edge's height at each angle, how far out it lies, and its crags
  const PET = {
    left: { k: 'left', a0: () => -158 * D, a1: y => SEAM(y) + 0.02, top: [[-158, 0.62], [-125, 0.84], [-85, 0.93], [-50, 0.94], [-22, 0.86], [4, 0.75], [14, 0.73]], out: 0.055, crag: a => 0.1 + 0.75 * sm(-28 * D, -58 * D, a) * sm(-158 * D, -128 * D, a), side: a => sm(-25 * D, -75 * D, a) * sm(-158 * D, -120 * D, a), lean: 0 },
    right: { k: 'right', a0: y => SEAM(y) - 0.16, a1: () => 160 * D, top: [[-10, 0.72], [3, 0.77], [25, 1.05], [40, 1.0], [70, 0.91], [105, 0.8], [135, 0.68], [160, 0.58]], out: 0, crag: () => 0.09, lean: 0 },
    back: { k: 'back', a0: () => 112 * D, a1: () => 248 * D, top: [[112, 0.6], [145, 0.84], [166, 0.94], [176, 0.915], [188, 0.95], [212, 0.85], [248, 0.6]], out: -0.05, crag: () => 0.12, lean: 0.2 },
  };
  function stoneTex(kind) { const N = 512, c = document.createElement('canvas'), h = document.createElement('canvas'); c.width = c.height = h.width = h.height = N; const g = c.getContext('2d'), q = h.getContext('2d'); seed = kind.length * 977;
    g.fillStyle = o.stone; g.fillRect(0, 0, N, N); q.fillStyle = '#808080'; q.fillRect(0, 0, N, N);
    const blot = (n, r0, r1, cols, al) => { for (let i = 0; i < n; i++) { const x = rnd() * N, y = rnd() * N, r = r0 + rnd() * (r1 - r0), gr = g.createRadialGradient(x, y, 0, x, y, r), k = cols[Math.floor(rnd() * cols.length)]; gr.addColorStop(0, k + al + ')'); gr.addColorStop(1, k + '0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };
    blot(14, 120, 230, ['rgba(255,250,255,', 'rgba(8,6,12,'], 0.1);   // (plain dark stone, only a slow change of tone; the owner: "Less texture")
    // the sketch's creases: (across, up) of the petal, 0 to 1
    const cr = { left: [[[0.665, 0.8], [0.64, 0.7], [0.66, 0.57]], [[0.63, 0.4], [0.65, 0.31], [0.71, 0.22], [0.735, 0.25]]], right: [[[0.245, 0.74], [0.285, 0.66], [0.27, 0.5]], [[0.3, 0.38], [0.335, 0.3], [0.31, 0.17]]], back: [] }[kind];
    for (const L of cr) for (const [k, s, w, b] of [[g, 'rgba(10,8,14,0.7)', 6, 5], [q, 'rgba(0,0,0,0.5)', 9, 10]]) { k.save(); k.strokeStyle = s; k.lineWidth = w; k.lineCap = 'round'; k.lineJoin = 'round'; k.shadowColor = s; k.shadowBlur = b; k.beginPath(); L.forEach((p, i) => { const X = p[0] * N, Y = (1 - p[1]) * N; if (!i) k.moveTo(X, Y); else if (i === L.length - 1) k.lineTo(X, Y); else { const n = L[i + 1]; k.quadraticCurveTo(X, Y, (p[0] + n[0]) / 2 * N, (1 - (p[1] + n[1]) / 2) * N); } }); k.stroke(); k.restore(); }
    const mk = x => { const t = new T.CanvasTexture(x); t.anisotropy = 4; return t; }, a = mk(c); a.encoding = T.sRGBEncoding; return [a, mk(h)]; }
  const P3 = (p, a, v) => { const kl = keel(p.k, a); const y0 = v * lut(p.top, a / D), ss = p.side ? p.side(a) : 0, yw = y0 + 0.05 * Math.sin(a * 4.3 + 2) * sm(0.05, 0.3, y0) * sm(1, 0.8, y0), r0 = (ss ? R(y0) * (1 - ss) + RL(yw) * ss : R(y0)) * kl + p.out, x = Math.sin(a) * r0, z = Math.cos(a) * r0, k = p.crag(a) * sm(0.02, 0.12, v), r = r0 + k * chip(x, y0, z) + wob(x, y0, z); return [Math.sin(a) * r, y0 * TALL, Math.cos(a) * r + p.lean * sm(0.5, 1, y0), a]; };
  const g = new T.Group(), b = new T.Group(), rock = new T.Group(), bud = new T.Group(); g.add(b); b.add(rock); rock.add(bud); b.scale.setScalar(o.S);
  // its petals' hinges: each at the bud's foot, turning its petal out from the middle (at: the way its middle faces); a flower on a petal goes with it
  const HINGE = {}; for (const [k, deg] of [['left', -72], ['right', 78], ['back', 180]]) { const h = new T.Group(), q = new T.Group(), x = Math.sin(deg * D) * 0.22, z = Math.cos(deg * D) * 0.22; h.position.set(x, 0.04, z); q.position.set(-x, -0.04, -z); h.add(q); bud.add(h); HINGE[k] = { h, q, ax: new T.Vector3(Math.cos(deg * D), 0, -Math.sin(deg * D)) }; }
  const TH = 0.15;   // (how thick the shell is; the owner: "Thicker looking shell")
  for (const kind of ['left', 'right', 'back']) { const p = PET[kind], NU = kind === 'back' ? 28 : 62, NV = 40, pos = [], uv = [], idx = [], col = [];
    const add = (x, y, z, u, v, c) => { pos.push(x, y, z); uv.push(u, v); col.push(c, c, c); };
    // the outside, its rim rounded over, and the inside: one sheet folded over the edges
    const VS = []; for (let j = 0; j <= NV; j++) VS.push([j / NV, 0]); VS.push([1, 0.12], [1, 0.4], [1, 0.75], [1, 1]); for (let j = 1; j <= 8; j++) VS.push([1 - j / 8 * 0.6, 1]);
    const US = [[0, 1], [0, 0.5]]; for (let i = 0; i <= NU; i++) US.push([i / NU, 0]); US.push([1, 0.5], [1, 1]);
    for (const [v, iv] of VS) for (const [u, iu] of US) { const yy = v * 0.8, a = p.a0(yy) + (p.a1(yy) - p.a0(yy)) * u, [x, y, z] = P3(p, a, v), inn = Math.max(iv, iu), e = Math.min(u, 1 - u) * NU, rim = Math.max(sm(3.2, 0, e), sm(0.94, 1, v)) * 0.4 + (inn > 0 ? 0.6 * inn : 0), hump = iv > 0 && iv < 1 ? 0.03 : 0;
      const s = 1 - (TH * inn + 0.018 * sm(3, 0, e) * (inn ? 0 : 1)) / Math.max(0.12, Math.hypot(x, z)); add(x * s, y + hump, z * s, u, v, inn >= 1 ? 0.35 : (0.62 + 0.38 * sm(0, 0.16, y)) * (1 - 0.12 * rim)); }
    const W = US.length; for (let j = 0; j < VS.length - 1; j++) for (let i = 0; i < W - 1; i++) { const q = j * W + i; idx.push(q, q + 1, q + W, q + 1, q + W + 1, q + W); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const [map, bump] = stoneTex(kind), m = new T.Mesh(geo, new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.016, vertexColors: true, roughness: 0.8, metalness: 0, side: T.DoubleSide })); m.material.envMapIntensity = 0.45; HINGE[kind].q.add(m); }
  let core; const heart = new T.Group(); bud.add(heart);
  { core = new T.Mesh(new T.SphereGeometry(1, 20, 12), new T.MeshStandardMaterial({ color: lin('#2a2227'), roughness: 1 })); core.scale.set(0.34, 0.36, 0.34); core.position.y = 0.33; bud.add(core);
    // the little heart-shaped tip in the notch: two rounded lobes of the same stone, closing the bud
    const [map, bump] = stoneTex('back'); for (const [x, y, z, w, h, t] of [[-0.035, 0.78, 0.05, 0.14, 0.24, 0.16], [0.09, 0.78, 0.03, 0.15, 0.26, -0.12]]) { const m = new T.Mesh(new T.SphereGeometry(1, 22, 14), new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.012, roughness: 0.86, metalness: 0 })); m.material.envMapIntensity = 0.45; m.scale.set(w, h, 0.2); m.position.set(x, y, z); m.rotation.z = t; heart.add(m); } }
  // its foot, seen as it tips; and the light inside it, seen only while it opens
  { const m = new T.Mesh(new T.SphereGeometry(1, 20, 8), new T.MeshStandardMaterial({ color: lin(o.stoneDark), roughness: 1 })); m.scale.set(0.31, 0.05, 0.31); m.position.y = 0.045; bud.add(m); }
  const litG = new T.LatheGeometry([[0, 0], [0.7, 0.12], [1, 0.36], [0.8, 0.68], [0.3, 0.92], [0, 1]].map(q => new T.Vector2(q[0], q[1])), 14); { const q = litG.attributes.position, a = lin('#ff5ea8'), z = lin('#ffd9ea'), c = new T.Color(), col = []; for (let i = 0; i < q.count; i++) { c.copy(a).lerp(z, sm(0.3, 1, q.getY(i))); col.push(c.r, c.g, c.b); } litG.setAttribute('color', new T.Float32BufferAttribute(col, 3)); }
  const lit = new T.Mesh(litG, new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); bud.add(lit);
  // THE GRASS (the owner, 2026-12-25: "all the pink stuff on this creature, I want it to be grass"; then of fine hair-thin grass: "The grass looks transparent. It should be like thick. And
  // should have 3 thick grass on top, and then like a few patches of thick grass below, and it should have that border, that black outline"): the sketch's blades, each a solid, fleshy
  // blade with a fold down its middle, bending over a little; matt, no glow; deeper at the root, paler at the tip; the 3D view draws its black line round each. A clump is one mesh.
  const grassM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }); grassM.envMapIntensity = 0.2;
  const c0 = lin('#b8447c'), c1 = lin('#ef7fb0'), c2 = lin('#ffb3d0');
  const clump = (par, x, y, z) => { const h = new T.Group(); h.position.set(x, y, z); par.add(h); return { h, pos: [], col: [], idx: [] }; };
  const grown = C => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(C.pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(C.col, 3)); geo.setIndex(C.idx); geo.computeVertexNormals(); C.h.add(new T.Mesh(geo, grassM)); return C.h; };
  // one blade in a clump: its foot (x, z), its length and half-width, the way it leans (az, degrees, 0 to the front), how far from upright at its foot, how much further it has bent by its tip,
  // tw: how far it is turned about its own line. Cut across it is a flat diamond, its front a little hollow (the fold)
  const CUT = [[-1, 0], [-0.5, 0.3], [0, 0.42], [0.5, 0.3], [1, 0], [0.45, -0.1], [0, -0.03], [-0.45, -0.1]], WIDE = u => lut([[0, 0.62], [0.3, 1], [0.6, 0.82], [0.85, 0.4], [1, 0.015]], u);
  function blade(C, x, z, len, w, az, lean, bend, tw) { const n = 12, m = CUT.length, A = az * D, sa = Math.sin(A), ca = Math.cos(A), tone = 0.94 + 0.12 * rnd(), c = new T.Color(), at = C.pos.length / 3, ct = Math.cos(tw || 0), st = Math.sin(tw || 0); let r = 0, y = 0;
    for (let i = 0; i <= n; i++) { const u = i / n, t = lean + bend * Math.pow(u, 1.4); if (i) { const t1 = lean + bend * Math.pow((i - 0.5) / n, 1.4); r += Math.sin(t1) * len / n; y += Math.cos(t1) * len / n; } const hw = w * WIDE(u); c.copy(c0).lerp(c1, sm(0, 0.4, u)).lerp(c2, 0.75 * sm(0.45, 1, u)).multiplyScalar(tone);
      for (const q of CUT) { const s = (q[0] * ct - q[1] * st) * hw, d = (q[0] * st + q[1] * ct) * hw, F = r - d * Math.cos(t), Y = y + d * Math.sin(t); C.pos.push(x + s * ca + F * sa, Y, z - s * sa + F * ca); C.col.push(c.r, c.g, c.b); }
      if (i) for (let j = 0; j < m; j++) { const a = at + (i - 1) * m + j, b = at + (i - 1) * m + (j + 1) % m; C.idx.push(a, a + m, b, b, a + m, b + m); } } }
  // on its head, out of the notch, the sketch's three: the tall one in the middle, the shorter one leaning left, the upright one on the right; each sways by itself
  const blades = []; seed = 31;
  for (const [x, y, z, len, w, az, lean, bend, tw] of [[-0.07, 0.8, 0.07, 0.86, 0.07, -90, 0.1, 0.3, 0.9], [-0.13, 0.82, 0.12, 0.6, 0.062, -84, 0.38, 0.45, 0.8], [0.03, 0.76, 0.1, 0.62, 0.064, 80, -0.03, 0.2, -0.9]]) { const C = clump(bud, x, y, z); blade(C, 0, 0, len, w, az, lean, bend, tw); blades.push({ m: grown(C), ph: blades.length * 1.3, y }); }
  // round its base, a few patches: the sketch's short jagged clump at the foot of the seam with its one tall blade, its three long blades leaning out at the right, and three patches on round;
  // [the angle it stands at, how far out, length, half-width, how far it is turned from straight out, lean, bend]
  const ROOTS = [[[-12, 0.42, 0.24, 0.042, -30, 0.2, 0.3], [-3, 0.45, 0.31, 0.046, -18, 0.12, 0.25], [6, 0.44, 0.22, 0.042, 12, 0.3, 0.3], [15, 0.45, 0.52, 0.056, 55, 0.12, 0.3], [23, 0.45, 0.28, 0.046, 5, 0.2, 0.3], [32, 0.43, 0.33, 0.046, 25, 0.22, 0.35], [40, 0.42, 0.21, 0.04, 40, 0.35, 0.3]],
    [[70, 0.41, 0.62, 0.056, 4, 0.36, 0.3], [82, 0.42, 0.52, 0.056, 0, 0.62, 0.35], [95, 0.41, 0.46, 0.054, -4, 0.92, 0.3], [62, 0.42, 0.24, 0.042, 10, 0.25, 0.3]],
    [[138, 0.4, 0.28, 0.046, -20, 0.3, 0.4], [148, 0.41, 0.44, 0.052, 0, 0.28, 0.4], [159, 0.4, 0.27, 0.044, 20, 0.4, 0.4]],
    [[212, 0.4, 0.27, 0.046, -20, 0.35, 0.4], [223, 0.41, 0.4, 0.052, 0, 0.3, 0.4], [234, 0.4, 0.25, 0.044, 20, 0.35, 0.4]],
    [[279, 0.51, 0.3, 0.046, -20, 0.42, 0.3], [289, 0.52, 0.46, 0.054, 0, 0.45, 0.25], [300, 0.5, 0.34, 0.048, 18, 0.4, 0.3], [311, 0.47, 0.24, 0.042, 30, 0.35, 0.3]]]; seed = 77;
  const TUFTS = ROOTS.map(P => { const C = clump(rock, 0, 0, 0); for (const [d, r, len, w, turn, lean, bend] of P) blade(C, Math.sin(d * D) * r, Math.cos(d * D) * r, len, w, d + turn, lean, bend, 0.5 * (rnd() - 0.5)); return grown(C); });
  // THE FLOWERS on the stone: five or six rounded petals round a small heart, each cupped a little; [petal, angle, height, size, petals, turn]
  const flM = new T.MeshStandardMaterial({ color: lin(o.flower), roughness: 0.6, side: T.DoubleSide, emissive: lin(o.flower), emissiveIntensity: 0.1 }), hM = new T.MeshStandardMaterial({ color: lin(o.heart), roughness: 0.5, emissive: lin(o.heart), emissiveIntensity: 0.25 });
  for (const [k, deg, y, s, n, tw] of [['left', -15, 0.37, 0.1, 6, 0.3], ['right', 23, 0.53, 0.1, 5, 0.1], ['right', 82, 0.6, 0.09, 5, 0.7]]) { const p = PET[k], tp = lut(p.top, deg), c = P3(p, deg * D, y / tp), e = 0.02, l = P3(p, deg * D + e, y / tp), u = P3(p, deg * D, y / tp + e);
    const C = new T.Vector3(c[0], c[1], c[2]), nn = new T.Vector3(l[0], l[1], l[2]).sub(C).cross(new T.Vector3(u[0], u[1], u[2]).sub(C)).normalize(); if (nn.x * c[0] + nn.z * c[2] < 0) nn.negate();
    const f = new T.Group(); f.position.copy(C).addScaledVector(nn, 0.006); f.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), nn);
    for (let i = 0; i < n; i++) { const pg = new T.SphereGeometry(1, 12, 8), q = pg.attributes.position; for (let j = 0; j < q.count; j++) { const X = (q.getX(j) + 1) / 2, Y = q.getY(j) * (0.35 + 0.75 * X) * 0.42, Z = q.getZ(j) * 0.09; q.setXYZ(j, X * s, Y * s, Z * s + s * (0.1 + 0.42 * X * X) - s * 0.25 * Y * Y); }
      pg.computeVertexNormals(); const m = new T.Mesh(pg, flM); m.rotation.z = tw + i / n * TAU + 0.12 * (rnd() - 0.5); m.scale.setScalar(0.9 + 0.2 * rnd()); f.add(m); }
    const h = new T.Mesh(new T.SphereGeometry(s * 0.2, 12, 8), hM); h.scale.z = 0.7; h.position.z = s * 0.14; f.add(h); HINGE[k].q.add(f); }
  // ITS MOTION. The idle loop (t; ph = 1.6 t runs once round it) is its WALK: it rocks and shuffles (the owner's pick), tipping onto one side and swinging the other round, as a big pot is
  // walked over a floor; at t = 0 it stands upright (js/evolution.js EVO_STILL: standing it holds still). act: its everyday hit, a BODY SLAM (the owner's pick): it rocks back on its heel,
  // then drops its whole weight forward (_prog31: 0.3 back, 0.42 to 0.55 down, home by 1). P: { dig } 0 to 1, it presses down into the floor and the grass round it stands on end (TAPROOT);
  // { open } 0 to 1, its petals crack open a little and pink light shows in the gaps (REEF PILLAR: the only time it opens). S.ts: the view's own clock in seconds (view3d/attacks_bloom.js), for the grass's
  // slow sway; without it (the baked sheets) the grass sways with the loop. (lt, la, lp: the pose last asked for)
  function update(t, act, P) { S.lt = t; S.la = act; S.lp = P; const pr = _prog31(t, act), walk = act > 0 || P ? 0 : 1, ph = 1.6 * t, dig = P && P.dig || 0, open = P && P.open || 0;
    const r = 0.13 * Math.sin(ph) * walk, back = _ccS(0, 0.3, pr) * (1 - _ccS(0.32, 0.46, pr)), slam = _ccS(0.32, 0.46, pr) * (1 - _ccS(0.6, 1, pr)), k = 0.55 * slam - 0.24 * back;
    rock.rotation.set(0, 0.09 * (1 - Math.cos(ph)) * walk, r, 'YXZ'); rock.position.set(0, 0.3 * Math.abs(Math.sin(r)), 0);   // (it tips over its foot's edge, never into the floor)
    const e = k > 0 ? 0.27 : -0.22; bud.rotation.x = k; bud.position.set(0, e * Math.sin(k) - 0.1 * dig, e * (1 - Math.cos(k)) + 0.14 * slam - 0.05 * back);   // (back over its heel, forward over its front edge)
    bud.scale.set(1 + 0.05 * dig, 1 - 0.07 * dig, 1 + 0.05 * dig);
    for (const q of Object.keys(HINGE)) HINGE[q].h.quaternion.setFromAxisAngle(HINGE[q].ax, (q === 'back' ? 0.13 : 0.2) * open);
    lit.scale.set(0.001 + 0.36 * open, 0.001 + 0.3 * open, 0.001 + 0.36 * open); lit.position.y = 0.05; const shut = 1 - 0.35 * Math.min(1, 3 * open); core.scale.set(0.3 * shut, 0.36 * shut, 0.3 * shut); heart.scale.setScalar(1 - 0.35 * open);   // (it opens only a crack; the owner: "He doesn't open it up that much": "no circular or ball-like body": the light lies low inside, a pool of it between the petals, no ball; the view's glow does the rest)
    const live = S.ts !== undefined, w = live ? 1.5 * S.ts : ph, w2 = live ? 1.05 * S.ts : ph;
    for (const q of blades) { q.m.rotation.x = 0.06 * Math.sin(w + q.ph) - 0.45 * k; q.m.position.y = q.y; q.m.rotation.z = 0.045 * Math.sin(w2 + q.ph * 1.7) - 0.7 * r; }
    TUFTS.forEach((q, i) => { q.rotation.x = 0.025 * Math.sin(w + i * 1.9); q.rotation.z = 0.025 * Math.sin(w2 + i * 2.7); q.scale.set(1 + 0.12 * dig, 1 + 0.45 * dig, 1 + 0.12 * dig); }); }
  const S = { g, core: 0.5 * o.S, ts: undefined, update }; update(0.5, 0); return S;
}
fx(955, "STONEPETAL as a stone tulip (the owner's sketch, 2026-12-25; a dark, plain, thick stone shell, pink grass): the game's look of BLOOM's Technician, in place of No. 923.", () => _stoneTulip({ S: 1.95 }));
