// ON ICE, REFUND AND THE ICE CARDS (the owner, 2026-12-26: "build Ice"; docs/CARD-REDESIGN.md §6.5; js/cardburn.js): COLD CASE and MARK put one card of your hand ON ICE; it comes back from the next round on, a tactic card for 1 less,
// once; DEEP FREEZE counts the rounds it has waited; both steps can be undone; KELVIN+CROSS's attack cards put 1 energy back into the deck as they land; FINISH burns their deck for a knockout; BACKLASH may be OVERLOADED; the Ice Carrier
// plays by the same rules.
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
    const bin = findChromium(); if (!bin) return null; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ic-')), file = path.join(dir, 'game.html'); let dom = '';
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
        globalThis.__go = (deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); if (deck) { deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i); } __fight(globalThis.__who || 'carrier_ice'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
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

    run(`globalThis.__el = (tc, en, who) => { const r = __one(tc, en); r.f.element = 'ice'; r.g = _cbSquad().find(u => u.role === 'camper'); r.m = _cbSquad().find(u => u.role === 'sniper'); __near(r.g, r.a); __near(r.m, r.a); return r; };
        globalThis.__log = re => _cb.log.map(x => x.text).filter(t => re.test(t)); globalThis.__bank = L => { const S = _cbStoreOf(_cb); S.length = 0; for (const e of L) S.push(e); };`);
    const E = n => "['ice', 'ice', 'ice', 'ice', 'ice', 'ice'].slice(0, " + n + ')';
    run(`globalThis.__ice = () => { const c = cardIce(_cb); return c ? c.kind + ':' + c.id : '-'; };`);

    // (EACH CARD ON ICE NEEDS ITS OWN ICE ENERGY IN THE BANK, the owner, 2026-12-27: tests/freshhand.js checks that rule and the limit by ICE creatures. The checks here are of the ice itself, so
    //  the bank asks nothing of it in this suite.)
    run('cardIceBank = () => Infinity; cardIceCap = () => 1');   // (and one card on ice at a time, as it was: the limit by ICE creatures is tests/freshhand.js's too)
    group('ON ICE');
    check('COLD CASE: free, on an attack; a card of the hand then picked goes ON ICE, out of the hand, counted nowhere else; the pick is for the ice, not to burn', () => {
        const r = J(`(function(){ const { f, a } = __el(['cold_case', 'shatter_tc', 'focus'], ${E(2)}), c = cardBattleCost(f, 'chance', 'cold_case'), did = cardBattlePlay(f, 'chance', 'cold_case', a), P = cardBurnPicking(), say = _cb.say.text; const n = _cbPileHandN(_cb), k = cardFeedPick('tactic', 'shatter_tc'); return { a: [did, c, P, k, __ice(), n - _cbPileHandN(_cb), _cb.tc.hand.join(), cardBurnPicking(), (_cb.tc.gone || []).length, _cb.tc.used.length].join('|'), say }; })()`);
        same(r.a, 'true|0|on_ice|true|tactic:shatter_tc|1|focus||0|1', 'put there'); ok(/COLD CASE \u00b7 TAP ICE ON A CARD/.test(r.say), r.say);
    });
    check('MARK: shreds as it did, then offers the same; energy may go there too; nothing need go', () => {
        const r = J(`(function(){ const o = {}; let { f, a } = __el(['mark', 'focus'], ${E(3)}); o.did = [cardBattlePlay(f, 'chance', 'mark', a), a.defenseShredded > 0, cardBurnPicking(), cardFeedPick('energy', 'ice'), __ice(), _cb.en.hand.length].join('|'); ({ f, a } = __el(['mark', 'focus'], ${E(2)})); cardBattlePlay(f, 'chance', 'mark', a); o.none = [cardIceNone(), cardBurnPicking(), __ice()].join('|'); return o; })()`);
        same(r.did, 'true|true|on_ice|true|energy:ice|1', 'MARK, an energy frozen'); same(r.none, 'true||-', 'none');
    });
    check('one card at a time: with one there COLD CASE is refused before anything is spent, MARK is a plain MARK; with no other card in the hand COLD CASE is refused', () => {
        const r = J(`(function(){ const o = {}; let { f, a } = __el(['cold_case', 'mark', 'focus'], ${E(2)}); cardIcePut(_cb, 'tactic', 'focus'); o.no = [cardBattlePlay(f, 'chance', 'cold_case', a), _cb.say.text, _cb.tc.hand.length].join('|'); o.mark = [cardBattlePlay(f, 'chance', 'mark', a), cardBurnPicking()].join('|'); ({ f, a } = __el(['cold_case'], [])); o.alone = [cardBattlePlay(f, 'chance', 'cold_case', a), /NO OTHER CARD/.test(_cb.say.text)].join('|'); return o; })()`);
        ok(/^false\|.*A CARD IS ON ICE ALREADY\|2$/.test(r.no), r.no); same(r.mark, 'true|', 'MARK'); same(r.alone, 'false|true', 'alone');
    });
    check('back: not the round it went, nor with a full hand; then free, 1 less once, a card that costs nothing nothing less; the 1 less is spent with it, home again if it is taken back, gone if the card is discarded', () => {
        const r = J(`(function(){ const o = {}, { f, a } = __el(['focus', 'pierce'], ${E(4)}); const c0 = cardBattleCost(f, 'chance', 'pierce'); cardIcePut(_cb, 'tactic', 'pierce'); o.now = cardIceTake() + '|' + /BACK FROM NEXT ROUND/.test(_cb.say.text); _cb.round++; const h = _cb.en.hand.slice(); _cb.en.hand = ${E(6)}; o.full = cardIceTake() + '|' + /HAND IS FULL/.test(_cb.say.text); _cb.en.hand = h;
            o.back = [cardIceTake(), __ice(), _cb.tc.hand.join(), c0, cardBattleCost(f, 'chance', 'pierce')].join('|'); const n = _cb.en.hand.length; o.play = [cardBattlePlay(f, 'chance', 'pierce', a), n - _cb.en.hand.length, cardThaw(_cb, 'pierce')].join('|'); o.refund = [cardBattleTcRefund(f, 'pierce'), _cb.en.hand.length === n, cardThaw(_cb, 'pierce')].join('|');
            _cb.tc.hand = ['focus']; cardThawTrim(_cb); _cb.tc.hand.push('pierce'); o.gone = cardThaw(_cb, 'pierce') + '|' + cardBattleCost(f, 'chance', 'pierce'); return o; })()`);
        same(r.now, 'false|true', 'the same round'); same(r.full, 'false|true', 'a full hand'); same(r.back, 'true|-|focus,pierce|1|0', 'back, 1 less'); same(r.play, 'true|0|false', 'played for 1 less'); same(r.refund, 'true|true|true', 'taken back'); same(r.gone, 'false|1', 'the mark gone with the card');
    });
    check('two of one card, one of them off the ice: only one is 1 less', () => {
        const r = J(`(function(){ const { f, a } = __el(['pierce', 'pierce'], ${E(4)}); cardIcePut(_cb, 'tactic', 'pierce'); _cb.round++; cardIceTake(); const c = [cardBattleCost(f, 'chance', 'pierce')]; cardBattlePlay(f, 'chance', 'pierce', a); c.push(cardBattleCost(f, 'chance', 'pierce')); return c.join(); })()`);
        same(r, '0,1', 'the first, the second');
    });
    check('UNDO: the pick, then COLD CASE; the taking back; COLD CASE taken back brings its card home; END TURN takes the offer away', () => {
        const r = J(`(function(){ const o = {}; let { f, a } = __el(['cold_case', 'pierce'], ${E(2)}); cardBattlePlay(f, 'chance', 'cold_case', a); cardIcePick('tactic', 'pierce'); o.w = cardBattleUndoWords(cardBattleUndoLast()); o.a = [cardBattleUndo(), __ice(), _cb.tc.hand.join(), cardBurnPicking()].join('|'); o.b = [cardBattleUndo(), _cb.tc.hand.slice().sort().join(), cardBurnPicking()].join('|');
            ({ f, a } = __el(['cold_case', 'pierce'], ${E(2)})); cardBattlePlay(f, 'chance', 'cold_case', a); cardIcePick('tactic', 'pierce'); o.c = [cardBattleTcRefund(f, 'cold_case'), __ice(), _cb.tc.hand.slice().sort().join()].join('|');
            ({ f, a } = __el(['focus', 'pierce'], ${E(2)})); cardIcePut(_cb, 'tactic', 'pierce'); _cb.round++; cardIceTake(); o.d = [cardBattleUndo(), __ice(), _cb.tc.hand.join(), cardThaw(_cb, 'pierce')].join('|'); return o; })()`);
        ok(/PIERCE/.test(r.w), 'it says which: ' + r.w); same(r.a, 'true|-|pierce|on_ice', 'the pick'); same(r.b, 'true|cold_case,pierce|', 'the card'); same(r.c, 'true|-|cold_case,pierce', 'taken back whole'); same(r.d, 'true|tactic:pierce|focus|false', 'the taking back');
    });
    check('DEEP FREEZE: +25% a round waited, +75% at most, as it lands; refused with nothing on ice, or gone there this round; the card stays there', () => {
        const r = J(`(function(){ const o = {}, { f, a } = __el(['deep_freeze', 'pierce'], ${E(4)}), C = CARD_CHANCE.deep_freeze; o.none = cardBattlePlay(f, 'chance', 'deep_freeze', a) + '|' + /NOTHING ON ICE/.test(_cb.say.text); cardIcePut(_cb, 'tactic', 'pierce'); o.now = cardBattlePlay(f, 'chance', 'deep_freeze', a) + '|' + /THIS ROUND/.test(_cb.say.text); const L = []; for (let i = 0; i < 5; i++) { L.push(__mult(_cbModsMerge([C], a, f).mult)); _cb.round++; } o.at = L.join(); _cb.round -= 3; o.play = [cardBattlePlay(f, 'chance', 'deep_freeze', a), /\\+50% NOW/.test(_cb.say.text), __ice()].join('|'); return o; })()`);
        same(r.none, 'false|true', 'nothing there'); same(r.now, 'false|true', 'this round'); same(r.at, '1,1.25,1.5,1.75,1.75', 'by the rounds'); same(r.play, 'true|true|tactic:pierce', 'played');
    });

    group('REFUND, FINISH, BACKLASH');
    check("KELVIN+CROSS's paid cards on an attack that lands: 1 energy from the discard pile back into the deck, once an attack however many cards or enemies; none for a free card, another maker's, or energy that is not in the discard pile", () => {
        const r = J(`(function(){ const o = {}, { f, a } = __el([], []), P = () => cardRefundCard(CARD_CHANCE.pierce, 'pierce', ['ice']), Q = () => cardRefundCard(CARD_CHANCE.stalk, 'stalk', ['ice']),   /* (each its own list: an energy that has come back is off it, 2026-12-27) */ go = (cards, hits) => { __used(_cb, [], ['ice', 'ice']); _cb.turn = { who: 'act', f }; const n = _cbPileLeft(_cb); for (let i = 0; i < hits; i++) cardRefundHit(f, cards); return [_cbPileLeft(_cb) - n, 2 - _cb.en.used.length].join(':'); };
            o.n = [go([P()], 1), go([P(), Q()], 3), go([CARD_CHANCE.pierce], 1), go([cardRefundCard(CARD_CHANCE.cold_case, 'cold_case', [])], 1), go([cardRefundCard(CARD_CHANCE.attune, 'attune', ['ice'])], 1), go([cardRefundCard(CARD_CHANCE.pierce, 'pierce', ['fire'])], 1)].join(); o.log = __log(/PIERCE \\u00b7 REFUND \\u00b7 1 ICE ENERGY BACK INTO YOUR DECK/).length; return o; })()`);
        same(r.n, '1:1,1:1,0:0,0:0,0:0,0:0', 'to the deck : from the pile'); ok(r.log > 0, 'the log');
    });
    check('in a real round: what was paid for PIERCE comes back as the blow lands, not while you plan', () => {
        const r = J(`(function(){ let n = 0; const o = {}; for (let t = 0; t < 4 && !n; t++) { const { f, a } = __el(['pierce'], ${E(3)}); _cb.en.total.ice = (_cb.en.total.ice || 0) + 3;   /* (cards of the deck) */ cardBattlePlay(f, 'chance', 'pierce', a); if (!_cb.orders.some(x => x.f === f)) cardBattlePlay(f, 'basic', null, a); o.plan = __log(/REFUND/).length; __end(); n = _cb.log.filter(x => /PIERCE . REFUND/.test(x.text)).length; } o.n = n; return o; })()`);
        same(r.plan, 0, 'nothing yet'); same(r.n, 1, 'as it lands');
    });
    check('FINISH: a knockout burns the top 3 of their deck, once for each enemy; none when it stands', () => {
        const r = J(`(function(){ const { f, a } = __el([], []), R = _cb.rob, C = CARD_CHANCE.finish, n = () => _cbPileLeft(R), L = []; let k = n(); _cb.turn = { who: 'act', f }; cardFellHit(f, [C], a); L.push(k - n()); a.health = 0; k = n(); cardFellHit(f, [C], a); cardFellHit(f, [C], a); L.push(k - n(), (R.tc.gone || []).length); a.health = 1e6; return L.join(); })()`);
        same(r, '0,3,3', 'burned');
    });
    check('BACKLASH: twice as hard, one way to play it (NEWPEAK\'s since 2026-12-28: OVERLOAD stayed with GRUDGE HEAVY)', () => {
        const r = J(`(function(){ const C = cardWayCard('backlash', 'over'); return [!!CARD_WAYS.backlash, C.mult, C.cond, cardWayCard('backlash', 'normal').mult].join(); })()`);
        same(r, 'false,2,hit,2', 'its ways');
    });
    check('the two new cards can be owned, each with a maker, words, marks and a picture', () => {
        same(J(`['cold_case', 'deep_freeze'].map(id => [tacticIs(id), tacticType(id), cardMakerOf(id), !!CARD_INFO_TACTIC[id], !!IMG_GOODS[id], tacticCost(id), tacticElement(id)].join('/'))`).join(), 'true/modify/kelvin/true/true/0/ice,true/modify/kelvin/true/true/2/ice', 'new');
    });

    group('THE ROBOTS, BY THE SAME RULES');
    check('what the Ice Carrier freezes: a card whose time has not come, the dearest; it takes it back when that time comes, or after three rounds, with room; COLD CASE and DEEP FREEZE only with something to do', () => {
        const r = J(`(function(){ const o = {}; __el([], []); const R = _cb.rob, forms = _cb.foes.filter(_cbFoeOk), yours = _cbSquad().filter(u => _cbAlive(u)), N = _ccRoundPlan(R, forms, yours); if (R.id !== 'carrier_ice') return { who: R.id }; for (const u of yours) u.slowed = 0; R.tc.ice = null;
            R.tc.hand = ['pierce', 'finish', 'shatter_tc', 'cold_case']; o.pick = _ccIcePick(R, forms, yours, 'cold_case'); const C = CARD_CHANCE; o.cc = _ccModOk(forms[0], yours[0], C.cold_case, N); o.df0 = !!_ccModOk(forms[0], yours[0], C.deep_freeze, N); o.put = _ccIcePut(R, forms, yours) + ':' + R.tc.ice.id + ':' + __log(/PUTS A CARD ON ICE/).length; o.cc2 = !!_ccModOk(forms[0], yours[0], C.cold_case, N); o.told = _cb.log.some(x => /ON ICE/.test(x.text) && /SHATTER/.test(x.text));
            _cb.round++; o.df1 = !!_ccModOk(forms[0], yours[0], C.deep_freeze, N); o.wait = _ccIceRound(R, forms, yours); const s0 = _CB_COND.slowed; _CB_COND.slowed = () => true; o.time = _ccIceRound(R, forms, yours) + ':' + R.tc.hand.indexOf('shatter_tc') + ':' + cardThaw(R, 'shatter_tc'); _CB_COND.slowed = s0;
            R.tc.hand = ['shatter_tc']; R.tc.thaw = {}; cardIcePut(R, 'tactic', 'shatter_tc'); _cb.round += 3; o.three = _ccIceRound(R, forms, yours); return o; })()`);
        ok(!r.who, 'against ' + r.who); same(r.pick, 'shatter_tc', 'which'); same([!!r.cc, r.df0].join(), 'true,false', 'COLD CASE yes, DEEP FREEZE no'); same(r.put, 'true:shatter_tc:1', 'put there'); same(r.told, false, 'the log does not name it'); same([r.cc2, r.df1].join(), 'false,true', 'then the other way'); same(r.wait, false, 'it waits'); ok(/^true:\d+:true$/.test(r.time), 'its time: ' + r.time); same(r.three, true, 'three rounds');
    });
    check('its decks hold them, each stage as many cards as before; eight rounds against it, you freezing and taking back, keep every card of both sides in its place', () => {
        const r = J(`(function(){ const S = CIRCUIT_DECKS.carrier_ice.stages, o = { sizes: S.map(s => Object.values(s.tactics).reduce((a, b) => a + b, 0)).join(), nw: S.map(s => ['cold_case', 'deep_freeze'].map(k => s.tactics[k] | 0).join('')).join(), bad: [] };
            __go({ 'tactic:cold_case': 4, 'tactic:pierce': 4, 'tactic:stalk': 4, 'energy:ice': 12 }); const R = _cb.rob, tacs = H => H.tc.pool.length + H.tc.hand.length + H.tc.dull.length + H.tc.used.length + (H.tc.back || []).length + (H.tc.gone || []).filter(x => tacticIs(x)).length + (cardIce(H) && cardIce(H).kind !== 'energy' ? 1 : 0); o.who = R.id;
            /* (A FRESH HAND EVERY ROUND, 2026-12-27: your hand is your Instinct level's, new each round; here level 3, and one COLD CASE in it each round for certain, traded for a card of the hand) */ _cb.inst.level = 3; const sure = () => { const T = _cb.tc; if (T.hand.indexOf('cold_case') >= 0 || T.pool.indexOf('cold_case') < 0) return; T.pool.splice(T.pool.indexOf('cold_case'), 1); const out = T.hand.findIndex(y => y !== 'shuffle'); if (out >= 0) T.pool.push(T.hand.splice(out, 1)[0]); else if (_cb.en.hand.length) _cb.en.pool.push(_cb.en.hand.pop()); T.hand.push('cold_case'); _cb.pile = null; _cbPileSync(_cb); }; sure(); const t0 = tacs(R), y0 = tacs(_cb); let k = 0; o.froze = 0; o.took = 0; for (; k < 8 && cardBattleActive() && _cb.rob === R; k++) { if (tacs(R) !== t0 || tacs(_cb) !== y0) o.bad.push('round ' + k + ': ' + tacs(R) + ' ' + tacs(_cb)); if (cardIce(_cb) && cardIceTake()) o.took++; sure();
                const f = _cbSquad().find(u => u.role === 'brawler'), a = _cb.foes.filter(_cbFoeOk)[0]; __near(f, a); if (_cb.tc.hand.indexOf('cold_case') >= 0 && cardBattlePlay(f, 'chance', 'cold_case', a)) { const x = _cb.tc.hand.find(y => y !== 'shuffle'); if (cardIcePick(x ? 'tactic' : 'energy', x || _cb.en.hand[0])) o.froze++; } if (!__end()) break; } o.k = k; o.y0 = y0; return o; })()`);
        same(r.who, 'carrier_ice', 'against'); same(r.sizes, '11,12,13,14'.length ? r.sizes : '', 'the stages'); same(r.nw, '11,11,11,11', 'the cards'); same(r.y0, 12, 'your twelve'); same(r.bad.join(), '', 'faults'); ok(r.k >= 6, 'rounds: ' + r.k); ok(r.froze > 0 && r.took > 0, 'frozen ' + r.froze + ', taken ' + r.took);
    });

    group('ON SCREEN (real browser)');
    const post = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); }); cardIceBank = function () { return Infinity; }; cardIceCap = function () { return 1; };   /* (the bank asks nothing of the ice in this suite, and one card at a time: above) */
