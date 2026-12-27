// The METAL drafts in the game's own 3D view (docs/METAL-LINE.md). A design tool, not part of the game: no stamp or test runs it.
//   node design/evolutions/metal/render.js <out dir> [ids]      (after design/evolutions/stonepetal/render.js; metal-drafts.js is put into the served dist/view3d.js, the file on disk unchanged)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const ROOT = path.join(__dirname, '..', '..', '..'), HERE = __dirname, OUT = path.resolve(process.argv[2] || path.join(HERE, 'raw'));
const DRAFTS = (process.argv[3] || 'deadweight,silverhood,acceleratorbug').split(',');
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
// name, time, action (0 idle, 1 its attack pose), distance, elevation, azimuth (0: from the front), the height looked at (and, if given, how far ahead of its middle)
const SHOTS = [['front', 0.5, 0, 2.5, 0.2, 1.52, 0.42], ['right', 0.5, 0, 2.5, 0.22, 0.85, 0.42], ['left', 0.5, 0, 2.5, 0.22, 2.3, 0.42], ['above', 0.5, 0, 2.7, 0.75, 1.3, 0.3], ['act', 0.5, 1, 2.7, 0.2, 0.4, 0.42]];
const EXTRA = { deadweight: [['back', 0.5, 0, 2.7, 0.3, 4.4, 0.3]], silverhood: [['round', 1.6, 0, 2.5, 0.3, 1.52, 0.42], ['back', 0.5, 0, 2.7, 0.25, 4.4, 0.42], ['eyes', 1.6, 0, 1.3, 0.12, 1.4, 0.6]], acceleratorbug: [['back', 0.5, 0, 2.5, 0.4, 4.2, 0.25], ['tap', 2.04, 0, 2.5, 0.45, 3.9, 0.25], ['sketch', 0.5, 0, 2.5, 0.42, 1.0, 0.25]] };
const MARK = '/* view3d/gameview.js */', PUT = () => fs.readFileSync(path.join(HERE, 'metal-drafts.js'), 'utf8') + `
;[['deadweight', 9961, 1.8], ['silverhood', 9962, 1.95], ['acceleratorbug', 9963, 1.75], ['silverhood_chase', 9964, 1.95], ['acceleratorbug_light', 9965, 1.75]].forEach(([id, no, S]) => { f2(no, 'METAL draft', () => METALS[id.split('_')[0]]({ S, kind: id.split('_')[1] })); VIEW3D_JOBS[id] = { id, form: no, color: '#aab6c6', idleAct: 0, action: [0.5, 1.0], glowNormal: true }; });
`;
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'game.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  if (u === '/dist/view3d.js') { const s = fs.readFileSync(f, 'utf8'), i = s.indexOf(MARK); if (i < 0) throw new Error('no mark'); r.writeHead(200, { 'content-type': MIME['.js'] }); r.end(s.slice(0, i) + '\n' + PUT() + '\n;\n' + s.slice(i)); return; }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${port}/game.html?dev&engine=3d&battles=cards&instinct&tutorial=skip`, { waitUntil: 'load', timeout: 300000 });
  await p.waitForFunction(() => typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'), null, { timeout: 300000, polling: 500 });
  const info = await p.evaluate((DRAFTS) => { try {
    window.requestAnimationFrame = function () { return 0; };
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay)) facilityPlayStart();
    facilityBlackoutSet(false); gameState.running = true; gfxLow = false; _fp.gfxSaved = 'high'; try { _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; } catch (e) {} if (typeof dialogueClear === 'function') dialogueClear();
    classPickerOpen = false; crystalMenuOpen = false; selectedUnits.clear();
    for (const q of ['reefTip', 'unitInfo']) { const n = document.getElementById(q); if (n) n.style.display = 'none'; }
    for (const id of DRAFTS) EVOLUTIONS[id] = Object.assign({}, EVOLUTIONS.coralcrab, { id, name: id.toUpperCase() + ' (draft)' });
    actors = actors.filter(a => !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0;
    player.fpPath = null;
    const squad = [];
    for (const [el, form] of [['blossom', 'sundew'], ['blossom', DRAFTS[0]]]) { spawnFollowerAtCrystal(el); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0;
      f.element = el; f.role = 'camper'; f.evolved = form; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.health = f.maxHealth; f.currentWill = 999; squad.push(f); }
    player.x = player.targetX = player.visualX = player.x - 5; squad[0].x = player.x - 0.5; squad[0].y = player.y + 1.8; squad[0].y = player.y + 0.9; squad[1].x = player.x + 1.6; squad[1].y = player.y + 1.8;
    partyTick();
    const foes = [];
    window.__sq = squad; window.__foes = foes;
    window.__hold = () => { for (const a of foes) { a.health = a.maxHealth; a.state = 'wander'; a.attackAnim = 0; } for (const f of squad) { f.health = f.maxHealth; f.currentWill = 999; f.state = 'idle'; f.attackAnim = 0; f._sigAt = undefined; } player.health = player.maxHealth; if (window.__p0) { squad[1].x = __p0[0] - 0.58; squad[1].y = __p0[1] - 1.41; squad[1].dirX = 1; squad[1].dirY = 0; } };
    render();
    const chose = 'none';
    return { ok: true, chose, state: VIEW3D.state, err: VIEW3D.error, squad: partyMembers().length };
  } catch (e) { return { ok: false, err: String(e && e.stack || e) }; } }, DRAFTS);
  console.log('setup', JSON.stringify(info));
  if (!info.ok) { console.log(errs.join('\n')); await b.close(); srv.close(); process.exit(1); }
  const step = n => p.evaluate(n => { VIEW3D.view.dry(true); for (let i = 0; i < n; i++) { __hold(); render(); } VIEW3D.view.dry(false); return { phase: 0 }; }, n);
  let st; for (let i = 0; i < 1; i++) st = await step(12);
  console.log('battle', JSON.stringify(st));
  await p.evaluate(() => { window.__p0 = [__sq[0].x, __sq[0].y]; });
  // the helpers for the close pictures
  await p.evaluate(() => { const V = VIEW3D.view, sc = V.core.scene;
    const isB = o => o.parent === sc && o.userData && (o.userData.body || o.userData.form || o.userData.inkGroup) && o.isGroup; window.__isB = isB;
    window.__solo = keep => sc.traverse(o => { if (isB(o)) { if (o.userData._was === undefined) o.userData._was = o.visible; o.visible = keep ? keep.includes(o) : o.userData._was; if (!keep) delete o.userData._was; } });
    window.__holderOf = a => { let best = null, bd = 0.6; sc.traverse(o => { if (isB(o) && o.visible) { const d = Math.hypot(o.position.x - a.x, o.position.z - a.y); if (d < bd) { bd = d; best = o; } } }); return best; };
    const cv = document.getElementById('view3dCanvas'); window.__cam = new THREE.PerspectiveCamera(30, cv.clientWidth / cv.clientHeight, 0.05, 200);
    window.__look = (cx, cy, cz, dist, elev, az) => { const cam = __cam; cam.aspect = cv.clientWidth / cv.clientHeight; cam.updateProjectionMatrix();
      cam.position.set(cx + Math.cos(az) * Math.cos(elev) * dist, cy + Math.sin(elev) * dist, cz + Math.sin(az) * Math.cos(elev) * dist); cam.up.set(0, 1, 0);
      cam.lookAt(new THREE.Vector3(cx, cy, cz)); cam.updateMatrixWorld(); V.core.aimLight(cx, cz, 14); V.core.draw(cam); };
    window.__hideHud = () => { canvas.style.visibility = 'hidden'; const cv0 = document.getElementById('view3dCanvas'); for (const el of document.querySelectorAll('body *')) if (el !== cv0 && !el.contains(cv0)) el.style.visibility = 'hidden'; };
    window.__showHud = () => { canvas.style.visibility = ''; for (const el of document.querySelectorAll('body *')) el.style.visibility = ''; };
    // one body alone, turned to face +X, its form posed, photographed
    window.__shot = (which, t, act, dist, elev, az, cy, cx, P) => { __solo(null); const h = __holderOf(__sq[which]); if (!h) return false; __solo([h]); const r0 = h.rotation.y; h.rotation.y = 0;
      try { h.userData.form.B.update(t, act, P); } catch (e) {} __look(h.position.x + (cx || 0), h.position.y + cy, h.position.z, dist, elev, az); h.rotation.y = r0; return true; };
  });
  const cv = await p.$('#view3dCanvas');
  let ref = false;
  for (const id of DRAFTS) {
    const r = await p.evaluate(id => { __sq[1].evolved = id; VIEW3D.view.dry(true); for (let i = 0; i < 6; i++) { __hold(); render(); } VIEW3D.view.dry(false); __hold(); render();
      const V = VIEW3D.view, h0 = __holderOf(__sq[0]), h1 = __holderOf(__sq[1]); if (!h0 || !h1) return { ok: false, h0: !!h0, h1: !!h1, has: __sq.map(f => V.has(f)), err: VIEW3D.error };
      const bb = h => { const B = new THREE.Box3().setFromObject(h), s = B.getSize(new THREE.Vector3()); return [+s.x.toFixed(3), +s.y.toFixed(3), +s.z.toFixed(3)]; };
      return { ok: true, quill: bb(h0), draft: bb(h1), tris: V.stats.tris }; }, id);
    console.log(id, JSON.stringify(r));
    if (!r.ok) continue;
    await p.screenshot({ path: path.join(OUT, id + '-battle.png') });
    await p.evaluate(() => { __hideHud(); __hold(); render(); });
    await cv.screenshot({ path: path.join(OUT, id + '-battlecam.png') });   // the battle camera's own frame, nothing over it
    if (!process.env.GROUP) for (const [name, t, act, dist, elev, az, cy, cx, P] of SHOTS.concat(EXTRA[id.split('_')[0]] || [])) {
      const ok = await p.evaluate(a => __shot(1, a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]), [t, act, dist, elev, az, cy, cx || 0, P]);
      if (ok) await cv.screenshot({ path: path.join(OUT, id + '-' + name + '.png') });
    }
    if (process.env.ORBIT) for (let i = 0; i < 24; i++) { await p.evaluate(t => __shot(1, t, 0, 2.5, 0.42, 1.25, 0.42), i / 24 * 2 * Math.PI / 1.6); await cv.screenshot({ path: path.join(OUT, id + '-orbit-' + String(i).padStart(2, '0') + '.png') }); }   // (one loop of it alone at rest, from a little above)
    if (!ref) { const [, t, act, dist, elev, az, cy] = SHOTS[0]; if (await p.evaluate(a => __shot(0, a[0], a[1], a[2], a[3], a[4], a[5]), [t, act, dist, elev, az, cy])) { await cv.screenshot({ path: path.join(OUT, 'sundew-front.png') }); ref = true; } }
    await p.evaluate(() => { __solo(null); __showHud(); });
  }
  // the three together, and one loop of them at rest (frames for a moving picture)
  if (DRAFTS.length === 3) { const ok = await p.evaluate(D => { window.__p0 = null; __solo(null); spawnFollowerAtCrystal('blossom'); const n = followers[followers.length - 1]; n.returningToCrystal = false; n.spawnProtection = 0; n.element = 'blossom'; n.role = 'camper'; n._moltAt = -1e9; n.level = 20; _applyFollowerLevel(n, true); __sq.push(n);
      const X = __sq[1].x, Y = __sq[1].y, put = () => __sq.forEach((f, i) => { f.evolved = D[i]; f.dirX = 1; f.dirY = 0; f.x = X + [1.3, 0, -1.25][i]; f.y = Y; f.health = f.maxHealth; f.currentWill = 999; f.state = 'idle'; f.attackAnim = 0; });
      VIEW3D.view.dry(true); for (let i = 0; i < 10; i++) { put(); render(); } VIEW3D.view.dry(false); put(); render(); __hideHud(); const H = __sq.map(__holderOf); if (H.some(h => !h)) return 'missing ' + H.map(h => !!h); __solo(H);
      const PX = H[1].position.x + 0.5, PZ = H[1].position.z + 0.9; window.__group = (t, dist, el, az) => { H.forEach((h, i) => { h.position.x = PX + [-1.15, 0.02, 1.12][i]; h.position.z = PZ + [0, -0.15, -0.1][i]; h.rotation.y = [0.3, -0.12, -0.5][i]; h.updateMatrixWorld(true); h.userData.form.B.update(t, 0); }); __look(H[1].position.x + 0.1, H[1].position.y + 0.3, H[1].position.z, dist, el, az); }; return 'ok'; }, DRAFTS); console.log('group', ok);
    if (ok === 'ok') { await p.evaluate(() => __group(0.5, 5.4, 0.34, 1.52)); await cv.screenshot({ path: path.join(OUT, 'group.png') });
      for (let i = 0; i < (process.env.GROUP ? 0 : 24); i++) { await p.evaluate(t => __group(t, 5.4, 0.34, 1.52), i / 24 * 2 * Math.PI / 1.6); await cv.screenshot({ path: path.join(OUT, 'loop-' + String(i).padStart(2, '0') + '.png') }); } } }
  console.log('errors', JSON.stringify(errs.filter(e => !/GPU stall/.test(e)).slice(0, 8)));
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
