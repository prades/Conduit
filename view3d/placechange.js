// THE ARENA CHANGES BETWEEN MATCHES (js/tournament.js tourneyView; docs/FACILITY-CIRCUIT.md §0, THE BEGINNER TOURNAMENT). The owner, 2027-01-02: "the lamps in the arena are night quality projectors"; "CHANGE: between matches (Recommended)": you
// stand there, the lamps flare, the old place breaks into light and the new one draws itself in around you. Drawn so: every lamp on the rim throws its beam at the court, the floor turns into hexagons of light from the middle out (over the
// steps, as they lie), at the brightest the one place goes and the next is there under them, and the hexagons lift off and shrink away from the middle out. Walking off or back: the hexagons only, quickly.
// Each length, size and colour: the agent's, PROVISIONAL.
//   (T, { lamps: [[x, y]...], at: [x, y] (the court's middle, tiles), lift(x, y): the floor's height there in units }) -> { g, flash (a sheet over the whole picture), step(c: { t, swap, end, full, from, to }), off() }
const PLACECHANGE = { rings: 13, size: 0.585, lampUp: 3.35, spot: 1.5, gold: '#ffcf7a', white: '#fff8e6' };
function view3dPlaceChange(T, o) {
  const C = PLACECHANGE, g = new T.Group(), lin = h => new T.Color(h).convertSRGBToLinear(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = v => { const k = cl(v, 0, 1); return k * k * (3 - 2 * k); }, hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const cells = []; for (let q = -C.rings; q <= C.rings; q++) for (let s = -C.rings; s <= C.rings; s++) { if (Math.abs(q + s) > C.rings) continue; const x = q + s / 2, z = s * Math.sqrt(3) / 2; cells.push({ x, z, d: Math.hypot(x, z) / C.rings, j: hash(q, s), y: o.lift(o.at[0] + x, o.at[1] + z), e: 0 }); }
  const y0 = o.lift(o.at[0], o.at[1]); for (const c of cells) c.y -= y0;
  const own = m => { m.userData.noInk = true; m.layers.set(2); m.castShadow = m.receiveShadow = false; m.frustumCulled = false; g.add(m); return m; };
  const H = new T.CylinderGeometry(C.size, C.size, 0.05, 6, 1); H.translate(0, 0.025, 0); const tiles = own(new T.InstancedMesh(H, new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), cells.length));
  const gold = lin(C.gold), white = lin(C.white), col = new T.Color(), m4 = new T.Matrix4(); for (let i = 0; i < cells.length; i++) tiles.setColorAt(i, white);
  // the beams: from each lamp's bank down to the court, bright at the lamp and gone at the floor
  const P = [], K = [], N = 14; for (const [lx, lz] of o.lamps) { const a = [lx - o.at[0], o.lift(lx, lz) - y0 + C.lampUp, lz - o.at[1]], L = Math.hypot(a[0], a[2]) || 1, u = [-a[2] / L, a[0] / L], pt = (k, far) => { const b = k / N * 2 * Math.PI, r = far ? C.spot : 0.24, cx = far ? a[0] * 0.12 : a[0], cz = far ? a[2] * 0.12 : a[2]; return far ? [cx + Math.cos(b) * r, 0.04, cz + Math.sin(b) * r] : [cx + u[0] * Math.cos(b) * r, a[1] + Math.sin(b) * r, cz + u[1] * Math.cos(b) * r]; };
    for (let k = 0; k < N; k++) { const q = [pt(k, 0), pt(k + 1, 0), pt(k + 1, 1), pt(k, 1)], w = [0.9, 0.9, 0.03, 0.03]; for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...q[i]); K.push(gold.r * w[i], gold.g * w[i], gold.b * w[i]); } } }
  const BG = new T.BufferGeometry(); BG.setAttribute('position', new T.Float32BufferAttribute(P, 3)); BG.setAttribute('color', new T.Float32BufferAttribute(K, 3));
  const beamM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }), beams = own(new T.Mesh(BG, beamM)); beams.renderOrder = 6;
  // the flare: a sheet of light over the picture (its corners given on the screen, so no camera moves it)
  const FG = new T.BufferGeometry(); FG.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const fU = { k: { value: 0 }, c: { value: white.clone() } };
  const flash = new T.Mesh(FG, new T.ShaderMaterial({ uniforms: fU, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform float k; uniform vec3 c; void main() { gl_FragColor = vec4(c, k); }' })); flash.userData.noInk = true; flash.layers.set(2); flash.frustumCulled = false; flash.renderOrder = 999;
  const off = () => { g.visible = flash.visible = false; };
  off();
  return { g, flash, off, cells, tiles, beams,
    step(c) { const t = c.t, S = c.swap, E = c.end, up = c.full ? 16 : 7, over = E - S; g.visible = true; flash.visible = true; let n = 0;
      // in: from the middle out, each one's pop a beat after the one before; all down by the swap. out: the same way, lifting off as it goes
      for (let i = 0; i < cells.length; i++) { const q = cells[i], a = cl((t - (c.full ? 14 : 0) - (q.d * 0.82 + q.j * 0.18) * (S - up - (c.full ? 14 : 0))) / up, 0, 1), b = t < S ? 0 : cl((t - S - (q.d * 0.8 + q.j * 0.2) * over * 0.62) / (over * 0.36), 0, 1), s = t < S ? sm(a) * (1 + 0.16 * Math.sin(a * Math.PI)) : 1 - b * b; q.e = s;
        if (s > 0.01) n++; const y = (t < S ? q.y + 0.03 + 0.16 * Math.sin(a * Math.PI) : 0.04 + b * b * (1.1 + 1.3 * q.j)); m4.makeScale(s > 0.01 ? s : 0, s > 0.01 ? 1 : 0, s > 0.01 ? s : 0).setPosition(q.x, y, q.z); tiles.setMatrixAt(i, m4);
        const w = t < S ? a : 1 - b * 0.75; col.copy(gold).lerp(white, sm(w) * (0.72 + 0.28 * q.j)); tiles.setColorAt(i, col); }
      tiles.instanceMatrix.needsUpdate = true; tiles.instanceColor.needsUpdate = true; tiles.visible = n > 0;
      beams.visible = !!c.full && t < S && P.length > 0; beamM.opacity = c.full ? 0.34 * sm(t / 16) * (0.86 + 0.14 * Math.sin(t * 0.9)) : 0;
      fU.k.value = c.full ? (t < S ? 0.9 * Math.pow(cl((t - S + 16) / 16, 0, 1), 1.6) : 0.9 * Math.pow(1 - cl((t - S) / 26, 0, 1), 1.5)) : 0.55 * Math.pow(1 - cl(Math.abs(t - S) / 9, 0, 1), 1.4); flash.visible = fU.k.value > 0.004; } };
}
