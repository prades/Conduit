// THE CIRCUIT'S ROBOT, THE CARRIER (view3d/robot.js; docs/FACILITY-CIRCUIT.md §2.1). The owner, 2026-12-04, of draft 1's four robots (design/robots/robots-draft1.png): "I like the carrier"; then
// "All Carriers, each in its style's colour". Redrawn 2026-12-29 (the owner: "I want to make the carriers polished up a little bit. They don't need to have faces"; "a Mars Rover [...] in the slightest sense
// [...] little tools and stuff on the sides maybe look a little bit like R2-D2"; "the followers need to be the actual top of these little nodes that are on top of the robot"; "each of the different elements
// needs to move around in a elemental way"; of the first drawing, "polished these. These look like crap, but you got the right direction"): a smooth round pale body with curved panels let into it, no face,
// a dark plate with three lamps; a claw arm folded at its right, a small dish and two canisters let into its left, a finned pack behind. ON TOP, THREE CUPS, the front one lower, EACH WITH AN UNEVOLVED FOLLOWER SAT
// DOWN IN IT: the follower's own glass is the cup's top. Under it, what it moves on, its element's own (CARRIER_GAIT). It was a six-sided drum on four legs, an eye bar, three hex capsules under a dome.
// Every proportion the agent's, PROVISIONAL. A tile is 1; its front is +z; it stands on y = 0.
//   view3dCarrier(T, accentHex, element) -> { holder, cores, setFull(n) (n of the three whose fighting creature is still aboard: the others' lights dark), moving (kept apart when the view joins the rest),
//     tick(frame, walked), cases: [{ x, z, y (where a follower's feet are, sat in its cup), top (its feet on the rim), a (the way outward) }], peek(p) (what view3dPeek says of this moment, or null) }
const CARRIER_NEST = { ring: 0.185, r: 0.148, rim: [0.675, 0.76, 0.76], egg: 0.345, sunk: 0.84 };   // (its cups: how far from the middle, their size, each one's rim's height; the followers' size, in the egg model's units, and how far its feet are under the rim when it sits)
// what every Carrier is drawn with: its materials and a few shapes. arc: a plate curved round the body, `a` its middle (0 the front, + its left), `w` its width in radians, from y0 to y1, its face at radius r, `t` thick
function _carKit(T, acc) {
  const K = { T, PI: Math.PI, acc }, PI = Math.PI, lin = hex => new T.Color(hex).convertSRGBToLinear(); K.lin = lin;
  K.std = (hex, metal, rough, op) => { const m = new T.MeshStandardMaterial({ metalness: metal, roughness: rough }); m.color = lin(hex); if (op) { m.transparent = true; m.opacity = op; m.depthWrite = false; } return m; };
  K.glow = (hex, k, op) => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(hex); if (k) m.color.multiplyScalar(k); if (op) { m.transparent = true; m.opacity = op; m.depthWrite = false; } return m; };
  K.shade = (hex, k) => '#' + new T.Color(hex).lerp(new T.Color(k < 0 ? 0x101820 : 0xffffff), Math.abs(k)).getHexString();
  K.pale = K.std('#eef3f5', 0.03, 0.4); K.grey = K.std('#a9b6c0', 0.1, 0.5); K.ink = K.std('#2b323d', 0.35, 0.5); K.steel = K.std('#8b97a5', 0.45, 0.38); K.gold = K.std('#dcb266', 0.3, 0.4); K.band = K.std(acc, 0.12, 0.4); K.deep = K.std(K.shade(acc, -0.42), 0.12, 0.45); K.lit = K.glow(acc); K.hot = K.glow(K.shade(acc, 0.6), 1.15);
  K.at = (m, x, y, z) => { m.position.set(x, y, z); return m; }; K.noInk = m => { m.userData.noInk = true; return m; }; K.V = (x, y, z) => new T.Vector3(x, y, z);
  K.cyl = (a, b, h, m, n) => new T.Mesh(new T.CylinderGeometry(a, b, h, n || 28), m); K.ball = (r, m, n) => new T.Mesh(new T.SphereGeometry(r, n || 18, Math.ceil((n || 18) * 0.7)), m); K.ring = (r, t, m, n) => { const o = new T.Mesh(new T.TorusGeometry(r, t, 10, n || 40), m); o.rotation.x = PI / 2; return o; };
  K.lathe = (pts, m, n) => new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n || 44), m); K.side = o => { o.rotation.z = PI / 2; return o; };
  K.limb = (a, b, r0, r1, m) => { const d = K.V(...b).sub(K.V(...a)), o = K.cyl(r1, r0, d.length(), m, 14); o.position.copy(K.V(...a)).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(K.V(0, 1, 0), d.normalize()); return o; };
  K.arc = (a, w, y0, y1, r, t, m, bv) => { bv = bv == null ? 0.007 : bv; const s = new T.Shape(), g0 = PI / 2 - w / 2 + bv / r, g1 = PI / 2 + w / 2 - bv / r; s.absarc(0, 0, r - bv, g0, g1, false); s.absarc(0, 0, r - t, g1, g0, true); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.002, y1 - y0 - 2 * bv), bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelSegments: 2, curveSegments: 12 }); g.rotateX(PI / 2); g.translate(0, y1 - bv, 0); const o = new T.Mesh(g, m); o.rotation.y = a; return o; };
  return K;
}
// HOW EACH CARRIER GETS ABOUT, ITS ELEMENT'S OWN WAY (the owner, 2026-12-29: "scrap the only Mars Rover wheels idea each of the different elements needs to move around in a elemental way so the ice carrier is an
// elemental puck"; TOASTY left as he is: "just leave toasty alone"). The ice puck is the owner's; the other four are the agent's, PROVISIONAL: CORE the heavy one, on six big rover wheels; TOXIC on a foot of slime
// that oozes along; ELECTRIC hung in the air over a coil, throwing sparks at the floor; FLUX over a hole that the floor itself is bent down into.
// Each is given the kit, `holder` (still) and `rig` (the body, which it may lift and lean; its belly is at y 0.25), and answers { moving, tick(frame, how far it has gone in tiles, how much it is moving 0..1) }.
const CARRIER_GAIT = {
  core(K, holder, rig) { const { T, PI, at, cyl, limb, side, V } = K, WR = 0.135, WX = 0.395, ZS = [0.315, 0, -0.315], axles = [], tyre = K.std('#3b444f', 0.2, 0.7);
    const tp = [[0.085, -0.072], [0.118, -0.072], [0.131, -0.058], [0.131, 0.058], [0.118, 0.072], [0.085, 0.072]];
    for (const z of ZS) { const ax = at(new T.Group(), 0, WR, z); holder.add(ax); axles.push(ax);
      for (const s of [-1, 1]) { const w = at(new T.Group(), s * WX, 0, 0); ax.add(w); w.add(side(K.lathe(tp, tyre, 28)));
        for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, g = cbox(0.146, 0.02, 0.032, 0.006, K.steel); g.rotation.x = -a; w.add(at(g, 0, Math.cos(a) * 0.13, -Math.sin(a) * 0.13)); }
        w.add(at(side(K.lathe([[0, 0.02], [0.05, 0.02], [0.088, 0.045], [0.088, -0.045], [0, -0.045]].map(p => [p[0], -s * p[1]]), K.pale, 28)), 0, 0, 0)); w.add(at(side(cyl(0.038, 0.044, 0.05, K.band, 6)), s * 0.04, 0, 0)); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.26; w.add(at(side(cyl(0.008, 0.008, 0.02, K.ink, 8)), s * 0.043, Math.cos(a) * 0.063, Math.sin(a) * 0.063)); } } }
    for (const s of [-1, 1]) { const X = s * 0.3, P = [X, 0.37, 0.03], F = [X, 0.31, 0.24], Q = [X, 0.265, -0.155], L = (a, b) => holder.add(limb(a, b, 0.026, 0.026, K.grey)), J = (p, r) => { const o = side(cyl(r, r, 0.07, K.ink, 18)); holder.add(at(o, ...p)); const c = side(cyl(r * 0.55, r * 0.55, 0.084, K.gold, 12)); holder.add(at(c, ...p)); };
      L(P, F); L(F, [X, WR, ZS[0]]); L(P, Q); L(Q, [X, WR, ZS[1]]); L(Q, [X, WR, ZS[2]]); J(P, 0.052); J(F, 0.036); J(Q, 0.042); for (const z of ZS) holder.add(at(side(cyl(0.03, 0.03, 0.08, K.steel, 14)), s * 0.325, WR, z)); }
    return { moving: axles, tick(f, w, go) { for (const ax of axles) ax.rotation.x = w / WR; rig.position.y = 0.035 + Math.abs(Math.sin(w * 5)) * 0.012 * go; rig.rotation.x = Math.sin(w * 5) * 0.016 * go; rig.rotation.z = Math.sin(w * 3.1) * 0.012 * go; } }; },
  // ICE: a puck, smooth and round as a hockey puck and polished, of deep blue ice: its side cut in diamonds for grip, a snowflake alight in its top, a hard shine along its edge, frost feathering out over the floor
  // under it (the owner, 2026-12-29, of the first, a slab with snow and crystals on it: "I don't like the visual design of the ice puck"); it glides, turning slowly under the body, which leans into the slide
  ice(K, holder, rig) { const { T, PI, at, cyl, ring, noInk } = K, deep = K.std('#3fa3e0', 0.05, 0.12), top = K.std('#a9e2fb', 0.03, 0.12), cut = K.std('#8bd3f8', 0.03, 0.2), white = K.glow('#ffffff', 1.05), puck = new T.Group(), flecks = []; holder.add(puck);
    puck.add(K.lathe([[0, 0.012], [0.41, 0.012], [0.455, 0.026], [0.474, 0.05], [0.474, 0.118], [0.456, 0.142], [0.425, 0.152]], deep, 60)); puck.add(K.lathe([[0.432, 0.15], [0.42, 0.158], [0.404, 0.154], [0.396, 0.15], [0, 0.15]], top, 60)); puck.add(at(noInk(ring(0.396, 0.006, white, 60)), 0, 0.151, 0));
    for (let i = 0; i < 32; i++) { const a = i / 32 * PI * 2, d = noInk(new T.Mesh(new T.OctahedronGeometry(1, 0), i % 2 ? cut : top)); d.scale.set(0.04, 0.03, 0.011); d.rotation.y = a; puck.add(at(d, Math.sin(a) * 0.472, 0.084, Math.cos(a) * 0.472)); }
    const bar = (l, w, x, z, r, G) => { const o = noInk(new T.Mesh(new T.PlaneGeometry(w, l), white)); o.rotation.set(-PI / 2, 0, r); G.add(at(o, x, 0, z)); }; for (let i = 0; i < 6; i++) { const G = at(new T.Group(), 0, 0.1535, 0); G.rotation.y = i * PI / 3 + PI / 6; puck.add(G); bar(0.15, 0.014, 0, 0.305, 0, G); for (const s of [-1, 1]) { bar(0.05, 0.011, s * 0.019, 0.35, s * 0.8, G); bar(0.07, 0.011, s * 0.026, 0.315, s * 0.8, G); } }
    for (const [a, w] of [[-0.95, 1.1], [0.42, 0.26], [2.3, 0.7]]) { const o = noInk(new T.Mesh(new T.TorusGeometry(0.459, 0.0085, 6, 24, w), white)); o.rotation.x = PI / 2; const g = at(new T.Group(), 0, 0.139, 0); g.rotation.y = a; g.add(o); holder.add(g); }   // (its shine: stays towards the light while the puck turns)
    { const s = new T.Shape(), n = 60; for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, r = i % 2 ? 0.485 : 0.545 + 0.055 * Math.sin(i * 1.7) + 0.04 * Math.sin(i * 0.83); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * (i === n ? 0.545 : r), Math.sin(a) * (i === n ? 0.545 : r)); } const o = noInk(new T.Mesh(new T.ShapeGeometry(s), K.glow('#eaf9ff', 1, 0.5))); o.rotation.x = -PI / 2; puck.add(at(o, 0, 0.008, 0)); }
    holder.add(at(cyl(0.225, 0.25, 0.1, K.ink), 0, 0.21, 0)); holder.add(at(noInk(ring(0.252, 0.012, K.lit, 44)), 0, 0.166, 0));
    const fm = K.glow('#ffffff', 1, 0.9); for (let i = 0; i < 8; i++) { const o = noInk(new T.Mesh(new T.OctahedronGeometry(0.022, 0), fm)); holder.add(o); flecks.push(o); }
    return { moving: [puck].concat(flecks), tick(f, w, go) { puck.rotation.y = w * 1.3 + f / 700; rig.position.y = 0.03; rig.rotation.x = go * 0.11; rig.rotation.z = Math.sin(w * 1.7) * 0.06 * go; flecks.forEach((o, i) => { const u = ((f + i * 11) % 88) / 88; o.position.set(Math.sin(i * 2.6) * (0.36 + u * 0.14), 0.05 + Math.sin(u * PI) * 0.13, -0.44 - u * 0.4); o.scale.setScalar(go * (1 - u) + 0.001); }); } }; },
  // TOXIC: a foot of slime, as a snail's, held up under it by an iron collar: thick lip, bubbles swelling in it, runs of it down over the collar; it swells and stretches as it goes
  toxic(K, holder, rig) { const { T, PI, at, ball } = K, goo = K.std('#5fd633', 0, 0.1), deep = K.std('#2f8f2a', 0, 0.2), shine = K.std(K.shade(K.acc, 0.55), 0, 0.05), foot = new T.Group(), bs = []; holder.add(foot);
    const blob = (pts, m, amp, tail) => { const g = new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getPoints(26), 56), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = P.getY(i), a = Math.atan2(x, z), low = Math.max(0, 1 - y / 0.19), k = 1 + (Math.sin(a * 5 + 1.3) * 0.055 + Math.sin(a * 3 + 0.4) * 0.05) * amp * low; P.setX(i, x * k * (z < 0 ? 1 + z * tail * 0.5 * low : 1)); P.setZ(i, z * k + (z < 0 ? z * tail * low : 0)); } g.computeVertexNormals(); return new T.Mesh(g, m); };
    foot.add(blob([[0.46, 0.006], [0.48, 0.018], [0.47, 0.034], [0.43, 0.04], [0.38, 0.04]], deep, 1.1, 0.32)); foot.add(blob([[0.415, 0.012], [0.438, 0.04], [0.425, 0.078], [0.385, 0.115], [0.35, 0.155], [0.305, 0.205], [0.27, 0.25]], goo, 1, 0.3));
    for (const [a, r, y, k] of [[0.5, 0.385, 0.1, 0.05], [0.85, 0.4, 0.07, 0.03], [-0.55, 0.41, 0.07, 0.04], [-1.5, 0.375, 0.11, 0.045], [1.75, 0.39, 0.09, 0.05], [2.6, 0.42, 0.08, 0.04]]) { const b = ball(k, shine, 16); b.scale.y = 0.8; foot.add(at(b, Math.sin(a) * r, y, Math.cos(a) * r)); }
    rig.add(K.lathe([[0.27, 0.215], [0.318, 0.222], [0.33, 0.245], [0.318, 0.268], [0.27, 0.275]], K.ink)); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + 0.31; rig.add(at(ball(0.014, K.gold, 10), Math.sin(a) * 0.33, 0.245, Math.cos(a) * 0.33)); }
    for (const [a, h] of [[0.36, 0.1], [0.62, 0.06], [-0.9, 0.09], [2.3, 0.1], [-2.3, 0.07]]) { rig.add(K.arc(a, 0.15, 0.27 - h, 0.29, 0.348, 0.03, goo, 0.012)); const b = ball(0.034, goo, 14); b.scale.y = 1.15; rig.add(at(b, Math.sin(a) * 0.332, 0.27 - h, Math.cos(a) * 0.332)); }
    for (let i = 0; i < 6; i++) { const b = ball(0.03, i % 2 ? shine : goo, 12); foot.add(b); bs.push(b); }
    return { moving: [foot].concat(bs), tick(f, w, go) { const s = Math.sin(w * 8) * go, b = Math.sin(f / 34) * 0.015; foot.scale.set(1 - s * 0.06 + b, 1 + s * 0.12 - b, 1 + s * 0.12 + b); rig.position.y = 0.03 + s * 0.02 - b * 0.4; rig.rotation.x = s * 0.045; rig.rotation.z = Math.sin(f / 47) * 0.012;
      bs.forEach((o, i) => { const u = ((f + i * 41) % 240) / 240, a = i * 2.4 + 0.3, r = 0.405 - (i % 3) * 0.03; o.position.set(Math.sin(a) * r, 0.055 + u * 0.05, Math.cos(a) * r); o.scale.setScalar(u < 0.9 ? 0.25 + u : u < 0.95 ? 1.4 : 0.001); }); } }; },
  // ELECTRIC: it hangs in the air; under it a fat copper coil, a round terminal and three prongs, and lightning jumping from them to the floor
  electric(K, holder, rig) { const { T, PI, at, cyl, ball, ring } = K, copper = K.std('#d5803a', 0.3, 0.35), wrap = K.std('#8f4a1c', 0.3, 0.45), coil = new T.Group(), spin = new T.Group(), bolts = [], edge = K.glow(K.shade(K.acc, -0.1)), white = K.glow('#fffbe0', 1.2); rig.add(coil); holder.add(spin);
    coil.add(ring(0.268, 0.056, copper, 44)); coil.children[0].position.y = 0.205; for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, o = new T.Mesh(new T.TorusGeometry(0.057, 0.009, 6, 14), wrap); o.rotation.y = a; coil.add(at(o, Math.cos(a) * 0.268, 0.205, -Math.sin(a) * 0.268)); }
    coil.add(K.lathe([[0, 0.05], [0.05, 0.06], [0.075, 0.09], [0.13, 0.13], [0.2, 0.2], [0, 0.2]], K.ink)); coil.add(at(ball(0.062, white), 0, 0.045, 0)); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + PI / 3, u = [Math.sin(a), Math.cos(a)]; rig.add(K.limb([u[0] * 0.32, 0.3, u[1] * 0.32], [u[0] * 0.4, 0.2, u[1] * 0.4], 0.03, 0.026, K.pale)); rig.add(K.limb([u[0] * 0.4, 0.2, u[1] * 0.4], [u[0] * 0.38, 0.085, u[1] * 0.38], 0.026, 0.01, K.band)); rig.add(at(K.noInk(ball(0.024, white, 12)), u[0] * 0.38, 0.075, u[1] * 0.38)); }
    const zig = [[0.03, 0], [-0.052, -0.17], [-0.008, -0.155], [-0.058, -0.34], [0.05, -0.12], [0.004, -0.135], [0.07, 0]], bolt = (k, m) => { const s = new T.Shape(); zig.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p[0] * k + 0.0, p[1])); s.closePath(); m.side = T.DoubleSide; return K.noInk(new T.Mesh(new T.ShapeGeometry(s), m)); };
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, G = at(new T.Group(), Math.sin(a) * 0.37, 0.36, Math.cos(a) * 0.37), b = bolt(1.7, edge), c = bolt(0.85, white); c.position.set(0.004, -0.004, 0.006); G.rotation.set(-0.22, a, i % 2 ? 0.16 : -0.16, 'YXZ'); G.add(b, c); spin.add(G); bolts.push(G); }
    const pool = K.glow(K.acc, 1, 0.3), p = K.noInk(new T.Mesh(new T.RingGeometry(0.36, 0.43, 40), pool)); p.rotation.x = -PI / 2; holder.add(at(p, 0, 0.008, 0));
    return { moving: [coil, spin, p].concat(bolts), tick(f, w, go) { rig.position.y = 0.17 + Math.sin(f / 23) * 0.018; rig.rotation.x = go * 0.09; rig.rotation.z = Math.sin(f / 37) * 0.02; const q = Math.floor(f / 6); spin.rotation.y = q * 2.3 + w; bolts.forEach((b, i) => { b.visible = (q * 5 + i * 3) % 7 < 4 + Math.round(go * 2); b.scale.setScalar(0.86 + ((q + i * 3) % 4) * 0.09); }); pool.opacity = 0.14 + 0.22 * Math.abs(Math.sin(q * 2.3)); coil.rotation.y = f / 60; } }; },
  // FLUX: space sinks under it: the floor's own tiles are drawn in round it, bent and turned down into a dark hole (view3d/core.js warp, asked for by view3d/gameview.js robot; the owner, 2026-12-29: "I also don't like
  // how you're skipping a cool design where the floor is warped in with the flux car"), light turning in the hole's throat; six little floor tiles have come loose and circle down into it; a crystal under the body
  // points in; now and then the body slips, thin for a moment, then back. `warp`: how far out the floor is bent (tiles) and how hard at rest
  flux(K, holder, rig) { const { T, PI, at } = K, hole = new T.Group(), bits = []; holder.add(hole);
    { const R = 14, N = 72, pos = [], col = [], idx = [], c0 = new T.Color(0x0b0316), c1 = K.lin(K.acc), c2 = K.lin(K.shade(K.acc, 0.7)), c = new T.Color(); for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const u = j / R, a = i / N * PI * 2, r = 0.3 * u; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); const s = Math.pow(0.5 + 0.5 * Math.sin(a * 3 + Math.log(u + 0.08) * 5.2), 3) * Math.min(1, u * 1.6); c.copy(c0).lerp(c1, s * 0.9).lerp(c2, Math.pow(s, 6) * 0.6); if (u < 0.16) c.lerp(c2, 0.9); col.push(c.r, c.g, c.b, u > 0.7 ? (1 - u) / 0.3 : 1); }
      for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i; idx.push(p, p + N + 1, p + 1, p + 1, p + N + 1, p + N + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, side: T.DoubleSide, depthWrite: false }); hole.add(at(K.noInk(new T.Mesh(g, m)), 0, 0.014, 0)); }
    const gem = new T.Group(); rig.add(gem); gem.add(at(K.cyl(0.13, 0.004, 0.24, K.lit, 6), 0, 0.11, 0)); gem.add(at(K.cyl(0.17, 0.185, 0.05, K.ink, 6), 0, 0.245, 0));
    const tile = K.std('#dfe7ec', 0.02, 0.5), side = K.std(K.shade(K.acc, -0.1), 0.1, 0.4); for (let i = 0; i < 6; i++) { const g = new T.Group(); g.add(at(K.cyl(0.1, 0.1, 0.018, tile, 6), 0, 0.012, 0)); g.add(K.cyl(0.092, 0.07, 0.03, side, 6)); holder.add(g); bits.push(g); }
    return { warp: { r: 1.5, k: 1 }, moving: [hole, gem].concat(bits), tick(f, w, go) { hole.rotation.y = f / 38 + w * 2; gem.rotation.y = f / 40;
      bits.forEach((b, i) => { const u = ((f + i * 80) % 480) / 480, r = 0.74 * (1 - u * u) + 0.1, a = i * 1.05 + f / 90 + u * u * 5; b.position.set(Math.cos(a) * r, 0.05 + Math.sin(Math.min(1, u * 1.3) * PI) * 0.24, Math.sin(a) * r); b.rotation.set(Math.sin(f / 31 + i) * 0.5 * Math.min(1, u * 3), a, u * 1.4); b.scale.setScalar(Math.max(0.001, Math.min(1, u * 7) * Math.min(1, (1 - u) * 2.2))); });   // (each comes up out of the floor, circles in and goes down the hole)
      const t = f % 540, u = t < 16 ? Math.sin(t / 16 * PI) : 0; rig.position.y = 0.14 + Math.sin(f / 29) * 0.022 + u * 0.05; rig.scale.set(1 - u * 0.55, 1 + u * 0.16, 1 - u * 0.3); rig.rotation.x = go * 0.08; rig.rotation.y = u * 0.6; } }; } };
