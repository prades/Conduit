// THE ROCK LINE'S EVERYDAY ATTACKS IN 3D (view3d/attacks_rock.js; docs/ROCK-LINE.md §7). The owner, 2026-12-26: "Yes, put all three in the test chamber". The three rock forms' everyday attacks, each
// its body's motion and its effect, in the registry of view3d/attacks.js, and each form's RESTING MOTION on the view's own clock (design/evolutions/forms46.js `ts`). EVERY LOOK AND NUMBER HERE IS THE
// AGENT'S, PROVISIONAL. What each draws follows the game's own state and effects (js/elements.js ELEMENT_ATTACKS.rock, js/npc.js the Mages' shot, js/evolution.js evoShotOnHit); nothing of the game's is written.
//   GRINDSTONE   GRINDING CHEW (the game's 'rockchew' at the enemy): it gapes and its teeth run round (the model's own action); chips of stone and sparks ground off the enemy, a puff of dust. As it goes
//                along its mouth keeps working ("chews its way along").
//   CAPSTONE     CRYSTAL BEAM (its shot, kind 'amberbeam', and the game's 'amberburst' where it lands): over the wind-up it leans back and its crystal flares; the shot is drawn as a beam of amber light
//                from the crystal to where the shot is, fading once it has landed; a flash and splinters of light there.
//   AMBERLASH    TONGUE WHIP (the game's 'tonguewhip' at the enemy): its tongue lashes out and sweeps (the model's own action); a jagged amber lash across the enemy, sparks. As it goes along it
//                "slithers": it winds from side to side.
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

  const GRIND = {
    body(f, b, f0) { clock(b, f0); const go = going(b), k = swing(f); if (k >= 0) act(b, k); else if (go > 0) act(b, go * 0.5 * (0.5 + 0.5 * Math.sin(f0 * 0.3))); },
    fx: { rockchew: Object.assign({ pre(e) { return e.type === 'rockchew'; }, span: 30,
      draw(m, age) { const s = m.seed, X = m.x, Z = m.y, Yf = floorY(X, Z), n = low() ? 5 : 10; if (age < 2) return; const a = age - 2;
        if (a < 13) flat(RINGF, X, Yf, Z, 0.2 + 0.45 * outC(a / 13), STONED[0], STONED[1], STONED[2], 0.6 * (1 - a / 13));
        for (let i = 0; i < n; i++) { const g = a - i * 0.7, an = H(i, s, 1) * TAU, v = 0.012 + 0.022 * H(i, s, 2), y = Yf + 0.34 + (0.04 + 0.035 * H(i, s, 3)) * g - 0.0045 * g * g; if (g < 0 || y < Yf + 0.02) continue;   // (ground off it one after another, thrown out and falling)
          chip(X + Math.cos(an) * (0.12 + v * g), y, Z + Math.sin(an) * (0.12 + v * g), 0.07 + 0.06 * H(i, s, 4), g * 0.5 + i * 1.7, i % 3 ? STONE : STONED); }
        if (a < 14) for (let i = 0; i < (low() ? 2 : 5); i++) { const an = H(i, s, 5 + (a >> 2)) * TAU; spark(X + Math.cos(an) * 0.22, Yf + 0.25 + 0.3 * H(i, s, 6 + (a >> 2)), Z + Math.sin(an) * 0.22, 0.2, 0.9 * (1 - a / 14)); }
        if (a < 18) for (let i = 0; i < 3; i++) { const an = H(i, s, 8) * TAU, u = a / 18; dust(X + Math.cos(an) * (0.12 + 0.3 * u), Yf + 0.14 + 0.2 * u, Z + Math.sin(an) * (0.12 + 0.3 * u), 0.2 + 0.2 * u, 0.7 * (1 - u)); } } }, mine) },
  };

  const FADE = 12, UPS = 40 / env.UPX, G0 = new T.Vector3();   // (the beam's fade once it has landed; how high the game draws a shot)
  const CAPS = {
    body(f, b, f0) { clock(b, f0); const k = swing(f); if (k >= 0) act(b, k); },
    fx: { amberburst: Object.assign({ pre(e) { return e.type === 'amberburst'; }, span: 24,
      draw(m, age) { const s = m.seed, X = m.x, Z = m.y, Yf = floorY(X, Z), Y = Yf + 0.42, n = low() ? 4 : 9, k = 1 - age / 24;
        if (age < 9) glow(X, Y, Z, 0.45 + 0.5 * age / 9, AMBER, 0.8 * (1 - age / 9)); flat(RINGF, X, Yf, Z, 0.2 + 0.5 * outC(clamp(age / 16, 0, 1)), AMBER[0], AMBER[1], AMBER[2], 0.7 * k * k);
        for (let i = 0; i < n; i++) { const an = H(i, s, 1) * TAU, v = 0.02 + 0.03 * H(i, s, 2); spark(X + Math.cos(an) * v * age, Math.max(Yf + 0.03, Y + (0.03 + 0.04 * H(i, s, 3)) * age - 0.003 * age * age), Z + Math.sin(an) * v * age, 0.24, k); } } }, mine) },
    shots: { amberbeam: { span(m) { return m.age + FADE; },
      draw(m, age, f0, b) { const over = m.gone ? age - (m.data && m.data.end !== undefined ? m.data.end : (m.data = { end: age }).end) : 0, k = m.gone ? Math.max(0, 1 - over / FADE) : 1; if (!(k > 0)) return;
        const gem = b && b.B && b.B.gem; if (!gem) return; gem.getWorldPosition(G0); const X = m.x, Z = m.y, Y = floorY(X, Z) + UPS, w = 0.8 + 0.2 * Math.sin(f0 * 1.3), B = K.beam;
        B.seg(G0.x, G0.y, G0.z, X, Y, Z, 0.24 * w * k, 0.2 * w * k, DEEP, 0.95 * k, 0.95 * k); B.seg(G0.x, G0.y, G0.z, X, Y, Z, 0.11 * w * k, 0.09 * w * k, CORE, k, k);
        glow(G0.x, G0.y, G0.z, 0.42, AMBER, 0.7 * k); if (!m.gone) { glow(X, Y, Z, 0.3, PALE, 0.8); spark(X, Y, Z, 0.35, 1); } } } },
  };

  const LASH = {
    body(f, b, f0) { clock(b, f0); const go = going(b), k = swing(f); if (k >= 0) act(b, k); else if (go > 0) b.holder.rotation.y += 0.28 * go * Math.sin(f0 * 0.16); },
    fx: { tonguewhip: Object.assign({ pre(e) { return e.type === 'tonguewhip'; }, span: 24,
      draw(m, age, f0, b) { const o = m.o, s = m.seed, X = m.x, Z = m.y, Yf = floorY(X, Z), B = K.beam, a = age - 2; if (a < 0) return;
        if (!m.data) { const dx = X - (o.fx === undefined ? X : o.fx), dz = Z - (o.fy === undefined ? Z - 1 : o.fy), L = Math.hypot(dx, dz) || 1; m.data = { ux: dx / L, uz: dz / L }; } const D = m.data, sx = -D.uz, sz = D.ux;
        const run = outC(clamp(a / 6, 0, 1)), k = a < 7 ? 1 : Math.max(0, 1 - (a - 7) / 9), N = low() ? 6 : 9;
        if (k > 0) for (const [w, c, al] of [[0.115, DEEP, 0.95], [0.05, CORE, 1]]) { B.path(); for (let i = 0; i <= Math.round(N * run); i++) { const u = i / N, v = u * 2 - 1, j = (i % 2 ? 0.11 : -0.11) * (0.6 + 0.8 * H(i, s, 4)), bow = 0.34 * (1 - v * v), zz = (H(i, s, 3 + (a >> 1)) - 0.5) * 0.08; B.padd(X + sx * v * 0.8 - D.ux * (0.5 + bow) + zz, Yf + 0.46 - 0.2 * v + j, Z + sz * v * 0.8 - D.uz * (0.5 + bow) + zz); }
            B.stroke(w * k, w * 0.4 * k, c, al * k, al * k); }
        if (a < 8) glow(X, Yf + 0.42, Z, 0.4 + 0.05 * a, AMBER, 0.6 * (1 - a / 8));
        for (let i = 0; i < (low() ? 4 : 8); i++) { const an = H(i, s, 1) * TAU, v = 0.02 + 0.025 * H(i, s, 2), t = 1 - a / 22; spark(X + Math.cos(an) * (0.1 + v * a), Math.max(Yf + 0.03, Yf + 0.42 + 0.04 * a - 0.004 * a * a), Z + Math.sin(an) * (0.1 + v * a), 0.2, t); } } }, mine) },
  };
  return { grindstone: GRIND, capstone: CAPS, amberlash: LASH };
}
