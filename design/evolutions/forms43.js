// ── THE WATER LINE · Nos. 949-951 (the owner, 2026-11-29: "Build it"; docs/WATER-LINE.md §2, §2b, §2c, §13.3) ─────────────────────────────────────────────────────────────────────────────
// The three water forms' approved models, moved into the game's forms from their design files (design/evolutions/water/, where the drafts and the pictures' tools stay as history), unchanged
// but for their numbers: each draft's code as it was approved, its draft branches kept, only the approved one registered.
//   949  HYDRA STONE, the water BRAWLER: round 4's draft 2 (design file whirlpool-brawler.js, its form 9932; the owner: "2 is fine"). Idle: the swirl and its foam streaks turn slowly, the arms
//        sway sideways along the floor (never lifting), the body breathes as the Rift Mimic's does. Its action (it flattens, as the Mimic's slam does) is the agent's placeholder, not a move.
//   950  TIDESTRIDER, the water MAGE: draft 1, WIDE AND LOW (strider-mage.js, its form 9901; the owner: "1"). Idle: the body bobs and turns a little on its six blade legs, the legs' lines of light
//        and rings pulse, ripples spread from the leg tips. Its action (it dips, its light flaring) is the agent's placeholder.
//   951  DIVEPOD, the water TECHNICIAN (submarine-technician.js, its form 9991; the owner: "That's fine"). Idle: it floats and bobs, and now and then a cluster of bubbles puffs out of the hole
//        at its rear and rises. Its action (more and bigger bubbles) is the agent's placeholder.
// The colours (the water #2f8cff, its crystals #0b33e8, the foam, the Divepod's white), the sizes and the idle motions are the agent's, still to be confirmed by the owner (docs/WATER-LINE.md).
// Uses forms29/31/32's helpers (_limb, _lin31, _c31, _hot31, _fin32, _rsDark). +z is the front; ph = 1.6 t runs once round the idle loop.
// ── 949 HYDRA STONE ──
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
  fx(949, 'HYDRA STONE, the water Brawler (approved 2026-11-29, round 4 draft 2, "2 is fine"): the Rift Mimic\'s liquid lump made an uneven, off-centre whirlpool, three long swept arms of its water lying flat on the floor, white foam in its eye and three chunky rough-cut crystals a little bluer than the body rising out of it.', () => design(2));
})();
// ── 950 TIDESTRIDER ──
(function () {
  const WATER = '#2f8cff';
  const bodyM = new T.MeshStandardMaterial({ color: _lin31(0x86c0f0), metalness: 0.1, roughness: 0.3, flatShading: true });
  const legM = new T.MeshStandardMaterial({ color: _lin31(0xbfe2ff), metalness: 0.08, roughness: 0.34, flatShading: true });
  const cryM = () => new T.MeshStandardMaterial({ color: 0x0b33e8, emissive: 0x0828c8, emissiveIntensity: 0.5, metalness: 0.15, roughness: 0.15, flatShading: true });   // the Hydra Stone's crystals
  function mage(o) {
    const g = G(), b = G(); g.add(b); b.scale.setScalar(1.35);
    const lc = _c31(EL.color), lit = lc.clone().lerp(_c31(0xffffff), 0.15).convertSRGBToLinear(), glowM = _hot31(lit), ringM = _hot31(lit);
    const L = o.L, S = o.spread, hip = 0.21, bodyY = o.joint * Math.cos(S) + L * Math.cos(S) * 0.985 + 0.02;   // the tips just on the floor
    const body = G(); body.position.y = bodyY; b.add(body);
    // the body: the Rimestar's faceted core, made boxier (draft 2, 3) or kept round (draft 1), with a peaked top
    let core;
    if (o.box) { core = cbox(o.box[0], o.box[1], o.box[2], 0.03, bodyM); } else { core = new T.Mesh(new T.IcosahedronGeometry(0.27, 1), bodyM); core.scale.set(1.05, 0.85, 1.05); }
    body.add(core); const topY = o.box ? o.box[1] / 2 : 0.22;
    const pk = new T.Mesh(new T.ConeGeometry(o.peakR, o.peakH, 4), bodyM); pk.rotation.y = PI / 4; pk.position.y = topY + o.peakH / 2 - 0.01; body.add(pk);
    if (o.peakGem) { const pg = new T.Mesh(new T.OctahedronGeometry(0.045, 0), cryM()); pg.scale.set(0.8, 1.5, 0.8); pg.position.y = topY + o.peakH + 0.03; body.add(pg); }
    // the diamond at the front in its dark frame, as the Rimestar's
    const fz = o.box ? o.box[2] / 2 : 0.27;
    const frame = new T.Mesh(new T.OctahedronGeometry(0.17, 0), _rsDark); frame.scale.set(0.95, 1.3, 0.4); frame.position.set(0, 0.0, fz - 0.01); body.add(frame);
    const dia = new T.Mesh(new T.OctahedronGeometry(0.14, 0), cryM()); dia.scale.set(0.9, 1.3, 0.6); dia.position.set(0, 0.0, fz + 0.02); body.add(dia);
    // the six legs: the Rimestar's fins (leaf-shaped, tapering, a dark channel with a line of light), each on a dark joint ringed with light, splayed round it
    const legs = [], ripples = [];
    for (let i = 0; i < 6; i++) {
      const az = o.az[i], d = new T.Vector3(Math.sin(az) * Math.sin(S), -Math.cos(S), Math.cos(az) * Math.sin(S)), tan = new T.Vector3(Math.cos(az), 0, -Math.sin(az));
      const x = new T.Vector3().crossVectors(d, tan).normalize(), z = new T.Vector3().crossVectors(x, d).normalize();
      const root = G(); root.position.set(Math.sin(az) * hip, -0.04, Math.cos(az) * hip); root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, d, z)); body.add(root);
      const joint = cyl(0.045, 0.052, o.joint, _rsDark, 12); joint.position.y = o.joint / 2; root.add(joint);
      const jr = new T.Mesh(new T.TorusGeometry(0.054, 0.01, 6, 18), ringM); jr.rotation.x = PI / 2; jr.position.y = o.joint * 0.55; root.add(jr);
      const fin = new T.Mesh(_fin32(L, o.w, 0.06), legM); fin.position.y = o.joint - 0.02; root.add(fin);
      const ch = new T.Mesh(new T.BoxGeometry(o.w * 0.16, L * 0.55, 0.01), _rsDark); ch.position.set(0, o.joint + L * 0.4, 0.04); root.add(ch);
      _limb(root, 0.008, glowM, 5).set(V(0, o.joint + L * 0.16, 0.045), V(0, o.joint + L * 0.66, 0.045));
      legs.push({ root, i });
      if (o.ripples) { const tip = new T.Vector3(Math.sin(az) * hip, bodyY - 0.04, Math.cos(az) * hip).addScaledVector(d, o.joint + L - 0.02);
        for (let k = 0; k < 2; k++) { const m = new T.Mesh(new T.TorusGeometry(1, 0.006, 4, 32), new T.MeshBasicMaterial({ color: lit.clone().lerp(_c31(0xffffff), 0.5), transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
          m.rotation.x = PI / 2; m.position.set(tip.x, 0.012, tip.z); b.add(m); ripples.push({ m, k, i }); } }
    }
    const Lt = new T.PointLight(0xffffff, 0.6, 4, 2); Lt.color.copy(lc); Lt.position.set(0, 0, 0.6); body.add(Lt); LIGHTS.push(Lt);
    return { g, core: bodyY * 1.35, update(t, act) {
      const ph = 1.6 * t, a = act || 0;
      body.position.y = bodyY + 0.015 * Math.sin(ph * 2) - 0.04 * a; body.rotation.set(0, 0.04 * Math.sin(ph), 0);
      legs.forEach(Lg => { Lg.root.children[2].rotation.z = 0.015 * Math.sin(ph * 2 + Lg.i); });
      glowM.color.copy(lit).multiplyScalar(0.8 + 0.2 * Math.sin(ph * 2) + 0.5 * a); ringM.color.copy(lit).multiplyScalar(0.75 + 0.25 * Math.sin(ph * 2 + 1.5) + 0.5 * a);
      ripples.forEach(R => { const u = ((ph * 0.35 + R.k * 0.5 + R.i * 0.13) % 1); R.m.scale.setScalar(0.04 + 0.16 * u); R.m.material.opacity = 0.75 * (1 - u); });
    } };
  }
  const D = Math.PI / 180, AZ = [30, -30, 95, -95, 150, -150].map(v => v * D);
  // the approved draft 1, WIDE AND LOW: the legs splayed far out, the body close to the floor, ripples where the tips touch; the Rimestar's round core with a low peak
  fx(950, 'TIDESTRIDER, the water Mage (approved 2026-11-29, draft 1 of three, "1"): the Rimestar\'s six fins turned into long thin blade legs splayed far out round it, the body low with a round faceted core and a low peak, ripples at the leg tips, the Hydra Stone\'s blue diamond at the front; no eye or face.', () => mage({ spread: 72 * D, L: 0.84, w: 0.14, joint: 0.08, az: AZ, peakR: 0.15, peakH: 0.13, ripples: true }));
})();
// ── 951 DIVEPOD ──
(function () {
  const P = TAU / 1.6, WATER = '#2f8cff';
  const std = (hex, o) => new T.MeshStandardMaterial(Object.assign({ color: hex, metalness: 0.25, roughness: 0.3 }, o || {}));
  const top = () => std(0x4f9ae8, { metalness: 0.2, roughness: 0.25 }), hull = () => std(0x020714, { metalness: 0.4, roughness: 0.45 });
  const steel = () => std(0x9aa6b4, { metalness: 0.9, roughness: 0.25 });
  // the pod: a squashed sphere, its upper half light blue, the lower half the dark hull, a seam round its middle (the sketch's line)
  function pod(g, rx, ry, rz) {
    const up = new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, TAU, 0, PI / 2), top()), dn = new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, TAU, PI / 2, PI / 2), hull());
    for (const m of [up, dn]) { m.scale.set(rx, ry, rz); g.add(m); }
    const seam = new T.Mesh(new T.TorusGeometry(1, 0.035, 8, 48), steel()); seam.rotation.x = PI / 2; seam.scale.set(rx * 1.005, rz * 1.005, 1); g.add(seam);
  }
  // the body: ONE rounded box (the owner: "more boxy, but overall round"): a box with every edge and corner rounded to radius r (a big r is softer, a small r boxier),
  // its upper part light, its lower part the dark hull, and a groove recessed round its equator (the owner: "a middle inlet equator around the entire creature
  // that's going to go inside a little bit"), the groove's floor darker. Smooth normals from the rounding itself.
  function rbox(rx, ry, rz, r, inl) {
    const ix = rx - r, iy = ry - r, iz = rz - r, W = 0.055, D = 0.05;
    const at = (x, y, z) => { const cx = Math.max(-ix, Math.min(ix, x)), cy = Math.max(-iy, Math.min(iy, y)), cz = Math.max(-iz, Math.min(iz, z));
      let dx = x - cx, dy = y - cy, dz = z - cz; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; return [cx + dx * r, cy + dy * r, cz + dz * r, dx, dy, dz]; };
    // a point on the surface along a direction from the centre (for placing parts)
    const surf = (dx, dy, dz) => { const inside = m => { const x = dx * m, y = dy * m, z = dz * m; return Math.hypot(x - Math.max(-ix, Math.min(ix, x)), y - Math.max(-iy, Math.min(iy, y)), z - Math.max(-iz, Math.min(iz, z))) < r; };
      let lo = 0, hi = 3; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (inside(m)) lo = m; else hi = m; } return [dx * lo, dy * lo, dz * lo]; };
    const geo = new T.BoxGeometry(2 * rx, 2 * ry, 2 * rz, 100, 110, 70).toNonIndexed(), p = geo.attributes.position, n = p.count, pos = [], nor = [], tri = [[], [], []];
    // the inlay: a diamond-shaped socket pressed into the front (dm < 1 inside it), its edge eased, and in draft 2 a little lip raised round it
    const dmOf = (x, y, z) => z > 0.2 ? Math.abs(x) / inl.a + Math.abs(y - inl.cy) / inl.b : 9;
    for (let i = 0; i < n; i++) { const q = at(p.getX(i), p.getY(i), p.getZ(i)); let d = Math.abs(q[1]) < W ? D * 0.5 * (1 + Math.cos(PI * q[1] / W)) : 0;
      const dm = dmOf(q[0], q[1], q[2]), e = inl.edge;
      if (dm < 1) d = Math.max(d, inl.depth * Math.min(1, (1 - dm) / e));
      else if (inl.lip && dm < 1 + inl.lipW) d -= inl.lip * Math.sin(PI * (dm - 1) / inl.lipW);
      pos.push(q[0] - q[3] * d, q[1] - q[4] * d, q[2] - q[5] * d); nor.push(q[3], q[4], q[5]); }
    tri.push([]);
    for (let t = 0; t < n; t += 3) { const x = (pos[t * 3] + pos[t * 3 + 3] + pos[t * 3 + 6]) / 3, y = (pos[t * 3 + 1] + pos[t * 3 + 4] + pos[t * 3 + 7]) / 3, z = (pos[t * 3 + 2] + pos[t * 3 + 5] + pos[t * 3 + 8]) / 3;
      tri[Math.abs(y) < W * 0.62 ? 1 : y > 0 ? 0 : 2].push(t); }
    const P2 = [], N2 = [], g2 = new T.BufferGeometry(); let off = 0;
    tri.forEach((list, gi) => { for (const t of list) for (let k = 0; k < 3; k++) { P2.push(pos[(t + k) * 3], pos[(t + k) * 3 + 1], pos[(t + k) * 3 + 2]); N2.push(nor[(t + k) * 3], nor[(t + k) * 3 + 1], nor[(t + k) * 3 + 2]); }
      g2.addGroup(off, list.length * 3, gi); off += list.length * 3; });
    g2.setAttribute('position', new T.Float32BufferAttribute(P2, 3)); g2.setAttribute('normal', new T.Float32BufferAttribute(N2, 3));
    // the body's front surface (z) at x, y (before the inlay)
    const zAt = (x, y) => { let lo = 0, hi = rz; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (Math.hypot(x - Math.max(-ix, Math.min(ix, x)), y - Math.max(-iy, Math.min(iy, y)), m - Math.max(-iz, Math.min(iz, m))) < r) lo = m; else hi = m; } return lo; };
    // the side surface (x) at y, z, and the surface's normal there (for placing the portholes)
    const xAt = (y, z) => { let lo = 0, hi = rx; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (Math.hypot(m - Math.max(-ix, Math.min(ix, m)), y - Math.max(-iy, Math.min(iy, y)), z - Math.max(-iz, Math.min(iz, z))) < r) lo = m; else hi = m; } return lo; };
    const nAt = (x, y, z) => new T.Vector3(x - Math.max(-ix, Math.min(ix, x)), y - Math.max(-iy, Math.min(iy, y)), z - Math.max(-iz, Math.min(iz, z))).normalize();
    return { geo: g2, surf, zAt, xAt, nAt };
  }
  function design(kind) {
    const g = G(), b = G(); g.add(b); b.scale.setScalar(1.45);
    const body = G(); b.add(body); const lift = 0.7, R = 0.33, RX = 0.35, RY = 0.4, RZ = 0.52;   // narrower than round 3 (0.47 wide): longer than wide from above
    const white = () => std(0xe4ecf4, { metalness: 0.15, roughness: 0.3 });
    // the crystal, flush in a thin, shallow indent (round 3's draft 1)
    const A = 0.11, Bd = 0.16, cy = 0.07, ring = 0.012;
    const inl = { a: A + ring, b: Bd + ring * 1.3, cy, depth: 0.04, edge: 0.05 };
    const { geo, surf, zAt, xAt, nAt } = rbox(RX, RY, RZ, R, inl);
    body.add(new T.Mesh(geo, [white(), std(0x010206, { roughness: 0.7, metalness: 0.1 }), kind === 1 ? hull() : white(), std(0x01040c, { roughness: 0.6, metalness: 0.3 })]));
    // the crystal: the Hydra Stone's crystal material exactly (water-line round 4, draft 2: whirlpool-brawler.js), no glow of its own beyond it
    const fc = [0, cy, zAt(0, cy)], len = 0.14;
    const cryM = new T.MeshStandardMaterial({ color: 0x0b33e8, emissive: 0x0828c8, emissiveIntensity: 0.5, metalness: 0.15, roughness: 0.15, flatShading: true });
    const cry = new T.Mesh(new T.CylinderGeometry(0.8, 1, len, 4, 1), cryM); cry.rotation.x = PI / 2;
    cry.scale.set(A, 1, Bd); cry.position.set(0, cy, fc[2] - 0.004 - len / 2); body.add(cry);
    const sa = inl.a * 0.985, sb = inl.b * 0.985, zF = Math.min(zAt(0, cy + sb), zAt(0, cy - sb), zAt(sa, cy)) - 0.006, lh = 0.12;
    const liner = new T.Mesh(new T.CylinderGeometry(1, 0.75, lh, 4, 1), std(0x01040c, { roughness: 0.6, metalness: 0.3 })); liner.rotation.x = PI / 2;
    liner.scale.set(sa, 1, sb); liner.position.set(0, cy, zF - lh / 2); body.add(liner);
    // the portholes: two a side on the white shell above the groove, each a thin steel rim round clear glass (a see-through pane over a lit blue inside, a glint)
    const inside = std(0x031a33, { emissive: 0x021430, emissiveIntensity: 0.5, roughness: 0.5, metalness: 0 });
    const pane = std(0x9fd8ff, { transparent: true, opacity: 0.3, roughness: 0.02, metalness: 0.1 }), glint = new T.MeshBasicMaterial({ color: 0xffffff });
    for (const sx of [-1, 1]) for (const z of [0.19, -0.19]) {
      const y = 0.15, x = xAt(y, z) * sx, n = nAt(x, y, z), w = G(); w.position.set(x, y, z); w.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n); body.add(w);
      const rim = new T.Mesh(new T.TorusGeometry(0.06, 0.016, 8, 28), steel()); rim.position.z = 0.006; w.add(rim);
      const hole = cyl(0.058, 0.058, 0.07, inside, 24); hole.rotation.x = PI / 2; hole.position.z = -0.031; w.add(hole);
      const gl = new T.Mesh(new T.SphereGeometry(1, 24, 12), pane); gl.scale.set(0.058, 0.058, 0.012); gl.position.z = 0.006; w.add(gl);
      for (const [o, L] of [[0.012, 0.075], [-0.016, 0.04]]) { const st = new T.Mesh(new T.SphereGeometry(1, 10, 8), glint); st.scale.set(L / 2, 0.006, 0.003);   // the glass's reflection: two diagonal streaks
        st.rotation.z = PI / 4; st.position.set(-o * 0.7, o * 0.7 + 0.004, 0.018); w.add(st); } }
    // the three legs, pointed like the old spikes (dark navy in both drafts): two under the body pointing back towards the rear, one tail-like under the bubble hole
    const leg = (base, dir, h, r) => { const d = new T.Vector3(...dir).normalize(), c = new T.Mesh(new T.ConeGeometry(r, h, 6), white());
      c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); c.position.set(base[0] + d.x * (h / 2 - 0.04), base[1] + d.y * (h / 2 - 0.04), base[2] + d.z * (h / 2 - 0.04)); body.add(c); };
    for (const sx of [-1, 1]) leg(surf(sx * 0.42, -1, 0.12), [sx * 0.12, -0.62, -0.78], 0.24, 0.075);
    leg(surf(0, -0.55, -1), [0, -0.42, -0.9], 0.27, 0.07);
    // the exit hole at the rear: a small dark hole set into the hull with a rim, the bubbles coming out of it (no propeller, nozzle or tail)
    const hq = surf(0, 0.16, -1), hy = hq[1], hz = hq[2];
    const rim = new T.Mesh(new T.TorusGeometry(0.065, 0.02, 8, 24), hull()); rim.position.set(0, hy, hz - 0.005); body.add(rim);
    const hole = cyl(0.06, 0.06, 0.08, std(0x000102, { roughness: 1, metalness: 0 }), 18); hole.rotation.x = PI / 2; hole.position.set(0, hy, hz + 0.03); body.add(hole);
    // the bubbles puff out now and then: a cluster leaves the hole, drifts back and rises, then a pause
    const mat = std(0xcfeeff, { transparent: true, opacity: 0.75, roughness: 0.05, metalness: 0, emissive: 0x3a8fff, emissiveIntensity: 0.2 }), bs = [];
    for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.SphereGeometry(0.045 + 0.022 * ((i * 7) % 5) / 4, 14, 10), mat); b.add(m); bs.push(m); }
    const puff = (t, act) => bs.forEach((m, i) => { const u = (((t / P) * 0.7 - i * 0.07) % 1 + 1) % 1, a = u / 0.75;   // a: this bubble's age; past 1 it has popped
      if (a > 1) { m.scale.setScalar(0.001); return; }
      m.position.set(0.05 * Math.sin(i * 2.4 + a * 5), lift + hy + 0.03 + 0.75 * a * a + 0.06 * a, hz - 0.05 - 0.28 * Math.sqrt(a)); m.scale.setScalar(Math.min(1, a * 6) * (0.8 + 0.5 * a) * (1 + 0.6 * (act || 0))); });
    return { g, core: 0.4, update(t, act) { body.position.y = lift + 0.03 * Math.sin(1.6 * t); puff(t, act || 0); } };
  }
  fx(951, 'DIVEPOD, the water Technician (approved 2026-11-29, "That\'s fine"): a little submarine drone, one narrow softly rounded box white all over, a groove recessed round its middle, the Hydra Stone\'s blue crystal inlaid flush at its front, four clear portholes, no eyes, a small exit hole at its rear puffing bubbles that rise, three short white legs; it floats a little.', () => design(2));   // design(2): white all over (design(1) kept the round 4 dark hull)
})();
