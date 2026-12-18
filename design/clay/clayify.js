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
// Each follower's touch-ups from its interview (docs/CLAY-STYLE.md §8.1): the owner's answers, so a re-run draws the same picture.
// abstract: how abstract (the owner's pick for that follower); a command-line --abstract still wins.
const TOUCH = {
  // the owner, 2026-12-18: "DUSTJAW: most abstract"; "keep pink-brown", "rubble: clay lumps", "mouth: dark clay" (as the tool does);
  // then, of the first clay draft: "Longer and equal width all around" (how much longer, 30%, is the agent's, proposed);
  // of the second: "Skinnier and dirt more irregular" (how skinny, 0.7 of the width, and how irregular, the agent's, proposed);
  // of the third: "Smaller", the worm shorter ("DUSTJAW: worm shorter"): 10% longer than the game's model, not 30% (the agent's, proposed).
  // tube: its body is rings of 32 points, 77 of them up to where the tip rounds (forms44.js, No. 952): every ring the same width, the trunk stretched.
  // the owner, 2026-12-18: "ADOBE: keep grey", "ADOBE light: amber glass", its shape "Straighter, no marshmallow shoes one straight stack", its feet "One structure, like
  // Eiffel Tower of stone, thickkkkk". Its shape is changed, so it is drawn by its own builder in this file (adobeClay), not from forms44.js; its sizes are the
  // game model's where they still apply, the legs, the band over them and the straight taper the agent's, proposed.
  adobe: { build: 'adobe' },
  // the owner, 2026-12-18: "DUST FEELER: black clay", "fine bristles", its mounds "as drafted", "as drafted" (the middle setting); "DUST FEELER: approved"
  dustfeeler: { abstract: 0.5 },
  // the owner, 2026-12-18: "HYDRA STONE: blue clay", "real bubbles" (its foam), "plastic crystal", "most abstract".
  // bubbles: its white foam parts become clusters of clear water bubbles (how many and how big, the agent's, proposed);
  // then, of the first draft: "The bubbles look like Clay and they should have blue colored balls of bubbles that are half sunken into a white froth":
  // the foam stays as a white froth, and blue, clear, glossy bubbles sit half sunk into its surface.
  hydrastone: { abstract: 1, bubbles: true, crystals: true, drop: ['#9fd2ff'], plain: true, aoMin: .0025, zoom: 1, high: 1, starfish: { color: '#1a4fa8', arms: 3, swirl: 3.4, narrow: 6, rest: ['#eef8ff'], lift: ['#0b33e8'], jelly: true, blob: .08 } },
  // of the sixth: "Shape is right, but it needs to look more like water or amoeba": jelly, the starfish glossy see-through blue like water; blob, its edge a little uneven, as an amoeba's
  // of the fifth: "Make the froth layer clearly rested above the body": rest, each froth part lifted to sit on the starfish's surface; lift, the crystals raised with it   // (aoMin: the limbs lie on the table, and its contact shadow made them darker than the body)   // of the second draft: "Weird lines in there that are greyish remove them": its three foam streaks (#9fd2ff) left out;
  // of the fourth: "Make it one swirling starfish sort shape": starfish, its body and limbs (#1a4fa8) one piece, a low dome with three arms swept round in a swirl
  // (three as its limbs were; the sizes and the swirl the agent's, proposed).
  // of the third: "The strands coming out as limbs make them match the body water color": plain, each part one colour (the per-point shading the limbs carry is not kept)   // crystals: its faceted parts are plastic crystal (not rounded into lumps)
  dustjaw: { abstract: 1, tube: { ring: 32, body: 77, longer: 0.1, width: 0.7 }, lumps: 1 },
};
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

  function lumpBox(w, h, d, r, seg, o) { o = o || {}; const g = new T.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r, s = o.seed || 0;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-ix, Math.min(ix, v.x)), Math.max(-iy, Math.min(iy, v.y)), Math.max(-iz, Math.min(iz, v.z))); n.subVectors(v, c); if (n.lengthSq() > 0) n.normalize(); v.copy(c).addScaledVector(n, r);
      v.addScaledVector(n, fbm(v.x * (o.freq || 1.3) + s, v.y * (o.freq || 1.3) + s * 2, v.z * (o.freq || 1.3) + s * 3) * (o.amp || 0)); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); weld(g); return g; }
  // ── ADOBE, rebuilt in clay by the owner's words (TOUCH.adobe): one straight stack of grey bricks on four thick legs, an amber glass core inside
  function adobeClay() {
    const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(2.1);
    const CH = .135, J = .02, bh = CH - J, TH = .13, LEG = .3, NL = 3, NB = 6;      // a course; the gap; a brick's height; a wall's thickness; a leg's width; leg courses; body courses
    const W0 = .6, W1 = .44, W2 = .31;                                              // half-widths: the legs' feet, the band over them, the top
    const greys = [0x9b9b98, 0x8e8f8d, 0x83868b].map(c => clayOf(lin(c))), pale = clayOf(lin(0xd2ccc0));
    const bk = (lx, ly, lz, x, y, z, m) => { const me = new T.Mesh(lumpBox(lx, ly, lz, .012, 6, { amp: .002, freq: 9, seed: (x * 31 + y * 17 + z * 7) % 5 }), m || greys[Math.abs(Math.round(x * 41 + y * 29 + z * 13)) % 3]);
      me.position.set(x, y, z); me.rotation.y = .015 * Math.sin(x * 50 + y * 70); me.castShadow = me.receiveShadow = true; me.userData.done = true; b.add(me); return me; };
    const yOf = k => (k + .5) * CH;
    // the legs: one square brick a course at each corner, stepping in as they rise (splayed out at the foot, as the Eiffel Tower's)
    for (let k = 0; k < NL; k++) { const w = W0 + (W1 - W0) * (k / NL), c = w - LEG / 2; for (const sx of [-1, 1]) for (const sz of [-1, 1]) bk(LEG - J, bh, LEG - J, sx * c, yOf(k), sz * c); }
    // a ring course: front and back walls run corner to corner on even courses, the sides on odd ones, so the corners lock
    const ring = (k, w, skip) => { const y = yOf(k), full = k % 2 === 0, o = w - TH / 2;
      for (const s of [-1, 1]) { const n = 3, L = 2 * w / n; for (let i = 0; i < n; i++) { const a = -w + (i + .5) * L; full ? bk(L - J, bh, TH, a, y, s * o) : bk(TH, bh, L - J, s * o, y, a); }
        const span = 2 * (w - TH), m = 2, L2 = span / m; for (let i = 0; i < m; i++) { const a = -span / 2 + (i + .5) * L2; if (skip && skip(s, i, full)) continue; full ? bk(TH, bh, L2 - J, s * o, y, a) : bk(L2 - J, bh, TH, a, y, s * o); } } };
    ring(NL, W1);                                                                    // the band over the legs: the whole stack stands on it
    let PX = 0, PL = 0;
    for (let k = 1; k <= NB; k++) { const w = W1 + (W2 - W1) * (k / NB);              // the body: straight, stepping in a little each course
      ring(NL + k, w, k === 4 ? (s, i, full) => { if (!full && s === 1 && i === 1) { PL = 2 * (w - TH) / 2; PX = w; return true; } return false; } : null); }
    // the pale brick standing a little out of its face, fourth body course (a course whose front is two bricks), right of the middle as you face it
    { const k = NL + 4, w = W1 + (W2 - W1) * (4 / NB), span = 2 * (w - TH), a = span / 4; bk(PL - J - .01, bh - .015, TH + .05, a, yOf(k), w - TH / 2 + .05, pale); }
    // the top: four bricks round a small gap, its light coming up it
    { const k = NL + NB + 1, w = W2, e = .05, y = yOf(k), A = w + e - J, B2 = w - e - J, c1 = (w - e) / 2, c2 = (w + e) / 2;
      bk(A, bh, B2, -c1, y, -c2); bk(B2, bh, A, c2, y, -c1); bk(A, bh, B2, c1, y, c2); bk(B2, bh, A, -c2, y, c1); }
    // the core: amber glass filling the inside, lit from within; its light shows between the bricks, up the top's gap and under the legs
    const amber = new T.MeshPhysicalMaterial({ color: lin(0xc9731a), emissive: lin(0xff8a1e), emissiveIntensity: .55, roughness: .06, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.5 });
    const y0 = yOf(NL) - CH / 2, y1 = yOf(NL + NB) + CH / 2 - .01, wi = W1 - TH - .005, wt = W2 + (W1 - W2) / NB - TH - .005;
    const core = new T.Mesh(new T.CylinderGeometry(wt * Math.SQRT2, wi * Math.SQRT2, y1 - y0, 4, 1), amber); core.rotation.y = Math.PI / 4; core.position.y = (y0 + y1) / 2; core.userData.done = true; b.add(core);
    const under = new T.Mesh(lumpBox(2 * (W1 - LEG) + .04, .05, 2 * (W1 - LEG) + .04, .02, 6, {}), amber); under.position.y = y0 - .01; under.userData.done = true; b.add(under);
    const L = new T.PointLight(0xff9a3a, 1.6, 2.6, 2); L.position.set(0, (y0 + y1) / 2 * 2.1, 0); g.add(L);
    const L2 = new T.PointLight(0xffa040, 1.1, 1.6, 2); L2.position.set(0, (y0 - .05) * 2.1, 0); g.add(L2);
    return { g, b, update() {} };
  }
  // ── THE FOLLOWER: its own model, as the game's sheets have it
  EL = { color: job.color }; setElementColour(job.color);
  const B = job.touch && job.touch.build === 'adobe' ? adobeClay() : FORMS2[job.form] ? FORMS2[job.form].build() : FORMS[job.form].build();
  if (B.update) { try { B.update(0.6, 0); } catch (e) {} }
  const S = new T.Scene(); S.background = new T.Color(lin(0xe9e6e1)); S.environment = env;
  const F = new T.Group(); F.add(B.g); F.rotation.y = TURN * Math.PI / 180; S.add(F); F.updateMatrixWorld(true);

  if (job.list) { const out = []; let i = 0; B.g.traverse(o => { if (!(o.isMesh || o.isLine || o.isSprite || o.isPoints)) return; const m = Array.isArray(o.material) ? o.material[0] : o.material, bb = new T.Box3().setFromObject(o), z = bb.getSize(new T.Vector3());
      out.push([i++, o.type, o.geometry.type, m.type, m.color ? '#' + m.color.getHexString() : '', m.transparent ? 'transparent ' + m.opacity : '', m.flatShading ? 'flat' : '', 'size ' + [z.x, z.y, z.z].map(v => v.toFixed(2)).join('x')].filter(Boolean).join(' ')); }); return out.join(String.fromCharCode(10)); }
  // touch-up "starfish": the parts of one colour (a body and its limbs) replaced by one piece: a low dome whose arms sweep round it in a swirl
  if (job.touch && job.touch.starfish) { const sf = job.touch.starfish, parts = [], box = new T.Box3(); let core = null; B.g.updateMatrixWorld(true);
    B.g.traverse(o => { if (o.isMesh && o.material.color && '#' + o.material.color.getHexString() === sf.color) { parts.push(o); box.union(new T.Box3().setFromObject(o));
      if (o.geometry.type === 'SphereGeometry' && (!core || new T.Box3().setFromObject(o).getSize(new T.Vector3()).x > new T.Box3().setFromObject(core).getSize(new T.Vector3()).x)) core = o; } });
    const cb = new T.Box3().setFromObject(core), c = cb.getCenter(new T.Vector3()), cs = cb.getSize(new T.Vector3()), r0 = Math.max(cs.x, cs.z) * .3, H = cs.y * .95, yb = cb.min.y;
    let rt = 0; for (const q of [box.min, box.max]) rt = Math.max(rt, Math.abs(q.x - c.x), Math.abs(q.z - c.z)); rt *= .92;
    const NU = 48, NP = 240, P = [], I = [], A = sf.arms || 3, SW = sf.swirl || 1.5, T0 = H * .32, LP = sf.narrow || 3;
    for (let i = 0; i <= NU; i++) { const u = i / NU; for (let j = 0; j < NP; j++) { const ph = j / NP * TAU, lobe = Math.pow(.5 + .5 * Math.cos(A * ph), LP), R = (r0 + (rt - r0) * lobe) * (1 + (sf.blob || 0) * fbm(Math.cos(ph) * 1.8 + 3, Math.sin(ph) * 1.8, u * .8)), a = ph + SW * Math.pow(u, 1.6);
      const d = u * R, y = yb + H * .9 * Math.pow(Math.max(0, 1 - (d / r0) * (d / r0)), .8) + T0 * Math.pow(Math.max(0, 1 - Math.pow(u, 3)), .5);   // a low dome in the middle, the arms flat plates thinning to their tips
      P.push(c.x + u * R * Math.cos(a), y, c.z + u * R * Math.sin(a)); } }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NP; j++) { const a = i * NP + j, b2 = i * NP + (j + 1) % NP; I.push(a, b2, a + NP, b2, b2 + NP, a + NP); }
    const bc = P.length / 3; P.push(c.x, yb, c.z); for (let j = 0; j < NP; j++) I.push(bc, NU * NP + j, NU * NP + (j + 1) % NP);   // its flat underside
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
    const star = new T.Mesh(geo, new T.MeshStandardMaterial({ color: new T.Color(sf.color) })); if (sf.jelly) star.userData.jelly = true; parts.forEach(o => o.parent.remove(o)); B.g.add(star); B.g.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(B.g.matrixWorld).invert(); geo.applyMatrix4(inv); geo.computeVertexNormals(); B.g.updateMatrixWorld(true);
    // rest: parts of these colours lifted so each sits on the new surface (a little sunk in); lift: parts raised as much as the biggest of them
    const hex = o => o.isMesh && o.material.color ? '#' + o.material.color.getHexString() : '', rs = [], ls = [], rc = new T.Raycaster(); let big = 0, bigLift = 0;
    B.g.traverse(o => { if ((sf.rest || []).includes(hex(o))) rs.push(o); else if ((sf.lift || []).includes(hex(o))) ls.push(o); });
    for (const o of rs) { const bb = new T.Box3().setFromObject(o), ct = bb.getCenter(new T.Vector3()); rc.set(new T.Vector3(ct.x, bb.max.y + 5, ct.z), new T.Vector3(0, -1, 0)); const h = rc.intersectObject(star)[0]; if (!h) continue;
      const dy = Math.max(0, h.point.y - (bb.min.y + (bb.max.y - bb.min.y) * .2)), sz = bb.getSize(new T.Vector3()).x; const w = o.getWorldPosition(new T.Vector3()); w.y += dy; o.position.copy(o.parent.worldToLocal(w)); o.updateMatrixWorld(true);
      if (sz > big) { big = sz; bigLift = dy; } }
    for (const o of ls) { const w = o.getWorldPosition(new T.Vector3()); w.y += bigLift; o.position.copy(o.parent.worldToLocal(w)); o.updateMatrixWorld(true); } }
  // ── THE CLAY PASS
  const box0 = new T.Box3().setFromObject(B.g), size0 = box0.getSize(new T.Vector3()).length();
  const lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
  function clayOf(c0) {   // the part's own colour, into clay's range (stored colours are linear, as the game draws them)
    const hsl = {}; c0.getHSL(hsl); const l = Math.min(.82, Math.max(hsl.l, .2)), s = Math.min(.8, hsl.s * .9);   // the dark metals lifted to a mid clay; the rest keeps its colour
    const key = Math.round(hsl.h * 60) + ',' + Math.round(s * 20) + ',' + Math.round(l * 20); const clays = clayOf.cache || (clayOf.cache = new Map()); if (clays.has(key)) return clays.get(key);
    const m = new T.MeshPhysicalMaterial({ color: new T.Color().setHSL(hsl.h, s, l), map: cmap, bumpMap: bump, bumpScale: .0055 * (1 + ABSTRACT * .6), roughnessMap: rmap,
      roughness: .85, metalness: 0, clearcoat: .08, clearcoatRoughness: .5, sheen: lin(0x5a5048), envMapIntensity: .45 }); clays.set(key, m); return m;
  }
  const avgs = new Map(), avg = tx => { if (avgs.has(tx)) return avgs.get(tx); let c = new T.Color(1, 1, 1);
    try { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d'); x.drawImage(tx.image, 0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data;
      c = new T.Color(d[0] / 255, d[1] / 255, d[2] / 255); if (tx.encoding === T.sRGBEncoding) c.convertSRGBToLinear(); } catch (e) {} avgs.set(tx, c); return c; };
  const bead = c => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .85, roughness: .45, bumpMap: bump, bumpScale: .002, toneMapped: false });
  const plastic = c => new T.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: .18, roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .08,
    transparent: true, opacity: job.touch && job.touch.crystals ? .8 : .62, envMapIntensity: 1.6, depthWrite: false });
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
  // From 0.7 up: dense surfaces are relaxed (fine ridges and painted stripes smoothed away, Taubin's way, so they do not shrink),
  // and faceted pieces (rocks, gems that are not crystals) become round lumps the size of the piece.
  function relax(g, n) { const p = g.attributes.position, col = g.attributes.color, key = new Map(), id = new Int32Array(p.count); let u = 0;
    for (let i = 0; i < p.count; i++) { const kk = p.getX(i).toFixed(4) + ',' + p.getY(i).toFixed(4) + ',' + p.getZ(i).toFixed(4); if (!key.has(kk)) key.set(kk, u++); id[i] = key.get(kk); }
    const nb = Array.from({ length: u }, () => new Set()), ix = g.index ? g.index.array : null, nt = ix ? ix.length : p.count;
    for (let t = 0; t < nt; t += 3) { const a = id[ix ? ix[t] : t], b = id[ix ? ix[t + 1] : t + 1], c = id[ix ? ix[t + 2] : t + 2]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
    const P = new Float32Array(u * 3), C = col ? new Float32Array(u * 3) : null; for (let i = 0; i < p.count; i++) { P.set([p.getX(i), p.getY(i), p.getZ(i)], id[i] * 3); if (C) C.set([col.getX(i), col.getY(i), col.getZ(i)], id[i] * 3); }
    const step = (A, f) => { const B = A.slice(); for (let v = 0; v < u; v++) { if (!nb[v].size) continue; let x = 0, y = 0, z = 0; for (const w of nb[v]) { x += A[w * 3]; y += A[w * 3 + 1]; z += A[w * 3 + 2]; } const k = nb[v].size;
      B[v * 3] += f * (x / k - A[v * 3]); B[v * 3 + 1] += f * (y / k - A[v * 3 + 1]); B[v * 3 + 2] += f * (z / k - A[v * 3 + 2]); } A.set(B); };
    for (let r = 0; r < n; r++) { step(P, .5); step(P, -.53); if (C) step(C, .5); }
    for (let i = 0; i < p.count; i++) { p.setXYZ(i, P[id[i] * 3], P[id[i] * 3 + 1], P[id[i] * 3 + 2]); if (C) col.setXYZ(i, C[id[i] * 3], C[id[i] * 3 + 1], C[id[i] * 3 + 2]); }
    if (col) col.needsUpdate = true; g.userData.weld = true; }
  // touch-up "lumps" (0 to 1): each lump knobbly and squashed its own way, as torn-off bits of clay are
  let lumpN = 0; function lump(g) { g.computeBoundingBox(); const bb = g.boundingBox, c = bb.getCenter(new T.Vector3()), d = bb.getSize(new T.Vector3()), irr = (job.touch && job.touch.lumps) || 0;
    const s = new T.SphereGeometry(.5, 32, 24), k = ++lumpN * 7.31;
    if (irr) { const p = s.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
      v.multiplyScalar(1 + irr * (.42 * fbm(v.x * 2.6 + k, v.y * 2.6, v.z * 2.6 - k) + .14 * fbm(v.x * 7 - k, v.y * 7 + k, v.z * 7))); if (v.y < -.2) v.y = -.2 - (v.y + .2) * .35; p.setXYZ(i, v.x, v.y, v.z); }
      s.scale(1 + irr * .35 * Math.sin(k), 1 - irr * .25 * Math.abs(Math.cos(k * 1.7)), 1 + irr * .3 * Math.cos(k * 2.3)); s.computeVertexNormals(); }
    s.scale(d.x * .92, d.y * .92, d.z * .92); s.translate(c.x, c.y, c.z); s.userData.weld = true; return s; }
  const FACETED = { IcosahedronGeometry: 1, DodecahedronGeometry: 1, OctahedronGeometry: 1, TetrahedronGeometry: 1, PolyhedronGeometry: 1 };
  const tiny = size0 * ABSTRACT * .035, drop = [];
  // touch-up "tube": a body made of rings (the largest mesh with ring * n points), made one width and stretched (job.touch.tube)
  function tube(g, o) { const p = g.attributes.position, M = o.ring, NRg = p.count / M, KB = o.body - 1, C = [], R = [];
    for (let i = 0; i < NRg; i++) { const c = new T.Vector3(); for (let j = 0; j < M; j++) c.add(new T.Vector3().fromBufferAttribute(p, i * M + j)); c.multiplyScalar(1 / M); C.push(c);
      let r = 0; for (let j = 0; j < M; j++) r += new T.Vector3().fromBufferAttribute(p, i * M + j).distanceTo(c); R.push(r / M); }
    let Rm = 0; for (let i = 0; i <= KB; i++) Rm += R[i]; Rm *= (o.width || 1) / (KB + 1); const kTip = Rm / R[KB];
    let y0 = Infinity, y1 = -Infinity; for (let i = 0; i <= KB; i++) { y0 = Math.min(y0, C[i].y); y1 = Math.max(y1, C[i].y); } const dyMax = (o.longer || 0) * (y1 - y0);
    const v = new T.Vector3(); for (let i = 0; i < NRg; i++) { const s = Math.min(1, i / KB), want = i <= KB ? Rm : R[i] * kTip, f = R[i] > 1e-6 ? want / R[i] : 1, dy = dyMax * sm(Math.min(1, s / .55));
      for (let j = 0; j < M; j++) { v.fromBufferAttribute(p, i * M + j).sub(C[i]).multiplyScalar(f).add(C[i]); v.y += dy; p.setXYZ(i * M + j, v.x, v.y, v.z); } }
    p.needsUpdate = true; }
  // touch-up "bubbles": a white foam part becomes a cluster of clear water bubbles over where it was (the real accessory, water)
  const water = new T.MeshPhysicalMaterial({ color: lin(0x2a78e4), emissive: lin(0x0b3a8c), emissiveIntensity: .35, roughness: .02, metalness: 0, clearcoat: 1, clearcoatRoughness: .01, reflectivity: 1,
    transparent: true, opacity: .78, envMapIntensity: 3, depthWrite: false });
  const froth = new T.MeshPhysicalMaterial({ color: lin(0xf4f7fa), map: cmap, bumpMap: bump, bumpScale: .008, roughness: .55, metalness: 0, clearcoat: .35, clearcoatRoughness: .3, sheen: lin(0xdfe8f2), envMapIntensity: .7 });
  const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0);
  let bubbleN = 0; function bubbles(o) { const bb = new T.Box3().setFromObject(o), sz = bb.getSize(new T.Vector3()), n = Math.max(3, Math.min(40, Math.round((sz.x * sz.z) / (size0 * size0) * 900)));
    for (let i = 0; i < n; i++) { const k = ++bubbleN, r = size0 * (.006 + .016 * Math.pow(hs(k, 3, 7), 2)), sp = new T.Mesh(new T.SphereGeometry(r, 24, 16), water);
      ray.set(new T.Vector3(bb.min.x + sz.x * hs(k, 1, 2), bb.max.y + 1, bb.min.z + sz.z * hs(k, 9, 4)), down); const hit = ray.intersectObject(o, false)[0];
      if (!hit) continue; const w = hit.point;                                     // its middle on the froth's surface: half sunk
      o.parent.add(sp); const ps = o.parent.getWorldScale(new T.Vector3()).x; sp.scale.setScalar(1 / ps); sp.position.copy(o.parent.worldToLocal(w)); sp.userData.done = true; sp.castShadow = false; } }
  let tubeMesh = null; if (job.touch && job.touch.tube) B.g.traverse(o => { if (o.isMesh && o.geometry.attributes.position.count % job.touch.tube.ring === 0 && o.geometry.attributes.color && (!tubeMesh || o.geometry.attributes.position.count > tubeMesh.geometry.attributes.position.count)) tubeMesh = o; });
  B.g.traverse(o => {
    if (o.isLine || o.isLineSegments || o.isSprite || o.isPoints) { drop.push(o); return; }
    if (o.isLight) { if (!(job.touch && job.touch.build)) o.intensity *= .35; return; }
    if (!o.isMesh || !o.visible || o.userData.done) return;
    const m0 = Array.isArray(o.material) ? o.material[0] : o.material, c0 = (m0.color || new T.Color(1, 1, 1)).clone();
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const ws = o.getWorldScale(new T.Vector3()), rad = o.geometry.boundingSphere.radius * Math.max(ws.x, ws.y, ws.z);
    if (o.userData && o.userData.ground) { drop.push(o); return; }   // pools painted on the floor
    if (job.touch && job.touch.drop && m0.color && job.touch.drop.includes('#' + m0.color.getHexString())) { drop.push(o); return; }   // touch-up "drop": parts of these colours left out (find them with --list)
    if (m0.isMeshBasicMaterial || m0.isSpriteMaterial) {          // light: a glowing bead when solid, left out when a halo
      if (m0.transparent && (m0.blending === T.AdditiveBlending || m0.opacity < .8)) { drop.push(o); return; }
      if (lum(c0) < .05 && !m0.vertexColors) { o.material = clayOf(c0); return; }
      const m = m0.clone(); m.toneMapped = false; m.color.multiplyScalar(.8); o.material = m; o.castShadow = false; return; }
    const em = m0.emissive ? lum(m0.emissive) * (m0.emissiveIntensity ?? 1) : 0;
    const glassy = m0 === M.crystal || (m0.transparent && m0.opacity < .9) || m0.transmission > 0 || !!(job.touch && job.touch.crystals && (m0.flatShading || FACETED[o.geometry.type]));
    if (job.touch && job.touch.bubbles && !glassy) { const mx = Math.max(c0.r, c0.g, c0.b), mn = Math.min(c0.r, c0.g, c0.b); if (lum(c0) > .55 && mx - mn < .25) { bubbles(o); o.material = froth; o.castShadow = o.receiveShadow = true; o.userData.done = true; return; } }
    if (rad < tiny && !glassy) { drop.push(o); return; }
    let g = o.geometry;
    if (o === tubeMesh) { g = g.clone(); tube(g, job.touch.tube); g.computeBoundingSphere(); }
    if (g.type === 'BoxGeometry' && g.parameters) g = roundBox(g.parameters);
    else { g = g.clone(); if ((g.type === 'CylinderGeometry' || g.type === 'ConeGeometry') && g.parameters && g.parameters.radialSegments < 16 && !glassy)
      g = new T[g.type](...(g.type === 'ConeGeometry' ? [g.parameters.radius, g.parameters.height, 24, 2] : [g.parameters.radiusTop, g.parameters.radiusBottom, g.parameters.height, 24, 2])); }
    if (!glassy && ABSTRACT >= .7) {
      if (m0.flatShading || FACETED[o.geometry.type]) { g = lump(g); }
      else if (g.attributes.position.count > 600) relax(g, Math.round((ABSTRACT - .6) * 25));
    }
    if (!glassy) { push(g, o.matrixWorld); if (g.userData.weld) weld(g); }
    g.computeBoundingBox(); g.computeBoundingSphere();
    o.geometry = g;
    if (glassy) { o.material = plastic(m0.emissive && lum(m0.emissive) > lum(c0) ? m0.emissive.clone() : c0); o.castShadow = false; o.receiveShadow = false; }
    else if (em > .25) { o.material = bead((m0.emissive || c0).clone()); o.castShadow = false; }
    else if (m0.vertexColors && g.attributes.color && !(job.touch && job.touch.plain)) { const m = clayOf(new T.Color(1, 1, 1)).clone(); m.vertexColors = true; o.material = m; o.castShadow = o.receiveShadow = true; }
    else { o.material = clayOf(m0.map ? c0.multiply(avg(m0.map)) : c0); o.castShadow = o.receiveShadow = true; }
  });
  drop.forEach(o => o.parent && o.parent.remove(o));
  // jelly: a part that looks like water, not clay: glossy, see-through, the clay's fine grain only faint in it
  B.g.traverse(o => { if (o.isMesh && o.userData.jelly) { o.material = new T.MeshPhysicalMaterial({ color: lin(0x2470dc), emissive: lin(0x0a2f6e), emissiveIntensity: .35, roughness: .05, metalness: 0,
    clearcoat: 1, clearcoatRoughness: .02, reflectivity: .9, bumpMap: bump, bumpScale: .0015, transparent: true, opacity: .84, envMapIntensity: 2.6, depthWrite: true }); o.castShadow = true; o.receiveShadow = false; } });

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
  const look = new T.Vector3(0, ctr.y * .95, 0), dir = (VIEW === 'f' ? new T.Vector3(.35, .32, 6.2) : new T.Vector3(3.2, .82, 5.0)); if (job.touch && job.touch.high) dir.y += job.touch.high * (VIEW === 'f' ? 3 : 3.4); dir.normalize();   // high: a flat follower seen from higher up
  const dist = (Math.max(sz.y, Math.hypot(sz.x, sz.z) * .5) * .62) / Math.tan(fov * Math.PI / 360) + Math.max(sz.x, sz.z) * .4;
  const zoom = (job.touch && job.touch.zoom) || 1; cam.position.copy(look).addScaledVector(dir, dist / zoom); cam.lookAt(look);   // zoom: closer for a low, wide follower
  const composer = new T.EffectComposer(R); composer.addPass(new T.RenderPass(S, cam));
  const ao = new T.SSAOPass(S, cam, W, H); ao.kernelRadius = .12 * k; ao.minDistance = (job.touch && job.touch.aoMin) || .0005;   // aoMin: contact shadows skip a surface this close (flat parts lying on the table) ao.maxDistance = .015; if (!job.noao) composer.addPass(ao);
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
    const ab = opt.abstract != null ? ABSTRACT : (TOUCH[job.id] && TOUCH[job.id].abstract != null ? TOUCH[job.id].abstract : ABSTRACT);
    const url = await p.evaluate(([j, v, a, t]) => window.__clay(j, v, a, t), [Object.assign({}, job, { touch: TOUCH[job.id] || {}, list: !!opt.list, noao: !!opt.noao }), view, ab, TURN]);
    if (opt.list) { console.log(job.id + ' (No. ' + job.form + '), its parts:\n' + url); await p.close(); break; }   // --list: every part of the model, to name in a touch-up
    const out = path.join(OUT, job.id + '-clay' + (view === 'f' ? '-front' : '') + '.jpg'); fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log(job.id, '(No. ' + job.form + ')', '->', path.relative(process.cwd(), out)); await p.close();
  }
  await browser.close(); fs.rmSync(tmp, { recursive: true, force: true });
})().catch(e => { console.error(e); process.exit(1); });
