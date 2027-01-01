// A CARD SET ON A CREATURE: THE TILE UNDER IT (js/cardtiles.js, docs/INSTINCT-BATTLES.md §9.54). The owner, 2027-01-01: "I want it to be where you play your cards on the creatures and then
// [...] you can see the cards were played on those creatures and then whenever they attack those cards are revealed"; "maybe like a digital tile under them"; by interview: only cards on an
// attack or a block, the tile tells only that it has cards, the robot's are seen while you plan, revealed as the creature starts its attack.
// Held here: a robot's form with a card on its hit or its block has its tile while you plan, and none once its plan's lists are empty (its cards told); a follower of yours has its tile from
// the moment a MODIFY card is laid on its attack, none for an ACTION card, and none once its turn has come in the play-out; a block's card has it while the block is up; the tile says nothing
// of which card or how many; it is drawn with the floor's lit hexes.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    // (a battle begun as tests/setupphase.js begins its own: the three forms, a small deck, the Carrier put in the hall)
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.power = 10; f.health = f.maxHealth = 1000; f.cards = [null, null]; });
        globalThis.__DECK = { 'tactic:mend': 4, 'tactic:snack': 4, 'tactic:hunker': 3, 'tactic:brace': 3, 'energy:toxic': 6, 'energy:flux': 6 };
        globalThis.__fight = id => { if (cardBattleActive()) cardBattleReset(); __forms(); deckReset(); energyReset(); const i = deckNew('T'); for (const k in __DECK) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), __DECK[k]); else tacticAdd(deckKeyId(k), __DECK[k]); for (let n = 0; n < __DECK[k]; n++) deckAdd(i, k); } deckUse(i);
            for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) { if (_cb.setup) { cardSetupDone(); __steps(600, () => __mine() && !_cb.setup); } return true; } __steps(400, () => false); } return false; };`);

    group('THE CODE');
    check('the tile is one of the floor\'s lit hexes (so under the bodies in the 3D view), it names no card and counts none, and its file is loaded with the game', () => {
        const c = rd('js/cardbattle.js'), t = rd('js/cardtiles.js'), g = rd('game.html');
        ok(/if \(typeof cardTileDraw === "function"\) cardTileDraw\(V\);/.test(c.slice(c.indexOf('function cardBattleFloorDraw(V) {'), c.indexOf('function cardBattleFloorDraw(V) {') + 2200)), 'drawn by cardBattleFloorDraw');
        const d = t.slice(t.indexOf('function cardTileDraw(V) {')); ok(!/fillText|strokeText|\.name\b|\.length \+|count/.test(d), 'the drawing writes a word or a number'); ok(!/shadowBlur/.test(t), 'a shadowBlur');
        ok(/<script src="js\/cardtiles\.js\?v=/.test(g) && /"js\/cardtiles\.js": "CARD_TILE"/.test(g), 'in game.html, and in its boot check');
    });

    group('A BATTLE');
    const A = J(`(function(){ const o = {}; if (!__fight('carrier_fire')) return { none: true }; const R = _cb.rob, a = _cb.foes.find(_cbFoeOk), f = _cbSquad().find(_cbAlive), g = _cbSquad().filter(_cbAlive)[1]; if (!R.plays) R.plays = new Map();
        const P = R.plays.get(a) || { mods: [], act: null, paid: [] }; R.plays.set(a, P); P.mods = []; P.guards = null; P.guard = null; _cb.tcPlaced = []; o.none0 = [cardTileOn(a), cardTileOn(f), cardTiles().length];
        /* the robot's form: a card on its hit, then told (its list emptied, as its hit empties it); a card on its block, then told */
        P.mods = [{ id: 'poke', C: CARD_CHANCE.poke }]; o.foeHit = [cardTileOn(a), cardTiles().map(t => t.side + ':' + (t.u === a))]; P.mods = []; o.foeTold = cardTileOn(a);
        P.guards = ['hunker']; o.foeBlock = cardTileOn(a); P.guards = null; o.foeBlockTold = cardTileOn(a);
        /* yours: a MODIFY card on its attack; an ACTION card is no tile; a block's card while its block is up */
        _cb.tcPlaced = [{ f, id: 'poke', C: CARD_CHANCE.poke, on: 'basic' }]; o.mine = [cardTileOn(f), cardTileOn(g)];
        _cb.tcPlaced = [{ f, id: 'steady', C: CARD_CHANCE.steady, on: 'basic' }]; o.action = [tacticType('steady'), cardTileOn(f)];
        _cb.tcPlaced = [{ f, id: 'hunker', C: CARD_CHANCE.hunker, on: 'block' }]; f._cbBlock = true; o.block = cardTileOn(f); f._cbBlock = false; o.blockDown = cardTileOn(f);
        /* revealed as its turn comes in the play-out */
        _cb.tcPlaced = [{ f, id: 'poke', C: CARD_CHANCE.poke, on: 'basic' }]; const T0 = _cb.turn, p0 = _cb.playing; o.before = cardTiles().length; _cb.playing = true; _cb.turn = { who: 'act', f: g, t0: _cbF() }; o.othersTurn = cardTiles().length; _cb.turn = { who: 'act', f, t0: _cbF() }; o.itsTurn = cardTiles().length; _cb.turn = { who: 'act', f: g, t0: _cbF() }; o.after = cardTiles().length;
        _cb.playing = p0; _cb.turn = T0; _cb.round++; o.nextRound = cardTiles().length; _cb.round--; _cb.tcPlaced = [];
        /* drawn: on the floor, through the view's own place for each hex */ let n = 0; const V = { screenNow: (x, y) => { n++; return [x * 40 + 300, y * 20 + 200]; } }; P.mods = [{ id: 'poke', C: CARD_CHANCE.poke }]; let threw = ''; try { cardTileDraw(V); } catch (e) { threw = String(e); } o.drawn = [n >= 7, threw]; P.mods = []; return o; })()`);
    check('a robot\'s form: no tile with no card; its tile (its side\'s) while a card waits on its hit, seen while you plan; none once its cards are told; the same for a card on its block', () => {
        ok(!A.none, 'no battle'); same(A.none0, [null, null, 0], 'with no card'); same(A.foeHit, ['foe', ['foe:true']], 'a card on its hit'); same(A.foeTold, null, 'told'); same([A.foeBlock, A.foeBlockTold], ['foe', null], 'a card on its block, then told');
    });
    check('a follower of yours: its tile from the moment a MODIFY card is laid on its attack (and only under it); none for an ACTION card, played in the open; a block\'s card has it while its block is up', () => {
        same(A.mine, ['you', null], 'a MODIFY card on its attack'); same(A.action, ['action', null], 'an ACTION card'); same([A.block, A.blockDown], ['you', null], 'a block\'s card');
    });
    check('revealed as that creature starts its attack: lit while you plan and while others act, dark from the moment its own turn comes in the play-out, and a new round begins unmarked', () => {
        same([A.before, A.othersTurn, A.itsTurn, A.after, A.nextRound], [1, 1, 0, 0, 1], 'the tile: planning, another\'s turn, its own, after it, the next round'); same(A.drawn, [true, ''], 'drawn through the view (its seven points), nothing thrown');
    });

    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
