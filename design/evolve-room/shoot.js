// THE EVOLVE ROOM, drafts (docs/UI-STYLE.md "The evolve room"; the owner, 2026-12-20: "maybe whenever you click evolve, you're inserted
// into a room where your follower is there, and behind it you can choose, you can rotate a dial, a revolving 3D dial or wheel that's laid
// flat horizontally, and it starts on the neutral unevolved follower, and that's absent from the wheel, and as soon as you flip through the
// wheel, the character or the follower switches to the follower on the wheel and lists the stats and the different attacks somewhere on the
// screen and asks you if you want to accept."; answers: "All 9, locked ones dim", "Nothing until level 8", "A 3D room of its own", "Drafts first").
// Still pictures only: nothing in the game loads this. Each draws the followers' own models (design/evolutions/forms*.js) in a toon look
// with ink edges, close to the game's 3D view, and a glass panel like the game's (Saira, the slant).
//   node design/evolve-room/shoot.js            all the drafts, design/evolve-room/*.jpg
//   node design/evolve-room/shoot.js a b        only those (a, a-start, b, c)
// The numbers on the panels are the catalog's (catalog.html: every form at level 10); the built room would show the follower's own.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), EVO = path.join(ROOT, 'design', 'evolutions'), OUT = __dirname;

const forms = fs.readdirSync(EVO).filter(f => /^forms\d+\.js$/.test(f)).sort((a, b) => +a.match(/\d+/) - +b.match(/\d+/));
const modelCode = [fs.readFileSync(path.join(EVO, 'forms-core.js'), 'utf8'), ...forms.map(f => fs.readFileSync(path.join(EVO, f), 'utf8'))].join('\n');

// The Brawler's nine forms, in the wheel's order (one gap where it starts: the unevolved follower is not on the wheel).
const SLOTS = [
  null,
  { el: 'fire', name: 'QUILLSTONE', form: 927, color: '#ff3300', ui: '#ff6a3a' },
  { el: 'electric', name: 'ELECTRO SKINK', form: 905, color: '#ffe033', ui: '#ffe033' },
  { el: 'ice', name: 'FROST MAW', form: 947, color: '#7fd6ff', ui: '#8fe0ff' },
  { el: 'flux', name: 'RIFT MIMIC', form: 937, color: '#9933ff', ui: '#b66bff' },
  { el: 'core', name: 'JELLY RAM', form: 935, color: '#00ccaa', ui: '#2ee0c0' },
  { el: 'toxic', name: 'SEEPER', form: 936, color: '#33dd55', ui: '#5cff5c' },
  { el: 'blossom', name: 'SUNDEW', form: 925, color: '#ff7ab8', ui: '#ff8cc4' },
  { el: 'water', name: 'HYDRA STONE', form: 949, color: '#2f8cff', ui: '#4d9dff' },
  { el: 'ground', name: 'DUSTJAW', form: 952, color: '#b9925e', ui: '#d0a874' },
];
const HELD = ['fire', 'electric', 'ice', 'flux'];   // the energy cards this example holds
const EGG = { form: 835, color: '#b4bcc8' };
// FROST MAW as the catalog has it (level 10)
const MAW = {
  name: 'FROST MAW', el: 'ICE', ui: '#8fe0ff', fam: 'ELEMENTAL', type: 'SLASHING',
  stats: [['HEALTH', 31, 40], ['STRENGTH', 16, 24], ['SPEED', 1.62, 3, '1.6'], ['DEFENSE', 10, 16], ['SP. ATTACK', 20, 24], ['ACCURACY', 93, 100, '93%'], ['INTELLIGENCE', 65, 100, '65%']],
  plays: [['BASIC ATTACK', 'SLASHING', '1 enemy in reach · each hit: 15% chance SLOWED 1 turn'],
    ['CHOMP', 'PIERCING', '1 enemy + all by it · 60% of its basic hit to each · PULL 1 hex in'],
    ['ABSOLUTE ZERO', 'ULTIMATE', '3 nearest in 3 hexes · swallowed: out of the fight 3 turns']],
  weak: 'EARTHQUAKE, PROJECTILE', resist: 'SLASHING, PIERCING',
};

const SHOTS = {
  a: { dir: 'A', sel: 3, title: 'A · THE TURNTABLE' },
  'a-start': { dir: 'A', sel: 0, title: 'A · AT THE START' },
  b: { dir: 'B', sel: 3, title: 'B · THE HALO' },
  c: { dir: 'C', sel: 3, title: 'C · THE COMPASS' },
};

