// GRAFT'S DRAFTS (design/robots/graft-drafts.js), a review sheet: each body on a hex tile, from the front and from behind, with the ink line the game draws. Made from design/robots/render-snare.js.
//   node design/robots/render-graft.js <out-dir> [K] [only: one draft's id, for a quick look]
//   node design/robots/render-graft.js img/hud 4 portrait   (his picture in the talking box, img/hud/robot-graft.png, from the game's own body, view3d/graftlab.js)
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node22/lib/node_modules/playwright'); } })();
const fs = require('fs'), path = require('path');
const [OUTDIR, KARG, ONLY] = process.argv.slice(2), K = +KARG || 4, REPO = path.join(__dirname, '..', '..');
const rd = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const PX = 60 / Math.sin(Math.PI / 4), UH = PX * Math.cos(Math.asin(0.5));
const SHOTS = ONLY === 'snail2' || ONLY === 'portrait' ? [] : [['can', 'A \u00b7 THE WATERING CAN'], ['gardener', 'B \u00b7 THE GARDENER'], ['snail', 'C \u00b7 THE SNAIL']].filter(p => !ONLY || p[0] === ONLY);
const SHEET = { file: ONLY ? 'graft-' + ONLY + '.png' : 'graft-drafts.png', title: 'GRAFT, the walking greenhouse: three bodies to pick from', shots: SHOTS };
if (ONLY === 'snail2') Object.assign(SHEET, { file: 'graft-snail2.png', title: 'GRAFT, the snail: no eggs, bare crystals that sprout', cols: [['snail2', 0.12, 'front'], ['snail2', 0.35 + Math.PI, 'back'], ['snail2', Math.PI + 0.75, 'inside the dome: bare, sprouting, budding', 3, 0.42, 0.13]] });   // round 2: one body, three looks
const page = `<!doctype html><html><body style="margin:0;background:#10151d"><script src="three.min.js"></script><script>
window.__render = async function (SHEETS, PX0, UH0, K) {
  const PX = PX0, UH = UH0;
  ${rd('design/evolutions/forms-core.js')}
  ${rd('design/evolutions/forms2.js')}
  ${rd('design/evolutions/forms29.js')}
  const px = h => h / UH;
  const PROPS = {};
  ${rd('design/props/models/_style.js')}
  ${rd('design/robots/sub-drafts.js')}
  ${rd('design/robots/hitstand-drafts.js')}
  ${rd('design/robots/salvage-drafts.js')}
  ${rd('design/robots/snare-drafts.js')}
  ${rd('design/robots/graft-drafts.js')}
  ${ONLY === 'portrait' ? "const GARDEN_ROOM = '';\n" + rd('design/props/models/graftlab.js') + rd('view3d/graftlab.js') : ''}
  const elev = Math.asin(0.5), D = 40, CW = 164 * K, CH = 190 * K, S = PX * K;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
  renderer.setPixelRatio(1); renderer.setSize(CW, CH, false); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.6; renderer.setClearColor(0x161d28, 1);
  const es = new T.Scene(); es.background = new T.Color(0x020203); es.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x0a0c10, side: T.BackSide })));
  const soft = (w, h, x, y, z, c, ry) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.set(0, ry || 0, 0); es.add(m); };
  soft(3, 4, 9, 2, 2, 0x8a9bb0, -PI / 2); soft(2, 4, -9, 2, -3, 0x3c5478, PI / 2); soft(6, 1.2, 0, 2.5, 9, 0x5a6678, PI);
  soft(5, 3, -2, 8, 6, 0xc8d4e2, 0); soft(0.6, 7, 6, 3, 7, 0xffffff, -2.4); const env = new T.PMREMGenerator(renderer).fromScene(es, 0.03).texture;
  const floorM = new T.MeshStandardMaterial({ color: new T.Color('#3a4656').convertSRGBToLinear(), roughness: 0.8, metalness: 0.1 }), lineM = new T.MeshBasicMaterial({ color: 0x6f8aa8 });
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
  function shot(type, turn, zoom, lift, ahead) { INK.uniforms.uW.value = 0.0045;
    const scene = new T.Scene(); scene.environment = env;
    scene.add(new T.HemisphereLight(0x8f9eb3, 0x0a0a0a, 0.55));
    const key = new T.DirectionalLight(0xfff1e2, 2.5); key.position.set(3, 6, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.01; Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); scene.add(key);
    const rim = new T.DirectionalLight(0x9fb4ff, 0.9); rim.position.set(-5, 1.2, 1.5); scene.add(rim);
    const back = new T.DirectionalLight(0x6c8cff, 0.7); back.position.set(2, 1, -5); scene.add(back);
    const W0 = new T.Group(), B0 = GRAFT_DRAFTS[type](T, '#9fc4ff'); B0.setFull(3); B0.tick(118); inkOn(B0.holder);
    const fl = floor(1); fl.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); W0.add(B0.holder, fl); W0.rotation.y = turn; if (ahead) { W0.position.set(Math.sin(turn) * ahead, 0, Math.cos(turn) * ahead); } scene.add(W0);
    const k = zoom || 1.24, cy = lift || 0.5, cam = new T.OrthographicCamera(-CW / 2 / S / k, CW / 2 / S / k, CH / 2 / S / k, -CH / 2 / S / k, 0.1, 200);
    cam.position.set(D * Math.cos(elev) * Math.SQRT1_2, D * Math.sin(elev) + cy, D * Math.cos(elev) * Math.SQRT1_2); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix();
    renderer.render(scene, cam); const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; cv.getContext('2d').drawImage(renderer.domElement, 0, 0); return cv;
  }
  if (${ONLY === 'portrait'}) { const N = 320, B0 = view3dGraft(T, PROPS.graftlab.greens()), scene = new T.Scene(), R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); R.setSize(N * 2, N * 2, false); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 0.5; R.setClearColor(0, 0);
    scene.environment = new T.PMREMGenerator(R).fromScene(es, 0.03).texture; scene.add(new T.HemisphereLight(0x9fb0c6, 0x141414, 0.6)); const key = new T.DirectionalLight(0xfff1e2, 2.1); key.position.set(2.5, 4, 5); scene.add(key); const rim = new T.DirectionalLight(0x9fb4ff, 1.1); rim.position.set(-5, 2, -1); scene.add(rim);
    B0.tick(118, 0, 0); INK.uniforms.uW.value = 0.003; inkOn(B0.holder); const W0 = new T.Group(); W0.add(B0.holder); W0.rotation.y = 0.55; scene.add(W0); const h = 0.43, cam = new T.OrthographicCamera(-h, h, h, -h, 0.1, 50); cam.position.set(0, 2.1, 6); cam.lookAt(0.03, 0.56, 0); cam.updateProjectionMatrix(); R.render(scene, cam);
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(R.domElement, 0, 0, N, N); return { 'robot-graft.png': cv.toDataURL('image/png') }; }
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; const out = {}, sh = SHEETS, PAD = 24, TOP = 76, LAB = 44, n = sh.shots.length, W = PAD + n * (CW + PAD), H = TOP + 2 * (CH + LAB + PAD), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#10151d'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.font = 'bold ' + (n > 1 ? 38 : 20) + 'px DejaVu Sans, sans-serif'; g.fillText(sh.title, PAD, 52);
  if (!sh.cols) sh.shots.forEach((p, c) => { for (let i = 0; i < 2; i++) { const x = PAD + c * (CW + PAD), y = TOP + i * (CH + LAB + PAD); g.fillStyle = '#161d28'; g.fillRect(x, y, CW, CH + LAB); g.drawImage(shot(p[0], i ? 0.35 + PI : 0.12), x, y); g.strokeStyle = '#2a3546'; g.lineWidth = 2; g.strokeRect(x, y, CW, CH + LAB); g.font = 'bold 24px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe37a'; g.fillText(p[1] + (i ? ' \u00b7 back' : ' \u00b7 front'), x + CW / 2, y + CH + 26); g.textAlign = 'left'; } });
  if (sh.cols) { cv.width = PAD + sh.cols.length * (CW + PAD); cv.height = TOP + CH + LAB + PAD; g.fillStyle = '#10151d'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#ffffff'; g.font = 'bold 38px DejaVu Sans, sans-serif'; g.fillText(sh.title, PAD, 52); sh.cols.forEach(([t, a, n, z, l, d], c) => { const x = PAD + c * (CW + PAD); g.fillStyle = '#161d28'; g.fillRect(x, TOP, CW, CH + LAB); g.drawImage(shot(t, a, z, l, d), x, TOP); g.strokeStyle = '#2a3546'; g.lineWidth = 2; g.strokeRect(x, TOP, CW, CH + LAB); g.font = 'bold 24px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe37a'; g.fillText(n, x + CW / 2, TOP + CH + 26); g.textAlign = 'left'; }); }
  out[sh.file] = cv.toDataURL('image/png');
  return out;
};
</script></body></html>`;
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/^triangles/.test(m.text())) console.log(m.text()); });
  await p.route('**/three.min.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(REPO, 'vendor/three.min.js'), 'utf8') }));
  await p.route('**/page.html', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: page }));
  await p.goto('http://hexrender.local/page.html');
  let out; try { out = await p.evaluate(([s, a, c, k]) => window.__render(s, a, c, k), [SHEET, PX, UH, K]); } catch (e) { console.error('ERRORS', errs, e.message); process.exit(1); }
  fs.mkdirSync(OUTDIR, { recursive: true });
  for (const [f, url] of Object.entries(out)) { fs.writeFileSync(path.join(OUTDIR, f), Buffer.from(url.split(',')[1], 'base64')); console.log(path.join(OUTDIR, f)); }
  await b.close();
})();
