// THE GROUND LINE'S EVERYDAY ATTACKS IN 3D (view3d/attacks_ground.js; docs/GROUND-LINE.md §5.2, stage 2; docs/VIEW-3D.md §4.7). The owner, 2026-12-11: "Start building". The three ground forms'
// everyday attacks, each its body's motion and its effect, in the registry of view3d/attacks.js, from the kit there (puffs and haze, flats on the floor, solids), and each form's RESTING MOTION,
// which runs on the view's own clock. EVERY LOOK AND NUMBER HERE IS THE AGENT'S, PROVISIONAL: the owner sees pictures before any is final.
// What each draws follows the game's own state and effects (their places and timing; js/elements.js ELEMENT_ATTACKS.ground, js/npc.js the Mages' shot, js/evolution.js gravelBurst); nothing of
// the game's is written.
//   THE CLOCK    the approved models move slowly at rest (the worm "Sways, feeling the air"; ADOBE's "Bricks keep shifting"; the feelers "Twitch and test"), slower than a sheet's one-second
//                idle loop can hold. Each model takes the view's clock, in seconds, as `ts` (design/evolutions/forms44.js); it is given here, every frame its body is shown.
//   DUSTJAW      BITE (the game's 'dustbite' at the enemy, and the ground 'impact' with it; the owner: "Lunges and bites"): over its attack it straightens, stretches forward over the enemy and
//                opens its mouth (the model's own action, played smoothly), and comes back. Where it bites: dirt shaken loose, a puff of dust, a few clods thrown off and falling, a crack
//                ring on the floor.
//   ADOBE        GRAVEL (its shot, kind 'gravel', and the game's 'gravelburst' where it lands; the owner: "Brick erupts where it is aimed", "It's gravel for regular and elemental"): over
//                the wind-up its brick slides out and its light swells (the model's own action), and settles back as the shot goes. NOTHING FLIES: the shot is drawn as a tremor running
//                along the floor (a small hump of dust, a pebble or two hopping). Where it lands the ground cracks, its light shows from below for a moment, and grey gravel bursts up in
//                a fountain under the enemy and falls back, dust at its foot.
//   DUST FEELER  RUBBLE BLAST (the game's 'rubbleblast' from it to the enemy, and the ground 'impact'; the owner: "A small rubble blast"): its feelers dip forward and its mounds heave (the
//                model's own action); a puff of dust at its mounds, and chunks of rubble thrown in a low arc to the enemy, scattering off it, dust where they land.
// In scope (dist/view3d.js): T. Called once by view3dAttacks (view3d/attacks.js) with its kit K (after the other lines); returns the three forms' entries.
function view3dGroundForms(K) {
  const { TAU, clamp, ease, outC, lerp, H, low, floorY, put, FIRE, SMOKE, solid, flat, RINGF, CAP, solidKind } = K;
  if (!solidKind || !solid || !flat || !RINGF || !SMOKE || !FIRE) throw new Error('the ground line needs the kit\'s solids, flats, haze and glow');
  const PI = Math.PI;
  // ── THE COLOURS (as the screen shows them): the dirt #b9925e, its dark, the pale dust, the gravel's greys, ADOBE's light #ffdf9a ──
  const DIRT = [0.73, 0.57, 0.37], DARK = [0.36, 0.28, 0.2], DUSTC = [0.86, 0.78, 0.65], GREY = [0.62, 0.62, 0.6], GREYD = [0.42, 0.42, 0.41], LIGHT = [1, 0.87, 0.6];
  // a chip of earth or stone: a lumpy little solid (its own kind: one draw for them all, none when there are none), with the look's ink line
  const CHIPS = (() => { const g = new T.IcosahedronGeometry(0.5, 0), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 0.78 + 0.44 * H(Math.round(x * 7), Math.round(y * 7), Math.round(z * 7)); P.setXYZ(i, x * k, y * k * 0.8 + 0.5, z * k); }
    return solidKind('groundchip', g, (CAP && CAP.chip) || 48, () => 0, true); })();
  // one chip, s across, its middle at (x, y, z), tumbling by tm
  const chip = (x, y, z, s, tm, c) => solid(CHIPS, x, y - s * 0.5, z, Math.sin(tm * 1.3) * 0.7, 1, Math.cos(tm * 0.9) * 0.7, tm, s, s, c[0], c[1], c[2], 0, 0, 0);
  const dust = (x, y, z, s, c, a) => put(SMOKE, x, y, z, c[0], c[1], c[2], a, s);     // (a round puff of dust with a darker rim)
  const haze = (x, y, z, s, c, a) => put(SMOKE, x, y, z, c[0], c[1], c[2], a, -s);    // (a soft haze)
  const glow = (x, y, z, s, c, a) => put(FIRE, x, y, z, c[0], c[1], c[2], a, -s);
  // THE CLOCK: the view's time, in seconds, given to the model (the first time, posed again at once so it does not start in its loop's pose)
  const clock = (b, f0) => { const B = b.B, first = B.ts === undefined; B.ts = f0 / 60; if (first && B.update) { B.update(B.lt || 0, B.la || 0); for (const o of b.hidden) o.visible = false; } };
  // the model's own action, k of it (0 to 1), in place of the sheet column's step
  const act = (b, k) => { b.B.update(b.B.lt || 0, k); for (const o of b.hidden) o.visible = false; };
  // its attack's swing, smooth: up and back over the game's attack animation (the same curve the sheet's eight action frames step through)
  const swing = f => f.state === 'attack' ? Math.sin(clamp(f.attackAnim || 0, 0, PI)) : -1;
  // the ground hit where it lands (js/elements.js ELEMENT_ATTACKS.ground): a crack ring spreading on the floor (the bite and the blast draw the rest)
  const isGroundHit = e => e.type === 'impact' && e.color === '#b9925e' && Math.abs((e.radius || 0) - 0.65) < 1e-6;
  const hitBy = (e, f) => f.state === 'attack' && (f.attackAnim || 0) < 1.2 && Math.hypot(e.x - f.x, e.y - f.y) < 3.2;
  const IMPACT = { pre(e) { return isGroundHit(e); }, find(e, f) { return isGroundHit(e) && hitBy(e, f); }, claim() { return true; }, span: 20,
    draw(m, age) { const X = m.x, Z = m.y, g = age - 5; if (g < 0 || g > 13) return; const u = g / 13; flat(RINGF, X, floorY(X, Z), Z, 0.18 + 0.5 * outC(u), DARK[0], DARK[1], DARK[2], 0.65 * (1 - u)); } };

  // ════════ DUSTJAW (id dustjaw) ════════
  const JAW = {
    // ITS BODY. BITE: over the attack's 18 frames it lunges (straightens, stretches forward, its mouth opening) and comes back; it stays in its ring of rubble (nothing tilts or lifts it).
    body(f, b, f0) { clock(b, f0); const k = swing(f); if (k >= 0) act(b, k); },
    fx: {
      // BITE, where it clamps on (the jaws are there about 6 frames in): dust shaken up, clods of dirt thrown off and falling
      dustbite: { pre(e) { return e.type === 'dustbite'; }, claim(e, f) { return e.by === f; }, span: 28,
        draw(m, age) { const s = m.seed, X = m.x, Z = m.y, Yf = floorY(X, Z), g = age - 6; if (g < 0) return;
          if (g < 14) { const u = g / 14, n = low() ? 3 : 5; for (let i = 0; i < n; i++) { const an = H(i, s, 1) * TAU, d = 0.1 + 0.32 * outC(u) * (0.5 + 0.5 * H(i, s, 2)); dust(X + Math.cos(an) * d, Yf + 0.2 + 0.22 * u + 0.12 * H(i, s, 3), Z + Math.sin(an) * d, 0.2 + 0.2 * u, DUSTC, 0.8 * (1 - u)); } }
          if (g < 20) { const n = low() ? 4 : 7; for (let i = 0; i < n; i++) { const an = H(i, s, 4) * TAU, v = 0.012 + 0.02 * H(i, s, 5), y = Yf + 0.34 + (0.03 + 0.035 * H(i, s, 6)) * g - 0.0046 * g * g; if (y < Yf + 0.02) continue;
              chip(X + Math.cos(an) * (0.1 + v * g), y, Z + Math.sin(an) * (0.1 + v * g), 0.07 + 0.05 * H(i, s, 7), g * 0.35 + i * 1.9, i % 2 ? DIRT : DARK); } } } },
      impact: IMPACT,
    },
  };

  // ════════ ADOBE (id adobe) ════════
  const ADO = {
    // ITS BODY. GRAVEL (js/npc.js MAGE_SHOT_WINDUP, 12 frames rooted, f._shotWind of f._shotWind0; then the shot goes, f._shotFiredAt): over the wind-up its brick slides out and its light
    // swells; as the shot goes they settle back over 16 frames.
    body(f, b, f0) { clock(b, f0); const sa = f._shotFiredAt !== undefined ? f0 - f._shotFiredAt : -1;
      if (f._shotWind > 0 && f._shotWind0 > 0) act(b, ease(clamp((f._shotWind0 - f._shotWind) / f._shotWind0, 0, 1)));
      else if (sa >= 0 && sa < 16) act(b, 1 - ease(sa / 16)); },
    fx: {
      // where its shot lands: the ground cracks, its light from below for a moment, grey gravel bursts up under the enemy and falls back, dust at its foot
      gravelburst: { pre(e) { return e.type === 'gravelburst'; }, claim(e, f) { return e.by === f; }, span: 34,
        draw(m, age) { const s = m.seed, X = m.x, Z = m.y, Yf = floorY(X, Z), g = age, n = low() ? 7 : 13;
          if (g < 14) { const u = g / 14; flat(RINGF, X, Yf, Z, 0.16 + 0.55 * outC(u), DARK[0], DARK[1], DARK[2], 0.75 * (1 - u)); }
          if (g < 8) glow(X, Yf + 0.1, Z, 0.55 * (1 - g / 8) + 0.12, LIGHT, 0.6 * (1 - g / 8));
          for (let i = 0; i < n; i++) { const t = g - H(i, s, 4) * 3; if (t < 0) continue; const an = H(i, s, 1) * TAU, v = 0.005 + 0.015 * H(i, s, 2), y = Yf + 0.03 + (0.06 + 0.045 * H(i, s, 3)) * t - 0.0035 * t * t; if (y < Yf + 0.01) continue;
            chip(X + Math.cos(an) * (0.07 + v * t), y, Z + Math.sin(an) * (0.07 + v * t), 0.06 + 0.06 * H(i, s, 5), t * 0.45 + i * 1.7, i % 3 === 0 ? GREYD : GREY); }
          if (g < 18) { const u = g / 18, nd = low() ? 3 : 5; for (let i = 0; i < nd; i++) { const an = H(i, s, 6) * TAU, d = 0.1 + 0.36 * outC(u); dust(X + Math.cos(an) * d, Yf + 0.1 + 0.2 * u, Z + Math.sin(an) * d, 0.2 + 0.22 * u, DUSTC, 0.75 * (1 - u)); } } } },
    },
    shots: {
      // GRAVEL on its way: nothing flies; a tremor runs along the floor to where it is aimed (a small hump of dust, a pebble or two hopping). Where it lands: 'gravelburst', above
      gravel: { span(m) { return m.age; },
        draw(m, age) { if (m.gone) return; const p = m.o, s = m.seed, X = m.x, Z = m.y, Yf = floorY(X, Z), vx = p.vx || 0, vz = p.vy || 0, sp = Math.hypot(vx, vz) || 1, ux = vx / sp, uz = vz / sp;
          dust(X, Yf + 0.07, Z, 0.2, DUSTC, 0.8); haze(X, Yf + 0.12, Z, 0.4, DUSTC, 0.35);
          for (let i = 1; i <= (low() ? 2 : 3); i++) dust(X - ux * 0.14 * i, Yf + 0.05, Z - uz * 0.14 * i, 0.17 - 0.035 * i, DUSTC, 0.6 - 0.15 * i);
          for (let i = 0; i < 2; i++) { const h = Math.abs(Math.sin(age * 0.8 + i * 1.9)); chip(X - ux * 0.06 * i + uz * (i - 0.5) * 0.12, Yf + 0.04 + 0.09 * h, Z - uz * 0.06 * i - ux * (i - 0.5) * 0.12, 0.05, age * 0.5 + i, i ? GREY : GREYD); } } },
    },
  };

  // ════════ DUST FEELER (id dustfeeler) ════════
  const FLY = 7;   // (frames a chunk of rubble is in the air)
  const FEEL = {
    // ITS BODY. RUBBLE BLAST: over the attack's 18 frames its feelers dip forward and its mounds heave, and come back
    body(f, b, f0) { clock(b, f0); const k = swing(f); if (k >= 0) act(b, k); },
    fx: {
      // RUBBLE BLAST: a puff of dust at its mounds; chunks of rubble thrown in a low arc to the enemy, one after another, scattering off it; dust where they land
      rubbleblast: { pre(e) { return e.type === 'rubbleblast'; }, claim(e, f) { return e.by === f; }, span: 30,
        begin(m) { if (m.data) return; const o = m.o; m.data = { x: o.x, z: o.y, tx: o.tx === undefined ? o.x : o.tx, tz: o.ty === undefined ? o.y : o.ty }; },
        draw(m, age) { const D = m.data, s = m.seed; if (!D) return; const dx = D.tx - D.x, dz = D.tz - D.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, Y0 = floorY(D.x, D.z), Y1 = floorY(D.tx, D.tz), n = low() ? 4 : 7;
          const sx = D.x + ux * 0.28, sz = D.z + uz * 0.28;
          if (age < 10) { const u = age / 10; for (let i = 0; i < 3; i++) dust(sx + (H(i, s, 1) - 0.5) * 0.3, Y0 + 0.14 + 0.24 * u, sz + (H(i, s, 2) - 0.5) * 0.3, 0.2 + 0.22 * u, DUSTC, 0.75 * (1 - u)); }
          for (let i = 0; i < n; i++) { const t = age - i * 0.55; if (t < 0) continue; const side = (H(i, s, 3) - 0.5) * 0.5, size = 0.08 + 0.07 * H(i, s, 4), c = i % 3 ? DIRT : DARK;
            if (t <= FLY) { const u = t / FLY, w = side * (1 - u); chip(lerp(sx, D.tx, u) - uz * w, lerp(Y0 + 0.2, Y1 + 0.32, u) + (0.3 + 0.25 * H(i, s, 5)) * Math.sin(PI * u), lerp(sz, D.tz, u) + ux * w, size, t * 0.6 + i * 2.3, c); continue; }
            const g = t - FLY, an = H(i, s, 6) * TAU, y = Y1 + 0.32 + 0.03 * g - 0.006 * g * g; if (g < 12 && y > Y1 + 0.02) chip(D.tx + Math.cos(an) * 0.03 * g, y, D.tz + Math.sin(an) * 0.03 * g, size * 0.8, t * 0.6 + i * 2.3, c);
            if (g < 9 && i % 2 === 0) dust(D.tx + Math.cos(an) * 0.12, Y1 + 0.26 + 0.02 * g, D.tz + Math.sin(an) * 0.12, 0.18 + 0.03 * g, DUSTC, 0.7 * (1 - g / 9)); } } },
      impact: IMPACT,
    },
  };
  return { dustjaw: JAW, adobe: ADO, dustfeeler: FEEL };
}
