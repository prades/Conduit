// STONEPETAL redrawn as a stone tulip: a DRAFT (docs/STONEPETAL-TULIP.md). PICTURES ONLY, not in the game.
// The owner, 2026-12-25, with a pen sketch (owner-sketch-2026-12-25.jpg): "This it the new design for the stone pedal, it's a stone tulip with pink grass hairs on the
// head and around the base". From the sketch: a squat closed bud of two big stone petals meeting at a wavy seam in front, the left one broader with a chipped, notched
// outer edge, the right one smoother and rising to a point, the tip of a third showing in the notch; three long blades of grass out of the notch, the middle one tall;
// three small flowers on the stone; short creases on the petals; short blades across the front of the base, one taller, and three long ones leaning out at the right.
// The stone's colour, the flowers' colour, the back, the sizes and the motion are the agent's proposals.
// stoneTulip(T, o): T three.js; modelled with its front at +z, turned so its front is +X, as the game's 3D view has it. ph and act as the forms' own update.
function stoneTulip(T, o) {
  o = Object.assign({ stone: '#928d94', stoneDark: '#5d5a5b', flower: '#ffd9ea', heart: '#ff5fa8', S: 1 }, o || {});
  const PI = Math.PI, TAU = 2 * PI, lin = c => new T.Color(c).convertSRGBToLinear();
  let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, D = PI / 180;
  const lut = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i], u = (x - a) / (b - a); return p + (q - p) * u * u * (3 - 2 * u); } return pts[pts.length - 1][1]; };
  // the bud's outline: its radius at each height (the bud is 1 tall at the right petal's point)
  const R = y => lut([[0, 0.27], [0.12, 0.4], [0.4, 0.49], [0.62, 0.465], [0.8, 0.385], [1.0, 0.215]], y);
  // the left petal's broken outline, read off the sketch (its radius at each height, on its outer side)
  const RL = y => lut([[0, 0.27], [0.05, 0.31], [0.2, 0.43], [0.27, 0.495], [0.36, 0.455], [0.46, 0.53], [0.55, 0.43], [0.62, 0.385], [0.7, 0.405], [0.8, 0.44], [0.86, 0.405], [1.0, 0.33]], y);
  // the stone broken into chips: cells, each a flat face at its own depth and tilt
  const chips = Array.from({ length: 46 }, () => { const a = -(20 + 150 * rnd()) * D, y = rnd(); return { x: Math.sin(a) * 0.48, y, z: Math.cos(a) * 0.48, h: rnd(), tx: rnd() - 0.5, ty: rnd() - 0.5, tz: rnd() - 0.5 }; });
  const chip = (x, y, z) => { let d1 = 9, b = null; for (const c of chips) { const d = (x - c.x) ** 2 + 0.8 * (y - c.y) ** 2 + (z - c.z) ** 2; if (d < d1) { d1 = d; b = c; } } return (b.h - 0.55) * 0.045 + 0.5 * (b.tx * (x - b.x) + b.ty * (y - b.y) + b.tz * (z - b.z)); };
  const wob = (x, y, z) => 0.012 * Math.sin(5 * x + 3 * y + 1) * Math.sin(4 * z + 4.4 * y) + 0.006 * Math.sin(13 * x - 9 * y) * Math.sin(11 * z + 5 * y);
  const SEAM = y => lut([[0, 13], [0.14, 11], [0.24, 5], [0.45, 4], [0.62, 3], [0.8, 2]], y) * D;   // the wavy line where the two meet, in front
  // each petal: the angle of its two edges (0 in front, + to the right), its top edge's height at each angle, how far out it lies, and its crags
  const PET = {
    left: { a0: () => -158 * D, a1: y => SEAM(y) + 0.02, top: [[-158, 0.62], [-125, 0.84], [-85, 0.93], [-50, 0.94], [-22, 0.86], [4, 0.75], [14, 0.73]], out: 0.02, crag: a => 0.3 + 0.7 * sm(-28 * D, -58 * D, a) * sm(-158 * D, -128 * D, a), side: a => sm(-25 * D, -75 * D, a) * sm(-158 * D, -120 * D, a), lean: 0 },
    right: { a0: y => SEAM(y) - 0.16, a1: () => 160 * D, top: [[-10, 0.72], [3, 0.77], [25, 1.05], [40, 1.0], [70, 0.91], [105, 0.8], [135, 0.68], [160, 0.58]], out: 0, crag: () => 0.28, lean: 0 },
    back: { a0: () => 112 * D, a1: () => 248 * D, top: [[112, 0.6], [145, 0.84], [166, 0.94], [176, 0.915], [188, 0.95], [212, 0.85], [248, 0.6]], out: -0.035, crag: () => 0.3, lean: 0.26 },
  };
  function stoneTex(kind) { const N = 512, c = document.createElement('canvas'), h = document.createElement('canvas'); c.width = c.height = h.width = h.height = N; const g = c.getContext('2d'), q = h.getContext('2d'); seed = kind.length * 977;
    g.fillStyle = o.stone; g.fillRect(0, 0, N, N); q.fillStyle = '#808080'; q.fillRect(0, 0, N, N);
    const blot = (n, r0, r1, cols, al) => { for (let i = 0; i < n; i++) { const x = rnd() * N, y = rnd() * N, r = r0 + rnd() * (r1 - r0), gr = g.createRadialGradient(x, y, 0, x, y, r), k = cols[Math.floor(rnd() * cols.length)]; gr.addColorStop(0, k + al + ')'); gr.addColorStop(1, k + '0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };
    blot(90, 30, 95, ['rgba(255,250,246,', 'rgba(24,18,26,', 'rgba(24,18,26,', 'rgba(170,120,140,'], 0.24); blot(420, 4, 18, ['rgba(255,255,255,', 'rgba(20,16,22,'], 0.2);
    for (let i = 0; i < 5200; i++) { const x = rnd() * N, y = rnd() * N, d = rnd() < 0.5; g.fillStyle = d ? 'rgba(25,20,26,0.28)' : 'rgba(255,252,248,0.24)'; g.fillRect(x, y, 1 + rnd() * 1.6, 1 + rnd() * 1.6); q.fillStyle = d ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.2)'; q.fillRect(x, y, 2, 2); }
    // faint ribs running up the petal, as a tulip's
    for (let i = 0; i < 11; i++) { const x0 = (i + rnd()) / 22 * N; for (const [k, s] of [[g, 'rgba(35,28,34,0.16)'], [q, 'rgba(0,0,0,0.2)']]) { k.strokeStyle = s; k.lineWidth = 2; k.beginPath(); k.moveTo(N / 2 + (x0 - N / 2) * 0.75, N); k.quadraticCurveTo(x0 + (x0 - N / 2) * 0.12, N * 0.5, N / 2 + (x0 - N / 2) * 0.85, 0); k.stroke(); } }
    // the sketch's creases: (across, up) of the petal, 0 to 1
    const cr = { left: [[[0.665, 0.8], [0.64, 0.7], [0.66, 0.57]], [[0.63, 0.4], [0.65, 0.31], [0.71, 0.22], [0.735, 0.25]]], right: [[[0.245, 0.74], [0.285, 0.66], [0.27, 0.5]], [[0.3, 0.38], [0.335, 0.3], [0.31, 0.17]]], back: [] }[kind];
    for (const L of cr) for (const [k, s, w, b] of [[g, 'rgba(30,22,28,0.4)', 5, 9], [q, 'rgba(0,0,0,0.45)', 8, 12]]) { k.save(); k.strokeStyle = s; k.lineWidth = w; k.lineCap = 'round'; k.lineJoin = 'round'; k.shadowColor = s; k.shadowBlur = b; k.beginPath(); L.forEach((p, i) => { const X = p[0] * N, Y = (1 - p[1]) * N; if (!i) k.moveTo(X, Y); else if (i === L.length - 1) k.lineTo(X, Y); else { const n = L[i + 1]; k.quadraticCurveTo(X, Y, (p[0] + n[0]) / 2 * N, (1 - (p[1] + n[1]) / 2) * N); } }); k.stroke(); k.restore(); }
    const mk = x => { const t = new T.CanvasTexture(x); t.anisotropy = 4; return t; }, a = mk(c); a.encoding = T.sRGBEncoding; return [a, mk(h)]; }
  const P3 = (p, a, v) => { const y0 = v * lut(p.top, a / D), ss = p.side ? p.side(a) : 0, yw = y0 + 0.05 * Math.sin(a * 4.3 + 2) * sm(0.05, 0.3, y0) * sm(1, 0.8, y0), r0 = (ss ? R(y0) * (1 - ss) + RL(yw) * ss : R(y0)) + p.out, x = Math.sin(a) * r0, z = Math.cos(a) * r0, k = p.crag(a) * sm(0.02, 0.12, v), r = r0 + k * chip(x, y0, z) + wob(x, y0, z); return [Math.sin(a) * r, y0 * (1 + 0.0 * k), Math.cos(a) * r + p.lean * sm(0.5, 1, y0), a]; };
  const g = new T.Group(), b = new T.Group(), bud = new T.Group(); g.add(b); b.add(bud); b.rotation.y = PI / 2; b.scale.setScalar(o.S);
  const TH = 0.075;
  for (const kind of ['left', 'right', 'back']) { const p = PET[kind], NU = kind === 'back' ? 34 : 76, NV = 50, pos = [], uv = [], idx = [], col = [];
    const add = (x, y, z, u, v, c) => { pos.push(x, y, z); uv.push(u, v); col.push(c, c, c); };
    // the outside, its rim rounded over, and the inside: one sheet folded over the edges
    const VS = []; for (let j = 0; j <= NV; j++) VS.push([j / NV, 0]); VS.push([1, 0.3], [1, 0.7], [1, 1]); for (let j = 1; j <= 8; j++) VS.push([1 - j / 8 * 0.6, 1]);
    const US = [[0, 1], [0, 0.5]]; for (let i = 0; i <= NU; i++) US.push([i / NU, 0]); US.push([1, 0.5], [1, 1]);
    for (const [v, iv] of VS) for (const [u, iu] of US) { const yy = v * 0.8, a = p.a0(yy) + (p.a1(yy) - p.a0(yy)) * u, [x, y, z] = P3(p, a, v), inn = Math.max(iv, iu), e = Math.min(u, 1 - u) * NU, rim = Math.max(sm(3.2, 0, e), sm(0.94, 1, v)) * 0.4 + (inn > 0 ? 0.6 * inn : 0), hump = iv > 0 && iv < 1 ? 0.012 : 0;
      const s = 1 - (TH * inn + 0.018 * sm(3, 0, e) * (inn ? 0 : 1)) / Math.max(0.12, Math.hypot(x, z)); add(x * s, y + hump, z * s, u, v, inn >= 1 ? 0.35 : (0.62 + 0.38 * sm(0, 0.16, y)) * (1 - 0.12 * rim)); }
    const W = US.length; for (let j = 0; j < VS.length - 1; j++) for (let i = 0; i < W - 1; i++) { const q = j * W + i; idx.push(q, q + 1, q + W, q + 1, q + W + 1, q + W); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const [map, bump] = stoneTex(kind), m = new T.Mesh(geo, new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.016, vertexColors: true, roughness: 0.86, metalness: 0, side: T.DoubleSide })); m.material.envMapIntensity = 0.45; m.castShadow = m.receiveShadow = true; bud.add(m); }
  { const core = new T.Mesh(new T.SphereGeometry(1, 20, 12), new T.MeshStandardMaterial({ color: lin('#2a2227'), roughness: 1 })); core.scale.set(0.34, 0.36, 0.34); core.position.y = 0.33; bud.add(core);
    // the little heart-shaped tip in the notch: two rounded lobes of the same stone, closing the bud
    const [map, bump] = stoneTex('back'); for (const [x, y, z, w, h, t] of [[-0.035, 0.66, 0.06, 0.15, 0.225, 0.16], [0.1, 0.66, 0.03, 0.16, 0.25, -0.12]]) { const m = new T.Mesh(new T.SphereGeometry(1, 22, 14), new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.012, roughness: 0.86, metalness: 0 })); m.material.envMapIntensity = 0.45; m.scale.set(w, h, 0.2); m.position.set(x, y, z); m.rotation.z = t; m.castShadow = m.receiveShadow = true; bud.add(m); } }
  // THE GRASS: one blade a folded strip, widest a third of the way up, curving over; deep pink at its root, pale at its tip
  const grassM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: T.DoubleSide, emissive: lin('#ff4f9e'), emissiveIntensity: 0.16 }); grassM.envMapIntensity = 0.4;
  const c0 = lin('#b3246c'), c1 = lin('#ff6fb1'), c2 = lin('#ffc4de'), blades = [];
  function blade(par, x, y, z, len, w, az, lean, curl, ph, tw) { tw = tw || 0; const ct = Math.cos(tw), st = Math.sin(tw), n = 12, pos = [], col = [], idx = [], c = new T.Color(); let px = 0, py = 0; const pts = [[0, 0]];   // (az: the way it leans, 0 toward the front; lean from upright at its root; curl more by its tip)
    for (let i = 1; i <= n; i++) { const t = lean + curl * (i - 0.5) / n; px += Math.sin(t) * len / n; py += Math.cos(t) * len / n; pts.push([px, py]); }
    for (let i = 0; i <= n; i++) { const u = i / n, hw = w * (0.45 + 0.55 * sm(0, 0.35, u)) * Math.pow(1 - u, 0.62) + 0.0008, f = hw * 0.55; c.copy(c0).lerp(c1, sm(0, 0.5, u)).lerp(c2, sm(0.5, 1, u));
      const t = lean + curl * u, nx = Math.cos(t), ny = -Math.sin(t); for (const [s, k, sh] of [[-1, 0, 1], [0, -1, 0.72], [1, 0, 1]]) { const A = s * hw * ct - k * f * st, B = s * hw * st + k * f * ct; pos.push(A, pts[i][1] + ny * B, pts[i][0] + nx * B); col.push(c.r * sh, c.g * sh, c.b * sh); } }
    for (let i = 0; i < n; i++) for (const k of [0, 1]) { const q = i * 3 + k; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const h = new T.Group(), m = new T.Mesh(geo, grassM); m.castShadow = true; h.position.set(x, y, z); h.rotation.y = az; h.add(m); par.add(h); blades.push({ m, ph, k: len }); }
  // on its head, out of the notch: the tall one, the short one leaning left, the upright one
  blade(bud, -0.09, 0.62, 0.13, 1.0, 0.062, -98 * D, 0.42, -0.46, 0, 1.15); blade(bud, -0.13, 0.62, 0.17, 0.62, 0.052, -85 * D, 0.62, -0.1, 1.3, 1.1); blade(bud, -0.02, 0.6, 0.14, 0.62, 0.05, -80 * D, 0.1, -0.1, 2.4, 1.2);
  // round its base: the short jagged tuft across the front with one taller blade; three long ones leaning out at the right; lower tufts on round the back
  seed = 77; const at = (deg, r) => [Math.sin(deg * D) * r, Math.cos(deg * D) * r];
  const tuft = (deg, r, len, w, az, lean, curl, tw) => { const [x, z] = at(deg, r); blade(b, x, -0.01, z, len, w, az * D, lean, curl, rnd() * 6, tw); };
  for (let i = 0; i < 19; i++) { const d = -14 + i * 4.2 + 3 * (rnd() - 0.5); tuft(d, 0.37 + 0.05 * rnd(), 0.17 + 0.13 * rnd(), 0.028 + 0.008 * rnd(), d + 150 * (rnd() - 0.5), 0.1 + 0.25 * rnd(), 0.25 * rnd()); }
  tuft(17, 0.42, 0.46, 0.05, 75, 0.2, 0.14, -1.1);
  tuft(76, 0.39, 0.62, 0.046, 84, 0.3, 0.3, -1.0); tuft(84, 0.41, 0.54, 0.05, 88, 0.62, 0.35, -1.0); tuft(70, 0.42, 0.5, 0.055, 74, 1.0, 0.25, -0.9);
  for (let i = 0; i < 26; i++) { const d = 92 + i * 8.6 + 5 * (rnd() - 0.5), big = i % 5 === 2; tuft(d, 0.33 + 0.06 * rnd(), big ? 0.34 + 0.1 * rnd() : 0.14 + 0.12 * rnd(), big ? 0.04 : 0.028 + 0.007 * rnd(), d + 90 * (rnd() - 0.5), big ? 0.4 : 0.15 + 0.35 * rnd(), 0.3 * rnd()); }
  // THE FLOWERS on the stone: five or six rounded petals round a small heart, each cupped a little; [petal, angle, height, size, petals, turn]
  const flM = new T.MeshStandardMaterial({ color: lin(o.flower), roughness: 0.6, side: T.DoubleSide, emissive: lin(o.flower), emissiveIntensity: 0.1 }), hM = new T.MeshStandardMaterial({ color: lin(o.heart), roughness: 0.5, emissive: lin(o.heart), emissiveIntensity: 0.25 });
  for (const [k, deg, y, s, n, tw] of [['left', -15, 0.37, 0.1, 6, 0.3], ['right', 23, 0.53, 0.1, 5, 0.1], ['right', 82, 0.6, 0.09, 5, 0.7]]) { const p = PET[k], tp = lut(p.top, deg), c = P3(p, deg * D, y / tp), e = 0.02, l = P3(p, deg * D + e, y / tp), u = P3(p, deg * D, y / tp + e);
    const C = new T.Vector3(c[0], c[1], c[2]), nn = new T.Vector3(l[0], l[1], l[2]).sub(C).cross(new T.Vector3(u[0], u[1], u[2]).sub(C)).normalize(); if (nn.x * c[0] + nn.z * c[2] < 0) nn.negate();
    const f = new T.Group(); f.position.copy(C).addScaledVector(nn, 0.006); f.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), nn);
    for (let i = 0; i < n; i++) { const pg = new T.SphereGeometry(1, 12, 8), q = pg.attributes.position; for (let j = 0; j < q.count; j++) { const X = (q.getX(j) + 1) / 2, Y = q.getY(j) * (0.35 + 0.75 * X) * 0.42, Z = q.getZ(j) * 0.09; q.setXYZ(j, X * s, Y * s, Z * s + s * (0.1 + 0.42 * X * X) - s * 0.25 * Y * Y); }
      pg.computeVertexNormals(); const m = new T.Mesh(pg, flM); m.rotation.z = tw + i / n * TAU + 0.12 * (rnd() - 0.5); m.scale.setScalar(0.9 + 0.2 * rnd()); f.add(m); }
    const h = new T.Mesh(new T.SphereGeometry(s * 0.2, 12, 8), hM); h.scale.z = 0.7; h.position.z = s * 0.14; f.add(h); bud.add(f); }
  // at rest it breathes and its grass sways; act 0 to 1: it rocks back, then drops its weight forward (a stand-in: how it moves and hits is the owner's to say)
  function update(t, act) { const ac = cl(act || 0, 0, 1), k = ac ? -0.16 * sm(0, 0.35, ac) + 0.52 * sm(0.35, 0.75, ac) : 0; bud.rotation.x = k + 0.012 * Math.sin(1.3 * t); bud.position.z = 0.16 * k; bud.position.y = 0.05 * Math.max(0, k); const s = 1 + 0.008 * Math.sin(1.7 * t); bud.scale.set(1 / s, s, 1 / s);
    for (const q of blades) { q.m.rotation.x = 0.07 * Math.sin(1.5 * t + q.ph) - 0.5 * k * (q.k > 0.6 ? 1 : 0.2); q.m.rotation.z = 0.035 * Math.sin(1.1 * t + q.ph * 1.7); } }
  update(0.5, 0); return { g, core: 0.5 * o.S, update };
}
// in the game's 3D view (render.js): the draft as a form of its own number, not the game's
if (typeof VIEW3D_JOBS !== 'undefined') { const S = 1.95;
  f2(9914, 'STONEPETAL as a stone tulip, draft 1 (pictures only)', () => stoneTulip(T, { S }));
  f2(9915, 'STONEPETAL as a stone tulip, draft 1 in its old near-black stone (pictures only)', () => stoneTulip(T, { S, stone: '#35313a' }));
  for (const [id, form] of [['tulip', 9914], ['tulipDark', 9915]]) VIEW3D_JOBS[id] = { id, form, color: '#ff7ab8', idleAct: 0, action: [0, 1.0], glowNormal: true }; }
