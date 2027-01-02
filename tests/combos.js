// COMBOS AND JOBS: WAYS FOR A FOLLOWER TO EARN ENERGY (the owner, 2027-01-01, by question boxes: "Combos that pay energy"; js/combos.js, js/combat.js, js/cardbattle.js, js/battleui.js; docs/INSTINCT-BATTLES.md §9.53), in real
// battles, yours and a robot's.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { a = typeof a === 'object' ? JSON.stringify(a) : a; b = typeof b === 'object' ? JSON.stringify(b) : b; if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.power = 10; f.health = f.maxHealth = 1000; f.cards = [null, null]; });
        globalThis.__fight = id => { for (let k = 0; k < 4; k++) { if ((circuitHallPut(id), circuitChallenge(id, true)) && __steps(3000, __mine)) return true; __steps(400, () => false); } return false; };
        globalThis.__DECK = { 'tactic:mend': 4, 'tactic:snack': 4, 'tactic:hunker': 3, 'tactic:brace': 3, 'tactic:iron_supplement': 4, 'energy:toxic': 6, 'energy:flux': 6 };
        globalThis.__go = (id, deck) => { if (cardBattleActive()) cardBattleReset(); __forms(); deck = deck || __DECK; deckReset(); energyReset(); const i = deckNew('T'); for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i);
            if (!__fight(id || 'carrier_fire')) return false; for (const u of _cbSquad().concat(_cb.foes)) if (u) { u.health = u.maxHealth = 1e6; } return true; };
        globalThis.__deal = (tac, en) => { const T = _cb.tc, E = _cb.en; for (const id of T.hand.splice(0)) T.pool.push(id); for (const el of E.hand.splice(0)) E.pool.push(el); for (const id of tac) { const i = T.pool.indexOf(id); if (i >= 0) T.pool.splice(i, 1); T.hand.push(id); } for (const el of en || []) { const i = E.pool.indexOf(el); if (i >= 0) E.pool.splice(i, 1); E.hand.push(el); } T.fresh = []; _cb.pile = null; _cbPileSync(_cb); };
        globalThis.__u = r => _cbSquad().find(u => u.role === r);
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) cardBattlePlay(__u('camper'), 'block'); if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };
        globalThis.__log = re => (_cb.log || []).map(l => l.t || l.text || '').filter(t => re.test(t));
        globalThis.__single = u => cardBattleSingle(u, 'basic', null);
        /* the roll asked with the worst of dice: it misses with the chance it was given (100: it rolls none) */ globalThis.__chance = (u, t) => { const q = CARD_BATTLE.deal.rnd; CARD_BATTLE.deal.rnd = () => 0.99999; try { const m = _cbRolls(u, t, __single(u), false, false, 'basic'); return m ? Math.round(m.p * 100) : 100; } finally { CARD_BATTLE.deal.rnd = q; } };`);
    run(`globalThis.__as = (r, form, el) => { const u = __u(r); u.evolved = form; u.element = el; u.elements = null; u._cbJob = u._cbEarned = null; return u; };
        globalThis.__on = u => (_cb.en.on.get(u) || (_cb.rob && _cb.rob.en.on.get(u)) || []).slice();
        globalThis.__clean = () => { _cb.en.on.clear(); _cb.rob.en.on.clear(); _cb.orders.length = 0; _cb.combo = null; for (const u of _cbSquad().concat(_cb.foes)) if (u) { u._cbJob = u._cbEarned = u._cbSetBy = u._cbMods = null; u.soaked = u.slowed = u.stunned = u.asleep = u.glitched = u.blinded = 0; u.frozen = false; } };
        /* a blow of u's own attack, in its own turn (or a robot's form's in its) */
        globalThis.__blow = (u, list, n) => { const mine = _cbSquad().includes(u), T0 = _cb.turn, p = _cb.playing; _cb.playing = true; _cb.turn = mine ? { who: 'act', f: u, kind: 'basic' } : { who: 'foe', a: u }; const out = [];
            for (let i = 0; i < (n || 1); i++) for (const t of list) { const h = t.health; applyDamage(t, 100, u, null, false, false, { which: 'main', stat: 'atk' }); out.push(Math.round((h - t.health) * 100) / 100); } comboTick(_cb.turn); const T1 = _cb.turn; _cb.turn = T0; comboTick(T0); _cb.playing = p; return out; };`);
    group('COMBOS (the owner, 2027-01-01)');
    check('on in a battle with a deck and the bank, for both sides; off by its switch', () => {
        same(J(`[__go('carrier_flux'), comboOn(), (CARD_BATTLE.combo = false, comboOn()), (CARD_BATTLE.combo = 'uniform', comboOn())]`), [true, true, false, true], 'the rule');
    });
    for (const [el, form, st, fr] of [['electric', 'thunderhead', 'soaked', 400], ['ice', 'maw', 'soaked', 400], ['metal', 'acceleratorbug', 'slowed', 400]]) check(`${el} on an enemy a teammate made ${st}: ${el === 'ice' ? 'harder, and no energy (the owner, 2027-01-01: "Lose the energy only")' : '1 ' + el + ' energy on it'}, the status used up; its own set-up pays nothing and is not used up`, () => {
        const r = J(`(function(){ __clean(); const u = __as('brawler', '${form}', '${el}'), m = __as('sniper', 'rotshard', 'toxic'), t = _cb.foes.find(_cbFoeOk), o = {}; t.element = 'none'; t.elements = null;
            const plain = __blow(u, [t])[0]; o.none = __on(u); __clean(); const put = by => { _cb.turn = { who: 'act', f: by }; ${st === 'soaked' ? `applySoak(t, ${fr})` : `applySlow(t, ${fr}, 0.5)`}; _cb.turn = { who: 'you', t0: _cbF() }; };
            put(u); o.self = [!!comboReady(u, t), __blow(u, [t]).length, __on(u).length, t.${st} > 0]; __clean(); put(m); o.ready = comboReady(u, t); o.hot = [comboHot().foes.size, comboHot().mine.has(u)]; const hit = __blow(u, [t])[0]; o.pay = __on(u); o.up = t.${st}; o.more = hit > plain * 1.05; o.k = hit / plain; o.again = (__blow(u, [t]), __on(u).length); return o; })()`);
        same(r.none, [], 'a plain hit paid'); same([r.self[2], r.self[3]], [0, true], 'its own set-up'); ok(r.ready, 'not ready'); same(r.pay, el === 'ice' ? [] : [el], 'the energy'); same(r.up, 0, 'the status stays'); ok(r.more, 'no more damage: ×' + r.k); same(r.again, el === 'ice' ? 0 : 1, 'a second hit paid with no status');
        if (el === 'metal') ok(r.k > 1.2 && r.k < 1.3, 'PINS is not ×1.25: ' + r.k);
    });
    check('an attack that catches several: each takes the combo, the energy once', () => {
        const r = J(`(function(){ __go('gravel'); __clean(); const u = __as('brawler', 'thunderhead', 'electric'), L = _cb.foes.filter(_cbFoeOk).slice(0, 2); for (const t of L) { t.element = 'none'; t.elements = null; applySoak(t, 400); } const n = L.length; __blow(u, L, 2); return [n, __on(u), L.map(t => t.soaked)]; })()`);
        ok(r[0] === 2, 'two enemies wanted'); same(r[1], ['electric'], 'energy'); same(r[2], [0, 0], 'statuses');
    });
    check('toxic on a soaked one (SEEPS) keeps its damage and pays nothing', () => same(J(`(function(){ __clean(); const u = __as('brawler', 'seeper', 'toxic'), t = _cb.foes.find(_cbFoeOk); applySoak(t, 400); __blow(u, [t]); return [__on(u).length, t.soaked > 0]; })()`), [0, true], 'SEEPS'));
    check('a robot\'s form by the same rule, on one of yours', () => same(J(`(function(){ __clean(); const a = _cb.foes.find(_cbFoeOk), was = a.element, t = __u('camper'); a.element = 'electric'; t._cbBlock = false; applySoak(t, 400); __blow(a, [t]); const o = [__on(a).filter(e => e === 'electric').length, t.soaked]; a.element = was; return o; })()`), [1, 0], 'its combo'));
    group('JOBS');
    const job = (el, form, doing, n) => J(`(function(){ __clean(); const u = __as('brawler', '${form}', '${el}'), g = __u('camper'), t = _cb.foes.find(_cbFoeOk), R = _cb.rob; ${doing}; return __on(u).filter(e => e === '${el}').length; })()`);
    check('TOXIC: a card of theirs dumped (one since 2027-01-01, the owner: "Yeah"; two until then), once a round', () => { same(job('toxic', 'seeper', `cardDump(u, 1, 'X')`), 1, 'one card'); same(job('toxic', 'seeper', `cardDump(u, 1, 'X'); cardDump(u, 1, 'X')`), 1, 'two'); same(job('toxic', 'seeper', `cardDump(u, 3, 'X'); cardDump(u, 3, 'X')`), 1, 'once a round'); same(job('fire', 'quillstone', `cardDump(u, 3, 'X')`), 0, 'not fire\'s'); });
    check('ROCK: two of its own side\'s cards in the pile: DUMP TRUCK\'s, or two cards played on it; one burned does not count', () => {
        same(job('rock', 'grindstone', `cardDumpOwn(u, 4, 'X')`), 1, 'DUMP TRUCK'); const played = L => `_cb.tc.rnd = null; for (const [id, way] of ${JSON.stringify(L)}) cardRound(_cb).push({ id, r: _cb.round, f: u, way }); comboPlayed(); _cb.tc.rnd = null`;
        same(job('rock', 'grindstone', played([['snack', '']])), 0, 'one card'); same(job('rock', 'grindstone', played([['snack', ''], ['heavy_blow', '']])), 1, 'two'); same(job('rock', 'grindstone', played([['hurl', '']])), 1, 'HURL and the card it throws'); same(job('rock', 'grindstone', played([['snack', ''], ['charge', 'cheap']])), 0, 'a burned one');
        same(job('fire', 'quillstone', played([['charge', 'cheap']])), 1, 'FIRE: a card burned'); same(job('fire', 'quillstone', played([['charge', '']])), 0, 'FIRE: none burned'); same(job('fire', 'quillstone', played([['feed_the_fire', '']])), 1, 'FEED THE FIRE'); same(job('fire', 'quillstone', played([['wrecking_ball', '']])), 1, 'out of the pile');
    });
    check('WATER: a card brought back; BLOOM: a hurt teammate healed, not itself, not a trickle; CORE: a hit blocked', () => {
        same(job('water', 'hydrastone', `_cb.en.used.push('ice', 'ice'); cardRecycle(u, 1, 'X')`), 1, 'RECYCLE');
        same(job('blossom', 'deadweight', `g.health = g.maxHealth / 2; healUnit(g, g.maxHealth * 0.2, u)`), 1, 'a teammate'); same(job('blossom', 'deadweight', `g.health = g.maxHealth / 2; healUnit(g, g.maxHealth * 0.02, u)`), 0, 'a trickle'); same(job('blossom', 'deadweight', `u.health = u.maxHealth / 2; healUnit(u, u.maxHealth * 0.2, u)`), 0, 'itself'); same(job('blossom', 'deadweight', `g.health = g.maxHealth; healUnit(g, g.maxHealth * 0.2, u)`), 0, 'nobody hurt');
        same(job('core', 'hammerslug', `u._cbBlock = true; instinctBlocked(u, t); instinctBlocked(u, t); u._cbBlock = false`), 1, 'a block'); run(`for (const u of _cbSquad()) if (u) u.health = u.maxHealth`);
    });
    check('FLUX: a push that moved somebody, a swap; a push that went nowhere is none', () => {
        same(job('flux', 'mimic', `comboPush({ job: u, t, k: 1 })`), 1, 'a push'); same(job('flux', 'mimic', `comboPush({ job: u, t, k: 0 })`), 0, 'held'); same(job('flux', 'mimic', `comboPush({ job: u, t: u, k: 1 })`), 0, 'itself');
        same(job('flux', 'mimic', `comboCard(u, () => { const p = _cb.slots.get(u), q = _cb.slots.get(g); _cb.slots.set(u, q); _cb.slots.set(g, p); }); { const p = _cb.slots.get(u), q = _cb.slots.get(g); _cb.slots.set(u, q); _cb.slots.set(g, p); }`), 1, 'a swap');
        same(J(`(function(){ __clean(); const u = __as('brawler', 'mimic', 'flux'), t = _cb.foes.find(_cbFoeOk), s = _cbSq(t), H = cardHexRoom(); _cb.pushQ = []; let d = null; comboCard(u, () => cardBattlePush(t, 1, 0, 1)); d = _cb.pushQ[0].job === u; _cb.pushQ = []; return d; })()`), true, 'whose push it is');
    });
    check('a whole round: GROUND is hit, stands on one hex and earns it; what the round earned is on it as you plan the next, not in the bank and not stuck, and goes the round after', () => {
        const r = J(`(function(){ if (!__go('carrier_flux')) return null; let o0; __clean(); const u = __as('camper', 'dustfeeler', 'ground'); _cb.en.on.clear(); _cbStoreOf(_cb).length = 0; for (const a of _cb.foes) a.evolved = a.evolved; comboRoundStart(); const ro = cardBattlePush, rp = cardBattlePull; cardBattlePush = () => true; cardBattlePull = () => true;
            try { o0 = []; comboRoundEnd(); o0.push(__on(u).length); comboRoundStart(); comboHurt(u, __u('brawler')); comboRoundEnd(); o0.push(__on(u).length); comboRoundStart(); const hit = () => { const r = comboRoundEnd; comboRoundEnd = function () { comboRoundEnd = r; comboHurt(u, _cb.foes[0]); r(); }; }; hit(); cardBattlePlay(u, 'block'); const e1 = __end(), o = { e1, o0, at: _cb.stood ? true : false, on: __on(u), stuck: u._cbStuck, log: __log(/UNMOVED/).length, tell: comboTell(u) }; _cb.en.hand.length = 0; const n = __on(u).filter(e => e === 'ground').length; hit(); cardBattlePlay(u, 'block'); o.e2 = __end(); o.on2 = __on(u).filter(e => e === 'ground').length; o.n = n; o.stuck2 = u._cbStuck || {}; o.bank = _cbStoreOf(_cb).filter(e => e === 'ground').length; return o; } finally { cardBattlePush = ro; cardBattlePull = rp; } })()`);
        ok(r && r.e1 && r.e2, 'the rounds were not played ' + JSON.stringify(r)); ok(r.n >= 1, 'nothing on it ' + JSON.stringify(r)); same(r.o0, [0, 0], 'paid without an enemy\'s hit'); same(r.stuck, null, 'stuck'); ok(r.log >= 1, 'not in the log'); same(r.tell.name, 'UNMOVED', 'its tile'); ok(r.bank + (r.stuck2.ground | 0) >= 1, 'the first one went nowhere ' + JSON.stringify(r)); same(r.on2 - (r.stuck2.ground | 0), 1, 'the new one');
    });
    check('every element in the game has one thing to do, and its tile says it', () => {
        const r = J(`ELEMENTS.filter(e => !e.none).map(e => { const u = __u('brawler'), w = u.element; u.element = e.id; const D = comboTell(u), h = comboRowHTML(u); u.element = w; return [e.id, !!D && (e.id === 'ice' ? /ice energy/ : /\\+1/).test(D.rule) && h.includes(D.name), (!!COMBO_PAIRS[e.id]) + (!!COMBO_JOBS[e.id])]; })`); for (const [id, t, n] of r) if (id !== 'light') ok(t && n === 1, id + ' ' + t + ' ' + n);
    });
    group('A ROBOT PLANS FOR IT (the owner, 2027-01-01: "Make the robots plan around their combos")');
    // one plan of a robot's at its last stage: its hand and its bank given, everybody in everybody's reach unless `reach` says who cannot, its forms acting in the order of `pace`; what it plans, told
    run(`globalThis.__stage = [circuitStageOf, circuitArenaStage, circuitDeckBanned]; circuitStageOf = () => 4; circuitArenaStage = () => 4; CIRCUIT_DECK88.on = false; globalThis.__who = null;
        globalThis.__plan = (id, hand, en, before, reach) => { if (__who !== id) { if (!__go(id)) return null; __who = id; } __clean(); const R = _cb.rob, H = _cbCanHit, D = _cbHexDist, S = cardBattleSpeedOf, F = _cb.foes.filter(_cbFoeOk), Y = _cbSquad().filter(f => f !== player && f.health > 0);
            for (const u of F.concat(Y)) { u.health = u.maxHealth; u._cbHitBy = null; } R.tc.hand = hand.slice(); R.tc.pool = Array(12).fill('mark'); R.tc.used = []; R.tc.rnd = null; R.tc.here = []; R.en.on.clear(); R.en.hand = en.slice(); _cbStoreOf(R).length = 0; R.save = null; R.chased = 0; R.aside = null; R.drawnAt = _ccHeldKey(_cb.round);
            const b = r => F.find(f => f.role === r), X = { R, F, Y, b, y: r => Y.find(f => f.role === r) }, far = {}; if (before) before(X);
            _cbCanHit = (a, t, k, i) => reach ? !!reach(a, t, X) : true; _cbHexDist = () => 1; cardBattleSpeedOf = u => u.role === 'brawler' ? 3 : u.role === 'sniper' ? 2 : 1;
            try { circuitCardsPlan(); } finally { _cbCanHit = H; _cbHexDist = D; cardBattleSpeedOf = S; }
            const N = R.plan, row = a => { const p = R.plays.get(a) || {}, q = _cb.foePlan.get(a); return { on: q && q.prey ? q.prey.role : null, mods: (p.mods || []).map(m => m.id), way: cardRound(R).filter(c => c.f === a).map(c => c.way), act: p.act || null, hold: p.hold || null, why: p.why || null, block: !!(N && N.block.has(a)), link: p.link ? p.link.role : null }; };
            return { br: row(b('brawler')), sn: b('sniper') ? row(b('sniper')) : null, ca: b('camper') ? row(b('camper')) : null, combo: N && N.combo ? [N.combo.id, N.combo.by.role, N.combo.on.role, N.combo.fin.role, N.combo.now] : null, en: R.en.hand.length }; };`);
    const plan = (...a) => J('__plan(' + a.join(',') + ')');
    check('METAL: PIERCE by the fastest on the one a teammate after it can pin, and that teammate goes for the same one; a link and the reason said', () => {
        const r = plan(`'salvage'`, `['pierce']`, `['metal', 'metal', 'metal', 'metal']`); ok(r && r.combo, 'no combo planned ' + JSON.stringify(r)); same(r.combo[1], 'brawler', 'who sets up'); same(r.combo[4], true, 'finished this round'); ok(r.br.mods.includes('pierce'), 'PIERCE not on it'); same(r.br.on, r.combo[2], 'the setter\'s target'); same(r[r.combo[3] === 'sniper' ? 'sn' : 'ca'].on, r.combo[2], 'the finisher\'s target'); same([r.br.why, r.br.link], ['SETS UP PINS', r.combo[2]], 'the reason and the link');
        const c = plan(`'salvage'`, `['pierce']`, `['metal', 'metal', 'metal', 'metal']`, `X => { COMBO_PLAN.on = false; }`); run('COMBO_PLAN.on = true'); same([c.combo, c.br.why], [null, null], 'its switch off');
    });
    check('a combo ready comes first: the one of yours already carrying the status, not the nearest; not by the form that put it on; one form each', () => {
        const r = plan(`'salvage'`, `[]`, `['metal', 'metal', 'metal']`, `X => { const t = X.y('camper'); t.slowed = 400; t.slowFactor = 0.5; t._cbSetBy = { slowed: X.b('brawler') }; }`); same([r.sn, r.ca].filter(x => x.on === 'camper').length >= 1, true, 'nobody finishes it ' + JSON.stringify(r)); same(r.combo, null, 'it sets up another as well');
        const own = J(`(function(){ const a = _cb.foes.find(f => f.role === 'brawler'), t = _cbSquad().find(f => f.role === 'camper'); return [!!comboReady(a, t), !!comboReady(_cb.foes.find(f => f.role === 'sniper'), t)]; })()`); same(own, [false, true], 'its own set-up');
    });
    check('ELECTRIC: RIPTIDE for the next round when nobody can finish it in this one, never on one already ready; its Mage\'s energy for the finishing hit is kept', () => {
        const surge = `X => { X.R.save = { form: X.b('brawler'), since: _cb.round - 9 }; }`, r = plan(`'carrier_electric'`, `['riptide']`, `Array(3).fill('electric')`, surge); ok(r && r.combo && r.combo[0] === 'riptide', 'no RIPTIDE ' + JSON.stringify(r)); ok(r.br.mods.concat(r.sn.mods, r.ca.mods).includes('riptide'), 'RIPTIDE not played ' + JSON.stringify(r));
        const late = plan(`'carrier_electric'`, `['splash']`, `Array(2).fill('electric')`, surge, `(a, t, X) => a.role !== 'sniper' && a.role !== 'brawler' || !X.F.includes(a)`); ok(late.combo && late.combo[1] === 'camper' && late.combo[4] === false, 'the slowest form does not set up for the next round ' + JSON.stringify(late));
        const held = J(`[comboHolds({ combo: { now: true, fin: { role: 'sniper' } } }, {}), comboHolds({ combo: { now: false, fin: { role: 'sniper' } } }, {}), comboHolds({ combo: { now: true, fin: { role: 'camper' } } }, {}), comboHolds(null, {})]`); same(held, [1, 0, 0, 0], 'the energy kept');
    });
    check('ELECTRIC\'s Mage, holding its energy for the surge, lets it go for a combo that is ready', () => {
        const hold = plan(`'carrier_electric'`, `[]`, `['electric', 'electric']`); ok(hold.sn.hold, 'it does not hold ' + JSON.stringify(hold.sn)); const r = plan(`'carrier_electric'`, `[]`, `['electric', 'electric']`, `X => { const t = X.y('sniper'); t.soaked = 400; t._cbSetBy = { soaked: X.b('camper') }; X.b('brawler').stunned = 99; }`); run(`for (const f of _cb.foes) f.stunned = 0`); same([r.sn.hold, r.sn.on], [null, 'sniper'], 'it still holds');
    });
    check('FIRE: the card it plays is burned (OVERLOADED, or CHEAP), and the game remembers how a robot played it, so FUEL pays', () => {
        const r = plan(`'carrier_fire'`, `['inferno_lash']`, `['fire', 'fire', 'fire', 'fire']`); const L = [r.br, r.sn, r.ca].filter(Boolean).find(x => x.mods.includes('inferno_lash')); ok(L && ['over', 'cheap'].includes(L.way[0]), 'not burned ' + JSON.stringify(r));
        same(J(`(function(){ const n = _cb.foes.reduce((k, f) => k + __on(f).length, 0); comboPlayed(); return _cb.foes.reduce((k, f) => k + __on(f).length, 0) > n; })()`), true, 'FUEL not paid');
        same(J(`[comboBurnWay(_cb.foes[0], 'inferno_lash', '', { fed: new Set([_cb.foes[0]]) }, () => 1), comboBurnWay(_cb.foes[0], 'mark', '', {}, () => 1)]`), ['', ''], 'twice, or a card with no such way');
    });
    check('TOXIC: one SEEP on a hit does the job, on one already POISONED too; a second is not wasted on the same hit (one card since 2027-01-01; it was two on the same hit)', () => {
        const wet = `X => { for (const t of X.Y) { t.poisoned = 400; } }`, two = plan(`'carrier_toxic'`, `['seep', 'seep']`, `Array(6).fill('toxic')`, wet), one = plan(`'carrier_toxic'`, `['seep']`, `Array(6).fill('toxic')`, wet); const n = r => [r.br, r.sn, r.ca].map(x => x.mods.filter(m => m === 'seep').length).sort().reverse().join(); same([n(two), n(one)], ['1,0,0', '1,0,0'], 'SEEPs by form');
    });
    check('ROCK: two cards on one form, neither burned, so LOAD UP pays; FLUX: the last of its side to strike SHOVES', () => {
        const r = plan(`'gravel'`, `['raw_power', 'heavy_load']`, `Array(8).fill('rock')`, `X => { X.R.tc.used = Array(9).fill('mark'); }`), L = [r.br, r.sn, r.ca].filter(x => x && x.mods.length); ok(L.length && L.every(x => x.mods.length < 2 || x.way.filter(w => w === 'over').length < 2), 'both burned ' + JSON.stringify(r));
        same(J(`(function(){ const a = _cb.foes.find(f => f.element === 'rock'), W = (mods, hand) => { const h = _cb.rob.tc.hand; _cb.rob.tc.hand = hand; a._cbJob = null; const w = comboBurnWay(a, 'raw_power', 'over', {}, () => 1, { mods }); _cb.rob.tc.hand = h; return w; }; return [W([], []), W([{ burnt: false }], []), W([{ burnt: true }], [])]; })()`), ['over', '', 'over'], 'alone it is OVERLOADED, beside another it is not');
        const f = plan(`'carrier_flux'`, `['shove', 'shove', 'shove']`, `['flux', 'flux', 'flux']`), off = plan(`'carrier_flux'`, `['shove', 'shove', 'shove']`, `['flux', 'flux', 'flux']`, `X => { COMBO_PLAN.on = false; }`); run('COMBO_PLAN.on = true');
        const S = r => [r.br, r.sn, r.ca].map(x => x.mods.includes('shove')); same(S(f).slice(0, 2), S(off).slice(0, 2), 'one that others still go for'); ok(S(f)[2], 'the last to act does not SHOVE ' + JSON.stringify(f));
    });
    check('CORE: a form that can strike nobody blocks though it holds no card for it; GROUND: one that could only walk stands its ground under a hit, never two rounds running', () => {
        const no = `(a, t, X) => !X.F.includes(a)`, c = plan(`'carrier_core'`, `[]`, `['core']`, `null`, no); same([c.br, c.sn, c.ca].filter(x => x.block).length, 1, 'one blocks');
        const g = plan(`'brak'`, `[]`, `['ground']`, `X => { for (const f of X.F) f._coStood = null; }`, no); same([g.br, g.sn, g.ca].filter(x => x.hold === 'STANDS ITS GROUND').length, 3, 'they stand'); same(plan(`'brak'`, `[]`, `['ground']`, `X => { for (const f of X.F) f._coStood = _coKey() - 1; }`, no).br.hold, null, 'two rounds running');
    });
    check('BLOOM: a teammate that lacks a little is healed, itself only when it lacks a lot', () => {
        const r = plan(`'outofoffice'`, `['mend']`, `Array(4).fill('blossom')`, `X => { const t = X.b('camper'); t.health = t.maxHealth * 0.85; }`), L = [r.br, r.sn]; ok(L.some(x => x.act === 'mend'), 'nobody heals it ' + JSON.stringify(r)); const s = plan(`'outofoffice'`, `['mend']`, `Array(4).fill('blossom')`, `X => { for (const f of X.F) if (f.role !== 'brawler') { f.health = 0; f.dead = true; } const t = X.b('brawler'); t.health = t.maxHealth * 0.85; }`); same(s.br.act, null, 'itself');
        run(`for (const f of _cb.foes) { f.dead = false; f.health = f.maxHealth; }`);
    });
    check('each robot that finishes a combo holds a card that sets one up from the stage it sends out two forms, its deck the size it was', () => {
        const r = J(`[['carrier_electric', 2], ['carrier_ice', 1], ['salvage', 1]].map(([id, from]) => [1, 2, 3, 4].filter(s => s >= from).every(s => circuitDeckOf(id, s).tactics.some(x => { const C = CARD_CHANCE[x]; return comboSets(C) === (id === 'salvage' ? 'slowed' : 'soaked'); }))).concat([1, 2, 3, 4].map(s => ['carrier_electric', 'carrier_ice', 'salvage', 'suds', 'carrier_toxic'].map(id => circuitDeckOf(id, s).tactics.length).join()))`);
        same(r.slice(0, 3), [true, true, true], 'the card'); same(r.slice(3), ['10,10,10,10,10', '11,11,11,11,11', '12,12,12,12,12', '13,13,13,13,13'], 'the decks\' sizes');
    });
    run(`[circuitStageOf, circuitArenaStage, circuitDeckBanned] = __stage; CIRCUIT_DECK88.on = true;`);
    if (failures) { console.log('\n' + failures + ' failing'); failLoudExit(1); } else { console.log('\nall passing'); failLoudExit(0); }
})().catch(failLoudCatch);
