// THE PRODUCT STUDIO (docs/CARD-MAKERS.md): each card's product as a small three.js r128 model, lit in a studio of soft boxes, framed on its own and saved as a clear picture. A maker's file
// (grudge.js, motherwall.js ...) adds to GOODS: GOODS.<card id> = { m: maker, r: [rx, ry, rz], f() { ...parts } }. The parts go into the group in hand (`cur`).
const T = THREE, W0 = 1200, H0 = 896, OUT = [600, 448], GOODS = {}, MK = {};
const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(W0, H0); R.setClearColor(0, 0);
R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
let seed = 7; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const rnd = (a, b) => a + Math.random() * (b - a), PI = Math.PI, hp = PI / 2;
function studio(t) {
    const s = new T.Scene(), box = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: t.room || 0x0a0c14, side: 1 })));
    box(9, 5, 0, 12, 3, t.top || '#ffffff', 7); box(3, 12, -12, 3, 5, t.left || '#ffffff', 6); box(2.2, 12, 12, 2, 3, t.right || '#ffffff', 5); box(14, 1.2, 0, 1, 13, '#ffffff', 1.6); box(10, 4, 0, -11, 2, t.floor || '#223', 1.2); box(1, 9, 7, 4, -11, t.rim || '#ffffff', 9); box(1, 9, -8, 3, -10, t.rim || '#ffffff', 7);
    return new T.PMREMGenerator(R).fromScene(s, 0.012).texture;
}
const lin = c => new T.Color(c).convertSRGBToLinear();
const S = (c, m, r, o) => new T.MeshPhysicalMaterial(Object.assign({ color: lin(c), metalness: m, roughness: r }, o || {}));
const E = (c, k) => { const m = new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k || 1.6), toneMapped: false, side: 2 }); m.userData.glow = 1; return m; };   // (light: it blooms)
const GL = (c, o, x) => new T.MeshPhysicalMaterial(Object.assign({ color: lin(c || '#ffffff'), metalness: 0, roughness: 0.04, transparent: true, opacity: o || 0.2, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.6, side: 2, depthWrite: false }, x || {}));   // (glass)
let cur = null, lights = [];
function add(g, m, p, r, s) { const x = new T.Mesh(g, m); if (p) x.position.set(p[0], p[1], p[2]); if (r) x.rotation.set(r[0], r[1], r[2]); if (s) Array.isArray(s) ? x.scale.set(s[0], s[1], s[2]) : x.scale.setScalar(s); x.castShadow = !(m.transparent || m.userData.glow); x.receiveShadow = !m.userData.glow; if (m.transparent) x.renderOrder = 3; cur.add(x); return x; }
function at(p, r, s, f) { const g = new T.Group(), was = cur; if (p) g.position.set(p[0], p[1], p[2]); if (r) g.rotation.set(r[0], r[1], r[2]); if (s) Array.isArray(s) ? g.scale.set(s[0], s[1], s[2]) : g.scale.setScalar(s); was.add(g); cur = g; f(); cur = was; return g; }
const Sh = pts => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); return s; };
function ext(s, d, b, seg, cs, off) { b = b || 0; if (off === undefined) off = s.curves.some(c => c.type !== 'LineCurve') ? 0 : -b; const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: off, bevelSegments: seg || 3, curveSegments: cs || 32 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; }
function rr(w, h, r) { const s = new T.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -hp, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, hp); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, hp, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); return s; }
function chs(w, h, c) { const x = w / 2, y = h / 2; return Sh([[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]]); }
// the parts: B a box (bevel b), RB a box with rounded corners (r), CB with cut corners (c), C a cylinder, L a turned shape, O a ring, Q a ball, X a flat shape given depth, H a hose, I a bolt
const B = (w, h, d, b, m, p, r) => add(ext(rr(w, h, 0.001), d, b, 2, 1), m, p, r);
const RB = (w, h, d, r0, b, m, p, r) => add(ext(rr(w - 2 * b, h - 2 * b, Math.max(r0 - b, 0.012)), d, b, 6, 10, 0), m, p, r);
const CB = (w, h, d, c, b, m, p, r) => add(ext(chs(w, h, c), d, b, 2, 1), m, p, r);
const C = (a, b, h, m, p, r, n, o) => add(new T.CylinderGeometry(a, b, h, n || 64, 1, !!o), m, p, r);
const LS = (pts, m, p, r, n) => add(new T.LatheGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], 0)), false, 'catmullrom', 0.5).getPoints(60).map(q => new T.Vector2(Math.max(0, q.x), q.y)), n || 96), m, p, r);   // (turned, its line smoothed)
const L = (pts, m, p, r, n) => add(new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), n || 80), m, p, r);
const O = (r0, t, m, p, r, arc, n) => add(new T.TorusGeometry(r0, t, 18, n || 96, arc || PI * 2), m, p, r);
const Q = (r0, m, p, s) => add(new T.SphereGeometry(r0, 48, 32), m, p, null, s);
const K = (r0, h, m, p, r, n) => add(new T.ConeGeometry(r0, h, n || 48), m, p, r);
const X = (pts, d, b, m, p, r) => add(ext(Array.isArray(pts) ? Sh(pts) : pts, d, b, 3), m, p, r);
const H = (pts, r0, m, n) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], q[2]))), n || 70, r0, 14), m);
const I = (r0, m, p, r) => at(p, r, null, () => { C(r0 * 1.35, r0 * 1.35, r0 * 0.35, m, [0, 0, 0], null, 28); C(r0, r0, r0 * 0.9, m, [0, r0 * 0.5, 0], null, 6); });
const PL = (w, h, m, p, r) => { const x = add(new T.PlaneGeometry(w, h), m, p, r); x.castShadow = false; return x; };
const pt = (c, k, d, p) => { const l = new T.PointLight(c, k, d); l.position.set(p[0], p[1], p[2]); cur.add(l); };
function tex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; }
function scr(x, w, h, n, col) { for (let i = 0; i < n; i++) { x.strokeStyle = col.replace('A', (Math.random() * 0.5).toFixed(2)); x.lineWidth = Math.random() * 2; x.beginPath(); const a = Math.random() * w, b = Math.random() * h; x.moveTo(a, b); x.lineTo(a + (Math.random() - 0.5) * 90, b + (Math.random() - 0.5) * 30); x.stroke(); } }
const decm = (t, r, o) => new T.MeshPhysicalMaterial(Object.assign({ map: t, transparent: true, roughness: r === undefined ? 0.55 : r, metalness: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }, o || {}));
// a card's own symbol, a flat print (js/cardicons.js); Y words
const SYM = {};
function symTex(id, col, bg) { return tex(512, 512, (x, w, h) => { if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); } const k = document.createElement('canvas'); k.width = k.height = 512; const y = k.getContext('2d'); if (SYM[id]) y.drawImage(SYM[id], bg ? 70 : 10, bg ? 70 : 10, bg ? 372 : 492, bg ? 372 : 492); y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, 512, 512); x.drawImage(k, 0, 0); }); }
const N = (id, w, col, p, r) => PL(w, w, decm(symTex(id, col)), p, r);
const NE = (id, w, col, k, p, r) => { const m = new T.MeshBasicMaterial({ map: symTex(id, '#ffffff'), color: lin(col).multiplyScalar(k || 1.6), transparent: true, toneMapped: false, depthWrite: false }); m.userData.glow = 1; return PL(w, w, m, p, r); };   // (lit)
function wordTex(t, font, col, bg, w, h) { return tex(w || 1024, h || 256, (x, W, HH) => { if (bg) { x.fillStyle = bg; x.fillRect(0, 0, W, HH); } const ls = String(t).split('\n'); let z = HH / ls.length * 0.86; x.textAlign = 'center'; x.textBaseline = 'middle'; const f = k => font.replace('$', Math.round(k)); do { x.font = f(z); z *= 0.95; } while (Math.max(...ls.map(l => x.measureText(l).width)) > W * 0.92 && z > 8); x.fillStyle = col; ls.forEach((l, i) => x.fillText(l, W / 2, HH / 2 + (i - (ls.length - 1) / 2) * z * 1.12)); }); }
const Y = (t, font, col, w, h, p, r, bg) => PL(w, h, decm(wordTex(t, font, col, bg, Math.round(1024 * Math.min(1, w / h / 2)) + 64, Math.round((1024 * Math.min(1, w / h / 2) + 64) * h / w))), p, r);
const wrap = (t, r0, h, a, p, o) => { const m = add(new T.CylinderGeometry(r0, r0, h, 64, 1, true, -a / 2, a), new T.MeshPhysicalMaterial(Object.assign({ map: t, roughness: 0.55, side: 2, polygonOffset: true, polygonOffsetFactor: -4 }, o || {})), p); m.renderOrder = 4; return m; };   // (a label round a can, its middle at the front)
function arcL(a, b, j, n, r0, c) { const A = new T.Vector3(...a), Z = new T.Vector3(...b), P = []; for (let i = 0; i <= n; i++) { const p = A.clone().lerp(Z, i / n); if (i && i < n) p.add(new T.Vector3((Math.random() - 0.5) * j, (Math.random() - 0.5) * j, (Math.random() - 0.5) * j)); P.push(p); } const cp = new T.CurvePath(); for (let i = 0; i < n; i++) cp.add(new T.LineCurve3(P[i], P[i + 1])); const m = add(new T.TubeGeometry(cp, n * 4, r0, 8), E(c || '#c9fbff', 1.7)); m.userData.nf = 1; }   // (a spark; it does not count in the framing)
const nf = m => { m.userData.nf = 1; return m; };
// a flame: tongues of light, white in the middle
function fire(p, s, cs) { cs = cs || ['#ff3a08', '#ff8a12', '#ffd84a', '#fff6c8']; at(p, null, s, () => cs.forEach((c, i) => { const k = 1 - i * 0.22; for (const [x, z, h, a] of [[0, 0, 2.2, 0], [-0.34, 0.1, 1.5, 0.22], [0.36, 0.05, 1.7, -0.2], [0.1, 0.3, 1.2, -0.05]]) { const P = []; for (let q = 0; q <= 12; q++) { const u = q / 12; P.push([Math.max(0.002, Math.sin(Math.min(1, u * 1.25 + 0.12) * PI) * 0.36 * k * (1 - u * 0.45)), u * h * k]); } const m = L(P, new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(1.5), toneMapped: false, transparent: true, opacity: i ? 0.8 : 0.62, depthWrite: false }), [x * k, i * 0.04, z * k + i * 0.02], [0, 0, a], 20); m.material.userData.glow = 1; m.renderOrder = 5 + i; } })); }
// smoke or vapour: soft balls
function puff(ps, c, o) { const t = tex(128, 128, (x, w) => { const q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.5, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, w, w); }); for (const [x, y, z, s] of ps) { const m = new T.Sprite(new T.SpriteMaterial({ map: t, color: lin(c), transparent: true, opacity: o || 0.6, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(s); m.renderOrder = 6; m.userData.nf = 1; cur.add(m); } }
const ENV = {};
function build(id) { const o = GOODS[id], mk = MK[o.m], s = new T.Scene(); s.environment = ENV[o.m] || (ENV[o.m] = studio(mk.env)); const g = new T.Group(); s.add(g); cur = g; seed = 11 + id.length * 13 + id.charCodeAt(0) * 7; o.f(); g.rotation.set(...(o.r || [0.22, -0.5, 0])); g.updateMatrixWorld(true); return { s, g, o, mk }; }
window.shoot = async (id, dbg) => {
    const { s, g, o, mk } = build(id), cam = new T.PerspectiveCamera(o.fov || 30, W0 / H0, 0.1, 200), bb = new T.Box3(), v = new T.Vector3();
    const each = f => g.traverse(m => { if (m.isMesh && !m.userData.nf) { const P = m.geometry.attributes.position, st = Math.max(1, Math.floor(P.count / 900)); for (let i = 0; i < P.count; i += st) f(v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld)); } });
    each(q => bb.expandByPoint(q)); const c = bb.getCenter(new T.Vector3()), rad = bb.getSize(new T.Vector3()).length() / 2, k0 = 3 / rad; g.scale.setScalar(k0); g.position.copy(c).multiplyScalar(-k0); g.updateMatrixWorld(true);
    cam.position.set(0, 0.9, 13); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; each(q => { q.project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); });
    const [fx, fy, fw, fh] = o.fit || mk.fit || [0.565, 0.555, 0.8, 0.84], sc = Math.min(fw * 2 / (x1 - x0), fh * 2 / (y1 - y0)) * (o.z || 1);   // (its middle and its most, as shares of the picture)
    const M = new T.Matrix4().set(sc, 0, 0, (fx * 2 - 1) - sc * (x0 + x1) / 2, 0, sc, 0, (1 - fy * 2) - sc * (y0 + y1) / 2, 0, 0, 1, 0, 0, 0, 0, 1);
    const tr = new T.Matrix4().set(sc, 0, 0, 0, 0, sc, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); const e = M.elements; const pm = cam.projectionMatrix.clone(); cam.projectionMatrix.copy(new T.Matrix4().set(sc, 0, 0, e[12], 0, sc, 0, e[13], 0, 0, 1, 0, 0, 0, 0, 1).multiply(pm)); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const k = new T.DirectionalLight(mk.key || '#ffffff', o.kk || mk.kk || 2.3); k.position.set(-4, 7, 6); k.castShadow = true; k.shadow.mapSize.set(1536, 1536); k.shadow.camera.left = k.shadow.camera.bottom = -4; k.shadow.camera.right = k.shadow.camera.top = 4; k.shadow.bias = -0.0006; k.shadow.normalBias = 0.03; k.shadow.radius = 5; s.add(k); const r = new T.DirectionalLight(mk.rim || '#ffffff', 3); r.position.set(5, 3, -6); s.add(r);
    R.toneMappingExposure = o.ex || mk.ex || 1.12; R.render(s, cam); const c2 = document.createElement('canvas'); c2.width = W0; c2.height = H0; const x = c2.getContext('2d'); x.drawImage(R.domElement, 0, 0);
    // the light alone (what it hides behind still hides it), blurred over: the bloom
    const back = []; let any = 0; g.traverse(m => { if (m.isMesh) { if (m.material.userData.glow) any = 1; else { back.push([m, m.material]); m.material = m.material.transparent && !m.material.depthWrite ? HID : BLK; } } else if (m.isSprite) { back.push([m, null]); m.visible = false; } });
    let bl = null; if (any) { R.shadowMap.enabled = false; R.render(s, cam); R.shadowMap.enabled = true; bl = document.createElement('canvas'); bl.width = W0; bl.height = H0; bl.getContext('2d').drawImage(R.domElement, 0, 0); } for (const [m, q] of back) { if (q) m.material = q; else m.visible = true; }
    const f = document.createElement('canvas'); f.width = OUT[0]; f.height = OUT[1]; const y = f.getContext('2d'); y.imageSmoothingQuality = 'high';
    y.filter = 'saturate(' + (o.sat || mk.sat || 1.3) + ') contrast(1.04) drop-shadow(0px 11px 10px rgba(0,0,0,.55))'; y.drawImage(c2, 0, 0, ...OUT); y.filter = 'none';
    if (bl) { y.globalCompositeOperation = 'lighter'; for (const [px, al] of [[5, 0.7], [18, 0.6]]) { y.filter = 'blur(' + px + 'px)'; y.globalAlpha = al * (o.bloom === undefined ? 1 : o.bloom); y.drawImage(bl, 0, 0, ...OUT); } y.filter = 'none'; y.globalAlpha = 1; y.globalCompositeOperation = 'source-over'; }
    y.globalCompositeOperation = 'destination-out'; for (const [a, b, c, d] of [[0, 0, 0, 22], [0, 0, 22, 0], [OUT[0], 0, OUT[0] - 22, 0], [0, OUT[1], 0, OUT[1] - 14]]) { const q = y.createLinearGradient(a, b, c, d); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = q; y.fillRect(0, 0, ...OUT); } y.globalCompositeOperation = 'source-over';   // (what runs off the edge fades)
    if (o.d2) o.d2(y, OUT[0], OUT[1]);
    g.traverse(m => { if (m.isMesh) { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); R.renderLists.dispose();
    return f.toDataURL(dbg ? 'image/png' : 'image/webp', 0.86);
};
const BLK = new T.MeshBasicMaterial({ colorWrite: false }), HID = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
// a sticker: a star burst with a word or two (MOREWATT!'s)
function burst(x, cx, cy, r, a, b, c1, c2) { x.save(); x.translate(cx, cy); x.rotate(0.2); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 10; x.shadowOffsetY = 5; x.beginPath(); for (let i = 0; i < 28; i++) { const t = i / 28 * 6.2832, q = i % 2 ? r * 0.8 : r; x[i ? 'lineTo' : 'moveTo'](Math.cos(t) * q, Math.sin(t) * q); } x.closePath(); x.fillStyle = c1 || '#ff2fae'; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = r * 0.06; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = c2 || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const fit = (t, y, z) => { do { x.font = Math.round(z) + 'px dela'; z *= 0.95; } while (x.measureText(t).width > r * 1.42); x.fillText(t, 0, y); }; if (b) { fit(a, -r * 0.26, r * 0.27); fit(b, r * 0.14, r * 0.56); } else fit(a, 0, r * 0.56); x.restore(); }
window.ready = async ids => { await Promise.all(['20px stencil', '20px dela', '20px michroma', '700 20px bodoni', 'italic 600 20px bodoniit', '800 20px mono', '700 20px syncopate', '800 20px unbounded', '20px marker', '900 20px bigst'].map(f => document.fonts.load(f))); await Promise.all(ids.map(id => new Promise(z => { const u = typeof cardIconUrl === 'function' && cardIconUrl(id, '#ffffff'); if (!u) return z(); const i = new Image(); i.width = i.height = 512; i.onload = () => { SYM[id] = i; z(); }; i.onerror = () => z(); i.src = u; }))); return ids.filter(i => !SYM[i]); };
