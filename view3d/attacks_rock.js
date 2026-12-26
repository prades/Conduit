// THE ROCK LINE'S EVERYDAY ATTACKS IN 3D (view3d/attacks_rock.js; docs/ROCK-LINE.md §7). The owner, 2026-12-26: "Yes, put all three in the test chamber". The three rock forms' everyday attacks, each
// its body's motion and its effect, in the registry of view3d/attacks.js, and each form's RESTING MOTION on the view's own clock (design/evolutions/forms46.js `ts`). EVERY LOOK AND NUMBER HERE IS THE
// AGENT'S, PROVISIONAL. What each draws follows the game's own state and effects (js/elements.js ELEMENT_ATTACKS.rock, js/npc.js the Mages' shot, js/evolution.js evoShotOnHit); nothing of the game's is written.
//   GRINDSTONE   GRINDING CHEW (the game's 'rockchew' at the enemy): it gapes and its teeth run round (the model's own action); chips of stone and sparks ground off the enemy, a puff of dust. As it goes
//                along its mouth keeps working ("chews its way along").
//   CAPSTONE     CRYSTAL BEAM (its shot, kind 'amberbeam', and the game's 'amberburst' where it lands): over the wind-up it leans back and its crystal flares; the shot is drawn as a beam of amber light
//                from the crystal to where the shot is, fading once it has landed; a flash and splinters of light there.
//   AMBERLASH    TONGUE WHIP (the game's 'tonguewhip' at the enemy): its tongue lashes out and sweeps (the model's own action); a jagged amber lash across the enemy, sparks. As it goes along it
//                slithers as a snake does: it glides along an S, always turned the way it goes and leaning into the bend, its tongue tasting ahead (the owner, 2026-12-26: "real slither"; it twisted on
//                the spot as it slid until then: "I don't like [...] how he moves").
// THE SECOND ATTACKS, ABILITIES AND ULTIMATES (js/rockmoves.js; docs/ROCK-LINE.md §8; the owner, 2026-12-26: "Now build their second attacks, abilities and Ultimates"; the looks for the owner to see):
//   GRINDSTONE   BREATHE IN ('rockbreath'): it gapes, dust and grit of the cone stream into its mouth. FEEDING FRENZY ('rockfrenzy'): its body goes along its line chewing, a furrow of dust and chips behind
//                it, each enemy ground as it passes (the game has it at the far end at once; only the drawing travels).
//   CAPSTONE     RING OF STONES ('stonering'): stones circle it, quicker for a moment as they strike. CRYSTAL CHARGES: its crystal glows, more with two. GREAT BEAM ('greatbeam'): one thick beam of amber
//                from the crystal to the end of its line, a flash on each enemy in it.
//   AMBERLASH    TONGUE GRAB ('tonguegrab'): the tongue shoots out, holds on and comes back with whom it holds. JUST A ROCK: the tongue slips in (the model's own `hide`). GIANT SWEEP ('tonguesweep'): one
//                long tongue swept round the half circle, light trailing after it.
// In scope (dist/view3d.js): T. Called once by view3dAttacks (view3d/attacks.js) with its kit K (after the flux line, whose strands of light it uses: K.beam); returns the three forms' entries.
function view3dRockForms(K) {
  const { env, TAU, clamp, outC, lerp, H, low, floorY, put, GLINT, FIRE, SMOKE, solid, flat, RINGF, CAP, solidKind } = K;
  if (!env || !solidKind || !solid || !flat || !RINGF || !SMOKE || !FIRE || !GLINT || !K.beam) throw new Error('the rock line needs the kit\'s solids, flats, haze, glow and strands of light');
  const PI = Math.PI, STONE = [0.6, 0.66, 0.72], STONED = [0.24, 0.28, 0.33], DUSTC = [0.72, 0.76, 0.8], AMBER = [1, 0.5, 0.08], PALE = [1, 0.88, 0.6], DEEP = [0.95, 0.36, 0.02], CORE = [1, 0.78, 0.24];   // (DEEP and CORE: the beam's and the lash's skin and middle, strong enough to read on the lab's pale floor)
  const CHIPS = (() => { const g = new T.IcosahedronGeometry(0.5, 0), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 0.78 + 0.44 * H(Math.round(x * 7), Math.round(y * 7), Math.round(z * 7)); P.setXYZ(i, x * k, y * k * 0.8 + 0.5, z * k); }
    return solidKind('rockchip', g, (CAP && CAP.chip) || 48, () => 0, true); })();
  const chip = (x, y, z, s, tm, c) => solid(CHIPS, x, y - s * 0.5, z, Math.sin(tm * 1.3) * 0.7, 1, Math.cos(tm * 0.9) * 0.7, tm, s, s, c[0], c[1], c[2], 0, 0, 0);
  const dust = (x, y, z, s, a) => put(SMOKE, x, y, z, DUSTC[0], DUSTC[1], DUSTC[2], a, s), glow = (x, y, z, s, c, a) => put(FIRE, x, y, z, c[0], c[1], c[2], a, -s), spark = (x, y, z, s, a) => put(GLINT, x, y, z, PALE[0], PALE[1], PALE[2], a, s);
  // the view's time given to the model, in seconds (the first time, posed again at once); the model's own action, k of it; its attack's swing (as the ground line's)
  const clock = (b, f0) => { const B = b.B, first = B.ts === undefined; B.ts = f0 / 60; if (first && B.update) { B.update(B.lt || 0, B.la || 0); for (const o of b.hidden) o.visible = false; } };
  const act = (b, k) => { b.B.update(b.B.lt || 0, k); for (const o of b.hidden) o.visible = false; };
  const swing = f => f.state === 'attack' ? Math.sin(clamp(f.attackAnim || 0, 0, PI)) : -1;
  // how much it is on its way (0 to 1), eased, from where its body stood the frame before
  const going = b => { const p = b.holder.position, d = b.rkX === undefined ? 0 : Math.hypot(p.x - b.rkX, p.z - b.rkZ); b.rkX = p.x; b.rkZ = p.z; b.rkGo = (b.rkGo || 0) + ((d > 0.004 && d < 1 ? 1 : 0) - (b.rkGo || 0)) * 0.2; return b.rkGo < 0.01 ? 0 : b.rkGo; };
  const mine = { claim(e, f) { return e.by === f; } };

  // a jagged tongue of amber light from (x0, y0, z0) to (x1, y1, z1), as thick as w, k of it showing
  const tongue = (x0, y0, z0, x1, y1, z1, w, k, s, f0) => { const B = K.beam, L = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / L, nz = (x1 - x0) / L, N = Math.max(4, Math.round(L * (low() ? 2.5 : 4)));
    for (const [q, c] of [[1, DEEP], [0.45, CORE]]) { B.path(); for (let i = 0; i <= N; i++) { const u = i / N, e = Math.sin(PI * Math.min(1, u * 1.15)), j = ((i % 2 ? 0.1 : -0.1) + (H(i, s, f0 >> 2) - 0.5) * 0.1) * e; B.padd(lerp(x0, x1, u) + nx * j, lerp(y0, y1, u) + 0.12 * Math.sin(PI * u), lerp(z0, z1, u) + nz * j); } B.stroke(w * q, w * q * 0.6, c, k, k); }
    glow(x1, y1, z1, w * 2.2, AMBER, 0.7 * k); };
  const ease = u => u * u * (3 - 2 * u), RUNF = 30, SWEEPF = 24;   // (frames: the frenzy's run, the sweep's)

  const GRIND = {
    body(f, b, f0) { clock(b, f0); const go = going(b), k = swing(f); if (k >= 0) act(b, k); else if (go > 0) act(b, go * 0.5 * (0.5 + 0.5 * Math.sin(f0 * 0.3))); },
    fx: { rockchew: Object.assign({ pre(e) { return e.type === 'rockchew'; }, span: 30,
      draw(m, age) { const s = m.seed, X = m.x, Z = m.y, Yf = floorY(X, Z), n = low() ? 5 : 10; if (age < 2) return; const a = age - 2;
        if (a < 13) flat(RINGF, X, Yf, Z, 0.2 + 0.45 * outC(a / 13), STONED[0], STONED[1], STONED[2], 0.6 * (1 - a / 13));
        for (let i = 0; i < n; i++) { const g = a - i * 0.7, an = H(i, s, 1) * TAU, v = 0.012 + 0.022 * H(i, s, 2), y = Yf + 0.34 + (0.04 + 0.035 * H(i, s, 3)) * g - 0.0045 * g * g; if (g < 0 || y < Yf + 0.02) continue;   // (ground off it one after another, thrown out and falling)
          chip(X + Math.cos(an) * (0.12 + v * g), y, Z + Math.sin(an) * (0.12 + v * g), 0.07 + 0.06 * H(i, s, 4), g * 0.5 + i * 1.7, i % 3 ? STONE : STONED); }
        if (a < 14) for (let i = 0; i < (low() ? 2 : 5); i++) { const an = H(i, s, 5 + (a >> 2)) * TAU; spark(X + Math.cos(an) * 0.22, Yf + 0.25 + 0.3 * H(i, s, 6 + (a >> 2)), Z + Math.sin(an) * 0.22, 0.2, 0.9 * (1 - a / 14)); }
        if (a < 18) for (let i = 0; i < 3; i++) { const an = H(i, s, 8) * TAU, u = a / 18; dust(X + Math.cos(an) * (0.12 + 0.3 * u), Yf + 0.14 + 0.2 * u, Z + Math.sin(an) * (0.12 + 0.3 * u), 0.2 + 0.2 * u, 0.7 * (1 - u)); } } }, mine),
      rockbreath: Object.assign({ pre(e) { return e.type === 'rockbreath'; }, span: 42,
        draw(m, age, f0, b) { const o = m.o, s = m.seed, X = o.x, Z = o.y, H0 = (o.hexes && o.hexes.length ? o.hexes : o.from) || [], Ym = floorY(X, Z) + 0.45; if (!m.gone) act(b, clamp(age / 5, 0, 1) * clamp((38 - age) / 8, 0, 1)); if (!H0.length) return;
          const n = low() ? 14 : 42; for (let i = 0; i < n; i++) { const t = age - H(i, s, 1) * 20, c = H0[Math.floor(H(i, s, 2) * H0.length) % H0.length]; if (t < 0 || t > 18) continue; const u = t / 18, v = u * u, x0 = c[0] + (H(i, s, 3) - 0.5) * 0.9, z0 = c[1] + (H(i, s, 4) - 0.5) * 0.9, x = lerp(x0, X, v), z = lerp(z0, Z, v), y = lerp(floorY(c[0], c[1]) + 0.08 + 0.3 * H(i, s, 5), Ym, v);   // (off the floor and into its mouth, quicker as it nears)
            if (i % 3 === 0) dust(x, y, z, 0.4 * (1 - 0.5 * v), 0.9 * Math.min(1, u * 4)); else chip(x, y, z, 0.15 * (1 - 0.4 * v), t * 0.5 + i, i % 2 ? STONE : STONED); }
          for (let i = 0; i < 3; i++) { const u = (age / 14 + i / 3) % 1, k = Math.sin(PI * u) * clamp((40 - age) / 10, 0, 1); if (k > 0) flat(RINGF, X, floorY(X, Z), Z, 1.7 * (1 - u) + 0.3, STONED[0], STONED[1], STONED[2], 0.4 * k); } } }, mine),
      rockfrenzy: Object.assign({ pre(e) { return e.type === 'rockfrenzy'; }, span: 60,
        draw(m, age, f0, b) { const o = m.o, s = m.seed, x0 = o.fx, z0 = o.fy, X = o.x, Z = o.y, L = Math.hypot(X - x0, Z - z0), u = ease(clamp(age / RUNF, 0, 1)), hx = lerp(x0, X, u), hz = lerp(z0, Z, u);
          if (!m.gone && !o.still && age < RUNF && b && b.holder) { const h = b.holder; h.position.y += floorY(hx, hz) - floorY(h.position.x, h.position.z); h.position.x = hx; h.position.z = hz; act(b, 0.5 + 0.5 * Math.sin(age * 1.1)); }   // (its body on its way, chewing: this frame's drawing only)
          const n = Math.min(low() ? 14 : 34, Math.round(L * 6)); for (let i = 0; i < n; i++) { const w = i / Math.max(1, n), g = age - RUNF * w * 0.9; if (g < 0 || g > 26 || w > u + 0.02) continue; const x = lerp(x0, X, w), z = lerp(z0, Z, w), Yf = floorY(x, z), an = H(i, s, 1) * TAU, v = 0.01 + 0.02 * H(i, s, 2), y = Yf + 0.1 + (0.06 + 0.04 * H(i, s, 3)) * g - 0.0045 * g * g;
            dust(x + Math.cos(an) * 0.2, Yf + 0.16 + 0.016 * g, z + Math.sin(an) * 0.2, 0.3 + 0.014 * g, 0.7 * (1 - g / 26)); if (y > Yf + 0.02) chip(x + Math.cos(an) * v * g, y, z + Math.sin(an) * v * g, 0.09 + 0.06 * H(i, s, 4), g * 0.4 + i, i % 2 ? STONE : STONED); }
          for (const [q, p] of (o.hits || []).entries()) { const g = age - RUNF * 0.9 * clamp(Math.hypot(p[0] - x0, p[1] - z0) / (L || 1), 0, 1); if (g < 0 || g > 14) continue; const Yf = floorY(p[0], p[1]); flat(RINGF, p[0], Yf, p[1], 0.3 + 0.6 * outC(g / 14), STONED[0], STONED[1], STONED[2], 0.7 * (1 - g / 14));
            for (let i = 0; i < (low() ? 3 : 7); i++) { const an = H(i, s, q + 5) * TAU; spark(p[0] + Math.cos(an) * (0.15 + 0.03 * g), Yf + 0.35 + 0.05 * g * H(i, s, q + 6), p[1] + Math.sin(an) * (0.15 + 0.03 * g), 0.28, 1 - g / 14); } } } }, mine) },
  };

  const FADE = 12, UPS = 40 / env.UPX, G0 = new T.Vector3();   // (the beam's fade once it has landed; how high the game draws a shot)
  const CAPS = {
    body(f, b, f0) { clock(b, f0); const k = swing(f); if (k >= 0) act(b, k);
      const c = f._rkCharge || 0, gem = b.B && b.B.gem; if (c > 0 && gem && b.holder.visible) { gem.getWorldPosition(G0); const p = 0.8 + 0.2 * Math.sin(f0 * 0.12); glow(G0.x, G0.y, G0.z, (0.4 + 0.3 * c) * p, AMBER, 0.35 + 0.2 * c); for (let i = 0; i < c * 2; i++) { const an = f0 * 0.06 + i * TAU / (c * 2); spark(G0.x + Math.cos(an) * 0.6, G0.y + 0.1 * Math.sin(f0 * 0.09 + i), G0.z + Math.sin(an) * 0.6, 0.3, 1); }
        for (let j = 0; j < c; j++) { const B = K.beam, r = 0.62 + 0.16 * j, a0 = f0 * (j ? -0.05 : 0.06); B.path(); for (let i = 0; i <= 14; i++) { const an = a0 + i / 14 * TAU * 0.8; B.padd(G0.x + Math.cos(an) * r, G0.y - 0.05 + 0.1 * j + 0.06 * Math.sin(an * 3), G0.z + Math.sin(an) * r); } B.stroke(0.02, 0.1, DEEP, 0.3, 1); } } },
    // (CRYSTAL CHARGES: the crystal's light, two sparks and a band of light round it for each)
    fx: {
      stonering: Object.assign({ pre(e) { return e.type === 'stonering'; }, span: 0,
        draw(m, age, f0, b) { const o = m.o, s = m.seed, h = b.holder.position, X = h.x, Z = h.z, Yf = floorY(X, Z), hit = o.hitAt === undefined ? 99 : f0 - o.hitAt, k = Math.min(1, age / 14, Math.max(0, o.life) / 24), n = low() ? 6 : 9; if (k <= 0) return;
          if (!m.data) m.data = { an: 0, at: f0 }; const D = m.data; D.an += (f0 - D.at) * (0.045 + (hit < 16 ? 0.12 * (1 - hit / 16) : 0)); D.at = f0;
          for (let i = 0; i < n; i++) { const an = D.an + i * TAU / n, r = 0.95 * outC(k) + 0.05 * Math.sin(f0 * 0.05 + i * 2), y = Yf + (0.42 + 0.1 * Math.sin(f0 * 0.07 + i * 1.9)) * outC(k), z0 = (0.2 + 0.1 * H(i, s, 1)) * k; chip(X + Math.cos(an) * r, y, Z + Math.sin(an) * r, z0, f0 * 0.05 + i * 1.7, i % 3 ? STONE : STONED); if (i % 3 === 0) dust(X + Math.cos(an - 0.25) * r, y - 0.05, Z + Math.sin(an - 0.25) * r, 0.16, 0.4 * k); }
          flat(RINGF, X, Yf, Z, 1.0 * k, STONED[0], STONED[1], STONED[2], 0.28 * k);
          if (hit < 16 && o.hx !== undefined) { const Y = floorY(o.hx, o.hy), u = hit / 16; for (let i = 0; i < (low() ? 4 : 8); i++) { const an = H(i, s, 5) * TAU, v = 0.025 * hit; chip(o.hx + Math.cos(an) * v, Math.max(Y + 0.03, Y + 0.45 + 0.05 * hit - 0.005 * hit * hit), o.hy + Math.sin(an) * v, 0.08, hit * 0.5 + i, i % 2 ? STONE : STONED); } dust(o.hx, Y + 0.4, o.hy, 0.4 + 0.4 * u, 0.7 * (1 - u)); } } }, mine),
      greatbeam: Object.assign({ pre(e) { return e.type === 'greatbeam'; }, span: 48,
        draw(m, age, f0, b) { const o = m.o, s = m.seed, gem = b && b.B && b.B.gem; if (!gem) return; if (!m.gone) act(b, clamp(age / 4, 0, 1) * clamp((42 - age) / 10, 0, 1)); gem.getWorldPosition(G0);
          if (age < 5) { glow(G0.x, G0.y, G0.z, 0.5 + 0.25 * age, AMBER, 0.9); return; } const a = age - 5, k = a < 26 ? 1 : Math.max(0, 1 - (a - 26) / 12); if (k <= 0) return;
          const run = outC(clamp(a / 5, 0, 1)), ex = lerp(G0.x, o.x, run), ez = lerp(G0.z, o.y, run), ey = lerp(G0.y, floorY(o.x, o.y) + 0.5, run), w = (0.62 + 0.1 * (o.charge || 0)) * (0.9 + 0.1 * Math.sin(f0 * 1.7)) * k, B = K.beam;
          for (const [q, c, al] of [[1.7, AMBER, 0.3], [1, DEEP, 0.9], [0.5, CORE, 1]]) { const t = Math.min(0.5, 1.1 / (Math.hypot(ex - G0.x, ez - G0.z) || 1)), mx = lerp(G0.x, ex, t), my = lerp(G0.y, ey, t), mz = lerp(G0.z, ez, t); B.seg(G0.x, G0.y, G0.z, mx, my, mz, w * q * 0.22, w * q, c, al * k, al * k); B.seg(mx, my, mz, ex, ey, ez, w * q, w * q, c, al * k, al * k); }   // (a cone out of the crystal, then its full width)
          glow(G0.x, G0.y, G0.z, 1.1 * k, AMBER, 0.9 * k); glow(ex, ey, ez, 1.0 * k, PALE, 0.8 * k);
          const L = Math.hypot(o.x - G0.x, o.y - G0.z) * run, n = low() ? 6 : 16; for (let i = 0; i < n; i++) { const u = (H(i, s, 1) + f0 * 0.03) % 1, x = lerp(G0.x, ex, u), z = lerp(G0.z, ez, u); spark(x + (H(i, s, 2) - 0.5) * 0.7, floorY(x, z) + 0.2 + 0.9 * H(i, s, 3 + (f0 >> 2)), z + (H(i, s, 4) - 0.5) * 0.7, 0.26, 0.9 * k); }
          for (let i = 1; i <= L; i++) { const x = lerp(G0.x, o.x, i / (L / run || 1)), z = lerp(G0.z, o.y, i / (L / run || 1)); flat(RINGF, x, floorY(x, z), z, 0.42, AMBER[0], AMBER[1], AMBER[2], 0.35 * k); }
          for (const p of o.hits || []) glow(p[0], floorY(p[0], p[1]) + 0.45, p[1], 0.7 + 0.15 * Math.sin(f0 * 1.1 + p[0]), AMBER, 0.6 * k); } }, mine),
       amberburst: Object.assign({ pre(e) { return e.type === 'amberburst'; }, span: 24,
      draw(m, age) { const s = m.seed, X = m.x, Z = m.y, Yf = floorY(X, Z), Y = Yf + 0.42, n = low() ? 4 : 9, k = 1 - age / 24;
        if (age < 9) glow(X, Y, Z, 0.45 + 0.5 * age / 9, AMBER, 0.8 * (1 - age / 9)); flat(RINGF, X, Yf, Z, 0.2 + 0.5 * outC(clamp(age / 16, 0, 1)), AMBER[0], AMBER[1], AMBER[2], 0.7 * k * k);
        for (let i = 0; i < n; i++) { const an = H(i, s, 1) * TAU, v = 0.02 + 0.03 * H(i, s, 2); spark(X + Math.cos(an) * v * age, Math.max(Yf + 0.03, Y + (0.03 + 0.04 * H(i, s, 3)) * age - 0.003 * age * age), Z + Math.sin(an) * v * age, 0.24, k); } } }, mine) },
    shots: { amberbeam: { span(m) { return m.age + FADE; },
      draw(m, age, f0, b) { const over = m.gone ? age - (m.data && m.data.end !== undefined ? m.data.end : (m.data = { end: age }).end) : 0, k = m.gone ? Math.max(0, 1 - over / FADE) : 1; if (!(k > 0)) return;
        const gem = b && b.B && b.B.gem; if (!gem) return; gem.getWorldPosition(G0); const X = m.x, Z = m.y, Y = floorY(X, Z) + UPS, w = 0.8 + 0.2 * Math.sin(f0 * 1.3), B = K.beam;
        B.seg(G0.x, G0.y, G0.z, X, Y, Z, 0.24 * w * k, 0.2 * w * k, DEEP, 0.95 * k, 0.95 * k); B.seg(G0.x, G0.y, G0.z, X, Y, Z, 0.11 * w * k, 0.09 * w * k, CORE, k, k);
        glow(G0.x, G0.y, G0.z, 0.42, AMBER, 0.7 * k); if (!m.gone) { glow(X, Y, Z, 0.3, PALE, 0.8); spark(X, Y, Z, 0.35, 1); } } } },
  };

  // AMBERLASH'S SLITHER: how long one S is and how far it swings to each side (tiles), how much of the bend it turns with, how far it leans (radians)
  const SLITHER = { wave: 2.4, wide: 0.34, turn: 0.85, lean: 0.14 };
  const LASH = {
    tilts: true,
    body(f, b, f0) { { const w = f._rkHid ? 1 : 0, B = b.B; if (B) { const h = B.hide || 0; B.hide = Math.abs(w - h) < 0.02 ? w : h + (w - h) * 0.12; if (B.hide !== h && B.ts !== undefined) act(b, 0); } }   // (JUST A ROCK: the tongue slips in, and out again)
      const h = b.holder, x0 = b.rkX, z0 = b.rkZ; clock(b, f0); const go = going(b), k = swing(f);
      if (x0 !== undefined) { const dx = b.rkX - x0, dz = b.rkZ - z0, d = Math.hypot(dx, dz); if (d > 0.004 && d < 1) { b.rkS = (b.rkS || 0) + d; const q = go < 0.25 || b.rkU === undefined ? 1 : 0.2; b.rkU = lerp(b.rkU || 0, dx / d, q); b.rkW = lerp(b.rkW || 0, dz / d, q); } }   // (how far it has gone, and which way: eased round a corner)
      const a = TAU * (b.rkS || 0) / SLITHER.wave, side = go * SLITHER.wide * Math.sin(a);
      if (go > 0) { h.position.x += (b.rkW || 0) * side; h.position.z -= (b.rkU || 0) * side; h.rotation.y += go * SLITHER.turn * Math.atan(SLITHER.wide * TAU / SLITHER.wave * Math.cos(a)); h.rotation.z = -go * SLITHER.lean * Math.sin(a); }   // (this frame's drawing only: the game has it on its straight way)
      if (k >= 0) act(b, k); else if (go > 0 && !f._rkHid && b.B) { const B = b.B, w = B.hide || 0; B.hide = w - go * (0.25 - 0.2 * Math.sin(a * 3)); act(b, 0); B.hide = w; } },
    fx: { tonguewhip: Object.assign({ pre(e) { return e.type === 'tonguewhip'; }, span: 24,
      draw(m, age, f0, b) { const o = m.o, s = m.seed, X = m.x, Z = m.y, Yf = floorY(X, Z), B = K.beam, a = age - 2; if (a < 0) return;
        if (!m.data) { const dx = X - (o.fx === undefined ? X : o.fx), dz = Z - (o.fy === undefined ? Z - 1 : o.fy), L = Math.hypot(dx, dz) || 1; m.data = { ux: dx / L, uz: dz / L }; } const D = m.data, sx = -D.uz, sz = D.ux;
        const run = outC(clamp(a / 6, 0, 1)), k = a < 7 ? 1 : Math.max(0, 1 - (a - 7) / 9), N = low() ? 6 : 9;
        if (k > 0) for (const [w, c, al] of [[0.115, DEEP, 0.95], [0.05, CORE, 1]]) { B.path(); for (let i = 0; i <= Math.round(N * run); i++) { const u = i / N, v = u * 2 - 1, j = (i % 2 ? 0.11 : -0.11) * (0.6 + 0.8 * H(i, s, 4)), bow = 0.34 * (1 - v * v), zz = (H(i, s, 3 + (a >> 1)) - 0.5) * 0.08; B.padd(X + sx * v * 0.8 - D.ux * (0.5 + bow) + zz, Yf + 0.46 - 0.2 * v + j, Z + sz * v * 0.8 - D.uz * (0.5 + bow) + zz); }
            B.stroke(w * k, w * 0.4 * k, c, al * k, al * k); }
        if (a < 8) glow(X, Yf + 0.42, Z, 0.4 + 0.05 * a, AMBER, 0.6 * (1 - a / 8));
        for (let i = 0; i < (low() ? 4 : 8); i++) { const an = H(i, s, 1) * TAU, v = 0.02 + 0.025 * H(i, s, 2), t = 1 - a / 22; spark(X + Math.cos(an) * (0.1 + v * a), Math.max(Yf + 0.03, Yf + 0.42 + 0.04 * a - 0.004 * a * a), Z + Math.sin(an) * (0.1 + v * a), 0.2, t); } } }, mine) },
  };
  const lip = (b, X, Z, tx, tz) => { const L = Math.hypot(tx - X, tz - Z) || 1; return [X + (tx - X) / L * 0.35, floorY(X, Z) + 0.45, Z + (tz - Z) / L * 0.35]; };   // (where the tongue leaves the boulder)
  LASH.fx.tonguegrab = Object.assign({ pre(e) { return e.type === 'tonguegrab'; }, span: 40,
    draw(m, age, f0, b) { const o = m.o, h = b.holder.position, w = o.on && !o.on.dead && env.bodyOf(o.on), tx = w && w.holder ? w.holder.position.x : o.x, tz = w && w.holder ? w.holder.position.z : o.y, u = outC(clamp(age / 6, 0, 1)), k = age < 26 ? 1 : Math.max(0, 1 - (age - 26) / 12); if (k <= 0) return;
      const p = lip(b, h.x, h.z, tx, tz), x = lerp(p[0], tx, u), z = lerp(p[2], tz, u), y = lerp(p[1], floorY(tx, tz) + 0.45, u); tongue(p[0], p[1], p[2], x, y, z, 0.17, k, m.seed, f0);
      if (u > 0.98) for (let i = 0; i < 2; i++) { const B = K.beam; B.path(); for (let j = 0; j <= 12; j++) { const an = j / 12 * TAU; B.padd(tx + Math.cos(an) * 0.36, floorY(tx, tz) + 0.34 + i * 0.2 + 0.05 * Math.sin(an * 2 + f0 * 0.2), tz + Math.sin(an) * 0.36); } B.stroke(0.09, 0.09, i ? CORE : DEEP, k, k); } } }, mine);   // (wound round whom it holds)
  LASH.fx.tonguesweep = Object.assign({ pre(e) { return e.type === 'tonguesweep'; }, span: 46,
    draw(m, age, f0, b) { const o = m.o, s = m.seed, X = o.x, Z = o.y, R = (o.radius || 4) + 0.3, u = ease(clamp((age - 3) / SWEEPF, 0, 1)), k = age < SWEEPF + 5 ? clamp(age / 3, 0, 1) : Math.max(0, 1 - (age - SWEEPF - 5) / 12), a0 = o.ang - PI / 2; if (k <= 0) return; if (!m.gone) act(b, 0.9 * k);
      const an = a0 + PI * u, ex = X + Math.cos(an) * R, ez = Z + Math.sin(an) * R, p = lip(b, X, Z, ex, ez), Yf = floorY(X, Z);
      const nt = low() ? 3 : 7; for (let i = nt; i >= 1; i--) { const q = an - i * 0.09; if (q < a0) continue; const e = lip(b, X, Z, X + Math.cos(q), Z + Math.sin(q)); K.beam.seg(e[0], e[1], e[2], X + Math.cos(q) * R, Yf + 0.4, Z + Math.sin(q) * R, 0.16, 0.3, AMBER, 0.05 * k, 0.4 * k * (1 - i / (nt + 1))); }
      tongue(p[0], p[1], p[2], ex, Yf + 0.4, ez, 0.3, k, s, f0);
      for (let i = 0; i < (low() ? 6 : 16); i++) { const w = H(i, s, 1), q = a0 + PI * w, g = (u - w) * SWEEPF; if (g < 0 || g > 16) continue; const r = R * (0.45 + 0.55 * H(i, s, 2)); dust(X + Math.cos(q) * r, Yf + 0.12 + 0.02 * g, Z + Math.sin(q) * r, 0.28 + 0.015 * g, 0.6 * (1 - g / 16)); spark(X + Math.cos(q) * r, Yf + 0.2 + 0.03 * g, Z + Math.sin(q) * r, 0.25, 1 - g / 16); } } }, mine);
  return { grindstone: GRIND, capstone: CAPS, amberlash: LASH };
}
