// THE CIRCUIT'S ROBOT, THE CARRIER (view3d/robot.js; docs/FACILITY-CIRCUIT.md §2.1). The owner, 2026-12-04, of draft 1's four robots (design/robots/robots-draft1.png): "I like the carrier"; then
// "All Carriers, each in its style's colour". A squat six-sided drum on four short legs, pale laminate, a band and an eye bar in its style's colour, its three hex capsules (what its creatures pop out
// of) standing in a ring under a glass dome on its top, an antenna with a lit tip. Built as the draft built it (design/robots/robots-draft1.js carrier), with materials of its own here (the props' style
// kit is not in the view's scope). A tile is 1; its front is +z; it stands on y = 0.
//   view3dCarrier(T, accentHex) -> { holder, cores: [the three capsules' lit cores], setFull(n) (n of the three still holding a creature: the others' cores dark) }
function view3dCarrier(T, acc) {
  const lin = hex => new T.Color(hex).convertSRGBToLinear();
  const std = (hex, metal, rough) => { const m = new T.MeshStandardMaterial({ metalness: metal, roughness: rough }); m.color = lin(hex); return m; };
  const glow = (hex, k) => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(hex); if (k != null && k !== 1) m.color.multiplyScalar(k); return m; };
  const laminate = std('#dbeaee', 0.05, 0.45), graphite = std('#1c2027', 0.7, 0.45), rubber = std('#0c0e12', 0.1, 0.85), steel = std('#8a929e', 0.9, 0.35), band = std(acc, 0.3, 0.4);
  const glass = new T.MeshStandardMaterial({ color: lin('#cfe6ff'), transparent: true, opacity: 0.28, metalness: 0, roughness: 0.04, depthWrite: false });
  const glassTint = new T.MeshStandardMaterial({ color: lin('#8fe3f0'), transparent: true, opacity: 0.4, metalness: 0, roughness: 0.05, depthWrite: false });
  const lit = glow(acc, 1), dark = std('#2a3038', 0.4, 0.6);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const hexCyl = (r, h, m) => new T.Mesh(new T.CylinderGeometry(r, r, h, 6), m);
  const holder = new T.Group(), cores = [];
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3;   // its four short legs
    const leg = cbox(0.07, 0.3, 0.07, 0.012, graphite); leg.rotation.z = -Math.cos(a) * 0.35; leg.rotation.x = Math.sin(a) * 0.35; holder.add(at(leg, x, 0.15, z));
    holder.add(at(hexCyl(0.06, 0.04, rubber), x * 1.15, 0.02, z * 1.15)); }
  holder.add(at(hexCyl(0.36, 0.28, laminate), 0, 0.42, 0));        // the drum
  holder.add(at(hexCyl(0.37, 0.05, band), 0, 0.3, 0));             // its band, in its style's colour
  holder.add(at(hexCyl(0.33, 0.04, graphite), 0, 0.58, 0));         // its top
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 6, k = 1.35, c = new T.Group();   // the three capsules
    c.add(at(hexCyl(0.075 * k, 0.03 * k, graphite), 0, 0.115 * k, 0)); c.add(at(hexCyl(0.075 * k, 0.03 * k, graphite), 0, -0.115 * k, 0));
    const gl = hexCyl(0.068 * k, 0.2 * k, glassTint); gl.userData.noInk = true; c.add(gl);
    const core = new T.Mesh(new T.OctahedronGeometry(0.04 * k, 0), lit); core.scale.set(1, 1.5, 1); core.userData.noInk = true; c.add(core); cores.push(core);
    holder.add(at(c, Math.cos(a) * 0.17, 0.72, Math.sin(a) * 0.17)); }
  const dome = new T.Mesh(new T.SphereGeometry(0.3, 6, 6, 0, Math.PI * 2, 0, Math.PI / 2), glass); dome.userData.noInk = true; holder.add(at(dome, 0, 0.6, 0));
  const eye = cbox(0.26, 0.05, 0.02, 0.006, lit); eye.userData.noInk = true; holder.add(at(eye, 0, 0.44, 0.32));
  holder.add(at(new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.25, 6), steel), 0.18, 0.95, -0.12));   // its antenna
  const tip = new T.Mesh(new T.SphereGeometry(0.025, 8, 6), lit); tip.userData.noInk = true; holder.add(at(tip, 0.18, 1.08, -0.12));
  holder.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const setFull = n => { cores.forEach((c, i) => { c.material = i < n ? lit : dark; }); };
  return { holder, cores, setFull };
}


