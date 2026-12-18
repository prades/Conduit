// THE CLAY PASS: any follower's own 3D model, drawn in the approved clay look (docs/CLAY-STYLE.md §8).
// The owner, 2026-12-18, of the player's fifth look: "This is honestly correct [...] set it up a process for each of
// the different followers". It keeps each model's shapes (no new geometry), and changes what they are made of:
//   - every solid part becomes clay: the part's own colour, lifted out of the near-black of the metal looks into
//     clay's range, with the player's clay maps (mottling, dust, grain, fingerprints, satin);
//   - glowing parts stay lit, as painted beads (the player's eyes); halos, lines and sprites are left out;
//   - crystals and see-through parts become the "real" accessory: clear plastic crystal (CLAY-STYLE.md §1);
//   - each part is pushed a little out of true by one smooth noise field (a hand-pressed piece is never straight),
//     plain boxes are rebuilt as rounded clay blocks and coarse round parts smoothed;
//   - the player's studio: the grey board table, the soft window light, contact shadows (SSAO) and a shallow focus.
// --abstract (0 to 1, default 0.5) pushes it toward the owner's "a little bit more abstract": rounder blocks, more
// wobble, and the smallest bits (bolts, rivets, trims) left out.
//
//   node design/clay/clayify.js <three-dir> <ids> [--abstract=0.5] [--front] [--turn=0] [--out=design/clay/followers]
//   <three-dir>: an unpacked three@0.128.0 npm package (npm pack three@0.128.0; the same as bake.js asks for).
//   <ids>: bake.js's job ids (dustjaw,adobe,hydrastone...) or form numbers (952,953...), comma separated.
//   Writes <out>/<id>-clay.jpg (a 3/4 view) and, with --front, <id>-clay-front.jpg. A design picture only: the game
//   is not changed by it.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const EVO = path.join(__dirname, '..', 'evolutions');
const args = process.argv.slice(2), opt = {};
for (const a of args.filter(a => a.startsWith('--'))) { const [k, v] = a.slice(2).split('='); opt[k] = v == null ? true : v; }
const [THREE_DIR, IDS] = args.filter(a => !a.startsWith('--'));
if (!THREE_DIR || !IDS) { console.log('node design/clay/clayify.js <three-dir> <ids> [--abstract=0.5] [--front] [--turn=0] [--out=dir]'); process.exit(1); }
const OUT = path.resolve(opt.out || path.join(__dirname, 'followers')), ABSTRACT = Math.max(0, Math.min(1, +(opt.abstract ?? 0.5))), TURN = +(opt.turn || 0);
const EX = path.join(THREE_DIR, 'package/examples/js');

