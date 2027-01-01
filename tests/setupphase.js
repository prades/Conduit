// SETUP, and THE TURN ORDER SHOWN (the owner, 2027-01-01: "a preliminary phase before you start planning out your attacks, so that both players have an opportunity to use cards that modify the battlefield"; "easier to
// understand who is going first in the battle and who goes after who"; js/setupphase.js, js/circuitcards.js circuitSetupPlay, js/cardbattle.js cardBattleRoundOrder; docs/INSTINCT-BATTLES.md §9.52), in real battles, yours and a robot's.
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
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.power = 10; f.health = f.maxHealth = 1000; f.cards = [null, null]; });
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };
        globalThis.__DECK = { 'tactic:mend': 4, 'tactic:snack': 4, 'tactic:hunker': 3, 'tactic:brace': 3, 'tactic:iron_supplement': 4, 'energy:toxic': 6, 'energy:flux': 6 };
        globalThis.__go = (id, deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); deck = deck || __DECK; deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i);
            if (!__fight(id || 'carrier_fire')) return false; for (const u of _cbSquad().concat(_cb.foes)) if (u) { u.health = u.maxHealth = 1e6; } return true; };
        globalThis.__deal = (tac, en) => { const T = _cb.tc, E = _cb.en; for (const id of T.hand.splice(0)) T.pool.push(id); for (const el of E.hand.splice(0)) E.pool.push(el); for (const id of tac) { const i = T.pool.indexOf(id); if (i >= 0) T.pool.splice(i, 1); T.hand.push(id); } for (const el of en || []) { const i = E.pool.indexOf(el); if (i >= 0) E.pool.splice(i, 1); E.hand.push(el); } T.fresh = []; _cb.pile = null; _cbPileSync(_cb); };
        globalThis.__u = r => _cbSquad().find(u => u.role === r);
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) cardBattlePlay(__u('camper'), 'block'); if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };
        globalThis.__log = re => (_cb.log || []).map(l => l.t || l.text || '').filter(t => re.test(t));
        globalThis.__single = u => cardBattleSingle(u, 'basic', null);
        /* the roll asked with the worst of dice: it misses with the chance it was given (100: it rolls none) */ globalThis.__chance = (u, t) => { const q = CARD_BATTLE.deal.rnd; CARD_BATTLE.deal.rnd = () => 0.99999; try { const m = _cbRolls(u, t, __single(u), false, false, 'basic'); return m ? Math.round(m.p * 100) : 100; } finally { CARD_BATTLE.deal.rnd = q; } };`);
    run(`globalThis.__D = { 'tactic:undertow': 3, 'tactic:smoke_bomb': 3, 'tactic:dump_truck': 3, 'tactic:snack': 4, 'tactic:mend': 4, 'tactic:hunker': 3, 'energy:water': 8, 'energy:none': 6 };
        /* a round begun anew with these cards in your hand and these in the robot's: the phase as it opens */
        globalThis.__open = (mine, his, r, en) => { _cb.round = r; _cb.setup = null; _cb.orders.length = 0; for (const u of _cbSquad().concat(_cb.foes)) if (u) { u._cbMods = null; u.stunned = 0; u.frozen = false; u.asleep = 0; } const R = _cb.rob;
            __deal(mine, en ? [] : ['water', 'water', 'water']); if (en) _cb.en.hand = en.slice(); const d = circuitSetupDraw; circuitSetupDraw = () => { R.tc.hand = his.slice(); R.drawnAt = _cb.round; R.aside = []; for (const a of _cb.foes) if (_cbFoeOk(a)) { a._rEn = a._rEn || []; for (let i = 0; i < 3; i++) circuitEnergyGive(a, a.element, 1); } };
            try { return cardSetupBegin(); } finally { circuitSetupDraw = d; } };
        globalThis.__near = () => { const q = _cbSquad().find(u => u && _cbAlive(u)), e = _cb.foes.find(_cbFoeOk), s = _cb.slots.get(e), c = cardHexNb(s.x, s.y), all = _cbFighters(); return { q, e }; };
        globalThis.__place = (u, t, n) => { const H = cardHexRoom(), s = _cb.slots.get(t), busy = new Set(_cbFighters().filter(a => a !== u).map(a => { const p = _cb.slots.get(a); return p ? cardHexKey(p.x, p.y) : ''; })); const c = H.cells.filter(c => !busy.has(cardHexKey(c[0], c[1]))).map(c => ({ c, d: Math.abs(Math.hypot(c[0] - s.x, c[1] - s.y) - n) })).sort((a, b) => a.d - b.d)[0]; if (c) { _cb.slots.set(u, { x: c.c[0], y: c.c[1] }); u.x = c.c[0]; u.y = c.c[1]; } };`);
    group('SETUP (the owner, 2027-01-01)');
    check('its cards: everything that changes the field, and nothing else; a push that is part of an attack stays with the attack', () => {
        const r = J(`Object.keys(CARD_CHANCE).filter(k => cardSetupCard(CARD_CHANCE[k]))`), res = J(`Object.keys(CARD_CHANCE).filter(k => CARD_CHANCE[k].res)`);
        for (const id of ['undertow', 'void_pull', 'tidal_surge', 'swap', 'phase_swap_tc', 'dump_truck', 'smoke_bomb'].concat(res)) ok(r.includes(id), id + ' is not a SETUP card');
        same(r.filter(id => !['undertow', 'void_pull', 'tidal_surge', 'swap', 'phase_swap_tc', 'dump_truck', 'smoke_bomb'].concat(res).includes(id)), [], 'others');
        ok(!r.includes('heavy_blow'), 'HEAVY BLOW'); same(J(`[tacticType('undertow'), tacticType('heavy_blow'), _cbActionCard(CARD_CHANCE.hunker)]`)[0], 'setup', 'its type');
    });
    check('take turns going first: the robot in round 1, you in round 2; a side with nothing it could play is passed over, and with none on either side the phase skips itself', () => {
        const r = J(`(function(){ const o = { on: __go('carrier_flux', __D), rule: cardSetupOn() }; o.first = [1, 2, 3].map(n => { _cb.round = n; return cardSetupFirst(); }); o.none = [__open(['snack'], [], 2), _cb.setup, _cb.turn.who];
            __place(_cbSquad()[0], _cb.foes.find(_cbFoeOk), 2); o.you = [__open(['smoke_bomb'], [], 1), _cb.setup && _cb.setup.on, cardSetupYours()]; return o; })()`);
        same([r.on, r.rule], [true, true], 'a battle with SETUP'); same(r.first, ['foe', 'you', 'foe'], 'who goes first'); same(r.none, [false, null, 'you'], 'nobody has one'); same(r.you, [true, 'you', true], 'only you');
    });
    check('your card: its energy and no turn; nothing but a SETUP card is taken meanwhile; one a side a round, then the planning, where a second is refused', () => {
        const r = J(`(function(){ const o = {}; __open(['smoke_bomb', 'smoke_bomb', 'snack'], [], 2); const q = _cbSquad().find(f => cardBattleMayPlace(f, 'smoke_bomb', null)); o.say = cardSetupWords(_cb.turn); const cs = cardBattleCards(q); o.hide = [cs.filter(c => !cardSetupShown(c)).map(c => c.kind).sort().join(), cs.filter(cardSetupShown).map(c => c.kind + ':' + (c.id || '')).sort().join()];
            o.block = cardBattlePlay(q, 'block'); o.said = _cb.say && _cb.say.text; const e0 = _cb.en.hand.length; o.ok = cardBattlePlay(q, 'chance', 'smoke_bomb', null); o.paid = e0 - _cb.en.hand.length; o.spent = _cbSpent(q); o.who = [_cb.turn.who, _cb.setup && _cb.setup.by, _cb.setup && _cb.setup.card];
            __steps(400, () => __mine() && !_cb.setup); o.then = [_cb.turn.who, _cb.setup, _cb.foePlan.size > 0]; o.again = cardBattleCards(q).filter(c => c.id === 'smoke_bomb').map(c => [c.ready, c.why]); o.shownAfter = cardBattleCards(q).filter(c => !cardSetupShown(c)).length; o.plan = cardBattlePlay(q, 'block'); return o; })()`);
        ok(/^SETUP/.test(r.say) && /OR END SETUP$/.test(r.say) && r.say.length < 42, 'the banner: ' + r.say); same([r.block, /SETUP/.test(r.said) && /TAP END SETUP$/.test(r.said)], [false, true], 'a BLOCK refused, said');
        // IN YOUR GO OF SETUP ONLY ITS CARDS ARE SHOWN (the owner, 2027-01-01: "Hide attacks during SETUP"): the attack, the Secondary, BLOCK, MOVE and the hand's other cards are not laid out; back as the planning begins
        ok(/basic/.test(r.hide[0]) && /block/.test(r.hide[0]) && /walk/.test(r.hide[0]), 'not shown in SETUP: ' + r.hide[0]); ok(/chance:smoke_bomb/.test(r.hide[1]) && !/chance:snack/.test(r.hide[1]) && !/basic|block|walk/.test(r.hide[1]), 'shown in SETUP: ' + r.hide[1]); same(r.shownAfter, 0, 'cards still hidden once the planning begins');
        ok((rd('js/cardbattle.js').match(/\(c\.setupHide \? " cb-tuck" : ""\)/g) || []).length === 2 && /#cbScreen \.cb-card\.cb-tuck, #cbScreen #cbFan \.cb-card\.cb-tuck \{ translate: 0 \d+%; scale: 0\.\d+; opacity: 0\.\d+ !important; filter: saturate\(0\.\d+\); pointer-events: none !important; \}/.test(rd('game.html')), 'each is tucked away (its card marked in a column and in the hand; the page drops it below the edge, small and dim, and it takes no finger): "should sort of tuck away the modify and other cards"');
        // END SETUP IS NOT END TURN (the owner, 2027-01-01): the button's word, and what is said under SETUP's name
        ok(/word = setup \? "END SETUP" : "END TURN"/.test(rd('js/battleui.js')) && /" \\u00b7 BEFORE YOUR TURN"/.test(rd('js/cardbattle.js')), 'END SETUP on the button, BEFORE YOUR TURN under SETUP'); same([r.ok, r.spent], [true, false], 'played, no turn'); ok(r.paid > 0, 'paid ' + r.paid);
        same(r.who, ['setup', 'you', 'SMOKE BOMB'], 'shown'); same(r.then, ['you', null, true], 'then both plan'); same(r.again[0], [false, 'ONLY IN SETUP, BEFORE YOU PLAN'], 'the second'); same(r.plan, true, 'a BLOCK now');
    });
    check('DONE passes it; a robot\'s card is played by its form, paid for, in the log, and its push or swap is done before anybody plans; you answer after it in a round it began', () => {
        const r = J(`(function(){ const o = {}; __open(['smoke_bomb'], [], 2); o.done = cardSetupDone(); o.then = [_cb.turn.who, _cb.setup];
            const f = _cb.foes.filter(_cbFoeOk), q = _cbSquad()[0]; __place(q, f[0], 2); const at = JSON.stringify(_cb.slots.get(q)); _cb.round = 3; const L = _cb.log.length; o.held = __open(['dump_truck', 'swap'], ['undertow'], 3); o.show = _cb.setup && [_cb.setup.on, _cb.setup.by, _cb.setup.card, _cb.turn.who, cardSetupWords(_cb.turn)];
            o.log = _cb.log.slice(L).map(l => l.text).join(' | '); o.planned = _cb.foePlan.size; __steps(400, () => cardSetupYours()); o.mine = cardSetupYours(); o.moved = _cbSquad().some(u => JSON.stringify(_cb.slots.get(u)) !== at); cardSetupDone(); o.end = [_cb.turn.who, _cb.setup, _cb.foePlan.size > 0]; return o; })()`);
        same([r.done, r.then], [true, ['you', null]], 'DONE'); same(r.held, true, 'the robot holds the planning'); same(r.show && r.show.slice(0, 4), ['foe', 'foe', 'UNDERTOW', 'setup'], 'its card'); ok(/UNDERTOW/.test(r.show[4]) && /UNDERTOW/.test(r.log), 'said: ' + r.show[4] + ' / ' + r.log);
        same(r.planned, 0, 'nobody has planned yet'); same([r.mine, r.end], [true, ['you', null, true]], 'you answer, then both plan');
    });
    check('every one of its cards is played in SETUP and does its work: a push, a pull, a swap, the smoke, a RESONANCE; what one offers after it (SWAP\'s trade) is still there for the planning', () => {
        const ids = J(`Object.keys(CARD_CHANCE).filter(k => cardSetupCard(CARD_CHANCE[k]) && !CARD_CHANCE[k].classCard)`);
        const r = J(`(function(){ const out = {}; for (const id of ${JSON.stringify(ids)}) { const C = CARD_CHANCE[id], o = out[id] = {}; if (!__go(C.phase ? 'gravel' : 'carrier_flux', __D)) { o.no = 1; continue; } _cb.inst.level = 7; const S = _cbSquad(), F = _cb.foes.filter(_cbFoeOk); tacticStock[id] = 3; _cb.tc.pool.push(id); S.forEach((f, i) => { if (F[i]) __place(f, F[i], 1.8); }); if (C.own && C.el) S[1].element = C.el;
            __open([id], [], 2, [1, 2, 3, 4].map(() => C.elOnly || C.el || 'none')); for (let i = 0; i < 4; i++) for (const f of S) { _cbEnMake(f, C.elOnly || C.el || f.element); } o.yours = cardSetupYours(); const at = () => JSON.stringify(S.concat(F).map(u => _cb.slots.get(u))), was = at(), truckN = _cbDiscardOf(_cb).tactic.length + _cbDiscardOf(_cb).energy.length;
            for (const f of S) { if (o.ok) break; for (const t of C.target ? F : [null]) if (cardBattlePlay(f, 'chance', id, t)) { o.ok = true; break; } else o.why = _cb.say && _cb.say.text; } o.pick = !!cardPicking(); __steps(400, () => __mine() && !_cb.setup); o.plan = _cb.turn && _cb.turn.who; o.still = !!cardPicking() === o.pick;
            o.did = C.res ? _cbResKey() === C.res : C.haze ? !!cardHaze() : at() !== was || !!C.truck; } return out; })()`);
        const bad = Object.keys(r).filter(k => !r[k].yours || !r[k].ok || r[k].plan !== 'you' || !r[k].did || !r[k].still); same(bad.map(k => [k, r[k]]), [], 'of ' + ids.length); ok(ids.length >= 12, 'how many: ' + ids);
    });
    check('planned rounds are played to their end with it on, six of them, and the robot keeps its SETUP cards out of its plan', () => {
        const r = J(`(function(){ const o = { rounds: 0, plans: 0 }; __go('carrier_flux', __D); for (let k = 0; k < 6; k++) { if (cardSetupYours()) cardSetupDone(); __steps(600, () => __mine() && !_cb.setup); const R = _cb.rob; for (const p of R.plays.values()) if (p.act && cardSetupCard(CARD_CHANCE[p.act])) o.plans++; const n = _cb.round; cardBattlePlay(__u('camper'), 'block'); cardBattleEndTurn(); __steps(6000, () => !cardBattleActive() || (_cb.round > n && _cb.turn && _cb.turn.who !== 'act' && !_cb.playing)); if (_cb.round > n) o.rounds++; } return o; })()`);
        same(r, { rounds: 6, plans: 0 }, 'rounds');
    });
    check('switched off, and in the tutorial\'s taught battles, there is none and its cards play as before', () => {
        same(J(`(function(){ const v = CARD_BATTLE.setup, o = []; CARD_BATTLE.setup = false; o.push(cardSetupOn(), tacticType('undertow')); CARD_BATTLE.setup = v; const q = circuitTutorialLesson; circuitTutorialLesson = () => 1; o.push(cardSetupOn()); circuitTutorialLesson = q; o.push(cardSetupOn()); return o; })()`), [false, 'action', false, true], 'off');
    });
    group('THE TURN ORDER SHOWN (the owner, 2027-01-01: "A: line of portraits", "Yes, show the order")');
    check('while you plan: everyone on both sides by speed, fastest first; two as fast are marked even, for a coin decides; the one who goes now and those who have gone as it plays out', () => {
        const r = J(`(function(){ __go('carrier_flux', __D); if (cardSetupYours()) cardSetupDone(); __steps(600, () => __mine() && !_cb.setup); const S = _cbSquad(), F = _cb.foes.filter(_cbFoeOk), all = S.concat(F); all.forEach((u, i) => { const k = cardBattleSpeedOf(u) / (u.baseMoveSpeed || 1); u.baseMoveSpeed = u.moveSpeed = (0.03 - 0.002 * i) / k; });
            const o = {}, A = cardBattleRoundOrder(); o.n = [A.length, all.length]; o.fast = A.map(q => cardBattleSpeedOf(q.u)).every((v, i, a) => !i || a[i - 1] >= v - 1e-9); o.sides = [A.some(q => q.side === 'you'), A.some(q => q.side === 'foe')];
            const a = A[0].u, b = A[1].u, k = cardBattleSpeedOf(b) / b.baseMoveSpeed; b.baseMoveSpeed = b.moveSpeed = cardBattleSpeedOf(a) / k; o.same = cardBattleRoundOrder().slice(0, 3).map(q => !!q.same); for (const f of S) cardBattlePlay(f, 'basic', null, F[0]); cardBattleEndTurn(); let now = 0, done = 0; o.tr = []; __steps(6000, () => { const L = cardBattleRoundOrder(); const k = L.map(q => q.side[0] + (q.now ? '*' : '') + (q.done ? '-' : '')).join(); if (o.tr[o.tr.length - 1] !== k) o.tr.push(k); now = Math.max(now, L.filter(q => q.now).length); done = Math.max(done, L.filter(q => q.done).length); return !_cb.playing; }); o.now = now; o.done = done > 0; return o; })()`);
        same(r.n[0], r.n[1], 'everyone'); same([r.fast, r.sides], [true, [true, true]], 'by speed'); same(r.same.filter(Boolean).length, 1, 'the two even: ' + r.same); same([r.now, r.done], [1, true], 'as it plays out: ' + JSON.stringify(r.tr));
    });
    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
