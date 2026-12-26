// Drafts of how AMBERLASH moves (the owner, 2026-12-26: "I don't like how amber slash, how he moves"): one loop of each, side by side. A design tool, not part of the game.
//   node design/evolutions/rock/walk/film.js <out dir>      (frames <way>-NNN.png; put together with ffmpeg)
const fs = require('fs'), path = require('path'), { chromium } = require('/opt/node22/lib/node_modules/playwright');
const out = process.argv[2], only = process.argv[3], R = path.join(__dirname, '..', '..', '..', '..');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message)); await p.setContent('<body></body>'); await p.addScriptTag({ path: path.join(R, 'vendor/three.min.js') });
  await p.addScriptTag({ content: 'var T = THREE;\n' + fs.readFileSync(path.join(__dirname, '..', 'rock-drafts.js'), 'utf8') + '\nwindow.ROCKS = ROCKS; ROCKS.palette("slate");' });
  await p.evaluate(() => { const T = THREE, W = 560, H = 330, r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const lin = c => new T.Color(c).convertSRGBToLinear(), s = new T.Scene(); s.background = lin('#8fa2ac'); const fl = new T.Mesh(new T.PlaneGeometry(30, 30), new T.MeshStandardMaterial({ color: lin('#9fb0b9'), roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl);
    const PER = 0.7, lines = new T.Group(); s.add(lines); for (let i = -14; i <= 14; i++) { const m = new T.Mesh(new T.PlaneGeometry(14, 0.02), new T.MeshBasicMaterial({ color: lin('#5f7985') })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.003, i * PER); lines.add(m); }
    s.add(new T.HemisphereLight(0xdfe8ff, 0x8a8d94, 0.75)); const k = new T.DirectionalLight(0xfff1e0, 2.0), rig = new T.Group(); s.add(rig); rig.add(k); rig.add(k.target); k.position.set(2, 4, 1.4); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
    const M = ROCKS.amberlash(), body = new T.Group(), roll = new T.Group(); M.g.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial) o.castShadow = o.receiveShadow = true; }); body.add(roll); s.add(body); const CY = 0.4; roll.position.y = CY; M.g.position.y = -CY; roll.add(M.g);
    const V = new T.Vector3(), STONES = []; M.g.traverse(o => { if (o.isMesh && o.castShadow) STONES.push(o); });
    const puffs = Array.from({ length: 10 }, () => { const m = new T.Mesh(new T.IcosahedronGeometry(0.1, 1), new T.MeshBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0 })); s.add(m); return m; });
    const c = new T.PerspectiveCamera(30, W / H, 0.1, 60), D = 2.8, TA = 2 * Math.PI, cl = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    const WAY = {
      now: u => ({ z: D * u, yaw: 0.28 * Math.sin(TA * 4.5 * u + 0.001), hide: 0 }),
      // the tongue slips in, the boulder tumbles once over, lands with a thud, the tongue flicks out again
      roll: u => { const q = sm(0.14, 0.76, u), a = TA * q, thud = Math.exp(-Math.max(0, u - 0.76) * 30) * (u > 0.76 ? 1 : 0); return { z: D * q, roll: a, hide: u < 0.14 ? sm(0, 0.12, u) : 1 - sm(0.8, 0.94, u), puff: thud > 0.02 ? (u - 0.76) * 5 : 0, pz: D }; },
      // the tongue shoots ahead, bites the floor, and drags the heavy boulder up to it: twice a loop
      drag: u => { const v = (u * 2) % 1, n = Math.floor(u * 2), q = sm(0.34, 0.8, v), go = Math.sin(Math.PI * cl((v - 0.34) / 0.46, 0, 1)); return { z: D / 2 * (n + q), hide: v < 0.3 ? -1.15 * sm(0.04, 0.2, v) : v < 0.8 ? -1.15 + 1.55 * q : 0.4 * (1 - sm(0.84, 1, v)), pitch: 0.2 * go, y: 0.02 * go * Math.abs(Math.sin(v * 40)), puff: go > 0.1 ? 0.2 + 0.5 * ((v * 6) % 1) : 0, pz: D / 2 * (n + q) - 0.8 }; },
      // heavy hops, leaning into each, a thud and dust where it lands: three a loop
      hop: u => { const v = (u * 3) % 1, n = Math.floor(u * 3), q = cl((v - 0.22) / 0.56, 0, 1), up = 4 * q * (1 - q); return { z: D / 3 * (n + q), y: 0.42 * up - 0.05 * sm(0, 0.18, v) * (v < 0.22 ? 1 : 0), pitch: 0.3 * Math.cos(Math.PI * q) * (q > 0 && q < 1 ? -1 : 0), hide: 0.15 * up, puff: v > 0.78 ? (v - 0.78) * 4 : v < 0.1 ? 0.88 + v : 0, pz: D / 3 * (n + (v > 0.5 ? 1 : 0)) }; },
      // a snake's own way: it glides along an S, always facing where it goes and leaning into the bend, its tongue tasting ahead
      snake: u => { const a = TA * 2 * u, A = 0.34; return { z: D * u, x: A * Math.sin(a), yaw: Math.atan2(A * TA * 2 * Math.cos(a), D) * 0.85, lean: 0.2 * Math.sin(a), hide: -0.25 + 0.2 * Math.sin(TA * 6 * u) }; } };
    window.__ways = Object.keys(WAY); window.__shot = (w, u) => { const q = WAY[w](u); M.update(0.5 + 3 * u, 0, { hide: q.hide || 0 }); if ('hide' in M) M.hide = q.hide || 0; M.update(0.5 + 3 * u, 0, { hide: q.hide || 0 }); body.position.set(q.x || 0, q.y || 0, q.z); body.rotation.set(0, q.yaw || 0, 0); roll.rotation.set((q.roll || 0) + (q.pitch || 0), 0, -(q.lean || 0));
      if (q.roll) { let lo = 9; const m4 = new T.Matrix4(); roll.updateMatrixWorld(true); for (const o of STONES) { m4.copy(o.matrixWorld); const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { V.fromBufferAttribute(P, i).applyMatrix4(m4); if (V.y < lo) lo = V.y; } } body.position.y -= lo; }   /* (it rolls on the floor, on whichever face or corner is lowest) */
      const cz = D * u; rig.position.z = cz; lines.position.z = Math.round(cz / PER) * PER; puffs.forEach((m, i) => { const an = i / 10 * TA, t = q.puff || 0; m.material.opacity = t > 0 && t < 1 ? 0.75 * (1 - t) : 0; m.position.set((q.x || 0) + Math.cos(an) * (0.55 + 0.5 * t), 0.08 + 0.18 * t, (q.pz || 0) + Math.sin(an) * (0.45 + 0.5 * t)); m.scale.setScalar(0.7 + 1.4 * t); });
      c.position.set(5.0, 2.6, cz + 2.7); c.lookAt(0, 0.35, cz + 0.62); r.render(s, c); return r.domElement.toDataURL('image/jpeg', 0.92); }; });
  fs.mkdirSync(out, { recursive: true }); const ways = only ? only.split(',') : await p.evaluate(() => __ways), N = 60;
  for (const w of ways) for (let i = 0; i < N; i++) fs.writeFileSync(path.join(out, w + '-' + String(i).padStart(3, '0') + '.jpg'), Buffer.from((await p.evaluate(([w, u]) => __shot(w, u), [w, i / N])).split(',')[1], 'base64'));
  await b.close(); console.log('ok', ways.join()); })();
