// THE SMOKE ON THE FIELD, IN 3D (view3d/attacks_smoke.js; js/smokebomb.js, docs/CARD-REDESIGN.md §6.16). SMOKE BOMB's smoke lasts 3 turns, thinning out. The owner, 2026-12-29: "It doesn't need a dramatic battle
// aesthetic"; then, of the few small puffs that first stood round the field's edge, "Keep working on bomb aesthetic it should be a huge th[in] sheet maybe two". So: TWO HUGE THIN SHEETS of smoke over the whole
// field, one at the ankles and one above it, each drifting its own way, slowly. The first turn both are whole; the second they are thinner and torn; the last, one ragged sheet; then none. No flash and no wave.
// They open round whoever stands in them, so a creature is never hidden. Provisional. Drawing only. K: the attacks' kit (view3d/attacks.js).
// ITS COST: two flat see-through sheets, one picture read twice for each point of them, no lights, off the ink line's pass; on LOW graphics one sheet.
function view3dSmokeBomb(K) {
  const { T, GM, env, clamp, low, floorY, hooks, stats } = K; if (!env || !env.scene || !hooks) throw new Error('the smoke needs the scene and the kit\'s hooks');
  const HALF = 8, CELLS = 32, WHO = 10;
  // each sheet: how high, how big its folds are, which way it drifts (a frame), how strong and how torn it is in each turn (cut: the share of it that is holes), its two tones
  const SHEETS = [
    { y: 0.2, scale: 0.085, dx: 0.0009, dz: 0.00035, a: [0.74, 0.68, 0.6], cut: [0.12, 0.34, 0.52], lo: [0.47, 0.44, 0.6], hi: [0.8, 0.77, 0.91] },
    { y: 0.78, scale: 0.072, dx: -0.0006, dz: 0.0007, a: [0.5, 0.42, 0], cut: [0.42, 0.58, 0.8], lo: [0.66, 0.62, 0.8], hi: [0.94, 0.92, 0.99] }];
  // the smoke's own picture, made once: soft folds that meet at their edges, so it can drift for ever (four sizes of noise on a wheel)
  const PIC = (() => { const N = 256, d = new Uint8Array(N * N * 4), h = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, e = t => t * t * (3 - 2 * t);
    const n = (u, v, f, s) => { const x = u * f, y = v * f, i = Math.floor(x), j = Math.floor(y), a = e(x - i), b = e(y - j), g = (p, q) => h((p + f) % f, (q + f) % f, s); return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N, v = j / N, w = n(u, v, 4, 1), k = Math.max(0, Math.min(1, (0.44 * n(u, v, 4, 2) + 0.29 * n(u, v, 8, 3) + 0.17 * n(u, v, 16, 4) + 0.1 * n(u, v, 32, 5) - 0.24) / 0.52)), o = (j * N + i) * 4; d[o] = 255 * k; d[o + 1] = 255 * w; d[o + 2] = 255 * n(u, v, 8, 6); d[o + 3] = 255; }
    const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
  const VS = 'uniform vec3 uWho[' + WHO + ']; uniform float uT, uR, uScale; uniform vec2 uOff; varying vec2 vUv; varying float vEdge, vOpen; void main() { vec4 w = modelMatrix * vec4(position, 1.0); w.y += 0.07 * sin(w.x * 0.9 + uT * 0.021) + 0.05 * sin(w.z * 1.3 - uT * 0.017); vUv = w.xz * uScale + uOff; vEdge = length(position.xz) / uR; vOpen = 1.0; for (int i = 0; i < ' + WHO + '; i++) { vec3 q = uWho[i]; if (q.z > 0.0) vOpen = min(vOpen, smoothstep(0.35, 1.25, distance(w.xz, q.xy))); } gl_Position = projectionMatrix * viewMatrix * w; }';
  const FS = 'uniform sampler2D uPic; uniform float uA, uCut; uniform vec2 uOff; uniform vec3 uLo, uHi; varying vec2 vUv; varying float vEdge, vOpen; void main() { vec2 bend = texture2D(uPic, vUv * 0.6 - uOff * 1.7).gb - 0.5; float k = texture2D(uPic, vUv + bend * 0.2).r; float body = smoothstep(uCut, uCut + 0.17, k); float edge = 1.0 - smoothstep(0.72, 1.0, vEdge + bend.x * 0.3); float a = uA * body * edge * mix(0.12, 1.0, vOpen); if (a < 0.01) discard; gl_FragColor = vec4(mix(uLo, uHi, smoothstep(uCut + 0.12, uCut + 0.24, k) * 0.55 + smoothstep(0.58, 0.72, k) * 0.45) * a, a); }';
  const GEO = new T.PlaneGeometry(HALF * 2, HALF * 2, CELLS, CELLS).rotateX(-Math.PI / 2), who = Array.from({ length: WHO }, () => new T.Vector3());
  const MADE = SHEETS.map((S, i) => { const mat = new T.ShaderMaterial({ uniforms: { uPic: { value: PIC }, uWho: { value: who }, uT: { value: 0 }, uR: { value: 6 }, uScale: { value: S.scale }, uOff: { value: new T.Vector2() }, uA: { value: 0 }, uCut: { value: S.cut[0] }, uLo: { value: new T.Color(...S.lo) }, uHi: { value: new T.Color(...S.hi) } },
      vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending }); mat.blendSrc = T.OneFactor; mat.blendDst = T.OneMinusSrcAlphaFactor;
    const m = new T.Mesh(GEO, mat); m.frustumCulled = false; m.layers.set(2); m.renderOrder = -2 + i * 0.5;   // (the first of the see-through things: a palm or a robot the view has faded to show the field is drawn over it, not washed out by it)
    m.userData.noInk = true; m.userData.fx3d = true; m.castShadow = m.receiveShadow = false; m.visible = false; env.scene.add(m); return { m, u: mat.uniforms, a: 0, cut: S.cut[0] }; });
  let on = false, last = 0;
  function begin() {
    const V = GM.battleSmoke; stats.smokeSheets = 0; if (!V && !on) return; const t = GM.frame; if (V && !on) { last = t - 1; for (let i = 0; i < MADE.length; i++) MADE[i].cut = SHEETS[i].cut[Math.min(3, V.turn) - 1]; }
    const k = 1 - Math.pow(0.955, clamp(t - last, 0, 240)); last = t; on = !!V;   // (by the game's frames, so it takes as long on a slow iPad)
    if (V) for (let i = 0; i < WHO; i++) { const u = V.who[i], q = who[i]; if (!u) { q.z = 0; continue; } if (q.z > 0 && Math.hypot(q.x - u.x, q.y - u.y) < 3) { q.x += (u.x - q.x) * 0.5; q.y += (u.y - q.y) * 0.5; } else q.set(u.x, u.y, 1); }   // (it opens as they walk)
    for (let i = 0; i < MADE.length; i++) { const M = MADE[i], S = SHEETS[i], j = V ? Math.min(3, V.turn) - 1 : 2, due = V && !(i && low()) ? S.a[j] : 0;
      M.a += (due - M.a) * k; M.cut += (S.cut[j] - M.cut) * k; const show = M.a > 0.012; M.m.visible = show; if (!show) { if (!due) M.a = 0; continue; } on = true;
      if (V) { M.m.position.set(V.x, floorY(V.x, V.y) + S.y, V.y); M.u.uR.value = V.r; }
      M.u.uA.value = M.a; M.u.uCut.value = M.cut; M.u.uT.value = t; M.u.uOff.value.set((t * S.dx) % 1000, (t * S.dz) % 1000); stats.smokeSheets++; }
  }
  hooks.push({ begin, clear() { stats.smokeSheets = 0; for (const M of MADE) { M.a = 0; M.m.visible = false; } on = false; } });
}
