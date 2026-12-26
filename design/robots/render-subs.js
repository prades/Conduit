// SUDS'S AND DIVEPOD'S DRAFTS (design/robots/sub-drafts.js), a review sheet each: front, side and back, one hex tile under it, with the ink line the game draws. Made from design/robots/render-gravel.js.
//   node design/robots/render-subs.js <out-dir> [K] [round: 1, 2 and 3 (DIVEPOD only)]
//   node design/robots/render-subs.js img/hud 4 portrait   (SUDS's picture in the talking box and on the VS page, img/hud/robot-suds.png, from the game's own body, view3d/robot.js view3dSuds)
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node22/lib/node_modules/playwright'); } })();
const fs = require('fs'), path = require('path');
const [OUTDIR, KARG, ROUND] = process.argv.slice(2), K = +KARG || 4, REPO = path.join(__dirname, '..', '..');
const rd = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const PX = 60 / Math.sin(Math.PI / 4), UH = PX * Math.cos(Math.asin(0.5));
const SUDS = '#2f8cff', ROUNDS = { 1: [
  { file: 'suds-drafts.png', title: 'SUDS, the WATER robot: three submarines to pick from (no face, no eyes)', shots: [['trip', SUDS, 'SUDS A \u00b7 THE FIELD TRIP'], ['diver', SUDS, 'SUDS B \u00b7 THE DEEP DIVER'], ['rocket', SUDS, 'SUDS C \u00b7 THE SEA ROCKET']] },
  { file: 'divepod-drafts.png', zoom: 1.42, title: 'DIVEPOD, the water Technician: three cuter bodies to pick from', shots: [['bowl', SUDS, 'DIVEPOD A \u00b7 THE FISHBOWL'], ['peeker', SUDS, 'DIVEPOD B \u00b7 THE PEEKER'], ['helmet', SUDS, 'DIVEPOD C \u00b7 THE LITTLE DIVER']] }],
  2: [{ file: 'divepod-drafts2.png', zoom: 1.42, ink: 0.0045, studio: true, title: 'DIVEPOD, round 2: sleek, seamless, nothing cartoony', shots: [['pebble', SUDS, 'DIVEPOD A \u00b7 THE PEBBLE'], ['drop', SUDS, 'DIVEPOD B \u00b7 THE DROP'], ['puck', SUDS, 'DIVEPOD C \u00b7 THE PUCK']] }],
  3: [{ file: 'divepod-drafts3.png', zoom: 1.4, ink: 0.0045, ten: true, title: 'DIVEPOD, round 3: ten sleek looks', shots: [['bud', SUDS, '1 \u00b7 THE BUD'], ['halo', SUDS, '2 \u00b7 THE HALO'], ['orb', SUDS, '3 \u00b7 THE ORB'], ['dart', SUDS, '4 \u00b7 THE SLIM SUB'], ['twin', SUDS, '5 \u00b7 THE TWIN'], ['clam', SUDS, '6 \u00b7 THE CASE'], ['aqua', SUDS, '7 \u00b7 THE BLUE GLASS'], ['whale', SUDS, '8 \u00b7 THE WHALE'], ['turtle', SUDS, '9 \u00b7 THE TURTLE'], ['box', SUDS, '10 \u00b7 THE CLEAR BOX']] }] }, SHEETS = ROUND === 'portrait' ? 'portrait' : ROUNDS[ROUND || 1];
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
  ${rd('design/robots/pod-drafts2.js')}
  ${rd('design/robots/pod-drafts3.js')}
  ${rd('view3d/robot.js')}
  const elev = Math.asin(0.5), D = 40, CW = 150 * K, CH = 150 * K, S = PX * K;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
  renderer.setPixelRatio(1); renderer.setSize(CW, CH, false); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.6; renderer.setClearColor(0x000000, 0);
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
  const inkOn = R => { const L = []; R.traverse(o => { if (o.isMesh && !o.userData.noInk && !o.material.transparent) L.push(o); }); for (const o of L) o.add(new T.Mesh(o.geometry, INK)); };
  function shot(type, acc, turn, sh) { const zoom = sh.zoom; INK.uniforms.uW.value = sh.ink || 0.0085;
    const scene = new T.Scene(); scene.environment = env;
    scene.add(new T.HemisphereLight(0x7f8ea3, 0x050505, 0.5));
    const key = new T.DirectionalLight(0xfff1e2, 2.4); key.position.set(3, 6, 4); scene.add(key);
    const rim = new T.DirectionalLight(0x9fb4ff, 0.8); rim.position.set(-5, 1.2, 1.5); scene.add(rim);
    const back = new T.DirectionalLight(0x6c8cff, 0.6); back.position.set(2, 1, -5); scene.add(back);
    const W0 = new T.Group(), B0 = SUB_DRAFTS[type](T, acc), R = B0.holder; B0.setFull(3); B0.tick(118); R.rotation.y = turn; inkOn(R); W0.add(R); W0.add(floor(1)); scene.add(W0);
    const k = 1.12 * (zoom || 1), cy = 0.5 - 0.09 * ((zoom || 1) - 1), cam = new T.OrthographicCamera(-CW / 2 / S / k, CW / 2 / S / k, CH / 2 / S / k, -CH / 2 / S / k, 0.1, 200);
    cam.position.set(D * Math.cos(elev) * Math.SQRT1_2, D * Math.sin(elev) + cy, D * Math.cos(elev) * Math.SQRT1_2); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix();
    renderer.render(scene, cam); const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; cv.getContext('2d').drawImage(renderer.domElement, 0, 0); return cv;
  }
  const out = {};
  if (SHEETS === 'portrait') { const N = 320, B0 = view3dSuds(T, '#2f8cff'), scene = new T.Scene(), R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); R.setSize(N * 2, N * 2, false); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 0.62; R.setClearColor(0, 0);
    scene.environment = new T.PMREMGenerator(R).fromScene(es, 0.03).texture; scene.add(new T.HemisphereLight(0x8f9eb3, 0x101010, 0.6)); const key = new T.DirectionalLight(0xfff1e2, 2.4); key.position.set(2, 5, 6); scene.add(key); const rim = new T.DirectionalLight(0x6c8cff, 1.2); rim.position.set(-5, 1.5, 1); scene.add(rim);
    inkOn(B0.holder); B0.setFull(3); B0.tick(118); B0.holder.rotation.y = 0.32; scene.add(B0.holder); const h = 0.66, cam = new T.OrthographicCamera(-h, h, h, -h, 0.1, 50); cam.position.set(0, 3.6, 9); cam.lookAt(0, 0.51, 0); R.render(scene, cam); const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(R.domElement, 0, 0, N, N); return { 'robot-suds.png': cv.toDataURL('image/png') }; }
  for (const sh of SHEETS) {
    if (sh.ten) { const PAD = 20, TOP = 66, LAB = 38, CW2 = CW * 2, W = PAD * 3 + CW2 * 2, H = TOP + 5 * (CH + LAB + PAD), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.fillStyle = '#10151d'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = 'bold 34px DejaVu Sans, sans-serif'; g.fillText(sh.title, PAD, 46);
      sh.shots.forEach((p, i) => { const x = PAD + (i % 2) * (CW2 + PAD), y = TOP + (i >> 1) * (CH + LAB + PAD); g.fillStyle = '#1b2431'; g.fillRect(x, y, CW2, CH + LAB); g.strokeStyle = '#2a3546'; g.lineWidth = 2; g.strokeRect(x, y, CW2, CH + LAB); g.drawImage(shot(p[0], p[1], 0.42, sh), x, y); g.drawImage(shot(p[0], p[1], -0.85, sh), x + CW, y); g.font = 'bold 26px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe37a'; g.fillText(p[2], x + CW, y + CH + 26); g.textAlign = 'left'; });
      out[sh.file] = cv.toDataURL('image/png'); continue; }
    const cols = sh.shots.length, rows = 3, PAD = 24, TOP = 70, LAB = 34, W = PAD + cols * (CW + PAD), H = TOP + rows * (CH + LAB + PAD), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
    g.fillStyle = '#10151d'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.font = 'bold 30px DejaVu Sans, sans-serif'; g.fillText(sh.title, PAD, 46);
    sh.shots.forEach((p, i) => { for (let r = 0; r < rows; r++) { const x = PAD + i * (CW + PAD), y = TOP + r * (CH + LAB + PAD);
      g.fillStyle = '#161d28'; g.fillRect(x, y, CW, CH + LAB); g.strokeStyle = '#2a3546'; g.lineWidth = 2; g.strokeRect(x, y, CW, CH + LAB);
      g.drawImage(shot(p[0], p[1], [0.42, -0.78, PI * 1.05][r], sh), x, y);
      g.font = 'bold 20px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ffe37a'; g.fillText(p[2] + [' · front', ' · side', ' · back'][r], x + CW / 2, y + CH + 22); g.textAlign = 'left'; } });
    out[sh.file] = cv.toDataURL('image/png');
  }
  return out;
};
</script></body></html>`;
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.min.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(REPO, 'vendor/three.min.js'), 'utf8') }));
  await p.route('**/page.html', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: page }));
  await p.goto('http://hexrender.local/page.html');
  let out; try { out = await p.evaluate(([s, a, c, k]) => window.__render(s, a, c, k), [SHEETS, PX, UH, K]); } catch (e) { console.error('ERRORS', errs, e.message); process.exit(1); }
  fs.mkdirSync(OUTDIR, { recursive: true });
  for (const [f, url] of Object.entries(out)) { fs.writeFileSync(path.join(OUTDIR, f), Buffer.from(url.split(',')[1], 'base64')); console.log(path.join(OUTDIR, f)); }
  await b.close();
})();
