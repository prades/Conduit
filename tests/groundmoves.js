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
        globalThis.__toYou = (r) => { let n = 0; for (; n < 4000 && !(_cb.round >= r && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'you') && !_cb.foes.every(a => a.dead); n++) __live(1); return n; };   /* (on till round r's turn of yours: the game waits there for your card) */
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
        globalThis.__until = (fn) => { let n = 0; for (; n < 300 && !fn(); n++) __live(1); _cb.turn = { who: "you", t0: frame }; _cb.acted.clear(); return n < 300; };   /* (a card's turn till what it does is done, then your turn again for the next card) */
        globalThis.__fxTicks = (n) => { for (let i = 0; i < n; i++) { frame++; updateElementEffects(); } };
        globalThis.__types = (fn) => { const rec = [], o = applyDamage; applyDamage = function (t, amt, src, el, a, b, hit) { rec.push([hit ? (hit.type || dmgFormType(src, hit.which)) : null, hit && hit.which || null, el || null]); return o.apply(this, arguments); }; try { fn(); } finally { applyDamage = o; } return rec; };`);

    group('THE CARDS: DUSTJAW\'s second attack and its Ultimate, cards of the card battles');
    check('DUSTJAW\'s cards in a battle: its BASIC ATTACK, FROM UNDER (an ATTACK card, Earthquake, RECHARGE 2 turns), SINKHOLE (its ULTIMATE), BLOCK and MOVE; FROM UNDER is not a spread attack by the table (it strikes the share itself); ADOBE and DUST FEELER have their own since stages 3b and 3c (below); with no energy card DUSTJAW has no second attack card, as every form', () => {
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
        same(r.adobe, 'basic=GRAVEL,move:boulder=BOULDER,ult=FORT,block=BLOCK,walk=MOVE', 'ADOBE\'s cards (its stage 3b: below)'); same(r.dustfeeler, 'basic=RUBBLE BLAST,move:tunnel=TUNNEL,ult=TUNNEL NETWORK,block=BLOCK,walk=MOVE', 'DUST FEELER\'s cards (its stage 3c: below)');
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

    group('ADOBE (stage 3b): GRAVEL under walls, BOULDER, BRICK ARMOUR and FORT, cards of the card battles');
    check('ADOBE\'s cards in a battle: its BASIC ATTACK, BOULDER (an ATTACK card, Earthquake, dropped on a hex), FORT (its ULTIMATE, dropped anywhere), BLOCK and MOVE; their costs 2 and 8 (the agent\'s, provisional); BOULDER\'s reach 7 hexes, not a spread attack by the table; the cards\' words', () => {
        const r = J(`(function(){ const A = __gm('adobe', [[2, 0]]); if (!A) return null; const cs = cardBattleCards(A.f), m = cs.find(c => c.kind === 'move'), u = cs.find(c => c.kind === 'ult');
            CARD_BATTLE.energy = true; const F = cardShapeFace(A.f, 'move', 'boulder'), U = cardShapeFace(A.f, 'ult', null);
            const o = { cards: cs.map(c => c.kind + (c.id ? ':' + c.id : '') + '=' + c.name).join(','), move: m && [m.tag, m.dtype, m.ready], ult: u && [u.tag, u.name], cost: [cardBattleCost(A.f, 'move', 'boulder'), cardBattleCost(A.f, 'ult', null)],
                reach: _cbReach(A.f, A.foes[0], 'move', 'boulder'), aim: [cardShapeAim(cardShapeDef(A.f, 'move', 'boulder')), cardShapeAim(cardShapeDef(A.f, 'ult', null))], spread: cardBattleSpreadOn(A.f, 'boulder'),
                mface: F.target + ' · ' + cardFacePlain(F.fx), mshape: F.shape, uface: U.target + ' · ' + cardFacePlain(U.fx), ushape: U.shape, says: cardShapeSays(A.f, 'move', 'boulder'), hand: cardUltSays(A.f) };
            CARD_BATTLE.energy = false; return o; })()`);
        ok(r, 'no room');
        same(r.cards, 'basic=GRAVEL,move:boulder=BOULDER,ult=FORT,block=BLOCK,walk=MOVE', 'ADOBE\'s cards');
        same(JSON.stringify(r.move), JSON.stringify(['ATTACK', 'earthquake', true]), 'BOULDER\'s card (its tag, its kind of damage, ready)'); same(JSON.stringify(r.ult), JSON.stringify(['ULTIMATE', 'FORT']), 'FORT\'s card');
        same(JSON.stringify(r.cost), '[2,8]', 'the costs'); same(r.reach, 7, 'BOULDER\'s reach'); same(JSON.stringify(r.aim), '["tile","any"]', 'where each is dropped'); same(r.spread, false, 'BOULDER a spread attack by the table');
        same(r.mface, 'A hex and 6 round it · End of next round: its hex DEFEATED, yours too. Round it: 60% of its basic hit.', 'BOULDER\'s words'); same(r.mshape, 'area', 'its face\'s shape');
        same(r.uface, 'Across the field · A brick wall, 12 health a hex, 3 turns. Nothing walks or attacks through it.', 'FORT\'s words'); same(r.ushape, 'line', 'its face\'s shape');
        ok(r.says && r.says.length <= 120, 'the pop-up\'s line: ' + r.says); ok(r.hand && r.hand.length <= 82, 'the Ultimate\'s pop-up line: ' + r.hand);
    });
    check('BOULDER\'s own clock in a battle with the charge by class on (THE AGENT\'S READING, for the owner): it never charges as a Mage\'s cards do (it lands at the end of the next round), it recharges 2 turns instead, so one boulder falls at a time; its tell says when it lands; another Mage\'s second attack still charges and does not recharge', () => {
        const r = J(`(function(){ const A = __gm('adobe', [[3, 0]]); if (!A) return null; const by = CARD_BATTLE.byClass; CARD_BATTLE.byClass = true;
            try { const m = cardBattleCards(A.f).find(c => c.kind === 'move'), h = __hex(A.P, [3, 0]), P = cardBattlePreview(A.f, 'move', 'boulder', { x: h[0], y: h[1], tile: true });
                return { card: m && [m.chargeT, m.recharge], tell: P && P.text, other: [_cbChargeTurns(A.f, 'move', 'petal_blaze'), _cbCools(A.f, 'move', 'petal_blaze')] }; } finally { CARD_BATTLE.byClass = by; } })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.card), '[0,2]', 'BOULDER\'s card: no charge, RECHARGE 2 TURNS'); same(r.tell, 'LANDS AT THE END OF NEXT ROUND', 'its tell');
        ok(r.other[0] > 0 && r.other[1] === false, 'another Mage\'s second attack (PETAL BLAZE) charges and does not recharge: ' + JSON.stringify(r.other));
    });
    check('TUNNEL\'s own clock in a battle with the charge by class on (the owner, 2026-12-12: "DUST FEELER: open at once"): it never charges as a Technician\'s second attack does, it recharges 2 turns, its tell says it opens now; another Technician\'s second attack still charges', () => {
        const r = J(`(function(){ const A = __gm('dustfeeler', [[3, 0]]); if (!A) return null; const by = CARD_BATTLE.byClass; CARD_BATTLE.byClass = true;
            try { const m = cardBattleCards(A.f).find(c => c.kind === 'move'), h = __hex(A.P, [3, 0]), P = cardBattlePreview(A.f, 'move', 'tunnel', { x: h[0], y: h[1], tile: true });
                const o = typeof _cbMv === 'function' && Object.keys(MOVES).find(k => k !== 'tunnel' && MOVES[k].windup >= 2);
                return { card: m && [m.chargeT, m.recharge], tell: P && P.text, other: o ? _cbChargeTurns(A.f, 'move', o) : -1 }; } finally { CARD_BATTLE.byClass = by; } })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.card), '[0,2]', 'TUNNEL\'s card: no charge, RECHARGE 2 TURNS'); same(r.tell, 'OPENS NOW', 'its tell');
        ok(r.other > 0, 'another Technician\'s second attack still charges: ' + r.other);
    });
    check('GRAVEL passes under the room\'s walls and cover ("ADOBE: it passes under them"): with the room\'s sight cut, ADOBE\'s basic hit (and a tactic attack card\'s) still reaches an enemy 2 hexes off, its BOULDER does not, another Mage\'s basic hit does not; a wall a card raised (GLACIER WALL\'s kind) or MURK still cuts it; beyond its 3 hexes it does not reach; in flight only its own shot passes', () => {
        const r = J(`(function(){ const o = {}; const A = __gm('adobe', [[2, 0]]); if (!A) return null; const f = A.f, e = A.foes[0], keep = facilitySeesFrom;
            o.seen = [_cbCanHit(f, e, 'basic'), _cbCanHit(f, e, 'chance'), _cbCanHit(f, e, 'move', 'boulder')];
            const B = __gm('adobe', [[4, 0]]); o.far = B ? _cbCanHit(B.f, B.foes[0], 'basic') : null;
            const C = __gm('adobe', [[2, 0]]); const g = C.f, t = C.foes[0], mid = __hex(C.P, [1, 0]);
            facilitySeesFrom = () => false;
            try { o.wall = [_cbCanHit(g, t, 'basic'), _cbCanHit(g, t, 'chance'), _cbCanHit(g, t, 'move', 'boulder')];
                g.evolved = 'rimestar'; g.element = 'ice'; o.other = _cbCanHit(g, t, 'basic'); g.evolved = 'adobe'; g.element = 'ground';
                _tsZone('wall', [mid], g, 3, { hp: new Map([[cardHexKey(mid[0], mid[1]), 12]]) }); o.raised = _cbCanHit(g, t, 'basic'); techSecondClear();
                _tsZone('murk', [mid], g, 2); o.murk = _cbCanHit(g, t, 'basic'); techSecondClear();
            } finally { facilitySeesFrom = keep; }
            o.pass = [groundShotPasses({ kind: 'gravel', source: g }), groundShotPasses({ kind: 'iceball', source: g }), groundShotPasses({ kind: 'gravel', source: { isFollower: true, evolved: 'rimestar' } }), groundShotPasses({ kind: 'gravel', source: { isFollower: true, team: 'red', evolved: 'adobe' } })];
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.seen), '[true,true,true]', 'in sight: all three'); same(r.far, false, '4 hexes off: beyond its basic hit\'s 3');
        same(JSON.stringify(r.wall), '[true,true,false]', 'the room\'s sight cut (its basic hit, a tactic attack card\'s, BOULDER)'); same(r.other, false, 'another Mage\'s basic hit');
        same(r.raised, false, 'a wall a card raised on the hex between'); same(r.murk, false, 'murk on the hex between');
        same(JSON.stringify(r.pass), '[true,false,false,true]', 'in flight: its gravel passes; its other shots, another form\'s gravel do not; a robot\'s ADOBE\'s does');
    });
    check('GRAVEL in play: with the room\'s sight cut, ADOBE\'s basic card on an enemy 2 hexes off is played from where it stands and the enemy is hurt; another Mage walks instead and hurts nothing', () => {
        const r = J(`(function(){ const o = {}; const keep = facilitySeesFrom;
            for (const id of ['adobe', 'rimestar']) { const A = __gm(id, [[2, 0]]); if (!A) return null; facilitySeesFrom = () => false;
                try { const c = __card(A.f, 'basic', null, A.foes[0], A.foes); o[id] = [c.played, c.walk, c.hurt]; } finally { facilitySeesFrom = keep; } }
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.adobe), JSON.stringify([true, false, '1']), 'ADOBE (played, no walk, the enemy hurt)'); same(JSON.stringify(r.rimestar), JSON.stringify([true, true, '0']), 'the Rimestar (played as a walk towards it, nothing hurt)');
    });
    check('BOULDER played: dropped on a hex 3 off (here the one an enemy stands on), its shadow is left there and nobody is hurt; through the next round it waits; as the round after that begins it lands: the enemy on its hex is defeated outright, each enemy on the 6 hexes round it takes the same blow (a second attack\'s share of its basic hit, Earthquake, of GROUND), one 2 hexes off nothing', () => {
        const r = J(`(function(){ const A = __gm('adobe', [[3, 0], [4, 0], [3, 1], [5, 0]]); if (!A) return null; const f = A.f, e0 = A.foes[0], q = _cb.slots.get(e0), aim = { x: q.x, y: q.y, tile: true };
            const r0 = _cb.round, S = cardShapeFor(f, 'move', 'boulder', aim), played = cardBattlePlay(f, 'move', 'boulder', aim), fx = elementEffects.find(x => x.type === 'boulder'), lost0 = __lost(A.foes), D = _gm.drops[0], n = __turnOut(), m = __toYou(r0 + 1);
            const o = { shape: S && [S.ok, S.hit.length, S.mask.length], played, drops: _gm.drops.length, fx: fx && [fx.cb === true, fx.landed === undefined, Math.hypot(fx.x - q.x, fx.y - q.y) < 1e-6, fx.ring.length, fx.by === f], lost0, turn: n > 0 && n < 900 && m < 4000, round: !!D && D.round === r0 };
            o.next = [_cb.round === r0 + 1, _gm.drops.length, fx.landed === undefined, __lost(A.foes)];
            const rec = __types(() => { _cb.round = r0 + 2; groundTurn('you'); });
            const L = __lost(A.foes); o.land = [_gm.drops.length, fx.landed === frame, A.foes.map(a => a.dead ? 1 : 0).join(''), e0.health, L[1] > 0 && L[1] === L[2], L[3], rec, f.dead, fx.crushed, fx.hits.length];
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify([r.shape, r.played, r.drops]), JSON.stringify([[true, 7, 3], true, 1]), 'its shape (playable, 7 hexes, 3 enemies on them), played, one boulder waiting');
        same(JSON.stringify(r.fx), JSON.stringify([true, true, true, 6, true]), 'its shadow (a card battle\'s, not landed, on the hex, 6 hexes round it, its own)'); same(JSON.stringify(r.lost0), '[0,0,0,0]', 'nobody hurt as it is played'); same(r.turn, true, 'its turn and the enemies\' ran and ended'); same(r.round, true, 'the round it was played in noted');
        same(JSON.stringify(r.next), JSON.stringify([true, 1, true, [0, 0, 0, 0]]), 'the enemies\' turn over and the next round begun: still waiting, nothing hurt');
        same(JSON.stringify(r.land.slice(0, 6)), JSON.stringify([0, true, '1000', 0, true, 0]), 'as the round after begins: landed (none waiting, its frame noted), the one on its hex defeated (health 0), the two round it hurt the same, the one 2 off nothing');
        same(JSON.stringify(r.land[6]), JSON.stringify([['earthquake', 'alt', 'ground'], ['earthquake', 'alt', 'ground']]), 'two blows, each a second attack\'s, Earthquake, of GROUND (the hex\'s defeat is no blow)');
        same(JSON.stringify(r.land.slice(7)), JSON.stringify([false, 1, 2]), 'ADOBE itself untouched; the look told one defeated and two hurt');
    });
    check('"Defeated outright", "Yes, anything": on the hex as it lands, a boss with a huge shield and a block is defeated, and so is one of yours (ADOBE itself); the cube never (it walks off unharmed); the battle\'s end before it lands: it never lands and its look fades', () => {
        const r = J(`(function(){ const o = {}; { const A = __gm('adobe', [[3, 0]], [[2, 0]]); if (!A) return null; const f = A.f, e = A.foes[0], q = _cb.slots.get(e);
                e.isBoss = true; e.health = e.maxHealth = 1e6; e.shielded = true; e.shieldAmount = 1e6; e._cbBlock = true;
                cardBattlePlay(f, 'move', 'boulder', { x: q.x, y: q.y, tile: true }); __turnOut(); _cb.round += 2; groundTurn('you'); o.boss = [e.dead, e.health]; }
            { const A = __gm('adobe', [[3, 0]], [[2, 0]]); const f = A.f, k = __hex(A.P, [2, 0]); cardBattlePlay(f, 'move', 'boulder', { x: k[0], y: k[1], tile: true }); __turnOut();
                _cb.slots.set(f, { x: k[0], y: k[1] }); f.x = k[0]; f.y = k[1]; const ph = [player.x, player.y], pd = player.dead; _cb.round += 2; groundTurn('you'); o.yours = [f.dead, A.foes[0].dead, player.dead === pd]; }
            { const A = __gm('adobe', [[3, 0]], [[2, 0]]); const f = A.f, k = __hex(A.P, [2, 0]); cardBattlePlay(f, 'move', 'boulder', { x: k[0], y: k[1], tile: true }); __turnOut();
                const s = _cb.slots.get(player); if (s) { s.x = k[0]; s.y = k[1]; } player.x = k[0]; player.y = k[1]; const h0 = player.health, d0 = !!player.dead; _cb.round += 2; groundTurn('you'); o.cube = [!!player.dead === d0, player.health === h0, f.dead]; }
            { const A = __gm('adobe', [[3, 0]]); const f = A.f, q = _cb.slots.get(A.foes[0]); cardBattlePlay(f, 'move', 'boulder', { x: q.x, y: q.y, tile: true }); __turnOut(); const fx = elementEffects.find(x => x.type === 'boulder');
                groundTurn('end'); o.end = [_gm.drops.length, fx.landed === undefined, fx.life <= GROUND_MOVES.life.fade]; _cb.round += 2; groundTurn('you'); o.endAfter = A.foes[0].dead; }
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.boss), JSON.stringify([true, 0]), 'a boss with a shield of 1e6 and a block, on its hex: defeated');
        same(JSON.stringify(r.yours), JSON.stringify([true, false, true]), 'ADOBE on its hex: defeated (the enemy elsewhere not; the cube untouched)');
        same(JSON.stringify(r.cube), JSON.stringify([true, true, false]), 'the cube on its hex: untouched');
        same(JSON.stringify(r.end), JSON.stringify([0, true, true]), 'the battle over: none waiting, never landed, its look fading'); same(r.endAfter, false, 'and nothing lands later');
    });
    check('"ADOBE: enemies step off if they can": an enemy standing on the shadow walks off it in its own turn (to a free hex off every shadow; the log says so) rather than attack or block, and is not there when it lands; one that cannot walk (no pace, ROOTED) stays and is defeated; a walk that would end on a shadow stops short of it', () => {
        const r = J(`(function(){ const o = {}; const go = (pace, root) => { const A = __gm('adobe', [[3, 0], [5, 1]]); if (!A) return null; const f = A.f, e = A.foes[0], q = _cb.slots.get(e), k0 = __sq(e);
                e.moveSpeed = e.baseMoveSpeed = pace; if (root) techSecondRoot(e); const r0 = _cb.round, log0 = (_cb.log || []).length;
                cardBattlePlay(f, 'move', 'boulder', { x: q.x, y: q.y, tile: true }); __turnOut(); __toYou(r0 + 1); if (root) techSecondRoot(e);   /* (ROOTED again: it lasts through one turn of its) */
                const words = (_cb.log || []).slice(log0).map(x => x.text).join(' | '); const row = { round: _cb.round === r0 + 1, off: __sq(e) !== k0, said: /STEPS OFF THE SHADOW/.test(words), flees: groundShadowFlees(e) };
                _cb.round = r0 + 2; groundTurn('you'); row.dead = e.dead; return row; };
            o.walks = go(0.03, false); o.still = go(0, false); o.rooted = go(0.03, true);
            { const A = __gm('adobe', [[3, 0]]); const q = _cb.slots.get(A.foes[0]); cardBattlePlay(A.f, 'move', 'boulder', { x: q.x, y: q.y, tile: true }); __turnOut(); const a = __hex(A.P, [1, 0]), b = __hex(A.P, [2, 0]);
                o.trim = [JSON.stringify(groundShadowTrim([a, b, [q.x, q.y]])) === JSON.stringify([a, b]), groundShadowTrim([[q.x, q.y]]), JSON.stringify(groundShadowTrim([a, b])) === JSON.stringify([a, b])]; }
            return o; })()`);
        ok(r && r.walks && r.still && r.rooted, 'no room');
        same(JSON.stringify(r.walks), JSON.stringify({ round: true, off: true, said: true, flees: false, dead: false }), 'one that can walk (off its hex, the log\'s words, off the shadow now, alive when it lands)');
        same(JSON.stringify(r.still), JSON.stringify({ round: true, off: false, said: false, flees: false, dead: true }), 'one with no pace (still there, defeated)');
        same(JSON.stringify(r.rooted), JSON.stringify({ round: true, off: false, said: false, flees: false, dead: true }), 'one ROOTED (still there, defeated)');
        same(JSON.stringify(r.trim), JSON.stringify([true, null, true]), 'a walk ending on the shadow stops a hex short; one that is only the shadow is no walk; one that does not reach it is as it was');
    });
    check('BRICK ARMOUR ("Brick armour"): a Slashing, Piercing or Crushing hit\'s physical part on ADOBE ×0.7 more, on top of its species row (an Elemental resists Slashing and Piercing already); an Earthquake or Projectile hit, an Elemental one, and other forms as before; a robot\'s ADOBE too', () => {
        const r = J(`(function(){ const o = {}; const A = __gm('adobe', [[2, 0]]); if (!A) return null; const t = A.f, src = { isFollower: true, team: 'red', element: 'none', stats: { attack: 10, specialAttack: 10 }, level: 5 };
            const hit = ty => dmgApply(t, 10, src, null, { which: 'main', stat: 'atk', type: ty });
            const off = {}, on = {}; GROUND_MOVES.armour.adobe = 0; for (const ty of ['slashing', 'piercing', 'crushing', 'earthquake', 'projectile']) off[ty] = hit(ty); GROUND_MOVES.armour.adobe = 1; for (const ty of ['slashing', 'piercing', 'crushing', 'earthquake', 'projectile']) on[ty] = hit(ty);
            o.ratio = Object.keys(on).map(k => +(on[k] / off[k]).toFixed(4)); o.mult = [groundArmourMult(t, 'slashing'), groundArmourMult(t, 'crushing'), groundArmourMult(t, 'earthquake'), groundArmourMult(t, 'elemental'), groundArmourMult(t, null)];
            o.forms = [groundArmoured({ isFollower: true, evolved: 'adobe', team: 'red' }), groundArmoured({ isFollower: true, evolved: 'dustjaw' }), groundArmoured({ evolved: 'adobe' })];
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.mult), JSON.stringify([0.7, 0.7, 1, 1, 1]), 'its multiplier by kind');
        same(JSON.stringify(r.ratio), JSON.stringify([+((0.49 + 1) / (0.7 + 1)).toFixed(4), +((0.49 + 1) / (0.7 + 1)).toFixed(4), +((0.7 + 1) / 2).toFixed(4), 1, 1]), 'the whole hit, half physical and half of no element (Slashing and Piercing: 0.49 + 1 against 0.7 + 1; Crushing: 0.7 + 1 against 1 + 1; Earthquake and Projectile the same)');
        same(JSON.stringify(r.forms), '[true,false,false]', 'a robot\'s ADOBE armoured; DUSTJAW not; a body that is no follower not');
    });
    check('FORT ("Builds a fort", "Across the field", "Everything, both ways", "Whichever comes first", "ADOBE: the game places it"): dropped anywhere, a wall of hexes rises square to the line between the sides, halfway, across the room; nobody stands on it, no line crosses it (ADOBE\'s gravel neither), an enemy with no way strikes it (12 health a hex); it stands 3 turns; its look in GROUND\'s colours; its meter spent', () => {
        const r = J(`(function(){ const A = __gm('adobe', [[3, 0], [3, 1], [4, 0]]); if (!A) return null; const f = A.f, e = A.foes[0]; f.ultimateCharge = 100;
            const S = cardShapeFor(f, 'ult', null, null), played = cardBattlePlay(f, 'ult', null, null), Z = _ts.zones[_ts.zones.length - 1], fx = elementEffects.find(x => x.type === 'fortwall');
            const M = _cbSq(f), E = A.foes.map(_cbSq).reduce((s, q) => [s[0] + q[0] / 3, s[1] + q[1] / 3], [0, 0]), dx = E[0] - M[0], dy = E[1] - M[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
            const along = S.hit.map(h => ((h[0] - M[0]) * ux + (h[1] - M[1]) * uy) / L), taken = [f].concat(A.foes).map(__sq);
            const o = { shape: S && [S.ok, S.hit.length >= 3], played, zone: Z && [Z.k, Z.left, Z.col === GROUND_MOVES.col.brick, Z.hexes.length === S.hit.length, Z.by === f], halfway: along.every(t => t > 0.2 && t < 0.8), open: S.hit.every(h => taken.indexOf(cardHexKey(h[0], h[1])) < 0), walls: techSecondWalls().length === S.hit.length,
                cut: [_cbCanHit(f, e, 'basic'), techSecondBlocks(M[0], M[1], _cbSq(e)[0], _cbSq(e)[1])], fx: fx && [fx._tsHeld === true, fx.hexes.length === S.hit.length, fx.hp0], meter: f.ultimateCharge };
            const R = _cbReachable(e); o.through = !!R && R.ends.some(k => { const c = R.at.get(k); return ((c[0] - M[0]) * ux + (c[1] - M[1]) * uy) / L < Math.min.apply(null, along) - 0.3; });
            const h = Z.hexes[0], g = A.foes[1]; _cb.slots.set(g, { x: h[0] + 1, y: h[1] }); g.x = h[0] + 1; g.y = h[1]; g.power = 5; const hp0 = Z.hp.get(cardHexKey(h[0], h[1])); const bit = techSecondWallBite(g);
            o.bite = [bit, hp0, Z.hp.get(cardHexKey(h[0], h[1]))];
            for (let i = 0; i < 2; i++) techSecondTurn('you'); o.two = [_ts.zones.indexOf(Z) >= 0, Z.left]; techSecondTurn('you'); o.three = [_ts.zones.indexOf(Z) >= 0, techSecondWalls().length];
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify([r.shape, r.played]), JSON.stringify([[true, true], true]), 'its shape (playable, 3 hexes or more), played');
        same(JSON.stringify(r.zone), JSON.stringify(['wall', 3, true, true, true]), 'a wall of the Technicians\' kind (3 turns, GROUND\'s colour, its hexes, its own)');
        same(r.halfway, true, 'its hexes between the middle of your side and the middle of the enemies, about halfway'); same(r.open, true, 'none on a fighter\'s hex'); same(r.walls, true, 'its hexes taken (nobody walks or is pushed onto them)');
        same(JSON.stringify(r.cut), '[false,true]', 'no line crosses it (ADOBE\'s gravel at an enemy beyond it; a line from ADOBE to it)'); same(r.through, false, 'an enemy cannot walk round it to your side this turn');
        same(JSON.stringify(r.fx), JSON.stringify([true, true, 12]), 'its look, held while it stands'); same(r.meter, 0, 'its meter spent');
        same(JSON.stringify(r.bite), JSON.stringify([true, 12, 7]), 'an enemy beside it with no way through strikes a hex for its power (12 to 7)');
        same(JSON.stringify(r.two), JSON.stringify([true, 1]), 'two of your rounds on: still standing'); same(JSON.stringify(r.three), JSON.stringify([false, 0]), 'the third: gone');
    });
    check('BOULDER in real time (a move of js/moves.js): at the nearest enemy it sees within 7 tiles its shadow is left, nobody hurt; through its 2 turns\' time (4 s) each body on the shadow that can move walks off it at its own pace, yours too (one stunned stays); then it lands: the stunned one on its mark defeated outright (ADOBE\'s Ultimate charged for the knockout), each enemy it sees within 1.2 tiles hurt the same (a second attack\'s share of its shot, Earthquake, of GROUND), one further nothing; with no enemy in reach it does not fire; in a card battle it is the card\'s', () => {
        const r = J(`(function(){ const T = __rt([[4, 0], [4.3, 0.1], [4, 1], [6.5, 0]]); if (!T.seen) return null; const f = T.f, F = T.foes, o = {}; f.evolved = 'adobe'; f.role = 'mage'; f.stats.specialAttack = 40; f.ultimateCharge = 0;
            F[0].stunned = 9999; F[1].moveSpeed = F[1].baseMoveSpeed = 0.03;
            const fired = boulderDrop(f), e = elementEffects.find(x => x.type === 'boulder'), mark = e && [e.x, e.y];
            o.fired = [fired, !!e && e.rt === true, !!e && Math.hypot(e.x - F[0].x, e.y - F[0].y) < 1e-9, !!e && e.landAt === frame + 240, f._sigAt === frame, __lost(F).join()];
            const g = { x: mark[0] - 0.2, y: mark[1] }; f.x = g.x; f.y = g.y;   /* (ADOBE itself steps under it: one of yours) */
            __fxTicks(239); const off = a => { const d = Math.hypot(a.x - mark[0], a.y - mark[1]); return d >= 0.85 && d < 0.85 + (a.moveSpeed || 0) + 1e-9; };   /* (walked off to 0.85 tiles, within its last step past it) */
            o.wait = [e.landed === undefined, __lost(F).join(), off(F[1]), off(f), Math.hypot(F[0].x - mark[0], F[0].y - mark[1]) < 1e-9];
            const rec = __types(() => __fxTicks(1)); const L = __lost(F);
            o.land = [e.landed === frame, F.map(a => a.dead ? 1 : 0).join(''), L[1] > 0 && L[1] === L[2], L[3], f.dead, f.ultimateCharge, e.crushed, e.hits.length]; o.rec = rec;
            { const T2 = __rt([[7.6, 0]]); if (!T2.seen) return null; T2.f.evolved = 'adobe'; T2.f.role = 'mage'; o.none = [boulderDrop(T2.f), elementEffects.length]; }
            { const A = __gm('adobe', [[2, 0]]); if (!A) return null; o.cb = [boulderDrop(A.f), _gm.drops.length, elementEffects.filter(x => x.type === 'boulder').length]; }
            return o; })()`);
        ok(r, 'the enemies are not all in sight of it');
        same(JSON.stringify(r.fired), JSON.stringify([true, true, true, true, true, '0,0,0,0']), 'fired (its shadow, real time\'s, on the nearest enemy, landing 240 frames on; its move\'s signal; nobody hurt)');
        same(JSON.stringify(r.wait), JSON.stringify([true, '0,0,0,0', true, true, true]), 'a frame before it lands (not landed; nobody hurt; the one with a pace and ADOBE walked off to 0.85 tiles; the stunned one still on its mark)');
        same(JSON.stringify(r.land), JSON.stringify([true, '1000', true, 0, false, 26, 1, 2]), 'it lands (the stunned one defeated; the two within 1.2 tiles hurt the same; the one 2.5 tiles off nothing; ADOBE alive; its charge 26: 20 for the knockout and 3 for each hit, as any blow\'s; the look told one defeated, two hurt)');
        same(JSON.stringify(r.rec), JSON.stringify([['earthquake', 'alt', 'ground'], ['earthquake', 'alt', 'ground']]), 'two blows, each a second attack\'s, Earthquake, of GROUND');
        same(JSON.stringify(r.none), JSON.stringify([false, 0]), 'an enemy 7.6 tiles off (not fired, nothing made)'); same(JSON.stringify(r.cb), '[false,0,0]', 'in a card battle the move does nothing (the card plays it)');
    });
    check('FORT in real time (its squad card\'s ULTIMATE, js/elements.js followerUltFire): with an enemy it sees within 8 tiles, a row of brick blocks rises across the line from your side to the enemies, halfway, square to it; no blow crosses it (an enemy\'s on yours, yours on an enemy), a shot stops at it, a body walking into it is held on its own side; an enemy pressed to a block strikes it for its power once a second; it stands its 3 turns\' time (6 s) and is gone; with no enemy in reach nothing rises and its charge is kept', () => {
        const r = J(`(function(){ const T = __rt([[4, 0], [4, 0.6]]); if (!T.seen) return null; const f = T.f, F = T.foes, o = {}; f.evolved = 'adobe'; f.role = 'mage'; f.ultimateCharge = 100;
            o.is = [!!followerUltimate(f), followerUltCharges(f), followerUltLocked(f), followerUltPending(f)];
            const fired = followerUltFire(f), O = _gm.forts[_gm.forts.length - 1], e = elementEffects.find(x => x.type === 'fortwall');
            o.fired = [fired, f.ultimateCharge, !!O, !!e && e.fort === O, !!O && O.until === frame + 360];
            const E = [(F[0].x + F[1].x) / 2, (F[0].y + F[1].y) / 2], dx = E[0] - f.x, dy = E[1] - f.y, L2 = dx * dx + dy * dy;
            o.mid = +(((O.cx - f.x) * dx + (O.cy - f.y) * dy) / L2).toFixed(2); o.square = O.parts.every(c => Math.abs((c.x - O.cx) * dx + (c.y - O.cy) * dy) < 1e-6); o.parts = O.parts.length >= 3;
            const h0 = f.health, g0 = F[0].health; applyDamage(f, 5, F[0]); applyDamage(F[0], 5, f); o.blows = [f.health === h0, F[0].health === g0];
            o.stops = [groundFortStops(f, F[0]), groundFortStops(F[0], f), groundFortStops(F[1], F[0])]; o.shot = !!groundFortShotStop(f.x, f.y, F[0].x, F[0].y);
            { const a = F[1], px = a.x, py = a.y; a.x = O.cx - O.nx * 0.05; a.y = O.cy - O.ny * 0.05; techShieldKeep(a, O.cx + O.nx * 0.6, O.cy + O.ny * 0.6); o.keep = ((a.x - O.cx) * O.nx + (a.y - O.cy) * O.ny) > 0; a.x = px; a.y = py; }
            { const c = O.parts[0], a = F[0]; a.x = c.x + O.nx * (c.r + 0.3); a.y = c.y + O.ny * (c.r + 0.3); a.power = 5; F[1].x = O.cx + O.nx * 5; F[1].y = O.cy + O.ny * 5;
              __fxTicks(1); const one = c.hp; __fxTicks(59); const still = c.hp; __fxTicks(1); o.bite = [one, still, c.hp]; a.x = O.cx + O.nx * 5; a.y = O.cy + O.ny * 5 + 1; }
            __fxTicks(360 - 61 - 1); o.last = [_gm.forts.indexOf(O) >= 0, e.goneAt === undefined]; __fxTicks(1); o.gone = [_gm.forts.indexOf(O) < 0, e.goneAt === frame, groundFortStops(f, F[0])];
            { const T2 = __rt([[8.6, 0]]); if (!T2.seen) return null; T2.f.evolved = 'adobe'; T2.f.role = 'mage'; T2.f.ultimateCharge = 100; o.none = [followerUltFire(T2.f), T2.f.ultimateCharge, _gm.forts.length, elementEffects.length]; }
            return o; })()`);
        ok(r, 'the enemies are not all in sight of it');
        same(JSON.stringify(r.is), JSON.stringify([true, true, false, false]), 'out of a card battle it is its Ultimate (its meter fills; neither "locked" nor "not designed")');
        same(JSON.stringify(r.fired), JSON.stringify([true, 0, true, true, true]), 'fired (its charge spent, the fort and its look, standing 360 frames)');
        same(r.mid, 0.5, 'its middle halfway from ADOBE to the enemies\' middle'); same(r.square, true, 'its blocks in a row square to that line'); same(r.parts, true, '3 blocks or more');
        same(JSON.stringify(r.blows), '[true,true]', 'no blow crosses it (an enemy\'s on ADOBE, ADOBE\'s on an enemy)'); same(JSON.stringify(r.stops), '[true,true,false]', 'across it: stopped; two enemies on one side: not');
        same(r.shot, true, 'a shot across it stops at it'); same(r.keep, true, 'an enemy walking into it is held on its own side');
        same(JSON.stringify(r.bite), JSON.stringify([7, 7, 2]), 'an enemy pressed to a block strikes it for its power (5): at once, then a second later');
        same(JSON.stringify(r.last), '[true,true]', 'a frame before its 6 s: standing'); same(JSON.stringify(r.gone), '[true,true,false]', 'at its 6 s: gone, its look fading, blows cross again');
        same(JSON.stringify(r.none), JSON.stringify([false, 100, 0, 0]), 'an enemy 8.6 tiles off (nothing rises, its charge kept)');
    });
    check('ADOBE\'s INFO card: GRAVEL\'s row says it runs under walls; ALTERNATE · BOULDER, ABILITY · BRICK ARMOUR and ULTIMATE · FORT with their numbers, the same in a battle and out of one; with no energy card both locked; the Ultimate\'s button has its symbol', () => {
        const r = J(`(function(){ const A = __gm('adobe', [[2, 0]]); if (!A) return null; const f = A.f, o = {}, S = () => unitInfo(f).attacks, row = (h, k) => { const s = S().find(x => x.h === h), r = s && s.rows.find(x => x[0] === k); return r ? r[1] : null; };
            const heads = () => S().map(s => s.h).filter(h => /ALTERNATE|^ATTACK$|SECOND ATTACK|ABILITY|ULTIMATE|SIGNATURE/.test(h)).join(' | ');
            o.heads = heads(); o.keys = S().find(x => x.h === 'ALTERNATE · BOULDER').rows.map(x => x[0]).join(); o.ukeys = S().find(x => x.h === 'ULTIMATE · FORT').rows.map(x => x[0]).join();
            o.rows = [row('MAIN ATTACK · GRAVEL', 'EFFECT'), row('ALTERNATE · BOULDER', 'REACH'), row('ALTERNATE · BOULDER', 'DAMAGE'), row('ABILITY · BRICK ARMOUR', 'SLASHING, PIERCING, CRUSHING'), row('ULTIMATE · FORT', 'LASTS'), row('ULTIMATE · FORT', 'HEALTH'), row('ULTIMATE · FORT', 'ENERGY')];
            o.choices = S().find(x => x.h === 'ATTACK').choices.map(c => c.label).join();
            cardBattleReset(); CARD_BATTLE.on = false; o.out = heads(); const en = f.energy; f.energy = [null, null, null]; o.locked = S().map(s => s.h).filter(h => /LOCKED/.test(h)).join(' | '); f.energy = en;
            o.icon = !!ULT_ICONS.adobe && ultIconSvg('adobe').indexOf(ULT_ICONS.adobe) > 0; return o; })()`);
        ok(r, 'no room');
        same(r.heads, 'ALTERNATE · BOULDER | ATTACK | ABILITY · BRICK ARMOUR | ULTIMATE · FORT', 'its sections in a battle'); same(r.out, r.heads, 'and out of one');
        same(r.keys, 'REACH,WIND-UP,LANDS,DAMAGE,IN A CARD BATTLE,EFFECT', 'BOULDER\'s rows (a Mage\'s time is a wind-up)'); same(r.ukeys, 'WHERE,LASTS,HEALTH,EFFECT,ENERGY,CHARGE', 'FORT\'s rows');
        same(r.choices, 'NORMAL ATTACK,BOULDER,BOTH · BOULDER', 'the choice of attack');
        same(JSON.stringify(r.rows), JSON.stringify(['Its brick slides out, a tremor runs along the floor, and gravel bursts up under the nearest enemy: a direct hit. It runs under the room\'s walls and cover (a wall a card raises still stops it)',
            'where the nearest enemy it can see within 7 tiles stands', '60% of its shot to each enemy within 1.2 tiles of it, earthquake', '×0.7 the physical part of the hit, on top of its species\' own resistance', '3 turns (6 s in real time), or until it is knocked down', '12 a hex (a block in real time); an enemy that cannot get round it strikes it', '8 in a card battle']), 'its numbers');
        same(r.locked, 'SECOND ATTACK · BOULDER · LOCKED | ULTIMATE · FORT · LOCKED', 'with no energy card: both locked, as every form\'s'); same(r.icon, true, 'the Ultimate\'s symbol');
    });
    group('DUST FEELER (stage 3c): TUNNEL, BURIED and TUNNEL NETWORK, cards of the card battles');
    check('DUST FEELER\'s cards in a battle: its BASIC ATTACK, TUNNEL (dropped on a hex), TUNNEL NETWORK (its ULTIMATE, dropped anywhere), BLOCK and MOVE; their costs 2 and 8 (the agent\'s, provisional); TUNNEL\'s reach 6 hexes, not a spread attack; the cards\' words', () => {
        const r = J(`(function(){ const A = __gm('dustfeeler', [[0, 3]]); if (!A) return null; const cs = cardBattleCards(A.f), m = cs.find(c => c.kind === 'move'), u = cs.find(c => c.kind === 'ult');
            CARD_BATTLE.energy = true; const F = cardShapeFace(A.f, 'move', 'tunnel'), U = cardShapeFace(A.f, 'ult', null);
            const o = { cards: cs.map(c => c.kind + (c.id ? ':' + c.id : '') + '=' + c.name).join(','), ult: u && [u.tag, u.name], cost: [cardBattleCost(A.f, 'move', 'tunnel'), cardBattleCost(A.f, 'ult', null)],
                reach: _cbReach(A.f, A.foes[0], 'move', 'tunnel'), aim: [cardShapeAim(cardShapeDef(A.f, 'move', 'tunnel')), cardShapeAim(cardShapeDef(A.f, 'ult', null))], spread: cardBattleSpreadOn(A.f, 'tunnel'),
                mface: F && (F.target + ' · ' + cardFacePlain(F.fx)), mshape: F && F.shape, uface: U && (U.target + ' · ' + cardFacePlain(U.fx)), ushape: U && U.shape, says: cardShapeSays(A.f, 'move', 'tunnel'), hand: cardUltSays(A.f) };
            CARD_BATTLE.energy = false; return o; })()`);
        ok(r, 'no room');
        same(r.cards, 'basic=RUBBLE BLAST,move:tunnel=TUNNEL,ult=TUNNEL NETWORK,block=BLOCK,walk=MOVE', 'DUST FEELER\'s cards'); same(JSON.stringify(r.ult), JSON.stringify(['ULTIMATE', 'TUNNEL NETWORK']), 'its Ultimate\'s card');
        same(JSON.stringify(r.cost), '[2,8]', 'the costs'); same(r.reach, 6, 'TUNNEL\'s reach'); same(JSON.stringify(r.aim), '["tile","any"]', 'where each is dropped'); same(r.spread, false, 'TUNNEL a spread attack by the table');
        same(r.mface, 'A hex in 6, walls too · From its hex. ONLY YOURS go through: a trip is a whole MOVE. Open 2 turns.', 'TUNNEL\'s words'); same(r.mshape, 'line', 'its face\'s shape');
        same(r.uface, 'Your whole squad · 3 turns: a follower\'s MOVE can come up on any empty hex, under walls too.', 'TUNNEL NETWORK\'s words'); same(r.ushape, 'all', 'its face\'s shape');
        ok(r.says && r.says.length <= 120, 'the pop-up\'s line: ' + r.says); ok(r.hand && r.hand.length <= 82, 'the Ultimate\'s pop-up line: ' + r.hand);
    });
    check('TUNNEL dug ("DUST FEELER: from itself", "yes, under walls"): dropped on a hex 5 off with the room\'s sight cut, its near end is the hex it stands on and its far end that hex; its own hex and one 7 off are refused; then its MOVE can end on the far end (a trip from where it stands: its whole MOVE), and played it comes up there at once, a puff where it came up', () => {
        const r = J(`(function(){ const A = __gm('dustfeeler', [[0, 3]], [[5, 0], [7, 0], [1, 0]]); if (!A) return null; const f = A.f, o = {}, keep = facilitySeesFrom, b = __hex(A.P, [5, 0]), far = __hex(A.P, [7, 0]);
            o.pace = _cbTiles(f); o.walk0 = cardBattleWalkSquares(f).some(c => c[0] === b[0] && c[1] === b[1]);
            o.own = cardShapeFor(f, 'move', 'tunnel', { x: A.P[0], y: A.P[1], tile: true }).why; o.far = cardShapeFor(f, 'move', 'tunnel', { x: far[0], y: far[1], tile: true }).why;
            facilitySeesFrom = () => false; try { o.hits = _cbCanHit(f, { x: b[0], y: b[1], tile: true }, 'move', 'tunnel'); o.played = cardBattlePlay(f, 'move', 'tunnel', { x: b[0], y: b[1], tile: true }); __until(() => _gm.tunnels.length); } finally { facilitySeesFrom = keep; } const N = _gm.tunnels[0], e = elementEffects.find(x => x.type === 'tunnel');
            o.dug = N && [N.ka === cardHexKey(A.P[0], A.P[1]), N.kb === cardHexKey(b[0], b[1]), N.left, N.by === f, !!e && e.cb === true && e.by === f];
            const p = _cbStepPath(f, b[0], b[1]); o.path = p && [p.length, p[p.length - 1].tunnel === true, p[p.length - 1].by === f];
            o.walk = cardBattleWalkSquares(f).some(c => c[0] === b[0] && c[1] === b[1]);
            o.cube = groundTunnelMine(player); o.foe = (_cbReachable(A.foes[0]) || { ends: [] }).ends.indexOf(cardHexKey(b[0], b[1])) >= 0;
            const g = A.foes[0], q0 = _cb.slots.get(g); _cb.slots.set(g, { x: b[0], y: b[1] }); o.taken = cardBattleWalkSquares(f).some(c => c[0] === b[0] && c[1] === b[1]); _cb.slots.set(g, q0);
            o.go = cardBattlePlay(f, 'walk', null, { x: b[0], y: b[1], tile: true }); let n = 0; for (; n < 200 && _cb.turn && !_cb.turn.arrived; n++) __live(1);
            const s = _cb.slots.get(f); o.there = [Math.hypot(f.x - b[0], f.y - b[1]) < 1e-6, !!s && cardHexKey(s.x, s.y) === cardHexKey(b[0], b[1]), n < 5, !!elementEffects.find(x => x.type === 'tunnelpop' && x.by === f)];
            o.back = cardBattleWalkSquares(f).some(c => c[0] === A.P[0] && c[1] === A.P[1]) || _cbStepPath(f, A.P[0], A.P[1]) !== null;
            return o; })()`);
        ok(r, 'no room'); ok(r.pace >= 1 && r.pace <= 3 && r.walk0 === false, 'its pace does not reach 5 hexes: ' + JSON.stringify([r.pace, r.walk0]));
        same(JSON.stringify([r.own, r.far]), JSON.stringify(['ITS OWN HEX', 'OUT OF ITS REACH']), 'its own hex, one 7 off');
        same(JSON.stringify([r.hits, r.played]), '[true,true]', 'with the room\'s sight cut: in reach and played (under walls)');
        same(JSON.stringify(r.dug), JSON.stringify([true, true, 2, true, true]), 'its ends (where it stood, where it was dropped), open 2 turns, its own, its look');
        same(JSON.stringify(r.path), JSON.stringify([1, true, true]), 'its MOVE to the far end: one square, a trip, its tunnel\'s'); same(r.walk, true, 'the far end among its MOVE\'s hexes');
        same(JSON.stringify([r.cube, r.foe, r.taken]), '[false,false,false]', 'not the cube\'s, not an enemy\'s; not with someone standing on the far end');
        same(r.go, true, 'its MOVE played'); same(JSON.stringify(r.there), '[true,true,true,true]', 'it came up there at once (its hex in the battle too), a puff where it came up');
        same(r.back, true, 'either end goes to the other');
    });
    check('in at an end from a hex touching it (THE AGENT\'S READING: DUST FEELER, standing on its near end, is the doorway): one of yours beside it can go through; the tunnel is open 2 turns ("DUST FEELER: 2 turns"): still open after one of your rounds begins, gone after the second, its look fading; the battle\'s end closes it', () => {
        const r = J(`(function(){ const A = __gm('dustfeeler', [[0, 3]], [[5, 0], [1, 0], [2, 0]]); if (!A) return null; const f = A.f, o = {}, b = __hex(A.P, [5, 0]), nb = __hex(A.P, [1, 0]);
            cardBattlePlay(f, 'move', 'tunnel', { x: b[0], y: b[1], tile: true }); __until(() => _gm.tunnels.length); const N = _gm.tunnels[0], e = elementEffects.find(x => x.type === 'tunnel'); const g = A.foes[0]; /* (one of yours beside the doorway: the test's own follower, moved to a hex touching the near end, the near end taken by an enemy) */
            const q0 = _cb.slots.get(g); _cb.slots.set(g, { x: A.P[0], y: A.P[1] }); _cb.slots.set(f, { x: nb[0], y: nb[1] }); f.x = nb[0]; f.y = nb[1];
            o.side = _cbStepPath(f, b[0], b[1]); o.side = o.side && [o.side.length, o.side[o.side.length - 1].tunnel === true];
            _cb.slots.set(g, q0); _cb.slots.set(f, { x: A.P[0], y: A.P[1] }); f.x = A.P[0]; f.y = A.P[1];
            groundTurn('you'); o.one = [_gm.tunnels.length, N.left, e.life > 24]; groundTurn('you'); o.two = [_gm.tunnels.length, e.life <= 24, _cbStepPath(f, b[0], b[1]) === null];
            const B = __gm('dustfeeler', [[0, 3]], [[5, 0]]); const b2 = __hex(B.P, [5, 0]); cardBattlePlay(B.f, 'move', 'tunnel', { x: b2[0], y: b2[1], tile: true }); __until(() => _gm.tunnels.length); groundTurn('end'); o.end = _gm.tunnels.length;
            return o; })()`);
        ok(r, 'no room');
        same(JSON.stringify(r.side), JSON.stringify([1, true]), 'from a hex touching the near end (someone standing on it): a trip to the far end');
        same(JSON.stringify(r.one), JSON.stringify([1, 1, true]), 'after one of your rounds begins: open, 1 turn left'); same(JSON.stringify(r.two), JSON.stringify([0, true, true]), 'after the second: gone, its look fading, no trip');
        same(r.end, 0, 'the battle\'s end: closed');
    });
    check('TUNNEL NETWORK ("DUST FEELER: any hex, 3 turns"): played with its meter full, for 3 turns a MOVE of yours can end on any empty hex of the battle floor, near or far (a trip, its whole MOVE); not the cube\'s, not an enemy\'s; gone after 3 of your rounds begin', () => {
        const r = J(`(function(){ const A = __gm('dustfeeler', [[0, 3]], [[6, 0]]); if (!A) return null; const f = A.f, o = {}, b = __hex(A.P, [6, 0]);
            o.before = _cbStepPath(f, b[0], b[1]) === null; f.ultimateCharge = 100; o.played = cardBattlePlay(f, 'ult', null, null); __until(() => _gm.net);
            o.net = !!_gm.net && [_gm.net.left, _gm.net.by === f, f.ultimateCharge, !!elementEffects.find(x => x.type === 'tunnelnet')];
            const p = _cbStepPath(f, b[0], b[1]); o.path = p && [p.length, p[0].tunnel === true]; const H = cardHexRoom(), all = cardBattleWalkSquares(f).length;
            o.most = all >= H.cells.length - 3 - 2; o.foe = (_cbReachable(A.foes[0]) || { ends: [] }).ends.indexOf(cardHexKey(b[0], b[1])) >= 0;
            groundTurn('you'); groundTurn('you'); o.two = !!_gm.net; groundTurn('you'); o.three = [!!_gm.net, _cbStepPath(f, b[0], b[1]) === null];
            return o; })()`);
        ok(r, 'no room'); same(r.before, true, 'before it: 6 hexes off is beyond its MOVE');
        same(r.played, true, 'played'); same(JSON.stringify(r.net), JSON.stringify([3, true, 0, true]), '3 turns, its own, its meter spent, its look');
        same(JSON.stringify(r.path), JSON.stringify([1, true]), 'a MOVE 6 hexes off: one trip'); same(r.most, true, 'every free hex of the floor among its MOVE\'s hexes'); same(r.foe, false, 'not an enemy\'s');
        same(r.two, true, 'after two of your rounds begin: still on'); same(JSON.stringify(r.three), '[false,true]', 'after the third: gone');
    });
    check('BURIED ("DUST FEELER: ×0.7, not next"): a hit on it from a striker not on one of the 6 hexes round it ×0.7, the whole hit; from one beside it, the whole; another form takes the whole either way; out of a card battle, beyond 1.6 tiles ×0.7', () => {
        const r = J(`(function(){ const A = __gm('dustfeeler', [[1, 0], [3, 0]]); if (!A) return null; const f = A.f, near = A.foes[0], far = A.foes[1], H = { type: 'piercing' }, o = {};
            const hit = (t, s) => dmgApply(t, 10, s, 'fire', H);
            o.cb = [hit(f, near), hit(f, far)]; f.evolved = 'adobe'; o.other = [hit(f, near), hit(f, far)]; f.evolved = 'dustfeeler';
            cardBattleReset(); CARD_BATTLE.on = false; f.x = 0; f.y = 0; const s = { x: 1.5, y: 0 }, t = { x: 3, y: 0 }; o.rt = [dmgApply(f, 10, s, 'fire', H), dmgApply(f, 10, t, 'fire', H)];
            o.mult = [groundBuriedMult(f, null), groundBuriedMult(f, f), groundBuriedMult({ isFollower: true, evolved: 'dustjaw', x: 0, y: 0 }, t)];
            return o; })()`);
        ok(r, 'no room');
        near(r.cb[1] / r.cb[0], 0.7, 'in a battle: 3 hexes off against beside it'); near(r.other[1] / r.other[0], 1, 'another form (ADOBE): the same either way'); near(r.rt[1] / r.rt[0], 0.7, 'out of a battle: 3 tiles off against 1.5');
        same(JSON.stringify(r.mult), '[1,1,1]', 'no striker, itself, another form');
    });
    check('TUNNEL in real time (a move of js/moves.js): its far end beside the nearest enemy within 6 tiles; one of yours near its near end, whose enemy is nearer the far end, comes up there (not DUST FEELER itself); not again within a turn\'s time; it closes after 2 turns\' time; no enemy within 6 tiles: nothing; none in a card battle', () => {
        const r = J(`(function(){ const T = __rt([[4, 0]]); if (!T.seen) return null; const f = T.f, e = T.foes[0], o = {}; f.evolved = 'dustfeeler'; f.role = 'camper';
            spawnFollowerAtCrystal('ground'); const g = followers[followers.length - 1]; g.update = function () {}; g.x = f.x + (f.x - e.x) * 0.1; g.y = f.y + (f.y - e.y) * 0.1; g.team = 'green';
            const fx0 = [f.x, f.y], dug = tunnelDig(f), t = elementEffects.find(x => x.type === 'tunnel');
            o.dug = [dug, !!t && t.rt === true, !!t && Math.abs(Math.hypot(t.b[0] - e.x, t.b[1] - e.y) - 1) < 0.6, !!t && t.until === frame + 240];
            __fxTicks(1); o.trip = [Math.hypot(g.x - t.b[0], g.y - t.b[1]) < 1e-6, Math.hypot(f.x - fx0[0], f.y - fx0[1]) < 1e-9, !!elementEffects.find(x => x.type === 'tunnelpop' && x.who === g && x.by === f)];
            g.x = t.a[0]; g.y = t.a[1]; __fxTicks(1); o.again = Math.hypot(g.x - t.a[0], g.y - t.a[1]) < 1e-6;
            __fxTicks(240); o.closed = t.goneAt !== undefined; __fxTicks(30); o.gone = elementEffects.indexOf(t) < 0;
            { const T2 = __rt([[7, 0]]); if (!T2.seen) return null; T2.f.evolved = 'dustfeeler'; T2.f.role = 'camper'; o.none = [tunnelDig(T2.f), elementEffects.length]; }
            { const A = __gm('dustfeeler', [[2, 0]]); if (!A) return null; o.cb = [tunnelDig(A.f), elementEffects.filter(x => x.type === 'tunnel').length]; }
            return o; })()`);
        ok(r, 'the enemy is not in sight of it');
        same(JSON.stringify(r.dug), '[true,true,true,true]', 'dug (its far end about a tile from the enemy, open 4 s)'); same(JSON.stringify(r.trip), '[true,true,true]', 'one of yours came up at the far end; DUST FEELER kept its place; a puff, its look');
        same(r.again, true, 'not again within a turn\'s time'); same(JSON.stringify([r.closed, r.gone]), '[true,true]', 'closed after its time, its look gone');
        same(JSON.stringify(r.none), '[false,0]', 'an enemy 7 tiles off'); same(JSON.stringify(r.cb), '[false,0]', 'in a card battle (the card\'s)');
    });
    check('TUNNEL NETWORK in real time (its squad card\'s ULTIMATE): 3 turns\' time in which a Brawler of yours far from its enemy comes up beside it, once a turn\'s time; a Technician 4 tiles off stays (3 tiles off is where it strikes from); no enemy within 12 tiles: nothing, its charge kept', () => {
        const r = J(`(function(){ const T = __rt([[4, 0]]); if (!T.seen) return null; const f = T.f, e = T.foes[0], o = {}; f.evolved = 'dustfeeler'; f.role = 'camper';
            spawnFollowerAtCrystal('ground'); const g = followers[followers.length - 1]; g.update = function () {}; g.team = 'green'; g.role = 'brawler'; g.x = f.x + (f.x - e.x) * 0.25; g.y = f.y + (f.y - e.y) * 0.25;
            const f0 = [f.x, f.y]; f.ultimateCharge = 100; const fired = followerUltFire(f), t = elementEffects.find(x => x.type === 'tunnelnet');
            o.fired = [!!t && t.rt === true, f.ultimateCharge, !!t && t.until === frame + 360];
            __fxTicks(1); o.up = [Math.hypot(g.x - e.x, g.y - e.y) < 1.6, Math.hypot(f.x - f0[0], f.y - f0[1]) < 1e-9];
            __fxTicks(400); o.gone = elementEffects.indexOf(t) < 0;
            { const T2 = __rt([[4, 0]]); if (!T2.seen) return null; T2.f.evolved = 'dustfeeler'; T2.f.role = 'camper'; T2.foes[0].x += 20; T2.f.ultimateCharge = 100; o.none = [networkFire(T2.f), T2.f.ultimateCharge]; }
            return o; })()`);
        ok(r, 'the enemy is not in sight of it');
        same(JSON.stringify(r.fired), '[true,0,true]', 'its look, its meter spent, 6 s'); same(JSON.stringify(r.up), '[true,true]', 'the Brawler came up beside its enemy; DUST FEELER, 4 tiles off, stayed');
        same(r.gone, true, 'its look gone at its end'); same(JSON.stringify(r.none), '[false,100]', 'no enemy within 12 tiles');
    });
    check('DUST FEELER\'s INFO card: ALTERNATE · TUNNEL, ABILITY · BURIED and ULTIMATE · TUNNEL NETWORK with their numbers, the same in a battle and out of one; the Ultimate\'s button has its symbol', () => {
        const r = J(`(function(){ const A = __gm('dustfeeler', [[2, 0]]); if (!A) return null; const f = A.f, o = {}, S = () => unitInfo(f).attacks;
            const heads = () => S().map(s => s.h).filter(h => /ALTERNATE|^ATTACK$|SECOND ATTACK|ABILITY|ULTIMATE|SIGNATURE/.test(h)).join(' | ');
            o.heads = heads(); o.keys = S().find(x => x.h === 'ALTERNATE · TUNNEL').rows.map(x => x[0]).join(); o.ukeys = S().find(x => x.h === 'ULTIMATE · TUNNEL NETWORK').rows.map(x => x[0]).join();
            o.ab = S().find(x => x.h === 'ABILITY · BURIED').rows[0][1];
            cardBattleReset(); CARD_BATTLE.on = false; o.out = heads(); o.icon = !!ULT_ICONS.dustfeeler && ultIconSvg('dustfeeler').indexOf(ULT_ICONS.dustfeeler) > 0; return o; })()`);
        ok(r, 'no room');
        same(r.heads, 'ALTERNATE · TUNNEL | ATTACK | ABILITY · BURIED | ULTIMATE · TUNNEL NETWORK', 'its sections in a battle'); same(r.out, r.heads, 'and out of one');
        same(r.keys, 'REACH,WIND-UP,OPEN,IN A CARD BATTLE,EFFECT', 'TUNNEL\'s rows'); same(r.ukeys, 'LASTS,IN A CARD BATTLE,IN REAL TIME,ENERGY,CHARGE', 'TUNNEL NETWORK\'s rows');
        ok(/×0\.7/.test(r.ab) && /6 hexes/.test(r.ab) && /1\.6 tiles/.test(r.ab), 'BURIED\'s row: ' + r.ab); same(r.icon, true, 'the Ultimate\'s symbol');
    });
    check('the 2D frame draws DUST FEELER\'s looks without an error, through their whole lives (js/elements.js): TUNNEL, a trip\'s puff and TUNNEL NETWORK, in a card battle and in a fight in real time', () => {
        const r = J(`(function(){ let err = null, ph = 'cb'; const seen = new Set();
            const B = () => { try { drawElementEffects(); } catch (e) { err = String(e && e.message); } for (const e of elementEffects) if (/^tunnel/.test(e.type)) seen.add(e.type + ':' + ph); };
            const A = __gm('dustfeeler', [[0, 3]], [[4, 0]]); if (!A) return null; const b = __hex(A.P, [4, 0]); cardBattlePlay(A.f, 'move', 'tunnel', { x: b[0], y: b[1], tile: true }); __until(() => _gm.tunnels.length);
            for (let i = 0; i < 20 && !err; i++) { B(); __fxTicks(1); }
            cardBattlePlay(A.f, 'walk', null, { x: b[0], y: b[1], tile: true }); for (let i = 0; i < 6 && !err; i++) { __live(1); B(); } _cb.turn = { who: 'you', t0: frame }; _cb.acted.clear();
            A.f.ultimateCharge = 100; cardBattlePlay(A.f, 'ult', null, null); __until(() => _gm.net); for (let i = 0; i < 20 && !err; i++) { B(); __fxTicks(1); }
            groundTurn('end'); for (let i = 0; i < 40 && !err; i++) { B(); __fxTicks(1); } const o = { left: elementEffects.filter(x => /^tunnel/.test(x.type)).length };
            ph = 'rt'; const T = __rt([[4, 0]]); if (!T.seen) return null; const f = T.f; f.evolved = 'dustfeeler'; f.role = 'camper';
            spawnFollowerAtCrystal('ground'); const g = followers[followers.length - 1]; g.update = function () {}; g.team = 'green'; g.role = 'brawler'; g.x = f.x; g.y = f.y;
            tunnelDig(f); for (let i = 0; i < 300 && !err; i++) { B(); __fxTicks(1); } f.ultimateCharge = 100; followerUltFire(f); for (let i = 0; i < 420 && !err; i++) { B(); __fxTicks(1); }
            o.err = err; o.seen = [...seen].sort().join(); return o; })()`);
        ok(r, 'no room'); same(r.err, null, 'an error drawing');
        same(r.seen, 'tunnel:cb,tunnel:rt,tunnelnet:cb,tunnelnet:rt,tunnelpop:cb,tunnelpop:rt', 'each look was there to draw, in both kinds of fight'); same(r.left, 0, 'the card battle\'s gone after its end');
    });

    group('ITS INFO and THE LOOKS');
    check('DUSTJAW\'s INFO card: ALTERNATE · FROM UNDER (a move, as every form\'s: its rows, a COOLDOWN, and the choice of attack), ABILITY · ANCHORED and ULTIMATE · SINKHOLE with their numbers, the same in a battle and out of one; ADOBE\'s and DUST FEELER\'s their own (their rows: above); the Ultimate\'s button has its symbol', () => {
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
        same(r.adobe, 'ALTERNATE · BOULDER | ATTACK | ABILITY · BRICK ARMOUR | ULTIMATE · FORT', 'ADOBE\'s'); same(r.dustfeeler, 'ALTERNATE · TUNNEL | ATTACK | ABILITY · BURIED | ULTIMATE · TUNNEL NETWORK', 'DUST FEELER\'s (its own: above)');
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
    check('the 2D frame draws ADOBE\'s looks without an error, through their whole lives (js/elements.js): BOULDER\'s shadow, its landing and its end, and FORT\'s wall rising, bitten, losing a hex and sinking, in a card battle and in a fight in real time', () => {
        const r = J(`(function(){ let err = null, ph = 'cb'; const seen = new Set();
            const B = () => { try { drawElementEffects(); } catch (e) { err = String(e && e.message); } for (const e of elementEffects) if (e.type === 'boulder' || e.type === 'fortwall') seen.add(e.type + ':' + ph); };
            const A = __gm('adobe', [[3, 0], [3, 1], [5, 0]]); if (!A) return null; const q = _cb.slots.get(A.foes[0]), r0 = _cb.round;
            cardBattlePlay(A.f, 'move', 'boulder', { x: q.x, y: q.y, tile: true }); const b = elementEffects.find(x => x.type === 'boulder');
            for (let i = 0; i < 30 && !err; i++) { B(); __fxTicks(1); }
            _cb.round = r0 + 2; groundTurn('you'); for (let i = 0; i < 150 && !err; i++) { B(); __fxTicks(1); }
            const o = { b: !!b && elementEffects.indexOf(b) < 0 };
            const A2 = __gm('adobe', [[3, 0], [3, 1], [4, 0]]); A2.f.ultimateCharge = 100; cardBattlePlay(A2.f, 'ult', null, null); const Z = _ts.zones[_ts.zones.length - 1], w = elementEffects.find(x => x.type === 'fortwall');
            for (let i = 0; i < 40 && !err; i++) { B(); __fxTicks(1); }
            const h = Z.hexes[0], g = A2.foes[1]; _cb.slots.set(g, { x: h[0] + 1, y: h[1] }); g.x = h[0] + 1; g.y = h[1]; g.power = 5; techSecondWallBite(g); for (let i = 0; i < 20 && !err; i++) { B(); __fxTicks(1); }
            g.power = 99; techSecondWallBite(g); for (let i = 0; i < 40 && !err; i++) { B(); __fxTicks(1); }
            for (let i = 0; i < 3; i++) techSecondTurn('you'); for (let i = 0; i < 60 && !err; i++) { B(); __fxTicks(1); }
            o.w = !!w && elementEffects.indexOf(w) < 0;
            ph = 'rt'; const T = __rt([[4, 0], [4, 0.6]]); if (!T.seen) return null; const f = T.f; f.evolved = 'adobe'; f.role = 'mage'; f.stats.specialAttack = 40; T.foes[0].stunned = 9999;
            boulderDrop(f); for (let i = 0; i < 330 && !err; i++) { B(); __fxTicks(1); }
            f.ultimateCharge = 100; followerUltFire(f); const O = _gm.forts[_gm.forts.length - 1]; for (let i = 0; i < 60 && !err; i++) { B(); __fxTicks(1); }
            if (O && O.parts && O.parts[0]) { O.parts[0].hp = 0; O.parts[0].downAt = frame; } for (let i = 0; i < 420 && !err; i++) { B(); __fxTicks(1); }
            o.err = err; o.seen = [...seen].sort().join(); return o; })()`);
        ok(r, 'no room'); same(r.err, null, 'an error drawing');
        same(r.seen, 'boulder:cb,boulder:rt,fortwall:cb,fortwall:rt', 'each look was there to draw, in both kinds of fight');
        same(JSON.stringify([r.b, r.w]), '[true,true]', 'the card battle\'s boulder and wall gone at the end of their lives');
    });

    group('DUST FEELER\'S MAP ABILITY (the owner, 2026-12-12: "DUST FEELER: buried things", "6 hexes", "feelers point", "always on, free", "energy cards", "DUST FEELER digs it", "a few, placed", "once only", "random element")');
    // a DUST FEELER of your squad out of a battle, put `d` tiles from the Server Room's spot (on open floor), the spots all full
    run(`globalThis.__feel = (d) => { __fresh(1); cardBattleReset(); CARD_BATTLE.on = false; elementEffects.length = 0; floatingTexts.length = 0; groundCachesReset(); GROUND_CACHES.rnd = null; const f = followers[0];
            f.evolved = 'dustfeeler'; f.element = 'ground'; f.role = 'camper'; f.testChamber = true; f.dead = false; f.health = f.maxHealth = 1e6; const S = GROUND_CACHES.spots.find(s => s.id === 'bur_server');
            let at = null; for (let k = 0; k < 16 && !at; k++) { const an = k * Math.PI / 8, q = [S.at[0] + Math.cos(an) * d, S.at[1] + Math.sin(an) * d]; if (facilityStandOk(q[0], q[1])) at = q; }
            if (at) { f.x = f.visualX = at[0]; f.y = f.visualY = at[1]; } frame = 10 * Math.ceil(frame / 10) + 10; return { f, S, at }; };`);
    check('THE SPOTS: one in each area the owner picked (the Crystal Chamber, the Server Room, the Lounge along the Main Hallway, the Underground), each on open floor in its own area', () => {
        const r = J(`GROUND_CACHES.spots.map(s => [s.id, facilityStandOk(s.at[0], s.at[1]), facilityRoomIdAt(s.at[0], s.at[1]) === s.room, s.room === 'lab_hallway' ? facilityHexAreaAt(s.at[0], s.at[1], s.room) : 'sd'])`);
        same(r.length, 4, 'four spots'); for (const q of r) ok(q[1] && q[2], q[0] + ': not on open floor in its room: ' + JSON.stringify(q));
        same(r.map(q => q[3]).join(), 'Crystal Chamber,Server Room,Main Hallway,sd', 'their areas');
    });
    check('it FEELS a spot within 6 tiles, always and free (no tap, nothing spent): the hex glows (an effect of its own, its maker DUST FEELER) and DUST FEELER turns to face it; further off, or in a card battle, it feels nothing', () => {
        const r = J(`(function(){ const o = {}; let T = __feel(4); if (!T.at) return null; const e0 = energyCount('fire'); groundFeelTick(); const g = elementEffects.find(e => e.type === 'feelglow');
            o.near = [!!_gmCaches.felt && _gmCaches.felt.spot.id, !!g && g.by === T.f && g.x === T.S.at[0], Math.round((T.f.dirX * (T.S.at[0] - T.f.x) + T.f.dirY * (T.S.at[1] - T.f.y)) / Math.hypot(T.S.at[0] - T.f.x, T.S.at[1] - T.f.y) * 100) / 100, energyCount('fire') === e0];
            T = __feel(8); if (!T.at) return null; groundFeelTick(); o.far = !!_gmCaches.felt;
            T = __feel(4); T.f.evolved = 'dustjaw'; groundFeelTick(); o.other = !!_gmCaches.felt; return o; })()`);
        ok(r, 'no room'); same(JSON.stringify(r.near), '["bur_server",true,1,true]', 'felt, glowing, faced, nothing spent'); same(r.far, false, 'not from 8 tiles'); same(r.other, false, 'not by another form');
    });
    check('A TAP on the glowing spot: DUST FEELER burrows over (a puff where it went down and at the spot), comes up beside it, and digs up 1 or 2 energy cards of a random found element; a tap elsewhere is not its; once only', () => {
        const r = J(`(function(){ const T = __feel(4); if (!T.at) return null; groundFeelTick(); const o = {}; o.miss = groundCacheTap(T.S.at[0] + 3, T.S.at[1]);
            const before = {}; for (const el of elementsFound()) before[el] = energyCount(el); GROUND_CACHES.rnd = () => 0.99;
            o.hit = groundCacheTap(T.S.at[0] + 0.3, T.S.at[1]); let got = []; for (const el of elementsFound()) if (energyCount(el) !== before[el]) got.push(el + ':' + (energyCount(el) - before[el]));
            o.got = got; o.near = Math.round(Math.hypot(T.f.x - T.S.at[0], T.f.y - T.S.at[1]) * 10) / 10; o.pops = elementEffects.filter(e => e.type === 'tunnelpop').length; o.glow = elementEffects.filter(e => e.type === 'feelglow' && e.life > 0).length;
            o.dug = groundCacheDug('bur_server'); o.word = floatingTexts.some(t => /DUG UP: \\+2 /.test(t.text));
            groundFeelTick(); frame += 10; groundFeelTick(); o.again = [!!_gmCaches.felt, groundCacheTap(T.S.at[0], T.S.at[1])]; return o; })()`);
        ok(r, 'no room'); same(r.miss, false, 'a tap 3 tiles off'); same(r.hit, true, 'the tap on it');
        same(r.got.length, 1, 'one element\'s cards: ' + r.got.join()); ok(/:2$/.test(r.got[0]), 'two cards with the dice high: ' + r.got[0]);
        same(r.near, 0.8, 'DUST FEELER up beside the spot'); same(r.pops, 2, 'a puff where it went down and where it came up'); same(r.glow, 0, 'the glow out');
        same(r.dug, true, 'dug'); same(r.word, true, 'the words over it'); same(JSON.stringify(r.again), '[false,false]', 'once only: not felt again, not dug again');
    });
    check('THE LOOK in the 2D frame: the glow drawn without an error', () => {
        const r = J(`(function(){ const T = __feel(4); if (!T.at) return null; groundFeelTick(); let err = null; try { drawElementEffects(); } catch (e) { err = String(e); } return { err, n: elementEffects.filter(e => e.type === 'feelglow').length }; })()`);
        ok(r, 'no room'); same(r.err, null, 'an error'); same(r.n, 1, 'the glow');
    });
    check('ONCE ONLY IN A SAVE: the save keeps the spots dug (\'caches\'), a loaded game has them dug, an unknown id is dropped, a game saved before has none dug, a new game has them all full (js/facilityplay.js facilityResetState, as the chests)', () => {
        const r = J(`(function(){ groundCachesReset(); _gmCaches.dug.add('bur_crystal'); const d = facilitySaveCollect(); const o = { saved: d.caches };
            groundCachesReset(); groundCachesApply(['bur_crystal', 'nonsense']); o.loaded = groundCachesSnapshot(); groundCachesApply(undefined); o.old = groundCachesSnapshot();
            _gmCaches.dug.add('bur_lounge'); facilityResetState(); o.fresh = groundCachesSnapshot(); return o; })()`);
        same(JSON.stringify(r.saved), '["bur_crystal"]', 'saved'); same(JSON.stringify(r.loaded), '["bur_crystal"]', 'loaded, the unknown dropped');
        same(JSON.stringify(r.old), '[]', 'a game saved before'); same(JSON.stringify(r.fresh), '[]', 'a new start');
    });

    console.log(failures ? `\n${failures} failed` : '\nall passed');
    process.exit(failures ? 1 : 0);
})();
