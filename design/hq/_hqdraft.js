// DRAFT: THE CORPORATE HEADQUARTERS' NEW PIECES (docs/CORPORATE-HQ.md §4). The agent's draft, for the owner to approve; NOT in the game.
// The owner, 2026-12-13: "Sleek tech HQ" (glass, white and light wood, clean lines, big logo walls); the Main Hallway a "Showcase gallery" (display cases and screens lined
// neatly along both walls, nothing in the middle: card displays, follower statues, screens); the whole hexagon floor restyled; a plaza garden in the arena's place (a fountain,
// lawns and trees, benches and paths). The name and logo: "Decide later": the logo here is a plain placeholder shape, no name.
//
// Kept OUT of design/props/models/ on purpose: every .js there is globbed into dist/view3d.js (tools/view3d.js, tools/lab3d.js) and baked (design/props/bake_props.js), so a
// file there would change the game at the next stamp. This file is only spliced into a COPY of dist/view3d.js as served to the draft pictures' browser (design/hq/shots.js),
// inside the props' scope (STY, G, cbox, px, PI, T, PROPS, FORMS, FORMS2), where it registers PROPS.hqdraft like any family there.
//
// Every piece's front is +z, long along x, in tiles (a wall is px(122) tall). Every size, colour and look is the agent's, provisional.
//   case.card / case.pack / case.statue   a glass display case on a white plinth with a light-wood band: a framed card, booster packs, or a small statue inside, lit from above
//   screen.match / screen.rank            a wall screen in a slim white frame over a light-wood ledge (a match: two forms and their bars; rankings: rows of forms and bars, no names)
//   totem.match / totem.rank              the same screen on a white stand, lit on both faces (for a row whose front the camera does not see)
//   plinth.<form>                         a low white plinth, a light-wood top, and a statue of a follower's form (the game's own model) in bronze
//   cardwall:<w>                          a tall display wall, light-wood faces both sides, framed rare cards (the game's attack card art) in rows, each lit
//   logo:<w>                              a logo wall: light-wood slats the full wall height, the placeholder logo (a hexagon ring round a lit hexagon) in its middle
//   glass:<w>                             a glass partition in a slim steel frame
//   table                                 a low glass display table on a light-wood base, cards laid out under the glass
//   bench:<w>                             a light-wood slatted bench on white legs
//   planter:<w>                           a white planter box with a clipped hedge
//   hedge:<w>                             a clipped hedge
//   tree                                  a low-poly tree in a round stone bed
//   fountain                              a round fountain: a stone basin, water, a two-tier centre with jets
//   pool:<w>x<d>                          a long reflecting pool: a stone kerb, still water, a row of low jets
//   lamp                                  a slim garden light
//   ground:<key>                          a plaza's ground (lawns, paths, beds), from window.__HQ_GROUND[key]: { rects: [[x0, z0, x1, z1, kind]], segs: [[xa, za, xb, zb, width, kind]],
//                                         discs: [[x, z, r, kind]], at: [x, z] } in the room's tiles, the piece standing at `at`
(function () {
  if (typeof PROPS === 'undefined' || typeof STY === 'undefined') return;
  const S = STY, mt = S.mat, WH = px(122);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const BX = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
  const CY = (r1, r2, h, m, n) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, n || 24), m);
  const noInk = o => { o.traverse(q => { q.userData.noInk = true; }); return o; };
  // the sleek HQ palette: white, light wood (oak), steel, glass, the building's cyan for light
  const C = {
    white: S.std('#f5f8f9', 0.02, 0.32), whiteDk: S.std('#dbe3e6', 0.03, 0.4), oak: S.std('#dcb88c', 0.02, 0.6), oakDk: S.std('#c39a6c', 0.02, 0.62), oakLt: S.std('#e8cda8', 0.02, 0.58),
    steel: mt.steel, graphite: mt.graphite, glass: mt.glass, glow: S.glow('#eaffff', 0.95), cyan: S.glow('#6ff2ff', 0.9), cyanDim: S.glow('#31e8ff', 0.6),
    marble: S.std('#f1eee8', 0.02, 0.45), bronze: S.std('#a8743c', 0.35, 0.5), stone: S.std('#e6e1d6', 0.02, 0.8), stoneDk: S.std('#cfc8b9', 0.02, 0.85), paving: S.std('#ece7dd', 0.02, 0.85),
    grass: S.std('#7fb565', 0.0, 0.95), grassDk: S.std('#6aa456', 0.0, 0.95), hedge: S.std('#4f8f4a', 0.0, 0.9), leaf: S.std('#5f9f55', 0.0, 0.9), leafLt: S.std('#78b866', 0.0, 0.9), bark: S.std('#8a6a4a', 0.0, 0.9),
    water: new T.MeshStandardMaterial({ color: S.col('#5fc4dc'), metalness: 0.1, roughness: 0.08, transparent: true, opacity: 0.88 }), waterLt: S.glow('#bff4ff', 0.8), soil: S.std('#6b5a48', 0.0, 0.95),
  };
  C.water.envMapIntensity = 1.0;
  C.caseGlass = new T.MeshStandardMaterial({ color: S.col('#e6f6ff'), transparent: true, opacity: 0.12, metalness: 0, roughness: 0.05, depthWrite: false });
  const DRAFT = '#hqdraft';   // (every piece carries it in userData: the agent's draft)
  // pictures: the game's own (attack card art, the catalog's form portraits)
  const tex = src => { const t = new T.TextureLoader().load(src); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  const CARDS = ['maw_chomp', 'embercowl_hexfire', 'coralcrab_stake_ring', 'rimestar_icicle_volley', 'voidstar_maelstrom', 'thunderhead_static_vortex', 'quillstone_ember_slash', 'mimic_rift_impale', 'thermite_magma_vent', 'electroskink_zigzag_dash', 'blightspider_venom_bite', 'jellyram_wobble_slam', 'igloo_skate_charge', 'hammerslug_blade_roll', 'sundew_sweet_scent', 'staticorb_static_rush'];
  const cardMats = {}; const cardMat = i => { const n = CARDS[((i % CARDS.length) + CARDS.length) % CARDS.length]; return cardMats[n] || (cardMats[n] = new T.MeshBasicMaterial({ map: tex('img/cards/attack/' + n + '.png'), toneMapped: false })); };
  const PORTRAITS = ['maw', 'embercowl', 'coralcrab', 'rimestar', 'voidstar', 'thunderhead', 'quillstone', 'mimic', 'hornshell', 'thermite', 'igloo', 'jellyram'];
  // a screen's picture, drawn on a canvas: the match (two forms, VS as a shape, their bars) or the rankings (rows: a form, a bar; no names)
  function screenTex(kind, seed) {
    const W = 512, H = 288, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    const imgs = []; const n = kind === 'match' ? 2 : 4;
    const draw = () => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0e2a3a'); gr.addColorStop(1, '#123f55'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(49,232,255,0.9)'; g.fillRect(0, 0, W, 10);
      if (kind === 'match') {
        for (let i = 0; i < 2; i++) { const x = i ? W - 200 : 40, y = 46; g.fillStyle = '#0a1a24'; g.fillRect(x - 4, y - 4, 168, 168); if (imgs[i] && imgs[i].complete && imgs[i].naturalWidth) g.drawImage(imgs[i], x, y, 160, 160); g.fillStyle = '#21384a'; g.fillRect(x, 226, 160, 18); g.fillStyle = i ? '#ff6a5a' : '#19e6c1'; g.fillRect(x, 226, 160 * (i ? 0.42 : 0.78), 18); }
        g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(W / 2 - 26, 110); g.lineTo(W / 2, 160); g.lineTo(W / 2 + 26, 110); g.lineTo(W / 2 + 14, 110); g.lineTo(W / 2, 138); g.lineTo(W / 2 - 14, 110); g.closePath(); g.fill();
      } else {
        for (let i = 0; i < 4; i++) { const y = 30 + i * 62; g.fillStyle = i % 2 ? '#15334a' : '#1a3e57'; g.fillRect(24, y, W - 48, 54); g.fillStyle = ['#ffd36a', '#d9e4ea', '#d9a66a', '#7fa8bd'][i]; g.beginPath(); g.arc(52, y + 27, 14, 0, Math.PI * 2); g.fill();
          if (imgs[i] && imgs[i].complete && imgs[i].naturalWidth) g.drawImage(imgs[i], 80, y + 3, 48, 48); g.fillStyle = '#21384a'; g.fillRect(146, y + 20, W - 200, 14); g.fillStyle = '#31e8ff'; g.fillRect(146, y + 20, (W - 200) * (0.92 - i * 0.17), 14); }
      }
      t.needsUpdate = true;
    };
    for (let i = 0; i < n; i++) { const im = new Image(); im.onload = draw; im.src = 'img/catalog/form-' + PORTRAITS[(seed + i * 3) % PORTRAITS.length] + '.jpg'; imgs.push(im); }
    draw(); return new T.MeshBasicMaterial({ map: t, toneMapped: false });
  }
  // a framed card, facing +z, its foot at 0: a white frame, the picture, a lit spot over it
  function framedCard(i, h) { const g = G(), w = h * 450 / 630; g.add(at(cbox(w + 0.06, h + 0.06, 0.03, 0.008, C.white), 0, h / 2, 0)); const p = new T.Mesh(new T.PlaneGeometry(w, h), cardMat(i)); p.userData.noInk = true; g.add(at(p, 0, h / 2, 0.017)); return g; }
  // a follower's form as a statue in bronze (the game's own model: design/evolutions), stood on 0 and scaled to `h` tall
  const statueCache = {};
  function statue(id, h) {
    const g = G(); let B = null;
    try { const num = +id; const def = Number.isFinite(num) ? (typeof FORMS2 !== 'undefined' ? FORMS2[num] : null) : (typeof FORMS !== 'undefined' ? FORMS[id] : null); if (def) { if (typeof setElementColour === 'function') setElementColour('#ffffff'); B = def.build(); } } catch (e) { B = null; }
    if (!B) { g.add(at(cbox(0.3, h, 0.3, 0.05, C.marble), 0, h / 2, 0)); return g; }
    const drop = []; B.g.traverse(o => { if (o.isSprite || o.isLight || (o.isMesh && [].concat(o.material)[0] && [].concat(o.material)[0].transparent)) drop.push(o); if (o.userData && o.userData.ground) drop.push(o); });
    for (const o of drop) if (o.parent) o.parent.remove(o);
    B.g.traverse(o => { if (o.isMesh) { o.material = C.bronze; o.castShadow = o.receiveShadow = true; } });
    B.g.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(B.g), sz = bb.getSize(new T.Vector3()), k = h / Math.max(0.01, sz.y), w = Math.max(sz.x, sz.z) * k; const s = Math.min(k, (h * 0.95) / Math.max(0.01, sz.x, sz.z));
    const hold = G(); hold.add(B.g); B.g.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); hold.scale.setScalar(s); hold.rotation.y = 0.5; g.add(hold); return g;
  }
  // ── THE GALLERY ──
  function displayCase(what, seed) {
    const g = G(), W = 0.92, D = 0.74, base = 0.62, gh = 0.62;
    g.add(at(cbox(W, base, D, 0.02, C.white), 0, base / 2, 0));
    g.add(at(BX(W + 0.004, 0.07, D + 0.004, C.oak), 0, base - 0.12, 0));                       // the light-wood band
    g.add(at(BX(W - 0.1, 0.02, D - 0.1, C.whiteDk), 0, base + 0.01, 0));
    const gl = noInk(at(BX(W - 0.04, gh, D - 0.04, C.caseGlass), 0, base + gh / 2, 0)); gl.renderOrder = 3; g.add(gl);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(at(BX(0.025, gh, 0.025, C.steel), sx * (W / 2 - 0.03), base + gh / 2, sz * (D / 2 - 0.03)));
    g.add(at(cbox(W, 0.05, D, 0.012, C.white), 0, base + gh + 0.025, 0));                         // the lid
    g.add(at(BX(W - 0.2, 0.012, 0.04, C.cyan), 0, base + gh - 0.01, 0));                          // the light inside the lid
    if (what === 'card') { const st = framedCard(seed + 2, 0.54), sp = G(); st.rotation.x = -0.12; sp.add(st); sp.rotation.y = PI / 4; g.add(at(sp, 0, base + 0.04, -0.04)); g.add(at(BX(0.18, 0.04, 0.12, C.oak), 0, base + 0.04, 0.02)); }
    else if (what === 'pack') { const cols = ['#19e6c1', '#b36bff']; for (let i = -1; i <= 1; i++) { const p = G(), m = S.std(cols[(i + 2 + seed) % 2], 0.25, 0.7); p.add(at(BX(0.17, 0.25, 0.02, m), 0, 0.125, 0)); p.add(at(BX(0.11, 0.045, 0.004, S.glow(cols[(i + 2 + seed) % 2], 0.8)), 0, 0.15, 0.012)); p.position.set(i * 0.2, base + 0.03, -0.04 + Math.abs(i) * 0.06); p.rotation.y = -i * 0.25; p.rotation.x = -0.12; g.add(p); } }
    else if (what === 'statue') { g.add(at(CY(0.16, 0.16, 0.05, C.oak, 20), 0, base + 0.045, 0)); g.add(at(statue(STATUES[seed % STATUES.length], 0.42), 0, base + 0.07, 0)); }
    return { g };
  }
  const STATUES = ['949', '947', '927', '857', '953', '855', '940'];
  function screen(kind, seed, totem) {
    const g = G(), W = 1.7, Hs = 0.96, y = totem ? 1.05 : 1.12;
    const frame = (z, ry) => { const f = G(); f.add(at(cbox(W + 0.08, Hs + 0.08, 0.06, 0.012, C.white), 0, 0, 0)); const p = new T.Mesh(new T.PlaneGeometry(W, Hs), screenTex(kind, seed)); p.userData.noInk = true; f.add(at(p, 0, 0, 0.032)); f.add(at(BX(W * 0.6, 0.012, 0.02, C.cyanDim), 0, -Hs / 2 - 0.02, 0.03)); f.position.set(0, y, z); f.rotation.y = ry; return f; };
    if (totem) { g.add(at(cbox(0.5, 0.06, 0.5, 0.01, C.white), 0, 0.03, 0)); g.add(at(cbox(0.14, y - 0.4, 0.1, 0.02, C.white), 0, (y - 0.4) / 2 + 0.05, 0)); g.add(frame(0.035, 0)); g.add(frame(-0.035, PI)); }
    else { g.add(frame(-0.36, 0)); g.add(at(cbox(W + 0.3, 0.05, 0.22, 0.012, C.oak), 0, 0.58, -0.3)); g.add(at(BX(0.04, 0.55, 0.04, C.white), -(W + 0.3) / 2 + 0.06, 0.29, -0.3)); g.add(at(BX(0.04, 0.55, 0.04, C.white), (W + 0.3) / 2 - 0.06, 0.29, -0.3)); }
    return { g };
  }
  function plinth(form) {
    const g = G(), w = 0.86, h = 0.42;
    g.add(at(cbox(w, h, w, 0.02, C.white), 0, h / 2, 0)); g.add(at(BX(w + 0.004, 0.06, w + 0.004, C.oak), 0, h - 0.03, 0));
    g.add(at(BX(0.34, 0.008, 0.02, C.cyanDim), 0, 0.12, w / 2 + 0.002));                         // a lit name strip (blank)
    g.add(at(statue(form, 0.95), 0, h, 0)); return { g };
  }
  function cardWall(w) {
    const g = G(), H = WH * 0.92, D = 0.16;
    g.add(at(cbox(w, H, D, 0.015, C.oak), 0, H / 2, 0)); g.add(at(BX(w + 0.02, 0.08, D + 0.02, C.white), 0, 0.04, 0)); g.add(at(BX(w + 0.02, 0.05, D + 0.02, C.white), 0, H, 0));
    const cols = Math.max(1, Math.round(w / 0.55)), rows = 2, ch = 0.4, gap = w / cols; let i = (w * 7) | 0;
    for (const side of [1, -1]) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const f = framedCard(i++, ch); f.position.set(-w / 2 + gap * (c + 0.5), 0.42 + r * 0.56, side * (D / 2 + 0.01)); if (side < 0) f.rotation.y = PI; g.add(f);
      g.add(at(BX(0.18, 0.01, 0.03, C.glow), -w / 2 + gap * (c + 0.5), 0.42 + r * 0.56 + ch + 0.07, side * (D / 2 + 0.02))); }
    return { g };
  }
  function hexShape(r) { const s = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6, x = Math.sin(a) * r, y = Math.cos(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); return s; }
  function logoWall(w) {
    const g = G(), H = WH * 0.98, D = 0.12, n = Math.round(w / 0.16);
    g.add(at(BX(w, H, 0.04, C.oakDk), 0, H / 2, -D / 2));
    for (let i = 0; i < n; i++) g.add(at(BX(w / n * 0.72, H - 0.04, 0.06, i % 3 === 1 ? C.oakLt : C.oak), -w / 2 + (i + 0.5) * w / n, H / 2, -0.01));
    g.add(at(BX(w, 0.04, D + 0.02, C.white), 0, H, -0.02)); g.add(at(BX(w, 0.04, D + 0.02, C.white), 0, 0.02, -0.02));
    // the placeholder logo: a white hexagon ring round a lit hexagon, nothing written
    const R = Math.min(0.55, H * 0.33), ring = hexShape(R); ring.holes.push(hexShape(R * 0.78));
    const rg = new T.ExtrudeGeometry(ring, { depth: 0.05, bevelEnabled: false }); const rm = new T.Mesh(rg, C.white); rm.position.set(0, H * 0.55, 0.03); g.add(rm);
    const cm = new T.Mesh(new T.ExtrudeGeometry(hexShape(R * 0.5), { depth: 0.03, bevelEnabled: false }), C.cyan); cm.position.set(0, H * 0.55, 0.035); cm.userData.noInk = true; g.add(cm);
    g.add(at(BX(w * 0.5, 0.02, 0.02, C.glow), 0, H * 0.55 - R - 0.12, 0.05));
    return { g };
  }
  function glassWall(w) { const g = G(), H = WH * 0.9; const gl = noInk(at(BX(w, H - 0.08, 0.03, C.glass), 0, H / 2, 0)); gl.renderOrder = 3; g.add(gl); g.add(at(BX(w, 0.05, 0.07, C.steel), 0, 0.025, 0)); g.add(at(BX(w, 0.04, 0.07, C.steel), 0, H, 0));
    for (let x = -w / 2; x <= w / 2 + 1e-6; x += w / Math.max(1, Math.round(w / 1.2))) g.add(at(BX(0.03, H, 0.05, C.steel), x, H / 2, 0)); return { g }; }
  function glassTable() { const g = G(), W = 1.5, D = 0.9, h = 0.5;
    g.add(at(cbox(W - 0.2, h - 0.08, D - 0.2, 0.02, C.oak), 0, (h - 0.08) / 2, 0)); g.add(at(BX(W - 0.1, 0.03, D - 0.1, C.white), 0, h - 0.08, 0));
    for (let i = 0; i < 3; i++) { const f = framedCard(i * 5 + 3, 0.42); f.rotation.x = -PI / 2; f.position.set(-0.42 + i * 0.42, h - 0.06, 0.2); g.add(f); }
    const top = noInk(at(BX(W, 0.03, D, C.glass), 0, h + 0.02, 0)); top.renderOrder = 3; g.add(top); g.add(at(BX(W, 0.012, 0.02, C.cyanDim), 0, h - 0.05, D / 2 - 0.04)); return { g }; }
  // ── THE PLAZA ──
  function bench(w) { const g = G(); for (let i = 0; i < 4; i++) g.add(at(cbox(w, 0.04, 0.09, 0.01, C.oak), 0, 0.38, -0.17 + i * 0.11)); for (const sx of [-1, 1]) g.add(at(cbox(0.08, 0.36, 0.44, 0.01, C.white), sx * (w / 2 - 0.12), 0.18, 0)); return { g }; }
  function hedge(w, d, h) { const g = G(); g.add(at(cbox(w, h, d, 0.05, C.hedge), 0, h / 2, 0)); return { g }; }
  function planter(w) { const g = G(); g.add(at(cbox(w, 0.42, 0.6, 0.02, C.white), 0, 0.21, 0)); g.add(at(BX(w + 0.004, 0.05, 0.604, C.oak), 0, 0.38, 0)); g.add(at(cbox(w - 0.12, 0.34, 0.46, 0.05, C.hedge), 0, 0.55, 0)); return { g }; }
  function tree(seed) { const g = G(); let s = seed * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    g.add(at(CY(0.62, 0.66, 0.12, C.stone, 6), 0, 0.06, 0)); g.add(at(CY(0.54, 0.54, 0.02, C.soil, 6), 0, 0.12, 0));
    g.add(at(CY(0.07, 0.1, 1.1, C.bark, 7), 0, 0.65, 0));
    const crowns = [[0, 1.55, 0, 0.62], [0.22, 1.35, 0.12, 0.44], [-0.2, 1.4, -0.1, 0.46], [0.05, 1.95, 0.02, 0.4]];
    for (const [x, y, z, rr] of crowns) { const m = new T.Mesh(new T.IcosahedronGeometry(rr * (0.9 + r() * 0.2), 0), r() > 0.5 ? C.leaf : C.leafLt); m.position.set(x, y, z); m.rotation.set(r() * 3, r() * 3, r() * 3); g.add(m); }
    return { g }; }
  function fountain() { const g = G(), R = 1.9;
    g.add(at(CY(R + 0.14, R + 0.18, 0.4, C.stone, 32), 0, 0.2, 0)); const w = at(CY(R - 0.06, R - 0.06, 0.02, C.water, 32), 0, 0.405, 0); w.userData.noInk = true; g.add(w);
    const rim = at(new T.Mesh(new T.TorusGeometry(R + 0.06, 0.08, 6, 40), C.white), 0, 0.42, 0); rim.rotation.x = PI / 2; g.add(rim);
    g.add(at(CY(0.32, 0.42, 0.7, C.white, 16), 0, 0.6, 0)); g.add(at(CY(0.95, 0.55, 0.16, C.white, 24), 0, 0.98, 0)); const w2 = at(CY(0.88, 0.88, 0.02, C.water, 24), 0, 1.07, 0); w2.userData.noInk = true; g.add(w2);
    g.add(at(CY(0.12, 0.16, 0.5, C.white, 12), 0, 1.3, 0)); g.add(at(CY(0.42, 0.22, 0.1, C.white, 16), 0, 1.58, 0));
    const jet = (x, z, h, r) => { const j = at(CY(r * 0.4, r, h, C.waterLt, 8), x, 0.41 + h / 2, z); j.userData.noInk = true; g.add(j); };
    jet(0, 0, 0.55, 0.06); g.children[g.children.length - 1].position.y = 1.9;
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; jet(Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0.5, 0.05); }
    for (let i = 0; i < 3; i++) { const ring = new T.Mesh(new T.TorusGeometry(0.5 + i * 0.4, 0.015, 4, 32), C.waterLt); ring.rotation.x = PI / 2; ring.position.y = 0.42; ring.userData.noInk = true; g.add(ring); }
    return { g }; }
  function pool(w, d) { const g = G(), k = 0.22;
    g.add(at(cbox(w + 2 * k, 0.22, d + 2 * k, 0.02, C.stone), 0, 0.11, 0)); const wa = at(BX(w, 0.02, d, C.water), 0, 0.215, 0); wa.userData.noInk = true; g.add(wa);
    g.add(at(BX(w + 2 * k + 0.01, 0.03, 0.04, C.white), 0, 0.235, d / 2 + k - 0.02)); g.add(at(BX(w + 2 * k + 0.01, 0.03, 0.04, C.white), 0, 0.235, -d / 2 - k + 0.02));
    const n = Math.max(2, Math.floor(w / 2.4)); for (let i = 0; i < n; i++) { const j = at(CY(0.02, 0.05, 0.4, C.waterLt, 8), -w / 2 + (i + 0.5) * w / n, 0.42, 0); j.userData.noInk = true; g.add(j); const r = new T.Mesh(new T.TorusGeometry(0.2, 0.012, 4, 20), C.waterLt); r.rotation.x = PI / 2; r.position.set(j.position.x, 0.23, 0); r.userData.noInk = true; g.add(r); }
    return { g }; }
  function lamp() { const g = G(); g.add(at(CY(0.09, 0.11, 0.06, C.graphite, 10), 0, 0.03, 0)); g.add(at(CY(0.03, 0.03, 1.5, C.white, 8), 0, 0.78, 0)); g.add(at(cbox(0.2, 0.06, 0.2, 0.01, C.white), 0, 1.56, 0)); const l = at(BX(0.16, 0.02, 0.16, C.glow), 0, 1.525, 0); l.userData.noInk = true; g.add(l); return { g }; }
  function ground(key) { const g = G(), spec = (typeof window !== 'undefined' && window.__HQ_GROUND && window.__HQ_GROUND[key]) || { rects: [], discs: [] };
    const [ox, oz] = spec.at || [0, 0];
    const M = { lawn: [C.grass, 0.06], lawn2: [C.grassDk, 0.064], path: [C.paving, 0.075], bed: [C.soil, 0.07], kerb: [C.stoneDk, 0.09], deck: [C.oak, 0.085] };
    for (const [x0, z0, x1, z1, kind] of spec.rects || []) { const [m, h] = M[kind] || M.lawn; const b = BX(Math.abs(x1 - x0), h, Math.abs(z1 - z0), m); b.position.set((x0 + x1) / 2 - ox, h / 2, (z0 + z1) / 2 - oz); b.receiveShadow = true; g.add(b); }
    for (const [xa, za, xb, zb, w, kind] of spec.segs || []) { const [m, h] = M[kind] || M.path, L = Math.hypot(xb - xa, zb - za); const b = BX(L, h - 0.002, w, m); b.position.set((xa + xb) / 2 - ox, (h - 0.002) / 2, (za + zb) / 2 - oz); b.rotation.y = Math.atan2(-(zb - za), xb - xa); b.receiveShadow = true; g.add(b); }
    for (const [x, z, r, kind] of spec.discs || []) { const [m, h] = M[kind] || M.path; const d = CY(r, r, h + 0.004, m, 40); d.position.set(x - ox, (h + 0.004) / 2, z - oz); d.receiveShadow = true; g.add(d); }
    return { g }; }
  const VARIANTS = ['case.card', 'case.pack', 'case.statue', 'screen.match', 'screen.rank', 'totem.match', 'totem.rank', 'table', 'tree', 'fountain', 'lamp'];
  PROPS.hqdraft = { variants: VARIANTS, canvas: [900, 600], exposure: 0.85, draft: DRAFT, build(name) {
    const [head, arg] = String(name).split(':'), seed = (String(name).length * 7 + (arg ? parseFloat(arg) * 13 : 0)) | 0, num = arg ? parseFloat(arg) : 0;
    let out;
    if (head.startsWith('case.')) out = displayCase(head.slice(5), seed + (arg ? +arg : 0));
    else if (head.startsWith('screen.')) out = screen(head.slice(7), seed + (arg ? +arg : 0), false);
    else if (head.startsWith('totem.')) out = screen(head.slice(6), seed + (arg ? +arg : 0), true);
    else if (head === 'plinth') out = plinth(arg);
    else if (head === 'cardwall') out = cardWall(num || 2);
    else if (head === 'logo') out = logoWall(num || 4);
    else if (head === 'glass') out = glassWall(num || 2);
    else if (head === 'table') out = glassTable();
    else if (head === 'bench') out = bench(num || 1.6);
    else if (head === 'planter') out = planter(num || 2);
    else if (head === 'hedge') { const [w, d, h] = String(arg || '2x0.5x0.6').split('x').map(Number); out = hedge(w, d || 0.5, h || 0.6); }
    else if (head === 'tree') out = tree(num || 1);
    else if (head === 'fountain') out = fountain();
    else if (head === 'pool') { const [w, d] = String(arg || '12x2').split('x').map(Number); out = pool(w, d); }
    else if (head === 'lamp') out = lamp();
    else if (head === 'ground') out = ground(arg);
    else throw new Error('hqdraft: unknown piece ' + name);
    out.g.userData.draft = DRAFT; return out;
  } };
})();
