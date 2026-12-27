// HIT AND STAND'S CLINIC, IN THE UNDERGROUND (docs/FACILITY-CIRCUIT.md §0, "HIT AND STAND, THE CHARACTER INTERVIEW"; js/clinic.js; the owner, 2026-12-26: "line down the middle": a strip of tape splits
// the old office in two, HIT's half a greasy garage, STAND's a spotless ward, the one table right on the line). Built in the style kit (_style.js): his half worn red, black iron and oil; the other
// cream, mint and white. The pair themselves are view3d/clinicbots.js. Every size and look is the agent's, provisional, for the owner.
// Every piece's front is +z (the camera looks from +x,+z), but the door's, which stands across a passage that runs along x: its front is +x.
//   clinic_door.1x3.shut / .open   their door: two leaves that meet in the middle, one HIT's (greasy steel, warning stripes), one STAND's (white, a green cross); a lamp over it, red shut, green open
//   clinic_table.2x1               the one table, half steel and half a clean sheet; and the tape, along the floor from wall to wall and over the table's top
//   garage_bench.3x1               HIT's workbench: a vice, a mess of tools, a pegboard over it, a work lamp
//   garage_drums.1x1               an oil drum, two tyres, a puddle
//   ward_cabinet.2x1               STAND's medicine cabinet: glass doors, rows of bottles all facing front, a green cross
//   ward_bed.2x1                   STAND's bed, made, its chart at the foot
(function () {
  const S = STY, mt = S.mat, BX = (w, h, d, m, b) => S.box(w, h, d, m, b == null ? 0.02 : b);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; }, rot = (m, x, y, z) => { m.rotation.set(x || 0, y || 0, z || 0); return m; };
  const cylM = (rt, rb, h, m, seg) => new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 18), m);
  const red = S.std('#a3241c', 0.25, 0.5), redDk = S.std('#6f1713', 0.3, 0.55), iron = S.std('#3b4048', 0.55, 0.5), black = S.std('#14161a', 0.3, 0.6), chrome = S.std('#c9d1d8', 0.8, 0.25), rubber = mt.rubber, wood = S.std('#6e4c28', 0.05, 0.8), yellow = S.std('#d9a21d', 0.15, 0.5);
  const cream = S.std('#e4dfce', 0.05, 0.5), white = S.std('#f2f4f0', 0, 0.75), mint = S.std('#8fc4b3', 0.05, 0.6), mintDk = S.std('#4f8f7c', 0.1, 0.6), green = S.glow('#38d98c', 0.9), tapeM = S.std('#f0c21e', 0, 0.7);
  let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const pic = (w, h, draw, k) => { const q = k || 200, c = document.createElement('canvas'); c.width = Math.round(w * q); c.height = Math.round(h * q); draw(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  const decal = (w, h, draw) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: pic(w, h, draw, 120), transparent: true, depthWrite: false, roughness: 0.5, metalness: 0 })); m.rotation.x = -PI / 2; m.userData.noInk = true; return m; };
  const oil = (w, h, n) => decal(w, h, (c, W, H) => { for (let i = 0; i < n; i++) { const x = W * (0.25 + R() * 0.5), y = H * (0.3 + R() * 0.4), r = H * (0.1 + R() * 0.18), g = c.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(10,9,8,0.62)'); g.addColorStop(0.75, 'rgba(12,10,8,0.45)'); g.addColorStop(1, 'rgba(12,10,8,0)'); c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1.5, 0.8); c.translate(-x, -y); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); } });
  const steelTex = (() => { let t = null; return () => t || (t = pic(1, 1, (c, W, H) => { c.fillStyle = '#5b626b'; c.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { c.fillStyle = R() < 0.5 ? 'rgba(20,16,12,0.16)' : 'rgba(190,200,210,0.08)'; c.beginPath(); c.arc(R() * W, R() * H, 5 + R() * 26, 0, TAU); c.fill(); } for (let i = 0; i < 60; i++) { c.strokeStyle = R() < 0.5 ? 'rgba(210,216,222,0.4)' : 'rgba(12,10,8,0.5)'; c.lineWidth = 0.8 + R(); const x = R() * W, y = R() * H, a = R() * 6.3, l = 8 + R() * 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } }, 256)); })();
  const greasy = () => new T.MeshStandardMaterial({ map: steelTex(), metalness: 0.4, roughness: 0.5 });
  const cross = (s, d, m) => { const g = G(); g.add(BX(s, s * 0.32, d, m, 0.004)); g.add(BX(s * 0.32, s, d, m, 0.004)); return g; };
  // tools lying flat (their faces up): a spanner of length L, a hammer, a screwdriver
  const spanner = (L, m) => { const g = G(); g.add(at(BX(L, 0.012, 0.03, m || chrome, 0.004), 0, 0.008, 0)); for (const s of [-1, 1]) { const e = new T.Mesh(new T.TorusGeometry(0.03, 0.012, 6, 14, PI * 1.45), m || chrome); e.rotation.set(PI / 2, 0, s > 0 ? 0.8 - PI / 2 + 0.75 : 0.8 + PI / 2 + 0.75); g.add(at(e, s * (L / 2 + 0.02), 0.01, 0)); } return g; };
  const hammer = () => { const g = G(); const h = cylM(0.014, 0.017, 0.26, wood, 10); h.rotation.z = PI / 2; g.add(at(h, 0, 0.03, 0)); g.add(at(BX(0.05, 0.055, 0.15, iron, 0.01), 0.13, 0.03, 0)); return g; };
  const driver = m => { const g = G(), a = cylM(0.016, 0.018, 0.08, m, 10), b = cylM(0.006, 0.006, 0.12, chrome, 8); a.rotation.z = b.rotation.z = PI / 2; g.add(at(a, -0.04, 0.018, 0)); g.add(at(b, 0.06, 0.018, 0)); return g; };

  // ═════════ THE DOOR (1 by 3, across the passage; its front +x) ═════════
  function door(open) {
    const g = G(), H = px(74), W = 3, D = 0.3, LW = 1.28;
    for (const s of [-1, 1]) { g.add(at(BX(D + 0.1, H, 0.2, iron, 0.015), 0, H / 2, s * (W / 2 - 0.1))); g.add(at(BX(D + 0.13, 0.16, 0.23, s < 0 ? black : mintDk, 0.01), 0, 0.08, s * (W / 2 - 0.1))); }
    g.add(at(BX(D + 0.1, 0.2, W, iron, 0.015), 0, H - 0.1, 0));                                   // the lintel, its lamp in the middle
    g.add(at(BX(0.05, 0.12, 0.34, black, 0.01), D / 2 + 0.06, H - 0.1, 0)); g.add(at(BX(0.03, 0.07, 0.26, S.glow(open ? '#43e08a' : '#ff4a3a', 1), 0.01), D / 2 + 0.085, H - 0.1, 0));
    g.add(at(BX(D + 0.16, 0.02, W - 0.2, black, 0.004), 0, 0.012, 0));                              // the sill
    const slide = open ? 1.06 : 0, LH = H - 0.22;
    // HIT's leaf (away from the camera's near side: -z is the camera's far side), greasy steel with warning stripes; STAND's, white with a green cross. Open, each has slid most of the way into its wall
    const hit = G(), std = G(); g.add(at(hit, 0, 0, -LW / 2 - 0.005 - slide * 0.5 - (open ? 0.1 : 0))); g.add(at(std, 0, 0, LW / 2 + 0.005 + slide * 0.5 + (open ? 0.1 : 0)));
    const w = open ? 0.24 : LW, HZ = open ? -0.48 : 0; hit.position.z = open ? -1.24 : -LW / 2 - 0.004; std.position.z = open ? 1.24 : LW / 2 + 0.004;
    hit.add(at(BX(0.12, LH, w, greasy(), 0.01), 0, LH / 2 + 0.02, 0)); std.add(at(BX(0.12, LH, w, cream, 0.01), 0, LH / 2 + 0.02, 0));
    if (!open) for (const s of [-1, 1]) {   // (both faces the same: you come from the other side)
      const hz = S.hazard(3.2, 0.5), b = new T.Mesh(new T.PlaneGeometry(LW - 0.06, 0.2), hz); b.rotation.y = s * PI / 2; hit.add(at(b, s * 0.0615, 0.2, 0));
      hit.add(at(BX(0.02, 0.34, 0.5, redDk, 0.008), s * 0.062, LH * 0.62, 0)); { const k = G(); k.rotation.set(0, 0, 0); k.add(at(BX(0.016, 0.3, 0.05, chrome, 0.004), 0, 0, 0)); for (const q of [-1, 1]) { const e = new T.Mesh(new T.TorusGeometry(0.05, 0.02, 6, 16, PI * 1.45), chrome); e.rotation.set(q > 0 ? 0.8 : 0.8 + PI, PI / 2, 0); k.add(at(e, 0, q * 0.17, 0)); } k.rotation.x = 0.75; hit.add(at(k, s * 0.08, LH * 0.62, 0)); }   // a spanner on a red plate
      for (const [y, z] of [[0.42, -0.55], [0.42, 0.55], [LH - 0.1, -0.55], [LH - 0.1, 0.55]]) { const r = cylM(0.022, 0.022, 0.02, chrome, 8); r.rotation.z = PI / 2; hit.add(at(r, s * 0.066, y, z)); }
      const c = cross(0.42, 0.02, green); c.rotation.y = PI / 2; std.add(at(c, s * 0.066, LH * 0.62, 0)); std.add(at(BX(0.015, 0.2, LW - 0.06, mint, 0.004), s * 0.062, 0.2, 0));
      for (const [L, q] of [[hit, 1], [std, -1]]) { const h = cylM(0.018, 0.018, 0.34, chrome, 10); L.add(at(h, s * 0.1, LH * 0.45, q * (LW / 2 - 0.1))); for (const y of [-0.13, 0.13]) { const p = cylM(0.012, 0.012, 0.05, chrome, 8); p.rotation.z = PI / 2; L.add(at(p, s * 0.08, LH * 0.45 + y, q * (LW / 2 - 0.1))); } }
    }
    return { g };
  }
  // ═════════ THE TABLE (2 by 1) AND THE TAPE ═════════
  function table() {
    const g = G(), Ht = px(30), W = 1.8, D = 0.86;
    // his half: a steel top on iron legs, a fist's dent in it, bolts and a spanner on it; the other half: a clean sheet hanging over cream legs, a tray and a cup
    for (const z of [-0.34, 0.34]) { g.add(at(BX(0.07, Ht - 0.05, 0.07, iron, 0.01), -W / 2 + 0.08, (Ht - 0.05) / 2, z)); g.add(at(cylM(0.028, 0.028, Ht - 0.05, cream, 12), W / 2 - 0.08, (Ht - 0.05) / 2, z)); }
    g.add(at(BX(W / 2, 0.06, D, greasy(), 0.01), -W / 4, Ht - 0.03, 0)); g.add(at(BX(W / 2, 0.06, D, cream, 0.01), W / 4, Ht - 0.03, 0)); g.add(at(BX(W / 2 - 0.14, 0.03, 0.04, iron, 0.005), -W / 4, 0.16, 0.34));
    g.add(at(BX(W / 2 - 0.03, 0.02, D + 0.03, white, 0.006), W / 4 + 0.015, Ht + 0.008, 0)); g.add(at(BX(W / 2 - 0.03, 0.2, 0.015, white, 0.004), W / 4 + 0.015, Ht - 0.09, D / 2 + 0.012)); g.add(at(BX(0.015, 0.2, D + 0.03, white, 0.004), W / 2 + 0.008, Ht - 0.09, 0));
    g.add(at(rot(spanner(0.2), 0, 0.5, 0), -0.5, Ht, 0.18)); g.add(at(rot(hammer(), 0, -0.7, 0), -0.42, Ht, -0.18)); for (const [x, z] of [[-0.75, 0.05], [-0.68, 0.12], [-0.22, 0.28], [-0.72, -0.25]]) { const b = cylM(0.022, 0.022, 0.02, iron, 6); g.add(at(b, x, Ht + 0.01, z)); }
    g.add(at(BX(0.34, 0.014, 0.22, chrome, 0.006), 0.5, Ht + 0.026, -0.12)); for (const [x, m] of [[0.42, mint], [0.5, white], [0.58, mintDk]]) g.add(at(cylM(0.026, 0.026, 0.07, m, 12), x, Ht + 0.068, -0.12)); g.add(at(cylM(0.04, 0.032, 0.075, white, 14), 0.62, Ht + 0.055, 0.22));
    // THE LINE: yellow tape along the floor from wall to wall (the room's seven tiles, the table in its middle), over the table's top and down its front; patched where HIT has stepped on it
    const L = 6.86; g.add(at(BX(0.09, 0.014, L, tapeM, 0.003), 0, 0.014, 0)); g.add(at(BX(0.075, 0.008, D + 0.01, tapeM, 0.002), 0, Ht + 0.004, 0)); g.add(at(BX(0.075, 0.14, 0.008, tapeM, 0.002), 0, Ht - 0.05, D / 2 + 0.004));
    for (const [z, a] of [[-1.6, 0.25], [1.35, -0.3], [2.4, 0.2]]) g.add(at(rot(BX(0.09, 0.012, 0.34, S.std('#dcae12', 0, 0.75), 0.003), 0, a, 0), 0.01, 0.024, z));
    return { g };
  }
  // ═════════ HIT'S WORKBENCH (3 by 1), against the north wall ═════════
  function bench() {
    const g = G(), Ht = px(34), W = 2.8, D = 0.72, Z = -0.12, top = Ht;
    for (const x of [-W / 2 + 0.07, 0.2, W / 2 - 0.07]) for (const z of [-0.28, 0.28]) g.add(at(BX(0.09, Ht - 0.07, 0.09, iron, 0.01), x, (Ht - 0.07) / 2, Z + z));
    g.add(at(BX(W, 0.08, D, wood, 0.012), 0, Ht - 0.04, Z)); g.add(at(BX(W - 0.1, 0.03, D - 0.1, iron, 0.006), 0, 0.2, Z)); g.add(at(BX(W, 0.05, 0.03, iron, 0.008), 0, Ht - 0.04, Z + D / 2 + 0.01));
    { const c = at(G(), 0.86, 0, Z); c.add(at(BX(0.86, Ht - 0.12, D - 0.06, red, 0.015), 0, (Ht - 0.12) / 2 + 0.03, 0)); for (let i = 0; i < 3; i++) { const y = 0.13 + i * (Ht - 0.16) / 3; c.add(at(BX(0.78, (Ht - 0.16) / 3 - 0.03, 0.03, redDk, 0.008), 0, y, D / 2 - 0.02 + (i === 1 ? 0.08 : 0))); const h = cylM(0.011, 0.011, 0.4, chrome, 8); h.rotation.z = PI / 2; c.add(at(h, 0, y, D / 2 + 0.02 + (i === 1 ? 0.08 : 0))); } g.add(c); }   // his drawers
    // the vice, a mess of tools, rags, a can, a dead robot's hand still in the vice
    { const v = at(G(), -1.02, top, Z + 0.16); v.add(at(BX(0.2, 0.09, 0.2, redDk, 0.015), 0, 0.045, 0)); for (const z of [-0.06, 0.09]) v.add(at(BX(0.22, 0.14, 0.05, iron, 0.01), 0, 0.15, z)); const s = cylM(0.016, 0.016, 0.24, chrome, 10); s.rotation.x = PI / 2; v.add(at(s, 0, 0.12, 0.18)); const b = cylM(0.01, 0.01, 0.2, chrome, 8); b.rotation.z = PI / 2 - 0.4; v.add(at(b, 0, 0.12, 0.29)); v.add(at(BX(0.1, 0.1, 0.04, chrome, 0.01), 0, 0.25, 0.012)); for (let i = 0; i < 3; i++) v.add(at(rot(BX(0.024, 0.09, 0.024, chrome, 0.005), 0, 0, (i - 1) * 0.2), (i - 1) * 0.036, 0.33, 0.012)); g.add(v); }
    g.add(at(rot(spanner(0.22), 0, 0.4, 0), -0.55, top, Z + 0.18)); g.add(at(rot(spanner(0.16), 0, -0.6, 0), -0.32, top, Z + 0.02)); g.add(at(rot(hammer(), 0, 0.9, 0), -0.02, top, Z + 0.15)); g.add(at(rot(driver(yellow), 0, 0.3, 0), 0.32, top, Z + 0.2)); g.add(at(rot(driver(red), 0, -0.4, 0), 0.55, top, Z + 0.05));
    g.add(at(rot(BX(0.24, 0.03, 0.17, S.std('#7e2a22', 0, 0.95), 0.012), 0, 0.5, 0.05), 0.9, top + 0.014, Z + 0.14)); g.add(at(cylM(0.06, 0.06, 0.15, yellow, 16), 1.22, top + 0.075, Z - 0.12)); g.add(at(cylM(0.008, 0.02, 0.09, iron, 8), 1.22, top + 0.19, Z - 0.12));
    // the pegboard: his tools hung in rows, one place empty
    const PZ = -0.43, PY = Ht + 0.12, PH = px(74) - PY - 0.1; g.add(at(BX(W, PH, 0.04, S.std('#8a6a44', 0, 0.85), 0.008), 0, PY + PH / 2, PZ)); g.add(at(BX(W + 0.06, 0.05, 0.06, iron, 0.008), 0, PY + PH, PZ));
    const up = (o, x, y) => { const h = G(); o.rotation.set(PI / 2, 0, 0); h.add(o); h.rotation.z = PI / 2; g.add(at(h, x, y, PZ + 0.025)); };
    [0.2, 0.24, 0.28, 0.32].forEach((L, i) => up(spanner(L), -1.22 + i * 0.15, PY + PH * 0.52)); up(hammer(), -0.5, PY + PH * 0.52); up(driver(yellow), -0.28, PY + PH * 0.55); up(driver(red), -0.17, PY + PH * 0.55); up(driver(S.std('#2d62a8', 0.1, 0.5)), -0.06, PY + PH * 0.55);
    { const s = new T.Shape(); [[0, 0], [0.5, 0.04], [0.5, 0.17], [0, 0.1]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }); g.add(at(new T.Mesh(e, chrome), 0.18, PY + PH * 0.46, PZ + 0.03)); g.add(at(BX(0.13, 0.17, 0.04, wood, 0.02), 0.72, PY + PH * 0.57, PZ + 0.04)); }   // a saw
    for (const [x, r] of [[1.02, 0.13], [1.26, 0.09]]) { const t = new T.Mesh(new T.TorusGeometry(r, 0.022, 8, 22), black); g.add(at(t, x, PY + PH * 0.55, PZ + 0.04)); }   // two belts on their hooks
    { const l = at(G(), 0.12, top, Z - 0.22); l.add(at(cylM(0.06, 0.07, 0.03, black, 16), 0, 0.015, 0)); l.add(tube([[0, 0.03, 0], [-0.02, 0.2, 0.02], [0.02, 0.34, 0.08], [0.06, 0.36, 0.16]], 0.011, iron)); const c = cylM(0.03, 0.08, 0.1, red, 16); c.rotation.x = -0.5; l.add(at(c, 0.07, 0.32, 0.2)); const b = cylM(0.068, 0.068, 0.01, S.glow('#ffd98a', 1), 16); b.rotation.x = -0.5; l.add(at(b, 0.07, 0.275, 0.226)); g.add(l); }   // the work lamp
    g.add(at(oil(2.2, 0.9, 6), -0.3, 0.012, 0.75));
    return { g };
  }
  // ═════════ HIS DRUM AND TYRES (1 by 1) ═════════
  function drums() {
    const g = G(), H = px(38); { const d = at(G(), -0.12, 0, -0.16); d.add(at(cylM(0.27, 0.27, H, redDk, 26), 0, H / 2, 0)); for (const y of [0.02, H * 0.34, H * 0.67, H - 0.01]) { const t = new T.Mesh(new T.TorusGeometry(0.272, 0.014, 6, 28), red); t.rotation.x = PI / 2; d.add(at(t, 0, y, 0)); } d.add(at(cylM(0.25, 0.25, 0.012, iron, 26), 0, H, 0)); d.add(at(cylM(0.035, 0.035, 0.03, chrome, 10), 0.12, H + 0.012, 0.08)); g.add(d); }
    [[0, 0], [0.03, 0.02]].forEach(([x, z], i) => { const t = new T.Mesh(new T.TorusGeometry(0.17, 0.075, 10, 24), rubber); t.rotation.x = PI / 2; g.add(at(t, 0.24 + x, 0.075 + i * 0.145, 0.24 + z)); }); g.add(at(oil(1.3, 0.9, 4), 0.1, 0.012, 0.35));
    return { g };
  }
  // ═════════ STAND'S CABINET (2 by 1), against the north wall ═════════
  function cabinet() {
    const g = G(), W = 1.7, H = px(66), D = 0.46, Z = -0.24, base = px(28);
    g.add(at(BX(W, base, D + 0.08, cream, 0.012), 0, base / 2 + 0.04, Z)); g.add(at(BX(W - 0.08, 0.05, D, mintDk, 0.006), 0, 0.03, Z)); g.add(at(BX(W + 0.04, 0.035, D + 0.13, white, 0.01), 0, base + 0.055, Z));
    for (const s of [-1, 1]) { g.add(at(BX(W / 2 - 0.06, base - 0.1, 0.02, white, 0.008), s * W / 4, base / 2 + 0.04, Z + D / 2 + 0.045)); g.add(at(BX(0.02, 0.14, 0.025, chrome, 0.006), s * 0.09, base * 0.66, Z + D / 2 + 0.065)); }
    const y0 = base + 0.07, h = H - y0; g.add(at(BX(W, h, 0.03, mint, 0.008), 0, y0 + h / 2, Z - D / 2 + 0.03)); for (const x of [-W / 2 + 0.02, 0, W / 2 - 0.02]) g.add(at(BX(0.035, h, D - 0.1, cream, 0.008), x, y0 + h / 2, Z - 0.03)); g.add(at(BX(W + 0.02, 0.05, D - 0.04, cream, 0.012), 0, H, Z - 0.03));
    // two shelves of bottles, each with its label to the front, every one the same distance from the next
    const cols = [mint, white, mintDk, cream]; for (let r = 0; r < 2; r++) { const y = y0 + 0.02 + r * h * 0.5; g.add(at(BX(W - 0.04, 0.018, D - 0.12, white, 0.004), 0, y, Z - 0.03)); for (let i = 0; i < 12; i++) { if (i === 5 || i === 6) { if (r) continue; } const x = -W / 2 + 0.13 + i * (W - 0.26) / 11, bh = 0.13 + ((i * 5 + r * 3) % 3) * 0.025, m = cols[(i + r * 2) % 4]; g.add(at(cylM(0.04, 0.04, bh, m, 12), x, y + 0.01 + bh / 2, Z + 0.04)); g.add(at(cylM(0.022, 0.022, 0.03, m === white ? mintDk : white, 10), x, y + 0.025 + bh, Z + 0.04)); } }
    for (const s of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(W / 2 - 0.06, h - 0.06), mt.glass); p.userData.noInk = true; g.add(at(p, s * W / 4, y0 + h / 2, Z + D / 2 - 0.08)); }
    g.add(at(BX(0.3, 0.3, 0.02, white, 0.008), 0, y0 + h * 0.76, Z + D / 2 - 0.06)); g.add(at(cross(0.22, 0.02, green), 0, y0 + h * 0.76, Z + D / 2 - 0.045));
    g.add(at(BX(0.3, 0.05, 0.2, mint, 0.012), 0.55, base + 0.1, Z + 0.17)); g.add(at(BX(0.28, 0.05, 0.19, white, 0.012), 0.55, base + 0.145, Z + 0.17));   // towels, folded
    return { g };
  }
  // ═════════ STAND'S BED (2 by 1), against the north wall, its head to the east ═════════
  function bed() {
    const g = G(), W = 1.84, D = 0.78, Y = px(20); for (const s of [-1, 1]) { const x = s * W / 2, h = s > 0 ? px(42) : px(32); g.add(tube([[x, 0.02, -D / 2], [x, h - 0.08, -D / 2], [x, h, -D / 2 + 0.09], [x, h, D / 2 - 0.09], [x, h - 0.08, D / 2], [x, 0.02, D / 2]], 0.022, chrome)); for (const z of [-0.18, 0, 0.18]) g.add(at(cylM(0.011, 0.011, h - Y, chrome, 8), x, Y + (h - Y) / 2, z)); }
    g.add(at(BX(W - 0.04, 0.05, D - 0.06, chrome, 0.01), 0, Y - 0.03, 0)); g.add(at(BX(W - 0.06, 0.14, D - 0.05, white, 0.03), 0, Y + 0.06, 0)); g.add(at(BX(0.36, 0.09, D - 0.22, white, 0.035), W / 2 - 0.27, Y + 0.16, 0));
    g.add(at(BX(1.12, 0.05, D + 0.01, mint, 0.018), -0.32, Y + 0.13, 0)); g.add(at(BX(1.12, 0.17, 0.022, mint, 0.006), -0.32, Y + 0.05, D / 2 - 0.005)); g.add(at(BX(0.16, 0.055, D + 0.02, white, 0.02), 0.27, Y + 0.135, 0)); g.add(at(BX(0.16, 0.17, 0.026, white, 0.006), 0.27, Y + 0.05, D / 2 - 0.003));   // the blanket, its sheet folded back
    { const c = at(G(), -W / 2 - 0.03, px(24), 0.05); c.add(BX(0.012, 0.26, 0.19, wood, 0.004)); c.add(at(BX(0.008, 0.21, 0.16, white, 0.002), -0.01, -0.01, 0)); g.add(c); } g.add(at(BX(0.26, 0.012, 0.2, white, 0.004), W / 2 - 0.75, Y + 0.162, 0.05));
    return { g };
  }
  const MAKE = { 'clinic_door.1x3.shut': () => door(false), 'clinic_door.1x3.open': () => door(true), 'clinic_table.2x1': table, 'garage_bench.3x1': bench, garage_drums: drums, 'ward_cabinet.2x1': cabinet, 'ward_bed.2x1': bed };
  PROPS.clinic = { variants: Object.keys(MAKE), canvas: [900, 760], exposure: 1.0, build(name) { seed = 7; return Object.assign({ marks: {} }, MAKE[name]()); } };
})();
