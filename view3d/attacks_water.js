// THE WATER LINE'S EVERYDAY ATTACKS IN 3D (view3d/attacks_water.js; docs/WATER-LINE.md §13.3, stage 2; docs/VIEW-3D.md §4.7). The owner, 2026-11-29: "Build it". The three water forms' everyday
// attacks, each its body's motion and its effect, in the registry of view3d/attacks.js, from the kit there (glowing blobs, glints, puffs and drops, haze, solids, flats; the fire line's body helpers;
// the flux line's strips of light, K.beam). Since stage 3 (docs/WATER-LINE.md §13.4) their second attacks, abilities and Ultimates too, made big enough to read at the battle camera (the owner found
// stage 2's small). EVERY LOOK AND NUMBER HERE IS THE AGENT'S, PROVISIONAL: the owner sees pictures before any is final.
// STAGE 3 (the game's own effects, js/evolution.js and js/elements.js):
//   HYDRA STONE  WHIRLPOOL ('whirlpool', round it, moving with it): a deep blue pool on the floor out to its reach, a foam rim, three spiral arms of foam turning in to it, drops circling in, a splash on
//                each enemy as it bites; its body turns with it. TIDAL WAVE ('tidalwave'): a wall of water rising ahead of it across its cone, a foam crest curling over and crashing down, a spray
//                and a ripple where it lands; it rears and surges. SOAKS ATTACKERS ('soakback', on the attacker): a burst of water over the attacker's head, falling on it, a ring
//   TIDESTRIDER  BOLT BARRAGE (its three shots, kind 'barragebolt'): bigger bolts than its everyday one, a streak of light behind each. RAIN STORM ('rainstorm', the whole fight): a dark cloud over
//                the fight, streaks of rain falling, splash rings on the floor, drips on each enemy; it rises and sways. RAIN DANCER ('raindance', on a soaked enemy it hits): a ring of
//                blue drops spinning down round it and a flash
//   DIVEPOD      PRESSURE JET ('pressurejet'): a thick jet from its crystal (its shell tipped at the enemy, as its everyday jet), a white core, a big burst of spray on the enemy and a ripple.
//                SONAR PING ('sonarping'): rings of light running out over the floor from it, a line to the enemy it marks and a ring round that one. BUBBLE FLOOD ('bubbleflood'): a pale flooded disc,
//                its rim of foam, bubbles rising all over it; it bobs up in the middle
// What each draws follows the game's own state and effects (their places and timing; js/elements.js ELEMENT_ATTACKS.water, js/npc.js the Mages' shot); nothing of the game's is written.
//   HYDRA STONE  WAVE SPLASH (the game's 'wavesplash' at the enemy, and the water 'impact' with it): it rears and surges forward, squashing; a curl of water rises from its side of the enemy and
//                crashes over it, its pale crest breaking into foam, drops thrown up and falling, a ripple running out on the floor
//   TIDESTRIDER  WATER BOLT (its shot, kind 'waterbolt'): over the wind-up it dips on its legs, its light rising; as the bolt goes it pitches forward. The bolt: a wobbling ball of water with a pale
//                highlight, drops trailing it; where it lands it bursts in a splash of drops and a ripple
//   DIVEPOD      WATER JET (the game's 'waterjet' from it to the enemy, and the water 'impact'): it tips its shell at the enemy and fires a stream of water from its blue crystal,
//                straight, drops along it, spray where it lands, the jet shoving it back; then it levels (the owner, 2026-12-26; from its bubble hole, its rear turned, before)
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
  // the jet's way: from the blue crystal on its shell, which it tips at the enemy (the owner, 2026-12-26, of the turtle: "I think he should tilt his body and launch that attack forward"; until then it
  // turned its rear to the enemy and squirted from its bubble hole), straight at it (JET_ARC). The crystal's place is read off the body as it is tilted this frame.
  const GEM = new T.Vector3(), HO = { x: 0, y: 0, z: 0 };
  const gemOf = (b, out) => { const h = b.holder; h.updateMatrixWorld(); GEM.set(0, 1.42, 0.3); h.localToWorld(GEM); out.x = GEM.x; out.y = GEM.y; out.z = GEM.z; return out; };
  const JET_ARC = 0.04;   // (nearly straight: the owner, 2026-12-26, with an arrow drawn on a picture of it: "Needs to shoot more directly"; it was 0.35, a hoop)
  const JA = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 }, Q = { x: 0, y: 0, z: 0 };   // (the jet's ends this frame, and a point on it: made once)
  function jetAt(k, o) { o.x = lerp(JA.px, JA.tx, k); o.z = lerp(JA.pz, JA.tz, k); o.y = lerp(JA.py, JA.ty, k) + Math.sin(PI * k) * JET_ARC; return o; }
  // ITS TILT as it fires, `a` frames in, `hold` the last frame of the jet, `kick` how hard it is shoved back: it leans back a little (3 frames), tips its shell at the enemy (by 6), holds, the jet pushing it back and shaking it, and settles level again
  function tipOf(a, hold, kick) { const back = a < 3 ? Math.sin(a / 3 * PI) : 0, k = a < 2 ? 0 : a < 6 ? ease((a - 2) / 4) : a < hold ? 1 : 1 - ease(clamp((a - hold) / 9, 0, 1)), on = a >= 4 && a < hold ? 1 : 0;
    BM.pitch = -0.16 * back + 0.85 * k + on * 0.02 * Math.sin(a * 2.3); BM.up = 0.3 * k; BM.push = -0.3 * k - kick * (a >= 4 ? Math.exp(-(a - 4) / 5) * k : 0); }
  const POD = {
    tilts: true,
    // ITS BODY. WATER JET (the game's 'waterjet', 20 frames, as the hit lands): it tips its shell at the enemy and fires from the crystal (tipOf)
    body(f, b, f0) { const j = curOf(f, 'waterjet'); if (!j || j.now > 30) return; bmReset(); tipOf(j.now, 18, 0.1); bmApply(b); },
    fx: {
      // WATER JET: a stream of water from its crystal straight at the enemy, drops along it, spray where it lands, a ripple; the stream breaks off from the crystal as it ends
      waterjet: { pre(e) { return e.type === 'waterjet'; }, claim(e, f) { return e.by === f; }, span: 30,
        begin(m) { if (m.data) return; const o = m.o, tx = o.tx === undefined ? o.x + 1 : o.tx, ty = o.ty === undefined ? o.y : o.ty, dx = tx - o.x, dz = ty - o.y, L = Math.hypot(dx, dz) || 1; m.data = { tx, tz: ty, dx: dx / L, dz: dz / L }; },
        draw(m, age, f0, b) { const D = m.data, s = m.seed; if (!D || age < 4) return; const a = age - 4, P = gemOf(b, HO), on = m.o.on && !m.o.on.dead ? m.o.on : null, TX = on ? on.x : D.tx, TZ = on ? on.y : D.tz, TY = floorY(TX, TZ) + 0.55;   // (at the enemy's body, where it is now)
          const reach = clamp(a / 4, 0, 1), tail = clamp((a - 10) / 8, 0, 1); if (tail >= 1 && a > 22) return;
          JA.px = P.x; JA.py = P.y; JA.pz = P.z; JA.tx = TX; JA.ty = TY; JA.tz = TZ; const at = jetAt;
          if (tail < 1) { BEAM.path(); for (let i = 0; i <= 12; i++) { at(tail + (reach - tail) * i / 12, Q); padd(Q.x, Q.y, Q.z); } stroke(0.07 * (1 - 0.6 * tail), 0.05, WATER, 0.85, 0.85);
            BEAM.path(); for (let i = 0; i <= 12; i++) { at(tail + (reach - tail) * i / 12, Q); padd(Q.x, Q.y + 0.015, Q.z); } stroke(0.025, 0.02, FOAM, 0.9, 0.8);
            for (let i = 0; i < (low() ? 4 : 8); i++) { const k = tail + (reach - tail) * ((i * 0.37 + a * 0.09) % 1); at(k, Q); drop(Q.x + (H(i, s, 1) - 0.5) * 0.08, Q.y + (H(i, s, 2) - 0.5) * 0.08, Q.z + (H(i, s, 3) - 0.5) * 0.08, 0.07, PALE, 0.85); }
            if (a < 10) drop(P.x, P.y, P.z, 0.12, FOAM, 0.8 * (1 - a / 10)); }   // (the burst at the crystal)
          if (reach >= 1) { const c = a - 4; splash(TX, TY, TZ, c, s, low() ? 6 : 12, Math.atan2(-D.dz, -D.dx), 2.4, 0.025, 0.9); ripple(TX, TZ, c, 0.55, 0.7); }
        } },
      impact: IMPACT,
    },
  };

  // ════════ STAGE 3: THE SECOND ATTACKS, ABILITIES AND ULTIMATES (docs/WATER-LINE.md §13.4) ════════
  const isFoe = a => !!a && !a.dead && GM.isFoe(a) && a.team !== 'green' && !(a.health <= 0);
  const NEAR = [];
  function foesNear(x, z, r, n) { NEAR.length = 0; const L = GM.actors || []; for (let i = 0; i < L.length && NEAR.length < n; i++) { const a = L[i]; if (isFoe(a) && Math.hypot(a.x - x, a.y - z) <= r) NEAR.push(a); } return NEAR; }
  // a burst of water over (X, Z) at height Y0: drops thrown up and out, falling, n of them
  function burst(X, Y0, Z, g, s, n, v0, a0, big) { for (let i = 0; i < n; i++) { const an = H(i, s, 21) * TAU, v = v0 * (0.5 + 0.7 * H(i, s, 22)), t = Math.min(g, 26), y = Y0 + (0.04 + 0.03 * H(i, s, 23)) * t - 0.0036 * t * t;
      const x = X + Math.cos(an) * v * t, z = Z + Math.sin(an) * v * t; if (y > floorY(x, z) - 0.02) drop(x, y, z, (big || 0.1) * (0.8 + 0.5 * H(i, s, 24)), i % 3 ? PALE : FOAM, a0 * (1 - g / 30)); } }
  // WHIRLPOOL: the pool round the Hydra Stone
  HYDRA.fx.whirlpool = { pre(e) { return e.type === 'whirlpool'; }, claim(e, f) { return e.by === f; }, span(m) { return m.age + 14; },
    draw(m, age, f0, b) { const o = m.o, s = m.seed, X = b.holder.position.x, Z = b.holder.position.z, Y = floorY(X, Z), R = o.radius || 2.2, k = Math.min(1, age / 10, Math.max(0, o.life || 0) / 14), g = outC(clamp(age / 16, 0, 1)), r = Math.max(0.1, R * (0.3 + 0.7 * g)); if (k <= 0) return;
      flat(DISCF, X, Y, Z, r, DEEP[0], DEEP[1], DEEP[2], 0.6 * k); flat(DISCF, X, Y + 0.005, Z, r * 0.55, WATER[0], WATER[1], WATER[2], 0.45 * k); flat(RINGF, X, Y + 0.01, Z, r, FOAM[0], FOAM[1], FOAM[2], 0.8 * k);
      // the three spiral arms of foam, turning in to it
      for (let j = 0; j < 3; j++) { BEAM.path(); for (let i = 0; i <= 16; i++) { const u = i / 16, an = -age * 0.1 + j * TAU / 3 + u * 3.4, rr = r * (1 - 0.82 * u); padd(X + Math.cos(an) * rr, Y + 0.04 + 0.04 * u, Z + Math.sin(an) * rr); } stroke(0.09, 0.03, FOAM, 0.9 * k, 0.5 * k); }
      // drops circling in, a mist in the eye
      const n = low() ? 10 : 20; for (let i = 0; i < n; i++) { const u = ((age * 0.012 + H(i, s, 1)) % 1), an = H(i, s, 2) * TAU - age * 0.09 - u * 3, rr = r * (1 - 0.85 * u); drop(X + Math.cos(an) * rr, Y + 0.08 + 0.25 * Math.sin(u * PI), Z + Math.sin(an) * rr, 0.13 + 0.06 * (1 - u), i % 2 ? PALE : FOAM, 0.9 * k); }
      mist(X, Y + 0.3, Z, 0.9, PALE, 0.25 * k);
      // its bite: a splash on each enemy in it
      const bt = o.biteAt !== undefined ? (o.maxLife - o.life) - o.biteAt : age % 30; if (bt >= 0 && bt < 20) { const F = foesNear(X, Z, R + 0.2, 5); for (let j = 0; j < F.length; j++) { const a = F[j], ay = floorY(a.x, a.y); burst(a.x, ay + 0.35, a.y, bt, s + j * 7, low() ? 5 : 9, 0.03, 0.9, 0.12); ripple(a.x, a.y, bt, 0.6, 0.8); if (bt < 6) glint(a.x, ay + 0.5, a.y, 0.6, 1 - bt / 6); } }
    } };
  // TIDAL WAVE: a wall of water across its cone, rising, curling over and crashing
  HYDRA.fx.tidalwave = { pre(e) { return e.type === 'tidalwave'; }, claim(e, f) { return e.by === f || e.on === f; }, span: 56,
    begin(m) { if (m.data) return; const o = m.o; m.data = { x: o.x, z: o.y, dx: o.dx || 1, dz: o.dy || 0, len: (o.W && o.W.len) || 5, half: Math.acos((o.W && o.W.cos) || 0.5) }; },
    draw(m, age, f0, b) { const D = m.data, s = m.seed; if (!D) return; const t = clamp(age / 34, 0, 1), an0 = Math.atan2(D.dz, D.dx), rad = 0.5 + (D.len - 0.5) * outC(t), hh = 1.9 * Math.sin(PI * Math.min(1, t * 1.15)), curl = clamp((t - 0.45) / 0.4, 0, 1), fade = clamp((56 - age) / 18, 0, 1), N = 14;
      for (let L = 0; L < 4; L++) { const hy = hh * (L + 1) / 4, fw = curl * 0.7 * ((L + 1) / 4) * ((L + 1) / 4); BEAM.path();
        for (let i = 0; i <= N; i++) { const th = an0 - D.half + i * D.half * 2 / N, rr = rad + fw, x = D.x + Math.cos(th) * rr, z = D.z + Math.sin(th) * rr; padd(x, floorY(x, z) + 0.05 + hy * 0.92, z); }
        stroke(0.34, 0.34, L === 3 ? WATER : L % 2 ? DEEP : WATER, 0.82 * fade, 0.82 * fade); }
      BEAM.path(); for (let i = 0; i <= N; i++) { const th = an0 - D.half + i * D.half * 2 / N, rr = rad + curl * 0.75, x = D.x + Math.cos(th) * rr, z = D.z + Math.sin(th) * rr; padd(x, floorY(x, z) + 0.12 + hh, z); } stroke(0.16, 0.16, FOAM, 0.95 * fade, 0.95 * fade);
      const n = low() ? 12 : 24; for (let i = 0; i < n; i++) { const th = an0 - D.half + H(i, s, 1) * D.half * 2, rr = rad + curl * 0.8 + (H(i, s, 2) - 0.3) * 0.3, x = D.x + Math.cos(th) * rr, z = D.z + Math.sin(th) * rr; drop(x, floorY(x, z) + hh + 0.1 + 0.25 * H(i, s, 3) - curl * curl * hh * 0.6, z, 0.16 + 0.1 * H(i, s, 4), FOAM, 0.95 * fade); }
      if (age >= 18) { const c = age - 18; const F = foesNear(D.x, D.z, D.len + 0.5, 6); for (let j = 0; j < F.length; j++) { const a = F[j]; burst(a.x, floorY(a.x, a.y) + 0.4, a.y, c, s + j * 5, low() ? 6 : 10, 0.035, 0.95, 0.15); ripple(a.x, a.y, c, 0.9, 0.85); }
        if (c < 20) { const x = D.x + D.dx * rad * 0.8, z = D.z + D.dz * rad * 0.8; mist(x, floorY(x, z) + 0.4, z, 1.6, PALE, 0.35 * (1 - c / 20)); } }
    } };
  // SOAKS ATTACKERS: water over the attacker's head, falling on it
  HYDRA.fx.soakback = { pre(e) { return e.type === 'soakback'; }, claim(e, f) { return e.by === f; }, span: 30,
    draw(m, age, f0, b) { const o = m.o, a = o.on && !o.on.dead ? o.on : o, X = a.x, Z = a.y, Yf = floorY(X, Z), s = m.seed; if (age > 28) return;
      const n = low() ? 8 : 16; for (let i = 0; i < n; i++) { const an = H(i, s, 1) * TAU, rr = 0.15 + 0.3 * H(i, s, 2), fall = clamp((age - H(i, s, 3) * 6) / 18, 0, 1), y = Yf + 1.1 - 1.05 * fall * fall; if (fall <= 0 || fall >= 1) continue; drop(X + Math.cos(an) * rr, y, Z + Math.sin(an) * rr, 0.12 + 0.05 * H(i, s, 4), i % 2 ? WATER : PALE, 0.95); }
      if (age < 8) glow(X, Yf + 1.0, Z, 0.5, WATER, 0.6 * (1 - age / 8)); else ripple(X, Z, age - 8, 0.7, 0.8); } };
  // ITS BODY in stage 3: the pool turns it; the wave rears it and surges it forward (then its everyday hit's, above)
  { const body0 = HYDRA.body; HYDRA.body = function (f, b, f0) { const tw = curOf(f, 'tidalwave'), wp = curOf(f, 'whirlpool');
      if (tw && tw.now < 40) { bmReset(); const a = tw.now; if (a < 10) { const k = ease(a / 10); BM.pitch = -0.2 * k; BM.sq = -0.5 * k; BM.up = 0.08 * k; } else { const k = clamp((a - 10) / 30, 0, 1); BM.pitch = lerp(-0.2, 0.18, outC(Math.min(1, k * 3))) * (1 - k); BM.push = 0.22 * Math.sin(PI * k); BM.sq = 0.5 * Math.sin(PI * k); BM.sx = BM.sz = 1 + 0.12 * Math.sin(PI * k); } bmApply(b); return; }
      if (wp && !curOf(f, 'wavesplash')) { bmReset(); BM.spin = -wp.now * 0.06; BM.sx = BM.sz = 1 + 0.05 * Math.sin(wp.now * 0.2); bmApply(b); return; }
      body0(f, b, f0); }; }

  // BOLT BARRAGE's bolts: bigger than its everyday bolt, a streak behind each
  STRIDER.shots.barragebolt = { span(m) { return m.age + 26; },
    draw(m, age, f0, b) { const s = m.seed, Yf = floorY(m.x, m.y), Y = Yf + SHOT_UP;
      if (!m.gone) { const p = m.o, vx = p.vx || 0, vz = p.vy || 0, sp = Math.hypot(vx, vz) || 1, ux = vx / sp, uz = vz / sp, wob = 1 + 0.14 * Math.sin(age * 0.5);
        drop(m.x, Y, m.y, 0.46 * wob, WATER, 0.97); drop(m.x - ux * 0.04, Y + 0.03, m.y - uz * 0.04, 0.3 / wob, PALE, 0.75); glint(m.x - 0.05, Y + 0.1, m.y, 0.3, 0.95); glow(m.x, Y, m.y, 0.6, WATER, 0.45);
        BEAM.path(); padd(m.x - ux * 0.9, Y, m.y - uz * 0.9); padd(m.x - ux * 0.15, Y, m.y - uz * 0.15); stroke(0.02, 0.14, PALE, 0.1, 0.8);
        for (let i = 1; i <= (low() ? 3 : 5); i++) { const d = 0.16 * i, w = Math.sin(age * 0.5 + i * 2) * 0.05; drop(m.x - ux * d - uz * w, Y - 0.012 * i, m.y - uz * d + ux * w, 0.14 - i * 0.017, PALE, 0.85 - i * 0.12); }
        return; }
      const g = age - m.age; if (g < 0 || g > 26) return; const Y2 = Yf + SHOT_UP * 0.8;
      if (g < 7) { glow(m.x, Y2, m.y, 0.6 * (1 - g / 7) + 0.15, PALE, 1 - g / 7); glint(m.x, Y2, m.y, 0.6, 1 - g / 7); }
      burst(m.x, Y2, m.y, g, s, low() ? 8 : 14, 0.032, 0.95, 0.12); ripple(m.x, m.y, g, 0.7, 0.8); } };
  // RAIN STORM: a cloud over the fight, rain, splashes on the floor, drips on each enemy
  STRIDER.fx.rainstorm = { pre(e) { return e.type === 'rainstorm'; }, claim(e, f) { return e.by === f; }, span(m) { return m.age + 20; },
    begin(m) { if (m.data) return; const o = m.o, F = foesNear(o.x, o.y, o.radius || 12, 8); let cx = o.x, cz = o.y, n = 1; for (let i = 0; i < F.length; i++) { cx += F[i].x; cz += F[i].y; n++; } m.data = { x: cx / n, z: cz / n }; },
    draw(m, age, f0, b) { const o = m.o, D = m.data, s = m.seed; if (!D) return; const k = Math.min(1, age / 16, Math.max(0, o.life || 0) / 20); if (k <= 0) return; const X = D.x, Z = D.z, Yf = floorY(X, Z), RW = 3.4, TOP = 3.4;
      const nc = low() ? 8 : 16; for (let i = 0; i < nc; i++) { const an = H(i, s, 1) * TAU + age * 0.002, rr = RW * Math.sqrt(H(i, s, 2)); mist(X + Math.cos(an) * rr, Yf + TOP + 0.3 * H(i, s, 3), Z + Math.sin(an) * rr, 1.2 + 0.6 * H(i, s, 4), DEEP, 0.32 * k); }
      const nr = low() ? 40 : 80; for (let i = 0; i < nr; i++) { const an = H(i, s, 5) * TAU, rr = RW * Math.sqrt(H(i, s, 6)), x = X + Math.cos(an) * rr, z = Z + Math.sin(an) * rr, fy = floorY(x, z), u = ((age * 0.045 + H(i, s, 7)) % 1), y = fy + TOP * (1 - u);
        BEAM.seg(x + 0.05, y + 0.5, z, x, y, z, 0.018, 0.024, PALE, 0.05 * k, 0.75 * k); }
      for (let i = 0; i < (low() ? 4 : 8); i++) { const an = H(i, s, 8) * TAU + Math.floor(age / 18) * 1.7, rr = RW * Math.sqrt(H(i + Math.floor(age / 18), s, 9)), x = X + Math.cos(an) * rr, z = Z + Math.sin(an) * rr, u = (age % 18) / 18; flat(RINGF, x, floorY(x, z), z, 0.1 + 0.4 * u, PALE[0], PALE[1], PALE[2], 0.7 * k * (1 - u)); }
      const F = foesNear(o.x, o.y, o.radius || 12, 6); for (let j = 0; j < F.length; j++) { const a = F[j], ay = floorY(a.x, a.y); for (let i = 0; i < 3; i++) { const u = ((age * 0.05 + i / 3 + j * 0.2) % 1); drop(a.x + (i - 1) * 0.18, ay + 0.75 - 0.6 * u, a.y + 0.1 * (i - 1), 0.09, PALE, 0.9 * k * (1 - u)); } flat(DISCF, a.x, ay, a.y, 0.45, WATER[0], WATER[1], WATER[2], 0.35 * k); }
    } };
  // RAIN DANCER: a ring of drops spinning down round the soaked enemy, a flash
  STRIDER.fx.raindance = { pre(e) { return e.type === 'raindance'; }, claim(e, f) { return e.by === f; }, span: 30,
    draw(m, age, f0, b) { const o = m.o, a = o.on && !o.on.dead ? o.on : o, X = a.x, Z = a.y, Yf = floorY(X, Z); if (age > 28) return; const u = age / 28;
      for (let i = 0; i < (low() ? 6 : 10); i++) { const an = i / 10 * TAU + age * 0.2, rr = 0.55 - 0.15 * u; drop(X + Math.cos(an) * rr, Yf + 1.1 - 0.9 * u, Z + Math.sin(an) * rr, 0.11, i % 2 ? WATER : PALE, 0.95 * (1 - u * 0.6)); glint(X + Math.cos(an) * rr, Yf + 1.15 - 0.9 * u, Z + Math.sin(an) * rr, 0.18, 0.7 * (1 - u)); }
      if (age < 10) glow(X, Yf + 0.5, Z, 0.7, WATER, 0.7 * (1 - age / 10)); flat(RINGF, X, Yf, Z, 0.3 + 0.5 * u, WATER[0], WATER[1], WATER[2], 0.8 * (1 - u)); } };
  { const body0 = STRIDER.body; STRIDER.body = function (f, b, f0) { const rs = curOf(f, 'rainstorm');
      if (rs && !(f._shotWind > 0) && !(f._shotFiredAt !== undefined && f0 - f._shotFiredAt < 14)) { const a = rs.now, k = ease(clamp(a / 16, 0, 1)); bmReset(); BM.up = 0.14 * k; BM.roll = 0.05 * Math.sin(a * 0.1) * k; BM.pitch = -0.05 * k; bmApply(b); return; }
      body0(f, b, f0); }; }

  // PRESSURE JET: a thick jet from its crystal, a big burst on the enemy
  POD.fx.pressurejet = { pre(e) { return e.type === 'pressurejet'; }, claim(e, f) { return e.by === f; }, span: 36,
    begin(m) { if (m.data) return; const o = m.o, tx = o.tx === undefined ? o.x + 1 : o.tx, ty = o.ty === undefined ? o.y : o.ty, dx = tx - o.x, dz = ty - o.y, L = Math.hypot(dx, dz) || 1; m.data = { tx, tz: ty, dx: dx / L, dz: dz / L }; },
    draw(m, age, f0, b) { const D = m.data, s = m.seed; if (!D || age < 4) return; const a = age - 4, P = gemOf(b, HO), on = m.o.on && !m.o.on.dead ? m.o.on : null, TX = on ? on.x : D.tx, TZ = on ? on.y : D.tz, TY = floorY(TX, TZ) + 0.55;
      const reach = clamp(a / 3, 0, 1), tail = clamp((a - 14) / 8, 0, 1); if (tail >= 1 && a > 30) return;
      JA.px = P.x; JA.py = P.y; JA.pz = P.z; JA.tx = TX; JA.ty = TY; JA.tz = TZ;
      if (tail < 1) { BEAM.path(); for (let i = 0; i <= 12; i++) { jetAt(tail + (reach - tail) * i / 12, Q); padd(Q.x, Q.y, Q.z); } stroke(0.2 * (1 - 0.6 * tail), 0.26, WATER, 0.9, 0.9);
        BEAM.path(); for (let i = 0; i <= 12; i++) { jetAt(tail + (reach - tail) * i / 12, Q); padd(Q.x, Q.y + 0.02, Q.z); } stroke(0.07, 0.09, FOAM, 0.95, 0.9);
        for (let i = 0; i < (low() ? 6 : 12); i++) { const kk = tail + (reach - tail) * ((i * 0.37 + a * 0.11) % 1); jetAt(kk, Q); drop(Q.x + (H(i, s, 1) - 0.5) * 0.2, Q.y + (H(i, s, 2) - 0.5) * 0.2, Q.z + (H(i, s, 3) - 0.5) * 0.2, 0.1, PALE, 0.9); }
        if (a < 10) { drop(P.x, P.y, P.z, 0.22, FOAM, 0.85 * (1 - a / 10)); glow(P.x, P.y, P.z, 0.4, PALE, 0.5 * (1 - a / 10)); } }
      if (reach >= 1) { const c = a - 3; burst(TX, TY, TZ, c, s, low() ? 10 : 18, 0.04, 0.95, 0.14); ripple(TX, TZ, c, 1.0, 0.85); if (c < 8) glint(TX, TY + 0.1, TZ, 0.8, 1 - c / 8); if (c < 14) mist(TX, TY, TZ, 0.9, PALE, 0.3 * (1 - c / 14)); }
    } };
  // SONAR PING: rings running out from it, a line to the one it marks, a ring round that one
  POD.fx.sonarping = { pre(e) { return e.type === 'sonarping'; }, claim(e, f) { return e.by === f; }, span: 44,
    draw(m, age, f0, b) { const o = m.o, X = b.holder.position.x, Z = b.holder.position.z, Y = floorY(X, Z), t = o.on && !o.on.dead ? o.on : { x: o.tx, y: o.ty }, R = 6;
      for (let j = 0; j < 3; j++) { const u = (age - j * 7) / 26; if (u < 0 || u > 1) continue; flat(RINGF, X, Y, Z, 0.3 + R * outC(u), PALE[0], PALE[1], PALE[2], 0.85 * (1 - u)); }
      if (age >= 8 && age < 40) { const u = clamp((age - 8) / 8, 0, 1), k = Math.min(1, (40 - age) / 10), TY = floorY(t.x, t.y); BEAM.path(); padd(X, Y + 0.6, Z); padd(lerp(X, t.x, u), lerp(Y + 0.6, TY + 0.6, u), lerp(Z, t.y, u)); stroke(0.03, 0.03, PALE, 0.8 * k, 0.8 * k);
        if (u >= 1) { flat(RINGF, t.x, TY, t.y, 0.55 + 0.08 * Math.sin(age * 0.5), WATER[0], WATER[1], WATER[2], 0.95 * k); flat(GLOWF, t.x, TY, t.y, 0.9, WATER[0], WATER[1], WATER[2], 0.6 * k); glint(t.x, TY + 1.0, t.y, 0.5, k * (0.6 + 0.4 * Math.sin(age * 0.6))); } }
    } };
  // BUBBLE FLOOD: a pale flooded disc, bubbles rising all over it
  POD.fx.bubbleflood = { pre(e) { return e.type === 'bubbleflood'; }, claim(e, f) { return e.by === f; }, span(m) { return m.age + 20; },
    begin(m) { if (!m.data) m.data = { x: m.o.x, z: m.o.y }; },
    draw(m, age, f0, b) { const o = m.o, D = m.data, s = m.seed, X = D.x, Z = D.z, Y = floorY(X, Z), R = o.radius || 3.5, k = Math.min(1, age / 12, Math.max(0, o.life || 0) / 20), r = R * outC(clamp(age / 20, 0, 1)); if (k <= 0 || r < 0.05) return;
      flat(DISCF, X, Y, Z, r, PALE[0], PALE[1], PALE[2], 0.45 * k); flat(RINGF, X, Y + 0.01, Z, r, FOAM[0], FOAM[1], FOAM[2], 0.85 * k);
      const n = low() ? 22 : 44; for (let i = 0; i < n; i++) { const an = H(i, s, 1) * TAU, rr = r * Math.sqrt(H(i, s, 2)), u = ((age * (0.008 + 0.006 * H(i, s, 3)) + H(i, s, 4)) % 1), x = X + Math.cos(an) * rr + Math.sin(age * 0.05 + i) * 0.05, z = Z + Math.sin(an) * rr;
        drop(x, floorY(x, z) + 0.1 + 1.4 * u, z, (0.1 + 0.16 * H(i, s, 5)) * (0.6 + 0.6 * u), i % 4 ? PALE : FOAM, 0.85 * k * (1 - u * u)); }
      for (let i = 0; i < (low() ? 4 : 8); i++) { const an = H(i, s, 6) * TAU + age * 0.01, rr = r * Math.sqrt(H(i, s, 7)), tw = Math.pow(Math.max(0, Math.sin(age * 0.13 + i * 2.1)), 4); if (tw > 0.02) glint(X + Math.cos(an) * rr, Y + 0.3 + 0.9 * H(i, s, 8), Z + Math.sin(an) * rr, 0.25, tw * k); }
      const F = foesNear(X, Z, R, 6); for (let j = 0; j < F.length; j++) { const a = F[j], ay = floorY(a.x, a.y); for (let i = 0; i < 3; i++) { const u = ((age * 0.03 + i / 3 + j * 0.17) % 1), an = i * 2.1 + j; drop(a.x + Math.cos(an) * 0.3, ay + 0.2 + 0.9 * u, a.y + Math.sin(an) * 0.3, 0.13 + 0.08 * u, FOAM, 0.9 * k * (1 - u)); } }
    } };
  { const body0 = POD.body; POD.body = function (f, b, f0) { const pj = curOf(f, 'pressurejet'), bf = curOf(f, 'bubbleflood'), sp = curOf(f, 'sonarping');
      if (pj && pj.now < 34) { bmReset(); tipOf(pj.now, 22, 0.22); bmApply(b); return; }
      if (sp && sp.now < 14) { bmReset(); const k = Math.sin(sp.now / 14 * PI); BM.pitch = -0.1 * k; BM.sx = BM.sz = 1 + 0.06 * k; bmApply(b); return; }
      if (bf && !curOf(f, 'waterjet')) { bmReset(); const k = ease(clamp(bf.now / 16, 0, 1)); BM.up = 0.18 * k + 0.04 * Math.sin(bf.now * 0.08) * k; BM.roll = 0.04 * Math.sin(bf.now * 0.06) * k; bmApply(b); return; }
      body0(f, b, f0); }; }
  return { hydrastone: HYDRA, tidestrider: STRIDER, divepod: POD };
}
