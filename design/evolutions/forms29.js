// ── THE PLAYER AND THE EGG · Nos. 801–: 3D upgrades for the two things the game still draws flat: the player (the black cube with the green visor) and the follower egg (the
// glass dome on legs with the element crystal). Same matte near-black, faceted, lit-by-one-colour look as the evolved crew. Frames: 8 idle (a breath, the crystal turning), then 8 WALK
// (act runs 0..1 across them: one full step cycle, so the loop closes). +z is the front.
const _pBlack = new T.MeshStandardMaterial({ color: 0x07080b, metalness: 0.55, roughness: 0.5, flatShading: true }); _pBlack.envMapIntensity = 0.35;
const _pPanel = new T.MeshStandardMaterial({ color: 0x14171d, metalness: 0.7, roughness: 0.4, flatShading: true }); _pPanel.envMapIntensity = 0.5;
const _pPeg = new T.MeshStandardMaterial({ color: 0x030304, metalness: 0.3, roughness: 0.7 }); _pPeg.envMapIntensity = 0.2;
const _pGlass = new T.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.2, metalness: 0, roughness: 0.03, depthWrite: false }); _pGlass.envMapIntensity = 1.2;
const _pVisor = new T.MeshBasicMaterial({ color: 0x00ff88, toneMapped: false });   // the player's visor stays green whatever the element
// A limb: a cylinder stretched between two points (called each frame from update).
function _limb(parent, r, mat, seg) { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, seg || 8), mat || _pPeg); parent.add(m); const up = new T.Vector3(0, 1, 0), d = new T.Vector3();
  return { m, set(a, b) { d.copy(b).sub(a); const L = d.length() || 1e-4; m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up, d.divideScalar(L)); m.scale.set(1, L, 1); } }; }
// Two-bone leg in the vertical plane through the hip along `out` (the knee bends outward and up): hip -> knee -> foot.
function _ik(hip, foot, l1, l2, out) { const d = foot.clone().sub(hip), D = Math.min(d.length(), l1 + l2 - 1e-3), a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const dn = d.clone().normalize(), side = out.clone().sub(dn.clone().multiplyScalar(out.dot(dn))).normalize(); return hip.clone().add(dn.clone().multiplyScalar(a)).add(side.multiplyScalar(h)); }
const _isWalk = act => act > 0.001;
const _walkPh = act => act * TAU;   // a full step cycle over the eight walk frames

// ── THE EGG (the follower, before it sheds at level 10) ──────────────────────────────
// opts.kind: 'pod' (glass dome on four jointed legs), 'shell' (a faceted cracked egg on three pins), 'lantern' (the crystal in a cage of ribs on four legs)
function _egg(opts) {
  const K = opts.kind, g = G(), b = G(); g.add(b);
  const nLeg = K === 'shell' ? 3 : 4, hipY = K === 'shell' ? 0.5 : 0.62, hipR = K === 'lantern' ? 0.3 : 0.24, footR = K === 'shell' ? 0.42 : 0.56, l1 = K === 'shell' ? 0.34 : 0.4, l2 = K === 'shell' ? 0.36 : 0.5;
  // the body
  const top = hipY + 0.04; let crystal, bubbles = [], spinParts = [];
  const collar = cyl(hipR + 0.05, hipR + 0.09, 0.12, _pPanel, 10); collar.position.y = hipY; b.add(collar); const lip = torus(hipR + 0.07, 0.018, M.glow, 14); lip.rotation.x = PI / 2; lip.position.y = hipY + 0.07; b.add(lip);
  if (K === 'pod') {
    const prof = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = t * PI / 2; prof.push(new T.Vector2(Math.cos(a) * 0.3 * (t > 0.0 ? 1 : 1), 0.08 + Math.sin(a) * 0.62)); } prof[0].x = 0.3;
    const dome = new T.Mesh(new T.LatheGeometry(prof, 18), _pGlass); dome.position.y = top; b.add(dome); const rim = new T.Mesh(new T.LatheGeometry(prof, 18), new T.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.06 })); rim.position.y = top; b.add(rim);
    const cap = sphere(0.045, _pPanel, 10); cap.position.y = top + 0.72; b.add(cap);
    crystal = crystalCore(0.1, 0.24, 0.15); crystal.position.y = top + 0.34; b.add(crystal);
    for (let i = 0; i < 5; i++) { const s = sphere(0.022 + (i % 2) * 0.01, M.glow, 6); b.add(s); bubbles.push(s); }
  } else if (K === 'shell') {
    const prof = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI; prof.push(new T.Vector2(Math.sin(a) * (0.3 + 0.06 * Math.sin(a * 1.0)), 0.5 - Math.cos(a) * 0.5)); }
    const eg = new T.Mesh(new T.LatheGeometry(prof, 9), _pBlack); eg.scale.set(1, 1.2, 1); eg.position.y = hipY + 0.06; b.add(eg);
    // glowing cracks: zig-zag lit strips running up the shell, and a lit seam round its middle
    for (let c = 0; c < 5; c++) { const a = c * TAU / 5 + 0.3; let px = 0, py = 0.14; for (let s = 0; s < 4; s++) { const nx = Math.sin(0.3 * ((s % 2) ? 1 : -1)) * 0.09, ny = py + 0.17; const seg = cbox(0.018, 0.2, 0.018, 0.004, M.glow); seg.position.set(Math.cos(a) * (0.305 - Math.abs(ny - 0.5) * 0.06), hipY + 0.06 + ny * 1.2 - 0.02, Math.sin(a) * (0.305 - Math.abs(ny - 0.5) * 0.06)); seg.rotation.set(0.1 * ((s % 2) ? 1 : -1), -a, 0.12 * ((s % 2) ? 1 : -1)); b.add(seg); py = ny; } }
    const seam = torus(0.318, 0.012, M.glow, 18); seam.rotation.x = PI / 2; seam.position.y = hipY + 0.06 + 0.6 * 1.0; b.add(seam);
    crystal = crystalCore(0.09, 0.2, 0.12); crystal.position.y = hipY + 0.06 + 0.58; b.add(crystal);
    const hat = cyl(0.09, 0.13, 0.05, _pPanel, 8); hat.position.y = hipY + 0.06 + 1.2; b.add(hat);
  } else {   // lantern
    const post = cyl(0.03, 0.03, 0.9, _pPanel, 6); post.position.y = top + 0.4; b.add(post);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; const rib = G(); rib.rotation.y = a; b.add(rib); for (let s = 0; s < 8; s++) { const t0 = s / 8, t1 = (s + 1) / 8, p = t => [Math.sin(t * PI) * 0.3, top + 0.03 + t * 0.86]; const [x0, y0] = p(t0), [x1, y1] = p(t1); const seg = cbox(0.03, Math.hypot(x1 - x0, y1 - y0) + 0.01, 0.03, 0.006, _pPanel); seg.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); seg.rotation.z = Math.atan2(x1 - x0, y1 - y0) * -1 + PI; rib.add(seg); } }
    for (const y of [0.2, 0.43, 0.66]) { const r = torus(Math.sin(y / 0.86 * PI) * 0.3 + 0.005, 0.012, M.glow, 6); r.rotation.x = PI / 2; r.position.y = top + 0.03 + y; b.add(r); }
    crystal = crystalCore(0.1, 0.26, 0.16); crystal.position.y = top + 0.4; b.add(crystal);
    const fin = cyl(0.01, 0.05, 0.14, _pPanel, 6); fin.position.y = top + 0.97; b.add(fin);
  }
  // the legs: hip nubs on the collar, a knee, a foot that glows in the element's colour
  const legs = [];
  for (let i = 0; i < nLeg; i++) { const ang = (nLeg === 3 ? i * TAU / 3 : PI / 4 + i * PI / 2) + (nLeg === 3 ? PI / 6 : 0), out = new T.Vector3(Math.sin(ang), 0.55, Math.cos(ang)).normalize(), hip = new T.Vector3(Math.sin(ang) * hipR, hipY - 0.02, Math.cos(ang) * hipR);
    const upper = _limb(b, 0.034, _pPeg), lower = _limb(b, 0.026, _pPeg), knee = sphere(0.045, _pPanel, 8), foot = sphere(0.04, M.glow, 8), nub = sphere(0.06, _pPanel, 8); nub.position.copy(hip); b.add(nub, knee, foot); legs.push({ ang, out, hip, upper, lower, knee, foot, rest: new T.Vector3(Math.sin(ang) * footR, 0.03, Math.cos(ang) * footR), pair: nLeg === 3 ? i : i % 2 }); }
  const place = (walk, ph) => { for (const L of legs) { const lp = walk ? ph + (L.pair ? PI : 0) * (nLeg === 3 ? 2 / 3 * (L.pair) : 1) : 0, sw = walk ? Math.sin(lp) : 0, lift = walk ? Math.max(0, Math.cos(lp)) * 0.16 : 0;
      const f = L.rest.clone(); f.z += sw * 0.2; f.y += lift; const k = _ik(L.hip, f, l1, l2, L.out); L.upper.set(L.hip, k); L.lower.set(k, f); L.knee.position.copy(k); L.foot.position.copy(f); } };
  place(false, 0);
  return { g, core: hipY + 0.5, update(t, act) { const walk = _isWalk(act), ph = _walkPh(act);
    b.position.y = walk ? Math.abs(Math.sin(ph * 2)) * 0.035 : bob(t, 0, 0.025); place(walk, ph);
    if (crystal) { crystal.rotation.y = walk ? ph * 0.5 : t * 1.6; crystal.position.y += 0; }
    bubbles.forEach((s, i) => { const u = ((t * 0.35 + i / bubbles.length) % 1); s.position.set(Math.sin(i * 2.3 + u * 6) * 0.1, top + 0.12 + u * 0.58, Math.cos(i * 1.7) * 0.1); s.scale.setScalar(Math.sin(u * PI) + 0.1); });
  } };
}
f2(801, "THE EGG · the pod: a tall glass dome on a black collar, the element crystal turning inside it with bubbles rising, four jointed legs whose feet glow.", () => _egg({ kind: 'pod' }));
f2(802, "THE EGG · the shell: a real egg of faceted near-black shell with glowing cracks and a lit seam, the crystal burning inside, on three short pins.", () => _egg({ kind: 'shell' }));
f2(803, "THE EGG · the lantern: the crystal hung in a cage of black ribs with lit hoops, on a post, standing on four legs.", () => _egg({ kind: 'lantern' }));

