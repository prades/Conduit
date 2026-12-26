// THE UNIFORM BATTLE SCREEN (js/battleui.js; docs/UI-STYLE.md "The uniform battle screen"; the owner, 2026-12-25: "fitted little blocks [...] It needs to be the same size", then the drafts and "Start
// building it"). Built in steps behind ?uniform. STEP 1, in a real browser (no Chromium: it says so and passes): with ?uniform your followers' blocks are all one size, each lower one a step to the
// right, each with its energy meter (LOW / MEDIUM / HIGH by its own prices, no number), your tile holds the bank along its top edge and INSTINCT's meter along its bottom, DECK named once; every die
// face has a shorthand; without ?uniform nothing of it is on the page. STEP 2: the enemy's side top right in the same blocks, a small health bar over each enemy and no pins.
// THE LOG told as entries easier to read, a resisted or weak hit kept on its line.
// STEP 4: FORFEIT and END TURN as emblems that ask; END TURN the whole button once every move is made.
// STEP 3: BATTLE LOG one block with a pop-out of its last entries, the turn's bar of the same module; no camera button on the screen, the arrow keys turn and zoom.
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
  var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(true); _simStep(false); } }, show = function () { _cf.key = ''; if (typeof _cbRefresh === 'function') _cbRefresh(); step(2); cardBattleScreen(); };   /* (a step with no picture, tests/view3ddry.js; the screen then made as a frame makes it) */
  var done = function () { o.errs = window.__errs; var p = document.createElement('pre'); p.id = '__un'; p.textContent = JSON.stringify(o); document.body.appendChild(p); };
  try { `;
const TAIL = ` } catch (e) { o.threw = String(e && e.stack || e); done(); }
})(0);`;
const BATTLE = `if (typeof dialogueClear === 'function') dialogueClear(); gameState.running = true; ['fire', 'ice', 'core'].forEach(function (e) { energyAdd(e, 3); }); followers.slice(0, 3).forEach(function (f, i) { energyEvolve(f, ['fire', 'ice', 'core'][i]); });
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan, #cbScreen #cbBank, #cbScreen #cbFan .cf-chip { transition: none !important; } #cbScreen .un-pop { animation: none !important; } #cbScreen #cbEnd { transition: none !important; }'; document.head.appendChild(calm);   /* (where a thing stands, not where it is easing to) */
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
        var FB = QA('#cbFan .un-col > .un-foe'), rob = Q('#cbFan .un-col > .un-rob'), I = cardFanRobot() || {};
        o.foe = { n: FB.length, alive: _cb.foes.filter(_cbFoeOk).length, sizes: FB.map(function (c) { return box(c).slice(2).join('x'); }), lefts: (rob ? [rob] : []).concat(FB).map(function (c) { return box(c)[0]; }), right: FB.length ? innerWidth - (box(FB[FB.length - 1])[0] + 228) : -1, rob: rob ? box(rob).slice(2).join('x') : '',
          old: QA('#cbFan .cf-rob').length, pins: cardBattlePins(), pinN: _cbPin.size, names: I.name + '|' + (rob ? rob.querySelector('.un-nm').textContent : ''), forms: (rob ? rob.querySelectorAll('.un-segs b.on').length : -1) + '|' + I.forms, counts: rob ? QA('#cbFan .un-rob .un-chipx b').map(function (b) { return b.textContent; }).join() + '|' + I.hand + ',' + I.deck : '',
          parts: FB.map(function (c) { return ['.un-hex canvas', '.un-nm', '.un-hp.foe u', '.un-em', '.un-g'].map(function (q) { return c.querySelector(q) ? 1 : 0; }).join(''); }), cap: rob && rob.querySelector('.un-cap') ? rob.querySelector('.un-cap').textContent : '', left: I.left };
        var F0 = _cb.foes.filter(_cbFoeOk)[0], fc = _cfCubs(F0, 0), lvOf = function () { show(); var e = Q('#cbFan .un-col > .un-foe .un-em'); return e ? e.getAttribute('data-lv') + ':' + e.querySelector('span').textContent : ''; }; o.foe.lv = [lvOf()]; for (var q = 0; q < fc.sec; q++) circuitEnergyGive(F0, F0.element, 1); o.foe.lv.push(lvOf()); o.foe.sec = fc.sec;
        F0.health = Math.round(F0.maxHealth / 2); show(); o.foe.hp = Q('#cbFan .un-col > .un-foe .un-hp u').style.width; if (V && V.dry) V.dry(false); _simStep(true); o.foe.drawn = true;   /* (a frame drawn: the small bars over their heads, js/battleui.js uniHeadBar) */
        _cb.log.length = 0; _cb.log.push({ kind: 'you', text: _cbLogName(_cbSquad()[0]) + ' \u00b7 BLOCKS' }); o.actor = _cbLogName(_cbSquad()[0]); _cb.log.push({ kind: 'you', text: 'ONE' }, { kind: 'foe', text: 'TWO' }, { kind: 'tactic', text: 'THREE' }, { kind: 'you', text: 'FOUR' }, { kind: 'foe', text: 'FIVE' }, { kind: 'you', text: 'SIX' }, { kind: 'foe', text: 'SEVEN' }); show();
        var P = Q('#cbScreen .cb-peek'), cam = QA('#cbScreen .cb-cam button'), T = Q('#cbScreen .cb-turn'), vis = function (e) { return !!e && getComputedStyle(e).display !== 'none'; };
        o.top = { log: box(P), head: P.querySelector('.cb-peekh').textContent, shown: QA('#cbScreen .cb-peek .cb-ll').filter(vis).map(function (e) { return e.textContent; }).join(), cam: cam.filter(function (b) { return b.offsetWidth > 0; }).length, round: (view3dDrawButtons(), _V3BTN.shown), turn: box(T).slice(2).join('x'), tab: vis(Q('#cbScreen .cb-logtab')) };
        var key = function (k) { window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }, t0 = VIEW3D.turn, z0 = VIEW3D.zoom; o.keys = []; key('ArrowLeft'); o.keys.push((VIEW3D.turn - t0 + 4) % 4); key('ArrowRight'); o.keys.push((VIEW3D.turn - t0 + 4) % 4); key('ArrowUp'); o.keys.push(VIEW3D.zoom > z0); key('ArrowDown'); key('ArrowDown'); o.keys.push(VIEW3D.zoom < z0); VIEW3D.zoom = z0;
        P.click(); var pop = Q('#cbScreen .un-pop'); o.top.open = uniPopOpen(); o.top.pop = pop ? box(pop).slice(2).join('x') + '|' + box(pop)[1] : ''; o.top.lines = QA('#cbScreen .un-pop .ul-sy').map(function (e) { return e.textContent; }).join();
        _cb.log.push({ kind: 'you', text: 'EIGHT' }); show(); o.top.follows = QA('#cbScreen .un-pop .ul-sy').map(function (e) { return e.textContent; }).join();
        P.click(); o.top.shut = uniPopOpen() + '|' + QA('#cbScreen .un-pop').length; P.click(); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); o.top.away = uniPopOpen() + '|' + QA('#cbScreen .un-pop').length;
        P.click(); Q('#cbScreen .un-pop .un-popbtn').click(); show(); o.top.full = _cbLogFull + '|' + uniPopOpen(); o.top.head2 = [getComputedStyle(P).display !== 'none' && P.offsetWidth > 0, P.classList.contains('open'), (P.querySelector('.cb-peekh') || {}).textContent, box(Q('#cbScreen .cb-logfull'))[1], getComputedStyle(Q('#cbScreen .cb-logfull h4')).display].join(); P.click(); show(); o.top.shut2 = _cbLogFull + '|' + P.classList.contains('open');
        var run = Q('#cbRun'), end = Q('#cbEnd'), keepRun = cardBattleRun, keepEnd = cardBattleEndTurn, calls = []; cardBattleRun = function () { calls.push('run'); }; cardBattleEndTurn = function () { calls.push('end'); };
        _cb.playing = false; show(); o.act = { boxes: [box(run).join('/'), box(end).join('/')], emb: [run, end].map(function (b) { return !!b.querySelector('.un-emb') && getComputedStyle(b.querySelector('.un-emb')).display !== 'none'; }).join(), endOn: !!end._on, left: uniMovesLeft().length, wide0: end.classList.contains('un-wide') };
        end.click(); var pa = Q('#cbScreen .un-pop'); o.act.ask = [uniPopOpen(), calls.join(), pa ? pa.querySelector('.un-askh').textContent : '', pa ? pa.querySelector('.un-askp').textContent : '', pa ? box(pa).slice(2).join('x') : ''].join('|'); Q('#cbScreen .un-pop .un-popbtn:not(.yes)').click(); o.act.no = uniPopOpen() + '|' + calls.join();
        end.click(); Q('#cbScreen .un-pop .un-popbtn.yes').click(); o.act.yes = uniPopOpen() + '|' + calls.join(); calls.length = 0;
        run.click(); var pr = Q('#cbScreen .un-pop'); o.act.askrun = [uniPopOpen(), calls.join(), pr ? pr.querySelector('.un-askh').textContent : '', pr ? pr.querySelector('.un-askp').textContent : ''].join('|'); Q('#cbScreen .un-pop .un-popbtn.yes').click(); o.act.runYes = uniPopOpen() + '|' + calls.join(); calls.length = 0;
        var keepLeft = uniMovesLeft; uniMovesLeft = function () { return []; }; show(); o.act.wide = [end.classList.contains('un-wide'), box(end).slice(2).join('x'), getComputedStyle(end.querySelector('.un-emb')).display].join(); end.click(); o.act.straight = uniPopOpen() + '|' + calls.join(); uniMovesLeft = keepLeft; cardBattleRun = keepRun; cardBattleEndTurn = keepEnd; show();
        var Y = _cbSquad(), EE = _cb.foes.filter(_cbFoeOk), nm = _cbLogName, fire = Y[0], wat = EE[0]; o.lg = { els: fire.element + '>' + wat.element };
        _cb.log.length = 0; for (var hh = 0; hh < 2; hh++) { EE[0].health = EE[0].maxHealth; Y[0].health = Y[0].maxHealth; } applyDamage(wat, 20, fire, null, false, false, DMG_HIT_MAIN); var h1 = _cb.log[_cb.log.length - 1]; o.lg.res = h1 ? [h1.kind, h1.el ? h1.el.name + ':' + h1.el.m : '', h1.tgt === wat].join() : '';
        step(3); applyDamage(fire, 20, wat, null, false, false, DMG_HIT_MAIN); var h2 = _cb.log[_cb.log.length - 1]; o.lg.weak = h2 ? [h2.kind, h2.el ? h2.el.name + ':' + h2.el.m : '', h2.bad].join() : '';
        _cb.log.length = 0; var hit = function (a, b, d, m) { var e = _cbLogAdd('', 'hit', Object.assign({ src: a, tgt: b, dmg: d, bad: Y.indexOf(b) >= 0 }, m || {})); e.text = nm(a) + ' \u2192 ' + nm(b) + ' \u2212' + d; };
        _cbLogAdd('ROUND 3', 'round'); _cbLogAdd(nm(Y[0]) + ' \u00b7 DICE LOOSE BRICK', 'you'); _cbLogAdd(nm(EE[0]) + ' \u00b7 DICE NEW COURSE', 'foe'); _cbLogAdd(nm(Y[0]) + ' \u00b7 EMBER SLASH', 'tactic'); hit(Y[0], EE[0], 12, { el: { name: 'FIRE', m: 0.7 } }); _cbLogAdd(nm(EE[0]) + ' \u00b7 BURNING', 'stfoe');
        _cbLogAdd(nm(EE[1]) + ' \u00b7 WAVE LASH', 'foe'); _cbLogAdd(nm(EE[1]) + ' \u2192 ' + nm(Y[1]) + ' \u00b7 MISSES (62%)', 'foe'); _cbLogAdd(nm(EE[0]) + ' \u00b7 BLOCKED BY ' + nm(Y[1]) + ' \u00b7 NO INSTINCT', 'foe'); _cbLogAdd('SUDS \u00b7 DISCARDS SPLASH \u00b7 NO USE FOR IT', 'foe');
        _cbLogAdd(nm(EE[2]) + ' \u00b7 TIDE RAM', 'foe'); hit(EE[2], Y[0], 19, { el: { name: 'WATER', m: 1.75 } }); _cbLogAdd('INSTINCT LV 3 \u00b7 +2 ENERGY TO YOUR BANK', 'you');
        var IT = uniLogItems(_cb.log); o.lg.kinds = IT.map(function (i) { return i.t; }).join(); var R1 = IT.filter(function (i) { return i.t === 'row'; }); o.lg.row = R1.map(function (r) { return [r.mine ? 'me' : 'fo', r.act, r.hits.map(function (h) { return (h.miss ? 'MISS' : h.blocked ? 'BLOCKED' : '-' + h.dmg) + (h.el ? '*' + h.el.m : ''); }).join('+'), r.notes.map(function (n) { return n[0] + ':' + n[1]; }).join('+')].join('/'); });
        cardBattleLogShow('full'); show(); var LF = Q('#cbScreen .cb-logfull'); o.lg.full = { on: LF.classList.contains('on'), left: box(LF)[0], rows: QA('#cbScreen .cb-logscroll .ul-row').length, rd: (Q('#cbScreen .cb-logscroll .ul-rd') || {}).textContent, chips: QA('#cbScreen .cb-logscroll .ul-top .ul-chip').map(function (c) { return c.textContent + ':' + c.className.replace('ul-chip ', ''); }).join(),
          res: (Q('#cbScreen .cb-logscroll .ul-li.res') || {}).textContent, weak: (Q('#cbScreen .cb-logscroll .ul-li.weak') || {}).textContent, sys: QA('#cbScreen .cb-logscroll .ul-sy').map(function (e) { return e.textContent; }).join('|'), first: (Q('#cbScreen .cb-logscroll .ul-row .ul-ac') || {}).textContent, pics: QA('#cbScreen .cb-logscroll .ul-row canvas').length, caps: QA('#cbScreen .cb-logscroll .cb-ll').length, foeBox: box(Q('#cbFan .un-col'))[0] };
        cardBattleLogShow('close'); show();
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

