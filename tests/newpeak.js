// NEWPEAK'S TRAIT AND ITS FIVE CARDS (the owner, 2026-12-29, by question box: its trait "STAYS FRESH", "A NEWPEAK card you didn't play stays in your hand for next round, while your other unplayed cards go back into the
// deck"; its PRECISION card "PASS IT ON", "Every bad status on your squad jumps to one enemy"; "Should build cards that poison the user with that combo": DOUBLE DOSE, HEAD RUSH, COLD SWEAT, BITTER END, "2 turns";
// docs/CARD-REDESIGN.md §6.15; js/cardburn.js) and ONE CHANCE, NOT TWO (the owner, the same day, of QUILLSTONE and FROST MAW: "One chance, 15%"; js/elements.js). Checked in real battles, yours and a robot's.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
const near = (a, b, m, e) => ok(Math.abs(a - b) <= (e || 0.011), `${m}: expected about ${b}, got ${a}`);
(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {} vm.runInContext('TEAMWORK.on = false', context);   // (TEAMWORK, js/teamwork.js, off here: this suite plays many cards of one company in one battle and reads what each does alone; tests/teamwork.js has TEAMWORK's own)
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.power = 10; f.health = f.maxHealth = 1000; f.cards = [null, null]; });
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };
        globalThis.__DECK = { 'tactic:pass_it_on': 2, 'tactic:double_dose': 2, 'tactic:bitter_end': 2, 'tactic:head_rush': 2, 'tactic:cold_sweat': 2, 'tactic:pierce': 2, 'energy:toxic': 6, 'energy:flux': 3, 'energy:ice': 3 };
        globalThis.__go = (id, deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); deck = deck || __DECK; deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i);
            if (!__fight(id || 'carrier_fire')) return false; for (const u of _cbSquad().concat(_cb.foes)) if (u) { u.health = u.maxHealth = 1e6; } return true; };
        globalThis.__deal = (tac, en) => { const T = _cb.tc, E = _cb.en; for (const id of T.hand.splice(0)) T.pool.push(id); for (const el of E.hand.splice(0)) E.pool.push(el); for (const id of tac) { const i = T.pool.indexOf(id); if (i >= 0) T.pool.splice(i, 1); T.hand.push(id); } for (const el of en || []) { const i = E.pool.indexOf(el); if (i >= 0) E.pool.splice(i, 1); E.hand.push(el); } T.fresh = []; _cb.pile = null; _cbPileSync(_cb); };
        globalThis.__u = r => _cbSquad().find(u => u.role === r);
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) cardBattlePlay(__u('camper'), 'block'); if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };
        globalThis.__wipe = () => { for (const u of _cbSquad().concat(_cb.foes)) if (u) { for (const k of _CB_HARM) u[k] = 0; u.frozen = false; u.poisonDamage = u.burnDamage = 0; u.toxicWeakenFactor = undefined; } };
        globalThis.__log = re => (_cb.log || []).map(l => l.t || l.text || '').filter(t => re.test(t));
        globalThis.__all = H => H.tc.pool.length + H.en.pool.length + H.tc.hand.length + H.en.hand.length + H.tc.used.length + H.en.used.length + _cbStoreOf(H).length + [...H.en.on.values()].reduce((n, L) => n + L.length, 0) + (H.tc.dull || []).length;`);

    group('THE FIVE CARDS');
    const D = J(`(function(){ const o = {}, ids = ['pass_it_on', 'double_dose', 'bitter_end', 'head_rush', 'cold_sweat'], roles = ['brawler', 'sniper', 'camper'];
        o.defs = ids.map(id => [CARD_CHANCE[id].name, tacticType(id), CARD_CHANCE[id].el, roles.map(r => tacticCostFor(id, r)).join(''), cardMakerOf(id), tacticRarity(id), cardArchetypes(id).join('+'), !!CARD_CHANCE[id].quick].join('|')).join(' / ');
        o.turns = ids.map(id => CARD_CHANCE[id].side || 0).join(); o.stack = tacticStack('bitter_end').steps.map(s => s.join(':')).join();
        o.pack = EQUIP_PACKS_MAKER.map(p => p.guaranteed.rarity).join(); o.info = ids.map(id => { const I = cardInfo({ k: 'tactic', id }); return !!I && I.know.length > 10 && !!I.good && !!I.bad && I.words.some(w => w[0] === 'STAYS FRESH'); }).join(); o.other = cardInfo({ k: 'tactic', id: 'pierce' }).words.some(w => w[0] === 'STAYS FRESH');
        o.sideInfo = ids.map(id => /POISONED costs/.test(cardInfo({ k: 'tactic', id }).know) ? 1 : 0).join(''); return o; })()`);
    check('as the owner picked them: PASS IT ON costs 3 and is PRECISION, played at an enemy; DOUBLE DOSE (1) and BITTER END (2) go on an attack, COLD SWEAT (1) on a block, HEAD RUSH is free and a quick ACTION card; any class, NEWPEAK\'s; three of them poison for 2 turns', () => {
        same(D.defs, 'PASS IT ON|action|toxic|333|newpeak|precision|status+heal|false / DOUBLE DOSE|modify|toxic|111|newpeak|unrefined|attack|false / BITTER END|modify|toxic|222|newpeak|refined|attack|false / HEAD RUSH|action|flux|000|newpeak|unrefined|supply|true / COLD SWEAT|modify|ice|111|newpeak|unrefined|block|false', 'the five');
        same(D.turns, '0,2,0,2,2', 'the poison\'s turns');
    });
    check('NEWPEAK\'s pack is sure of a PRECISION card now, as the other companies\'; each card\'s pane says STAYS FRESH, what is good to know and when to play it; BITTER END is a STACKER, +50% a status; another company\'s card says nothing of it', () => {
        ok(D.pack.split(',').every(r => r === 'precision'), 'the packs: ' + D.pack); same(D.info, 'true,true,true,true,true', 'the panes'); same(D.other, false, 'PIERCE'); same(D.stack, '1:50,2:100,3:150', 'its steps'); same(D.sideInfo, '01011', 'the three that poison say what it costs');
    });

    group('STAYS FRESH');
    const S = J(`(function(){ const o = {}; __go(); _cb.inst.level = 2; __deal(['double_dose', 'pierce'], ['toxic']); const n0 = __all(_cb); o.held0 = Object.keys(cardFreshHeld(_cb)).length; __end();
        o.r2 = [_cb.tc.hand.indexOf('double_dose') >= 0, _cb.tc.hand.length + _cb.en.hand.length, __all(_cb) === n0, _cb.tc.fresh.join(), JSON.stringify(cardFreshHeld(_cb))]; __end(); o.r3 = [_cb.tc.hand.indexOf('double_dose') >= 0, __all(_cb) === n0];
        /* never over the hand's seven */ __deal(['double_dose', 'bitter_end', 'head_rush', 'cold_sweat', 'pass_it_on', 'pierce'], []); _cb.inst.level = 9; __end(); o.max = [_cb.tc.hand.length + _cb.en.hand.length, ['double_dose', 'bitter_end', 'head_rush', 'cold_sweat', 'pass_it_on'].every(id => _cb.tc.hand.indexOf(id) >= 0), __all(_cb) === n0];
        /* thrown away with DISCARD, it goes */ _cb.inst.level = 1; __deal(['double_dose'], []); cardBattleDull('tactic', 'double_dose'); const u0 = _cb.tc.used.filter(x => x === 'double_dose').length; __end(); o.dull = [_cb.tc.used.filter(x => x === 'double_dose').length - u0];
        /* played, it goes */ const f = __u('brawler'); __wipe(); __deal(['head_rush'], []); o.play = cardBattlePlay(f, 'chance', 'head_rush', true); __end(); o.gone = _cb.tc.used.indexOf('head_rush') >= 0;
        const L = circuitTutorialLesson; circuitTutorialLesson = () => ({ match: 'next' }); _cb.tc.fresh = ['pierce']; o.tut = Object.keys(cardFreshHeld(_cb)).length; circuitTutorialLesson = L; return o; })()`);
    check('a NEWPEAK card you did not play is in your hand next round, and the round after, with a new hand of your Instinct level drawn as well (level 2: 3 cards); PIERCE went back into the deck; no card lost', () => {
        same(S.held0, 0, 'none on the first round'); ok(S.r2[0], 'still in the hand'); same(S.r2[1], 3, 'the hand: the two new and the one that stayed'); same(S.r2[2], true, 'every card'); ok(/^double_dose(,|$)/.test(S.r2[3]), 'the ones that stayed: ' + S.r2[3]); ok(/"double_dose":1/.test(S.r2[4]), 'marked: ' + S.r2[4]); same(JSON.stringify(S.r3), '[true,true]', 'the round after');
    });
    check('five of them stay together, the hand never over seven; one thrown away with DISCARD goes to the discard pile, and one played is gone as any card', () => {
        same(JSON.stringify(S.max), '[7,true,true]', 'five stayed, two drawn'); same(S.dull[0], 1, 'thrown away'); same(JSON.stringify([S.play, S.gone]), '[true,true]', 'played'); same(S.tut, 0, 'not in the tutorial\'s battles, which keep the whole hand');
    });
    const Rs = J(`(function(){ const o = {}; __go('carrier_toxic'); const R = _cb.rob; const all = () => R.tc.pool.length + R.en.pool.length + R.tc.hand.length + R.en.hand.length + _cbStoreOf(R).length; _cb.round = 3; R.inst.level = 1; R.tc.pool = ['seep', 'seep', 'fester', 'corrode']; R.tc.hand = ['double_dose', 'seep']; R.en.pool = ['toxic']; R.en.hand = []; R.pile = null; const n0 = all(); R.freshAt = 0; R.tc.freshAt = 0; R.opened = true; _ccDraw();
        o.hand = [R.tc.hand.indexOf('double_dose') >= 0, R.tc.hand.length + R.en.hand.length, all() === n0]; return o; })()`);
    check('a robot\'s NEWPEAK card stays in its hand by the same rule, its new card drawn as well', () => { same(JSON.stringify(Rs.hand), '[true,2,true]', 'kept, and one new'); });

    group('SIDE EFFECTS: THE POISON, YOURS');
    const P = J(`(function(){ const o = {}; __go(); __wipe(); const f = __u('brawler'), a = _cb.foes.filter(_cbFoeOk)[0], N = _cbTurnFrames(1); _cb.inst.level = 5; for (const x of _cb.foes) { x.slots; } const q = _cbSq(a); _cb.slots.set(f, _cb.slots.get(f));
        const can = _cbCanHit; _cbCanHit = (u, t, k, id) => u === f ? true : can(u, t, k, id); try {
        __deal(['double_dose', 'cold_sweat', 'head_rush'], ['toxic', 'toxic', 'ice']); o.play = [cardBattlePlay(f, 'chance', 'double_dose', a), String((_cb.say || {}).text || '')]; o.on = [f.poisoned, 2 * N, Math.round(f.poisonDamage * 100) / 100, Math.round(10 * FOLLOWER_POISON.perTick * 100) / 100];
        o.back = [cardBattleTcRefund(f, 'double_dose'), f.poisoned, f.poisonDamage || 0, _cb.tc.hand.indexOf('double_dose') >= 0];
        /* poisoned already, a little: as before, after it is taken back */ f.poisoned = N; f.poisonDamage = 0.1; cardBattlePlay(f, 'chance', 'double_dose', a); o.more = [f.poisoned, f.poisonDamage > 0.1]; cardBattleTcRefund(f, 'double_dose'); o.more2 = [f.poisoned, f.poisonDamage];
        /* UNDO, the same */ f.poisoned = 0; f.poisonDamage = 0; cardBattlePlay(f, 'chance', 'double_dose', a); const p1 = f.poisoned; __steps(1, () => false); for (let i = 0; i < 4 && cardBattleTcPlaced(f).length; i++) cardBattleUndo(); o.undo = [p1 > 0, f.poisoned, cardBattleTcPlaced(f).length];
        /* washed off, the card is used: it cannot be taken back for nothing */ cardBattlePlay(f, 'chance', 'double_dose', a); _cbTcWash(f); o.washed = [f.poisoned, cardBattleTcPlaced(f).length, cardBattleTcRefund(f, 'double_dose')];
        } finally { _cbCanHit = can; } return o; })()`);
    check('DOUBLE DOSE on an attack: your follower is POISONED for 2 turns as you play it, by its own strength, and the banner says so', () => {
        same(P.play[0], true, 'played: ' + P.play[1]); same(P.on[0], P.on[1], 'two turns of poison'); same(P.on[2], P.on[3], 'its tick'); ok(/POISONED 2 TURNS/.test(P.play[1]), P.play[1]);
    });
    check('taken back (its tap, or UNDO), the poison goes with it, and one it carried before is as it was; washed off or passed on, the card is used and cannot be taken back', () => {
        same(JSON.stringify(P.back), '[true,0,0,true]', 'taken back'); ok(P.more[0] > 120 && P.more[1], 'more poison: ' + P.more); same(JSON.stringify(P.more2), '[120,0.1]', 'as before'); same(JSON.stringify(P.undo), '[true,0,0]', 'UNDO'); same(JSON.stringify(P.washed), '[0,0,false]', 'washed off');
    });
    const T = J(`(function(){ const o = {}; __go(); __wipe(); const f = __u('camper'); _cb.inst.level = 5; for (const a of _cb.foes) a.power = 0.0001; __deal(['cold_sweat', 'head_rush'], ['ice']); f.power = 10; const h0 = f.health; o.play = cardBattlePlay(f, 'chance', 'cold_sweat', true); o.block = [f._cbBlock === true, f._cbPerfect === true, f.poisoned === _cbTurnFrames(2)];
        const lost = []; for (let i = 0; i < 3; i++) { const h = f.health; __end(); lost.push(Math.round((h - f.health) * 10) / 10); } o.lost = lost; o.each = 10 * FOLLOWER_POISON.perTick * Math.floor(_cbTurnFrames(1) / DOT_TICK) * defenseMult(f, null);
        /* the poison's own damage is no blow: the block still stops the first hit after it */ { const a = _cb.foes.filter(_cbFoeOk)[0]; __wipe(); f._cbBlock = f._cbPerfect = true; applyFollowerPoison(f, 0.6, _cbTurnFrames(2)); const h1 = f.health; for (let i = 0; i < _cbTurnFrames(1); i++) statusTimersStep(f, 'act'); const h2 = f.health; applyDamage(f, 500, a); const h3 = f.health; applyDamage(f, 500, a); o.tick = [h1 > h2, h2 - h3, h3 > f.health]; f._cbBlock = f._cbPerfect = false; }
        /* HEAD RUSH: two cards, its turn still its own, final */ const g = __u('brawler'); __wipe(); __deal(['head_rush'], []); const n = _cb.tc.hand.length + _cb.en.hand.length; o.hr = [cardBattlePlay(g, 'chance', 'head_rush', true), _cb.tc.hand.length + _cb.en.hand.length - (n - 1), g.poisoned === _cbTurnFrames(2), _cb.acted.has(g), cardBattleTcPlaced(g).length]; return o; })()`);
    check('COLD SWEAT goes on a block and poisons for two rounds, no more (half while it blocks, as any damage a block may take in)', () => {
        same(JSON.stringify([T.play, T.block]), '[true,[true,true,true]]', 'on its block'); near(T.lost[0], T.each / 2, 'the first round, blocking', 0.3); near(T.lost[1], T.each, 'the second', 0.3); near(T.lost[2], 0, 'the third', 0.3);
    });
    check('the poison\'s own damage does not use up the block: the first blow after it still does nothing, the next does', () => { same(JSON.stringify(T.tick), '[true,0,true]', 'the poison, the first blow, the second'); });
    check('HEAD RUSH: two cards drawn, it is POISONED, its turn is still to give, and it cannot be taken back (you have seen the cards)', () => { same(JSON.stringify(T.hr), '[true,2,true,false,0]', 'HEAD RUSH'); });

    group('BITTER END AND DOUBLE DOSE ON A HIT');
    const B = J(`(function(){ const o = {}; __go(); __wipe(); const f = __u('brawler'), a = _cb.foes.filter(_cbFoeOk)[0], M = id => { f._cbModsOn = [CARD_CHANCE[id]]; const m = cardBattleMod(f, a); f._cbModsOn = null; return m ? m.mult : 1; };
        o.dd = M('double_dose'); o.b0 = M('bitter_end'); f.poisoned = 100; o.b1 = M('bitter_end'); f.burning = 50; f.slowed = 50; o.b3 = M('bitter_end'); f.poisoned = 0; __wipe(); return o; })()`);
    check('DOUBLE DOSE: ×2; BITTER END: nothing with no status on the attacker, +50% with one, +150% with three', () => { same(JSON.stringify([B.dd, B.b0, B.b1, B.b3]), '[2,1,1.5,2.5]', 'the multipliers'); });

    group('PASS IT ON');
    const Q = J(`(function(){ const o = {}; __go(); __wipe(); const f = __u('sniper'), g = __u('brawler'), h = __u('camper'), a = _cb.foes.filter(_cbFoeOk)[0], b = _cb.foes.filter(_cbFoeOk)[1], N = _cbTurnFrames(1); _cb.inst.level = 5; __deal(['pass_it_on', 'head_rush'], ['toxic', 'toxic', 'toxic']);
        o.none = [cardBattlePlay(f, 'chance', 'pass_it_on', a), String((_cb.say || {}).text || ''), _cb.en.hand.length];
        cardBattlePlay(g, 'chance', 'head_rush', true); f.burning = N * 2; f.burnDamage = 3; h.soaked = 30; h.slowed = N; h.slowFactor = 0.6; g.slowed = N * 2; g.slowFactor = 0.6; __deal(['pass_it_on'], ['toxic', 'toxic', 'toxic']); const i0 = _cb.inst.n | 0;
        o.play = [cardBattlePlay(f, 'chance', 'pass_it_on', a), String((_cb.say || {}).text || ''), __log(/PASS IT ON/).length > 0]; o.mine = _cbSquad().map(u => _cbHarmN(u)).join();
        o.its = { poison: [a.toxicWeakened, a.toxicWeakenFactor], burn: [a.burning, a.burnDamage], soak: a.soaked, slow: a.slowed, n: _cbHarmN(a) }; o.N = N; o.b = b ? _cbHarmN(b) : 0; o.final = [cardBattleTcPlaced(f).length, _cb.acted.has(f)];
        /* a stun and a sleep go over too; a frozen one as SLOWED */ __wipe(); g.stunned = N; g.asleep = N; h.frozen = true; o.hard = [cardPassOn(f, _cbSquad(), a), a.stunned, a.asleep, a.slowed > 0, h.frozen, g.stunned]; return o; })()`);
    check('refused, its energy kept, while your squad carries no harmful status', () => { same(Q.none[0], false, 'refused'); ok(/NO HARMFUL STATUS/.test(Q.none[1]), Q.none[1]); same(Q.none[2], 3, 'the energy'); });
    check('every harmful status on your whole squad jumps to the one enemy, each kind once with its longest time, a turn at the least: HEAD RUSH\'s poison (the enemy hits 40% weaker), a burn as hot as it was, a soak, a slow; your squad is clean, the other enemy untouched; it is the follower\'s turn and final', () => {
        ok(Q.play[0], 'played: ' + Q.play[1]); ok(/4 STATUSES TO/.test(Q.play[1]), Q.play[1]); ok(Q.play[2], 'said in the log'); same(Q.mine, '0,0,0', 'your squad'); same(Q.its.n, 4, 'on the enemy');
        same(JSON.stringify(Q.its.poison), JSON.stringify([Q.N * 2, 0.6]), 'POISONED'); same(Q.its.burn[0], Q.N * 2, 'BURNING'); ok(Q.its.burn[1] >= 3, 'as hot: ' + Q.its.burn[1]); same(Q.its.soak, Q.N, 'SOAKED a turn at the least'); same(Q.its.slow, Q.N * 2, 'the longer SLOW'); same(Q.b, 0, 'the other enemy'); same(JSON.stringify(Q.final), '[0,true]', 'final, its turn');
    });
    check('a stun and a sleep go over as they are, one frozen as SLOWED', () => { same(Q.hard[0], 3, 'three kinds'); same(JSON.stringify(Q.hard.slice(1)), JSON.stringify([Q.N, Q.N, true, false, 0]), 'stunned, asleep, slowed; yours free'); });

    group('THE ROBOTS, BY THE SAME RULES');
    const R1 = J(`(function(){ const o = {}; __go('carrier_toxic'); const R = _cb.rob, forms = _cb.foes.filter(_cbFoeOk), yours = _cbSquad().filter(u => _cbAlive(u)), a = forms[0], N = _ccRoundPlan(R, forms, yours); __wipe();
        /* its poison: an enemy's, after its turn; no Instinct for you */ const t0 = _cb.inst.ticks | 0, l0 = _cb.inst.level; a._cbModsOn = [CARD_CHANCE.double_dose]; o.mult = cardBattleMod(a, yours[0]); o.before = a.toxicWeakened || 0; circuitCardsSlotEnd(); o.after = [a.toxicWeakened === _cbTurnFrames(2), a.toxicWeakenFactor, a._cbModsOn === null, (_cb.inst.ticks | 0) === t0 && _cb.inst.level === l0, __log(/POISONED 2 TURNS/).length];
        o.bitter = _ccMult(R, CARD_CHANCE.bitter_end, a); __wipe(); o.bitter0 = _ccMult(R, CARD_CHANCE.bitter_end, a);
        /* which of its cards it puts on a hit */ R.en.on.set(a, ['toxic', 'toxic', 'toxic']); const mods = (hand, hp) => { const P = { mods: [], act: null, paid: [] }, hq = _ccHitP; _ccHitP = () => hp; R.tc.hand = hand.slice(); try { _ccMods(R, N, a, yours[0], P, id => _ccCan(a, _ccCost(a, id), _ccOwn(id), 0) ? _ccCost(a, id) : -1, forms); } finally { _ccHitP = hq; } return P.mods.map(m => m.id).join(); };
        o.dd = [mods(['double_dose'], 0.9), mods(['double_dose'], 0.1)]; a.toxicWeakened = 0; R.en.on.set(a, ['toxic', 'toxic', 'toxic']); o.be0 = mods(['bitter_end'], 0.9); a.toxicWeakened = 100; R.en.on.set(a, ['toxic', 'toxic', 'toxic']); o.be = mods(['bitter_end'], 0.9);
        /* PASS IT ON: two kinds on its side for one that cannot strike, three for one that could */ const can = _ccCan, pass = reach => { R.tc.hand = ['pass_it_on']; R.en.on.set(a, ['toxic', 'toxic', 'toxic']); const P = { mods: [], act: null, paid: [] }; const r = _ccPass(R, N, a, P, reach, forms, yours, id => _ccCan(a, _ccCost(a, id), _ccOwn(id), 0) ? _ccCost(a, id) : -1); return [r, P.act, P]; };
        __wipe(); a.toxicWeakened = 100; o.p1 = pass(false)[0]; a.burning = 100; o.p2r = pass(true)[0]; const x = pass(false); o.p2 = [x[0], x[1]]; const t = x[2].tgt; R.plays = new Map([[a, x[2]]]); R.played = []; o.word = circuitCardsSlot(a, yours[0], false); o.passed = [a.toxicWeakened, a.burning, t.poisoned > 0, t.burning > 0, yours.filter(u => u !== t).every(u => !_cbHarmN(u)), R.played.map(p => p.id).join()];
        /* COLD SWEAT on its block, HEAD RUSH beside its turn */ __wipe(); R.plays = new Map([[a, { mods: [], guards: ['cold_sweat'] }]]); circuitCardsBlock(a); o.cold = [a._cbPerfect === true, a.toxicWeakened > 0]; __wipe(); R.tc.pool = ['seep', 'seep', 'seep']; R.pile = null; _cbPileSync(R); R.small = 0; R.tc.hand = ['head_rush']; const P2 = { mods: [], act: null, paid: [] }; o.small = [_ccSmall(R, a, P2, true, 0), P2.act, _ccQuickAct(P2)]; R.plays = new Map([[a, P2]]); circuitCardsSlot(a, null, false); o.rush = [R.tc.hand.length + R.en.hand.length, a.toxicWeakened || 0]; circuitCardsSlotEnd(); o.rush.push(a.toxicWeakened > 0);
        const n = L => Object.values(L).reduce((p, q) => p + q, 0); o.decks = ['carrier_toxic', 'carrier_flux'].map(id => CIRCUIT_DECKS[id].stages.map(s => n(s.tactics)).join()).join(' '); return o; })()`);
    check('DOUBLE DOSE doubles its hit, and once its turn is over its form is POISONED as an enemy is, hitting 40% weaker, for 2 turns; said in the log; you earn no Instinct for what it did to itself', () => { same(R1.mult.mult, 2, 'its hit'); same(R1.before, 0, 'not before its hit'); same(JSON.stringify(R1.after), '[true,0.6,true,true,1]', 'after'); });
    check('it plays DOUBLE DOSE only on a hit that is likely, BITTER END only with a harmful status on its form', () => { same(JSON.stringify(R1.dd), '["double_dose",""]', 'DOUBLE DOSE'); same(JSON.stringify([R1.bitter, R1.bitter0]), '[1.5,1]', 'BITTER END\'s worth'); same(JSON.stringify([R1.be0, R1.be]), '["","bitter_end"]', 'BITTER END'); });
    check('PASS IT ON: with two kinds on its side for a form that cannot strike, not for one that could; all of them off its side and onto one of yours, whose POISONED costs health', () => { same(JSON.stringify([R1.p1, R1.p2r, R1.p2]), '[false,false,[true,"pass_it_on"]]', 'when'); same(R1.word, 'PASS IT ON', 'its turn'); same(JSON.stringify(R1.passed), '[0,0,true,true,true,"pass_it_on"]', 'what'); });
    check('COLD SWEAT on its block, its poison at once; HEAD RUSH beside its turn, two cards drawn, the poison once its turn is over; its decks as big as they were', () => { same(JSON.stringify(R1.cold), '[true,true]', 'COLD SWEAT'); same(JSON.stringify(R1.small), '[true,"head_rush",true]', 'HEAD RUSH picked'); same(JSON.stringify(R1.rush), '[2,0,true]', 'HEAD RUSH'); same(R1.decks, '10,11,12,13 10,11,12,13', 'the decks'); });

    group('ONE CHANCE, NOT TWO (QUILLSTONE and FROST MAW)');
    const O = J(`(function(){ const o = {}; __go(); const f = __u('brawler'), c = CARD_BATTLE.chances.primary, P = (e, el, k) => { f.evolved = e; f.element = el; return elementProcChance(k, f); };
        o.c = c; o.quill = P('quillstone', 'fire', 'fire'); o.maw = P('maw', 'ice', 'ice'); o.own = [primaryStatusOf({ isFollower: true, evolved: 'quillstone', role: 'brawler', element: 'fire' }), primaryStatusOf({ isFollower: true, evolved: 'maw', role: 'brawler', element: 'ice' })];
        const all = Object.keys(DMG_FORM).filter(k => EVOLUTIONS[k]); o.others = []; for (const e of all) { f.evolved = e; for (const k of Object.keys(ELEMENT_OWN_STATUS)) { const E = EVOLUTIONS[e], el = E && (E.element || E.el); if (el === k && primaryStatusOf(f) === ELEMENT_OWN_STATUS[k]) o.others.push(e); } }
        f.evolved = 'quillstone'; f.element = 'fire'; o.none = elementProcChance('fire'); cardBattleReset(); o.real = [elementProcChance('fire', f) === ELEMENT_PROC_CHANCE.fire, elementProcChance('ice', f) === ELEMENT_PROC_CHANCE.ice]; return o; })()`);
    check('in a card battle QUILLSTONE\'s fire and FROST MAW\'s ice leave their own roll out: their everyday attack\'s 15% is the only one, for the same burn and slow (it was both, about 28%)', () => { same(O.c, 0.15, 'the one chance'); same(JSON.stringify(O.own), '["burn","slow"]', 'the everyday statuses'); same(JSON.stringify([O.quill, O.maw]), '[0,0]', 'no second roll'); });
    check('no other creature is touched (EMBERCOWL and RIMESTAR have their element\'s own status too, but their shots never made the second roll), and a fight in real time its own chances', () => { same(O.others.slice().sort().join(), 'embercowl,maw,quillstone,rimestar', 'an everyday status that is its element\'s own'); same(O.none, 0.15, 'with nobody named'); same(JSON.stringify(O.real), '[true,true]', 'in real time'); });

    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