function view3dCarrier(T, acc, style) {
  const K = _carKit(T, acc), { PI, at, noInk, cyl, ring, limb, arc, side, ball } = K, N = CARRIER_NEST;
  const glass = new T.MeshStandardMaterial({ color: 0xb4d8ff, transparent: true, opacity: 0.4, metalness: 0, roughness: 0.02, depthWrite: false }), shine = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }), dark = K.std('#46505c', 0.3, 0.6);
  const holder = new T.Group(), rig = new T.Group(), cores = [], lamps = [], rings = [], nests = [], cases = []; holder.add(rig);
  const gait = (CARRIER_GAIT[style] || CARRIER_GAIT.core)(K, holder, rig), { lit } = K;
  // THE BODY: a smooth round shell, a dark seam and its colour round its foot, a rounded shoulder, a grey deck; R is its side
  const R = 0.335; rig.add(K.lathe([[0, 0.25], [0.22, 0.252], [0.29, 0.272], [0.322, 0.3], [0.322, 0.312]], K.ink)); rig.add(K.lathe([[0.31, 0.306], [0.334, 0.31], [0.341, 0.328], [0.336, 0.348], [0.31, 0.352]], K.band)); rig.add(K.lathe([[0.31, 0.356], [R - 0.004, 0.358], [R, 0.37], [R, 0.545], [0.326, 0.582], [0.304, 0.61], [0.268, 0.626], [0, 0.63]], K.pale, 52));
  rig.add(at(ring(0.322, 0.005, K.grey), 0, 0.588, 0));
  // its plates, let into the shell: the dark one in front with its three lamps, one a cup, a panel of its colour either side of it, grey hatches behind
  rig.add(arc(0, 0.62, 0.415, 0.535, R + 0.013, 0.03, K.ink)); for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.185, l = noInk(cyl(0.023, 0.023, 0.014, lit, 18)); l.rotation.set(PI / 2, 0, 0); const h = new T.Group(); h.rotation.y = a; h.add(at(l, 0, 0.475, R + 0.014)); rig.add(h); lamps.push(l); }
  for (const s of [-1, 1]) { rig.add(arc(s * 0.62, 0.42, 0.392, 0.55, R + 0.01, 0.03, K.band)); rig.add(arc(s * 0.62, 0.26, 0.42, 0.436, R + 0.016, 0.02, K.deep, 0.003)); rig.add(arc(s * 2.35, 0.5, 0.392, 0.55, R + 0.008, 0.03, K.grey)); for (let i = 0; i < 3; i++) rig.add(arc(s * 2.35, 0.32, 0.43 + i * 0.032, 0.443 + i * 0.032, R + 0.014, 0.02, K.ink, 0.002)); }
  rig.add(arc(0, 0.3, 0.375, 0.39, R + 0.006, 0.02, K.grey, 0.003));
  // ITS ARM, folded along its right side: a round shoulder, two tapered bars, a wrist and a claw of two hooks (it fidgets: tick)
  const arm = at(new T.Group(), -0.36, 0.47, 0.03), fore = at(new T.Group(), -0.05, 0.055, -0.2); rig.add(arm); arm.add(side(cyl(0.062, 0.062, 0.075, K.ink))); arm.add(at(side(cyl(0.038, 0.038, 0.095, K.band)), -0.008, 0, 0)); arm.add(limb([-0.048, 0, 0], [-0.05, 0.055, -0.2], 0.04, 0.032, K.pale)); arm.add(fore);
  fore.add(side(cyl(0.044, 0.044, 0.085, K.ink))); fore.add(limb([-0.012, -0.004, 0.02], [-0.02, -0.075, 0.33], 0.036, 0.028, K.pale)); fore.add(at(ball(0.044, K.band), -0.02, -0.08, 0.35)); for (const s of [-1, 1]) { fore.add(limb([-0.02 + s * 0.022, -0.085, 0.37], [-0.02 + s * 0.055, -0.095, 0.43], 0.016, 0.014, K.steel)); fore.add(limb([-0.02 + s * 0.055, -0.095, 0.43], [-0.02 + s * 0.016, -0.105, 0.485], 0.014, 0.006, K.steel)); }
  // its left side: two canisters in a dark bay, and a small dish on a post at the shoulder
  rig.add(arc(PI / 2, 0.62, 0.385, 0.555, R + 0.012, 0.03, K.ink)); for (const s of [-1, 1]) { const a = PI / 2 + s * 0.14, x = Math.sin(a) * 0.362, z = Math.cos(a) * 0.362; rig.add(at(cyl(0.036, 0.036, 0.12, s < 0 ? K.band : K.gold, 20), x, 0.47, z)); for (const y of [0.4, 0.54]) rig.add(at(cyl(0.041, 0.041, 0.022, K.pale, 20), x, y, z)); }
  const dish = at(new T.Group(), 0.292, 0.6, -0.13); rig.add(dish); { dish.add(limb([0, 0, 0], [0.03, 0.1, -0.01], 0.022, 0.015, K.steel)); const h = at(new T.Group(), 0.034, 0.125, -0.01); h.rotation.set(-0.55, 0.75, 0, 'YXZ'); dish.add(h); const bm = K.std('#c3ced7', 0.05, 0.45); bm.side = T.DoubleSide;
    const bowl = K.lathe([[0, 0], [0.045, 0.006], [0.082, 0.024], [0.108, 0.052]], bm, 28); bowl.rotation.x = PI / 2; h.add(bowl); const e = new T.Mesh(new T.TorusGeometry(0.108, 0.01, 8, 30), K.band); h.add(at(e, 0, 0, 0.052)); h.add(limb([0, 0, 0], [0, 0, 0.075], 0.008, 0.006, K.ink)); h.add(at(noInk(ball(0.019, lit, 12)), 0, 0, 0.082)); }
  // behind: its power pack, a rounded case with fins
  { const p = at(new T.Group(), 0, 0.47, -0.365); rig.add(p); p.add(cbox(0.24, 0.17, 0.12, 0.035, K.grey)); for (let i = 0; i < 4; i++) p.add(at(cbox(0.026, 0.14, 0.06, 0.008, i % 3 ? K.ink : K.band), (i - 1.5) * 0.052, 0, -0.06)); }
  // THE CUPS, the front one lower, and THE FOLLOWER SAT IN EACH, its glass the cup's top: the egg's own shape (design/evolutions/forms29.js _eggG 'clear': the glass, the lit hoop, the crystal, the cap),
  // here only what shows, so the real one takes its place unseen when it gets up (view3d/gameview.js peeker)
  const prof = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; prof.push(new T.Vector2(Math.sin(a) * (0.3 + 0.06 * Math.sin(a)), (0.5 - Math.cos(a) * 0.5) * 1.2)); }
  for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + PI / 2, x = Math.cos(a) * N.ring, z = Math.sin(a) * N.ring, Y = N.rim[i], c = at(new T.Group(), x, 0, z); c.rotation.y = PI / 2 - a; rig.add(c);
    c.add(K.lathe([[N.r + 0.012, 0.58], [N.r + 0.012, Y - 0.045], [N.r + 0.004, Y - 0.04]], K.pale, 36)); c.add(K.lathe([[N.r + 0.002, Y - 0.04], [N.r + 0.016, Y - 0.036], [N.r + 0.02, Y - 0.016], [N.r + 0.01, Y], [N.r - 0.012, Y], [N.r - 0.016, Y - 0.03]], K.band, 36)); const well = noInk(new T.Mesh(new T.CircleGeometry(N.r - 0.008, 30), lit)); well.rotation.x = -PI / 2; c.add(at(well, 0, Y - 0.032, 0)); rings.push(well);
    const n = at(new T.Group(), 0, Y - N.sunk * N.egg, 0); n.scale.setScalar(N.egg); c.add(n); nests.push(n); const g = new T.Mesh(new T.LatheGeometry(prof, 22), glass); n.add(at(g, 0, 0.56, 0)); const hoop = noInk(ring(0.318, 0.016, lit, 22)); n.add(at(hoop, 0, 1.18, 0));
    const s1 = noInk(new T.Mesh(new T.SphereGeometry(1, 8, 6), shine)); s1.scale.set(0.02, 0.25, 0.01); s1.position.set(-0.2, 1.2, 0.24); s1.rotation.set(0, 0.7, 0.12); n.add(s1); n.add(at(cyl(0.07, 0.11, 0.05, K.ink, 8), 0, 1.78, 0));
    const core = noInk(new T.Mesh(new T.OctahedronGeometry(0.14, 0), lit)); core.scale.set(1, 1.7, 1); n.add(at(core, 0, 1.18, 0)); cores.push(core); core.userData.hoop = hoop;
    cases.push({ x, z, a, y: Y - N.sunk * N.egg, top: Y - 0.01 }); }
  rig.add(at(cyl(0.007, 0.013, 0.42, K.steel, 10), 0, 0.83, -0.29)); const tip = at(noInk(ball(0.028, lit, 12)), 0, 1.05, -0.29); rig.add(tip);   // its antenna, behind them
  holder.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent && !o.material.isMeshBasicMaterial; o.receiveShadow = true; } });
  let full = 3, P = null; const hoops = cores.map(c => c.userData.hoop);
  const show = i => { const on = (P && P.i === i) || i < full, m = on ? lit : dark; nests[i].visible = !(P && P.i === i && P.out); cores[i].material = hoops[i].material = rings[i].material = lamps[i].material = m; };   // (awake, or its fighter still aboard: lit; else dozing, dark)
  const setFull = n => { full = n; for (let i = 0; i < 3; i++) show(i); }, peek = p => { P = p; for (let i = 0; i < 3; i++) show(i); };
  let last = 0, go = 0; const tick = (f, walked) => { const w = walked || 0, sp = Math.min(1, Math.max(0, w - last) / 0.012); last = w; go += (sp - go) * 0.08; gait.tick(f, w, go); tip.scale.setScalar(1 + Math.max(0, Math.sin(f / 26)) * 0.25);
    const u = f % 420 / 60, tw = u < 1.6 ? Math.sin(u / 1.6 * PI) : 0; arm.rotation.x = tw * 0.22 + Math.sin(f / 70) * 0.02; fore.rotation.x = -tw * 0.35; dish.rotation.y = Math.sin(f / 95) * 0.5; for (const c of cores) c.rotation.y = f / 40; };   // (the arm flexes every seven seconds, the dish looks about)
  setFull(3); tick(0, 0);
  return { holder, cores: cores.concat(hoops, lamps, rings), setFull, tick, warp: gait.warp, moving: gait.moving.concat([rig, tip, arm, fore, dish], nests), cases, peek, parts: { arm, fore, dish, n0: nests[0], n1: nests[1], n2: nests[2] } };   // (parts: its joints by name, js/cardacts.js)
}
// A LITTLE ONE LOOKS OUT (the owner, 2026-12-29: "they do need to have a unevolved follower pop out of his little 3 cases up top, and then kind of look, [...] investigate around curiously at the battle,
// and then hop back inside the thing"; "the followers need to actually pop out of the casings"): in a battle with a Carrier, every so often one of the three followers sat in its sockets wakes: its
// crystal lights, it wobbles where it sits, gets up out of its socket onto the rim (the game's own egg of its element: view3d/gameview.js peeker), turns to one thing after another, leaning at it and
// cocking over, stretches up once to see better, then hops back in, its glass the socket's top again.
// LOOKS ONLY: it is nobody's creature, nothing of play reads it. Worked out from the frame alone: view3dPeek(frames since the battle began, a number for the robot) -> null (all dozing), or
//   { i (which socket), n (which peek), out (the real one is drawn, not the socket's), up (0 sat in its socket, 1 its feet on the rim, more in the hop), squash (its height, 1 at rest),
//     look (which glance, whole numbers), turn (0..1 of the way round to it), lean, cock (radians), rise (its stretch) }
// Every number the agent's, PROVISIONAL. first: frames into the battle before the first; every: from one's start to the next's, about; glances, glance: how many things it looks at and for how long
const PEEK = { first: 150, every: 860, spread: 240, open: 44, hop: 26, glances: 4, glance: 54, back: 32, settle: 26 };
PEEK.len = PEEK.open + PEEK.hop + 12 + PEEK.glances * PEEK.glance + PEEK.back + PEEK.settle;
function view3dPeek(f, seed) {
  const C = PEEK, hash = k => { const s = Math.sin(k * 127.1 + (seed || 0) * 311.7) * 43758.5453; return s - Math.floor(s); };
  if (!(f >= C.first)) return null; const n = Math.floor((f - C.first) / C.every), t = f - C.first - n * C.every - Math.floor(hash(n) * C.spread); if (t < 0 || t >= C.len) return null;
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, PI = Math.PI;
  const P = { i: Math.floor(hash(n + 50) * 3) % 3, n, out: true, up: 0, squash: 1, look: 0, turn: 0, lean: 0, cock: 0, rise: 0 };
  const a = C.open, b = a + C.hop, c = b + 12, d = c + C.glances * C.glance, e = d + C.back;
  if (t < a) { const u = t / a; P.cock = u > 0.2 ? Math.sin(t * 0.62) * 0.1 * Math.sin((u - 0.2) / 0.8 * PI) : 0; P.up = u > 0.75 ? -0.12 * Math.sin((u - 0.75) * 4 * PI) : 0; return P; }   // it wakes: a wobble in its socket, then it ducks
  if (t < b) { const u = (t - a) / C.hop; P.up = ease(u * 1.15) + Math.sin(u * PI) * 0.6; P.squash = 1 + 0.16 * Math.sin(u * PI); return P; }   // up and out
  P.up = 1; if (t < c) { P.squash = 1 - 0.22 * Math.sin((t - b) / 12 * PI); return P; }   // it lands on the rim
  if (t < d) { const k = Math.floor((t - c) / C.glance), u = (t - c) / C.glance - k, on = ease(u / 0.22) * (1 - ease((u - 0.84) / 0.16)); P.look = k; P.turn = ease(u / 0.26);   // a glance: round to it, a lean, held, back up
    P.lean = on * (0.22 + 0.14 * hash(n * 7 + k)); P.cock = on * (hash(n * 5 + k + 90) < 0.5 ? -1 : 1) * 0.17 * (0.6 + 0.4 * Math.sin(u * 9)); P.squash = 1 + (u < 0.24 ? 0.05 * Math.sin(u / 0.24 * PI) : 0);
    if (k === 2) { P.rise = Math.sin(Math.min(1, u * 1.1) * PI); P.squash += 0.12 * P.rise; P.lean *= 0.45; } return P; }   // (the third: up on its toes)
  P.look = C.glances - 1; P.turn = 1;
  if (t < e) { const u = (t - d) / C.back; if (u < 0.3) { P.squash = 1 - 0.2 * Math.sin(u / 0.3 * PI); return P; } const v = (u - 0.3) / 0.7; P.up = 1 - v * v + Math.sin(v * PI) * 0.45; P.squash = 1 + 0.12 * Math.sin(v * PI); return P; }   // it ducks, then in it goes
  const u = (t - e) / C.settle; P.up = -0.14 * Math.sin(u * PI * 2) * (1 - u); P.cock = Math.sin(u * 14) * 0.06 * (1 - u); return P;   // it settles, the socket's top again
}


