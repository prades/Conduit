// THE NOVICE'S PLAY TEST, WHAT IT FOUND AND WHAT WAS PUT RIGHT (2027-01-02; the owner: "Go ahead and address his concerns in the project hot fix schedule"; docs/HOTFIX-SCHEDULE.md): the dice go with their
// battle, so DICE CORE opens again after it; a card taken back is not read out as played; QUICK STEP with JAB says three orders; in the tutorial the first MOVE always works, no egg of the robot's rises out of
// reach and the camera keeps still; a robot tapped from afar is walked to; the map names the hexagon floor's rooms and shows who you are sent to. (The close-ups with nobody in them: tests/montage.js and
// tests/cardplay.js, on the players' own camera since. The page after the tutorial's battles: tests/results.js. Two taps to evolve: tests/evolveroom.js.)
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`CIRCUIT_DECK88.tactics = CIRCUIT_DECK88.tut;   /* (the robot fought here without its HUDDLE: your blows on its form are measured) */ gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* a battle of cards with the FIRE CARRIER, yours a Brawler, a Mage and a Technician, everyone hard to fell; on your first round */
        globalThis.__go = (deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); if (deck) { decks.length = 0; deckMake('T'); const d = decks[0]; d.cards = {}; for (const k in deck) d.cards[k] = deck[k]; } __fight('carrier_fire'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };   /* (a robot just fought is not ready at once) */
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.health = f.maxHealth = 1e6; });
        globalThis.__on = H => [...H.en.on.values()].reduce((n, L) => n + L.length, 0);
        globalThis.__all = H => { const D = _cbDiscardOf(H); return _cbPileLeft(H) + _cbPileHandN(H) + D.energy.length + D.tactic.length; };
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) { const f = _cbSquad().find(u => u.role === 'brawler' && !_cb.acted.has(u)) || _cbSquad()[0]; cardBattlePlay(f, 'basic', null, _cb.foes.filter(_cbFoeOk)[0]); } if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };`);
    const had = run('typeof followers !== "undefined" && followers.length');


    run(`globalThis.__set = (tc, en) => { _cb.tc.hand = tc.slice(); _cb.en.hand = en.slice(); _cb.en.on.clear(); if (_cbStoreOf) try { _cbStoreOf(_cb).length = 0; } catch (e) {} _cb.pile = []; _cbPileSync(_cb); _cbRefresh(); };
        globalThis.__near = (f, a) => { const q = _cbSq(a), taken = _cbSquad().concat(_cb.foes).filter(u => u !== f).map(u => _cbSq(u)), h = cardHexNb(q[0], q[1]).find(c => !taken.some(t => Math.hypot(t[0] - c[0], t[1] - c[1]) < 0.4)); f.x = f.targetX = f.visualX = h[0]; f.y = f.targetY = f.visualY = h[1]; f.path = null; _cb.slots.set(f, { x: h[0], y: h[1] }); };
        globalThis.__one = (tc, en) => { __go(); const f = _cbSquad().find(u => u.role === 'brawler'), a = _cb.foes.filter(_cbFoeOk)[0]; __near(f, a); __set(tc, en); return { f, a }; };
        globalThis.__sum = () => [_cb.tc.used.join(), (_cb.tc.gone || []).join(), _cb.en.used.length, _cb.tc.hand.join()].join(':');`);
    ok(had >= 3, 'followers');

    group('IN A BATTLE');
    check('a card taken back takes its line in the log with it, so the play-out does not read it out', () => {
        const r = J(`(function(){ const { f } = __one(['jab'], []), n = () => _cb.log.filter(e => /JAB/.test(e.text)).length, o = [n()]; cardBattlePlay(f, 'chance', 'jab', null); o.push(n()); cardBattleTcRefund(f, 'jab'); o.push(n()); return o; })()`);
        same(JSON.stringify(r), '[0,1,0]', 'its lines');
    });
    check('QUICK STEP and JAB on one follower: three orders, said as the second is placed, and +1 ORDER on it while its two tiles do not show the third', () => {
        const r = J(`(function(){ const { f, a } = __one(['quick_step', 'jab'], ['fire']), t = () => cardBattleCharged(f).map(x => x.tag).join(), o = [t()]; cardBattlePlay(f, 'chance', 'quick_step', null); o.push(t(), _cb.say.text.split(' \\u00b7 ').pop()); cardBattlePlay(f, 'chance', 'jab', null); o.push(t(), _cb.say.text.split(' \\u00b7 ').pop()); for (let i = 0; i < 4; i++) o.push(cardBattlePlay(f, 'basic', null, a)); return o; })()`);
        same(JSON.stringify(r), JSON.stringify(['', '', 'TWO ORDERS THIS ROUND', '+1 ORDER', 'THREE ORDERS THIS ROUND', true, true, true, false]), 'the orders');
    });
    check('the battle over, its dice go: a follower\'s live face is none, so DICE CORE is open', () => {
        const r = J(`(function(){ const o = []; __go(); diceBattleBegin(1); o.push(!!_diceB); cardBattleEnd(); o.push(!!_diceB); cardBattleReset(); return o; })()`); same(JSON.stringify(r), '[true,false]', 'the dice');
    });

    check('JAB and a turn\'s other marks go with their battle: in the next one its follower does not hit for half, nor says it', () => {
        const r = J(`(function(){ const { f, a } = __one(['jab'], ['fire']); cardBattlePlay(f, 'chance', 'jab', null); const R = _cb.round, o = [cardBattleJab(f, a)]; cardBattleEnd(); cardBattleReset(); __go(); const g = _cb.foes.find(_cbFoeOk); _cb.round = R; o.push(cardBattleJab(f, g), /HALF/.test(JSON.stringify(fxEntries(f).map(e => [e.id, e.name, e.marks])))); cardBattleReset(); return o; })()`);
        same(JSON.stringify(r), '[0.5,1,false]', 'its blow');
    });
    check('a win\'s pack waits for the page: queued while the battle closes, it is not torn open over the winning blow, nor before YOU WON', () => {
        const r = J(`(function(){ __one([], []); const can = resultsCan, show = resultsShow, stage = battleStageOn; resultsCan = () => true; battleStageOn = () => false; let torn = 0, page = 0; resultsShow = () => { page++; _rs.open = true; }; try { _rsOf(_cbSquad().find(u => u.isFollower)); const o = [resultsPack('one', () => { torn++; })]; resultsTick(); o.push(torn); for (const e of _cb.foes) e.health = 0; resultsEnd(); resultsTick(); o.push(torn, page); _cb.phase = 'off'; _rs.end.at = _cbF() - RESULTS.most - 5; resultsTick(); o.push(torn, page); resultsTick(); o.push(torn); _rs.open = false; resultsTick(); o.push(torn); return o; } finally { resultsCan = can; resultsShow = show; battleStageOn = stage; resultsReset(); _cb.phase = 'on'; cardBattleReset(); } })()`);
        same(JSON.stringify(r), '[true,0,0,0,0,1,0,1]', 'the pack');
    });
    check('a card of SETUP\'s own that you could not pay for as the round began says what it needed; one you could says only when it is played', () => {
        const r = J(`(function(){ const { f } = __one(['undertow'], []), why = () => (cardBattleCards(f).find(c => c.id === 'undertow') || {}).why, o = [cardSetupOn()]; _cb.setupShort = _cbSetupShort(); o.push(why()); _cb.setupShort = new Map(); o.push(why()); return o; })()`);
        same(JSON.stringify(r), '[true,"ONLY IN SETUP, BEFORE YOU PLAN \u00b7 IT NEEDED 1 ENERGY","ONLY IN SETUP, BEFORE YOU PLAN"]', 'its words');
    });

    check('a BLOCK let go on another of yours is refused in words, and nobody blocks; on nobody else, its own follower\'s, as before', () => {
        const r = J(`(function(){ const { f } = __one([], []), g = _cbSquad().find(u => u.isFollower && u !== f), K = [_cbOverBand, _cbDragAim, _cbDragAlly, _cbOntoMark, _cbRefresh], ev = { pointerId: 1, preventDefault() {}, stopPropagation() {} }, heard = []; _cbOverBand = () => false; _cbDragAim = () => true; _cbOntoMark = _cbRefresh = () => {}; const cf = _cf; _cf = null;
            const go = on => { _cbDragAlly = () => on; _cbDrag = { kind: 'block', f, pid: 1 }; try { _cbDragDrop(ev, (k, ok) => heard.push(!!ok)); } finally { _cbDrag = null; } }; let o; try { _cb.say = null; go(g); o = [/^THIS BLOCK IS .*'S .* FOR ITS OWN$/.test(_cb.say && _cb.say.text), _cb.orders.length, heard.length]; go(null); o.push(_cb.orders.map(q => q.kind + (q.f === f)).join()); } finally { [_cbOverBand, _cbDragAim, _cbDragAlly, _cbOntoMark, _cbRefresh] = K; _cf = cf; } return o; })()`);
        same(JSON.stringify(r), '[true,0,0,"blocktrue"]', 'the drop');
    });

    check('a follower let go on another of yours: it says that one is yours, not out of reach; nobody moves', () => {
        const r = J(`(function(){ const { f } = __one([], []), g = _cbSquad().find(u => u.isFollower && u !== f), q = _cbSq(g); return [_cbOrder(f, 'walk', null, { x: q[0], y: q[1], tile: true }), _cb.say.text.split(' \\u00b7 ').slice(-2).join('/'), _cb.orders.length]; })()`);
        same(JSON.stringify(r), '[false,"THAT ONE IS YOURS/PICK A FREE HEX",0]', 'the words');
    });

    check('the captions of a battle that is over bring no turn; the next battle begins at round 1, its cards dealt, nobody wearing a mark (F71)', () => {
        const r = J(`(function(){ __go(); const o = {}; _cb.playing = true; for (const a of _cb.foes) { a.health = 0; a.dead = true; } _cbRead.holdNext = true; cardBattleEnd(); _cbRead.cur = null; _cbRead.q = []; _cbReadTick(); o.turn = _cb.turn; _cbRead.pendingFinish = true; _cbReadSkip(); o.turn2 = _cb.turn;
            _cb.turn = { who: 'you', t0: 0 }; cardBattleReset(); _cb.turn = { who: 'you', t0: 0 }; __go(); o.round = _cb.round; o.who = _cb.turn && _cb.turn.who; o.hand = _cb.tc.hand.length + _cb.en.hand.length; o.marks = _cbSquad().map(f => cardBattleCharged(f).length); return o; })()`);
        same(JSON.stringify([r.turn, r.turn2, r.round, r.who]), '[null,null,1,"you"]', 'the turn and the round'); if (r.marks.some(n => n)) throw new Error(JSON.stringify(r));
    });
    check('a card\'s pull that moves nobody says so and why, over it and in the log; one that moves it says nothing (F67)', () => {
        const r = J(`(function(){ const { f, a } = __one([], []), L = () => _cb.log.filter(e => /NOT PULLED/.test(e.text)).map(e => e.text.split(' \\u00b7 ').pop()), s = _cbSq(f), o = {}, go = () => { _cb.turn = { who: 'you', t0: 0 }; a._cbPullAt = null; cardBattlePullCard(a, s[0], s[1], 2); _cbPushes(); _cbPullSaid(); }; EVOLUTIONS[a.evolved || 'x'] ? a.evolved = 'seeper' : 0; a.evolved = 'seeper';
            const near = cardHexNb(s[0], s[1])[0]; _cb.slots.set(a, { x: near[0], y: near[1] }); o.at0 = _cbHexDist(f, a); go(); o.shut = L(); o.up = floatingTexts.some(t => /NOT PULLED/.test(t.text || ''));
            const far = _cb.lay && cardHexNb(near[0], near[1]).filter(h => Math.hypot(h[0] - s[0], h[1] - s[1]) > 1.5 * Math.hypot(near[0] - s[0], near[1] - s[1]))[0]; _cb.slots.set(a, { x: far[0], y: far[1] }); a._cbBlock = true; go(); o.hold = L().pop(); o.d1 = _cbHexDist(f, a); a._cbBlock = false; o.moved = false; for (const nb of cardHexNb(s[0], s[1])) for (const h of cardHexNb(nb[0], nb[1])) { if (o.moved || _cbHexDist(f, { x: h[0], y: h[1] }) < 1) continue; _cb.slots.set(a, { x: h[0], y: h[1] }); if (_cbHexDist(f, a) !== 2) continue; const n = L().length; go(); if (_cbHexDist(f, a) === 1) { o.moved = true; o.more = L().length - n; } } return o; })()`);
        same(JSON.stringify(r), JSON.stringify({ at0: 1, shut: ['THE WAY IS SHUT'], up: true, hold: 'IT HOLDS ITS HEX', d1: 2, moved: true, more: 0 }), 'the pulls');
    });
    group('THE TUTORIAL\'S BATTLES');
    check('in the MOVE round of battle 1 the robot\'s egg keeps off the way you picked and its spot; in any other round it may take it', () => {
        const r = J(`(function(){ const { f, a } = __one([], []), can = c => _cbReachable(a).ends.indexOf(cardHexKey(c[0], c[1])) >= 0; let w = null, mid = null; for (const s of cardBattleWalkSquares(f)) { const P = _cbStepPath(f, s[0], s[1]); mid = P && P.length > 1 ? P.slice(0, -1).find(can) : null; if (mid) { w = s; break; } } if (!w) return 'no way';
            const keep = _ct.lesson, o = [_cbOrder(f, 'walk', null, { x: w[0], y: w[1], tile: true }), can(mid)]; _ct.lesson = { match: 'carrier', step: 'move', done: [], beeps: [] }; o.push(can(mid), can(w)); _ct.lesson.step = 'attack'; o.push(can(mid)); _ct.lesson = keep; return o; })()`);
        same(JSON.stringify(r), '[true,true,false,false,true]', 'its way');
    });
    check('a robot\'s egg that rolls GAINS ALTITUDE in a lesson match rolls again; yours, and any other battle, do not', () => {
        const r = J(`(function(){ const { f, a } = __one([], []); diceBattleBegin(1); const keep = _ct.lesson, R = [[a, 'altitude'], [f, 'altitude']]; circuitTutorialDice(R, [a]); const o = [R[0][1]]; _ct.lesson = { match: 'next', step: 'plan', done: [], beeps: [] }; const was = Math.random; Math.random = () => 0.01; try { a.evolved = null; circuitTutorialDice(R, [a]); } finally { Math.random = was; } o.push(R[0][1] !== 'altitude', R[1][1]); _ct.lesson = keep; return o; })()`);
        same(JSON.stringify(r), '["altitude",true,"altitude"]', 'the roll');
    });
    check('the camera does not wander in close while you read', () => {
        const r = J(`(function(){ __one([], []); const keep = _ct.lesson, I = CARD_BATTLE.idleCam; _ct.lesson = { match: 'carrier', step: 'move', done: [], beeps: [] }; const o = [_cbIdleOk(I)]; _ct.lesson = keep; return o; })()`); same(JSON.stringify(r), '[false]', 'idle');
    });

    group('IN THE FACILITY');
    check('the sponsor\'s CHALLENGES wait while somebody speaks, though not for ever', () => {
        const r = J(`(function(){ const K = [dialogueOn, repNewsShow, newCardsWaiting, dialoguePaused, cardBattleActive, battleStageOn]; let n = 0, on = true; dialogueOn = () => on; repNewsShow = () => { n++; }; newCardsWaiting = () => false; dialoguePaused = () => false; cardBattleActive = battleStageOn = () => false; const o = [];
            try { cardsPanelOpen = false; _repNews = { m: 'x', rows: [] }; repNewsTick(); o.push(n); on = false; repNewsTick(); o.push(n); on = true; _repNews = { m: 'x', rows: [] }; for (let i = 0; i < REP.held + 1; i++) repNewsTick(); o.push(n); } finally { [dialogueOn, repNewsShow, newCardsWaiting, dialoguePaused, cardBattleActive, battleStageOn] = K; _repNews = null; } return o; })()`);
        same(JSON.stringify(r), '[0,1,2]', 'the panel');
    });
    check('a robot tapped from afar: you walk up to it, near enough for its question; no fight by itself', () => {
        const r = J(`(function(){ if (cardBattleActive()) cardBattleReset(); _ci.active = null; const near = facilityEnemyNear; facilityEnemyNear = () => null; circuitHallPut('carrier_ice'); const q = circuitRobots().find(x => x.id === 'carrier_ice'); q.in = q.pass = false; const keep = circuitRobotAtScreen; player._flight = null; player.x = player.targetX = q.x + 9; player.y = player.targetY = q.y; player.fpPath = null; circuitRobotAtScreen = () => q; let o; try { o = [circuitTap(0, 0), !!(player.fpPath && player.fpPath.length), _ci.active === null]; const e = player.fpPath && player.fpPath[player.fpPath.length - 1], p = e && (Array.isArray(e) ? e : [e.x, e.y]); o.push(!!p && Math.hypot(p[0] - q.x, p[1] - q.y) < CIRCUIT.reach); } finally { circuitRobotAtScreen = keep; facilityEnemyNear = near; } return o; })()`);
        same(JSON.stringify(r), '[true,true,true,true]', 'the walk');
    });
    check('the map: the hexagon floor\'s rooms by name, and who the tutorial sends you to', () => {
        const r = J(`(function(){ const R = facilityGet().rooms.find(x => x.id === 'lab_hallway'), L = facilityHexParts(R).map(a => a.label.toUpperCase()), keep = _ct.beat; _ct.beat = 'carrier'; const g = circuitTutorialGoal(); _ct.beat = 'next'; const h = circuitTutorialGoal(); _ct.beat = 'deck'; const n = circuitTutorialGoal(); _ct.beat = keep; return [L.indexOf('MAIN HALLWAY') >= 0, L.indexOf('CARD SHOP') >= 0, g && g.name, h && h.name, n]; })()`);
        same(JSON.stringify(r), '[true,true,"TOASTY","ICE CARRIER",null]', 'the map');
    });
    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
