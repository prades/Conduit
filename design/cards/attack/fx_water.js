// WATER'S PART OF THE ATTACK CARDS' PICTURES (docs/ATTACK-CARD-ART.md; the owner, 2026-12-26: "draw the rest of the creatures"). Used by bake_attack.js, for a sample whose world is 'water':
//   WATER_SCENE  what the 3-D scene gains, before its pictures are taken: a cold blue light to reflect in place of the lava's, the sea bed with the light rippling on it, and what the attack is made of in
//                3-D: WHIRLPOOL's sea (P.whirl), BOLT BARRAGE's three bolts of water (P.bolts), MURK's cloud (P.murk). Its layers() takes those pictures and hands them on in P.wx.
//   WHIRL_FX     the Brawler's (HYDRA STONE): the spray torn off the whirlpool, drops at the lens. Called by BRAWLER before the glass breaks.
//   WATER_MAGE   the Mage's whole picture (TIDESTRIDER), as ROCK_MAGE and ICE_MAGE are theirs.
//   MURK_FX      the Technician's (DIVEPOD): its murk over it and its ring, bubbles. Called by TECH.
// Each is put in the page with toString (module.exports.source, at the foot). Nothing here changes a follower's model: a paddle raised (P.oars) is this render only.

// ---------- what the three share: a drop of water, a tongue of water, a soft round light ----------
function WATER_KIT(o) {
  const { W, H, R, cv } = o, PI = Math.PI, TAU = 2 * PI;
  const Wa = a => 'rgba(47,140,255,' + a + ')', Wl = a => 'rgba(150,212,255,' + a + ')', Ww = a => 'rgba(238,249,255,' + a + ')';   // (water's colour, js/config.js ELEMENTS; its pale; its white)
  const rad = (G, x, y, r, st) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); st.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, st) => { G.fillStyle = rad(G, x, y, r, st); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const mask = (src, blur, col) => { const c = cv(), m = c.getContext('2d'); if (blur) m.filter = 'blur(' + blur + 'px)'; m.drawImage(src, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  const stroke = (G, pts, w, col) => { G.strokeStyle = col; G.lineWidth = w; G.lineJoin = G.lineCap = 'round'; G.beginPath(); pts.forEach(([x, y], i) => i ? G.lineTo(x, y) : G.moveTo(x, y)); G.stroke(); };
  // a drop of water flying along `a`: clear and dark in its middle, bright at its rim, the light gathered at its far side, a hard white glint on its near one; its tail behind it (st: how long)
  const drop = (G, x, y, r, a, st, al) => { G.save(); G.translate(x, y); G.rotate(a); G.globalAlpha = al == null ? 1 : al;
    const L = r * (st || 1), path = () => { G.beginPath(); G.moveTo(-L * 1.7, 0); G.bezierCurveTo(-L * 0.8, -r * 0.35, -r * 0.55, -r, r * 0.1, -r); G.bezierCurveTo(r * 1.32, -r, r * 1.32, r, r * 0.1, r); G.bezierCurveTo(-r * 0.55, r, -L * 0.8, r * 0.35, -L * 1.7, 0); G.closePath(); };
    if (r < 2.2) { path(); G.fillStyle = Ww(0.9); G.fill(); G.restore(); return; }
    path(); const gr = G.createRadialGradient(r * 0.05, 0, r * 0.1, 0, 0, r * 1.35); gr.addColorStop(0, 'rgba(10,52,130,0.78)'); gr.addColorStop(0.5, 'rgba(24,104,216,0.8)'); gr.addColorStop(0.82, 'rgba(104,186,255,0.92)'); gr.addColorStop(1, 'rgba(226,245,255,0.98)'); G.fillStyle = gr; G.fill();
    G.save(); path(); G.clip(); G.globalCompositeOperation = 'lighter'; const u = -a; const lx = Math.cos(u + 0.9) * r * 0.55, ly = Math.sin(u + 0.9) * r * 0.55; blob(G, lx, ly, r * 0.7, [[0, 'rgba(150,220,255,0.75)'], [1, 'rgba(90,180,255,0)']]); G.restore();   // (the light gathered low on its right)
    path(); G.strokeStyle = 'rgba(232,247,255,0.9)'; G.lineWidth = Math.max(0.6, r * 0.07); G.stroke();
    const gx = Math.cos(u - 2.3) * r * 0.5, gy = Math.sin(u - 2.3) * r * 0.5; G.fillStyle = 'rgba(255,255,255,0.97)'; G.beginPath(); G.ellipse(gx, gy, r * 0.26, r * 0.15, u - 0.8, 0, TAU); G.fill(); G.restore(); };
  // a tongue of water thrown from (x, y): a curved, tapering strip ending in a bead, bright at its edges
  const tongue = (G, x, y, a, L, w, bend, al) => { const n = 14, l = [], r = [], ex = []; for (let i = 0; i <= n; i++) { const t = i / n, b = a + bend * t * t, d = L * t, px = x + Math.cos(b) * d, py = y + Math.sin(b) * d, q = w * (1 - t) * (0.75 + 0.25 * Math.cos(t * 7)) + w * 0.14, nx = -Math.sin(b), ny = Math.cos(b); l.push([px + nx * q, py + ny * q]); r.push([px - nx * q, py - ny * q]); ex.push([px, py]); }
    const e = ex[n], gr = G.createLinearGradient(x, y, e[0], e[1]); G.save(); G.globalAlpha = al == null ? 1 : al; gr.addColorStop(0, 'rgba(40,130,245,0.25)'); gr.addColorStop(0.4, 'rgba(70,160,255,0.8)'); gr.addColorStop(1, 'rgba(210,238,255,0.95)'); G.fillStyle = gr; G.beginPath(); l.concat(r.reverse()).forEach(([p, q], i) => i ? G.lineTo(p, q) : G.moveTo(p, q)); G.closePath(); G.fill();
    stroke(G, l, Math.max(0.6, w * 0.16), Ww(0.75)); drop(G, e[0], e[1], Math.max(1.2, w * 0.55), a + bend, 0.7); G.restore(); return e; };
  // a streak along a way, thin at both its ends, in one piece
  const streak = (G, pts, w, col) => { const n = pts.length - 1, l = [], r = []; for (let i = 0; i <= n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = w * 0.5 * Math.pow(Math.sin(PI * i / n), 0.8), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; l.push([pts[i][0] + nx * q, pts[i][1] + ny * q]); r.push([pts[i][0] - nx * q, pts[i][1] - ny * q]); }
    G.fillStyle = col; G.beginPath(); l.concat(r.reverse()).forEach(([x, y], i) => i ? G.lineTo(x, y) : G.moveTo(x, y)); G.closePath(); G.fill(); };
  // the element's world far behind (js/energygem.js, the water energy card's deep, with that card's own seed), tilted with the horizon
  const world = (g, hz, slope, P, k) => { const ws = cv(450, 630), wm = cv(450, 630); let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647; _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW);
    g.save(); g.translate(W / 2, hz); g.rotate(slope); const hh = Math.max(700, (hz + 90) * 1.5); g.filter = 'blur(2px)'; g.drawImage(ws, -382, -hh * 0.4, 765, hh); g.filter = 'none'; g.globalAlpha = k; g.drawImage(wm, -382, -hh * 0.4, 765, hh); g.restore(); };
  return { Wa, Wl, Ww, rad, blob, mask, stroke, streak, drop, tongue, world, PI, TAU };
}

// ---------- THE 3-D SCENE'S WATER ----------
function WATER_SCENE(o) {
  const { T, renderer, scene, P, R, B, ringG, cam, cv, floor, glowUnder, W, H } = o, PI = Math.PI, TAU = 2 * PI, lin = h => new T.Color(h).convertSRGBToLinear();
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const hs = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hs(i, j) * (1 - a) + hs(i + 1, j) * a) * (1 - b) + (hs(i, j + 1) * (1 - a) + hs(i + 1, j + 1) * a) * b; };
  const fbm = (x, y) => 0.5 * vn(x, y) + 0.27 * vn(x * 2.1 + 5, y * 2.1 + 9) + 0.15 * vn(x * 4.3 + 11, y * 4.3 + 3) + 0.08 * vn(x * 8.7, y * 8.7);
  // the light it reflects: cold and blue, strips of bright light over it (a wavy surface catches them as streaks, as water does), the deep under it (bake_attack.js's own is the lava's from below)
  { const es = new T.Scene(), soft = (w, h, x, y, z, c, ry, rx) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); es.add(m); };
    es.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x050d1c, side: T.BackSide })));
    soft(3, 4, 9, 2, 2, 0x8fb4d8, -PI / 2); soft(2, 4, -9, 2, -3, 0x3c6aa8, PI / 2); soft(6, 1.2, 0, 2.5, 9, 0x5a7ea6, PI); for (let k = -2; k <= 2; k++) soft(0.55, 8, k * 2.6 + 0.5, 9, k * 0.4, 0xc4e2ff, 0, PI / 2); soft(14, 6, 0, -6, 3, 0x0a2f78, 0, PI / 2);
    scene.environment = new T.PMREMGenerator(renderer).fromScene(es, 0.03).texture; }
  scene.fog = new T.Fog(new T.Color('#06204a'), 6, 30);
  // THE SEA BED: dark blue silt, the light from the surface rippling over it in a net of bright lines (cells of light, their edges bright), the same each time it repeats
  { const S = 512, N = 9, pts = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pts.push([(i + 0.1 + 0.8 * R()) / N, (j + 0.1 + 0.8 * R()) / N]);
    const a = cv(S, S), e = cv(S, S), ga = a.getContext('2d'), ge = e.getContext('2d'), ia = ga.createImageData(S, S), ie = ge.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S + 0.012 * Math.sin(y / S * TAU * 3), v = y / S + 0.012 * Math.sin(x / S * TAU * 2), ci = Math.floor(u * N), cj = Math.floor(v * N); let d1 = 9, d2 = 9;
      for (let q = -1; q <= 1; q++) for (let w = -1; w <= 1; w++) { const ii = ci + w, jj = cj + q, p = pts[((jj % N + N) % N) * N + (ii % N + N) % N], dx = p[0] + Math.floor(ii / N) - u, dy = p[1] + Math.floor(jj / N) - v, d = Math.sqrt(dx * dx + dy * dy) * N; if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
      const k = Math.pow(1 - sm(0, 0.34, d2 - d1), 2.2), n = 0.5 + 0.5 * Math.sin(x / S * TAU * 2 + 1) * Math.sin(y / S * TAU * 3), c = k * (0.35 + 0.65 * n), i4 = (y * S + x) * 4, g0 = 0.8 + 0.4 * hs(x, y);
      ia.data.set([10 * g0 + 14 * c, 28 * g0 + 40 * c, 62 * g0 + 60 * c, 255], i4); ie.data.set([40 * c, 118 * c, 210 * c, 255], i4); }
    ga.putImageData(ia, 0, 0); ge.putImageData(ie, 0, 0); const tx = c => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(40, 40); t.anisotropy = 8; return t; };
    floor.scale.setScalar(4); floor.material = new T.MeshStandardMaterial({ map: tx(a), emissiveMap: tx(e), emissive: new T.Color(0xffffff), emissiveIntensity: P.caustic == null ? 0.8 : P.caustic, roughness: 0.6, metalness: 0.1 }); }
  { const c = cv(256, 256), g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(70,160,255,0.45)'); gr.addColorStop(0.5, 'rgba(47,140,255,0.14)'); gr.addColorStop(1, 'rgba(47,140,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); glowUnder.material.map = new T.CanvasTexture(c); glowUnder.material.needsUpdate = true; }
  B.g.updateMatrixWorld(true);

  // ITS BLUES AS THE GAME SHOWS THEM (P.blue: [red, green, blue] on its blue parts): the forms give their blues as they come, and this baker's brighter studio washes them out to a pale sky blue, where the
  // game's 3D view has the body a clear blue and its crystals a deep one (design/evolutions/water/approved-round4.jpg); this render only, its foam and the model unchanged
  if (P.blue) { const seen = new Set(); B.g.traverse(m => { const mt = m.isMesh && m.material; if (!mt || seen.has(mt) || !mt.isMeshStandardMaterial || mt.color.b < mt.color.r * 1.15 + 0.02) return; seen.add(mt); for (const c of [mt.color, mt.emissive]) { c.r *= P.blue[0]; c.g *= P.blue[1]; c.b *= P.blue[2]; } if (mt.envMapIntensity > 1) mt.envMapIntensity = P.blue[3] || 0.9; }); }

  // ITS PADDLES RAISED (the DIVEPOD: "while they raise their claws or whatever they have"): the front two and the rear two set by P.oars ([lift, sweep, twist] in radians, front then rear; the twist turns each blade's broad face to the lens)
  if (P.oars) { const oars = B.g.children[0].children[0].children.filter(c => c.isGroup); oars.forEach((q, i) => { const s = i % 2 ? -1 : 1, a = P.oars[i < 2 ? 0 : 1]; q.rotation.order = 'ZYX'; q.rotation.set(a[2] || 0, s * a[1], s * a[0]); }); }

  // WHIRLPOOL (P.whirl): the sea itself wound into a funnel round it: one sheet, from its feet out to the horizon. `slant`: the funnel leaned toward the lens (as its body is, by P.rear), so its spiral shows; the
  // wall of water is high behind it and low in front; three arms of foam wind in to it, the way its own swirl winds.
  let whirl = null; if (P.whirl) { const Q = P.whirl, cd = Math.atan2(cam.position.x, cam.position.z), NR = 190, NA = 540, pos = [], col = [], fo = [], idx = [], c = new T.Color(), DEEP = lin(Q.deep || '#03122c'), MID = lin(Q.mid || '#0b3f8c'), LIT = lin(Q.lit || '#2f8cff'), FOAM = lin('#eaf6ff');
    const rOf = i => { const t = i / NR; return t < 0.8 ? 0.5 + (Q.rim * 1.5 - 0.5) * (t / 0.8) : Q.rim * 1.5 * Math.pow(40 / (Q.rim * 1.5), (t - 0.8) / 0.2); };
    const at = (r, a) => { const f = 0.5 - 0.5 * Math.cos(a - cd - (Q.turn || 0)), hR = Q.h[0] + (Q.h[1] - Q.h[0]) * Math.pow(f, 0.8), wob = 1 + 0.1 * Math.sin(3 * a + 1) + 0.05 * Math.sin(7 * a), rr = r / (Q.rim * (1 + 0.05 * Math.sin(2 * a + 2)));   // (f: 0 in front, 1 behind)
      const wall = rr < 1 ? Math.pow(sm(0.36, 1.06, rr), 1.35) : Math.exp(-Math.pow((rr - 1) / 0.16, 2)), ph = 3 * a + Q.twist * Math.log(Math.max(0.2, r)) * 3 + 0.5 * Math.sin(2 * a), s = 0.5 + 0.5 * Math.cos(ph), s2 = 0.5 + 0.5 * Math.cos(ph * 3 + 1.4 + 1.6 * vn(r * 2, a * 3)), inside = sm(0.3, 0.45, rr) * (1 - sm(1.0, 1.2, rr));
      const ridge = (Math.pow(s, 2.4) * 0.26 + Math.pow(s2, 3) * 0.045) * inside, sea = 0.07 * (fbm(r * Math.sin(a) * 1.1 + 40, r * Math.cos(a) * 1.1 + 40) - 0.5) * sm(1.05, 1.5, rr) * 2.2;
      const w = 1 - sm(1.1, 2.4, rr), y = hR * wall * wob + ridge + sea - Math.cos(a - 0) * Math.min(r, Q.rim * 1.2) * Math.tan(Q.slant) * w - 0.02;
      // (the foam: thin streaks drawn out along the flow, many of them, each breaking up as it goes; thickest on the arms' crests and along the rim)
      const lr = Math.log(Math.max(0.2, r)), nz = fbm(Math.sin(a) * r * 5 + 60, Math.cos(a) * r * 5 + 60); let st = 0; for (const [n, q] of [[2, 0.34], [3, 0.3], [5, 0.26], [8, 0.2], [13, 0.12]]) st += q * Math.cos(n * ph + n * 1.7 + 2.6 * vn(lr * 3 + n * 7, n)) * (0.4 + 1.1 * vn(lr * 4.5 + n * 3, n + 4));
const line = sm(0.42, 0.74, st + (nz - 0.5) * 0.3 + 0.32 * (s - 0.5)), lip = sm(0.82, 1.0, wall * (rr > 1 ? 1 : sm(0.96, 1.0, rr)) + (nz - 0.5) * 0.25 + st * 0.5 - 0.05), foam = Math.max(line * inside * (0.45 + 0.55 * sm(0.4, 0.95, rr)), lip * 0.95 * (0.2 + 0.8 * f));
      return [y, foam, Math.min(1, 0.15 + 0.5 * wall + 0.55 * Math.pow(s, 2) * inside), inside]; };
    for (let i = 0; i <= NR; i++) for (let j = 0; j < NA; j++) { const r = rOf(i), a = j / NA * TAU, [y, f, k] = at(r, a); pos.push(Math.sin(a) * r, y, Math.cos(a) * r); c.copy(DEEP).lerp(MID, Math.min(1, k * 1.5)).lerp(LIT, Math.max(0, k - 0.55) * 0.9).lerp(FOAM, Math.min(1, f)); col.push(c.r, c.g, c.b); fo.push(f); }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + (j + 1) % NA; idx.push(a, a + NA, b, b, a + NA, b + NA); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const mt = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.0, clearcoat: 0.6, clearcoatRoughness: 0.25, side: T.DoubleSide }); mt.envMapIntensity = 0.55;
    const m = new T.Mesh(geo, mt); m.frustumCulled = false; m.renderOrder = -1; m.onBeforeRender = () => { mt.colorWrite = !B.g.visible; }; scene.add(m); floor.position.y = -8; glowUnder.visible = false; glowUnder.scale.setScalar(0.001);   // (drawn as the floor is; then depth-only, hiding what of the follower is behind a wave)
    whirl = { at: (r, a, up) => { const [y] = at(r, a); return [Math.sin(a) * r, y + (up || 0), Math.cos(a) * r]; }, foamAt: (r, a) => at(r, a)[1] }; }

  // BOLT BARRAGE (P.bolts.list: [x, y of its middle on the picture (0 to 1), how far it is from the lens, its size, its turn], each flying straight out from its diamond): each a ball of water flung so hard it draws out behind into a twisted tail,
  // ribbons of foam wound round it, beads shaken off
  const boltG = new T.Group(), boltAt = []; let gun = null; if (P.bolts) { const dia = B.g.localToWorld(new T.Vector3(0, B.core, 0.42)); gun = dia; const BODY = lin('#2684ff'), HEAD = lin('#6cbcff'), FOAM = lin('#f0f9ff'), DEEP = lin('#0f55d6'), c = new T.Color();
    const mt = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.4, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.12, emissive: lin('#0d6cff'), emissiveIntensity: 0.34 }); mt.envMapIntensity = 0.6; const fm = new T.MeshStandardMaterial({ color: lin('#dff2ff'), emissive: lin('#6db8ff'), emissiveIntensity: 0.35, roughness: 0.3 });
    P.bolts.list.forEach(([bx, by, d, sz, roll], n) => { const g = new T.Group(), NU = 90, NV = 48, V = [], C = [], I = [], U0 = 0.24, L = sz * (P.bolts.len || 5.2), sd = n * 17;
      const prof = u => u < U0 ? Math.sqrt(Math.max(0, 1 - Math.pow((U0 - u) / U0, 2))) : Math.pow(1 - (u - U0) / (1 - U0), 1.25) * 0.96 + 0.04 * (1 - u);
      for (let i = 0; i <= NU; i++) { const u = i / NU; for (let j = 0; j < NV; j++) { const p = j / NV * TAU, tw = 0.22 + 0.78 * sm(0.12, 0.5, u), rd = Math.cos(3 * p + 17 * u), nz = fbm(u * 11 + sd, Math.cos(p) * 1.5 + 4 + Math.sin(p) * 1.5), q = sz * prof(u) * (1 + 0.2 * tw * rd + 0.22 * tw * (nz - 0.5)), wob = sz * 0.28 * tw;
          V.push(Math.cos(p) * q + Math.sin(u * 9 + sd) * wob * u, Math.sin(p) * q + Math.cos(u * 8 + sd) * wob * u, (U0 - u) * L); C.push(rd, nz, tw); } }
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * NV + j, b = i * NV + (j + 1) % NV; I.push(a, a + NV, b, b, a + NV, b + NV); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(V, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals(); g.add(new T.Mesh(geo, mt)); g.userData.geo = geo;
      for (let k = 0; k < 2; k++) { const q = []; if (k && n % 2) continue; for (let i = 0; i <= 40; i++) { const u = i / 40, a = k * PI + 1 + u * 5.5, r = sz * (0.98 + 0.1 * Math.sin(u * 5 + k)) * (1 - 0.78 * u) + sz * 0.05; q.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, sz * 0.1 - u * L * 0.8)); }   // (a ribbon or two of foam wound round it)
        const tg = new T.TubeGeometry(new T.CatmullRomCurve3(q), 110, sz * 0.085, 7), pa = tg.attributes.position, cc = new T.CatmullRomCurve3(q), v = new T.Vector3(); for (let i = 0; i <= 110; i++) { cc.getPointAt(i / 110, v); const s = Math.pow(Math.sin(PI * Math.min(1, i / 110 * 0.96 + 0.02)), 0.7) * (0.8 + 0.5 * vn(i * 0.4, sd + k)); for (let j = 0; j <= 7; j++) { const w = i * 8 + j; pa.setXYZ(w, v.x + (pa.getX(w) - v.x) * s, v.y + (pa.getY(w) - v.y) * s, v.z + (pa.getZ(w) - v.z) * s); } } tg.computeVertexNormals(); g.add(new T.Mesh(tg, fm)); }
      for (let k = 0; k < 16; k++) { const u = R(), a = R() * TAU, r = sz * (1.1 + 0.9 * R()) * (0.6 + 0.5 * u), m = new T.Mesh(new T.SphereGeometry(sz * (0.05 + 0.11 * R() * R()), 12, 8), k % 3 ? mt.clone() : fm); if (k % 3) { m.material.vertexColors = false; m.material.color = lin('#4aa6ff'); } m.position.set(Math.cos(a) * r, Math.sin(a) * r, sz * 0.3 - u * L * 0.9); m.scale.z = 1.5; g.add(m); }
      g.position.copy(cam.position).addScaledVector(new T.Vector3(bx * 2 - 1, 1 - by * 2, 0.5).unproject(cam).sub(cam.position).normalize(), d); const dir = g.position.clone().sub(dia).normalize(); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir); g.rotateZ(roll || 0); boltG.add(g);
      { g.updateMatrixWorld(true); const pa = geo.attributes.position, na = geo.attributes.normal, ca = geo.attributes.color, v = new T.Vector3(), nn = new T.Vector3(), LD = new T.Vector3(0.4, 0.75, 0.5).normalize();   // (coloured as a drop of water is seen: deep and clear in its middle, bright at its rim, the light gathered at the side away from the lamp; foam along its twist)
        for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(g.matrixWorld); nn.fromBufferAttribute(na, i).transformDirection(g.matrixWorld); const fr = 1 - Math.max(0, nn.dot(v.clone().sub(cam.position).normalize().negate())), far = Math.max(0, -nn.dot(LD)), rd = ca.getX(i), nz = ca.getY(i), tw = ca.getZ(i);
          c.copy(DEEP).lerp(BODY, sm(0.05, 0.5, fr)).lerp(HEAD, 0.85 * sm(0.45, 0.8, fr)).lerp(FOAM, 0.85 * sm(0.72, 0.98, fr)).lerp(HEAD, 0.75 * far * far * (1 - tw * 0.5)).lerp(FOAM, sm(0.62, 1.0, rd * 0.55 + 0.42 + (nz - 0.5) * 1.1) * Math.min(1, tw * 1.05)); ca.setXYZ(i, c.r * 1.1, c.g * 1.2, c.b * 1.3); } }
      boltAt.push({ head: g.position.clone().addScaledVector(dir, U0 * L), tail: g.position.clone().addScaledVector(dir, -(1 - U0) * L), mid: g.position.clone(), sz }); }); boltG.visible = false; scene.add(boltG); }

  // MURK (P.murk): a cloud of dark, cloudy water over its seven hexes: soft billows, each painted lit a little from above, thick and low in front of it and piled up high behind; set in the scene, so each lies
  // truly behind or before the follower and each crystal. n: how many; r: its reach; hi: how high it piles up behind; lo: in front
  const murkG = new T.Group(); if (P.murk) { const Q = P.murk, cd = Math.atan2(cam.position.x, cam.position.z), tex = [];
    for (let k = 0; k < 5; k++) { const S = 192, c = cv(S, S), g = c.getContext('2d'), im = g.createImageData(S, S), lumps = [[0, 0.05, 0.62, 0.95]]; for (let w = 0; w < 9; w++) { const a = w / 9 * TAU + R(), d = 0.32 + 0.2 * R(); lumps.push([Math.cos(a) * d, Math.sin(a) * d * 0.85, 0.24 + 0.16 * R(), 0.6 + 0.3 * R()]); }   // (a billow: a round body, smaller lumps budding all round it)
      const hgt = (x, y) => { const u = x / S * 2 - 1, v = y / S * 2 - 1; let h = 0; for (const [a, b, r, w] of lumps) { const d = ((u - a) * (u - a) + (v - b) * (v - b)) / (r * r); if (d < 1) h = Math.max(h, w * Math.sqrt(1 - d)); } return h + (fbm(x / S * 3 + k * 19, y / S * 3 + k * 7) - 0.5) * 0.5 * Math.min(1, h * 2); };
      const Lo = Q.cols[0], Mi = Q.cols[1], Hi = Q.cols[2]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * 2 - 1, v = y / S * 2 - 1, d = Math.hypot(u, v), h = hgt(x, y), gx = hgt(x + 3, y) - hgt(x - 3, y), gy = hgt(x, y + 3) - hgt(x, y - 3), l = Math.max(0, Math.min(1, 0.4 + gy * 1.5 + gx * 0.6 - v * 0.3)), al = sm(0.02, 0.62, h) * (1 - sm(0.66, 1.0, d)), i4 = (y * S + x) * 4;
        const mx = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), cl = l < 0.5 ? mx(Lo, Mi, l * 2) : mx(Mi, Hi, (l - 0.5) * 2); im.data.set([cl[0], cl[1], cl[2], al * 255], i4); } g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; tex.push(t); }
    for (let i = 0; i < Q.n; i++) { const a = R() * TAU, r = Q.r * Math.sqrt(R()), f = 0.5 - 0.5 * Math.cos(a - cd) * Math.min(1, r / Q.r * 1.4), top = Q.lo + (Q.hi - Q.lo) * Math.pow(f, 1.6), y = 0.08 + top * Math.pow(R(), 0.8), sz = Q.size * (0.7 + 0.7 * R()) * (0.65 + 0.5 * f), shade = 0.62 + 0.5 * (y / Q.hi) + 0.12 * R();
      const m = new T.SpriteMaterial({ map: tex[i % 5], transparent: true, opacity: Q.op * (0.7 + 0.3 * R()), depthWrite: false, rotation: (R() - 0.5) * 0.9, fog: false, toneMapped: false }); m.color.setRGB(shade, shade, shade); const s = new T.Sprite(m); s.position.set(Math.sin(a) * r, y, Math.cos(a) * r); s.scale.set(sz * (R() < 0.5 ? -1 : 1), sz * 0.85, 1); murkG.add(s); }
    murkG.visible = false; scene.add(murkG); }

  // the pictures of these alone, each hidden where the follower (and its ring) stands before it
  const layers = (grab, pr) => { const x = { whirl, boltAt: boltAt.map(b => ({ head: pr(b.head.toArray()), tail: pr(b.tail.toArray()), mid: pr(b.mid.toArray()), sz: b.sz, near: b.mid.distanceTo(cam.position) })), gun: gun && pr(gun.toArray()) };
    const alone = grp => { const cw = []; [B.g, ringG].forEach(G => G.traverse(m => { if (m.material) [].concat(m.material).forEach(q => { cw.push([q, q.colorWrite]); q.colorWrite = false; }); })); grp.visible = true; const c = grab(); grp.visible = false; cw.reverse().forEach(([q, v]) => { q.colorWrite = v; }); return c; };
    if (P.bolts) { x.each = boltG.children.map(g => { boltG.children.forEach(k => { k.visible = k === g; }); const c = alone(boltG); boltG.children.forEach(k => { k.visible = true; }); return c; }); }
    if (P.murk) { x.murk = alone(murkG); const g = x.murk.getContext('2d'), im = g.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; if (a > 0.004) { d[i] = Math.min(255, d[i] / a); d[i + 1] = Math.min(255, d[i + 1] / a); d[i + 2] = Math.min(255, d[i + 2] / a); } } g.putImageData(im, 0, 0); }   // (its soft edges: the colour taken back out of the see-through)
    return x; };
  return { layers };
}