// The jobs: read from bake.js's table as text (bake.js starts a browser when it is loaded, so it is not required).
const bakeSrc = fs.readFileSync(path.join(EVO, 'bake.js'), 'utf8'), table = {};
for (const m of bakeSrc.matchAll(/\{\s*id:\s*'([^']+)',\s*form:\s*(\d+),\s*color:\s*'(#[0-9a-fA-F]{6})'/g)) table[m[1]] = { id: m[1], form: +m[2], color: m[3] };
const jobs = IDS.split(',').map(s => {
  if (table[s]) return table[s];
  if (/^\d+$/.test(s)) return Object.values(table).find(j => j.form === +s) || { id: 'form' + s, form: +s, color: '#00ccaa' };
  throw new Error('No follower called ' + s + ' in bake.js (use its job id or form number)');
});

// The model code: forms-core.js and every formsN.js, in number order, as bake.js has them.
const forms = fs.readdirSync(EVO).filter(f => /^forms\d+\.js$/.test(f)).sort((a, b) => +a.match(/\d+/) - +b.match(/\d+/));
const modelCode = [fs.readFileSync(path.join(EVO, 'forms-core.js'), 'utf8'), ...forms.map(f => fs.readFileSync(path.join(EVO, f), 'utf8'))].join('\n');
const scripts = ['../../build/three.min.js', 'shaders/CopyShader.js', 'postprocessing/EffectComposer.js', 'postprocessing/RenderPass.js', 'postprocessing/ShaderPass.js',
  'math/SimplexNoise.js', 'shaders/SSAOShader.js', 'postprocessing/SSAOPass.js', 'shaders/BokehShader.js', 'postprocessing/BokehPass.js'];

// The page: the player's studio and clay maps (design/clay/player-clay-v5-tactile.html), then the clay pass.
const page = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#e9e6e1}canvas{display:block}</style></head><body>
${scripts.map(s => `<script src="file://${path.join(EX, s)}"></script>`).join('\n')}
<script>
window.__clay = function (job, VIEW, ABSTRACT, TURN) {
  const W = 1200, H = 900;
  ${modelCode}
  const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H);
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .95; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  document.body.innerHTML = ''; document.body.appendChild(R.domElement);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const hs = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }, sm = t => t * t * (3 - 2 * t);
  function vn(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = sm(x - X), fy = sm(y - Y), fz = sm(z - Z); let r = 0;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) r += hs(X + i, Y + j, Z + k) * (i ? fx : 1 - fx) * (j ? fy : 1 - fy) * (k ? fz : 1 - fz); return r * 2 - 1; }
  const fbm = (x, y, z) => vn(x, y, z) * .6 + vn(x * 2.1, y * 2.1, z * 2.1) * .28 + vn(x * 4.7, y * 4.7, z * 4.7) * .12;
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const ec = document.createElement('canvas'); ec.width = 1024; ec.height = 512; { const g = ec.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#fbf8f2'); gr.addColorStop(.55, '#ddd6cb'); gr.addColorStop(1, '#9b948a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#ffffff'; g.fillRect(260, 90, 300, 190); }
  const et = new T.CanvasTexture(ec); et.mapping = T.EquirectangularReflectionMapping; et.encoding = T.sRGBEncoding; const env = new T.PMREMGenerator(R).fromEquirectangular(et).texture;
  // the clay maps, as the player's
  const N = 1024; const canvas = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')]; };
  const [bc, bg] = canvas(); { const img = bg.createImageData(N, N), d = img.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = 128 + fbm(x / 90, y / 90, 1) * 30 + fbm(x / 9, y / 9, 5) * 7 + (rnd() - .5) * 10; const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } bg.putImageData(img, 0, 0);
    for (let k = 0; k < 7; k++) { const cx = rnd() * N, cy = rnd() * N, a = rnd() * 3, sx = .8 + rnd() * .5; bg.save(); bg.translate(cx, cy); bg.rotate(a); bg.lineWidth = 1.6; for (let i = 0; i < 22; i++) { const c = i % 2 ? 95 : 160; bg.strokeStyle = 'rgba(' + c + ',' + c + ',' + c + ',.22)'; bg.beginPath(); bg.ellipse(0, 0, (4 + i * 3.4) * sx, 4 + i * 2.5, 0, 0, 7); bg.stroke(); } bg.restore(); }
    for (let k = 0; k < 5; k++) { bg.strokeStyle = 'rgba(90,90,90,.35)'; bg.lineWidth = 1; bg.beginPath(); let x = rnd() * N, y = rnd() * N; bg.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (rnd() - .5) * 60; y += (rnd() - .5) * 20 + 8; bg.lineTo(x, y); } bg.stroke(); } }
  const bump = new T.CanvasTexture(bc); bump.wrapS = bump.wrapT = T.RepeatWrapping;
  const [cc, cg] = canvas(); { const img = cg.createImageData(N, N), d = img.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = 236 + fbm(x / 140, y / 140, 9) * 14 + fbm(x / 25, y / 25, 3) * 5; const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = Math.min(255, v); d[i + 3] = 255; } cg.putImageData(img, 0, 0);
    for (let k = 0; k < 160; k++) { const x = rnd() * N, y = rnd() * N, r = .6 + rnd() * 1.6, c = rnd() < .7 ? 70 + rnd() * 60 : 255; cg.fillStyle = 'rgba(' + c + ',' + c + ',' + (c - 10) + ',' + (.35 + rnd() * .4) + ')'; cg.beginPath(); cg.arc(x, y, r, 0, 7); cg.fill(); } }
  const cmap = new T.CanvasTexture(cc); cmap.wrapS = cmap.wrapT = T.RepeatWrapping; cmap.encoding = T.sRGBEncoding;
  const [rc, rg] = canvas(); { const img = rg.createImageData(N, N), d = img.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = 150 + fbm(x / 120, y / 120, 4) * 45; const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } rg.putImageData(img, 0, 0); }
  const rmap = new T.CanvasTexture(rc); rmap.wrapS = rmap.wrapT = T.RepeatWrapping;

  // ── THE FOLLOWER: its own model, as the game's sheets have it
  EL = { color: job.color }; setElementColour(job.color);
  const B = FORMS2[job.form] ? FORMS2[job.form].build() : FORMS[job.form].build();
  if (B.update) { try { B.update(0.6, 0); } catch (e) {} }
  const S = new T.Scene(); S.background = new T.Color(lin(0xe9e6e1)); S.environment = env;
  const F = new T.Group(); F.add(B.g); F.rotation.y = TURN * Math.PI / 180; S.add(F); F.updateMatrixWorld(true);

  // ── THE CLAY PASS
  const box0 = new T.Box3().setFromObject(B.g), size0 = box0.getSize(new T.Vector3()).length();
  const clays = new Map(), lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
  function clayOf(c0) {   // the part's own colour, into clay's range (stored colours are linear, as the game draws them)
    const hsl = {}; c0.getHSL(hsl); const l = Math.min(.82, Math.max(hsl.l, .2)), s = Math.min(.8, hsl.s * .9);   // the dark metals lifted to a mid clay; the rest keeps its colour
    const key = Math.round(hsl.h * 60) + ',' + Math.round(s * 20) + ',' + Math.round(l * 20); if (clays.has(key)) return clays.get(key);
    const m = new T.MeshPhysicalMaterial({ color: new T.Color().setHSL(hsl.h, s, l), map: cmap, bumpMap: bump, bumpScale: .0055 * (1 + ABSTRACT * .6), roughnessMap: rmap,
      roughness: .85, metalness: 0, clearcoat: .08, clearcoatRoughness: .5, sheen: lin(0x5a5048), envMapIntensity: .45 }); clays.set(key, m); return m;
  }
  const avgs = new Map(), avg = tx => { if (avgs.has(tx)) return avgs.get(tx); let c = new T.Color(1, 1, 1);
    try { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d'); x.drawImage(tx.image, 0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data;
      c = new T.Color(d[0] / 255, d[1] / 255, d[2] / 255); if (tx.encoding === T.sRGBEncoding) c.convertSRGBToLinear(); } catch (e) {} avgs.set(tx, c); return c; };
  const bead = c => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .85, roughness: .45, bumpMap: bump, bumpScale: .002, toneMapped: false });
  const plastic = c => new T.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: .18, roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .08,
    transparent: true, opacity: .62, envMapIntensity: 1.6, depthWrite: false });
  // one smooth field for every vertex, in the model's own space: parts that touch stay touching, and no seam tears
  const amp = size0 * (.004 + ABSTRACT * .010), fq = 2.2 / Math.max(.5, size0 * .4);
  const push = (g, mw) => { const p = g.attributes.position, v = new T.Vector3(), w = new T.Vector3(), inv = new T.Matrix4().copy(mw).invert(), d = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); w.copy(v).applyMatrix4(mw);
      d.set(fbm(w.x * fq, w.y * fq, w.z * fq), fbm(w.x * fq + 17, w.y * fq, w.z * fq), fbm(w.x * fq, w.y * fq + 31, w.z * fq)).multiplyScalar(amp);
      w.add(d).applyMatrix4(inv); p.setXYZ(i, w.x, w.y, w.z); } g.computeVertexNormals(); };
  function roundBox(gp) {   // a plain box rebuilt as a rounded clay block of the same size
    const w = gp.width, h = gp.height, d = gp.depth, r = Math.min(w, h, d) * (.18 + ABSTRACT * .27), g = new T.BoxGeometry(w, h, d, 12, 12, 12), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-(w / 2 - r), Math.min(w / 2 - r, v.x)), Math.max(-(h / 2 - r), Math.min(h / 2 - r, v.y)), Math.max(-(d / 2 - r), Math.min(d / 2 - r, v.z)));
      n.subVectors(v, c); if (n.lengthSq() > 0) n.normalize(); v.copy(c).addScaledVector(n, r); p.setXYZ(i, v.x, v.y, v.z); }
    g.userData.weld = true; return g; }
  function weld(g) { const p = g.attributes.position, nm = g.attributes.normal, mp = new Map(); for (let i = 0; i < p.count; i++) { const kk = p.getX(i).toFixed(4) + ',' + p.getY(i).toFixed(4) + ',' + p.getZ(i).toFixed(4); let a = mp.get(kk); if (!a) { a = [0, 0, 0, []]; mp.set(kk, a); } a[0] += nm.getX(i); a[1] += nm.getY(i); a[2] += nm.getZ(i); a[3].push(i); }
    for (const a of mp.values()) { const l = Math.hypot(a[0], a[1], a[2]) || 1; for (const i of a[3]) nm.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } nm.needsUpdate = true; }
  const tiny = size0 * ABSTRACT * .035, drop = [];
  B.g.traverse(o => {
    if (o.isLine || o.isLineSegments || o.isSprite || o.isPoints) { drop.push(o); return; }
    if (o.isLight) { o.intensity *= .35; return; }
    if (!o.isMesh || !o.visible) return;
    const m0 = Array.isArray(o.material) ? o.material[0] : o.material, c0 = (m0.color || new T.Color(1, 1, 1)).clone();
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const ws = o.getWorldScale(new T.Vector3()), rad = o.geometry.boundingSphere.radius * Math.max(ws.x, ws.y, ws.z);
    if (o.userData && o.userData.ground) { drop.push(o); return; }   // pools painted on the floor
    if (m0.isMeshBasicMaterial || m0.isSpriteMaterial) {          // light: a glowing bead when solid, left out when a halo
      if (m0.transparent && (m0.blending === T.AdditiveBlending || m0.opacity < .8)) { drop.push(o); return; }
      if (lum(c0) < .05 && !m0.vertexColors) { o.material = clayOf(c0); return; }
      const m = m0.clone(); m.toneMapped = false; m.color.multiplyScalar(.8); o.material = m; o.castShadow = false; return; }
    const em = m0.emissive ? lum(m0.emissive) * (m0.emissiveIntensity ?? 1) : 0;
    const glassy = m0 === M.crystal || (m0.transparent && m0.opacity < .9) || m0.transmission > 0;
    if (rad < tiny && !glassy) { drop.push(o); return; }
    let g = o.geometry;
    if (g.type === 'BoxGeometry' && g.parameters) g = roundBox(g.parameters);
    else { g = g.clone(); if ((g.type === 'CylinderGeometry' || g.type === 'ConeGeometry') && g.parameters && g.parameters.radialSegments < 16 && !glassy)
      g = new T[g.type](...(g.type === 'ConeGeometry' ? [g.parameters.radius, g.parameters.height, 24, 2] : [g.parameters.radiusTop, g.parameters.radiusBottom, g.parameters.height, 24, 2])); }
    if (!glassy) { push(g, o.matrixWorld); if (g.userData.weld) weld(g); }
    o.geometry = g;
    if (glassy) { o.material = plastic(m0.emissive && lum(m0.emissive) > lum(c0) ? m0.emissive.clone() : c0); o.castShadow = false; o.receiveShadow = false; }
    else if (em > .25) { o.material = bead((m0.emissive || c0).clone()); o.castShadow = false; }
    else if (m0.vertexColors && g.attributes.color) { const m = clayOf(new T.Color(1, 1, 1)).clone(); m.vertexColors = true; o.material = m; o.castShadow = o.receiveShadow = true; }
    else { o.material = clayOf(m0.map ? c0.multiply(avg(m0.map)) : c0); o.castShadow = o.receiveShadow = true; }
  });
  drop.forEach(o => o.parent && o.parent.remove(o));

  // ── STAND IT ON THE TABLE AND LIGHT IT AS THE PLAYER IS
  F.updateMatrixWorld(true); const box = new T.Box3().setFromObject(F); F.position.y -= box.min.y; F.position.x -= (box.min.x + box.max.x) / 2; F.position.z -= (box.min.z + box.max.z) / 2;
  F.updateMatrixWorld(true); box.setFromObject(F); const sz = box.getSize(new T.Vector3()), ctr = box.getCenter(new T.Vector3()), big = Math.max(sz.x, sz.y, sz.z);
  const tbl = new T.Mesh(new T.PlaneGeometry(40 * big, 40 * big), new T.MeshStandardMaterial({ color: lin(0xd9d5cf), roughness: .95, bumpMap: bump.clone(), bumpScale: .002 }));
  tbl.material.bumpMap.needsUpdate = true; tbl.material.bumpMap.repeat.set(8, 8); tbl.rotation.x = -Math.PI / 2; tbl.receiveShadow = true; S.add(tbl);
  const wall = new T.Mesh(new T.PlaneGeometry(60 * big, 30 * big), new T.MeshStandardMaterial({ color: lin(0xeee9e2), roughness: 1 })); wall.position.set(0, 10 * big / 2.4, -9 * big / 2.4); S.add(wall);
  S.add(new T.HemisphereLight(0xfffaf2, 0xb3a998, .55));
  const k = big / 2.4, key = new T.DirectionalLight(0xfff3e4, 1.3); key.position.set(-4 * k, 7 * k, 5 * k); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 14;
  Object.assign(key.shadow.camera, { left: -3.4 * k, right: 3.4 * k, top: 3.4 * k, bottom: -3.4 * k, near: .1, far: 30 * k }); key.shadow.bias = -.0004; key.shadow.normalBias = .02 * k; S.add(key);
  const rim = new T.DirectionalLight(0xffe6c8, .55); rim.position.set(5, 4, -5); S.add(rim);
  const fill = new T.DirectionalLight(0xe8eefc, .28); fill.position.set(6, 2, 6); S.add(fill);
  // the player's camera, at the same angles, backed off to fit this follower
  const fov = VIEW === 'f' ? 26 : 28, cam = new T.PerspectiveCamera(fov, W / H, .1 * Math.max(.5, k), 60 * Math.max(1, k));
  const look = new T.Vector3(0, ctr.y * .95, 0), dir = (VIEW === 'f' ? new T.Vector3(.35, .32, 6.2) : new T.Vector3(3.2, .82, 5.0)).normalize();
  const dist = (Math.max(sz.y, Math.hypot(sz.x, sz.z) * .5) * .62) / Math.tan(fov * Math.PI / 360) + Math.max(sz.x, sz.z) * .4;
  cam.position.copy(look).addScaledVector(dir, dist); cam.lookAt(look);
  const composer = new T.EffectComposer(R); composer.addPass(new T.RenderPass(S, cam));
  const ao = new T.SSAOPass(S, cam, W, H); ao.kernelRadius = .12 * k; ao.minDistance = .0005; ao.maxDistance = .015; composer.addPass(ao);
  const bk = new T.BokehPass(S, cam, { focus: dist - Math.max(sz.x, sz.z) * .35, aperture: .0016 / k, maxblur: .012, width: W, height: H }); composer.addPass(bk);
  composer.render();
  return R.domElement.toDataURL('image/jpeg', .9);
};
</script></body></html>`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'clay-')), file = path.join(tmp, 'clay.html'); fs.writeFileSync(file, page);
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  for (const job of jobs) for (const view of opt.front ? ['q', 'f'] : ['q']) {
    const p = await browser.newPage({ viewport: { width: 1200, height: 900 } }); p.on('pageerror', e => console.log('  page error:', e.message));
    await p.goto('file://' + file); await p.waitForFunction(() => window.__clay, null, { timeout: 60000 });
    const url = await p.evaluate(([j, v, a, t]) => window.__clay(j, v, a, t), [job, view, ABSTRACT, TURN]);
    const out = path.join(OUT, job.id + '-clay' + (view === 'f' ? '-front' : '') + '.jpg'); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log(job.id, '(No. ' + job.form + ')', '->', path.relative(process.cwd(), out)); await p.close();
  }
  await browser.close(); fs.rmSync(tmp, { recursive: true, force: true });
})().catch(e => { console.error(e); process.exit(1); });
