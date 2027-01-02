// THE BOARD (js/flipboard.js; docs/QUEST-LINE.md; the owner, 2027-01-01, of the three drawn: "I like the second one more", THE FLIP BOARD): the Circuit's flip board on the Main Hallway's wall, whole: its case, rails and feet
// (design/props/models/flipboard.js PROPS.flipboard.make), its face of names on flaps with your WINs and your name (boardPaint, js/flipboard.js, drawn again only when something on it changes or its flaps are turning, 20 times a
// second), and its clock, which tells the time. Left out while the camera is behind its wall.  (T, GM.boardBits(), { toon }) -> { holder, tick(V, frame, behind) }
function view3dFlipboard(T, bits, o) {
  const M = PROPS.flipboard.make(false), q = M.in, A = M.at, holder = new T.Group(), live = m => { m.userData.noInk = true; m.userData.dynamic = true; m.castShadow = m.receiveShadow = false; return m; };
  o.toon(M.g); M.g.userData.inkGroup = true; M.g.traverse(m => { if (m.isMesh) m.castShadow = true; }); holder.add(M.g);
  const page = (w, h, px) => { const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return { c, t, g: c.getContext('2d') }; };
  const put = (w, h, t, x, y, z, clear) => { const m = live(new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: !!clear, toneMapped: false }))); m.position.set(x, y, z); q.add(m); return m; };
  const P = page(A.face.w, A.face.h, 300), face = put(A.face.w, A.face.h, P.t, 0, A.face.y, A.face.z), C = A.clock, N = page(C.r * 2, C.r * 2, 360), dial = put(C.r * 2, C.r * 2, N.t, C.x, C.y, C.z, true); if (N.g && N.g.fillRect) bits.clock(N.g, N.c.width);
  // the clock's hands: each a thin bar on a pivot at its middle
  const hands = [[0.045, 0.15, '#10161c'], [0.032, 0.23, '#10161c'], [0.014, 0.27, '#e0362c']].map(([w, l, h], i) => { const g = new T.BoxGeometry(w, l, 0.008); g.translate(0, l / 2 - 0.02, 0); g.boundingSphere = new T.Sphere(new T.Vector3(), C.r); /* (the clock's own round: whether a hand is in the picture does not turn with the time) */ const m = live(new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(h).convertSRGBToLinear() }))); m.position.set(C.x, C.y, C.z + 0.01 + i * 0.01); q.add(m); return m; });
  let stamp = null, fonts = false, sec = -1; try { if (document.fonts && document.fonts.load) Promise.all(['italic 900 40px "BV Barlow"', 'italic 700 40px "BV Chakra"'].map(f => document.fonts.load(f))).then(() => { fonts = true; }, () => {}); } catch (e) { /* its own letters come later */ }   // (fetched when first asked for: the face is drawn again once they are here)
  return { holder, tick(V, f, behind) {
    holder.visible = !behind; if (behind) return; if (V.stamp !== stamp || fonts) { stamp = V.stamp; fonts = false; if (P.g && P.g.fillText) bits.face(P.g, P.c.width, P.c.height, V.o); P.t.needsUpdate = true; }
    if (sec !== Math.floor(f / 30)) { sec = Math.floor(f / 30); bits.hands().forEach((v, i) => { hands[i].rotation.z = -v * Math.PI * 2; }); } face.material.color.setScalar(0.25 + 0.71 * V.lit); dial.material.color.setScalar(0.4 + 0.56 * V.lit); } };
}
