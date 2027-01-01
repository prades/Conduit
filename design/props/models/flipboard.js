// THE BOARD: the Circuit's flip board on the Main Hallway's wall (docs/QUEST-LINE.md, Chapter 1; the owner, 2027-01-01, of three drawn looks: "I like the second one more", B; design/story/board-drafts.jpg): an old
// station's board in a dark steel case with gold rails, a six-sided clock on its top edge, two feet. Its face and the clock's hands change (the flaps turning, a WIN, your own hand's writing, the time), so the 3D view
// draws those (view3d/flipboard.js) on what is here; the 2D game's sprite, baked, has a plain face of its own. Sizes: the agent's, PROVISIONAL.
//   flipboard   4.2 tiles along the wall, its back on it (z -0.24), its front +z
//   PROPS.flipboard.make(bake)   { g, in: the group all of it is laid out in, at: { face, clock } } (the view's: where its own pieces go, in `in`'s measure)
(function () {
  const S = STY, K = 0.86, W = 4.5, H = 2.6, Y0 = 0.42, Z = -0.24 / K;   // (the draft's own measure, K to a tile)
  function make(bake) {
    const g = G(), q = G(); q.scale.setScalar(K); q.position.z = Z * K; g.add(q);
    const gold = S.std('#d9a640', 0.3, 0.4), steel = S.std('#28323c', 0.25, 0.5), steelL = S.std('#45525f', 0.3, 0.45);
    const box = (w, h, d, m, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); q.add(b); return b; }, my = Y0 + H / 2, cx = 0.25, cy = Y0 + H - 0.02;
    box(W + 0.34, H + 0.3, 0.34, steel, 0, my, 0.17);
    for (const s of [-1, 1]) { box(W + 0.44, 0.07, 0.42, steelL, 0, my + s * (H / 2 + 0.16), 0.21); box(0.07, H + 0.36, 0.42, gold, s * (W / 2 + 0.2), my, 0.21); box(0.14, Y0 + 0.1, 0.2, steelL, s * 1.7, (Y0 + 0.1) / 2, 0.1); }
    const c = new T.CylinderGeometry(0.4, 0.4, 0.2, 6); c.rotateX(PI / 2); const cm = new T.Mesh(c, gold); cm.position.set(cx, cy, 0.3); q.add(cm);
    if (bake) { const flat = h => new T.MeshBasicMaterial({ color: h }), fh = H / 9.85; box(W, H, 0.01, flat('#151d25'), 0, my, 0.345); box(W, H * 0.125, 0.012, flat('#f2b632'), 0, Y0 + H * 0.9375, 0.35);
      for (let i = 0; i < 7; i++) box(0.9 + (i * 37 % 11) * 0.16, 0.13, 0.01, flat(i < 3 ? '#f2b632' : '#eef2f4'), -W / 2 + 0.75 + (0.9 + (i * 37 % 11) * 0.16) / 2, Y0 + H * 0.875 - (i + 1.5) * fh, 0.355); const f = new T.CylinderGeometry(0.34, 0.34, 0.02, 6); f.rotateX(PI / 2); const m = new T.Mesh(f, flat('#fbf7ea')); m.position.set(cx, cy, 0.41); q.add(m); box(0.035, 0.22, 0.01, flat('#10161c'), cx, cy + 0.1, 0.425); box(0.16, 0.035, 0.01, flat('#10161c'), cx + 0.07, cy, 0.425); }
    return { g, in: q, at: { face: { w: W, h: H, y: my, z: 0.345 }, clock: { x: cx, y: cy, z: 0.404, r: 0.35 } } };
  }
  // (in the 3D view the view's own module stands the whole of it, so it can be left out while the camera is behind its wall: nothing here)
  PROPS.flipboard = { variants: ['flipboard'], canvas: [700, 600], exposure: 1.0, make, build() { const baking = typeof window !== 'undefined' && window.__bake && !window.__render; return { g: baking ? make(true).g : G() }; } };
})();
