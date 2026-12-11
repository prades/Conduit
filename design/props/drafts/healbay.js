// DRAFT (2026-12-11), for the owner; not baked into the game. The owner: "the charging station in the middle of the map, the hexagon map, should be redesigned a little bit, and it should be
// a healing bay." Asked (a question box): you STAND IN IT TO HEAL ("Stand it to heal, remove the gun or recharge aspect"); it heals YOUR SQUAD; healing only; "Show me drafts".
// Three looks for the Main Hallway's CHARGING STATION's spot, each on a 2x2 footprint (the old station was one tile) so the cube and its squad can stand in the light. Each keeps the old station's
// mint green (its "on" lamp) and its laminate and steel; a mint PLUS in place of the old bolt. One hex of the floor across its flats is a tile; the dais is one big hex, pointy along z, as the floor's.
//   A_arch    THE MEND ARCH    a hex dais you walk onto, under a slim arch across its back corner: a mint light falls from the arch's bar; a heartbeat screen on its right post
//   B_kiosk   THE MEND KIOSK   the old cabinet kept, reworked (white, a lit PLUS box on its roof, a heartbeat in its bay), at the back of a hex dais with three short emitter posts round it
//   C_halo    THE MEND HALO    a hex dais under a floating ring of light held out by one curved arm from a pylon at the back; a soft cone of light from the ring to the floor
// Baked only by design/props/drafts/bake_draft.js (a copy of the baker in a scratch folder).
{
  const S = STY, mt = S.mat, std = S.std, glow = S.glow, col = S.col;
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const flat = m => { m.rotation.x = PI / 2; return m; };
  const slab = (par, w, h, d, mat, x, y0, z, b) => { const m = cbox(w, px(h), d, b == null ? 0.02 : b, mat); par.add(at(m, x, px(y0 + h / 2), z)); return m; };
  const cylY = (par, r0, r1, h, mat, x, y0, z, seg) => { const m = cyl(r0, r1, px(h), mat, seg || 16); par.add(at(m, x, px(y0 + h / 2), z)); return m; };
  const hexP = (par, r, h, mat, y0) => { const m = cyl(r, r, px(h), mat, 6); par.add(at(m, 0, px(y0 + h / 2), 0)); return m; };   // a hex prism, corners at +z and every 60 deg (the floor's way)
  const trans = (hex, op) => { const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: op, toneMapped: false, depthWrite: false, side: T.DoubleSide }); m.color = col(hex); return m; };
  const graphite = std('#252b34', 0.75, 0.45), steelDk = std('#4a525e', 0.85, 0.4), steel = std('#9aa3af', 0.9, 0.32), black = std('#06080b', 0.6, 0.35);
  const white = std('#eef3f6', 0.05, 0.42), whiteDk = std('#c9d3db', 0.1, 0.45), laminate = mt.laminate || white;
  const MINT = '#43e0a8', mint = glow(MINT), mintHi = glow('#b8ffe4'), mintDim = glow(MINT, 0.5);
  // a hex outline of glowing bars at circumradius r, height y (game px), thickness t (tiles)
  function hexLine(par, r, y, t, mat) {
    const C = []; for (let k = 0; k < 6; k++) C.push([r * Math.sin(k * PI / 3), r * Math.cos(k * PI / 3)]);
    for (let k = 0; k < 6; k++) { const a = C[k], b = C[(k + 1) % 6], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), m = cbox(L, px(1), t, 0.002, mat); m.rotation.y = Math.atan2(-dz, dx); par.add(at(m, (a[0] + b[0]) / 2, px(y), (a[1] + b[1]) / 2)); }
  }
  // the PLUS, flat on the dais (or standing, `up`), arms `L` long and `w` wide
  function plus(par, L, w, mat, x, y, z, up) { const g = G(); g.add(cbox(L, w, 0.012, 0.002, mat)); g.add(cbox(w, L, 0.012, 0.002, mat)); if (!up) g.rotation.x = -PI / 2; par.add(at(g, x, y, z)); return g; }
  // a screen with a heartbeat line and a small plus (a canvas), w x h tiles
  function heartScreen(w, h) {
    const c = document.createElement('canvas'); c.width = 192; c.height = Math.round(192 * h / w); const g = c.getContext('2d');
    g.fillStyle = '#04110d'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#43e0a8'; g.lineWidth = 6; g.beginPath();
    const H = c.height, mid = H * 0.62; [[0, mid], [50, mid], [64, mid - H * 0.12], [78, mid + H * 0.1], [92, mid - H * 0.42], [108, mid + H * 0.22], [122, mid], [192, mid]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    g.fillStyle = '#b8ffe4'; g.fillRect(150, H * 0.12, 26, 8); g.fillRect(159, H * 0.12 - 9, 8, 26);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false }));
  }
  // THE DAIS (every look): a graphite foot, a pale top, three hex lines of mint light, the PLUS in its middle, a faint glow over it
  function dais(g, R) {
    hexP(g, R + 0.02, 3, graphite, 0); hexP(g, R - 0.03, 4, white, 3); hexP(g, R - 0.1, 0.6, whiteDk, 7);
    hexLine(g, R - 0.05, 7.4, 0.03, mint); hexLine(g, R * 0.66, 7.5, 0.02, mintDim); hexLine(g, R * 0.36, 7.5, 0.016, mintDim);
    plus(g, 0.34, 0.09, mintHi, 0, px(7.9), 0);
    const gl = cyl(R * 0.9, R * 0.9, px(0.3), trans(MINT, 0.16), 6); g.add(at(gl, 0, px(8.4), 0));
  }
  // motes of light rising in the bay (fixed, as the sprite is still)
  function motes(g, n, r, y0, y1, seed) { let s = seed || 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, m = new T.Mesh(new T.SphereGeometry(0.018 + rnd() * 0.014, 8, 6), rnd() < 0.5 ? mint : mintHi); g.add(at(m, Math.cos(a) * d, px(y0 + rnd() * (y1 - y0)), Math.sin(a) * d)); } }

  const BUILD = {
    // A: the arch across the back corner (its posts at the dais's left and back), its bar ~96 px up (the cube is ~70)
    A_arch() {
      const g = G(), R = 0.92; dais(g, R);
      const P = [[-0.66, 0.16], [0.16, -0.66]];
      for (const [x, z] of P) { slab(g, 0.13, 6, 0.13, graphite, x, 8, z, 0.015); slab(g, 0.09, 86, 0.09, white, x, 14, z, 0.02); slab(g, 0.03, 70, 0.095, mint, x + 0.0, 20, z, 0.004); }
      const dx = P[1][0] - P[0][0], dz = P[1][1] - P[0][1], L = Math.hypot(dx, dz), mx = (P[0][0] + P[1][0]) / 2, mz = (P[0][1] + P[1][1]) / 2, rot = Math.atan2(-dz, dx);
      const bar = cbox(L + 0.16, px(9), 0.15, 0.02, white); bar.rotation.y = rot; g.add(at(bar, mx, px(104), mz));
      const strip = cbox(L - 0.06, px(1.2), 0.07, 0.003, mintHi); strip.rotation.y = rot; g.add(at(strip, mx, px(99), mz));
      const sheet = new T.Mesh(new T.PlaneGeometry(L - 0.1, px(90)), trans(MINT, 0.12)); sheet.rotation.y = rot; g.add(at(sheet, mx + 0.1, px(54), mz + 0.1));   // the light falling from the bar
      const sheet2 = new T.Mesh(new T.PlaneGeometry(L - 0.3, px(90)), trans('#b8ffe4', 0.08)); sheet2.rotation.y = rot; g.add(at(sheet2, mx + 0.22, px(54), mz + 0.22));
      plus(g, 0.16, 0.05, mintHi, mx + 0.08, px(104), mz + 0.08, true).rotation.y = Math.PI / 4;   // the PLUS on the bar's face
      const scr = heartScreen(0.24, 0.16); scr.rotation.y = Math.PI / 4; g.add(at(scr, P[1][0] + 0.07, px(62), P[1][1] + 0.07));   // a heartbeat screen on the right post
      motes(g, 14, 0.5, 14, 86, 11);
      return { g };
    },
    // B: the old cabinet kept and reworked, at the back of the dais, three short emitter posts at the dais's sides
    B_kiosk() {
      const g = G(), R = 0.92; dais(g, R);
      const k = G(); k.position.set(-0.34, 0, -0.34); k.rotation.y = Math.PI / 4; g.add(k);   // the kiosk, facing the camera's corner
      slab(k, 0.62, 4, 0.48, graphite, 0, 8, 0, 0.015); slab(k, 0.58, 58, 0.44, white, 0, 12, 0, 0.035); slab(k, 0.62, 4, 0.48, steelDk, 0, 70, 0, 0.02);
      slab(k, 0.44, 32, 0.04, graphite, 0, 24, 0.22, 0.01);
      const scr = heartScreen(0.38, 0.27); k.add(at(scr, 0, px(40), 0.245));
      slab(k, 0.5, 3, 0.02, mint, 0, 20, 0.222, 0.003);
      const box = G(); slab(box, 0.3, 18, 0.1, white, 0, 0, 0, 0.02); plus(box, 0.2, 0.06, mintHi, 0, px(9), 0.055, true); plus(box, 0.2, 0.06, mintHi, 0.155, px(9), 0, true).rotation.y = Math.PI / 2;
      k.add(at(box, 0, px(74), 0));   // the lit PLUS box on its roof
      cylY(k, 0.03, 0.03, 4, steelDk, 0.22, 66, 0.2, 10); k.add(at(new T.Mesh(new T.SphereGeometry(0.03, 10, 8), mint), 0.22, px(71), 0.2));
      for (const a of [30, 150, 270].map(d => (d + 45) * PI / 180)) {   // three short emitter posts round the dais, lit on the side that faces in
        const x = Math.sin(a) * 0.74, z = Math.cos(a) * 0.74; if (x < -0.3 && z < -0.3) continue;
        slab(g, 0.1, 30, 0.1, white, x, 8, z, 0.015); slab(g, 0.12, 4, 0.12, steelDk, x, 38, z, 0.012);
        const tip = new T.Mesh(new T.OctahedronGeometry(0.04), mintHi); tip.scale.y = 1.5; g.add(at(tip, x, px(47), z));
      }
      const col1 = cyl(0.42, 0.5, px(60), trans(MINT, 0.1), 6); g.add(at(col1, 0.12, px(38), 0.12));
      motes(g, 12, 0.45, 12, 70, 5);
      return { g };
    },
    // C: a ring of light held out over the dais by one curved arm from a pylon at the back; a cone of light from it
    C_halo() {
      const g = G(), R = 0.92; dais(g, R);
      const px0 = -0.64, pz0 = 0.26;   // (the pylon at the dais's left side, so the ring hangs clear of it over the middle)
      slab(g, 0.2, 8, 0.2, graphite, px0, 8, pz0, 0.02); slab(g, 0.14, 112, 0.14, white, px0, 16, pz0, 0.03); slab(g, 0.145, 90, 0.04, mint, px0, 24, pz0 + 0.0, 0.004);
      const scr = heartScreen(0.2, 0.14); scr.rotation.y = 0; g.add(at(scr, px0, px(60), pz0 + 0.075));
      g.add(tube([[px0, px(124), pz0], [px0 + 0.12, px(132), pz0 - 0.05], [-0.28, px(130), 0.12], [-0.08, px(122), 0.03], [0, px(112), 0]], 0.034, white));   // the arm, over to the ring's middle
      g.add(at(new T.Mesh(new T.SphereGeometry(0.05, 12, 10), mintHi), 0, px(110), 0));   // the arm's lamp at the ring's heart
      const ring = flat(torus(0.46, 0.03, mintHi, 48)); g.add(at(ring, 0, px(104), 0)); g.add(at(flat(torus(0.46, 0.06, trans(MINT, 0.3), 48)), 0, px(104), 0));
      g.add(at(flat(torus(0.34, 0.012, mint, 40)), 0, px(98), 0));
      for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; g.add(tube([[0, px(112), 0], [Math.cos(a) * 0.46, px(104), Math.sin(a) * 0.46]], 0.01, white)); }   // three spokes holding the ring
      const cone = cyl(0.46, 0.72, px(94), trans(MINT, 0.1), 32); g.add(at(cone, 0, px(56), 0));
      const cone2 = cyl(0.3, 0.46, px(94), trans('#b8ffe4', 0.07), 32); g.add(at(cone2, 0, px(56), 0));
      motes(g, 16, 0.5, 12, 96, 3);
      return { g };
    },
  };
  PROPS.healbay = { variants: Object.keys(BUILD), canvas: [440, 520], exposure: 1.0, build(name) { const o = BUILD[name](); return { g: o.g, marks: {} }; } };
}
