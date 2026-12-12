// ── THE GROUND LINE · Nos. 952-954 (the owner, 2026-12-11: "Start building"; docs/GROUND-LINE.md §3, §3.4, §5) ───────────────────────────────────────────────────────────────────────────
// The three GROUND forms' approved models, moved into the game's forms from their design file (design/evolutions/ground/ground-drafts.js, where the drafts and the pictures' tool
// stay as history). Each one's shape is its approved draft's, point for point; what changed for the game is said here:
//   952  DUSTJAW, the GROUND BRAWLER (the design file's 9946, round 4; the owner: "Yes, that's the worm"): a smooth, bare, pink-brown worm standing out of a ring of rubble, a rounded
//        tip with a mouth in its end, the teeth set back inside; no feathers, no feelers. At rest it "Sways, feeling the air". Its action: it straightens, stretches forward and
//        opens its mouth (its bite's lunge).
//   953  ADOBE, the GROUND MAGE (9945, rounds 2 and 5; "Yes, that's ADOBE"): a square bell built of grey bricks on four big square blocks, a pale brick a little way out of its
//        face, its core's light between the bricks. At rest its "Bricks keep shifting". Its action: the brick slides out and the light swells (it casts).
//   954  DUST FEELER, the GROUND TECHNICIAN (9947, round 5; "Feelers A", "Feelers: right now", "Yes, that's DUST FEELER"): two black feelers angled forward, one row of bristles on
//        the forward side of each, out of mounds of dry dirt; the insect is never seen. At rest they "Twitch and test". Its action: the feelers dip forward, the mounds heave.
// FOR THE GAME (not in the drafts):
//   THE FRONT    the drafts were drawn with their front along +x; a form's front is +z (view3d/gameview.js faceOf, design/evolutions/bake.js): each body is turned a quarter turn inside its group.
//   THE CLOCKS   update(t, act): t is the idle loop's time (ph = 1.6 t runs once round it; the loop is about a second of play). The approved drafts moved slowly (a sway of several
//                seconds, a twitch now and then, a brick shifting every few seconds), which a one-second loop cannot hold. So each returns `ts` beside its update: the view writes its own
//                clock there, in seconds (view3d/attacks_ground.js, each frame), and the slow motion runs on it. Without it (the baked 2D sheets, any other user) the motion is a small
//                sway that closes the loop, ADOBE's bricks standing as the approved pictures show them. (`lt`, `la`: the pose last asked for, so the view can pose it again as it first
//                gives its clock.)
//   ADOBE'S DRAWS  its 49 wall bricks are fused into three meshes (one a material) and its lit insides into one, each brick's and box's points kept, so its shifting bricks cost three
//                draws, not 49, and the light can swell in the view (which repaints and merges a form's still meshes: view3d/core.js mergeRigid). They are marked dynamic by hand:
//                the idle loop does not move them, so the view's merge would take them for still.
// The colours (ADOBE's core light, the worm's skin's exact shades), the sizes and the motion are the agent's, PROVISIONAL (docs/GROUND-LINE.md §6); the shapes follow the owner's
// sketches and words (the notes are quoted in the design file and in docs/GROUND-LINE.md §3.4, §3.5).
(function () {
  const GLOW = '#ffdf9a', HALO = '#f0932e';     // ADOBE's core light, and the warmer haze round it: the agent's, PROVISIONAL
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  // DRY CRACKED DIRT (the owner: "Dry cracked dirt": dusty grey-brown with cracks all over, like a dried-up riverbed). A tiling canvas texture: the plates of a Voronoi
  // pattern (big plates parted by wide dark cracks of uneven width, each plate paler in its middle), and a finer, fainter web of hairline cracks inside them. It is
  // the colour and the bump (the cracks sink). The same pattern in grey is ADOBE's block, and paler its bricks.
  function dirtTex(size, s0, rgb, dark) {
    seed = s0; const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), img = g.createImageData(size, size), d = img.data;
    const pts = n => { const P = []; for (let i = 0; i < n; i++) P.push([rnd() * size, rnd() * size, 0.95 + 0.1 * rnd()]); return P; }, P1 = pts(20), P2 = pts(110);
    const edge = (P, x, y) => { let d1 = 1e9, d2 = 1e9, k = 0;
      for (let i = 0; i < P.length; i++) { let dx = Math.abs(x - P[i][0]), dy = Math.abs(y - P[i][1]); if (dx > size / 2) dx = size - dx; if (dy > size / 2) dy = size - dy; const q = dx * dx + dy * dy; if (q < d1) { d2 = d1; d1 = q; k = i; } else if (q < d2) d2 = q; }
      return [Math.sqrt(d2) - Math.sqrt(d1), k, Math.sqrt(d1)]; };
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const [e1, k1, c1] = edge(P1, x, y), [e2] = edge(P2, x, y);
      const w = size * 0.014 * (0.55 + 0.9 * (0.5 + 0.5 * Math.sin(x * TAU / size * 2 + 1.3) * Math.sin(y * TAU / size * 3 + 0.4)));   // the cracks' width wanders
      const crack = sm(1 - e1 / w), lip = Math.max(0, 1 - e1 / (w * 5)), hair = 0.42 * sm(1 - e2 / (size * 0.006));
      const tone = P1[k1][2] * (1.05 - 0.13 * lip - 0.05 * Math.min(1, c1 / (size * 0.16))) * (0.96 + 0.08 * rnd()), m = Math.max(crack, hair), o = (y * size + x) * 4;
      for (let j = 0; j < 3; j++) d[o + j] = Math.max(0, Math.min(255, rgb[j] * tone * (1 - m) + dark[j] * m));
      d[o + 3] = 255; }
    g.putImageData(img, 0, 0);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const TEXS = {}, tex = (key, s0, rgb, dark) => TEXS[key] || (TEXS[key] = dirtTex(256, s0, rgb, dark));
  const matOf = (base, rx, ry, o) => { const t = base.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); o = o || {};
    const m = new T.MeshStandardMaterial({ color: o.tint || 0xffffff, map: t, bumpMap: t, bumpScale: o.bump === undefined ? 0.03 : o.bump, roughness: 0.97, metalness: 0, flatShading: !!o.flat }); m.envMapIntensity = 0.3; return m; };
  const dirtMat = (rx, ry, o) => matOf(tex('dirt', 11, [176, 164, 146], [60, 50, 42]), rx, ry, o);
  const greyMat = (rx, ry, o) => matOf(tex('grey', 11, [143, 145, 148], [52, 54, 58]), rx, ry, o);
  const brickMat = (rx, ry, o) => matOf(tex('brick', 23, [203, 201, 195], [96, 95, 92]), rx, ry, o);
  const DARK = () => new T.MeshStandardMaterial({ color: 0x150e09, roughness: 1, metalness: 0 });

  // a clod of dirt: a faceted lump, every corner nudged (by where it is, so the faces stay joined)
  function clod(r, s0, sq, mat) {
    const geo = new T.IcosahedronGeometry(r, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.24 * Math.sin(x / r * 5.1 + s0) * Math.sin(y / r * 4.3 + s0 * 1.7) + 0.13 * Math.sin(z / r * 7.7 + s0 * 0.6);
      p.setXYZ(i, x * k, y * k * (sq || 0.7), z * k); }
    geo.computeVertexNormals(); return new T.Mesh(geo, mat);
  }
  // cracks in the floor round a spot: thin dark wedges running outward, each wandering a little
  function cracks(n, r0, r1, s0) {
    seed = s0; const pos = [];
    for (let k = 0; k < n; k++) { let a = k * TAU / n + 0.5 * (rnd() - 0.5), r = r0, w = 0.02 + 0.012 * rnd(); const L = r1 * (0.7 + 0.45 * rnd()), steps = 5; let px = Math.cos(a) * r, pz = Math.sin(a) * r;
      for (let i = 0; i < steps; i++) { a += 0.5 * (rnd() - 0.5); const r2 = r + (L - r0) / steps, qx = Math.cos(a) * r2, qz = Math.sin(a) * r2, w2 = w * (1 - (i + 1) / steps), nx = -Math.sin(a), nz = Math.cos(a);
        pos.push(px - nx * w, 0, pz - nz * w, px + nx * w, 0, pz + nz * w, qx + nx * w2, 0, qz + nz * w2, px - nx * w, 0, pz - nz * w, qx + nx * w2, 0, qz + nz * w2, qx - nx * w2, 0, qz - nz * w2);
        px = qx; pz = qz; r = r2; w = w2; } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x140d08, side: T.DoubleSide })); m.position.y = 0.006; return m;
  }
  // ── A BRISTLED FEELER: DUST FEELER's two (the owner, of the full black feathers of draft 3: "Make them thinner, one forward bristles on each"; then, of
  //    draft 4, a thin wire of a stalk with a sparse comb of hairs: "Too skinny") ──
  // A black stalk along a curve, and rows of short, stiff black bristles along it; each row runs out one way from the stalk, a little toward its tip.
  // DRAFT 5: the stalk is a sturdy one, about twice as thick as draft 4's wire, shaped like the blades of the owner's sketch (a little waisted at the root,
  // fullest a third of the way up, to a point at the tip); the bristles stand closer together, each a little broader, and start at the stalk's surface.
  // With its bristles a feeler is about a sixth as wide as it is long, as the sketch draws them (draft 3's feathers were over a third; draft 4 a wire).
  // Plain black, no sand. (Drafts 1 to 3 were feathers: thin, then full with sandy dirt, then full and plain black; they are in this file's history.)
  // o: len its length; az the way it leans (0: forward, +x); e0, e1 its rise at root and tip; ph its phase; s0 its seed; r0 the stalk's radius where it is fullest;
  // rows: for each row of bristles, the way it runs: [toward the shaft's upper, back side (-1: its forward, under side), to its side, toward its tip];
  // nb bristles in a row; bl a bristle's length; hb half its width at the shaft; tap how far it dips to tap the air ("Twitch and test")
  function bristled(o) {
    const len = o.len, az = o.az, e0 = o.e0, e1 = o.e1, ph = o.ph, N = 40, M2 = 8, HB = o.hb, fg = G();
    seed = o.s0; const br = [];
    o.rows.forEach((row, ri) => { for (let k = 0; k < o.nb; k++) br.push([row, 0.08 + 0.88 * (k + 0.5 * (ri % 2)) / o.nb, 0.8 + 0.4 * rnd()]); });   // its row, where on the shaft, its length's share
    const sp = new Float32Array((N + 1) * M2 * 3), si = []; for (let i = 0; i < N; i++) for (let j = 0; j < M2; j++) { const a = i * M2 + j, a2 = i * M2 + (j + 1) % M2; si.push(a, a2, a + M2, a2, a2 + M2, a + M2); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setIndex(si); const shaft = new T.Mesh(sg, BRISTLE.shaft()); shaft.frustumCulled = false; fg.add(shaft);
    const vp = new Float32Array(br.length * 18), vg = new T.BufferGeometry(); vg.setAttribute('position', new T.BufferAttribute(vp, 3)); const hairs = new T.Mesh(vg, BRISTLE.hair()); hairs.frustumCulled = false; fg.add(hairs);
    const P = [], D = [], Nn = [], W = []; for (let i = 0; i <= N; i++) { P.push([0, 0, 0]); D.push([0, 0, 0]); Nn.push([0, 0, 0]); W.push([0, 0, 0]); }
    const prof = s => o.bl * (0.35 + 0.65 * sm((s - 0.04) / 0.2)) * (1 - 0.65 * sm((s - 0.7) / 0.3));   // the bristles' length along the shaft: short at the root, soon full, shorter again toward the tip
    const rad = s => o.r0 * (0.72 + 0.28 * sm(s / 0.3)) * (1 - 0.7 * sm((s - 0.35) / 0.65)) * (1 - 0.55 * sm((s - 0.9) / 0.1)) + 0.004;   // the stalk's radius along it: waisted at the root, fullest a third of the way up, to a point
    const C = [0, 0, 0];
    const at = (s, out) => { const f = Math.max(0, Math.min(N - 1e-6, s * N)), i = Math.floor(f), u = f - i; for (let k = 0; k < 3; k++) out[k] = P[i][k] + (P[i + 1][k] - P[i][k]) * u; return i; };
    // t: the idle loop's time; ts: the view's own clock in seconds, if it gives one: then the feeler sways slowly, trembles now and then and dips to tap the air, as the
    // approved draft moved; without it (the baked 2D sheets) a small sway that closes the loop, no twitch. (The twitch about every 5 s and the tap every 7 s, a feeler: the agent's.)
    fg.pose = (t, ac, ts) => { const ds = len / N, live = ts !== undefined; let x = 0, y = -0.04, z = 0;
      const flick = live ? 0.22 * Math.pow(Math.max(0, Math.sin(1.3 * ts + ph)), 20) * Math.sin(25 * ts) : 0, tap = live ? (o.tap || 0) * Math.pow(Math.max(0, Math.sin(0.9 * ts + ph * 1.3 + 2)), 14) : 0;   // a quick tremble now and then; a dip to tap the air (the two at different times)
      const swE = live ? 0.07 * Math.sin(1.7 * ts + ph) : 0.04 * Math.sin(1.6 * t + ph), swA = live ? 0.1 * Math.sin(1.1 * ts + ph * 1.7) : 0.05 * Math.sin(1.6 * t + ph * 1.7);
      for (let i = 0; i <= N; i++) { const s = i / N, e = e0 + (e1 - e0) * Math.pow(s, 1.25) + (swE + flick - tap) * s - 0.5 * ac * s, a = az * (1 - 0.45 * ac) + swA * s;
        const ce = Math.cos(e), se = Math.sin(e), ca = Math.cos(a), sa = Math.sin(a);
        P[i][0] = x; P[i][1] = y; P[i][2] = z; D[i][0] = ca * ce; D[i][1] = se; D[i][2] = sa * ce; Nn[i][0] = -ca * se; Nn[i][1] = ce; Nn[i][2] = -sa * se; W[i][0] = -sa; W[i][1] = 0; W[i][2] = ca;
        const r = rad(s);
        for (let j = 0; j < M2; j++) { const q = j / M2 * TAU, cq = Math.cos(q), sq = Math.sin(q), k = (i * M2 + j) * 3; sp[k] = x + (Nn[i][0] * cq + W[i][0] * sq) * r; sp[k + 1] = y + Nn[i][1] * cq * r; sp[k + 2] = z + (Nn[i][2] * cq + W[i][2] * sq) * r; }
        x += D[i][0] * ds; y += D[i][1] * ds; z += D[i][2] * ds; }
      let k = 0; const w3 = (px, py, pz) => { vp[k] = px; vp[k + 1] = py; vp[k + 2] = pz; k += 3; };
      for (const [row, s, share] of br) { const i = at(s, C), d = D[i], n = Nn[i], w = W[i], rs = rad(s), L = 1.05 * rs + prof(s) * share;   // a bristle's length is counted from the stalk's surface
        let ex = n[0] * row[0] + w[0] * row[1] + d[0] * row[2], ey = n[1] * row[0] + w[1] * row[1] + d[1] * row[2], ez = n[2] * row[0] + w[2] * row[1] + d[2] * row[2]; const el = Math.hypot(ex, ey, ez) || 1; ex /= el; ey /= el; ez /= el;
        let cx = d[1] * ez - d[2] * ey, cy = d[2] * ex - d[0] * ez, cz = d[0] * ey - d[1] * ex; const cl = Math.hypot(cx, cy, cz) || 1; cx /= cl; cy /= cl; cz /= cl;   // across the bristle: its second blade, so it shows from any side
        const tx = C[0] + ex * L, ty = C[1] + ey * L, tz = C[2] + ez * L, b0 = 0.8 * rs, bx = C[0] + ex * b0, by = C[1] + ey * b0, bz = C[2] + ez * b0;   // its root, just under the stalk's surface
        w3(bx - d[0] * HB, by - d[1] * HB, bz - d[2] * HB); w3(bx + d[0] * HB, by + d[1] * HB, bz + d[2] * HB); w3(tx, ty, tz);
        w3(bx - cx * HB, by - cy * HB, bz - cz * HB); w3(bx + cx * HB, by + cy * HB, bz + cz * HB); w3(tx, ty, tz); }
      sg.attributes.position.needsUpdate = true; sg.computeVertexNormals(); vg.attributes.position.needsUpdate = true; vg.computeVertexNormals(); };
    return fg;
  }
  const BRISTLE = { _s: null, _h: null,
    shaft() { if (!this._s) { this._s = new T.MeshStandardMaterial({ color: 0x0e0e11, roughness: 0.4, metalness: 0.15 }); this._s.envMapIntensity = 0.7; } return this._s; },
    hair() { if (!this._h) { this._h = new T.MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.6, metalness: 0.04, side: T.DoubleSide }); this._h.envMapIntensity = 0.4; } return this._h; } };

  // ── DUSTJAW, the GROUND Brawler ("Brawler"; "Always up, as sketched"; "Lunges and bites"; "The worm should be smooth and natural looking") ──
  // The sketch: a worm's long body rising out of a heap of rubble and bending over at the top, its head a round mouth with jagged teeth; no eyes, no limbs.
  // DRAFT 3 (GROUND-LINE.md §3.4, §3.5): skin "Smooth and bare", "A: pink-brown"; "The teeth sunken within a wiener tipped head"; then, of draft 2 (a plain rounded
  // tip, the teeth never shown): "Worm: show its teeth". So its head ends in a smooth rounded tip, like the end of a sausage, with a round mouth in the end of it:
  // the skin rolls in at a soft lip, and the teeth are set back inside, two rings of them pointing in. From the side the teeth do not show; looking into the mouth
  // they do. It opens the mouth a little wider as it bites. It "Sways, feeling the air".
  // NO FEATHERS AND NO FEELERS ON THE WORM (the owner, 2026-12-11, on seeing them drawn on its head: the agent had misread two answers as the worm's).
  // (Draft 1 had a flared mouth with the teeth on its rim; draft 2 a closed tip.)
  // One smooth body, a worm's (paler underneath, very finely ringed, a paler saddle band low down), out of a dark hole; a ring of rubble and cracked floor round it
  // (they travel with it: those are the dry cracked dirt).
  function dustjaw() {
    const g = G(), b = G(); g.add(b); b.scale.setScalar(2.3); b.rotation.y = -PI / 2;   // (drawn with its front along +x; a form's front is +z)
    const K = 76, ND = 9, M2 = 32, L0 = 1.42, RT = 0.15, CAP = 0.19;   // rings along the body to where its tip starts to round; rings over the rounded tip; points round a ring; its length; its radius at the tip; how long the rounding is
    // the end of the head after the rounding, ring by ring: how far along from where the rounding starts, its radius, what it is (1 the lip, 2 inside the mouth, 3 the throat), its shade
    const LIP = [[0.150, 0.092, 1, 1], [0.1555, 0.083, 1, 1], [0.1535, 0.075, 1, 1], [0.146, 0.070, 2, 1], [0.125, 0.066, 2, 0.8], [0.097, 0.060, 2, 0.55], [0.072, 0.05, 3, 1], [0.062, 0, 3, 1]];
    const CN = ND + LIP.length, NR = K + 1 + CN, OPEN = 0.3;            // (OPEN: how much wider the mouth is as it bites)
    const lin = h => new T.Color(h).convertSRGBToLinear();   // (colours written as they should look on screen)
    const BACK = lin(0xa9705c), BELLY = lin(0xdcaa94), BAND = lin(0xd09a86), HEAD = lin(0x99604f), LIPC = lin(0x8a5346), GUM = lin(0x5c2c24), THROAT = lin(0x150e09);
    const skin = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.48, metalness: 0 }); skin.envMapIntensity = 0.5;
    const lump = dirtMat(1, 1, { flat: true }), dark = DARK();
    const tooth = new T.MeshStandardMaterial({ color: 0xece2cb, roughness: 0.55, metalness: 0, flatShading: true });
    const hole = new T.Mesh(new T.CircleGeometry(0.27, 24), dark); hole.rotation.x = -PI / 2; hole.position.y = 0.008; b.add(hole);
    b.add(cracks(9, 0.3, 0.58, 31));
    seed = 5;
    for (let i = 0; i < 11; i++) { const a = i * TAU / 11 + 0.4 * (rnd() - 0.5), r = 0.3 + 0.09 * rnd(), s = 0.075 + 0.07 * rnd(), c = clod(s, 3 + i * 7, 0.62 + 0.25 * rnd(), lump);
      c.position.set(Math.cos(a) * r, s * 0.34, Math.sin(a) * r); c.rotation.set(rnd() * 0.6, rnd() * TAU, rnd() * 0.6); b.add(c); }
    for (let i = 0; i < 7; i++) { const a = rnd() * TAU, r = 0.5 + 0.2 * rnd(), s = 0.028 + 0.03 * rnd(), c = clod(s, 90 + i * 5, 0.7, lump); c.position.set(Math.cos(a) * r, s * 0.4, Math.sin(a) * r); c.rotation.y = rnd() * TAU; b.add(c); }
    // the body: rings of M2 points along a spine that leans back a little, then curls over forward; moved in place each frame. Smooth: no seam, no plates.
    // Ring i up to K is on the body (sB = i / K along it); the rings after it round the tip off, roll in at the lip and run back down inside the mouth.
    const saddle = s => sm((s - 0.29) / 0.035) * (1 - sm((s - 0.4) / 0.035));   // the paler, thicker band a worm has
    const fine = s => 1 - sm((s - 0.72) / 0.2);                                  // its fine rings fade out toward the head
    const rad = s => (0.2 - 0.05 * sm(s / 0.8)) * (1 + 0.04 * saddle(s)) * (1 + 0.011 * fine(s) * Math.cos(TAU * s * 46));   // thick at the hole, slimmer at the neck and on to the tip
    const RR = new Float32Array(NR), OFF = new Float32Array(NR), MO = new Float32Array(NR), CS = [], SN = [];
    for (let j = 0; j < M2; j++) { CS.push(Math.cos(j / M2 * TAU)); SN.push(Math.sin(j / M2 * TAU)); }
    const col = new Float32Array(NR * M2 * 3), pos = new Float32Array(NR * M2 * 3), idx = [], c = new T.Color(), fL = Math.acos(0.1 / RT);
    for (let i = 0; i < NR; i++) { const sB = Math.min(1, i / K); let q = null;
      if (i <= K) RR[i] = rad(sB);
      else { const j = i - K; if (j <= ND) { const f = j / ND * fL; OFF[i] = CAP * Math.sin(f); RR[i] = rad(1) * Math.cos(f); MO[i] = sm((j / ND - 0.35) / 0.65); } else { q = LIP[j - ND - 1]; OFF[i] = q[0]; RR[i] = q[1]; MO[i] = 1; } }
      for (let j = 0; j < M2; j++) { const o = (i * M2 + j) * 3;
        c.copy(BACK).lerp(BELLY, sm(0.5 + 0.62 * CS[j])).lerp(BAND, 0.75 * saddle(sB)).multiplyScalar(1 - 0.05 * fine(sB) * (0.5 - 0.5 * Math.cos(TAU * sB * 46)));
        c.lerp(HEAD, 0.45 * sm((i / (K + ND) - 0.78) / 0.2));
        if (q) { if (q[2] === 1) c.lerp(LIPC, 0.6); else if (q[2] === 2) c.copy(GUM).multiplyScalar(q[3]); else c.copy(THROAT); }
        col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; } }
    for (let i = 0; i < NR - 1; i++) for (let j = 0; j < M2; j++) { const a = i * M2 + j, a2 = i * M2 + (j + 1) % M2; idx.push(a, a + M2, a2, a2, a + M2, a2 + M2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.setIndex(idx);
    const body = new T.Mesh(geo, skin); body.frustumCulled = false; b.add(body);
    // the teeth, set back inside the mouth: two rings of small ivory teeth on its wall, pointing in toward the middle and a little toward the opening.
    // (head: a frame at the place where the tip starts to round, its up along the worm; teeth: widened with the mouth as it bites)
    const head = G(), teeth = G(), UP = new T.Vector3(0, 1, 0), dir = new T.Vector3(); head.add(teeth); b.add(head);
    const ring = (n, off, r, len, wid, tilt, a0) => { for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, m = new T.Mesh(new T.ConeGeometry(wid, len, 5), tooth);
        dir.set(-Math.cos(a) * Math.cos(tilt), Math.sin(tilt), -Math.sin(a) * Math.cos(tilt)); m.quaternion.setFromUnitVectors(UP, dir);
        m.position.set(Math.cos(a) * r + dir.x * len / 2, off + dir.y * len / 2, Math.sin(a) * r + dir.z * len / 2); teeth.add(m); } };
    ring(10, 0.122, 0.067, 0.042, 0.014, 0.3, 0);
    ring(7, 0.098, 0.06, 0.032, 0.012, 0.3, 0.3);
    // (t: the idle loop's time; S.ts: the view's own clock in seconds, if it gives one: then it sways slowly, a bend every 6 s and a weave every 8 s, the agent's; without it,
    // the baked 2D sheets, a smaller sway that closes the loop)
    function update(t, act) {
      const ac = act || 0, live = S.ts !== undefined, u1 = live ? 1.1 * S.ts : 1.6 * t, u2 = live ? 0.8 * S.ts : 1.6 * t, amp = live ? 1 : 0.6; S.lt = t; S.la = ac;
      const th0 = -0.26 + 0.6 * ac + 0.05 * amp * Math.sin(u1), th1 = 2.28 - 0.62 * ac + 0.1 * amp * Math.sin(u1 + 1.1), ds = (L0 - CAP) * (1 + 0.14 * ac) / K, SW = 0.09 * amp * (1 - 0.7 * ac);   // (it sways, feeling the air; a lunge straightens and stretches it)
      let x = -0.03, y = -0.06, tx = 0, ty = 1, zz = 0, bx = 0, by = 0;
      for (let i = 0; i < NR; i++) {
        if (i <= K) { const sB = i / K, th = th0 + (th1 - th0) * sm((sB - 0.43) / 0.57); tx = Math.sin(th); ty = Math.cos(th); zz = SW * sB * sB * Math.sin(u2 + 1.6 * sB); if (i === K) { bx = x; by = y; } }
        const cx = i <= K ? x : bx + tx * OFF[i], cy = i <= K ? y : by + ty * OFF[i], nx = ty, ny = -tx, r = RR[i] * (1 + OPEN * ac * MO[i]);
        for (let j = 0; j < M2; j++) { const o = (i * M2 + j) * 3; pos[o] = cx + nx * CS[j] * r; pos[o + 1] = cy + ny * CS[j] * r; pos[o + 2] = zz + SN[j] * r; }
        if (i < K) { x += tx * ds; y += ty * ds; } }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
      head.position.set(bx, by, zz); dir.set(tx, ty, 0); head.quaternion.setFromUnitVectors(UP, dir); teeth.scale.set(1 + OPEN * ac, 1, 1 + OPEN * ac);
    }
    const S = { g, core: 0.5, ts: undefined, update }; update(0.5, 0);
    return S;
  }

  // ── ADOBE, the GROUND Mage ("Mage"; the mark on its face: "A brick coming out of it"; "Brick erupts where it is aimed";
  //    "The mage slides on 4 bricks and should be grey with a glowing core"; "Adobe is made of bricks"; "Adobe has no lid, he's square bell shaped too") ──
  // The sketch: a big block, wider at the bottom than at the top, smaller blocks under its bottom corners and at its top corners, the brick's outline on its face.
  // DRAFT 2 (draft 1, one block of cracked earth with a slab on top, is in this file's history: the owner, "Adobe has no lid"): a SQUARE BELL built of grey bricks.
  // Six courses of bricks, each a square ring, the walls leaning in as one surface: a mouth that flares out, a long waist, a shoulder turning in; the top course
  // is solid (four bricks round a small gap), and nothing lies on it. It is hollow, as a bell is, and its core glows inside: the light shows between the bricks round its middle, round the brick that
  // slides out of its front, down the gap in its top, and under its mouth. It slides on four big square blocks, one under each corner of the mouth, as the sketch draws
  // them (the approved draft had four thin pale bricks there; the owner, of round 4: "The base is awkward"): nothing steps.
  // (The owner's reference to another game's creature is a reference for a creature built of blocks only: nothing of that creature's look is used.)
  function adobe() {
    const g = G(), b = G(); g.add(b); b.scale.setScalar(2.1); b.rotation.y = -PI / 2;   // (drawn with its front along +x; a form's front is +z)
    const bodyG = G(); b.add(bodyG); seed = 41;
    const FH = 0.25, FW = 0.38, CH = 0.135, J = 0.02, TH = 0.13, N = 6;   // the four blocks' height and width; a course's height; the gap between bricks; a wall's thickness; how many courses
    // the bell's outline: its half-width at the bottom of each course and at the top of the last (the mouth flaring out, the long waist, the shoulder turning in)
    const P = [0.5, 0.415, 0.385, 0.365, 0.35, 0.325, 0.265];
    const LIT = [0.3, 0.55, 1, 0.6, 0.35, 0.3];                // how much of the core's light shows between the bricks of each course (the core is behind the third)
    const y0 = FH - 0.03, yOf = k => y0 + (k + 0.5) * CH, bh = CH - J, Wm = k => (P[k] + P[k + 1]) / 2;
    const prof = y => { const u = Math.max(0, Math.min(N - 1e-6, (y - y0) / CH)), k = Math.floor(u); return P[k] + (P[k + 1] - P[k]) * (u - k); };
    const mats = [greyMat(1, 1, { bump: 0.02 }), greyMat(1, 1, { bump: 0.02, tint: 0xe0e0e0 }), greyMat(1, 1, { bump: 0.02, tint: 0xcdd0d6 })], pale = brickMat(1, 1, { bump: 0.015 });
    const GL = new T.Color(GLOW).convertSRGBToLinear(), DK = new T.Color('#1b1612').convertSRGBToLinear(), lits = [];
    const lit = f => { const m = new T.MeshBasicMaterial({ color: DK.clone().lerp(GL, f), toneMapped: false }); lits.push(m); return m; };   // (a lit box's own colour; they are fused into one mesh below)
    // one brick: a box with its edges knocked off and its faces a little uneven, showing its own patch of the cracked surface
    function brick(lx, ly, lz, ku, kv) {
      const r = 0.017, s0 = 9 * rnd(), geo = new T.BoxGeometry(lx, ly, lz, 3, 3, 3), p = geo.attributes.position, uv = geo.attributes.uv, H = [lx / 2, ly / 2, lz / 2];
      for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], c = [0, 0, 0], n = [0, 0, 0];
        for (let a = 0; a < 3; a++) { const h = H[a] - r; if (Math.abs(v[a]) < H[a] - 1e-6) v[a] = Math.sign(v[a]) * h; c[a] = Math.max(-h, Math.min(h, v[a])); n[a] = v[a] - c[a]; }
        const l = Math.hypot(n[0], n[1], n[2]) || 1, k = r + 0.004 * Math.sin(v[0] * 23 + s0) * Math.sin(v[1] * 19 + s0 * 1.3 + v[2] * 17);
        p.setXYZ(i, c[0] + n[0] / l * k, c[1] + n[1] / l * k, c[2] + n[2] / l * k); }
      const ou = rnd(), ov = rnd(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (ku || 0.36) + ou, uv.getY(i) * (kv || 0.26) + ov);
      geo.computeVertexNormals(); return geo;
    }
    const put = (geo, x, y, z, mat) => { const m = new T.Mesh(geo, mat || mats[Math.floor(rnd() * 3) % 3]); m.position.set(x, y, z); m.rotation.y = 0.03 * (rnd() - 0.5); bodyG.add(m); return m; };
    // a piece of course k takes the bell's slope: its place is baked into its shape, then it is drawn in toward its top as the bell narrows there (so the walls
    // lean as one surface and the corners still meet)
    const lay = (m, k) => { m.updateMatrix(); const geo = m.geometry; geo.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.updateMatrix();
      const q = geo.attributes.position, w = Wm(k); for (let i = 0; i < q.count; i++) { const f = prof(q.getY(i)) / w; q.setXYZ(i, q.getX(i) * f, q.getY(i), q.getZ(i) * f); }
      geo.computeVertexNormals(); return m; };
    // the four blocks it slides on, as the owner's sketch draws them: big and square, one under each corner of the mouth, standing out past the bell on both sides,
    // the bell resting on them with open air under it between them (the owner, of the four thin pale bricks of the approved draft: "The base is awkward").
    // Grey like the bell. (Four pieces, each given its material, so the bell's own bricks are laid exactly as they were approved.)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(brick(FW, FH, FW, 0.62, 0.5), sx * (P[0] + 0.13 - FW / 2), FH / 2, sz * (P[0] + 0.13 - FW / 2), mats[0]);
    // the ring courses: on every other course the walls that run corner to corner are the front and back ones, so the corners lock as laid bricks do
    let PA = 0, PL = 0;
    // at rest its wall bricks keep sliding in and out a little, a few at a time, as if it is rebuilding itself (the owner, 2026-12-11: "Bricks keep shifting").
    // Each remembers the way its wall faces; its beat comes from its number in the wall (not from rnd(), so the approved bricks are laid exactly as they were).
    const shifting = [], wall = (m, dx, dz) => { const i = shifting.length; shifting.push([m, dx, dz, (i * 2.399963) % TAU, 0.45 + 0.6 * ((i * 0.618034) % 1)]); return m; };
    for (let k = 0; k < N - 1; k++) { const w = Wm(k), y = yOf(k), fullX = k % 2 === 1, off = w - TH / 2;
      for (const s of [-1, 1]) {
        { const n = 3, L = 2 * w / n; for (let i = 0; i < n; i++) { const a = -w + (i + 0.5) * L, o = s * (off + 0.012 * (rnd() - 0.5)); wall(lay(fullX ? put(brick(TH, bh, L - J), o, y, a) : put(brick(L - J, bh, TH), a, y, o), k), fullX ? s : 0, fullX ? 0 : s); } }
        { const span = 2 * (w - TH), n = 2, L = span / n; for (let i = 0; i < n; i++) { const a = -span / 2 + (i + 0.5) * L, o = s * (off + 0.012 * (rnd() - 0.5));
            if (k === 2 && s === 1 && i === 0) { PA = a; PL = L; continue; }   // the brick that slides out: in the third course of the front (+x), right of the middle as you face it (the sketch)
            wall(lay(fullX ? put(brick(L - J, bh, TH), a, y, o) : put(brick(TH, bh, L - J), o, y, a), k), fullX ? 0 : s, fullX ? s : 0); } }
      }
      // what shows between this course's bricks: the dark inside, lit by the core
      const lh = CH - J / 2 - 0.012, lin = new T.Mesh(new T.BoxGeometry(2 * (w - 0.035), lh, 2 * (w - 0.035)), lit(LIT[k])); lin.position.y = y - CH / 2 + lh / 2; bodyG.add(lin); lay(lin, k);
    }
    // the top course: solid, four bricks laid round a small gap (a pinwheel), leaning in as the bell's shoulder; the core's light comes up the gap. Nothing lies on it.
    { const k = N - 1, w = Wm(k), e = 0.05, y = yOf(k), A = w + e - J, B = w - e - J, c1 = (w - e) / 2, c2 = (w + e) / 2;
      lay(put(brick(A, bh, B), -c1, y, -c2), k); lay(put(brick(B, bh, A), c2, y, -c1), k); lay(put(brick(A, bh, B), c1, y, c2), k); lay(put(brick(B, bh, A), -c2, y, c1), k);
      const lh = CH - J / 2 - 0.03, lin = new T.Mesh(new T.BoxGeometry(2 * (w - 0.035), lh, 2 * (w - 0.035)), lit(LIT[k])); lin.position.y = y - CH / 2 + lh / 2; bodyG.add(lin); lay(lin, k);
      const hole = new T.Mesh(new T.BoxGeometry(2 * e + 0.02, 0.02, 2 * e + 0.02), lit(1)); hole.position.y = y + bh / 2 - 0.03; bodyG.add(hole); }
    // under the bell: its mouth is open, the core's light shows up inside it and falls on the floor between the four blocks (a warm pool, not a lit slab)
    { const hw = P[0] - 0.15, u = new T.Mesh(new T.BoxGeometry(2 * hw, 0.03, 2 * hw), lit(0.85)); u.position.y = y0 + 0.05; bodyG.add(u); }
    // light spilling on the top bricks round the gap, fading away (this and the pool under it: marked dynamic, so the view keeps each as its own mesh and its light can change)
    let roundQ = null, poolQ = null;
    const fade = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); return new T.CanvasTexture(c); };
    const roundM = new T.MeshBasicMaterial({ map: fade(128, 128, x => { const gr = x.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }),
      color: new T.Color(HALO).convertSRGBToLinear(), transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
    { const y = yOf(N - 1) + bh / 2 + 0.006, r = 0.19, q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([-r, y, -r, r, y, -r, r, y, r, -r, y, r], 3));
      q.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); const m = new T.Mesh(q, roundM); m.renderOrder = 3; m.userData.dynamic = true; bodyG.add(m); roundQ = m; }
    const poolM = new T.MeshBasicMaterial({ map: fade(128, 128, x => { const gr = x.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }),
      color: new T.Color('#f2a53c').convertSRGBToLinear(), transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
    { const r = P[0] - 0.02, q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([-r, 0.007, -r, r, 0.007, -r, r, 0.007, r, -r, 0.007, r], 3));
      q.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 2, 1, 0, 3, 2]); const m = new T.Mesh(q, poolM); m.renderOrder = 2; m.userData.dynamic = true; bodyG.add(m); poolQ = m; }
    // the brick coming out of its face: paler, laid end-on, so it slides out a long way; the gap round it is lit
    const y2 = yOf(2), BL = 0.4, BH = 0.1, BW = PL - 0.05, pushed = new T.Mesh(brick(BL, BH, BW), pale); bodyG.add(pushed); const PX = Wm(2) + 0.05 - BL / 2;   // (how far it stands out of the wall at rest: 0.05; it was 0.15 in the approved draft, and the owner, of round 3: "The brick is still jutting out too much")
    // FOR THE GAME: the wall bricks as three meshes (one a material) and the lit insides as one, each brick's and box's own points kept (the header says why).
    // fuse: several meshes' shapes as one mesh (each one's place baked in, its colour written on its points if cols is given); at: where each one's points start, and how many
    const fuse = (ms, mat, cols) => { let nv = 0, ni = 0; for (const m of ms) { m.updateMatrix(); nv += m.geometry.attributes.position.count; ni += m.geometry.index.count; }
      const P3 = new Float32Array(nv * 3), N3 = new Float32Array(nv * 3), U2 = new Float32Array(nv * 2), C3 = cols ? new Float32Array(nv * 3) : null, I = new Uint16Array(ni), at = []; let v0 = 0, i0 = 0;
      ms.forEach((m, k) => { const ge = m.geometry.clone().applyMatrix4(m.matrix), n = ge.attributes.position.count, ix = ge.index.array;
        P3.set(ge.attributes.position.array, v0 * 3); N3.set(ge.attributes.normal.array, v0 * 3); U2.set(ge.attributes.uv.array, v0 * 2);
        if (C3) for (let q = 0; q < n; q++) { C3[(v0 + q) * 3] = cols[k].r; C3[(v0 + q) * 3 + 1] = cols[k].g; C3[(v0 + q) * 3 + 2] = cols[k].b; }
        for (let q = 0; q < ix.length; q++) I[i0 + q] = ix[q] + v0; at.push([v0, n]); i0 += ix.length; v0 += n; m.parent.remove(m); m.geometry.dispose(); ge.dispose(); });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P3, 3)); geo.setAttribute('normal', new T.BufferAttribute(N3, 3)); geo.setAttribute('uv', new T.BufferAttribute(U2, 2));
      if (C3) geo.setAttribute('color', new T.BufferAttribute(C3, 3)); geo.setIndex(new T.BufferAttribute(I, 1));
      const mesh = new T.Mesh(geo, mat); mesh.userData.dynamic = true; bodyG.add(mesh); return { mesh, at }; };
    const walls = [];   // each: its mesh's points, their places at rest, its bricks (each: , its way out [1], [2], its beat [3], [4], where its points start [5] and how many [6], how far out it is now [7])
    for (const mat of mats) { const list = shifting.filter(q => q[0].material === mat); if (!list.length) continue; const F = fuse(list.map(q => q[0]), mat);
      list.forEach((q, k) => { q[5] = F.at[k][0]; q[6] = F.at[k][1]; q[7] = 0; }); walls.push({ pos: F.mesh.geometry.attributes.position, base: F.mesh.geometry.attributes.position.array.slice(), list }); }
    const lm = []; bodyG.traverse(o => { if (o.isMesh && lits.indexOf(o.material) >= 0) lm.push(o); });
    const glow = fuse(lm, new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), lm.map(o => o.material.color)).mesh;   // (its material's colour is the light's strength: the view repaints a mesh's material, so it is read off the mesh each time)
    // its wall bricks slide out a little, back, in a little, back: each on its own beat, a few at a time ("Bricks keep shifting")
    function shift(u) { for (const w of walls) { const P3 = w.pos.array, B3 = w.base; let ch = false;
        for (const q of w.list) { const f = Math.sin(q[4] * u + q[3]), d = f > 0.55 ? 0.03 * sm((f - 0.55) / 0.45) : f < -0.7 ? -0.02 * sm((-f - 0.7) / 0.3) : 0; if (d === q[7]) continue; q[7] = d; ch = true;
          const dx = q[1] * d, dz = q[2] * d; for (let j = q[5] * 3, e = (q[5] + q[6]) * 3; j < e; j += 3) { P3[j] = B3[j] + dx; P3[j + 2] = B3[j + 2] + dz; } }
        if (ch) w.pos.needsUpdate = true; } }
    // (t: the idle loop's time; S.ts: the view's own clock in seconds, if it gives one: then the bricks shift, each every 6 to 14 s, the light breathes slowly and it drifts
    // on its blocks, as the approved draft moved; without it, the baked 2D sheets, the light breathes once a loop and the bricks stand as the approved pictures show them)
    function update(t, act) {
      const ac = act || 0, live = S.ts !== undefined, u = live ? S.ts : 0, br = 0.5 + 0.5 * Math.sin(live ? 1.4 * u : 1.6 * t), k = 0.92 + 0.1 * br + 0.5 * ac; S.lt = t; S.la = ac;
      bodyG.position.x = (live ? 0.012 * Math.sin(0.8 * u) : 0) - 0.03 * ac;   // it slides: a slow drift on its bricks, nothing lifts; a small recoil as it casts
      glow.material.color.setScalar(k);   // the core's light breathes, and swells as it casts
      roundQ.material.opacity = Math.min(1, 0.5 + 0.1 * br + 0.4 * ac); poolQ.material.opacity = Math.min(1, 0.5 + 0.12 * br + 0.35 * ac);
      pushed.position.set(PX + (live ? 0.012 * Math.sin(0.9 * u) : 0) + 0.1 * ac, y2, PA);   // the brick slides out as it casts
      shift(live ? u : 0.5);
    }
    const S = { g, core: 0.5, ts: undefined, update }; update(0.5, 0);
    return S;
  }

  // ── DUST FEELER, the GROUND Technician ("A insect but not visible just feelers and attacks with rubble blasts"; "Mounds of dirt"; "And never surfaces") ──
  // The sketch (upright): two long thin feelers rising in a V from one spot, mounds of dirt either side. The insect itself is never drawn.
  // Its feelers' look, the owner's notes in order: "black with sandy dirt in the feathers"; "Bigger, fuller feathers"; "No sand on the feelers and make them angled
  // forward"; then, of that draft: "Make them thinner, one forward bristles on each". The agent read the last two ways and drew both (round 5):
  //   A: both feelers angled forward (as in draft 3), each a stalk with ONE row of bristles, on its forward side;
  //   B: ONE feeler angled forward and the other standing up, each a stalk with short bristles all round it.
  // DRAFT 4 drew them as thin wires; the owner, seeing reading A as the agent checked it: "Too skinny". DRAFT 5: sturdier stalks and closer bristles (bristled(), above).
  // The owner, of draft 5: "Feelers A", and their thickness "Feelers: right now". So this is reading A; reading B is in this file's history (commit 334c487).
  // Soft heaps of dry dirt round the spot. At rest they "Twitch and test": each trembles now and then and dips to tap the air, one at a time. (When it moves,
  // "A moving molehill": the mounds heave along the floor with the feelers up; that is for the build, a still cannot show it.)
  function feeler() {
    const g = G(), b = G(); g.add(b); b.scale.setScalar(2.2); b.rotation.y = -PI / 2;   // (drawn with its front along +x; a form's front is +z)
    const lump = dirtMat(1, 1, { flat: true }), heap = dirtMat(2.2, 1.1, { tint: 0xf2ece2, bump: 0.02 }), dark = DARK();
    const hole = new T.Mesh(new T.CircleGeometry(0.13, 18), dark); hole.rotation.x = -PI / 2; hole.position.y = 0.008; b.add(hole);
    b.add(cracks(8, 0.16, 0.6, 77));
    function mound(r, h, s0) { const geo = new T.SphereGeometry(1, 22, 10, 0, TAU, 0, PI / 2), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.13 * Math.sin(x * 4 + s0) * Math.sin(z * 5 + s0 * 1.9) + 0.07 * Math.sin(x * 9 + z * 7 + s0);
        p.setXYZ(i, x * r * k, Math.pow(Math.max(0, y), 0.8) * h * (1 + 0.2 * Math.sin(x * 3 + s0 * 0.8)), z * r * k); }
      geo.computeVertexNormals(); return new T.Mesh(geo, heap); }
    const mounds = [];
    for (const [a, d, r, h, s0] of [[1.35, 0.33, 0.27, 0.17, 2], [2.75, 0.3, 0.2, 0.11, 9], [4.2, 0.34, 0.29, 0.19, 15], [5.75, 0.3, 0.2, 0.1, 23]]) { const m = mound(r, h, s0); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.rotation.y = s0; b.add(m); mounds.push(m); }
    seed = 41; for (let i = 0; i < 9; i++) { const a = rnd() * TAU, r = 0.14 + 0.5 * rnd(), s = 0.03 + 0.035 * rnd(), c = clod(s, 60 + i * 3, 0.7, lump); c.position.set(Math.cos(a) * r, s * 0.4, Math.sin(a) * r); c.rotation.y = rnd() * TAU; b.add(c); }
    const ONE = [[-1, 0, 0.45]];   // one row of bristles, on the feeler's forward side
    const F = [bristled({ len: 1.4, az: 0.3, e0: 1.25, e1: 0.62, ph: 0, s0: 3, r0: 0.04, rows: ONE, nb: 62, bl: 0.125, hb: 0.0085, tap: 0.3 }),      // both angled forward, a narrow V between them
      bristled({ len: 1.2, az: -0.3, e0: 1.33, e1: 0.78, ph: 2.1, s0: 19, r0: 0.037, rows: ONE, nb: 54, bl: 0.115, hb: 0.0085, tap: 0.3 })];
    F[0].position.set(0.01, 0, 0.035); F[1].position.set(0, 0, -0.035); F.forEach(m => b.add(m));
    function update(t, act) { const ac = act || 0, live = S.ts !== undefined; S.lt = t; S.la = ac; F.forEach(m => m.pose(t, ac, S.ts)); mounds.forEach((m, i) => { m.scale.y = 1 + 0.035 * Math.sin((live ? 1.9 * S.ts : 1.6 * t) + i * 1.7) + 0.12 * ac; }); }
    const S = { g, core: 0.25, ts: undefined, update }; update(0.5, 0);
    return S;
  }

  fx(952, 'DUSTJAW, the GROUND Brawler (approved 2026-12-11, round 4: "Yes, that\'s the worm"): a smooth, bare, pink-brown worm standing out of a ring of rubble, a rounded tip with a mouth in its end, the teeth set back inside; no feathers, no feelers.', () => dustjaw());
  fx(953, 'ADOBE, the GROUND Mage (approved 2026-12-11, rounds 2 and 5: "Yes, that\'s ADOBE"): a square bell built of grey bricks on four big square blocks, a pale brick a little way out of its face, its core\'s light between the bricks; its bricks keep shifting.', () => adobe());
  fx(954, 'DUST FEELER, the GROUND Technician (approved 2026-12-11, round 5: "Feelers A", "Yes, that\'s DUST FEELER"): two black feelers angled forward, one row of bristles on the forward side of each, out of mounds of dry dirt; the insect is never seen.', () => feeler());
})();
