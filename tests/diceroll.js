// THE DICE, THROWN (js/diceroll.js; docs/DICE-CORE.md "The dice, thrown"; the owner, 2026-12-25: "I want an actual dice roll with each of the rolls [...] a 3D physical roll [...] a little pin, and it pulls
// out, pops up, and it shows what the effect is, and you could click through it [...] all at the same time"). In a sandbox: the roll in plain numbers, for every die: it lies flat on the floor with the
// face it rolled up and its picture upright, it is never under the floor nor off it at rest, it turns by the way it goes. In a real browser (no Chromium: it says so and passes): two dice thrown, what they
// rolled not told before they are down, a tap landing them, a card for each, one opened and stepped through, CONTINUE; a battle that goes on without it.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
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
function realPage(query, post, size) { const r = onePage(query, post, size); return r && r.none ? onePage(query, post, size) : r; }
function onePage(query, post, size) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dr-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=' + (size || '1180,820'), '--virtual-time-budget=400000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 300000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__dr"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}


const POST = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed'); if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var o = {}, Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, until = function (f, then, k) { k = k || 0; if (f() || k > 4000) return then(); setTimeout(function () { until(f, then, k + 1); }, 50); };
  var done = function () { o.errs = window.__errs; var p = document.createElement('pre'); p.id = '__dr'; p.textContent = JSON.stringify(o); document.body.appendChild(p); };
  var calm = document.createElement('style'); calm.textContent = '.dice-throw .dr-pop { transition: none !important; }'; document.head.appendChild(calm);   // (the cards measured as they settle: each grows in with a bounce, 0.3 s, up to 2% over its size, and on a busy machine one was measured in it, 2026-12-25)
  try { if (typeof dialogueClear === 'function') dialogueClear(); gameState.running = false;
    var f = testChamberMember({ element: 'toxic', role: 'brawler', evolved: 'seeper', level: 9 }, [player.x - 1, player.y + 1]), g = testChamberMember({ element: 'ice', role: 'camper', evolved: 'igloo', level: 9 }, [player.x + 1, player.y + 1]);
    _cbSquad = function () { return [f]; }; _cb.foes = [g]; _cb.phase = 'on'; _cb.playing = false; diceBattleBegin(3); var set = function (u, face) { diceStateOf(u).faces = [{ face: face, lv: 0, until: Infinity, bonus: false }]; return [u, face]; };
    f.diceLv = { bitestep: 2 }; DICE_THROW.wait = 1e9; o.on = diceRollShow([set(f, 'bitestep'), set(g, 'newcourse')], { now: true }); o.rolling = diceShowRolling() && document.body.classList.contains('dice-rolling'); o.hid = QA('.dr-tile.up').length;
    until(function () { return _dr && _dr.ready; }, function () { o.ready = !!(_dr && _dr.ready); o.dice = _dr && _dr.dice ? _dr.dice.map(function (q) { return diceCoreOf(q.it.u).faces[q.n]; }).join() : ''; if (_dr && !_dr.landed) Q('#diceThrow').click();
      until(function () { return QA('.dr-tile.up').length === 2 && _dr && _dr.still; }, function () { o.landed = !diceShowRolling() && !document.body.classList.contains('dice-rolling'); o.cv = !!Q('.dr-dice canvas'); var P = QA('.dr-pop'); o.cards = P.map(function (p) { return p.parentNode.className.replace('dr-tile ', '') + ':' + p.querySelector('.dr-lab').textContent + ':' + p.querySelector('.dr-note').textContent.length + ':' + p.querySelector('.dr-foot').textContent; });
        var r = P.map(function (p) { return p.getBoundingClientRect(); }), size = function (s) { return QA(s).map(function (e) { return e.offsetWidth !== undefined ? e.offsetWidth + 'x' + e.offsetHeight : ''; }   /* (its own size, not as it springs up) */); }; o.even = ['.dr-tile', '.dr-pop', '.dr-well', '.dr-pic', '.dr-note', '.dr-foot'].every(function (s) { var L = size(s); return L.length === 2 && L[0] === L[1]; }); o.drawn = QA('.dr-tile .dr-pic').map(function (c) { var d = c.getContext('2d').getImageData(0, 0, 256, 256).data, b = [256, 256, 0, 0]; for (var i = 3; i < d.length; i += 4) if (d[i] > 60) { var x = ((i - 3) / 4) % 256, y = Math.floor((i - 3) / 1024); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } var w = b[2] - b[0], h = b[3] - b[1]; return Math.abs(Math.max(w, h) - 220) < 10 && Math.abs(b[0] + w / 2 - 128) < 8 && Math.abs(b[1] + h / 2 - 128) < 8; }).join(); o.cut = QA('.dr-pop .dr-note').concat(QA('.dr-pop .dr-lab')).filter(function (e) { return e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1; }).map(function (e) { return e.textContent; }).join(); o.inside = r.every(function (b) { return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; }); o.apart = r[0].top > r[1].bottom || r[1].top > r[0].bottom || r[0].left > r[1].right || r[1].left > r[0].right;
        P[0].click(); o.big = Q('.dr-big .dr-lab') && Q('.dr-big .dr-lab').textContent; var nav = QA('.dr-nav button'); nav[1].click(); o.next = Q('.dr-big .dr-lab').textContent + QA('.dr-big').length; QA('.dr-nav button')[1].click(); o.round = Q('.dr-big .dr-lab').textContent; Q('#diceThrow').click(); o.back = !Q('.dr-big') && diceShowing(); Q('.dr-go').click(); o.gone = !diceShowing();
        diceRollShow([set(f, 'coil')], { now: true }); _cb.playing = true; until(function () { return !diceShowing(); }, function () { o.goesOn = !diceShowing(); _cb.playing = false; diceShowEnd(); o.letGo = _drStage === null; _diceLoadThree = function () { return new Promise(function () {}); }; DICE_THROW.wait = 100; diceRollShow([set(f, 'coil')], { now: true }); until(function () { return _dr && _dr.landed; }, function () { o.flat = !!Q('.dr-flat') && QA('.dr-pop').length; diceShowClose(); CARD_BATTLE.diceShow = false; o.off = diceRollShow([set(f, 'coil')]); done(); }); }); }); });
  } catch (e) { o.threw = String(e && e.stack || e).slice(0, 600); done(); }
})(0);`;

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run(`JSON.stringify(${s})`));
    group('THE ROLL, in plain numbers');
    check('every face of every die: at rest it is up and level, its picture upright to whoever looks, the die lying flat on the face under it (the d10\'s faces are bent a little: on two of its corners); through the roll no corner goes under the floor, it comes the whole way, and it turns as far as it goes', () => {
        const bad = J(`(function(){ const bad = []; for (const F of Object.keys(DICE_FAMILIES)) { const geo = _diceGeom(F); for (let k = 0; k < geo.f.length; k++) for (const way of [[0, 0, -1], [0.3, 0, 0.954]]) { const w = _drNorm(way), end = diceThrowAt(geo, k, w, 1), P = _drFace(geo, k), n = _drApply(end.q, P.n), up = _drApply(end.q, P.up), low = geo.v.map(v => _drApply(end.q, v)[1] + end.y), flat = low.filter(y => Math.abs(y) < 0.02).length;
            if (n[1] < 0.9999) bad.push(F + k + ' not up'); if (up[2] > -0.99) bad.push(F + k + ' picture turned ' + up.map(x => x.toFixed(2))); if (flat < (geo.v.length === 12 ? 2 : 3)) bad.push(F + k + ' not flat: ' + flat); if (end.left !== 0) bad.push(F + k + ' short');
            let last = Infinity; for (let t = 0; t <= 1.0001; t += 0.02) { const T = diceThrowAt(geo, k, w, t), y = Math.min(...geo.v.map(v => _drApply(T.q, v)[1] + T.y)); if (y < -1e-6) bad.push(F + k + ' under the floor at ' + t.toFixed(2)); if (T.left > last + 1e-9) bad.push(F + k + ' goes back'); last = T.left; }
            const a = diceThrowAt(geo, k, w, 0.60), b = diceThrowAt(geo, k, w, 0.605), dot = Math.min(1, Math.abs(a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3])), turned = 2 * Math.acos(dot), gone = a.left - b.left; if (Math.abs(turned - gone / DICE_THROW.roll) > gone * 0.4) bad.push(F + k + ' slides: ' + turned.toFixed(3) + ' for ' + gone.toFixed(3)); } } return bad.slice(0, 6); })()`);
        same(bad.join(' | '), '', 'the rolls');
    });
    check('the face shown is one of the die\'s that says what was rolled, any of them; no page that can draw it: nothing thrown, and the words over the follower as before', () => {
        const r = J(`(function(){ const F = ['a', 'b', 'b', 'c']; return { b: [0, 0.4, 0.6, 0.99].map(x => diceFaceAt(F, 'b', () => x)).join(), none: diceFaceAt(F, 'z'), on: diceShowOn(), show: diceRollShow([[{}, 'a']]) }; })()`);
        same(r.b, '1,1,2,2', 'any of its faces that match'); same(r.none, 0, 'none'); same(run(`(function(){ const N = 6, on = new Uint8Array(36); [7, 8, 13, 14, 20].forEach(i => { on[i] = 1; }); on[35] = 1; return _drBounds(on, N).join() + '|' + _drBounds(new Uint8Array(36), N); })()`), '1,1,3,4|null', 'the creature, not the bubble beside it'); same(r.on, false, 'in the sandbox'); same(r.show, false, 'nothing thrown');
    });
    check('ONE SIZE FOR ALL (the owner, 2026-12-25: "fitted little blocks of the screen [...] It needs to be the same size"): the same tile for one die and for six, theirs along the top, yours along the bottom, one side alone in the middle, all in the window and apart, on an old iPad either way up and a new one; every kind of die as wide as the others', () => {
        const r = J(`[[1024, 768], [820, 1180], [1180, 820], [768, 1024], [1366, 1024]].map(([W, H]) => { const L = [0, 1, 2].map(() => ({ mine: true })).concat([0, 1, 2].map(() => ({ mine: false }))), T = _drPlaces(L, W, H), one = [{ mine: true }], T1 = _drPlaces(one, W, H), b = L.map(i => [i.x - T.w / 2, i.top, i.x + T.w / 2, i.top + T.h]);
            b.forEach((q, n) => { q[0] = L[n].left; q[2] = L[n].left + T.w; }); return { same: JSON.stringify(T) === JSON.stringify(T1), rows: b[3][3] + 44 <= b[0][1], inside: b.every(q => q[0] >= 0 && q[1] >= 0 && q[2] <= W && q[3] <= H), apart: b[0][2] < b[1][0] && b[1][2] < b[2][0], die: T.px >= 44 && T.px * 2 < T.well, one: Math.abs(one[0].left + T.w / 2 - W / 2) < 1, pic: T.pic >= 88 && T.pic <= T.well - 16 && 10 + T.pic + 6 <= T.die - T.px && T.die + T.px + 6 <= T.w }; })`);
        r.forEach((q, i) => same(JSON.stringify(q), '{"same":true,"rows":true,"inside":true,"apart":true,"die":true,"one":true,"pic":true}', 'window ' + i));
        const w = J(`Object.keys(DICE_FAMILIES).map(F => { const g = _diceGeom(F), e = diceEven(g); return Math.max(...g.f.map((f, k) => { const q = diceRestTurn(g, k); return Math.max(...g.v.map(v => { const p = _drApply(q, v); return Math.hypot(p[0], p[2]) * e; })); })); })`); ok(w.every(x => Math.abs(x - 1) < 0.02), 'the dice\'s widths: ' + w.map(x => x.toFixed(2)));
    });
    check('THE WORDS FIT THEIR BOXES (the owner, 2027-01-02, of the tiles on a narrow screen: "adjust the text to where it fits inside those boxes"): once the sheet is on the page each line past its box is set smaller, never under its least size, a name still too long stands on two lines, and a narrow tile gives its words more width; the fit has a name of its own (the picture\'s fit kept its)', () => {
        const j = rd('js/diceroll.js'), g = rd('game.html');
        ok(/document\.body\.appendChild\(root\); _drWordsFit\(D\);/.test(j), 'called once the sheet is on the page'); same((j.match(/^function _drFit\(/gm) || []).length, 1, 'one function named _drFit'); same((j.match(/^function _drWordsFit\(/gm) || []).length, 1, 'one named _drWordsFit');
        const F = J('DICE_FIT'); ok(F.least['.dr-lab'] >= 9 && F.least['.dr-note'] >= 8 && F.least['.dr-who'] >= 8 && F.step > 0 && F.two >= 10 && F.narrow > 116 && F.narrow < 290, 'its sizes: ' + JSON.stringify(F));
        ok(/while \(px > DICE_FIT\.least\[sel\] && e\.scrollWidth > e\.clientWidth \+ 0\.5\)/.test(j) && /while \(px > DICE_FIT\.least\["\.dr-note"\] && n\.scrollHeight > n\.clientHeight \+ 0\.5\)/.test(j) && /lab\.style\.whiteSpace = "normal"/.test(j), 'one line by its width, the words by their height, a long name on two lines');
        ok(/\.dice-throw\.narrow \.dr-pop \{ padding: 8px 7px 7px 11px; \}/.test(g), 'a narrow tile\'s room'); ok(J('diceTile(390, 844).w') < F.narrow && J('diceTile(1180, 820).w') > F.narrow, 'a phone\'s tile is narrow, an iPad\'s is not');
    });
    group('ON THE PAGE');
    const P = realPage('?dev&tutorial=skip&battles=cards', POST, '1024,768');
    if (!P) console.log('  (no Chromium here: the page is not checked)');
    else check('two dice thrown together: not told before they are down; a tap lands them on what was rolled; a card for each, yours and theirs, in the window and apart, its level said; one opened large, stepped through and round, back, CONTINUE; when the battle plays on it goes; the battle over, its canvas let go; the 3D never coming, the die\'s icon instead; switched off, nothing', () => {
        if (P.none) throw new Error('the page said nothing'); same(P.threw, undefined, 'it threw'); same((P.errs || []).join(' | '), '', 'page errors'); same(P.on, true, 'thrown'); same(P.rolling, true, 'rolling'); same(P.hid, 0, 'no card yet'); same(P.ready, true, 'the dice made'); same(P.dice, 'bitestep,newcourse', 'the faces they stop on'); same(P.landed, true, 'down'); same(P.cv, true, 'drawn in 3D');
        ok(/^mine up:BITE, STEP BACK:\d\d+:AGGRESSION · LEVEL 2$/.test(P.cards[0]) && /^foe up:NEW COURSE:\d\d+:BRACE$/.test(P.cards[1]), 'the cards: ' + P.cards.join(' / ')); same(P.inside + ',' + P.apart, 'true,true', 'in the window, apart'); same(P.even, true, 'every block the same size on both (the owner: "It needs to be the same size")'); same(P.drawn, 'true,true', 'each one\'s creature in its tray, in the middle and as large as the other'); same(P.cut, '', 'words cut short'); same(P.big, 'BITE, STEP BACK', 'opened'); same(P.next, 'NEW COURSE1', 'the next, one at a time'); same(P.round, 'BITE, STEP BACK', 'round again'); same(P.back, true, 'back to them'); same(P.gone, true, 'CONTINUE');
        same(P.goesOn, true, 'the battle went on'); same(P.letGo, true, 'let go'); same(P.flat, 1, 'the 3D never came: its drawn icon and its card all the same'); same(P.off, false, 'switched off');
    });
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