// TOASTY, THE FIRE CARRIER — v2 (the owner, 2026-12-23 evening interview, superseding the morning Toasty where it differs): a sleek stainless smart toaster,
// pristine showroom finish, small (knee-height; gameview scales him 1.05, not 1.3), empty glowing slots and NO toast, warm amber/orange glow. NO legs and NO
// cord: he scoots/hovers just off the floor on a warm underglow, feisty and impatient, a morning person in his motion (short darts, tilts, a hover bob — no
// hops). A little lever sits almost flush in his flank, barely popping out of the body. His face is a BLANK BLACK SCREEN, silent: Toasty is a robot with a
// soul, and he manipulates the few display gestures a smart breakfast device has — morning (sun, 7:00), timing (a countdown), readiness (READY, browning
// bars), weather (sun behind cloud, degrees) — bending them into easily-read faces and reactions. Not a fixed LED face, no pixel grin, no decoration
// clutter: one simple gesture at a time on black, with blank beats between. Front is +z, a tile is 1, he hovers over y = 0.
// `tick(frame)` is the hover/scoot and the screen gestures (deterministic from the frame; the order is shuffled per cycle so it reads as his whim);
// `setFull(n)` as the Carrier's: the slot elements lit while he holds a form, dark when empty. Same squad, stats and deck (js/circuit.js carrier_fire):
// look only. For staging/screenshots, globalThis.__TOASTY_GESTURE may name one gesture ("blank", "morning", "timer", "ready", "weather", "clock") to hold it.
function view3dToasty(T, acc) {
  const lin = hex => new T.Color(hex).convertSRGBToLinear();
  const std = (hex, metal, rough) => { const m = new T.MeshStandardMaterial({ metalness: metal, roughness: rough }); m.color = lin(hex); return m; };
  const glow = (hex, k) => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(hex); if (k != null && k !== 1) m.color.multiplyScalar(k); return m; };
  const steel = std('#c9d3dd', 0.35, 0.24), steelDk = std('#9fabb7', 0.4, 0.32), graphite = std('#1d2129', 0.65, 0.42),   // (low metalness: the toon view has no env map, high metal reads black; pristine: pale and smooth)
    rubber = std('#12151a', 0.1, 0.85), screen = std('#05070a', 0.35, 0.18), band = std(acc, 0.3, 0.4), dark = std('#2a3038', 0.4, 0.6);
  const lit = glow(acc, 1.15), elemLit = glow('#ff7a26', 1.6);
  const steamMat = new T.MeshStandardMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.22, roughness: 1, metalness: 0, depthWrite: false });
  const underMat = new T.MeshBasicMaterial({ color: lin('#ff8a2a'), transparent: true, opacity: 0.34, depthWrite: false, toneMapped: false });
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const holder = new T.Group(), rig = new T.Group(), cores = [], steams = [];
  holder.add(rig);
  // the hover: a warm amber underglow pool he floats on (the 3D view makes its own ground contact; no legs, no cord, nothing baked under him)
  const under = new T.Mesh(new T.CircleGeometry(0.34, 28), underMat); under.rotation.x = -Math.PI / 2; under.userData.noInk = true; rig.add(at(under, 0, 0.012, 0));
  const underRing = new T.Mesh(new T.TorusGeometry(0.3, 0.012, 8, 36), glow('#ffb03a', 1.2)); underRing.rotation.x = Math.PI / 2; underRing.userData.noInk = true; rig.add(at(underRing, 0, 0.02, 0));
  const bodyG = new T.Group(); bodyG.position.y = 0.1; rig.add(bodyG);   // the whole toaster hovers as one (tick bobs and darts it)
  // the sleek stainless body: long front to back, rounded, pristine; a fire band low round it, a darker steel skirt, a dark hover base underneath
  bodyG.add(at(cbox(0.56, 0.5, 0.78, 0.11, steel), 0, 0.27, 0));
  bodyG.add(at(cbox(0.57, 0.08, 0.79, 0.03, band), 0, 0.07, 0));
  bodyG.add(at(cbox(0.46, 0.06, 0.66, 0.025, graphite), 0, 0.015, 0));        // the hover base, tucked under the body
  bodyG.add(at(cbox(0.5, 0.05, 0.7, 0.02, steelDk), 0, 0.53, 0));            // the top plate
  // the two empty slots along the top, heating elements glowing warm amber inside. NO TOAST (the owner, 2026-12-23).
  for (const s of [-1, 1]) { const x = s * 0.13;
    bodyG.add(at(cbox(0.16, 0.03, 0.56, 0.012, graphite), x, 0.555, -0.02));
    const elem = cbox(0.1, 0.012, 0.48, 0.005, elemLit); elem.userData.noInk = true; bodyG.add(at(elem, x, 0.565, -0.02)); cores.push(elem);
    for (let i = 0; i < 5; i++) bodyG.add(at(cbox(0.13, 0.014, 0.018, 0.004, graphite), x, 0.568, -0.22 + i * 0.1)); }   // element ribs across the glow
  // THE BLANK BLACK SCREEN: a big dark panel over the whole front, steel-rimmed, and nothing on it but what Toasty chooses to show (the canvas below).
  bodyG.add(at(cbox(0.5, 0.44, 0.035, 0.05, steelDk), 0, 0.29, 0.385));
  bodyG.add(at(cbox(0.45, 0.39, 0.03, 0.04, screen), 0, 0.29, 0.4));
  // the screen's canvas: one simple smart-breakfast gesture at a time, big and amber on black, bent into a reaction. Few icons, no clutter.
  let scrCv = null, scrG = null, scrTex = null;
  try { if (typeof document !== "undefined" && document.createElement) { scrCv = document.createElement('canvas'); scrCv.width = 512; scrCv.height = 448; scrG = scrCv.getContext('2d');
    if (scrG && T.CanvasTexture) { scrTex = new T.CanvasTexture(scrCv); scrTex.anisotropy = 4;
      const face = new T.Mesh(new T.PlaneGeometry(0.43, 0.375), new T.MeshBasicMaterial({ map: scrTex, toneMapped: false, transparent: true }));
      face.userData.noInk = true; bodyG.add(at(face, 0, 0.29, 0.417)); } } } catch (e) { scrG = null; }
  const AMBER = '#ffb03a', PALE = '#ffe9c9', ORANGE = '#ff7a26';
  const sun = (g, x, y, r, col) => { g.strokeStyle = col; g.lineWidth = 13; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath();
      g.moveTo(x + Math.cos(a) * (r + 14), y + Math.sin(a) * (r + 14)); g.lineTo(x + Math.cos(a) * (r + 34), y + Math.sin(a) * (r + 34)); g.stroke(); } };
  const bars = (g, x, y, n, col) => { for (let i = 0; i < 5; i++) { g.fillStyle = i < n ? col : 'rgba(255,176,58,0.22)';
    g.beginPath(); const bx = x + i * 46; g.roundRect ? g.roundRect(bx, y, 34, 20, 9) : g.rect(bx, y, 34, 20); g.fill(); } };
  const text = (g, s, x, y, px, col) => { g.fillStyle = col; g.font = '900 ' + px + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  const dot = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); };
  // each gesture: (g, u) with u 0..1 through its moment. The soul is in the arrangement: icons become eyes, a timer becomes impatience, READY is a grin.
  const GESTURES = {
    blank: g => { dot(g, 206, 210, 13, AMBER); dot(g, 306, 210, 13, AMBER); },   // blank black, just him looking back
    morning: (g, u) => { sun(g, 256, 268 - u * 66, 58, AMBER); text(g, '7:00', 256, 392, 64, PALE); },   // the sun comes up: a morning person, awake before you
    timer: (g, u) => { const left = Math.max(0, 3 - Math.floor(u * 3.999));   // impatience: browning bars slant like brows over a countdown
      g.strokeStyle = ORANGE; g.lineWidth = 20; g.lineCap = 'round';
      g.beginPath(); g.moveTo(120, 92); g.lineTo(216, 128); g.moveTo(392, 92); g.lineTo(296, 128); g.stroke();
      text(g, '0:0' + left, 256, 268, 150, PALE); bars(g, 132, 372, 5 - left, AMBER); },
    ready: (g, u) => { text(g, 'READY', 256, 168, 104, AMBER); bars(g, 132, 262, 1 + Math.floor(u * 4.999), ORANGE);
      g.strokeStyle = PALE; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.arc(256, 316, 74, 0.25, Math.PI - 0.25); g.stroke(); },   // readiness, grinning
    weather: g => { sun(g, 178, 150, 44, AMBER);   // weather: sun peeking over a cloud, the temperature for a mouth
      g.strokeStyle = PALE; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath();
      g.arc(232, 238, 58, Math.PI * 0.95, Math.PI * 1.95); g.arc(316, 222, 72, Math.PI * 1.05, Math.PI * 2.02); g.lineTo(392, 292); g.lineTo(176, 292); g.closePath(); g.stroke();
      text(g, '72°', 256, 378, 76, PALE); },
    clock: (g, u) => { g.strokeStyle = AMBER; g.lineWidth = 16; g.beginPath(); g.arc(256, 224, 118, 0, 6.2832); g.stroke();   // timing: hands whirling, hurry up
      const a = -Math.PI / 2 + u * Math.PI * 6, b = -Math.PI / 2 + u * Math.PI * 1.5;
      g.lineCap = 'round'; g.strokeStyle = PALE; g.lineWidth = 15;
      g.beginPath(); g.moveTo(256, 224); g.lineTo(256 + Math.cos(a) * 92, 224 + Math.sin(a) * 92); g.stroke();
      g.strokeStyle = ORANGE; g.beginPath(); g.moveTo(256, 224); g.lineTo(256 + Math.cos(b) * 64, 224 + Math.sin(b) * 64); g.stroke();
      dot(g, 256, 224, 14, AMBER); },
  };
  let shown = '';
  const showGesture = (name, u) => { if (!scrG) return; const key = name + ':' + Math.floor(u * 24); if (key === shown) return; shown = key;
    const g = scrG; g.clearRect(0, 0, 512, 448); g.fillStyle = '#05070a'; g.fillRect(0, 0, 512, 448);
    (GESTURES[name] || GESTURES.blank)(g, u); if (scrTex) scrTex.needsUpdate = true; };
  showGesture('blank', 0);
  // the little lever: almost flush in his right flank, barely popping out of the body (the owner, 2026-12-23 evening). It nudges, it does not stick out.
  bodyG.add(at(cbox(0.018, 0.26, 0.07, 0.008, graphite), 0.282, 0.3, 0.24));
  const lever = new T.Group(); lever.position.set(0.285, 0.4, 0.24); bodyG.add(lever);
  lever.add(at(cbox(0.035, 0.085, 0.055, 0.014, graphite), 0.012, 0, 0));
  lever.add(at(cbox(0.037, 0.024, 0.057, 0.008, band), 0.012, 0.028, 0));
  // a wisp of heat off the slots (silent, screen only: no sparks, no sound, nothing bouncing out of him)
  for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), steamMat.clone()); p.userData.noInk = true; bodyG.add(p); steams.push(p); }
  holder.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  under.castShadow = under.receiveShadow = false; underRing.castShadow = underRing.receiveShadow = false;
  steams.forEach(p => { p.castShadow = false; p.receiveShadow = false; });
  const setFull = n => { cores.forEach(c => { c.material = n > 0 ? elemLit : dark; }); };
  // THE HOVER/SCOOT IDLE: he floats, impatient — a gentle bob, short sideways darts he tilts into, a feisty shiver, the flush lever nudging as a gesture
  // lands. The screen holds a blank beat, then one gesture, then blank: the order shuffled each cycle by a frame hash, so it reads as his whim, not a loop.
  const ORDER = ['morning', 'timer', 'ready', 'weather', 'clock'];
  const tick = f => {
    const bob = Math.sin(f / 21) * 0.022, dart = Math.sin(f / 53) > 0.86 ? Math.sin((f % 333) / 333 * Math.PI) : 0;
    rig.position.y = 0.035 + bob; rig.position.x = Math.sin(f / 67) * 0.03 + dart * 0.05;
    rig.rotation.z = Math.sin(f / 31) * 0.02 - dart * 0.07 + (f % 211 < 9 ? Math.sin(f * 2.4) * 0.012 : 0);   // tilt into the dart; a shiver now and then
    rig.rotation.x = Math.sin(f / 43) * 0.015 - dart * 0.03;
    underMat.opacity = 0.3 + Math.sin(f / 21) * 0.07; under.scale.setScalar(1 - bob * 1.6);
    lever.position.y = 0.4 - (f % 150 < 26 ? Math.sin((f % 150) / 26 * Math.PI) * 0.07 : 0);   // a small nudge down the flush slot, then back
    const held = (typeof globalThis !== 'undefined' && globalThis.__TOASTY_GESTURE) || null;
    if (held && GESTURES[held]) showGesture(held, ((f % 150) / 150));
    else { const cyc = Math.floor(f / 900), t = f % 900, slot = Math.floor(t / 180), u = (t % 180) / 180;
      const pick = ORDER[(slot * 2 + cyc * 3 + ((cyc * slot) % 3)) % ORDER.length];
      showGesture(u < 0.22 ? 'blank' : pick, Math.max(0, (u - 0.22) / 0.78)); }
    steams.forEach((p, i) => { const st = ((f + i * 41) % 123) / 123;
      p.position.set((i - 1) * 0.13 + Math.sin((f + i * 30) / 16) * 0.03, 0.66 + st * 0.3, -0.05 + i * 0.08);
      const sc = 0.5 + st * 1.0; p.scale.set(sc, sc * 0.8, sc); p.material.opacity = 0.2 * (1 - st); }); };
  tick(0);
  return { holder, cores, setFull, tick, parts: { lever } };
}

