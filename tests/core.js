// SAVE, WARRANTY AND THE CORE CARDS (the owner, 2026-12-26: "build Core"; docs/CARD-REDESIGN.md §6.6; js/cardburn.js): the first CORE card a round that cost energy puts 1 of it back into the deck; a motherwall guard card
// comes back when whoever it guarded took no damage; PUSHBACK, NEST EGG, BASTION, QUAKE and OPEN CIRCUIT; the Core Carrier plays by the same rules, its guard cards on its blocks.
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
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CIRCUIT_DECK88.on = false; /* (the robots on their own decks, whose cards this suite checks; what they play until the tournament: tests/deck88.js) */ CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* a battle of cards with the TOXIC CARRIER (or the robot __who names), yours a Brawler, a Mage and a Technician, everyone hard to fell; on your first round */
        globalThis.__go = (deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); if (deck) { deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i); } __fight(globalThis.__who || 'carrier_core'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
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

    group('SAVE');
    check('the first CORE card of a round that cost energy puts 1 of it back into the deck, once a round; not a free one, not another element\'s, not while you plan', () => {
        const r = J(`(function(){ const o = {}, go = L => { const { f } = __fresh(); _cb.tc.saveAt = 0; _cb.tc.saved = 0; const n = _cbPileLeft(_cb); for (const [id, p] of L) __pay(_cb, id, f, p); const el = cardSave(_cb), again = cardSave(_cb); return [el || '-', again || '-', _cbPileLeft(_cb) - n, _cb.en.used.length, _cb.tc.saved].join(':'); };
            o.one = go([['elem_block', ['core', 'fire']]]); o.two = go([['pushback', ['fire']], ['elem_block', ['core', 'core']]]); o.free = go([['brace', []]]); o.then = go([['brace', []], ['quake', ['core', 'core']]]); o.other = go([['pierce', ['ice']]]);
            { const { f } = __fresh(); _cb.tc.saveAt = 0; __pay(_cb, 'bastion', f, ['core', 'core', 'core']); cardSave(_cb); _cb.round++; __pay(_cb, 'pushback', f, ['core']); o.next = cardSave(_cb); } o.log = __log(/SAVE \u00b7 1 CORE ENERGY BACK INTO YOUR DECK/).length; return o; })()`);
        same(r.one, 'core:-:1:1:1', 'one'); same(r.two, 'fire:-:1:2:1', 'the first alone'); same(r.free, '-:-:0:0:0', 'free'); same(r.then, 'core:-:1:1:1', 'the first that cost'); same(r.other, '-:-:0:1:0', 'another element'); same(r.next, 'core', 'next round again'); ok(r.log > 0, 'the log');
    });
    check('in a real round: nothing comes back while you plan (UNDO finds its energy), 1 as END TURN is pressed', () => {
        const r = J(`(function(){ const o = {}, { f, a } = __el(['pushback'], ${E(3)}); for (const e of _cb.en.hand) _cb.en.total[e] = (_cb.en.total[e] || 0) + 1; o.did = cardBattlePlay(f, 'chance', 'pushback', a); o.plan = [__log(/SAVE/).length, _cb.en.used.length, !!cardSaveNext(_cb)].join(); __end(); o.after = __log(/^PUSHBACK . SAVE/).length + ':' + _cb.tc.saved; return o; })()`);
        same(r.did, true, 'played'); same(r.plan, '0,1,true', 'planning'); same(r.after, '1:1', 'saved');
    });

    group('WARRANTY');
    check('a motherwall guard card goes back into the deck as the round ends when whoever it guarded took no damage; stays in the discard pile when it did; which cards have it', () => {
        same(J(`Object.keys(CARD_CHANCE).filter(id => tacticIs(id) && cardIsWarranty(id)).sort()`).join(), 'bastion,blast_shield,brace,breaker_box,counter,cover,elem_block,gabion,heat_sink,hold_the_line,intercept,layered_steel,open_stance,perfect_block,pushback,shield_wall', 'the cards');
        const r = J(`(function(){ let logs = 0; const go = (id, hurt) => { const w = __fresh(); if (id === 'shield_wall') { __near(w.g, w.f); } const c = __pay(_cb, id, w.f, []), n = _cbPileLeft(_cb); if (id === 'intercept') cardStepped(w.f, w.g, 'intercept'); if (hurt) cardHurt(w[hurt]); cardWarrantyBack(_cb); logs += __log(/WARRANTY . PUSHBACK BACK INTO YOUR DECK/).length; return (_cbPileLeft(_cb) - n) + ':' + _cb.tc.used.length; };
            return { calm: go('pushback'), hurt: go('pushback', 'f'), other: go('pushback', 'g'), ally: go('intercept', 'g'), self: go('intercept', 'f'), team: go('hold_the_line', 'm'), frost: go('res_frosted_ground'), log: logs > 0 }; })()`);
        same([r.calm, r.hurt, r.other, r.ally, r.self, r.team, r.frost].join(), '1:0,0:1,1:0,0:1,1:0,0:1,0:1', 'back:left there'); ok(r.log, 'the log');
    });
    check('BRACE is looked at as its second round ends; a hit in either round keeps it in the pile', () => {
        const r = J(`(function(){ const go = at => { const { f } = __fresh(); __pay(_cb, 'brace', f, []); const L = []; if (at === 1) cardHurt(f); L.push(cardWarrantyBack(_cb)); _cb.round++; if (at === 2) cardHurt(f); L.push(cardWarrantyBack(_cb)); return L.join(':'); }; return [go(0), go(1), go(2)].join(); })()`);
        same(r, '0:1,0:0,0:0', 'no hit, the first round, the second');
    });
    check('damage counts when a hit lands, not poison; a hit a card stops altogether is none', () => {
        const r = J(`(function(){ const { f, a } = __fresh(), k = () => { const v = f._cbHurtK > 0; f._cbHurtK = 0; return v; }, L = []; applyDamage(f, 5, a, null, false, false, null); L.push(k()); applyDamage(f, 5, null, 'toxic'); L.push(k()); f._cbTeamShield = true; applyDamage(f, 5, a, null, false, false, null); L.push(k()); return L.join(); })()`);
        same(r, 'true,false,false', 'hit, poison, shielded');
    });
    check('a real round nobody hits it in: PUSHBACK home again, the card and the energy both', () => {
        const r = J(`(function(){ const { f, a } = __el(['pushback'], ${E(2)}); for (const e of _cb.en.hand) _cb.en.total[e] = (_cb.en.total[e] || 0) + 1; const ad = applyDamage; cardBattlePlay(f, 'chance', 'pushback', a); applyDamage = () => {}; try { __end(); } finally { applyDamage = ad; } return [__log(/^WARRANTY . PUSHBACK/).length, __log(/^PUSHBACK . SAVE/).length].join(); })()`);
        same(r, '1,1', 'both');
    });

    group('THE CARDS');
    check('PUSHBACK: the first enemy to hit its block is pushed 2 hexes, the next is not; the hit is halved as on any block', () => {
        const r = J(`(function(){ const { f, a } = __fresh(); _cbTcMarks(f, CARD_CHANCE.pushback, null); const p = cardBattlePush, L = []; cardBattlePush = (t, dx, dy, n) => { L.push((t === a) + ':' + n); }; try { cardBattleGuard(f, a, 10); cardBattleGuard(f, a, 10); } finally { cardBattlePush = p; } return [!!f._cbBlock, L.join()].join('|'); })()`);
        same(r, 'true|true:2', 'pushed once');
    });
    check('BASTION: each attacker SHREDDED and the top card of their deck burned once, two hits nothing', () => {
        const r = J(`(function(){ const { f, a } = __fresh(), R = _cb.rob; _cbTcMarks(f, CARD_CHANCE.bastion, null); const n = _cbPileLeft(R), L = [cardBattleGuard(f, a, 10), cardBattleGuard(f, a, 10), cardBattleGuard(f, a, 10)]; return L.concat(n - _cbPileLeft(R), a.defenseShredded > 0, tacticCost('bastion')).join(); })()`);
        same(r, '0,0,10,1,true,3', 'blows, burned, shredded, cost');
    });
    check('QUAKE: a quarter of its basic hit and no OVERLOAD (MOREWATT!\'s since 2026-12-28); NEST EGG, the same: +25% for each energy saved, +100% at most, the one this round saves counted while you plan', () => {
        const r = J(`(function(){ const o = {}; o.q = [CARD_CHANCE.quake.tide, cardWayCard('quake', 'over').tide].join(); const { f, a } = __fresh(), C = CARD_CHANCE.nest_egg, V = cardWayCard('nest_egg', 'over'); _cb.turn = { who: 'act', f }; o.at = [0, 1, 3, 9].map(n => { _cb.tc.saved = n; return __mult(_cbModsMerge([C], a, f).mult) + '/' + __mult(_cbModsMerge([V], a, f).mult); }).join();
            const w = __el(['nest_egg'], ${E(2)}); _cb.tc.saved = 1; const did = cardBattlePlay(w.f, 'chance', 'nest_egg', w.a); o.now = did + ':' + /\\+50% NOW/.test(_cb.say.text); return o; })()`);
        same(r.q, '0.25,0.25', 'QUAKE'); same(r.at, '1/1,1.25/1.25,1.75/1.75,2/2', 'NEST EGG'); same(r.now, 'true:true', 'played');
    });
    check('OPEN CIRCUIT: the first energy each side spent in the round goes back into its deck as the round ends; SAVE, REFUND and it never bring the same one back twice; nothing for energy given back', () => {
        const r = J(`(function(){ const k = _cbResKey, o = {}; try { _cbResKey = () => 'open_circuit'; const go = (paid, save, un) => { const { f } = __fresh(); _cb.tc.saveAt = 0; const c = __pay(_cb, 'pushback', f, paid); if (un) c.paid._un = true; const n = _cbPileLeft(_cb); if (save) cardSave(_cb); cardOpenBack(_cb); cardOpenBack(_cb); return (_cbPileLeft(_cb) - n) + ':' + _cb.en.used.length; };
            o.a = go(['core', 'core', 'fire'], false); o.b = go(['core'], true); o.c = go(['core', 'fire'], true); o.d = go(['core'], false, true); const R = _cb.rob, f = _cb.foes[0]; __fresh(); const n = _cbPileLeft(R); __pay(R, 'heavy_blow', f, ['core']); cardOpenBack(R); o.rob = _cbPileLeft(R) - n; } finally { _cbResKey = k; } return o; })()`);
        same(r.b, '1:0', 'one energy, once'); same(r.c, '2:0', 'two, both ways'); same(r.d, '0:1', 'given back'); same(r.rob, 1, 'the robot'); ok(/^[12]:/.test(r.a), r.a);
    });
    check('the two new cards can be owned, each with a maker, words, marks and a picture', () => {
        same(J(`['pushback', 'nest_egg'].map(id => [tacticIs(id), tacticType(id), cardMakerOf(id), !!CARD_INFO_TACTIC[id], !!IMG_GOODS[id], tacticCost(id), tacticElement(id)].join('/'))`).join(), 'true/modify/motherwall/true/true/1/core,true/modify/morewatt/true/true/2/core', 'new');
    });

    group('THE CORE CARRIER, BY THE SAME RULES');
    check('its guard cards: the dearest it can pay for with the free ones, on its block as it goes up; no paid one against Elemental blows alone; its marks seen and gone next round, BRACE\'s block kept one more', () => {
        const r = J(`(function(){ const o = {}; __el([], []); const R = _cb.rob, a = _cb.foes.filter(_cbFoeOk)[0], yours = _ccYours(); o.who = R.id; const T = _ccThreat, D = dmgFormType; R.en.hand = ['core', 'core', 'core']; R.tc.hand = ['brace', 'pushback', 'elem_block', 'bastion', 'heavy_blow'];
            try { _ccThreat = () => true; dmgFormType = () => 'crushing'; o.rich = _ccGuardPick(R, a, yours).join(); R.en.hand = ['core']; R.en.on.clear(); if (_cbStoreOf) _cbStoreOf(R).length = 0; o.poor = _ccGuardPick(R, a, yours).join(); dmgFormType = () => 'elemental'; o.el = _ccGuardPick(R, a, yours).join(); } finally { _ccThreat = T; dmgFormType = D; }
            a._cbBlock = true; R.plays.set(a, { mods: [], guards: ['pushback', 'brace'] }); circuitCardsBlock(a); o.on = [a._cbPushback, a._cbBraceUntil - _cb.round, fxEntries(a).map(e => e.id).filter(x => x === 'pushback' || x === 'brace').sort().join('+')].join(); _cb.round++; _cbFoeBlockClear(true); o.kept = [!!a._cbBlock, a._cbPushback].join(); _cb.round++; _cbFoeBlockClear(true); o.gone = !!a._cbBlock; return o; })()`);
        same(r.who, 'carrier_core', 'against'); same(r.rich, 'bastion,brace', 'three energy'); same(r.poor, 'pushback,brace', 'one'); same(r.el, 'brace', 'Elemental'); same(r.on, '2,1,brace+pushback', 'on it'); same(r.kept, 'true,0', 'next round'); same(r.gone, false, 'then down');
    });
    check('PUSHBACK, BASTION and WARRANTY on its forms do to you what yours do to it; INTERCEPT steps in for its friend, SHIELD WALL halves', () => {
        const r = J(`(function(){ const o = {}; __el([], []); const R = _cb.rob, F = _cb.foes.filter(_cbFoeOk), a = F[0], b = F[1], f = _cbSquad().find(u => u.role === 'brawler'); _cb.round += 5; _cbTcMarks(a, CARD_CHANCE.pushback, null); _cbTcMarks(a, CARD_CHANCE.bastion, null); const p = cardBattlePush, L = []; cardBattlePush = (t, x, y, n) => L.push((t === f) + ':' + n); const n = _cbPileLeft(_cb);
            try { o.blow = cardBattleGuard(a, f, 10); } finally { cardBattlePush = p; } o.push = L.join(); o.burn = n - _cbPileLeft(_cb); o.shred = f.defenseShredded > 0; b._cbIntercept = 9; o.step = [cardBattleCover(a, f) === b, cardBattleCover(a, f) === null].join(); R.tc.used = []; const c = __pay(R, 'pushback', a, []); cardWarrantyBack(R); o.back = R.tc.used.length; __pay(R, 'pushback', a, []); cardHurt(a); cardWarrantyBack(R); o.stay = R.tc.used.length; return o; })()`);
        same(JSON.stringify(r), JSON.stringify({ blow: 0, push: 'true:2', burn: 1, shred: true, step: 'true,true', back: 0, stay: 1 }), 'the same');
    });
    check('when it plays the rest: QUAKE with two of yours near, SHIELD WALL and INTERCEPT by a form that cannot strike, for a friend yours can come at; NEST EGG from +50% on', () => {
        const r = J(`(function(){ const o = {}; __el([], []); const R = _cb.rob, forms = _cb.foes.filter(_cbFoeOk), a = forms[0], yours = _ccYours(), N = _ccRoundPlan(R, forms, yours), T = _ccThreat, W = _ccWithin, H = _cbHexDist, go = (id, reach, near, ally) => { R.tc.hand = [id]; R.en.hand = ['core', 'core', 'core']; N.block.clear(); const play = { mods: [], act: null, paid: [] }; _ccWithin = () => yours.slice(0, near); _ccThreat = () => ally; _cbHexDist = () => 1; for (const b of forms) b.health = b === a ? 1e6 : 5e5; try { return _ccStand(R, N, a, play, reach, forms, yours, (i, w) => 1) + ':' + (play.act || '-') + ':' + (play.now || '-'); } finally { _ccWithin = W; _ccThreat = T; _cbHexDist = H; } };
            o.q = [go('quake', true, 1, true), go('quake', true, 2, true), go('quake', false, 1, true)].join(); o.w = [go('shield_wall', true, 0, true), go('shield_wall', false, 0, true), go('shield_wall', false, 0, false)].join(); o.i = go('intercept', false, 0, true);
            a._cbHalf = 0; R.plays.set(a, { mods: [], now: 'shield_wall', act: 'shield_wall' }); circuitCardsNow(); o.up = [a._cbHalf, circuitCardsSlot(a, yours[0], false)].join(); const E = CARD_CHANCE.nest_egg; R.tc.saveAt = 0; R.tc.saved = 0; o.egg0 = _ccMult(R, E) >= CIRCUIT_PLAN.eggAt; R.tc.saved = 1; o.egg1 = _ccMult(R, E) >= CIRCUIT_PLAN.eggAt; return o; })()`);
        same(r.q, 'false:-:-,true:quake:-,true:quake:-', 'QUAKE'); same(r.w, 'false:-:-,true:shield_wall:shield_wall,false:-:-', 'SHIELD WALL'); same(r.i, 'true:intercept:intercept', 'INTERCEPT'); same(r.up, '0.5,SHIELD WALL', 'its turn'); same([r.egg0, r.egg1].join(), 'false,true', 'NEST EGG');
    });
    check('its decks hold them, each stage as many cards as before; four fights of up to ten rounds, one at each stage (more, if chance kept its CORE cards from it), keep every card of both sides in its place, and it plays its CORE cards', () => {
        const r = J(`(function(){ const S = CIRCUIT_DECKS.carrier_core.stages, o = { sizes: S.map(s => Object.values(s.tactics).reduce((a, b) => a + b, 0)).join(), bad: [], k: 0, saved: 0, seen: {} }, D = __st;
            try { for (let n = 0; n < 4 || (n < 20 && !(o.saved > 0 && o.seen.pushback > 0 && o.seen.brace > 0)); n++) { const s = n % 4 + 1; __st = s;   /* (the hands and dice are by chance: about one set of four fights in ten never dealt it one of the three things looked for, 2026-12-27; then the stages are fought again, up to five times, every fight held to the same) */ __go({ 'tactic:pushback': 4, 'tactic:elem_block': 4, 'tactic:brace': 4, 'energy:core': 12 }); const R = _cb.rob; R.inst.level = Math.max(R.inst.level, 6); _cb.inst.level = Math.max(_cb.inst.level, 6);   /* (A FRESH HAND EVERY ROUND, 2026-12-27: a hand is its holder's Instinct level's each round; six here, both sides, near the seven it held before, so the cards are seen in ten rounds) */ const tacs = H => H.tc.pool.length + H.tc.hand.length + H.tc.dull.length + H.tc.used.length + (H.tc.back || []).length + (H.tc.gone || []).filter(x => tacticIs(x)).length, en = H => H.en.pool.length + H.en.hand.length + __on(H) + H.en.used.length + _cbStoreOf(H).length + (H.tc.gone || []).filter(x => !tacticIs(x)).length;
                const t0 = tacs(R), y0 = tacs(_cb), e0 = en(R), z0 = en(_cb); for (let k = 0; k < 10 && cardBattleActive() && _cb.rob === R; k++) { o.k++; if (tacs(R) !== t0 || tacs(_cb) !== y0 || en(R) < e0 || en(_cb) < z0) o.bad.push('stage ' + s + ' round ' + _cb.round + ': ' + [tacs(R) - t0, tacs(_cb) - y0, en(R) - e0, en(_cb) - z0].join(' '));
                    const f = _cbSquad().find(u => u.role === 'brawler'), a = _cb.foes.filter(_cbFoeOk)[0]; __near(f, a); for (const id of ['pushback', 'elem_block']) if (_cb.tc.hand.indexOf(id) >= 0 && cardBattlePlay(f, 'chance', id, a)) break; if (!__end()) break; } o.saved += R.tc.saved | 0; for (const p of R.played) o.seen[p.id] = (o.seen[p.id] || 0) + 1; } } finally { __st = D; } return o; })()`);
        same(r.sizes, '10,11,12,13', 'the stages'); same(r.bad.slice(0, 4).join(), '', 'faults'); ok(r.k >= 24, 'rounds: ' + r.k); ok(r.saved > 0, 'it saved ' + r.saved); ok(r.seen.pushback > 0 && r.seen.brace > 0, 'played ' + JSON.stringify(r.seen)); console.log('       ' + r.k + ' rounds, saved ' + r.saved + ', ' + JSON.stringify(r.seen));
    });

    group('ON SCREEN (real browser)');
    const post = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) { var ready = STARTUP.state === 'done' && VIEW3D.state === 'ready'; if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100); var out = {};
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); CARD_BATTLE.deck = true; var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { V.dry(true); _simStep(false); } };
    var tcc = partyRoomCells('test_chamber'), m = tcc[Math.floor(tcc.length * 0.8)], a = __foe(m[0], m[1], { level: 1 }); player.x = player.targetX = a.x - 2.5; player.y = player.targetY = a.y; cardBattleChoose(a); for (var i = 0; i < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) step(1);
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan .cf-card { transition: none !important; animation: none !important; }'; document.head.appendChild(calm);
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, box = function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    var see = function () { step(1); _cbRefresh(); cardBattleScreen(); }, hits = function (e) { var b = box(e), t = document.elementFromPoint((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); return !!t && (t === e || e.contains(t)); }, over = function (e) { return e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1; };
    _cb.popPick = player; step(80); var L = ['pushback', 'nest_egg', 'bastion', 'quake', 'brace', 'elem_block', 'res_open_circuit'];
    var card = function (id) { return Q('#cbFan .cf-card[data-id="' + id + '"]'); }, up = function (id) { var c = card(id); _cf.up = c._cfKey; _cfLayout(); return c; };
    out.cards = L.map(function (id) { _cb.tc.hand = [id]; _cb.en.hand = ['core']; _cb.pile = []; _cbPileSync(_cb); see(); var c = up(id), x = c.querySelector('.fc-fx'), p = Q('#cbInfo'), b = box(p), r = [id, over(x) ? 1 : 0, b[0] >= 0 && b[1] >= 0 && b[2] <= innerWidth + 1 && b[3] <= innerHeight + 1 && b[2] - b[0] > 20, /SAVE/.test(p.textContent), /WARRANTY/.test(p.textContent)].join(); _cf.up = null; return r; });
    _cb.tc.hand = ['nest_egg']; _cb.tc.saved = 3; _cbPileSync(_cb); see(); up('nest_egg'); out.now = /Now 3 saved: \\+75%/.test(Q('#cbInfo').textContent);
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 500); } out.errs = window.__errs.slice(0, 5); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })(0);`;
    if (!findChromium()) console.log('  (no Chromium: the screen is not checked)');
    else for (const size of ['1180,820', '820,1180']) {
        const r = realPage(post, size), S = ' (' + size.replace(',', ' by ') + ')';
        check('nothing broke' + S, () => { ok(!r.none, 'no result'); same(r.threw || '', '', 'threw'); same((r.errs || []).join(' | '), '', 'errors'); });
        check('the seven cards risen: their words fit the card, the pop-out whole on the screen, SAVE and WARRANTY explained where they are; NEST EGG says what it does now' + S, () => { same(r.cards.join(' | '), 'pushback,0,true,true,true | nest_egg,0,true,true,false | bastion,0,true,true,true | quake,0,true,true,false | brace,0,true,false,true | elem_block,0,true,true,true | res_open_circuit,0,true,true,false', 'the cards'); ok(r.now, 'three saved'); });
    }
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
