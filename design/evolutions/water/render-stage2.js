// THE WATER LINE, STAGE 2: the owner's pictures (docs/WATER-LINE.md §13.3). A design tool, not part of the game: no stamp or test runs it.
//   node design/evolutions/water/render-stage2.js <out dir>
// Serves the repo as it is (the game's own dist/view3d.js, with the three water forms in it), starts a card battle in the Crystal Chamber with the HYDRA STONE, the TIDESTRIDER and the DIVEPOD as
// the squad (set up as the test chamber sets up a water follower: js/testchamber.js), and on each one's turn plays its basic card (its everyday attack) and takes the battle camera's picture as the
// attack plays: <id>-<n>.png, at deviceScaleFactor 2. Needs Playwright and Chromium's software WebGL.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const ROOT = path.join(__dirname, '..', '..', '..'), OUT = path.resolve(process.argv[2] || path.join(__dirname, 'raw-stage2'));
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u === '/' ? 'game.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); });
  if (process.env.DBG) await p.addInitScript(() => { window.__DBG = true; });
  await p.goto(`http://127.0.0.1:${port}/game.html?dev&cards&engine=3d&sharp=2`, { waitUntil: 'load', timeout: 300000 });
  await p.waitForFunction(() => typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'), null, { timeout: 240000 });
  const info = await p.evaluate(() => { try {
    window.requestAnimationFrame = function () { return 0; };
    if (!(typeof facilityPlay !== 'undefined' && facilityPlay)) facilityPlayStart();
    facilityBlackoutSet(false); gameState.running = true; gfxLow = false; _fp.gfxSaved = 'high'; try { _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; } catch (e) {} if (typeof dialogueClear === 'function') dialogueClear();
    classPickerOpen = false; crystalMenuOpen = false; selectedUnits.clear();
    actors = actors.filter(a => !(a instanceof Predator) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0;
    const cells = partyRoomCells('crystal_chamber'), c = cells[Math.floor(cells.length * 0.5)];
    player.x = player.targetX = player.visualX = c[0]; player.y = player.targetY = player.visualY = c[1]; player.fpPath = null;
    const squad = [];
    for (const [id, dx] of [['hydrastone', 0.6], ['tidestrider', 1.2], ['divepod', 1.8]]) { const D = EVOLUTIONS[id]; spawnFollowerAtCrystal(D.element, D.role); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 0;
      f.element = D.element; f.role = D.role; f.evolved = id; f._moltAt = -1e9; f.testChamber = true; f.level = 20; f.energy = ['water', 'water', 'water']; _applyFollowerLevel(f, true); f.health = f.maxHealth = 1e6; f.currentWill = 999; f.x = player.x + dx; f.y = player.y + 0.6; squad.push(f); }
    partyTick();
    const mk = (x, y) => { const e = spawnCreature({ species: 'ant', className: 'scout' }); const q = _fpNearestCellOpen(x, y); e.x = q[0]; e.y = q[1]; e.health = e.maxHealth = 1e6; e.provoked = false; e.state = 'wander'; return e; };
    const foes = [mk(player.x + 3, player.y + 0.2), mk(player.x + 3.6, player.y + 1.3), mk(player.x + 3.4, player.y - 1)];
    window.__sq = squad; window.__foes = foes;
    // (the Divepod onto a free hex next to its enemy, as tests/cardbattle.js __nextTo does: its walk in this room's battle kept stopping two hexes short, so the picture would never come)
    window.__next = (u, t) => { const sl = _cb.slots && _cb.slots.get(t); if (!sl) return false; const o = _cbSq(u), H = cardHexRoom(), taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== u).map(e => cardHexKey(e[1].x, e[1].y))), c = [];
      for (const [x, y] of cardHexNb(sl.x, sl.y)) { const k = cardHexKey(x, y); if (!taken.has(k) && H && H.keys.has(k) && facilitySeesFrom(x, y, sl.x, sl.y)) c.push([Math.hypot(x - o[0], y - o[1]), x, y]); }
      c.sort((p, q) => p[0] - q[0]); if (!c.length) return false; const [, x, y] = c[0]; _cb.slots.set(u, { x, y }); u.x = x; u.y = y; if (Number.isFinite(u.visualX)) { u.visualX = x; u.visualY = y; } return true; };
    if (window.__DBG) { window.__calls = []; const W = ELEMENT_ATTACKS.water, ph = W.physical; W.physical = function (a, t) { __calls.push('phys:' + a.evolved); return ph.apply(this, arguments); }; const fa = followerAttack; followerAttack = function (a, t) { __calls.push('fa:' + a.evolved + ':' + a.attackCooldown); return fa.apply(this, arguments); }; const ad = applyDamage; applyDamage = function (t, d, s, el, x, y, h) { if (s && s.isFollower) __calls.push('ad:' + (s.evolved) + ':' + el + ':' + (h && h.which)); return ad.apply(this, arguments); }; }
    const V = VIEW3D.view; window.__tick = (n, dry) => { for (let i = 0; i < n; i++) { foes.forEach(a => { a.health = a.maxHealth; }); squad.forEach(f => { f.health = f.maxHealth; f.currentWill = 999; }); player.health = player.maxHealth; if (V.dry) V.dry(!!dry || i < n - 1); render(); } if (V.dry) V.dry(false); };
    __tick(4); CARD_BATTLE.dealt = false; CARD_BATTLE.foeBlock.on = false;
    const chose = cardBattleChoose(foes[0]);
    return { ok: true, chose, state: VIEW3D.state, err: VIEW3D.error, squad: partyMembers().length, soakAt: Object.keys(PRIMARY_STATUS).filter(k => PRIMARY_STATUS[k] === 'soak') };
  } catch (e) { return { ok: false, err: String(e && e.stack || e) }; } });
  console.log('setup', JSON.stringify(info));
  if (!info.ok) { console.log(errs.join('\n')); await b.close(); srv.close(); process.exit(1); }
  // each one's turn: its basic card played on the first enemy (a turn out of reach is a walk, its card the next round); pictures as its attack's own look plays (its effect, or its shot in flight)
  const done = { hydrastone: [], tidestrider: [], divepod: [] }, at = {};
  for (let g = 0; g < (process.env.DBG ? 900 : 6000) && Object.values(done).some(l => l.length < 3); g++) {
    const st = await p.evaluate(() => { __tick(1, true); let played = null;
      if (cardBattlePhase() === 'on' && cardBattleTurn() === 'you') { const cur = _cbCurrent(); if (cur && !_cb.charge.has(cur)) { cur.attackCooldown = 0; if (cur.evolved === 'divepod') __next(cur, __foes.find(a => !a.dead) || __foes[0]); try { played = cardBattlePlay(cur, 'basic', null, __foes.find(a => !a.dead) || __foes[0]) ? (cur.evolved || 'you') : null; } catch (e) {} } }
      const live = {}; for (const e of elementEffects) { if (e.type === 'wavesplash' && e.by) live.hydrastone = e.maxLife - e.life; if (e.type === 'waterjet' && e.by) live.divepod = e.maxLife - e.life; }
      for (const q of followerProjectiles) if (q.kind === 'waterbolt') live.tidestrider = q.frame || 0;
      return { played, live }; });
    if (st.played) console.log('played', st.played, 'at', g, process.env.DBG ? JSON.stringify(await p.evaluate(() => { const T = _cb.turn; return { who: T && T.who, kind: T && T.kind, walk: T && T.walk && T.walk.length, can: !!(T && T.f && T.target && _cbCanHit(T.f, T.target, 'basic')), d: T && T.f && T.target && Math.hypot(T.f.x - T.target.x, T.f.y - T.target.y), ch: JSON.stringify([..._cb.charge.entries()].map(e => [e[0].evolved, e[1].left])), tsT: __sq[1]._shotTarget ? 1 : 0, tsW: __sq[1]._shotWind, tsCd: __sq[1].attackCooldown, sh: followerProjectiles.length, calls: (window.__calls || []).splice(0).slice(-6).join() }; })) : '');
    for (const id of Object.keys(st.live)) { if (done[id].length >= 3) continue; const age = st.live[id];
      if (age >= 3 + 5 * done[id].length) { await p.evaluate(() => __tick(1, false)); const f = path.join(OUT, id + '-' + done[id].length + '.png'); await p.screenshot({ path: f }); done[id].push(f); console.log(id, 'picture', done[id].length, 'age', age); } }
  }
  const bad = await p.evaluate(() => ({ bad: VIEW3D.view.attacks.bad(), err: VIEW3D.view.attacks.error(), state: VIEW3D.state }));
  console.log('attacks', JSON.stringify(bad));
  console.log('errors', JSON.stringify(errs.filter(e => !/GPU stall/.test(e)).slice(0, 8)));
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
