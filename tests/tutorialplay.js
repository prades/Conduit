// THE TUTORIAL CAN BE FINISHED BY DOING WHAT THE SCREEN SAYS (the owner, 2026-12-29, of the tutorial's words for a five-year-old: "I don't think it was just wording. Make sure all the tiles
// and elements move like the game wants"). Both lesson matches are played here the way a beginner plays them: each round, the command in the banner is read and only that is done, by the game's
// own calls (a follower picked, its card given, END TURN). Played so with a real finger in a real browser first (design/tutorial/real-finger/), which found what this holds:
//   · a command stands in the banner at every moment of your turn, and it is true of the screen (TAP YOUR FOLLOWER while its cards are down, NOW TAP END TURN once its order is given);
//   · END TURN with nothing ordered is refused with a word;
//   · both matches END: once a match's lessons are taught, a blow that lands on its egg knocks it out (they ran past 14 and 20 rounds before).
// Run: node tests/tutorialplay.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
(async () => {
    const sb = makeBrowserSandbox({}); sb.location.search = '?hexfloor&engine=3d&battles=cards&instinct&uniform'; const context = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const R = JSON.parse(vm.runInContext(`JSON.stringify((function(){ const o = { b1: [], b2: [], bad: [] }; gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); canvas.width = 1280; canvas.height = 860; innerWidth = 1100; CARD_BATTLE.force3d = true;
        const tick = n => { for (let i = 0; i < n; i++) { frame++; facilityTutorialTick(); } }, at = s => { player.x = player.targetX = player.visualX = s[0]; player.y = player.targetY = player.visualY = s[1]; player.fpPath = null; };
        CIRCUIT_TUTORIAL.rnd = (function(){ const q = [0.3, 0.5, 0.1, 0.9]; let i = 0; return () => q[i++ % q.length]; })();
        at(circuitTutorialSpots().stage); dialogueClear(); for (let i = 0; i < 2000 && circuitTutorialBeat() !== 'carrier'; i++) { tick(1); dialogueClear(); }
        const you = () => { for (let i = 0; i < 8000 && cardBattleActive() && !(_cb.turn && _cb.turn.who === 'you' && !_cb.playing); i++) _simStep(false); }, X = CIRCUIT_TUTORIAL.lessons.hints;
        const F = () => _cbSquad().filter(u => u && u.isFollower), E = () => _cb.foes.filter(_cbFoeOk), cmd = () => circuitTutorialLessonHint(), near = (u, e) => cardBattleWalkSquares(u).sort((a, b) => Math.hypot(a[0] - e.x, a[1] - e.y) - Math.hypot(b[0] - e.x, b[1] - e.y))[0];
        const pick = u => { _cbEls.popF = u; _cb.popPick = u; circuitTutorialLessonPicked(u); };
        /* one round, as the banner says: returns the commands met, in order */
        const round = () => { const seen = [], say = c => { if (seen[seen.length - 1] !== c) seen.push(c); }; _cbEls.popF = player; _cb.popPick = player;
            for (let g = 0; g < 14; g++) { const c = cmd(); say(c); if (!c) { o.bad.push('round ' + _cb.round + ': no command'); break; }
                const L = _ct.lesson, pk = _cbEls.popF, mine = pk && pk.isFollower ? pk : null, e = mine ? E().slice().sort((p, q) => Math.hypot(p.x - mine.x, p.y - mine.y) - Math.hypot(q.x - mine.x, q.y - mine.y))[0] : E()[0], set = u => _cb.orders.some(x => x.f === u);
                if (c === X.end) break;
                if (c === X.pick || c === X.pickOne || c === X.pickNext) { const u = F().find(u => !set(u) && u !== mine) || F()[0]; pick(u); continue; }
                if (c === X.undo) { if (!cardBattleUndo()) { o.bad.push('UNDO did nothing'); break; } continue; }
                if (c === X.tap) { targetFirstPick(e); const T = targetFirstCards() || []; targetFirstClose(true); if (!T.length) o.bad.push('a tap on the egg brought nothing up'); if (!mine) pick(F()[0]); _cbOrder(_cbEls.popF, 'basic', null, e) || _cbOrder(_cbEls.popF, 'walk', null, (s => ({ x: s[0], y: s[1], tile: true }))(near(_cbEls.popF, e))); continue; }
                if (/^DRAG THE ENERGY CARD/.test(c)) { const h = cardBattleEnergyHand(); if (!h.length || !cardBattleAttach(h[0], F()[0])) { o.bad.push('no energy card to attach'); break; } continue; }
                if (c === X.move || c === X.undoMove) { const u = mine || F()[0], s = near(u, e);   /* (LIKE A CHESS PIECE: the follower itself, picked or not) */ if (!s || !_cbOrder(u, 'walk', null, { x: s[0], y: s[1], tile: true })) { o.bad.push('MOVE could not be ordered'); break; } continue; }
                if (c === X.attack) { if (!_cbOrder(mine || F()[0], 'basic', null, e)) { o.bad.push('the attack could not be ordered'); break; } continue; }
                if (/ONTO THE EGG$/.test(c)) { const sec = (cardBattleCards(mine).find(k => k.kind === 'move') || {}).id;   /* (its second attack: a card of its own, so it is picked first) */ if (!(sec ? _cbOrder(mine, 'move', sec, e) : _cbOrder(mine, 'basic', null, e))) { o.bad.push('"' + c + '" could not be ordered'); break; } continue; }
                /* a card for the one picked (GIVE EACH FOLLOWER A CARD, KNOCK OUT THE EGGS), or a goal of battle 2 this play does not take up (JAB, a set, the bank, the die): a card all the same */
                { const u0 = mine || F().find(u => !set(u)); if (u0 && !mine) { _cbEls.popF = u0; continue; } }
                if (mine && !set(mine)) { if (!_cbOrder(mine, 'basic', null, e)) { const s = near(mine, e); if (!s || !_cbOrder(mine, 'walk', null, { x: s[0], y: s[1], tile: true })) _cbOrder(mine, 'block'); } if (!set(mine)) { o.bad.push('a follower could be given no card'); break; } continue; }
                const u = F().find(u => !set(u)); if (u) { pick(u); continue; } break; }
            return seen; };
        const play = (id, log, most) => { const r = circuitRobots().find(q => q.id === id); at(_ctStand(r.x + 1.5, r.y)); dialogueClear(); circuitChallenge(id); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) tick(1); you(); let n = 0;
            while (cardBattleActive() && n < most) { n++; const seen = round(), last = cmd(); dialogueClear(); const ended = cardBattleEndTurn(); if (!ended) { o.bad.push(id + ' round ' + n + ': END TURN refused (' + (_cb.say && _cb.say.text) + ')'); break; } you(); log.push({ seen, last, its: _cb.foes.map(a => a.dead || !(a.health > 0) ? 0 : Math.round(a.health)) }); }
            return n; };
        /* END TURN with nothing ordered: refused, with a word */
        { const r = circuitRobots().find(q => q.id === 'carrier_fire'); at(_ctStand(r.x + 1.5, r.y)); dialogueClear(); circuitChallenge('carrier_fire'); for (let i = 0; i < 3000 && !(_ci.active && _ci.active.battle); i++) tick(1); you(); _cbEls.popF = player; o.first = cmd(); o.refused = [cardBattleEndTurn(), _cb.say && _cb.say.text]; cardBattleReset(); for (let i = 0; i < 200; i++) tick(1); }
        o.n1 = play('carrier_fire', o.b1, 12); o.beat1 = circuitTutorialBeat(); for (let i = 0; i < 60; i++) tick(1); dialogueClear();
        o.egg = !!circuitTutorialEgg('brawler'); for (let i = 0; i < 600 && circuitTutorialBeat() !== 'next'; i++) { tick(1); actors.slice().forEach(a => { if (!a.dead) updateNPC(a); }); } o.beatN = circuitTutorialBeat() + ':' + followers.length;
        o.n2 = play('carrier_ice', o.b2, 16); o.beat2 = circuitTutorialBeat(); o.X = X; o.moveLine = CIRCUIT_TUTORIAL.lessons.lines.move; o.attackLine = CIRCUIT_TUTORIAL.lessons.lines.attack; return o; })())`, context));
    const X = R.X, flat = L => [].concat(...L.map(r => r.seen));

    group('BATTLE 1, PLAYED AS THE SCREEN SAYS');
    check('the first thing on the screen is TAP YOUR FOLLOWER; END TURN with nothing ordered is refused and the banner says what to do first', () => { same(R.first, X.pick, 'the first command'); same(JSON.stringify(R.refused), JSON.stringify([false, 'FIRST: ' + X.pick]), 'END TURN with nothing ordered'); });
    check('every round has its command from first to last, each done as it says; MOVE and the attack are taught LIKE A CHESS PIECE (the owner, 2026-12-29: "how to move their player like a chess piece and attack like a chess piece"): your follower held and dragged to a spot, then onto the egg, its words naming a chess piece; a card of its own (its second attack) asks for your follower first; an order given, the command is NOW TAP END TURN', () => {
        ok(/chess piece/.test(R.moveLine) && /chess piece/.test(R.attackLine) && /^HOLD YOUR FOLLOWER/.test(X.move) && /^DRAG YOUR FOLLOWER ONTO THE EGG$/.test(X.attack), 'the chess piece in its words: ' + R.moveLine + ' / ' + R.attackLine + ' / ' + X.move + ' / ' + X.attack);
        same(R.bad.filter(b => !/carrier_ice/.test(b)).join(' / '), '', 'what went wrong'); ok(R.b1.length >= 4, 'rounds: ' + R.b1.length);
        same(JSON.stringify(R.b1[0].seen), JSON.stringify([X.pick, X.move, X.end]), 'round 1 (the first tap on your follower is its own lesson)'); same(JSON.stringify(R.b1[1].seen), JSON.stringify([X.attack, X.end]), 'round 2: LIKE A CHESS PIECE, no card of it need be up');
        ok(R.b1[2].seen[0] === X.energy && R.b1[2].seen[1] === X.pick && /ONTO THE EGG$/.test(R.b1[2].seen[2]) && R.b1[2].seen[3] === X.end, 'round 3 (the energy card, then your follower, then its second attack): ' + R.b1[2].seen.join(' > '));
        same(JSON.stringify(R.b1[3].seen), JSON.stringify([X.undoMove, X.undo, X.attack, X.end]), 'round 4, UNDO\'s'); ok(R.b1.every(r => r.last === X.end), 'the last command of a round: ' + R.b1.map(r => r.last).join(' / '));
    });
    check('IT ENDS: its lessons taught, the next blow that lands knocks Toasty\'s egg out: the match is won in round 5, or a round later for each blow that misses (it ran past 14 rounds before, the egg at 10 of 23 health)', () => { const h = R.b1.map(r => r.its[0]), first = h.findIndex((v, i) => i >= 4 && v < h[i - 1]); ok(first >= 4 && first === h.length - 1 && h[first] === 0, 'the first blow to land from round 5 on ends it; its egg, round by round: ' + h.join()); same(R.beat1, 'egg1', 'the beat after it'); ok(R.b1.slice(0, 3).every(r => r.its[0] > 1), 'its egg was not knocked out before the lessons were taught: ' + R.b1.map(r => r.its[0]).join()); });

    group('BATTLE 2, PLAYED AS THE SCREEN SAYS');
    check('the egg taken, two followers; every round has a command; with two, TAP A FOLLOWER, then NOW TAP YOUR OTHER FOLLOWER once the first has its card, then NOW TAP END TURN', () => {
        same(R.egg + ':' + R.beatN, 'true:next:2', 'the egg, the beat, your followers'); same(R.bad.join(' / '), '', 'what went wrong'); const all = flat(R.b2);
        ok(all.indexOf(X.pickOne) >= 0 && all.indexOf(X.pickNext) >= 0 && all.indexOf(X.end) >= 0, 'the commands met: ' + [...new Set(all)].join(' | ')); ok(R.b2.every(r => r.seen.length > 0 && r.seen.every(Boolean)), 'a round with no command');
    });
    check('IT ENDS: from its finish a blow that lands on one of its eggs knocks that one out: won by round 12 (it ran past 20 rounds before, both eggs standing)', () => { ok(R.n2 <= 12, 'rounds played: ' + R.n2 + ' · ' + R.b2.map(r => r.its.join('/')).join(' ')); same(R.beat2, 'egg2', 'the beat after it'); ok(R.b2.slice(0, 3).every(r => r.its.every(h => h > 0)), 'none of its eggs fell before the finish: ' + R.b2.map(r => r.its.join('/')).join(' ')); });

    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
