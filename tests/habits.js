// THE SPECIES' HABITS (js/habits.js; docs/CARD-REDESIGN.md §7; the owner, 2026-12-28, "That sounds great." of building them): REBUILD (GOLEM), SHED (SPINE-LEG), RETURN (ELEMENTAL), HOLD and PEARL
// (MOLLUSK), SOAK UP (JELLY), FETCH (DRONE): yours, a Circuit robot's, taken back, on the screen.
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
    /* a battle of your first round: your Brawler, Mage and Technician as the forms named; your hand, bank, energy and piles empty; `spend` puts energy in both sides' decks so what is spent is a card of the deck */
    run(`globalThis.__hab = (forms, who) => { if (who) globalThis.__who = who; __go(); globalThis.__who = null; __set([], []); const L = ['brawler', 'sniper', 'camper'].map(r => _cbSquad().find(u => u.role === r)); (forms || []).forEach((F, i) => { if (F) { L[i].evolved = F[0]; L[i].element = F[1]; } });
            for (const H of [_cb, _cb.rob]) { H.en.used = []; H.tc.used = []; for (const e of ELEMENTS.map(x => x.id).concat('none', 'neutral')) H.en.total[e] = 60; cardPileMark(H); } CIRCUIT_DECK88.on = false; const a = _cb.foes.filter(_cbFoeOk)[0]; return { b: L[0], m: L[1], t: L[2], a, F: _cb.foes.filter(_cbFoeOk) }; };
        globalThis.__put = (u, els) => { const H = _cbHolderOf(u); H.en.on.set(u, els.slice()); return u; }; globalThis.__on1 = u => (_cbHolderOf(u).en.on.get(u) || []).join(); globalThis.__deck = H => H.en.pool.concat(H.tc.pool).length;
        globalThis.__old = (H, tc, en) => { H.tc.used = tc.slice(); H.en.used = en.slice(); cardPileMark(H); };
        globalThis.__tot = H => { const D = _cbDiscardOf(H); return _cbPileLeft(H) + H.en.hand.length + H.tc.hand.length + _cbStoreOf(H).length + D.tactic.length + H.en.used.length + __on(H) + H.tc.dull.length + H.en.dull.length; };`);

    group('WHO HAS WHICH');
    check('every evolved form with a species has its species\' habit; an egg has none; each says its name, its rule and its short form', () => {
        same(J(`Object.keys(EQUIP_FORM_SUBCLASS).filter(e => !HABITS[EQUIP_FORM_SUBCLASS[e]])`).length, 0, 'forms without'); same(J(`EQUIP_SUBCLASSES.every(s => { const D = HABITS[s.id]; return D && D.name && D.rule && D.short && D.who; })`), true, 'all six');
        same(J(`habitOf({ role: 'brawler', element: 'fire' })`), null, 'an egg'); same(J(`['quillstone', 'seeper', 'maw', 'hornshell', 'mimic', 'staticorb'].map(e => habitDef({ evolved: e }).name)`).join(), 'REBUILD,SHED,RETURN,PEARL,SOAK UP,FETCH', 'one of each');
    });

    group('REBUILD (a GOLEM)');
    check('a block that holds: the last guard card from before this round back into the deck; once a round; with none, the last energy; nothing for a hit it does not block, an elemental one, this round\'s cards', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([['quillstone', 'fire']]); const hit = (t, D) => applyDamage(w.b, 10, w.a, null, false, false, t || DMG_HIT_SMASH); __old(_cb, ['brace', 'bastion', 'jab'], ['fire', 'water']); _cb.tc.used.push('gabion'); const d0 = __deck(_cb), all = __tot(_cb);
            hit(); o.none = _cb.tc.used.join(); w.b._cbBlock = { half: 0.5 }; hit({ type: 'elemental', element: 'fire' }); o.el = _cb.tc.used.join(); hit(); o.one = _cb.tc.used.join() + '/' + _cb.tc.pool.includes('bastion') + '/' + (__deck(_cb) - d0) + '/' + (__tot(_cb) === all); hit(); o.twice = _cb.tc.used.join(); o.log = __log(/REBUILD/).join('|');
            _cb.round++; cardPileMark(_cb); _cb.tc.used = ['jab']; hit(); o.en = _cb.en.used.join() + '/' + (__deck(_cb) - d0); _cb.round++; _cb.tc.used = []; _cb.en.used = []; cardPileMark(_cb); hit(); o.empty = __log(/REBUILD/).length; _cb.round++; w.m._cbBlock = { half: 0.5 }; __old(_cb, ['brace'], []); applyDamage(w.b, 10, w.m, null, false, false, DMG_HIT_SMASH); o.own = _cb.tc.used.join(); return o; })()`);
        same(r.none, 'brace,bastion,jab,gabion', 'not blocking'); same(r.el, r.none, 'all Elemental'); same(r.one, 'brace,jab,gabion/true/1/true', 'the last guard card'); same(r.twice, 'brace,jab,gabion', 'once a round'); ok(/REBUILD \u00b7 BASTION BACK INTO YOUR DECK/.test(r.log), r.log); same(r.en, 'fire/2', 'the last energy'); same(r.empty, 2, 'an empty pile'); same(r.own, 'brace', 'not from its own side');
    });
    check('a robot\'s GOLEM the same, into its own deck', () => {
        const r = J(`(function(){ const w = __hab([]); const g = w.F[0], R = _cb.rob; g.evolved = 'rotshard'; g.element = 'toxic'; g._cbBlock = { half: 0.5 }; __old(R, ['brace'], []); const n = __deck(R); applyDamage(g, 10, w.b, null, false, false, DMG_HIT_SMASH); return [R.tc.used.length, __deck(R) - n, __log(/REBUILD/).join()].join(';'); })()`);
        ok(/^0;1;.*REBUILD \u00b7 BRACE BACK INTO ITS DECK/.test(r), r);
    });

    group('SHED (a SPINE-LEG)');
    check('an attack with energy on it drops 1, another element\'s first, and hits 30% harder; without any, neither; its next attack sheds anew', () => {
        const r = J(`(function(){ const o = {}; const go = els => { const w = __hab([['seeper', 'toxic']]); for (const e of w.F) e.health = e.maxHealth = 1e7; __near(w.b, w.a); if (els.length) __put(w.b, els); globalThis.__D = 0; const T = _cb.turn; habitShed(w.b); _cb.turn = { who: 'act', f: w.b, kind: 'basic' }; const m = habitDamageMult(w.b), mm = habitDamageMult(w.m); const h = w.a.health; applyDamage(w.a, 100, w.b, null, false, false, DMG_HIT_SMASH); const d = h - w.a.health; _cb.turn = T; return { m, mm, d, on: __on1(w.b), used: _cb.en.used.join(), after: habitDamageMult(w.b) }; };
            o.a = go(['toxic', 'fire', 'toxic']); o.b = go(['toxic']); o.c = go([]); return o; })()`);
        same([r.a.m, r.a.mm, r.a.on, r.a.used, r.a.after].join(';'), '1.3;1;toxic,toxic;fire;1', 'another element\'s'); same([r.b.on, r.b.used].join(';'), ';toxic', 'its own'); same([r.c.m, r.c.used].join(';'), '1;', 'none'); ok(Math.abs(r.a.d / r.c.d - 1.3) < 0.02, 'the blow ' + r.a.d + ' / ' + r.c.d);
    });
    check('in a round played out: yours and a robot\'s shed as they attack, once an attack, said in the log', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([['seeper', 'toxic']]); const e = w.F[0]; __near(w.b, w.a); __put(w.b, ['toxic', 'toxic']); w.b._cbNoMiss = true; for (const g of w.F) { g.evolved = 'blightspider'; g.element = 'toxic'; __near(g, w.b); __put(g, ['toxic', 'toxic', 'toxic', 'toxic']); }
            const bank0 = _cbStoreOf(_cb).filter(x => x === 'toxic').length; o.play = cardBattlePlay(w.b, 'basic', null, w.a); o.run = __end(); o.you = __log(/SHED/).filter(t => /SEEPER/.test(t)).join('|'); o.foe = __log(/SHED/).filter(t => !/SEEPER/.test(t)).length; o.left = __on1(w.b).split(',').filter(x => x === 'toxic').length + _cbStoreOf(_cb).filter(x => x === 'toxic').length - bank0; return o; })()`);   /* (the one not dropped: still on it, or in your bank once the round is over: ENERGY ON A CREATURE, 2026-12-28) */
        ok(r.play && r.run, JSON.stringify(r)); ok(/SEEPER \u00b7 SHED \u00b7 1 TOXIC ENERGY \u00b7 \+30%$/.test(r.you), r.you); same(r.left, 1, 'one dropped, one kept (on it or in your bank)'); ok(r.foe >= 1, 'the robot\'s: ' + r.foe);
    });

    group('RETURN (an ELEMENTAL)');
    check('the first energy of its own element it paid goes back into the deck at END TURN: once a round, one energy never twice, its order plays all the same', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([['maw', 'ice'], ['embercowl', 'fire']]); __near(w.b, w.a); __near(w.m, w.a); __put(w.m, ['fire', 'fire']); _cb.en.hand = []; const all = __tot(_cb), mv = _cbAllCards(w.b).find(c => c.kind === 'move'); __put(w.b, ['ice', 'ice', 'ice', 'ice']); const n = cardBattleCost(w.b, 'move', mv.id); o.pay = [cardBattlePlay(w.b, 'move', mv.id, w.a), n, _cb.en.used.length].join(); o.all0 = __tot(_cb);
            const m = _cb.orders[0].paid; o.mage = cardBattlePlay(w.m, 'basic', null, w.a); const home0 = _cb.tc.home | 0; o.end = cardBattleEndTurn(); o.home = (_cb.tc.home | 0) - home0; o.paid = m.length; o.worth = _cbPaidWorth(m); o.log = __log(/RETURN/).join('|'); o.again = habitReturn(_cb); o.done = __steps(6000, __mine); o.all = __tot(_cb) - o.all0; o.shot = __log(/FROST MAW \\u00b7/).join('|'); return o; })()`);
        ok(/^true,(\d),\1$/.test(r.pay) && r.mage && r.end && r.done, JSON.stringify(r)); ok(/FROST MAW \u00b7 RETURN \u00b7 1 ICE ENERGY BACK INTO YOUR DECK/.test(r.log), r.log); same(r.home, (r.log.match(/RETURN/g) || []).length, 'each once'); same(r.again, 0, 'not again'); same(r.paid, r.worth - 1, 'off its price, still paid for'); same(r.all, 0, 'no card made or lost');
    });
    check('an energy of another element does not come back; a robot\'s too, its Mage\'s basic hit paid mid-round as the round is over', () => {
        const r = J(`(function(){ const o = {}; let w = __hab([['maw', 'ice']]); const paid = ['water', 'fire']; for (const e of paid) _cb.en.used.push(e); paid.f = w.b; cardPaidNote(_cb, paid); o.no = habitReturn(_cb); const R = _cb.rob, g = w.F[0]; g.evolved = 'embercowl'; g.element = 'fire'; g.role = 'sniper'; __put(g, ['fire', 'fire']); R.en.hand = []; _cbStoreOf(R).length = 0; const p = _ccPay(g, 1, null); const n = __deck(R); circuitCardsRoundEnd(); o.rob = [p.length, __deck(R) - n, R.en.used.length, __log(/RETURN/).join()].join(); return o; })()`);
        same(r.no, 0, 'another element'); ok(/^0,1,0,.*RETURN \u00b7 1 FIRE ENERGY BACK INTO ITS DECK/.test(r.rob), r.rob);
    });
    check('an order cancelled in the round gives back only what is still spent', () => {
        const r = J(`(function(){ const w = __hab([['maw', 'ice']]); _cb.en.hand = ['ice', 'ice', 'ice']; const p = _cbEnPay(w.b, 'move', _cbAllCards(w.b).find(c => c.kind === 'move').id), n = p.length, t = __tot(_cb); habitReturn(_cb); _cb.playing = true; _cbEnRefund(w.b, p); _cb.playing = false; return [n - __on(_cb), __tot(_cb) - t, _cb.en.used.length].join(); })()`);
        same(r, '1,0,0', 'one back in the deck, the rest on it');
    });

    group('HOLD AND PEARL (a MOLLUSK)');
    check('any element stays on it; after two rounds one is a pearl, one at a time; energy put on after the old was spent has its own two rounds', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([null, ['hornshell', 'water']]); const f = w.m, g = w.b; g.evolved = 'maw'; g.element = 'ice'; _cb.en.hand = ['fire', 'water', 'fire']; cardBattleAttach('fire', f); o.say = __say(); cardBattleAttach('water', f); cardBattleAttach('fire', g); const over = () => { habitPlanOver(_cb); _cbEnNwClear(); _cbEnLapse(); _cb.round++; };
            over(); o.r2 = [__on1(f), __on1(g), habitPearl(f)].join('/'); over(); o.r3 = [__on1(f), habitPearl(f), habitPearlAt(f), habitWorth(f, _cb.en.on.get(f)), _cbEnCount(f)].join('/'); o.log = __log(/PEARL/).join('|'); over(); o.r4 = habitPearl(f) + '/' + __log(/PEARL/).length;
            const h = __hab([null, ['hornshell', 'water']]).m; _cb.en.hand = ['fire']; cardBattleAttach('fire', h); over(); _cb.en.on.delete(h); _cb.en.hand = ['fire']; cardBattleAttach('fire', h); over(); o.anew = String(habitPearl(h)); over(); o.anew2 = habitPearl(h); return o; })()`);
        ok(/FIRE ENERGY \u00b7 KEPT/.test(r.say), r.say); same(r.r2, 'fire,water//', 'kept, and another species\' not'); same(r.r3, 'fire,water/fire/0/3/3', 'a pearl as round 3 begins, worth 2'); ok(/HORNSHELL \u00b7 PEARL \u00b7 ITS FIRE ENERGY NOW PAYS FOR 2/.test(r.log), r.log); same(r.r4, 'fire/1', 'one at a time'); same(r.anew, 'null', 'put on anew'); same(r.anew2, 'fire', 'then its own two rounds');
    });
    check('it pays 2 of anything that costs 2 or more, first; 1, last, of what costs 1; UNDO gives the pearl back; a card asking another element does not take it when the ask would go unmet', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([null, ['hornshell', 'water']]); const f = w.m, mv = _cbAllCards(f).find(c => c.kind === 'move').id, n = cardBattleCost(f, 'move', mv); const pearl = (els, p) => { __put(f, els); _hbRec(f).pearl = p; _cb.en.used = []; };
            _cb.en.hand = ['water', 'water', 'water']; pearl(['fire', 'water'], 'fire'); const P = _cbEnPlan(f, 'move', mv); o.plan = [n, P.pearl, P.on.join('.'), P.hand.length].join(); const p = _cbEnPay(f, 'move', mv); o.paid = [p.length, p.worth, p.pearl, habitPearl(f), __on1(f)].join(); _cbEnRefund(f, p); o.back = [__on1(f), habitPearl(f), _cb.en.hand.length, _cb.en.used.length].join('/');
            _cb.en.hand = []; pearl(['fire', 'water'], 'fire'); const q = _cbEnPay(f, 'basic', null); o.one = [q.join(), q.pearl, habitPearl(f)].join('/'); _cb.en.hand = []; pearl(['fire'], 'fire'); const z = _cbEnPay(f, 'basic', null); o.last = [z.join(), z.pearl, String(habitPearl(f))].join('/');
            pearl(['fire'], 'fire'); o.enough = [cardBattleCost(f, 'move', mv) <= _cbEnCount(f), !!_cbEnPlan(f, 'move', mv)].join(); o.askNo = !!habitPearlPays(f, 2, { el: 'water', k: 1 }) + ',' + !!habitPearlPays(f, 3, { el: 'water', k: 1 }) + ',' + !!habitPearlPays(f, 2, { el: 'fire', k: 1 }) + ',' + !!habitPearlPays(f, 1, null); return o; })()`);
        const n = +r.plan.split(',')[0]; ok(n >= 2, 'its Secondary costs 2 or more: ' + n); same(r.plan, n + ',true,0,' + (n - 2), 'the pearl first'); same(r.paid, [n - 1, n, 'fire', null, 'water'].join(), 'paid'); same(r.back, 'fire,water/fire/3/0', 'given back'); same(r.one, 'water//fire', 'a cost of 1 from the plain one'); same(r.last, 'fire/fire/null', 'the pearl last, as 1'); same(r.askNo, 'false,true,true,false', 'by what a card asks');
        same(r.enough, (n <= 2) + ',' + (n <= 2), 'the pearl alone');
    });
    check('into the bank it is plain, UNDO makes it a pearl again; CONVERTER keeps it a pearl, of its own element; lost with its MOLLUSK', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([null, ['hornshell', 'water']]); const f = w.m; __put(f, ['fire', 'water']); _hbRec(f).pearl = 'fire'; o.b = cardBattleEnergyBank(f, 0) + ':' + habitPearl(f) + ':' + _cbStoreOf(_cb).join(); o.u = cardBattleUndo() + ':' + habitPearl(f) + ':' + __on1(f); habitConvert(f, 'water'); __put(f, ['water', 'water']); _hbRec(f).pearl = 'water'; o.conv = __on1(f) + ':' + habitPearl(f) + ':' + habitPearlAt(f); f.health = 0; f.dead = true; _cbEnLapse(); o.dead = _cb.en.on.has(f); return o; })()`);
        same(r.b, 'true:null:fire', 'banked'); same(r.u, 'true:fire:fire,water', 'undone'); same(r.conv, 'water,water:water:0', 'converted'); same(r.dead, false, 'lost');
    });
    check('a robot\'s MOLLUSK the same: it keeps every element, has its pearl, pays with it, and gets it back when the cast cannot go off', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([]); const R = _cb.rob, g = w.F[0]; g.evolved = 'voidstar'; g.element = 'flux'; R.en.hand = []; _cbStoreOf(R).length = 0; __put(g, ['fire', 'flux']); circuitCardsRoundEnd(); _cb.round++; R.en.hand = []; circuitCardsRoundEnd(); o.p = habitPearl(g) + ':' + __on1(g); o.can = [_ccCan(g, 3, null), _ccCan(g, 4, null), _ccCan(g, 2, null, 1), _ccCan(g, 1, null, 2), _ccOnN(R, g)].join(); const p = _ccPay(g, 2, null); o.pay = p.join() + ':' + habitPearl(g) + ':' + __on1(g); _ccBack(g, p); o.back = habitPearl(g) + ':' + (R.en.on.get(g) || []).length + ':' + R.en.used.length; const q = _ccPay(g, 1, null); o.one = q.join() + ':' + habitPearl(g); return o; })()`);
        same(r.p, 'fire:fire,flux', 'kept, a pearl'); same(r.can, 'true,false,true,false,3', 'what it can pay'); same(r.pay, 'fire:null:flux', 'the pearl for 2'); same(r.back, 'fire:2:0', 'given back'); same(r.one, 'flux:fire', 'a cost of 1');
    });

    group('SOAK UP (a JELLY)');
    check('3% of its health a card that goes back into its side\'s deck, 9% a round; the other side\'s do not count; nor the hand that goes back each round; one knocked out does not heal', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([['jellyram', 'electric']]); const f = w.b; f.maxHealth = 1000; f.health = 500; f._hx = 0; cardDeckIn(_cb.rob, 'e', 'fire'); habitSoakNow(); o.a = f.health; cardDeckIn(_cb, 'e', 'fire'); habitSoakNow(); o.b = f.health; for (let i = 0; i < 5; i++) cardDeckIn(_cb, 't', 'jab'); habitSoakNow(); o.c = f.health; o.n = __log(/SOAK UP/).join('|'); _cb.round++; cardDeckIn(_cb, 'e', 'fire'); habitSoakNow(); o.d = f.health; _cb.round++; _cb.tc.hand = ['jab', 'jab']; _cbHandBack(_cb); habitSoakNow(); o.e = f.health; f.health = 0; f.dead = true; cardDeckIn(_cb, 'e', 'fire'); habitSoakNow(); o.f = f.health; return o; })()`);
        same([r.a, r.b, r.c, r.d, r.e, r.f].join(), '500,530,590,620,620,0', 'health'); ok(/JELLY RAM \u00b7 SOAK UP \u00b7 HEALS 30 HEALTH\|.*HEALS 60 HEALTH/.test(r.n), r.n);
    });

    group('FETCH (a DRONE)');
    check('a tap opens the choice, a card tapped is in the hand at once and its turn is spent; once a battle; the fetched card is not burned', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([['staticorb', 'electric']]); const f = w.b; o.empty = habitFetchAsk(f) + ':' + __say(); __old(_cb, ['focus', 'jab'], ['water']); _cb.tc.used.push('brace'); o.ask = habitFetchAsk(f) + ':' + !!habitFetching() + ':' + __say(); o.new = habitFetchTake('chance', 'brace'); const all = __tot(_cb); o.take = habitFetchTake('chance', 'focus') + ':' + _cb.tc.hand.join() + ':' + _cb.tc.used.join() + ':' + _cb.acted.has(f) + ':' + (__tot(_cb) === all); o.say = __say(); o.turn = cardBattlePlay(f, 'basic', null, w.a) + ':' + __say(); o.end = cardBattleEndTurn(); __steps(6000, __mine); __old(_cb, ['focus'], []); o.again = habitFetchAsk(f) + ':' + __say(); o.gone = (_cb.tc.gone || []).length; return o; })()`);
        ok(/^false:.*YOUR DISCARD PILE IS EMPTY/.test(r.empty), r.empty); ok(/^true:true:.*TAP THE CARD YOU WANT/.test(r.ask), r.ask); same(r.new, false, 'not this round\'s'); same(r.take, 'true:focus:jab,brace:true:true', 'taken'); ok(/STATIC ORB \u00b7 FETCH \u00b7 FOCUS IS IN YOUR HAND/.test(r.say), r.say); ok(/^false:.*FETCH IS ITS TURN/.test(r.turn), r.turn); same(r.end, true, 'END TURN with nothing ordered'); ok(/^false:.*USED THIS BATTLE/.test(r.again), r.again); same(r.gone, 0, 'burned');
    });
    check('UNDO and its own RESET put it back, its turn its own again; not once the card is used; a full hand, a turn given: refused', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([['staticorb', 'electric']]); const f = w.b; __old(_cb, ['hunker'], ['water']); const was = __cnt(); habitFetchAsk(f); habitFetchTake('energy', 'water'); o.mid = _cb.en.hand.join(); o.undo = cardBattleUndo() + ':' + (__cnt() === was) + ':' + _cb.acted.has(f) + ':' + habitFetchLeft(f) + ':' + __say(); habitFetchAsk(f); habitFetchTake('chance', 'hunker'); o.can = cardBattleResetCan(f); o.reset = cardBattleResetUnit(f) + ':' + (__cnt() === was) + ':' + _cb.acted.has(f);
            __old(_cb, ['snack'], []); habitFetchAsk(f); habitFetchTake('chance', 'snack'); w.t.health = w.t.maxHealth / 2; o.use = cardBattlePlay(w.t, 'chance', 'snack', null); o.live = !!habitFetchedNow(f); cardBattleUndo(); o.after = !!habitFetchedNow(f) + ':' + _cb.tc.hand.join();
            const x = __hab([['staticorb', 'electric']]); __old(_cb, ['jab'], []); _cb.tc.hand = ['jab', 'jab', 'jab', 'jab', 'jab', 'jab', 'jab']; o.full = habitFetchAsk(x.b) + ':' + __say(); _cb.tc.hand = []; cardBattlePlay(x.b, 'block'); o.spent = habitFetchAsk(x.b) + ':' + __say(); return o; })()`);
        same(r.mid, 'water', 'an energy'); ok(/^true:true:false:true:.*WATER.*BACK IN YOUR DISCARD PILE/.test(r.undo), r.undo); same(r.can, true, 'RESET may'); same(r.reset, 'true:true:false', 'RESET'); same(r.use, true, 'used'); same(r.live, false, 'not once it is used'); ok(/^true:snack$/.test(r.after) || /^false:/.test(r.after), r.after); ok(/^false:.*YOUR HAND IS FULL/.test(r.full), r.full); ok(/^false:.*BLOCK/.test(r.spent), r.spent);
    });
    check('a robot\'s DRONE that could only walk fetches a card for a form that can use it, once a battle, said as its turn', () => {
        const r = J(`(function(){ const o = {}; const w = __hab([], 'gravel'); const R = _cb.rob, D = w.F[0], S = w.F[1]; o.n = w.F.length; const N = { order: w.F, block: new Set(), hold: new Set(), retreat: new Set(), freeOnly: new Set(), prey: new Map([[S, w.b]]) }; D.evolved = 'divepod'; D.element = 'water'; S.role = 'brawler'; __near(w.b, S); __old(R, ['heavy_blow', 'jab'], []); R.tc.hand = []; R.en.hand = ['rock', 'rock', 'rock']; R.plays = new Map(); const play = { mods: [] }; o.f = _ccFetch(R, N, D, play, w.F) + ':' + R.tc.hand.join() + ':' + play.hold; const p2 = { mods: [] }; __old(R, ['heavy_blow'], []); R.tc.hand = []; o.twice = _ccFetch(R, N, D, p2, w.F); return o; })()`);
        same(r.f, 'true:heavy_blow:FETCH \u00b7 HEAVY BLOW', 'fetched'); same(r.twice, false, 'once');
    });

    group('WHOLE BATTLES');
    check('six rounds with each species on both sides: no card made or lost, nothing thrown', () => {
        const play = () => J(`(function(){ const o = []; const sets = [[['seeper', 'toxic'], ['hornshell', 'water'], ['divepod', 'water']], [['maw', 'ice'], ['voidstar', 'flux'], ['hovershell', 'electric']], [['hydrastone', 'water'], ['thunderhead', 'electric'], ['hammerslug', 'fire']]]; const rob = [['seeper', 'hornshell', 'divepod'], ['jellyram', 'thunderhead', 'gooproxy'], ['quillstone', 'voidstar', 'blightspider']];
            sets.forEach((S, k) => { globalThis.__who = 'gravel'; __go(); globalThis.__who = null; const L = ['brawler', 'sniper', 'camper'].map(x => _cbSquad().find(u => u.role === x)); S.forEach((F, i) => { L[i].evolved = F[0]; L[i].element = F[1]; }); _cb.foes.filter(_cbFoeOk).forEach((g, i) => { if (rob[k][i]) g.evolved = rob[k][i]; }); const count = H => { const M = Object.values(H.en.made || {}).reduce((a, b) => a + b, 0); return __tot(H) + (H.tc.gone || []).length + ((H.tc.ice || []).length || 0) - M; }; const R = _cb.rob, a = count(_cb), b = count(R); let n = 0, said = 0; for (let q = 0; q < 6 && cardBattleActive(); q++) { if (cardSetupYours()) cardSetupDone(); __steps(600, () => __mine() && !_cb.setup);   /* (SETUP, passed) */ for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; for (const f of L) if (!_cb.acted.has(f) && _cb.en.hand.length) cardBattleAttach(_cb.en.hand[0], f); const F = _cb.foes.filter(_cbFoeOk); for (const f of L) if (!_cb.acted.has(f)) { const t = F.find(e => _cbCanHit(f, e, 'basic')) || F[0]; if (!cardBattlePlay(f, 'basic', null, t)) cardBattlePlay(f, 'block'); } const ok = __end(); said += _cb.log.filter(x => x.round >= _cb.round - 1 && / \\u00b7 (SHED|RETURN|PEARL|SOAK UP|FETCH|REBUILD)/.test(x.text)).length; if (!ok) break; n++; } o.push([n, count(_cb) - a, count(R) - b, said > 0].join()); }); return o; })()`); const r = play();
        for (const x of r) ok(/^6,0,0,/.test(x), r.join(' ')); let seen = r.filter(x => /true$/.test(x)).length; for (let i = 0; i < 2 && seen < 2; i++) { const q = play(); for (const x of q) ok(/^6,0,0,/.test(x), q.join(' ')); seen += q.filter(x => /true$/.test(x)).length; }   /* (the three battles again, at most twice: whether a habit comes up in six rounds is luck; the cards are counted in each) */ ok(seen >= 2, 'habits seen: ' + r.join(' '));
    });

    group('ON THE SCREEN (a real browser)');
    for (const size of ['1180,820', '1024,768']) {
        const r = realPage(`(function () { var out = {}, Q = function (s) { return document.querySelector(s); }; function done() { var p = document.createElement('pre'); p.id = '__tc'; p.textContent = JSON.stringify(out); document.body.appendChild(p); }
 function step(n) { VIEW3D.view.dry(true); for (var i = 0; i < n; i++) _simStep(false); VIEW3D.view.dry(false); }
 function go() { try {
    gameState.running = true; for (var i = 0; i < 2500 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) { if (i === 5) circuitHallPut('carrier_flux'), circuitChallenge('carrier_flux', true); if (i % 50 === 0) step(50); else _simStep(false); }
    out.on = cardBattleActive(); var f = _cbSquad()[0]; function see() { if (_cf) { _cf.key = ''; _cf.up = null; } _cbRefresh(); cardBattleScreen(); step(3); }
    f.evolved = 'staticorb'; f.element = 'electric'; _cb.popPick = f; _cb.tc.used = ['focus']; _cb.en.used = ['fire']; _cb.en.total.fire = 9; cardPileMark(_cb); see(); if (!Q('.pc-tiles')) { uniUnitPop(f, false); see(); }
    var T = Q('.pc-tiles .hb-r'), B = Q('.hb-go'); out.tile = T ? T.querySelector('b').textContent + '/' + (T.querySelector('p').textContent.length > 40) : 'none ' + !!Q('.pc-tiles'); if (B) { var b = B.getBoundingClientRect(), p = Q('.pc-tiles').getBoundingClientRect(); out.btn = [Math.round(b.width), Math.round(b.height), b.bottom <= p.bottom + 1 && b.top >= p.top - 1].join(); B.click(); see(); out.lit = document.querySelectorAll('#cbPile .cbp-c.lit').length; out.none = !!Q('#cbPile .cbp-no'); out.head = (Q('#cbPile .cbp-h small') || {}).textContent; var c = Q('#cbPile .cbp-c.lit[data-id="focus"]'); if (c) c.click(); see(); out.hand = _cb.tc.hand.indexOf('focus') >= 0; out.shut = !Q('#cbPile'); out.btn2 = !!Q('.hb-go'); }
    var g = _cbSquad().filter(function (u) { return u.role === 'sniper'; })[0]; g.evolved = 'hornshell'; g.element = 'water'; _cb.en.on.set(g, ['fire', 'water']); _hbRec(g).pearl = 'fire'; _cb.popPick = g; see(); var P = Q('.un-gemw.pearl'), W = Q('.un-gemw:not(.pearl)'); out.pearl = P && W ? Math.round(P.getBoundingClientRect().width / W.getBoundingClientRect().width * 10) / 10 : 'none'; out.ptile = (Q('.pc-tiles .hb-r b') || {}).textContent; { var t = Q('.pc-tiles'); out.fit = t ? t.scrollHeight - t.clientHeight : -1; }
    { var eg = _cbSquad().filter(function (u) { return u.role === 'camper'; })[0], ev = eg.evolved; eg.evolved = null; _cb.popPick = eg; see(); out.egg = !!Q('.pc-tiles') + ',' + !!Q('.hb-r'); eg.evolved = ev; }   /* (an egg: a card, no habit) */
    var e = _cb.foes.filter(_cbFoeOk)[0]; uniUnitPop(e, true); see(); out.foe = [].map.call(document.querySelectorAll('.pc-tiles .hb-r'), function (x) { return x.querySelector('b').textContent + (x.querySelector('.hb-go') ? '!' : ''); }).join();
  } catch (e) { out.error = String(e && e.stack || e); } done(); }
 var n = 0, t = setInterval(function () { if (STARTUP.state === 'done' && VIEW3D.state === 'ready' || ++n > 400) { clearInterval(t); go(); } }, 100); })();`, size);
        if (!r) { console.log('  --   no browser here'); continue; }
        check(size + ': the habit\'s tile on a creature\'s card, yours and an enemy\'s; FETCH from its button to the hand; a pearl two places wide', () => {
            ok(!r.error && r.on, r.error || 'a battle'); same(r.tile, 'FETCH/true', 'the tile'); ok(/,true$/.test(r.btn) && +r.btn.split(',')[1] >= 34, 'the button in sight: ' + r.btn); same([r.lit, r.none, r.hand, r.shut, r.btn2].join(), '2,true,true,true,false', r.head); ok(r.pearl >= 1.8 && r.pearl <= 2.6, 'the pearl ' + r.pearl); same(r.ptile, 'PEARL', 'its tile'); same(r.egg, 'true,false', 'an egg\'s card'); ok(r.foe && !/!/.test(r.foe), 'an enemy\'s: ' + r.foe);
        });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