// ── THE PLAYER (the circuit runner) ─────────────────────────────────────────────────
// The black cube with the green visor, upgraded: chamfered armour panels, lit seams (the element's colour), a green visor, a back vent, an antenna.
// opts.kind: 'runner' (the cube on two piston legs), 'hover' (the cube floating on a thruster ring), 'mech' (a cube torso with a head, stub arms and legs)
function _player(opts) {
  const K = opts.kind, g = G(), b = G(); g.add(b);
  const W = 0.62, H = 0.58, D = 0.64, baseY = K === 'hover' ? 0.78 : K === 'mech' ? 0.66 : 0.6;
  const bodyY = baseY + H / 2;
  const body = cbox(W, H, D, 0.06, _pBlack); body.position.y = bodyY; b.add(body);
  // armour panels: a raised front plate, side plates, a lit seam round the top edge
  const front = cbox(W * 0.84, H * 0.7, 0.06, 0.02, _pPanel); front.position.set(0, bodyY - 0.01, D / 2 + 0.01); b.add(front);
  for (const s of [-1, 1]) { const side = cbox(0.05, H * 0.7, D * 0.7, 0.015, _pPanel); side.position.set(s * (W / 2 + 0.005), bodyY, -0.02); b.add(side); const seam = cbox(0.012, H * 0.62, 0.012, 0.003, M.glow); seam.position.set(s * (W / 2 + 0.035), bodyY, D * 0.3); b.add(seam); const seam2 = cbox(0.012, H * 0.62, 0.012, 0.003, M.glow); seam2.position.set(s * (W / 2 + 0.035), bodyY, -D * 0.3); b.add(seam2); }
  const topSeam = cbox(W * 0.9, 0.016, 0.016, 0.004, M.glow); topSeam.position.set(0, bodyY + H / 2 + 0.002, D * 0.3); b.add(topSeam);
  // the visor: a dark glass band with two green slits (the eyes), angry-flash ready
  const vis = cbox(W * 0.74, H * 0.3, 0.03, 0.01, new T.MeshStandardMaterial({ color: 0x010402, metalness: 0.9, roughness: 0.15 })); vis.position.set(0, bodyY + H * 0.12, D / 2 + 0.045); b.add(vis);
  const eyes = []; for (const s of [-1, 1]) { const e = cbox(W * 0.22, 0.04, 0.02, 0.008, _pVisor); e.position.set(s * W * 0.2, bodyY + H * 0.12, D / 2 + 0.065); b.add(e); eyes.push(e); }
  // the back vent (where the smoke comes out) and a short antenna with a green beacon
  const vent = cbox(W * 0.5, H * 0.34, 0.07, 0.02, _pPanel); vent.position.set(0, bodyY, -D / 2 - 0.02); b.add(vent); for (let i = 0; i < 3; i++) { const sl = cbox(W * 0.42, 0.014, 0.05, 0.004, M.glow); sl.position.set(0, bodyY - 0.08 + i * 0.075, -D / 2 - 0.055); b.add(sl); }
  const ant = cyl(0.012, 0.016, 0.3, _pPeg, 6); ant.position.set(W * 0.3, bodyY + H / 2 + 0.15, -D * 0.25); b.add(ant); const beacon = sphere(0.035, _pVisor, 8); beacon.position.set(W * 0.3, bodyY + H / 2 + 0.31, -D * 0.25); b.add(beacon);
  const legs = []; let extra = null;
  if (K === 'runner') {
    for (const s of [-1, 1]) { const hip = V(s * W * 0.28, baseY + 0.02, 0.05), up = _limb(b, 0.045, _pPeg), lo = _limb(b, 0.036, _pPeg), knee = sphere(0.055, _pPanel, 8), foot = cbox(0.17, 0.05, 0.26, 0.015, _pPanel); b.add(knee, foot); legs.push({ s, hip, up, lo, knee, foot }); }
  } else if (K === 'hover') {
    const disc = cyl(0.36, 0.28, 0.09, _pPanel, 14); disc.position.y = baseY - 0.14; b.add(disc); const ring = torus(0.34, 0.022, M.glow, 18); ring.rotation.x = PI / 2; ring.position.y = baseY - 0.19; b.add(ring); const halo = new T.Mesh(new T.CircleGeometry(0.42, 24), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); halo.rotation.x = -PI / 2; halo.position.y = 0.03; halo.material.color.copy(M.glow.color); b.add(halo);
    for (const s of [-1, 1]) { const fin = cbox(0.04, 0.24, 0.3, 0.012, _pPanel); fin.position.set(s * (W / 2 + 0.07), bodyY - 0.05, -0.05); fin.rotation.z = s * 0.18; b.add(fin); const jet = cyl(0.045, 0.06, 0.09, _pBlack, 8); jet.position.set(s * (W / 2 + 0.07), bodyY - 0.2, -0.08); b.add(jet); }
    extra = { disc, ring, halo };
  } else {   // mech: the cube torso, a separate head with the visor, stub arms
    for (const s of [-1, 1]) { const arm = _limb(b, 0.045, _pPanel), hand = sphere(0.06, _pPanel, 8); b.add(hand); legs.push({ s, arm, hand, shoulder: V(s * (W / 2 + 0.04), bodyY + 0.1, 0.02) }); const hip = V(s * W * 0.26, baseY + 0.02, 0.0), up = _limb(b, 0.05, _pPeg), lo = _limb(b, 0.04, _pPeg), knee = sphere(0.06, _pPanel, 8), foot = cbox(0.18, 0.05, 0.28, 0.015, _pPanel); b.add(knee, foot); legs[legs.length - 1].leg = { hip, up, lo, knee, foot }; }
  }
  const stepLeg = (L, ph, walk) => { const lp = walk ? ph + (L.s > 0 ? PI : 0) : 0, f = V(L.hip.x * 1.1, 0.025 + (walk ? Math.max(0, Math.cos(lp)) * 0.15 : 0), (walk ? Math.sin(lp) * 0.2 : 0) + 0.04); const k = _ik(L.hip, f, 0.3, 0.32, V(0, 0.5, 1)); L.up.set(L.hip, k); L.lo.set(k, f); L.knee.position.copy(k); L.foot.position.copy(f).add(V(0, 0.015, 0.05)); };
  return { g, core: bodyY, eyes, update(t, act) { const walk = _isWalk(act), ph = _walkPh(act);
    b.position.y = K === 'hover' ? bob(t, 0, 0.045) + (walk ? Math.sin(ph * 2) * 0.02 : 0) : (walk ? Math.abs(Math.sin(ph * 2)) * 0.035 : bob(t, 0, 0.012));
    b.rotation.x = walk && K === 'hover' ? 0.08 : 0;
    if (K === 'runner') legs.forEach(L => stepLeg(L, ph, walk));
    if (K === 'mech') legs.forEach(L => { stepLeg(L.leg, ph, walk); const sw = walk ? Math.sin(ph + (L.s > 0 ? 0 : PI)) * 0.14 : 0, h = L.shoulder.clone().add(V(0, 0, 0)), hand = V(L.s * (W / 2 + 0.13), L.shoulder.y - 0.3, 0.05 + sw); L.arm.set(h, hand); L.hand.position.copy(hand); });
    if (extra) { extra.ring.rotation.z = t * 1.6; extra.halo.material.opacity = 0.18 + 0.08 * Math.sin(t * 3.2); }
    beacon.scale.setScalar(1 + 0.25 * Math.sin(t * 3.2)); } };
}
f2(811, "THE PLAYER · the runner: the black cube in chamfered armour with lit seams, a green visor with two eye slits, a vent and an antenna, walking on two piston legs.", () => _player({ kind: 'runner' }));
f2(812, "THE PLAYER · the hover cube: the same armoured cube floating on a thruster disc with a glowing ring, side fins with jets, a halo on the floor.", () => _player({ kind: 'hover' }));
f2(813, "THE PLAYER · the mech: the cube as a torso on two legs, with stub arms swinging as it walks.", () => _player({ kind: 'mech' }));

