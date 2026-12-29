// THE GROUND LINE ON ITS ATTACK CARDS (followers round 11: DUSTJAW's FROM UNDER, ADOBE's BOULDER, DUST FEELER's TUNNEL; docs/GROUND-LINE.md §5.4 to §5.6; the styles: docs/ATTACK-CARD-ART.md).
// Read by bake_attack.js, whose page these functions run in. The world is GROUND's: a dry cracked plain under a dusty haze (its energy card's, js/energygem.js), in the element's own brown, #b9925e.
// None of the three is a flame or a spell: the ground itself broken, thrown and heaped. All three attacks are drawn on the followers' own models (design/evolutions/forms44.js), unchanged in shape.
//   GROUND_SCENE  the 3-D part, once, before the first render: the floor, the light, and what the attack did to the floor (P.quake: broken plates, a hole, the boulder; P.tunnel: two mouths and the way
//                 between them; P.burst: DUSTJAW coming up). Returns under() (the broken ground still hides what is behind it, but is drawn with the floor) and layers() (the renders drawn on top).
//   FROM_UNDER    a Brawler's picture, called by BRAWLER before the glass breaks: the dust and the clods thrown up.
//   QUAKE_MAGE    a Mage's picture: ADOBE charged, the boulder in front.
//   TUNNEL_FX     a Technician's picture, called by TECH twice: under the follower (0) and over it (1).
function GROUND_SCENE(o) {
  const { T, P, R, cv, W, H, B, scene, cam, renderer, floor, glowUnder, grab } = o, PI = Math.PI, TAU = 2 * PI, TILE = 10;
  const lin = h => new T.Color(h).convertSRGBToLinear(), sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // THE SKY of its energy card's world alone (that world has a plain of its own, which would put a second horizon behind the 3-D one): the haze, the low sun, bands of dust
  _EW_PAINT.ground_sky = (S, M, B2, w, h, R2) => {
    S.fillStyle = _ewLin(S, 0, 0, 0, h, [[0, '#120b06'], [0.4, '#2c1d10'], [0.75, '#6b4c2c'], [0.9, '#a57b48'], [1, '#8a6539']]); S.fillRect(0, 0, w, h);
    S.fillStyle = _ewRad(S, w * 0.56, h * 0.86, 0, w * 0.5, [[0, 'rgba(255,226,166,0.6)'], [0.35, 'rgba(236,190,120,0.28)'], [1, 'rgba(232,190,120,0)']]); S.fillRect(0, 0, w, h);
    S.save(); S.filter = 'blur(7px)'; for (let k = 0; k < 26; k++) { const y = h * (0.12 + 0.8 * R2()), x = R2() * w, rw = 60 + R2() * 150; S.fillStyle = R2() < 0.5 ? 'rgba(226,184,120,0.10)' : 'rgba(30,18,9,0.2)'; S.beginPath(); S.ellipse(x, y, rw, 6 + R2() * 16, 0, 0, TAU); S.fill(); } S.restore();
    for (let k = 0; k < 50; k++) { M.fillStyle = 'rgba(232,200,150,' + (0.2 + R2() * 0.4) + ')'; M.beginPath(); M.arc(R2() * w, R2() * h, 0.6 + R2() * 1.4, 0, TAU); M.fill(); } };
  P.world = 'ground_sky';
  // the light reflected off things: the forms' baker's, with dry earth under it (not the lava's red)
  { const es = new T.Scene(); es.background = new T.Color(0x020203); es.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x0c0a08, side: T.BackSide })));
    const soft = (w, h, x, y, z, c, ry, rx) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); es.add(m); };
    soft(3, 4, 9, 2, 2, 0xb0a48c, -PI / 2); soft(2, 4, -9, 2, -3, 0x6e5c40, PI / 2); soft(6, 1.2, 0, 2.5, 9, 0x78705c, PI); soft(14, 6, 0, -6, 3, 0x3a2814, 0, PI / 2);
    scene.environment = new T.PMREMGenerator(renderer).fromScene(es, 0.03).texture; }
  scene.fog = new T.Fog(new T.Color('#7a5833'), 9, 44);
  // DRY CRACKED DIRT (the owner: "Dry cracked dirt"; made as the forms' own, forms44.js dirtTex): plates parted by dark cracks of uneven width, finer cracks inside them. Tiles.
  const dirt = (N, n1, n2, rgb, dark, cw) => { const c = cv(N, N), g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data;
    const mk = n => { const p = []; for (let i = 0; i < n * n; i++) p.push([(i % n + 0.08 + 0.84 * R()) / n * N, (Math.floor(i / n) + 0.08 + 0.84 * R()) / n * N, 0.86 + 0.28 * R()]); return p; }, A1 = mk(n1), A2 = mk(n2);
    const edge = (A, n, x, y) => { const s = N / n, ci = Math.floor(x / s), cj = Math.floor(y / s); let d1 = 1e9, d2 = 1e9, k = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = ((cj + j + n) % n) * n + (ci + i + n) % n; let dx = Math.abs(x - A[q][0]), dy = Math.abs(y - A[q][1]); if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy; const z = dx * dx + dy * dy; if (z < d1) { d2 = d1; d1 = z; k = q; } else if (z < d2) d2 = z; }
      return [Math.sqrt(d2) - Math.sqrt(d1), k]; };
    const F = TAU / N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const X = (x + 7 * Math.sin(y * F * 5) + 4 * Math.sin(y * F * 13 + x * F * 3) + N) % N, Y = (y + 7 * Math.sin(x * F * 4 + 1) + 4 * Math.sin(x * F * 11 - y * F * 2) + N) % N, [e1, k1] = edge(A1, n1, X, Y), [e2] = edge(A2, n2, X, Y);
      const w = cw * (0.35 + 1.1 * (0.5 + 0.5 * Math.sin(x * F * 3 + 1.3) * Math.sin(y * F * 4 + 0.4))), crack = sm(1 - e1 / w), lip = Math.max(0, 1 - e1 / (w * 4)), hair = 0.4 * sm(1 - e2 / (N * 0.0022)), m = Math.max(crack, hair), t = A1[k1][2] * (1.06 - 0.16 * lip) * (0.9 + 0.2 * R()), i4 = (y * N + x) * 4;
      for (let j = 0; j < 3; j++) d[i4 + j] = Math.max(0, Math.min(255, rgb[j] * t * (1 - m) + dark[j] * m)); d[i4 + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  const earth = dirt(1024, 10, 34, [134, 112, 82], [22, 15, 9], 9);
  const std = (map, o2) => { const m = new T.MeshStandardMaterial(Object.assign({ map, bumpMap: map, bumpScale: 0.05, roughness: 0.97, metalness: 0 }, o2 || {})); m.envMapIntensity = 0.3; return m; };
  const top = std(earth, { side: T.DoubleSide }), raw = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: T.DoubleSide }), RT = lin('#96774e'), RB = lin('#22170d'), lumpM = ['#75624a', '#8a7558', '#5a4833'].map(c => { const m = new T.MeshStandardMaterial({ color: lin(c), roughness: 1, flatShading: true }); m.envMapIntensity = 0.3; return m; }); raw.envMapIntensity = 0.2;
  const props = new T.Group(), rockG = new T.Group(), nearG = new T.Group(), holes = []; scene.add(props, rockG, nearG); nearG.visible = false;
  // a ragged ring of points round a spot, on the floor
  const ragged = (x, z, r, n, k) => { const p = [], a0 = R() * TAU; for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU, q = r * (1 - k + 2 * k * R()); p.push([x + Math.cos(a) * q, z + Math.sin(a) * q]); } return p; };
  // smooth shading for a shape made face by face: the points that lie together share one normal
  const soften = g => { g.computeVertexNormals(); const q = g.attributes.position, nn = g.attributes.normal, m = new Map(), key = i => Math.round(q.getX(i) * 500) + ',' + Math.round(q.getY(i) * 500) + ',' + Math.round(q.getZ(i) * 500); for (let i = 0; i < q.count; i++) { const k = key(i), v = m.get(k) || [0, 0, 0]; v[0] += nn.getX(i); v[1] += nn.getY(i); v[2] += nn.getZ(i); m.set(k, v); } for (let i = 0; i < q.count; i++) { const v = m.get(key(i)), l = Math.hypot(...v) || 1; nn.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } };
  // a hole in the floor: its earth walls going down (lighter at the rim, black at the bottom), leaning toward `lean` (a tunnel runs off under the floor that way)
  const pit = (pts, x, z, depth, lean, shut) => { holes.push(pts); const n = pts.length, K = 10, pos = [], col = [], c0 = lin('#6b4c2d'), c1 = lin('#050302'), P3 = (i, k) => { const t = k / K, q = pts[(i + n) % n], s = 1 - (shut || 0.35) * t, w = 1 + 0.035 * Math.sin((i % n) / n * TAU * 5 + k * 1.1); return [x + (q[0] - x) * s * w + (lean ? lean[0] * t * t * depth : 0), -depth * t, z + (q[1] - z) * s * w + (lean ? lean[1] * t * t * depth : 0)]; };
    const put = (p, k) => { pos.push(...p); const c = c0.clone().lerp(c1, sm(k / K * 2.5)); col.push(c.r, c.g, c.b); };
    for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) { const a = P3(i, k), b = P3(i + 1, k), c = P3(i, k + 1), e = P3(i + 1, k + 1); put(a, k); put(b, k); put(c, k + 1); put(b, k); put(e, k + 1); put(c, k + 1); }
    for (let i = 1; i < n - 1; i++) { put(P3(0, K), K); put(P3(i, K), K); put(P3(i + 1, K), K); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); soften(g); props.add(new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }))); };
  // the floor broken into plates round a spot: rings of ragged slabs, each tilted about its outer edge (tilt > 0: its inner edge thrown up, the slab opening outward; < 0: pressed down), its top the
  // floor's own cracked dirt, its broken sides raw earth
  const plates = (x, z, Q) => { const rs = Q.r, V = [];
    rs.forEach((r, k) => { const n = Q.n[Math.min(k, Q.n.length - 1)], ring = [], a0 = k * 0.7 + (Q.turn || 0); for (let i = 0; i < n; i++) { const a = a0 + (i + (R() - 0.5) * 0.5) / n * TAU, q = r * (1 + (R() - 0.5) * 0.2); ring.push([a, q]); } V.push(ring); });
    for (let k = 0; k < rs.length - 1; k++) { const n = Q.n[k], tl = Q.tilt[k];
      for (let i = 0; i < n; i++) { if (Q.gap && R() < Q.gap[k]) continue; const a0 = k * 0.7 + (Q.turn || 0), A = (i + (R() - 0.5) * 0.12) / n * TAU + a0, D = TAU / n, ri = rs[k] * (0.92 + 0.3 * R()), ro = rs[k + 1] * (0.94 + 0.14 * R()), am = A + D / 2, e = [Math.cos(am), Math.sin(am)], t = [-e[1], e[0]];
        const poly = [[A + D * 0.05, ri], [A + D * (0.35 + 0.3 * R()), ri * (0.9 + 0.1 * R())], [A + D * 0.95, ri * (0.95 + 0.1 * R())], [A + D * (0.93 + 0.05 * R()), (ri + ro) / 2 * (0.97 + 0.08 * R())], [A + D * 0.95, ro * (0.95 + 0.05 * R())], [A + D * (0.35 + 0.3 * R()), ro * (1 + 0.06 * R())], [A + D * 0.05, ro * (0.95 + 0.05 * R())], [A + D * (0.02 + 0.06 * R()), (ri + ro) / 2]].map(([a, r]) => { const X = Math.cos(a) * r, Z = Math.sin(a) * r; return [X * e[0] + Z * e[1], X * t[0] + Z * t[1]]; });   // (in its own frame: u outward, w across)
        const u1 = Math.max(...poly.map(p => p[0])), th = Q.th * (0.75 + 0.6 * R()), al = tl * (0.55 + 0.9 * R()), roll = (R() - 0.5) * 0.7 * Math.abs(tl), up = (Q.lift ? Q.lift[k] : 0) * (0.3 + 1.4 * R()), ca = Math.cos(al), sa = Math.sin(al), W3 = (u, w, y) => { const uu = u - u1, y1 = y + w * roll, U = uu * ca + y1 * sa + u1, Y = -uu * sa + y1 * ca + up; return [x + U * e[0] + w * t[0], Y + 0.004, z + U * e[1] + w * t[1]]; };
        const m0 = poly.reduce((q, p) => [q[0] + p[0] / 8, q[1] + p[1] / 8], [0, 0]), tp = [], tu = [], sd = [], sc = [], N = poly.length, low = poly.map(p => [m0[0] + (p[0] - m0[0]) * (0.72 + 0.2 * R()), m0[1] + (p[1] - m0[1]) * (0.72 + 0.2 * R()), -th * (0.8 + 0.5 * R())]);
        const uv = ([u, w]) => { const X = x + u * e[0] + w * t[0], Z = z + u * e[1] + w * t[1]; tu.push(X / TILE, -Z / TILE); };
        for (let q = 0; q < N; q++) { const p0 = poly[q], p1 = poly[(q + 1) % N], l0 = low[q], l1 = low[(q + 1) % N]; tp.push(...W3(m0[0], m0[1], 0), ...W3(p1[0], p1[1], 0), ...W3(p0[0], p0[1], 0)); uv(m0); uv(p1); uv(p0);
          sd.push(...W3(p0[0], p0[1], 0), ...W3(p1[0], p1[1], 0), ...W3(l0[0], l0[1], l0[2]), ...W3(p1[0], p1[1], 0), ...W3(l1[0], l1[1], l1[2]), ...W3(l0[0], l0[1], l0[2]), ...W3(m0[0], m0[1], -th * 1.1), ...W3(l0[0], l0[1], l0[2]), ...W3(l1[0], l1[1], l1[2]));
          for (const c of [RT, RT, RB, RT, RB, RB, RB, RB, RB]) sc.push(c.r, c.g, c.b); }
        const g1 = new T.BufferGeometry(); g1.setAttribute('position', new T.Float32BufferAttribute(tp, 3)); g1.setAttribute('uv', new T.Float32BufferAttribute(tu, 2)); g1.computeVertexNormals(); const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(sd, 3)); g2.setAttribute('color', new T.Float32BufferAttribute(sc, 3)); g2.computeVertexNormals(); props.add(new T.Mesh(g1, top), new T.Mesh(g2, raw)); } } };
  // a clod of dirt, every corner nudged (as the forms' own clods)
  const clod = (r, mat, sq) => { const g = new T.IcosahedronGeometry(r, 1), q = g.attributes.position, s = R() * 40; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), k = 1 + 0.26 * Math.sin(x / r * 5.1 + s) * Math.sin(y / r * 4.3 + s * 1.7) + 0.14 * Math.sin(z / r * 7.7 + s * 0.6); q.setXYZ(i, x * k * 1.1, y * k * (sq || 0.85), z * k); } g.computeVertexNormals(); const m = new T.Mesh(g, mat || lumpM[Math.floor(R() * 3)]); m.rotation.set(R() * 6, R() * 6, R() * 6); return m; };
  // clods thrown up and out from a spot, each on its arc: [how many, nearest, furthest, how high, size]
  const thrown = (x, z, [n, r0, r1, h, s]) => { for (let i = 0; i < n; i++) { const a = R() * TAU, u = R(), d = r0 + (r1 - r0) * u, y = 0.15 + h * Math.sin(PI * (0.25 + 0.7 * u)) * (0.35 + 0.75 * R()), m = clod(s * (0.35 + 1.1 * R() * R())); m.position.set(x + Math.cos(a) * d, y, z + Math.sin(a) * d);
    const q = m.position.clone().project(cam), px = [(q.x * 0.5 + 0.5) * W, (0.5 - q.y * 0.5) * H]; if ((P.keepOff || []).every(([X, Y, r]) => Math.hypot(px[0] - X, px[1] - Y) > r)) props.add(m); } };   // (keepOff: circles on the picture kept clear of them, over the follower)
  const litter = (x, z, [n, r0, r1, s]) => { for (let i = 0; i < n; i++) { const a = R() * TAU, d = r0 + (r1 - r0) * R(), q = s * (0.3 + R() * R()), m = clod(q, null, 0.7); m.position.set(x + Math.cos(a) * d, q * 0.3, z + Math.sin(a) * d);
    if (!holes.some(h => { const c = h.reduce((t, p) => [t[0] + p[0] / h.length, t[1] + p[1] / h.length], [0, 0]); return Math.hypot(m.position.x - c[0], m.position.z - c[1]) < Math.hypot(h[0][0] - c[0], h[0][1] - c[1]) * 1.3; })) props.add(m); } };   // (none over an open hole)
  // cracks running out over the floor from a spot, each wandering and forking: [how many, from, to, how wide]
  const split = (x, z, [n, r0, r1, w0]) => { const pos = [], run = (a, r, w, L, k) => { let px = Math.cos(a) * r, pz = Math.sin(a) * r; const st = 9; for (let i = 0; i < st; i++) { a += (R() - 0.5) * 0.34 / (0.6 + r * 0.4); const r2 = r + L / st, qx = Math.cos(a) * r2, qz = Math.sin(a) * r2, w2 = w * (1 - (i + 1) / st) * 1 + 0.004, l = Math.hypot(qx - px, qz - pz) || 1, nx = -(qz - pz) / l, nz = (qx - px) / l, j = 0.6 + 0.8 * R();
        pos.push(x + px - nx * w, 0.007, z + pz - nz * w, x + px + nx * w, 0.007, z + pz + nz * w, x + qx + nx * w2 * j, 0.007, z + qz + nz * w2 * j, x + px - nx * w, 0.007, z + pz - nz * w, x + qx + nx * w2 * j, 0.007, z + qz + nz * w2 * j, x + qx - nx * w2 * j, 0.007, z + qz - nz * w2 * j);
        if (k && i > 1 && R() < 0.16) run(Math.atan2(qz, qx) + (R() < 0.5 ? -1 : 1) * 0.06, r2, w2 * 0.55, L * 0.22, 0); px = qx; pz = qz; r = r2; w = w2 * j; } };
    for (let i = 0; i < n; i++) run((i + 0.6 * R()) / n * TAU, r0, w0 * (0.6 + 0.8 * R()), (r1 - r0) * (0.55 + 0.6 * R()), 1);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x070402, side: T.DoubleSide })); props.add(m); };
  const ray = (nx, ny) => new T.Vector3(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize();
  const near = list => (list || []).forEach(([nx, ny, d, s]) => { const m = clod(s); m.position.copy(cam.position).addScaledVector(ray(nx, ny), d); nearG.add(m); });   // (the few at the lens: [x, y on the picture from -1 to 1, how far, size])
  const info = {};
  // the models' own dry dirt and bricks darkened (P.dirtK), as this baker's light is brighter than the game's (the Quillstone's stoneDark is the same step): this render only
  if (P.dirtK) { const seen = new Set(); B.g.traverse(m => { const mt = m.isMesh && m.material; if (!mt || seen.has(mt) || !mt.map || mt.roughness !== 0.97) return; seen.add(mt); mt.color.multiplyScalar(P.dirtK); }); }

  if (P.plow) { const dv = Math.sin(P.yaw), dz = Math.cos(P.yaw), f = 1.25; for (const sd of [-1, 1]) for (const k of [0.35, -0.2, -0.8]) thrown(dv * f * k + dz * 1.35 * sd, dz * f * k - dv * 1.35 * sd, [16, 0.05, 0.62, 0.55 + 0.5 * Math.max(0, k), 0.075]); }   // (THE NEW DUSTJAW BULLDOZING: dirt thrown up along both sides of him)
  if (P.burst) {   // DUSTJAW COMING UP OUT OF THE FLOOR UNDER ITS ENEMIES (FROM UNDER): the viewer is the enemy it comes up under. Its own lunge (its action: straightened, stretched, its mouth open), its body
    // and head leaned back about the hole it comes out of so its mouth points up at the lens (P.burst.lean, radians; its ring of rubble stays flat on the floor); the floor thrown open round it.
    const Q = P.burst, b = B.g.children[0], L = new T.Group(), body = b.children.find(c => c.isMesh && c.material.vertexColors), head = b.children.find(c => c.isGroup); b.add(L); L.add(body, head); L.rotation.z = Q.lean; b.children.forEach(c => { if (c.isMesh && c.geometry.type === 'CircleGeometry') { c.material = c.material.clone(); c.material.color.multiplyScalar(0.15); } });   // (the dark of its own hole, darkened: this baker's light is brighter than the game's)
    L.position.y = -(Q.sink || 0); body.material.color.multiplyScalar(Q.skinK || 1);
    B.g.updateMatrixWorld(true); const m = head.localToWorld(new T.Vector3(0, 0.1, 0)); P.impact = [m.x, m.y, m.z]; info.axis = head.localToWorld(new T.Vector3(0, 1, 0)).sub(head.localToWorld(new T.Vector3(0, 0, 0))).normalize().toArray(); info.rim = head.localToWorld(new T.Vector3(0, 0.15, 0.083 * 1.3));
    plates(0, 0, Q.plates); split(0, 0, Q.split); litter(0, 0, Q.litter); thrown(0, 0, Q.thrown); near(Q.near); pit(ragged(0, 0, Q.plates.r[0] * 1.12, 22, 0.1), 0, 0, 0.8, null, 0.4); }
  if (P.quake) {   // THE BOULDER DOWN (BOULDER): a great lump of grey rock sunk in the floor it broke
    const Q = P.quake, [x, z] = Q.at, r = Q.r, geo = new T.IcosahedronGeometry(r, 4), q = geo.attributes.position, uv = geo.attributes.uv, v = new T.Vector3(), cuts = []; for (let i = 0; i < 26; i++) cuts.push([new T.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), r * (0.74 + 0.2 * R())]);
    for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); for (const [n, h] of cuts) { const d = v.dot(n) - h; if (d > 0) v.addScaledVector(n, -d * 0.9); } const k = 1 + 0.018 * Math.sin(v.x * 9 + 1) * Math.sin(v.y * 8) + 0.012 * Math.sin(v.z * 17 + v.x * 11); q.setXYZ(i, v.x * k * 1.06, v.y * k, v.z * k); uv.setXY(i, uv.getX(i) * 2, uv.getY(i)); }
    geo.computeVertexNormals(); const grey = dirt(512, 4, 19, [106, 98, 88], [52, 45, 38], 3), m = new T.Mesh(geo, std(grey, { bumpScale: 0.04, flatShading: true })); m.position.set(x, Q.y, z); m.rotation.set(...Q.turn); rockG.add(m); info.rock = [x, Q.y, z]; info.rockR = r;
    plates(x, z, Q.plates); split(x, z, Q.split); litter(x, z, Q.litter); thrown(x, z, Q.thrown); near(Q.near); pit(ragged(x, z, Q.plates.r[0] * 1.1, 26, 0.08), x, z, 0.7, null, 0.3); }
  if (P.tunnel) {   // THE TUNNEL (TUNNEL): its near mouth opened in front of DUST FEELER's own mounds, its far mouth on another hex outside the ring, and the way between: a long heave of churned earth
    const Q = P.tunnel, ends = [Q.near, Q.far], dx = Q.far[0] - Q.near[0], dz = Q.far[1] - Q.near[1], D = Math.hypot(dx, dz), e = [dx / D, dz / D];
    const heap = std(dirt(512, 15, 44, [124, 98, 67], [98, 76, 50], 4), { side: T.DoubleSide, bumpScale: 0.07 }), skin = (pos, k) => { const g = new T.BufferGeometry(), uv = []; for (let i = 0; i < pos.length; i += 3) uv.push((pos[i] + pos[i + 1] * 0.6) / k, -(pos[i + 2] + pos[i + 1] * 0.4) / k); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); soften(g);
      const me = new T.Mesh(g, heap); props.add(me); return me; };
    ends.forEach(([x, z, r], i) => { const pts = ragged(x, z, r, 26, 0.05), s = i ? -1 : 1; pit(pts, x, z, r * 2.2, [e[0] * s * 1.1, e[1] * s * 1.1], 0.2);
      // the heaped rim: a ring of dirt, higher and lower round it
      const n = 40, K = 10, pos = [], hs = []; for (let a = 0; a < n; a++) hs.push(0.85 + 0.22 * Math.sin(a / n * TAU * 3 + i * 2) + 0.16 * Math.sin(a / n * TAU * 7 + 1) + 0.16 * R()); const P3 = (a, k) => { const A = a / n * TAU, t = k / K, q = pts[Math.floor((a % n) / n * 26) % 26], rr = r * (0.95 + 0.95 * t), h = r * 0.4 * hs[a % n] * (t < 0.28 ? sm(t / 0.28) : 1 - sm((t - 0.28) / 0.72)), j = 0.03 * r * Math.sin(a * 7 + k * 5); return [x + Math.cos(A) * (rr + j), Math.max(0.005, h) - (k === 0 ? 0.03 : 0), z + Math.sin(A) * (rr + j)]; };
      for (let a = 0; a < n; a++) for (let k = 0; k < K; k++) { const p = P3(a, k), b2 = P3(a + 1, k), c = P3(a, k + 1), f = P3(a + 1, k + 1); pos.push(...p, ...b2, ...c, ...b2, ...f, ...c); }
      skin(pos, 3);
      for (let k = 0; k < 90; k++) { const a = R() * TAU, d = r * (1.0 + 0.95 * R()), s2 = r * (0.035 + 0.16 * R() * R() * R()), m = clod(s2, null, 0.8); m.position.set(x + Math.cos(a) * d, r * 0.4 * (1 - sm((d / r - 1.2) / 0.7)) + s2 * 0.2, z + Math.sin(a) * d); props.add(m); } });
    // the way: a hump along the line, its back split, clods along it
    const a0 = Q.near[2] * 1.4, a1 = D - Q.far[2] * 1.4, N = 46, K = 8, hw = Q.way[0], hh = Q.way[1], pos = [], jit = []; for (let i = 0; i <= N; i++) jit.push([1 + 0.1 * Math.sin(i * 0.5) + 0.05 * R(), 0.95 + 0.16 * Math.sin(i * 0.42 + 2) + 0.05 * R(), 0.05 * Math.sin(i * 0.3)]);
    const P3 = (i, k) => { const t = i / N, u = a0 + (a1 - a0) * t, j = jit[i], s = k / K * 2 - 1, w = hw * j[0] * s, h = hh * j[1] * Math.pow(Math.max(0, 1 - s * s), 0.8) * (Math.abs(s) < 0.13 ? 0.8 : 1), bow = (Q.way[2] || 0) * Math.sin(PI * t) + j[2]; return [Q.near[0] + e[0] * u - e[1] * (w + bow), h + 0.004, Q.near[1] + e[1] * u + e[0] * (w + bow)]; };
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const p = P3(i, k), b2 = P3(i + 1, k), c = P3(i, k + 1), f = P3(i + 1, k + 1); pos.push(...p, ...b2, ...c, ...b2, ...f, ...c); }
    skin(pos, 3);
    for (let k = 0; k < 60; k++) { const p = P3(Math.floor(R() * N), Math.floor(R() * K)), s = 0.03 + 0.09 * R() * R(), m = clod(s, null, 0.8); m.position.set(p[0] + (R() - 0.5) * 0.3, p[1] + s * 0.2, p[2] + (R() - 0.5) * 0.3); props.add(m); }
    litter(0, 0, Q.litter); info.ends = ends; info.e = e; }

  // THE FLOOR, with the holes cut in it (its coordinates: x, and up the picture -z), running on to the horizon
  { const sh = new T.Shape([[-120, -120], [120, -120], [120, 120], [-120, 120]].map(p => new T.Vector2(...p))); holes.forEach(h => sh.holes.push(new T.Path(h.map(([x, z]) => new T.Vector2(x, -z)))));
    floor.geometry = new T.ShapeGeometry(sh); floor.scale.setScalar(1); earth.repeat.set(1, 1); const uv = floor.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / TILE, uv.getY(i) / TILE); floor.material = std(earth, { bumpScale: 0.04 }); }
  glowUnder.visible = false; glowUnder.scale.setScalar(0);
  const setCol = (G, on) => G.traverse(m => { if (m.material) m.material.colorWrite = on; });
  return { under: () => { setCol(props, false); setCol(rockG, false); props.renderOrder = -1; },
    layers: inf => { if (P.impact) inf.mouth = P.impact.concat(info.axis).map(q => +q.toFixed(2)); const vis = []; scene.children.forEach(c => { if (c.isLight) return; vis.push([c, c.visible]); c.visible = false; }); const L = { info };
      nearG.visible = true; L.near = grab(); nearG.visible = false;
      if (rockG.children.length) { setCol(rockG, true); rockG.visible = props.visible = true; L.rock = grab(); rockG.visible = props.visible = false; }
      vis.forEach(([c, v]) => { c.visible = v; }); nearG.visible = false; return L; } };
}

