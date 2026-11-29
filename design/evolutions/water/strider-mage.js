// THE WATER MAGE's look (docs/WATER-LINE.md §2c). APPROVED (the owner, 2026-11-29, of the three drafts: "1"): draft 1, WIDE AND LOW, form 9901 (job waterM1).
// The owner, with a sketch: "This is the water mage. It looks like a surskit from Pokémon. But it's also the ice mage walking with its wings on its side. Like a
// tripod with 6 legs". The Pokémon was only a reference for the water-strider stance: nothing of its look is used (no pink, no round head, no antenna, no face).
// Designed, not built: nothing in the game loads this file; the form number and job id are the design's own, not the game's. Put into a served copy of
// dist/view3d.js by render-mage.js (the file on disk untouched). Built from the RIMESTAR's model (forms32.js: _fin32, _rsDark, its joints ringed with light):
// its six fins turned into six long, thin blade legs splayed far out round it; the body low near the floor, a round faceted core with a low peak; ripples at the
// leg tips; the Hydra Stone's blue diamond at the front in the Rimestar's dark frame; no eye or face. The colours, sizes and ripples are the agent's suggestions.
// (Drafts 2 TALL TRIPOD and 3 STRIDER, forms 9902-9903, are kept below for the record; only 9901 was approved.)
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
  // 1. WIDE AND LOW: the legs splayed far out, the body close to the floor, ripples where the tips touch; the Rimestar's round core with a low peak
  f2(9901, 'WATER MAGE draft 1: wide and low, ripples (pictures only).', () => mage({ spread: 72 * D, L: 0.84, w: 0.14, joint: 0.08, az: AZ, peakR: 0.15, peakH: 0.13, ripples: true }));
  // 2. TALL TRIPOD: the legs steep and long, the body held high, no ripples; a boxy body with a tall, sharp peak (the sketch's)
  f2(9902, 'WATER MAGE draft 2: tall tripod, no ripples (pictures only).', () => mage({ spread: 30 * D, L: 0.9, w: 0.13, joint: 0.08, az: AZ, box: [0.42, 0.3, 0.4], peakR: 0.29, peakH: 0.28 }));
  // 3. STRIDER: between the two, the legs spread out and down, the body at middle height, ripples; a boxy body with a peak and a small crystal at its point
  f2(9903, 'WATER MAGE draft 3: strider, ripples, crystal on the peak (pictures only).', () => mage({ spread: 50 * D, L: 0.86, w: 0.13, joint: 0.08, az: AZ, box: [0.42, 0.28, 0.42], peakR: 0.29, peakH: 0.16, peakGem: true, ripples: true }));
  for (const [id, no] of [['waterM1', 9901], ['waterM2', 9902], ['waterM3', 9903]]) VIEW3D_JOBS[id] = { id, form: no, color: WATER, idleAct: 0, action: [0, 1.0], pulse: true, glowNormal: true };
})();