group('STEP 2: the enemy\'s side, top right (the owner: "Mirror my side"), and over an enemy in the fight "A small health bar only"');
check('the robot\'s tile and a block for each of its creatures, in place of its one card: every block 228 by 44 as yours, its tile 228 by 78, each lower one a step to the right, the last by the screen\'s right edge', () => {
    const E = U.foe; ok(E, 'none'); same(E.old, 0, 'the old card'); same(E.n, E.alive, 'a block a creature'); ok(E.n >= 2, 'creatures: ' + E.n); ok(E.sizes.every(z => z === '228x44'), 'sizes: ' + E.sizes); same(E.rob, '228x78', 'its tile');
    ok(E.lefts.every((x, i) => !i || x > E.lefts[i - 1]), 'the steps to the right: ' + E.lefts); ok(E.right >= 8 && E.right <= 40, 'from the right edge: ' + E.right); ok(E.parts.every(p => p === '11111'), 'a block\'s parts: ' + E.parts); });
check('the robot\'s tile says what its card said: its name, its forms standing as bars, HAND and DECK, what its deck still holds on its energy\'s strip', () => { const E = U.foe, n = E.names.split('|'), f = E.forms.split('|'), c = E.counts.split('|'); same(n[1], n[0], 'its name'); same(f[0], f[1], 'forms standing'); same(c[0], c[1], 'HAND, DECK'); same(E.cap, E.left + 'LEFT', 'its strip\'s end cap'); });
check('an enemy creature\'s block follows it: its energy\'s meter MEDIUM at its second attack\'s price, its health bar at half; no pins and no labels over the fight, and a frame draws', () => {
    const E = U.foe; same(E.lv[0], '0:LOW ENERGY', 'with none'); ok(E.sec >= 1, 'its price: ' + E.sec); same(E.lv[1], '1:MEDIUM ENERGY', 'at its second attack\'s price'); same(E.hp, '50%', 'its health bar'); same(E.pins, null, 'pins'); same(E.pinN, 0, 'pins kept'); same(E.drawn, true, 'a drawn frame'); });