// ---------- HYDRA STONE'S SPRAY (WHIRLPOOL): water torn off the crest of the funnel's wall and whirled on the way it turns, streaks of light along the wall, big drops at the lens. Called by BRAWLER
// before the glass breaks; nothing of it is drawn over the follower but the drops at the lens, which keep to the card's sides.
function WHIRL_FX(o) {
  const { g, W, H, R, cv, model, P, pr } = o, K = WATER_KIT(o), { Wa, Wl, Ww, blob, mask, streak, drop, TAU } = K, wh = P.wx.whirl, Q = P.whirl;
  // the wall's streaks, lit: along its flow (as r grows, the turn falls back: the sheet's own arms), brightest near its top
  const lay = cv(), l = lay.getContext('2d'); l.globalCompositeOperation = 'lighter';
  const way = (r0, a0, len, up2) => { const pts = []; for (let k = 0; k <= 18; k++) { const r = r0 * (1 + len * k / 18), a = a0 - Q.twist * Math.log(r / r0); pts.push(pr(wh.at(r, a, up2))); } return pts; };
  for (let i = 0; i < Q.streaks; i++) { const near = i % 3 === 0, r0 = Q.rim * (near ? 0.4 + 0.12 * R() : 0.42 + 0.42 * R()); streak(l, way(r0, R() * TAU, 0.18 + 0.35 * R(), 0.03), 0.9 + 1.7 * R(), (i % 4 ? Wl : Ww)(0.35 + 0.3 * R())); }
  l.globalCompositeOperation = 'source-over'; for (let i = 0; i < Q.foam; i++) { const r0 = Q.rim * (0.42 + 0.4 * R() * R()), a0 = R() * TAU, len = 0.14 + 0.34 * R(), w = 2.2 + 4.2 * R(); l.globalAlpha = 0.75; streak(l, way(r0, a0, len, 0.035), w, Ww(0.9)); l.globalAlpha = 0.4; streak(l, way(r0 * 1.03, a0 + 0.05, len * 0.8, 0.035), w * 0.7, Wl(0.9)); }   // (ropes of foam, drawn in toward it)
  l.globalAlpha = 1; l.globalCompositeOperation = 'lighter';
  // off the crest: spray thrown up and on, in drops and a fine mist
  for (let i = 0; i < Q.spray; i++) { const a = R() * TAU, u = R(), r = Q.rim * (0.99 + 0.12 * R()), h = 0.05 + 0.75 * Math.pow(R(), 1.8), q = pr(wh.at(r, a - 0.12 * h, h)), sz = 0.7 + 2.6 * u * u; if (u > 0.55) drop(l, q[0], q[1], sz + 0.6, -0.4 + R() * 1.2, 1.1); else blob(l, q[0], q[1], sz * 1.6, [[0, Ww(0.85)], [0.5, Wl(0.35)], [1, Wa(0)]]); }
  for (let i = 0; i < 70; i++) { const a = i / 70 * TAU, q = pr(wh.at(Q.rim * 1.02, a, 0.12 + 0.12 * R())); blob(l, q[0], q[1], 16 + 22 * R(), [[0, Ww(0.1)], [1, Wl(0)]]); }
  l.globalCompositeOperation = 'destination-out'; l.drawImage(mask(model, 1, '#000'), 0, 0); g.drawImage(lay, 0, 0);
  // drops at the lens, thrown out of it: sharp ones, then the nearest, soft
  (Q.drops || []).forEach(([x, y, r, a, st]) => drop(g, x * W, y * H, r, a, st));
  g.save(); g.filter = 'blur(3px)'; (Q.near || []).forEach(([x, y, r, a, st]) => drop(g, x * W, y * H, r, a, st, 0.9)); g.restore();
}