// ── THE PLAYER · Nos. 814 (calm) and 815 (angry: red eyes) ──────────────────────────────────
// The taller body (the owner, 2026-12-26: "I want to polish up the player character. [...] It should have a longer rectangle style body, that's more vertical", the screen "2/3 of it", not "the Play-Doh look",
// "I want to make that into the real game"; the draft picked: the first one's body, dark grey): one tall upright piece, the monitor framed on the top two thirds of its front, a disk slot under it on the
// right, the vent on its right flank, floating on three wires. Until then it was a cube 1.5 by 1.22 with four cables (docs/CLAY-STYLE.md §10). Every size here is the agent's, provisional.
// _PL: the body's measures, for what is worn on it (forms30.js): W, H, D; y0 its underside, TOP its top, my the monitor's middle, mh its height, F the front face.
const _PL = (() => { const W = 1.5, H = 1.9, D = 1.24, y0 = 1.3, mh = H * 2 / 3 - 0.06, my = y0 + H - 0.09 - mh / 2; return { W, H, D, y0, TOP: y0 + H, cy: y0 + H / 2, mh, my, F: D / 2 }; })();
const _plMat = (c, r, m) => { const q = new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: r, metalness: m }); q.envMapIntensity = 0.5; return q; };
const _plBody = _plMat('#23262d', 0.5, 0.35), _plFrame = _plMat('#3b404b', 0.42, 0.45), _plDark = _plMat('#15171c', 0.6, 0.3), _plLine = _plMat('#0a0b0e', 0.8, 0), _plWire = _plMat('#101217', 0.6, 0.2), _plGlass = _plMat('#07130d', 0.16, 0.5);
// a box with rounded corners (r) and rounded edges (e)
function _plBox(w, h, d, r, e, m) {
  const x = w / 2 - e, y = h / 2 - e, q = Math.max(0.002, r - e), P = [];
  for (const [cx, cz, a0] of [[x - q, -y + q, -0.5], [x - q, y - q, 0], [-x + q, y - q, 0.5], [-x + q, -y + q, 1]]) for (let k = 0; k <= 6; k++) { const a = (a0 + k / 12) * PI; P.push(new T.Vector2(cx + Math.cos(a) * q, cz + Math.sin(a) * q)); }
  const geo = new T.ExtrudeGeometry(new T.Shape(P), { depth: d - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelSegments: 4, curveSegments: 6 }); geo.translate(0, 0, -(d / 2 - e)); return new T.Mesh(geo, m);
}
// THE WIRES (the owner: "they're tentacles, and he floats in the air [...] a pulsing square wave pattern [...] that goes down the wires"; "three wires and they don't go down at the same time they have
// broken up frequencies that don't match"): each a signal of its own running down it. seq: its beats, [how long (units of wire), which side (-1, 1, or 0: a flat gap)], over and over; v: how fast it runs.
const _PL_WIRES = [
  { x: -0.42, z: 0.26, v: 0.3, seq: [[0.15, 1], [0.1, -1], [0.24, 1], [0.3, 0], [0.11, -1], [0.17, 1], [0.13, -1], [0.22, 0]] },
  { x: 0.42, z: 0.26, v: 0.47, seq: [[0.26, -1], [0.22, 1], [0.12, -1], [0.38, 0], [0.12, 1], [0.12, -1], [0.3, 1], [0.16, 0]] },
  { x: 0.03, z: -0.32, v: 0.21, seq: [[0.1, 1], [0.1, -1], [0.1, 1], [0.2, 0], [0.2, -1], [0.28, 1], [0.26, 0]] }];
for (const w of _PL_WIRES) { let s = 0; w.at = w.seq.map(q => (s += q[0]) - q[0]); w.len = s; }
// where the signal stands u along it: -1 to 1, its edges a little sloped (0.02)
function _plSignal(w, u) { u = ((u % w.len) + w.len) % w.len; let i = w.at.length - 1; while (u < w.at[i]) i--; const a = w.seq[i][1], b = w.seq[(i + w.seq.length - 1) % w.seq.length][1], k = Math.min(1, (u - w.at[i]) / 0.02); return b + (a - b) * k; }
// HIS SCREEN (the owner: "Make the screen bulge out like an old CRT monitor and give him like a command [cursor] at the top left of his screen like he's waiting for a prompt naturally, but give him some cool
// and cute faces that are super Dos"): a picture of 64 by 64 fat dots with scanlines, on glass that swells out. Top left C:\> and a blinking block; under it his two dashes, which blink, and now and then
// a face in DOS letters for a moment. Which faces, and how often, are the agent's, provisional. Drawn again only when what it shows changes.
const _PL_FONT = { C: '0e11101010110e', ':': '00040400040400', '\\': '00100804020100', '>': '08040201020408' };   // (5 by 7, a row a byte)
const _PL_GLYPH = {   // (8 by 8, a row a byte; drawn at double size)
  dash: '000000ffffff0000', shut: '000000000000ff00', up: '00183c66c3810000', o: '003c66c3c3663c00', x_l: 'c06030180c3060c0', x_r: '03060c1830180c06', cool: '00ffffffff7e3c00', heart: '0066ffffff7e3c18', slant_l: 'c0f07c1f07010000', slant_r: '030f3ef8e0800000', big: '3c7effe7e7ff7e3c', mouth: '000000000000ffff', smile: '00000081c37e3c00', small: '0000003c3c000000' };
const _PL_FACES = [['up', 'mouth', 'up'], ['o', 'small', 'o'], ['cool', 'mouth', 'cool'], ['up', 'smile', 'up'], ['x_l', 'mouth', 'x_r'], ['heart', 'smile', 'heart'], ['big', 'smile', 'shut'], ['shut', 'small', 'shut']];
function _plScreen(angry) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
  const ink = angry ? '#ff3a3a' : '#19ff9a', dots = (hex, w, px, py, k) => { x.fillStyle = ink; for (let j = 0; j < hex.length / 2; j++) { const row = parseInt(hex.substr(j * 2, 2), 16); for (let i = 0; i < w; i++) if (row >> (w - 1 - i) & 1) x.fillRect((px + i * k) * 2, (py + j * k) * 2, k * 2, k * 2); } };
  let was = ''; return { tex, draw(face, cur) { const key = face.join() + cur; if (key === was) return; was = key;
    const g = x.createRadialGradient(64, 60, 8, 64, 64, 88); g.addColorStop(0, angry ? '#3a1010' : '#14472f'); g.addColorStop(0.65, angry ? '#160606' : '#061a11'); g.addColorStop(1, '#010503'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    'C:\\>'.split('').forEach((q, i) => dots(_PL_FONT[q], 5, 6 + i * 6, 7, 1)); if (cur) { x.fillStyle = ink; x.fillRect(62, 14, 10, 14); }
    dots(_PL_GLYPH[face[0]], 8, 7, 27, 2); if (face[1]) dots(_PL_GLYPH[face[1]], 8, 24, 36, 2); dots(_PL_GLYPH[face[2]], 8, 41, 27, 2);
    x.fillStyle = 'rgba(0,8,4,0.3)'; x.strokeStyle = x.fillStyle; x.lineWidth = 1.4; for (let y = -6; y < 136; y += 4) { x.beginPath(); x.moveTo(-4, y); x.quadraticCurveTo(64, y + (y - 64) * 0.32, 132, y); x.stroke(); }   // (the scanlines, bowed as the glass is)
    x.strokeStyle = 'rgba(214,255,236,0.32)'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.arc(64, 74, 66, -1.05, -0.5); x.stroke(); tex.needsUpdate = true; } };   // (a window's light on the glass, curved as it is)
}
// HIS SCREEN WHILE HE PLAYS A CARD (js/cardplay.js; docs/BATTLE-LOOK.md §14b; the owner, 2027-01-01, of five ideas for him: 4, "The screen takeover": the monitor does the acting, his body barely moves, his wires
// just sway): a picture of its own, finer, in the same fat dots. o: { as: 'boot' | 'snow' | 'name' | 'face' | 'icon', name, n: how many of its letters are typed, face, icon, red: a strike's, inv: dark on light,
// f: the frame's number (the snow's, the block's) }. Drawn again only when that changes. The faces and symbols are the agent's, provisional.
const _PL_ABC = { A: '0e11111f111111', B: '1e11111e11111e', C: '0e11101010110e', D: '1e11111111111e', E: '1f10101e10101f', F: '1f10101e101010', G: '0e11101711110f', H: '1111111f111111', I: '0e04040404040e', J: '0702020202120c', K: '11121418141211', L: '1010101010101f', M: '111b1515111111', N: '11191513111111', O: '0e11111111110e', P: '1e11111e101010', Q: '0e11111115120d', R: '1e11111e141211', S: '0f10100e01011e', T: '1f040404040404', U: '1111111111110e', V: '11111111110a04', W: '1111111515150a', X: '11110a040a1111', Y: '1111110a040404', Z: '1f01020408101f',
  0: '0e11131519110e', 1: '040c040404040e', 2: '0e11010204081f', 3: '1f02040201110e', 4: '02060a121f0202', 5: '1f101e0101110e', 6: '0608101e11110e', 7: '1f010204080808', 8: '0e11110e11110e', 9: '0e11110f01020c', "'": '04040800000000', '-': '0000001f000000', '&': '0c12140815120d', '!': '04040404040004', '.': '00000000000c0c', '?': '0e110102040004', '+': '0004041f040400', ':': '00040400040400' };