// TOASTY, THE FIRE CARRIER (the owner, 2026-12-23: "add Toasty to be our first redesign robot it'll be the fire carrier and he'll be like a little jumpy like little toaster character who's like feisty";
// then his reference, a sleek stainless smart toaster: "Here he is, he needs a Mr game n watch like led screen"; then "No toast").
// The first Carrier redesign: a sleek stainless smart toaster, long rounded metal body, empty top slots with the heating elements glowing, a side lever — and NO toast, ever. His face is
// the whole front: a big black LED screen in the Mr Game & Watch manner, segmented/pixel expressions (feisty grin, angry, happy, dizzy, blink) with little LED icons, timer digits and a
// browning row as decoration. No anime face; the LED screen is the character. Stubby spring legs, a cord tail with its plug, heat puffs and sparks. Front is +z, a tile is 1, stands on
// y = 0. `tick(frame)` is its jumpy idle (hop, squash, lever click, feisty shake, expression changes); `setFull(n)` as the Carrier's: the slot elements and dial lit while it holds a form.
// Same squad, stats and deck as the Fire Carrier always had (js/circuit.js carrier_fire): look and lines only.
function view3dToasty(T, acc) {
  const lin = hex => new T.Color(hex).convertSRGBToLinear();
  const std = (hex, metal, rough) => { const m = new T.MeshStandardMaterial({ metalness: metal, roughness: rough }); m.color = lin(hex); return m; };
  const glow = (hex, k) => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(hex); if (k != null && k !== 1) m.color.multiplyScalar(k); return m; };
  const steel = std('#dde5ec', 0.35, 0.32), steelDk = std('#aeb9c4', 0.4, 0.38), graphite = std('#1d2129', 0.65, 0.42),   // (low metalness: the toon view has no env map, high metal reads black)
    rubber = std('#12151a', 0.1, 0.85), screen = std('#07090d', 0.35, 0.22), band = std(acc, 0.3, 0.4), dark = std('#2a3038', 0.4, 0.6);
  const lit = glow(acc, 1.15), elemLit = glow('#ff6a1f', 1.6);
  const steamMat = new T.MeshStandardMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.3, roughness: 1, metalness: 0, depthWrite: false });
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const holder = new T.Group(), rig = new T.Group(), cores = [], sparks = [], steams = [];
  holder.add(rig);
  // its stubby spring legs and shoes (they squash with the hop: tick)
  const legs = [];
  for (const sx of [-0.16, 0.16]) for (const sz of [-0.2, 0.22]) { const leg = new T.Group(); leg.position.set(sx, 0, sz);
    for (let i = 0; i < 3; i++) { const ring = new T.Mesh(new T.TorusGeometry(0.04, 0.012, 6, 14), steelDk); ring.rotation.x = Math.PI / 2; leg.add(at(ring, 0, 0.045 + i * 0.04, 0)); }
    leg.add(at(cbox(0.15, 0.05, 0.2, 0.018, rubber), 0, 0.025, 0.02));
    leg.add(at(cbox(0.15, 0.035, 0.06, 0.012, band), 0, 0.04, 0.1));
    rig.add(leg); legs.push(leg); }
  const bodyG = new T.Group(); bodyG.position.y = 0.15; rig.add(bodyG);   // everything above the legs hops as one
  // the sleek stainless body: long front to back, rounded, a fire band low round it, a darker steel skirt
  bodyG.add(at(cbox(0.56, 0.5, 0.78, 0.11, steel), 0, 0.27, 0));
  bodyG.add(at(cbox(0.57, 0.08, 0.79, 0.03, band), 0, 0.07, 0));
  bodyG.add(at(cbox(0.5, 0.05, 0.7, 0.02, steelDk), 0, 0.53, 0));            // the top plate
  // the two empty slots along the top, heating elements glowing inside. NO TOAST (the owner, 2026-12-23).
  for (const s of [-1, 1]) { const x = s * 0.13;
    bodyG.add(at(cbox(0.16, 0.03, 0.56, 0.012, graphite), x, 0.555, -0.02));
    const elem = cbox(0.1, 0.012, 0.48, 0.005, elemLit); elem.userData.noInk = true; bodyG.add(at(elem, x, 0.565, -0.02)); cores.push(elem);
    for (let i = 0; i < 5; i++) bodyG.add(at(cbox(0.13, 0.014, 0.018, 0.004, graphite), x, 0.568, -0.22 + i * 0.1)); }   // element ribs across the glow
  // THE LED SCREEN FACE: a big black panel over the whole front, steel-rimmed. The expression is a pixel grid of LED dots (below).
  bodyG.add(at(cbox(0.5, 0.44, 0.035, 0.05, steelDk), 0, 0.29, 0.385));
  bodyG.add(at(cbox(0.45, 0.39, 0.03, 0.04, screen), 0, 0.29, 0.4));
  const LED_COLS = 15, LED_ROWS = 9, ledOn = glow('#ffb03a', 1.35), ledDim = glow('#3a2a18', 0.7), leds = [];
  for (let rI = 0; rI < LED_ROWS; rI++) for (let cI = 0; cI < LED_COLS; cI++) {
    const d = cbox(0.018, 0.018, 0.008, 0.003, ledDim); d.userData.noInk = true;
    d.position.set(-0.182 + cI * 0.026, 0.435 - rI * 0.033, 0.42); bodyG.add(d); leds.push(d); }
  // expressions as pixel rows (# = lit): feisty grin, angry, happy, dizzy. Blink is the feisty eyes shut a moment.
  const FACES = {
    feisty: ["...............", ".##.........##.", "..##.......##..", "...##.....##...", "...............", "..#..#..#..#...", "...##.##.##....", "....#...#......", "..............."],
    angry:  ["...............", ".###.......###.", "...##.....##...", "....#.....#....", "...............", ".....#####.....", "....#.....#....", "...#.......#...", "..............."],
    happy:  ["...............", "..##.......##..", ".#..#.....#..#.", "...............", "...............", "...#.......#...", "....#.....#....", ".....#####.....", "..............."],
    dizzy:  ["...............", ".#.#.......#.#.", "..#.........#..", ".#.#.......#.#.", "...............", ".....#.#.#.....", "......#.#......", "...............", "..............."],
    blink:  ["...............", "...............", ".###.......###.", "...............", "...............", "..#..#..#..#...", "...##.##.##....", "....#...#......", "..............."],
  };
  let faceName = "";
  const setFace = name => { if (name === faceName) return; faceName = name; const rows = FACES[name] || FACES.feisty;
    leds.forEach((d, i) => { const rI = (i / LED_COLS) | 0, cI = i % LED_COLS; d.material = rows[rI][cI] === "#" ? ledOn : ledDim; }); };
  setFace("feisty");
  // LED decoration round the face: timer digits top-left, little icons top-right, a browning row under the chin (the reference's touchscreen furniture)
  const deco = [];
  const decoDot = (x, y, hex) => { const d = cbox(0.014, 0.014, 0.008, 0.003, glow(hex, 1.1)); d.userData.noInk = true; d.position.set(x, y, 0.42); bodyG.add(d); deco.push(d); return d; };
  const DIGITS = { "2": ["###", "..#", "###", "#..", "###"], ":": ["...", ".#.", "...", ".#.", "..."], "5": ["###", "#..", "###", "..#", "###"] };
  "2:25".split("").forEach((ch, di) => { DIGITS[ch].forEach((row, rI) => row.split("").forEach((px, cI) => {
    if (px === "#") decoDot(-0.19 + di * 0.045 + cI * 0.013, 0.485 - rI * 0.013, "#ffe9c9"); })); });
  for (let i = 0; i < 3; i++) { const ring = new T.Mesh(new T.TorusGeometry(0.016, 0.005, 6, 16), glow(i === 1 ? "#ffb03a" : "#8a94a2", 1.1));
    ring.userData.noInk = true; ring.position.set(0.13 + i * 0.05, 0.47, 0.42); bodyG.add(ring); }
  ["#f6e3c2", "#eec27f", "#dd9a4a", "#b06a2e", "#6e3f16"].forEach((hex, i) => {   // the browning row, pale to dark
    const sq = cbox(0.03, 0.03, 0.008, 0.004, glow(hex, 0.95)); sq.userData.noInk = true; sq.position.set(-0.09 + i * 0.045, 0.105, 0.42); bodyG.add(sq); });
  const dialLight = new T.Mesh(new T.SphereGeometry(0.018, 10, 8), lit); dialLight.userData.noInk = true;
  bodyG.add(at(dialLight, 0.19, 0.105, 0.42)); cores.push(dialLight);
  // the side lever: a long black slot on its right flank near the front, a stem and a knob. It clicks down and springs back (tick)
  bodyG.add(at(cbox(0.03, 0.34, 0.09, 0.012, graphite), 0.285, 0.3, 0.24));
  const lever = new T.Group(); lever.position.set(0.29, 0.42, 0.24); bodyG.add(lever);
  const stem = new T.Mesh(new T.CylinderGeometry(0.013, 0.013, 0.09, 8), steelDk); stem.rotation.z = Math.PI / 2; lever.add(at(stem, 0.04, 0, 0));
  lever.add(at(cbox(0.06, 0.11, 0.07, 0.02, graphite), 0.1, 0, 0));
  lever.add(at(cbox(0.062, 0.03, 0.072, 0.01, band), 0.1, 0.035, 0));
  // its cord tail, trailing out the back to a plug
  const cordPts = [new T.Vector3(-0.18, 0.16, -0.39), new T.Vector3(-0.34, 0.08, -0.54), new T.Vector3(-0.24, 0.02, -0.7), new T.Vector3(-0.42, 0.02, -0.82)];
  rig.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cordPts), 20, 0.017, 7), rubber));
  const plug = cbox(0.07, 0.05, 0.1, 0.015, graphite); plug.position.set(-0.46, 0.035, -0.86); plug.rotation.y = 0.6; rig.add(plug);
  for (const s of [-1, 1]) { const prong = cbox(0.012, 0.012, 0.05, 0.003, steel); prong.position.set(-0.46 + s * 0.018, 0.045, -0.93); prong.rotation.y = 0.6; rig.add(prong); }
  // sparks off the elements and heat puffs (cheap, deterministic: tick). No crumbs: no toast.
  for (let i = 0; i < 8; i++) { const c = new T.Mesh(new T.TetrahedronGeometry(0.013), glow('#ffcf7a', 1.3)); c.userData.noInk = true; rig.add(c); sparks.push(c); }
  for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), steamMat.clone()); p.userData.noInk = true; bodyG.add(p); steams.push(p); }
  holder.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  steams.forEach(p => { p.castShadow = false; p.receiveShadow = false; });
  const setFull = n => { cores.forEach((c, i) => { c.material = n > 0 ? (i < 2 ? elemLit : lit) : dark; }); };
  // THE JUMPY IDLE: a hop every ~1.4 s (squash, leap, land squash), the lever clicking down before it and springing back at the top, a feisty shake now and then, and the LED face
  // cycling its expressions (feisty most of the time; angry, happy, dizzy and a blink between hops). All from the frame number.
  const tick = f => { const t = (f % 84) / 84, hop = t < 0.16 ? 0 : t < 0.46 ? Math.sin((t - 0.16) / 0.3 * Math.PI) : 0;
    const squash = t < 0.16 ? Math.sin(t / 0.16 * Math.PI) * 0.15 : t >= 0.46 && t < 0.62 ? Math.sin((t - 0.46) / 0.16 * Math.PI) * 0.12 : 0;
    rig.position.y = hop * 0.16; rig.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
    rig.rotation.z = Math.sin(f / 9) * 0.018 + (t > 0.66 && t < 0.82 ? Math.sin((t - 0.66) / 0.16 * Math.PI * 6) * 0.032 : 0);
    rig.rotation.x = -hop * 0.09;
    legs.forEach((leg, i) => { leg.scale.y = 1 - squash * 0.7 + hop * (i % 2 ? 0.22 : 0.05); leg.rotation.x = hop * (i < 2 ? 0.25 : -0.3); });
    lever.position.y = 0.42 - (t < 0.14 ? t / 0.14 * 0.2 : t < 0.3 ? 0.2 : 0);   // pressed down the slot, then it springs back
    const cyc = (f % 420) / 420;
    setFace((f % 173) < 5 ? "blink" : cyc < 0.55 ? "feisty" : cyc < 0.7 ? "angry" : cyc < 0.88 ? "happy" : "dizzy");
    sparks.forEach((c, i) => { const ct = ((f + i * 37) % 84) / 84, a = i * 2.4;
      c.position.set(Math.cos(a) * (0.16 + ct * 0.26), 0.78 + Math.sin(ct * Math.PI) * 0.2 - ct * 0.42, Math.sin(a) * (0.2 + ct * 0.24));
      c.rotation.set(f / 7 + i, f / 9 + i * 2, 0); c.visible = ct < 0.66; });
    steams.forEach((p, i) => { const st = ((f + i * 41) % 123) / 123;
      p.position.set((i - 1) * 0.13 + Math.sin((f + i * 30) / 16) * 0.03, 0.66 + st * 0.32, -0.05 + i * 0.08);
      const sc = 0.5 + st * 1.05; p.scale.set(sc, sc * 0.8, sc); p.material.opacity = 0.28 * (1 - st); }); };
  tick(0);
  return { holder, cores, setFull, tick };
}

