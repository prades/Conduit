// THE CARRIERS' DOOR (js/circuit.js CIRCUIT.hall; docs/FACILITY-CIRCUIT.md §2.16). The owner, 2026-12-29: "there's gonna be a doorway back near the observatory tower and that doorway is now going to be the
// entrance for these guys"; the spot circled on the plan: the west wall of the Way to the Observation Deck. A deep white frame set against the wall in the Carriers' own shell and dark plate, a slatted shutter
// that rolls up into its head, three small cups on top as the Carriers wear, lamps down both sides that turn from teal to amber while somebody goes through. The look: the agent's, PROVISIONAL.
// (T) -> { holder, tick(frame, open), moving }; a tile is 1, the front is +z, the wall's face is z = 0. The way in is a black hollow at the wall's face: a Carrier going in is swallowed by it, one coming out rises from it.
function view3dCarrierDoor(T) {
  const K = view3dClinicKit(T), { at, cyl, ball, rod, noInk, PI } = K, box = K.cbox, holder = new T.Group();
  const W = 1.62, H = 1.3, D = 0.42, S = 0.2, shell = K.std('#e9e6de', 0.05, 0.45), dark = K.std('#262b33', 0.3, 0.55), steel = K.std('#8d97a1', 0.45, 0.4), slatM = K.std('#59636e', 0.4, 0.45), slatY = K.std('#e0a526', 0.2, 0.5);
  const shut = new T.Group(), busy = [0, 1, 2].map(() => new T.Group()), teal = K.glow('#35d6c4', 1), amber = K.glow('#ffae34', 1.15); holder.add(shut); for (const g of busy) holder.add(g);   // (its lamps: teal while shut; amber, one after another, while somebody goes through)
  const glass = new T.MeshStandardMaterial({ color: 0xcfeefa, metalness: 0.1, roughness: 0.12, transparent: true, opacity: 0.5 }), black = new T.MeshBasicMaterial({ color: 0x04070a });
  holder.add(at(noInk(new T.Mesh(new T.PlaneGeometry(W, H), black)), 0, H / 2, 0.03));   // the dark of the way in
  const rail = K.glow('#1c6f78', 1); for (const s of [-1, 1]) for (const k of [0, 1, 2]) { const q = 1 - k * 0.24, r = noInk(new T.Mesh(new T.PlaneGeometry(0.022, H * 0.74 * q), rail)); holder.add(at(r, s * W * 0.4 * q, H * 0.44, 0.034)); }   // (lamps going away down a passage)
  for (const s of [-1, 1]) {   // the two posts
    holder.add(at(box(S, H + 0.06, D, 0.05, shell), s * (W / 2 + S / 2), H / 2 + 0.03, D / 2)); holder.add(at(box(S + 0.05, 0.2, D + 0.05, 0.03, dark), s * (W / 2 + S / 2), 0.1, D / 2 + 0.005));
    const lx = s * (W / 2 + S / 2); shut.add(at(noInk(box(0.045, 0.72, 0.02, 0.008, teal)), lx, 0.68, D + 0.004)); for (let k = 0; k < 3; k++) busy[k].add(at(noInk(box(0.05, 0.22, 0.02, 0.008, amber)), lx, 0.43 + k * 0.25, D + 0.005)); for (const y of [0.27, 1.09]) holder.add(at(ball(0.018, steel, 10), s * (W / 2 + S / 2), y, D));
    holder.add(at(box(0.05, H, 0.07, 0.01, dark), s * (W / 2 - 0.02), H / 2, 0.24)); }
  holder.add(at(box(W + S * 2 + 0.08, 0.27, D + 0.06, 0.06, shell), 0, H + 0.13, D / 2 + 0.01)); holder.add(at(box(W * 0.62, 0.13, 0.03, 0.015, dark), 0, H + 0.13, D + 0.035));   // the head, and its plate of three lamps
  for (const k of [0, 1, 2]) for (const [g, m] of [[shut, teal], [busy[k], amber]]) { const l = noInk(cyl(0.034, 0.034, 0.016, m, 18)); l.rotation.x = PI / 2; g.add(at(l, (k - 1) * 0.24, H + 0.13, D + 0.054)); }
  for (const k of [-1, 0, 1]) { const y = H + 0.265, z = D * 0.5; holder.add(at(cyl(0.12, 0.14, 0.07, dark, 24), k * 0.36, y + 0.03, z)); holder.add(at(cyl(0.125, 0.125, 0.02, steel, 24), k * 0.36, y + 0.07, z));   // three cups on top, as a Carrier wears
    const d = new T.Mesh(new T.SphereGeometry(0.105, 20, 12, 0, PI * 2, 0, PI / 2), glass); d.scale.y = 1.25; holder.add(at(d, k * 0.36, y + 0.08, z)); }
  holder.add(at(box(W + 0.1, 0.035, 0.5, 0.012, steel), 0, 0.018, 0.3)); for (let i = -3; i <= 3; i++) { const c = noInk(box(0.09, 0.006, 0.13, 0.002, i % 2 ? dark : slatY)); holder.add(at(c, i * 0.22, 0.04, 0.47)); }   // the sill
  const N = 7, h = H / N, slats = []; for (let i = 0; i < N; i++) { const g = new T.Group(); g.add(box(W - 0.05, h * 0.94, 0.05, 0.014, i === 0 ? slatY : slatM)); g.add(at(box(W - 0.12, 0.022, 0.02, 0.006, dark), 0, 0, 0.026)); holder.add(at(g, 0, h * (i + 0.5), 0.24)); slats.push(g); }
  holder.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== glass && o.material !== black; o.receiveShadow = true; } });
  return { holder, moving: slats.concat([shut], busy), tick(f, open) {
    for (let i = 0; i < N; i++) { const y = h * (i + 0.5) + open * (H + 0.02); slats[i].position.y = Math.min(y, H + 0.13); slats[i].visible = y < H + 0.1; }   // (each into the head, and there no more)
    const on = open > 0.02; shut.visible = !on; busy.forEach((g, k) => { g.visible = on && (f / 9 | 0) % 4 >= k; }); } };
}
