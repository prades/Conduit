// MORE COMPANIES IN EVERY ELEMENT (the owner, 2026-12-28: "Company plan, build it all. Yes."; docs/CARD-REDESIGN.md §6.12; js/cardburn.js THE COMPANY PLAN): nine cards of another company, with its trait;
// FIREWALL, HEAT SEEKER, CAUTERIZE, BLINDSIDE, HAZMAT, BREAKWATER, COLD PACK, HEAVY PETAL; the robots play them by the same rules.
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

    group('THE COMPANIES');
    check('EACH COMPANY IN TWO OR THREE ELEMENTS (the owner, 2026-12-28; docs/CARD-REDESIGN.md §6.14): every card of an element is made by one that works in it; each of the thirty-five that moved with the new company\'s trait and not the old one\'s', () => {
        const moved = { grudge: 'rock_bottom hurl precision_cut blood_thinner', motherwall: 'res_assembly_line hand_me_down iron_supplement res_quarry rally', morewatt: 'overcharge miswire quake nest_egg dirty_work', kelvin: 'firewall cauterize', honeybane: 'corrode heavy_petal stand_firm early_bloom breakwater', elsewhere: 'crushing_tide bait planted_feet upheaval cave_in res_loose_earth smoke_bomb', newpeak: 'hazmat reap_the_rot blindside res_warp_field cold_pack permafrost res_frosted_ground backlash pass_it_on double_dose bitter_end head_rush cold_sweat' };
        const T = `id => [cardMakerOf(id), cardIsPack(id) && 'pack', cardIsHere(id) && 'here', cardIsWarranty(id) && 'warranty', cardIsRefund(id) && 'refund', CARD_WAYS[id] && CARD_WAYS[id].over && cardMakerOf(id) === 'grudge' && 'over', CARD_WAYS[id] && CARD_WAYS[id].refill && 'refill'].filter(Boolean).join('/')`;
        const say = {}; for (const m in moved) say[m] = J(`${JSON.stringify(moved[m].split(' '))}.map(${T})`).map(x => x.replace(m, '').replace('/', '') || '-').join(' ');
        same(say.grudge, 'over over over over', 'GRUDGE HEAVY'); same(say.motherwall, '- - - - -', 'motherwall (a WARRANTY is its guard cards\')'); same(say.morewatt, 'pack pack pack pack pack', 'MOREWATT!'); same(say.kelvin, '- -', 'KELVIN+CROSS'); same(say.honeybane, 'refill refill refill - refill', 'HONEYBANE'); same(say.elsewhere, 'here here here here here here here', 'ELSEWHERE'); same(say.newpeak, '- - - - - - - - - - - - -', 'NEWPEAK: its trait, STAYS FRESH, is no way of playing a card (tests/newpeak.js)');
        same(J(`tacticIds().filter(id => { const el = tacticElement(id), m = cardMakerOf(id); return el && m && ['double8', 'offbrand', 'glyph'].indexOf(m) < 0 && cardMakerEls(m).indexOf(el) < 0; })`).join(), '', 'an element its company does not work in'); same(J(`Object.keys(CARD_WAYS).filter(id => CARD_WAYS[id].refill && cardMakerOf(id) !== 'honeybane')`).join(), '', 'a REFILL not HONEYBANE\'s');
        same(J(`Object.keys(CARD_WAYS).filter(id => CARD_WAYS[id].over && cardMakerOf(id) !== 'grudge' && tacticElement(id) !== 'fire')`).join(), '', 'an OVERLOAD neither GRUDGE HEAVY\'s nor FIRE\'s');
    });
    check('OVERLOADED (§6.14): ROCK BOTTOM +50% or 2.5 times, HURL +50%, PRECISION CUT 5 turns, BLOOD THINNER 3 turns; FIRE\'s own, whoever makes them: FIREWALL 3 turns, HEAT SEEKER 80%, CAUTERIZE 40%', () => {
        same(J(`[['rock_bottom', 'mult'], ['rock_bottom', 'bottom'], ['precision_cut', 'turns'], ['blood_thinner', 'thin'], ['firewall', 'firewall'], ['heat_seeker', 'mult'], ['cauterize', 'care']].map(([id, k]) => cardWayCard(id, 'over')[k])`).join(), '1.5,2.5,5,3,3,1.8,0.4', 'their numbers'); same(J(`cardWayCard('hurl', 'over').feed`).join(), '0.5,0.5', 'HURL');
        same(J(`['rock_bottom', 'hurl', 'precision_cut', 'blood_thinner'].map(id => { const a = CARD_CHANCE[id], b = cardWayCard(id, 'over'); return a.bottom ? b.mult > a.mult && b.bottom > a.bottom : a.feed ? b.feed[0] > a.feed[0] : a.thin ? b.thin > a.thin : b.turns > a.turns; })`).join(), 'true,true,true,true', 'each stronger than the card');
    });
    check('BAIT is ELSEWHERE\'s now: NEVER HERE, and no WARRANTY', () => { same(J(`[cardIsHere('bait'), cardIsWarranty('bait')]`).join(), 'true,false', 'its trait'); });

    group('ON A BLOCK: FIREWALL, HAZMAT, BREAKWATER');
    check('FIREWALL: asks for a card of the hand to burn; the first hit nothing and whoever struck it BURNING; the next hit an ordinary block\'s; no other card: refused; taken back, the card is back', () => {
        const r = J(`(function(){ const o = {}; let w = __guard('firewall', ['jab'], ['fire', 'water']); const was = __cnt(); o.ask = cardBattlePlay(w.f, 'chance', 'firewall', null) + ':' + __say(); cardFeedPick('energy', 'water'); o.say = __say(); o.on = [w.f._cbFirewall, w.f._cbPerfect, w.f._cbBlock, (_cb.tc.gone || []).join('/'), _cb.acted.has(w.f)].join(); o.word = /FIREWALL/.test(_cbStateWords(w.f)); const a = __hit(w.f, w.F[0]), b1 = w.F[0].burning > 0, b = __hit(w.f, w.F[1]); o.hit = [a, b1, b > 0, w.F[1].burning > 0].join();
            w = __guard('firewall', ['jab'], ['fire', 'water']); const c = __cnt(); cardBattlePlay(w.f, 'chance', 'firewall', null); cardFeedPick('tactic', 'jab'); o.back = cardBattleUndo() && __cnt() === c && !w.f._cbFirewall; w = __guard('firewall', [], []); _cb.en.on.set(w.f, ['fire']); o.no = cardBattlePlay(w.f, 'chance', 'firewall', null) + ':' + __say() + ':' + _cb.tc.hand.join(); return o; })()`);
        ok(/^true:.*TAP BURN ON A CARD|TAP BURN ON A CARD/.test(r.ask), r.ask); same(r.on, '2,true,true,water,true', 'up: ' + r.say); ok(/FIREWALL \u00b7 .*BURNED/.test(r.say), r.say); ok(r.word, 'said on its plate'); same(r.hit, '0,true,true,false', 'the hits'); ok(r.back, 'taken back'); ok(/NO OTHER CARD TO BURN:firewall$/.test(r.no), r.no);
    });
    check('HAZMAT: each attacker POISONED and 1 card of their deck DUMPED, once each; the block halves as any', () => {
        const r = J(`(function(){ const o = {}; const w = __guard('hazmat', [], ['toxic', 'toxic']); const plain = (() => { w.f._cbBlock = { half: 0.5 }; const x = __hit(w.f, w.F[2]); w.f._cbBlock = false; return x; })(); o.p = cardBattlePlay(w.f, 'chance', 'hazmat', null) + ':' + w.f._cbHazmat; const n = _cbPileLeft(_cb.rob), d = cardDiscardN(_cb.rob); const a = __hit(w.f, w.F[0]); __hit(w.f, w.F[0]); __hit(w.f, w.F[1]); o.r = [n - _cbPileLeft(_cb.rob), cardDiscardN(_cb.rob) - d, w.F.map(e => e.toxicWeakened > 0 || e.poisoned > 0).join('/')].join(); o.half = a > 0; _cbBlockClear(true); o.off = !w.f._cbHazmat; return o; })()`);
        same(r.p, 'true:2', 'up'); same(r.r, '2,2,true/true/false', 'two attackers, one of them twice'); ok(r.half, 'it still hurts'); ok(r.off, 'gone with the round');
    });
    check('BREAKWATER: 1 card RECYCLED for each hit, 3 at most; nothing to bring back spends none', () => {
        const r = J(`(function(){ const o = {}; const w = __guard('breakwater', [], ['water', 'water']); o.p = cardBattlePlay(w.f, 'chance', 'breakwater', null); const L = []; for (let i = 0; i < 5; i++) { __hit(w.f, w.F[i % 3]); L.push(__log(/^BREAKWATER . 1 CARD BACK INTO YOUR DECK/).length); } o.L = L.join(); const v = __guard('breakwater', [], ['water', 'water']); _cb.en.used = []; _cb.tc.used = []; cardPileMark(_cb); cardBattlePlay(v.f, 'chance', 'breakwater', null); __hit(v.f, v.F[0]); o.none = v.f._cbBreakwater; return o; })()`);
        ok(r.p, 'played'); same(r.L, '1,2,3,3,3', 'back'); same(r.none, 3, 'nothing to bring back');
    });

    group('ITS TURN: CAUTERIZE, COLD PACK');
    check('CAUTERIZE: a card of the hand burned, 15% of its health back (a quarter till 2027-01-02), its harmful statuses gone, no turn used (a quick card)', () => {
        const r = J(`(function(){ const o = {}; const w = __guard('cauterize', ['jab'], ['fire']); w.f.maxHealth = 1000; w.f.health = 400; w.f.burning = 100; w.f.soaked = 100; cardBattlePlay(w.f, 'chance', 'cauterize', null); o.wait = !!_cb.ashPick && w.f.health; cardFeedPick('tactic', 'jab'); o.r = [Math.round(w.f.health), w.f.burning > 0, w.f.soaked > 0, _cb.tc.gone.join(), _cb.acted.has(w.f)].join(); o.say = __say(); return o; })()`);
        same(r.wait, 400, 'nothing before the card is picked'); same(r.r, '550,false,false,jab,false', r.say + ' (no turn used: CAUTERIZE is a QUICK CARD since 2026-12-29, the owner: "Small support cards don\'t cost the turn"; it was its follower\'s turn till then)'); ok(/CAUTERIZE \u00b7 JAB BURNED \u00b7 HEALED 15% \u00b7 2 STATUSES GONE/.test(r.say), r.say);
    });
    check('COLD PACK: a fifth of its health back and a card to put ON ICE; no ice energy or nothing to put there: refused', () => {
        const r = J(`(function(){ const o = {}; let w = __guard('cold_pack', ['jab'], ['fire']); __bank(['ice', 'ice']); _cb.en.on.set(w.f, ['ice']); w.f.element = 'ice'; w.f.maxHealth = 1000; w.f.health = 400; o.p = cardBattlePlay(w.f, 'chance', 'cold_pack', null) + ':' + __say(); o.h = Math.round(w.f.health); o.pick = !!(_cb.ashPick && _cb.ashPick.ice); cardIcePick('tactic', 'jab'); o.ice = cardIceN(_cb); w = __guard('cold_pack', ['jab'], ['fire']); __bank([]); o.no = cardBattlePlay(w.f, 'chance', 'cold_pack', null) + ':' + __say(); return o; })()`);
        ok(/^true:.*TAP ICE ON A CARD/.test(r.p), r.p); same([r.h, r.pick, r.ice].join(), '600,true,1', 'healed, offered, on ice'); ok(/^false:.*ICE ENERGY/.test(r.no), r.no);
    });

    group('ON AN ATTACK: HEAT SEEKER, BLINDSIDE, HEAVY PETAL');
    check('HEAT SEEKER: +40% on a BURNING enemy and it cannot be missed; on another, a plain hit that can miss', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __rock(), C = CARD_CHANCE.heat_seeker, acc = cardBattleAcc; f._cbMods = [{ C, on: 'basic' }]; const m = () => __mult(_cbModsMerge([C], a, f).mult); a.burning = 0; cardBattleAcc = () => 0; const roll = () => !!_cbRolls(f, a, true, true, false, 'basic'); o.off = m() + ':' + roll(); a.burning = 100; o.on = m() + ':' + roll(); f._cbMods = []; o.none = roll(); cardBattleAcc = acc; return o; })()`);
        same([r.off, r.on, r.none].join(), '1:true,1.4:false,true', 'missed or not');
    });
    check('BLINDSIDE: +60% on an enemy pushed, pulled or swapped this round, by anyone; its own step and last round\'s push do not count', () => {
        const r = J(`(function(){ const o = {}; const go = how => { const { f, a } = __rock(), C = CARD_CHANCE.blindside; _cb.turn = { who: 'act', f, kind: 'basic' }; _cb.pushQ = []; const b = _cb.foes.filter(_cbFoeOk)[1]; how(f, a, b); _cbPushes(); const L = [a, b].map(t => __mult(_cbModsMerge([C], t, f).mult)); return L.join('/'); }; o.none = go(() => {}); o.push = go((f, a) => cardBattlePush(a, a.x - f.x, a.y - f.y, 1)); o.own = go((f, a) => cardBattlePush(a, a.x - f.x, a.y - f.y, 1, null, true)); o.last = go((f, a) => { cardBattlePush(a, a.x - f.x, a.y - f.y, 1); _cbPushes(); _cb.round++; });
            const w = __rock(['phase_swap_tc'], ['flux', 'flux', 'flux']); w.f.element = 'flux'; const B = _cb.foes.filter(_cbFoeOk); __at(B[1], w.a, 2); __at(B[0], w.f, 1); o.swapped = cardBattlePlay(w.f, 'chance', 'phase_swap_tc', w.a) + ':' + B.filter(t => _CB_COND.shoved(w.f, t)).length; return o; })()`);
        same([r.none, r.push, r.own, r.last].join(), '1/1,1.6/1,1/1,1/1', 'by how many'); same(r.swapped, 'true:2', 'PHASE SWAP\'s two');
    });
    check('HEAVY PETAL: 8% for each card that went back into your deck this battle, 80% at most; a STACKER; its count shown', () => {
        const r = J(`(function(){ const o = {}; const { f, a } = __rock(), m = (n, C) => { _cb.tc.home = n; return __mult(_cbModsMerge([C], a, f).mult); }, C = CARD_CHANCE.heavy_petal; o.m = [m(0, C), m(3, C), m(10, C), m(30, C)].join(); o.s = tacticStacker('heavy_petal') + ':' + cardStackHTML('heavy_petal', '').includes('gone back into your deck'); const w = __rock(['heavy_petal'], ['rock', 'rock']); _cb.tc.home = 4; o.p = cardBattlePlay(w.f, 'chance', 'heavy_petal', w.a, null) + ':' + __say(); return o; })()`);
        same(r.m, '1,1.24,1.8,1.8', 'by how many'); same(r.s, 'true:true', 'a STACKER'); ok(/^true:.*HEAVY PETAL \u00b7 \+32% NOW/.test(r.p), r.p);
    });
    check('the eight are whole: in the game, their words, pictures, marks and symbols', () => {
        const ids = ['firewall', 'heat_seeker', 'cauterize', 'blindside', 'hazmat', 'breakwater', 'cold_pack', 'heavy_petal'];
        same(J(`${JSON.stringify(ids)}.map(id => [tacticType(id), tacticElement(id), tacticCost(id), !!CARD_INFO_TACTIC[id], !!CARD_MAKERS[cardMakerOf(id)].flat || !!IMG_GOODS[id] /* (NEWPEAK's cards have no product, its pyramid alone: docs/CARD-MAKERS.md) */, !!FX_CARD[id], !!CARD_ICONS[id]].join('/')).join(' ')`), ['modify/fire/1', 'modify/fire/1', 'action/fire/1', 'modify/flux/2', 'modify/toxic/1', 'modify/water/1', 'action/ice/1', 'modify/blossom/2'].map(s => s + '/true/true/true/true').join(' '), 'the eight');
        ok(J(`${JSON.stringify(ids)}.every(id => { const i = cardInfo({ k: 'tactic', id }); return i && i.words; })`), 'explained');
    });

    group('THE ROBOTS (docs/FACILITY-CIRCUIT.md §4)');
    check('their decks: BLINDSIDE from Trickster\'s second stage; HEAT SEEKER, COLD PACK and HAZMAT in the last two of the Fire, Ice and Toxic Carriers; BREAKWATER in all four of SUDS (for WATER\'s job, 2027-01-01); each stage the size it was', () => {
        same(J(`[['carrier_flux', 'blindside'], ['carrier_fire', 'heat_seeker'], ['carrier_ice', 'cold_pack'], ['carrier_toxic', 'hazmat'], ['suds', 'breakwater']].map(([w, id]) => CIRCUIT_DECKS[w].stages.map(s => (s.tactics[id] | 0) + ':' + Object.values(s.tactics).reduce((a, b) => a + b, 0)).join(' '))`).join(', '), '0:10 1:11 1:12 1:13, 0:10 0:11 1:12 1:13, 0:10 0:11 1:12 1:13, 0:10 0:11 1:12 1:13, 1:10 1:11 1:12 1:13', 'by stage');
    });
    check('they plan and play each by the same rules', () => {
        const r = J(`(function(){ const o = {}; const go = (who, id, el, set, extra) => { globalThis.__who = who; __go(); const R = _cb.rob, F = _cb.foes.filter(_cbFoeOk), Y = _cbSquad(); R.tc.hand = [id].concat(extra || []); R.en.hand = [el, el, el]; R.en.total[el] = 60; R.en.used = __rep(el, 4); R.tc.used = ['jab', 'jab']; cardPileMark(R); set(R, F, Y); _cbPileSync(R); R.plan = null; _ccPlan(); o.acts = [...R.plays.values()].map(p => p.act || (p.guards || []).join('+') || p.mods.map(m => m.id).join('+') || '-').join(); const f = Y.find(u => !_cb.acted.has(u)); cardBattlePlay(f, 'block'); cardBattleEndTurn(); __steps(9000, () => !cardBattleActive() || __mine()); return _cb.log.map(l => l.text).filter(t => new RegExp(CARD_CHANCE[id].name).test(t)).slice(0, 2).join('|'); };
            const near = (R, F, Y) => { __near(Y[0], F[0]); __near(Y[1], F[0]); }, far = (R, F, Y) => { for (const u of Y) __at(u, F[0], 7); for (const a of F) a.health = a.maxHealth * 0.5; };
            const till = f => { let x = ''; for (let i = 0; i < 5 && !x; i++) x = f(); return x; };
            o.hs = till(() => go('carrier_fire', 'heat_seeker', 'fire', (R, F, Y) => { near(R, F, Y); for (const u of Y) u.burning = 1e5; })); o.hs0 = go('carrier_fire', 'heat_seeker', 'fire', (R, F, Y) => { near(R, F, Y); for (const u of Y) u.burning = 0; });
            o.ca = go('carrier_fire', 'cauterize', 'fire', far, ['upheaval', 'res_quarry']); o.cp = go('carrier_ice', 'cold_pack', 'ice', (R, F, Y) => { far(R, F, Y); _cbStoreOf(R).push('ice', 'ice'); }, ['finish']);
            o.fw = till(() => go('carrier_core', 'firewall', 'core', (R, F, Y) => { near(R, F, Y); R.en.hand = ['core']; }, ['upheaval', 'res_quarry'])); o.hz = till(() => go('carrier_core', 'hazmat', 'core', near)); o.bw = till(() => go('carrier_core', 'breakwater', 'core', near)); o.hp = till(() => go('gravel', 'heavy_petal', 'blossom', (R, F, Y) => { near(R, F, Y); R.tc.home = 6; })); o.hp0 = go('gravel', 'heavy_petal', 'blossom', near);
            o.ok = (() => { const R = _cb.rob, F = _cb.foes.filter(_cbFoeOk), t = _cbSquad()[0], N = R.plan; const P = { act: 'void_pull', tgt: t, mods: [] }; R.plays.set(F[0], P); const b = N.before; N.before = (x, y) => x === F[0] && y === F[1]; t._cbShoveK = 0; const a = _ccModOk(F[1], t, CARD_CHANCE.blindside, N), c = _ccModOk(F[2], t, CARD_CHANCE.blindside, N); N.before = b; return a + ':' + c; })(); return o; })()`);
        ok(/HEAT SEEKER/.test(r.hs), 'HEAT SEEKER: ' + r.hs); same(r.hs0, '', 'not on one that is not BURNING'); ok(/CAUTERIZE.*HEALED/.test(r.ca), 'CAUTERIZE: ' + r.ca); ok(/COLD PACK.*HEALED/.test(r.cp), 'COLD PACK: ' + r.cp + ' ' + r.acts);
        ok(/FIREWALL/.test(r.fw), 'FIREWALL: ' + r.fw); ok(/HAZMAT/.test(r.hz), 'HAZMAT: ' + r.hz); ok(/BREAKWATER/.test(r.bw), 'BREAKWATER: ' + r.bw); ok(/HEAVY PETAL/.test(r.hp), 'HEAVY PETAL: ' + r.hp); same(r.hp0, '', 'not on nothing'); same(r.ok, 'true:false', 'BLINDSIDE after a friend\'s pull, not before it');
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
    out.fit = [['firewall', 'heat_seeker', 'cauterize', 'blindside'], ['hazmat', 'breakwater', 'cold_pack', 'heavy_petal']].map(function (H) { _cb.tc.hand = H.slice(); _cbPileSync(_cb); see(); return H.map(function (id) { var x = Q('#cbFan .cf-card[data-id="' + id + '"] .fc-fx'); if (!x) out.dbg = JSON.stringify([id, (document.querySelector('.cb-card[data-id="heat_seeker"]')||{}).outerHTML, _cb.tc.hand, _cb.tc.used, [].map.call(document.querySelectorAll('#cbFan .cf-card'), function (c) { return c.getAttribute('data-id') + '/' + c.className; })]); return id + ':' + (x && x.scrollHeight - x.clientHeight <= 1); }).join(' '); }).join(' ');
    var OV = [['firewall', 'heat_seeker', 'cauterize'], ['rock_bottom', 'hurl'], ['precision_cut', 'blood_thinner']]; _cb.tc.way = {}; OV.forEach(function (H) { H.forEach(function (id) { _cb.tc.way[id] = 'over'; }); }); out.over = OV.map(function (H, i) { _cb.popPick = i > 1 ? player : f; _cb.tc.hand = H.slice(); _cbPileSync(_cb); see(); return _cb.tc.hand.map(function (id) { var x = Q('#cbFan .cf-card[data-id="' + id + '"] .fc-fx'); return id + ':' + (!!x && x.scrollHeight - x.clientHeight <= 1) + (x ? x.scrollHeight - x.clientHeight : '/none'); }).join(' '); }).join(' ');
  } catch (e) { out.error = String(e && e.stack || e); } done(); }
 var n = 0, t = setInterval(function () { if (STARTUP.state === 'done' && VIEW3D.state === 'ready' || ++n > 400) { clearInterval(t); go(); } }, 100); })();`, size);
        if (!r) { console.log('  --   no browser here'); continue; }
        check(size + ': the eight cards\' words fit, and the seven OVERLOADED', () => {
            ok(!r.error && r.on, r.error || 'a battle'); ok(!r.dbg, r.dbg); ok(!/false/.test(r.fit) && r.fit.split(' ').length === 8, r.fit); ok(!/false/.test(r.over) && r.over.split(' ').length === 7, r.over);
        });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