// BULLDOZE (the new DUSTJAW, No. 967): light behind him, billows of dust off both sides of his hood, the clods thrown up over them, grit streaking at the lens
function PLOW_FX(o, g, HIT) {
  const { W, H, R, cv, model, pr, P, EARTH } = o, TAU = 2 * Math.PI, s = Math.sin(P.yaw), c = Math.cos(P.yaw), at = (f, d, y) => pr([s * f + c * d, y, c * f - s * d]);
  GROUND_DIM(g, W, H, HIT[0], HIT[1], 150, 470);
  { const b = cv(), G = b.getContext('2d'), m = at(-0.6, 0, 1.1); for (let i = 0; i < 46; i++) { const a = R() * TAU, w = 0.012 + 0.05 * R() * R(), L = 220 + R() * 330, gr = G.createRadialGradient(m[0], m[1], 50, m[0], m[1], L); gr.addColorStop(0, 'rgba(255,226,170,' + (0.1 + 0.22 * R()) + ')'); gr.addColorStop(1, 'rgba(226,178,110,0)'); G.fillStyle = gr; G.beginPath(); G.moveTo(m[0], m[1]); G.lineTo(m[0] + Math.cos(a - w) * L, m[1] + Math.sin(a - w) * L); G.lineTo(m[0] + Math.cos(a + w) * L, m[1] + Math.sin(a + w) * L); G.fill(); }
    const gl = G.createRadialGradient(m[0], m[1], 30, m[0], m[1], 260); gl.addColorStop(0, 'rgba(255,224,164,0.55)'); gl.addColorStop(1, 'rgba(200,150,90,0)'); G.fillStyle = gl; G.fillRect(0, 0, W, H); G.globalCompositeOperation = 'destination-out'; G.drawImage(model, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(2px)'; g.drawImage(b, 0, 0); g.restore(); }
  const du = cv(), d = du.getContext('2d'); for (let i = 0; i < 90; i++) { const sd = i % 2 ? 1 : -1, f = 1.5 - 3.2 * R(), q = at(f, sd * (0.75 + 0.5 * R() + 0.25 * Math.max(0, -f)), 0.05 + 0.75 * R() * R()); GROUND_PUFF(d, R, q[0], q[1], 16 + R() * 34, 0.3 * (0.5 + 0.8 * R()), GROUND_LIT, GROUND_DK); }
  d.globalCompositeOperation = 'destination-out'; d.filter = 'blur(4px)'; d.drawImage(model, 0, 0); d.filter = 'none'; g.save(); g.filter = 'blur(1.2px)'; g.drawImage(du, 0, 0); g.restore();
  if (EARTH.near) g.drawImage(EARTH.near, 0, 0);
  const gr = cv(), G = gr.getContext('2d'); G.lineCap = 'round'; for (let i = 0; i < 90; i++) { const sd = R() < 0.5 ? -1 : 1, f = -0.6 + 2 * R(), dd = sd * (0.75 + 1.3 * R()), h = R() * 1.2, p = at(f + 0.35, dd * 1.15, h), q = at(f, dd, h * 0.75), z = G.createLinearGradient(p[0], p[1], q[0], q[1]); z.addColorStop(0, 'rgba(255,232,186,' + (0.4 + 0.5 * R()) + ')'); z.addColorStop(1, 'rgba(214,170,106,0)'); G.strokeStyle = z; G.lineWidth = 0.7 + R() * 1.6; G.beginPath(); G.moveTo(p[0], p[1]); G.lineTo(q[0], q[1]); G.stroke(); }
  G.globalCompositeOperation = 'destination-out'; G.drawImage(model, 0, 0); g.drawImage(gr, 0, 0);
}
// A BILLOW OF DUST: lumps piled round a spot, each lit on the side the light comes from (up and to the right) and falling away to shade
function GROUND_PUFF(G, R, x, y, r, a, lit, dk) {
  const n = 9; for (let i = 0; i < n; i++) { const t = R() * 2 * Math.PI, d = r * 0.6 * Math.sqrt(R()), q = r * (0.32 + 0.42 * R()), cx = x + Math.cos(t) * d, cy = y + Math.sin(t) * d * 0.72, gr = G.createRadialGradient(cx + q * 0.3, cy - q * 0.38, q * 0.05, cx, cy, q);
    gr.addColorStop(0, 'rgba(' + lit + ',' + a + ')'); gr.addColorStop(0.5, 'rgba(' + dk + ',' + a * 0.62 + ')'); gr.addColorStop(1, 'rgba(' + dk + ',0)'); G.fillStyle = gr; G.beginPath(); G.arc(cx, cy, q, 0, 2 * Math.PI); G.fill(); } }
const GROUND_LIT = '240,208,154', GROUND_DK = '126,92,54';

// what lies outside the light: darker toward the card's edges, so the middle holds the eye
function GROUND_DIM(g, W, H, x, y, r0, r1) { g.save(); g.globalCompositeOperation = 'multiply'; const v = g.createRadialGradient(x, y, r0, x, y, r1); v.addColorStop(0, '#fff0d6'); v.addColorStop(1, '#4a3626'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.restore(); }

// ---------- FROM UNDER on a Brawler card (DUSTJAW): dust boiling up out of the broken floor round it, streaks of grit flung out from where it came up, and the clods at the lens.
// Called by BRAWLER before the glass breaks.
function FROM_UNDER(o, g, HIT) {
  const { W, H, R, cv, model, pr, P, EARTH } = o, Q = P.burst, PI = Math.PI, TAU = 2 * PI, c0 = pr([0, 0, 0]);
  const at = (a, r, y) => pr([Math.cos(a) * r, y || 0, Math.sin(a) * r]);
  // the ground round it darker, and out of the hole a burst of sunlit dust, brightest just behind its head: rays of it past the card's edges
  { GROUND_DIM(g, W, H, HIT[0], HIT[1] + 40, 120, 430);
    const sh = cv(), sG = sh.getContext('2d'), [hx, hy, hr] = Q.out[0]; sG.drawImage(model, 0, 0); sG.globalCompositeOperation = 'source-atop'; const ng = sG.createRadialGradient(hx, hy, hr * 0.9, hx, hy, hr * 1.9); ng.addColorStop(0, 'rgba(34,12,6,0)'); ng.addColorStop(0.1, 'rgba(34,12,6,0.62)'); ng.addColorStop(1, 'rgba(34,12,6,0.12)'); sG.fillStyle = ng; sG.fillRect(0, 0, W, H); g.drawImage(sh, 0, 0);   // (its neck in its head's shadow)
   
    const b = cv(), G = b.getContext('2d'), m = [(HIT[0] + c0[0]) / 2, (HIT[1] * 0.7 + c0[1] * 0.3)]; for (let i = 0; i < Q.rays; i++) { const a = R() * TAU, w = 0.012 + 0.05 * R() * R(), L = 190 + R() * 330, gr = G.createRadialGradient(m[0], m[1], 60, m[0], m[1], L); gr.addColorStop(0, 'rgba(255,226,170,' + (0.12 + 0.26 * R()) + ')'); gr.addColorStop(1, 'rgba(226,178,110,0)'); G.fillStyle = gr; G.beginPath(); G.moveTo(...m); G.arc(m[0], m[1], L, a - w, a + w); G.closePath(); G.fill(); }
    const gl = G.createRadialGradient(m[0], m[1], 40, m[0], m[1], 260); gl.addColorStop(0, 'rgba(255,224,164,0.6)'); gl.addColorStop(0.5, 'rgba(226,176,108,0.24)'); gl.addColorStop(1, 'rgba(200,150,90,0)'); G.fillStyle = gl; G.fillRect(0, 0, W, H);
    G.globalCompositeOperation = 'destination-out'; G.drawImage(model, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(2px)'; g.drawImage(b, 0, 0); g.restore(); }
  // the dust: along the broken ring, thickest at its far side and its ends, never over its head
  const du = cv(), d = du.getContext('2d'); for (let i = 0; i < Q.dust; i++) { const a = R() * TAU, r = Q.plates.r[0] + 0.2 + R() * 1.7, p = at(a, r, R() * 0.9 * R()); GROUND_PUFF(d, R, p[0], p[1], 14 + R() * 40, Q.dustA * (0.6 + 0.8 * R()), GROUND_LIT, GROUND_DK); }
  d.globalCompositeOperation = 'destination-out'; d.filter = 'blur(5px)'; d.drawImage(model, 0, 0); d.filter = 'none'; g.save(); g.filter = 'blur(1.2px)'; g.drawImage(du, 0, 0); g.restore();
  // grit flung out from the hole: streaks, brighter at their heads
  const gr = cv(), G = gr.getContext('2d'); G.lineCap = 'round'; for (let i = 0; i < Q.grit; i++) { const a = R() * TAU, r = 0.7 + R() * 2.6, h = R() * 1.8, p = at(a, r, h), q = at(a, r * 0.8, h * 0.72), s = G.createLinearGradient(p[0], p[1], q[0], q[1]); s.addColorStop(0, 'rgba(255,232,186,' + (0.5 + 0.5 * R()) + ')'); s.addColorStop(1, 'rgba(214,170,106,0)'); G.strokeStyle = s; G.lineWidth = 0.7 + R() * 1.6; G.beginPath(); G.moveTo(...p); G.lineTo(...q); G.stroke(); }
  G.globalCompositeOperation = 'destination-out'; G.drawImage(model, 0, 0); g.drawImage(gr, 0, 0);
  g.save(); g.filter = 'blur(2px)'; g.drawImage(EARTH.near, 0, 0); g.restore();
  // a little dust in front of the foot of it, where it comes out of the hole
  { const f = cv(), G2 = f.getContext('2d'); for (let i = 0; i < 16; i++) { const a = R() * TAU, p = at(a, 0.5 + R() * 0.45, 0.1 + 0.25 * R()); if (p[1] < c0[1] - 20) continue; GROUND_PUFF(G2, R, p[0], p[1], 16 + R() * 16, Q.dustA * 0.7, GROUND_LIT, GROUND_DK); } g.save(); g.filter = 'blur(1.5px)'; g.drawImage(f, 0, 0); g.restore(); }
}
// and after the glass has broken: its head and the bend of its neck are through it (P.burst.out: circles [x, y, r] on the picture, inside which the follower is drawn whole, over the glass), their
// shadow falling on the glass behind them
function UP_THROUGH(o, g) {
  const { W, H, cv, model, P } = o, c = cv(), G = c.getContext('2d'); G.fillStyle = '#000'; (P.out || P.burst.out).forEach(([x, y, r]) => { const gr = G.createRadialGradient(x, y, r * 0.92, x, y, r); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); G.fillStyle = gr; G.beginPath(); G.arc(x, y, r, 0, 2 * Math.PI); G.fill(); });
  G.globalCompositeOperation = 'source-in'; G.drawImage(model, 0, 0); const s = cv(), S = s.getContext('2d'); S.filter = 'blur(13px)'; S.drawImage(c, 0, 0); S.filter = 'none'; S.globalCompositeOperation = 'source-in'; S.fillStyle = '#0a0603'; S.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.85; g.drawImage(s, 4, 18); g.restore(); g.drawImage(c, 0, 0);
}

// ---------- A GROUND MAGE'S PICTURE (the Mage style: a tilted camera, the follower charged, its element at the front of the card), ADOBE with BOULDER: the boulder has just come down and the ground
// quakes round it. An Earthquake attack: rock, dust and cracks; the one light is ADOBE's own, its core's, between its bricks.
function QUAKE_MAGE(o) {
  const { W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, heart, EARTH } = o, PI = Math.PI, TAU = 2 * PI, Q = P.quake, I = EARTH.info;
  const out = cv(), g = out.getContext('2d'), C = a => 'rgba(222,178,112,' + a + ')', Cw = a => 'rgba(255,238,204,' + a + ')', A = a => 'rgba(255,186,92,' + a + ')';
  const rad = (G, x, y, r, st) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); st.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, st) => { G.fillStyle = rad(G, x, y, r, st); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const mask = (src, blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(src, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  // 1. far: the haze over the plain
  const ws = cv(450, 630), wm = cv(450, 630), hz = hzAt(W / 2); { let s = 7; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647; _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.fillStyle = '#1a1109'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, hz); g.rotate(slope); g.drawImage(ws, -382, -(hz + 80), 765, hz + 82); g.drawImage(wm, -382, -(hz + 80), 765, hz + 82); g.restore();
  g.save(); g.translate(W / 2, hz); g.rotate(slope); { const lh = g.createLinearGradient(0, -90, 0, 60); lh.addColorStop(0, 'rgba(122,88,51,0)'); lh.addColorStop(0.6, 'rgba(150,110,66,0.8)'); lh.addColorStop(1, '#7a5833'); g.fillStyle = lh; g.fillRect(-W, -90, 2 * W, 150); } g.restore();
  // 2. the floor and what the boulder did to it, darker toward the card's edges; a line of light along the horizon
  g.drawImage(floorCv, 0, 0); GROUND_DIM(g, W, H, pr(I.rock)[0] - 60, pr(I.rock)[1] + 20, 130, 420);
  g.save(); g.translate(W / 2, hz); g.rotate(slope); g.globalCompositeOperation = 'lighter'; for (const [h, a] of [[26, 0.16], [8, 0.2], [2, 0.4]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, C(0)); lb.addColorStop(0.5, h < 4 ? Cw(a) : C(a)); lb.addColorStop(1, C(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); } g.restore();
  // 3. ADOBE, charged: its core's light swelling out between its bricks and warming the dust round it, grit shaken loose and hanging round it
  g.save(); g.globalAlpha = 0.7; g.drawImage(mask(model, 13, '#0c0703'), 0, 5); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(mask(model, 24, '#c98a3c'), 0, 0); g.globalAlpha = 0.5; g.drawImage(mask(model, 5, '#e8b468'), 0, 0); g.restore();
  g.drawImage(model, 0, 0);
  g.save(); g.globalCompositeOperation = 'lighter'; blob(g, heart[0], heart[1], 120, [[0, A(0.2)], [0.5, A(0.07)], [1, A(0)]]); g.restore();
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, Al = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3], edges = []; for (let y = 2; y < H - 2; y += 3) for (let x = 2; x < W - 2; x += 3) if (Al(x, y) > 120 && (Al(x - 4, y) < 40 || Al(x + 4, y) < 40 || Al(x, y - 4) < 40)) edges.push([x, y]);
  const bit = (G, x, y, r) => { const n = 5, ph = R() * TAU, pts = []; for (let k = 0; k < n; k++) { const t = ph + k / n * TAU, q = r * (0.7 + 0.5 * R()); pts.push([x + Math.cos(t) * q, y + Math.sin(t) * q * 0.85]); } G.fillStyle = ['#8d6f48', '#c39f6a', '#5e452b'][Math.floor(R() * 3)]; G.beginPath(); pts.forEach(([X, Y], k) => k ? G.lineTo(X, Y) : G.moveTo(X, Y)); G.closePath(); G.fill(); G.strokeStyle = 'rgba(255,226,170,0.7)'; G.lineWidth = 0.7; G.beginPath(); G.moveTo(...pts[0]); G.lineTo(...pts[1]); G.lineTo(...pts[2]); G.stroke(); };
  for (let i = 0; i < Q.shaken; i++) { const e = edges[Math.floor(R() * edges.length)], a = Math.atan2(e[1] - heart[1], e[0] - heart[0]) + (R() - 0.5) * 0.6, L = 6 + R() * 34; bit(g, e[0] + Math.cos(a) * L, e[1] + Math.sin(a) * L, 1.2 + R() * 3.4); }
  // 4. THE FOCUS: the boulder. Its way down (streaks of dust hanging in the air above it), the dust thrown out round it behind and in front, the shock running out over the floor
  const [bx, bz] = Q.at, c = pr(I.rock), rp = (() => { const q = pr([I.rock[0], I.rock[1] + I.rockR, I.rock[2]]); return Math.hypot(q[0] - c[0], q[1] - c[1]); })(), ringAt = (a, r, y) => pr([bx + Math.cos(a) * r, y || 0, bz + Math.sin(a) * r]), cd = Math.atan2(P.cam.pos[2] - bz, P.cam.pos[0] - bx);
  { const tr = cv(), t = tr.getContext('2d'), sd = [-up[1], up[0]]; t.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const s = (R() * 2 - 1), w = rp * 0.92 * s, l0 = rp * Math.sqrt(1 - s * s * 0.8) * 0.8, L = 90 + R() * 260, x0 = c[0] + sd[0] * w + up[0] * l0, y0 = c[1] + sd[1] * w + up[1] * l0, x1 = x0 + up[0] * L, y1 = y0 + up[1] * L, gr = t.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, C(0.3 + 0.3 * R())); gr.addColorStop(1, C(0)); t.strokeStyle = gr; t.lineWidth = R() < 0.25 ? 5 + R() * 9 : 0.8 + R() * 2; t.globalAlpha = t.lineWidth > 4 ? 0.35 : 1; t.beginPath(); t.moveTo(x0, y0); t.lineTo(x1, y1); t.stroke(); }
    t.globalAlpha = 1; t.globalCompositeOperation = 'destination-out'; t.globalAlpha = 0.75; t.drawImage(model, 0, 0); g.save(); g.filter = 'blur(1.2px)'; g.drawImage(tr, 0, 0); g.restore(); }
  const puffs = (n, half, r0, r1, sz, al, hi) => { const du = cv(), d = du.getContext('2d'); for (let i = 0; i < n; i++) { const a = cd + (half ? 0 : PI) + (R() - 0.5) * PI * 1.05, p = ringAt(a, r0 + (r1 - r0) * R(), hi * R() * R()); GROUND_PUFF(d, R, p[0], p[1], sz * (0.5 + R()), al * (0.6 + 0.6 * R()), GROUND_LIT, GROUND_DK); } return du; };
  { const bk = puffs(Q.dust[0], false, I.rockR * 1.0, I.rockR * 2.1, 40, 0.34, 1.3), b = bk.getContext('2d'); b.globalCompositeOperation = 'destination-out'; b.globalAlpha = 0.65; b.drawImage(model, 0, 0); g.save(); g.filter = 'blur(1.5px)'; g.drawImage(bk, 0, 0); g.restore(); }
  g.save(); g.globalAlpha = 0.55; g.drawImage(mask(EARTH.rock, 7, '#0c0703'), 0, 3); g.restore(); g.drawImage(EARTH.rock, 0, 0);
  g.save(); g.filter = 'blur(1.5px)'; g.drawImage(puffs(Q.dust[1], true, I.rockR * 1.05, I.rockR * 2.0, 30, 0.26, 0.45), 0, 0); g.restore();
  // grit flung out low over the floor, and the clods at the lens
  g.save(); g.lineCap = 'round'; for (let i = 0; i < Q.grit; i++) { const a = R() * TAU, r = I.rockR * (1.1 + 1.9 * R()), h = R() * 1.1, p = ringAt(a, r, h), q = ringAt(a, r * 0.84, h * 0.7), s = g.createLinearGradient(p[0], p[1], q[0], q[1]); if (Al(p[0], p[1]) > 40 || Math.hypot(p[0] - c[0], p[1] - c[1]) < rp * 1.02) continue; s.addColorStop(0, Cw(0.5 + 0.5 * R())); s.addColorStop(1, C(0)); g.strokeStyle = s; g.lineWidth = 0.7 + R() * 1.7; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } g.restore();
  g.save(); g.filter = 'blur(2.2px)'; g.drawImage(EARTH.near, 0, 0); g.restore();
  // 5. the grade
  g.fillStyle = rad(g, W * 0.5, H * 0.34, H * 0.72, [[0.45, 'rgba(0,0,0,0)'], [1, 'rgba(8,5,2,0.7)']]); g.fillRect(0, 0, W, H);
  const lg = g.createLinearGradient(0, H * 0.6, 0, H); lg.addColorStop(0, 'rgba(10,6,3,0)'); lg.addColorStop(1, 'rgba(10,6,3,0.72)'); g.fillStyle = lg; g.fillRect(0, H * 0.6, W, H * 0.4);
  info.rock = c.map(Math.round).concat(Math.round(rp)); return { png: out.toDataURL('image/png'), info };
}

// ---------- TUNNEL on a Technician card (DUST FEELER): the two mouths open, a low dusty light coming up out of each (the same light at both ends, so they read as one way through), grit rising in it
function TUNNEL_FX(o, g, front) {
  const { W, H, R, cv, floorCv, pr, P, up, EARTH } = o, PI = Math.PI, TAU = 2 * PI, I = EARTH.info;
  const mouth = ([x, z, r], k) => { const p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; p.push(pr([x + Math.cos(a) * r * k, 0.02, z + Math.sin(a) * r * k])); } return p; }, path = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  if (!front) { const m0 = pr([I.ends[0][0], 0, I.ends[0][1]]); GROUND_DIM(g, W, H, m0[0], m0[1], 110, 380);
    I.ends.forEach(E => { g.save(); path(mouth(E, 1.7)); g.clip(); g.drawImage(floorCv, 0, 0); GROUND_DIM(g, W, H, m0[0], m0[1], 110, 380); g.restore(); });
    { const [n, f] = I.ends, w = P.tunnel.way[0] * 1.5, q = [[n, -w], [f, -w], [f, w], [n, w]].map(([p, d]) => pr([p[0] - I.e[1] * d, 0, p[1] + I.e[0] * d])); g.save(); path(q); g.clip(); g.drawImage(floorCv, 0, 0); GROUND_DIM(g, W, H, m0[0], m0[1], 110, 380); g.restore(); }   // (the ring's light on the floor does not run over the open mouths)
    I.ends.forEach((E, k) => { const u = k ? -1 : 1, p = mouth(E, 0.8), m = pr([E[0] + I.e[0] * u * E[2] * 0.55, -E[2] * 0.6, E[1] + I.e[1] * u * E[2] * 0.55]), c = pr([E[0], 0, E[1]]), rr = Math.hypot(p[0][0] - c[0], p[0][1] - c[1]) * 1.0; g.save(); path(mouth(E, 0.98)); g.clip(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(m[0], m[1], 0, m[0], m[1], rr); gr.addColorStop(0, 'rgba(255,190,104,' + P.tunnel.light + ')'); gr.addColorStop(0.5, 'rgba(214,142,66,' + P.tunnel.light * 0.4 + ')'); gr.addColorStop(1, 'rgba(180,120,56,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); });
    return; }
  I.ends.forEach((E, k) => { if (P.tunnel.shaft[k] <= 0) return; const p = mouth(E, 0.86), xs = p.map(q => q[0]), lo = p[xs.indexOf(Math.min(...xs))], hi = p[xs.indexOf(Math.max(...xs))], L = P.tunnel.shaft[k], c = cv(), G = c.getContext('2d'), m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2], gr = G.createLinearGradient(m[0], m[1], m[0] + up[0] * L, m[1] + up[1] * L);
    gr.addColorStop(0, 'rgba(255,214,146,0.42)'); gr.addColorStop(0.4, 'rgba(232,184,116,0.17)'); gr.addColorStop(1, 'rgba(222,170,100,0)'); G.fillStyle = gr; G.beginPath(); G.moveTo(...lo); G.lineTo(lo[0] + up[0] * L - 6, lo[1] + up[1] * L); G.lineTo(hi[0] + up[0] * L + 6, hi[1] + up[1] * L); G.lineTo(...hi); G.closePath(); G.fill(); g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(5px)'; g.drawImage(c, 0, 0); g.restore();
    for (let i = 0; i < 26; i++) { const t = R(), q = [lo[0] + (hi[0] - lo[0]) * t, lo[1] + (hi[1] - lo[1]) * t], d = R() * L * 0.9, r = 0.7 + R() * 1.7; g.fillStyle = 'rgba(255,230,184,' + (0.85 * (1 - d / L)) + ')'; g.beginPath(); g.arc(q[0] + up[0] * d, q[1] + up[1] * d, r, 0, TAU); g.fill(); } });
  const du = cv(), d = du.getContext('2d'); I.ends.forEach(([x, z, r], k) => { for (let i = 0; i < P.tunnel.dust; i++) { const a = R() * TAU, q = pr([x + Math.cos(a) * r * 1.9, R() * 0.2, z + Math.sin(a) * r * 1.9]); if (!k) continue; GROUND_PUFF(d, R, q[0], q[1], (k ? 20 : 13) * (0.6 + 0.7 * R()), 0.12, GROUND_LIT, GROUND_DK); } }); g.save(); g.filter = 'blur(1.5px)'; g.drawImage(du, 0, 0); g.restore();
}
