// A RECYCLE YOU PICK AND THE BLOSSOM CARDS (the owner, 2026-12-27: "build Blossom"; docs/CARD-REDESIGN.md §6.8; js/cardburn.js): SECOND SPRING and EARLY BLOOM put cards of your discard pile that you pick back
// into your deck; PERENNIAL heals for every card that went back; HANDOFF burns a card of theirs when an ally joins; REFILL on HONEYBANE's cards; the pile on the screen.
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
    const E = n => "['core', 'core', 'core', 'core', 'core', 'core'].slice(0, " + n + ')';

    run(`CIRCUIT_DECK88.on = false; globalThis.__st = 4; circuitArenaStage = () => __st;   /* (its own deck, not DOUBLE EIGHT's) */
        globalThis.__pay = (H, id, f, paid) => { for (const e of paid) { H.en.used.push(e); H.en.total[e] = (H.en.total[e] || 0) + 1; } const c = cardRoundAdd(H, id, 0); H.tc.used.push(id); cardRoundPlayed(H, c, f, CARD_CHANCE[id], paid); return c; };
        globalThis.__fresh = () => { const { f, a } = __el([], []); _cb.en.used = []; _cb.tc.used = []; _cb.round += 5; for (const u of _cbSquad().concat(_cb.foes)) u._cbHurtK = 0; return { f, a, g: _cbSquad().find(u => u.role === 'camper'), m: _cbSquad().find(u => u.role === 'sniper') }; };`);

    /* the discard pile set, its cards there since before this round */
    run(`globalThis.__pile = (tc, en, old) => { _cb.tc.used = tc.slice(); _cb.en.used = en.slice(); if (old === false) return; cardPileMark(_cb); };
        globalThis.__cnt = () => JSON.stringify([_cb.tc.hand.slice().sort().join(), _cb.en.hand.slice().sort().join(), _cb.tc.used.slice().sort().join(), _cb.en.used.slice().sort().join(), (_cb.tc.gone || []).join()]);
        globalThis.__strike = (f, a, C) => { _cb.turn = { who: 'act', f, kind: 'basic' }; f._cbMods = [{ C, on: 'basic' }]; const o = _cbModsMerge([C], a, f); return o ? o.mult : 1; };`);

    run(`globalThis.__rf = (id, tc, en) => { const w = __one([id].concat(tc || []), en || ['blossom', 'blossom', 'blossom']); _cb.tc.way = { [id]: 'refill' }; return w; };`);
    group('A RECYCLE YOU PICK');
    check('SECOND SPRING: its turn; the pile\'s old cards only, energy or tactic, three at most; DONE puts them beside the deck, in it as the round plays out; BURNED; said in the log', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one(['second_spring', 'charge'], ['blossom', 'blossom']); _cb.en.total = { fire: 5, blossom: 5 }; __pile(['finish', 'finish', 'mark'], ['fire']); _cb.tc.used.push('seep');
            const d0 = _cbPileLeft(_cb), all = __all(_cb); o.play = cardBattlePlay(f, 'chance', 'second_spring', null) + ':' + _cb.acted.has(f) + ':' + _cb.tc.gone.join(); const P = cardPicking(); o.ask = P.n + ':' + P.marks.length + ':' + _cb.say.text.split(' \u00b7 ').pop();
            o.tap = [cardPickTap('tactic', 'seep'), cardPickTap('tactic', 'finish'), cardPickTap('chance', 'finish'), cardPickTap('energy', 'fire'), cardPickTap('tactic', 'mark'), P.marks.length].join(); o.off = [cardPickTap('tactic', 'finish'), P.marks.length].join(); cardPickTap('tactic', 'mark'); cardPickTap('tactic', 'finish');
            o.done = [cardPickDone(), !!cardPicking(), _cb.tc.used.join(), _cbDiscardOf(_cb).energy.join(), _cb.tc.rec.length, _cbPileLeft(_cb) - d0, cardBattlePiles().deck - d0].join('|'); o.n0 = cardHomeN(_cb);
            const g = _cbSquad().find(u => u !== f && u.role === 'sniper'); __near(g, a); cardBattlePlay(g, 'basic', null, a); const T = _cb.tc; cardBattleEndTurn(); o.in = [T.rec.length, T.home, _cbPileLeft(_cb) - d0].join(); o.log = _cb.log.map(l => l.text || l.t || JSON.stringify(l)).filter(x => /YOU PICKED/.test(x)).join('|'); return o; })()`);
        same(r.play, 'true:true:second_spring', 'played, its turn, BURNED'); same(r.ask, '3:0:PICK UP TO 3', 'asked'); same(r.tap, 'false,true,true,true,false,3', 'marks'); same(r.off, 'true,1', 'a full one tapped again: its marks off');
        same(r.done, 'true|false|finish,seep|blossom|3|0|3', 'beside the deck (the energy it cost, discarded)'); same(r.n0, 3, 'counted already'); same(r.in, '0,3,3', 'in the deck'); ok(/3 CARDS YOU PICKED BACK INTO YOUR DECK \u00b7 .*FIRE ENERGY/.test(r.log), r.log);
    });
    check('UNDO: the pick (its marks still there), then the card; its card tapped, all of it back at once; the pile empty or only this round\'s: refused, nothing spent', () => {
        const r = J(`(function(){ const o = {}; const { f } = __one(['second_spring'], ['blossom']); __pile(['finish', 'mark'], []); const c0 = __cnt(); cardBattlePlay(f, 'chance', 'second_spring', null); cardPickTap('tactic', 'mark'); cardPickDone(); o.u1 = cardBattleUndo() + ':' + _cb.say.text + ':' + cardPicking().marks.length + ':' + _cb.tc.used.slice().sort().join();
            o.u2 = cardBattleUndo() + ':' + (__cnt() === c0) + ':' + !!cardPicking() + ':' + _cb.acted.has(f); cardBattlePlay(f, 'chance', 'second_spring', null); cardPickTap('tactic', 'mark'); cardPickDone(); o.whole = cardBattleTcRefund(f, 'second_spring') + ':' + (__cnt() === c0) + ':' + _cb.tc.rec.length + ':' + _cb.tc.used.slice().sort().join() + ':' + cardPileOldN(_cb, 'tactic', 'mark');
            _cb.tc.used = []; o.none = cardBattlePlay(f, 'chance', 'second_spring', null) + ':' + _cb.say.text.split(' \u00b7 ').pop(); _cb.tc.used = ['jab']; o.now = cardBattlePlay(f, 'chance', 'second_spring', null) + ':' + _cb.say.text.split(' \u00b7 ').pop() + ':' + _cb.tc.hand.join(); return o; })()`);
        same(r.u1, 'true:YOUR PICK \u00b7 BACK IN YOUR DISCARD PILE:1:finish,mark', 'the pick'); same(r.u2, 'true:true:false:false', 'the card'); same(r.whole, 'true:true:0:finish,mark:1', 'at once'); same(r.none, 'false:YOUR DISCARD PILE IS EMPTY', 'empty'); same(r.now, 'false:ONLY THIS ROUND\'S CARDS ARE IN YOUR DISCARD PILE:second_spring', 'this round\'s');
    });
    check('END TURN with cards marked and no DONE takes them; nothing marked, nothing goes back, and the next round asks nothing', () => {
        const r = J(`(function(){ const o = {}; for (const m of [1, 0]) { const { f, a } = __one(['second_spring'], ['blossom']); __pile(['finish', 'mark'], []); cardBattlePlay(f, 'chance', 'second_spring', null); if (m) cardPickTap('tactic', 'mark'); const T = _cb.tc; const g = _cbSquad().find(u => u.role === 'sniper'); __near(g, a); _cb.en.on.set(g, ['toxic']); o.end = cardBattlePlay(g, 'basic', null, a) + ':' + cardBattleEndTurn(); o['m' + m] = [T.home | 0, T.used.indexOf('mark') >= 0, _cb.picks.length].join(); } return o; })()`);
        same(r.end, 'true:true', 'the round plays out'); same(r.m1, '1,false,0', 'marked'); same(r.m0, '0,true,0', 'none');
    });
    check('EARLY BLOOM: 2 off its Ultimate and a pick of two, BURNED; still played with nothing in the pile; taken back whole', () => {
        const r = J(`(function(){ const o = {}; const { f } = __one(['early_bloom'], Array(8).fill('blossom')); __pile(['finish', 'mark'], ['blossom']); const c = cardBattleCost(f, 'ult', null), c0 = __cnt(); o.play = cardBattleModify(f, 'early_bloom', 'ult') + ':' + (c - cardBattleCost(f, 'ult', null)) + ':' + cardPicking().n + ':' + _cb.tc.gone.join(); cardPickTap('tactic', 'mark'); cardPickTap('tactic', 'finish'); cardPickDone(); o.rec = _cb.tc.rec.length;
            o.back = cardBattleTcRefund(f, 'early_bloom') + ':' + (__cnt() === c0) + ':' + _cb.tc.rec.length; _cb.tc.used = []; _cb.en.used = []; o.none = cardBattleModify(f, 'early_bloom', 'ult') + ':' + !!cardPicking(); return o; })()`);
        same(r.play, 'true:2:2:early_bloom', 'played'); same(r.rec, 2, 'two'); same(r.back, 'true:true:0', 'back'); same(r.none, 'true:false', 'nothing to pick');
    });

    group('PERENNIAL, HANDOFF AND REFILL');
    check('PERENNIAL: 3% each, 30% at most, the whole squad; REFILLs and picks waiting count, itself as REFILL not; none gone back: refused; energy SAVED and a WARRANTY count too', () => {
        const r = J(`(function(){ const o = {}; const heal = (home, back, way) => { const { f } = __one(['perennial'], ['blossom', 'blossom', 'blossom']); _cb.tc.home = home; _cb.tc.back = back.slice(); if (way) _cb.tc.way = { perennial: way }; for (const u of _cbSquad()) { u.maxHealth = 1000; u.health = 100; } const p = cardBattlePlay(f, 'chance', 'perennial', null); return [p, _cbSquad().map(u => Math.round(u.health)).join('/'), _cb.tc.back.join('/'), _cb.say.text.split(' \u00b7 ').slice(1).join(' \u00b7 ')].join('|'); };
            o.one = heal(1, [], ''); o.five = heal(3, ['mend', 'cleanse'], ''); o.own = heal(2, [], 'refill'); o.most = heal(14, [], ''); o.none = heal(0, [], ''); __one([], []); _cb.tc.home = 0; cardDeckIn(_cb, 'e', 'fire'); cardRefillIn(_cb, 'jab'); o.home = cardHomeN(_cb); o.st = tacticStack('perennial', '').steps.map(s => s.join('-')).join(); o.html = /heals <b>3%<\\/b> more\\. The most is <b>30%<\\/b>/.test(cardStackHTML('perennial', '')) && /Now 2 cards: 6%/.test(cardStackHTML('perennial', '')); __go(); o.fresh = cardHomeN(_cb); return o; })()`);
        same(r.one, 'true|130/130/130||PERENNIAL \u00b7 1 CARD WENT BACK \u00b7 YOUR SQUAD HEALED 3%', 'one'); same(r.five, 'true|250/250/250|mend/cleanse|PERENNIAL \u00b7 5 CARDS WENT BACK \u00b7 YOUR SQUAD HEALED 15%', 'five'); same(r.own, 'true|160/160/160|perennial|PERENNIAL \u00b7 2 CARDS WENT BACK \u00b7 YOUR SQUAD HEALED 6% \u00b7 REFILL, BACK INTO THE DECK', 'itself not');
        same(r.most.split('|')[1], '400/400/400', 'at most 30%'); same(r.none, 'false|100/100/100||NO CARD HAS GONE BACK INTO YOUR DECK YET', 'none'); same(r.home, 2, 'both kinds'); same(r.st, '3-9,5-15,8-24,10-30', 'its steps'); ok(r.html, 'STACKER'); same(r.fresh, 0, 'a new battle, from nothing');
    });
    check('HANDOFF: an ally beside the enemy joins and the top card of their deck is BURNED; nobody there: neither', () => {
        const r = J(`(function(){ const o = {}; const hit = near => { const { f, a } = __one([], []); const g = _cbSquad().find(u => u !== f); for (const u of _cbSquad()) if (u !== f) { const s = _cbSq(f); _cb.slots.set(u, { x: s[0] + 40, y: s[1] }); u.x = s[0] + 40; } if (near) __near(g, a); const R = _cb.rob, d = _cbPileLeft(R), n = (R.tc.gone || []).length, L = [CARD_CHANCE.handoff]; _cb.turn = { who: 'act', f, kind: 'basic', mods: L }; f._cbModsOn = L; a.health = a.maxHealth = 1e6; const h = a.health; _cbHandoff(f, a, CARD_CHANCE.handoff); _cbHandoff(f, a, CARD_CHANCE.handoff); return [h > a.health, d - _cbPileLeft(R), (R.tc.gone || []).length - n].join(); }; o.near = hit(true); o.far = hit(false); return o; })()`);
        same(r.near, 'true,1,1', 'joined, once'); same(r.far, 'false,0,0', 'alone');
    });
    check('REFILL on HONEYBANE\'s: which cards, 1 energy more, into the deck; not on the ones that are BURNED, pay for themselves or stay', () => {
        const r = J(`(function(){ const o = {}; o.ids = Object.keys(CARD_CHANCE).filter(k => cardMakerOf(k) === 'honeybane' && CARD_CHANCE[k].el !== 'toxic' && CARD_WAYS[k] && CARD_WAYS[k].refill).sort().join(); o.no = Object.keys(CARD_CHANCE).filter(k => cardMakerOf(k) === 'honeybane' && CARD_CHANCE[k].el !== 'toxic' && !CARD_WAYS[k]).sort().join();
            const play = (id, role) => { __one([id], []); const f = _cbSquad().find(u => role ? u.role === role : u.role === 'brawler'), a = _cb.foes.filter(_cbFoeOk)[0]; __near(f, a); for (const u of _cbSquad()) u.health = u.maxHealth / 2; _cb.en.on.set(f, Array(6).fill('blossom')); const c = cardBattleCost(f, 'chance', id); _cb.tc.way = { [id]: 'refill' }; const n = cardBattleCost(f, 'chance', id), p = cardBattlePlay(f, 'chance', id, a), T = _cb.tc; return [id, p, n - c, 6 - cardBattleEnergyOf(f).length === n, T.back.join(), T.used.join()].join(':'); };
            o.play = ['mend', 'cleanse', 'bloom_burst', 'handoff', 'late_bloom'].map(id => play(id)).join(' '); return o; })()`);
        same(r.ids, 'bloom_burst,breakwater,cleanse,handoff,heavy_petal,late_bloom,mend,perennial,stand_firm', 'with it'); same(r.no, 'early_bloom,high_dose,reorder,res_greenhouse,restore,second_spring,wash_away', 'without'); same(r.play, ['mend', 'cleanse', 'bloom_burst', 'handoff', 'late_bloom'].map(k => k + ':true:1:true:' + k + ':').join(' '), 'played');
    });
    check('the two new cards are whole: in the game, HONEYBANE\'s, their words, their pictures; BURNED and RECYCLE where they are', () => {
        const r = J(`['second_spring', 'perennial'].map(id => [tacticIs(id), tacticType(id), cardMakerOf(id), !!CARD_INFO_TACTIC[id], !!IMG_GOODS[id], tacticCost(id), tacticElement(id), tacticStacker(id)].join('/')).join()`); same(r, 'true/action/honeybane/true/true/1/blossom/false,true/action/honeybane/true/true/2/blossom/true', 'new');
        same(J(`Object.keys(CARD_CHANCE).filter(k => CARD_CHANCE[k].el === 'blossom' && CARD_CHANCE[k].burns).sort()`).join(), 'early_bloom,second_spring', 'burned'); same(J(`['second_spring', 'early_bloom', 'handoff'].map(id => cardInfo({ k: 'tactic', id }).words.map(w => w[0]).join('/'))`).join(), 'RECYCLE,RECYCLE,BURN', 'explained');
    });
    check('BLOSSOM cards are in one robot\'s deck, OUT OF OFFICE\'s; the ones whose RECYCLE is picked or whose heal waits are in none (docs/FACILITY-CIRCUIT.md §4: the gap written there)', () => {
        const who = re => J(`Object.keys(CIRCUIT_DECKS).filter(k => JSON.stringify(CIRCUIT_DECKS[k]).match(/"(${re})"/))`).join();
        same(who('mend|cleanse|restore|bloom_burst|late_bloom'), 'outofoffice', 'hers'); same(who('second_spring|early_bloom'), '', 'the gap'); });

    group('ON THE SCREEN (a real browser)');
    for (const size of ['1180,820', '1024,768']) {
        const r = realPage(`(function () { var out = {}, Q = function (s) { return document.querySelector(s); }; function done() { var p = document.createElement('pre'); p.id = '__tc'; p.textContent = JSON.stringify(out); document.body.appendChild(p); }
 function step(n) { VIEW3D.view.dry(true); for (var i = 0; i < n; i++) _simStep(false); VIEW3D.view.dry(false); } function see() { if (_cf) { _cf.key = ''; _cf.up = null; } cardBattleScreen(); }
 function go() { try {
    gameState.running = true; for (var i = 0; i < 2500 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) { if (i === 5) circuitHallPut('carrier_flux'), circuitChallenge('carrier_flux', true); if (i % 50 === 0) step(50); else _simStep(false); }
    out.on = cardBattleActive(); var f = _cbSquad()[0]; _cb.popPick = f; _cb.tc.hand = ['second_spring', 'perennial', 'early_bloom', 'handoff', 'mend', 'cleanse']; _cb.en.hand = []; _cb.en.on.set(f, ['blossom', 'blossom', 'blossom']); _cb.tc.used = ['finish', 'finish', 'mark', 'bait']; _cb.en.used = []; _cb.pile = []; _cbPileSync(_cb); cardPileMark(_cb); _cb.tc.home = 2; _cbRefresh(); see();
    function up(id) { if (_cf) { _cf.key = ''; _cf.up = null; } cardBattleScreen(); var c = Q('#cbFan .cf-card[data-id="' + id + '"]'); c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 0, clientY: 0, pointerId: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 0, clientY: 0, pointerId: 1 })); cardBattleScreen(); return Q('#cbFan .cf-card[data-id="' + id + '"]'); }
    out.fit = _cb.tc.hand.map(function (id) { var x = Q('#cbFan .cf-card[data-id="' + id + '"] .fc-fx'); return id + ':' + (x.scrollHeight - x.clientHeight <= 1); }).join(' ');
    out.play = cardBattlePlay(f, 'chance', 'second_spring', null); see(); see(); var P = Q('#cbPile'); out.open = !!P; out.head = P.querySelector('.cbp-h small').textContent; out.lit = P.querySelectorAll('.cbp-c.lit').length; out.none = P.querySelector('.cbp-done').textContent;
    Q('#cbPile .cbp-c[data-id="finish"]').click(); Q('#cbPile .cbp-c[data-id="finish"]').click(); Q('#cbPile .cbp-c[data-id="bait"]').click(); out.mark = [].map.call(document.querySelectorAll('#cbPile .cbp-c.marked'), function (c) { return c.getAttribute('data-id') + ' ' + c.querySelector('.cbp-go').textContent; }).join(); out.btn = Q('#cbPile .cbp-done').textContent;
    var b = Q('#cbPile .cbp-done').getBoundingClientRect(); out.size = b.height >= 44 && b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; Q('#cbPile').click(); see(); var I = Q('.un-ice'); out.strip = I.querySelector('b').textContent + '|' + I.querySelector('small').textContent; out.whole = I.querySelector('b').scrollWidth <= I.querySelector('b').clientWidth && I.querySelector('small').scrollWidth <= I.querySelector('small').clientWidth;
    I.click(); out.again = !!Q('#cbPile') && document.querySelectorAll('#cbPile .cbp-c.marked').length; Q('#cbPile .cbp-done').click(); see(); out.end = [!!Q('#cbPile'), !!Q('.un-ice'), _cb.tc.rec.length, _cb.tc.used.join()].join('|');
  } catch (e) { out.error = String(e && e.stack || e); } done(); }
 var n = 0, t = setInterval(function () { if (STARTUP.state === 'done' && VIEW3D.state === 'ready' || ++n > 400) { clearInterval(t); go(); } }, 100); })();`, size);
        if (!r) { console.log('  --   no browser here'); continue; }
        check(size + ': the words fit; the pile opens by itself, a tap marks, shut it stays asked for on the strip, DONE takes them', () => {
            ok(!r.error && r.on, r.error || 'a battle'); same(r.fit, 'second_spring:true perennial:true early_bloom:true handoff:true mend:true cleanse:true', 'the words'); same([r.play, r.open, r.lit, r.none].join(), 'true,true,3,PUT NOTHING BACK', 'open'); same(r.head, 'SECOND SPRING \u00b7 TAP UP TO 3 TO PUT BACK INTO YOUR DECK', 'asked');
            same(r.mark, 'finish \u2713 GOES BACK \u00d72,bait \u2713 GOES BACK', 'marked'); same(r.btn, 'DONE \u00b7 PUT 3 BACK', 'DONE'); ok(r.size, 'a finger\'s size, on the screen'); same(r.strip, 'PUT BACK UP TO 3|3 MARKED \u00b7 TAP TO OPEN', 'the strip'); ok(r.whole, 'its words whole'); same(r.again, 2, 'as it was'); same(r.end, 'false|false|3|mark', 'taken');
        });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
