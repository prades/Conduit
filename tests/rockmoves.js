// THE ROCK LINE'S SECOND ATTACKS, ABILITIES AND ULTIMATES (js/rockmoves.js; docs/ROCK-LINE.md §2 to §4 the owner's answers, §8 as built). In the card battles, both sides; the numbers read from
// ROCK_MOVES are the agent's, provisional, but for the owner's own: two charges of 50%, a half circle 4 deep that pushes 2, a straight line across the field.
// The game logic in the sandbox, on the battle tests' own set-up (tests/cardbattle.js: its helpers are read from it). The looks: view3d/attacks_rock.js (tests/view3d.js draws each).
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
    run(helper('globalThis.__sp = (n) => { const r = __p')); run(helper('globalThis.__deck = ')); run(helper('globalThis.__rob = ')); 
    // a fight of `form` with enemies at `offs`; its basic hit noted as 10 (a second attack's 60% is 6 before the enemy's own row, read back as __u: what 1 of raw damage does to it)
    run(`globalThis.__rk = (form, offs, free) => { CARD_BATTLE.leave = 1e6; const A = __shaped(form, offs, free); if (!A) return null; for (const a of [A.f].concat(A.foes)) _rkForget(a); _rk.rings = []; passivesClear(); _cb.round = 2; A.f._cbBasicRaw = 10; A.f._cbBasicHit = DMG_HIT_MAIN;
            for (const a of A.foes) { a.moveSpeed = a.baseMoveSpeed = 0; a.health = a.maxHealth = 9999; a.untargetable = false; } return A; };
        globalThis.__rk2 = (...a) => { const o = __fresh; __fresh = () => o(2); try { return __rk(...a); } finally { __fresh = o; } };   /* (with a second follower of yours in the fight) */
        globalThis.__tile = (P, o) => { const h = cardHex(...__off(P, o)); return { x: h[0], y: h[1], tile: true }; };
        globalThis.__lost = (foes) => foes.map(a => +(9999 - a.health).toFixed(2));
        globalThis.__hits = (fn) => { const rec = [], o = applyDamage; applyDamage = function (t, amt, src, el, a, b, hit) { rec.push({ t, amt: +(+amt).toFixed(2), src, which: hit && hit.which, type: hit ? (hit.type || dmgFormType(src, hit.which)) : null, chew: !!(hit && hit.chew) }); return o.apply(this, arguments); }; try { fn(); } finally { applyDamage = o; } return rec; };
        globalThis.__turnTo = (f) => { _cb.turn = { who: 'you', t0: _cbF() }; _cb.acted.clear(); _cb.recharge = new Map(); };`);

    group('THEIR CARDS');
    check('each has its Basic, its second attack, its Ultimate, BLOCK and MOVE; costs 2 and 5; both words fit their pop-up line', () => {
        const r = J(`['grindstone', 'capstone', 'amberlash'].map(id => { const A = __rk(id, [[2, 0]]); return [cardBattleCards(A.f).map(c => c.kind + (c.id ? ':' + c.id : '') + '=' + c.name).join(), ENERGY_COSTS[id][0], ENERGY_COSTS[id][1], cardUltSays(A.f).length <= 82]; })`);
        same(JSON.stringify(r), JSON.stringify([['basic=GRINDING CHEW,move:breathe_in=BREATHE IN,ult=FEEDING FRENZY,block=BLOCK,walk=MOVE', 2, 5, true], ['basic=CRYSTAL BEAM,move:stone_ring=RING OF STONES,ult=GREAT BEAM,block=BLOCK,walk=MOVE', 2, 5, true], ['basic=TONGUE WHIP,move:tongue_grab=TONGUE GRAB,ult=GIANT SWEEP,block=BLOCK,walk=MOVE', 2, 5, true]]), 'cards');
    });

    group('GRINDSTONE');
    check('BREATHE IN: everyone in front dragged closer and hurt, one behind it untouched; those at its teeth hurt more as its turn ends (the owner: "pulled and hurt")', () => {
        const r = J(`(function(){ const A = __rk('grindstone', [[2, 0], [3, 0], [-2, 0]], [[1, 0]]); if (!A) return null; let C; const H = __hits(() => { C = __card(A.f, 'move', 'breathe_in', A.foes[0], A.foes); passivesSlotEnd(A.f); });
            return { C, d: A.foes.map(a => _cbHexDist(A.f, a)), h: A.foes.map(a => H.filter(x => x.t === a).map(x => x.amt + (x.chew ? 'c' : '')).join('+')) }; })()`);
        ok(r, 'no room'); same(r.C.hurt, '110', 'who is hurt'); same(r.d[0], 1, 'the first dragged to its teeth'); ok(r.d[1] <= 2, 'the second dragged closer: ' + r.d[1]); same(r.d[2], 2, 'the one behind it not moved');
        same(r.h[0], '6+4c', 'the one at its teeth: 60% then 40% more'); ok(r.h[1] === '6' || r.h[1] === '6+4c', 'the second: ' + r.h[1]);
    });
    check('CHEWS ITS ARMOR BACK: its everyday chew and its teeth heal it 6%, the breath does not, a hit that does nothing does not', () => {
        const r = J(`(function(){ const A = __rk('grindstone', [[1, 0]]), f = A.f; f.maxHealth = 1000; const t = h => { f.health = 500; applyDamage(A.foes[0], 10, f, 'rock', false, false, h); return f.health - 500; }; return [t(DMG_HIT_MAIN), t(_RK_TEETH), t(DMG_HIT_ALT), t(DMG_HIT_FRENZY)]; })()`);
        same(r.join(), '60,60,0,60', 'healed');
    });
    check('FEEDING FRENZY: a straight line; every enemy in it ground, one beside it not; it ends on the far side on a free hex, healed for each', () => {
        const r = J(`(function(){ const A = __rk('grindstone', [[2, 0], [4, 0], [2, 2]], [[1, 0], [3, 0], [5, 0]]); if (!A) return null; const f = A.f; f.maxHealth = 1000; f.health = 500; f.ultimateCharge = 100; let C; const H = __hits(() => { C = __card(f, 'ult', null, A.foes[0], A.foes); }), s = _cb.slots.get(f);
            return { C, x: +(s.x - A.P[0]).toFixed(2), y: +(s.y - A.P[1]).toFixed(2), alone: [..._cb.slots].filter(([a, q]) => a !== f && !a.dead && cardHexKey(q.x, q.y) === cardHexKey(s.x, s.y)).length, types: H.filter(x => x.src === f).map(x => x.type).join(), heal: f.health - 500, charge: f.ultimateCharge }; })()`);
        ok(r, 'no room'); same(r.C.hurt, '110', 'who is hurt'); ok(r.x >= 5 && Math.abs(r.y) < 0.01, 'it went past them along the line: ' + r.x + ', ' + r.y); same(r.alone, 0, 'nobody else on its hex'); same(r.types, 'crushing,crushing', 'its kind'); ok(r.heal > 110 && r.heal <= 120, 'healed for each (less what an enemy hit back): ' + r.heal); ok(r.charge < 100, 'its meter spent');
    });

    group('CAPSTONE');
    check('RING OF STONES: hits who is next to it as cast; then one that steps next to it; each once a round; over after 3 rounds', () => {
        const r = J(`(function(){ const A = __rk('capstone', [[1, 0], [3, 0]], [[-1, 0], [0, 1]]); if (!A) return null; const [a, b] = A.foes, o = []; __card(A.f, 'move', 'stone_ring', null, A.foes); o.push(__lost(A.foes).map(x => x > 0 ? 1 : 0).join('')); const one = 9999 - a.health;
            const go = (u, off) => { const h = __tile(A.P, off); _cb.slots.set(u, { x: h.x, y: h.y }); u.x = h.x; u.y = h.y; passivesStep(u, [h.x, h.y]); };
            go(b, [-1, 0]); o.push(Math.round((9999 - b.health) / one)); go(b, [0, 1]); o.push(Math.round((9999 - b.health) / one)); go(b, [3, 0]);
            const rounds = []; for (let i = 0; i < 4; i++) { const h = a.health, k = b.health; _cb.round++; cardShapeStays('you'); rounds.push((h > a.health ? 1 : 0) + '' + (k > b.health ? 1 : 0)); } return { o, rounds, left: _rk.rings.length, fx: elementEffects.filter(e => e.type === 'stonering' && e.life > 100).length }; })()`);
        ok(r, 'no room'); same(r.o.join(), '10,1,1', 'as cast; stepped in; again the same round'); same(r.rounds.join(), '10,10,00,00', 'the next rounds'); same(r.left, 0, 'rings left'); same(r.fx, 0, 'its look over');
    });
    check('CRYSTAL CHARGES: a round without attacking stores one, 2 at most; +50% each on its beam, not on its stones; the beam uses all (the owner: "CAPSTONE: up to 2 charges")', () => {
        const r = J(`(function(){ const A = __rk('capstone', [[2, 0]]), f = A.f, a = A.foes[0], o = {}, d = h => { a.health = 9999; applyDamage(a, 10, f, 'rock', false, false, h); return 9999 - a.health; };
            const m0 = d(DMG_HIT_SHOT), s0 = d(DMG_HIT_ALT), u0 = d(DMG_HIT_GREATBEAM); rockActed(f, 'move', 'stone_ring'); passivesRoundEnd(); o.stones = f._rkCharge; o.x = []; for (let i = 0; i < 3; i++) { _cb.round++; passivesRoundEnd(); o.x.push([f._rkCharge, +(d(DMG_HIT_SHOT) / m0).toFixed(2)]); }
            o.alt = +(d(DMG_HIT_ALT) / s0).toFixed(2); o.ult = +(d(DMG_HIT_GREATBEAM) / u0).toFixed(2); rockActed(f, 'move', 'stone_ring'); passivesSlotEnd(f); o.kept = f._rkCharge; _cb.round++; rockActed(f, 'basic', null); passivesSlotEnd(f); o.after = f._rkCharge; return o; })()`);
        same(r.stones, 0, 'its stones count as attacking'); same(JSON.stringify(r.x), '[[1,1.5],[2,2],[2,2]]', 'charges and the beam'); same(r.alt, 1, 'the stones'); same(r.ult, 2, 'GREAT BEAM'); same(r.kept, 2, 'stones spend none'); same(r.after, 0, 'a beam spends all');
    });
    check('CRYSTAL CHARGES by an order whose energy came back: it did not attack, so nothing is spent', () => { same(J(`(function(){ const A = __rk('capstone', [[2, 0]]), f = A.f; f._rkCharge = 1; rockActed(f, 'basic', null); rockActed(f, 'basic', null, true); passivesSlotEnd(f); passivesRoundEnd(); return f._rkCharge; })()`), 2, 'charges'); });
    check('GREAT BEAM: a straight line across the field, every enemy in it, Elemental; CAPSTONE stays where it is', () => {
        const r = J(`(function(){ const A = __rk('capstone', [[2, 0], [4, 0], [2, 2]], [[1, 0], [3, 0]]); if (!A) return null; A.f.ultimateCharge = 100; let C; const H = __hits(() => { C = __card(A.f, 'ult', null, A.foes[0], A.foes); }), s = _cb.slots.get(A.f); return { C, still: cardHexKey(s.x, s.y) === cardHexKey(A.P[0], A.P[1]), types: H.map(x => x.type).join() }; })()`);
        ok(r, 'no room'); same(r.C.hurt, '110', 'who is hurt'); ok(r.still, 'it moved'); same(r.types, 'elemental,elemental', 'its kind');
    });

    group('AMBERLASH');
    check('TONGUE GRAB on an enemy: 60% and pulled to its side; on a friend: pulled, not hurt; on nobody: refused', () => {
        const r = J(`(function(){ const A = __rk2('amberlash', [[3, 0]], [[1, 0], [2, 0], [0, 2], [0, 1]]); if (!A) return null; const o = {}, [a] = A.foes; o.none = cardBattlePlay(A.f, 'move', 'tongue_grab', __tile(A.P, [0, 2]));
            const H = __hits(() => { __card(A.f, 'move', 'tongue_grab', a, A.foes); }); o.foe = [_cbHexDist(A.f, a), H.map(x => x.amt).join()]; __turnTo(A.f);
            const g = cardBattleAllies().find(u => u !== A.f && u !== player) || cardBattleAllies().find(u => u !== A.f); if (g) { const t = __tile(A.P, [0, 2]); _cb.slots.set(g, { x: t.x, y: t.y }); g.x = t.x; g.y = t.y; const h = g.health, S = cardShapeFor(A.f, 'move', 'tongue_grab', t); o.friend = [S.ok, S.friend === g]; rockMoveFire(A.f, 'tongue_grab', S); for (let i = 0; i < 200 && _cb.pushQ && _cb.pushQ.length; i++) _cbPushes(); o.f2 = [_cbHexDist(A.f, g), g.health === h]; } return o; })()`);
        ok(r, 'no room'); same(r.none, false, 'an empty hex'); same(r.foe.join(), '1,6', 'the enemy'); if (r.friend) { same(r.friend.join(), 'true,true', 'a friend may be aimed at'); same(r.f2.join(), '1,true', 'the friend'); } else throw new Error('no friend in the fight to try');
    });
    check('TONGUE GRAB keeps to the one it was aimed at when it has moved; gone: nothing to grab', () => {
        const r = J(`(function(){ const A = __rk('amberlash', [[3, 0]], [[0, 2]]), a = A.foes[0], who = rockGrabWho('tongue_grab', __tile(A.P, [3, 0])), t = __tile(A.P, [0, 2]); _cb.slots.set(a, { x: t.x, y: t.y }); a.x = t.x; a.y = t.y; const G = rockGrabNow(A.f, who); const at = cardHexKey(G.target.x, G.target.y) === cardHexKey(t.x, t.y); a.dead = true; return [who === a, at, rockGrabNow(A.f, who)]; })()`);
        same(JSON.stringify(r), '[true,true,null]', 'followed');
    });
    check('JUST A ROCK: hides after a round without moving or attacking, not after one with; no enemy picks it, but an area hurts it and brings it out (the owner: "AMBERLASH: yes, still hurt")', () => {
        const r = J(`(function(){ const A = __rk2('amberlash', [[2, 0]]), f = A.f, a = A.foes[0], o = {}; const g = cardBattleAllies().find(u => u !== f && u !== player && !u.dead); o.friend = !!g; rockActed(f, 'basic', null); passivesRoundEnd(); o.acted = !!f._rkHid; _cb.round++; passivesRoundEnd(); o.hid = rockHid(f);
            o.prey = _cbFoePreyOk(f); o.near = _cbNearest(a, [f, g].filter(Boolean)) === g; applyDamage(f, 5, a, null, false, false, DMG_HIT_ALT); o.hurt = !!f._rkHid; _cb.round++; passivesRoundEnd(); o.again = rockHid(f); rockActed(f, 'move', 'tongue_grab'); o.out = !!f._rkHid; return o; })()`);
        ok(r.friend, 'no friend in the fight to try'); same([r.acted, r.hid, r.prey, r.near, r.hurt, r.again, r.out].join(), 'false,true,false,true,false,true,false', 'attacked; hidden; picked; the nearest; hurt; hidden again; attacks');
    });
    check('JUST A ROCK, a robot\'s: you cannot pick it, an area still hits it; the last of its side cannot hide', () => {
        const r = J(`(function(){ const A = __rk('grindstone', [[2, 0], [2, 1]]), [a, b] = A.foes, o = {}; a.evolved = 'amberlash'; a._rkHid = true; const S = cardShapeFor(A.f, 'move', 'breathe_in', a), S2 = cardShapeFor(A.f, 'move', 'breathe_in', b); o.pick = [S.ok, S.why || '']; o.area = [S2.ok, S2.mask.indexOf(a) >= 0]; b.dead = true; b.health = 0; o.last = rockHid(a); return o; })()`);
        same(r.pick[0], false, 'picked'); same(r.area.join(), 'true,true', 'the area on it'); same(r.last, false, 'the last one hidden');
    });
    check('GIANT SWEEP: a half circle in front, 4 deep; every enemy in it hit and pushed 2 back, Slashing; one behind untouched (the owner: "AMBERLASH: half circle")', () => {
        const r = J(`(function(){ const A = __rk('amberlash', [[1, 0], [0, 2], [-2, 0]], [[2, 0], [3, 0], [0, 3], [0, 4]]); if (!A) return null; A.f.ultimateCharge = 100; let C; const H = __hits(() => { C = __card(A.f, 'ult', null, A.foes[0], A.foes); }); return { C, d: A.foes.map(a => _cbHexDist(A.f, a)), types: H.map(x => x.type).join() }; })()`);
        ok(r, 'no room'); same(r.C.hurt, '110', 'who is hurt'); same(r.d.join(), '3,4,2', 'how far each stands after'); same(r.types, 'slashing,slashing', 'its kind');
    });

    group('THE ROBOTS\' SIDE');
    check('a robot\'s three cast their second attacks on yours, by the same rules', () => {
        const r = J(`['grindstone', 'capstone', 'amberlash'].map(id => { const { f, R } = __rob('carrier_fire', [id]); R.element = 'rock'; f.health = f.maxHealth = 1e6; for (const u of [f, R]) _rkForget(u); _rk.rings = []; const mid = evoMoveIds(EVOLUTIONS[id])[0], h = f.health; R._cbBasicRaw = 10; R._cbBasicHit = DMG_HIT_MAIN;
            sideAct('red', () => { const t = id === 'amberlash' ? { x: _cbSq(f)[0], y: _cbSq(f)[1], tile: true } : id === 'capstone' ? null : f, S = cardShapeFor(R, 'move', mid, t); rockMoveFire(R, mid, S); }); return [id, f.health < h, _cbHexDist(R, f)].join(); })`);
        same(r.join(' '), 'grindstone,true,1 capstone,true,1 amberlash,true,1', 'cast');
    });

    check('a robot plans them by its cards and energy, and they play in a whole round: each second attack, then each Ultimate, goes off on yours', () => {
        const r = J(`(function(){ const o = [], mf = rockMoveFire, uf = rockUltFire; let log = null; const cr = _cbRolls; _cbRolls = () => null; /* (ACCURACY's few misses in a hundred held off) */ CIRCUIT_CAST.ultMin = 1; rockMoveFire = (f, id, S) => { const r = mf(f, id, S); if (f.isRival && r) log.push(id); return r; }; rockUltFire = (f, S) => { const r = uf(f, S); if (f.isRival && r) log.push('ult'); return r; };
            try { for (const ult of [0, 1]) for (const id of ['grindstone', 'capstone', 'amberlash']) { const { f, R } = __rob('carrier_fire', [id]); log = []; R.element = 'rock'; _rkForget(R); _rk.rings = []; R.canAct = true; R.ultimateCharge = ult ? 100 : 0; if (id === 'amberlash') __put(R, __hexWhere(c => _cbHexDist(f, __at(c)) === 2 && facilitySeesFrom(c[0], c[1], _cbSq(f)[0], _cbSq(f)[1])));
                __robPlan([], [], [[R, ult ? ['rock', 'rock', 'rock', 'rock', 'rock'] : ['rock', 'rock']]]); const P = _cb.rob.plays.get(R), cast = P && P.cast ? P.cast.kind + ':' + (P.cast.id || '') : 'none', rd = _cb.round; cardBattlePlay(followers[1], 'block', null, null, true); cardBattleEndTurn(); for (let i = 0; i < 3000 && _cb.round === rd && _cb.phase === 'on'; i++) __live(1); o.push([id, cast, log.join('+')].join(' ')); } } finally { rockMoveFire = mf; rockUltFire = uf; _cbRolls = cr; CIRCUIT_CAST.ultMin = 2; } return o; })()`);
        same(r.join(' | '), 'grindstone move:breathe_in breathe_in | capstone move:stone_ring stone_ring | amberlash move:tongue_grab tongue_grab | grindstone ult: ult | capstone ult: ult | amberlash ult: ult', 'planned and played');
    });

    console.log(failures ? `\n${failures} failed` : '\nall passed');
    process.exit(failures ? 1 : 0);
})();
