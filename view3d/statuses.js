// STATUS LOOKS IN 3D (view3d/statuses.js; docs/EFFECTS.md §3b). The owner, 2026-12-06: "should create different animations for the different status effects on the creatures to make combos
// more readable"; of the drafts (design/battle/status-looks-draft.html) the owner picked "Looks on the body" (with the combo flash and its word, which are another part) and "Followers too".
// So every body the 3D view draws (a creature, one of your followers, the cube), in a battle or out of one, shows each status it carries (js/combat.js statusLookMask) as the drafts drew it:
//   BURNING    flames along its back, embers rising, an orange glow on the floor; its body lit orange, flickering
//   POISONED   green bubbles rising off it and bursting, a green haze on the floor; its body tinted green
//   SOAKED     drips falling off it and rippling where they land, a puddle under it; its body tinted blue, a sheen coming and going
//   STUNNED    four stars circling over its head on a faint yellow ring
//   SLOWED     frost spikes round its feet and a ring of frost turning slowly on the floor; its body tinted icy blue
//   ASLEEP     Z's rising from its head and drifting off; its body darkened
//   GLITCHED   yellow bars and specks jumping round it in steps; its body flashing magenta and cyan
//   SHREDDED   a red shield over its head split in two, shards falling off it; its body pulsing red
//   BLEEDING   two red cuts of light on its body, red drops falling (METAL's, 2026-12-27)
//   BLINDED    grey puffs circling its head and white swirls round it; its body greyed
// FROZEN and DISORIENTED have none (the agent's, provisional). The shapes, sizes, speeds and colours are the drafts' brought into 3D, the agent's, provisional. Drawing only: nothing here
// changes a status, and the 2D game is as it was.
// HOW: every effect of every body is an instance of one of a few shared meshes (an InstancedMesh each: flames, embers, rings, ...), written again each frame, so a room of burning ants
// costs a few draws, not hundreds (the iPad, old ones included). The tint is the body's own materials' emissive light (or their colour, darkened or greyed), put back as it was when the
// status ends or the body goes back to the view's pool (release). An ant's body shares its materials with every ant of its kind (view3d/core.js antKit), so the first time one is tinted its
// body is given materials of its own (bent again for the low camera: wrap).
// In scope: T, lin. liftAt(x, z): the floor's height there; wrap(holder): the low camera's bend for new materials (or none).
function statusLooksMake(scene, liftAt, wrap) {
  const TAU2 = Math.PI * 2, HP = Math.PI / 2;
  const hash = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  // ── the shared meshes ──
  const coneG = new T.ConeGeometry(1, 1, 6, 1, true); coneG.translate(0, 0.5, 0);   // (a flame: its foot at the point it stands on)
  const spikeG = new T.ConeGeometry(1, 1, 4, 1); spikeG.translate(0, 0.5, 0);
  const star = () => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = HP + i * Math.PI / 5, r = i % 2 ? 0.22 : 0.5; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return new T.ShapeGeometry(s); };
  const zed = () => { const s = new T.Shape(), P = [[-0.5, 0.5], [0.5, 0.5], [0.5, 0.3], [-0.18, -0.3], [0.5, -0.3], [0.5, -0.5], [-0.5, -0.5], [-0.5, -0.3], [0.18, 0.3], [-0.5, 0.3]]; s.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) s.lineTo(P[i][0], P[i][1]); return new T.ShapeGeometry(s); };
  const kiteHalf = () => { const s = new T.Shape(); s.moveTo(0, 1); s.lineTo(0.9, 0.7); s.lineTo(0.8, -0.3); s.lineTo(0, -1.05); s.lineTo(0.1, 0.2); s.lineTo(-0.06, -0.2); s.lineTo(0, 1); return new T.ShapeGeometry(s); };   // (half a shield, split down a jagged line: the drafts')
  const pool = (geo, cap, o) => { const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: !!o.op, opacity: o.op || 1, depthWrite: !o.op, side: T.DoubleSide, toneMapped: false, blending: o.add ? T.AdditiveBlending : T.NormalBlending });
    m.userData.noInk = true; const im = new T.InstancedMesh(geo, m, cap); im.setColorAt(0, new T.Color(1, 1, 1)); im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
    im.layers.set(2); im.renderOrder = o.add ? 18 : 15; im.userData.noInk = true; im.userData.fx3d = true; im.visible = false; scene.add(im); return { m: im, cap, n: 0 }; };   // (light, off the ink line's pass, as the battle's marks are)
  const P = {
    flame: pool(coneG, 600, { op: 0.92 }), ember: pool(new T.SphereGeometry(1, 6, 4), 400, { op: 0.95 }), ring: pool(new T.TorusGeometry(1, 0.045, 4, 28), 300, { add: true }),
    quad: pool(new T.PlaneGeometry(1, 1), 300, {}), box: pool(new T.BoxGeometry(1, 1, 1), 300, {}), ringN: pool(new T.TorusGeometry(1, 0.05, 4, 32), 120, { op: 0.8 }), arc: pool(new T.TorusGeometry(1, 0.05, 4, 16, 2.2), 80, { add: true }),
    bubble: pool(new T.SphereGeometry(1, 10, 8), 300, { op: 0.55 }), puddle: pool(new T.CircleGeometry(1, 24), 80, { op: 0.32 }),
    drop: pool(new T.SphereGeometry(1, 8, 6), 300, {}), spike: pool(spikeG, 400, {}), star: pool(star(), 160, {}), zed: pool(zed(), 120, {}), shard: pool(new T.TetrahedronGeometry(1), 200, {}), kite: pool(kiteHalf(), 80, {}) };
  const POOLS = Object.values(P);   // (light, added to what is behind it, washes out to white on a pale floor: so only the faint things are light, the rest solid)
  const K = {}; for (const [k, h] of Object.entries({ orange: '#ff5a14', yellow: '#ffc83c', ember: '#ffb43c', glowO: '#ff6e14', green: '#7cff3c', greenB: '#8cff4a', greenL: '#c8ff6a', puddle: '#2f78d6', drop: '#7cc4ff', ripple: '#8cc8ff',
    starY: '#ffe14d', ringY: '#ffe14d', frost: '#9fe8ff', frostW: '#e8fbff', zed: '#bcd0ff', glY: '#ffee55', glC: '#2bf0ff', shred: '#ff5a3c', shardL: '#ff7a4a', shardD: '#8a5a2a', fog: '#c9ced6', swirl: '#f0f4fa', ice: '#4ab4f0' })) K[k] = lin(h);
  // ── one instance: where, turned how, how big, its colour and how much of it (light fades to nothing; a solid thing's `k` is 1) ──
  const M4 = new T.Matrix4(), V = new T.Vector3(), S = new T.Vector3(), Q = new T.Quaternion(), QZ = new T.Quaternion(), QI = new T.Quaternion(), E = new T.Euler(), C = new T.Color(), AX = new T.Vector3();
  const QFLAT = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -HP), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), RIGHT = new T.Vector3(), QCAM = new T.Quaternion();
  function put(p, x, y, z, q, sx, sy, sz, col, k) { if (p.n >= p.cap || !(k > 0.003)) return; V.set(x, y, z); S.set(sx, sy, sz); M4.compose(V, q, S); p.m.setMatrixAt(p.n, M4); C.copy(col).multiplyScalar(Math.min(1, k)); p.m.setColorAt(p.n, C); p.n++; }
  const flatY = a => Q.setFromAxisAngle(Y, a).multiply(QFLAT);   // (a flat thing on the floor, turned about the upright)
  // ── each status's look. F: the body this frame (its feet x, y, z; the floor's height fy; its height H; its half length hl and half width hw along its own facing, the middle cx, cz off
  // its feet; its turn c, sn; the effects' size s; its head hx, hy, hz; the time t in seconds; its seed sd). at(u, v): the point of its body u of its half length forward and v of its half width
  // to its side (from -1 to 1), on the floor under it (AT) ──
  const F = { x: 0, y: 0, z: 0, fy: 0, H: 0, hl: 0, hw: 0, cx: 0, cz: 0, c: 1, sn: 0, s: 0, ang: 0, hx: 0, hy: 0, hz: 0, t: 0, sd: 0 }, AT = new T.Vector3();
  const at = (u, v) => { const lx = F.cx + u * F.hl, lz = F.cz + v * F.hw; return AT.set(F.x + lx * F.c + lz * F.sn, F.fy, F.z - lx * F.sn + lz * F.c); };
  const floorUnder = (p, col, k, grow) => { flatY(F.ang); put(p, F.x + F.cx * F.c + F.cz * F.sn, F.fy + 0.018, F.z - F.cx * F.sn + F.cz * F.c, Q, F.hl * grow, F.hw * grow, 1, col, k); };   // (a patch on the floor the shape of its body)
  const LOOK = {
    burning() { const { y, H, s, t, sd } = F;
      floorUnder(P.puddle, K.glowO, 1, 1.15 + 0.05 * Math.sin(t * 5));
      for (let i = 0; i < 14; i++) { const u = -0.85 + 1.7 * (i + 0.5) / 14, v = (hash(i + 3, sd) - 0.5) * 0.7, p = at(u, v), fl = 0.72 + 0.28 * Math.sin(t * (8 + i % 5) + i * 1.7), h = (0.3 + 0.2 * hash(i + 9, sd)) * s * fl, w = 0.08 * s;
        E.set(0.15 * Math.sin(t * 2.3 + i), 0, 0.2 * Math.sin(t * 3 + i)); Q.setFromEuler(E); const py = y + H * (0.62 + 0.18 * Math.cos(u * 1.4));   // (along its back: highest in its middle)
        put(P.flame, p.x, py, p.z, Q, w, h, w, K.orange, 1); put(P.flame, p.x, py + 0.004, p.z, Q, w * 0.6, h * 0.62, w * 0.6, K.yellow, 1); }
      for (let i = 0; i < 12; i++) { const life = (t * (0.55 + 0.3 * hash(i + 20, sd)) + hash(i + 40, sd)) % 1, p = at(hash(i + 60, sd) * 1.6 - 0.8, hash(i + 70, sd) - 0.5), r = 0.045 * s * (1 - life);
        put(P.ember, p.x + Math.sin(t * 2 + i) * 0.08 * s * life, y + H * 0.75 + life * 0.8 * s, p.z, QI, r, r, r, K.ember, 1); } },   // (shrinking as it rises)
    poisoned() { const { y, H, s, t, sd } = F;
      floorUnder(P.puddle, K.green, 1, 1.2 + 0.06 * Math.sin(t * 2));
      for (let i = 0; i < 9; i++) { const life = (t / 1.7 + hash(i, sd)) % 1, p = at(hash(i + 5, sd) * 1.6 - 0.8, hash(i + 15, sd) - 0.5), px = p.x + Math.sin(t * 3 + i) * 0.02 * s, py = y + H * 0.8 + life * 0.6 * s, r = (0.05 + life * 0.06) * s;
        if (life < 0.85) put(P.bubble, px, py, p.z, QI, r, r, r, K.greenB, 1); else { const q = r * (1 + (life - 0.85) / 0.15 * 1.4); put(P.ring, px, py, p.z, QCAM, q, q, q, K.greenL, 1 - (life - 0.85) / 0.15); } } },   // (it bursts: a ring that spreads and fades)
    soaked() { const { y, fy, H, s, t, sd } = F;
      floorUnder(P.puddle, K.puddle, 1, 1.3);
      for (let i = 0; i < 10; i++) { const life = (t / 1.1 + hash(i, sd)) % 1, p = at(hash(i + 3, sd) * 1.6 - 0.8, hash(i + 13, sd) * 1.2 - 0.6), top = y + H * 0.4;
        if (life < 0.8) { const f = Math.min(1, life * 1.25); put(P.drop, p.x, top + (fy - top) * f * f, p.z, QI, 0.035 * s, 0.065 * s, 0.035 * s, K.drop, 1); }   // (falling off its belly)
        else { const e = (life - 0.8) / 0.2, r = (0.06 + e * 0.24) * s; put(P.ring, p.x, fy + 0.03, p.z, QFLAT, r, r, r, K.ripple, (1 - e) * 0.9); } } },
    stunned() { const { hx, hy, hz, s, t } = F, cy = hy + 0.16 * s, rr = 0.3 * s;
      put(P.ring, hx, cy, hz, QFLAT, rr, rr, rr, K.ringY, 0.45);
      for (let i = 0; i < 4; i++) { const a = t * 3.4 + i * HP; Q.copy(QCAM).multiply(QZ.setFromAxisAngle(Z, t * 3 + i)); const k = 0.2 * s; put(P.star, hx + Math.cos(a) * rr, cy + 0.04 * s * Math.sin(a * 2), hz + Math.sin(a) * rr, Q, k, k, k, K.starY, 1); } },
    slowed() { const { x, z, fy, s, t, sd, hl, hw } = F, p = 0.9 + 0.1 * Math.sin(t * 1.2);
      for (let i = 0; i < 12; i++) { const a = i * TAU2 / 12 + sd, q = at(Math.cos(a) * 0.95, Math.sin(a) * 1.05), h = (0.16 + 0.1 * (i % 2)) * s * p, ox = q.x - (x + F.cx * F.c + F.cz * F.sn), oz = q.z - (z - F.cx * F.sn + F.cz * F.c), d = Math.hypot(ox, oz) || 1;
        Q.setFromAxisAngle(AX.set(oz / d, 0, -ox / d), 0.4); put(P.spike, q.x, fy, q.z, Q, 0.045 * s, h, 0.045 * s, i % 2 ? K.frostW : K.frost, 1); }   // (frost spikes round its feet, leaning out)
      const rr = Math.max(hl, hw) * 1.35, len = TAU2 * rr / 14 * 0.55, cx = x + F.cx * F.c + F.cz * F.sn, cz = z - F.cx * F.sn + F.cz * F.c;
      for (let i = 0; i < 14; i++) { const a = t * 0.35 + i * TAU2 / 14; flatY(-(a + HP)); put(P.quad, cx + Math.cos(a) * rr, fy + 0.025, cz + Math.sin(a) * rr, Q, len, 0.04 * s, 1, K.frost, 1); } },   // (the ring of frost turning slowly: dashes along it)
    asleep() { const { hx, hy, hz, s, t } = F;
      for (let i = 0; i < 3; i++) { const life = (t / 2.4 + i / 3) % 1, side = (0.1 + life * 0.45) * s, k = (0.14 + life * 0.14) * s * (life < 0.15 ? life / 0.15 : life > 0.75 ? (1 - life) / 0.25 : 1);
        put(P.zed, hx + RIGHT.x * side, hy + 0.08 * s + life * 0.7 * s, hz + RIGHT.z * side, QCAM, k, k, k, K.zed, 1); } },
    glitched() { const { y, H, s, t, sd } = F, st = Math.floor(t * 9), on = hash(st, sd) > 0.2;
      for (let i = 0; i < 3; i++) { const p = at(hash(st * 3 + i, sd) * 1.2 - 0.6, 0), w = (0.45 + 0.4 * hash(st * 5 + i, sd)) * s;
        if (on) put(P.quad, p.x, y + H * (0.15 + ((t * 0.8 + i * 0.33) % 1) * 0.85), p.z, QCAM, w, 0.065 * s, 1, K.glY, 1); }
      for (let i = 0; i < 9; i++) { const b = (0.04 + 0.05 * hash(i + st, sd)) * s, p = at(hash(st * 7 + i, sd) * 2.2 - 1.1, hash(st * 13 + i, sd) * 2.2 - 1.1);
        if (on || i % 3 === 0) put(P.box, p.x, y + H * (0.1 + 1.0 * hash(st * 11 + i, sd)), p.z, QI, b, b, b, i % 2 ? K.glC : K.glY, 1); } },   // (on its off steps, only a few)
    shredded() { const { y, H, hx, hy, hz, s, t, sd } = F, cy = hy + 0.26 * s, gap = (0.04 + 0.03 * Math.sin(t * 2)) * s, k = 0.17 * s;
      for (const sideK of [-1, 1]) put(P.kite, hx + RIGHT.x * sideK * gap, cy, hz + RIGHT.z * sideK * gap, QCAM, sideK * k, k, k, K.shred, 1);   // (the shield split in two over its head; the left half mirrored)
      for (let i = 0; i < 8; i++) { const life = (t / 1.6 + hash(i, sd)) % 1, p = at(hash(i + 30, sd) * 1.6 - 0.8, (hash(i + 40, sd) - 0.5) * (1 + life)), b = 0.07 * s * (1 - life * 0.6); E.set(life * 6 + i, life * 4, 0); Q.setFromEuler(E);
        put(P.shard, p.x, y + H * 0.55 * (1 - life), p.z, Q, b, b, b, i % 2 ? K.shardD : K.shardL, 1); } },   // (shards of its armour falling off)
    blinded() { const { hx, hy, hz, s, t } = F, rr = 0.26 * s;
      for (let i = 0; i < 6; i++) { const a = t * 1.6 + i * 1.05, r = 0.13 * s; put(P.bubble, hx + Math.cos(a) * rr, hy + 0.04 * s * Math.sin(t * 2 + i), hz + Math.sin(a) * rr, QI, r, r * 0.8, r, K.fog, 1); }
      for (let i = 0; i < 3; i++) { const a = t * 2.6 + i * 2.1, q = rr * (1.25 - i * 0.18); flatY(a); put(P.arc, hx, hy + (i - 1) * 0.05 * s, hz, Q, q, q, q, K.swirl, 0.85); } } };   // (fog round its head, white swirls)
  // ── A COMBO LANDS (js/combat.js statusComboSay; the owner's "Combo flash + word"): its body flashes in the combo's colour for a moment (e: 0 to 1 through it), a ring spreads on the floor
  // under it, and the combo's own burst, as the drafts drew them: CONDUCTS lightning running over it; CHILLS frost bursting out of it; SEEPS green bubbles bursting off it; SEARS its flames
  // flaring and embers flying; SHATTER shards of ice flying off it; FESTERS a red pulse; CONTAGION a green one. (The word is the game's: js/cardbattle.js, js/drops.js)
  const UX = new T.Vector3(1, 0, 0), A3 = new T.Vector3(), B3 = new T.Vector3(), D3 = new T.Vector3();
  function bolt(ax, ay, az, bx, by, bz, w, col, k) { A3.set(ax, ay, az); B3.set(bx, by, bz); D3.subVectors(B3, A3); const L = D3.length(); if (L < 1e-4) return; D3.divideScalar(L); Q.setFromUnitVectors(UX, D3); put(P.box, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, Q, L, w, w, col, k); }
  const FCOL = new Map(), fcol = hex => { let c = FCOL.get(hex); if (!c) FCOL.set(hex, c = lin(hex)); return c; };
  function burst(pool, n, e, col, size, spin, fall) { const { y, H, s, sd } = F, out = 0.2 + e * 1.1;   // (n pieces flying out of its body and falling)
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + sd, p = at(Math.cos(a) * out * 1.3, Math.sin(a) * out * 1.3), b = size * s * (1 - e * 0.7);
      if (spin) { E.set(e * 9 + i, e * 6 + i * 0.7, 0); Q.setFromEuler(E); } else Q.identity();
      put(pool, p.x, y + H * (0.35 + 0.5 * hash(i + 90, sd)) + (0.25 * s * Math.sin(Math.min(1, e * 1.6) * Math.PI)) - (fall ? e * e * 0.3 * s : 0), p.z, Q, b, b, b, col, 1); } }
  const FLASH = {
    conducts(e, col) { const { y, H, s, sd } = F, st = Math.floor(e * 14); if (e > 0.6) return;   // (lightning running over it, jumping every few frames)
      for (let j = 0; j < 5; j++) { let p = at(hash(st * 5 + j, sd) * 2 - 1, hash(st * 7 + j, sd) * 2 - 1), px = p.x, py = y + H * (0.2 + 0.8 * hash(st * 3 + j, sd)), pz = p.z;
        for (let i = 0; i < 3; i++) { const q = at(hash(st * 11 + j * 3 + i, sd) * 2 - 1, hash(st * 13 + j * 3 + i, sd) * 2 - 1), qy = y + H * (0.1 + 0.9 * hash(st * 17 + j * 3 + i, sd)); bolt(px, py, pz, q.x, qy, q.z, 0.022 * s, i % 2 ? K.yellow : col, 1); px = q.x; py = qy; pz = q.z; } } },
    chills(e, col) { const { fy, s, sd } = F, g = e < 0.2 ? e / 0.2 : 1 - (e - 0.2) / 0.8;   // (frost bursting up round it)
      for (let i = 0; i < 10; i++) { const a = i * TAU2 / 10 + sd, q = at(Math.cos(a) * 1.15, Math.sin(a) * 1.3), h = (0.5 + 0.25 * (i % 2)) * s * g; Q.setFromAxisAngle(AX.set(Math.sin(a + F.ang), 0, -Math.cos(a + F.ang)), 0.5); put(P.spike, q.x, fy, q.z, Q, 0.09 * s * g, h, 0.09 * s * g, i % 2 ? K.frostW : K.ice, 1); } },
    seeps(e, col) { burst(P.bubble, 10, e, col, 0.09, false, false); },
    sears(e, col) { const { y, H, s, sd, t } = F; if (e < 0.5) for (let i = 0; i < 10; i++) { const u = -0.9 + 1.8 * (i + 0.5) / 10, p = at(u, (hash(i, sd) - 0.5) * 0.8), h = (0.5 + 0.3 * hash(i + 5, sd)) * s * (1 - e / 0.5) * (0.8 + 0.2 * Math.sin(t * 12 + i)), w = 0.1 * s;
        put(P.flame, p.x, y + H * 0.6, p.z, QI, w, h, w, K.orange, 1); put(P.flame, p.x, y + H * 0.6 + 0.004, p.z, QI, w * 0.6, h * 0.65, w * 0.6, K.yellow, 1); }   // (its flames flaring up)
      burst(P.ember, 14, e, K.ember, 0.05, false, false); },
    pins(e, col) { burst(P.shard, 14, e, K.frostW, 0.13, true, true); burst(P.shard, 8, e * 0.8, col, 0.1, true, true); },   // (steel splinters: js/combos.js)
    shatter(e, col) { burst(P.shard, 16, e, K.ice, 0.16, true, true); burst(P.shard, 8, e * 0.9, K.frostW, 0.12, true, true); },
    festers(e, col) { const { x, z, fy, hl, hw, s } = F, r = Math.max(hl, hw) * (0.8 + e * 1.4); put(P.ringN, x, fy + 0.05 + F.H * 0.5, z, QFLAT, r, r, r, col, 1); },   // (a red pulse round its middle)
    contagion(e, col) { burst(P.bubble, 8, e, col, 0.08, false, false); } };
  // BLEEDING (js/combat.js applyBleed; docs/METAL-LINE.md §6; the look the agent's, provisional): two thin red cuts of light across its body, red drops falling from them and fading on the floor
  LOOK.bleeding = () => { const { y, fy, H, s, t, sd } = F, C = fcol('#ff2f5f'), Cd = fcol('#b3122f');
    for (let i = 0; i < 2; i++) { const p = at(0.15 - 0.4 * i, (i ? -0.95 : 0.95)), k = 0.8 + 0.2 * Math.sin(t * 3 + i * 2); Q.copy(QCAM).multiply(QZ.setFromAxisAngle(Z, i ? -0.7 : 0.6)); put(P.quad, p.x, y + H * (0.72 - 0.2 * i), p.z, Q, 0.44 * s * k, 0.045 * s, 1, C, 1); }
    for (let i = 0; i < 8; i++) { const life = (t / 1.3 + hash(i, sd)) % 1, p = at(hash(i + 3, sd) * 1.4 - 0.7, (i % 2 ? -1 : 1) * (0.7 + 0.35 * hash(i + 13, sd))), top = y + H * 0.6;
      if (life < 0.7) { const f = life / 0.7; put(P.drop, p.x, top + (fy - top) * f * f, p.z, QI, 0.034 * s, 0.062 * s, 0.034 * s, C, 1); }
      else { const e = (life - 0.7) / 0.3, q = (0.05 + 0.05 * e) * s; put(P.ring, p.x, fy + 0.03, p.z, QFLAT, q, q, q, Cd, 1 - e); } } };
  const FL = new Map(), FT = new T.Color();
  const NAMES = ['burning', 'poisoned', 'soaked', 'stunned', 'slowed', 'asleep', 'glitched', 'shredded', 'blinded', 'bleeding'];   // (js/combat.js STATUS_LOOKS: a bit each, in this order)
  const FN = NAMES.map(n => LOOK[n]);
  // ── THE TINT on its body ──
  const TINT = new Map(), TE = new T.Color();
  const TCOL = { burning: lin('#ff5a10'), poisoned: lin('#5cff2a'), soaked: lin('#3a8fff'), bleeding: lin('#ff2f5f'), stunned: lin('#ffd84a'), slowed: lin('#8fdcff'), shredded: lin('#ff3a1a'), fog: lin('#c9ced6'), glM: lin('#ff2bd6'), glC: lin('#2bf0ff') };
  function own(b) {   // an ant's body given materials of its own (its kind's are shared); false: it could not be, and it is not tinted
    if (!b.poses || b._stOwn) return true;
    try { const made = new Map(); b.holder.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; let c = made.get(o.material); if (!c) { c = o.material.clone(); made.set(o.material, c); } o.material = c; });
      b._stOwn = true; if (wrap) wrap(b.holder); return true; } catch (e) { b._stOwn = 'no'; return false; } }
  let em = 0; const add = (c, k) => { TE.r += c.r * k; TE.g += c.g * k; TE.b += c.b * k; em++; };
  function tint(b, mask, t, flash) {   // (flash: a combo's flash on it now, its colour already weighed, or null)
    em = 0; TE.setRGB(0, 0, 0); if (flash) add(flash, 1);
    if (mask & 1) add(TCOL.burning, 0.26 + 0.1 * Math.sin(t * 9));
    if (mask & 2) add(TCOL.poisoned, 0.2 + 0.05 * Math.sin(t * 2));
    if (mask & 4) add(TCOL.soaked, 0.17 + 0.1 * Math.max(0, Math.sin(t * 2.6)));   // (the sheen, coming and going)
    if (mask & 8) add(TCOL.stunned, 0.1);
    if (mask & 16) add(TCOL.slowed, 0.22);
    if (mask & 64) { const st = Math.floor(t * 9), on = hash(st, 7) > 0.2; if (on) add(st % 2 ? TCOL.glM : TCOL.glC, 0.42); else em++; }
    if (mask & 128) add(TCOL.shredded, 0.16 + 0.12 * Math.sin(t * 3));
    if (mask & 512) add(TCOL.bleeding, 0.1 + 0.07 * Math.max(0, Math.sin(t * 4)));
    if (mask & 256) add(TCOL.fog, 0.24);   // (BLINDED: faded, as in a fog: its colours dimmed, a grey haze over them; a body's colours are mostly its paint, which no tint of one colour can make grey)
    const dark = (mask & 32 ? 0.55 + 0.05 * Math.sin(t * 1.6) : 1) * (mask & 256 ? 0.7 : 1);
    let L = TINT.get(b);
    if (!em && dark === 1) { if (L) untint(b); return false; }
    if (!L) { if (!own(b)) return false; L = []; const seen = new Set(); b.holder.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m && !seen.has(m) && m.color && !m.isMeshBasicMaterial) { seen.add(m); L.push({ m, c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null }); } }); TINT.set(b, L); }
    TE.r = Math.min(0.75, TE.r); TE.g = Math.min(0.75, TE.g); TE.b = Math.min(0.75, TE.b);
    for (const q of L) { q.m.color.copy(q.c).multiplyScalar(dark); if (q.e) q.m.emissive.copy(q.e).add(TE); }
    return true; }
  function untint(b) { const L = TINT.get(b); if (!L) return; for (const q of L) { q.m.color.copy(q.c); if (q.e) q.m.emissive.copy(q.e); } TINT.delete(b); }
  // ── each unit's seed, so two side by side do not move as one ──
  const SEED = new WeakMap(); let seeds = 0;
  const box = new T.Box3(), tb = new T.Box3(), P0 = new T.Vector3(), Q0 = new T.Quaternion(), S0 = new T.Vector3();
  function grow(o) { if (!o.visible) return; if (o.isMesh && o.geometry && !o.isInstancedMesh) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); tb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); box.union(tb); } for (const c of o.children) grow(c); }
  // a body's measures in its own frame (unturned, at scale 1: its height, its half length and half width along its facing, its middle off its feet), taken the first time it shows a status
  function sizeOf(b) { if (b._stSz) return b._stSz; const h = b.holder; P0.copy(h.position); Q0.copy(h.quaternion); S0.copy(h.scale);
    h.position.set(0, 0, 0); h.quaternion.identity(); h.scale.set(1, 1, 1); h.updateMatrixWorld(true); box.makeEmpty(); grow(h); h.position.copy(P0); h.quaternion.copy(Q0); h.scale.copy(S0); h.updateMatrixWorld(true);
    if (box.isEmpty()) return (b._stSz = { h: 0.6, hl: 0.3, hw: 0.3, cx: 0, cz: 0 });
    const cl = (v, a, c) => Math.min(c, Math.max(a, v));
    return (b._stSz = { h: cl(box.max.y, 0.2, 2.5), hl: cl((box.max.x - box.min.x) / 2 * 0.75, 0.12, 1.4), hw: cl((box.max.z - box.min.z) / 2 * 0.75, 0.12, 1.4), cx: (box.max.x + box.min.x) / 2, cz: (box.max.z + box.min.z) / 2 }); }   // (three quarters: the legs and the feelers left out)
  const stats = { units: 0, tinted: 0, looks: {}, size: null }; for (const n of NAMES) stats.looks[n] = 0;
  // ONE FRAME: units the bodies drawn this frame (view3d/gameview.js shown), maskOf(u) its statuses' bits, bodyOf(u) its body; f0 the game's frame
  // flashes: the combos' flashes now ({ u, id, col, at, len }: js/combat.js statusComboNow)
  function step(units, maskOf, bodyOf, f0, cam, flashes) {
    for (const p of POOLS) p.n = 0; stats.units = 0; stats.tinted = 0; stats.flashes = 0; for (const n of NAMES) stats.looks[n] = 0;
    FL.clear(); if (flashes) for (const q of flashes) { if (!q || !q.u || !FLASH[q.id]) continue; const L = FL.get(q.u); if (L) L.push(q); else FL.set(q.u, [q]); }
    const t = f0 / 60; QCAM.copy(cam.quaternion); RIGHT.set(1, 0, 0).applyQuaternion(QCAM); RIGHT.y = 0; if (RIGHT.lengthSq() < 1e-6) RIGHT.set(1, 0, 0); RIGHT.normalize();
    for (const [b] of TINT) b._stSeen = false;
    if (units) for (const u of units) { const b = bodyOf(u); if (!b || !b.holder.visible) continue; const mask = maskOf(u) | 0, fl = FL.get(u); if (!mask && !fl) continue;
      let sd = SEED.get(u); if (sd === undefined) SEED.set(u, sd = (++seeds * 1.618) % 7);
      const h = b.holder, k = h.scale.x || 1, sz = sizeOf(b);
      F.x = h.position.x; F.y = h.position.y; F.z = h.position.z; F.fy = liftAt(F.x, F.z); F.H = sz.h * k; F.hl = sz.hl * k; F.hw = sz.hw * k; F.cx = sz.cx * k; F.cz = sz.cz * k;
      F.ang = h.rotation.y; F.c = Math.cos(F.ang); F.sn = Math.sin(F.ang); F.s = Math.min(1.6, Math.max(0.35, (F.H + Math.max(F.hl, F.hw)) * 0.6)); F.t = t; F.sd = sd;
      const hd = b.poses ? at(0.75, 0) : at(0, 0); F.hx = hd.x; F.hz = hd.z; F.hy = F.y + F.H * (b.poses ? 0.85 : 1);   // (its head: an ant's ahead of its middle, the others' on top)
      stats.size = [Math.round(F.H * 100) / 100, Math.round(F.hl * 100) / 100, Math.round(F.hw * 100) / 100, Math.round(F.s * 100) / 100];   // (the last one's measures, for the tests)
      for (let i = 0; i < FN.length; i++) if (mask & (1 << i)) { FN[i](); stats.looks[NAMES[i]]++; }
      let flash = null; if (fl) { FT.setRGB(0, 0, 0); for (const q of fl) { const e = (f0 - q.at) / (q.len || 40); if (!(e >= 0 && e < 1)) continue; const col = fcol(q.col);
          FLASH[q.id](e, col); const r = Math.max(F.hl, F.hw) * (0.6 + e * 1.8); if (e < 0.8) put(P.ringN, F.x, F.fy + 0.035, F.z, QFLAT, r, r, r, col, 1);   // (a ring spreading on the floor under it)
          const k = (e < 0.12 ? e / 0.12 : 1 - (e - 0.12) / 0.88) * 0.6; FT.r += col.r * k; FT.g += col.g * k; FT.b += col.b * k; flash = FT; stats.flashes++; } }
      if (tint(b, mask, t, flash)) { b._stSeen = true; stats.tinted++; } if (mask) stats.units++; }
    for (const [b] of TINT) if (!b._stSeen) untint(b);
    for (const p of POOLS) { p.m.count = p.n; p.m.visible = p.n > 0; if (p.n) { p.m.instanceMatrix.needsUpdate = true; if (p.m.instanceColor) p.m.instanceColor.needsUpdate = true; } }
    return stats.units;
  }
  // a body going back to the view's pool: its own colours again
  function release(b) { if (b) untint(b); }
  return { step, release, stats, names: NAMES, sizeOf, tinted: b => TINT.has(b), pools: () => { const o = {}; for (const k of Object.keys(P)) o[k] = P[k].n; return o; } };
}
