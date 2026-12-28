// RECYCLE AND THE WATER CARDS (the owner, 2026-12-26: "Build water."; docs/CARD-REDESIGN.md §6.3; js/cardburn.js): SPRING TIDE and WASH AWAY put random cards of your own discard pile back into your deck and
// are BURNED once used; nothing you can still take back is among them; HIGH WATER counts your deck; CRUSHING TIDE burns their deck for each SOAKED enemy; SUDS plays all four by the same rules.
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
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CIRCUIT_DECK88.on = false; /* (the robots on their own decks, whose cards this suite checks; what they play until the tournament: tests/deck88.js) */ CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* a battle of cards with the TOXIC CARRIER (or the robot __who names), yours a Brawler, a Mage and a Technician, everyone hard to fell; on your first round */
        globalThis.__go = (deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); if (deck) { deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i); } __fight(globalThis.__who || 'carrier_toxic'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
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

    run(`globalThis.__mult = x => Math.round(x * 100) / 100; globalThis.__tops = (H, n) => { const e = H.en.pool.slice(), t = H.tc.pool.slice(), P = _cbPileSync(H).slice(), o = []; while (o.length < n && P.length) o.push(P.pop() === 'e' ? e.pop() : t.pop()); return o; };
        globalThis.__strike = (s, t, L) => { _cb.turn = { who: 'act', f: s }; const M = _cbModsMerge(L, t, s); _cbModHit(s, t, M, 10); return M; };`);

    run(`globalThis.__D = H => { const d = _cbDiscardOf(H); return d.energy.concat(d.tactic); };
        globalThis.__used = (H, tc, en) => { H.tc.used = tc.slice(); H.en.used = en.slice(); for (const el of en) H.en.total[el] = (H.en.total[el] || 0) + 1; };   /* (a discard pile: its energy cards of the deck's own) */
        globalThis.__tide = (id, tc, en, used, usedEn) => { const { f, a } = __one([id].concat(tc || []), en || ['water', 'water', 'water']); __used(_cb, used || [], usedEn || []); for (const el of _cb.en.hand) _cb.en.total[el] = (_cb.en.total[el] || 0) + 1; return { f, a }; };`);

    group('RECYCLE');
    check('SPRING TIDE: 6 cards of your discard pile, energy and tactic, back into your deck, the two lists and the deck\'s order in step; its follower\'s turn; the card burned, not discarded; the log names what came back; nothing taken back', () => {
        const r = J(`(function(){ const { f } = __tide('spring_tide', [], ['water', 'water', 'none'], ['focus', 'splash', 'seep', 'charge', 'rally'], ['toxic', 'fire', 'fire']); const all = __all(_cb), n = _cbPileLeft(_cb), d = __D(_cb).length, did = cardBattlePlay(f, 'chance', 'spring_tide', null), log = _cb.log.slice(-6).map(x => x.text).find(x => /BACK INTO YOUR DECK \u00b7 /.test(x)) || '';
            return { a: [did, _cbPileLeft(_cb) - n, d - __D(_cb).length, _cb.acted.has(f), (_cb.tc.gone || []).join(), cardBurned(_cb), _cb.tc.used.indexOf('spring_tide'), _cb.en.hand.length].join('|'), step: [_cb.pile.length === _cbPileLeft(_cb), _cb.pile.filter(x => x === 'e').length === _cb.en.pool.length, all - __all(_cb)].join(), log: /^SPRING TIDE \u00b7 6 CARDS BACK INTO YOUR DECK \u00b7 /.test(log) && log.split(', ').length === 6, back: [cardBattleTcRefund(f, 'spring_tide'), cardBattleUndo(), _cb.say.text].join('|') }; })()`);
        same(r.a, 'true|6|4|true|spring_tide|1|-1|1', 'played (six back, the two it cost discarded)'); same(r.step, 'true,true,1', 'in step (the burned card alone is out)'); ok(r.log, 'the log'); same(r.back, 'false|false|NOTHING TO UNDO', 'it stays');
    });
    check('picked at random, each card in turn; fewer than 6 discarded: all of them; none: refused, nothing spent; BURNED cards and what the enemy dumped: only the dumped comes back', () => {
        const r = J(`(function(){ const o = {}, seen = {}; __one([], []); for (let i = 0; i < 60; i++) { __used(_cb, ['focus', 'splash', 'seep', 'charge'], []); const p = _cb.tc.pool.slice(); _cb.pile = []; cardRecycleTake(_cb, 1); for (const id of ['focus', 'splash', 'seep', 'charge']) if (_cb.tc.used.indexOf(id) < 0) seen[id] = 1; _cb.tc.pool = p; _cb.pile = []; } o.seen = Object.keys(seen).length;
            let { f } = __tide('spring_tide', [], ['water', 'water'], ['focus', 'splash'], []); let n = _cb.tc.pool.length; cardBattlePlay(f, 'chance', 'spring_tide', null); o.few = [_cb.tc.pool.length - n, _cb.tc.used.length].join();
            f = __tide('spring_tide', [], ['water', 'water', 'none'], [], []).f; o.none = [cardBattlePlay(f, 'chance', 'spring_tide', null), _cb.say.text.split(' \u00b7 ').pop(), _cb.tc.hand.join(), _cb.en.hand.length, _cb.acted.has(f)].join('|');
            __one([], []); __used(_cb, [], []); cardBurnTop(_cb, 2); o.burned = cardRecyclable(_cb).length; cardDumpTop(_cb, 2); o.dumped = cardRecyclable(_cb).length; return o; })()`);
        same(r.seen, 4, 'any of them'); same(r.few, '2,0', 'fewer'); same(r.none, 'false|YOUR DISCARD PILE IS EMPTY|spring_tide|3|false', 'none'); same(r.burned, 0, 'burned'); same(r.dumped, 2, 'dumped');
    });
    check('what you played or paid this round and can still take back is not recycled: taken back after SPRING TIDE it is in your hand once, its energy too, and the count of cards is what it was', () => {
        const r = J(`(function(){ const o = {}, { f, a } = __tide('spring_tide', ['virulence'], ['water', 'water', 'toxic', 'toxic'], [], []); const g = _cbSquad().find(u => u !== f && u.role === 'camper'); const p = cardBattlePlay(g, 'chance', 'virulence', null); o.only = [p, cardBattlePlay(f, 'chance', 'spring_tide', null), _cb.say.text.split(' \u00b7 ').pop()].join('|');
            _cb.tc.used.unshift('focus'); const all = __all(_cb), n = L => L.filter(x => x === 'virulence').length, pool = n(_cb.tc.pool); o.play = [cardBattlePlay(f, 'chance', 'spring_tide', null), _cb.tc.used.join(), n(_cb.tc.pool) - pool].join('|'); o.back = [cardBattleTcRefund(g, 'virulence'), n(_cb.tc.hand), n(_cb.tc.used), n(_cb.tc.pool) - pool, _cb.en.hand.length, all - __all(_cb)].join('|'); return o; })()`);
        same(r.only, "true|false|ONLY THIS ROUND'S CARDS ARE IN YOUR DISCARD PILE", 'only this round\'s'); same(r.play, 'true|virulence|0', 'left where it is'); same(r.back, 'true|1|0|0|2|1', 'taken back');
    });
    check('WASH AWAY: every harmful status off it and the allies beside it, a card back for each, 4 at most; burned; with nothing discarded but its own price it still cleans', () => {
        const r = J(`(function(){ const o = []; for (const [st, used] of [[['soaked', 'slowed'], 6], [['soaked', 'slowed', 'burning', 'blinded', 'glitched'], 6], [['soaked'], 0], [[], 6]]) { const { f } = __tide('wash_away', [], ['water', 'water'], Array(used).fill('focus'), []); for (const k of _CB_HARM) f[k] = 0; for (const g of _cbSquad()) if (g !== f) for (const k of _CB_HARM) g[k] = 0; for (const k of st) f[k] = 200; const n = _cbPileLeft(_cb), did = cardBattlePlay(f, 'chance', 'wash_away', null); o.push([did, _cbHarmN(f), _cbPileLeft(_cb) - n, (_cb.tc.gone || []).join(), _cb.en.hand.length].join()); } return o; })()`);
        same(r.join(' | '), 'true,0,2,wash_away,1 | true,0,4,wash_away,1 | true,0,1,wash_away,1 | true,0,0,wash_away,1', 'two, five, none discarded (its own energy, just paid, comes back), no status');
    });
    group('HIGH WATER AND CRUSHING TIDE');
    check('HIGH WATER: +3% for each card in your deck as it lands, +60% at most, a card waiting to go back in counted; it goes to the discard pile and can be taken back; a robot\'s counts its own deck', () => {
        const r = J(`(function(){ const o = {}, { f, a } = __tide('high_water'), R = _cb.rob, C = CARD_CHANCE.high_water, set = (H, n) => { H.en.pool = []; H.tc.pool = Array(n).fill('seep'); H.pile = []; _cbPileSync(H); }, at = n => { set(_cb, n); return __mult(_cbModsMerge([C], a, f).mult); };
            o.at = [0, 1, 10, 20, 30].map(at).join(); set(_cb, 5); set(R, 10); _cb.tc.back = ['seep']; o.back = __mult(_cbModsMerge([C], a, f).mult); _cb.tc.back = []; o.its = [__mult(_cbModsMerge([C], f, a).mult), __mult(_ccMult(R, C))].join();
            set(_cb, 10); o.play = [cardBattlePlay(f, 'chance', 'high_water', a), _cb.tc.used.join(), cardBurned(_cb), cardBattleTcRefund(f, 'high_water'), _cb.tc.hand.join(), _cb.en.hand.length].join('|'); return o; })()`);
        same(r.at, '1,1.03,1.3,1.6,1.6', 'the counts'); same(r.back, 1.18, 'REFILL'); same(r.its, '1.3,1.3', "a robot's"); same(r.play, 'true|high_water|0|true|high_water|3', 'played and back');
    });
    check('CRUSHING TIDE: 3 energy; every enemy hit; the top card of their deck burned for each enemy that was SOAKED, none for a dry one, and the log names them', () => {
        const r = J(`(function(){ const o = []; for (const wet of [0, 1, 9]) { const { f } = __tide('crushing_tide', [], ['water', 'water', 'water', 'none']), R = _cb.rob, L = _cb.foes.filter(_cbFoeOk); L.forEach((e, i) => { e.soaked = i < wet ? 300 : 0; }); const hp = L.map(e => e.health), n = _cbPileLeft(R), g = (R.tc.gone || []).length, b = cardBurned(R), did = cardBattlePlay(f, 'chance', 'crushing_tide', null); o.push([did, L.every((e, i) => e.health < hp[i]), n - _cbPileLeft(R), (R.tc.gone || []).length - g, cardBurned(R) - b, _cb.en.hand.length, _cb.tc.used[0], wet ? _cb.log.slice(-8).some(x => /^CRUSHING TIDE \u00b7 \\d CARDS? OF .* DECK BURNED \u00b7 /.test(x.text)) : '-'].join()); } return { o, n: _cb.foes.filter(_cbFoeOk).length }; })()`);
        same(r.o[0], 'true,true,0,0,0,1,crushing_tide,-', 'dry'); same(r.o[1], 'true,true,1,1,0,1,crushing_tide,true', 'one soaked'); same(r.o[2], ['true,true', r.n, r.n, '0,1,crushing_tide,true'].join(), 'all soaked');
    });
    check('one way to play each but CRUSHING TIDE, GRUDGE HEAVY\'s since 2026-12-28 (OVERLOAD): no buttons, only WASH AWAY and SPRING TIDE burned once used; the two new cards can be owned and used in a deck, each with a maker, words and a picture', () => {
        same(J(`Object.keys(CARD_CHANCE).filter(k => CARD_CHANCE[k].el === 'water' && CARD_WAYS[k])`).join(), 'crushing_tide', 'ways'); same(J(`Object.keys(CARD_CHANCE).filter(k => CARD_CHANCE[k].el === 'water' && CARD_CHANCE[k].burns).sort()`).join(), 'spring_tide,wash_away', 'burned');
        same(J(`['spring_tide', 'high_water'].map(id => [tacticIs(id), tacticType(id), cardMakerOf(id), !!CARD_INFO_TACTIC[id], !!IMG_GOODS[id], tacticCost(id), tacticElement(id)].join('/'))`).join(), 'true/action/elsewhere/true/true/2/water,true/modify/elsewhere/true/true/2/water', 'new');
    });

    group('THE ROBOTS, BY THE SAME RULES');
    check('SUDS plays all four: SPRING TIDE with six discarded and a low deck, HIGH WATER while his deck is full, WASH AWAY for two statuses, CRUSHING TIDE over your SOAKED ones; each does to his cards and yours what yours does', () => {
        const r = J(`(function(){ const o = {}; globalThis.__who = 'suds'; try { const { f, a } = __one([], []); const R = _cb.rob, P0 = _ccHitP, C0 = _cbCanHit; if (!R || R.id !== 'suds') return { who: R && R.id };
            const plan = (id, deck, used, far) => { R.tc.hand = [id]; R.en.hand = ['water', 'water', 'water', 'water']; R.en.on.clear(); try { _cbStoreOf(R).length = 0; } catch (e) {} R.tc.used = Array(used).fill('splash'); R.en.used = []; R.tc.gone = []; R.tc.pool = Array(deck).fill('undertow'); R.en.pool = []; R.pile = []; _cbPileSync(R); _ccHitP = () => 1; if (far) _cbCanHit = (x, t, k) => _cb.foes.indexOf(x) >= 0 ? false : C0(x, t, k); const D = _ccDraw; _ccDraw = () => {}; _cb.foePlan = _cb.foePlan || new Map(); for (const e of _cb.foes) if (!_cb.foePlan.get(e)) _cb.foePlan.set(e, { prey: f, u: 1 }); try { _ccPlan(); } finally { _ccHitP = P0; _ccDraw = D; _cbCanHit = C0; } const W = []; for (const p of R.plays.values()) { for (const m of p.mods) W.push(m.id); if (p.act) W.push(p.act); } return W.join('+'); };
            const slot = id => { const by = [...R.plays].find(([x, p]) => p.act === id); return by ? circuitCardsSlot(by[0], f, false) : 'none'; }, dry = () => { for (const u of _cbSquad().concat(_cb.foes)) for (const k of _CB_HARM) u[k] = 0; };
            dry(); o.st = [plan('spring_tide', 14, 6, true), plan('spring_tide', 8, 5, true), plan('spring_tide', 8, 6, true)].join(); let n = _cbPileLeft(R); o.stDo = [slot('spring_tide'), _cbPileLeft(R) - n, R.tc.gone.join()].join();
            o.hw = [plan('high_water', 12, 0), plan('high_water', 5, 0)].join();
            o.wa = [plan('wash_away', 8, 4)].join(); a.slowed = a.burning = 200; o.wa += '/' + plan('wash_away', 8, 4); n = _cbPileLeft(R); const on = _cb.foes.reduce((k, u) => k + _cbHarmN(u), 0); const who = [...R.plays].find(([x, p]) => p.act === 'wash_away'); o.waDo = [slot('wash_away'), _cbPileLeft(R) - n, on - _cb.foes.reduce((k, u) => k + _cbHarmN(u), 0), R.tc.gone.join()].join();
            dry(); o.ct = plan('crushing_tide', 8, 0, true); const Y = _ccYours(); Y[0].soaked = Y[1].soaked = 200; o.ct += '/' + plan('crushing_tide', 8, 0, true); const hp = Y.map(u => u.health), y = _cbPileLeft(_cb); o.ctDo = [slot('crushing_tide'), Y.every((u, i) => u.health < hp[i]), y - _cbPileLeft(_cb), (_cb.tc.gone || []).length].join(); } finally { delete globalThis.__who; } return o; })()`);
        same(r.st, ',,spring_tide', 'SPRING TIDE'); same(r.stDo, 'SPRING TIDE,6,spring_tide', 'his deck'); same(r.hw, 'high_water,', 'HIGH WATER'); same(r.wa, '/wash_away', 'WASH AWAY'); same(r.waDo, 'WASH AWAY,2,2,wash_away', 'washed'); same(r.ct, '/crushing_tide', 'CRUSHING TIDE'); same(r.ctDo, 'CRUSHING TIDE,true,2,2', 'your deck');
    });
    check('a robot that cannot pay for SPRING TIDE yet keeps it while its hand has room, and discards another card it cannot pay for; its hand full, it goes', () => {
        const r = J(`(function(){ __one([], []); const R = _cb.rob, M0 = _cbHandMax, o = [], rf = DECK_RULE.refresh; DECK_RULE.refresh = false;   /* (as it was before A FRESH HAND EVERY ROUND; with it, below, nothing is thrown away) */ for (const max of [3, 2]) { _cbHandMax = H => max; R.tc.hand = ['spring_tide', 'high_water']; R.tc.dull = []; R.en.hand = []; R.en.on.clear(); try { _cbStoreOf(R).length = 0; } catch (e) {} _ccDull(); o.push(R.tc.dull.join() + '/' + R.tc.hand.join()); } R.tc.hand = ['spring_tide']; R.tc.dull = []; _cbHandMax = H => 3; _ccDull(); o.push(R.tc.dull.join() + '/' + R.tc.hand.join()); DECK_RULE.refresh = rf; R.tc.hand = ['spring_tide', 'high_water']; R.tc.dull = []; _cbHandMax = H => 2; _ccDull(); o.push(cardBattleRefresh(R) + ':' + R.tc.dull.join() + '/' + R.tc.hand.join()); _cbHandMax = M0; return o; })()`);
        same(r.slice(0, 3).join(' | '), 'high_water/spring_tide | spring_tide/high_water | /spring_tide', 'kept, gone, kept alone'); same(r[3], 'true:/spring_tide,high_water', 'A FRESH HAND EVERY ROUND (2026-12-28): no card thrown away as too dear, both go back into its deck with its hand');
    });
    check('SUDS\'s decks hold them, each stage as many cards as before; eight rounds against him keep every card of both sides in its place', () => {
        const r = J(`(function(){ const S = CIRCUIT_DECKS.suds.stages, o = { sizes: S.map(s => Object.values(s.tactics).reduce((a, b) => a + b, 0)).join(), nw: S.map(s => ['spring_tide', 'high_water', 'wash_away', 'crushing_tide'].map(k => s.tactics[k] | 0).join('')).join(), bad: [] }; globalThis.__who = 'suds'; try { __go({ 'tactic:spring_tide': 2, 'tactic:splash': 4, 'tactic:wash_away': 3, 'tactic:high_water': 3, 'energy:water': 15 }); } finally { delete globalThis.__who; }
            const R = _cb.rob, tacs = H => H.tc.pool.length + H.tc.hand.length + H.tc.dull.length + H.tc.used.length + (H.tc.back || []).length + (H.tc.gone || []).filter(x => tacticIs(x)).length; o.who = R.id; const t0 = tacs(R), y0 = tacs(_cb); let k = 0, st = 0; for (; k < 8 && cardBattleActive() && _cb.rob === R; k++) { if (tacs(R) !== t0 || tacs(_cb) !== y0) o.bad.push('round ' + k + ': ' + tacs(R) + ' ' + tacs(_cb)); if (R.pile.length !== _cbPileLeft(R) || _cb.pile.length !== _cbPileLeft(_cb)) o.bad.push('an order');
                const f = _cbSquad().find(u => u.role === 'camper'); if (_cb.tc.hand.indexOf('spring_tide') >= 0) { try { _cbStoreOf(_cb).push('water', 'water'); } catch (e) {} if (cardBattlePlay(f, 'chance', 'spring_tide', null)) st++; } if (!__end()) break; } o.k = k; o.st = st; o.y0 = y0; return o; })()`);
        same(r.who, 'suds', 'against'); same(r.sizes, '10,11,12,13', 'the stages'); same(r.nw, '1100,1110,1111,1211', 'the cards'); same(r.y0, 12, 'your twelve'); same(r.bad.join(), '', 'faults'); ok(r.k >= 6, 'rounds: ' + r.k);
    });

    group('ON SCREEN (real browser)');
    const post = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) { var ready = STARTUP.state === 'done' && VIEW3D.state === 'ready'; if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100); var out = {};
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); CARD_BATTLE.deck = true; var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { V.dry(true); _simStep(false); } };
    var tcc = partyRoomCells('test_chamber'), m = tcc[Math.floor(tcc.length * 0.8)], a = __foe(m[0], m[1], { level: 1 }); player.x = player.targetX = a.x - 2.5; player.y = player.targetY = a.y; cardBattleChoose(a); for (var i = 0; i < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) step(1);
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan .cf-card { transition: none !important; animation: none !important; }'; document.head.appendChild(calm);
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, box = function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    var see = function () { step(1); _cbRefresh(); cardBattleScreen(); }, hits = function (e) { var b = box(e), t = document.elementFromPoint((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); return !!t && (t === e || e.contains(t)); };
    _cb.popPick = player; step(80); _cb.tc.hand = ['wash_away', 'spring_tide', 'high_water', 'crushing_tide']; _cb.en.hand = ['water', 'water', 'none']; _cb.tc.used = ['focus', 'splash']; _cb.pile = []; _cbPileSync(_cb); see();
    var up = function (id) { var c = Q('#cbFan .cf-card[data-id="' + id + '"]'); _cf.up = c._cfKey; _cfLayout(); return c; }, over = function (e) { return e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1; };
    out.foot = ['wash_away', 'spring_tide', 'high_water'].map(function (id) { return /BURNED once used/.test(Q('#cbFan .cf-card[data-id="' + id + '"]').textContent); }).join(); out.cards = ['wash_away', 'spring_tide', 'high_water', 'crushing_tide'].map(function (id) { var c = up(id), x = c.querySelector('.fc-fx'), k = QA('#cbFan .cf-card[data-id="' + id + '"] .fc-fx k').map(function (e) { return e.textContent; }).join('+'), q = box(Q('#cbInfo')); return [id, QA('#cbInfo .cw-b').length, k, over(x), q[0] >= 0 && q[1] >= 0 && q[2] <= innerWidth && q[3] <= innerHeight].join(); });
    up('spring_tide'); out.now = /Now 2 cards can come back/.test(Q('#cbInfo').textContent); up('high_water'); out.high = /Now \\d+ cards?: \\+\\d+%/.test(Q('#cbInfo').textContent);
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 500); } out.errs = window.__errs.slice(0, 5); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })(0);`;
    if (!findChromium()) console.log('  (no Chromium: the screen is not checked)');
    else for (const size of ['1180,820', '820,1180']) {
        const r = realPage(post, size), S = ' (' + size.replace(',', ' by ') + ')';
        check('nothing broke' + S, () => { ok(!r.none, 'no result'); same(r.threw || '', '', 'threw'); same((r.errs || []).join(' | '), '', 'errors'); });
        check('the four cards risen: their words fit the card, RECYCLE coloured, BURNED said, the pop-out whole on the screen with no way to pick; SPRING TIDE says how many can come back, HIGH WATER what it is worth' + S, () => {
            same(r.cards.join(' | '), 'wash_away,0,RECYCLE,false,true | spring_tide,0,RECYCLE,false,true | high_water,0,,false,true | crushing_tide,2,PUSH+SOAKED+BURN,false,true', 'the cards'); same(r.foot, 'true,true,false', 'BURNED once used, on its foot'); ok(r.now, 'SPRING TIDE now'); ok(r.high, 'HIGH WATER now');
        });
    }
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
