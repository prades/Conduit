// THE EVOLVE ROOM IN 3D (view3d/evolveroom.js; docs/UI-STYLE.md "The evolve room"). The owner, 2026-12-20: "maybe whenever you click evolve, you're inserted into a room where your follower
// is there, and behind it you can choose, you can rotate a dial, a revolving 3D dial or wheel that's laid flat horizontally, and it starts on the neutral unevolved follower, and that's absent
// from the wheel, and as soon as you flip through the wheel, the character or the follower switches to the follower on the wheel and lists the stats and the different attacks somewhere on the
// screen and asks you if you want to accept"; of the three drafts (design/evolve-room/): "A, dark room plz". This is the room's picture: draft A's turntable (design/evolve-room/shoot.js, its
// DIR 'A') in draft B's dark room, drawn by a 3D core of its own (view3d/core.js) on a canvas of its own, made when the room opens and let go when it shuts. The rest of the room (its panel,
// the turning, ACCEPT) is the game's: js/evolveroom.js.
//   THE ROOM     dark hexes with lit seams (draft B's floor), a hex pedestal in front under a cone of light, the follower on it
//   THE WHEEL    behind it, flat on the floor: a deck with a place for each of the follower's forms and one empty place, where it starts; the place at the back, under the gold pointer, is the one
//                chosen, a beam of its colour on it, and the follower on the pedestal is that form (on the empty place, the follower as it is). A form you cannot take yet stands dim
//   THE BODIES   each form's own model, built as the game's view builds a follower's (view3d/gameview.js formBody: toon, the ink line, its still parts merged), one a frame so the room opens at
//                once and fills in; the pedestal's in its own copy, which breathes as the game's idle does
//   THE CLASS    the game's tabs (js/evolveroom.js) put another class's forms on the wheel (the owner, 2026-12-20: "You also need to be able to switch the different class types within this"; asked,
//                "Evolve into any class", "Top, by EVOLVE"): set() again with that class's places. A body made once is kept for the room's life (its key: the model, where, dim), so turning back to a
//                class shows its forms at once; the follower on the pedestal as it is, kept while it is the same
// In scope: T, the forms (FORMS, FORMS2, EL, setElementColour, M), the kit (lin, GRAD, toonify) and view3dCore. Every number here is the agent's (most of them the draft's), PROVISIONAL.
function view3dEvolveRoom(o) {
  const canvas = o.canvas, JOBS = o.JOBS, TAU = Math.PI * 2;
  const ROOM = {
    bg: '#05080e', tile: '#151c28', seam: '#17506b', fog: [12, 26],     // draft B's dark room: near-black, dark hexes, their seams lit blue
    ped: [0, 1.5], wheel: [0, -3.4], r: 3.05, ptr: Math.PI,            // draft A: the pedestal in front, the wheel behind, its places 3.05 from its middle, the chosen at the back
    big: 1.4, mini: 0.72, miniOn: 1.18,                                 // the follower's height on the pedestal; a form's on the wheel, the chosen one's larger by this
    cam: [0, 5.6, 9.2], aim: [0, 0.45, -1.7], fov: 36,                  // draft A's camera
    off: [0.148, 0.022], offTall: [0, 0.25], fovTall: 56,               // the picture moved left for the panel on the right (draft A: 175 px of 1180); standing up, moved up for a panel below
    start: '#d8e2ea', locked: '#2a313b', grey: '#2c333c',              // the empty place's colour; a locked place's plate; what a locked form is dimmed towards
    face: 0.5,                                                          // every form on the wheel faces the same way, towards you and a little to the side (the owner, 2026-12-20, of draft A, where each faced the wheel's middle: "All these creatures need to face slightly sideways they're mostly facing opposite directions right now")
    breathe: 0.93                                                       // seconds a breath of the pedestal's follower takes (the game's idle: 8 columns of 7 frames)
  };
  const C = view3dCore({ canvas, state: { ink: true, shadows: false, sharp: o.sharp || 1 }, map: null, dK: 0.008 }), scene = C.scene, grad = GRAD([0.62, 0.84, 1.0]);
  scene.background = lin(ROOM.bg); scene.fog = new T.Fog(lin(ROOM.bg), ROOM.fog[0], ROOM.fog[1]);
  const toon = (hex, x) => { const m = new T.MeshToonMaterial(Object.assign({ gradientMap: grad }, x || {})); m.color.copy(lin(hex)); return m; };
  const basic = (hex, x) => new T.MeshBasicMaterial(Object.assign({ color: lin(hex) }, x || {}));
  const hexPrism = (r, h, mat) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 6), mat); m.rotation.y = Math.PI / 6; return m; };
  // soft light made from numbers, not a canvas's gradient (an iPad's canvas dithers one: view3d/core.js, the Crystal's glow): a disc, and a beam's fall from its foot up
  const dataTex = (w, h, f) => { const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(255 * Math.max(0, Math.min(1, f(x, y)))); }
    const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
  const discTex = dataTex(64, 64, (x, y) => { const r = Math.hypot((x + 0.5) / 64 - 0.5, (y + 0.5) / 64 - 0.5) * 2; return r < 0.35 ? 1 - 0.55 * r / 0.35 : 0.45 * (1 - (r - 0.35) / 0.65); });
  const beamTex = dataTex(4, 128, (x, y) => { const v = y / 127; return v < 0.3 ? 0.9 - 0.55 * v / 0.3 : 0.35 * (1 - (v - 0.3) / 0.7); });   // (v 0 at the beam's foot: its brightest)
  const glow = (r, op) => { const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: discTex, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData.noInk = true; m.userData.op = op; return m; };
  const beam = (r, h, op) => { const m = new T.Mesh(new T.CylinderGeometry(r * 0.8, r, h, 32, 1, true), new T.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.position.y = h / 2; m.userData.noInk = true; m.userData.op = op; return m; };

  // ── THE ROOM: the floor of hexes and its lit seams, the light
  const room = new T.Group(); scene.add(room);
  { const r = 0.62, n = [], gx = r * 1.5, gz = r * Math.sqrt(3); for (let i = -16; i <= 16; i++) for (let j = -16; j <= 16; j++) { const x = i * gx, z = j * gz + (i & 1 ? gz / 2 : 0); if (x * x + (z + 2) * (z + 2) < 17 * 17) n.push([x, z]); }
    const im = new T.InstancedMesh(new T.CylinderGeometry(r * 0.955, r * 0.955, 0.12, 6), toon(ROOM.tile), n.length), d = new T.Object3D(), col = new T.Color();
    d.rotation.y = Math.PI / 6;   // (a point along x, as the rows are laid)
    n.forEach(([x, z], i) => { d.position.set(x, -0.06, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); col.copy(lin(ROOM.tile)).multiplyScalar(0.94 + ((i * 7919) % 13) / 13 * 0.1); im.setColorAt(i, col); });
    const floor = new T.Group(); floor.userData.noInk = true; floor.add(im);
    const seam = new T.Mesh(new T.PlaneGeometry(70, 70), basic(ROOM.seam)); seam.rotation.x = -Math.PI / 2; seam.position.y = -0.012; floor.add(seam); room.add(floor); }   // (the seams just under the tiles' tops, which are at 0: they show from any angle, not hidden by a tile's side)
  scene.add(new T.HemisphereLight(0x5c6f90, 0x0a0e16, 0.35));
  { const key = new T.DirectionalLight(0xffffff, 0.5); key.position.set(-4, 9, 6); scene.add(key); const rim = new T.DirectionalLight(0xcfe6ff, 0.45); rim.position.set(5, 5, -6); scene.add(rim); }
  const spot = new T.SpotLight(0xffffff, 2.2, 14, 0.42, 0.6, 1.2); spot.position.set(ROOM.ped[0] + 0.6, 7, ROOM.ped[1] + 3); spot.target.position.set(ROOM.ped[0], 0, ROOM.ped[1]); scene.add(spot); scene.add(spot.target);

  // ── THE PEDESTAL, under its cone of light
  const ped = new T.Group(); ped.position.set(ROOM.ped[0], 0, ROOM.ped[1]); room.add(ped);
  const pedBand = hexPrism(1.02, 0.05, basic(ROOM.start)), pedGlow = glow(1.9, 0.55);
  { const body = hexPrism(1.0, 0.3, toon('#262f3d')); body.position.y = 0.15; ped.add(body);
    pedBand.position.y = 0.27; ped.add(pedBand);
    const top = hexPrism(0.9, 0.04, toon('#1a2230')); top.position.y = 0.315; ped.add(top);
    pedGlow.position.y = 0.01; ped.add(pedGlow);
    const cone = beam(1.5, 6.5, 0.16); cone.material.color.copy(lin('#bfd8ff')); ped.add(cone); }
  const stand = new T.Group(); stand.position.y = 0.335; ped.add(stand);   // (the follower on it)

  // ── THE WHEEL: its deck, a place for each form and the empty one, the gold pointer at the back; the beam and its light on the chosen place, which stay where they are as the wheel turns
  const wheel = new T.Group(); wheel.position.set(ROOM.wheel[0], 0, ROOM.wheel[1]); room.add(wheel);
  { const deck = new T.Mesh(new T.RingGeometry(ROOM.r - 0.7, ROOM.r + 0.7, 120), toon('#232b37', { side: T.DoubleSide })); deck.rotation.x = -Math.PI / 2; deck.position.y = 0.05; wheel.add(deck);
    const skirt = new T.Mesh(new T.CylinderGeometry(ROOM.r + 0.7, ROOM.r + 0.7, 0.1, 120, 1, true), toon('#141922', { side: T.DoubleSide })); wheel.add(skirt);
    for (const rr of [ROOM.r - 0.66, ROOM.r + 0.64]) { const l = new T.Mesh(new T.RingGeometry(rr, rr + 0.04, 160), basic('#6fe6ff', { side: T.DoubleSide })); l.rotation.x = -Math.PI / 2; l.position.y = 0.062; l.userData.noInk = true; wheel.add(l); }
    const hub = new T.Mesh(new T.CircleGeometry(ROOM.r - 0.7, 80), toon('#18202c', { side: T.DoubleSide })); hub.rotation.x = -Math.PI / 2; hub.position.y = 0.02; wheel.add(hub); }
  const PTR = [ROOM.wheel[0] + Math.sin(ROOM.ptr) * ROOM.r, ROOM.wheel[1] + Math.cos(ROOM.ptr) * ROOM.r];
  const ptrBeam = beam(0.55, 3.2, 0.9), ptrGlow = glow(1.1, 0.8), ptrLight = new T.PointLight(0xffffff, 1.2, 5, 1.5);
  ptrBeam.position.set(PTR[0], 0.12 + 1.6, PTR[1]); ptrGlow.position.set(PTR[0], 0.15, PTR[1]); ptrLight.position.set(PTR[0], 1.4, PTR[1]); room.add(ptrBeam); room.add(ptrGlow); room.add(ptrLight);
  { const shp = new T.Shape(); shp.moveTo(-0.26, 0); shp.lineTo(0.26, 0); shp.lineTo(0, -0.3); shp.lineTo(-0.26, 0);
    const pm = new T.Mesh(new T.ShapeGeometry(shp), basic('#ffd84a', { side: T.DoubleSide })), rr = ROOM.r + 0.95; pm.rotation.x = -Math.PI / 2; pm.rotation.z = Math.PI; pm.position.set(ROOM.wheel[0] + Math.sin(ROOM.ptr) * rr, 0.08, ROOM.wheel[1] + Math.cos(ROOM.ptr) * rr); room.add(pm); }
  C.tagInk(room);

  // ── THE CAMERA: draft A's, its picture moved over for the panel
  const cam = new T.PerspectiveCamera(ROOM.fov, 1, 0.1, 60);
  function fitCam() { const s = C.size(), w = s.w, h = s.h, tall = h > w * 1.05, off = tall ? ROOM.offTall : ROOM.off; cam.fov = tall ? ROOM.fovTall : ROOM.fov; cam.aspect = w / h;
    cam.position.set(ROOM.cam[0], ROOM.cam[1], ROOM.cam[2]); cam.lookAt(ROOM.aim[0], ROOM.aim[1], ROOM.aim[2]); cam.setViewOffset(w, h, off[0] * w, off[1] * h, w, h); cam.updateProjectionMatrix(); }

  // ── THE BODIES: a form's (or the follower's as it is) model, as the game's view builds a follower's (view3d/gameview.js formBody), h tall (or wide) standing on its middle; dim: a form
  // you cannot take yet, its colours greyed
  const grey = lin(ROOM.grey);
  function dimMat(m) { if (!m) return m; if (m.isMeshToonMaterial) { m.color.lerp(grey, 0.85); m.emissive.setRGB(0, 0, 0); if (m.transparent) m.opacity *= 0.45; }
    else if (m.isMeshBasicMaterial) { m.color.lerp(grey, 0.85); if (m.transparent) m.opacity *= 0.35; } else if (m.isShaderMaterial && m.uniforms.uDim) m.uniforms.uDim.value = 1;   /* (the GOO PROXY's windows) */ return m; }
  const shownTo = (o, root) => { for (let p = o; p && p !== root; p = p.parent) if (!p.visible) return false; return true; };
  function makeBody(id, h, dim) {
    const job = JOBS[id], def = job ? (typeof job.form === 'number' ? FORMS2 : FORMS)[job.form] : null; if (!def) return null;
    EL = { color: job.color }; setElementColour(job.color); if (typeof job.form === 'number' && !job.brightCrystal) { M.crystal.color.multiplyScalar(0.5); M.crystal.emissive.multiplyScalar(0.8); }
    const B = def.build(), holder = new T.Group(), hidden = [], ground = x => { for (let p = x; p; p = p.parent) if (p.userData && p.userData.ground) return true; return false; };
    B.g.traverse(x => { if ((x.isSprite && (!job.keepSprites || dim)) || x.isLight || (M.rotWash && x.material === M.rotWash) || ground(x) || (x.isMesh && /^(Circle|Ring)/.test(x.geometry.type) && [].concat(x.material)[0].transparent)) { x.visible = false; hidden.push(x); } });
    B.g.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(m => m.clone()) : x.material.clone(); });
    holder.add(B.g); holder.userData.inkGroup = true; holder.userData.form = { B, hidden }; toonify(holder, grad, { sat: 1.1 });
    if (dim) holder.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(dimMat) : dimMat(x.material); });
    C.mergeRigid(holder); C.tagInk(holder);
    try { B.update(0, job.idleAct); } catch (e) {} for (const x of hidden) x.visible = false;
    holder.updateMatrixWorld(true); const box = new T.Box3(), tmp = new T.Box3();
    holder.traverse(x => { if (!x.isMesh || !shownTo(x, holder) || ground(x)) return; const m = [].concat(x.material)[0]; if (m && (m.blending === T.AdditiveBlending || (m.transparent && m.opacity < 0.6))) return;
      if (!x.geometry.boundingBox) x.geometry.computeBoundingBox(); tmp.copy(x.geometry.boundingBox).applyMatrix4(x.matrixWorld); box.union(tmp); });
    const wrap = new T.Group(); wrap.add(holder);
    if (!box.isEmpty()) { const sz = box.getSize(new T.Vector3()), k = h / Math.max(0.01, sz.y, Math.max(sz.x, sz.z) * 0.72); holder.scale.setScalar(k); holder.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k); }
    return { id, job, B, hidden, wrap };
  }

  // ── THE PLACES (set): [{ id: a form's model (null: the empty place), col: its colour, lit: it can be taken }], the follower as it is (start: its model); a body is made for each as frames allow
  let places = [], N = 1, slots = [], startId = null, startBody = null, big = new Map(), queue = [], made = 0, failed = [], shownBig = null, angle = 0, sel = 0, lastT = 0;
  const kept = new Map(), keyOf = (id, kind, dim) => id + '|' + kind + (dim ? '|dim' : '');   // (every body made, for the room's life: a class turned back to shows its forms at once)
  const step = () => TAU / N, wrapD = d => { d = ((d % N) + N) % N; return Math.min(d, N - d); };
  function clearPlaces() { for (const s of slots) { if (s.mini) s.g.remove(s.mini.wrap); wheel.remove(s.g); } slots = []; big.clear(); stand.clear(); shownBig = null; queue = []; }
  function set(spec) { clearPlaces(); places = (spec.places || []).map(p => ({ id: p.id || null, col: p.col || ROOM.start, lit: !!p.lit })); N = Math.max(1, places.length); failed = [];
    for (const p of places) p.lin = lin(p.col);   // (its colour as the frame wants it, made once)
    if ((spec.start || null) !== startId) { startId = spec.start || null; startBody = null; }
    places.forEach((p, k) => { const g = new T.Group(), a = -k * TAU / N; g.position.set(Math.sin(a) * ROOM.r, 0, Math.cos(a) * ROOM.r); wheel.add(g);
      const mat = p.id ? (p.lit ? basic(p.col) : toon(ROOM.locked)) : toon('#56606c'), plate = hexPrism(0.5, 0.08, mat); plate.position.y = 0.1; g.add(plate);
      if (!p.id) { const notch = hexPrism(0.18, 0.12, basic('#ffffff')); notch.position.y = 0.14; g.add(notch); }
      C.tagInk(g); slots.push({ g, plate, mat, mini: null, k }); });
    queue = []; if (startId && !startBody) queue.push({ kind: 'start' });
    places.forEach((p, k) => { if (p.id && p.lit) queue.push({ kind: 'mini', k }); }); places.forEach((p, k) => { if (p.id && !p.lit) queue.push({ kind: 'mini', k }); });
    places.forEach((p, k) => { if (p.id) queue.push({ kind: 'big', k }); });
    angle = spec.at || 0; sel = Math.round(angle); }
  function buildOne(q) { try {
      if (q.kind === 'start') { if (!startBody) { startBody = makeBody(startId, ROOM.big, false); made++; if (!startBody) failed.push(startId); } }
      else if (q.kind === 'mini') { const s = slots[q.k], p = places[q.k]; if (!s.mini) { const b = body(p.id, 'mini', !p.lit); if (b) { b.wrap.position.y = 0.14; s.g.add(b.wrap); s.mini = b; } else failed.push(p.id); } }
      else if (q.kind === 'big') { const p = places[q.k]; if (!big.has(q.k)) { const b = body(p.id, 'big', false); big.set(q.k, b); if (!b) failed.push(p.id); } }
      } catch (e) { failed.push(String((e && e.message) || e)); } }
  // a body from those kept, else made now (counted in made); null: no model
  function body(id, kind, dim) { const k = keyOf(id, kind, dim); if (kept.has(k)) return kept.get(k); const b = makeBody(id, kind === 'big' ? ROOM.big : ROOM.mini, dim); made++; kept.set(k, b); return b; }
  function bodyQuick(q) { const p = q.kind === 'start' ? null : places[q.k]; return q.kind !== 'start' && kept.has(keyOf(p.id, q.kind, q.kind === 'mini' && !p.lit)); }

  // ── A FRAME: the wheel turned to `at` (in places, a fraction while it turns), the chosen place's colour on the beam and the pedestal, the follower on the pedestal the chosen form (the
  // empty place: the follower as it is), one body more made if any is waiting, the picture drawn
  const tmpV = new T.Vector3(), colNow = new T.Color(), colWas = new T.Color();
  function frame(now, at) {
    if (C.resize()) fitCam(); if (!lastT) fitCam();
    angle = Number.isFinite(at) ? at : angle; const t0 = performance.now(); sel = ((Math.round(angle) % N) + N) % N;
    for (let i = queue.length - 1; i >= 0; i--) if (bodyQuick(queue[i])) buildOne(queue.splice(i, 1)[0]);   // (one kept from before: placed at once)
    if (queue.length) { const want = places[sel] && places[sel].id ? queue.findIndex(q => q.kind === 'big' && q.k === sel) : -1; buildOne(queue.splice(want >= 0 ? want : 0, 1)[0]); }   // (one made a frame: the chosen form's first, if it is waiting)
    wheel.rotation.y = ROOM.ptr + angle * step();
    for (const s of slots) { const d = wrapD(s.k - angle), on = Math.max(0, 1 - d); if (s.mini) { s.mini.wrap.rotation.y = ROOM.face - wheel.rotation.y; s.mini.wrap.scale.setScalar(1 + (ROOM.miniOn - 1) * on); }
      const p = places[s.k]; if (p.id && p.lit) s.mat.color.copy(p.lin).lerp(colWas.setRGB(1, 1, 1), 0.45 - 0.35 * on); }
    const p = places[sel] || { col: ROOM.start, lin: lin(ROOM.start) }, snap = Math.max(0, 1 - 2.2 * Math.abs(angle - Math.round(angle)));
    colNow.copy(p.lin); pedBand.material.color.copy(colNow); pedGlow.material.color.copy(colNow); ptrBeam.material.color.copy(colNow); ptrGlow.material.color.copy(colNow); ptrLight.color.copy(colNow);
    ptrBeam.material.opacity = ptrBeam.userData.op * snap * (p.id && !p.lit ? 0.35 : 1); ptrGlow.material.opacity = ptrGlow.userData.op * snap; ptrLight.intensity = 1.2 * snap;
    const want = p.id ? big.get(sel) || null : startBody; if (want !== shownBig) { stand.clear(); if (want) stand.add(want.wrap); shownBig = want; }
    if (shownBig) { const P = shownBig.job.period || TAU / 1.6, ph = ((now / 1000) / ROOM.breathe) % 1; try { shownBig.B.update(ph * P, shownBig.job.idleAct); } catch (e) {} for (const x of shownBig.hidden) x.visible = false;
      shownBig.wrap.rotation.y = 0.42 + 0.22 * Math.sin(now / 1700); }
    C.draw(cam, null, {}); lastT = now; stats.ms = performance.now() - t0; stats.draws = C.renderer.info.render.calls; }
  const stats = { ms: 0, draws: 0 };
  // where each place's tag goes on the screen (CSS px over the canvas): above its form, or its plate; front: it is not behind the camera
  function tags() { const s = C.size(), out = []; wheel.updateMatrixWorld(true);
    for (const sl of slots) { const up = sl.mini ? ROOM.mini * (1 + (ROOM.miniOn - 1) * Math.max(0, 1 - wrapD(sl.k - angle))) + 0.35 : 0.5; tmpV.set(0, up, 0); sl.g.localToWorld(tmpV); tmpV.project(cam);
      out.push({ k: sl.k, x: (tmpV.x + 1) / 2 * s.w, y: (1 - tmpV.y) / 2 * s.h, front: tmpV.z < 1, on: wrapD(sl.k - angle) < 0.5 }); }
    return out; }
  // where the pedestal and the follower on it stand on the screen (CSS px over the canvas), for the words that wrap round them (js/evolveroom.js): an ellipse round both, its middle
  // (x, y) and half sizes (rx, ry), and the foot of the pedestal (bot). From the pedestal's own size and the follower's height, not the body shown, so it holds still as the forms change
  const pedV = new T.Vector3();
  function pedAt() { const s = C.size(), P = (x, y, z) => { pedV.set(ROOM.ped[0] + x, y, ROOM.ped[1] + z).project(cam); return [(pedV.x + 1) / 2 * s.w, (1 - pedV.y) / 2 * s.h]; };
    if (!lastT) fitCam(); cam.updateMatrixWorld(true);
    const l = P(-1, 0.15, 0), r = P(1, 0.15, 0), top = P(0, 0.335 + ROOM.big * 1.02, 0), bot = P(0, 0, 0.9);
    return { x: (l[0] + r[0]) / 2, y: (top[1] + bot[1]) / 2, rx: Math.abs(r[0] - l[0]) / 2, ry: Math.abs(bot[1] - top[1]) / 2, bot: bot[1], w: s.w, h: s.h }; }
  // which place a tap at (x, y) (CSS px over the canvas) is on: the nearest form or plate within reach of it; -1 for none (the owner, 2026-12-20: "click on what ever follower")
  function pick(x, y) { const s = C.size(), lim = 0.075 * s.h + 18; let best = -1, bd = Infinity; wheel.updateMatrixWorld(true);
    for (const sl of slots) for (const up of [0.05, sl.mini ? ROOM.mini * 0.55 : 0.25]) { tmpV.set(0, up, 0); sl.g.localToWorld(tmpV); tmpV.project(cam); if (tmpV.z >= 1) continue;
      const d = Math.hypot((tmpV.x + 1) / 2 * s.w - x, (1 - tmpV.y) / 2 * s.h - y); if (d < bd) { bd = d; best = sl.k; } }
    return bd <= lim ? best : -1; }
  function info() { return { kept: kept.size, places: places.length, waiting: queue.length, made, failed: failed.slice(), sel, angle, mini: slots.filter(s => s.mini).length, big: big.size, start: !!startBody, shown: shownBig ? shownBig.id : null, ms: stats.ms, draws: stats.draws, gl2: C.gl2 }; }
  function close() { clearPlaces(); kept.clear(); startBody = null; try { C.renderer.renderLists.dispose(); C.renderer.forceContextLoss(); C.renderer.dispose(); } catch (e) {} }
  return { set, frame, tags, ped: pedAt, pick, info, close, canvas };
}
