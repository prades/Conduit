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
// Each follower's touch-ups from its interview are claypass.js's TOUCH (docs/CLAY-STYLE.md §8.1): the owner's answers, so a re-run draws the same picture,
// and the game's ?clay the same body.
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
<script src="file://${path.join(__dirname, 'claypass.js')}"></script>
<script>
window.__clay = function (job, VIEW, ABSTRACT, TURN) {
  const W = 1200, H = 900;
  ${modelCode}
  const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H);
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .95; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  document.body.innerHTML = ''; document.body.appendChild(R.domElement);
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const ec = document.createElement('canvas'); ec.width = 1024; ec.height = 512; { const g = ec.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#fbf8f2'); gr.addColorStop(.55, '#ddd6cb'); gr.addColorStop(1, '#9b948a'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#ffffff'; g.fillRect(260, 90, 300, 190); }
  const et = new T.CanvasTexture(ec); et.mapping = T.EquirectangularReflectionMapping; et.encoding = T.sRGBEncoding; const env = new T.PMREMGenerator(R).fromEquirectangular(et).texture;
  // ── THE FOLLOWER: its own model, as the game's sheets have it, made clay by the clay pass (claypass.js, the same code the game's ?clay uses)
  EL = { color: job.color }; setElementColour(job.color);
  const K = clayKit(T, { N: 1024, M }), touch = K.TOUCH[job.id] || {}, build = () => FORMS2[job.form] ? FORMS2[job.form].build() : FORMS[job.form].build();
  if (job.list) { const B = build(), out = []; let i = 0; B.g.updateMatrixWorld(true); B.g.traverse(o => { if (!(o.isMesh || o.isLine || o.isSprite || o.isPoints)) return; const m = Array.isArray(o.material) ? o.material[0] : o.material, bb = new T.Box3().setFromObject(o), z = bb.getSize(new T.Vector3());
      out.push([i++, o.type, o.geometry.type, m.type, m.color ? '#' + m.color.getHexString() : '', m.transparent ? 'transparent ' + m.opacity : '', m.flatShading ? 'flat' : '', 'size ' + [z.x, z.y, z.z].map(v => v.toFixed(2)).join('x')].filter(Boolean).join(' ')); }); return out.join(String.fromCharCode(10)); }
  const B = K.form(job.id, build, ABSTRACT, true);
  if (job.t != null && B.update) B.update(job.t, 0);   // --t: a moment of its moves (the cube's cables)   // any follower: one with no touch-ups gets the plain pass
  const S = new T.Scene(); S.background = new T.Color(lin(0xe9e6e1)); S.environment = env;
  const F = new T.Group(); F.add(B.g); F.rotation.y = TURN * Math.PI / 180; S.add(F); F.updateMatrixWorld(true);
  const bump = K.bump;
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
  const look = new T.Vector3(0, ctr.y * .95, 0), dir = (VIEW === 'f' ? new T.Vector3(.35, .32, 6.2) : new T.Vector3(3.2, .82, 5.0)); if (touch.high) dir.y += touch.high * (VIEW === 'f' ? 3 : 3.4); dir.normalize();   // high: a flat follower seen from higher up
  const dist = (Math.max(sz.y, Math.hypot(sz.x, sz.z) * .5) * .62) / Math.tan(fov * Math.PI / 360) + Math.max(sz.x, sz.z) * .4;
  const zoom = touch.zoom || 1; cam.position.copy(look).addScaledVector(dir, dist / zoom); cam.lookAt(look);   // zoom: closer for a low, wide follower
  const composer = new T.EffectComposer(R); composer.addPass(new T.RenderPass(S, cam));
  const ao = new T.SSAOPass(S, cam, W, H); ao.kernelRadius = .12 * k; ao.minDistance = touch.aoMin || .0005;   ao.maxDistance = .015; if (!job.noao) composer.addPass(ao);   // aoMin: contact shadows skip a surface this close (flat parts lying on the table)
  const bk = new T.BokehPass(S, cam, { focus: dist / zoom - Math.max(sz.x, sz.z) * .35, aperture: .0016 / k, maxblur: .012, width: W, height: H }); composer.addPass(bk);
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
    const ab = opt.abstract != null ? ABSTRACT : null;   // null: the follower's own setting (claypass.js TOUCH), else 0.5
    const url = await p.evaluate(([j, v, a, t]) => window.__clay(j, v, a, t), [Object.assign({}, job, { list: !!opt.list, noao: !!opt.noao, t: opt.t != null ? +opt.t : null }), view, ab, TURN]);
    if (opt.list) { console.log(job.id + ' (No. ' + job.form + '), its parts:\n' + url); await p.close(); break; }   // --list: every part of the model, to name in a touch-up
    const out = path.join(OUT, job.id + '-clay' + (view === 'f' ? '-front' : '') + '.jpg'); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log(job.id, '(No. ' + job.form + ')', '->', path.relative(process.cwd(), out)); await p.close();
  }
  await browser.close(); fs.rmSync(tmp, { recursive: true, force: true });
})().catch(e => { console.error(e); process.exit(1); });
