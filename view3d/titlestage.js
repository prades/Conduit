// THE TITLE SCREEN'S WORLD (view3d/titlestage.js; docs/STARTUP.md "The title screen"). The owner, 2026-12-28, of a picture of one creature from every element before a ring: "That does not look great to
// me"; then: "Maybe have it to where it goes to where it's like a blank tile area on it. It's white background white tiles and it zooms in on creatures or families of creatures like all all the flux
// creatures or all of the mollusks or a or two creatures that have no relevance just hanging out together, Vibin". This is that place: white hexagon tiles that run off into white, nothing else on
// them, and the followers' own models (built as the game's view builds a follower's: view3d/indexstage.js) standing about in little groups. The camera glides over the empty tiles, comes down on a
// group, drifts round it, closes in on one of them, and goes on to the next, a move every four bars of the title's song. They stand and breathe, their models' own idle, as in the game: not to the
// beat (the owner, 2026-12-28: "They shouldn't be bouncing to the music").
// WHO stands where is the game's to say (js/title.js, from its own lists of elements and species): set([{ name, who: [{ id, col }] }]). Drawn by a 3D core of its own (view3d/core.js) on a canvas of its
// own, made for the title and let go when the game begins. One body is made a frame, the next group's while this one is looked at; the group left behind is let go: two groups at most at a time.
// In scope: T, the forms (FORMS, FORMS2, EL, setElementColour, M), the kit (lin, GRAD, toonify) and view3dCore. Every number here is the agent's, PROVISIONAL.
function view3dTitleStage(o) {
  const canvas = o.canvas, JOBS = o.JOBS, TAU = Math.PI * 2;
  const W = {
    sky: '#ffffff', tile: '#ffffff', seam: '#d3dde4', fog: [11, 30],      // white on white; the seams the only lines, gone in the distance
    r: 0.95, reach: 34, tall: 1.5, gap: 1.9,                                // a tile's half width; how far the tiles are laid; a follower's height; how far apart they stand
    far: 26, fov: 30, fovTall: 44,                                          // from one group to the next
    // THE GROUND is each model's own (its y 0, as it was designed): who is part buried stands part under the tiles (the owner, 2026-12-28, FROST MAW's lower half circled: "Should be underground"), who
    // hangs in the air hangs there, no higher than `hang`; these alone are told: the player's wires near the floor, and three whose models do not say
    hang: 0.4, up: { player: 0.1, hovershell: 0.75, thunderhead: 0.95, jellyram: 0.15 },
    size: { electroskink: 1.75, hammerslug: 1.4, tidestrider: 1.2, staticorb: 0.85 },          // who comes out small measured by its longest part (a tail of lightning, a bolt)
    glow: { jellyram: 1, hovershell: 1 },                                   // whose light shows on white: laid on as colour, not added as light
    turn: [0.34, -0.3, 0.16, -0.42, 0.44, -0.14, 0.05]                      // each a little its own way
  };
  // WHERE THEY STAND, [x, z] in gaps: the nearest first (the camera closes in on one of the front ones)
  const SPOTS = { 1: [[0, 0]], 2: [[-0.62, 0.1], [0.62, -0.1]], 3: [[-0.98, 0.35], [0.98, 0.3], [0, -0.6]], 4: [[-0.62, 0.62], [0.66, 0.55], [-1.42, -0.45], [1.42, -0.5]],
    5: [[-0.6, 0.72], [0.66, 0.66], [-1.55, -0.2], [1.6, -0.25], [0.02, -0.72]], 6: [[-0.58, 0.8], [0.62, 0.74], [-1.6, 0.0], [1.64, -0.05], [-0.68, -0.86], [0.72, -0.9]], 7: [[-0.58, 0.9], [0.62, 0.84], [-1.6, 0.2], [1.64, 0.15], [0.02, -0.42], [-1.12, -1.05], [1.2, -1.1]] };
  const C = view3dCore({ canvas, state: { ink: true, shadows: false, sharp: o.sharp || 1 }, map: null, dK: 0.008, maskSky: true }), scene = C.scene, grad = GRAD([0.70, 0.88, 1.0]);
  scene.background = new T.Color(W.sky); scene.fog = new T.Fog(lin(W.sky), W.fog[0], W.fog[1]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => { k = clamp(k, 0, 1); return k * k * k * (k * (k * 6 - 15) + 10); }, mix = (a, b, k) => a + (b - a) * k;
  scene.add(new T.HemisphereLight(0xffffff, 0xdfe8ee, 0.72)); { const key = new T.DirectionalLight(0xffffff, 0.62); key.position.set(-4, 9, 6); scene.add(key); }

  // ── THE TILES: one sheet of hexagons that goes with the camera, a whole step at a time, so it never ends
  const floor = new T.Group(); floor.userData.noInk = floor.userData.inkMask = true;      /* (no ink line of its own, but it hides the lines of what is under it) */ scene.add(floor); const stepX = W.r * 3, stepZ = W.r * Math.sqrt(3);
  { const n = [], gx = W.r * 1.5; for (let i = -Math.ceil(W.reach / gx); i <= W.reach / gx; i++) for (let j = -Math.ceil(W.reach / stepZ); j <= W.reach / stepZ; j++) { const x = i * gx, z = j * stepZ + (i & 1 ? stepZ / 2 : 0); if (x * x + z * z < W.reach * W.reach) n.push([x, z]); }
    const im = new T.InstancedMesh(new T.CircleGeometry(W.r * 0.968, 6), new T.MeshBasicMaterial({ color: lin(W.tile) }), n.length), d = new T.Object3D(); im.frustumCulled = false; d.rotation.x = -Math.PI / 2;
    n.forEach(([x, z], i) => { d.position.set(x, 0, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); floor.add(im);
    const under = new T.Mesh(new T.PlaneGeometry(W.reach * 2.2, W.reach * 2.2), new T.MeshBasicMaterial({ color: lin(W.seam) })); under.rotation.x = -Math.PI / 2; under.position.y = -0.012; under.frustumCulled = false; floor.add(under); }
  // the soft shade under each of them, from numbers (an iPad's canvas dithers a gradient)
  const shadeTex = (() => { const N = 64, d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, r = Math.min(1, Math.hypot((x + 0.5) / N - 0.5, (y + 0.5) / N - 0.5) * 2), a = Math.pow(1 - r, 1.5); d[i] = 38; d[i + 1] = 66; d[i + 2] = 92; d[i + 3] = Math.round(255 * a); }
    const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; })();
  C.tagInk(floor);

  // ── A BODY: the form's own model, on its middle (as view3d/indexstage.js makeBody; its own flat base shown)
  const shownTo = (x, root) => { for (let p = x; p && p !== root; p = p.parent) if (!p.visible) return false; return true; };
  function makeBody(id) {
    const job = JOBS[id], def = job ? (typeof job.form === 'number' ? FORMS2 : FORMS)[job.form] : null; if (!def) return null;
    EL = { color: job.color }; setElementColour(job.color); if (typeof job.form === 'number' && !job.brightCrystal) { M.crystal.color.multiplyScalar(0.5); M.crystal.emissive.multiplyScalar(0.8); }
    const deep = new T.Color(job.color).multiplyScalar(0.86), own = m => { m = m.clone(); if (m.blending === T.AdditiveBlending) { m.blending = T.NormalBlending; if (m.color) m.color.lerp(deep, 0.7); } return m; };
    const B = def.build(), holder = new T.Group(), hidden = []; let base = false;
    B.g.traverse(x => { if (x.userData && x.userData.ground) base = true; if ((x.isSprite && !(job.keepSprites && x.material.blending !== T.AdditiveBlending)) || x.isLight || (M.rotWash && x.material === M.rotWash) || (x.isMesh && (([].concat(x.material)[0].blending === T.AdditiveBlending && !W.glow[id]) || (id === 'adobe' && x.geometry.type === 'PlaneGeometry' && [].concat(x.material)[0].transparent) || (/^(Circle|Ring)/.test(x.geometry.type) && [].concat(x.material)[0].transparent)))) { x.visible = false; hidden.push(x); } });   // (light added to white is nothing: left out)
    B.g.traverse(x => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(own) : own(x.material); });
    holder.add(B.g); holder.userData.inkGroup = true; holder.userData.form = { B, hidden }; toonify(holder, grad, { sat: 1.1 }); C.mergeRigid(holder); C.tagInk(holder);
    try { B.update(0, job.idleAct); } catch (e) {} for (const x of hidden) x.visible = false;
    holder.updateMatrixWorld(true); const box = new T.Box3(), tmp = new T.Box3();
    holder.traverse(x => { if (!x.isMesh || !shownTo(x, holder)) return; const m = [].concat(x.material)[0]; if (m && m.transparent && m.opacity < 0.6) return; if (!x.geometry.boundingBox) x.geometry.computeBoundingBox(); tmp.copy(x.geometry.boundingBox).applyMatrix4(x.matrixWorld); box.union(tmp); });
    const wrap = new T.Group(); wrap.add(holder); let wide = 1, high = W.tall;
    let up = 0; if (!box.isEmpty()) { const sz = box.getSize(new T.Vector3()), told = W.up[id], foot = told !== undefined ? box.min.y : 0, k = W.tall * (W.size[id] || 1) / Math.max(0.01, box.max.y - Math.max(foot, box.min.y), Math.max(sz.x, sz.z) * 0.8);
      wide = Math.max(sz.x, sz.z) * k; high = (box.max.y - foot) * k; up = told !== undefined ? told : Math.min(W.hang, Math.max(0, box.min.y) * k); holder.scale.setScalar(k); holder.position.set(-(box.min.x + box.max.x) / 2 * k, 0.012 - (told !== undefined || box.min.y > 0 ? box.min.y : 0) * k, -(box.min.z + box.max.z) / 2 * k); }
    return { id, job, B, hidden, wrap, base, wide, high, up, under: up === 0 && box.min.y < -0.05 };
  }

  // ── THE GROUPS: shots, one after another, each on its own spot of the endless tiles
  let shots = [], live = new Map(), queue = [], failed = [], made = 0, frames = 0, t0 = null;
  const dir = k => { const a = 0.9 * Math.sin(k * 2.4) ; return [Math.sin(a) * W.far, -Math.cos(a) * W.far]; };       // (each group a little to one side of the last)
  const place = k => { let x = 0, z = 0; for (let i = 0; i < k; i++) { const d = dir(i); x += d[0]; z += d[1]; } return [x, z]; };
  function drop(k) { const G = live.get(k); if (!G) return; scene.remove(G.g); G.g.traverse(x => { if (x.isMesh) { if (x.geometry && x.geometry !== shadeGeo) x.geometry.dispose(); for (const m of [].concat(x.material)) if (m && m.dispose && m !== shadeMat) m.dispose(); } }); live.delete(k); queue = queue.filter(q => q.k !== k); }
  const shadeGeo = new T.PlaneGeometry(1, 1), shadeMat = new T.MeshBasicMaterial({ map: shadeTex, transparent: true, opacity: 0.5, depthWrite: false });
  function want(k) { if (live.has(k) || !shots.length) return; const S = shots[k % shots.length], g = new T.Group(), p = place(k); g.position.set(p[0], 0, p[1]); scene.add(g); const G = { k, g, S, at: p, who: [] }; live.set(k, G);
    const sp = SPOTS[Math.min(7, S.who.length)]; S.who.slice(0, 7).forEach((w, i) => queue.push({ k, i, w, sp: sp[i], n: S.who.length })); }
  function buildOne() { const q = queue.shift(), G = live.get(q.k); if (!G) return; let b = null; try { b = makeBody(q.w.id); } catch (e) { failed.push(q.w.id + ': ' + String((e && e.message) || e)); } made++; if (!b) { failed.push(q.w.id); return; }
    const st = new T.Group(), up = b.up, sh = new T.Mesh(shadeGeo, shadeMat); st.position.set(q.sp[0] * W.gap, 0, q.sp[1] * W.gap); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.006; sh.scale.set(b.wide * (up ? 1.0 : 1.3), b.wide * (up ? 0.8 : 1.15), 1); sh.userData.noInk = true; sh.renderOrder = 1; C.tagInk(sh);
    st.add(sh); st.add(b.wrap); G.g.add(st); const face = q.n === 2 ? (q.i ? -0.5 : 0.5) : W.turn[(q.i + q.k) % W.turn.length] - q.sp[0] * 0.18; st.visible = false; G.who[q.i] = Object.assign(b, { st, face, off: (q.i * 0.37 + q.k * 0.13) % 1, i: q.i, shw: sh.scale.x, shd: sh.scale.y, sh }); }

  // ── THE CAMERA: over the empty tiles, down on a group, round it, close on one of them, on to the next. u: 0 to 1 through a group's time
  const cam = new T.PerspectiveCamera(W.fov, 1, 0.1, 80), P = new T.Vector3(), A = new T.Vector3(); let tall = false;
  function key(k, name) { const S = shots[k % shots.length], n = Math.min(7, S.who.length), p = place(k), s = k % 2 ? -1 : 1, one = SPOTS[n][S.near !== undefined ? S.near : (k >> 1) % Math.min(2, n)], wide = (n > 5 ? 1.34 : n > 3 ? 1.26 : n > 2 ? 1.04 : n > 1 ? 0.78 : 0.62) * (tall ? 1.3 : 1);
    const at = (x, y, z, ax, ay, az) => [p[0] + x, y, p[1] + z, p[0] + ax, ay, p[1] + az];
    if (name === 'high') return at(2.5 * s, 9.5, 17, 0, 0, 3);                                                   // over the tiles, before it
    if (name === 'wide') return at(1.2 * s * wide, 2.7 * wide, 8.6 * wide, 0, 0.92, 0);
    if (name === 'round') return at(-1.3 * s * wide, 1.9 * wide, 7.9 * wide, one[0] * W.gap * 0.25, 0.86, 0);
    return at(one[0] * W.gap - 1.3 * s, 1.5, one[1] * W.gap + (tall ? 6.6 : 6.0), one[0] * W.gap * 0.86, 0.70, one[1] * W.gap); }   // 'near': one of them
  const LEGS = [[0, 'high'], [0.22, 'wide'], [0.56, 'round'], [0.84, 'near']];   // (the last leg: up and over the empty tiles to where the next group will be)
  function aim(k, u) { let i = 0; while (i < LEGS.length - 1 && u >= LEGS[i + 1][0]) i++; const a = key(k, LEGS[i][1]), last = i === LEGS.length - 1, b = last ? key(k + 1, 'high') : key(k, LEGS[i + 1][1]), q = (u - LEGS[i][0]) / ((last ? 1 : LEGS[i + 1][0]) - LEGS[i][0]), e = i === 0 ? 1 - Math.pow(1 - clamp(q, 0, 1), 3) : last ? Math.pow(clamp(q, 0, 1), 2.2) : mix(q, ease(q), 0.75);
    P.set(mix(a[0], b[0], e), mix(a[1], b[1], e) + (last ? 2.2 * Math.sin(Math.PI * e) : 0), mix(a[2], b[2], e)); A.set(mix(a[3], b[3], e), mix(a[4], b[4], e), mix(a[5], b[5], e));
    cam.position.copy(P); cam.lookAt(A); }
  function fitCam() { const s = C.size(); tall = s.h > s.w * 1.05; cam.fov = tall ? W.fovTall : W.fov; cam.aspect = s.w / s.h; const y = tall ? -0.03 : -0.055; cam.setViewOffset(s.w, s.h, 0, y * s.h, s.w, s.h); cam.updateProjectionMatrix(); }   // (the picture a little down: the name stands at the top)

  // ── A FRAME: at: which group and how far through it (js/title.js counts them, from the song when it plays)
  function set(list) { for (const k of [...live.keys()]) drop(k); shots = list.filter(s => s && s.who && (s.who = s.who.filter(w => JOBS[w.id])).length); queue = []; want(0); return shots.length; }
  function frame(now, at) {
    if (!shots.length) return; if (C.resize() || !frames) fitCam(); const k = Math.floor(at), u = at - k; want(k); if (!queue.length) want(k + 1); for (const j of [...live.keys()]) if (j < k || j > k + 1) drop(j);
    if (queue.length) buildOne();
    EL = { color: '#ffffff' }; for (const G of live.values()) for (const b of G.who) { if (!b) continue; const Pd = b.job.period || TAU / 1.6, ph = (now / 1000 / 1.9 + b.off) % 1; const pop = G.k === k ? (u - 0.045 - 0.022 * b.i) / 0.06 : -1; b.st.visible = pop > 0; if (!b.st.visible) continue; 
      EL.color = b.job.color; try { b.B.update(ph * Pd, b.job.idleAct); if (b.B.tick) b.B.tick(now / 1000); } catch (e) {} for (const x of b.hidden) x.visible = false;
      const pq = pop >= 1 ? 1 : 1 - Math.pow(1 - pop, 3); b.wrap.scale.setScalar(Math.max(0.001, pq)); b.sh.scale.set(b.shw * Math.max(0.01, pq), b.shd * Math.max(0.01, pq), 1);      // (it grows out of its tile, once)
      b.wrap.position.y = b.up > 0.12 ? b.up + 0.03 * Math.sin(now / 1100 + b.off * 6) : b.up; b.wrap.rotation.y = b.face; }
    aim(k, u); floor.position.set(Math.round(cam.position.x / stepX) * stepX, 0, Math.round((cam.position.z - 8) / stepZ) * stepZ);
    C.draw(cam, null, {}); frames++; }
  function soft() { C.state.sharp = 1; C.resized(); }      // (a frame that takes too long: one dot of the picture for a dot of the page)
  function info() { return { who: [].concat(...[...live.values()].map(G => G.who.filter(Boolean).map(b => ({ id: b.id, y: b.wrap.position.y, size: b.wrap.scale.x, up: b.up, under: b.under })))), frames, made, failed: failed.slice(), waiting: queue.length, live: [...live.keys()], shots: shots.length, draws: C.renderer.info.render.calls, gl2: C.gl2 }; }
  function close() { for (const k of [...live.keys()]) drop(k); try { C.renderer.renderLists.dispose(); C.renderer.forceContextLoss(); C.renderer.dispose(); } catch (e) {} }
  return { set, frame, soft, info, close, canvas };
}
