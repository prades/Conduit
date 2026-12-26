// THE 3D VIEW'S GRAPHICS TAKEN AWAY, AND THE VIEW BUILT AGAIN (js/view3d.js _view3dLost; docs/VIEW-3D.md). The owner, 2026-12-25: "whenever I backed out of it, it crashed the game and it went back to
// the 2D". A browser short of graphics memory takes it back from the page; the view could never draw again and the game was the 2D one until the page was loaded again.
// Checked:
//   UNDER A MENU   (the sandbox) with the roster or the equip library over the world its picture is drawn one step in MENU_REST; with neither, every step; without the 3D view, every step
//   IN THE WORLD   (a real browser, the players' game) the graphics taken: the game holds (no step), a cover says so; then a new view on a new canvas, one canvas, the cover gone, the world drawn in 3D
//   IN A BATTLE    the same battle after: its phase, its turn, everyone's health and place, the stage's look; its lit hexes under the bodies again
//   IT CANNOT      if no view can be made again: the 2D game, going on, and a line that says to load the page again
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');
const { execFile } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const { failLoud, failLoudExit, failLoudCatch } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = []; try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
const PROBE = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) { var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  (async function () { var out = { state: VIEW3D.state }, sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var cover = function () { var c = document.getElementById('view3dBack'); return c ? c.textContent : null; }, until = async function (f, n) { for (var i = 0; i < n && !f(); i++) await sleep(50); return f(); };
    var lose = async function () { var cv = document.getElementById('view3dCanvas'), g = cv.getContext('webgl2') || cv.getContext('webgl'), o = { lost0: VIEW3D.lost }; g.getExtension('WEBGL_lose_context').loseContext(); o.went = await until(function () { return VIEW3D.state !== 'ready'; }, 200);
      o.state = VIEW3D.state; o.cover = cover(); o.away = view3dAway(); var f0 = frame; for (var i = 0; i < 5; i++) gameLoop(); o.held = frame === f0; o.back = await until(function () { return VIEW3D.state === 'ready' || VIEW3D.state === 'failed'; }, 1200);
      o.now = VIEW3D.state; o.err = VIEW3D.error; o.lost = VIEW3D.lost; o.cover2 = cover(); o.fresh = document.getElementById('view3dCanvas') !== cv; o.canvases = document.querySelectorAll('#view3dCanvas').length; return o; };
    /* (two frames: the shadows are drawn every second one, so one of the two has them) */
    var draw = function () { var W = VIEW3D.view, s0 = VIEW3D.shown, o = []; if (W && W.dry) W.dry(false); for (var i = 0; i < 2; i++) { render(); var q = W && W.core ? W.core.renderer.info.render : null; o.push(q ? q.calls + ' draws, ' + q.triangles + ' triangles' : ''); } return { shown: VIEW3D.shown - s0, showing: VIEW3D.showing, pic: o.sort().join(' and ') }; };
    try { if (typeof dialogueClear === 'function') dialogueClear(); out.w0 = draw(); out.world = await lose(); out.w1 = draw();
      var z = _fp.F.ramps.find(function (q) { return q.id === 'r_arena_bowl'; }).zone.bowl, mx = Math.round((z.x0 + z.x1) / 2), my = Math.round((z.y0 + z.y1) / 2);
      player.x = player.targetX = player.visualX = mx; player.y = player.targetY = player.visualY = my; player.fpPath = null; VIEW3D.view.dry(true); render(); CARD_BATTLE.on = true;
      var e = __foe(mx + 2, my, {}); e.health = e.maxHealth = 1e6; out.chose = cardBattleChoose(e); for (var j = 0; j < 400 && _cb.phase !== 'on'; j++) _simStep(false);
      var say = function () { var st = VIEW3D.view.stageInfo(); return JSON.stringify([_cb.phase, _cb.round, [..._cb.slots].map(function (s) { return [s[0].health, s[1].x, s[1].y]; }), st.look && st.look.room, st.look && st.look.label, st.rim]); };
      draw(); out.b0 = say(); out.battle = await lose(); out.bd = draw(); out.bf = { drawn: view3dBattleFloorDrawn() }; out.b1 = say();
      _view3dMake = function () { throw new Error('no WebGL here'); }; VIEW3D_BACK.waits = [20, 20, 20, 20]; floatingTexts.length = 0; out.never = await lose(); out.says = floatingTexts.map(function (t) { return t.text; }).filter(function (t) { return /RELOAD/.test(t); }).join();
      var f1 = frame; _simStep(true); out.goes = frame > f1; out.flat = VIEW3D.showing;
    } catch (e) { out.threw = String(e && e.stack || e).slice(0, 700); }
    out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__vl'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })(); })(0);`;
function page() {
    const bin = findChromium(); if (!bin) return Promise.resolve(null);
    const one = () => new Promise(done => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vl-')), file = path.join(dir, 'game.html');
        fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + FOE + '</script><script>' + PROBE + '</script></body>'));
        execFile(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + path.join(dir, 'p'), '--window-size=1024,768', '--virtual-time-budget=240000', '--dump-dom', 'file://' + file + '?tutorial=skip&engine=3d&battles=cards&instinct'], { encoding: 'utf8', timeout: 240000, maxBuffer: 64 * 1024 * 1024 }, (err, dom) => {
            try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
            const m = String(dom || '').match(/<pre id="__vl"[^>]*>([\s\S]*?)<\/pre>/); done(m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true }); }); });
    return one().then(r => r.none ? one() : r);
}

