// BURN, AND THE THREE WAYS TO PLAY A FIRE CARD (the owner, 2026-12-26: "build Fire"; docs/CARD-REDESIGN.md §6.1; js/cardburn.js): NORMAL, CHEAP and OVERLOADED, one at a time; a card burned is out of
// the battle and back in the next; FLASHPOINT burns the other side's deck; FEED THE FIRE and NOTHING LEFT TO LOSE; taking a card back; the robots by the same rules; ADRENALINE cut, paid back.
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
    const bin = findChromium(); if (!bin) return null; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'br-')), file = path.join(dir, 'game.html'); let dom = '';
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
    run(`CIRCUIT.arena.forms[0] = CIRCUIT.robots.find(r => r.id === 'carrier_fire').grow[0] = 1;   /* (one enemy, as these cards are measured on; the Carriers send two since 2027-01-02) */
        gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.setup = false; /* (the cards themselves, in any part of a round; when SETUP takes them: tests/setupphase.js) */ CIRCUIT_DECK88.on = false; /* (the robots on their own decks, whose cards this suite checks; what they play until the tournament: tests/deck88.js) */ CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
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

    group('THE THREE WAYS');
    check('every Fire card has them (no CHEAP on FLASHPOINT, FEED THE FIRE, FIREWALL, CAUTERIZE and PEDAL DOWN), no other card does but GRUDGE HEAVY\'s own, ROCK\'s, METAL\'s and the four with no element, OVERLOADED only (a card that left the company left OVERLOAD behind, docs/CARD-REDESIGN.md §6.14); a card is NORMAL until a way is picked, one way at a time', () => {
        const fire = J(`Object.keys(CARD_CHANCE).filter(k => CARD_CHANCE[k].el === 'fire').sort()`); same(J(`Object.keys(CARD_WAYS).filter(k => CARD_WAYS[k].over && ['rock_bottom', 'hurl', 'precision_cut', 'blood_thinner', 'heavy_load', 'dump_truck', 'wrecking_ball', 'landslide', 'raw_power', 'tag_team', 'temper', 'for_the_fallen', 'shoulder_to_shoulder', 'battering_ram', 'shrapnel', 'grudge_match', 'double_shift'].indexOf(k) < 0).sort()`).join(), fire.join(), 'the cards'); same(fire.length, 15, 'fifteen (FULL THROTTLE, DOUBLE TAP and PEDAL DOWN, 2027-01-02)');
        same(J(`Object.keys(CARD_WAYS).filter(k => CARD_WAYS[k].over && !CARD_WAYS[k].cheap).sort()`).join(), 'battering_ram,blood_thinner,cauterize,double_shift,dump_truck,feed_the_fire,firewall,flashpoint,for_the_fallen,grudge_match,heavy_load,hurl,landslide,pedal_down,precision_cut,raw_power,rock_bottom,shoulder_to_shoulder,shrapnel,tag_team,temper,wrecking_ball', 'no CHEAP');
        const r = J(`(function(){ __one(['charge', 'flashpoint', 'heavy_blow'], ['fire']); return [cardWay('charge'), cardWaySet('charge', 'cheap'), cardWay('charge'), cardWaySet('charge', 'over'), cardWay('charge'), cardWaySet('charge', ''), cardWay('charge'), cardWaySet('flashpoint', 'cheap'), cardWaySet('heavy_blow', 'over'), cardWaySet('on_a_roll', 'over')].map(String); })()`);
        same(r.join(), ',true,cheap,true,over,true,,false,false,false', 'picked');
    });
    check('NORMAL: 2 energy, to the discard pile. CHEAP: 1 less, burned. OVERLOADED: the full price, burned, stronger; CHEAP of a 1-energy card is free; the way is spent with the card', () => {
        const r = J(`(function(){ const o = {}; for (const w of ['', 'cheap', 'over']) { const { f, a } = __one(['inferno_lash'], ['fire', 'fire', 'none']); if (w) cardWaySet('inferno_lash', w); const c = cardBattleCost(f, 'chance', 'inferno_lash'), did = cardBattlePlay(f, 'chance', 'inferno_lash', a); o[w || 'normal'] = [c, did, __sum(), f._cbMods[0].C.turns, cardBurned(_cb), cardWay('inferno_lash')].join('|'); }
            const { f } = __one(['charge'], []); cardWaySet('charge', 'cheap'); o.free = cardBattleCost(f, 'chance', 'charge') + ':' + _cbEnPlan(f, 'chance', 'charge').n; return o; })()`);
        same(r.normal, '2|true|inferno_lash::2:|2|0|', 'NORMAL'); same(r.cheap, '1|true|:inferno_lash:1:|2|1|', 'CHEAP'); same(r.over, '2|true|:inferno_lash:2:|3|1|', 'OVERLOADED'); same(r.free, '0:0', 'CHARGE CHEAP');
    });
    check('what OVERLOADED does on each: CHARGE +75%, HAIR TRIGGER first with nothing lost, ON A ROLL +40%, BREAKTHROUGH 2 hexes, INFERNO LASH and FLASHPOINT 3 turns, EMBER FORGE +50%; the words on its face say so', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one(['hair_trigger', 'hair_trigger', 'on_a_roll', 'res_ember_forge'], ['fire', 'fire', 'fire', 'fire']), m = x => Math.round(x * 100) / 100; const T = _cb.turn, X = () => { _cb.turn = { who: 'act', f, kind: 'basic' }; const k = cardBattleSet3Mult(f, a); _cb.turn = T; return k; }, k0 = X(); cardWaySet('hair_trigger', 'over'); o.p1 = cardBattlePlay(f, 'chance', 'hair_trigger', a);
            o.hair = [f._cbHairR === _cb.round, m(X() / k0)].join(); f._cbHairOk = 0; o.plain = m(X() / k0);
            o.C = ['charge', 'breakthrough', 'flashpoint', 'res_ember_forge'].map(id => { const C = cardWayCard(id, 'over'); return [C.mult || '', C.push || '', C.turns || '', C.resHit || ''].join('/'); }).join(); o.id = _cbChanceId(cardWayCard('charge', 'over')); o.none = cardWayCard('charge', '') === CARD_CHANCE.charge; o.fx = /3 turns/.test(cardWayCard('inferno_lash', 'over').fx); return o; })()`);
        same(r.hair, 'true,1', 'HAIR TRIGGER clean'); same(r.plain, 0.75, 'and plain'); same(r.C, '1.75///,1/2//,1//3/,///1.5', 'the others'); same(r.id, 'charge', 'still that card'); same(r.none, true, 'NORMAL is the card itself'); ok(r.fx, 'words');
        const q = J(`(function(){ const o = {}; for (const w of ['', 'over']) { const { f, a } = __one(['res_ember_forge', 'on_a_roll'], ['fire', 'fire', 'fire', 'fire']); const g = _cbSquad().find(u => u.role !== 'brawler'); g.element = 'fire'; if (w) { cardWaySet('res_ember_forge', w); } o['p' + w] = cardBattlePlay(f, 'chance', 'res_ember_forge', null); o['h' + w] = cardBattleResHit(g, a); o['s' + w] = __sum(); } return o; })()`);
        same([q.p, q.h, q.pover, q.hover].join(), 'true,1.35,true,1.5', 'EMBER FORGE'); same(q.sover.split(':')[1], 'res_ember_forge', 'burned');
        const z = J(`(function(){ const { f } = __one(['on_a_roll'], ['fire']); cardWaySet('on_a_roll', 'over'); return [cardBattlePlay(f, 'chance', 'on_a_roll', null), f._cbRoll].join(); })()`); same(z, 'true,0.4', 'ON A ROLL');
    });
    check('a burned card is never in the discard pile, is counted by the piles, and is in the next battle again; taking the card back unburns it', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one(['inferno_lash', 'charge'], ['fire', 'fire', 'fire']); cardWaySet('inferno_lash', 'cheap'); cardBattlePlay(f, 'chance', 'inferno_lash', a); const P = cardBattlePiles(); o.p = [P.discard, P.burnedN, P.burned.tactic.join()].join();
            o.back = [cardBattleTcRefund(f, 'inferno_lash'), __sum(), cardBurned(_cb), _cb.en.hand.length].join('|'); __go(); o.next = [(_cb.tc.gone || []).length, cardBurned(_cb), JSON.stringify(_cb.tc.way)].join(); return o; })()`);
        same(r.p, '0,1,inferno_lash', 'the piles'); ok(/^true\|::0:.*inferno_lash.*\|0\|/.test(r.back), 'taken back: ' + r.back); same(r.next, '0,0,{}', 'the next battle');
    });
    check('UNDO (docs/INSTINCT-BATTLES.md §9.19b) takes a Fire card back out of the burn pile, a press a card: CHEAP and OVERLOADED, their marks with them; FEED THE FIRE with the card it burned, a tactic card or an energy; pressed while FEED THE FIRE waits for a card, it puts it away', () => {
        const r = J(`(function(){ const o = {}, st = () => [_cb.tc.hand.slice().sort().join(), (_cb.tc.gone || []).join(), cardBurned(_cb), _cb.tc.used.join(), _cb.en.hand.slice().sort().join(), _cb.en.used.length].join('|');
            const one = (id, way, on) => { const { f, a } = __one([id], ['fire', 'fire', 'fire']), s0 = st(); cardWaySet(id, way); const did = cardBattlePlay(f, 'chance', id, on ? a : null), n = cardBurned(_cb), k = [(f._cbMods || []).length, f._cbRoll || 0].join('/'), u = cardBattleUndo(); return [did, n, k, u, st() === s0, (f._cbMods || []).length, f._cbRoll || 0, _cb.orders.length, cardWay(id), cardBattleUndo()].join(); };
            o.cheap = one('inferno_lash', 'cheap', true); o.over = one('on_a_roll', 'over', false);
            const feed = (tc, en, pick) => { const { f, a } = __one(tc, en), s0 = st(); cardBattlePlay(f, 'chance', 'feed_the_fire', a); const did = cardBattleDull(pick[0], pick[1]), n = cardBurned(_cb), u = cardBattleUndo(); return [did, n, u, st() === s0, (f._cbMods || []).length].join(); };
            o.tac = feed(['feed_the_fire', 'charge'], ['fire', 'none'], ['tactic', 'charge']); o.en = feed(['feed_the_fire'], ['none', 'none', 'fire'], ['energy', 'fire']);
            { const { f, a } = __one(['feed_the_fire', 'charge'], ['fire', 'fire', 'none']); cardBattleAttach('fire', f); const s0 = st(); cardBattlePlay(f, 'chance', 'feed_the_fire', a); o.wait = [cardBurnPicking(), cardBattleUndo(), cardBurnPicking(), _cb.tc.hand.length, _cb.en.hand.length, (_cb.en.on.get(f) || []).length].join(); }
            return o; })()`);
        same(r.cheap, 'true,1,1/0,true,true,0,0,0,,false', 'CHEAP: all as it was, nothing left to undo'); same(r.over, 'true,1,0/0.4,true,true,0,0,0,,false', 'OVERLOADED, and what it gave');
        same(r.tac, 'true,1,true,true,0', 'FEED THE FIRE and the tactic card it burned'); same(r.en, 'true,1,true,true,0', 'and the energy it burned'); same(r.wait, 'feed_the_fire,true,,2,3,0', 'waiting: put away, the step before it taken back');
    });

    group('THE CARDS');
    check('FEED THE FIRE: dropped on an attack it waits; BURN on another card burns that one and puts +60% on the attack, +100% for a Fire card; its own chip puts it away; RESET brings both back; alone in the hand it is refused', () => {
        const r = J(`(function(){ const o = {}, m = x => Math.round(x * 100) / 100, go = (tc, en, pick, way) => { const { f, a } = __one(tc, en); if (way) cardWaySet('feed_the_fire', way); const arm = cardBattlePlay(f, 'chance', 'feed_the_fire', a), P = cardBurnPicking(), did = cardBattleDull(pick[0], pick[1]); return { f, a, t: [arm, P, did, f._cbMods && f._cbMods[0] ? m(f._cbMods[0].C.mult) : 0, __sum(), cardBurnPicking()].join('|') }; };
            o.plain = go(['feed_the_fire', 'focus'], ['fire', 'none'], ['tactic', 'focus']).t; const F = go(['feed_the_fire', 'charge'], ['fire', 'none'], ['tactic', 'charge']); o.fire = F.t; o.back = [cardBattleTcRefund(F.f, 'feed_the_fire'), _cb.tc.hand.slice().sort().join(), (_cb.tc.gone || []).length, cardBurned(_cb)].join('|');
            o.en = go(['feed_the_fire'], ['none', 'none', 'fire'], ['energy', 'fire']).t; o.over = go(['feed_the_fire', 'charge'], ['fire', 'none'], ['tactic', 'charge'], 'over').t; o.away = go(['feed_the_fire', 'charge'], ['fire', 'none'], ['tactic', 'feed_the_fire']).t;
            const L = __one(['feed_the_fire'], []); _cb.en.on.set(L.f, ['fire', 'fire']); _cbRefresh(); o.alone = [cardBattlePlay(L.f, 'chance', 'feed_the_fire', L.a), _cb.say.text.split(' \\u00b7 ').pop()].join('|');
            const G = __one(['feed_the_fire', 'heavy_blow'], ['fire', 'none']); cardBattlePlay(G.f, 'chance', 'feed_the_fire', G.a); o.short = [cardBattleDull('energy', 'fire'), __sum(), _cb.en.hand.join(), cardBurnPicking()].join('|'); return o; })()`);
        same(r.plain, 'true|feed_the_fire|true|1.6|feed_the_fire:focus:2:|', 'a plain card'); same(r.fire, 'true|feed_the_fire|true|2|feed_the_fire:charge:2:|', 'a Fire card'); same(r.back, 'true|charge,feed_the_fire|0|0', 'taken back');
        same(r.en, 'true|feed_the_fire|true|2|feed_the_fire:fire:2:|', 'a fire energy'); same(r.over, 'true|feed_the_fire|true|2.3|:charge,feed_the_fire:2:|', 'OVERLOADED'); same(r.away, 'true|feed_the_fire|true|0|::0:feed_the_fire,charge|', 'put away');
        same(r.alone, 'false|NO OTHER CARD TO BURN', 'alone'); same(r.short, 'false|::0:feed_the_fire,heavy_blow|fire,none|feed_the_fire', 'an energy it needs to pay with: refused, the card back, still waiting');
    });
    check('NOTHING LEFT TO LOSE: +10% for each card burned, ASH LEDGER\'s too, +60% at most; its own burn counts; OVERLOADED +15%, to +90%', () => {
        const r = J(`(function(){ const m = x => Math.round(x * 100) / 100, { f, a } = __one(['nothing_left_to_lose'], ['fire', 'fire']), C = CARD_CHANCE.nothing_left_to_lose, O = cardWayCard('nothing_left_to_lose', 'over'), at = n => { _cb.tc.burned = n; return [m(cardPyreMult(C, f)), m(cardPyreMult(O, f))].join('/'); }; const L = [0, 1, 3, 6, 9].map(at); _cb.tc.burned = 0;
            cardWaySet('nothing_left_to_lose', 'over'); cardBattlePlay(f, 'chance', 'nothing_left_to_lose', a); return L.concat(m(_cbModsMerge(f._cbMods.map(x => x.C), a, f).mult)); })()`);
        same(r.join(), '1/1,1.1/1.15,1.3/1.45,1.6/1.9,1.6/1.9,1.15', 'the counts');
    });
    check('FLASHPOINT on a BURNING enemy: SHREDDED, the fire spread, and a card off the top of their deck burned for each enemy on fire, once an attack; not on one that is not burning; the robot\'s burns yours, and that is not a card you burned', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one(['flashpoint'], ['fire', 'fire', 'fire']); const R = _cb.rob, hit = (s, t) => { _cb.turn = { who: 'act', f: s }; const C = CARD_CHANCE.flashpoint, M = _cbModsMerge([C], t, s); s._cbModsOn = [C]; try { _cbModHitOne(s, t, C, M); } finally { s._cbModsOn = null; } };
            const T = _cb.turn, d0 = _cbPileLeft(R); a.burning = 0; hit(f, a); o.cold = d0 - _cbPileLeft(R); a.burning = 300; hit(f, a); const n = _cb.foes.filter(e => _cbFoeOk(e) && e.burning > 0).length; o.hot = [d0 - _cbPileLeft(R) === n && n > 0, (R.tc.gone || []).length === n, cardBurned(R), a.defenseShredded > 0].join(); cardFlashBurn(f); o.once = d0 - _cbPileLeft(R) === n;
            const d1 = _cbPileLeft(_cb); f.burning = 300; _cb.turn = { who: 'foe', a }; const m = _cbSquad().filter(e => e.burning > 0).length; cardFlashBurn(a); o.its = [d1 - _cbPileLeft(_cb) === m && m > 0, (_cb.tc.gone || []).length === m, cardBurned(_cb), cardBattlePiles().burnedN === m].join(); _cb.turn = T; f.burning = 0; return o; })()`);
        same(r.cold, 0, 'not burning'); same(r.hot, 'true,true,0,true', 'burning'); ok(r.once, 'once'); same(r.its, 'true,true,0,true', 'the robot\'s');
    });
    check('ADRENALINE is gone, and a save\'s copies are paid back; the two new cards can be owned, dealt and used in a deck; each has a maker, words and a picture', () => {
        const r = J(`(function(){ const o = {}; o.cut = [!CARD_CHANCE.adrenaline, TACTIC_CUT.adrenaline, tacticIs('adrenaline')].join(); o.nw = ['feed_the_fire', 'nothing_left_to_lose'].map(id => [tacticIs(id), tacticType(id), cardMakerOf(id), !!CARD_INFO_TACTIC[id], !!IMG_GOODS[id], tacticCost(id), tacticElement(id)].join('/')).join(); return o; })()`);
        same(r.cut, 'true,prototype,false', 'cut'); same(r.nw, ['1', '2'].map(() => 'true/modify/grudge/true/true/2/fire').join(), 'new');
    });

    group('THE ROBOTS, BY THE SAME RULES');
    check('a robot OVERLOADS a Fire card it can pay for on a likely hit, plays it NORMAL on an unlikely one, CHEAP when that is all it has; what it burned is out of its battle, and the log says the way', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one([], []); const R = _cb.rob, P0 = _ccHitP, plan = (tc, en, p) => { R.tc.hand = tc; R.en.hand = en; R.en.on.clear(); try { _cbStoreOf(R).length = 0; } catch (e) {} R.tc.used = []; R.tc.gone = []; R.tc.burned = 0; _ccHitP = () => p; const D = _ccDraw; _ccDraw = () => {}; const q = R.dull; _cb.foePlan = _cb.foePlan || new Map(); if (!_cb.foePlan.get(a)) _cb.foePlan.set(a, { prey: f, u: 1 }); try { _ccPlan(); } finally { _ccHitP = P0; _ccDraw = D; } const pl = R.plays.get(a); return [(pl && pl.mods || []).map(m => m.id + (m.C.way ? '/' + m.C.way : '') + (m.C.fed ? '+' + m.C.fed.id : '')).join('&'), R.tc.used.join(), R.tc.gone.join(), R.en.hand.length].join('|'); };
            o.over = plan(['inferno_lash'], ['fire', 'fire'], 1); o.cheap = plan(['inferno_lash'], ['fire'], 1); o.low = plan(['charge'], ['fire'], 0.3); o.none = plan(['inferno_lash'], [], 1); o.feed = plan(['feed_the_fire', 'flashpoint'], ['fire', 'fire'], 1); o.spare = plan(['feed_the_fire'], ['fire', 'fire', 'fire'], 1); o.nofeed = plan(['feed_the_fire'], ['fire', 'fire'], 1); o.pyre = plan(['nothing_left_to_lose'], ['fire', 'fire'], 1);
            R.log0 = _cb.log.length; plan(['inferno_lash'], ['fire', 'fire'], 1); _ccModsOn(a, R.plays.get(a)); o.log = _cb.log.slice(R.log0).map(x => x.text).join(' ; '); a._cbModsOn = null; return o; })()`);
        same(r.over, 'inferno_lash/over||inferno_lash|0', 'OVERLOADED'); same(r.cheap, 'inferno_lash/cheap||inferno_lash|0', 'CHEAP'); ok(/^(charge)?\|/.test(r.low) && !/over/.test(r.low), 'an unlikely hit: ' + r.low); same(r.none, '|||0', 'nothing to pay with');
        same(r.feed, 'feed_the_fire/over+flashpoint||feed_the_fire,flashpoint|0', 'FEED THE FIRE'); same(r.spare, 'feed_the_fire/over+fire||feed_the_fire,fire|0', 'a spare energy'); same(r.nofeed, '|||2', 'nothing to spare'); same(r.pyre, '|||2', 'NOTHING LEFT with nothing burned'); ok(/OVERLOADED, BURNED/.test(r.log), 'the log: ' + r.log);
    });
    check('the Fire Carrier holds the new cards from its second stage, each stage as many cards as before; every robot\'s deck names only cards that are in the game; ten rounds against it keep every card in its place', () => {
        const r = J(`(function(){ const o = { sizes: CIRCUIT_DECKS.carrier_fire.stages.map(s => Object.values(s.tactics).reduce((a, b) => a + b, 0)).join() }; o.bad = []; for (const k in CIRCUIT_DECKS) for (const s of CIRCUIT_DECKS[k].stages || [CIRCUIT_DECKS[k]]) for (const id in s.tactics || {}) if (!CARD_CHANCE[id] && id !== 'block') o.bad.push(k + ':' + id);
            o.feed = CIRCUIT_DECKS.carrier_fire.stages.map(s => [s.tactics.feed_the_fire | 0, s.tactics.nothing_left_to_lose | 0].join('/')).join(); __go(); const R = _cb.rob; R.inst.level = Math.max(R.inst.level, 4);   /* (A FRESH HAND EVERY ROUND, 2026-12-27: a robot's hand is its Instinct level's each round; four here, so its cards are seen in eight rounds) */ const all = H => _cbPileLeft(H) + H.tc.hand.length + H.tc.dull.length + H.tc.used.length + (H.tc.gone || []).filter(x => tacticIs(x)).length; const tacs = H => H.tc.pool.length + H.tc.hand.length + H.tc.dull.length + H.tc.used.length + (H.tc.gone || []).filter(x => tacticIs(x)).length; const t0 = tacs(R); R.tc.pool.push('feed_the_fire', 'flashpoint', 'nothing_left_to_lose', 'inferno_lash'); _cb.rob.pile = []; _cbPileSync(R);
            let k = 0; /* (eight rounds, and on to twenty until it has burned one: which cards it draws is luck, and it burned none in eight about once in many runs; the cards are counted every round) */ for (; (k < 8 || (k < 20 && !cardBurned(R))) && cardBattleActive() && _cb.rob === R; k++) { if (tacs(R) !== t0 + 4) o.bad.push('round ' + k + ': ' + tacs(R)); if (!__end()) break; } o.k = k; o.burned = cardBurned(R); return o; })()`);
        same(r.sizes, '10,11,12,13', 'the stages'); same(r.feed, '0/0,1/0,1/1,1/1', 'the new cards'); same(r.bad.join(), '', 'faults'); ok(r.k >= 6, 'rounds: ' + r.k); ok(r.burned > 0, 'it burned ' + r.burned);
    });

    group('ON SCREEN (real browser)');
    const post = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) { var ready = STARTUP.state === 'done' && VIEW3D.state === 'ready'; if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100); var out = {};
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); CARD_BATTLE.deck = true; var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { V.dry(true); _simStep(false); } };
    var tcc = partyRoomCells('test_chamber'), m = tcc[Math.floor(tcc.length * 0.8)], a = __foe(m[0], m[1], { level: 1 }); player.x = player.targetX = a.x - 2.5; player.y = player.targetY = a.y; cardBattleChoose(a); for (var i = 0; i < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) step(1);
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan .cf-card { transition: none !important; animation: none !important; }'; document.head.appendChild(calm);
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, box = function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    var see = function () { step(1); _cbRefresh(); cardBattleScreen(); }, hits = function (e) { var b = box(e), t = document.elementFromPoint((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); return !!t && (t === e || e.contains(t)); };
    _cb.popPick = player; step(80); _cb.tc.hand = ['inferno_lash', 'feed_the_fire', 'heavy_blow']; _cb.en.hand = ['fire', 'fire', 'none']; _cb.tc.used = ['focus']; _cb.pile = []; _cbPileSync(_cb); see();
    var up = function (id) { var c = Q('#cbFan .cf-card[data-id="' + id + '"]'); _cf.up = c._cfKey; _cfLayout(); return c; };
    var c = up('inferno_lash'); var B = QA('#cbInfo .cw-b'); out.btn = B.map(function (b) { return b.querySelector('b').textContent + ' ' + b.querySelector('i').textContent + (b.classList.contains('on') ? '*' : ''); }).join(); out.big = B.every(function (b) { var q = box(b); return q[3] - q[1] >= 44 && q[2] - q[0] >= 180; }); out.reach = B.every(hits); out.inside = (function (q) { return q[0] >= 0 && q[1] >= 0 && q[2] <= innerWidth && q[3] <= innerHeight; })(box(Q('#cbInfo')));
    B[1].click(); see(); var d = Q('#cbFan .cf-card[data-id="inferno_lash"]'); out.cheap = [cardWay('inferno_lash'), d.querySelector('.cf-way').textContent, d.querySelector('.fc-cost b').textContent, !!Q('#cbInfo .cw-b.cheap.on')].join(); Q('#cbInfo .cw-b.over').click(); see(); d = Q('#cbFan .cf-card[data-id="inferno_lash"]'); out.over = [cardWay('inferno_lash'), d.querySelector('.cf-way').textContent, d.querySelector('.fc-cost b').textContent, /3 turns/.test(d.querySelector('.fc-fx').textContent)].join();
    up('heavy_blow'); out.plain = QA('#cbInfo .cw-b').length + ':' + !!Q('#cbInfo'); _cf.up = null;
    _cb.ashPick = { f: _cb.squad[0], round: _cb.round, id: 'feed_the_fire', on: 'basic' }; see(); out.chips = QA('#cbFan .cf-dull').map(function (e) { return e.getAttribute('data-did') + ':' + e.textContent; }).join(); out.chipsOn = QA('#cbFan .cf-card').every(function (c) { var d = c.querySelector('.cf-dull'), q = d && box(d), k = box(c); return !d || d.textContent !== 'BURN' || (getComputedStyle(d).display !== 'none' && q[1] > k[1] && q[3] < k[3] && hits(d)); }); _cb.ashPick = null;
    cardBurnAdd(_cb, 'charge'); cardBurnAdd(_cb, 'fire'); see(); out.count = (Q('.un-chipx[data-u="disc"] .un-burn') || {}).textContent; Q('.un-chipx[data-u="disc"]').click(); out.list = [QA('#cbPile .cbp-g:not(.burned) .cbp-c').map(function (e) { return e.getAttribute('data-id'); }).join('+'), (Q('#cbPile .cbp-h.burned') || {}).textContent, QA('#cbPile .cbp-g.burned .cbp-c').map(function (e) { return e.getAttribute('data-id'); }).join('+')].join('|');
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 500); } out.errs = window.__errs.slice(0, 5); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })(0);`;
    if (!findChromium()) console.log('  (no Chromium: the screen is not checked)');
    else for (const size of ['1180,820', '820,1180']) {
        const r = realPage(post, size), S = ' (' + size.replace(',', ' by ') + ')';
        check('nothing broke' + S, () => { ok(!r.none, 'no result'); same(r.threw || '', '', 'threw'); same((r.errs || []).join(' | '), '', 'errors'); });
        check('a Fire card risen has NORMAL, CHEAP and OVERLOAD beside it, each with its price, big enough for a finger and reachable; the card shows the way picked; another card has none' + S, () => {
            same(r.btn, 'NORMAL 2*,CHEAP 1,OVERLOAD 2', 'the buttons'); ok(r.big, 'their size'); ok(r.reach, 'reachable'); ok(r.inside, 'on the screen'); same(r.cheap, 'cheap,CHEAP,1,true', 'CHEAP'); same(r.over, 'over,OVERLOADED,2,true', 'OVERLOADED'); same(r.plain, '0:true', 'HEAVY BLOW');
        });
        check('FEED THE FIRE waiting: BURN on every other card, PUT AWAY on its own; the burned counted on DISC, and listed apart under the discard pile' + S, () => {
            same(r.chips.replace(/energy_/g, ''), r.chips, 'chips'); ok(/inferno_lash:BURN/.test(r.chips) && /heavy_blow:BURN/.test(r.chips) && /fire:BURN/.test(r.chips) && /feed_the_fire:\u21ba PUT AWAY/.test(r.chips), 'the chips: ' + r.chips); same(r.chipsOn, true, 'BURN on each card\'s own face, under the finger'); same(r.count, '2', 'the count'); same(r.list, 'focus|BURNED2 CARDS \u00b7 GONE UNTIL THE NEXT BATTLE|fire+charge', 'the list');
        });
    }
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
