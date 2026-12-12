// FORMATIONS, THE GRID ON THE CARDS SHEET (js/battleformations.js; docs/FACILITY-CIRCUIT.md §0; the owner, 2026-12-05: "in the formations, you should be able to move the tiles around in a
// grid, and that's the way they will spawn inside of a battle"): in a real browser, a follower dragged from the list onto a hex is placed there, dragged onto a taken hex the two swap, dragged off
// the grid it comes off; a tap, then a tap on a hex, still places. Where the battle starts each one: tests/cardbattle.js (FORMATIONS, A GRID).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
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
// the game's page in a real browser at an old iPad's size (software WebGL), as tests/testchamber.js runs it; its result is a hidden block (a page that leaves none is run once more)
function realPage(query, post) { const r = onePage(query, post); return r && r.none ? onePage(query, post) : r; }
function onePage(query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fm-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1024,768', '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__tc"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}
const POST = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { start: typeof STARTUP !== 'undefined' ? STARTUP.state : 'none' };
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear();
    testChamberSquadSet([{ element: 'electric', role: 'sniper', evolved: true, level: 10 }, { element: 'fire', role: 'brawler', evolved: true, level: 10 }, { element: 'ice', role: 'camper', evolved: true, level: 10 }]);
    for (var i = 0; i < 20; i++) _simStep(false); formationReset(); var sq = _fmnSquad(); out.n = sq.length; out.inGame = formationsInGame();
    cardsOpen(); _cdTab = 'formations'; _cdFmnTab = 0; cardsRender(true); out.hexes = document.querySelectorAll('#cardsRoot .fm-hex[data-d]').length;
    var mid = function (el) { el.scrollIntoView({ block: 'center' }); var b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
    var ev = function (t, el, xy) { (el || window).dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, clientX: xy[0], clientY: xy[1], button: 0, isPrimary: true })); };
    var drag = function (from, to) { var A = mid(from), B = mid(to); ev('pointerdown', from, A); for (var i = 1; i <= 6; i++) ev('pointermove', null, [A[0] + (B[0] - A[0]) * i / 6, A[1] + (B[1] - A[1]) * i / 6]); ev('pointerup', null, B); };
    var hex = function (d, s) { return document.querySelector('#cardsRoot .fm-hex[data-d="' + d + '"][data-s="' + s + '"]'); }, card = function (f) { return document.querySelector('#cardsRoot .fm-card[data-uid="' + followerUid(f) + '"]'); };
    var at = function (f) { var c = formationSets[0].find(function (c) { return c.u === followerUid(f); }); return c ? c.d + ':' + c.s : '-'; };
    drag(card(sq[0]), hex(1, -1)); drag(card(sq[1]), hex(3, 1)); out.placed = at(sq[0]) + ',' + at(sq[1]);
    drag(hex(3, 1), hex(1, -1)); out.swap = at(sq[0]) + ',' + at(sq[1]);
    drag(hex(1, -1), card(sq[0])); out.off = at(sq[1]) + ',' + at(sq[0]); out.ghost = document.querySelectorAll('.fm-ghost').length;
    _fmnNoTap = 0; card(sq[2]).click(); hex(0, 0).click(); out.tapped = at(sq[2]);
    var h = hex(0, 0).getBoundingClientRect(), f = document.querySelector('#cardsRoot .fm-field').getBoundingClientRect(); out.inside = h.left >= f.left && h.right <= f.right && h.bottom <= f.bottom;
    out.label = card(sq[2]).querySelector('small').textContent;
    out.letters = Array.prototype.map.call(document.querySelectorAll('#cardsRoot .fm-hex.spot'), function (e) { return e.getAttribute('data-spot') + e.getAttribute('data-d') + ':' + e.getAttribute('data-s') + (e.querySelector('.fm-letter') ? '' : '?'); }).sort().join(',');
    // THE TEAM POSITION in the Command Center (2026-12-12): the top of the settings column; B for one off the formation puts it on B, and the one on B moves to a free spot
    cardsClose(); ccOpen('roster'); ccFocusSet(sq[1]); ccRender(); var dds = function () { return Array.prototype.map.call(document.querySelectorAll('#ccSide .cc-dd .cc-dd-k'), function (e) { return e.textContent; }); };
    out.ccDds = dds().join('|'); out.ccVal0 = document.querySelector('#ccSide .cc-dd .cc-dd-v').textContent;
    document.querySelector('#ccSide .cc-dd').click(); out.ccOpts = Array.prototype.map.call(document.querySelectorAll('#ccSide .cc-dd-list .cc-btn .cc-bl'), function (e) { return e.textContent; }).join(',');
    Array.prototype.find.call(document.querySelectorAll('#ccSide .cc-dd-list .cc-btn'), function (b) { return b.querySelector('.cc-bl').textContent === 'B'; }).click(); ccRender();
    out.ccPick = at(sq[0]) + ',' + at(sq[1]) + ',' + at(sq[2]); out.ccVal1 = document.querySelector('#ccSide .cc-dd .cc-dd-v').textContent; ccClose();
  } catch (e) { out.err = String(e && e.stack || e); }
  out.errs = window.__errs; var pre = document.createElement('pre'); pre.id = '__tc'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`;

group('FORMATIONS, THE GRID (a real browser, the test chamber, an old iPad\'s size)');
const r = realPage('testchamber&engine=3d&battles=cards&instinct', POST);
if (!r) console.log('  (no browser: skipped)');
else {
    check('the page ran', () => { ok(!r.err, r.err); same(r.n, 3, 'three in the squad'); same(r.inGame, true, 'formations on'); same((r.errs || []).length, 0, 'no error: ' + (r.errs || []).join(' | ')); });
    check('fifteen hexes, 5 deep and 3 across, inside the field', () => { same(r.hexes, 15, 'hexes'); same(r.inside, true, 'the front hex inside the field'); });
    check('dragged from the list onto a hex: placed there', () => same(r.placed, '1:-1,3:1', 'placed'));
    check('dragged onto a taken hex: the two swap', () => same(r.swap, '3:1,1:-1', 'swapped'));
    check('dragged off the grid (onto the list): it comes off; nothing left lifted', () => { same(r.off, '-,3:1', 'off'); same(r.ghost, 0, 'no ghost'); });
    check('a tap on a follower, then on a hex: placed; its row in the list says where, with its letter', () => { same(r.tapped, '0:0', 'tapped'); ok(/^[A-Z]+ · B · FRONT · MIDDLE/.test(r.label), 'its label (B: the free letter, A being the first one\'s): ' + r.label); });
    check('THE TEAM POSITIONS, A, B AND C (the owner, 2026-12-12: "You choose which position he is in the formation a b or c"): each spot a lettered hex; a follower dragged onto an empty hex takes its letter with it, or a free one; the two that swap hexes swap letters', () => {
        same(r.letters, 'A3:1,B0:0,C1:1', 'the lettered hexes (the first onto B; the second onto an empty hex took A there; the two swapped hexes and letters; the second came off; the third onto an empty hex took B, the free one, there)');
    });
    check('the Command Center: TEAM POSITION at the top of the settings column (the formation in use named), PLAY STYLE under it; B for one off the formation puts it on B, and the one there moves to the free spot', () => {
        same(r.ccDds.split('|').slice(0, 2).join('|'), 'TEAM POSITION · OFFENSIVE|PLAY STYLE', 'the column'); same(r.ccVal0, 'NONE', 'one off the formation'); same(r.ccOpts, 'A,B,C,NONE', 'the choices');
        same(r.ccPick, '3:1,0:0,1:1', 'the second (off the formation) on B, the third from B to C (the free one), the first on A as it was'); same(r.ccVal1, 'B · FRONT · MIDDLE', 'what it says after');
    });
}
console.log(failures ? '\n' + failures + ' FAILING' : '\nall passed');
process.exit(failures ? 1 : 0);
