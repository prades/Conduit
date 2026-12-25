// REEF'S CLIMB (STONEPETAL's utility, docs/TECHNICIANS.md): BOULDER STEPS, design 5 of the ten (design/props/drafts: the owner, 2026-11-12, "5 is cool, polish it more details and rocks", then
// "Build it" on the polished draft). In STONEPETAL's own make, a stone tulip since 2026-12-25 (design/evolutions/forms45.js, No. 955; the owner, of its rocks: "match the tulip"; docs/STONEPETAL-TULIP.md):
// smooth boulders of its dark stone heaped into steps, each one's top flattened to a lighter tread, a capstone on the lip, side rocks and pebbles round its foot, patches of its thick pink grass
// in the gaps (never on a tread) and two of its white flowers on the side rocks. (Until then: square pink crystals, glowing, and crystal flowers.)
// One sprite for each way a climb can face and each height of ledge the map has. Its ORIGIN (the sprite's anchor) is the foot of the ledge's face, on the low floor, in the middle of the climb; the climb
// runs out from the face onto the low floor. Variants `<side><height>`:
//   side     where the climb stands from the face: s (south of it: the face looks down-left on screen, toward the camera), w (west), e (east), n (north)
//   height   the ledge in tenths of a tile of height: 18 (the arena up to the Catwalk Spur), 34 (the Nest's brood up to its shelf), 50 (the arena up to the catwalks); 34 px a tile
// Marks: `lip` (the middle of the capstone, on the ledge) and `toe` (the far end of its run, on the low floor).
// Everything is in a block: the helpers must not collide with the other families'.
{
  const V3 = (x, y, z) => new T.Vector3(x || 0, y || 0, z || 0);
  const rndOf = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  // STONEPETAL's thick grass (forms45.js blade): solid blades with a fold down the middle, each bending over a little; deeper at the root, paler at the tip. A patch of n at P, the way `out` leans
  const grassM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, emissive: new T.Color('#ff7ab8').convertSRGBToLinear(), emissiveIntensity: 0.06 }); grassM.envMapIntensity = 0.2;
  const grassPatch = (g, P, out, n, len, seed) => {
    const rn = rndOf(seed), pos = [], col = [], idx = [], CUT = [[-1, 0], [-0.5, 0.3], [0, 0.42], [0.5, 0.3], [1, 0], [0, -0.05]], W = u => u < 0.3 ? 0.62 + 0.38 * u / 0.3 : Math.max(0.015, 1 - Math.pow((u - 0.3) / 0.7, 1.6));
    const c0 = new T.Color('#b8447c').convertSRGBToLinear(), c1 = new T.Color('#ef7fb0').convertSRGBToLinear(), c2 = new T.Color('#ffb3d0').convertSRGBToLinear(), c = new T.Color(), a0 = Math.atan2(out.x, out.z), M = CUT.length, K = 10;
    for (let b = 0; b < n; b++) {
      const an = a0 + (n > 1 ? b / (n - 1) - 0.5 : 0) * 2.2 + 0.3 * (rn() - 0.5), sa = Math.sin(an), ca = Math.cos(an), L = len * (b === (n >> 1) ? 1 : 0.5 + 0.3 * rn()), w = 0.05 + 0.1 * L * 0.12, lean = 0.2 + 0.35 * rn(), at = pos.length / 3; let r = 0.05, y = -0.06;
      for (let i = 0; i <= K; i++) { const u = i / K, t = lean + 0.35 * Math.pow(u, 1.4); if (i) { r += Math.sin(t) * L / K; y += Math.cos(t) * L / K; } c.copy(c0).lerp(c1, smooth(0, 0.4, u)).lerp(c2, 0.75 * smooth(0.45, 1, u));
        for (const q of CUT) { const s = q[0] * w * W(u), d = q[1] * w * W(u), F = r - d * Math.cos(t); pos.push(P.x + s * ca + F * sa, P.y + y + d * Math.sin(t), P.z - s * sa + F * ca); col.push(c.r, c.g, c.b); }
        if (i) for (let j = 0; j < M; j++) { const e = at + (i - 1) * M + j, f = at + (i - 1) * M + (j + 1) % M; idx.push(e, e + M, f, f, e + M, f + M); } }
    }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); const m = new T.Mesh(geo, grassM); m.castShadow = true; g.add(m);
  };
  const smoothSeams = (geo, NW) => {   // (a sphere's seam and poles: one normal each, so no line shows)
    const nr = geo.attributes.normal, R = NW + 1, rows = nr.count / R, s = V3();
    const avg = ids => { s.set(0, 0, 0); ids.forEach(j => { s.x += nr.getX(j); s.y += nr.getY(j); s.z += nr.getZ(j); }); s.normalize(); ids.forEach(j => nr.setXYZ(j, s.x, s.y, s.z)); };
    avg(Array.from({ length: R }, (_, j) => j)); avg(Array.from({ length: R }, (_, j) => (rows - 1) * R + j));
    for (let r = 1; r < rows - 1; r++) avg([r * R, r * R + NW]);
  };
  // THE STONE: STONEPETAL's (near-black, a soft sheen), its flat tops lighter (the treads)
  const stoneMat = tone => {
    const m = new T.MeshPhysicalMaterial({ color: new T.Color(tone).convertSRGBToLinear(), metalness: 0, roughness: 0.7, reflectivity: 0.18 }); m.envMapIntensity = 0.22;
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWN = mat3(modelMatrix) * objectNormal;');
      sh.fragmentShader = 'varying vec3 vWN;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  float upK = smoothstep(0.72, 0.95, normalize(vWN).y); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 2.2 + vec3(0.012, 0.008, 0.016), upK);');
    };
    m.customProgramCacheKey = () => 'reefStone' + tone;
    return m;
  };
  // A BOULDER of STONEPETAL's plates: a sphere broken into rounded plates with soft grooves between them, its top flattened to a tread at `flat` (of its height), its foot flat on the ground
  const plateBoulder = (sx, sy, sz, seed, mat, o) => {
    o = o || {}; const rnd = rndOf(seed), NP = o.plates || 9, flat = o.flat === undefined ? 0.55 : o.flat;
    const cells = Array.from({ length: NP }, (_, i) => { const y = 1 - 2 * (i + 0.5) / NP, r = Math.sqrt(1 - y * y), a = i * 2.39996 + 0.7 * (rnd() - 0.5); return V3(r * Math.cos(a), y + 0.2 * (rnd() - 0.5), r * Math.sin(a)).normalize(); });
    const rockAt = n => { let d1 = -2, d2 = -2; for (const c of cells) { const d = n.dot(c); if (d > d1) { d2 = d1; d1 = d; } else if (d > d2) d2 = d; } const gap = d1 - d2; return 1 + 0.09 * smooth(0, 0.16, gap) - 0.05 * (1 - smooth(0, 0.07, gap)); };
    const NW = 72, geo = new T.SphereGeometry(1, NW, 54), p = geo.attributes.position, n = V3();
    for (let i = 0; i < p.count; i++) { n.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const k = rockAt(n); let y = n.y * k; if (y > flat) y = flat + (y - flat) * 0.18; if (y < -0.35) y = -0.35 + (y + 0.35) * 0.2; p.setXYZ(i, n.x * k * sx, y * sy, n.z * k * sz); }
    geo.computeVertexNormals(); smoothSeams(geo, NW);
    return new T.Mesh(geo, mat);
  };
  // one of its flowers: five rounded white petals round a small heart, lying on the rock at P, facing along n
  const petalM = new T.MeshStandardMaterial({ color: new T.Color('#f6f3ee').convertSRGBToLinear(), roughness: 0.6, emissive: new T.Color('#f6f3ee').convertSRGBToLinear(), emissiveIntensity: 0.12 }), heartM = new T.MeshStandardMaterial({ color: new T.Color('#e9d9a6').convertSRGBToLinear(), roughness: 0.5 });
  const flower = (g, P, n, s) => {
    const f = G(); f.position.copy(P).addScaledVector(n, 0.02); f.quaternion.setFromUnitVectors(V3(0, 0, 1), n);
    for (let i = 0; i < 5; i++) { const geo = new T.SphereGeometry(1, 12, 8); geo.scale(0.5, 0.36, 0.08); geo.translate(0.55, 0, 0.1); const m = new T.Mesh(geo, petalM); m.scale.setScalar(s); m.rotation.z = i / 5 * TAU + 0.2; f.add(m); }
    const h = new T.Mesh(new T.SphereGeometry(s * 0.2, 12, 8), heartM); h.position.z = s * 0.16; f.add(h); g.add(f);
  };
  // THE CLIMB: boulder steps up to a ledge H high whose face is at z = 0 (the deck behind it, z < 0), running D out toward +z, W wide
  const reefBoulders = (H, D, W, seed) => {
    const g = G(), rn = rndOf(seed), N = Math.max(3, Math.round(H / 0.28));
    const mats = [stoneMat('#2e2a33'), stoneMat('#353039'), stoneMat('#29252d')], steps = new Set();
    // the steps: each boulder's tread a step higher, the last flush with the lip
    for (let i = 0; i < N; i++) {
      const t = (i + 0.5) / N, z = D * (1 - t) + 0.05, top = (i + 1) / N * H, sx = W * (0.44 + 0.06 * rn()), sz = Math.max(0.3, D / N * 0.72), flat = 0.5, sy = top / (flat + 0.02 + 0.35);
      const b = plateBoulder(sx, sy, sz, seed * 31 + i, mats[i % 3], { flat, plates: 8 + (i % 3) }); b.position.set((rn() - 0.5) * 0.14, 0.35 * sy, z); b.rotation.y = (rn() - 0.5) * 0.5; steps.add(b); g.add(b);
    }
    // the capstone over the lip: a flat plate of the stone from the last tread onto the deck
    const cap = plateBoulder(W * 0.4, 0.07, 0.3, seed * 7, mats[1], { flat: 0.3, plates: 6 }); cap.position.set(0.02, H - 0.025, -0.06); g.add(cap);
    // the side rocks, leaning on the steps; the pebbles at its foot
    [[-1, 0.6, 0.26, 0.3], [1, 0.32, 0.36, 0.28], [1, 0.8, 0.18, 0.24], [-1, 0.95, 0.14, 0.18]].forEach(([s, t, hh, r], k) => {
      const ht = Math.min(H * 0.95, hh * (H / 0.83) * (0.8 + 0.3 * rn())), b = plateBoulder(r, ht / 0.7, r * 0.9, seed * 53 + k, mats[(k + 1) % 3], { flat: 0.42, plates: 7 });
      b.position.set(s * (W * 0.5 + r * 0.45), 0.35 * ht / 0.7 - 0.02, D * (1 - t) + 0.05); b.rotation.y = rn() * 3; g.add(b);
    });
    for (let k = 0; k < 11; k++) { const a = rn() * TAU, rr = 0.35 + rn() * 0.5, s = 0.05 + rn() * 0.06, b = plateBoulder(s * 1.2, s * 0.9, s, seed * 97 + k, mats[k % 3], { flat: 0.4, plates: 5 }); b.position.set(Math.cos(a) * rr * W * 0.8, s * 0.3, D + 0.15 + Math.sin(a) * rr * 0.5); g.add(b); }
    // the grass and two flowers, each set where its ray from above meets the rock (so none floats), on the rocks' sides and in the gaps (a hit on a step's flat top moves outward: the treads stay clear)
    g.updateMatrixWorld(true); const rocks = g.children.filter(c => c.isMesh);
    const ray = new T.Raycaster(), nm = new T.Matrix3();
    const stick = (xf, zf, side) => { let x = xf * W; const z = zf * D; for (let k = 0; k < 5; k++, x += side * 0.06) { ray.set(V3(x, H + 3, z), V3(0, -1, 0)); const h = ray.intersectObjects(rocks, false)[0]; if (!h) continue; nm.getNormalMatrix(h.object.matrixWorld); const n = h.face.normal.clone().applyMatrix3(nm).normalize(); if (steps.has(h.object) && n.y > 0.8) continue; return { P: h.point, n }; } return null; };
    [[-0.4, 0.12, -1, 4, 0.5], [0.44, 0.2, 1, 3, 0.42], [-0.38, 0.64, -1, 3, 0.36], [0.55, 0.9, 1, 4, 0.36], [-0.56, 0.95, -1, 3, 0.3]]
      .forEach(([xf, zf, side, n, len], k) => { const hit = stick(xf, zf, side); if (hit) grassPatch(g, hit.P, V3(side, 0, 0.5), n, len, seed * 17 + k); });
    for (const [x, z, sg, n, len] of [[0.62, 0.6, 1, 4, 0.42], [-0.6, 0.35, -1, 4, 0.4]]) grassPatch(g, V3(x * W * 1.15, 0.04, z * D + 0.1), V3(sg, 0, 0.6), n, len, seed * 23 + n + sg);
    for (const [xf, zf, side, s] of [[0.62, 0.32, 1, 0.16], [-0.6, 0.42, -1, 0.14]]) { const hit = stick(xf, zf, side); if (hit) flower(g, hit.P, hit.n, s); }
    return g;
  };
  // the ledge heights (tenths of a tile), as model heights: 34 game px a tile of height, a unit of height UH px
  const SIDES = { s: 0, e: PI / 2, n: PI, w: -PI / 2 };   // the turn that sends the model's +z (out from the face) to the game's +y, +x, -y, -x
  const HEIGHTS = [18, 34, 50];
  PROPS.reef = {
    variants: HEIGHTS.flatMap(h => ['s', 'w', 'e', 'n'].map(s => s + h)), canvas: [780, 760], exposure: 1.0,
    build(name) {
      const side = name[0], H = px(Number(name.slice(1)) / 10 * 34), D = Math.max(2.0, 1.2 + H * 1.1), W = H < 1 ? 1.4 : 1.5, turn = SIDES[side];
      const climb = reefBoulders(H, D, W, 11), g = G(); climb.rotation.y = turn; g.add(climb);
      const toe = [Math.sin(turn) * D, 0, Math.cos(turn) * D];
      return { g, marks: { lip: [0, H, 0], toe } };
    },
  };
}
