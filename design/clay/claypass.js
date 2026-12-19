// THE CLAY PASS (docs/CLAY-STYLE.md §8, §9): the followers' and the player's approved clay looks, made from the game's own models.
// One copy for both: the clay tool's pictures (design/clay/clayify.js) and the game's 3D view behind its switch, ?clay (view3d/gameview.js formBody;
// the owner, 2026-12-18: "I want to see them in game", "Clay: behind a switch", "Clay cube: yes, same switch", "Clay moves: still for now").
//   const K = clayKit(THREE, { N: 1024, M });   N: the clay maps' size (the tool 1024, the game 256); lite: plain materials for the game (no clearcoat or sheen);
//   M: forms-core.js's materials (its crystal is a crystal). K.form(id, build, abstract) gives the clay body of an approved id (K.IDS), or null.
// It keeps each model's shapes unless the owner changed them (a TOUCH entry): no new parts are invented here.
function clayKit(T, kit) {
  kit = kit || {}; const N = kit.N || 1024, LITE = !!kit.lite, M = kit.M || null, TAU = Math.PI * 2;
  // ── THE OWNER'S TOUCH-UPS, one entry an approved follower (CLAY-STYLE.md §8.1): each one's answers, so every picture and the game draw it the same
  const TOUCH = {
    // DUSTJAW (approved 2026-12-18): "keep pink-brown", "rubble: clay lumps", "most abstract", "mouth: dark clay"; then "Longer and equal width all around",
    // "Skinnier and dirt more irregular", "DUSTJAW: worm shorter". tube: its body's rings (32 points, 77 up to the tip's rounding, forms44.js No. 952) one width,
    // 0.7 of its mean, the trunk 10% longer; lumps: its rocks knobbly. The amounts are the agent's, proposed. (reshaped: it stands still in clay)
    dustjaw: { abstract: 1, tube: { ring: 32, body: 77, longer: 0.1, width: 0.7 }, lumps: 1, still: true },
    // ADOBE (approved 2026-12-18): "keep grey", "amber glass", "Straighter, no marshmallow shoes one straight stack", "One structure, like Eiffel Tower of stone,
    // thickkkkk". Its shape is the owner's change, so it is built here (adobeClay); the legs, the band, the taper and the amber the agent's, proposed.
    adobe: { build: 'adobe', still: true },
    // DUST FEELER (approved 2026-12-18): "black clay", "fine bristles", its mounds and the middle setting "as drafted": the plain pass.
    dustfeeler: { abstract: 0.5 },
    // HYDRA STONE (approved 2026-12-18): "blue clay", "real bubbles", "plastic crystal", "most abstract"; then blue bubbles "half sunken into a white froth" (bubbles);
    // "Weird lines in there that are greyish remove them" (drop: its foam streaks); its limbs "match the body water color" (plain, aoMin); "one swirling starfish
    // sort shape" (starfish: its body and limbs, #1a4fa8, one piece); "the froth layer clearly rested above the body" (rest, lift); "more like water or amoeba"
    // (jelly, blob). crystals: its faceted parts plastic crystal. zoom, high: the tool's camera. The amounts are the agent's, proposed.
    hydrastone: { abstract: 1, bubbles: true, crystals: true, drop: ['#9fd2ff'], plain: true, aoMin: .0025, zoom: 1, high: 1, still: true,
      starfish: { color: '#1a4fa8', arms: 3, swirl: 3.4, narrow: 6, rest: ['#eef8ff'], lift: ['#0b33e8'], jelly: true, blob: .08 } },
    // THE PLAYER, the cube (approved 2026-12-18, the fifth look: player-clay-v5-tactile): built here (playerClay), its shapes those of that picture; its second draft (PC):
    // higher, square-wave cables that run, a more convincing screen. Its body stands still; its cables move (the owner: "animate in that fashion")
    player: { build: 'player' }, player_angry: { build: 'player', angry: true },   // angry: its eyes red and slanted, as the game's (forms29.js _playerHD)
  };
  const IDS = Object.keys(TOUCH);

  // ── NOISE AND COLOUR
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const hs = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }, sm = t => t * t * (3 - 2 * t);
  function vn(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = sm(x - X), fy = sm(y - Y), fz = sm(z - Z); let r = 0;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) r += hs(X + i, Y + j, Z + k) * (i ? fx : 1 - fx) * (j ? fy : 1 - fy) * (k ? fz : 1 - fz); return r * 2 - 1; }
  const fbm = (x, y, z) => vn(x, y, z) * .6 + vn(x * 2.1, y * 2.1, z * 2.1) * .28 + vn(x * 4.7, y * 4.7, z * 4.7) * .12;
  const lin = c => new T.Color(c).convertSRGBToLinear(), lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b;
  // a material: physical in the tool, plain in the game (lite), the physical-only settings dropped there
  const PHYS = ['clearcoat', 'clearcoatRoughness', 'sheen', 'reflectivity', 'transmission'];
  const mat = p => { if (LITE) { for (const k of PHYS) delete p[k]; return new T.MeshStandardMaterial(p); } return new T.MeshPhysicalMaterial(p); };

  // ── THE CLAY MAPS (the player's: mottling, dust and lint, grain, dents, fingerprints, hairline scratches, satin), drawn at N px (pattern sizes scale with it)
  const q = N / 1024, canvas = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')]; };
  const [bc, bg] = canvas(); { const img = bg.createImageData(N, N), d = img.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = 128 + fbm(x / (90 * q), y / (90 * q), 1) * 30 + fbm(x / (9 * q), y / (9 * q), 5) * 7 + (rnd() - .5) * 10; const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } bg.putImageData(img, 0, 0);
    for (let k = 0; k < 7; k++) { const cx = rnd() * N, cy = rnd() * N, a = rnd() * 3, sx = .8 + rnd() * .5; bg.save(); bg.translate(cx, cy); bg.rotate(a); bg.lineWidth = 1.6 * q; for (let i = 0; i < 22; i++) { const c = i % 2 ? 95 : 160; bg.strokeStyle = 'rgba(' + c + ',' + c + ',' + c + ',.22)'; bg.beginPath(); bg.ellipse(0, 0, (4 + i * 3.4) * sx * q, (4 + i * 2.5) * q, 0, 0, 7); bg.stroke(); } bg.restore(); }
    for (let k = 0; k < 5; k++) { bg.strokeStyle = 'rgba(90,90,90,.35)'; bg.lineWidth = q; bg.beginPath(); let x = rnd() * N, y = rnd() * N; bg.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (rnd() - .5) * 60 * q; y += ((rnd() - .5) * 20 + 8) * q; bg.lineTo(x, y); } bg.stroke(); } }
  const bump = new T.CanvasTexture(bc); bump.wrapS = bump.wrapT = T.RepeatWrapping;
  const [cc, cg] = canvas(); { const img = cg.createImageData(N, N), d = img.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = 236 + fbm(x / (140 * q), y / (140 * q), 9) * 14 + fbm(x / (25 * q), y / (25 * q), 3) * 5; const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = Math.min(255, v); d[i + 3] = 255; } cg.putImageData(img, 0, 0);
    for (let k = 0; k < 160; k++) { const x = rnd() * N, y = rnd() * N, r = Math.max(.5, (.6 + rnd() * 1.6) * q), c = rnd() < .7 ? 70 + rnd() * 60 : 255; cg.fillStyle = 'rgba(' + c + ',' + c + ',' + (c - 10) + ',' + (.35 + rnd() * .4) + ')'; cg.beginPath(); cg.arc(x, y, r, 0, 7); cg.fill(); } }
  const cmap = new T.CanvasTexture(cc); cmap.wrapS = cmap.wrapT = T.RepeatWrapping; cmap.encoding = T.sRGBEncoding;
  const [rc, rg] = canvas(); { const img = rg.createImageData(N, N), d = img.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = 150 + fbm(x / (120 * q), y / (120 * q), 4) * 45; const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } rg.putImageData(img, 0, 0); }
  const rmap = new T.CanvasTexture(rc); rmap.wrapS = rmap.wrapT = T.RepeatWrapping;

  // ── MATERIALS
  const clays = new Map();
  function clayOf(c0, ab) {   // the part's own colour, into clay's range (stored colours are linear, as the game draws them): the dark metals lifted to a mid clay
    const hsl = {}; c0.getHSL(hsl); const l = Math.min(.82, Math.max(hsl.l, .2)), s = Math.min(.8, hsl.s * .9), bs = .0055 * (1 + (ab || 0) * .6);
    const key = Math.round(hsl.h * 60) + ',' + Math.round(s * 20) + ',' + Math.round(l * 20) + ',' + bs; if (clays.has(key)) return clays.get(key);
    const m = mat({ color: new T.Color().setHSL(hsl.h, s, l), map: cmap, bumpMap: bump, bumpScale: bs, roughnessMap: rmap, roughness: .85, metalness: 0, clearcoat: .08, clearcoatRoughness: .5, sheen: lin(0x5a5048), envMapIntensity: .45 });
    clays.set(key, m); return m; }
  const bead = c => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .85, roughness: .45, bumpMap: bump, bumpScale: .002, toneMapped: false });
  const plastic = (c, op) => mat({ color: c, emissive: c, emissiveIntensity: .18, roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, transparent: true, opacity: op, envMapIntensity: 1.6, depthWrite: false });
  const water = mat({ color: lin(0x2a78e4), emissive: lin(0x0b3a8c), emissiveIntensity: .35, roughness: .02, metalness: 0, clearcoat: 1, clearcoatRoughness: .01, reflectivity: 1, transparent: true, opacity: .78, envMapIntensity: 3, depthWrite: false });
  const froth = mat({ color: lin(0xf4f7fa), map: cmap, bumpMap: bump, bumpScale: .008, roughness: .55, metalness: 0, clearcoat: .35, clearcoatRoughness: .3, sheen: lin(0xdfe8f2), envMapIntensity: .7 });
  const jelly = () => mat({ color: lin(0x2470dc), emissive: lin(0x0a2f6e), emissiveIntensity: .35, roughness: .05, metalness: 0, clearcoat: 1, clearcoatRoughness: .02, reflectivity: .9, bumpMap: bump, bumpScale: .0015, transparent: true, opacity: .84, envMapIntensity: 2.6, depthWrite: true });
  const avgs = new Map(), avg = tx => { if (avgs.has(tx)) return avgs.get(tx); let c = new T.Color(1, 1, 1);   // a painted map's mean colour
    try { const cv = document.createElement('canvas'); cv.width = cv.height = 1; const x = cv.getContext('2d'); x.drawImage(tx.image, 0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data;
      c = new T.Color(d[0] / 255, d[1] / 255, d[2] / 255); if (tx.encoding === T.sRGBEncoding) c.convertSRGBToLinear(); } catch (e) {} avgs.set(tx, c); return c; };

  // ── SHAPES
  function weld(g) { const p = g.attributes.position, nm = g.attributes.normal, mp = new Map(); for (let i = 0; i < p.count; i++) { const kk = p.getX(i).toFixed(4) + ',' + p.getY(i).toFixed(4) + ',' + p.getZ(i).toFixed(4); let a = mp.get(kk); if (!a) { a = [0, 0, 0, []]; mp.set(kk, a); } a[0] += nm.getX(i); a[1] += nm.getY(i); a[2] += nm.getZ(i); a[3].push(i); }
    for (const a of mp.values()) { const l = Math.hypot(a[0], a[1], a[2]) || 1; for (const i of a[3]) nm.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } nm.needsUpdate = true; }
  function lumpBox(w, h, d, r, seg, o) { o = o || {}; const g = new T.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r, s = o.seed || 0, f = o.freq || 1.3;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-ix, Math.min(ix, v.x)), Math.max(-iy, Math.min(iy, v.y)), Math.max(-iz, Math.min(iz, v.z))); n.subVectors(v, c); if (n.lengthSq() > 0) n.normalize(); v.copy(c).addScaledVector(n, r);
      v.addScaledVector(n, fbm(v.x * f + s, v.y * f + s * 2, v.z * f + s * 3) * (o.amp || 0));
      if (o.flare) { const t = (d / 2 - v.z) / d, k = 1 + o.flare * Math.max(0, t - .55) / .45; v.x *= k; v.y *= k; }   // pressed onto the body: wider at the back
      if (o.skew) v.x += o.skew * v.y;
      p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); weld(g); return g; }
  function bulged(w, h, k) { const g = new T.PlaneGeometry(w, h, 40, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2), y = p.getY(i) / (h / 2); p.setZ(i, k * (1 - x * x * .9) * (1 - y * y * .9)); } g.computeVertexNormals(); return g; }
  function snake(pts, rad, m, wob, sd) { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), g = new T.Group(), tg = new T.TubeGeometry(c, LITE ? 24 : 60, rad, LITE ? 10 : 18, false);
    if (wob) { const p = tg.attributes.position, qv = new T.Vector3(), rs = LITE ? 11 : 19, sg = LITE ? 24 : 60; for (let i = 0; i < p.count; i++) { const u = Math.floor(i / rs) / sg, cp = c.getPoint(Math.min(1, u)); qv.set(p.getX(i), p.getY(i), p.getZ(i)); const k = 1 + fbm(qv.x * 5 + sd, qv.y * 5, qv.z * 5 + sd) * wob; qv.sub(cp).multiplyScalar(k).add(cp); p.setXYZ(i, qv.x, qv.y, qv.z); } tg.computeVertexNormals(); }
    const sh = me => { me.castShadow = me.receiveShadow = true; me.userData.done = true; return me; };
    g.add(sh(new T.Mesh(tg, m))); for (const u of [0, 1]) { const b = sh(new T.Mesh(new T.SphereGeometry(rad * (1 + (u ? .06 : 0)), LITE ? 12 : 20, LITE ? 10 : 16), m)); b.position.copy(c.getPoint(u)); g.add(b); } return g; }
  const done = me => { me.castShadow = me.receiveShadow = true; me.userData.done = true; return me; };

  // ── THE PLAYER, the cube (CLAY-STYLE.md: the fifth look, approved): its one-piece body, the pressed-on frame, the dark screen with a faint dome, its two green
  // dashes, thin glass, the vent on its right, the disk tray on the right under the monitor, four grey cables. Its sizes are the picture's (player-clay-v5-tactile.html).
  // The second look, approved 2026-12-18 ("Clay cube: approved", its third draft; the owner, 2026-12-18: "The player character should float higher and the cables should be square wave shaped that animate in that fashion and the
  // screen should be more convincing"): LIFT, how much higher it floats; the cables, square waves whose steps run down them; the screen a CRT's: a dark recess round
  // the glass, a dim phosphor glow with scanlines darker to its corners, a deeper bulge of glass with a window's reflection on it, and its eyes' glow on the glass.
  // The amounts are the agent's, proposed.
  const PC = { LIFT: .9, wave: { amp: .1, len: .9, speed: .09, frames: 24, rad: .045, end: 1.07 } };
  const glowTex = (inner, outer) => { const [c, x] = [document.createElement('canvas'), null]; c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, inner); r.addColorStop(.45, outer); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); };
  let crtTex = null; function crt() { if (crtTex) return crtTex; const S = LITE ? 256 : 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    const r = g.createRadialGradient(S * .5, S * .48, S * .05, S * .5, S * .5, S * .72); r.addColorStop(0, '#2f5e44'); r.addColorStop(.5, '#173326'); r.addColorStop(1, '#020403'); g.fillStyle = r; g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 3) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, S, 1); }                      // scanlines
    for (let k = 0; k < S * 6; k++) { const v = Math.floor(rnd() * 40); g.fillStyle = 'rgba(' + v + ',' + (v + 20) + ',' + v + ',.12)'; g.fillRect(rnd() * S, rnd() * S, 1, 1); }   // a little phosphor grain
    crtTex = new T.CanvasTexture(c); crtTex.encoding = T.sRGBEncoding; return crtTex; }
  let shineTex = null; function shine() { if (shineTex) return shineTex; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
    g.save(); g.translate(S * .3, S * .26); g.rotate(-.5); const l = g.createLinearGradient(0, -S * .12, 0, S * .12); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.55)'); l.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = l; g.beginPath(); g.ellipse(0, 0, S * .32, S * .09, 0, 0, 7); g.fill(); g.restore();                // a window's reflection, upper left
    g.save(); g.translate(S * .74, S * .8); g.rotate(-.5); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(0, 0, S * .16, S * .03, 0, 0, 7); g.fill(); g.restore();   // a fainter one, lower right
    const e = g.createRadialGradient(S / 2, S / 2, S * .38, S / 2, S / 2, S * .72); e.addColorStop(0, 'rgba(255,255,255,0)'); e.addColorStop(1, 'rgba(255,255,255,.22)'); g.fillStyle = e; g.fillRect(0, 0, S, S);   // its edge catching light
    shineTex = new T.CanvasTexture(c); return shineTex; }
  // a cable's centre line: a square wave (steps of amp to each side, len a whole wave) running down from its socket, its corners rounded as clay is; phase moves the steps down
  function wavePath(x, y0, z, L, dir, phase) { const W = PC.wave, P = [], N = 600;
    for (let i = 0; i <= N; i++) { const s = L * i / N, on = Math.min(1, s / .07), o = W.amp * on * Math.tanh(10 * Math.sin(TAU * (s - phase) / W.len));
      P.push(new T.Vector3(x + dir[0] * o, y0 - s, z + dir[1] * o)); }
    let tot = 0; const acc = [0]; for (let i = 1; i < P.length; i++) { tot += P[i].distanceTo(P[i - 1]); acc.push(tot); }   // even steps along it, so the flats keep their points
    const M = LITE ? 48 : 96, out = []; let j = 0; for (let k = 0; k <= M; k++) { const want = tot * k / M; while (j < acc.length - 2 && acc[j + 1] < want) j++; const f = (want - acc[j]) / Math.max(1e-9, acc[j + 1] - acc[j]); out.push(P[j].clone().lerp(P[j + 1], f)); }
    return out; }
  function playerClay(angry) {
    const g = new T.Group(), P = new T.Group(); g.add(P); P.position.y = PC.LIFT;
    const BW = 1.5, BH = 1.63, BD = 1.3, topY = 2.36, cy = topY - BH / 2, mcy = 1.75, under = topY - BH, sw = BW * .7, sh = 1.22 * .6;
    const C = { body: 0xd8c7a1, frame: 0xe8dcbc, vent: 0xb49f78, cable: 0x8f9296 }, pcs = new Map();
    const cl = (c, rep) => { rep = rep || 1; const kk = c + '/' + rep; if (pcs.has(kk)) return pcs.get(kk);   // the picture's own clay: its colours as they are, each piece's maps at its own scale
      const m = mat({ color: lin(c), map: cmap, bumpMap: bump, bumpScale: .0055, roughnessMap: rmap, roughness: .85, metalness: 0, clearcoat: .08, clearcoatRoughness: .5, sheen: lin(0x5a5048), envMapIntensity: .45 });
      if (rep !== 1) for (const k of ['map', 'bumpMap', 'roughnessMap']) { m[k] = m[k].clone(); m[k].needsUpdate = true; m[k].repeat.set(rep, rep); }
      pcs.set(kk, m); return m; };
    const add = me => { P.add(me); return me; }, flat = me => { me.castShadow = false; me.receiveShadow = false; me.userData.done = true; return me; };
    const body = add(done(new T.Mesh(lumpBox(BW, BH, BD, .2, LITE ? 20 : 48, { amp: .018, freq: 1.2, seed: 1, skew: .006 }), cl(C.body, 1.4)))); body.position.y = cy;
    const fr = add(done(new T.Mesh(lumpBox(sw + .2, sh + .2, .12, .055, LITE ? 12 : 30, { amp: .007, freq: 3, seed: 3, flare: .035 }), cl(C.frame, .8)))); fr.position.set(.005, mcy + .004, BD / 2 + .03); fr.rotation.z = -.006;
    // THE SCREEN: a dark recess inside the frame; the tube's face, dim phosphor (scanlines, darker to its corners); the eyes; their glow; the bulging glass and its reflections
    const rec = add(flat(new T.Mesh(lumpBox(sw + .04, sh + .04, .09, .05, LITE ? 8 : 16, {}), new T.MeshStandardMaterial({ color: lin(0x0b0d0c), roughness: .9 })))); rec.position.set(0, mcy, BD / 2 + .075);
    const face = new T.MeshStandardMaterial({ color: 0xffffff, map: crt(), emissive: lin(0x2a6a48), emissiveMap: crt(), emissiveIntensity: .8, roughness: .6 });
    const pane = add(flat(new T.Mesh(bulged(sw - .04, sh - .04, .05), face))); pane.position.set(0, mcy, BD / 2 + .12);
    const eye = angry ? 0xff2222 : 0x00ff88, em = new T.MeshStandardMaterial({ color: lin(eye), emissive: lin(eye), emissiveIntensity: .85, roughness: .45, bumpMap: bump, bumpScale: .002, toneMapped: false });
    const halo = new T.MeshBasicMaterial({ map: glowTex(angry ? 'rgba(255,60,60,.9)' : 'rgba(80,255,170,.9)', angry ? 'rgba(255,40,40,.25)' : 'rgba(0,255,136,.22)'), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    for (const [x, dy0, sd, s] of [[-.2, .004, 9, -1], [.205, -.006, 13, 1]]) { const a = angry ? s * -.35 : 0, dy = dy0 + (angry && s < 0 ? .05 : 0), cx = .1 * Math.cos(a), cz = .1 * Math.sin(a);
      const e = snake([[x - cx, dy - cz, 0], [x + cx, dy + .004 + cz, 0]], .03, em, .1, sd); e.position.set(0, mcy - .03, BD / 2 + .172); e.traverse(o => o.castShadow = false); P.add(e);
      const h = add(flat(new T.Mesh(new T.PlaneGeometry(.46, .24), halo))); h.position.set(x, mcy - .03 + dy, BD / 2 + .2); }
    const glass = add(flat(new T.Mesh(bulged(sw - .02, sh - .02, .085), mat({ color: 0xffffff, roughness: .02, transparent: true, opacity: .16, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 2.6, depthWrite: false })))); glass.position.set(0, mcy, BD / 2 + .135);
    const sheen2 = add(flat(new T.Mesh(bulged(sw - .02, sh - .02, .085), new T.MeshBasicMaterial({ map: shine(), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .8 })))); sheen2.position.set(0, mcy, BD / 2 + .138);
    const v = add(done(new T.Mesh(lumpBox(.1, .46, .5, .045, LITE ? 8 : 20, { amp: .006, freq: 4, seed: 7, flare: .04 }), cl(C.vent, .5)))); v.position.set(BW / 2 + .02, mcy - .04, .12);
    for (let i = 0; i < 3; i++) { const l = snake([[0, 0, -.17], [0, .005 * (i - 1), .17]], .024, cl(C.frame, .3), .15, i * 4); l.position.set(BW / 2 + .085, mcy - .16 + i * .12, .12); P.add(l); }
    const tray = add(done(new T.Mesh(lumpBox(.5, .13, .07, .03, LITE ? 8 : 20, { amp: .004, freq: 5, seed: 11, flare: .05 }), cl(C.frame, .5)))); tray.position.set(.375, 1.19, BD / 2 + .02); tray.rotation.z = .008;
    const slot = snake([[-.17, 0, 0], [.17, .003, 0]], .02, cl(C.frame, .3), .1, 21); slot.position.set(.375, 1.19, BD / 2 + .065); P.add(slot);
    // THE CABLES: square waves sideways (seen from the front), a frame of each for a run of phases, the steps running down them; each cable a quarter wave behind the last
    const W = PC.wave, L = under + PC.LIFT - W.end, cm = cl(C.cable, .6), cables = [];
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], t) => { const x = sx * BW * .24, z = sz * BD * .22, frames = [];
      for (let f = 0; f < W.frames; f++) { const pts = wavePath(x, under + .03, z, L, [1, 0], (f / W.frames + t * .25) * W.len);
        frames.push({ geo: new T.TubeGeometry(new T.CatmullRomCurve3(pts), LITE ? 64 : 140, W.rad, LITE ? 8 : 14, false), end: pts[pts.length - 1] }); }
      const tube = add(done(new T.Mesh(frames[0].geo, cm))), cap0 = add(done(new T.Mesh(new T.SphereGeometry(W.rad * 1.05, LITE ? 10 : 18, LITE ? 8 : 14), cm))), cap1 = add(done(new T.Mesh(cap0.geometry, cm)));
      cap0.position.set(x, under + .03, z); cap1.position.copy(frames[0].end); tube.userData.dynamic = true; cap1.userData.dynamic = true; cables.push({ tube, cap1, frames }); });
    let shown = -1; const at = t => { const f = ((Math.floor((t || 0) * W.speed / W.len * W.frames) % W.frames) + W.frames) % W.frames; if (f === shown) return; shown = f;
      for (const c of cables) { c.tube.geometry = c.frames[f].geo; c.cap1.position.copy(c.frames[f].end); } };
    // update(t): the cables at time t (the tool's pictures; the game's posing, which finds them moving); tick(seconds): by the game's clock, so the creep keeps its slow pace
    // (the game's own poses loop over a short period)
    return { g, update: t => at(t), tick: sec => at(sec) };
  }

  // ── ADOBE, rebuilt in clay by the owner's words (TOUCH.adobe): one straight stack of grey bricks on four thick legs, an amber glass core inside
  function adobeClay() {
    const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(2.1);
    const CH = .135, J = .02, bh = CH - J, TH = .13, LEG = .3, NL = 3, NB = 6;      // a course; the gap; a brick's height; a wall's thickness; a leg's width; leg courses; body courses
    const W0 = .6, W1 = .44, W2 = .31;                                              // half-widths: the legs' feet, the band over them, the top
    const greys = [0x9b9b98, 0x8e8f8d, 0x83868b].map(c => clayOf(lin(c), 0)), pale = clayOf(lin(0xd2ccc0), 0);
    const bk = (lx, ly, lz, x, y, z, m) => { const me = done(new T.Mesh(lumpBox(lx, ly, lz, .012, LITE ? 3 : 6, { amp: .002, freq: 9, seed: (x * 31 + y * 17 + z * 7) % 5 }), m || greys[Math.abs(Math.round(x * 41 + y * 29 + z * 13)) % 3]));
      me.position.set(x, y, z); me.rotation.y = .015 * Math.sin(x * 50 + y * 70); b.add(me); return me; };
    const yOf = k => (k + .5) * CH;
    // the legs: one square brick a course at each corner, stepping in as they rise (splayed out at the foot, as the Eiffel Tower's)
    for (let k = 0; k < NL; k++) { const w = W0 + (W1 - W0) * (k / NL), c = w - LEG / 2; for (const sx of [-1, 1]) for (const sz of [-1, 1]) bk(LEG - J, bh, LEG - J, sx * c, yOf(k), sz * c); }
    // a ring course: front and back walls run corner to corner on even courses, the sides on odd ones, so the corners lock
    const ring = (k, w, skip) => { const y = yOf(k), full = k % 2 === 0, o = w - TH / 2;
      for (const s of [-1, 1]) { const n = 3, L = 2 * w / n; for (let i = 0; i < n; i++) { const a = -w + (i + .5) * L; full ? bk(L - J, bh, TH, a, y, s * o) : bk(TH, bh, L - J, s * o, y, a); }
        const span = 2 * (w - TH), m = 2, L2 = span / m; for (let i = 0; i < m; i++) { const a = -span / 2 + (i + .5) * L2; if (skip && skip(s, i, full)) continue; full ? bk(TH, bh, L2 - J, s * o, y, a) : bk(L2 - J, bh, TH, a, y, s * o); } } };
    ring(NL, W1);                                                                    // the band over the legs: the whole stack stands on it
    let PL = 0;
    for (let k = 1; k <= NB; k++) { const w = W1 + (W2 - W1) * (k / NB);              // the body: straight, stepping in a little each course
      ring(NL + k, w, k === 4 ? (s, i, full) => { if (!full && s === 1 && i === 1) { PL = 2 * (w - TH) / 2; return true; } return false; } : null); }
    // the pale brick standing a little out of its face, fourth body course (a course whose front is two bricks), right of the middle as you face it
    { const k = NL + 4, w = W1 + (W2 - W1) * (4 / NB), span = 2 * (w - TH), a = span / 4; bk(PL - J - .01, bh - .015, TH + .05, a, yOf(k), w - TH / 2 + .05, pale); }
    // the top: four bricks round a small gap, its light coming up it
    { const k = NL + NB + 1, w = W2, e = .05, y = yOf(k), A = w + e - J, B2 = w - e - J, c1 = (w - e) / 2, c2 = (w + e) / 2;
      bk(A, bh, B2, -c1, y, -c2); bk(B2, bh, A, c2, y, -c1); bk(A, bh, B2, c1, y, c2); bk(B2, bh, A, -c2, y, c1); }
    // the core: amber glass filling the inside, lit from within; its light shows between the bricks, up the top's gap and under the legs
    const amber = mat({ color: lin(0xc9731a), emissive: lin(0xff8a1e), emissiveIntensity: .55, roughness: .06, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.5 });
    const y0 = yOf(NL) - CH / 2, y1 = yOf(NL + NB) + CH / 2 - .01, wi = W1 - TH - .005, wt = W2 + (W1 - W2) / NB - TH - .005;
    const core = done(new T.Mesh(new T.CylinderGeometry(wt * Math.SQRT2, wi * Math.SQRT2, y1 - y0, 4, 1), amber)); core.rotation.y = Math.PI / 4; core.position.y = (y0 + y1) / 2; b.add(core);
    const under = done(new T.Mesh(lumpBox(2 * (W1 - LEG) + .04, .05, 2 * (W1 - LEG) + .04, .02, 6, {}), amber)); under.position.y = y0 - .01; b.add(under);
    if (!LITE) { const L = new T.PointLight(0xff9a3a, 1.6, 2.6, 2); L.position.set(0, (y0 + y1) / 2 * 2.1, 0); g.add(L); const L2 = new T.PointLight(0xffa040, 1.1, 1.6, 2); L2.position.set(0, (y0 - .05) * 2.1, 0); g.add(L2); }
    return { g, b, update() {} };
  }

  // ── TOUCH-UP "starfish": the parts of one colour (a body and its limbs) replaced by one piece: a low dome whose arms sweep round it in a swirl;
  // rest: parts lifted to sit on its surface; lift: parts raised as much as the biggest of those; jelly: it looks like water; blob: its edge uneven
  function starfish(B, sf) { const parts = [], box = new T.Box3(); let core = null; B.g.updateMatrixWorld(true);
    const hex = o => o.isMesh && o.material.color ? '#' + o.material.color.getHexString() : '', szx = o => new T.Box3().setFromObject(o).getSize(new T.Vector3()).x;
    B.g.traverse(o => { if (hex(o) === sf.color) { parts.push(o); box.union(new T.Box3().setFromObject(o)); if (o.geometry.type === 'SphereGeometry' && (!core || szx(o) > szx(core))) core = o; } });
    if (!core) return;
    const cb = new T.Box3().setFromObject(core), c = cb.getCenter(new T.Vector3()), cs = cb.getSize(new T.Vector3()), r0 = Math.max(cs.x, cs.z) * .3, H = cs.y * .95, yb = cb.min.y;
    let rt = 0; for (const p of [box.min, box.max]) rt = Math.max(rt, Math.abs(p.x - c.x), Math.abs(p.z - c.z)); rt *= .92;
    const NU = LITE ? 24 : 48, NP = LITE ? 120 : 240, P = [], I = [], A = sf.arms || 3, SW = sf.swirl || 1.5, T0 = H * .32, LP = sf.narrow || 3;
    for (let i = 0; i <= NU; i++) { const u = i / NU; for (let j = 0; j < NP; j++) { const ph = j / NP * TAU, lobe = Math.pow(.5 + .5 * Math.cos(A * ph), LP), R = (r0 + (rt - r0) * lobe) * (1 + (sf.blob || 0) * fbm(Math.cos(ph) * 1.8 + 3, Math.sin(ph) * 1.8, u * .8)), a = ph + SW * Math.pow(u, 1.6);
      const d = u * R, y = yb + H * .9 * Math.pow(Math.max(0, 1 - (d / r0) * (d / r0)), .8) + T0 * Math.pow(Math.max(0, 1 - Math.pow(u, 3)), .5);   // a low dome in the middle, the arms flat plates thinning to their tips
      P.push(c.x + u * R * Math.cos(a), y, c.z + u * R * Math.sin(a)); } }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NP; j++) { const a = i * NP + j, b2 = i * NP + (j + 1) % NP; I.push(a, b2, a + NP, b2, b2 + NP, a + NP); }
    const bc = P.length / 3; P.push(c.x, yb, c.z); for (let j = 0; j < NP; j++) I.push(bc, NU * NP + j, NU * NP + (j + 1) % NP);   // its flat underside
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
    const star = new T.Mesh(geo, new T.MeshStandardMaterial({ color: new T.Color(sf.color) })); if (sf.jelly) star.userData.jelly = true; parts.forEach(o => o.parent.remove(o)); B.g.add(star); B.g.updateMatrixWorld(true);
    geo.applyMatrix4(new T.Matrix4().copy(B.g.matrixWorld).invert()); geo.computeVertexNormals(); B.g.updateMatrixWorld(true);
    const rs = [], ls = [], rc = new T.Raycaster(); let big = 0, bigLift = 0;
    B.g.traverse(o => { if ((sf.rest || []).includes(hex(o))) rs.push(o); else if ((sf.lift || []).includes(hex(o))) ls.push(o); });
    for (const o of rs) { const bb = new T.Box3().setFromObject(o), ct = bb.getCenter(new T.Vector3()); rc.set(new T.Vector3(ct.x, bb.max.y + 5, ct.z), new T.Vector3(0, -1, 0)); const h = rc.intersectObject(star)[0]; if (!h) continue;
      const dy = Math.max(0, h.point.y - (bb.min.y + (bb.max.y - bb.min.y) * .2)), sz = bb.getSize(new T.Vector3()).x, w = o.getWorldPosition(new T.Vector3()); w.y += dy; o.position.copy(o.parent.worldToLocal(w)); o.updateMatrixWorld(true);
      if (sz > big) { big = sz; bigLift = dy; } }
    for (const o of ls) { const w = o.getWorldPosition(new T.Vector3()); w.y += bigLift; o.position.copy(o.parent.worldToLocal(w)); o.updateMatrixWorld(true); } }

  // ── THE PASS: a model's own parts made clay (no new shapes but the touch-ups'): solid parts clay in their own colour; glowing parts lit beads; halos, lines and sprites
  // left out; crystals and see-through parts clear plastic; each part pushed a little out of true by one smooth field; plain boxes rounded; from abstract 0.7 fine ridges
  // smoothed away and faceted rocks made lumps; the smallest bits left out as it grows more abstract
  const FACETED = { IcosahedronGeometry: 1, DodecahedronGeometry: 1, OctahedronGeometry: 1, TetrahedronGeometry: 1, PolyhedronGeometry: 1 };
  function convert(B, touch, ABSTRACT) { touch = touch || {}; B.g.updateMatrixWorld(true);
    const size0 = new T.Box3().setFromObject(B.g).getSize(new T.Vector3()).length() || 1;
    const amp = size0 * (.004 + ABSTRACT * .010), fq = 2.2 / Math.max(.5, size0 * .4);
    const push = (g, mw) => { const p = g.attributes.position, w = new T.Vector3(), inv = new T.Matrix4().copy(mw).invert(), d = new T.Vector3();   // one smooth field in the model's space: touching parts stay touching
      for (let i = 0; i < p.count; i++) { w.fromBufferAttribute(p, i).applyMatrix4(mw); d.set(fbm(w.x * fq, w.y * fq, w.z * fq), fbm(w.x * fq + 17, w.y * fq, w.z * fq), fbm(w.x * fq, w.y * fq + 31, w.z * fq)).multiplyScalar(amp);
        w.add(d).applyMatrix4(inv); p.setXYZ(i, w.x, w.y, w.z); } g.computeVertexNormals(); };
    function roundBox(gp) { const w = gp.width, h = gp.height, d = gp.depth, r = Math.min(w, h, d) * (.18 + ABSTRACT * .27), sg = LITE ? 6 : 12, g = new T.BoxGeometry(w, h, d, sg, sg, sg), p = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-(w / 2 - r), Math.min(w / 2 - r, v.x)), Math.max(-(h / 2 - r), Math.min(h / 2 - r, v.y)), Math.max(-(d / 2 - r), Math.min(d / 2 - r, v.z)));
        n.subVectors(v, c); if (n.lengthSq() > 0) n.normalize(); v.copy(c).addScaledVector(n, r); p.setXYZ(i, v.x, v.y, v.z); } g.userData.weld = true; return g; }
    function relax(g, n) { const p = g.attributes.position, col = g.attributes.color, key = new Map(), id = new Int32Array(p.count); let u = 0;   // Taubin's smoothing: no shrinking
      for (let i = 0; i < p.count; i++) { const kk = p.getX(i).toFixed(4) + ',' + p.getY(i).toFixed(4) + ',' + p.getZ(i).toFixed(4); if (!key.has(kk)) key.set(kk, u++); id[i] = key.get(kk); }
      const nb = Array.from({ length: u }, () => new Set()), ix = g.index ? g.index.array : null, nt = ix ? ix.length : p.count;
      for (let t = 0; t < nt; t += 3) { const a = id[ix ? ix[t] : t], b = id[ix ? ix[t + 1] : t + 1], c = id[ix ? ix[t + 2] : t + 2]; nb[a].add(b).add(c); nb[b].add(a).add(c); nb[c].add(a).add(b); }
      const P = new Float32Array(u * 3), C = col ? new Float32Array(u * 3) : null; for (let i = 0; i < p.count; i++) { P.set([p.getX(i), p.getY(i), p.getZ(i)], id[i] * 3); if (C) C.set([col.getX(i), col.getY(i), col.getZ(i)], id[i] * 3); }
      const step = (A, f) => { const Bq = A.slice(); for (let v = 0; v < u; v++) { if (!nb[v].size) continue; let x = 0, y = 0, z = 0; for (const w of nb[v]) { x += A[w * 3]; y += A[w * 3 + 1]; z += A[w * 3 + 2]; } const k = nb[v].size;
        Bq[v * 3] += f * (x / k - A[v * 3]); Bq[v * 3 + 1] += f * (y / k - A[v * 3 + 1]); Bq[v * 3 + 2] += f * (z / k - A[v * 3 + 2]); } A.set(Bq); };
      for (let r = 0; r < n; r++) { step(P, .5); step(P, -.53); if (C) step(C, .5); }
      for (let i = 0; i < p.count; i++) { p.setXYZ(i, P[id[i] * 3], P[id[i] * 3 + 1], P[id[i] * 3 + 2]); if (C) col.setXYZ(i, C[id[i] * 3], C[id[i] * 3 + 1], C[id[i] * 3 + 2]); }
      if (col) col.needsUpdate = true; g.userData.weld = true; }
    let lumpN = 0; function lump(g) { g.computeBoundingBox(); const bb = g.boundingBox, c = bb.getCenter(new T.Vector3()), d = bb.getSize(new T.Vector3()), irr = touch.lumps || 0;   // lumps: knobbly, each its own way
      const s = new T.SphereGeometry(.5, LITE ? 16 : 32, LITE ? 12 : 24), k = ++lumpN * 7.31;
      if (irr) { const p = s.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
        v.multiplyScalar(1 + irr * (.42 * fbm(v.x * 2.6 + k, v.y * 2.6, v.z * 2.6 - k) + .14 * fbm(v.x * 7 - k, v.y * 7 + k, v.z * 7))); if (v.y < -.2) v.y = -.2 - (v.y + .2) * .35; p.setXYZ(i, v.x, v.y, v.z); }
        s.scale(1 + irr * .35 * Math.sin(k), 1 - irr * .25 * Math.abs(Math.cos(k * 1.7)), 1 + irr * .3 * Math.cos(k * 2.3)); s.computeVertexNormals(); }
      s.scale(d.x * .92, d.y * .92, d.z * .92); s.translate(c.x, c.y, c.z); s.userData.weld = true; return s; }
    function tube(g, o) { const p = g.attributes.position, Mr = o.ring, NRg = p.count / Mr, KB = o.body - 1, C = [], R = [];   // tube: rings one width, the trunk stretched
      for (let i = 0; i < NRg; i++) { const c = new T.Vector3(); for (let j = 0; j < Mr; j++) c.add(new T.Vector3().fromBufferAttribute(p, i * Mr + j)); c.multiplyScalar(1 / Mr); C.push(c);
        let r = 0; for (let j = 0; j < Mr; j++) r += new T.Vector3().fromBufferAttribute(p, i * Mr + j).distanceTo(c); R.push(r / Mr); }
      let Rm = 0; for (let i = 0; i <= KB; i++) Rm += R[i]; Rm *= (o.width || 1) / (KB + 1); const kTip = Rm / R[KB];
      let y0 = Infinity, y1 = -Infinity; for (let i = 0; i <= KB; i++) { y0 = Math.min(y0, C[i].y); y1 = Math.max(y1, C[i].y); } const dyMax = (o.longer || 0) * (y1 - y0);
      const v = new T.Vector3(); for (let i = 0; i < NRg; i++) { const s = Math.min(1, i / KB), want = i <= KB ? Rm : R[i] * kTip, f = R[i] > 1e-6 ? want / R[i] : 1, dy = dyMax * sm(Math.min(1, s / .55));
        for (let j = 0; j < Mr; j++) { v.fromBufferAttribute(p, i * Mr + j).sub(C[i]).multiplyScalar(f).add(C[i]); v.y += dy; p.setXYZ(i * Mr + j, v.x, v.y, v.z); } }
      p.needsUpdate = true; }
    const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0); let bubbleN = 0;
    function bubbles(o) { const bb = new T.Box3().setFromObject(o), sz = bb.getSize(new T.Vector3()), n = Math.max(3, Math.min(LITE ? 20 : 40, Math.round((sz.x * sz.z) / (size0 * size0) * (LITE ? 450 : 900))));   // bubbles: clear blue, half sunk in the froth
      for (let i = 0; i < n; i++) { const k = ++bubbleN, r = size0 * (.006 + .016 * Math.pow(hs(k, 3, 7), 2)) * (LITE ? 1.4 : 1), sp = new T.Mesh(new T.SphereGeometry(r, LITE ? 12 : 24, LITE ? 8 : 16), water);
        ray.set(new T.Vector3(bb.min.x + sz.x * hs(k, 1, 2), bb.max.y + 1, bb.min.z + sz.z * hs(k, 9, 4)), down); const hit = ray.intersectObject(o, false)[0]; if (!hit) continue;
        o.parent.add(sp); sp.scale.setScalar(1 / o.parent.getWorldScale(new T.Vector3()).x); sp.position.copy(o.parent.worldToLocal(hit.point)); sp.userData.done = true; sp.castShadow = false; } }
    let tubeMesh = null; if (touch.tube) B.g.traverse(o => { if (o.isMesh && o.geometry.attributes.position.count % touch.tube.ring === 0 && o.geometry.attributes.color && (!tubeMesh || o.geometry.attributes.position.count > tubeMesh.geometry.attributes.position.count)) tubeMesh = o; });
    const tiny = size0 * ABSTRACT * .035, drop = [], todo = [];
    B.g.traverse(o => todo.push(o));
    for (const o of todo) {
      if (o.isLine || o.isLineSegments || o.isSprite || o.isPoints) { drop.push(o); continue; }
      if (o.isLight) { if (!touch.build) o.intensity *= .35; continue; }
      if (!o.isMesh || !o.visible || o.userData.done) continue;
      const m0 = Array.isArray(o.material) ? o.material[0] : o.material, c0 = (m0.color || new T.Color(1, 1, 1)).clone();
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      const ws = o.getWorldScale(new T.Vector3()), rad = o.geometry.boundingSphere.radius * Math.max(ws.x, ws.y, ws.z);
      if (o.userData && o.userData.ground) { drop.push(o); continue; }                                         // pools painted on the floor
      if (touch.drop && m0.color && touch.drop.includes('#' + m0.color.getHexString())) { drop.push(o); continue; }   // drop: parts of these colours left out (clayify.js --list names them)
      if (m0.isMeshBasicMaterial || m0.isSpriteMaterial) {                                                      // light: a glowing bead when solid, left out when a halo
        if (m0.transparent && (m0.blending === T.AdditiveBlending || m0.opacity < .8)) { drop.push(o); continue; }
        if (lum(c0) < .05 && !m0.vertexColors) { o.material = clayOf(c0, ABSTRACT); continue; }
        const m = m0.clone(); m.toneMapped = false; m.color.multiplyScalar(.8); o.material = m; o.castShadow = false; continue; }
      const em = m0.emissive ? lum(m0.emissive) * (m0.emissiveIntensity == null ? 1 : m0.emissiveIntensity) : 0;
      const glassy = (M && m0 === M.crystal) || (m0.transparent && m0.opacity < .9) || m0.transmission > 0 || !!(touch.crystals && (m0.flatShading || FACETED[o.geometry.type]));
      if (touch.bubbles && !glassy) { const mx = Math.max(c0.r, c0.g, c0.b), mn = Math.min(c0.r, c0.g, c0.b); if (lum(c0) > .55 && mx - mn < .25) { bubbles(o); o.material = froth; o.castShadow = o.receiveShadow = true; o.userData.done = true; continue; } }
      if (rad < tiny && !glassy) { drop.push(o); continue; }
      let g = o.geometry;
      if (o === tubeMesh) { g = g.clone(); tube(g, touch.tube); g.computeBoundingSphere(); }
      if (g.type === 'BoxGeometry' && g.parameters) g = roundBox(g.parameters);
      else { g = g.clone(); if ((g.type === 'CylinderGeometry' || g.type === 'ConeGeometry') && g.parameters && g.parameters.radialSegments < 16 && !glassy)
        g = new T[g.type](...(g.type === 'ConeGeometry' ? [g.parameters.radius, g.parameters.height, 24, 2] : [g.parameters.radiusTop, g.parameters.radiusBottom, g.parameters.height, 24, 2])); }
      if (!glassy && ABSTRACT >= .7) { if (m0.flatShading || FACETED[o.geometry.type]) g = lump(g); else if (g.attributes.position.count > 600) relax(g, Math.round((ABSTRACT - .6) * 25)); }
      if (!glassy) { push(g, o.matrixWorld); if (g.userData.weld) weld(g); }
      g.computeBoundingBox(); g.computeBoundingSphere(); o.geometry = g;
      if (glassy) { o.material = plastic(m0.emissive && lum(m0.emissive) > lum(c0) ? m0.emissive.clone() : c0, touch.crystals ? .8 : .62); o.castShadow = false; o.receiveShadow = false; }
      else if (em > .25) { o.material = bead((m0.emissive || c0).clone()); o.castShadow = false; }
      else if (m0.vertexColors && g.attributes.color && !touch.plain) { const m = clayOf(new T.Color(1, 1, 1), ABSTRACT).clone(); m.vertexColors = true; o.material = m; o.castShadow = o.receiveShadow = true; }
      else { o.material = clayOf(m0.map ? c0.multiply(avg(m0.map)) : c0, ABSTRACT); o.castShadow = o.receiveShadow = true; }
    }
    drop.forEach(o => o.parent && o.parent.remove(o));
    B.g.traverse(o => { if (o.isMesh && o.userData.jelly) { o.material = jelly(); o.castShadow = true; o.receiveShadow = false; } });   // jelly: water, not clay
  }

  // ── A CLAY BODY: id one of IDS (any: or any other, with the plain pass); build makes its game model; abstract (null: the owner's setting) overrides it
  function form(id, build, abstract, any) { const touch = TOUCH[id] || (any ? {} : null); if (!touch) return null;
    if (touch.build === 'player') return playerClay(!!touch.angry);
    if (touch.build === 'adobe') return adobeClay();
    const B = build(); if (B.update) { try { B.update(0.6, 0); } catch (e) {} }
    if (touch.starfish) starfish(B, touch.starfish);
    convert(B, touch, abstract != null ? abstract : touch.abstract != null ? touch.abstract : .5);
    if (touch.still) B.update = () => {};   // reshaped in clay: it stands still until its moves are designed (the owner: "Clay moves: still for now")
    return B; }

  return { TOUCH, IDS, form, convert, starfish, playerClay, adobeClay, clayOf, lumpBox, lin, fbm, hs, bump, cmap, rmap };
}
