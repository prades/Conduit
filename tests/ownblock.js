// EVERY CREATURE BLOCKS; THE BLOCK CARDS MODIFY THE BLOCK (docs/INSTINCT-BATTLES.md §9.33; the owner, 2026-12-11: "We're giving blocks to all creatures and more removing regular block cards
// for modified block cards", then "Everyone, bosses too", "Like the Basic", "MODIFY the block"). In a card battle with the deck every follower has its own BLOCK in its row (free, its action), no
// BLOCK card is owned, dealt or sold, PERFECT BLOCK, COUNTER, ELEMENTAL BLOCK, BASTION and BRACE are MODIFY cards on that block (they stack, one action), bosses and the big-bodied block too, and
// a save's BLOCK cards are paid back in shards. The game logic, in the sandbox, on the battle tests' own set-up (tests/cardbattle.js: its helpers are read from it). The look is not checked here.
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

// the battle tests' helpers, as they are written there: __cell, __fresh, __ticks (a fight's set-up); __live, __walker, __nextTo; __deck, __hand (a battle with the deck)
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
    run(helper('globalThis.__deck'));
    // the follower's own BLOCK card, as its column shows it; its state as one line
    run(`globalThis.__own = (f) => cardBattleCards(f).find(c => c.kind === 'block' && !c.hand) || null;
        globalThis.__st = (f) => [!!f._cbBlock, !!f._cbPerfect, !!f._cbCounter, _cb.acted.has(f)].map(b => b ? 1 : 0).join('');
        globalThis.__pay = () => { for (const g of followers.slice(0, 3)) _cb.en.on.set(g, [g.element, g.element, g.element, g.element]); _cb.en.hand = ['none', 'none'];   /* (and the bank two, as the opening hand's energy cards were: ENERGY FROM INSTINCT, 2026-12-20) */ };
        globalThis.__ords = (f) => _cb.orders.filter(o => o.f === f).map(o => o.kind).join(',');`);
    const GUARDS = ['perfect_block', 'counter', 'elem_block', 'bastion', 'brace'];

    group('THE CARDS: BLOCK is no longer a card; the five block cards are MODIFY cards on the block');
    check('BLOCK is not a card a run owns, starts with, is dealt, sold or put in a deck; the five block cards are MODIFY cards whose target is the block; the old deal keeps its BLOCK', () => {
        const r = J(`(function(){ deckReset(); return { ids: tacticIds().indexOf('block'), is: tacticIs('block'), start: Object.prototype.hasOwnProperty.call(TACTIC_START, 'block'), stock: tacticOwned('block'), key: deckKeyOk('tactic:block'),
            types: ${JSON.stringify(GUARDS)}.map(id => id + '=' + tacticType(id) + ':' + CARD_CHANCE[id].tgt).join(','), attack: tacticType('heavy_blow'), action: tacticType('rally'), cut: TACTIC_CUT.block }; })()`);
        same(r.ids, -1, 'among the tactic cards'); same(r.is, false, 'a card a run can own'); same(r.start, false, 'in the starting cards'); same(r.stock, 0, 'owned after a reset'); same(r.key, false, 'a deck\'s key');
        same(r.types, GUARDS.map(id => id + '=modify:Its block').join(','), 'the block cards'); same(r.attack, 'modify', 'an attack card still MODIFY'); same(r.action, 'action', 'RALLY still an ACTION card'); same(r.cut, 'unrefined', 'paid back as a cut card');
    });

    group('ITS OWN BLOCK ("Like the Basic"): always in its row, free, its action, nothing taken from the hand');
    check('each follower\'s row holds its BLOCK (not a hand card), ready and free; the hand holds none; ordered, it is the follower\'s turn and takes nothing from the hand; played out, it blocks', () => {
        const r = J(`(function(){ const { f, a } = __deck(3), o = {}; o.rows = followers.slice(0, 3).map(g => { const b = __own(g); return b ? (b.ready ? 1 : 0) + ':' + b.cost + ':' + b.tag : 'none'; }).join(',');
            o.inHand = cardBattleCards(f).some(c => c.hand && c.kind === 'block'); _cb.tc.hand.push('block'); o.oldHand = cardBattleCards(f).some(c => c.hand && c.kind === 'block'); _cb.tc.hand.pop();
            const h0 = _cb.tc.hand.slice().join(); o.play = cardBattlePlay(f, 'block', null, null); o.hand = _cb.tc.hand.join() === h0; o.ords = __ords(f); o.acted = _cb.acted.has(f); o.again = !!(__own(f) || {}).ready;
            o.end = cardBattleEndTurn(); for (let i = 0; i < 4 && !f._cbBlock; i++) __ticks(30); o.blocks = !!f._cbBlock; return o; })()`);
        same(r.rows, '1:0:BLOCK,1:0:BLOCK,1:0:BLOCK', 'each follower\'s own BLOCK: ready, free'); same(r.inHand, false, 'a BLOCK in the hand'); same(r.oldHand, false, 'an old hand\'s BLOCK shown');
        same(r.play, true, 'ordered'); same(r.hand, true, 'the hand as it was'); same(r.ords, 'block', 'its order'); same(r.acted, true, 'its turn'); same(r.again, false, 'its BLOCK no longer ready');
        same(r.blocks, true, 'blocking once the round plays out');
    });

    group('A BLOCK CARD ON ITS BLOCK ("MODIFY the block"): on a follower with no order, it is the block; on one whose turn is its block, it goes on it; they stack; one action');
    check('PERFECT BLOCK on one with no order: blocking, perfect, its turn (as before); laid on its BLOCK card, the same; on one whose BLOCK is ordered: the card is its block, the plain order gone, no turn more', () => {
        const r = J(`(function(){ const o = {};
            { const { f } = __deck(3); _cb.tc.hand = ['perfect_block']; __pay(); o.free = cardBattlePlay(f, 'chance', 'perfect_block', null); o.freeSt = __st(f); }
            { const { f } = __deck(3); _cb.tc.hand = ['perfect_block']; __pay(); o.onCard = cardBattleModify(f, 'perfect_block', 'block'); o.onCardSt = __st(f); const b = __own(f); o.mods = b && b.mods ? b.mods.join() : ''; }
            { const { f } = __deck(3); _cb.tc.hand = ['perfect_block']; __pay(); cardBattlePlay(f, 'block', null, null); o.before = __ords(f); const ex = f._cbExtra || 0;
              o.onOrder = cardBattlePlay(f, 'chance', 'perfect_block', null); o.after = __ords(f); o.onOrderSt = __st(f); o.extra = (f._cbExtra || 0) === ex; o.say = _cb.say ? _cb.say.text : ''; }
            return o; })()`);
        same(r.free, true, 'on one with no order'); same(r.freeSt, '1101', 'blocking, perfect, not COUNTER, its turn');
        same(r.onCard, true, 'laid on its BLOCK card'); same(r.onCardSt, '1101', 'the same'); same(r.mods, 'PERFECT BLOCK', 'its BLOCK card names the card on it');
        same(r.before, 'block', 'its BLOCK ordered'); same(r.onOrder, true, 'PERFECT BLOCK on it'); same(r.after, '', 'the plain order gone: the card is its block'); same(r.onOrderSt, '1101', 'blocking, perfect, its turn'); same(r.extra, true, 'no second action spent');
        ok(/ON ITS BLOCK/.test(r.say), 'said: ' + r.say);
    });
    check('a second block card stacks on the same block (PERFECT BLOCK and COUNTER both), one action; on one whose turn is an attack, refused with its turn; taken back, the newest first: the block as the other left it, then no block and its turn free', () => {
        const r = J(`(function(){ const o = {};
            { const { f, a } = __deck(3); _cb.tc.hand = ['perfect_block', 'counter']; __pay();
              o.one = cardBattlePlay(f, 'chance', 'perfect_block', null); o.two = cardBattlePlay(f, 'chance', 'counter', null); o.twoSt = __st(f); const b = __own(f); o.mods = b && b.mods ? b.mods.join() : '';
              o.back2 = cardBattleTcRefund(f, 'counter'); o.back2St = __st(f); o.back1 = cardBattleTcRefund(f, 'perfect_block'); o.back1St = __st(f); o.hand = _cb.tc.hand.slice().sort().join(); }
            { const { f, a } = __deck(3); _cb.tc.hand = ['perfect_block']; __pay(); cardBattlePlay(f, 'basic', null, a); o.atk = __ords(f); o.refused = cardBattlePlay(f, 'chance', 'perfect_block', null); o.refSt = __st(f); o.why = _cb.say ? _cb.say.text : ''; }
            return o; })()`);
        same(r.one, true, 'PERFECT BLOCK'); same(r.two, true, 'COUNTER on the same block'); same(r.twoSt, '1111', 'blocking, perfect and COUNTER, one turn'); same(r.mods, 'PERFECT BLOCK,COUNTER', 'both named on its BLOCK');
        same(r.back2, true, 'COUNTER taken back'); same(r.back2St, '1101', 'still blocking, perfect, its turn'); same(r.back1, true, 'PERFECT BLOCK taken back'); same(r.back1St, '0000', 'no block, its turn free'); same(r.hand, 'counter,perfect_block', 'both back in the hand');
        same(r.atk, 'basic', 'its basic hit ordered'); same(r.refused, false, 'a block card on one whose turn is an attack'); same(r.refSt, '0001', 'no block'); ok(/ITS TURN|HAS ITS ORDER|BASIC/.test(r.why), 'said why: ' + r.why);
    });
    check('a block card in the hand is ready for one whose turn is its block, and not for one whose turn is an attack', () => {
        const r = J(`(function(){ const { f, a } = __deck(3), g = followers[1]; _cb.tc.hand = ['perfect_block']; __pay(); cardBattlePlay(f, 'block', null, null); cardBattlePlay(g, 'basic', null, a);
            const c = u => cardBattleCards(u).find(x => x.hand && x.id === 'perfect_block'); return { f: !!c(f).ready, g: !!c(g).ready, tag: c(f).tag }; })()`);
        same(r.f, true, 'its turn its block'); same(r.g, false, 'its turn an attack'); same(r.tag, 'MODIFY', 'its tag');
    });

    group('ENEMIES BLOCK TOO, BOSSES AND THE BIG-BODIED AMONG THEM ("Everyone, bosses too")');
    check('a boss and a big-bodied creature block by their class\'s chance (else the rest\'s), as any enemy; switched off, none', () => {
        const r = J(`(function(){ const B = CARD_BATTLE.foeBlock, on0 = B.on, mk = (o) => Object.assign({ className: 'tank', isBoss: false, bodyR: 0 }, o);
            B.on = true; const o = { tank: _cbFoeBlockP(mk({})), boss: _cbFoeBlockP(mk({ isBoss: true })), big: _cbFoeBlockP(mk({ bodyR: 1.2 })), other: _cbFoeBlockP(mk({ className: 'queen', isBoss: true })), rest: B.other };
            B.on = false; o.off = _cbFoeBlockP(mk({ isBoss: true })); B.on = on0; return o; })()`);
        same(r.tank, 0.35, 'a tank'); same(r.boss, 0.35, 'a boss of the tank\'s class'); same(r.big, 0.35, 'a big-bodied tank'); same(r.other, r.rest, 'a boss of no listed class: the rest\'s'); same(r.off, 0, 'switched off');
    });

    group('A SAVE\'S BLOCK CARDS: taken out and paid back in shards at their sale value, once');
    check('an old save with 3 BLOCK cards and a deck holding them: none owned, none in the deck, 3 paid back at the SELL tab\'s price; the other cards kept', () => {
        const r = J(`(function(){ deckSaveApply({ v: 1, tactics: { block: 3, heavy_blow: 1 }, decks: [{ name: 'OLD', cards: { 'tactic:block': 3, 'tactic:heavy_blow': 1 } }], use: 0 });
            const o = { owned: tacticOwned('block'), heavy: tacticOwned('heavy_blow'), deck: JSON.stringify(decks[0].cards), owed: deckCutOwed ? deckCutOwed.block : 0, each: shopSellPrice('tactic:block') };
            const s0 = shardCount; o.paid = deckCutRefund(); o.gain = shardCount - s0; o.again = deckCutRefund(); return o; })()`);
        same(r.owned, 0, 'BLOCK owned'); same(r.heavy, 1, 'HEAVY BLOW kept'); same(r.deck, '{"tactic:heavy_blow":1}', 'the deck'); same(r.owed, 3, 'owed');
        ok(r.each > 0, 'a sale value: ' + r.each); same(r.paid, 3 * r.each, 'paid'); same(r.gain, r.paid, 'the shards'); same(r.again, 0, 'once');
    });

    console.log(failures ? `\n${failures} failing` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
