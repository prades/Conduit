// THE LONG PRESS IN THE PLAYERS' GAME, in a real browser with real pointer events (no Chromium: it says so and passes). The owner, 2026-12-27: "I'm able to position my followers, but whenever they're
// positioned, I can't recall them [...] whenever a follower is positioned, you can call them back? And then also, whenever you long press on a creature, it says info. Make sure that brings up a proper info
// page about the creature", "I shouldn't be able to position my creatures inside of a creature battle". A press finds the body the 3D view draws (js/input.js unitBodyDistance), a battle's camera included.
// What each ring offers, and the orders: tests/infodex.js.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT } = require('./domstub.js');
const { failLoud, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
function realPage(query, post) { const r = onePage(query, post); return r && r.none ? onePage(query, post) : r; }
function onePage(query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ring-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=400000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = ''; }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__ring"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}

if (!findChromium()) { console.log('\nno Chromium on this machine: the page checks are skipped (the suite passes)'); failLoudExit(0); }

const R = realPage('dev&engine=3d&battles=cards&instinct&tutorial=skip&uniform', `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'); if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var o = {}, V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(true); _simStep(false); } }, draw = function () { if (V && V.dry) V.dry(false); _simStep(true); };
  var done = function () { o.errs = window.__errs; var p = document.createElement('pre'); p.id = '__ring'; p.textContent = JSON.stringify(o); document.body.appendChild(p); };
  try {
    var ev = function (t, x, y, el) { var r = canvas.getBoundingClientRect(); (el || canvas).dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: r.left + x * r.width / canvas.width, clientY: r.top + y * r.height / canvas.height })); };
    var body = function (u) { var L = facilityLiftPx(u.x, u.y), a = V.screenNow(u.x, u.y, L), b = V.screenNow(u.x, u.y, L + V.top(u)); return [a[0] + (b[0] - a[0]) * 0.4, a[1] + (b[1] - a[1]) * 0.4]; };
    var ring = function () { return commandMode ? ringOptions().opts.map(function (q) { return q.at + ' ' + q.label; }).join() : 'none'; };
    var hold = function (q) { ev('pointerdown', q[0], q[1]); pressStartTime = -1e9; if (_cbPress) _cbPressLong(_cbPress); step(1); var r = ring(), w = commandEnemyTarget || commandFollowerTarget; ev('pointerup', q[0], q[1]); return [r, w]; };
    var tap = function (at) { var k = _radialK(), x = commandX + RING_AT[at][0] * 118 * k, y = commandY + RING_AT[at][1] * 78 * k; ev('pointerdown', x, y); ev('pointerup', x, y); };
    var page = function () { var e = document.getElementById('unitInfo'), w = e ? e.textContent.replace(/\\s+/g, ' ') : ''; if (e) unitInfoClose(); return [w, infoPanelOpen]; }, st = function () { return followers.map(function (f) { return unitStatus(f).text; }).join(); };
    var open = function () { var best = null, bd = 0; for (var x = 260; x < 900; x += 40) for (var y = 200; y < 460; y += 40) { var d = Math.min.apply(null, followers.concat(typeof _cb !== 'undefined' && _cb.foes || []).map(function (u) { return unitBodyDistance(u, x, y); })); if (d > bd) { bd = d; best = [x, y]; } } return best; };
    dialogueClear(); gameState.running = true; step(40); draw(); var h;
    h = hold(body(followers[1])); o.mine = [h[0], h[1] === followers[1]]; tap('right'); o.minePage = page();
    o.floor = hold(open())[0]; tap('down'); step(120); draw(); o.placed = st(); o.chips = Array.prototype.slice.call(document.querySelectorAll('#squadBar .sb-back')).map(function (b) { var r = b.getBoundingClientRect(), s = b.closest('.sb-slot').getBoundingClientRect(); return r.width > 90 && r.height >= 24 && r.left >= s.left && r.right <= s.right && r.bottom <= s.bottom; }).join();
    o.lv = document.querySelector('#squadBar .sb-sub').textContent; { var t = followers[0], w = [t.role, t.element, t.evolved]; t.role = 'camper'; t.element = 'core'; t.evolved = 'hammerslug'; t._abReady = 0; partyBarRender(true); var A = document.querySelector('#squadBar .sb-ab').getBoundingClientRect(), B = document.querySelector('#squadBar .sb-back').getBoundingClientRect(); o.beside = [document.querySelector('#squadBar .sb-ab').textContent.replace(/^\\S+ /, ''), A.width > 80, B.width > 80, A.right <= B.left + 1]; t.role = w[0]; t.element = w[1]; t.evolved = w[2]; partyBarRender(true); }
    document.querySelector('#squadBar .sb-back').click(); o.tile = st(); step(2); o.chipGone = getComputedStyle(document.querySelector('#squadBar .sb-back')).display;
    h = hold(body(followers[1])); o.one = [h[0], h[1] === followers[1]]; tap('down'); o.ringBack = st(); o.floorBack = hold(open())[0]; tap('up'); o.all = st();
    ['fire', 'ice', 'core'].forEach(function (e) { energyAdd(e, 3); }); followers.slice(0, 3).forEach(function (f, i) { energyEvolve(f, ['fire', 'ice', 'core'][i]); });
    CARD_BATTLE.diceShow = false; CARD_BATTLE.speedFast = Infinity; circuitChallenge(circuitRobots()[3].id, true); for (var i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) step(1);
    for (var j = 0; j < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); j++) { dialogueClear(); step(1); } dialogueClear(); o.battle = cardBattleActive() && _cb.turn.who === 'you'; step(60); draw(); draw();
    var foe = _cb.foes.filter(_cbFoeOk)[0], me = _cbSquad()[0]; o.names = [unitTypeLabel(foe), unitTypeLabel(me)];
    h = hold(body(foe)); o.foe = [h[0].replace(/left|right/, 'side'), h[1] === foe]; tap(ringOptions().opts[0].at); o.foePage = page(); draw();
    h = hold(body(me)); o.meIn = [h[0].replace(/left|right/, 'side'), h[1] === me]; tap(ringOptions().opts[0].at); o.mePage = page(); draw();
    o.floorIn = hold(open())[0]; issueMoveCommand({ x: player.x, y: player.y }); o.jobs = _cbSquad().filter(function (f) { return f.job; }).length; draw();
    _cb.sel = me; h = hold(body(foe)); o.picked = [h[0].replace(/left|right/, 'side'), h[1] === foe, _cb.sel === me]; done();
  } catch (e) { o.threw = String(e && e.stack || e); done(); }
})(0);`);

group('A LONG PRESS in the players\' game');
check('the page ran and threw nothing', () => { ok(R && !R.none, 'no page'); same(R.threw, undefined, 'threw'); same(R.errs.join(' / '), '', 'errors'); });
check('on your follower\'s body, where the 3D view draws it: INFO and ROSTER CARD (no RE-ROLL: the owner, 2026-12-27); INFO opens its page (its level, health, attacks), not the old panel', () => { same(R.mine.join(' | '), 'right INFO,up ROSTER CARD | true', 'the ring'); ok(/TECHNICIAN|BRAWLER|MAGE/.test(R.minePage[0]) && /OVERVIEW/.test(R.minePage[0]) && /HEALTH/.test(R.minePage[0]), 'its page: ' + R.minePage[0].slice(0, 120)); same(R.minePage[1], false, 'the old panel'); });
check('POSITION on the floor, and CALL BACK three ways: on a tile (a button inside it, a finger\'s size, gone after), on that follower\'s ring, on the floor\'s ring for all that still hold', () => {
    same(R.floor, 'down POSITION,right INFO', 'the floor\'s ring'); same(R.placed, 'HOLDING,HOLDING,HOLDING', 'POSITION'); same(R.chips, 'true,true,true', 'a CALL BACK on each tile'); ok(/^LV \d+$/.test(R.lv), 'the level alone beside it: ' + R.lv); ok(/^(SHIELD|\d+ S)$/.test(R.beside[0]) && R.beside.slice(1).join() === 'true,true,true', 'a utility\'s chip by its short name, not under CALL BACK: ' + R.beside.join()); same(R.tile, 'FOLLOWING,HOLDING,HOLDING', 'the tile\'s'); same(R.chipGone, 'none', 'the button after');
    same(R.one.join(' | '), 'right INFO,up ROSTER CARD,down CALL BACK | true', 'the ring of one that holds'); same(R.ringBack, 'FOLLOWING,FOLLOWING,HOLDING', 'its ring\'s'); same(R.floorBack, 'down POSITION,right INFO,up CALL BACK', 'the floor\'s ring while one holds'); same(R.all, 'FOLLOWING,FOLLOWING,FOLLOWING', 'the floor\'s');
});
check('IN A BATTLE: a robot\'s creature gives INFO, found under the battle\'s camera, and its page is said as the enemy\'s, with nothing that is only yours (its XP, EVOLVE, its stance)', () => { same(R.battle, true, 'fixture: no battle'); same(R.foe.join(' | '), 'side INFO | true', 'the ring'); ok(R.foePage[0].indexOf(R.names[0].toUpperCase()) >= 0 && /ENEMY/.test(R.foePage[0]) && /HEALTH/.test(R.foePage[0]), 'its page: ' + R.foePage[0].slice(0, 160)); ok(!/FOLLOWING YOU|EVOLVING|\bXP\b/.test(R.foePage[0]), 'what is only yours: ' + R.foePage[0]); });
check('...and yours too: INFO beside it, its page; nothing on the bare floor and no order to hold a place; with one of yours picked, a long press on an enemy is still its INFO, and yours stays picked', () => { same(R.meIn.join(' | '), 'side INFO | true', 'the ring'); ok(R.mePage[0].indexOf(R.names[1].toUpperCase()) >= 0 && !/ENEMY/.test(R.mePage[0].slice(0, 160)), 'its page: ' + R.mePage[0].slice(0, 160)); same(R.floorIn, 'none', 'the floor'); same(R.jobs, 0, 'orders'); same(R.picked.join(' | '), 'side INFO | true | true', 'with one picked'); });

console.log(failures ? `\n${failures} FAILING` : '\nall passing');
failLoudExit(failures ? 1 : 0);
