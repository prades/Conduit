// HYDRA STONE, the water Brawler (the owner, 2026-11-29: "It's called Hydra Stone"). APPROVED (the owner, 2026-11-29, of round 4: "2 is fine"): draft 2, design(2), form 9932 (job waterX2): the swept swirl arms flat on the floor. Draft 1 (9931, the stubby
// rim arms) is kept beside it for the record. Designed, not built: nothing in the game loads this file; docs/WATER-LINE.md is its canonical document. The form numbers
// 9931/9932 and the job ids are the drafts' own, not the game's. Its colours, size and idle motion are the agent's, still to be confirmed.
// THE WATER BRAWLER, round 4 (the owner on round 3: "Absolutely, his arms do not come off of the ground. And there should be some foam in the middle that will make it to where the shards have separation from the middle, and make the shards just a little bit more bluer than the rest of the creature."). Before it, round 3 (the owner, 2026-11-28, on round 2: "No, you're gonna have to have some little arms that are part of his form coming out. This looks
// too. Formal. The shards coming out of them should not be so spiky and uniform either."). PICTURES ONLY, not in the game: put into a served copy of
// dist/view3d.js by render.js (the file on disk untouched). Still the Rift Mimic's construction (forms6.js groundBlob: the liquid lump, flat underneath, its finish,
// S 1.3), now irregular and off-centre, with little arms of the same water growing out of it and three chunky, rough-cut blue crystals.
// Round 4: the arms lie flat on the floor (they sway only sideways), white foam at the centre, the three crystals all in the foam and a little deeper blue than the body.
// Draft 1 (9931, waterX1): three short stubby arms from the rim. Draft 2 (9932, waterX2, APPROVED): the swirl's long swept arms. Colours, sizes and motion are the
// agent's proposals; the action pose is a placeholder (it flattens, as the Mimic's does), not a move.
(function () {
  const WATER = '#2f8cff';
  const waterMat = () => { const m = new T.MeshStandardMaterial({ color: 0x1a4fa8, emissive: new T.Color(WATER).multiplyScalar(0.3), emissiveIntensity: 1.0, metalness: 0.2, roughness: 0.08 }); m.envMapIntensity = 1.5; return m; };
  const CX = 0.16, CZ = -0.1;   // the swirl's eye, off centre (unit sphere space)
  // the body: groundBlob's sphere, flat underneath; an uneven rim; spiral ridges round an off-centre eye, turning
  function body(R, flat, mat) {
    const ax = 1.15, ay = flat, az = 1.1, ARMS = 3, TWIST = 3.0;
    const geo = new T.SphereGeometry(1, 64, 36), base = geo.attributes.position.array.slice(), p = geo.attributes.position, m = new T.Mesh(geo, mat);
    m.wobble = (t, act) => { const ac = act || 0, sq = Math.sin(1.6 * t), spin = -1.6 * t / ARMS;
      for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], a0 = Math.atan2(x, z);
        const ex = x - CX, ez = z - CZ, a = Math.atan2(ex, ez), r = Math.hypot(ex, ez);
        const ridge = Math.cos(ARMS * (a - spin) + TWIST * r * Math.PI + 0.6 * Math.sin(2 * a));   // uneven arms of the swirl
        const eye = Math.exp(-r * r / 0.04);
        const rim = 1 + 0.09 * Math.sin(2 * a0 + 1) + 0.06 * Math.sin(3 * a0 - 2) + 0.035 * Math.sin(5 * a0 + 0.5) + 0.02 * Math.sin(1.6 * t + 4 * a0);   // a lumpy, living edge
        const kH = 1 + 0.5 * ridge * Math.min(1, r * 2.4) - 0.65 * eye + 0.15 * Math.sin(a0 + 0.7);
        p.setXYZ(i, x * R * ax * rim * (1 + 0.14 * ac), Math.max(0, y) * R * ay * kH * (1 + 0.06 * sq - 0.3 * ac), z * R * az * rim * (1 + 0.14 * ac)); }
      p.needsUpdate = true; geo.computeVertexNormals(); };
    m.wobble(0.9); m.dims = [R * ax, R * ay, R * az]; return m;
  }
  // foam streaks on the ridges, so the swirl reads from the battle camera
  function streaks(R, ax, ay, n) {
    const g = G(), mat = new T.MeshStandardMaterial({ color: 0x9fd2ff, emissive: 0x2f8cff, emissiveIntensity: 0.25, roughness: 0.1, metalness: 0.1 });
    for (let k = 0; k < n; k++) { const N = 50, M2 = 6, pos = [], idx = [], len = [0.75, 0.55, 0.65][k % 3];
      for (let i = 0; i <= N; i++) { const s = i / N, q = 0.1 + len * s, A = k * TAU / n + 0.4 * k - 3.0 * Math.PI * q / 3, ux = CX + q * Math.sin(A), uz = CZ + q * Math.cos(A), d = Math.min(0.98, Math.hypot(ux, uz));
        const y = 0.03 + R * ay * Math.sqrt(1 - d * d) * (1 + 0.5 * Math.min(1, q * 2.4) - 0.65 * Math.exp(-q * q / 0.04)) + 0.012, w = 0.045 * R * Math.sin(Math.PI * Math.min(1, s * 1.1)) + 0.004;
        const x = ux * R * ax, z = uz * R * 1.1, nx = Math.sin(A + PI / 2), nz = Math.cos(A + PI / 2);
        for (let j = 0; j < M2; j++) { const ph = j / M2 * TAU, c = Math.cos(ph), sn = Math.sin(ph); pos.push(x + nx * c * w, y + Math.max(0, sn) * 0.02 - Math.max(0, -sn) * 0.02, z + nz * c * w); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < M2; j++) { const a = i * M2 + j, b2 = i * M2 + (j + 1) % M2; idx.push(a, a + M2, b2, b2, a + M2, b2 + M2); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); g.add(new T.Mesh(geo, mat)); }
    return g;
  }
  // a little arm of water: a tapered tube along a curve, its base sunk in the body, a rounded tip (same material as the body: it is part of it)
  function limb(pts, r0, r1, mat) {
    const curve = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], q[2]))), N = 36, M2 = 12, pos = [], idx = [];
    const fr = curve.computeFrenetFrames(N, false);
    for (let i = 0; i <= N; i++) { const s = i / N, P = curve.getPointAt(s), r = (r0 + (r1 - r0) * s) * (1 - 0.15 * Math.pow(s, 4)) * (1 + 0.08 * Math.sin(s * 9)), Nn = fr.normals[i], Bn = fr.binormals[i];
      for (let j = 0; j < M2; j++) { const ph = j / M2 * TAU, c = Math.cos(ph), sn = Math.sin(ph); pos.push(P.x + (Nn.x * c + Bn.x * sn) * r, Math.max(0.004, P.y + (Nn.y * c + Bn.y * sn) * r * 0.45), P.z + (Nn.z * c + Bn.z * sn) * r); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M2; j++) { const a = i * M2 + j, b2 = i * M2 + (j + 1) % M2; idx.push(a, a + M2, b2, b2, a + M2, b2 + M2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const g = G(); g.add(new T.Mesh(geo, mat)); const tip = new T.Mesh(new T.SphereGeometry(r1 * 0.92, 16, 10), mat), e = curve.getPointAt(1); tip.position.copy(e); tip.scale.y = 0.5; g.add(tip);
    g.tipAt = e; return g;
  }
  // a chunky rough-cut crystal: a few-sided prism, uneven sides, its top sliced off at a slant (a blunt or broken end), every vertex nudged
  let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  function chunk(w, h, sides, slant, s0) {
    seed = s0; const geo = new T.CylinderGeometry(w * 0.62, w, h, sides, 1), p = geo.attributes.position, jit = [];
    for (let k = 0; k <= sides; k++) jit.push([0.75 + 0.5 * rnd(), rnd()]);
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), k = Math.round(((a / TAU) % 1 + 1) % 1 * sides) % sides, J = jit[k];
      x *= J[0]; z *= J[0];
      if (y > 0) { y += slant * h * x / w + 0.12 * h * (J[1] - 0.5); x *= 0.85; z *= 0.85; }   // the sliced, uneven top
      p.setXYZ(i, x, y + h / 2, z); }
    geo.computeVertexNormals();
    const mat = new T.MeshStandardMaterial({ color: 0x0b33e8, emissive: 0x0828c8, emissiveIntensity: 0.5, metalness: 0.15, roughness: 0.15, flatShading: true });
    const g = G(), m = new T.Mesh(geo, mat); g.add(m);
    const tip = new T.Mesh(new T.ConeGeometry(w * 0.45, h * 0.16, sides), mat); tip.position.set(w * 0.1, h + h * 0.02, 0); tip.rotation.z = -slant * 0.8; g.add(tip);   // a short broken point on top
    return g;
  }
  function design(kind) {
    const g = G(), b = G(); g.add(b); b.scale.setScalar(1.3);
    const R = 0.8, mat = waterMat(), mass = body(R, 0.2, mat); mass.position.y = 0.03; b.add(mass);
    const st = streaks(R, 1.15, 0.2, 3); b.add(st);
    const arms = [], cr = [];
    const ex = CX * R * 1.15, ez = CZ * R * 1.1;   // the eye in the body's space
    if (kind === 1) {
      // round 3's three short stubby arms reaching out from the rim, unevenly spaced, now lying flat on the floor; the front one bends sideways along it
      const A = [[0.45, 0.8, 0, 0.13, 0.085], [2.5, 0.55, 0, 0.11, 0.075], [4.3, 0.7, 0.5, 0.13, 0.08]];
      for (const [ang, len, curl, r0, r1] of A) { const dx = Math.sin(ang), dz = Math.cos(ang), r = 0.78;
        const pts = [[dx * r * 0.8, 0.05, dz * r * 0.8], [dx * (r + len * 0.35), 0.045, dz * (r + len * 0.35)], [dx * (r + len * 0.7), 0.04, dz * (r + len * 0.7)]];
        if (curl) pts.push([dx * (r + len * 0.88) - dz * curl * 0.15, 0.04, dz * (r + len * 0.88) + dx * curl * 0.15], [dx * (r + len * 0.86) - dz * curl * 0.34, 0.04, dz * (r + len * 0.86) + dx * curl * 0.34]);
        else pts.push([dx * (r + len), 0.04, dz * (r + len)]);
        const l = limb(pts, r0, r1, mat); b.add(l); arms.push({ l }); }
    } else {
      // round 3's swept arms out of the swirl (the sketch's long swept shapes), each a different length, now lying flat on the floor
      const L = [[0.3, 1.0, 0.16, 0.08], [2.4, 0.75, 0.13, 0.07], [4.4, 0.9, 0.14, 0.075]];
      L.forEach(([a0, len, r0, r1]) => { const pts = []; for (let i = 0; i <= 5; i++) { const s = i / 5, a = a0 - 1.5 * s, r = 0.35 + (0.55 + 0.35 * len) * s; pts.push([ex + Math.sin(a) * r, 0.1 - 0.06 * s, ez + Math.cos(a) * r]); }
        const l = limb(pts, r0, r1, mat); b.add(l); arms.push({ l }); });
    }
    // FOAM in the middle of the swirl: a lumpy pale patch the crystals rise out of (it parts them from the water)
    { const fg = new T.SphereGeometry(1, 40, 20), p = fg.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + 0.16 * Math.sin(3 * a + 1) + 0.1 * Math.sin(5 * a - 2) + 0.06 * Math.sin(9 * a);
        p.setXYZ(i, x * 0.48 * k, Math.max(-0.6, y) * 0.075 * (1 + 0.35 * Math.sin(7 * a + 3 * x)), z * 0.42 * k); }
      fg.computeVertexNormals(); const foam = new T.Mesh(fg, new T.MeshStandardMaterial({ color: 0xeef8ff, emissive: 0x9fd0ff, emissiveIntensity: 0.15, roughness: 0.55, metalness: 0 })); foam.position.set(ex, 0.2, ez); b.add(foam);
      for (const [bx, bz, br] of [[0.46, 0.16, 0.06], [-0.38, 0.28, 0.05], [0.16, -0.44, 0.055], [-0.3, -0.3, 0.045], [0.5, -0.12, 0.035]]) { const bb = new T.Mesh(new T.SphereGeometry(br, 12, 8), foam.material); bb.scale.y = 0.6; bb.position.set(ex + bx, 0.21, ez + bz); b.add(bb); } }
    // the three crystals, all in the foam: the biggest leaning back, two smaller ones round it, not evenly placed
    for (const [x, z, w, h, sides, slant, s0, rx, rz] of [[ex - 0.03, ez + 0.0, 0.27, 0.5, 5, 0.35, 7, -0.12, 0.18], [ex + 0.2, ez + 0.13, 0.13, 0.3, 4, -0.5, 23, 0.25, -0.35], [ex - 0.17, ez + 0.19, 0.11, 0.24, 7, 0.6, 51, 0.3, 0.42]]) {
      const c = chunk(w, h, sides, slant, s0); c.position.set(x, 0.12, z); c.rotation.set(rx, s0, rz); b.add(c); cr.push({ c, y: 0.12 }); }
    return { g, core: 0.3, update(t, act) { mass.wobble(t, act); st.rotation.y = -1.6 * t / 3 * 0.5; const up = 1 + 0.06 * Math.sin(1.6 * t) - 0.3 * (act || 0);
      st.scale.y = up; arms.forEach((q, i) => { q.l.rotation.y = 0.07 * Math.sin(1.6 * t + i * 2.1); });
      cr.forEach(q => { q.c.position.y = q.y * up; }); } };
  }
  f2(9931, 'WATER BRAWLER round 4, draft 1: stubby rim arms flat on the floor, foam in the middle (pictures only).', () => design(1));
  f2(9932, 'WATER BRAWLER round 4, draft 2: swept swirl arms flat on the floor, foam in the middle (pictures only).', () => design(2));
  for (const [id, no] of [['waterX1', 9931], ['waterX2', 9932]]) VIEW3D_JOBS[id] = { id, form: no, color: WATER, idleAct: 0, action: [0.55, 1.0], brightCrystal: true, glowNormal: true };
})();