// SUDS, THE WATER ROBOT, A SUBMARINE (the owner, 2026-12-26: "suds is the scariest thing I've ever seen in my life. Can you please change him and make him look really cool? [...] he needs to look like something from
// Magic School Bus, like a cool submarine"; of three drafts, "Like the first direction": design/robots/sub-drafts.js, A, THE FIELD TRIP). A chubby yellow submarine of the game's own, with no face: a huge bubble
// windscreen in a riveted rim with a cockpit behind it (wheel, seat, lit dash), headlamps, round lit windows down his sides, a hatch, a periscope that looks about, fins, a propeller in its ring, a grabber under the
// chin, skids. His lamps and windows are his capsules: lit while he holds a form (setFull). `moving`: what the view keeps apart when it joins the rest. It was the Dec 22 axolotl submersible (portholes for eyes, gills).
function view3dSuds(T, acc) {
  const holder = new T.Group(), rig = new T.Group(), cores = [], moving = []; holder.add(rig);
  const lin = hex => new T.Color(hex).convertSRGBToLinear(), PI = Math.PI;
  const std = (hex, metal, rough, o) => { const m = new T.MeshStandardMaterial(Object.assign({ metalness: metal, roughness: rough }, o || {})); m.color = lin(hex); return m; };
  const glow = (hex, k) => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(hex); if (k) m.color.multiplyScalar(k); return m; };
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; }, noInk = m => { m.userData.noInk = true; return m; };
  const glass = std('#bfeaff', 0.1, 0.04, { transparent: true, opacity: 0.26, depthWrite: false }), shine = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false });
  const ball = (r, m, n) => new T.Mesh(new T.SphereGeometry(r, n || 26, n ? Math.ceil(n * 0.7) : 18), m), cyl = (a, b, h, m, n) => new T.Mesh(new T.CylinderGeometry(a, b, h, n || 24), m), zc = o => { o.rotation.x = PI / 2; return o; };
  const ring = (r, t, m, n) => new T.Mesh(new T.TorusGeometry(r, t, 10, n || 36), m);
  // a hull: a smooth body turned round the long axis (z) from [z, radius] points, and its radius at any z
  const hull = (pts, m, sx, sy) => { const c = new T.SplineCurve(pts.map(p => new T.Vector2(Math.max(0.0001, p[1]), p[0]))), P = c.getPoints(60).map(v => new T.Vector2(Math.max(0.0001, v.x), v.y)), g = new T.Mesh(new T.LatheGeometry(P, 48), m); m.side = T.DoubleSide; g.rotation.x = PI / 2; g.scale.set(sx || 1, 1, sy || 1);
    g.rAt = z => { for (let i = 1; i < P.length; i++) if ((P[i - 1].y - z) * (P[i].y - z) <= 0) { const u = (z - P[i - 1].y) / ((P[i].y - P[i - 1].y) || 1); return P[i - 1].x + (P[i].x - P[i - 1].x) * u; } return 0; }; return g; };
  // a thin fin from an outline [[x, y]...], its edges rounded
  const fin = (pts, t, m) => { const s = new T.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).concat([pts[0]]).map(p => new T.Vector2(...p))); const g = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: t * 0.45, bevelSize: t * 0.45, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, -t / 2); return new T.Mesh(g, m); };
  const tube = (pts, r, m) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 24, r, 10), m);
  // a round window facing +z: a rim, a lit pane and a glint; `cores` gets the pane
  const port = (r, rim, lit) => { const g = new T.Group(); g.add(ring(r, r * 0.24, rim, 30)); const p = noInk(new T.Mesh(new T.CircleGeometry(r * 0.98, 28), lit)); p.position.z = r * 0.05; g.add(p); const s = noInk(new T.Mesh(new T.CircleGeometry(r * 0.2, 14), shine)); s.scale.set(1.5, 0.8, 1); s.rotation.z = 0.7; s.position.set(-r * 0.36, r * 0.42, r * 0.12); g.add(s); g.pane = p; return g; };
  const lamp = (r, body, rim, lit) => { const g = new T.Group(); g.add(at(zc(cyl(r * 1.02, r * 0.55, r * 1.5, body)), 0, 0, -r * 0.55)); g.add(at(ring(r, r * 0.2, rim, 26), 0, 0, r * 0.2)); const p = noInk(ball(r * 0.9, lit)); p.scale.z = 0.4; p.position.z = r * 0.2; g.add(p); g.pane = p; return g; };
  const prop = (r, m, hub, n) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const h = new T.Group(); h.rotation.z = i / n * PI * 2; const b = ball(1, m, 14); b.scale.set(r * 0.3, r * 0.48, 0.016); b.rotation.y = 0.5; h.add(at(b, 0, r * 0.52, 0)); g.add(h); } const c = ball(r * 0.24, hub, 16); c.scale.z = 1.4; g.add(c); return g; };
  const bubM = std('#e4f8ff', 0, 0.05, { transparent: true, opacity: 0.6, depthWrite: false });
  const bubbles = (g, n, from, r) => { const B = []; for (let i = 0; i < n; i++) { const b = noInk(ball(r * (0.7 + (i % 3) * 0.35), bubM, 14)); g.add(b); B.push(b); moving.push(b); } return f => B.forEach((b, i) => { const u = ((f + i * 131 / n) % 131) / 131; b.position.set(from[0] + Math.sin(i * 2.4 + u * 6) * 0.045, from[1] + u * 0.42, from[2] - 0.12 * Math.sqrt(u)); b.scale.setScalar(Math.min(1, u * 6) * (0.7 + 0.5 * u) * (u > 0.93 ? 0.001 : 1)); }); };
  const band = (g, h, z, m, riv, sy, n) => { const r = h.rAt(z), b = ring(r + 0.004, 0.02, m, 48); b.scale.set(1, sy, 1); g.add(at(b, 0, 0, z)); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; g.add(at(ball(0.011, riv, 8), Math.cos(a) * (r + 0.022), Math.sin(a) * (r + 0.022) * sy, z)); } };
  const paint = std('#ffb800', 0.08, 0.36), belly = std('#1fa6b8', 0.15, 0.38), trim = std('#f4692e', 0.12, 0.4), steel = std('#93a3b0', 0.6, 0.32), dark = std('#1d2b36', 0.3, 0.55), cream = std('#fff3d6', 0.05, 0.5), warm = glow('#ffe9a6', 1.1), off = std('#54636b', 0.2, 0.5);
  for (const s of [-1, 1]) { rig.add(at(cbox(0.07, 0.06, 0.62, 0.025, dark), s * 0.21, 0.035, -0.02)); for (const z of [-0.2, 0.17]) rig.add(at(cyl(0.022, 0.022, 0.16, steel, 10), s * 0.2, 0.11, z)); }
  const b = new T.Group(); b.position.y = 0.43; rig.add(b); const SY = 0.96;
  const h = hull([[-0.5, 0.05], [-0.42, 0.16], [-0.24, 0.285], [0, 0.335], [0.18, 0.325], [0.27, 0.3]], paint, 1, SY); b.add(h);
  const low = hull([[-0.43, 0.13], [-0.24, 0.293], [0, 0.344], [0.18, 0.334], [0.265, 0.308]], belly, 1, SY); low.geometry = new T.LatheGeometry(low.geometry.parameters.points, 40, -PI * 0.36, PI * 0.72); b.add(low);
  band(b, h, 0.02, trim, cream, SY, 18);
  // the windscreen: a bubble as wide as the nose in a fat riveted rim, the cockpit lit behind it
  const back = noInk(new T.Mesh(new T.CircleGeometry(0.285, 36), std('#7a4a22', 0, 0.8))); b.add(at(back, 0, 0, 0.2)); const rim = ring(0.3, 0.038, trim, 44); b.add(at(rim, 0, 0, 0.275)); for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * PI * 2; b.add(at(ball(0.014, cream, 8), Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.312)); }
  const dome = noInk(new T.Mesh(new T.SphereGeometry(0.282, 32, 18, 0, PI * 2, 0, PI / 2), glass)); dome.rotation.x = PI / 2; dome.scale.y = 0.82; b.add(at(dome, 0, 0, 0.285));
  const dash = cbox(0.42, 0.11, 0.1, 0.03, dark); dash.rotation.x = -0.5; b.add(at(dash, 0, -0.13, 0.27)); [['#ff5a4a', -0.14], ['#7dff9a', -0.09], ['#ffe37a', 0.1], ['#4fd2ff', 0.15]].forEach(([c, x]) => b.add(at(noInk(ball(0.017, glow(c, 1.1), 10)), x, -0.075, 0.3)));
  const wheel = ring(0.062, 0.012, cream, 24); wheel.rotation.x = -0.35; b.add(at(wheel, 0, -0.03, 0.32)); b.add(at(cbox(0.11, 0.012, 0.012, 0.004, cream), 0, -0.03, 0.32)); const seat = cbox(0.17, 0.2, 0.05, 0.03, std('#c8402a', 0, 0.7)); b.add(at(seat, 0, 0.0, 0.225));
  const gl = noInk(new T.Mesh(new T.TorusGeometry(0.2, 0.013, 8, 20, 0.85), shine)); gl.rotation.set(0.1, -0.12, 1.75); b.add(at(gl, 0, 0.02, 0.43));
  for (const s of [-1, 1]) { for (const [z, r] of [[0.13, 0.062], [-0.05 - 0.05, 0.062], [-0.26, 0.05]]) { const R = h.rAt(z), p = port(r, trim, warm); p.position.set(s * R * 0.985, 0.06, z); p.rotation.y = s * (PI / 2 + (z < -0.2 ? 0.55 : z < 0 ? 0.15 : -0.05)); b.add(p); cores.push(p.pane); }
    const l = lamp(0.072, belly, steel, warm); l.position.set(s * 0.29, -0.2, 0.3); l.rotation.y = s * 0.12; b.add(l); cores.push(l.pane); b.add(at(cbox(0.1, 0.04, 0.05, 0.015, steel), s * 0.25, -0.17, 0.2));
    const f = fin([[0, -0.1], [0.2, -0.17], [0.23, -0.1], [0.08, 0.1], [0, 0.1]], 0.03, trim); f.rotation.x = PI / 2; if (s < 0) f.scale.x = -1; b.add(at(f, s * 0.3, -0.06, -0.08)); }
  // the tower with its hatch wheel, and the periscope
  const tow = cyl(0.12, 0.15, 0.17, paint, 28); tow.scale.z = 1.25; b.add(at(tow, 0, 0.36, -0.06)); const lip = ring(0.125, 0.022, trim, 30); lip.rotation.x = PI / 2; lip.scale.y = 1.25; b.add(at(lip, 0, 0.445, -0.06)); const hat = ball(0.115, belly); hat.scale.set(1, 0.42, 1.25); b.add(at(hat, 0, 0.445, -0.06)); const hw = ring(0.045, 0.01, steel, 18); hw.rotation.x = PI / 2; b.add(at(hw, 0, 0.51, -0.06));
  const peri = new T.Group(); peri.position.set(0.1, 0.4, -0.22); b.add(peri); peri.add(tube([[0, 0, 0], [0, 0.17, 0], [0, 0.235, 0.02], [0, 0.25, 0.08]], 0.024, steel)); const eye = port(0.033, trim, warm); eye.position.set(0, 0.25, 0.088); peri.add(eye);
  for (const a of [0, 1, 2, 3]) { const f = fin([[0.05, 0.12], [0.05, -0.05], [0.24, -0.13], [0.27, -0.06], [0.2, 0.05]], 0.026, trim), g = new T.Group(); f.rotation.x = PI / 2; g.rotation.z = a * PI / 2 + PI / 4; g.position.z = -0.42; g.add(f); b.add(g); }
  const duct = new T.Mesh(new T.CylinderGeometry(0.17, 0.155, 0.1, 32, 1, true), belly); belly.side = T.DoubleSide; b.add(at(zc(duct), 0, 0, -0.58)); const pr = prop(0.155, cream, steel, 4); b.add(at(pr, 0, 0, -0.58)); b.add(at(zc(cyl(0.03, 0.04, 0.12, steel, 12)), 0, 0, -0.52));
  // one grabber folded under the chin
  const arm = new T.Group(); arm.position.set(-0.16, -0.27, 0.22); b.add(arm); arm.add(tube([[0, 0, 0], [-0.03, -0.05, 0.1], [0.02, -0.04, 0.2]], 0.022, steel)); arm.add(at(ball(0.035, trim, 14), 0.02, -0.04, 0.2)); for (const s of [-1, 1]) arm.add(tube([[0.02, -0.04, 0.21], [0.02 + s * 0.055, -0.04, 0.26], [0.02 + s * 0.016, -0.04, 0.32]], 0.013, trim));
  const bub = bubbles(b, 7, [0, 0.08, -0.62], 0.024);
  moving.push(b, pr, peri, arm); holder.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
  const setFull = n => { for (const c of cores) c.material = n > 0 ? warm : off; };
  const tick = f => { b.position.y = 0.43 + Math.sin(f / 34) * 0.018; b.rotation.z = Math.sin(f / 47) * 0.02; pr.rotation.z = f * 0.2; peri.rotation.y = Math.sin(f / 60) * 0.9; arm.rotation.y = Math.sin(f / 41) * 0.2; bub(f); };
  tick(0);
  return { holder, cores, setFull, tick, moving, parts: { arm, peri, prop: pr } };
}

