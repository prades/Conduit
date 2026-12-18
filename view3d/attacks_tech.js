// THE TECHNICIANS' NEW SECONDARIES IN 3D (view3d/attacks_tech.js; docs/EFFECTS.md §3c, docs/TECHNICIAN-SECONDARIES.md). The owner, 2026-12-11: "The secondary have animations"; asked how,
// chose "Reuse + new": BLADE ROLL plays the Hammer Slug's roll and THERMAL VENT the Thermite Burrower's vent (their own entries draw them: view3d/attacks_core.js bladeroll, view3d/attacks_fire.js
// magmavent), and the other six get new looks here, each added to its Technician's own entry in the registry (view3d/attacks.js FORMS): drawn while that body is the view's, claimed then (the
// 2D left out), and a fault in one turns that form's attacks to the 2D, as any entry's does. The game makes them (js/techsecond.js _tsFx) and holds them while their zones last; here they are only
// drawn, from the game's own effect and its zone (read, never written). The looks are the agent's, PROVISIONAL, for the owner to approve:
//   TOXIC THREAD  (blightspider: tsthread)  a blob of green goo lobbed from the spider along its line to the enemy, dripping, and a splat on it; its trail a puddle of goo on each hex it passed
//                                           over, bubbling, while the trail lasts
//   ION ORB       (hovershell: tsorb)       a ball of yellow light rising out of its hex and hovering, bobbing and crackling, its reach a faint ring on the floor; a burst of sparks when it pops
//                                           (an enemy's fizzle the bigger), a fading crackle when its turns run out
//   GLACIER WALL  (igloo: tswall)           a cluster of ice crystals bursting up out of the floor on each of its hexes, frost round its foot; bluer and shorter as it is struck, shattering into
//                                           shards and snow when a hex breaks, sinking when its turns run out
//   PHASE FIELD   (gooproxy: tsfield)       a purple shimmer over its hexes: each hex a faint violet that pulses in turn, a ring of light round it, ripples running out from its middle, motes
//                                           drifting slowly up and strands of light wavering up through it
//   TAPROOT       (coralcrab: tsroot)       roots bursting up out of the floor round the enemy and curling in over it, earth thrown up, held while it is ROOTED and swaying, sinking as it is freed
//   MURK          (divepod: tsmurk)         a dark cloud low over its hexes: the flux line's 3D clouds (view3d/attacks_flux.js CLOUDS) in a deep ink blue, billowing in from its middle and
//                                           turning slowly, a dark stain on the floor under it, wisps of haze; soft haze where the flux line was not made
// CHEAP: the kit's pools and solids (made once; no allocation in a frame but a memo's data when an effect is first seen), a handful of points a hex; LOW graphics halves them as the kit does.
// In scope (dist/view3d.js): T. K: the registry's kit (view3d/attacks.js KIT); FORMS: its entries, by form.
function view3dTechMoves(K, FORMS) {
  const { TAU, clamp, ease, outC, lerp, H, low, floorY, put, PUFF, GLINT, FIRE, SMOKE, solid, solidKind, BLOBS, flat, RINGF, DISCF, GLOWF, crystal, CAP } = K;
  const B = K.beam || null, CLOUD = K.clouds || null, PI = Math.PI;   // (the flux line's strands of light and 3D clouds: none when that line was not made)
  const glow = (x, y, z, s, c, a) => put(FIRE, x, y, z, c[0], c[1], c[2], a, -s);                                       // (a round glowing blob)
  const haze = (x, y, z, s, c, a) => put(SMOKE, x, y, z, c[0], c[1], c[2], a, -s);                                      // (a soft haze)
  const lump = (x, y, z, s, c, a) => put(SMOKE, x, Math.max(y, floorY(x, z) + s * 0.4), z, c[0], c[1], c[2], a, s);   // (a lump with a darker rim, never half in the floor)
  const glint = (x, y, z, s, c, a) => put(GLINT, x, y, z, c[0], c[1], c[2], a, s);
  const mote = (x, y, z, s, c, a) => put(PUFF, x, y, z, c[0], c[1], c[2], a, -s);                                       // (a soft mote with no rim)
  // its zone over (the game fades it: its life down to 24): frames since, else -1; how much of it shows (grown in over `grow` frames, and faded out with the game's)
  const ended = o => !o._tsHeld && (o.life || 0) <= 24 ? 24 - Math.max(0, o.life || 0) : -1;
  const fadeOf = o => clamp((o.life || 0) / 20, 0, 1);
  const own = { claim(e, f) { return e.by === f; }, span(m) { return m.age + 1; }, bodyless: true };   // (drawn while the game has it, its maker's body seen or out of sight for a moment)
  const hexY = hx => { const Y = []; for (let i = 0; i < hx.length; i++) Y.push(floorY(hx[i][0], hx[i][1])); return Y; };

  // ── TOXIC THREAD (the Blight Spider; the toxic line's colours) ──
  const TOX = [0.4, 1.0, 0.4], LIME = [0.49, 1.0, 0.29], GOO = [0.31, 0.76, 0.16], DEEP = [0.12, 0.42, 0.08], PALEG = [0.78, 1.0, 0.6];
  const thread = Object.assign({}, own, {
    draw(m, age, f0) { const o = m.o, s = m.seed, fly = o.fly || 12;
      if (!m.data) { const hx = o.hexes || [], L = Math.hypot(o.x - o.x0, o.y - o.y0) || 1; m.data = { x0: o.x0, z0: o.y0, y0: floorY(o.x0, o.y0), tx: o.x, tz: o.y, ty: floorY(o.x, o.y), hx, Y: hexY(hx), at: hx.map(c => clamp(Math.hypot(c[0] - o.x0, c[1] - o.y0) / L, 0, 1)) }; }
      const D = m.data, fade = o._tsHeld ? 1 : fadeOf(o), arc = (u, P) => { P.x = lerp(D.x0, D.tx, u); P.z = lerp(D.z0, D.tz, u); P.y = lerp(D.y0 + 0.45, D.ty + 0.35, u) + Math.sin(u * PI) * 0.7; return P; };
      // the lob: a blob of goo arcing along its line, swelling and wobbling, drips falling off it
      if (age < fly) { const u = age / fly, P = arc(u, PA); lump(P.x, P.y, P.z, 0.22 + 0.03 * Math.sin(age * 1.3), LIME, 0.95); glow(P.x, P.y, P.z, 0.34, TOX, 0.45);
        for (let i = 1; i <= (low() ? 2 : 4); i++) { const Q = arc(Math.max(0, u - i * 0.06), PB); lump(Q.x, Q.y - 0.04 * i, Q.z, 0.13 - 0.02 * i, i % 2 ? GOO : LIME, 0.85 - 0.14 * i); } }
      // the splat on the enemy: a flash, lumps of goo thrown out and falling, a splash on the floor
      const g = age - fly; if (g >= 0 && g < 30) { const X = D.tx, Z = D.tz, Yf = D.ty, k = clamp(1 - (g - 14) / 16, 0, 1);
        if (g < 5) glow(X, Yf + 0.4, Z, 0.5 * (1 - g / 5) + 0.15, PALEG, 1 - g / 5);
        for (let i = 0; i < (low() ? 5 : 10); i++) { const an = (i + H(i, s, 1)) / 10 * TAU, v = 0.025 + 0.02 * H(i, s, 2), t = Math.min(g, 22), y = Yf + 0.35 + (0.04 + 0.02 * H(i, s, 3)) * t - 0.004 * t * t;
          lump(X + Math.cos(an) * v * t, y, Z + Math.sin(an) * v * t, (0.08 + 0.05 * H(i, s, 4)) * (0.5 + 0.5 * k), i % 3 ? GOO : LIME, Math.min(0.95, 2 * k)); }
        flat(DISCF, X, Yf, Z, 0.2 + 0.35 * outC(clamp(g / 8, 0, 1)), GOO[0], GOO[1], GOO[2], 0.5 * k); flat(RINGF, X, Yf, Z, 0.25 + 0.5 * outC(clamp(g / 12, 0, 1)), TOX[0], TOX[1], TOX[2], 0.7 * (1 - clamp(g / 16, 0, 1))); }
      // the trail: a puddle on each hex it passed over, laid as the blob goes by, bubbling while it lasts
      for (let i = 0; i < D.hx.length; i++) { const k = Math.min(clamp((age / fly - D.at[i]) * 4, 0, 1), fade); if (k <= 0) continue; const X = D.hx[i][0], Z = D.hx[i][1], Yf = D.Y[i];
        flat(DISCF, X, Yf, Z, 0.4 * (0.6 + 0.4 * k), DEEP[0], DEEP[1], DEEP[2], 0.55 * k); flat(GLOWF, X, Yf, Z, 0.48, TOX[0], TOX[1], TOX[2], (0.22 + 0.06 * Math.sin(f0 * 0.07 + i)) * k);
        for (let j = 0; j < 3; j++) { const an = j / 3 * TAU + H(i, s, j + 5) * 1.5, r = 0.14 + 0.12 * H(j, s, i + 9); lump(X + Math.cos(an) * r, Yf, Z + Math.sin(an) * r, (0.09 + 0.04 * H(j, s, i + 11)) * k * (1 + 0.08 * Math.sin(f0 * 0.11 + j * 2 + i)), j % 2 ? GOO : DEEP, 0.9 * k); }
        for (let j = 0; j < (low() ? 1 : 2); j++) { const q = (f0 * 0.018 + H(i, s, j + 20)) % 1, an = H(i, s, j + 22) * TAU + Math.floor(f0 * 0.018 + H(i, s, j + 20)), r = 0.2 * H(i, s, j + 24), bx = X + Math.cos(an) * r, bz = Z + Math.sin(an) * r;
          if (q < 0.8) lump(bx, Yf + 0.04 + 0.1 * q, bz, (0.04 + 0.06 * q) * k, LIME, 0.85 * k); else glint(bx, Yf + 0.14, bz, 0.16, PALEG, (1 - (q - 0.8) / 0.2) * k); } }
    } });
  const PA = { x: 0, y: 0, z: 0 }, PB = { x: 0, y: 0, z: 0 };

  // ── ION ORB (the Manta Ray, the Hover Shell's form; the electric line's colours) ──
  const YEL = [1.0, 0.93, 0.2], PALEY = [1.0, 0.95, 0.48], HOT = [1.0, 1.0, 0.9];
  const orb = Object.assign({}, own, {
    draw(m, age, f0) { const o = m.o, s = m.seed; if (!m.data) m.data = { Yf: floorY(o.x, o.y) };
      const X = o.x, Z = o.y, Yf = m.data.Yf, end = ended(o), bob = 0.06 * Math.sin(f0 * 0.08 + s), up = outC(clamp(age / 12, 0, 1)), Y = lerp(Yf + 0.08, Yf + 0.62 + bob, up), near = (o.near || 1) + 0.5;
      if (end < 0) {
        // the orb: a halo, its body, a white-hot heart, a twinkle; its glow on the floor and its reach a faint ring
        if (age < 8) glow(X, Yf + 0.1, Z, 0.6 * (1 - age / 8) + 0.1, PALEY, 1 - age / 8);   // (the flash as it is put down)
        const pul = 1 + 0.06 * Math.sin(f0 * 0.21 + s); if (BLOBS) solid(BLOBS, X, Y, Z, 0, 1, 0, f0 * 0.04, 0.21 * up * pul, 0.21 * up * pul, 1, 0.92, 0.35, 1.7, 1.5, 0.45);   // (its body: a ball of light, the fire line's glowing blob)
        glow(X, Y, Z, 0.8 * up, YEL, 0.4); glow(X, Y, Z, 0.46 * up, PALEY, 0.75); glow(X, Y, Z, 0.22 * up, HOT, 1); glint(X, Y + 0.03, Z, 0.75 * up, HOT, 0.55 + 0.35 * Math.sin(f0 * 0.27 + s));
        flat(GLOWF, X, Yf, Z, 0.5, YEL[0], YEL[1], YEL[2], (0.3 + 0.08 * Math.sin(f0 * 0.15)) * up); flat(RINGF, X, Yf, Z, near * (0.3 + 0.7 * up), YEL[0], YEL[1], YEL[2], (0.2 + 0.07 * Math.sin(f0 * 0.1)) * up);
        // its crackle: little arcs of light flicking out of it
        for (let i = 0; i < 3; i++) { if ((f0 + i * 4 + s) % 11 > 5) continue; const an = H(Math.floor((f0 + i * 4) / 11), s, i) * TAU, el = (H(i, s, Math.floor(f0 / 11)) - 0.5) * 1.6, r0 = 0.2, r1 = 0.5 + 0.14 * H(i, s, 3);
          const cx = Math.cos(an) * Math.cos(el), cy = Math.sin(el), cz = Math.sin(an) * Math.cos(el);
          if (B) { B.path(); for (let j = 0; j <= 3; j++) { const v = lerp(r0, r1, j / 3), w = j && j < 3 ? (H(j, s, i + f0) - 0.5) * 0.16 : 0; B.padd(X + cx * v + w, Y + cy * v + w, Z + cz * v - w); } B.stroke(0.03, 0.01, PALEY, 0.95 * up, 0.5 * up); }
          else glint(X + cx * r1, Y + cy * r1, Z + cz * r1, 0.14, PALEY, 0.9 * up); }
        // sparks drawn round its reach, slowly (yours by it: a hex more and energy as your turn begins)
        for (let i = 0; i < (low() ? 2 : 4); i++) { const an = i / 4 * TAU + f0 * 0.012 + s; glint(X + Math.cos(an) * near, Yf + 0.08, Z + Math.sin(an) * near, 0.12, YEL, 0.5 * up); }
        return; }
      // its end: popped (o._pop: 1 by one of yours, 2 an enemy's fizzle) a flash, sparks thrown out and falling, a ring; its turns run out, it shrinks with a last crackle
      const u = end / 24, pop = o._pop || 0, big = pop === 2 ? 1.4 : pop ? 1 : 0.6, Yo = Yf + 0.62;
      if (pop) { if (end < 6) glow(X, Yo, Z, (0.45 + 0.45 * end / 6) * big, HOT, 1 - end / 6); flat(RINGF, X, Yf, Z, 0.2 + 0.9 * big * outC(u), YEL[0], YEL[1], YEL[2], 0.8 * (1 - u)); }
      else { glow(X, Yo, Z, 0.26 * (1 - u), PALEY, 0.9 * (1 - u)); glow(X, Yo, Z, 0.42 * (1 - u), YEL, 0.4 * (1 - u)); }
      const n = (low() ? 5 : 10) * (pop ? 1 : 0.5); for (let i = 0; i < n; i++) { const an = H(i, s, 4) * TAU, el = (H(i, s, 5) - 0.3) * 1.2, v = (0.035 + 0.03 * H(i, s, 6)) * big;
        glint(X + Math.cos(an) * Math.cos(el) * v * end, Yo + Math.sin(el) * v * end - 0.0025 * end * end, Z + Math.sin(an) * Math.cos(el) * v * end, 0.17, i % 2 ? PALEY : YEL, 1 - u); }
    } });

  // ── GLACIER WALL (the Igloo Skater; the ice line's crystals) ──
  const SNOWC = [1.0, 1.0, 1.0], ICEP = [0.88, 0.97, 1.0], ICEB = [0.62, 0.84, 1.0], FROSTC = [0.75, 0.92, 1.0];
  const wall = Object.assign({}, own, {
    draw(m, age, f0) { const o = m.o, s = m.seed, Z0 = o._tsZ || null;
      if (!m.data) { const hx = o.hexes || []; m.data = { hx, Y: hexY(hx), br: hx.map(() => -1) }; }
      const D = m.data, end = ended(o), rise = age < 12 ? outC(age / 12) * (1 + 0.12 * Math.sin(age / 12 * PI)) : 1, sink = end < 0 ? 1 : 1 - ease(clamp(end / 20, 0, 1));
      for (let i = 0; i < D.hx.length; i++) { const c = D.hx[i], X = c[0], Z = c[1], Yf = D.Y[i];
        if (D.br[i] < 0 && Z0 && Z0.hexes.indexOf(c) < 0 && end < 0) D.br[i] = f0;   // (its hex broken by the enemies: js/techsecond.js techSecondWallBite)
        if (D.br[i] >= 0) { shatter(X, Yf, Z, f0 - D.br[i], s + i * 7); continue; }
        const hp = Z0 && Z0.hp && o.keys ? clamp((Z0.hp.get(o.keys[i]) || 0) / (o.hp0 || 1), 0, 1) : 1, cr = 1 - hp, up = rise * sink; if (up <= 0.01) continue;
        const tint = (k, P) => { P[0] = lerp(ICEP[0], ICEB[0], k); P[1] = lerp(ICEP[1], ICEB[1], k); P[2] = lerp(ICEP[2], ICEB[2], k); return P; }, T0 = tint(cr * 0.8, TC);
        crystal(X - 0.04, Yf - 0.06, Z + 0.03, 0.05 * Math.sin(s + i), 1, 0.05 * Math.cos(s + i), (1.3 - 0.25 * cr) * up, 0.52, T0[0], T0[1], T0[2]);   // (the two tall ones in its middle)
        crystal(X + 0.1, Yf - 0.06, Z - 0.08, 0.22, 1, -0.16, (0.95 - 0.2 * cr) * up, 0.42, T0[0], T0[1], T0[2]);
        for (let j = 0; j < 7; j++) { const an = (j + 0.5) / 7 * TAU + (H(i, s, j) - 0.5) * 0.5, r = 0.25 + 0.1 * H(j, s, i + 3), lean = 0.22 + 0.28 * H(j, s, i + 5), len = (0.5 + 0.45 * H(j, s, i + 7)) * up * (1 - 0.35 * cr * H(j, s, i + 9)), P = tint(cr * H(j, s, i + 13), TC);
          crystal(X + Math.cos(an) * r, Yf - 0.04, Z + Math.sin(an) * r, Math.cos(an) * lean, 1, Math.sin(an) * lean, len, 0.3 + 0.12 * H(j, s, i + 11), P[0], P[1], P[2]); }
        flat(DISCF, X, Yf, Z, 0.5 * up, FROSTC[0], FROSTC[1], FROSTC[2], 0.35 * up); flat(GLOWF, X, Yf, Z, 0.62, 0.5, 0.84, 1.0, 0.2 * up);   // (frost round its foot, a cold light)
        if (age < 18) for (let j = 0; j < (low() ? 4 : 8); j++) { const an = H(j, s, i + 15) * TAU, v = 0.02 + 0.015 * H(j, s, i + 16), k = 1 - age / 18; mote(X + Math.cos(an) * (0.3 + v * age), Yf + 0.1 + 0.012 * age, Z + Math.sin(an) * (0.3 + v * age), 0.16 + 0.12 * (1 - k), SNOWC, 0.85 * k); }   // (snow thrown up as it bursts out)
        if (cr > 0) for (let j = 0; j < 2; j++) { const q = (f0 * 0.03 + H(i, s, j + 17)) % 1; if (q < 0.25) glint(X + (H(j, s, i + 18) - 0.5) * 0.4, Yf + 0.3 + 0.5 * H(j, s, i + 19), Z + (H(j, s, i + 21) - 0.5) * 0.4, 0.2, ICEP, cr * (1 - q / 0.25)); }   // (glints where it is cracked)
        if (end >= 0 && end < 20) for (let j = 0; j < (low() ? 3 : 5); j++) { const an = H(j, s, i + 23) * TAU; mote(X + Math.cos(an) * 0.35, Yf + 0.1 + 0.02 * end, Z + Math.sin(an) * 0.35, 0.2, SNOWC, 0.6 * (1 - end / 20)); }   // (a puff of snow as it sinks)
      }
    } });
  const TC = [0, 0, 0];
  // a hex of the wall broken: shards of ice thrown out, tumbling and falling, a puff of snow, a flash
  function shatter(X, Yf, Z, a, s) { if (a > 34) return; const n = low() ? 5 : 10, t = Math.min(a, 26), k = a < 16 ? 1 : Math.max(0, 1 - (a - 16) / 18);
    if (a < 5) glow(X, Yf + 0.5, Z, 0.5 * (1 - a / 5) + 0.15, ICEP, 1 - a / 5);
    for (let i = 0; i < n; i++) { const an = (i + H(i, s, 1)) / n * TAU, v = 0.03 + 0.025 * H(i, s, 2), y = Yf + 0.2 + 0.6 * H(i, s, 3) + (0.03 + 0.03 * H(i, s, 4)) * t - 0.0035 * t * t, spin = H(i, s, 5) * TAU + a * 0.3;
      crystal(X + Math.cos(an) * v * t, Math.max(Yf + 0.02, y), Z + Math.sin(an) * v * t, Math.cos(spin), Math.sin(spin) + 0.3, Math.sin(spin * 0.7), (0.24 + 0.14 * H(i, s, 6)) * k, 0.3 * k, ICEP[0], ICEP[1], ICEP[2]); }
    for (let i = 0; i < (low() ? 4 : 8); i++) { const an = H(i, s, 7) * TAU, r = 0.15 + 0.5 * outC(clamp(a / 20, 0, 1)); mote(X + Math.cos(an) * r, Yf + 0.2 + 0.3 * H(i, s, 8), Z + Math.sin(an) * r, 0.22, SNOWC, 0.85 * clamp(1 - a / 30, 0, 1)); } }

  // ── PHASE FIELD (the Goo Proxy; the flux line's colours) ──
  const VIO = [0.6, 0.2, 1.0], VIO2 = [0.73, 0.4, 1.0], PALEV = [0.92, 0.84, 1.0], LILAC = [0.79, 0.65, 1.0];
  const field = Object.assign({}, own, {
    draw(m, age, f0) { const o = m.o, s = m.seed; if (!m.data) { const hx = o.hexes || []; m.data = { Yf: floorY(o.x, o.y), hx, Y: hexY(hx) }; }
      const D = m.data, X = o.x, Z = o.y, Yf = D.Yf, k = Math.min(fadeOf(o), 1), grow = outC(clamp(age / 16, 0, 1)), R = 1.5 * grow;
      if (age < 16) flat(RINGF, X, Yf, Z, 0.2 + 1.4 * grow, PALEV[0], PALEV[1], PALEV[2], 0.9 * (1 - age / 16));   // (it opens out from its middle)
      // each hex a faint violet, pulsing in turn; a ring of light round it; ripples running out from its middle again and again
      for (let i = 0; i < D.hx.length; i++) { const c = D.hx[i], d = Math.hypot(c[0] - X, c[1] - Z), on = clamp(grow * 1.6 - d * 0.6, 0, 1); flat(DISCF, c[0], D.Y[i], c[1], 0.47, VIO[0], VIO[1], VIO[2], (0.12 + 0.08 * Math.sin(f0 * 0.09 - d * 2.2)) * on * k); }
      flat(GLOWF, X, Yf, Z, R * 1.1, VIO[0], VIO[1], VIO[2], 0.3 * k); flat(RINGF, X, Yf, Z, R, LILAC[0], LILAC[1], LILAC[2], (0.45 + 0.15 * Math.sin(f0 * 0.12)) * grow * k);
      for (let j = 0; j < 2; j++) { const q = (f0 * 0.01 + j * 0.5 + H(j, s, 1)) % 1; flat(RINGF, X, Yf, Z, 0.15 + 1.35 * q, PALEV[0], PALEV[1], PALEV[2], 0.32 * Math.sin(q * PI) * grow * k); }
      // motes drifting slowly up through it (everyone in it slowed), a twinkle here and there
      for (let i = 0; i < (low() ? 8 : 16); i++) { const u = (f0 * 0.0035 + H(i, s, 2)) % 1, an = H(i, s, 3) * TAU + f0 * 0.004, r = Math.sqrt(H(i, s, 4)) * 1.35 * grow; mote(X + Math.cos(an) * r, Yf + 0.06 + 1.1 * u, Z + Math.sin(an) * r, 0.06 + 0.03 * H(i, s, 5), i % 3 ? LILAC : PALEV, 0.85 * Math.sin(u * PI) * k); }
      for (let i = 0; i < (low() ? 3 : 6); i++) { const q = (f0 * 0.02 + H(i, s, 6)) % 1; if (q > 0.3) continue; const an = H(i, s, 7) * TAU + Math.floor(f0 * 0.02 + H(i, s, 6)), r = Math.sqrt(H(i, s, 8)) * 1.3 * grow; glint(X + Math.cos(an) * r, Yf + 0.2 + 0.6 * H(i, s, 9), Z + Math.sin(an) * r, 0.18, PALEV, (1 - q / 0.3) * k); }
      // strands of light wavering up through it (its phase)
      if (B) for (let i = 0; i < (low() ? 3 : 6); i++) { const u = (f0 * 0.008 + H(i, s, 10)) % 1, an = H(i, s, 11) * TAU + Math.floor(f0 * 0.008 + H(i, s, 10)) * 2.4, r = Math.sqrt(H(i, s, 12)) * 1.25 * grow, x = X + Math.cos(an) * r, z = Z + Math.sin(an) * r, a = Math.sin(u * PI) * k;
        B.path(); for (let j = 0; j <= 6; j++) { const v = j / 6; B.padd(x + 0.06 * Math.sin(v * 7 + f0 * 0.12 + i), Yf + 0.04 + v * (0.7 + 0.3 * H(i, s, 13)), z + 0.06 * Math.cos(v * 6 + f0 * 0.1 + i)); } B.stroke(0.03, 0.006, VIO2, 0.55 * a, 0); }
    } });

  // ── TAPROOT (the Stonepetal, the Coral Crab's form; the bloom line's colours) ──
  // its roots: a solid of its own, a tapered round segment along +y, its foot at 0 (its own toon shading and ink line, as every solid of the look; its tip a little pink where it glows)
  const ROOTS = (() => { const g = new T.CylinderGeometry(0.34, 0.5, 1, 6, 1, false); g.translate(0, 0.5, 0); return solidKind('techroot', g, CAP.root || 64, (x, y) => y > 0.8 ? 0.45 : 0.04, true); })();
  const BARK = [0.36, 0.24, 0.17], BARK2 = [0.27, 0.17, 0.12], PINK = [1, 0.48, 0.72], EARTH = [0.42, 0.3, 0.2];
  const RP = [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }];
  const root = Object.assign({}, own, {
    draw(m, age, f0) { const o = m.o, s = m.seed, t = o.on && !o.on.dead ? o.on : null; if (!m.data) m.data = { x: t ? t.x : o.x, z: t ? t.y : o.y };
      if (t) { m.data.x = t.x; m.data.z = t.y; }
      { const E = ROOTS.m.geometry.attributes.iEmis; if (E && E !== ROOTS.em) ROOTS.em = E; }   // (an inked kind's glow written to the copy that is drawn: view3d/attacks_flux.js CLOUDS has the finding)
      const X = m.data.x, Z = m.data.z, Yf = floorY(X, Z), end = ended(o), grow = (age < 14 ? outC(age / 14) : 1) * (end < 0 ? 1 : 1 - ease(clamp(end / 20, 0, 1))); if (grow <= 0.01) return;
      const N = low() ? 4 : 6, SEG = 5;
      for (let i = 0; i < N; i++) { const an = (i + 0.3 * H(i, s, 1)) / N * TAU, ca = Math.cos(an), sa = Math.sin(an), sway = 0.05 * Math.sin(f0 * 0.05 + i * 1.7), h = 0.75 + 0.25 * H(i, s, 2), w0 = 0.26 + 0.06 * H(i, s, 3), tw = (H(i, s, 7) - 0.5) * 0.5;
        // its curve: out of the floor a little way off, up beside the enemy and curling in over it (a cubic, grown in along it), a twist to one side
        const P0x = X + ca * 0.62, P0z = Z + sa * 0.62, P1x = X + ca * 0.5 - sa * tw * 0.3, P1z = Z + sa * 0.5 + ca * tw * 0.3, P2x = X + ca * (0.36 + sway) - sa * tw * 0.4, P2z = Z + sa * (0.36 - sway) + ca * tw * 0.4, P3x = X + ca * (0.2 + sway) - sa * tw * 0.2, P3z = Z + sa * (0.2 + sway) + ca * tw * 0.2;
        const at = (u, P) => { const a = 1 - u, b0 = a * a * a, b1 = 3 * a * a * u, b2 = 3 * a * u * u, b3 = u * u * u; P.x = b0 * P0x + b1 * P1x + b2 * P2x + b3 * P3x; P.z = b0 * P0z + b1 * P1z + b2 * P2z + b3 * P3z; P.y = Yf - 0.06 + (b1 * h * 0.75 + b2 * h * 1.2 + b3 * h * 0.95); return P; };
        let prev = at(0, RP[0]); for (let j = 1; j <= SEG; j++) { const u = j / SEG * grow, P = at(u, RP[j % 2 ? 1 : 2]), L = Math.hypot(P.x - prev.x, P.y - prev.y, P.z - prev.z), c = j >= SEG - 1 ? BARK2 : BARK, gl = j === SEG ? 0.9 : 0;
          solid(ROOTS, prev.x, prev.y, prev.z, P.x - prev.x, P.y - prev.y, P.z - prev.z, i + j, L * 1.12, w0 * (1.1 - 0.17 * j), c[0], c[1], c[2], PINK[0] * gl, PINK[1] * gl, PINK[2] * gl);
          const q = RP[0]; q.x = P.x; q.y = P.y; q.z = P.z; prev = q; }
        if (grow > 0.9) glint(prev.x, prev.y + 0.03, prev.z, 0.13, PINK, 0.5 + 0.3 * Math.sin(f0 * 0.09 + i)); }
      flat(DISCF, X, Yf, Z, 0.62 * grow, BARK2[0], BARK2[1], BARK2[2], 0.45 * grow); flat(GLOWF, X, Yf, Z, 0.7, PINK[0], PINK[1], PINK[2], 0.16 * grow);   // (churned earth under it, a pink light)
      if (age < 20) for (let i = 0; i < (low() ? 4 : 8); i++) { const an = H(i, s, 4) * TAU, v = 0.025 + 0.02 * H(i, s, 5), hh = 0.07 * age - 0.0045 * age * age; if (hh < 0) continue; lump(X + Math.cos(an) * (0.5 + v * age), Yf + hh, Z + Math.sin(an) * (0.5 + v * age), 0.08 + 0.04 * H(i, s, 6), EARTH, Math.min(1, (20 - age) / 6)); }   // (earth thrown up as they burst out)
    } });

  // ── MURK (the Divepod; a deep ink blue, MURK's own colour on the floor) ──
  const INK = [0.05, 0.09, 0.14], INK2 = [0.17, 0.25, 0.33], MURKC = [0.23, 0.56, 0.69], TEALD = [0.14, 0.32, 0.4];
  const murk = Object.assign({}, own, {
    draw(m, age, f0) { const o = m.o, s = m.seed; if (!m.data) { const hx = o.hexes || []; m.data = { Yf: floorY(o.x, o.y), hx, Y: hexY(hx) }; }
      const D = m.data, X = o.x, Z = o.y, Yf = D.Yf, k = fadeOf(o), grow = outC(clamp(age / 22, 0, 1)), t = f0;
      if (CLOUD) { const E = CLOUD.m.geometry.attributes.iEmis; if (E && E !== CLOUD.em) CLOUD.em = E; }   // (its glow written to the copy that is drawn, as the flux line does)
      flat(DISCF, X, Yf, Z, 1.55 * grow, INK[0], INK[1], INK[2], 0.5 * k); flat(RINGF, X, Yf, Z, 1.5 * grow, MURKC[0], MURKC[1], MURKC[2], 0.25 * k);   // (the stain under it, its edge)
      // the cloud: a lump over each of its hexes, billowing out from its middle as it opens, low, turning slowly and breathing; dark below, a little light on its top
      for (let i = 0; i < D.hx.length; i++) { const c = D.hx[i], dx = c[0] - X, dz = c[1] - Z, d = Math.hypot(dx, dz), born = clamp(grow * 1.8 - d * 0.5, 0, 1); if (born <= 0) continue;
        const cx = X + dx * (0.55 + 0.45 * born) + 0.08 * Math.sin(t * 0.02 + i), cz = Z + dz * (0.55 + 0.45 * born) + 0.08 * Math.cos(t * 0.017 + i * 1.3), sz = (0.82 + 0.14 * H(i, s, 1)) * outC(born) * (0.96 + 0.05 * Math.sin(t * 0.05 + i * 2)) * (0.4 + 0.6 * k);
        if (CLOUD) { const lit = 0.6 * k; solid(CLOUD, cx, D.Y[i] + 0.18, cz, 0, 1, 0, H(i, s, 2) * TAU + t * 0.003 * (i % 2 ? 1 : -1), sz * 0.7, sz, INK2[0], INK2[1], INK2[2], TEALD[0] * lit, TEALD[1] * lit, TEALD[2] * lit); }
        else { haze(cx, D.Y[i] + 0.4, cz, 0.75 * sz, INK2, 0.75 * k); haze(cx, D.Y[i] + 0.7, cz, 0.55 * sz, INK, 0.6 * k); } }
      // wisps of haze curling off its edge, and a few motes of its colour sinking through it
      for (let i = 0; i < (low() ? 4 : 8); i++) { const u = (t * 0.006 + H(i, s, 3)) % 1, an = H(i, s, 4) * TAU + t * 0.004, r = (1.1 + 0.4 * u) * grow; haze(X + Math.cos(an) * r, Yf + 0.3 + 0.5 * u, Z + Math.sin(an) * r, 0.45 + 0.3 * u, INK2, 0.45 * Math.sin(u * PI) * k); }
      for (let i = 0; i < (low() ? 3 : 6); i++) { const u = (t * 0.01 + H(i, s, 5)) % 1, an = H(i, s, 6) * TAU, r = Math.sqrt(H(i, s, 7)) * 1.2 * grow; mote(X + Math.cos(an) * r, Yf + 1.0 - 0.8 * u, Z + Math.sin(an) * r, 0.05, MURKC, 0.6 * Math.sin(u * PI) * k); }
    } });

  // their entries: each look added to its Technician's (none where that form's line was not made); all at once, so a fault in making them adds none
  const ADD = { blightspider: { tsthread: thread }, hovershell: { tsorb: orb }, igloo: { tswall: wall }, gooproxy: { tsfield: field }, coralcrab: { tsroot: root }, divepod: { tsmurk: murk } };
  for (const id in ADD) if (FORMS[id] && FORMS[id].fx) Object.assign(FORMS[id].fx, ADD[id]);
  return ADD;
}
