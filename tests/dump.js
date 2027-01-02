// DUMP, REFILL AND THE TOXIC CARDS (the owner, 2026-12-26: "build Toxic"; docs/CARD-REDESIGN.md §6.2; js/cardburn.js): NORMAL and REFILL, one at a time; a refilled card waits while you plan and is in the deck
// as the round plays out; SEEP, LINGER and BAD BATCH put the top of the enemy's deck in their discard pile; EXPIRATION DATE counts that pile; taking a card back; the robots by the same rules.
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
    run(`CIRCUIT.arena.forms[0] = CIRCUIT.robots.find(r => r.id === 'carrier_fire').grow[0] = 1;   /* (one enemy, as these cards are measured on; the Carriers send two since 2027-01-02) */
        gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.setup = false; /* (the cards themselves, in any part of a round; when SETUP takes them: tests/setupphase.js) */ CIRCUIT_DECK88.on = false; /* (the robots on their own decks, whose cards this suite checks; what they play until the tournament: tests/deck88.js) */ CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* a battle of cards with the TOXIC CARRIER, yours a Brawler, a Mage and a Technician, everyone hard to fell; on your first round */
        globalThis.__go = (deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); if (deck) { deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i); } __fight('carrier_toxic'); for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb; };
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

    group('REFILL');
    check('every Toxic card but NEWPEAK\'s (REAP THE ROT and HAZMAT since 2026-12-28, PASS IT ON, DOUBLE DOSE and BITTER END, 2026-12-29), BAD BATCH and MIASMA has NORMAL and REFILL, and no other way; Fire\'s have none of it', () => {
        same(J(`Object.keys(CARD_WAYS).filter(k => CARD_WAYS[k].refill && CARD_CHANCE[k].el === 'toxic').sort()`).join(), 'contagion,corrode,expiration_date,fester,linger,noxious_cloud,seep,time_release,virulence', 'REFILL'); same(J(`Object.keys(CARD_CHANCE).filter(k => CARD_CHANCE[k].el === 'toxic' && !(CARD_WAYS[k] && CARD_WAYS[k].refill)).sort()`).join(), 'bad_batch,bitter_end,double_dose,hazmat,pass_it_on,reap_the_rot,res_miasma', 'none');
        const r = J(`(function(){ __one(['seep', 'bad_batch', 'charge'], ['toxic']); return [cardWaySet('seep', 'over'), cardWaySet('seep', 'cheap'), cardWaySet('seep', 'refill'), cardWay('seep'), cardWaySet('seep', ''), cardWay('seep'), cardWaySet('bad_batch', 'refill'), cardWaySet('charge', 'refill')].map(String); })()`); same(r.join(), 'false,false,true,refill,true,,false,false', 'picked');
    });
    check('REFILL costs 1 more, and the card is neither discarded nor burned: it waits, counted with the deck, and is shuffled in as the round plays out; NORMAL goes to the discard pile', () => {
        const r = J(`(function(){ const o = {}; for (const w of ['', 'refill']) { const { f, a } = __one(['seep'], ['toxic', 'toxic', 'toxic']); if (w) cardWaySet('seep', w); const d = cardBattlePiles().deck, c = cardBattleCost(f, 'chance', 'seep'), did = cardBattlePlay(f, 'chance', 'seep', a), n = () => _cb.tc.pool.filter(x => x === 'seep').length, was = n(); o[w || 'normal'] = [c, did, __sum(), (_cb.tc.back || []).join(), cardBattlePiles().deck - d, cardBurned(_cb)].join('|'); if (w) { const left = _cbPileLeft(_cb); _cbTcPlacedClear(); o.flush = [n() - was, _cb.tc.back.length, _cbPileLeft(_cb) - left, _cb.pile.filter(x => x === 't').length === _cb.tc.pool.length, cardBattlePiles().deck - d].join(); } } return o; })()`);
        same(r.normal, '1|true|seep::1:||0|0', 'NORMAL'); same(r.refill, '2|true|::2:|seep|1|0', 'REFILL'); same(r.flush, '1,0,1,true,1', 'shuffled in');
    });
    check('taken back while you plan, it is in the hand again with all its energy, and nothing of it is left in the deck; END TURN puts it in the deck for good', () => {
        const r = J(`(function(){ const { f, a } = __one(['fester'], ['toxic', 'toxic', 'none']); const p = _cb.tc.pool.length; cardWaySet('fester', 'refill'); cardBattlePlay(f, 'chance', 'fester', a); const back = cardBattleTcRefund(f, 'fester'); return [back, _cb.tc.hand.join(), _cb.en.hand.length, (_cb.tc.back || []).length, _cb.tc.pool.length - p, _cb.tc.used.length].join('|'); })()`); same(r, 'true|fester|3|0|0|0', 'taken back');
        const q = J(`(function(){ const { f, a } = __one(['seep'], ['toxic', 'toxic']); const all = () => _cb.tc.pool.concat(_cb.tc.hand, _cb.tc.used, _cb.tc.back || []).filter(x => x === 'seep').length, n = all(); cardWaySet('seep', 'refill'); cardBattlePlay(f, 'chance', 'seep', a); const go = __end(); return [go, all() - n, (_cb.tc.back || []).length, (_cb.tc.used.indexOf('seep') >= 0)].join(); })()`); same(q, 'true,0,0,false', 'a round');
    });
    check('UNDO (docs/INSTINCT-BATTLES.md §9.19b): a REFILLED card taken back is in the hand once, not in the deck, its energy with it; BAD BATCH and LINGER stay played ("ALREADY PLAYED"), and no turn or card comes back with them', () => {
        const r = J(`(function(){ const o = {}, n = (L, id) => L.filter(x => x === id).length, st = () => JSON.stringify([_cb.tc.hand.slice().sort(), _cb.en.hand.slice().sort(), _cb.tc.pool.length, _cb.tc.used.length, (_cb.tc.back || []).length, cardBattlePiles().deck]);
            for (const id of ['seep', 'expiration_date']) { const { f, a } = __one([id], ['toxic', 'toxic', 'toxic']); const s0 = st(); cardWaySet(id, 'refill'); const did = cardBattlePlay(f, 'chance', id, a), b = (_cb.tc.back || []).length, u = cardBattleUndo(); o[id] = [did, b, u, st() === s0, n(_cb.tc.hand, id)].join(); }
            const stays = (id, pre) => { const { f, a } = __one([id], ['toxic', 'toxic', 'toxic', 'none']), R = _cb.rob; if (pre) pre(a); cardBattleAttach('none', f); const d0 = _cbPileLeft(R), did = cardBattlePlay(f, 'chance', id, id === 'linger' ? a : null), d1 = _cbPileLeft(R), act = _cb.acted.has(f), u = cardBattleUndo();
                return [did, d0 - d1, act, u, _cb.say && _cb.say.text, d0 - _cbPileLeft(R), _cb.acted.has(f) === act, n(_cb.tc.hand, id)].join(); };
            o.bad = stays('bad_batch'); o.linger = stays('linger', a => _cbTcStatus(a, 'poison', 2)); return o; })()`);
        same(r.seep, 'true,1,true,true,1', 'SEEP'); same(r.expiration_date, 'true,1,true,true,1', 'EXPIRATION DATE');
        same(r.bad, 'true,3,true,false,BAD BATCH · ALREADY PLAYED · IT STAYS,3,true,0', 'BAD BATCH'); same(r.linger, 'true,1,true,false,LINGER · ALREADY PLAYED · IT STAYS,1,true,0', 'LINGER');
    });
    check('MIASMA takes REFILL\'s price off again: SEEP free, REFILLED for 1', () => {
        const r = J(`(function(){ const { f } = __one(['res_miasma', 'seep'], ['toxic', 'toxic', 'toxic']); cardBattlePlay(f, 'chance', 'res_miasma', null); const g = _cbSquad().find(u => u !== f), a = cardBattleCost(g, 'chance', 'seep'); cardWaySet('seep', 'refill'); return [a, cardBattleCost(g, 'chance', 'seep')].join(); })()`); same(r, '0,1', 'the prices');
    });

    group('DUMP');
    check('the top card of their deck to their discard pile, energy or tactic, in order; an empty deck: nothing, and the battle goes on', () => {
        const r = J(`(function(){ __one([], []); const R = _cb.rob, D = () => { const d = _cbDiscardOf(R); return d.energy.concat(d.tactic); }, d0 = D().length, t = __tops(R, 4), left = _cbPileLeft(R), got = cardDumpTop(R, 4), all = __all(R); const o = [got.length, left - _cbPileLeft(R), D().length - d0, t.every(x => D().indexOf(x) >= 0), got.join() === t.map(x => _cbDullName(tacticIs(x) ? 'tactic' : 'energy', x)).join()].join(); cardDumpTop(R, 99); const e = [_cbPileLeft(R), cardDumpTop(R, 3).length, cardBattleActive(), __all(R) === all].join(); return [o, e]; })()`);
        same(r[0], '4,4,4,true,true', 'four'); same(r[1], '0,0,true,true', 'empty');
    });
    check('SEEP dumps 1 an attack, however many it hits, and again on the next attack; two on one attack dump 2; the log names the card; a robot\'s SEEP dumps yours', () => {
        const r = J(`(function(){ const { f, a } = __one([], []), R = _cb.rob, C = CARD_CHANCE.seep, b = _cb.foes.find(e => e !== a && _cbFoeOk(e)), T = _cb.turn, o = {}, d = () => _cbPileLeft(R); let n = d(); _cb.turn = { who: 'act', f }; const M = _cbModsMerge([C], a, f), top = _cbDullName(...(t => [tacticIs(t) ? 'tactic' : 'energy', t])(__tops(R, 1)[0])); _cbModHit(f, a, M, 5); if (b) _cbModHit(f, b, M, 5); o.one = [n - d(), a.toxicWeakened > 0].join(); o.log = _cb.log.slice(-6).some(x => x.text.indexOf('SEEP') === 0 && x.text.lastIndexOf(top) > x.text.indexOf('DUMPED') && x.text.indexOf('DUMPED') > 0);
            n = d(); __strike(f, a, [C]); o.next = n - d(); n = d(); __strike(f, a, [C, C]); o.two = n - d(); n = d(); __strike(f, a, [CARD_CHANCE.corrode]); o.other = n - d(); const y = _cbPileLeft(_cb), u = cardBattlePiles().discard; n = d(); __strike(a, f, [C]); o.its = [y - _cbPileLeft(_cb), cardBattlePiles().discard - u, n - d()].join(); _cb.turn = T; return o; })()`);
        same(r.one, '1,true', 'one attack'); ok(r.log, 'the log'); same(r.next, 1, 'the next'); same(r.two, 2, 'two SEEPs'); same(r.other, 0, 'CORRODE'); same(r.its, '1,1,0', 'the robot\'s');
    });
    check('two of yours with SEEP in one round each dump one', () => {
        const r = J(`(function(){ const { f, a } = __one(['seep', 'seep'], ['toxic', 'toxic', 'toxic', 'toxic']), R = _cb.rob; const L = []; const was = cardDump; cardDump = (s, n, nm) => { const k = was(s, n, nm); if (_cb.foes.indexOf(s) < 0) L.push(nm + k); return k; }; const g = _cbSquad().find(u => u.role === 'sniper'), I = cardBattleIntel, A = cardBattleAcc; cardBattleIntel = () => 1; cardBattleAcc = () => 1; try { __near(g, a); cardBattlePlay(f, 'chance', 'seep', a); cardBattlePlay(g, 'chance', 'seep', a); __end(); } finally { cardDump = was; cardBattleIntel = I; cardBattleAcc = A; } return L.join(); })()`); same(r, 'SEEP1,SEEP1', 'both');
    });
    check('LINGER: each harmful status a turn longer, and a card dumped for each, 3 at most; none on an enemy with none', () => {
        const r = J(`(function(){ const o = []; for (const set of [{}, { slowed: 300 }, { slowed: 300, toxicWeakened: 300, defenseShredded: 300, burning: 300 }]) { const { f, a } = __one(['linger'], ['toxic', 'toxic']), R = _cb.rob; for (const k of _CB_HARM) a[k] = 0; Object.assign(a, set); const n = _cbPileLeft(R), was = a.slowed || 0; const did = cardBattlePlay(f, 'chance', 'linger', a); o.push([did, n - _cbPileLeft(R), (a.slowed || 0) > was, _cb.acted.has(f)].join()); } return o; })()`);
        same(r[1], 'true,1,true,true', 'one status'); same(r[2], 'true,3,true,true', 'four'); same(r[0].split(',')[1], '0', 'none');
    });
    check('BAD BATCH: 3 of theirs, its follower\'s turn, seen at once so it is not taken back; refused, nothing spent, when their deck is empty', () => {
        const r = J(`(function(){ const o = {}; let { f } = __one(['bad_batch'], ['toxic', 'toxic', 'none']), R = _cb.rob, n = _cbPileLeft(R); o.play = [cardBattlePlay(f, 'chance', 'bad_batch', null), n - _cbPileLeft(R), _cb.acted.has(f), __sum(), cardBattleTcRefund(f, 'bad_batch')].join('|'); f = __one(['bad_batch'], ['toxic', 'toxic', 'none']).f; R = _cb.rob; cardDumpTop(R, 99); o.none = [cardBattlePlay(f, 'chance', 'bad_batch', null), _cb.say.text.split(' \u00b7 ').pop(), _cb.tc.hand.join(), _cb.en.hand.length].join('|'); return o; })()`);
        same(r.play, 'true|3|true|bad_batch::3:|false', 'played'); same(r.none, "false|THE ENEMY'S DECK IS EMPTY|bad_batch|3", 'refused');
    });
    check('EXPIRATION DATE: +5% for each card in their discard pile as it lands, +60% at most; a robot\'s counts yours', () => {
        const r = J(`(function(){ const { f, a } = __one([], []), R = _cb.rob, C = CARD_CHANCE.expiration_date, at = n => { R.en.used = []; R.tc.used = Array(n).fill('seep'); return __mult(_cbModsMerge([C], a, f).mult); }; const L = [0, 1, 6, 12, 20].map(at); _cb.tc.used = ['focus', 'focus']; _cb.en.used = []; return L.concat(__mult(_cbModsMerge([C], f, a).mult), __mult(_ccMult(R, C))); })()`); same(r.join(), '1,1.05,1.3,1.6,1.6,1.1,1.1', 'the counts');
    });
    check('the two new cards can be owned, dealt and used in a deck; each has a maker, words and a picture', () => {
        same(J(`['expiration_date', 'bad_batch'].map(id => [tacticIs(id), tacticType(id), cardMakerOf(id), !!CARD_INFO_TACTIC[id], !!IMG_GOODS[id], tacticCost(id), tacticElement(id)].join('/'))`).join(), 'true/modify/honeybane/true/true/2/toxic,true/action/honeybane/true/true/3/toxic', 'new');
    });

    check('no hidden dodge (the owner, 2026-12-26: "I shouldn\'t have a secret dodge"): after its own basic attack a Toxic follower is hit by every blow, though it is still see-through a moment', () => {
        const r = J(`(function(){ const { f, a } = __one([], []); let n = 0, smoke = 0; f.shielded = false; f.maxHealth = f.health = 1e6; for (let i = 0; i < 60; i++) { ELEMENT_ATTACKS.toxic.physical(f, a); if (f.smokeForm > 0) smoke++; const h = f.health; f.invulnerable = 0; applyDamage(f, 50, null); if (f.health < h) n++; } return [n, smoke]; })()`); same(r.join(), '60,60', 'blows that landed, times see-through');
    });
    check('the enemy\'s tile has its discard pile\'s count, the one EXPIRATION DATE reads', () => {
        const r = J(`(function(){ __one([], []); cardDumpTop(_cb.rob, 3); const I = _cfRobInfo(); return [I.one, I.used, cardDiscardN(_cb.rob)]; })()`); ok(r[0] && r[1] >= 3, 'counted: ' + r); same(r[1], r[2], 'the same count');
    });
    check('EXPIRATION DATE\'s pop-out says what it is worth now', () => {
        const r = J(`(function(){ __one([], []); const R = _cb.rob; R.en.used = []; R.tc.used = Array(4).fill('seep'); return cardStackHTML('expiration_date', ''); })()`); ok(/>Now 4 cards: \+20%</.test(r), r);
    });

    group('THE ROBOTS, BY THE SAME RULES');
    check('a robot REFILLS when its deck runs low and it can pay the 1 more, else plays it NORMAL; EXPIRATION DATE waits for 4 cards in your discard pile; BAD BATCH by a form that can only walk, while your deck has 3', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __one([], []); const R = _cb.rob, P0 = _ccHitP, C0 = _cbCanHit; const plan = (tc, en, low, reach) => { R.tc.hand = tc; R.en.hand = en; R.en.on.clear(); try { _cbStoreOf(R).length = 0; } catch (e) {} R.tc.used = []; const n = low ? 4 : 14; R.tc.pool = Array(n).fill('contagion'); R.en.pool = []; R.pile = []; _cbPileSync(R); _ccHitP = () => 1; if (reach === false) _cbCanHit = (x, t, k) => _cb.foes.indexOf(x) >= 0 ? false : C0(x, t, k); const D = _ccDraw; _ccDraw = () => {}; _cb.foePlan = _cb.foePlan || new Map(); for (const e of _cb.foes) if (!_cb.foePlan.get(e)) _cb.foePlan.set(e, { prey: f, u: 1 }); try { _ccPlan(); } finally { _ccHitP = P0; _ccDraw = D; _cbCanHit = C0; } const W = []; for (const p of R.plays.values()) { for (const m of p.mods) W.push(m.id + (m.C.way ? '/' + m.C.way : '')); if (p.act) W.push(p.act); } return [W.join('&'), R.tc.used.join(), _cbPileLeft(R) - n, R.en.hand.length].join('|'); };
            f.toxicWeakened = 0; o.full = plan(['seep'], ['toxic', 'toxic', 'toxic'], false); o.low = plan(['seep'], ['toxic', 'toxic', 'toxic'], true); o.poor = plan(['seep'], ['toxic'], true); _cb.tc.used = []; _cb.en.used = []; o.exp0 = plan(['expiration_date'], ['toxic', 'toxic'], false); _cb.tc.used = Array(4).fill('focus'); o.exp4 = plan(['expiration_date'], ['toxic', 'toxic'], false);
            o.near = plan(['bad_batch'], ['toxic', 'toxic', 'toxic'], false); o.far = plan(['bad_batch'], ['toxic', 'toxic', 'toxic'], false, false); const by = [...R.plays].find(([x, p]) => p.act === 'bad_batch'); if (by) { const n = _cbPileLeft(_cb); o.word = circuitCardsSlot(by[0], f, false); o.dump = n - _cbPileLeft(_cb); } cardDumpTop(_cb, 99); o.empty = plan(['bad_batch'], ['toxic', 'toxic', 'toxic'], false, false); return o; })()`);
        same(r.full, 'seep|seep|0|2', 'a full deck'); same(r.low, 'seep/refill||1|1', 'a low deck'); same(r.poor, 'seep|seep|0|0', 'no energy for it'); same(r.exp0, '||0|2', 'nothing discarded'); same(r.exp4, 'expiration_date|expiration_date|0|0', 'four discarded');
        same(r.far, 'bad_batch|bad_batch|0|0', 'BAD BATCH'); same(r.word, 'BAD BATCH', 'its turn'); same(r.dump, 3, 'your deck'); same(r.empty, '||0|3', 'your deck empty');
    });
    check('the Toxic Carrier holds EXPIRATION DATE from its first stage and BAD BATCH from its second, each stage as many cards as before; eight rounds against it keep every card of both sides in its place', () => {
        const r = J(`(function(){ const S = CIRCUIT_DECKS.carrier_toxic.stages, o = { sizes: S.map(s => Object.values(s.tactics).reduce((a, b) => a + b, 0)).join(), nw: S.map(s => [s.tactics.expiration_date | 0, s.tactics.bad_batch | 0].join('/')).join(), bad: [] }; __go({ 'tactic:seep': 4, 'tactic:bad_batch': 3, 'tactic:linger': 3, 'energy:toxic': 15 }); const R = _cb.rob, tacs = H => H.tc.pool.length + H.tc.hand.length + H.tc.dull.length + H.tc.used.length + (H.tc.back || []).length + (H.tc.gone || []).filter(x => tacticIs(x)).length;
            R.tc.pool.push('bad_batch', 'expiration_date', 'seep'); R.pile = []; _cbPileSync(R); const t0 = tacs(R), y0 = tacs(_cb); let k = 0; const L = []; for (; k < 8 && cardBattleActive() && _cb.rob === R; k++) { if (tacs(R) !== t0 || tacs(_cb) !== y0) o.bad.push('round ' + k + ': ' + tacs(R) + ' ' + tacs(_cb)); if (R.pile.length !== _cbPileLeft(R)) o.bad.push('its order'); if (!__end()) break; } o.k = k; o.y0 = y0; return o; })()`);
        same(r.sizes, '10,11,12,13', 'the stages'); same(r.y0, 10, 'your ten'); same(r.nw, '1/0,1/1,1/1,1/1', 'the new cards'); same(r.bad.join(), '', 'faults'); ok(r.k >= 6, 'rounds: ' + r.k);
    });

    group('ON SCREEN (real browser)');
    const post = `window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });
(function wait(n) { var ready = STARTUP.state === 'done' && VIEW3D.state === 'ready'; if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100); var out = {};
  try { gameState.running = true; if (typeof dialogueClear === 'function') dialogueClear(); CARD_BATTLE.deck = true; var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { V.dry(true); _simStep(false); } };
    var tcc = partyRoomCells('test_chamber'), m = tcc[Math.floor(tcc.length * 0.8)], a = __foe(m[0], m[1], { level: 1 }); player.x = player.targetX = a.x - 2.5; player.y = player.targetY = a.y; cardBattleChoose(a); for (var i = 0; i < 900 && !(cardBattleActive() && _cb.turn && _cb.turn.who === 'you'); i++) step(1);
    var calm = document.createElement('style'); calm.textContent = '#cbScreen #cbFan .cf-card { transition: none !important; animation: none !important; }'; document.head.appendChild(calm);
    var Q = function (s) { return document.querySelector(s); }, QA = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }, box = function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
    var see = function () { step(1); _cbRefresh(); cardBattleScreen(); }, hits = function (e) { var b = box(e), t = document.elementFromPoint((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); return !!t && (t === e || e.contains(t)); };
    _cb.popPick = player; step(80); _cb.tc.hand = ['seep', 'expiration_date', 'bad_batch']; _cb.en.hand = ['toxic', 'toxic', 'none']; _cb.tc.used = ['focus']; _cb.pile = []; _cbPileSync(_cb); see();
    var up = function (id) { var c = Q('#cbFan .cf-card[data-id="' + id + '"]'); _cf.up = c._cfKey; _cfLayout(); return c; };
    up('seep'); var B = QA('#cbInfo .cw-b'); out.btn = B.map(function (b) { return b.querySelector('b').textContent + ' ' + b.querySelector('i').textContent + (b.classList.contains('on') ? '*' : ''); }).join(); out.big = B.every(function (b) { var q = box(b); return q[3] - q[1] >= 44 && q[2] - q[0] >= 180; }); out.reach = B.every(hits); out.inside = (function (q) { return q[0] >= 0 && q[1] >= 0 && q[2] <= innerWidth && q[3] <= innerHeight; })(box(Q('#cbInfo')));
    Q('#cbInfo .cw-b.refill').click(); see(); var d = Q('#cbFan .cf-card[data-id="seep"]'); out.refill = [cardWay('seep'), d.querySelector('.cf-way').textContent, d.querySelector('.fc-cost b').textContent, !!Q('#cbInfo .cw-b.refill.on'), /POISONED/.test(d.querySelector('.fc-fx').textContent)].join(); up('bad_batch'); out.plain = QA('#cbInfo .cw-b').length + ':' + !!Q('#cbInfo');
  } catch (e) { out.threw = String(e && e.stack || e).slice(0, 500); } out.errs = window.__errs.slice(0, 5); var pre = document.createElement('pre'); pre.id = '__tc'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre); })(0);`;
    if (!findChromium()) console.log('  (no Chromium: the screen is not checked)');
    else for (const size of ['1180,820', '820,1180']) {
        const r = realPage(post, size), S = ' (' + size.replace(',', ' by ') + ')';
        check('nothing broke' + S, () => { ok(!r.none, 'no result'); same(r.threw || '', '', 'threw'); same((r.errs || []).join(' | '), '', 'errors'); });
        check('a Toxic card risen has NORMAL and REFILL beside it, each with its price, big enough for a finger and reachable; the card shows REFILL and its price; BAD BATCH has none' + S, () => {
            same(r.btn, 'NORMAL 1*,REFILL 2', 'the buttons'); ok(r.big, 'their size'); ok(r.reach, 'reachable'); ok(r.inside, 'on the screen'); same(r.refill, 'refill,REFILL,2,true,true', 'REFILL'); same(r.plain, '0:true', 'BAD BATCH');
        });
    }
    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
