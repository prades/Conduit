// A BLOCK DRAWS A CARD (the owner, 2026-12-29: "1", "Block draws a card right away, hit or not"; js/cardbattle.js cardBlockDraw, docs/INSTINCT-BATTLES.md §9.51), in real battles, yours and a robot's.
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

    /* the deck's top card set: kind, id */
    run(`globalThis.__top = (kind, id) => { const E = kind === 'energy', P = _cbPileSync(_cb), L = E ? _cb.en.pool : _cb.tc.pool, i = L.indexOf(id); L.push(L.splice(i, 1)[0]); P.splice(P.lastIndexOf(E ? 'e' : 't'), 1); P.push(E ? 'e' : 't'); };
        globalThis.__n = () => _cbPileHandN(_cb) + '/' + _cbPileLeft(_cb); globalThis.__f = r => { const u = __u(r); u._cbBlkDrew = 0; u._cbBlockAt = 0; return u; };
        globalThis.__clean = () => { for (const f of _cbSquad()) if (f) cardBattleResetUnit(f); for (const f of _cbSquad()) if (f) f._cbBlkDrew = 0; };`);
    group('A BLOCK DRAWS A CARD (the owner, 2026-12-29: "1", of three ways: "Block draws a card right away, hit or not")');
    check('a follower given its BLOCK draws the top card of the deck at once, once a blocker a round; another blocker draws its own; it is said; dragged, it says so; its words say so', () => {
        const r = J(`(function(){ const o = {}; o.on = __go(); __deal(['focus'].filter(() => false), []); const f = __f('brawler'), g = __f('camper'); o.pre = cardBattlePreview(f, 'block', null, null).text; __top('tactic', 'mend'); const n0 = __n(); o.ok = cardBattlePlay(f, 'block'); o.hand = _cb.tc.hand.join(); o.say = /DRAWS MEND/.test(_cb.say.text); o.log = __log(/1 CARD DRAWN/).length; o.n = n0 + '>' + __n();
            o.done = cardBattlePreview(f, 'block', null, null).text; __top('energy', 'flux'); cardBattlePlay(g, 'block'); o.en = _cb.en.hand.join(); o.face = /draw/i.test(TACTIC_BLOCK.face) && /draw a card right away/.test(cardInfo({ k: 'attack', f, kind: 'block' }).know); return o; })()`);
        same(r.on, true, 'a battle'); same(r.pre, 'BLOCKS \u00b7 HALF DAMAGE \u00b7 DRAWS A CARD', 'dragged'); same(r.ok, true, 'ordered'); same(r.hand, 'mend', 'the card'); same(r.say, true, 'said'); ok(r.log >= 1, 'the log'); const [a, b] = r.n.split('>').map(x => x.split('/').map(Number)); same([b[0] - a[0], a[1] - b[1]], [1, 1], 'one card, off the deck');
        same(r.done, 'BLOCKS \u00b7 HALF DAMAGE', 'it has drawn'); same(r.en, 'flux', 'another blocker, an energy card'); same(r.face, true, 'its words');
    });
    check('UNDO, a tap and RESET put the card back on top of the deck: blocking again draws the same one, so nothing is gained by it', () => {
        const r = J(`(function(){ const o = { }; __clean(); __deal([], []); const f = __f('brawler'), n0 = __n(); __top('tactic', 'snack'); const go = back => { cardBattlePlay(f, 'block'); const h = _cb.tc.hand.join(); const b = back(); return [h, b, _cb.tc.hand.join(), __n() === n0, _cbPileTop(_cb).id].join('|'); };
            o.undo = go(() => cardBattleUndo()); o.tap = go(() => cardBattleUnorder(f)); o.reset = go(() => cardBattleResetUnit(f)); return o; })()`);
        for (const k of ['undo', 'tap', 'reset']) same(r[k], 'snack|true||true|snack', k);
    });
    check('the card it drew in use by another of yours: the block cannot be tapped back or RESET till that is taken back; UNDO takes the two back in turn', () => {
        const r = J(`(function(){ const o = {}; __clean(); __deal([], []); const f = __f('brawler'), g = __f('camper'), n0 = __n(); __top('energy', 'flux'); cardBattlePlay(f, 'block'); o.att = cardBattleAttach('flux', g); o.tap = cardBattleUnorder(f); o.why = _cb.say.text; o.reset = cardBattleResetUnit(f); o.still = _cb.orders.some(x => x.f === f);
            o.u1 = cardBattleUndo(); o.u2 = cardBattleUndo(); o.n = __n() === n0; o.none = _cb.orders.length; return o; })()`);
        same(r.att, true, 'attached'); same([r.tap, r.reset, r.still], [false, false, true], 'refused'); ok(/WHICH ITS BLOCK DREW, IS IN USE/.test(r.why), r.why); same([r.u1, r.u2, r.n, r.none], [true, true, true, 0], 'undone in turn');
    });
    check('the card it drew put on the blocker itself comes back with it: an energy card attached to it, a block card played on its block', () => {
        const r = J(`(function(){ const o = {}; __clean(); __deal([], []); const f = __f('brawler'), n0 = __n(), on = () => (_cb.en.on.get(f) || []).length, e0 = on(); __top('energy', 'flux'); cardBattlePlay(f, 'block'); o.a = cardBattleAttach('flux', f) && on() === e0 + 1; o.r = cardBattleResetUnit(f); o.n = __n() === n0; o.e = on() - e0;
            __deal([], []); const n1 = __n(); f._cbBlkDrew = 0; __top('tactic', 'hunker'); cardBattlePlay(f, 'block'); o.guard = cardBattlePlay(f, 'chance', 'hunker'); o.one = __n(); o.r2 = cardBattleResetUnit(f); o.n2 = __n() === n1; o.h = _cb.tc.hand.join(); return o; })()`);
        same([r.a, r.r, r.n, r.e], [true, true, true, 0], 'the energy'); same([r.guard, r.r2, r.n2, r.h], [true, true, true, ''], 'the block card: ' + r.one);
    });
    check('a block card is the block: it draws, once, though BLOCK was ordered first; taken back, the card goes back', () => {
        const r = J(`(function(){ const o = {}; __clean(); __deal(['hunker'], []); const f = __f('camper'); __top('tactic', 'mend'); const n0 = __n(); o.g = cardBattlePlay(f, 'chance', 'hunker'); o.h = _cb.tc.hand.join(); o.b = cardBattleResetUnit(f); o.back = [_cb.tc.hand.join(), __n() === n0].join();
            cardBattlePlay(f, 'block'); o.h1 = _cb.tc.hand.slice().sort().join(); cardBattlePlay(f, 'chance', 'hunker'); o.h2 = _cb.tc.hand.join(); cardBattleResetUnit(f); o.back2 = [_cb.tc.hand.join(), __n() === n0].join(); return o; })()`);
        same([r.g, r.h, r.b, r.back], [true, 'mend', true, 'hunker,true'], 'the card alone'); same([r.h1, r.h2, r.back2], ['hunker,mend', 'mend', 'hunker,true'], 'on a BLOCK');
    });
    check('a full hand or an empty deck draws nothing, and the block still stands; switched off, nothing draws; it earns SUPPLY nothing', () => {
        const r = J(`(function(){ const o = {}; __clean(); __deal(['mend', 'mend', 'mend', 'mend', 'snack', 'snack', 'snack'], []); const f = __f('brawler'); o.max = _cbPileHandN(_cb) >= _cbHandMax(_cb); const n0 = __n(); o.full = cardBattlePlay(f, 'block') && __n() === n0 && _cb.orders.length === 1; __clean();
            __deal([], []); const w = CARD_BATTLE.blockDraw; CARD_BATTLE.blockDraw = 0; const n1 = __n(); o.off = cardBattlePlay(f, 'block') && __n() === n1; CARD_BATTLE.blockDraw = w; __clean(); const t0 = _cb.inst.ticks, r0 = instinctResult; let sup = 0; instinctResult = (H, k) => { if (k === 'supply') sup++; return r0(H, k); }; cardBattlePlay(f, 'block'); instinctResult = r0; o.sup = sup; __clean(); return o; })()`);
        same(r, { max: true, full: true, off: true, sup: 0 }, 'the edges');
    });
    check('a robot by the same rule: a form it plans to block with draws its card as it plans, once a round, said only when the block goes up', () => {
        const r = J(`(function(){ const o = {}; __go(); const R = _cb.rob; o.end = __end(); const forms = _cb.foes.filter(_cbFoeOk), a = forms[0]; const q = _ccRoundPlan; _ccRoundPlan = (...x) => { const N = q(...x); N.block.clear(); N.block.add(a); return N; }; let got = null; const d = cardBlockDraw; cardBlockDraw = (H, u) => { const h = _cbPileHandN(H), g = d(H, u); if (H === R && g) got = (got || 0) + _cbPileHandN(H) - h; return g; };
            for (const x of forms) x._cbBlkDrew = 0; const L0 = __log(/DRAWS 1 CARD/).length; circuitCardsPlan(); circuitCardsPlan(); o.got = got; o.quiet = __log(/DRAWS 1 CARD/).length - L0; _ccRoundPlan = q; o.go = __end(); o.said = __log(/DRAWS 1 CARD/).length - L0; cardBlockDraw = d; return o; })()`);
        same(r.got, 1, 'its card, once though it planned twice'); same(r.quiet, 0, 'not said while it plans'); ok(r.said >= 1, 'said as the block goes up: ' + JSON.stringify(r));
    });

    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