const _PL_BIG = (() => { const m = x => x > 15 ? 31 - x : x, r = (x, y, a, b) => Math.hypot(x - a, y - b), eye = f => (x, y) => f(m(x), y); return {   // (x, y: 0 to 31)
  // a strike's: set, narrowed, and the shout
  mad: (x, y) => eye((u, v) => u >= 3 && u <= 13 && v >= 7 + (u - 3) * 0.55 && v <= 16)(x, y) || (y >= 23 && y <= 25 && x >= 9 && x <= 22), narrow: (x, y) => eye((u, v) => u >= 2 && u <= 13 && v >= 11 + (u - 2) * 0.3 && v <= 15.5)(x, y) || (y >= 23 && y <= 26 && x >= 7 && x <= 24 && (y < 24 || y > 25 || x % 3 === 0)),
  roar: (x, y) => eye((u, v) => u >= 2 && u <= 14 && v >= 4 + (u - 2) * 0.62 && v <= 14)(x, y) || (y >= 18 && y <= 29 && x >= 6 && x <= 25 && !(y <= 21 && (x - 6) % 5 > y - 18 && (x - 6) % 5 < 5 - (y - 18) + 1) && !(y >= 27 && (x - 6) % 5 > 28 - y + 1)),
  // a gathering's: glad, wide-eyed, and the laugh
  glad: (x, y) => eye((u, v) => v <= 15 && r(u, v, 8, 15) <= 6.4 && r(u, v, 8, 15) >= 3.9)(x, y) || (y >= 21 && r(x, y, 15.5, 17) <= 9 && r(x, y, 15.5, 17) >= 6.6), wide: (x, y) => [8, 23].some(a => r(x, y, a, 12) <= 5.8 && r(x, y, a + 2, 9.8) > 1.8) || (r(x, y, 15.5, 24) <= 3.2 && r(x, y, 15.5, 24) >= 1.4),
  laugh: (x, y) => eye((u, v) => v <= 13 && r(u, v, 8, 13) <= 6.6 && r(u, v, 8, 13) >= 3.9)(x, y) || (y >= 18 && r(x, y, 15.5, 18) <= 10.2 && !(y >= 25 && r(x, y, 15.5, 29) < 5)),
  // the play styles
  attack: (x, y) => (Math.abs(x + y - 31) <= 2 && x >= 11 && x <= 28 && y >= 3) || (Math.abs(x - y + 10) <= 1.5 && Math.abs(x + y - 31) <= 9) || (Math.abs(x + y - 31) <= 1 && x >= 4 && x <= 11), block: (x, y) => { const w = y < 16 ? 11.5 : 11.5 - (y - 16) * 0.95, u = Math.abs(x - 15.5); return y >= 4 && y <= 28 && u <= w && !(u <= w - 3 && y >= 7 && y <= 24 && !(u < 1.6 || Math.abs(y - 13) < 1.6)); },
  move: (x, y) => [3, 13].some(a => { const d = x - a - (12 - Math.abs(y - 15.5)) * 0.95; return d >= 0 && d <= 5 && Math.abs(y - 15.5) <= 11.5; }), shove: (x, y) => (x >= 25 && x <= 28 && y >= 4 && y <= 27) || (Math.abs(y - 15.5) <= 2 && x >= 3 && x <= 15) || (x >= 13 && x <= 23 && Math.abs(y - 15.5) <= (23 - x) * 0.95),
  harvest: (x, y) => { const u = Math.abs(x - 15.5) / 11, v = (y - 12) / (y < 12 ? 8 : 16), d = u + Math.abs(v); return (y < 12 ? y >= 5 && u <= 0.62 + (y - 5) * 0.055 : d <= 1) && !(y === 12) && !(y > 12 && Math.abs(u - 0.38 * (1 - v)) < 0.05); }, heal: (x, y) => (Math.abs(x - 15.5) <= 4 && y >= 4 && y <= 27) || (Math.abs(y - 15.5) <= 4 && x >= 4 && x <= 27),
  status: (x, y) => (r(x, y, 15.5, 19) <= 8.6 || (y < 19 && y >= 3 && Math.abs(x - 15.5) <= (y - 3) * 0.5)) && r(x, y, 12, 20) > 2.2, supply: (x, y) => (x >= 4 && x <= 17 && y >= 8 && y <= 27 && !(x >= 7 && x <= 14 && y >= 11 && y <= 17)) || (x >= 13 && x <= 27 && y >= 3 && y <= 22 && x > 19) || (y >= 3 && y <= 5 && x >= 13 && x <= 27),
  team: (x, y) => { const mid = (x - 15.5) * (x - 15.5), M = Math.hypot(x - 15.5, y - 8) <= 4.3 || (y >= 14 && y <= 27 && Math.abs(x - 15.5) <= 5.6 - Math.max(0, 16 - y)), near = mid < 60 && y >= 12; return M || (!near && [5, 26].some(a => r(x, y, a, 12.5) <= 3.1 || (y >= 17 && y <= 27 && Math.abs(x - a) <= 4 - Math.max(0, 18 - y)))); } }; })();