// GRAVEL, THE ROCK ROBOT (docs/ROCK-LINE.md §9; the owner, 2026-12-26: "ROCK Carrier: a body of his own"; "industrial beaten look", "no eyes", "too cartoony", "not rocky enough" of the first drafts; round 3's
// pick, "Gravel: B, the Rock Cage", "nothing, that's him"; design/robots/gravel-drafts3.js, its picture gravel-drafts3.png). An old iron cage packed with real stone, on two heavy legs: a dented plate bolted over
// the chest with the slot of turning grinders he chews with, dented shoulders, a grab holding a rock on each arm; paint worn to the steel, rust under it. As the makers above, and `moving`, the groups that move
// (the view merges the rest: about 300 parts, a couple of dozen draws). tick(frame, walked): walked, how far he has gone in tiles, steps his legs.
function view3dGravel(T, acc) {   // (its colours lighter than the draft's: the view's drawn shading darkens them back to it)
  const lin = hex => new T.Color(hex).convertSRGBToLinear();
  const std = (hex, metal, rough) => { const m = new T.MeshStandardMaterial({ metalness: metal, roughness: rough }); m.color = lin(hex); return m; };
  const glow = (hex, k) => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(hex); if (k !== 1) m.color.multiplyScalar(k); return m; };
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; }, mesh = (g, m) => new T.Mesh(g, m), noInk = o => { o.userData.noInk = true; return o; };
  const cyl = (r0, r1, h, n, m) => mesh(new T.CylinderGeometry(r0, r1, h, n), m), axX = o => { o.rotation.z = Math.PI / 2; return o; };
  const h3 = (x, y, z, s) => { const n = Math.sin(Math.round(x * 97) * 12.9898 + Math.round(y * 97) * 78.233 + Math.round(z * 97) * 37.719 + s * 11.13) * 43758.5453; return n - Math.floor(n); };   // (by place, so shared corners move together and no crack opens)
  // A BEATEN SHEET: paint over steel, worn through at the edges, in chips and scratches, with rust under the wear and runs of it down the plate. A plain colour where there is no canvas (the tests)
  const sheets = {}; const sheet = (paint, seed, mark) => { const key = paint + seed + (mark || ''); if (sheets[key]) return sheets[key]; const m = new T.MeshStandardMaterial({ metalness: 0.25, roughness: 0.78 }); m.color = lin(paint); sheets[key] = m;
    try { if (typeof document === 'undefined' || !document.createElement || !T.CanvasTexture) return m; const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); if (!g || !g.createLinearGradient) return m; let s = seed * 7919 + 13; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      g.fillStyle = paint; g.fillRect(0, 0, S, S); for (let i = 0; i < 70; i++) { g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,240,215,0.035)'; g.beginPath(); g.arc(R() * S, R() * S, 8 + R() * 34, 0, 7); g.fill(); }
      const dirt = g.createLinearGradient(0, S * 0.35, 0, S); dirt.addColorStop(0, 'rgba(20,16,12,0)'); dirt.addColorStop(1, 'rgba(20,16,12,0.55)'); g.fillStyle = dirt; g.fillRect(0, 0, S, S);
      if (mark === 'stripes') { g.save(); g.globalAlpha = 0.6; g.fillStyle = '#17181a'; for (let x = -64; x < S + 64; x += 43) { g.beginPath(); g.moveTo(x, S); g.lineTo(x + 21, S); g.lineTo(x + 45, 0); g.lineTo(x + 24, 0); g.fill(); } g.restore(); }
      const chip = (x, y, r) => { const P = []; for (let k = 0, n = 7 + (R() * 4 | 0); k < n; k++) { const a = k / n * 6.283, q = r * (0.55 + R() * 0.7); P.push([x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q]); } for (const [col, z] of [['rgba(74,48,34,0.55)', 1.22], ['#3f4146', 1]]) { g.fillStyle = col; g.beginPath(); P.forEach((p, k) => { const X = x + (p[0] - x) * z, Y = y + (p[1] - y) * z; k ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.fill(); } };
      for (let i = 0; i < 120; i++) { const e = R() * 4 | 0, t = R() * S, d = Math.pow(R(), 3) * 26, r = 2 + R() * 7 * (1 - d / 40); chip(e === 0 ? d : e === 1 ? S - d : t, e === 2 ? d : e === 3 ? S - d : t, r); }   // the edges, worn through
      for (let i = 0; i < 6; i++) { const x = R() * S, y = R() * S * 0.7, r = 2 + R() * 7, run = g.createLinearGradient(0, y, 0, y + 50 + R() * 60); run.addColorStop(0, 'rgba(104,60,32,0.75)'); run.addColorStop(1, 'rgba(104,60,32,0)'); g.fillStyle = run; g.fillRect(x - r * 0.5, y, r, 110); chip(x, y, r); }   // chips on the face, rust running down from each
      for (let i = 0; i < 26; i++) { const x = R() * S, y = R() * S, a = R() * 0.9 - 0.45 + (R() < 0.25 ? 1.4 : 0), l = 14 + R() * 60; g.strokeStyle = R() < 0.6 ? 'rgba(150,152,155,0.5)' : 'rgba(15,14,13,0.5)'; g.lineWidth = 0.8 + R() * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4; m.map = tex; m.color = new T.Color(1, 1, 1); } catch (e) {} return m; };
  const M = { iron: std('#2b2f35', 0.45, 0.6), ironLt: std('#4a4f57', 0.4, 0.55), rust: std('#5a4336', 0.25, 0.8), black: std('#08090b', 0.1, 0.9), dark: std('#23272d', 0.4, 0.7), rod: std('#9ba0a6', 0.4, 0.35), lit: glow(acc, 0.95), deep: glow('#b8641a', 0.8),
    rock: new T.MeshStandardMaterial({ metalness: 0, roughness: 0.97, flatShading: true, vertexColors: true }), steel: sheet('#7d838b', 3), rusty: sheet('#8d5f42', 4) }, paint = sheet('#74818f', 2);
  const stone = (g0, amp, seed, cut, tone) => { const base = g0.attributes.position, v = new T.Vector3(); for (let i = 0; i < base.count; i++) { v.fromBufferAttribute(base, i); const a = h3(v.x, v.y, v.z, seed) - 0.5, b = h3(v.x, v.y, v.z, seed + 1) - 0.5, c = h3(v.x, v.y, v.z, seed + 2) - 0.5; if (cut) cut(v); base.setXYZ(i, v.x + a * amp, v.y + b * amp, v.z + c * amp); }
    const g = g0.index ? g0.toNonIndexed() : g0, n = g.attributes.position.count, col = new Float32Array(n * 3), lo = lin(tone ? tone[0] : '#56626f'), hi = lin(tone ? tone[1] : '#a3aebb'), C = new T.Color();
    for (let i = 0; i < n; i += 3) { C.copy(lo).lerp(hi, h3(i * 0.13, i * 0.07, seed, 5)); for (let k = 0; k < 3; k++) { col[(i + k) * 3] = C.r; col[(i + k) * 3 + 1] = C.g; col[(i + k) * 3 + 2] = C.b; } }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); return mesh(g, M.rock); };
  const chip = (r, seed, tone) => stone(new T.DodecahedronGeometry(r, 0), r * 0.35, seed, null, tone);
  const plate = (w, h, d, mat, seed, dents, amt) => { const g = new T.BoxGeometry(w, h, d, 7, 7, 7), p = g.attributes.position; let s = seed * 104729 + 7; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const D = []; for (let i = 0; i < (dents || 0); i++) { const f = R() * 4 | 0; D.push([f < 2 ? (f ? 1 : -1) * w / 2 : (R() - 0.5) * w * 0.8, (R() - 0.5) * h * 0.9, f < 2 ? (R() - 0.5) * d * 0.8 : (f === 2 ? 1 : -1) * d / 2, 0.08 + R() * 0.09, (amt || 0.035) * (0.6 + R() * 0.7)]); }
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (const q of D) { const r2 = ((x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2) / (q[3] * q[3]), k = Math.exp(-r2 * 1.6) * q[4]; x -= Math.sign(x) * k * (Math.abs(q[0]) > w * 0.49 ? 1 : 0.15); z -= Math.sign(z) * k * (Math.abs(q[2]) > d * 0.49 ? 1 : 0.15); } p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return mesh(g, mat); };
  const bolt = (g, x, y, z, side) => { const b = cyl(0.017, 0.019, 0.018, 6, M.ironLt); if (side) b.rotation.z = Math.PI / 2; else b.rotation.x = Math.PI / 2; g.add(at(b, x, y, z)); }, bolts = (g, w, h, z, x0, y0) => { for (const a of [-1, 1]) for (const b of [-1, 1]) bolt(g, (x0 || 0) + a * w / 2, (y0 || 0) + b * h / 2, z); };
  const rod = (g, a, b, r, m) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), c = cyl(r, r, d.length(), 9, m); c.position.copy(A).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.add(c); return c; };
  const piston = (g, a, b, r) => { const m = a.map((v, i) => v + (b[i] - v) * 0.58); rod(g, a, m, r, M.iron); rod(g, m, b, r * 0.55, M.rod); };
  const rocks = (g, box, n, r, seed, amber) => { let s = seed * 7 + 3; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < n; i++) { const c = amber && i % amber === 2 ? chip(r * 0.7, seed + i, ['#8a5a1e', '#d1913a']) : chip(r * (0.75 + R() * 0.55), seed + i); c.rotation.set(R() * 6, R() * 6, R() * 6); g.add(at(c, box[0] + (R() - 0.5) * box[3], box[1] + (R() - 0.5) * box[4], box[2] + (R() - 0.5) * box[5])); } };
  const grinder = (body, y, z, w, h) => { body.add(at(noInk(cbox(w, h, 0.1, 0.006, M.black)), 0, y, z - 0.035)); body.add(at(noInk(cbox(w * 0.9, 0.012, 0.01, 0.002, M.deep)), 0, y, z + 0.018)); const R = []; for (const k of [-1, 1]) { const g = new T.Group(); g.position.set(0, y + k * h * 0.25, z); body.add(g); g.add(axX(cyl(h * 0.17, h * 0.17, w * 0.94, 8, M.iron))); for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const a = (j + (i % 2) * 0.5) / 5 * Math.PI * 2; const p = cbox(w * 0.075, h * 0.09, h * 0.09, 0.004, M.ironLt); p.rotation.x = -a; g.add(at(p, (i - 3) * w * 0.128, Math.cos(a) * h * 0.18, Math.sin(a) * h * 0.18)); } R.push(g); }
    for (const k of [-1, 1]) body.add(at(cbox(w * 1.12, 0.035, 0.07, 0.008, M.rust), 0, y + k * h * 0.56, z - 0.005)); return R; };
  const leg = (rig, s, x, y, paint, seed) => { const hip = new T.Group(), g = new T.Group(); hip.position.set(s * x, y, 0); g.position.y = -y; hip.add(g); rig.add(hip); g.add(at(axX(cyl(0.08, 0.08, 0.13, 12, M.iron)), 0, y, 0)); const th = plate(0.13, 0.2, 0.17, paint, seed, 3, 0.025); th.rotation.x = -0.35; g.add(at(th, 0, y - 0.09, 0.045)); g.add(at(axX(cyl(0.055, 0.055, 0.15, 10, M.iron)), 0, y - 0.17, 0.085)); const sh = plate(0.1, 0.17, 0.11, M.steel, seed + 1, 2, 0.02); sh.rotation.x = 0.3; g.add(at(sh, 0, 0.13, 0.05)); piston(g, [s * 0.02, y - 0.03, -0.1], [s * 0.02, 0.07, -0.05], 0.026); const ft = plate(0.2, 0.075, 0.31, M.rusty, seed + 2, 2, 0.02); g.add(at(ft, 0, 0.038, 0.045)); g.add(at(plate(0.21, 0.035, 0.09, paint, seed + 3, 1, 0.01), 0, 0.09, 0.14)); bolts(g, 0.13, 0, 0.205, 0, 0.045); return hip; };
  const arm = (body, s, x, y, z, seed) => { const a = new T.Group(); a.position.set(s * x, y, z); body.add(a); a.add(axX(cyl(0.075, 0.075, 0.1, 12, M.iron))); const sp = plate(0.16, 0.2, 0.22, paint, seed, 4, 0.035); a.add(at(sp, s * 0.09, 0.01, 0)); bolt(a, s * 0.172, 0.06, 0.06, true); bolt(a, s * 0.172, -0.05, -0.06, true); a.add(at(plate(0.075, 0.2, 0.09, M.steel, seed + 1, 1, 0.01), s * 0.09, -0.16, 0));
    const lo = new T.Group(); lo.position.set(s * 0.09, -0.26, 0); lo.rotation.x = -1.05; a.add(lo); lo.add(axX(cyl(0.05, 0.05, 0.13, 10, M.iron))); lo.add(at(plate(0.12, 0.2, 0.13, paint, seed + 2, 3, 0.025), 0, -0.12, 0)); piston(a, [s * 0.09, -0.08, 0.07], [s * 0.09, -0.29, 0.17], 0.02);
    lo.add(at(cyl(0.07, 0.07, 0.04, 10, M.iron), 0, -0.235, 0)); lo.add(at(chip(0.08, seed + 9), 0, -0.32, 0)); for (let i = 0; i < 3; i++) { const f = new T.Group(); f.rotation.y = i / 3 * 6.283 + 0.5; lo.add(f); const p = cbox(0.045, 0.13, 0.022, 0.004, M.rusty); p.rotation.x = -0.45; f.add(at(p, 0, -0.27, 0.075)); const q = cbox(0.04, 0.09, 0.02, 0.004, M.ironLt); q.rotation.x = 0.55; f.add(at(q, 0, -0.36, 0.085)); }
    return a; };
  const lights = (body, cores, x0, y, z, dx) => { for (let i = 0; i < 3; i++) { const r = mesh(new T.CylinderGeometry(0.027, 0.027, 0.03, 10), M.iron); r.rotation.x = Math.PI / 2; body.add(at(r, x0 + i * dx, y, z)); const c = noInk(mesh(new T.CircleGeometry(0.017, 12), M.lit)); body.add(at(c, x0 + i * dx, y, z + 0.0165)); cores.push(c); } };
  const holder = new T.Group(), rig = new T.Group(), cores = [], W = 0.3, H = 0.56, D = 0.22; holder.add(rig);
  const legs = [-1, 1].map(s => leg(rig, s, 0.18, 0.31, paint, 60 + s)); const body = new T.Group(); rig.add(body); body.add(at(plate(0.6, 0.08, 0.42, M.rusty, 61, 3, 0.02), 0, 0.02, 0));
  body.add(at(stone(new T.BoxGeometry(0.46, 0.5, 0.34, 4, 5, 3), 0.05, 62, null, ['#39424d', '#66727f']), 0, 0.3, 0)); rocks(body, [0, 0.3, 0.13, 0.5, 0.46, 0.1], 30, 0.088, 70, 9); rocks(body, [0, 0.3, -0.13, 0.5, 0.46, 0.1], 26, 0.088, 110, 11); rocks(body, [0, 0.59, 0, 0.42, 0.06, 0.28], 14, 0.09, 150, 7); for (const s of [-1, 1]) rocks(body, [s * 0.23, 0.3, 0, 0.06, 0.46, 0.3], 12, 0.08, 170 + s * 9);
  for (const x of [-1, 1]) for (const z of [-1, 1]) body.add(at(cbox(0.05, H, 0.05, 0.006, M.rusty), x * W, 0.31, z * D)); for (const y of [0.31, 0.585]) { for (const z of [-1, 1]) body.add(at(cbox(W * 2 + 0.05, 0.035, 0.035, 0.005, M.iron), 0, y, z * (D + 0.005))); for (const x of [-1, 1]) body.add(at(cbox(0.035, 0.035, D * 2, 0.005, M.iron), x * W, y, 0)); }
  for (const x of [-0.2, -0.1, 0, 0.1, 0.2]) for (const z of [-1, 1]) { const b = rod(body, [x, 0.05, z * (D + 0.012)], [x + (x === 0.1 ? 0.03 : 0), 0.58, z * (D + 0.012)], 0.0085, M.ironLt); }
  const chest = plate(0.44, 0.24, 0.035, paint, 63, 5, 0.03); chest.rotation.z = 0.035; body.add(at(chest, 0, 0.26, 0.262)); bolts(body, 0.38, 0.18, 0.285, 0, 0.26); const R = grinder(body, 0.235, 0.3, 0.29, 0.12); lights(body, cores, -0.075, 0.345, 0.285, 0.075);
  const arms = [arm(body, -1, 0.31, 0.47, 0, 80), arm(body, 1, 0.31, 0.47, 0, 90)];
  holder.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const setFull = n => { cores.forEach((c, i) => { c.material = i < n ? M.lit : M.dark; }); };
  // old and heavy: he settles from foot to foot, the grinders turn in bursts and shake him; walking, he steps
  let last = null, go = 0; const tick = (f, walked) => { const w = walked || 0, moved = last != null && Math.abs(w - last) > 1e-4; last = w; go += ((moved ? 1 : 0) - go) * 0.15; const st = Math.sin(w * 5.2) * go, t = f / 46, chew = f % 320 < 170, sh = chew ? Math.sin(f * 1.9) * 0.0035 : 0;
    body.position.y = 0.34 - Math.abs(Math.sin(t)) * 0.012 + sh - Math.abs(st) * 0.012; body.rotation.z = Math.sin(t) * 0.022 * (1 - go) + st * 0.045; body.rotation.x = Math.sin(t * 0.5) * 0.015; legs.forEach((g, i) => { const q = i ? st : -st; g.rotation.x = q * 0.32; g.position.y = 0.31 + Math.max(0, q) * 0.035; });
    arms.forEach((g, i) => { g.rotation.x = (i ? 0.12 : -0.05) + Math.sin(t + i * 1.4) * 0.07 + (i ? -st : st) * 0.2; }); const turn = chew ? (f % 320) * 0.08 : 0; R.forEach((g, i) => { g.rotation.x = (i ? -1 : 1) * turn; }); };
  tick(0); return { holder, cores, setFull, tick, moving: [body, ...legs, ...arms, ...R], parts: { armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], m0: R[0], m1: R[1] } };
}
