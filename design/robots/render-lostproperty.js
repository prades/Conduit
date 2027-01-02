// THE OCTOPUS'S DRAFTS (design/robots/lostproperty-drafts.js): each body from the game's camera, his seats going round and his head still. Made from design/robots/render-blaze.js.
//   node design/robots/render-lostproperty.js <out-dir> [K] [frames: 1 a still, more a full turn of stills]
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node22/lib/node_modules/playwright'); } })();
const fs = require('fs'), path = require('path');
const [OUTDIR, KARG, NARG] = process.argv.slice(2), K = +KARG || 2, N = +NARG || 1, REPO = path.join(__dirname, '..', '..');
const rd = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const PX = 60 / Math.sin(Math.PI / 4), UH = PX * Math.cos(Math.asin(0.5));
const PI4 = Math.PI / 4, SHOTS = [['front', 0.12, 1.05, 0.93, 0.16], ['game', PI4 - 0.5, 1.0, 0.98, 0.5], ['face', 0.2, 2.35, 0.93, 0.2]];   // (a name, his turn, how near, the height looked at, the sine of the camera's tilt)
const page = `<!doctype html><html><body style="margin:0;background:#10151d"><script src="three.min.js"></script><script>
window.__render = async function (SHOTS, PX0, UH0, K, N) {
  const PX = PX0, UH = UH0;
  ${rd('design/evolutions/forms-core.js')}
  const px = h => h / UH;
  const PROPS = {}; ${rd('design/props/models/_style.js')}
  ${rd('design/props/models/lostproperty.js')}
  const elev = Math.asin(0.5), D = 40, CW = 250 * K, CH = 270 * K, S = PX * K;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
  renderer.setPixelRatio(1); renderer.setSize(CW, CH, false); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.6; renderer.setClearColor(0x000000, 0);
  const es = new T.Scene(); es.background = new T.Color(0x020203); es.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x0a0c10, side: T.BackSide })));
  const soft = (w, h, x, y, z, c, ry) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.set(0, ry || 0, 0); es.add(m); };
  soft(3, 4, 9, 2, 2, 0x8a9bb0, -PI / 2); soft(2, 4, -9, 2, -3, 0x3c5478, PI / 2); soft(6, 1.2, 0, 2.5, 9, 0x5a6678, PI);
  soft(5, 3, -2, 8, 6, 0xc8d4e2, 0); soft(0.6, 7, 6, 3, 7, 0xffffff, -2.4); const env = new T.PMREMGenerator(renderer).fromScene(es, 0.03).texture;
  const floorM = new T.MeshStandardMaterial({ color: new T.Color('#2a323d').convertSRGBToLinear(), roughness: 0.8, metalness: 0.1 }), lineM = new T.MeshBasicMaterial({ color: 0x46586c });
  const hexShape = (r) => { const s = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; i ? s.lineTo(Math.sin(a) * r, Math.cos(a) * r) : s.moveTo(Math.sin(a) * r, Math.cos(a) * r); } s.closePath(); return s; };
  function floor(kind) {   // the hexes it stands on (one, two along x, or a block for the stairs); for a corner piece, the floor's corner and its two walls
    const g = new T.Group(), R = 1 / Math.sqrt(3), H3 = Math.sqrt(3) / 2;
    const cell = (x, z) => { const e = new T.Mesh(new T.ShapeGeometry(hexShape(R * 1.02)), lineM); e.rotation.x = -PI / 2; e.position.set(x, -0.012, z); g.add(e);
      const m = new T.Mesh(new T.ShapeGeometry(hexShape(R * 0.985)), floorM); m.rotation.x = -PI / 2; m.position.set(x, -0.008, z); g.add(m); };
    if (kind === 1) cell(0, 0);
    else if (kind === 2) { cell(-0.5, 0); cell(0.5, 0); }
    else if (kind === 'stairs') { for (const z of [-H3 * 1, 0, H3]) for (const x of [-1, 0, 1]) cell(x + (Math.abs(Math.round(z / H3)) % 2) * 0.5 - 0.25, z); }
    else {   // a corner: the floor and two walls meeting at the corner (at the origin), the piece opening towards +x
      const ang = kind === 'c60' ? PI / 3 : 2 * PI / 3, Lw = 2.2, wallM = new T.MeshStandardMaterial({ color: new T.Color('#dbe6ea').convertSRGBToLinear(), roughness: 0.6 });
      for (let x = -1; x <= 3; x++) for (let k = -2; k <= 2; k++) { const z = k * H3, cx = x + (Math.abs(k) % 2) * 0.5; if (Math.abs(Math.atan2(z, cx)) < ang / 2 - 0.05 && Math.hypot(cx, z) < 2.4) cell(cx, z); }
      for (const s of [-1, 1]) { const a = s * ang / 2, w = new T.Mesh(new T.BoxGeometry(Lw, 1.1, 0.12), wallM); w.position.set(Math.cos(a) * Lw / 2 - Math.sin(a) * s * 0.06 * -1, 0.55, -Math.sin(a) * Lw / 2); w.rotation.y = a; g.add(w); }
    }
    return g;
  }
  // the ink line, as the game's frame has it: each solid part again, a little fatter, seen from inside
  const INK = new T.ShaderMaterial({ side: T.BackSide, uniforms: { uW: { value: 0.0085 } }, vertexShader: 'uniform float uW; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); p.xyz += normalize(normalMatrix * normal) * uW; gl_Position = projectionMatrix * p; }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.035, 0.07, 0.11, 1.0); }' });
  const inkOn = R => { const L = []; R.traverse(o => { if (o.isMesh && !o.userData.noInk && !(o.material.transparent)) L.push(o); }); for (const o of L) o.add(new T.Mesh(o.geometry, INK)); };
  const scenes = SHOTS.map(([type, turn]) => { const scene = new T.Scene(); scene.environment = env; scene.background = new T.Color('#1b2433').convertSRGBToLinear(); scene.add(new T.HemisphereLight(0x8f9eb3, 0x0a0a0a, 0.55));
    const key = new T.DirectionalLight(0xfff1e2, 2.5); key.position.set(3, 6, 4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.012; Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2 }); scene.add(key);
    const rim = new T.DirectionalLight(0x9fb4ff, 0.9); rim.position.set(-5, 1.2, 1.5); scene.add(rim); const fill = new T.DirectionalLight(0xffd2b0, 0.8); fill.position.set(6, 1.5, 0.5); scene.add(fill); const back = new T.DirectionalLight(0x6c8cff, 0.7); back.position.set(2, 1, -5); scene.add(back);
    const W0 = new T.Group(), R0 = PROPS.lostproperty.make(), B0 = { holder: R0.g, tick(a) { R0.spin.rotation.y = a; for (const s of R0.seats) s.card.rotation.set(-0.12, -a - s.g.rotation.y + 0.15, 0); } }; const FACE = [['#ff8a2b', 'GRUDGE HEAVY'], ['#35d3ff', 'motherwall'], ['#9be24a', 'HONEYBANE'], ['#ff5fa8', 'ELSEWHERE']]; R0.seats.forEach((s, i) => { const c = document.createElement('canvas'); c.width = 185; c.height = 258; const q = c.getContext('2d'); q.fillStyle = '#131722'; q.fillRect(0, 0, 185, 258); q.strokeStyle = FACE[i][0]; q.lineWidth = 10; q.strokeRect(7, 7, 171, 244); q.fillStyle = FACE[i][0]; q.globalAlpha = 0.25; q.fillRect(20, 20, 145, 145); q.globalAlpha = 1; q.beginPath(); if (i === 0) [[100, 34], [56, 98], [88, 98], [76, 152], [130, 80], [96, 80]].forEach((p, n) => q[n ? 'lineTo' : 'moveTo'](...p)); else if (i === 1) { q.moveTo(92, 34); q.lineTo(140, 52); q.quadraticCurveTo(140, 126, 92, 154); q.quadraticCurveTo(44, 126, 44, 52); } else if (i === 2) { q.arc(92, 92, 54, 0, 7); q.arc(92, 92, 28, 0, 7, true); } else for (let n = 0; n < 10; n++) q[n ? 'lineTo' : 'moveTo'](92 + Math.sin(n * PI / 5) * (n % 2 ? 24 : 58), 94 - Math.cos(n * PI / 5) * (n % 2 ? 24 : 58)); q.fill(); q.fillRect(24, 182, 137, 14); q.fillRect(24, 206, 100, 9); q.fillRect(24, 224, 118, 9); const x = new T.CanvasTexture(c); x.encoding = T.sRGBEncoding; s.card.add(PROPS.lostproperty.gear(x, FACE[i][0])); }); INK.uniforms.uW.value = 0.006; inkOn(B0.holder); const H3 = Math.sqrt(3) / 2; for (let k = -3; k <= 3; k++) for (let x = -3; x <= 3; x++) { const q = floor(1); q.position.set(x + (Math.abs(k) % 2) * 0.5, 0, k * H3); q.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); W0.add(q); }
    W0.add(B0.holder); W0.rotation.y = PI / 4 + turn - 0.12; scene.add(W0); return [scene, B0]; });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; let k = 1, cy = 1; const cam = new T.OrthographicCamera(-CW / 2 / S / k, CW / 2 / S / k, CH / 2 / S / k, -CH / 2 / S / k, 0.1, 200), el0 = 0;
  const aim = ([, , kk, y, s]) => { const el = Math.asin(s); cam.left = -CW / 2 / S / kk; cam.right = -cam.left; cam.top = CH / 2 / S / kk; cam.bottom = -cam.top; cam.position.set(D * Math.cos(el) * Math.SQRT1_2, D * Math.sin(el) + y, D * Math.cos(el) * Math.SQRT1_2); cam.lookAt(0, y, 0); cam.updateProjectionMatrix(); };
  const LAB = 30 * K, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = CW * 3; cv.height = CH + LAB;
  { let n = 0; scenes[0][1].holder.traverse(o => { if (o.isMesh && o.material !== INK) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); console.log('triangles ' + Math.round(n)); }
  for (let f = 0; f < N; f++) { g.fillStyle = '#0d1219'; g.fillRect(0, 0, cv.width, cv.height); scenes.forEach(([s, b], i) => { aim(SHOTS[i]); b.tick(0.35 + f / N * 2 * PI); renderer.render(s, cam); g.drawImage(renderer.domElement, i * CW, 0); g.font = 'bold ' + 13 * K + 'px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe37a'; g.fillText(['LOST PROPERTY', 'AS THE GAME SEES HIM', 'HIS FACE'][i], i * CW + CW / 2, CH + 20 * K); }); await window.__save(f, cv.toDataURL('image/jpeg', 0.93)); }
};
</script></body></html>`;
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/^triangles/.test(m.text())) console.log(m.text()); });
  await p.route('**/three.min.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(REPO, 'vendor/three.min.js'), 'utf8') }));
  await p.route('**/page.html', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: page }));
  await p.goto('http://hexrender.local/page.html');
  fs.mkdirSync(OUTDIR, { recursive: true }); await p.exposeFunction('__save', (f, url) => fs.writeFileSync(path.join(OUTDIR, 'lostproperty-' + String(f).padStart(3, '0') + '.jpg'), Buffer.from(url.split(',')[1], 'base64')));
  try { await p.evaluate(([s, a, c, k, n]) => window.__render(s, a, c, k, n), [SHOTS, PX, UH, K, N]); } catch (e) { console.error('ERRORS', errs, e.message); process.exit(1); }
  await b.close();
})();
