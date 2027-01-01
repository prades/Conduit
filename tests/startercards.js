// THE STARTER CARDS AND THE STARTER PACK (the owner, 2026-12-26: "the beginning decks have [weak] cards that the tutorial can use to teach you everything and you keep those cards you have to upgrade
// to upgrade your decks"; "Three plain cards"; "Cheap brand, newer Chinese": DOUBLE EIGHT; docs/FACILITY-CIRCUIT.md 0.T; js/cardbattle.js CARD_CHANCE jab, hunker, steady; js/decks.js starterPackGive).
// Checked: the three cards as cards (their type, free for every class, never in a pack or the shop), what each does in a battle (JAB two orders that round and its attacks at half, the owner's
// rework the same day: "a double action that allows you to attack twice at 50% power", "Two orders this round"; HUNKER the first hit 25% less, STEADY the next attack
// cannot miss), each taken back by UNDO, and the pack: two of each into the deck in use, once, kept in the save.
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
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
    run(`CIRCUIT_DECK88.tactics = CIRCUIT_DECK88.tut;   /* (the robot fought here without its HUDDLE: your blows on its form are measured) */ gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* a battle of cards with the FIRE CARRIER, yours a Brawler, a Mage and a Technician, everyone hard to fell; on your first round */
        globalThis.__go = (deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); if (deck) { decks.length = 0; deckMake('T'); const d = decks[0]; d.cards = {}; for (const k in deck) d.cards[k] = deck[k]; } __fight('carrier_fire'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };   /* (a robot just fought is not ready at once) */
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.health = f.maxHealth = 1e6; });
        globalThis.__on = H => [...H.en.on.values()].reduce((n, L) => n + L.length, 0);
        globalThis.__all = H => { const D = _cbDiscardOf(H); return _cbPileLeft(H) + _cbPileHandN(H) + D.energy.length + D.tactic.length; };
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) { const f = _cbSquad().find(u => u.role === 'brawler' && !_cb.acted.has(u)) || _cbSquad()[0]; cardBattlePlay(f, 'basic', null, _cb.foes.filter(_cbFoeOk)[0]); } if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };`);
    const had = run('typeof followers !== "undefined" && followers.length');


    run(`globalThis.__set = (tc, en) => { _cb.tc.hand = tc.slice(); _cb.en.hand = en.slice(); _cb.en.on.clear(); if (_cbStoreOf) try { _cbStoreOf(_cb).length = 0; } catch (e) {} _cb.pile = []; _cbPileSync(_cb); _cbRefresh(); };
        globalThis.__near = (f, a) => { const q = _cbSq(a), taken = _cbSquad().concat(_cb.foes).filter(u => u !== f).map(u => _cbSq(u)), h = cardHexNb(q[0], q[1]).find(c => !taken.some(t => Math.hypot(t[0] - c[0], t[1] - c[1]) < 0.4)); f.x = f.targetX = f.visualX = h[0]; f.y = f.targetY = f.visualY = h[1]; f.path = null; _cb.slots.set(f, { x: h[0], y: h[1] }); };
        globalThis.__one = (tc, en) => { __go(); const f = _cbSquad().find(u => u.role === 'brawler'), a = _cb.foes.filter(_cbFoeOk)[0]; __near(f, a); __set(tc, en); return { f, a }; };
        globalThis.__sum = () => [_cb.tc.used.join(), (_cb.tc.gone || []).join(), _cb.en.used.length, _cb.tc.hand.join()].join(':');`);
    ok(had >= 3, 'followers');

    group('THE THREE STARTER CARDS');
    const C = J(`(function(){ const ids = ['jab', 'hunker', 'steady'], roles = ['brawler', 'sniper', 'camper'], o = {};
        o.defs = ids.map(id => { const d = tacticDef(id); return [d && d.name, tacticType(id), !!(d && d.starter), tacticCost(id), roles.map(r => tacticCostFor(id, r)).join(''), tacticNeedsOwn(id), tacticRarity(id), !!tacticBanned(id)].join('|'); });
        o.face = ids.map(id => cardFacePlain(tacticDef(id).face));
        o.pack = equipPackTactics().filter(c => c && ids.indexOf(String(c.id || '').replace(/^tactic:/, '')) >= 0).length; o.packAll = equipPackTactics().length > 10;
        o.is = ids.map(id => tacticIs(id) && tacticStarter(id)).join(); o.other = tacticStarter('heavy_blow'); o.maker = ids.map(id => typeof cardMakerOf === 'function' ? cardMakerOf(id) : null).join(); return o; })()`);
    check('JAB is an ACT TWICE card, HUNKER a MODIFY card and STEADY an ACTION card; each costs nothing for any class, asks no element of its own, is of the lowest rarity and is a starter card; none is in a pack', () => {
        same(C.defs.join(' / '), 'JAB|twice|true|0|000||unrefined|false / HUNKER|modify|true|0|000||unrefined|false / STEADY|action|true|0|000||unrefined|false', 'the three'); same(C.is, 'true,true,true', 'cards a game can own, starters'); same(C.other, false, 'HEAVY BLOW is not one');
        same(JSON.stringify(C.face), JSON.stringify(['This round: 2 orders, not 1. Its attacks do half damage.', 'This block: the first hit does 25% less damage.', 'Next attack: it cannot miss.']), 'their words'); same(JSON.stringify([C.pack, C.packAll]), '[0,true]', 'none in a pack, which holds the others');
    });
    const B = J(`(function(){ const o = {}; const { f, a } = __one(['jab', 'hunker', 'steady', 'jab'], []); const m = () => [f._cbBlock === true, f._cbSoften, f._cbSteady === true, (f._cbMods || []).map(x => x.C.name + ':' + x.on).join()];
        const hit = () => { a.health = a.maxHealth = 100000; const h0 = a.health; applyDamage(a, 200, f); return h0 - a.health; };
        const whole = hit(); o.jab = cardBattlePlay(f, 'chance', 'jab', true); o.afterJab = [cardBattleTiles(f), f._cbJabR === _cb.round, cardBattleJab(f, a), cardBattleJab(_cbSquad().find(u => u !== f && u.isFollower), a)]; const half = hit(); o.ratio = Math.round(half / whole * 100) / 100;
        o.two = [_cbOrder(f, 'basic', null, a), _cbOrder(f, 'basic', null, a), _cb.orders.filter(q => q.f === f).length]; cardBattleUndo(); cardBattleUndo();
        o.undo = cardBattleUndo(); o.afterUndo = [cardBattleTiles(f), f._cbJabR || 0, cardBattleJab(f, a)]; o.hand = _cb.tc.hand.slice().sort().join();
        const g = _cbSquad().find(u => u !== f && u.isFollower); o.hunker = cardBattlePlay(g, 'chance', 'hunker', true); o.blk = [g._cbBlock === true, g._cbSoften]; o.g1 = cardBattleGuard(g, a, 100); o.g2 = cardBattleGuard(g, a, 100); o.soft = g._cbSoften;
        const h = _cbSquad().find(u => u !== f && u !== g && u.isFollower); o.steady = cardBattlePlay(h, 'chance', 'steady', true); o.st = h._cbSteady === true; o.rolls = _cbRolls(h, a, true, true, false, 'basic'); h._cbSteady = false; const hadAcc = h.accuracy; o.spentIs = _cbSpent(h); h._cbSteady = true;
        o.undoS = cardBattleUndo(); o.stBack = h._cbSteady === true; return o; })()`);
    check('JAB on a follower: two orders that round (two attacks ordered), and each attack it makes that round does half its damage (no other follower\'s does); UNDO takes the card back: one order, whole damage', () => {
        same(B.jab, true, 'played'); same(JSON.stringify(B.afterJab), '[2,true,0.5,1]', 'two orders, this round, half, another follower whole'); same(B.ratio, 0.5, 'a blow of its own: half'); same(JSON.stringify(B.two), '[true,true,2]', 'two attacks ordered');
        ok(B.undo, 'undone'); same(JSON.stringify([B.afterUndo, B.hand]), JSON.stringify([[1, 0, 1], 'hunker,jab,jab,steady']), 'one order again, whole damage, the card back in the hand');
    });
    check('HUNKER on a block: it blocks, the first hit on it does 25% less (100 is 75), the next the whole (the block\'s own half comes after, as ever)', () => { same(B.hunker, true, 'placed'); same(JSON.stringify(B.blk), '[true,0.75]', 'blocking, softened'); same(JSON.stringify([B.g1, B.g2, B.soft]), '[75,100,0]', 'the first hit, the second, spent'); });
    check('STEADY: its next attack cannot miss (nothing rolled); the card is its turn; UNDO takes it back', () => { same(B.steady, true, 'played'); same(B.st, true, 'steady'); same(B.rolls, null, 'no roll: it cannot miss'); same(B.spentIs, true, 'its turn'); ok(B.undoS, 'undone'); same(B.stBack, false, 'no longer steady'); });

    group('THE EIGHT BUDGET CARDS (the owner, 2026-12-26: "Push, make more budget options", all eight of the agent\'s drafts)');
    const D = J(`(function(){ const ids = ['poke', 'shove', 'lucky_swing', 'bulk_buy', 'snack', 'huddle', 'spare_change', 'rain_check'], roles = ['brawler', 'sniper', 'camper'], o = {};
        o.defs = ids.map(id => [tacticDef(id).name, tacticType(id), tacticBudget(id), tacticStarter(id), roles.map(r => tacticCostFor(id, r)).join(''), tacticRarity(id)].join('|'));
        o.pack = [EQUIP_PACK, EQUIP_PACK2].map(P => equipPackTactics(P).filter(c => c && ids.indexOf(String(c.id || '').replace(/^tactic:/, '')) >= 0).length).join(); o.maker = ids.map(cardMakerOf).filter(m => m === 'double8').length;
        const { f, a } = __one(['poke', 'shove', 'lucky_swing', 'bulk_buy', 'snack', 'spare_change', 'rain_check', 'huddle'], []), sq = _cbSquad().filter(u => u.isFollower), g = sq.find(u => u !== f), h = sq.find(u => u !== f && u !== g);
        f._cbModsOn = [CARD_CHANCE.poke]; o.poke = cardBattleMod(f, a).mult; f._cbModsOn = [CARD_CHANCE.shove]; const sh = cardBattleMod(f, a); o.shove = [sh.mult, sh.push];
        _cb.tc.d8 = 0; f._cbModsOn = [CARD_CHANCE.bulk_buy]; o.bulk = [cardBattleMod(f, a).mult]; f._cbModsOn = null; o.play = cardBattlePlay(f, 'chance', 'bulk_buy', a); o.d8 = cardD8N(_cb); f._cbModsOn = [CARD_CHANCE.bulk_buy]; o.bulk.push(cardBattleMod(f, a).mult); _cb.tc.d8 = 9; o.bulk.push(cardBattleMod(f, a).mult); _cb.tc.d8 = 1; f._cbModsOn = null; cardBattleUndo(); cardBattleUndo(); o.d8back = cardD8N(_cb);
        const rnd0 = CARD_BATTLE.deal.rnd, T0 = _cb.turn; f._cbLuck = null; f._cbModsOn = [CARD_CHANCE.lucky_swing]; o.luck = [cardBattleMod(f, a).mult]; _cb.playing = true; CARD_BATTLE.deal.rnd = () => 0.2; o.luck.push(cardBattleMod(f, a).mult); CARD_BATTLE.deal.rnd = () => 0.9; o.luck.push(cardBattleMod(f, a).mult); _cb.turn = Object.assign({}, T0); o.luck.push(cardBattleMod(f, a).mult); _cb.playing = false; _cb.turn = T0; CARD_BATTLE.deal.rnd = rnd0; f._cbModsOn = null; f._cbLuck = null;
        f.health = Math.round(f.maxHealth * 0.5); const h0 = f.health; o.snack = cardBattlePlay(f, 'chance', 'snack', true); o.healed = Math.round((f.health - h0) / f.maxHealth * 100); o.spent = _cbSpent(f);
        const e0 = cardBattleEnergyOf(g).length; o.spare = cardBattlePlay(g, 'chance', 'spare_change', true); o.en = cardBattleEnergyOf(g).slice(e0).join();
        _cb.tc.pool = ['hunker']; _cb.pile = []; _cbPileSync(_cb); const left0 = _cbPileLeft(_cb), n0 = _cb.tc.hand.length + _cb.en.hand.length; o.rain = cardBattlePlay(h, 'chance', 'rain_check', true); o.drew = [left0 - _cbPileLeft(_cb), _cb.tc.hand.length + _cb.en.hand.length - n0, _cb.tc.hand.indexOf('rain_check') < 0];   /* (one off the deck; the hand one card fewer for RAIN CHECK and one more for the card drawn) */
        o.huddle = cardBattleTeam('huddle'); o.soft = sq.map(u => u._cbTeamSoft).join(); o.hit = [cardBattleTeamSoft(g, a, 100), cardBattleTeamSoft(g, a, 100), cardBattleTeamSoft(h, f, 100), h._cbTeamSoft]; o.again = cardBattleTeam('huddle'); return o; })()`);
    check('eight cards, each free for any class and of the lowest rarity: four MODIFY cards for an attack, three ACTION cards and a TEAM card; all DOUBLE EIGHT\'s; none in Pack 1 or Series 2', () => {
        same(D.defs.join(' / '), 'POKE|modify|true|false|000|unrefined / SHOVE|modify|true|false|000|unrefined / LUCKY SWING|modify|true|false|000|unrefined / BULK BUY|modify|true|false|000|unrefined / SNACK|action|true|false|000|unrefined / HUDDLE|team|true|false|000|unrefined / SPARE CHANGE|action|true|false|000|unrefined / RAIN CHECK|action|true|false|000|unrefined', 'the eight'); same(JSON.stringify([D.pack, D.maker]), '["0,0",8]', 'in no other pack; their maker');
    });
    check('POKE +10%; SHOVE a quarter less and a PUSH of 1; BULK BUY +5% for each DOUBLE EIGHT card played this battle, itself too (none: nothing; one: +5%; nine: +25% at most), a card taken back no longer counted; LUCKY SWING no flip while you plan, one flip an attack (+30% lucky, the same on its next blow, 10% less unlucky on the next attack)', () => {
        same(JSON.stringify([D.poke, D.shove]), '[1.1,[0.75,1]]', 'POKE, SHOVE'); same(JSON.stringify([D.play, D.d8, D.bulk, D.d8back]), '[true,1,[1,1.05,1.25],0]', 'BULK BUY'); same(JSON.stringify(D.luck), '[1,1.3,1.3,0.9]', 'LUCKY SWING');
    });
    check('SNACK heals its follower a tenth and uses no turn (a quick card); SPARE CHANGE puts 1 NEUTRAL energy on its follower; RAIN CHECK draws the next card; HUDDLE (yours to play, no follower\'s turn): each follower\'s next enemy hit a quarter less, once, and not one of your own blows', () => {
        same(JSON.stringify([D.snack, D.healed, D.spent]), '[true,10,false]', 'SNACK: healed a tenth, and no turn used (a QUICK CARD since 2026-12-29, the owner: "Small support cards don\'t cost the turn"; it was its follower\'s turn till then)'); same(JSON.stringify([D.spare, D.en]), '[true,"none"]', 'SPARE CHANGE'); same(JSON.stringify([D.rain, D.drew]), '[true,[1,0,true]]', 'RAIN CHECK');
        same(JSON.stringify([D.huddle, D.soft, D.hit, D.again]), '[true,"0.75,0.75,0.75",[0.75,1,1,0.75],false]', 'HUDDLE');
    });

    const Y = J(`(function(){ const o = {}; const { f } = __one(['spare_change'], []), en = () => cardBattleEnergyOf(f).filter(e => e === 'none').length + (typeof cardBattleStickOn === 'function' && cardBattleStickOn() ? _cbStoreOf(_cb).filter(e => e === 'none').length : 0), turn = () => { _cbEnLapse(); const n = en(); _cb.round++; return n; }, r0 = _cb.round; o.el = f.element; o.stick = typeof cardBattleStickOn === 'function' && cardBattleStickOn(); if (o.stick) _cbStoreOf(_cb).length = 0; o.play = cardBattlePlay(f, 'chance', 'spare_change', true); o.on = en(); cardBattleAttach && _cbEnMake(f, 'none');   /* (and one more NEUTRAL, not the card's: that lapses as ever) */
        o.two = en(); o.kept = turn(); o.next = turn(); _cb.round = r0; f._cbSpare = null; return o; })()`);
    check('SPARE CHANGE\'s energy stays on its follower through the end of the next round, then lapses (the card is its whole turn: it lapsed the round it was played in, before it could pay for anything, till 2026-12-27); any other NEUTRAL energy on it lapses as ever', () => {
        ok(Y.el !== 'none', 'a follower with an element: ' + Y.el); same(JSON.stringify([Y.play, Y.on, Y.two, Y.kept, Y.next]), Y.stick ? '[true,1,2,2,2]' : '[true,1,2,1,0]', Y.stick ? 'ENERGY ON A CREATURE (the owner, 2026-12-28; js/cardbattle.js): with the bank nothing lapses, so both are still yours, on it or in your bank, its round over and the next' : 'played, with another, its round over, the next over');
    });

    group('IN A REAL BLOW (js/helpers.js applyDamage): the cards whose effect is on damage taken or dealt, struck for real');
    const X = J(`(function(){ const o = {}; const { f, a } = __one(['hunker', 'hunker', 'huddle', 'poke'], []), sq = _cbSquad().filter(u => u.isFollower), g = sq.find(u => u !== f), h = sq.find(u => u !== f && u !== g);
        const blow = (t, by, n) => { t.health = t.maxHealth = 100000; const h0 = t.health; applyDamage(t, n || 400, by); return h0 - t.health; };
        const blocked = blow(g, a);   /* (a blow on it with no block, to compare) */
        o.hunker = cardBattlePlay(g, 'chance', 'hunker', true); const first = blow(g, a), second = blow(g, a); o.h = [g._cbBlock === true, Math.round(first / second * 100) / 100, Math.round(second / blocked * 100) / 100];
        const bare = blow(h, a); o.huddle = cardBattleTeam('huddle'); const hud1 = blow(h, a), hud2 = blow(h, a); o.t = [Math.round(hud1 / bare * 100) / 100, Math.round(hud2 / bare * 100) / 100];
        const plain = blow(a, f); f._cbModsOn = [CARD_CHANCE.poke]; const poked = blow(a, f); f._cbModsOn = null; o.p = Math.round(poked / plain * 100) / 100; o.raw = [blocked, first, bare, hud1, plain, poked].every(n => n > 0); return o; })()`);
    check('HUNKER on a block: the first real blow on it a quarter less than the next (it did nothing in a real blow till this fix: js/helpers.js asked the guard only for PERFECT BLOCK, COUNTER and BASTION), the second a block\'s half; HUDDLE: a follower\'s next real blow a quarter less, the one after whole; POKE: a real blow of its follower +10%', () => {
        same(X.raw, true, 'every blow landed'); same(X.hunker, true, 'HUNKER played'); same(JSON.stringify(X.h), '[true,0.75,0.5]', 'blocking; its first blow three quarters of its second; its second a block\'s half of a bare blow');
        same(JSON.stringify([X.huddle, X.t]), '[true,[0.75,1]]', 'HUDDLE'); same(X.p, 1.1, 'POKE');
    });

    group('THE STARTER PACK');
    const P = J(`(function(){ if (cardBattleActive()) cardBattleReset(); deckReset(); const o = { had0: starterPackHad(), own0: ['jab', 'hunker', 'steady'].map(tacticOwned).join() }; deckEnsure(); deckActive().cards = { 'energy:none': 10 };   /* (the tutorial's deck: ten NEUTRAL energy, no card) */ const d0 = deckCount(deckActive(), 'tactic');
        o.give = starterPackGive(); o.again = starterPackGive(); o.own = ['jab', 'hunker', 'steady'].map(tacticOwned).join(); const d = deckActive(); o.deck = ['jab', 'hunker', 'steady'].map(id => deckHas(d, deckKeyTactic(id))).join(); o.added = deckCount(d, 'tactic') - d0; o.had = starterPackHad();
        const S = JSON.parse(JSON.stringify(deckSaveCollect())); o.saved = S.pack; deckSaveApply(S); o.back = [starterPackHad(), ['jab', 'hunker', 'steady'].map(tacticOwned).join(), starterPackGive()].join('|');
        const old = JSON.parse(JSON.stringify(S)); delete old.pack; deckSaveApply(old); o.byCards = starterPackHad(); const none = JSON.parse(JSON.stringify(S)); delete none.pack; for (const id of ['jab', 'hunker', 'steady']) delete none.tactics[id]; deckSaveApply(none); o.fresh = starterPackHad(); return o; })()`);
    check('given once: two of each of the three, yours, into the deck in use; a second giving gives nothing; kept in the save and back from it; a save holding its cards counts as given, one without them not', () => {
        same(JSON.stringify([P.had0, P.own0]), '[false,"0,0,0"]', 'before'); same(JSON.stringify([P.give, P.again, P.own, P.deck, P.added, P.had]), '[true,false,"3,2,2","2,2,2",6,true]', 'given (a JAB more is owned: the starter deck this game was given holds one of THE FREE FIVE, js/decks.js STARTER.free, 2026-12-29)');
        same(JSON.stringify([P.saved, P.back]), '[true,"true|3,2,2|false"]', 'saved and loaded'); same(JSON.stringify([P.byCards, P.fresh]), '[true,false]', 'by its cards; a game without');
    });

    group("DOUBLE EIGHT'S PACK (the owner, 2026-12-26: \"A cheap pack in the card shop\")");
    const K = J(`(function(){ if (cardBattleActive()) cardBattleReset(); const P = EQUIP_PACKS.find(p => p.id === 'double8'), idOf = c => String(c.id || '').replace(/^tactic:/, ''), ids = equipPackTactics(P).map(idOf);
        const o = { on: equipPackOnSale(P) && !equipPackLocked(P), price: P.price, pool: ids.slice().sort().join(), all: ids.every(tacticD8), others: [EQUIP_PACK, EQUIP_PACK2].map(Q => equipPackTactics(Q).filter(c => tacticD8(idOf(c))).length).join(), cards: _cdPackCards(P), says: _cdPackGuarantee(P) };
        shardCount = 100; const own0 = {}; for (const id of ids) own0[id] = tacticOwned(id); const got = equipPackOpen(7, P); o.got = got ? got.length : null; o.diff = !!got && new Set(got).size === got.length; o.paid = 100 - shardCount;
        o.gain = got ? got.map(k => tacticOwned(deckKeyId(k)) - own0[deckKeyId(k)]).join() : ''; o.energy = equipPackLast && equipPackLast.energy ? equipPackLast.energy.length : -1; shardCount = 10; o.poor = equipPackWhyNot(P); return o; })()`);
    check('on sale from the start at 40 shards; it holds DOUBLE EIGHT\'s eleven cards and nothing else, and no other pack holds one of them; opened: two different cards, two of each yours, no energy, 40 shards paid; without the shards it says how many more', () => {
        same(JSON.stringify([K.on, K.price, K.all, K.others]), '[true,40,true,"0,0"]', 'on sale, its price, its cards its own'); same(K.pool, 'bulk_buy,huddle,hunker,jab,lucky_swing,poke,rain_check,shove,snack,spare_change,steady', 'its eleven');
        same(JSON.stringify([K.got, K.diff, K.paid, K.gain, K.energy]), '[2,true,40,"2,2",0]', 'opened'); same(JSON.stringify([K.cards, K.says, K.poor]), '[4,"TWO OF EACH","NEED \u25c630 MORE"]', 'the sheet\'s words; too few shards');
    });

    group('THE FREE FIVE IN EVERY STARTER DECK (the owner, 2026-12-29: "there needs to be a lot more cards that are cheap to play that get the ball rolling"; "Existing cards, in more hands"; "Free only"; "Into every starter deck"; "Gift them, and add to the deck if it has room")');
    const FF = J(`(function(){ if (cardBattleActive()) cardBattleReset(); const o = {}, F = STARTER.free, ids = Object.keys(F), own = () => ids.map(tacticOwned).join(), inDeck = d => ids.map(id => deckHas(d, deckKeyTactic(id))).join();
        o.free = JSON.stringify(F); o.costs = ids.map(id => tacticCost(id)).join(); o.arcs = ids.map(id => cardArchetypes(id).join('+') || '-').join(); o.sizes = starterIds().map(id => Object.values(starterCards(id)).reduce((a, b) => a + b, 0)).join() + '/' + DECKS.size; o.inAll = starterIds().every(id => ids.every(c => starterCards(id)[deckKeyTactic(c)] === STARTER.freeIn[c])) && JSON.stringify(STARTER.freeIn);
        /* a new game takes SHELL */ deckReset(); energyReset(); energyAdd('none', 10 - energyCount('none')); starterGive('shell'); const d = deckActive(); o.given = [own(), inDeck(d), deckCount(d), deckSaveCollect().free].join('|');
        /* loaded again: not given twice */ const S1 = JSON.parse(JSON.stringify(deckSaveCollect())); deckSaveApply(S1); o.again = [own(), deckCount(deckActive()), deckFreeGift === null].join('|');
        /* a game that took its starter before the free five: the same save without them and without the mark */ const old = JSON.parse(JSON.stringify(S1)); delete old.free; for (const c of ids) { delete old.tactics[c]; for (const r of old.decks) delete r.cards[deckKeyTactic(c)]; } const n0 = old.decks[old.use].cards; o.before = Object.values(n0).reduce((a, b) => a + b, 0);
        deckSaveApply(JSON.parse(JSON.stringify(old))); o.gift = [own(), inDeck(deckActive()), deckCount(deckActive()), JSON.stringify(deckFreeGift)].join('|'); floatingTexts.length = 0; o.said = deckFreeSay(); o.words = (floatingTexts[0] || {}).text || ''; o.saidTwice = deckFreeSay(); const S2 = JSON.parse(JSON.stringify(deckSaveCollect())); deckSaveApply(S2); o.once = [own(), deckCount(deckActive())].join('|');
        /* its deck already full: the cards are yours, the deck is not touched */ const full = JSON.parse(JSON.stringify(old)); full.decks[full.use].cards['energy:none'] = (full.decks[full.use].cards['energy:none'] | 0) + (DECKS.size - o.before); deckSaveApply(full); o.full = [own(), inDeck(deckActive()), deckCount(deckActive()), deckFreeGift && deckFreeGift.put].join('|'); floatingTexts.length = 0; deckFreeSay(); o.fullWords = (floatingTexts[0] || {}).text || '';
        /* a game with the old starter, and a game whose pick is still owed: nothing */ deckSaveApply(null); o.oldStarter = [deckStarter, own(), deckFreeGift === null].join('|'); deckReset(); deckSaveApply({ v: 1, tactics: {}, decks: [], use: 0, starter: null, starters: [] }); o.owed = [deckStarter, own(), deckFreeGift === null].join('|'); deckReset(); return o; })()`);
    check('every starter deck holds one each of SPARE CHANGE, POKE and JAB beside its own, each costing nothing (energy early: HARVEST; an attack boost: ATTACK; two orders in a round), so a starter deck is 28 cards with two places left for INSERT NOW (the owner: "Three in the deck, two places left"); a new game that takes one owns five (a second SPARE CHANGE and POKE outside the deck), and its save is marked', () => {
        same(FF.free, '{"spare_change":2,"poke":2,"jab":1}', 'the five'); same(FF.costs, '0,0,0', 'their costs'); same(FF.arcs, 'harvest,attack,-', 'what each is of'); same(FF.sizes, '28,28,28/30', 'each deck, and a deck\'s most'); same(FF.inAll, '{"spare_change":1,"poke":1,"jab":1}', 'one of each in all three');
        same(FF.given, '2,2,1|1,1,1|28|true', 'SHELL taken: owned, in the deck, its size, the mark'); same(FF.again, '2,2,1|28|true', 'loaded again: not given twice');
    });
    check('a game that already had its starter is given them once as it loads: five owned, one of each into the deck in use while it has room, said in a line; a full deck is not touched (they are in your cards); a game with the old starter, or with its pick still owed, gets nothing', () => {
        same(FF.before, 25, 'its deck before'); same(FF.gift, '2,2,1|1,1,1|28|{"owned":5,"put":3,"deck":"SHELL"}', 'gifted: owned, in the deck, its size, what was given'); same(JSON.stringify([FF.said, FF.saidTwice]), '[true,false]', 'said once'); same(FF.words, 'FREE CARDS \u00b7 SPARE CHANGE \u00d72, POKE \u00d72, JAB \u00b7 3 IN SHELL, THE REST IN YOUR CARDS', 'its words'); same(FF.once, '2,2,1|28', 'saved and loaded: not again');
        same(FF.full, '2,2,1|0,0,0|30|0', 'a full deck: owned, not in it'); same(FF.fullWords, 'FREE CARDS \u00b7 SPARE CHANGE \u00d72, POKE \u00d72, JAB \u00b7 IN YOUR CARDS', 'its words then'); same(FF.oldStarter, 'old|0,0,0|true', 'the old starter: as it was'); ok(/free: deckFreeHad \|\| undefined, rep:/.test(rd('js/decks.js')) && /starters: o\.starters, free: o\.free \}/.test(rd('js/decks.js')), 'the cards kept for a NEW GAME carry the mark too (not given again each new game)'); same(FF.owed, '|0,0,0|true', 'its pick still owed: with its starter, later');
    });

    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
