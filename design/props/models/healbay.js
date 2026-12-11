// THE HEALING BAY (family 'healbay'; build 2026-11-17jo). The owner, 2026-12-11: "the charging station in the middle of the map, the hexagon map, should be redesigned a little bit, and it should
// be a healing bay"; asked: you STAND IN IT TO HEAL ("Stand it to heal, remove the gun or recharge aspect"), it heals YOUR SQUAD, healing only; of the first drafts: "Make them occupy a 7 tile space
// cleanly"; of the three (design/props/drafts/healbay.js, healbay-drafts.jpg): "Mend halo". Its rules: js/npc.js HEAL_BAY; walked on, but for its pylon: js/facility.js FAC_WALK_ON.
// Variant:
//   healbay   3x3  THE MEND HALO on THE SEVEN HEXES: the floor's own hex and the six round it (a flower), each a pale plate on a graphite foot that sits on its floor hex exactly (a dark seam between
//                  them, so it reads as seven tiles), a mint line round each plate (bright on the middle one), a mint PLUS on the middle, a mint rim round the flower's outside; over it a ring of light
//                  (~110 px up; the cube is ~70) held out by one curved arm from a white pylon at the left hex's far edge (a heartbeat screen on it), three spokes, a lamp at the ring's heart, and a
//                  soft hex cone of light from the ring to the plates, motes rising in it. The old charging station's mint green (its "on" lamp), laminate and steel.
// One hex of the floor across its flats is a tile, its points along z (the game's y), its circumradius 1/sqrt(3); the six round it are a tile away, at (+-1, 0) and (+-0.5, +-0.866). The flower
// is 3 tiles across x and 2.89 along z. THE PYLON stands at (-1.36, 0.05) of the middle: the one part of the bay that is solid (js/facility.js FAC_WALK_ON says so; move both together).
(function () {
  const S = STY, std = S.std, glow = S.glow, col = S.col;
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const flat = m => { m.rotation.x = PI / 2; return m; };
  const slab = (par, w, h, d, mat, x, y0, z, b) => { const m = cbox(w, px(h), d, b == null ? 0.02 : b, mat); par.add(at(m, x, px(y0 + h / 2), z)); return m; };
  const trans = (hex, op) => { const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: op, toneMapped: false, depthWrite: false, side: T.DoubleSide }); m.color = col(hex); return m; };
  const graphite = std('#252b34', 0.75, 0.45), white = std('#eef3f6', 0.05, 0.42), whiteDk = std('#c9d3db', 0.1, 0.45);
  const MINT = '#43e0a8', mint = glow(MINT), mintHi = glow('#b8ffe4'), mintDim = glow(MINT, 0.5);
  const RH = 1 / Math.sqrt(3), C7 = [[0, 0], [1, 0], [0.5, 0.866], [-0.5, 0.866], [-1, 0], [-0.5, -0.866], [0.5, -0.866]];   // the seven hexes' middles (x, z)
  const PYLON = [-1.36, 0.05];
  const hexAt = (par, r, h, mat, x, y0, z) => { const m = cyl(r, r, px(h), mat, 6); par.add(at(m, x, px(y0 + h / 2), z)); return m; };   // a hex prism, corners at +z and every 60 deg (the floor's way)
  const corner = (cx, cz, r, k) => [cx + r * Math.sin(k * PI / 3), cz + r * Math.cos(k * PI / 3)];
  const bar = (par, a, b, y, t, h, mat) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), m = cbox(L, px(h), t, 0.002, mat); m.rotation.y = Math.atan2(-dz, dx); par.add(at(m, (a[0] + b[0]) / 2, px(y), (a[1] + b[1]) / 2)); return m; };
  const inSet = (x, z) => C7.some(c => Math.hypot(c[0] - x, c[1] - z) < 0.1);
  // the PLUS, flat on a plate
  function plus(par, L, w, mat, x, y, z) { const g = G(); g.add(cbox(L, w, 0.012, 0.002, mat)); g.add(cbox(w, L, 0.012, 0.002, mat)); g.rotation.x = -PI / 2; par.add(at(g, x, y, z)); return g; }
  // a screen with a heartbeat line and a small plus (a canvas), w x h tiles
  function heartScreen(w, h) {
    const c = document.createElement('canvas'); c.width = 192; c.height = Math.round(192 * h / w); const g = c.getContext('2d');
    g.fillStyle = '#04110d'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = MINT; g.lineWidth = 6; g.beginPath();
    const H = c.height, mid = H * 0.62; [[0, mid], [50, mid], [64, mid - H * 0.12], [78, mid + H * 0.1], [92, mid - H * 0.42], [108, mid + H * 0.22], [122, mid], [192, mid]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.fillStyle = '#b8ffe4'; g.fillRect(150, H * 0.12, 26, 8); g.fillRect(159, H * 0.12 - 9, 8, 26);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
  }
  // THE SEVEN PLATES: a graphite foot under each hex, a pale plate on it inset a little, a mint line round each plate, the PLUS on the middle one, a mint rim round the flower's outside, a faint glow
  function flower(g) {
    for (const [x, z] of C7) {
      hexAt(g, RH, 3, graphite, x, 0, z); hexAt(g, RH - 0.035, 4, white, x, 3, z); hexAt(g, RH - 0.09, 0.5, whiteDk, x, 7, z);
      for (let k = 0; k < 6; k++) bar(g, corner(x, z, RH - 0.08, k), corner(x, z, RH - 0.08, k + 1), 7.6, 0.018, 0.8, x || z ? mintDim : mint);
      g.add(at(cyl(RH - 0.1, RH - 0.1, px(0.3), trans(MINT, 0.13), 6), x, px(7.9), z));
    }
    plus(g, 0.36, 0.1, mintHi, 0, px(8), 0);
    for (const [x, z] of C7) if (x || z) for (let k = 0; k < 6; k++) {   // the rim: each outer hex's edges with nothing of the seven across them
      const a = k * PI / 3 + PI / 6; if (inSet(x + Math.sin(a), z + Math.cos(a))) continue;
      bar(g, corner(x, z, RH + 0.005, k), corner(x, z, RH + 0.005, k + 1), 5.2, 0.03, 1.6, mint);
    }
  }
  // motes of light rising over the plates (fixed: the sprite is still)
  function motes(g, n, r, y0, y1, seed) { let s = seed || 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, m = new T.Mesh(new T.SphereGeometry(0.018 + rnd() * 0.014, 8, 6), rnd() < 0.5 ? mint : mintHi); g.add(at(m, Math.cos(a) * d, px(y0 + rnd() * (y1 - y0)), Math.sin(a) * d)); } }

  function halo() {
    const g = G(); flower(g);
    const [px0, pz0] = PYLON;
    slab(g, 0.2, 8, 0.2, graphite, px0, 8, pz0, 0.02); slab(g, 0.14, 120, 0.14, white, px0, 16, pz0, 0.03); slab(g, 0.145, 96, 0.04, mint, px0, 24, pz0, 0.004);
    const scr = heartScreen(0.2, 0.14); scr.rotation.y = Math.PI / 4; g.add(at(scr, px0 + 0.07, px(62), pz0 + 0.07));
    g.add(tube([[px0, px(132), pz0], [px0 + 0.18, px(142), pz0], [-0.6, px(140), 0.02], [-0.15, px(128), 0.0], [0, px(118), 0]], 0.036, white));   // the arm, over to the ring's middle
    g.add(at(new T.Mesh(new T.SphereGeometry(0.055, 12, 10), mintHi), 0, px(116), 0));   // its lamp at the ring's heart
    const R = 1.05; g.add(at(flat(torus(R, 0.035, mintHi, 64)), 0, px(110), 0)); g.add(at(flat(torus(R, 0.07, trans(MINT, 0.3), 64)), 0, px(110), 0));
    g.add(at(flat(torus(R * 0.72, 0.014, mint, 56)), 0, px(104), 0));
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; g.add(tube([[0, px(118), 0], [Math.cos(a) * R, px(110), Math.sin(a) * R]], 0.011, white)); }   // three spokes holding the ring
    g.add(at(cyl(R, 1.42, px(100), trans(MINT, 0.08), 6), 0, px(58), 0));   // the cone of light, hex at its foot (the flower's)
    g.add(at(cyl(R * 0.6, 0.9, px(100), trans('#b8ffe4', 0.06), 6), 0, px(58), 0));
    motes(g, 22, 1.2, 12, 104, 3);
    return { g, marks: { lamp: [0, px(116), 0] } };
  }
  PROPS.healbay = { variants: ['healbay'], canvas: [760, 680], exposure: 1.0, build(name) { if (name === 'healbay') return halo(); throw new Error('unknown healbay variant ' + name); } };
})();