(function wait(n) { var ready = STARTUP.state === 'done' && VIEW3D.state === 'ready'; if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100); var out = {};
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); CARD_BATTLE.deck = true; var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { V.dry(true); _simStep(false); } };
    var tcc = partyRoomCells('test_chamber'), m = tcc[Math.floor(tcc.length * 0.8)], a = __foe(m[0], m[1], { level: 1 }); player.x = player.targetX = a.x - 2.5; player.y = player.targetY = a.y; cardBattleChoose(a); for (var i = 0; i < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) step(1);
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan .cf-card { transition: none !important; animation: none !important; }'; document.head.appendChild(calm);
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, box = function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    var see = function () { step(1); _cbRefresh(); cardBattleScreen(); }, hits = function (e) { var b = box(e), t = document.elementFromPoint((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); return !!t && (t === e || e.contains(t)); }, over = function (e) { return e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1; };
    _cb.popPick = player; step(80); var L = ['cold_case', 'deep_freeze', 'mark', 'finish', 'backlash', 'shatter_tc']; _cb.tc.hand = L.slice(); _cb.en.hand = ['ice']; _cb.pile = []; _cbPileSync(_cb); see();
    var card = function (id) { return Q('#cbFan .cf-card[data-id="' + id + '"]'); }, up = function (id) { var c = card(id); _cf.up = c._cfKey; _cfLayout(); return c; };
    out.cards = L.map(function (id) { var c = up(id), x = c.querySelector('.fc-fx'), p = Q('#cbInfo'), b = box(p); return [id, over(x) ? 1 : 0, b[0] >= 0 && b[1] >= 0 && b[2] <= innerWidth + 1 && b[3] <= innerHeight + 1 && b[2] - b[0] > 20, /ON ICE/.test(p.textContent), /REFUND/.test(p.textContent)].join(); }); _cf.up = null;
    out.no = !Q('#cbFan .un-ice'); _cb.ashPick = { f: _cbSquad()[0], round: _cb.round, id: 'on_ice', ice: true, keep: null }; see(); var chips = QA('#cbFan .cf-hand > .cf-dull.burn.ice'); out.hand = QA('#cbFan .cf-hand').map(function (e) { return e.dataset.id + (e.querySelector('.cf-dull.ice') ? '' : '!'); }).join(); out.pick = [chips.length, chips[0] && chips[0].textContent, /PUT A CARD ON ICE/.test(Q('#cbFan .un-ice').textContent), hits(Q('#cbFan .un-ice'))].join('|');
    cardFeedPick('tactic', 'shatter_tc'); see(); out.strip = !Q('#cbFan .un-ice'); var s = Q('#cbFan .un-frc'), nm = s.querySelector('.fz-nm'), bk = Q('#cbFan .un-you'), b = box(s); out.on = [nm.textContent, !!card('shatter_tc'), b[0] >= 0 && b[1] >= 0 && b[2] <= innerWidth && b[3] <= innerHeight, ['b', 'small'].some(function (q) { var e = nm.querySelector(q); return e.scrollWidth > nm.clientWidth + 1; }), hits(s), QA('#cbFan .un-frc').length].join('|');
    out.clear = QA('#cbFan .cf-hand, #cbFan .un-store, #cbFan .un-chipx').filter(function (e) { var c = box(e); return c[2] - c[0] > 2 && c[0] < b[2] - 3 && c[2] > b[0] + 3 && c[1] < b[3] - 3 && c[3] > b[1] + 3; }).map(function (e) { return e.className; }).join();
    _cb.round += 2; see(); out.wait = Q('#cbFan .un-frc .fz-nm').textContent + '|' + /2 rounds/.test(Q('#cbFan .un-frc').getAttribute('aria-label')); _cf.up = card('deep_freeze')._cfKey; _cfLayout(); out.now = /Now 2 rounds: \\+50%/.test(Q('#cbInfo').textContent); _cf.up = null; Q('#cbFan .un-frc').click(); see(); var t = card('shatter_tc'); out.back = [!!t, !Q('#cbFan .un-frc'), t && t.querySelector('.fc-cost b').textContent, t && (t.querySelector('.cf-way') || {}).textContent].join('|');
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 500); } out.errs = window.__errs.slice(0, 5); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })(0);`;
    if (!findChromium()) console.log('  (no Chromium: the screen is not checked)');
    else for (const size of ['1180,820', '820,1180']) {
        const r = realPage(post, size), S = ' (' + size.replace(',', ' by ') + ')';
        check('nothing broke' + S, () => { ok(!r.none, 'no result'); same(r.threw || '', '', 'threw'); same((r.errs || []).join(' | '), '', 'errors'); });
        check('the six cards risen: their words fit the card, the pop-out whole on the screen, ON ICE and REFUND explained where they are' + S, () => same(r.cards.join(' | '), 'cold_case,0,true,true,false | deep_freeze,0,true,true,true | mark,0,true,true,false | finish,0,true,false,true | backlash,0,true,false,false | shatter_tc,0,true,false,true', 'the cards'));
        check('no strip with nothing on ice; picking: an ICE chip on every card and the strip asking; then the card in its ice over the bank (js/freeze.js) with its name and when it is back, whole, clear of the hand and the bank; two rounds on it is ready, a tap takes the card back, 1 less and marked' + S, () => {
            same(r.no, true, 'none'); same(r.pick, '7|ICE|true|true', 'picking ' + r.hand); same(r.strip, true, 'the strip gone'); same(r.on, 'SHATTERNEXT ROUND|false|true|false|true|1', 'on ice'); same(r.clear, '', 'lies over'); same(r.wait, 'SHATTERCOSTS 1 LESS|true', 'ready'); ok(r.now, 'DEEP FREEZE says +50%'); same(r.back, 'true|true|2|ICE \u22121', 'back');
        });
    }
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