function _plCard() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4; let was = '';
  const ground = (a, b2, e) => { const g = x.createRadialGradient(128, 120, 16, 128, 128, 176); g.addColorStop(0, a); g.addColorStop(0.65, b2); g.addColorStop(1, e); return g; }, GR = [ground('#14472f', '#061a11', '#010503'), ground('#4a1010', '#1c0606', '#050101')];
  const word = (s, px, py, d) => { for (let i = 0; i < s.length; i++) { const h = _PL_ABC[s[i]] || _PL_FONT[s[i]]; if (!h) continue; for (let j = 0; j < 7; j++) { const row = parseInt(h.substr(j * 2, 2), 16); for (let k = 0; k < 5; k++) if (row >> (4 - k) & 1) x.fillRect(px + (i * 6 + k) * d, py + j * d, d - 0.5, d - 0.5); } } };
  return { tex, draw(o) { const key = [o.as, o.n, o.face, o.icon, !!o.red, !!o.inv, o.as === 'snow' ? o.f : o.as === 'name' ? o.f % 8 < 4 : 0, o.tear ? o.f : 0].join(); if (key === was) return; was = key; const ink = o.red ? '#ff4a3a' : '#19ff9a', dark = o.red ? '#1c0404' : '#03150c';
    x.fillStyle = o.inv ? ink : GR[o.red ? 1 : 0]; x.fillRect(0, 0, 256, 256); x.fillStyle = o.inv ? dark : ink;
    if (o.as === 'snow') { for (let j = 0; j < 32; j++) { const band = (j * 7 + o.f * 11) % 32 < 7; for (let i = 0; i < 32; i++) { const q = Math.sin(i * 12.9 + j * 78.2 + o.f * 37.7) * 43758.5, v = q - Math.floor(q); if (v > (band ? 0.35 : 0.72)) { x.globalAlpha = 0.35 + 0.65 * v; x.fillRect(i * 8, j * 8, 8, 7); } } } x.globalAlpha = 1; }
    else if (o.as === 'name') { word('C:\\>', 20, 18, 3); const W2 = String(o.name || '').toUpperCase().split(/\s+/).filter(Boolean).slice(0, 4), big = Math.max(4, ...W2.map(w => w.length)), d = Math.min(8, Math.floor(226 / (big * 6)), Math.floor(188 / (W2.length * 9.5 - 2.5))), lh = 9.5 * d, top = 52 + Math.max(0, (184 - lh * W2.length + 2.5 * d) / 2); let left = o.n, cx = 16, cy = top; W2.forEach((w, i) => { if (left < 0) return; const s = w.slice(0, left); left -= w.length; word(s, 16, top + i * lh, d); cx = 16 + s.length * 6 * d; cy = top + i * lh; if (left >= 0) left--; }); if (o.f % 8 < 4) x.fillRect(Math.min(cx, 236 - 4 * d), cy, 4 * d, 7 * d); }
    else { const f = _PL_BIG[o.as === 'icon' ? o.icon : o.face] || _PL_BIG.glad; for (let j = 0; j < 32; j++) { const off = o.tear && (j + o.f * 5) % 32 < 4 ? 3 : 0; for (let i = 0; i < 32; i++) if (f(i, j)) x.fillRect((i + off) * 8 + 0.5, j * 8 + 0.5, 7, 7); } }
    x.strokeStyle = 'rgba(0,8,4,0.26)'; x.lineWidth = 2.4; for (let y = -12; y < 272; y += 8) { x.beginPath(); x.moveTo(-8, y); x.quadraticCurveTo(128, y + (y - 128) * 0.32, 264, y); x.stroke(); }
    x.strokeStyle = 'rgba(214,255,236,0.32)'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.arc(128, 148, 132, -1.05, -0.5); x.stroke(); tex.needsUpdate = true; } };
}
// what it shows at t seconds: the block blinks twice in 2 seconds; he blinks; every 5 seconds or so, a face for 1.7
function _plShow(S, t, plain, rest) { const n = Math.floor(t / 5), u = t - n * 5, f = _PL_FACES[(n * 5 + 3) % _PL_FACES.length]; S.draw(rest !== 'angry' && !plain && u > 2.6 && u < 4.3 ? f : rest === 'angry' ? ['slant_l', '', 'slant_r'] : u > 1.5 && u < 1.62 ? ['shut', '', 'shut'] : ['dash', '', 'dash'], t % 1 < 0.55); }
// the glass: a sheet w by h whose middle swells out by z, its corners drawn in
function _plCrt(w, h, z, m) { const g = new T.PlaneGeometry(w, h, 18, 16), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) / w * 2, v = a.getY(i) / h * 2, c = 1 - 0.07 * Math.pow(u * v, 4); a.setXYZ(i, a.getX(i) * c * (1 - 0.025 * v * v), a.getY(i) * c * (1 - 0.025 * u * u), z * (1 - Math.pow(Math.abs(u), 2.4)) * (1 - Math.pow(Math.abs(v), 2.4))); } g.computeVertexNormals(); return new T.Mesh(g, m); }
// opts.faces false: his dashes and the prompt only (the Gambler, whose sunglasses and cigar are over it). opts.wires false: none (the spider mech); opts.hang: how far they hang (0.5; first 0.8, the owner: "three wire and shorter"); opts.wireScale: their thickness (1); opts.y0: the body's underside (1.3: it floats)
function _playerHD(angry, opts) {
  opts = opts || {}; const { W, H, D, F, mh } = _PL, y0 = opts.y0 === undefined ? _PL.y0 : opts.y0, dy = y0 - _PL.y0, cy = _PL.cy + dy, my = _PL.my + dy, HANG = opts.hang || 0.5, CK = opts.wireScale || 1;
  const g = G(), b = G(); g.add(b); const add = (m, x, y, z) => { m.position.set(x, y, z); b.add(m); return m; };
  add(_plBox(W, H, D, 0.17, 0.09, _plBody), 0, cy, 0);
  // the monitor: a frame proud of the body, the glass set in it
  const mw = W * 0.88, gw = mw - 0.24, gh = mh - 0.24, S = _plScreen(angry), rest = angry ? 'angry' : '';
  add(_plBox(mw, mh, 0.12, 0.1, 0.035, _plFrame), 0, my, F + 0.03); add(_plBox(gw + 0.07, gh + 0.07, 0.05, 0.08, 0.015, _plLine), 0, my, F + 0.076); add(_plBox(gw, gh, 0.07, 0.07, 0.03, _plGlass), 0, my, F + 0.085);
  const crt = add(_plCrt(gw, gh, 0.2, new T.MeshBasicMaterial({ map: S.tex, toneMapped: false })), 0, my, F + 0.122); crt.userData.dynamic = true; _plShow(S, 0, true, rest);   // (dynamic: a picture of its own, never merged)
  // the disk slot, right under the monitor, its right edge the frame's; the rest of the base is plain
  const sy = my - mh / 2 - 0.135, sx = mw / 2 - 0.25; add(_plBox(0.5, 0.13, 0.06, 0.035, 0.018, _plFrame), sx, sy, F + 0.012); add(_plBox(0.37, 0.03, 0.03, 0.012, 0.005, _plLine), sx, sy, F + 0.035);
  // the vent on its right flank: a plate, four lit slots, the nozzle its smoke comes out of
  const vy = my - 0.02; add(_plBox(0.07, 0.62, 0.52, 0.03, 0.014, _plDark), W / 2 + 0.02, vy, 0.04); for (let i = 0; i < 4; i++) add(_plBox(0.03, 0.04, 0.4, 0.012, 0.006, M.glow), W / 2 + 0.062, vy - 0.2 + i * 0.12, 0.04);
  add(cyl(0.06, 0.08, 0.1, _plLine, 12), W / 2 + 0.08, vy + 0.235, 0.04).rotation.z = PI / 2;
  // the wires, one shape rewritten each frame: N rings of K points down each
  const N = 48, K = 7, wires = opts.wires === false ? [] : _PL_WIRES; let wire = null, walk = false, ph = 0, own = false;
  for (const w of wires) add(cyl(0.11 * CK, 0.12 * CK, 0.07, _plDark, 16), w.x, y0 - 0.015, w.z);
  if (wires.length) { const n = wires.length * (N + 1) * K, I = [], geo = new T.BufferGeometry(); for (const a of ['position', 'normal']) geo.setAttribute(a, new T.BufferAttribute(new Float32Array(n * 3), 3));
    for (let c = 0; c < wires.length; c++) for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const o = (c * (N + 1) + i) * K, j2 = (j + 1) % K; I.push(o + j, o + j2, o + K + j, o + j2, o + K + j2, o + K + j); }
    geo.setIndex(I); wire = new T.Mesh(geo, _plWire); wire.frustumCulled = false; b.add(wire); }
  const X = new Float32Array(N + 1), COS = [], SIN = []; for (let j = 0; j < K; j++) { COS.push(Math.cos(j / K * 2 * PI)); SIN.push(Math.sin(j / K * 2 * PI)); }
  const lay = t => { if (!wire) return; const A = wire.geometry.attributes, P = A.position.array, Q = A.normal.array, step = HANG / N; let n = 0;
    wires.forEach((w, c) => {
      for (let i = 0; i <= N; i++) { const d = i * step; X[i] = w.x + 0.06 * CK * Math.min(1, d / 0.12) * _plSignal(w, t * w.v - d + c * 0.37) + Math.sin(t * (0.9 + c * 0.23) + c * 1.3 + i / N * 2) * 0.04 * i / N; }
      for (let i = 0; i <= N; i++) { const k = i / N, tx = X[Math.min(N, i + 1)] - X[Math.max(0, i - 1)], L = Math.hypot(tx, 2 * step), nx = 2 * step / L, ny = tx / L, R = (0.052 - 0.012 * k) * CK * (i === N ? 0.3 : 1), z = w.z - (walk ? 0.24 * k * k + Math.sin(ph + c) * 0.03 * k : 0);
        for (let j = 0; j < K; j++, n += 3) { Q[n] = nx * COS[j]; Q[n + 1] = ny * COS[j]; Q[n + 2] = SIN[j]; P[n] = X[i] + Q[n] * R; P[n + 1] = y0 - k * HANG + Q[n + 1] * R; P[n + 2] = z + SIN[j] * R; } } });
    A.position.needsUpdate = A.normal.needsUpdate = true; };
  // (reach: each wire bent toward a way, k how much, l how long, its square wave kept and laid across the way it goes: js/cardacts.js)
  const C3 = new Float32Array((N + 1) * 9), layTo = (t, R) => { if (!wire) return; const A = wire.geometry.attributes, P = A.position.array, Q = A.normal.array; let n = 0;
    wires.forEach((w, c) => { const r = R[c], step = HANG * (r.l || 1) / N; let cx = w.x, cy2 = y0, cz = w.z; const L = Math.hypot(r.x, r.y, r.z) || 1, ax = r.x / L, ay = r.y / L, az = r.z / L;
      for (let i = 0; i <= N; i++) { const q = Math.min(1, i / N * 1.9), k = Math.min(1, r.k) * q * q * (3 - 2 * q); let dx = ax * k, dy = -1 + (ay + 1) * k, dz = az * k; const m = Math.hypot(dx, dy, dz) || 1; dx /= m; dy /= m; dz /= m; if (i) { cx += dx * step; cy2 += dy * step; cz += dz * step; }
        let sx = 1 - dx * dx, sy = -dx * dy, sz = -dx * dz; const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl; const o = 0.06 * CK * Math.min(1, i * step / 0.12) * _plSignal(w, t * w.v - i * step + c * 0.37);
        C3[i * 9] = cx + sx * o; C3[i * 9 + 1] = cy2 + sy * o; C3[i * 9 + 2] = cz + sz * o; C3[i * 9 + 3] = sx; C3[i * 9 + 4] = sy; C3[i * 9 + 5] = sz; C3[i * 9 + 6] = dy * sz - dz * sy; C3[i * 9 + 7] = dz * sx - dx * sz; C3[i * 9 + 8] = dx * sy - dy * sx; }
      for (let i = 0; i <= N; i++) { const a = Math.max(0, i - 1) * 9, b2 = Math.min(N, i + 1) * 9, o = i * 9; let tx = C3[b2] - C3[a], ty = C3[b2 + 1] - C3[a + 1], tz = C3[b2 + 2] - C3[a + 2]; const bx = C3[o + 6], by = C3[o + 7], bz = C3[o + 8]; let nx = by * tz - bz * ty, ny = bz * tx - bx * tz, nz = bx * ty - by * tx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const W = (0.052 - 0.012 * i / N) * CK * (i === N ? 0.3 : 1); for (let j = 0; j < K; j++, n += 3) { Q[n] = nx * COS[j] + bx * SIN[j]; Q[n + 1] = ny * COS[j] + by * SIN[j]; Q[n + 2] = nz * COS[j] + bz * SIN[j]; P[n] = C3[o] + Q[n] * W; P[n + 1] = C3[o + 1] + Q[n + 1] * W; P[n + 2] = C3[o + 2] + Q[n + 2] * W; } } });
    A.position.needsUpdate = A.normal.needsUpdate = true; };
  let S2 = null; const show = (t, plain, scr) => { if (scr && scr.as !== 'boot') { S2 = S2 || _plCard(); S2.draw(scr); crt.material.map = S2.tex; } else { crt.material.map = S.tex; _plShow(S, t, plain, rest); } };   // (scr: what it shows while he plays a card, _plCard)
  lay(0);
  // tick: the game's own clock (seconds), so the signals run on without a jump; until it is first given (a sheet, a picture) they run on the pose's time
  // (wires: a clock of their own for the wires, faster while he plays a card; plain: no face, his dashes only: view3d/gameview.js actor)
  return { g, b, core: cy, tick(t, wires, plain, reach, scr) { own = true; if (reach) layTo(wires, reach); else lay(wires === undefined ? t : wires); show(t, opts.faces === false || walk || !!plain, scr); }, update(t, act) { walk = _isWalk(act); ph = _walkPh(act);
    // a hover, not a step: it rises and sinks slowly and LEANS into the move
    b.position.y = bob(t, 0, 0.07) + (walk ? Math.sin(ph) * 0.015 : 0);
    const lean = walk ? 0.11 : 0.0; b.rotation.x = lean; b.position.z = -Math.sin(lean) * cy;
    if (!own) lay(t); } };
}
f2(814, "THE PLAYER · a tall upright dark grey body in one piece, its framed monitor with two green dash eyes on the top two thirds, a disk slot under it, a vent on its right flank, floating on three wires with a square wave of its own running down each.", () => _playerHD(false));
f2(815, "THE PLAYER · angry: the same, with red eyes.", () => _playerHD(true));

