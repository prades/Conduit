// THE CARD SHOP, draft 1 (docs/CARD-SHOP.md; the owner, 2026-12-05: "the warehouse [...] is now going to be called the card shop. And we filled the shelves with booster packs and booster boxes
// and displays, cutout displays for new packs and new sets. And then we have a frantic store shop owner who always seems like he's got too much going on"; asked what he is: "A robot").
// Three looks for the shopkeeper and three of the shop's pieces, for the owner to react to; every shape, size and colour the agent's. Built in the facility's look (design/props/models/_style.js).
// A tile is 1; the front is +z; each stands on y = 0. Nothing here is in the game.
//   SHOP_DRAFTS[type](accentHex) -> a THREE.Group
const SHOP_DRAFTS = (function () {
  const S = STY, M = S.mat;
  const at = (m, x, y, z, rx, ry, rz) => { m.position.set(x, y, z); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); return m; };
  const box = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
  const cyl = (r1, r2, h, m, n) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, n || 16), m);
  const sph = (r, m) => new T.Mesh(new T.SphereGeometry(r, 20, 14), m);
  const std = (hex, r, mt) => S.std(hex, r == null ? 0.5 : r, mt == null ? 0.1 : mt);
  const PACKS = { pack1: '#19e6c1', series2: '#b36bff', box: '#ffb347' };
  // a booster pack: a foil sleeve (its set's colour), crimped at both ends, a pale window band
  function pack(col, s) {
    const g = G(), k = s || 1, foil = S.std(col, 0.25, 0.75);
    g.add(at(box(0.12 * k, 0.17 * k, 0.012 * k, foil), 0, 0.085 * k, 0));
    for (const y of [0.004, 0.166]) g.add(at(box(0.122 * k, 0.012 * k, 0.016 * k, M.steel), 0, y * k, 0));
    g.add(at(box(0.08 * k, 0.03 * k, 0.002, S.glow(col, 0.7)), 0, 0.1 * k, 0.007 * k));
    return g;
  }
  // a thin arm from (x, y, z) reaching out, with a two-finger grip; what it holds is added at its end
  function arm(x, y, z, ry, rz, len, held) {
    const g = G(); g.position.set(x, y, z); g.rotation.set(0, ry, rz);
    g.add(at(sph(0.035, M.graphite), 0, 0, 0));
    g.add(at(cyl(0.018, 0.018, len, M.steel, 8), len / 2, 0, 0, 0, 0, Math.PI / 2));
    g.add(at(sph(0.028, M.graphite), len, 0, 0));
    const h = G(); h.position.set(len + 0.05, 0, 0); if (held) h.add(held); g.add(h);
    return g;
  }
  const mug = () => { const g = G(); g.add(at(cyl(0.035, 0.032, 0.07, std('#f2f2f2', 0.4)), 0, 0, 0)); g.add(at(new T.Mesh(new T.TorusGeometry(0.022, 0.007, 6, 12), std('#f2f2f2', 0.4)), 0.04, 0, 0)); return g; };
  const pricegun = (acc) => { const g = G(); g.add(at(box(0.1, 0.05, 0.035, std('#ff5a5a', 0.5)), 0, 0, 0)); g.add(at(box(0.03, 0.07, 0.03, M.graphite), -0.02, -0.05, 0)); g.add(at(box(0.04, 0.02, 0.002, S.glow(acc, 0.9)), 0.01, 0.01, 0.019)); return g; };
  const clip = () => { const g = G(); g.add(at(box(0.11, 0.15, 0.008, std('#a7794a', 0.7)), 0, 0, 0)); g.add(at(box(0.09, 0.12, 0.004, M.white), 0, -0.005, 0.006)); g.add(at(box(0.04, 0.015, 0.012, M.steel), 0, 0.07, 0.006)); return g; };
  // A · THE JUGGLER: a tall can on one wheel, six thin arms each busy with something (packs, a price gun, a mug, a clipboard, a box), two eyes looking different ways, a stack of boxes on its head
  function juggler(acc) {
    const g = G();
    g.add(at(cyl(0.1, 0.1, 0.05, M.rubber, 20), 0, 0.1, 0, 0, 0, Math.PI / 2));
    g.add(at(box(0.05, 0.12, 0.16, M.graphite), 0, 0.17, 0));
    g.add(at(cyl(0.2, 0.17, 0.62, M.laminate, 24), 0, 0.53, 0));
    g.add(at(cyl(0.205, 0.205, 0.05, S.glow(acc, 0.9), 24), 0, 0.42, 0));
    g.add(at(cyl(0.21, 0.21, 0.03, M.graphite, 24), 0, 0.85, 0));
    const head = G(); head.position.set(0, 0.98, 0); head.rotation.z = 0.12; g.add(head);
    head.add(at(sph(0.15, M.laminate), 0, 0, 0));
    head.add(at(box(0.24, 0.07, 0.06, M.graphite), 0, 0.01, 0.12));
    head.add(at(sph(0.03, S.glow(acc, 1)), -0.06, 0.02, 0.15)); head.add(at(sph(0.022, S.glow(acc, 1)), 0.065, -0.005, 0.15));
    for (let i = 0; i < 3; i++) head.add(at(box(0.22 - i * 0.03, 0.08, 0.16 - i * 0.02, std(i % 2 ? '#c9a77a' : '#b8925f', 0.8)), 0.02 * (i - 1), 0.17 + i * 0.08, -0.01 * i, 0, 0.25 * (i - 1), 0.06 * (1 - i)));
    const held = [pack(PACKS.pack1, 0.9), pricegun(acc), mug(), clip(), pack(PACKS.series2, 0.9), (() => { const b = G(); b.add(at(box(0.14, 0.09, 0.1, std(PACKS.box, 0.5, 0.2)), 0, 0, 0)); return b; })()];
    const ang = [0.3, 1.2, 2.2, 3.4, 4.3, 5.4];
    ang.forEach((a, i) => g.add(arm(Math.cos(a) * 0.19, 0.58 + (i % 3) * 0.09, Math.sin(a) * 0.19, -a, 0.35 + (i % 2) * 0.35, 0.24, held[i])));
    return g;
  }
  // B · THE TILL: a cash register on legs: the till is its body, its drawer stuck half open, a receipt trailing to the floor; its head a small screen on a bent spring neck, a sticky note on it;
  // two arms, one stamping a price, one holding a pack; a puff of sparks from a loose panel
  function till(acc) {
    const g = G();
    for (const x of [-0.16, 0.16]) for (const z of [-0.1, 0.1]) g.add(at(cyl(0.025, 0.03, 0.34, M.steel, 8), x, 0.17, z));
    g.add(at(box(0.5, 0.3, 0.36, M.laminate), 0, 0.49, 0));
    g.add(at(box(0.52, 0.05, 0.38, S.glow(acc, 0.85)), 0, 0.36, 0));
    g.add(at(box(0.42, 0.08, 0.3, M.graphite), 0, 0.4, 0.14));
    g.add(at(box(0.36, 0.04, 0.12, M.laminateDk), 0, 0.68, 0.06, -0.5));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g.add(at(box(0.05, 0.02, 0.04, c === 3 && r === 0 ? S.glow('#ff5a5a', 0.9) : M.white), -0.12 + c * 0.08, 0.7 + r * 0.025 - 0.01, 0.02 + r * 0.035, -0.5));
    g.add(at(box(0.08, 0.6, 0.003, M.white), 0.2, 0.26, 0.33, 0.25, 0, 0.1));
    const neck = G(); neck.position.set(-0.05, 0.66, -0.08); g.add(neck);
    for (let i = 0; i < 6; i++) neck.add(at(new T.Mesh(new T.TorusGeometry(0.035, 0.008, 6, 14), M.steel), Math.sin(i * 0.5) * 0.02, i * 0.025, 0, Math.PI / 2));
    const head = G(); head.position.set(0.03, 0.88, -0.06); head.rotation.set(0.1, 0.2, -0.22); g.add(head);
    head.add(at(box(0.3, 0.2, 0.08, M.graphite), 0, 0, 0));
    head.add(at(box(0.25, 0.15, 0.004, S.glow(acc, 0.35)), 0, 0, 0.042));
    for (const x of [-0.06, 0.06]) head.add(at(box(0.05, 0.05, 0.004, S.glow(acc, 1)), x, 0.015, 0.045));
    head.add(at(box(0.08, 0.015, 0.004, S.glow(acc, 1)), 0, -0.04, 0.045, 0, 0, 0.3));
    head.add(at(box(0.09, 0.09, 0.003, std('#ffe733', 0.8)), 0.1, 0.06, 0.047, 0, 0, -0.3));
    g.add(arm(-0.26, 0.55, 0.05, 0.3, -0.5, 0.22, pricegun(acc)));
    g.add(arm(0.26, 0.55, 0.05, Math.PI - 0.4, -0.3, 0.22, pack(PACKS.pack1, 0.9)));
    for (let i = 0; i < 5; i++) g.add(at(new T.Mesh(new T.OctahedronGeometry(0.018, 0), S.glow('#ffe733', 1)), -0.22 + Math.random() * 0.06, 0.62 + i * 0.03, -0.2 - Math.random() * 0.05));
    return g;
  }
  // C · THE STOCKER: a boxy robot on two little treads, bent under a tower of booster boxes on its back, a headset with a mic, three camera eyes on stalks looking three ways, two arms full of packs
  function stocker(acc) {
    const g = G();
    for (const x of [-0.15, 0.15]) { g.add(at(box(0.09, 0.1, 0.34, M.rubber), x, 0.05, 0)); g.add(at(box(0.095, 0.02, 0.3, S.glow(acc, 0.6)), x, 0.1, 0)); }
    const body = G(); body.position.set(0, 0.12, 0); body.rotation.x = 0.18; g.add(body);
    body.add(at(box(0.4, 0.42, 0.3, M.laminate), 0, 0.22, 0));
    body.add(at(box(0.3, 0.12, 0.005, S.glow(acc, 0.5)), 0, 0.28, 0.153));
    for (let i = 0; i < 4; i++) body.add(at(box(0.3 - (i % 2) * 0.03, 0.14, 0.2, std(i % 2 ? PACKS.box : '#e0702f', 0.5, 0.15)), (i % 2 ? 0.03 : -0.02), 0.5 + i * 0.145, -0.2 - i * 0.01, 0, 0.12 * (i % 3 - 1), 0.05 * (i % 2 ? 1 : -1)));
    const head = G(); head.position.set(0, 0.5, 0.05); body.add(head);
    head.add(at(box(0.22, 0.12, 0.16, M.graphite), 0, 0, 0));
    [[-0.08, -0.6, 0.5], [0, 0.1, 0.2], [0.09, 0.7, 0.4]].forEach(([x, ry, rx]) => { const s = G(); s.position.set(x, 0.06, 0.02); s.rotation.set(-rx, ry, 0); head.add(s);
      s.add(at(cyl(0.008, 0.008, 0.12, M.steel, 6), 0, 0.06, 0)); s.add(at(cyl(0.03, 0.03, 0.05, M.graphite, 12), 0, 0.13, 0.015, Math.PI / 2)); s.add(at(cyl(0.02, 0.02, 0.005, S.glow(acc, 1), 12), 0, 0.13, 0.042, Math.PI / 2)); });
    head.add(at(new T.Mesh(new T.TorusGeometry(0.12, 0.012, 6, 16, Math.PI), M.graphite), 0, 0.03, 0));
    head.add(at(cyl(0.006, 0.006, 0.12, M.steel, 6), 0.1, -0.05, 0.08, 0.9, 0, 0)); head.add(at(sph(0.015, S.glow('#ff5a5a', 1)), 0.1, -0.09, 0.13));
    const armful = (n) => { const a = G(); for (let i = 0; i < n; i++) { const p = pack(i % 2 ? PACKS.series2 : PACKS.pack1, 0.85); p.position.set((i - n / 2) * 0.03, i * 0.02, i * 0.01); p.rotation.z = (i - n / 2) * 0.15; a.add(p); } return a; };
    body.add(arm(-0.22, 0.25, 0.08, 0.6, -0.2, 0.2, armful(4)));
    body.add(arm(0.22, 0.25, 0.08, Math.PI - 0.6, -0.2, 0.2, armful(3)));
    return g;
  }
  // D · THE SHELF: a pale shop gondola, four shelves of booster packs (Pack 1 teal, Series 2 violet) standing in rows, a lit price strip on each shelf
  function shelf(acc) {
    const g = G(), W = 0.95;
    g.add(at(box(W, 1.3, 0.04, M.laminate), 0, 0.65, -0.15));
    for (const x of [-W / 2, W / 2]) g.add(at(box(0.04, 1.3, 0.34, M.graphite), x, 0.65, 0));
    for (let r = 0; r < 4; r++) { const y = 0.12 + r * 0.3;
      g.add(at(box(W, 0.03, 0.32, M.laminateDk), 0, y, 0)); g.add(at(box(W, 0.035, 0.006, S.glow(acc, 0.8)), 0, y, 0.163));
      const col = r % 2 ? PACKS.series2 : PACKS.pack1; for (let i = 0; i < 6; i++) { const p = pack(col, 1); p.position.set(-0.38 + i * 0.152, y + 0.015, 0.04); p.rotation.x = -0.12; g.add(p); } }
    return g;
  }
  // E · THE BOOSTER BOX: a display box, its lid folded back as a sign, a dozen packs standing in it
  function boosterBox(acc) {
    const g = G(), c = std(PACKS.box, 0.5, 0.15);
    g.add(at(box(0.6, 0.18, 0.36, c), 0, 0.09, 0));
    g.add(at(box(0.56, 0.02, 0.32, M.graphite), 0, 0.17, 0));
    g.add(at(box(0.6, 0.3, 0.02, c), 0, 0.33, -0.19, -0.2));
    g.add(at(box(0.5, 0.1, 0.004, S.glow(acc, 0.9)), 0, 0.36, -0.17, -0.2));
    for (let i = 0; i < 12; i++) { const p = pack(PACKS.pack1, 0.95); p.position.set(-0.24 + (i % 6) * 0.095, 0.16, i < 6 ? -0.06 : 0.07); p.rotation.x = -0.25; g.add(p); }
    return g;
  }
  // F · THE CUT-OUT: a cardboard stand-up for a new set: a giant card on an easel foot, a burst "NEW" badge, the set's colour
  function cutout(acc) {
    const g = G(), cv = document.createElement('canvas'); cv.width = 256; cv.height = 360; const x = cv.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, '#2a1450'); gr.addColorStop(1, '#0d0820'); x.fillStyle = gr; x.fillRect(0, 0, 256, 360);
    x.strokeStyle = PACKS.series2; x.lineWidth = 12; x.strokeRect(6, 6, 244, 348);
    x.fillStyle = PACKS.series2; x.beginPath(); x.arc(128, 150, 70, 0, Math.PI * 2); x.fill(); x.fillStyle = '#0d0820'; x.beginPath(); x.arc(128, 150, 44, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffffff'; x.font = 'bold 34px DejaVu Sans, sans-serif'; x.textAlign = 'center'; x.fillText('SERIES 2', 128, 270); x.font = 'bold 18px DejaVu Sans, sans-serif'; x.fillText('NOW IN STOCK', 128, 302);
    const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
    const face = new T.Mesh(new T.PlaneGeometry(0.62, 0.87), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
    g.add(at(box(0.66, 0.91, 0.02, std('#c9a77a', 0.9)), 0, 0.6, 0)); g.add(at(face, 0, 0.6, 0.011));
    g.add(at(box(0.04, 0.5, 0.3, std('#b8925f', 0.9)), 0, 0.25, -0.15, 0.3));
    const burst = new T.Mesh(new T.CircleGeometry(0.13, 12), S.glow('#ffe733', 1)); g.add(at(burst, 0.25, 0.98, 0.02, 0, 0, 0.3));
    return g;
  }
  // DRAFT 2 (the owner, 2026-12-05: "I don't like the booster box"): three new boxes, each with the set's own printed art
  function art(col, title, sub, w, h) {   // a printed panel: the set's colour, a ring emblem, its name
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
    const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0d1424'); gr.addColorStop(1, '#060810'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = col; x.lineWidth = Math.max(6, w / 40); x.strokeRect(4, 4, w - 8, h - 8);
    const r = Math.min(w, h) * 0.26, cx = w / 2, cy = h * 0.42; x.fillStyle = col; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill();
    x.fillStyle = '#060810'; x.beginPath(); x.arc(cx, cy, r * 0.55, 0, Math.PI * 2); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, cy, r * 0.22, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = 'bold ' + Math.round(h * 0.11) + 'px DejaVu Sans, sans-serif'; x.fillText(title, cx, h * 0.8); x.font = 'bold ' + Math.round(h * 0.06) + 'px DejaVu Sans, sans-serif'; x.fillStyle = col; x.fillText(sub, cx, h * 0.91);
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return new T.MeshBasicMaterial({ map: t, toneMapped: false });
  }
  // E1 · THE SEALED BOX: a printed box in the set's art, a clear wrap with a sheen, a seal strip and a "6 PACKS" tag; one opened beside it shows the packs in rows
  function boxSealed(acc) {
    const g = G(), col = PACKS.series2, side = S.std('#151a2b', 0.5, 0.2), face = art(col, 'SERIES 2', 'BOOSTER BOX · 6 PACKS', 256, 200);
    const b = new T.Mesh(new T.BoxGeometry(0.5, 0.36, 0.3), [side, side, art(col, 'SERIES 2', '', 256, 160), side, face, side]); g.add(at(b, -0.2, 0.18, 0));
    const wrap = box(0.51, 0.37, 0.31, M.glass); wrap.userData.noInk = true; g.add(at(wrap, -0.2, 0.18, 0));
    g.add(at(box(0.04, 0.37, 0.312, S.glow(col, 0.8)), 0.0, 0.18, 0));
    const o = G(); o.position.set(0.35, 0, 0.05); o.rotation.y = -0.4; g.add(o);
    o.add(at(new T.Mesh(new T.BoxGeometry(0.4, 0.07, 0.26), [side, side, M.graphite, side, face, side]), 0, 0.035, 0));
    for (let i = 0; i < 6; i++) { const p = pack(col, 0.9); p.position.set(-0.13 + (i % 3) * 0.13, 0.06, i < 3 ? -0.06 : 0.06); p.rotation.x = -0.9; o.add(p); }
    return g;
  }
  // E2 · THE COUNTER DISPLAY: a slanted tray whose front tears away, the packs fanned in one leaning row, a tall header card behind in the set's art
  function boxCounter(acc) {
    const g = G(), col = PACKS.pack1, dark = S.std('#101826', 0.5, 0.2);
    g.add(at(box(0.62, 0.08, 0.34, dark), 0, 0.04, 0)); g.add(at(box(0.64, 0.02, 0.36, S.glow(col, 0.85)), 0, 0.085, 0));
    g.add(at(box(0.62, 0.1, 0.02, dark), 0, 0.12, 0.16, 0.25));
    const head = new T.Mesh(new T.BoxGeometry(0.62, 0.52, 0.02), [dark, dark, dark, dark, art(col, 'PACK 1', 'NEW CARDS INSIDE', 256, 214), dark]); g.add(at(head, 0, 0.36, -0.17, -0.12));
    for (let i = 0; i < 8; i++) { const p = pack(col, 1.05); p.position.set(-0.26 + i * 0.075, 0.09, 0.02 - i * 0.004); p.rotation.set(-0.45, 0, (i - 3.5) * 0.05); g.add(p); }
    return g;
  }
  // E3 · THE CASE: a six-sided case in the facility's look (pale laminate, graphite rims), a glass lid showing the packs inside, a lit band and an emblem in the set's colour
  function boxCase(acc) {
    const g = G(), col = PACKS.series2, R = 0.32, hex = (r, h, m) => cyl(r, r, h, m, 6);
    g.add(at(hex(R, 0.04, M.graphite), 0, 0.02, 0)); g.add(at(hex(R * 0.97, 0.16, M.laminate), 0, 0.12, 0));
    g.add(at(hex(R * 0.99, 0.03, S.glow(col, 0.9)), 0, 0.11, 0)); { const rim = new T.Mesh(new T.TorusGeometry(R * 0.97, 0.018, 6, 6), M.graphite); rim.rotation.set(Math.PI / 2, 0, Math.PI / 6); g.add(at(rim, 0, 0.215, 0)); }
    for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3, rr = i ? R * 0.52 : 0, p = pack(col, 0.85); p.position.set(Math.cos(a) * rr, 0.2, Math.sin(a) * rr); p.rotation.set(-Math.PI / 2, 0, a); g.add(p); }
    const lid = hex(R * 0.95, 0.006, M.glass); lid.userData.noInk = true; g.add(at(lid, 0, 0.235, 0));
    const em = new T.Mesh(new T.PlaneGeometry(0.22, 0.13), art(col, 'SERIES 2', '', 256, 150)); g.add(at(em, 0, 0.13, R * 0.86 + 0.002));
    return g;
  }
  return { juggler, till, stocker, shelf, boosterBox, cutout, boxSealed, boxCounter, boxCase };
})();
