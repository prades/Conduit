// A STATUS ON ITS TILE (js/battleui.js uniTxHTML, img/status/, design/battle/status-tiles/; docs/UI-STYLE.md; the owner, 2027-01-01: "textures on the [roster] tiles [...] they need to work together if you're like
// poisoned and frozen"): a picture for every status, how they stack; in a real browser the tiles of both sides as statuses come and go (no Chromium: it says so and passes).
const fs = require('fs'), os = require('os'), { execFileSync } = require('child_process'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js'), vm = require('vm');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { a = typeof a === 'object' ? JSON.stringify(a) : a; b = typeof b === 'object' ? JSON.stringify(b) : b; if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tx-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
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
  SOAKED.turnChance = 0;   /* (a SOAKED follower has a 1 in 4 chance to lose its turn, shown a moment before the turn is yours again: the rule is right, but it failed two checks below, one run in six) */
  var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(true); _simStep(false); } }, show = function () { _cf.key = ''; if (typeof _cbRefresh === 'function') _cbRefresh(); step(2); cardBattleScreen(); };   /* (a step with no picture, tests/view3ddry.js; the screen then made as a frame makes it) */
  var done = function () { o.errs = window.__errs; var p = document.createElement('pre'); p.id = '__un'; p.textContent = JSON.stringify(o); document.body.appendChild(p); };
  try { `;
const TAIL = ` } catch (e) { o.threw = String(e && e.stack || e); done(); }
})(0);`;
const BATTLE = `if (typeof dialogueClear === 'function') dialogueClear(); gameState.running = true; ['fire', 'ice', 'core'].forEach(function (e) { energyAdd(e, 3); }); followers.slice(0, 3).forEach(function (f, i) { energyEvolve(f, ['fire', 'ice', 'core'][i]); });
    var pace = function (S, a) { S.forEach(function (f, i) { var k = cardBattleSpeedOf(f) / f.baseMoveSpeed; f.baseMoveSpeed = f.moveSpeed = a[i] / k; }); };   /* (each one's speed in the round's order, its form's pace counted) */
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan, #cbScreen #cbBank, #cbScreen #cbFan .cf-chip, #cbScreen #cbFan .cf-card { transition: none !important; } #cbScreen .un-pop { animation: none !important; } #cbScreen #cbEnd { transition: none !important; }'; document.head.appendChild(calm);   /* (where a thing stands, not where it is easing to) */
    CARD_BATTLE.diceShow = false; CARD_BATTLE.speedFast = Infinity; circuitChallenge(circuitRobots()[3].id, true); for (var i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) step(1);
    for (var j = 0; j < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); j++) { dialogueClear(); step(1); } o.started = cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you'; pace(_cbSquad().slice(0, 3), [0.0255, 0.025, 0.0245]);   /* (the tiles stand by speed, 2026-12-27: the squad's own order here, not its personalities' draw) */ dialogueClear(); show();
    (function () {`;
async function main() {
    const ctx = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip')); for (const f of scriptOrder()) { try { vm.runInContext(rd(f), ctx, { filename: f }); } catch (e) {} } for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = c => vm.runInContext(c, ctx), J = c => JSON.parse(run('JSON.stringify(' + c + ')'));
    check('a picture for every status the bodies show, a second one for those that move, and the frozen slime; each with its fingerprint, 500 x 128, light', () => {
        const T = J('[UNI_TX.order, Object.keys(UNI_TX.two), STATUS_LOOKS, Object.keys(IMG_STATUS)]'); same(T[0].slice().sort(), T[2].slice().sort(), 'the statuses');
        const want = T[0].concat(T[1].map(x => x + '-2'), 'poisoned-iced').sort(); same(T[3].slice().sort(), want, 'the pictures'); let all = 0;
        for (const n of want) { const b = fs.readFileSync(path.join(ROOT, 'img/status/' + n + '.webp')); all += b.length; const i = b.indexOf('VP8X'); ok(i > 0, n + ': see-through'); same([1 + b.readUIntLE(i + 12, 3), 1 + b.readUIntLE(i + 15, 3)], [500, 128], n); } ok(all < 320000, all + ' bytes');
    });
    check('they stack in one order, whichever came first; slowed freezes the slime; none, nothing; only on the uniform screen', () => {
        const r = J(`(function () { const names = h => (h.match(/status\\/[a-z0-9-]+/g) || []).map(x => x.slice(7)).join(), g = o => names(uniTxHTML(Object.assign({}, o)));
            return [g({ poisoned: 9 }), g({ poisoned: 9, slowed: 9, slowFactor: 0.5 }), g({ poisoned: 9, slowed: 9, slowFactor: 1 }), g({ soaked: 9, burning: 9, asleep: 9, blinded: 9, poisoned: 9, slowed: 9, slowFactor: 0.5, glitched: 9, defenseShredded: 9, bleeding: 9, stunned: 9 }), uniTxHTML({}), uniTxHTML({ poisoned: 9, dead: true }), uniTxSig({ bleeding: 1, soaked: 1 })]; })()`);
        same(r.slice(0, 3), ['poisoned', 'poisoned-iced,slowed', 'poisoned'], 'the slime'); same(r[3], 'soaked,asleep,blinded,burning,poisoned-iced,slowed,glitched,shredded,bleeding,stunned', 'all ten'); same(r.slice(4), ['', '', 'soaked+bleeding'], 'the rest');
        same(run("(function () { const was = uniformOn; uniformOn = () => false; const s = uniTxSig({ poisoned: 9 }); uniformOn = was; return s; })()"), '', 'not on the screen before it');
    });
    check('a new one grows in once: a tile made again goes on where it was, one that ended and came back grows again', () => {
        const r = J(`(function () { const was = performance.now; let t = 1000; performance.now = () => t; const u = { burning: 9 }, d = () => (uniTxHTML(u).match(/class="(\\w+)"[^>]*delay:(-?\\d+)/) || []).slice(1).join(); const o = [d()]; t = 1200; o.push(d()); t = 1700; o.push(d()); u.burning = 0; uniTxHTML(u); u.burning = 9; o.push(d()); performance.now = was; return o; })()`);
        same(r, ['new,0', 'new,-200', 'a,-1700', 'new,0'], 'its class and its delay');
    });
    const r = realPage('engine=3d&battles=cards&instinct&uniform&tutorial=skip&dev', HEAD + BATTLE + `
        var set = function (u, L) { ['burning', 'poisoned', 'toxicWeakened', 'poisonUntil', 'soaked', 'stunned', 'slowed', 'asleep', 'glitched', 'defenseShredded', 'blinded', 'bleeding'].forEach(function (k) { u[k] = L.indexOf(k) >= 0 ? 9999 : 0; }); u.slowFactor = L.indexOf('slowed') >= 0 ? 0.5 : 1; };
        var you = function (i) { return Q('#cbFan .cf-chip.un[data-i="' + i + '"]'); }, foe = function () { return Q('#cbFan .un-col > .un-foe'); }, tx = function (e) { return e ? Array.prototype.map.call(e.querySelectorAll('.un-tx > b'), function (b) { return (b.style.backgroundImage.match(/status\\/([a-z0-9-]+)/) || [])[1]; }).join() : 'no tile'; };
        set(_cb.squad[0], []); set(_cb.squad[1], []); set(_cb.foes[0], []); cardBattleScreen(); o.nil = [tx(you(0)), tx(you(1)), tx(foe())];
        set(_cb.squad[0], ['poisoned', 'slowed']); set(_cb.squad[1], ['bleeding']); set(_cb.foes[0], ['slowed', 'burning']); cardBattleScreen(); o.on = [tx(you(0)), tx(you(1)), tx(foe())];
        var t = you(0), x = t.querySelector('.un-tx'), cs = getComputedStyle(x), a = t.getBoundingClientRect(), b = x.getBoundingClientRect(); o.z = [cs.zIndex, cs.pointerEvents, getComputedStyle(t.querySelector('.un-nm')).zIndex]; o.over = [a.left - b.left, a.top - b.top, b.right - a.right, b.bottom - a.bottom].map(Math.round); o.size = [Math.round(a.width), Math.round(a.height)];
        set(_cb.squad[0], ['poisoned']); set(_cb.foes[0], []); cardBattleScreen(); o.less = [tx(you(0)), tx(foe())]; set(_cb.squad[0], []); set(_cb.squad[1], []); cardBattleScreen(); o.off = [tx(you(0)), tx(you(1))];
        var n = Object.keys(IMG_STATUS), left = n.length; o.bad = []; n.forEach(function (k) { var im = new Image(); im.onload = function () { if (im.naturalWidth !== 500) o.bad.push(k); if (!--left) done(); }; im.onerror = function () { o.bad.push(k); if (!--left) done(); }; im.src = uniTxSrc(k); });
    })();
    ` + TAIL);
    if (!r) console.log('  (no Chromium here: the tiles themselves not checked)');
    else check('the tiles in a real battle, yours and theirs: made again as a status comes and goes, the textures past the tile\'s edges by what the pictures have, under its words; every picture loads; no error', () => {
        ok(!r.none && !r.threw && r.started, JSON.stringify(r).slice(0, 600)); same(r.nil, ['', '', ''], 'nothing on them'); same(r.on, ['poisoned-iced,slowed', 'bleeding', 'burning,slowed'], 'with statuses'); same(r.less, ['poisoned', ''], 'one gone'); same(r.off, ['', ''], 'all gone');
        same([r.z[0], r.z[1]], ['-1', 'none'], 'under the words, no tap of its own'); same(r.over, [17, 15, 10, 10], 'past its edges, as much bigger as the tiles (14, 12, 8, 8 at their first size; its size ' + r.size + ')'); same(r.bad, [], 'the pictures'); same(r.errs, [], 'errors');
    });
    console.log(failures ? failures + ' FAILING' : 'all passing'); failLoudExit(failures);
}
main().catch(failLoudCatch);
