// METAL's three creatures, DRAFTS (docs/METAL-LINE.md §5): DEADWEIGHT the Brawler, SILVERHOOD the Mage, the ACCELERATOR BUG the Technician, from the owner's three pencil sketches
// (owner-sketch-2026-12-27-a/b/c) and interview of 2026-12-27. PICTURES ONLY, not in the game: preview.js draws them in a plain studio, render.js puts this file into a served copy
// of dist/view3d.js (the file on disk untouched). The shapes follow the sketches and the owner's words; sizes, shades and timing are the agent's, PROVISIONAL. A model's front is +z.
// Colours are written as they should look on screen. update(t, act): the idle loop's time (ph = 1.6 t runs once round it), its attack pose 0 to 1.
const METALS = (function () {
  const lin = c => new T.Color(c).convertSRGBToLinear(), V3 = (x, y, z) => new T.Vector3(x || 0, y || 0, z || 0), D = Math.PI / 180, TA = 2 * Math.PI;
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const IRON = '#24272e', IRON_HI = '#434954', IRON_LO = '#0c0d11', WORN = '#a9b2be', CLOTH = '#2c3040', CLOTH_LO = '#12141d';
  const std = o => { const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.55, metalness: 0.15 }, o)); m.envMapIntensity = 0.5; return m; };
  const ironM = () => std({ vertexColors: true, flatShading: true });
  // POLISHED STEEL: the game's view has nothing to reflect (and shades in flat steps), so the reflection is painted: a pale ceiling with two strip lights, a dark horizon, a grey floor
  const steelM = (tint, side) => new T.ShaderMaterial({ side: side || T.FrontSide, uniforms: { tint: { value: lin(tint || '#ffffff') } },
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform vec3 tint; varying vec3 vN; varying vec3 vP;
      void main() { vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(vP - cameraPosition), r = reflect(v, n); float y = r.y, a = r.x * 0.8 + r.z * 0.35;
        vec3 sky = mix(vec3(0.42, 0.50, 0.60), vec3(0.86, 0.92, 1.0), smoothstep(0.05, 0.75, y)), floorC = mix(vec3(0.10, 0.11, 0.14), vec3(0.30, 0.32, 0.36), smoothstep(-0.05, -0.8, y));
        vec3 c = mix(floorC, sky, smoothstep(-0.06, 0.06, y));
        float s = y * 1.5 + a; c += vec3(0.55) * (smoothstep(0.30, 0.34, s) - smoothstep(0.52, 0.56, s)) + vec3(0.35) * (smoothstep(0.66, 0.69, s) - smoothstep(0.74, 0.77, s));
        c *= 0.82 + 0.18 * max(0.0, dot(n, normalize(vec3(-0.5, 0.8, 0.5)))); gl_FragColor = vec4(c * tint, 1.0);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }` });
  // loose triangles [a, b, c, shade 0 dark .. 1 iron .. 2 worn bright]
  function skin(tris) { const pos = [], col = [], a = lin(IRON), hi = lin(IRON_HI), lo = lin(IRON_LO), w = lin(WORN), c = new T.Color(), n = V3(), e = V3();
    for (const [p, q, r, k] of tris) { n.copy(q).sub(p).cross(e.copy(r).sub(p)).normalize(); [p, q, r].forEach((v, i) => { const s = Array.isArray(k) ? k[i] : k; c.copy(a); if (n.y > 0) c.lerp(hi, 0.35 * n.y); else c.lerp(lo, -0.5 * n.y); if (s < 1) c.lerp(lo, 1 - s); else c.lerp(w, s - 1); pos.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }
  const trisOf = (geo, f) => { const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, out = []; for (let i = 0; i < p.count; i += 3) { const v = [0, 1, 2].map(j => V3().fromBufferAttribute(p, i + j)); out.push([v[0], v[1], v[2], f(v)]); } return out; };
  const put = (tris, m) => tris.map(([a, b, c, k]) => [a.clone().applyMatrix4(m), b.clone().applyMatrix4(m), c.clone().applyMatrix4(m), k]);
  const place = (p, dir, up) => new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(up || V3(0, 1, 0), dir.clone().normalize()), V3(1, 1, 1));
  // a spike: a round cone on a low collar, worn bright toward its tip (foot at the origin, pointing up)
  function spike(r, h, n) { const c = new T.ConeGeometry(r, h, n || 12, 5); c.translate(0, h / 2, 0); const k = new T.CylinderGeometry(r * 1.16, r * 1.34, r * 0.42, n || 12); k.translate(0, r * 0.14, 0);
    return trisOf(c, v => v.map(q => 0.85 + 1.0 * sm(0.4, 1, q.y / h))).concat(trisOf(k, v => v[0].y + v[1].y + v[2].y > r * 0.9 ? 1.25 : 0.7)); }

  // ── DEADWEIGHT, the METAL Brawler: a ball of dark iron, "no face at all", its "chain is its tail"; it "rolls", at rest it "rocks and rattles"; its everyday attack is the "chain whip" ──
  function deadweight(o) { o = o || {}; const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(o.S || 1); const R = 0.4, CY = 0.545, ball = new T.Group(); b.add(ball);
    // the ball: hammered into many flat faces, the ridge round each a little worn (a solid cut by flat planes, each face a polygon with a narrow rim)
    seed = 23; const PL = []; for (let i = 0; i < 64; i++) { const y = 1 - 2 * (i + 0.5) / 64, a = i * 2.39996 + 0.35 * rnd(), r = Math.sqrt(1 - y * y); PL.push({ n: V3(Math.cos(a) * r, y + 0.07 * (rnd() - 0.5), Math.sin(a) * r).normalize(), h: R * (0.955 + 0.02 * rnd()), k: 0.74 + 0.32 * rnd() }); }
    const T0 = []; PL.forEach((A, i) => { const u = V3(Math.abs(A.n.y) > 0.9 ? 1 : 0, Math.abs(A.n.y) > 0.9 ? 0 : 1, 0).cross(A.n).normalize(), w = A.n.clone().cross(u), c = A.n.clone().multiplyScalar(A.h); let poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(q => c.clone().addScaledVector(u, q[0]).addScaledVector(w, q[1]));
      PL.forEach((Q, j) => { if (i === j || !poly.length) return; const nx = []; poly.forEach((a, k) => { const e = poly[(k + 1) % poly.length], da = a.dot(Q.n) - Q.h, db = e.dot(Q.n) - Q.h; if (da <= 0) nx.push(a); if (da * db < 0) nx.push(a.clone().lerp(e, da / (da - db))); }); poly = nx; }); if (poly.length < 3) return;
      const m = V3(); poly.forEach(q => m.add(q)); m.multiplyScalar(1 / poly.length); const inn = poly.map(q => { const d = m.clone().sub(q), l = d.length(); return q.clone().addScaledVector(d, Math.min(0.5, 0.0095 / l)); });
      poly.forEach((q, k) => { const e = (k + 1) % poly.length; T0.push([q, poly[e], inn[e], 1.1], [q, inn[e], inn[k], 1.1], [inn[k], inn[e], m, A.k]); }); });
    // its spikes, where the sketch has them: eight round its edge, four on its front (and four behind), a round stud in the middle
    const DIR = []; for (let i = 0; i < 8; i++) { const a = (90 + 45 * i) * D; DIR.push(V3(Math.cos(a), Math.sin(a), 0.04)); } for (const z of [1, -1]) for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) DIR.push(V3(x * 0.5, y * 0.5, z * 0.74));
    let L = T0; DIR.forEach((d, i) => { d.normalize(); L = L.concat(put(spike(0.074, i < 8 ? 0.2 : 0.17), place(d.clone().multiplyScalar(R * 0.965), d))); });
    { const s = new T.SphereGeometry(0.066, 16, 8, 0, TA, 0, Math.PI / 2), k = new T.CylinderGeometry(0.084, 0.092, 0.03, 16); L = L.concat(put(trisOf(s, v => v[0].y > 0.045 ? 1.55 : 1.1).concat(trisOf(k, () => 0.7)), place(V3(0, 0, R * 0.965), V3(0, 0, 1)))); }
    ball.add(new T.Mesh(skin(L), ironM()));
    // the chain: thick links each turned a quarter from the next; [length, half its width, the iron's thickness]
    const LL = 0.34, LW = 0.07, LT = 0.037, PITCH = LL - 4 * LT + 0.012, NL = 6, half = LL / 2 - LT - LW, P = []; for (let i = 0; i < 24; i++) { const u = i / 24; if (u < 0.5) { const a = u * 2 * Math.PI; P.push(V3(Math.cos(a) * LW, half + Math.sin(a) * LW, 0)); } else { const a = (u - 0.5) * 2 * Math.PI; P.push(V3(-Math.cos(a) * LW, -half - Math.sin(a) * LW, 0)); } }
    const lg = skin(trisOf(new T.TubeGeometry(new T.CatmullRomCurve3(P, true, 'catmullrom', 0.4), 36, LT, 8, true), v => { const y = Math.abs(v[0].y + v[1].y + v[2].y) / 3; return 0.9 + 0.5 * sm(half + LW * 0.6, half + LW + LT, y); })), lm = ironM(), LK = Array.from({ length: NL }, () => { const m = new T.Mesh(lg, lm); b.add(m); return m; });
    { const e = new T.TorusGeometry(0.07, 0.03, 8, 18); ball.add(new T.Mesh(skin(trisOf(e, () => 0.95).map(t => t)), lm)); const q = ball.children[1]; q.position.set(0, -0.12, -R - 0.02); q.rotation.y = Math.PI / 2; }
    // each link's way: [round (0 back, 90 to its left), up], lying on the floor and as it whips
    const REST = [[42, -46], [58, -44], [84, -8], [108, 0], [128, 0], [112, 0]], WHIP = [[-24, 16], [-8, 18], [20, 12], [50, 4], [78, -4], [102, -10]];
    const at = V3(), dir = V3(), y1 = V3(0, 1, 0), q0 = new T.Quaternion(), q1 = new T.Quaternion();
    function update(t, act) { const ac = act || 0, ph = 1.6 * t, k = 0.13 * Math.sin(ph) * (1 - ac), turn = 2.5 * ac; ball.rotation.set(-0.18 * ac, turn, k, 'YXZ'); ball.position.set(-k * CY, CY + 0.012 * Math.abs(Math.sin(ph)) * (1 - ac), 0); ball.updateMatrix();
      at.set(0, -0.12, -R - 0.05).applyMatrix4(ball.matrix);
      for (let i = 0; i < NL; i++) { const w = (1 - ac) * 5 * Math.sin(ph - 0.8 * i) * (i ? 1 : 0.3), az = (mix(REST[i][0], WHIP[i][0], ac) + w) * D + turn, el = (mix(REST[i][1], WHIP[i][1], ac) + (i < 3 ? 0.4 * w : 0)) * D;
        dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); dir.x = Math.sin(Math.PI - az) * Math.cos(el) * 1; dir.z = Math.cos(Math.PI - az) * Math.cos(el);
        const m = LK[i]; m.position.copy(at).addScaledVector(dir, PITCH / 2); const lie = i > 2 ? 1 - ac : 0; if (m.position.y < 0.075) m.position.y = 0.075;
        q0.setFromUnitVectors(y1, dir); q1.setFromAxisAngle(y1, (i % 2 ? 90 : 0) * D + lie * 45 * D + 0.1 * Math.sin(ph * 2 + i) * (1 - ac)); m.quaternion.copy(q0).multiply(q1); at.copy(m.position).addScaledVector(dir, PITCH / 2); } }
    update(0.5, 0); return { g, core: 0.5, ts: undefined, update }; }

  // ── SILVERHOOD, the METAL Mage. ROUND 2 (the owner, of round 1's stacked plates: "what I was going for was a sort of cone shape look and that hood doesn't really fold over it. It's really just a
  // straight cut on that cone [...] a diamond cut on the cone. It doesn't need to have a rim to that hood"): one cone, its front cut flat, the cut a diamond from its peak nearly to its hem; two mirror
  // plates for eyes in it, going back and forth off the beat; two knives that float. o.kind: 'dark' (a cloth cone, the cut dark), 'steel' (a cloth cone, the cut a flat of steel), 'cone' (a steel cone) ──
  function silverhood(o) { o = o || {}; const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(o.S || 1); const kind = o.kind || 'dark', st = steelM('#f4f8ff'), st2 = steelM('#c4ccd8');
    // ROUND 4 (the owner: "The cone looks like a diamond shape on the base"): a stiff cone standing on a diamond, a corner to the front, cut once, straight and slanting: a slant cut through a
    // four-cornered cone is itself a diamond, its corners on the cone's four edges, its top corner the peak. (The cone's own point, H, is above the cut and gone.) o.soft: how round the four edges are
    const YB = 0.004, H = V3(0, 1.45, -0.15), YT = 0.97, D0 = 0.17, SOFT = 0.2, PLEAT = kind === 'pleat', BASE = [V3(0, 0, 0.42), V3(0.43, 0, 0.13), V3(0, 0, -0.44), V3(-0.43, 0, 0.13)];
    const edge = (c, y) => c.clone().lerp(H, y / H.y), pD = edge(BASE[0], D0), pT = edge(BASE[2], YT), slope = (pT.z - pD.z) / (YT - D0), zp = y => pD.z + slope * (y - D0), RIM = [], KQ = 10, EQ = 16;
    BASE.forEach((c, i) => { const a = BASE[(i + 3) % 4], n = BASE[(i + 1) % 4], p0 = c.clone().lerp(a, SOFT), p1 = c.clone().lerp(n, SOFT); for (let k = 0; k <= KQ; k++) { const u = k / KQ; RIM.push(p0.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(p1, u * u)); } const e = n.clone().lerp(c, SOFT); for (let k = 1; k < EQ; k++) RIM.push(p1.clone().lerp(e, k / EQ)); }); RIM.push(RIM[0].clone());
    const CUT = RIM.map(q => { const f = (q.z - zp(0)) / (slope * H.y - (H.z - q.z)); return q.clone().lerp(H, f); }), cone = new T.Group(); b.add(cone);
    // ROUND 7 (the owner: "it still needs to look like a robe in some fashion [...] has a open diamond on top of the robe. That's the kind of like the collar and the little metal parts inside of him are
    // inside of a hollow robe"): stiff cloth, flaring at the hem; the cut an open diamond with a thick collar round it, the collar's band running on down the front where the robe closes; hollow inside, the
    // two metal plates hanging in the dark. kind 'pleat': a few stiff pressed folds in its sides
    const NR = 18, NA = RIM.length, UN = V3(0, -slope, 1).normalize(), MID = CUT.slice(0, -1).reduce((a, q) => a.add(q), V3()).multiplyScalar(1 / (NA - 1));
    const wall = (i, j, k) => { const f = 1 - j / NR, v = RIM[i].clone().lerp(H, YB / H.y).lerp(CUT[i], j / NR), kq = i % (KQ + EQ), e = kq > KQ ? (kq - KQ) / EQ : 0; let g = 1 + 0.2 * Math.pow(f, 2.2) * Math.min(1, CUT[i].y / 0.45); if (PLEAT) g -= 0.13 * Math.pow(f, 1.3) * Math.abs(Math.sin(e * TA * 1.5)) * Math.min(1, CUT[i].y / 0.4); v.x *= g * k; v.z *= g * k; return v; };
    const sheet = (k, shade, mat) => { const ps = [], cs = [], ix = [], c = new T.Color(); for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) { const v = wall(i, j, k); ps.push(v.x, v.y, v.z); shade(c, v, i, j); cs.push(c.r, c.g, c.b); } for (let j = 0; j < NR; j++) for (let i = 0; i < NA - 1; i++) { const a = j * NA + i; ix.push(a, a + 1, a + NA, a + 1, a + NA + 1, a + NA); }
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); q.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); q.setIndex(ix); q.computeVertexNormals(); const nm = q.attributes.normal; for (let j = 0; j <= NR; j++) { const A = j * NA, B = A + NA - 1, n = V3(nm.getX(A) + nm.getX(B), nm.getY(A) + nm.getY(B), nm.getZ(A) + nm.getZ(B)).normalize(); nm.setXYZ(A, n.x, n.y, n.z); nm.setXYZ(B, n.x, n.y, n.z); } const m = new T.Mesh(q, mat); cone.add(m); return m; };
    const c0 = lin(CLOTH), c1 = lin(CLOTH_LO), cE = lin('#6d7690'), cloth = std({ vertexColors: true, roughness: 0.95, metalness: 0 });
    sheet(1, (c, v, i) => { const kq = i % (KQ + EQ), e = kq > KQ ? (kq - KQ) / EQ : 0; c.copy(c0).lerp(c1, 0.6 * (1 - sm(0, 0.7, v.y))); if (PLEAT) c.lerp(c1, 0.6 * Math.abs(Math.sin(e * TA * 1.5)) * (1 - sm(0.1, 0.6, v.y))); }, cloth);
    // the inside of it: cloth lit a little near the opening, black below
    sheet(0.95, (c, v, i, j) => c.copy(lin('#020204')).lerp(lin('#1b1f2c'), sm(0.5, 1, j / NR) * sm(0.35, 0.9, v.y)), new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })).userData.noInk = true;
    { const t = []; for (let i = 0; i < NA - 1; i++) for (const v of [V3(0, 0.012, 0), wall(i, 0, 0.97), wall(i + 1, 0, 0.97)]) t.push(v.x, 0.012, v.z); const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(t, 3)); const m = new T.Mesh(q, new T.MeshBasicMaterial({ color: lin('#020204'), side: T.DoubleSide })); m.userData.noInk = true; cone.add(m); }   // (its dark goes all the way down: no floor to be seen through it)
    { // the collar: a thick band folded round the opening
      const at = (i, k, up) => CUT[i].clone().sub(MID).multiplyScalar(k).add(MID).addScaledVector(UN, up), PR = [[1.0, -0.03], [1.075, 0.004], [1.07, 0.03], [1.03, 0.042], [0.9, 0.034], [0.875, 0.018], [0.87, -0.05]], SH = [0, 0.1, 0.3, 0.42, 0.34, 0.12, -0.3], ps = [], cs = [], c = new T.Color();
      for (let q = 0; q < PR.length - 1; q++) for (let i = 0; i < NA - 1; i++) for (const [ii, qq] of [[i, q], [i + 1, q], [i + 1, q + 1], [i, q], [i + 1, q + 1], [i, q + 1]]) { const v = at(ii, PR[qq][0], PR[qq][1]); ps.push(v.x, v.y, v.z); c.copy(c0).lerp(SH[qq] < 0 ? c1 : cE, Math.abs((SH[q] + SH[q + 1]) / 2)); cs.push(c.r, c.g, c.b); }
      // and down the front, where the robe laps over itself, to the hem
      const F = KQ / 2, w = 0.036, lo = [], n = 10; for (let j = 0; j <= n; j++) { const v = wall(F, NR * j / n, 1); lo.push([v, 0.02]); } const quad = (a, b2, c2, d, k) => { c.copy(c0).lerp(cE, k); for (const v of [a, b2, c2, a, c2, d]) { ps.push(v.x, v.y, v.z); cs.push(c.r, c.g, c.b); } }, P2 = (q, x, up) => V3(q[0].x + x, q[0].y, q[0].z + up - Math.abs(x) * 0.42);
      for (let j = 0; j < n; j++) { const a = lo[j], d = lo[j + 1]; quad(P2(a, -w, 0.03), P2(a, 0, 0.036), P2(d, 0, 0.036), P2(d, -w, 0.03), 0.3); quad(P2(a, 0, 0.036), P2(a, w, 0.03), P2(d, w, 0.03), P2(d, 0, 0.036), 0.38); quad(P2(a, -w, -0.03), P2(a, -w, 0.03), P2(d, -w, 0.03), P2(d, -w, -0.03), 0.1); quad(P2(a, w, 0.03), P2(a, w, -0.03), P2(d, w, -0.03), P2(d, w, 0.03), 0.1); }
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); q.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); q.computeVertexNormals(); cone.add(new T.Mesh(q, cloth)); }
    // the two metal plates, inside, behind the opening
    const eye = (y, x) => { const w = 0.042, h = 0.062, bv = 0.01, q0 = 0.013, s = new T.Shape(); s.moveTo(-w + q0, -h); s.lineTo(w - q0, -h); s.quadraticCurveTo(w, -h, w, -h + q0); s.lineTo(w, h - q0); s.quadraticCurveTo(w, h, w - q0, h); s.lineTo(-w + q0, h); s.quadraticCurveTo(-w, h, -w, h - q0); s.lineTo(-w, -h + q0); s.quadraticCurveTo(-w, -h, -w + q0, -h);
      const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 3, curveSegments: 5 }), steelM('#ffffff')), G = new T.Group(); G.position.set(x, y, zp(y) - 0.1); G.rotation.x = -0.3; G.add(m); cone.add(G); return m; }, E1 = eye(0.7, -0.015), E2 = eye(0.5, 0.02);
    // a knife, as sketched: a wide diamond with one ridge across it, on a short stub of a handle at its corner (its long points up and down)
    // ROUND 6: its edge ground to a bright bevel, a collar where the blade meets the grip, the grip bound in rings
    const knife = () => { const k = new T.Group(), h = 0.155, w = 0.09, z = 0.026, B = 0.8, t = [], e = []; for (const f of [1, -1]) for (const v of [1, -1]) for (const s of [1, -1]) { const O = V3(0, 0, z * f), Mx = V3(s * w * B, 0, z * 0.62 * f), My = V3(0, v * h * B, z * 0.3 * f), X = V3(s * w, 0, 0), Y = V3(0, v * h, 0), put = (A, a, b, c) => { for (const p of f * v * s > 0 ? [a, b, c] : [a, c, b]) A.push(p.x, p.y, p.z); }; put(t, O, Mx, My); put(e, Mx, X, Y); put(e, Mx, Y, My); }
      for (const [A, mat] of [[t, st], [e, steelM('#ffffff')]]) { const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.Float32BufferAttribute(A, 3)); kg.computeVertexNormals(); k.add(new T.Mesh(kg, mat)); }
      const cyl = (r0, r1, l, x, mat) => { const c = new T.Mesh(new T.CylinderGeometry(r0, r1, l, 18), mat); c.rotation.z = Math.PI / 2; c.position.x = x; k.add(c); }, grip = std({ color: lin('#1d2028') }); cyl(0.032, 0.028, 0.02, -w + 0.004, st2); cyl(0.021, 0.021, 0.086, -w - 0.042, grip); for (let i = 0; i < 3; i++) cyl(0.0245, 0.0245, 0.013, -w - 0.022 - i * 0.021, grip); cyl(0.022, 0.03, 0.018, -w - 0.088, st2); b.add(k); return k; }, K = [knife(), knife()];
    const hop = (ph, at) => { const x = ((ph / TA) % 1 + 1) % 1 * 4; let s = 1; for (const a of at) s *= 1 - 2 * sm(a, a + 0.22, x); return s; };   // (one loop is four beats; it crosses to the other side at each of these)
    const q0 = new T.Quaternion(), q1 = new T.Quaternion(), e0 = new T.Euler(), fl = V3();
    function update(t, act) { const ac = act || 0, ph = 1.6 * t; cone.position.y = 0.012 + 0.012 * Math.sin(ph) * (1 - ac); E1.position.x = 0.045 * hop(ph, [0.4, 2.4]); E2.position.x = 0.052 * hop(ph, [1.15, 1.9, 3.15, 3.65]); b.rotation.x = 0.1 * ac;
      // the knives: once round is two loops (they are alike, so half way round looks the same); thrown, one after the other, long point first
      K.forEach((k, i) => { const a = ph / 2 - 0.4 + i * Math.PI, u = ac; k.position.set(Math.cos(a) * 0.6, 0.74 + 0.11 * Math.cos(a) * -1 + 0.02 * Math.sin(ph * 2 + i), 0.02 + Math.sin(a) * 0.52); q0.setFromEuler(e0.set(0, -a * 1 - Math.PI / 2 + (i ? 1 : 1) * Math.PI / 2, 0.08 * Math.sin(ph + i * 2)));
        fl.set(i ? 0.16 : -0.1, i ? 0.62 : 0.56, i ? 0.82 : 1.4); q1.setFromEuler(e0.set(Math.PI / 2, 0, 0.35, 'YXZ')); k.position.lerp(fl, u); k.quaternion.copy(q0).slerp(q1, u); }); }
    update(0.5, 0); return { g, core: 0.55, ts: undefined, update }; }

  // ── The ACCELERATOR BUG, the METAL Technician: four long plates of "dark iron" one behind the other, a half round set in the top of each, "tail prongs"; "no face, as drawn"; "zips and stops" ──
  function acceleratorbug(o) { o = o || {}; const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(o.S || 1); const m = ironM(), trim = std({ vertexColors: true, flatShading: true });
    // (round 2 had read the owner's "the sides are kind of triangular" as the left and right ends of each)
    // ROUND 7 (the owner: "his segments don't taper off they stay the same sizes as the head on all four segments, except for the last segment")
    const SEG = [[1.0, 0.4, 0.42], [1.0, 0.4, 0.42], [1.0, 0.4, 0.42], [0.72, 0.31, 0.3]], GR = []; let z = 0.74; const cIron = lin(IRON), cHi = lin(IRON_HI), cLo = lin(IRON_LO), cW = lin(WORN), kc = new T.Color();
    const smooth = (rows, shade, mat) => { const n = rows[0].length, ps = [], cs = [], ix = []; rows.forEach((R, r) => R.forEach((v, i) => { const k = shade(v, r, i); kc.copy(cIron); if (k < 1) kc.lerp(cLo, 1 - k); else kc.lerp(k > 1.5 ? cW : cHi, k > 1.5 ? k - 1 : (k - 1) * 2); ps.push(v.x, v.y, v.z); cs.push(kc.r, kc.g, kc.b); })); for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n - 1; i++) { const a = r * n + i; ix.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); q.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); q.setIndex(ix); q.computeVertexNormals(); { const nm = q.attributes.normal; for (let r = 0; r < rows.length; r++) { const a = r * n, e = a + n - 1; if (rows[r][0].distanceTo(rows[r][n - 1]) > 1e-5) continue; const x = nm.getX(a) + nm.getX(e), y = nm.getY(a) + nm.getY(e), w = nm.getZ(a) + nm.getZ(e), l = Math.hypot(x, y, w) || 1; nm.setXYZ(a, x / l, y / l, w / l); nm.setXYZ(e, x / l, y / l, w / l); } } return new T.Mesh(q, mat); };
    const segM = std({ vertexColors: true });
    // ROUND 3 (the owner: "The front kinda has a vacuum head, and each segment kinda looks like a vacuum, how it kind of like attaches to the ground"): each a vacuum cleaner's head: long from side to
    // side, flat on the floor, tall at its back and rounding down to a low lip in front, so its SIDE is the rounded triangle; the next one's lip tucked in under its back. [width, height, length front to back]
    // ROUND 4 (the owner: "polish that shape up a lot more but yeah that's [...] the shape"): its side one clean sweep, from a back that stands up straight, over a round brow, down to a low nose
    const profile = (h, L) => { const P = [], bz = (a, b, c, d, n) => { for (let k = 0; k < n; k++) { const u = k / n, v = 1 - u; P.push([0, 1].map(e => a[e] * v * v * v + 3 * b[e] * v * v * u + 3 * c[e] * v * u * u + d[e] * u * u * u)); } }; bz([0.004, 0], [0, h * 0.25], [0, h * 0.5], [0, h * 0.7], 5); bz([0, h * 0.7], [0, h * 0.9], [L * 0.07, h], [L * 0.24, h], 10); bz([L * 0.24, h], [L * 0.6, h], [L * 0.94, h * 0.62], [L * 0.985, h * 0.2], 20); bz([L * 0.985, h * 0.2], [L, h * 0.12], [L, h * 0.05], [L, 0], 5); for (let k = 0; k <= 6; k++) P.push([mix(L, 0.004, k / 6), 0]); return P; };
    const topOf = (P, zz) => { let y = 0; for (let i = 0; i < P.length - 1; i++) { const [a, c] = [P[i], P[i + 1]]; if ((a[0] - zz) * (c[0] - zz) <= 0 && a[0] !== c[0]) y = Math.max(y, mix(a[1], c[1], (zz - a[0]) / (c[0] - a[0]))); } return y; };
    const LIP = 0; SEG.forEach(([w, h, L], i) => { const P = profile(h - LIP, L), G = new T.Group(), rows = [], ring = (x, k) => rows.push(P.map(p => V3(x, LIP + p[1] * k, mix(L * 0.36, p[0], k)))), e = i < 3 ? 0.15 : 0.11; z -= L; const zr = z;
      // its two ends round over in one curve, no flat and no crease
      const END = Array.from({ length: 15 }, (_, k) => { const a = k / 14 * Math.PI / 2, n = 2 / 3.4; return [w / 2 - e + e * Math.pow(Math.sin(a), n), k === 14 ? 0 : Math.pow(Math.cos(a), n)]; }); for (let k = 14; k >= 0; k--) ring(-END[k][0], END[k][1]); for (let k = 1; k < 6; k++) ring(mix(-END[0][0], END[0][0], k / 6), 1); for (const q of END) ring(q[0], q[1]);
      G.add(smooth(rows, v => { const u = (v.y - LIP) / (h - LIP), x = Math.abs(v.x) / (w / 2), back = 1 - sm(0, 0.05, v.z); return mix(0.62, 1.05, sm(0, 0.8, u)) + 0.42 * sm(0.66, 0.76, u) * (1 - sm(0.84, 0.95, u)) * (1 - sm(0.62, 0.95, x)) * (1 - back) - 0.35 * back * (1 - sm(0.8, 1, u)); }, segM));
      // (ROUND 5, the owner: "Get rid of that like rim at the bottom": its body runs straight down to the floor)
      G.position.set(0, 0.002, zr); G.userData.z = zr; b.add(G); GR.push(G);
      // the half round on its top, its straight side along its back edge, laid over the slope: a dark bed, a paler plate in it
      if (i < 3) { const rx = w * 0.24, rz = L * 0.5, zb = L * 0.07, half = (f, up, k) => { const R = []; for (let q = 0; q <= 8; q++) R.push(Array.from({ length: 41 }, (_, n) => { const a = n / 40 * Math.PI, u = Math.min(1, q / 7) * f, zz = zb + 0.008 + Math.sin(a) * rz * u; return V3(Math.cos(a) * rx * u, LIP + topOf(P, zz) + (q === 8 ? -0.014 : up), zz); })); return smooth(R, () => k, segM); }; G.add(half(1, 0.004, 0.2)); G.add(half(0.9, 0.009, 1.75)); G.add(half(0.85, 0.013, 1.52)); }
      z += 0.105; });
    // the prongs. ROUND 7 (the owner: "the prongs are supposed to be straight [...] and not electrical", "only mildly kicked off the ground"): two straight spikes out of the last plate, thick at the root, pointing
    // straight back and lifted only a little; no sparks
    const last = GR[3], pr = [-1, 1].map(s => { const G = new T.Group(), N = 22, M = 24, R = u => 0.088 * (1 - u) + 0.04 * Math.exp(-u * 11) * (1 - u) + 0.0015, rows = [];
      for (let i = N; i >= 0; i--) { const u = i / N, R0 = []; for (let j = 0; j <= M; j++) { const a = (j % M) / M * TA; R0.push(V3(Math.cos(a) * R(u), Math.sin(a) * R(u), -0.54 * u)); } rows.push(R0); }
      G.add(smooth(rows, (v, r, j) => { const u = 1 - r / N, top = Math.sin(j / M * TA); return u > 0.8 ? mix(1.5, 1.8, sm(0.8, 1, u)) : 0.72 + 0.26 * sm(-0.2, 0.9, top) + 0.5 * sm(0.5, 0.8, u); }, segM)); G.position.set(s * 0.17, 0.14, 0.05); last.add(G); return { G, s }; });
    function update(t, act) { const ac = act || 0, ph = 1.6 * t, x = ((ph / TA) % 1 + 1) % 1, tap = (c, w) => Math.exp(-Math.pow((x - c) / w, 2)), tp = Math.max(tap(0.52, 0.035), tap(0.64, 0.03), 0.8 * tap(0.72, 0.03)) * (1 - ac);
      b.rotation.y = Math.PI * 0.94 * ac; b.position.set(0, 0, 0.35 * ac * (o.S || 1)); GR.forEach((G, i) => { G.position.y = 0.002 + 0.006 * Math.sin(ph - i * 0.9) * (1 - ac) + 0.03 * ac * i; G.position.z = G.userData.z - 0.03 * ac * i; G.rotation.x = 0.04 * ac * i; });
      for (const q of pr) { q.G.rotation.set(0.15 + 0.06 * tp - 0.12 * ac, q.s * -(0.1 - 0.05 * tp - 0.06 * ac), 0, 'YXZ'); q.G.scale.set(1, 1, 1 + 0.25 * ac); } }
    update(0.5, 0); return { g, core: 0.3, ts: undefined, update }; }
  return { deadweight, silverhood, acceleratorbug };
})();
