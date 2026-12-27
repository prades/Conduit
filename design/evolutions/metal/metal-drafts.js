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
    // the cone (its foot, its peak), and the diamond (half its width; its top, middle and bottom); the flat it lies on leans back as the cone does
    const YT = 0.97, YB = 0.025, RB = 0.45, W = 0.196, D1 = 0.6, D0 = 0.15, ZT = 0.012, Z0 = 0.402, rc = y => 0.012 + RB * (YT - y) / (YT - YB), zp = y => ZT + (Z0 - ZT) * (YT - y) / (YT - D0), wd = y => y >= YT || y <= D0 ? 0 : y > D1 ? W * (YT - y) / (YT - D1) : W * (y - D0) / (D1 - D0);
    const YS = []; for (let i = 0; i <= 12; i++) YS.push(mix(YT, D1, i / 12)); for (let i = 1; i <= 14; i++) YS.push(mix(D1, D0, i / 14)); for (let i = 1; i <= 4; i++) YS.push(mix(D0, YB, i / 4));
    const NA = 72, NR = YS.length - 1, N = (NA + 1) * (NR + 1), pos = new Float32Array(N * 3), col = new Float32Array(N * 3), idx = []; for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i; idx.push(a, a + NA + 1, a + 1, a + 1, a + NA + 1, a + NA + 2); }
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(pos, 3)); cg.setAttribute('color', new T.BufferAttribute(col, 3)); cg.setIndex(idx); const cloak = new T.Mesh(cg, kind === 'cone' ? steelM('#d5dce6', T.DoubleSide) : std({ vertexColors: true, roughness: 0.95, metalness: 0, side: T.DoubleSide })); cloak.frustumCulled = false; b.add(cloak);
    const c0 = lin(CLOTH), c1 = lin(CLOTH_LO), cc = new T.Color();
    // (ROUND 3, the owner: "he's made of like really firm clothing [...] it doesn't ripple": the cone is stiff and smooth and never moves of itself; its hem is a thick cut edge)
    { const h = new T.Mesh(new T.CylinderGeometry(rc(0.06) + 0.004, rc(YB) + 0.006, 0.04, 64, 1, true), kind === 'cone' ? steelM('#c4ccd8') : std({ color: lin(CLOTH).lerp(lin('#565d74'), 0.35), roughness: 0.95, metalness: 0 })); h.position.y = YB + 0.018; b.add(h); cloak.userData.hem = h; }
    // the cut: one flat diamond, corner to corner with the cone's edge
    const cut = new T.Group(); b.add(cut); const fg = new T.BufferGeometry(), F = [V3(0, YT, zp(YT)), V3(-W, D1, zp(D1)), V3(0, D0, zp(D0)), V3(W, D1, zp(D1))]; fg.setAttribute('position', new T.Float32BufferAttribute([F[0], F[1], F[2], F[0], F[2], F[3]].flatMap(v => [v.x, v.y, v.z - 0.002]), 3)); fg.computeVertexNormals();
    cut.add(new T.Mesh(fg, kind === 'steel' ? steelM('#8f99a8') : new T.MeshBasicMaterial({ color: lin('#06070a') })));
    const lean = Math.atan2(Z0 - ZT, YT - D0), eye = (y, x) => { const w = 0.036, h = 0.056, bv = 0.01, s = new T.Shape([[-w, -h], [w, -h], [w, h], [-w, h]].map(p => new T.Vector2(p[0], p[1]))), e = new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 1 }), G = new T.Group(); G.position.set(x, y, zp(y) + 0.004); G.rotation.x = -lean; const m = new T.Mesh(e, steelM('#ffffff')); m.rotation.x = 0.1; G.add(m); if (kind === 'steel') { const q = new T.Mesh(new T.PlaneGeometry(0.17, 0.135), new T.MeshBasicMaterial({ color: lin('#06070a') })); q.position.z = -0.001; q.position.x = -x * 0.4; G.add(q); } G.userData.m = m; cut.add(G); return m; }, E1 = eye(0.685, -0.02), E2 = eye(0.485, 0.025);
    // a knife, as sketched: a wide diamond with one ridge across it, on a short stub of a handle at its corner (its long points up and down)
    const knife = () => { const k = new T.Group(), h = 0.15, w = 0.088, z = 0.026, Z = 0.004, P = [V3(-w, 0, z), V3(w, 0, z), V3(w, 0, -z), V3(-w, 0, -z)], U = V3(0, h, 0), W = V3(0, -h * 0.92, 0), t = [], q = [P[0], P[1], U, P[2], P[3], U, P[1], P[2], U, P[3], P[0], U, P[1], P[0], W, P[3], P[2], W, P[2], P[1], W, P[0], P[3], W]; for (const v of q) t.push(v.x, v.y, v.z); const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.Float32BufferAttribute(t, 3)); kg.computeVertexNormals(); k.add(new T.Mesh(kg, st));
      const hd = new T.Mesh(new T.CylinderGeometry(0.024, 0.027, 0.085, 8), std({ color: lin('#2a2d36') })); hd.rotation.z = Math.PI / 2; hd.position.x = -w - 0.036; k.add(hd); const cap = new T.Mesh(new T.CylinderGeometry(0.031, 0.031, 0.016, 8), st2); cap.rotation.z = Math.PI / 2; cap.position.x = -w - 0.082; k.add(cap); b.add(k); return k; }, K = [knife(), knife()];
    const hop = (ph, at) => { const x = ((ph / TA) % 1 + 1) % 1 * 4; let s = 1; for (const a of at) s *= 1 - 2 * sm(a, a + 0.22, x); return s; };   // (one loop is four beats; it crosses to the other side at each of these)
    const q0 = new T.Quaternion(), q1 = new T.Quaternion(), e0 = new T.Euler(), fl = V3();
    function update(t, act) { const ac = act || 0, ph = 1.6 * t, bob = 0.012 * Math.sin(ph) * (1 - ac); cut.position.y = bob; cloak.userData.hem.position.y = YB + 0.018 + bob; E1.position.x = 0.042 * hop(ph, [0.4, 2.4]); E2.position.x = 0.05 * hop(ph, [1.15, 1.9, 3.15, 3.65]); b.rotation.x = 0.1 * ac;
      // each height a ring: behind, half a circle; in front, from the cut's edge round to it, never wider than the cone itself, so its sides run straight from peak to hem
      for (let j = 0; j <= NR; j++) { const y = YS[j], r = rc(y), w = wd(y), z = w > 0 || y >= YT ? zp(y) : r, u = (YT - y) / (YT - YB);
        for (let i = 0; i <= NA; i++) { const v = i / NA, s = v < 0.5 ? 1 : -1, e = Math.min(v, 1 - v) * 4, k = j * (NA + 1) + i, a = e * Math.PI / 2, x = e < 1 ? w + (Math.max(r, w) - w) * Math.sin(a) : Math.max(r, w) * Math.sin(a);
          pos[k * 3] = s * x; pos[k * 3 + 1] = y + bob; pos[k * 3 + 2] = e < 1 ? z * Math.cos(a) : r * Math.cos(a); cc.copy(c0).lerp(c1, 0.1 + 0.4 * u); col[k * 3] = cc.r; col[k * 3 + 1] = cc.g; col[k * 3 + 2] = cc.b; } }
      cg.attributes.position.needsUpdate = cg.attributes.color.needsUpdate = true; cg.computeVertexNormals(); { const n = cg.attributes.normal; for (let j = 0; j <= NR; j++) if (!wd(YS[j]) && YS[j] < YT) { const A = j * (NA + 1), B = A + NA, x = n.getX(A) + n.getX(B), y = n.getY(A) + n.getY(B), z = n.getZ(A) + n.getZ(B), l = Math.hypot(x, y, z) || 1; n.setXYZ(A, x / l, y / l, z / l); n.setXYZ(B, x / l, y / l, z / l); } }   // (no seam down its front, under the cut)
      // the knives: once round is two loops (they are alike, so half way round looks the same); thrown, one after the other, long point first
      K.forEach((k, i) => { const a = ph / 2 - 0.4 + i * Math.PI, u = ac; k.position.set(Math.cos(a) * 0.6, 0.74 + 0.11 * Math.cos(a) * -1 + 0.02 * Math.sin(ph * 2 + i), 0.02 + Math.sin(a) * 0.52); q0.setFromEuler(e0.set(0, -a * 1 - Math.PI / 2 + (i ? 1 : 1) * Math.PI / 2, 0.08 * Math.sin(ph + i * 2)));
        fl.set(i ? 0.16 : -0.1, i ? 0.62 : 0.56, i ? 0.82 : 1.4); q1.setFromEuler(e0.set(Math.PI / 2, 0, 0.35, 'YXZ')); k.position.lerp(fl, u); k.quaternion.copy(q0).slerp(q1, u); }); }
    update(0.5, 0); return { g, core: 0.55, ts: undefined, update }; }

  // ── The ACCELERATOR BUG, the METAL Technician: four long plates of "dark iron" one behind the other, a half round set in the top of each, "tail prongs"; "no face, as drawn"; "zips and stops" ──
  function acceleratorbug(o) { o = o || {}; const g = new T.Group(), b = new T.Group(); g.add(b); b.scale.setScalar(o.S || 1); const m = ironM(), trim = std({ vertexColors: true, flatShading: true });
    // (round 2 had read the owner's "the sides are kind of triangular" as the left and right ends of each)
    const SEG = [[1.0, 0.4, 0.46], [0.91, 0.385, 0.33], [0.8, 0.355, 0.31], [0.66, 0.31, 0.27]], GR = []; let z = 0.6; const cIron = lin(IRON), cHi = lin(IRON_HI), cLo = lin(IRON_LO), cW = lin(WORN), kc = new T.Color();
    const smooth = (rows, shade, mat) => { const n = rows[0].length, ps = [], cs = [], ix = []; rows.forEach((R, r) => R.forEach((v, i) => { const k = shade(v, r, i); kc.copy(cIron); if (k < 1) kc.lerp(cLo, 1 - k); else kc.lerp(k > 1.5 ? cW : cHi, k > 1.5 ? k - 1 : (k - 1) * 2); ps.push(v.x, v.y, v.z); cs.push(kc.r, kc.g, kc.b); })); for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n - 1; i++) { const a = r * n + i; ix.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); q.setAttribute('color', new T.Float32BufferAttribute(cs, 3)); q.setIndex(ix); q.computeVertexNormals(); { const nm = q.attributes.normal; for (let r = 0; r < rows.length; r++) { const a = r * n, e = a + n - 1; if (rows[r][0].distanceTo(rows[r][n - 1]) > 1e-5) continue; const x = nm.getX(a) + nm.getX(e), y = nm.getY(a) + nm.getY(e), w = nm.getZ(a) + nm.getZ(e), l = Math.hypot(x, y, w) || 1; nm.setXYZ(a, x / l, y / l, w / l); nm.setXYZ(e, x / l, y / l, w / l); } } return new T.Mesh(q, mat); };
    const segM = std({ vertexColors: true });
    // ROUND 3 (the owner: "The front kinda has a vacuum head, and each segment kinda looks like a vacuum, how it kind of like attaches to the ground"): each a vacuum cleaner's head: long from side to
    // side, flat on the floor, tall at its back and rounding down to a low lip in front, so its SIDE is the rounded triangle; the next one's lip tucked in under its back. [width, height, length front to back]
    const profile = (h, L) => { let P = [[0, 0], [0, h], [L * 0.34, h], [L * 0.8, h * 0.6], [L, h * 0.2], [L, 0]]; for (let c = 0; c < 4; c++) { const Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], f0 = c ? 0.25 : 0.2, fl = p[1] === 0 && q[1] === 0; Q.push(fl && !c ? [mix(p[0], q[0], 0.04), 0] : [mix(p[0], q[0], f0), mix(p[1], q[1], f0)], fl && !c ? [mix(q[0], p[0], 0.04), 0] : [mix(q[0], p[0], f0), mix(q[1], p[1], f0)]); }); P = Q; } P.push(P[0]); return P; };
    const topOf = (P, zz) => { let y = 0; for (let i = 0; i < P.length - 1; i++) { const [a, c] = [P[i], P[i + 1]]; if ((a[0] - zz) * (c[0] - zz) <= 0 && a[0] !== c[0]) y = Math.max(y, mix(a[1], c[1], (zz - a[0]) / (c[0] - a[0]))); } return y; };
    const LIP = 0.045; SEG.forEach(([w, h, L], i) => { const P = profile(h - LIP, L), G = new T.Group(), rows = [], ring = (x, k) => rows.push(P.map(p => V3(x, LIP + p[1] * k, mix(L * 0.36, p[0], k)))), e = 0.13 - 0.015 * i; z -= L; const zr = z;
      for (const sd of [-1, 1]) { const at = []; for (let k = 0; k <= 7; k++) { const a = k / 7 * Math.PI / 2; at.push([sd * (w / 2 - e * (1 - Math.sin(a))), 0.6 + 0.4 * Math.cos(a)]); } if (sd < 0) { ring(at[7][0], 0); at.reverse().forEach(q => ring(q[0], q[1])); } else { at.forEach(q => ring(q[0], q[1])); ring(at[7][0], 0); } }
      G.add(smooth(rows, v => { const u = v.y / h; return mix(0.7, 1.1, sm(0, 0.9, u)) + 0.4 * sm(0.55, 0.8, u) * (1 - sm(0.86, 0.99, u)); }, segM));
      // the lip it rides the floor on, a little wider than its body all round, its edge worn
      { const lw = w / 2 + 0.012, r = 0.1, z0 = -0.004, z1 = L + 0.016, sh = new T.Shape(); sh.moveTo(-lw + r * 0.5, -z0); sh.lineTo(lw - r * 0.5, -z0); sh.quadraticCurveTo(lw, -z0, lw, -z0 - r * 0.5); sh.lineTo(lw, -z1 + r); sh.quadraticCurveTo(lw, -z1, lw - r, -z1); sh.lineTo(-lw + r, -z1); sh.quadraticCurveTo(-lw, -z1, -lw, -z1 + r); sh.lineTo(-lw, -z0 - r * 0.5); sh.quadraticCurveTo(-lw, -z0, -lw + r * 0.5, -z0);
        const eg = new T.ExtrudeGeometry(sh, { depth: LIP - 0.014, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.007, bevelOffset: -0.007, bevelSegments: 1, curveSegments: 6 }); eg.rotateX(-Math.PI / 2); eg.translate(0, 0.007, 0); G.add(new T.Mesh(skin(trisOf(eg, v => 1.12)), m)); }
      G.position.set(0, 0.008, zr); G.userData.z = zr; b.add(G); GR.push(G);
      // the half round on its top, its straight side along its back edge, laid over the slope: a dark bed, a paler plate in it
      if (i < 3) { const rx = w * 0.24, rz = L * (i ? 0.42 : 0.5), zb = L * 0.07, half = (f, up, k) => { const R = []; for (let q = 0; q <= 8; q++) R.push(Array.from({ length: 25 }, (_, n) => { const a = n / 24 * Math.PI, u = Math.min(1, q / 7) * f, zz = zb + 0.008 + Math.sin(a) * rz * u; return V3(Math.cos(a) * rx * u, LIP + topOf(P, zz) + (q === 8 ? -0.014 : up), zz); })); return smooth(R, () => k, segM); }; G.add(half(1, 0.005, 0.25)); G.add(half(0.86, 0.015, 1.55)); }
      z += 0.115 - 0.01 * i; });
    // the prongs: two long tapering spikes off the last plate, bent up and out; and the sparks between their tips
    const last = GR[3], pr = [-1, 1].map(s => { const G = new T.Group(), N = 10, M = 9, R = u => 0.092 * (1 - u) + 0.002, C = u => V3(s * 0.02 * Math.sin(u * 2.4), 0.05 * u * u, -0.5 * u), rg = Array.from({ length: N + 1 }, (_, i) => { const c = C(i / N); return Array.from({ length: M }, (_, j) => { const a = j / M * TA; return V3(c.x + Math.cos(a) * R(i / N), c.y + Math.sin(a) * R(i / N), c.z); }); }), t = [];
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const A = rg[i][j], B = rg[i][(j + 1) % M], C2 = rg[i + 1][(j + 1) % M], E = rg[i + 1][j], k = 0.9 + 0.95 * sm(0.45, 1, i / N); t.push([A, C2, B, k], [A, E, C2, k]); }
      const col = new T.TorusGeometry(0.092, 0.02, 7, 16); G.add(new T.Mesh(skin(t.concat(trisOf(col, () => 1.2))), m)); G.position.set(s * 0.165, 0.19, 0.03); last.add(G); return { G, s, tip: C(1) }; });
    const sparkM = new T.MeshBasicMaterial({ color: lin('#2f8dff'), toneMapped: false, side: T.DoubleSide }), sg = new T.BufferGeometry(), SN = 5, spos = new Float32Array(SN * 4 * 18); sg.setAttribute('position', new T.BufferAttribute(spos, 3)); const spark = new T.Mesh(sg, sparkM); spark.userData.noInk = true; spark.frustumCulled = false; b.add(spark);
    const p0 = V3(), p1 = V3(), a0 = V3(), a1 = V3(), v = V3(), inv = new T.Matrix4();
    function update(t, act) { const ac = act || 0, ph = 1.6 * t, x = ((ph / TA) % 1 + 1) % 1, tap = (c, w) => Math.exp(-Math.pow((x - c) / w, 2)), tp = Math.max(tap(0.52, 0.035), tap(0.64, 0.03), 0.8 * tap(0.72, 0.03)) * (1 - ac), jab = ac;
      b.rotation.y = Math.PI * 0.94 * ac; b.position.set(0, 0, 0.35 * ac * (o.S || 1)); GR.forEach((G, i) => { G.position.y = 0.008 + 0.006 * Math.sin(ph - i * 0.9) * (1 - ac) + 0.035 * ac * i; G.position.z = G.userData.z - 0.03 * ac * i; G.rotation.x = 0.05 * ac * i; });
      for (const q of pr) { q.G.rotation.set(0.34 + 0.05 * Math.sin(ph * 2 + q.s) * (1 - ac) - 0.44 * ac, q.s * -(0.2 - 0.52 * tp - 0.13 * jab), 0, 'YXZ'); q.G.scale.set(1, 1, 1 + 0.3 * jab); }
      b.updateMatrixWorld(true); inv.copy(b.matrixWorld).invert(); const on = Math.max(tp > 0.55 ? 1 : 0, ac > 0.4 ? 1 : 0); spark.visible = on > 0; if (!on) return;
      p0.copy(pr[0].tip).applyMatrix4(pr[0].G.matrixWorld).applyMatrix4(inv); p1.copy(pr[1].tip).applyMatrix4(pr[1].G.matrixWorld).applyMatrix4(inv); seed = 11 + Math.floor(x * 97); let k = 0; const mid = p0.clone().lerp(p1, 0.5);
      for (let i = 0; i < SN; i++) { const across = i < 2; a0.copy(across ? p0 : mid); const A = rnd() * TA, len = 0.12 + 0.14 * rnd(), end = across ? p1.clone() : mid.clone().add(V3(Math.cos(A) * len, 0.1 + Math.sin(A) * len * 0.8, (rnd() - 0.6) * len)), st = a0.clone();
        for (let j = 1; j <= 4; j++) { a1.copy(st).lerp(end, j / 4); if (j < 4) a1.add(v.set((rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.08, (rnd() - 0.5) * 0.06)); const w = 0.015 * (1 - (across ? 0.3 : 0.75) * j / 4); for (const [P, y] of [[a0, -w], [a1, -w], [a1, w], [a0, -w], [a1, w], [a0, w]]) { spos[k++] = P.x; spos[k++] = P.y + y; spos[k++] = P.z; } a0.copy(a1); } }
      sg.attributes.position.needsUpdate = true; }
    update(0.5, 0); return { g, core: 0.3, ts: undefined, update }; }
  return { deadweight, silverhood, acceleratorbug };
})();
