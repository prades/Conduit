// DIG AND THE GROUND CARDS (the owner, 2026-12-27: "build Ground"; docs/CARD-REDESIGN.md §6.9; js/cardburn.js DIG): the last energy you spent back from the discard pile to your hand (PAY DIRT, DIRTY WORK);
// GOLD RUSH by how much was DUG; CAVE-IN, UPHEAVAL, TREMOR STEP, LOOSE EARTH; OVERLOAD on GRUDGE HEAVY's; Brak's deck and how he plays them.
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
function findChromium() {
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = []; try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    return null;
}
function onePage(post, size) {
    const bin = findChromium(); if (!bin) return null; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-')), file = path.join(dir, 'game.html'); let dom = '';
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>CARD_BATTLE.diceShow = false;' + FOE + '</script><script>' + post + '</script></body>'));
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + path.join(dir, 'p'), '--window-size=' + size, '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?dev&testchamber&engine=3d&battles=cards&instinct&uniform'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__tc"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) : { none: true };
}
const realPage = (post, size) => { const r = onePage(post, size); return r && r.none ? onePage(post, size) : r; };

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.setup = false; /* (the cards themselves, in any part of a round; when SETUP takes them: tests/setupphase.js) */ CIRCUIT_DECK88.on = false; /* (the robots on their own decks, whose cards this suite checks; what they play until the tournament: tests/deck88.js) */ CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* a battle of cards with the TOXIC CARRIER (or the robot __who names), yours a Brawler, a Mage and a Technician, everyone hard to fell; on your first round */
        globalThis.__go = (deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); if (deck) { deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i); } __fight(globalThis.__who || 'carrier_flux'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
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

    run(`globalThis.__mult = x => Math.round(x * 100) / 100; globalThis.__tops = (H, n) => { const e = H.en.pool.slice(), t = H.tc.pool.slice(), P = _cbPileSync(H).slice(), o = []; while (o.length < n && P.length) o.push(P.pop() === 'e' ? e.pop() : t.pop()); return o; };
        globalThis.__strike = (s, t, L) => { _cb.turn = { who: 'act', f: s }; const M = _cbModsMerge(L, t, s); _cbModHit(s, t, M, 10); return M; };`);

    run(`globalThis.__D = H => { const d = _cbDiscardOf(H); return d.energy.concat(d.tactic); };
        globalThis.__used = (H, tc, en) => { H.tc.used = tc.slice(); H.en.used = en.slice(); for (const el of en) H.en.total[el] = (H.en.total[el] || 0) + 1; };   /* (a discard pile: its energy cards of the deck's own) */
        globalThis.__tide = (id, tc, en, used, usedEn) => { const { f, a } = __one([id].concat(tc || []), en || ['water', 'water', 'water']); __used(_cb, used || [], usedEn || []); for (const el of _cb.en.hand) _cb.en.total[el] = (_cb.en.total[el] || 0) + 1; return { f, a }; };`);

    run(`globalThis.__el = (tc, en, who) => { const r = __one(tc, en); r.f.element = 'core'; r.g = _cbSquad().find(u => u.role === 'camper'); r.m = _cbSquad().find(u => u.role === 'sniper'); __near(r.g, r.a); __near(r.m, r.a); return r; };
        globalThis.__log = re => _cb.log.map(x => x.text).filter(t => re.test(t)); globalThis.__bank = L => { const S = _cbStoreOf(_cb); S.length = 0; for (const e of L) S.push(e); };`);
    const E = n => "['core', 'core', 'core', 'core', 'core', 'core'].slice(0, " + n + ')';

    run(`CIRCUIT_DECK88.on = false; globalThis.__st = 4; circuitArenaStage = () => __st;   /* (its own deck, not DOUBLE EIGHT's) */
        globalThis.__pay = (H, id, f, paid) => { for (const e of paid) { H.en.used.push(e); H.en.total[e] = (H.en.total[e] || 0) + 1; } const c = cardRoundAdd(H, id, 0); H.tc.used.push(id); cardRoundPlayed(H, c, f, CARD_CHANCE[id], paid); return c; };
        globalThis.__fresh = () => { const { f, a } = __el([], []); _cb.en.used = []; _cb.tc.used = []; _cb.round += 5; for (const u of _cbSquad().concat(_cb.foes)) u._cbHurtK = 0; return { f, a, g: _cbSquad().find(u => u.role === 'camper'), m: _cbSquad().find(u => u.role === 'sniper') }; };`);

    /* the discard pile set, its cards there since before this round */
    run(`globalThis.__pile = (tc, en, old) => { _cb.tc.used = tc.slice(); _cb.en.used = en.slice(); if (old === false) return; cardPileMark(_cb); };
        globalThis.__cnt = () => JSON.stringify([_cb.tc.hand.slice().sort().join(), _cb.en.hand.slice().sort().join(), _cb.tc.used.slice().sort().join(), _cb.en.used.slice().sort().join(), (_cb.tc.gone || []).join()]);
        globalThis.__strike = (f, a, C) => { _cb.turn = { who: 'act', f, kind: 'basic' }; f._cbMods = [{ C, on: 'basic' }]; const o = _cbModsMerge([C], a, f); return o ? o.mult : 1; };`);

    run(`globalThis.__earth = (tc, en, old, oldTc) => { const w = __el(tc || [], en || ['ground', 'ground', 'ground', 'ground']); w.f.element = 'ground'; _cb.en.total = { ground: 9, fire: 9, water: 9 }; __pile(oldTc || [], old || []); return w; };   /* (your Brawler a GROUND one; the energy in the pile there since before this round) */
        globalThis.__slow = (u, n) => { u.slowed = n === 0 ? 0 : 600; u.slowFactor = 0.6; };
        globalThis.__at = (u, a, d) => { const q = _cbSq(a), h = cardHexNb(q[0], q[1])[0], x = q[0] + (h[0] - q[0]) * d, y = q[1] + (h[1] - q[1]) * d; u.x = u.targetX = u.visualX = x; u.y = u.targetY = u.visualY = y; u.path = null; _cb.slots.set(u, { x, y }); return _cbHexDist(u, a); };
        globalThis.__say = () => _cb.say.text; globalThis.__exp = () => cardDiscardN(_cb.rob); globalThis.__turn = a => { _cb.turn = { who: 'act', f: a }; };`);

    group('DIG');
    check('PAY DIRT: the last 3 energy spent before this round, the newest first, in your hand at once and paying again; not this round\'s, never a tactic card; BURNED; its follower\'s turn; said in the log', () => {
        const r = J(`(function(){ const o = {}; const { f } = __earth(['pay_dirt'], ['ground'], ['fire', 'water', 'ground', 'fire'], ['finish']); o.play = cardBattlePlay(f, 'chance', 'pay_dirt', null) + ':' + _cb.acted.has(f) + ':' + _cb.tc.gone.join() + ':' + _cb.tc.used.join(); o.hand = _cb.en.hand.join(); o.used = _cb.en.used.join(); o.n = cardDugN(_cb); o.say = __say(); o.log = __log(/ENERGY DUG/).join('|');
            o.left = [cardPileOldN(_cb, 'energy', 'fire'), cardPileOldN(_cb, 'energy', 'ground')].join(); __go(); o.fresh = cardDugN(_cb) + ':' + ((_cb.tc.digs || []).length); return o; })()`);
        same(r.play, 'true:true:pay_dirt:finish', 'played'); same(r.hand, 'fire,ground,water', 'the newest three'); same(r.used, 'fire,ground', 'the oldest, and the one it cost, stay'); same(r.n, 3, 'DUG'); ok(/PAY DIRT \u00b7 DUG 3 ENERGY/.test(r.say), r.say); ok(/^PAY DIRT \u00b7 3 ENERGY DUG \u00b7 .* \u00b7 IN YOUR HAND$/.test(r.log), r.log); same(r.left, '1,0', 'the round\'s own count kept'); same(r.fresh, '0:0', 'a new battle, from nothing');
    });
    check('refused, nothing spent: no energy in the pile, or only this round\'s; a hand with no room leaves the rest in the pile; the cards all there are, no more', () => {
        const r = J(`(function(){ const o = {}; let w = __earth(['pay_dirt'], ['ground'], []); o.none = cardBattlePlay(w.f, 'chance', 'pay_dirt', null) + ':' + __say() + ':' + _cb.tc.hand.join() + ':' + _cb.en.hand.join(); w = __earth(['pay_dirt'], ['ground'], []); _cb.en.used = ['fire']; o.now = cardBattlePlay(w.f, 'chance', 'pay_dirt', null) + ':' + __say();
            w = __earth(['pay_dirt', 'jab', 'jab', 'jab', 'jab', 'jab'], ['ground'], ['fire', 'fire', 'fire']); const all = __all(_cb), room = 0; cardBattlePlay(w.f, 'chance', 'pay_dirt', null); o.room = _cb.en.hand.length + ':' + _cb.en.used.filter(e => e === 'fire').length + ':' + (__all(_cb) + 1 === all) + ':' + (_cb.en.hand.length + _cb.tc.hand.length <= DECK_RULE.oneMax); w = __earth(['pay_dirt'], ['ground'], ['water']); cardBattlePlay(w.f, 'chance', 'pay_dirt', null); o.one = _cb.en.hand.join(); return o; })()`);
        same(r.none, 'false:QUILLSTONE \u00b7 NO ENERGY IN EITHER DISCARD PILE:pay_dirt:ground', 'none'); same(r.now, 'false:QUILLSTONE \u00b7 ONLY THIS ROUND\'S ENERGY IS IN THE DISCARD PILES', 'this round\'s'); same(r.room, '2:1:true:true', 'as far as the hand goes, nothing lost'); same(r.one, 'water', 'one there');
    });
    check('BOTH PILES AS ONE, nothing to pick (the owner, 2026-12-27: "either side of the field", "can\'t you just, like, go to both piles?"): the newest first by the round it went in, a tie to your own; 3 in all; the enemy\'s is yours from then on and goes to your pile when spent, theirs a card shorter; never this round\'s', () => {
        const r = J(`(function(){ const o = {}; const R = () => _cb.rob, deck = H => Object.values(H.en.total).reduce((a, b) => a + b, 0);
            const set = (mine, his) => { const w = __earth(['pay_dirt'], ['ground'], []); const n = Math.max(mine.length, his.length); for (const [H, L] of [[_cb, mine], [R(), his]]) { H.en.total = { ground: 9, fire: 9, water: 9, ice: 9, core: 9 }; H.en.used = []; H.tc.used = []; H.tc.ages = []; H.tc.old = null; }
                for (let i = 0; i < n; i++) { _cb.round++; for (const [H, L] of [[_cb, mine], [R(), his]]) { H.en.used.push(...(L[i] || [])); cardPileMark(H); } } return w; };
            let w = set([['fire'], ['water'], []], [['ice'], [], ['core']]); R().en.used.push('ground'); const d = [deck(_cb), deck(R())], x = __exp(); o.list = cardDigList(_cb, 9).map(c => c.el + (c.H === _cb ? '' : '*')).join(); o.play = cardBattlePlay(w.f, 'chance', 'pay_dirt', null); o.hand = _cb.en.hand.join(); o.his = R().en.used.join(); o.mine = _cb.en.used.join(); o.deck = [deck(_cb) - d[0], deck(R()) - d[1]].join(); o.dug = cardDugN(_cb) + ':' + cardDugN(R()); o.log = __log(/ENERGY DUG/).join('|'); o.exp = x - __exp();
            _cb.en.used.push('core'); _cb.en.hand = []; o.spent = _cbDiscardOf(_cb).energy.join(); w = set([[], []], [['ice', 'ice'], []]); o.only = cardBattlePlay(w.f, 'chance', 'pay_dirt', null) + ':' + _cb.en.hand.join() + ':' + R().en.used.length;
            w = set([['fire'], []], [['ice'], []]); const a = _cb.foes.filter(_cbFoeOk)[0]; __turn(a); cardDig(a, 3, 'PAY DIRT'); o.rob = R().tc.digs.join() + ':' + _cb.en.used.length + ':' + __log(/ENERGY DUG/).slice(-1)[0]; return o; })()`);
        same(r.list, 'core*,water,fire,ice*', 'the order, his marked'); same([r.play, r.hand].join(':'), 'true:core,water,fire', 'dug'); same(r.his, 'ice,ground', 'his this round\'s stays, and what is older'); same(r.mine, 'ground', 'only what it cost'); same(r.deck, '1,-1', 'a card of yours now'); same(r.dug, '3:0', 'DUG, either pile'); ok(/PAY DIRT \u00b7 3 ENERGY DUG \u00b7 .* \u00b7 1 FROM .*'S PILE \u00b7 IN YOUR HAND$/.test(r.log), r.log); same(r.exp, 1, 'his pile one smaller'); same(r.spent, 'ground,core', 'spent, in your pile'); same(r.only, 'true:ice,ice:0', 'his alone'); ok(/^ice,fire:0:.*2 ENERGY DUG .* 1 FROM YOUR PILE \u00b7 IN ITS NEXT HAND$/.test(r.rob), r.rob);
    });
    check('DIRTY WORK: on a SLOWED enemy 2 energy, once an attack, waiting beside the deck and in your next hand over what your Instinct level gives; on one not SLOWED nothing', () => {
        const r = J(`(function(){ const o = {}; const go = slow => { const { f, a } = __earth([], [], ['fire', 'water', 'ground']); a.slowed = 0; if (slow) __slow(a); const C = CARD_CHANCE.dirty_work; _cb.turn = { who: 'act', f, kind: 'basic' }; const M = _cbModsMerge([C], a, f); _cbModHit(f, a, M, 10); _cbModHit(f, a, M, 10); return { f, a }; };
            go(false); o.no = [cardDugN(_cb), _cb.en.used.length].join(); go(true); o.yes = [cardDugN(_cb), _cb.tc.digs.join('/'), _cb.en.used.join('/'), _cb.en.hand.length].join(); o.log = __log(/DUG/).join('|'); _cb.round++; _cbOneDraw(_cb, _cb.tc, 3, 0); o.next = [_cb.en.hand.length + _cb.tc.hand.length, _cb.en.hand.slice(-2).join('/'), _cb.tc.digs.length].join(); return o; })()`);
        same(r.no, '0,3', 'not SLOWED'); same(r.yes, '2,ground/water,fire,0', 'SLOWED, once'); ok(/DIRTY WORK \u00b7 2 ENERGY DUG \u00b7 .* IN YOUR NEXT HAND/.test(r.log), r.log); same(r.next, '5,ground/water,0', 'three dealt and the two dug');
    });
    check('GOLD RUSH: 15% for each energy DUG, 90% at most; on its attack\'s banner as it is played; a STACKER with its steps', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __earth(['gold_rush'], ['ground', 'ground']); o.m = [0, 1, 4, 6, 9].map(n => { _cb.tc.dug = n; return __mult(__strike(f, a, CARD_CHANCE.gold_rush)); }).join(); _cb.tc.dug = 5; _cb.turn = { who: 'you' }; f._cbMods = null; o.html = cardStackHTML('gold_rush', ''); o.play = cardBattleModify(f, 'gold_rush', 'basic') + ':' + __say(); o.st = tacticStack('gold_rush', '').steps.map(s => s.join('-')).join(); return o; })()`);
        same(r.m, '1,1.15,1.6,1.9,1.9', 'by how many'); ok(/^true:.*\+75% NOW/.test(r.play), r.play); same(r.st, '1-15,2-30,3-45,4-60,5-75,6-90', 'its steps'); ok(/energy you have dug this battle/i.test(r.html), 'what it counts');
    });

    group('THE GROUND CARDS');
    check('CAVE-IN: each SLOWED enemy within 3 hexes takes its basic hit as Earthquake, a BLOCK stops none of it, and a card of their deck is BURNED for each; no OVERLOAD (ELSEWHERE\'s since 2026-12-28); none SLOWED near: refused', () => {
        const r = J(`(function(){ const o = {}; const cast = (way, block) => { const { f } = __earth(['cave_in'], ['ground', 'ground', 'ground']); const F = _cb.foes.filter(_cbFoeOk); __near(F[0], f); __near(F[1], f); { const q = _cbSq(f), h = cardHexNb(q[0], q[1])[0]; F[2].x = q[0] + (q[0] - h[0]) * 6; F[2].y = q[1] + (q[1] - h[1]) * 6; _cb.slots.set(F[2], { x: F[2].x, y: F[2].y }); } for (const e of F) { e.health = e.maxHealth = 1e6; e.slowed = 0; } __slow(F[0]); __slow(F[2]); if (block) F[0]._cbBlock = { half: 0.5 }; if (way) _cb.tc.way = { cave_in: way }; const n = (_cb.rob.tc.gone || []).length, p = cardBattlePlay(f, 'chance', 'cave_in', null); return { p, d: F.map(e => 1e6 - e.health), b: (_cb.rob.tc.gone || []).length - n, k: F[0].slowed > 0, pw: f.power, say: __say() }; };
            const a = cast('', false), b = cast('', true), c = cast('over', false); o.one = [a.p, a.d[0] > 0, a.d[1], a.d[2], a.b, a.k].join(); o.block = b.d[0] === a.d[0]; o.over = __mult(c.d[0] / a.d[0]); o.say = a.say; const w = __earth(['cave_in'], ['ground', 'ground', 'ground']); for (const e of _cb.foes) e.slowed = 0; o.no = cardBattlePlay(w.f, 'chance', 'cave_in', null) + ':' + __say() + ':' + _cb.tc.hand.join(); return o; })()`);
        same(r.one, 'true,true,0,0,1,true', 'the SLOWED one near alone'); ok(r.block, 'no block stops it'); same(r.over, 1, 'OVERLOADED'); ok(/CAVE-IN \u00b7 1 ENEMY \u00b7 1 CARD BURNED/.test(r.say), r.say); same(r.no, 'false:QUILLSTONE \u00b7 NO SLOWED ENEMY WITHIN 3 HEXES:cave_in', 'refused');
    });
    check('UPHEAVAL: all ground damage, POISONED 2 turns; PLANTED FEET 1 hex more; neither OVERLOADED (ELSEWHERE\'s since 2026-12-28)', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __earth([], []); const M = _cbModsMerge([CARD_CHANCE.upheaval], a, f); { const g = _cbSquad().find(u => u.element !== 'fire' && u !== f), H = (L) => { g._cbModsOn = L; g._cbMod = L ? _cbModsMerge(L, a, g) : null; const h = dmgApply(a, 100, g, null, { which: 'basic', stat: 'atk' }); g._cbModsOn = null; g._cbMod = null; return h; }; const e0 = a.element; a.element = 'electric'; const A = H([CARD_CHANCE.upheaval]); a.element = null; const B = H([CARD_CHANCE.upheaval]); a.element = e0; o.wheel = A > B * 1.01; } o.up = [M.w, M.elem, CARD_CHANCE.upheaval.turns, cardWayCard('upheaval', 'over').turns].join(); f._cbMods = []; const n0 = _cbReach(f, a, 'basic', null); f._cbMods = [{ C: CARD_CHANCE.planted_feet, on: 'basic' }]; const n1 = _cbReach(f, a, 'basic', null); f._cbMods = [{ C: cardWayCard('planted_feet', 'over'), on: 'basic' }]; o.pf = [n1 - n0, _cbReach(f, a, 'basic', null) - n0].join(); f._cbMods = null;
            o.ways = ['planted_feet', 'upheaval', 'cave_in', 'dirty_work'].map(k => (CARD_WAYS[k] || {}).over ? (CARD_WAYS[k].cheap ? 'both' : 'over') : 'none').join(); return o; })()`);
        same(r.up, '1,ground,2,2', 'UPHEAVAL'); ok(r.wheel, 'the wheel reads it as ground, whoever strikes'); same(r.pf, '1,1', 'PLANTED FEET'); same(r.ways, 'none,none,none,none', 'no OVERLOAD, no CHEAP');
    });
    check('TREMOR STEP: an enemy within 2 hexes SLOWED 2 turns; its own next MOVE 1 hex farther, kept until it walks and spent then; out of reach refused', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __earth(['tremor_step'], ['ground']); a.slowed = 0; const n = _cbTiles(f); o.play = cardBattlePlay(f, 'chance', 'tremor_step', a) + ':' + (a.slowed > 0) + ':' + (_cbTiles(f) - n) + ':' + _cbStateWords(f).replace(/^.*(NEXT MOVE \\+1).*$/, '$1') + ':' + fxEntries(f).some(e => e.name === 'NEXT MOVE +1'); o.say = __say();
            _cb.turn = { who: 'you' }; _cb.round++; _cb.acted.clear(); o.kept = _cbTiles(f) - n; const w = __earth(['tremor_step'], ['ground']); o.d = __at(w.f, w.a, 4); for (const e of _cb.foes) if (e !== w.a) { e.dead = true; } o.far = cardBattlePlay(w.f, 'chance', 'tremor_step', w.a) + ':' + _cb.tc.hand.join(); return o; })()`);
        same(r.play, 'true:true:1:NEXT MOVE +1:true', 'played'); ok(/SLOWED \u00b7 ITS NEXT MOVE \+1 HEX/.test(r.say), r.say); same(r.kept, 1, 'kept'); same(r.far, 'false:tremor_step', 'too far');
        const w = J(`(function(){ const { f, a } = __earth([], []); f._cbStride = 1; const q = _cbSq(f), T = _cbSquad().concat(_cb.foes).map(u => _cbSq(u)); let ok = false; for (const c of cardHexNb(q[0], q[1])) if (!ok && !T.some(t => Math.hypot(t[0] - c[0], t[1] - c[1]) < 0.4)) ok = cardBattlePlay(f, 'walk', null, { x: c[0], y: c[1], tile: true }); if (!cardBattleEndTurn()) return 'no end'; __steps(6000, () => !cardBattleActive() || __mine()); return [!!ok, f._cbStride | 0].join(); })()`);
        same(w, 'true,0', 'walked: spent');
    });
    check('LOOSE EARTH: both sides\' MOVES 1 hex less, never under 1, a GROUND follower\'s as it was; one RESONANCE at a time', () => {
        const r = J(`(function(){ const o = {}; const { f } = __earth(['res_loose_earth'], ['ground', 'ground', 'ground']); const U = _cbSquad().concat(_cb.foes), g = _cbSquad().find(u => u !== f); g.element = 'ice'; const was = U.map(u => _cbTiles(u)); o.play = cardBattlePlay(f, 'chance', 'res_loose_earth', null) + ':' + _cbResKey(); o.say = __say(); o.all = U.every((u, i) => _cbTiles(u) === (u.element === 'ground' || was[i] <= 1 ? was[i] : was[i] - 1)); o.some = U.filter((u, i) => _cbTiles(u) < was[i]).length > 1; o.own = _cbTiles(f) === was[0] || f !== U[0]; __slow(g); o.slow = _cbTiles(g); g._cbRootedR = _cb.round; o.root = _cbTiles(g); return o; })()`);
        same(r.play, 'true:loose_earth', 'in play: ' + r.say); ok(r.all && r.some, 'a hex less'); ok(r.slow >= 1, 'never under 1: ' + r.slow); same(r.root, 0, 'a MOVE of 0 stays 0');
    });
    check('the seven are whole: in the game, their makers\', their words, their pictures, their marks; the words explained; TREMOR STEP and LOOSE EARTH their makers\' ways', () => {
        const ids = ['pay_dirt', 'dirty_work', 'gold_rush', 'cave_in', 'upheaval', 'tremor_step', 'res_loose_earth'];
        same(J(`${JSON.stringify(ids)}.map(id => [tacticType(id), cardMakerOf(id), tacticCost(id), tacticElement(id), !!CARD_INFO_TACTIC[id], !!IMG_GOODS[id], !!FX_CARD[id], !!CARD_ICONS[id]].join('/')).join(' ')`), 'action/morewatt/1 modify/morewatt/1 modify/morewatt/2 action/elsewhere/3 modify/elsewhere/2 action/elsewhere/1 resonance/elsewhere/2'.split(' ').map(s => s + '/ground/true/true/true/true').join(' '), 'the seven');
        same(J(`Object.keys(CARD_CHANCE).filter(k => CARD_CHANCE[k].el === 'ground' && CARD_CHANCE[k].burns).sort()`).join(), 'dirty_work,pay_dirt', 'whatever digs is BURNED'); same(J(`['pay_dirt', 'dirty_work', 'gold_rush'].map(id => cardInfo({ k: 'tactic', id }).words.map(w => w[0]).filter(w => /^DI?U?G$/.test(w))[0])`).join(), 'DIG,DIG,DUG', 'explained'); same(J(`[cardIsHere('tremor_step'), cardIsHere('pay_dirt'), cardIsPack('pay_dirt'), cardIsPack('gold_rush'), cardIsWarranty('res_loose_earth')]`).join(), 'true,false,true,true,false', 'their makers\' ways');
    });

    group('BRAK (docs/CIRCUIT: docs/FACILITY-CIRCUIT.md §4)');
    check('his decks: the first stage as it was; TREMOR STEP and PAY DIRT from the second, CAVE-IN in the last two; each stage the size it was', () => {
        same(J(`CIRCUIT_DECKS.brak.stages.map(s => ['tremor_step', 'pay_dirt', 'cave_in', 'pierce', 'elem_surge', 'finish'].map(k => s.tactics[k] | 0).join('') + ':' + Object.values(s.tactics).reduce((a, b) => a + b, 0))`).join(), '000311:10,110201:11,111201:12,111201:13', 'by stage');
    });
    check('PAY DIRT, his: 3 energy out of his pile, in his next hand, not at once; his GOLD RUSH would count them; TREMOR STEP on one of yours; CAVE-IN on yours that are SLOWED, burning your cards', () => {
        const r = J(`(function(){ const o = {}; globalThis.__who = 'brak'; __go(); const R = _cb.rob, a = _cb.foes.filter(_cbFoeOk)[0], Y = _cbSquad(); o.who = R.name; const NP = R.tc.pool.concat(R.tc.hand).filter(cardIsFresh); R.tc.hand = R.tc.hand.filter(id => !cardIsFresh(id)); R.tc.pool = R.tc.pool.filter(id => !cardIsFresh(id)).concat(NP); R.pile = null; _cbPileSync(R);   /* (no NEWPEAK card in the hand he begins with: one would STAY FRESH, over his next hand; by the shuffle, one time in some it did) */ R.en.used = ['ground', 'ground', 'ground', 'ground']; R.en.total.ground = 40; cardPileMark(R); const h = R.en.hand.length;
            const act = (id, tgt) => { const m = { play: { act: id, way: '', tgt: tgt || null, paid: [] } }; _cb.turn = { who: 'act', f: a }; const L0 = _cb.log.length; const C = CARD_CHANCE[id]; return [L0, C, m]; };
            o.dig = cardDig(a, 3, 'PAY DIRT') + ':' + (R.en.hand.length - h) + ':' + R.tc.digs.length + ':' + R.en.used.length + ':' + cardDugN(R) + ':' + cardDugN(_cb); o.log = __log(/DUG/).join('|'); _cb.round++; _cbOneDraw(R, R, 4, 0); o.next = R.tc.digs.length + ':' + (R.en.hand.length + R.tc.hand.length);
            R.en.hand.splice(0).forEach(el => R.en.pool.push(el)); R.tc.hand = R.tc.hand.filter(id => !cardIsFresh(id)); if (NP.length) { const i = R.tc.pool.indexOf(NP[0]); if (i >= 0) R.tc.pool.splice(i, 1); R.tc.hand.push(NP[0]); } R.tc.digs = ['ground', 'ground', 'ground']; R.pile = null; _cbPileSync(R); _cb.round++; _cbOneDraw(R, R, 4, 0); o.stay = NP.length + ':' + (R.en.hand.length + R.tc.hand.length) + ':' + (R.tc.fresh || []).join(); return o; })()`);
        ok(/BRAK/i.test(r.who), r.who); same(r.dig, '3:0:3:1:3:0', 'waiting'); ok(/PAY DIRT \u00b7 3 ENERGY DUG .* IN ITS NEXT HAND/.test(r.log), r.log); same(r.next, '0:7', 'four dealt and three dug'); same(r.stay, '1:8:backlash', 'and with a NEWPEAK card he kept (STAYS FRESH), one more');
    });
    check('he plans and plays each of the three in a battle: CAVE-IN with two of yours SLOWED near, TREMOR STEP and PAY DIRT by a form that can do nothing better', () => {
        const r = J(`(function(){ const o = {}; const go = (id, set) => { globalThis.__who = 'brak'; __go(); const R = _cb.rob, F = _cb.foes.filter(_cbFoeOk), Y = _cbSquad(); R.tc.hand = [id]; R.en.hand = ['ground', 'ground', 'ground']; R.en.total.ground = 20; for (const u of Y) u.slowed = 0; set(R, F, Y); _cbPileSync(R); const g = (R.tc.gone || []).length, yg = (_cb.tc.gone || []).length; R.plan = null; if (typeof _ccPlan === 'function') _ccPlan(); const P = [...(R.plays ? R.plays.values() : [])]; const n = _cb.log.length; const f = Y.find(u => !_cb.acted.has(u)); cardBattlePlay(f, 'block'); cardBattleEndTurn(); __steps(9000, () => !cardBattleActive() || __mine()); return _cb.log.map(l => l.text).filter(t => new RegExp(CARD_CHANCE[id].name).test(t)).slice(0, 2).join('|'); };
            o.cave = go('cave_in', (R, F, Y) => { __near(Y[0], F[0]); __near(Y[1], F[0]); __slow(Y[0]); __slow(Y[1]); }); o.dirt = go('pay_dirt', (R, F, Y) => { for (const u of Y) __at(u, F[0], 7); R.en.used = ['ground', 'ground', 'ground']; cardPileMark(R); }); o.step = go('tremor_step', (R, F, Y) => { R.en.hand = ['ground']; for (const u of Y) __at(u, F[0], 2); }); return o; })()`);
        ok(/CAVE-IN/.test(r.cave), 'CAVE-IN: ' + r.cave); ok(/PAY DIRT/.test(r.dirt), 'PAY DIRT: ' + r.dirt); ok(/TREMOR STEP/.test(r.step), 'TREMOR STEP: ' + r.step);
    });

    group('ON THE SCREEN (a real browser)');
    for (const size of ['1180,820', '1024,768']) {
        const r = realPage(`CARD_BATTLE.setup = false; (function () { var out = {}, Q = function (s) { return document.querySelector(s); }; function done() { var p = document.createElement('pre'); p.id = '__tc'; p.textContent = JSON.stringify(out); document.body.appendChild(p); }
 function step(n) { VIEW3D.view.dry(true); for (var i = 0; i < n; i++) _simStep(false); VIEW3D.view.dry(false); }
 function go() { try {
    gameState.running = true; for (var i = 0; i < 2500 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) { if (i === 5) circuitHallPut('carrier_flux'), circuitChallenge('carrier_flux', true); if (i % 50 === 0) step(50); else _simStep(false); }
    out.on = cardBattleActive(); var f = _cbSquad()[0]; _cb.popPick = f; f.element = 'ground'; _cb.en.hand = []; _cb.en.on.set(f, ['ground', 'ground', 'ground']); _cb.en.used = ['fire', 'fire', 'fire']; _cb.en.total.fire = 9; _cb.tc.used = []; _cb.pile = []; cardPileMark(_cb);
    { var a = _cb.foes.filter(_cbFoeOk)[0], q = _cbSq(a), T = _cbSquad().concat(_cb.foes).filter(function (u) { return u !== f; }).map(function (u) { return _cbSq(u); }), h = cardHexNb(q[0], q[1]).filter(function (c) { return !T.some(function (t) { return Math.hypot(t[0] - c[0], t[1] - c[1]) < 0.4; }); })[0]; f.x = f.targetX = f.visualX = h[0]; f.y = f.targetY = f.visualY = h[1]; _cb.slots.set(f, { x: h[0], y: h[1] }); }   /* (beside an enemy: a card on one enemy shows only while one is in reach) */
    function see() { if (_cf) { _cf.key = ''; _cf.up = null; } _cbRefresh(); cardBattleScreen(); }
    out.fit = [['pay_dirt', 'dirty_work', 'gold_rush', 'cave_in'], ['upheaval', 'tremor_step', 'res_loose_earth', 'planted_feet']].map(function (H) { _cb.popPick = H.some(function (id) { return cardSetupCard(CARD_CHANCE[id]); }) ? player : f; /* (a RESONANCE or SETUP card is in no picked creature's hand, 2027-01-01) */ _cb.tc.hand = H.slice(); _cbPileSync(_cb); see(); return H.map(function (id) { var x = Q('#cbFan .cf-card[data-id="' + id + '"] .fc-fx'); if (!x) out.dbg = JSON.stringify([id, (document.querySelector('.cb-card[data-id="tremor_step"]')||{}).outerHTML, _cb.tc.hand, _cb.tc.used, [].map.call(document.querySelectorAll('#cbFan .cf-card'), function (c) { return c.getAttribute('data-id') + '/' + c.className; })]); return id + ':' + (x && x.scrollHeight - x.clientHeight <= 1); }).join(' '); }).join(' '); _cb.popPick = f;
    _cb.tc.way = { upheaval: 'over', planted_feet: 'over' }; _cb.tc.hand = ['upheaval', 'planted_feet', 'cave_in']; _cb.tc.way.cave_in = 'over'; _cbPileSync(_cb); see(); out.over = _cb.tc.hand.map(function (id) { var x = Q('#cbFan .cf-card[data-id="' + id + '"] .fc-fx'); return x.scrollHeight - x.clientHeight <= 1; }).join();
    _cb.tc.way = {}; _cb.tc.hand = ['pay_dirt']; _cbPileSync(_cb); see(); out.play = cardBattlePlay(f, 'chance', 'pay_dirt', null); see(); out.hand = document.querySelectorAll('#cbFan .cf-card[data-k="energy"], #cbFan .cf-card.cf-en, #cbFan [data-el="fire"]').length > 0 || _cb.en.hand.length; out.n = _cb.en.hand.join();
  } catch (e) { out.error = String(e && e.stack || e); } done(); }
 var n = 0, t = setInterval(function () { if (STARTUP.state === 'done' && VIEW3D.state === 'ready' || ++n > 400) { clearInterval(t); go(); } }, 100); })();`, size);
        if (!r) { console.log('  --   no browser here'); continue; }
        check(size + ': the eight cards\' words fit, OVERLOADED too; PAY DIRT puts the three back in the hand', () => {
            ok(!r.error && r.on, r.error || 'a battle'); ok(!r.dbg, r.dbg); same(r.fit, 'pay_dirt:true dirty_work:true gold_rush:true cave_in:true upheaval:true tremor_step:true res_loose_earth:true planted_feet:true', 'the words'); same(r.over, 'true,true,true', 'OVERLOADED'); ok(!r.dbg, r.dbg); same([r.play, r.n].join(), 'true,fire,fire,fire', 'dug');
        });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
