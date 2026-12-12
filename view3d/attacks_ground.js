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
// STAGE 3 (docs/GROUND-LINE.md §5.4; js/groundmoves.js, in a card battle and in a fight in real time), DUSTJAW's:
//   FROM UNDER   (the game's 'fromunder', its row of hexes and where each enemy on it stood; the owner: "DUSTJAW dives and tunnels straight ahead"): it drops into the ground and comes back up
//                (its body sinks and rises over GROUND_MOVES.life.dive frames from f._gmDiveAt); a hump of earth runs out along its row, hex after hex, the floor cracking behind it; under
//                each enemy on the row the ground bursts up: clods thrown high, a puff of dust, a crack ring. The blows are struck as the move is made; this is only their look.
//   SINKHOLE     (the game's 'sinkhole' over the enemy picked; the owner: "the ground caves in under a group of enemies"; of the first pictures, 2026-12-12: "Sink enemies dust jaw is the
//                teeth under them"): the floor cracks and drops away, and what is under it is DUSTJAW's mouth: a pit opening over its hexes, its gums inside the rim, its throat dark in the
//                middle; THE ENEMIES IT HOLDS SINK INTO IT (the effect's `sunk`: their bodies lowered by SUNK of their height while it holds them); TWO ROWS OF ITS IVORY TEETH (its model's
//                own: five-sided cones) come up out of the rim round them and snap shut, and stay shut while it holds them; clods break off the rim and slide in, dust rises off it. WHILE IT
//                HOLDS THEM IN A CARD BATTLE DUSTJAW IS UNDER THE GROUND (the effect's `under`, kept fresh each frame by the game: js/groundmoves.js groundSinkTick): its body goes down as
//                the pit opens and is not drawn, a hole in the floor where it stands; it comes back up when the pit lets go (`upAt`), and it shows for a bite of its own. The pit closes over
//                in its last 16 frames, the enemies rising back out of it. THE AGENT'S READING of the owner's words, for the owner to see.
// In scope (dist/view3d.js): T. Called once by view3dAttacks (view3d/attacks.js) with its kit K (after the other lines); returns the three forms' entries.
function view3dGroundForms(K) {
  const { env, TAU, clamp, ease, outC, lerp, H, low, floorY, put, FIRE, SMOKE, solid, flat, RINGF, DISCF, CAP, solidKind } = K;
  if (!env || !solidKind || !solid || !flat || !RINGF || !DISCF || !SMOKE || !FIRE) throw new Error('the ground line needs the kit\'s solids, flats, haze and glow');
  const PI = Math.PI;
  // ── THE COLOURS (as the screen shows them): the dirt #b9925e, its dark, the pale dust, the gravel's greys, ADOBE's light #ffdf9a ──
  const DIRT = [0.73, 0.57, 0.37], DARK = [0.36, 0.28, 0.2], DUSTC = [0.86, 0.78, 0.65], GREY = [0.62, 0.62, 0.6], GREYD = [0.42, 0.42, 0.41], LIGHT = [1, 0.87, 0.6];
  const IVORY = [0.925, 0.886, 0.796], GUM = [0.36, 0.17, 0.14];   // (DUSTJAW's teeth #ece2cb and its gums #5c2c24, its model's own: design/evolutions/forms44.js)
  // a chip of earth or stone: a lumpy little solid (its own kind: one draw for them all, none when there are none), with the look's ink line
  const CHIPS = (() => { const g = new T.IcosahedronGeometry(0.5, 0), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 0.78 + 0.44 * H(Math.round(x * 7), Math.round(y * 7), Math.round(z * 7)); P.setXYZ(i, x * k, y * k * 0.8 + 0.5, z * k); }
    return solidKind('groundchip', g, (CAP && CAP.chip) || 48, () => 0, true); })();
  // one chip, s across, its middle at (x, y, z), tumbling by tm
  const chip = (x, y, z, s, tm, c) => solid(CHIPS, x, y - s * 0.5, z, Math.sin(tm * 1.3) * 0.7, 1, Math.cos(tm * 0.9) * 0.7, tm, s, s, c[0], c[1], c[2], 0, 0, 0);
  // one of DUSTJAW's teeth: a five-sided ivory cone, as its model's are (its own kind: one draw for them all, none when there are none), with the look's ink line
  const TEETH = (() => { const g = new T.ConeGeometry(0.5, 1, 5); g.translate(0, 0.5, 0); return solidKind('groundtooth', g, (CAP && CAP.tooth) || 48, () => 0, true); })();
  // one tooth: its foot at (x, y, z), pointing along (dx, dy, dz), len long and wid across at its foot
  const tooth = (x, y, z, dx, dy, dz, len, wid) => solid(TEETH, x, y, z, dx, dy, dz, 0, len, wid, IVORY[0], IVORY[1], IVORY[2], 0, 0, 0);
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
  const DIVE = 22, RUN = 12;   // (frames: its dive, js/groundmoves.js GROUND_MOVES.life.dive; the hump's run along its row)
  const UNDER = 6, RISE = 8, SUNK = 0.45;   // (SINKHOLE: frames it takes to go under and to come back up; how much of its height an enemy it holds sinks)
  // how far a body sinks to be under the floor: how tall it stands over its foot, in its holder's own units, and a little more (its bounding box, measured once: the view's own note on its body)
  const BOX = new T.Box3();
  const tallOf = b => { if (!(b.gmTall > 0)) { const h = b.holder; h.updateMatrixWorld(true); BOX.setFromObject(h); const t = (BOX.max.y - h.position.y) / (h.scale.y || 1); b.gmTall = (t > 0.2 && t < 40 ? t : 2) * 1.08; } return b.gmTall; };
  // the hole it went down, its rubble pushed out round it (k of it showing)
  const hole = (x, z, s, k) => { const Y = floorY(x, z); flat(DISCF, x, Y + 0.004, z, 0.24, 0.08, 0.06, 0.04, 0.9 * k); flat(RINGF, x, Y + 0.006, z, 0.3, DARK[0], DARK[1], DARK[2], 0.7 * k);
    if (k > 0.3) for (let j = 0; j < (low() ? 4 : 7); j++) { const an = H(j, s, 11) * TAU; chip(x + Math.cos(an) * 0.3, Y + 0.05, z + Math.sin(an) * 0.3, 0.08 + 0.05 * H(j, s, 12), j * 2.1, j % 2 ? DIRT : DARK); } };
  const JAW = {
    // ITS BODY. BITE: over the attack's 18 frames it lunges (straightens, stretches forward, its mouth opening) and comes back; it stays in its ring of rubble (nothing tilts or lifts it).
    // FROM UNDER, and a SINKHOLE that holds no one or is cast in real time (js/groundmoves.js: f._gmDiveAt, the frame it was made): it drops straight down into the ground by its own height
    // (the floor hides what is under it), is not drawn while its hump runs out, and comes back up. (Under the ground while its SINKHOLE holds them: the effect's own drawing, below.)
    body(f, b, f0) { clock(b, f0); const dv = f._gmDiveAt !== undefined ? f0 - f._gmDiveAt : -1;
      if (dv >= 0 && dv < DIVE) { const u = dv / DIVE, down = u < 0.25 ? ease(u / 0.25) : u > 0.7 ? 1 - ease((u - 0.7) / 0.3) : 1, h = b.holder;
        if (down >= 0.999) { h.visible = false; return; }   // (down: not drawn, nor its shadow)
        h.position.y -= tallOf(b) * (h.scale.y || 1) * down; return; }
      const k = swing(f); if (k >= 0) act(b, k); },
    fx: {
      // FROM UNDER: the hump of earth along its row, the floor cracking behind it; the ground bursting up under each enemy on the row as the hump reaches it
      fromunder: { pre(e) { return e.type === 'fromunder'; }, claim(e, f) { return e.by === f; }, span: 40,
        draw(m, age) { const o = m.o, s = m.seed, Hx = o.hexes || [], n = Hx.length; if (!n) return;
          const X0 = o.x, Z0 = o.y, head = clamp(age / RUN, 0, 1) * n;   // (the hump's head: its n hexes in RUN frames)
          if (age < DIVE) hole(X0, Z0, s, age < 4 ? age / 4 : age > DIVE - 5 ? Math.max(0, (DIVE - age) / 5) : 1);   // (the hole it went down, until it is back up)
          for (let i = 0; i < n; i++) { const k = head - i; if (k <= 0) break; const c = Hx[i], fade = age < 22 ? 1 : Math.max(0, 1 - (age - 22) / 12); flat(RINGF, c[0], floorY(c[0], c[1]), c[1], 0.3, DARK[0], DARK[1], DARK[2], 0.5 * Math.min(1, k) * fade); }   // (the cracked track)
          if (age <= RUN) { const i0 = Math.min(n - 1, Math.floor(head)), a = i0 ? Hx[i0 - 1] : [X0, Z0], c = Hx[i0], t = Math.min(1, head - i0), x = lerp(a[0], c[0], t), z = lerp(a[1], c[1], t), Yf = floorY(x, z);   // (the hump itself)
            dust(x, Yf + 0.12, z, 0.36, DUSTC, 0.85); dust(x, Yf + 0.2, z, 0.24, DIRT, 0.8);
            for (let j = 0; j < (low() ? 2 : 4); j++) { const hop = Math.abs(Math.sin(age * 0.9 + j * 1.7)); chip(x + (H(j, s, 1) - 0.5) * 0.3, Yf + 0.08 + 0.14 * hop, z + (H(j, s, 2) - 0.5) * 0.3, 0.07, age * 0.5 + j, j % 2 ? DIRT : DARK); } }
          const hits = o.hits || [];
          for (let q = 0; q < hits.length; q++) { const p = hits[q], g = age - Math.min(RUN, Math.hypot(p[0] - X0, p[1] - Z0) * (RUN / Math.max(1, n))); if (g < 0 || g > 26) continue; const Yf = floorY(p[0], p[1]), nn = low() ? 5 : 9;   // (up under an enemy as the hump reaches it)
            if (g < 12) { const u = g / 12; flat(RINGF, p[0], Yf, p[1], 0.18 + 0.5 * outC(u), DARK[0], DARK[1], DARK[2], 0.7 * (1 - u)); }
            for (let i = 0; i < nn; i++) { const an = H(i, s, q * 9 + 3) * TAU, v = 0.008 + 0.018 * H(i, s, q * 9 + 4), y = Yf + 0.04 + (0.07 + 0.045 * H(i, s, q * 9 + 5)) * g - 0.0045 * g * g; if (y < Yf + 0.01) continue;
              chip(p[0] + Math.cos(an) * (0.08 + v * g), y, p[1] + Math.sin(an) * (0.08 + v * g), 0.07 + 0.06 * H(i, s, q * 9 + 6), g * 0.4 + i * 1.7, i % 2 ? DIRT : DARK); }
            if (g < 16) { const u = g / 16; for (let i = 0; i < (low() ? 3 : 5); i++) { const an = H(i, s, q * 9 + 8) * TAU, dd = 0.1 + 0.34 * outC(u); dust(p[0] + Math.cos(an) * dd, Yf + 0.14 + 0.24 * u, p[1] + Math.sin(an) * dd, 0.22 + 0.2 * u, DUSTC, 0.75 * (1 - u)); } } } } },
      // SINKHOLE: the ground caves in over the enemy picked and the hexes touching it, and under it is DUSTJAW's mouth (the header: the enemies it holds sunk into it, its teeth round them)
      sinkhole: { pre(e) { return e.type === 'sinkhole'; }, claim(e, f) { return e.by === f; }, span: 76,
        draw(m, age, f0, b) { const o = m.o, s = m.seed, X = o.x, Z = o.y, Yf = floorY(X, Z), R = o.radius || 1.5, L = o.maxLife || 70, f = m.owner;
          // DUSTJAW itself: under the ground while its pit holds them (a card battle), back up when it lets go; it shows for a bite of its own
          if (b && b.holder && f) { const h = b.holder, under = !m.gone && !!o.under && o.tickAt >= f0 - 2, up = o.upAt !== undefined ? f0 - o.upAt : -1;
            const d = under ? (f.state === 'attack' ? 0 : ease(clamp(age / UNDER, 0, 1))) : up >= 0 && up < RISE ? 1 - ease(up / RISE) : 0;
            if (d > 0) { if (d >= 0.999) h.visible = false; else h.position.y -= tallOf(b) * (h.scale.y || 1) * d; hole(f.x, f.y, s, Math.min(1, d * 2)); } }
          const open = outC(clamp(age / 14, 0, 1)), close = age > L - 16 ? clamp((L - age) / 16, 0, 1) : 1, k = open * close; if (k <= 0) return;
          // the enemies it holds: sunk into the pit (their bodies were placed before this is drawn; lowered for this frame only)
          const S = o.sunk, dip = ease(clamp((age - 2) / 12, 0, 1)) * close;
          if (S && dip > 0) for (let i = 0; i < S.length; i++) { const a = S[i], wb = a && !a.dead ? env.bodyOf(a) : null; if (!wb || !wb.holder || !wb.holder.visible) continue; wb.holder.position.y -= tallOf(wb) * (wb.holder.scale.y || 1) * SUNK * dip; }
          // the pit: the earth fallen in, its gums inside the rim, its throat dark in the middle, a cracked rim
          flat(DISCF, X, Yf, Z, R * k, 0.1, 0.075, 0.05, 0.85 * close); flat(DISCF, X, Yf + 0.003, Z, R * 0.86 * k, GUM[0], GUM[1], GUM[2], 0.8 * close); flat(DISCF, X, Yf + 0.006, Z, R * 0.6 * k, 0.05, 0.03, 0.025, 0.92 * close);
          flat(RINGF, X, Yf + 0.009, Z, R * k * 1.04, DARK[0], DARK[1], DARK[2], 0.85 * close);
          if (age < 10) { const u = age / 10; flat(RINGF, X, Yf, Z, R * (0.4 + 0.9 * outC(u)), DARK[0], DARK[1], DARK[2], 0.6 * (1 - u)); }   // (the crack running out as the floor gives way)
          // its teeth: two rows out of the rim, the long ones and the short ones between them; up as the pit opens, leaning out; they snap shut over the enemies (frames 13 to 17) and stay shut
          { const grow = outC(clamp((age - 5) / 8, 0, 1)) * close, snap = clamp((age - 13) / 4, 0, 1), over = age > 17 && age < 24 ? 0.12 * Math.sin(PI * (age - 17) / 7) : 0, n = low() ? 8 : 12;
            if (grow > 0) for (let row = 0; row < (low() ? 1 : 2); row++) for (let i = 0; i < n; i++) { const an = (i + row * 0.5) / n * TAU + 0.26, lean = lerp(-0.25, row ? 0.6 : 0.78, snap * snap) + over + 0.025 * Math.sin(f0 * 0.31 + i * 1.7 + row), rr = R * (row ? 0.9 : 0.96) * k, sl = Math.sin(lean), len = (row ? 0.3 : 0.5) * grow;
              tooth(X + Math.cos(an) * rr, Yf + 0.01, Z + Math.sin(an) * rr, -Math.cos(an) * sl, Math.cos(lean), -Math.sin(an) * sl, len, (row ? 0.13 : 0.19) * Math.min(1, grow * 1.5)); }
            if (age >= 13 && age < 25) { const u = (age - 13) / 12, nd = low() ? 5 : 9; for (let i = 0; i < nd; i++) { const an = H(i, s, 7) * TAU; dust(X + Math.cos(an) * R * 0.8, Yf + 0.2 + 0.3 * u, Z + Math.sin(an) * R * 0.8, 0.26 + 0.3 * u, DUSTC, 0.7 * (1 - u)); } } }   // (dust thrown up as they shut)
          const nc = low() ? 8 : 16; for (let i = 0; i < nc; i++) { const t = age - H(i, s, 1) * 18; if (t < 0 || t > 26) continue; const an = H(i, s, 2) * TAU, u = t / 26, d = R * (1 - 0.7 * u * u);   // (clods breaking off its rim and sliding in)
            chip(X + Math.cos(an) * d, Yf + 0.12 - 0.1 * u, Z + Math.sin(an) * d, 0.08 + 0.07 * H(i, s, 3), t * 0.4 + i * 1.9, i % 2 ? DIRT : DARK); }
          const nd = low() ? 5 : 9; for (let i = 0; i < nd; i++) { const t = age - H(i, s, 4) * 10; if (t < 0 || t > 40) continue; const an = H(i, s, 5) * TAU, u = t / 40; dust(X + Math.cos(an) * R * 0.95, Yf + 0.16 + 0.5 * u, Z + Math.sin(an) * R * 0.95, 0.3 + 0.3 * u, DUSTC, 0.6 * (1 - u)); }   // (dust off its rim)
          if (age < 30) haze(X, Yf + 0.3, Z, R * 1.6, DUSTC, 0.22 * (1 - age / 30)); } },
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
