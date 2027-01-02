// ONE HAND, A DISCARD PILE, NO SHUFFLE (the owner, 2026-12-25: "we should have energies in the deck, and have [...] a graveyard or a discard pile, and every single time energy card is used [...] or
// tactic card is used, it goes into the discard pile, and we have alerts"; "no shuffle cards"; "Draw it in your hand"; "You just draw nothing"; "you draw five at first, and then you draw equal to
// your instinct level and also you have an energy max hand size is 7"; "Glowing deck + short line"; docs/DECK-ECONOMY.md). js/cardbattle.js cardBattleOneHand, js/circuitcards.js, js/cardfan.js.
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
    const bin = findChromium(); if (!bin) return null; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oh-')), file = path.join(dir, 'game.html'); let dom = '';
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/">').replace(/<\/body>/i, () => '<script>CARD_BATTLE.diceShow = false;' + FOE + '</script><script>' + post + '</script></body>'));
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + path.join(dir, 'p'), '--window-size=' + size, '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?dev&testchamber&engine=3d&battles=cards&instinct'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = String(e.stdout || ''); }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__tc"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) : { none: true };
}
const realPage = (post, size) => { const r = onePage(post, size); return r && r.none ? onePage(post, size) : r; };

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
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
    // (A FRESH HAND EVERY ROUND, the owner, 2026-12-27, is the players' rule now: tests/freshhand.js. The checks here are of the piles, the costs and the words under the hand kept from round
    //  to round, `DECK_RULE.refresh` false: the way back, still in the code, and what the Circuit tutorial's two battles play by.)
    run('DECK_RULE.refresh = false');

    group('THE RULES, YOURS');
    check('the switch: on in the players\' game (the deck and the energy with it); off, the bank before it', () => {
        same(run('cardBattleOneHand()'), true, 'on'); same(run('CARD_BATTLE.oneHand = false, cardBattleOneHand()'), false, 'off'); run('CARD_BATTLE.oneHand = true'); ok(had >= 3, 'followers: ' + had);
    });
    check('the opening hand is five cards off one shuffled deck of energy and tactic cards, at least two of each; the rest of the 25 stay in the deck; no energy supply, no bank, no SHUFFLE; twelve battles', () => {
        const r = J(`(function(){ const o = []; for (let i = 0; i < 12; i++) { __go(); o.push([_cb.en.hand.length + _cb.tc.hand.length, _cb.en.hand.length >= 2, _cb.tc.hand.length >= 2, cardBattlePiles().deck, cardBattlePiles().discard, _cb.en.supply === undefined || _cb.en.supply === null, _cb.tc.hand.indexOf('shuffle') < 0, __on(_cb)].join()); } return o; })()`);
        for (const x of r) same(x, '5,true,true,23,0,true,true,0', 'a battle');
    });
    check('each later turn draws your Instinct level, whatever the cards are; END TURN gives no energy; a hand holds seven, energy and tactic cards together, and what does not fit stays on the deck', () => {
        const r = J(`(function(){ const o = {}; __go(); const h0 = _cbPileHandN(_cb), d0 = _cbPileLeft(_cb); o.end = __end(); o.one = [_cbPileHandN(_cb) - h0, d0 - _cbPileLeft(_cb), _cb.round].join(); _cb.inst.level = 3; _cb.tc.hand = _cb.tc.hand.slice(0, 1); _cb.en.hand = []; const d1 = _cbPileLeft(_cb), h1 = _cbPileHandN(_cb); __end(); o.three = [_cbPileHandN(_cb) - h1, d1 - _cbPileLeft(_cb)].join();
            _cb.inst.level = 6; const d2 = _cbPileLeft(_cb), h2 = _cbPileHandN(_cb); __end(); o.cap = [_cbPileHandN(_cb), h2 + d2 - _cbPileLeft(_cb), _cbHandMax(_cb)].join(); _cb.inst.level = 1; o.max1 = _cbHandMax(_cb); return o; })()`);
        same(r.end, true, 'the round went round'); same(r.one, '1,1,2', 'Instinct 1: one card'); same(r.three, '3,3', 'Instinct 3: three'); same(r.cap, '7,7,7', 'Instinct 6 with four in hand: three fit'); same(r.max1, 7, 'seven at Instinct 1 too');
    });
    check('everything used goes to the discard pile: an energy card once it is spent (not while it is on a follower), a tactic card once played; no card is lost and none comes back but by a rule through ten rounds of play on both sides; energy a card or a die makes is no card; the robot on its own deck, and on DOUBLE EIGHT, its deck until the tournament (docs/FACILITY-CIRCUIT.md §2.13)', () => { for (const own of [true, false]) {
        const r = J(`(function(){ const o = { bad: [], rounds: 0 }, on88 = CIRCUIT_DECK88.on; CIRCUIT_DECK88.on = ${!own}; let seed = 5; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, R0 = Math.random; Math.random = rnd; try {
            __go(); const n0 = __all(_cb), m0 = __all(_cb.rob); o.start = [n0, m0].join(); let used = 0, before = 0;
            for (let k = 0; k < 10 && cardBattleActive(); k++) { for (const el of _cb.en.hand.slice()) { const L = _cbSquad().filter(f => _cbAlive(f)); cardBattleAttach(el, L[Math.floor(rnd() * L.length)]); }
                for (const f of _cbSquad()) { const L = cardBattleCards(f).filter(c => c.ready && c.kind !== 'walk' && c.kind !== 'option'), c = L[Math.floor(rnd() * L.length)]; if (c) cardBattlePlay(f, c.kind, c.id || null, c.kind === 'block' ? null : _cb.foes.filter(_cbFoeOk)[0]); }
                const go = _cb.playing ? (() => { const n = _cb.round; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); })() : __end(); o.rounds++; if (!go) { o.bad.push('ended ' + _cb.round); break; }
                for (const H of [_cb, _cb.rob]) { const gone = H.tc.gone || []; /* (BURNED: out of the battle, "build Fire", 2026-12-26) */ const made = __all(H) + gone.length + Object.keys(H.en.total).reduce((s, el) => { let on = 0; for (const L of H.en.on.values()) for (const x of L) if (x === el) on++; const seen = H.en.pool.concat(H.en.hand, H.en.dull, _cbDiscardOf(H).energy, gone).filter(x => x === el).length; return s + Math.min(on, H.en.total[el] - seen); }, 0), want = H === _cb ? n0 : m0; if (made !== want) o.bad.push((H === _cb ? 'you ' : 'robot ') + _cb.round + ': ' + made + ' of ' + want); if (H.tc.hand.indexOf('shuffle') >= 0) o.bad.push('SHUFFLE'); if (_cbPileHandN(H) > 7) o.bad.push('hand ' + _cbPileHandN(H)); }
                const d = cardBattlePiles().discard + cardHomeN(_cb);   /* (with what a rule put back into the deck: a GOLEM's REBUILD, a WARRANTY) */ if (d < before) o.bad.push('the pile shrank'); before = d; }
            o.discard = before; o.foe = (x => x.energy.length + x.tactic.length)(_cbDiscardOf(_cb.rob)); } finally { Math.random = R0; CIRCUIT_DECK88.on = on88; } return o; })()`);
        same(r.start, own ? '28,20' : '28,18', 'the decks'); same(r.bad.join(' | '), '', 'every card in its place'); same(r.rounds, 10, 'rounds'); ok(r.discard > 5, 'yours used: ' + r.discard); ok(r.foe > 3, 'its used: ' + r.foe);
    } });
    check('the alert: the deck is "ok" while it can fill your next turn\'s draw, "low" when it cannot, "empty" at none; an empty deck draws nothing and brings nothing back, and the battle goes on', () => {
        const r = J(`(function(){ const o = {}; __go(); _cb.inst.level = 4; const s = () => { const P = cardBattlePiles(); return [P.state, P.deck, P.want].join(); }; o.ok = s(); while (_cbPileLeft(_cb) > 4) { if (_cb.tc.pool.length) _cb.tc.used.push(_cb.tc.pool.pop()); else _cb.en.used.push(_cb.en.pool.pop()); } o.four = s(); if (_cb.en.pool.length) _cb.en.used.push(_cb.en.pool.pop()); else _cb.tc.used.push(_cb.tc.pool.pop()); o.three = s();
            _cb.en.used.push(..._cb.en.pool.splice(0)); _cb.tc.used.push(..._cb.tc.pool.splice(0)); o.none = s(); const h = _cbPileHandN(_cb), d = cardBattlePiles().discard; _cbShuffleCheck(); o.next = __end() + ':' + (_cbPileHandN(_cb) - h) + ':' + (cardBattlePiles().discard - d) + ':' + (_cb.tc.hand.indexOf('shuffle') < 0); return o; })()`);
        same(r.ok, 'ok,23,4', 'full'); same(r.four, 'ok,4,4', 'just enough'); same(r.three, 'low,3,4', 'one short'); same(r.none, 'empty,0,4', 'none'); same(r.next, 'true:0:0:true', 'the next turn: no card, no SHUFFLE');
    });
    check('DISCARD works on an energy card too: dulled while you plan, kept with a second tap, gone to the pile as your next turn begins with one drawn in its place; the alert counts it in the next draw', () => {
        const r = J(`(function(){ const o = {}; __go(); const el = _cb.en.hand[0]; o.dull = cardBattleDull('energy', el); o.in = cardBattleDulled().energy.join() === el; o.want = cardBattlePiles().want; o.keep = cardBattleUndull('energy', el) + ':' + cardBattlePiles().want; cardBattleDull('energy', el); const d = _cbPileLeft(_cb), h = _cbPileHandN(_cb); __end(); o.next = [d - _cbPileLeft(_cb), _cbPileHandN(_cb) - h, _cbDiscardOf(_cb).energy.join() === el].join(); return o; })()`);
        same(r.dull, true, 'dulled'); same(r.in, true, 'in the list'); same(r.want, 2, 'the next draw: 1 and its place'); same(r.keep, 'true:1', 'kept'); same(r.next, '2,1,true', 'gone to the pile, two drawn');
    });
    check('a cost is paid from the hand\'s energy first, those cards to the pile; the cards that spoke of the bank by their new words: OVERDRAFT +1 energy (2 till 2027-01-02) even in a full hand, then two draws 1 card less; ASH LEDGER burns an energy card for good; SALVAGE takes one when no tactic card is left', () => {
        const r = J(`(function(){ const o = {}; __go(); const f = _cbSquad().find(u => u.role === 'brawler'), a = _cb.foes.filter(_cbFoeOk)[0]; _cb.en.on.clear(); _cb.en.total = { fire: 2, none: 1 }; _cb.en.pool = []; _cb.en.hand = ['fire', 'fire', 'none']; _cb.en.used = []; const P = cardBattlePayPlan(f, 'move', f.moves && f.moves[0]); o.plan = P ? P.n + ':' + P.hand.length : 'none'; _cbEnPay(f, 'move', f.moves && f.moves[0]); o.pile = _cbDiscardOf(_cb).energy.length + ':' + _cb.en.hand.length;
            __go(); _cb.tc.hand = ['overdraft', 'heavy_blow', 'heavy_blow', 'focus', 'focus']; _cb.en.hand = ['fire', 'none']; /* (the Instinct a round earns is put back before each draw: a level gained on the way would draw one more) */ _cb.debt = 0; const say = cardBattleTeam('overdraft'); o.over = [say, _cbPileHandN(_cb), _cb.debt, cardBattlePiles().want].join(); _cb.inst.level = 3; _cb.inst.ticks = 0; _cb.tc.hand = []; _cb.en.hand = []; const d = _cbPileLeft(_cb); __end(); o.debt = [d - _cbPileLeft(_cb), _cb.debt].join(); const d2 = _cbPileLeft(_cb); _cb.inst.level = 3; _cb.inst.ticks = 0; _cb.tc.hand = []; _cb.en.hand = []; __end(); const d3 = _cbPileLeft(_cb); _cb.inst.level = 3; _cb.inst.ticks = 0; _cb.tc.hand = []; _cb.en.hand = []; __end(); o.debt2 = [d2 - d3, d3 - _cbPileLeft(_cb), _cb.debt].join();
            __go(); _cb.tc.hand = ['ash_ledger']; _cb.en.hand = ['fire', 'fire']; const t = Object.assign({}, _cb.en.total); _cb.en.total = { fire: _cb.en.pool.filter(x => x === 'fire').length + 2, none: 99 }; const n = _cbPileLeft(_cb); o.ash = [cardBattlePlay(f, 'chance', 'ash_ledger', null), cardBattleDull('energy', 'fire'), n - _cbPileLeft(_cb), _cbDiscardOf(_cb).energy.filter(x => x === 'fire').length, _cb.tc.gone.join()].join(); return o; })()`);
        ok(/^[1-9]:[1-9]$/.test(r.plan), 'its Secondary paid from the hand: ' + r.plan); ok(/^[1-3]:[0-2]$/.test(r.pile), 'in the pile, out of the hand: ' + r.pile);
        same(r.over, 'true,7,2,0', 'OVERDRAFT: played, seven in hand, debt 2, no card next turn at Instinct 1'); same(r.debt, '2,1', 'Instinct 3: two drawn'); same(r.debt2, '2,3,0', 'then two, then three');
        same(r.ash, 'true,true,2,0,fire', 'ASH LEDGER: two drawn, the burned card in no pile');
    });
    check('CROSSCURRENT and OPEN CIRCUIT: both take one from both hands\' seven; OPEN CIRCUIT draws no more a turn since CORE\'s cards (its energy comes back: tests/core.js)', () => {
        const r = J(`(function(){ const o = {}; __go(); const k = _cbResKey; try { for (const id of ['crosscurrent', 'open_circuit']) { _cbResKey = () => id; o[id] = [_cbHandMax(_cb), _cbHandMax(_cb.rob), cardBattlePiles().want].join(); } } finally { _cbResKey = k; } return o; })()`);
        same(r.crosscurrent, '6,6,1', 'CROSSCURRENT'); same(r.open_circuit, '6,6,1', 'OPEN CIRCUIT');
    });

    group('THE CIRCUIT\'S ROBOTS, BY THE SAME RULE');
    check('a robot opens with five off its own shuffled deck, then draws its Instinct level, holds seven, keeps a discard pile and never shuffles; every robot\'s first hand', () => {
        const r = J(`(function(){ const o = { bad: [] }; for (const d of CIRCUIT.robots) { if (cardBattleActive()) cardBattleReset(); __forms(); try { __fight(d.id); } catch (e) { continue; } const R = _cb && _cb.rob; if (!R || R.id !== d.id) continue; o.n = (o.n || 0) + 1; const deck = R.en.pool.length + R.tc.pool.length, tot = Object.values(R.en.total).reduce((a, b) => a + b, 0); if (deck + _cbPileHandN(R) + _cbDiscardOf(R).energy.length + _cbDiscardOf(R).tactic.length + __on(R) < tot || R.en.supply) o.bad.push(d.id); }
            return o; })()`);
        same(r.bad.join(), '', 'faults'); ok(r.n >= 8, 'robots fought: ' + r.n);
        const q = J(`(function(){ const o = {}; __go(); const R = _cb.rob; R.tc.hand = []; R.en.hand = []; R.en.on.clear(); R.inst.level = 2; R.opened = true; const d = _cbPileLeft(R); _cbOneDraw(R, R, 2); o.two = d - _cbPileLeft(R); R.en.used = R.en.used.concat(R.en.pool); R.tc.used = R.tc.used.concat(R.tc.pool); R.en.pool = []; R.tc.pool = []; const u = R.tc.used.length; _ccDraw(); o.empty = _cbPileLeft(R) + ':' + (R.tc.used.length === u); return o; })()`);
        same(q.two, 2, 'Instinct 2: two'); same(q.empty, '0:true', 'its empty deck stays empty');
    });
    check('the Circuit tutorial\'s battles keep the old way (no deck is picked yet): no opening five, no piles shown, Instinct\'s energy as the turn ends, into the hand', () => {
        const r = J(`(function(){ const o = {}; __go(); _cb.en.gives = true; _cb.en.hand = []; _cb.tc.hand = []; o.piles = cardBattlePiles(); _cb.inst.level = 2; const e = _cbBankEnd(); o.got = e && e.got; o.hand = _cb.en.hand.length; cardBattleReset(); return o; })()`);
        same(r.piles, null, 'no piles'); same(r.got + ':' + r.hand, '2:2', 'two energy at Instinct 2');
    });

    group('ON SCREEN (real browser)');
    const post = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) { var ready = STARTUP.state === 'done' && VIEW3D.state === 'ready'; if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100); var out = {};
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); CARD_BATTLE.deck = true; var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { V.dry(true); _simStep(false); } };
    var tcc = partyRoomCells('test_chamber'), m = tcc[Math.floor(tcc.length * 0.8)], a = __foe(m[0], m[1], { level: 1 }); player.x = player.targetX = a.x - 2.5; player.y = player.targetY = a.y; cardBattleChoose(a); for (var i = 0; i < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) step(1);
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan .cf-card { transition: none !important; animation: none !important; }'; document.head.appendChild(calm);
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, box = function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    var ptr = function (t, at, el) { (el || document.elementFromPoint(at[0], at[1]) || document.body).dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: at[0], clientY: at[1] })); };
    var set = function (e, t, ep, tp, eu, tu, lv) { var E = _cb.en, T = _cb.tc; E.hand = e; T.hand = t; E.pool = ep; T.pool = tp; E.used = eu; T.used = tu; _cb.pile = []; _cbPileSync(_cb); E.total = {}; e.concat(ep, eu).forEach(function (x) { E.total[x] = (E.total[x] || 0) + 1; }); _cb.inst.level = lv; _cb.popPick = player; step(1); cardBattleScreen(); };
    var bar = function () { var B = Q('#cbBank'); return [B.className.split(' ').filter(function (c) { return /^dk-|^piles$/.test(c); }).join('+'), Q('.cbk-pile.deck strong').textContent, Q('.cbk-pile.disc strong').textContent, Q('.cbk-hint').textContent].join('|'); };
    set(['fire', 'ice', 'none'], ['heavy_blow', 'focus', 'seep', 'perfect_block'], ['fire', 'fire', 'ice'], ['focus', 'seep'], [], [], 2); out.ok = bar();
    out.cards = QA('#cbFan .cf-card').map(function (c) { return c.dataset.kind + ':' + c.dataset.id; }).join(); out.gauge = (Q('#cbBank .cbk-inst b') || {}).textContent; out.noOrb = QA('#cbBank .cbk-orb').length;
    var cs = QA('#cbFan .cf-card'); out.show = Math.min.apply(null, cs.map(function (c, i) { var b = box(c), q = cs[i + 1] ? box(cs[i + 1]) : null; return q && Math.abs(q[1] - b[1]) < 60 ? q[0] - b[0] : 99; })); out.inside = cs.every(function (c) { var b = box(c); return b[0] >= 0 && b[2] <= innerWidth + 2; }); out.chips = QA('#cbFan .cf-dull').map(function (b) { return b.getAttribute('data-dk'); }).join();
    var sq = box(Q('#cbFan .cf-squad')), acts = box(Q('#cbScreen .cb-acts')); out.clear = cs.every(function (c) { var b = box(c); return b[0] >= sq[2] - 30 && (b[2] <= acts[0] + 24); }); out.hits = cs.filter(function (c) { var b = box(c), e = document.elementFromPoint(b[0] + 20, b[1] + 62); return e && e.closest && e.closest('.cf-card') === c; }).length;
    var fire = cs[0], b = box(fire), at = [b[0] + 14, b[1] + 60], br = _cb.squad.findIndex(function (f) { return f.role === 'brawler'; }), chip = QA('#cbFan .cf-chip').filter(function (c) { return c.getAttribute('data-i') === String(br); })[0], to = box(chip); to = [(to[0] + to[2]) / 2, (to[1] + to[3]) / 2];
    ptr('pointerdown', at, fire); ptr('pointermove', [at[0], at[1] - 120], document.body); ptr('pointermove', to, document.body); ptr('pointerup', to, document.body); step(1); cardBattleScreen(); out.drag = cardBattleEnergyOf(_cb.squad[br]).join() + '|' + _cb.en.hand.join();
    set(['fire', 'ice'], ['focus'], ['fire'], ['seep'], ['fire', 'fire', 'none'], ['heavy_blow', 'heavy_blow', 'focus'], 4); out.low = bar(); out.glow = getComputedStyle(Q('#cbBank .cbk-tube')).boxShadow;
    var disc = Q('.cbk-pile.disc'), d = box(disc); out.size = [Math.round(d[2] - d[0]), Math.round(d[3] - d[1])]; ptr('pointerdown', [(d[0] + d[2]) / 2, (d[1] + d[3]) / 2]); out.open = !!Q('#cbPile') + '|' + QA('#cbPile .cbp-c').map(function (c) { return c.dataset.id + (c.querySelector('.cbp-n') ? c.querySelector('.cbp-n').textContent : ''); }).join() + '|' + (Q('#cbPile .cbp-h') || {}).textContent;
    var pc = Q('#cbPile .cbp-c'); out.pic = pc ? !!pc.querySelector('.cd-card') : false; if (Q('#cbPile')) Q('#cbPile').click(); out.shut = !Q('#cbPile');
    set([], ['focus'], [], [], ['fire'], [], 4); out.empty = bar(); out.glow2 = getComputedStyle(Q('#cbBank .cbk-tube')).boxShadow; out.noShuffle = QA('#cbFan .cf-card').every(function (c) { return c.dataset.kind !== 'shuffle'; });
    cardBattleEnd(); step(2); cardBattleScreen(); out.end = !Q('#cbBank') && !Q('#cbPile');
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 500); } out.errs = window.__errs.slice(0, 5); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })(0);`;
    if (!findChromium()) console.log('  (no Chromium: the screen is not checked)');
    else for (const size of ['1024,768', '820,1180']) {
        const r = realPage(post, size), S = ' (' + size.replace(',', ' by ') + ')';
        check('nothing broke' + S, () => { ok(!r.none, 'no result'); same(r.threw || '', '', 'threw'); same((r.errs || []).join(' | '), '', 'errors'); });
        check('a hand of seven, its energy cards first, each on the screen, clear of the squad and the buttons, reachable by a finger, with its DISCARD chip; an energy card dragged onto a follower\'s plate goes on it' + S, () => {
            same(r.cards, 'energy:fire,energy:ice,energy:none,chance:heavy_blow,chance:focus,chance:seep,chance:perfect_block', 'the cards'); ok(r.inside, 'on the screen'); ok(r.clear, 'clear of the rest'); ok(r.show >= 34, 'a card shows ' + r.show + ' points'); same(r.hits, 7, 'cards a finger can touch');
            same(r.chips, 'energy,energy,energy,tactic,tactic,tactic,tactic', 'the chips'); same(r.drag, 'fire|ice,none', 'the drag');
        });
        check('YOUR DECK and YOUR DISCARD PILE by Instinct\'s gauge, with their counts and one short line: plain, amber when the next draw cannot be filled, red when empty; no bank' + S, () => {
            same(r.ok, 'piles+dk-ok|5|0|NEXT DRAW: 2', 'plain'); same(r.low, 'piles+dk-low|2|6|RUNNING LOW \u00b7 NEXT DRAW: 2 OF 4', 'low'); same(r.empty, 'piles+dk-empty|0|1|YOUR DECK IS EMPTY \u00b7 NO MORE DRAWS', 'empty'); same(r.gauge, '2', 'the gauge'); same(r.noOrb, 0, 'no orb'); ok(/255, 176, 32/.test(r.glow), 'amber: ' + r.glow); ok(/255, 74, 61/.test(r.glow2), 'red: ' + r.glow2); ok(r.noShuffle, 'a SHUFFLE card');
        });
        check('a tap on the discard pile shows what is in it, each card once with how many; a tap shuts it; gone with the battle' + S, () => {
            ok(r.size[0] >= 60 && r.size[1] >= 40, 'its size: ' + r.size); same(r.open, 'true|fire\u00d72,none,heavy_blow\u00d72,focus|YOUR DISCARD PILE6 CARDS \u00b7 TAP TO CLOSE', 'the list'); ok(r.pic, 'a card\'s face'); same(r.shut + ':' + r.end, 'true:true', 'shut, gone');
        });
    }
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
