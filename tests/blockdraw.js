// A BLOCK THAT STOPS A HIT DRAWS A CARD NEXT ROUND (the owner, 2026-12-29: "no blocking shouldn't give the card immediately only when a successful"; js/cardbattle.js _cbBlockCard, docs/INSTINCT-BATTLES.md §9.51), in real battles, yours and a robot's.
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

    run(`globalThis.__n = () => _cbPileHandN(_cb); globalThis.__hit = (t, src, el) => { t.health = t.maxHealth = 1e6; t.invulnerable = 0; t.shielded = false; applyDamage(t, 100, src, el || null); }; globalThis.__SAID = /BLOCKED A HIT/;
        globalThis.__fresh = () => { for (const u of _cbSquad().concat(_cb.foes)) if (u) { u._instBlkAt = 0; u._cbBlock = false; } _cb.blkOwed = 0; if (_cb.rob) _cb.rob.blkOwed = 0; };`);
    group('A BLOCK THAT STOPS A HIT DRAWS A CARD NEXT ROUND (the owner, 2026-12-29: "only when a successful")');
    check('giving a BLOCK draws nothing; it says what a hit will earn; so do its words', () => {
        const r = J(`(function(){ const o = {}; o.on = __go(); const f = __u('brawler'); o.pre = cardBattlePreview(f, 'block', null, null).text; const n0 = __n(); o.ok = cardBattlePlay(f, 'block'); o.n = __n() - n0; o.owed = _cb.blkOwed | 0; cardBattleResetUnit(f);
            o.face = /If it stops a hit/.test(TACTIC_BLOCK.face) && /stops a hit, you draw 1 extra card next round/.test(cardInfo({ k: 'attack', f, kind: 'block' }).know); return o; })()`);
        same(r.on, true, 'a battle'); same(r.pre, 'BLOCKS \u00b7 HALF DAMAGE \u00b7 +1 CARD IF HIT', 'dragged'); same([r.ok, r.n, r.owed], [true, 0, 0], 'ordered, nothing drawn'); same(r.face, true, 'its words');
    });
    check('a hit the block stops earns 1 card, once a blocker a round however many hits; another blocker earns its own; it is said', () => {
        const r = J(`(function(){ const o = {}; __fresh(); const f = __u('brawler'), g = __u('camper'), e = _cb.foes.find(_cbFoeOk); f._cbBlock = g._cbBlock = true; const L = __log(__SAID).length, n0 = __n(); __hit(f, e); o.one = _cb.blkOwed; __hit(f, e); __hit(f, e); o.same = _cb.blkOwed; __hit(g, e); o.two = _cb.blkOwed; o.said = __log(__SAID).length - L; o.now = __n() - n0; o.rob = _cb.rob.blkOwed | 0; __fresh(); return o; })()`);
        same(r, { one: 1, same: 1, two: 2, said: 2, now: 0, rob: 0 }, 'owed');
    });
    check('nothing for one not blocking, for your own side\'s blow, or for a blow no block stops (an element\'s); switched off, nothing', () => {
        const r = J(`(function(){ const o = {}; __fresh(); const f = __u('brawler'), g = __u('camper'), e = _cb.foes.find(_cbFoeOk); __hit(f, e); o.open = _cb.blkOwed; f._cbBlock = true; __hit(f, g); o.mine = _cb.blkOwed; __hit(f, e, 'fire'); o.free = _cb.blkOwed; const w = CARD_BATTLE.blockDraw; CARD_BATTLE.blockDraw = 0; __hit(f, e); CARD_BATTLE.blockDraw = w; o.off = _cb.blkOwed; __fresh(); return o; })()`);
        same(r, { open: 0, mine: 0, free: 0, off: 0 }, 'owed');
    });
    check('a real round: the cards come with the next hand, 1 over your Instinct level for each, once; the round after is back to the level', () => {
        const r = J(`(function(){ const o = {}; __go(); const f = __u('brawler'), g = __u('camper'), q = _cbBlockCard; let k = 0; const e = _cb.foes.find(_cbFoeOk); __fresh(); o.level = []; const own = () => _cb.tc.fresh.length;
            const go = owed => { __fresh(); let add = 0; _cbBlockCard = () => {}; _cb.blkOwed = owed; o.go = __end(); _cbBlockCard = q; return __n() - Math.min(7, _cbInstLevel() + _cbHandRaise(_cb)) - own(); };
            o.none = go(0); o.two = go(2); o.left = _cb.blkOwed | 0; o.after = go(0); return o; })()`);
        same([r.go, r.none, r.two, r.left, r.after], [true, 0, 2, 0, 0], 'over the level');
    });
    check('a robot by the same rule: its form\'s block that stops your hit gives the robot its card in its next hand; a new battle owes nothing', () => {
        const r = J(`(function(){ const o = {}; __go(); const R = _cb.rob, a = _cb.foes.find(_cbFoeOk), f = __u('brawler'); __fresh(); a._cbBlock = true; const L = __log(/FOR .* NEXT ROUND/).length; __hit(a, f); __hit(a, f); o.owed = R.blkOwed; o.you = _cb.blkOwed | 0; o.said = __log(/FOR .* NEXT ROUND/).length - L;
            const d = _cbOneDraw, h = []; _cbOneDraw = function (H, T, lv, less) { const w = H.blkOwed | 0, n = d(H, T, lv, less); if (H === R && n) h.push([w, n - lv - _cbHandRaise(H)]); return n; }; o.go = __end(); o.go2 = __end(); _cbOneDraw = d; o.h = h; _cb.blkOwed = 2; __go(); o.fresh = (_cb.blkOwed | 0) + (_cb.rob.blkOwed | 0); return o; })()`);
        same([r.owed, r.you, r.said], [1, 0, 1], 'owed'); ok(r.go && r.go2, 'rounds'); ok(r.h.some(([w, over]) => w >= 1 && over === w), 'its hand: ' + JSON.stringify(r)); same(r.fresh, 0, 'a new battle');
    });

    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