group('STEP 3: BATTLE LOG one block and its pop-out, the turn\'s bar; the camera by the arrow keys');
check('BATTLE LOG is one block of the module, 228 by 44, named and showing its latest line only; the old button is gone (the owner: "One BATTLE LOG block"); the turn\'s bar the same size', () => {
    const T = U.top; ok(T, 'none'); same(T.log.slice(2).join('x'), '228x44', 'the log\'s block'); same(T.head, 'BATTLE LOG', 'its name'); same(T.shown.toUpperCase(), U.actor + ' \u00b7 BLOCKS', 'the line it shows: the last ACTION, not the seven notes after it (the owner: "Keep notes out of the BATTLE LOG line")'); ok(T.shown !== T.shown.toUpperCase(), 'in plain upper and lower case: ' + T.shown); same(T.tab, false, 'the BATTLE LOG button'); same(T.turn, '228x44', 'the turn\'s bar'); });
check('THE CAMERA (the owner, 2026-12-26: "let them move the camera and zoom in and out with the arrow keys, and then get rid of that those arrows on the screen"): no camera button on the screen, the page\'s nor the round ones; the arrow keys turn (left, right) and zoom (up in, down out)', () => {
    same(U.top.cam, 0, 'the page\'s buttons shown'); same(U.top.round, false, 'the round ones drawn'); same(U.keys.join(), '3,0,true,true', 'left, right, up, down'); });
