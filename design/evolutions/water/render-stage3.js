// THE WATER LINE, STAGE 3: the owner's pictures (docs/WATER-LINE.md §13.4). A design tool, not part of the game: no stamp or test runs it.
//   node design/evolutions/water/render-stage3.js <out dir>
// Serves the repo as it is (the game's own dist/view3d.js), starts a card battle in the Crystal Chamber with the HYDRA STONE, the TIDESTRIDER and the DIVEPOD as the squad (set up as the test
// chamber sets up a water follower: js/testchamber.js) against three ants, and on each one's turn plays its cards in order (its second attack, its Ultimate, then its basic card), taking the battle
// camera's pictures as each plays, and of each ability as it shows (SOAKS ATTACKERS when an ant bites the Hydra Stone, RAIN DANCER when a soaked ant is shot, SONAR PING as a round begins):
// <form>-<what>-<n>.png, at deviceScaleFactor 2. The charge and cooldown by class are off (CARD_BATTLE.byClass), so each card plays the turn it is dropped; the enemies cannot die.
// Needs Playwright and Chromium's software WebGL.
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
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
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
    // one of yours onto a free hex next to an enemy (so a close card needs no walk first)
    window.__next = (u, t) => { const sl = _cb.slots && _cb.slots.get(t); if (!sl) return false; const o = _cbSq(u), H = cardHexRoom(), taken = new Set([..._cb.slots.entries()].filter(e => e[0] !== u).map(e => cardHexKey(e[1].x, e[1].y))), c = [];
      for (const [x, y] of cardHexNb(sl.x, sl.y)) { const k = cardHexKey(x, y); if (!taken.has(k) && H && H.keys.has(k) && facilitySeesFrom(x, y, sl.x, sl.y)) c.push([Math.hypot(x - o[0], y - o[1]), x, y]); }
      c.sort((p, q) => p[0] - q[0]); if (!c.length) return false; const [, x, y] = c[0]; _cb.slots.set(u, { x, y }); u.x = x; u.y = y; if (Number.isFinite(u.visualX)) { u.visualX = x; u.visualY = y; } return true; };
    const V = VIEW3D.view; window.__tick = (n, dry) => { for (let i = 0; i < n; i++) { foes.forEach(a => { a.health = a.maxHealth; }); squad.forEach(f => { f.health = f.maxHealth; f.currentWill = 999; }); player.health = player.maxHealth; if (V.dry) V.dry(!!dry || i < n - 1); render(); } if (V.dry) V.dry(false); };
    __tick(4); CARD_BATTLE.dealt = false; CARD_BATTLE.foeBlock.on = false; CARD_BATTLE.byClass = false;
    // each one's cards in order: its second attack, its Ultimate, then its basic card (twice: the Tidestrider's on a soaked ant shows RAIN DANCER)
    window.__plan = { hydrastone: ['ult', 'basic', 'move:whirlpool', 'basic'], tidestrider: ['ult', 'move:bolt_barrage', 'basic', 'basic'], divepod: ['move:pressure_jet', 'basic', 'ult', 'basic'] };
    const chose = cardBattleChoose(foes[0]);
    return { ok: true, chose, state: VIEW3D.state, err: VIEW3D.error, squad: partyMembers().length };
  } catch (e) { return { ok: false, err: String(e && e.stack || e) }; } });
  console.log('setup', JSON.stringify(info));
  if (!info.ok) { console.log(errs.join('\n')); await b.close(); srv.close(); process.exit(1); }
  // what to picture: an effect (or a shot) of the game's, by its type, its owner, and the ages at which to take it
  const WANT = [
    ['hydrastone', 'whirlpool', 'fx', 'whirlpool', [14, 40]], ['hydrastone', 'tidalwave', 'fx', 'tidalwave', [12, 22]], ['hydrastone', 'soaksattackers', 'fx', 'soakback', [6, 12]],
    ['tidestrider', 'boltbarrage', 'pr', 'barragebolt', [6, 14]], ['tidestrider', 'rainstorm', 'fx', 'rainstorm', [24, 60]], ['tidestrider', 'raindancer', 'fx', 'raindance', [4, 10]],
    ['divepod', 'pressurejet', 'fx', 'pressurejet', [9, 16]], ['divepod', 'bubbleflood', 'fx', 'bubbleflood', [20, 50]], ['divepod', 'sonarping', 'fx', 'sonarping', [10, 20]],
  ];
  const done = {}; for (const w of WANT) done[w[1]] = [];
  for (let g = 0; g < 9000 && WANT.some(w => done[w[1]].length < w[4].length); g++) {
    const st = await p.evaluate((WANT) => { __tick(1, true); let played = null;
      if (cardBattlePhase() === 'on' && cardBattleTurn() === 'you') { const cur = _cbCurrent();
        if (cur && cur !== player) { const L = __plan[cur.evolved] || [], c = L.length ? L.shift() : 'basic', t = __foes.find(a => !a.dead) || __foes[0]; cur.attackCooldown = 0;
          if (c === 'ult') cur.ultimateCharge = 100; if (cur.role !== 'sniper' && c === 'basic') __next(cur, t);   // (next to the enemy for a close basic card; the second attacks and Ultimates from where it stands)
          const k = c.split(':'); try { played = cardBattlePlay(cur, k[0], k[1] || null, k[0] === 'ult' ? (cur.evolved === 'hydrastone' ? t : null) : t) ? cur.evolved + ' ' + c : null; } catch (e) { played = 'ERR ' + e.message; }
          if (!played) { _cb.acted.add(cur); _cbAfterAct(frame); } }
        else if (cur === player) { _cb.youActed = true; _cbAfterAct(frame); } }
      const live = {};
      for (const [form, key, kind, type] of WANT) { const f = __sq.find(q => q.evolved === form);
        if (kind === 'fx') { const e = elementEffects.find(e => e.type === type && (e.by === f || e.on === f)); if (e) live[key] = (e.maxLife || 0) - e.life; }
        else { const q = followerProjectiles.find(q => q.kind === type && q.source === f); if (q) live[key] = q.frame || 0; } }
      return { played, live, round: _cb.round }; }, WANT);
    if (st.played) console.log('round', st.round, 'played', st.played);
    for (const w of WANT) { const key = w[1], age = st.live[key]; if (age === undefined) continue; const L = done[key]; if (L.length >= w[4].length) continue;
      if (age >= w[4][L.length]) { await p.evaluate(() => __tick(1, false)); const f = path.join(OUT, w[0] + '-' + key + '-' + L.length + '.png'); await p.screenshot({ path: f }); L.push(f); console.log(key, 'picture', L.length, 'age', age); } }
  }
  const bad = await p.evaluate(() => ({ bad: VIEW3D.view.attacks.bad(), err: VIEW3D.view.attacks.error(), state: VIEW3D.state }));
  console.log('attacks', JSON.stringify(bad));
  console.log('missing', JSON.stringify(WANT.filter(w => done[w[1]].length < w[4].length).map(w => w[1])));
  console.log('errors', JSON.stringify(errs.filter(e => !/GPU stall/.test(e)).slice(0, 8)));
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
