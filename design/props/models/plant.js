// THE POTTED PLANTS (one tile). Variants p0..p3 are healthy (four different plants), d0 and d1 are dead and brown. Footprint within ~0.7 x 0.7 tile, 50-95 game-px tall. The leaves are real curved ribbon geometry (a
// centre fold, a taper, vertex colours from the vein to the edge), the pots are lathed or built from slabs, the soil is in the pot.
//   p0 a kentia palm in a round teal glazed pot, p1 a rubber plant in a square dark planter, p2 a snake plant in a low terracotta trough, p3 a peace lily in a terracotta pot with a saucer.
//   d0 a dead palm in a cracked pot, d1 a collapsed, dried-out snake plant in a trough.
(function () {
  const std = (c, m, r, x) => { const k = new T.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r }, x || {})); k.color.convertSRGBToLinear(); k.envMapIntensity = 0.45; return k; };
  const leafMat = (rough) => { const k = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, side: T.DoubleSide, metalness: 0, roughness: rough == null ? 0.55 : rough }); k.envMapIntensity = 0.5; return k; };
  const potTeal = std(0x145f66, 0.1, 0.35), potTealLt = std(0x1f8a8c, 0.1, 0.35), terra = std(0x9a4e2b, 0, 0.85), terraDk = std(0x6e3419, 0, 0.9), greyDk = std(0x252a33, 0.35, 0.5), greyLt = std(0x3a414d, 0.35, 0.5);
  const soilWet = std(0x2a1a10, 0, 1), soilDry = std(0x4a3a26, 0, 1), crack = std(0x2b2216, 0, 1), stone = std(0x6c7077, 0.1, 0.8), wood = std(0x6a4a2a, 0, 0.8), woodDead = std(0x57493a, 0, 0.9), cream = std(0xe9ecd8, 0, 0.5, { emissive: 0x151812 });
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const col = (hex) => new T.Color(hex).convertSRGBToLinear();   // (the colours are written as the sRGB they should look like)
  // a deterministic little random, so a variant is always the same
  const rng = (seed) => { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };

  // a leaf: a ribbon along +x (in its own frame) of length L and width W, bending down by `bend` (a droop that grows along it), folded along the vein, tapered by `prof(t)`; vertex colours from `vein` (centre) to `edge`.
  function leaf(L, W, bend, prof, vein, edge, mat, segs, fold, curl) {
    segs = segs || 6; fold = fold == null ? 0.012 : fold; curl = curl || 0;
    const pos = [], colr = [], idx = [], cv = col(vein), ce = col(edge);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, pf = prof(t), w = W * pf / 2, x = L * t, y = -bend * t * t, side = (curl ? Math.sin(t * PI) * curl : 0), fy = fold * pf;
      // three verts across: left edge, vein, right edge (the edges rise a little: the fold)
      pos.push(x, y + fy, -w + side, x, y, side * 0.5, x, y + fy, w + side);
      colr.push(ce.r, ce.g, ce.b, cv.r, cv.g, cv.b, ce.r, ce.g, ce.b);
    }
    for (let i = 0; i < segs; i++) { const a = i * 3, b = a + 3; idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    return new T.Mesh(geo, mat);
  }
  // put a leaf on a stem: at (x,y,z), pointing at azimuth `az` (about y) and elevated `el` radians above horizontal
  function place(m, x, y, z, az, el, roll) { const h = G(); h.position.set(x, y, z); h.rotation.y = -az; m.rotation.z = el; m.rotation.x = roll || 0; h.add(m); return h; }
  const taper = (p) => (t) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(t, 0.75 * p + 0.25))), 0.8) * (1 - 0.25 * t) + 0.02;   // fat in the middle, pointed tip
  const strap = (t) => (t < 0.12 ? 0.55 + 4 * t : 1 - Math.max(0, t - 0.7) * 3.2) + 0.03;                                                 // a strap leaf: even, then a point

  // ── pots ──
  function lathePot(rTop, rBot, h, rim, mat, matIn) {
    const pts = [[rBot * 0.7, 0], [rBot, 0.01], [rTop, h], [rTop + rim, h], [rTop + rim, h + 0.018], [rTop - 0.012, h + 0.018], [rTop - 0.012, h - 0.02]].map(p => new T.Vector2(p[0], p[1]));
    const m = new T.Mesh(new T.LatheGeometry(pts, 24), mat); m.material.side = T.DoubleSide; return m;
  }
  function soil(r, y, dry, seed) {
    const g = G(), d = cyl(r, r, 0.012, dry ? soilDry : soilWet, 20); d.position.y = y; g.add(d);
    if (dry) { const R = rng(seed || 3); for (let i = 0; i < 6; i++) { const a = R() * 6.28, l = r * (0.5 + R() * 0.45), c = cbox(l, 0.004, 0.012, 0.001, crack); c.position.set(Math.cos(a) * l * 0.3, y + 0.008, Math.sin(a) * l * 0.3); c.rotation.y = -a + (R() - 0.5) * 0.8; g.add(c); } }
    else { const R = rng(seed || 5); for (let i = 0; i < 5; i++) { const s = sphere(0.014 + R() * 0.012, stone, 6); s.position.set((R() - 0.5) * r * 1.5, y + 0.01, (R() - 0.5) * r * 1.5); g.add(s); } }
    return g;
  }

  // a palm frond: an arching rachis (a tube) with leaflets in pairs, drooping; `dead` makes them sparse, brown and limp
  function frond(az, h0, reach, rise, droop, nPairs, leafL, leafW, cA, cB, dead, R) {
    const g = G(), pts = [], mat = leafMat(0.5), N = 9;
    for (let i = 0; i <= N; i++) { const t = i / N; pts.push([Math.cos(az) * reach * Math.pow(t, 1.15), h0 + rise * t - droop * t * t, Math.sin(az) * reach * Math.pow(t, 1.15)]); }
    g.add(tube(pts, 0.012, dead ? woodDead : std(0x2a6a34, 0, 0.7)));
    for (let k = 0; k < nPairs; k++) {
      const t = 0.3 + 0.7 * k / (nPairs - 1), i = Math.min(N - 1, Math.floor(t * N)), f = t * N - i, p0 = pts[i], p1 = pts[i + 1], p = [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f, p0[2] + (p1[2] - p0[2]) * f];
      const L = leafL * (1 - 0.55 * Math.abs(t - 0.62) / 0.7) * (dead ? 0.8 + R() * 0.3 : 1);
      for (const sd of [-1, 1]) {
        if (dead && R() < 0.4) continue;
        const lf = leaf(L, leafW, dead ? 0.2 : 0.07, strap, dead ? '#6b5a30' : cA, dead ? '#4a3f22' : cB, mat, 3, 0.004);
        g.add(place(lf, p[0], p[1], p[2], az + sd * (1.2 + (dead ? 0.3 * R() : 0.1 * R())), dead ? -0.55 : -0.35 + 0.1 * R(), 0.3 * sd));
      }
    }
    return g;
  }

  // ── THE RESORT PALMS (2026-12-24; the owner, seeing Circuit Royale's palms in Overwatch: "I want there to be some palm trees in the map... I don't want them to be shoddy quality... do a real polished tree") ──
  // A full tree, not a scaled-up pot plant: a leaning, ring-banded trunk with a root flare, a green crownshaft and coconut cluster, and three tiers of
  // pinnate fronds (plus upright spears and a small dead skirt). Every leaflet is its own folded, tapered ribbon, angled forward in a V off a tapered
  // rachis and coloured from a dark base to a sunlit tip; all leaflets of a tree are one merged vertex-coloured geometry, so the detail is cheap to
  // draw once the room merges. Three variants (palm0..2: height, lean and seed differ) stand in resort planters on the hexagon floor's hangout
  // avenue and the way to the Observation Deck (view3d/gamemap.js names the plant props that are palms). 3D only: the baked plant sheet keeps the
  // potted variants, which remain the 2D fallback's drawing of the same props.
  function palmTree(name) {
    const g = G(), vi = Math.max(0, Math.min(2, Number(name.slice(4)) || 0)), R = rng(4100 + vi * 733);
    const H = [2.55, 2.85, 2.35][vi], leanA = [0.7, 2.5, 4.4][vi], lean = [0.34, 0.46, 0.27][vi];
    const lx = Math.cos(leanA) * lean, lz = Math.sin(leanA) * lean;
    const trunkAt = t => [lx * t * t, 0.3 + (H - 0.3) * t, lz * t * t];   // the trunk's centre line: planter top to crown, leaning more near the top
    // the planter: a pale stone drum with a teal band and rim, soil and mulch, three warm uplights round the trunk
    const stoneLt = std(0xd8e2e2, 0.05, 0.55), stoneMd = std(0xaebfc2, 0.05, 0.6);
    const drum = new T.Mesh(new T.LatheGeometry([[0.3, 0], [0.42, 0.015], [0.45, 0.1], [0.45, 0.26], [0.48, 0.3], [0.48, 0.345], [0.43, 0.345], [0.42, 0.3]].map(p => new T.Vector2(p[0], p[1])), 28), stoneLt);
    drum.material.side = T.DoubleSide; g.add(drum);
    const band = cyl(0.456, 0.456, 0.055, potTeal, 28); band.position.y = 0.185; g.add(band);
    const foot = cyl(0.47, 0.5, 0.035, stoneMd, 28); foot.position.y = 0.018; g.add(foot);
    g.add(soil(0.415, 0.315, false, 21 + vi));
    for (let i = 0; i < 14; i++) { const a = R() * 6.283, r = 0.16 + R() * 0.22, chip = cbox(0.07 + R() * 0.05, 0.014, 0.028, 0.004, i % 3 ? wood : woodDead);
      chip.position.set(Math.cos(a) * r, 0.33, Math.sin(a) * r); chip.rotation.y = R() * 3.14; chip.rotation.z = (R() - 0.5) * 0.25; g.add(chip); }
    const lampMat = new T.MeshBasicMaterial({ color: 0xffc978, toneMapped: false });
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + vi, housing = cyl(0.045, 0.055, 0.035, greyDk, 12);
      housing.position.set(Math.cos(a) * 0.3, 0.335, Math.sin(a) * 0.3); g.add(housing);
      const lens = cyl(0.034, 0.034, 0.01, lampMat, 12); lens.position.set(Math.cos(a) * 0.3, 0.355, Math.sin(a) * 0.3); lens.userData.noInk = true; g.add(lens); }
    // the trunk: a lofted, slightly leaning column; its radius swells at each old frond ring and the vertex colours band warm grey-brown ring to ring,
    // with darker vertical streaks, so it reads as palm bark up close rather than a smooth pole
    {
      const SEG = 26, RAD = 14, pos = [], colr = [], idx = [];
      const cA = col('#977c5c'), cB = col('#59452f'), cC = col('#b59a72'), tc = new T.Color();
      for (let i = 0; i <= SEG; i++) { const t = i / SEG, c = trunkAt(t);
        const ring = Math.pow(0.5 + 0.5 * Math.cos(t * Math.PI * 2 * 13), 2);
        const r = (0.098 - 0.04 * t) * (1 + 0.16 * ring) * (t < 0.06 ? 1.35 - 5.8 * t : 1);   // root flare at the foot
        for (let j = 0; j <= RAD; j++) { const a = j / RAD * Math.PI * 2, streak = 0.5 + 0.5 * Math.sin(a * 7 + t * 9 + vi);
          pos.push(c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r);
          tc.copy(cB).lerp(cA, ring * 0.75).lerp(cC, Math.max(0, streak - 0.72) * 1.4); colr.push(tc.r, tc.g, tc.b); } }
      for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      g.add(new T.Mesh(geo, leafMat(0.9)));
    }
    const crown = trunkAt(1);
    // the crownshaft: the smooth green bulb the fronds spring from, and a cluster of coconuts tucked under it
    const shaft = sphere(0.088, std(0x3f6e32, 0, 0.55), 18); shaft.scale.set(1, 1.5, 1); shaft.position.set(crown[0], crown[1] - 0.24, crown[2]); shaft.userData.noInk = true; shaft.userData.inkMask = true; g.add(shaft);   // (inkMask: no line of its own, but the trunk's line does not show through it — view3d/core.js)
    const nutM = std(0x7a8a3a, 0, 0.6), nutM2 = std(0x5d6e2c, 0, 0.65);
    for (let i = 0; i < 8; i++) { const a = i * 2.4 + R(), nut = sphere(0.048 + R() * 0.016, i % 2 ? nutM : nutM2, 12);
      nut.scale.y = 1.15; nut.position.set(crown[0] + Math.cos(a) * 0.095, crown[1] - 0.22 - R() * 0.07, crown[2] + Math.sin(a) * 0.095); nut.userData.noInk = true; nut.userData.inkMask = true; g.add(nut); }
    // the fronds. One merged geometry for every leaflet and rachis: pos/col/idx built by hand.
    const pos = [], colr = [], idx = []; let nv = 0;
    const pushTri = (a, b, c, ca, cb, cc) => { pos.push(...a, ...b, ...c); colr.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b); idx.push(nv, nv + 1, nv + 2); nv += 3; };
    const V = (x, y, z) => [x, y, z], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    // one leaflet: a folded ribbon of PALM_LEAF segments (4 till 2027-01-01, below) along a drooping centre line, dark at the base to sunlit at the tip. Five verts across — a dark
    // rim strip down each edge (the owner, 2026-12-24: the trunk keeps its outline, but the fronds need more girth "so that it has its own
    // border") — so every leaflet, and the canopy silhouette they make, carries its own dark border without an ink outline pass on thin geometry.
    // LIGHTER PALMS (the owner, 2027-01-01: "the game is really having to try hard to to load these graphics [...] Is there anything we could do to optimize?"; told what was measured and the
    // order to work in: "Start the order"). Measured: a palm's crown was 33,000 triangles, each with three points of its own, and the Main Hallway's eight were over half of that room's 928,000,
    // the heaviest thing in the whole facility. The crown is drawn as it was, with fewer pieces: a leaflet 2 segments long (it was 4), still five points across with its dark rim strips (the
    // owner's, 2026-12-24); a frond's stem 5 rings of 4 (it was 10 of 6). About half the triangles. PALM_LEAF, PALM_STEM: the agent's, PROVISIONAL.
    const PALM_LEAF = 2, PALM_STEM = [5, 4];
    function leaflet(base, dir, L, W, droop, cBase, cTip) {
      const side = norm(cross(dir, V(0, 1, 0))), SEG = PALM_LEAF, rows = [], tc = new T.Color();
      for (let i = 0; i <= SEG; i++) { const t = i / SEG, w = W * (1 - t * 0.8) * (0.55 + 0.45 * Math.min(1, t * 4)) / 2;
        const c = add(add(base, mul(dir, L * t)), V(0, -droop * L * t * t, 0)), fold = 0.16 * W * (1 - t);
        const cc = tc.copy(cBase).lerp(cTip, t).clone(), rim = cc.clone().multiplyScalar(0.32);
        rows.push({ le: add(add(c, mul(side, -w * 1.18)), V(0, fold * 1.15, 0)), l: add(add(c, mul(side, -w * 0.78)), V(0, fold, 0)), m: c,
          r: add(add(c, mul(side, w * 0.78)), V(0, fold, 0)), re: add(add(c, mul(side, w * 1.18)), V(0, fold * 1.15, 0)), c: cc, rim }); }
      for (let i = 0; i < SEG; i++) { const a = rows[i], b = rows[i + 1];
        pushTri(a.le, a.l, b.le, a.rim, a.c, b.rim); pushTri(a.l, b.l, b.le, a.c, b.c, b.rim);
        pushTri(a.l, a.m, b.l, a.c, a.c, b.c); pushTri(a.m, b.m, b.l, a.c, b.c, b.c);
        pushTri(a.m, a.r, b.m, a.c, a.c, b.c); pushTri(a.r, b.r, b.m, a.c, b.c, b.c);
        pushTri(a.r, a.re, b.r, a.c, a.rim, b.c); pushTri(a.re, b.re, b.r, a.rim, b.rim, b.c); }
    }
    // one frond: an arching curve from the crown; a tapered rachis lofted along it, leaflet pairs angled forward in a V, longest mid-frond
    function palmFrond(az, reach, rise, droop, o) {
      const u = V(Math.cos(az), 0, Math.sin(az)), side = V(-Math.sin(az), 0, Math.cos(az));
      const at = t => add(add(crown, mul(u, reach * Math.pow(t, 1.12))), V(0, rise * t - droop * t * t, 0));
      const tan = t => { const a = at(Math.max(0, t - 0.02)), b = at(Math.min(1, t + 0.02)); return norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); };
      const SEG = PALM_STEM[0], RAD = PALM_STEM[1], rings = [];
      for (let i = 0; i <= SEG; i++) { const t = i / SEG, c = at(t), r = 0.02 * (1 - t * 0.75), tn = tan(t), s1 = norm(cross(tn, V(0, 1, 0))), s2 = cross(tn, s1), ring = [];
        for (let j = 0; j < RAD; j++) { const a = j / RAD * Math.PI * 2; ring.push(add(c, add(mul(s1, Math.cos(a) * r), mul(s2, Math.sin(a) * r)))); } rings.push(ring); }
      for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = rings[i][j], b = rings[i][(j + 1) % RAD], c = rings[i + 1][j], d = rings[i + 1][(j + 1) % RAD];
        pushTri(a, c, b, o.rachis, o.rachis, o.rachis); pushTri(b, c, d, o.rachis, o.rachis, o.rachis); }
      const pairs = o.pairs;
      for (let k = 0; k < pairs; k++) { const t = 0.16 + 0.84 * k / (pairs - 1), base = at(t), tn = tan(t);
        const L = o.leafL * (0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95))) * (0.9 + R() * 0.2);
        for (const sd of [-1, 1]) { if (o.sparse && R() < o.sparse) continue;
          const dir = norm(add(add(mul(side, sd * 0.82), mul(tn, 0.55)), V(0, o.lift - 0.35 * t, 0)));
          leaflet(base, dir, L, o.leafW, o.leafDroop, o.cBase, o.cTip); } }
      // the frond's own tip leaflet, carrying the line out
      leaflet(at(0.99), tan(0.99), o.leafL * 0.55, o.leafW * 0.8, o.leafDroop, o.cBase, o.cTip);
    }
    const green = (base, tip) => ({ cBase: col(base), cTip: col(tip), rachis: col('#3d6b2f') });
    const tiers = [
      { n: 7, reach: 1.18, rise: 0.34, droop: 0.78, leafL: 0.42, leafW: 0.115, pairs: 18, lift: 0.12, leafDroop: 0.5, ...green('#124d26', '#2f7d38') },   // the lower skirt of green: long, arching down
      { n: 8, reach: 1.08, rise: 0.62, droop: 0.62, leafL: 0.4, leafW: 0.108, pairs: 18, lift: 0.3, leafDroop: 0.42, ...green('#175c2e', '#3d8f40') },    // the main crown
      { n: 6, reach: 0.82, rise: 0.78, droop: 0.34, leafL: 0.34, leafW: 0.096, pairs: 16, lift: 0.5, leafDroop: 0.3, ...green('#206b34', '#5da34c') },     // the young upper fronds, sunlit
    ];
    tiers.forEach((tier, ti) => { for (let i = 0; i < tier.n; i++) {
      const az = (i + ti * 0.37) * Math.PI * 2 / tier.n + vi * 0.8 + (R() - 0.5) * 0.22, k = 0.92 + R() * 0.16;
      palmFrond(az, tier.reach * k, tier.rise * k, tier.droop * k, tier); } });
    // three upright spear leaves at the very top, still opening
    for (let i = 0; i < 3; i++) palmFrond(i * 2.1 + vi + R() * 0.5, 0.34, 0.85, 0.12,
      { leafL: 0.26, leafW: 0.062, pairs: 13, lift: 0.75, leafDroop: 0.16, ...green('#2a7038', '#74b357') });
    // a few dead fronds hanging under the crown, sparse and straw-brown: the tree is lived-in, not plastic
    for (let i = 0; i < 5; i++) palmFrond(i * 1.35 + vi * 2 + R() * 0.6, 0.62 + R() * 0.15, -0.08, 0.85,
      { leafL: 0.3, leafW: 0.06, pairs: 14, lift: -0.25, leafDroop: 0.8, sparse: 0.35, cBase: col('#8a6f3c'), cTip: col('#b99a5a'), rachis: col('#7a6238') });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const canopy = new T.Mesh(geo, leafMat(0.62)); canopy.userData.noInk = true; canopy.userData.inkMask = true; g.add(canopy);   // (no ink line on the leaflets — their own dark rims are the border, and the trunk keeps its outline — but inkMask, so no border shows through the fronds: view3d/core.js)
    return { g };
  }

  function build(name) {
    if (name.slice(0, 4) === 'palm') return palmTree(name);
    const g = G(), R = rng(name.charCodeAt(0) * 17 + name.charCodeAt(1) * 5);
    const dead = name[0] === 'd';
    if (name === 'p0' || name === 'd0') {            // ── a palm in a round pot ──
      const ph = px(22), pot = lathePot(0.27, 0.2, ph, 0.015, dead ? std(0x6a5a4a, 0.05, 0.8) : potTeal); g.add(pot);
      if (!dead) { const band = lathePot(0.2705, 0.2, ph * 0.3, 0.0, potTealLt); band.scale.set(1.001, 1, 1.001); g.add(band); }
      else { for (let i = 0; i < 3; i++) { const c = cbox(0.012, ph * 0.7, 0.01, 0.002, crack); c.position.set(Math.cos(i * 2.1) * 0.255, ph * 0.5, Math.sin(i * 2.1) * 0.255); c.rotation.y = -i * 2.1; c.rotation.z = 0.2; g.add(c); } }
      g.add(soil(0.245, ph - 0.012, dead, 7));
      const n = dead ? 5 : 9;
      for (let i = 0; i < n; i++) {
        const az = i * (6.283 / n) + 0.4 + (R() - 0.5) * 0.4, reach = dead ? 0.3 + R() * 0.12 : 0.34 + R() * 0.1, rise = px(dead ? 20 + R() * 12 : 38 + R() * 16), drop = dead ? px(26 + R() * 12) : px(14 + R() * 8);
        g.add(frond(az, ph, reach, rise, drop, dead ? 7 : 11, dead ? 0.17 : 0.2, 0.036, '#3f9a48', '#1a5a2a', dead, R));
      }
      if (!dead) g.add(at(cyl(0.012, 0.012, px(14), std(0x2a5a30, 0, 0.7), 5), 0, ph + px(7), 0));
    } else if (name === 'p1') {                      // ── a rubber plant in a square planter ──
      const ph = px(20), w = 0.5; const sl = (x, z, sx, sz) => g.add(at(cbox(sx, ph, sz, 0.012, greyDk), x, ph / 2, z));
      sl(0, w / 2 - 0.015, w, 0.03); sl(0, -w / 2 + 0.015, w, 0.03); sl(w / 2 - 0.015, 0, 0.03, w); sl(-w / 2 + 0.015, 0, 0.03, w); g.add(at(cbox(w, 0.02, w, 0.005, greyDk), 0, 0.01, 0));
      g.add(at(cbox(w + 0.03, px(2.2), w + 0.03, 0.01, greyLt), 0, ph, 0)); g.add(at(cbox(w - 0.02, px(0.6), 0.012, 0.002, cyanDimMat()), 0, ph * 0.55, w / 2 + 0.002));
      g.add(soil(0.21, ph - 0.01, false, 11)); g.children[g.children.length - 1].children.forEach(c => { c.scale.x = 1.15; });
      const stem = tube([[0, ph, 0], [0.012, ph + px(14), 0.01], [-0.01, ph + px(30), -0.008], [0.008, ph + px(46), 0.006]], 0.02, wood); g.add(stem);
      const lm = leafMat(0.25), gA = ['#16552a', '#124a24', '#1f6b34'];
      for (let i = 0; i < 15; i++) {
        const t = i / 14, y = ph + px(16 + 36 * t), az = i * 2.4 + 0.5, L = 0.36 - 0.1 * t + R() * 0.03, W = 0.2 - 0.05 * t;
        const lf = leaf(L, W, 0.07 + 0.06 * (1 - t), taper(1.1), '#5a9a48', gA[i % 3], lm, 6, 0.025);
        g.add(place(lf, 0, y, 0, az, 0.15 - 0.75 * t + (R() - 0.5) * 0.3, (R() - 0.5) * 0.3));
      }
      const top = leaf(0.2, 0.11, 0, taper(1), '#7cc060', '#2c7a3c', lm, 4, 0.01); g.add(place(top, 0, ph + px(48), 0, 0.6, Math.PI / 2 - 0.35, 0));
    } else if (name === 'p2' || name === 'd1') {     // ── a snake plant in a low trough ──
      const ph = px(15), w = 0.62, d = 0.34; const mt = dead ? std(0x6a5a48, 0, 0.9) : terra, mt2 = dead ? std(0x54473a, 0, 0.9) : terraDk;
      g.add(at(cbox(w, ph, d, 0.02, mt), 0, ph / 2, 0)); g.add(at(cbox(w + 0.03, px(2.4), d + 0.03, 0.01, mt2), 0, ph, 0));
      g.add(at(cbox(w - 0.1, 0.012, d - 0.08, 0.003, dead ? soilDry : soilWet), 0, ph + px(1.4), 0));
      const n = dead ? 8 : 11; const lm = leafMat(0.5);
      for (let i = 0; i < n; i++) {
        const u = (i + R() * 0.4) / n, x = (u - 0.5) * (w - 0.18), z = (R() - 0.5) * (d - 0.14), az = R() * 6.28, h = px(dead ? 22 + R() * 14 : 40 + R() * 28), Wd = 0.075 + R() * 0.025;
        const bend = dead ? 0.05 + R() * 0.15 : 0.01 + R() * 0.03, el = dead ? 1.15 - R() * 0.6 : 1.5 - R() * 0.18;
        const lf = leaf(h, Wd, bend * 1.4, strap, dead ? '#8a7a50' : '#1f5a30', dead ? '#5e5133' : '#9aab3c', lm, 8, 0.01, dead ? 0.05 : 0);
        g.add(place(lf, x, ph + px(1.6), z, az, el, dead ? (R() - 0.5) * 0.7 : (R() - 0.5) * 0.3));
      }
    } else if (name === 'p3') {                      // ── a peace lily in a terracotta pot with a saucer ──
      const ph = px(21); g.add(lathePot(0.26, 0.19, ph, 0.02, terra)); g.add(at(cyl(0.3, 0.27, px(3), terraDk, 22), 0, px(1.5), 0)); 
      g.add(soil(0.235, ph - 0.012, false, 13));
      const lm = leafMat(0.3);
      for (let i = 0; i < 9; i++) {
        const az = i * 2.4 + (R() - 0.5) * 0.4, L = 0.34 + R() * 0.1, W = 0.2 + R() * 0.04, up = 1.0 - 0.05 * (i % 4);
        const lf = leaf(L, W, 0.17 + 0.08 * R(), taper(0.9), '#4d9a48', '#16552a', lm, 6, 0.02);
        g.add(place(lf, Math.cos(az) * 0.03, ph + px(2), Math.sin(az) * 0.03, az, up - (i % 3) * 0.16, (R() - 0.5) * 0.25));
      }
      for (let i = 0; i < 3; i++) {                  // white spathes on tall stalks
        const az = 0.6 + i * 2.1, h = px(44 + 10 * i), x = Math.cos(az) * 0.07, z = Math.sin(az) * 0.07;
        g.add(tube([[0, ph + px(2), 0], [x * 0.5, ph + h * 0.5, z * 0.5], [x, ph + h, z]], 0.007, std(0x2f7a3a, 0, 0.7)));
        const sp = leaf(0.13, 0.075, -0.02, taper(1.2), '#ffffff', '#e8efe0', leafMat(0.35), 5, 0.012); sp.rotation.z = 1.2; g.add(place(sp, x, ph + h, z, az + 2.5, 1.15, 0));
        g.add(at(cyl(0.006, 0.01, 0.07, std(0xe8d878, 0, 0.6), 5), x + Math.cos(az) * 0.01, ph + h + 0.03, z + Math.sin(az) * 0.01));
      }
    }
    return { g };
  }
  function cyanDimMat() { return new T.MeshBasicMaterial({ color: 0x1d8fa3, toneMapped: false }); }
  PROPS.plant = { variants: ['p0', 'p1', 'p2', 'p3', 'd0', 'd1'], canvas: [300, 300], exposure: 0.88, build };
})();
