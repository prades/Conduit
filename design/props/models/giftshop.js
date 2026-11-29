// THE GIFT SHOP (docs/FACILITY.md, "The hexagon ground floor"; the owner, 2026-11-29: "I'm liking the aesthetic of the whole building and its elegance. I think I might want to change this into a gift
// shop. Turn those racks into display shelves and rearrange them and add like a payment kiosk and some sort of display but keep the shelves blank"): the Warehouse of the hexagon ground floor as a
// shop, in the building's own look (_style.js: white laminate, an off-white cap, a brass trim like the pools' gold kerbs, soft cyan light). Every piece's front is +z; it is long along x. The camera
// looks from +x,+z. Every size and look is the agent's, provisional (drafts for the owner).
//   display_shelf.4x1 / .3x1     a wall display: a white case, four blank shelves with brass lips and a cyan light under each, brass-capped ends and a lit crown
//   display_gondola.4x1 / .3x1   a free-standing display island, lower, blank shelves on both faces, brass end caps
//   pay_kiosk.2x1                the payment kiosk: a white counter with a wood top and a brass band, a card terminal (its screen PAY), a card reader, a receipt printer, a PAY HERE sign on a post
//   feature_display              the centrepiece: a six-sided plinth with a brass band, a glass case on it and a glowing crystal floating over a lit pedestal inside
//   display_shelf.1x1 ... .10x1  (since 2026-11-29, "fitted against the walls") a run of any length: the nearest, stretched to its wall's length; display_corner.r60/r90/r120/r150 a corner unit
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
    for (const y of [px(24), px(42), px(60)]) {
      g.add(at(cbox(L - 0.1, px(1.4), D * 0.86, 0.006, white), 0, y, 0));                                           // a shelf, blank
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
    for (const y of [px(24), px(42), px(60)]) {
      g.add(at(prism(shrink(0.97), px(1.4), white, 0.004), 0, y, 0));                                                 // a shelf, blank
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
    for (const side of [-1, 1]) for (const y of [px(22), px(38)]) {
      g.add(at(cbox(L - 0.16, px(1.3), d * 0.42, 0.006, white), 0, y, side * d * 0.23));                              // a shelf, blank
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
    const term = G(); term.position.set(-0.35, T0, 0.06); g.add(term);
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
  const variants = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => 'display_shelf.' + n + 'x1').concat(['display_gondola.4x1', 'display_gondola.3x1', 'pay_kiosk.2x1', 'feature_display'], [60, 90, 120, 150].map(d => 'display_corner.r' + d));   // (a wall's run is the length nearest it, stretched to fit: furnishing.py fitted_walls)
  PROPS.giftshop = { variants, canvas: [1400, 1100], exposure: 0.95, build(name) {
    const [kind, dims] = name.split('.'), L = dims ? +dims.split('x')[0] : 1;
    if (kind === 'display_shelf') return shelf(L);
    if (kind === 'display_gondola') return gondola(L);
    if (kind === 'pay_kiosk') return kiosk();
    if (kind === 'feature_display') return feature();
    if (kind === 'display_corner') return corner(+String(dims).slice(1));
    throw new Error('no such giftshop variant ' + name);
  } };
})();
