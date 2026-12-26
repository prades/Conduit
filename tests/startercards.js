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
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* a battle of cards with the FIRE CARRIER, yours a Brawler, a Mage and a Technician, everyone hard to fell; on your first round */
        globalThis.__go = (deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); if (deck) { decks.length = 0; deckMake('T'); const d = decks[0]; d.cards = {}; for (const k in deck) d.cards[k] = deck[k]; } __fight('carrier_fire'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if (circuitChallenge(id, true) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };   /* (a robot just fought is not ready at once) */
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
    const HB = J(`(function(){ const o = {}; const blow = (g, a) => { for (const k of ['burning', 'slowed', 'soaked', 'glitched', 'toxicWeakened', 'defenseShredded']) g[k] = 0; const h = g.health; applyDamage(g, 1000, a, null, false, false, DMG_HIT_MAIN); return h - g.health; };
        const { f, a } = __one(['hunker'], []); f._cbBlock = true; f._cbSoften = 0; o.plain = [blow(f, a), blow(f, a)]; f._cbBlock = false; cardBattlePlay(f, 'chance', 'hunker', true); o.hunker = [blow(f, a), blow(f, a)]; f._cbBlock = false; f._cbSoften = 0.75; o.open = blow(f, a); f._cbSoften = 0; o.whole = blow(f, a); return o; })()`);
    check('HUNKER in a real blow (the damage itself, not the card\'s sum: till 2026-12-26 it did nothing there): the first hit on the block does less than on a plain block, the second the same; nothing without a block', () => {
        ok(HB.hunker[0] < HB.plain[0] * 0.95, 'the first: ' + HB.hunker[0] + ' of ' + HB.plain[0]); same(Math.round(HB.hunker[1]), Math.round(HB.plain[1]), 'the second'); same(Math.round(HB.open), Math.round(HB.whole), 'no block, nothing');
    });
    check('STEADY: its next attack cannot miss (nothing rolled); the card is its turn; UNDO takes it back', () => { same(B.steady, true, 'played'); same(B.st, true, 'steady'); same(B.rolls, null, 'no roll: it cannot miss'); same(B.spentIs, true, 'its turn'); ok(B.undoS, 'undone'); same(B.stBack, false, 'no longer steady'); });

    group('THE STARTER PACK');
    const P = J(`(function(){ if (cardBattleActive()) cardBattleReset(); deckReset(); const o = { had0: starterPackHad(), own0: ['jab', 'hunker', 'steady'].map(tacticOwned).join() }; deckEnsure(); deckActive().cards = { 'energy:none': 10 };   /* (the tutorial's deck: ten NEUTRAL energy, no card) */ const d0 = deckCount(deckActive(), 'tactic');
        o.give = starterPackGive(); o.again = starterPackGive(); o.own = ['jab', 'hunker', 'steady'].map(tacticOwned).join(); const d = deckActive(); o.deck = ['jab', 'hunker', 'steady'].map(id => deckHas(d, deckKeyTactic(id))).join(); o.added = deckCount(d, 'tactic') - d0; o.had = starterPackHad();
        const S = JSON.parse(JSON.stringify(deckSaveCollect())); o.saved = S.pack; deckSaveApply(S); o.back = [starterPackHad(), ['jab', 'hunker', 'steady'].map(tacticOwned).join(), starterPackGive()].join('|');
        const old = JSON.parse(JSON.stringify(S)); delete old.pack; deckSaveApply(old); o.byCards = starterPackHad(); const none = JSON.parse(JSON.stringify(S)); delete none.pack; for (const id of ['jab', 'hunker', 'steady']) delete none.tactics[id]; deckSaveApply(none); o.fresh = starterPackHad(); return o; })()`);
    check('given once: two of each of the three, yours, into the deck in use; a second giving gives nothing; kept in the save and back from it; a save holding its cards counts as given, one without them not', () => {
        same(JSON.stringify([P.had0, P.own0]), '[false,"0,0,0"]', 'before'); same(JSON.stringify([P.give, P.again, P.own, P.deck, P.added, P.had]), '[true,false,"2,2,2","2,2,2",6,true]', 'given');
        same(JSON.stringify([P.saved, P.back]), '[true,"true|2,2,2|false"]', 'saved and loaded'); same(JSON.stringify([P.byCards, P.fresh]), '[true,false]', 'by its cards; a game without');
    });

    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