// ── THE EGG, WITH A CLEAR GLASS BODY · Nos. 821–826 ────────────────────────────────────
// The shell egg (No. 802) liked, its body asked back as clear glass with the crystal showing inside. Same legs (three jointed pins with glowing feet), collar and lit lip; only the body changes.
// kind: 'clear' (a smooth glass egg), 'facet' (a faceted glass egg with lit edges), 'ribbed' (glass between black ribs and rings), 'half' (a near-black lower shell, glass above),
// 'fluid' (glass, the lower third full of glowing liquid, a cluster of three crystals), 'capsule' (a taller glass capsule with black caps).
const _pGlass2 = new T.MeshStandardMaterial({ color: 0xb4d8ff, transparent: true, opacity: 0.4, metalness: 0, roughness: 0.02, depthWrite: false }); _pGlass2.envMapIntensity = 1.8;
const _pGlassF = new T.MeshStandardMaterial({ color: 0xb4d8ff, transparent: true, opacity: 0.42, metalness: 0, roughness: 0.04, depthWrite: false, flatShading: true }); _pGlassF.envMapIntensity = 1.6;
function _eggG(kind, legStyle) {
  const g = G(), b = G(); g.add(b);
  const hipY = 0.5, hipR = 0.24, footR = 0.42, l1 = 0.34, l2 = 0.36, base = hipY + 0.06, bubbles = [];
  const collar = cyl(hipR + 0.05, hipR + 0.09, 0.12, _pPanel, 10); collar.position.y = hipY; b.add(collar); const lip = torus(hipR + 0.07, 0.018, M.glow, 14); lip.rotation.x = PI / 2; lip.position.y = hipY + 0.07; b.add(lip);
  const eggProf = (n, k) => { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * PI; p.push(new T.Vector2(Math.sin(a) * (0.3 + 0.06 * Math.sin(a)) * k, 0.5 - Math.cos(a) * 0.5)); } return p; };
  const egg = (prof, seg, mat, sy) => { const m = new T.Mesh(new T.LatheGeometry(prof, seg), mat); m.scale.set(1, sy || 1.2, 1); m.position.y = base; return m; };
  let crystals = [];
  const addCrystal = (r, h, tip, x, y, z, tilt) => { const c = crystalCore(r, h, tip, 0.12); c.position.set(x, y, z); if (tilt) c.rotation.z = tilt; b.add(c); crystals.push(c); return c; };
  const bubs = (n, top) => { for (let i = 0; i < n; i++) { const s = sphere(0.02 + (i % 2) * 0.01, M.glow, 6); b.add(s); bubbles.push({ s, top }); } };
  if (kind === 'clear') {
    b.add(egg(eggProf(14, 1), 20, _pGlass2)); const ring = torus(0.318, 0.012, M.glow, 18); ring.rotation.x = PI / 2; ring.position.y = base + 0.62; b.add(ring);   // a thin lit hoop round the middle, seen through the glass
    addCrystal(0.1, 0.22, 0.14, 0, base + 0.6, 0); bubs(5, 1.0);
    const cap = cyl(0.07, 0.11, 0.05, _pPanel, 8); cap.position.y = base + 1.22; b.add(cap);
  } else if (kind === 'facet') {
    b.add(egg(eggProf(10, 1), 9, _pGlassF)); const eg = new T.LineSegments(new T.EdgesGeometry(new T.LatheGeometry(eggProf(10, 1), 9)), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); eg.scale.set(1, 1.2, 1); eg.position.y = base; b.add(eg);
    addCrystal(0.1, 0.24, 0.15, 0, base + 0.6, 0); bubs(4, 1.0);
    const hat = cyl(0.09, 0.13, 0.05, _pPanel, 8); hat.position.y = base + 1.22; b.add(hat);
  } else if (kind === 'ribbed') {
    b.add(egg(eggProf(14, 1), 20, _pGlass2));
    for (const t of [0.2, 0.42, 0.66, 0.86]) { const a = t * PI, r = Math.sin(a) * (0.3 + 0.06 * Math.sin(a)) + 0.012, y = base + (0.5 - Math.cos(a) * 0.5) * 1.2; const ring = torus(r, 0.016, _pPanel, 20); ring.rotation.x = PI / 2; ring.position.y = y; b.add(ring); }
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; const rib = G(); rib.rotation.y = a; b.add(rib); for (let s = 0; s < 10; s++) { const t0 = s / 10, t1 = (s + 1) / 10, p = t => { const q = t * PI; return [Math.sin(q) * (0.3 + 0.06 * Math.sin(q)) + 0.012, base + (0.5 - Math.cos(q) * 0.5) * 1.2]; }; const [x0, y0] = p(t0), [x1, y1] = p(t1); const seg = cbox(0.022, Math.hypot(x1 - x0, y1 - y0) + 0.006, 0.022, 0.005, _pPanel); seg.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); seg.rotation.z = Math.atan2(x1 - x0, y1 - y0) * -1 + PI; rib.add(seg); } }
    addCrystal(0.1, 0.24, 0.15, 0, base + 0.6, 0); bubs(4, 1.0);
    const hat = cyl(0.08, 0.12, 0.06, _pPanel, 8); hat.position.y = base + 1.23; b.add(hat);
  } else if (kind === 'half') {
    const full = eggProf(14, 1), lower = full.slice(0, 8), upper = full.slice(7);
    b.add(egg(lower, 20, _pBlack)); b.add(egg(upper, 20, _pGlass2));
    const seamA = Math.PI * 7 / 14, sr = Math.sin(seamA) * (0.3 + 0.06 * Math.sin(seamA)) + 0.012; const seam = torus(sr, 0.02, M.glow, 20); seam.rotation.x = PI / 2; seam.position.y = base + (0.5 - Math.cos(seamA) * 0.5) * 1.2; b.add(seam);
    addCrystal(0.1, 0.22, 0.14, 0, base + 0.74, 0); bubs(4, 1.05);
    const hat = cyl(0.07, 0.11, 0.05, _pPanel, 8); hat.position.y = base + 1.22; b.add(hat);
  } else if (kind === 'fluid') {
    b.add(egg(eggProf(14, 1), 20, _pGlass2));
    const full = eggProf(14, 0.93), liquid = full.slice(0, 6); liquid.push(new T.Vector2(0, liquid[liquid.length - 1].y)); const fl = new T.Mesh(new T.LatheGeometry(liquid, 18), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, toneMapped: false })); fl.material.color.copy(M.glow.color); fl.scale.set(1, 1.2, 1); fl.position.y = base; b.add(fl);
    addCrystal(0.085, 0.2, 0.12, 0, base + 0.62, 0); addCrystal(0.055, 0.14, 0.09, 0.14, base + 0.5, 0.04, -0.35); addCrystal(0.05, 0.12, 0.08, -0.13, base + 0.52, -0.05, 0.4); bubs(6, 1.0);
    const hat = cyl(0.07, 0.11, 0.05, _pPanel, 8); hat.position.y = base + 1.22; b.add(hat);
  } else {   // capsule
    const prof = []; const R = 0.27; for (let i = 0; i <= 5; i++) { const a = i / 5 * PI / 2; prof.push(new T.Vector2(Math.sin(a) * R, -Math.cos(a) * R)); } prof.push(new T.Vector2(R, 0.55)); for (let i = 0; i <= 5; i++) { const a = i / 5 * PI / 2; prof.push(new T.Vector2(Math.cos(a) * R, 0.55 + Math.sin(a) * R)); }
    const cap = new T.Mesh(new T.LatheGeometry(prof, 20), _pGlass2); cap.position.y = base + R; b.add(cap);
    const top = cyl(0.12, 0.2, 0.1, _pBlack, 10); top.position.y = base + R + 0.55 + R + 0.02; b.add(top); const bot = cyl(0.2, 0.15, 0.08, _pBlack, 10); bot.position.y = base + 0.02; b.add(bot);
    const band = torus(R + 0.012, 0.016, M.glow, 20); band.rotation.x = PI / 2; band.position.y = base + R + 0.27; b.add(band);
    addCrystal(0.1, 0.26, 0.15, 0, base + R + 0.3, 0); bubs(5, 1.1);
    const fin = cyl(0.01, 0.05, 0.14, _pPanel, 6); fin.position.y = base + 1.38; b.add(fin);
  }
  // glass reads as glass by what shines on it: two bright streaks down its front, and a pale rim round its edge
  { const hi = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false }), top = kind === 'capsule' ? base + 0.55 : base + 0.62, h = kind === 'capsule' ? 0.55 : 0.5;
    const s1 = new T.Mesh(new T.SphereGeometry(1, 10, 8), hi); s1.scale.set(0.018, h * 0.5, 0.008); s1.position.set(-0.2, top, 0.22); s1.rotation.set(0, 0.7, 0.12); b.add(s1);
    const s2 = new T.Mesh(new T.SphereGeometry(1, 8, 6), hi); s2.scale.set(0.014, h * 0.12, 0.007); s2.position.set(-0.25, top - h * 0.62, 0.12); s2.rotation.set(0, 0.9, 0.2); b.add(s2); }
  // the legs: the shell egg's three jointed pins (legStyle undefined), or one of the dark metal sets (_metalLegs)
  let place;
  if (legStyle) place = _metalLegs(b, legStyle, hipY, hipR);
  else {
  const legs = [];
  for (let i = 0; i < 3; i++) { const ang = i * TAU / 3 + PI / 6, out = new T.Vector3(Math.sin(ang), 0.55, Math.cos(ang)).normalize(), hip = new T.Vector3(Math.sin(ang) * hipR, hipY - 0.02, Math.cos(ang) * hipR);
    const upper = _limb(b, 0.034, _pPeg), lower = _limb(b, 0.026, _pPeg), knee = sphere(0.045, _pPanel, 8), foot = sphere(0.04, M.glow, 8), nub = sphere(0.06, _pPanel, 8); nub.position.copy(hip); b.add(nub, knee, foot); legs.push({ out, hip, upper, lower, knee, foot, rest: new T.Vector3(Math.sin(ang) * footR, 0.03, Math.cos(ang) * footR), ph: i * 2 / 3 * PI }); }
  place = (walk, ph) => { for (const L of legs) { const lp = walk ? ph + L.ph : 0, f = L.rest.clone(); f.z += (walk ? Math.sin(lp) * 0.2 : 0); f.y += walk ? Math.max(0, Math.cos(lp)) * 0.16 : 0; const k = _ik(L.hip, f, l1, l2, L.out); L.upper.set(L.hip, k); L.lower.set(k, f); L.knee.position.copy(k); L.foot.position.copy(f); } };
  place(false, 0);
  }
  return { g, core: hipY + 0.6, update(t, act) { const walk = _isWalk(act), ph = _walkPh(act);
    b.position.y = walk ? Math.abs(Math.sin(ph * 2)) * 0.035 : bob(t, 0, 0.025); place(walk, ph);
    crystals.forEach((c, i) => { c.rotation.y = (walk ? ph * 0.5 : t * 1.6) + i * 1.7; });
    bubbles.forEach((o, i) => { const u = ((t * 0.35 + i / bubbles.length) % 1); o.s.position.set(Math.sin(i * 2.3 + u * 6) * 0.1, base + 0.15 + u * (o.top - 0.2) * 0.6, Math.cos(i * 1.7) * 0.1); o.s.scale.setScalar(Math.sin(u * PI) + 0.1); });
  } };
}
f2(821, "THE EGG · clear glass: the shell egg's legs and collar, a smooth clear glass egg, the crystal turning inside it with bubbles rising.", () => _eggG('clear'));
f2(822, "THE EGG · faceted glass: a clear egg cut into facets with lit edges, the crystal inside.", () => _eggG('facet'));
f2(823, "THE EGG · ribbed glass: clear glass held in black ribs and rings, the crystal inside.", () => _eggG('ribbed'));
f2(824, "THE EGG · half shell: the lower half the near-black shell, the top clear glass with the crystal in it, a lit seam between.", () => _eggG('half'));
f2(825, "THE EGG · fluid: clear glass, its lower third full of glowing liquid, a cluster of three crystals standing in it.", () => _eggG('fluid'));
f2(826, "THE EGG · capsule: a taller clear glass capsule with black caps and a lit band, the crystal inside.", () => _eggG('capsule'));

