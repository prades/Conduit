// THE METAL LINE'S ATTACKS IN 3D (view3d/attacks_metal.js; docs/METAL-LINE.md §6). The owner, 2026-12-27: "METAL: build everything". The three metal forms' attacks, each its body's motion and its effect,
// in the registry of view3d/attacks.js, on the approved models (design/evolutions/forms49.js). EVERY LOOK AND NUMBER HERE IS THE AGENT'S, PROVISIONAL. What each draws follows the game's own state and
// effects (js/elements.js ELEMENT_ATTACKS.metal, js/npc.js the Mages' shot, js/metalmoves.js); nothing of the game's is written.
//   DEADWEIGHT        it rolls: its ball turns as far as it goes, its chain drags behind, little dents are left in the floor. CHAIN WHIP ('chainwhip': its body spins and lashes, sparks off the enemy);
//                     CHAIN HOOK ('chainhook': its chain thrown out link by link, a hook at its end, the enemy dragged back on it; 'spikes' where it lands on them); SKY DROP ('skydrop': up out of sight,
//                     its shadow closing, down with a crash).
//   SILVERHOOD        TWIN KNIVES (its shot, kind 'knives': its two kunai, one after the other, point first; sparks where they land, then back to it); THERE AND BACK ('thereandback': out along the line
//                     and back); ONE FOR EVERYONE ('oneforall': a big knife for each enemy, up over it, then down at them).
//   ACCELERATOR BUG   it "zips and stops": it darts from hex to hex and halts on each. PRONG JAB ('prongjab'); FAST LANE ('fastlane': its hexes lit, streaks running along them); LAUNCHES THE TEAM
//                     ('launchteam': each friend shot through the air to where it lands).
function view3dMetalForms(K) {
  const { env, TAU, clamp, outC, lerp, H, low, floorY, put, GLINT, FIRE, SMOKE, solid, flat, RINGF, CAP, solidKind } = K;
  if (!env || !solidKind || !solid || !flat || !RINGF || !SMOKE || !FIRE || !GLINT || !K.beam) throw new Error('the metal line needs the kit\'s solids, flats, haze, glow and strands of light');
  const PI = Math.PI, STEEL = [0.74, 0.8, 0.9], IRON = [0.2, 0.22, 0.27], DARK = [0.1, 0.11, 0.14], PALE = [0.92, 0.96, 1], HOT = [1, 0.86, 0.6], WIND = [0.5, 0.78, 1], DUSTC = [0.72, 0.76, 0.8];
  // a link of the chain, a kunai (point up, 1 long; plain cut facets, as his own)
  const LINKS = (() => { const g = new T.TorusGeometry(0.4, 0.15, 6, 12); g.scale(0.72, 1.05, 0.9); g.translate(0, 0.5, 0); return solidKind('metallink', g, 48, () => 0, true); })();
  const KNIVES = (() => { const V = (x, y) => new T.Vector2(x, y), g = new T.LatheGeometry([V(0, 0), V(0.12, 0.05), V(0.03, 0.11), V(0.085, 0.13), V(0.07, 0.34), V(0.32, 0.5), V(0, 1)], 4); g.scale(1, 1, 0.4); return solidKind('metalknife', g, 32, (x, y, z, f) => f % 4 === 1 ? 0.3 : 0.06, true); })();
  const CHIPS = (() => { const g = new T.IcosahedronGeometry(0.5, 0); g.translate(0, 0.5, 0); return solidKind('metalchip', g, (CAP && CAP.chip) || 48, () => 0, true); })();
  const knife = (x, y, z, dx, dy, dz, spin, len, k) => { const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L; solid(KNIVES, x - dx * len / 2, y - dy * len / 2, z - dz * len / 2, dx, dy, dz, spin, len * k, len * 0.62 * k, 0.5, 0.55, 0.64, 0.05, 0.06, 0.08); };   // (its middle at the point given)
  const dust = (x, y, z, s, a) => put(SMOKE, x, y, z, DUSTC[0], DUSTC[1], DUSTC[2], a, s), glow = (x, y, z, s, c, a) => put(FIRE, x, y, z, c[0], c[1], c[2], a, -s), spark = (x, y, z, s, a, c) => { c = c || PALE; put(GLINT, x, y, z, c[0], c[1], c[2], a, s); };
  const burst = (X, Y, Z, s, a, n, far, c) => { const span = 20; if (a < 0 || a > span) return; const Yf = floorY(X, Z); for (let i = 0; i < n; i++) { const an = H(i, s, 1) * TAU, v = far * (0.5 + H(i, s, 2)); spark(X + Math.cos(an) * v * a, Math.max(Yf + 0.03, Y + (0.03 + 0.05 * H(i, s, 3)) * a - 0.0042 * a * a), Z + Math.sin(an) * v * a, 0.24, 1 - a / span, i % 3 ? PALE : HOT); } };   // (sparks struck off metal)
  // the view's time given to the model, in seconds; the model's own action, k of it; its attack's swing (as the rock line's)
  const clock = (b, f0) => { const B = b.B, first = B.ts === undefined; B.ts = f0 / 60; if (first && B.update) { B.update(B.lt || 0, B.la || 0); for (const o of b.hidden) o.visible = false; } };
  const act = (b, k) => { b.B.update(b.B.lt || 0, k); for (const o of b.hidden) o.visible = false; };
  // (in a card battle the game stops counting an attack's motion once the turn is over, and the body would stay in it, the bug with its back to its enemy: held still six frames, it eases back to rest)
  const swing = (f, b, f0) => { if (f.state !== 'attack') { b.mtA = undefined; return -1; } const q = f.attackAnim || 0; if (b.mtA !== q) { b.mtA = q; b.mtT = f0; } const h = f0 - b.mtT, k = Math.sin(clamp(q, 0, PI)); return h > 18 ? 0 : h > 6 ? k * (1 - ease((h - 6) / 12)) : k; }, ease = u => u * u * (3 - 2 * u);
  // how far it went since the frame before (0 for a jump), and how much it is on its way, eased
  const went = b => { const p = b.holder.position; let dx = 0, dz = 0, d = 0; if (b.mtX !== undefined) { dx = p.x - b.mtX; dz = p.z - b.mtZ; d = Math.hypot(dx, dz); if (d > 1 || d < 0.004) d = 0; } b.mtX = p.x; b.mtZ = p.z; if (d) { b.mtU = dx / d; b.mtW = dz / d; } b.mtGo = (b.mtGo || 0) + ((d ? 1 : 0) - (b.mtGo || 0)) * 0.2; if (b.mtGo < 0.01) b.mtGo = 0; return d; };
  const mine = { claim(e, f) { return e.by === f; } };

  // ── DEADWEIGHT ──
  const BALL = 0.55, DENTS = 9, UPF = 14, DOWNF = 11, FALL = UPF + 4, LAND = FALL + DOWNF;   // (its ball's radius, tiles; dents kept; the SKY DROP's frames: up, a breath, down)
  const DEAD = {
    body(f, b, f0) { const B = b.B; clock(b, f0); const d = went(b), k = swing(f, b, f0); if (!B) return; B.off = 0; B.go = b.mtGo;
      if (d) { B.roll = (B.roll || 0) + d / BALL; b.mtD = (b.mtD || 0) + d; if (b.mtD > 0.45) { b.mtD = 0; (b.mtDents || (b.mtDents = [])).push([b.mtX, b.mtZ, f0]); if (b.mtDents.length > DENTS) b.mtDents.shift(); } }
      else if (B.roll) { const to = Math.round(B.roll / TAU) * TAU; B.roll += (to - B.roll) * 0.12; if (Math.abs(B.roll - to) < 0.01) B.roll = 0; }   // (come to rest: it settles stud up front)
      if (k >= 0) act(b, k); else if (b.mtGo > 0 || B.roll) act(b, 0);
      if (b.mtDents) for (const q of b.mtDents) { const a = f0 - q[2]; if (a < 0 || a > 150) continue; const y = floorY(q[0], q[1]), o = Math.min(1, (150 - a) / 60); flat(RINGF, q[0], y, q[1], 0.13, DARK[0], DARK[1], DARK[2], 0.5 * o); flat(RINGF, q[0], y, q[1], 0.06, DARK[0], DARK[1], DARK[2], 0.6 * o); if (a < 14) dust(q[0], y + 0.08 + 0.01 * a, q[1], 0.16 + 0.012 * a, 0.45 * (1 - a / 14)); } },
    fx: {
      chainwhip: Object.assign({ pre(e) { return e.type === 'chainwhip'; }, span: 26,
        draw(m, age, f0, b) { const X = m.x, Z = m.y, Yf = floorY(X, Z), a = age - 6, s = m.seed, o = m.o, h = b && b.holder && !m.gone ? b.holder.position : { x: o.fx === undefined ? X : o.fx, z: o.fy === undefined ? Z - 1 : o.fy }, dx = X - h.x, dz = Z - h.z, L = Math.hypot(dx, dz) || 1, an = Math.atan2(dz, dx), Y0 = floorY(h.x, h.z) + 0.42;
          const sw = q => 1.5 - 3 * ease(clamp(q / 13, 0, 1)), k = age < 14 ? clamp(age / 2, 0, 1) : Math.max(0, 1 - (age - 14) / 6), n = low() ? 7 : 12, R = (L + 0.4) * k, at = (v, q) => { const w = an + sw(q - 4 * v * v); return [h.x + Math.cos(w) * R * v, Y0 + 0.2 * Math.sin(PI * v), h.z + Math.sin(w) * R * v]; };   // (its chain swung round through the enemy, the end trailing)
          if (k > 0) { if (!m.gone && b && b.B) { b.B.off = 1; act(b, 0.4 * k); }
            for (let i = 0; i < n; i++) { const p = at(0.1 + 0.9 * i / n, age), q = at(0.1 + 0.9 * (i + 1) / n, age), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1; solid(LINKS, p[0], p[1], p[2], (q[0] - p[0]) / l, (q[1] - p[1]) / l, (q[2] - p[2]) / l, i % 2 ? PI / 2 : 0, l * 1.3, 0.15, IRON[0], IRON[1], IRON[2], 0, 0, 0); }
            K.beam.path(); for (let i = 0; i <= 8; i++) { const p = at(1, age - 5 * (1 - i / 8)); K.beam.padd(p[0], p[1], p[2]); } K.beam.stroke(0.01, 0.16, STEEL, 0, 0.6 * k); }   // (the air it cuts)
          if (a < 0) return;
          burst(X, Yf + 0.45, Z, s, a, low() ? 5 : 11, 0.022); if (a < 7) glow(X, Yf + 0.45, Z, 0.35 + 0.04 * a, HOT, 0.6 * (1 - a / 7)); } }, mine),
      chainhook: Object.assign({ pre(e) { return e.type === 'chainhook'; }, span: 44,
        draw(m, age, f0, b) { const o = m.o, h = b.holder.position, w = o.on && !o.on.dead && env.bodyOf(o.on), tx = w && w.holder ? w.holder.position.x : o.x, tz = w && w.holder ? w.holder.position.z : o.y, u = outC(clamp(age / 8, 0, 1)), k = age < 34 ? 1 : Math.max(0, 1 - (age - 34) / 8); if (k <= 0) return;
          if (!m.gone && b.B) { b.B.off = 1; act(b, 0.12 * Math.min(1, age / 4)); }
          const L0 = Math.hypot(tx - h.x, tz - h.z) || 1, ux = (tx - h.x) / L0, uz = (tz - h.z) / L0, x0 = h.x + ux * 0.12, z0 = h.z + uz * 0.12, y0 = floorY(h.x, h.z) + 0.42, L = Math.max(0.1, (L0 - 0.27) * u), x1 = x0 + ux * L, z1 = z0 + uz * L, y1 = lerp(y0, floorY(tx, tz) + 0.45, u), n = Math.min(low() ? 14 : 26, Math.max(1, Math.round(L / 0.2)));
          for (let i = 0; i < n; i++) { const v = i / n, g = v + 1 / n, sag = q => -0.16 * Math.sin(PI * q) * (age < 10 ? 0.3 : 1); const ax = lerp(x0, x1, v), ay = lerp(y0, y1, v) + sag(v), az = lerp(z0, z1, v), bx = lerp(x0, x1, g), by = lerp(y0, y1, g) + sag(g), bz = lerp(z0, z1, g), l = Math.hypot(bx - ax, by - ay, bz - az) || 1; solid(LINKS, ax, ay, az, (bx - ax) / l, (by - ay) / l, (bz - az) / l, i % 2 ? PI / 2 : 0, l * 1.3, 0.15 * k, IRON[0], IRON[1], IRON[2], 0, 0, 0); }
          for (const s of [-1, 1]) solid(LINKS, x1, y1, z1, ux * 0.4 - uz * s * 0.9, 0.1, uz * 0.4 + ux * s * 0.9, 0, 0.26 * k, 0.12 * k, IRON[0] * 1.5, IRON[1] * 1.5, IRON[2] * 1.5, 0, 0, 0);   // (its hook: a prong to each side)
          if (age > 7) burst(tx, floorY(tx, tz) + 0.45, tz, m.seed, age - 7, low() ? 4 : 8, 0.02); } }, mine),
      spikes: Object.assign({ pre(e) { return e.type === 'spikes'; }, span: 24,
        draw(m, age) { const X = m.x, Z = m.y, Yf = floorY(X, Z); burst(X, Yf + 0.42, Z, m.seed, age, low() ? 6 : 13, 0.026); if (age < 9) glow(X, Yf + 0.42, Z, 0.4 + 0.05 * age, HOT, 0.7 * (1 - age / 9)); if (age < 14) flat(RINGF, X, Yf, Z, 0.25 + 0.4 * outC(age / 14), STEEL[0], STEEL[1], STEEL[2], 0.7 * (1 - age / 14)); } }, mine),
      skydrop: Object.assign({ pre(e) { return e.type === 'skydrop'; }, span: 66,
        draw(m, age, f0, b) { const o = m.o, s = m.seed, X = o.cx === undefined ? o.x : o.cx, Z = o.cy === undefined ? o.y : o.cy, Yf = floorY(X, Z), h = b && b.holder;
          if (!m.gone && !o.still && h && age < LAND + 6) { const y0 = h.position.y - floorY(h.position.x, h.position.z); if (age < FALL) { const u = clamp(age / UPF, 0, 1); h.position.x = o.fx; h.position.z = o.fy; h.position.y = floorY(o.fx, o.fy) + y0 + 11 * u * u; } else if (age < LAND) { const u = (age - FALL) / DOWNF; h.position.x = X; h.position.z = Z; h.position.y = Yf + y0 + 11 * (1 - u * u); } else { const u = (age - LAND) / 6; h.position.x = lerp(X, o.x, u); h.position.z = lerp(Z, o.y, u); h.position.y = lerp(Yf, floorY(o.x, o.y), u) + y0 + 0.25 * Math.sin(PI * u); }
            if (b.B) { b.B.roll = age * 0.5; act(b, 0); } }   // (its body on its way: this frame's drawing only)
          if (age < 12 && !o.still) for (let i = 0; i < (low() ? 3 : 7); i++) { const an = i / 7 * TAU; dust(o.fx + Math.cos(an) * 0.05 * age, floorY(o.fx, o.fy) + 0.12, o.fy + Math.sin(an) * 0.05 * age, 0.25 + 0.02 * age, 0.7 * (1 - age / 12)); }
          if (age < LAND) { const u = age / LAND; for (const r of [1.5, 0.8]) flat(RINGF, X, Yf, Z, r * (1.25 - 0.25 * u), DARK[0], DARK[1], DARK[2], 0.75 * u); if (age > FALL) K.beam.seg(X, Yf + 11, Z, X, Yf + 11 * (1 - Math.pow((age - FALL) / DOWNF, 2)) + 0.6, Z, 0.1, 0.5, STEEL, 0, 0.5); return; }   // (its shadow closing on the spot, a streak above it as it falls)
          const a = age - LAND, k = 1 - a / 36; if (k <= 0) return; if (a < 8) glow(X, Yf + 0.4, Z, 1.0 + 0.15 * a, HOT, 0.8 * (1 - a / 8));
          for (let i = 0; i < 2; i++) { const g = a - i * 4; if (g > 0 && g < 18) flat(RINGF, X, Yf, Z, 0.4 + 1.7 * outC(g / 18), STEEL[0], STEEL[1], STEEL[2], 0.8 * (1 - g / 18)); }
          for (const r of [0.5, 0.32, 0.16]) flat(RINGF, X, Yf, Z, r, DARK[0], DARK[1], DARK[2], 0.6 * k);   // (the dent it leaves)
          for (let i = 0; i < (low() ? 7 : 18); i++) { const an = H(i, s, 1) * TAU, v = 0.03 + 0.035 * H(i, s, 2), y = Yf + (0.1 + 0.06 * H(i, s, 3)) * a - 0.0065 * a * a, x = X + Math.cos(an) * (0.4 + v * a), z = Z + Math.sin(an) * (0.4 + v * a), c = i % 2 ? IRON : [0.5, 0.52, 0.55]; if (y > Yf + 0.01) solid(CHIPS, x, y, z, Math.sin(a * 0.4 + i), 1, Math.cos(a * 0.3 + i), a * 0.4 + i, 0.13, 0.13, c[0], c[1], c[2], 0, 0, 0); if (a < 24) dust(X + Math.cos(an) * (0.5 + 0.055 * a), Yf + 0.16 + 0.012 * a, Z + Math.sin(an) * (0.5 + 0.055 * a), 0.4 + 0.02 * a, 0.75 * (1 - a / 24)); }
          for (const [i, p] of (o.hits || []).entries()) burst(p[0], floorY(p[0], p[1]) + 0.4, p[1], s + i, a, low() ? 3 : 7, 0.025); } }, mine),
    },
  };

  // ── SILVERHOOD ──
  const UPS = 40 / env.UPX, BACK = 15, KNIFE = 0.62;   // (how high the game draws a shot; the frames its knives take to come back; how long one is)
  const head = (b, i) => { const h = b.holder.position, r = b.holder.rotation.y, s = i ? 0.45 : -0.45; return [h.x + Math.cos(r) * s, floorY(h.x, h.z) + 1.05, h.z - Math.sin(r) * s]; };   // (beside its head, where a knife flies from and back to)
  const streak = (x, y, z, dx, dz, l, a) => K.beam.seg(x - dx * l, y, z - dz * l, x, y, z, 0.01, 0.09, PALE, 0, a);
  const HOODS = {
    body(f, b, f0) { clock(b, f0); if (b.B && b.B.off) { b.B.off = 0; act(b, Math.max(0, swing(f, b, f0))); } const k = swing(f, b, f0); if (k >= 0) act(b, k); },
    fx: {
      knifehit: Object.assign({ pre(e) { return e.type === 'knifehit'; }, span: 28,
        draw(m, age) { const X = m.x, Z = m.y, Y = floorY(X, Z) + 0.5; for (let i = 0; i < 2; i++) { const a = age - i * 6; if (a < 0) continue; burst(X, Y + 0.08 * i, Z, m.seed + i, a, low() ? 3 : 7, 0.02); if (a < 7) { const q = 0.45 * (1 - a / 7), t = i ? 0.8 : -0.6; K.beam.seg(X - q * Math.cos(t), Y - q * Math.sin(t), Z, X + q * Math.cos(t), Y + q * Math.sin(t), Z, 0.07, 0.01, PALE, 1 - a / 7, 1 - a / 7); } } } }, mine),
      thereandback: Object.assign({ pre(e) { return e.type === 'thereandback'; }, span: 48,
        draw(m, age, f0, b) { const o = m.o, X = o.x, Z = o.y; let off = 0;
          for (let i = 0; i < 2; i++) { const a = age - 3 - i * 4; if (a < 0) continue; const p = head(b, i), out = a < 13, u = out ? ease(clamp(a / 13, 0, 1)) : 1 - ease(clamp((a - 16) / 14, 0, 1)); if (a > 30) continue; off |= 1 << i; const L = Math.hypot(X - p[0], Z - p[2]) || 1, dx = (X - p[0]) / L, dz = (Z - p[2]) / L, sd = (i ? 0.16 : -0.16) + 0.4 * Math.sin(PI * u) * (out ? 0 : i ? 1 : -1), x = lerp(p[0], X, u) - dz * sd, z = lerp(p[2], Z, u) + dx * sd, y = lerp(p[1], floorY(x, z) + 0.55, Math.min(1, u * 3)), w = out ? 1 : -1;
            knife(x, y, z, dx * w, 0, dz * w, PI / 2, KNIFE, 1); streak(x, y, z, dx * w, dz * w, 0.9, 0.7); }
          if (!m.gone && b.B) { b.B.off = off; act(b, age < 12 ? 0.3 * Math.sin(PI * age / 12) : 0); }
          for (const [i, p] of (o.hits || []).entries()) { const d = Math.hypot(p[0] - (o.fx || 0), p[1] - (o.fy || 0)) / (Math.hypot(X - (o.fx || 0), Z - (o.fy || 0)) || 1); for (const t of [4 + 12 * d, 34 - 13 * d]) { const a = age - t; if (a >= 0 && a < 14) burst(p[0], floorY(p[0], p[1]) + 0.5, p[1], m.seed + i, a, low() ? 3 : 6, 0.02); } } } }, mine),
      oneforall: Object.assign({ pre(e) { return e.type === 'oneforall'; }, span: 60,
        draw(m, age, f0, b) { const o = m.o, h = b.holder.position, L = o.hits || [], n = L.length || 1, Y0 = floorY(h.x, h.z); if (!m.gone) { if (b.B) b.B.off = age < 46 ? 3 : 0; act(b, clamp(age / 6, 0, 1) * clamp((40 - age) / 10, 0, 1)); }
          if (age < 14) { glow(h.x, Y0 + 0.9, h.z, 0.6 + 0.05 * age, STEEL, 0.5 * (1 - age / 14)); flat(RINGF, h.x, Y0, h.z, 0.4 + 0.9 * outC(age / 14), PALE[0], PALE[1], PALE[2], 0.6 * (1 - age / 14)); }
          for (const [i, p] of L.entries()) { const an = (i + 0.5) / n * PI - PI / 2, r = h ? b.holder.rotation.y : 0, sx = h.x + Math.cos(r) * Math.sin(an) * 1.1, sz = h.z - Math.sin(r) * Math.sin(an) * 1.1, sy = Y0 + 1.5 + 0.6 * Math.cos(an), ty = floorY(p[0], p[1]) + 0.35, go = clamp((age - 14 - i * 2) / 9, 0, 1), rise = outC(clamp(age / 9, 0, 1)), dx = p[0] - sx, dy = ty - sy, dz = p[1] - sz, l = Math.hypot(dx, dy, dz) || 1, q = go * go, x = lerp(lerp(h.x, sx, rise), p[0], q), y = lerp(lerp(Y0 + 0.8, sy, rise), ty, q), z = lerp(lerp(h.z, sz, rise), p[1], q), k = rise * clamp((56 - age) / 10, 0, 1);
            if (k > 0) knife(x, y, z, dx / l, dy / l, dz / l, 0, 1.25, k); if (go > 0 && go < 1) K.beam.seg(x - dx / l * 1.6, y - dy / l * 1.6, z - dz / l * 1.6, x, y, z, 0.02, 0.22, PALE, 0, 0.8);
            const a = age - 23 - i * 2; if (a >= 0) { burst(p[0], ty + 0.1, p[1], m.seed + i, a, low() ? 5 : 10, 0.028); if (a < 14) flat(RINGF, p[0], ty - 0.35, p[1], 0.2 + 0.6 * outC(a / 14), STEEL[0], STEEL[1], STEEL[2], 0.8 * (1 - a / 14)); } } } }, mine),
    },
    shots: { knives: { span(m) { return m.age + BACK + 8; },
      draw(m, age, f0, b) { const D = m.data || (m.data = { end: undefined, x0: m.x, z0: m.y }); if (m.gone && D.end === undefined) D.end = age; const X = m.x, Z = m.y, Y = floorY(X, Z) + UPS; let off = 0;
        for (let i = 0; i < 2; i++) { const p = head(b, i), L = Math.hypot(X - p[0], Z - p[2]) || 1, dx = (X - p[0]) / L, dz = (Z - p[2]) / L;
          if (!m.gone) { const d = i ? L - 0.85 : L; if (d <= 0.1) continue; off |= 1 << i; const t = Math.min(1, d / 0.9), x = p[0] + dx * d, z = p[2] + dz * d, y = lerp(p[1], Y, t); knife(x, y, z, dx, 0, dz, PI / 2, KNIFE, 1); streak(x, y, z, dx, dz, 0.7, 0.7); }   // (one after the other, point first)
          else { const u = clamp((age - D.end - i * 5) / BACK, 0, 1); if (u >= 1) continue; off |= 1 << i; const v = ease(u), x = lerp(X, p[0], v), z = lerp(Z, p[2], v), y = lerp(Y, p[1], v) + 0.5 * Math.sin(PI * v); knife(x, y, z, dx, 0, dz, PI / 2, KNIFE, 1); } }   // (back to its side, still pointing ahead)
        if (b.B) { b.B.off = off; act(b, 0); } } } },
  };

  // ── ACCELERATOR BUG ──
  const HOP = 1;   // (it darts a hex at a time, tiles)
  const BUGS = {
    body(f, b, f0) { clock(b, f0); const d = went(b), k = swing(f, b, f0), h = b.holder; if (d) b.mtS = (b.mtS || 0) + d; else if (!b.mtGo) b.mtS = 0;
      if (b.mtGo > 0 && b.mtU !== undefined) { const an = TAU * (b.mtS || 0) / HOP, o = -b.mtGo * HOP / TAU * Math.sin(an); h.position.x += b.mtU * o; h.position.z += b.mtW * o;   // (still, then a dart, then still: this frame's drawing only)
        const v = (1 - Math.cos(an)) / 2 * b.mtGo; if (v > 0.45) { const y = floorY(h.position.x, h.position.z); for (const s of [-0.3, 0, 0.3]) K.beam.seg(h.position.x - b.mtU * (0.7 + 0.8 * v) - b.mtW * s, y + 0.2 + 0.1 * Math.abs(s), h.position.z - b.mtW * (0.7 + 0.8 * v) + b.mtU * s, h.position.x - b.mtU * 0.5 - b.mtW * s, y + 0.2 + 0.1 * Math.abs(s), h.position.z - b.mtW * 0.5 + b.mtU * s, 0.01, 0.05, WIND, 0, 0.6 * v); } }
      if (k >= 0) act(b, k); },
    fx: {
      prongjab: Object.assign({ pre(e) { return e.type === 'prongjab'; }, span: 24,
        draw(m, age) { const X = m.x, Z = m.y, Yf = floorY(X, Z), a = age - 4, o = m.o; if (a < 0) return; const dx = X - (o.fx === undefined ? X : o.fx), dz = Z - (o.fy === undefined ? Z - 1 : o.fy), L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
          if (a < 9) for (const s of [-0.13, 0.13]) { const u = outC(a / 5 > 1 ? 1 : a / 5), k = 1 - a / 9; K.beam.seg(X - ux * 0.6 - uz * s, Yf + 0.34, Z - uz * 0.6 + ux * s, X + ux * (0.35 * u - 0.1) - uz * s, Yf + 0.4, Z + uz * (0.35 * u - 0.1) + ux * s, 0.02, 0.1 * k, PALE, 0.1, k); }
          burst(X, Yf + 0.4, Z, m.seed, a, low() ? 4 : 9, 0.02); } }, mine),
      fastlane: Object.assign({ pre(e) { return e.type === 'fastlane'; }, span: 58,
        draw(m, age, f0, b) { const o = m.o, s = m.seed, k = clamp(age / 6, 0, 1) * clamp((56 - age) / 16, 0, 1), L = o.hexes || [], ux = o.ux || 0, uz = o.uy || 0; if (k <= 0) return; if (!m.gone) act(b, age < 14 ? 0.35 * Math.sin(PI * age / 14) : 0);
          for (const c of L) { const d = (c[0] - o.fx) * ux + (c[1] - o.fy) * uz, w = clamp((age - 3 * d) / 6, 0, 1), y = floorY(c[0], c[1]); if (w <= 0) continue; flat(RINGF, c[0], y, c[1], 0.44, WIND[0] * 0.5, WIND[1] * 0.7, WIND[2], 0.75 * k * w);
            for (let j = 0; j < 2; j++) { const v = ((age * 0.05 + j * 0.5 - d * 0.15) % 1 + 1) % 1, x = c[0] + ux * (v - 0.5) * 0.9, z = c[1] + uz * (v - 0.5) * 0.9, q = Math.sin(PI * v) * k * w; K.beam.seg(x - ux * 0.17, y + 0.05, z - uz * 0.17, x + ux * 0.17, y + 0.05, z + uz * 0.17, 0.17, 0.005, [0.12, 0.42, 0.95], q, q); } }   // (arrow heads running along the lane)
          for (let i = 0; i < (low() ? 5 : 12); i++) { if (!L.length) break; const c = L[Math.floor(H(i, s, 1) * L.length) % L.length], v = (H(i, s, 2) + age * 0.045) % 1, x = c[0] + (H(i, s, 3) - 0.5) * 0.7 + ux * (v - 0.5), z = c[1] + (H(i, s, 4) - 0.5) * 0.7 + uz * (v - 0.5), y = floorY(c[0], c[1]) + 0.15 + 0.6 * H(i, s, 5); K.beam.seg(x - ux * 0.5, y, z - uz * 0.5, x, y, z, 0.005, 0.035, WIND, 0, 0.8 * k * Math.sin(PI * v)); }
          for (const a of o.on || []) { const w = env.bodyOf(a); if (!w || !w.holder) continue; const p = w.holder.position, y = floorY(p.x, p.z), u = (age / 18) % 1; flat(RINGF, p.x, y, p.z, 0.65 - 0.2 * u, PALE[0], PALE[1], PALE[2], 0.7 * k * (1 - u)); } } }, mine),
      launchteam: Object.assign({ pre(e) { return e.type === 'launchteam'; }, span: 56,
        draw(m, age, f0, b) { const o = m.o, FLY = 15; if (!m.gone) act(b, age < 26 ? Math.abs(Math.sin(age * 0.36)) : 0);   // (it whips round as it sends each off)
          for (const [i, g] of (o.go || []).entries()) { const a = age - 5 - i * 4, w = g.a ? env.bodyOf(g.a) : null, u = clamp(a / FLY, 0, 1), v = u * u * 0.4 + u * 0.6, D = Math.hypot(g.x - g.fx, g.y - g.fy), up = (0.7 + 0.22 * D) * Math.sin(PI * v), x = lerp(g.fx, g.x, v), z = lerp(g.fy, g.y, v), y = lerp(floorY(g.fx, g.fy), floorY(g.x, g.y), v);
            if (a < FLY && w && w.holder) { const q = w.holder.position, y0 = q.y - floorY(q.x, q.z); q.x = x; q.z = z; q.y = y + y0 + (a > 0 ? up : 0); }   // (its friend's body on its way: this frame's drawing only)
            if (a > 0 && a < FLY + 6) { const B = K.beam, t0 = Math.max(0, v - 0.45); B.path(); for (let j = 0; j <= 8; j++) { const t = lerp(t0, v, j / 8); B.padd(lerp(g.fx, g.x, t), lerp(floorY(g.fx, g.fy), floorY(g.x, g.y), t) + 0.5 + (0.7 + 0.22 * D) * Math.sin(PI * t), lerp(g.fy, g.y, t)); } const k = a < FLY ? 1 : 1 - (a - FLY) / 6; B.stroke(0.02, 0.3, PALE, 0, 0.7 * k); }
            if (a > 0 && a < 10) flat(RINGF, g.fx, floorY(g.fx, g.fy), g.fy, 0.3 + 0.5 * outC(a / 10), WIND[0], WIND[1], WIND[2], 0.7 * (1 - a / 10));
            const h = a - FLY; if (h >= 0) { const Y = floorY(g.tx, g.ty); burst(g.tx, Y + 0.45, g.ty, m.seed + i, h, low() ? 4 : 9, 0.025); if (h < 16) { flat(RINGF, g.x, floorY(g.x, g.y), g.y, 0.3 + 0.7 * outC(h / 16), STEEL[0], STEEL[1], STEEL[2], 0.8 * (1 - h / 16)); dust(g.x, floorY(g.x, g.y) + 0.15, g.y, 0.4 + 0.03 * h, 0.6 * (1 - h / 16)); } } } } }, mine),
    },
  };
  return { deadweight: DEAD, silverhood: HOODS, acceleratorbug: BUGS };
}
