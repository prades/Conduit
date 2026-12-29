// THE BIG MUD PUP'S PICTURE (img/hud/mudpup.png: its block and card in a battle, js/battleui.js), taken from the game's own body (view3d/mudpups.js big()). Not in the stamp or the tests; then node tools/images.js
//   NODE_PATH=/opt/node22/lib/node_modules node design/evolutions/ground/render-mudpup.js
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), REPO = path.join(__dirname, '..', '..', '..'), rd = f => fs.readFileSync(path.join(REPO, f), 'utf8');
const page = '<!doctype html><html><body><script src="three.min.js"></script><script>' + rd('view3d/mudpupmesh.js') + '\n' + rd('view3d/mudpups.js') + `
window.__shot = () => { const T = THREE, N = 320, scene = new T.Scene(), ramp = new T.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, T.LuminanceFormat); ramp.needsUpdate = true;
  const M = view3dMudPups(T, { scene, world: { rooms: {}, railGaps: [] }, grad: ramp, near: () => false, waterLow: () => false }), B = M.big(); B.holder.visible = true; B.pose({ resting: true }, 0); B.holder.scale.setScalar(1);
  const INK = new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); p.xyz += normalize(normalMatrix * normal) * 0.014; gl_Position = projectionMatrix * p; }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.035, 0.07, 0.11, 1.0); }' });
  B.holder.children.slice().forEach(m => { if (m.isMesh) m.add(new T.Mesh(m.geometry, INK)); }); B.holder.position.set(0, 0, 0); B.holder.rotation.y = 0.72;
  scene.add(new T.HemisphereLight(0xffffff, 0x51463a, 0.75)); const k = new T.DirectionalLight(0xfff1e2, 0.85); k.position.set(2, 5, 5); scene.add(k);
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(N * 2, N * 2, false); R.outputEncoding = T.sRGBEncoding; R.setClearColor(0, 0);
  const box = new T.Box3().setFromObject(B.holder), c = box.getCenter(new T.Vector3()), h = 0.66, cam = new T.OrthographicCamera(-h, h, h, -h, 0.1, 50); cam.position.set(c.x, c.y + 3.2, c.z + 9); cam.lookAt(c.x, c.y, c.z); R.render(scene, cam);
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(R.domElement, 0, 0, N, N); return cv.toDataURL('image/png'); };
</script></body></html>`;
(async () => { const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.error(e.message));
  await p.route('**/three.min.js', r => r.fulfill({ contentType: 'application/javascript', body: rd('vendor/three.min.js') })); await p.route('**/page.html', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: page })); await p.goto('http://hexrender.local/page.html');
  const u = await p.evaluate(() => window.__shot()), out = path.join(REPO, 'img/hud/mudpup.png'); fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); console.log(out); await b.close(); })().catch(e => { console.error(e.message); process.exit(1); });
