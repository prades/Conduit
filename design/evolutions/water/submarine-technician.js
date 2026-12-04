// THE WATER TECHNICIAN's look (docs/WATER-LINE.md). APPROVED (the owner, 2026-11-29, of the final check: "That's fine"): a little submarine drone that
// puffs bubbles, form 9991 (job waterZ1). Designed, not built: nothing in the game loads this file; the form number and job id are the design's own, not the game's.
// Put into a served copy of dist/view3d.js by render-technician.js (the file on disk untouched). Built with the game's forms kit (G, cyl, cbox, f2, VIEW3D_JOBS).
// As built: one narrow, softly rounded box (rx 0.35, ry 0.4, rz 0.52, its edges rounded at 0.33), white all over; a groove recessed all the way round the
// middle; the diamond crystal inlaid flush at the front in a thin, shallow indent, in the Hydra Stone's crystal material; four clear portholes, two a side; no
// eyes; a small exit hole at the rear, the bubbles puffing out of it and rising; three short white legs (two under the body pointing back, one tail-like under
// the bubble hole); it floats a little. The front is +z. The exact white, the sizes, the windows' look and the bubbles' timing are the agent's suggestions.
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
  f2(9991, 'WATER TECHNICIAN (approved 2026-11-29; design only, not in the game).', () => design(2));   // design(2): white all over (design(1) kept the round 4 dark hull)
  VIEW3D_JOBS.waterZ1 = { id: 'waterZ1', form: 9991, color: WATER, idleAct: 0, action: [0, 1.0], pulse: true, brightCrystal: true, glowNormal: true };
})();