// ── DARK METAL LEGS · for the glass egg (Nos. 831–836: clear glass body, six leg sets) ───────────
// The egg's legs redone in dark metal: faceted, tapered, jointed, with only a pinprick of lit trim at the joints. _metalLegs(b, style, hipY, hipR) builds one set into group b and returns place(walk, ph),
// which poses it for a standing frame or a point in the walk cycle. style: 'insect' (armoured thigh and shin, a faceted knee, a pad foot), 'strut' (piston thighs, shin rods, cuffs, disc feet),
// 'spider' (four thin plated legs ending in spikes), 'piston' (short heavy hydraulic legs with wide armoured feet), 'scythe' (bladed legs that curve out and down to a point),
// 'crab' (six short plated legs, walking in two sets of three).
const _pMetal = new T.MeshStandardMaterial({ color: 0x3a4152, metalness: 0.85, roughness: 0.36, flatShading: true }); _pMetal.envMapIntensity = 1.4;
const _pMetalD = new T.MeshStandardMaterial({ color: 0x232836, metalness: 0.85, roughness: 0.4, flatShading: true }); _pMetalD.envMapIntensity = 1.1;
const _pMetalL = new T.MeshStandardMaterial({ color: 0x5a6378, metalness: 0.9, roughness: 0.3, flatShading: true }); _pMetalL.envMapIntensity = 1.5;
// A tapered bar between two points: r0 at a, r1 at b (called each frame from place).
function _taper(parent, r0, r1, mat, seg) { const m = new T.Mesh(new T.CylinderGeometry(r1, r0, 1, seg || 6), mat || _pMetal); parent.add(m); const up = new T.Vector3(0, 1, 0), d = new T.Vector3();
  return { m, set(a, b) { d.copy(b).sub(a); const L = d.length() || 1e-4; m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up, d.divideScalar(L)); m.scale.set(1, L, 1); } }; }
