// METAL'S NINE CARDS, FORGE AND THE PLATES (the owner, 2026-12-28, card by card, then "METAL CARDS: build them now"; docs/CARD-REDESIGN.md §6.11; js/forge.js): what a PLATE does, HAMMERED IN's pick, LAYERED STEEL,
// BATTERING RAM, SHRAPNEL, PRECISION CUT, BLOOD THINNER, IRON SUPPLEMENT, HAND-ME-DOWN, ASSEMBLY LINE; the robots by the same rules; out of the packs and the shop till METAL is found.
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
        globalThis.__say = () => _cb.say.text;`);

    run(`globalThis.__rock = (tc, en, oldEn, oldTc) => { const w = __earth(tc || [], en || ['rock', 'rock', 'rock', 'rock'], oldEn || [], oldTc || []); w.f.element = 'rock'; for (const e of ['rock', 'fire', 'water', 'ground', 'ice']) for (const H of [_cb, _cb.rob]) H.en.total[e] = 60; for (const e of ELEMENTS.map(x => x.id).concat('neutral')) _cb.en.total[e] = 60; w.f.power = 1000; return w; };
        globalThis.__rep = (x, n) => Array.from({ length: n }, () => x);
        globalThis.__none = H => { H.en.pool = []; H.tc.pool = []; H.pile = []; H.tc.picks = []; H.tc.digs = []; };`);

    run(`globalThis.__hit = (t, s, D) => { const h = t.health; applyDamage(t, 1000, s, null, false, false, D || DMG_HIT_SMASH); return h - t.health; };
        globalThis.__guard = (id, tc, en) => { const w = __rock([id].concat(tc || []), en || ['fire', 'fire', 'fire'], ['fire', 'fire', 'water', 'water'], ['jab', 'jab', 'finish']); w.F = _cb.foes.filter(_cbFoeOk); w.f.health = w.f.maxHealth = 1e6; for (const e of w.F) { e.burning = 0; e.poisoned = 0; e.toxicWeakened = 0; } return w; };
        globalThis.__rnd = CARD_BATTLE.deal.rnd;`);

    run(`globalThis.__metal = (tc, plates, who) => { const w = __rock(tc || [], ['metal', 'metal', 'metal', 'metal', 'metal'], [], []); w.f.element = 'metal'; for (const H of [_cb, _cb.rob]) { H.en.total.metal = 60; H.en.plates = null; } w.F = _cb.foes.filter(_cbFoeOk); for (const u of _cbSquad().concat(w.F)) { u.burning = u.poisoned = u.toxicWeakened = u.bleeding = 0; u.health = u.maxHealth = 1e6; } for (let i = 0; i < (plates || 0); i++) forgeAdd(who || w.f, ['jab', 'poke', 'steady', 'snack', 'shove'][i % 5]); _cbRefresh(); return w; };
        globalThis.__play = (f, id, on) => cardBattlePlay(f, 'chance', id, on || null) + ':' + __say();`);

    group('PLATES');
    check('each PLATE takes 8% off a hit, 40% with five, no sixth; every hit alike; with a BLOCK, both; nothing off a fixed amount', () => {
        const r = J(`(function(){ const o = {}; const w = __metal(); const base = __hit(w.f, w.F[0]), el = __hit(w.f, w.F[0], { type: 'elemental', element: 'fire' }); const p = D => { const b = D ? el : base; return Math.round(__hit(w.f, w.F[0], D) / b * 100); }; o.n = [0, 1, 2, 3, 4, 5].map(n => { w.f._cbBlock = false; const x = n ? forgeAdd(w.f, 'jab') && 0 : 0; return p(); }).join(); o.six = forgeAdd(w.f, 'jab') + ':' + forgeN(w.f); o.el = p({ type: 'elemental', element: 'fire' }); w.f._cbBlock = { half: 0.5 }; o.block = p(); w.f._cbBlock = false; const h = w.f.health; o.mark = _cbStateWords(w.f); return o; })()`);
        same(r.n, '100,92,84,76,68,60', 'by how many'); same(r.six, 'false:5', 'a sixth'); same(r.el, 60, 'an Elemental hit'); same(r.block, 30, 'with a block'); ok(/5 PLATES, 40% LESS DAMAGE/.test(r.mark), r.mark);
    });
    check('they are gone with nobody but their follower: knocked out, they go to its side\'s discard pile, yours and a robot\'s', () => {
        const r = J(`(function(){ const o = {}; const w = __metal([], 2); forgeAdd(w.F[0], 'finish'); _cb.tc.used = []; _cb.rob.tc.used = []; forgeSweep(); o.a = _cb.tc.used.length + ':' + forgeN(w.f); w.f.dead = true; w.F[0].dead = true; forgeSweep(); o.b = _cb.tc.used.join() + ':' + _cb.rob.tc.used.join() + ':' + forgeN(w.f) + forgeN(w.F[0]); w.f.dead = w.F[0].dead = false; o.l = __log(/PLATES TO YOUR DISCARD PILE/).length; __metal(); o.next = forgeN(_cbSquad()[0]); return o; })()`);
        same(r.a, '0:2', 'standing'); same(r.b, 'jab,poke:finish:00', 'down'); same(r.l, 1, 'the log'); same(r.next, 0, 'the next battle');
    });

    group('YOUR NINE');
    check('HAMMERED IN: two tactic cards picked, no energy; a tap on one picked puts it back; its turn; one with only one other, or with four on it; none: refused; put away, nothing spent', () => {
        const r = J(`(function(){ const o = {}; let w = __metal(['hammered_in', 'jab', 'poke', 'finish']); o.ask = __play(w.f, 'hammered_in'); o.en = forgePick('energy', 'metal') + ':' + __say(); cardBattleDull('tactic', 'jab'); o.one = _cb.ashPick.got.join() + forgeN(w.f); cardBattleDull('tactic', 'jab'); o.off = _cb.ashPick.got.join(); cardBattleDull('tactic', 'jab'); cardBattleDull('tactic', 'poke'); o.on = [forgePlates(w.f).join('/'), _cb.tc.hand.join('/'), _cb.tc.used.join('/'), !!_cb.ashPick, _cb.acted.has(w.f)].join(); o.say = __say();
            w = __metal(['hammered_in', 'jab']); __play(w.f, 'hammered_in'); cardBattleDull('tactic', 'jab'); o.single = forgePlates(w.f).join(); w = __metal(['hammered_in', 'jab', 'poke'], 4); __play(w.f, 'hammered_in'); cardBattleDull('tactic', 'poke'); o.four = forgeN(w.f) + _cb.tc.hand.join(); w = __metal(['hammered_in', 'jab'], 5); o.five = __play(w.f, 'hammered_in');
            w = __metal(['hammered_in']); o.none = __play(w.f, 'hammered_in'); w = __metal(['hammered_in', 'jab', 'poke']); const c = __cnt(); __play(w.f, 'hammered_in'); cardBattleDull('tactic', 'jab'); cardBattleDull('tactic', 'hammered_in'); o.away = __cnt() === c && !_cb.ashPick;
            w = __metal(['hammered_in', 'jab', 'jab']); __play(w.f, 'hammered_in'); cardBattleDull('tactic', 'jab'); cardBattleDull('tactic', 'jab'); o.same = forgePlates(w.f).join(); return o; })()`);
        ok(/^true:.*TAP FORGE ON 2 TACTIC CARDS/.test(r.ask), r.ask); ok(/^false:.*TACTIC CARDS ONLY/.test(r.en), r.en); same(r.one, 'jab0', 'one picked'); same(r.off, '', 'put back'); same(r.on, 'jab/poke,finish,hammered_in,false,true', 'forged'); ok(/2 PLATES, 16% LESS DAMAGE \u00b7 JAB, POKE HAMMERED ON/.test(r.say), r.say); same(r.single, 'jab', 'the only one'); same(r.four, '5jab', 'room for one'); ok(/^false:.*5 PLATES IS THE MOST/.test(r.five), r.five); ok(/^false:.*NO OTHER TACTIC CARD TO FORGE/.test(r.none), r.none); ok(r.away, 'put away'); same(r.same, 'jab,jab', 'two of the same');
    });
    check('LAYERED STEEL: each hit on its block FORGES the next tactic card of the deck, two at most, the hand untouched; the hit itself not softened by it; an Elemental hit does not; taken back; gone with the round', () => {
        const r = J(`(function(){ const o = {}; let w = __metal(['layered_steel', 'finish']); _cb.tc.pool = ['jab', 'poke', 'snack']; _cb.en.pool = ['fire']; _cb.pile = ['t', 't', 't', 'e']; w.f._cbBlock = { half: 0.5 }; const plain = __hit(w.f, w.F[0]); w.f._cbBlock = false; o.p = __play(w.f, 'layered_steel'); o.word = /LAYERED STEEL/.test(_cbStateWords(w.f)); o.el = (__hit(w.f, w.F[0], { type: 'elemental', element: 'fire' }), forgeN(w.f)); const a = __hit(w.f, w.F[0]); o.first = Math.round(a / plain * 100); __hit(w.f, w.F[1]); __hit(w.f, w.F[0]); o.on = [forgePlates(w.f).join('/'), _cb.tc.hand.join('/'), _cb.tc.pool.join('/'), _cb.pile.join('')].join(); _cbBlockClear(true); o.clear = !w.f._cbLayered && forgeN(w.f);
            w = __metal(['layered_steel']); const c = __cnt(); __play(w.f, 'layered_steel'); o.back = cardBattleUndo() && __cnt() === c && !w.f._cbLayered; w = __metal(['layered_steel']); _cb.tc.pool = []; _cb.pile = _cb.pile.filter(k => k === 'e'); __play(w.f, 'layered_steel'); __hit(w.f, w.F[0]); o.empty = forgeN(w.f) + ':' + w.f._cbLayered; return o; })()`);
        ok(/^true/.test(r.p), r.p); ok(r.word, 'on its plate'); same(r.el, 0, 'Elemental'); same(r.first, 100, 'the first hit'); same(r.on, 'snack/poke,finish,jab,te', 'two off the top'); same(r.clear, 2, 'the PLATES stay'); ok(r.back, 'taken back'); same(r.empty, '0:2', 'no deck');
    });
    check('BATTERING RAM: 15% a PLATE, 75% with five, kept; OVERLOADED 20% to 100%; a STACKER; its count shown', () => {
        const r = J(`(function(){ const o = {}; const C = CARD_CHANCE.battering_ram, V = cardWayCard('battering_ram', 'over'); const m = (n, c) => { const w = __metal([], n); const x = __mult(__strike(w.f, w.a, c)); return x + (forgeN(w.f) === n ? '' : '!'); }; o.m = [m(0, C), m(1, C), m(3, C), m(5, C), m(2, V), m(5, V)].join(); const w = __metal(['battering_ram'], 3); o.s = tacticStacker('battering_ram') + ':' + /PLATE on the follower/.test(cardStackHTML('battering_ram', '')); o.p = cardBattlePlay(w.f, 'chance', 'battering_ram', w.a) + ':' + __say(); return o; })()`);
        same(r.m, '1,1.15,1.45,1.75,1.4,2', 'by how many'); same(r.s, 'true:true', 'a STACKER'); ok(/^true:.*\+45% NOW/.test(r.p), r.p);
    });
    check('SHRAPNEL: its PLATES to the discard pile, a quarter of a basic hit each on every enemy within 2 hexes, BLEEDING, a card of their deck BURNED for each; none on it, or nobody near: refused; OVERLOADED 35%', () => {
        const r = J(`(function(){ const o = {}; const go = (n, way) => { const w = __metal(['shrapnel'], n); w.F.forEach((e, i) => __at(e, w.f, i < 2 ? i + 1 : 5)); if (way) { _cb.tc.way = { shrapnel: way }; } const D = _cbPileLeft(_cb.rob), h = w.F.map(e => e.health); const p = __play(w.f, 'shrapnel'); return { p, h: w.F.map((e, i) => Math.round(h[i] - e.health)), b: w.F.map(e => e.bleeding > 0).join('/'), d: D - _cbPileLeft(_cb.rob), n: forgeN(w.f), used: _cb.tc.used.filter(x => x !== 'shrapnel').join('/'), t: _cb.acted.has(w.f) }; }; o.a = go(4); o.b = go(2); o.v = go(2, 'over'); const w = __metal(['shrapnel']); o.none = __play(w.f, 'shrapnel'); const v = __metal(['shrapnel'], 2); v.F.forEach(e => __at(e, v.f, 5)); o.far = __play(v.f, 'shrapnel'); return o; })()`);
        ok(/^true:.*4 PLATES THROWN \u00b7 2 ENEMIES HIT \u00b7 2 CARDS BURNED/.test(r.a.p), r.a.p); same([r.a.b, r.a.d, r.a.n, r.a.used, r.a.t].join(), 'true/true/false,2,0,jab/poke/steady/snack,true', 'what it did'); ok(r.a.h[0] > 0 && r.a.h[2] === 0, r.a.h.join()); same(Math.round(r.a.h[0] / r.b.h[0] * 10), 20, 'twice the PLATES'); same(Math.round(r.v.h[0] / r.b.h[0] * 10), 14, 'OVERLOADED'); ok(/NO PLATES ON IT/.test(r.none), r.none); ok(/NO ENEMY WITHIN 2 HEXES/.test(r.far), r.far);
    });
    check('PRECISION CUT: every enemy its attack hits BLEEDS 3 turns, on a Secondary too; BLOOD THINNER: 2 turns longer on every one BLEEDING, nobody else; nobody BLEEDING: refused', () => {
        const r = J(`(function(){ const o = {}; const w = __metal(['blood_thinner']); w.f.role = 'sniper'; __strikeHit(w.f, w.F[0], CARD_CHANCE.precision_cut); __strikeHit(w.f, w.F[1], CARD_CHANCE.precision_cut); o.b = w.F.map(e => e.bleeding / _cbTurnFrames(1)).join(); o.p = __play(w.f, 'blood_thinner'); o.l = w.F.map(e => e.bleeding / _cbTurnFrames(1)).join(); const v = __metal(['blood_thinner']); o.no = __play(v.f, 'blood_thinner'); v.f.role = 'brawler'; return o; })()`.replace(/__strikeHit\(([^,]+), ([^,]+), ([^)]+)\)/g, '(_cb.turn = { who: "act", f: $1, kind: "basic" }, _cbModHit($1, $2, _cbModsMerge([$3], $2, $1), 10), _cb.turn = { who: "you" })'));
        same(r.b, '3,3,0', 'BLEEDING'); ok(/^true:.*2 ENEMIES BLEED 2 TURNS LONGER/.test(r.p), r.p); same(r.l, '5,5,0', 'longer'); ok(/^false:.*NO ENEMY IS BLEEDING/.test(r.no), r.no);
    });
    check('IRON SUPPLEMENT: its oldest PLATE to the discard pile, 30% of its health back; none on it, or not hurt: refused', () => {
        const r = J(`(function(){ const o = {}; let w = __metal(['iron_supplement'], 2); o.full = __play(w.f, 'iron_supplement'); w.f.maxHealth = 1000; w.f.health = 400; o.p = __play(w.f, 'iron_supplement'); o.r = [Math.round(w.f.health), forgePlates(w.f).join('/'), _cb.tc.used.join('/')].join(); w = __metal(['iron_supplement']); w.f.health = 5; o.none = __play(w.f, 'iron_supplement'); return o; })()`);
        ok(/IT IS NOT HURT/.test(r.full), r.full); ok(/^true:.*JAB SWALLOWED \u00b7 HEALED 30%/.test(r.p), r.p); same(r.r, '700,poke,iron_supplement/jab', 'health, left, the pile'); ok(/NO PLATES ON IT/.test(r.none), r.none);
    });
    check('HAND-ME-DOWN: let go on the one that wears them, then the other: all of them go, what there is no room for stays; no energy, no turn; nobody with PLATES: refused', () => {
        const r = J(`(function(){ const o = {}; let w = __metal(['hand_me_down'], 3); o.a = cardBattleTeam('hand_me_down', w.g) + ':' + __say(); o.b = cardBattleTeam('hand_me_down', w.f) + ':' + __say(); o.kept = _cb.tc.hand.join(); const e = _cb.en.used.length; o.c = cardBattleTeam('hand_me_down', w.g) + ':' + __say(); o.r = [forgeN(w.f), forgePlates(w.g).join('/'), _cb.en.used.length - e, _cb.acted.has(w.f) || _cb.acted.has(w.g), _cb.tc.used.join()].join(); w = __metal(['hand_me_down'], 4); forgeAdd(w.g, 'finish'); forgeAdd(w.g, 'finish'); cardBattleTeam('hand_me_down', w.f); cardBattleTeam('hand_me_down', w.g); o.room = forgeN(w.f) + '/' + forgeN(w.g) + ':' + __say(); w = __metal([], 2); __pile(['hand_me_down'], []); o.here = cardHereTake('hand_me_down') + ''; cardBattleTeam('hand_me_down', w.f); cardBattleTeam('hand_me_down', w.g); o.pile = [forgeN(w.f), forgeN(w.g), (_cb.tc.gone || []).join('/'), _cb.tc.used.join('/'), _cb.tc.hand.join('/')].join(); w = __metal(['hand_me_down']); o.no = cardBattleTeam('hand_me_down', w.f) + ':' + __say(); return o; })()`);
        ok(/^false:.*HAS NO PLATES/.test(r.a), r.a); ok(/^true:.*LET IT GO ON THE OTHER/.test(r.b), r.b); same(r.kept, 'hand_me_down', 'nothing spent yet'); ok(/^true:.*3 PLATES FROM/.test(r.c), r.c); same(r.r, '0,jab/poke/steady,0,false,hand_me_down', 'moved'); ok(/^1\/5:.*1 STAY, NO ROOM/.test(r.room), r.room); ok(/^false:.*NO FOLLOWER HAS PLATES/.test(r.no), r.no); same(r.pile, '2,0,,hand_me_down,', 'MOTHERWALL\'s since 2026-12-28, not NEVER HERE: it stays in the discard pile ' + r.here);
    });
    check('ASSEMBLY LINE: each PLATE on either side 12%, 60% with five, 80% with a BLOCK; gone when another RESONANCE comes', () => {
        const r = J(`(function(){ const o = {}; const w = __metal(['res_assembly_line'], 5); forgeAdd(w.F[0], 'jab'); o.b = [forgeCut(w.f), forgeCut(w.F[0])].map(__mult).join(); o.p = __play(w.f, 'res_assembly_line'); o.a = [forgeCut(w.f), forgeCut(w.F[0])].map(__mult).join(); const hit = () => __hit(w.f, w.F[0]); const P = _cb.en.plates; const five = hit(); w.f._cbBlock = { half: 0.5 }; const both = hit(); w.f._cbBlock = false; _cb.en.plates = null; const bare = hit(); _cb.en.plates = P; o.pc = [five, both].map(x => Math.round(x / bare * 100)).join(); _cb.res = null; o.off = __mult(forgeCut(w.f)); return o; })()`);
        same(r.b, '0.4,0.08', 'before'); ok(/^true/.test(r.p), r.p); same(r.a, '0.6,0.12', 'both sides'); same(r.pc, '40,20', 'what is left of a hit'); same(r.off, 0.4, 'gone');
    });

    group('WHOLE, AND WAITING FOR SIR SALVAGE');
    const IDS = ['hammered_in', 'layered_steel', 'battering_ram', 'shrapnel', 'precision_cut', 'blood_thinner', 'iron_supplement', 'hand_me_down', 'res_assembly_line'];
    check('the nine are whole: their type, company, trait, cost, words, pictures, marks and symbols', () => {
        same(J(`${JSON.stringify(IDS)}.map(id => [tacticType(id), cardMakerOf(id), tacticCost(id), tacticElement(id), cardIsPack(id) && 'pack', cardIsHere(id) && 'here', cardIsWarranty(id) && 'warranty', cardIsRefund(id) && 'refund', CARD_WAYS[id] && CARD_WAYS[id].over && 'over', CARD_WAYS[id] && CARD_WAYS[id].refill && 'refill'].filter(x => x !== false && x !== undefined).join('/')).join(' ')`),
            'action/motherwall/1/metal modify/motherwall/1/metal/warranty modify/grudge/2/metal/over action/grudge/2/metal/over modify/grudge/1/metal/over action/grudge/1/metal/over action/motherwall/1/metal direct/motherwall/0/metal resonance/motherwall/2/metal', 'the nine');
        ok(J(`${JSON.stringify(IDS)}.every(id => { const i = cardInfo({ k: 'tactic', id }); return i && i.words && IMG_GOODS[id] && FX_CARD[id] && CARD_ICONS[id]; })`), 'explained and drawn'); ok(J(`['PLATE', 'PLATES', 'FORGE', 'FORGES'].every(w => CARD_WORDS[w])`), 'the words');
    });
    check('till SIR SALVAGE is beaten (the owner, 2026-12-28: "METAL cards: after you beat him") they are in no pack, no shop, no market and no collection; once METAL is had they are in all of them, and in the test chamber either way; the other elements\' cards as they were', () => {
        const r = J(`(function(){ const I = ${JSON.stringify(IDS)}, out = () => [I.some(id => equipPackTactics().some(k => JSON.stringify(k).includes(id))), I.some(id => shopSinglesKeys().includes(deckKeyTactic(id))), I.some(id => marketPricedKeys().some(k => String(k).includes(id))), I.some(id => tacticFound(id))].join(); const o = { a: out() }; const was = testChamberOn; testChamberOn = () => true; o.b = out(); testChamberOn = was; const hadW = elementsHad; elementsHad = new Set(['metal']); o.d = out(); elementsHad = hadW; o.c = ['cave_in', 'landslide', 'splash', 'finish'].every(tacticFound); return o; })()`);
        same(r.a, 'false,false,false,false', 'the game'); same(r.b, 'true,true,true,true', 'the test chamber'); same(r.d, 'true,true,true,true', 'once he is beaten'); ok(r.c, 'the others');
    });

    group('THE ROBOTS (docs/FACILITY-CIRCUIT.md §4)');
    check('they plan and play each by the same rules', () => {
        const r = J(`(function(){ const o = {}; const go = (id, set, extra) => { globalThis.__who = id === 'battering_ram' ? 'gravel' : 'carrier_core'; __go(); const R = _cb.rob, F = _cb.foes.filter(_cbFoeOk), Y = _cbSquad(); R.en.plates = null; R.tc.hand = [id].concat(extra || []); R.en.hand = ['metal', 'metal', 'metal']; R.en.total.metal = 60; R.tc.used = []; R.tc.pool = ['jab', 'poke', 'steady', 'snack']; for (const a of F) a.element = 'metal'; set(R, F, Y); _cbPileSync(R); R.plan = null; _ccPlan(); o.acts = [...R.plays.values()].map(p => p.act || (p.guards || []).join('+') || p.mods.map(m => m.id).join('+') || '-').join(); const f = Y.find(u => !_cb.acted.has(u)); cardBattlePlay(f, 'block'); cardBattleEndTurn(); __steps(9000, () => !cardBattleActive() || __mine()); o.pl = F.map(forgeN).join(); return _cb.log.map(l => l.text).filter(t => new RegExp(CARD_CHANCE[id].name).test(t)).slice(0, 3).join('|'); };
            const near = (R, F, Y) => { __near(Y[0], F[0]); __near(Y[1], F[0]); }, far = (R, F, Y) => { for (const u of Y) __at(u, F[0], 7); }, plate = (a, n) => { for (let i = 0; i < n; i++) forgeAdd(a, 'jab'); };
            const till = f => { let x = ''; for (let i = 0; i < 6 && !x; i++) x = f(); return x; };
            o.hi = till(() => go('hammered_in', far, ['upheaval', 'res_quarry', 'cave_in'])); o.hip = o.pl; o.hi0 = go('hammered_in', far, ['upheaval']); o.ls = till(() => go('layered_steel', near)); o.br = till(() => go('battering_ram', (R, F, Y) => { near(R, F, Y); for (const a of F) plate(a, 3); })); o.br0 = go('battering_ram', near);
            o.sh = till(() => go('shrapnel', (R, F, Y) => { near(R, F, Y); plate(F[0], 4); })); o.pc = till(() => go('precision_cut', near)); o.bt = till(() => go('blood_thinner', (R, F, Y) => { far(R, F, Y); Y[0].bleeding = 1e4; Y[0].bleedDamage = 0.01; })); o.is = till(() => go('iron_supplement', (R, F, Y) => { far(R, F, Y); for (const a of F) { plate(a, 1); a.health = a.maxHealth * 0.4; } }));
            o.hm = till(() => go('hand_me_down', (R, F, Y) => { near(R, F, Y); for (const a of F.slice(1)) { __at(a, F[0], 6); plate(a, 2); } F[0].health = F[0].maxHealth * 0.5; })); return o; })()`);
        ok(/2 PLATES.*HAMMERED ON/.test(r.hi), 'HAMMERED IN: ' + r.hi + ' ' + r.hip); same(r.hi0, '', 'not its last card'); ok(/LAYERED STEEL/.test(r.ls), 'LAYERED STEEL: ' + r.ls); ok(/BATTERING RAM/.test(r.br), 'BATTERING RAM: ' + r.br); same(r.br0, '', 'not with none on'); ok(/SHRAPNEL.*4 PLATES THROWN/.test(r.sh), 'SHRAPNEL: ' + r.sh); ok(/PRECISION CUT/.test(r.pc), 'PRECISION CUT: ' + r.pc); ok(/BLOOD THINNER.*LONGER/.test(r.bt), 'BLOOD THINNER: ' + r.bt); ok(/IRON SUPPLEMENT.*SWALLOWED/.test(r.is), 'IRON SUPPLEMENT: ' + r.is); ok(/HAND-ME-DOWN.*PLATES FROM/.test(r.hm), 'HAND-ME-DOWN: ' + r.hm);
    });
    check('SIR SALVAGE, once you have beaten him twice (js/circuitcards.js CIRCUIT_PLAY.metal `late`; the owner, 2026-12-28: "a longer, defensive game"): in reach of one of yours DEADWEIGHT hammers its cards on till it wears 2 PLATES, then strikes (a round whose energy SILVERHOOD spent first on its own attack, it strikes); before that he strikes at once', () => {
        const r = J(`(function(){ const o = {}, was = _ci.rec.stages.salvage; const go = (stage, n, en) => { _ci.rec.stages.salvage = stage; globalThis.__who = 'salvage'; __go(); globalThis.__who = null; const R = _cb.rob, F = _cb.foes.filter(_cbFoeOk), Y = _cbSquad(), D = F.find(a => a.evolved === 'deadweight'); __near(Y[0], D); for (const u of Y.slice(1)) __at(u, D, 6); D.health = D.maxHealth; R.en.plates = null; for (let i = 0; i < n; i++) forgeAdd(D, 'jab'); R.tc.hand = ['hammered_in', 'cave_in', 'landslide'];   /* (no MODIFY card for SILVERHOOD to spend the rest on) */ R.en.hand = en || ['metal', 'metal', 'metal', 'metal']; R.en.total.metal = 20; R.tc.pool = []; _cbPileSync(R); R.plan = null; _ccPlan(); return [R.P.prey, _cbCanHit(D, _cb.foePlan.get(D).prey, 'basic'), (R.plays.get(D) || {}).act || '-', forgeN(D)].join('/'); };
            o.fast = go(1, 0); o.late = [...new Set(Array.from({ length: 15 }, () => go(3, 0)))].join(' '); o.none = go(3, 0, []); o.two = go(3, 2); _ci.rec.stages.salvage = was; return o; })()`);
        same(r.fast, 'wound/true/-/0', 'his fast game'); same(r.late, 'avenge/true/hammered_in/0', 'his longer one, fifteen times over'); same(r.none, 'avenge/true/-/0', 'no energy for it: he strikes'); same(r.two, 'avenge/true/-/2', 'two on: he strikes');
    });

    group('ON THE SCREEN (a real browser)');
    for (const size of ['1180,820', '1024,768']) {
        const r = realPage(`CARD_BATTLE.setup = false; (function () { var out = {}, Q = function (s) { return document.querySelector(s); }; function done() { var p = document.createElement('pre'); p.id = '__tc'; p.textContent = JSON.stringify(out); document.body.appendChild(p); }
 function step(n) { VIEW3D.view.dry(true); for (var i = 0; i < n; i++) _simStep(false); VIEW3D.view.dry(false); }
 function go() { try {
    gameState.running = true; for (var i = 0; i < 2500 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) { if (i === 5) circuitHallPut('carrier_flux'), circuitChallenge('carrier_flux', true); if (i % 50 === 0) step(50); else _simStep(false); }
    out.on = cardBattleActive(); var f = _cbSquad()[0]; _cb.popPick = f; f.element = 'metal'; _cb.en.hand = ['fire']; _cb.en.on.set(f, ['metal', 'metal', 'metal']); _cb.en.total.fire = 9; _cb.pile = [];
    { var a = _cb.foes.filter(_cbFoeOk)[0], q = _cbSq(a), T = _cbSquad().concat(_cb.foes).filter(function (u) { return u !== f; }).map(function (u) { return _cbSq(u); }), h = cardHexNb(q[0], q[1]).filter(function (c) { return !T.some(function (t) { return Math.hypot(t[0] - c[0], t[1] - c[1]) < 0.4; }); })[0]; f.x = f.targetX = f.visualX = h[0]; f.y = f.targetY = f.visualY = h[1]; _cb.slots.set(f, { x: h[0], y: h[1] }); }
    function see() { if (_cf) { _cf.key = ''; _cf.up = null; } _cbRefresh(); cardBattleScreen(); }
    function fit(H, way) { _cb.tc.way = {}; if (way) H.forEach(function (id) { _cb.tc.way[id] = way; }); _cb.tc.hand = H.slice(); _cbPileSync(_cb); see(); return H.map(function (id) { var all = id === 'hand_me_down' || id.indexOf('res_') === 0; if (all) { _cb.popPick = player; see(); } var x = Q('#cbFan .cf-card[data-id="' + id + '"] .fc-fx'); var y = id + ':' + (x ? x.scrollHeight - x.clientHeight <= 1 : 'none'); if (all) { _cb.popPick = f; see(); } return y; }).join(' '); }
    out.fit = [['hammered_in', 'layered_steel', 'battering_ram'], ['shrapnel', 'precision_cut', 'blood_thinner'], ['iron_supplement', 'hand_me_down', 'res_assembly_line']].map(function (H) { return fit(H); }).join(' '); out.over = fit(['battering_ram', 'shrapnel'], 'over');
    _cb.tc.way = {}; _cb.tc.hand = ['hammered_in', 'jab', 'poke']; _cbPileSync(_cb); see(); cardBattlePlay(f, 'chance', 'hammered_in', null); cardBattleScreen(); var chips = function () { return [].map.call(document.querySelectorAll('#cbFan .cf-dull.forge'), function (b) { var r = b.getBoundingClientRect(); return b.getAttribute('data-did') + '/' + b.textContent + '/' + (r.width > 40 && r.height > 20); }).join(' '); }; out.c0 = chips(); _cfDullTap(Q('#cbFan .cf-dull.forge[data-did="jab"]')); cardBattleScreen(); out.c1 = chips(); _cfDullTap(Q('#cbFan .cf-dull.forge[data-did="jab"]')); cardBattleScreen(); out.c2 = chips(); _cfDullTap(Q('#cbFan .cf-dull.forge[data-did="jab"]')); cardBattleScreen(); _cfDullTap(Q('#cbFan .cf-dull.forge[data-did="poke"]')); cardBattleScreen(); out.n = forgeN(f); out.fx = fxEntries(f).filter(function (x) { return /PLATE/.test(JSON.stringify(x)); }).length; forgeAdd(_cb.foes.filter(_cbFoeOk)[0], 'jab'); out.foe = JSON.stringify(fxEntries(_cb.foes.filter(_cbFoeOk)[0])).match(/8% LESS/) ? 1 : 0;
  } catch (e) { out.error = String(e && e.stack || e); } done(); }
 var n = 0, t = setInterval(function () { if (STARTUP.state === 'done' && VIEW3D.state === 'ready' || ++n > 400) { clearInterval(t); go(); } }, 100); })();`, size);
        if (!r) { console.log('  --   no browser here'); continue; }
        check(size + ': the nine cards\' words fit, and the two OVERLOADED; HAMMERED IN\'s FORGE chips on the other tactic cards only, marked when picked; the PLATES on its plate and an enemy\'s', () => {
            ok(!r.error && r.on, r.error || 'a battle'); ok(!/false|none/.test(r.fit + r.over), r.fit + ' ' + r.over); same(r.c0, 'poke/FORGE/true jab/FORGE/true', 'the chips'); same(r.c1, 'poke/FORGE/true jab/\u2713 PICKED/true', 'one picked'); same(r.c2, r.c0, 'put back'); same([r.n, r.fx, r.foe].join(), '2,1,1', 'forged, and shown');
        });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
