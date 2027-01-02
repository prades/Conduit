// ROCK'S CARDS (the owner, 2026-12-27: "build Rock"; docs/CARD-REDESIGN.md §6.10; js/cardburn.js ROCK): what is in your discard pile is weight. HEAVY LOAD, DUMP TRUCK, HURL, WRECKING BALL, ROCK BOTTOM,
// LANDSLIDE, GABION, QUARRY; OVERLOAD on the last of GRUDGE HEAVY's; Gravel's deck and how he plays them.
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
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {} vm.runInContext('TEAMWORK.on = false', context);   // (TEAMWORK, js/teamwork.js, off here: this suite plays many cards of one company in one battle and reads what each does alone; tests/teamwork.js has TEAMWORK's own)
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

    group('ROCK: WHAT YOU THREW AWAY IS WEIGHT');
    check('HEAVY LOAD: +6% for each card in your own discard pile, energy and tactic, 90% at most, itself and what it cost in it; OVERLOADED 8%, 120%; a STACKER; their pile does not count', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __rock(); const m = (C, e, t) => { _cb.en.used = __rep('rock', e); _cb.tc.used = __rep('jab', t); return __mult(__strike(f, a, C)); }, C = CARD_CHANCE.heavy_load, V = cardWayCard('heavy_load', 'over'); o.m = [m(C, 0, 0), m(C, 1, 0), m(C, 3, 2), m(C, 10, 5), m(C, 15, 15)].join(); o.v = [m(V, 3, 2), m(V, 10, 5), m(V, 20, 5)].join(); _cb.rob.en.used = __rep('rock', 9); _cb.rob.tc.used = []; /* (now and then it has played one of its own by here) */ o.their = m(C, 1, 0); o.foe = (() => { const L = _cb.turn; const x = __mult(cardRockMult(C, _cb.foes.filter(_cbFoeOk)[0])); return x; })();
            const w = __rock(['heavy_load'], ['rock', 'rock'], ['fire', 'fire'], ['jab']); o.play = cardBattlePlay(w.f, 'chance', 'heavy_load', w.a, null) + ':' + __say(); o.n = cardDiscardN(_cb); o.st = tacticStack('heavy_load', '').steps.length + ':' + cardStackHTML('heavy_load', '').includes('card in your discard pile'); return o; })()`);
        same(r.m, '1,1.06,1.3,1.9,1.9', 'by how many'); same(r.v, '1.4,2.2,2.2', 'OVERLOADED'); same(r.their, 1.06, 'theirs is theirs'); same(r.foe, 1.54, 'an enemy\'s by its own side\'s pile'); ok(/^true:.*HEAVY LOAD \u00b7 \+36% NOW/.test(r.play), r.play); same(r.n, 6, 'three, two paid and itself'); ok(/^\d+:true$/.test(r.st), r.st);
    });
    check('DUMP TRUCK: 4 of your own deck to your own discard pile, the top ones, nothing lost; enemies within 2 hexes pushed 1 hex, OVERLOADED 2; its turn; an empty deck: what there is', () => {
        const r = J(`(function(){ const o = {}; const go = way => { const w = __rock(['dump_truck'], ['rock']); if (way) _cb.tc.way = { dump_truck: way }; _cb.pushQ = []; const n = _cbPileLeft(_cb), all = __all(_cb), top = __tops(_cb, 4).sort().join(), T = _cb.rob ? _cbPileLeft(_cb.rob) : 0; const p = cardBattlePlay(w.f, 'chance', 'dump_truck', null); const D = _cb.en.used.concat(_cb.tc.used).slice().sort(); return { p, went: n - _cbPileLeft(_cb), all: __all(_cb) + (way ? 1 : 0) === all, top: top.split(',').every(x => D.includes(x)), push: (_cb.pushQ || []).filter(q => q.t === w.a).map(q => q.n).join(), acted: _cb.acted.has(w.f), theirs: _cbPileLeft(_cb.rob) === T, say: __say(), log: __log(/OWN DECK DUMPED/).join('|') }; };
            o.a = go(''); o.b = go('over'); const w = __rock(['dump_truck'], ['rock']); __none(_cb); _cb.en.pool = ['fire']; _cbPileSync(_cb); o.one = cardBattlePlay(w.f, 'chance', 'dump_truck', null) + ':' + _cbPileLeft(_cb) + ':' + __say(); return o; })()`);
        same([r.a.p, r.a.went, r.a.all, r.a.top, r.a.push, r.a.acted, r.a.theirs].join(), 'true,4,true,true,1,true,true', 'as it is: ' + JSON.stringify(r.a)); ok(/DUMP TRUCK \u00b7 4 CARDS OF YOURS DUMPED \u00b7 \d ENEM/.test(r.a.say), r.a.say); ok(/^DUMP TRUCK \u00b7 4 CARDS OF YOUR OWN DECK DUMPED/.test(r.a.log), r.a.log); same([r.b.p, r.b.went, r.b.push].join(), 'true,4,2', 'OVERLOADED'); ok(/^true:0:.*1 CARD OF YOURS DUMPED/.test(r.one), r.one);
    });
    check('HURL: another card of your hand discarded, not burned, for 25%; taken back, the card is back; none other: refused', () => {
        const r = J(`(function(){ const o = {}; let w = __rock(['hurl', 'jab'], []); const was = __cnt(); o.ask = cardBattleModify(w.f, 'hurl', 'basic') + ':' + !!_cb.ashPick + ':' + __say(); cardFeedPick('tactic', 'jab'); o.after = [(w.f._cbMods || []).length, __mult((w.f._cbMods || [{ C: { mult: 0 } }])[0].C.mult), _cb.tc.used.slice().sort().join('/'), (_cb.tc.gone || []).length, _cb.tc.hand.length].join(); o.say = __say(); w = __rock(['hurl'], []); o.no = cardBattleModify(w.f, 'hurl', 'basic') + ':' + __say(); return o; })()`);
        ok(/^(true|false):true:.*TAP DISCARD ON A CARD/.test(r.ask), r.ask); same(r.after, '1,1.25,hurl/jab,0,0', 'after: ' + r.say); ok(/JAB DISCARDED, \+25%/.test(r.say), r.say); ok(/NO OTHER CARD TO DISCARD/.test(r.no), r.no);
    });
    check('WRECKING BALL: double; the 6 oldest of your pile BURNED as it is played, only from before this round; fewer: refused, nothing spent; a HEAVY LOAD with it counts 6 fewer; NOTHING LEFT TO LOSE counts them; OVERLOADED 2.5', () => {
        const r = J(`(function(){ const o = {}; let w = __rock(['wrecking_ball'], ['rock', 'rock'], ['fire', 'fire'], ['jab', 'jab']); _cb.en.used.push('water', 'water', 'water'); o.no = cardBattleModify(w.f, 'wrecking_ball', 'basic') + ':' + __say() + ':' + _cb.en.hand.length;
            w = __rock(['wrecking_ball', 'heavy_load'], ['rock', 'rock', 'rock', 'rock'], ['fire', 'fire'], ['jab', 'jab']); _cb.en.used.push('water'); cardPileMark(_cb); _cb.en.used.push('ground', 'ground'); _cb.tc.used.push('finish'); cardPileMark(_cb); _cb.en.used.push('ice'); o.old = cardOldN(_cb); o.play = cardBattleModify(w.f, 'wrecking_ball', 'basic') + ':' + __say(); o.gone = _cb.tc.gone.join(); o.left = _cb.en.used.join() + ':' + _cb.tc.used.join(); o.burned = _cb.tc.burned; o.hl = cardBattleModify(w.f, 'heavy_load', 'basic') + ':' + __say(); o.two = __mult(_cbModsMerge(w.f._cbMods.map(m => m.C), w.a, w.f).mult); o.want = __mult(2 * (1 + 0.06 * cardDiscardN(_cb))); o.over = cardWayCard('wrecking_ball', 'over').mult; return o; })()`);
        ok(/^false:.*NEEDS 6 CARDS IN YOUR DISCARD PILE FROM BEFORE THIS ROUND \u00b7 HAS 4:2$/.test(r.no), r.no); same(r.old, 8, 'old enough'); ok(/^true:.*WRECKING BALL \u00b7 6 OLD CARDS BURNED/.test(r.play), r.play); same(r.gone, 'fire,fire,jab,jab,water,ground', 'the oldest first'); same(r.left, 'ground,ice,rock,rock:finish,wrecking_ball', 'the rest stay'); same(r.burned, 6, 'counted as burned'); ok(/^true:/.test(r.hl), r.hl); same(r.two, r.want, 'with HEAVY LOAD'); same(r.over, 2.5, 'OVERLOADED');
    });
    check('taken back: WRECKING BALL\'s six, HURL\'s card and what was paid are all where they were', () => {
        const r = J(`(function(){ const o = {}; const sort = () => __cnt() + JSON.stringify([_cb.tc.ages, _cb.tc.burned | 0]); let w = __rock(['wrecking_ball'], ['rock', 'rock'], ['fire', 'fire', 'water'], ['jab', 'jab', 'finish', 'jab']); cardPileMark(_cb); const a = sort(); o.p = cardBattleModify(w.f, 'wrecking_ball', 'basic'); o.b = cardBattleUndo(); o.same = sort() === a; o.d = [a, sort()]; w = __rock(['hurl', 'jab'], []); const c = __cnt(); cardBattleModify(w.f, 'hurl', 'basic'); cardFeedPick('tactic', 'jab'); o.u = cardBattleUndo(); o.hurl = __cnt() === c; o.h = [c, __cnt()]; return o; })()`);
        ok(r.p && r.same, 'WRECKING BALL: ' + JSON.stringify([r.b, r.d])); ok(r.hurl, 'HURL: ' + JSON.stringify([r.u, r.h]));
    });
    check('ROCK BOTTOM: 25%, double when your deck is empty; a card waiting to go back into it is in it', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __rock(); const C = CARD_CHANCE.rock_bottom; o.full = __mult(__strike(f, a, C)); __none(_cb); o.empty = __mult(__strike(f, a, C)); o.over = typeof CARD_WAYS.rock_bottom; _cb.tc.pool = ['jab']; o.one = __mult(__strike(f, a, C)); return o; })()`);
        same([r.full, r.empty, r.one].join(), '1.25,2,1.25', 'by the deck');
    });

    group('LANDSLIDE, GABION, QUARRY');
    check('LANDSLIDE: 5% (8% till 2027-01-02) of its basic hit for each card in your pile to each within 3 hexes, up to a whole one, Crushing (a BLOCK halves it); a card of their deck BURNED for each; OVERLOADED 12%, 1.5; none near: refused', () => {
        const r = J(`(function(){ const o = {}; const cast = (n, way, block) => { const { f } = __rock(['landslide'], ['rock', 'rock'], __rep('rock', n)); const F = _cb.foes.filter(_cbFoeOk); __near(F[0], f); __near(F[1], f); __at(F[2], f, 6); for (const e of F) { e.health = e.maxHealth = 1e6; e._cbBlock = false; } if (block) F[0]._cbBlock = { half: 0.5 }; if (way) _cb.tc.way = { landslide: way }; const g = (_cb.rob.tc.gone || []).length, p = cardBattlePlay(f, 'chance', 'landslide', null); return { p, d: F.map(e => Math.round(1e6 - e.health)), b: (_cb.rob.tc.gone || []).length - g, say: __say(), acted: _cb.acted.has(f) }; };
            const a = cast(4, '', false), b = cast(30, '', false), c = cast(30, 'over', false), d = cast(30, '', true); o.a = [a.p, a.d[0] > 0, a.d[1] > 0, a.d[2], a.b, a.acted].join(); o.say = a.say; o.up = __mult(b.d[0] / a.d[0]); o.over = __mult(c.d[0] / b.d[0]); o.block = __mult(d.d[0] / b.d[0]); const w = __rock(['landslide'], ['rock', 'rock']); for (const e of _cb.foes) __at(e, w.f, 6); o.no = cardBattlePlay(w.f, 'chance', 'landslide', null) + ':' + __say() + ':' + _cb.tc.hand.join(); return o; })()`);
        same(r.a, 'true,true,true,0,2,true', 'the two near'); ok(/LANDSLIDE \u00b7 2 ENEMIES \u00b7 35% OF A BASIC HIT \u00b7 2 CARDS BURNED/.test(r.say), r.say); ok(Math.abs(r.up - 1 / 0.35) < 0.1, 'a whole one at most: ' + r.up); ok(Math.abs(r.over - 1.5) < 0.03, 'OVERLOADED: ' + r.over); ok(r.block > 0.4 && r.block < 0.75, 'a block stops part of it: ' + r.block); ok(/^false:.*NO ENEMY WITHIN 3 HEXES:landslide$/.test(r.no), r.no);
    });
    check('GABION: a block whose every hit does 5% less for each card in your pile, 60% at most, then the block\'s own half; Earthquake goes through; gone with the round', () => {
        const r = J(`(function(){ const o = {}; const hit = (n, on, dt) => { const { f, a } = __rock([], [], __rep('rock', n)); f._cbBlock = { half: 0.5 }; f._cbGabion = on ? [0.05, 0.6] : null; f.health = f.maxHealth = 1e6; applyDamage(f, 1000, a, null, false, false, dt); return 1e6 - f.health; }, S = DMG_HIT_SMASH;
            const p = hit(0, false, S); o.r = [hit(0, true, S) / p, hit(4, true, S) / p, hit(12, true, S) / p, hit(30, true, S) / p].map(__mult); const q = typeof DMG_HIT_QUAKE !== 'undefined' ? DMG_HIT_QUAKE : null; o.q = q ? __mult(hit(12, true, q) / hit(12, false, q)) : 1; const w = __rock(['gabion'], ['rock'], ['rock', 'rock', 'rock']); o.play = [cardBattlePlay(w.f, 'block'), cardBattleModify(w.f, 'gabion', 'block') || cardBattlePlay(w.f, 'chance', 'gabion', null), !!w.f._cbGabion, !!w.f._cbBlock].join(); o.say = __say(); o.word = /GABION/.test(_cbStateWords(w.f)); _cbBlockClear(true); o.off = !w.f._cbGabion; return o; })()`);
        same(r.r.join(), '1,0.8,0.4,0.4', 'by how many'); same(r.q, 1, 'Earthquake'); ok(/true,true$/.test(r.play), r.play + ' ' + r.say); ok(/GABION/.test(r.say), r.say); ok(r.word, 'said on its plate'); ok(r.off, 'cleared');
    });
    check('QUARRY: each side\'s blows 2% more for each card in its own pile, 30% at most; one RESONANCE at a time', () => {
        const r = J(`(function(){ const o = {}; const w = __rock(['res_quarry'], ['rock', 'rock', 'rock']); o.play = cardBattlePlay(w.f, 'chance', 'res_quarry', null) + ':' + _cbResKey(); _cb.en.used = __rep('rock', 5); _cb.tc.used = []; _cb.rob.en.used = __rep('rock', 30); _cb.rob.tc.used = []; o.you = __mult(cardBattleResHit(w.f, w.a)); o.them = __mult(cardBattleResHit(w.a, w.f)); return o; })()`);
        same(r.play, 'true:quarry', 'in play'); same([r.you, r.them].join(), '1.1,1.3', 'each by its own');
    });
    check('GRUDGE HEAVY\'s older five OVERLOADED: RAW POWER and TAG TEAM 75%, TEMPER a step more, FOR THE FALLEN 40% each, SHOULDER TO SHOULDER 40%, their spread hits as they were; not QUICK STEP', () => {
        const r = J(`(function(){ const o = {}; o.v = [cardWayCard('raw_power', 'over').mult, cardWayCard('tag_team', 'over').tag, cardWayCard('temper', 'over').temper, cardWayCard('for_the_fallen', 'over').teamFallen, cardWayCard('shoulder_to_shoulder', 'over').teamShoulder].join(); o.w = ['heavy_load', 'dump_truck', 'wrecking_ball', 'landslide', 'raw_power', 'tag_team', 'temper', 'for_the_fallen', 'shoulder_to_shoulder', 'quick_step'].map(k => !CARD_WAYS[k] ? 'none' : CARD_WAYS[k].cheap ? 'cheap' : 'over').join();
            const go = way => { const w = __rock(['shoulder_to_shoulder'], ['core', 'core']); _cb.en.total.core = 9; if (way) _cb.tc.way = { shoulder_to_shoulder: way }; const g = _cbSquad().find(u => u !== w.f); __near(g, w.f); const p = cardBattleTeam('shoulder_to_shoulder'), k = __mult(cardBattleSet3Mult(w.f, w.a)), b = (_cb.tc.gone || []).join(); return [p, k, b, __say()].join(';'); }; o.s = go(''); o.so = go('over');
            const u = _cbSquad()[0]; if (typeof diceTemperApply === 'function') { diceBattleBegin(1); const S = diceStateOf(u); if (S) S.faces = []; o.t1 = (diceTemperApply(u, 1) || {}).mult; if (S) S.faces = []; o.t2 = (diceTemperApply(u, 2) || {}).mult; o.st = !!S; } return o; })()`);
        same(r.v, '1.75,1.75,2,0.4,0.4', 'their numbers'); same(r.w, 'over,over,over,over,over,over,over,over,over,none', 'their ways'); ok(/^true;1\.25;;/.test(r.s), r.s); ok(/^true;1\.4;shoulder_to_shoulder;.*\+40% DAMAGE/.test(r.so), r.so); ok(r.t2 > r.t1, 'TEMPER ' + r.t1 + ' ' + r.t2);
    });
    check('the eight are whole: in the game, their makers\', their words, pictures and marks; their makers\' ways', () => {
        const ids = ['heavy_load', 'dump_truck', 'hurl', 'wrecking_ball', 'rock_bottom', 'landslide', 'gabion', 'res_quarry'];
        same(J(`${JSON.stringify(ids)}.map(id => [tacticType(id), cardMakerOf(id), tacticCost(id), tacticElement(id), !!CARD_INFO_TACTIC[id], !!IMG_GOODS[id], !!FX_CARD[id], !!CARD_ICONS[id]].join('/')).join(' ')`), 'modify/grudge/2 action/grudge/1 modify/grudge/0 modify/grudge/2 modify/grudge/1 action/grudge/2 modify/motherwall/1 resonance/motherwall/2'.split(' ').map(s => s + '/rock/true/true/true/true').join(' '), 'the eight');
        same(J(`[cardIsHere('hurl'), cardIsPack('res_quarry'), cardIsWarranty('gabion'), cardIsHere('heavy_load')]`).join(), 'false,false,true,false', 'their makers\' ways');
        ok(J(`${JSON.stringify(ids)}.every(id => { const i = cardInfo({ k: 'tactic', id }); return i && i.words; })`), 'explained');
    });

    group('GRAVEL (docs/FACILITY-CIRCUIT.md §4)');
    check('his decks: the first stage as it was; HEAVY LOAD from the second, DUMP TRUCK in the last two, LANDSLIDE in the last; each stage the size it was', () => {
        same(J(`CIRCUIT_DECKS.gravel.stages.map(s => ['heavy_load', 'dump_truck', 'landslide', 'heavy_blow', 'charge', 'finish'].map(k => s.tactics[k] | 0).join('') + ':' + Object.values(s.tactics).reduce((a, b) => a + b, 0))`).join(), '000231:10,100231:11,110222:12,111211:13', 'by stage');
    });
    check('he plans and plays each in a battle: HEAVY LOAD on a full pile and not on an empty one, LANDSLIDE with yours near, DUMP TRUCK by a form that can do nothing better', () => {
        const r = J(`(function(){ const o = {}; const go = (id, n, set) => { globalThis.__who = 'gravel'; __go(); const R = _cb.rob, F = _cb.foes.filter(_cbFoeOk), Y = _cbSquad(); R.tc.hand = [id]; R.en.hand = ['rock', 'rock', 'rock']; R.en.total.rock = 60; R.en.used = __rep('rock', n); cardPileMark(R); set(R, F, Y); _cbPileSync(R); R.plan = null; _ccPlan(); const f = Y.find(u => !_cb.acted.has(u)); cardBattlePlay(f, 'block'); cardBattleEndTurn(); __steps(9000, () => !cardBattleActive() || __mine()); return _cb.log.map(l => l.text).filter(t => new RegExp(CARD_CHANCE[id].name).test(t)).slice(0, 2).join('|'); };
            const near = (R, F, Y) => { __near(Y[0], F[0]); __near(Y[1], F[0]); }; for (let i = 0; i < 12 && !o.hl; i++) o.hl = go('heavy_load', 10, near); o.hl0 = go('heavy_load', 0, near); for (let i = 0; i < 12 && !o.wb; i++) o.wb = go('wrecking_ball', 10, near); o.hu = go('hurl', 2, (R, F, Y) => { near(R, F, Y); R.tc.hand.push('res_quarry', 'upheaval'); }); o.ls = go('landslide', 12, near); o.dt = go('dump_truck', 2, (R, F, Y) => { for (const u of Y) __at(u, F[0], 7); }); o.sts = go('dump_truck', 2, (R, F, Y) => { for (const u of Y) __at(u, F[0], 7); R.en.pool = []; R.tc.pool = []; R.pile = []; }); return o; })()`);
        ok(/HEAVY LOAD/.test(r.hl), 'HEAVY LOAD: ' + r.hl); same(r.hl0, '', 'not on nothing'); ok(/WRECKING BALL/.test(r.wb), 'WRECKING BALL: ' + r.wb); ok(/LANDSLIDE/.test(r.ls), 'LANDSLIDE: ' + r.ls); ok(/DUMP TRUCK/.test(r.dt), 'DUMP TRUCK: ' + r.dt); same(r.sts, '', 'not when its deck is short');
    });

    group('ON THE SCREEN (a real browser)');
    for (const size of ['1180,820', '1024,768']) {
        const r = realPage(`CARD_BATTLE.setup = false; (function () { var out = {}, Q = function (s) { return document.querySelector(s); }; function done() { var p = document.createElement('pre'); p.id = '__tc'; p.textContent = JSON.stringify(out); document.body.appendChild(p); }
 function step(n) { VIEW3D.view.dry(true); for (var i = 0; i < n; i++) _simStep(false); VIEW3D.view.dry(false); }
 function go() { try {
    gameState.running = true; for (var i = 0; i < 2500 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) { if (i === 5) circuitHallPut('carrier_flux'), circuitChallenge('carrier_flux', true); if (i % 50 === 0) step(50); else _simStep(false); }
    out.on = cardBattleActive(); var f = _cbSquad()[0]; _cb.popPick = f; f.element = 'rock'; _cb.en.hand = []; _cb.en.on.set(f, ['rock', 'rock', 'rock']); _cb.en.used = ['fire', 'fire', 'fire']; _cb.en.total.fire = 9; _cb.tc.used = []; _cb.pile = []; cardPileMark(_cb);
    { var a = _cb.foes.filter(_cbFoeOk)[0], q = _cbSq(a), T = _cbSquad().concat(_cb.foes).filter(function (u) { return u !== f; }).map(function (u) { return _cbSq(u); }), h = cardHexNb(q[0], q[1]).filter(function (c) { return !T.some(function (t) { return Math.hypot(t[0] - c[0], t[1] - c[1]) < 0.4; }); })[0]; f.x = f.targetX = f.visualX = h[0]; f.y = f.targetY = f.visualY = h[1]; _cb.slots.set(f, { x: h[0], y: h[1] }); }   /* (beside an enemy: a card on one enemy shows only while one is in reach) */
    function see() { if (_cf) { _cf.key = ''; _cf.up = null; } _cbRefresh(); cardBattleScreen(); }
    out.fit = [['heavy_load', 'dump_truck', 'hurl', 'wrecking_ball'], ['rock_bottom', 'landslide', 'gabion', 'res_quarry']].map(function (H) { _cb.popPick = H.some(function (id) { return cardSetupCard(CARD_CHANCE[id]); }) ? player : f; /* (a RESONANCE or SETUP card is in no picked creature's hand, 2027-01-01) */ _cb.tc.hand = H.slice(); _cbPileSync(_cb); see(); return H.map(function (id) { var x = Q('#cbFan .cf-card[data-id="' + id + '"] .fc-fx'); if (!x) out.dbg = JSON.stringify([id, (document.querySelector('.cb-card[data-id="tremor_step"]')||{}).outerHTML, _cb.tc.hand, _cb.tc.used, [].map.call(document.querySelectorAll('#cbFan .cf-card'), function (c) { return c.getAttribute('data-id') + '/' + c.className; })]); return id + ':' + (x && x.scrollHeight - x.clientHeight <= 1); }).join(' '); }).join(' '); _cb.popPick = f;
    var OV = [['heavy_load', 'dump_truck', 'wrecking_ball'], ['landslide', 'raw_power', 'tag_team'], ['temper', 'for_the_fallen', 'shoulder_to_shoulder']]; _cb.tc.way = {}; OV.forEach(function (H) { H.forEach(function (id) { _cb.tc.way[id] = 'over'; }); }); out.over = OV.map(function (H, i) { _cb.popPick = i > 1 ? player : f; _cb.tc.hand = H.slice(); _cbPileSync(_cb); see(); return _cb.tc.hand.map(function (id) { var x = Q('#cbFan .cf-card[data-id="' + id + '"] .fc-fx'); return id + ':' + (!!x && x.scrollHeight - x.clientHeight <= 1) + (x ? x.scrollHeight - x.clientHeight : '/none'); }).join(' '); }).join(' ');
  } catch (e) { out.error = String(e && e.stack || e); } done(); }
 var n = 0, t = setInterval(function () { if (STARTUP.state === 'done' && VIEW3D.state === 'ready' || ++n > 400) { clearInterval(t); go(); } }, 100); })();`, size);
        if (!r) { console.log('  --   no browser here'); continue; }
        check(size + ': the eight cards\' words fit, and the nine OVERLOADED', () => {
            ok(!r.error && r.on, r.error || 'a battle'); ok(!r.dbg, r.dbg); ok(!/false/.test(r.fit) && r.fit.split(' ').length === 8, r.fit); ok(!/false/.test(r.over) && r.over.split(' ').length === 9, r.over);
        });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
