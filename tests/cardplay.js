// A CARD PLAYED, AND WHO PLAYS IT (js/cardplay.js, view3d/gameview.js actor; docs/BATTLE-LOOK.md §14; the owner, 2027-01-01): which cards, both sides, the poses; in a real browser the picture itself
// (no Chromium: it says so and passes).
const fs = require('fs'), os = require('os'), { execFileSync } = require('child_process'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mz-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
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
(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.power = 10; f.health = f.maxHealth = 1000; f.cards = [null, null]; });
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };
        globalThis.__DECK = { 'tactic:mend': 4, 'tactic:snack': 4, 'tactic:hunker': 3, 'tactic:brace': 3, 'tactic:iron_supplement': 4, 'energy:toxic': 6, 'energy:flux': 6 };
        globalThis.__go = (id, deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); deck = deck || __DECK; deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i);
            if (!__fight(id || 'carrier_fire')) return false; for (const u of _cbSquad().concat(_cb.foes)) if (u) { u.health = u.maxHealth = 1e6; } return true; };
        globalThis.__deal = (tac, en) => { const T = _cb.tc, E = _cb.en; for (const id of T.hand.splice(0)) T.pool.push(id); for (const el of E.hand.splice(0)) E.pool.push(el); for (const id of tac) { const i = T.pool.indexOf(id); if (i >= 0) T.pool.splice(i, 1); T.hand.push(id); } for (const el of en || []) { const i = E.pool.indexOf(el); if (i >= 0) E.pool.splice(i, 1); E.hand.push(el); } T.fresh = []; _cb.pile = null; _cbPileSync(_cb); };
        globalThis.__u = r => _cbSquad().find(u => u.role === r);
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) cardBattlePlay(__u('camper'), 'block'); if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };
        globalThis.__log = re => (_cb.log || []).map(l => l.t || l.text || '').filter(t => re.test(t));
        globalThis.__single = u => cardBattleSingle(u, 'basic', null);
        /* the roll asked with the worst of dice: it misses with the chance it was given (100: it rolls none) */ globalThis.__chance = (u, t) => { const q = CARD_BATTLE.deal.rnd; CARD_BATTLE.deal.rnd = () => 0.99999; try { const m = _cbRolls(u, t, __single(u), false, false, 'basic'); return m ? Math.round(m.p * 100) : 100; } finally { CARD_BATTLE.deal.rnd = q; } };`);
    run(`globalThis.__turn = (u, kind, mods, late) => { const foe = _cb.foes.indexOf(u) >= 0, T = foe ? { who: 'foe', a: u, t0: _cbF(), hit: 0 } : { who: 'act', f: u, kind, id: null, target: _cb.foes.find(_cbFoeOk), t0: _cbF(), hit: 0 }; if (foe) { u.currentTarget = _cbSquad()[0]; if (kind === 'ult') T.cast = { kind: 'ult', f: u, target: _cbSquad()[0], t0: _cbF() }; else u._cbAtkRound = _cb.round; }
        u._cbModsOn = (mods || []).map(id => CARD_CHANCE[id]); u._cbLateR = late ? _cb.round : 0; _cb.turn = T; _cb.playing = true; return T; }; globalThis.__calm = () => { for (const u of _cbSquad().concat(_cb.foes)) if (u) { u._cbModsOn = null; u._cbMods = null; u._cbLateR = 0; } _cb.playing = false; _cb.turn = { who: 'you', t0: _cbF() }; };
        globalThis.__of = (u, kind, mods, late) => { const M = montageOf(__turn(u, kind, mods, late)); __calm(); return M && [M.kind, M.side, Math.round(M.by * 100) / 100, M.cards, M.name]; };`);
    group('A CARD PLAYED, AND WHO PLAYS IT (the owner, 2027-01-01: "the card flashes behind the robot and the robot does like an animation"; docs/BATTLE-LOOK.md §14)');
    check('"Keep the rules, show it for all": a SETUP card, a TEAM card and an ACTION card have it, either side\'s; a MODIFY card none; off the players\' screen none; stepped by hand nothing holds', () => {
        const r = J(`(function(){ const o = { on: __go() }, of = id => { _cb.cpq = []; cardPlayed(id, 'you'); return _cb.cpq.length; }, all = Object.keys(CARD_CHANCE), ty = t => all.filter(id => tacticType(id) === t); o.team = ty('team').every(id => of(id) === 1); o.action = ty('action').length > 3 && ty('action').every(id => of(id) === 1); o.modify = ty('modify').some(id => !CARD_CHANCE[id].team && of(id)); o.setup = of('undertow');
            _cb.cpq = []; montageSetup(__u('camper'), 'undertow', 'foe'); o.q = _cb.cpq.map(q => [q.id, q.side, !!q.M]); _ccTell(_cb.foes[0], ty('action')[0], ''); o.foe = _cb.cpq.slice(1).map(q => q.side); const v = CARD_BATTLE.montage; CARD_BATTLE.montage = false; _cb.cpq = []; cardPlayed(ty('team')[0], 'you'); o.off = _cb.cpq.length; CARD_BATTLE.montage = v; for (let i = 0; i < 20; i++) _simStep(false); o.up = cardPlayUp(); return o; })()`);
        same(r, { on: true, team: true, action: true, modify: false, setup: 0, q: [['undertow', 'foe', true]], foe: ['foe'], off: 0, up: false }, 'which cards');
    });
    check('"head forward" from his first card of the battle on, and not before it; "make them move in their own unique way and then maybe two different ways": he and every rival two acts each, a strike and a gathering', () => {
        const r = J(`(function(){ __go(); _cb.cpYou = null; const o = { was: cardPlayStance() }; cardPlayQueue('undertow', 'foe', null); o.foe = cardPlayStance(); cardPlayQueue('undertow', 'you', null); o.you = cardPlayStance(); _cb.cpq = []; o.none = circuitRobots().filter(x => !CARD_ACT.D[x.id]).map(x => x.id); const num = v => typeof v === 'number' ? Number.isFinite(v) : Array.isArray(v) ? v.every(num) : v && typeof v === 'object' ? Object.values(v).every(num) : true; o.bad = Object.keys(CARD_ACT.D).filter(k => ['strike', 'gather'].some(m => !CARD_ACT.D[k][m] || [0, 300, 700, 5000].some(t => { const A = CARD_ACT.at(k, m, t, 560); return !num(A) || [-1, 0, 200, 600].some(q => !num((CARD_PLAY_POSE[k] || CARD_PLAY_POSE.any)(t, q, t / 1000, A, CARD_PLAY_WAY[k]))); }))); return o; })()`);
        same(r, { was: false, foe: false, you: true, none: [], bad: [] }, 'stance');
    });
    check('THE SCENES ("Build them all"; "Mix the two"): the element the scene, the play style what moves over it; each card that is shown has both; a card of neither element nor style none missing', () => {
        const r = J(`(function(){ const o = { of: ['mend', 'rally', 'undertow', 'contagion', 'hold_the_line', 'flash_freeze', 'res_miasma'].map(id => { const s = CARD_SCENE.of(id); return s.back + '+' + s.bits; }), bad: [] }; for (const id of Object.keys(CARD_CHANCE)) { const C = CARD_CHANCE[id], k = tacticType(id); if (!C.team && !['setup', 'action', 'resonance'].includes(k)) continue; const s = CARD_SCENE.of(id); if (!s || !CARD_SCENE.S[s.back].back || !CARD_SCENE.S[s.bits].bits || (C.el && s.back !== C.el) || (!C.el && !C.team && s.back !== cardArchetypes(id)[0])) o.bad.push(id); } return o; })()`);
        same(r, { of: ['blossom+heal', 'heal+heal', 'water+move', 'toxic+status', 'team+team', 'ice+team', 'toxic+toxic'], bad: [] }, 'scenes');
    });
    check('THE PLAY STYLES ("the little archetypes they need to have real meaning"; "there\'s a difference between your players moving and the enemy players moving, those are two different archetypes"): every card shown that has a style has its live picture, and every one a living scene; MOVE your own, SHOVE the enemy\'s', () => {
        const r = J(`(function(){ const o = { st: ['stalk', 'swap', 'undertow', 'tidal_surge', 'phase_swap_tc', 'hold_the_line'].map(cardPlayStyle), way: [CARD_SHOVE.undertow, CARD_SHOVE.tidal_surge, CARD_SHOVE.phase_swap_tc], bad: [] }; for (const id of Object.keys(CARD_CHANCE)) { const C = CARD_CHANCE[id], k = tacticType(id); if (!C.team && !['setup', 'action'].includes(k)) continue; const s = cardPlayStyle(id); if ((s ? !CARD_STORY.has(s) : cardArchetypes(id).length) || !CARD_SKY.F[CARD_SCENE.of(id).back]) o.bad.push(id); } o.mood = ['attack', 'status', 'shove', 'move', 'harvest', 'heal'].map(CARD_ACT.mood); return o; })()`);
        same(r, { st: ['move', 'move', 'shove', 'shove', 'shove', 'team'], way: [-1, 1, 0], bad: [], mood: ['strike', 'strike', 'strike', 'gather', 'gather', 'gather'] }, 'styles');
    });
    check('"4", the screen takeover (of five ideas for him: "the robot, is going crazy [...] He\'s going up too far, and his tentacles, they look weird"): his body nearly still, his wires left to hang; his screen types the card\'s name, then the style\'s symbol on each blow and a strike\'s four red faces (the owner\'s picks), a gathering\'s his own dashes', () => {
        const r = J(`(function(){ const o = { most: 0, reach: false }, see = (style, mood) => { const L = []; for (let t = 0; t < 9000; t += 20) { const A = CARD_ACT.at('you', mood, t, CARD_PLAY.card), P = CARD_PLAY_POSE.you(t, -1, t / 1000, A), s = cardPlayScreen(t, A, style, 'VOID PULL', mood), k = s.as === 'face' ? s.face : s.as === 'icon' ? s.icon : s.as; if (t > 800) o.most = Math.max(o.most, Math.abs(P.pitch), Math.abs(P.yaw), Math.abs(P.roll)); if (P.reach) o.reach = true; if (s.red !== (mood === 'strike') && ['face', 'icon'].includes(s.as)) L.push('colour'); if (L[L.length - 1] !== k && !L.includes(k)) L.push(k); } return L; }; o.strike = see('shove', 'strike'); o.gather = see('heal', 'gather'); o.none = see(null, 'gather').includes('icon'); o.still = o.most < 0.35; delete o.most; return o; })()`);
        same(r, { reach: false, strike: ['boot', 'snow', 'name', 'roar', 'mad', 'narrow', 'shove', 'snarl'], gather: ['boot', 'snow', 'name', 'heal'], none: false, still: true }, 'his screen');
    });
    if (!findChromium()) console.log('\nno Chromium on this machine: the page checks are skipped');
    else {
        group('IN A REAL BROWSER, the players\' battle');
        const R = realPage('dev&engine=3d&cam=low&battles=cards&instinct&tutorial=skip&uniform', HEAD + BATTLE + `
      var fake = 5000; window._perfNow = function () { return fake; }; _mzCalm = false; if (V.dry) V.dry(false); V.show(true); _simStep(true); _simStep(true); var cv = document.getElementById('view3dCanvas'), px = function (x, y) { var c = document.createElement('canvas'); c.width = c.height = 1; var g = c.getContext('2d'); g.drawImage(cv, Math.round(cv.width * x), Math.round(cv.height * y), 1, 1, 0, 0, 1, 1); return g.getImageData(0, 0, 1, 1).data[3]; }, body = function () { var c = document.createElement('canvas'); c.width = 60; c.height = 40; var g = c.getContext('2d'); g.drawImage(cv, 0, 0, 60, 40); var d = g.getImageData(0, 0, 60, 40).data, n = 0; for (var i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n / 2400; };
      o.world = px(0.02, 0.02); o.soft = [CARD_SKY.soft(), CARD_SKY.ready('water')]; CARD_SKY.force = true; _cb.cpq = []; cardPlayQueue('undertow', 'you', null); o.next = battleHolds(fake); o.up = [cardPlayUp(), cv.style.zIndex, QA('.cp .mz-wall .fc-card').length]; cardPlayDraw(fake = 5000 + 1800); o.cut = [(cardPlayDraw(fake), px(0.98, 0.02)), (cardPlayDraw(fake), body())]; o.card = +Q('.cp .mz-card').style.opacity; o.text = Q('.cp .mz-txt').textContent; o.scene = [QA('.cp .mz-sky > canvas').length, _cp.sky, QA('.cp-tv .tv-in').length, _cp.cast.all.length]; for (var q = 0; q < 6; q++) cardPlayDraw(fake += 60); var lit = function (x) { var d = x.getContext('2d').getImageData(0, 0, x.width, x.height).data, n = 0; for (var i = 3; i < d.length; i += 400) if (d[i] > 20) n++; return Math.round(100 * n / (d.length / 400)); }; o.tv = [lit(Q('.cp-tv .tv-in')), lit(Q('.cp-tv .tv-out')) > 0, _cp.cast.all.every(function (c) { return c.on; })];
      cardPlayDraw(fake = 5000 + 60000); o.still = [cardPlayUp(), battleHolds(fake)]; Q('.mz-front').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); cardPlayDraw(fake += 400); o.tap = [battleHolds(fake), cv.style.zIndex]; cardPlayDraw(fake += 300); o.end = [cardPlayUp(), QA('.mz').length]; if (V.dry) V.dry(false); _simStep(true); o.after = px(0.02, 0.02);
      done(); })();` + TAIL);
        check('his own body, cut out before his card; it holds however long, until a tap anywhere; then the battle again, whole', () => {
            ok(R && !R.none && !R.threw, 'the page: ' + JSON.stringify(R && (R.threw || R.errs))); same(R.errs, [], 'errors'); same([R.world, R.next], [255, true], 'the loop holds'); same(R.soft, [true, false], 'no graphics card here: the still scene, unless asked for'); same(R.up, [true, '9001', 1], 'up'); same(R.cut[0], 0, 'see-through at the corner'); ok(R.cut[1] > 0.03 && R.cut[1] < 0.6, 'the body: ' + R.cut[1]); same(R.card, 1, 'the card'); same(R.scene, [1, true, 1, 1], 'the living scene, the live picture, its one enemy'); same(R.tv, [100, true, true], 'the live picture drawn, its creature filmed'); ok(/^YOU \u00b7 SETUP \u00b7 SHOVEUNDERTOWTAP$/.test(R.text), 'its words: ' + R.text);
            same(R.still, [true, true], 'a minute on'); same(R.tap, [false, '-1'], 'the tap'); same(R.end, [false, 0], 'over'); same(R.after, 255, 'whole again');
        });
    }

    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
