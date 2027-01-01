// SIDE QUEST'S THREE BLOCKED DRAINS, IN THE UNDERGROUND (docs/FACILITY-CIRCUIT.md §0.L; js/league.js; the owner, 2026-12-29: "Drains: by class", a Brawler smashes one, a Mage blasts one, a Technician
// rigs one; "Drains: spread out"). Each has a piece of the ring stuck in it: the lights, the seats, the gate. Every size and look is the agent's, provisional, for the owner.
//   league_rust.1x2.blocked / .clear     a round mouth in a concrete block, sealed with a plate of solid rust, an arena lamp caught in it; its front +x
//   league_grease.2x1.blocked / .clear   a wide pipe stuffed with a lump of old grease that has run down over its lip, a stadium seat stuck in it; its front +z
//   league_pump.2x1.blocked / .clear     a pump, its wheel jammed by a folded gate, its lamp red; going, green; its front +z
(function () {
  const S = STY, BX = (w, h, d, m, b) => S.box(w, h, d, m, b == null ? 0.02 : b), at = (m, x, y, z) => { m.position.set(x, y, z); return m; }, rot = (m, x, y, z) => { m.rotation.set(x || 0, y || 0, z || 0); return m; };
  const cylM = (rt, rb, h, m, seg) => new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 22), m), ringM = (r, t, m) => new T.Mesh(new T.TorusGeometry(r, t, 10, 34), m);
  let seed = 11; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const conc = S.std('#7f8785', 0, 0.9), concDk = S.std('#5d6563', 0, 0.95), iron = S.std('#474d55', 0.5, 0.5), steel = S.std('#8d979f', 0.6, 0.4), dark = new T.MeshBasicMaterial({ color: '#070a0c' }), rustA = S.std('#a3512a', 0.15, 0.95), rustB = S.std('#7a3519', 0.15, 0.95), rustC = S.std('#c9743a', 0.1, 0.95);
  const water = new T.MeshStandardMaterial({ color: '#5cc4e8', transparent: true, opacity: 0.72, roughness: 0.12, metalness: 0.1, emissive: new T.Color('#1d6f93'), emissiveIntensity: 0.35 }), foam = S.std('#e8f7fb', 0, 0.7);
  const grease = new T.MeshStandardMaterial({ color: '#b98f38', roughness: 0.3, metalness: 0 }), greaseDk = new T.MeshStandardMaterial({ color: '#80601d', roughness: 0.38, metalness: 0 }), red = S.std('#d0402f', 0.05, 0.45), redDk = S.std('#8f2519', 0.05, 0.55), blue = S.std('#3f74b5', 0.25, 0.5), yellow = S.std('#e2a92a', 0.15, 0.5), rubber = S.mat.rubber;
  // a lump with a rough skin: a ball pushed about by its own noise
  const lump = (r, m, k, det) => { const g = det >= 2 ? new T.SphereGeometry(r, 18, 12) : new T.IcosahedronGeometry(r, det == null ? 1 : det), P = g.attributes.position, a = R() * 9, b = R() * 9; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / r, y = P.getY(i) / r, z = P.getZ(i) / r, n = 1 + (k || 0.2) * (Math.sin(x * 3.1 + a) * Math.cos(y * 2.7 + b) + 0.5 * Math.sin(z * 5.3 + a + b)); P.setXYZ(i, P.getX(i) * n, P.getY(i) * n, P.getZ(i) * n); } g.computeVertexNormals(); return new T.Mesh(g, m); };
  const puddle = (w, d, n) => { const g = G(); for (let i = 0; i < n; i++) { const c = new T.Mesh(new T.CircleGeometry(1, 24), water); c.rotation.x = -PI / 2; c.scale.set(w * (0.25 + R() * 0.25), d * (0.3 + R() * 0.3), 1); g.add(at(c, (R() - 0.5) * w * 0.5, 0.012 + i * 0.003, (R() - 0.5) * d * 0.4)); c.userData.noInk = true; } return g; };
  // water out of a mouth: a bent sheet from (0, y, z0) out and down to the floor, w wide, along +z
  const spill = (w, y, z0, z1) => { const g = new T.PlaneGeometry(w, 1, 8, 12), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const t = 0.5 - P.getY(i), x = P.getX(i); P.setXYZ(i, x * (1 - 0.1 * t), y * (1 - t * t) + 0.02 + 0.012 * Math.sin(x * 26 + t * 7), z0 + (z1 - z0) * t + 0.02 * Math.cos(x * 20)); } g.computeVertexNormals(); const m = new T.Mesh(g, water); m.material.side = T.DoubleSide; m.userData.noInk = true; return m; };
  // the mouth: a steel collar with bolts and a dark hole, its face at z 0, looking +z
  const mouth = (r, m) => { const g = G(), h = new T.Mesh(new T.CircleGeometry(r, 34), dark); h.userData.noInk = true; g.add(at(h, 0, 0, 0.004)); const c = ringM(r + 0.05, 0.075, m || iron); c.scale.z = 0.8; g.add(c); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.15, b = cylM(0.026, 0.026, 0.05, steel, 6); b.rotation.x = PI / 2; g.add(at(b, Math.cos(a) * (r + 0.06), Math.sin(a) * (r + 0.06), 0.065)); } return g; };
  // ── the ring's pieces, stuck ──
  const lamp = () => { const g = G(), h = cylM(0.2, 0.13, 0.24, yellow, 18); h.rotation.x = PI / 2; g.add(h); const f = new T.Mesh(new T.CircleGeometry(0.175, 24), S.glow('#fff0b8', 0.9)); g.add(at(f, 0, 0, 0.124)); for (const a of [0, PI / 2]) { const b = BX(0.38, 0.02, 0.02, iron, 0.004); b.rotation.z = a; g.add(at(b, 0, 0, 0.135)); } g.add(at(BX(0.05, 0.05, 0.16, iron), 0, 0, -0.17)); return g; };
  const seat = () => { const g = G(); g.add(at(BX(0.36, 0.045, 0.32, red, 0.02), 0, 0, 0)); const b = BX(0.36, 0.36, 0.045, red, 0.02); b.rotation.x = -0.18; g.add(at(b, 0, 0.19, -0.17)); g.add(at(BX(0.3, 0.05, 0.05, redDk), 0, -0.045, 0)); for (const s of [-1, 1]) g.add(at(BX(0.03, 0.22, 0.05, iron, 0.006), s * 0.14, -0.13, -0.02)); return g; };
  const gate = () => { const g = G(); for (const y of [-0.2, 0.2]) g.add(at(BX(0.62, 0.045, 0.045, blue, 0.01), 0, y, 0)); for (let i = 0; i < 6; i++) { const b = cylM(0.018, 0.018, 0.42, steel, 8); g.add(at(b, -0.27 + i * 0.108, 0, 0)); } return g; };

  // ═════════ SOLID RUST (1 by 2, its front +x; made looking +z and turned) ═════════
  function rust(clear) {
    const g = G(), I = G(), H = 1.24, r = 0.44, y = 0.6; I.rotation.y = PI / 2; g.add(I);   // (I: x along the block's two tiles, z out of its face)
    I.add(at(BX(1.86, H, 0.42, conc, 0.03), 0, H / 2, -0.26)); I.add(at(BX(1.94, 0.12, 0.52, concDk, 0.02), 0, H + 0.04, -0.24)); I.add(at(BX(1.94, 0.1, 0.56, concDk, 0.02), 0, 0.05, -0.2));
    for (const s of [-1, 1]) { I.add(at(BX(0.18, H - 0.1, 0.5, concDk, 0.02), s * 0.84, H / 2, -0.22)); const st = BX(0.05, 0.5, 0.01, rustB, 0.003); I.add(at(st, s * 0.62, 0.36, -0.045)); }
    I.add(at(mouth(r, clear ? iron : rustB), 0, y, -0.04));
    if (!clear) {
      const pl = cylM(r + 0.02, r + 0.03, 0.12, rustA, 26); pl.rotation.x = PI / 2; I.add(at(pl, 0, y, 0.02));
      for (let i = 0; i < 26; i++) { const a = R() * TAU, q = Math.sqrt(R()) * (r - 0.02), m = [rustA, rustB, rustC][i % 3], l = lump(0.07 + R() * 0.1, m, 0.25, 0); l.scale.z = 0.55; l.material.flatShading = true; I.add(at(l, Math.cos(a) * q, y + Math.sin(a) * q, 0.08)); }
      for (let i = 0; i < 7; i++) { const l = lump(0.06 + R() * 0.06, [rustB, rustC][i % 2], 0.25, 0); I.add(at(l, -0.45 + R() * 0.9, 0.05, 0.12 + R() * 0.2)); }
      I.add(at(rot(lamp(), -0.25, 0.35, 0), 0.13, y + 0.1, 0.17)); const cb = tube([[0.1, y - 0.02, 0.1], [0.02, y - 0.22, 0.2], [-0.16, y - 0.3, 0.17], [-0.24, y - 0.12, 0.1]], 0.018, rubber); I.add(cb);
    } else {
      I.add(at(spill(r * 1.35, y - 0.2, 0, 0.32), 0, 0, 0)); I.add(at(puddle(1.3, 0.5, 5), 0, 0.02, 0.22));
      for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, l = lump(0.05 + R() * 0.09, [rustA, rustB, rustC][i % 3], 0.25, 0); I.add(at(l, s * (0.42 + R() * 0.42), 0.06, 0.06 + R() * 0.3)); }
      for (let i = 0; i < 5; i++) { const f = lump(0.04 + R() * 0.03, foam, 0.1, 1); f.scale.y = 0.4; I.add(at(f, (R() - 0.5) * 0.5, 0.05, 0.3 + R() * 0.08)); }
    }
    return { g };
  }
  // ═════════ OLD GREASE (2 by 1, its front +z) ═════════
  function greased(clear) {
    const g = G(), y = 0.56, r = 0.36; g.add(at(BX(1.9, 0.98, 0.34, conc, 0.03), 0, 0.49, -0.31)); g.add(at(BX(1.98, 0.1, 0.44, concDk, 0.02), 0, 1.0, -0.29));
    const c = cylM(r + 0.09, r + 0.09, 0.3, iron, 30); c.rotation.x = PI / 2; g.add(at(c, 0, y, -0.02)); g.add(at(mouth(r, iron), 0, y, 0.14));
    for (const s of [-1, 1]) { const p = cylM(0.09, 0.09, 0.98, steel, 16); g.add(at(p, s * 0.74, 0.49, -0.06)); for (const q of [0.25, 0.75]) { const k = cylM(0.115, 0.115, 0.06, iron, 16); g.add(at(k, s * 0.74, q, -0.06)); } }
    g.add(at(BX(1.5, 0.12, 0.05, concDk, 0.01), 0, 0.06, 0.44)); for (const s of [-1, 1]) g.add(at(BX(0.05, 0.12, 0.46, concDk, 0.01), s * 0.74, 0.06, 0.24));   // the trough it empties into
    if (!clear) {
      const B = [[0, y, 0.2, 0.36], [-0.2, y - 0.1, 0.24, 0.24], [0.22, y - 0.06, 0.24, 0.25], [0.02, y - 0.24, 0.3, 0.25], [-0.1, 0.2, 0.3, 0.22], [0.18, 0.17, 0.28, 0.2], [-0.34, 0.12, 0.26, 0.16], [0.42, 0.1, 0.24, 0.14], [0.05, 0.12, 0.34, 0.2]];
      for (const [x, h, z, q] of B) { const l = lump(q, grease, 0.09, 3); l.scale.z = 0.72; g.add(at(l, x, h, z)); }
      for (const [x, h, L] of [[-0.28, y - 0.2, 0.2], [0.34, y - 0.16, 0.22], [0.13, y - 0.32, 0.18]]) { const d = lump(0.055, greaseDk, 0.05, 2); d.scale.y = L / 0.09; g.add(at(d, x, h, 0.4)); }
      for (let i = 0; i < 9; i++) { const b = lump(0.03 + R() * 0.035, i % 3 ? greaseDk : S.std('#5a4a24', 0, 0.8), 0.15, 1); const a = R() * TAU; g.add(at(b, Math.cos(a) * 0.22, y + Math.sin(a) * 0.2, 0.42)); }
      g.add(at(rot(seat(), 0.35, -0.5, 0.32), 0.05, y + 0.12, 0.36));
    } else {
      g.add(spill(r * 1.4, y - 0.18, 0.12, 0.38)); g.add(at(puddle(1.3, 0.34, 5), 0, 0.03, 0.25)); for (let i = 0; i < 6; i++) { const f = lump(0.035 + R() * 0.03, foam, 0.1, 1); f.scale.y = 0.4; g.add(at(f, (R() - 0.5) * 0.7, 0.06, 0.34 + R() * 0.06)); }
      for (const [x, h, q] of [[-0.3, y - 0.24, 0.07], [0.32, y - 0.2, 0.06], [-0.55, 0.05, 0.1], [0.58, 0.05, 0.08]]) { const l = lump(q, greaseDk, 0.1, 2); l.scale.y = 0.55; g.add(at(l, x, h, 0.24)); }
    }
    return { g };
  }
  // ═════════ THE JAMMED PUMP (2 by 1, its front +z) ═════════
  function pump(clear) {
    const g = G(); g.add(at(BX(1.86, 0.1, 0.84, iron, 0.02), 0, 0.05, 0)); for (const [x, z] of [[-0.86, -0.34], [0.86, -0.34], [-0.86, 0.34], [0.86, 0.34]]) { const b = cylM(0.03, 0.03, 0.04, steel, 6); g.add(at(b, x, 0.12, z)); }
    const body = cylM(0.27, 0.27, 0.72, blue, 26); body.rotation.z = PI / 2; g.add(at(body, -0.36, 0.44, -0.04)); for (let i = 0; i < 6; i++) { const f = cylM(0.295, 0.295, 0.025, iron, 26); f.rotation.z = PI / 2; g.add(at(f, -0.62 + i * 0.1, 0.44, -0.04)); }   // the motor
    for (const x of [-0.6, -0.14]) g.add(at(BX(0.08, 0.2, 0.44, iron), x, 0.19, -0.04));
    const v = lump(0.3, steel, 0, 3); v.scale.set(0.95, 1, 0.8); g.add(at(v, 0.5, 0.42, -0.1)); const up = cylM(0.12, 0.12, 0.72, steel, 18); g.add(at(up, 0.5, 0.88, -0.1)); for (const h of [0.68, 1.16]) { const k = cylM(0.165, 0.165, 0.06, iron, 18); g.add(at(k, 0.5, h, -0.1)); }
    const wh = G(); wh.add(ringM(0.27, 0.035, yellow)); for (let i = 0; i < 5; i++) { const s = BX(0.5, 0.035, 0.03, yellow, 0.008); s.rotation.z = i * PI / 5; wh.add(s); } const hub = cylM(0.06, 0.06, 0.09, iron, 16); hub.rotation.x = PI / 2; wh.add(hub); wh.rotation.z = clear ? 0.3 : 0; g.add(at(wh, 0.12, 0.42, 0.28)); g.add(at(rot(cylM(0.035, 0.035, 0.34, iron, 12), PI / 2, 0, 0), 0.12, 0.42, 0.12));   // the wheel, in front
    { const q = cylM(0.12, 0.12, 0.05, steel, 22), f = new T.Mesh(new T.CircleGeometry(0.098, 22), S.std('#f2ecd8', 0, 0.6)), n = BX(0.08, 0.016, 0.01, S.std('#c8281a', 0, 0.5), 0.002), P = at(G(), -0.36, 0.86, 0.06); q.rotation.x = PI / 2; P.add(q); P.add(at(f, 0, 0, 0.027)); n.rotation.z = clear ? 0.7 : 2.6; P.add(at(n, Math.cos(clear ? 0.7 : 2.6) * 0.035, Math.sin(clear ? 0.7 : 2.6) * 0.035, 0.034)); P.add(at(BX(0.05, 0.18, 0.05, iron), 0, -0.17, -0.02)); g.add(P); }   // the gauge
    g.add(at(BX(0.16, 0.2, 0.1, iron, 0.015), -0.72, 0.82, -0.04)); { const L = cylM(0.05, 0.055, 0.08, S.glow(clear ? '#43e08a' : '#ff4a3a', 1.1), 14); g.add(at(L, -0.72, 0.96, -0.04)); } g.add(at(BX(0.04, 0.42, 0.04, iron), -0.72, 0.52, -0.04));
    if (!clear) { g.add(at(rot(gate(), 0.12, 0.1, 0.62), 0.16, 0.44, 0.36)); const o = puddle(0.9, 0.2, 2); g.add(at(o, 0.3, 0.1, 0.32)); for (let i = 0; i < 4; i++) { const l = lump(0.04, rustB, 0.2, 0); g.add(at(l, -0.3 + R() * 0.9, 0.12, 0.34)); } }
    else { const s = spill(0.2, 0.5, 0.05, 0.36); g.add(at(s, 0.78, 0.1, 0)); g.add(at(puddle(0.9, 0.34, 4), 0.42, 0.1, 0.24)); }
    return { g };
  }
  const MAKE = { 'league_rust.1x2.blocked': () => rust(false), 'league_rust.1x2.clear': () => rust(true), 'league_grease.2x1.blocked': () => greased(false), 'league_grease.2x1.clear': () => greased(true), 'league_pump.2x1.blocked': () => pump(false), 'league_pump.2x1.clear': () => pump(true) };
  PROPS.league = { piece: id => ({ smash: lamp, blast: seat, rig: gate })[id](),   /* (the ring's pieces by themselves: view3d/leaguering.js) */
    variants: Object.keys(MAKE), canvas: [900, 760], exposure: 1.0, build(name) { seed = 11; return Object.assign({ marks: {} }, MAKE[name]()); } };
})();
