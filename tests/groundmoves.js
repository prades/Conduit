// THE GROUND LINE'S BIGGER MOVES (js/groundmoves.js; docs/GROUND-LINE.md §3.5 the owner's answers, §5.4 as built; stage 3 of five, one creature at a time). DUSTJAW's: FROM UNDER (its second
// attack: "DUSTJAW: a row of 3 hexes", "Damages enemies from under may slow that's it", Earthquake), ANCHORED (its ability: "nothing can push or pull it") and SINKHOLE (its Ultimate: "Where you
// aim it", "Attack but not move", "One turn"). Cards of the card battles only; the ability everywhere. The names are place-holders and the numbers the agent's, provisional.
// The game logic, in the sandbox, on the battle tests' own set-up (tests/cardbattle.js: its helpers are read from it, so the two build a fight the same way). The looks: the effect each card
// leaves for the 3D view (its kind, its hexes), and the 2D frame's drawing of them without an error.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
function near(a, b, m, eps) { if (!(Math.abs(a - b) <= (eps || 1e-6))) throw new Error(`${m}: expected ${b}, got ${a}`); }

// the battle tests' helpers, as they are written there: __cell, __fresh, __ant, __ticks (a fight's set-up); __live, __nextTo; __off, __shaped, __card (a fight of one form and enemies on hexes)
const CB = rd('tests/cardbattle.js');
function helper(start) { const i = CB.indexOf("run(`" + start); if (i < 0) throw new Error('tests/cardbattle.js: no helper block starting ' + start); const j = CB.indexOf("`);", i); return CB.slice(i + 5, j); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({})); vm.runInContext(FOE, context);   // (the tests' enemy, a robot's form: tests/testfoe.js)
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860;');
    run(helper('globalThis.__cell'));
    run(helper('globalThis.__live'));
    run(helper('/* a battle of one follower'));
    // a fight of `form` with enemies at `offs` (tests/cardbattle.js __shaped); its basic hit noted as 10 (so a second attack's share is 6 before the enemy's own row); the enemies stand still.
    // __hex(P, o): the hex at offset o from P. __lost(foes): what each has lost. __at(a): its hex as an offset from P
    run(`globalThis.__gm = (form, offs, free) => { const A = __shaped(form, offs, free); GROUND_MOVES.on = true; GROUND_MOVES.rnd = null; GROUND_MOVES.sink.sure = false; techSecondClear(); if (A) { A.f._cbBasicRaw = 10; A.f._cbBasicHit = DMG_HIT_MAIN; A.f._gmDiveAt = undefined; for (const a of A.foes) a.moveSpeed = a.baseMoveSpeed = 0; } return A; };
        globalThis.__hex = (P, o) => cardHex(...__off(P, o));
        globalThis.__lost = (foes) => foes.map(a => +(9999 - a.health).toFixed(3));
        globalThis.__sq = (a) => { const s = _cb.slots.get(a); return s ? cardHexKey(s.x, s.y) : null; };
        globalThis.__turnOut = () => { let n = 0; for (; n < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; n++) __live(1); return n; };
        globalThis.__types = (fn) => { const rec = [], o = applyDamage; applyDamage = function (t, amt, src, el, a, b, hit) { rec.push([hit ? (hit.type || dmgFormType(src, hit.which)) : null, hit && hit.which || null, el || null]); return o.apply(this, arguments); }; try { fn(); } finally { applyDamage = o; } return rec; };`);

    group('THE CARDS: DUSTJAW\'s second attack and its Ultimate, cards of the card battles');
    check('DUSTJAW\'s cards in a battle: its BASIC ATTACK, FROM UNDER (an ATTACK card, Earthquake, RECHARGE 2 turns), SINKHOLE (its ULTIMATE), BLOCK and MOVE; FROM UNDER is not a spread attack by the table (it strikes the share itself); ADOBE and DUST FEELER have no second attack and no Ultimate yet; switched off, DUSTJAW has neither card', () => {
        const r = J(`(function(){ const o = {}; for (const id of ['dustjaw', 'adobe', 'dustfeeler']) { const A = __gm(id, [[2, 0]]); if (!A) return null; const cs = cardBattleCards(A.f);
                o[id] = cs.map(c => c.kind + (c.id ? ':' + c.id : '') + '=' + c.name).join(','); if (id !== 'dustjaw') continue;
                const m = cs.find(c => c.kind === 'move'), u = cs.find(c => c.kind === 'ult'); o.move = m && [m.tag, m.dtype, m.recharge, m.ready]; o.ult = u && [u.tag, u.name]; o.spread = cardBattleSpreadOn(A.f, 'from_under');
                GROUND_MOVES.on = false; o.off = cardBattleCards(A.f).map(c => c.kind).join(','); GROUND_MOVES.on = true; }
            return o; })()`);
        ok(r, 'no room');
        same(r.dustjaw, 'basic=BITE,move:from_under=FROM UNDER,ult=SINKHOLE,block=BLOCK,walk=MOVE', 'DUSTJAW\'s cards');
        same(JSON.stringify(r.move), JSON.stringify(['ATTACK', 'earthquake', 2, true]), 'FROM UNDER\'s card (its tag, its kind of damage, its recharge in turns, ready)');
        same(JSON.stringify(r.ult), JSON.stringify(['ULTIMATE', 'SINKHOLE']), 'SINKHOLE\'s card');
        same(r.spread, false, 'FROM UNDER a spread attack by the table');
        same(r.adobe, 'basic=GRAVEL,block=BLOCK,walk=MOVE', 'ADOBE\'s cards (its stage 3b is not built)'); same(r.dustfeeler, 'basic=RUBBLE BLAST,block=BLOCK,walk=MOVE', 'DUST FEELER\'s cards (its stage 3c is not built)');
        same(r.off, 'basic,ult,block,walk', 'switched off: no second attack card (its Ultimate is its form\'s, still listed)');
    });
    check('their costs in energy (2 and 8: the agent\'s, provisional), FROM UNDER\'s reach (its row\'s 3 hexes) and the cards\' words in the battle', () => {
        const r = J(`(function(){ const A = __gm('dustjaw', [[2, 0]]); if (!A) return null; CARD_BATTLE.energy = true; const F = cardShapeFace(A.f, 'move', 'from_under'), U = cardShapeFace(A.f, 'ult', null);
            const o = { cost: [cardBattleCost(A.f, 'move', 'from_under'), cardBattleCost(A.f, 'ult', null)], reach: _cbReach(A.f, A.foes[0], 'move', 'from_under'), move: F.target + ' · ' + cardFacePlain(F.fx), mShape: F.shape, ult: U.target + ' · ' + cardFacePlain(U.fx), tgt: U.target, uShape: U.shape, says: cardShapeSays(A.f, 'move', 'from_under') };
            CARD_BATTLE.chances.ult = 0.25; const U2 = cardShapeFace(A.f, 'ult', null); o.rolled = cardFacePlain(U2.fx); o.hand = cardUltSays(A.f); o.info = (unitInfo(A.f).attacks.find(s => s.h === 'ULTIMATE · SINKHOLE').rows.find(r => r[0] === 'ROOTED') || [])[1]; GROUND_MOVES.sink.sure = true; o.sure = cardFacePlain(cardShapeFace(A.f, 'ult', null).fx); GROUND_MOVES.sink.sure = false; CARD_BATTLE.chances.ult = 1;
            CARD_BATTLE.energy = false; return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.cost), '[2,8]', 'the costs'); same(r.reach, 3, 'FROM UNDER\'s reach');
        same(r.move, 'Line of 3 hexes · Each enemy hit: 60% of its basic hit. 15% chance SLOWED 1 turn.', 'FROM UNDER\'s words'); same(r.says, r.move, 'the pop-up\'s line');
        same(r.ult, '1 enemy in 6 hexes · It + the 6 round it hurt and ROOTED 1 turn: no MOVE.', 'SINKHOLE\'s words (the tests\' chance for an Ultimate\'s own effect is 1)'); ok(r.tgt === '1 enemy in 6 hexes' && r.tgt.length <= 20, 'who it is dropped on is short, as the other Ultimates\' (the card face has one line for it: tests/cardface.js measures it in a browser): "' + r.tgt + '"');
        same(r.rolled, 'It + the 6 round it hurt. 25% chance ROOTED 1 turn: no MOVE.', 'SINKHOLE\'s words at the game\'s chance (an Ultimate\'s own effect, 25%): the card says the chance'); ok(r.hand.length <= 82 && /^1 enemy in 6 hexes · It \+ the 6 round it hurt\. 25% chance ROOTED/.test(r.hand), 'the card in the hand keeps where it lands at the game\'s chance (a line of 82 letters or fewer): ' + r.hand.length + ' "' + r.hand + '"'); same(r.info, '25% chance on each enemy hit, through its next turn: it cannot move, but it still attacks', 'its INFO row at the game\'s chance');
        same(r.sure, 'It + the 6 round it hurt and ROOTED 1 turn: no MOVE.', 'and with the hold made sure (GROUND_MOVES.sink.sure), no chance said');
        ok(!!r.mShape && !!r.uShape, 'each card\'s shape icon');
    });

    group('FROM UNDER: a row of 3 hexes, each enemy on it hit from underneath');
    check('played on an enemy on its row: every enemy on the 3 hexes in a row takes one blow, the same for each (a second attack\'s share, 60% of its basic hit), as Earthquake; an enemy beside the row and one past its end take nothing; nobody is pushed or pulled and DUSTJAW stays on its hex; its turn runs and ends', () => {
        const r = J(`(function(){ const A = __gm('dustjaw', [[1, 0], [2, 0], [3, 0], [1, 1], [4, 0]]); if (!A) return null; const f = A.f, sq0 = [f].concat(A.foes).map(__sq), S = cardShapeFor(f, 'move', 'from_under', A.foes[1]);
            GROUND_MOVES.rnd = () => 0.99; let played = false; const rec = __types(() => { played = cardBattlePlay(f, 'move', 'from_under', A.foes[1]); });
            const walk = !!(_cb.turn && _cb.turn.walk), fx = elementEffects.find(e => e.type === 'fromunder'), dive = f._gmDiveAt === frame, n = __turnOut();
            return { ok: S && S.ok, hexes: S && S.hit.length, mask: S && S.mask.length, played, walk, lost: __lost(A.foes), rec, moved: [f].concat(A.foes).map(__sq).some((k, i) => k !== sq0[i]), fx: fx && [fx.hexes.length, fx.hits.length, fx.by === f, fx.element], dive, turn: n > 0 && n < 900,
                amt: +cardBattleSpreadAmt(f).amount.toFixed(3), slowed: A.foes.map(a => a.slowed > 0 ? 1 : 0).join(''), cd: _cbCdLeft(f, 'from_under') }; })()`);
        ok(r, 'no room');
        same(JSON.stringify([r.ok, r.hexes, r.mask, r.played, r.walk]), '[true,3,3,true,false]', 'its shape (playable, 3 hexes, 3 enemies on them), played, no walk first');
        ok(r.lost[0] > 0, 'the first enemy on the row lost nothing'); same(JSON.stringify(r.lost.slice(0, 3).map(v => v === r.lost[0])), '[true,true,true]', 'the three on the row lose the same: ' + r.lost);
        same(JSON.stringify(r.lost.slice(3)), '[0,0]', 'the enemy beside the row and the one past its end');
        same(r.amt, 6, 'a second attack\'s share of a basic hit of 10');
        same(JSON.stringify(r.rec), JSON.stringify([['earthquake', 'alt', 'ground'], ['earthquake', 'alt', 'ground'], ['earthquake', 'alt', 'ground']]), 'three blows, each Earthquake, a second attack\'s, of GROUND (and no everyday hit beside them)');
        same(r.moved, false, 'somebody was moved'); same(r.slowed, '00000', 'nobody slowed on a draw of 0.99');
        same(JSON.stringify(r.fx), JSON.stringify([3, 3, true, 'ground']), 'the look it leaves (its row\'s hexes, where the enemies stood, its own, of GROUND)'); same(r.dive, true, 'its dive noted for the 3D view');
        same(r.turn, true, 'its turn ran and ended'); ok(r.cd >= 2, 'its recharge is counting: ' + r.cd);
    });
    check('"may slow": each enemy it hits is SLOWED at the everyday hit\'s chance in a battle (15%), for 1 turn; a draw under the chance slows, a draw over it does not; an enemy it did not hit is never slowed', () => {
        const r = J(`(function(){ const o = {}; for (const [k, v] of [['low', 0.1], ['edge', 0.15], ['high', 0.5]]) { const A = __gm('dustjaw', [[1, 0], [2, 0], [1, 1]]); if (!A) return null; GROUND_MOVES.rnd = () => v;
                cardBattlePlay(A.f, 'move', 'from_under', A.foes[0]); o[k] = A.foes.map(a => a.slowed > 0 ? 1 : 0).join(''); o[k + 'F'] = A.foes[0].slowed; __turnOut(); }
            o.odds = CARD_BATTLE.chances.primary; o.turn = _cbTurnFrames(1); return o; })()`);
        ok(r, 'no room');
        same(r.odds, 0.15, 'the everyday hit\'s chance in a battle');
        same(r.low, '110', 'a draw of 0.1: the two on the row slowed, the one beside it not'); same(r.edge, '000', 'a draw of 0.15: not under the chance'); same(r.high, '000', 'a draw of 0.5');
        same(r.lowF, r.turn, 'the slow lasts 1 turn (' + r.turn + ' frames of its time)');
    });
    check('dropped on an enemy further than its row reaches: its turn is a walk towards it and the card stays ready (MOVE NOW, ATTACK LATER, as every attack); an enemy 3 hexes off on the row is in reach, and the row takes the nearer ones with it', () => {
        const r = J(`(function(){ const A = __gm('dustjaw', [[5, 0]]); if (!A) return null; const f = A.f, can = _cbCanHit(f, A.foes[0], 'move', 'from_under'), played = cardBattlePlay(f, 'move', 'from_under', A.foes[0]);
            const walk = !!(_cb.turn && _cb.turn.walk), lost = __lost(A.foes), cd = _cbCdLeft(f, 'from_under'); __turnOut();
            const B = __gm('dustjaw', [[3, 0], [1, 0]]); if (!B) return null; const can3 = _cbCanHit(B.f, B.foes[0], 'move', 'from_under'); cardBattlePlay(B.f, 'move', 'from_under', B.foes[0]); const lost3 = __lost(B.foes); __turnOut();
            return { can, played, walk, lost, cd, moved: __sq(f) !== null, can3, lost3 }; })()`);
        ok(r, 'no room');
        same(JSON.stringify([r.can, r.played, r.walk, r.lost[0], r.cd]), '[false,true,true,0,0]', 'out of reach: played as a walk, nothing struck, no recharge begun');
        same(r.can3, true, 'an enemy 3 hexes off'); ok(r.lost3[0] > 0 && r.lost3[1] === r.lost3[0], 'the one 3 hexes off and the one next to it both struck: ' + r.lost3);
    });

    group('ANCHORED: nothing pushes or pulls DUSTJAW');
    check('in a card battle: a push and a pull leave it on its hex (another form is moved); a knock gives it no speed; a step of its own still moves it (a tactic card that steps its follower); a robot\'s DUSTJAW is anchored too, ADOBE and DUST FEELER are not', () => {
        const r = J(`(function(){ const o = {};
            for (const id of ['dustjaw', 'quillstone']) { const A = __gm(id, [[3, 0]], [[1, 0], [2, 0], [-1, 0], [-2, 0]]); if (!A) return null; const f = A.f, k0 = __sq(f);
                const pushed = cardBattlePush(f, -1, 0, 2); _cbPushes(); const k1 = __sq(f); const pulled = cardBattlePull(f, A.foes[0].x, A.foes[0].y, 2); _cbPushes(); const k2 = __sq(f);
                const kn = applyKnockback(f, { x: f.x + 1, y: f.y }, 0.3); _cbPushes(); const k3 = __sq(f);
                o[id] = [k1 === k0, k2 === k1, k3 === k2, kn, f.kbVX || 0, f.kbVY || 0, pushed, pulled]; }
            { const A = __gm('dustjaw', [[3, 0]], [[1, 0], [2, 0]]); const f = A.f, k0 = __sq(f); cardBattlePush(f, 1, 0, 1, null, true); _cbPushes(); o.own = __sq(f) !== k0; }
            o.red = groundAnchored({ evolved: 'dustjaw', isFollower: true, team: 'red' }); o.others = [groundAnchored({ evolved: 'adobe', isFollower: true }), groundAnchored({ evolved: 'dustfeeler', isFollower: true }), groundAnchored({ evolved: 'hydrastone', isFollower: true }), groundAnchored(null)];
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.dustjaw.slice(0, 6)), '[true,true,true,false,0,0]', 'DUSTJAW (still on its hex after a push, after a pull, after a knock; the knock refused; no speed of a knock)');
        same(JSON.stringify(r.quillstone.slice(0, 2)), '[false,false]', 'another form is pushed and pulled off its hex');
        same(r.own, true, 'a step of its own'); same(r.red, true, 'a robot\'s DUSTJAW'); same(JSON.stringify(r.others), '[false,false,false,false]', 'the others');
    });
    check('out of a card battle: a knock is refused and gives it no speed, a pull\'s test says it cannot be pulled, and a knock set by hand is gone at the next frame without moving it; another form is knocked as ever', () => {
        const r = J(`(function(){ const o = {}; for (const id of ['dustjaw', 'quillstone']) { __fresh(1); cardBattleReset(); CARD_BATTLE.on = false; const f = followers[0]; f.evolved = id; f.element = EVOLUTIONS[id].element; f.role = EVOLUTIONS[id].role; f.health = f.maxHealth = 1e6;
                const kn = applyKnockback(f, { x: f.x + 1, y: f.y }, 0.3), v = [f.kbVX || 0, f.kbVY || 0]; f.kbVX = 0; f.kbVY = 0; const x0 = f.x, y0 = f.y; f.kbVX = 0.2; updateStatusEffects();
                o[id] = [kn, v[0] !== 0 || v[1] !== 0, vortexPullImmune(f), f.kbVX || 0, Math.abs(f.x - x0) > 1e-9 || Math.abs(f.y - y0) > 1e-9]; f.kbVX = 0; f.kbVY = 0; }
            return o; })()`);
        same(JSON.stringify(r.dustjaw), '[false,false,true,0,false]', 'DUSTJAW (the knock refused, no speed, cannot be pulled, the knock by hand gone, not moved)');
        same(JSON.stringify(r.quillstone.slice(0, 3)), '[true,true,false]', 'another form (knocked, given speed, can be pulled)'); ok(r.quillstone[4], 'another form is moved by a knock set by hand');
    });

    group('SINKHOLE: the ground caves in under the enemy picked and the hexes touching it');
    check('played on an enemy some way off: it and the enemies on the 6 hexes touching its own are hurt, each the same (×2 its power, Elemental, of GROUND), and ROOTED; an enemy 2 hexes from the one picked is not touched; nobody is moved; its meter is spent, its look left over the enemy picked, its turn runs and ends', () => {
        const r = J(`(function(){ const A = __gm('dustjaw', [[3, 0], [4, 0], [3, 1], [5, 0], [1, 0]]); if (!A) return null; const f = A.f, sq0 = [f].concat(A.foes).map(__sq); f.ultimateCharge = 100; f.power = 20;
            const S = cardShapeFor(f, 'ult', null, A.foes[0]); let played = false; const rec = __types(() => { played = cardBattlePlay(f, 'ult', null, A.foes[0]); });
            const fx = elementEffects.find(e => e.type === 'sinkhole'), q = _cb.slots.get(A.foes[0]), meter = f.ultimateCharge, n = __turnOut();
            return { ok: S && S.ok, hexes: S && S.hit.length, mask: S && S.mask.length, played, lost: __lost(A.foes), rec, rooted: A.foes.map(a => a._tsRoot ? 1 : 0).join(''), moved: [f].concat(A.foes).map(__sq).some((k, i) => k !== sq0[i]), meter,
                fx: fx && [fx.hexes.length, Math.hypot(fx.x - q.x, fx.y - q.y) < 1e-6, fx.by === f, fx.held], turn: n > 0 && n < 900 }; })()`);
        ok(r, 'no room');
        same(JSON.stringify([r.ok, r.hexes, r.mask, r.played]), '[true,7,3,true]', 'its shape (playable, 7 hexes, 3 enemies on them), played');
        ok(r.lost[0] > 0, 'the enemy picked lost nothing'); same(JSON.stringify(r.lost.slice(0, 3).map(v => v === r.lost[0])), '[true,true,true]', 'the three in the hole lose the same: ' + r.lost); same(JSON.stringify(r.lost.slice(3)), '[0,0]', 'the two outside it');
        same(JSON.stringify(r.rec), JSON.stringify([['elemental', 'special', 'ground'], ['elemental', 'special', 'ground'], ['elemental', 'special', 'ground']]), 'three blows, each an Ultimate\'s (Elemental), of GROUND');
        same(r.rooted, '11100', 'ROOTED: the three in the hole, not the two outside'); same(r.moved, false, 'somebody was moved'); same(r.meter, 9, 'its meter spent (what is on it is what its three hits earn, 3 a hit as every hit of a follower\'s: js/helpers.js)');
        same(JSON.stringify(r.fx), JSON.stringify([7, true, true, 3]), 'the look it leaves (its 7 hexes, over the enemy picked, its own, 3 held)'); same(r.turn, true, 'its turn ran and ended');
    });
    check('ROOTED as the Stonepetal\'s TAPROOT roots: an enemy held in the hole has no MOVE and is not pushed, and it is free once its own turn is over ("One turn"); the hold is an Ultimate\'s own effect, rolled once an enemy (never on a chance of 0, always on 1); GROUND_MOVES.sink.sure holds every enemy whatever the chance; hurt either way', () => {
        const r = J(`(function(){ const o = {}; const go = (ult, sure) => { const A = __gm('dustjaw', [[3, 0], [4, 0]], [[5, 0], [6, 0]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100; CARD_BATTLE.chances.ult = ult; GROUND_MOVES.sink.sure = !!sure;
                const e = A.foes[1]; e.moveSpeed = e.baseMoveSpeed = 0.03; const pace0 = _cbTiles(e); cardBattlePlay(f, 'ult', null, A.foes[0]); const row = { pace0: pace0 > 0, rooted: A.foes.map(a => a._tsRoot ? 1 : 0).join(''), hurt: __lost(A.foes).every(v => v > 0), tiles: _cbTiles(e), k0: __sq(e) };
                cardBattlePush(e, 1, 0, 1); _cbPushes(); row.pushed = __sq(e) !== row.k0; __turnOut(); _cbStatusTick(A.foes, 'act'); row.after = A.foes.map(a => a._tsRoot ? 1 : 0).join(''); row.tilesAfter = _cbTiles(e) === pace0;
                CARD_BATTLE.chances.ult = 1; GROUND_MOVES.sink.sure = false; return row; };
            o.on = go(1); o.never = go(0); o.sure = go(0, true); return o; })()`);
        ok(r && r.on && r.never && r.sure, 'no room');
        same(JSON.stringify([r.on.pace0, r.on.rooted, r.on.hurt, r.on.tiles, r.on.pushed, r.on.after, r.on.tilesAfter]), JSON.stringify([true, '11', true, 0, false, '00', true]), 'held (it had a MOVE; both rooted and hurt; no MOVE; not pushed; free after its own turn, with its MOVE back)');
        same(JSON.stringify([r.never.rooted, r.never.hurt, r.never.pushed]), JSON.stringify(['00', true, true]), 'a chance of 0: hurt, not held, pushed as ever');
        same(JSON.stringify([r.sure.rooted, r.sure.hurt]), JSON.stringify(['11', true]), 'sure: held whatever the chance');
    });
    check('its reach and its meter: an enemy more than 6 hexes off is OUT OF ITS REACH and nothing is spent; with its meter not full (no energy in the hand) its card is not ready; out of a card battle it is no Ultimate at all (no meter fills, nothing fires, its charge kept)', () => {
        const r = J(`(function(){ const o = {}; { const A = __gm('dustjaw', [[7, 0]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100; const S = cardShapeFor(f, 'ult', null, A.foes[0]); o.far = [S.ok, S.why, cardBattlePlay(f, 'ult', null, A.foes[0]), f.ultimateCharge, __lost(A.foes)[0]]; }
            { const A = __gm('dustjaw', [[6, 0]]); const f = A.f; f.ultimateCharge = 100; const S = cardShapeFor(f, 'ult', null, A.foes[0]); o.six = S.ok; f.ultimateCharge = 40; const u = cardBattleCards(f).find(c => c.kind === 'ult'); o.low = [u.ready, cardBattlePlay(f, 'ult', null, A.foes[0]), __lost(A.foes)[0]];
              o.inBattle = [!!followerUltimate(f), followerUltCharges(f)]; cardBattleReset(); CARD_BATTLE.on = false; f.ultimateCharge = 100; o.out = [!!followerUltimate(f), followerUltCharges(f), followerUltFire(f), f.ultimateCharge, followerUltLocked(f), followerUltPending(f)]; }
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.far), JSON.stringify([false, 'OUT OF ITS REACH', false, 100, 0]), '7 hexes off (not playable, why, not played, its meter kept, nothing struck)'); same(r.six, true, '6 hexes off is in reach');
        same(JSON.stringify(r.low), '[false,false,0]', 'its meter at 40: not ready, not played, nothing struck');
        same(JSON.stringify(r.inBattle), '[true,true]', 'in a card battle: its Ultimate, its meter fills');
        same(JSON.stringify(r.out), JSON.stringify([false, false, false, 100, false, false]), 'out of a card battle (no Ultimate, no meter filling, nothing fired, its charge kept; neither "locked" nor "not designed")');
    });

    group('ITS INFO and THE LOOKS');
    check('DUSTJAW\'s INFO card: SECOND ATTACK · FROM UNDER, ABILITY · ANCHORED and ULTIMATE · SINKHOLE with their numbers, the same in a battle and out of one; ADOBE\'s and DUST FEELER\'s still say no signature move and no Ultimate designed; the Ultimate\'s button has its symbol', () => {
        const r = J(`(function(){ const o = {}; const heads = f => unitInfo(f).attacks.map(s => s.h);
            for (const id of ['dustjaw', 'adobe', 'dustfeeler']) { const A = __gm(id, [[2, 0]]); if (!A) return null; const f = A.f; o[id] = heads(f).filter(h => /SECOND ATTACK|ABILITY|ULTIMATE|SIGNATURE/.test(h)).join(' | ');
                if (id === 'dustjaw') { const S = unitInfo(f).attacks, row = (h, k) => { const s = S.find(x => x.h === h), r = s && s.rows.find(x => x[0] === k); return r ? r[1] : null; };
                    o.rows = [row('SECOND ATTACK · FROM UNDER', 'DAMAGE'), row('SECOND ATTACK · FROM UNDER', 'SLOWED'), row('SECOND ATTACK · FROM UNDER', 'RECHARGE'), row('ULTIMATE · SINKHOLE', 'DAMAGE'), row('ULTIMATE · SINKHOLE', 'ROOTED')];
                    cardBattleReset(); CARD_BATTLE.on = false; o.out = heads(f).filter(h => /SECOND ATTACK|ABILITY|ULTIMATE|SIGNATURE/.test(h)).join(' | '); } }
            o.icon = typeof ULT_ICONS !== 'undefined' && !!ULT_ICONS.dustjaw && ultIconSvg('dustjaw').indexOf(ULT_ICONS.dustjaw) > 0; return o; })()`);
        ok(r, 'no room');
        same(r.dustjaw, 'SECOND ATTACK · FROM UNDER | ABILITY · ANCHORED | ULTIMATE · SINKHOLE', 'DUSTJAW\'s sections in a battle'); same(r.out, r.dustjaw, 'and out of one');
        same(JSON.stringify(r.rows), JSON.stringify(['60% of its basic hit to each enemy on the row, earthquake', '15% chance on each enemy hit, 1 turn', '2 turns', '×2 its power to each enemy on them, elemental', 'each enemy hit, through its next turn: it cannot move, but it still attacks']), 'its numbers (the tests\' chance for an Ultimate\'s effect is 1: "each enemy hit")');
        same(r.adobe, 'SIGNATURE | ULTIMATE · NOT DESIGNED YET', 'ADOBE\'s'); same(r.dustfeeler, 'SIGNATURE | ULTIMATE · NOT DESIGNED YET', 'DUST FEELER\'s');
        same(r.icon, true, 'the Ultimate\'s symbol');
    });
    check('the 2D frame draws both looks without an error, through their whole lives', () => {
        const r = J(`(function(){ const A = __gm('dustjaw', [[1, 0], [2, 0]]); if (!A) return null; const f = A.f; cardBattlePlay(f, 'move', 'from_under', A.foes[0]); let err = null, seen = new Set();
            const B = () => { try { drawElementEffects(); } catch (e) { err = String(e && e.message); } for (const e of elementEffects) if (e._gm) seen.add(e.type); };
            for (let i = 0; i < 40 && !err; i++) { B(); __live(1); }
            const A2 = __gm('dustjaw', [[3, 0]]); A2.f.ultimateCharge = 100; cardBattlePlay(A2.f, 'ult', null, A2.foes[0]); for (let i = 0; i < 80 && !err; i++) { B(); __live(1); }
            return { err, seen: [...seen].sort().join() }; })()`);
        ok(r, 'no room'); same(r.err, null, 'an error drawing'); same(r.seen, 'fromunder,sinkhole', 'both looks were there to draw');
    });

    console.log(failures ? `\n${failures} failed` : '\nall passed');
    process.exit(failures ? 1 : 0);
})();
