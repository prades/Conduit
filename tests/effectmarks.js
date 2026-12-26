// THE EFFECT MARKS (js/effectmarks.js; docs/EFFECT-MARKS.md; the owner, 2026-12-26: "The symbol language of the upgrades from dice and cards in player cards and battle log", "I don't know the symbols",
// "Symbol + short words", "Both together", "Same symbols + result", "Yes, build it, and show the enemy's marks too"). In the game's scripts: every die face and every tactic card has marks, each a symbol
// of its own; what waits on a follower is all told; an enemy's face-down cards are not; the log's lines read as faces, symbols and results. In a real battle in a real browser: the row on each plate, no
// plate changing height, nothing covered; a tap opens where each comes from and a tap away shuts it; the enemies' labels; the log; none of it with ?glass=off.
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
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
// the game's page in a real browser (software WebGL), as tests/uniform.js runs it; its result is a hidden block (a page that leaves none is run once more)
function realPage(query, post) { const r = onePage(query, post); return r && r.none ? onePage(query, post) : r; }
function onePage(query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fx-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=400000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'], timeout: 240000 }); } catch (e) { dom = String((e && e.stdout) || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__fx"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}

(async () => {
    const ctx = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), ctx, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = e => vm.runInContext(e, ctx), J = e => JSON.parse(run('JSON.stringify(' + e + ')'));

    group('THE SYMBOLS AND THE TABLE');
    check('sixteen symbols, each its own from game-icons.net, used by no card, no Ultimate and no die, credited', () => {
        const r = J(`(() => { const K = Object.keys(FX_MARKS), ids = K.map(k => 'fx:' + k), src = ids.map(i => CARD_ICON_SOURCE[i]), other = Object.keys(CARD_ICON_SOURCE).filter(i => ids.indexOf(i) < 0).map(i => CARD_ICON_SOURCE[i]);
            return { n: K.length, none: ids.filter(i => !cardIconHas(i) || !CARD_ICON_SOURCE[i]), twice: src.filter((s, i) => src.indexOf(s) !== i), shared: src.filter(s => other.indexOf(s) >= 0), odd: ids.filter(i => !/^(<path [^<>]*\\/>|<g>|<\\/g>)+$/.test(CARD_ICONS[i])), words: K.filter(k => !FX_MARKS[k].word || FX_MARKS[k].word.length > 12 || !/^#[0-9a-f]{6}$/.test(FX_MARKS[k].col)), blank: K.filter(k => fxGem(k, null, 17).indexOf('<svg') !== 0) }; })()`);
        same(r.n, 16, 'the symbols'); for (const k of ['none', 'twice', 'shared', 'odd', 'words', 'blank']) same(r[k].join(), '', k);
    });
    check('every die face and every tactic card has marks, each a mark there is, its words short enough for a plate; none for a face or a card there is not', () => {
        const r = J(`(() => { const bad = [], F = Object.keys(DICE_FACES), C = Object.keys(CARD_CHANCE).concat('block'), L = (id, s) => { const M = fxSpec(s); if (!M.length || M.length > 2) bad.push(id + ' has ' + M.length); for (const m of M) { const w = fxWord(m, null); if (!w || w.length > 16) bad.push(id + ': ' + w); if (!FX_MARKS[m.k] && !/^(st|el)_/.test(m.k)) bad.push(id + ': ' + m.k); if (/^st_/.test(m.k) && !_fxPin(m.k.slice(3))) bad.push(id + ': no status ' + m.k); } if (String(s).split('|').length !== M.length) bad.push(id + ' misread'); };
            for (const f of F) { const s = FX_FACE[f]; if (s && typeof s === 'object') ['brawler', 'sniper', 'camper'].forEach(k => L(f + '/' + k, s[k])); else L(f, s); } for (const c of C) L(c, FX_CARD[c]);
            return { bad, extra: Object.keys(FX_FACE).filter(k => F.indexOf(k) < 0).concat(Object.keys(FX_CARD).filter(k => C.indexOf(k) < 0)), nf: F.length, nc: C.length }; })()`);
        same(r.bad.join(' · '), '', 'the table'); same(r.extra.join(), '', 'marks for what is not in the game'); ok(r.nf >= 38 && r.nc >= 95, r.nf + ' faces, ' + r.nc + ' cards');
    });
    check('all that waits on a follower in the game\'s own words (js/cardbattle.js cardBattleCharged) is read for its marks', () => {
        const s = rd('js/cardbattle.js'), i = s.indexOf('function cardBattleCharged('), b = s.slice(i, s.indexOf('\n}', i)), fx = rd('js/effectmarks.js'), F = [...new Set((b.match(/\bf\._cb\w+/g) || []).map(x => x.slice(2)))];
        ok(F.length > 15, 'only ' + F.length + ' read there'); same(F.filter(k => fx.indexOf(k) < 0).join(), '', 'not told by a mark');
    });

    group('ONE FOLLOWER, AND ONE ENEMY');
    run(`GLASS.on = true; var _S = [{ role: 'brawler', evolved: 'mimic', element: 'flux', health: 20, maxHealth: 20, x: 5, y: 5, isFollower: true }, { role: 'sniper', evolved: 'embercowl', element: 'fire', health: 20, maxHealth: 20, x: 7, y: 5, isFollower: true }], _F = [{ role: 'brawler', evolved: 'maw', element: 'ice', health: 20, maxHealth: 20, x: 9, y: 5, level: 6, isFollower: true, name: 'FROST MAW' }];
        _diceB = { round: 3, map: new Map() };
        _cb.phase = 'on'; _cb.round = 3; _cb.squad = _S; _cb.foes = _F; _cb.log = []; _cb.orders = _cb.orders || [];
        var _face = (u, f, o) => { diceStateOf(u).faces = f ? [].concat(f).map(x => Object.assign({ face: x, until: 3, at: 3 }, o || {})) : []; }, _m = u => fxMerge(fxEntries(u), u).map(m => m.k + (m.bad ? '!' : '') + ':' + m.w + (m.n > 1 ? 'x' + m.n : '')).join(' | ');`);
    check('its die\'s face: what it does and what it costs, the good before the bad; a shared face has no price; one spent by the first hit keeps its price alone', () => {
        run(`_face(_S[0], 'thinsout')`); same(run('_m(_S[0])'), 'miss:DODGES 1 HIT | soft!:HITS SOFTER', 'THINS OUT');
        run(`diceStateOf(_S[0]).faces[0].used = true`); same(run('_m(_S[0])'), 'soft!:HITS SOFTER', 'THINS OUT, spent'); run(`_face(_S[0], 'thinsout', { link: true })`); same(run('_m(_S[0])'), 'miss:DODGES 1 HIT', 'THINS OUT, shared');
        run(`_face(_S[0], 'coil'); _face(_S[1], 'coil')`); same(run('_m(_S[0])') + ' / ' + run('_m(_S[1])'), 'hard:HITS HARDER / hard:HITS HARDER | energy:+1 ENERGY', 'COIL by class');
    });
    check('a card with the same effect as its die is one mark counted twice; the words of both kept in the pop-out, with where each comes from', () => {
        run(`_face(_S[0], 'power'); _S[0]._cbMods = [{ on: 'basic', C: CARD_CHANCE.heavy_blow }];`); same(run('_m(_S[0])'), 'hard:HITS HARDERx2 | push:PUSHES', 'POWER and HEAVY BLOW');
        const h = run('fxPopHTML(_S[0])'); ok(/RIFT MIMIC/.test(h) && /POWER/.test(h) && /HEAVY BLOW/.test(h) && /NEXT BASIC HIT/.test(h) && /data-die="power"/.test(h) && />50%|\+50%/.test(h), h.slice(0, 300)); run('_S[0]._cbMods = null');
    });
    check('what a card left on it: FOCUS, HOLD THE LINE, OVERCHARGE (it gets no order: told before all), a block', () => {
        run(`_face(_S[0], null); _S[0]._cbFocus = 2; _S[0]._cbTeamShield = true; _S[0]._cbRest = 4`); same(run('_m(_S[0])'), 'less:NEXT HIT DOES 0 | hard:HITS HARDER | sure:CAN\'T MISS | stuck!:RESTS NEXT', 'three cards');
        run('_S[0]._cbRest = 3'); ok(/^stuck!:NO ORDER/.test(run('_m(_S[0])')), run('_m(_S[0])')); run(`_S[0]._cbFocus = 1; _S[0]._cbTeamShield = false; _S[0]._cbRest = 0; _S[0]._cbBlock = true; _S[0]._cbCounter = true`); same(run('_m(_S[0])'), 'less:TAKES LESS | back:HITS BACK', 'a block with COUNTER'); run('_S[0]._cbBlock = false; _S[0]._cbCounter = false');
        same(run('_m(_S[0])'), '', 'nothing on it, nothing told');
    });
    check('AN ENEMY: its die, its block, its shield are told; the cards it has face down are not, by a mark or by a word (the owner: "show the enemy\'s marks too")', () => {
        run(`_face(_F[0], 'spinecage'); _F[0]._cbBlock = true; _F[0]._cbTeamShield = true; _F[0]._cbMods = [{ on: 'basic', C: CARD_CHANCE.heavy_blow }]; _F[0]._cbPerfect = true; _F[0]._cbFocus = 2; _F[0]._cbSmoke = true;`);
        same(run('_m(_F[0])'), 'less:TAKES LESSx3 | back:HITS BACK', 'its marks'); const h = run('fxPopHTML(_F[0])'); ok(/SPINE CAGE/.test(h) && /BLOCK/.test(h) && !/HEAVY BLOW|PERFECT|FOCUS|SMOKE/.test(h), 'its pop-out gives a card away');
        run(`_F[0]._cbModsOn = [CARD_CHANCE.heavy_blow]`); ok(/HEAVY BLOW/.test(run('fxPopHTML(_F[0])')), 'a card it strikes with, seen, is not told'); run(`_F[0]._cbModsOn = null; _F[0]._cbMods = null; _F[0]._cbBlock = _F[0]._cbTeamShield = _F[0]._cbPerfect = _F[0]._cbSmoke = false; _F[0]._cbFocus = 1`);
        const s = rd('js/effectmarks.js'); ok(!/circuitCardsCommitted|\bplays\b|foePlan|handOf/.test(s), 'it reads the enemy\'s plan');
    });
    check('no die is told before it is down (js/diceroll.js)', () => {
        run(`_face(_S[0], 'power'); var _dsr = diceShowRolling; diceShowRolling = () => true`); same(run('_m(_S[0])'), '', 'while it rolls'); run('diceShowRolling = _dsr'); same(run('_m(_S[0])'), 'hard:HITS HARDER', 'once it is down');
    });
    check('the row on a plate: as many words as fit, the rest their symbols; with nothing on it the row is there, empty', () => {
        run(`_face(_S[0], 'thinsout'); _S[0]._cbMods = [{ on: 'basic', C: CARD_CHANCE.heavy_blow }]`); const h = run('fxRowHTML(_S[0])'); same((h.match(/class="fx-m/g) || []).length, 4, 'the gems'); ok(/DODGES 1 HIT/.test(h.replace(/aria-label="[^"]*"/, '')) && !/PUSHES/.test(h.replace(/aria-label="[^"]*"/, '')) && /aria-label="What is on it: DODGES 1 HIT, HITS HARDER, PUSHES, HITS SOFTER"/.test(h), h.replace(/<svg.*?<\/svg>/g, '*'));
        run(`_face(_S[0], null); _S[0]._cbMods = null`); same(run('fxRowHTML(_S[0])'), '<i class="cf-fx"></i>', 'an empty row');
    });

    group('THE LOG: a face, the same symbol, what happened; its words as they were');
    check('each kind of line', () => {
        const T = (t, k, m) => run(`(() => { const e = Object.assign({ text: ${JSON.stringify(t)}, kind: ${JSON.stringify(k)} }, ${m || '{}'}); fxLogNote(e); return (e.fxl || []).map(p => p.u ? '[' + _cbLogName(p.u) + (_F.indexOf(p.u) >= 0 ? '*' : '') + ']' : p.m ? '<' + p.m + '>' + p.w : p.to ? '->' : p.s ? '<' + p.s[0] + '>' + p.t : p.t).join(' ') + (e.fxs ? ' (' + e.fxs + ')' : ''); })()`);
        const W = [['ROUND 3', 'round', 'ROUND 3'], ['RIFT MIMIC · DICE THINS OUT', 'you', "[RIFT MIMIC] <miss>DODGES 1 HIT <soft>HITS SOFTER (THINS OUT)"], ['FROST MAW → RIFT MIMIC · MISSES (IT MOVED · 60%)', 'foe', '[FROST MAW*] -> [RIFT MIMIC] <miss>MISSES (IT MOVED 60%)'], ['RIFT MIMIC · BLOCKED BY FROST MAW', 'you', '[RIFT MIMIC] -> [FROST MAW*] <less>BLOCKS'],
            ['FROST MAW · BURNING', 'stfoe', '[FROST MAW*] <st_burning>BURNING'], ['RIFT MIMIC · REGROWS · +4 HEALTH', 'you', '[RIFT MIMIC] <heal>+4 HEALTH (REGROWS)'], ['FROST MAW · SPINE CAGE · RIFT MIMIC TAKES 12', 'foe', '[FROST MAW*] <back>HITS BACK [RIFT MIMIC] (SPINE CAGE)'], ['FROST MAW · MOVES', 'foe', '[FROST MAW*] <move>MOVES'], ['RIFT MIMIC · COLD SNAP · MOVE −1', 'foe', '[RIFT MIMIC] <stuck>MOVES 1 LESS (COLD SNAP)'], ['EMBER HOOD + RIFT MIMIC · ESCAPE LINK · THEY SHARE', 'you', '[EMBER HOOD] [RIFT MIMIC] <dice:escape>ESCAPE LINK'],
            ['RIFT MIMIC · SOMETHING NEW · HAPPENS', 'you', '[RIFT MIMIC] SOMETHING NEW · HAPPENS']];
        const bad = W.map(([t, k, w]) => [T(t, k), w]).filter(([g, w]) => g !== w); same(bad.map(b => b.join('  not  ')).join(' ; '), '', 'the lines');
        same(T('RIFT MIMIC · RIFT CLAW · WITH HEAVY BLOW', 'you', '{ mods: ["HEAVY BLOW"] }'), '[RIFT MIMIC] RIFT CLAW <hard> <push> (HEAVY BLOW)', 'an attack with a card'); same(T('BY SPEED · RIFT MIMIC, FROST MAW', 'round', '{ order: [_S[0], _F[0]] }'), 'ORDER [RIFT MIMIC] [FROST MAW*]', 'the order');
    });
    check('a face is measured from its own picture, never from what stands in while that loads (it kept a wrong crop: FROST MAW cut off at the bottom)', () => {
        const r = J(`(() => { const e0 = _evoImg, u = { uid: 'fxt', role: 'brawler', evolved: 'maw', element: 'ice' }; try { _evoImg = () => null; const a = _cfThumb(u, false, '#fff', 0)._whole; _evoImg = () => ({ width: 1, height: 1 }); const same = _cfThumb(u, false, '#fff', 0)._whole; const b = _cfThumb({ uid: 'fxt2', role: 'brawler', evolved: 'maw', element: 'ice' }, false, '#fff', 0)._whole; return [a, same, b, _cfThumb({ uid: 'fxt3', role: 'sniper', element: 'fire' }, false, '#fff', 0)._whole]; } finally { _evoImg = e0; _cfThumbs.clear(); } })()`);
        same(r.join(), 'false,false,true,true', 'loading, still the same drawing, its own sheet, no form of its own'); });
    check('a hit harder or softer by the die that made it; cardBattleLog\'s words are untouched', () => {
        run(`_face(_S[0], 'power')`); ok(run('fxHitHow(_S[0], _F[0]).by') > 1.01, 'POWER is not harder'); run(`_face(_S[0], 'fumble')`); ok(run('fxHitHow(_S[0], _F[0]).by') < 0.99, 'FUMBLE is not softer'); run(`_face(_S[0], null)`); same(run('fxHitHow(_S[0], _F[0]).by'), 1, 'a plain hit');
        run(`_cb.log = [{ text: 'RIFT MIMIC · DICE POWER', kind: 'you' }]; fxLogNote(_cb.log[0])`); same(run('cardBattleLog().join()'), 'RIFT MIMIC · DICE POWER', 'its words');
    });
    check('nothing of it without the glass look; on the uniform battle screen the marks and their tap, in its own blocks and log (js/battleui.js), not on this file\'s plates', () => {
        run('GLASS.on = false'); same(run('fxOn() || fxMay()'), false, '?glass=off'); run('GLASS.on = true; _uniOn = true'); same(run('fxOn()'), false, '?uniform'); same(run('fxMay()'), true, 'the marks there'); run('_uniOn = null'); same(run('fxOn()'), true, 'the glass look'); run('GLASS.on = false');
    });

    if (!findChromium()) { console.log('\nno Chromium on this machine: the page checks are skipped'); failLoudExit(failures ? 1 : 0); return; }
    group('IN A REAL BATTLE (a real browser, 1180 by 820)');
    const POST = `if (typeof CARD_BATTLE !== 'undefined') { CARD_BATTLE.diceShow = false; CARD_BATTLE.speedFast = Infinity; } window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) {
  var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed'); if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
  var o = {}, Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, box = function (e) { var r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
  var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(true); _simStep(false); } }, show = function () { _cf.key = ''; _cbRefresh(); step(2); cardBattleScreen(); _cbLogDom(_cbEls); fxPopSync(); };
  var tap = function (e, type) { var r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent(type || 'click', { bubbles: true, cancelable: true, clientX: r.left + 20, clientY: r.top + 8 })); };
  try { dialogueClear(); gameState.running = true; ['fire', 'ice', 'core'].forEach(function (e) { energyAdd(e, 3); }); followers.slice(0, 3).forEach(function (f, i) { energyEvolve(f, ['fire', 'ice', 'core'][i]); });
    var calm = document.createElement('style'); calm.textContent = '#cbScreen * { transition: none !important; animation: none !important; }'; document.head.appendChild(calm);
    circuitChallenge(circuitRobots()[3].id, true); for (var i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) step(1); for (var j = 0; j < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); j++) { dialogueClear(); step(1); } o.started = cardBattleActive() && _cb.turn.who === 'you'; dialogueClear();
    var S = _cbSquad().filter(function (f) { return f && f !== player; }), F = _cb.foes.filter(function (a) { return a && !a.dead; }), face = function (u, f) { diceStateOf(u).faces = f ? [{ face: f, until: _cb.round, at: _cb.round }] : []; };
    S.concat(F).forEach(function (u) { face(u, null); u._cbTeamShield = false; }); show(); o.empty = QA('#cbFan .cf-chip[data-i]').map(function (c) { return box(c)[3] - box(c)[1]; }).join(); o.rows0 = QA('.cf-fx').length + '/' + QA('.cf-fx.has').length;
    S.forEach(function (f) { for (var i = 0; i < 4; i++) _cbEnMake(f, f.element); }); face(S[0], 'power'); face(S[1], 'thinsout'); face(S[2], 'loosebrick'); S[1]._cbMods = [{ on: 'basic', C: CARD_CHANCE.heavy_blow }]; S[2]._cbTeamShield = true; face(F[0], 'spinecage'); if (F[1]) face(F[1], 'fumble'); show();
    o.full = QA('#cbFan .cf-chip[data-i]').map(function (c) { return box(c)[3] - box(c)[1]; }).join(); o.rows = QA('.cf-fx.has').length; o.words = QA('.cf-fx').map(function (e) { return e.textContent; }); o.gems = QA('.cf-fx').map(function (e) { return e.querySelectorAll('svg').length; });
    var hit = function (a, b) { return a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1; }; o.over = []; QA('#cbFan .cf-chip[data-i]').forEach(function (c, i) { var parts = [['row', '.cf-fx'], ['die', '.cf-dice'], ['trait', '.cf-trait'], ['level', '.cf-lv'], ['health', '.cf-hp']].map(function (p) { return [p[0], c.querySelector(p[1])]; }).filter(function (p) { return p[1]; });
      QA('#cbFan .cf-chip[data-i="' + c.getAttribute('data-i') + '"] .cf-orb').forEach(function (e) { parts.push(['gem', e]); }); for (var a = 0; a < parts.length; a++) for (var b = a + 1; b < parts.length; b++) { if (parts[a][0] === 'gem' && parts[b][0] === 'gem') continue; if (parts[a][0] === 'level' && parts[b][0] === 'health') continue; if (hit(box(parts[a][1]), box(parts[b][1]))) o.over.push(i + ': ' + parts[a][0] + ' and ' + parts[b][0]); }
      var last = c.querySelectorAll('.cf-fx .fx-m'), end = last.length ? box(last[last.length - 1])[2] : 0; if (end > box(c)[2]) o.over.push(i + ': past its plate'); });
    o.old = QA('#cbFan .cf-chip[data-i] .cf-tag, #cbFan .cf-chip .dice-chip:not(.ready) .dice-chip-face').filter(function (e) { return getComputedStyle(e).display !== 'none'; }).length;
    var M = QA('.cf-fx.has')[1]; tap(M); o.pop = Q('#cbFx') ? Q('#cbFx').textContent : ''; o.popBox = Q('#cbFx') ? box(Q('#cbFx')) : null; o.popDie = QA('#cbFx [data-die] canvas').length; o.shelf = box(Q('#cbFan .cf-squad')); tap(QA('.cf-fx.has')[1]); o.shut = !Q('#cbFx');
    tap(QA('.cf-fx.has')[0]); o.again = !!Q('#cbFx'); Q('#cbScreen .cb-turn').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 600, clientY: 200, pointerId: 5 })); o.away = !Q('#cbFx');
    if (V && V.dry) V.dry(false); render(); render(); o.pins = _cbPin.size; o.seen = [..._fxSeen.keys()].map(_cbLogName); o.lens = [..._cbPin.keys()].map(function (a) { var P = _cbPin.get(a), G = _cbPinGeo(V, a, P.side, P.h, P.l); return G ? [G.fx > 0, Math.round(G.rect[3] - G.slab[3])] : null; });
    var s0 = _fxSeen.get(F[0]); if (s0) { var r = canvas.getBoundingClientRect(), k = r.width / canvas.width, x = r.left + (s0.r[0] + s0.r[2]) / 2 * k, y = r.top + (s0.r[1] + s0.r[3]) / 2 * k; o.on = fxPinAt(x / k, y / k, 4) === F[0]; fxPopOpen(F[0], function () { return [x - 60, y - 20, x + 60, y + 20]; }); o.foePop = Q('#cbFx') ? Q('#cbFx').textContent : ''; o.foeBox = Q('#cbFx') ? box(Q('#cbFx')) : null; fxPopHide(); }
    _cb.openAt = null; var O = _cbIdleOpen(), RB = Q('#cbFan .cf-rob'); o.under = !RB || O[1] >= box(RB)[3];
    _cb.log = []; _cbLogAdd(_cbLogName(S[0]) + ' \\u00b7 DICE POWER', 'you'); cardBattleLogHit(F[0], S[0], 12); _cbLogAdd(_cbLogName(F[0]) + ' \\u2192 ' + _cbLogName(S[1]) + ' \\u00b7 MISSES (60%)', 'foe'); show(); o.peek = QA('.cb-peek .cb-ll').map(function (d) { return d.querySelectorAll('.fx-f').length + '|' + d.textContent + '|' + d.getAttribute('aria-label'); }); o.name = _cbLogName(S[0]); o.log = cardBattleLog();
    _cbLogAdd(_cbLogName(S[0]) + ' \\u00b7 HOLD THE LINE \\u00b7 YOUR SQUAD SHIELDED', 'you', CARD_CHANCE.hold_the_line.face); cardBattleLogShow('full'); show(); o.cut = QA('.cb-logscroll .fxl').concat(QA('.cb-logscroll .fx-src'), QA('.cb-logscroll .fx-f')).filter(function (e) { var b = e.getBoundingClientRect(), P = Q('.cb-logscroll').getBoundingClientRect(), R = (e.closest('.fxl') || e).getBoundingClientRect(); return e.scrollWidth > e.clientWidth + 1 || b.right > P.right - 12 || b.left < R.left + (e.classList.contains('fx-f') ? 1.5 : -1); }).map(function (e) { return e.className + ' ' + e.textContent.slice(0, 40); }); o.whole = QA('.cb-logscroll .fxl').length; o.src = QA('.cb-logscroll .fx-src').map(function (e) { return e.textContent; }); cardBattleLogShow('close');
    tap(QA('.cf-fx.has')[0]); o.open3 = !!Q('#cbFx'); _cb.phase = 'off'; fxPopSync(); o.gone = !Q('#cbFx');
  } catch (e) { o.threw = String(e && e.stack || e); }
  o.errs = window.__errs; var p = document.createElement('pre'); p.id = '__fx'; p.textContent = JSON.stringify(o); document.body.appendChild(p);
})(0);`;
    const Q = 'dev&engine=3d&battles=cards&instinct&tutorial=skip', R = realPage(Q, POST);
    check('the battle begins and nothing throws', () => { ok(R && !R.none, 'the page left nothing'); ok(!R.threw, R.threw); ok(R.started, 'no battle'); same(R.errs.join(' ; '), '', 'errors'); });
    check('a row on every follower\'s plate, there with nothing in it too: every plate one height, marks or none (the owner disliked what changes height)', () => { same(R.rows0, '3/0', 'the empty rows'); same(R.empty, '97,97,97', 'the plates with nothing'); same(R.full, '97,97,97', 'the plates with marks'); same(R.rows, 3, 'the rows filled'); });
    check('the words and the symbols on them; the energy, the level, the health, the die and the trait not covered; the old name and tag in words gone', () => { same(R.words.join(' / '), "HITS HARDER / DODGES 1 HIT / HITS HARDER", 'the words'); same(R.gems.join(), '1,4,3', 'the symbols'); same(R.over.join(' ; '), '', 'one over another'); same(R.old, 0, 'the old words'); });
    check('a tap on them says where each comes from, beside the squad\'s shelf and on the screen; the same tap, or one anywhere else, shuts it; gone when the battle ends', () => { ok(/THINS OUT/.test(R.pop) && /HEAVY BLOW/.test(R.pop) && /But:/.test(R.pop), R.pop); same(R.popDie, 1, 'the die\'s picture'); ok(R.popBox[0] >= R.shelf[2] && R.popBox[2] <= 1180 && R.popBox[1] >= 0 && R.popBox[3] <= 820, R.popBox.join()); ok(R.shut && R.again && R.away && R.open3 && R.gone, JSON.stringify([R.shut, R.again, R.away, R.open3, R.gone])); });
    check('AN ENEMY\'S LABEL has a strip for its marks under its name and health; a tap on it says where each comes from', () => { ok(R.pins >= 1 && R.seen.length >= 1, R.pins + ' pins, ' + R.seen.length + ' seen'); ok(R.lens.every(l => l && (!l[0] || l[1] >= 14)), JSON.stringify(R.lens)); ok(R.on && /SPINE CAGE/.test(R.foePop) && /pricked back/.test(R.foePop) && !/HITS BACK/.test(R.foePop), R.foePop); ok(R.foeBox[0] >= 0 && R.foeBox[2] <= 1180 && R.foeBox[3] <= 820, R.foeBox.join()); });
    check('the fight stands under the robot\'s card, so its creatures\' labels are not behind it', () => ok(R.under, 'the open part of the screen runs behind the robot\'s card'));
    check('THE LOG: a face for each one named, the symbol and the result; its words for a reader; the whole log says where it came from', () => { same(R.peek.length, 3, 'its lines'); same(R.peek.map(l => l.split('|').slice(0, 2).join('|')).join(' / '), '1|HITS HARDER / 2|HITS HARDER\u2192\u221212 / 2|\u2192MISSES', 'the lines'); ok(R.peek[0].endsWith('|' + R.name + ' \u00b7 DICE POWER') && R.log[0] === R.name + ' \u00b7 DICE POWER', R.peek[0]); same(R.whole, 4, 'the whole log'); same(R.cut.join(' ; '), '', 'cut off at an edge'); ok(R.src.some(t => /POWER/.test(t)), R.src.join()); });
    const G = realPage(Q + '&glass=off', POST.replace(/S\.concat\(F\)\.forEach[\s\S]*?(?=\n {2}\} catch)/, "face(S[0], 'power'); show(); o.rows = QA('.cf-fx').length; o.fxl = QA('.fxl').length; o.chip = QA('.dice-chip-face').length;"));
    check('?glass=off: the look before it, the die\'s name in words', () => { ok(G && !G.none && !G.threw, G && G.threw); same(G.rows + '/' + G.fxl, '0/0', 'marks there'); ok(G.chip >= 1, 'no name'); });

    console.log(failures ? '\n' + failures + ' FAILURE(S)' : '\nALL EFFECT MARKS CHECKS PASS'); failLoudExit(failures ? 1 : 0);
})().catch(failLoudCatch);
