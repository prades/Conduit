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
  try { window.__HQ_FORMS = { f2: typeof FORMS2 !== 'undefined' ? Object.keys(FORMS2) : null, f: typeof FORMS !== 'undefined' ? Object.keys(FORMS) : null }; } catch (e) {}
  const S = STY, mt = S.mat, WH = px(122);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const BX = (w, h, d, m) => new T.Mesh(new T.BoxGeometry(w, h, d), m);
  const CY = (r1, r2, h, m, n) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, n || 24), m);
  const noInk = o => { o.traverse(q => { q.userData.noInk = true; }); return o; };
  // the sleek HQ palette: white, light wood (oak), steel, glass, the building's cyan for light
  const C = {
    white: S.std('#f5f8f9', 0.02, 0.32), whiteDk: S.std('#dbe3e6', 0.03, 0.4), oak: S.std('#dcb88c', 0.02, 0.6), oakDk: S.std('#c39a6c', 0.02, 0.62), oakLt: S.std('#e8cda8', 0.02, 0.58),
    steel: mt.steel, graphite: mt.graphite, glass: mt.glass, glow: S.glow('#eaffff', 0.95), cyan: S.glow('#6ff2ff', 0.9), cyanDim: S.glow('#31e8ff', 0.6),
    marble: S.std('#f1eee8', 0.02, 0.45), bronze: S.std('#a8743c', 0.35, 0.5), bronze2: S.std('#9a6a36', 0.55, 0.32), stone: S.std('#e6e1d6', 0.02, 0.8), stoneDk: S.std('#cfc8b9', 0.02, 0.85), paving: S.std('#ece7dd', 0.02, 0.85),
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
  function screenTex(kind, seed, k) {
    k = k || 1; const W = 512, H = 288, c = document.createElement('canvas'); c.width = W * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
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
  function statue(id, h, own) {
    const g = G(); let B = null;
    try { const num = +id; const def = Number.isFinite(num) ? (typeof FORMS2 !== 'undefined' ? FORMS2[num] : null) : (typeof FORMS !== 'undefined' ? FORMS[id] : null); if (def) { if (typeof setElementColour === 'function') setElementColour('#ffffff'); B = def.build(); } else (window.__HQ_ERR = window.__HQ_ERR || []).push(id + ': no such form'); } catch (e) { B = null; (window.__HQ_ERR = window.__HQ_ERR || []).push(id + ': ' + e.message); }
    if (!B) { g.add(at(cbox(0.3, h, 0.3, 0.05, C.marble), 0, h / 2, 0)); return g; }
    const drop = []; B.g.traverse(o => { if (o.isSprite || o.isLight || (o.isMesh && [].concat(o.material)[0] && [].concat(o.material)[0].transparent)) drop.push(o); if (o.userData && o.userData.ground) drop.push(o); });
    for (const o of drop) if (o.parent) o.parent.remove(o);
    B.g.traverse(o => { if (o.isMesh) { if (!own) o.material = C.bronze; o.castShadow = o.receiveShadow = true; } });   // (own: in its own colours, a painted figure: round 2)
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
    const M = { stone: [STONE2, 0.08], dark: [C.stoneDk, 0.092], lawn: [C.grass, 0.06], lawn2: [C.grassDk, 0.064], path: [C.paving, 0.075], bed: [C.soil, 0.07], kerb: [C.stoneDk, 0.09], deck: [C.oak, 0.085],
      // round 3: water, pebbles, a raised boardwalk, an island, a rug, a gravel band; spec.low: an inlay in a floor, every height a third
      pebble: [R3.pebble, 0.072], water: [C.water, 0.086], dwater: [R3.dwater, 0.086], deck2: [C.oak, 0.11], island: [R3.sand, 0.1], rug: [R3.rug, 0.03], gravel: [R3.sand, 0.07], oakLt: [C.oakLt, 0.08] };
    if (spec.low) for (const k of Object.keys(M)) M[k] = [M[k][0], M[k][1] / 3];
    for (const [x0, z0, x1, z1, kind] of spec.rects || []) { const [m, h] = M[kind] || M.lawn; const b = BX(Math.abs(x1 - x0), h, Math.abs(z1 - z0), m); b.position.set((x0 + x1) / 2 - ox, h / 2, (z0 + z1) / 2 - oz); b.receiveShadow = true; g.add(b); }
    for (const [xa, za, xb, zb, w, kind] of spec.segs || []) { const [m, h] = M[kind] || M.path, L = Math.hypot(xb - xa, zb - za); const b = BX(L, h - 0.002, w, m); b.position.set((xa + xb) / 2 - ox, (h - 0.002) / 2, (za + zb) / 2 - oz); b.rotation.y = Math.atan2(-(zb - za), xb - xa); b.receiveShadow = true; g.add(b); }
    for (const [x, z, r, kind] of spec.discs || []) { const [m, h] = M[kind] || M.path; const d = CY(r, r, h + 0.004, m, 40); d.position.set(x - ox, (h + 0.004) / 2, z - oz); d.receiveShadow = true; g.add(d); }
    g.traverse(o => { if (o.isMesh && (o.material === C.water || o.material === R3.dwater || spec.noInk)) o.userData.noInk = true; });
    return { g }; }
  // ── ROUND 2 (docs/CORPORATE-HQ.md §7; the owner, 2026-12-13: "Think larger displays", "Taller features, I should feel small"): pieces at the scale of a real headquarters' lobby and
  // plaza (§6), the player's cube about a tile tall. Every size the agent's, provisional.
  //   giant:<form>:<h>:<mat>       a giant statue of a follower's form, h tiles tall, on a stone plinth with a lit ring (mat: bronze or stone)
  //   monument:<form>:<h>          the same on a stepped three-tier plinth, for the middle of a plaza
  //   atrium:<w>:<h>               a double-height wall: light wood to the first storey, a mezzanine with a glass balustrade, wall-sized screens above it, a lit cornice
  //   led:<w>x<h>                  a wall-sized screen standing on a white base (a match on it)
  //   bigcards:<w>x<h>             a full-height card wall: light wood, huge framed cards in rows, each lit
  //   champion:<form>              a hall-of-champions bay: a white plinth, a larger-than-life bronze statue, a tall glass fin behind with a lit band
  //   bannerpole:<h>               a tall white pole with a long hanging banner (the placeholder logo, nothing written)
  //   facade:<w>:<h>:<gap>         the building's glass front, storeys of tinted glass in white frames, a gap at <gap> (tiles from its middle) for a door; the logo high on it
  //   canopy:<w>x<d>:<h>           a thin white entry canopy at h tiles on four slim columns, light wood under it, downlights
  //   pilotis:<w>x<d>:<h>          the building's upper storeys carried out over the walk on tall slim columns (a deep slab from h to the top)
  //   talltree:<seed>:<h>          a tall tree (a long trunk, a broad crown), in a round stone bed
  //   mast:<h>                     a tall lighting mast
  //   waterwall:<w>:<h>            a tall stone wall with a sheet of water down its face into a long basin
  //   terrace:<w>x<d>x<h>          a raised lawn with a stone retaining edge
  //   steps:<w>x<n>x<rise>x<run>   a flight of wide stone steps going up toward the piece's back
  //   cardfan:<h>                  a monumental hand of three giant cards fanned on a stepped hexagonal base
  function canvasMat(w, h, paint, opts) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return new T.MeshBasicMaterial(Object.assign({ map: t, toneMapped: false }, opts || {})); }
  const STONE2 = S.std('#d9d3c6', 0.02, 0.75), WOOD_UNDER = S.std('#e2c296', 0.02, 0.6), TINT = S.std('#9fc6d4', 0.55, 0.12), TINT2 = S.std('#b7d7e2', 0.5, 0.14);
  function giant(form, h, mat) {
    const g = G(), pw = Math.max(2.2, h * 0.55), ph = Math.max(0.7, h * 0.16);
    g.add(at(CY(pw * 0.62, pw * 0.66, 0.12, C.stoneDk, 6), 0, 0.06, 0));
    g.add(at(cbox(pw, ph, pw, 0.03, STONE2), 0, 0.12 + ph / 2, 0)); g.add(at(BX(pw + 0.01, 0.05, pw + 0.01, C.oak), 0, 0.12 + ph - 0.12, 0));
    const ring = new T.Mesh(new T.TorusGeometry(pw * 0.6, 0.03, 4, 6), C.cyan); ring.rotation.x = PI / 2; ring.position.y = 0.13; ring.userData.noInk = true; g.add(ring);
    g.add(at(BX(pw * 0.45, 0.02, 0.02, C.glow), 0, 0.12 + ph * 0.45, pw / 2 + 0.005));
    const s = statue(form, h, mat === 'own'); if (mat === 'stone') s.traverse(o => { if (o.isMesh && o.material === C.bronze) o.material = C.marble; }); s.children[0] && (s.children[0].rotation.y = 0); g.add(at(s, 0, 0.12 + ph, 0)); return { g };
  }
  function monument(form, h) {
    const g = G(); let y = 0; for (const [r, t] of [[3.0, 0.4], [2.35, 0.4], [1.7, 0.9]]) { g.add(at(CY(r, r * 1.02, t, STONE2, 6), 0, y + t / 2, 0)); y += t; }
    const ring = new T.Mesh(new T.TorusGeometry(1.72, 0.035, 4, 6), C.cyan); ring.rotation.x = PI / 2; ring.position.y = y - 0.08; ring.userData.noInk = true; g.add(ring);
    const s = statue(form, h); s.children[0] && (s.children[0].rotation.y = 0); g.add(at(s, 0, y, 0)); return { g };
  }
  function bigScreen(kind, seed, w, h) { const g = G(); g.add(at(cbox(w + 0.16, h + 0.16, 0.12, 0.02, C.white), 0, 0, 0)); const p = new T.Mesh(new T.PlaneGeometry(w, h), screenTex(kind, seed, 2)); p.userData.noInk = true; g.add(at(p, 0, 0, 0.065)); g.add(at(BX(w * 0.7, 0.03, 0.03, C.cyanDim), 0, -h / 2 - 0.05, 0.065)); return g; }
  function atrium(w, h) {
    const g = G(), D = 0.3, F1 = WH, MZ = 2.75;
    g.add(at(BX(w, h, D, C.white), 0, h / 2, -D / 2));
    const n = Math.round(w / 0.16); for (let i = 0; i < n; i++) g.add(at(BX(w / n * 0.74, F1 - 0.06, 0.05, i % 3 === 1 ? C.oakLt : C.oak), -w / 2 + (i + 0.5) * w / n, F1 / 2, 0.02));
    // the mezzanine: a slab out over the walk, its edge white, light wood under, a glass balustrade, downlights
    const md = 1.1; g.add(at(cbox(w, 0.22, md, 0.02, C.white), 0, MZ, md / 2)); g.add(at(BX(w - 0.04, 0.02, md - 0.06, WOOD_UNDER), 0, MZ - 0.12, md / 2));
    const bal = noInk(at(BX(w, 0.62, 0.03, C.glass), 0, MZ + 0.42, md - 0.02)); bal.renderOrder = 3; g.add(bal); g.add(at(BX(w, 0.04, 0.06, C.steel), 0, MZ + 0.74, md - 0.02));
    for (let x = -w / 2 + 1; x < w / 2; x += 2) g.add(at(BX(0.14, 0.01, 0.14, C.glow), x, MZ - 0.135, md * 0.55));
    // the slim fins and the wall-sized screens of the upper storey
    const sw = Math.min(3.8, (w - 2) / 3), sh = sw * 0.56, sy = MZ + 0.6 + (h - MZ - 0.9) / 2 + 0.15; const kinds = ['match', 'rank', 'match'];
    for (let i = 0; i < 3; i++) { const sc = bigScreen(kinds[i], i * 5 + 1, sw, sh); sc.position.set((i - 1) * (w / 3), sy, 0.08); g.add(sc); }
    for (let i = 0; i <= 3; i++) g.add(at(BX(0.08, h - MZ - 0.2, 0.12, C.whiteDk), -w / 2 + i * w / 3, MZ + (h - MZ) / 2, 0.06));
    g.add(at(BX(w, 0.12, D + 0.1, C.white), 0, h, -D / 2 + 0.05)); g.add(at(BX(w, 0.03, 0.03, C.cyan), 0, h - 0.1, 0.03));
    return { g };
  }
  function led(w, h) { const g = G(), base = 0.75; g.add(at(cbox(w * 0.9, base, 0.9, 0.02, C.white), 0, base / 2, 0)); g.add(at(BX(w * 0.9 + 0.004, 0.06, 0.904, C.oak), 0, base - 0.1, 0));
    g.add(at(cbox(w + 0.1, h + 0.1, 0.3, 0.02, C.graphite), 0, base + h / 2 + 0.05, -0.1)); const sc = bigScreen('match', 3, w, h); sc.position.set(0, base + h / 2 + 0.05, 0.06); g.add(sc);
    g.add(at(BX(w + 0.1, 0.04, 0.04, C.cyan), 0, base + h + 0.14, 0.03)); return { g }; }
  function bigCards(w, h) {
    const g = G(), D = 0.22; g.add(at(cbox(w, h, D, 0.02, C.oak), 0, h / 2, -D / 2)); g.add(at(BX(w + 0.04, 0.1, D + 0.04, C.white), 0, 0.05, -D / 2)); g.add(at(BX(w + 0.04, 0.1, D + 0.04, C.white), 0, h, -D / 2));
    const ch = (h - 0.9) / 2 - 0.3, cw = ch * 450 / 630, cols = Math.max(1, Math.floor(w / (cw + 0.35))), gap = w / cols; let i = 3;
    for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++) { const f = framedCard(i++, ch); f.position.set(-w / 2 + gap * (c + 0.5), 0.45 + r * (ch + 0.45), 0.01); g.add(f);
      g.add(at(BX(cw * 0.6, 0.02, 0.05, C.glow), -w / 2 + gap * (c + 0.5), 0.45 + r * (ch + 0.45) + ch + 0.14, 0.04)); }
    return { g };
  }
  function champion(form) {
    const g = G(), w = 1.0, h = 0.55; g.add(at(cbox(w, h, w, 0.02, C.white), 0, h / 2, 0)); g.add(at(BX(w + 0.004, 0.06, w + 0.004, C.oak), 0, h - 0.04, 0));
    g.add(at(BX(0.4, 0.012, 0.02, C.cyanDim), 0, 0.2, w / 2 + 0.003));
    const fin = noInk(at(BX(1.5, 3.4, 0.04, C.glass), 0, 1.7, -0.62)); fin.renderOrder = 3; g.add(fin);
    for (const sx of [-1, 1]) g.add(at(BX(0.04, 3.4, 0.06, C.steel), sx * 0.75, 1.7, -0.62)); g.add(at(BX(1.5, 0.08, 0.08, C.cyan), 0, 3.42, -0.62)); g.add(at(BX(1.5, 0.05, 0.08, C.steel), 0, 0.03, -0.62));
    const s = statue(form, 2.1, true); s.children[0] && (s.children[0].rotation.y = 0); g.add(at(s, 0, h, 0)); return { g };
  }
  const bannerMat = canvasMat(256, 640, (g, w, h) => { g.fillStyle = '#f6fafb'; g.fillRect(0, 0, w, h); g.fillStyle = '#31d6ee'; g.fillRect(0, 0, w, 70); g.fillRect(0, h - 24, w, 24);
    const cx = w / 2, cy = 250, R = 78, hex = (r) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; g.lineTo(cx + Math.sin(a) * r, cy + Math.cos(a) * r); } g.closePath(); };
    hex(R); g.fillStyle = '#1b3a4a'; g.fill(); hex(R * 0.78); g.fillStyle = '#f6fafb'; g.fill(); hex(R * 0.4); g.fillStyle = '#31d6ee'; g.fill();
    for (let i = 0; i < 3; i++) { g.fillStyle = i ? '#c7dde5' : '#1b3a4a'; g.fillRect(48, 400 + i * 46, w - 96, i ? 16 : 22); } }, { side: T.DoubleSide });
  function bannerPole(h) { const g = G(); g.add(at(CY(0.16, 0.2, 0.08, C.graphite, 12), 0, 0.04, 0)); g.add(at(CY(0.045, 0.05, h, C.white, 10), 0, h / 2, 0));
    g.add(at(BX(1.3, 0.05, 0.05, C.white), 0.6, h - 0.1, 0)); const b = new T.Mesh(new T.PlaneGeometry(1.15, 2.9), bannerMat); b.userData.noInk = true; g.add(at(b, 0.62, h - 0.15 - 1.45, 0)); g.add(at(BX(1.2, 0.04, 0.04, C.white), 0.62, h - 0.15 - 2.9, 0)); return { g }; }
  // ── round 2's plaza ──
  function facade(w, h, gap) {
    const g = G(), D = 0.35, st = WH, gw = 3.2;
    const panel = (x0, x1, y0, y1) => { const b = BX(x1 - x0, y1 - y0, 0.05, TINT); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); g.add(b); };
    const hasGap = typeof gap === 'number' && Number.isFinite(gap), g0 = hasGap ? gap - gw / 2 : 0, g1 = hasGap ? gap + gw / 2 : 0;
    g.add(at(BX(w, h, D - 0.06, C.whiteDk), 0, h / 2, -D / 2 - 0.02));   // (the body behind the glass)
    for (let y = 0; y < h - 0.3; y += st) { const y1 = Math.min(h - 0.3, y + st); if (hasGap && y < st) { panel(-w / 2, g0, y, y1); panel(g1, w / 2, y, y1); } else panel(-w / 2, w / 2, y, y1); }
    for (let y = st; y < h - 0.2; y += st) g.add(at(BX(w, 0.16, 0.14, C.white), 0, y, 0.04));     // the storeys' slab edges
    for (let x = -w / 2; x <= w / 2 + 1e-6; x += w / Math.round(w / 1.4)) { if (hasGap && x > g0 + 0.05 && x < g1 - 0.05) { g.add(at(BX(0.07, h - st, 0.12, C.white), x, st + (h - st) / 2, 0.04)); continue; } g.add(at(BX(0.07, h, 0.12, C.white), x, h / 2, 0.04)); }
    g.add(at(BX(w + 0.1, 0.3, D + 0.1, C.white), 0, h - 0.15, -D / 2 + 0.05)); g.add(at(BX(w, 0.03, 0.03, C.cyan), 0, h - 0.33, 0.08));
    if (hasGap) { g.add(at(BX(gw, 0.3, 0.6, C.oak), gap, st - 0.1, 0.3)); const dg = noInk(at(BX(gw - 0.2, st - 0.3, 0.04, C.glass), gap, (st - 0.3) / 2, -0.1)); dg.renderOrder = 3; g.add(dg); }
    // the logo high on the glass: the placeholder hexagon (nothing written)
    const R = Math.min(1.25, h * 0.16), lx = hasGap ? gap : 0, ly = h - st * 0.5 - 0.3, ring = hexShape(R); ring.holes.push(hexShape(R * 0.78));
    const rm = new T.Mesh(new T.ExtrudeGeometry(ring, { depth: 0.08, bevelEnabled: false }), C.white); rm.position.set(lx, ly, 0.1); g.add(rm);
    const cm = new T.Mesh(new T.ExtrudeGeometry(hexShape(R * 0.5), { depth: 0.06, bevelEnabled: false }), C.cyan); cm.position.set(lx, ly, 0.1); cm.userData.noInk = true; g.add(cm);
    return { g };
  }
  function canopy(w, d, h) { const g = G(), t = 0.2;
    g.add(at(cbox(w, t, d, 0.03, C.white), 0, h, 0)); g.add(at(BX(w - 0.1, 0.02, d - 0.1, WOOD_UNDER), 0, h - t / 2 - 0.005, 0)); g.add(at(BX(w, 0.03, 0.03, C.cyan), 0, h - 0.06, d / 2 + 0.01));
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) g.add(at(CY(0.08, 0.1, h, C.white, 10), sx * (w / 2 - 0.9), h / 2, sz * (d / 2 - 0.9)));
    for (let x = -w / 2 + 1.2; x < w / 2; x += 1.8) for (let z = -d / 2 + 1.2; z < d / 2; z += 1.8) g.add(at(BX(0.18, 0.012, 0.18, C.glow), x, h - t / 2 - 0.02, z));
    return { g }; }
  function pilotis(w, d, h) { const g = G(), top = h + 2.2;
    g.add(at(cbox(w, top - h, d, 0.02, C.white), 0, (h + top) / 2, 0)); g.add(at(BX(w - 0.06, 0.02, d - 0.06, WOOD_UNDER), 0, h - 0.01, 0));
    const bandH = (top - h) * 0.5; g.add(at(BX(w - 0.3, bandH, 0.03, TINT2), 0, h + (top - h) * 0.5, d / 2 + 0.005)); for (let x = -w / 2 + 0.15; x <= w / 2; x += 1.4) g.add(at(BX(0.06, bandH, 0.05, C.white), x, h + (top - h) * 0.5, d / 2 + 0.02));
    g.add(at(BX(w, 0.03, 0.03, C.cyan), 0, h + 0.08, d / 2 + 0.02));
    const n = Math.max(2, Math.round(w / 3.6)); for (let i = 0; i <= n; i++) g.add(at(CY(0.12, 0.12, h, C.white, 12), -w / 2 + 0.4 + i * (w - 0.8) / n, h / 2, d / 2 - 0.5));
    for (let x = -w / 2 + 1; x < w / 2; x += 1.6) for (let z = -d / 2 + 0.8; z < d / 2 - 0.4; z += 1.6) g.add(at(BX(0.16, 0.012, 0.16, C.glow), x, h - 0.03, z));
    return { g }; }
  function tallTree(seed, h) { const g = G(); let s = seed * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    g.add(at(CY(0.75, 0.8, 0.16, C.stone, 6), 0, 0.08, 0)); g.add(at(CY(0.66, 0.66, 0.02, C.soil, 6), 0, 0.16, 0));
    const tr = h * 0.42; g.add(at(CY(0.11, 0.17, tr + 0.4, C.bark, 7), 0, (tr + 0.4) / 2, 0));
    const R = Math.max(0.9, h * 0.2), cy = tr + R * 0.95;
    const crowns = [[0, cy, 0, R], [R * 0.55, cy - R * 0.25, R * 0.2, R * 0.7], [-R * 0.5, cy - R * 0.2, -R * 0.25, R * 0.72], [R * 0.1, cy + R * 0.65, -R * 0.1, R * 0.62], [-R * 0.2, cy - R * 0.1, R * 0.55, R * 0.6]];
    for (const [x, y, z, rr] of crowns) { const m = new T.Mesh(new T.IcosahedronGeometry(rr * (0.9 + r() * 0.2), 0), r() > 0.5 ? C.leaf : C.leafLt); m.position.set(x, y, z); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = true; g.add(m); }
    return { g }; }
  function mast(h) { const g = G(); g.add(at(CY(0.22, 0.26, 0.12, C.graphite, 10), 0, 0.06, 0)); g.add(at(CY(0.06, 0.1, h, C.white, 10), 0, h / 2, 0));
    g.add(at(BX(1.1, 0.07, 0.07, C.white), 0, h - 0.05, 0)); for (const sx of [-1, 1]) { g.add(at(cbox(0.34, 0.12, 0.26, 0.02, C.white), sx * 0.45, h - 0.14, 0)); const l = at(BX(0.28, 0.02, 0.2, C.glow), sx * 0.45, h - 0.21, 0); l.userData.noInk = true; g.add(l); }
    g.add(at(BX(0.04, h * 0.5, 0.012, C.cyanDim), 0, h * 0.4, 0.1)); return { g }; }
  const sheetMat = canvasMat(128, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dffaff'); gr.addColorStop(1, '#7fd3e6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = (i * 37) % w, a = 0.25 + ((i * 13) % 7) / 14; g.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')'; g.fillRect(x, 0, 1 + (i % 3), h); } }, { transparent: true, opacity: 0.88 });
  sheetMat.map.wrapS = T.RepeatWrapping;
  function waterWall(w, h) { const g = G(), D = 0.8;
    g.add(at(cbox(w, h, D, 0.03, STONE2), 0, h / 2, -D / 2)); for (let y = 0.9; y < h; y += 0.9) g.add(at(BX(w + 0.01, 0.02, D + 0.01, C.stoneDk), 0, y, -D / 2));
    g.add(at(BX(w + 0.1, 0.12, D + 0.3, C.white), 0, h + 0.06, -D / 2 + 0.1)); g.add(at(BX(w, 0.03, 0.03, C.cyan), 0, h - 0.04, 0.27));
    const sheet = new T.Mesh(new T.PlaneGeometry(w - 0.2, h - 0.1), sheetMat); sheetMat.map.repeat.set(w / 3, 1); sheet.userData.noInk = true; g.add(at(sheet, 0, (h - 0.1) / 2 + 0.1, 0.02));
    const bd = 1.4; g.add(at(cbox(w, 0.3, bd, 0.02, STONE2), 0, 0.15, bd / 2)); const wa = at(BX(w - 0.3, 0.02, bd - 0.3, C.water), 0, 0.29, bd / 2 - 0.05); wa.userData.noInk = true; g.add(wa);
    for (let x = -w / 2 + 0.6; x < w / 2; x += 1.2) { const f = new T.Mesh(new T.TorusGeometry(0.22, 0.015, 4, 16), C.waterLt); f.rotation.x = PI / 2; f.position.set(x, 0.31, 0.3); f.userData.noInk = true; g.add(f); }
    return { g }; }
  function terrace(w, d, h) { const g = G(); g.add(at(cbox(w, h, d, 0.02, STONE2), 0, h / 2, 0)); g.add(at(BX(w - 0.3, 0.04, d - 0.3, C.grass), 0, h + 0.01, 0)); g.add(at(BX(w, 0.03, 0.03, C.glow), 0, h - 0.08, d / 2 + 0.005)); return { g }; }
  function steps(w, n, rise, run) { const g = G(); for (let i = 0; i < n; i++) { const t = (i + 1) * rise; g.add(at(BX(w, t, run, i % 2 ? C.paving : STONE2), 0, t / 2, n * run / 2 - (i + 0.5) * run)); } return { g }; }
  function cardFan(h) {
    const g = G(); let y = 0; for (const [r, t] of [[2.7, 0.35], [2.1, 0.35], [1.5, 0.3]]) { g.add(at(CY(r, r, t, STONE2, 6), 0, y + t / 2, 0)); y += t; }
    const ring = new T.Mesh(new T.TorusGeometry(1.52, 0.03, 4, 6), C.cyan); ring.rotation.x = PI / 2; ring.position.y = y - 0.06; ring.userData.noInk = true; g.add(ring);
    const ch = h - y - 0.2, cw = ch * 450 / 630;
    [-0.42, 0, 0.42].forEach((rz, i) => { const p = G(), c = G(); c.add(at(cbox(cw + 0.12, ch + 0.12, 0.1, 0.02, C.white), 0, ch / 2, 0));
      for (const side of [1, -1]) { const pl = new T.Mesh(new T.PlaneGeometry(cw, ch), cardMat(i * 4 + 2 + (side < 0 ? 1 : 0))); pl.userData.noInk = true; pl.position.set(0, ch / 2, side * 0.056); if (side < 0) pl.rotation.y = PI; c.add(pl); }
      c.position.set(0, 0, (i - 1) * 0.14); p.add(c); p.rotation.z = rz; p.position.y = y - 0.1; g.add(p); });
    return { g }; }
  // ── ROUND 3 (docs/CORPORATE-HQ.md §9, §10; the owner, 2026-12-13: feng shui for the whole HQ: "Calm, open flow", "Nature inside", "The five elements"; displays "Fewer,
  // calmer"; the plaza "Taller features, I should feel small"). Rounded, natural pieces; the five elements in materials and colour (wood: light wood, living plants, tall narrow
  // forms; fire: warm light, red-leaved maples, pointed lantern roofs; earth: stone, terracotta, square flat slabs; metal: round forms, brass rims, white; water: basins, a quiet
  // water wall, streams, ponds). Every size, form and colour the agent's, provisional.
  //   bed:<rx>x<rz>:<seed>[:wood]   a rounded planting bed: a low stone (or light-wood) kerb, soil, ferns, grasses and shrubs
  //   tree3:<seed>:<h>:<leaf>[:bed]  a tree (leaf: green, maple (red), olive), optionally in its own round stone bed
  //   pine:<seed>:<h>                a tall narrow conifer
  //   basin:<r>                      a low round stone basin, a brass rim, still water, a quiet bubbler in the middle
  //   qwall:<w>:<h>[:card]           a quiet water wall: dark slate, a thin sheet of water down it into a long low basin, a light-wood cap; card: a lit niche with one framed card
  //   moongate:<r>                   a round gate of pale stone with a brass inner ring, standing across a path
  //   lantern:<h>                    a stone lantern, warm light behind light-wood bars, a pointed roof
  //   gstatue:<form>:<h>[:own]       a follower's form, life-size, on a rough round stone (in bronze, or own: in its own colours)
  //   rbench:<r>:<a0>:<a1>           a curved light-wood bench on stone feet, on an arc round the piece's middle (degrees; 0 east, 90 south), facing the middle
  //   sofaarc:<r>:<a0>:<a1>          a curved sofa on an arc, facing the middle
  //   rtable:<r>                     a round low light-wood table on a stone foot, a small plant on it
  //   livingwall:<w>:<h>             a living wall: plants in a light-wood frame, a trough under it
  //   pot:<h>                        a round terracotta planter with tall grasses
  //   sbench:<w>                     a flat square stone bench with a light-wood seat
  //   cascade:<w>:<h>                a tall rock cascade: stacked rock, water falling over its ledges into a pool at its foot
  //   tallstone:<h>:<seed>           a tall standing stone on a pebble bed
  //   boulder:<s>:<seed>             a low boulder
  //   wcolumn:<h>                    a tall slate column with water sheeting down its faces into a round brass-rimmed basin
  //   bridge:<len>:<w>               a gently arched light-wood bridge with rails
  const R3 = {
    warm: S.glow('#ffc070', 0.95), maple: S.std('#c8502e', 0, 0.9), maple2: S.std('#e07a3a', 0, 0.9), olive: S.std('#8aa86a', 0, 0.9), olive2: S.std('#a3bd84', 0, 0.9),
    pine: S.std('#3f7a4a', 0, 0.9), pine2: S.std('#4d8a52', 0, 0.9), terra: S.std('#c27a4f', 0.02, 0.85), sand: S.std('#e9dcc2', 0.02, 0.9), fabric: S.std('#e6dac4', 0.0, 0.95),
    slate: S.std('#4b5258', 0.05, 0.6), slateDk: S.std('#3a4046', 0.05, 0.6), rock: S.std('#9a958c', 0.02, 0.9), rockLt: S.std('#b8b2a6', 0.02, 0.9), pebble: S.std('#cfc8ba', 0.02, 0.95),
    brass: S.std('#c9a24e', 0.6, 0.35), moss: S.std('#4f8a44', 0, 0.95), fern: S.std('#4f9150', 0, 0.9), grassT: S.std('#8db86a', 0, 0.9), rug: S.std('#e8dcc4', 0, 0.95),
    dwater: new T.MeshStandardMaterial({ color: S.col('#3f8fa8'), metalness: 0.15, roughness: 0.06, transparent: true, opacity: 0.92 }),
  };
  const rnd = seed => { let s = (seed | 0) * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
  function rockGeo(seed) { const r = rnd(seed), geo = new T.DodecahedronGeometry(1, 0), p = geo.attributes.position, cache = {};
    for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 50) + ',' + Math.round(p.getY(i) * 50) + ',' + Math.round(p.getZ(i) * 50); if (!(k in cache)) cache[k] = 0.8 + r() * 0.38; const f = cache[k]; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); }
    geo.computeVertexNormals(); return geo; }
  function rock(sx, sy, sz, seed, m) { const o = new T.Mesh(rockGeo(seed), m || R3.rock); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; return o; }
  const sheetMat2 = canvasMat(128, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#cfeff7'); gr.addColorStop(1, '#6fb8cc'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const x = (i * 41) % w, a = 0.18 + ((i * 11) % 7) / 16; g.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')'; g.fillRect(x, 0, 1 + (i % 2), h); } }, { transparent: true, opacity: 0.55, side: T.DoubleSide });
  function plantsIn(g, rx, rz, seed, clear) { const r = rnd(seed), n = Math.max(4, Math.round(rx * rz * 3.2));
    for (let k = 0; k < n; k++) { const a = r() * PI * 2, rr = 0.25 + Math.sqrt(r()) * 0.62, x = Math.cos(a) * rx * rr, z = Math.sin(a) * rz * rr; if (clear && Math.hypot(x, z) < clear) continue; const t = r();
      if (t < 0.4) { const m = new T.Mesh(new T.IcosahedronGeometry(0.2 + r() * 0.16, 0), r() > 0.5 ? C.leaf : R3.fern); m.position.set(x, 0.3, z); m.scale.y = 0.8; m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = true; g.add(m); }
      else if (t < 0.8) { for (let j = 0; j < 5; j++) { const h = 0.35 + r() * 0.35, b = new T.Mesh(new T.ConeGeometry(0.035, h, 3), r() > 0.5 ? R3.grassT : C.leafLt); b.position.set(x + (r() - 0.5) * 0.14, 0.22 + h / 2, z + (r() - 0.5) * 0.14); b.rotation.set((r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6); g.add(b); } }
      else { for (let j = 0; j < 4; j++) { const f = new T.Mesh(new T.ConeGeometry(0.09, 0.42, 4), R3.fern); f.position.set(x, 0.36, z); f.rotation.set(Math.cos(j * 1.6) * 0.7, 0, Math.sin(j * 1.6) * 0.7); g.add(f); } } } }
  function bed(rx, rz, seed, wood) { const g = G(), k = CY(1, 1.04, 0.22, wood ? C.oak : STONE2, 40); k.scale.set(rx, 1, rz); k.position.y = 0.11; k.receiveShadow = true; g.add(k);
    const s = CY(1, 1, 0.02, C.soil, 40); s.scale.set(rx - 0.12, 1, rz - 0.12); s.position.y = 0.225; g.add(s); plantsIn(g, rx - 0.1, rz - 0.1, seed, 0); return { g }; }
  function tree3(seed, h, leaf, withBed) { const g = G(), r = rnd(seed), L = { maple: [R3.maple, R3.maple2], olive: [R3.olive, R3.olive2] }[leaf] || [C.leaf, C.leafLt];
    if (withBed) { g.add(at(CY(0.75, 0.8, 0.2, C.stone, 24), 0, 0.1, 0)); g.add(at(CY(0.66, 0.66, 0.02, C.soil, 24), 0, 0.2, 0)); }
    const tr = h * 0.42, lean = (r() - 0.5) * 0.12; const tk = CY(0.07 + h * 0.012, 0.1 + h * 0.018, tr + 0.4, C.bark, 7); tk.position.y = (tr + 0.4) / 2; tk.rotation.z = lean; g.add(tk);
    const R = Math.max(0.55, h * 0.2), cy = tr + R * 0.9, crowns = [[0, cy, 0, R], [R * 0.55, cy - R * 0.25, R * 0.2, R * 0.7], [-R * 0.5, cy - R * 0.2, -R * 0.25, R * 0.72], [R * 0.1, cy + R * 0.6, -R * 0.1, R * 0.6], [-R * 0.2, cy - R * 0.1, R * 0.55, R * 0.6]];
    for (const [x, y, z, rr] of crowns) { const m = new T.Mesh(new T.IcosahedronGeometry(rr * (0.9 + r() * 0.2), 0), r() > 0.5 ? L[0] : L[1]); m.position.set(x + lean * y * -1, y, z); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = true; g.add(m); }
    return { g }; }
  function pine(seed, h) { const g = G(), r = rnd(seed); g.add(at(CY(0.1 + h * 0.01, 0.16 + h * 0.015, h * 0.4, C.bark, 7), 0, h * 0.2, 0));
    const n = 5; for (let i = 0; i < n; i++) { const rr = (1 - i / n) * h * 0.17 + 0.25, ch = h * 0.3, c = new T.Mesh(new T.ConeGeometry(rr, ch, 7), i % 2 ? R3.pine : R3.pine2); c.position.y = h * 0.28 + i * h * 0.145 + ch / 2; c.rotation.y = r() * 3; c.castShadow = true; g.add(c); }
    return { g }; }
  function basin(r) { const g = G(); g.add(at(CY(r + 0.35, r + 0.42, 0.05, R3.pebble, 36), 0, 0.025, 0)); g.add(at(CY(r, r * 1.06, 0.42, C.stone, 36), 0, 0.21, 0));
    const rim = new T.Mesh(new T.TorusGeometry(r - 0.03, 0.045, 6, 48), R3.brass); rim.rotation.x = PI / 2; rim.position.y = 0.44; g.add(rim);
    const w = at(CY(r - 0.07, r - 0.07, 0.02, R3.dwater, 36), 0, 0.43, 0); w.userData.noInk = true; g.add(w);
    g.add(at(rock(0.2, 0.12, 0.18, 11, R3.rockLt), 0, 0.45, 0));
    for (let i = 0; i < 3; i++) { const q = new T.Mesh(new T.TorusGeometry(0.25 + i * r * 0.22, 0.012, 4, 32), C.waterLt); q.rotation.x = PI / 2; q.position.y = 0.445; q.userData.noInk = true; g.add(q); }
    return { g }; }
  function qwall(w, h, card) { const g = G(), D = 0.35;
    g.add(at(cbox(w, h, D, 0.02, R3.slate), 0, h / 2, -D / 2)); g.add(at(BX(w + 0.12, 0.1, D + 0.16, C.oak), 0, h + 0.05, -D / 2 + 0.04)); g.add(at(BX(w - 0.1, 0.025, 0.03, R3.warm), 0, h - 0.06, 0.02));
    const nw = card ? 1.1 : 0, side = (w - nw) / 2;
    for (const sx of card ? [-1, 1] : [0]) { const sw = card ? side - 0.2 : w - 0.2, cx = card ? sx * (nw / 2 + side / 2) : 0, sh = new T.Mesh(new T.PlaneGeometry(sw, h - 0.3), sheetMat2); sh.userData.noInk = true; g.add(at(sh, cx, (h - 0.3) / 2 + 0.3, 0.012)); }
    if (card) { g.add(at(BX(nw, h * 0.62, 0.06, R3.slateDk), 0, h * 0.52, 0.02)); const f = framedCard(7, h * 0.42); g.add(at(f, 0, h * 0.27, 0.06)); g.add(at(BX(nw * 0.6, 0.02, 0.04, C.glow), 0, h * 0.27 + h * 0.42 + 0.1, 0.07)); }
    const bd = 0.7; g.add(at(cbox(w, 0.3, bd, 0.02, R3.slateDk), 0, 0.15, bd / 2)); const wa = at(BX(w - 0.16, 0.02, bd - 0.16, R3.dwater), 0, 0.29, bd / 2); wa.userData.noInk = true; g.add(wa);
    return { g }; }
  function moongate(r) { const g = G(), ring = new T.Mesh(new T.TorusGeometry(r, 0.24, 10, 56), STONE2); ring.position.y = r * 0.93; ring.castShadow = true; g.add(ring);
    const b = new T.Mesh(new T.TorusGeometry(r - 0.2, 0.035, 6, 56), R3.brass); b.position.y = r * 0.93; g.add(b);
    for (const sx of [-1, 1]) g.add(at(rock(0.55, 0.16, 0.5, sx > 0 ? 3 : 5, R3.rockLt), sx * r * 0.72, 0.06, 0)); return { g }; }
  function lantern(h) { const g = G(), post = h - 0.62; g.add(at(cbox(0.46, 0.12, 0.46, 0.02, C.stoneDk), 0, 0.06, 0)); g.add(at(CY(0.08, 0.11, post, C.stoneDk, 8), 0, 0.12 + post / 2, 0));
    const y = 0.12 + post; g.add(at(cbox(0.42, 0.05, 0.42, 0.01, C.stoneDk), 0, y, 0)); const box = at(BX(0.26, 0.3, 0.26, R3.warm), 0, y + 0.18, 0); box.userData.noInk = true; g.add(box);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(at(BX(0.04, 0.32, 0.04, C.oakDk), sx * 0.15, y + 0.18, sz * 0.15));
    const roof = new T.Mesh(new T.ConeGeometry(0.4, 0.3, 4), R3.slate); roof.rotation.y = PI / 4; roof.position.y = y + 0.48; g.add(roof); g.add(at(CY(0.03, 0.05, 0.12, R3.slate, 6), 0, y + 0.66, 0)); return { g }; }
  function gstatue(form, h, own) { const g = G(); g.add(at(rock(0.75, 0.32, 0.7, 21, R3.rockLt), 0, 0.18, 0)); const s = statue(form, h, own); s.children[0] && (s.children[0].rotation.y = 0); g.add(at(s, 0, 0.42, 0)); return { g }; }
  function arc(r, a0, a1, step, fn) { const A0 = a0 * PI / 180, A1 = a1 * PI / 180, n = Math.max(2, Math.ceil(Math.abs(A1 - A0) * r / step)); for (let i = 0; i < n; i++) { const a = A0 + (A1 - A0) * (i + 0.5) / n; fn(Math.cos(a), Math.sin(a), a, (A1 - A0) * r / n, i); } }
  function rbench(r, a0, a1) { const g = G(); arc(r, a0, a1, 0.36, (cx, sz, a, len, i) => { const s = G(); s.add(at(BX(len * 1.02, 0.06, 0.46, C.oak), 0, 0.42, 0)); if (i % 3 === 1) s.add(at(cbox(0.3, 0.39, 0.4, 0.02, STONE2), 0, 0.195, 0)); s.position.set(cx * r, 0, sz * r); s.rotation.y = -a - PI / 2; g.add(s); }); return { g }; }
  function sofaArc(r, a0, a1) { const g = G(); arc(r, a0, a1, 0.4, (cx, sz, a, len, i) => { const s = G(); s.add(at(BX(len * 1.03, 0.36, 0.78, R3.fabric), 0, 0.18, 0)); s.add(at(BX(len * 1.03, 0.4, 0.2, R3.fabric), 0, 0.56, 0.32));
      s.add(at(BX(len * 0.9, 0.1, 0.62, i % 3 === 1 ? R3.terra : R3.sand), 0, 0.41, -0.05)); s.add(at(BX(len * 1.03, 0.06, 0.8, C.oak), 0, 0.03, 0)); s.position.set(cx * (r + 0.1), 0, sz * (r + 0.1)); s.rotation.y = -a + PI / 2; g.add(s); }); return { g }; }
  function rtable(r) { const g = G(); g.add(at(CY(0.18, 0.26, 0.36, STONE2, 16), 0, 0.18, 0)); g.add(at(CY(r, r, 0.07, C.oak, 36), 0, 0.395, 0)); g.add(at(CY(0.16, 0.12, 0.14, R3.terra, 12), 0.1, 0.5, 0.05));
    const m = new T.Mesh(new T.IcosahedronGeometry(0.15, 0), R3.fern); m.position.set(0.1, 0.65, 0.05); g.add(m); return { g }; }
  function livingWall(w, h) { const g = G(), r = rnd(w * 13 + h); g.add(at(cbox(w + 0.14, h + 0.14, 0.12, 0.02, C.oak), 0, h / 2 + 0.3, -0.06)); g.add(at(BX(w, h, 0.04, R3.moss), 0, h / 2 + 0.3, 0.01));
    const n = Math.round(w * h * 9); for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.IcosahedronGeometry(0.07 + r() * 0.09, 0), [C.leaf, C.leafLt, R3.fern, R3.olive][(r() * 4) | 0]); m.position.set((r() - 0.5) * (w - 0.1), 0.35 + r() * (h - 0.1), 0.05); m.scale.z = 0.6; g.add(m); }
    g.add(at(cbox(w + 0.14, 0.3, 0.32, 0.02, C.oak), 0, 0.15, 0.08)); return { g }; }
  function pot(h) { const g = G(), r = rnd(h * 31); g.add(at(CY(0.32, 0.24, 0.5, R3.terra, 16), 0, 0.25, 0)); g.add(at(CY(0.29, 0.29, 0.02, C.soil, 16), 0, 0.49, 0));
    for (let j = 0; j < 14; j++) { const bh = h * (0.6 + r() * 0.4), b = new T.Mesh(new T.ConeGeometry(0.04, bh, 3), r() > 0.5 ? R3.grassT : C.leafLt); b.position.set((r() - 0.5) * 0.3, 0.5 + bh / 2, (r() - 0.5) * 0.3); b.rotation.set((r() - 0.5) * 0.35, 0, (r() - 0.5) * 0.35); g.add(b); } return { g }; }
  function sbench(w) { const g = G(); for (const sx of [-1, 1]) g.add(at(cbox(0.42, 0.36, 0.46, 0.02, STONE2), sx * (w / 2 - 0.3), 0.18, 0)); g.add(at(cbox(w, 0.1, 0.52, 0.02, STONE2), 0, 0.41, 0)); g.add(at(BX(w - 0.12, 0.03, 0.4, C.oak), 0, 0.475, 0)); return { g }; }
  function cascade(w, h) { const g = G();
    g.add(at(rock(w * 0.4, h * 0.5, 0.8, 40, R3.rock), 0, h * 0.47, -1.55));                                  // the rock behind the fall
    const rows = Math.max(2, Math.round(h / 2)), rh = h / rows;
    for (let r = 0; r < rows; r++) for (const c of [-1, 1]) { const sz = 1 - r * 0.12; g.add(at(rock(w * 0.2 * sz, rh * 0.62, 0.95 * sz, 41 + r * 2 + (c > 0 ? 1 : 0), (r + c) % 2 ? R3.rock : R3.rockLt), c * (w * 0.27 - r * 0.08), rh * (r + 0.5), -0.75 - r * 0.15)); }
    g.add(at(rock(0.9, 0.42, 0.75, 49, R3.rockLt), 0, h - 0.1, -0.85));                                     // the lip the water falls from
    const sh = new T.Mesh(new T.PlaneGeometry(1.0, h - 0.35), sheetMat); sh.userData.noInk = true; g.add(at(sh, 0, (h - 0.35) / 2 + 0.15, -0.55));
    for (const [x, z, s, sd] of [[-w * 0.42, 0.7, 0.7, 71], [w * 0.42, 0.9, 0.8, 72], [-w * 0.22, 1.6, 0.45, 73], [w * 0.3, 1.8, 0.4, 74]]) g.add(at(rock(s, s * 0.6, s * 0.9, sd, R3.rockLt), x, s * 0.3, z));
    const p = CY(1, 1, 0.03, C.water, 32); p.scale.set(w * 0.38, 1, 1.1); p.position.set(0, 0.09, 0.5); p.userData.noInk = true; g.add(p);
    for (let k = 0; k < 3; k++) { const q = new T.Mesh(new T.TorusGeometry(0.3 + k * 0.35, 0.015, 4, 24), C.waterLt); q.rotation.x = PI / 2; q.position.set(0, 0.11, 0.1); q.userData.noInk = true; g.add(q); }
    return { g }; }
  function tallStone(h, seed) { const g = G(); g.add(at(CY(1.3, 1.4, 0.06, R3.pebble, 28), 0, 0.03, 0)); const lo = rock(1.05, h * 0.3, 0.85, seed || 7, R3.rock); lo.position.y = h * 0.26; lo.rotation.y = 0.6; g.add(lo);   // (rounded, no sharp point: two rocks, the upper narrower)
    const up = rock(0.8, h * 0.27, 0.66, (seed || 7) + 1, R3.rockLt); up.position.set(0.08, h * 0.7, -0.04); up.rotation.set(0.05, 1.1, -0.05); g.add(up);
    g.add(at(rock(0.45, 0.25, 0.4, (seed || 7) + 3, R3.rockLt), 0.9, 0.12, 0.5)); g.add(at(rock(0.3, 0.18, 0.28, (seed || 7) + 5, R3.rockLt), -0.8, 0.08, 0.7)); return { g }; }
  function boulder(s, seed) { const g = G(); g.add(at(rock(s, s * 0.6, s * 0.85, seed || 9, seed % 2 ? R3.rock : R3.rockLt), 0, s * 0.25, 0)); return { g }; }
  function wcolumn(h) { const g = G(), R = 1.5; g.add(at(CY(R, R * 1.05, 0.45, C.stone, 40), 0, 0.225, 0)); const rim = new T.Mesh(new T.TorusGeometry(R - 0.03, 0.05, 6, 56), R3.brass); rim.rotation.x = PI / 2; rim.position.y = 0.47; g.add(rim);
    const w = at(CY(R - 0.08, R - 0.08, 0.02, R3.dwater, 40), 0, 0.455, 0); w.userData.noInk = true; g.add(w);
    const cw = 0.7; g.add(at(cbox(cw, h, cw, 0.02, R3.slate), 0, h / 2, 0)); g.add(at(BX(cw + 0.12, 0.1, cw + 0.12, R3.brass), 0, h, 0));
    for (let i = 0; i < 4; i++) { const sh = new T.Mesh(new T.PlaneGeometry(cw - 0.08, h - 0.5), sheetMat2), a = i * PI / 2; sh.position.set(Math.sin(a) * (cw / 2 + 0.012), (h - 0.5) / 2 + 0.45, Math.cos(a) * (cw / 2 + 0.012)); sh.rotation.y = a; sh.userData.noInk = true; g.add(sh); }
    for (let k = 0; k < 3; k++) { const q = new T.Mesh(new T.TorusGeometry(0.6 + k * 0.28, 0.014, 4, 32), C.waterLt); q.rotation.x = PI / 2; q.position.y = 0.47; q.userData.noInk = true; g.add(q); }
    return { g }; }
  function bridge(len, w) { const g = G(), n = 12, rise = 0.42, yAt = x => 0.12 + rise * (1 - Math.pow(2 * x / len, 2));
    for (let i = 0; i < n; i++) { const x0 = -len / 2 + i * len / n, x1 = x0 + len / n, xm = (x0 + x1) / 2, sl = Math.atan2(yAt(x1) - yAt(x0), x1 - x0); const p = BX(len / n * 1.04, 0.07, w, i % 2 ? C.oak : C.oakLt); p.position.set(xm, yAt(xm), 0); p.rotation.z = sl; g.add(p); }
    for (const sz of [-1, 1]) { for (let i = 0; i <= 4; i++) { const x = -len / 2 + 0.15 + i * (len - 0.3) / 4; g.add(at(BX(0.07, 0.5, 0.07, C.oakDk), x, yAt(x) + 0.25, sz * (w / 2 - 0.04))); }
      for (let i = 0; i < 8; i++) { const x0 = -len / 2 + 0.15 + i * (len - 0.3) / 8, x1 = x0 + (len - 0.3) / 8, xm = (x0 + x1) / 2, sl = Math.atan2(yAt(x1) - yAt(x0), x1 - x0); const rl = BX((len - 0.3) / 8 * 1.05, 0.06, 0.08, C.oak); rl.position.set(xm, yAt(xm) + 0.5, sz * (w / 2 - 0.04)); rl.rotation.z = sl; g.add(rl); } }
    return { g }; }
  const VARIANTS = ['case.card', 'case.pack', 'case.statue', 'screen.match', 'screen.rank', 'totem.match', 'totem.rank', 'table', 'tree', 'fountain', 'lamp'];
  PROPS.hqdraft = { variants: VARIANTS, canvas: [900, 600], exposure: 0.85, draft: DRAFT, build(name) {
    const lift = String(name).split('^'); name = lift[0]; const y0 = parseFloat(lift[1]) || 0;   // (round 2: name^y, the piece stood y tiles up, on a terrace)
    const parts = String(name).split(':'), [head, arg] = parts, seed = (String(name).length * 7 + (arg ? parseFloat(arg) * 13 : 0)) | 0, num = arg ? parseFloat(arg) : 0;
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
    else if (head === 'giant') out = giant(arg, parseFloat(parts[2]) || 4, parts[3] || 'bronze');
    else if (head === 'monument') out = monument(arg, parseFloat(parts[2]) || 5);
    else if (head === 'atrium') out = atrium(num || 12, parseFloat(parts[2]) || 5);
    else if (head === 'led') { const [w, h] = String(arg || '6x3.4').split('x').map(Number); out = led(w, h); }
    else if (head === 'bigcards') { const [w, h] = String(arg || '12x4.4').split('x').map(Number); out = bigCards(w, h); }
    else if (head === 'champion') out = champion(arg);
    else if (head === 'bannerpole') out = bannerPole(num || 5.5);
    else if (head === 'facade') out = facade(num || 20, parseFloat(parts[2]) || 7, parts[3] === undefined ? NaN : parseFloat(parts[3]));
    else if (head === 'canopy') { const [w, d] = String(arg || '9x6').split('x').map(Number); out = canopy(w, d, parseFloat(parts[2]) || 4.5); }
    else if (head === 'pilotis') { const [w, d] = String(arg || '20x3.5').split('x').map(Number); out = pilotis(w, d, parseFloat(parts[2]) || 4); }
    else if (head === 'talltree') out = tallTree(num || 1, parseFloat(parts[2]) || 6);
    else if (head === 'mast') out = mast(num || 6);
    else if (head === 'waterwall') out = waterWall(num || 12, parseFloat(parts[2]) || 5);
    else if (head === 'terrace') { const [w, d, h] = String(arg || '8x4x0.5').split('x').map(Number); out = terrace(w, d, h); }
    else if (head === 'steps') { const [w, n, r, t] = String(arg || '6x3x0.4x0.6').split('x').map(Number); out = steps(w, n, r, t); }
    else if (head === 'cardfan') out = cardFan(num || 6);
    else if (head === 'bed') { const [rx, rz] = String(arg || '1.5x1').split('x').map(Number); out = bed(rx, rz, parseFloat(parts[2]) || 1, parts[3] === 'wood'); }
    else if (head === 'tree3') out = tree3(num || 1, parseFloat(parts[2]) || 3, parts[3] || 'green', parts[4] === 'bed');
    else if (head === 'pine') out = pine(num || 1, parseFloat(parts[2]) || 7);
    else if (head === 'basin') out = basin(num || 0.9);
    else if (head === 'qwall') out = qwall(num || 5, parseFloat(parts[2]) || 2, parts[3] === 'card');
    else if (head === 'moongate') out = moongate(num || 1.6);
    else if (head === 'lantern') out = lantern(num || 1.3);
    else if (head === 'gstatue') out = gstatue(arg, parseFloat(parts[2]) || 1.4, parts[3] === 'own');
    else if (head === 'rbench') out = rbench(num || 2, parseFloat(parts[2]) || 0, parseFloat(parts[3]) || 90);
    else if (head === 'sofaarc') out = sofaArc(num || 2, parseFloat(parts[2]) || 0, parseFloat(parts[3]) || 180);
    else if (head === 'rtable') out = rtable(num || 0.7);
    else if (head === 'livingwall') out = livingWall(num || 3, parseFloat(parts[2]) || 1.2);
    else if (head === 'pot') out = pot(num || 1);
    else if (head === 'sbench') out = sbench(num || 1.6);
    else if (head === 'cascade') out = cascade(num || 5, parseFloat(parts[2]) || 6);
    else if (head === 'tallstone') out = tallStone(num || 5, parseFloat(parts[2]) || 7);
    else if (head === 'boulder') out = boulder(num || 0.6, parseFloat(parts[2]) || 9);
    else if (head === 'wcolumn') out = wcolumn(num || 5);
    else if (head === 'bridge') out = bridge(num || 3, parseFloat(parts[2]) || 1.6);
    else throw new Error('hqdraft: unknown piece ' + name);
    if (y0) { const up = G(); up.add(out.g); out.g.position.y = y0; out.g = up; }
    out.g.userData.draft = DRAFT; return out;
  } };
})();
