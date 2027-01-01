// A BLOW LANDS, SEEN (view3d/impacts.js; docs/BATTLE-LOOK.md; the owner, 2027-01-01, of the attacks: "we might need to increase that style on the attacks so that readable in the battlefield"; of four
// offered, "Bigger attack effects: larger fire, lightning, slashes in the attack's element colour", with "Freeze when it hits", "Dim everything else" and "Glow from its cards").
// Each blow of a battle's turn (js/montage.js battleImpacts) bursts on the body it struck for LIFE frames: a hot star and a glow, and a shape by its kind of damage:
//   slashing    two long crossed cuts          piercing  one long lance through it, along the blow     projectile  a wide star, sparks going on past it
//   crushing    chunks thrown out, two rings    earthquake  chunks thrown up, three rings on the floor
//   elemental   its element's: electric forks of lightning · ice, metal spikes standing out · fire, the rest tongues flying up
// all in the attacker's element colour, as large as the share of the health it took (k, 0 to 1). The looks, the sizes and the times are the agent's, PROVISIONAL.
// DRAWN AS INK, NOT AS LIGHT: solid colour with a white-hot middle and a dark edge, a comic's: light laid on the lab's pale floor is only white. In scope: T, lin. Off the ink line's pass (layer 2), in a pool of MOST bursts made once, so nothing is built as a blow lands.
function battleImpactsMake(scene, liftAt) {
  const MOST = 6, LIFE = 30, TAU = Math.PI * 2;
  const tex = (w, h, f) => { const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(255 * Math.max(0, Math.min(1, f((x + 0.5) / w * 2 - 1, (y + 0.5) / h * 2 - 1)))); }
    const t = new T.DataTexture(d, w, h, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
  const TX = {
    glow: tex(48, 48, (x, y) => { const r = Math.hypot(x, y); return r < 1 ? Math.pow(1 - r, 1.8) : 0; }),
    star: tex(96, 96, (x, y) => { const r = Math.hypot(x, y), a = Math.atan2(y, x), p = Math.pow(Math.abs(Math.cos(a * 4)), 5) * 0.62 + Math.pow(Math.abs(Math.cos(a * 2 + 0.4)), 14) * 0.36 + 0.2; return r < p ? Math.min(1, (p - r) * 5) : 0; }),
    cut: tex(128, 32, (x, y) => { const w = Math.pow(1 - x * x, 0.8) * 0.85, d = Math.abs(y + 0.35 * x * x - 0.17); return x * x < 1 && d < w ? Math.min(1, (w - d) * 2.6) : 0; }),
    ring: tex(96, 96, (x, y) => { const r = Math.hypot(x, y); return r > 0.66 && r < 1 ? Math.pow(Math.sin((r - 0.66) / 0.34 * Math.PI), 0.8) : 0; })
  };
  const mat = (map, op, light) => { const m = new T.MeshBasicMaterial({ map: map || null, transparent: true, opacity: op, depthWrite: false, depthTest: false, side: T.DoubleSide, blending: light ? T.AdditiveBlending : T.NormalBlending }); m.userData.noInk = true; return m; };
  const G = { q: new T.PlaneGeometry(1, 1), shard: new T.ConeGeometry(0.5, 1, 4, 1) }; G.shard.translate(0, 0.5, 0);
  const add = (g, geo, m) => { const o = new T.Mesh(geo, m); o.layers.set(2); o.renderOrder = 30; o.frustumCulled = false; o.userData.noInk = true; g.add(o); return o; };
  const pool = []; let made = 0;
  function make() { const g = new T.Group(); g.visible = false; scene.add(g); made++;
    const o = { g, key: null, glow: add(g, G.q, mat(TX.glow, 1)), dark: add(g, G.q, mat(TX.star, 1)), star: add(g, G.q, mat(TX.star, 1)), rings: [], shards: [], cuts: [], bolts: [], core: null };
    for (let i = 0; i < 6; i++) o.cuts.push(add(g, G.q, mat(TX.cut, 1)));
    for (let i = 0; i < 3; i++) { const r = add(g, G.q, mat(TX.ring, 1)); r.rotation.x = -Math.PI / 2; r.material.depthTest = true; o.rings.push(r); }
    for (let i = 0; i < 10; i++) o.shards.push(add(g, G.shard, mat(null, 0.9)));
    for (let i = 0; i < 24; i++) o.bolts.push(add(g, G.q, mat(TX.cut, 1)));
    o.core = add(g, G.q, mat(TX.star, 1)); g.children.forEach((c, i) => { c.renderOrder = 30 + i * 0.01; });
    return o; }
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const C = new T.Color(), HOT = new T.Color(), DK = new T.Color(), Z = new T.Vector3(0, 0, 1), UP = new T.Vector3(0, 1, 0), D = new T.Vector3(), Q = new T.Quaternion(), R = new T.Vector3(), U = new T.Vector3();
  const KIND = { slashing: 'cut', piercing: 'lance', projectile: 'shot', crushing: 'crush', earthquake: 'quake' }, EL = { electric: 'bolt', ice: 'spike', metal: 'spike', rock: 'crush', ground: 'quake' };
  // ONE FRAME: `list` the blows still to be seen ({ x, y, el, type, col, k, at, dx, dy, id }), f0 the game's frame, topOf(x, y) how tall the one struck stands
  function step(list, f0, cam) {
    for (const o of pool) o.seen = false; let n = 0;
    if (list) for (const m of list.slice(-MOST)) { const e = (f0 - m.at) / LIFE; if (!(e >= 0 && e < 1)) continue;
      let o = pool.find(q => q.key === m.id) || pool.find(q => !q.key && !q.seen); if (!o) { if (pool.length >= MOST) continue; pool.push(o = make()); } o.key = m.id; o.seen = true; n++; draw(o, m, e, cam); }
    for (const o of pool) { if (!o.seen) o.key = null; o.g.visible = o.seen; }
    return n; }
  function draw(o, m, e, cam) {
    const s = (0.95 + 1.25 * Math.min(1, m.k || 0)) * (m.small ? 0.7 : 1), H = Math.max(0.35, (m.h || 0.7) * 0.5), y = liftAt(m.x, m.y) + H, out = 1 - Math.pow(1 - e, 3), fade = e < 0.35 ? 1 : 1 - (e - 0.35) / 0.65, sd = m.id || 1;
    C.copy(lin(m.col || '#ffffff')); HOT.setRGB(1, 1, 1).lerp(C, 0.08); DK.copy(C).multiplyScalar(0.12); o.g.position.set(m.x, y, m.y); R.set(1, 0, 0).applyQuaternion(cam.quaternion); U.set(0, 1, 0).applyQuaternion(cam.quaternion);
    const kind = m.type === 'elemental' || !KIND[m.type] ? EL[m.el] || 'flame' : KIND[m.type];
    const face = (q, w, h, roll, op, col) => { q.visible = op > 0.004; q.quaternion.copy(cam.quaternion); q.rotateZ(roll); q.scale.set(w, h, 1); q.material.opacity = Math.min(1, op); q.material.color.copy(col); };
    face(o.glow, s * (1.9 + out), s * (1.9 + out), 0, 0.8 * fade * fade, C);
    { const z = s * (1.25 + 1.35 * out), ro = hash(sd, 1) * TAU + e * 0.5, op = e < 0.3 ? 1 : Math.max(0, 1 - (e - 0.3) / 0.35); face(o.dark, z * 1.16, z * 1.16, ro, op * 0.85, DK); face(o.star, z, z, ro, op, C); }
    face(o.core, s * (1.15 - 0.9 * e), s * (1.15 - 0.9 * e), hash(sd, 1) * TAU + e * 0.5, e < 0.5 ? 1 : 0, HOT);
    // the blow's way, on the screen: where the cuts and the lance lie
    D.set(m.dx || 0, 0, m.dy || 0); const way = D.lengthSq() > 1e-6 ? Math.atan2(D.dot(U), D.dot(R)) : 0;
    const sweep = Math.min(1, e / 0.16), thin = e < 0.2 ? 1 : Math.max(0, 1 - (e - 0.2) / 0.45);
    for (let j = 0; j < 6; j++) { const q = o.cuts[j], i = j >> 1, hot = j & 1, on = kind === 'cut' ? i < 2 : kind === 'lance' ? i < 1 : false; if (!on) { q.visible = false; continue; }   // (each: its colour, and white inside it)
      const wait = kind === 'cut' && i ? 0.08 : 0, g = Math.max(0, Math.min(1, (e - wait) / 0.16)), w = hot ? 0.42 : 1;
      if (kind === 'lance') face(q, s * (hot ? 3.5 : 4.1) * sweep, s * 0.62 * w * (0.3 + 0.7 * thin), way, Math.min(1, thin * 1.6), hot ? HOT : C);
      else face(q, s * (hot ? 2.9 : 3.4) * g, s * 0.85 * w * (0.25 + 0.75 * thin), (i ? -0.72 : 0.72) + (hash(sd, 3) - 0.5) * 0.5, g > 0 ? Math.min(1, thin * 1.6) : 0, hot ? HOT : C); }
    const rings = kind === 'quake' ? 3 : kind === 'crush' ? 2 : 1;
    for (let i = 0; i < 3; i++) { const q = o.rings[i], g = Math.max(0, Math.min(1, (e - i * 0.13) / (1 - i * 0.13))); q.visible = i < rings && g > 0; if (!q.visible) continue; const r = s * (0.5 + (kind === 'quake' ? 3.6 : 2.6) * (1 - Math.pow(1 - g, 2.4))); q.position.y = -H + 0.05 + i * 0.01; q.scale.set(r, r, 1); q.material.opacity = Math.min(1, (1 - g) * 1.5); q.material.color.copy(C); }
    const shards = kind === 'bolt' ? 0 : kind === 'cut' ? 5 : kind === 'lance' ? 4 : 10;
    for (let i = 0; i < o.shards.length; i++) { const q = o.shards[i]; q.visible = i < shards && fade > 0.01; if (!q.visible) continue; const a = i / shards * TAU + hash(sd, i) * 0.9, h1 = hash(sd + 7, i);
      if (kind === 'flame') { D.set(Math.cos(a) * 0.55, 0.9 + h1 * 0.7, Math.sin(a) * 0.55); } else if (kind === 'quake') D.set(Math.cos(a) * 0.5, 1.2, Math.sin(a) * 0.5); else if (kind === 'shot') D.set((m.dx || 0) * 1.5 + Math.cos(a) * 0.7, 0.35 * h1, (m.dy || 0) * 1.5 + Math.sin(a) * 0.7); else D.set(Math.cos(a), 0.25 + 0.5 * h1, Math.sin(a));
      D.normalize(); Q.setFromUnitVectors(UP, D); q.quaternion.copy(Q); const far = kind === 'spike' ? 0.1 : s * (0.25 + (0.8 + 0.7 * h1) * out), len = kind === 'spike' ? s * (0.95 + 0.6 * h1) * Math.min(1, e / 0.12) * (0.4 + 0.6 * fade) : s * (0.5 + 0.35 * h1) * fade, w = s * (kind === 'crush' || kind === 'quake' ? 0.2 : kind === 'spike' ? 0.19 : 0.12) * (0.5 + 0.5 * fade);
      q.position.copy(D).multiplyScalar(far); if (kind === 'quake') q.position.y -= H * 0.8; q.scale.set(w, len, w); q.material.opacity = 0.95 * fade; q.material.color.copy(i % 3 ? C : HOT); }
    // lightning: three forks of four pieces, struck anew every few frames
    const jag = Math.floor(e * LIFE / 4);
    for (let j = 0; j < o.bolts.length; j++) { const q = o.bolts[j], i = j % 12, hot = j >= 12; q.visible = kind === 'bolt' && e < 0.72; if (!q.visible) continue; const b = Math.floor(i / 4), k = i % 4, L = s * 2.1, ba = (b - 1) * 1.15 + (hash(sd + b, jag) - 0.5) * 0.7 + Math.PI / 2;
      const pt = j => { const u = j / 4, off = j === 0 ? 0 : (hash(sd + b * 9 + j, jag + 3) - 0.5) * 0.6 * s; return [Math.cos(ba) * L * u - Math.sin(ba) * off, Math.sin(ba) * L * u + Math.cos(ba) * off]; }, p = pt(k), p2 = pt(k + 1), dx = p2[0] - p[0], dy = p2[1] - p[1];
      q.position.set(0, 0, 0).addScaledVector(R, (p[0] + p2[0]) / 2).addScaledVector(U, (p[1] + p2[1]) / 2); face(q, Math.hypot(dx, dy) * 1.35, s * (hot ? 0.15 : 0.42), Math.atan2(dy, dx), e < 0.5 ? 1 : 1 - (e - 0.5) / 0.22, hot ? HOT : C); }
  }
  return { step, get made() { return made; }, life: LIFE };
}
