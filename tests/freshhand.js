// A FRESH HAND EVERY ROUND, and COLD STORAGE (the owner, 2026-12-27: "go to where the hand is refreshed every single round. You start off with 1 matching your instinct, and it gets refreshed every
// single turn round. This makes it to where [...] the ice cards have more playability with their freeze effect. And you should make a card that says freeze another card."; by question box:
// "Exactly your Instinct level"; "Back into the deck"; "Whenever you end your turn with energy in your hand, make a little animation where the energy is sent up to your bank"; "Free play: ice one of
// your cards"; docs/DECK-ECONOMY.md 1b). Checked: the hand each round is the Instinct level's, the first too; what was not played is back in the deck and no card is lost; the hand's energy goes to
// the bank as you END TURN (the record the screen's spark reads), the rest back into the deck when the bank is full; a card ON ICE stays through the refresh; a card thrown away is in the pile and
// none comes in its place; a robot by the same rule; the Circuit tutorial's battles and the switch off keep the hand; COLD STORAGE, yours and a robot's.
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
(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.health = f.maxHealth = 1e6; });
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if (circuitChallenge(id, true) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };
        /* a battle with a robot, your deck six PIERCE, six STALK and twelve ICE energy (24 cards), everyone hard to fell; on your first round */
        globalThis.__go = (id, deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); deck = deck || { 'tactic:pierce': 6, 'tactic:stalk': 6, 'energy:ice': 12 }; deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i); __fight(id || 'carrier_fire'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
        globalThis.__hand = H => H.tc.hand.length + H.en.hand.length;
        globalThis.__everywhere = H => H.tc.pool.length + H.en.pool.length + __hand(H) + H.tc.used.length + H.en.used.length + _cbStoreOf(H).length + [...H.en.on.values()].reduce((n, L) => n + L.length, 0) + (cardIce(H) ? 1 : 0) + (H.tc.dull || []).length;
        /* the round ended with a block (no card played), and your next round begun */
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) cardBattlePlay(_cbSquad().find(u => u.role === 'camper'), 'block'); if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };
        /* your hand set by hand, the rest of your 24 in the deck */
        globalThis.__deal = (tac, en) => { const T = _cb.tc, E = _cb.en; for (const id of T.hand.splice(0)) T.pool.push(id); for (const el of E.hand.splice(0)) E.pool.push(el); for (const id of tac) { T.pool.splice(T.pool.indexOf(id), 1); T.hand.push(id); } for (const el of en) { E.pool.splice(E.pool.indexOf(el), 1); E.hand.push(el); } _cb.pile = null; _cbPileSync(_cb); };
        globalThis.__log = re => (_cb.log || []).map(l => l.t || l.text || '').filter(t => re.test(t));`);

    group('YOUR HAND, NEW EVERY ROUND');
    const A = J(`(function(){ const o = {}; __go(); o.on = [cardBattleRefresh(_cb), cardBattleStoreOn()]; o.r1 = [_cbInstLevel(), __hand(_cb), _cb.tc.pool.length + _cb.en.pool.length, __everywhere(_cb)];
        _cb.inst.level = 3; __end(); o.r2 = [_cbInstLevel(), __hand(_cb), __everywhere(_cb), _cb.tc.used.length + _cb.en.used.length];
        __deal(['pierce', 'stalk', 'stalk'], []); const before = _cb.tc.pool.filter(x => x === 'stalk').length; __end(); o.r3 = [__hand(_cb), __everywhere(_cb), _cb.tc.used.length, _cb.tc.pool.filter(x => x === 'stalk').length + _cb.tc.hand.filter(x => x === 'stalk').length, before + 2];
        _cb.inst.level = 6; __end(); o.r4 = __hand(_cb); _cb.inst.level = 9; __end(); o.max = [__hand(_cb), _cbHandMax(_cb)]; return o; })()`);
    check('the players\' game has it; your first hand is your Instinct level (1 card, no opening five), the rest of your 24 in the deck', () => {
        same(JSON.stringify(A.on), '[true,true]', 'the rule, and the bank'); same(JSON.stringify(A.r1), '[1,1,23,24]', 'round 1: level, hand, deck, every card');
    });
    check('each round after, a new hand of your Instinct level (3 at level 3, 6 at level 6, never over the hand\'s seven); the cards you did not play are back in your deck, none in the discard pile, none lost', () => {
        same(JSON.stringify(A.r2), '[3,3,24,0]', 'round 2 at level 3'); same(JSON.stringify(A.r3.slice(0, 3)), '[3,24,0]', 'round 3'); same(A.r3[3], A.r3[4], 'the STALKs not played: back among the deck\'s'); same(A.r4, 6, 'level 6');
        same(JSON.stringify(A.max), '[7,7]', 'level 9: the hand\'s seven');
    });
    const B = J(`(function(){ const o = {}; __go(); _cb.inst.level = 3; __deal(['pierce'], ['ice', 'ice']); const fly0 = _cb.bankFly || null; cardBattlePlay(_cbSquad().find(u => u.role === 'camper'), 'block'); cardBattleEndTurn();
        o.end = [_cb.en.hand.length, _cbStoreOf(_cb).join(), !!_cb.bankFly && _cb.bankFly !== fly0, _cb.bankFly ? _cb.bankFly.els.join() : '', __log(/YOUR HAND'S ENERGY TO YOUR BANK/).length];
        __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > 1)); o.next = [_cbStoreOf(_cb).length, __hand(_cb), __everywhere(_cb)];
        /* a full bank: level 1 holds 1 */ _cb.inst.level = 1; for (const el of _cbStoreOf(_cb).splice(0)) _cb.en.pool.push(el); for (const el of _cb.en.hand.splice(0)) _cb.en.pool.push(el); __deal([], ['ice', 'ice']); const n = _cb.round; cardBattlePlay(_cbSquad().find(u => u.role === 'camper'), 'block'); cardBattleEndTurn(); o.full = [_cbStoreOf(_cb).length, _cb.en.hand.length, _cb.bankFly.els.length];
        __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)); o.after = [_cbStoreOf(_cb).length, __hand(_cb), __everywhere(_cb)];
        /* the screen's side of it, in this page with no screen: read, and no error */ let err = ''; try { uniBankFlyNote(); _uniBankFly(); } catch (e) { err = String(e); } o.err = err; return o; })()`);
    check('END TURN with energy in your hand: it goes to your bank (the record the screen\'s spark reads names each one, the log says it); it is there next round, beside your new hand; no card lost', () => {
        same(JSON.stringify(B.end), '[0,"ice,ice",true,"ice,ice",1]', 'as you END TURN'); same(JSON.stringify(B.next), '[2,3,24]', 'the round after: bank, hand, every card');
    });
    check('a full bank takes no more: at Instinct level 1 it holds 1, the other energy card goes back into your deck with the hand; the screen\'s code runs without a screen', () => {
        same(JSON.stringify(B.full), '[1,1,1]', 'one stored, one left in the hand'); same(JSON.stringify(B.after), '[1,1,24]', 'the round after: bank 1, a hand of 1, every card'); same(B.err, '', 'no error');
    });
    const C = J(`(function(){ const o = {}; __go(); _cb.inst.level = 2; __deal(['pierce', 'stalk'], []); o.put = !!cardIcePut(_cb, 'tactic', 'pierce'); o.r1 = [cardIce(_cb).id, __hand(_cb)]; __end(); o.r2 = [cardIce(_cb) && cardIce(_cb).id, __hand(_cb), __everywhere(_cb)]; __end(); o.r3 = [cardIce(_cb) && cardIce(_cb).id, __hand(_cb)];
        o.take = cardIceTake(); o.back = [cardIce(_cb), __hand(_cb), _cb.tc.hand.indexOf('pierce') >= 0, cardThaw(_cb, 'pierce') > 0];
        /* thrown away with DISCARD: to the pile, and the next hand is the level's all the same */ const id = _cb.tc.hand[0]; _cb.tc.hand.splice(0, 1); _cb.tc.dull.push(id); const u0 = _cb.tc.used.length; __end(); o.dull = [_cb.tc.used.length - u0, __hand(_cb), __everywhere(_cb)]; return o; })()`);
    check('a card ON ICE is out of your hand, so the refresh leaves it: there two rounds on, your hand new around it; taken back, it is in your hand over the level\'s cards, for 1 less', () => {
        same(JSON.stringify([C.put, C.r1]), '[true,["pierce",1]]', 'put there'); same(JSON.stringify(C.r2), '["pierce",2,24]', 'the round after'); same(JSON.stringify(C.r3), '["pierce",2]', 'and the next'); same(JSON.stringify([C.take, C.back]), '[true,[null,3,true,true]]', 'taken back');
    });
    check('a card thrown away with DISCARD is in the discard pile, and no card comes in its place: the next hand is your Instinct level\'s, exactly', () => { same(JSON.stringify(C.dull), '[1,2,24]', 'the pile, the hand, every card'); });

    group('THE WAY BACK, AND THE TUTORIAL');
    const D = J(`(function(){ const o = {}; __go(); const L = circuitTutorialLesson; circuitTutorialLesson = () => ({ match: 'next' }); o.tut = cardBattleRefresh(_cb); circuitTutorialLesson = L; DECK_RULE.refresh = false; o.off = cardBattleRefresh(_cb);
        if (cardBattleActive()) cardBattleReset(); __forms(); __fight('carrier_fire'); o.five = __hand(_cb); __end(); o.kept = __hand(_cb); DECK_RULE.refresh = true; return o; })()`);
    check('the Circuit tutorial\'s two battles keep the hand (their lessons ask for cards it must hold); with the switch off, the opening five and a hand kept from round to round, as before', () => {
        same(JSON.stringify([D.tut, D.off]), '[false,false]', 'not there'); same(D.five, 5, 'the opening five'); ok(D.kept >= 5, 'kept, and one drawn: ' + D.kept);
    });

    group('THE ROBOTS, BY THE SAME RULE');
    const Rb = J(`(function(){ const o = {}; __go('carrier_ice'); const R = _cb.rob; o.who = R.id; o.on = cardBattleRefresh(R);
        const all = () => R.tc.pool.length + R.en.pool.length + R.tc.hand.length + R.en.hand.length + _cbStoreOf(R).length;
        R.inst.level = 2; R.tc.pool = ['pierce', 'pierce', 'finish', 'mark']; R.tc.hand = ['shatter_tc', 'pierce', 'mark']; R.en.pool = ['ice', 'ice']; R.en.hand = ['ice', 'ice', 'ice']; _cbStoreOf(R).length = 0; R.pile = null; R.tc.ice = null; const n0 = all(); R.freshAt = 0; _ccDraw();
        o.draw = [R.tc.hand.length + R.en.hand.length, _cbStoreOf(R).length, all() === n0, __log(/STORES 2 ENERGY IN ITS BANK/).length > 0]; const h = R.tc.hand.concat(R.en.hand).join(); _ccDraw(); o.once = R.tc.hand.concat(R.en.hand).join() === h;
        return o; })()`);
    check('a robot\'s hand is refreshed as its round begins: its energy to its bank while there is room (its Instinct level), the rest of its hand back into its deck, its Instinct level drawn; once a round; no card lost', () => {
        same(Rb.who, 'carrier_ice', 'against'); same(Rb.on, true, 'the rule'); same(JSON.stringify(Rb.draw), '[2,2,true,true]', 'a hand of 2, 2 stored, every card, said'); same(Rb.once, true, 'not twice in a round');
    });

    group('COLD STORAGE');
    const K = J(`(function(){ const o = {}, roles = ['brawler', 'sniper', 'camper'], C = CARD_CHANCE.cold_storage; o.def = [C.name, tacticType('cold_storage'), C.el, roles.map(r => tacticCostFor('cold_storage', r)).join(''), cardMakerOf('cold_storage'), typeof tacticD8 === 'function' && tacticD8('cold_storage')];
        o.direct = [TACTIC_TYPE_WORDS.direct, CARD_FACE_TYPES.direct[0], tacticCardOf('cold_storage').ctype, tacticFaceModel('cold_storage').who, tacticType('hold_the_line'), CARD_FACE_TYPES[tacticType('hold_the_line')][0], UNI_SETS.indexOf('direct') > UNI_SETS.indexOf('team')]; o.pack = equipPackTactics(EQUIP_PACK).some(c => String(c.id || c).replace(/^tactic:/, '') === 'cold_storage');
        __go('carrier_fire', { 'tactic:cold_storage': 3, 'tactic:pierce': 9, 'energy:ice': 12 }); _cb.inst.level = 2; __deal(['cold_storage'], []); o.alone = [cardBattleTeam('cold_storage'), _cb.tc.hand.join(), String((_cb.say && _cb.say.text) || '')];
        __deal(['cold_storage', 'pierce'], []); const acted = _cb.orders.length; o.play = cardBattleTeam('cold_storage'); o.picking = cardIcePicking(); o.pick = cardIcePick('tactic', 'pierce'); o.after = [cardIce(_cb) && cardIce(_cb).id, _cb.tc.hand.join(), _cb.tc.used.join(), _cb.orders.length === acted, __log(/COLD STORAGE/).length > 0];
        __end(); o.next = [cardIce(_cb) && cardIce(_cb).id, __hand(_cb)]; __deal(['cold_storage', 'pierce'], []); o.second = [cardBattleTeam('cold_storage'), String((_cb.say && _cb.say.text) || '')];
        const tell = cardBattleTeamTell('cold_storage'); o.tell = tell && tell.ok; o.marks = typeof fxMarksOf === 'function' ? 1 : 0; return o; })()`);
    check('the card: COLD STORAGE, a DIRECT card (the owner, 2026-12-27: cards played directly "should have their own category"; its name, "DIRECT"; "TEAM stays TEAM"), ICE, free for every class, KELVIN+CROSS\'s; in Pack 1, not one of DOUBLE EIGHT\'s; its tag, its band and its words say DIRECT, a TEAM card\'s still TEAM', () => {
        same(JSON.stringify(K.def), '["COLD STORAGE","direct","ice","000","kelvin",false]', 'the card'); same(K.pack, true, 'in Pack 1'); same(JSON.stringify(K.direct), '["DIRECT","DIRECT","direct","No follower\'s turn","team","TEAM",true]', 'DIRECT on it; HOLD THE LINE a TEAM card');
    });
    check('played with another card in your hand: you pick the card, it goes ON ICE, COLD STORAGE to the discard pile, no follower\'s order used, said in the log; the card is still on ice next round', () => {
        same(JSON.stringify([K.play, K.picking, K.pick]), '[true,true,true]', 'played, the pick open, picked'); same(JSON.stringify(K.after), '["pierce","","cold_storage",true,true]', 'on ice'); same(JSON.stringify(K.next), '["pierce",2]', 'next round');
    });
    check('never wasted: alone in your hand it is refused (no other card to freeze) and stays; with a card on ice already it is refused', () => {
        same(JSON.stringify(K.alone.slice(0, 2)), '[false,"cold_storage"]', 'alone'); ok(/NO OTHER CARD/.test(K.alone[2]), 'said: ' + K.alone[2]); same(K.second[0], false, 'a card on ice already'); ok(/ON ICE ALREADY/.test(K.second[1]), 'said: ' + K.second[1]); same(K.tell, 'no', 'the words over it');
    });
    const Kr = J(`(function(){ const o = {}; __go('carrier_ice'); const R = _cb.rob, forms = _cb.foes.filter(_cbFoeOk), yours = _cbSquad().filter(u => _cbAlive(u)), N = _ccRoundPlan(R, forms, yours); for (const u of yours) u.slowed = 0;
        R.tc.ice = null; R.tc.hand = ['cold_storage', 'shatter_tc', 'pierce']; R.played = []; _ccTeam(R, N, forms, yours); o.iced = [cardIce(R) && cardIce(R).id, R.tc.hand.join(), R.played.map(p => p.id).join(), __log(/PUTS A CARD ON ICE/).length > 0];
        R.tc.hand = ['cold_storage', 'pierce']; R.played = []; _ccTeam(R, N, forms, yours); o.again = [R.tc.hand.join(), R.played.length];
        R.tc.ice = null; R.tc.hand = ['cold_storage']; _ccTeam(R, N, forms, yours); o.alone = [cardIce(R), R.tc.hand.join()]; return o; })()`);
    check('a robot plays it by your rule: a card whose time has not come (SHATTER with none of yours SLOWED) goes on its ice, said in the log without naming it; not with a card on ice already; not alone in its hand', () => {
        same(JSON.stringify(Kr.iced), '["shatter_tc","pierce","cold_storage",true]', 'put there'); same(JSON.stringify(Kr.again), '["cold_storage,pierce",0]', 'one at a time'); same(JSON.stringify(Kr.alone), '[null,"cold_storage"]', 'alone');
    });
    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