const page = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "GL Saira"; src: url("fonts/glass/saira.woff2") format("woff2"); font-style: normal; font-weight: 100 900; }
@font-face { font-family: "GL Saira"; src: url("fonts/glass/saira-italic.woff2") format("woff2"); font-style: italic; font-weight: 100 900; }
html, body { margin: 0; width: 1180px; height: 820px; overflow: hidden; background: #000; }
canvas { position: absolute; left: 0; top: 0; }
#ui { position: absolute; inset: 0; font-family: "GL Saira", system-ui, sans-serif; color: #fff; --sk: -9deg; --ink: rgba(4, 9, 22, 0.92); }
#ui * { box-sizing: border-box; }
.t { text-shadow: 0 1px 0 var(--ink), 0 0 1px var(--ink), 0 0 2px var(--ink), 0 0 8px rgba(4, 9, 22, 0.6); }
.hd { font-style: italic; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; }
.sm { font-weight: 600; font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; opacity: 0.92; }
.g { position: absolute; --e: #7fe8ff; --e2: #2a6cff; --gw: rgba(127, 232, 255, 0.45); }
.g > .gl, .g > .ge, .g > .gs { position: absolute; inset: 0; transform: skewX(var(--sk)); border-radius: 9px; }
.g > .gl { background: linear-gradient(180deg, rgba(255, 255, 255, 0.40) 0%, rgba(255, 255, 255, 0.14) 42%, rgba(200, 220, 255, 0.04) 54%, rgba(20, 34, 64, 0.20) 100%), rgba(30, 46, 80, 0.16);
  backdrop-filter: blur(7px) saturate(1.8) brightness(0.9); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 -1px 0 rgba(255, 255, 255, 0.22), 0 8px 22px rgba(4, 10, 26, 0.32); }
.g.dark > .gl { background: linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.07) 42%, rgba(200, 220, 255, 0.02) 54%, rgba(10, 18, 34, 0.30) 100%), rgba(14, 22, 40, 0.42); }
.g > .ge { padding: 2px; background: linear-gradient(155deg, #ffffff 0%, var(--e) 22%, var(--e) 62%, var(--e2) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
.g > .gs { background: linear-gradient(104deg, transparent 0 9%, rgba(255, 255, 255, 0.55) 11%, rgba(255, 255, 255, 0.14) 21%, transparent 31%, transparent 62%, rgba(255, 255, 255, 0.16) 66%, transparent 72%); clip-path: inset(0 0 52% 0 round 9px 9px 0 0); }
.g.glow > .gl { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 -1px 0 rgba(255, 255, 255, 0.22), 0 8px 22px rgba(4, 10, 26, 0.32), 0 0 18px var(--gw); }
.g > .bd { position: relative; width: 100%; height: 100%; }
.rc { position: absolute; transform: skewX(var(--sk)); border-radius: 6px; background: linear-gradient(180deg, rgba(4, 10, 24, 0.48), rgba(4, 10, 24, 0.26)); box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.55), inset 0 -1px 0 rgba(255, 255, 255, 0.32), 0 1px 0 rgba(255, 255, 255, 0.10); }
.gold > .gl { background: linear-gradient(180deg, #fff6cf 0%, #ffd84a 38%, #e5a414 62%, #b87a08 100%); box-shadow: inset 0 1px 0 #fff, inset 0 -2px 0 rgba(120, 70, 0, 0.5), 0 8px 22px rgba(4, 10, 26, 0.35), 0 0 22px rgba(255, 210, 74, 0.55); }
.gold > .ge { background: linear-gradient(155deg, #fff, #ffe9a0 40%, #c98a10); }
.gold .t { color: #2a1800; text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6); }
.dim > .gl { background: linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04) 50%, rgba(10, 20, 40, 0.3)), rgba(30, 40, 60, 0.3); }
.dim .t { opacity: 0.6; }
.chip { position: absolute; display: flex; align-items: center; justify-content: center; gap: 7px; --c: #bfe6ff; }
.chip::before { content: ""; position: absolute; inset: 0; transform: skewX(var(--sk)); border-radius: 6px; background: linear-gradient(180deg, rgba(255, 255, 255, 0.30), rgba(255, 255, 255, 0.06) 50%, rgba(10, 20, 40, 0.18)); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 0 0 1.5px var(--c), 0 3px 8px rgba(4, 10, 26, 0.3); }
.chip > * { position: relative; }
.tube { position: absolute; height: 8px; transform: skewX(var(--sk)); border-radius: 4px; background: rgba(4, 10, 24, 0.55); box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.35); overflow: hidden; }
.tube > b { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 4px; background: linear-gradient(180deg, #ffffff 0%, var(--e) 40%, var(--e2) 100%); box-shadow: 0 0 6px var(--gw); }
.tube > b::after { content: ""; position: absolute; left: 2px; right: 2px; top: 1px; height: 2px; border-radius: 2px; background: rgba(255, 255, 255, 0.75); }
.gem { position: absolute; width: 22px; height: 20px; clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); background: radial-gradient(circle at 35% 28%, #fff 0 12%, var(--c) 50%, color-mix(in srgb, var(--c) 55%, #000) 100%); }
.tag { position: absolute; transform: translate(-50%, -100%); display: flex; align-items: center; gap: 5px; padding: 2px 9px 2px 6px; font-size: 10.5px; font-weight: 700; letter-spacing: 0.1em; white-space: nowrap; }
.tag::before { content: ""; position: absolute; inset: 0; transform: skewX(var(--sk)); border-radius: 4px; background: rgba(6, 12, 26, 0.62); box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.35); }
.tag > * { position: relative; }
.tag i { width: 9px; height: 9px; border-radius: 2px; transform: rotate(45deg); background: var(--c); box-shadow: 0 0 6px var(--c); }
.tag.lock { opacity: 0.72; }
.tag.lock i { background: none; box-shadow: none; width: auto; height: auto; transform: none; }
.tag.sel { font-size: 13px; padding: 4px 12px 4px 8px; }
.tag.sel::before { background: rgba(6, 12, 26, 0.72); box-shadow: 0 0 0 1.5px var(--c), 0 0 14px var(--c); }
.cap { position: absolute; left: 14px; bottom: 10px; font: 600 11px/1 system-ui, sans-serif; letter-spacing: 0.08em; color: rgba(255, 255, 255, 0.75); text-shadow: 0 1px 2px #000; }
</style></head><body><div id="ui"></div>
<script src="vendor/three.min.js"></script>
<script>
const LOCK = '<svg width="10" height="12" viewBox="0 0 10 12"><rect x="1" y="5" width="8" height="6.5" rx="1.2" fill="#c9d2dc"/><path d="M3 5V3.4a2 2 0 0 1 4 0V5" stroke="#c9d2dc" stroke-width="1.5" fill="none"/></svg>';
window.__room = function (cfg) {
  ${modelCode}
  const W = 1180, H = 820, DIR = cfg.dir, SEL = cfg.sel, START = SEL === 0;
  const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(2); R.setSize(W, H);
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = DIR === 'B' ? 1.1 : 1.0;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; document.body.insertBefore(R.domElement, document.body.firstChild);
  const lin = c => new T.Color(c).convertSRGBToLinear(), S = new T.Scene();
  const GRADT = (() => { const c = document.createElement('canvas'); c.width = 3; c.height = 1; const g = c.getContext('2d'); [0.5, 0.78, 1].forEach((v, i) => { const q = Math.round(v * 255); g.fillStyle = 'rgb(' + q + ',' + q + ',' + q + ')'; g.fillRect(i, 0, 1, 1); });
    const t = new T.CanvasTexture(c); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; return t; })();
  const toon = (hex, o) => { const m = new T.MeshToonMaterial(Object.assign({ gradientMap: GRADT }, o || {})); m.color.set(hex); return m; };
  const basic = (hex, o) => new T.MeshBasicMaterial(Object.assign({ color: hex, toneMapped: false }, o || {}));
  const inkMat = w => new T.ShaderMaterial({ side: T.BackSide, uniforms: { c: { value: new T.Color(0x0a0d14) }, w: { value: w } },
    vertexShader: 'uniform float w; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * w * (-mv.z); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 c; void main() { gl_FragColor = vec4(c, 1.0); }' });
  const INK = inkMat(0.0022), INK_MINI = inkMat(0.0011);
  const SHARED = () => new Set([M.glow, M.glowSoft, M.wash, M.crystal, M.floorGlow, M.sprite]);
  const isAdd = m => m && (m.blending === T.AdditiveBlending || (m.transparent && m.opacity < 0.6));
  // a follower's own model, in its colour, toon-shaded with ink edges, standing at the origin, h tall
  function follower(form, color, h, locked, mini) {
    EL = { color }; setElementColour(color);
    const B = FORMS2[form] ? FORMS2[form].build() : FORMS[form].build();
    try { if (B.update) B.update(0.9, 0); } catch (e) {}
    const shared = SHARED(), cache = new Map(), grey = new T.Color(DIR === 'B' ? 0x2c333c : 0x3f4650);
    const remat = m => { if (!m) return m; if (shared.has(m)) { if (!cache.has(m)) cache.set(m, m.clone()); m = cache.get(m); }
      if (m.isMeshBasicMaterial || m.isSpriteMaterial || m.isPointsMaterial || m.isLineBasicMaterial || m.isShaderMaterial) { if (locked) { m = m.clone(); m.color && m.color.lerp(grey, 0.85); if (m.opacity !== undefined && m.transparent) m.opacity *= 0.35; } return m; }
      if (isAdd(m)) { if (locked) { m = m.clone(); m.color && m.color.lerp(grey, 0.85); m.opacity *= 0.5; } return m; }
      const t = new T.MeshToonMaterial({ gradientMap: GRADT, map: m.map || null, transparent: m.transparent, opacity: m.opacity, side: m.side, vertexColors: m.vertexColors });
      t.color.copy(m.color || new T.Color(1, 1, 1)); if (m.emissive) { t.emissive.copy(m.emissive); t.emissiveIntensity = m.emissiveIntensity === undefined ? 1 : m.emissiveIntensity; }
      // the metal looks are near black: lift them so the toon steps read, as the game's look does
      const hsl = {}; t.color.getHSL(hsl); if (hsl.l < 0.16) t.color.setHSL(hsl.h, hsl.s * 0.6, 0.16 + hsl.l * 0.6);
      if (locked) { t.color.lerp(grey, 0.88); t.emissive.set(0); }
      return t; };
    const meshes = [];
    B.g.traverse(o => { if (o.isSprite) { if (locked) o.visible = false; else o.material = remat(o.material); return; } if (!o.material) return;
      o.material = Array.isArray(o.material) ? o.material.map(remat) : remat(o.material); if (o.isMesh) { o.castShadow = true; meshes.push(o); } });
    for (const o of meshes) { const m = [].concat(o.material)[0]; if (!m || !m.isMeshToonMaterial || m.transparent || o.isInstancedMesh) continue; const ink = new T.Mesh(o.geometry, mini ? INK_MINI : INK); ink.userData.ink = true; o.add(ink); }
    const g = new T.Group(); g.add(B.g); g.updateMatrixWorld(true);
    const box = new T.Box3(), tmp = new T.Box3();
    B.g.traverse(o => { if (!o.isMesh || o.userData.ink || !o.visible) return; const m = [].concat(o.material)[0]; if (isAdd(m)) return; let q = o, gr = false; for (; q; q = q.parent) if (q.userData && q.userData.ground) gr = true; if (gr) return;
      o.geometry.computeBoundingBox(); tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); box.union(tmp); });
    const sz = box.getSize(new T.Vector3()), k = h / Math.max(sz.y, Math.max(sz.x, sz.z) * 0.72);
    B.g.scale.multiplyScalar(k); B.g.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k);
    return g;
  }
  // a soft vertical beam in a colour
  const beamTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0.9)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128); return new T.CanvasTexture(c); })();
  const beam = (hex, r, h) => { const m = new T.Mesh(new T.CylinderGeometry(r * 0.8, r, h, 32, 1, true), new T.MeshBasicMaterial({ color: hex, map: beamTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
    m.position.y = h / 2; return m; };
  const glowDisc = (hex, r, op) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: hex, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; return m; };
  const hexPrism = (r, h, mat) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 6), mat); m.rotation.y = Math.PI / 6; return m; };

  // ── THE ROOM: a floor of hexes, as the battle stage has it
  const look = { A: { bg: 0xdde6ec, tile: 0xe6eef3, gap: 0x8ea2b1, fog: [9, 20] }, B: { bg: 0x05080e, tile: 0x151c28, gap: 0x2a7da3, fog: [6, 15] }, C: { bg: 0xcdd7de, tile: 0xd3dde4, gap: 0x7a8d9b, fog: [10, 22] } }[DIR];
  S.background = lin(look.bg); S.fog = new T.Fog(lin(look.bg), look.fog[0], look.fog[1]);
  { const r = 0.62, n = [], gx = r * 1.5, gz = r * Math.sqrt(3); for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) { const x = i * gx, z = j * gz + (i & 1 ? gz / 2 : 0); if (x * x + z * z < 15 * 15) n.push([x, z]); }
    const tm = toon(lin(look.tile)), im = new T.InstancedMesh(new T.CylinderGeometry(r * 0.955, r * 0.955, 0.12, 6), tm, n.length), d = new T.Object3D(), col = new T.Color();
    n.forEach(([x, z], i) => { d.position.set(x, -0.06, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); col.copy(lin(look.tile)).multiplyScalar(0.96 + ((i * 7919) % 13) / 13 * 0.06); im.setColorAt(i, col); });
    im.receiveShadow = true; S.add(im);
    const base = new T.Mesh(new T.PlaneGeometry(60, 60), DIR === 'B' ? basic(lin(look.gap)) : toon(lin(look.gap))); base.rotation.x = -Math.PI / 2; base.position.y = -0.1; S.add(base); }
  S.add(new T.HemisphereLight(DIR === 'B' ? 0x5c6f90 : 0xffffff, DIR === 'B' ? 0x0a0e16 : 0x8a97a3, DIR === 'B' ? 0.35 : DIR === 'C' ? 0.55 : 0.75));
  const key = new T.DirectionalLight(0xffffff, DIR === 'B' ? 0.5 : 0.95); key.position.set(-4, 9, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 30 }); key.shadow.bias = -0.0006; key.shadow.radius = 6; S.add(key);
  const rim = new T.DirectionalLight(0xcfe6ff, 0.45); rim.position.set(5, 5, -6); S.add(rim);

  const sel = SLOTS[SEL], selCol = sel ? sel.color : '#d8e2ea';
  // ── THE PEDESTAL and the follower on it: the chosen form, or the unevolved egg at the start
  const PED = DIR === 'A' ? [0, 1.5] : [0, 0];
  const ped = new T.Group(); ped.position.set(PED[0], 0, PED[1]); S.add(ped);
  { const body = hexPrism(1.0, 0.3, toon(DIR === 'B' ? 0x262f3d : 0xc4ced6)); body.position.y = 0.15; body.castShadow = body.receiveShadow = true; ped.add(body);
    const ink = new T.Mesh(body.geometry, INK); body.add(ink);
    const band = hexPrism(1.02, 0.05, basic(lin(selCol))); band.position.y = 0.27; ped.add(band);
    const top = hexPrism(0.9, 0.04, toon(DIR === 'B' ? 0x1a2230 : 0xe9f0f4)); top.position.y = 0.315; top.receiveShadow = true; ped.add(top);
    const gd = glowDisc(lin(selCol), 1.9, DIR === 'B' ? 0.55 : 0.35); gd.position.y = 0.01; ped.add(gd); }
  const big = sel ? follower(sel.form, sel.color, DIR === 'B' ? 1.3 : DIR === 'A' ? 1.4 : 1.25) : follower(EGG.form, EGG.color, 1.4);
  big.position.y = 0.335; big.rotation.y = DIR === 'C' ? 0.35 : 0.42; ped.add(big);
  if (DIR === 'B') { const sp = new T.SpotLight(0xffffff, 2.2, 14, 0.42, 0.6, 1.2); sp.position.set(0.6, 7, 3); sp.target = ped; sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); S.add(sp);
    const cone = beam(0xbfd8ff, 1.5, 6.5); cone.material.opacity = 0.18; ped.add(cone); }

  // ── THE WHEEL: ten places, one empty (the start), the nine forms; the chosen one at the pointer
  const N = SLOTS.length, step = Math.PI * 2 / N, tags = [];
  const W3 = { A: { c: [0, -3.4], r: 3.05, y: 0, mini: 0.72, ptr: Math.PI }, B: { c: [0, -1.7], r: 1.95, y: 2.3, mini: 0.44, ptr: 0 }, C: { c: [0, 0], r: 2.5, y: 0, mini: 0.56, ptr: Math.PI } }[DIR];
  const wheel = new T.Group(); wheel.position.set(W3.c[0], W3.y, W3.c[1]); S.add(wheel);
  if (DIR === 'A') {
    const deck = new T.Mesh(new T.RingGeometry(W3.r - 0.7, W3.r + 0.7, 120), toon(0x2b333e, { side: T.DoubleSide })); deck.rotation.x = -Math.PI / 2; deck.position.y = 0.05; deck.receiveShadow = true; wheel.add(deck);
    const skirt = new T.Mesh(new T.CylinderGeometry(W3.r + 0.7, W3.r + 0.7, 0.1, 120, 1, true), toon(0x1b2129, { side: T.DoubleSide })); skirt.position.y = 0.0; wheel.add(skirt);
    for (const rr of [W3.r - 0.66, W3.r + 0.64]) { const l = new T.Mesh(new T.RingGeometry(rr, rr + 0.04, 160), basic(lin('#6fe6ff'), { side: T.DoubleSide })); l.rotation.x = -Math.PI / 2; l.position.y = 0.062; wheel.add(l); }
    const hub = new T.Mesh(new T.CircleGeometry(W3.r - 0.7, 80), toon(0xaeb9c2, { side: T.DoubleSide })); hub.rotation.x = -Math.PI / 2; hub.position.y = 0.02; hub.receiveShadow = true; wheel.add(hub);
  }
  if (DIR === 'B') {
    const ring = new T.Mesh(new T.TorusGeometry(W3.r, 0.025, 8, 160), basic(lin('#7fe8ff'))); ring.rotation.x = Math.PI / 2; wheel.add(ring);
    const ring2 = new T.Mesh(new T.TorusGeometry(W3.r, 0.09, 8, 160), new T.MeshBasicMaterial({ color: lin('#4fb8ff'), transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false })); ring2.rotation.x = Math.PI / 2; wheel.add(ring2);
  }
  if (DIR === 'C') {
    for (let k = 0; k < N; k++) {
      const s = SLOTS[k], held = s && HELD.includes(s.el), on = k === SEL;
      const phi = W3.ptr + (k - SEL) * step, a0 = phi - Math.PI / 2 - step / 2 + 0.012;   // RingGeometry's angle runs from +x; laid flat, (cos, sin) goes to (x, -z), so a slot at (sin phi, cos phi) is at phi - 90deg
      const col = !s ? 0x9aa6b0 : held ? new T.Color(s.color).lerp(new T.Color(0xffffff), on ? 0 : 0.25).convertSRGBToLinear() : new T.Color(0x3c434c);
      const w = new T.Mesh(new T.RingGeometry(W3.r - 0.75, W3.r + (on ? 0.95 : 0.75), 24, 1, a0, step - 0.024), on ? basic(lin('#' + new T.Color(s.color).getHexString()), { side: T.DoubleSide }) : toon(col, { side: T.DoubleSide }));
      w.rotation.x = -Math.PI / 2; w.position.y = on ? 0.09 : 0.045; w.receiveShadow = true; wheel.add(w);
    }
    const inner = new T.Mesh(new T.RingGeometry(W3.r - 0.82, W3.r - 0.75, 120), basic(lin('#ffffff'), { side: T.DoubleSide })); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.05; wheel.add(inner);
  }
  for (let k = 0; k < N; k++) {
    const s = SLOTS[k], phi = W3.ptr + (k - SEL) * step, x = Math.sin(phi) * W3.r, z = Math.cos(phi) * W3.r, on = k === SEL;
    const held = s && HELD.includes(s.el), slot = new T.Group(); slot.position.set(x, 0, z); wheel.add(slot);
    if (DIR === 'A') { const plate = hexPrism(0.5, 0.08, s && held ? basic(lin(new T.Color(s.color).lerp(new T.Color(0xffffff), on ? 0.1 : 0.45).getHexString().replace(/^/, '#'))) : toon(s ? 0x434b56 : 0x8794a0)); plate.position.y = 0.1; slot.add(plate);
      const pi = new T.Mesh(plate.geometry, INK); plate.add(pi); }
    if (DIR === 'B' && s) { const cap = hexPrism(0.36, 0.72, new T.MeshPhysicalMaterial({ color: held ? 0xe6f4ff : 0x8a95a3, transparent: true, opacity: held ? 0.18 : 0.42, roughness: held ? 0.05 : 0.5, metalness: 0, depthWrite: false }));
      cap.position.y = 0.36 - 0.12; slot.add(cap); const capEdge = new T.LineSegments(new T.EdgesGeometry(cap.geometry), new T.LineBasicMaterial({ color: lin(held ? s.color : '#56606c'), transparent: true, opacity: held ? 0.9 : 0.5 })); cap.add(capEdge);
      const foot = hexPrism(0.38, 0.06, held ? basic(lin(s.color)) : toon(0x2a313b)); foot.position.y = -0.15; slot.add(foot); }
    if (DIR === 'B' && !s) { const notch = hexPrism(0.12, 0.04, basic(lin('#ffffff'))); slot.add(notch); }
    if (DIR === 'A' && !s) { const n2 = hexPrism(0.18, 0.12, basic(lin('#ffffff'))); n2.position.y = 0.14; slot.add(n2); }
    if (DIR === 'C' && !s) { const n3 = hexPrism(0.16, 0.08, basic(lin('#ffffff'))); n3.position.y = 0.1; slot.add(n3); }
    if (s) { const m = follower(s.form, s.color, W3.mini * (on ? 1.18 : 1), !held, true); m.position.y = DIR === 'A' ? 0.14 : DIR === 'B' ? -0.12 : on ? 0.1 : 0.05; m.rotation.y = phi + Math.PI + 0.5; slot.add(m);
      if (on) { const b = beam(lin(s.color), DIR === 'B' ? 0.34 : 0.55, DIR === 'B' ? 1.4 : 3.2); b.position.y += DIR === 'B' ? -0.15 : 0.12; if (DIR === 'B') { b.rotation.x = Math.PI; b.position.y = -0.85; } slot.add(b);
        const gd = glowDisc(lin(s.color), 1.1, 0.8); gd.position.y = DIR === 'B' ? -0.1 : 0.15; slot.add(gd); } }
    tags.push({ k, s, held, on, obj: slot, y: s ? (DIR === 'B' ? -0.2 : W3.mini * (on ? 1.25 : 0.98) + 0.1) : 0.4 });
  }
  // the pointer: a gold chevron at the wheel's rim, where the chosen form stops
  { const pg = new T.Group(), shp = new T.Shape(); shp.moveTo(-0.26, 0); shp.lineTo(0.26, 0); shp.lineTo(0, -0.3); shp.lineTo(-0.26, 0);
    const pm = new T.Mesh(new T.ShapeGeometry(shp), basic(lin('#ffd84a'), { side: T.DoubleSide }));
    const rr = W3.r + (DIR === 'C' ? 1.25 : DIR === 'A' ? 0.95 : 0.55), px = Math.sin(W3.ptr) * rr, pz = Math.cos(W3.ptr) * rr;
    if (DIR === 'B') { pm.position.set(px, 0.66, pz - 0.55); pm.rotation.y = 0; pm.scale.setScalar(0.42); }
    else { pm.rotation.x = -Math.PI / 2; pm.rotation.z = W3.ptr === Math.PI ? Math.PI : 0; pm.position.set(px, 0.08, pz); }
    pg.add(pm); wheel.add(pg); }

  // ── THE CAMERA
  const cam = new T.PerspectiveCamera(DIR === 'C' ? 40 : 36, W / H, 0.1, 60);
  if (DIR === 'A') { cam.position.set(0, 5.6, 9.2); cam.lookAt(0, 0.45, -1.7); cam.setViewOffset(W, H, 175, 18, W, H); }
  if (DIR === 'B') { cam.position.set(0, 1.35, 8.6); cam.lookAt(0, 1.35, -0.8); cam.setViewOffset(W, H, -200, 22, W, H); }
  if (DIR === 'C') { cam.position.set(0, 9.8, 6.0); cam.lookAt(0, 0, -0.35); cam.setViewOffset(W, H, 0, 104, W, H); }
  cam.updateMatrixWorld(); S.updateMatrixWorld(true);
  R.render(S, cam); R.render(S, cam);
  // where each slot's tag goes on the screen
  const out = [], v = new T.Vector3();
  for (const t of tags) { t.obj.getWorldPosition(v); v.y += t.y; v.project(cam); out.push({ k: t.k, el: t.s && t.s.el, name: t.s && t.s.name, ui: t.s && t.s.ui, held: t.held, on: t.on, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }); }
  return out;
};
</script></body></html>`;

// the panel and buttons, per direction
function ui(shot, tags) {
  const D = shot.dir, start = shot.sel === 0, F = MAW, h = [];
  let PH = 600; const sh = (x, y) => x + Math.round((PH / 2 - y) * 0.1584); let PF = 12.5;   // a row's x in a pane PH tall, slanted -9deg
  const pane = (x, y, w, hh, inner, cls, vars) => `<div class="g ${cls || ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px;${vars || ''}"><div class="gl"></div><div class="ge"></div><div class="gs"></div><div class="bd">${inner}</div></div>`;
  const elVars = `--e:${F.ui};--e2:#2a6cff;--gw:${F.ui}88;`;
  const back = (x, y) => `<div class="chip" style="left:${x}px;top:${y}px;width:96px;height:36px"><span class="t hd" style="font-size:15px">‹ BACK</span></div>`;
  const title = (x, y, sub) => pane(x, y, 250, 50, `<div class="t hd" style="position:absolute;left:22px;top:4px;font-size:22px">EVOLVE</div><div class="t sm" style="position:absolute;left:20px;top:30px;font-size:10px">${sub}</div>`, D === 'B' ? 'dark' : '');
  const statsBars = (x0, y, w) => F.stats.map((s, i) => { const x = sh(x0, y + i * 27 + 6); return `<div class="t sm" style="position:absolute;left:${x}px;top:${y + i * 27}px;font-size:10.5px">${s[0]}</div><div class="t hd" style="position:absolute;left:${x + w - 46}px;top:${y + i * 27 - 3}px;width:44px;text-align:right;font-size:15px">${s[3] || s[1]}</div>
    <div class="tube" style="left:${x + 96}px;top:${y + i * 27 + 3}px;width:${w - 150}px;${elVars}"><b style="width:${Math.round(s[1] / s[2] * 100)}%"></b></div>`; }).join('');
  const plays = (x0, y, w, gap) => F.plays.map((p, i) => { const x = sh(x0, y + i * gap + gap / 2); return `<div class="rc" style="left:${x}px;top:${y + i * gap}px;width:${w}px;height:${gap - 8}px"></div>
    <div class="t hd" style="position:absolute;left:${x + 14}px;top:${y + i * gap + 5}px;font-size:14px">${p[0]}</div><div class="t sm" style="position:absolute;left:${x + w - 112}px;top:${y + i * gap + 8}px;width:100px;text-align:right;font-size:9.5px;color:${p[1] === 'ULTIMATE' ? '#ffd84a' : '#cfe8ff'}">${p[1]}</div>
    <div class="t" style="position:absolute;left:${x + 10}px;top:${y + i * gap + (PF < 12 ? 23 : 27)}px;width:${w - 24}px;font-size:${PF}px;font-weight:600;line-height:1.25;opacity:.95">${p[2]}</div>`; }).join('');
  const head = (x0, y) => { const x = sh(x0, y + 20); return `<div class="gem" style="left:${x}px;top:${y + 8}px;--c:${F.ui}"></div><div class="t hd" style="position:absolute;left:${x + 32}px;top:${y - 2}px;font-size:30px;line-height:1">${F.name}</div>
    <div class="t sm" style="position:absolute;left:${x + 28}px;top:${y + 33}px">${F.el} · ${F.fam} · ${F.type}</div>`; };
  const weak = (x0, y, w) => `<div class="t sm" style="position:absolute;left:${sh(x0, y + 12)}px;top:${y}px;width:${w}px;font-size:9.5px;line-height:1.5"><span style="color:#ff9a7a">WEAK</span> ${F.weak}<br><span style="color:#9affc0">RESISTS</span> ${F.resist}</div>`;
  const accept = (x, y, w, hh) => start ? pane(x, y, w, hh, `<div class="t hd" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:16px">TURN THE WHEEL TO CHOOSE</div>`, 'dim')
    : pane(x, y, w, hh, `<div class="t hd" style="position:absolute;left:0;right:0;top:${hh / 2 - 22}px;text-align:center;font-size:22px">ACCEPT · EVOLVE</div><div class="t sm" style="position:absolute;left:0;right:0;top:${hh / 2 + 6}px;text-align:center;font-size:10.5px;opacity:.85">GIVES UP 1 ICE ENERGY CARD · CAN'T BE UNDONE</div>`, 'gold');
  const hint = (x, y) => pane(x, y, 290, 44, `<div class="t hd" style="position:absolute;left:0;right:0;top:3px;text-align:center;font-size:13px;letter-spacing:.14em">◀ SWIPE TO TURN THE WHEEL ▶</div>
    <div style="position:absolute;left:0;right:0;top:25px;display:flex;justify-content:center;gap:7px">${tags.map(t => `<i style="width:${t.on ? 14 : 8}px;height:8px;transform:skewX(-9deg);border-radius:2px;background:${!t.el ? '#fff' : t.held ? t.ui : 'rgba(255,255,255,.22)'};box-shadow:${t.on ? '0 0 8px ' + t.ui : 'none'};opacity:${t.held || !t.el ? 1 : .8}"></i>`).join('')}</div>`, D === 'B' ? 'dark' : '');
  const tagHtml = (onlySel, hide) => tags.filter(t => t.el && (!onlySel || t.on) && !(hide && Math.abs(t.k - shot.sel) === hide)).map(t => t.on && !start
    ? `<div class="tag sel t" style="left:${t.x}px;top:${t.y}px;--c:${t.ui}"><i></i><span>${t.name}</span></div>`
    : t.held ? `<div class="tag t" style="left:${t.x}px;top:${t.y}px;--c:${t.ui}"><i></i><span>${t.el.toUpperCase()}</span></div>`
    : `<div class="tag lock t" style="left:${t.x}px;top:${t.y}px"><i>${'<svg width="9" height="11" viewBox="0 0 10 12"><rect x="1" y="5" width="8" height="6.5" rx="1.2" fill="#c9d2dc"/><path d="M3 5V3.4a2 2 0 0 1 4 0V5" stroke="#c9d2dc" stroke-width="1.5" fill="none"/></svg>'}</i><span>${t.el.toUpperCase()}</span></div>`).join('');
  const startPanel = (x0, y, w) => { const x = sh(x0, y + 20), x2 = sh(x0, y + 160); return `<div class="gem" style="left:${x}px;top:${y + 8}px;--c:#c9d2dc"></div><div class="t hd" style="position:absolute;left:${x + 32}px;top:${y - 2}px;font-size:30px;line-height:1">UNEVOLVED</div>
    <div class="t sm" style="position:absolute;left:${x + 33}px;top:${y + 33}px">BRAWLER · READY TO EVOLVE</div>
    <div class="t" style="position:absolute;left:${x2}px;top:${y + 70}px;width:${w - 30}px;font-size:14px;font-weight:600;line-height:1.45">Turn the wheel: your follower becomes each form as it comes round, with its stats and attacks here.<br><br>A form lights up when you hold an energy card of its element. Evolving gives that card up.</div>
    <div class="t sm" style="position:absolute;left:${sh(x0, 330)}px;top:324px;font-size:10px;opacity:.75">YOUR ENERGY CARDS</div>
    ${HELD.map((e, i) => { const c = SLOTS.find(q => q && q.el === e).ui, xx = sh(x0, 360) + i * 74; return `<div class="chip" style="left:${xx}px;top:344px;width:68px;height:30px;--c:${c}"><span class="t hd" style="font-size:12px">${e.toUpperCase()}</span></div>`; }).join('')}
    <div class="t sm" style="position:absolute;left:${sh(x0, 404)}px;top:398px;font-size:10px;opacity:.75">ITS ATTACKS NOW</div>
    ${[['BASIC ATTACK', 'SLASHING', '1 enemy in reach'], ['BASH', 'CRUSHING', '1 enemy + 1 behind · 60% of its basic hit to each · PUSH 1 hex back']].map((p, i) => { const yy = 416 + i * 92, xx = sh(x0 - 8, yy + 42); return `<div class="rc" style="left:${xx}px;top:${yy}px;width:306px;height:84px"></div>
      <div class="t hd" style="position:absolute;left:${xx + 14}px;top:${yy + 5}px;font-size:14px">${p[0]}</div><div class="t sm" style="position:absolute;left:${xx + 194}px;top:${yy + 8}px;width:100px;text-align:right;font-size:9.5px;color:#cfe8ff">${p[1]}</div>
      <div class="t" style="position:absolute;left:${xx + 10}px;top:${yy + 27}px;width:282px;font-size:12.5px;font-weight:600;line-height:1.25">${p[2]}</div>`; }).join('')}`; };
  if (D === 'A') {
    h.push(back(22, 20), title(132, 14, 'BRAWLER · CHOOSE A FORM'));
    PH = 668; h.push(pane(800, 16, 362, 668, start ? startPanel(24, 22, 300) : head(26, 22) + statsBars(26, 92, 300) + `<div class="t sm" style="position:absolute;left:${sh(26, 302)}px;top:296px;font-size:10px;opacity:.75">ATTACKS</div>` + plays(18, 314, 306, 92) + weak(26, 600, 300), 'glow', elVars));
    h.push(accept(800, 700, 362, 100), hint(250, 756), tagHtml(false, 5));
  }
  if (D === 'B') {
    h.push(back(1062, 20), title(20, 14, 'BRAWLER · CHOOSE A FORM'));
    PH = 620; const st = F.stats.map((s, i) => { const y = 92 + Math.floor(i / 2) * 50, x = sh(14 + (i % 2) * 158, y + 21); return `<div class="rc" style="left:${x}px;top:${y}px;width:148px;height:42px"></div><div class="t sm" style="position:absolute;left:${x + 12}px;top:${y + 5}px;font-size:9.5px">${s[0]}</div><div class="t hd" style="position:absolute;left:${x + 12}px;top:${y + 16}px;font-size:19px;color:${F.ui}">${s[3] || s[1]}</div>`; }).join('');
    h.push(pane(70, 72, 340, 620, head(22, 22) + st + `<div class="t sm" style="position:absolute;left:${sh(26, 304)}px;top:298px;font-size:10px;opacity:.75">ATTACKS</div>` + plays(14, 316, 304, 92) + weak(24, 594, 290), 'dark glow', elVars));
    h.push(accept(40, 704, 352, 96), hint(640, 760), tagHtml(true));
  }
  if (D === 'C') {
    PH = 196; h.push(back(22, 20), title(132, 14, 'BRAWLER · TURN THE DIAL'));
    const cols = F.stats.map((s, i) => { const x = sh(268 + i * 52, 80); return `<div class="t sm" style="position:absolute;left:${x}px;top:12px;width:50px;text-align:center;font-size:8.5px;letter-spacing:.05em">${s[0].replace('INTELLIGENCE', 'INTEL.').replace('SP. ATTACK', 'SP. ATK').replace('ACCURACY', 'ACCUR.').replace('STRENGTH', 'STRENGTH')}</div>
      <div class="rc" style="left:${x + 14}px;top:30px;width:22px;height:110px"></div><div style="position:absolute;left:${x + 16}px;top:${32 + 106 - Math.round(s[1] / s[2] * 106)}px;width:18px;height:${Math.round(s[1] / s[2] * 106)}px;transform:skewX(-9deg);border-radius:4px;background:linear-gradient(90deg,#fff,${F.ui} 45%,#2a6cff);box-shadow:0 0 8px ${F.ui}88"></div>
      <div class="t hd" style="position:absolute;left:${x}px;top:146px;width:50px;text-align:center;font-size:15px">${s[3] || s[1]}</div>`; }).join('');
    PF = 11.5; h.push(pane(30, 606, 970, 196, head(30, 22).replace('font-size:30px', 'font-size:27px') + weak(32, 84, 230) + cols + plays(636, 8, 330, 62), 'glow', elVars));
    h.push(tagHtml(false), hint(40, 548));
    h.push(accept(1010, 606, 152, 196).replace('font-size:22px', 'font-size:19px').replace('ACCEPT · EVOLVE', 'ACCEPT<br>EVOLVE').replace('top:' + (196 / 2 - 22) + 'px', 'top:' + (196 / 2 - 46) + 'px;line-height:1.05').replace('font-size:10.5px', 'font-size:9px;padding:0 12px').replace(' · CAN', '<br>CAN'));
  }
  h.push(`<div class="cap">DRAFT ${shot.title} · design picture, not the game · numbers from the catalog (level 10)</div>`);
  return h.join('');
}

