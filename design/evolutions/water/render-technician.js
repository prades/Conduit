// THE WATER TECHNICIAN's look, the pictures' renderer (docs/WATER-LINE.md). A design tool, not part of the game: no stamp or test runs it.
//   node design/evolutions/water/render-technician.js <out dir> [waterZ1]
// Serves the repo as it is, with submarine-technician.js put into the served dist/view3d.js (the file on disk unchanged), starts a card battle in the Crystal
// Chamber with the Hover Shell and the model side by side (drawn as a follower whose 2D stand-in is the Quillstone's, on the ice element: there is no water
// element), and takes the battle camera's picture and close views: <id>-front, <id>-side (the front to the right; the sheets show it mirrored, front left),
// and <id>-legs (low, from behind). Needs Playwright (/opt/node22/lib/node_modules/playwright) and Chromium's software WebGL.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const ROOT = path.join(__dirname, '..', '..', '..'), HERE = __dirname, OUT = path.resolve(process.argv[2] || path.join(HERE, 'raw')), DRAFTS = (process.argv[3] || 'waterZ1').split(','), FRAMES = +(process.argv[4] || 0);
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const MARK = '/* view3d/gameview.js */';
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'game.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  if (u === '/dist/view3d.js') { const s = fs.readFileSync(f, 'utf8'), i = s.indexOf(MARK); if (i < 0) throw new Error('no mark');
    r.writeHead(200, { 'content-type': MIME['.js'] }); r.end(s.slice(0, i) + '\n' + fs.readFileSync(path.join(HERE, 'submarine-technician.js'), 'utf8') + '\n;\n' + s.slice(i)); return; }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${port}/game.html?dev&cards&engine=3d&sharp=2`, { waitUntil: 'load', timeout: 300000 });
  await p.waitForFunction(() => typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'), null, { timeout: 240000 });
  const info = await p.evaluate((DRAFTS) => { try {
    window.requestAnimationFrame = function () { return 0; };
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay)) facilityPlayStart();
    facilityBlackoutSet(false); gameState.running = true; gfxLow = false; _fp.gfxSaved = 'high'; try { _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; } catch (e) {} if (typeof dialogueClear === 'function') dialogueClear();
    classPickerOpen = false; crystalMenuOpen = false; selectedUnits.clear();
    for (const q of ['reefTip', 'unitInfo']) { const n = document.getElementById(q); if (n) n.style.display = 'none'; }
    for (const id of DRAFTS) { const d = Object.assign({}, EVOLUTIONS.quillstone, { id, name: 'WATER TECHNICIAN (design)', element: 'ice', burst: false }); EVOLUTIONS[id] = d; }
    actors = actors.filter(a => !(a instanceof Predator) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0;
    const cells = partyRoomCells('crystal_chamber'), c = cells[Math.floor(cells.length * 0.5)];
    player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null;
    const squad = [];
    for (const [el, form] of [['electric', 'hovershell'], ['ice', DRAFTS[0]]]) { spawnFollowerAtCrystal(el); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0;
      f.element = el; f.role = 'camper'; f.evolved = form; f._moltAt = -1e9; f.level = 20; _applyFollowerLevel(f, true); f.health = f.maxHealth; f.currentWill = 999; squad.push(f); }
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
      cam.position.set(cx + Math.cos(az) * Math.cos(elev) * dist, cy + Math.sin(elev) * dist, cz + Math.sin(az) * Math.cos(elev) * dist); if (elev > 1.5) cam.up.set(0, 0, -1); else cam.up.set(0, 1, 0);
      cam.lookAt(new THREE.Vector3(cx, cy, cz)); cam.updateMatrixWorld(); V.core.aimLight(cx, cz, 14); V.core.draw(cam); };
    window.__hideHud = () => { canvas.style.visibility = 'hidden'; const cv0 = document.getElementById('view3dCanvas'); for (const el of document.querySelectorAll('body *')) if (el !== cv0 && !el.contains(cv0)) el.style.visibility = 'hidden'; };
    window.__showHud = () => { canvas.style.visibility = ''; for (const el of document.querySelectorAll('body *')) el.style.visibility = ''; };
  });
  const cv = await p.$('#view3dCanvas');
  for (const id of DRAFTS) {
    const r = await p.evaluate(id => { __sq[1].evolved = id; for (let i = 0; i < 20; i++) { __hold(); render(); }
      const V = VIEW3D.view, h0 = __holderOf(__sq[0]), h1 = __holderOf(__sq[1]); if (!h0 || !h1) return { ok: false, h0: !!h0, h1: !!h1, has: __sq.map(f => V.has(f)), pos: __sq.map(f => [f.x, f.y]), n: V.core.scene.children.filter(o => __isB(o) && o.visible).map(o => [o.position.x, o.position.z]) };
      const bb = h => { const B = new THREE.Box3().setFromObject(h), s = B.getSize(new THREE.Vector3()); return [+s.x.toFixed(3), +s.y.toFixed(3), +s.z.toFixed(3)]; };
      const cr = canvas.getBoundingClientRect(), k = cr.width / canvas.width, sp = (a, hp) => { const q = V.screenOf(a.x, a.y, hp); return [cr.left + q[0] * k, cr.top + q[1] * k]; };
      return { ok: true, quill: bb(h0), water: bb(h1), s0: sp(__sq[0], 0), s1: sp(__sq[1], 0), s0t: sp(__sq[0], 60), tris: V.stats.tris }; }, id);
    console.log(id, JSON.stringify(r));
    if (!r.ok) continue;
    fs.writeFileSync(path.join(OUT, id + '-battle.json'), JSON.stringify(r));
    await p.screenshot({ path: path.join(OUT, id + '-battle.png') });
    // close: the draft alone (3/4, above), and beside the Quillstone
    const shots = [['front', 'front', 2.8, 0.2, 0], ['side', 'side', 2.9, 0.16, 0], ['legs', 'legs', 2.8, 0.06, 0]];
    await p.evaluate(() => __hideHud());
    for (const [name, who, dist, elev, az] of shots) {
      await p.evaluate(([who, dist, elev, az]) => { __solo(null); const h0 = __holderOf(__sq[0]), h1 = __holderOf(__sq[1]);
        const keep = who === 'pair' ? [h0, h1] : [h1]; __solo(keep); const c = who === 'pair' ? [(h0.position.x + h1.position.x) / 2, h1.position.y + 0.22, (h0.position.z + h1.position.z) / 2] : [h1.position.x, h1.position.y + 0.42, h1.position.z];
        h1.userData.form.B.update(2.8, 0); const az2 = who === 'side' ? -h1.rotation.y + Math.PI : who === 'front' ? -h1.rotation.y + Math.PI - 1.2 : who === 'legs' ? -h1.rotation.y + Math.PI + 1.0 : who === 'rear' ? -h1.rotation.y + Math.PI + 0.75 : who === 'pair' ? Math.atan2(h1.position.z - h0.position.z, h1.position.x - h0.position.x) - Math.PI / 2 : az; __look(c[0], c[1], c[2], dist * 0.66, elev, az2); }, [who, dist, elev, az]);
      await cv.screenshot({ path: path.join(OUT, id + '-' + name + '.png') });
    }
    if (FRAMES) { fs.mkdirSync(path.join(OUT, id + '-spin'), { recursive: true });
      for (let i = 0; i < FRAMES; i++) {
        await p.evaluate(([i, N]) => { __solo(null); const h1 = __holderOf(__sq[1]); __solo([h1]); const P = Math.PI * 2 / 1.6, t = i / N * 2 * P; h1.userData.form.B.update(t, 0);
          __look(h1.position.x, h1.position.y + 0.14, h1.position.z, 1.5, 0.45, 0.75 + i / N * Math.PI * 2 * 0.5); }, [i, FRAMES]);
        await cv.screenshot({ path: path.join(OUT, id + '-spin', String(i).padStart(3, '0') + '.png'), scale: 'css' });
      } }
    await p.evaluate(() => { __solo(null); __showHud(); });
  }
  console.log('errors', JSON.stringify(errs.filter(e => !/GPU stall/.test(e)).slice(0, 8)));
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
