// THE METAL LINE (js/metalmoves.js, js/combat.js applyBleed; docs/METAL-LINE.md §1 to §4 the owner's answers, §6 as built): BLEEDING, the three's everyday attacks, their second attacks, abilities and
// Ultimates, in the card battles, both sides. The numbers read from METAL_MOVES are the agent's, provisional, but for the owner's own: the lane 2 wide, 3 long, 2 turns.
// The game logic in the sandbox, on the battle tests' own set-up (tests/cardbattle.js: its helpers are read from it). The looks: view3d/attacks_metal.js (tests/view3d.js draws each).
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
    run(`globalThis.__rk = (form, offs, free) => { CARD_BATTLE.leave = 1e6; const A = __shaped(form, offs, free); if (!A) return null; for (const a of [A.f].concat(A.foes)) _mlForget(a); passivesClear(); _cb.round = 2; A.f._cbBasicRaw = 10; A.f._cbBasicHit = DMG_HIT_MAIN;
            for (const a of A.foes) { a.moveSpeed = a.baseMoveSpeed = 0; a.health = a.maxHealth = 9999; a.untargetable = false; } return A; };
        globalThis.__rk2 = (...a) => { const o = __fresh; __fresh = () => o(2); try { return __rk(...a); } finally { __fresh = o; } };   /* (with a second follower of yours in the fight) */
        globalThis.__tile = (P, o) => { const h = cardHex(...__off(P, o)); return { x: h[0], y: h[1], tile: true }; };
        globalThis.__lost = (foes) => foes.map(a => +(9999 - a.health).toFixed(2));
        globalThis.__hits = (fn) => { const rec = [], o = applyDamage; applyDamage = function (t, amt, src, el, a, b, hit) { rec.push({ t, amt: +(+amt).toFixed(2), src, el, which: hit && hit.which, type: hit ? (hit.type || dmgFormType(src, hit.which)) : null }); return o.apply(this, arguments); }; try { fn(); } finally { applyDamage = o; } return rec; };
        globalThis.__turnTo = (f) => { _cb.turn = { who: 'you', t0: _cbF() }; _cb.acted.clear(); _cb.recharge = new Map(); };`);

    run(`globalThis.__pushes = () => { for (let i = 0; i < 200 && _cb.pushQ && _cb.pushQ.length; i++) _cbPushes(); };
        globalThis.__stand = (u, h) => { _cb.slots.set(u, { x: h.x, y: h.y }); u.x = h.x; u.y = h.y; if (Number.isFinite(u.visualX)) { u.visualX = h.x; u.visualY = h.y; } };
        globalThis.__friend = f => cardBattleAllies().find(u => u !== f && u !== player && !u.dead);`);
    const IDS = "['deadweight', 'silverhood', 'acceleratorbug']";

    group('BLEEDING, METAL\'s status');
    check('a cut that keeps hurting for a few turns: health lost each 20 frames; put on again its time starts over and its strength stays (the owner: "the timer restarts")', () => {
        const r = J(`(function(){ const A = __rk('deadweight', [[1, 0]]), a = A.foes[0], o = {}; o.first = applyBleed(a, 2, 60); o.d = [a.bleeding, a.bleedDamage]; const h = a.health; for (let i = 0; i < 30; i++) statusTimersStep(a, 'act'); o.lost = h - a.health > 0; o.mid = a.bleeding; o.again = applyBleed(a, 5, 60); o.e = [a.bleeding, a.bleedDamage]; for (let i = 0; i < 60; i++) statusTimersStep(a, 'act'); o.end = a.bleeding; return o; })()`);
        same(r.first, true, 'fresh'); same(r.d.join(), '60,2', 'put on'); ok(r.lost, 'it lost no health'); same(r.mid, 30, 'half its time'); same(r.again, false, 'not fresh'); same(r.e.join(), '60,2', 'its time over again, the same strength'); same(r.end, 0, 'over');
    });
    check('all three everyday attacks may put it on, and one on a bleeding enemy always starts its time over; it is a harmful status everywhere (pins, log, the cards that clear them), and has its own look', () => {
        const r = J(`(function(){ const o = {}; o.who = ${IDS}.map(id => PRIMARY_STATUS[id]).join(); const A = __rk('deadweight', [[1, 0]]), a = A.foes[0], f = A.f, P = PRIMARY_STATUS_FX.bleed; a.bleeding = 0; primaryStatusOnHit(f, a, () => 0); o.on = [a.bleeding, +(a.bleedDamage / (f.power || 10)).toFixed(3)]; a.bleeding = 0; primaryStatusOnHit(f, a, () => 0.999); o.not = a.bleeding; applyBleed(a, 1, 40); primaryStatusOnHit(f, a, () => 0.999); o.again = a.bleeding;
            o.frames = P.frames; o.tick = P.tick; o.lists = [_CB_HARM, _CB_GROUND, STATUS_LOOKS, CB_LOG_STATUS.map(x => x[0]), CB_PIN_COND.map(x => x[0]), _CUBE_HARM].map(L => L.indexOf('bleeding') >= 0).join(); o.mask = statusLookMask({ bleeding: 5 }); return o; })()`);
        same(r.who, 'bleed,bleed,bleed', 'the three'); same(r.on.join(), r.frames + ',' + r.tick, 'put on'); same(r.not, 0, 'a roll that fails'); same(r.again, r.frames, 'starts over whatever the roll'); same(r.lists, 'true,true,true,true,true,true', 'in the lists'); same(r.mask, 512, 'its look');
    });

    group('THEIR CARDS');
    check('each has its Basic, its second attack, its Ultimate, BLOCK and MOVE; costs 2 and 5; the words fit their pop-up line', () => {
        const r = J(`${IDS}.map(id => { const A = __rk(id, [[2, 0]]); return [cardBattleCards(A.f).map(c => c.kind + (c.id ? ':' + c.id : '') + '=' + c.name).join(), ENERGY_COSTS[id][0], ENERGY_COSTS[id][1], cardUltSays(A.f).length]; })`);
        for (const x of r) ok(x.pop() <= 90, 'too long: ' + x[0]);
        same(JSON.stringify(r), JSON.stringify([['basic=CHAIN WHIP,move:chain_hook=CHAIN HOOK,ult=SKY DROP,block=BLOCK,walk=MOVE', 2, 5], ['basic=TWIN KNIVES,move:there_and_back=THERE AND BACK,ult=ONE FOR EVERYONE,block=BLOCK,walk=MOVE', 2, 5], ['basic=PRONG JAB,move:fast_lane=FAST LANE,ult=LAUNCH THE TEAM,block=BLOCK,walk=MOVE', 2, 5]]), 'cards');
    });
    check('the owner\'s kinds of damage: the chain whip Slashing, the knives and the prong jab Piercing', () => { same(J(`${IDS}.map(id => dmgFormType({ evolved: id }, 'main'))`).join(), 'slashing,piercing,piercing', 'kinds'); });

    group('DEADWEIGHT');
    check('CHAIN HOOK: one far enemy dragged to its side: 60%, and 40% more on its spikes as its turn ends; nobody else touched (the owner: "hooks one far enemy and drags it onto its spikes")', () => {
        const r = J(`(function(){ const A = __rk('deadweight', [[4, 0], [0, 2]], [[1, 0], [2, 0], [3, 0]]); if (!A) return null; let C; const H = __hits(() => { C = __card(A.f, 'move', 'chain_hook', A.foes[0], A.foes); passivesSlotEnd(A.f); }); return { C, d: _cbHexDist(A.f, A.foes[0]), h: H.filter(x => x.src === A.f).map(x => x.amt + x.type).join() }; })()`);
        ok(r, 'no room'); same(r.C.hurt, '10', 'who is hurt'); same(r.d, 1, 'at its side'); same(r.h, '6piercing,4piercing', 'the hook and the spikes');
    });
    check('CHAIN HOOK on one that cannot be moved: no spikes; out of reach: not from there', () => {
        const r = J(`(function(){ const A = __rk('deadweight', [[3, 0]], [[1, 0], [2, 0]]), a = A.foes[0]; a._cbBlock = true; const H = __hits(() => { const S = cardShapeFor(A.f, 'move', 'chain_hook', a); metalMoveFire(A.f, 'chain_hook', S); __pushes(); passivesSlotEnd(A.f); }); const n = H.length; a._cbBlock = false; const far = { x: 0, y: 0 }; return [n, _cbReach(A.f, a, 'move', 'chain_hook')]; })()`);
        same(r[0], 1, 'the hook\'s blow alone'); same(r[1], 4, 'its reach');
    });
    check('BUILDS UP SPEED: +10% a hex it rolled itself, 50% at most; counted fresh each turn it rolls; its next attack uses it up; being pushed builds none (the owner: "the farther it rolls in a turn, the harder its next hit")', () => {
        const r = J(`(function(){ const A = __rk('deadweight', [[1, 0]]), f = A.f, a = A.foes[0], o = [], m = () => +passivesOutMult(f, DMG_HIT_MAIN).toFixed(2); o.push(m()); for (let i = 0; i < 3; i++) metalWalked(f); o.push(m()); passivesStep(f, _cbSq(f)); o.push(m()); for (let i = 0; i < 5; i++) metalWalked(f); o.push(m());
            _cb.round++; o.push(m()); metalWalked(f); o.push(m()); metalActed(f); metalActed(f, true); passivesSlotEnd(f); o.push(m()); metalActed(f); passivesSlotEnd(f); o.push(m()); return o; })()`);
        same(r.join(), '1,1.3,1.3,1.5,1.5,1.1,1.1,1', 'still; 3 hexes; pushed; 8; kept into the next round; 1 rolled then; an attack taken back; an attack made');
    });
    check('BUILDS UP SPEED, on a walk played in the battle: the hexes it walked are counted', () => {
        const r = J(`(function(){ const A = __rk('deadweight', [[5, 0]], [[1, 0], [2, 0], [3, 0]]); if (!A) return null; __turnTo(A.f); A.f._mlRoll = 0; const n = _cbTiles(A.f), t = __tile(A.P, [Math.min(2, n), 0]); cardBattlePlay(A.f, 'walk', null, t); for (let i = 0; i < 600 && cardBattleTurnInfo() && cardBattleTurnInfo().who === 'act'; i++) __live(1); return [Math.min(2, n), A.f._mlRoll]; })()`);
        ok(r, 'no room'); same(r[1], r[0], 'hexes');
    });
    check('SKY DROP: a hex the player picks and the 6 round it: every enemy there hit, Crushing, twice its power; it ends up there, on a free hex, the rest untouched (the owner: "crashes down on a spot the player picks")', () => {
        const r = J(`(function(){ const A = __rk('deadweight', [[3, 0], [4, 0], [0, 2]], [[2, 0], [1, 0]]); if (!A) return null; const f = A.f; f.ultimateCharge = 100; const none = cardShapeFor(f, 'ult', null, __tile(A.P, [-2, 0])); let C; const H = __hits(() => { C = __card(f, 'ult', null, __tile(A.P, [3, 0]), A.foes); }), s = _cb.slots.get(f), q = __tile(A.P, [3, 0]);
            return { C, none: none && none.why, d: Math.hypot(s.x - q.x, s.y - q.y), alone: [..._cb.slots].filter(([a, p]) => a !== f && !a.dead && cardHexKey(p.x, p.y) === cardHexKey(s.x, s.y)).length, h: H.filter(x => x.src === f).map(x => (x.amt / f.power).toFixed(1) + x.type).join(), charge: f.ultimateCharge, aim: cardShapeAim(CARD_ULTS.deadweight) }; })()`);
        ok(r, 'no room'); same(r.aim, 'tile', 'where it is dropped'); ok(/NOBODY|REACH|SEE/.test(r.none || ''), 'an empty spot: ' + r.none); same(r.C.hurt, '110', 'who is hurt'); ok(r.d > 0.9 && r.d < 1.1, 'beside the enemy it fell on: ' + r.d); same(r.alone, 0, 'nobody else on its hex'); same(r.h, '2.0crushing,2.0crushing', 'its blows'); ok(r.charge < 100, 'its meter spent');
    });

    group('SILVERHOOD');
    check('THERE AND BACK: everyone in a line hit going out and again as its turn ends; one beside the line not (the owner: "through everyone in a line and hit them again on the way back")', () => {
        const r = J(`(function(){ const A = __rk('silverhood', [[2, 0], [4, 0], [2, 2]], [[1, 0], [3, 0], [5, 0]]); if (!A) return null; let C; const H = __hits(() => { C = __card(A.f, 'move', 'there_and_back', A.foes[0], A.foes); _cb.round = A.f._mlAfter.round; passivesSlotEnd(A.f); }); return { C, h: A.foes.map(a => H.filter(x => x.t === a).map(x => x.amt).join('+')), type: H[0] && H[0].type }; })()`);
        ok(r, 'no room'); same(r.h.join(), '3.5+3.5,3.5+3.5,', 'each way'); same(r.type, 'piercing', 'its kind');
    });
    check('OPENS WOUNDS: 30% more to a bleeding enemy on every hit of its own, nothing extra to one that is not; another follower\'s hit is not changed', () => {
        const r = J(`(function(){ let bl = 0; const A = __rk('silverhood', [[2, 0]]), a = A.foes[0], d = (f, h) => { a.health = 9999; a.bleeding = bl; a.bleedDamage = 1; applyDamage(a, 10, f, 'metal', false, false, h); return 9999 - a.health; }, g = Object.assign({}, A.f, { evolved: 'capstone' }), H = [DMG_HIT_SHOT, DMG_HIT_ALT, DMG_HIT_BIGKNIFE], m0 = H.map(h => d(A.f, h)), g0 = d(g, DMG_HIT_ALT); bl = 300; /* (put on for each hit: the first hits' own chance to make it bleed is not in what they are measured against) */ return H.map((h, i) => +(d(A.f, h) / m0[i]).toFixed(2)).concat([+(d(g, DMG_HIT_ALT) / g0).toFixed(2)]); })()`);
        same(r.join(), '1.3,1.3,1.3,1', 'more');
    });
    check('ONE FOR EVERYONE: a big knife at every enemy of the battle, Piercing, 1.2 times its power each', () => {
        const r = J(`(function(){ const A = __rk('silverhood', [[2, 0], [-2, 0], [0, 3]]); if (!A) return null; A.f.ultimateCharge = 100; let C; const H = __hits(() => { C = __card(A.f, 'ult', null, null, A.foes); }); return { C, h: H.map(x => (x.amt / A.f.power).toFixed(1) + x.type).join(), charge: A.f.ultimateCharge }; })()`);
        ok(r, 'no room'); same(r.C.hurt, '111', 'who is hurt'); same(r.h, '1.2piercing,1.2piercing,1.2piercing', 'its knives'); ok(r.charge < 100, 'its meter spent');
    });

    group('ACCELERATOR BUG');
    check('FAST LANE\'s hexes: 2 wide and 3 long from its side, along each of the six ways, no hex twice, its own not among them (the owner: "2 hex wide and 3 in one direction")', () => {
        const r = J(`(function(){ const A = [0, 0].map((v, i) => cardHex(...cardHexRoom().cells[0])[i]), o = []; for (const n of cardHexNb(A[0], A[1])) { const L = metalLane(A, n), k = new Set(L.hexes.map(c => cardHexKey(c[0], c[1]))); const near = L.hexes.filter(c => Math.abs(Math.hypot(c[0] - A[0], c[1] - A[1]) - 1) < 0.01).length, along = L.hexes.map(c => (c[0] - A[0]) * L.ux + (c[1] - A[1]) * L.uy); o.push([k.size, k.has(cardHexKey(A[0], A[1])), near, Math.max(...along) <= 3.01, Math.min(...along) > 0.4].join()); } return o; })()`);
        same([...new Set(r)].join(' | '), '6,false,2,true,true', 'each way'); same(r.length, 6, 'ways');
    });
    check('FAST LANE: a friend in it walks 2 hexes farther in its next 2 turns, not this one, not the third; no damage to anybody, enemies in it feel nothing; with no friend in it, it cannot be played', () => {
        const r = J(`(function(){ const A = __rk2('acceleratorbug', [[2, 0]], [[1, 0], [3, 0], [0, 1], [-1, 0], [-2, 0]]); if (!A) return null; const f = A.f, a = A.foes[0], g = __friend(f), o = {}; if (!g) return 'no friend'; __stand(g, __tile(A.P, [-2, 0])); o.none = cardShapeFor(f, 'move', 'fast_lane', __tile(A.P, [1, 0])).why; __stand(g, __tile(A.P, [1, 0])); const n = _cbTiles(g), e = _cbTiles(a), h = g.health;
            const H = __hits(() => { o.C = __card(f, 'move', 'fast_lane', __tile(A.P, [1, 0]), A.foes); }); o.hits = H.length; o.h = g.health === h; g._mlNearR = -1; _cb.round = g._mlFastR; o.now = _cbTiles(g) - n; o.t = [1, 2, 3].map(k => { _cb.round = g._mlFastR + k; return _cbTiles(g) - n; }); o.foe = a._mlFastR === undefined; return o; })()`);
        ok(r && r !== 'no friend', 'no room or no friend: ' + r); same(r.none, 'NO FRIEND IN ITS LANE', 'an empty lane'); same(r.C.played, true, 'played'); same(r.hits, 0, 'blows'); ok(r.h, 'the friend was hurt'); same(r.now, 0, 'this turn'); same(r.t.join(), '2,2,0', 'its next turns'); ok(r.foe, 'the enemy sped up');
    });
    check('FRIENDS NEARBY ARE FAST: a friend that starts the round next to it walks 1 hex farther that round, wherever it goes; one that comes next to it later, or the bug itself, does not (the owner: "a friend that starts its turn next to it")', () => {
        const r = J(`(function(){ const A = __rk2('acceleratorbug', [[3, 0]], [[1, 0], [-2, 0]]); if (!A) return null; const f = A.f, g = __friend(f), o = []; __stand(g, __tile(A.P, [-2, 0])); _cb.round++; passivesRoundStart(); const n = _cbTiles(g), m = _cbTiles(f); __stand(g, __tile(A.P, [1, 0])); o.push(_cbTiles(g) - n); _cb.round++; passivesRoundStart(); o.push(_cbTiles(g) - n); __stand(g, __tile(A.P, [-2, 0])); o.push(_cbTiles(g) - n, _cbTiles(f) - m); _cb.round++; passivesRoundStart(); o.push(_cbTiles(g) - n); return o; })()`);
        ok(r, 'no room'); same(r.join(), '0,1,1,0,0', 'came later; started there; gone away since; the bug; the round after');
    });
    check('LAUNCH THE TEAM: each friend lands on a free hex next to the enemy nearest it and hits it for 1.5 times its own power in its own element; the bug stays; with no friend standing it cannot be played', () => {
        const r = J(`(function(){ const A = __rk2('acceleratorbug', [[4, 0], [-3, 0]], [[1, 0], [2, 0], [3, 0]]); if (!A) return null; const f = A.f, g = __friend(f), o = {}; g.evolved = 'maw'; g.element = 'ice'; g.role = 'brawler'; __stand(g, __tile(A.P, [1, 0])); f.ultimateCharge = 100; const H = __hits(() => { o.C = __card(f, 'ult', null, null, A.foes); });
            o.d = A.foes.map(a => _cbHexDist(g, a)); o.h = H.map(x => [(x.amt / (g.power || 10)).toFixed(1), x.el, A.foes.indexOf(x.t)].join()).join(' '); o.still = _cbHexDist(f, { x: 0, y: 0 }) >= 0 && cardHexKey(_cbSq(f)[0], _cbSq(f)[1]) === cardHexKey(A.P[0], A.P[1]); o.charge = f.ultimateCharge; f.ultimateCharge = 100; g.dead = true; g.health = 0; o.none = cardShapeFor(f, 'ult', null, null).why; return o; })()`);
        ok(r, 'no room'); same(r.d[0], 1, 'next to the enemy nearest it'); same(r.h, '1.5,ice,0', 'its blow'); ok(r.still, 'the bug moved'); ok(r.charge < 100, 'its meter spent'); same(r.none, 'NO FRIEND TO LAUNCH', 'alone');
    });
    check('all of it is gone when the battle is over', () => { same(J(`(function(){ const A = __rk('deadweight', [[2, 0]]), f = A.f; f._mlRoll = 3; f._mlFastR = 2; f._mlNearR = 2; applyBleed(f, 1, 300); cardShapeStays('end'); return [f._mlRoll, f._mlFastR === undefined, f._mlNearR === undefined]; })()`).join(), '0,true,true', 'left'); });

    group('THE ROBOTS\' SIDE (the bug opens its lane only when it can strike nobody from where it stands)');
    check('a robot plans them by its cards and energy, and they play in a whole round: each second attack, then each Ultimate, goes off by the same rules', () => {
        const r = J(`(function(){ const o = [], mf = metalMoveFire, uf = metalUltFire; let log = null; const cr = _cbRolls; _cbRolls = () => null; /* (ACCURACY's few misses in a hundred held off) */ CIRCUIT_CAST.ultMin = 1; metalMoveFire = (f, id, S) => { const r = mf(f, id, S); if (f.isRival && r) log.push(id); return r; }; metalUltFire = (f, S) => { const r = uf(f, S); if (f.isRival && r) log.push('ult'); return r; };
            try { for (const ult of [0, 1]) for (const id of ${IDS}) { const L = id === 'acceleratorbug' ? [id, 'quillstone'] : [id], { f, R, S } = __rob('carrier_fire', L); log = []; R.element = 'metal'; for (const u of [R, S, f]) if (u) _mlForget(u); R.canAct = true; R.ultimateCharge = ult ? 100 : 0;
                if (id !== 'silverhood' || !ult) __put(R, __hexWhere(c => _cbHexDist(f, __at(c)) === (id === 'acceleratorbug' ? 3 : 2) && (id !== 'acceleratorbug' || followers.every(u => _cbHexDist(u, __at(c)) > 1)) && facilitySeesFrom(c[0], c[1], _cbSq(f)[0], _cbSq(f)[1]))); if (S) __put(S, __hexWhere(c => _cbHexDist(R, __at(c)) === 1 && _cbHexDist(f, __at(c)) > 1));
                __robPlan([], [], [[R, ult ? ['metal', 'metal', 'metal', 'metal', 'metal'] : ['metal', 'metal']]]); const P = _cb.rob.plays.get(R), cast = P && P.cast ? P.cast.kind + ':' + (P.cast.id || '') : 'none', rd = _cb.round; cardBattlePlay(followers[1], 'block', null, null, true); cardBattleEndTurn(); for (let i = 0; i < 3000 && _cb.round === rd && _cb.phase === 'on'; i++) __live(1); o.push([id, cast, log.join('+')].join(' ')); } } finally { metalMoveFire = mf; metalUltFire = uf; _cbRolls = cr; CIRCUIT_CAST.ultMin = 2; } return o; })()`);
        same(r.join(' | '), 'deadweight move:chain_hook chain_hook | silverhood move:there_and_back there_and_back | acceleratorbug move:fast_lane fast_lane | deadweight ult: ult | silverhood ult: ult | acceleratorbug ult: ult', 'planned and played');
    });

    console.log(failures ? `\n${failures} failed` : '\nall passed');
    process.exit(failures ? 1 : 0);
})();
