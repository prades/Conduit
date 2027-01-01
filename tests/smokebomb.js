// SMOKE BOMB (the owner, 2026-12-29: "it'd be cool to have like a smoke bomb card that lowers accuracy for a few terms"; by question box: "The whole battlefield", "Everyone, both sides", "3 turns, thinning out", "30 less";
// and of its look, "It doesn't need a dramatic battle aesthetic", then a huge thin sheet, maybe two; js/smokebomb.js, docs/CARD-REDESIGN.md §6.16). Checked in real battles, yours and a robot's.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { a = typeof a === 'object' ? JSON.stringify(a) : a; b = typeof b === 'object' ? JSON.stringify(b) : b; if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.setup = false; /* (the cards themselves, in any part of a round; when SETUP takes them: tests/setupphase.js) */ CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.power = 10; f.health = f.maxHealth = 1000; f.cards = [null, null]; });
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };
        globalThis.__DECK = { 'tactic:smoke_bomb': 2, 'tactic:focus': 2, 'tactic:pierce': 2, 'tactic:res_thin_air': 2, 'energy:toxic': 6, 'energy:flux': 6 };
        globalThis.__go = (id, deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); deck = deck || __DECK; deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i);
            if (!__fight(id || 'carrier_fire')) return false; for (const u of _cbSquad().concat(_cb.foes)) if (u) { u.health = u.maxHealth = 1e6; } return true; };
        globalThis.__deal = (tac, en) => { const T = _cb.tc, E = _cb.en; for (const id of T.hand.splice(0)) T.pool.push(id); for (const el of E.hand.splice(0)) E.pool.push(el); for (const id of tac) { const i = T.pool.indexOf(id); if (i >= 0) T.pool.splice(i, 1); T.hand.push(id); } for (const el of en || []) { const i = E.pool.indexOf(el); if (i >= 0) E.pool.splice(i, 1); E.hand.push(el); } T.fresh = []; _cb.pile = null; _cbPileSync(_cb); };
        globalThis.__u = r => _cbSquad().find(u => u.role === r);
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) cardBattlePlay(__u('camper'), 'block'); if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };
        globalThis.__log = re => (_cb.log || []).map(l => l.t || l.text || '').filter(t => re.test(t));
        globalThis.__single = u => cardBattleSingle(u, 'basic', null);
        /* the roll asked with the worst of dice: it misses with the chance it was given (100: it rolls none) */ globalThis.__chance = (u, t) => { const q = CARD_BATTLE.deal.rnd; CARD_BATTLE.deal.rnd = () => 0.99999; try { const m = _cbRolls(u, t, __single(u), false, false, 'basic'); return m ? Math.round(m.p * 100) : 100; } finally { CARD_BATTLE.deal.rnd = q; } };`);

    group('THE CARD');
    const D = J(`(function(){ const id = 'smoke_bomb', C = CARD_CHANCE[id], I = cardInfo({ k: 'tactic', id }); return { d: [C.name, tacticType(id), C.el, ['brawler', 'sniper', 'camper'].map(r => tacticCostFor(id, r)).join(''), cardMakerOf(id), tacticRarity(id), cardArchetypes(id).join('+'), cardBackOf(id)].join('|'), haze: C.haze, face: C.face, info: !!I && !!I.good && !!I.bad && I.know.length > 10, frame: cardMakerFrame('elsewhere', 'action', 'blind') }; })()`);
    check('SMOKE BOMB: an ACTION card for 2, any class, ELSEWHERE\'s; no kind of its own, so its company\'s colour; 30, 20 and 10 points of ACCURACY over 3 turns, and its face says each', () => {
        same(D.d, 'SMOKE BOMB|action|flux|222|elsewhere|refined||blind', 'the card'); same(D.haze, [30, 20, 10], 'the numbers'); for (const n of D.haze) ok(D.face.indexOf('\u2212' + n) > 0, 'its face says ' + n); ok(/Both sides/.test(D.face), 'both sides'); ok(D.info, 'its pane');
        ok(fs.existsSync(path.join(ROOT, 'img/goods/smoke_bomb.webp')) && fs.existsSync(path.join(ROOT, 'img/goods/frame-elsewhere-action-blind.webp')), 'its picture and its frame');
    });

    group('IN A BATTLE');
    const B = J(`(function(){ const o = {}; o.go = __go(); const who = _cbSquad().concat(_cb.foes.filter(_cbFoeOk)), S = who.filter(__single), y = S.find(u => _cb.foes.indexOf(u) < 0), z = S.find(u => _cb.foes.indexOf(u) >= 0);
        o.have = [!!y, !!z]; const foe = _cb.foes.filter(_cbFoeOk)[0], f = _cbSquad().find(u => u !== y) || y, ch = () => [y ? __chance(y, foe) : null, z ? __chance(z, y) : null], spread = () => { const q = CARD_BATTLE.deal.rnd; CARD_BATTLE.deal.rnd = () => 0.99999; try { return [y, z].map(u => u ? _cbRolls(u, u === y ? foe : y, false, false, false, 'basic') : null); } finally { CARD_BATTLE.deal.rnd = q; } }, chain = () => { const q = cardBattleChain; cardBattleChain = () => true; try { _cbChainArm(y, 'basic', null); return _cb.chain ? Math.round(_cb.chain.p * 100) : 100; } finally { cardBattleChain = q; _cb.chain = null; } };
        o.before = ch(); o.wide0 = spread(); o.chain0 = chain(); _cb.waves = []; __deal(['smoke_bomb', 'focus'], ['flux', 'flux', 'toxic']); o.played = [cardBattlePlay(f, 'chance', 'smoke_bomb', true), String((_cb.say || {}).text || '')]; o.waves = (_cb.waves || []).length; o.on = ch(); o.wide1 = spread(); o.chain1 = chain(); o.view = (v => v && [v.turn, v.r, v.who.length, v.who.indexOf(player) >= 0, Math.max(...cardHexRoom().cells.map(c => Math.hypot(c[0] - v.x, c[1] - v.y))), v === cardHazeView()])(cardHazeView());
        y._cbFocus = 2; o.focus = __chance(y, foe); y._cbFocus = 0; o.say = cardHazeSay();
        /* taken back before END TURN */ o.undo = [cardBattleUndo ? !!cardBattleUndo() : null, cardHaze(), ch(), _cb.tc.hand.indexOf('smoke_bomb') >= 0];
        /* again, with a RESONANCE up: both stay */ __deal(['smoke_bomb'], ['flux', 'flux']); _cb.res = { id: 'res_thin_air', C: CARD_CHANCE.res_thin_air, by: f, round: _cb.round }; o.both = [cardBattlePlay(f, 'chance', 'smoke_bomb', true), !!_cb.res, !!cardHaze(), __chance(y, foe)]; _cb.res = null;
        o.turns = []; for (let i = 0; i < 4; i++) { const h = cardHaze(); o.turns.push([h ? h.cut : 0, h ? h.left : 0, __chance(y, _cb.foes.filter(_cbFoeOk)[0])]); for (const u of _cbSquad().concat(_cb.foes)) if (u) u.health = u.maxHealth = 1e6; __deal([], []); if (i < 3 && !__end()) { o.turns.push('no round'); break; } }
        o.log = [__log(/THE SMOKE THINS/).length, __log(/THE SMOKE HAS CLEARED/).length]; o.gone = [_cb.haze, cardHazeView()]; return o; })()`);
    check('everyone\'s ACCURACY is 30 less at once, yours and the robot\'s: a 95% shot becomes 65%; the line on the screen says how much, how long, and for whom', () => {
        ok(B.go && B.have[0], 'a battle with one of yours that rolls'); ok(B.played[0], 'played: ' + B.played[1]); same(B.on[0], B.before[0] - 30, 'yours'); if (B.have[1]) same(B.on[1], B.before[1] - 30, 'theirs'); same(B.say, 'ACCURACY \u221230 \u00b7 3 TURNS LEFT \u00b7 BOTH SIDES', 'the line');
    });
    check('an attack that rolls no ACCURACY is as sure as ever: the spread attacks, and FOCUS on a single shot', () => { same([B.wide0, B.wide1], [[null, null], [null, null]], 'spread'); same(B.focus, 100, 'FOCUS'); });
    check('a chain rolls at each link, and each link feels the smoke', () => same(B.chain1, B.chain0 - 30, 'a link'));
    check('its look: no wave; the smoke reaches past every tile of the field, and knows who stands in it, you too', () => { same(B.waves, 0, 'waves'); same(B.view[0], 1, 'the turn'); ok(B.view[1] > B.view[4] + 0.5 && B.view[1] <= 7.6, 'it reaches ' + B.view[1] + ', the furthest tile ' + B.view[4]); ok(B.view[2] >= 3 && B.view[2] <= 10, 'who stands in it: ' + B.view[2]); ok(B.view[3], 'you'); ok(B.view[5], 'nothing made anew a frame'); });
    // the sheets themselves (view3d/attacks_smoke.js), with three.js and no picture drawn
    { const T = require('../vendor/three.min.js'), scene = new T.Scene(), GM = { frame: 0, battleSmoke: null }, stats = {}, hooks = []; let lowG = false; const at = { x: 1, y: 2 };
      new Function('return ' + rd('view3d/attacks_smoke.js').replace(/^(\/\/.*\n)+/, ''))()({ T, GM, env: { scene }, clamp: (v, a, b) => v < a ? a : v > b ? b : v, low: () => lowG, floorY: () => 0, hooks, stats });
      const turn = n => { GM.battleSmoke = n ? { turn: n, at: 0, x: 3, y: 4, r: 6, who: [at] } : null; for (let i = 0; i < 5; i++) { GM.frame += 60; hooks[0].begin(); } return [stats.smokeSheets, scene.children.filter(m => m.visible).map(m => m.material.uniforms)]; };
      check('two huge thin sheets the first turn, thinner and torn the second, one the last, then none; one on LOW graphics; see-through, and they open round a creature', () => { same(turn(0)[0], 0, 'none before it'); const a = turn(1), A = a[1].map(u => [u.uA.value, u.uCut.value]), W = a[1][0].uWho.value[0]; same([W.x, W.y, W.z], [1, 2, 1], 'who'); same(scene.children.map(m => [m.position.x, m.position.z, m.material.transparent, m.material.depthWrite]), [[3, 4, true, false], [3, 4, true, false]], 'where');
        ok(A.every(v => v[0] < 0.8), 'see-through'); const b = turn(2), C = b[1].map(u => [u.uA.value, u.uCut.value]); same([a[0], b[0]], [2, 2], 'two'); ok(C.every((v, i) => v[0] < A[i][0] && v[1] > A[i][1]), 'thinner: ' + JSON.stringify([A, C])); same(turn(3)[0], 1, 'the last'); same(turn(0)[0], 0, 'gone'); lowG = true; same(turn(1)[0], 1, 'LOW'); }); }
    check('taken back before END TURN, the field is as it was and the card back in the hand', () => { same(B.undo[1], null, 'no smoke'); same(B.undo[2], B.before, 'the chances'); ok(B.undo[3], 'the card'); });
    check('with a RESONANCE on the field both stay (THIN AIR\'s 10 less and the smoke\'s 30)', () => { same(B.both, [true, true, true, B.before[0] - 40], 'both'); });
    check('it thins out: 30, then 20, then 10, a turn each, then it is gone, and the log says so', () => { same(B.turns.map(t => t[0]), [30, 20, 10, 0], 'the points'); same(B.turns.map(t => t[1]), [3, 2, 1, 0], 'the turns left'); same(B.turns[3][2], B.before[0], 'the chance after'); same(B.log, [2, 1], 'the log'); same(B.gone, [null, null], 'gone'); });

    group('THE ROBOTS, BY THE SAME RULES');
    const R = J(`(function(){ const o = {}; o.go = __go('carrier_flux'); const R = _cb.rob, forms = _cb.foes.filter(_cbFoeOk), yours = _cbSquad().filter(u => _cbAlive(u)), a = forms[0], N = _ccRoundPlan(R, forms, yours); R.plays = new Map(); const s0 = cardBattleSingle, t0 = _ccThreat, c0 = _cbCanHit;
        const ask = (reach, singles) => { R.tc.hand = ['smoke_bomb']; R.en.on.set(a, ['flux', 'flux', 'flux']); const P = { mods: [], act: null, paid: [] }; cardBattleSingle = u => yours.indexOf(u) >= 0 ? yours.indexOf(u) < singles : false; _ccThreat = () => 1; _cbCanHit = () => true; try { return [_ccSmoke(R, N, a, P, reach, forms, yours, id => _ccCan(a, _ccCost(a, id), _ccOwn(id), 0) ? _ccCost(a, id) : -1), P]; } finally { cardBattleSingle = s0; _ccThreat = t0; _cbCanHit = c0; } };
        o.no = [ask(true, 3)[0], ask(false, 1)[0]]; _cb.haze = { id: 'smoke_bomb', C: CARD_CHANCE.smoke_bomb, by: a, side: 'foe', round: _cb.round, at: 0 }; o.no.push(ask(false, 3)[0]); _cb.haze.round = _cb.round - 2; o.last = ask(false, 3)[0]; _cb.haze = null;
        const S = ask(false, 2); o.yes = [S[0], S[1].act, S[1].now]; const y = yours.find(__single), hp0 = y ? _ccHitP(y, a, forms, 'basic', null) : 0; R.plays = new Map([[a, S[1]]]); R.played = []; circuitCardsNow(); o.up = cardHaze(); o.hp = y ? Math.round((hp0 - _ccHitP(y, a, forms, 'basic', null)) * 100) : null; o.word = circuitCardsSlot(a, null, false); o.log = __log(/SMOKE BOMB/).length;
        const n = L => Object.values(L).reduce((p, q) => p + q, 0); o.decks = CIRCUIT_DECKS.carrier_flux.stages.map(s => n(s.tactics) + ':' + (s.tactics.smoke_bomb || 0)).join(); return o; })()`);
    check('a robot throws one only with a form that cannot strike, against two of yours or more that can miss, and never into smoke that is still thick (the last of it, it may)', () => { ok(R.go, 'a battle'); same(R.no, [false, false, false], 'when not'); same(R.last, true, 'on the last of it'); same(R.yes, [true, 'smoke_bomb', 'smoke_bomb'], 'when'); });
    check('its smoke goes up as the round plays out, 30 at first, on both sides; it reckons its own chances through it; said in the log and as its turn', () => { ok(R.up && R.up.cut === 30 && R.up.side === 'foe' && R.up.left === 3, 'up: ' + JSON.stringify(R.up)); if (R.hp !== null) ok(R.hp > 15 && R.hp <= 30, 'its reckoning: ' + R.hp); same(R.word, 'SMOKE BOMB', 'its turn'); ok(R.log > 0, 'the log'); });
    check('the FLUX Carrier has one in its two later decks, which are as big as they were', () => { same(R.decks, '10:0,11:0,12:1,13:1', 'the decks'); });

    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