(async () => {
  const want = process.argv.slice(2), names = want.length ? want : Object.keys(SHOTS);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const n of names) {
    const shot = SHOTS[n]; if (!shot) { console.log('no shot ' + n); continue; }
    const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.route('http://room.local/**', r => { const u = new URL(r.request().url()), f = u.pathname === '/' ? null : path.join(ROOT, decodeURIComponent(u.pathname));
      if (!f) return r.fulfill({ contentType: 'text/html', body: page.replace('window.__SLOTS', '') });
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'application/javascript' : f.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream' }); });
    await p.goto('http://room.local/');
    await p.evaluate(s => { window.SLOTS = s.slots; window.HELD = s.held; window.EGG = s.egg; }, { slots: SLOTS, held: HELD, egg: EGG });
    const t0 = Date.now();
    const tags = await p.evaluate(c => window.__room(c), { dir: shot.dir, sel: shot.sel });
    await p.evaluate(h => { document.getElementById('ui').innerHTML = h; return document.fonts.ready; }, ui(shot, tags));
    await p.waitForTimeout(300);
    const file = path.join(OUT, 'evolve-room-' + n + '.jpg');
    await p.screenshot({ path: file, type: 'jpeg', quality: 86 });
    console.log(file, ((Date.now() - t0) / 1000).toFixed(1) + ' s', errs.length ? 'ERRORS: ' + errs.slice(0, 4).join(' | ') : '');
    await p.close();
  }
  await b.close();
})();
