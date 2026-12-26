// GRAVEL, THE ROCK ROBOT: three drafts of a body of his own (docs/ROCK-LINE.md §9). The owner, 2026-12-26: "ROCK Carrier: a body of his own"; his play: "charges and chews". Each a machine of the
// facility, as Toasty (a toaster) and Suds (a purification sub) are, in the ROCK line's blue-grey slate with amber lights. Same shape as view3d/robot.js's makers, so the one picked moves there:
// (T, accentHex) -> { holder, cores, setFull(n), tick(frame) }; a tile is 1, front is +z, it stands on y = 0. Drawn by design/robots/render-gravel.js.
const GRAVEL_KIT = (T, acc) => {
  const lin = hex => new T.Color(hex).convertSRGBToLinear();
  const std = (hex, metal, rough, flat) => { const m = new T.MeshStandardMaterial({ metalness: metal, roughness: rough, flatShading: !!flat }); m.color = lin(hex); return m; };
  const glow = (hex, k) => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(hex); if (k != null && k !== 1) m.color.multiplyScalar(k); return m; };
  const M = { slate: std('#64748a', 0.12, 0.62), slateDk: std('#3f4c5e', 0.15, 0.6), stone: std('#8593a5', 0, 0.9, true), stoneDk: std('#5b687a', 0, 0.95, true), stoneLt: std('#a9b4c2', 0, 0.9, true),
    graphite: std('#1f252e', 0.5, 0.5), rubber: std('#14171c', 0.05, 0.9), steel: std('#c3ccd6', 0.25, 0.35), band: std(acc, 0.2, 0.45), black: std('#07090c', 0.1, 0.7), dark: std('#2a3038', 0.4, 0.6),
    lit: glow(acc, 1.2), eye: glow('#ffc765', 1.35), ember: glow('#ff9a2e', 0.9), amber: std('#ffb74a', 0.05, 0.3, true) };
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const mesh = (g, m) => new T.Mesh(g, m), noInk = o => { o.userData.noInk = true; return o; };
  const cyl = (r0, r1, h, n, m) => mesh(new T.CylinderGeometry(r0, r1, h, n), m), axX = o => { o.rotation.z = Math.PI / 2; return o; };
  const tooth = (r, h, m, down) => { const t = mesh(new T.ConeGeometry(r, h, 4), m); t.rotation.y = Math.PI / 4; if (down) t.rotation.x = Math.PI; return t; };
  let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const pebble = (r, m) => { const p = mesh(new T.DodecahedronGeometry(r, 0), m); p.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); p.scale.set(1, 0.75 + rnd() * 0.35, 0.85 + rnd() * 0.3); return p; };
  const pile = (g, n, w, d, y, r) => { const L = []; for (let i = 0; i < n; i++) { const u = (rnd() - 0.5) * w, v = (rnd() - 0.5) * d, k = 1 - Math.hypot(u / w, v / d) * 1.5, p = pebble(r * (0.7 + rnd() * 0.6), i % 7 === 3 ? M.amber : [M.stone, M.stoneDk, M.stoneLt][i % 3]); g.add(at(p, u, y + Math.max(0, k) * r * 1.6, v)); L.push(p); } return L; };
  const lamp = (g, x, y, z, r, brow, side) => { const h = new T.Group(); h.position.set(x, y, z); g.add(h); const b = cyl(r * 1.25, r * 1.25, 0.06, 18, M.graphite); b.rotation.x = Math.PI / 2; h.add(b);   // a round headlamp for an eye, a slate lid over it
    const e = noInk(mesh(new T.CircleGeometry(r, 22), M.eye)); h.add(at(e, 0, 0, 0.033)); const p = noInk(mesh(new T.CircleGeometry(r * 0.36, 16), M.black)); h.add(at(p, -side * r * 0.12, -r * 0.05, 0.036));
    if (brow) { const l = cbox(r * 2.9, r * 0.75, 0.1, 0.012, M.slateDk); l.rotation.z = side * brow; h.add(at(l, 0, r * 0.92, 0.03)); } return e; };
  const finish = (holder, cores, tick) => { holder.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); const on = cores.map(c => c.material); const setFull = n => { cores.forEach((c, i) => { c.material = i < n ? on[i] : M.dark; }); }; tick(0); return { holder, cores, setFull, tick }; };
  return { M, at, mesh, noInk, cyl, axX, tooth, rnd, pebble, pile, lamp, finish };
};

