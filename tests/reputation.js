// THE COMPANIES' CHALLENGES (js/reputation.js; docs/CARD-REDESIGN.md §5.2; the owner, 2026-12-28: "build the company challenges"): the ladder, a deck's sponsor, every challenge counted in a battle of
// cards, what is taken back not counted, the shards, the lower prices, the save, the deck's screen.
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
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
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

    run(`globalThis.__say = () => _cb.say.text; globalThis.__cnt = () => JSON.stringify([_cb.tc.hand.slice().sort().join(), _cb.en.hand.slice().sort().join(), _cb.tc.used.slice().sort().join(), _cb.en.used.slice().sort().join(), (_cb.tc.gone || []).join()]);`);

    // ours: a sponsor's battle begun by hand on __one's (the suite's decks are bare): counted from nothing
    run(`globalThis.__rep = (m, l) => { repReset(); _repOf(m).l = l || 0; _repB = { m, n: {}, r: null, t: null, ice: 0, down: new Set(), moved: new Set(), poison: 0, miss: 0, row: 0, best: 0, who: new Set(), paid: [], ults: 0, card: null }; return _repB; };
        globalThis.__n = (...k) => k.map(x => (_repB && _repB.n[x]) | 0).join(); globalThis.__el6 = ['fire', 'fire', 'fire', 'fire', 'fire', 'fire'];
        globalThis.__give = (f, L) => { _cb.en.on.set(f, L.slice()); }; globalThis.__blow = (s, t, d, mods) => { const T = _cb.turn = { who: 'act', f: s, kind: 'basic', mods: (mods || []).map(id => CARD_CHANCE[id]) }; t.health -= d; cardBattleHurt(t, s, d); return T; };
        globalThis.__round = skip => { const n = _cb.round; if (!_cb.orders.length) for (const f of _cbSquad()) if (f !== skip && !_cb.acted.has(f) && cardBattlePlay(f, 'basic', null, _cb.foes.filter(_cbFoeOk)[0])) break; if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };`);
    // PROBE_END

    group('the ladder (js/reputation.js REP_LADDER)');
    check('six companies, five levels each, three challenges a level, 90 in all; every company but DOUBLE EIGHT, OFFBRAND and main's newer two, GLYPH and NEWPEAK (no challenges written: the owner's to ask for)', () => {
        same(J(`REP_MAKERS`).join(), 'grudge,motherwall,morewatt,kelvin,honeybane,elsewhere', 'who'); same(J(`REP_MAKERS.map(m => REP_LADDER[m].steps.map(s => s.length).join(''))`).join(), '33333,33333,33333,33333,33333,33333', 'the steps');
        same(J(`Object.keys(CARD_MAKERS).filter(m => !repIs(m)).sort()`).join(), 'double8,glyph,newpeak,offbrand', 'who sponsors nobody'); same(J(`REP.pay`).join() + '|' + run('REP.levels') + '|' + run('REP.need') + '|' + run('REP.off'), '10,20,30,40,50|5|8|0.05', 'the numbers');
        same(run(`REP_MAKERS.reduce((n, m) => n + REP_LADDER[m].steps.reduce((k, s, i) => k + 3 * REP.pay[i], 0), 0)`), 2700, 'every shard there is');
        ok(run(`REP_MAKERS.every(m => REP_LADDER[m].steps.every((s, i) => i === 0 || s.every(([k, n]) => REP_LADDER[m].steps.slice(0, i).every(p => p.every(([q, x]) => q !== k || x < n || k === 'winup')))))`), 'the same thing is asked for again only in a bigger number');
    });
    check('every challenge\'s key is one the code counts', () => {
        const src = rd('js/reputation.js') + rd('js/cardburn.js'), keys = J(`Array.from(new Set(REP_MAKERS.flatMap(m => REP_LADDER[m].steps.flatMap(s => s.map(c => c[0])))))`);
        const other = { over: 'c.way', refill: 'c.way', here: 'c.way', warr: '"warr"', refund: '"refund"', trade: '"trade"', row: 'B.row', who: 'B.who' };
        for (const k of keys) ok(other[k] ? src.indexOf(other[k]) >= 0 : new RegExp('_repAdd\\([^)]*"' + k + '"').test(src), k); ok(keys.length > 30, keys.length + ' keys');
    });
    check('its cards can do it: eight or more cards a company, and the ones its own words name', () => {
        ok(run(`REP_MAKERS.every(m => CARD_MAKERS[m].deck.split(' ').filter(id => CARD_CHANCE[id]).length >= REP.need)`), 'eight');
        const n = m => J(`CARD_MAKERS['${m}'].deck.split(' ').filter(id => CARD_WAYS[id])`).length; ok(run(`CARD_MAKERS.grudge.deck.split(' ').some(id => CARD_WAYS[id] && CARD_WAYS[id].over)`), 'OVERLOAD'); ok(run(`CARD_MAKERS.honeybane.deck.split(' ').some(id => CARD_WAYS[id] && CARD_WAYS[id].refill)`), 'REFILL'); ok(n('grudge') > 0, 'ways');
        ok(run(`CARD_MAKERS.elsewhere.deck.split(' ').some(cardIsHere)`), 'NEVER HERE'); ok(run(`CARD_MAKERS.motherwall.deck.split(' ').some(cardIsWarranty)`), 'WARRANTY');
    });

    group('a deck\'s sponsor');
    check('eight of its tactic cards, copies counted, those you own; picked and changed on the deck, gone with none', () => {
        const r = J(`(function(){ if (cardBattleActive()) cardBattleReset(); deckReset(); energyReset(); const i = deckNew('S'), o = {}; tacticAdd('heavy_blow', 4); tacticAdd('charge', 3); tacticAdd('mend', 2); for (let k = 0; k < 4; k++) deckAdd(i, 'tactic:heavy_blow'); for (let k = 0; k < 3; k++) deckAdd(i, 'tactic:charge'); for (let k = 0; k < 2; k++) deckAdd(i, 'tactic:mend'); const d = deckAt(i);
            o.n = [repDeckN(d, 'grudge'), repDeckN(d, 'honeybane'), repDeckN(d, 'kelvin')]; o.none = [repSponsor(d), repCounts(d)]; o.set = [repSponsorSet(i, 'grudge'), repSponsor(d), repCounts(d)]; tacticAdd('charge', 1); deckAdd(i, 'tactic:charge'); o.eight = repCounts(d); tacticAdd('charge', -1); o.owned = [repDeckN(d, 'grudge'), repCounts(d)]; tacticAdd('charge', 1);
            o.bad = [repSponsorSet(i, 'offbrand'), repSponsorSet(i, 'double8'), repSponsorSet(i, 'toString'), repSponsorSet(9, 'grudge'), repSponsor(d)]; o.off = [repSponsorSet(i, null), 'sponsor' in d]; repSponsorSet(i, 'grudge'); return o; })()`);
        same(JSON.stringify(r), JSON.stringify({ n: [7, 2, 0], none: [null, false], set: [true, 'grudge', false], eight: true, owned: [7, false], bad: [false, false, false, false, 'grudge'], off: [true, false] }), 'the sponsor');
    });
    check('a battle counts against a robot with such a deck; not with too few cards, in the tutorial, the test chamber or the website\'s background; the sponsor not changed in a battle', () => {
        const r = J(`(function(){ const o = {}; followers.slice(0, 3).forEach(f => { f.dead = false; }); __forms(); __fight('carrier_flux'); o.on = !!_repB && _repB.m; o.held = repSponsorSet(deckInUseIndex(), 'kelvin'); const at = () => { const b = repBattleBegin(); _repB = null; return b; }; o.again = at();
            const d = deckActive(), sp = d.sponsor; d.sponsor = 'kelvin'; o.few = at(); d.sponsor = sp; const was = [circuitTutorialOn, testChamberOn, attractOn]; circuitTutorialOn = () => true; o.tut = at(); circuitTutorialOn = was[0]; testChamberOn = () => true; o.tc = at(); testChamberOn = was[1]; attractOn = () => true; o.web = at(); attractOn = was[2];
            const L = _cb.foes.map(a => a.circuitRobot); _cb.foes.forEach(a => { a.circuitRobot = null; }); o.wild = at(); _cb.foes.forEach((a, i) => { a.circuitRobot = L[i]; }); return o; })()`);
        same(JSON.stringify(r), JSON.stringify({ on: 'grudge', held: false, again: true, few: false, tut: false, tc: false, web: false, wild: false }), 'when');
    });

    group('counted, in battles of cards');
    run("globalThis.__who = 'brak';");   // (a robot with three)
    check('GRUDGE HEAVY: its cards on an attack, two on one, pushes back, OVERLOAD, half a health in one hit, the knocked out', () => {
        const r = J(`(function(){ const o = {}; { globalThis.__who = null; const { f, a } = __one(['heavy_blow', 'breakthrough'], []); globalThis.__who = 'brak'; a.health = a.maxHealth = 1e6; __give(f, __el6); __rep('grudge'); cardBattlePlay(f, 'basic', null, a); cardBattleModify(f, 'heavy_blow', 'basic'); cardBattleModify(f, 'breakthrough', 'basic'); o.plan = Object.keys(_repB.n).length; f._cbFocus = 2; __round(); o.a = __n('play', 'play2', 'two', 'hit', 'hitc'); o.back = _repB.n.back > 0; o.spend = _repB.n.spend; }
            { const { f, a } = __one(['heavy_blow'], []); __give(f, __el6); __rep('grudge'); _cb.tc.way = { heavy_blow: 'over' }; cardBattlePlay(f, 'basic', null, a); cardBattleModify(f, 'heavy_blow', 'basic'); o.w = cardRound(_cb).map(c => c.way).join(); repPlan(); o.over = CARD_WAYS.heavy_blow && CARD_WAYS.heavy_blow.over ? __n('over') : 'none'; }
            { const { f, a } = __one([], []); __rep('grudge'); const L = _cb.foes.filter(_cbFoeOk); L.forEach(e => { e.health = e.maxHealth = 100; }); __blow(f, L[0], 49); o.h49 = __n('half'); __blow(f, L[0], 50); o.h50 = __n('half'); __blow(f, L[0], 60); o.hleft = __n('half'); L[0].health = 0; L[0].dead = true; cardBattleFelled(L[0], f); repFelled(L[0], f); o.ko1 = __n('ko', 'ko2r', 'ko2a'); L[1].health = 0; L[1].dead = true; cardBattleFelled(L[1], f); o.ko2 = __n('ko', 'ko2r', 'ko2a');
              if (L[2]) { _cb.round++; L[2].health = 0; L[2].dead = true; L[2].toxicWeakened = 50; repSweep(); } o.ko3 = [L.length, __n('ko', 'ko2r', 'ko2a', 'kopoison')]; } return o; })()`);
        same(r.plan, 0, 'nothing counted while you plan'); same(r.a, '2,1,1,1,1', 'two cards on one attack'); ok(r.back, 'pushed back'); ok(r.spend >= 2, 'spent ' + r.spend); ok(r.over === 'none' || r.over === 1, 'OVERLOAD ' + r.over + ' ' + r.w);
        same([r.h49, r.h50, r.hleft].join(), '0,1,1', 'half of all its health; what is left of it does not make a half'); same(r.ko1, '1,0,0', 'one, once'); same(r.ko2, '2,1,1', 'two, by one attack'); if (r.ko3[0] > 2) same(r.ko3[1], '3,1,1,1', 'a poison\'s own, by the sweep');
    });
    check('a card taken back, or an order undone, is not counted; an energy given back is not spent', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one(['heavy_blow'], []); __give(f, __el6); __rep('grudge'); cardBattlePlay(f, 'basic', null, a); cardBattleModify(f, 'heavy_blow', 'basic'); while (cardBattleUndo()) ; o.left = cardRound(_cb).length; __round(); o.n = __n('play', 'hitc', 'two'); return o; })()`);
        same(r.left + ':' + r.n, '0:0,0,0', 'nothing');
    });
    check('MOTHERWALL: a guard\'s hit stopped, blocked, WARRANTY, whom it guarded; HOLD THE LINE; INTERCEPT\'s one; three blocked in a round; a round unhurt', () => {
        const r = J(`(function(){ const o = {}; const foe = () => _cb.foes.filter(_cbFoeOk), hit = (t, s) => { _cb.turn = { who: 'foe', a: s }; };
            { const { f, a } = __one(['perfect_block'], []); __give(f, ['core', 'core', 'core']); __rep('motherwall'); cardBattlePlay(f, 'chance', 'perfect_block', null); repPlan(); hit(f, a); applyDamage(f, 50, a, null, false, false, { which: 'main', stat: 'atk', type: 'crushing' }); applyDamage(f, 50, a, null, false, false, { which: 'main', stat: 'atk', type: 'crushing' }); o.pb = __n('play', 'stop', 'block'); o.who = _repB.who.size;
              const L = foe(); hit(f, L[1]); applyDamage(f, 50, L[1], null, false, false, { which: 'main', stat: 'atk', type: 'crushing' }); _cb.turn = { who: 'foe', a: L[0] }; applyDamage(f, 50, L[0], null, false, false, { which: 'main', stat: 'atk', type: 'crushing' }); o.three = __n('stop', 'block', 'block3'); }
            { const { f, a } = __one(['hold_the_line'], ['core', 'core', 'core']); __rep('motherwall'); cardBattleTeam('hold_the_line'); repPlan(); hit(f, a); applyDamage(f, 50, a); o.hold = [__n('stop'), _repB.who.size, f._cbTeamShield]; hit(f, foe()[1]); applyDamage(f, 50, foe()[1]); o.hold2 = __n('stop'); }
            { const { f, a } = __one(['intercept'], []); __give(f, ['core', 'core', 'core']); const g = _cbSquad().find(u => u !== f); __near(g, a); __rep('motherwall'); cardBattlePlay(f, 'chance', 'intercept', null); repPlan(); o.i0 = [__n('stop'), _repB.who.size]; hit(g, a); o.i = [g && cardBattleCover(g, a) === f, __n('stop'), _repB.who.size]; }
            { const { f, a } = __one([], []); __rep('motherwall'); repRoundOver(); o.quiet = __n('clean'); hit(f, a); cardBattleStruck(f, a); repRoundOver(); o.clean = __n('clean'); cardHurt(f); repRoundOver(); o.hurt = __n('clean', 'stop'); }
            { const { f, a } = __one(['shield_wall'], []); __give(f, ['core', 'core', 'core']); __rep('motherwall'); cardBattlePlay(f, 'chance', 'shield_wall', null); _cb.squad.forEach(u => { u._cbHurtK = 0; }); repPlan(); cardRoundOver(); o.w = __n('warr'); } return o; })()`);
        same(r.pb + '|' + r.who, '1,1,1|1', 'PERFECT BLOCK: one enemy\'s blows, once'); same(r.three, '3,3,1', 'three enemies'); same(JSON.stringify(r.hold) + r.hold2, '["1",3,false]1', 'HOLD THE LINE: the hit it stops, not the next'); same(JSON.stringify([r.i0, r.i]), '[["0",0],[true,"1",1]]', 'INTERCEPT counts as it steps in'); same([r.quiet, r.clean, r.hurt].join('|'), '0|1|1,0', 'a round nobody attacked is no feat; one hurt neither'); same(r.w, '1', 'WARRANTY');
    });
    check('MOREWATT!: energy harvested off a follower (its UNDO takes it back, one put on this round is none), got with its cards, drawn, spent, on everyone, Ultimates', () => {
        const r = J(`(function(){ const o = {}; { const { f, a } = __one([], ['fire']); __rep('morewatt'); __give(f, ['core', 'fire']); _cb.inst.level = 4; cardBattleEnergyBank(f, 0); o.h = __n('gather'); cardBattleUndo(); o.u = __n('gather'); cardBattleAttach('fire', f); const at = _cbEnNwOf(f).indexOf(true); cardBattleEnergyBank(f, at); o.nw = __n('gather'); }
            { const { f } = __one(['kindle'], []); __rep('morewatt'); _cb.pile = []; _cb.tc.pool = []; _cb.en.pool = []; cardBattlePlay(f, 'chance', 'kindle', null); o.k = __n('gather', 'gatherc', 'drawc'); }
            { __one(['power_share'], ['fire', 'fire', 'fire']); __rep('morewatt'); cardBattleTeam('power_share'); o.p = __n('gather', 'gatherc'); } { __one(['power_share'], ['fire', 'fire', 'fire']); __rep('kelvin'); cardBattleTeam('power_share'); o.not = __n('gather', 'gatherc'); }
            { const { f } = __one(['capacitor'], ['fire', 'fire']); _cb.en.pool = ['fire', 'fire']; _cb.tc.pool = ['mend']; _cb.pile = ['t', 'e', 'e']; __rep('morewatt'); cardBattlePlay(f, 'chance', 'capacitor', null); o.d = __n('drawc', 'gatherc'); }
            { const { f } = __one([], ['fire', 'fire', 'fire']); __rep('morewatt'); const L = _cbSquad(); cardBattleAttach('fire', L[0]); cardBattleAttach('fire', L[1]); repPlan(); o.two = __n('onall'); cardBattleAttach('fire', L[2]); repPlan(); o.all = __n('onall'); }
            { const { f, a } = __one([], []); __give(f, __el6.concat(__el6)); __rep('morewatt'); cardBattlePlay(f, 'ult', null, a); o.u0 = __n('ult'); __round(); o.u1 = __n('ult', 'ult2'); repPlayed('ult', { f, mods: null }); o.u2 = __n('ult', 'ult2'); } return o; })()`);
        same([r.h, r.u, r.nw].join(), '1,0,0', 'harvested, undone, only just put on'); same(r.k, '1,1,0', 'KINDLE'); same(r.p, '3,3', 'POWER SHARE, its price not taken off'); same(r.not, '3,0', 'another sponsor\'s: energy, not with its cards'); same(r.d, '3,2', 'CAPACITOR: three drawn, two of them energy'); same(r.two + r.all, '01', 'on everyone'); same([r.u0, r.u1, r.u2].join('|'), '0|1,0|2,1', 'Ultimates, as they go off');
    });
    check('KELVIN+CROSS: attacks landed once each, from afar, in a row; a miss ends the row; all of yours on one enemy; ON ICE, its UNDO; REFUND', () => {
        const r = J(`(function(){ const o = {}; { const { f, a } = __one([], []); __rep('kelvin'); a.health = a.maxHealth = 1e6; __blow(f, a, 5, ['finish']); cardBattleHurt(a, f, 5); o.one = __n('hit', 'hitc', 'far'); const T = __blow(f, a, 5, ['heavy_blow']); o.two = __n('hit', 'hitc'); const q = _cb.slots.get(f), was = _cbHexDist; _cbHexDist = () => 3; __blow(f, a, 5); _cbHexDist = was; o.far = __n('far') + ':' + _repB.row; _cb.turn = { who: 'act', f }; _cb.miss = { by: f, t: a, p: 0.5 }; _cbMissSay(); _cbMissSay(); _cb.miss = null; o.miss = [_repB.miss, _repB.row, _repB.best]; const L = _cbSquad(); __blow(L.find(u => u !== f), a, 5); o.all0 = __n('allone'); L.forEach(u => __blow(u, a, 5)); o.all = __n('allone'); }
            { const { f, a } = __one([], []); __rep('kelvin'); _cb.tc.iced = 2; repPlan(); _cb.tc.iced = 1; repPlan(); _cb.tc.iced = 3; repPlan(); o.ice = __n('ice'); repBack(_cb, 'refund', 1); repBack({}, 'refund', 1); o.ref = __n('refund'); } return o; })()`);
        same(r.one, '1,1,0', 'one attack, once'); same(r.two, '2,1', 'another company\'s card is not ours'); same(r.far, '1:3', 'three hexes'); same(JSON.stringify(r.miss), '[1,0,3]', 'the row'); same(r.all0 + r.all, '01', 'every one of yours'); same(r.ice + r.ref, '41', 'ON ICE and REFUND');
    });
    check('HONEYBANE: heals with its cards, a follower under half, everyone, poison, two at once and all; DUMP; REFILL; a full follower is not healed', () => {
        const r = J(`(function(){ const o = {}; const hurt = k => _cbSquad().forEach(u => { u.health = u.maxHealth * k; });
            { __one(['restore'], ['blossom', 'blossom', 'blossom']); const f = _cbSquad()[0]; __give(f, ['blossom', 'blossom']); hurt(0.3); __rep('honeybane'); o.p = cardBattlePlay(f, 'chance', 'restore', null); o.a = __n('healc', 'heallow', 'healall'); hurt(1); healUnit(f, 50, f); o.full = __n('healc'); hurt(0.6); healUnit(f, 50, f); o.none = __n('healc'); }
            { const { f, a } = __one([], []); __rep('honeybane'); const L = _cb.foes.filter(_cbFoeOk); L.forEach(e => { e.toxicWeakened = 0; }); applyWeaken(L[0], 200, 0.6); applyWeaken(L[0], 200, 0.6); o.one = __n('poison', 'poison2', 'poisonall'); L.slice(1).forEach(e => applyWeaken(e, 200, 0.6)); o.all = [L.length, __n('poison', 'poisonall'), _repB.n.poison2 > 0]; }
            { const { f, a } = __one(['seep'], []); __give(f, __el6); __rep('honeybane'); const H = cardFoeDeck(f); o.deck = _cbPileLeft(H) > 0; o.d = cardDump(f, 1, 'SEEP'); o.d2 = __n('dumpc'); cardDump(f, 1, 'HEAVY BLOW'); o.d3 = __n('dumpc'); }
            { const { f, a } = __one(['seep'], []); __give(f, __el6); __rep('honeybane'); _cb.tc.way = { seep: 'refill' }; cardBattlePlay(f, 'basic', null, a); cardBattleModify(f, 'seep', 'basic'); repPlan(); o.re = __n('play', 'refill'); } return o; })()`);
        same(r.p, true, 'RESTORE'); same(r.a, '3,3,1', 'the whole squad'); same(r.full + r.none, '33', 'a full one, and a heal by no card of ours'); same(r.one, '1,0,0', 'one poisoned, put on once'); same(r.all[1], r.all[0] + ',1', 'all of them'); ok(r.all[2], 'two at once'); ok(r.deck, 'its deck'); same([r.d, r.d2, r.d3].join(), '1,1,1', 'DUMP with our card'); same(r.re, '1,1', 'REFILL');
    });
    check('ELSEWHERE: swaps, pushes and pulls with its cards, yours or theirs; two enemies in a round; into a wall; from the pile; TRADE and its UNDO; walking; a miss of theirs', () => {
        const r = J(`(function(){ const o = {}; { const { f, a } = __one(['swap'], ['flux', 'flux', 'flux']); const g = _cbSquad().find(u => u !== f); __near(g, a); __give(f, ['flux', 'flux']); __rep('elsewhere'); o.s = [cardBattlePlay(f, 'chance', 'swap', null), __n('movec', 'shove')]; }
            { const { f, a } = __one(['phase_swap_tc'], []); __give(f, ['flux', 'flux', 'flux']); __rep('elsewhere'); o.p = [cardBattlePlay(f, 'chance', 'phase_swap_tc', a), __n('movec', 'shove', 'shove2'), _repB.moved.size]; }
            { const { f, a } = __one(['undertow'], []); const m = _cbSquad().find(u => u.role === 'sniper'); __give(m, ['water', 'water']); __rep('elsewhere'); const e = _cb.foes.filter(_cbFoeOk).find(x => _cbHexDist(m, x) > 1 && _cbHexDist(m, x) <= 3); if (e) { cardBattlePlay(m, 'chance', 'undertow', e); _cbPushes(); o.pull = __n('movec', 'shove', 'back', 'crash'); } else o.pull = 'far'; }
            { const { f, a } = __one([], []); __rep('elsewhere'); const mk = (k, n, x) => Object.assign({ t: a, own: false, to: null, k, n, rep: { card: null } }, x); _cb.turn = { who: 'act', f }; repPushed([mk(2, 2)]); o.a = __n('movec', 'shove', 'back', 'crash'); repPushed([mk(1, 1)]); o.b = __n('shove'); _cb.turn = { who: 'act', f }; repPushed([mk(0, 2)]); o.c = __n('shove', 'crash'); repPushed([mk(1, 1, { own: true, t: f, rep: { card: 'smoke_step' } })]); o.d = __n('movec', 'shove'); repPushed([mk(2, 2, { rep: null })]); o.e = __n('shove');
              repBack(_cb, 'trade', 1); repBack(_cb, 'trade', -1); o.t = __n('trade'); repWalk(f, 3); repWalk(a, 9); o.w = __n('walk'); _cb.turn = { who: 'foe', a }; repMiss(a, f); repMiss(a, f); o.m = __n('dodge'); }
            { const { f, a } = __one([], ['flux', 'flux', 'flux']); __give(f, ['flux', 'flux', 'flux']); __rep('elsewhere'); _cb.round = 2; _cb.tc.used = ['smoke_step']; o.up = cardHereTake('smoke_step'); if (o.up) { o.play = cardBattlePlay(f, 'chance', 'smoke_step', null); repPlan(); o.here = __n('play', 'here'); } } return o; })()`);
        same(JSON.stringify(r.s), '[true,"2,0"]', 'SWAP: two of yours'); same(JSON.stringify(r.p), '[true,"2,2,1",2]', 'PHASE SWAP: two of theirs'); ok(r.pull === 'far' || r.pull === '1,1,0,0', 'UNDERTOW ' + r.pull); same([r.a, r.b, r.c, r.d, r.e].join('|'), '0,1,1,0|1|1,1|1,1|1', 'an attack\'s push once a turn, one stopped dead, a step of its own by our card, theirs not ours'); same(r.t + r.w + r.m, '031', 'TRADE, walking, their miss once');
        ok(!r.up || r.here === '1,1', 'from the discard pile ' + JSON.stringify(r));
    });

    group('the battle over');
    run('globalThis.__who = null; cardBattleReset();');
    check('a whole battle, played and won: the three move on, its shards are paid, the next level begins; a FORFEIT is nothing', () => {
        const r = J(`(function(){ const o = {}; if (cardBattleActive()) cardBattleReset(); const go = () => { if (cardBattleActive()) cardBattleReset(); __steps(300, () => false); followers.forEach(f => { f.dead = false; }); __forms(); return __fight('carrier_flux'); };
            deckReset(); energyReset(); const i = deckNew('W'); for (const id of ['heavy_blow', 'charge']) { tacticAdd(id, 4); for (let k = 0; k < 4; k++) deckAdd(i, 'tactic:' + id); } energyAdd('fire', 12); for (let k = 0; k < 12; k++) deckAdd(i, 'energy:fire'); deckUse(i); repSponsorSet(i, 'grudge');
            const S = _repOf('grudge'); S.p = [4, 2, 2]; go(); _repAdd('play', 3); _repAdd('hitc', 1); shardCount = 100; cardBattleForfeit(); o.run = [S.p.join(), shardCount, !!_repNews, _repB]; cardBattleSurrenderHide();
            go(); o.on = !!_repB; _repAdd('play', 3); _repAdd('hitc', 1); _cb.foes.forEach(a => { a.health = 1; a.maxHealth = 40; a._cbBlock = false; }); let n = 0; while (cardBattleActive() && n++ < 14) { _cb.foes.forEach(a => { if (!a.dead) a.health = 1; }); _cbSquad().forEach(u => { __give(u, __el6); if (!_cb.acted.has(u)) cardBattlePlay(u, 'basic', null, _cb.foes.filter(_cbFoeOk)[0]); }); if (!_cb.playing) cardBattleEndTurn(); __steps(6000, () => !cardBattleActive() || __mine()); }
            o.won = _cb.foes.every(a => a.dead || !(a.health > 0)); o.l = repLevel('grudge'); o.p = S.p.join(); o.news = _repNews && [_repNews.up, _repNews.paid, _repNews.rows.map(x => x.from + '>' + x.to).join()]; o.next = repRows('grudge').map(x => x.text)[0]; o.b = _repB; o.rows = n; return o; })()`);
        same(JSON.stringify(r.run), '["4,2,2",100,false,null]', 'the FORFEIT'); ok(r.on, 'it counted'); ok(r.won, 'won'); same(r.l + ':' + r.p, '1:0,0,0', 'level 1'); same(JSON.stringify(r.news), '[1,30,"4>5,2>3,2>3"]', 'the news'); same(r.next, 'Land 8 attacks with our cards on them', 'the next three'); same(r.b, null, 'over');
    });
    check('what a win asks: by round 5, nobody down, all above half, one miss, everyone moved; none of it for a loss; the top of the ladder', () => {
        const r = J(`(function(){ const o = {}; const end = (m, l, fn) => { const { f } = __one([], []); const B = __rep(m, l); _cb.round = 5; _cbSquad().forEach(u => { u.health = u.maxHealth; }); let res = 'win'; if (fn) res = fn(f, B) || res; repBattleEnd(res); return repLevel(m) + ':' + _rep[m].p.join(); };
            o.r5 = end('grudge', 3); o.r6 = end('grudge', 3, () => { _cb.round = 6; }); o.up = end('motherwall', 1); o.down = end('motherwall', 1, f => { f.dead = true; f.health = 0; }); o.half = end('motherwall', 4); o.nohalf = end('motherwall', 4, f => { f.health = f.maxHealth / 2; }); o.aim = end('kelvin', 2, (f, B) => { B.miss = 1; }); o.noaim = end('kelvin', 2, (f, B) => { B.miss = 2; });
            o.mv = end('elsewhere', 4, (f, B) => { _cb.foes.forEach(a => B.moved.add(a)); }); o.nomv = end('elsewhere', 4); o.loss = end('motherwall', 1, () => 'loss'); o.lost = end('motherwall', 1, (f, B) => { B.n.stop = 5; return 'loss'; }); o.gone = end('motherwall', 1, (f, B) => { B.n.stop = 5; return null; }) ;
            o.row = end('kelvin', 4, (f, B) => { B.row = 4; B.best = 9; }) + '/' + _rep.kelvin.row; o.row2 = end('kelvin', 4, (f, B) => { B.row = 1; B.best = 10; }); o.who = end('motherwall', 2, (f, B) => { B.who = new Set(['a', 'b']); }) + '/' + _rep.motherwall.who.join();
            const s0 = shardCount; o.top = end('grudge', 4, (f, B) => { B.n = { over: 99, ko: 99, ko2a: 9 }; }); o.paid = shardCount - s0; o.rows = repRows('grudge').length; o.off = repOff('grudge'); { __one([], []); const S = _rep.grudge; _repB = Object.assign({}, { m: 'grudge', n: { ko: 5 }, r: null, t: null, down: new Set(), moved: new Set(), row: 0, best: 0, who: new Set(), paid: [], miss: 0 }); const s1 = shardCount; repBattleEnd('win'); o.after = repLevel('grudge') + ':' + (shardCount - s1); } return o; })()`);
        same([r.r5, r.r6].join(), '3:0,0,1,3:0,0,0', 'by round 5'); same([r.up, r.down].join(), '1:0,0,1,1:0,0,0', 'nobody down'); same([r.half, r.nohalf].join(), '4:0,0,1,4:0,0,0', 'above half'); same([r.aim, r.noaim].join(), '2:0,0,1,2:0,0,0', 'one miss'); same([r.mv, r.nomv].join(), '4:0,0,1,4:0,0,0', 'everyone moved');
        same([r.loss, r.lost].join(), '1:0,0,0,1:5,0,0', 'a loss counts what was done, not the win'); same([r.row, r.row2].join(), '4:0,0,4/4,4:0,0,10', 'a row goes on; ten is ten'); same(r.who, '2:2,0,0/a,b', 'whom you guarded is remembered'); same([r.top, r.paid, r.rows, r.off, r.after].join('|'), '5:0,0,0|150|0|0.25|5:0', 'the top');
    });

    group('the lower prices (js/cards.js shopPrice, packPrice)');
    check('5% a level on its single cards, gear, packs and boxes; what a card is worth and what a sale pays the same', () => {
        const r = J(`(function(){ if (cardBattleActive()) cardBattleReset(); repReset(); const g = CARD_MAKERS.grudge.gear.split(' ').find(id => equipCard(id) && shopValue(id) > 0), t = 'tactic:heavy_blow', k = 'tactic:mend', e = 'energy:fire', P = Object.assign({}, EQUIP_PACK, { maker: 'grudge', price: 100 }), o = {}; o.v = [shopValue(t), shopPrice(t) === shopValue(t), shopPrice(g) === shopValue(g), packPrice(P)]; const v = shopValue(t), gv = shopValue(g), s = shopSellPrice(t);
            _repOf('grudge').l = 2; o.two = [shopPrice(t) === Math.round(v * 0.9), shopPrice(g) === Math.round(gv * 0.9), packPrice(P), shopBoxPrice(P) === 90 * EQUIP_MARKET.box.pays, shopPrice(k) === shopValue(k), shopPrice(e) === shopValue(e), shopSellPrice(t) === s, shopValue(t) === v, packPrice(EQUIP_PACK) === EQUIP_PACK.price]; _repOf('grudge').l = 5; o.five = [shopPrice(t) === Math.round(v * 0.75), packPrice(P)];
            const p = shopPrice(t); shardCount = p - 1; o.why = shopBuyWhyNot(t); o.no = shopBuy(t); shardCount = p; const n = shopOwned(t); o.buy = [shopBuy(t), shardCount, shopOwned(t) - n]; o.gain = shopSellPrice(t) < p; return o; })()`);
        same(J(`(function(){ repReset(); _repOf('grudge').l = 4; const L = EQUIP_PACKS_MAKER.map(p => packPrice(p)), P = equipPackById('grudge'); shardCount = 80; const a = [equipPackWhyNot(P), equipPackWhyNot(equipPackById('kelvin')) !== null, !!equipPackOpen(7, P), shardCount]; shardCount = 400; const b = [shopBoxPrice(P), !!shopBoxOpen(P, 7), shardCount, packPrice(EQUIP_PACK3) === EQUIP_PACK3.price]; repReset(); return [L, a, b].join('|'); })()`), '80,100,100,100,100,100,100|,true,true,0|400,true,0,true', 'the companies\' own packs, bought at it (js/cards.js EQUIP_PACKS_MAKER)');
        same(r.v.slice(1).join(), 'true,true,100', 'full price at first'); same(r.two.join(), 'true,true,90,true,true,true,true,true,true', 'level 2'); same(r.five.join(), 'true,75', 'level 5'); same(r.why + r.no, 'NEED ◆1 MOREfalse', 'one short'); same(r.buy.join(), 'true,0,1', 'bought at it'); ok(r.gain, 'never sold for more than it cost');
    });

    group('the save');
    check('levels, counts, the row, whom you guarded and each deck\'s sponsor; kept over a NEW GAME with your cards; anything odd read past', () => {
        const r = J(`(function(){ const o = {}; deckReset(); const i = deckNew('A'), k = deckNew('B'); repSponsorSet(i, 'kelvin'); _repOf('kelvin').l = 4; _repOf('kelvin').p = [3, 7, 2]; _repOf('kelvin').row = 2; _repOf('motherwall').l = 2; _repOf('motherwall').p = [2, 0, 0]; _repOf('motherwall').who = ['u1', 'u2']; _repOf('grudge');
            const s = JSON.parse(JSON.stringify([deckSaveCollect(), repSaveCollect()])), keep = JSON.parse(JSON.stringify(cardsKeepCollect())); o.co = Object.keys(s[1].co).join(); deckSaveApply(s[0]); o.wiped = repLevel('kelvin'); repSaveApply(s[1]); o.back = [repSponsor(deckAt(0)), repSponsor(deckAt(1)), JSON.stringify(_rep.kelvin), _rep.motherwall.who.join()];
            const g = localStorage.getItem(DECKS.keepKey); localStorage.setItem(DECKS.keepKey, JSON.stringify(keep)); deckReset(); o.ng = [cardsKeepApply(), repLevel('kelvin'), repSponsor(deckAt(0))]; if (g) localStorage.setItem(DECKS.keepKey, g); else localStorage.removeItem(DECKS.keepKey);
            const bad = [undefined, null, 5, 'x', { v: 2, co: { grudge: { l: 3 } } }, { v: 1, co: null }, { v: 1, co: { grudge: 7, toString: { l: 5 }, kelvin: { l: 99, p: 'x' }, honeybane: { l: -3, p: [1e9, NaN, 'a'] }, elsewhere: { l: 1.9, p: [2] }, motherwall: { l: 0, p: [99, 99, 99] } } }]; o.bad = bad.map(b => { repSaveApply(b); return REP_MAKERS.map(m => repLevel(m)).join('') + (_rep.honeybane ? _rep.honeybane.p.join() : ''); });
            deckSaveApply({ v: 1, decks: [{ name: 'X', cards: {}, sponsor: 'offbrand' }, { name: 'Y', cards: {}, sponsor: 'elsewhere' }], use: 0, starter: null, starters: [] }); o.sp = [repSponsor(deckAt(0)), repSponsor(deckAt(1))]; return o; })()`);
        same(r.co, 'motherwall,kelvin'.split(',').reverse().join(), 'only where you have begun'); same(r.wiped, 0, 'the reset empties it'); same(JSON.stringify(r.back), JSON.stringify(['kelvin', null, '{"l":4,"p":[3,7,2],"row":2,"who":[]}', 'u1,u2']), 'back'); same(JSON.stringify(r.ng), '[true,4,"kelvin"]', 'a NEW GAME');
        same(JSON.stringify(r.bad), JSON.stringify(['000000', '000000', '000000', '000000', '000000', '000000', '0105015,0,0'.replace('0105015', '010501' + '5')]), 'odd records'); same(JSON.stringify(r.sp), '[null,"elsewhere"]', 'an odd sponsor');
    });

    group('on the screen, in a real browser');
    { const r = realPage(`(function(){ const put = o => { const e = document.createElement('pre'); e.id = '__tc'; e.textContent = JSON.stringify(o); document.body.appendChild(e); }; const t = setInterval(() => { if (typeof STARTUP === 'undefined' || STARTUP.state !== 'done') return; clearInterval(t); const o = {}; try { const q = s => document.querySelector(s), box = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
            gameState.running = true; deckReset(); starterGive('rush'); cardsOpen(); _cdTab = 'decks'; _cdDeckEdit = 0; _cdDeckFull = 'deck'; cardsRender(true); o.none = q('.rp-s').textContent; q('.rp-s').click(); o.full = _cdDeckFull; o.co = document.querySelectorAll('.rp-c').length; o.hint = !!q('.rp-none'); q('.rp-c[data-maker=kelvin]').click(); o.warn = q('.rp-warn') && q('.rp-warn').textContent; q('.rp-c[data-maker=grudge]').click(); o.on = [deckAt(0).sponsor, !!q('.rp-warn'), document.querySelectorAll('.rp-q').length, q('.rp-c.on').getAttribute('data-maker')];
            const p = q('.rp'), P = box(p); o.fit = Array.from(p.querySelectorAll('.rp-n, .rp-r, .rp-t, .rp-lv, .rp-x')).filter(e => { const b = box(e); return b[0] < P[0] - 1 || b[2] > P[2] + 1 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'; }).map(e => e.className + ':' + e.textContent); o.scroll = p.scrollHeight <= p.clientHeight + 1; o.tap = Array.from(p.querySelectorAll('button')).every(b => b.getBoundingClientRect().height >= 44);
            q('.rp-x').click(); o.shut = !q('.rp') && /GRUDGE HEAVY/.test(q('.rp-s').textContent) && /12 CARDS/.test(q('.rp-s').textContent); cardsClose(); repNewsShow({ m: 'grudge', paid: 10, up: 1, rows: repRows('grudge').map(x => ({ text: x.text, need: x.need, from: 0, to: x.need, pay: x.pay })) }); const N = q('#repNews'); o.news = [/\\+◆10 SHARDS/.test(N.textContent), /LEVEL 1/.test(N.textContent), N.querySelectorAll('.rp-q.done').length, box(N)[0] >= 0 && box(N)[2] <= innerWidth]; N.click(); o.gone = !q('#repNews'); } catch (e) { o.err = e.message; } put(o); }, 100); })()`, '1180,820');
      check('the strip, the page and the news after a battle: picked by taps, nothing cut off, every button big enough for a finger', () => { ok(r, 'a browser'); same(r.err, undefined, 'error'); ok(/NO SPONSOR YET/.test(r.none), r.none); same(r.full + r.co + r.hint, 'coll6true', 'the page'); ok(/NOT COUNTING YET/.test(r.warn), 'too few of its cards: ' + r.warn); same(JSON.stringify(r.on), '["grudge",false,3,"grudge"]', 'picked'); same(JSON.stringify(r.fit), '[]', 'cut off'); ok(r.scroll, 'no scrolling'); ok(r.tap, 'finger'); ok(r.shut, 'shut'); same(JSON.stringify(r.news) + r.gone, '[true,true,3,true]true', 'the news'); }); }

    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
