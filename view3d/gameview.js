// THE GAME'S 3D VIEW (view3d/gameview.js; docs/VIEW-3D.md). The owner, 2026-11-16, having tried round 2's direction 1 (CRYSTAL LAB 3D) on a test page, asked "Can we build the full
// game up to this point?" and chose "The real game in 3D": the actual game drawn in that look, built area by area; its rules, squad, creatures, cards and saves as they are; behind a
// switch while it grows (js/view3d.js). This is the view itself: the last part of dist/view3d.js (tools/view3d.js), made once the game has started, drawn by the game once a frame.
//   THE CAMERA   the game's own: the same angle (2:1, 30 degrees down), the same scale (a tile TILE_W px across) and on the player as the game's is (js/facilityplay.js _fpP), so a
//                point of the world is on the screen exactly where the game's own drawing puts it, and every 2D drawing laid over the picture (bars, plates, effects, marks, taps) lies
//                where it did. (Turning it waits for the effects in 3D: the 2D ones are drawn for this angle.)
//   THE WORLD    the lab's floors and the arena (view3d/gamemap.js VIEW3D_ROOMS: stage 1 the lab's ground floor, stage 2 its other floors and the arena), read from the running game and built in the look as the test page builds it (design/style-evolution/live/
//                floor.js), with its stairs, its doors opening and shutting as the game's do, the walls in front of the room you are in sunk, and each room as lit as the game has it
//   THE LIGHT    the game's own (js/facilitystyle.js: the room you are in lit, the others dark, a pool of light at an open door; a blackout): a map of the tiles, written from the game's
//                levels and laid on the world's every surface by the tile in front of it, as dark as the game lays its dark on: the room you are in too, at the game's lit level (FP_LIT,
//                the owner's "two fifths darker", 2026-11-09). (The owner, 2026-11-16, of the 3D view's room as bright as the chosen pictures and as dark as the game's, tried side by side:
//                "Definitely liking the dark mode more".)
//   THE BODIES   the cube, the eggs and the evolved forms from their own 3D models (the ones their sprites are baked from, with the bakers' own table: VIEW3D_JOBS), at the sprites'
//                scale, turned and posed as the sprites' frames are chosen (js/hdsprites.js, js/evolution.js _evoFrame); the ants from the ant model at the game's own measures
//                (js/bugs3d.js). A body stands where the game has the unit, on its floor. (The 2D drawing put a unit's feet half a tile up the screen from there: the game draws a unit's
//                bars and plates from where this view stands it, js/view3d.js view3dFeet.)
//   THE FLOOR'S MARKS that are play (pools, fire, acid, auras, the long-press ring) are the game's own 2D drawing, made into a layer of their own and laid on the floor under all that
//                stands on it (view3d/core.js `fx`)
//   THE ATTACKS  in 3D, form by form (view3d/attacks.js: its registry; stage 5, the Frost Maw's three first): a form's attacks' body motion, and the effects of the game's it draws in 3D,
//                each claimed for the frame so the game leaves out its 2D drawing of exactly that effect (js/view3d.js view3dOwnsFx)
//   NOT YET      everything else is the game's own 2D drawing over the picture: the other creatures, the clones, the other effects, the pickups, the stations, the panels; the other areas
// In scope: T, the forms and the props' models, the kit, chamber, styles and floor, the core (view3d/core.js), VIEW3D_GAME and `map` (view3d/gamemap.js), VIEW3D_JOBS, and
// opts = { canvas (the view's own), game (the game's canvas) }.
const GAMEVIEW = (function () {
  const GM = VIEW3D_GAME, game = opts.game, canvas = opts.canvas, TAU = Math.PI * 2, K = cellKey, JOBS = VIEW3D_JOBS;
  const q = String((typeof location !== 'undefined' && location.search) || ''), arg = (k, d) => { const m = new RegExp('[?&]' + k + '=([\\d.]+)').exec(q); return m ? parseFloat(m[1]) : d; };
  const state = { ink: arg('ink', 1) !== 0, shadows: arg('shadows', 1) !== 0, sharp: Math.max(1, Math.min(2, arg('sharp', 1))) };   // (?ink=0 ?shadows=0 ?sharp=1.5, as the test page; the game's own canvas is drawn at one pixel a point)
  const CLAY = /[?&]clay(?:[=&]|$)/.test(q) && !/[?&]clay=0/.test(q) && typeof clayKit === 'function' ? { kit: null, ids: new Set(['adobe', 'dustfeeler', 'hydrastone', 'player', 'player_angry']) } : null;   // (?clay: THE CLAY LOOK, clayBody; DUSTJAW's was the worm's: the new one, 2026-12-29, has none)
  const SHADOWS = state.shadows; let lowWas = null;   // (?shadows=0 as the address asks; GRAPHICS: LOW takes them away too, gfxLow below)
  const CORE = view3dCore({ canvas, state, map, dK: 0.008 }), { scene, ctx: look, tagInk, mergeRigid, antBody } = CORE;
  // Round Junction's railing, broken where the big MUD PUP climbs out, and a piece here and there (its centre -206.5, 297.5; its rail 9 tiles out; which, the agent's)
  const PUP_RING = [[-204.0, 306.1, 1.75], [-198.6, 302.1, 0.7], [-214.9, 301.2, 0.7], [-211.6, 290.0, 0.7]], PUP_HOLES = { sd_junction_ring_w: PUP_RING, sd_junction_ring_e: PUP_RING, sd_junction_nest: PUP_RING };
  const world = CORE.buildWorld(map.lab, { live: true, railCuts: { sd_central_walk_e: [[-203.5, 275.5, -203.5, 277.5], [-203.5, 258.5, -203.5, 260.5]] }, railHoles: PUP_HOLES });
  if (world.bodega) { tagInk(world.bodega.mv); if (world.bodega.ace) tagInk(world.bodega.ace.mv); }   // (THE CASINO's moving lights and its sign: view3d/bodega.js)
  if (world.graft) tagInk(world.graft.mv);   // (GRAFT's garden: its screens and its water, view3d/graftlab.js)
  // (Round Junction is one ring in two halves: the walls in front of either sink while you are in the other, so from its west side the bank where the big MUD PUP climbs out is seen)
  { const RW = 'sd_junction_ring_w', RE = 'sd_junction_ring_e'; for (const G of world.groups) for (const L of new Set([G.hide].concat(G.hides || []))) if (L && L.includes(RW) !== L.includes(RE)) L.push(L.includes(RW) ? RE : RW); }
  // THE LOW CAMERA (view3d/lowcam.js; docs/VIEW-3D.md §8; the owner, 2026-11-23: "B"): with its switch (?cam=low), the camera is a perspective one behind and above the player and the ground bends
  // away; without it, null, and everything here is as it was
  const LOW = GM.camLow ? view3dLowCam() : null; if (LOW) { CORE.inkU.dK.value = LOWCAM.dK; LOW.wrapMat(CORE.idMat); }
  // (THE LOW CAMERA, the owner, 2026-11-23, after trying it: a long piece bends with the world, cut finer once (lowcam.js tessellate: "this pipeline ... doesn't bend properly"); each room's
  // things tagged with their room, so another room's are not drawn past LOWCAM.seeRoom ("it needs to load less in"))
  const LOW_CUT = LOW ? LOW.tessellate(scene) : null;
  if (LOW) for (const id of world.order) world.rooms[id].g.traverse(o => { o.userData.lowRoom = id; });

  // ── THE CAMERA: the game's projection (_fpP), as a camera. A world unit is a tile; the game's (x, y) is three's (x, z); a height of h of the game's px is h / UPX ──
  const TW = GM.TILE_W, TH = GM.TILE_H, UNIT = TW * Math.SQRT2, ELV = Math.asin(TH / TW), UPX = UNIT * Math.cos(ELV);   // (ELV: not EL, which is the forms' element)   // (UNIT: px across the screen a unit; UPX: px up the screen a unit of height)
  // THE SEWERS' RUBBLE IN 3D (the owner, 2026-11-27: "The rubble patches in the sewers are messed up", then "it's the low cam view"): a patch of rubble was the game's 2D drawing, a pile painted
  // in the plane of the line it chokes, its picture made for the first quarter turn; seen from the other side, or through the low camera, its flat stones stood up as arches. In the Sewers the
  // view now builds its own pile (then: "The rubble should match the color of the walls and walking area, and it should be larger and should piece together with other clumps"): broken
  // stones in the Sewers' own concrete, as its walls and walkways are seen lit (RUBBLE_PILE.cols), heaped along the whole line it chokes, end to end, about RUBBLE_PILE.h tiles high and RUBBLE_PILE.deep
  // tiles through, the stones overlapping into one fall; whole till it is drilled through, then a few low stones left at its foot (GM.rubble, each frame in draw). One mesh a state. The game no
  // longer draws these patches over the picture (keeps). The Nest's rubble is as it was. The sizes and the colours' mix: the agent's, provisional.
  const RUBBLE_PILE = { h: 1.15, deep: 1.7, per: 16, cols: ['#5f5c4f', '#58564b', '#666252', '#545249', '#615e51', '#6a6553', '#4c4b43', '#6f6a58'] };   // (the walls' and the walkway's concrete as they are seen lit in the Sewers: darker and warmer than their pictures' own greys)
  const RUBBLE3D = new Map();
  // (THE ARENA's rubble too, in its rock's browns: the owner, 2026-11-29, of the flat patch leaning on the rock under the low camera: "Fix that rubble patch")
  const RUBBLE_COLS = { arena: ['#6b5a48', '#5c4d3e', '#77654f', '#4f4336', '#665544', '#7d6a54', '#463b30', '#705e4a'] };
  function rubblePile(it, cleared, cols) {
    const dx = it.b[0] - it.a[0], dy = it.b[1] - it.a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, P = RUBBLE_PILE;
    let sd = 0; for (const ch of String(it.id)) sd = (sd * 31 + ch.charCodeAt(0)) >>> 0; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const base = new T.IcosahedronGeometry(1, 0), bp = base.attributes.position, pos = [], col = [], M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), Sv = new T.Vector3(), C = new T.Color();
    const n = Math.round(L * P.per * (cleared ? 0.22 : 1));
    for (let i = 0; i < n; i++) {
      const t = -0.02 + rnd() * 1.04, ac = (rnd() + rnd() + rnd() - 1.5) / 1.5 * (P.deep / 2) * (cleared ? 1.2 : 1), edge = Math.min(1, Math.min(t, 1 - t) * L / 0.8 + 0.35);   // (along it, a little past its ends; across it, most near the middle; lower at its ends)
      const hump = cleared ? 0 : Math.max(0, 1 - Math.pow(ac / (P.deep / 2), 2)) * P.h * Math.max(0.25, Math.min(1, edge)), y = cleared ? 0.02 : rnd() * hump;
      const r = cleared ? 0.07 + rnd() * 0.1 : (0.16 + rnd() * 0.22) * (1.25 - 0.5 * y / P.h), x = it.a[0] + ux * t * L + nx * ac, z = it.a[1] + uy * t * L + ny * ac;
      E.set(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28); Q.setFromEuler(E); Sv.set(r * (0.8 + rnd() * 0.7), r * (0.55 + rnd() * 0.45), r * (0.8 + rnd() * 0.7)); V.set(x, GM.liftPx(x, z) / UPX + y + r * 0.25, z); M.compose(V, Q, Sv);
      C.set((cols || P.cols)[Math.floor(rnd() * (cols || P.cols).length)]).convertSRGBToLinear(); const sh = 0.9 + rnd() * 0.2;
      for (let k = 0; k < bp.count; k++) { V.fromBufferAttribute(bp, k).applyMatrix4(M); pos.push(V.x, V.y, V.z); col.push(C.r * sh, C.g * sh, C.b * sh); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.02, flatShading: true })); m.castShadow = true; m.receiveShadow = true; return m;
  }
  try { for (const it of ((GM.fp && GM.fp.items) || [])) { if (it.fp !== 'wdecor' || it.kind !== 'rubble' || !it.rubble || !it.a || !it.b) continue; const R = GM.rubble(it.rubble); if (!R || !/^(sewers|arena$)/.test(R.room || '')) continue; const rc = RUBBLE_COLS[R.room] || null;
      const holder = new T.Group(), states = { whole: new T.Group(), cleared: new T.Group() }; states.whole.add(rubblePile(it, false, rc)); states.cleared.add(rubblePile(it, true, rc));
      for (const st of ['whole', 'cleared']) holder.add(states[st]); states.cleared.visible = false; world.g.add(holder); if (!world.props) world.props = {};
      world.props['rubble:' + it.id] = { g: holder, s: { kind: 'rubble', state: 'whole' }, states }; RUBBLE3D.set(it.id, { rubble: it.rubble, states, open: null }); } } catch (e) { RUBBLE3D.clear(); world.rubbleError = String((e && e.stack) || e); if (typeof console !== 'undefined') console.error('the sewer rubble: ' + world.rubbleError); }
  function rubbleTick() { for (const r of RUBBLE3D.values()) { const R = GM.rubble(r.rubble), open = !!(R && R.open); if (open === r.open) continue; r.open = open; r.states.whole.visible = !open; r.states.cleared.visible = open; } }
  const DIR = new T.Vector3(Math.cos(ELV) * Math.SQRT1_2, Math.sin(ELV), Math.cos(ELV) * Math.SQRT1_2), UPV = new T.Vector3(-Math.sin(ELV) * Math.SQRT1_2, Math.cos(ELV), -Math.sin(ELV) * Math.SQRT1_2);
  const cam = LOW ? new T.PerspectiveCamera(LOWCAM.fov, 1, LOWCAM.near, LOWCAM.far) : new T.OrthographicCamera(-1, 1, 1, -1, 10, 90), BACK = 40, at = new T.Vector3(), SCR = new T.Vector3(); CORE.SEE(cam);   // (SCR: screenNow's point, kept)
  // TURNED AND ZOOMED (js/view3d.js VIEW3D.turn, VIEW3D.zoom; the owner, 2026-11-17, of the demo: "I could rotate the camera and zoom in zoom out"; asked how: "90° steps"): it swings round
  // the vertical to the quarter turn chosen, a quarter in SWING s (js/config.js turns the game's own drawing over it the same way, and while it swings that drawing waits); its picture is scaled
  // about the screen's middle, as the game's drawing over it is (js/view3d.js view3dWorldBegin). SWIPED (a finger, js/view3d.js VIEW3D.twist): it goes round with the finger, at once,
  // off its quarter turn; let go, it swings to the quarter turn it settles on. Off a quarter turn, as in a swing, the game's drawing over it waits.
  const SWING = 0.4; let yaw = 0;
  const twist = () => GM.viewTwist || 0, yawWant = () => (GM.viewTurn || 0) * Math.PI / 2 + twist(), yawLeft = () => { const d = yawWant() - yaw; return d - Math.round(d / (2 * Math.PI)) * 2 * Math.PI; };   // (the short way round)
  const turning = () => Math.abs(yawLeft()) > 1e-4 || Math.abs(twist()) > 1e-4;
  const wrapA = d => Math.atan2(Math.sin(d), Math.cos(d));
  const acrossTurn = (dir, a0) => { const d1 = wrapA(dir - a0), d2 = wrapA(dir + Math.PI - a0); return Math.abs(d1) <= Math.abs(d2) ? d1 : d2; };   // CARD BATTLES lined up: the turn to look across the line from whichever side is nearer
  // A CARD BATTLE SEEN WHOLE (the owner, 2026-11-17, of a battle under the arena's observatory: "I can't see shit [...] make sure that all the creatures are visible. Make objects transparent, whatever it
  // takes"): while a battle is on, four times a second, a line goes from each fighter (at its feet, its middle and its head) towards the camera (the camera has no perspective: one direction for all).
  // A thing the camera draws that the line passes through (a tower, a lamp, a truck, a roof) is drawn see-through; a tile of a wall or a floor (the instanced sets: one tile at a time, by its box) is left
  // out; both until it is out of the way or the battle is over. Each material's see-through copy is made once; the sets' tiles' boxes are found once a battle.
  const RC = new T.Raycaster(), seeFrom = new T.Vector3(), faded = new Map(), fadeOf = new Map(), cut = new Map(); let seeAt = -1e9, seeList = null, seeSets = null, seeBoxes = null;
  RC.layers.enableAll();   // (the built world is on layers 1 to 3, its ink and its shadows' copies: view3d/core.js; a line on layer 0 alone passed through all of it)
  const SEE_UP = [0.15, 0.55, 0.95], SEE_ALPHA = 0.2, seeFeet = new T.Vector3(), seeDir = new T.Vector3(), seeRay = new T.Ray(), seeM = new T.Matrix4(), ZERO = new T.Matrix4().makeScale(0, 0, 0);
  function seeable(o) { if (!o.layers.test(cam.layers)) return false; for (let p = o; p && p !== scene; p = p.parent) { if (!ownShown(p)) return false; if (p.userData && (p.userData.body || p.userData.fx3d)) return false; } return true; }   // (fx3d: an attack's effect, view3d/attacks.js)
  function fadedMat(m) { let f = fadeOf.get(m); if (!f) { f = m.clone(); f.onBeforeCompile = m.onBeforeCompile; if (m.customProgramCacheKey) f.customProgramCacheKey = m.customProgramCacheKey; f.transparent = true; f.opacity = SEE_ALPHA * (m.opacity === undefined ? 1 : m.opacity); f.depthWrite = false; fadeOf.set(m, f); } return f; }
  function seeFind() {   // once a battle: what may stand in the way (what the camera draws, but the bodies), and each instanced set's tiles' boxes
    seeList = []; seeSets = []; seeBoxes = [];
    scene.traverse(o => { if (!o.isMesh || !seeable(o)) return;
      const pos = o.geometry.attributes.position;
      if (!o.isInstancedMesh && pos && pos.array) { seeList.push(o); return; }
      if (!o.isInstancedMesh) { if (o.geometry.boundingBox) { o.updateMatrixWorld(); seeBoxes.push({ o, box: o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld) }); } return; }   // (a room's things merged, its points let go once drawn: by its box)
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); o.updateMatrixWorld(); const boxes = [];
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, seeM); seeM.premultiply(o.matrixWorld); boxes.push(o.geometry.boundingBox.clone().applyMatrix4(seeM)); }
      seeSets.push({ o, boxes }); });
  }
  // a mesh whose points were let go after it was listed (a room's things merged once drawn, view3d/core.js) is tested by its box from then on: a line through freed points threw, and turned the
  // see-through off for good (2026-11-27, seen with the close-up walking into a room)
  function seeKeep() { if (!seeList.some(o => !(o.geometry.attributes.position && o.geometry.attributes.position.array))) return;
    seeList = seeList.filter(o => { if (o.geometry.attributes.position && o.geometry.attributes.position.array) return true; if (o.geometry.boundingBox) { o.updateMatrixWorld(); seeBoxes.push({ o, box: o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld) }); } return false; }); }
  function seeRestore() { for (const [o, m] of faded) o.material = m; faded.clear(); for (const [k, v] of cut) { v.o.setMatrixAt(v.i, v.m); v.o.instanceMatrix.needsUpdate = true; } cut.clear(); seeList = seeSets = seeBoxes = null; seeSig = null; }
  let seeBroke = false;   // (a failure here turns it off and puts everything back: it never stops the view)
  // FLUX MOVE ON THE HEXES (js/fluxmove.js; build 2026-11-17ee): a prop the Flux technician moved is put on its hex's middle and turned by sixths, when the game says something moved (its stamp)
  let fluxSeen = -1;
  // THE FLASKS GONE OFF (js/hazards.js; build 2026-11-17hq): a flask that went off is off its tile until it comes back (GM.solidOpen): not drawn here as long, as the 2D game does not draw it
  let hazIds = null;
  function hazardSync() { if (!world.props) return; if (!hazIds) hazIds = Object.keys(world.props).filter(id => { const p = world.props[id]; return !!(p && p.s && /^hazard_/.test(String(p.s.kind || ''))); });
    for (const id of hazIds) { const p = world.props[id], on = !GM.solidOpen(id); if (p.g.visible !== on) p.g.visible = on; } }
  function fluxSync() { const st = GM.fluxStamp * 1000 + GM.fluxMoves; if (st === fluxSeen || !world.props) return; fluxSeen = st;
    for (const id of Object.keys(world.props)) { const p = world.props[id]; if (!p || !p.moves) continue; const fp = GM.fluxPlace(id); if (!fp) continue; p.g.position.x = fp.x; p.g.position.z = fp.y; const rm = world.rooms[p.s.room]; if (rm && rm.rec.bowl) p.g.position.y = (GM.liftPx(fp.x, fp.y) - (rm.rec.base || 0)) / UPX;   /* (THE ARENA'S BOWL: on the floor of the hex it is put on, the bowl's, a terrace's or the rim's) */ p.g.rotation.y = -(fp.two ? fp.dir : 0) * Math.PI / 3 + (p.s.along ? Math.PI / 2 : 0); p.g.updateMatrixWorld(true); } }
  function seeThrough(f0) { if (seeBroke) return; try { seeThroughStep(f0); } catch (e) { seeBroke = true; try { seeRestore(); } catch (x) {} if (typeof console !== 'undefined' && console.warn) console.warn('the battle\'s see-through is off: ' + ((e && e.stack) || e)); } }
  // THE FOLLOWER'S CLOSE-UP (the owner, 2026-11-27: "all sorts of objects on the map should disappear if they're obstructing the creature"): out of a battle, while the camera holds on a member
  // (js/view3d.js view3dFocusCam), that member is kept in sight the same way; what may stand in the way is found again when it walks into another room (seeRoom).
  let seeRoom = null, seeSig = null, seeSame = 0;
  function seeThroughStep(f0) {
    const list = battling() ? GM.battleFighters : holding() ? [] : GM.focusSeen;   // (HOLD'EM: NO see-through at the table, as at blackjack's (build qy) — the counter, stools and casino behind it are the scene the camera was framed on, and fading them washes the felt and leaves stray glass over it; nothing but bodies, which are never faded, stands between the south-east camera and the felt)
    if (!list || !list.length) { if (faded.size || cut.size || seeList) seeRestore(); seeRoom = null; return; }
    if (f0 - seeAt < 15) return; seeAt = f0;
    // in a battle, nothing moved since the last lines (no fighter, the camera, what may stand in the way): the same lines would find the same things, so they are not cast again
    // (2026-12-13, the owner: "Yes, do it next"; docs/VIEW-3D.md §9.8). Out of a battle (the close-up) walls sink and doors slide: cast every time, as before
    if (battling() && seeList) { let sig = DIR.x.toFixed(5) + ',' + DIR.z.toFixed(5) + ',' + cam.position.x.toFixed(4) + ',' + cam.position.y.toFixed(4) + ',' + cam.position.z.toFixed(4);
      for (const a of list) sig += a && Number.isFinite(a.x) ? '|' + a.x.toFixed(4) + ',' + a.y.toFixed(4) + (a.dead ? 'd' : '') : '|-';
      if (sig === seeSig) { seeSame++; return; } seeSig = sig; } else seeSig = null;
    if (!battling()) { const r = list[0] ? GM.roomOf(list[0].x, list[0].y) : null; if (r !== seeRoom) { seeRoom = r; seeList = null; } }
    if (!seeList) seeFind(); seeKeep();
    const hit = new Set(), tiles = new Map(); RC.far = BACK + 20;
    for (const a of list) { if (!a || a.dead || !Number.isFinite(a.x)) continue; const y0 = GM.liftPx(a.x, a.y) / UPX; seeFeet.set(a.x, y0 + 0.02, a.y);
      for (const up of SEE_UP) { seeFrom.set(a.x, y0 + up, a.y); const sd = LOW ? seeDir.copy(cam.position).sub(seeFrom) : DIR; if (LOW) { RC.far = sd.length(); sd.normalize(); } RC.set(seeFrom, sd); seeRay.set(seeFrom, sd);   // (THE LOW CAMERA has perspective: each line its own way, to the camera)
        for (const h of RC.intersectObjects(seeList, false)) hit.add(h.object);   // (seeList holds only meshes whose points are still here: seeKeep)
        for (const B of seeBoxes) if (seeRay.intersectsBox(B.box) && !B.box.containsPoint(seeFeet)) hit.add(B.o);   // (one round the fighter's feet is the room's floor and walls as one: never)
        for (const S of seeSets) for (let i = 0; i < S.boxes.length; i++) if (seeRay.intersectsBox(S.boxes[i]) && !S.boxes[i].containsPoint(seeFrom)) tiles.set(S.o.uuid + ':' + i, { o: S.o, i }); } }
    for (const [o, m] of faded) if (!hit.has(o)) { o.material = m; faded.delete(o); }
    for (const o of hit) if (!faded.has(o)) { faded.set(o, o.material); o.material = Array.isArray(o.material) ? o.material.map(fadedMat) : fadedMat(o.material); }
    const dirty = new Set();
    for (const [k, v] of cut) if (!tiles.has(k)) { v.o.setMatrixAt(v.i, v.m); dirty.add(v.o); cut.delete(k); }
    for (const [k, v] of tiles) if (!cut.has(k)) { const m = new T.Matrix4(); v.o.getMatrixAt(v.i, m); cut.set(k, { o: v.o, i: v.i, m }); v.o.setMatrixAt(v.i, ZERO); dirty.add(v.o); }
    for (const o of dirty) o.instanceMatrix.needsUpdate = true;
  }
  const battling = () => { const B = GM.battleCam; return !!B && B.k > 1e-4; };   // CARD BATTLES (js/cardbattle.js): off the game's own camera, as in a swing, the game's drawing over the picture waits
  const holding = () => { const H = GM.holdemCam; return !!H && H.k > 1e-4; };   // THE HOLD'EM TABLE (js/holdem.js heCam): the same camera zoomed into the casino table, the 2D over the picture waiting the same way
  // the middle of the screen: the player's ground on the camera's floor (the game's _fpCam: the camera rides the player's floor), then TILE_H px up the screen, as _fpP has it
  function place(dt) { const W = game.width, H = game.height, pl = GM.player, k = GM.viewZoom || 1, d = yawLeft(), step = (Math.PI / 2) * (dt || 0) / SWING;
    yaw = !dt || twist() || Math.abs(d) <= step ? yawWant() : yaw + Math.sign(d) * step;
    // A CARD BATTLE's camera (js/cardbattle.js cardBattleCam), or THE HOLD'EM TABLE's (js/holdem.js heCam: the literal zoom into the map table):
    // eased (B.k) to its middle, turned and nearer, in this same scene — never a separate one
    const B = GM.battleCam || GM.holdemCam, bk = B ? B.k : 0, Fc = bk ? null : GM.focusCam, fk = Fc ? Fc.k : 0, fz = fk ? 1 + (Fc.zoom - 1) * fk : 1, elv = ELV + (bk ? (B.pitch - ELV) * bk : 0), kz = k * fz * (bk ? 1 + (B.zoom - 1) * bk : 1);   // (Fc: THE FOLLOWER'S CLOSE-UP, js/view3d.js view3dFocusCam: on a squad member, nearer)
    const a0 = Math.PI / 4 - yaw, a = !bk ? a0 : B.dir === undefined ? a0 - B.yaw * bk : a0 + bk * (B.side ? wrapA(B.dir - a0) : acrossTurn(B.dir, a0)), ca = Math.cos(a), sa = Math.sin(a); DIR.set(Math.cos(elv) * ca, Math.sin(elv), Math.cos(elv) * sa); UPV.set(-Math.sin(elv) * ca, Math.cos(elv), -Math.sin(elv) * sa);   // (lined up, B.dir: it looks across the line, from the side the battle chose or the nearer one)
    cam.left = -W / 2 / UNIT / kz; cam.right = W / 2 / UNIT / kz; cam.top = H / 2 / UNIT / kz; cam.bottom = -H / 2 / UNIT / kz;
    const FA = fk ? focusAim(Fc, a, W / 2 / UNIT / kz, 0.6 * H / 2 / UNIT / kz / Math.max(0.25, Math.sin(elv))) : null;   // (THE FOLLOWER'S CLOSE-UP: the point the camera looks at, so the member stands up and to the right of the middle)
    at.set(pl.visualX + (bk ? (B.x - pl.visualX) * bk : 0) + (fk ? (FA[0] - pl.visualX) * fk : 0), GM.camLift / UPX, pl.visualY + (bk ? (B.y - pl.visualY) * bk : 0) + (fk ? (FA[1] - pl.visualY) * fk : 0)).addScaledVector(UPV, TH / UNIT);
    if (LOW) { placeLow(dt, a0, a, k * fz, B, bk, W, H, Fc, fk); return; }
    cam.position.copy(at).addScaledVector(DIR, BACK); cam.lookAt(at); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
  // THE FOLLOWER'S CLOSE-UP (js/view3d.js view3dFocusCam): where to look so the member stands Fc.right of the screen's half width to the right of the middle and Fc.up of its half height above it.
  // a: the camera's turn (its floor direction toward the camera is (cos a, sin a); the screen's right on the floor (sin a, -cos a)); hw, hh: half the screen's width, and half its height as floor
  // toward the camera, in tiles. The look point is the member moved left and toward the camera by those.
  function focusAim(Fc, a, hw, hh) { const R = 2 * Fc.right * hw, U = 2 * Fc.up * hh; return [Fc.x - Math.sin(a) * R + Math.cos(a) * U, Fc.y + Math.cos(a) * R + Math.sin(a) * U]; }
  // THE LOW CAMERA's place (view3d/lowcam.js): following the player; in a card battle easing to the battle's own camera, today's (where `at` and DIR have it at the battle's full ease)
  const bAt = new T.Vector3(), bUp = new T.Vector3();
  function placeLow(dt, a0, a, k, B, bk, W, H, Fc, fk) { let bHalf = 1, bPitch = ELV;
    if (bk) { const a1 = B.dir === undefined ? a0 - B.yaw : a0 + (B.side ? wrapA(B.dir - a0) : acrossTurn(B.dir, a0)), e1 = B.pitch; bUp.set(-Math.sin(e1) * Math.cos(a1), Math.cos(e1), -Math.sin(e1) * Math.sin(a1));
      bAt.set(B.x, GM.camLift / UPX, B.y).addScaledVector(bUp, TH / UNIT); bHalf = H / 2 / UNIT / (k * B.zoom); bPitch = e1; }
    if (!lowBox) { lowBox = { min: { y: Infinity }, max: { y: -Infinity } }; const bb = new T.Box3(); scene.updateMatrixWorld(true);   // (how low and how high the built world goes, once: the horizon is the lowest floor's, and nothing stands over the top)
      scene.traverse(o => { const g = o.isMesh && o.geometry; if (!g || !g.attributes || !g.attributes.position) return; if (g.boundingBox === null) g.computeBoundingBox(); bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
        if (Number.isFinite(bb.min.y) && Number.isFinite(bb.max.y) && bb.max.y - bb.min.y < 1e4) lowBox.max.y = Math.max(lowBox.max.y, bb.max.y); });
      for (const id in world.rooms) for (const c of world.rooms[id].rec.cells) lowBox.min.y = Math.min(lowBox.min.y, (c[2] || 0) / UPX); lowBox.min.y -= LOW_UNDER; }   // (the lowest floor, and what lies in it: a channel, a pit)
    const FA = fk ? focusAim(Fc, a, LOW_FOCUS_W / k, LOW_FOCUS_H / k) : null;   // (THE FOLLOWER'S CLOSE-UP: so the member stands up and to the right of the middle; the low camera's half screen in tiles, about, at its distance: LOW_FOCUS_W, _H)
    LOW.place(cam, { a, z: k, px: GM.player.visualX + (fk ? (FA[0] - GM.player.visualX) * fk : 0), py: GM.player.visualY + (fk ? (FA[1] - GM.player.visualY) * fk : 0), floorY: GM.camLift / UPX, floorMin: lowBox.min.y, top: lowBox.max.y + LOW_OVER, W, H, dt, B, bk, bPitch, bAt, bHalf }); }
  let lowBox = null; const LOW_UNDER = 1, LOW_OVER = 3, LOW_FOCUS_W = 11, LOW_FOCUS_H = 16;   // (LOW_FOCUS_W, _H: half the low camera's picture, across and up the floor, in tiles at zoom 1: the agent's, tuned by eye)   // (tiles: under the lowest room's floor, a channel's or a pit's bed; over the highest thing built, what a body in the air or an effect may reach)
  // the view's canvas is the game's canvas's size on the page; the picture is the game's canvas's size in its own pixels
  let cssW = 0, cssH = 0, fitAt = -1e9, gw = 0, gh = 0; const onResize = () => { fitAt = -1e9; }; if (typeof window !== 'undefined') window.addEventListener('resize', onResize);
  function fit(f0) { if (f0 - fitAt < 60 && game.width === gw && game.height === gh) return; fitAt = f0; gw = game.width; gh = game.height; const w = game.clientWidth || gw, h = game.clientHeight || gh;
    if (w !== cssW || h !== cssH) { cssW = w; cssH = h; canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; } CORE.resize(); }

  // ── THE LIGHT: a texel a tile, how dark (the game's own dark: its lit room's, a dark room's), laid on every surface of the world by the tile in front of it ──
  const LB = world.bb, X0 = Math.floor(LB[0]) - 3, Z0 = Math.floor(LB[1]) - 3, LW = Math.ceil(LB[2]) - X0 + 4, LH = Math.ceil(LB[3]) - Z0 + 4;
  const ldata = new Uint8Array(LW * LH * 4), ltex = new T.DataTexture(ldata, LW, LH, T.RGBAFormat); ltex.magFilter = ltex.minFilter = T.NearestFilter; ltex.generateMipmaps = false; ltex.needsUpdate = true;
  const LU = { tLight: { value: ltex }, lightBox: { value: new T.Vector4(X0, Z0, 1 / LW, 1 / LH) }, nightCol: { value: new T.Vector3(6 / 255, 11 / 255, 22 / 255) }, power: { value: new T.Vector4(LEAGUE3D.C[0], LEAGUE3D.C[1], 0, 0) } };   // (the game's night: rgba(6, 11, 22), js/facilitystyle.js)
  const lit = [], wallLit = [], halo = new Map(), at4 = (x, y) => ((y - Z0) * LW + (x - X0)) * 4;
  for (const id of world.order) for (const c of world.rooms[id].rec.cells) lit.push({ i: at4(c[0], c[1]), x: c[0], y: c[1], room: id });
  for (const b of world.band.values()) wallLit.push({ i: at4(b.x, b.y), own: b.own });
  for (const b of world.band.values()) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const x = b.x + dx, y = b.y + dy; if (world.band.has(K(x, y)) || world.roomAt(x, y)) continue;   // (just outside a wall: an outer face looks up its wall's light there)
    const i = at4(x, y); let h = halo.get(i); if (!h) halo.set(i, h = []); h.push(at4(b.x, b.y)); }
  // (its second number: what dims when the league takes the Underground's power, view3d/leaguering.js leaguePower: once and for all, a tile, a wall, just outside a wall)
  for (const t of lit) if (leaguePowerRoom(t.room)) ldata[t.i + 1] = 255; for (const t of wallLit) if (leaguePowerRoom(String(t.own))) ldata[t.i + 1] = 255; for (const [i, from] of halo) if (from.some(j => ldata[j + 1])) ldata[i + 1] = 255;
  const newRoom = id => id.slice(0, 11) === 'sd_junction'; for (const t of lit) if (newRoom(t.room)) ldata[t.i + 2] = 255; for (const t of wallLit) if (newRoom(String(t.own))) ldata[t.i + 2] = 255; for (const [i, from] of halo) if (from.some(j => ldata[j + 2])) ldata[i + 2] = 255;   // (its third: Round Junction, lit from wherever you look at it once it is the league's; power.w)
  // the game's level (lv: 0 dark, its lit room's level when lit) as how dark here. MORE LIT UP than the game (the owner, 2026-11-16, of the 3D arena, shown it brighter: "I like the rock color the
  // way it is I think the facilities should be more lit up"; in 3D it supersedes "Definitely liking the dark mode more", build 2026-11-16b): the room you are in at full light (the game's
  // lit level counts as full), a room you are not in as dark as the room you are in was (the game's night, js/facilitystyle.js _fpDarkTileOver, laid on at amt * (1 - lit)), a pool at a
  // door in between; a blackout as dark as the game's own (amt * (1 - lv)): it is play
  // THE SAME LIGHT AS LAST FRAME? What the texel of every tile is worked out from (the game's darkness, its lit level, each room's light, the pools of light at the doors) as last frame:
  // then every texel is what it was, and the walk over every tile of the world (a few thousand, each asking the game its light) is not made again. In a blackout the lamps' and the emergency
  // lights' glow moves with the frame, so it is worked out every frame there. 2026-12-13, measured: docs/VIEW-3D.md §9
  const lSnapN = [], lSnapR = []; let lSnapLen = -1;
  function lightSame(amt, L, bo) {
    const fp = GM.fp; if (bo || !fp || !fp.light) { lSnapLen = -1; return false; }
    let i = 0, j = 0, same = lSnapLen >= 0; const n = (v) => { if (same && lSnapN[i] !== v) same = false; lSnapN[i++] = v; }, r = (v) => { if (same && lSnapR[j] !== v) same = false; lSnapR[j++] = v; };
    n(amt); n(L); r(fp.light); for (const [k, v] of fp.light) { r(k); n(v); } n(fp.pools ? fp.pools.length : -1); if (fp.pools) for (const q of fp.pools) { n(q.x); n(q.y); n(q.s); n(q.r); n(q.k); r(q.rooms); }
    if (i + j !== lSnapLen) same = false; lSnapLen = i + j; return same; }
  function lights() { if (!GM.lightOn) return; const amt = GM.darkAmt, L = Math.max(0.05, GM.lit), bo = GM.blackout, own = {}; let changed = false; if (lightSame(amt, L, bo)) return;
    const dk = lv => Math.round(255 * Math.max(0, Math.min(1, bo ? amt * (1 - Math.min(1, lv)) : amt * (1 - L) * (1 - Math.min(1, lv / L))))), put = (i, v) => { if (ldata[i] !== v) { ldata[i] = v; changed = true; } };
    for (const t of lit) put(t.i, dk(GM.tileLight(t.x, t.y, t.room)));
    for (const t of wallLit) put(t.i, own[t.own] !== undefined ? own[t.own] : (own[t.own] = dk(GM.roomLight(t.own))));
    for (const [i, from] of halo) { let v = 255; for (const j of from) v = Math.min(v, ldata[j]); put(i, v); }
    if (changed) ltex.needsUpdate = true; }
  // (after the colours are made the screen's, so the dark is laid on as the game lays it on: over what is drawn, in the screen's colours)
  function lightPatch(sh) { Object.assign(sh.uniforms, LU);
    sh.vertexShader = 'varying vec2 vLW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 lw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nlw = instanceMatrix * lw;\n#endif\nlw = modelMatrix * lw; vLW = lw.xz + (mat3(modelMatrix) * normal).xz * 0.6; }');
    sh.fragmentShader = 'uniform sampler2D tLight; uniform vec4 lightBox; uniform vec3 nightCol; uniform vec4 power; varying vec2 vLW;\n' + sh.fragmentShader.replace('#include <fog_fragment>', '{ vec4 lt = texture2D(tLight, (floor(vLW + 0.5) - lightBox.xy + 0.5) * lightBox.zw); float sag = lt.g * power.z; if (sag > 0.0) sag *= smoothstep(' + LEAGUE_POWER.near.toFixed(1) + ', ' + LEAGUE_POWER.far.toFixed(1) + ', distance(vLW, power.xy)); gl_FragColor.rgb = mix(gl_FragColor.rgb, nightCol, 1.0 - (1.0 - lt.r * (1.0 - lt.b * power.w)) * (1.0 - sag)); }\n#include <fog_fragment>'); }
  // A ROBOT AS DARK AS WHERE IT STANDS (the owner, 2026-12-29: "Now the robots need darker sprites for the dark areas"): its painted parts are laid towards the night as far as the floor under it is, the room's own dark and the
  // Underground's power taken together (one number a robot a frame); what glows on it, its lamps and its screen, glows on. As it is in a battle. shaded: once, as the body is made, before the low camera's bend is put on it
  const DARKV = 'uniform float bodyDark;\n', DARKF = '{ gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(6.0, 11.0, 22.0) / 255.0, bodyDark); }\n#include <fog_fragment>';
  function shaded(root) { const U = { value: 0 }, done = new Set(); root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && !m.isMeshBasicMaterial && !m.isShaderMaterial && !done.has(m)) { done.add(m); m.onBeforeCompile = sh => { sh.uniforms.bodyDark = U; sh.fragmentShader = DARKV + sh.fragmentShader.replace('#include <fog_fragment>', DARKF); }; } }); return U; }
  function darkAt(x, y) { const tx = Math.round(x), ty = Math.round(y); if (tx < X0 || ty < Z0 || tx >= X0 + LW || ty >= Z0 + LH) return 0; const i = at4(tx, ty), P = LEAGUE_POWER, k = LU.power.value.z; let sag = 0;
    if (k > 0 && ldata[i + 1]) { const d = Math.max(0, Math.min(1, (Math.hypot(x - LEAGUE3D.C[0], y - LEAGUE3D.C[1]) - P.near) / (P.far - P.near))); sag = k * d * d * (3 - 2 * d); } return 1 - (1 - ldata[i] / 255 * (1 - ldata[i + 2] / 255 * LU.power.value.w)) * (1 - sag); }
  function shade(b, x, y) { if (!b.dark) return; const to = battling() || STAGE.sunk ? 0 : darkAt(x, y), at = b.dark.value; b.dark.value = b.shadeAt === stamp - 1 && Math.abs(to - at) > 0.002 ? at + (to - at) * 0.35 : to; b.shadeAt = stamp; }   // (eased, so one stepping through a door does not snap; at once when it comes into sight)
  // ── THE CRYSTAL: its gem turns and bobs in its tank as the game's does (js/game.js), amber when it is hurt, red when it is failing; the bubbles rise ──
  const pa = world.parts, gem = pa.gem || null, gy0 = gem ? gem.position.y : 0, span = pa.tankSpan || [0, 1], bub = (pa.bubbles || []).map((b, i) => ({ b, y: b.position.y, v: 0.16 + (i % 5) * 0.05 })), gemMats = [];
  if (gem) gem.traverse(o => { if (!o.isMesh) return; o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); for (const m of [].concat(o.material)) gemMats.push({ m, c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null }); });
  const GEM_HURT = [null, lin('#ffa83c'), lin('#ff4646')]; let gemBand = 0;
  function crystal(f0) { if (!gem) return; const c = GM.crystal, hp = c && c.maxHealth > 0 ? Math.max(0, Math.min(1, c.health / c.maxHealth)) : 1, band = hp > 0.5 ? 0 : hp > 0.2 ? 1 : 2, tank = GM.tank;
    if (band !== gemBand) { gemBand = band; for (const g of gemMats) { if (!band) { g.m.color.copy(g.c); if (g.e) g.m.emissive.copy(g.e); } else { g.m.color.copy(GEM_HURT[band]); if (g.e) g.m.emissive.copy(GEM_HURT[band]).multiplyScalar(0.6); } } }
    gem.rotation.y = f0 * (0.010 + (1 - hp) * 0.012); gem.position.y = gy0 + Math.sin(f0 * 0.012) * ((tank && tank.rise) || 12) / UPX;
    for (const q of bub) q.b.position.y = span[0] + ((q.y - span[0] + f0 / 60 * q.v) % (span[1] - span[0])); }

  // THE LAIR (view3d/lair.js): once it stands, the Underground's floors are the flagstones' picture, laid by where a floor is, and the rest of its stone keeps its shape and its light, its olive turned to the rock's violet
  // (lairStone: before the lamps' light is laid on; lairPlain: a plain colour, its light already in it, so the lamps' warmth is kept in part). lairOn: 0 or 1, the same for all
  const LAIRU = { lairOn: { value: 0 }, tLair: { value: null }, tLairG: { value: null } }, LAIRT = 'uniform float lairOn;\nvec3 lairTint(vec3 c, float k) { return mix(c, dot(c, vec3(0.34, 0.46, 0.2)) * vec3(0.94, 0.78, 1.36), k * lairOn); }\n';
  function lairFloor(sh) { lightPatch(sh); Object.assign(sh.uniforms, LAIRU); sh.vertexShader = 'varying vec2 vLF;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvLF = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = 'uniform float lairOn; uniform sampler2D tLair; uniform sampler2D tLairG; varying vec2 vLF;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'vec2 lairUv = vec2(vLF.x / 9.7, -vLF.y / 4.85); if (lairOn > 0.5) diffuseColor.rgb *= sRGBToLinear(texture2D(tLair, lairUv)).rgb; else {\n#include <map_fragment>\n}').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (lairOn > 0.5) totalEmissiveRadiance += sRGBToLinear(texture2D(tLairG, lairUv)).rgb;'); }
  function lairStone(sh) { lightPatch(sh); sh.uniforms.lairOn = LAIRU.lairOn; sh.fragmentShader = LAIRT + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = lairTint(diffuseColor.rgb, 0.92);'); }
  function lairPlain(sh) { lightPatch(sh); sh.uniforms.lairOn = LAIRU.lairOn; sh.fragmentShader = LAIRT + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = lairTint(diffuseColor.rgb, 0.7);'); }
  function lairRock(sh) { lightPatch(sh); sh.vertexShader = 'attribute vec2 wn;\n' + sh.vertexShader.replace('(mat3(modelMatrix) * normal).xz * 0.6', 'wn * 0.6'); }   // (its light read a step out from the wall it is cut into, whichever way a facet faces)
  const LAIRP = { floor: lairFloor, stone: lairStone, plain: lairPlain };
  const patched = new Set(); world.g.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (m && !m.isShaderMaterial && !patched.has(m)) { patched.add(m); m.onBeforeCompile = LAIRP[m.userData.lair] || lightPatch; } });

  // ── THE BATTLE STAGE (js/battlestage.js; docs/BATTLE-STAGE.md; the owner, 2026-12-12: "the tiles of the floor that the battle started, and some cosmetic items and furniture of the suiting
  // environment"; "Edges only, looks"): while a battle is on the stage (GM.stage), its floor is laid in the look of the place the battle started, and that place's furniture stands round the field.
  // ONE FLOOR MESH over the stage room's floor, its material the look's (the floor's own hex plate tinted as the room's floor is, or its planks or grating), made once a look; THE FURNITURE the
  // game picked (battleStageFurniture), each piece built from the game's own model as the room's is (its family and variant: view3d/gamemap.js), a set made once a stage and kept, shown while it is
  // that stage. Nothing is made or freed in a frame but the one a cut lands in; a failure here leaves the stage plain and never stops the view.
  const STAGE = { sunk: false, floor: null, mats: new Map(), sets: new Map(), seen: -1, set: null, solids: null, broke: null, look: null, rim: undefined };
  function stageSolid(id) { if (!STAGE.solids) { STAGE.solids = new Map(); for (const r of map.lab.rooms) for (const s of r.solids || []) STAGE.solids.set(s.id, s); } return STAGE.solids.get(id) || null; }
  function stageMat(L, dark) { const key = L.key + (dark ? '|apron' : ''); let m = STAGE.mats.get(key); if (m) return m;
    const tex = L.kind === 'wood' ? plankTexture(L.fa, L.fb) : L.kind === 'grate' ? grateTexture(L.fa, L.fb) : L.kind === 'dirt' ? dirtTexture(L.fa, L.fb) : hexFloorTexture(); if (L.kind !== 'plate') { tex.wrapS = tex.wrapT = T.RepeatWrapping; if (L.kind === 'dirt') tex.repeat.set(1 / 3, 1 / 3); else tex.repeat.set(1, Math.sqrt(3)); }   // (dirt: THE ARENA'S packed earth, three hexes across a picture as on its floor, its hexes on the field's)
    const raw = new T.MeshStandardMaterial({ map: tex, roughness: L.kind === 'plate' ? 0.42 : L.kind === 'dirt' ? 0.95 : 0.5, metalness: L.kind === 'plate' ? 0.08 : L.kind === 'dirt' ? 0 : 0.05 });
    if (L.kind === 'plate') { const base = lin(L.colour || hexMix(L.fa, L.fb, 0.4)), F0 = lin('#c9dce1'); raw.color.setRGB(base.r / F0.r, base.g / F0.g, base.b / F0.b); }   // (as the room's floor is tinted: design/style-evolution/live/floor.js)
    if (dark) raw.color.multiplyScalar(STAGE_APRON);   // (the floor round the field, where the furniture stands: darker, so the field's edge reads)
    const hold = new T.Mesh(new T.BufferGeometry(), raw); toonify(hold, look.grad); m = hold.material; m.onBeforeCompile = lightPatch; STAGE.mats.set(key, m); return m; }
  const STAGE_APRON = 0.6;   // (how dark the floor round the field is against the field's: the agent's, provisional)
  // the stage's two floor meshes, made once: THE APRON, one quad over the room's floor; THE FIELD, its 61 hexes as one mesh just above it (uv laid by the world's x and y, as the floor's hexes
  // are, hexFloorUV, so the picture's hexes lie on the battle's own)
  function stageFloor(S) { if (STAGE.floor) return STAGE.floor; const rm = world.rooms[GM.stageRoom]; if (!rm || !rm.rec.cells.length || !S.cells || !S.cells.length) return null;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const c of rm.rec.cells) { x0 = Math.min(x0, c[0] - 0.5); x1 = Math.max(x1, c[0] + 0.5); z0 = Math.min(z0, c[1] - 0.5); z1 = Math.max(z1, c[1] + 0.5); }
    const y = GM.liftPx((x0 + x1) / 2, (z0 + z1) / 2) / UPX, H3 = Math.sqrt(3), mesh = (pos, lift, mat) => { const uv = [], nor = []; for (let i = 0; i < pos.length; i += 3) { pos[i + 1] = y + lift; uv.push(pos[i], pos[i + 2] / H3); nor.push(0, 1, 0); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      const m = new T.Mesh(g, mat); m.receiveShadow = true; m.userData.inkKey = 'floor'; tagInk(m); scene.add(m); return m; };
    const P = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], ap = []; for (const i of [0, 1, 2, 0, 2, 3]) ap.push(P[i][0], 0, P[i][1]);
    const fp = [], R = 1 / H3; for (const c of S.cells) for (let i = 0; i < 6; i++) { const a0 = Math.PI / 6 + i * Math.PI / 3, a1 = a0 + Math.PI / 3; fp.push(c[0], 0, c[1], c[0] + Math.cos(a1) * R, 0, c[1] + Math.sin(a1) * R, c[0] + Math.cos(a0) * R, 0, c[1] + Math.sin(a0) * R); }   // (a hex's corners as the battle's: js/cardbattle.js cardHexCorners)
    const L0 = { key: 'stage', kind: 'plate', fa: '#d6e0e3', fb: '#b2c2c8' };
    STAGE.floor = { apron: mesh(ap, 0.004, stageMat(L0, true)), field: mesh(fp, 0.008, stageMat(L0)) }; return STAGE.floor; }
  const STAGE_PALM = { kinds: ['palm1', 'palm2', 'palm0'], size: [1.16, 0.74, 1.0, 1.22, 0.84, 1.08, 0.7], turn: 2.4 };   // (the tallest model first and a short one after it; the turn: radians more for each palm in turn)
  function stageSet(S) { const key = S.furniture.map(p => p.id + '@' + p.x.toFixed(2) + ',' + p.y.toFixed(2)).join(';'); let G = STAGE.sets.get(key); if (G) return G;
    G = new T.Group(); G.userData.stageSet = key; G.visible = false;
    // THE STAGE'S PALMS ARE NOT ALL ALIKE (the owner, 2026-12-29, of the palms standing in a row beyond the field: "Those trees look really uniform. Can we give them variance?"): the pieces are
    // copies of the place's own, and its palms are three models nearly of a height, all turned to the field's middle. On the stage each palm in turn takes another of the three (STAGE_PALM.kinds),
    // its own size (STAGE_PALM.size: from under three quarters to a fifth over) and its own turn, so its lean and its crown fall another way. The same every time for the same stage. A look
    // only; the numbers the agent's, PROVISIONAL.
    let palmN = 0;
    for (const p of S.furniture) { const s = stageSolid(p.id), fam = s && PROPS[s.fam]; if (!fam) continue;
      try { const palm = /^palm\d$/.test(String(s.variant)), pn = palm ? palmN++ : 0, B = fam.build(palm ? STAGE_PALM.kinds[pn % STAGE_PALM.kinds.length] : s.variant); B.g.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); if (typeof s.stretch === 'number') B.g.scale.x = s.stretch;
        const H = new T.Group(); H.add(B.g); H.position.set(p.x, GM.liftPx(p.x, p.y) / UPX, p.y);   /* (THE ROUND COURT: the game's own lift has the ring step it stands on, js/battlestage.js battleStageLift) */ H.rotation.y = palm ? p.face + pn * STAGE_PALM.turn : p.face; if (palm) H.scale.setScalar(STAGE_PALM.size[pn % STAGE_PALM.size.length]); H.userData.inkGroup = true; H.userData.stagePiece = p.id; if (palm) H.userData.stagePalm = pn; toonify(H, look.grad); tagInk(H);
        H.traverse(o => { if (o.isMesh) for (const mm of [].concat(o.material)) if (mm && !mm.isShaderMaterial) mm.onBeforeCompile = lightPatch; }); G.add(H); } catch (e) { /* one piece that will not build is left out */ } }
    // the set's still meshes merged as a room's are (one mesh a material, one plain copy for the ink line and the shadows; each piece keeps its own ink colour): a battle drew some 520 draws
    // against 310 walking, most of them these pieces' parts (2026-12-13, the owner: "Yes, do it next"; docs/VIEW-3D.md §9.8). A failure leaves the pieces as they were built
    try { G.visible = true; CORE.mergeStill(G, { copy: true }); G.traverse(o => { if (o.isMesh && o.userData.merged) for (const mm of [].concat(o.material)) if (mm && !mm.isShaderMaterial) mm.onBeforeCompile = lightPatch; }); } catch (e) { /* unmerged */ } G.visible = false;
    scene.add(G); STAGE.sets.set(key, G); return G; }
  // THE ARENA'S BOWL ON THE STAGE (2026-12-13; the owner, of the arena: "Battles happen there"): a battle started in the arena is fought in its bowl's look: the field its packed earth (stageMat,
  // dirt). THE ROUND COURT (the owner, 2026-12-18: "I don't like the rectangle look, and then it steps down into the circular court during the battle"): round the field, never on it, the court's
  // edge is a circle, and from it ring steps of the arena's rock go up to a round rim (S.bowl, js/battlestage.js BATTLE_STAGE.bowl: the court's radius, the steps, how far apart and how high), each
  // step's top earth, darker at the foot of the next; a kerb of pale rock round the lip; the rim's floor goes out to the room's walls, so the court is a round hollow in it. The arena's boulders and
  // stadium lamps stand on the rim, round the circle (battleStageFurniture). One mesh, made the first time and kept, shown only for that look. Shades: the agent's, provisional.
  const STAGE_RIM = { steps: [], seg: 96 };
  function stageRimSet(S) { if (STAGE_RIM.steps.length || !S || !S.bowl) return; const b = S.bowl; for (let k = 0; k < b.steps; k++) STAGE_RIM.steps.push([b.court + k * b.step, (k + 1) * b.rise * GM.elevPx / UPX]); }   // (a step's rise is in the game's tiles of height: the game lifts whoever stands on one by it, js/battlestage.js battleStageLift)
  function stageRim(S) { if (STAGE.rim !== undefined) return STAGE.rim; STAGE.rim = null; const rm = world.rooms[GM.stageRoom]; if (!rm || !S.centre) return null; stageRimSet(S); if (!STAGE_RIM.steps.length) return null;
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const c of rm.rec.cells) { x0 = Math.min(x0, c[0] - 0.5); x1 = Math.max(x1, c[0] + 0.5); z0 = Math.min(z0, c[1] - 0.5); z1 = Math.max(z1, c[1] + 0.5); }
    const cx = S.centre[0], cz = S.centre[1], y0 = GM.liftPx(cx, cz) / UPX, N = STAGE_RIM.seg, ST = STAGE_RIM.steps, last = ST[ST.length - 1];
    const st = S.look, base = lin(hexMix(st.fa, st.fb, 0.5)), rock = k => [Math.min(1, base.r * k * 1.35), Math.min(1, base.g * k * 1.3), Math.min(1, base.b * k * 1.25)], earth = k => [base.r * k, base.g * k, base.b * k];
    const hsh = (k, i) => { const q = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q); };
    const pos = [], col = [], tri = (a, b, c, ka, kb, kc) => { for (const [v, k] of [[a, ka], [b, kb || ka], [c, kc || ka]]) { pos.push(v[0], v[1], v[2]); col.push(k[0], k[1], k[2]); } };
    const at = (i, r) => { const a = (i % N) / N * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; };
    const edge = i => { const a = (i % N) / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), d = Math.min(c > 1e-9 ? (x1 - cx) / c : c < -1e-9 ? (x0 - cx) / c : Infinity, s > 1e-9 ? (z1 - cz) / s : s < -1e-9 ? (z0 - cz) / s : Infinity); return [cx + c * d, cz + s * d]; };   // (where a ray from the middle meets the room's wall)
    const flat = (A, B, C, D, y, ka, kb) => { tri([A[0], y, A[1]], [D[0], y, D[1]], [C[0], y, C[1]], ka, kb, kb); tri([A[0], y, A[1]], [C[0], y, C[1]], [B[0], y, B[1]], ka, kb, ka); };   // (A, B on the inner ring, D, C on the outer)
    let lo = 0; ST.forEach(([r, h], k) => { const FW = 0.22, next = k + 1 < ST.length ? ST[k + 1][0] : 0;
      for (let i = 0; i < N; i++) { const a = at(i, r), b = at(i + 1, r), f = 0.94 + hsh(k, i) * 0.12, mid = lo + (h - lo) / 2;   // the riser, facing in: two strata of pale rock
        for (const [ya, yb, kk] of [[lo - 0.01, mid, 1.0], [mid, h, 1.22]]) { tri([a[0], y0 + ya, a[1]], [a[0], y0 + yb, a[1]], [b[0], y0 + yb, b[1]], rock(f * kk)); tri([a[0], y0 + ya, a[1]], [b[0], y0 + yb, b[1]], [b[0], y0 + ya, b[1]], rock(f * kk)); }
        if (next) { const T0 = earth(0.74 - 0.04 * k); flat(a, b, at(i + 1, next - FW), at(i, next - FW), y0 + h, T0, T0); flat(at(i, next - FW), at(i + 1, next - FW), at(i + 1, next), at(i, next), y0 + h, T0, earth(0.44)); }   // its top: a ring of earth, darker at the foot of the next step
        else { const K0 = rock(1.3), KW = 0.24, KH = 0.04; flat(a, b, at(i + 1, r + KW), at(i, r + KW), y0 + h + KH, K0, K0); const c = at(i, r + KW), d = at(i + 1, r + KW); tri([c[0], y0 + h, c[1]], [d[0], y0 + h + KH, d[1]], [c[0], y0 + h + KH, c[1]], rock(1.0)); tri([c[0], y0 + h, c[1]], [d[0], y0 + h, d[1]], [d[0], y0 + h + KH, d[1]], rock(1.0));
          tri([a[0], y0 + h, a[1]], [a[0], y0 + h + KH, a[1]], [b[0], y0 + h + KH, b[1]], K0); tri([a[0], y0 + h, a[1]], [b[0], y0 + h + KH, b[1]], [b[0], y0 + h, b[1]], K0);   // the kerb round the lip
          flat(c, d, edge(i + 1), edge(i), y0 + h, earth(0.68), earth(0.68)); } }   // the rim's floor, out to the room's walls
      lo = h; });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.02, flatShading: true, side: T.DoubleSide })); m.receiveShadow = true; m.castShadow = false; toonify(m, look.grad); m.userData.inkKey = 'wall'; tagInk(m);
    for (const mm of [].concat(m.material)) if (mm && !mm.isShaderMaterial) mm.onBeforeCompile = lightPatch; m.visible = false; m.userData.rimR = [ST[0][0], last[0]]; scene.add(m); STAGE.rim = m; return m; }
  // THE UNDERGROUND'S BATTLE AREA (js/facilitymap.js UNDER_STAGE_MAP; docs/BATTLE-STAGE.md §4c; the owner, 2026-12-28: "Real underground textures please"): a battle started in The Underground is seen in real rooms of its
  // own, dressed as all of it is (view3d/sewerdress.js), beside a channel. The battle stays on the stage's field; while it is on, the whole world is moved and turned (by sixths, so a hex lies on a hex) until that floor lies under
  // the field with its channel on the side the camera looks at, and moved back after. The field's own floor is then not drawn: the place's is, with no line round the field (the owner: "I don't like the ring around the arena"). Side Quest: view3d/undergroundstage.js
  const UNDER_AT = [53.5, 329 * Math.sqrt(3) / 2];   // (the hex of the place's floor that lies under the field's middle)
  function stageUnder(S) { const be = S && S.beach, on = !!(S && (S.under || be) && world.rooms.sd_stage), w = world.g; STAGE.openAs = be ? 'sd_junction_nest' : 'sd_stage'; if (!on || !be) stageBeachOff();
    if (!on && !STAGE.sunk) return; for (const u of CULL.units) u.out = false;   // (every piece brought along, those out of sight too)
    if (!on) { STAGE.sunk = false; w.position.set(0, 0, 0); w.rotation.y = 0; LU.lightBox.value.z = 1 / LW; LU.lightBox.value.w = 1 / LH; }
    else { STAGE.sunk = true; const aw = (be || S.under).away, th = Math.round(Math.atan2(-Math.cos(aw), -Math.sin(aw)) / (Math.PI / 3)) * Math.PI / 3, c = Math.cos(th), s = Math.sin(th), [ux, uz] = be ? LEAGUE3D.C : UNDER_AT; STAGE.turnBy = th;
      w.rotation.y = th; w.position.set(S.centre[0] - (ux * c + uz * s), GM.liftPx(S.centre[0], S.centre[1]) / UPX - (be ? LEAGUE3D.ring : GM.liftPx(ux, uz) / UPX), S.centre[1] - (-ux * s + uz * c)); LU.lightBox.value.z = LU.lightBox.value.w = 0; }   // (the night's map is laid by place: read at its corner, which is no place and never dark)
    w.updateMatrix(); w.updateMatrixWorld(true); seeRestore(); seeList = null;
    if (STAGE.floor) STAGE.floor.field.visible = STAGE.floor.apron.visible = !on; if (STAGE.under) STAGE.under.g.visible = on && !be; if (!on) return;
    const y0 = GM.liftPx(S.centre[0], S.centre[1]) / UPX, F = stageFloor(S); if (F) F.field.visible = F.apron.visible = false; if (be) { stageBeach(S, y0); return; }
    if (!STAGE.under) { STAGE.under = view3dSideQuest(T, { grates: ((world.sewer && world.sewer.grates) || []).map(q => [q[0] - UNDER_AT[0], q[1] - UNDER_AT[1]]).filter(q => Math.abs(q[0]) < 12 && Math.abs(q[1]) < 18), water: stageUnderWater() - GM.liftPx(UNDER_AT[0], UNDER_AT[1]) / UPX, mergeStill: CORE.mergeStill, tagInk, body: id => formBody(id) }); STAGE.under.g.userData.underStage = true; scene.add(STAGE.under.g); }
    const G = STAGE.under.g; G.visible = true; G.position.set(S.centre[0], y0, S.centre[1]); G.rotation.y = STAGE.turnBy; }
  // SNARE'S BEACH (view3d/beachstage.js; docs/BATTLE-STAGE.md §4e): his battle lies on the league's own ring, Round Junction moved under the field as that place is, and the hologram is laid over all of it. While the
  // beach is whole nothing of the cave is drawn; as it comes, blinks or goes, both are
  function stageBeachOff() { if (!STAGE.beach) return; STAGE.beach.g.visible = STAGE.beach.world.visible = false; STAGE.beachAt = null; world.g.visible = true; }
  function stageBeach(S, y0) { const c = S.centre; if (!STAGE.beach) { const N = STAGE.beach = view3dBeach(T, { toon: q => toonify(q, look.grad, { sat: 1.0 }), tag: tagInk, lit: lightPatch, look: [Math.cos(S.beach.away), Math.sin(S.beach.away)], hexes: S.cells.map(h => [h[0] - c[0], h[1] - c[1]]) }); scene.add(N.g, N.world); if (LOW) { LOW.wrap(N.g); LOW.wrap(N.world); } }
    if (RING) { const t = STAGE.turnBy, x = -Math.cos(S.beach.away), z = -Math.sin(S.beach.away); RING.settle([x * Math.cos(t) - z * Math.sin(t), x * Math.sin(t) + z * Math.cos(t)]); }
    const N = STAGE.beach, a = S.beach.away - BEACH.side, nx = Math.cos(a), nz = Math.sin(a), e = BEACH.sun * Math.PI / 180; STAGE.beachTurn = Math.atan2(-nx, -nz); N.g.position.set(c[0], y0, c[1]); N.g.rotation.y = STAGE.beachTurn; N.world.position.set(c[0], y0, c[1]); STAGE.beachAt = c; STAGE.beachSand = null; MOOD.sun = [nx * Math.cos(e) * 22, Math.sin(e) * 22, nz * Math.cos(e) * 22]; }
  function stageBeachTick(f0) { const N = STAGE.beach, V = GM.snare; if (N && STAGE.beachAt && V && !STAGE.broke) { N.world.visible = true; if (V.on && STAGE.beachSand !== V.f0) { STAGE.beachSand = V.f0; N.set(V.sand, STAGE.beachAt); } N.tick(f0, V, STAGE.beachAt, STAGE.beachTurn); world.g.visible = V.holo < 0.999; } moodTick(f0, V, !!(N && STAGE.beachAt)); }
  // THE BEGINNER TOURNAMENT'S PLACES (view3d/arenaplaces.js): the asteroid, the beach at dusk, the stadium, each laid where the arena's court would be, made the first time and kept. The beach is SNARE's at dusk, BLAZE's tracks round it
  const PLACE = { all: new Map(), now: null, id: null, at: null, turn: 0, v: new T.Vector3(), V: { holo: 1, a: 6.2831, a0: 0, wires: null, robot: null, at: null } }, placePics = new Map();
  function placeLogo(m, ink, then) { const k = m + ink; let p = placePics.get(k); if (!p) { p = { ok: false, then: [] }; placePics.set(k, p); const s = typeof Image !== 'undefined' && typeof cardMakerLogo === 'function' ? cardMakerLogo(m, ink) : ''; if (s) { const i = new Image(); i.onload = () => { p.ok = true; for (const f of p.then.splice(0)) f(); }; p.i = i; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ')); } } if (!p.ok) { p.then.push(then); return null; } return p.i; }
  // a place made, once (again only if the field lies another way in it: its hexes' lines are laid as it is made). P: { id, away }
  function placeMake(P, c, cells) { const dusk = P.id === 'beach', a = P.away - (dusk ? BEACH.side : 0), nx = Math.cos(a), nz = Math.sin(a), turn = Math.atan2(-nx, -nz), key = P.id + '|' + ((turn % (Math.PI / 3) + Math.PI / 3 + 0.005) % (Math.PI / 3)).toFixed(1); let N = PLACE.all.get(key);
    if (!N) { const o = { toon: q => toonify(q, look.grad, { sat: 1.0 }), tag: tagInk, lit: lightPatch, look: [Math.cos(P.away), Math.sin(P.away)], turn, logo: placeLogo, hexes: cells.map(h => [h[0] - c[0], h[1] - c[1]]) };
      N = view3dPlace(T, dusk ? 'dusk' : P.id, o); if (dusk) { N.beach = view3dBeach(T, Object.assign({ dusk: true }, o)); scene.add(N.beach.g, N.beach.world); } scene.add(N.g); if (LOW) { LOW.wrap(N.g); if (N.beach) { LOW.wrap(N.beach.g); LOW.wrap(N.beach.world); } } PLACE.all.set(key, N); }
    return { N, dusk, a, turn }; }
  function placeHide() { if (!PLACE.now) return; PLACE.now.g.visible = false; if (PLACE.now.beach) PLACE.now.beach.g.visible = PLACE.now.beach.world.visible = false; PLACE.now = null; PLACE.id = null; PLACE.out = 0; if (!STAGE.sunk) world.g.visible = true; }
  function stagePlace(S) { const P = S && S.place; placeHide(); if (P) placeShow(P, S.centre, S.cells, S.centre); }
  // P laid about c (tiles), its field's hexes `cells` about c0
  function placeShow(P, c, cells, c0) {
    const M = placeMake(P, c0, cells), N = M.N, y0 = GM.liftPx(c[0], c[1]) / UPX, dusk = M.dusk, a = M.a, turn = M.turn;
    N.g.position.set(c[0], y0, c[1]); N.g.rotation.y = turn; N.g.visible = true; world.g.visible = false; if (N.beach) { const B = N.beach, w = (x, z) => [c[0] + x * Math.cos(turn) + z * Math.sin(turn), c[1] - x * Math.sin(turn) + z * Math.cos(turn)]; B.g.position.set(c[0], y0, c[1]); B.g.rotation.y = turn; B.world.position.set(c[0], y0, c[1]); B.g.visible = B.world.visible = true; B.set([{ k: 'palm', hex: w(-6.6, -1.2) }, { k: 'palm', hex: w(6.5, -3.4) }, { k: 'rock', hex: w(-4.6, -4.5) }, { k: 'rock', hex: w(7.4, 0.9) }], c); }
    PLACE.now = N; PLACE.id = P.id; PLACE.at = c; PLACE.turn = turn; const e = (dusk ? 30 : 52) * Math.PI / 180, q = a + (dusk ? 0 : P.id === 'ruins' ? 2.45 : 0.9);   /* (the ruins' sun over your shoulder: the old stone is lit) */ PLACE.sun = [Math.cos(q) * Math.cos(e) * 22, Math.sin(e) * 22, Math.sin(q) * Math.cos(e) * 22]; }
  // THE ARENA TURNED, while you stand in it (js/tournament.js tourneyView; the change: view3d/placechange.js). The place lies as it will in the battle, turned by sixths to the way the camera looks (so its hexes still lie on hexes);
  // whoever is past its floor is not drawn: they are in the hallway, and the hallway is not there.
  const TURNED = { fx: null, key: '', on: false };
  function arenaPlace(f0) { const V = !STAGE.broke && !GM.stage ? GM.tourney : null; if (!V) { if (TURNED.on) { TURNED.on = false; if (TURNED.fx) TURNED.fx.off(); if (!GM.stage) placeHide(); } return; }
    try { TURNED.on = true; const c = V.change, id = c && c.t < c.swap ? c.from : V.place, look0 = Math.PI / 4 - yaw + Math.PI, base = GM.placeAway, k = Math.round((look0 - base) / (Math.PI / 3)), away = base + k * Math.PI / 3, key = id ? id + '|' + (((k % 6) + 6) % 6) : '';
      if (!id) { if (PLACE.now) placeHide(); } else if (TURNED.key !== key || !PLACE.now || PLACE.at !== TURNED.at) { placeHide(); placeShow({ id, away }, TURNED.at = [V.at[0], V.at[1]], V.cells, V.centre); PLACE.at = TURNED.at; PLACE.out = V.r + 2; } TURNED.key = key;
      if (c) { if (!TURNED.fx) { const F = TURNED.fx = view3dPlaceChange(T, { lamps: V.lamps, at: V.at, lift: (x, y) => GM.liftPx(x, y) / UPX }); F.g.position.set(V.at[0], GM.liftPx(V.at[0], V.at[1]) / UPX, V.at[1]); scene.add(F.g, F.flash); if (LOW) LOW.wrap(F.g); } TURNED.fx.step(c);
        if (c.to && c.t < c.swap && !TURNED.made) { TURNED.made = c.to; const m = placeMake({ id: c.to, away }, V.centre, V.cells).N; if (m !== PLACE.now) { m.g.visible = false; if (m.beach) m.beach.g.visible = m.beach.world.visible = false; } } }   // (the next one made as the lamps come up, not at the swap)
      else { TURNED.made = null; if (TURNED.fx) TURNED.fx.off(); } }
    catch (e) { STAGE.broke = String((e && e.stack) || e); if (typeof console !== 'undefined' && console.warn) console.warn('the arena\'s places are off: ' + STAGE.broke); } }
  function stagePlaceTick(f0) { const N = PLACE.now; if (!N && !PLACE.ahead && !STAGE.broke) { const q = GM.stageNext; if (q) { PLACE.ahead = true; try { const m = placeMake(q, q.centre, q.cells).N; m.g.visible = false; if (m.beach) m.beach.g.visible = m.beach.world.visible = false; } catch (e) { STAGE.broke = String((e && e.stack) || e); } } }   /* (made ahead, as the game loads: a battle's start does not wait for it) */ if (!N || STAGE.broke) return; world.g.visible = false; { cam.getWorldDirection(PLACE.v); const v = PLACE.v, c = Math.cos(PLACE.turn), s = Math.sin(PLACE.turn), k = Math.max(0, Math.min(1, (0.6 + v.y) / 0.2)); N.eye(-v.x * c + v.z * s, -v.x * s - v.z * c, k); }   /* (v.y: -0.59 from the battle's own camera, -0.17 down low: the barley in front lies down) */ N.tick(f0 / 60); if (N.beach) N.beach.tick(f0, PLACE.V, PLACE.at, PLACE.turn); }
  const MOODS = { asteroid: { key: [0.92, 0.9, 1.0, 1.25], hemi: [0.66, 0.6, 1.0, 1.0], ground: [0.34, 0.24, 0.5], other: 0.5 }, beach: { key: [1.0, 0.66, 0.56, 0.85], hemi: [0.66, 0.62, 1.0, 1.0], ground: [0.5, 0.34, 0.5], other: 0.35 }, ruins: { key: [1.0, 0.95, 0.82, 1.3], hemi: [0.84, 0.94, 1.0, 1.0], ground: [0.56, 0.60, 0.46], other: 0.8 }, barley: { key: [1.0, 0.94, 0.76, 1.3], hemi: [0.9, 0.94, 1.0, 1.0], ground: [0.74, 0.58, 0.32], other: 0.7 } };   // (each place's light, as MOOD_SUNSET: PROVISIONAL)
  // THE LIGHT'S MOOD: down in the dark as he is announced (only what glows by itself stays lit), a low orange sun on his beach, else the game's own. The lamps are the look's own three (found once), their shades put back as they were
  const MOOD = { sun: null, all: null, dark: 0, beach: 0, was: '', f: 0 }, MOOD_SUNSET = { key: [1.0, 0.6, 0.34, 1.5], hemi: [1.0, 0.78, 0.8, 1.0], ground: [0.72, 0.42, 0.44], other: 0.35 };   // (r, g, b and how strong against its own: PROVISIONAL)
  function moodTick(f0, V, stage) { const dt = Math.max(0, Math.min(6, f0 - MOOD.f)); MOOD.f = f0; const to = V && V.dark ? 1 : 0; MOOD.dark += Math.max(-dt / 50, Math.min(dt / 70, to - MOOD.dark)); MOOD.beach = PLACE.now ? 1 : stage && V ? V.holo : 0; const dk = MOOD.dark * (1 - MOOD.beach), fl = stage || battling() ? 1 : GM.flick, k = (PLACE.id || '') + dk.toFixed(3) + '|' + MOOD.beach.toFixed(3) + '|' + fl; if (k === MOOD.was) return; MOOD.was = k;
    if (!MOOD.all) { MOOD.all = []; scene.traverse(l => { if (l.isLight) MOOD.all.push({ l, i: l.intensity, c: l.color.clone(), g: l.groundColor ? l.groundColor.clone() : null }); }); }
    const b = MOOD.beach, S = (PLACE.id && MOODS[PLACE.id]) || MOOD_SUNSET, mix = (to, from, t, m) => to.setRGB(from.r + (t[0] - from.r) * b * m, from.g + (t[1] - from.g) * b * m, from.b + (t[2] - from.b) * b * m); for (const q of MOOD.all) { const key = q.l.isDirectionalLight && q.l.castShadow, hemi = !!q.g, t = key ? S.key : hemi ? S.hemi : null; q.l.color.copy(q.c); if (t) mix(q.l.color, q.c, t, 1); if (q.g) { q.l.groundColor.copy(q.g); mix(q.l.groundColor, q.g, S.ground, 1); } q.l.intensity = q.i * (1 + ((t ? t[3] : S.other) - 1) * b) * (1 - 0.84 * dk) * (0.3 + 0.7 * fl); }   // (fl: the lights upstairs stuttering, js/story.js storyFlick)
    const low = b > 0.5 && (PLACE.now ? PLACE.sun : MOOD.sun), lk = low ? low.join() : ''; if (lk !== (MOOD.low || '')) { MOOD.low = lk; CORE.sun(...(low || [8, 14, 3])); } }
  function stageUnderWater() { let y = null; const v = new T.Vector3(); world.rooms.sd_stage_channel.g.traverse(o => { if (y === null && o.isMesh && o.userData.water) { v.fromBufferAttribute(o.geometry.attributes.position, 0).applyMatrix4(o.matrixWorld); y = v.y - world.g.position.y; } }); return y === null ? -0.5 : y; }   // (how high its water stands, in the map's own frame)
  // (which quarter turn of the map the camera is nearest there, so the walls in front of that floor are the ones down)
  function stageUnderTurn() { const c = Math.cos(STAGE.turnBy), s = Math.sin(STAGE.turnBy), x = DIR.x * c - DIR.z * s, z = DIR.x * s + DIR.z * c; return ((Math.round((Math.PI / 4 - Math.atan2(z, x)) / (Math.PI / 2)) % 4) + 4) % 4; }
  function stageUnderTick(f0) { const N = STAGE.under; if (!N || !N.g.visible || STAGE.broke) return; const W = GM.stageWatch, a = W && W.actor, c = Math.cos(STAGE.turnBy), s = Math.sin(STAGE.turnBy), dx = a ? a.x - N.g.position.x : 0, dz = a ? a.y - N.g.position.z : 0; N.tick(f0, { actor: a ? [dx * c - dz * s, dx * s + dz * c] : null, hot: W && W.hot ? 1 : 0 }); }
  function stageTick() { if (STAGE.broke) return; try { const S = GM.stage, stamp = S ? S.stamp : -1; if (stamp === STAGE.seen) return; STAGE.seen = stamp;
      if (STAGE.set) { STAGE.set.visible = false; STAGE.set = null; } if (STAGE.rim) STAGE.rim.visible = false; STAGE.look = null; stageUnder(S); stagePlace(S); if (!S) return;
      if (S.look.bowl && !S.place) { stageRimSet(S); const R = stageRim(S); if (R) R.visible = true; }   // (THE ARENA'S BOWL: its ring steps and its rim round the field)
      const F = stageFloor(S); if (F) { F.field.material = stageMat(S.look); F.apron.material = stageMat(S.look, true); } if (F) F.field.visible = F.apron.visible = !S.place && !STAGE.sunk; STAGE.look = S.look.key; STAGE.set = stageSet(S); STAGE.set.visible = true; seeList = null; }
    catch (e) { STAGE.broke = String((e && e.stack) || e); if (typeof console !== 'undefined' && console.warn) console.warn('the battle stage\'s look is off: ' + STAGE.broke); } }

  // ── THE HOLD'EM TABLE IN THE WORLD (js/holdem.js heCam/heViewState; docs/FACILITY-CIRCUIT.md §0, The Casino; the owner, 2026-12-24: blackjack and
  // Hold'em use the actual game's engine and graphics, a literal camera zoom into the map table, and play there — no separate scene or renderer).
  // The camera is this view's own, eased in place() as a card battle's is (GM.holdemCam); what is added here is only what stands at the map table
  // while it is zoomed in: the five robots at their seats (heSitters: the game's own bodies, since 2026-12-29; grey shadow balls before), the cards dealt on
  // that table model's felt, the pot and the dealer button. Built once, kept, hidden on the map as usual; a failure here leaves the glass table
  // playing over the zoomed map and never stops the view. Sizes/places the agent's, provisional (the table model: design/props/models/casino.js
  // holdem_table.4x3, felt radii 1.82 x 1.28 tiles, its top 30px + the painted top over the floor).
  const HE3 = { g: null, out: [0, 0, 0, 0, 0, 0], cards: new Map(), tex: new Map(), pot: null, potAt: null, btn: null, ring: null, broke: null, flyN: 0 };
  // the cards and the chips in characters (the owner, 2026-12-29: "Make is ascii aesthetic")
  const HE_FONT = 'px Menlo, Consolas, "DejaVu Sans Mono", monospace';
  function he3Tex(key, draw, w, h) { let t = HE3.tex.get(key); if (t) return t;
    const c = document.createElement('canvas'); c.width = w || 192; c.height = h || 264; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x, c.width, c.height);
    t = new T.CanvasTexture(c); t.anisotropy = 4; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; HE3.tex.set(key, t); return t; }
  function he3Edge(x, w, h, col) { x.fillStyle = col; x.font = 'bold 26' + HE_FONT; const nx = 9, ny = 10, at = (i, n, L) => 13 + (L - 26) * i / n; for (let i = 0; i <= nx; i++) for (const y of [13, h - 13]) x.fillText(i % nx ? '-' : '+', at(i, nx, w), y); for (let j = 1; j < ny; j++) for (const q of [13, w - 13]) x.fillText('|', q, at(j, ny, h)); }
  function he3Face(card) { return he3Tex('f' + card.r + card.s, (x, w, h) => {
    x.fillStyle = '#1b1b2a'; x.fillRect(0, 0, w, h); x.strokeStyle = card.col; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#ffffff'; x.font = 'bold 124' + HE_FONT; x.fillText(card.label, w / 2, 84);
    x.fillStyle = card.col; x.font = 'bold 54' + HE_FONT; card.art.forEach((r, j) => { x.fillText(r, w / 2, 160 + j * 38); x.fillText(r, w / 2 + 2, 160 + j * 38); }); }); }
  function he3Back() { return he3Tex('back', (x, w, h) => {
    x.fillStyle = '#1c0605'; x.fillRect(0, 0, w, h); x.font = 'bold 27' + HE_FONT; for (let j = 0; j < 8; j++) for (let i = 0; i < 7; i++) { x.fillStyle = (i + j) % 2 ? '#c03a2a' : '#ff6a4a'; x.fillText((i + j) % 2 ? '%' : '#', 42 + i * 18, 42 + j * 26); } he3Edge(x, w, h, '#ffc46b'); }); }
  // CHIPS (the owner, of the table's polish: "table and cards"): what each at the table holds, in piles beside its cards, hundreds, twenty-fives and fives, and the pot's in the middle. One draw for them all
  const HE_CHIP = { r: 0.078, h: 0.032, cap: 200, most: 12, of: [[100, 0xff4a36], [25, 0x45d987], [5, 0xffc46b]] };
  function he3Chips(add, cap) { const mk = (key, draw) => he3Mat(new T.MeshStandardMaterial({ map: he3Tex(key, draw, 128, key === 'chipside' ? 16 : 128), roughness: 0.55, metalness: 0.05 }));
    const top = mk('chiptop', (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#120806'; x.font = 'bold 70' + HE_FONT; x.fillText('$', w / 2, h / 2 + 4); x.font = 'bold 24' + HE_FONT; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.fillText('+', w / 2 + Math.cos(a) * 51, h / 2 + Math.sin(a) * 51); } }), side = mk('chipside', (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1410'; for (let i = 0; i < 8; i++) x.fillRect(i * 16, 0, 7, h); });
    const m = new T.InstancedMesh(new T.CylinderGeometry(HE_CHIP.r, HE_CHIP.r, HE_CHIP.h, 16), [side, top, top], cap); m.setColorAt(0, new T.Color(1, 1, 1)); m.count = 0; m.layers.set(2); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.userData.noInk = true; add.add(m); return m; }   // (its colours made before its count is 0, or there is room for none)
  const he3M = new T.Matrix4(), he3C = new T.Color();
  function he3Pile(m, n, x, z, ux, uz, y) { let k = 0; for (const [v, col] of HE_CHIP.of) { const c = Math.min(HE_CHIP.most, Math.floor(n / v)); n -= Math.floor(n / v) * v; if (!c) continue; he3C.setHex(col); if (he3C.convertSRGBToLinear) he3C.convertSRGBToLinear();
    for (let j = 0; j < c && m.count < m.instanceMatrix.count; j++) { const w = ((j * 7 + k * 3) % 5 - 2) * 0.004; he3M.makeRotationY(j * 1.7 + k); he3M.setPosition(x + ux * k * 0.158 + w, y + HE_CHIP.h * (j + 0.5), z + uz * k * 0.158 - w); m.setMatrixAt(m.count, he3M); m.setColorAt(m.count, he3C); m.count++; } k++; } }
  function he3Mat(m) { if (!m.isShaderMaterial) m.onBeforeCompile = lightPatch; return m; }   // (lit as the room is, as everything built here is)
  function he3Build() {
    const g = HE3.g = new T.Group(); g.visible = false; g.userData.holdem = true; scene.add(g);
    const add = (parent, geo, mat, x, y, z) => { const o = new T.Mesh(geo, he3Mat(mat)); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
    HE3.add = add;
    // the pot, sliding to the winner, and everyone's chips
    HE3.pot = new T.Group(); g.add(HE3.pot); HE3.potM = he3Chips(HE3.pot, 40); HE3.stacks = he3Chips(g, HE_CHIP.cap); HE3.chipKey = '';
    HE3.btn = add(g, new T.CylinderGeometry(0.075, 0.075, 0.028, 18), new T.MeshStandardMaterial({ color: 0xf8f4e8, roughness: 0.3, metalness: 0.2 }), 0, 0, 0);   // the dealer button, at its seat
    HE3.ring = add(g, new T.TorusGeometry(0.37, 0.024, 8, 40), new T.MeshBasicMaterial({ color: 0xffcf3a, transparent: true, opacity: 0.9 }), 0, 0.03, 0);   // whose turn it is, round its seat
    HE3.ring.rotation.x = Math.PI / 2; HE3.ring.castShadow = false;
    if (LOW) LOW.wrap(g);
    return g;
  }
  // one card on the felt, flying in from the deck the table model carries (at [1.38, -0.72], on its east rail) the first time it is dealt
  function he3Card(key, card, faceUp, x, z, ry, w, d, feltY, now, instant) {
    let e = HE3.cards.get(key);
    const id = card.r + card.s + (faceUp ? 'u' : 'd');
    if (!e) {
      const side = he3Mat(new T.MeshStandardMaterial({ color: 0x0b1124, roughness: 0.5 }));
      const m = new T.Mesh(new T.BoxGeometry(w, 0.016, d), [side, side, he3Mat(new T.MeshBasicMaterial({})), side, side, side]);
      m.castShadow = true; m.receiveShadow = true; HE3.g.add(m);
      e = { m, id: '', at: now + (HE3.flyN++ % 12) * 70, to: null };
      HE3.cards.set(key, e);
    }
    if (e.id !== id) {   // a new card here (or a back turned face up at showdown): its face, and it flies in again
      e.id = id; e.m.material[2].map = faceUp ? he3Face(card) : he3Back(); e.m.material[2].needsUpdate = true;
      e.at = now + (HE3.flyN++ % 12) * 70; e.from = null;
    }
    e.m.visible = true; e.m.rotation.y = ry;
    const to = e.to = { x, y: feltY, z };
    if (!e.from) e.from = { x: 1.38, y: feltY + 0.10, z: -0.72 };
    const k = instant ? 1 : Math.max(0, Math.min(1, (now - e.at) / 460)), ease = 1 - Math.pow(1 - k, 3);
    e.m.position.set(e.from.x + (to.x - e.from.x) * ease, to.y + Math.sin(ease * Math.PI) * 0.34 + (e.from.y - to.y) * (1 - ease), e.from.z + (to.z - e.from.z) * ease);
    e.m.rotation.x = (1 - ease) * 0.9;
  }
  function holdemTick(f0) {
    if (HE3.broke) return;
    try {
      const S = GM.holdem;
      if (!S) { if (HE3.g) HE3.g.visible = false; return; }
      const g = HE3.g || he3Build();
      g.visible = true;
      const floorY = GM.liftPx(S.x, S.y) / UPX, feltY = 30 / 73.48469228349533 + 0.055;   // (the table model's felt top, over its floor: px(30) and the painted top)
      g.position.set(S.x, floorY, S.y);
      const now = performance.now(), t = f0 / 60;
      // the cards on the felt: the board across the middle, each seat's two in front of it (backs for the bots till showdown)
      const want = new Set();
      S.board.forEach((card, k) => { const key = 'b' + k; want.add(key); he3Card(key, card, true, (k - 2) * 0.48, -0.06, 0, 0.44, 0.61, feltY, now, S.instant); });
      S.seats.forEach((seat, i) => {
        if (!seat.hole.length || (seat.folded && !S.showdown)) return;
        const at = S.seatsAt[i], a = Math.atan2(at[1], at[0]);
        const cx = Math.cos(a) * 1.34, cz = Math.sin(a) * (i === 0 ? 0.72 : 0.90);   // in front of the seat, inside the betting line (yours further in, clear of you)
        seat.hole.forEach((card, k) => {
          const key = 'h' + i + '-' + k; want.add(key);
          const off = (k - 0.5) * 0.38;
          he3Card(key, card, i === 0 || S.showdown, cx - Math.sin(a) * off, cz + Math.cos(a) * off, Math.PI / 2 - a, 0.34, 0.48, feltY + 0.004, now, S.instant);
        });
      });
      for (const [key, e] of HE3.cards) if (!want.has(key)) e.m.visible = false;
      if (!want.size) HE3.flyN = 0;
      const ck = S.seats.map(q => q.stack).join() + '/' + S.pot; if (ck !== HE3.chipKey) { HE3.chipKey = ck; const m = HE3.stacks, p = HE3.potM; m.count = p.count = 0;
        S.seats.forEach((q, i) => { const at = S.seatsAt[i], a = Math.atan2(at[1], at[0]), s0 = i === 0 || i === 5 ? 1 : -1, tx = -Math.sin(a) * s0, tz = Math.cos(a) * s0; he3Pile(m, q.stack, Math.cos(a) * 1.42 + tx * 0.42, Math.sin(a) * (i === 0 ? 0.86 : 0.96) + tz * 0.42, tx, tz, feltY - 0.012); });
        if (S.pot) he3Pile(p, S.pot, -0.158, 0, 1, 0, 0); for (const q of [m, p]) { q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; } }
      // the pot, and the dealer button at its seat
      HE3.pot.visible = S.pot > 0 || S.over;
      const pw = S.over && S.winners.length ? S.seatsAt[S.winners[0]] : null;
      const potTo = pw ? [pw[0] * 0.62, feltY + 0.01, pw[1] * 0.62] : [0, feltY + 0.01, 0.34];   // between the board and your cards, over neither
      if (!HE3.potAt) HE3.potAt = potTo.slice();
      for (let j = 0; j < 3; j++) HE3.potAt[j] += (potTo[j] - HE3.potAt[j]) * 0.07;
      HE3.pot.position.set(HE3.potAt[0], HE3.potAt[1], HE3.potAt[2]);
      const ba = S.seatsAt[S.button] || S.seatsAt[0], bang = Math.atan2(ba[1], ba[0]) + 0.42;   // beside its seat's cards, not over them
      HE3.btn.position.set(Math.cos(bang) * 1.58, feltY + 0.016, Math.sin(bang) * 1.06);
      // whose turn: the gold ring round its seat (yours included)
      const turnAt = S.turn >= 0 ? S.seatsAt[S.turn] : null;
      HE3.ring.visible = !!turnAt && S.k > 0.85;
      if (turnAt) { HE3.ring.position.set(turnAt[0], 0.03, turnAt[1]); const p = 1 + Math.sin(t * 4) * 0.06; HE3.ring.scale.set(p, p, 1); }
    } catch (e) { HE3.broke = String((e && e.stack) || e); if (HE3.g) HE3.g.visible = false; if (typeof console !== 'undefined' && console.warn) console.warn('the hold\'em table in the world is off: ' + HE3.broke); }
  }

  // WHO IS AT THE TABLE (js/holdem.js HE_BOTS; the owner, 2026-12-29: "real random bots even carriers that joined the table"): each in the body it has on the map (robot(), clinicBot()), coming to its seat as the
  // camera lands, facing the table; one that folds backs away from it; a winner hops; a tell is its own way's motion. The numbers: the agent's, provisional
  function heSitters(f0) { const S = HE3.broke ? null : GM.holdem; if (!S) { HE3.out.fill(0); return; } const t = f0 / 60;
    for (let i = 1; i < 6; i++) { const seat = S.seats[i], r = seat && seat.body, at = S.seatsAt[i]; if (!r) continue; const come = Math.max(0, Math.min(1, (S.k - 0.22 - i * 0.07) / 0.24)); if (come <= 0) continue;
      const fold = seat.folded && !S.over && S.pot > 0 ? 1 : 0; HE3.out[i] += (fold - HE3.out[i]) * 0.08; const L = Math.hypot(at[0], at[1]) || 1, e = 1 - Math.pow(1 - come, 3), out = 0.12 + (1 - e) * 1.1 + HE3.out[i] * 0.42;
      r.x = S.x + at[0] + at[0] / L * out; r.y = S.y + at[1] + at[1] / L * out; r.dir = r.base = Math.atan2(-at[1], -at[0]); r.talk = S.turn === i ? 1 : 0; if (r.clinic) clinicBot(r); else robot(r);
      const b = live.get(r); if (!b || b.used !== stamp) continue; const h = b.holder; if (come < 1) h.scale.multiplyScalar(0.6 + 0.4 * e); h.rotation.x = h.rotation.z = 0;
      if (S.over && S.winners.includes(i)) h.position.y += Math.abs(Math.sin(t * 5)) * 0.12;
      if (S.tellSeat === i) { const k = Math.sin(t * 22); if (seat.way === 'TIGHT') { h.scale.x *= 1 - 0.12 * Math.abs(k); h.scale.z *= 1 - 0.12 * Math.abs(k); } else if (seat.way === 'LOOSE') h.position.y += Math.abs(Math.sin(t * 7)) * 0.16; else if (seat.way === 'BLUFFER') h.position.x += k * 0.035;
        else if (seat.way === 'CALLING STATION') h.rotation.z = Math.sin(t * 9) * 0.14; else { h.position.x -= at[0] / L * 0.2; h.position.z -= at[1] / L * 0.2; h.scale.multiplyScalar(1.06); } } } }

  // ── THE DOORS: each as open as the game's (js/facilitystyle.js facilityDoorsTick eases them) ──
  let doorItems = null; const doorSt = new Map();
  function doors() { const fp = GM.fp; if (!fp || !fp.items) return; if (doorItems !== fp.items) { doorItems = fp.items; doorSt.clear(); for (const it of fp.items) if (it.fp === 'door' && it.st) doorSt.set(it.id, it.st); }
    for (const d of world.doors) if (d.set) { const st = doorSt.get(d.id); d.set(st ? Math.max(0, Math.min(1, st.open || 0)) : 1); } }

  // ── THE BODIES ──
  // a form's model built as the bakers build it (design/evolutions/bake.js: its element's colour; a numbered form's crystal dimmed unless it is bright), its glow sprites, lights, washes
  // and pools left out; its own materials, in the look; its parts that never move merged
  const actOf = (job, i) => job.pulse ? Math.sin(Math.PI * (i + 0.5) / 8) : job.action[0] + (job.action[1] - job.action[0]) * (i + 0.5) / 8;
  const periodOf = job => job.period || TAU / 1.6;
  function morePoses(job) { const P = periodOf(job), out = []; for (let i = 0; i < 8; i++) { out.push([1.0 + i * 0.06, actOf(job, i)]);
    if (job.blocks) for (const bl of job.blocks) { const b = bl[i]; out.push([b.t != null ? b.t : i * P / 8, b.act != null ? b.act : job.idleAct, b]); } else if (job.consume) out.push([i < 4 ? i * 0.1 : (i - 4) * P / 4, 0, job.consume[i]]); } if (job.poses) out.push(...job.poses); return out; }   // (poses: those an attack gives a body beside its sheet's, the Stonepetal's petals open)
  function formBody(id) {
    const job = JOBS[id], def = job ? (typeof job.form === 'number' ? FORMS2 : FORMS)[job.form] : null; if (!def) return null;
    if (CLAY && CLAY.ids.has(id)) { const c = clayBody(id, job, def); if (c) return c; }
    EL = { color: job.color }; setElementColour(job.color); if (typeof job.form === 'number' && !job.brightCrystal) { M.crystal.color.multiplyScalar(0.5); M.crystal.emissive.multiplyScalar(0.8); }
    const B = def.build(), holder = new T.Group(), hidden = [], ground = o => { for (let p = o; p; p = p.parent) if (p.userData && p.userData.ground) return true; return false; };
    B.g.traverse(o => { if ((o.isSprite && !job.keepSprites) || o.isLight || (M.rotWash && o.material === M.rotWash) || ground(o) || (o.isMesh && /^(Circle|Ring)/.test(o.geometry.type) && [].concat(o.material)[0].transparent)) { o.visible = false; hidden.push(o); } });
    B.g.traverse(o => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); o.castShadow = true; o.receiveShadow = true; } });
    holder.add(B.g); holder.userData.inkGroup = true; holder.userData.form = { B, hidden }; toonify(holder, look.grad, { sat: 1.1 });
    mergeRigid(holder, morePoses(job)); tagInk(holder); holder.visible = false; scene.add(holder);
    return { key: id, job, holder, B, hidden, ang: null };
  }
  // THE CLAY LOOK (docs/CLAY-STYLE.md §9; the owner, 2026-12-18: "I want to see them in game", "Clay: behind a switch", "Clay cube: yes, same switch", "Clay moves: still for now"):
  // with ?clay in the address, the followers approved in clay and the cube are drawn in it (design/clay/claypass.js, the same code as the clay pictures), plain materials and small maps
  // for the iPad; the rest as ever. A reshaped one stands still (its update does nothing), so every part of it is merged. One that fails to build is drawn as ever.
  function clayBody(id, job, def) { try {
      if (!CLAY.kit) CLAY.kit = clayKit(T, { N: 256, lite: true, M });
      EL = { color: job.color }; setElementColour(job.color);
      const B = CLAY.kit.form(id, () => def.build()); if (!B) return null;
      const holder = new T.Group(), hidden = []; B.g.traverse(o => { if (o.isLight) { o.visible = false; hidden.push(o); } });
      holder.add(B.g); holder.userData.inkGroup = true; holder.userData.form = { B, hidden };
      mergeRigid(holder, morePoses(job)); tagInk(holder); holder.visible = false; scene.add(holder);
      return { key: id, job, holder, B, hidden, ang: null, clay: true };
    } catch (e) { if (typeof console !== 'undefined' && console.warn) console.warn('the clay look of ' + id + ' failed: ' + String((e && e.stack) || e)); return null; } }
  // its pose for a column of its sheet: an idle breath (idle: where in it, 0 to 8, for a breath without steps), its action, or one of its own blocks (the bakers' columns)
  function pose(b, col, idle) { const job = b.job, P = periodOf(job);
    if (col < 8) b.B.update((idle !== undefined ? idle : col) * P / 8, job.idleAct);
    else if (col < 16) { const i = col - 8; b.B.update(1.0 + i * 0.06, actOf(job, i)); }
    else { const i = Math.floor(col) % 8, bi = Math.floor(col / 8) - 2, bl = job.blocks && job.blocks[bi] ? job.blocks[bi][i] : null, cs = !bl && job.consume ? job.consume[i] : null;
      if (bl) b.B.update(bl.t != null ? bl.t : i * P / 8, bl.act != null ? bl.act : job.idleAct, bl); else if (cs) b.B.update(i < 4 ? i * 0.1 : (i - 4) * P / 4, 0, cs); else b.B.update(0, job.idleAct); }
    for (const o of b.hidden) o.visible = false; }

  const free = new Map(), live = new Map(), shown = new Set(), bad = new Set(); let stamp = 0;   // (free: bodies not in use, by kind; live: each unit's; shown: the units whose bodies this frame's picture has)
  // THE ATTACKS IN 3D (view3d/attacks.js; docs/VIEW-3D.md stage 5): a form's attacks, its body's motion and its effects, drawn here in place of the game's 2D drawing of them (the Frost Maw first)
  const ATT = view3dAttacks({ scene, GM, camera: cam, renderer: CORE.renderer, grad: look.grad, UPX, ink: CORE.idCol(CORE.newInk()), JOBS,
    lastAt: u => { const b = live.get(u); return b && b.holder.visible ? b.holder.position : null; }, bodyOf: u => live.get(u) || null,
    formBody: id => formBody(id), scale: () => SC_EVO });   // (formBody, scale: a model of the bakers' that an attack stands in the world, the Thunderhead's storm, the Skink's swirl: view3d/attacks_electric.js)
  function bodyFor(u, key, make) { let b = live.get(u); if (b && b.key !== key) { give(b); live.delete(u); b = null; }
    if (!b) { const l = free.get(key); b = l && l.length ? l.pop() : null; if (!b) { if (bad.has(key)) return null; b = make(); if (!b) { bad.add(key); return null; } if (LOW) LOW.wrap(b.holder); } b.ang = null; live.set(u, b); }
    b.used = stamp; b.holder.userData.body = true; return b; }   // (a body: never made see-through, seeThrough)
  // A FAINT (the owner, 2026-11-18: "a fainting animation that happens during the fight, and whenever it's the final kill, it will transition to the other camera angle while the fainting animation
  // is concluding"): one of a card battle that goes down (a creature, one of yours) is not gone at once: the view keeps its body for FAINT frames: it tips over onto its side (the first half), lies
  // a moment, then sinks into the floor and shrinks away; then the body goes back to the pool. It runs on the game's frames, on its own: the last one's goes on as the battle's camera eases back.
  const casterOf = e => e._cbBy || e.by || e.source || (e._cbUlt ? null : GM.battleActor);   // (whose Ultimate a field or burst is: a burst names none, it is the one whose turn plays out)
  const FIELDS = battleFieldsMake(scene, (x, y) => GM.liftPx(x, y) / UPX, e => { if (ATT.owns(e)) return true; const f = casterOf(e); return !!(f && ATT.covers(f.evolved)); });   // (APPROVED LOOKS WIN, the owner, 2026-11-21: a field or burst the attacks' registry drew this frame, or of a form it draws, view3d/attacks.js, is not drawn again by the drafts)
  const MARKS = battleMarksMake(scene, (x, y) => GM.liftPx(x, y) / UPX);   // (the battle's marks on its creatures, in 3D: a blocker's shield, a charger's aura)
  const HITS = battleImpactsMake(scene, (x, y) => GM.liftPx(x, y) / UPX);   // (A BLOW LANDS, SEEN: view3d/impacts.js)
  const PINS = battlePinsMake(scene, (x, y) => GM.liftPx(x, y) / UPX), pinShown = u => shown.has(u);   // (AN ENEMY'S PIN, rising from behind it to its label: view3d/fields.js battlePinsMake)
  const LOOKS = statusLooksMake(scene, (x, z) => GM.liftPx(x, z) / UPX, LOW ? h => LOW.wrap(h) : null), looksMask = u => GM.statusMask(u), looksBody = u => live.get(u);   // (STATUS LOOKS: each status a body carries, drawn on it, in a battle or out of one: view3d/statuses.js; docs/EFFECTS.md §3b)
  const ELM = elementMarksMake(scene, (x, z) => GM.liftPx(x, z) / UPX, b => LOOKS.sizeOf(b));   // (HOW EACH ELEMENT EARNS, on the field: a blocking CORE creature's shield, nails, a live wire, cracked ground, a hole: view3d/elementmarks.js)
  // DIM EVERYTHING ELSE (js/montage.js battleSpot: the attacker, the one it strikes, how dark): where the two stand in the picture, given to the pass over the screen
  const SP = new T.Vector3(); function spotStep() { const S = battling() ? GM.battleSpot : null; if (!S) { CORE.dim(null); return; }
    const at = (q, up) => { SP.set(q.x, GM.liftPx(q.x, q.y) / UPX + up, q.y).project(cam); return [(SP.x + 1) / 2, (SP.y + 1) / 2]; }, a = at(S.a, 0.45), b = at(S.b, 0.45), c = at(S.b, 1.45); CORE.dim(a, b, Math.max(0.05, Math.abs(c[1] - b[1]) * S.r), S.k); }
  // THE MONTAGE (js/montage.js; the owner, 2027-01-01: "a new Yu-Gi-Oh! style montage style zoom in on the creature"): one of the bodies the world has, alone and close, over nothing (the canvas see-through round it):
  // the game stands still meanwhile, so the body is the world's own and no second 3D picture is made. o: side (1 yours, -1 theirs: which way it is turned), z how close (1: its height fills about two thirds), act (0 standing, to 1 its
  // blow), x and y (where in the picture its middle is, of its half width and height), turn and low (the camera round it and down, radians). False: no such body now.
  function cutOut(c, dK, lit) { if (LOW) LOW.eye(c, () => CORE.cutDraw(c, dK, lit)); else CORE.cutDraw(c, dK, lit); }   // (THE LOW CAMERA: drawn by this camera, not the game's: lowcam.js eye)
  const mzCam = new T.PerspectiveCamera(26, 1, 0.05, 90); CORE.SEE(mzCam); let mzWas = null;
  function montage(u, o) { const b = live.get(u); if (!b || !b.holder || !b.holder.parent) return false; const h = b.holder, hid = [], was = h.visible;
    if (mzWas !== b) { mzWas = b; b._mzSz = null; }
    const keep = c => { if (c === h || c.isLight || c.isCamera) return; if (c.visible) { hid.push(c); c.visible = false; } };
    for (const c of h.parent.children) keep(c); if (h.parent !== scene) for (const c of scene.children) if (c !== h.parent) keep(c);
    try { h.visible = true; if (b.job && b.B) { try { if (o.act > 0) { const i = o.act * 7; b.B.update(1.0 + i * 0.06, actOf(b.job, i)); for (const x of b.hidden) x.visible = false; } else pose(b, 0, (o.t || 0) * 1.3 % 8); } catch (e) {} }
      const sz = b._mzSz || (b._mzSz = (() => { const q = LOOKS.sizeOf(b); return { h: q.h, r: Math.max(q.h, q.hl * 2.2, q.hw * 2.2), cx: q.cx, cz: q.cz }; })()), k = h.scale.x || 1, R = sz.r * k, S = CORE.size(), asp = S.w / Math.max(1, S.h);
      const a = h.rotation.y, c = Math.cos(a), sn = Math.sin(a), cx = h.position.x + (sz.cx * c + sz.cz * sn) * k, cz = h.position.z + (-sz.cx * sn + sz.cz * c) * k, cy = h.position.y + sz.h * k * 0.5;
      const yaw = a - Math.PI / 2 + (o.side || 1) * (0.62 + (o.turn || 0)), low = 0.12 + (o.low || 0), d = R / (2 * Math.tan(13 * Math.PI / 180)) * 1.5 / Math.max(0.2, o.z || 1) * Math.max(1, 1 / asp);
      mzCam.aspect = asp; mzCam.near = Math.max(0.02, d * 0.1); mzCam.far = d * 6; mzCam.position.set(cx + Math.cos(yaw) * Math.cos(low) * d, cy + Math.sin(low) * d, cz - Math.sin(yaw) * Math.cos(low) * d); mzCam.lookAt(cx, cy, cz);
      mzCam.setViewOffset(S.w, S.h, -(o.x || 0) * S.w / 2, (o.y || 0) * S.h / 2, S.w, S.h); mzCam.updateProjectionMatrix(); mzCam.updateMatrixWorld(true);
      cutOut(mzCam, 0.012, null); stale = true; snap = true; return true;
    } finally { for (const c of hid) c.visible = true; h.visible = was; } }
  // A CARD PLAYED, AND WHO PLAYS IT (js/cardplay.js; the owner, 2027-01-01: "the card flashes behind the robot and the robot does like an animation"): the player's body or a robot's, cut out as the montage's creature
  // is. The camera keeps one way round the world, so the light falls on them as it does in the room; the body turns. o, all about its own middle: pitch (back is less than 0: its underside comes round), yaw (0: its
  // face to the camera), roll, up (tiles), sq (its height, 1 at rest); z how close, x and y where in the picture, low (the camera below it, radians), fov (degrees: a wide one reaches out), t its clock (seconds),
  // wires (the player's wires' own clock). False: no such body now.
  const acQ = new T.Quaternion(), acE = new T.Euler(0, 0, 0, 'YXZ'), acP = new T.Vector3(), acS = new T.Vector3(), acQ0 = new T.Quaternion(), acV = new T.Vector3();
  const AC_LIT = { gain: 2.0, ink: '#6fc3ff' };   // (the player, dark grey, lit off the dark picture)
  function actor(u, o) { const b = live.get(u); if (!b || !b.holder || !b.holder.parent) return false; const h = b.holder, hid = [], moved = [], was = h.visible, you = u === GM.player;
    const keep = c => { if (c === h || c.isLight || c.isCamera) return; if (c.visible) { hid.push(c); c.visible = false; } };
    for (const c of h.parent.children) keep(c); if (h.parent !== scene) for (const c of scene.children) if (c !== h.parent) keep(c);
    if (!b._acAdd) { b._acAdd = []; h.traverse(o => { if (o.material && o.material.blending === T.AdditiveBlending) b._acAdd.push(o); }); } for (const o of b._acAdd) keep(o);   // (light added to a picture: over nothing it is black, OUT OF OFFICE's beam)
    acP.copy(h.position); acS.copy(h.scale); acQ0.copy(h.quaternion);
    try { h.visible = true; const sz = b._acSz || (b._acSz = (() => { if (you) return { c: 2.02, r: 2.35 }; const q = LOOKS.sizeOf(b); return { c: q.h * 0.5, r: Math.max(q.h, q.hl * 2.2, q.hw * 2.2) }; })()), k = acS.x || 1, S = CORE.size(), asp = S.w / Math.max(1, S.h), sq = o.sq || 1;
      if (you) { pose(b, 0, (o.t || 0) * 8 % 8); if (b.B && b.B.tick) b.B.tick(o.t || 0, o.wires, true, o.reach, o.screen); } else if (b.C && b.C.ride) b.C.tick((o.t || 0) * 60, u);   /* (BLAZE reads himself: view3d/blazebot.js) */ else if (b.C && b.C.tick) b.C.tick((o.t || 0) * 60, b.walked || 0, u);
      if (b.C && b.C.act && o.dance) b.C.act(o.dance[0], o.dance[1], o.dance[2], o.hips || 0);
      if (o.j && b.C && b.C.parts) for (const k in o.j) { const p = b.C.parts[k], q = o.j[k]; if (!p) continue; moved.push(p, p.position.x, p.position.y, p.position.z, p.rotation.x, p.rotation.y, p.rotation.z, p.scale.x, p.scale.y, p.scale.z); p.position.x += q.x || 0; p.position.y += q.y || 0; p.position.z += q.z || 0; if (q.at) { acV.fromArray(q.at).applyEuler(p.rotation); p.position.add(acV); } p.rotation.x += q.rx || 0; p.rotation.y += q.ry || 0; p.rotation.z += q.rz || 0; if (q.at) { acV.fromArray(q.at).applyEuler(p.rotation); p.position.sub(acV); } if (q.s) p.scale.multiplyScalar(1 + q.s); }   // (ITS JOINTS, js/cardacts.js: put back after)
      const way = Math.PI / 4 - yaw, cw = Math.atan2(Math.cos(way), Math.sin(way)), cy = acP.y + sz.c * k; acE.set(o.pitch || 0, cw + (o.yaw || 0), o.roll || 0); acQ.setFromEuler(acE); h.quaternion.copy(acQ); h.scale.set(k / Math.sqrt(sq), k * sq, k / Math.sqrt(sq));
      acV.set(0, sz.c * k * sq, 0).applyQuaternion(acQ); h.position.set(acP.x - acV.x, cy + (o.up || 0) - acV.y, acP.z - acV.z);
      const fov = o.fov || 26, low = o.low || 0, d = sz.r * k / (2 * Math.tan(fov / 2 * Math.PI / 180)) * 1.5 / Math.max(0.2, o.z || 1) * Math.max(1, 1 / asp);
      mzCam.fov = fov; mzCam.aspect = asp; mzCam.near = Math.max(0.02, d * 0.06); mzCam.far = d * 6; mzCam.position.set(acP.x + Math.sin(cw) * Math.cos(low) * d, cy - Math.sin(low) * d, acP.z + Math.cos(cw) * Math.cos(low) * d); mzCam.lookAt(acP.x, cy, acP.z);
      mzCam.setViewOffset(S.w, S.h, -(o.x || 0) * S.w / 2, (o.y || 0) * S.h / 2, S.w, S.h); mzCam.updateProjectionMatrix(); mzCam.updateMatrixWorld(true);
      cutOut(mzCam, 0.012, you ? AC_LIT : null); stale = true; snap = true; return true;
    } finally { for (let i = 0; i < moved.length; i += 10) { const p = moved[i]; p.position.set(moved[i + 1], moved[i + 2], moved[i + 3]); p.rotation.set(moved[i + 4], moved[i + 5], moved[i + 6]); p.scale.set(moved[i + 7], moved[i + 8], moved[i + 9]); } mzCam.fov = 26; h.position.copy(acP); h.scale.copy(acS); h.quaternion.copy(acQ0); for (const c of hid) c.visible = true; h.visible = was; } }
  const FAINT = 62, faints = [];
  function faintStart(u, b, f0) { if (!u || !u.dead || !battling() || !b.holder.visible || faints.length >= 12) return false;
    const h = b.holder; faints.push({ b, t0: f0, y: h.position.y, sc: h.scale.x }); return true; }
  function faintStep(f0) { for (let i = faints.length - 1; i >= 0; i--) { const F = faints[i], h = F.b.holder, e = (f0 - F.t0) / FAINT;
      if (!(e >= 0) || e >= 1) { h.rotation.z = 0; h.scale.setScalar(F.sc); give(F.b); faints.splice(i, 1); continue; }
      const tip = Math.min(1, e / 0.42), tt = tip * tip * (3 - 2 * tip), down = Math.max(0, (e - 0.62) / 0.38);
      h.rotation.z = tt * Math.PI / 2 * 0.94; h.position.y = F.y - down * down * 0.35; h.scale.setScalar(F.sc * (1 - 0.85 * down * down)); h.visible = true; } }
  function give(b) { LOOKS.release(b); b.holder.visible = false; b.holder.rotation.x = b.holder.rotation.z = 0; let l = free.get(b.key); if (!l) free.set(b.key, l = []); l.push(b); }
  const turn = (b, tgt, dt) => { if (b.ang === null || !dt) { b.ang = tgt; return; } let d = tgt - b.ang; d -= TAU * Math.round(d / TAU); b.ang += d * Math.min(1, dt * 14); };
  const faceOf = row => Math.PI / 2 - row * Math.PI / 4;   // (a sheet's row, as the bakers turn the model for it)
  const hdRowOf = (dx, dy) => ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;   // (js/hdsprites.js hdRow)
  function stand(b, x, y, up, sc) { const h = b.holder; h.position.set(x, GM.liftPx(x, y) / UPX + up / UPX, y); h.rotation.y = b.ang; h.scale.setScalar(sc); h.visible = true; }
  const SC_PLAYER = GM.HD_PLAYER * GM.HD_UNIT / UNIT, SC_EGG = GM.HD_EGG * GM.HD_UNIT / UNIT, SC_EVO = GM.EVO_SCALE * GM.HD_UNIT / UNIT;   // (a model unit: the sprites' px of it over the screen's px of a world unit)

  // THE CUBE: as js/hdsprites.js drawHdPlayer chooses its sheet, row and frames (its class gear; red-eyed when angry; walking while it moves)
  function cube(f0, dt) { const pl = GM.player, st = GM.playerState(), gear = GM.playerGear(st.walking), key = gear && JOBS[gear.key] ? gear.key : pl.angryTimer > 0 ? 'player_angry' : 'player';
    const row = gear ? GM.gearFacing(st.row) : st.row, walking = gear && key === gear.key ? gear.action : st.walking, b = bodyFor(pl, key, () => formBody(key)); if (!b) return;
    turn(b, faceOf(row), dt); pose(b, walking ? 8 + (f0 / 4) % 8 : 0, (f0 / 7) % 8); if (b.B.tick) b.B.tick(f0 / 60);
    const fwd = GM.cardStance && !walking ? 1 : 0; b.fwd = (b.fwd || 0) + (fwd - (b.fwd || 0)) * 0.12; if (b.fwd > 0.01 && b.B.b && b.B.core) { const l = 0.3 * b.fwd; b.B.b.rotation.x += l; b.B.b.position.z -= Math.sin(l) * b.B.core; }   // (HEAD FORWARD once he has played a card of this battle: js/cardplay.js)
    stand(b, pl.visualX, pl.visualY, GM.flightLift(pl), SC_PLAYER); shown.add(pl); }
  // ONE OF YOURS (a follower, a recruit): its evolved form as js/evolution.js draws it (_evoFrame: its row, its frame, its size as it molts), or its egg as js/hdsprites.js drawHdEgg does.
  // False: the game draws it as ever (a form still cracking out of its egg, one under the floor, a ghost, one in smoke form, one with no model)
  // A FOLLOWER WHOSE BODY FAILS to build or pose is drawn by the game in 2D (its form not tried again), the view going on: one form's fault never stops the view. (It did: a Thunderhead in the
  // squad turned the 3D view off for good, 2026-11-17, the owner: "it only switches back when I have a certain follower, and it doesn't switch back to 3D now that I have the follower")
  // hp: where it is drawn while it is pulled in (ABSOLUTE ZERO, CONSUME: view3d/attacks.js held): a robot's form, as the dummy is (the owner, 2026-12-11: "ABSOLUTE ZERO and CONSUME draw a
  // robot's form as it is pulled in"), shrinking and spinning into the mouth
  // THE CREATURE PICKED UP (the owner, 2026-12-26: "you actually pick up the character model"): one of yours being dragged to its MOVE (GM.heldMove) is drawn over the point of the floor under the finger,
  // lifted, leaning the way it is pulled; let go, it glides back to where it stands. Only its body: where it is, its bar and its marks are the game's. The numbers are the agent's, provisional.
  const HOLD = { up: 0.55, grab: 26, back: 11, lean: 0.5, most: 0.38, near: 6 }, inHand = new Map(), HV = new T.Vector3();   // (near: tiles brought toward the camera, so no palm or lamp hides what you hold: the camera has no perspective, so it is drawn at the same place and size; its shadow, which would fall elsewhere, is off meanwhile; up: tiles off the floor; grab, back: how fast it keeps to the finger and goes home; lean: radians for each tile it lags, most at most)
  let heldNow = null;   // (asked once a frame, in draw)
  function heldDrop(f, b) { const S = inHand.get(f); inHand.delete(f); if (S) for (const o of S.sh) o.castShadow = true; if (b) b.holder.rotation.x = b.holder.rotation.z = 0; }
  function heldPose(b, S) { const h = b.holder; h.rotation.x = S.lx; h.rotation.z = S.lz; if (S.near > 0.01) h.position.addScaledVector(cam.getWorldDirection(HV), -S.near); }
  function heldAt(f, b, dt) { const on = heldNow && heldNow.u === f; let S = inHand.get(f); if (!on && !S) return null; if (!S) { inHand.set(f, S = { x: f.x, y: f.y, up: 0, near: 0, sh: [] }); b.holder.traverse(o => { if (o.castShadow) { S.sh.push(o); o.castShadow = false; } }); }
    const tx = on ? heldNow.x : f.x, ty = on ? heldNow.y : f.y, tu = on ? HOLD.up * UPX : 0, k = dt ? 1 - Math.exp(-dt * (on ? HOLD.grab : HOLD.back)) : 1, dx = tx - S.x, dy = ty - S.y; S.x += dx * k; S.y += dy * k; S.up += (tu - S.up) * k; S.near += ((on && !LOW ? HOLD.near : 0) - S.near) * k;
    if (!on && Math.hypot(f.x - S.x, f.y - S.y) < 0.02 && S.up < 1) { heldDrop(f, b); return null; }
    const lag = Math.min(HOLD.most, Math.hypot(dx, dy) * HOLD.lean) * (on ? 1 : 0.4), a = Math.atan2(dy, dx); S.lx = lag * Math.sin(a); S.lz = -lag * Math.cos(a); return S; }
  function follower(f, f0, dt, hp) { try { return followerIn(f, f0, dt, hp); } catch (e) {
      const d = f.evolved ? GM.evolvedDef(f) : null, key = d ? d.id : GM.eggSheet(f), b = live.get(f); if (key) bad.add(key); if (b) { b.holder.visible = false; live.delete(f); }
      if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws ' + key + ' in 2D: ' + ((e && e.message) || e)); return false; } }
  function followerIn(f, f0, dt, hp) { const d = f.evolved ? GM.evolvedDef(f) : null; if (f.ghostphageLife || (f.smokeForm > 0 && !(d && ATT.smokes(d.id)))) return false;   // (in smoke form: the game's 2D, but a form whose see-through body the view draws, view3d/attacks.js smokes)
    if (d) { if (!JOBS[d.id] || bad.has(d.id)) return false;
      if (f0 - (f._moltAt === undefined ? -1e9 : f._moltAt) < GM.EVO_MOLT * 0.3 || (GM.burrowDepth(f) !== null && !ATT.burrows(d.id))) return false;   // (under the floor: the game's 2D, but a form whose dive and mound the view draws, view3d/attacks.js burrows)
      if ((f._fxHideUntil || 0) > f0 || (f.evolved === 'electroskink' && GM.swirling(f))) { shown.add(f); return true; }   // (out of sight for a moment: drawn by no one)
      const fr = GM.evoFrame(f, d, f0), b = bodyFor(f, d.id, () => formBody(d.id)); if (!b) return false;
      turn(b, faceOf(fr.row), dt); pose(b, fr.col, fr.col < 8 && fr.col === Math.floor(f0 / 7) % 8 ? (f0 / 7) % 8 : undefined);
      if (hp) { b.ang = faceOf(fr.row) + hp.spin; stand(b, hp.x, hp.y, hp.up, SC_EVO * hp.k); return true; }   // (pulled in: no attack of its own, not counted shown)
      const H = heldAt(f, b, dt); stand(b, H ? H.x : f.x, H ? H.y : f.y, GM.flightLift(f) + (H ? H.up : 0), SC_EVO * (0.6 + 0.4 * fr.rise)); if (H) heldPose(b, H); ATT.body(f, d.id, b, f0); muddy(f, b); shown.add(f); return true; }   // (ATT.body: its attack's own motion, view3d/attacks.js)
    const key = GM.eggSheet(f); if (!key || !JOBS[key] || bad.has(key)) return false;
    const wc = f.walkCycle || 0; if (f._hdWc !== undefined && Math.abs(wc - f._hdWc) > 1e-4) f._hdMoveAt = f0; f._hdWc = wc;   // (the drawing's own memory, as drawHdEgg keeps it: walking while its walk cycle moved in the last 6 frames)
    const walking = f._hdMoveAt !== undefined && f0 - f._hdMoveAt < 6, row = f.dirX || f.dirY ? hdRowOf(f.dirX || 0, f.dirY || 0) : 1, t0 = f0 + ((f.x || 0) * 13 | 0), b = bodyFor(f, key, () => formBody(key)); if (!b) return false;
    turn(b, faceOf(row), dt); pose(b, walking ? 8 + (t0 / 4) % 8 : 0, (t0 / 7) % 8); if (hp) { b.ang = faceOf(row) + hp.spin; stand(b, hp.x, hp.y, hp.up, SC_EGG * hp.k); return true; }
    { const H = heldAt(f, b, dt); stand(b, H ? H.x : f.x, H ? H.y : f.y, GM.flightLift(f) + (H ? H.up : 0), SC_EGG); if (H) heldPose(b, H); } muddy(f, b); shown.add(f); return true; }
  // THE ONE THE BIG MUD PUP SWALLOWED (js/mudpup.js; the owner, 2026-12-29: "Swallowed follower: muddy look"): splats of mud on its glass, and on the form it evolves into, for good. Thrown at its body from round
  // about the first time it is drawn, each laid flat where it lands and going with that part. Where and how many: the agent's, provisional.
  let mudM = null; function muddy(f, b) { if (!f.muddy) { if (b.mud) for (const m of b.mud) m.visible = false; return; } if (b.mud) { for (const m of b.mud) m.visible = true; return; } b.mud = [];
    if (!mudM) { mudM = new T.MeshToonMaterial({ color: lin('#5a4026'), gradientMap: look.grad || null, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
    const h = b.holder; h.updateMatrixWorld(true); const parts = []; h.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.geometry.attributes.position) return; for (let p = o; p && p !== h; p = p.parent) if (!p.visible) return; parts.push(o); });
    const box = new T.Box3(); for (const o of parts) box.expandByObject(o); const c = box.getCenter(new T.Vector3()), s = box.getSize(new T.Vector3()), R = Math.max(s.x, s.y, s.z), ray = new T.Raycaster(), on = new Map(), N = new T.Vector3(), Z0 = new T.Vector3(0, 0, 1), Q = new T.Quaternion(); let seed = 77; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 15; i++) { const a = i * 2.4 + rnd() * 0.5, e = -0.05 + 0.85 * rnd(), dir = new T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); ray.set(c.clone().add(new T.Vector3(0, (rnd() - 0.35) * s.y * 0.35, 0)).addScaledVector(dir, R * 2), dir.clone().negate()); ray.far = R * 2.2; const q = ray.intersectObjects(parts, false)[0]; if (!q || !q.face) continue;
      N.copy(q.face.normal).transformDirection(q.object.matrixWorld); if (N.dot(dir) < 0) N.negate(); const r = R * (0.055 + 0.065 * rnd()), n = 14, P = [], I = [], w1 = rnd() * 6, w2 = rnd() * 6; P.push(0, 0, r * 0.16); for (let j = 0; j < n; j++) { const t = j / n * Math.PI * 2, k = r * (0.78 + 0.22 * Math.sin(t * 3 + w1) + 0.14 * Math.sin(t * 5 + w2)); P.push(Math.cos(t) * k, Math.sin(t) * k * 1.15, -r * 0.05); I.push(0, 1 + j, 1 + (j + 1) % n); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); Q.setFromUnitVectors(Z0, N); g.applyMatrix4(new T.Matrix4().compose(q.point.clone().addScaledVector(N, R * 0.006), Q, new T.Vector3(1, 1, 1))); g.applyMatrix4(new T.Matrix4().copy(q.object.matrixWorld).invert()); g.computeVertexNormals(); if (!on.has(q.object)) on.set(q.object, []); on.get(q.object).push(g); }
    for (const [o, L] of on) { let nv = 0; const P = [], NN = [], I = []; for (const g of L) { P.push(...g.attributes.position.array); NN.push(...g.attributes.normal.array); I.push(...Array.from(g.index.array, v => v + nv)); nv += g.attributes.position.count; } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); G.setIndex(I);
      const m = new T.Mesh(G, mudM); m.userData.noInk = true; m.renderOrder = 3; m.layers.mask = o.layers.mask; o.add(m); if (LOW) LOW.wrap(m); b.mud.push(m); } }
  // (AN ANT, the wild ants' bodies and your ant clone's, went with the creatures on 2026-12-11: the owner, "Bugs and clones are gone in this new game". A robot's form is a follower.)
  // THE CATALOG'S PRACTICE DUMMY (js/showcase.js; its model view3d/dummy.js): drawn in place of the unit the stage made it of (a plain follower), facing whom it faces, and
  // rocking back on its foot when it is hit (a spring's swing, dying away: the agent's, provisional). hp: where it is drawn while it is pulled in (ABSOLUTE ZERO)
  const DUMMY_SWAY = { amp: 0.3, ease: 16, rate: 0.42, frames: 70 };
  function dummy(a, f0, hp) { try { return dummyIn(a, f0, hp); } catch (e) { bad.add('dummy'); const b = live.get(a); if (b) { b.holder.visible = false; live.delete(a); } if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no practice dummy: ' + ((e && e.message) || e)); return false; } }   // (its fault never stops the view)
  function dummyIn(a, f0, hp) { if (GM.dummyHidden) { shown.add(a); return true; }   // (the stage's picture: the subject alone, js/showcase.js showcasePortrait)
    if (bad.has('dummy')) return false; const b = bodyFor(a, 'dummy', () => { const D = view3dDummy(T); D.holder.userData.inkGroup = true; toonify(D.holder, look.grad, { sat: 1.0 }); tagInk(D.holder); D.holder.visible = false; scene.add(D.holder); if (LOW) LOW.wrap(D.holder); return { key: 'dummy', holder: D.holder, sway: D.sway, ang: null }; }); if (!b) return false;
    let fx = Number.isFinite(a.dirX) ? a.dirX : 1, fy = Number.isFinite(a.dirY) ? a.dirY : 0; if (Math.hypot(fx, fy) < 1e-6) { fx = 1; fy = 0; }
    const t = f0 - (Number.isFinite(a._scHitAt) ? a._scHitAt : -1e9); b.sway.rotation.z = t >= 0 && t < DUMMY_SWAY.frames ? DUMMY_SWAY.amp * Math.exp(-t / DUMMY_SWAY.ease) * Math.sin(t * DUMMY_SWAY.rate) : 0;
    if (hp) { b.ang = -Math.atan2(fy, fx) + hp.spin; stand(b, hp.x, hp.y, hp.up, hp.k); return true; }
    b.ang = -Math.atan2(fy, fx); stand(b, a.x, a.y, 0, 1); b.top = 64; shown.add(a); return true; }
  // THE CIRCUIT'S ROBOTS (js/circuit.js; the owner's pick, the Carrier, "each in its style's colour": view3d/robot.js): each where the game stands it, turned to its facing, its capsules lit while
  // they hold a form and dark once it has popped out. A body per robot, kept as a unit's is; its fault never stops the view (it is then not drawn)
  // (SNARE: where you are from his front, for the periscope to look anywhere else; whether he is spooling, in a battle of his; his ribbons)
  const SNR = { away: 0, spool: false, ribbons: 0 }; function snareSees(r, ang) { const S = GM.snare, x = GM.player.visualX - r.x, y = GM.player.visualY - r.y; SNR.away = Math.atan2(x, y) - ang; SNR.spool = !!(S && S.on); SNR.ribbons = S ? S.ribbons : 0; return SNR; }
  // (THE BEGINNER TOURNAMENT's, js/tournament.js: TOASTY in the arena is TOASTY; BLAZE is his own body, js/blaze.js's, till the battle is on, then one that stands in for it; PROMO, view3d/promobot.js)
  function robot(r) { if (r.id === 'tourney_blaze') { if (!battling() && !STAGE.sunk) return false; } const toasty = r.id === 'carrier_fire' || r.id === 'tourney_toasty', blaze = r.id === 'tourney_blaze', promo = r.id === 'promo', suds = r.id === 'suds', gravel = r.id === 'gravel', salvage = r.id === 'salvage', snare = r.id === 'snare', hula = r.id === 'outofoffice', badKey = toasty ? 'toasty' : suds ? 'suds' : gravel ? 'gravel' : salvage ? 'salvage' : snare ? 'snare' : hula ? 'hula' : blaze ? 'blaze' : promo ? 'promo' : 'carrier';   // TOASTY (2026-12-23) the jumpy toaster and SUDS the submarine (his body changed 2026-12-26), GRAVEL (2026-12-26) the rock cage (view3d/robot.js), SIR SALVAGE (2026-12-28) the wandering collector (view3d/salvagebot.js), SNARE (2027-01-01) the wedge with the winch (view3d/snarebot.js), OUT OF OFFICE (2026-12-29) the dancer made of light (view3d/hulabot.js); the rest keep the Carrier drum
    try { if (bad.has(badKey)) return false; const key = badKey === 'carrier' ? 'carrier:' + r.def.style : badKey, b = bodyFor(r, key, () => { const C = toasty ? view3dToasty(T, r.col) : suds ? view3dSuds(T, r.col) : gravel ? view3dGravel(T, r.col) : salvage ? view3dSalvage(T, '#9fc4ff') : snare ? view3dSnare(T, '#ffd27a') : hula ? view3dHula(T) : blaze ? view3dBlaze(T) : promo ? view3dPromo(T) : view3dCarrier(T, r.col, r.def.style); C.holder.userData.inkGroup = true; toonify(C.holder, look.grad, { sat: 1.0 }); if (C.moving) { for (const g of C.moving.concat(C.cores || [])) g.userData.dynamic = true; for (const g of [C.holder].concat(C.moving)) CORE.mergeStill(g); } tagInk(C.holder); C.holder.visible = false; scene.add(C.holder); const dark = shaded(C.holder); if (LOW) LOW.wrap(C.holder); return { key, holder: C.holder, C, dark, ang: null }; }); if (!b) return false; shade(b, r.x, r.y);
      if (blaze) { b.ang = Math.atan2(Math.cos(r.dir), Math.sin(r.dir)); stand(b, r.x, r.y, 0, BLAZE_SCALE); b.C.tick(GM.frame, r); return true; }
      b.C.setFull(r.full); if (b.C.moving) { const d = b.px == null ? 0 : Math.hypot(r.x - b.px, r.y - b.py); b.walked = (b.walked || 0) + (d < 1 ? d : 0); b.px = r.x; b.py = r.y; } b.ang = Math.atan2(Math.cos(r.dir), Math.sin(r.dir)); stand(b, r.x, r.y, 0, toasty ? 1.05 : suds ? 1.08 : gravel ? 1.05 : snare ? 1.45 : hula ? 1.15 : promo ? PROMO_SCALE : 1); if (b.C.peek) peeker(r, b); if (b.C.tick) b.C.tick(GM.frame, b.walked, snare ? snareSees(r, b.ang) : r); if (b.C.warp && !LOW) { if (!b.warpC) { const c = new T.Color(r.col); b.warpC = new T.Vector3(c.r, c.g, c.b); } CORE.warp(b.holder.position.x, b.holder.position.y, b.holder.position.z, b.C.warp.r, b.C.warp.k * (0.93 + 0.07 * Math.sin(GM.frame / 37)), b.warpC, GM.frame / 14); } return true; }   // (Toasty small, knee-height, per the owner's 2026-12-23 evening interview — the screen gestures are big and simple so they still read; Suds a touch larger)
    catch (e) { bad.add(badKey); const b = live.get(r); if (b) { b.holder.visible = false; live.delete(r); } if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no robot: ' + ((e && e.message) || e)); return false; } }
  // A LITTLE ONE LOOKS OUT of a Carrier's socket (the owner, 2026-12-29; its moment: view3d/robot.js view3dPeek): the game's own egg of its element, at the size it sat there, in the socket's own
  // follower's place from the moment it wakes to the moment it has settled; turned to whoever is acting, else to one after another of everyone in the battle. Only the Carrier you are battling;
  // nobody's creature: it is in no list of the game's
  const NO_ONE = [];
  function peeker(r, b) { const F = GM.robotOut === r ? GM.battleFighters || NO_ONE : NO_ONE, f0 = GM.frame; if (!F.length) { b.pk0 = null; b.C.peek(null); return; }
    if (b.pk0 == null) { b.pk0 = f0; b.pkU = b.pkU || { peeker: r.id }; b.pkK = -1; } const P = view3dPeek(f0 - b.pk0, r.def.rim === undefined ? r.id.length : r.def.rim); if (!P) { b.C.peek(null); return; }
    const key = 'egg_' + r.def.style, e = !JOBS[key] || bad.has(key) ? null : bodyFor(b.pkU, key, () => formBody(key)); if (!e) { b.C.peek(null); return; } b.C.peek(P);
    const c = b.C.cases[P.i], sc = b.holder.scale.x, ca = Math.cos(b.ang), sa = Math.sin(b.ang), x = r.x + (c.x * ca + c.z * sa) * sc, z = r.y + (c.z * ca - c.x * sa) * sc, out = b.ang + Math.PI / 2 - c.a;
    const k = P.n * 16 + P.look; if (k !== b.pkK) { const A = GM.battleActor, u = A && A !== r ? A : F[(P.n * 3 + P.look * 2 + (P.look >> 1)) % F.length]; b.pkA = b.pkK < 0 || P.look === 0 ? out : b.pkB; b.pkB = Math.atan2((u.visualX === undefined ? u.x : u.visualX) - x, (u.visualY === undefined ? u.y : u.visualY) - z); b.pkK = k; }   // (a new thing to look at)
    pose(e, 0, (f0 / 7) % 8); const d = b.pkB - b.pkA, s = CARRIER_NEST.egg * sc, w = s / Math.sqrt(P.squash), h = e.holder; h.rotation.order = 'YXZ'; h.rotation.set(P.lean, b.pkA + (d - TAU * Math.round(d / TAU)) * P.turn, P.cock);
    h.position.set(x, b.holder.position.y + (c.y + (c.top - c.y) * P.up + P.rise * 0.04) * sc, z); h.scale.set(w, s * P.squash, w); h.visible = true; e.ang = h.rotation.y; }
  // HIT AND STAND (js/clinic.js; view3d/clinicbots.js), each as the clinic has it: where, which way it looks, whether it is the one talking. Its fault never stops the view
  const CLINIC_SCALE = { hit: 1.12, stand: 1.08 }, CLINIC_FACE = 1.0;
  function clinicBot(r) { const key = 'clinic:' + r.clinic; if (bad.has(key)) return;
    try { const b = bodyFor(r, key, () => { const C = r.clinic === 'hit' ? view3dHit(T) : view3dStand(T); C.holder.userData.inkGroup = true; toonify(C.holder, look.grad, { sat: 1.0 }); for (const g of C.moving) g.userData.dynamic = true; for (const g of [C.holder].concat(C.moving)) CORE.mergeStill(g); tagInk(C.holder); C.holder.visible = false; scene.add(C.holder); const dark = shaded(C.holder); if (LOW) LOW.wrap(C.holder); return { key, holder: C.holder, C, dark, ang: null }; }); if (!b) return; shade(b, r.x, r.y);
      const d = b.px == null ? 0 : Math.hypot(r.x - b.px, r.y - b.py); b.walked = (b.walked || 0) + (d < 1 ? d : 0); b.px = r.x; b.py = r.y; b.C.tick(GM.frame, b.walked, r.talk);
      const c = Math.PI / 4 - yaw, off = r.dir - c, q = Math.max(-CLINIC_FACE, Math.min(CLINIC_FACE, Math.atan2(Math.sin(off), Math.cos(off)))); b.face = b.face == null ? q : b.face + (q - b.face) * 0.14; b.ang = Math.atan2(Math.cos(c + b.face), Math.sin(c + b.face));   // (never so far round that the camera loses their faces: the lid, the monitor)
       stand(b, r.x, r.y, 0, CLINIC_SCALE[r.clinic]); }
    catch (e) { bad.add(key); const b = live.get(r); if (b) { b.holder.visible = false; live.delete(r); } if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no ' + key + ': ' + ((e && e.message) || e)); } }
  // GRAFT in his garden (js/graft.js; view3d/graftlab.js): his body where the game has him, the mist (his feelers', the humidifier's, the water's foot), the garden's screens and water. Its fault never stops the view
  const GRAFT_SCALE = 1.5; let graftMist = null; const graftL = [], graftB = new T.Vector2(), graftV = new T.Vector3(), graftE = [0, 1].map(i => ({ x: 0, y: 0, z: 0, dx: 0, dy: 0.5, dz: 0, r0: 0.05, r1: 0.3, a: 0.42, n: 12, life: 110, seed: 20 + i * 7 }));
  function graftDraw(r, f0) { const W = world.graft; if (!W || bad.has('graft')) return; const at = W.mid, on = onWorld(at[0], at[1]); if (graftMist) graftMist.o.visible = false; if (!on) return;
    try { graftRoomTick(W, f0); if (!graftMist) { graftMist = view3dGraftMist(T); scene.add(graftMist.o); } const list = graftL; list.length = 0; for (const e of W.mist) list.push(e);
      if (r) { const b = bodyFor(r, 'graft', () => { const C = view3dGraft(T, PROPS.graftlab.greens()); C.holder.userData.inkGroup = true; toonify(C.holder, look.grad, { sat: 1.0 }); for (const g of C.moving) g.userData.dynamic = true; for (const g of [C.holder].concat(C.moving)) CORE.mergeStill(g); tagInk(C.holder); C.holder.visible = false; scene.add(C.holder); const dark = shaded(C.holder); if (LOW) LOW.wrap(C.holder); return { key: 'graft', holder: C.holder, C, dark, ang: null }; });
        if (b) { shade(b, r.x, r.y); const d = b.px == null ? 0 : Math.hypot(r.x - b.px, r.y - b.py); b.walked = (b.walked || 0) + (d < 1 ? d : 0); b.px = r.x; b.py = r.y; b.C.tick(f0, b.walked, r.talk); b.ang = Math.atan2(Math.cos(r.dir), Math.sin(r.dir)); stand(b, r.x, r.y, 0, GRAFT_SCALE); b.holder.updateMatrixWorld(true); b.C.tips.forEach((t, i) => { t.getWorldPosition(graftV); const e = graftE[i]; e.x = graftV.x; e.y = graftV.y; e.z = graftV.z; e.dx = -Math.cos(r.dir) * 0.25; e.dz = -Math.sin(r.dir) * 0.25; list.push(e); }); } }
      const B2 = CORE.renderer.getDrawingBufferSize(graftB); graftMist.draw(f0, list, B2.y / Math.max(1e-6, cam.isPerspectiveCamera ? 2 * Math.tan(cam.fov * Math.PI / 360) * (cam.userData.focusD || 10) : (cam.top - cam.bottom) / (cam.zoom || 1)), false); }
    catch (e) { bad.add('graft'); const b = r && live.get(r); if (b) { b.holder.visible = false; live.delete(r); } if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no graft: ' + ((e && e.message) || e)); } }
  // BLAZE (js/blaze.js; view3d/blazebot.js): his buggy where the game has it, the marks and the dust he leaves, his old poster. His fault never stops the view
  const BLAZE_SCALE = 1.05, PROMO_SCALE = 1.25; let blazeTrail = null; // (the arena turned into a place, js/tournament.js: that place's floor is flat, the court's steps are not there; and on the beach the far side of his lap is in the surf, a hand deep: how deep, 0 to 1)
  const blazeSea = (x, y) => { if (!PLACE.out || PLACE.id !== 'beach') return 0; const d = -(x - PLACE.at[0]) * Math.sin(PLACE.turn) - (y - PLACE.at[1]) * Math.cos(PLACE.turn), k = Math.max(0, Math.min(1, (d - BEACH.shore + 0.15) / 0.9)); return k * k * (3 - 2 * k); };
  const blazeFloor = (x, y) => PLACE.out ? GM.liftPx(PLACE.at[0], PLACE.at[1]) / UPX - 0.16 * blazeSea(x, y) : GM.liftPx(x, y) / UPX;
  // (only where he can be seen: past the low camera's visible distance, or well off the old camera's picture, his shadow alone would still be worked out; BLAZE_OUT: how far off it, half pictures)
  const BLAZE_OUT = 1.6, blazeAt = new T.Vector3();
  const blazeSeen = r => { const P = GM.player, d = Math.hypot(P.visualX - r.x, P.visualY - r.y); if (LOW) return d < LOW.K.see + 4; if (d > 30) return false; blazeAt.set(r.x, blazeFloor(r.x, r.y), r.y).project(cam); return Math.abs(blazeAt.x) < BLAZE_OUT && Math.abs(blazeAt.y) < BLAZE_OUT; };
  function blazeDraw(r) { if (blazeTrail) blazeTrail.o.visible = false; if (!r || bad.has('blaze') || STAGE.sunk || battling()) return; if (!blazeSeen(r) || !onWorld(r.x, r.y)) return;
    try { const b = bodyFor(r, 'blaze', () => { const C = view3dBlaze(T); C.holder.userData.inkGroup = true; toonify(C.holder, look.grad, { sat: 1.0 }); for (const g of C.moving) g.userData.dynamic = true; for (const g of [C.holder].concat(C.moving)) CORE.mergeStill(g); tagInk(C.holder); C.holder.visible = false; scene.add(C.holder); const dark = shaded(C.holder); if (LOW) LOW.wrap(C.holder); return { key: 'blaze', holder: C.holder, C, dark, ang: null }; }); if (!b) return;
      shade(b, r.x, r.y); b.C.tick(GM.frame, r); b.ang = Math.atan2(Math.cos(r.dir), Math.sin(r.dir)); stand(b, r.x, r.y, 0, BLAZE_SCALE); b.holder.position.y = blazeFloor(r.x, r.y); b.C.ride(b.holder, r, GM.frame, blazeFloor, BLAZE_SCALE);
      if (!blazeTrail) { blazeTrail = view3dBlazeTrail(T, blazeFloor, blazeSea); if (LOW) LOW.wrap(blazeTrail.o); scene.add(blazeTrail.o); } blazeTrail.o.visible = true; blazeTrail.tick(GM.frame, r); }
    catch (e) { bad.add('blaze'); const b = live.get(r); if (b) { b.holder.visible = false; live.delete(r); } if (blazeTrail) blazeTrail.o.visible = false; if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no BLAZE: ' + ((e && e.stack) || e)); } }
  function blazePoster(V) { if (!V || bad.has('blazePoster') || STAGE.sunk || battling() || !onWorld(V.x, V.y + 0.6)) return; const P = GM.player; if (Math.abs(P.visualX - V.x) > 26 || Math.abs(P.visualY - V.y) > 26) return;
    try { const b = bodyFor(V, 'blazePoster', () => { const C = view3dBlazePoster(T, V.src); C.holder.visible = false; scene.add(C.holder); if (LOW) LOW.wrap(C.holder); return { key: 'blazePoster', holder: C.holder, C, ang: 0 }; }); if (!b) return; b.ang = 0; stand(b, V.x, V.y, 0, 1); b.C.tick(GM.flick, Math.sin(Math.PI / 4 - yaw) < 0.05); }
    catch (e) { bad.add('blazePoster'); const b = live.get(V); if (b) { b.holder.visible = false; live.delete(V); } if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no poster: ' + ((e && e.message) || e)); } }
  // THE CARRIERS' DOOR (js/circuit.js; view3d/carrierdoor.js): on its wall, and only while its front is to the camera (the view turns: from behind, the wall itself is cut low)
  function carrierDoor(V) { if (!V || bad.has('carrierdoor') || !onWorld(V.x + Math.cos(V.dir) * 0.6, V.y + Math.sin(V.dir) * 0.6)) return;
    try { const b = bodyFor(V, 'carrierdoor', () => { const C = view3dCarrierDoor(T); C.holder.userData.inkGroup = true; toonify(C.holder, look.grad, { sat: 1.0 }); for (const g of C.moving) g.userData.dynamic = true; for (const g of [C.holder].concat(C.moving)) CORE.mergeStill(g); tagInk(C.holder); C.holder.visible = false; scene.add(C.holder); if (LOW) LOW.wrap(C.holder); return { key: 'carrierdoor', holder: C.holder, C, ang: null }; }); if (!b) return;
      if (Math.cos(V.dir - (Math.PI / 4 - yaw)) < 0.05) return; b.ang = Math.atan2(Math.cos(V.dir), Math.sin(V.dir)); stand(b, V.x, V.y, 0, 1); b.C.tick(GM.frame, V.open); }
    catch (e) { bad.add('carrierdoor'); const b = live.get(V); if (b) { b.holder.visible = false; live.delete(V); } if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no door for the Carriers: ' + ((e && e.message) || e)); } }
  // THE MUD PUPS, the Underground's fish (view3d/mudpups.js): made the first time you are near their water; none in a battle; a failure leaves them out, and says so
  // the big one, SUDS's mission's: at Round Junction, and in its battle (js/mudpup.js)
  const PUP_BIG = 1.75;
  function bigPup(a, f0) { if (bad.has('bigpup')) return false; try { if (!PUPS) pupsMake(); const b = bodyFor(a, 'bigpup', () => { const B = PUPS.big(); return { key: 'bigpup', holder: B.holder, B, ang: null }; }); if (!b) return false;
      let fx = Number.isFinite(a.dirX) ? a.dirX : 1, fy = Number.isFinite(a.dirY) ? a.dirY : 0; if (Math.hypot(fx, fy) < 1e-6) { fx = 1; fy = 0; } const to = Math.atan2(fx, fy); b.ang = b.ang === null ? to : b.ang + Math.atan2(Math.sin(to - b.ang), Math.cos(to - b.ang)) * 0.16;
      const W = a.resting ? PUPS.way(a) : null; if (W) b.ang = W.ang; b.B.setFloor(GM.liftPx(a.x, a.y) / UPX); stand(b, a.x, a.y, 0, PUP_BIG); const q = b.B.pose(a, f0); b.holder.position.y += q.up; if (W) { b.holder.position.set(W.x, W.y + q.up, W.z); b.holder.rotation.y = W.ang; } b.top = 74; if (!a.resting) shown.add(a); return true; }
    catch (e) { bad.add('bigpup'); const b = live.get(a); if (b) { b.holder.visible = false; live.delete(a); } if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no big MUD PUP: ' + ((e && e.message) || e)); return false; } }
  const pupsMake = () => { PUPS = view3dMudPups(T, { scene, world, lit: lightPatch, grad: look.grad, tag: tagInk, wrap: h => { if (LOW) LOW.wrap(h); }, near: pupNear, waterLow: id => GM.waterLow(id), floats: Object.values(world.rooms).flatMap(r => (r.rec.decks || []).filter(d => d.kind === 'drums')) }); };
  let PUPS = null; const pupNear = (x, y, r) => { if (Math.hypot(GM.player.visualX - x, GM.player.visualY - y) < r) return true; for (const a of GM.actors) if (Math.hypot(a.x - x, a.y - y) < r) return true; const RB = GM.robots; if (RB) for (const q of RB) if (!q.in && Math.hypot(q.x - x, q.y - y) < r) return true; return false; }, pupYou = [0, 0];
  function mudPups(f0) { if (PUPS) PUPS.rest(); if (bad.has('mudpups') || !world.rooms.sd_central_channel) return; const on = !battling() && !STAGE.sunk && roomWas && String(roomWas).slice(0, 3) === 'sd_'; if (!on) { if (PUPS) PUPS.hide(); return; }
    try { if (!PUPS) pupsMake(); pupYou[0] = GM.player.visualX; pupYou[1] = GM.player.visualY; PUPS.free(GM.pupFree); PUPS.pool(RING && RING.built && GM.league && GM.league.built ? RING.pool : null); PUPS.afloat(world.props && world.props.sd_pup_flask, f0); stats.pups = PUPS.tick(f0, pupYou, GM.mudpup); }
    catch (e) { bad.add('mudpups'); if (PUPS) { try { PUPS.hide(); } catch (e2) {} } if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no MUD PUPS: ' + ((e && e.message) || e)); } }
  // THE UNDERGROUND LEAGUE AT ROUND JUNCTION (js/league.js; view3d/leaguering.js): SIDE QUEST on the rail, the pieces, the grotto. Its fault never stops the view
  let RING = null; const ringYou = [0, 0, 0], ringCam = [0, 0];
  function leagueRing(V, f0) { if (bad.has('league') || (!V && !RING) || !world.rooms.sd_junction_nest) return;
    try { if (!RING) RING = view3dLeague(T, { world, scene, upx: UPX, grad: look.grad, toon: g => toonify(g, look.grad, { sat: 1.0 }), tag: tagInk, still: g => CORE.mergeStill(g), wrap: h => { if (LOW) LOW.wrap(h); }, body: id => formBody(id), bits: () => GM.noRefundsBits() });
      const x = GM.player.visualX, y = GM.player.visualY, c = Math.PI / 4 - yaw; ringYou[0] = x; ringYou[1] = y; ringYou[2] = GM.liftPx(x, y) / UPX; ringCam[0] = Math.cos(c); ringCam[1] = Math.sin(c); RING.tick(V, f0, ringYou, ringCam, !battling() && !STAGE.sunk && !!roomWas && String(roomWas).slice(0, 3) === 'sd_'); }
    catch (e) { bad.add('league'); if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no league: ' + ((e && e.message) || e)); } }
  // THE LAIR (view3d/lair.js): made while the deal is on, and there once the league is built. Its fault leaves the brick standing
  let LAIR = null;
  function lairTick(V) { if (bad.has('lair') || !V || !world.sewerLook || !world.sewerLook.bricks) return;
    try { if (!LAIR) LAIR = view3dLair(T, { world, src: n => GM.lairSrc(n), toon: g => toonify(g, look.grad, { sat: 1.0 }), tag: tagInk, wrap: h => { if (LOW) LOW.wrap(h); }, patch: m => { m.onBeforeCompile = lairRock; } }); const on = LAIR.tick(!!V.deal, !!V.built); if (on && !LAIRU.lairOn.value) { LAIRU.tLair.value = LAIR.maps.floor; LAIRU.tLairG.value = LAIR.maps.floorglow; } LAIRU.lairOn.value = on ? 1 : 0; }
    catch (e) { bad.add('lair'); LAIRU.lairOn.value = 0; for (const G of world.groups) if (G.brick) G.brick.visible = true; if (LAIR) for (const [, h] of LAIR.made) h.visible = false; if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no lair: ' + ((e && e.stack) || e)); } }
  // THE LEAGUE TAKES THE POWER (view3d/leaguering.js leaguePower): the Underground's lights down, but for Round Junction's. was: whether it was done up when last looked at (null: not known yet), so it is seen to come on only when it does
  const POWER = { was: null, on: null, calm: typeof matchMedia === 'function' && !!(matchMedia('(prefers-reduced-motion: reduce)') || {}).matches };
  function leaguePowerTick(V, f0) { const built = !!(V && V.built); if (built && POWER.was === false) POWER.on = f0; if (V) POWER.was = built; if (!built || (POWER.on !== null && f0 < POWER.on)) POWER.on = null; LU.power.value.z = built ? leaguePower(f0, POWER.on, POWER.calm) : 0; LU.power.value.w = built ? 1 : 0; }
  // NO REFUNDS (js/norefunds.js; view3d/norefundsbody.js): the light and the screen on his machine, only while he is lit
  function noRefunds(V) { if (!V || V.lit <= 0.02 || bad.has('norefunds') || !onWorld(V.x, V.y)) return;
    try { const b = bodyFor(V, 'norefunds', () => { const q = GM.noRefundsBits(), C = view3dNoRefunds(T, q.src, q.moods, q.ticker, q.flavours); C.holder.visible = false; scene.add(C.holder); return { key: 'norefunds', holder: C.holder, C, ang: 0 }; }); if (!b) return; b.ang = 0; stand(b, V.x, V.y, 0, 1); b.C.tick(V, GM.frame); }
    catch (e) { bad.add('norefunds'); const b = live.get(V); if (b) { b.holder.visible = false; live.delete(V); } if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no light on NO REFUNDS: ' + ((e && e.message) || e)); } }
  // THE BOARD (js/flipboard.js; view3d/flipboard.js): the Circuit's flip board on the Main Hallway's wall; not while the camera looks at that wall from behind
  function flipBoard(V) { if (!V || bad.has('flipBoard') || STAGE.sunk || !onWorld(V.x, V.y + 0.6)) return; const P = GM.player; if (Math.abs(P.visualX - V.x) > 26 || Math.abs(P.visualY - V.y) > 26) return;
    try { const b = bodyFor(V, 'flipBoard', () => { const C = view3dFlipboard(T, GM.boardBits(), { toon: g => toonify(g, look.grad, { sat: 1.0 }) }); CORE.mergeStill(C.holder); tagInk(C.holder); C.holder.visible = false; scene.add(C.holder); return { key: 'flipBoard', holder: C.holder, C, ang: 0 }; }); if (!b) return; b.ang = 0; stand(b, V.x, V.y, 0, 1); b.C.tick(V, GM.frame, Math.sin(Math.PI / 4 - yaw) < 0.05); }
    catch (e) { bad.add('flipBoard'); const b = live.get(V); if (b) { b.holder.visible = false; live.delete(V); } if (typeof console !== 'undefined' && console.warn) console.warn('the 3D view draws no board: ' + ((e && e.stack) || e)); } }
  // where a unit stands on the world this view has built (a room's floor, a way out's dark apron, a door's tunnel): elsewhere it is the game's own drawing
  const onWorld = (x, y) => { if (PLACE.out && Math.hypot(x - PLACE.at[0], y - PLACE.at[1]) > PLACE.out) return false; const k = K(Math.round(x), Math.round(y)), b = world.band.get(k); return !!world.roomAt(x, y) || world.aprons.has(k) || !!(b && b.header); };
  // made now, behind the start screen: the cube, the squad as it is
  function warm() { stamp++; const f0 = GM.frame; cube(f0, 0); for (const a of GM.actors || []) if (!GM.dummy(a)) follower(a, f0, 0);
    for (const [u, b] of live) { give(b); live.delete(u); } shown.clear(); if (LOW) LOW.wrap(scene); }

  // ── THE FLOOR'S MARKS: the game draws them into a canvas of their own (js/view3d.js), laid on the floor where it shows ──
  const fxCv = document.createElement('canvas'), fxG = fxCv.getContext('2d'), fxTex = new T.CanvasTexture(fxCv); let fxDrew = false;
  fxTex.generateMipmaps = false; fxTex.minFilter = fxTex.magFilter = T.LinearFilter; fxTex.wrapS = fxTex.wrapT = T.ClampToEdgeWrapping;
  for (const k of ['fill', 'stroke', 'fillRect', 'strokeRect', 'drawImage', 'fillText', 'strokeText', 'putImageData']) { const f = fxG[k]; if (typeof f === 'function') fxG[k] = function () { fxDrew = true; return f.apply(this, arguments); }; }   // (whether anything was drawn: the layer is sent to the graphics card only then)
  // (bat: A CARD BATTLE's marks, the hexes it lights, drawn where the battle's camera has them on the screen, so laid as the screen is; the owner, 2026-12-19: "the tile highlight is going above
  // the creature drawings [...] Fix it": in the layer they lie on the floor under the bodies, where they were drawn over everything)
  function marks(floorMarks, bat) { const W = game.width, H = game.height; if (fxCv.width !== W || fxCv.height !== H) { fxCv.width = W; fxCv.height = H; } else { fxG.setTransform(1, 0, 0, 1, 0, 0); fxG.clearRect(0, 0, W, H); }
    fxDrew = false; if (floorMarks) { fxG.save(); try { floorMarks(fxG, !!bat); } finally { fxG.restore(); } } if (fxDrew) fxTex.needsUpdate = true; return fxDrew ? fxTex : null; }

  const OWN = new Set(['wall', 'door', 'prop', 'fixture', 'wdecor', 'fill', 'pillar', 'rigpad', 'tank', 'stair', 'rockbend']);   // (the facility's items this view builds: js/facilityplay.js _fp.items)
  const WDECOR = BUILT_WALL_DECOR;   // (the wall's things it builds, round2/chamber.js and live/floor.js; any other, a shelf, a clock, a sign, is not drawn while the view shows: keeps, below)

  // ── everything made: the still and the moving given their colours for the ink line; the bodies first seen made now ──
  // ── OUT OF SIGHT, NOT WALKED (the owner, 2026-12-13: "Yes, do it next"; docs/VIEW-3D.md §9.8). three walks the whole world every frame: once to bring its matrices up to date and once a
  // pass to cull it, 62 rooms and every floor, though only the rooms round the camera can be seen. So the world is cut into pieces (each room, each set of walls that sink together, the pieces
  // that belong to no room; a piece bigger than the screen, the hexagon floor's one big room, into its own parts), each with its box in the world, found once; every drawn frame a piece whose box,
  // grown by CULL.margin tiles all round and stretched the way its shadow falls, is out of the camera's sight is neither drawn nor walked (its own `visible` is kept as it was set: a piece
  // is drawn only when both say so). Not with the low camera (?cam=low: its world bends, and it already leaves far rooms out). ?cull=0 turns it off, for comparing. First, the empty groups
  // merging left behind (2,341: a thing's holder whose meshes went into its room's) are taken out, unless the world's records name them.
  const CULL = { on: !LOW && arg('cull', 1) !== 0, margin: 2.5, units: [], out: 0, fr: new T.Frustum(), pm: new T.Matrix4(), dropped: 0, keys: {} };   // (keys: how many of those taken out stood for each kind of solid, inkKey: the tests count the stairs by them)
  (function cullPrep() {
    const named = new Set(), seen = new Set(), look = (v, d) => { if (!v || typeof v !== 'object' || seen.has(v) || d > 5) return; seen.add(v); if (v.isObject3D) { named.add(v); return; }
      if (v instanceof Map) { for (const x of v.values()) look(x, d + 1); return; } if (Array.isArray(v)) { for (const x of v) look(x, d + 1); return; } if (Object.getPrototypeOf(v) === Object.prototype) for (const k of Object.keys(v)) look(v[k], d + 1); };
    for (const k of Object.keys(world)) if (k !== 'g') look(world[k], 0);
    const drop = o => { for (const c of o.children.slice()) drop(c); if (o !== world.g && !o.children.length && (o.type === 'Group' || o.type === 'Object3D') && !named.has(o) && o.parent) { o.parent.remove(o); CULL.dropped++; const k = o.userData.inkKey; if (k) CULL.keys[k] = (CULL.keys[k] || 0) + 1; } };
    drop(world.g);
    if (!CULL.on) return;
    // a piece's box in the world (an instanced set's every tile), then grown: the margin all round, its shadow's reach (the key light, view3d/core.js aimLight, comes from (8, 14, 3): a thing's
    // shadow falls toward -x and -z, 8/14 and 3/14 of its height), and down as far as a wall sinks
    const bx = new T.Box3(), tb = new T.Box3(), im = new T.Matrix4(), M = CULL.margin;
    const boxOf = root => { bx.makeEmpty(); root.updateMatrixWorld(true); let light = false; root.traverse(o => { if (o.isLight) light = true; const g = o.geometry; if (!g || !g.attributes || !g.attributes.position) return;
        if (!g.boundingBox) { if (!g.attributes.position.array) return; g.computeBoundingBox(); }
        if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); im.premultiply(o.matrixWorld); tb.copy(g.boundingBox).applyMatrix4(im); bx.union(tb); } }
        else { tb.copy(g.boundingBox).applyMatrix4(o.matrixWorld); bx.union(tb); } });
      return light ? null : bx.isEmpty() ? false : bx.clone(); };
    const grow = b => { const h = Math.max(0, b.max.y - b.min.y) + 1; b.min.x -= M + h * 8 / 14; b.min.z -= M + h * 3 / 14; b.max.x += M; b.max.z += M; b.min.y -= 5; b.max.y += M; return b; };
    const add = (o, depth) => { const b = boxOf(o); if (b === null) return;   // (a light inside: never left out, its going would change every material)
      if (b === false) return;   // (nothing to draw)
      const big = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) > 24; if (big && depth < 3 && o.children.length > 1 && !o.isMesh) { for (const c of o.children) add(c, depth + 1); return; }
      const u = { o, box: grow(b), own: o.visible, out: false };
      Object.defineProperty(o, 'visible', { configurable: true, enumerable: true, get() { return u.own && !u.out; }, set(v) { u.own = v; } });
      const umw = o.updateMatrixWorld; o.updateMatrixWorld = function (force) { if (!u.out) umw.call(this, force); };   // (left out: not walked either; back in sight, the world's own update brings it up to date that frame)
      o.userData.cull = u; CULL.units.push(u); };
    for (const c of world.g.children.slice()) add(c, 0);
  })();
  // a thing's visibility as the game set it, whatever the sight (the battle's see-through and the tests ask this)
  const ownShown = o => { const u = o.userData && o.userData.cull; return u ? u.own : o.visible; };
  // every drawn frame, with the camera placed: each piece in or out of its sight
  function cullStep() { if (!CULL.on) { if (CULL.out) { for (const u of CULL.units) u.out = false; CULL.out = 0; } return; } cam.updateMatrixWorld(); CULL.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); if (STAGE.sunk) CULL.pm.multiply(world.g.matrixWorld);   /* (the world moved under the battle: its boxes are its own) */ CULL.fr.setFromProjectionMatrix(CULL.pm); let n = 0;
    for (const u of CULL.units) { u.out = !CULL.fr.intersectsBox(u.box); if (u.out) n++; } CULL.out = n; }
  tagInk(scene); warm();
  let lastF = null, snap = true, roomWas = null;
  // A FRAME WITH NO PICTURE (for the tests: tests/view3d.js steps through an attack's frames and looks at few of them; tests/view3ddry.js holds this to a drawn frame): with noPic on, a frame
  // does everything a frame does (the camera, the walls, the bodies, the attacks' effects, the fields: all of the view's own state moves on) but the drawing itself, which in a browser with no
  // graphics card is nearly all of a frame's cost. The next frame that is drawn brings the shadows up to date whatever their turn (stale), so its picture is the one it would have been.
  let noPic = false, stale = false;
  function dryParts() { const o = stats.t || (stats.t = {}); o.prep = stats.ms; o.shadow = o.scene = o.ink = o.comp = 0; stats.edge = false; }   // (the readout's 3D parts of a frame with no picture: all of it prep, js/view3d.js view3dDraw)
  const stats = { frames: 0, draws: 0, tris: 0, bodies: 0, ms: 0, fx: false, built: CORE.built(), webgl: CORE.gl2 ? 2 : 1 };   // (fx: this frame's floor marks were laid on)
  const SEWER_GM = { col: h => GM.sewerCol(h), tone: (a, b) => GM.sewerTone(a, b), nest: f => GM.nestTone(f), culvert: id => GM.culvertShut(id), waterLow: id => GM.waterLow(id) };   // (the sewers' colours as the 2D has them, as the purification runs, and the Nest's state: js/facilitysewers.js)
  // THE MOVE PREVIEW'S RIBBON + GHOST (the owner, 2026-12-23: first "a dotted lined silhouette of the creature 3D of course in the area where the creature will be at", then "I'm really not a fan of the dotted lines. I'd rather like a 3D sort of like big style square type of bond [band]", "holographic or translucent", of that band "Looks backwards", and of its successor "the arrows look too blocky now... just plopped in... I just want it to look clean... things are overlapping and I don't like things that are overlapping like that"): while planning, each declared MOVE lays ONE continuous tapered ribbon of translucent hologram glass along the exact hex path it will walk — a single extruded strip with mitered joins, no segment boxes, joints, spine or chevron blocks stacked on it. Direction lives in the ribbon's own surface: a soft chevron light-streak texture inlaid in the glass, flowing origin -> destination, and the ribbon itself flares and tapers to its arrow tip on the destination hex. One clean hex outline marks the destination, a fainter one the hex it leaves. A solid translucent glass copy of the creature's own 3D body stands on the destination, turned to face along its final step, subtle back-face rim. No dotted lines, no wireframe. Everything see-through (depthWrite off, depthTest on so units occlude it cleanly, low opacity) and the pulse restrained. Made once per (creature, path); taken away when the order goes or the play-out begins (cardBattleMovePreviews is planning-only). A creature with no body here still gets its ribbon; the game draws a clean translucent silhouette instead of the ghost (js/cardbattle.js _cbMoveGhostFallbackDraw).
  const ghosts = new Map();
  const RIB = { half: 0.105, lift: 0.05, thick: 0.035 };   // the ribbon: slim and raised just off the floor, hologram glass, not a slab
  let ribTex = null;
  function ribbonTexture() {   // the inlaid light streak: one soft chevron per repeat, edges fading out across the ribbon's width, so direction is in the surface, never a mesh on top
    if (ribTex) return ribTex;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.22, 'rgba(255,255,255,0.3)'); g.addColorStop(0.5, 'rgba(255,255,255,0.4)'); g.addColorStop(0.78, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 64);
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 19; c.lineCap = 'round'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(255,255,255,0.9)'; c.shadowBlur = 12;
    for (const ox of [-256, 0, 256]) { c.beginPath(); c.moveTo(ox + 92, 7); c.lineTo(ox + 150, 32); c.lineTo(ox + 92, 57); c.stroke(); }   // the chevron point leads (+u, the travel direction), arms trail; drawn thrice so the repeat wraps clean
    ribTex = new T.CanvasTexture(cv); ribTex.wrapS = ribTex.wrapT = T.RepeatWrapping; ribTex.anisotropy = 4; return ribTex; }
  function ribbonGeometry(P) {   // ONE extruded strip along the path: mitered joins, tapered tail, flared arrow tip on the destination; top + side skirts in a single geometry, nothing overlapping
    const seg = [], cum = [0]; let total = 0;
    for (let i = 0; i + 1 < P.length; i++) { const dx = P[i + 1][0] - P[i][0], dz = P[i + 1][1] - P[i][1], L = Math.hypot(dx, dz) || 1e-4;
      seg.push({ dx: dx / L, dz: dz / L, L }); total += L; cum.push(total); }
    const at = s => { let k = 0; while (k < seg.length - 1 && s > cum[k + 1]) k++; const t = Math.min(1, Math.max(0, (s - cum[k]) / seg[k].L));
      return { p: [P[k][0] + (P[k + 1][0] - P[k][0]) * t, P[k][1] + (P[k + 1][1] - P[k][1]) * t, P[k][2] + (P[k + 1][2] - P[k][2]) * t], d: seg[k] }; };
    const arrow = Math.min(0.5, total * 0.42), tipS = total + 0.07;
    const st = [];   // stations along the ribbon: [distance, half-width]
    const halfAt = s => s < 0.34 ? 0.035 + (RIB.half - 0.035) * (s / 0.34) : RIB.half;   // a tapered tail where it leaves the creature
    for (let i = 0; i < P.length; i++) if (cum[i] < total - arrow) st.push([cum[i], halfAt(cum[i]), i]);
    st.push([Math.max(0, total - arrow), RIB.half]); st.push([total - arrow * 0.55, 0.19]); st.push([tipS, 0.004]);   // the integrated arrowhead: flare, then taper to the tip on the destination
    const pos = [], uv = [], col = [], idx = [];
    st.forEach(([s, half, pi], i) => { const { p, d } = at(Math.min(s, total));
      let nx = -d.dz, nz = d.dx;   // at a bend, the miter normal: the two segments' normals averaged, lengthened to keep the edges meeting, clamped so a sharp turn never spikes
      if (pi > 0 && pi < seg.length) { const q = seg[pi - 1], r = seg[pi];
        let mx = -q.dz - r.dz, mz = q.dx + r.dx; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
        const grow = Math.min(1.35, 1 / Math.max(0.55, mx * nx + mz * nz)); nx = mx * grow; nz = mz * grow; }
      const y = p[2] + RIB.lift, ext = s > total ? s - total : 0, cx = p[0] + d.dx * ext, cz = p[1] + d.dz * ext;
      const L = [cx + nx * half, cz + nz * half], R = [cx - nx * half, cz - nz * half];
      pos.push(L[0], y, L[1], R[0], y, R[1], L[0], y - RIB.thick, L[1], R[0], y - RIB.thick, R[1]);   // top-left, top-right, skirt-left, skirt-right
      uv.push(s / 0.62, 0, s / 0.62, 1, s / 0.62, 0.16, s / 0.62, 0.84);
      col.push(1, 1, 1, 1, 1, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5);   // the skirts shaded down: one glass strip with a side, not stacked pieces
      if (i) { const a = (i - 1) * 4, b = i * 4;
        idx.push(a, b, a + 1, b, b + 1, a + 1,          // top
                 a + 2, a, b + 2, b + 2, a, b,          // left skirt
                 a + 1, a + 3, b + 1, b + 1, a + 3, b + 3); } });   // right skirt
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    geo.setIndex(idx); return { geo, total }; }
  function hexRingGeometry(q, w) {   // one clean flat hex outline (a single annulus strip, no six overlapping segments)
    const R = 0.92 / Math.sqrt(3), pos = [], idx = [];
    for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3, ca = Math.cos(a), sa = Math.sin(a);
      pos.push(q[0] + ca * (R + w / 2), q[2] + RIB.lift - 0.012, q[1] + sa * (R + w / 2), q[0] + ca * (R - w / 2), q[2] + RIB.lift - 0.012, q[1] + sa * (R - w / 2));
      const b = i * 2, n = ((i + 1) % 6) * 2; idx.push(b, n, b + 1, n, n + 1, b + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); return geo; }
  function ribbonBuild(m, col) {   // the whole preview path: one ribbon, two hex outlines — three meshes, nothing plopped on anything
    const group = new T.Group(); group.userData.noInk = true;
    const tex = ribbonTexture().clone(); tex.needsUpdate = true;   // its own offset, so each ribbon's streaks flow on their own clock
    const glass = new T.MeshBasicMaterial({ color: col, map: tex, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide }); glass.userData.noInk = true;
    const ring = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.65, depthWrite: false, side: T.DoubleSide }); ring.userData.noInk = true;
    const faint = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }); faint.userData.noInk = true;
    const P = [m.from].concat(m.path).map(q => [q[0], q[1], GM.liftPx(q[0], q[1]) / UPX]);
    const { geo, total } = ribbonGeometry(P);
    const to = [m.to[0], m.to[1], GM.liftPx(m.to[0], m.to[1]) / UPX], from = [m.from[0], m.from[1], GM.liftPx(m.from[0], m.from[1]) / UPX];
    const geos = [geo, hexRingGeometry(to, 0.055), hexRingGeometry(from, 0.035)];
    geos.forEach((g, i) => { const mesh = new T.Mesh(g, i === 0 ? glass : i === 1 ? ring : faint);
      mesh.castShadow = false; mesh.receiveShadow = false; mesh.frustumCulled = false; mesh.userData.noInk = true; mesh.layers.set(2); mesh.renderOrder = 6 - i; group.add(mesh); });
    scene.add(group);
    return { group, mats: [glass, ring, faint], glass, tex, geos, total }; }
  function ribbonDrop(B) { if (!B) return; scene.remove(B.group); for (const mt of B.mats) mt.dispose(); for (const g of B.geos) g.dispose(); B.tex.dispose(); }
  function ribbonFlow(B, f0) {   // the inlaid streaks drift origin -> destination inside the surface (offset falling moves the pattern along +u, the travel direction)
    if (B) B.tex.offset.x = -((f0 * 0.0055) % 1); }
  function ghostBuild(b, col) {   // the solid translucent glass copy of the creature's body, plus its soft glow rim
    const holder = b.holder.clone(true), rim = b.holder.clone(true);
    const glass = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, roughness: 0.15, metalness: 0, flatShading: true, transparent: true, opacity: 0.34, depthWrite: false }); glass.userData.noInk = true;
    const glow = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.08, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending }); glow.userData.noInk = true;
    for (const [h, mat] of [[holder, glass], [rim, glow]]) h.traverse(o => { o.userData.noInk = true; o.castShadow = false; o.receiveShadow = false; if (o.isMesh) { o.material = mat; o.layers.set(2); } });
    holder.visible = true; rim.visible = true; scene.add(holder); scene.add(rim);
    return { holder, rim, glass, glow }; }
  function moveGhosts(list, f0) {
    const seen = new Set();
    if (list) for (const m of list) { const u = m.u; if (!u || !m.to || !m.path || !m.path.length) continue;
      const b = live.get(u), hasBody = !!(b && b.holder && shown.has(u)) && !(m.drag && inHand.has(u)); seen.add(u);   // (the creature itself in hand: no glass copy under it)
     
      const col = new T.Color(m.col || "#19e6c1"); col.offsetHSL(0, 0.3, -0.16);   // deepened: element colours are pale, and a hologram at low opacity must still read as its element
      const bandKey = m.from.map(v => v.toFixed(2)).join(",") + ">" + m.path.map(q => q.map(v => v.toFixed(2)).join(",")).join(";") + "|" + (m.col || "");
      const ghostKey = hasBody ? b.key + "@" + m.to[0].toFixed(2) + "," + m.to[1].toFixed(2) : "";
      let G = ghosts.get(u); if (!G) { G = { bandKey: "", ghostKey: null, band: null, ghost: null }; ghosts.set(u, G); }
      if (G.bandKey !== bandKey) { ribbonDrop(G.band); G.band = ribbonBuild(m, col); G.bandKey = bandKey; }
      if (G.ghostKey !== ghostKey) { if (G.ghost) { scene.remove(G.ghost.holder); scene.remove(G.ghost.rim); G.ghost.glass.dispose(); G.ghost.glow.dispose(); G.ghost = null; }
        if (hasBody) G.ghost = ghostBuild(b, col); G.ghostKey = ghostKey; }
      const pulse = 0.92 + 0.08 * Math.sin(f0 * 0.1);   // restrained: the hologram breathes, it does not flash
      if (G.band) { G.band.glass.opacity = 0.85 * pulse; ribbonFlow(G.band, f0); }
      if (G.ghost && hasBody) { const bh = b.holder, y = GM.liftPx(m.to[0], m.to[1]) / UPX + (bh.position.y - GM.liftPx(u.x, u.y) / UPX);
        const pa = m.path.length > 1 ? m.path[m.path.length - 2] : m.from, face = Math.PI / 2 - Math.atan2(m.to[1] - pa[1], m.to[0] - pa[0]);   // faceOf's angle for the final step's direction: the ghost lands facing the way it travelled, not back at its origin
        for (const [h, k] of [[G.ghost.holder, 1], [G.ghost.rim, 1.035]]) { h.position.set(m.to[0], y, m.to[1]); h.rotation.copy(bh.rotation); h.rotation.y = face;
          h.scale.set(bh.scale.x * k, bh.scale.y * k, bh.scale.z * k); h.visible = true; }
        G.ghost.glass.opacity = 0.34 * pulse; G.ghost.glow.opacity = 0.1 * pulse; } }
    for (const [u, G] of ghosts) if (!seen.has(u)) { ribbonDrop(G.band);
      if (G.ghost) { scene.remove(G.ghost.holder); scene.remove(G.ghost.rim); G.ghost.glass.dispose(); G.ghost.glow.dispose(); } ghosts.delete(u); }
    return ghosts.size;
  }
  // ONE FRAME: the world and everyone where the game's step left them, drawn. floorMarks(g): the game's own marks on the floor, drawn into g
  function draw(floorMarks) { const t0 = performance.now(), f0 = GM.frame, dt = snap || lastF === null ? 0 : Math.min(0.1, Math.max(0, (f0 - lastF) / 60)); lastF = f0; stamp++; rubbleTick();   // (dt: of the game's own clock, its steps of a sixtieth, as its animations go)
    try { fluxSync(); } catch (e) {} try { hazardSync(); } catch (e) {} stageTick(); stageUnderTick(f0); stageBeachTick(f0); arenaPlace(f0); stagePlaceTick(f0); fit(f0); place(dt); holdemTick(f0); seeThrough(f0); lights(); doors(); crystal(f0); if (world.sewer && world.sewer.tick) world.sewer.tick(f0, SEWER_GM);   // (the sewers' water and falls: their colours and their current)
    const pr = GM.roomAt(GM.player.visualX, GM.player.visualY, GM.fp.F), room = pr && world.rooms[pr.id] ? pr.id : roomWas; if (LOW) LOW.room(room); if (STAGE.sunk) CORE.openRoom(world, STAGE.openAs, 0, stageUnderTurn()); else if (room) { CORE.openRoom(world, room, dt, (((GM.viewTurn || 0) + Math.round(twist() / (Math.PI / 2))) % 4 + 4) % 4, LOW ? lowSinks(f0, room) : undefined); roomWas = room; }   // (twisted: the walls in front from the quarter turn it is nearest)
    heldNow = battling() ? GM.heldMove : null; if (inHand.size && !battling()) for (const u of [...inHand.keys()]) heldDrop(u, live.get(u)); ATT.begin(f0); shown.clear(); if (!GM.hidePlayer) cube(f0, dt);   // (the catalog's stage hides the cube: js/showcase.js)
    for (const a of GM.actors) { if (a._swallowedBy) { const hp = ATT.held(a); if (hp) { if (GM.dummy(a)) dummy(a, f0, hp); else follower(a, f0, dt, hp); } continue; }   // (swallowed: drawn only while it is pulled in, a robot's form too, since 2026-12-11)
      if (!GM.visible(a.x, a.y) || !onWorld(a.x, a.y) || !GM.shows(a)) continue; if (GM.dummy(a)) dummy(a, f0); else if (a.mudpup && bigPup(a, f0)) continue; else follower(a, f0, dt); }
    { const RB = GM.robots; if (RB) for (const r of RB) if (!r.in && (r.pass || onWorld(r.x, r.y))) robot(r); carrierDoor(GM.carrierDoor); const CB = GM.clinic; if (CB) for (const r of CB) if (onWorld(r.x, r.y)) clinicBot(r); graftDraw(GM.graft, f0); blazeDraw(GM.blaze); blazePoster(GM.blazePoster); heSitters(f0); noRefunds(GM.noRefunds); flipBoard(GM.board); leagueRing(GM.league, f0); lairTick(GM.league); leaguePowerTick(GM.league, f0); mudPups(f0); if (world.bodega) bodegaTick(world.bodega, f0, roomWas); const BP = GM.mudpup; if (BP && BP.st !== 'down' && !battling() && onWorld(BP.x, BP.y)) bigPup(BP, f0); }   // THE CIRCUIT's robots (js/circuit.js); HIT and STAND (js/clinic.js)
    ATT.draw(f0, shown);   // (the attacks' effects of the forms drawn here: before the bodies not used this frame are put away, so their places are still known)
    for (const [u, b] of live) if (b.used !== stamp) { if (!faintStart(u, b, f0)) give(b); live.delete(u); }
    faintStep(f0);
    stats.fields = FIELDS.step(battling() ? GM.battleFields : null, f0, GM.meteor);   // (the Ultimates' fields in a battle, in 3D: view3d/fields.js; after ATT.draw, so a field the registry drew this frame is left to it)
    stats.marks = MARKS.step(battling() ? GM.battleMarks : null, f0, u => { const b = live.get(u); return ((b && b.top) || 22) / UPX; }, cam);   // (who blocks, who charges, on their bodies: a hologram shield, an aura; view3d/fields.js battleMarksMake)
    stats.hits = HITS.step(battling() ? GM.battleImpacts : null, f0, cam); spotStep();
    stats.ghosts = moveGhosts(battling() ? GM.movePreviews : null, f0);   // THE MOVE PREVIEW's hologram ribbon + glass ghost on their destination hexes (above)
    stats.pins = PINS.step(battling() ? GM.battlePins : null, pinShown);   // (each enemy's pin, from behind it up to its name and health: view3d/fields.js battlePinsMake; js/cardbattle.js cardBattlePins)
    stats.statuses = LOOKS.step(shown, looksMask, looksBody, f0, cam, GM.comboFlashes);   // (the statuses on their bodies: view3d/statuses.js; after the faints, so a body put away this frame is its own colour again)
    stats.elements = ELM.step(battling() ? GM.elementMarks : null, f0, looksBody, cam);   // (view3d/elementmarks.js)
    if (noPic) { cullStep(); stale = true; snap = false; stats.frames++; stats.dry = (stats.dry || 0) + 1; stats.bodies = shown.size; stats.fx3d = ATT.stats; stats.ms = performance.now() - t0; dryParts(); return; }   // (a frame with no picture: above)
    if (LOW && stats.frames % 30 === 0) LOW.wrap(scene);   // (THE LOW CAMERA: whatever was made since, an attack's effect, bent too)
    const bat = battling() || holding(), fx = bat ? (CORE.floorOK() ? marks(floorMarks, true) : null) : turning() || (LOW && !CORE.depthOK) ? null : marks(floorMarks, false); stats.bfloor = bat && CORE.floorOK();   // (a battle's: laid as the screen is, the camera turning or not; THE LOW CAMERA too, its picture where screenNow has it)
    if (LOW) { lowLight(); if (fx) { if (bat) CORE.inkU.fxWorld.value = 0; else lowMarks(); } } else CORE.aimLight(at.x, at.z, Math.max(game.width, game.height) / UNIT / (GM.viewZoom || 1)); cullStep(); const tPre = performance.now(); CORE.draw(cam, null, { fx, fresh: stale }); stale = false; stats.edge = CORE.times.edge;   // (the floor's marks are laid out for a quarter turn: none while it swings)
    { const T = CORE.times, o = stats.t || (stats.t = {}); o.prep = tPre - t0; o.shadow = T.shadow; o.scene = T.scene; o.ink = T.ink; o.comp = T.comp; }   // (the readout's 3D parts: js/view3d.js view3dDraw)
    snap = false; stats.frames++; stats.bodies = shown.size; stats.fx3d = ATT.stats; stats.fx = !!fx; stats.draws = CORE.renderer.info.render.calls; stats.tris = CORE.renderer.info.render.triangles; stats.ms = performance.now() - t0; }
  // THE LOW CAMERA's walls that sink (stage 3): besides the walls in front of the room you are in (the game's camera's rule, by its quarter turn, as ever), any wall that covers a body there
  // from where this camera is: a line from the body (its feet and its middle: 0.15 and 0.6 of a tile up) to the camera, bent as the picture is, that passes through one of the wall's faces or tops.
  // The bodies: you and the squad in your room. Judged every LOW_SINK_EVERY frames (and on a new room); each group's faces kept once, by a grid of their boxes
  const LOW_SINK_EVERY = 4, SINK_UP = [0.15, 0.6], sinkSet = new Set(); let sinkAt = -1e9, sinkRoom = null, sinkGrid = null;
  function sinkPrep() { sinkGrid = new Map(); for (const G of world.groups) { const tri = []; for (const q of [G.face, G.cap, G.rface, G.rcap]) if (q && q.pos) for (let i = 0; i + 8 < q.pos.length; i += 9) tri.push(q.pos.slice(i, i + 9));
      if (!tri.length) continue; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const t of tri) for (let j = 0; j < 9; j += 3) { x0 = Math.min(x0, t[j]); x1 = Math.max(x1, t[j]); z0 = Math.min(z0, t[j + 2]); z1 = Math.max(z1, t[j + 2]); }
      const E = { G, tri }; for (let gx = Math.floor(x0 / 4); gx <= Math.floor(x1 / 4); gx++) for (let gz = Math.floor(z0 / 4); gz <= Math.floor(z1 / 4); gz++) { const k = gx + ',' + gz; let L = sinkGrid.get(k); if (!L) sinkGrid.set(k, L = []); L.push(E); } } }
  // the groups that cover any of the points (each [x, y, z] of the world, unbent) from a camera at C, the bend's pivot P ([x, z]), forward Fw ([x, z]) and k; into out (a Set)
  function coverGroups(pts, C, P, Fw, k, out) { if (!sinkGrid) sinkPrep(); const bend = (x, y, z) => { const d = (x - P[0]) * Fw[0] + (z - P[1]) * Fw[1]; return y - k * d * d; };
    for (const p of pts) { const ox = p[0], oy = bend(p[0], p[1], p[2]), oz = p[2], dx = C[0] - ox, dy = C[1] - oy, dz = C[2] - oz, seen = new Set();
      const n = Math.ceil(Math.hypot(dx, dz) / 2) + 1; for (let s = 0; s <= n; s++) { const gx = Math.floor((ox + dx * s / n) / 4), gz = Math.floor((oz + dz * s / n) / 4);
        for (let ix = gx - 1; ix <= gx + 1; ix++) for (let iz = gz - 1; iz <= gz + 1; iz++) { const L = sinkGrid.get(ix + ',' + iz); if (L) for (const E of L) seen.add(E); } }
      for (const E of seen) { if (out.has(E.G)) continue; for (const t of E.tri) { if (segTri(ox, oy, oz, dx, dy, dz, t, bend)) { out.add(E.G); break; } } } }
    return out; }
  // does the segment o + s d (0 < s < 1) pass through the triangle t (bent)? (Moller-Trumbore)
  function segTri(ox, oy, oz, dx, dy, dz, t, bend) { const ax = t[0], ay = bend(t[0], t[1], t[2]), az = t[2], e1x = t[3] - ax, e1y = bend(t[3], t[4], t[5]) - ay, e1z = t[5] - az, e2x = t[6] - ax, e2y = bend(t[6], t[7], t[8]) - ay, e2z = t[8] - az;
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) return false; const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az;
    const u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) return false; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) return false;
    const s = (e2x * qx + e2y * qy + e2z * qz) * inv; return s > 1e-4 && s < 1 - 1e-4; }
  function lowBodies(room) { const pts = [], add = (x, y) => { const h = GM.liftPx(x, y) / UPX; for (const up of SINK_UP) pts.push([x, h + up, y]); }; add(GM.player.visualX, GM.player.visualY);
    for (const a of GM.actors || []) if (a && !a.dead && a.isFollower && Number.isFinite(a.x)) { const r = GM.roomAt(a.x, a.y, GM.fp.F); if (r && r.id === room && !(r.raw && r.raw.hex_floor && Math.hypot(a.x - GM.player.visualX, a.y - GM.player.visualY) > 9)) add(a.x, a.y); } return pts; }   // (THE HEXAGON GROUND FLOOR is one room: only the followers within 9 tiles of you count, or a wall goes down for one across the floor. Provisional)
  function lowSinks(f0, room) { if (room === sinkRoom && f0 - sinkAt < LOW_SINK_EVERY && f0 >= sinkAt) return sinkSet; sinkAt = f0; sinkRoom = room; sinkSet.clear();
    if ((battling() && GM.battleCam.k > 0.5) || (holding() && GM.holdemCam.k > 0.5)) return sinkSet;   // (today's battle camera, or the hold'em table's: today's rule)
    const P = LOW.pivot(), Fw = LOW.fwd(); return coverGroups(lowBodies(room), [cam.position.x, cam.position.y, cam.position.z], [P.x, P.z], [Fw.x, Fw.y], LOW.k(), sinkSet); }
  // THE LOW CAMERA's light: the shadows' square on the floor it sees, ahead of the player (a battle: on the battle, as ever); the ink line's depth counted from near the camera's aim (a long lens's)
  function lowLight() { const P = LOW.pivot(), Fw = LOW.fwd(), e = battling() ? Math.min(1, GM.battleCam.k) : holding() ? Math.min(1, GM.holdemCam.k) : 0, z = GM.viewZoom || 1;
    CORE.aimLight(P.x + Fw.x * 5 * (1 - e) + (at.x - P.x) * e, P.z + Fw.y * 5 * (1 - e) + (at.z - P.z) * e, e > 0.99 ? Math.max(game.width, game.height) / UNIT / z : 26 / Math.min(1, z));
    CORE.inkU.dOff.value = Math.max(0, (cam.userData.focusD || 0) - BACK); CORE.inkU.dK.value = LOWCAM.dK + (0.008 - LOWCAM.dK) * e; }
  // THE LOW CAMERA's floor marks: the game draws them flat, as at its own angle unturned and at MARKS_K of its scale about the screen's middle (js/view3d.js _view3dFloorMarks), a picture
  // of the floor; the ink line's pass finds each pixel's place on the floor from its depth (the bend moves nothing across the floor) and reads the marks there: a decal on the floor
  const MARKS_K = 0.5, PVm = new T.Matrix4(), LOW_TALL = 1.5;   // (LOW_TALL: tiles; a body and what the 2D draws over it)
  function lowMarks() { const u = CORE.inkU, W = game.width, H = game.height; u.fxWorld.value = 1; u.invPV.value.copy(PVm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).invert();
    u.fxP.value.set(GM.player.visualX, GM.player.visualY); u.fxS.value.set(TW * MARKS_K / W, TH * MARKS_K / H); u.fxC.value.set(0.5, 0.5 - TH * MARKS_K / H); }
  // THE LOW CAMERA's 2D, HIDDEN BEHIND A WALL (the owner, 2026-11-23: "you definitely have to remove the instances of all these highlighted tiles being visible through the walls"): the game draws
  // its 2D over the whole picture, so a station's diamond, a pad, a stairwell, a unit's bars in the room behind a wall showed through it. Before the 2D draws a thing (js/view3d.js view3dHides),
  // a line from its place (up tiles over its floor) to the camera, bent as the picture is, is walked across the floor a quarter tile at a time; where it crosses a wall's block (world.band, a door's
  // header aside) lower than that block's top as it stands now (sinking or sunk: lower), the thing is hidden. The tops: from the walls' own faces, once. No reading back from the graphics card
  // (a stall on an old iPad): a few dozen lookups a thing. Not tried: a prop, a door's leaf or a thin wall (glass between two rooms) in the way
  let occ = null; const OCC_STEP = 0.25, OCC_SKIP = 0.35;
  function occPrep() { occ = new Map(); for (const G of world.groups) for (const q of [G.face, G.cap, G.rface, G.rcap]) if (q && q.pos) for (let i = 0; i + 8 < q.pos.length; i += 9) { const P = q.pos;
      const x0 = Math.min(P[i], P[i + 3], P[i + 6]) + 0.01, x1 = Math.max(P[i], P[i + 3], P[i + 6]) - 0.01, z0 = Math.min(P[i + 2], P[i + 5], P[i + 8]) + 0.01, z1 = Math.max(P[i + 2], P[i + 5], P[i + 8]) - 0.01, top = Math.max(P[i + 1], P[i + 4], P[i + 7]);
      for (let cx = Math.round(x0); cx <= Math.round(x1); cx++) for (let cz = Math.round(z0); cz <= Math.round(z1); cz++) { const k = K(cx, cz), b = world.band.get(k); if (!b || b.header) continue;
        let L = occ.get(k); if (!L) occ.set(k, L = []); const e = L.find(e => e.G === G); if (e) e.top = Math.max(e.top, top); else L.push({ G, top }); } } }
  function lowOccluded(x, z, y) { if (!occ) occPrep(); const C = cam.position, yb = y - LOW.drop(x, z), dx = C.x - x, dz = C.z - z, len = Math.hypot(dx, dz); if (len < 1e-6) return false;
    for (let s = OCC_SKIP; s < len; s += OCC_STEP) { const t = s / len, X = x + dx * t, Z = z + dz * t, L = occ.get(K(Math.round(X), Math.round(Z))); if (!L) continue; const ry = yb + (C.y - yb) * t, dr = LOW.drop(X, Z);
      for (const e of L) { if (!e.G.g.visible) continue; if (ry < e.top + e.G.g.position.y - dr - 0.02) return true; } }
    return false; }
  return {
    stats, state, world, camera: cam, core: CORE, attacks: ATT, looks: LOOKS, elements: ELM, low: LOW, marksK: LOW ? MARKS_K : 1, lowCut: LOW_CUT,
    // THE LOW CAMERA: is a thing at (x, y) of the world, up tiles over its floor, of room rm (or null), not to be drawn in 2D? Under the horizon, past the visible distance (another room's sooner),
    // or behind a standing wall from the camera as the last frame placed it. False without the low camera or in a card battle (today's camera: the 2D as ever)
    hides(x, y, up, rm) { if (!LOW || !LOW.k()) return false; const h = GM.liftPx(x, y) / UPX; return LOW.below(x, h, y, up || 0) || LOW.far(x, y, rm) || lowOccluded(x, y, h + (up || 0)); },
    owns(o, k) { return ATT.owns(o, k); },   // (an effect of the game's this frame's picture draws in 3D: the game leaves out its 2D drawing of it, js/view3d.js view3dOwnsFx; k: a unit's own, by kind)
    covers(id) { return !!world.rooms[id]; }, get pups() { return PUPS; }, get league() { return RING; }, get power() { return LU.power.value.z; }, get lair() { return LAIR; }, darkAt, darkOf(u) { const b = live.get(u); return b && b.dark ? b.dark.value : null; },   // (the MUD PUPS, the league at Round Junction: for the tests)
    // THE EVOLVE ROOM (view3d/evolveroom.js; js/evolveroom.js): its 3D room, drawn by a core of its own on the canvas given; the game shuts it (close) when the room shuts
    evolveRoom(cv) { return view3dEvolveRoom({ canvas: cv, JOBS, sharp: state.sharp }); },
    // THE INDEX'S LIVING CREATURE (view3d/indexstage.js; js/unitinfo.js): its 3D stage, drawn by a core of its own on the canvas given; the game shuts it (close) when the pop-out shuts
    indexStage(cv) { return view3dIndexStage({ canvas: cv, JOBS, sharp: state.sharp }); },
    // THE TITLE SCREEN'S WORLD (view3d/titlestage.js; js/title.js): white tiles and the followers hanging about on them, drawn by a core of its own on the canvas given; the game shuts it (close) when play begins
    titleStage(cv) { return view3dTitleStage({ canvas: cv, JOBS, sharp: state.sharp }); },
    edge(k) { CORE.edge(k); },
    montage(u, o) { return montage(u, o); }, actor(u, o) { return actor(u, o); }, get hits() { return HITS; },   // (js/montage.js)
    // GRAPHICS: LOW (js/config.js gfxLow; the owner, 2026-12-13: "Shadows off"): no shadows drawn, the shadow map and the light's casting off (view3d/core.js draw), switched the frame it is chosen; HIGH as ever
    gfxLow(on) { on = !!on; if (on === lowWas) return; lowWas = on; state.shadows = SHADOWS && !on; },   // (only as it changes: a test's own state.shadows = false stands till then)   // (a card battle's edges on the graphics card at that strength, the next frame drawn (?edge=gl): view3d/core.js; stats.edge says the frame drawn had them)
    show(on) { canvas.style.display = on ? 'block' : 'none'; if (on) { snap = true; fitAt = -1e9; } },
    // THE GRAPHICS TAKEN AWAY (js/view3d.js _view3dLost): have they been? And this view let go, for the one built in its place: its rooms' shapes are not kept once they are on the graphics card (view3d/core.js dropArray), so it cannot be drawn again
    lost() { return CORE.renderer.getContext().isContextLost(); },
    dispose() { if (typeof window !== 'undefined') window.removeEventListener('resize', onResize); CORE.renderer.dispose(); if (canvas.parentNode) canvas.parentNode.removeChild(canvas); },
    fieldKinds: FIELDS.kinds,   // (the fields this view draws in a battle: js/cardults.js keeps the faint squares for the rest)
    swinging() { return turning() || battling() || holding() || (!LOW && !!GM.focusCam); },   // (THE FOLLOWER'S CLOSE-UP with the game's own camera too: the 2D is laid out round you, js/view3d.js)   // (swinging round to a quarter turn, or swiped off one: js/view3d.js view3dSwinging)
    // for tests (tests/view3d.js): a form or an egg built as a follower's body is, and put in every pose the game can ask of it (its sheet's idle, action and block columns), without
    // drawing: why it fails, or null
    checkBody(id) { let b = null; try { if (!JOBS[id]) return 'no model'; b = formBody(id); if (!b) return 'not built';
        const n = 16 + 8 * (b.job.blocks ? b.job.blocks.length : b.job.consume ? 1 : 0); for (let c = 0; c < n; c++) pose(b, c); return null; }
      catch (e) { return String((e && e.message) || e); } finally { if (b) scene.remove(b.holder); } },
    dry(on) { noPic = !!on; return noPic; },   // (for the tests: frames with no picture, above)
    bodyKey(a) { const b = live.get(a); return b ? b.key : null; }, bodyOf(a) { const b = live.get(a); return b ? b.holder : null; },   // (whose body a unit has, and the body: for the tests)
    draw, moveBand: true, has(a) { return shown.has(a); }, top(a) { const b = live.get(a); return (b && b.top) || 22; },
    // a body's real size, in tiles: { h: its height, r: its half breadth } (measured once, its legs and feelers left out: view3d/statuses.js sizeOf); null for one not drawn. (The battle's pinned labels, js/cardbattle.js)
    size(a) { const b = live.get(a); if (!b || !b.holder || !shown.has(a)) return null; try { const s = LOOKS.sizeOf(b), k = b.holder.scale.x || 1; return { h: s.h * k, r: Math.max(s.hl, s.hw) * k }; } catch (e) { return null; } },
    // a facility item the game still draws over the picture (js/facilityplay.js facilityDrawItems): one this view does not build (a pickup, a station's ring), in a room it has built
    lightAt(x, y) { return ldata[at4(Math.round(x), Math.round(y))] / 255; },
    lightFresh() { const was = ldata.slice(); lSnapLen = -1; lights(); let n = 0; for (let i = 0; i < was.length; i++) if (was[i] !== ldata[i]) n++; return n; },   // (for the tests: the light map worked out afresh now; how many texels that changed: none, if keeping it was right)   // (how dark the light map has a tile: for the tests)
    keeps(it) { if (OWN.has(it.fp) && !(it.fp === 'wdecor' && !WDECOR.has(it.kind))) return false;
      if ((it.fp === 'wdecor' && it.kind !== 'rubble') || it.fp === 'sewer') return false;
      if (it.fp === 'wdecor' && it.kind === 'rubble' && RUBBLE3D.has(it.id)) return false;   // (the Sewers' rubble: the view's own heaps, above)   // (the owner, 2026-11-16: the wall's things with no 3D model yet, a sign, a banner, a shelf, a ladder, and the arena's runoff grates, are not drawn in 3D: "remove those little bits of texture, and then we'll work on 3D versions after"; the rubble a fire technician drills stays, it is play; the sewers' own things, fp sewer, the view builds or does not draw yet: design/style-evolution/live/floor.js)
      if (it.fp === 'stairwell' && it.up) return false;   // (a flight of stairs up, the Cold Storage's to the Experiment Lab: the view builds it, design/style-evolution/live/floor.js; a stairwell down, a hole in the floor, is still the game's)
      return it.room ? !!world.rooms[it.room] : !!world.roomAt(it.x, it.y); },
    // where a point of the world is on the game's canvas (for the tests: the game's _fpP has it in the same place)
    // A PROP'S STATE (the sewer kit's: js/propsprites.js facilityPropStateSet): show that state's model, hide its others. False for a prop the view has not built, or one with no such state
    propState(id, st) { const p = world.props && world.props[id]; if (!p || !p.states || !p.states[st]) return false; for (const k of Object.keys(p.states)) p.states[k].visible = k === st; p.s.state = st; return true; },
    shown(id) { const p = world.props && world.props[id]; return p ? !!ownShown(p.g) : null; },   // (whether a prop is drawn: a flask gone off is not, hazardSync; for the tests)
    props(id) { const p = world.props && world.props[id]; if (!p || !p.states) return null; const o = {}; for (const k of Object.keys(p.states)) o[k] = p.states[k].visible; return o; },   // (which of a prop's states is shown: for the tests)
    seeingThrough() { return faded.size + cut.size; },
    cullSet(on) { CULL.on = !LOW && !!on && CULL.units.length > 0; return CULL.on; },   // (for the tests: the culling off and on, to compare the picture)
    cullInfo() { return { on: CULL.on, units: CULL.units.length, out: CULL.out, dropped: CULL.dropped, keys: CULL.keys, margin: CULL.margin }; },   // (OUT OF SIGHT: for the tests and the agent's measures)
    // for the tests: is any mesh of the world whose box the camera, as the last frame placed it, sees left out by the culling? (none may be)
    cullMissed() { const fr = new T.Frustum(), pm = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), b = new T.Box3(), im = new T.Matrix4(); fr.setFromProjectionMatrix(pm); let missed = 0, seen = 0;
      for (const u of CULL.units) { if (!u.out) continue; u.o.traverse(o => { const g = o.geometry; if (!o.isMesh || !g || !g.boundingBox) return; for (let q = o; q; q = q.parent) { if (q === u.o) break; if (!q.visible) return; } if (!u.own) return;
        if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); im.premultiply(o.matrixWorld); b.copy(g.boundingBox).applyMatrix4(im); if (fr.intersectsBox(b)) { missed++; break; } } } else { b.copy(g.boundingBox).applyMatrix4(o.matrixWorld); if (fr.intersectsBox(b)) missed++; } seen++; }); }
      return { missed, seen }; },
    // THE ARENA'S BOWL (for the tests: tests/battlestage.js): its stadium lamps and boulders as built (each one's bottom and top in world units, over the floor of its tile), the floor's look, its marks' height
    bowlInfo() { const rm = world.rooms.arena; if (!rm || !rm.rec.bowl) return null; const B = new T.Box3(), out = { masts: [], boulders: [], floorY: rm.rec.bowl.h / UPX, rimY: (rm.rec.base || 0) / UPX, marksY: null, round: rm.rec.bowl.r || 0, steps: rm.rec.bowl.steps || 0, centre: rm.rec.bowl.c, dirt: !!(rm.floor && [].concat(rm.floor.material).some(m => m && m.map && m.map.image && m.map.image.width === 384)) };
      if (rm.parts && rm.parts.marks) { rm.parts.marks.updateMatrixWorld(true); out.marksY = +rm.parts.marks.getWorldPosition(new T.Vector3()).y.toFixed(3); }
      const tall = {}; for (const [id, p] of Object.entries(rm.parts && rm.parts.props || {})) { if (!p || !p.s || p.s.fam !== 'arenakit') continue; p.g.updateMatrixWorld(true); const y = p.g.getWorldPosition(new T.Vector3()).y, ground = GM.liftPx(p.s.c[0], p.s.c[1]) / UPX;   // (the room's merge took its meshes: its own model built again for its size)
        if (tall[p.s.variant] === undefined) { B.setFromObject(PROPS.arenakit.build(p.s.variant).g); tall[p.s.variant] = [B.min.y, B.max.y]; } const e = [id, +(y + tall[p.s.variant][0] - ground).toFixed(3), +(y + tall[p.s.variant][1] - ground).toFixed(3), p.s.variant]; (p.s.variant === 'mast' ? out.masts : out.boulders).push(e); }
      // THE ROUND ARENA (2026-12-18): what was built, measured from the floor's own mesh: how far the court's floor reaches from the middle, each terrace's ring, the heights inside the lip, and whether
      // any whole tile's square was drawn there; and the curved wall: its rock pieces' feet against the wall's own lines
      if (out.round && rm.floor) { const P = rm.floor.geometry.attributes.position, C = rm.rec.bowl.c, lip = out.round + (out.steps - 1), by = new Map(); let square = 0;
        for (let i = 0; i < P.count; i += 3) { let ok3 = true, y = P.getY(i); const ds = []; for (let k = 0; k < 3; k++) { if (Math.abs(P.getY(i + k) - y) > 1e-4) ok3 = false; ds.push(Math.hypot(P.getX(i + k) - C[0], P.getZ(i + k) - C[1])); } if (!ok3) continue;
          if (Math.max(...ds) > lip + 0.3) continue; const key = y.toFixed(3); let e = by.get(key); if (!e) by.set(key, e = [Infinity, 0]); e[0] = Math.min(e[0], ...ds); e[1] = Math.max(e[1], ...ds);
          const xs = [0, 1, 2].map(k => P.getX(i + k)), zs = [0, 1, 2].map(k => P.getZ(i + k)); if (Math.max(...ds) < lip - 0.05 && xs.every(v => Math.abs(v * 2 - Math.round(v * 2)) < 1e-6 && Math.abs(v - Math.round(v)) > 0.4) && zs.every(v => Math.abs(v * 2 - Math.round(v * 2)) < 1e-6 && Math.abs(v - Math.round(v)) > 0.4)) square++; }
        const lv = [...by.entries()].map(([k, e]) => [+k, +e[0].toFixed(3), +e[1].toFixed(3)]).sort((p, q) => p[0] - q[0]), fl = lv.find(q => Math.abs(q[0] - out.floorY) < 0.005);
        out.built = { court: fl ? [fl[1], fl[2]] : [null, null], levels: lv.map(q => q[0]), rings: lv.filter(q => q !== fl && q[0] < out.rimY - 0.005), square, wall: { pieces: 0, rock: 0, off: 0 } };
        const lines = rm.rec.walls.filter(w => w.kind === 'rock' && Math.abs(w.a[0] - w.b[0]) > 1e-6 && Math.abs(w.a[1] - w.b[1]) > 1e-6); out.built.wall.pieces = lines.reduce((t, w) => t + Math.max(1, Math.round(Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]))), 0); out.built.wall.rock = (world.curved || []).length; out.built.wall.off = +(world.curved || []).reduce((m, q) => Math.max(m, q), 0).toFixed(4); }
      return out; },
    stageInfo() { stageTick(); const U = STAGE.under, on = !!(U && U.g.visible); let um = 0; if (on) U.g.traverseVisible(o => { if (o.isMesh) um++; }); const F = STAGE.floor, G = STAGE.set; return { look: STAGE.look, worldY: world.g.position.y, under: on ? { meshes: um, sideQuest: U.sq ? [U.sq.position.x, U.sq.position.z] : null, wide: (() => { let r = 0; const v = new T.Vector3(); if (U.sq) { U.sq.updateMatrixWorld(true); const c = new T.Vector3().setFromMatrixPosition(U.sq.matrixWorld); U.sq.traverse(m => { const P = m.isMesh && m.visible && m.geometry.attributes.position; if (P && P.array) for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); r = Math.max(r, Math.hypot(v.x - c.x, v.z - c.z)); } }); } return r * 2; })(), moved: STAGE.sunk, angle: STAGE.turnBy, at: world.g.position.toArray(), turn: stageUnderTurn() } : null, rim: !!(STAGE.rim && STAGE.rim.visible), rimTop: STAGE.rim ? STAGE_RIM.steps[STAGE_RIM.steps.length - 1][1] : 0, rings: STAGE.rim ? STAGE_RIM.steps.map(q => [q[0], q[1]]) : [], floorMap: F && F.field.material.map ? F.field.material.map.image && F.field.material.map.image.width : 0, floor: !!F, fieldHexes: F ? F.field.geometry.attributes.position.count / 18 : 0, floorMat: F ? F.field.material.uuid : null, floorColor: F ? F.field.material.color.getHexString() : null, apronColor: F ? F.apron.material.color.getHexString() : null, pieces: G ? G.children.filter(h => h.userData.stagePiece).length : 0, shown: G ? G.visible : false, sets: STAGE.sets.size, broke: STAGE.broke, at: G ? G.children.filter(h => h.userData.stagePiece).map(h => [h.userData.stagePiece, +h.position.x.toFixed(2), +h.position.z.toFixed(2), +h.position.y.toFixed(3)]) : [], centre: GM.stage ? GM.stage.centre : null, rimY: GM.stage && GM.stage.centre && STAGE.rim ? +(GM.liftPx(GM.stage.centre[0], GM.stage.centre[1]) / UPX + STAGE_RIM.steps[STAGE_RIM.steps.length - 1][1]).toFixed(3) : null }; },   // (THE BATTLE STAGE's look: for the tests)
    heldInfo(u) { const S = inHand.get(u), b = live.get(u); return b ? { held: !!S, x: b.holder.position.x, y: b.holder.position.y, z: b.holder.position.z, tilt: Math.abs(b.holder.rotation.x) + Math.abs(b.holder.rotation.z), shadows: (() => { let n = 0; b.holder.traverse(o => { if (o.castShadow) n++; }); return n; })() } : null; },   // (THE CREATURE PICKED UP: for the tests)
    fainting() { return faints.length; },   // (how many bodies are fainting now: for the tests)
    holdemInfo() { holdemTick(GM.frame); const S = GM.holdem; return { on: !!S, k: S ? +S.k.toFixed(3) : 0, broke: HE3.broke,
      robots: S ? S.seats.filter(q => { const b = q.body && live.get(q.body); return b && b.used === stamp; }).length : 0, cards: [...HE3.cards.values()].filter(e => e.m.visible).length,
      at: HE3.g ? [+HE3.g.position.x.toFixed(2), +HE3.g.position.z.toFixed(2)] : null, cam: [+cam.position.x.toFixed(2), +cam.position.y.toFixed(2), +cam.position.z.toFixed(2)] }; },   // (THE HOLD'EM TABLE in the world: for the tests)
    seeDebug() { return { same: seeSame, broke: seeBroke, faded: faded.size, cut: cut.size, list: seeList ? seeList.length : 0, boxes: seeBoxes ? seeBoxes.length : 0, sets: seeSets ? seeSets.map(S => S.boxes.length) : [] }; },   // (for the tests)
    holds(u) { const b = live.get(u); return !!(b && b.holder && b.holder.visible && shown.has(u)); },   // (THE CREATURE PICKED UP: whether its body is this view's to lift, js/cardbattle.js _cbHoldSet)
    screenOf(x, y, hPx) { place(); if (LOW) return LOW.toScreen(cam, x, (hPx || 0) / UPX, y, game.width, game.height).slice(0, 2); const v = new T.Vector3(x, (hPx || 0) / UPX, y).project(cam); return [(v.x + 1) / 2 * game.width, (1 - v.y) / 2 * game.height]; },
    // the same by the camera as the last frame drew it, not placed again (a card battle's reticles ask it every frame, js/cardbattle.js: placing it would cut a turn's swing short)
    screenNow(x, y, hPx) { const v = SCR.set(x, (hPx || 0) / UPX, y); if (LOW) return LOW.toScreen(cam, x, v.y, y, game.width, game.height).slice(0, 2); v.project(cam); return [(v.x + 1) / 2 * game.width, (1 - v.y) / 2 * game.height]; },
    screenLow(x, y, hPx, out) { if (!LOW) return null; const h = (hPx || 0) / UPX, o = LOW.toScreen(cam, x, h, y, game.width, game.height, out); if (LOW.below(x, h, y, LOW_TALL)) o[2] = 0; return o; },   // (THE LOW CAMERA's, with how far in front of the camera the point is, tiles, into out; 0: behind it, or under the horizon with all that stands LOW_TALL over it: js/view3d.js isoSX and isoSY through the camera)
    // THE LOW CAMERA (view3d/lowcam.js): the floor under a point of the game's canvas, by the camera as the last frame drew it ({ x, y } of the world, tiles; null: no floor there), and its state, for the tests
    floorAt(sx, sy) { if (!LOW) return null; const q = LOW.toFloor(cam, sx, sy, game.width, game.height, (x, z) => GM.liftPx(x, z) / UPX); return q ? { x: q.x, y: q.z } : null; },
    // THE LOW CAMERA's walls that sink, for the tests: with the player at (x, y) in the room, the camera's quarter turn t, settled: the camera, the bend, and the keys of the groups that sink
    lowSinks(x, y, t, room, more) { if (!LOW) return null; const Q = LOW.pose(x, y, GM.liftPx(x, y) / UPX, Math.PI / 4 - t * Math.PI / 2, 1), out = new Set(), pts = [];   // (more: other bodies there, each [x, y])
      for (const b of [[x, y]].concat(more || [])) { const h = GM.liftPx(b[0], b[1]) / UPX; for (const u of SINK_UP) pts.push([b[0], h + u, b[1]]); }
      coverGroups(pts, Q.pos, Q.pivot, Q.fwd, Q.k, out); const keys = []; for (const G of world.groups) if ((t && G.hides ? G.hides[t] : G.hide).includes(room) || out.has(G)) keys.push(G.key); return { pose: Q, keys }; },
    lowSinking() { return LOW ? [...sinkSet].map(G => G.key) : null; },
    lowInfo() { if (!LOW) return null; const P = LOW.pivot(), A = LOW.aim, Hz = LOW.horizon(); return { aim: [A.x, A.y, A.z], pivot: [P.x, P.z], fwd: [LOW.fwd().x, LOW.fwd().y], k: LOW.k(), fov: cam.fov, pos: [cam.position.x, cam.position.y, cam.position.z], focusD: cam.userData.focusD, horizon: Hz.on ? Hz.st : null, horizonFar: Hz.on ? Hz.far : null, horizonFloor: Hz.on ? Hz.yF : null, culled: LOW.culled(), missed: LOW.missed().length, knobs: Object.assign({}, LOWCAM) }; }
  };
})();
