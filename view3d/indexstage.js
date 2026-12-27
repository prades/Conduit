// THE INDEX'S LIVING CREATURE (view3d/indexstage.js; docs/UI-STYLE.md "The INFO index").
// The owner, 2026-12-24: "whenever I'm looking at the index of the creature I want the creature to be breathing, living and breathing in 3D space."
// This is that picture: the creature's own 3D model (built as the game's view builds a follower's, view3d/gameview.js formBody; the evolve
// room's pedestal, view3d/evolveroom.js, is the precedent) standing on a small hex pedestal in the INFO pop-out's stage, breathing: its
// model's own idle pose runs continuously (B.update over the job's period, as the game's idle does), and the whole body adds a subtle
// squash-and-stretch anchored at its base so even a stiff model reads alive. Tempo/amplitude lean by element (fire/electric quicker and
// livelier, ice/ground slower and heavier, water/blossom softer) — every number the agent's, PROVISIONAL.
// STRAIGHT ON THE GROUND (the owner, 2026-12-24, of the Rotshard turned to the side/diagonal in its index): the creature faces the
// camera straight on — no turned-to-the-side yaw, no turntable sway, no roll/tilt, no bob lifting it off the pedestal. Its own flat
// base (a pool, rubble, a skirt: the parts tagged userData.ground, hidden in the world where a baked sheet carries them) stands flat
// on the pedestal here, where no sheet does. The Rotshard's crystal leans by design in the game (design/evolutions/forms5.js
// _eatenDesign, tz -0.35); in the index alone its pivot is held upright after every idle update, so it stands straight in its pool.
// Drawn by a 3D core of its own (view3d/core.js) on a canvas of its own, made when the pop-out opens and let go when it shuts
// (js/unitinfo.js owns the lifecycle: one rAF loop, cancelled on close; a failure leaves the static picture standing).
// In scope: T, the forms (FORMS, FORMS2, EL, setElementColour, M), the kit (lin, GRAD, toonify) and view3dCore.
function view3dIndexStage(o) {
  const canvas = o.canvas, JOBS = o.JOBS, TAU = Math.PI * 2;
  const STAGE = {
    bg: '#0a1020', ped: '#26334a', pedTop: '#32435f',   // the pop-out stage's own dark (game.html .ui-art backdrop)
    tall: 1.72,                                          // the creature's height on the pedestal
    cam: [0, 1.62, 4.25], aim: [0, 0.86, 0], fov: 34,
    face: 0                                              // straight on to the camera, flat on the ground (the owner, 2026-12-24; not the evolve room's slight side turn)
  };
  // breathing by element: [seconds a breath, bob height, sway radians, squash] — provisional (bob/sway kept in the table, not applied: grounded, no tilt/roll)
  const BREATH = {
    fire: [1.5, 0.030, 0.020, 0.016], electric: [1.35, 0.026, 0.030, 0.014], flux: [1.9, 0.040, 0.034, 0.010],
    water: [2.4, 0.034, 0.038, 0.020], blossom: [2.6, 0.028, 0.040, 0.018], toxic: [2.8, 0.022, 0.026, 0.024],
    ice: [3.2, 0.014, 0.012, 0.007], ground: [3.4, 0.012, 0.010, 0.006], rock: [3.6, 0.010, 0.008, 0.005], metal: [3.2, 0.012, 0.010, 0.006], core: [2.2, 0.020, 0.016, 0.010]
  };
  const C = view3dCore({ canvas, state: { ink: true, shadows: false, sharp: o.sharp || 1 }, map: null, dK: 0.008 }), scene = C.scene, grad = GRAD([0.62, 0.84, 1.0]);
  scene.background = lin(STAGE.bg);
  const toon = (hex, x) => { const m = new T.MeshToonMaterial(Object.assign({ gradientMap: grad }, x || {})); m.color.copy(lin(hex)); return m; };
  const basic = (hex, x) => new T.MeshBasicMaterial(Object.assign({ color: lin(hex) }, x || {}));
  const hexPrism = (r, h, mat) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 6), mat); m.rotation.y = Math.PI / 6; return m; };
  // soft glow from numbers, not a canvas gradient (an iPad's canvas dithers one: view3d/evolveroom.js)
  const dataTex = (w, h, f) => { const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(255 * Math.max(0, Math.min(1, f(x, y)))); }
    const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
  const discTex = dataTex(64, 64, (x, y) => { const r = Math.hypot((x + 0.5) / 64 - 0.5, (y + 0.5) / 64 - 0.5) * 2; return r < 0.35 ? 1 - 0.55 * r / 0.35 : 0.45 * Math.max(0, 1 - (r - 0.35) / 0.65); });

  // ── THE STAGE: a hex pedestal, its element band and glow, the lights
  const room = new T.Group(); scene.add(room);
  const band = hexPrism(0.86, 0.045, basic('#8aa0c8')), glowM = new T.Mesh(new T.PlaneGeometry(3.4, 3.4),
    new T.MeshBasicMaterial({ map: discTex, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false }));
  glowM.rotation.x = -Math.PI / 2; glowM.position.y = 0.012; glowM.userData.noInk = true; room.add(glowM);
  const backM = new T.Mesh(new T.PlaneGeometry(3.6, 3.6), new T.MeshBasicMaterial({ map: discTex, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false }));
  backM.position.set(0, 1.0, -1.15); backM.userData.noInk = true; room.add(backM);
  { const body = hexPrism(0.84, 0.24, toon(STAGE.ped)); body.position.y = 0.12; room.add(body);
    band.position.y = 0.225; room.add(band);
    const top = hexPrism(0.76, 0.035, toon(STAGE.pedTop)); top.position.y = 0.255; room.add(top); }
  const stand = new T.Group(); stand.position.y = 0.275; room.add(stand);   // (the creature on it)
  scene.add(new T.HemisphereLight(0x7d92ba, 0x10182a, 0.65));
  { const key = new T.DirectionalLight(0xffffff, 0.85); key.position.set(-3, 6, 5); scene.add(key);
    const rim = new T.DirectionalLight(0xcfe6ff, 0.7); rim.position.set(4, 4, -5); scene.add(rim); }
  C.tagInk(room);

  const cam = new T.PerspectiveCamera(STAGE.fov, 1, 0.1, 40);
  function fitCam() { const s = C.size(); cam.aspect = s.w / s.h; cam.fov = cam.aspect < 1 ? 2 * Math.atan(Math.tan(STAGE.fov * Math.PI / 360) / cam.aspect * 1.1) * 180 / Math.PI : STAGE.fov;   // (taller than wide, the INFO's glass case since 2026-12-25: as wide a view as a square one, more of it above and below)
    cam.position.set(STAGE.cam[0], STAGE.cam[1], STAGE.cam[2]);
    cam.lookAt(STAGE.aim[0], STAGE.aim[1], STAGE.aim[2]); cam.updateProjectionMatrix(); }

  // ── THE BODY: the form's model, as the game's view builds a follower's (view3d/evolveroom.js makeBody), standing on its middle
  const shownTo = (o, root) => { for (let p = o; p && p !== root; p = p.parent) if (!p.visible) return false; return true; };
  function makeBody(id) {
    const job = JOBS[id], def = job ? (typeof job.form === 'number' ? FORMS2 : FORMS)[job.form] : null; if (!def) return null;
    EL = { color: job.color }; setElementColour(job.color); if (typeof job.form === 'number' && !job.brightCrystal) { M.crystal.color.multiplyScalar(0.5); M.crystal.emissive.multiplyScalar(0.8); }
    const B = def.build(), holder = new T.Group(), hidden = [];
    // its own flat base stands on the pedestal (userData.ground parts shown here, unlike the world/evolve room); only sprites, lights,
    // the pool's additive wash and transparent floor rings stay hidden
    B.g.traverse(x => { if ((x.isSprite && !job.keepSprites) || x.isLight || (M.rotWash && x.material === M.rotWash) || (x.isMesh && /^(Circle|Ring)/.test(x.geometry.type) && [].concat(x.material)[0].transparent)) { x.visible = false; hidden.push(x); } });
    // the Rotshard upright in its index (see the header): its leaning pivot, held straight after every idle update in frame()
    let upright = null; if (id === 'rotshard') B.g.traverse(x => { if (!upright && x.isGroup && x.rotation.z < -0.3 && x.rotation.x < -0.05) upright = x; });
    B.g.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(m => m.clone()) : x.material.clone(); });
    holder.add(B.g); holder.userData.inkGroup = true; holder.userData.form = { B, hidden }; toonify(holder, grad, { sat: 1.1 });
    C.mergeRigid(holder); C.tagInk(holder);
    try { B.update(0, job.idleAct); } catch (e) {} for (const x of hidden) x.visible = false;
    if (upright) upright.rotation.set(0, 0, 0);   // measured and stood upright, not diagonal
    holder.updateMatrixWorld(true); const box = new T.Box3(), tmp = new T.Box3();
    holder.traverse(x => { if (!x.isMesh || !shownTo(x, holder)) return; const m = [].concat(x.material)[0]; if (m && (m.blending === T.AdditiveBlending || (m.transparent && m.opacity < 0.6))) return;
      if (!x.geometry.boundingBox) x.geometry.computeBoundingBox(); tmp.copy(x.geometry.boundingBox).applyMatrix4(x.matrixWorld); box.union(tmp); });
    const wrap = new T.Group(); wrap.add(holder);
    if (!box.isEmpty()) { const sz = box.getSize(new T.Vector3()), k = STAGE.tall / Math.max(0.01, sz.y, Math.max(sz.x, sz.z) * 0.72);
      holder.scale.setScalar(k); holder.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k); }
    return { id, job, B, hidden, wrap, upright };
  }

  // ── set(id, colour, element): the creature on the pedestal (id: its model's, null clears); false: no model (the picture stands)
  let body = null, breath = BREATH.core, failed = null, frames = 0, phase = 0;
  function set(id, colour, element) {
    stand.clear(); body = null; failed = null; breath = BREATH[element] || BREATH.core;
    const col = lin(colour || '#8aa0c8'); scene.background = lin(STAGE.bg).lerp(col, 0.24); band.material.color.copy(col); glowM.material.color.copy(col); backM.material.color.copy(col);
    if (!id) return false;
    try { body = makeBody(id); } catch (e) { failed = String((e && e.message) || e); body = null; }
    if (!body) { failed = failed || 'no model'; return false; }
    stand.add(body.wrap); return true;
  }
  // ── A FRAME: the idle breath (its model's own pose, continuous), the body's base-anchored squash, the glow breathing with it.
  // Flat grounded and straight on throughout: no bob off the pedestal, no yaw sway, no roll/tilt (the owner, 2026-12-24).
  function frame(now) {
    if (C.resize() || !frames) fitCam();
    const t = now / 1000, ph = (t / breath[0]) % 1, s = Math.sin(ph * TAU); phase = ph;
    if (body) { const P = body.job.period || TAU / 1.6;
      try { body.B.update(ph * P, body.job.idleAct); if (body.B.tick) body.B.tick(t); } catch (e) {} for (const x of body.hidden) x.visible = false;
      if (body.upright) body.upright.rotation.set(0, 0, 0);   // the Rotshard straight, its idle lean held out (header)
      body.wrap.position.y = 0;
      body.wrap.rotation.set(0, STAGE.face, 0);
      const sq = 1 + breath[3] * s; body.wrap.scale.set(2 - sq > 0 ? 1 / Math.sqrt(sq) : 1, sq, 1 / Math.sqrt(sq)); }
    glowM.material.opacity = 0.5 + 0.16 * (0.5 + 0.5 * s); backM.material.opacity = 0.46 + 0.14 * (0.5 + 0.5 * s);
    C.draw(cam, null, {}); frames++;
  }
  function info() { return { shown: body ? body.id : null, failed, frames, phase: +phase.toFixed(3), draws: C.renderer.info.render.calls, gl2: C.gl2,
    face: STAGE.face, roll: body ? +body.wrap.rotation.z.toFixed(3) : null, lift: body ? +body.wrap.position.y.toFixed(3) : null, upright: !!(body && body.upright) }; }
  function close() { stand.clear(); body = null; try { C.renderer.renderLists.dispose(); C.renderer.forceContextLoss(); C.renderer.dispose(); } catch (e) {} }
  return { set, frame, info, close, canvas };
}
