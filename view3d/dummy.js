// THE PRACTICE DUMMY (view3d/dummy.js; docs/CATALOG.md): the catalog's stage's target (js/showcase.js). The owner, 2026-11-30, asked what a tapped creature's attack should land on:
// "Have like in an attack dummy, like a dummy on a stick". A sparring dummy on a post: a weighted steel foot ringed in the lab's teal, a steel post, a padded canvas body bound with dark
// straps, a crossbar with padded ends for arms, a sack head with a seam, and a target on its chest. Its front is +x (as the ants' bodies: the view turns it to face its attacker); a
// tile is 1. Its look and size are the agent's, provisional (for the owner to judge). Drawn only by the 3D view (view3d/gameview.js dummy), only on the stage; nowhere in the game.
// view3dDummy(T) -> { holder, sway }: `sway` is the part above the foot, that rocks back when it is hit (its pivot at the foot).
function view3dDummy(T) {
  const std = (c, rough, metal) => new T.MeshStandardMaterial({ color: new T.Color(c), roughness: rough, metalness: metal || 0 });
  const steel = std('#9aa7b4', 0.4, 0.75), dark = std('#2c3540', 0.6, 0.5), teal = std('#19e6c1', 0.45, 0.1), canvas = std('#d8c29a', 0.92), canvasDk = std('#b89f74', 0.95), strap = std('#3b2f27', 0.85), white = std('#f2efe6', 0.8), red = std('#d8463a', 0.7);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const holder = new T.Group(), sway = new T.Group(); holder.add(sway);
  // THE FOOT: a weighted disc with a teal ring and a collar
  holder.add(at(new T.Mesh(new T.CylinderGeometry(0.3, 0.33, 0.07, 24), dark), 0, 0.035, 0));
  holder.add(at(new T.Mesh(new T.CylinderGeometry(0.31, 0.31, 0.018, 24), teal), 0, 0.075, 0));
  holder.add(at(new T.Mesh(new T.CylinderGeometry(0.1, 0.13, 0.08, 16), steel), 0, 0.12, 0));
  // THE POST (rocks with the body: its foot is the pivot)
  sway.add(at(new T.Mesh(new T.CylinderGeometry(0.035, 0.04, 0.62, 12), steel), 0, 0.42, 0));
  sway.add(at(new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.05, 12), dark), 0, 0.5, 0));
  // THE BODY: a padded canvas sack (a lathe: narrow at the waist, full at the chest), bound with three straps
  const prof = []; for (let i = 0; i <= 12; i++) { const t = i / 12, y = 0.52 + t * 0.56, r = 0.16 + 0.07 * Math.sin(Math.PI * Math.pow(t, 0.8)) - (t > 0.92 ? (t - 0.92) * 1.2 : 0); prof.push(new T.Vector2(Math.max(0.02, r), y)); }
  const body = new T.Mesh(new T.LatheGeometry(prof, 18), canvas); sway.add(body);
  for (const [y, r] of [[0.6, 0.185], [0.78, 0.232], [0.96, 0.214]]) sway.add(at(new T.Mesh(new T.CylinderGeometry(r, r, 0.035, 18), strap), 0, y, 0));
  // THE TARGET on its chest, facing +x: white and red rings, a teal bullseye
  const ring = (r0, r1, m, dx) => { const g = new T.RingGeometry(r0, r1, 24); g.rotateY(Math.PI / 2); return at(new T.Mesh(g, m), 0.232 + dx, 0.87, 0); };
  sway.add(ring(0.1, 0.13, red, 0.001)); sway.add(ring(0.06, 0.1, white, 0.002)); sway.add(ring(0.03, 0.06, red, 0.003));
  { const g = new T.CircleGeometry(0.03, 16); g.rotateY(Math.PI / 2); sway.add(at(new T.Mesh(g, teal), 0.236, 0.87, 0)); }
  // THE ARMS: a crossbar through the shoulders, padded at its ends, tied on with straps
  { const bar = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 0.78, 10), steel); bar.rotation.x = Math.PI / 2; sway.add(at(bar, 0, 0.94, 0)); }
  for (const s of [-1, 1]) { const pad = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.2, 12), canvasDk); pad.add(at(new T.Mesh(new T.SphereGeometry(0.06, 12, 8), canvasDk), 0, 0.1, 0)); pad.add(at(new T.Mesh(new T.SphereGeometry(0.06, 12, 8), canvasDk), 0, -0.1, 0)); pad.rotation.x = Math.PI / 2; sway.add(at(pad, 0, 0.94, s * 0.32));
    sway.add(at(new T.Mesh(new T.CylinderGeometry(0.066, 0.066, 0.03, 12), strap), 0, 0.94, s * 0.3).rotateX(Math.PI / 2)); }
  // THE HEAD: a sack on a short neck, its seam round it, a tie at its top
  sway.add(at(new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.06, 12), canvasDk), 0, 1.1, 0));
  const head = new T.Mesh(new T.SphereGeometry(0.125, 18, 14), canvas); head.scale.set(1, 1.08, 1); sway.add(at(head, 0, 1.24, 0));
  { const seam = new T.Mesh(new T.TorusGeometry(0.126, 0.007, 6, 28), strap); seam.rotation.x = Math.PI / 2; sway.add(at(seam, 0, 1.24, 0)); }
  sway.add(at(new T.Mesh(new T.ConeGeometry(0.035, 0.07, 10), canvasDk), 0, 1.38, 0));
  holder.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { holder, sway };
}
