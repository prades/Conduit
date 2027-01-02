// ENERGY AT A PRICE (the owner, 2026-12-29: "Make cards that provide energy but take your next turn, or cut your attack/hp stacker too"; js/loadedenergy.js, docs/CARD-REDESIGN.md §6.17): SNOOZE BUTTON, BROWNOUT, PLASMA DRIVE and
// RUNNING TAB, in real battles, yours and a robot's.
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
    run(`CIRCUIT.arena.forms[0] = CIRCUIT.robots.find(r => r.id === 'carrier_fire').grow[0] = 1;   /* (one enemy, as these cards are measured on; the Carriers send two since 2027-01-02) */
        gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.power = 10; f.health = f.maxHealth = 1000; f.cards = [null, null]; });
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };
        globalThis.__DECK = { 'tactic:snooze_button': 3, 'tactic:brownout': 3, 'tactic:plasma_drive': 3, 'tactic:running_tab': 5, 'tactic:focus': 2, 'energy:toxic': 6, 'energy:flux': 6 };
        globalThis.__go = (id, deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); deck = deck || __DECK; deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i);
            if (!__fight(id || 'carrier_fire')) return false; for (const u of _cbSquad().concat(_cb.foes)) if (u) { u.health = u.maxHealth = 1e6; } return true; };
        globalThis.__deal = (tac, en) => { const T = _cb.tc, E = _cb.en; for (const id of T.hand.splice(0)) T.pool.push(id); for (const el of E.hand.splice(0)) E.pool.push(el); for (const id of tac) { const i = T.pool.indexOf(id); if (i >= 0) T.pool.splice(i, 1); T.hand.push(id); } for (const el of en || []) { const i = E.pool.indexOf(el); if (i >= 0) E.pool.splice(i, 1); E.hand.push(el); } T.fresh = []; _cb.pile = null; _cbPileSync(_cb); };
        globalThis.__u = r => _cbSquad().find(u => u.role === r);
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) cardBattlePlay(__u('camper'), 'block'); if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };
        globalThis.__log = re => (_cb.log || []).map(l => l.t || l.text || '').filter(t => re.test(t));
        globalThis.__single = u => cardBattleSingle(u, 'basic', null);
        /* the roll asked with the worst of dice: it misses with the chance it was given (100: it rolls none) */ globalThis.__chance = (u, t) => { const q = CARD_BATTLE.deal.rnd; CARD_BATTLE.deal.rnd = () => 0.99999; try { const m = _cbRolls(u, t, __single(u), false, false, 'basic'); return m ? Math.round(m.p * 100) : 100; } finally { CARD_BATTLE.deal.rnd = q; } };`);

    const IDS = ['snooze_button', 'brownout', 'plasma_drive', 'running_tab'];
    group('THE CARDS');
    const D = J(`${JSON.stringify(IDS)}.map(id => { const C = CARD_CHANCE[id], I = cardInfo({ k: 'tactic', id }); return { d: [C.name, tacticType(id), C.el || '-', ['brawler', 'sniper', 'camper'].map(r => tacticCostFor(id, r)).join(''), cardMakerOf(id), cardArchetypes(id).join('+'), cardBackOf(id), !!C.quick].join('|'), face: C.face, info: !!I && !!I.good && !!I.bad && /arvest/.test(I.know), stack: tacticStacker(id) }; })`);
    check('four cards of MOREWATT!\'s, free, for any follower, HARVEST\'s, three of them QUICK; each face says what it gives and what it takes; one is a STACKER', () => {
        same(D.map(d => d.d), ['SNOOZE BUTTON', 'BROWNOUT', 'PLASMA DRIVE', 'RUNNING TAB'].map(n => n + '|action|-|000|morewatt|harvest|energy|' + (n !== 'SNOOZE BUTTON')), 'the cards'); ok(D.every((d, i) => (i ? /^Gain .*<<But:>>/ : /^It waits.*Next round.*\{\{2\}\}.*\{\{15%\}\}.*it can act.*Then.*it waits again/).test(d.face) && d.info), 'words'); same(D.map(d => d.stack), [false, false, false, true], 'the STACKER');
        same(J(`[tacticStack('running_tab', '').steps.map(s => s.join(':')).join(), /adds <b>\\+1<\\/b> energy\\. The most is <b>\\+4<\\/b>/.test(cardStackHTML('running_tab', ''))]`), ['1:1,2:2,3:3,4:4', true], 'why it is one');
        for (const id of IDS) ok(fs.existsSync(path.join(ROOT, 'img/goods', id + '.webp')), 'the picture of ' + id);
    });

    group('IN A BATTLE');
    const B = J(`(function(){ const o = {}; o.go = __go(); const f = __u('brawler'), g = __u('sniper'), c = __u('camper'), foe = _cb.foes.filter(_cbFoeOk)[0], say = () => String((_cb.say || {}).text || ''), next = () => { for (const u of _cbSquad()) if (u) u._cbQuickAt = null; };
        for (const u of _cbSquad()) if (u) u.health = u.maxHealth = 1000; _cb.en.on.clear();
        const raw = f.power, blow = () => { const h = foe.health; f._cbDice = null; const T = _cb.turn; _cb.turn = { who: 'act', f, kind: 'basic' }; const k = cardBattleSet3Mult(f, foe); _cb.turn = T; return Math.round(k * 100); };
        __deal(['snooze_button'], []); o.nap = [cardBattlePlay(f, 'chance', 'snooze_button', true), cardBattleEnergyOf(f).join(), _cb.acted.has(f), _cbResting(f), say()]; o.wait = cardBattleCharged(f).map(t => t.tag).join(); o.mark0 = fxEntries(f).map(e => e.id).join();
        o.back = [cardBattleTcRefund(f, 'snooze_button'), !!f._cbSnooze, _cb.acted.has(f), _cb.tc.hand.join()]; o.again = cardBattlePlay(f, 'chance', 'snooze_button', true); _cb.inst.level = 4; _cbStoreOf(_cb).length = 0;
        o.harvest = [0]; o.once = (__deal(['spare_change', 'plasma_drive'], []), [0]);
        __deal(['brownout'], []); o.dim0 = blow(); o.dim = [cardBattlePlay(g, 'chance', 'brownout', true), cardBattleEnergyOf(g).join(), cardDimMult(g), cardDimMult(f)]; g._cbDim && (f._cbDim = g._cbDim); o.dim1 = blow(); f._cbDim = null; o.dmgR = g._cbDim.r - _cb.round;
        next(); __deal(['plasma_drive'], []); o.hp = [cardBattlePlay(c, 'chance', 'plasma_drive', true), cardBattleEnergyOf(c).join(), c.health]; next(); c.health = 150; __deal(['plasma_drive'], []); o.no = [cardBattlePlay(c, 'chance', 'plasma_drive', true), say(), c.health, _cb.tc.hand.join()]; c.health = 1000;
        _cb.en.on.clear(); o.tab = []; for (let i = 0; i < 5; i++) { next(); __deal(['running_tab'], []); const n = cardBattleEnergyOf(c).length, h = c.health = 1000; if (i === 1) o.now = _ciStackNow('running_tab'); cardBattlePlay(c, 'chance', 'running_tab', true); o.tab.push((cardBattleEnergyOf(c).length - n) + ':' + (h - c.health)); }
        o.marks = [fxEntries(f).map(e => e.id).join(), fxEntries(g).map(e => e.id).join()]; f.health = f.maxHealth = 1e6; for (const u of _cbSquad()) if (u) u.health = u.maxHealth = 1e6; __deal([], []); const n0 = _cb.round; o.end = __end(); o.round = _cb.round - n0;
        o.awake = [_cbResting(f), _cb.acted.has(f), cardBattleEnergyOf(f).join(), cardBattleCharged(f).map(t => t.tag).join(), __log(/AWAKE/).length]; _cb.inst.level = 4; _cbStoreOf(_cb).length = 0; o.harvest = [cardBattleEnergyBank(f, 0), cardBattleEnergyBank(f, 0), cardBattleEnergyOf(f).length, _cbStoreOf(_cb).join()]; o.act = !!cardBattlePlay(f, 'block', null); for (const u of _cbSquad()) if (u) u.health = u.maxHealth = 1e6;
        o.dim2 = cardDimMult(g); __deal([], []); __end(); o.asleep = [_cbResting(f), _cb.acted.has(f), cardBattleCharged(f)[0].tag, __log(/SNOOZING/).length > 0]; o.dim3 = cardDimMult(g); for (const u of _cbSquad()) if (u) u.health = u.maxHealth = 1e6; __deal([], []); __end(); o.after = [_cbResting(f), _cb.acted.has(f)];
        __deal(['plasma_drive', 'running_tab'], []); cardBattlePlay(f, 'chance', 'plasma_drive', true); o.once = [cardBattlePlay(f, 'chance', 'running_tab', true), say()];
        __go(); o.fresh = [cardTabN(_cb), ..._cbSquad().map(u => (u._cbDim ? 1 : 0) + (u._cbRest || 0) + (u._cbSnooze || 0))].join(''); return o; })()`);
    check('SNOOZE BUTTON (the owner: "Wait one turn get 2 energy wait the turn after", "Gets to move/attack that charged round"): it is its turn; next round it has 2 energy of its element and acts; the round after it gets no order; then as before', () => { ok(B.go, 'a battle'); same(B.nap.slice(0, 4), [true, '', true, false], B.nap[4]); same(B.wait, 'SNOOZING \u00b7 +2 NEXT ROUND', 'its plate'); ok(B.end && B.round === 1, 'the round played out'); same(B.awake, [false, false, 'fire,fire', 'RESTS NEXT ROUND', 1], 'awake'); ok(B.act, 'it acts'); same(B.asleep, [true, true, 'SNOOZING \u00b7 NO ORDER', true], 'waiting'); same(B.after, [false, false], 'after'); });
    check('taken back before END TURN, it has its turn again and the card is in the hand', () => { same(B.back, [true, false, false, 'snooze_button'], 'taken back'); ok(B.again, 'played again'); });
    check('that energy is HARVESTED into the bank like any other', () => same(B.harvest, [true, true, 0, 'fire,fire'], 'the bank'));
    check('one quick card a follower a round', () => { same(B.once[0], false, 'a second'); ok(/ONE QUICK CARD A ROUND/.test(B.once[1]), B.once[1]); });
    check('BROWNOUT: 2 energy; its own attacks do half damage (25% less till 2027-01-02) this round and the next, nobody else\'s, then as before', () => { same(B.dim, [true, 'toxic,toxic', 0.5, 1], 'on it'); same([B.dim0, B.dim1], [100, 50], 'a blow'); same([B.dmgR, B.dim2, B.dim3], [1, 0.5, 1], 'how long'); });
    check('PLASMA DRIVE: 2 energy for 25% of its health (15% till 2027-01-02); refused, the card kept, when that would be its last', () => { same(B.hp, [true, 'ice,ice', 750], 'the price'); same([B.no[0], B.no[2], B.no[3]], [false, 150, 'plasma_drive'], B.no[1]); ok(/NOT ENOUGH HEALTH/.test(B.no[1]), B.no[1]); });
    check('RUNNING TAB: 1, 2, 3, then 4 energy, 4 at most, for 5% of its health each; the pane counts them; the next battle starts from none', () => { same(B.tab, ['1:50', '2:100', '3:150', '4:200', '4:200'], 'the tabs'); same(B.now, 2, 'the pane'); same(B.fresh, '0000', 'the next battle'); });
    check('each is marked on its follower: what it waits on', () => { ok(/snooze_button/.test(B.mark0), B.mark0); ok(/snooze_button/.test(B.marks[0]), B.marks[0]); ok(/brownout/.test(B.marks[1]), B.marks[1]); });

    group('THE ROBOTS, BY THE SAME RULES');
    const R = J(`(function(){ const o = {}; o.go = __go('carrier_electric'); const R = _cb.rob, a = _cb.foes.filter(_cbFoeOk)[0]; for (const u of _cb.foes) if (u) u.health = u.maxHealth = 1000; const slot = id => { R.en.on.clear(); a.health = 1000; const P = { mods: [], act: id, paid: [] }; R.plays = new Map([[a, P]]); circuitCardsSlot(a, null, false); return [(R.en.on.get(a) || []).length, 1000 - a.health]; };
        o.play = ${JSON.stringify(IDS)}.map(slot); o.tab2 = slot('running_tab'); o.mine = cardTabN(_cb); o.rest = [a._cbSnooze === _cb.round]; R.en.on.clear(); const hw = a.health; _cb.round++; cardSnoozeWake(); o.woke = hw - a.health; o.rest.push((R.en.on.get(a) || []).length, a._cbRest - _cb.round, cardRestWord(a)); _cb.round--; a._cbRest = 0; o.dim = cardDimMult(a); o.hit = cardBattleSet3Mult(a, _cbSquad()[0]);
        R.plays = new Map(); R.en.on.clear(); R.en.hand = []; _cbStoreOf(R).length = 0; const pick = (hand, reach, hp, cost) => { R.tc.hand = hand.slice(); a.health = hp; return _ccLoad(R, a, reach, [cost]); };
        o.pick = [pick(['brownout'], false, 1000, 2), pick(['brownout'], true, 1000, 2), pick(['plasma_drive'], true, 1000, 2), pick(['plasma_drive'], true, 600, 2), pick(['plasma_drive'], true, 1000, 6)];
        const n = L => Object.values(L).reduce((p, q) => p + q, 0); o.decks = CIRCUIT_DECKS.carrier_electric.stages.map(s => n(s.tactics) + ':' + (s.tactics.plasma_drive || 0)).join(); return o; })()`);
    check('its forms are loaded and pay as yours do, and its RUNNING TABs are its own count', () => { ok(R.go, 'a battle'); same(R.play, [[0, 0], [2, 0], [2, 250], [1, 50]], 'each'); same(R.tab2, [2, 100], 'its second tab'); same(R.mine, 0, 'yours'); same(R.rest, [true, 2, 1, 'SNOOZING'], 'its nap'); same(R.woke, 150, 'what waking costs: 15% of its health (the owner, 2027-01-02)'); same([R.dim, R.hit], [0.5, 0.5], 'its blows'); });
    check('it plays one only when the energy pays for something it is short of: BROWNOUT not by a form that can strike, no blood from one under half its health', () => same(R.pick, ['brownout', null, 'plasma_drive', null, null], 'when'));
    check('the ELECTRIC CARRIER holds PLASMA DRIVE in its last two decks, their sizes as they were', () => same(R.decks, '10:0,11:0,12:1,13:1', 'decks'));


    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