// A · THE CRUSHER: a rock crusher on tracks. A hopper heaped with gravel for a hat, a wide toothed jaw that chews, headlamp eyes
function gravelCrusher(T, acc) {
  const { M, at, mesh, noInk, cyl, axX, tooth, pile, lamp, finish } = GRAVEL_KIT(T, acc), holder = new T.Group(), rig = new T.Group(), cores = []; holder.add(rig);
  for (const s of [-1, 1]) { const g = new T.Group(); g.position.x = s * 0.35; holder.add(g);   // his two tracks
    const sh = new T.Shape(), L = 0.3, r = 0.125; sh.moveTo(-L, 0); sh.lineTo(L, 0); sh.absarc(L, r, r, -Math.PI / 2, Math.PI / 2, false); sh.lineTo(-L, 2 * r); sh.absarc(-L, r, r, Math.PI / 2, Math.PI * 1.5, false);
    const t = mesh(new T.ExtrudeGeometry(sh, { depth: 0.17, bevelEnabled: false, curveSegments: 10 }), M.rubber); t.rotation.y = -Math.PI / 2; t.position.set(0.085, 0.012, 0); g.add(t);
    const per = 4 * L + 2 * Math.PI * r; for (let i = 0; i < 18; i++) { let d = i / 18 * per, x, y, a; if (d < 2 * L) { x = -L + d; y = 0; a = 0; } else if ((d -= 2 * L) < Math.PI * r) { const u = d / r; x = L + Math.sin(u) * r; y = r - Math.cos(u) * r; a = u; } else if ((d -= Math.PI * r) < 2 * L) { x = L - d; y = 2 * r; a = Math.PI; } else { const u = (d - 2 * L) / r; x = -L - Math.sin(u) * r; y = r + Math.cos(u) * r; a = Math.PI + u; }
      const p = cbox(0.19, 0.03, 0.06, 0.006, M.graphite); p.rotation.x = -a; g.add(at(p, 0, y + 0.012, x)); }
    for (const z of [-0.26, 0, 0.26]) g.add(at(axX(cyl(0.07, 0.07, 0.03, 16, M.band)), s * 0.09, 0.137, z)); }
  const body = new T.Group(); body.position.y = 0.24; rig.add(body);
  body.add(at(cbox(0.56, 0.12, 0.66, 0.03, M.slateDk), 0, 0.02, -0.02));   // the frame between them
  body.add(at(cbox(0.6, 0.4, 0.36, 0.05, M.slate), 0, 0.26, -0.17));        // his back
  const throat = noInk(cbox(0.5, 0.2, 0.3, 0.01, M.black)); body.add(at(throat, 0, 0.2, 0.12)); const fire = noInk(cbox(0.36, 0.1, 0.02, 0.01, M.ember)); body.add(at(fire, 0, 0.19, 0.275));
  body.add(at(cbox(0.64, 0.24, 0.52, 0.05, M.slate), 0, 0.42, 0.1));        // the upper jaw, his face on it
  for (let i = 0; i < 6; i++) body.add(at(tooth(0.052, 0.12, M.steel, true), -0.245 + i * 0.098, 0.27, 0.33));
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) body.add(at(tooth(0.045, 0.1, M.steel, true), s * 0.27, 0.275, 0.22 - i * 0.12));
  lamp(body, -0.16, 0.45, 0.37, 0.07, 0.28, -1); lamp(body, 0.16, 0.45, 0.37, 0.07, 0.28, 1);
  const jaw = new T.Group(); jaw.position.set(0, 0.1, -0.14); body.add(jaw);   // the lower jaw, hinged at the back
  jaw.add(at(cbox(0.66, 0.11, 0.56, 0.03, M.slateDk), 0, -0.03, 0.27)); for (let i = 0; i < 5; i++) { const w = cbox(0.055, 0.075, 0.012, 0.003, M.band); w.rotation.z = -0.5; jaw.add(at(w, -0.24 + i * 0.12, -0.03, 0.553)); }
  for (let i = 0; i < 5; i++) jaw.add(at(tooth(0.052, 0.11, M.steel), -0.2 + i * 0.1, 0.07, 0.49)); for (const s of [-1, 1]) jaw.add(at(axX(cyl(0.075, 0.075, 0.05, 16, M.band)), s * 0.34, 0.02, 0));
  const hop = mesh(new T.CylinderGeometry(0.47, 0.3, 0.24, 4), M.slate); hop.rotation.y = Math.PI / 4; body.add(at(hop, 0, 0.66, -0.02)); const lip = mesh(new T.CylinderGeometry(0.5, 0.49, 0.05, 4), M.band); lip.rotation.y = Math.PI / 4; body.add(at(lip, 0, 0.79, -0.02));   // the hopper and its gravel
  const heap = new T.Group(); heap.position.set(0, 0.81, -0.02); body.add(heap); const L = pile(heap, 26, 0.5, 0.5, 0, 0.085);
  for (let i = 0; i < 3; i++) { const c = noInk(mesh(new T.SphereGeometry(0.032, 12, 8), M.lit)); body.add(at(c, 0.31, 0.32, -0.28 + i * 0.09)); cores.push(c); const d = noInk(c.clone()); d.position.x = -0.31; body.add(d); }
  const pipe = cyl(0.04, 0.045, 0.34, 12, M.graphite); body.add(at(pipe, -0.2, 0.62, -0.38)); body.add(at(cyl(0.055, 0.055, 0.04, 12, M.steel), -0.2, 0.8, -0.38));
  const tick = f => { const c = f % 260 < 130 ? Math.abs(Math.sin(f / 9)) : 0.25 + Math.sin(f / 40) * 0.06; jaw.rotation.x = 0.05 + c * 0.24; rig.position.y = (1 - c) * 0.012; body.rotation.z = Math.sin(f / 5) * 0.006; L.forEach((p, i) => { p.rotation.y += 0; p.position.x += Math.sin(f / 4 + i) * 0; }); };
  return finish(holder, cores, tick);
}

