// THE HEXAGON GROUND FLOOR'S NEW EQUIPMENT, DRAFT 1 (docs/FACILITY.md, "The hexagon ground floor"; the owner, 2026-11-28: "furnish it with all sorts of new equipment that will fill in these spots
// perfectly"; the layout approved: design/maps/hex-ground-floor/furnishing-draft-1.png, "Good to go"). Each piece stands on hexes of the floor's grid (js/cardbattle.js THE HEXES: a tile across its
// flats, its flat faces at +x and -x, its points along z), in the six-sided language of the cargo (hexcargo.js) and the facility's materials (_style.js). The camera looks from +x,+z.
// Drafts for the owner: nothing here is in the game. Every size and look is the agent's, provisional.
//   hexrack        a server rack (one hex): the Server Room's diagonal rows
//   hexpallet      a pallet rack (one hex): the Warehouse's shelving
//   hexsofa        a sofa (two hexes along x)            hextable   a low coffee table (one hex)      hexcoffee  a coffee machine on its counter (one hex)
//   hexbench       a hallway bench (two hexes along x)   hexrail    a railing post and rails (one hex side), round a stairwell
//   hexstairs      a flight of stairs up (two hexes wide, rising along -z); hexstairs.barred with its gate shut (the floor above is not built)
//   hexhatch       the stair door down to the electrical domain: a hooded hatch (one hex)
//   corner pieces, made to fill a corner of the floor: .c60 an equilateral wedge for a 60 degree corner, .c120 a half-hex for a 120 degree one
//     hexcool        a cooling unit (the Server Room)    hexshelf  corner shelving (the Warehouse)   hexplanter  a planter    hexrelay  a relay cabinet    hexflood  a floodlight
(function () {
  const S = STY, mt = S.mat;
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const C30 = Math.cos(PI / 6), R = 0.5;   // R: a piece's hex, a little inside the floor's (whose circumradius is 1/sqrt(3))
  // ── the hex kit (as hexcargo.js's) ──
  function prism(pts, h, m, b) {   // a bevelled prism on an outline in the floor's plane ([x, z] points), its foot at 0
    b = b == null ? 0.012 : b; const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], -p[1]) : s.moveTo(p[0], -p[1])); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.002, h - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 1, steps: 1 });
    g.rotateX(-PI / 2); g.translate(0, b, 0); return new T.Mesh(g, m);
  }
  const hexPts = (r, x0, z0) => { const o = []; for (let i = 0; i < 6; i++) { const a = i * PI / 3; o.push([(x0 || 0) + Math.sin(a) * r, (z0 || 0) + Math.cos(a) * r]); } return o; };
  const hexB = (r, h, m, b) => prism(hexPts(r), h, m, b);
  function face(parent, k, r, y) { const th = PI / 6 + k * PI / 3, f = G(); f.position.set(Math.sin(th) * r * C30, y || 0, Math.cos(th) * r * C30); f.rotation.y = th; parent.add(f); return f; }
  const decal = (w, h, draw) => {
    const cw = Math.round(w * 256), ch = Math.round(h * 256), c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); g.clearRect(0, 0, cw, ch); draw(g, cw, ch);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7, metalness: 0.05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  };
  const text = (g, s, x, y, size, col) => { g.fillStyle = col; g.font = 'bold ' + size + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  // the floor's 60 degree wedge and 120 degree half-hex, their corner at the origin pointing to -x+z... laid so the corner sits in the floor's corner: built here with the corner at (0,0) opening towards +x
  const wedge60 = (L) => [[0, 0], [L * Math.cos(PI / 6), -L / 2], [L * Math.cos(PI / 6), L / 2]];

  const white = mt.laminate, whiteDk = mt.laminateDk, cap = mt.cap, steel = mt.steel, steelDk = mt.steelDk, graph = mt.graphite, rub = mt.rubber;
  const teal = mt.teal, tealDk = mt.tealDk, cyan = mt.cyan, cyanDim = mt.cyanDim, amber = mt.amberGlow, green = mt.greenGlow || S.glow('#5dff8a'), red = mt.redGlow;

  // ═════════ THE SERVER RACK: a tall six-sided cabinet, its front (face 0) a smoked-glass door over blinking drive bays, its side (face 1) vents, cable trunking on top ═════════
  function rack() {
    const g = G(), H = px(78), base = px(4);
    g.add(at(hexB(R + 0.02, base, rub, 0.006), 0, 0, 0));
    g.add(at(hexB(R, H - base - px(5), graph, 0.014), 0, base, 0));
    g.add(at(hexB(R + 0.015, px(5), steelDk, 0.012), 0, H - px(5), 0));
    for (let i = 0; i < 6; i++) { const th = i * PI / 3, p = cbox(0.05, H - px(6), 0.05, 0.01, steelDk); p.rotation.y = th; g.add(at(p, Math.sin(th) * (R - 0.01), base + (H - px(6)) / 2, Math.cos(th) * (R - 0.01))); }
    const f0 = face(g, 0, R), fw = R * 0.92, bh = H - base - px(10);
    f0.add(at(cbox(fw, bh, 0.02, 0.006, steel), 0, base + px(3) + bh / 2, 0.005));   // the door's frame
    const gl = new T.Mesh(new T.PlaneGeometry(fw * 0.86, bh * 0.92), mt.glassTint); f0.add(at(gl, 0, base + px(3) + bh / 2, 0.03));
    for (let r = 0; r < 9; r++) { const y = base + px(6) + r * bh / 9.6;   // the drive bays behind the glass, each with its lights
      f0.add(at(cbox(fw * 0.78, bh / 11, 0.012, 0.002, S.std('#141922', 0.6, 0.5)), 0, y + bh / 22, 0.018));
      for (let k = 0; k < 4; k++) f0.add(at(cbox(0.018, 0.012, 0.006, 0.001, (r * 3 + k) % 5 === 0 ? amber : (r + k) % 3 ? cyan : green), -fw * 0.3 + k * 0.04, y + bh / 22, 0.026)); }
    f0.add(at(cbox(0.022, px(14), 0.03, 0.006, steel), fw * 0.4, base + bh * 0.55, 0.04));   // the handle
    for (const k of [1, 5]) { const f = face(g, k, R); for (let r = 0; r < 12; r++) f.add(at(cbox(R * 0.7, px(1.4), 0.012, 0.002, rub), 0, base + px(8) + r * bh / 13, 0.006)); }   // the vents
    g.add(at(cbox(0.5, px(4), 0.16, 0.01, S.std('#2a2f38', 0.5, 0.5)), 0, H + px(2), 0));   // the cable trunking along the row's top
    g.add(at(cbox(0.06, px(3), 0.06, 0.006, cyan), R * 0.5, H + px(5), 0.0));                // a status lamp
    return { g };
  }
  // ═════════ THE PALLET RACK: a six-sided steel shelving unit, orange uprights, three decks of boxes and wrapped loads ═════════
  function pallet() {
    const g = G(), H = px(80), orange = S.std('#e2672a', 0.4, 0.45), deck = S.std('#7c8794', 0.7, 0.4);
    for (let i = 0; i < 6; i++) { const th = i * PI / 3; g.add(at(cbox(0.05, H, 0.05, 0.008, orange), Math.sin(th) * R, H / 2, Math.cos(th) * R)); }
    const loads = [S.std('#b98b55', 0.05, 0.8), S.std('#c9d6dc', 0.1, 0.35), S.std('#8a9b6c', 0.1, 0.75)];
    [px(4), px(30), px(56)].forEach((y, i) => {
      g.add(at(hexB(R + 0.01, px(2.4), deck, 0.006), 0, y, 0));
      g.add(at(cbox(0.36, px(18), 0.3, 0.02, loads[i % 3]), -0.05, y + px(2.4), 0.04));
      g.add(at(cbox(0.18, px(12), 0.2, 0.015, loads[(i + 1) % 3]), 0.2, y + px(2.4), -0.12));
      if (i === 1) { const w = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, px(16), 12), S.std('#dfe9ef', 0, 0.2, { transparent: true, opacity: 0.7 })); g.add(at(w, 0.22, y + px(10.4), 0.16)); }
    });
    for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6, b = cbox(R * 1.0, px(2), 0.04, 0.004, orange); b.rotation.y = a; g.add(at(b, Math.sin(a) * R * C30, H, Math.cos(a) * R * C30)); }   // the top frame, open
    const f0 = face(g, 0, R); f0.add(at(decal(0.32, 0.12, (c, w, h) => { c.fillStyle = '#ffd34d'; c.fillRect(0, 0, w, h); text(c, 'BAY 4-C', w / 2, h / 2, h * 0.6, '#1a1a1a'); }), 0, px(31.5), 0.03));
    return { g };
  }
  // ═════════ THE LOUNGE: a two-hex sofa, a low hex table, a coffee machine on a six-sided counter ═════════
  function sofa() {
    const g = G(), fab = S.std('#3b6fd6', 0, 0.85), fabDk = S.std('#2a52a3', 0, 0.88), seatH = px(14);
    const two = [[-0.5, 0], [0.5, 0]], outline = [[-1.0, -0.28], [1.0, -0.28], [1.0, 0.36], [-1.0, 0.36]];
    g.add(at(prism(outline, px(5), graph, 0.01), 0, 0, 0));
    g.add(at(prism(outline.map(p => [p[0] * 0.98, p[1]]), seatH - px(5), fab, 0.03), 0, px(5), 0));
    for (const [x] of two) g.add(at(cbox(0.92, px(5), 0.56, 0.05, fabDk), x, seatH + px(2), 0.05));   // the cushions
    g.add(at(cbox(2.0, px(18), 0.16, 0.05, fab), 0, seatH + px(9), -0.22));                        // the back
    for (const x of [-0.95, 0.95]) g.add(at(cbox(0.14, px(12), 0.62, 0.05, fab), x, seatH + px(5), 0.04));   // the arms
    for (const x of [-0.5, 0.5]) g.add(at(cbox(0.4, px(10), 0.08, 0.04, fabDk), x, seatH + px(9), -0.12));   // the back cushions
    return { g };
  }
  // THE LOUNGE'S COUCH WITH ITS PAINTING (the owner, 2026-11-29: "just couches along the wall facing outward, and then put some paintings up"): the sofa, and on the wall behind it a
  // framed painting in a gold frame, one of three (s0 a teal horizon, s1 a violet crystal, s2 an amber sun): the look is the agent's, provisional
  const ART = [['#0f2f3a', '#2ec7b0', '#dff8ff'], ['#1a1236', '#9a5cff', '#e9dcff'], ['#33200c', '#f2b13a', '#fff3d6']];
  function sofaart(i) {
    const B = sofa(), g = B.g, c = ART[i % 3], gold2 = S.std('#d9b45a', 0.85, 0.3);
    g.add(at(cbox(1.5, 0.74, 0.05, 0.012, gold2), 0, 1.22, -0.33));
    const cv = decal(1.36, 0.6, (x, w, h) => { x.fillStyle = c[0]; x.fillRect(0, 0, w, h); x.fillStyle = c[1];
      if (i % 3 === 0) { x.fillRect(0, h * 0.55, w, h * 0.45); x.fillStyle = c[2]; x.fillRect(0, h * 0.53, w, h * 0.03); x.beginPath(); x.arc(w * 0.7, h * 0.3, h * 0.12, 0, 7); x.fill(); }
      else if (i % 3 === 1) { x.beginPath(); x.moveTo(w * 0.5, h * 0.1); x.lineTo(w * 0.62, h * 0.5); x.lineTo(w * 0.5, h * 0.9); x.lineTo(w * 0.38, h * 0.5); x.fill(); x.fillStyle = c[2]; x.beginPath(); x.moveTo(w * 0.5, h * 0.1); x.lineTo(w * 0.56, h * 0.5); x.lineTo(w * 0.5, h * 0.9); x.fill(); }
      else { x.beginPath(); x.arc(w * 0.5, h * 0.62, h * 0.34, 0, 7); x.fill(); x.fillStyle = c[0]; x.fillRect(0, h * 0.62, w, h); x.fillStyle = c[2]; for (let k = 0; k < 4; k++) x.fillRect(w * 0.2, h * (0.68 + k * 0.07), w * 0.6, h * 0.02); } });
    g.add(at(cv, 0, 1.22, -0.3));
    return { g };
  }
  function table() {
    const g = G(); g.add(at(hexB(R * 0.32, px(9), steelDk, 0.01), 0, 0, 0)); g.add(at(hexB(R * 0.9, px(2.5), mt.wood, 0.01), 0, px(9), 0)); g.add(at(hexB(R * 0.86, px(0.6), cap, 0.002), 0, px(11.5), 0));
    g.add(at(cbox(0.14, px(1.2), 0.1, 0.01, S.std('#d83a3a', 0.1, 0.6)), 0.12, px(12.3), 0.05)); g.add(at(new T.Mesh(new T.CylinderGeometry(0.035, 0.03, px(6), 12), cap), -0.15, px(15), -0.05));   // a magazine, a mug
    return { g };
  }
  function coffee() {
    const g = G(), H = px(32);
    g.add(at(hexB(R, H, white, 0.016), 0, 0, 0)); g.add(at(hexB(R + 0.02, px(2.4), mt.wood, 0.01), 0, H, 0));
    const m = G(); m.position.set(-0.04, H + px(2.4), -0.06); g.add(m);   // the machine
    m.add(at(cbox(0.32, px(26), 0.3, 0.03, graph), 0, px(13), 0)); m.add(at(cbox(0.3, px(5), 0.1, 0.02, steel), 0, px(16), 0.16));
    m.add(at(cbox(0.12, px(6), 0.02, 0.005, mt.screenOff), 0, px(22), 0.155)); m.add(at(cbox(0.1, px(4), 0.015, 0.003, cyanDim), 0, px(22), 0.165));
    m.add(at(new T.Mesh(new T.CylinderGeometry(0.04, 0.035, px(6), 12), cap), 0, px(3), 0.12));
    g.add(at(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, px(5), 10), S.std('#d83a3a', 0.1, 0.6)), 0.22, H + px(5), 0.1));   // a mug
    const f0 = face(g, 0, R); f0.add(at(cbox(R * 0.8, px(1.4), 0.012, 0.003, cyanDim), 0, H - px(4), 0.01));
    return { g };
  }
  // ═════════ THE HALLWAY: a two-hex bench; a railing segment (one hex side) for the stairwells ═════════
  function bench() {
    const g = G(), out = [[-1.0, -0.2], [1.0, -0.2], [1.0, 0.2], [-1.0, 0.2]];
    for (const x of [-0.7, 0, 0.7]) { g.add(at(cbox(0.08, px(11), 0.3, 0.01, steelDk), x, px(5.5), 0)); g.add(at(cbox(0.14, px(1.5), 0.36, 0.004, rub), x, px(0.75), 0)); }
    g.add(at(prism(out, px(3), mt.wood, 0.012), 0, px(11), 0));
    for (let i = -4; i <= 4; i++) g.add(at(cbox(0.012, px(0.6), 0.38, 0.002, mt.woodDk), i * 0.22, px(14.1), 0));
    return { g };
  }
  function rail() {
    const g = G(), H = px(26);
    for (const x of [-0.5, 0.5]) { g.add(at(hexB(0.04, H, steelDk, 0.006), x, 0, 0)); g.add(at(hexB(0.05, px(1.4), steel, 0.004), x, H, 0)); }
    for (const y of [H, H * 0.55]) { const b = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1.0, 8), steel); b.rotation.z = PI / 2; g.add(at(b, 0, y, 0)); }
    g.add(at(cbox(1.0, px(3), 0.02, 0.004, S.hazard(4, 1)), 0, px(4), 0));
    return { g };
  }
  // ═════════ THE STAIRS UP: a flight two hexes wide, eight steps rising along -z, rails both sides; .barred its gate shut with a sign ═════════
  function stairs(barred) {
    const g = G(), n = 8, run = 1.6 / n, rise = px(8), W = 1.6, tread = S.std('#c9d4da', 0.4, 0.5), riser = S.std('#56606c', 0.6, 0.45);
    for (let i = 0; i < n; i++) { g.add(at(cbox(W, rise * (i + 1), run, 0.006, i % 2 ? tread : S.std('#bccad1', 0.4, 0.5)), 0, rise * (i + 1) / 2, 0.8 - run * (i + 0.5)));
      g.add(at(cbox(W, px(1), 0.02, 0.002, S.hazard(6, 1)), 0, rise * (i + 1) + px(0.4), 0.8 - run * i - 0.01)); }
    g.add(at(cbox(W, px(2), 0.01, 0.002, riser), 0, px(1), 0.8));
    for (const x of [-W / 2 - 0.04, W / 2 + 0.04]) {
      g.add(at(cbox(0.06, rise * n + px(6), 1.6, 0.01, steelDk), x, (rise * n + px(6)) / 2, 0));
      const hr = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, Math.hypot(1.6, rise * n), 8), steel); hr.rotation.x = PI / 2 - Math.atan2(rise * n, 1.6); g.add(at(hr, x, rise * n / 2 + px(22), 0));
    }
    if (barred) {   // the gate at the foot, shut, and its sign
      const gate = G(); gate.position.set(0, 0, 0.86); g.add(gate);
      for (const x of [-0.78, 0.78]) gate.add(at(cbox(0.06, px(40), 0.06, 0.01, steelDk), x, px(20), 0));
      for (let i = 0; i < 9; i++) gate.add(at(cbox(0.018, px(36), 0.018, 0.004, steel), -0.64 + i * 0.16, px(20), 0));
      for (const y of [px(6), px(36)]) gate.add(at(cbox(1.56, px(2), 0.03, 0.004, steel), 0, y, 0));
      gate.add(at(decal(0.7, 0.22, (c, w, h) => { c.fillStyle = '#ffd34d'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; c.fillRect(6, 6, w - 12, h - 12); text(c, 'FLOOR 1 · CLOSED', w / 2, h / 2, h * 0.38, '#ffd34d'); }), 0, px(24), 0.03));
    }
    return { g };
  }
  // ═════════ THE STAIR DOOR DOWN to the electrical domain: a six-sided hood over a hatch, a lamp and a stencil ═════════
  function hatch() {
    const g = G(), H = px(44);
    g.add(at(hexB(R, px(3), steelDk, 0.008), 0, 0, 0));
    const hood = new T.Mesh(new T.CylinderGeometry(R * 0.82, R, H, 6, 1, true), S.std('#5a6470', 0.7, 0.4, { side: T.DoubleSide })); g.add(at(hood, 0, px(3) + H / 2, 0));
    g.add(at(hexB(R * 0.84, px(3), steelDk, 0.008), 0, H, 0));
    const f0 = face(g, 0, R * 0.92); f0.add(at(cbox(R * 0.7, H * 0.78, 0.02, 0.008, S.std('#2a3038', 0.7, 0.45)), 0, px(3) + H * 0.4, 0.0));   // the door
    f0.add(at(cbox(R * 0.66, px(3), 0.022, 0.003, S.hazard(3, 1)), 0, px(3) + H * 0.82, 0.005));
    f0.add(at(decal(0.22, 0.12, (c, w, h) => { text(c, 'DOWN B-1', w / 2, h / 2, h * 0.5, '#ffd34d'); }), 0, px(3) + H * 0.5, 0.02));
    g.add(at(new T.Mesh(new T.CylinderGeometry(0.05, 0.05, px(5), 6), amber), 0.2, H + px(5.5), 0.05));
    return { g };
  }

  // ═════════ THE CORNER PIECES: each on a wedge (60) or a half-hex (120) footprint, its corner in the floor's corner ═════════
  const FOOT = { c60: wedge60(0.9), c120: [[0, 0], [0.45, -0.78], [0.9, 0], [0.45, 0.78]] };   // (c120: a diamond, its 120 degree corner in the floor's corner, its sides along the two walls)
  const shrink = (pts, k) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length; return pts.map(p => [cx + (p[0] - cx) * k, cz + (p[1] - cz) * k]); };
  const centre = pts => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
  function cool(foot) {   // a cooling unit: a white cabinet, a grille of louvres, a fan behind a hex guard on top
    const g = G(), H = px(56), F = FOOT[foot], c = centre(F);
    g.add(at(prism(F, px(3), rub, 0.004), 0, 0, 0)); g.add(at(prism(shrink(F, 0.96), H - px(3), white, 0.02), 0, px(3), 0)); g.add(at(prism(shrink(F, 0.98), px(3), cap, 0.01), 0, H, 0));
    const fan = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, px(2), 6), graph); g.add(at(fan, c[0], H + px(3), c[1]));
    for (let i = 0; i < 3; i++) { const b = cbox(0.36, px(0.8), 0.04, 0.002, steel); b.rotation.y = i * PI / 3; g.add(at(b, c[0], H + px(4.4), c[1])); }
    // the louvres on its faces into the room (the edges that do not touch the corner), each grille turned along its face
    for (let i = 0; i < F.length; i++) { const pa = F[i], pb = F[(i + 1) % F.length]; if (Math.hypot(pa[0], pa[1]) < 1e-6 || Math.hypot(pb[0], pb[1]) < 1e-6) continue;
      const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]), ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]); let nx = (pb[1] - pa[1]) / len, nz = -(pb[0] - pa[0]) / len; const mx = (pa[0] + pb[0]) / 2, mz = (pa[1] + pb[1]) / 2;
      if ((mx + nx * 0.05 - c[0]) * nx + (mz + nz * 0.05 - c[1]) * nz < 0) { nx = -nx; nz = -nz; }
      for (let k = 0; k < 9; k++) { const l = cbox(len * 0.78, px(1.6), 0.04, 0.002, steelDk); l.rotation.y = -ang; l.rotation.x = 0.35; g.add(at(l, mx + nx * 0.02, px(10) + k * px(4.2), mz + nz * 0.02)); }
      const lamp = cbox(0.12, px(3), 0.02, 0.002, cyanDim); lamp.rotation.y = -ang; g.add(at(lamp, mx + nx * 0.025, H - px(6), mz + nz * 0.025)); }
    return { g };
  }
  function shelf(foot) {   // corner shelving: three wedge decks on corner posts, boxes and parts bins on them
    const g = G(), H = px(70), F = FOOT[foot], deck = S.std('#7c8794', 0.7, 0.4), orange = S.std('#e2672a', 0.4, 0.45), c = centre(F);
    for (const p of shrink(F, 0.92)) g.add(at(cbox(0.045, H, 0.045, 0.008, orange), p[0], H / 2, p[1]));
    [px(4), px(26), px(48), px(68)].forEach((y, i) => { g.add(at(prism(shrink(F, 0.98), px(2), deck, 0.004), 0, y, 0));
      if (i < 3) { g.add(at(cbox(0.2, px(12), 0.16, 0.015, [S.std('#b98b55', 0.05, 0.8), S.std('#3a7bff', 0.2, 0.5), S.std('#ffd34d', 0.2, 0.5)][i]), c[0] + 0.05, y + px(8), c[1] - 0.04));
        g.add(at(cbox(0.12, px(8), 0.12, 0.01, S.std('#c9d6dc', 0.1, 0.4)), c[0] - 0.12, y + px(6), c[1] + 0.08)); } });
    return { g };
  }
  function planter(foot) {   // a planter: a white wedge box of soil and a spray of leaves
    const g = G(), F = FOOT[foot], c = centre(F), H = px(18), leaf = S.std('#3f9a52', 0, 0.7), leafDk = S.std('#2b6e3a', 0, 0.75);
    g.add(at(prism(F, H, white, 0.02), 0, 0, 0)); g.add(at(prism(shrink(F, 0.88), px(1), S.std('#3a2a1c', 0, 0.95), 0.004), 0, H - px(1.5), 0));
    for (let i = 0; i < 14; i++) { const a = i * 2.39, r = 0.06 + (i % 5) * 0.04, l = new T.Mesh(new T.ConeGeometry(0.05, 0.36 + (i % 3) * 0.12, 4), i % 2 ? leaf : leafDk);
      l.position.set(c[0] + Math.cos(a) * r, H + 0.16 + (i % 3) * 0.05, c[1] + Math.sin(a) * r); l.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); g.add(l); }
    return { g };
  }
  function relay(foot) {   // a relay cabinet: a graphite wedge cabinet, a cyan core window, cable conduits up the wall
    const g = G(), F = FOOT[foot], c = centre(F), H = px(64);
    g.add(at(prism(F, H, graph, 0.02), 0, 0, 0)); g.add(at(prism(shrink(F, 1.04), px(3), steelDk, 0.01), 0, H, 0));
    g.add(at(cbox(0.03, px(30), 0.12, 0.004, cyan), c[0] + 0.24, px(30), c[1]));
    for (const dz of [-0.12, 0.12]) g.add(at(new T.Mesh(new T.CylinderGeometry(0.025, 0.025, px(40), 8), steelDk), 0.06, H + px(20), dz));
    return { g };
  }
  function flood(foot) {   // a floodlight: a wedge base, a mast, a lamp head angled into the room
    const g = G(), F = FOOT[foot], c = centre(F);
    g.add(at(prism(shrink(F, 0.8), px(8), S.std('#ffd34d', 0.3, 0.5), 0.012), 0, 0, 0));
    g.add(at(new T.Mesh(new T.CylinderGeometry(0.035, 0.045, px(70), 8), steelDk), c[0], px(43), c[1]));
    const head = G(); head.position.set(c[0], px(80), c[1]); head.rotation.z = -0.5; g.add(head);
    head.add(at(cbox(0.34, px(10), 0.24, 0.02, graph), 0.06, 0, 0)); head.add(at(cbox(0.02, px(7), 0.2, 0.003, S.glow('#fff6d8', 1.2)), 0.23, 0, 0));
    return { g };
  }

  // ═════════ THE FANCY FLOOR (the owner, 2026-11-28: "I want this place to look like really fancy"): the staircase's hexagon steps, the top-floor door, the pools' wall fountains ═════════
  const stone = S.std('#e9eef2', 0.15, 0.45), stoneDk = S.std('#aab6c0', 0.3, 0.55), gold = S.std('#d9b45a', 0.85, 0.3);
  // THE STAIRCASE, ONE PIECE (the owner, 2026-11-28: "normal looking stairs but run along the wall"; "Make them wider"; of separate flights and landings: "They're overlapping a little bit
  // ... make it look clean, Mr. Architect"): built from its measures (_hexstairdata.js HEX_STAIR, made with the floor's furnishing: three strips flat against area 5's walls, the kite
  // landings they meet on, one slope all the way, the top landing): solid pale stone, a gold nosing on every tread, a gold rail on glass along the open side, and on the top landing
  // the top-floor door against the wall, shut (the floor above is not built). The look is the agent's, provisional.
  function grandstair() {
    const g = G(), D = HEX_STAIR, W = D.w, stoneB = S.std('#dfe6eb', 0.15, 0.45), glass = new T.MeshStandardMaterial({ color: new T.Color('#cfe6ff').convertSRGBToLinear(), transparent: true, opacity: 0.28, roughness: 0.05, side: T.DoubleSide, depthWrite: false });
    const rod = (p, q, r, m) => { const a = new T.Vector3(p[0], p[1], p[2]), b = new T.Vector3(q[0], q[1], q[2]), d = b.clone().sub(a), c = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 8), m); c.position.copy(a.clone().add(b).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); g.add(c); };
    const pane = (p, q, y0, y1) => { const geo = new T.BufferGeometry(), v = [p[0], y0, p[1], q[0], y1, q[1], q[0], y1 + 0.62, q[1], p[0], y0, p[1], q[0], y1 + 0.62, q[1], p[0], y0 + 0.62, p[1]]; geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); g.add(new T.Mesh(geo, glass)); };
    const rail = (p, q, y0, y1) => { pane(p, q, y0, y1); rod([p[0], y0 + 0.66, p[1]], [q[0], y1 + 0.66, q[1]], 0.035, gold); rod([p[0], y0, p[1]], [p[0], y0 + 0.66, p[1]], 0.03, gold); rod([q[0], y1, q[1]], [q[0], y1 + 0.66, q[1]], 0.03, gold); };
    for (const f of D.flights) {
      const dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], L = Math.hypot(dx, dz), u = [dx / L, dz / L], N = Math.max(4, Math.round(L / 0.42)), run = L / N, rise = (f.h1 - f.h0) / N;
      const at2 = (t, w) => [f.a[0] + u[0] * t + f.n[0] * w, f.a[1] + u[1] * t + f.n[1] * w];
      for (let k = 0; k < N; k++) { const h = f.h0 + rise * (k + 1), t0 = run * k, t1 = run * (k + 1);
        g.add(prism([at2(t0, 0), at2(t1, 0), at2(t1, W), at2(t0, W)], h, k % 2 ? stone : stoneB, 0));
        g.add(prism([at2(t0, 0.02), at2(t0 + 0.06, 0.02), at2(t0 + 0.06, W - 0.02), at2(t0, W - 0.02)], h + 0.012, gold, 0)); }
      rail(at2(0, W - 0.06), at2(L, W - 0.06), f.h0 + rise, f.h1);
    }
    for (const l of D.lands) { g.add(prism(l.poly, l.h, stone, 0)); const P = l.poly;
      if (l.top) { rail(P[2], P[3], l.h, l.h); rail(P[1], P[2], l.h, l.h); } }
    // the top-floor door: against the wall on the top landing, facing into the room
    { const top = D.lands[D.lands.length - 1], d = G(); d.position.set(D.door.at[0], top.h, D.door.at[1]); d.rotation.y = Math.atan2(D.door.n[0], D.door.n[1]); g.add(d);
      for (const x of [-0.62, 0.62]) d.add(at(cbox(0.12, 1.7, 0.16, 0.02, gold), x, 0.85, 0)); d.add(at(cbox(1.36, 0.14, 0.16, 0.02, gold), 0, 1.7, 0));
      for (const x of [-0.29, 0.29]) { d.add(at(cbox(0.54, 1.6, 0.07, 0.012, S.std('#243042', 0.6, 0.35)), x, 0.8, 0)); d.add(at(cbox(0.36, 1.0, 0.012, 0.004, mt.glassTint), x, 0.95, 0.04)); d.add(at(cbox(0.03, 0.24, 0.03, 0.006, gold), x * 0.14, 0.8, 0.055)); }
      d.add(at(cbox(0.36, 0.08, 0.02, 0.004, red), 0, 1.84, 0.08)); }
    return { g };
  }
  // THE RAISED BED (the blocked wedge between the stairs hallway and the Main Hallway, an island in the floor since the wall beside the Observation Deck's foyer went: the owner, 2026-11-29,
  // "Remove that column in the middle of it"): its outline from HEX_WEDGE (_hexstairdata.js), a low stone bed with a gold rim, soil and a planting of leaves. Low, so it hides nobody.
  function wedgebed() {
    const g = G(), P = HEX_WEDGE, leaf = S.std('#3f9a52', 0, 0.7), leafDk = S.std('#2b6e3a', 0, 0.75), cx = P.reduce((a, q) => a + q[0], 0) / P.length, cz = P.reduce((a, q) => a + q[1], 0) / P.length, inset = k => P.map(q => [cx + (q[0] - cx) * k, cz + (q[1] - cz) * k]);
    const inside = (x, z, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Q[i][1] > z) !== (Q[j][1] > z) && x < (Q[j][0] - Q[i][0]) * (z - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) c = !c; return c; };
    // (no planting: the owner, 2026-11-29, of the cone leaves first put on it: "those are the worst looking plants I've ever seen in my life". A plain plinth: pale stone, a gold rim,
    //  a dark polished top with one thin line of light round it)
    g.add(prism(P, 0.42, stone, 0)); g.add(prism(P, 0.46, gold, 0)); g.add(prism(inset(0.95), 0.47, stone, 0)); g.add(prism(inset(0.9), 0.475, S.glow('#7fe6ff', 0.6), 0)); g.add(prism(inset(0.88), 0.48, S.std('#1c2530', 0.6, 0.25), 0));
    return { g };
  }
  // THE DECK STAIRS' WALL (HEX_STAIRWALL, _hexstairdata.js): a stone wall along the pool side of the triangle of stairs up to the Observation Deck, its top rising with the treads from
  // a rail's height at the triangle's point to that much over the door, a gold rail on it: the stairs are cut off from the pool
  function stairwall() {
    const g = G(), D = HEX_STAIRWALL, P = D.poly, geo = new T.BufferGeometry(), v = [], top = [D.h0 + 0.9, D.h1 + 0.9, D.h1 + 0.9, D.h0 + 0.9];
    const quad = (a, b, c, d) => v.push(...a, ...b, ...c, ...a, ...c, ...d), lo = i => [P[i][0], 0, P[i][1]], hi = i => [P[i][0], top[i], P[i][1]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(lo(i), lo(j), hi(j), hi(i)); quad(lo(j), lo(i), hi(i), hi(j)); } quad(hi(0), hi(1), hi(2), hi(3)); quad(hi(3), hi(2), hi(1), hi(0));
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); g.add(new T.Mesh(geo, stone));
    const a = new T.Vector3((P[0][0] + P[3][0]) / 2, top[0] + 0.03, (P[0][1] + P[3][1]) / 2), b = new T.Vector3((P[1][0] + P[2][0]) / 2, top[1] + 0.03, (P[1][1] + P[2][1]) / 2), d = b.clone().sub(a), r = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, d.length(), 8), gold);
    r.position.copy(a.clone().add(b).multiplyScalar(0.5)); r.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); g.add(r);
    return { g };
  }
  // A WALL FOUNTAIN ("a pool there with a fountain feature on the back wall"): a tall stone back, a gold spout, a sheet of water falling into a hexagon basin standing in the pool
  function fountain() {
    const g = G(), water = S.glow('#7fe6ff', 0.75), R2 = 0.5;
    g.add(at(hexB(R2, 0.3, stone, 0.02), 0, 0, 0)); g.add(at(hexB(R2 * 0.84, 0.02, water, 0.002), 0, 0.3, 0));
    g.add(at(cbox(0.7, 1.7, 0.16, 0.03, stone), 0, 0.85, -0.36)); g.add(at(cbox(0.78, 0.1, 0.2, 0.02, gold), 0, 1.72, -0.36));
    g.add(at(cbox(0.22, 0.1, 0.2, 0.02, gold), 0, 1.25, -0.24));
    const sheet = new T.Mesh(new T.PlaneGeometry(0.18, 0.95), new T.MeshBasicMaterial({ color: new T.Color('#9ff0ff').convertSRGBToLinear(), transparent: true, opacity: 0.7, toneMapped: false, side: T.DoubleSide })); g.add(at(sheet, 0, 0.78, -0.15));
    g.add(at(hexB(0.1, 0.5, gold, 0.01), 0, 0.3, 0.12));
    return { g };
  }
  // ═════════ THE CASCADE WALL (the owner, 2026-11-29: "Need to make the wall behind the pools to have a cascading water feature that has hexagon shaped metal parts that have a sheen"; of the
  // first draft, a honeycomb with two ledges: "not a pattern"): along a pool's back wall, its whole length, a sculpture of six-sided metal forms of every size (polished chrome, brushed steel,
  // gold; each a little off true, so they catch the light differently) rising out of the pool and standing out of the wall, water over them (below). Long along x, its front (+z) to the pool, its
  // back on the wall, a tile deep. cascadewall.<n>x1: n tiles long (the game stretches it to the wall's own length).
  function cascade(L) {
    const g = G(), H = 1.5, d = 0.4, zb = -d / 2, face0 = zb + 0.12;   // (shallow: flat plates on a backdrop, the water just in front)
    const chrome = S.std('#cfd9e1', 1.0, 0.05), brushed = S.std('#8e9cab', 0.95, 0.24), goldS = S.std('#e4bd5e', 0.95, 0.14), navy = S.std('#18232e', 0.35, 0.55);
    if (typeof window !== 'undefined' && window.__bake && !window.__render) {   // (the 2D game's sprite, baked: a plain stand-in, its backing, a water-blue face, its cap: the hexagon floor is drawn in 3D, and the detail made the sheet four times the size)
      g.add(at(cbox(L, H, 0.16, 0.012, navy), 0, H / 2, zb)); const f = cbox(L - 0.1, H - 0.12, 0.02, 0.004, S.std('#7fd8ec', 0.6, 0.25)); g.add(at(f, 0, H / 2, face0 + 0.04));
      g.add(at(cbox(L + 0.04, 0.07, d * 0.62, 0.012, goldS), 0, H + 0.035, zb + d * 0.31)); return { g }; }
    const hsh = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    const water = (w, h) => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const q = c.getContext('2d'), gr = q.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, 'rgba(170,245,255,0.7)'); gr.addColorStop(0.5, 'rgba(90,210,245,0.25)'); gr.addColorStop(1, 'rgba(190,248,255,0.6)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 256);
      for (let i = 0; i < 26; i++) { q.fillStyle = 'rgba(255,255,255,' + (0.15 + hsh(i, 3) * 0.35).toFixed(2) + ')'; q.fillRect(hsh(i, 1) * 64, 0, 1 + hsh(i, 2) * 2, 256); }
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = T.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w * 2)), 1);
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false, side: T.DoubleSide })); m.userData.noInk = true; return m; };
    // FLAT, ON THE BACKDROP (the owner, 2026-11-29, of the honeycomb: "not a pattern ... random hexagon geometry in different sizes that emerges from the pool"; then, of six-sided columns
    // standing in the pool: "I was thinking more flat features that are placed vertically onto the backdrop"): six-sided metal plates of every size set flat and upright on a dark backdrop, laid
    // at random, overlapping, more and bigger low down so they rise out of the pool (the lowest dipping into it), most flush, a few standing a little out; each a little off true for the sheen.
    // Water pours from a lip along the top, down over them, into the pool. The same every time (its own seed: its length).
    let seed = (L * 7919 + 17) % 2147483647; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pick = () => { const k = rnd(); return k < 0.14 ? goldS : k < 0.6 ? chrome : k < 0.9 ? brushed : gun; }, gun = S.std('#3a4552', 0.9, 0.18);
    g.add(at(cbox(L, H, 0.12, 0.012, navy), 0, H / 2, zb + 0.06));                                                          // the backdrop on the wall
    // (the owner, of the first flat draft: "Bigger design": the plates two to three times the size, fewer small ones, spread higher up the backdrop)
    const plates = []; for (let i = 0, n = Math.round(L * 4.2); i < n; i++) {
      const low = Math.pow(rnd(), 1.25), y = low * (H - 0.05) - 0.08, big = 1 - low * 0.4, r = (0.16 + Math.pow(rnd(), 1.4) * 0.6) * big + 0.04;   // (low down: more of them, and bigger)
      const x = -L / 2 + r * 0.9 + rnd() * (L - r * 1.8), out = rnd() < 0.18 ? 0.05 + rnd() * 0.09 : rnd() * 0.02, th = 0.018 + rnd() * 0.03;
      plates.push([r, x, Math.min(y, H - 0.08 - r), out, th]); }   // (inside the backdrop: none over its top or past its ends)
    plates.sort((a, b) => b[0] - a[0]);   // (the big ones behind, the small over them)
    plates.forEach(([r, x, y, out, th], k) => { const geo = new T.CylinderGeometry(r, r, th, 6); geo.rotateX(PI / 2); const m = new T.Mesh(geo, pick());
      m.rotation.z = rnd() * PI / 3; m.rotation.x = (rnd() - 0.5) * 0.12; m.rotation.y = (rnd() - 0.5) * 0.12; m.userData.noInk = r < 0.2;
      g.add(at(m, x, Math.max(-0.02, y), face0 - 0.02 + out + th / 2 + k * 0.0004)); });
    // the water: a lip along the top it pours from, a sheet over the plates, brighter runs down it, the foam where it meets the pool
    g.add(at(cbox(L, 0.05, 0.22, 0.01, chrome), 0, H - 0.025, face0 + 0.05)); g.add(at(cbox(L + 0.04, 0.025, 0.24, 0.006, goldS), 0, H + 0.01, face0 + 0.05));
    const lip = cbox(L - 0.06, 0.018, 0.02, 0.003, S.glow('#c8fbff', 1)); lip.userData.noInk = true; g.add(at(lip, 0, H - 0.06, face0 + 0.16));
    const sheet = water(L - 0.06, H - 0.07); sheet.material.opacity = 0.42; g.add(at(sheet, 0, (H - 0.07) / 2, face0 + 0.17));
    for (let i = 0, n = Math.round(L * 1.6); i < n; i++) { const w = 0.03 + rnd() * 0.07, x = -L / 2 + 0.1 + rnd() * (L - 0.2), run = new T.Mesh(new T.PlaneGeometry(w, H - 0.08), new T.MeshBasicMaterial({ color: new T.Color('#dffcff').convertSRGBToLinear(), transparent: true, opacity: 0.22 + rnd() * 0.25, depthWrite: false, toneMapped: false, side: T.DoubleSide }));
      run.userData.noInk = true; g.add(at(run, x, (H - 0.08) / 2, face0 + 0.18)); }
    const foam = cbox(L - 0.06, 0.03, 0.1, 0.01, S.glow('#e6fcff', 0.95)); foam.userData.noInk = true; g.add(at(foam, 0, 0.02, face0 + 0.2));
    return { g };
  }
  const CASCADE_USED = [7, 19];   // (the lengths the pools' back walls want, rounded: design/maps/hex-ground-floor/furnishing.json, kept by hand as the corner kinds are; the west pool's 7 since its back was laid on its wall, 2026-12-25)
  const KINDS = { hexrack: rack, hexpallet: pallet, hexsofa: sofa, hextable: table, hexcoffee: coffee, hexbench: bench, hexrail: rail, hexhatch: hatch };
  const CORNERS = { hexcool: cool, hexshelf: shelf, hexplanter: planter, hexrelay: relay, hexflood: flood };
  // THE GAME'S CORNER PIECES (design/maps/hex-ground-floor/furnishing.json cornerKinds): kind + its corner's angle (60 or 120) + 'r' + its turn in twelfths of a round, so the floor's 2D sprite is
  // baked already turned to the corner it fills. Built with its corner at the origin opening along +x, turned, then moved so the middle of its outline's box is the origin (where the game draws it).
  const USED = ['hexcool120r3', 'hexcool120r7'];   // (furnishing.json's cornerKinds: the corner planters went, the owner's "the worst looking plants"; the Warehouse's shelving with the Gift Shop, 2026-11-29)
  function turnedCorner(kind, foot, r12) {
    const inner = CORNERS[kind](foot).g, phi = r12 * PI / 6, F = FOOT[foot].map(([x, z]) => [x * Math.cos(phi) - z * Math.sin(phi), x * Math.sin(phi) + z * Math.cos(phi)]);
    const xs = F.map(p => p[0]), zs = F.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const t = G(); t.rotation.y = -phi; t.add(inner); const g = G(); t.position.set(-cx, 0, -cz); g.add(t); return { g };
  }
  KINDS.hexfountain = fountain; KINDS.grandstair = grandstair;   // (hexwedge and hexstairwall are not built: the wedge and the deck stairs' pool side are real walls again) KINDS.hexfountain = fountain;
  const variants = Object.keys(KINDS).concat(['hexsofa.2x1', 'hexbench.2x1', 'hexstairs', 'hexsofaart.s0', 'hexsofaart.s1', 'hexsofaart.s2'], CASCADE_USED.map(n => 'cascadewall.' + n + 'x1')).filter(v => v !== 'hexsofa' && v !== 'hexbench').concat(USED);
  PROPS.hexequip = { variants, canvas: [2600, 2200], exposure: 0.95, build(name) {
    const [kind, v] = name.split('.');
    if (kind === 'hexsofaart') return sofaart(+(v || 's0').slice(1));
    if (KINDS[kind]) return KINDS[kind]();
    if (kind === 'cascadewall') return cascade(+String(v).split('x')[0]);
    if (kind === 'hexstairs') return stairs(v !== 'open');   // (the game's: barred, the floor above is not built)
    if (CORNERS[kind]) return CORNERS[kind](v || 'c60');      // (the drafts' sheets: unturned)
    const m = /^(hex[a-z]+)(60|120)r(\d+)$/.exec(kind); if (m && CORNERS[m[1]]) return turnedCorner(m[1], 'c' + m[2], +m[3]);
    throw new Error('no such hexequip variant ' + name);
  } };
})();