(async () => {
    group('UNDER A MENU: the world\'s picture rests');
    const sb = makeBrowserSandbox({}), context = vm.createContext(sb), run = s => vm.runInContext(s, context); for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    const drawn = n => run(`(function(){ let d = 0; for (let i = 0; i < ${n}; i++) if (!menuRests()) d++; return d; })()`);
    check('with the 3D view on: every step of the world is drawn; under the roster, or the equip library, one in MENU_REST, the first of them at once; every one again when it shuts', () => {
        run('VIEW3D.showing = true; ccOpenTab = null;'); same(drawn(24), 24, 'in the world'); run('ccOpenTab = "all"'); const k = run('MENU_REST'); ok(k >= 2, 'MENU_REST ' + k); same(run('menuRests()'), false, 'the first step'); same(drawn(k * 4 - 1), 3, 'the rest of four rounds');
        run('ccOpenTab = null'); same(drawn(6), 6, 'shut'); run('_cpOpen = {}'); const pick = run('cardPickIsOpen()'); if (pick) same(drawn(k * 4), 4, 'under the equip library'); run('_cpOpen = null'); ok(pick, 'the equip library does not say it is open');
    });
    check('without the 3D view nothing changes: every step is drawn, menu or not', () => { run('VIEW3D.showing = false; ccOpenTab = "all"'); same(drawn(24), 24, 'drawn'); run('ccOpenTab = null'); });

    group('THE GRAPHICS TAKEN AWAY (a real browser, the players\' game)');
    const P = await page();
    if (P === null) console.log('  --   no browser here: not checked');
    else {
        check('the page ran to its end, with no error of the page\'s', () => { ok(!P.none, 'the page gave nothing'); same(P.threw, undefined, 'it threw'); same(P.errs.join(' | '), '', 'errors'); same(P.state, 'ready', 'the view at the start'); });
        const back = (r, n) => { same(r.went, true, 'the loss was noticed'); same(r.state, 'lost', 'the state'); same(r.away, true, 'away'); same(r.cover, 'BRINGING THE PICTURE BACK', 'the cover'); same(r.held, true, 'the game holds'); same(r.now, 'ready', 'built again (' + r.err + ')'); same(r.lost, n, 'losses counted'); same(r.cover2, null, 'the cover after'); same(r.fresh, true, 'a new canvas'); same(r.canvases, 1, 'canvases'); };
        check('in the world: the game holds and a cover says so; then a new view on a new canvas, and the next picture is the 3D world as it was', () => { back(P.world, 1); same(P.w1.showing, true, 'shown in 3D'); same(P.w1.shown, 2, 'the pictures'); ok(/\d{4} triangles/.test(P.w0.pic), 'nothing drawn: ' + P.w0.pic); same(P.w1.pic, P.w0.pic, 'what is drawn'); });
        check('in a battle: the same battle after (its phase, round, everyone\'s health and hex, the stage\'s look), its lit hexes under the bodies again', () => { ok(P.chose, 'no battle'); ok(/^\["on"/.test(P.b0), 'the battle had not begun: ' + P.b0); back(P.battle, 2); same(P.b1, P.b0, 'the battle'); same(P.bd.shown, 2, 'the pictures'); same(P.bf.drawn, true, 'the battle\'s floor'); });
        check('if no view can be made again: the 2D game, going on, no cover, and a line to load the page again', () => { same(P.never.now, 'failed', 'the state'); same(P.never.cover2, null, 'the cover'); same(P.flat, false, 'still shown in 3D'); same(P.goes, true, 'the game goes on'); same(P.says, 'THE 3D PICTURE COULD NOT COME BACK · RELOAD THE PAGE', 'the line'); });
    }
    console.log(failures ? `\n${failures} failing` : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
