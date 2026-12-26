// THE UNIFORM BATTLE SCREEN (js/battleui.js; docs/UI-STYLE.md "The uniform battle screen"; the owner, 2026-12-25: "fitted little blocks [...] It needs to be the same size", then the drafts and "Start
// building it"). Built in steps behind ?uniform. STEP 1, in a real browser (no Chromium: it says so and passes): with ?uniform your followers' blocks are all one size, each lower one a step to the
// right, each with its energy meter (LOW / MEDIUM / HIGH by its own prices, no number), your tile holds the bank along its top edge and INSTINCT's meter along its bottom, DECK named once; every die
// face has a shorthand; without ?uniform nothing of it is on the page.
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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'un-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=400000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 1 << 28, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = ''; }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__un"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}
const HEAD = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'); if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var o = {}, Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, until = function (f, then, k) { k = k || 0; if (f() || k > 3000) return then(); setTimeout(function () { until(f, then, k + 1); }, 50); };
  var box = function (e) { var r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; };
  var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(true); _simStep(false); } }, show = function () { _cf.key = ''; step(2); cardBattleScreen(); };   /* (a step with no picture, tests/view3ddry.js; the screen then made as a frame makes it) */
  var done = function () { o.errs = window.__errs; var p = document.createElement('pre'); p.id = '__un'; p.textContent = JSON.stringify(o); document.body.appendChild(p); };
  try { `;
const TAIL = ` } catch (e) { o.threw = String(e && e.stack || e); done(); }
})(0);`;
const BATTLE = `if (typeof dialogueClear === 'function') dialogueClear(); gameState.running = true; ['fire', 'ice', 'core'].forEach(function (e) { energyAdd(e, 3); }); followers.slice(0, 3).forEach(function (f, i) { energyEvolve(f, ['fire', 'ice', 'core'][i]); });
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan, #cbScreen #cbBank, #cbScreen #cbFan .cf-chip { transition: none !important; }'; document.head.appendChild(calm);   /* (where a thing stands, not where it is easing to) */
    CARD_BATTLE.diceShow = false; CARD_BATTLE.speedFast = Infinity; circuitChallenge(circuitRobots()[3].id, true); for (var i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) step(1);
    for (var j = 0; j < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); j++) { dialogueClear(); step(1); } o.started = cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you'; dialogueClear(); show();
    (function () {`;

if (!findChromium()) { console.log('\nno Chromium on this machine: the page checks are skipped (the suite passes)'); failLoudExit(0); }

group('WITH ?uniform (docs/UI-STYLE.md, step 1): your tile and your followers\' blocks');
const U = realPage('dev&engine=3d&battles=cards&instinct&tutorial=skip&uniform', HEAD + BATTLE + `
      var S = _cbSquad(), costs = _cfCubs(S[0], 0); o.costs = [costs.sec, costs.ult]; o.lv = [];
      var meter = function () { show(); var e = QA('#cbFan .cf-squad .cf-chip.un:not(.un-you)')[0].querySelector('.un-em'); return e.getAttribute('data-lv') + ':' + e.querySelectorAll('b.on').length + ':' + e.querySelector('span').textContent; };
      o.lv.push(meter()); for (var i = 0; i < costs.ult; i++) { _cbEnMake(S[0], S[0].element); if (i + 1 === costs.sec || i + 1 === costs.ult) o.lv.push(meter()); }
      _cb.inst.level = 3; _cb.inst.ticks = 2; show();
      (function () { var C = QA('#cbFan .cf-squad .cf-chip'), F = C.filter(function (c) { return !c.classList.contains('un-you'); }), you = Q('#cbFan .cf-squad .cf-chip.un-you'), B = Q('#cbBank');
        o.uni = document.body.classList.contains('uni'); o.all = C.length && C.every(function (c) { return c.classList.contains('un'); }); o.sizes = F.map(function (c) { return box(c).slice(2).join('x'); }); o.lefts = C.map(function (c) { return box(c)[0]; }); o.tops = C.map(function (c) { return box(c)[1]; });
        o.you = you ? box(you) : null; o.bank = box(B); o.bankText = B.innerText.replace(/\\s+/g, ' ').trim(); o.cells = QA('#cbBank .cbk-orb').length + '+' + QA('#cbBank .cbk-slot').length; o.cap = B.querySelector('.cbk-cap') ? B.querySelector('.cbk-cap').textContent : ''; o.left = cardBattleBank().left;
        var I = you && you.querySelector('.un-inst'); o.inst = I ? I.querySelectorAll('b').length + ':' + I.getAttribute('data-lv') + ':' + I.querySelectorAll('u:not(.part)').length + ':' + I.querySelectorAll('u.part').length + ':' + I.querySelector('span').textContent : '';
        var D = cardBattleDeckState(); o.counts = you ? QA('#cbFan .un-you .un-chipx b').map(function (b) { return b.textContent; }).join() + '|' + D.handN + ',' + D.left : ''; o.deckWords = you ? (you.innerText.match(/DECK/g) || []).length + (B.innerText.match(/DECK/g) || []).length : -1;   /* (what is shown: the old hint is in the bank still, not drawn) */
        o.parts = F.map(function (c) { return ['.un-hex canvas', '.un-nm', '.un-hp u', '.un-em', '.un-g'].map(function (s) { return c.querySelector(s) ? 1 : 0; }).join(''); }); o.old = QA('#cbFan .cf-squad .cf-orb, #cbFan .cf-squad .cf-cub, #cbFan .cf-squad .cf-words').length;
        o.noShort = Object.keys(DICE_FACES).filter(function (k) { return !UNI_SHORT[k]; }).join(); o.hex = uniSoftHex(54, 50, 7).split(',').length; done(); })(); })();` + TAIL);
check('the page is the uniform one, and every plate of the shelf is made the new way; nothing threw', () => { ok(U && !U.none, 'no page'); same(U.threw, undefined, 'threw'); same((U.errs || []).join(' | '), '', 'errors'); same(U.started, true, 'the battle'); same(U.uni, true, 'body.uni'); same(U.all, true, 'every plate .un'); same(U.old, 0, 'the old plate\'s gems, cubbies or words on a block'); });
check('ONE SIZE (the owner: "It needs to be the same size"): every follower\'s block 228 by 44; each lower block a step to the right ("The other way"), 52 apart', () => {
    ok(U.sizes.length >= 3, 'followers: ' + U.sizes.length); ok(U.sizes.every(s => s === '228x44'), 'sizes: ' + U.sizes); const L = U.lefts.slice(1), T = U.tops.slice(1);
    ok(L.every((x, i) => !i || (x - L[i - 1] >= 6 && x - L[i - 1] <= 10)), 'the steps to the right: ' + L); ok(T.every((y, i) => !i || y - T[i - 1] === 52), 'the rows: ' + T); ok(U.lefts[1] > U.lefts[0], 'your tile left of the first block: ' + U.lefts);
    ok(U.parts.every(p => p === '11111'), 'a block\'s parts (picture, name, health, meter, glass): ' + U.parts); });
check('THE ENERGY METER (the owner: "a meter of five bars that has like low energy, medium energy and high energy [...] doesn\'t say exactly how much"): LOW with none, MEDIUM at its second attack\'s price, HIGH and all five bars at its Ultimate\'s; no number in it', () => {
    ok(U.costs[0] >= 1 && U.costs[1] > U.costs[0], 'its prices: ' + U.costs); same(U.lv[0], '0:0:LOW ENERGY', 'with none'); ok(/^1:\d:MEDIUM ENERGY$/.test(U.lv[1]), 'at its second attack\'s price: ' + U.lv[1]); same(U.lv[2], '2:5:HIGH ENERGY', 'at its Ultimate\'s'); });
check('YOUR TILE: the bank a strip along its top edge, inside its width and to its far right; a cell an energy or an empty place; "11 LEFT" its end cap and DECK named once (the owner: "deck\'s written twice"); HAND and DECK its counts', () => {
    ok(U.you, 'no tile'); same(U.you.slice(2).join('x'), '228x78', 'its size'); const [bx, by, bw, bh] = U.bank, [yx, yy, yw] = U.you;
    ok(by < yy && by + bh > yy, 'the strip across the top edge: ' + [by, bh, yy]); ok(bx > yx + 40 && bx + bw <= yx + yw + 2 && bx + bw >= yx + yw - 14, 'to the far right: ' + [bx, bw, yx, yw]);
    same(U.cap, U.left + 'LEFT', 'its end cap'); same(U.deckWords, 1, 'DECK written'); const c = U.counts.split('|'); same(c[0], c[1], 'HAND, DECK'); ok(/^\d+\+\d+$/.test(U.cells) && eval(U.cells) >= 1, 'cells: ' + U.cells); ok(!/DRAG|ENERGY/.test(U.bankText), 'the old hint: ' + U.bankText); });
check('INSTINCT (the owner: "a meter that stretches across the [...] entirety of the bottom of the tile and it gets turns a different color as it gets hotter", "spelled out across the bar"): six cells, a cell a level, the next part-filled by its ticks', () => { same(U.inst, '6:3:3:1:INSTINCT', 'at level 3 with 2 ticks'); });
check('every die face has a shorthand (PROVISIONAL, the agent\'s: to go through with the owner); a soft hexagon is drawn with six rounded corners', () => { same(U.noShort, '', 'faces without one'); same(U.hex, 36, 'its points'); });

group('WITHOUT ?uniform: nothing of it');
const N = realPage('dev&engine=3d&battles=cards&instinct&tutorial=skip', HEAD + BATTLE + ` (function () { o.uni = document.body.classList.contains('uni'); o.un = QA('#cbFan .un').length; o.cap = getComputedStyle(Q('#cbBank .cbk-cap') || document.body).display; o.on = uniformOn(); o.orbs = QA('#cbFan .cf-squad .cf-cub').length; done(); })(); })();` + TAIL);
check('the players\' game as it was: no uniform class, no new plate, the shelf\'s cubbies there', () => { ok(N && !N.none, 'no page'); same(N.threw, undefined, 'threw'); same(N.on, false, 'uniformOn'); same(N.uni, false, 'body.uni'); same(N.un, 0, 'new plates'); ok(N.orbs > 0, 'the old cubbies: ' + N.orbs); });

console.log('\n' + (failures ? failures + ' failing' : 'all passing')); failLoudExit(failures ? 1 : 0);