check('a tap on the block pops the log out from under it (the owner: "they click it and automatically shows up pops out"): one size, its last entries, following the log; a tap on the block again, or anywhere else, puts it away; FULL LOG opens the whole log', () => {
    const T = U.top; same(T.open, 'log', 'open'); same(T.pop.split('|')[0], '296x180', 'its size'); ok(+T.pop.split('|')[1] > T.log[1] && +T.pop.split('|')[1] < T.log[1] + 44, 'hung from under its block, the block over its top edge: ' + T.pop); same(T.lines, 'Four,Five,Six,Seven', 'its last entries'); same(T.follows, 'Five,Six,Seven,Eight', 'after one more');
    same(T.shut, '|0', 'a tap on the block again'); same(T.away, '|0', 'a press elsewhere'); same(T.full, 'true|', 'FULL LOG');
    const H = T.head2.split(','); same(H.slice(0, 3).join(), 'true,true,BATTLE LOG', 'THE HEADLINER (the owner: "Make the battle log like a headliner of that whole card window"): the block stays over the whole log, its arrow turned'); ok(+H[3] > T.log[1] && +H[3] < T.log[1] + 44, 'the whole log hung from under it: ' + H[3]); same(H[4], 'none', 'the window\'s own heading'); same(T.shut2, 'false|false', 'a tap on the block closes the whole log'); });