// B · THE ROLLER: a road roller. One huge stone drum in front that he leans on and rocks, a comb of teeth that scrapes it, a visor with two amber eyes, a beacon
function gravelRoller(T, acc) {
  const { M, at, mesh, noInk, cyl, axX, tooth, rnd, pebble, pile, lamp, finish } = GRAVEL_KIT(T, acc), holder = new T.Group(), rig = new T.Group(), cores = []; holder.add(rig);
  const drum = new T.Group(); drum.position.set(0, 0.34, 0.24); rig.add(drum); const st = axX(cyl(0.335, 0.335, 0.74, 15, M.stone)); drum.add(st);
  for (let i = 0; i < 34; i++) { const a = rnd() * 6.283, x = (rnd() - 0.5) * 0.66, p = pebble(0.035 + rnd() * 0.035, i % 8 === 2 ? M.amber : i % 2 ? M.stoneDk : M.stoneLt); drum.add(at(p, x, Math.cos(a) * 0.32, Math.sin(a) * 0.32)); }
  for (const s of [-1, 1]) { drum.add(at(axX(cyl(0.2, 0.2, 0.03, 6, M.slateDk)), s * 0.385, 0, 0)); drum.add(at(axX(cyl(0.09, 0.09, 0.06, 6, M.band)), s * 0.4, 0, 0));
    const arm = cbox(0.06, 0.12, 0.62, 0.02, M.slate); arm.rotation.x = 0.28; rig.add(at(arm, s * 0.44, 0.42, 0.0)); }   // the yoke
  const cab = new T.Group(); cab.position.set(0, 0.3, -0.26); rig.add(cab);
  cab.add(at(cbox(0.82, 0.14, 0.44, 0.04, M.slateDk), 0, 0.0, -0.02)); cab.add(at(cbox(0.62, 0.44, 0.42, 0.07, M.slate), 0, 0.28, 0)); cab.add(at(cbox(0.63, 0.06, 0.43, 0.02, M.band), 0, 0.12, 0));
  const comb = cbox(0.62, 0.05, 0.08, 0.015, M.graphite); cab.add(at(comb, 0, 0.36, 0.25)); for (let i = 0; i < 7; i++) { const t = tooth(0.042, 0.12, M.steel, true); cab.add(at(t, -0.255 + i * 0.085, 0.29, 0.28)); }   // the teeth that scrape the drum: his mouth
  cab.add(at(cbox(0.56, 0.2, 0.04, 0.04, M.black), 0, 0.5, 0.22)); lamp(cab, -0.14, 0.5, 0.25, 0.06, 0.32, -1); lamp(cab, 0.14, 0.5, 0.25, 0.06, 0.32, 1);
  cab.add(at(cbox(0.72, 0.07, 0.54, 0.03, M.slateDk), 0, 0.64, 0.02)); cab.add(at(cyl(0.075, 0.085, 0.04, 16, M.graphite), 0, 0.69, 0)); const bec = noInk(mesh(new T.SphereGeometry(0.07, 16, 10, 0, 6.283, 0, 1.571), M.lit)); cab.add(at(bec, 0, 0.71, 0));   // the roof and its beacon
  for (let i = 0; i < 3; i++) { const c = noInk(cbox(0.09, 0.03, 0.02, 0.006, M.lit)); cab.add(at(c, -0.13 + i * 0.13, 0.64, 0.295)); cores.push(c); }
  const bin = new T.Group(); bin.position.set(0, 0.24, -0.3); cab.add(bin); bin.add(at(cbox(0.56, 0.2, 0.2, 0.03, M.slateDk), 0, 0, 0)); pile(bin, 12, 0.44, 0.12, 0.1, 0.06);
  const wheels = []; for (const s of [-1, 1]) { const w = new T.Group(); w.position.set(s * 0.4, -0.08, -0.12); cab.add(w); w.add(axX(cyl(0.22, 0.22, 0.14, 18, M.rubber))); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, p = cbox(0.145, 0.05, 0.05, 0.008, M.graphite); p.rotation.x = -a; w.add(at(p, 0, Math.cos(a) * 0.215, Math.sin(a) * 0.215)); } w.add(at(axX(cyl(0.1, 0.1, 0.03, 6, M.band)), s * 0.075, 0, 0)); wheels.push(w); }
  const tick = f => { const push = Math.sin(f / 26) * 0.045; rig.position.z = push; drum.rotation.x = push / 0.335; wheels.forEach(w => { w.rotation.x = push / 0.22; }); cab.rotation.x = Math.cos(f / 26) * 0.02; bec.scale.setScalar(1 + Math.max(0, Math.sin(f / 12)) * 0.12); };
  return finish(holder, cores, tick);
}

