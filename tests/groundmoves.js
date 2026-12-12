// THE GROUND LINE'S BIGGER MOVES (js/groundmoves.js; docs/GROUND-LINE.md §3.5 the owner's answers, §5.4 as built; stage 3 of five, one creature at a time). DUSTJAW's: FROM UNDER (its second
// attack: "DUSTJAW: a row of 3 hexes", "Damages enemies from under may slow that's it", Earthquake), ANCHORED (its ability: "nothing can push or pull it") and SINKHOLE (its Ultimate: "Where you
// aim it", "Attack but not move", "One turn"; 2026-12-12: "DUSTJAW: holds every time", "DUSTJAW: Earthquake", "Sink enemies dust jaw is the teeth under them", "DUSTJAW: real-time fights
// too"). In a card battle (cards) and in a fight in real time (a move of js/moves.js, an Ultimate of js/elements.js); the ability everywhere. The names are place-holders and the numbers the
// agent's, provisional.
// The game logic, in the sandbox, on the battle tests' own set-up (tests/cardbattle.js: its helpers are read from it, so the two build a fight the same way). The looks: the effect each move
// leaves for the 3D view (its kind, its hexes, the enemies sunk in the pit, DUSTJAW under the ground), and the 2D frame's drawing of them without an error.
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
    // (ON THE HEXAGON FLOOR, main's `ka`, 2026-12-12: the helper's spot for a long row of enemies can be 13 tiles from you, and an enemy further than CARD_BATTLE.leave from you is let go from the
    // battle at the next tenth frame, the last one let go ending it: js/cardbattle.js _cbKeepAtIt. That rule is not what is checked here, so it is put out of the way.)
    run(`globalThis.__gm = (form, offs, free) => { CARD_BATTLE.leave = 1e6; const A = __shaped(form, offs, free); GROUND_MOVES.rnd = null; GROUND_MOVES.sink.under = true; techSecondClear(); if (A) { A.f._cbBasicRaw = 10; A.f._cbBasicHit = DMG_HIT_MAIN; A.f._gmDiveAt = undefined; for (const a of A.foes) a.moveSpeed = a.baseMoveSpeed = 0; } return A; };
        globalThis.__hex = (P, o) => cardHex(...__off(P, o));
        globalThis.__lost = (foes) => foes.map(a => +(9999 - a.health).toFixed(3));
        globalThis.__sq = (a) => { const s = _cb.slots.get(a); return s ? cardHexKey(s.x, s.y) : null; };
        globalThis.__turnOut = () => { let n = 0; for (; n < 900 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; n++) __live(1); return n; };
        /* a fight in real time: DUSTJAW (its three energy cards, as the test chamber gives them) at the chamber's middle, no card battle; enemies stood at offsets in tiles [along, across],
           the whole set turned to the first of sixteen ways in which every one stands on open floor in sight of it (seen: false when none does). A frame of its own each time: the game keeps
           its list of who is near by the frame (js/helpers.js _unitColumns) */
        globalThis.__rt = (offs) => { __fresh(1); cardBattleReset(); CARD_BATTLE.on = false; elementEffects.length = 0; followerProjectiles.length = 0; floatingTexts.length = 0; GROUND_MOVES.rnd = null; const f = followers[0];
            f.evolved = 'dustjaw'; f.element = 'ground'; f.role = 'brawler'; f._moltAt = -9999; f.testChamber = true; f.energy = ['ground', 'ground', 'ground']; f.health = f.maxHealth = 1e6; f._gmDiveAt = undefined; f.alt = null; f.altBoth = false; f._altReadyAt = 0; f._altLive = null;
            let P = null; for (let k = 0; k < 16 && !P; k++) { const an = k * Math.PI / 8, c = Math.cos(an), sn = Math.sin(an), Q = offs.map(o => [f.x + o[0] * c - o[1] * sn, f.y + o[0] * sn + o[1] * c]); if (Q.every(q => facilityStandOk(q[0], q[1]) && facilitySeesFrom(f.x, f.y, q[0], q[1]))) P = Q; }
            globalThis.__rtN = (globalThis.__rtN || 0) + 1; frame = 100000 + __rtN * 7919;
            if (!P) return { f, foes: [], seen: false };
            const foes = P.map(q => { const e = __foe(q[0], q[1], { exact: true }); e.health = e.maxHealth = 9999; e.moveSpeed = e.baseMoveSpeed = 0; return e; });
            return { f, foes, seen: true }; };
        globalThis.__fxTicks = (n) => { for (let i = 0; i < n; i++) { frame++; updateElementEffects(); } };
        globalThis.__types = (fn) => { const rec = [], o = applyDamage; applyDamage = function (t, amt, src, el, a, b, hit) { rec.push([hit ? (hit.type || dmgFormType(src, hit.which)) : null, hit && hit.which || null, el || null]); return o.apply(this, arguments); }; try { fn(); } finally { applyDamage = o; } return rec; };`);

    group('THE CARDS: DUSTJAW\'s second attack and its Ultimate, cards of the card battles');
    check('DUSTJAW\'s cards in a battle: its BASIC ATTACK, FROM UNDER (an ATTACK card, Earthquake, RECHARGE 2 turns), SINKHOLE (its ULTIMATE), BLOCK and MOVE; FROM UNDER is not a spread attack by the table (it strikes the share itself); ADOBE and DUST FEELER have no second attack and no Ultimate yet; with no energy card DUSTJAW has no second attack card, as every form', () => {
        const r = J(`(function(){ const o = {}; for (const id of ['dustjaw', 'adobe', 'dustfeeler']) { const A = __gm(id, [[2, 0]]); if (!A) return null; const cs = cardBattleCards(A.f);
                o[id] = cs.map(c => c.kind + (c.id ? ':' + c.id : '') + '=' + c.name).join(','); if (id !== 'dustjaw') continue;
                const m = cs.find(c => c.kind === 'move'), u = cs.find(c => c.kind === 'ult'); o.move = m && [m.tag, m.dtype, m.recharge, m.ready]; o.ult = u && [u.tag, u.name]; o.spread = cardBattleSpreadOn(A.f, 'from_under');
                const en = A.f.energy; A.f.energy = [null, null, null]; o.off = cardBattleCards(A.f).map(c => c.kind).join(','); A.f.energy = en; }
            return o; })()`);
        ok(r, 'no room');
        same(r.dustjaw, 'basic=BITE,move:from_under=FROM UNDER,ult=SINKHOLE,block=BLOCK,walk=MOVE', 'DUSTJAW\'s cards');
        same(JSON.stringify(r.move), JSON.stringify(['ATTACK', 'earthquake', 2, true]), 'FROM UNDER\'s card (its tag, its kind of damage, its recharge in turns, ready)');
        same(JSON.stringify(r.ult), JSON.stringify(['ULTIMATE', 'SINKHOLE']), 'SINKHOLE\'s card');
        same(r.spread, false, 'FROM UNDER a spread attack by the table');
        same(r.adobe, 'basic=GRAVEL,block=BLOCK,walk=MOVE', 'ADOBE\'s cards (its stage 3b is not built)'); same(r.dustfeeler, 'basic=RUBBLE BLAST,block=BLOCK,walk=MOVE', 'DUST FEELER\'s cards (its stage 3c is not built)');
        same(r.off, 'basic,block,walk', 'with no energy card: no second attack card and no Ultimate card (js/energy.js: one card opens the first, three the second)');
    });
    check('their costs in energy (2 and 8: the agent\'s, provisional), FROM UNDER\'s reach (its row\'s 3 hexes) and the cards\' words in the battle', () => {
        const r = J(`(function(){ const A = __gm('dustjaw', [[2, 0]]); if (!A) return null; CARD_BATTLE.energy = true; const F = cardShapeFace(A.f, 'move', 'from_under'), U = cardShapeFace(A.f, 'ult', null);
            const o = { cost: [cardBattleCost(A.f, 'move', 'from_under'), cardBattleCost(A.f, 'ult', null)], reach: _cbReach(A.f, A.foes[0], 'move', 'from_under'), move: F.target + ' · ' + cardFacePlain(F.fx), mShape: F.shape, ult: U.target + ' · ' + cardFacePlain(U.fx), tgt: U.target, uShape: U.shape, says: cardShapeSays(A.f, 'move', 'from_under') };
            CARD_BATTLE.chances.ult = 0.25; const U2 = cardShapeFace(A.f, 'ult', null); o.rolled = cardFacePlain(U2.fx); o.hand = cardUltSays(A.f); o.info = (unitInfo(A.f).attacks.find(s => s.h === 'ULTIMATE · SINKHOLE').rows.find(r => r[0] === 'ROOTED') || [])[1]; CARD_BATTLE.chances.ult = 1;
            CARD_BATTLE.energy = false; return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.cost), '[2,8]', 'the costs'); same(r.reach, 3, 'FROM UNDER\'s reach');
        same(r.move, 'Line of 3 hexes · Each enemy hit: 60% of its basic hit. 15% chance SLOWED 1 turn.', 'FROM UNDER\'s words'); same(r.says, r.move, 'the pop-up\'s line');
        same(r.ult, '1 enemy in 6 hexes · It + the 6 round it hurt and ROOTED 1 turn: no MOVE.', 'SINKHOLE\'s words'); ok(r.tgt === '1 enemy in 6 hexes' && r.tgt.length <= 20, 'who it is dropped on is short, as the other Ultimates\' (the card face has one line for it: tests/cardface.js measures it in a browser): "' + r.tgt + '"');
        same(r.rolled, 'It + the 6 round it hurt and ROOTED 1 turn: no MOVE.', 'SINKHOLE\'s words at the game\'s chance for an Ultimate\'s own effect (25%): THE HOLD IS CERTAIN (the owner, 2026-12-12: "DUSTJAW: holds every time"), so no chance is said'); ok(r.hand.length <= 82 && /^1 enemy in 6 hexes · It \+ the 6 round it hurt and ROOTED/.test(r.hand), 'the card in the hand keeps where it lands (a line of 82 letters or fewer): ' + r.hand.length + ' "' + r.hand + '"'); same(r.info, 'each enemy hit, every time, through its next turn (2 s in real time): it cannot move and nothing pushes or pulls it, but it still attacks', 'its INFO row');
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
    check('played on an enemy some way off: it and the enemies on the 6 hexes touching its own are hurt, each the same (×2 its power, EARTHQUAKE: the owner, 2026-12-12, "DUSTJAW: Earthquake"; of GROUND), and ROOTED; an enemy 2 hexes from the one picked is not touched; nobody is moved; its meter is spent, its look left over the enemy picked (the three it holds sunk in it, DUSTJAW under the ground, no dive of the other kind), its turn runs and ends', () => {
        const r = J(`(function(){ const A = __gm('dustjaw', [[3, 0], [4, 0], [3, 1], [5, 0], [1, 0]]); if (!A) return null; const f = A.f, sq0 = [f].concat(A.foes).map(__sq); f.ultimateCharge = 100; f.power = 20;
            const S = cardShapeFor(f, 'ult', null, A.foes[0]); let played = false; const rec = __types(() => { played = cardBattlePlay(f, 'ult', null, A.foes[0]); });
            const fx = elementEffects.find(e => e.type === 'sinkhole'), q = _cb.slots.get(A.foes[0]), meter = f.ultimateCharge, look = fx && [fx.sunk.length, fx.sunk.every(a => A.foes.indexOf(a) >= 0 && a._tsRoot), fx.under, fx.tickAt === frame, fx.until, f._gmDiveAt === undefined], n = __turnOut();
            return { ok: S && S.ok, hexes: S && S.hit.length, mask: S && S.mask.length, played, lost: __lost(A.foes), rec, rooted: A.foes.map(a => a._tsRoot ? 1 : 0).join(''), moved: [f].concat(A.foes).map(__sq).some((k, i) => k !== sq0[i]), meter,
                fx: fx && [fx.hexes.length, Math.hypot(fx.x - q.x, fx.y - q.y) < 1e-6, fx.by === f, fx.held], look, turn: n > 0 && n < 900 }; })()`);
        ok(r, 'no room');
        same(JSON.stringify([r.ok, r.hexes, r.mask, r.played]), '[true,7,3,true]', 'its shape (playable, 7 hexes, 3 enemies on them), played');
        ok(r.lost[0] > 0, 'the enemy picked lost nothing'); same(JSON.stringify(r.lost.slice(0, 3).map(v => v === r.lost[0])), '[true,true,true]', 'the three in the hole lose the same: ' + r.lost); same(JSON.stringify(r.lost.slice(3)), '[0,0]', 'the two outside it');
        same(JSON.stringify(r.rec), JSON.stringify([['earthquake', 'special', 'ground'], ['earthquake', 'special', 'ground'], ['earthquake', 'special', 'ground']]), 'three blows, each an Ultimate\'s, Earthquake, of GROUND');
        same(r.rooted, '11100', 'ROOTED: the three in the hole, not the two outside'); same(r.moved, false, 'somebody was moved'); same(r.meter, 9, 'its meter spent (what is on it is what its three hits earn, 3 a hit as every hit of a follower\'s: js/helpers.js)');
        same(JSON.stringify(r.fx), JSON.stringify([7, true, true, 3]), 'the look it leaves (its 7 hexes, over the enemy picked, its own, 3 held)'); same(JSON.stringify(r.look), JSON.stringify([3, true, true, true, 0, true]), 'the pit (3 sunk in it, each one of the enemies and ROOTED; DUSTJAW under the ground, marked this frame; no frame to let go at: a card battle holds by ROOTED; no dive-and-back of its own)'); same(r.turn, true, 'its turn ran and ended');
    });
    check('ROOTED as the Stonepetal\'s TAPROOT roots: an enemy held in the hole has no MOVE and is not pushed, and it is free once its own turn is over ("One turn"); THE HOLD IS CERTAIN (the owner, 2026-12-12: "DUSTJAW: holds every time"): every enemy hurt is held whatever the chance of an Ultimate\'s own effect (1, the game\'s 25%, 0), with no draw', () => {
        const r = J(`(function(){ const o = {}; const go = (ult) => { const A = __gm('dustjaw', [[3, 0], [4, 0]], [[5, 0], [6, 0]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100; CARD_BATTLE.chances.ult = ult; let draws = 0; const keep = Math.random; Math.random = () => { draws++; return 0.999; };
                const e = A.foes[1]; e.moveSpeed = e.baseMoveSpeed = 0.03; const pace0 = _cbTiles(e); let row; try { cardBattlePlay(f, 'ult', null, A.foes[0]); row = { pace0: pace0 > 0, rooted: A.foes.map(a => a._tsRoot ? 1 : 0).join(''), hurt: __lost(A.foes).every(v => v > 0), tiles: _cbTiles(e), k0: __sq(e) }; } finally { Math.random = keep; }
                cardBattlePush(e, 1, 0, 1); _cbPushes(); row.pushed = __sq(e) !== row.k0; __turnOut(); _cbStatusTick(A.foes, 'act'); row.after = A.foes.map(a => a._tsRoot ? 1 : 0).join(''); row.tilesAfter = _cbTiles(e) === pace0;
                CARD_BATTLE.chances.ult = 1; return row; };
            o.on = go(1); o.game = go(0.25); o.never = go(0); return o; })()`);
        ok(r && r.on && r.game && r.never, 'no room');
        for (const k of ['on', 'game', 'never']) same(JSON.stringify([r[k].pace0, r[k].rooted, r[k].hurt, r[k].tiles, r[k].pushed, r[k].after, r[k].tilesAfter]), JSON.stringify([true, '11', true, 0, false, '00', true]), 'held at a chance of ' + ({ on: 1, game: 0.25, never: 0 })[k] + ' (it had a MOVE; both rooted and hurt; no MOVE; not pushed; free after its own turn, with its MOVE back)');
    });
    check('the pit while it holds them: it stays open for as long as an enemy in it is ROOTED (well past its 70 frames), the bodies in it marked sunk each frame and DUSTJAW marked under the ground; when the last is let go DUSTJAW comes back up (its frame noted) and the pit closes and is gone; one that falls is out of it; with GROUND_MOVES.sink.under off DUSTJAW dives and comes back at once instead', () => {
        const r = J(`(function(){ const o = {}; { const A = __gm('dustjaw', [[3, 0], [4, 0]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100; cardBattlePlay(f, 'ult', null, A.foes[0]); const e = elementEffects.find(x => x.type === 'sinkhole');
                __fxTicks(200); const there = elementEffects.indexOf(e) >= 0;
                o.held = [there, e.held, e.sunk.length, e.life > 0 && e.life <= GROUND_MOVES.life.close + 1, e.under, e.tickAt === frame, e.upAt === undefined, A.foes.every(a => a._gmSunkAt === frame && a._gmSunk === 1), f._gmUnderAt === frame];
                A.foes[1].dead = true; __fxTicks(1); o.fell = [e.held, e.sunk.length, e.sunk[0] === A.foes[0], e.under];
                techSecondUnroot([A.foes[0]]); __fxTicks(1); const up = frame; o.free = [e.held, e.sunk.length, e.under, e.upAt === up, f._gmUnderAt === up]; __fxTicks(GROUND_MOVES.life.close + 2); o.gone = elementEffects.indexOf(e) < 0; }
            { const A = __gm('dustjaw', [[3, 0]]); const f = A.f; f.ultimateCharge = 100; GROUND_MOVES.sink.under = false; cardBattlePlay(f, 'ult', null, A.foes[0]); const e = elementEffects.find(x => x.type === 'sinkhole'); GROUND_MOVES.sink.under = true;
                o.off = [e.under, f._gmDiveAt === frame, e.held]; __fxTicks(100); o.offHeld = [elementEffects.indexOf(e) >= 0, e.held, f._gmUnderAt === undefined || f._gmUnderAt < frame - 50]; }
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.held), JSON.stringify([true, 2, 2, true, true, true, true, true, true]), 'after 200 frames (still there, 2 held, 2 sunk in it, its life held at its closing frames, DUSTJAW under, marked this frame, not up yet, the bodies marked sunk all the way, DUSTJAW\'s own mark)');
        same(JSON.stringify(r.fell), JSON.stringify([1, 1, true, true]), 'one fell (1 held, 1 in it, the other one, still under)');
        same(JSON.stringify(r.free), JSON.stringify([0, 1, false, true, false]), 'the last let go (none held; it still stands in the pit, for the look, as it closes; DUSTJAW back up, the frame noted, no longer marked under)'); same(r.gone, true, 'the pit closed and went');
        same(JSON.stringify(r.off), JSON.stringify([false, true, 1]), 'with the look\'s switch off (not under; its dive-and-back noted; the hold itself the same)'); same(JSON.stringify(r.offHeld), JSON.stringify([true, 1, true]), 'and the pit still stays open while it holds');
    });
    check('its reach and its meter: an enemy more than 6 hexes off is OUT OF ITS REACH and nothing is spent; with its meter not full (no energy in the hand) its card is not ready; in a card battle it is the card\'s alone: the squad card\'s ULTIMATE does nothing there and keeps its charge', () => {
        const r = J(`(function(){ const o = {}; { const A = __gm('dustjaw', [[7, 0]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100; const S = cardShapeFor(f, 'ult', null, A.foes[0]); o.far = [S.ok, S.why, cardBattlePlay(f, 'ult', null, A.foes[0]), f.ultimateCharge, __lost(A.foes)[0]]; }
            { const A = __gm('dustjaw', [[6, 0]]); const f = A.f; f.ultimateCharge = 100; const S = cardShapeFor(f, 'ult', null, A.foes[0]); o.six = S.ok; f.ultimateCharge = 40; const u = cardBattleCards(f).find(c => c.kind === 'ult'); o.low = [u.ready, cardBattlePlay(f, 'ult', null, A.foes[0]), __lost(A.foes)[0]];
              f.ultimateCharge = 100; const n0 = elementEffects.length; o.inBattle = [!!followerUltimate(f), followerUltCharges(f), sinkholeFire(f), (FORM_ULTIMATES.dustjaw.execute(f), f.ultimateCharge), elementEffects.length - n0, __lost(A.foes)[0]]; }
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.far), JSON.stringify([false, 'OUT OF ITS REACH', false, 100, 0]), '7 hexes off (not playable, why, not played, its meter kept, nothing struck)'); same(r.six, true, '6 hexes off is in reach');
        same(JSON.stringify(r.low), '[false,false,0]', 'its meter at 40: not ready, not played, nothing struck');
        same(JSON.stringify(r.inBattle), JSON.stringify([true, true, false, 100, 0, 0]), 'in a card battle (its Ultimate, its meter fills; the real-time one refused, its charge kept, nothing made, nothing struck)');
    });

    group('IN A FIGHT IN REAL TIME (the owner, 2026-12-12: "DUSTJAW: real-time fights too"): FROM UNDER a move of js/moves.js, SINKHOLE an Ultimate of js/elements.js');
    check('FROM UNDER is DUSTJAW\'s move (its form\'s, open with one energy card, its reach the row\'s 3 tiles, its time 2.5 s, a cooldown: a Brawler\'s); fired at the nearest enemy it sees: every enemy it sees on the row from it toward that one (3 tiles long, a hex wide) takes one blow, 60% of its bite (0.33 × its attack), Earthquake, a second attack\'s, of GROUND; one beside the row and one past its end take nothing; nobody is moved; its dive and its look are left, its wait set', () => {
        const r = J(`(function(){ const T = __rt([[1, 0], [2, 0.3], [3, -0.2], [1.5, 1.1], [4.2, 0]]); if (!T.seen) return null; const f = T.f, o = {}; f.stats.attack = 50;
            o.form = [EVOLUTIONS.dustjaw.move, evoMoveIds(EVOLUTIONS.dustjaw).join(), evoMoveAllowed(f, EVOLUTIONS.dustjaw, 'from_under'), moveReach('from_under'), moveWindupFrames('from_under'), altCools(f), groundMoveIs('from_under'), !!MOVE_INFO['FROM UNDER']];
            { const en = f.energy; f.energy = [null, null, null]; o.locked = evoMoveAllowed(f, EVOLUTIONS.dustjaw, 'from_under'); f.energy = en; }
            GROUND_MOVES.rnd = () => 0.99; const pos0 = T.foes.map(a => [a.x, a.y].join()), amts = [], ad = applyDamage; let fired;
            const rec = __types(() => { const o2 = applyDamage; applyDamage = function (t, amt) { amts.push(+amt.toFixed(4)); return o2.apply(this, arguments); }; try { fired = fromUnder(f); } finally { applyDamage = o2; } });
            const fx = elementEffects.find(e => e.type === 'fromunder');
            o.fired = fired; o.rec = rec; o.amts = amts; o.lost = __lost(T.foes).map(v => v > 0 ? 1 : 0).join(''); o.same = __lost(T.foes)[0] === __lost(T.foes)[1] && __lost(T.foes)[1] === __lost(T.foes)[2];
            o.moved = T.foes.some((a, i) => [a.x, a.y].join() !== pos0[i]) || (a => a.kbVX || a.kbVY)(T.foes[0]) ? true : false; o.slowed = T.foes.map(a => a.slowed > 0 ? 1 : 0).join('');
            o.fx = fx && [fx.hexes.length, fx.hits.length, fx.by === f, fx.element, +Math.hypot(fx.hexes[2][0] - f.x, fx.hexes[2][1] - f.y).toFixed(3)]; o.wait = [f._gmDiveAt === frame, f._sigAt === frame, f._sigCd, f.state];
            return o; })()`);
        ok(r, 'the enemies are not all in sight of it');
        same(JSON.stringify(r.form), JSON.stringify(['FROM UNDER', 'from_under', true, 3, 150, true, true, true]), 'its move (its name, its form\'s list, open, its reach in tiles, its time in frames, a cooldown, the ground line\'s, its INFO rows)'); same(r.locked, false, 'with no energy card it is locked, as every form\'s');
        same(r.fired, true, 'it fired'); same(JSON.stringify(r.rec), JSON.stringify([['earthquake', 'alt', 'ground'], ['earthquake', 'alt', 'ground'], ['earthquake', 'alt', 'ground']]), 'three blows, each Earthquake, a second attack\'s, of GROUND');
        same(JSON.stringify(r.amts), JSON.stringify([16.5, 16.5, 16.5]), 'each 60% of its bite: 50 attack × 0.55 × 0.6'); same(r.lost, '11100', 'the three on the row, not the one beside it nor the one past its end'); same(r.same, true, 'the three lose the same');
        same(r.moved, false, 'somebody was moved'); same(r.slowed, '00000', 'nobody slowed on a draw of 0.99');
        same(JSON.stringify(r.fx), JSON.stringify([3, 3, true, 'ground', 3]), 'the look it leaves (3 places along its row, where the 3 enemies stood, its own, of GROUND, its end 3 tiles off)'); same(JSON.stringify(r.wait), JSON.stringify([true, true, 150, 'attack']), 'its dive noted, its move marked fired, its wait, its state');
    });
    check('"may slow" in real time: each enemy it hits is SLOWED as its bite slows (25% of the time, 2 s at ×0.6: js/combat.js PRIMARY_STATUS); with no enemy it sees within its row\'s reach it does not fire; chosen as its attack (js/moves.js followerAltSet) it strikes the moment an enemy is in reach, and not again until its effect is over and its 2.5 s have passed', () => {
        const r = J(`(function(){ const o = {}; for (const [k, v] of [['low', 0.1], ['high', 0.5]]) { const T = __rt([[1, 0], [2, 0], [1.5, 1.1]]); if (!T.seen) return null; GROUND_MOVES.rnd = () => v; fromUnder(T.f); o[k] = T.foes.map(a => [a.slowed || 0, a.slowed > 0 ? a.slowFactor : 0].join(':')).join(' '); }
            { const T = __rt([[5, 0]]); if (!T.seen) return null; o.none = [fromUnder(T.f), __lost(T.foes)[0], elementEffects.length, T.f._gmDiveAt === undefined]; }
            { const T = __rt([[2, 0]]), f = T.f; if (!T.seen) return null; GROUND_MOVES.rnd = () => 0.99; o.set = followerAltSet(f, 'from_under'); const hits = []; let n = 0;
              for (let i = 0; i < 400; i++) { frame++; const b = __lost(T.foes)[0]; altTick(f, EVOLUTIONS.dustjaw, frame); updateElementEffects(); if (__lost(T.foes)[0] > b) hits.push(i); }
              o.cycle = hits; o.alt = f.alt; }
            return o; })()`);
        ok(r, 'the enemies are not all in sight of it');
        same(r.low, '120:0.6 120:0.6 0:0', 'a draw of 0.1: the two on the row slowed (2 s, ×0.6), the one beside it not'); same(r.high, '0:0 0:0 0:0', 'a draw of 0.5: nobody');
        same(JSON.stringify(r.none), JSON.stringify([false, 0, 0, true]), 'an enemy 5 tiles off (not fired, nothing struck, nothing made, no dive)');
        same(r.set, true, 'chosen as its attack'); same(r.alt, 'from_under', 'its choice kept'); same(r.cycle.length, 3, 'in 400 frames it strikes three times: ' + r.cycle); ok(r.cycle[0] === 0 && r.cycle[1] - r.cycle[0] >= 150 + 34 && r.cycle[1] - r.cycle[0] <= 150 + 36 && r.cycle[2] - r.cycle[1] === r.cycle[1] - r.cycle[0], 'at once, then each time its effect (34 frames) and its cooldown (150) later: ' + r.cycle);
    });
    check('SINKHOLE from its squad card (js/elements.js followerUltFire): under the nearest enemy it sees within 6 tiles, that one and every enemy within 1.2 tiles of it are hurt, each the same (×2 its power, Earthquake, an Ultimate\'s, of GROUND), and ROOTED every time, for a turn\'s time (2 s): slowed to nothing, no push and no pull moving it; one further from the one picked is not touched; its charge is spent; the pit holds the two (sunk in it), DUSTJAW dives and comes back up at once (not under the ground)', () => {
        const r = J(`(function(){ const T = __rt([[4, 0], [5, 0.3], [4, 2.6], [6.6, 0]]); if (!T.seen) return null; const f = T.f, o = {}; f.power = 20; f.ultimateCharge = 100; const keep = Math.random; let draws = 0, fired; Math.random = () => { draws++; return 0.999; };
            o.is = [!!followerUltimate(f), followerUltCharges(f), followerUltLocked(f), followerUltPending(f)];
            let rec; try { rec = __types(() => { fired = followerUltFire(f); }); } finally { Math.random = keep; }
            const e = elementEffects.find(x => x.type === 'sinkhole'), F = T.foes, L = __lost(F);
            o.fired = fired; o.rec = rec; o.lost = L.map(v => v > 0 ? 1 : 0).join(''); o.same = L[0] === L[1]; o.charge = f.ultimateCharge < 100;
            o.rooted = F.map(a => [a.slowed || 0, a.slowed > 0 ? a.slowFactor : -1, a._gmHeldUntil === frame + 120, groundFixed(a), applyKnockback(a, { x: a.x + 1, y: a.y }, 0.3), vortexPullImmune(a)].join(':')).join(' ');
            o.pit = e && [e.sunk.length, e.held, e.under, e.until === frame + 120, Math.hypot(e.x - F[0].x, e.y - F[0].y) < 1e-9, e.by === f, f._gmDiveAt === frame];
            for (const a of F) { a.kbVX = 0; a.kbVY = 0; }
            return o; })()`);
        ok(r, 'the enemies are not all in sight of it');
        same(JSON.stringify(r.is), JSON.stringify([true, true, false, false]), 'out of a card battle it is its Ultimate (its meter fills; neither "locked" nor "not designed")');
        same(r.fired, true, 'it fired'); same(JSON.stringify(r.rec), JSON.stringify([['earthquake', 'special', 'ground'], ['earthquake', 'special', 'ground']]), 'two blows, each an Ultimate\'s, Earthquake, of GROUND'); same(r.lost, '1100', 'the one picked and the one beside it, not the one 2.6 tiles from it nor the one out of its reach (6.6 tiles off)'); same(r.same, true, 'the two lose the same'); same(r.charge, true, 'its charge spent');
        same(r.rooted, '120:0:true:true:false:true 120:0:true:true:false:true 0:-1:false:false:true:false 0:-1:false:false:true:false', 'ROOTED (2 s; slowed to nothing; held until then; nothing pushes it: a knock refused; cannot be pulled), and the two it missed as ever');
        same(JSON.stringify(r.pit), JSON.stringify([2, 2, false, true, true, true, true]), 'the pit (2 sunk in it, 2 held, DUSTJAW not under, the frame it lets go, over the one picked, its own, its dive noted)');
    });
    check('the hold in real time lasts its 2 s and is kept on: another slow in the meantime does not let it walk; at its end the enemy can be pushed again and the pit closes and is gone; with no enemy in reach nothing fires and its charge is kept', () => {
        const r = J(`(function(){ const T = __rt([[3, 0]]); if (!T.seen) return null; const f = T.f, a = T.foes[0], o = {}; f.ultimateCharge = 100; followerUltFire(f); const e = elementEffects.find(x => x.type === 'sinkhole');
            __fxTicks(30); applySlow(a, 60, 0.6); const mid = a.slowFactor; __fxTicks(1); o.kept = [mid, a.slowFactor, a.slowed >= 89, e.held, a._gmSunkAt === frame && a._gmSunk === 1];
            __fxTicks(88); o.last = [e.held, groundFixed(a)]; __fxTicks(1); o.end = [e.held, groundFixed(a), applyKnockback(a, { x: a.x + 1, y: a.y }, 0.3), elementEffects.indexOf(e) >= 0]; a.kbVX = 0; a.kbVY = 0;
            __fxTicks(GROUND_MOVES.life.close + 2); o.gone = elementEffects.indexOf(e) < 0;
            const T2 = __rt([[6.6, 0]]); if (!T2.seen) return null; T2.f.ultimateCharge = 100; o.none = [followerUltFire(T2.f), T2.f.ultimateCharge, elementEffects.length, __lost(T2.foes)[0]];
            return o; })()`);
        ok(r, 'the enemies are not all in sight of it');
        same(JSON.stringify(r.kept), JSON.stringify([0.6, 0, true, 1, true]), 'another slow came (×0.6) and the pit put the hold back the next frame (to nothing, for the time left; still held; sunk in the pit)');
        same(JSON.stringify(r.last), '[1,true]', 'one frame before its end: held'); same(JSON.stringify(r.end), '[0,false,true,true]', 'at its end (let go, pushed as ever, the pit still closing)'); same(r.gone, true, 'the pit closed and went');
        same(JSON.stringify(r.none), JSON.stringify([false, 100, 0, 0]), 'an enemy 6.6 tiles off (not fired, its charge kept, nothing made, nothing struck)');
    });

    group('ITS INFO and THE LOOKS');
    check('DUSTJAW\'s INFO card: ALTERNATE · FROM UNDER (a move, as every form\'s: its rows, a COOLDOWN, and the choice of attack), ABILITY · ANCHORED and ULTIMATE · SINKHOLE with their numbers, the same in a battle and out of one; ADOBE\'s and DUST FEELER\'s still say no signature move and no Ultimate designed; the Ultimate\'s button has its symbol', () => {
        const r = J(`(function(){ const o = {}; const heads = f => unitInfo(f).attacks.map(s => s.h);
            for (const id of ['dustjaw', 'adobe', 'dustfeeler']) { const A = __gm(id, [[2, 0]]); if (!A) return null; const f = A.f; o[id] = heads(f).filter(h => /ALTERNATE|^ATTACK$|SECOND ATTACK|ABILITY|ULTIMATE|SIGNATURE/.test(h)).join(' | ');
                if (id === 'dustjaw') { const S = unitInfo(f).attacks, row = (h, k) => { const s = S.find(x => x.h === h), r = s && s.rows.find(x => x[0] === k); return r ? r[1] : null; };
                    o.keys = S.find(x => x.h === 'ALTERNATE · FROM UNDER').rows.map(x => x[0]).join(); o.ukeys = S.find(x => x.h === 'ULTIMATE · SINKHOLE').rows.map(x => x[0]).join(); o.note = S.find(x => x.h === 'ULTIMATE · SINKHOLE').note;
                    o.rows = [row('ALTERNATE · FROM UNDER', 'REACH'), row('ALTERNATE · FROM UNDER', 'COOLDOWN'), row('ALTERNATE · FROM UNDER', 'DAMAGE'), row('ALTERNATE · FROM UNDER', 'SLOWED'), row('ALTERNATE · FROM UNDER', 'IN A CARD BATTLE'), row('ULTIMATE · SINKHOLE', 'WHERE'), row('ULTIMATE · SINKHOLE', 'DAMAGE'), row('ULTIMATE · SINKHOLE', 'ROOTED'), row('ULTIMATE · SINKHOLE', 'ENERGY')];
                    o.choices = S.find(x => x.h === 'ATTACK').choices.map(c => c.label).join();
                    cardBattleReset(); CARD_BATTLE.on = false; o.out = heads(f).filter(h => /ALTERNATE|^ATTACK$|SECOND ATTACK|ABILITY|ULTIMATE|SIGNATURE/.test(h)).join(' | ');
                    const en = f.energy; f.energy = [null, null, null]; o.locked = heads(f).filter(h => /LOCKED/.test(h)).join(' | '); f.energy = en; } }
            o.icon = typeof ULT_ICONS !== 'undefined' && !!ULT_ICONS.dustjaw && ultIconSvg('dustjaw').indexOf(ULT_ICONS.dustjaw) > 0; return o; })()`);
        ok(r, 'no room');
        same(r.dustjaw, 'ALTERNATE · FROM UNDER | ATTACK | ABILITY · ANCHORED | ULTIMATE · SINKHOLE', 'DUSTJAW\'s sections in a battle'); same(r.out, r.dustjaw, 'and out of one');
        same(r.keys, 'REACH,COOLDOWN,DAMAGE,SLOWED,IN A CARD BATTLE,EFFECT', 'FROM UNDER\'s rows (a Brawler\'s time is a cooldown)'); same(r.ukeys, 'WHERE,DAMAGE,ROOTED,ENERGY,CHARGE', 'SINKHOLE\'s rows'); same(r.choices, 'NORMAL ATTACK,FROM UNDER,BOTH · FROM UNDER', 'the choice of attack');
        same(JSON.stringify(r.rows), JSON.stringify(['a row of 3 tiles from it, toward the nearest enemy it can see', '2.5 s', '60% of its bite (0.33× its attack) to each enemy on the row, earthquake', '25% of the enemies it hits, as its bite slows', 'a row of 3 hexes, cut where a wall stands: 60% of its basic hit to each enemy on it, 15% chance SLOWED 1 turn',
            'an enemy it can see within 6 tiles (in a card battle: the enemy its card is dropped on, within 6 hexes) and the 6 hexes touching its own', '×2 its power to each enemy on them, earthquake', 'each enemy hit, every time, through its next turn (2 s in real time): it cannot move and nothing pushes or pulls it, but it still attacks', '8 in a card battle']), 'its numbers');
        ok(/sink into the pit/.test(r.note) && /teeth/.test(r.note) && /tap ULTIMATE on its squad card/.test(r.note), 'its Ultimate\'s words (they sink, its teeth; fired from its squad card, as every Ultimate): "' + r.note + '"');
        same(r.locked, 'SECOND ATTACK · FROM UNDER · LOCKED | ULTIMATE · SINKHOLE · LOCKED', 'with no energy card: both locked, as every form\'s');
        same(r.adobe, 'SIGNATURE | ULTIMATE · NOT DESIGNED YET', 'ADOBE\'s'); same(r.dustfeeler, 'SIGNATURE | ULTIMATE · NOT DESIGNED YET', 'DUST FEELER\'s');
        same(r.icon, true, 'the Ultimate\'s symbol');
    });
    check('the 2D frame draws both looks without an error, through their whole lives (the pit while it holds them, and as it closes); a body in the pit is drawn sunk and DUSTJAW under the ground as a hole in the floor, each by its mark of this frame (js/evolution.js drawEvolvedFollower), and neither once the mark is old; the pit draws the bodies it holds again over itself, between its far teeth and its near ones (drawSunkBody)', () => {
        const r = J(`(function(){ const A = __gm('dustjaw', [[1, 0], [2, 0]]); if (!A) return null; const f = A.f; cardBattlePlay(f, 'move', 'from_under', A.foes[0]); let err = null, seen = new Set();
            const B = () => { try { drawElementEffects(); } catch (e) { err = String(e && e.message); } for (const e of elementEffects) if (e._gm) seen.add(e.type); };
            for (let i = 0; i < 40 && !err; i++) { B(); __live(1); }
            const A2 = __gm('dustjaw', [[3, 0]]); A2.f.ultimateCharge = 100; cardBattlePlay(A2.f, 'ult', null, A2.foes[0]); const e2 = elementEffects.find(x => x.type === 'sinkhole');
            for (let i = 0; i < 80 && !err; i++) { B(); __fxTicks(1); }
            const calls = []; const g = new Proxy({}, { get: (t, k) => k === 'canvas' ? canvas : (...a) => { calls.push(k); } , set: () => true });
            const a2 = A2.foes[0], o = { held: e2.held, marks: [a2._gmSunkAt === frame, A2.f._gmUnderAt === frame] };
            { const ds0 = drawSunkBody, got = []; drawSunkBody = function (a, k, g) { got.push([a === a2, +(+k).toFixed(2)]); return ds0.apply(this, arguments); }; B(); drawSunkBody = ds0; o.redrawn = JSON.stringify(got); }   /* (the pit's own drawing draws the body it holds again, over itself: the 2D frame draws its effects over the units) */
            try { o.under = drawEvolvedFollower(A2.f, 100, 100, g); o.hole = calls.indexOf('ellipse') >= 0; calls.length = 0; a2.evolved = a2.evolved || 'quillstone'; drawEvolvedFollower(a2, 100, 100, g); o.sunk = calls.indexOf('clip') >= 0 && calls.indexOf('translate') >= 0;
                calls.length = 0; drawSunkBody(a2, 0.5, g); o.over = calls.indexOf('clip') >= 0 && calls.indexOf('translate') >= 0; calls.length = 0; drawSunkBody(a2, 0, g); o.overNone = calls.length === 0;
                A2.f.state = 'attack'; calls.length = 0; drawEvolvedFollower(A2.f, 100, 100, g); o.bite = calls.indexOf('ellipse') < 0 || calls.indexOf('clip') >= 0; A2.f.state = 'idle';
                frame += 5; calls.length = 0; drawEvolvedFollower(a2, 100, 100, g); o.old = calls.indexOf('clip') < 0; } catch (x) { err = String(x && x.message); }
            techSecondUnroot([a2]); for (let i = 0; i < 30 && !err; i++) { B(); __fxTicks(1); }
            o.err = err; o.seen = [...seen].sort().join(); o.gone = elementEffects.indexOf(e2) < 0; return o; })()`);
        ok(r, 'no room'); same(r.err, null, 'an error drawing'); same(r.seen, 'fromunder,sinkhole', 'both looks were there to draw');
        same(JSON.stringify([r.held, r.marks]), JSON.stringify([1, [true, true]]), 'after 80 frames the pit still holds it (the body\'s mark and DUSTJAW\'s, of this frame)');
        same(JSON.stringify([r.redrawn, r.over, r.overNone]), JSON.stringify(['[[true,1]]', true, true]), 'the pit\'s drawing draws the body it holds again over itself, at its full depth (js/evolution.js drawSunkBody: cut off at the floor and lowered; nothing at depth 0)');
        same(JSON.stringify([r.under, r.hole, r.sunk, r.old]), JSON.stringify([true, true, true, true]), 'DUSTJAW under the ground (drawn as a hole, its body left out); the body in the pit clipped and moved down; five frames after the last mark it is drawn as ever');
        same(r.gone, true, 'let go: the pit closed and went');
    });

    console.log(failures ? `\n${failures} failed` : '\nall passed');
    process.exit(failures ? 1 : 0);
})();
