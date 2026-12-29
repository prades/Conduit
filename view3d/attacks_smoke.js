// THE SMOKE ON THE FIELD, IN 3D (view3d/attacks_smoke.js; js/smokebomb.js, docs/CARD-REDESIGN.md §6.16). SMOKE BOMB's smoke lasts 3 turns, thinning out. Kept quiet on purpose (the owner, 2026-12-29: "It doesn't
// need a dramatic battle aesthetic"): a few small puffs round the field's edge, turning slowly, fewer each turn, then none; the numbers are the line at the top of the screen. No flash, no wave, nothing over the
// middle of the field. The puffs are EVENT HORIZON's kind of cloud (the owner, 2026-11-23: "3D clouds that are close to the ground"), smaller and paler. Provisional. Drawing only. K: the attacks' kit
// (view3d/attacks.js).
function view3dSmokeBomb(K) {
  const { T, GM, TAU, clamp, outC, H, floorY, solid, solidKind, hooks, stats } = K; if (!solidKind || !hooks) throw new Error('the smoke needs the kit\'s solids and its hooks');
  const SHARE = [0.32, 0.18, 0.08], CAP = 48, BASE = [0.5, 0.49, 0.56], TOP = [0.6, 0.585, 0.68];
  const PUFFS = (() => { const L = [[-0.3, 0.14, 0.05, 0.22], [-0.06, 0.24, -0.07, 0.28], [0.2, 0.16, 0.07, 0.25], [0.02, 0.12, 0.27, 0.2], [0.06, 0.1, -0.28, 0.18]], pos = [], nor = [];
    for (const [cx, cy, cz, r] of L) { const g0 = new T.IcosahedronGeometry(r, 1), g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = Math.hypot(x, y, z) || 1; nor.push(x / n, y / n, z / n); pos.push(cx + x, Math.max(0, cy + y), cz + z); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    const S = solidKind('smokecloud', g, CAP, (x, y) => y > 0.3 ? 1 : y > 0.14 ? 0.5 : 0, true); S.m.geometry.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return S; })();
  let spots = null, size = null, near = null, on = false, last = 0;
  function begin() {
    const V = GM.battleSmoke; stats.smokeClouds = 0; if (!V && !on) return; if (V && V.spots !== spots) { spots = V.spots; last = GM.frame - 1; size = new Float32Array(spots.length); near = new Float32Array(spots.length).fill(1); }
    const t = GM.frame, share = V ? SHARE[Math.min(SHARE.length, V.turn) - 1] : 0, dt = clamp(t - last, 0, 240), ease = 1 - Math.pow(0.95, dt), near1 = 1 - Math.pow(0.88, dt); let n = 0; last = t; on = !!V;   // (by the game's frames, so it takes as long on a slow iPad)
    { const E = PUFFS.m.geometry.attributes.iEmis; if (E && E !== PUFFS.em) PUFFS.em = E; }   // (its light written to the copy that is drawn, as the vortex's clouds do: view3d/attacks_flux.js)
    for (let i = 0; i < spots.length; i++) { const p = spots[i], due = !!V && p[2] < share, s0 = size[i] += ((due ? 1 : 0) - size[i]) * ease; if (s0 < 0.02) { if (!due) size[i] = 0; continue; } on = true;
      if (V) { let d = 9; for (const u of V.who) d = Math.min(d, Math.hypot(p[0] - u.x, p[1] - u.y)); near[i] += (0.45 + 0.55 * clamp((d - 0.62) / 0.5, 0, 1) - near[i]) * near1; }   // (small beside whoever stands there)
      const a = H(i, 3, 1) * TAU, x = p[0] + 0.1 * Math.sin(t * 0.009 + a), z = p[1] + 0.1 * Math.cos(t * 0.007 + a * 1.7), big = (0.6 + 0.3 * H(i, 3, 2)) * outC(clamp(s0, 0, 1)) * near[i];
      solid(PUFFS, x, floorY(x, z), z, 0, 1, 0, a + t * 0.002 * (i % 2 ? 1 : -1), big * 0.75, big, BASE[0], BASE[1], BASE[2], TOP[0], TOP[1], TOP[2]); n++; }
    stats.smokeClouds = n;
  }
  hooks.push({ begin, clear() { stats.smokeClouds = 0; } });
}
