// THE MONTAGE, AND BLOWS THAT READ (js/montage.js, view3d/impacts.js, view3d/gameview.js montage, view3d/core.js cutDraw and dim; docs/BATTLE-LOOK.md §13; the owner, 2027-01-01): what has a montage, what is held, lit and
// dimmed as an attack lands, in real battles; and in a real browser the picture itself (no Chromium: it says so and passes).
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
    group('THE MONTAGE (the owner, 2027-01-01: "a new Yu-Gi-Oh! style montage style zoom in on the creature and the cards that they play")');
    check('"Only the biggest plays": an attack its cards make hit for double or more, an Ultimate; not one under double, not a plain hit, not a walk or a turn lost; "Yes, both sides"', () => {
        const r = J(`(function(){ const o = { on: __go() }, f = __u('brawler'), e = _cb.foes.find(_cbFoeOk); o.two = __of(f, 'basic', ['double_dose']); o.six = __of(f, 'basic', ['double_dose', 'wrecking_ball'], true); o.late = __of(f, 'basic', [], true); o.plain = __of(f, 'basic', []); o.ult = __of(f, 'ult', []); o.foe = __of(e, 'basic', ['double_dose']); o.foeUlt = __of(e, 'ult', []);
            const T = __turn(f, 'basic', ['double_dose']); T.walk = [[0, 0]]; o.walk = montageOf(T); T.walk = null; T.lost = 1; o.lost = montageOf(T); __calm(); return o; })()`);
        same(r.on, true, 'a battle'); same(r.two, ['boost', 'you', 2, ['double_dose'], 'DOUBLE DOSE'], 'double'); same(r.six.slice(0, 4), ['boost', 'you', 6, ['double_dose', 'wrecking_ball', 'late_bloom']], 'all three'); same([r.late, r.plain, r.walk, r.lost], [null, null, null, null], 'less');
        same(r.ult.slice(0, 2), ['ult', 'you'], 'an Ultimate'); same(r.foe.slice(0, 3), ['boost', 'foe', 2], 'theirs'); same(r.foeUlt.slice(0, 2), ['ult', 'foe'], 'their Ultimate');
    });
    check('once a turn, as the turn begins; a SETUP card of either side has one; off the players\' screen none; the rounds play on without a picture', () => {
        const r = J(`(function(){ const o = {}; _cb.montages = 0; const T = __turn(__u('brawler'), 'basic', ['double_dose']); montageTurn(T); montageTurn(T); o.one = _cb.montages; __calm(); montageSetup(__u('camper'), 'smoke_bomb', 'you'); o.setup = [_cb.montages, _cb.montaged.kind, _cb.montaged.name]; const v = CARD_BATTLE.montage; CARD_BATTLE.montage = false; montageTurn(__turn(__u('brawler'), 'basic', ['double_dose'])); o.off = [_cb.montages, battleSpot(), battleImpacts(), battleGlow().length]; CARD_BATTLE.montage = v; __calm(); o.up = montageUp();
            __go(); _cb.montages = 0; cardBattleModify(__u('brawler'), 'double_dose', 'basic'); o.round = __end(); return o; })()`);
        same(r.one, 1, 'once'); same(r.setup, [2, 'setup', 'SMOKE BOMB'], 'SETUP'); same(r.off, [2, null, null, 0], 'switched off'); same([r.up, r.round], [false, true], 'played on');
    });
    group('BLOWS THAT READ ("Freeze when it hits, Bigger attack effects, Dim everything else, Glow from its cards")');
    check('FREEZE: a blow holds the game a moment from its second frame on, longer for a bigger one, and then lets go; the fourth blow of a turn holds nothing', () => {
        const r = J(`(function(){ const o = {}, f = __u('brawler'), e = _cb.foes.find(_cbFoeOk), step = n => { for (let i = 0; i < n; i++) _simStep(false); }, hold = share => { _hs = null; _bi.length = 0; const T = __turn(f, 'basic'); const q = _cbTurnTick; _cbTurnTick = () => {}; battleBlow(e, f, e.maxHealth * share, 'fire', null); const ms = _hs && _hs.ms, a = battleHolds(1000); step(3); const b = battleHolds(1000), c = battleHolds(1000 + ms - 5), d = battleHolds(1000 + ms + 5), g = _hs; for (let i = 0; i < 4; i++) { step(7); battleBlow(e, f, 1e5, 'fire', null); } const n = T.hitStops; _cbTurnTick = q; __calm(); _hs = null; return [Math.round(ms), a, b, c, d, g, n]; };
            o.small = hold(0.05); o.big = hold(0.6); return o; })()`);
        same(r.small.slice(1), [false, true, true, false, null, 3], 'held, let go'); ok(r.big[0] > r.small[0] && r.big[0] <= 205 && r.small[0] >= 75, 'how long: ' + r.small[0] + ', ' + r.big[0]);
    });
    check('THE BURST: of its kind of damage, in the attacker\'s element colour, as big as the share of health it took; many at once on one body are one; gone in 40 frames; none from burning or a follower\'s own', () => {
        const r = J(`(function(){ const o = {}, f = __u('brawler'), e = _cb.foes.find(_cbFoeOk); _bi.length = 0; __turn(f, 'basic'); battleBlow(e, f, e.maxHealth * 0.25, null, { type: 'slashing' }); battleBlow(e, f, e.maxHealth * 0.5, null, null); const b = battleImpacts()[0]; o.b = [_bi.length, b.type, b.el, b.k, b.col === cardArtElementColour('fire')]; battleBlow(e, null, 5); battleBlow(f, f, 5); o.none = _bi.length; b.at -= 41; o.gone = battleImpacts().length; __calm(); return o; })()`);
        same(r, { b: [1, 'slashing', 'fire', 0.5, true], none: 1, gone: 0 }, 'the burst');
    });
    check('DIM: the attacker and the one it strikes while the attack plays, in and out by the game\'s frames; none on a walk or while you plan', () => {
        const r = J(`(function(){ const o = {}, f = __u('brawler'), e = _cb.foes.find(_cbFoeOk); _bSpot = null; o.plan = battleSpot(); const q = _cbTurnTick; _cbTurnTick = () => {}; const T = __turn(f, 'basic'); battleSpot(); for (let i = 0; i < 40; i++) _simStep(false); let s = battleSpot(); o.on = [s.a.x === f.x, s.b.x === e.x, s.k > 0.5]; T.walk = [[0, 0]]; for (let i = 0; i < 60; i++) { _simStep(false); battleSpot(); } o.walk = battleSpot(); _cbTurnTick = q; __calm(); return o; })()`);
        same(r, { plan: null, on: [true, true, true], walk: null }, 'dimmed');
    });
    check('GLOW: one with a card on its attack glows from the round\'s start until its blow lands, either side\'s, as a mark on its body; nothing of it while you plan', () => {
        const r = J(`(function(){ const o = {}, f = __u('brawler'), g = __u('camper'), e = _cb.foes.find(_cbFoeOk), aura = u => cardBattleStateMarks().filter(m => m.u === u && m.kind === 'aura' && m.cards).length; f._cbMods = [{ on: 'basic', C: CARD_CHANCE.double_dose }]; o.plan = aura(f); const T = __turn(f, 'basic', ['double_dose']); g._cbMods = [{ on: 'basic', C: CARD_CHANCE.double_dose }]; e._cbModsOn = [CARD_CHANCE.double_dose]; f._cbMods = null; o.on = [aura(f), aura(g), aura(e)]; T.hit = _cbF(); o.hit = [aura(f), aura(g), aura(e)]; __calm(); return o; })()`);
        same(r, { plan: 0, on: [1, 1, 1], hit: [0, 1, 1] }, 'the glow');
    });
    if (!findChromium()) console.log('\nno Chromium on this machine: the page checks are skipped');
    else {
        group('IN A REAL BROWSER, the players\' battle');
        const R = realPage('dev&engine=3d&cam=low&battles=cards&instinct&tutorial=skip&uniform', HEAD + BATTLE + `
      var fake = 5000; window._perfNow = function () { return fake; }; _mzCalm = false; if (V.dry) V.dry(false); V.show(true); _simStep(true); _simStep(true); var cv = document.getElementById('view3dCanvas'), px = function (x, y) { var c = document.createElement('canvas'); c.width = c.height = 1; var g = c.getContext('2d'); g.drawImage(cv, Math.round(cv.width * x), Math.round(cv.height * y), 1, 1, 0, 0, 1, 1); return g.getImageData(0, 0, 1, 1).data[3]; }, body = function () { var c = document.createElement('canvas'); c.width = 60; c.height = 40; var g = c.getContext('2d'); g.drawImage(cv, 0, 0, 60, 40); var d = g.getImageData(0, 0, 60, 40).data, n = 0; for (var i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n / 2400; };
      o.world = px(0.02, 0.02); var f = _cbSquad()[0], M = { u: f, side: 'you', kind: 'boost', cards: ['double_dose', 'wrecking_ball'], by: 4, name: 'DOUBLE DOSE + WRECKING BALL' }; o.shown = montageShow(M); o.up = [montageUp(), battleHolds(fake), cv.style.zIndex, QA('.mz-cards .fc-card').length, QA('.mz-wall .fc-card').length];
      montageDraw(fake = 5000 + 800); var K = QA('.mz-cards .mz-card'); o.cards = K.map(function (e) { var b = e.getBoundingClientRect(); return b.left > innerWidth * 0.3 && b.right < innerWidth + 90 && +e.style.opacity === 1; }); _simStep; o.cut = [(montageDraw(fake), px(0.98, 0.02)), (montageDraw(fake), body())];
      montageDraw(fake = 5000 + 1500); o.near = body(); o.text = Q('.mz-txt').textContent; o.wall = +QA('.mz-wall .mz-card')[0].style.opacity > 0.7 && +K[0].style.opacity === 0; Q('.mz-front').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); montageDraw(fake); o.skip = [battleHolds(fake), Q('.mz-flash').style.opacity === '1', cv.style.zIndex]; montageDraw(fake += 400); o.end = [montageUp(), QA('.mz').length, cv.style.zIndex]; _simStep(true); o.after = px(0.02, 0.02);
      var H = V.hits, e = _cb.foes.find(_cbFoeOk), q = _cbTurnTick; _cbTurnTick = function () {}; _cb.playing = true; _cb.turn = { who: 'act', f: f, kind: 'basic', target: e, t0: _cbF(), hit: 0 }; battleSpot(); step(30); _bi.length = 0; battleBlow(e, f, e.maxHealth * 0.5, 'fire', null); if (V.dry) V.dry(false); _simStep(true); o.hits = V.stats.hits; o.made = H.made; _cb.playing = false; _cb.turn = { who: 'you', t0: _cbF() }; step(45); if (V.dry) V.dry(false); _simStep(true); o.hits2 = V.stats.hits; _cbTurnTick = q; _cb.playing = false; _cb.turn = { who: 'you', t0: _cbF() };
      o.order = QA('#cbScreen .un-order .uo').length; o.all = cardBattleRoundOrder().length; dialogueClear(); dialogueSay('suds', 'HELLO.', { now: true }); _uniOrder(); o.said = [dialogueOn(), Q('#cbScreen .un-order').classList.contains('on')]; dialogueClear(); _uniOrder(); o.said.push(Q('#cbScreen .un-order').classList.contains('on'));
      done(); })();` + TAIL);
        check('the creature\'s own body, cut out over its cards: the canvas see-through round it and lifted over them, the game held; a tap goes to the flash; then the battle again, whole', () => {
            ok(R && !R.none && !R.threw, 'the page: ' + JSON.stringify(R && (R.threw || R.errs))); same(R.errs, [], 'errors'); same([R.world, R.shown], [255, true], 'shown'); same(R.up, [true, true, '9001', 2, 2], 'up'); same(R.cards, [true, true], 'its cards down beside it'); same(R.cut[0], 0, 'see-through at the corner'); ok(R.cut[1] > 0.02 && R.cut[1] < 0.6, 'the body: ' + R.cut[1]); ok(R.near > R.cut[1], 'closer: ' + R.near + ' over ' + R.cut[1]);
            ok(/DOUBLE DOSE \+ WRECKING BALL\u00d74 DAMAGE/.test(R.text), 'its words: ' + R.text); same(R.wall, true, 'its card the wall behind'); same(R.skip, [false, true, '-1'], 'a tap'); same(R.end, [false, 0, '-1'], 'over'); same(R.after, 255, 'the battle whole again');
        });
        check('a blow\'s burst is drawn on the body and is gone again; the line of portraits holds everyone, and is away while somebody speaks (it lay over a robot\'s opening words)', () => { ok(R.hits >= 1 && R.made >= 1, 'bursts ' + R.hits); same(R.hits2, 0, 'gone'); ok(R.order > 0 && R.order === R.all, 'portraits ' + R.order + ' of ' + R.all); same(R.said, [true, false, true], 'somebody speaks'); });
    }

    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
