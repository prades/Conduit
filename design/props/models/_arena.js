// THE ARENA'S BOWL KIT (2026-12-13; docs/FACILITY.md, "The arena's bowl"). The owner, 2026-12-13: "let's make the arena an actual arena [...] a lowered sunken in bowl area with stadium lamps around
// it, no truck keep it the way it is and remove the tanks of liquid too"; and of its look, "Rock and dirt". A card from another card game was named as the owner's inspiration: nothing here is taken
// from it (no art, layout, logo, name or character); this is a plain rocky bowl in the game's own low-poly look.
// A shared file (its name starts with "_"): nothing is baked from it, and nothing is built until the view asks. The game's 3D view builds these (dist/view3d.js takes every file of this folder) for
// the arena's boulders (props of kind `boulder`) and its floodlights marked `mast` (view3d/gamemap.js names this family, `arenakit`, for them); the 2D frame, the fallback, draws a boulder as a block
// of brown rock and a mast as the floodlight it was.
//   boulder.<r>.<s>   a boulder of radius r hundredths of a tile and look s (0 to 5): a big lump of the cave's brown rock with a smaller one or two against it, faceted, its foot a little under 0
//   mast              a stadium lamp: a lattice mast on a concrete footing, a bank of six lamps at its top facing +z (turned to the bowl by the view), their faces lit, a hood over them
// One unit a tile, the floor at 0, +x the game's x, +z the game's y (design/props/bake_props.js). Sizes, colours and the mast's height: the agent's, provisional.
PROPS.arenakit = { variants: ['mast', 'boulder.100.0'], canvas: [600, 900], build(name) {
  const g = new T.Group(), marks = {};
  const lin = h => { const c = new T.Color(h); c.convertSRGBToLinear(); return c; };
  const mat = (h, o) => new T.MeshStandardMaterial(Object.assign({ color: lin(h), roughness: 0.85, metalness: 0.05, flatShading: true }, o || {}));
  const glow = h => new T.MeshBasicMaterial({ color: lin(h), toneMapped: false });
  const put = (m, x, y, z) => { m.position.set(x, y, z); g.add(m); return m; };
  const box = (w, h, d, m, x, y, z) => put(new T.Mesh(new T.BoxGeometry(w, h, d), m), x, y, z);
  const rod = (a, b, r, m) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz), q = new T.Mesh(new T.BoxGeometry(r, L, r), m);
    q.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx / L, dy / L, dz / L)); g.add(q); return q; };
  const parts = String(name || '').split('.');
  if (parts[0] === 'boulder') {
    // a seeded lump: an icosahedron, each corner pushed in or out (the same corner the same way, so no crack opens), squashed a little, turned
    const R = Math.max(0.3, (+parts[1] || 100) / 100), s = (+parts[2] || 0) % 6;
    let sd = 977 + s * 7919; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const ROCK = ['#7a6248', '#6b553e', '#836a4e', '#5f4c38', '#735b42', '#8a7052'];
    const lump = (r, x, z, sq, col) => { const geo = new T.IcosahedronGeometry(1, 0), p = geo.attributes.position, seen = new Map();
      for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3); let f = seen.get(k); if (f === undefined) { f = 0.78 + rnd() * 0.4; seen.set(k, f); }
        p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * sq, p.getZ(i) * f); }
      geo.computeVertexNormals(); const m = new T.Mesh(geo, mat(col)); m.scale.set(r, r, r); m.rotation.y = rnd() * 6.283; m.position.set(x, r * sq * 0.72, z); g.add(m); return m; };
    lump(R, 0, 0, 0.72 + rnd() * 0.16, ROCK[s]);
    const n = 1 + (s % 2); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r2 = R * (0.38 + rnd() * 0.18); lump(r2, Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78, 0.7, ROCK[(s + 2 + i) % ROCK.length]); }
    return { g, marks };
  }
  // ── the stadium lamp ──
  const H = 3.6, B = 0.24, Tt = 0.11;   // (its height in tiles; half its foot's width and its top's)
  const steel = mat('#8b97a3', { roughness: 0.45, metalness: 0.55 }), dark = mat('#2b3139', { roughness: 0.6, metalness: 0.4 }), back = mat('#69757f', { roughness: 0.5, metalness: 0.5 }), conc = mat('#8f8a80', { roughness: 0.95 }), amber = mat('#e0a12a', { roughness: 0.55 });
  box(0.74, 0.22, 0.74, conc, 0, 0.11, 0); box(0.6, 0.05, 0.6, amber, 0, 0.245, 0);   // (the footing, a band of hazard paint round its top)
  const at = (t, sx, sz) => { const w = B + (Tt - B) * t; return [sx * w, 0.27 + t * (H - 0.27), sz * w]; };
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [sx, sz] of C) rod(at(0, sx, sz), at(1, sx, sz), 0.05, steel);   // the four legs, leaning in
  const N = 6; for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const [ax, az] = C[k], [bx, bz] = C[(k + 1) % 4], t0 = i / N, t1 = (i + 1) / N; rod(at(t0, ax, az), at(t1, bx, bz), 0.026, steel); }   // the lattice
  box(0.08, 0.5, 0.08, dark, 0, H + 0.2, -0.05);   // the stem up to the head
  // the head: a frame tipped down towards +z, two rows of three lamps in it, each a dark housing with a lit face; a hood over them
  const head = new T.Group(); head.position.set(0, H + 0.5, 0.05); head.rotation.x = 0.42; g.add(head);
  const hb = (w, h, d, m, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); head.add(q); return q; };
  hb(1.24, 0.76, 0.1, back, 0, 0, -0.04); for (const x of [-0.42, 0, 0.42]) hb(0.05, 0.7, 0.05, dark, x, 0, -0.11); hb(1.2, 0.05, 0.05, dark, 0, 0, -0.11); hb(1.32, 0.05, 0.32, steel, 0, 0.42, 0.06);   // (its back a lighter steel with a frame of ribs: it faces the camera from the far side of the bowl)
  const lit = glow('#fff3cf'), rim = glow('#ffd88a');
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = (c - 1) * 0.4, y = (r - 0.5) * 0.36; hb(0.34, 0.3, 0.16, dark, x, y, 0.07); const f = hb(0.27, 0.23, 0.02, lit, x, y, 0.155); f.userData.noInk = true; const e = hb(0.31, 0.02, 0.02, rim, x, y + 0.13, 0.156); e.userData.noInk = true; }
  marks.lamp = [0, H + 0.5, 0.2];
  return { g, marks };
} };
