// PICK THE ENEMY FIRST (the owner, 2026-12-28: "in the battlefield, you select a creature that you want to attack, and then it'll show you all your options. It'll show you [...] which attacks you
// can use to attack it, and then it'll show you which cards you can use to modify the attack if you choose the attack."; by question box: "Tap shows my attack options"; "In the hand's place";
// "Order given, then the modify cards"; "Only those that can hit it now"; js/cardfan.js PICK THE ENEMY FIRST, js/effectmarks.js). Checked, the rules (the screen itself: a real browser, by hand):
// the attacks listed are those that would hit the enemy now, with the energy for them, each with whose it is; none out of reach or too dear; nothing of yours can: said, nothing opens; an attack
// chosen is ordered at once and UNDO takes it back; then the hand's MODIFY cards its creature can use, one of each; one chosen goes on that attack; it ends when nothing is left, when it is put
// away, and when the turn goes on; only while you plan your turn, only on the uniform screen, and ?targetfirst=off is the game without it.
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
async function boot(q) {
    const context = vm.createContext(makeBrowserSandbox({}, q));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false;
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__forms = () => [['quillstone', 'fire', 'brawler'], ['rotshard', 'toxic', 'sniper'], ['igloo', 'ice', 'camper']].forEach(([e, el, r], i) => { const f = followers[i]; if (!f) return; f.role = r; f.evolved = e; f.element = el; f.dead = false; f.health = f.maxHealth = 1e6; });
        /* a battle with the Fire Carrier on your first round: your deck HEAVY BLOW, GUARD BREAK, PIERCE and energy; your Brawler and your Mage beside its first creature, your third far off; energy on each */
        globalThis.__go = () => { if (cardBattleActive()) cardBattleReset(); __forms(); deckReset(); energyReset(); const i = deckNew('T'), deck = { 'tactic:heavy_blow': 4, 'tactic:guard_break': 4, 'tactic:pierce': 4, 'energy:fire': 12 }; for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i);
            let on = false; for (let k = 0; k < 4 && !on; k++) { on = (circuitHallPut('carrier_fire'), circuitChallenge('carrier_fire', true)) && __steps(3000, __mine); if (!on) __steps(400, () => false); } if (!on) return null;
            for (const u of _cbSquad().concat(_cb.foes)) u.health = u.maxHealth = 1e6; _cb.inst.level = 4; const foe = _cb.foes.filter(_cbFoeOk)[0], sq = _cbSquad().filter(u => u.isFollower), fq = _cbSq(foe), tk = {}; _cb.slots.forEach(v => { tk[cardHexKey(v.x, v.y)] = 1; });
            let n = 0; for (const h of cardHexNb(fq[0], fq[1])) { if (tk[cardHexKey(h[0], h[1])] || n >= 2) continue; const f = sq[n++]; _cb.slots.set(f, { x: h[0], y: h[1] }); f.x = f.targetX = h[0]; f.y = f.targetY = h[1]; }
            for (const f of sq) _cb.en.on.set(f, [f.element, f.element, f.element]);
            const T = _cb.tc; for (const id of T.hand.splice(0)) T.pool.push(id); for (const id of ['heavy_blow', 'guard_break', 'pierce']) { T.pool.splice(T.pool.indexOf(id), 1); T.hand.push(id); } _cb.pile = null; _cbPileSync(_cb); targetFirstClose(true); return { foe, sq }; };
        globalThis.__list = () => (targetFirstCards() || []).map(x => x.c ? x.who + ':' + x.c.kind : x.id).join();`);
    return { run, J };
}
(async () => {
    const { J } = await boot('?engine=3d&battles=cards&instinct&uniform&tutorial=skip');
    group('pick the enemy first (js/cardfan.js)');
    const A = J(`(function(){ const o = {}, G = __go(); if (!G) return { err: 'no battle' }; const { foe, sq } = G, [b, m, t] = sq, nm = u => unitTypeLabel(u);
        o.on = [targetFirstOn(), targetFirstMay(), targetFirstStep(), targetFirstCards() === null];
        const L = targetFirstAttacks(foe); o.who = L.map(x => x.who + ':' + x.c.kind).join(); o.far = L.some(x => x.f === t); o.hits = L.every(x => { const P = cardBattlePreview(x.f, x.c.kind, x.c.kind === 'basic' ? null : x.c.id, foe); return P && P.ok === 'now' && x.c.ready; }); o.names = [nm(b), nm(m), nm(t)];
        /* too dear: an attack with no energy for it is not listed */ const en = _cb.en.on.get(m); _cb.en.on.set(m, []); _cb.en.hand.length = 0; _cbStoreOf(_cb).length = 0; o.dear = targetFirstAttacks(foe).filter(x => x.f === m).map(x => x.c.kind + ':' + cardBattleCost(m, x.c.kind, x.c.kind === 'basic' ? null : x.c.id)).join(); _cb.en.on.set(m, en);
        /* nothing of yours can hit it: said, nothing opens */ const other = _cb.foes.filter(_cbFoeOk).find(e => e !== foe && !targetFirstAttacks(e).length); o.none = other ? [targetFirstPick(other), targetFirstStep(), /NOTHING OF YOURS CAN HIT IT NOW/.test((_cb.say || {}).text || '')] : 'no second enemy';
        o.pick = [targetFirstPick(foe), targetFirstStep(), targetFirstPicked() === foe, (_cb.say || {}).text, __list()];
        const k = targetFirstCards().findIndex(x => x.f === b && x.c.kind === 'basic'), n0 = _cb.orders.length; o.choose = [targetFirstChoose(k), _cb.orders.length - n0, _cb.orders.some(x => x.f === b && x.kind === 'basic' && x.target === foe), targetFirstStep(), __list(), (_cb.say || {}).text];
        const h0 = _cb.tc.hand.join(); o.mod = [targetFirstChoose(targetFirstCards().findIndex(x => x.id === 'heavy_blow')), cardBattleTcPlaced(b).join(), _cb.tc.hand.indexOf('heavy_blow') < 0, targetFirstStep(), __list()];
        o.away = [targetFirstClose(), targetFirstStep(), targetFirstCards() === null, _cb.orders.some(x => x.f === b), cardBattleTcPlaced(b).join()];
        /* UNDO takes the order back */ o.undo = typeof cardBattleUndo === 'function' ? [cardBattleUndo(), cardBattleUndo(), _cb.orders.filter(x => x.f === b).length, _cb.tc.hand.slice().sort().join()] : 'no undo';
        return o; })()`);
    check('the uniform screen, while you plan: on, and nothing shown till an enemy is picked', () => { ok(!A.err, A.err); same(JSON.stringify(A.on), '[true,true,0,true]', 'on, may, step, the hand'); });
    check('the attacks listed for an enemy are those that would hit it NOW with the energy for them, each with whose it is: your Brawler\'s and your Mage\'s beside it, none of the one far off; an attack too dear is not listed', () => {
        ok(A.who.indexOf(A.names[0] + ':basic') >= 0 && A.who.indexOf(A.names[1] + ':basic') >= 0 && A.who.indexOf(A.names[2] + ':') < 0, 'the two beside it, by name: ' + A.who); same(A.far, false, 'the one far off'); same(A.hits, true, 'each would hit now, and is ready'); ok(!/[1-9]/.test(A.dear), 'with no energy, only what is free: ' + A.dear); });
    check('nothing of yours can hit the enemy picked: said, nothing opens', () => { if (A.none === 'no second enemy') return; same(JSON.stringify(A.none), '[false,0,true]', 'refused, said'); });
    check('a tap on an enemy: it is picked and its attacks stand in the hand\'s place, PICK AN ATTACK said', () => { same(JSON.stringify(A.pick.slice(0, 3)), '[true,1,true]', 'picked, step 1'); ok(/PICK AN ATTACK/.test(A.pick[3]), 'said: ' + A.pick[3]); same(A.pick[4], A.who, 'the list shown'); });
    check('an attack chosen is ordered at once on that enemy; then the hand\'s MODIFY cards its creature can use, one of each, ADD A CARD said', () => {
        same(JSON.stringify(A.choose.slice(0, 4)), '[true,1,true,2]', 'ordered, one order, on that enemy, step 2'); same(A.choose[4].split(',').sort().join(), 'guard_break,heavy_blow,pierce', 'the modify cards'); ok(/ADD A CARD, OR TAP AWAY/.test(A.choose[5]), 'said: ' + A.choose[5]); });
    check('a MODIFY card chosen goes on that attack and leaves the hand; the others stay to be added; put away, the order and the card stay; UNDO takes them back', () => {
        same(JSON.stringify(A.mod.slice(0, 4)), '[true,"heavy_blow",true,2]', 'placed, out of the hand, still step 2'); same(A.mod[4].split(',').sort().join(), 'guard_break,pierce', 'the rest'); same(JSON.stringify(A.away), '[true,0,true,true,"heavy_blow"]', 'put away');
        if (A.undo !== 'no undo') { same(A.undo[2], 0, 'the order taken back'); same(A.undo[3], 'guard_break,heavy_blow,pierce', 'the card back in the hand'); } });
    const B = J(`(function(){ const o = {}, G = __go(); if (!G) return { err: 'no battle' }; const { foe, sq } = G, b = sq[0];
        /* no MODIFY card to add: it ends with the order */ _cb.tc.hand.length = 0; targetFirstPick(foe); const k = targetFirstCards().findIndex(x => x.f === b && x.c.kind === 'basic'); o.bare = [targetFirstChoose(k), targetFirstStep(), _cb.orders.some(x => x.f === b)];
        /* the turn going on ends it */ targetFirstPick(foe); o.open = targetFirstStep(); const T = _cb.turn; _cb.turn = { who: 'foe' }; o.foeTurn = [targetFirstMay(), targetFirstCards() === null, targetFirstStep(), targetFirstPick(foe)]; _cb.turn = T;
        /* while the round plays out: no pick */ _cb.playing = true; o.playing = [targetFirstMay(), targetFirstPick(foe)]; _cb.playing = false;
        /* the enemy gone ends it */ targetFirstPick(foe); const ok0 = _cbFoeOk; _cbFoeOk = a => a !== foe && ok0(a); o.gone = [targetFirstCards() === null, targetFirstStep()]; _cbFoeOk = ok0; return o; })()`);
    check('no MODIFY card to add: it ends with the order; the turn going on ends it; none while the round plays out; the enemy gone ends it', () => {
        ok(!B.err, B.err); same(JSON.stringify(B.bare), '[true,0,true]', 'no card to add'); same(B.open, 1, 'open again'); same(JSON.stringify(B.foeTurn), '[false,true,0,false]', 'not your turn'); same(JSON.stringify(B.playing), '[false,false]', 'the round playing out'); same(JSON.stringify(B.gone), '[true,0]', 'the enemy gone'); });
    const off = await boot('?engine=3d&battles=cards&instinct&uniform&tutorial=skip&targetfirst=off'), plain = await boot('?engine=3d&battles=cards&instinct&uniform=off&tutorial=skip');
    const C = [off, plain].map(q => q.J(`(function(){ const G = __go(); if (!G) return { err: 'no battle' }; return [targetFirstOn(), targetFirstMay(), targetFirstPick(G.foe), targetFirstCards() === null]; })()`));
    check('?targetfirst=off is the game without it; and it is the uniform battle screen\'s only', () => { same(JSON.stringify(C[0]), '[false,false,false,true]', '?targetfirst=off'); same(JSON.stringify(C[1]), '[false,false,false,true]', 'the screen before'); });
    const src = rd('js/effectmarks.js'), fan = rd('js/cardfan.js');
    check('the page: a tap on an enemy picks it while you plan and a long press opens its own card; the hand\'s place shows its cards, tapped and never dragged; its hex ringed with the auras', () => {
        ok(/targetFirstMay\(\)\) \{ if \(held <= TARGET_FIRST\.long\) targetFirstPick\(q\.a\); else uniUnitPop\(q\.a, true\); return; \}/.test(src), 'the tap and the long press'); ok(/const TF = typeof targetFirstCards === "function" \? targetFirstCards\(\) : null;/.test(fan), 'the hand\'s place');
        ok(/closest\("\.cf-tf"\)\) return;/.test(fan) && /targetFirstChoose\(\+q\.dataset\.tf\)/.test(fan), 'tapped, not dragged'); ok(/function cardAuraDraw\(V\) \{\n    if \(typeof targetFirstDraw === "function"\) targetFirstDraw\(V\);/.test(fan), 'the ring'); });
    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
