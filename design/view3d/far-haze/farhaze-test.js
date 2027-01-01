// THE FAR HAZE (view3d/core.js haze, view3d/gameview.js HAZE, hazeStep, cullStep; docs/VIEW-3D.md "The far haze"). The owner, 2027-01-01: "Sometimes when I'm walking around the map it I can
// see through the map incredible distances and I feel like all that processing power could be used to hide the fact"; then: "If blur is an option don't exclude it".
// Walking the map the picture is sharp round where the camera looks; past HAZE.r0 tiles it blurs and goes dark, by HAZE.r1 nothing shows, and what stands wholly past that is not drawn.
// Held here: the rule in the code; and in a real browser on a wide screen zoomed all the way out (where the ring is on the screen): the picture near the cube is as it is without the haze,
// the picture past the ring is the dark and nothing else, pieces of the world are left out for it and the picture is the same as with nothing left out, and fewer draws are made.
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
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
// the game's page in a real browser (software WebGL), as tests/view3d.js runs it; its result is a hidden block
// (a page that leaves no result is run once more: under a full run's load the browser's clock can run out before the view is made, which is no fault of what is tested)
function realPage(query, post) { const r = onePage(query, post); return r && r.none ? onePage(query, post) : r; }
function onePage(query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fh-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1920,1080', '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 480000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__fh"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}


group('THE CODE');
check('the haze is laid by the pass over the screen from where each dot of the picture is in the world, blur first and then the dark, all of it by r1; walking the map only (no battle, no hold\'em table, no low camera), ?haze=0 turns it off, GRAPHICS: LOW has the dark without the blur', () => {
    const c = rd('view3d/core.js'), g = rd('view3d/gameview.js');
    ok(/if \(hzK\.x \+ hzK\.y > 0\.0\) \{ vec2 hp; if \(useDepth > 0\.5\) \{ vec4 wp = hzIn \* vec4\(vUv \* 2\.0 - 1\.0, texture2D\(tDepth, vUv\)\.x \* 2\.0 - 1\.0, 1\.0\); hp = wp\.xz \/ wp\.w; \}/.test(c), 'where a dot is, by its depth');
    ok(/float hd = length\(hp - hzAt\.xy\), ht = clamp\(\(hd - hzAt\.z\) \/ max\(0\.001, hzAt\.w - hzAt\.z\), 0\.0, 1\.0\);/.test(c) && /c = mix\(c, hb, min\(1\.0, ht \* 2\.2\) \* hzK\.x\); c = mix\(c, hzCol, smoothstep\(0\.12, 1\.0, ht\) \* hzK\.y\);/.test(c), 'blur, then the dark, whole at r1');
    ok(/if \(ek > 0 \|\| \(hz && hz\.blur > 0\)\) \{ renderer\.setRenderTarget\(rtE1\);/.test(c), 'the small copy made only for a blur'); ok(/ek = edgeK, hz0 = hz; hz = null;/.test(c) && /edgeK = ek; hz = hz0; \}/.test(c), 'a cut-out has none');
    const m = /const HAZE = \{ on: !LOW && arg\('haze', 1\) !== 0, r0: (\d+), r1: (\d+), past: (\d+), zoom: ([\d.]+), blur: 1, dark: 1, col: '#0d1d26', r: 0 \};/.exec(g); ok(m, 'HAZE'); ok(+m[1] >= 6 && +m[2] > +m[1] + 3 && +m[3] >= 1 && +m[4] > 0 && +m[4] < 1, 'its reach: ' + m.slice(1).join());
    ok(/const on = HAZE\.on && !STAGE\.sunk && !battling\(\) && !holding\(\)/.test(g), 'walking the map only'); ok(/blur: lowWas \? 0 : HAZE\.blur/.test(g), 'GRAPHICS: LOW'); ok(/HAZE\.r = on && CORE\.hazeOn\(\) && CORE\.depthOK && HAZE\.dark >= 1 \? HAZE\.r1 \* k \+ HAZE\.past : 0;/.test(g), 'nothing left out unless the dark is whole and laid by depth');
    ok(/function cullStep\(\) \{ hazeStep\(\);/.test(g) && /if \(dx \* dx \+ dz \* dz > hr2\) \{ u\.out = u\.far = true; far\+\+; \}/.test(g), 'what stands wholly past it is left out'); ok(/STAGE_PALM|HAZE/.test(rd('dist/view3d.js')) && /hzAt/.test(rd('dist/view3d.js')), 'in dist/view3d.js');
});

const R = realPage('dev&engine=3d&tutorial=skip', `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
  if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var out = { state: VIEW3D.state, error: VIEW3D.error };
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear();
    var V = VIEW3D.view, gl = document.getElementById('view3dCanvas'), g = gl.getContext('webgl2') || gl.getContext('webgl'), px = new Uint8Array(4);
    var put = function (x, y) { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
    var room = _fp.F.rooms.find(function (r) { return r && r.id === 'lab_hallway'; }), cx = (room.bb[0] + room.bb[2]) / 2, cy = (room.bb[1] + room.bb[3]) / 2, at = [cx, cy];
    for (var d = 0; d < 12 && !facilityStandOk(at[0], at[1]); d += 0.5) for (var a = 0; a < 6.28; a += 0.4) { var q = [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; if (facilityStandOk(q[0], q[1])) { at = q; break; } }
    put(at[0], at[1]); V.state.shadows = false; VIEW3D.turn = 0; VIEW_TURN = 0;
    // the game's clocks held still for the comparisons (as tests/view3d.js holds them for its own): a picture is of one moment, whatever is switched between two of them
    var clk = performance.now(), F9 = 0, shot = function () { for (var r = 0; r < 2; r++) { frame = F9; V.dry(false); render(); } };
    var settle = function () { V.dry(true); for (var i = 0; i < 40; i++) { frame++; render(); } V.dry(false); F9 = frame; shot(); };
    // the picture at a point of the floor: its dot on the view's own canvas
    var dot = function (wx, wy) { var s = V.screenNow(wx, wy, 0), u = s[0] / canvas.width, v = s[1] / canvas.height; if (!(u > 0.02 && u < 0.98 && v > 0.12 && v < 0.88)) return null; g.readPixels(Math.floor(u * gl.width), Math.floor((1 - v) * gl.height), 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return px[0] + '.' + px[1] + '.' + px[2]; };
    var ring = function (r) { var s = []; for (var k = 0; k < 72; k++) { var p = dot(player.visualX + Math.cos(k / 72 * 6.2832) * r, player.visualY + Math.sin(k / 72 * 6.2832) * r); if (p) s.push(p); } return s; };
    var grid = function () { var s = []; for (var i = 0; i < 48; i++) for (var j = 0; j < 32; j++) { g.readPixels(Math.floor((i + 0.5) / 48 * gl.width), Math.floor((j + 0.5) / 32 * gl.height), 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); s.push(px[0] + '.' + px[1] + '.' + px[2]); } return s.join(','); };
    settle(); out.z1 = V.hazeInfo(); out.win = [window.innerWidth, window.innerHeight];
    // (the ring drawn in for the measures, 5 and 9 tiles, so that all of it is on the screen: the game's own reach puts most of it off a screen this size)
    V.hazeSet(true, 5, 9); view3dZoomTo(VIEW3D_CAM.zoomMin); settle(); performance.now = function () { return clk; }; Date.now = function () { return 1.7e12; }; var cv0 = circuitView; circuitView = function () { return []; }; shot(); var H = V.hazeInfo(), k = 1 + (1 / VIEW3D_CAM.zoomMin - 1) * H.zoom, r0 = H.r0 * k, r1 = H.r1 * k; out.out = H; out.k = k;
    out.on = { near: ring(r0 * 0.7), past: ring(r1 + 1.5), grid: grid(), cull: V.cullInfo(), missed: V.cullMissed().missed, draws: V.stats.draws };
    V.cullSet(false); shot(); out.noCull = { grid: grid(), cull: V.cullInfo(), draws: V.stats.draws }; V.cullSet(true);
    V.hazeSet(false); shot(); out.off = { info: V.hazeInfo(), near: ring(r0 * 0.7), past: ring(r1 + 1.5), cull: V.cullInfo(), draws: V.stats.draws };
    V.hazeSet(true); V.gfxLow(true); shot(); out.low = { info: V.hazeInfo(), past: ring(r1 + 1.5), edge: V.stats.edge }; V.gfxLow(false); circuitView = cv0;
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
  out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__fh'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
})(0);`);

const DARK = '13.29.38';   // (#0d1d26: the dark beyond the walls, as the screen shows it)
const live = () => { if (R === null) { console.log('       (no Chromium here: not run)'); return false; } if (R.none) throw new Error('the page left no result'); if (R.threw) throw new Error('it threw: ' + R.threw); return true; };
group('IN A REAL BROWSER: A WIDE SCREEN (1920 x 1080), THE MAIN HALLWAY, ZOOMED ALL THE WAY OUT');
check('the haze is on and laid, walking the map; its outer reach is r1 and a little more at the game\'s own zoom, and farther zoomed out by a part of what the zoom adds', () => {
    if (!live()) return; same((R.errs || []).join(), '', 'page errors'); same(R.state, 'ready', 'the view');
    same(JSON.stringify([R.z1.on, R.z1.laid]), '[true,true]', 'on, laid'); same(R.z1.r, R.z1.r1 + R.z1.past, 'its reach at the game\'s zoom'); ok(R.z1.r1 > R.z1.r0 + 3 && R.z1.r0 >= 6, 'the game\'s own reach: ' + R.z1.r0 + ' to ' + R.z1.r1); ok(Math.abs(R.out.r - (R.out.r1 * R.k + R.out.past)) < 1e-6 && R.k > 1 && R.k < 1 / 0.6, 'zoomed out (the ring drawn in to 5 and 9 tiles for the measures) it reaches farther by a part of what the zoom adds: ' + R.out.r);
});
check('near the cube the picture is untouched: every dot read on a ring well inside r0 is the dot the picture has with the haze off', () => {
    if (!live()) return; ok(R.on.near.length >= 40, 'dots read: ' + R.on.near.length); same(R.on.near.join(), R.off.near.join(), 'the near ring, haze on and off');
});
check('past the ring nothing shows: nearly every dot read on a ring past r1 is the dark and nothing else (a tall thing standing nearer can cover one), where with the haze off most are the map', () => {
    if (!live()) return; const on = R.on.past, off = R.off.past, d = a => a.filter(c => c === DARK).length; ok(on.length >= 24, 'dots of the far ring on the screen: ' + on.length);
    ok(d(on) >= on.length * 0.9, 'dark dots with the haze: ' + d(on) + ' of ' + on.length); ok(d(off) <= off.length * 0.5, 'dark dots without it (the map shows that far: the check would show nothing otherwise): ' + d(off) + ' of ' + off.length);
});
check('what stands wholly past the ring is not drawn: pieces of the world are left out for it, none that shows (the picture is the same, point for point, with nothing left out), and fewer draws are made than with the haze off', () => {
    if (!live()) return; ok(R.on.cull.far > 0, 'pieces left out past the ring: ' + R.on.cull.far); same(R.on.missed, 0, 'meshes in sight left out'); same(R.noCull.cull.out, 0, 'with the culling off, none is out');
    same(R.on.grid === R.noCull.grid, true, 'the picture with and without the leaving out (1536 points)'); same(R.off.cull.far, 0, 'with the haze off, none is left out for it'); same(R.off.info.r, 0, 'its reach then');
    ok(R.on.draws < R.off.draws, 'draws with the haze ' + R.on.draws + ', without ' + R.off.draws); console.log('       draws: ' + R.on.draws + ' with the haze, ' + R.off.draws + ' without (' + R.on.cull.far + ' pieces left out past the ring)');
});
check('GRAPHICS: LOW: the dark is still whole past the ring (no blur is made for it)', () => {
    if (!live()) return; const p = R.low.past; ok(p.length >= 24 && p.filter(c => c === DARK).length >= p.length * 0.9, 'dark dots: ' + p.filter(c => c === DARK).length + ' of ' + p.length); same(R.low.info.laid, true, 'laid');
});

console.log(failures ? `\n${failures} FAILING` : '\nall passing');
process.exit(failures ? 1 : 0);
