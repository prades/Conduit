// THE ROBOTS PLAY THE KNOCK-OFF BRAND UNTIL THE TOURNAMENT (the owner, 2026-12-26: "Robots are too good. Make them use weaker cards."; "It's called 88 [...] So I want the robots to use them"; "until you
// get to the tournament arc, and you beat all of the followers in the arena, three times"; docs/FACILITY-CIRCUIT.md §2.13; js/circuitcards.js CIRCUIT_DECK88). Checked: whose deck is which and when it
// changes; and that a robot plays DOUBLE EIGHT's three by the player's rules in a battle: JAB two basic hits at half each (a Mage's both paid for), HUNKER the first hit on its block 25% less, STEADY its
// turn and its next attack sure to land, each said in the log and shown on its form, never before it is played.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* yours a Brawler, a Mage and a Technician, everyone hard to fell; on your first round against the robot id */
        globalThis.__go = id => { if (cardBattleActive()) cardBattleReset(); [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.health = f.maxHealth = 1e6; });
            let on = false; for (let k = 0; k < 4 && !on; k++) { on = circuitChallenge(id, true) && __steps(3000, __mine); if (!on) __steps(400, () => false); } for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; return _cb.rob; };
        globalThis.__near = (f, a) => { const q = _cbSq(a), taken = _cbSquad().concat(_cb.foes).filter(u => u !== f).map(u => _cbSq(u)), h = cardHexNb(q[0], q[1]).find(c => !taken.some(t => Math.hypot(t[0] - c[0], t[1] - c[1]) < 0.4)); f.x = f.targetX = f.visualX = h[0]; f.y = f.targetY = f.visualY = h[1]; f.path = null; _cb.slots.set(f, { x: h[0], y: h[1] }); };
        /* the robot's hand and bank set, and its round planned again with them; no cast unless asked, so its cards are what is read */
        const cast = _ccCast; globalThis.__plan = (hand, en, casts) => { const R = _cb.rob; R.tc.hand = hand.slice(); R.tc.dull = []; R.tc.used = []; R.tc.pool = []; R.pile = []; R.en.hand = en.slice(); R.en.on.clear(); R.played = []; _ccCast = casts ? cast : () => null; try { _cb.foePlan.clear(); _cbFoePlan(); } finally { _ccCast = cast; } return R; };
        globalThis.__end = () => { const n = _cb.round; if (!_cb.orders.length) cardBattlePlay(_cbSquad().find(u => u.role === 'camper'), 'block'); if (!_cb.playing && !cardBattleEndTurn()) return false; return __steps(6000, () => !cardBattleActive() || (__mine() && _cb.round > n)) && cardBattleActive(); };
        globalThis.__clean = u => { for (const k of ['burning', 'slowed', 'soaked', 'glitched', 'toxicWeakened', 'poisoned', 'defenseShredded', 'stunned']) u[k] = 0; };   /* (a status the blow before put on it changes the next: like for like) */
        globalThis.__rolls = v => { CARD_BATTLE.deal.rnd = v === null ? null : () => v; };`);

    group('WHOSE DECK, AND TILL WHEN');
    const D = J(`(function(){ const ids = CIRCUIT.robots.map(r => r.id), kinds = L => { const o = {}; for (const c of L) o[c] = (o[c] || 0) + 1; return Object.keys(o).sort().map(k => k + o[k]).join(); }, row = () => ids.map(id => { const D = circuitDeckOf(id); return kinds(D.energy) + ' ' + kinds(D.tactics); }), o = { n: ids.length, at: {} };
        const s0 = _ci.rec.stage; for (const s of [1, 2, 3, 4]) { _ci.rec.stage = s; o.at[s] = row(); } o.own = ids.map(id => { const D = circuitDeckOf(id, circuitStageOf(id)); return kinds(D.energy) + ' ' + kinds(D.tactics); });
        _ci.rec.stage = 1; o.solo = (() => { const keep = _ci.rec.stages.carrier_fire; _ci.rec.stages.carrier_fire = 4; const r = row()[ids.indexOf('carrier_fire')]; if (keep === undefined) delete _ci.rec.stages.carrier_fire; else _ci.rec.stages.carrier_fire = keep; return r; })();
        CIRCUIT_DECK88.on = false; o.off = row(); CIRCUIT_DECK88.on = true; _ci.rec.stage = s0; o.most = Math.max(...Object.values(CIRCUIT_DECK88.tactics)); o.brand = Object.keys(CIRCUIT_DECK88.tactics).map(id => tacticD8(id)).join(); o.el = ids.map(id => Object.keys(CIRCUIT_DECKS[id].stages[0].energy)[0] + '4').join(); return o; })()`);
    check('every robot, at the arena\'s stages 1 to 3 (its four beaten fewer than three times each): 3 JAB, 3 HUNKER, 3 STEADY, one of each of the eight budget cards (the owner, 2026-12-27: "robots should play the eight budget cards too") and 4 energy of its own element; DOUBLE EIGHT\'s cards, at most 3 of one', () => {
        same(D.n, 9, 'nine robots'); for (const s of [1, 2, 3]) same(D.at[s].join(' / '), D.el.split(',').map(e => e + ' bulk_buy1,huddle1,hunker3,jab3,lucky_swing1,poke1,rain_check1,shove1,snack1,spare_change1,steady3').join(' / '), 'stage ' + s); same(D.most, 3, 'three of a card'); same(D.brand, 'true,true,true,true,true,true,true,true,true,true,true', 'DOUBLE EIGHT\'s');
        same(D.solo, 'fire4 bulk_buy1,huddle1,hunker3,jab3,lucky_swing1,poke1,rain_check1,shove1,snack1,spare_change1,steady3', 'a robot with stages of its own too, at its fourth');
    });
    check('from the arena\'s stage 4 on (each of the four beaten three times), each robot\'s own deck at the stage it is on; so too with the switch off (`CIRCUIT_DECK88.on`)', () => {
        ok(D.at[4].every(t => !/jab|hunker|steady|poke|shove|lucky_swing|bulk_buy|snack|huddle|spare_change|rain_check/.test(t)), 'no 88 card at stage 4: ' + D.at[4].join(' / ')); same(D.at[4].filter((t, i) => t === D.own[i]).length >= 5, true, 'their own'); ok(D.off.every(t => !/jab|hunker|steady|poke|shove|lucky_swing|bulk_buy|snack|huddle|spare_change|rain_check/.test(t)), 'off');
    });

    const W = J(`(function(){ const o = { at: {} }, ids = CIRCUIT.robots.map(r => r.id), bot = id => circuitRobots().find(q => q.id === id), keep = JSON.stringify(_ci.rec), all = () => ids.map(id => { const U = circuitLineup(bot(id)); return U.forms.length + '@' + U.level + (U.xp ? '/' + U.xp : ''); }).join();
        for (const s of [1, 2, 3, 4]) { _ci.rec.stage = s; for (const id of ids) _ci.rec.stages[id] = s; o.at[s] = all(); } _ci.rec.stage = 1; CIRCUIT_DECK88.on = false; o.off = all(); CIRCUIT_DECK88.on = true; Object.assign(_ci.rec, JSON.parse(keep));
        o.tut = (() => { const T = circuitTutorialLineup; circuitTutorialLineup = () => ({ forms: ['quillstone'], eggs: true, level: 8 }); try { const U = circuitLineup(bot('carrier_fire')); return U.level + ' ' + (U.xp | 0); } finally { circuitTutorialLineup = T; } })();
        __go('suds'); const F = _ccForms(); o.real = F.map(a => a.level).join(); const u = circuitRival('hydrastone', 3, { x: 0, y: 0 }), v = circuitRival('hydrastone', 7, { x: 0, y: 0 }); o.str = F[0].stats && u && v ? [F.find(a => a.evolved === 'hydrastone').stats.attack === u.stats.attack, u.stats.attack < v.stats.attack, u.maxHealth < v.maxHealth].join() : 'none'; o.xp = [killXp(F[0]), killXp(u), killXp(v)].join(); return o; })()`);
    check('till then its creatures come 4 levels lower, never under 1 (the owner, 2026-12-27: "Make all the robots weaker"); SUDS, GRAVEL and Brak, three creatures each, a little above the rest; as many creatures as before; from stage 4 on, and with the switch off, their own levels; the tutorial\'s eggs match your follower as ever', () => {
        const robots = 'carrier_fire,carrier_ice,brak,suds,gravel,carrier_core,carrier_toxic,carrier_electric,carrier_flux'; same(J('CIRCUIT.robots.map(r => r.id)').join(), robots, 'the nine');
        same(W.at[1], '1@1/4,2@2/6,3@3/7,3@3/7,3@3/7,1@1/4,1@1/4,1@1/4,1@1/4', 'stage 1'); same(W.at[2], '2@2/6,2@4/8,3@5/9,3@5/9,3@5/9,2@2/6,2@2/6,2@2/6,2@2/6', 'stage 2'); same(W.at[3], '2@4/8,3@6/10,3@7/11,3@7/11,3@7/11,2@4/8,2@4/8,2@4/8,2@4/8', 'stage 3');
        same(W.at[4], '3@10,3@12,3@13,3@13,3@13,3@10,3@10,3@10,3@10', 'stage 4, their own'); same(W.off, '3@10,3@12,3@13,3@13,3@13,1@4,1@4,1@4,1@4', 'off'); same(W.tut, '8 0', 'the tutorial\'s egg');
    });
    check('in a real battle: SUDS\'s three at level 3, weaker and with less health than at 7; beating one pays the XP of its own level', () => {
        same(W.real, '3,3,3', 'levels'); same(W.str, 'true,true,true', 'its strength'); const [a, low, own] = W.xp.split(',').map(Number); same(a, own, 'XP as at level 7'); ok(low < own, 'a level 3 one pays less: ' + low + ' < ' + own);
    });

    group('ITS THREE CARDS IN A BATTLE, BY YOUR RULES');
    const A = J(`(function(){ const o = {}; const R = __go('carrier_fire'), a = _ccForms()[0], f = _cbSquad().find(u => u.role === 'brawler'); __near(f, a); __rolls(0); const hit = (card) => { __near(f, a); __plan(card ? [card] : [], ['fire', 'fire']); const P = R.plays.get(a), before = f.health, seen = []; const ad = applyDamage; applyDamage = function (t, n, s) { if (t === f) __clean(f); const h = t.health, r = ad.apply(this, arguments); if (t === f && hitSource(s) === a && arguments[6] && arguments[6].which === 'main') seen.push(h - t.health); return r; };   /* (its blows, not a burn's small bites) */
            const planned = [!!(P && P.jab), circuitCardsCommitted().map(x => x.id).join()], mark0 = fxEntries(a).some(x => x.id === 'jab'); __end(); applyDamage = ad; return { seen, planned, mark0, played: R.played.map(p => p.id).join(), prey: _cb.foePlan.size }; };
        o.plain = hit(null); o.jab = hit('jab'); o.log = (_cb.log || []).map(l => l.t || l.text || '').filter(t => /JAB/.test(t)).slice(-1)[0]; o.left = [R.tc.hand.join(), a._cbJabR === _cb.round]; __rolls(null); return o; })()`);
    check('JAB, by a form in reach: two basic hits that round, each half of its plain one; said in the log, in its hand no more, whole again the round after', () => {
        same(A.plain.seen.length, 1, 'plain: one hit'); same(A.jab.seen.length, 2, 'JAB: two hits, got ' + JSON.stringify(A.jab)); for (const n of A.jab.seen) ok(Math.abs(n / A.plain.seen[0] - 0.5) < 0.01, 'half of ' + A.plain.seen[0] + ': ' + A.jab.seen);
        same(JSON.stringify([A.jab.planned, A.jab.mark0, A.jab.played]), '[[true,"jab"],false,"jab"]', 'planned face down, no mark before it is played, played'); ok(/JAB/.test(A.log || ''), 'the log: ' + A.log); same(JSON.stringify(A.left), '["",false]', 'spent');
    });
    const M = J(`(function(){ const o = {}; const R = __go('carrier_ice'), a = _ccForms().find(x => x.role === 'sniper'), f = _cbSquad().find(u => u.role === 'brawler'); if (!a) return { noMage: true }; for (const b of _ccForms()) if (b !== a) { b.health = 0; b.dead = true; } __near(f, a); __rolls(0);
        const go = (hand, en) => { __near(f, a); __plan(hand, en); const P = R.plays.get(a), p = [!!P.jab, P.act || null]; __end(); return [p[0], p[1], R.played.map(x => x.id).join(), R.en.used.length].join('|'); };
        o.two = go(['jab'], ['ice', 'ice']); o.one = go(['jab'], ['ice']); o.none = go(['steady'], []); o.steady = a._cbSteady === true; __rolls(null); return o; })()`);
    check('a Mage plays JAB only with the energy for both its hits; with none for one, STEADY is its turn', () => { ok(!M.noMage, 'the Ice Carrier has a Mage'); ok(/^true\|\|jab\|/.test(M.two.replace('null', '')), 'two energy: ' + M.two); ok(/^false\|/.test(M.one) && !/jab/.test(M.one), 'one energy: ' + M.one); ok(/^false\|steady\|steady\|/.test(M.none), 'no energy: ' + M.none); same(M.steady, true, 'steady for its next'); });
    const S = J(`(function(){ const o = {}; const R = __go('carrier_fire'), a = _ccForms()[0], f = _cbSquad().find(u => u.role === 'brawler'), modP = CIRCUIT_PLAN.modP; __near(f, a); CIRCUIT_PLAN.modP = 1.1; __plan(['steady'], ['fire']); CIRCUIT_PLAN.modP = modP;   /* (its hit thought likely to miss) */
        o.act = R.plays.get(a).act; o.before = [a._cbSteady === true, fxEntries(a).some(x => x.id === 'steady')]; const h0 = f.health; __end(); o.turn = h0 - f.health; o.after = [a._cbSteady === true, fxEntries(a).some(x => x.id === 'steady')]; o.p = _ccHitP(a, f, null); a._cbSteady = false; const mv = _ccMoves; _ccMoves = () => false; o.acc = [_ccHitP(a, f, null), cardBattleSingle(a, 'basic', null) ? cardBattleAcc(a) : 1]; _ccMoves = mv; a._cbSteady = true;
        __near(f, a); __plan(['steady'], ['fire']); o.again = R.plays.get(a).act; __rolls(0.9999); const h1 = f.health; __end(); __rolls(null); o.hit = f.health < h1; o.spent = a._cbSteady === true; return o; })()`);
    check('STEADY is its turn (no hit that round), then its next attack lands though every roll fails, and is spent on it; it is not played twice; seen on its form once played', () => {
        same(S.act, 'steady', 'planned'); same(JSON.stringify([S.before, S.turn, S.after]), '[[false,false],0,[true,true]]', 'its turn'); same(S.p, 1, 'it knows it cannot miss'); ok(S.acc[1] < 1, 'its hit can miss'); same(S.acc[0], S.acc[1], 'not steady, it reckons with its ACCURACY'); same(S.again, null, 'not again'); same(JSON.stringify([S.hit, S.spent]), '[true,false]', 'landed, spent');
    });
    const H = J(`(function(){ const o = {}; const R = __go('carrier_fire'), a = _ccForms()[0], f = _cbSquad().find(u => u.role === 'brawler'); o.never = CIRCUIT_PLAY.fire.blocks;
        const away = () => { const hx = [..._cb.lay && _cb.lay.cells ? _cb.lay.cells : []]; return hx; };
        const set = hand => { a.health = a.maxHealth * 0.3; const T = _ccThreat, C = _cbCanHit; _ccThreat = () => true; _cbCanHit = (u, t) => u === a ? false : C(u, t, 'basic'); try { __plan(hand, ['fire']); } finally { _ccThreat = T; _cbCanHit = C; } return [R.plan.block.has(a), (R.plays.get(a) || {}).guard || null, circuitCardsCommitted().map(x => x.id).join()]; };
        o.no = set(['steady']); o.yes = set(['hunker']); a._cbBlock = true; o.mark0 = fxEntries(a).some(x => x.id === 'hunker'); circuitCardsBlock(a); o.soft = a._cbSoften; o.mark = fxEntries(a).some(x => x.id === 'hunker'); o.played = R.played.map(p => p.id).join(); o.log = (_cb.log || []).map(l => l.t || l.text || '').filter(t => /HUNKER/.test(t)).slice(-1)[0];
        const hit = () => { __clean(a); const h = a.health; applyDamage(a, 1000, f, null, false, false, DMG_HIT_MAIN); return h - a.health; }; const h1 = hit(), h2 = hit(); o.hits = [h1 < h2, Math.round((h2 - h1) / h2 * 100)]; _cbFoeBlockClear(); o.clear = [a._cbBlock, a._cbSoften]; return o; })()`);
    check('HUNKER, on the block of a hurt form that cannot strike (a style that never blocks does it with the card in hand): the first hit on it does less, the next its usual block; cleared with the block; seen as its block goes up', () => {
        same(JSON.stringify([H.never, H.no[0], H.yes]), '[false,false,[true,"hunker","hunker"]]', 'only with the card'); same(JSON.stringify([H.mark0, H.soft, H.mark, H.played]), '[false,0.75,true,"hunker"]', 'on its block'); ok(/HUNKER/.test(H.log || '') && /25% LESS/.test(H.log), 'the log: ' + H.log);
        same(H.hits[0], true, 'the first hit less'); ok(H.hits[1] >= 5 && H.hits[1] <= 25, 'by up to 25% (the part it can block): ' + H.hits[1]); same(JSON.stringify(H.clear), '[false,0]', 'cleared');
    });

    group('THE EIGHT BUDGET CARDS, ITS AS YOURS (the owner, 2026-12-27: "Yes, robots should play the eight budget cards too")');
    const B = J(`(function(){ const o = {}; const R = __go('carrier_fire'), a = _ccForms()[0], f = _cbSquad().find(u => u.role === 'brawler'); __rolls(0);
        const hit = (hand, hurt) => { __near(f, a); a.health = a.maxHealth * (hurt ? 0.3 : 1); __plan(hand, ['fire', 'fire']); const P = R.plays.get(a), mods = P.mods.map(m => m.id).join(), d8 = cardD8N(R), seen = []; const ad = applyDamage; applyDamage = function (t, n, s) { if (t === f) __clean(f); const h = t.health, r = ad.apply(this, arguments); if (t === f && hitSource(s) === a && arguments[6] && arguments[6].which === 'main') seen.push(h - t.health); return r; };
            __end(); applyDamage = ad; return { mods, seen, d8, dist: _cbHexDist(a, f), played: R.played.map(p => p.id).join() }; };   /* (d8: counted as its plan is made; its next round's plan, made before yours, uses what it has drawn by then) */
        o.plain = hit([]); o.poke = hit(['poke']); o.luck = hit(['lucky_swing']); R.tc.d8 = 2; o.bulk = hit(['bulk_buy']); o.d8 = o.bulk.d8;   /* (two of them played before it, said outright: what else its own rounds played is the shuffle's) */ o.one = hit(['poke', 'lucky_swing', 'bulk_buy', 'shove']); o.noShove = hit(['shove']); { const st = _cbSettled; _cbSettled = () => 0; try { o.shove = hit(['shove', 'poke'], true); } finally { _cbSettled = st; } }   /* (yours here is QUILLSTONE, a GOLEM: SETTLED WEIGHT holds it against a 1-hex push, a rule of its own, set aside for this check) */
        o.log = (_cb.log || []).map(l => l.t || l.text || '').filter(t => /LUCKY SWING|SHOVE|POKE|BULK BUY/.test(t)).length; __rolls(null); return o; })()`);
    const near = (x, y) => Math.abs(x / y - 1) < 0.012;
    check('POKE on its hit: +10%; LUCKY SWING: its flip made as it strikes (+30% on the lucky side); BULK BUY: +5% for each DOUBLE EIGHT card the robot has played this battle (its third: +15%); each said in the log', () => {
        same(B.plain.seen.length, 1, 'a plain hit'); ok(near(B.poke.seen[0], B.plain.seen[0] * 1.1), 'POKE: ' + B.poke.seen + ' of ' + B.plain.seen); ok(near(B.luck.seen[0], B.plain.seen[0] * 1.3), 'LUCKY SWING, lucky: ' + B.luck.seen + ' of ' + B.plain.seen);
        same(B.d8, 3, 'three of them played'); ok(near(B.bulk.seen[0], B.plain.seen[0] * 1.15), 'BULK BUY, its third: ' + B.bulk.seen + ' of ' + B.plain.seen); same([B.poke.played, B.luck.played, B.bulk.played].join(), 'poke,lucky_swing,bulk_buy', 'played'); ok(B.log >= 3, 'in the log: ' + B.log);
    });
    check('one of the four on a hit, never all its free cards at once, and never SHOVE by a form that is not hurt; SHOVE by a hurt form on one of yours beside it: pushed a hex off, the hit a quarter less, and no other of the four with it', () => {
        same(B.one.mods.split(',').length, 1, 'one card: ' + B.one.mods); ok(!/shove/.test(B.one.mods), 'not SHOVE: ' + B.one.mods); same(B.noShove.mods, '', 'SHOVE alone, not hurt: kept');
        same(B.shove.mods, 'shove', 'hurt: SHOVE alone'); ok(near(B.shove.seen[0], B.plain.seen[0] * 0.75), 'a quarter less: ' + B.shove.seen + ' of ' + B.plain.seen); ok(B.shove.dist >= 2, 'pushed off: ' + B.shove.dist);
    });
    const C8 = J(`(function(){ const o = {}; const R = __go('carrier_fire'), a = _ccForms()[0], f = _cbSquad().find(u => u.role === 'brawler');
        const far = (hand, pool, health, reach) => { a.health = a.maxHealth * health; R.en.on.clear(); const C = _cbCanHit, fp = _cbFoePlan; _cbCanHit = (u, t) => u === a ? !!reach : C(u, t, 'basic'); _cbFoePlan = function () { R.tc.pool = (pool || []).slice(); _cbPileSync(R); return fp.apply(this, arguments); };
            try { __plan(hand, []); } finally { _cbCanHit = C; _cbFoePlan = fp; } const act = (R.plays.get(a) || {}).act || null, h0 = a.health, n0 = R.tc.hand.length + R.en.hand.length; if (act) circuitCardsSlot(a, f, false);
            return { act, healed: Math.round((a.health - h0) / a.maxHealth * 100), en: (R.en.on.get(a) || []).join(), drew: R.tc.hand.length + R.en.hand.length - n0, played: R.played.map(p => p.id).join(), log: (_cb.log || []).map(l => l.t || l.text || '').slice(-3).join(' / ') }; };
        o.snack = far(['snack'], [], 0.5); o.snackFull = far(['snack'], [], 1); o.snackReach = far(['snack'], [], 0.5, true); o.spare = far(['spare_change'], [], 1); o.rainNone = far(['rain_check'], [], 1); o.rain = far(['rain_check'], Array(14).fill('hunker'), 1);
        o.order = far(['rain_check', 'spare_change', 'snack'], Array(14).fill('hunker'), 0.5).act; return o; })()`);
    check('SNACK, SPARE CHANGE and RAIN CHECK: each the whole turn of a form that could only walk, never of one that could strike: SNACK heals it a tenth, only when it has lost that much; SPARE CHANGE puts 1 NEUTRAL energy on it; RAIN CHECK draws 1, never from an empty deck; SNACK first of the three', () => {
        same(JSON.stringify([C8.snack.act, C8.snack.healed, C8.snack.played]), '["snack",10,"snack"]', 'SNACK'); same(JSON.stringify([C8.snackFull.act, C8.snackReach.act]), '[null,null]', 'not at full health, not by one that could strike');
        same(JSON.stringify([C8.spare.act, C8.spare.en, C8.spare.played]), '["spare_change","none","spare_change"]', 'SPARE CHANGE'); same(C8.rainNone.act, null, 'RAIN CHECK with an empty deck: kept');
        same(JSON.stringify([C8.rain.act, C8.rain.drew, C8.rain.played]), '["rain_check",1,"rain_check"]', 'RAIN CHECK: ' + C8.rain.log); same(C8.order, 'snack', 'SNACK first');
    });
    const T8 = J(`(function(){ const o = {}; const R = __go('suds'), F = _ccForms(), a = F[0], f = _cbSquad().find(u => u.role === 'brawler');
        const team = (threat) => { for (const x of F) x._cbTeamSoft = 0; const T = _ccThreat; _ccThreat = () => threat; try { __plan(['huddle'], []); } finally { _ccThreat = T; } return [F.map(x => x._cbTeamSoft).join(), R.played.map(p => p.id).join(), R.tc.hand.join()]; };
        o.calm = team(false); o.on = team(true); o.mark = fxEntries(a).some(x => x.id === 'huddle'); const hit = () => { __clean(a); const h = a.health; applyDamage(a, 1000, f, null, false, false, DMG_HIT_MAIN); return h - a.health; }; const h1 = hit(), h2 = hit(); o.hits = Math.round(h1 / h2 * 100) / 100; o.spent = a._cbTeamSoft;
        o.log = (_cb.log || []).map(l => l.t || l.text || '').filter(t => /HUDDLE/.test(t)).slice(-1)[0]; F[1]._cbTeamSoft = 0.75; _ccDraw(); o.next = F.map(x => x._cbTeamSoft).join(); return o; })()`);
    check('HUDDLE, the robot\'s own to play, when yours can come at its forms: each form\'s next hit from one of yours a quarter less, once; seen on its forms; over at its next round; not played with no one coming', () => {
        same(JSON.stringify(T8.calm), '["0,0,0","","huddle"]', 'no one coming: kept'); same(JSON.stringify(T8.on), '["0.75,0.75,0.75","huddle",""]', 'played on all three'); same(T8.mark, true, 'its mark'); same(JSON.stringify([T8.hits, T8.spent]), '[0.75,0]', 'the first hit a quarter less, then spent');
        ok(/HUDDLE/.test(T8.log || '') && /3 FORMS HUDDLED/.test(T8.log), 'the log: ' + T8.log); same(T8.next, '0,0,0', 'over at its next round');
    });
    console.log(failures ? "\n" + failures + " FAILING" : "\nall passing"); failLoudExit(failures);
})().catch(failLoudCatch);
