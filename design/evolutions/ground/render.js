// GROUND's three creatures, the look pictures' renderer (docs/GROUND-LINE.md). A design tool, not part of the game: no stamp or test runs it.
//   node design/evolutions/ground/render.js <out dir>
// Serves the repo as it is, with ground-drafts.js put into the served dist/view3d.js (the file on disk unchanged), starts a card battle in the Crystal Chamber with
// the Quillstone and a draft side by side (the draft drawn as a Brawler, its 2D stand-in the Quillstone's), and for each draft takes the battle camera's picture and
// close ones of it alone (front three-quarter, side, from above, its action pose), and the Quillstone alone from the same camera for size.
// Needs Playwright (/opt/node22/lib/node_modules/playwright) and Chromium's software WebGL. After design/evolutions/water/render.js.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const ROOT = path.join(__dirname, '..', '..', '..'), HERE = __dirname, OUT = path.resolve(process.argv[2] || path.join(HERE, 'raw'));
const DRAFTS = (process.argv[3] || 'groundB3,groundM2,groundT3a,groundT3b').split(',');
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const MARK = '/* view3d/gameview.js */';
// name, time, action (0 idle, 1 its attack pose), distance, elevation, azimuth (0: from the front), the height looked at (and, if given, how far ahead of its middle)
const SHOTS = [['front', 0.5, 0, 2.7, 0.3, 0.62, 0.4], ['side', 0.5, 0, 2.7, 0.16, 1.5, 0.4], ['above', 0.5, 0, 2.9, 0.95, 0.9, 0.22], ['act', 0.5, 1, 3.0, 0.2, 1.25, 0.4]];
const EXTRA = { groundB3: [['head', 0.5, 0, 1.45, -0.22, 0.22, 0.6, 0.33], ['mouth', 0.5, 0, 1.1, -0.38, 0.05, 0.56, 0.36]] };   // a draft's own close pictures (DUSTJAW's head, from low in front, looking into its mouth)
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'game.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  if (u === '/dist/view3d.js') { const s = fs.readFileSync(f, 'utf8'), i = s.indexOf(MARK); if (i < 0) throw new Error('no mark');
    r.writeHead(200, { 'content-type': MIME['.js'] }); r.end(s.slice(0, i) + '\n' + fs.readFileSync(path.join(HERE, 'ground-drafts.js'), 'utf8') + '\n;\n' + s.slice(i)); return; }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${port}/game.html?dev&cards&engine=3d&sharp=2`, { waitUntil: 'load', timeout: 300000 });
  await p.waitForFunction(() => typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'), null, { timeout: 300000, polling: 500 });
  const info = await p.evaluate((DRAFTS) => { try {
    window.requestAnimationFrame = function () { return 0; };
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay)) facilityPlayStart();
    facilityBlackoutSet(false); gameState.running = true; gfxLow = false; _fp.gfxSaved = 'high'; try { _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; } catch (e) {} if (typeof dialogueClear === 'function') dialogueClear();
    classPickerOpen = false; crystalMenuOpen = false; selectedUnits.clear();
    for (const q of ['reefTip', 'unitInfo']) { const n = document.getElementById(q); if (n) n.style.display = 'none'; }
    for (const id of DRAFTS) { const d = Object.assign({}, EVOLUTIONS.quillstone, { id, name: 'GROUND (draft)', element: 'ice', burst: false }); EVOLUTIONS[id] = d; }
    actors = actors.filter(a => !(a instanceof Predator) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0;
    const cells = partyRoomCells('crystal_chamber'), c = cells[Math.floor(cells.length * 0.5)];
    player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null;
    const squad = [];
    for (const [el, form] of [['fire', 'quillstone'], ['ice', DRAFTS[0]]]) { spawnFollowerAtCrystal(el); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0;
      f.element = el; f.role = 'brawler'; f.evolved = form; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.health = f.maxHealth; f.currentWill = 999; squad.push(f); }
    squad[0].x = player.x + 0.7; squad[0].y = player.y + 0.9; squad[1].x = player.x + 1.6; squad[1].y = player.y + 0.9;
    partyTick();
    const mk = (x, y) => { const e = spawnCreature({ species: 'ant', className: 'scout' }); const q = _fpNearestCellOpen(x, y); e.x = q[0]; e.y = q[1]; e.health = e.maxHealth = 9999; e.provoked = false; e.state = 'wander'; e.moveSpeed = e.baseMoveSpeed = 0; return e; };
    const foes = [mk(player.x + 3.4, player.y + 0.2), mk(player.x + 3.9, player.y + 1.3), mk(player.x + 3.7, player.y - 1)];
    window.__sq = squad; window.__foes = foes;
    window.__hold = () => { for (const a of foes) { a.health = a.maxHealth; a.state = 'wander'; a.attackAnim = 0; } for (const f of squad) { f.health = f.maxHealth; f.currentWill = 999; f.state = 'idle'; f.attackAnim = 0; f._sigAt = undefined; } player.health = player.maxHealth; if (window.__p0) { squad[1].x = __p0[0] - 0.58; squad[1].y = __p0[1] - 1.41; squad[1].dirX = 1; squad[1].dirY = 0; } };
    for (let i = 0; i < 4; i++) render();
    const chose = cardBattleChoose(foes[0]);
    return { ok: true, chose, state: VIEW3D.state, err: VIEW3D.error, squad: partyMembers().length };
  } catch (e) { return { ok: false, err: String(e && e.stack || e) }; } }, DRAFTS);
  console.log('setup', JSON.stringify(info));
  if (!info.ok) { console.log(errs.join('\n')); await b.close(); srv.close(); process.exit(1); }
  const step = n => p.evaluate(n => { for (let i = 0; i < n; i++) { __hold(); render(); } return { phase: cardBattlePhase() }; }, n);
  let st; for (let i = 0; i < 30; i++) st = await step(5);
  console.log('battle', JSON.stringify(st));
  await p.evaluate(() => { window.__p0 = [__sq[0].x, __sq[0].y]; for (let i = 0; i < 10; i++) { __hold(); render(); } });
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
    window.__shot = (which, t, act, dist, elev, az, cy, cx) => { __solo(null); const h = __holderOf(__sq[which]); if (!h) return false; __solo([h]); const r0 = h.rotation.y; h.rotation.y = 0;
      try { h.userData.form.B.update(t, act); } catch (e) {} __look(h.position.x + (cx || 0), h.position.y + cy, h.position.z, dist, elev, az); h.rotation.y = r0; return true; };
  });
  const cv = await p.$('#view3dCanvas');
  let ref = false;
  for (const id of DRAFTS) {
    const r = await p.evaluate(id => { __sq[1].evolved = id; for (let i = 0; i < 20; i++) { __hold(); render(); }
      const V = VIEW3D.view, h0 = __holderOf(__sq[0]), h1 = __holderOf(__sq[1]); if (!h0 || !h1) return { ok: false, h0: !!h0, h1: !!h1, has: __sq.map(f => V.has(f)), err: VIEW3D.error };
      const bb = h => { const B = new THREE.Box3().setFromObject(h), s = B.getSize(new THREE.Vector3()); return [+s.x.toFixed(3), +s.y.toFixed(3), +s.z.toFixed(3)]; };
      return { ok: true, quill: bb(h0), draft: bb(h1), tris: V.stats.tris }; }, id);
    console.log(id, JSON.stringify(r));
    if (!r.ok) continue;
    await p.screenshot({ path: path.join(OUT, id + '-battle.png') });
    await p.evaluate(() => { __hideHud(); __hold(); render(); });
    await cv.screenshot({ path: path.join(OUT, id + '-battlecam.png') });   // the battle camera's own frame, nothing over it
    for (const [name, t, act, dist, elev, az, cy, cx] of SHOTS.concat(EXTRA[id] || [])) {
      const ok = await p.evaluate(a => __shot(1, a[0], a[1], a[2], a[3], a[4], a[5], a[6]), [t, act, dist, elev, az, cy, cx || 0]);
      if (ok) await cv.screenshot({ path: path.join(OUT, id + '-' + name + '.png') });
    }
    if (!ref) { const [, t, act, dist, elev, az, cy] = SHOTS[0]; if (await p.evaluate(a => __shot(0, a[0], a[1], a[2], a[3], a[4], a[5]), [t, act, dist, elev, az, cy])) { await cv.screenshot({ path: path.join(OUT, 'quillstone-front.png') }); ref = true; } }
    await p.evaluate(() => { __solo(null); __showHud(); });
  }
  console.log('errors', JSON.stringify(errs.filter(e => !/GPU stall/.test(e)).slice(0, 8)));
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
