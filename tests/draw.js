// DRAW, MULTIPACK AND THE ELECTRIC CARDS (the owner, 2026-12-26: "build Electric"; docs/CARD-REDESIGN.md §6.4; js/cardburn.js): KINDLE, CAPACITOR, ATTUNE and LIVE FEED take the top cards of your deck into your hand, never more than it
// holds; the second MOREWATT! card of a round costs 1 less, a TEAM card too, and taking the first back charges it; JOLT burns their deck; CHAIN REACTION counts the round's cards; the Electric Carrier plays by the same rules.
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
    const bin = findChromium(); if (!bin) return null; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dr-')), file = path.join(dir, 'game.html'); let dom = '';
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

    run(`globalThis.__el = (tc, en, who) => { const r = __one(tc, en); r.f.element = 'electric'; r.g = _cbSquad().find(u => u.role === 'camper'); r.m = _cbSquad().find(u => u.role === 'sniper'); __near(r.g, r.a); __near(r.m, r.a); return r; };
        globalThis.__log = re => _cb.log.map(x => x.text).filter(t => re.test(t)); globalThis.__bank = L => { const S = _cbStoreOf(_cb); S.length = 0; for (const e of L) S.push(e); };`);
    const E = n => "['electric', 'electric', 'electric', 'electric', 'electric', 'electric'].slice(0, " + n + ')';

    group('DRAW');
    check('KINDLE: its element\'s energy on it and the top card of your deck in your hand, named in the log, for 10% of its health (the owner, 2027-01-02), refused when that would be its last; its turn; nothing taken back; every card of yours still counted', () => {
        const r = J(`(function(){ const { f } = __el(['kindle'], []); const top = __tops(_cb, 1)[0], n = _cbPileLeft(_cb), all = __all(_cb); const hp = f.health; f.health = f.maxHealth * 0.1; const low = [cardBattlePlay(f, 'chance', 'kindle', null), /NOT ENOUGH HEALTH/.test(_cb.say.text), f.health === f.maxHealth * 0.1, _cb.tc.hand.join()].join(); f.health = hp; const did = cardBattlePlay(f, 'chance', 'kindle', null), hand = _cb.tc.hand.concat(_cb.en.hand);
            return { a: [did, hand.join() === top, n - _cbPileLeft(_cb), _cb.acted.has(f), (_cb.en.on.get(f) || []).join(), __all(_cb) - all].join('|'), log: __log(/^KINDLE \u00b7 1 CARD DRAWN \u00b7 /).length, say: _cb.say.text, low, took: Math.round((hp - f.health) / f.maxHealth * 100), back: cardBattleTcRefund(f, 'kindle') }; })()`);
        same(r.low, 'false,true,true,kindle', 'on its last tenth: refused, said, the card kept'); same(r.took, 10, 'its price, a share of its health');
        same(r.a, 'true|true|1|true|electric|0', 'played'); same(r.log, 1, 'the log'); ok(/KINDLE \u00b7 \+1 ELECTRIC ENERGY \u00b7 1 CARD DRAWN.* \u00b7 \u221210% HEALTH$/.test(r.say), 'said: ' + r.say); same(r.back, false, 'it stays');
    });
    check('CAPACITOR: three cards, the top three in order, its next Secondary 1 less until it is used; more than the hand holds stays on the deck, and it is said; an empty deck gives what it has', () => {
        const r = J(`(function(){ const o = {}; let { f } = __el(['capacitor'], ['electric']); const L = __tops(_cb, 3), c0 = cardBattleCost(f, 'move'); o.a = [cardBattlePlay(f, 'chance', 'capacitor', null), _cb.tc.hand.concat(_cb.en.hand).sort().join() === L.slice().sort().join(), c0 - cardBattleCost(f, 'move')].join('|');
            f = __el(['capacitor', 'focus', 'seep', 'splash', 'rally'], ['electric', 'none']).f; const max = _cbHandMax(_cb), n = _cbPileLeft(_cb), room = max - 5; cardBattlePlay(f, 'chance', 'capacitor', null); o.full = [_cbPileHandN(_cb) === max, n - _cbPileLeft(_cb) === room, room < 3, /THE HAND IS FULL/.test(_cb.say.text)].join();
            f = __el(['capacitor'], ['electric']).f; _cb.tc.pool = ['focus']; _cb.en.pool = []; _cb.pile = []; _cbPileSync(_cb); cardBattlePlay(f, 'chance', 'capacitor', null); o.end = [_cb.tc.hand.join(), /1 DRAWN: THE DECK IS EMPTY/.test(_cb.say.text)].join(); return o; })()`);
        same(r.a, 'true|true|1', 'three'); same(r.full, 'true,true,true,true', 'no more than it holds'); same(r.end, 'focus,true', 'the last card');
    });
    check('ATTUNE: 1 card as the attack lands, once an attack however many it hits, none on a miss; LIVE FEED: 1 for each enemy, 3 at most, a second blow on the same one nothing more; both on one attack add', () => {
        const r = J(`(function(){ const o = {}, { f, a } = __el([], []), A = CARD_CHANCE.attune, L = CARD_CHANCE.live_feed, foes = [a, { id: 'x' }, { id: 'y' }, { id: 'z' }], go = (cards, hits) => { __set([], []); _cb.turn = { who: 'act', f }; const n = _cbPileLeft(_cb); for (const t of hits) cardDrawHit(f, cards, t); return n - _cbPileLeft(_cb); };
            o.n = [go([A], [a]), go([A], foes), go([A], []), go([L], foes.slice(0, 2)), go([L], foes), go([L], [a, a, a]), go([A, L], foes)].join(); __set([], []); const n = _cbPileLeft(_cb); __strike(f, a, [A]); o.hit = n - _cbPileLeft(_cb); return o; })()`);
        same(r.n, '1,1,0,2,3,1,4', 'the counts'); same(r.hit, 1, 'as a blow lands');
    });
    check('played on an attack for real: ATTUNE\'s card comes in the play-out, not while you plan, and can be taken back till then', () => {
        const r = J(`(function(){ const o = {}, { f, a } = __el(['attune'], ['electric', 'none']); const n = _cbPileLeft(_cb); o.plan = [cardBattlePlay(f, 'chance', 'attune', a), n - _cbPileLeft(_cb), cardBattleTcRefund(f, 'attune'), _cb.tc.hand.join(), _cb.en.hand.length].join('|'); f._cbSteady = true; /* (it draws if it hits: the hit made sure) */ cardBattlePlay(f, 'chance', 'attune', a); if (!_cb.orders.some(x => x.f === f)) cardBattlePlay(f, 'basic', null, a); __end(); o.drawn = __log(/^ATTUNE \u00b7 1 CARD DRAWN/).length; return o; })()`);
        same(r.plan, 'true|0|true|attune|2', 'planned and back'); same(r.drawn, 1, 'as it lands');
    });

    group('MULTIPACK');
    check('the second MOREWATT! card of the round costs 1 less, whoever plays it, and only the second; another maker\'s is no part of it; a card that is free is a card played; a new round starts over', () => {
        const r = J(`(function(){ const o = {}, { f, g, m, a } = __el(['sightline', 'attune', 'amped', 'live_feed', 'focus'], ${E(5)}); const c = (u, id) => cardBattleCost(u, 'chance', id); o.before = [c(f, 'attune'), c(g, 'chain_reaction')].join(); cardRoundAdd(_cb, 'focus', 0); o.other = c(g, 'attune'); cardBattlePlay(f, 'chance', 'attune', a); o.first = [c(g, 'amped'), c(g, 'chain_reaction'), c(f, 'focus')].join();
            const n = _cb.en.hand.length; o.second = [cardBattlePlay(g, 'chance', 'amped', a), n - _cb.en.hand.length, c(m, 'live_feed')].join(); _cb.round++; o.next = c(m, 'live_feed'); _cb.round--;
            const q = __el(['kindle'], []); cardBattlePlay(q.f, 'chance', 'kindle', null); o.free = c(q.g, 'attune'); return o; })()`);
        same(r.before, '1,2', 'the first at its price'); same(r.other, 1, "another maker's"); same(r.first, '0,1,1', 'the second'); same(r.second, 'true,0,1', 'played free; the third at its price'); same(r.next, 1, 'the next round'); same(r.free, 0, 'KINDLE counts');
    });
    check('the first taken back, the second is charged the 1 it was spared, and it comes back whole if it is taken back too; with nothing to pay it the first stays, and it is said', () => {
        const r = J(`(function(){ const o = {}; let { f, g, a } = __el(['attune', 'amped'], ${E(2)}); cardBattlePlay(f, 'chance', 'attune', a); cardBattlePlay(g, 'chance', 'amped', a); o.both = _cb.en.hand.length; o.back = [cardBattleTcRefund(f, 'attune'), _cb.en.hand.length, /AMPED NOW COSTS ITS FULL PRICE/.test(_cb.say.text), cardBattleCost(f, 'chance', 'attune')].join(); o.again = [cardBattleTcRefund(g, 'amped'), _cb.en.hand.length, _cb.tc.hand.slice().sort().join('+'), cardRound(_cb).length].join();
            ({ f, g, a } = __el(['sightline', 'kindle', 'amped'], [])); __bank([]); cardRoundAdd(_cb, 'attune', 0); const c = cardRound(_cb)[0]; o.p = cardBattlePlay(g, 'chance', 'amped', a); _cb.en.hand = []; __bank([]); o.owes = !!cardPackOwes(c); _cb.tcPlaced.push({ f, id: 'attune', C: CARD_CHANCE.attune, paid: [], rnd: c }); (f._cbMods = f._cbMods || []).push(CARD_CHANCE.attune); f._cbMod = null; o.no = [cardBattleTcRefund(f, 'attune'), _cb.say.text.split(' \u00b7 ').pop()].join('|'); return o; })()`);
        same(r.both, 1, 'one energy for the two'); same(r.back, 'true,1,true,0', 'charged'); same(r.again, 'true,2,amped+attune,0', 'whole again'); same(r.p, true, 'free'); same(r.owes, true, 'owed'); same(r.no, 'false|AMPED WAS 1 LESS WITH IT: NO ENERGY TO PAY IT BACK', 'it stays');
    });
    check('RESET and UNDO after two of them: every energy and both cards home, and the count of the round\'s cards at none', () => {
        const r = J(`(function(){ const o = []; for (const how of ['same', 'first', 'undo']) { const { f, g, a } = __el(['attune', 'amped'], ${E(3)}); cardBattlePlay(f, 'chance', 'attune', a); cardBattlePlay(how === 'same' ? f : g, 'chance', 'amped', a); if (how === 'undo') { for (let i = 0; i < 6 && cardBattleUndo(); i++); } else { cardBattleResetUnit(f); if (how === 'first') cardBattleResetUnit(g); } o.push([_cb.tc.hand.slice().sort().join('+'), _cb.en.hand.length, cardRound(_cb).length, _cb.tcPlaced.length].join()); } return o; })()`);
        same(r.join(' | '), 'amped+attune,3,0,0 | amped+attune,3,0,0 | amped+attune,3,0,0', 'home');
    });
    check('a TEAM card of MOREWATT!\'s is one of them: OVERCLOCK after an Electric card costs nothing', () => {
        const r = J(`(function(){ const { f, a } = __el(['attune', 'overclock'], ['electric']); const c0 = cardTeamCost(_cb, 'overclock'); cardBattlePlay(f, 'chance', 'attune', a); const w = _cbTeamWhy('overclock'); return [c0, cardTeamCost(_cb, 'overclock'), _cb.en.hand.length, w || 'ok', cardBattleTeam('overclock'), _cb.tc.used.indexOf('overclock') >= 0].join('|'); })()`);
        same(r, '1|0|0|ok|true|true', 'free');
    });

    group('JOLT AND CHAIN REACTION');
    check('JOLT: 3 energy; every enemy within 2 hexes GLITCHED, the top card of their deck burned for each one caught', () => {
        const r = J(`(function(){ const { f, a } = __el(['static_field'], ${E(3)}), R = _cb.rob, near = _cb.foes.filter(e => _cbFoeOk(e) && _cbHexDist(f, e) <= 2).length, n = _cbPileLeft(R), c = cardBattleCost(f, 'chance', 'static_field'), did = cardBattlePlay(f, 'chance', 'static_field', null); return { a: [did, c, a.glitched > 0, n - _cbPileLeft(R) === near, (R.tc.gone || []).length === near, near > 0].join(), say: _cb.say.text }; })()`);
        same(r.a, 'true,3,true,true,true,true', 'played'); ok(/GLITCHED \u00b7 \d+ CARDS? BURNED/.test(r.say), r.say);
    });
    check('CHAIN REACTION: +20% for each other tactic card you play this round, +80% at most, those played after it too; a robot\'s counts its own', () => {
        const r = J(`(function(){ const o = {}, { f, a } = __el(['chain_reaction'], ${E(2)}), R = _cb.rob, C = CARD_CHANCE.chain_reaction, at = () => __mult(_cbModsMerge([C], a, f).mult); o.play = cardBattlePlay(f, 'chance', 'chain_reaction', a); const L = [at()]; for (let i = 0; i < 6; i++) { cardRoundAdd(_cb, 'focus', 0); L.push(at()); } o.at = L.join(); cardRoundAdd(R, 'splash', 0); o.its = __mult(_ccMult(R, C)); cardRoundAdd(R, 'chain_reaction', 0); o.lands = __mult(_cbModsMerge([C], f, a).mult); return o; })()`);
        same(r.play, true, 'played'); same(r.at, '1,1.2,1.4,1.6,1.8,1.8,1.8', 'the counts'); same(r.its, 1.2, 'a robot planning it'); same(r.lands, 1.2, 'as it lands');
    });
    check('AFFINITY is out of the game, a save\'s copies paid back in shards; the two new cards can be owned, each with a maker, words and a picture; every Electric card but SIGHTLINE and CALIBRATE is MOREWATT!\'s', () => {
        same(J(`[!CARD_CHANCE.affinity, TACTIC_CUT.affinity, tacticIs('affinity')]`).join(), 'true,unrefined,false', 'cut');
        same(J(`['live_feed', 'chain_reaction'].map(id => [tacticIs(id), tacticType(id), cardMakerOf(id), !!CARD_INFO_TACTIC[id], !!IMG_GOODS[id], tacticCost(id), tacticElement(id)].join('/'))`).join(), 'true/modify/morewatt/true/true/1/electric,true/modify/morewatt/true/true/2/electric', 'new');
        same(J(`Object.keys(CARD_CHANCE).filter(k => CARD_CHANCE[k].el === 'electric' && !cardIsPack(k))`).join(), 'sightline,calibrate', 'the others (KELVIN+CROSS\'s)');
    });

    group('THE ROBOTS, BY THE SAME RULES');
    check('the Electric Carrier: CAPACITOR and KINDLE as the turn of a form that only holds, drawn as its slot comes; its second MOREWATT! card 1 less; CHAIN REACTION last and never alone; LIVE FEED for two or more of yours', () => {
        const r = J(`(function(){ const o = {}; globalThis.__who = 'carrier_electric'; try { const { f, a } = __one([], []); const R = _cb.rob; if (!R || R.id !== 'carrier_electric') return { who: R && R.id };
            const plan = (tc, en, far) => { R.tc.hand = tc.slice(); R.en.hand = Array(en).fill('electric'); R.en.on.clear(); try { _cbStoreOf(R).length = 0; } catch (e) {} R.tc.pool = Array(9).fill('amped'); R.en.pool = Array(9).fill('electric'); R.pile = []; _cbPileSync(R); R.plays = new Map(); R.tc.rnd = null; const C0 = _cbCanHit; if (far) _cbCanHit = (x, t, k) => _cb.foes.indexOf(x) >= 0 ? false : C0(x, t, k); try { _ccPlan(); } finally { _cbCanHit = C0; } return [...R.plays]; };
            const acts = P => P.map(([x, p]) => p.act || ((p.mods || []).length ? (p.mods || []).map(C => C.id || C.name).join('+') : '')).filter(Boolean).join();
            o.gather = acts(plan(['capacitor', 'kindle'], 2, true)); const by = [...R.plays].find(([x, p]) => p.act === 'capacitor'); if (by) { const n = _cbPileLeft(R); o.slot = [circuitCardsSlot(by[0], f, false), n - _cbPileLeft(R), by[0]._cbCap, __log(/DRAWS 3 CARDS/).length].join(); }
            const S = _cb.foes.filter(_cbFoeOk)[0]; R.tc.rnd = null; o.pack = [_ccCost(S, 'attune')]; cardRoundAdd(R, 'amped', 0); o.pack.push(_ccCost(S, 'attune'), _ccCost(S, 'chain_reaction')); o.pack = o.pack.join(); } finally { delete globalThis.__who; } return o; })()`);
        ok(!r.who, 'against ' + r.who); ok(/capacitor/.test(r.gather), 'gathers: ' + r.gather); same(r.slot, 'CAPACITOR,3,1,1', 'drawn'); same(r.pack, '1,0,1', 'MULTIPACK');
    });
    check('its decks hold them, each stage as many cards as before, no JOLT; eight rounds against it keep every card of both sides in its place', () => {
        const r = J(`(function(){ const S = CIRCUIT_DECKS.carrier_electric.stages, o = { sizes: S.map(s => Object.values(s.tactics).reduce((a, b) => a + b, 0)).join(), nw: S.map(s => ['capacitor', 'chain_reaction', 'kindle', 'live_feed', 'static_field'].map(k => s.tactics[k] | 0).join('')).join(), bad: [], played: {} }; globalThis.__who = 'carrier_electric'; try { __go({ 'tactic:kindle': 3, 'tactic:capacitor': 3, 'tactic:attune': 3, 'tactic:amped': 3, 'energy:electric': 8 });
            const R = _cb.rob, H0 = _cb.tc; if (!H0.hand.some(x => x === 'kindle' || x === 'capacitor')) { const i = H0.pool.indexOf('kindle'); if (H0.hand.length) { const x = H0.hand[0]; H0.hand[0] = H0.pool[i]; H0.pool[i] = x; } else H0.hand.push(H0.pool.splice(i, 1)[0]); }   /* (one to draw with, whatever was dealt) */
            const tacs = H => H.tc.pool.length + H.tc.hand.length + H.tc.dull.length + H.tc.used.length + (H.tc.back || []).length + (H.tc.gone || []).filter(x => tacticIs(x)).length; o.who = R.id; const t0 = tacs(R), y0 = tacs(_cb); let k = 0; o.drew = 0; for (; k < 8 && cardBattleActive() && _cb.rob === R; k++) { if (tacs(R) !== t0 || tacs(_cb) !== y0) o.bad.push('round ' + k + ': ' + tacs(R) + ' ' + tacs(_cb));
                const f = _cbSquad().find(u => u.role === 'camper'); for (const id of ['capacitor', 'kindle']) if (_cb.tc.hand.indexOf(id) >= 0 && cardBattlePlay(f, 'chance', id, null)) { o.drew++; break; } if (!__end()) break; } o.k = k; o.y0 = y0; return o; } finally { delete globalThis.__who; } })()`);
        same(r.who, 'carrier_electric', 'against'); same(r.sizes, '10,11,12,13', 'the stages'); same(r.nw, '11000,11000,11100,11110', 'the cards'); same(r.y0, 12, 'your twelve'); same(r.bad.join(), '', 'faults'); ok(r.k >= 6, 'rounds: ' + r.k); ok(r.drew > 0, 'none drawn');
    });

    group('ON SCREEN (real browser)');
    const post = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) { var ready = STARTUP.state === 'done' && VIEW3D.state === 'ready'; if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100); var out = {};
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); CARD_BATTLE.deck = true; var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { V.dry(true); _simStep(false); } };
    var tcc = partyRoomCells('test_chamber'), m = tcc[Math.floor(tcc.length * 0.8)], a = __foe(m[0], m[1], { level: 1 }); player.x = player.targetX = a.x - 2.5; player.y = player.targetY = a.y; cardBattleChoose(a); for (var i = 0; i < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) step(1);
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan .cf-card { transition: none !important; animation: none !important; }'; document.head.appendChild(calm);
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, box = function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    var see = function () { step(1); _cbRefresh(); cardBattleScreen(); }, hits = function (e) { var b = box(e), t = document.elementFromPoint((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); return !!t && (t === e || e.contains(t)); };
    _cb.popPick = player; step(80); _cb.tc.hand = ['kindle', 'capacitor', 'attune', 'static_field', 'live_feed', 'chain_reaction']; _cb.en.hand = ['electric']; _cb.pile = []; _cbPileSync(_cb); see();
    var card = function (id) { return Q('#cbFan .cf-card[data-id="' + id + '"]'); }, up = function (id) { var c = card(id); _cf.up = c._cfKey; _cfLayout(); return c; }, over = function (e) { return e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1; };
    out.cards = ['kindle', 'capacitor', 'attune', 'static_field', 'live_feed', 'chain_reaction'].map(function (id) { var c = up(id), x = c.querySelector('.fc-fx'), p = Q('#cbInfo'), b = box(p), k = [].map.call(x.querySelectorAll('k'), function (e) { return e.textContent; }).join('+'); return [id, over(x) ? 1 : 0, k, b[0] >= 0 && b[1] >= 0 && b[2] <= innerWidth + 1 && b[3] <= innerHeight + 1 && b[2] - b[0] > 20, /MULTIPACK/.test(p.textContent)].join(); });
    var gem = function (id) { var g = card(id).querySelector('.fc-cost b'); return g ? g.textContent : '-'; }; out.calm = ['attune', 'chain_reaction'].map(gem).join() + ':' + QA('#cbFan .cf-way-pack').length; cardRoundAdd(_cb, 'amped', 0); see(); out.second = ['attune', 'chain_reaction', 'static_field'].map(gem).join() + ':' + QA('#cbFan .cf-way-pack').length + ':' + (card('attune').querySelector('.cf-way') || {}).textContent;
    out.foot = /1 of the 2 must be/.test(card('static_field').textContent);
    up('attune'); out.now = /this one is your 2nd this round/.test(Q('#cbInfo').textContent); up('chain_reaction'); out.chain = /Now 1 card: \\+20%/.test(Q('#cbInfo').textContent);
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 500); } out.errs = window.__errs.slice(0, 5); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })(0);`;
    if (!findChromium()) console.log('  (no Chromium: the screen is not checked)');
    else for (const size of ['1180,820', '820,1180']) {
        const r = realPage(post, size), S = ' (' + size.replace(',', ' by ') + ')';
        check('nothing broke' + S, () => { ok(!r.none, 'no result'); same(r.threw || '', '', 'threw'); same((r.errs || []).join(' | '), '', 'errors'); });
        check('the six cards risen: their words fit the card, DRAW and BURN coloured, the pop-out whole on the screen and MULTIPACK explained in it; once a MOREWATT! card is played, the others wear MULTIPACK −1 and the lower price, and the pop-outs say so' + S, () => {
            same(r.cards.join(' | '), 'kindle,0,DRAW,true,true | capacitor,0,DRAW,true,true | attune,0,BLOCK+DRAW,true,true | static_field,0,GLITCHED+BURN,true,true | live_feed,0,DRAW,true,true | chain_reaction,0,,true,true', 'the cards');
            same(r.calm, '1,2:0', 'the first at its price'); same(r.second, 'FREE,1,2:5:MULTIPACK \u22121', 'the second'); ok(r.foot, "JOLT's foot: 1 of the 2"); ok(r.now, 'ATTUNE\'s pop-out'); ok(r.chain, "CHAIN REACTION's");
        });
    }
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
