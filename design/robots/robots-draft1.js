// THE CIRCUIT'S ROBOTS, draft 1 (docs/FACILITY-CIRCUIT.md §2.1; the owner, 2026-12-04: "different types of robots, and that will stand alone without any creatures. And whenever you challenge
// them, either 2 or 3 creatures will pop out, or maybe just 1 creature"). Four types for the owner to react to; every shape, size and colour the agent's. Each is built in the facility's own look
// (design/props/models/_style.js: pale laminate, graphite, teal trims, emissive lamps) with an ACCENT for its style (its archetype's element), and each carries the HEX CAPSULES its creatures pop out
// of (glass cells with a lit core, in its accent): three, one per creature it can send out. A tile is 1; the front is +z. Nothing here is in the game.
//   ROBOT_DRAFTS[type](accentHex) -> a THREE.Group, standing on y = 0
const ROBOT_DRAFTS = (function () {
  const S = STY, M = S.mat;
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const hexCyl = (r, h, m) => new T.Mesh(new T.CylinderGeometry(r, r, h, 6), m);
  // a hex capsule: a glass cell with a graphite cap at each end and a lit core in the accent (what a creature pops out of)
  function capsule(acc, s) {
    const g = G(), k = (s || 1) * 1.35;
    g.add(at(hexCyl(0.075 * k, 0.03 * k, M.graphite), 0, 0.115 * k, 0));
    g.add(at(hexCyl(0.075 * k, 0.03 * k, M.graphite), 0, -0.115 * k, 0));
    const glass = hexCyl(0.068 * k, 0.2 * k, M.glassTint); glass.userData.noInk = true; g.add(glass);
    const core = new T.Mesh(new T.OctahedronGeometry(0.04 * k, 0), S.glow(acc, 1)); core.scale.set(1, 1.5, 1); core.userData.noInk = true; g.add(core);
    return g;
  }
  // A · THE WARDEN: a tall hexagonal pillar on a hover ring, a visor head with one eye, two slim arms; its three capsules in a rack on its back
  function warden(acc) {
    const g = G(), A = S.std(acc, 0.3, 0.4);
    g.add(at(hexCyl(0.3, 0.06, M.graphite), 0, 0.05, 0));
    const ring = new T.Mesh(new T.TorusGeometry(0.27, 0.025, 8, 6), S.glow(acc, 0.9)); ring.rotation.x = PI / 2; ring.userData.noInk = true; g.add(at(ring, 0, 0.11, 0));
    g.add(at(new T.Mesh(new T.CylinderGeometry(0.2, 0.24, 0.5, 6), M.laminate), 0, 0.42, 0));
    g.add(at(new T.Mesh(new T.CylinderGeometry(0.24, 0.2, 0.42, 6), M.laminate), 0, 0.88, 0));
    g.add(at(hexCyl(0.245, 0.06, A), 0, 0.68, 0));                                         // its accent belt
    g.add(at(new T.Mesh(new T.CylinderGeometry(0.17, 0.2, 0.2, 6), M.laminateDk), 0, 1.18, 0)); g.add(at(hexCyl(0.175, 0.03, M.graphite), 0, 1.29, 0)); // the head
    const visor = S.box(0.22, 0.06, 0.02, S.glow(acc, 1), 0.006); visor.userData.noInk = true; g.add(at(visor, 0, 1.2, 0.165));
    const eye = new T.Mesh(new T.SphereGeometry(0.03, 10, 8), M.white); eye.userData.noInk = true; g.add(at(eye, 0, 1.2, 0.18));
    for (const s of [-1, 1]) {   // the arms
      g.add(at(new T.Mesh(new T.SphereGeometry(0.06, 10, 8), M.steelDk), s * 0.27, 1.02, 0));
      const up = S.box(0.07, 0.32, 0.07, M.laminateDk, 0.015); g.add(at(up, s * 0.3, 0.84, 0.02));
      const lo = S.box(0.06, 0.28, 0.06, M.graphite, 0.012); lo.rotation.x = -0.5; g.add(at(lo, s * 0.3, 0.6, 0.1));
      g.add(at(S.box(0.08, 0.05, 0.08, A, 0.01), s * 0.3, 0.47, 0.18));
    }
    const rack = S.box(0.42, 0.52, 0.08, M.graphite, 0.015); g.add(at(rack, 0, 0.9, -0.24));   // the capsule rack on its back
    [-0.13, 0, 0.13].forEach((x, i) => g.add(at(capsule(acc, 0.9), x, 0.9 + (i === 1 ? 0.06 : 0), -0.33)));
    return g;
  }
  // B · THE HANDLER: a slim walker on two jointed legs, a broad shoulder yoke with a capsule over each shoulder and one on its back, a round head with a band visor
  function handler(acc) {
    const g = G(), A = S.std(acc, 0.3, 0.4);
    for (const s of [-1, 1]) {
      g.add(at(S.box(0.14, 0.05, 0.22, M.graphite, 0.012), s * 0.12, 0.025, 0.03));          // its feet
      const shin = S.box(0.07, 0.34, 0.07, M.steel, 0.012); shin.rotation.x = 0.25; g.add(at(shin, s * 0.12, 0.22, -0.01));
      g.add(at(new T.Mesh(new T.SphereGeometry(0.05, 10, 8), A), s * 0.12, 0.4, -0.05));
      const thigh = S.box(0.09, 0.32, 0.09, M.laminateDk, 0.015); thigh.rotation.x = -0.3; g.add(at(thigh, s * 0.12, 0.56, 0.0));
    }
    g.add(at(S.box(0.3, 0.12, 0.2, M.graphite, 0.02), 0, 0.74, 0));                          // the hips
    g.add(at(new T.Mesh(new T.CylinderGeometry(0.21, 0.15, 0.36, 6), M.laminate), 0, 0.97, 0)); g.add(at(S.box(0.16, 0.12, 0.02, S.glow(acc, 0.9), 0.006), 0, 1.0, 0.19));
    g.add(at(S.box(0.62, 0.08, 0.22, M.laminateDk, 0.02), 0, 1.16, 0));                       // the shoulder yoke
    g.add(at(S.box(0.64, 0.025, 0.23, A, 0.006), 0, 1.2, 0));
    for (const s of [-1, 1]) { g.add(at(capsule(acc, 1), s * 0.27, 1.33, 0)); const arm = S.box(0.06, 0.4, 0.06, M.graphite, 0.012); g.add(at(arm, s * 0.26, 0.95, 0.04)); g.add(at(S.box(0.08, 0.07, 0.08, M.steelDk, 0.012), s * 0.26, 0.73, 0.06)); }
    g.add(at(capsule(acc, 1), 0, 1.15, -0.17));
    const head = new T.Mesh(new T.SphereGeometry(0.12, 14, 10), M.cap); head.scale.set(1, 0.9, 1); g.add(at(head, 0, 1.38, 0.02));
    const band = new T.Mesh(new T.CylinderGeometry(0.125, 0.125, 0.04, 18, 1, true, -1.2, 2.4), S.glow(acc, 1)); band.userData.noInk = true; g.add(at(band, 0, 1.39, 0.02));
    return g;
  }
  // C · THE CARRIER: a squat six-sided drum on four short legs; its capsules stand in a ring on its top, like a revolver's, under a domed lid that lifts to let one out
  function carrier(acc) {
    const g = G(), A = S.std(acc, 0.3, 0.4);
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3;
      const leg = S.box(0.07, 0.3, 0.07, M.graphite, 0.012); leg.rotation.z = -Math.cos(a) * 0.35; leg.rotation.x = Math.sin(a) * 0.35; g.add(at(leg, x, 0.15, z));
      g.add(at(hexCyl(0.06, 0.04, M.rubber), x * 1.15, 0.02, z * 1.15)); }
    g.add(at(hexCyl(0.36, 0.28, M.laminate), 0, 0.42, 0));
    g.add(at(hexCyl(0.37, 0.05, A), 0, 0.3, 0));
    g.add(at(hexCyl(0.33, 0.04, M.graphite), 0, 0.58, 0));
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 6; g.add(at(capsule(acc, 1), Math.cos(a) * 0.17, 0.72, Math.sin(a) * 0.17)); }
    const dome = new T.Mesh(new T.SphereGeometry(0.3, 6, 6, 0, TAU, 0, PI / 2), M.glass); dome.userData.noInk = true; g.add(at(dome, 0, 0.6, 0));
    const eyeBar = S.box(0.26, 0.05, 0.02, S.glow(acc, 1), 0.006); eyeBar.userData.noInk = true; g.add(at(eyeBar, 0, 0.44, 0.32));
    g.add(at(new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.25, 6), M.steel), 0.18, 0.95, -0.12));   // an antenna
    const tip = new T.Mesh(new T.SphereGeometry(0.025, 8, 6), S.glow(acc, 1)); tip.userData.noInk = true; g.add(at(tip, 0.18, 1.08, -0.12));
    return g;
  }
  // D · THE ORBITER: a floating sphere held in a six-sided frame over a lit plinth, its three capsules circling it
  function orbiter(acc) {
    const g = G(), A = S.std(acc, 0.3, 0.4);
    g.add(at(hexCyl(0.22, 0.08, M.graphite), 0, 0.04, 0));
    const pad = hexCyl(0.16, 0.012, S.glow(acc, 0.8)); pad.userData.noInk = true; g.add(at(pad, 0, 0.085, 0));
    const beam = new T.Mesh(new T.CylinderGeometry(0.05, 0.12, 0.5, 6, 1, true), new T.MeshBasicMaterial({ color: S.col(acc), transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide })); beam.userData.noInk = true; g.add(at(beam, 0, 0.34, 0));
    const core = new T.Mesh(new T.SphereGeometry(0.2, 20, 14), M.cap); g.add(at(core, 0, 0.82, 0));
    for (let i = 0; i < 6; i++) { const a = i * PI / 3, r = 0.27; const bar = S.box(0.03, 0.5, 0.03, M.steelDk, 0.006); g.add(at(bar, Math.cos(a) * r, 0.82, Math.sin(a) * r)); }
    g.add(at(new T.Mesh(new T.TorusGeometry(0.27, 0.02, 6, 6), A), 0, 1.07, 0).rotateX(PI / 2));
    g.add(at(new T.Mesh(new T.TorusGeometry(0.27, 0.02, 6, 6), A), 0, 0.57, 0).rotateX(PI / 2));
    const lens = new T.Mesh(new T.SphereGeometry(0.07, 14, 10), S.glow(acc, 1)); lens.scale.z = 0.4; lens.userData.noInk = true; g.add(at(lens, 0, 0.84, 0.19));
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.4; const c = capsule(acc, 0.95); c.rotation.z = 0.3; g.add(at(c, Math.cos(a) * 0.46, 0.75 + (i - 1) * 0.08, Math.sin(a) * 0.46)); }
    return g;
  }
  return { warden, handler, carrier, orbiter };
})();