function _metalLegs(b, style, hipY, hipR) {
  const cfg = { insect: { n: 3, l1: 0.34, l2: 0.4, footR: 0.46 }, strut: { n: 3, l1: 0.36, l2: 0.38, footR: 0.44 }, spider: { n: 4, l1: 0.3, l2: 0.42, footR: 0.55 }, piston: { n: 3, l1: 0.3, l2: 0.3, footR: 0.4 },
    scythe: { n: 3, l1: 0.38, l2: 0.38, footR: 0.5 }, crab: { n: 6, l1: 0.2, l2: 0.3, footR: 0.5 } }[style] || { n: 3, l1: 0.34, l2: 0.4, footR: 0.46 };
  const legs = [], pad = (r, h) => cyl(r, r * 1.15, h, _pMetalL, 10);
  for (let i = 0; i < cfg.n; i++) {
    const ang = cfg.n === 3 ? i * TAU / 3 + PI / 6 : cfg.n === 4 ? PI / 4 + i * PI / 2 : i * TAU / 6 + PI / 12, out = new T.Vector3(Math.sin(ang), 0.6, Math.cos(ang)).normalize();
    const hip = new T.Vector3(Math.sin(ang) * (hipR + 0.02), hipY - 0.03, Math.cos(ang) * (hipR + 0.02));
    const L = { ang, out, hip, rest: new T.Vector3(Math.sin(ang) * cfg.footR, 0.03, Math.cos(ang) * cfg.footR), ph: cfg.n === 6 ? (i % 2) * PI : cfg.n === 4 ? (i % 2) * PI : i * 2 / 3 * PI, parts: [] };
    // the hip: a faceted armoured block on the collar, on every set
    const hb = cbox(0.13, 0.11, 0.13, 0.03, _pMetalL); hb.position.copy(hip); hb.rotation.y = ang; b.add(hb);
    if (style === 'insect') {
      L.upper = _taper(b, 0.075, 0.055, _pMetal, 6); L.lower = _taper(b, 0.055, 0.022, _pMetalD, 6); L.knee = new T.Mesh(new T.OctahedronGeometry(0.075), _pMetalL); L.knee.scale.set(1, 0.8, 1); b.add(L.knee);
      L.foot = pad(0.06, 0.04); b.add(L.foot); L.ring = torus(0.052, 0.008, M.glow, 10); b.add(L.ring);
    } else if (style === 'strut') {
      L.upper = _taper(b, 0.05, 0.05, _pMetal, 8); L.rod = _taper(b, 0.026, 0.026, _pMetalL, 6); L.lower = _taper(b, 0.03, 0.02, _pMetalD, 6); L.knee = torus(0.045, 0.02, _pMetalL, 8); L.knee.visible = true; b.add(L.knee);
      L.foot = cyl(0.09, 0.1, 0.03, _pMetalL, 12); b.add(L.foot); L.ring = torus(0.09, 0.006, M.glow, 12); b.add(L.ring);
    } else if (style === 'spider') {
      L.upper = _taper(b, 0.05, 0.04, _pMetal, 5); L.lower = _taper(b, 0.04, 0.008, _pMetalD, 5); L.knee = new T.Mesh(new T.OctahedronGeometry(0.06), _pMetalL); b.add(L.knee);
      L.plate = cbox(0.05, 0.12, 0.04, 0.012, _pMetalL); b.add(L.plate); L.foot = new T.Mesh(new T.ConeGeometry(0.02, 0.07, 5), _pMetalD); L.foot.rotation.x = PI; b.add(L.foot);
    } else if (style === 'piston') {
      L.upper = _taper(b, 0.075, 0.07, _pMetal, 8); L.rod = _taper(b, 0.04, 0.04, _pMetalL, 6); L.lower = _taper(b, 0.06, 0.05, _pMetal, 8); L.knee = cyl(0.07, 0.07, 0.07, _pMetalL, 8); b.add(L.knee);
      L.foot = cyl(0.13, 0.15, 0.05, _pMetalL, 12); b.add(L.foot); L.ring = torus(0.12, 0.008, M.glow, 14); b.add(L.ring);
    } else if (style === 'scythe') {
      L.upper = _taper(b, 0.065, 0.04, _pMetal, 5); L.lower = _taper(b, 0.04, 0.006, _pMetalD, 5); L.knee = new T.Mesh(new T.OctahedronGeometry(0.05), _pMetalL); b.add(L.knee); L.foot = new T.Mesh(new T.SphereGeometry(0.01, 4, 3), _pMetalD); b.add(L.foot);
    } else {   // crab
      L.upper = _taper(b, 0.05, 0.04, _pMetal, 6); L.lower = _taper(b, 0.04, 0.016, _pMetalD, 6); L.knee = new T.Mesh(new T.OctahedronGeometry(0.058), _pMetalL); b.add(L.knee); L.plate = cbox(0.07, 0.04, 0.12, 0.012, _pMetalL); b.add(L.plate);
      L.foot = new T.Mesh(new T.ConeGeometry(0.018, 0.06, 5), _pMetalD); L.foot.rotation.x = PI; b.add(L.foot);
    }
    legs.push(L);
  }
  return (walk, ph) => { for (const L of legs) {
    const lp = walk ? ph + L.ph : 0, f = L.rest.clone(); f.z += walk ? Math.sin(lp) * 0.2 : 0; f.y += walk ? Math.max(0, Math.cos(lp)) * (style === 'piston' ? 0.12 : 0.17) : 0;
    // the bladed set bends the other way (the knee up and out, the point down); the rest bend like a bird's wrist
    const o = style === 'scythe' ? L.out.clone().multiplyScalar(1.6).add(V(0, 0.4, 0)).normalize() : L.out;
    const k = _ik(L.hip, f, cfg.l1, cfg.l2, o);
    L.upper.set(L.hip, k); if (L.rod) L.rod.set(L.hip, k.clone().lerp(L.hip, 0.4)); L.lower.set(k, f); L.knee.position.copy(k); if (L.plate) L.plate.position.copy(k).lerp(L.hip, 0.5); if (L.plate) L.plate.lookAt(k.clone().add(V(0, 1, 0)));
    L.foot.position.copy(f).add(V(0, style === 'spider' || style === 'crab' ? 0.03 : 0.02, 0)); if (L.ring) L.ring.position.copy(L.foot.position).add(V(0, 0.02, 0)), L.ring.rotation.x = PI / 2;
    if (style === 'strut' && L.knee) { L.knee.lookAt(L.hip); } } };
}
f2(831, "THE EGG · clear glass, legs one: insect, armoured thigh and shin with a faceted knee and a pad foot.", () => _eggG('clear', 'insect'));
f2(832, "THE EGG · clear glass, legs two: struts, piston thighs, shin rods, cuffs and disc feet.", () => _eggG('clear', 'strut'));
f2(833, "THE EGG · clear glass, legs three: spider, four thin plated legs ending in spikes.", () => _eggG('clear', 'spider'));
f2(834, "THE EGG · clear glass, legs four: pistons, short heavy hydraulic legs with wide armoured feet.", () => _eggG('clear', 'piston'));
f2(835, "THE EGG · clear glass, legs five: scythes, bladed legs curving out and down to a point.", () => _eggG('clear', 'scythe'));
f2(836, "THE EGG · clear glass, legs six: crab, six short plated legs walking in two sets of three.", () => _eggG('clear', 'crab'));
