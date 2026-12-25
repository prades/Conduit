// THE TECHNICIANS' UTILITY SECONDARIES and THE BLOCK RULE (js/techsecond.js, js/damage.js DMG_UNBLOCK; docs/TECHNICIAN-SECONDARIES.md; the owner, 2026-12-11: "Write up, then build", "Rule now").
// In a card battle each of the eight Technicians plays its new Secondary in place of today's: TOXIC THREAD, THERMAL VENT, ION ORB, GLACIER WALL, BLADE ROLL (with shield goo), PHASE FIELD, TAPROOT,
// MURK; and no elemental or earthquake attack is blocked. The game logic, in the sandbox, on the battle tests' own set-up (tests/cardbattle.js: its helpers are read from it, so the two build a fight
// the same way). The look: its hexes lit on the floor (drawn without an error), and the effect each card leaves for the 3D view (its kind, held and faded on its zone's clock).
// 2026-12-12, MOVED TO THE HEXAGON FLOOR (the owner, asked whether to move the suites set up on the old floor: "Now"; docs/OPEN-QUESTIONS.md, "The capsule", item 3): the battles' RULES were
// checked in the old floor's open Crystal Chamber (the way back) from the switch until then; they are checked on the tests' own game now, the hexagon floor ('?tutorial=skip'), in the Main
// Hallway's area of the floor (partyCrystalRoom(), the floor's one room). Where a set-up leaned on the old chamber's walls (an enemy held by a wall, one out of reach behind it, you on the
// room's farthest square) it says so where it is changed.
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
    // a fight of `form` with enemies at `offs` (tests/cardbattle.js __shaped), the new Secondaries on; P its hex. __hex(P, o): the hex at offset o from P
    run(`globalThis.__tech = (form, offs, free) => { const A = __shaped(form, offs, free); TECH_SECOND.on = true; techSecondClear(); if (A) { A.f._cbBasicRaw = 10; A.f._cbBasicHit = DMG_HIT_MAIN; for (const a of A.foes) a.moveSpeed = a.baseMoveSpeed = 0; } return A; };
        globalThis.__hex = (P, o) => cardHex(...__off(P, o));
        globalThis.__put = (a, c) => { _cb.slots.set(a, { x: c[0], y: c[1] }); a.x = c[0]; a.y = c[1]; if (Number.isFinite(a.visualX)) { a.visualX = c[0]; a.visualY = c[1]; } };
        globalThis.__lost = (foes) => foes.map(a => +(9999 - a.health).toFixed(3));`);

    group('THE CARDS: the new Secondary in place of today\'s, in a card battle');
    check('each of the eight Technicians\' cards: the new one by its name, not today\'s; the Hammer Slug keeps SHELL GUARD; none of them a spread attack; switched off, today\'s again', () => {
        const r = J(`(function(){ const o = {}; for (const form in TECH_SECOND.of) { const A = __tech(form, [[2, 0]]); if (!A) return null; const ids = cardBattleCards(A.f).filter(c => c.kind === 'move');
                o[form] = ids.map(c => c.id + '=' + c.name).join(','); o[form + ':spread'] = cardBattleSpreadOn(A.f, TECH_SECOND.of[form][1]);
                TECH_SECOND.on = false; o[form + ':off'] = cardBattleCards(A.f).filter(c => c.kind === 'move').map(c => c.id).join(','); TECH_SECOND.on = true; }
            return o; })()`);
        ok(r, 'no room');
        same(r.blightspider, 'toxic_thread=TOXIC THREAD', 'Blight Spider'); same(r.thermite, 'thermal_vent=THERMAL VENT', 'Thermite Burrower'); same(r.hovershell, 'ion_orb=ION ORB', 'Manta Ray');
        same(r.igloo, 'glacier_wall=GLACIER WALL', 'Igloo Skater'); same(r.hammerslug, 'shell_guard=SHELL GUARD,goo_roll=BLADE ROLL', 'Hammer Slug ("BLADE ROLL only", "Keep BLADE ROLL")'); same(r.gooproxy, 'phase_field=PHASE FIELD', 'Goo Proxy');
        same(r.coralcrab, 'taproot=TAPROOT', 'Stonepetal'); same(r.divepod, 'murk=MURK', 'Divepod');
        for (const k in r) if (/:spread$/.test(k)) same(r[k], false, k + ': a spread attack ("Half a basic hit", not 60%)');
        same(r['hammerslug:off'], 'shell_guard,blade_roll', 'switched off: today\'s'); same(r['blightspider:off'], 'venom_bite', 'switched off: today\'s');
    });
    check('their costs in energy (the Notion page\'s; ION ORB the owner\'s "1 energy"), their reach, and their card\'s words in the battle', () => {
        const r = J(`(function(){ const o = {}; CARD_BATTLE.energy = true; for (const form in TECH_SECOND.of) { const A = __tech(form, [[2, 0]]); if (!A) return null; CARD_BATTLE.energy = true; const id = TECH_SECOND.of[form][1];
                const F = cardShapeFace(A.f, 'move', id); o[id] = [cardBattleCost(A.f, 'move', id), _cbReach(A.f, A.foes[0], 'move', id), F.target + ' · ' + cardFacePlain(F.fx), F.shape]; }
            CARD_BATTLE.energy = false; return o; })()`);
        ok(r, 'no room');
        const want = { toxic_thread: [2, 4], thermal_vent: [1, 2], ion_orb: [1, 2], glacier_wall: [2, 2], goo_roll: [2, 3], phase_field: [2, 2], taproot: [2, 2], murk: [2, 2] };
        for (const id in want) { same(JSON.stringify(r[id].slice(0, 2)), JSON.stringify(want[id]), id + ': cost, reach'); ok(r[id][2] && r[id][2].length > 20, id + ': its words: ' + r[id][2]); ok(!!r[id][3], id + ': its shape\'s icon'); }
        same(r.toxic_thread[2], '1 enemy in a line of 4 · POISONED for 2 turns, no damage. Its trail, 2 turns: enemies on it are POISONED.', 'TOXIC THREAD\'s words');
        same(r.taproot[2], '1 enemy within 2 · ROOTED through its next turn: it cannot move, but it can still attack.', 'TAPROOT\'s words');
    });

    group('TOXIC THREAD (the Blight Spider)');
    check('the blob along its line poisons the first enemy on it and hurts none; it leaves a trail on the hexes before it, which poisons an enemy that steps on it or stands on it as the enemies\' turn begins', () => {
        const r = J(`(function(){ const A = __tech('blightspider', [[2, 0], [3, 0], [0, 2]]); if (!A) return null; const o = __card(A.f, 'move', 'toxic_thread', A.foes[1], A.foes);
            const Z = _ts.zones.find(z => z.k === 'trail'); o.weak = A.foes.map(a => a.toxicWeakened > 0 ? 1 : 0).join(''); o.trail = Z ? Z.hexes.map(c => JSON.stringify(__rel({ x: c[0], y: c[1] }, A.P))).join() : null;
            const t = __hex(A.P, [1, 0]); __put(A.foes[2], t); techSecondStep(A.foes[2], t); o.stepped = A.foes[2].toxicWeakened > 0; return o; })()`);
        ok(r, 'no room'); same(r.played, true, 'played'); same(r.hurt, '000', 'no damage'); same(r.weak, '100', 'the first on its line poisoned, the one behind it not');
        same(r.trail, '[1,0]', 'its trail: the hex before the one it struck'); same(r.stepped, true, 'an enemy that steps on the trail: poisoned');
    });

    group('THERMAL VENT (the Thermite Burrower)');
    check('on a hex within 2, none farther; no hit as it is placed; an enemy on it as the enemies\' turn begins takes half a basic hit; one of yours on it as your turn begins gains 1 fire energy; gone after 2 turns', () => {
        const r = J(`(function(){ const A = __tech('thermite', [[2, 0], [4, 0]], [[1, 0]]); if (!A) return null; const o = {};
            const far = cardShapeFor(A.f, 'move', 'thermal_vent', { x: __hex(A.P, [3, 0])[0], y: __hex(A.P, [3, 0])[1], tile: true }); o.far = far && far.why;
            const at = __hex(A.P, [2, 0]), S = cardShapeFor(A.f, 'move', 'thermal_vent', { x: at[0], y: at[1], tile: true }); o.ok = S && S.ok; o.fired = techSecondFire(A.f, 'thermal_vent', S); o.cast = __lost(A.foes);
            o.half = +(_tsHalf(A.f).amount).toFixed(3); techSecondTurn('foes'); o.bite = __lost(A.foes);
            CARD_BATTLE.energy = true; const g = A.f; __put(g, at); __put(A.foes[0], __hex(A.P, [1, 0])); techSecondTurn('you'); o.fire = (_cb.en.on.get(g) || []).filter(e => e === 'fire').length; CARD_BATTLE.energy = false;
            o.left1 = _ts.zones.filter(z => z.k === 'vent').length; techSecondTurn('you'); o.left2 = _ts.zones.filter(z => z.k === 'vent').length; return o; })()`);
        ok(r, 'no room'); same(r.far, 'OUT OF ITS REACH', '3 hexes off'); same(r.ok, true, '2 hexes off'); same(r.fired, true, 'placed');
        same(JSON.stringify(r.cast), '[0,0]', 'no hit as it is placed ("Only while on it")'); same(r.half, 5, 'half a basic hit of 10');
        ok(r.bite[0] > 0 && r.bite[1] === 0, 'the enemy on it hurt as the enemies\' turn begins, the other not: ' + JSON.stringify(r.bite)); same(r.fire, 1, 'one of yours on it: 1 fire energy');
        same(JSON.stringify([r.left1, r.left2]), '[1,0]', 'there after its first of your turns, gone after its second ("2 turns")');
    });

    group('ION ORB (the Manta Ray)');
    check('on a free hex within 2 (not a taken one); yours within 1 of it as your turn begins: a hex more a MOVE this round and 1 electric energy; an enemy that steps on it: half a basic hit, and it fizzles; one of yours that steps on it pops it, no damage', () => {
        const r = J(`(function(){ const A = __tech('hovershell', [[2, 0], [-2, 0]], [[1, 0], [0, 1]]); if (!A) return null; const o = {};
            const tk = __hex(A.P, [2, 0]), S0 = cardShapeFor(A.f, 'move', 'ion_orb', { x: tk[0], y: tk[1], tile: true }); o.taken = S0 && S0.why;
            const at = __hex(A.P, [1, 0]), S = cardShapeFor(A.f, 'move', 'ion_orb', { x: at[0], y: at[1], tile: true }); o.fired = techSecondFire(A.f, 'ion_orb', S);
            const n0 = _cbTiles(A.f); CARD_BATTLE.energy = true; techSecondTurn('you'); o.el = (_cb.en.on.get(A.f) || []).filter(e => e === 'electric').length; o.pace = _cbTiles(A.f) - n0; CARD_BATTLE.energy = false;
            __put(A.foes[1], at); techSecondStep(A.foes[1], at); o.fizzle = [__lost(A.foes)[1] > 0, _ts.zones.filter(z => z.k === 'orb' && z.left > 0).length];
            __put(A.foes[1], __hex(A.P, [-2, 0])); const S2 = cardShapeFor(A.f, 'move', 'ion_orb', { x: at[0], y: at[1], tile: true }); techSecondFire(A.f, 'ion_orb', S2); __put(A.f, at); const h0 = A.f.health; techSecondStep(A.f, at); o.pop = [A.f.health === h0, _ts.zones.filter(z => z.k === 'orb' && z.left > 0).length];
            return o; })()`);
        ok(r, 'no room'); same(r.taken, 'THAT HEX IS TAKEN', 'on an enemy\'s hex'); same(r.fired, true, 'placed');
        same(r.el, 1, 'the Manta Ray beside it: 1 electric energy'); same(r.pace, 1, 'a hex more a MOVE'); same(JSON.stringify(r.fizzle), '[true,0]', 'an enemy steps on it: hurt, the orb gone'); same(JSON.stringify(r.pop), '[true,0]', 'one of yours steps on it: no damage, the orb gone');
    });
    check('its basic hit on an enemy also gives the Manta Ray 1 electric energy, once a turn; another form\'s gives none', () => {
        const r = J(`(function(){ const A = __tech('hovershell', [[1, 0]]); if (!A) return null; CARD_BATTLE.energy = true; _cb.turn = { who: 'act', f: A.f }; const n = () => (_cb.en.on.get(A.f) || []).filter(e => e === 'electric').length;
            cardBattleSpread(A.foes[0], 10, A.f, DMG_HIT_MAIN); cardBattleSpread(A.foes[0], 10, A.f, DMG_HIT_MAIN); const one = n(); _cb.turn = { who: 'act', f: A.f }; cardBattleSpread(A.foes[0], 10, A.f, DMG_HIT_MAIN); const two = n();
            const B = __tech('blightspider', [[1, 0]]); CARD_BATTLE.energy = true; _cb.turn = { who: 'act', f: B.f }; cardBattleSpread(B.foes[0], 10, B.f, DMG_HIT_MAIN); const other = (_cb.en.on.get(B.f) || []).length; CARD_BATTLE.energy = false; _cb.turn = null;
            return [one, two, other]; })()`);
        ok(r, 'no room'); same(JSON.stringify(r), '[1,2,0]', 'once a turn, a turn more another; another form none');
    });

    group('GLACIER WALL (the Igloo Skater)');
    check('2 hexes side by side where you aim within 2; nothing walks onto them or attacks across them; an enemy with no way through, beside it, strikes it (12 health a hex); gone after 3 turns', () => {
        const r = J(`(function(){ const A = __tech('igloo', [[4, 0]], [[1, 0], [2, 0], [3, 0], [2, 1], [2, -1], [1, 1], [1, -1]]); if (!A) return null; const o = {};
            const at = __hex(A.P, [2, 0]), S = cardShapeFor(A.f, 'move', 'glacier_wall', { x: at[0], y: at[1], tile: true }); o.n = S.hit.length; o.fired = techSecondFire(A.f, 'glacier_wall', S);
            const K = S.hit.map(c => cardHexKey(c[0], c[1])), G = _cbGrid(A.foes[0]); o.taken = K.every(k => G.taken.has(k));
            const q = _cbSq(A.foes[0]); o.across = techSecondBlocks(A.P[0], A.P[1], q[0], q[1]); o.hits = _cbHitsFrom(A.P[0], A.P[1], A.f, A.foes[0], 'move', 'toxic_thread');
            const side = __hex(A.P, [0, 2]); o.clear = techSecondBlocks(A.P[0], A.P[1], side[0], side[1]);
            const a = A.foes[0], w = S.hit[0]; __put(a, __hex(A.P, [3, 0])); a.power = 5; const hp0 = _ts.zones[0].hp.get(K[0]) + _ts.zones[0].hp.get(K[1]); o.bit = techSecondWallBite(a); o.hp = hp0 - (_ts.zones[0].hp.get(K[0]) + _ts.zones[0].hp.get(K[1]));
            techSecondTurn('you'); techSecondTurn('you'); o.at2 = techSecondWalls().length; techSecondTurn('you'); o.at3 = techSecondWalls().length; return o; })()`);
        ok(r, 'no room'); same(r.n, 2, 'two hexes'); same(r.fired, true, 'raised'); same(r.taken, true, 'none walks onto them');
        same(r.across, true, 'a line across it, cut'); same(r.hits, false, 'an attack across it, none'); same(r.clear, false, 'a line beside it, clear');
        same(r.bit, true, 'struck by the enemy beside it'); same(r.hp, 5, 'its bite off one hex\'s 12'); same(JSON.stringify([r.at2, r.at3]), '[2,0]', 'there after 2 of your turns, gone after 3');
    });

    group('BLADE ROLL with shield goo (the Hammer Slug)');
    check('it rolls through the enemies on its 3 hexes, half a basic hit to each, and ends past them shielded (10); goo on its path and the row beside; one of yours that steps on the goo is shielded (30); the shields go with the battle', () => {
        const r = J(`(function(){ const A = __tech('hammerslug', [[1, 0], [2, 0]], [[3, 0], [0, 1], [1, 1], [2, 1], [3, 1]]); if (!A) return null; for (const q of A.foes) q.stunned = 1e9;   /* (stunned, so they lose their turn by the rules (a cooldown of 1e9 did it till 2026-12-20, when a card battle's turn stopped waiting out a cooldown left from the real-time fight, CARD-BATTLES.md §2.99): the enemies, robots' forms, strike nothing in the enemies' turn that follows the roll: a Brawler beside it struck it then, in its own turn, as it should (checked 2026-12-11, tests/circuit.js NO REAL-TIME HITS); the ants it was against did not) */ const o = __card(A.f, 'move', 'goo_roll', A.foes[1], A.foes);
            const s = _cbSq(A.f); o.moved = Math.hypot(s[0] - A.P[0], s[1] - A.P[1]); o.self = A.f.shieldAmount; const Z = _ts.zones.find(z => z.k === 'goo'); o.goo = Z ? Z.hexes.length : 0;
            cardBattleEnd(); o.after = A.f.shieldAmount || 0; o.lost = __lost(A.foes); return o; })()`);
        ok(r, 'no room'); same(r.played, true, 'played'); same(r.hurt, '11', 'each enemy on its line hurt');
        ok(r.moved > 2.5, 'it ends past them: ' + r.moved); same(r.self, 10, 'the Slug shielded'); ok(r.goo >= 3, 'goo on its path and beside it: ' + r.goo); same(r.after, 0, 'the battle over: its shield gone');
    });
    check('one of yours (not the Slug) that steps on the goo is shielded 30, and that hex\'s goo is gone', () => {
        const r = J(`(function(){ const A = __tech('hammerslug', [[1, 0], [2, 0]], [[3, 0]]); if (!A) return null; __card(A.f, 'move', 'goo_roll', A.foes[1], A.foes);
            const Z = _ts.zones.find(z => z.k === 'goo'); if (!Z) return null; spawnFollowerAtCrystal('core'); const b = followers[followers.length - 1]; b.health = b.maxHealth = 1000; b.shieldAmount = 0; b.shielded = false;
            const n0 = Z.hexes.length; techSecondStep(b, Z.hexes[0]); const slug0 = A.f.shieldAmount; techSecondStep(A.f, Z.hexes[0]); return { ally: b.shieldAmount, left: n0 - Z.hexes.length, slug: A.f.shieldAmount === slug0 }; })()`);
        ok(r, 'no room');
        same(r.ally, 30, 'one of yours on the goo: shielded 30'); same(r.left, 1, 'that hex picked up'); same(r.slug, true, 'the Slug picks up none of its own');
    });

    group('PHASE FIELD (the Goo Proxy)');
    check('a hex and the 6 round it, within 2; anyone in it moves 1 hex a MOVE; a walk into it stops on its first hex; gone after 2 turns', () => {
        const r = J(`(function(){ const A = __tech('gooproxy', [[5, 0]], [[1, 0], [2, 0], [3, 0], [2, 1], [2, -1], [1, 1], [1, -1], [-1, 0], [-2, 0]]); if (!A) return null; const o = {};
            A.f.moveSpeed = A.f.baseMoveSpeed = 0.03; const n0 = _cbTiles(A.f);
            const at = __hex(A.P, [2, 0]), S = cardShapeFor(A.f, 'move', 'phase_field', { x: at[0], y: at[1], tile: true }); o.n = S.eff.length; techSecondFire(A.f, 'phase_field', S);
            const R = _cbReachable(A.f); o.entered = R ? R.ends.some(k => techSecondSlowAt(k)) : null;
            const deep = R ? R.ends.some(k => { const p = R.prev.get(k); return p !== undefined && techSecondSlowAt(p) && p !== R.G.k0; }) : null; o.deep = deep;
            __put(A.f, at); o.inside = _cbTiles(A.f); o.n0 = n0; techSecondTurn('you'); o.on1 = _ts.zones.length; techSecondTurn('you'); o.on2 = _ts.zones.length; return o; })()`);
        ok(r, 'no room'); same(r.n, 7, '7 hexes'); ok(r.n0 > 1, 'its pace outside: ' + r.n0); same(r.inside, 1, 'in it: 1 hex a MOVE'); same(r.entered, true, 'a walk may go into it'); same(r.deep, false, 'a walk does not go on from a hex of the field');
        same(JSON.stringify([r.on1, r.on2]), '[1,0]', 'gone after 2 turns');
    });

    group('TAPROOT (the Stonepetal)');
    check('one enemy within 2 ROOTED: no pace, not pushed, it can still strike from where it stands; its turn over, free again; one 3 hexes off, out of its reach', () => {
        const r = J(`(function(){ const A = __tech('coralcrab', [[2, 0], [3, 0]]); if (!A) return null; const a = A.foes[0]; a.moveSpeed = a.baseMoveSpeed = 0.03; const o = { pace0: _cbTiles(a) };
            o.far = (cardShapeFor(A.f, 'move', 'taproot', A.foes[1]) || {}).why; const c = __card(A.f, 'move', 'taproot', a, A.foes); o.played = c.played; o.hurt = c.hurt; o.rooted = techSecondRooted(a); o.pace = _cbTiles(a);
            o.pushed = cardBattlePush(a, 1, 0, 1); __put(a, __hex(A.P, [1, 0])); o.hit = _cbCanHit(a, A.f, 'basic');
            _cbStatusTick([a], 'act'); o.free = !techSecondRooted(a) && _cbTiles(a) === o.pace0; return o; })()`);
        ok(r, 'no room'); same(r.far, 'OUT OF ITS REACH', '3 hexes off'); same(r.played, true, 'played'); same(r.hurt, '00', 'no damage'); same(r.rooted, true, 'rooted');
        ok(r.pace0 > 0, 'its pace before: ' + r.pace0); same(r.pace, 0, 'no pace'); same(r.pushed, false, 'not pushed'); same(r.hit, true, 'beside the Stonepetal, rooted: it can still strike'); same(r.free, true, 'its turn over: free');
    });
    check('a rooted enemy that cannot strike from its hex loses its turn (ROOTED), where it would have walked', () => {
        const r = J(`(function(){ const A = __tech('coralcrab', [[2, 0]]); if (!A) return null; const a = A.foes[0]; a.moveSpeed = a.baseMoveSpeed = 0.03; a.canAct = true; a._tsRoot = true; _ts.rooted.add(a);
            _cb.turn = { who: 'foe', a: null, t0: _cbF(), hit: 0, queue: [a], run: false }; const s0 = _cbSq(a).join(); _cbNextFoe(); const T = _cb.turn; return { word: T.lostWord || null, walk: !!T.walk, same: _cbSq(a).join() === s0 }; })()`);
        ok(r, 'no room'); same(r.word, 'ROOTED', 'its turn lost'); same(r.walk, false, 'no walk');
    });

    group('MURK (the Divepod)');
    check('a hex and the 6 round it, within 2: a ranged line through it is cut, either side\'s; a line between neighbours is not; walking through still works; gone after 2 turns', () => {
        const r = J(`(function(){ const A = __tech('divepod', [[4, 0]], [[1, 0], [2, 0], [3, 0], [2, 1], [2, -1], [1, 1], [1, -1], [3, 1], [3, -1]]); if (!A) return null; const o = {};
            const at = __hex(A.P, [2, 0]), S = cardShapeFor(A.f, 'move', 'murk', { x: at[0], y: at[1], tile: true }); o.n = S.eff.length; techSecondFire(A.f, 'murk', S);
            const q = _cbSq(A.foes[0]); o.through = techSecondBlocks(A.P[0], A.P[1], q[0], q[1]) && techSecondBlocks(q[0], q[1], A.P[0], A.P[1]);
            const n1 = __hex(A.P, [1, 0]); o.near = techSecondBlocks(A.P[0], A.P[1], n1[0], n1[1]); o.walk = !_cbGrid(A.f).taken.has(cardHexKey(at[0], at[1]));
            techSecondTurn('you'); techSecondTurn('you'); o.gone = !_ts.zones.length && !techSecondBlocks(A.P[0], A.P[1], q[0], q[1]); return o; })()`);
        ok(r, 'no room'); same(r.n, 7, '7 hexes'); same(r.through, true, 'a ranged line through it, both ways'); same(r.near, false, 'next to it'); same(r.walk, true, 'walked through'); same(r.gone, true, 'gone after 2 turns');
    });

    group('THE BATTLE\'S END');
    check('every zone and root gone with the battle', () => {
        const r = J(`(function(){ const A = __tech('divepod', [[2, 0]], [[1, 0]]); if (!A) return null; const at = __hex(A.P, [1, 0]); techSecondFire(A.f, 'murk', cardShapeFor(A.f, 'move', 'murk', { x: at[0], y: at[1], tile: true })); A.foes[0]._tsRoot = true; _ts.rooted.add(A.foes[0]);
            const n = _ts.zones.length; cardBattleEnd(); return [n, _ts.zones.length, !!A.foes[0]._tsRoot]; })()`);
        ok(r, 'no room'); same(JSON.stringify(r), '[1,0,false]', 'zones and roots cleared');
    });

    check('the look: every kind of zone and a root drawn over the 3D view without an error (a stand-in for the view: its screen is the floor x 10)', () => {
        const r = J(`(function(){ const A = __tech('divepod', [[2, 0]], [[1, 0]]); if (!A) return null; const at = __hex(A.P, [1, 0]), hx = [at];
            for (const k of ['trail', 'vent', 'orb', 'wall', 'goo', 'field', 'murk']) _tsZone(k, hx, A.f, 2, { hp: new Map([[cardHexKey(at[0], at[1]), 12]]) }); A.foes[0]._tsRoot = true; _ts.rooted.add(A.foes[0]);
            let n = 0; const V = { screenNow: (x, y, l) => { n++; return [x * 10, y * 10]; } }; let err = null; try { techSecondDraw(V); } catch (e) { err = String(e && e.message); } techSecondClear(); return { err, n }; })()`);
        ok(r, 'no room'); same(r.err, null, 'an error'); same(r.n, 48, 'the corners drawn: 7 zones and a root, 6 each');
    });

    group('THE LOOK IN 3D: each card leaves an effect the 3D view draws (view3d/attacks_tech.js; the owner, 2026-12-11: "The secondary have animations", "Reuse + new")');
    run(`globalThis.__looks = () => elementEffects.filter(e => e._ts).map(e => ({ type: e.type, by: e.by && e.by.evolved, held: !!e._tsHeld, life: e.life, n: (e.hexes || []).length, keys: (e.keys || []).length, on: !!e.on,
            cb: !!e._cbHeld, burst: e.burstAt, fly: e.fly, hp0: e.hp0, near: e.near, roll: !!e._tsRoll, pop: e._pop || 0 }));
        globalThis.__tile = (form, id, off, foes, free) => { elementEffects.length = 0; const A = __tech(form, foes, free); if (!A) return null; const at = __hex(A.P, off);
            A.ok = techSecondFire(A.f, id, cardShapeFor(A.f, 'move', id, { x: at[0], y: at[1], tile: true })); A.at = at; return A; };
        globalThis.__RING = [[1, 0], [2, 0], [3, 0], [2, 1], [2, -1], [1, 1], [1, -1], [-1, 0], [-2, 0], [3, 1], [3, -1]];`);
    check('its kind, by its Technician; a zone\'s look held while the zone lasts (its life out of reach) with the zone\'s hexes; TAPROOT\'s on its enemy; THERMAL VENT is MAGMA VENT\'s look (held, none of its own bites, no burst as it opens)', () => {
        const r = J(`(function(){ const o = {}; let A;
            A = __tile('thermite', 'thermal_vent', [2, 0], [[4, 0]], [[1, 0], [2, 0]]); o.vent = A && A.ok && __looks();
            A = __tile('hovershell', 'ion_orb', [1, 0], [[3, 0]], [[1, 0], [0, 1]]); o.orb = A && A.ok && __looks();
            A = __tile('igloo', 'glacier_wall', [2, 0], [[4, 0]], __RING); o.wall = A && A.ok && __looks();
            A = __tile('gooproxy', 'phase_field', [2, 0], [[5, 0]], __RING); o.field = A && A.ok && __looks();
            A = __tile('divepod', 'murk', [2, 0], [[5, 0]], __RING); o.murk = A && A.ok && __looks();
            elementEffects.length = 0; A = __tech('blightspider', [[2, 0], [3, 0]]); if (!A) return null; o.threadPlayed = __card(A.f, 'move', 'toxic_thread', A.foes[1], A.foes).played; o.thread = __looks();
            elementEffects.length = 0; A = __tech('coralcrab', [[2, 0]]); if (!A) return null; o.rootPlayed = __card(A.f, 'move', 'taproot', A.foes[0], A.foes).played; o.root = __looks();
            techSecondClear(); return o; })()`);
        ok(r, 'no room');
        const one = (k, type, by) => { ok(r[k] && r[k].length === 1, k + ': one look, got ' + JSON.stringify(r[k])); same(r[k][0].type, type, k + ': its kind'); same(r[k][0].by, by, k + ': its Technician\'s'); return r[k][0]; };
        let L = one('vent', 'magmavent', 'thermite'); same(L.held, true, 'the vent held'); ok(L.life > 1000, 'its life out of reach: ' + L.life); same(L.cb, true, 'the vent: none of MAGMA VENT\'s own bites (_cbHeld)'); ok(L.burst < -1000, 'no burst as it opens');
        L = one('orb', 'tsorb', 'hovershell'); same(L.held, true, 'the orb held'); same(L.near, 1, 'its reach drawn: 1 hex');
        L = one('wall', 'tswall', 'igloo'); same(JSON.stringify([L.held, L.n, L.keys, L.hp0]), '[true,2,2,12]', 'the wall: held, its 2 hexes, 12 health a hex');
        L = one('field', 'tsfield', 'gooproxy'); same(JSON.stringify([L.held, L.n]), '[true,7]', 'the field: held, its 7 hexes');
        L = one('murk', 'tsmurk', 'divepod'); same(JSON.stringify([L.held, L.n]), '[true,7]', 'the murk: held, its 7 hexes');
        same(r.threadPlayed, true, 'TOXIC THREAD played'); L = one('thread', 'tsthread', 'blightspider'); same(JSON.stringify([L.held, L.n]), '[true,1]', 'the thread: held, its trail\'s 1 hex'); ok(L.fly >= 8 && L.fly <= 20, 'the blob\'s flight in frames: ' + L.fly);
        same(r.rootPlayed, true, 'TAPROOT played'); L = one('root', 'tsroot', 'coralcrab'); same(JSON.stringify([L.held, L.on]), '[true,true]', 'the roots: held, on their enemy');
    });
    check('a look fades out (life 24 or less) when its zone ends: its turns spent, an orb popped (an enemy\'s fizzle the bigger), its enemy free of the roots; a card battle\'s own end of turn does not cut it short', () => {
        const r = J(`(function(){ const o = {}, gone = () => __looks().map(L => L.held ? 'held' : (L.life <= 24 ? 'fades' : 'LIVE ' + L.life)).join();
            let A = __tile('gooproxy', 'phase_field', [2, 0], [[5, 0]], __RING); if (!A) return null; cardShapeStays('you'); o.field1 = gone(); cardShapeStays('you'); o.field2 = gone(); o.list = _ts.fx.length;
            A = __tile('hovershell', 'ion_orb', [1, 0], [[2, 0], [-2, 0]], [[1, 0], [0, 1]]); __put(A.foes[1], A.at); techSecondStep(A.foes[1], A.at); o.fizzle = [gone(), __looks()[0].pop];
            A = __tile('hovershell', 'ion_orb', [1, 0], [[2, 0], [-2, 0]], [[1, 0], [0, 1]]); __put(A.f, A.at); techSecondStep(A.f, A.at); o.popped = [gone(), __looks()[0].pop];
            A = __tile('thermite', 'thermal_vent', [2, 0], [[2, 0], [4, 0]], [[1, 0]]); cardShapeStays('foes'); o.bite = __looks()[0].burst; cardShapeStays('you'); o.vent1 = gone(); cardShapeStays('you'); o.vent2 = gone();
            elementEffects.length = 0; A = __tech('coralcrab', [[2, 0]]); __card(A.f, 'move', 'taproot', A.foes[0], A.foes); o.root1 = gone(); techSecondUnroot([A.foes[0]]); o.root2 = gone();
            techSecondClear(); return o; })()`);
        ok(r, 'no room');
        same(r.field1, 'held', 'the field after its first of your turns: held'); same(r.field2, 'fades', 'after its second, its turns spent: it fades'); same(r.list, 0, 'none left to watch');
        same(JSON.stringify(r.fizzle), '["fades",2]', 'an enemy steps on the orb: it fizzles, the bigger burst'); same(JSON.stringify(r.popped), '["fades",1]', 'one of yours steps on it: it pops');
        ok(r.bite >= 0, 'the enemy on the vent as the enemies\' turn begins: its look bursts (' + r.bite + ')'); same(r.vent1, 'held', 'the vent after one of your turns: held (the battle\'s own end of turn leaves it be)'); same(r.vent2, 'fades', 'after its second: it fades');
        same(r.root1, 'held', 'the roots held on their enemy'); same(r.root2, 'fades', 'the enemy free: the roots fade');
    });
    check('the battle\'s end fades every look', () => {
        const r = J(`(function(){ let A = __tile('divepod', 'murk', [2, 0], [[5, 0]], __RING); if (!A) return null; const at = __hex(A.P, [-1, 0]); techSecondFire(A.f, 'phase_field', cardShapeFor(A.f, 'move', 'phase_field', { x: at[0], y: at[1], tile: true }));
            const n = __looks().length; cardBattleEnd(); return { n, after: __looks().filter(L => L.held || L.life > 24).length, list: _ts.fx.length }; })()`);
        ok(r, 'no room'); ok(r.n >= 1, 'looks made: ' + r.n); same(r.after, 0, 'none held or live after the battle'); same(r.list, 0, 'none left to watch');
    });
    check('BLADE ROLL: the Hammer Slug\'s own roll, from where it stood to where it ends; the ball rolls alone (the Slug already there, hidden while it rolls), slices no one again (no damage), and marks those it passes', () => {
        const r = J(`(function(){ elementEffects.length = 0; const A = __tech('hammerslug', [[1, 0], [2, 0]], [[3, 0], [0, 1], [1, 1], [2, 1], [3, 1]]); if (!A) return null; for (const q of A.foes) q.stunned = 1e9;   /* (stunned: they lose their turn, CARD-BATTLES.md §2.99) */
            const S = cardShapeFor(A.f, 'move', 'goo_roll', A.foes[1]), p0 = [A.f.x, A.f.y]; const fired = techSecondFire(A.f, 'goo_roll', S); const end = [A.f.x, A.f.y], hurt = JSON.stringify(__lost(A.foes));
            const e = elementEffects.find(x => x._ts && x.type === 'bladeroll'); if (!e) return { fired, e: null }; const o = { fired, from: Math.hypot(e.x0 - p0[0], e.y0 - p0[1]), len: +e.len.toFixed(3), far: +Math.hypot(end[0] - p0[0], end[1] - p0[1]).toFixed(3), hidden: A.f._fxHideUntil > frame, held: !!e._tsHeld };
            for (let i = 0; e.life > 0 && i < 500; i++) { e.life--; bladeRollTick(e); }
            o.still = A.f.x === end[0] && A.f.y === end[1]; o.ball = +Math.hypot(e.x - end[0], e.y - end[1]).toFixed(3); o.hit = e.hit.length; o.same = JSON.stringify(__lost(A.foes)) === hurt; techSecondClear(); return o; })()`);
        ok(r, 'no room'); same(r.fired, true, 'played'); ok(r.from < 1e-6, 'from where it stood'); same(r.len, r.far, 'its length: from there to where it ends'); same(r.held, false, 'not held: a roll once');
        same(r.hidden, true, 'the Slug hidden while its ball rolls'); same(r.still, true, 'the Slug not moved by its look'); ok(r.ball < 0.01, 'the ball ends where the Slug is: ' + r.ball);
        same(r.hit, 2, 'the two it passed marked'); same(r.same, true, 'no damage from the look');
    });

    group('THE BLOCK RULE: no elemental or earthquake attack is blocked (the owner: "Every elemental attack", "Rule now")');
    run(`globalThis.__blow = (hitType, el, guard) => { const A = __tech('hammerslug', [[1, 0]]); if (!A) return null; const f = A.f, a = A.foes[0]; a.element = el || undefined; a.power = 10;
            const one = (block) => { f.health = f.maxHealth = 1e6; f.shielded = false; f.shieldAmount = 0; f._cbBlock = block; f._cbPerfect = !!(block && guard); applyDamage(f, 10, a, null, false, false, { type: hitType }); const d = 1e6 - f.health; const left = f._cbPerfect; f._cbBlock = false; f._cbPerfect = false; return [d, left]; };
            const open = one(false), shut = one(true); return { open: +open[0].toFixed(4), shut: +shut[0].toFixed(4), ratio: +(shut[0] / open[0]).toFixed(3), perfectLeft: shut[1] }; };`);
    check('BLOCK halves a plain (physical, no element) blow; an elemental or earthquake blow it does not touch; an enemy with an element: only its physical half is halved', () => {
        const r = J(`({ plain: __blow('slashing'), elem: __blow('elemental', 'fire'), quake: __blow('earthquake'), mixed: __blow('slashing', 'fire') })`);
        ok(r.plain, 'no room'); same(r.plain.ratio, 0.5, 'a plain blow, halved'); same(r.elem.ratio, 1, 'an elemental blow, whole'); same(r.quake.ratio, 1, 'an earthquake blow, whole');
        ok(r.mixed.ratio > 0.5 && r.mixed.ratio < 1, 'a mixed blow: its physical half halved, its elemental half whole: ' + r.mixed.ratio);
    });
    check('PERFECT BLOCK stops a plain blow (and is spent); against an elemental or earthquake blow it does nothing and waits for one it can block ("We need a new class of block cards": none yet)', () => {
        const r = J(`({ plain: __blow('slashing', null, true), elem: __blow('elemental', 'fire', true), quake: __blow('earthquake', null, true) })`);
        ok(r.plain, 'no room'); same(JSON.stringify([r.plain.shut, r.plain.perfectLeft]), '[0,false]', 'a plain blow: nothing, the guard spent');
        same(JSON.stringify([r.elem.ratio, r.elem.perfectLeft]), '[1,true]', 'an elemental blow: whole, the guard kept'); same(JSON.stringify([r.quake.ratio, r.quake.perfectLeft]), '[1,true]', 'an earthquake blow: whole, the guard kept');
    });
    check('switched off (DMG_UNBLOCK.on false): BLOCK halves every blow, as before', () => {
        const r = J(`(function(){ DMG_UNBLOCK.on = false; const o = { elem: __blow('elemental', 'fire'), quake: __blow('earthquake') }; DMG_UNBLOCK.on = true; return o; })()`);
        ok(r.elem, 'no room'); same(r.elem.ratio, 0.5, 'an elemental blow halved'); same(r.quake.ratio, 0.5, 'an earthquake blow halved');
    });

    console.log(failures ? `\n${failures} failed` : '\nall passed');
    process.exit(failures ? 1 : 0);
})();
