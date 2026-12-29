// THE CASINO, IN THE UNDERGROUND (docs/FACILITY-CIRCUIT.md §0, The Underground, THE CASINO and JACKPOT; the owner, 2026-12-12: "a little casino off to the side in one of the rooms, where
// there'll be like a roulette table and maybe some slot machines on the wall. And its [...] owner [...] is a slot machine himself"; 2026-12-18: "beginning adding a casino in the room directly to the
// left of the main entrance", the Northwest Gallery grown north for it; "Room and scenery"). Scenery for now (the owner, 2026-12-12: the games are scenery). Built in the style kit (_style.js) with a
// casino's own accents: lacquered red, brass and gold, green felt and rows of warm bulbs, so the room reads against the sewers' grey. Every size and look is the agent's, provisional, for the owner.
// Every piece's front is +z (the camera looks from +x,+z); a piece against a north wall is long along x.
//   slot_machine        a slot machine on the wall: a red cabinet, a lit marquee, three reels behind glass (7, cherry, bar), a coin tray, a lever on its right
//   roulette_table.3x2  a roulette table bored out of rock: green cloth in the hollow, the wheel at its west end (red and black pockets, a brass turret), the betting grid in gold lines, stacks of chips
//   jackpot.2x1         JACKPOT, the casino's owner (the owner: "a slot machine himself [...] when he talks, the slot machine wheel spins, and whenever he finishes a sentence, it lands on an emoji"):
//                       a great slot machine bolted to the floor behind his counter (the owner, interviewed 2026-12-12: "Bolted in place"), his face the reel's one big window showing his mood
//                       (HAPPY here: the face at rest; the reel spinning and the other moods come with his talk, not built), a ring of bulbs, a lever arm, a coin tray (the owner: "Coins spill")
//   casino_counter.4x1  his counter: a red lacquered front with a brass band and gold trim, a dark top with stacks of chips and a bell
//   holdem_table.4x3    the hold'em table (the owner, 2026-12-24: a table on the map in the casino, and "you'll need to make the table the actual table that they use
//                       for the game"; 2026-12-29: "A bored out rock based table with velt top"): one boulder of dark rock, raw round the outside, its top cut and bored out, a deep green cloth in the
//                       hollow with its betting line and HOLD'EM printed in characters, a cup's hole bored by every seat, the deck at its east end: the same table js/holdem.js zooms into
(function () {
  const S = STY, mt = S.mat;
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const red = S.std('#b3202a', 0.25, 0.35), redDk = S.std('#6e1218', 0.3, 0.45), brass = S.std('#d9b25a', 0.85, 0.28), gold = S.std('#f2c84a', 0.9, 0.22), felt = S.std('#1f7a45', 0, 0.9);
  const black = S.std('#141418', 0.4, 0.4), wood = mt.wood, woodDk = mt.woodDk, bulb = S.glow('#ffd77a', 1), bulbW = S.glow('#fff1c4', 1);
  const BX = (w, h, d, m, b) => S.box(w, h, d, m, b);
  const cylM = (rt, rb, h, m, seg) => new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 20), m);
  // a canvas picture on a plane facing +z (lit, so it reads in a dark room)
  const face = (w, h, draw, k) => {
    const cw = Math.round(w * 256), ch = Math.round(h * 256), c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'); draw(g, cw, ch);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const m = new T.MeshBasicMaterial({ map: t, toneMapped: false }); if (k != null) m.color.multiplyScalar(k);
    return new T.Mesh(new T.PlaneGeometry(w, h), m);
  };
  const txt = (g, s, x, y, size, col, font) => { g.fillStyle = col; g.font = (font || 'bold ') + size + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  const bulbsAlong = (par, pts, r) => { for (const p of pts) par.add(at(new T.Mesh(new T.SphereGeometry(r || 0.022, 8, 6), bulb), p[0], p[1], p[2])); };
  const chips = (par, x, z, n, hex) => { const m = S.std(hex, 0.1, 0.5); for (let i = 0; i < n; i++) par.add(at(cylM(0.04, 0.04, 0.012, m, 12), x, i * 0.013 + 0.006, z)); };
  function lever(par, x, y, z, k) {   // a lever on a side: a brass boss, a steel arm up, a red ball
    k = k || 1; const b = cylM(0.05 * k, 0.05 * k, 0.05 * k, brass, 14); b.rotation.z = PI / 2; par.add(at(b, x, y, z));
    par.add(at(cylM(0.014 * k, 0.014 * k, 0.32 * k, mt.steel, 8), x + 0.03 * k, y + 0.16 * k, z));
    par.add(at(new T.Mesh(new T.SphereGeometry(0.045 * k, 14, 10), S.std('#e0303a', 0.2, 0.3)), x + 0.03 * k, y + 0.34 * k, z));
  }
  // ═════════ A SLOT MACHINE ON THE WALL ═════════
  function slot() {
    const g = G(), W = 0.62, D = 0.55, H = px(84);
    g.add(at(BX(W, 0.08, D, black, 0.01), 0, 0.04, 0));                                        // its plinth
    g.add(at(BX(W, H * 0.55, D * 0.92, red, 0.03), 0, 0.08 + H * 0.275, -0.02));             // the lower cabinet
    g.add(at(BX(W * 0.94, H * 0.32, D * 0.7, redDk, 0.03), 0, 0.08 + H * 0.55 + H * 0.16, -0.1));   // the upper cabinet, set back
    const top = 0.08 + H * 0.87;
    g.add(at(BX(W, H * 0.13, D * 0.6, brass, 0.02), 0, top + H * 0.065, -0.12));              // the marquee's frame
    const mq = face(W * 0.9, H * 0.1, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffdf6a'); gr.addColorStop(1, '#ff7a2a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); txt(c, '★ 777 ★', w / 2, h / 2, h * 0.7, '#7a0d12'); });
    g.add(at(mq, 0, top + H * 0.065, -0.12 + D * 0.3 + 0.002));
    // the reels' window: three reels behind glass, a 7, a cherry and a bar
    const win = face(W * 0.72, H * 0.17, (c, w, h) => { c.fillStyle = '#fff8e8'; c.fillRect(0, 0, w, h); const sym = ['7', '🍒', 'BAR']; for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#f3ead6' : '#fffaf0'; c.fillRect(i * w / 3 + 3, 3, w / 3 - 6, h - 6); txt(c, sym[i], (i + 0.5) * w / 3, h / 2, h * (i === 2 ? 0.42 : 0.7), i === 0 ? '#d0202a' : '#1a1a1a'); } c.strokeStyle = '#d0202a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); }, 0.95);
    const wy = 0.08 + H * 0.55 + H * 0.16, wz = -0.1 + D * 0.35 + 0.004;
    g.add(at(BX(W * 0.8, H * 0.22, 0.03, gold, 0.01), 0, wy, wz - 0.01)); g.add(at(win, 0, wy, wz + 0.008));
    bulbsAlong(g, [-0.27, -0.18, -0.09, 0, 0.09, 0.18, 0.27].map(x => [x, top + H * 0.14, -0.12 + D * 0.3]), 0.02);
    // the button deck and the coin tray
    const deckY = 0.08 + H * 0.55;
    const deck = BX(W * 0.96, 0.05, 0.16, black, 0.01); deck.rotation.x = 0.35; g.add(at(deck, 0, deckY - 0.01, D * 0.42));
    [-0.16, -0.05, 0.06, 0.17].forEach((x, i) => g.add(at(cylM(0.025, 0.025, 0.02, S.glow(['#ff4a3a', '#ffd04a', '#43e0a8', '#31e8ff'][i], 0.95), 12), x, deckY + 0.025, D * 0.42)));
    g.add(at(BX(W * 0.6, 0.08, 0.1, mt.steelDk, 0.01), 0, 0.2, D * 0.42));                    // the tray
    for (let i = 0; i < 5; i++) g.add(at(cylM(0.025, 0.025, 0.008, gold, 10), -0.1 + i * 0.05, 0.245, D * 0.42 + (i % 2 ? 0.01 : -0.01)));
    g.add(at(BX(W * 0.5, H * 0.2, 0.02, gold, 0.01), 0, 0.08 + H * 0.2, D * 0.44));           // a gold panel on its front
    lever(g, W / 2 + 0.04, 0.08 + H * 0.5, 0.05);
    return { g };
  }
  // ═════════ A TABLE BORED OUT OF ROCK ═════════ (the owner, 2026-12-29: "fix the tables with board out faces of the table"; "A bored out rock based table with velt top"): one boulder of the Casino's own dark
  // rock, left raw all round and chipped, its top cut flat and bored out, the cloth laid in the hollow, a little under the rim. RX, RZ: the cloth's half sizes; p: how square its outline is (2 an oval); y: the cloth's height.
  // Its faces in five tones, a mesh for each. Every size and tone the agent's, provisional
  const ROCK = ['#3a3b40', '#4c4d53', '#5d5e65', '#424348', '#6a6b73'].map(c => S.std(c, 0, 0.95)), CUT = S.std('#85868d', 0, 0.8), BORE = S.std('#26272b', 0, 0.9), hs = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };
  function boulder(g, RX, RZ, p, y, N, seed) {
    const rim = i => 0.105 + 0.05 * hs(i % N, seed + 7), lump = i => 0.5 + 0.5 * Math.sin(i / N * TAU * 3 + seed) * Math.cos(i / N * TAU * 5 + seed * 2), out = [[0, 0.16, 0.12], [0.16, 0.24, 0.12], [y * 0.5, 0.1, 0.15], [y * 0.8, 0.2, 0.13], [y + 0.07, 0.25, 0.1]];   // (up its side: the height, how far out from the cloth, how rough)
    const at2 = (i, d) => { const a = i / N * TAU, c = Math.cos(a), q = Math.sin(a), r = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(q), p), -1 / p); return [(RX + d) * r * c, (RZ + d) * r * q]; };
    const ring = []; for (let i = 0; i < N; i++) { const C = out.map(([h, d, n], r) => { const [x, z] = at2(i, d + n * (hs(i, seed + r) * 2 - 1) * 0.8 + 0.12 * (lump(i + r) - 0.5)); return [x, h + (r === 4 ? 0.13 * hs(i, seed + 24) * lump(i) : r ? 0.1 * (hs(i, seed + 20 + r) - 0.5) : 0), z]; }); let q = at2(i, 0.125 + 0.03 * hs(i, seed + 9)); C.push([q[0], y + rim(i), q[1]]); q = at2(i, 0.015); C.push([q[0], y + rim(i) - 0.012, q[1]]); q = at2(i, -0.012); C.push([q[0], y - 0.01, q[1]]); ring.push(C); }
    const lots = new Map(), tri = (m, a, b, c) => { let L = lots.get(m); if (!L) lots.set(m, L = []); L.push(...a, ...b, ...c); };
    for (let i = 0; i < N; i++) { const A = ring[i], B = ring[(i + 1) % N]; for (let r = 0; r < A.length - 1; r++) { const pick = k => r === 5 ? CUT : r === 6 ? BORE : ROCK[Math.floor(hs(i * 2 + k, seed + r * 5) * ROCK.length)]; if ((i + r) % 2) { tri(pick(0), A[r], A[r + 1], B[r + 1]); tri(pick(1), A[r], B[r + 1], B[r]); } else { tri(pick(0), A[r], A[r + 1], B[r]); tri(pick(1), B[r], A[r + 1], B[r + 1]); } } }
    for (const [m, L] of lots) { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(L, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(L.length / 3 * 2), 2)); q.computeVertexNormals(); g.add(new T.Mesh(q, m)); }
    return at2;
  }
  // the cloth in the hollow: a deep green nap, brushed, dark where the rim shades it; `draw` prints on it. One plane cut to the outline
  function cloth(g, at2, y, RX, RZ, N, draw) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * RZ / RX); const x = c.getContext('2d'), w = c.width, h = c.height; x.fillStyle = '#17583a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) { const X = hs(i, 1) * w, Y = hs(i, 2) * h, l = 5 + hs(i, 3) * 13; x.strokeStyle = hs(i, 4) > 0.5 ? 'rgba(120,220,160,0.05)' : 'rgba(0,14,6,0.10)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + l, Y + l * 0.35); x.stroke(); }
    x.save(); x.scale(1, h / w); let q = x.createRadialGradient(w * 0.44, w * 0.42, w * 0.04, w / 2, w / 2, w * 0.56); q.addColorStop(0, 'rgba(120,230,165,0.22)'); q.addColorStop(0.55, 'rgba(60,150,100,0.04)'); q.addColorStop(0.84, 'rgba(0,14,8,0.30)'); q.addColorStop(1, 'rgba(0,6,4,0.78)'); x.fillStyle = q; x.fillRect(0, 0, w, w); x.restore(); if (draw) draw(x, w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const P = [0, y, 0], U = [0.5, 0.5], I = [], nn = []; for (let i = 0; i < N; i++) { const [a, b] = at2(i, 0); P.push(a, y, b); U.push(0.5 + a / RX / 2, 0.5 - b / RZ / 2); I.push(0, 1 + (i + 1) % N, 1 + i); } for (let i = 0; i <= N; i++) nn.push(0, 1, 0);
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); ge.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); ge.setIndex(I); g.add(new T.Mesh(ge, new T.MeshBasicMaterial({ map: t, toneMapped: false })));
  }
  // ═════════ THE ROULETTE TABLE (3 by 2) ═════════
  function roulette() {
    const g = G(), Ht = px(30), at2 = boulder(g, 1.36, 0.84, 4, Ht + 0.012, 36, 40); cloth(g, at2, Ht + 0.012, 1.36, 0.84, 36);
    // the betting grid, in gold lines and numbers, on the east two thirds
    const grid = face(1.7, 1.2, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#e8c65a'; c.lineWidth = 4; const cols = 12, rows = 3; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const n = i * 3 + (3 - j); const x = i * w / cols, y = j * h * 0.75 / rows; c.fillStyle = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(n) ? '#b3202a' : '#141418'; c.fillRect(x + 4, y + 4, w / cols - 8, h * 0.75 / rows - 8); c.strokeRect(x + 2, y + 2, w / cols - 4, h * 0.75 / rows - 4); txt(c, String(n), x + w / cols / 2, y + h * 0.75 / rows / 2, 22, '#f8eed0'); } c.strokeRect(2, h * 0.77, w - 4, h * 0.21); txt(c, '1st 12      2nd 12      3rd 12', w / 2, h * 0.875, 34, '#e8c65a'); }, 0.75);
    grid.material.transparent = true; grid.rotation.x = -PI / 2; grid.scale.setScalar(0.9); g.add(at(grid, 0.46, Ht + 0.02, 0));
    // the wheel, at the west end: a wooden bowl, its pockets red and black, a brass turret
    const wx = -0.84, wy = Ht + 0.02;
    g.add(at(cylM(0.42, 0.44, 0.1, woodDk, 32), wx, wy + 0.05, 0));
    const pockets = face(0.76, 0.76, (c, w, h) => { const n = 37; for (let i = 0; i < n; i++) { c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, w / 2, i / n * TAU, (i + 1) / n * TAU); c.closePath(); c.fillStyle = i === 0 ? '#1f9a55' : i % 2 ? '#c0202a' : '#141418'; c.fill(); } c.beginPath(); c.arc(w / 2, h / 2, w * 0.3, 0, TAU); c.fillStyle = '#7a5a30'; c.fill(); c.strokeStyle = '#e8c65a'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + Math.cos(i * PI / 2) * w * 0.3, h / 2 + Math.sin(i * PI / 2) * w * 0.3); c.stroke(); } }, 0.85);
    pockets.rotation.x = -PI / 2; g.add(at(pockets, wx, wy + 0.102, 0));
    g.add(at(cylM(0.035, 0.06, 0.12, brass, 12), wx, wy + 0.16, 0)); g.add(at(new T.Mesh(new T.SphereGeometry(0.035, 12, 8), gold), wx, wy + 0.23, 0));
    g.add(at(new T.Mesh(new T.SphereGeometry(0.025, 10, 8), S.std('#f4f4f0', 0.1, 0.2)), wx + 0.3, wy + 0.12, 0.05));   // the ball
    // chips on the felt, and the dealer's rake
    chips(g, 0.2, 0.25, 5, '#b3202a'); chips(g, 0.6, -0.2, 3, '#1f4fbf'); chips(g, 0.95, 0.3, 4, '#f0f0e8'); chips(g, -0.2, -0.45, 6, '#e8b020');
    const rake = cylM(0.008, 0.008, 0.6, woodDk, 6); rake.rotation.z = PI / 2; g.add(at(rake, 0.4, Ht + 0.03, 0.62));
    return { g };
  }
  // ═════════ JACKPOT (2 by 1): THE OWNER, A SLOT MACHINE BOLTED BEHIND HIS COUNTER ═════════
  function jackpot() {
    const g = G(), W = 1.5, D = 0.8, H = px(128);
    // bolted down: a steel base plate with bolts
    g.add(at(BX(W + 0.2, 0.06, D + 0.1, mt.steelDk, 0.01), 0, 0.03, 0));
    [[-0.78, -0.4], [0.78, -0.4], [-0.78, 0.4], [0.78, 0.4]].forEach(([x, z]) => g.add(at(cylM(0.03, 0.03, 0.04, brass, 8), x, 0.08, z)));
    // the body: a tall rounded cabinet in red with a gold band, a rounded crown
    g.add(at(BX(W, H * 0.62, D, red, 0.06), 0, 0.06 + H * 0.31, 0));
    g.add(at(BX(W + 0.04, 0.07, D + 0.04, gold, 0.02), 0, 0.06 + H * 0.62, 0));
    const cy = 0.06 + H * 0.62 + 0.07; g.add(at(BX(W * 0.92, 0.52, D * 0.7, redDk, 0.1), 0, cy + 0.26, -0.08));   // his crown, behind his face
    // the face: one big reel window, framed in gold and ringed with bulbs, showing his mood (HAPPY at rest)
    const fy = 0.06 + H * 0.62 + 0.1, fz = D / 2 + 0.01;
    g.add(at(BX(W * 0.66, W * 0.52, 0.06, gold, 0.03), 0, fy + 0.05, fz - 0.02));
    const mood = face(W * 0.56, W * 0.42, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e8dcc0'); gr.addColorStop(0.2, '#fffaf0'); gr.addColorStop(0.8, '#fffaf0'); gr.addColorStop(1, '#e8dcc0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(w / 2, h / 2, h * 0.38, 0, TAU); c.fill(); c.strokeStyle = '#a8701a'; c.lineWidth = 6; c.stroke();
      c.fillStyle = '#3a2410'; c.beginPath(); c.ellipse(w / 2 - h * 0.13, h * 0.42, h * 0.04, h * 0.065, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(w / 2 + h * 0.13, h * 0.42, h * 0.04, h * 0.065, 0, 0, TAU); c.fill();
      c.lineWidth = 8; c.strokeStyle = '#3a2410'; c.beginPath(); c.arc(w / 2, h * 0.52, h * 0.2, 0.15 * PI, 0.85 * PI); c.stroke();
      c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, 0, w, h * 0.1); c.fillRect(0, h * 0.9, w, h * 0.1); }, 0.95);
    g.add(at(mood, 0, fy + 0.05, fz + 0.015));
    const bw = W * 0.33, bh = W * 0.26, ring = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ring.push([Math.cos(a) * bw, fy + 0.05 + Math.sin(a) * bh, fz + 0.02]); } bulbsAlong(g, ring, 0.028);
    // his marquee on the crown: JACKPOT in lights
    const mq = face(W * 0.7, 0.18, (c, w, h) => { c.fillStyle = '#2a0a0c'; c.fillRect(0, 0, w, h); txt(c, 'JACKPOT', w / 2, h / 2 + 2, h * 0.72, '#ffd23a'); }, 1);
    g.add(at(BX(W * 0.74, 0.2, 0.06, black, 0.02), 0, cy + 0.62, 0.0)); g.add(at(mq, 0, cy + 0.62, 0.035));   // his name in lights, on top
    // the lower body: a gold panel with a $, and the coin tray spilling coins (the owner: "Coins spill")
    g.add(at(BX(W * 0.6, H * 0.22, 0.03, gold, 0.02), 0, 0.06 + H * 0.36, fz));
    const sign = face(W * 0.5, H * 0.17, (c, w, h) => { c.fillStyle = '#7a0d12'; c.fillRect(0, 0, w, h); txt(c, '$ $ $', w / 2, h / 2 + 2, h * 0.7, '#ffd23a'); }, 0.9);
    g.add(at(sign, 0, 0.06 + H * 0.36, fz + 0.02));
    g.add(at(BX(W * 0.55, 0.1, 0.16, mt.steel, 0.02), 0, 0.06 + H * 0.12, fz + 0.06));
    for (let i = 0; i < 9; i++) { const c = cylM(0.035, 0.035, 0.01, gold, 12); c.rotation.set(0.4 * (i % 3 - 1), 0, 0.3 * ((i * 7) % 3 - 1)); g.add(at(c, -0.25 + i * 0.06, 0.06 + H * 0.12 + 0.06 + (i % 2) * 0.01, fz + 0.08 + ((i * 5) % 3 - 1) * 0.03)); }
    // two stubby arms, resting on his counter's back edge, and his lever on his right side
    [-1, 1].forEach(sd => { const arm = cylM(0.06, 0.07, 0.4, redDk, 12); arm.rotation.set(PI / 2.6, 0, sd * 0.2); g.add(at(arm, sd * (W / 2 + 0.02), 0.06 + H * 0.4, fz - 0.05));
      g.add(at(new T.Mesh(new T.SphereGeometry(0.085, 14, 10), brass), sd * (W / 2 + 0.06), 0.06 + H * 0.33, fz + 0.14)); });
    lever(g, W / 2 + 0.06, 0.06 + H * 0.58, -0.1, 1.5);
    return { g };
  }
  // ═════════ HIS COUNTER (4 by 1) ═════════
  function counter(L) {
    const g = G(), Wd = 0.7, Ht = px(36);
    g.add(at(BX(L - 0.04, Ht, Wd, red, 0.03), 0, Ht / 2, 0));
    g.add(at(BX(L, 0.06, Wd + 0.06, black, 0.02), 0, Ht + 0.03, 0));                          // the top
    g.add(at(BX(L - 0.02, 0.05, 0.02, brass, 0.01), 0, Ht * 0.25, Wd / 2 + 0.005));             // a brass band, and a gold rail along the top's front
    g.add(at(BX(L, 0.025, 0.03, gold, 0.01), 0, Ht + 0.065, Wd / 2 + 0.02));
    for (let i = 0; i < L * 3; i++) g.add(at(new T.Mesh(new T.SphereGeometry(0.018, 8, 6), bulbW), -L / 2 + 0.17 + i * (L - 0.34) / (L * 3 - 1), Ht * 0.62, Wd / 2 + 0.012));
    const top = G(); top.position.y = Ht + 0.06; g.add(top);
    chips(top, -L / 2 + 0.4, 0.05, 7, '#b3202a'); chips(top, -L / 2 + 0.5, -0.1, 5, '#1f4fbf'); chips(top, -L / 2 + 0.62, 0.08, 9, '#e8b020'); chips(top, L / 2 - 0.5, 0, 4, '#f0f0e8');
    top.add(at(cylM(0.06, 0.07, 0.03, brass, 14), L / 2 - 0.9, 0.015, 0.05)); top.add(at(new T.Mesh(new T.SphereGeometry(0.05, 14, 8, 0, TAU, 0, PI / 2), gold), L / 2 - 0.9, 0.03, 0.05));   // the bell
    const sign = face(0.9, 0.16, (c, w, h) => { c.fillStyle = '#141418'; c.fillRect(0, 0, w, h); txt(c, 'CASHIER', w / 2, h / 2 + 2, h * 0.66, '#ffd23a'); }, 0.95);
    g.add(at(sign, 0, Ht * 0.62 + 0.08, Wd / 2 + 0.02));
    return { g };
  }

  // ═════════ THE HOLD'EM TABLE (4 by 3): an oval poker table, the one js/holdem.js plays on ═════════
  function holdem() {
    const g = G(), Ht = px(30), RX = 1.82, RZ = 1.28;   // the cloth's radii, inside the 4x3 footprint
    // bored out of one rock (boulder, above); on the cloth the betting line and HOLD'EM, printed in characters (the owner, 2026-12-29: "Make is ascii aesthetic")
    const at2 = boulder(g, RX, RZ, 2, Ht + 0.037, 44, 3);
    cloth(g, at2, Ht + 0.037, RX, RZ, 44, (c, w, h) => {
      const nx = 66, ny = 30, cw = w / nx, ch = h / ny, W = { H: ['#..#', '#..#', '####', '#..#', '#..#'], O: ['.##.', '#..#', '#..#', '#..#', '.##.'], L: ['#...', '#...', '#...', '#...', '####'], D: ['###.', '#..#', '#..#', '#..#', '###.'], "'": ['#', '#', '.', '.', '.'], E: ['####', '#...', '###.', '#...', '####'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'] };
      const big = new Set(), word = [..."HOLD'EM"], wide = word.reduce((n, k) => n + W[k][0].length + 1, -1); let x0 = Math.round((nx - wide) / 2); for (const k of word) { W[k].forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') big.add((x0 + i) + ',' + (6 + j)); })); x0 += W[k][0].length + 1; }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold ' + Math.round(ch * 1.1) + 'px Menlo, "DejaVu Sans Mono", monospace';
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = (i + 0.5) / nx * 2 - 1, v = (j + 0.5) / ny * 2 - 1, r = Math.hypot(u, v), b = big.has(i + ',' + j); if (!b && Math.abs(r - 0.83) >= 0.028) continue;
        const a = Math.atan2(v / 1.28, u / 1.82), t = Math.abs(Math.sin(a)), q = b ? '#' : t > 0.86 ? '=' : t < 0.42 ? '|' : u * v > 0 ? '/' : '\\'; c.fillStyle = b ? '#ffc46b' : '#7dffb0'; for (const [dx, dy] of [[0, 0], [1.5, 0], [0, 1.5]]) c.fillText(q, (i + 0.5) * cw + dx, (j + 0.5) * ch + dy); }
    });
    const topG = G(); topG.position.y = Ht + 0.04; g.add(topG);
    const cardBack = S.std('#6e1238', 0.2, 0.35);
    // a hole bored in the rim beside every seat, for a cup; nothing else on the cloth: the live game deals its own cards, chips and dealer button there (view3d/gameview.js holdemTick)
    for (const k of [5, 13, 19, 27, 35, 41]) { const [cx, cz] = at2(k, 0.068); topG.add(at(cylM(0.05, 0.05, 0.03, S.std('#0c0c0e', 0, 0.9), 14), cx, 0.118, cz)); }
    // the deck alone, on the east rail: the live cards fly in from it
    const deck = BX(0.16, 0.06, 0.24, cardBack, 0.01); deck.rotation.y = 0.5; topG.add(at(deck, 1.38, 0.03, -0.72));
    return { g };
  }
  PROPS.casino = { variants: ['slot_machine', 'roulette_table.3x2', 'jackpot.2x1', 'casino_counter.4x1', 'holdem_table.4x3'], canvas: [1800, 1000], exposure: 1.0, build(name) {
    const [kind, dims] = name.split('.');
    if (kind === 'slot_machine') return slot();
    if (kind === 'roulette_table') return roulette();
    if (kind === 'jackpot') return jackpot();
    if (kind === 'casino_counter') return counter(dims ? +dims.split('x')[0] : 4);
    if (kind === 'holdem_table') return holdem();
    throw new Error('no such casino variant ' + name);
  } };
})();
