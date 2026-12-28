// THE TITLE SCREEN (js/title.js, view3d/titlestage.js; docs/STARTUP.md "The title screen"; the owner, 2026-12-28: "a title screen that has that epic first remix song"; "white background white tiles and it
// zooms in on creatures or families of creatures like all all the flux creatures or all of the mollusks or a or two creatures that have no relevance just hanging out together, Vibin").
// In a sandbox: which addresses open on it; who stands together (every element's three, every species' all, pairs of nothing in common, the player among them, nobody retired); without it the game starts at
// once. In a real browser (no Chromium: it says so and passes): the title up, the clock held, a tap, PLAY, the game running and the title's drawing let go.
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

const sb = makeBrowserSandbox({}); vm.createContext(sb); for (const f of scriptOrder()) vm.runInContext(rd(f), sb, { filename: f }); const run = c => vm.runInContext(c, sb);
console.log('\nwhen');
check('the players\' address over the web opens on it; ?title=off, a place to work in, the website\'s background and everything off the web do not, unless ?title names it', () => {
    const t = (p, s) => run('enginePlan(' + JSON.stringify(p) + ', ' + JSON.stringify(s) + ').title'); same(t('https:', ''), true, 'the plain address'); same(t('https:', '?dev'), true, '?dev');
    for (const s of ['?title=off', '?attract', '?testchamber', '?testchamber&showcase', '?fluxlab', '?tutorial=skip', '?engine=2d']) same(t('https:', s), false, s);
    same(t('file:', ''), false, 'a file'); same(t('file:', '?title'), false, 'a file, 2D'); same(t('file:', '?engine=3d&battles=cards'), false, 'the players\' game off the web'); same(t('file:', '?engine=3d&battles=cards&title'), true, 'and with ?title'); });
check('without it the game starts at once, as ever', () => { same(run('titleBegin()'), null, 'titleBegin'); same(run('STARTUP.state'), 'done', 'the start'); same(run('titleOn()'), false, 'titleOn'); });