// C · THE TUMBLER: a cement mixer. His whole head is the turning drum, its mouth ringed with teeth and full of tumbling gravel, a headlamp eye on each side
function gravelTumbler(T, acc) {
  const { M, at, mesh, noInk, cyl, axX, tooth, rnd, pebble, lamp, finish } = GRAVEL_KIT(T, acc), holder = new T.Group(), rig = new T.Group(), cores = []; holder.add(rig);
  rig.add(at(cbox(0.46, 0.12, 0.78, 0.03, M.slateDk), 0, 0.2, -0.02)); rig.add(at(cbox(0.52, 0.1, 0.09, 0.025, M.band), 0, 0.2, 0.39));
  for (const s of [-1, 1]) for (const z of [-0.26, 0.24]) { const w = new T.Group(); w.position.set(s * 0.3, 0.15, z); rig.add(w); w.add(axX(cyl(0.15, 0.15, 0.13, 18, M.rubber))); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, p = cbox(0.135, 0.04, 0.04, 0.006, M.graphite); p.rotation.x = -a; w.add(at(p, 0, Math.cos(a) * 0.145, Math.sin(a) * 0.145)); } w.add(at(axX(cyl(0.07, 0.07, 0.03, 6, M.band)), s * 0.07, 0, 0)); }
  for (const s of [-1, 1]) { const p = cbox(0.07, 0.46, 0.13, 0.02, M.slate); p.rotation.x = -0.12; rig.add(at(p, s * 0.42, 0.44, -0.02)); rig.add(at(cbox(0.18, 0.07, 0.13, 0.015, M.slate), s * 0.33, 0.24, 0)); rig.add(at(axX(cyl(0.08, 0.08, 0.09, 16, M.band)), s * 0.42, 0.66, -0.05)); }   // the fork he hangs in
  const tilt = new T.Group(); tilt.position.set(0, 0.66, -0.05); tilt.rotation.x = 1.12; rig.add(tilt); const spin = new T.Group(); tilt.add(spin);   // (its +y the drum's axis, leaning out to the front)
  const prof = [[0.02, -0.38], [0.2, -0.37], [0.33, -0.24], [0.375, -0.06], [0.37, 0.08], [0.3, 0.28], [0.27, 0.38]].map(q => new T.Vector2(q[0], q[1])); const shell = mesh(new T.LatheGeometry(prof, 14), M.stone); shell.material = M.slate; spin.add(shell);
  for (const y of [-0.06, 0.1]) { const r = mesh(new T.TorusGeometry(0.378 - (y > 0 ? 0.012 : 0), 0.022, 8, 28), y > 0 ? M.slateDk : M.band); r.rotation.x = Math.PI / 2; spin.add(at(r, 0, y, 0)); }
  for (let i = 0; i < 12; i++) { const a = rnd() * 6.283, y = -0.2 + rnd() * 0.4, r = 0.365 - Math.max(0, y - 0.05) * 0.3, p = pebble(0.04 + rnd() * 0.03, i % 5 === 1 ? M.amber : M.stoneDk); spin.add(at(p, Math.cos(a) * r, y, Math.sin(a) * r)); }
  const rim = mesh(new T.TorusGeometry(0.275, 0.04, 10, 26), M.slateDk); rim.rotation.x = Math.PI / 2; spin.add(at(rim, 0, 0.38, 0)); const hole = noInk(mesh(new T.CircleGeometry(0.262, 26), M.black)); hole.rotation.x = -Math.PI / 2; spin.add(at(hole, 0, 0.31, 0));
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, t = mesh(new T.ConeGeometry(0.046, 0.14, 4), M.steel); t.position.set(Math.cos(a) * 0.2, 0.39, Math.sin(a) * 0.2); t.rotation.z = Math.PI / 2; const h = new T.Group(); h.add(t); t.position.set(0.2, 0.39, 0); h.rotation.y = -a; spin.add(h); }
  const tum = []; for (let i = 0; i < 9; i++) { const p = pebble(0.05 + rnd() * 0.02, i % 4 === 1 ? M.amber : i % 2 ? M.stone : M.stoneLt); tilt.add(p); tum.push(p); }
  for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * 0.3, 0.98, 0.2); g.rotation.y = s * 0.12; rig.add(g); const stalk = cyl(0.025, 0.03, 0.3, 10, M.graphite); stalk.rotation.z = s * 0.5; stalk.position.set(s * 0.06, -0.15, -0.08); g.add(stalk); lamp(g, 0, 0, 0, 0.075, 0.3, s); }
  rig.add(at(cbox(0.4, 0.26, 0.2, 0.04, M.slate), 0, 0.36, -0.42)); for (let i = 0; i < 3; i++) { const c = noInk(mesh(new T.SphereGeometry(0.03, 12, 8), M.lit)); rig.add(at(c, -0.1 + i * 0.1, 0.2, 0.44)); cores.push(c); }
  const tick = f => { spin.rotation.y = f * 0.03; rig.position.y = Math.abs(Math.sin(f / 7)) * 0.008; rig.rotation.z = Math.sin(f / 23) * 0.012; tum.forEach((p, i) => { const a = Math.PI * 0.5 + Math.sin(f / 15 + i * 0.7) * 0.9 + i * 0.12, r = 0.09 + (i % 3) * 0.045; p.position.set(Math.cos(a) * r, 0.34, Math.sin(a) * r); p.rotation.x = f / 12 + i; }); };
  return finish(holder, cores, tick);
}
const GRAVEL_DRAFTS = { crusher: gravelCrusher, roller: gravelRoller, tumbler: gravelTumbler };
