// ── THE ROCK LINE · Nos. 959-961 (the owner, 2026-12-26: "Yes, put all three in the test chamber"; docs/ROCK-LINE.md §7) ─────────────────────────────────────────────────────────────────
// The three ROCK forms' approved models, moved into the game's forms from their design file (design/evolutions/rock/rock-drafts.js, where the drafts, their rounds and the pictures' tool stay as
// history), each the shape the owner approved, in blue-grey slate:
//   959  GRINDSTONE, the ROCK BRAWLER (round 4: "GRINDSTONE: that's him"): a cave opening full of turning teeth, set a little into broken ground, one chiselled boulder for a back. Its action: it gapes.
//   960  CAPSTONE, the ROCK MAGE (round 3: "CAPSTONE: legs A"): an upside-down pyramid on three trunk legs, runes on its top, an amber crystal in its face; at rest it "tilts side to side". Its
//        action: it leans back and its crystal flares (its beam is the view's: view3d/attacks_rock.js; `gem` is where it leaves from).
//   961  AMBERLASH, the ROCK TECHNICIAN (round 2: "AMBERLASH: shape is right"): a cracked boulder, a forked tongue of solid amber lightning, "always out". Its action: the tongue whips. (`hide`, 0 to 1:
//        the tongue slipped in, "just a rock": for its ability, not built yet.)
// FOR THE GAME (not in the drafts): what moves is fused, a mesh for each kind (GRINDSTONE's thirty teeth one draw, not thirty; the tongue's three strands one a layer), and the resting motion runs on the
// view's clock, `ts` in seconds, as the GROUND line's does (forms44.js, THE CLOCKS); without it (the baked 2D sheets) it is the one loop, closed. A model's front is +z. Sizes, shades and timing are the
// agent's, PROVISIONAL.
const ROCK_FORMS = (function () {
  const lin = c => new T.Color(c).convertSRGBToLinear(), V3 = (x, y, z) => new T.Vector3(x, y, z), D = Math.PI / 180, TA = 2 * Math.PI;
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  // the line's stone, the owner's pick of round 2 ("B: blue-grey slate"): the stone, where light falls on it, where it is in shade, the cracks, CAPSTONE's legs, GRINDSTONE's teeth, its throat's lip
  const [BROWN, PALE, DEEP, CRACK, LEG, TOOTH, LIPC] = ['#66727f', '#97a6b3', '#3a434e', '#161b22', '#4b4a58', '#e6e2d4', '#33303c'];
  const std = (o) => { const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.9, metalness: 0 }, o)); m.envMapIntensity = 0.4; return m; };
  const stoneM = () => std({ vertexColors: true, flatShading: true });
  // a mesh of loose triangles, each its own shade of the stone: lighter where it faces up, a little different face by face
  function chunk(tris, tone) { const pos = [], col = [], a = lin(BROWN), hi = lin(PALE), lo = lin(DEEP), c = new T.Color(), n = V3(), e = V3();
    for (const [p, q, r, k] of tris) { n.copy(q).sub(p).cross(e.copy(r).sub(p)).normalize(); c.copy(a); if (n.y > 0) c.lerp(hi, 0.55 * n.y); else c.lerp(lo, -0.55 * n.y); c.multiplyScalar((k === undefined ? 1 : k) * (tone || 1)); for (const v of [p, q, r]) { pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }
  // a stone cut by flat planes (n the way each faces, h how far out from the middle c): its faces as polygons
  function cut(planes, c) { const out = [];
    planes.forEach((P, i) => { const u = V3(Math.abs(P.n.y) > 0.9 ? 1 : 0, Math.abs(P.n.y) > 0.9 ? 0 : 1, 0).cross(P.n).normalize(), v = P.n.clone().cross(u), o = P.n.clone().multiplyScalar(P.h); let poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => o.clone().addScaledVector(u, q[0] * 6).addScaledVector(v, q[1] * 6));
      planes.forEach((Q, j) => { if (i === j || !poly.length) return; const nx = []; poly.forEach((a, k) => { const b = poly[(k + 1) % poly.length], da = a.dot(Q.n) - Q.h, db = b.dot(Q.n) - Q.h; if (da <= 0) nx.push(a); if (da * db < 0) nx.push(a.clone().lerp(b, da / (da - db))); }); poly = nx; });
      if (poly.length > 2) out.push({ n: P.n, pts: poly.map(p => p.add(c)), id: i, k: P.k }); });
    return out; }
  // those faces as plates: each a slab with a knocked-off edge, a dark crack (gap) between it and the next
  function plates(faces, gap, bevel) { const tris = [];
    for (const f of faces) { const n = f.pts.length, m = V3(); f.pts.forEach(p => m.add(p)); m.multiplyScalar(1 / n);
      const ring = (ins, dep) => f.pts.map(p => { const d = V3().copy(m).sub(p), l = d.length(); return p.clone().addScaledVector(d, Math.min(0.8, ins * 1.35 / l)).addScaledVector(f.n, -dep); });
      const R = [ring(gap, 0.08), ring(gap, bevel * 0.7), ring(gap + bevel, 0)], k = f.k || 0.9 + 0.2 * rnd();
      for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = r ? 1.12 : 0.6; tris.push([R[r][i], R[r][j], R[r + 1][j], k * q], [R[r][i], R[r + 1][j], R[r + 1][i], k * q]); }
      for (let i = 0; i < n; i++) tris.push([R[2][i], R[2][(i + 1) % n], m.clone(), k * (0.97 + 0.05 * rnd())]); }
    return tris; }
  const solid = faces => { const t = []; for (const f of faces) for (let i = 1; i < f.pts.length - 1; i++) t.push([f.pts[0], f.pts[i], f.pts[i + 1]]); return t; };
  // a stone's skin: each triangle cut smaller, then every point pushed in to the nearest of many small flat chips (by where it is, so the faces stay joined)
  function rough(tris, lv, depth, cell, s0, keep) { seed = s0; let box = new T.Box3(); for (const t of tris) for (let i = 0; i < 3; i++) box.expandByPoint(t[i]); const sz = box.getSize(V3()), n = Math.ceil(sz.x * sz.y * sz.z / (cell * cell * cell)) + 20, C = Array.from({ length: n }, () => ({ p: V3(box.min.x + rnd() * sz.x, box.min.y + rnd() * sz.y, box.min.z + rnd() * sz.z), h: rnd(), t: V3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5) }));
    const mid = box.getCenter(V3()), q = V3(), mv = p => { let d = 1e9, b = null; for (const c of C) { const e = c.p.distanceToSquared(p); if (e < d) { d = e; b = c; } } const k = (b.h * 0.6 + 1.6 * b.t.dot(q.copy(p).sub(b.p)) / cell) * depth * (keep ? keep(p) : 1), o = p.clone(); return o.addScaledVector(q.copy(mid).sub(p).normalize(), k); };
    let L = tris; for (let i = 0; i < lv; i++) { const X = []; for (const [a, b, c, k] of L) { const ab = a.clone().lerp(b, 0.5), bc = b.clone().lerp(c, 0.5), ca = c.clone().lerp(a, 0.5); X.push([a, ab, ca, k], [ab, b, bc, k], [ca, bc, c, k], [ab, bc, ca, k]); } L = X; }
    return L.map(([a, b, c, k]) => [mv(a), mv(b), mv(c), (k || 1) * (0.95 + 0.1 * rnd())]); }
  const fan = faces => { const t = []; for (const f of faces) { const m = V3(); f.pts.forEach(p => m.add(p)); m.multiplyScalar(1 / f.pts.length); f.pts.forEach((p, i) => t.push([p, f.pts[(i + 1) % f.pts.length], m.clone(), f.k])); } return t; };
  // round (or flattened) tubes along points, re-laid each frame, all in ONE mesh (one draw): list, each one's steps N; M its sides; lit: its shading wanted too. lay(i, ...) lays one; off(i) leaves it out
  function tubes(list, M, mat, lit) { let n = 0; const at = list.map(N => { const o = n; n += (N + 1) * M; return o; }), pos = new Float32Array(n * 3), idx = [];
    list.forEach((N, q) => { for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = at[q] + i * M + j, b = at[q] + i * M + (j + 1) % M; idx.push(a, b, a + M, b, b + M, a + M); } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.userData.dynamic = true; const t = V3(), s = V3(), n1 = V3(), up = V3();
    m.lay = (q, P, rad, flat, U) => { const N = list[q]; for (let i = 0; i <= N; i++) { t.copy(P[Math.min(N, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize(); s.copy(U || up.set(0, 1, 0)).cross(t).normalize(); n1.copy(t).cross(s); const r = rad(i / N);
        for (let j = 0; j < M; j++) { const a = j / M * TA, k = (at[q] + i * M + j) * 3, x = Math.cos(a) * r, y = Math.sin(a) * r * (flat || 1); pos[k] = P[i].x + s.x * x + n1.x * y; pos[k + 1] = P[i].y + s.y * x + n1.y * y; pos[k + 2] = P[i].z + s.z * x + n1.z * y; } } };
    m.off = q => pos.fill(0, at[q] * 3, (at[q] + (list[q] + 1) * M) * 3);
    m.done = () => { g.attributes.position.needsUpdate = true; if (lit) g.computeVertexNormals(); }; return m; }
  // small solids that each move, all in ONE mesh (one draw): list, each { geo, c (its colour) }; put(i, matrix) places one
  function swarm(list, mat) { const src = list.map(q => (q.geo.index ? q.geo.toNonIndexed() : q.geo).attributes.position), at = []; let n = 0; for (const p of src) { at.push(n); n += p.count; }
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3); list.forEach((q, i) => { for (let j = 0; j < src[i].count; j++) { const k = (at[i] + j) * 3; col[k] = q.c.r; col[k + 1] = q.c.g; col[k + 2] = q.c.b; } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.userData.dynamic = true; const v = V3();
    m.put = (i, M4) => { const p = src[i]; for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j).applyMatrix4(M4); const k = (at[i] + j) * 3; pos[k] = v.x; pos[k + 1] = v.y; pos[k + 2] = v.z; } };
    m.done = () => { g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; return m; }

  // ── GRINDSTONE, the ROCK Brawler: "a cave opening", "rows of teeth", "warm brown stone", "chews its way along", at rest its "teeth keep turning" ──
  // ROUND 3 (the owner, of round 2, where it was pressed low with blunt teeth: "You just smashed him in. I liked him better the way he was the teeth. The red gums are throwing me off I think"): round 1's
  // shape and teeth again, no red in its throat; it stands a little way down in the floor (round 1's "he needs to be more like inside of the ground"), the broken floor pushed up round it.
  // The outline is the sketch's, read off it: the two crags on top, the steps down its left, the lump at its right; the wide mouth low in it.
  function grindstone(o) { o = o || {}; const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(o.S || 1);
    const px = (x, y) => [(x - 420) * 0.00237, Math.max(0, (742 - y) * 0.00237)], OUT = [[300, 745], [200, 745], [110, 728], [62, 668], [138, 606], [125, 542], [200, 490], [200, 437], [265, 398], [310, 428], [400, 421], [495, 418], [540, 382], [615, 367], [712, 405], [680, 490], [722, 535], [775, 575], [755, 610], [778, 650], [760, 700], [690, 745], [600, 745], [490, 745], [400, 745]].map(q => px(q[0], q[1]));
    const C = [0.05, 0.285], RX = 0.6, RY = 0.265, lip = a => { const c = Math.cos(a), s = Math.sin(a); return [C[0] + RX * Math.sign(c) * Math.pow(Math.abs(c), 0.92), C[1] + RY * s]; };
    // round the mouth: each corner of the outline, and one point between each two; the rings from the lip out over the brow and on round the back
    const N = OUT.length * 2, OL = [], AN = []; for (let i = 0; i < N; i++) { const p = OUT[i >> 1], q = OUT[((i >> 1) + 1) % OUT.length], u = i % 2 ? 0.5 : 0; OL.push([mix(p[0], q[0], u), mix(p[1], q[1], u)]); } for (const p of OL) AN.push(Math.atan2((p[1] - C[1]) / RY, (p[0] - C[0]) / RX));
    const Z = [[0, 0.4], [0.16, 0.5], [0.5, 0.47], [0.82, 0.3], [1, 0.1]], RG = []; seed = 41;
    for (const [u, z] of Z) RG.push(OL.map((p, i) => { const l = lip(AN[i]), j = u && u < 1 ? 0.05 : 0; return V3(mix(l[0], p[0], u) + j * (rnd() - 0.5), Math.max(0, mix(l[1], p[1], u) + j * (rnd() - 0.5)), z + (u ? 0.09 : 0.02) * (rnd() - 0.5)); }));
    // ROUND 4, its back (the owner: "I don't like the shape of his back": the outline's crags ran straight back in long folds): the brow stops short, and behind it is one big chiselled boulder,
    // sloping down into the floor, with smaller ones sunk round its foot (below: back)
    for (const [k, z] of [[0.93, -0.1], [0.72, -0.24]]) RG.push(OL.map(p => V3(p[0] * k + 0.05 * (rnd() - 0.5), Math.max(0, p[1] * k), z + 0.05 * (rnd() - 0.5))));
    const tr = []; for (let r = 0; r < RG.length - 1; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = RG[r][i], c = RG[r][j], d = RG[r + 1][i], e = RG[r + 1][j], k = 0.93 + 0.14 * rnd(), kk = r === 0 ? 0.8 * k : k; if ((i + r) % 2) tr.push([a, d, c, kk], [c, d, e, kk * (0.96 + 0.08 * rnd())]); else tr.push([a, d, e, kk], [a, e, c, kk * (0.96 + 0.08 * rnd())]); }
    const back = []; { const stone = (c, R, F, k, s0, open) => { seed = s0; const planes = F.map(([a, e, h]) => { const n = V3(Math.sin(a * D) * Math.cos(e * D), Math.sin(e * D), Math.cos(a * D) * Math.cos(e * D)); return { n, h: Math.hypot(n.x * R[0], n.y * R[1], n.z * R[2]) * h, k: k * (0.84 + 0.3 * rnd()) }; }); planes.push({ n: V3(0, -1, 0), h: c.y + 0.12 }); if (open) planes.push({ n: V3(0, 0, 1), h: open, id: 'front' });
        const f = cut(planes, c).filter(q => !planes[q.id].id); for (const q of rough(fan(f), 1, 0.012, 0.3, s0 + 5)) { back.push(q); } };
      stone(V3(0.02, 0.1, -0.3), [0.76, 0.585, 0.66], [[190, 74, 1.0], [135, 48, 1.0], [232, 50, 0.97], [182, 40, 0.95], [88, 40, 1.02], [-88, 42, 1.0], [96, 10, 0.97], [-96, 12, 0.98], [140, 14, 0.98], [214, 12, 1.0], [176, 10, 0.96], [250, 28, 1.0], [112, 30, 1.03]], 1, 31, 0.3);
      const SM = [[20, 66, 1], [80, 30, 0.95], [150, 40, 1], [215, 34, 0.96], [-60, 38, 1], [10, 20, 0.94], [60, 4, 1], [120, 6, 0.97], [180, 2, 1], [-120, 5, 0.95], [-40, 4, 1]];
      stone(V3(-0.62, 0.02, -0.5), [0.26, 0.3, 0.27], SM, 0.94, 11); stone(V3(0.64, 0.0, -0.42), [0.24, 0.24, 0.3], SM.map(q => [q[0] + 70, q[1], q[2]]), 0.9, 12); stone(V3(0.3, 0.0, -0.88), [0.3, 0.25, 0.22], SM.map(q => [q[0] + 160, q[1], q[2]]), 0.96, 13); }
    for (const [p, q, t, k] of back) tr.push([p, t, q, k]);   // (turned over again with the rest, below)
    // (the outline runs clockwise on the page, so turn each triangle to face out)
    for (const q of tr) { const x = q[1]; q[1] = q[2]; q[2] = x; }
    { const a = tr[0], n = V3().copy(a[1]).sub(a[0]).cross(V3().copy(a[2]).sub(a[0])); }
    const DOWN = 0.075, sink = v => { v.y -= DOWN; return v; }, done = new Set(); for (const q of tr) for (let i = 0; i < 3; i++) if (!done.has(q[i])) { done.add(q[i]); sink(q[i]); }   // (how far down in the floor it stands)
    const bodyG = chunk(tr), body = new T.Mesh(bodyG, stoneM()); body.material.side = T.DoubleSide; b.add(body);
    // the throat: a dark red tunnel in steps, a ledge for each row of teeth, to black
    const TN = 44, ST = [[1.0, 0.4, 0], [0.93, 0.3, 0.1], [0.8, 0.22, 0.3], [0.7, 0.2, 0.22], [0.66, 0.06, 0.45], [0.53, 0, 0.6], [0.45, -0.02, 0.55], [0.4, -0.14, 0.8], [0.27, -0.2, 0.92], [0.2, -0.32, 1], [0.0, -0.34, 1]];
    const MC = s => [mix(C[0] - 0.03, C[0], s), mix(C[1] + 0.02, C[1], s)], ov = (a, s) => { const l = lip(a), m = MC(s); return [m[0] + (l[0] - C[0]) * s, m[1] + (l[1] - C[1]) * s * mix(1.15, 1, s)]; };
    const tp = [], tc = [], ti = [], r0 = lin(LIPC), r1 = lin('#0b0606'), cc = new T.Color(); for (const [s, z, k] of ST) for (let i = 0; i < TN; i++) { const p = ov(i / TN * TA, s); { const v = sink(V3(p[0], p[1], z)); tp.push(v.x, v.y, v.z); } cc.copy(r0).lerp(r1, k); tc.push(cc.r, cc.g, cc.b); }
    for (let r = 0; r < ST.length - 1; r++) for (let i = 0; i < TN; i++) { const a = r * TN + i, c = r * TN + (i + 1) % TN; ti.push(a, a + TN, c, c, a + TN, c + TN); }
    const throatG = new T.BufferGeometry(); throatG.setAttribute('position', new T.Float32BufferAttribute(tp, 3)); throatG.setAttribute('color', new T.Float32BufferAttribute(tc, 3)); throatG.setIndex(ti); throatG.computeVertexNormals(); b.add(new T.Mesh(throatG, std({ vertexColors: true, roughness: 0.55, side: T.DoubleSide })));
    // (the dark under it, where its mouth goes down into the floor)
    { const m = new T.Mesh(new T.CircleGeometry(1, 28), std({ color: lin('#0b0606'), roughness: 1 })); m.rotation.x = -Math.PI / 2; m.scale.set(0.57, 0.36, 1); m.position.set(C[0], 0.007, 0.08); b.add(m); }
    // the rows of teeth: broad pale stone wedges, three rows, each row turning the other way
    const toothG = (() => { const g = new T.ConeGeometry(0.5, 1, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, 0.42, 0); g.scale(1, 1, 0.62); return g; })(), TC = [1, 0.84, 0.62].map(k => lin(TOOTH).multiplyScalar(k));
    const ROWS = [[0.95, 0.33, 13, 0.125, 0.17, 1], [0.69, 0.13, 10, 0.1, 0.13, -1], [0.43, -0.06, 7, 0.075, 0.095, 1]], teeth = []; seed = 9;
    ROWS.forEach(([s, z, n, w, h, dir], r) => { for (let i = 0; i < n; i++) { const q = 0.85 + 0.3 * rnd(), sc = V3(w * q, h * (0.85 + 0.35 * rnd()), w); teeth.push({ geo: toothG, c: TC[r], sc, s, z, n, a: i / n * TA, dir, lean: new T.Quaternion().setFromAxisAngle(V3(0, 0, 1), 0.25 * (rnd() - 0.5)) }); } });
    const TEETH = swarm(teeth, std({ vertexColors: true, roughness: 0.6, flatShading: true })); b.add(TEETH);
    // the broken floor round it: slabs tipped up and out where it pushed through, smaller pieces between them
    seed = 57; const slabs = []; for (let i = 0; i < 15; i++) { const a = (i + 0.4 * (rnd() - 0.5)) / 15 * TA, front = Math.sin(a) > 0.3, R = front ? 1 : 0.98, w = 0.13 + 0.09 * rnd(), h = 0.035 + 0.02 * rnd(), d = 0.1 + 0.05 * rnd(), up = front ? 0.2 + 0.15 * rnd() : 0.45 + 0.3 * rnd(), c = V3(Math.cos(a) * 0.93 * R, 0.035 + 0.05 * up, Math.sin(a) * (front ? 0.66 : 0.82) - 0.13), planes = [[0, 1, 0, h], [0, -1, 0, h], [1, 0, 0.3 * (rnd() - 0.5), w], [-1, 0, 0.5 * (rnd() - 0.5), w], [0.4 * (rnd() - 0.5), 0, 1, d], [0.4 * (rnd() - 0.5), 0, -1, d], [0.7, 0.2, 0.7, (w + d) * 0.52], [-0.7, 0.3, 0.6, (w + d) * 0.56]].map(q => ({ n: V3(q[0], q[1], q[2]).normalize(), h: q[3], k: 0.8 + 0.25 * rnd() }));
      const m4 = new T.Matrix4().compose(c, new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2 - a, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(up * 1.0, 0, 0.2 * (rnd() - 0.5)))), V3(1, 1, 1)); for (const t of solid(cut(planes, V3()))) slabs.push([0, 1, 2].map(e => { const v = t[e].clone().applyMatrix4(m4); v.y = Math.max(0.004, v.y); return v; }).concat(planes[0].k * (0.95 + 0.1 * rnd()))); }
    b.add(new T.Mesh(chunk(slabs), stoneM()));
    // even steps round the oval: the share of its way round to its angle
    const LUT = [0]; { let p = ov(0, 1); for (let i = 1; i <= 240; i++) { const q = ov(i / 240 * TA, 1); LUT.push(LUT[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; } } const ang = f => { f = ((f % 1) + 1) % 1 * LUT[240]; let i = 0, j = 240; while (j - i > 1) { const k = (i + j) >> 1; if (LUT[k] <= f) i = k; else j = k; } return (i + (f - LUT[i]) / (LUT[j] - LUT[i])) / 240 * TA; };
    // bits of gravel, falling out of its mouth as it grinds
    const bits = []; seed = 23; for (let i = 0; i < 6; i++) bits.push({ geo: new T.IcosahedronGeometry(0.018 + 0.016 * rnd(), 0), c: lin(i % 2 ? PALE : BROWN), ph: i / 6, x: C[0] + 0.7 * (rnd() - 0.5), r: rnd() });
    const BITS = swarm(bits, stoneM()); b.add(BITS);
    for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.IcosahedronGeometry(0.022 + 0.03 * rnd(), 0), std({ color: lin(i % 2 ? PALE : BROWN), flatShading: true })); m.position.set(C[0] + 1.5 * (rnd() - 0.5), 0.015, 0.6 + 0.2 * rnd()); m.rotation.set(rnd() * 3, rnd() * 3, 0); b.add(m); }
    const B0 = bodyG.attributes.position.array.slice(), T0 = throatG.attributes.position.array.slice(), dir = V3(), UP = V3(0, 1, 0), X = V3(), Q = V3(), M4 = new T.Matrix4(), QT = new T.Quaternion(), EU = new T.Euler(), VP = V3(), VS = V3();
    function update(t, act) { S.lt = t; S.la = act || 0; if (S.ts !== undefined) t = S.ts * 1.8; const ac = act || 0, ph = 1.6 * t, turn = ph / TA, op = 0.05 * Math.sin(ph * 2) + 0.42 * ac;   // (the mouth works a little as it grinds; it gapes to bite)
      const jaw = y => y + op * 0.3 * sm(0.06, 0.55, y);
      for (const [G, A] of [[bodyG, B0], [throatG, T0]]) { const p = G.attributes.position.array; for (let i = 1; i < p.length; i += 3) p[i] = jaw(A[i]); G.attributes.position.needsUpdate = true; }
      teeth.forEach((q, i) => { const n = q.n, a = ang(q.a / TA + q.dir * (turn + 2 * ac) / n), p = ov(a, q.s), c = MC(q.s); dir.set(c[0] - p[0], (c[1] - p[1]) * 1.9, 0.1).normalize();   // (one loop turns each row on by one tooth, so the loop closes)
        X.crossVectors(dir, V3(0, 0, 1)).normalize(); Q.crossVectors(X, dir); M4.makeBasis(X, dir, Q); QT.setFromRotationMatrix(M4).multiply(q.lean); TEETH.put(i, M4.compose(VP.set(p[0], jaw(p[1] - DOWN), q.z), QT, q.sc)); }); TEETH.done();
      bits.forEach((q, i) => { const u = (turn * 1 + q.ph) % 1, y = 0.015 + 0.13 * Math.max(0, Math.sin(Math.min(1, u / 0.5) * Math.PI)); BITS.put(i, M4.compose(VP.set(q.x, y, 0.3 + 0.34 * Math.min(1, u / 0.5)), QT.setFromEuler(EU.set(5 * u, 4 * u + q.r, 0)), VS.setScalar(Math.max(0.001, 1 - sm(0.85, 1, u))))); }); BITS.done();
      b.position.z = 0.08 * ac; }
    const S = { g, core: 0.3 * (o.S || 1), ts: undefined, lt: 0, la: 0, update }; update(0.5, 0); return S; }

  // ── CAPSTONE, the ROCK Mage: an upside-down pyramid, three-sided as the sketch draws it, "Runic etchings" on its flat top, an amber crystal "its power source" in its front face,
  //    "I like the trunk legs. It has 3 one is just in the back"; "slow and heavy"; at rest "he tilts side to side" ──
  function capstone(o) { o = o || {};
    // its legs, the owner's pick of round 3 ("CAPSTONE: legs A"): [radius at the stone, at the foot, how far they bow out, how high they leave, how far out they stand]
    const LG = [0.15, 0.04, 0.06, 0.62, 0.7]; const g = new T.Group(), b = new T.Group(), body = new T.Group(); g.add(b); b.scale.setScalar(o.S || 1); b.add(body);
    const TOP = 1.06, LOW = 0.27, RC = 0.92, cor = [60, 180, 300].map(a => V3(Math.sin(a * D) * RC, TOP, Math.cos(a * D) * RC * (a === 180 ? 0.95 : 1))), tip = V3(0, LOW, 0.06), c = V3(0, 0.75, 0), planes = [{ n: V3(0, 1, 0), h: TOP - c.y, k: 1.06 }];
    const side = (p, q, k) => { const n = V3().copy(q).sub(p).cross(V3().copy(tip).sub(p)).normalize(); if (n.dot(V3().copy(p).add(q).multiplyScalar(0.5).sub(c)) < 0) n.negate(); planes.push({ n, h: n.dot(V3().copy(tip).sub(c)), k }); return n; };
    const fN = side(cor[2], cor[0], 1.02); side(cor[0], cor[1], 0.94); side(cor[1], cor[2], 0.98);
    // chips off its corners, its tip and its rims (the sketch's rough edge), then its skin of small flat chips; its top is left nearly flat for the signs
    const chip = (x, y, z, at, d, k) => { const n = V3(x, y, z).normalize(); planes.push({ n, h: n.dot(V3().copy(at).sub(c)) - d, k: k || 1.12 }); }, M2 = (a, b) => V3().copy(a).add(b).multiplyScalar(0.5);
    chip(1, 0.1, 0.6, cor[0], 0.07); chip(-1, -0.15, 0.55, cor[2], 0.045); chip(0.12, 0.1, -1, cor[1], 0.07); chip(0.2, -1, 0.1, tip, 0.035);
    for (const [a, b, i] of [[2, 0, 1], [0, 1, 2], [1, 2, 3]]) { const n = planes[i].n; chip(n.x, n.y + 0.95, n.z, M2(cor[a], cor[b]), 0.02); }
    for (const [i, j, a] of [[1, 2, 0], [2, 3, 1], [3, 1, 2]]) { const n = V3().copy(planes[i].n).add(planes[j].n); chip(n.x, n.y, n.z, cor[a], 0.03); }
    body.add(new T.Mesh(chunk(rough(fan(cut(planes, c)), 3, 0.045, 0.2, 33, p => p.y > TOP - 0.012 ? 0.12 : 1)), stoneM()));
    // the etchings: a spiral cut into the top, and signs along it (straight strokes of the agent's own making, no real alphabet's)
    const SIGNS = [[[-1, -1, 1, 0], [1, 0, -1, 1], [-0.2, -0.6, -0.2, 0.6]], [[-1, 0, -0.3, -1], [-0.3, -1, 0.3, 1], [0.3, 1, 1, 0]], [[-1, -0.6, 1, -0.6], [-0.5, -0.6, 0, 1], [0.5, -0.6, 0, 1], [-1, 0.9, -0.6, 0.9], [0.6, 0.9, 1, 0.9]], [[-1, 1, 0, 0.2], [0, 0.2, 1, 1], [-1, 0, 0, -0.8], [0, -0.8, 1, 0]], [[-0.9, -1, -0.9, 0.2], [-0.9, 0.2, 0.9, -0.2], [0.9, -0.2, 0.9, 1], [-0.2, 0.7, 0.1, 1]], [[-1, -0.9, 0, 0], [0, 0, -1, 0.9], [0.1, -0.9, 1, 0], [1, 0, 0.1, 0.9]], [[0, -1, 0.8, -0.2], [0.8, -0.2, 0, 0.6], [0, 0.6, -0.8, -0.2], [-0.8, -0.2, 0, -1], [-0.6, 1, 0.6, 1]]];
    const TR = [], strip = (x0, z0, x1, z1, w) => { const l = Math.hypot(x1 - x0, z1 - z0) || 1, ux = (x1 - x0) / l, uz = (z1 - z0) / l, a = w * 0.4, X0 = x0 - ux * a, Z0 = z0 - uz * a, X1 = x1 + ux * a, Z1 = z1 + uz * a, nx = -uz * w / 2, nz = ux * w / 2, y = TOP + 0.007, q = [V3(X0 + nx, y, Z0 + nz), V3(X1 + nx, y, Z1 + nz), V3(X1 - nx, y, Z1 - nz), V3(X0 - nx, y, Z0 - nz)]; TR.push(q[0], q[1], q[2], q[0], q[2], q[3]); };
    const CZ = 0, SP = u => { const a = -0.6 + u * TA * 2.35, r = 0.035 + 0.2 * u; return [Math.cos(a) * r, CZ + Math.sin(a) * r]; }; for (let n = 0; n < 56; n++) { const a = SP(n / 56), b = SP((n + 1) / 56); strip(a[0], a[1], b[0], b[1], 0.02); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * TA + 0.1, r = 0.345, z = 0.044, ca = Math.cos(a + Math.PI / 2), sa = Math.sin(a + Math.PI / 2), f = (x, y) => [Math.cos(a) * r + (x * ca - y * sa) * z, CZ + Math.sin(a) * r + (x * sa + y * ca) * z]; for (const L of SIGNS[(k * 3) % 7]) strip(...f(L[0], L[1]), ...f(L[2], L[3]), 0.017); }
    const runeG = new T.BufferGeometry().setFromPoints(TR), runeM = new T.MeshBasicMaterial({ color: lin('#ffab36'), toneMapped: false, side: T.DoubleSide }), RUNE0 = lin('#ffab36'); runeG.computeVertexNormals(); body.add(new T.Mesh(runeG, runeM));
    // the crystal: a long cut gem, a girdle round it and facets running to its two points, set half into the front face
    const GP = [], gem = (() => { const S6 = 6, up = V3(0, 0.27, 0.02), dn = V3(0.01, -0.21, 0.02), ring = [], t = []; for (let i = 0; i < S6; i++) { const a = (i + 0.5) / S6 * TA; ring.push([V3(Math.sin(a) * 0.17, 0.0 + 0.02 * Math.cos(a * 2), Math.cos(a) * 0.12), V3(Math.sin(a) * 0.105, 0.17, Math.cos(a) * 0.08)]); }
      for (let i = 0; i < S6; i++) { const [a, a2] = ring[i], [e, e2] = ring[(i + 1) % S6]; t.push([a, e, e2], [a, e2, a2], [a2, e2, up], [dn, e, a]); } return t; })();
    const pg = [], pc = [], cA = lin('#d9620a'), cB = lin('#ffcf6e'), k = new T.Color(); seed = 3; for (const f of gem) { k.copy(cA).lerp(cB, rnd()); for (const v of f) { pg.push(v.x, v.y, v.z); pc.push(k.r, k.g, k.b); } } const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(pg, 3)); gg.setAttribute('color', new T.Float32BufferAttribute(pc, 3)); gg.computeVertexNormals();
    const gemM = std({ vertexColors: true, flatShading: true, roughness: 0.12, emissive: lin('#ff8a12'), emissiveIntensity: 0.28, side: T.DoubleSide }); gemM.envMapIntensity = 1.2; const cry = new T.Mesh(gg, gemM), fc = V3(0, 0.8, 0), at = fc.clone().addScaledVector(fN, planes[1].h - fN.dot(V3().copy(fc).sub(c)));
    const crys = new T.Group(); crys.position.copy(at); { const up = V3(0, 1, 0).addScaledVector(fN, -fN.y).normalize(), x = V3().crossVectors(up, fN); crys.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, up, fN)); } crys.add(cry); cry.scale.setScalar(1.12); body.add(crys);
    // its socket: a rim of broken stone the gem grew out of
    seed = 12; const sock = []; for (let i = 0; i < 8; i++) { const a = (i + 0.25 * rnd()) / 8 * TA, geo = new T.IcosahedronGeometry(0.085, 0), m = new T.Matrix4().compose(V3(Math.sin(a) * 0.185, 0.03 + Math.cos(a) * 0.26, -0.03), new T.Quaternion().setFromEuler(new T.Euler(0.3 * rnd(), 0.3 * rnd(), -a + 0.35 * (rnd() - 0.5))), V3(1.25 + 0.5 * rnd(), 0.62 + 0.3 * rnd(), 0.75 + 0.3 * rnd())); geo.applyMatrix4(m); const q = geo.index ? geo.toNonIndexed().attributes.position : geo.attributes.position, k = 0.82 + 0.2 * rnd(); for (let j = 0; j < q.count; j += 3) sock.push([0, 1, 2].map(e => V3(q.getX(j + e), q.getY(j + e), q.getZ(j + e))).concat(k)); }
    crys.add(new T.Mesh(chunk(sock), stoneM()));
    // the legs: soft, thick at the stone and narrowing to a rounded foot, faint folds along them; [the way it comes out, height, foot's way, foot's reach]
    const NL = 26, legM = std({ color: lin(LEG), roughness: 0.85 }), LEGM = tubes([NL, NL, NL], 12, legM, true), LEGS = [[78, LG[3], 66, LG[4]], [-78, LG[3], -66, LG[4]], [180, LG[3] + 0.04, 180, LG[4] + 0.04]].map(([a, h, fa, fr]) => { const s = Math.sin(a * D), z = Math.cos(a * D); const toe = new T.Mesh(new T.SphereGeometry(1, 14, 8), legM); b.add(toe); const r = (h - LOW) / (TOP - LOW) * RC * (a === 180 ? 0.62 : 0.42); toe.position.set(Math.sin(fa * D) * fr, 0.07, Math.cos(fa * D) * fr); toe.scale.set(LG[1], LG[1] * 0.9, LG[1]); return { root: V3(s * (r - 0.12), h + 0.03, z * (r - 0.12)), out: V3(s, 0, z), foot: V3(Math.sin(fa * D) * fr, 0.07, Math.cos(fa * D) * fr), U: V3(z + 0.01, 0, -s), P: Array.from({ length: NL + 1 }, V3) }; }); b.add(LEGM);
    const r0 = V3(), r1 = V3(), r2 = V3(), r3 = V3(), piv = V3(0, 0.4, 0);
    const rad = u => LG[0] + (LG[1] - LG[0]) * Math.pow(u, 0.95);
    function update(t, act) { S.lt = t; S.la = act || 0; if (S.ts !== undefined) t = S.ts * 0.82; const ac = act || 0, ph = 1.6 * t, k = 0.17 * Math.sin(ph) * (1 - ac);   // (at rest it tilts side to side; its feet stay where they are and its legs give)
      body.rotation.set(-0.26 * ac, 0.05 * Math.sin(ph + 0.8) * (1 - ac), k, 'YXZ'); body.position.copy(piv).sub(r0.copy(piv).applyEuler(body.rotation)); body.position.y += 0.02 * Math.cos(2 * ph) * (1 - ac); body.updateMatrix();
      LEGS.forEach((L, n) => { r1.copy(L.root).applyMatrix4(body.matrix); r2.copy(r1).addScaledVector(L.out, 0.12 + LG[2]); r2.y += 0.02; r3.copy(L.foot); r3.x = L.foot.x * 1.1; r3.z = L.foot.z * 1.1; r3.y = LG[3] * 0.62;
        for (let i = 0; i <= NL; i++) { const u = i / NL, v = 1 - u; L.P[i].set(0, 0, 0).addScaledVector(r1, v * v * v).addScaledVector(r2, 3 * v * v * u).addScaledVector(r3, 3 * v * u * u).addScaledVector(L.foot, u * u * u); } LEGM.lay(n, L.P, rad, 1, L.U); }); LEGM.done();
      gemM.emissiveIntensity = 0.28 + 0.1 * Math.sin(ph) + 1.1 * ac; runeM.color.copy(RUNE0).multiplyScalar(0.8 + 0.2 * Math.sin(ph) + 0.6 * ac); }
    const S = { g, core: 0.75 * (o.S || 1), gem: crys, ts: undefined, lt: 0, la: 0, update }; update(0.5, 0); return S; }

  // ── AMBERLASH, the ROCK Technician: a cracked boulder, an "electric snake tongue that comes out of it", "solid lightning", "amber", always out; it "slithers"; to hide, the tongue slips in ──
  function amberlash(o) { o = o || {}; const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(o.S || 1);
    // the plates: read off the sketch's boulder as near as a solid allows: a broad one on top, a tall steep one behind, smaller ones low in front; [the way it faces: round, up], how far out
    const c = V3(0, 0.36, 0), F = [[10, 62, 1.0], [170, 66, 1.06], [160, 24, 1.02], [122, 40, 0.97], [-70, 48, 1.02], [-24, 36, 0.92], [40, 30, 1.0], [84, 34, 1.07], [4, 14, 0.9], [58, 4, 0.94], [-38, 8, 0.99], [-84, 14, 0.93], [-128, 40, 1.03], [-142, 6, 0.95], [178, -2, 1.04], [104, 2, 0.98]];
    seed = 17; const planes = F.map(([a, e, h]) => { const n = V3(Math.sin(a * D) * Math.cos(e * D), Math.sin(e * D), Math.cos(a * D) * Math.cos(e * D)); return { n, h: Math.hypot(n.x * 0.76, n.y * 0.6, n.z * 0.74) * h * 0.97, k: 0.86 + 0.26 * rnd() }; }); planes.push({ n: V3(0, -1, 0), h: 0.36, k: 0.7 });
    const faces = cut(planes, c), rock = new T.Group(); b.add(rock); rock.add(new T.Mesh(chunk(rough(plates(faces, 0.013, 0.03), 1, 0.03, 0.16, 71)), stoneM()));
    { const inn = cut(planes.map(p => ({ n: p.n, h: p.h - 0.035 })), c); rock.add(new T.Mesh(chunk(solid(inn)), std({ color: lin(CRACK), roughness: 1, flatShading: true }))); }
    // the hole its tongue comes out of, low in front: a ring of broken stone, amber light inside it
    const HY = 0.19, HZ = 0.7, hole = new T.Group(); hole.position.set(0, HY, HZ); rock.add(hole); seed = 29;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TA, m = new T.Mesh(new T.IcosahedronGeometry(0.075 + 0.02 * rnd(), 0), std({ color: lin(DEEP).lerp(lin(BROWN), i % 2 ? 0.25 : 0.55), flatShading: true })); m.position.set(Math.cos(a) * 0.145, Math.sin(a) * 0.12, -0.01); m.scale.set(1.1, 1, 0.8); m.rotation.set(rnd() * 3, rnd() * 3, 0); hole.add(m); }
    const inM = new T.MeshBasicMaterial({ color: lin('#ffb74a'), toneMapped: false }), inn = new T.Mesh(new T.CircleGeometry(0.13, 20), inM); inn.position.z = 0.012; hole.add(inn);
    // THE TONGUE: one stalk and two tips, jagged as lightning: a pale burning middle, an amber skin round it, a haze round that, and thin sparks off it
    const NS = 12, NT = 7, core = () => new T.MeshBasicMaterial({ color: lin('#ffcb62'), toneMapped: false }), skin = () => new T.MeshBasicMaterial({ color: lin('#f27400'), toneMapped: false, side: T.BackSide }), haze = () => new T.MeshBasicMaterial({ color: lin('#ff8a12'), transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    const PARTS = [[NS, 0], [NT, -1], [NT, 1]].map(([n, s]) => ({ n, s, P: Array.from({ length: n + 1 }, V3) })), LAY = [[core(), 0.8], [skin(), 1.65], [haze(), 2.6]].map(([m, k], i) => { const q = tubes([NS, NT, NT], 6, m); q.renderOrder = i; q.userData.noInk = i !== 1; b.add(q); return [q, k]; });
    const arcs = Array.from({ length: 7 }, () => Array.from({ length: 6 }, V3)), ARCS = tubes(arcs.map(() => 5), 4, new T.MeshBasicMaterial({ color: lin('#ffd98a'), toneMapped: false })); ARCS.userData.noInk = true; b.add(ARCS);
    function update(t, act) { S.lt = t; S.la = act || 0; if (S.ts !== undefined) t = S.ts; const ac = act || 0, hide = S.hide || 0, ph = 1.6 * t, L = (0.78 + 0.5 * ac) * (1 - hide), on = L > 0.03, fl = Math.floor(ph * 2 + 0.001), jag = (i, k) => { const s = Math.sin((i * 12.99 + k * 78.2 + (fl % 13) * 37.7)) * 43758.5; return s - Math.floor(s) - 0.5; };
      const mid = (u, out) => { const w = 0.1 * Math.sin(ph - 4 * u) * u, sw = ac * 0.95 * u * u; out.set(w + Math.sin(sw) * L * u * 0.9, HY + 0.17 * Math.sin(u * 2.3) + 0.03 * Math.sin(ph - 5 * u) * u, HZ - 0.06 + L * u * Math.cos(sw * 0.8)); if (S.lift) { out.y += S.lift * L * Math.pow(u, 1.7) * 0.7; out.z -= S.lift * L * u * u * 0.4; } return out; };   // (S.lift: its tongue raised, for its attack card's picture only: design/cards/attack/bake_attack.js)
     
      const e = V3(), d = V3(), sd = V3(); mid(1, e); mid(0.86, d); d.subVectors(e, d).normalize(); sd.set(d.z, 0, -d.x).normalize(); if (S.lift) { d.set(0.2, 0.95, 0.1).normalize(); sd.set(1, -0.2, 0).normalize(); }
      PARTS.forEach((q, n) => { for (let i = 0; i <= q.n; i++) { const u = i / q.n, p = q.P[i]; if (!q.s) mid(u, p); else { const l = 0.46 * (0.6 + 0.4 * Math.min(1, L)) * (1 - hide); p.copy(e).addScaledVector(d, l * u * (0.95 - 0.2 * u)).addScaledVector(sd, q.s * l * (0.62 * u - 0.16 * u * u) + 0.03 * Math.sin(ph * 2 + q.s) * u); p.y += 0.05 * Math.sin(u * 3) - 0.27 * u * u; }
          const z = (i === 0 && !q.s) || (i === 0 && q.s) || (q.s && i === q.n) ? 0 : (i % 2 ? 1 : -1) * 0.026 + 0.02 * jag(i, 1 + q.s); p.addScaledVector(sd, z); p.y += 0.6 * z + 0.018 * jag(i, 5 + q.s); if (!q.s && i === q.n) p.copy(e); if (p.y < 0.03) p.y = 0.03; }
        const rad = q.s ? u => 0.043 * Math.pow(1 - u, 0.6) + 0.003 : u => 0.043 + 0.01 * Math.sin(u * 3.1); for (const [m, k] of LAY) if (on) m.lay(n, q.P, u => rad(u) * k, 0.72); }); for (const [m] of LAY) { m.visible = on; m.done(); }
      arcs.forEach((a, k) => { const u = 0.1 + 0.85 * ((k + 0.5 + jag(k, 3)) / 7), s = mid(cl(u, 0.05, 0.95), V3()), w = 0.1 + 0.09 * jag(k, 9), an = TA * (jag(k, 11) + 0.5); for (let i = 0; i < 6; i++) { const f = i / 5; a[i].copy(s).addScaledVector(sd, Math.cos(an) * w * Math.sin(f * 3.14) + 0.05 * jag(i, k)); a[i].z += (f - 0.5) * 0.24; a[i].y = Math.max(0.02, a[i].y + Math.sin(an) * w * Math.sin(f * 3.14) + 0.05 * jag(i + 9, k)); } if (k % 7 !== fl % 7) ARCS.lay(k, a, u => 0.007 * Math.sin(0.4 + u * 2.4), 1); else ARCS.off(k); }); ARCS.visible = on; ARCS.done();
      inn.scale.setScalar(0.001 + sm(0, 0.4, 1 - hide)); inM.color.copy(lin('#ffb74a')).multiplyScalar(1 - hide); rock.position.x = 0; rock.rotation.y = 0.035 * Math.sin(ph); rock.rotation.z = 0.012 * Math.sin(ph + 1); rock.position.z = -0.05 * ac; }
    const S = { g, core: 0.4 * (o.S || 1), hide: 0, ts: undefined, lt: 0, la: 0, update }; update(0.5, 0); return S; }
  return { grindstone, capstone, amberlash };
})();
fx(959, 'GRINDSTONE, the ROCK Brawler (approved 2026-12-26, round 4: "that\'s him"): a cave opening full of turning teeth, set into broken ground.', () => ROCK_FORMS.grindstone({ S: 2.0 }));
fx(960, 'CAPSTONE, the ROCK Mage (approved 2026-12-26, round 3: "legs A"): an upside-down pyramid on three trunk legs, an amber crystal in its face.', () => ROCK_FORMS.capstone({ S: 1.95 }));
fx(961, 'AMBERLASH, the ROCK Technician (approved 2026-12-26, round 2: "shape is right"): a cracked boulder with a forked tongue of solid amber lightning.', () => ROCK_FORMS.amberlash({ S: 1.75 }));
