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
  tick(0); return { holder, cores, setFull, tick, moving: [body, ...legs, ...arms, ...R] };
}