console.log('\nwho');
check('every element\'s, every species\' all (but DUSTJAW), and pairs with nothing in common, the player among them, taking turns; nobody retired', () => {
    for (let n = 0; n < 12; n++) { const S = JSON.parse(run('(function () { var s = ' + (n * 977 + 1) + '; return JSON.stringify(titleShots(function () { s = (s * 16807) % 2147483647; return s / 2147483647; })); })()'));
        const forms = JSON.parse(run('JSON.stringify(Object.keys(EVOLUTIONS).filter(function (k) { return !EVOLUTIONS[k].legacy && !EVOLUTIONS[k].aside; }).map(function (k) { return [k, EVOLUTIONS[k].element, EQUIP_FORM_SUBCLASS[k]]; }))')), E = new Map(forms.map(f => [f[0], f]));
        const fam = S.filter(s => s.kind === 'family'), pairs = S.filter(s => s.kind === 'pair'); ok(forms.length === 33, 'thirty-three followers: ' + forms.length);
        ok(!S.some(s => s.who.some(w => w.id === 'dustjaw')), 'DUSTJAW is not on it until his redesign (the owner: "Not the dustjaw lol")');
        for (const el of new Set(forms.map(f => f[1]))) ok(fam.some(s => s.who.length === (el === 'ground' ? 2 : 3) && s.who.every(w => E.get(w.id)[1] === el)), 'all of ' + el);
        for (const sp of new Set(forms.map(f => f[2]))) { const all = forms.filter(f => f[2] === sp && f[0] !== 'dustjaw').map(f => f[0]).sort(); ok(fam.some(s => JSON.stringify(s.who.map(w => w.id).sort()) === JSON.stringify(all)), 'all of the ' + sp + 's'); }
        ok(pairs.length >= 10 && pairs.filter(s => s.who[0].id === 'player').length === 1, 'pairs, one of them with the player'); for (const s of pairs) if (s.who[0].id !== 'player') { const [a, b] = s.who.map(w => E.get(w.id)); ok(a[1] !== b[1] && a[2] !== b[2], 'nothing in common: ' + s.name); }
        same(S.slice(0, 4).map(s => s.kind), ['family', 'pair', 'family', 'pair'], 'taking turns'); ok(S.every(s => s.name && s.who.every(w => /^#/.test(w.col)) && s.who.length <= 7), 'a name, colours, seven at most'); } });

// ── the page itself ──
function findChromium() { const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv; const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = []; try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; } return null; }
function realPage(query, post, w, h) { const bin = findChromium(); if (!bin) return null; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ti-')), file = path.join(dir, 'game.html'); let dom = '';
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>'));
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + path.join(dir, 'profile'), '--window-size=' + w + ',' + h, '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + query], { encoding: 'utf8', timeout: 170000, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} const m = dom.match(/<pre id="__ti"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) : { none: true }; }
const POST = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) { if (!(typeof TITLE !== 'undefined' && TITLE.state !== 'off') && !(typeof STARTUP !== 'undefined' && /done|failed/.test(STARTUP.state)) && n < 900) return setTimeout(function () { wait(n + 1); }, 50);
  var out = { start: STARTUP.state, title: TITLE.state, on: titleOn(), loop: _loopRunning }, Q = function (s) { return document.querySelector('#titleScreen ' + s); }, R = function (s) { var e = Q(s); if (!e) return null; var b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
  try { cancelAnimationFrame(TITLE.raf); var raf = window.requestAnimationFrame; window.requestAnimationFrame = function () { return 0; }; for (var i = 0; i < 6; i++) _tiFrame(1000 + i * 60); out.info = TITLE.stage.info(); out.who = Q('.ti-who span').textContent; out.first = TITLE.shots[0].name;
    out.size = [innerWidth, innerHeight]; out.logo = R('.ti-logo'); out.words = R('.ti-words'); out.sound = R('.ti-sound'); out.tapAt = document.elementFromPoint(innerWidth / 2, innerHeight / 2).className; Q('.ti-tap').click(); out.tapped = TITLE.state;
    TITLE.shots[1] = { name: 'STILL', col: null, who: [{ id: 'maw', col: '#7fd6ff' }, { id: 'quillstone', col: '#ff5533' }] }; TITLE.stage.set(TITLE.shots); TITLE.at = 1.4; for (i = 0; i < 12; i++) _tiFrame(2000 + i * 60); out.still = [TITLE.stage.info().who]; for (i = 12; i < 16; i++) { TITLE.mb = null; _tiFrame(2000 + i * 137); out.still.push(TITLE.stage.info().who); } out.info2 = TITLE.stage.info(); out.who2 = Q('.ti-who span').textContent; out.second = TITLE.shots[1].name; out.play = R('.ti-play'); out.playAt = (document.elementFromPoint((out.play[0] + out.play[2]) / 2, (out.play[1] + out.play[3]) / 2).closest('button') || {}).className; out.loop2 = _loopRunning; window.requestAnimationFrame = raf; Q('.ti-play').click(); out.wants = musicWants(); } catch (e) { out.err = String(e && e.stack || e); }
  (function end(k) { if (k < 160 && (document.getElementById('titleScreen') || !_loopRunning)) return setTimeout(function () { end(k + 1); }, 50); out.end = [STARTUP.state, _loopRunning, TITLE.stage === null, titleOn(), !document.getElementById('titleScreen')]; out.errs = window.__errs; var p = document.createElement('pre'); p.id = '__ti'; p.textContent = JSON.stringify(out); document.body.appendChild(p); })(0); })(0);`;
console.log('\nin a real browser');
if (!findChromium()) console.log('  --   no Chromium here: not looked at');
else for (const [w, h] of [[1180, 820], [820, 1180]]) { const r = realPage('?engine=3d&battles=cards&instinct&uniform&title', POST, w, h);
    check(w + ' by ' + h + ': the title up with somebody on it and the clock held; a tap; PLAY; then the game, the title gone', () => {
        ok(r && !r.none, 'the page gave no answer'); ok(!r.err, r.err); same(r.errs, [], 'errors'); same([r.title, r.on, r.loop, r.start], ['wait', true, false, 'running'], 'the title, held'); ok(r.info.made >= 2 && !r.info.failed.length && r.info.frames >= 6, 'bodies made: ' + JSON.stringify(r.info)); same(r.who, r.first, 'whose name is up');
        same(r.tapAt, 'ti-tap', 'the whole screen takes the tap'); same(r.tapped, 'open', 'a tap'); same(r.who2, r.second, 'the next group\'s name'); same(r.playAt, 'ti-play', 'PLAY can be tapped');
        const at = id => r.still.map(f => { const b = f.find(q => q.id === id); return b && [b.y, b.size]; }); for (const id of ['maw', 'quillstone']) { const a = at(id); ok(a[0] && a[0][1] === 1 && a.every(v => JSON.stringify(v) === JSON.stringify(a[0])), id + ' stands still, not bouncing: ' + JSON.stringify(a)); } ok(r.still[0].find(q => q.id === 'maw').under && r.still[0].find(q => q.id === 'maw').y === 0, 'FROST MAW at his own ground line, his lower part under the tiles'); same(r.loop2, false, 'the clock still held'); same(r.wants, 'walk', 'PLAY: the music is told'); same(r.end, ['done', true, true, false, true], 'the game started, the title let go');
        const [W, H] = r.size, inside = b => b && b[0] >= 0 && b[1] >= 0 && b[2] <= W && b[3] <= H; ok(inside(r.logo) && inside(r.words) && inside(r.sound) && inside(r.play), 'all on the screen: ' + JSON.stringify([r.size, r.logo, r.words, r.sound, r.play])); ok(r.logo[3] <= r.words[1] + 2 && r.words[3] < r.play[1], 'the name over its words, over PLAY'); }); }

console.log(failures ? `\n${failures} failure(s)` : '\nall ok'); process.exit(failures ? 1 : 0);
