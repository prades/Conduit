// TRADE, NEVER HERE AND THE FLUX CARDS (the owner, 2026-12-27: "Build"; docs/CARD-REDESIGN.md §6.7; js/cardburn.js): a card of the hand for any card that was in your discard pile before this round; ELSEWHERE's
// cards played straight from that pile, one a round, then BURNED; LOST AND FOUND, DEJA VU, SWAP and PHASE SWAP; the Flux Carrier and SUDS by the same rules; the pile on the screen.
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

    // (EACH CARD ON ICE NEEDS ITS OWN ICE ENERGY IN THE BANK, the owner, 2026-12-27: tests/freshhand.js checks that rule and the limit by ICE creatures. The check of the ice here is of a card out of the pile, so
    //  the bank asks nothing of it in this suite.)
    run('cardIceBank = () => Infinity');
    group('NEVER HERE');
    check('whose: ELSEWHERE\'s twenty-one that are not BURNED as they are played', () => same(J(`tacticIds().filter(cardIsHere).sort()`).join(), 'bait,catchwire,cave_in,crushing_tide,deja_vu,detour,high_water,phase_swap_tc,planted_feet,res_loose_earth,res_riptide_current,res_thin_air,riptide,smoke_bomb,smoke_step,splash,tidal_surge,tremor_step,undertow,upheaval,void_pull', 'the cards'));
    check('from the round after it went there; out of the pile it stands with the hand, outside its seven; its chip or UNDO puts it back; another tapped changes places with it', () => {
        const r = J(`(function(){ const o = {}; __one(['charge'], ['flux', 'flux']); __pile(['undertow', 'void_pull', 'charge'], []); o.list = cardBattlePiles().here.join(); _cb.tc.used.push('smoke_step'); o.fresh = cardHereWhy('smoke_step') + '|' + cardHereWhy('charge'); const c0 = __cnt(), n0 = _cbPileHandN(_cb), d0 = cardBattlePiles().discard;
            o.take = cardHereTake('undertow'); o.out = [_cb.tc.hand.join(), _cbPileHandN(_cb) - n0, cardBattlePiles().discard - d0, cardWay('undertow')].join(); o.undo = cardBattleUndo() + ':' + (__cnt() === c0);
            cardHereTake('undertow'); cardHereTake('void_pull'); o.other = _cb.tc.hand.join() + ':' + _cb.tc.used.slice().sort().join(); o.back = cardBattleDull('tactic', 'void_pull') + ':' + (__cnt() === c0) + ':' + _cb.tc.dull.length; o.again = cardHereList(_cb).join(); return o; })()`);
        same(r.list, 'undertow,void_pull', 'the pile\'s'); same(r.fresh, "FROM NEXT ROUND|ONLY ELSEWHERE'S CARDS PLAY FROM THE PILE", 'not this round\'s, nor another company\'s'); same(r.take, true, 'taken'); same(r.out, 'charge,undertow,0,-1,here', 'with the hand, not counted'); same(r.undo, 'true:true', 'UNDO'); same(r.other, 'charge,void_pull:charge,smoke_step,undertow', 'one at a time'); same(r.back, 'true:true:0', 'its chip'); same(r.again, 'undertow,void_pull', 'still playable');
    });
    check('played: the full price, then BURNED, and no other from the pile that round; taken back, all as it was; one played is not in the pile, one not played goes back at END TURN', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one([], ['flux', 'flux', 'flux']); __pile(['deja_vu', 'undertow'], []); cardHereTake('deja_vu'); const c1 = __cnt(); o.cost = cardBattleCost(f, 'chance', 'deja_vu'); o.play = cardBattlePlay(f, 'chance', 'deja_vu', a); o.gone = (_cb.tc.gone || []).join() + ':' + _cb.en.hand.length + ':' + _cb.tc.used.join();
            o.more = cardHereWhy('undertow') + ':' + cardBattlePiles().here.length + ':' + cardHereTake('undertow'); o.mult = f._cbMods.map(m => m.C.mult).join(); o.undo = cardBattleUndo() + ':' + (__cnt() === c1) + ':' + cardWay('deja_vu') + ':' + cardBattlePiles().here.join(); o.undo2 = cardBattleUndo() + ':' + _cb.tc.used.slice().sort().join();
            cardHereTake('deja_vu'); cardBattlePlay(f, 'chance', 'deja_vu', a); __end(); o.next = _cb.tc.used.indexOf('deja_vu') + ':' + _cb.tc.gone.join() + ':' + cardHereUsed(_cb); cardHereTake('undertow'); const n = _cb.tc.used.length; __end(); o.home = (_cb.tc.used.indexOf('undertow') >= 0) + ':' + cardHereN(_cb) + ':' + (_cb.tc.hand.indexOf('undertow') < 0); return o; })()`);
        same(r.cost, 2, 'its price'); same(r.play, true, 'played'); same(r.gone, 'deja_vu:1:undertow', 'burned, 2 paid'); same(r.more, 'ONE CARD A ROUND FROM THE DISCARD PILE:0:false', 'one a round'); same(r.mult, '2', 'DEJA VU doubles'); same(r.undo, 'true:true:here:undertow', 'UNDO: with the hand again'); same(r.undo2, 'true:deja_vu,undertow', 'and into the pile');
        same(r.next, '-1:deja_vu:false', 'gone; the next round has its own one'); same(r.home, 'true:0:true', 'unplayed: back');
    });
    check('a card of the same name in the hand: the pile\'s is played first, the hand\'s stays; DISCARD then takes the hand\'s own; one thrown away or dumped can be played from the next round', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one(['deja_vu'], ['flux', 'flux', 'flux', 'flux']); __pile(['deja_vu'], []); cardHereTake('deja_vu'); o.two = _cb.tc.hand.join(); cardBattleDull('tactic', 'deja_vu'); o.dull = _cb.tc.hand.join() + ':' + _cb.tc.dull.join() + ':' + cardHereN(_cb); cardBattleUndull('tactic', 'deja_vu'); cardBattlePlay(f, 'chance', 'deja_vu', a); o.left = _cb.tc.hand.join() + ':' + cardWay('deja_vu') + ':' + _cb.tc.gone.join();
            __one(['deja_vu', 'charge'], ['flux', 'flux']); cardBattleDull('tactic', 'deja_vu'); o.now = cardHereList(_cb).length; __end(); o.then = cardHereList(_cb).indexOf('deja_vu') >= 0; return o; })()`);
        same(r.two, 'deja_vu,deja_vu', 'both'); same(r.dull, 'deja_vu:deja_vu:1', 'its own discarded'); same(r.left, 'deja_vu::deja_vu', 'the other stays'); same(r.now, 0, 'not at once'); same(r.then, true, 'a round later');
    });
    check('a card out of the pile is no card to burn, freeze or give', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one(['feed_the_fire'], ['fire', 'fire']); __pile(['undertow'], ['flux']); cardHereTake('undertow'); o.free = cardFreeHand(_cb).join(); _cb.en.hand = []; o.ice = cardIceWhy('feed_the_fire'); o.trade = cardTradeWhy(_cb, 'feed_the_fire'); return o; })()`);
        same(r.free, 'feed_the_fire', 'the hand\'s own'); same(r.ice, 'NO OTHER CARD TO PUT ON ICE', 'ice'); same(r.trade, 'NO OTHER CARD TO TRADE', 'trade');
    });

    group('TRADE');
    check('LOST AND FOUND: on an attack, a card of the hand for any of the pile, energy too, not one that went there this round; BURNED; the one taken is ready this round', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one(['lost_and_found', 'charge'], ['flux']); _cb.en.total = { fire: 5, flux: 5 }; __pile(['finish'], ['fire']); _cb.tc.used.push('mark'); o.play = cardBattlePlay(f, 'chance', 'lost_and_found', a); o.gone = _cb.tc.gone.join(); o.step = cardTradePicking() + ':' + cardBurnPicking(); o.give = cardBattleDull('tactic', 'charge') + ':' + cardTradePicking(); o.no = cardTradeTake('tactic', 'mark'); o.got = cardTradeTake('energy', 'fire') + ':' + cardTradePicking(); o.end = __cnt(); o.live = cardBattleCost(f, 'chance', 'finish'); return o; })()`);
        same(r.play, true, 'played'); same(r.gone, 'lost_and_found', 'BURNED'); same(r.step, 'give:trade', 'the hand asks'); same(r.give, 'true:take', 'given'); same(r.no, false, 'not this round\'s'); same(r.got, 'true:', 'taken'); same(r.end, JSON.stringify(['', 'fire,flux', 'charge,finish,mark', '', 'lost_and_found']), 'the two changed places');
    });
    check('UNDO: the trade, then the card; taken back whole when its card is tapped; not while the card it brought is in use; nothing traded when put away', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one(['lost_and_found', 'charge'], ['flux']); _cb.en.total = { fire: 5, flux: 5 }; __pile(['finish'], ['fire', 'flux']); const c0 = __cnt(); cardBattlePlay(f, 'chance', 'lost_and_found', a); const c1 = __cnt(); cardBattleDull('tactic', 'charge'); cardTradeTake('energy', 'fire'); o.u1 = cardBattleUndo() + ':' + (__cnt() === c1) + ':' + cardTradePicking(); o.u2 = cardBattleUndo() + ':' + (__cnt() === c0);
            cardBattlePlay(f, 'chance', 'lost_and_found', a); cardBattleDull('tactic', 'charge'); cardTradeTake('energy', 'fire'); o.whole = cardBattleTcRefund(f, 'lost_and_found') + ':' + (__cnt() === c0);
            cardBattlePlay(f, 'chance', 'lost_and_found', a); cardBattleDull('energy', 'flux'); cardTradeTake('energy', 'fire'); const g = _cbSquad().find(u => u !== f); cardBattleAttach('fire', g); o.use = cardBattleTcRefund(f, 'lost_and_found') + ':' + (_cb.say ? _cb.say.text : '');
            __one(['lost_and_found', 'charge'], []); o.empty = cardBattlePlay(_cbSquad().find(u => u.role === 'brawler'), 'chance', 'lost_and_found', _cb.foes[0]) + ':' + _cb.say.text; return o; })()`);
        same(r.u1, 'true:true:give', 'the trade undone, the offer again'); same(r.u2, 'true:true', 'the card'); same(r.whole, 'true:true', 'both at once'); ok(/^false:.*FIRE ENERGY, WHICH IT TRADED FOR, IS IN USE/.test(r.use), r.use); ok(/^false:.*YOUR DISCARD PILE IS EMPTY/.test(r.empty), r.empty);
    });
    check('SWAP: places traded, then the offer; BURNED; with nothing to trade it still swaps', () => {
        const r = J(`(function(){ const o = {}; const { f } = __one(['swap', 'charge'], ['flux', 'flux']); __pile(['finish'], []); const g = _cbSquad().filter(u => u !== f).sort((p, q) => _cbHexDist(f, p) - _cbHexDist(f, q))[0]; __near(g, f); const p = Object.assign({}, _cb.slots.get(f)), q = Object.assign({}, _cb.slots.get(g)); o.play = cardBattlePlay(f, 'chance', 'swap', null); o.at = _cb.slots.get(f).x === q.x && _cb.slots.get(g).y === p.y; o.pick = cardTradePicking() + ':' + _cb.tc.gone.join(); o.none = cardTradeNone() + ':' + cardTradePicking() + ':' + _cb.tc.hand.join(); return o; })()`);
        same(r.play, true, 'played'); same(r.at, true, 'places'); same(r.pick, 'give:swap', 'offered, BURNED'); same(r.none, 'true::charge', 'put away');
    });

    group('THE OTHER CARDS');
    check('DEJA VU: +25% from the hand, +100% from the pile; PHASE SWAP burns the top 2 of their deck; its pile way said in the log', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one([], ['flux', 'flux', 'flux', 'flux']); o.dv = [CARD_CHANCE.deja_vu.mult, cardWayCard('deja_vu', 'here').mult].join(); __pile(['phase_swap_tc'], []); _cb.foes.filter(_cbFoeOk).forEach((e, i) => { if (e !== a && _cbHexDist(f, e) > 4) { const q = _cbSq(a), h = cardHexNb(q[0], q[1]).find(c => !_cbSquad().concat(_cb.foes).some(u => { const s = _cbSq(u); return Math.hypot(s[0] - c[0], s[1] - c[1]) < 0.4; })); e.x = e.targetX = h[0]; e.y = e.targetY = h[1]; _cb.slots.set(e, { x: h[0], y: h[1] }); } });
            const d0 = _cbPileLeft(_cb.rob), g0 = (_cb.rob.tc.gone || []).length; cardHereTake('phase_swap_tc'); o.play = cardBattlePlay(f, 'chance', 'phase_swap_tc', a); o.burn = (d0 - _cbPileLeft(_cb.rob)) + ':' + ((_cb.rob.tc.gone || []).length - g0) + ':' + (a.defenseShredded > 0); o.log = _cb.log.filter(l => /PHASE SWAP/.test(l.text || l.t || JSON.stringify(l))).map(l => l.text || l.t || JSON.stringify(l)).join('|'); return o; })()`);
        same(r.dv, '1.25,2', 'DEJA VU'); same(r.play, true, 'played'); same(r.burn, '2:2:true', 'their deck'); ok(/2 CARDS BURNED/.test(r.log) && /FROM THE DISCARD PILE, BURNED/.test(r.log), r.log);
    });
    check('the words on a tapped card: NEVER HERE on its own, and TRADE explained', () => {
        const w = J(`['void_pull', 'deja_vu', 'lost_and_found', 'swap', 'spring_tide', 'charge'].map(id => { const L = cardInfo({ k: 'tactic', id }); return [id, (L && L.words || []).map(x => x[0]).join('/')].join(':'); })`).join(' ');
        ok(/void_pull:[^ ]*.*NEVER HERE/.test(w) && /deja_vu:NEVER HERE/.test(w) && /lost_and_found:[^:]*TRADE/.test(w) && !/spring_tide:[^:]*NEVER HERE [a-z]/.test(w), w);
    });

    group('THE ROBOTS');
    check('the Flux Carrier: as many cards as before, FLUX\'s own among them; twenty rounds with no card lost or made; DEJA VU thrown away on purpose and played out of its pile, one a round; trades made', () => {
        const r = J(`(function(){ const o = { n: CIRCUIT_CARDS_DECKS_N(), bad: [], here: 0, dv: 0, trades: 0, most: 0, thrown: 0 }; for (let g = 0; g < 4 && (g < 2 || !o.dv || !o.trades); g++) { __go(); _cb.rob.inst.level = Math.max(_cb.rob.inst.level, 4);   /* (its hand at level 4 from the start: this check is of its cards, not of how fast its Instinct climbs, which ARCHETYPES halved, 2026-12-28: at its own pace it drew too few cards to trade about 1 run in 6) */ const R = _cb.rob, all = () => _cbPileLeft(R) + _cbPileHandN(R) + R.en.used.length + R.tc.used.length + (R.tc.gone || []).length + [...R.en.on.values()].reduce((k, L) => k + L.length, 0) + (R.tc.back || []).length + _cbStoreOf(R).length; const a0 = all();
            for (let i = 0; i < 9 && cardBattleActive(); i++) { if (!__end()) break; if (cardHereN(R)) o.bad.push('left out'); if (all() !== a0) o.bad.push(a0 + '>' + all()); const L = _cb.log.map(l => l.text || l.t || JSON.stringify(l)), k = L.filter(x => /FROM THE DISCARD PILE, BURNED/.test(x)).length; o.log = L.length; o.here = Math.max(o.here, k); o.dv += L.filter(x => /DEJA VU.*FROM THE DISCARD PILE/.test(x)).length; o.trades += L.filter(x => /TRADES .* FROM ITS DISCARD PILE/.test(x)).length; o.thrown += L.filter(x => /DISCARDS DEJA VU/.test(x)).length; } } o.bad = o.bad.slice(0, 5); return o; })()`.replace('CIRCUIT_CARDS_DECKS_N()', `[1, 2, 3, 4].map(n => { circuitArenaStage = () => n; __go(); const R = _cb.rob; return R.tc.pool.length + R.tc.hand.length + R.tc.used.length + R.tc.dull.length + (R.tc.gone || []).length; }).join()`));
        same(r.n, '10,11,12,13', 'the decks\' tactic cards'); same(r.bad.join(), '', 'every card accounted for'); ok(r.thrown > 0 && r.dv > 0, 'DEJA VU: thrown ' + r.thrown + ', played ' + r.dv); ok(r.trades > 0, 'trades: ' + r.trades);
    });
    check('SUDS plays ELSEWHERE\'s WATER cards out of its pile too', () => {
        const r = J(`(function(){ globalThis.__who = 'suds'; circuitArenaStage = () => 4; let k = 0, bad = 0; for (let g = 0; g < 12 && !k; g++) { __go(); if (!cardBattleActive()) continue;   /* (up to twelve battles, stopping at the first: he does it in 95 battles of 112 measured, 2027-01-01, and a full run once saw four without) */ _cb.rob.inst.level = Math.max(_cb.rob.inst.level, 4);   /* (its hand at level 4 from the start, as the Flux Carrier's check above: of its cards, not of its Instinct's pace, which the archetypes slowed, 2026-12-29: at its own pace no WATER card came out of its pile about 1 run in 6) */ for (let i = 0; i < 9 && cardBattleActive(); i++) { if (!__end()) break; if (cardHereN(_cb.rob)) bad++; k += _cb.log.filter(l => /SUDS.*FROM THE DISCARD PILE/.test(l.text || l.t || JSON.stringify(l))).length; } } globalThis.__who = 'carrier_flux'; return { k, bad }; })()`);
        ok(r.k > 0, 'played: ' + r.k); same(r.bad, 0, 'none left out');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