group('STEP 4: FORFEIT and END TURN as emblems that ask');
check('two emblems side by side at the bottom right, one size (the owner: "condense those [...] to emblems"); END TURN an emblem while a follower still has a move', () => {
    const A = U.act; ok(A, 'none'); const r = A.boxes[0].split('/').map(Number), e = A.boxes[1].split('/').map(Number); same(r.slice(2).join('x'), '54x44', 'FORFEIT'); same(e.slice(2).join('x'), '54x44', 'END TURN'); same(r[1], e[1], 'in a row'); ok(e[0] > r[0], 'END TURN at the right'); same(A.emb, 'true,true', 'their drawings'); same(A.endOn, true, 'your planning'); ok(A.left > 0, 'moves to make: ' + A.left); same(A.wide0, false, 'not the whole button yet'); });
check('a tap asks in a small pop-out that says what happens (the owner: "a small pop out appears asking you if you want to are you sure and tell him what you\'re doing"): END TURN names who still has a move; no keeps playing, yes ends the turn', () => {
    const A = U.act, q = A.ask.split('|'); same(q[0], 'askend', 'open'); same(q[1], '', 'nothing done yet'); same(q[2], 'END YOUR TURN?', 'what it asks'); ok(/ still ha(s|ve) a move to make\.$/.test(q[3]) && q[3].length > 30, 'who: ' + q[3]); same(q[4], '262x112', 'its size'); same(A.no, '|', 'no'); same(A.yes, '|end', 'yes'); });
check('FORFEIT always asks, and says the robot wins by forfeit; its yes forfeits', () => { const A = U.act, q = A.askrun.split('|'); same(q[0], 'askrun', 'open'); same(q[1], '', 'nothing done yet'); same(q[2], 'FORFEIT THIS BATTLE?', 'what it asks'); ok(/^The battle ends at once and .+ wins by forfeit\.$/.test(q[3]), 'what happens: ' + q[3]); same(A.runYes, '|run', 'yes'); });
check('every move made: END TURN is the whole button, in words, and goes straight through (the owner: "If all the moves have been conducted, then the [END TURN] button should expand")', () => { const A = U.act; same(A.wide, 'true,166x44,none', 'the whole button'); same(A.straight, '|end', 'a tap ends the turn, no question'); });

