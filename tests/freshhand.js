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
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };
        /* a battle with a robot, your deck six PIERCE, six STALK and twelve ICE energy (24 cards), everyone hard to fell; on your first round */
        globalThis.__go = (id, deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); deck = deck || { 'tactic:pierce': 6, 'tactic:stalk': 6, 'energy:ice': 12 }; deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i); __fight(id || 'carrier_fire'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
        globalThis.__hand = H => H.tc.hand.length + H.en.hand.length;
        globalThis.__everywhere = H => H.tc.pool.length + H.en.pool.length + __hand(H) + H.tc.used.length + H.en.used.length + _cbStoreOf(H).length + [...H.en.on.values()].reduce((n, L) => n + L.length, 0) + cardIceN(H) + (H.tc.dull || []).length;
        /* the round ended with a block (no card played), and your next round begun */
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) cardBattlePlay(_cbSquad().find(u => u.role === 'camper'), 'block'); if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };
        /* your hand set by hand, the rest of your 24 in the deck */
        globalThis.__deal = (tac, en) => { const T = _cb.tc, E = _cb.en; for (const id of T.hand.splice(0)) T.pool.push(id); for (const el of E.hand.splice(0)) E.pool.push(el); for (const id of tac) { T.pool.splice(T.pool.indexOf(id), 1); T.hand.push(id); } for (const el of en) { E.pool.splice(E.pool.indexOf(el), 1); E.hand.push(el); } _cb.pile = null; _cbPileSync(_cb); };
        /* ICE energy from its deck into its bank (each card on ice needs its own, 2026-12-27) */
        globalThis.__bankIce = (H, n) => { for (let i = 0; i < n; i++) { const k = H.en.pool.indexOf('ice'); if (k >= 0) H.en.pool.splice(k, 1); _cbStoreOf(H).push('ice'); } H.pile = null; _cbPileSync(H); };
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
    const Sh = J(`(function(){ const o = { top: 0, etop: 0, n: 40 }; __go('carrier_fire', { 'tactic:finish': 1, 'tactic:pierce': 11, 'energy:core': 1, 'energy:ice': 11 }); _cb.inst.level = 1; _cbStoreOf(_cb).length = 0; const cap = _cbStoreCap; _cbStoreCap = () => 0;   /* (no room in the bank here: the energy goes back too) */
        try { for (let i = 0; i < o.n; i++) { __deal(['finish'], ['core']); _cbHandBack(_cb); if (_cb.tc.pool[_cb.tc.pool.length - 1] === 'finish') o.top++; if (_cb.en.pool[_cb.en.pool.length - 1] === 'core') o.etop++; o.all = _cb.tc.pool.length + _cb.en.pool.length; } } finally { _cbStoreCap = cap; } return o; })()`);
    check('SHUFFLED IN (the owner, 2026-12-27, from a game: "my hand isn\'t refreshing every single round. It needs to shuffle in all the cards in your hand"): a card put back is not left on top of the deck to be drawn again at once (it was, every time: the hand looked the same round after round); over 40 goes the one FINISH of twelve cards is on top only now and then, the one CORE energy too', () => {
        same(Sh.all, 24, 'every card back in the deck'); ok(Sh.top < 16, 'FINISH on top ' + Sh.top + ' of ' + Sh.n + ' (it was ' + Sh.n + ')'); ok(Sh.etop < 16, 'the CORE energy on top ' + Sh.etop + ' of ' + Sh.n);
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
    const C = J(`(function(){ const o = {}; __go(); _cb.inst.level = 2; __bankIce(_cb, 1); __deal(['pierce', 'stalk'], []); o.put = !!cardIcePut(_cb, 'tactic', 'pierce'); o.r1 = [cardIce(_cb).id, __hand(_cb)]; __end(); o.r2 = [cardIce(_cb) && cardIce(_cb).id, __hand(_cb), __everywhere(_cb)]; __end(); o.r3 = [cardIce(_cb) && cardIce(_cb).id, __hand(_cb)];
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
        __go('carrier_fire', { 'tactic:cold_storage': 3, 'tactic:pierce': 9, 'energy:ice': 12 }); _cb.inst.level = 2; __bankIce(_cb, 1); __deal(['cold_storage'], []); o.alone = [cardBattleTeam('cold_storage'), _cb.tc.hand.join(), String((_cb.say && _cb.say.text) || '')];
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
        R.tc.ice = null; _cbStoreOf(R).push('ice'); R.tc.hand = ['cold_storage', 'shatter_tc', 'pierce']; R.played = []; _ccTeam(R, N, forms, yours); o.iced = [cardIce(R) && cardIce(R).id, R.tc.hand.join(), R.played.map(p => p.id).join(), __log(/PUTS A CARD ON ICE/).length > 0];
        R.tc.hand = ['cold_storage', 'pierce']; R.played = []; _ccTeam(R, N, forms, yours); o.again = [R.tc.hand.join(), R.played.length];
        R.tc.ice = null; R.tc.hand = ['cold_storage']; _ccTeam(R, N, forms, yours); o.alone = [cardIce(R), R.tc.hand.join()]; return o; })()`);
    check('a robot plays it by your rule: a card whose time has not come (SHATTER with none of yours SLOWED) goes on its ice, said in the log without naming it; not with a card on ice already; not alone in its hand', () => {
        same(JSON.stringify(Kr.iced), '["shatter_tc","pierce","cold_storage",true]', 'put there'); same(JSON.stringify(Kr.again), '["cold_storage,pierce",0]', 'one at a time'); same(JSON.stringify(Kr.alone), '[null,"cold_storage"]', 'alone');
    });

    group('THE ICE: HOW MANY, AND THE BANK (the owner, 2026-12-27: "Equal to how many ice type creatures you have", "you can have one if you have no followers"; "You have to have ice in the bank", "One ICE energy per frozen card")');
    const I = J(`(function(){ const o = {}; __go(); _cb.inst.level = 4; const sq = _cbSquad().filter(u => u.isFollower), els = sq.map(u => u.element), set = L => sq.forEach((u, i) => { u.element = L[i]; });
        set(['fire', 'toxic', 'core']); o.none = cardIceCap(_cb); set(['ice', 'toxic', 'core']); o.one = cardIceCap(_cb); set(['ice', 'toxic', 'ice']); o.two = cardIceCap(_cb); sq[2].health = 0; sq[2].dead = true; o.fallen = cardIceCap(_cb); sq[2].dead = false; sq[2].health = sq[2].maxHealth;
        __deal(['pierce', 'stalk', 'pierce', 'stalk'], []); o.noBank = [cardIceBank(_cb), cardIceRoom(_cb), cardIceWhy(null), !!cardIcePut(_cb, 'tactic', 'pierce')];
        __bankIce(_cb, 1); o.first = [cardIceRoom(_cb), !!cardIcePut(_cb, 'tactic', 'pierce'), cardIceN(_cb), cardIceWhy(null)]; o.second0 = !!cardIcePut(_cb, 'tactic', 'stalk');
        __bankIce(_cb, 2); o.second = [!!cardIcePut(_cb, 'tactic', 'stalk'), cardIceN(_cb), cardIceList(_cb).map(c => c.id).join(), cardIce(_cb).id]; o.third = [!!cardIcePut(_cb, 'tactic', 'pierce'), cardIceWhy(null), _cbStoreOf(_cb).length];
        set(['fire', 'toxic', 'core']); o.capOne = [cardIceCap(_cb), cardIceN(_cb), cardIceWhy(null)]; set(els); return o; })()`);
    check('how many cards may be on ice: one with no ICE creature, one with one, two with two (a fallen one does not count); a card on ice stays when the number falls, and no more go on', () => {
        same(JSON.stringify([I.none, I.one, I.two, I.fallen]), '[1,1,2,1]', 'the limit'); same(JSON.stringify(I.capOne), '[1,2,"A CARD IS ON ICE ALREADY"]', 'the number fallen: both stay, none added');
    });
    check('each card on ice needs its own ICE energy in your bank: with none, no card goes on and the reason is said; with one, one card; the second needs another; with two ICE creatures and the energy, two; a third is refused, the ice full', () => {
        same(JSON.stringify(I.noBank), '[0,0,"NEEDS ICE ENERGY IN YOUR BANK",false]', 'no ICE energy in the bank'); same(JSON.stringify(I.first), '[1,true,1,"NEEDS ANOTHER ICE ENERGY IN YOUR BANK"]', 'one energy, one card'); same(I.second0, false, 'the second, with no energy for it');
        same(JSON.stringify(I.second), '[true,2,"pierce,stalk","pierce"]', 'two on ice, the oldest first'); same(JSON.stringify(I.third), '[false,"THE ICE IS FULL \u00b7 2 OF 2",3]', 'a third');
    });
    const Th = J(`(function(){ const o = {}; __go(); _cb.inst.level = 4; const sq = _cbSquad().filter(u => u.isFollower), f = sq[0]; sq[0].element = 'ice'; sq[2].element = 'ice'; __deal(['pierce', 'stalk'], []); __bankIce(_cb, 2);
        cardIcePut(_cb, 'tactic', 'pierce'); _cb.round++; cardIcePut(_cb, 'tactic', 'stalk'); const n0 = __everywhere(_cb);
        o.out = [cardBattleStoreOut('ice'), cardIceList(_cb).map(c => c.id).join(), _cb.tc.hand.join(), cardThaw(_cb, 'stalk'), __log(/STALK THAWS/).length > 0, __everywhere(_cb) === n0];   /* the newest, frozen this round: back, no cheaper */
        o.att = [cardBattleAttach('ice', f, 'bank'), cardIceN(_cb), _cb.tc.hand.slice().sort().join(), cardThaw(_cb, 'pierce'), __everywhere(_cb) === n0];   /* the older, a round on the ice: back, 1 less */
        cardBattleUndo(); o.undo = [_cbStoreOf(_cb).filter(e => e === 'ice').length, cardIceN(_cb)]; return o; })()`);
    check('the ICE energy leaves your bank (taken out, or given to a follower): the newest card on ice thaws straight back into your hand, said in the log; 1 less only if it waited a round; taking the energy back does not refreeze it; no card lost', () => {
        same(JSON.stringify(Th.out), '[true,"pierce","stalk",false,true,true]', 'one energy out: the newest back, no cheaper'); same(JSON.stringify(Th.att), '[true,0,"pierce,stalk",true,true]', 'the other given to a follower: the older back, 1 less'); same(Th.undo[1], 0, 'undone: the energy home, the cards stay in the hand');
    });

    group('A FOLLOWER\'S ENERGY INTO YOUR BANK (the owner, 2026-12-27: "you can take any energy from your followers and put it into your bank"; "A rule for everyone"; "As much as the bank has room for")');
    const Bk = J(`(function(){ const o = {}; __go(); _cb.inst.level = 2; const f = _cbSquad().find(u => u.isFollower); __deal([], ['ice', 'ice', 'ice']); for (const el of ['ice', 'ice', 'ice']) cardBattleAttach(el, f); _cb.en.on.get(f)[1] = 'fire';
        const on = () => (_cb.en.on.get(f) || []).join(), bank = () => _cbStoreOf(_cb).join(); o.start = [on(), bank()]; o.a = [cardBattleEnergyBank(f, 1), on(), bank(), __log(/INTO YOUR BANK/).length > 0];
        o.b = [cardBattleEnergyBank(f, 0), on(), bank()]; o.full = [cardBattleEnergyBank(f, 0), on(), /BANK IS FULL/.test(_cb.say.text)]; o.bad = [cardBattleEnergyBank(f, 5), cardBattleEnergyBank(null, 0)];
        cardBattleUndo(); o.u1 = [on(), bank()]; cardBattleUndo(); o.u2 = [on(), bank()]; _cb.playing = true; o.notYours = cardBattleEnergyBank(f, 0); _cb.playing = false; return o; })()`);
    check('on your turn an energy on one of yours, any element, goes into your bank while it has room (your Instinct level); a full bank refuses and says so; UNDO puts each back where it was; not while the round plays out', () => {
        same(JSON.stringify(Bk.start), '["ice,fire,ice",""]', 'three on it'); same(JSON.stringify(Bk.a), '[true,"ice,ice","fire",true]', 'the FIRE one, off-element, into the bank'); same(JSON.stringify(Bk.b), '[true,"ice","fire,ice"]', 'another');
        same(JSON.stringify(Bk.full), '[false,"ice",true]', 'the bank full at 2'); same(JSON.stringify(Bk.bad), '[false,false]', 'no such energy, no follower'); same(JSON.stringify([Bk.u1, Bk.u2]), '[["ice,ice","fire"],["ice,fire,ice",""]]', 'UNDO, twice: back in their places'); same(Bk.notYours, false, 'not in the play-out');
    });

    check('FULL TANK\'s starting energy is locked (the owner, 2026-12-28: "Lock its energy"): the bank refuses the two it began with and says why; it is spent first, and a cost taken back locks it again; energy put on it since goes to the bank', () => {
        const r = J(`(function(){ const o = {}; if (cardBattleActive()) cardBattleReset(); __forms(); const f = followers[0]; __go(); _cb.inst.level = 4; _cb.en.hand = []; _cb.en.bank = []; _cb.en.on.clear(); f.cards = ['full_tank', null]; _cbEquipBegin();
            const on = () => (_cb.en.on.get(f) || []).join(), L = () => cardBattleTankLocked(f).join(); o.start = [on() === f.element + ',' + f.element, L()]; o.no = [cardBattleEnergyBank(f, 0), cardBattleEnergyBank(f, 1), /MUST BE SPENT/.test(_cb.say.text), _cbStoreOf(_cb).length];
            _cb.en.hand = [f.element, 'ice']; cardBattleAttach(f.element, f); cardBattleAttach('ice', f); o.more = [L(), cardBattleEnergyBank(f, 3), cardBattleEnergyBank(f, 2), on() === f.element + ',' + f.element, _cbStoreOf(_cb).length]; _cb.en.bank = []; _cb.tc.hand = ['pierce'];
            const a = _cb.foes.filter(_cbFoeOk)[0], p = _cbEnPay(f, 'chance', 'pierce'); o.paid = [p.length, L(), f._cbTank.n]; _cbEnRefund(f, p); o.back = [L(), f._cbTank.n]; _cbEnPay(f, 'chance', 'pierce'); _cb.en.hand = [f.element]; cardBattleAttach(f.element, f); o.after = [L(), cardBattleEnergyBank(f, 0), cardBattleEnergyBank(f, 1)];
            f.cards = [null, null]; _cbEquipBegin(); o.off = cardBattleTankLocked(f).length; return o; })()`);
        same(JSON.stringify(r.start), '[true,"0,1"]', 'two on it, both locked'); same(JSON.stringify(r.no), '[false,false,true,0]', 'refused'); same(JSON.stringify(r.more), '["0,1",true,true,true,2]', 'what was put on since is free'); same(JSON.stringify(r.paid), '[1,"0",1]', 'one spent: one locked'); same(JSON.stringify(r.back), '["0,1",2]', 'given back: two'); same(JSON.stringify(r.after), '["0",false,true]', 'one locked, the new one free'); same(r.off, 0, 'not worn: none');
    });

    group('FOUR MORE ICE CARDS THAT USE THE FREEZE (the owner, 2026-12-27: "Make more Ice cards that use the freeze"; "PERMAFROST, SNOWBALL", "FLASH FREEZE, LONG WINTER")');
    const F4 = J(`(function(){ const o = {}, roles = ['brawler', 'sniper', 'camper'], ids = ['permafrost', 'snowball', 'flash_freeze', 'long_winter'];
        o.defs = ids.map(id => [CARD_CHANCE[id].name, tacticType(id), CARD_CHANCE[id].el, roles.map(r => tacticCostFor(id, r)).join(''), cardMakerOf(id)].join('|')).join(' / ');
        __go('carrier_fire', { 'tactic:permafrost': 2, 'tactic:snowball': 2, 'tactic:flash_freeze': 2, 'tactic:long_winter': 2, 'tactic:pierce': 4, 'energy:ice': 12 }); _cb.inst.level = 5; const sq = _cbSquad().filter(u => u.isFollower), f = sq.find(u => u.role === 'brawler'), g = sq.find(u => u.role === 'camper'), a = _cb.foes.filter(_cbFoeOk)[0];
        for (const u of sq) u.element = u === f ? 'ice' : 'core'; __bankIce(_cb, 3);
        /* PERMAFROST */ __deal(['permafrost', 'pierce'], ['ice', 'ice']); o.pfNo = [cardBattlePlay(g, 'chance', 'permafrost', true), /NOTHING ON ICE/.test(_cb.say.text)]; cardIcePut(_cb, 'tactic', 'pierce'); o.pf = [cardBattlePlay(g, 'chance', 'permafrost', true), g._cbBlock === true, g._cbPerfect === true];
        { g.health = g.maxHealth = 100000; const h0 = g.health; applyDamage(g, 500, a); const h1 = g.health; applyDamage(g, 500, a); o.pfHit = [h0 - h1, h1 - g.health > 0]; }
        /* SNOWBALL: one card put on ice so far */ f._cbModsOn = [CARD_CHANCE.snowball]; o.snow = [_cb.tc.iced, cardBattleMod(f, a).mult]; _cb.tc.iced = 3; o.snow.push(cardBattleMod(f, a).mult); _cb.tc.iced = 9; o.snow.push(cardBattleMod(f, a).mult); _cb.tc.iced = 0; o.snow.push(cardBattleMod(f, a).mult); f._cbModsOn = null; _cb.tc.iced = 1;
        /* LONG WINTER */ __deal(['long_winter'], ['ice']); o.lw = [cardBattleTeam('long_winter'), _cb.tc.winter]; __deal(['long_winter'], ['ice']); o.lwTwice = [cardBattleTeam('long_winter'), /ALREADY/.test(_cb.say.text)];
        _cb.round += 3; const c0 = tacticCost('pierce'); o.lwTake = [cardIceTake(), cardThaw(_cb, 'pierce'), c0, cardThawCut(_cb, 'pierce', c0), cardThawCut(_cb, 'pierce', 5)];
        /* FLASH FREEZE */ __deal(['flash_freeze', 'pierce'], []); const d0 = _cb.tc.pool.length + _cb.en.pool.length; o.ff = [cardBattleTeam('flash_freeze'), cardIcePicking(), cardIcePick('tactic', 'pierce'), cardIce(_cb) && cardIce(_cb).id, __hand(_cb), d0 - (_cb.tc.pool.length + _cb.en.pool.length), _cb.tc.used.indexOf('flash_freeze') >= 0];
        return o; })()`);
    check('the four: PERMAFROST a MODIFY card for a block, cost 1; SNOWBALL a MODIFY card for an attack, free; FLASH FREEZE a DIRECT card, free; LONG WINTER a DIRECT card, cost 1; all ICE, any class, KELVIN+CROSS\'s but PERMAFROST, NEWPEAK\'s since 2026-12-28', () => {
        same(F4.defs, 'PERMAFROST|modify|ice|111|newpeak / SNOWBALL|modify|ice|000|kelvin / FLASH FREEZE|direct|ice|000|kelvin / LONG WINTER|direct|ice|111|kelvin', 'the four');
    });
    check('PERMAFROST: refused with nothing on ice; with a card on ice it goes on a block, whose first real hit does no damage and the next does; SNOWBALL: +15% for each card you have put on ice this battle (one: +15%, three: +45%, never over +60%, none: nothing)', () => {
        same(JSON.stringify(F4.pfNo), '[false,true]', 'nothing on ice'); same(JSON.stringify(F4.pf), '[true,true,true]', 'on its block'); same(JSON.stringify(F4.pfHit), '[0,true]', 'the first hit nothing, the second something');
        same(JSON.stringify(F4.snow.map(x => Math.round(x * 100) / 100)), '[1,1.15,1.45,1.6,1]', 'SNOWBALL');
    });
    check('LONG WINTER: played directly, once a battle; a card three rounds on the ice comes back 3 cheaper (never under 0); FLASH FREEZE: played directly, the card you pick goes on ice and one card is drawn in its place', () => {
        same(JSON.stringify([F4.lw, F4.lwTwice]), '[[true,3],[false,true]]', 'once'); same(JSON.stringify(F4.lwTake.slice(0, 2)), '[true,true]', 'taken back'); same(F4.lwTake[3], Math.max(0, F4.lwTake[2] - 3), 'PIERCE, 3 less'); same(F4.lwTake[4], 2, 'a card of 5: 2');
        same(JSON.stringify(F4.ff), '[true,true,true,"pierce",1,1,true]', 'FLASH FREEZE: on ice, one drawn off the deck, a hand of one');
    });
    const R4 = J(`(function(){ const o = {}; __go('carrier_ice'); const R = _cb.rob, forms = _cb.foes.filter(_cbFoeOk), yours = _cbSquad().filter(u => _cbAlive(u)), N = _ccRoundPlan(R, forms, yours); for (const u of yours) u.slowed = 0; const a = forms[0];
        o.cap = [cardIceCap(R), forms.filter(x => x.element === 'ice').length]; R.tc.ice = null; R.tc.iced = 0; _cbStoreOf(R).length = 0; R.inst.level = 3; R.en.on.clear(); R.en.on.set(a, ['ice', 'ice']); R.en.hand = [];
        o.room0 = cardIceRoom(R); o.makes = [_ccIceRoom(R, forms), _cbStoreOf(R).join(), R.en.on.get(a).join(), __log(/TAKES ICE ENERGY OFF/).length > 0];
        R.tc.pool = ['pierce', 'pierce', 'pierce']; R.pile = null; _cbPileSync(R); R.tc.hand = ['flash_freeze', 'shatter_tc', 'pierce']; R.played = []; _ccTeam(R, N, forms, yours); o.ff = [cardIce(R) && cardIce(R).id, R.played.map(p => p.id).join(), R.tc.hand.length + R.en.hand.length, R.tc.iced];
        _cbStoreOf(R).push('none'); R.tc.hand = ['long_winter']; R.played = []; _ccTeam(R, N, forms, yours); o.lw = [R.tc.winter, R.played.map(p => p.id).join()];
        o.snow = [_ccModOk(a, yours[0], CARD_CHANCE.snowball, N), _ccMult(R, CARD_CHANCE.snowball)]; R.tc.iced = 0; o.snow0 = _ccModOk(a, yours[0], CARD_CHANCE.snowball, N); R.tc.iced = 1;
        R.tc.hand = ['permafrost']; R.en.on.set(a, ['ice', 'ice']); const T = _ccThreat, D = dmgFormType; _ccThreat = () => true; dmgFormType = () => 'crushing'; try { o.onIce = !!cardIce(R); o.pf = _ccGuardPick(R, a, yours).join(); R.tc.ice = null; o.pf0 = _ccGuardPick(R, a, yours).join(); } finally { _ccThreat = T; dmgFormType = D; } return o; })()`);
    check('the robots, by the same rules: its limit is its ICE forms (one at least); short of ICE energy in its bank it takes one off a form, into the bank, said in the log; it plays FLASH FREEZE (a card on its ice, one drawn), LONG WINTER once, SNOWBALL once it has frozen a card, PERMAFROST on a block only with a card on its ice', () => {
        same(Rb.who, 'carrier_ice', 'against'); same(R4.cap[0], Math.max(1, R4.cap[1]), 'its limit'); same(R4.room0, 0, 'no ICE energy in its bank'); same(JSON.stringify(R4.makes), '[true,"ice","ice",true]', 'one off its form');
        same(JSON.stringify(R4.ff), '["shatter_tc","flash_freeze",2,1]', 'FLASH FREEZE: SHATTER on its ice, a card drawn in its place'); same(JSON.stringify(R4.lw), '[3,"long_winter"]', 'LONG WINTER'); same(JSON.stringify([R4.snow[0], Math.round(R4.snow[1] * 100) / 100, R4.snow0]), '[true,1.15,false]', 'SNOWBALL');
        same(JSON.stringify([R4.onIce, R4.pf, R4.pf0]), '[true,"permafrost",""]', 'PERMAFROST (LONG WINTER paid for with the energy that is not its ICE: its card still on ice)');
    });
    const Dk = J(`(function(){ const o = { n: [], has: [], others: [], max: 0 }, five = ['cold_storage', 'snowball', 'permafrost', 'flash_freeze', 'long_winter'];
        for (let st = 1; st <= 4; st++) { const D = circuitDeckOf('carrier_ice', st); o.n.push(D.energy.length + '+' + D.tactics.length); o.has.push(five.filter(c => D.tactics.indexOf(c) >= 0).join()); for (const c of D.tactics) o.max = Math.max(o.max, D.tactics.filter(x => x === c).length); }
        for (const id in CIRCUIT_DECKS) if (id !== 'carrier_ice') for (let st = 1; st <= 4; st++) { const D = circuitDeckOf(id, st); if (D && five.some(c => D.tactics.indexOf(c) >= 0)) o.others.push(id + st); }
        __go('carrier_ice'); const Rb = _cb.rob, forms = _cb.foes.filter(_cbFoeOk); const bare = () => { Rb.en.hand.length = 0; _cbStoreOf(Rb).length = 0; for (const a of forms) Rb.en.on.set(a, []); Rb.tc.dull.length = 0; Rb.dullAt = null; };
        bare(); Rb.tc.hand = ['permafrost']; _ccDull(); o.pf = [Rb.tc.hand.join(), Rb.tc.dull.join()]; bare(); Rb.tc.hand = ['deep_freeze']; _ccDull(); o.df = [Rb.tc.hand.join(), Rb.tc.dull.join()]; return o; })()`);
    check('THE ICE CARRIER\'S OWN DECKS (the owner, 2026-12-28: "Give the robots\' decks COLD STORAGE and the new Ice cards"): COLD STORAGE from stage 1, SNOWBALL from 2, PERMAFROST from 3, FLASH FREEZE and LONG WINTER at 4; each stage its count of cards as before (10+10, 10+11, 11+12, 12+13), no card more than 3 times; no other robot\'s deck holds them (none has ICE energy for a card on ice); PERMAFROST it cannot pay for is not thrown away (it waits for a block), nor a dear attack card under the fresh hand every round', () => {
        same(Dk.n.join(), '10+10,10+11,11+12,12+13', 'the counts'); same(Dk.has.join(' | '), 'cold_storage | cold_storage,snowball | cold_storage,snowball,permafrost | cold_storage,snowball,permafrost,flash_freeze,long_winter', 'by stage'); ok(Dk.max <= 3, 'at most 3 of a card (' + Dk.max + ')'); same(Dk.others.join(), '', 'no other robot');
        same(JSON.stringify(Dk.pf), '["permafrost",""]', 'PERMAFROST kept'); same(JSON.stringify(Dk.df), '["deep_freeze",""]', 'DEEP FREEZE, too dear: kept too since 2026-12-28 (A FRESH HAND EVERY ROUND: a robot throws no card away as too dear, it goes back into its deck with the hand)');
    });
    const Pf = J(`(function(){ const o = {}; __go('carrier_ice'); const R = _cb.rob, forms = _cb.foes.filter(_cbFoeOk), yours = _cbSquad().filter(u => _cbAlive(u)), a = forms[0]; for (const u of yours) u.slowed = 0;
        const keep = { T: _ccThreat, D: dmgFormType, H: _cbCanHit, B: _cbFoeBlockP }; let threats = 1; _ccThreat = (x, ys) => x === a && ys.some(t => yours.indexOf(t) >= 0 && yours.indexOf(t) < threats); dmgFormType = () => 'crushing'; _cbCanHit = () => true; _cbFoeBlockP = () => 1;
        const scene = (hand, hp, n, iced) => { threats = n; R.tc.ice = null; R.tc.iceMore = []; R.tc.iced = 0; _cbStoreOf(R).length = 0; R.inst.level = 3; R.en.on.clear(); R.en.on.set(a, ['ice', 'ice']); R.en.hand = []; R.played = []; R.plays = new Map(); R.plan = null; for (const f of forms) { f.health = f.maxHealth; f._cbBlockAt = null; } a.health = a.maxHealth * hp;
            if (iced) { _cbStoreOf(R).push('ice'); R.tc.hand = [iced]; cardIcePut(R, 'tactic', iced); } R.tc.hand = hand.slice();
            const N = R.plan = _ccRoundPlan(R, forms, yours), blocks = N.block.has(a); _ccTeam(R, N, forms, yours); const g = blocks ? _ccGuardPick(R, a, yours).filter(id => _ccTake(R, a, id)) : [];
            return [blocks, N.frost || '', blocks ? N.why.get(a) : '', g.join(), cardIce(R) ? cardIce(R).id : '', R.tc.hand.slice().sort().join()]; };
        try { o.hurt = scene(['permafrost', 'cold_storage', 'pierce'], 0.3, 1);   /* (hurt, though it could strike: nothing on its ice yet) */
            o.two = scene(['permafrost', 'cold_storage', 'pierce'], 1, 2);         /* (not hurt: two of yours can come at it) */
            o.one = scene(['permafrost', 'cold_storage', 'pierce'], 1, 1);         /* (not hurt, one of yours, it can strike: it strikes) */
            o.noIce = scene(['permafrost', 'pierce'], 0.3, 1);                     /* (nothing on its ice and no card to put one there) */
            o.onIce = scene(['permafrost'], 0.3, 1, 'pierce');                     /* (a card already on its ice) */
            _cbCanHit = (u, t) => u !== a; o.cannot = scene(['permafrost', 'flash_freeze', 'pierce'], 1, 1);   /* (not hurt, one of yours, it cannot strike: FLASH FREEZE puts the card on) */
        } finally { _ccThreat = keep.T; dmgFormType = keep.D; _cbCanHit = keep.H; _cbFoeBlockP = keep.B; } return o; })()`);
    check('PERMAFROST, EASIER FOR A ROBOT (the owner, 2026-12-28: "Make PERMAFROST easier for the robot to play"): with it in its hand a form one of yours can come at blocks with it when it is hurt though it could strike, or two of yours can come at it, or it cannot strike; the card on its ice put there the same round by COLD STORAGE or FLASH FREEZE, PERMAFROST kept in its hand for the block; not for one of yours when it is whole and can strike; not with no card on its ice and none to put one there; with a card already on its ice, no other card needed', () => {
        same(JSON.stringify(Pf.hurt), '[true,"permafrost","PERMAFROST \u00b7 BLOCKS","permafrost","pierce",""]', 'hurt: COLD STORAGE puts PIERCE on its ice, PERMAFROST on its block');
        same(JSON.stringify(Pf.two.slice(0, 5)), '[true,"permafrost","PERMAFROST \u00b7 BLOCKS","permafrost","pierce"]', 'two of yours at it'); same(JSON.stringify(Pf.one.slice(0, 2)), '[false,""]', 'whole, one of yours, it can strike: no block');
        same(JSON.stringify(Pf.noIce.slice(0, 2)), '[false,""]', 'no way to a card on its ice'); same(JSON.stringify(Pf.onIce.slice(0, 5)), '[true,"permafrost","PERMAFROST \u00b7 BLOCKS","permafrost","pierce"]', 'a card already on its ice');
        same(JSON.stringify([Pf.cannot[0], Pf.cannot[1], String(Pf.cannot[3]).split(',')[0], Pf.cannot[4]]), '[true,"permafrost","permafrost","pierce"]', 'it cannot strike: FLASH FREEZE, then PERMAFROST (its first guard card; a free HUNKER dealt with it goes on the block too, which is right: this check failed on that about 1 run in 20, 2026-12-29): ' + Pf.cannot[3]);
    });
    const St = J(`(function(){ const o = {}; __go(); const E = _cb.en, B = _cbStoreOf(_cb), sq = _cbSquad().filter(u => u.isFollower), [f1, f2, f3] = sq, cap0 = _cbStoreCap; _cbStoreCap = () => 3; o.on = cardBattleStickOn();
        const fresh = () => { B.length = 0; E.on.clear(); for (const f of sq) { f._cbStuck = null; f._cbTank = null; } _cb.orders.length = 0; _cb.acted.clear(); __deal([], []); }, onOf = f => (E.on.get(f) || []).join(), sk = f => f._cbStuck ? Object.keys(f._cbStuck).sort().map(k => k + f._cbStuck[k]).join('+') : '-', end = () => { cardBattlePlay(f3, 'block'); return cardBattleEndTurn(); }, round = () => __steps(9000, () => !cardBattleActive() || __mine());
        try {
            /* room for all: at END TURN the hand's energy keeps out of the room the creatures' will take; the round played, theirs goes in */ fresh(); E.on.set(f1, ['fire', 'ice']); E.on.set(f2, ['toxic']); __deal([], ['ice']); o.press = [end(), B.join(), onOf(f1), onOf(f2), E.hand.join(), _cbEnSettleN(_cb)]; round(); o.room = [B.join(), onOf(f1), onOf(f2), sk(f1), __log(/YOUR CREATURES' ENERGY/).length > 0];
            /* little room: one to the bank, the rest stuck, off-element too */ fresh(); B.push('none', 'none'); E.on.set(f1, ['fire', 'ice']); E.on.set(f2, ['toxic']); end(); round(); o.tight = [B.join(), onOf(f1), onOf(f2), sk(f1), sk(f2), cardBattleStuckAt(f1).join(), cardBattleLockedAt(f2).join()];
            /* stuck: not into the bank, though it has room; a fresh one beside it is free */ B.length = 0; o.refuse = [cardBattleEnergyBank(f1, 0), /STUCK ON IT/.test((_cb.say || {}).text || ''), onOf(f1), B.length]; E.on.get(f1).push('ice'); o.beside = [cardBattleStuckAt(f1).join(), cardBattleEnergyBank(f1, 1), onOf(f1), B.join()];
            /* spent, it is stuck no more: counted anew as the round ends */ B.length = 0; B.push('none', 'none', 'none'); E.on.delete(f1); E.on.set(f2, ['toxic', 'toxic']); _cb.orders.length = 0; _cb.acted.clear(); end(); round(); o.spent = [sk(f1), sk(f2), onOf(f2)];
            /* FULL TANK's starting energy stays as it is: neither banked nor counted stuck */ fresh(); E.on.set(f1, ['fire', 'fire']); f1._cbTank = { el: 'fire', n: 1 }; end(); round(); o.tank = [B.join(), onOf(f1), sk(f1), cardBattleLockedAt(f1).join()];
            /* A MOLLUSK HOLDS: its energy is left on it, neither banked nor stuck, and may be taken by hand */ fresh(); const ev0 = f2.evolved; f2.evolved = 'hornshell'; E.on.set(f2, ['fire', 'toxic']); E.on.set(f1, ['fire']); o.holds = habitHolds(f2); end(); round(); o.mollusk = [B.join(), onOf(f2), sk(f2), cardBattleLockedAt(f2).join(), cardBattleEnergyBank(f2, 0), B.join()]; f2.evolved = ev0;
            /* the switch off: nothing settles, and energy of another element lapses as before */ CARD_BATTLE.enStick = false; fresh(); E.on.set(f1, ['fire', 'ice']); o.off = [cardBattleStickOn(), end()]; round(); o.offAfter = [B.join(), onOf(f1)]; CARD_BATTLE.enStick = true;
            /* what is said as an energy goes on one of yours: nothing of "this round only" any more; with the switch off, as before */ { fresh(); __deal([], ['ice']); cardBattleAttach('ice', f1); o.said = (_cb.say || {}).text; const P = cardBattlePreview(player, 'energy', 'ice', f1); o.prev = P && P.text; CARD_BATTLE.enStick = false; fresh(); __deal([], ['ice']); cardBattleAttach('ice', f1); o.saidOff = (_cb.say || {}).text; CARD_BATTLE.enStick = true; o.fx = CUBE_OPTIONS.capacitor.fx; { const ev1 = f2.evolved; f2.evolved = 'hornshell'; fresh(); __deal([], ['ice']); cardBattleAttach('ice', f2); o.saidHold = (_cb.say || {}).text; f2.evolved = ev1; } }
            /* not in the Circuit tutorial's lesson battles */ { const L0 = circuitTutorialLesson; circuitTutorialLesson = () => ({ match: 1 }); o.lesson = cardBattleStickOn(); circuitTutorialLesson = L0; o.lessonAfter = cardBattleStickOn(); }
            /* a robot, by the same rule */ const R = _cb.rob, forms = _cb.foes.filter(_cbFoeOk), a = forms[0], RB = _cbStoreOf(R); RB.length = 0; R.en.on.clear(); R.en.on.set(a, ['ice', 'fire', 'ice']); a._cbStuck = null; _cbStoreCap = H => H === R ? 1 : 3; o.rob = [_cbEnSettle(R, forms).join(), RB.join(), (R.en.on.get(a) || []).join(), sk(a)];
            RB.length = 0; R.tc.ice = null; R.tc.iceMore = []; o.robIce = [cardBattleStuckAt(a, R.en.on.get(a)).join(), _ccIceRoom(R, forms), RB.join(), (R.en.on.get(a) || []).join()];   /* (no ICE energy of its that is free: none taken off its form for a card on ice) */
        } finally { _cbStoreCap = cap0; CARD_BATTLE.enStick = true; } return o; })()`);
    check('ENERGY ON A CREATURE: FREE FOR A TURN, THEN THE BANK OR STUCK (the owner, 2026-12-28: "it lasts for that turn, and at that point it either goes to the bank if there\'s space, or it becomes locked onto the creature itself [...] It\'s stuck there."; "The creatures\' energy first"; off-element "Same as any energy"): it stays on its creature while the round plays; as you END TURN your hand\'s energy keeps out of the room the creatures\' will take; the round over, theirs goes into your bank, said in the log', () => {
        same(St.on, true, 'the rule on, with the bank'); same(JSON.stringify(St.press), '[true,"","fire,ice","toxic","ice",3]', 'END TURN: still on them, the bank\'s three places kept for them, the hand\'s ICE not stored');
        same(JSON.stringify(St.room), '["fire,ice,toxic","","","-",true]', 'the round over: all three in the bank, none left on them, none stuck');
    });
    check('no room: what the bank cannot take is STUCK on its creature, energy of another element too; nothing is lost; stuck energy cannot be taken into the bank though it has room, said; a fresh one beside it can', () => {
        same(JSON.stringify(St.tight), '["none,none,fire","ice","toxic","ice1","toxic1","0","0"]', 'one to the bank, two stuck, padlocked');
        same(JSON.stringify(St.refuse), '[false,true,"ice",0]', 'refused, said'); same(JSON.stringify(St.beside), '["0",true,"ice","ice"]', 'the fresh one into the bank, the stuck one stays');
    });
    check('a stuck energy its creature has spent is stuck no more (counted anew as each round ends); FULL TANK\'s starting energy is neither banked nor counted; A MOLLUSK HOLDS: its energy stays on it, neither banked nor stuck, and may still be taken by hand; with the switch off nothing settles and energy of another element lapses as before', () => {
        same(JSON.stringify(St.spent), '["-","toxic2","toxic,toxic"]', 'the first has none left: none stuck; the second, the bank full, two stuck');
        same(JSON.stringify(St.tank), '["fire","fire","-","0"]', 'FULL TANK: its one starting energy stays, the other to the bank');
        same(St.holds, true, 'a Mollusk'); same(JSON.stringify(St.mollusk), '["fire","fire,toxic","-","",true,"fire,fire"]', 'the other creature\'s to the bank; the Mollusk\'s two still on it, free, one taken by hand');
        same(JSON.stringify(St.off), '[false,true]', 'off'); same(JSON.stringify(St.offAfter), '["","fire"]', 'off: nothing to the bank, the ICE lapsed'); same(JSON.stringify([St.lesson, St.lessonAfter]), '[false,true]', 'not in the Circuit tutorial\'s lesson battles (battle 2 teaches the bank: its room must not be filled for you)');
    });
    check('its words: an energy put on a creature is no longer said to be THIS ROUND ONLY or KEPT (it was, after the rule went in: found by another session, 2026-12-28); with the switch off, as before; HOLD CHARGE says what it does now', () => {
        ok(/\+ICE ENERGY$/.test(St.said) && !/ROUND ONLY|KEPT/.test(St.said), 'said: ' + St.said); ok(!/ROUND ONLY|KEPT/.test(St.prev || ''), 'before it is let go: ' + St.prev); ok(/THIS ROUND ONLY$/.test(St.saidOff), 'off: ' + St.saidOff); ok(/\+ICE ENERGY \u00b7 KEPT$/.test(St.saidHold), 'a Mollusk\'s is still KEPT (it stays on it): ' + St.saidHold); ok(/stays on them, free/.test(St.fx) && !/lapse/.test(St.fx), St.fx);
    });
    check('a robot, by the same rule: its creatures\' energy into its bank while it has room, the rest stuck on them; no stuck ICE energy is taken off a form to hold a card on ice', () => {
        same(JSON.stringify(St.rob), '["1,2","ice","fire,ice","fire1+ice1"]', 'one to its bank, two stuck'); same(JSON.stringify(St.robIce), '["0,1",false,"","fire,ice"]', 'its stuck ICE stays on its form');
    });
    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
