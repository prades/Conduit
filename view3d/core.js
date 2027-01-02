// THE 3D CORE (view3d/core.js): how the chosen look, round 2's CRYSTAL LAB 3D (docs/STYLE-EVOLUTION.md), is drawn every frame. One core, two users:
//   the game's 3D view (view3d/gameview.js, docs/VIEW-3D.md): the real game drawn in 3D behind its switch (the owner, 2026-11-16: "The real game in 3D")
//   the live test page (design/style-evolution/live/viewer.js, lab3d/): the lab floor with a stand-in fight
// What is here: the renderer; the look's world made from rooms' records and merged so it is cheap to draw; every solid's own flat colour for the ink line, carried in its
// vertices; a creature's body in its poses; one mesh written again every frame for marks; the light that goes with the camera; and a frame's drawing (the shadows, the room,
// the room again in flat colours for the ink line, one pass over the screen, then whatever is laid over the finished picture).
// In scope: T, the kit, the chamber and the styles of round 2 (design/style-evolution/round2), and the lab floor's builder (design/style-evolution/live/floor.js).
function view3dCore(opts) {
  const S = STYLES.lab, canvas = opts.canvas, state = opts.state || { ink: true, shadows: true, sharp: 1.5 };
  const renderer = new (opts.gl1 ? T.WebGL1Renderer : T.WebGLRenderer)({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const gl2 = renderer.capabilities.isWebGL2, depthOK = gl2 || !!renderer.extensions.get('WEBGL_depth_texture');
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k), UP = new T.Vector3(0, 1, 0), tmpV = new T.Vector3();
  const scene = new T.Scene(), P = S.palette(), ctx = { renderer, P, S, units: {}, scene, map: opts.map || null, portraits: {} };
  S.env(scene, ctx); scene.background = new T.Color('#0d1d26');   // (as it is written: the picture is drawn in the colours the screen shows, see the ink line below)
  let key = null, cam = null, built = 0, drawn = 0;
  const CHUNK = opts.chunk || 7;   // (tiles: smaller, fewer triangles a frame and more draws)
  const countMeshes = () => { let n = 0; scene.traverse(o => { if (o.isMesh && shownChain(o)) n++; }); return n; };

  // ── cheap to draw ──
  let idCount = 0;
  const idMat = new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'attribute vec3 idc; varying vec3 vId;\n#include <common>\nvoid main() { vId = idc;\n#include <begin_vertex>\n#include <project_vertex>\n}', fragmentShader: 'varying vec3 vId; void main() { gl_FragColor = vec4(vId, 1.0); }' });   // (the ink line's drawing: each solid in its own flat colour)
  idMat.shadowSide = T.BackSide;
  const keyIds = {}, idOf = h => { if (h.userData._ink === undefined) { const k = h.userData.inkKey; h.userData._ink = k ? (keyIds[k] || (keyIds[k] = ++idCount * 3)) : ++idCount * 3; } return h.userData._ink; };   // (inkKey: many meshes that are one solid: the walls, the floors)
  const idCol = id => [((id * 67 + 13) % 251) / 251, ((id * 131 + 7) % 241) / 241, ((id * 29 + 101) % 239) / 239];
  const holderOf = o => { let root = null; for (let q = o; q; q = q.parent) if (q.userData.inkGroup) root = q; return root || o; };
  const noInk = o => { for (let q = o; q; q = q.parent) if (q.userData.noInk) return true; return [].concat(o.material).some(m => (m.userData && m.userData.noInk) || (m.transparent && m.opacity < 0.3)); };
  // inkMask (with noInk): a solid that carries no ink line of its own but still hides the lines behind it — a palm's canopy (the owner, 2026-12-24: "I
  // don't like how you can see the border through the ferns. Can you make it so we don't see the border through the ferns but keep the border?"). It is
  // drawn into the ink line's pass in a sentinel colour no solid's own colour can be (idCol never reaches 1), so what stands behind it is depth-hidden
  // there, its silhouette against another solid still takes the line, and the screen pass suppresses its interior depth edges (overlapping leaflets).
  const inkMask = o => { for (let q = o; q; q = q.parent) if (q.userData.inkMask) return true; return false; }, MASK_ID = [1, 0, 1];
  const sig = m => m.map || m.emissiveMap || m.alphaMap ? m.uuid : m.isMeshBasicMaterial ? ['b', m.color.getHex(), m.opacity, m.transparent, m.blending, m.depthWrite, m.side, m.polygonOffset].join(',')
    : m.isMeshToonMaterial ? ['t', m.color.getHex(), m.emissive.getHex(), m.emissiveIntensity, m.opacity, m.transparent, m.depthWrite, m.side, m.vertexColors, m.gradientMap ? m.gradientMap.uuid : 0].join(',') : m.uuid;   // (two plain materials of one colour are one material)
  // every still mesh under root as one mesh a material, in root's own space; each vertex carries its solid's colour for the ink line. Plain materials (no picture, not see-through,
  // not glowing of themselves) that differ only in colour become ONE material, the colour carried in the vertices
  const plain = m => !m.map && !m.emissiveMap && !m.alphaMap && !m.transparent && (m.isMeshBasicMaterial || (m.isMeshToonMaterial && (m.emissive.r + m.emissive.g + m.emissive.b) * m.emissiveIntensity < 0.004));
  // o.chunk: a big room's meshes are kept in squares of that many tiles (by where each thing stands, counted from o.from), so what is out of the camera's sight is not drawn.
  // o.copy: the ink line's drawing of the room needs no materials, only each solid's colour, and the shadows' drawing needs only its shape: so the room gets ONE plain copy a
  // square for those two drawings (layer 3), and its meshes by material (layer 1) are left out of them: one draw a square there, not one a material
  function dropArray() { this.array = null; }
  function mergeStill(root, o2) {
    const chunk = o2 && o2.chunk, from = o2 && o2.from, copies = o2 && o2.copy ? new Map() : null, masks = o2 && o2.copy ? new Map() : null;   // (masks: the inkMask solids' own copies, apart from the solids' so they cast no shadow)
    root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(root.matrixWorld).invert(), buckets = new Map(), gone = [], v = new T.Vector3();
    root.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !shownChain(o)) return; for (let q = o; q && q !== root; q = q.parent) if (q.userData.dynamic) return; if (o.userData.dynamic) return;
      const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, mats = [].concat(o.material), pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv, col = geo.attributes.color;
      const groups = Array.isArray(o.material) && geo.groups.length ? geo.groups : [{ start: 0, count: pos.count, materialIndex: 0 }];
      const m4 = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), n3 = new T.Matrix3().getNormalMatrix(m4), flip = m4.determinant() < 0, ni = noInk(o), mask = ni && inkMask(o), id = ni ? 0 : idOf(holderOf(o));
      let where = ''; if (chunk) { if (!geo.boundingBox) geo.computeBoundingBox(); geo.boundingBox.getCenter(v).applyMatrix4(m4); where = '|' + Math.floor((v.x - (from ? from[0] : 0)) / chunk) + ',' + Math.floor((v.z - (from ? from[1] : 0)) / chunk); }
      for (const gr of groups) { const mat = mats[gr.materialIndex] || mats[0], paint = plain(mat), k = (paint ? [mat.type, mat.side, mat.depthWrite, mat.toneMapped, mat.polygonOffset, mat.gradientMap ? mat.gradientMap.uuid : 0, mat.userData.lair || ''].join(',') : sig(mat)) + '|' + (ni ? 1 : 0) + (mask ? 1 : 0) + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + (o.renderOrder || 0) + where;
        let b = buckets.get(k); if (!b) { let m2 = mat; if (paint) { m2 = mat.clone(); m2.color.setRGB(1, 1, 1); m2.vertexColors = true; } b = { mat: m2, ni, mask, cast: o.castShadow, recv: o.receiveShadow, order: o.renderOrder || 0, pos: [], nor: [], uv: [], col: [], idc: [], needUv: !!(mat.map || mat.emissiveMap), needCol: paint || !!mat.vertexColors }; buckets.set(k, b); }
        const tint = paint ? mat.color : null, own = mat.vertexColors ? col : null;
        const c = mask ? MASK_ID : idCol(id + (o.userData.inkIds ? o.userData.inkIds[gr.materialIndex] || 0 : 0));
        let cp = null; if (copies && (!ni || mask)) { const into = mask ? masks : copies; cp = into.get(where); if (!cp) into.set(where, cp = { pos: [], idc: [] }); }
        const push = i => { v.fromBufferAttribute(pos, i).applyMatrix4(m4); b.pos.push(v.x, v.y, v.z); if (cp) { cp.pos.push(v.x, v.y, v.z); cp.idc.push(c[0], c[1], c[2]); } else b.idc.push(c[0], c[1], c[2]);
          if (nor) { v.fromBufferAttribute(nor, i).applyMatrix3(n3).normalize(); b.nor.push(v.x, v.y, v.z); } else b.nor.push(0, 1, 0);
          if (b.needUv) b.uv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); if (b.needCol) b.col.push((own ? own.getX(i) : 1) * (tint ? tint.r : 1), (own ? own.getY(i) : 1) * (tint ? tint.g : 1), (own ? own.getZ(i) : 1) * (tint ? tint.b : 1)); };
        for (let i = gr.start; i + 2 < gr.start + gr.count; i += 3) { push(i); push(flip ? i + 2 : i + 1); push(flip ? i + 1 : i + 2); } }
      gone.push(o); });
    for (const o of gone) { if (o2 && o2.keep) { o.visible = false; o.userData.gone = true; } else o.parent.remove(o); }   // (keep: hidden where it was, so its siblings keep their places: a form's own code finds its parts by place)
    const attr = (list, n) => { const a = new T.Float32BufferAttribute(list, n); if (o2 && o2.copy) a.onUpload(dropArray); return a; };   // (a room's own: not kept in memory once it is on the graphics card)
    for (const b of buckets.values()) { if (!b.pos.length) continue; const g = new T.BufferGeometry(); g.setAttribute('position', attr(b.pos, 3)); g.setAttribute('normal', attr(b.nor, 3)); if (b.needUv) g.setAttribute('uv', attr(b.uv, 2)); if (b.needCol) g.setAttribute('color', attr(b.col, 3)); if (b.idc.length) g.setAttribute('idc', attr(b.idc, 3)); g.computeBoundingSphere();
      if (o2 && o2.copy) { g.computeBoundingBox(); g.computeBoundingSphere(); }   // (its bounds while its points are still here: a card battle's see-through tests by them, view3d/gameview.js)
      const m = new T.Mesh(g, b.mat); m.castShadow = b.cast; m.receiveShadow = b.recv; m.renderOrder = b.order; m.userData.merged = true; if (b.ni && !b.mask) m.layers.set(2); else if (copies) m.layers.set(1); root.add(m); }   // (a mask with no copy of its own stays on layer 0, where the ink line's drawing sees its sentinel colour; with copies, its copy below does that)
    if (copies) for (const cp of copies.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', attr(cp.pos, 3)); g.setAttribute('idc', attr(cp.idc, 3)); g.computeBoundingSphere(); const m = new T.Mesh(g, idMat); m.layers.set(3); m.castShadow = true; m.userData.merged = true; root.add(m); }
    if (masks) for (const cp of masks.values()) { const g = new T.BufferGeometry(); g.setAttribute('position', attr(cp.pos, 3)); g.setAttribute('idc', attr(cp.idc, 3)); g.computeBoundingSphere(); const m = new T.Mesh(g, idMat); m.layers.set(3); m.castShadow = false; m.userData.merged = true; root.add(m); }
    return buckets.size;
  }
  // what still moves (the squad's parts, the crystal): each vertex its solid's colour; what carries no line goes to layer 2, which the line's drawing leaves out
  function tagInk(root) { root.traverse(o => { if (o.isSprite || o.isLine || o.isPoints) { o.layers.set(2); return; } if (!o.isMesh || o.userData.merged || o.userData.gone || (o.geometry.attributes.idc && o.geometry.userData.ink === undefined)) return; const mask = noInk(o) && inkMask(o); if (noInk(o) && !mask) { o.layers.set(2); return; }
    const id = mask ? -1 : idOf(holderOf(o)); let g = o.geometry; if (g.userData.ink !== undefined) { if (g.userData.ink === id) return; g = o.geometry = g.clone(); }
    const n = g.attributes.position.count, a = new Float32Array(n * 3), set = (i, c) => { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; }, base = mask ? MASK_ID : idCol(id); for (let i = 0; i < n; i++) set(i, base);
    if (o.userData.inkIds && g.groups.length) for (const gr of g.groups) { const c = idCol(id + (o.userData.inkIds[gr.materialIndex] || 0)); for (let i = gr.start; i < gr.start + gr.count; i++) set(g.index ? g.index.getX(i) : i, c); }
    g.setAttribute('idc', new T.BufferAttribute(a, 3)); g.userData.ink = id; }); }
  // a form's parts that never move against their parent (found by posing it many ways and watching) are merged with that parent's other still parts
  // (more: other poses it is ever put in, each [t, act, block]: a part that moves only in one of those is not taken for still. A part whose shape the pose rewrites (some forms bend
  //  their own geometry) is not still either)
  const shapeSum = o => { const a = o.isMesh && o.geometry && o.geometry.attributes.position; if (!a) return 0; const v = a.array, st = Math.max(1, Math.floor(v.length / 96)); let s = 0; for (let i = 0; i < v.length; i += st) s += v[i] * (1 + (i % 7)); return s; };
  function mergeRigid(holder, more) { const f = holder.userData.form; if (!f || !f.B.update) return; const nodes = [], first = new Map(), poses = []; f.B.g.traverse(o => nodes.push(o));
    for (const t of [0, 0.37, 0.91, 1.7, 2.9, 4.3]) for (const act of [0, 0.25, 0.5, 0.75, 1]) poses.push([t, act]); if (more) for (const q of more) poses.push(q);
    for (const q of poses) { if (q[2]) f.B.update(q[0], q[1], q[2]); else f.B.update(q[0], q[1]); for (const o of f.hidden) o.visible = false;
      for (const o of nodes) { o.updateMatrix(); const e = o.matrix.elements, a = first.get(o), sh = shapeSum(o); if (!a) { first.set(o, { e: e.slice(), v: o.visible, sh }); continue; } if (a.v !== o.visible || Math.abs(a.sh - sh) > 1e-6 * (1 + Math.abs(sh))) o.userData.dynamic = true; else for (let i = 0; i < 16; i++) if (Math.abs(a.e[i] - e[i]) > 1e-5) { o.userData.dynamic = true; break; } } }
    f.B.update(0.6, 0); for (const o of f.hidden) o.visible = false;
    const roots = [holder].concat(nodes.filter(o => o.userData.dynamic && o.children.length)); for (const r of roots) mergeStill(r, { keep: true }); }   // (keep: the Thunderhead's shard fades its edge as children[1]; with its core taken out, there was none)

  // ── THE ANTS: a body a class, in five poses (four steps of its walk; its jaws wide, a bite on its way); the ants of a class share its shapes ──
  // (how: its size, or { size, zk, accent, stand }: buildAnt's own; stand adds a sixth pose, every foot down)
  const ANT_POSES = [{ walk: 0 }, { walk: 0.25 }, { walk: 0.5 }, { walk: 0.75 }, { walk: 0.3, open: 0.3 }], antKits = {};
  function antKit(cls, how) { const o = typeof how === 'object' && how ? how : { size: how }, k = cls + JSON.stringify(o); if (antKits[k]) return antKits[k];
    const base = Object.assign({ cls }, o); delete base.stand;
    const root = new T.Group(), list = o.stand ? ANT_POSES.concat([{ walk: 0, stand: true }]) : ANT_POSES, poses = list.map(p => buildAnt(P, Object.assign({}, base, p))); root.userData.inkGroup = true; for (const g of poses) root.add(g);
    toonify(root, ctx.grad, { sat: 1.1 }); for (const g of poses) mergeStill(g); return (antKits[k] = { poses, info: poses[0].userData.ant }); }
  function antBody(cls, how) { const kit = antKit(cls, how), holder = new T.Group(), id = ++idCount * 3, c = idCol(id); holder.userData.inkGroup = true; holder.userData._ink = id;
    const poses = kit.poses.map(pg => { const g = new T.Group(); for (const m of pg.children) { let geo = m.geometry; if (m.layers.mask !== 4) { geo = new T.BufferGeometry(); for (const a of Object.keys(m.geometry.attributes)) if (a !== 'idc') geo.setAttribute(a, m.geometry.attributes[a]);
          const n = m.geometry.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } geo.setAttribute('idc', new T.BufferAttribute(a, 3)); }
        const q = new T.Mesh(geo, m.material); q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.layers.mask = m.layers.mask; q.renderOrder = m.renderOrder; g.add(q); } g.visible = false; holder.add(g); return g; });
    holder.visible = false; scene.add(holder); return { holder, poses, info: kit.info }; }

  // ── marks and the like: ONE mesh whose triangles are written again every frame ──
  // (a vertex at a time, straight into the arrays: three vertices are a triangle. Nothing is made anew each frame)
  function Batch(maxTris, mat, uvs) { const max = maxTris * 3, pos = new Float32Array(max * 3), col = new Float32Array(max * 4), uv = uvs ? new Float32Array(max * 2) : null, geo = new T.BufferGeometry(), aP = new T.BufferAttribute(pos, 3), aC = new T.BufferAttribute(col, 4), aU = uv ? new T.BufferAttribute(uv, 2) : null;
    aP.setUsage(T.DynamicDrawUsage); aC.setUsage(T.DynamicDrawUsage); geo.setAttribute('position', aP); geo.setAttribute('color', aC); if (aU) { aU.setUsage(T.DynamicDrawUsage); geo.setAttribute('uv', aU); }
    const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.layers.set(2); let n = 0;
    return { mesh, count: () => n / 3, begin() { n = 0; },
      v(x, y, z, k, al, s, t) { if (n >= max) return; let i = n * 3; pos[i] = x; pos[i + 1] = y; pos[i + 2] = z; i = n * 4; col[i] = k.r; col[i + 1] = k.g; col[i + 2] = k.b; col[i + 3] = al; if (uv) { uv[n * 2] = s; uv[n * 2 + 1] = t; } n++; },
      end() { n -= n % 3; geo.setDrawRange(0, n); for (const a of [aP, aC, aU]) if (a) { a.updateRange.offset = 0; a.updateRange.count = Math.max(a.itemSize * 3, n * a.itemSize); a.needsUpdate = true; } } }; }

  // ── THE WORLD: rooms' records (round2/export.js's, or the game's own made the same way) built in the look, lit, and merged ──
  function buildWorld(lab, how) {
    const world = buildLabFloor(lab, P, how); if (how && how.live && typeof sewerDress === 'function') try { sewerDress(world, lab); } catch (e) { world.sewerLookError = String((e && e.stack) || e); if (typeof console !== 'undefined') console.error('the sewer look: ' + world.sewerLookError); }   // (THE SEWER LOOK, 1 FAITHFUL: the Sewers' and the sewer dungeon's rooms dressed, view3d/sewerdress.js; the test page has none)
    if (how && how.live && typeof bodegaDress === 'function') try { bodegaDress(world, lab); } catch (e) { world.bodegaError = String((e && e.stack) || e); if (typeof console !== 'undefined') console.error('the casino: ' + world.bodegaError); }   // (THE CASINO's own look, over the sewer's: view3d/bodega.js)
    if (how && how.live && typeof graftDress === 'function') try { graftDress(world, lab); } catch (e) { world.graftError = String((e && e.stack) || e); if (typeof console !== 'undefined') console.error('GRAFT\'s garden: ' + world.graftError); }   // (GRAFT's garden beside the Casino: view3d/graftlab.js)
    if (how && how.live && typeof caveDress === 'function') try { caveDress(world); } catch (e) { world.caveError = String((e && e.stack) || e); if (typeof console !== 'undefined') console.error('the banned cave: ' + world.caveError); }   // (THE BANNED CAVE behind the garden's wall: view3d/bannedcave.js)
    if (how && how.live && typeof scrapDress === 'function') try { scrapDress(world); } catch (e) { world.scrapError = String((e && e.stack) || e); if (typeof console !== 'undefined') console.error('the old scrap: ' + world.scrapError); }   // (the heap of scrap over its way in, in GRAFT's garden: view3d/bannedcave.js)
    ctx.world = world; scene.add(world.g); S.world(world, scene, ctx); world.settle(); S.lights(scene, ctx);
    scene.traverse(o => { if (o.isDirectionalLight && o.castShadow) key = o; });
    // the glow round the Crystal: its soft disc from numbers, not from a canvas's gradient (an iPad's canvas dithers a gradient, and the glow drew as a ring of dots)
      scene.traverse(o => { if (!o.isSprite) return; const N = 64, d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot((x + 0.5) / N - 0.5, (y + 0.5) / N - 0.5) * 2, a = r < 0.35 ? 1 - 0.55 * r / 0.35 : 0.45 * Math.max(0, 1 - (r - 0.35) / 0.65), i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(a * 255); }
      const tex = new T.DataTexture(d, N, N, T.RGBAFormat); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; o.material.map = tex; o.material.needsUpdate = true; });
    // the shadows are drawn from what moves and the still things' plain copies (layers 0 and 3). three draws them inside the room's own drawing, after it has listed what the
    // camera sees and with that camera's layers: so the camera's layers are changed at the moment the shadows begin (the light's shadow is told to bring itself up to date just then)
    if (key) { const upd = key.shadow.updateMatrices; key.shadow.updateMatrices = function (light) { upd.call(this, light); if (cam) { cam.layers.set(0); cam.layers.enable(3); } }; }
    built = countMeshes();
    for (const id of world.order) mergeStill(world.rooms[id].g, { chunk: CHUNK, from: world.rooms[id].rec.bb, copy: true }); for (const G of world.groups) { mergeStill(G.g, { chunk: CHUNK * 2, copy: true }); if (G.brick) mergeStill(G.brick, { chunk: CHUNK * 2, copy: true }); }   /* (its brick apart: view3d/lair.js) */ for (const q of world.sentries) mergeStill(q.head); mergeStill(world.rest, { copy: true });
    for (const d of world.doors) if (d.leaves) for (const lf of d.leaves) mergeStill(lf.g);   // (a door's leaf slides: one mesh of its own)
    for (const p of Object.values(world.props || {})) if (p.states) for (const k of Object.keys(p.states)) { const sg = p.states[k], v = sg.visible; sg.visible = true; mergeStill(sg); sg.visible = v; }   // (a prop with states, the sewer kit's: each state's model one mesh a material, the hidden ones too)
    // the world's merged meshes stand where they were made, in their holder's own space (what moves, a door's leaf, a wall that sinks, a prop that is carried, moves its holder): their own
    // matrix is made once, not again every frame (their place in the world still follows their holder's). 2026-12-13, measured: docs/VIEW-3D.md §9
    world.g.traverse(o => { if (o.userData.merged) { o.updateMatrix(); o.matrixAutoUpdate = false; } });
    return world;
  }
  // the walls in front of a room sink (the room that is opened), the others stand: eased over `dt` seconds of the wall's clock (0: at once)
  function openRoom(world, room, dt, turn, more) { for (const G of world.groups) { G.want = (turn && G.hides ? G.hides[turn] : G.hide).includes(room) || (more && more.has(G)) ? 1 : 0;   // (turn: the camera's quarter turn, a group's rooms as seen from there; more: THE LOW CAMERA's, the groups that cover a body from where it is, view3d/gameview.js)
    if (G.down !== G.want) { G.down = dt ? clamp(G.down + (G.want ? 1 : -1) * dt / 0.4, 0, 1) : G.want; G.g.position.y = -ease(G.down) * (G.sink || WALL_H + 0.16); G.g.visible = G.down < 1; } } }

  // the light goes with the camera, a whole dot of its shadow at a time (so a shadow's edge does not crawl), and reaches farther when the camera is far
  let Ld = null, Lz = null, Lx = null, Ly = null, shadowSize = 0;
  function sun(x, y, z) { Ld = new T.Vector3(x, y, z); Lz = Ld.clone().normalize(); Lx = new T.Vector3().crossVectors(UP, Lz).normalize(); Ly = new T.Vector3().crossVectors(Lz, Lx); }   // (the light from elsewhere: a sunset, view3d/gameview.js moodTick; 8, 14, 3 is the game's own)
  function aimLight(tx, tz, reach) { if (!key) return; if (!Ld) sun(8, 14, 3); const s = clamp(Math.round(reach / 2) * 2, 11, 34); if (s !== shadowSize) { shadowSize = s; Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s }); key.shadow.camera.updateProjectionMatrix(); }
    const tex = 2 * s / key.shadow.mapSize.x, p = tmpV.set(tx, 0, tz), a = Math.round(p.dot(Lx) / tex) * tex, b = Math.round(p.dot(Ly) / tex) * tex, c = p.dot(Lz); p.set(0, 0, 0).addScaledVector(Lx, a).addScaledVector(Ly, b).addScaledVector(Lz, c);
    key.target.position.copy(p); key.position.copy(p).add(Ld); key.target.updateMatrixWorld(); key.updateMatrixWorld(); }

  // ── the ink line: the room drawn a second time in its solids' flat colours, then one pass over the screen. The picture itself is drawn in the colours the screen shows
  // (not in linear light, turned at the end): eight bits of linear light are too few in the dark, and an iPad showed the glow round the Crystal as a ring of dots ──
  const target = () => { const r = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); if (depthOK) { r.depthTexture = new T.DepthTexture(4, 4); r.depthTexture.type = T.UnsignedIntType; } return r; };
  const rtMain = target(), rtId = target(); rtMain.texture.minFilter = rtMain.texture.magFilter = T.LinearFilter; rtMain.texture.encoding = T.sRGBEncoding;
  const comp = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tMain: { value: rtMain.texture }, tId: { value: rtId.texture }, tDepth: { value: depthOK ? rtId.depthTexture : null }, res: { value: new T.Vector2(4, 4) }, ink: { value: new T.Color('#16303a') }, thick: { value: 1.6 }, near: { value: 1 }, far: { value: 100 }, dK: { value: opts.dK || 0.02 }, useDepth: { value: depthOK ? 1 : 0 }, isOrtho: { value: 0 }, tFx: { value: null }, useFx: { value: 0 }, floorId: { value: new T.Vector3() }, dOff: { value: 0 }, fxWorld: { value: 0 }, invPV: { value: new T.Matrix4() }, fxP: { value: new T.Vector2() }, fxS: { value: new T.Vector2() }, fxC: { value: new T.Vector2() }, tEdge: { value: null }, edgeK: { value: 0 }, edgeR: { value: new T.Vector2(0.28, 0.6) }, wAt: { value: new T.Vector4() }, wY: { value: 0 }, wT: { value: 0 }, cut: { value: 0 }, dimL: { value: new T.Vector4() }, dimK: { value: new T.Vector3() }, wPV: { value: new T.Matrix4() }, wIn: { value: new T.Matrix4() }, wCol: { value: new T.Vector3() } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tMain, tId, tDepth, tFx, tEdge; uniform vec2 res, edgeR; uniform vec3 ink, floorId; uniform float thick, near, far, dK, useDepth, isOrtho, useFx, dOff, fxWorld, edgeK; uniform mat4 invPV; uniform vec2 fxP, fxS, fxC; uniform vec4 wAt; uniform float wY, wT; uniform mat4 wPV, wIn; uniform vec3 wCol; uniform float cut; uniform vec4 dimL; uniform vec3 dimK; varying vec2 vUv;
    float onFloor(vec2 uv) { return 1.0 - step(0.02, length(texture2D(tId, uv).rgb - floorId)); }
    // THE FLOOR BENT DOWN INTO A HOLE (warp, below): where this dot of floor is, which part of the floor is drawn in to it (farther out and turned), and how deep down the well it lies
    vec3 sink(vec3 c) { vec4 a = wIn * vec4(vUv * 2.0 - 1.0, -1.0, 1.0), b = wIn * vec4(vUv * 2.0 - 1.0, 1.0, 1.0); a.xyz /= a.w; b.xyz /= b.w; vec3 p = mix(a.xyz, b.xyz, (wY - a.y) / (b.y - a.y)); vec2 d = p.xz - wAt.xy; float r = length(d), u = r / wAt.z; if (u >= 1.0 || onFloor(vUv) < 0.5) return c;
      float q = (1.0 - u) * wAt.w, m = q * q * (3.0 - 2.0 * q), s = mix(r, wAt.z * pow(u, 0.45), min(1.0, q * 2.2)), t = atan(d.y, d.x) + m * 2.3; vec3 o = c; float got = 0.0;
      for (int i = 0; i < 4; i++) { if (got < 0.5) { float g = t + float(i) * 1.5708; vec4 h = wPV * vec4(wAt.x + cos(g) * s, wY, wAt.y + sin(g) * s, 1.0); vec2 v = h.xy / h.w * 0.5 + 0.5; if (v.x > 0.0 && v.y > 0.0 && v.x < 1.0 && v.y < 1.0 && onFloor(v) > 0.5) { o = texture2D(tMain, v).rgb; got = 1.0; } } }   // (a body stands on the part wanted: the same part a quarter turn on)
      vec2 n = d / max(r, 0.001); vec3 f = normalize(b.xyz - a.xyz); float lee = dot(n, normalize(f.xz)); float wall = smoothstep(0.0, 0.55, q) * (1.0 - smoothstep(0.75, 1.0, q)); o *= 1.0 + lee * 0.38 * wall;   // (the well's far side lit, its near side in shade)
      float ring = pow(0.5 + 0.5 * sin(log(u + 0.05) * 9.0 + wT), 10.0) * smoothstep(0.12, 0.5, q); o = mix(o, wCol * 0.55, smoothstep(0.35, 0.8, q) * 0.7); o = mix(o, wCol, ring * 0.55); return mix(o, vec3(0.045, 0.012, 0.09), smoothstep(0.7, 0.9, q)); }
    float lin(vec2 uv) { float z = texture2D(tDepth, uv).x; return isOrtho > 0.5 ? near + z * (far - near) : (2.0 * near * far) / (far + near - (z * 2.0 - 1.0) * (far - near)); }
    void main() { vec2 e = thick / res, uA = vUv + e, uB = vUv - e, uC = vUv + e * vec2(1.0, -1.0), uD = vUv - e * vec2(1.0, -1.0); vec3 c = texture2D(tMain, vUv).rgb; if (wAt.w > 0.0) c = sink(c);
      if (useFx > 0.5) { vec2 fu = vUv; if (fxWorld > 0.5) { vec4 wp = invPV * vec4(vUv * 2.0 - 1.0, texture2D(tDepth, vUv).x * 2.0 - 1.0, 1.0); vec2 dd = wp.xz / wp.w - fxP; fu = vec2(fxC.x + (dd.x - dd.y) * fxS.x, fxC.y - (dd.x + dd.y) * fxS.y); }
        vec4 f = texture2D(tFx, fu); float on = 1.0 - step(0.02, length(texture2D(tId, vUv).rgb - floorId)); c = mix(c, f.rgb, f.a * on); }
      float k = step(0.004, length(texture2D(tId, uA).rgb - texture2D(tId, uB).rgb) + length(texture2D(tId, uC).rgb - texture2D(tId, uD).rgb));
      if (useDepth > 0.5 && length(texture2D(tId, vUv).rgb - vec3(1.0, 0.0, 1.0)) > 0.01) { float dA = lin(uA) - dOff, dB = lin(uB) - dOff, dC = lin(uC) - dOff, dD = lin(uD) - dOff; k = max(k, smoothstep(dK, dK * 2.2, (abs(dA - dB) + abs(dC - dD)) / min(min(dA, dB), min(dC, dD)))); }   // (the sentinel is an inkMask solid: no depth line inside it, its silhouette line above still stands)
      if (cut > 1.0) c *= mix(cut, 1.0, max(c.r, max(c.g, c.b))); c = mix(c, ink, k); if (edgeK > 0.0) { float r = length(vUv - 0.5); c = mix(c, texture2D(tEdge, vUv).rgb, edgeK * clamp((r - edgeR.x) / (edgeR.y - edgeR.x), 0.0, 1.0)); }
      // DIM EVERYTHING ELSE (js/montage.js battleSpot): while an attack plays, the picture away from the line between the attacker and the one it strikes is darker and greyer, and the floor is under the two of them as well, so light shows on a pale one (dimL: the two, across and up the picture; dimK: how wide the lit part, the picture's shape, how dark)
      if (dimK.z > 0.0) { vec2 q = vec2(vUv.x * dimK.y, vUv.y), a = vec2(dimL.x * dimK.y, dimL.y), b = vec2(dimL.z * dimK.y, dimL.w) - a; float h = clamp(dot(q - a, b) / max(dot(b, b), 0.00001), 0.0, 1.0), far = max(smoothstep(dimK.x, dimK.x * 2.1, length(q - a - b * h)), useFx * onFloor(vUv) * 0.62) * dimK.z; c = mix(c, vec3(dot(c, vec3(0.3, 0.59, 0.11))) * vec3(0.8, 0.9, 1.15), far * 0.6) * (1.0 - far); }
      gl_FragColor = vec4(c, cut > 0.5 ? max(texture2D(tMain, vUv).a, k) : 1.0); }` });
  const quadScene = new T.Scene(), quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2), comp); quad.frustumCulled = false; quadScene.add(quad);
  // A CARD BATTLE'S EDGES ON THE GRAPHICS CARD (?edge=gl, the agent's, provisional, for the owner to compare: docs/VIEW-3D.md §9, OPEN-QUESTIONS.md): the battle's soft edges (js/cardbattle.js
  // cardBattlePost) are made there from a copy of this canvas read back into the page's 2D canvas, a quarter the size, then a fourteenth; here the same two small copies are made on the graphics
  // card (the finished picture drawn into a quarter-size target, that into a fourteenth-size one, each smoothed as the page's canvas smooths a drawImage) and laid on the picture by the pass over
  // the screen, towards the edges as the page's mask lays them (edgeR: from 0.28 to 0.6 of the way across, an ellipse of the screen's shape: js/battleview.js _bvRing). No reading back
  const rtE1 = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }), rtE2 = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
  const copyMat = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tSrc: { value: rtE1.texture } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D tSrc; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tSrc, vUv).rgb, 1.0); }' });
  const copyScene = new T.Scene(), copyQuad = new T.Mesh(quad.geometry, copyMat); copyQuad.frustumCulled = false; copyScene.add(copyQuad); let edgeK = 0;   // (its strength the next frame: edge(k))
  let pxW = 4, pxH = 4, cssW = 4, cssH = 4, sized = '';
  // the picture's size follows the canvas's (and SHARP); true when it changed. The camera is its owner's to fit to it (cssW, cssH)
  function resize() { const w = canvas.clientWidth || 4, h = canvas.clientHeight || 4, pr = Math.min(state.sharp, Math.max(1, window.devicePixelRatio || 1)), k = w + 'x' + h + '@' + pr; if (k === sized) return false; sized = k;
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false); cssW = w; cssH = h; pxW = Math.round(w * pr); pxH = Math.round(h * pr); rtMain.setSize(pxW, pxH); rtId.setSize(pxW, pxH); rtE1.setSize(Math.max(1, Math.ceil(pxW / 4)), Math.max(1, Math.ceil(pxH / 4))); rtE2.setSize(Math.max(1, Math.ceil(pxW / 14)), Math.max(1, Math.ceil(pxH / 14))); comp.uniforms.res.value.set(pxW, pxH); comp.uniforms.thick.value = Math.max(1, pxW / 940); return true; }

  // ── ONE FRAME'S DRAWING: with the ink line, the room twice (as it is; then in its solids' flat colours) and one pass over the screen; without it, the room once, straight to
  // the screen. Then `over` (a scene of bars and numbers, say), on the finished picture, so no ink line crosses it. The shadows are drawn every other frame.
  // more.fx (the game's view; with the ink line only): a picture the size of the screen (a canvas, its alpha as it is) laid on the FLOOR alone, where the floor shows: under
  // everything that stands on it ──
  const SEE = c => { c.layers.set(0); c.layers.enable(1); c.layers.enable(2); };   // (layers: 0 what moves, 1 what stands still, 2 what carries no ink line; 3 is the still things' plain copies, for the line's drawing and the shadows')
  // THE READOUT's 3D parts (js/game.js perfParts; the owner, 2026-12-13: "Measure first"): this frame's shadows' pass, the picture's pass less them, the ink line's pass, and the pass over the screen (ms)
  const times = { shadow: 0, scene: 0, ink: 0, comp: 0, edge: false }, now = () => performance.now();
  { const sm = renderer.shadowMap, smr = sm.render; sm.render = function () { const t = now(); try { return smr.apply(this, arguments); } finally { times.shadow += now() - t; } }; }
  // THE FLOOR BENT (the owner, 2026-12-29, of the FLUX Carrier: "the floor is warped in"; view3d/robot.js CARRIER_GAIT.flux): the pass over the screen draws the floor round (x, z), as far out as `r` tiles, drawn in and
  // turned down into a hole there: only where the floor itself shows, whatever floor it is, no shape of its own. For the next frame alone; k how hard, 0 to 1; col its light; t its clock. Without the ink line: none
  let warpK = 0; function warp(x, y, z, r, k, col, t) { warpK = Math.max(0, Math.min(1, k)); const U = comp.uniforms; U.wAt.value.set(x, z, r, 0); U.wY.value = y; U.wT.value = t; U.wCol.value.copy(col); }
  // DIM (above): for the next frames till told otherwise; a, b: [across, up] of the picture, 0 to 1; r: how wide the lit part, of its height; k: how dark the rest, 0 none
  function dim(a, b, r, k) { const U = comp.uniforms; if (!(k > 0) || !a || !b) { U.dimK.value.z = 0; return; } U.dimL.value.set(a[0], a[1], b[0], b[1]); U.dimK.value.set(r, cssW / Math.max(1, cssH), Math.min(0.9, k)); }
  // A CUT-OUT (js/montage.js; view3d/gameview.js montage): what the scene shows now, over nothing: the canvas see-through round it. Its depth lines judged for a near camera (dK). lit: { gain, ink } a dark body brighter (1: as it is) and its drawn lines light, to stand off a dark picture (gameview.js actor)
  const CUT0 = new T.Color();
  function cutDraw(camera, dK, lit) { const ink0 = lit ? comp.uniforms.ink.value.getHex() : 0, bg = scene.background, sh = state.shadows, k0 = comp.uniforms.dK.value, off = comp.uniforms.dOff.value, dz = comp.uniforms.dimK.value.z, ek = edgeK; scene.background = null; comp.uniforms.cut.value = lit ? lit.gain : 1; if (lit) comp.uniforms.ink.value.set(lit.ink); comp.uniforms.dK.value = dK || 0.01; comp.uniforms.dOff.value = 0; comp.uniforms.dimK.value.z = 0; edgeK = 0;
    renderer.setClearColor(CUT0, 0); try { draw(camera, null, { still: true }); } finally { if (lit) comp.uniforms.ink.value.setHex(ink0); scene.background = bg; state.shadows = sh; comp.uniforms.cut.value = 0; comp.uniforms.dK.value = k0; comp.uniforms.dOff.value = off; comp.uniforms.dimK.value.z = dz; edgeK = ek; } }
  function draw(camera, over, more) { const t0 = now(); times.shadow = 0; times.ink = 0; times.edge = false; let t1 = t0, t2 = t0; cam = camera; renderer.info.reset(); let back = false; if (key && key.castShadow !== state.shadows) { key.castShadow = state.shadows; renderer.shadowMap.enabled = state.shadows; back = state.shadows; }   // (GRAPHICS: LOW, no shadows, switched as it is chosen: view3d/gameview.js gfxLow; back: shadows again, this frame's own)
    renderer.shadowMap.needsUpdate = !!key && state.shadows && !(more && more.still) && (drawn++ % 2 === 0 || back || !!opts.test || !!(more && more.fresh));   // (fresh: the frames before this one were not drawn, view3d/gameview.js noPic: the shadows are a frame's own whatever their turn)
    if (state.ink) { SEE(cam); renderer.setRenderTarget(rtMain); renderer.render(scene, cam); t1 = now();
      const bg = scene.background; scene.background = null; scene.overrideMaterial = idMat; cam.layers.set(0); cam.layers.enable(3); renderer.setRenderTarget(rtId); renderer.setClearColor(opts.maskSky ? 0xff00ff : 0x000000, 1); renderer.clear(); scene.autoUpdate = false; renderer.render(scene, cam); scene.autoUpdate = true; scene.overrideMaterial = null; scene.background = bg; t2 = now();   // (autoUpdate off for the ink line's pass: nothing has moved since the picture's pass brought every matrix up to date a moment ago, and that walk of the whole world was a third of the view's script a frame. 2026-12-13, measured: docs/VIEW-3D.md §9)
      const fx = more && more.fx && keyIds.floor ? more.fx : null; comp.uniforms.tFx.value = fx; comp.uniforms.useFx.value = fx ? 1 : 0; const wk = keyIds.floor ? warpK : 0; warpK = 0; comp.uniforms.wAt.value.w = wk; if (wk > 0) { comp.uniforms.wPV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); comp.uniforms.wIn.value.copy(comp.uniforms.wPV.value).invert(); } if (fx || wk > 0) { const c = idCol(keyIds.floor); comp.uniforms.floorId.value.set(c[0], c[1], c[2]); }
      comp.uniforms.near.value = cam.near; comp.uniforms.far.value = cam.far; comp.uniforms.isOrtho.value = cam.isOrthographicCamera ? 1 : 0;
      const ek = edgeK; comp.uniforms.edgeK.value = 0; times.edge = ek > 0;
      if (ek > 0) { renderer.setRenderTarget(rtE1); renderer.render(quadScene, quadCam); renderer.setRenderTarget(rtE2); renderer.render(copyScene, quadCam); comp.uniforms.tEdge.value = rtE2.texture; comp.uniforms.edgeK.value = ek; }   // (the battle's edges: above)
      if (comp.uniforms.cut.value) renderer.setClearColor(CUT0, 0); renderer.setRenderTarget(null); renderer.render(quadScene, quadCam); comp.uniforms.edgeK.value = 0; }
    else { SEE(cam); renderer.setRenderTarget(null); renderer.render(scene, cam); t1 = t2 = now(); }
    if (over) { cam.layers.set(0); renderer.autoClear = false; renderer.render(over, cam); renderer.autoClear = true; } SEE(cam);
    const t3 = now(); times.scene = Math.max(0, t1 - t0 - times.shadow); times.ink = t2 - t1; times.comp = t3 - t2; }
  const size = () => ({ w: cssW, h: cssH, pxW, pxH });
  return { opts, state, renderer, scene, P, ctx, gl2, depthOK, SEE, mergeStill, tagInk, mergeRigid, Batch, antBody, idCol, newInk: () => ++idCount * 3, countMeshes, buildWorld, openRoom, aimLight, sun, resize, size, draw,
    built: () => built, solids: () => idCount, key: () => key, resized() { sized = ''; }, times, floorOK: () => !!keyIds.floor && state.ink,   // (floorOK: more.fx can be laid on the floor alone now: the ink line's pass is on and the floor has its colour there)
    warp, dim, cutDraw, edge(k) { edgeK = k > 0 ? Math.min(1, k) : 0; },
    idMat, inkU: comp.uniforms };   // (THE LOW CAMERA's, view3d/lowcam.js: the ink line's drawing bent too; its edges by depth told the floor is seen at a slant; dOff: depth counted from there, a long lens's)
}