// SUDS, THE WATER ROBOT (the owner, 2026-12-23: the water robot in the Purification Chamber, purifying the water so the wildlife survives; the Dec 22 roster's axolotl
// submersible). A facility-object character, no humanoid and no anime face: a rounded pressure hull like a little purification sub, a glass dome over a bubbling filter tank,
// feathery gill fronds that are filter pipes, two side purification tanks with gauges, paddle arms, a tail propeller that turns, porthole eyes and a small round mouth grille.
// Bubbles rise in the dome and from his vents; he bobs gently as if floating in his own clean water. Front is +z, a tile is 1, stands on y = 0.
// `tick(frame)` is the bob, propeller, gill sway and bubbles; `setFull(n)` lights his tank gauges while he holds a form.
function view3dSuds(T, acc) {
  const lin = hex => new T.Color(hex).convertSRGBToLinear();
  const std = (hex, metal, rough) => { const m = new T.MeshStandardMaterial({ metalness: metal, roughness: rough }); m.color = lin(hex); return m; };
  const glow = (hex, k) => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(hex); if (k != null && k !== 1) m.color.multiplyScalar(k); return m; };
  const hull = std('#bfe3ea', 0.18, 0.38), hullDk = std('#6fa8b8', 0.25, 0.42), graphite = std('#1d2a33', 0.55, 0.45),
    rubber = std('#10202a', 0.1, 0.85), band = std(acc, 0.25, 0.4), dark = std('#2a3a44', 0.4, 0.6), cream = std('#f2e7cf', 0.05, 0.55);
  const glass = new T.MeshStandardMaterial({ color: lin('#bfeaff'), transparent: true, opacity: 0.32, metalness: 0, roughness: 0.05, depthWrite: false });
  const waterMat = new T.MeshStandardMaterial({ color: lin('#2f8cff'), transparent: true, opacity: 0.55, metalness: 0, roughness: 0.15, depthWrite: false });
  const lit = glow(acc, 1.2), eyeLit = glow('#dff6ff', 1.25), bubbleMat = new T.MeshStandardMaterial({ color: lin('#e8fbff'), transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0, depthWrite: false });
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const holder = new T.Group(), rig = new T.Group(), cores = [], bubbles = [], gills = [], paddles = [];
  holder.add(rig);
  // stubby skid feet, so he can sit in the chamber when he is not bobbing
  for (const sx of [-0.2, 0.2]) { rig.add(at(cbox(0.09, 0.07, 0.52, 0.025, graphite), sx, 0.035, 0.02));
    for (const sz of [-0.16, 0.2]) rig.add(at(cbox(0.06, 0.12, 0.06, 0.015, hullDk), sx, 0.11, sz)); }
  const body = new T.Group(); body.position.y = 0.16; rig.add(body);
  // the pressure hull: a rounded capsule lying front to back, a water band round it, riveted seams
  const hullMesh = new T.Mesh(new T.SphereGeometry(0.34, 24, 18), hull); hullMesh.scale.set(0.92, 0.82, 1.28); body.add(at(hullMesh, 0, 0.3, -0.02));
  const bandMesh = new T.Mesh(new T.TorusGeometry(0.315, 0.035, 10, 28), band); bandMesh.scale.set(1, 0.9, 1); body.add(at(bandMesh, 0, 0.3, 0.08));
  const seam = new T.Mesh(new T.TorusGeometry(0.3, 0.014, 8, 28), hullDk); seam.scale.set(1, 0.9, 1); body.add(at(seam, 0, 0.3, -0.24));
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; body.add(at(new T.Mesh(new T.SphereGeometry(0.014, 8, 6), graphite), Math.cos(a) * 0.315, 0.3 + Math.sin(a) * 0.28, 0.08)); }
  // the glass dome over the filter tank: clean water inside, bubbles rising through it (tick)
  const tank = new T.Mesh(new T.CylinderGeometry(0.17, 0.19, 0.16, 20), hullDk); body.add(at(tank, 0, 0.56, -0.08));
  const tankWater = new T.Mesh(new T.CylinderGeometry(0.145, 0.16, 0.13, 20), waterMat); tankWater.userData.noInk = true; body.add(at(tankWater, 0, 0.58, -0.08));
  const dome = new T.Mesh(new T.SphereGeometry(0.19, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), glass); dome.userData.noInk = true; body.add(at(dome, 0, 0.63, -0.08));
  const domeRim = new T.Mesh(new T.TorusGeometry(0.19, 0.018, 8, 28), band); domeRim.rotation.x = Math.PI / 2; body.add(at(domeRim, 0, 0.63, -0.08));
  for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.SphereGeometry(0.012 + (i % 3) * 0.006, 10, 8), bubbleMat); b.userData.noInk = true; body.add(b); bubbles.push(b); }
  // side purification tanks with gauges: the gauges are his capsules, lit while he holds a form (setFull)
  for (const s of [-1, 1]) {
    const t = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.42, 18), cream); t.rotation.x = Math.PI / 2; body.add(at(t, s * 0.36, 0.28, -0.05));
    for (const zz of [-0.24, 0.14]) { const cap = new T.Mesh(new T.SphereGeometry(0.105, 18, 12), hullDk); cap.scale.set(1, 1, 0.45); body.add(at(cap, s * 0.36, 0.28, zz)); }
    const stripe = new T.Mesh(new T.TorusGeometry(0.107, 0.016, 8, 24), band); body.add(at(stripe, s * 0.36, 0.28, -0.05));
    const gauge = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.02, 18), graphite); gauge.rotation.x = Math.PI / 2; body.add(at(gauge, s * 0.36, 0.42, 0.12));
    const needle = cbox(0.008, 0.055, 0.01, 0.003, lit); needle.userData.noInk = true; needle.rotation.z = s * 0.7; body.add(at(needle, s * 0.36, 0.42, 0.135)); cores.push(needle);
    const pipe = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(s * 0.3, 0.42, -0.16), new T.Vector3(s * 0.22, 0.55, -0.14), new T.Vector3(s * 0.1, 0.6, -0.1)]), 12, 0.022, 8), hullDk); body.add(pipe);
  }
  // gill fronds: three feathery filter pipes a side, swaying (tick) — the axolotl read, as machinery
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const g = new T.Group(); g.position.set(s * 0.27, 0.44 - i * 0.07, 0.24 - i * 0.03); body.add(g); gills.push(g);
    const stem = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(s * 0.13, 0.05, -0.03), new T.Vector3(s * 0.22, 0.12, -0.08)]), 10, 0.018, 7), band); g.add(stem);
    for (let j = 0; j < 5; j++) { const u = 0.25 + j * 0.17, frond = cbox(0.012, 0.09 - j * 0.01, 0.03, 0.005, hullDk);
      frond.position.set(s * 0.22 * u, 0.12 * u + 0.035, -0.08 * u); frond.rotation.z = s * -0.5; g.add(frond); }
  }
  // porthole eyes and a round mouth grille: a calm facility face, no anime
  for (const s of [-1, 1]) {
    const rim = new T.Mesh(new T.TorusGeometry(0.055, 0.016, 8, 22), graphite); body.add(at(rim, s * 0.13, 0.4, 0.4));
    const eye = new T.Mesh(new T.CircleGeometry(0.048, 22), eyeLit); eye.userData.noInk = true; body.add(at(eye, s * 0.13, 0.4, 0.405)); cores.push(eye);
    const pupil = new T.Mesh(new T.CircleGeometry(0.018, 16), graphite); pupil.userData.noInk = true; body.add(at(pupil, s * 0.13, 0.4, 0.41));
  }
  const mouth = new T.Mesh(new T.TorusGeometry(0.055, 0.014, 8, 22), graphite); body.add(at(mouth, 0, 0.24, 0.425));
  for (let i = -1; i <= 1; i++) body.add(at(cbox(0.012, 0.085, 0.012, 0.004, hullDk), i * 0.028, 0.24, 0.43));
  // paddle arms
  for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * 0.34, 0.2, 0.18); body.add(p); paddles.push(p);
    const arm = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.18, 8), hullDk); arm.rotation.z = s * 1.1; p.add(at(arm, s * 0.07, -0.03, 0));
    const blade = cbox(0.035, 0.16, 0.11, 0.015, band); blade.rotation.z = s * 0.25; p.add(at(blade, s * 0.16, -0.1, 0)); }
  // tail propeller in a guard ring, turning (tick)
  const prop = new T.Group(); prop.position.set(0, 0.3, -0.52); body.add(prop);
  const guard = new T.Mesh(new T.TorusGeometry(0.17, 0.018, 8, 28), hullDk); body.add(at(guard, 0, 0.3, -0.52));
  for (let i = 0; i < 3; i++) { const bl = cbox(0.055, 0.15, 0.016, 0.02, band); bl.position.y = 0.085; const holderB = new T.Group(); holderB.rotation.z = i * Math.PI * 2 / 3; holderB.add(bl); prop.add(holderB); }
  prop.add(new T.Mesh(new T.SphereGeometry(0.04, 14, 10), graphite));
  const shaft = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.14, 10), graphite); shaft.rotation.x = Math.PI / 2; body.add(at(shaft, 0, 0.3, -0.45));
  holder.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  bubbles.forEach(b => { b.castShadow = false; b.receiveShadow = false; });
  const setFull = n => { cores.forEach((c, i) => { c.material = n > 0 ? (i < 2 ? lit : eyeLit) : dark; }); };
  const tick = f => {
    rig.position.y = Math.sin(f / 34) * 0.035 + 0.035;
    rig.rotation.z = Math.sin(f / 47) * 0.025; rig.rotation.x = Math.sin(f / 39) * 0.018;
    prop.rotation.z = f * 0.22;
    gills.forEach((g, i) => { g.rotation.z = Math.sin(f / 22 + i * 1.3) * 0.09; g.rotation.y = Math.sin(f / 29 + i) * 0.06; });
    paddles.forEach((p, i) => { p.rotation.x = Math.sin(f / 18 + i * Math.PI) * 0.35; });
    bubbles.forEach((b, i) => { const u = ((f + i * 23) % 90) / 90;
      b.position.set(Math.sin(i * 2.7) * 0.09, 0.52 + u * 0.24, -0.08 + Math.cos(i * 3.1) * 0.07);
      const sc = 0.6 + u * 0.8; b.scale.set(sc, sc, sc); b.material.opacity = 0.6 * (1 - u * 0.55); });
  };
  tick(0);
  return { holder, cores, setFull, tick };
}