group('THE LOG, EASIER TO READ (the owner, 2026-12-26: "I need to make that a lot easier to read"; of the drafts "C and a", of the blends "1")');
check('a hit whose elemental part met a resistance or a weakness is kept on its line of the log (the owner: "Doesn\'t the Hydra stone resist [...] I don\'t see anything about that"): fire on water x0.7, water on fire x1.75', () => {
    const G = U.lg; ok(G, 'none'); same(G.els, 'fire>water', 'the two'); same(G.res, 'hit,FIRE:0.7,true', 'fire on water'); same(G.weak, 'hit,WATER:1.75,true', 'water on fire'); });
check('the log\'s lines told as entries: a round a heading, the dice one note, A ROW A TURN with what it did to whom and its result, a status and a resisted or weak part under it, the game\'s own notes apart', () => {
    const G = U.lg; same(G.kinds, 'round,dice,row,row,row,sys,row,sys', 'the entries'); same(G.row[0], 'me/Ember Slash/-12*0.7/st:Burning', 'your attack, resisted, its status'); same(G.row[1], 'fo/Wave Lash/MISS/', 'a miss'); same(G.row[2], 'fo/Attack blocked/BLOCKED/note:No instinct', 'a block'); same(G.row[3], 'fo/Tide Ram/-19*1.75/', 'its attack, weak'); });
check('the whole log shown that way, in plain upper and lower case, a picture a row; damage dealt gold and damage taken red; and it opens on the left, clear of the enemy\'s side (the owner\'s arrow)', () => {
    const F = U.lg.full; same(F.on, true, 'open'); same(F.rows, 4, 'rows'); same(F.pics, 4, 'pictures'); same(F.caps, 0, 'the old lines'); same(F.rd, 'ROUND 3', 'the round'); same(F.chips, '\u221212:dmg,MISS:miss,BLOCKED:miss,\u221219:hurt', 'the results');
    same(F.res, 'Fire part resisted \u00b7 \u00d70.7', 'resisted'); same(F.weak, 'WEAK! Water part \u00b7 \u00d71.75', 'weak'); ok(/^Ember Slash on /.test(F.first), 'what it did to whom: ' + F.first); ok(/Suds \u00b7 Discards Splash \u00b7 no use for it/.test(F.sys) && /Instinct LV 3 \u00b7 \+2 energy to your bank/.test(F.sys) && /^Dice \u00b7 /.test(F.sys), 'the notes: ' + F.sys);
    ok(F.left < 60 && F.left + 330 < F.foeBox, 'on the left, clear of the enemy\'s column: ' + [F.left, F.foeBox]); });

group('WITHOUT ?uniform: nothing of it');
const N = realPage('dev&engine=3d&battles=cards&instinct&tutorial=skip', HEAD + BATTLE + ` (function () { o.uni = document.body.classList.contains('uni'); o.un = QA('#cbFan .un').length; o.cap = getComputedStyle(Q('#cbBank .cbk-cap') || document.body).display; o.on = uniformOn(); o.orbs = QA('#cbFan .cf-squad .cf-cub').length; o.rob = QA('#cbFan .cf-rob').length; o.col = QA('#cbFan .un-col').length; o.head = (Q('#cbScreen .cb-peekh') || {}).textContent || ''; o.tab = getComputedStyle(Q('#cbScreen .cb-logtab')).display !== 'none'; done(); })(); })();` + TAIL);
check('the players\' game as it was: no uniform class, no new plate, the shelf\'s cubbies there', () => { ok(N && !N.none, 'no page'); same(N.threw, undefined, 'threw'); same(N.on, false, 'uniformOn'); same(N.uni, false, 'body.uni'); same(N.un, 0, 'new plates'); ok(N.orbs > 0, 'the old cubbies: ' + N.orbs); same(N.rob, 1, 'the robot\'s card'); same(N.col, 0, 'the new column'); ok(N.head === 'LOG' || N.head === '', 'the log\'s peek: ' + N.head); same(N.tab, true, 'the BATTLE LOG button'); });

console.log('\n' + (failures ? failures + ' failing' : 'all passing')); failLoudExit(failures ? 1 : 0);
