// THE WATER LINE'S EVERYDAY ATTACKS IN 3D (view3d/attacks_water.js; docs/WATER-LINE.md §13.3, stage 2; docs/VIEW-3D.md §4.7). The owner, 2026-11-29: "Build it". The three water forms' everyday
// attacks, each its body's motion and its effect, in the registry of view3d/attacks.js, from the kit there (glowing blobs, glints, puffs and drops, haze, solids, flats; the fire line's body helpers;
// the flux line's strips of light, K.beam). Their second attacks, abilities and Ultimates are stage 3, not here. EVERY LOOK AND NUMBER HERE IS THE AGENT'S, PROVISIONAL: the owner sees pictures
// before any is final.
// What each draws follows the game's own state and effects (their places and timing; js/elements.js ELEMENT_ATTACKS.water, js/npc.js the Mages' shot); nothing of the game's is written.
//   HYDRA STONE  WAVE SPLASH (the game's 'wavesplash' at the enemy, and the water 'impact' with it): it rears and surges forward, squashing; a curl of water rises from its side of the enemy and
//                crashes over it, its pale crest breaking into foam, drops thrown up and falling, a ripple running out on the floor
//   TIDESTRIDER  WATER BOLT (its shot, kind 'waterbolt'): over the wind-up it dips on its legs, its light rising; as the bolt goes it pitches forward. The bolt: a wobbling ball of water with a pale
//                highlight, drops trailing it; where it lands it bursts in a splash of drops and a ripple
//   DIVEPOD      WATER JET (the game's 'waterjet' from it to the enemy, and the water 'impact'): it turns its rear to the enemy (the jet comes from its bubble hole, the owner's words) and squirts a
//                stream of water, a little arched, from the hole to the enemy, drops along it, spray where it lands; then it turns back
// In scope (dist/view3d.js): T. Called once by view3dAttacks (view3d/attacks.js) with its kit K (after the other lines); returns the three forms' entries.
function view3dWaterForms(K) {
  const { GM, TAU, clamp, ease, outC, lerp, H, low, floorY, put, PUFF, GLINT, FIRE, SMOKE, flat, RINGF, DISCF, GLOWF, curOf, bmReset, bmApply, BM, UPX } = K;
  const BEAM = K.beam;
  if (!bmApply || !BEAM || !FIRE || !RINGF) throw new Error('the water line needs the fire line\'s body helpers and the flux line\'s strips of light');
  const { stroke, padd } = BEAM;
  const PI = Math.PI, SHOT_UP = 40 / UPX;
  // ── THE COLOURS (as the screen shows them): the water #2f8cff, its pale #8fd0ff, the foam #eaf6ff ──
  const WATER = [0.18, 0.55, 1], PALE = [0.56, 0.82, 1], FOAM = [0.92, 0.96, 1], DEEP = [0.1, 0.31, 0.66];
  const glint = (x, y, z, s, a) => put(GLINT, x, y, z, 0.85, 0.95, 1, a, s);
  const glow = (x, y, z, s, c, a) => put(FIRE, x, y, z, c[0], c[1], c[2], a, -s);
  const drop = (x, y, z, s, c, a) => put(PUFF, x, Math.max(y, floorY(x, z) + s * 0.3), z, c[0], c[1], c[2], a, s);
  const mist = (x, y, z, s, c, a) => put(SMOKE, x, y, z, c[0], c[1], c[2], a, -s);
  // a splash of drops at (X, Y, Z), g frames in, n of them, thrown out round `an0` (a spread of `wide`), falling to the floor
  function splash(X, Y, Z, g, s, n, an0, wide, v0, a0) { for (let i = 0; i < n; i++) { const an = an0 + (H(i, s, 1) - 0.5) * wide, v = v0 * (0.6 + 0.6 * H(i, s, 2)), t = Math.min(g, 22), y = Y + (0.035 + 0.035 * H(i, s, 3)) * t - 0.0038 * t * t;
      const x = X + Math.cos(an) * v * t, z = Z + Math.sin(an) * v * t; if (y > floorY(x, z)) drop(x, y, z, 0.07 + 0.05 * H(i, s, 4), i % 3 ? PALE : FOAM, a0 * (1 - g / 26)); } }
  function ripple(X, Z, g, R, a) { const u = clamp(g / 16, 0, 1); flat(RINGF, X, floorY(X, Z), Z, 0.15 + R * outC(u), PALE[0], PALE[1], PALE[2], a * (1 - u)); }
  const isWaterHit = e => e.type === 'impact' && e.color === '#2f8cff' && Math.abs((e.radius || 0) - 0.65) < 1e-6;   // (the water hit, js/elements.js ELEMENT_ATTACKS.water)
  const hitBy = (e, f) => f.state === 'attack' && (f.attackAnim || 0) < 1.2 && Math.hypot(e.x - f.x, e.y - f.y) < 3.2;
  // the water hit where it lands: a flash and a few glints (the splash and the jet draw the rest)
  const IMPACT = { pre(e) { return isWaterHit(e); }, find(e, f) { return isWaterHit(e) && hitBy(e, f); }, claim() { return true; }, span: 20,
    draw(m, age, f0, b) { const X = m.x, Z = m.y, Y = floorY(X, Z) + 0.3, g = age - 2; if (g < 0 || g > 10) return; glow(X, Y, Z, 0.4 * (1 - g / 10) + 0.12, PALE, 0.8 * (1 - g / 10)); glint(X, Y + 0.05, Z, 0.5, 1 - g / 10); } };

  // ════════ THE HYDRA STONE (id hydrastone) ════════
  const HYDRA = {
    tilts: true,
    // ITS BODY. WAVE SPLASH (the game's 'wavesplash', 24 frames, as the hit lands): it rears (swelling, leaning back) for 4 frames, surges forward squashing as the wave crashes, and settles with a wobble.
    body(f, b, f0) { const w = curOf(f, 'wavesplash'); if (!w || w.now > 30) return; bmReset(); const a = w.now;
      if (a < 4) { const k = ease(a / 4); BM.pitch = -0.1 * k; BM.sq = -0.35 * k; BM.up = 0.03 * k; }
      else if (a < 10) { const k = outC((a - 4) / 6); BM.pitch = lerp(-0.1, 0.12, k); BM.push = 0.14 * k; BM.sq = lerp(-0.35, 0.6, k); BM.sx = BM.sz = 1 + 0.08 * k; }
      else { const k = (a - 10) / 20; BM.pitch = 0.12 * (1 - ease(k)); BM.push = 0.14 * (1 - ease(k)); BM.sq = 0.6 * Math.cos(k * PI * 2.5) * (1 - k); BM.sx = BM.sz = 1 + 0.08 * (1 - k); }
      bmApply(b); },
    fx: {
      // WAVE SPLASH: a curl of water rising from its side of the enemy and crashing down over it, its pale crest breaking into foam; drops thrown up and falling; a ripple out on the floor
      wavesplash: { pre(e) { return e.type === 'wavesplash'; }, claim(e, f) { return e.by === f; }, span: 34,
        begin(m) { if (m.data) return; const o = m.o, fx = o.fx === undefined ? o.x - 1 : o.fx, fy = o.fy === undefined ? o.y : o.fy, dx = o.x - fx, dz = o.y - fy, L = Math.hypot(dx, dz) || 1; m.data = { x: o.x, z: o.y, dx: dx / L, dz: dz / L }; },
        draw(m, age, f0, b) { const D = m.data, s = m.seed; if (!D) return; const X = D.x, Z = D.z, Yf = floorY(X, Z), nx = -D.dz, nz = D.dx, g = age;
          // the curl: a crest of water along an arc across the enemy's front, rising then thrown over it (its arc advancing from its side to beyond the enemy)
          if (g < 16) { const u = g / 16, reach = 0.25 + 0.5 * outC(u), h = 0.55 * Math.sin(PI * Math.min(1, u * 1.2)), n = low() ? 8 : 14;
            for (let i = 0; i < n; i++) { const v = i / (n - 1) - 0.5, w = 0.55 * Math.cos(v * PI * 0.9), x = X - D.dx * (0.45 - reach) + nx * v * 1.1, z = Z - D.dz * (0.45 - reach) + nz * v * 1.1, y = Yf + 0.08 + h * w;
              drop(x, y, z, 0.18 + 0.08 * w, i % 2 ? WATER : DEEP, 0.9 * (1 - u * 0.5)); drop(x + D.dx * 0.06, y + 0.08 * w, z + D.dz * 0.06, 0.1 + 0.06 * w, FOAM, 0.95 * (1 - u * 0.4)); }
            BEAM.path(); for (let i = 0; i <= 10; i++) { const v = i / 10 - 0.5, w = 0.55 * Math.cos(v * PI * 0.9); padd(X - D.dx * (0.45 - reach) + D.dx * 0.06 + nx * v * 1.1, Yf + 0.16 + h * w + 0.06, Z - D.dz * (0.45 - reach) + D.dz * 0.06 + nz * v * 1.1); }
            stroke(0.03, 0.05, FOAM, 0.8 * (1 - u), 0.9 * (1 - u)); }
          // the crash: foam and drops thrown out over the enemy, a mist, the ripple
          if (g >= 8) { const c = g - 8; splash(X, Yf + 0.35, Z, c, s, low() ? 8 : 16, Math.atan2(D.dz, D.dx), 2.6, 0.03, 0.95); ripple(X, Z, c, 0.75, 0.8); if (c < 12) mist(X + D.dx * 0.1, Yf + 0.3, Z + D.dz * 0.1, 0.5 + 0.04 * c, PALE, 0.25 * (1 - c / 12)); if (c < 6) glint(X, Yf + 0.4, Z, 0.6, 1 - c / 6); }
        } },
      impact: IMPACT,
    },
  };

  // ════════ THE TIDESTRIDER (id tidestrider) ════════
  const STRIDER = {
    tilts: true,
    // ITS BODY. WATER BOLT (js/npc.js MAGE_SHOT_WINDUP, 12 frames rooted, f._shotWind of f._shotWind0; then the shot goes, f._shotFiredAt): over the wind-up it dips on its legs and its light rises
    // (the model's own action: its body lower, its glow brighter); as the bolt goes it pitches forward a little and rises back.
    body(f, b, f0) { const B = b.B, t = f0 / 60, sa = f._shotFiredAt !== undefined ? f0 - f._shotFiredAt : -1; bmReset();
      if (f._shotWind > 0 && f._shotWind0 > 0) { const k = ease((f._shotWind0 - f._shotWind) / f._shotWind0); B.update(t, k); BM.pitch = -0.06 * k; }
      else if (sa >= 0 && sa < 14) { const k = Math.sin(clamp(sa / 14, 0, 1) * PI); B.update(t, 1 - sa / 14); BM.pitch = 0.1 * k; BM.push = 0.04 * k; }
      else return;
      bmApply(b); },
    fx: { impact: IMPACT },
    shots: {
      // WATER BOLT in flight (40 px up, as the Mages' shot) and where it lands
      waterbolt: { span(m) { return m.age + 24; },
        draw(m, age, f0, b) { const s = m.seed, Yf = floorY(m.x, m.y), Y = Yf + SHOT_UP;
          if (!m.gone) { const p = m.o, vx = p.vx || 0, vz = p.vy || 0, sp = Math.hypot(vx, vz) || 1, ux = vx / sp, uz = vz / sp, wob = 1 + 0.12 * Math.sin(age * 0.45);
            drop(m.x, Y, m.y, 0.3 * wob, WATER, 0.95); drop(m.x - ux * 0.03, Y + 0.02, m.y - uz * 0.03, 0.2 / wob, PALE, 0.7); glint(m.x - 0.04, Y + 0.07, m.y, 0.2, 0.9); glow(m.x, Y, m.y, 0.35, WATER, 0.3);
            for (let i = 1; i <= (low() ? 2 : 4); i++) { const d = 0.13 * i, w = Math.sin(age * 0.5 + i * 2) * 0.04; drop(m.x - ux * d - uz * w, Y - 0.01 * i, m.y - uz * d + ux * w, 0.1 - i * 0.015, PALE, 0.85 - i * 0.15); }
            return; }
          const g = age - m.age; if (g < 0 || g > 24) return; const Y2 = Yf + SHOT_UP * 0.8;
          if (g < 6) { glow(m.x, Y2, m.y, 0.4 * (1 - g / 6) + 0.12, PALE, 1 - g / 6); glint(m.x, Y2, m.y, 0.45, 1 - g / 6); }
          splash(m.x, Y2, m.y, g, s, low() ? 6 : 12, 0, TAU, 0.028, 0.95); ripple(m.x, m.y, g, 0.5, 0.7); } },
    },
  };

  // ════════ THE DIVEPOD (id divepod) ════════
  // the jet's way: from its bubble hole (at its rear, a little up) to the enemy, a little arched
  const holeOf = (b, D, out) => { const h = b.holder, s = h.scale.x; out.x = h.position.x - D.dx * 0.78 * s; out.z = h.position.z - D.dz * 0.78 * s; out.y = h.position.y + 1.2 * s; return out; }, HO = { x: 0, y: 0, z: 0 };
  const JA = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 }, Q = { x: 0, y: 0, z: 0 };   // (the jet's ends this frame, and a point on it: made once)
  function jetAt(k, o) { o.x = lerp(JA.px, JA.tx, k); o.z = lerp(JA.pz, JA.tz, k); o.y = lerp(JA.py, JA.ty, k) + Math.sin(PI * k) * 0.35; return o; }
  const spinOf = a => a < 5 ? PI * ease(a / 5) : a < 20 ? PI : a < 28 ? PI * (1 - ease((a - 20) / 8)) : 0;   // (it turns its rear to the enemy, holds while it squirts, and turns back)
  const POD = {
    tilts: true,
    // ITS BODY. WATER JET (the game's 'waterjet', 20 frames, as the hit lands): it turns its rear to the enemy (5 frames), holds, rocking forward a little with the squirt, and turns back.
    body(f, b, f0) { const j = curOf(f, 'waterjet'); if (!j || j.now > 30) return; bmReset(); const a = j.now; BM.spin = spinOf(a);
      if (a >= 4 && a < 18) { const k = Math.sin((a - 4) / 14 * PI); BM.pitch = 0.08 * k; BM.push = 0.05 * k; }
      bmApply(b); },
    fx: {
      // WATER JET: a stream of water from its bubble hole to the enemy, a little arched, drops along it, spray where it lands, a ripple; the stream breaks off from the hole as it ends
      waterjet: { pre(e) { return e.type === 'waterjet'; }, claim(e, f) { return e.by === f; }, span: 30,
        begin(m) { if (m.data) return; const o = m.o, tx = o.tx === undefined ? o.x + 1 : o.tx, ty = o.ty === undefined ? o.y : o.ty, dx = tx - o.x, dz = ty - o.y, L = Math.hypot(dx, dz) || 1; m.data = { tx, tz: ty, dx: dx / L, dz: dz / L }; },
        draw(m, age, f0, b) { const D = m.data, s = m.seed; if (!D || age < 4) return; const a = age - 4, P = holeOf(b, D, HO), TX = D.tx, TZ = D.tz, TY = floorY(TX, TZ) + 0.3;
          const reach = clamp(a / 4, 0, 1), tail = clamp((a - 10) / 8, 0, 1); if (tail >= 1 && a > 22) return;
          JA.px = P.x; JA.py = P.y; JA.pz = P.z; JA.tx = TX; JA.ty = TY; JA.tz = TZ; const at = jetAt;
          if (tail < 1) { BEAM.path(); for (let i = 0; i <= 12; i++) { at(tail + (reach - tail) * i / 12, Q); padd(Q.x, Q.y, Q.z); } stroke(0.07 * (1 - 0.6 * tail), 0.05, WATER, 0.85, 0.85);
            BEAM.path(); for (let i = 0; i <= 12; i++) { at(tail + (reach - tail) * i / 12, Q); padd(Q.x, Q.y + 0.015, Q.z); } stroke(0.025, 0.02, FOAM, 0.9, 0.8);
            for (let i = 0; i < (low() ? 4 : 8); i++) { const k = tail + (reach - tail) * ((i * 0.37 + a * 0.09) % 1); at(k, Q); drop(Q.x + (H(i, s, 1) - 0.5) * 0.08, Q.y + (H(i, s, 2) - 0.5) * 0.08, Q.z + (H(i, s, 3) - 0.5) * 0.08, 0.07, PALE, 0.85); }
            if (a < 10) drop(P.x, P.y, P.z, 0.12, FOAM, 0.8 * (1 - a / 10)); }   // (the burst at the hole)
          if (reach >= 1) { const c = a - 4; splash(TX, TY, TZ, c, s, low() ? 6 : 12, Math.atan2(-D.dz, -D.dx), 2.4, 0.025, 0.9); ripple(TX, TZ, c, 0.55, 0.7); }
        } },
      impact: IMPACT,
    },
  };
  return { hydrastone: HYDRA, tidestrider: STRIDER, divepod: POD };
}
