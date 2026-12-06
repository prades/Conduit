// THE CARD SHOP (docs/CARD-SHOP.md; the owner, 2026-12-05: "the warehouse [...] is now going to be called the card shop. And we filled the shelves with booster packs and booster boxes and displays,
// cutout displays for new packs and new sets"; stage 1 of its build plan, §4). Was THE GIFT SHOP (docs/FACILITY.md, "The hexagon ground floor"; the owner, 2026-11-29: "change this into a gift shop.
// Turn those racks into display shelves [...] keep the shelves blank"): the same pieces, their shapes and sizes kept, their shelves now holding rows of foil booster packs (Pack 1 teal #19e6c1,
// Series 2 violet #b36bff, a row of each in turn), and the new pieces ported from the drafts the owner approved (design/shop/shop-draft1.js: draft 1's keeper C and cut-out F, draft 2's boxes E1 to E3).
// In the building's own look (_style.js: white laminate, an off-white cap, a brass trim like the pools' gold kerbs, soft cyan light). Every piece's front is +z; it is long along x. The camera
// looks from +x,+z. Every size and look is the agent's, provisional (drafts for the owner), but where the owner approved a draft.
//   display_shelf.4x1 / .3x1     a wall display: a white case, four shelves with brass lips and a cyan light under each, brass-capped ends and a lit crown; packs in rows on each shelf and the plinth
//   display_gondola.4x1 / .3x1   a free-standing display island, lower, shelves on both faces, brass end caps; packs in rows on both faces
//   pay_kiosk.2x1                the counter (was the payment kiosk): a white counter with a wood top and a brass band, a card terminal (its screen PAY), a card reader, a receipt printer, a PAY HERE
//                                sign on a post, and a counter display of Pack 1 (E2) on its top
//   feature_display              the centrepiece: a six-sided plinth with a brass band, a glass case on it and a glowing crystal floating over a lit pedestal inside
//   display_shelf.1x1 ... .10x1  (since 2026-11-29, "fitted against the walls") a run of any length: the nearest, stretched to its wall's length; display_corner.r60/r90/r120/r150 a corner unit
//   box_sealed                   E1 THE SEALED BOX (Series 2): a printed box in a clear wrap with a seal strip, one opened beside it showing its packs
//   box_counter                  E2 THE COUNTER DISPLAY (Pack 1) on two sealed Pack 1 boxes, so it stands at a hand's height on the floor
//   box_case                     E3 THE CASE (Series 2): the six-sided case with a glass lid on a low six-sided white plinth with a brass band
//   cutout                       F THE CUT-OUT: a cardboard stand-up for a new set, SERIES 2 NOW IN STOCK, on an easel foot
//   stocker                      C THE STOCKER, the shop's keeper robot (a prop only: it stands behind the counter; stage 3 makes it the keeper)
(function () {
  const S = STY, mt = S.mat;
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const brass = S.std('#d9b25a', 0.85, 0.28), brassDk = S.std('#a8853a', 0.8, 0.35), white = mt.laminate, cap = mt.cap, glowStrip = S.glow('#8ff4ff', 0.85), wood = mt.wood;
  const D = 0.86;   // a wall piece's depth (its outline in the map is 0.9)
  const decal = (w, h, draw) => {
    const cw = Math.round(w * 256), ch = Math.round(h * 256), c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); g.clearRect(0, 0, cw, ch); draw(g, cw, ch);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, metalness: 0.05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  };
  const text = (g, s, x, y, size, col) => { g.fillStyle = col; g.font = 'bold ' + size + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  function prism(pts, h, m, b) {   // a bevelled prism on an outline in the floor's plane ([x, z] points), its foot at 0
    b = b == null ? 0.012 : b; const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], -p[1]) : s.moveTo(p[0], -p[1])); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.002, h - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 1, steps: 1 });
    g.rotateX(-PI / 2); g.translate(0, b, 0); return new T.Mesh(g, m);
  }
  const hexPts = r => { const o = []; for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; o.push([Math.sin(a) * r, Math.cos(a) * r]); } return o; };   // (flats at +x and -x, as the floor's hexes)
  // ═════════ A BOOSTER PACK (design/shop/shop-draft1.js pack: a foil sleeve in its set's colour, crimped at both ends, a pale window band); a lighter one for the rows on the shelves ═════════
  const SET = { pack1: '#19e6c1', series2: '#b36bff', box: '#ffb347' };
  const foil = { pack1: S.std(SET.pack1, 0.25, 0.75), series2: S.std(SET.series2, 0.25, 0.75) }, win = { pack1: S.glow(SET.pack1, 0.7), series2: S.glow(SET.series2, 0.7) };
  const BX = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
  function pack(set, k) {   // the draft's pack, whole: for the pieces that show a few close up
    const g = G(); k = k || 1;
    g.add(at(BX(0.12 * k, 0.17 * k, 0.012 * k, foil[set]), 0, 0.085 * k, 0));
    for (const y of [0.004, 0.166]) g.add(at(BX(0.122 * k, 0.012 * k, 0.016 * k, mt.steel), 0, y * k, 0));
    g.add(at(BX(0.08 * k, 0.03 * k, 0.002, win[set]), 0, 0.1 * k, 0.007 * k));
    return g;
  }
  function packRow(set, L, y, z, ry, k) {   // a row of packs standing along x on a shelf at height y, z its line, faced out (ry), leaning back a little: a sleeve and its window each (cheap in the 3D view)
    const g = G(); k = k || 1; const step = 0.152 * k, n = Math.max(1, Math.floor((L - 0.06) / step)), x0 = -(n - 1) * step / 2;
    g.position.set(0, y, z); g.rotation.y = ry || 0;
    for (let i = 0; i < n; i++) { const p = G(); p.position.set(x0 + i * step, 0, 0); p.rotation.x = -0.12;
      p.add(at(BX(0.12 * k, 0.17 * k, 0.014 * k, foil[set]), 0, 0.085 * k, 0)); p.add(at(BX(0.08 * k, 0.03 * k, 0.002, win[set]), 0, 0.1 * k, 0.008 * k)); g.add(p); }
    return g;
  }
  const setOf = r => r % 2 ? 'series2' : 'pack1';   // (a row of each in turn, from the bottom)

  // ═════════ THE WALL DISPLAY: a white case open at the front, four blank shelves, brass lips, a cyan light under each, brass-capped ends and a lit crown ═════════
  function shelf(L) {
    const g = G(), H = px(86), base = px(7), z0 = -D / 2;
    g.add(at(cbox(L, base, D * 0.94, 0.02, white), 0, base / 2, 0.01));                                            // the plinth
    g.add(at(cbox(L - 0.02, px(1.2), 0.02, 0.004, brass), 0, px(1.4), D * 0.48));                                   // its brass kick line
    g.add(at(cbox(L, H - base, 0.06, 0.01, cap), 0, base + (H - base) / 2, z0 + 0.03));                            // the back
    for (const x of [-L / 2 + 0.03, L / 2 - 0.03]) {
      g.add(at(cbox(0.06, H, D, 0.012, white), x, H / 2, 0));                                                         // the ends
      g.add(at(cbox(0.07, H, 0.035, 0.006, brass), x, H / 2, D / 2 - 0.01));                                         // brass on their front edges
    }
    const bays = Math.round(L); for (let i = 1; i < bays; i++) g.add(at(cbox(0.035, H - base - px(4), D * 0.8, 0.006, white), -L / 2 + i * L / bays, base + (H - base - px(4)) / 2, -0.04));   // the bays' dividers
    const bayW = L / Math.round(L);
    [base, px(24) + px(0.7), px(42) + px(0.7), px(60) + px(0.7)].forEach((y, r) => { for (let b = 0; b < Math.round(L); b++) { const row = packRow(setOf(r), bayW - 0.06, y, D * 0.32, 0); row.position.x = -L / 2 + (b + 0.5) * bayW; g.add(row); } });   // the packs, a row on each shelf and on the plinth, bay by bay
    for (const y of [px(24), px(42), px(60)]) {
      g.add(at(cbox(L - 0.1, px(1.4), D * 0.86, 0.006, white), 0, y, 0));                                           // a shelf
      g.add(at(cbox(L - 0.1, px(1.6), 0.025, 0.004, brass), 0, y + px(0.2), D * 0.43));                               // its brass lip
      const s = cbox(L - 0.2, px(0.5), 0.03, 0.002, glowStrip); s.userData.noInk = true; g.add(at(s, 0, y - px(1.2), D * 0.36));   // the light under it
    }
    g.add(at(cbox(L, px(5), D * 1.02, 0.015, white), 0, H - px(2.5), 0));                                           // the crown
    g.add(at(cbox(L + 0.02, px(1.2), D * 1.04, 0.004, cap), 0, H + px(0.4), 0));                                    // its white cap
    g.add(at(cbox(L + 0.03, px(1.8), 0.035, 0.004, brass), 0, H + px(0.2), D * 0.52));                              // a brass edge along its front
    const c = cbox(L - 0.2, px(0.8), 0.02, 0.002, glowStrip); c.userData.noInk = true; g.add(at(c, 0, H - px(5.6), D * 0.42));   // the crown's light
    return { g };
  }
  // ═════════ THE CORNER UNIT (the owner, 2026-11-29: "Make the shelves fitted against the walls"): the wall displays' corner, a kite that fills a corner of the floor between two runs of shelving,
  // its back on both walls, its front edges where the two runs end. Built with its corner at the origin and the corner's bisector along +x (the game turns it: face, and puts its origin on the
  // floor's corner: at). r<degrees> is the corner's angle, 60, 90, 120 or 150 (the sheet's r token). Its depth is the runs' outline's, 0.9.
  const edgeBox = (a, b, h, t, m, y, dz) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), bx = cbox(L, h, t, 0.004, m); bx.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    const nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; return at(bx, (a[0] + b[0]) / 2 + nx * (dz || 0), y, (a[1] + b[1]) / 2 + nz * (dz || 0)); };
  function corner(deg) {
    const g = G(), hh = deg * PI / 360, Dk = 0.9, sd = Dk / Math.tan(hh), pd = Dk / Math.sin(hh), H = px(86), base = px(7);
    const A = [sd * Math.cos(hh), -sd * Math.sin(hh)], B = [sd * Math.cos(hh), sd * Math.sin(hh)], P = [pd, 0], kite = [[0, 0], A, P, B];
    const shrink = k => kite.map(q => [q[0] * k, q[1] * k]);
    g.add(prism(kite, base, white, 0.012));                                                                             // the plinth
    for (const [a, b] of [[A, P], [P, B]]) g.add(edgeBox(a, b, px(1.2), 0.02, brass, px(1.4), 0.0));                  // its brass kick line along the front
    for (const w of [A, B]) g.add(edgeBox([0, 0], w, H - base, 0.06, cap, base + (H - base) / 2, 0));                  // the backs, on the two walls
    [base, px(24) + px(0.7), px(42) + px(0.7), px(60) + px(0.7)].forEach((y, r) => { for (const [a, b] of [[A, P], [P, B]]) {   // the packs along each front edge, faced out
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, Le = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = -(b[1] - a[1]) / Le, nz = (b[0] - a[0]) / Le; if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; }
      const row = packRow(setOf(r), Le * 0.8, y, 0, Math.atan2(nx, nz)); row.position.set(mx - nx * 0.1, y, mz - nz * 0.1); g.add(row); } });
    for (const y of [px(24), px(42), px(60)]) {
      g.add(at(prism(shrink(0.97), px(1.4), white, 0.004), 0, y, 0));                                                 // a shelf
      for (const [a, b] of [[A, P], [P, B]]) { g.add(edgeBox([a[0] * 0.97, a[1] * 0.97], [b[0] * 0.97, b[1] * 0.97], px(1.6), 0.025, brass, y + px(0.2), 0));   // its brass lips
        const l = edgeBox([a[0] * 0.9, a[1] * 0.9], [b[0] * 0.9, b[1] * 0.9], px(0.5), 0.03, glowStrip, y - px(1.2), 0); l.userData.noInk = true; g.add(l); }   // the light under it
    }
    g.add(at(prism(kite, px(5), white, 0.012), 0, H - px(5), 0)); g.add(at(prism(kite, px(1.2), cap, 0.004), 0, H, 0));   // the crown and its cap
    for (const [a, b] of [[A, P], [P, B]]) g.add(edgeBox(a, b, px(1.8), 0.035, brass, H + px(0.2), 0));               // a brass edge along its front
    g.add(at(new T.Mesh(new T.CylinderGeometry(0.022, 0.022, H, 8), brass), P[0] - 0.02, H / 2, 0));                    // a brass post at its front point
    return { g };
  }
  // ═════════ THE DISPLAY ISLAND: a lower case with blank shelves on both faces round a white spine, brass end caps, a lit top ═════════
  function gondola(L) {
    const g = G(), H = px(56), base = px(7), d = D;
    g.add(at(cbox(L, base, d * 0.92, 0.02, white), 0, base / 2, 0));
    for (const z of [-d * 0.46, d * 0.46]) g.add(at(cbox(L - 0.02, px(1.2), 0.02, 0.004, brass), 0, px(1.4), z));
    g.add(at(cbox(L - 0.08, H - base, 0.07, 0.01, cap), 0, base + (H - base) / 2, 0));                                // the spine
    for (const x of [-L / 2 + 0.04, L / 2 - 0.04]) { g.add(at(cbox(0.08, H, d, 0.015, white), x, H / 2, 0)); g.add(at(cbox(0.1, H + px(1), 0.1, 0.01, brass), x, (H + px(1)) / 2, 0)); }   // the ends, brass-capped
    for (const side of [-1, 1]) [base, px(22) + px(0.65), px(38) + px(0.65)].forEach((y, r) => g.add(packRow(setOf(r), L - 0.2, y, side * d * 0.27, side > 0 ? 0 : PI, 0.92)));   // the packs, both faces
    for (const side of [-1, 1]) for (const y of [px(22), px(38)]) {
      g.add(at(cbox(L - 0.16, px(1.3), d * 0.42, 0.006, white), 0, y, side * d * 0.23));                              // a shelf
      g.add(at(cbox(L - 0.16, px(1.5), 0.022, 0.004, brass), 0, y + px(0.2), side * d * 0.44));
      const s = cbox(L - 0.3, px(0.5), 0.025, 0.002, glowStrip); s.userData.noInk = true; g.add(at(s, 0, y - px(1.1), side * d * 0.38));
    }
    g.add(at(cbox(L, px(3), d * 0.96, 0.012, cap), 0, H - px(1.5), 0)); for (const z of [-d * 0.49, d * 0.49]) g.add(at(cbox(L + 0.02, px(1.6), 0.03, 0.004, brass), 0, H - px(0.6), z));   // the top, a brass edge along each face
    return { g };
  }
  // ═════════ THE PAYMENT KIOSK: a white counter with a wood top and a brass band; on it a card terminal (PAY), a card reader, a receipt printer; a PAY HERE sign on a post ═════════
  function kiosk() {
    const g = G(), L = 1.9, d = 0.76, H = px(36);
    g.add(at(cbox(L, H, d, 0.02, white), 0, H / 2, 0));                                                               // the counter
    g.add(at(cbox(L + 0.02, px(2.2), d + 0.02, 0.006, brass), 0, H - px(9), 0));                                     // its brass band
    g.add(at(cbox(L + 0.08, px(2.6), d + 0.08, 0.01, wood), 0, H + px(1.3), 0));                                     // the wood top
    const kick = cbox(L - 0.1, px(0.6), 0.02, 0.002, glowStrip); kick.userData.noInk = true; g.add(at(kick, 0, px(2.5), d / 2 + 0.005));
    const T0 = H + px(2.6);
    // the card terminal: a tablet on a brass stand, tilted to the customer (+z), its screen PAY
    const term = G(); term.position.set(-0.22, T0, 0.06); g.add(term);
    term.add(at(new T.Mesh(new T.CylinderGeometry(0.06, 0.08, px(1.2), 16), brass), 0, px(0.6), 0)); term.add(at(new T.Mesh(new T.CylinderGeometry(0.02, 0.02, px(9), 8), brass), 0, px(5.5), 0));
    const pad = G(); pad.position.set(0, px(11), 0.02); pad.rotation.x = -0.55; term.add(pad);
    pad.add(cbox(0.42, 0.3, 0.03, 0.008, mt.graphite));
    pad.add(at(decal(0.38, 0.26, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b2a3a'); gr.addColorStop(1, '#06141c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#31e8ff'; c.lineWidth = h * 0.03; c.strokeRect(w * 0.08, h * 0.12, w * 0.84, h * 0.76); text(c, 'PAY', w / 2, h * 0.42, h * 0.3, '#8ff4ff'); text(c, 'TAP · CARD · SHARDS', w / 2, h * 0.72, h * 0.1, '#d9b25a'); }), 0, 0, 0.017));
    // the card reader and the receipt printer
    g.add(at(cbox(0.14, px(4), 0.2, 0.01, mt.graphite), 0.12, T0 + px(2), 0.14)); const led = cbox(0.03, px(0.6), 0.02, 0.002, S.glow('#43e0a8')); led.userData.noInk = true; g.add(at(led, 0.12, T0 + px(4.3), 0.24));
    g.add(at(cbox(0.24, px(6), 0.22, 0.012, cap), 0.5, T0 + px(3), -0.06)); g.add(at(cbox(0.16, px(0.8), 0.04, 0.002, S.std('#f6f3ea', 0, 0.8)), 0.5, T0 + px(6.2), 0.04));   // the printer, a slip coming out
    // the sign: a brass post at the counter's end, a white plate lit along its foot, PAY HERE on its front
    const post = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, px(58), 10), brass); g.add(at(post, L / 2 - 0.12, H + px(29), -0.22));
    const sg = G(); sg.position.set(L / 2 - 0.12, H + px(56), -0.22); g.add(sg);
    sg.add(cbox(0.7, px(14), 0.05, 0.012, white)); sg.add(at(cbox(0.72, px(1.2), 0.06, 0.004, brass), 0, px(7.4), 0)); sg.add(at(cbox(0.72, px(1.2), 0.06, 0.004, brass), 0, -px(7.4), 0));
    sg.add(at(decal(0.64, 0.17, (c, w, h) => { text(c, 'PAY HERE', w / 2, h / 2, h * 0.62, '#1d5f6a'); }), 0, 0, 0.03));
    const sl = cbox(0.6, px(0.6), 0.02, 0.002, glowStrip); sl.userData.noInk = true; sg.add(at(sl, 0, -px(8.4), 0.02));
    const cd = counterDisplay(); cd.scale.setScalar(0.78); cd.position.set(-0.64, T0, 0.02); g.add(cd);              // E2, a counter display of Pack 1 on the counter
    return { g };
  }
  // ═════════ THE FEATURE DISPLAY: a six-sided plinth with a brass band, a glass case, inside it a lit pedestal and a glowing crystal floating over it ═════════
  function feature() {
    const g = G(), R = 0.72, H0 = px(22);
    g.add(prism(hexPts(R), px(4), mt.graphite, 0.01));                                                                // its foot
    g.add(at(prism(hexPts(R * 0.94), H0 - px(4), white, 0.02), 0, px(4), 0));                                         // the plinth
    g.add(at(prism(hexPts(R * 0.96), px(2), brass, 0.006), 0, H0 - px(7), 0));                                       // its brass band
    g.add(at(prism(hexPts(R * 0.98), px(2), cap, 0.008), 0, H0, 0));                                                  // its top
    const ring = prism(hexPts(R * 0.9), px(0.8), glowStrip, 0.002); ring.userData.noInk = true; g.add(at(ring, 0, px(4.2), 0));
    const caseH = px(44), y1 = H0 + px(2);
    const glass = prism(hexPts(R * 0.84), caseH, mt.glass, 0.004); glass.userData.noInk = true; g.add(at(glass, 0, y1, 0));   // the glass case
    for (const p of hexPts(R * 0.84)) g.add(at(cbox(0.03, caseH, 0.03, 0.004, brass), p[0], y1 + caseH / 2, p[1]));   // its brass corners
    const top = hexPts(R * 0.86); for (let k = 0; k < 6; k++) { const a = top[k], b = top[(k + 1) % 6], L = Math.hypot(b[0] - a[0], b[1] - a[1]), bar = cbox(L + 0.03, px(1.8), 0.04, 0.004, brass); bar.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(at(bar, (a[0] + b[0]) / 2, y1 + caseH + px(0.9), (a[1] + b[1]) / 2)); }   // its lid: a brass frame
    const lidG = prism(hexPts(R * 0.84), px(0.6), mt.glass, 0.002); lidG.userData.noInk = true; g.add(at(lidG, 0, y1 + caseH, 0));             // and glass
    g.add(at(new T.Mesh(new T.CylinderGeometry(0.16, 0.2, px(10), 6), white), 0, y1 + px(5), 0));                      // the pedestal inside
    const lit = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, px(0.6), 6), glowStrip); lit.userData.noInk = true; g.add(at(lit, 0, y1 + px(10.3), 0));
    const cr = new T.Mesh(new T.OctahedronGeometry(0.2, 0), S.glow('#5ff0ff', 1)); cr.scale.set(0.8, 1.45, 0.8); cr.rotation.y = 0.4; cr.userData.noInk = true; g.add(at(cr, 0, y1 + px(24), 0));   // the crystal
    const halo = new T.Mesh(new T.OctahedronGeometry(0.26, 0), new T.MeshBasicMaterial({ color: S.col('#7ff6ff'), transparent: true, opacity: 0.18, depthWrite: false })); halo.scale.set(0.8, 1.45, 0.8); halo.userData.noInk = true; g.add(at(halo, 0, y1 + px(24), 0));
    return { g };
  }
  // ═════════ THE CARD SHOP'S NEW PIECES (the owner's approved drafts, design/shop/shop-draft1.js, ported as they are; 2026-12-05) ═════════
  function art(col, title, sub, w, h) {   // a printed panel: the set's colour, a ring emblem, its name
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
    const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#0d1424'); gr.addColorStop(1, '#060810'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = col; x.lineWidth = Math.max(6, w / 40); x.strokeRect(4, 4, w - 8, h - 8);
    const r = Math.min(w, h) * 0.26, cx = w / 2, cy = h * 0.42; x.fillStyle = col; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill();
    x.fillStyle = '#060810'; x.beginPath(); x.arc(cx, cy, r * 0.55, 0, PI * 2); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, cy, r * 0.22, 0, PI * 2); x.fill();
    x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = 'bold ' + Math.round(h * 0.11) + 'px DejaVu Sans, sans-serif'; x.fillText(title, cx, h * 0.8); x.font = 'bold ' + Math.round(h * 0.06) + 'px DejaVu Sans, sans-serif'; x.fillStyle = col; x.fillText(sub, cx, h * 0.91);
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; return new T.MeshBasicMaterial({ map: t, toneMapped: false });
  }
  const boxSide = S.std('#151a2b', 0.5, 0.2);
  function sealedOne(set, title, g, x, y) {   // one sealed box in its set's art, its wrap and seal strip (E1's)
    const col = SET[set], face = art(col, title, 'BOOSTER BOX · 6 PACKS', 256, 200), top = art(col, title, '', 256, 160);
    g.add(at(new T.Mesh(new T.BoxGeometry(0.5, 0.36, 0.3), [boxSide, boxSide, top, boxSide, face, boxSide]), x, y + 0.18, 0));
    const wrap = BX(0.51, 0.37, 0.31, mt.glass); wrap.userData.noInk = true; g.add(at(wrap, x, y + 0.18, 0));
    const seal = BX(0.04, 0.37, 0.312, S.glow(col, 0.8)); seal.userData.noInk = true; g.add(at(seal, x + 0.2, y + 0.18, 0));
    return face;
  }
  // E1 · THE SEALED BOX: a printed box in the set's art, a clear wrap with a sheen, a seal strip and a "6 PACKS" tag; one opened beside it shows the packs in rows
  function boxSealed() {
    const g = G(), face = sealedOne('series2', 'SERIES 2', g, -0.2, 0);
    const o = G(); o.position.set(0.35, 0, 0.05); o.rotation.y = -0.4; g.add(o);
    o.add(at(new T.Mesh(new T.BoxGeometry(0.4, 0.07, 0.26), [boxSide, boxSide, mt.graphite, boxSide, face, boxSide]), 0, 0.035, 0));
    for (let i = 0; i < 6; i++) { const p = pack('series2', 0.9); p.position.set(-0.13 + (i % 3) * 0.13, 0.06, i < 3 ? -0.06 : 0.06); p.rotation.x = -0.9; o.add(p); }
    return { g };
  }
  // E2 · THE COUNTER DISPLAY: a slanted tray whose front tears away, the packs fanned in one leaning row, a tall header card behind in the set's art (Pack 1)
  function counterDisplay() {
    const g = G(), col = SET.pack1, dark = S.std('#101826', 0.5, 0.2);
    g.add(at(BX(0.62, 0.08, 0.34, dark), 0, 0.04, 0)); const lit = BX(0.64, 0.02, 0.36, S.glow(col, 0.85)); lit.userData.noInk = true; g.add(at(lit, 0, 0.085, 0));
    const lip = BX(0.62, 0.1, 0.02, dark); lip.rotation.x = 0.25; g.add(at(lip, 0, 0.12, 0.16));
    const head = new T.Mesh(new T.BoxGeometry(0.62, 0.52, 0.02), [dark, dark, dark, dark, art(col, 'PACK 1', 'NEW CARDS INSIDE', 256, 214), dark]); head.rotation.x = -0.12; g.add(at(head, 0, 0.36, -0.17));
    for (let i = 0; i < 8; i++) { const p = pack('pack1', 1.05); p.position.set(-0.26 + i * 0.075, 0.09, 0.02 - i * 0.004); p.rotation.set(-0.45, 0, (i - 3.5) * 0.05); g.add(p); }
    return g;
  }
  function boxCounter() {   // on the floor: the counter display on two sealed Pack 1 boxes
    const g = G(); sealedOne('pack1', 'PACK 1', g, 0, 0); sealedOne('pack1', 'PACK 1', g, 0, 0.37);
    const cd = counterDisplay(); cd.scale.setScalar(0.8); cd.position.set(0, 0.74, 0.01); g.add(cd);
    return { g };
  }
  // E3 · THE CASE: a six-sided case in the facility's look (pale laminate, graphite rims), a glass lid showing the packs inside, a lit band and an emblem in the set's colour; on a low plinth
  function boxCase() {
    const g = G(), col = SET.series2, R = 0.32, hex = (r, h, m) => new T.Mesh(new T.CylinderGeometry(r, r, h, 6), m), y0 = px(20);
    g.add(prism(hexPts(0.4), px(3), mt.graphite, 0.008)); g.add(at(prism(hexPts(0.38), y0 - px(3), white, 0.012), 0, px(3), 0)); g.add(at(prism(hexPts(0.39), px(1.6), brass, 0.004), 0, y0 - px(5), 0));   // the plinth
    const c = G(); c.position.y = y0; g.add(c);
    c.add(at(hex(R, 0.04, mt.graphite), 0, 0.02, 0)); c.add(at(hex(R * 0.97, 0.16, mt.laminate), 0, 0.12, 0));
    const band = hex(R * 0.99, 0.03, S.glow(col, 0.9)); band.userData.noInk = true; c.add(at(band, 0, 0.11, 0));
    const rim = new T.Mesh(new T.TorusGeometry(R * 0.97, 0.018, 6, 6), mt.graphite); rim.rotation.set(PI / 2, 0, PI / 6); c.add(at(rim, 0, 0.215, 0));
    for (let i = 0; i < 7; i++) { const a = i * PI / 3, rr = i ? R * 0.52 : 0, p = pack('series2', 0.85); p.position.set(Math.cos(a) * rr, 0.2, Math.sin(a) * rr); p.rotation.set(-PI / 2, 0, a); c.add(p); }
    const lid = hex(R * 0.95, 0.006, mt.glass); lid.userData.noInk = true; c.add(at(lid, 0, 0.235, 0));
    c.add(at(new T.Mesh(new T.PlaneGeometry(0.22, 0.13), art(col, 'SERIES 2', '', 256, 150)), 0, 0.13, R * 0.86 + 0.002));
    return { g };
  }
  // F · THE CUT-OUT: a cardboard stand-up for a new set: a giant card on an easel foot, a burst badge, the set's colour
  function cutout() {
    const g = G(), cv = document.createElement('canvas'); cv.width = 256; cv.height = 360; const x = cv.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, '#2a1450'); gr.addColorStop(1, '#0d0820'); x.fillStyle = gr; x.fillRect(0, 0, 256, 360);
    x.strokeStyle = SET.series2; x.lineWidth = 12; x.strokeRect(6, 6, 244, 348);
    x.fillStyle = SET.series2; x.beginPath(); x.arc(128, 150, 70, 0, PI * 2); x.fill(); x.fillStyle = '#0d0820'; x.beginPath(); x.arc(128, 150, 44, 0, PI * 2); x.fill();
    x.fillStyle = '#ffffff'; x.font = 'bold 34px DejaVu Sans, sans-serif'; x.textAlign = 'center'; x.fillText('SERIES 2', 128, 270); x.font = 'bold 18px DejaVu Sans, sans-serif'; x.fillText('NOW IN STOCK', 128, 302);
    const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
    const face = new T.Mesh(new T.PlaneGeometry(0.62, 0.87), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
    g.add(at(BX(0.66, 0.91, 0.02, S.std('#c9a77a', 0.9)), 0, 0.6, 0)); g.add(at(face, 0, 0.6, 0.011));
    const foot = BX(0.04, 0.5, 0.3, S.std('#b8925f', 0.9)); foot.rotation.x = 0.3; g.add(at(foot, 0, 0.25, -0.15));
    const burst = new T.Mesh(new T.CircleGeometry(0.13, 12), S.glow('#ffe733', 1)); burst.rotation.z = 0.3; burst.userData.noInk = true; g.add(at(burst, 0.25, 0.98, 0.02));
    return { g };
  }
  // C · THE STOCKER: a boxy robot on two little treads, bent under a tower of booster boxes on its back, a headset with a mic, three camera eyes on stalks looking three ways, two arms full of packs
  function stocker() {
    const g = G(), acc = '#ff6fb0', std = (hex, a, b) => S.std(hex, a == null ? 0.5 : a, b == null ? 0.1 : b);
    const arm = (x, y, z, ry, rz, len, held) => { const a = G(); a.position.set(x, y, z); a.rotation.set(0, ry, rz);
      a.add(new T.Mesh(new T.SphereGeometry(0.035, 12, 8), mt.graphite)); const r = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, len, 8), mt.steel); r.rotation.z = PI / 2; a.add(at(r, len / 2, 0, 0));
      a.add(at(new T.Mesh(new T.SphereGeometry(0.028, 12, 8), mt.graphite), len, 0, 0)); const h = G(); h.position.set(len + 0.05, 0, 0); h.add(held); a.add(h); return a; };
    for (const x of [-0.15, 0.15]) { g.add(at(BX(0.09, 0.1, 0.34, mt.rubber), x, 0.05, 0)); g.add(at(BX(0.095, 0.02, 0.3, S.glow(acc, 0.6)), x, 0.1, 0)); }
    const body = G(); body.position.set(0, 0.12, 0); body.rotation.x = 0.18; g.add(body);
    body.add(at(BX(0.4, 0.42, 0.3, mt.laminate), 0, 0.22, 0));
    body.add(at(BX(0.3, 0.12, 0.005, S.glow(acc, 0.5)), 0, 0.28, 0.153));
    for (let i = 0; i < 4; i++) { const b = BX(0.3 - (i % 2) * 0.03, 0.14, 0.2, std(i % 2 ? SET.box : '#e0702f', 0.5, 0.15)); b.rotation.set(0, 0.12 * (i % 3 - 1), 0.05 * (i % 2 ? 1 : -1)); body.add(at(b, (i % 2 ? 0.03 : -0.02), 0.5 + i * 0.145, -0.2 - i * 0.01)); }
    const head = G(); head.position.set(0, 0.5, 0.05); body.add(head);
    head.add(BX(0.22, 0.12, 0.16, mt.graphite));
    [[-0.08, -0.6, 0.5], [0, 0.1, 0.2], [0.09, 0.7, 0.4]].forEach(([x, ry, rx]) => { const s = G(); s.position.set(x, 0.06, 0.02); s.rotation.set(-rx, ry, 0); head.add(s);
      s.add(at(new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.12, 6), mt.steel), 0, 0.06, 0));
      const cam = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.05, 12), mt.graphite); cam.rotation.x = PI / 2; s.add(at(cam, 0, 0.13, 0.015));
      const lens = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.005, 12), S.glow(acc, 1)); lens.rotation.x = PI / 2; s.add(at(lens, 0, 0.13, 0.042)); });
    head.add(at(new T.Mesh(new T.TorusGeometry(0.12, 0.012, 6, 16, PI), mt.graphite), 0, 0.03, 0));
    const mic = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.12, 6), mt.steel); mic.rotation.x = 0.9; head.add(at(mic, 0.1, -0.05, 0.08)); head.add(at(new T.Mesh(new T.SphereGeometry(0.015, 10, 8), S.glow('#ff5a5a', 1)), 0.1, -0.09, 0.13));
    const armful = (n) => { const a = G(); for (let i = 0; i < n; i++) { const p = pack(i % 2 ? 'series2' : 'pack1', 0.85); p.position.set((i - n / 2) * 0.03, i * 0.02, i * 0.01); p.rotation.z = (i - n / 2) * 0.15; a.add(p); } return a; };
    body.add(arm(-0.22, 0.25, 0.08, 0.6, -0.2, 0.2, armful(4)));
    body.add(arm(0.22, 0.25, 0.08, PI - 0.6, -0.2, 0.2, armful(3)));
    return { g };
  }
  const variants = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => 'display_shelf.' + n + 'x1').concat(['display_gondola.4x1', 'display_gondola.3x1', 'pay_kiosk.2x1', 'feature_display', 'box_sealed', 'box_counter', 'box_case', 'cutout', 'stocker'], [60, 90, 120, 150].map(d => 'display_corner.r' + d));   // (a wall's run is the length nearest it, stretched to fit: furnishing.py fitted_walls)
  PROPS.giftshop = { variants, canvas: [1400, 1100], exposure: 0.95, build(name) {
    const [kind, dims] = name.split('.'), L = dims ? +dims.split('x')[0] : 1;
    if (kind === 'display_shelf') return shelf(L);
    if (kind === 'display_gondola') return gondola(L);
    if (kind === 'pay_kiosk') return kiosk();
    if (kind === 'feature_display') return feature();
    if (kind === 'display_corner') return corner(+String(dims).slice(1));
    if (kind === 'box_sealed') return boxSealed();
    if (kind === 'box_counter') return boxCounter();
    if (kind === 'box_case') return boxCase();
    if (kind === 'cutout') return cutout();
    if (kind === 'stocker') return stocker();
    throw new Error('no such giftshop variant ' + name);
  } };
})();