// ---------- A WATER MAGE'S PICTURE (the Mage style, as approved on the Ember Hood, carried to the deep: TIDESTRIDER with BOLT BARRAGE): the water energy card's deep behind, tilted with the horizon; the
// follower CHARGED with water (a blue light round it and at its diamond, water leaping off its edges); and in the very front of the card its three bolts of
// water, bursting out of its diamond in a fan at the lens, the nearest the largest and brightest thing on the card.
function WATER_MAGE(o) {
  const { W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, B, heart } = o, K = WATER_KIT(o), { Wa, Wl, Ww, rad, blob, mask, stroke, drop, tongue, world, TAU, PI } = K, Q = P.bolts, X = P.wx, gun = X.gun;
  const out = cv(), g = out.getContext('2d'), hz = hzAt(W / 2);
  // 1. far: the deep, tilted; the sea bed; the light along the horizon
  g.fillStyle = '#030b1c'; g.fillRect(0, 0, W, H); world(g, hz, slope, P, 0.7); g.fillStyle = 'rgba(0,2,10,' + (Q.dim == null ? 0.25 : Q.dim) + ')'; g.fillRect(0, 0, W, H);
  { const fl = cv(), f = fl.getContext('2d'); f.drawImage(floorCv, 0, 0); f.globalCompositeOperation = 'source-atop'; f.fillStyle = 'rgba(1,6,20,' + (Q.floorDim == null ? 0.35 : Q.floorDim) + ')'; f.fillRect(0, 0, W, H); g.drawImage(fl, 0, 0); }
  g.save(); g.translate(W / 2, hz); g.rotate(slope); let lg = g.createLinearGradient(0, -70, 0, 60); lg.addColorStop(0, 'rgba(8,44,98,0)'); lg.addColorStop(0.55, 'rgba(10,56,120,0.75)'); lg.addColorStop(1, 'rgba(6,32,74,0)'); g.fillStyle = lg; g.fillRect(-W, -70, 2 * W, 130);
  g.globalCompositeOperation = 'lighter'; for (const [h, a] of [[30, 0.14], [9, 0.28], [2, 0.6]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, Wa(0)); lb.addColorStop(0.5, h < 4 ? Ww(a) : Wa(a)); lb.addColorStop(1, Wa(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); } g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, heart[0], heart[1], 250, [[0, Wa(0.34)], [0.45, Wa(0.11)], [1, Wa(0)]]); g.fillRect(0, 0, W, H); g.restore();
  // 2. the follower, charged: dark halo, blue light round it, a bright edge; water leaping off its edges; its own render; the light at its diamond, inside its outline
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3], edges = [];
  for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) if (A(x, y) > 120 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) edges.push([x, y]);
  g.save(); g.globalAlpha = 0.85; g.drawImage(mask(model, 13, '#010614'), 0, 5); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75; g.drawImage(mask(model, 20, '#1f7dff'), 0, 0); g.globalAlpha = 0.45; g.drawImage(mask(model, 6, '#5ab0ff'), 0, 0); g.globalAlpha = 0.7; g.drawImage(mask(model, 1.5, '#d0ecff'), 0, 0); g.restore();
  for (let i = 0; i < Q.leaps; i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const a = Math.atan2(e[1] - heart[1] - 20, e[0] - heart[0]) + (R() - 0.5) * 0.7; tongue(g, e[0] - Math.cos(a) * 4, e[1] - Math.sin(a) * 4, a, 10 + 20 * R(), 3.5 + 4.5 * R(), (R() - 0.5) * 2.2, 0.95); for (let k = 0; k < 2; k++) { const d = 16 + 30 * R(), b = a + (R() - 0.5) * 0.9; drop(g, e[0] + Math.cos(b) * d, e[1] + Math.sin(b) * d, 1 + 2.4 * R() * R(), b, 1.5); } }
  g.drawImage(model, 0, 0);
  { const ig = cv(), ic = ig.getContext('2d'); ic.fillStyle = rad(ic, gun[0], gun[1], 120, [[0, Ww(0.7)], [0.18, 'rgba(90,175,255,0.6)'], [0.6, Wa(0.35)], [1, Wa(0.15)]]); ic.fillRect(0, 0, W, H); ic.globalCompositeOperation = 'destination-in'; ic.drawImage(model, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.inner == null ? 0.4 : Q.inner; g.drawImage(ig, 0, 0); g.restore(); }
  // 3. the burst at its diamond, and the three streams out of it to the bolts' tails: twisted water, thin at the diamond, opening
  g.save(); g.globalCompositeOperation = 'lighter'; blob(g, gun[0], gun[1], Q.flash || 34, [[0, Ww(0.6)], [0.25, 'rgba(120,195,255,0.45)'], [1, Wa(0)]]); g.restore();
  const ord = X.boltAt.map((b, i) => i).sort((a, b) => X.boltAt[b].near - X.boltAt[a].near), kOf = b => 8 / b.near;
  ord.forEach(i => { const b = X.boltAt[i], t = b.tail, dx = t[0] - gun[0], dy = t[1] - gun[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = b.sz * 34 * kOf(b); g.save(); g.globalCompositeOperation = 'lighter';
    const to = [t[0] + (b.mid[0] - t[0]) * 0.45, t[1] + (b.mid[1] - t[1]) * 0.45]; g.filter = 'blur(6px)'; stroke(g, [gun, to], w * 0.7, Wa(0.5)); g.filter = 'none';
    for (let s = 0; s < 6; s++) { const ph = s / 6 * TAU, pts = []; for (let k = 0; k <= 30; k++) { const u = k / 30, q = Math.sin(u * 9 + ph) * w * 0.42 * (0.15 + 0.85 * u); pts.push([gun[0] + (to[0] - gun[0]) * u + nx * q, gun[1] + (to[1] - gun[1]) * u + ny * q]); } stroke(g, pts, 0.8 + 1.4 * (s % 2), (s % 2 ? Wl : Ww)(0.55)); }
    g.restore(); });
  // 4. THE BOLTS, the furthest first: each its light round it, its own render, beads thrown off it on its way
  ord.forEach((i, n) => { const b = X.boltAt[i], c = X.each[i], k = kOf(b), a = Math.atan2(b.head[1] - b.tail[1], b.head[0] - b.tail[0]), r = b.sz * 50 * k;
    g.save(); g.globalAlpha = 0.6; g.drawImage(mask(c, 10, '#010614'), 0, 4); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(mask(c, 16, '#1f7dff'), 0, 0); g.globalAlpha = 0.45; g.drawImage(mask(c, 3, '#cfeaff'), 0, 0); g.restore(); 
    // (its render finished as a drop is seen: held to water's own blue, clear and dark in its middle, a bright rim just inside its edge, the light gathered low, a hard glint)
    { const w = cv(), x = w.getContext('2d'), rr = b.sz * H * 0.5 / Math.tan(P.cam.fov * PI / 360) / b.near, [mx, my] = b.mid; x.drawImage(c, 0, 0); x.globalCompositeOperation = 'color'; x.globalAlpha = 0.75; x.fillStyle = '#2f8cff'; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
      x.globalCompositeOperation = 'multiply'; blob(x, mx + Math.cos(a) * rr * 0.1, my + Math.sin(a) * rr * 0.1, rr * 0.95, [[0, 'rgba(8,64,170,0.8)'], [0.6, 'rgba(20,96,214,0.5)'], [1, 'rgba(47,140,255,0)']]);
      x.globalCompositeOperation = 'lighter'; blob(x, mx + rr * 0.3, my + rr * 0.42, rr * 0.55, [[0, 'rgba(110,205,255,0.75)'], [1, 'rgba(60,160,255,0)']]);
      const e = mask(c, 0, '#d8f1ff'), ec = e.getContext('2d'); ec.globalCompositeOperation = 'destination-out'; ec.drawImage(mask(c, rr * 0.13, '#000'), 0, 0); ec.drawImage(mask(c, rr * 0.13, '#000'), 0, 0); x.drawImage(e, 0, 0); x.drawImage(e, 0, 0); x.drawImage(e, 0, 0);
      x.fillStyle = 'rgba(255,255,255,0.95)'; x.beginPath(); x.ellipse(mx - rr * 0.36, my - rr * 0.42, rr * 0.2, rr * 0.11, -0.7, 0, TAU); x.fill(); x.beginPath(); x.arc(mx - rr * 0.06, my - rr * 0.6, rr * 0.05, 0, TAU); x.fill();
      x.globalCompositeOperation = 'destination-in'; x.drawImage(mask(c, 0, '#000'), 0, 0); g.drawImage(w, 0, 0); }
    for (let q = 0; q < 16; q++) { const u = R(), s = R() < 0.5 ? -1 : 1, x = b.head[0] + (b.tail[0] - b.head[0]) * u, y = b.head[1] + (b.tail[1] - b.head[1]) * u, d = r * (1.0 + 1.3 * R()); drop(g, x - Math.sin(a) * d * s, y + Math.cos(a) * d * s, (0.8 + 3.4 * R() * R()) * k, a + s * 0.5, 1.6); } });
  // 5. at the lens: drops flying past it, the nearest soft; bubbles' light
  (Q.drops || []).forEach(([x, y, r, a, st]) => drop(g, x * W, y * H, r, a, st)); g.save(); g.filter = 'blur(3.5px)'; (Q.near || []).forEach(([x, y, r, a, st]) => drop(g, x * W, y * H, r, a, st, 0.9)); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const x = R() * W, y = R() * H * 0.6, r = 8 + R() * 20; blob(g, x, y, r, [[0, Wl(0.1)], [0.8, Wl(0.13)], [1, Wa(0)]]); } g.restore();
  // 6. the grade
  g.fillStyle = rad(g, W * 0.5, H * 0.36, H * 0.78, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(1,5,16,0.62)']]); g.fillRect(0, 0, W, H); lg = g.createLinearGradient(0, H * 0.62, 0, H); lg.addColorStop(0, 'rgba(2,8,22,0)'); lg.addColorStop(1, 'rgba(2,8,22,0.65)'); g.fillStyle = lg; g.fillRect(0, H * 0.62, W, H * 0.38);
  return { png: out.toDataURL('image/png'), info: Object.assign({ gun: gun.map(Math.round), heads: X.boltAt.map(b => b.head.map(Math.round)) }, info) };
}

// ---------- DIVEPOD'S MURK, over it and its ring (called by TECH, after the ring's light): the cloud, each billow already hidden where the follower or a crystal stands before it; the ring's light caught in it;
// bubbles rising through it
function MURK_FX(o, g) {
  const { W, H, R, cv, pr, ringCv, bodyCv, P } = o, K = WATER_KIT(o), { Wa, Wl, Ww, blob, mask, stroke, TAU } = K, Q = P.murk, m = P.wx.murk;
  g.save(); g.filter = 'blur(0.6px)'; g.drawImage(m, 0, 0); g.restore();
  // the crystals' light on the murk nearest them
  { const c = cv(), x = c.getContext('2d'); x.drawImage(mask(ringCv, 16, P.fx), 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.lit == null ? 0.55 : Q.lit; g.drawImage(c, 0, 0); g.restore(); }
  const bub = (x, y, r, al) => { g.save(); g.globalAlpha = al; blob(g, x, y, r, [[0, 'rgba(120,200,255,0.05)'], [0.7, 'rgba(120,200,255,0.16)'], [1, 'rgba(200,236,255,0.55)']]); g.strokeStyle = Ww(0.85); g.lineWidth = Math.max(0.6, r * 0.09); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.fillStyle = Ww(0.95); g.beginPath(); g.ellipse(x - r * 0.38, y - r * 0.42, r * 0.24, r * 0.14, -0.7, 0, TAU); g.fill(); g.restore(); };
  const bd = bodyCv.getContext('2d').getImageData(0, 0, W, H).data; for (let i = 0; i < Q.bubbles; i++) { const a = R() * TAU, rr = Q.r * Math.sqrt(R()), p = pr([Math.sin(a) * rr, 0.2 + 1.7 * R(), Math.cos(a) * rr]), r = 1.6 + 5.5 * R() * R(); if (p[0] < 6 || p[0] > W - 6 || p[1] < 6 || p[1] > H - 6 || bd[(Math.floor(p[1]) * W + Math.floor(p[0])) * 4 + 3] > 60) continue; bub(p[0], p[1], r, 0.85); }
}

module.exports = { source: [WATER_KIT, WATER_SCENE, WHIRL_FX, WATER_MAGE, MURK_FX].map(f => f.toString()).join('\n') };
