// THE CIRCUIT'S ROBOT, THE CARRIER (view3d/robot.js; docs/FACILITY-CIRCUIT.md §2.1). The owner, 2026-12-04, of draft 1's four robots (design/robots/robots-draft1.png): "I like the carrier"; then
// "All Carriers, each in its style's colour". A squat six-sided drum on four short legs, pale laminate, a band and an eye bar in its style's colour, its three hex capsules (what its creatures pop out
// of) standing in a ring under a glass dome on its top, an antenna with a lit tip. Built as the draft built it (design/robots/robots-draft1.js carrier), with materials of its own here (the props' style
// kit is not in the view's scope). A tile is 1; its front is +z; it stands on y = 0.
//   view3dCarrier(T, accentHex) -> { holder, cores: [the three capsules' lit cores], setFull(n) (n of the three still holding a creature: the others' cores dark) }
function view3dCarrier(T, acc) {
  const lin = hex => new T.Color(hex).convertSRGBToLinear();
  const std = (hex, metal, rough) => { const m = new T.MeshStandardMaterial({ metalness: metal, roughness: rough }); m.color = lin(hex); return m; };
  const glow = (hex, k) => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(hex); if (k != null && k !== 1) m.color.multiplyScalar(k); return m; };
  const laminate = std('#dbeaee', 0.05, 0.45), graphite = std('#1c2027', 0.7, 0.45), rubber = std('#0c0e12', 0.1, 0.85), steel = std('#8a929e', 0.9, 0.35), band = std(acc, 0.3, 0.4);
  const glass = new T.MeshStandardMaterial({ color: lin('#cfe6ff'), transparent: true, opacity: 0.28, metalness: 0, roughness: 0.04, depthWrite: false });
  const glassTint = new T.MeshStandardMaterial({ color: lin('#8fe3f0'), transparent: true, opacity: 0.4, metalness: 0, roughness: 0.05, depthWrite: false });
  const lit = glow(acc, 1), dark = std('#2a3038', 0.4, 0.6);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const hexCyl = (r, h, m) => new T.Mesh(new T.CylinderGeometry(r, r, h, 6), m);
  const holder = new T.Group(), cores = [];
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3;   // its four short legs
    const leg = cbox(0.07, 0.3, 0.07, 0.012, graphite); leg.rotation.z = -Math.cos(a) * 0.35; leg.rotation.x = Math.sin(a) * 0.35; holder.add(at(leg, x, 0.15, z));
    holder.add(at(hexCyl(0.06, 0.04, rubber), x * 1.15, 0.02, z * 1.15)); }
  holder.add(at(hexCyl(0.36, 0.28, laminate), 0, 0.42, 0));        // the drum
  holder.add(at(hexCyl(0.37, 0.05, band), 0, 0.3, 0));             // its band, in its style's colour
  holder.add(at(hexCyl(0.33, 0.04, graphite), 0, 0.58, 0));         // its top
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 6, k = 1.35, c = new T.Group();   // the three capsules
    c.add(at(hexCyl(0.075 * k, 0.03 * k, graphite), 0, 0.115 * k, 0)); c.add(at(hexCyl(0.075 * k, 0.03 * k, graphite), 0, -0.115 * k, 0));
    const gl = hexCyl(0.068 * k, 0.2 * k, glassTint); gl.userData.noInk = true; c.add(gl);
    const core = new T.Mesh(new T.OctahedronGeometry(0.04 * k, 0), lit); core.scale.set(1, 1.5, 1); core.userData.noInk = true; c.add(core); cores.push(core);
    holder.add(at(c, Math.cos(a) * 0.17, 0.72, Math.sin(a) * 0.17)); }
  const dome = new T.Mesh(new T.SphereGeometry(0.3, 6, 6, 0, Math.PI * 2, 0, Math.PI / 2), glass); dome.userData.noInk = true; holder.add(at(dome, 0, 0.6, 0));
  const eye = cbox(0.26, 0.05, 0.02, 0.006, lit); eye.userData.noInk = true; holder.add(at(eye, 0, 0.44, 0.32));
  holder.add(at(new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.25, 6), steel), 0.18, 0.95, -0.12));   // its antenna
  const tip = new T.Mesh(new T.SphereGeometry(0.025, 8, 6), lit); tip.userData.noInk = true; holder.add(at(tip, 0.18, 1.08, -0.12));
  holder.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const setFull = n => { cores.forEach((c, i) => { c.material = i < n ? lit : dark; }); };
  return { holder, cores, setFull };
}
