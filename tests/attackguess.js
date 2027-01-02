// WHAT AN ATTACK WOULD TAKE OFF (the owner, 2026-12-29: "Show it on their health", the part an attack would take blinks; js/attackguess.js, js/battleui.js). Checked: for EVERY evolved form, its basic
// attack, each of its second attacks and its Ultimate on a real enemy (its species, its element, its defence), the guess taken before END TURN is what the attack then really does, within a tolerance;
// a MODIFY card on it moves the guess as it moves the hit; asking changes nothing (no word, no log line, no state); an order that only walks closer adds nothing; UNDO takes it off again.
// The forms are shared out: `node tests/attackguess.js 1/3` runs a third of them (tests/run.js runs all).
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoudExit, failLoudCatch } = require('./failloud.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
const TOL = 0.12, LAST = 0.4;   // a hit; an Ultimate that lasts, whose blows fall as the enemy stands
const [PART, OF] = (process.argv[2] || '1/1').split('/').map(Number);
async function boot(q) {
    const context = vm.createContext(makeBrowserSandbox({}, q));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`CIRCUIT.arena.forms[0] = CIRCUIT.robots.find(r => r.id === 'carrier_fire').grow[0] = 1;   /* (one enemy, as these cards are measured on; the Carriers send two since 2027-01-02) */
        gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; CARD_BATTLE.diceShow = false; cardBattleMissed = () => false; cardBattleAcc = () => 1; primaryStatusOnHit = () => null; elementProcChance = () => 0;   /* (nor a status by chance, an everyday attack's 15 in 100 and the element's own: a burn's ticks land in the same round) (no miss by INTELLIGENCE or ACCURACY here: chances the bar cannot know; SUNDEW's CONSUME misses 4 times in 100, and did in the full run of 2026-12-29h) */
        globalThis.__steps = (n, till) => { for (let i = 0; i < n; i++) { if (till()) return true; _simStep(false); } return till(); };
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        /* a battle with the Fire Carrier, your first round: one creature of yours, of that form, beside its first creature; the robot with no cards; energy of its own on it */
        globalThis.__go = (form, far) => { if (cardBattleActive()) cardBattleReset(); followers.forEach(f => { f.dead = false; f.health = f.maxHealth = 1e6; f.cards = []; }); deckReset(); energyReset(); const i = deckNew('T'), deck = { 'tactic:heavy_blow': 4, 'energy:fire': 12 }; for (const k in deck) { if (deckKeyKind(k) === 'energy') energyAdd(deckKeyId(k), deck[k]); else tacticAdd(deckKeyId(k), deck[k]); for (let n = 0; n < deck[k]; n++) deckAdd(i, k); } deckUse(i);
            let on = false; for (let k = 0; k < 4 && !on; k++) { on = circuitChallenge('carrier_fire', true) && __steps(3000, __mine); if (!on) __steps(400, () => false); } if (!on) return null;
            const foe = _cb.foes.filter(_cbFoeOk)[0], sq = _cbSquad().filter(u => u.isFollower), f = sq[0], E = EVOLUTIONS[form]; sq.slice(1).forEach(u => { u.dead = true; }); for (const u of [f].concat(_cb.foes)) u.health = u.maxHealth = 1e6; for (const e of _cb.foes) { e.canAct = false; e.perk = null; }
            if (_cb.rob) for (const p of [_cb.rob.tc, _cb.rob.en]) if (p) { if (p.hand) p.hand.length = 0; if (p.pool) p.pool.length = 0; }
            f.evolved = form; f.element = E.element; f.role = E.role || f.role; f.perk = null; f._cbBasicRaw = 0; f._cbBasicHit = null; const fq = _cbSq(foe), tk = {}; _cb.slots.forEach(v => { tk[cardHexKey(v.x, v.y)] = 1; });
            if (!far) for (const h of cardHexNb(fq[0], fq[1])) { if (tk[cardHexKey(h[0], h[1])]) continue; _cb.slots.set(f, { x: h[0], y: h[1] }); f.x = f.targetX = h[0]; f.y = f.targetY = h[1]; break; } _cb.en.on.set(f, Array(9).fill(f.element)); return { foe, f }; };
        globalThis.__play = foe => { const h0 = foe.health, r0 = _cb.round, n0 = (_cb.log || []).length; cardBattleEndTurn(); __steps(2500, () => !cardBattleActive() || _cb.round > r0); globalThis.__log = (_cb.log || []).slice(n0).map(l => l.text || l.t || JSON.stringify(l)); return h0 - foe.health; };
        globalThis.__one = (form, kind, n, mod) => { const G = __go(form); if (!G) return { err: 'no battle' }; const { foe, f } = G, C = cardBattleCards(f).filter(c => !c.hand && c.kind === kind)[n]; if (!C) return null; const id = kind === 'basic' ? null : C.id, o = { name: C.name, id: C.id }; if (!cardBattlePlay(f, kind, id, foe)) return { name: C.name, err: 'refused' };
            if (mod) { f._cbMods = [{ C: CARD_CHANCE[mod], on: kind }]; } o.guess = attackGuessOn(foe); o.real = __play(foe); o.log = Math.abs(o.guess - o.real) > 0.2 ? __log : undefined; return o; };`);
    return { run, J };
}
(async () => {
    const { run, J } = await boot('?engine=3d&battles=cards&instinct&uniform&tutorial=skip');
    const forms = J(`Object.keys(DMG_FORM).filter(k => EVOLUTIONS[k])`).filter((k, i) => i % OF === PART - 1), lasting = J(`Object.keys(ATTACK_GUESS.ult).filter(k => ATTACK_GUESS.ult[k].some(b => b[2] > 0 || b[1] > 3))`), bad = { basic: [], move: [], ult: [] }, n = { basic: 0, move: 0, ult: 0 };
    group('the guess and the hit (js/attackguess.js)');
    for (const form of forms) for (const [kind, k] of [['basic', 0], ['move', 0], ['move', 1], ['ult', 0]]) {
        const r = J(`__one('${form}','${kind}',${k})`); if (!r) continue; n[kind]++; if (process.env.SHOW) console.log(form.padEnd(16), String(r.name).padEnd(22), r.err || (r.guess.toFixed(2) + ' guessed, ' + r.real.toFixed(2) + ' real' + (r.real > 0 ? '  ' + (r.guess / r.real).toFixed(2) : '') + (r.log ? '  ' + r.log.join(' / ') : '')));
        const t = kind === 'ult' && lasting.indexOf(form) >= 0 ? LAST : TOL; if (r.err || (r.real > 0 ? Math.abs(r.guess / r.real - 1) > t : r.guess > 0)) bad[kind].push(form + ' ' + r.name + ' ' + (r.err || r.guess.toFixed(1) + ' for ' + r.real.toFixed(1))); }
    check('EVERY FORM\'S BASIC ATTACK takes what the bar said it would', () => ok(n.basic === forms.length && !bad.basic.length, n.basic + ' of ' + forms.length + ': ' + bad.basic.join('; ')));
    check('EVERY SECOND ATTACK: the same, and a help or a tool takes nothing', () => ok(n.move >= forms.length && !bad.move.length, bad.move.join('; ')));
    { const same2 = J(`(function(){ const L = []; for (let i = 0; i < 4; i++) L.push(__one('sundew', 'ult', 0)); return L.map(r => [r.guess.toFixed(2), r.guess > 0 && Math.abs(r.guess / r.real - 1) < 0.4]); })()`);
      check('the same attack in battle after battle: guessed anew on each battle\'s own enemy (it came back 0 when the next enemy read the same)', () => ok(same2.every(r => r[1]), JSON.stringify(same2))); }
    check('EVERY ULTIMATE: the same, one that lasts within ' + LAST * 100 + '%', () => ok(n.ult === forms.length && !bad.ult.length, bad.ult.join('; ')));
    if (PART === 1) {
        const M = J(`(function(){ const o = {}; const a = __one('mimic', 'basic', 0), b = __one('mimic', 'basic', 0, 'heavy_blow'); o.a = a; o.b = b; o.mult = CARD_CHANCE.heavy_blow.mult; return o; })()`);
        check('A MODIFY CARD on the attack moves the guess as it moves the hit (HEAVY BLOW)', () => ok(M.b.guess > M.a.guess * 1.05 && Math.abs(M.b.guess / M.b.real - 1) <= TOL, JSON.stringify(M)));
        const A = J(`(function(){ const o = {}, G = __go('mimic'), { foe, f } = G; o.none = attackGuessOn(foe); cardBattlePlay(f, 'basic', null, foe); const snap = () => JSON.stringify([floatingTexts.length, (_cb.log || []).length, foe.health, foe._comboPend || 0, f._cbModsOn || null, f._cbMod || null, dmgBaseShare, dmgFreeShare, dmgHush, elementEffects.length, _cb.en.on.get(f)]); const s0 = snap(); for (let i = 0; i < 20; i++) attackGuess(f, 'ult', null, foe, [CARD_CHANCE.heavy_blow]); o.same = snap() === s0; _simStep(false); o.on = attackGuessOn(foe) > 0; cardBattleUndo(); _simStep(false); _simStep(false); o.undone = attackGuessOn(foe); o.others = _cb.foes.filter(e => e !== foe && _cbFoeOk(e)).map(e => attackGuessOn(e));
            cardBattlePlay(f, 'basic', null, foe); _simStep(false); const g = attackGuessOn(foe); cardBattleEndTurn(); _simStep(false); o.after = [g > 0, attackGuessAll().size]; return o; })()`);
        check('ASKING CHANGES NOTHING: no word, no log line, no state; nothing told, nothing blinks; UNDO takes it off again; gone once the turn plays out', () => ok(A.none === 0 && A.same && A.on && A.undone === 0 && A.others.every(v => v === 0) && A.after[0] && A.after[1] === 0, JSON.stringify(A)));
        // BEFORE YOU PICK IT: the damage on the attack's card (the owner, 2027-01-02: "Show damage numbers before I pick an attack")
        const C = J(`(function(){ const o = {}, G = __go('mimic'), { foe, f } = G, cards = cardBattleCards(f).filter(c => !c.hand && /^(basic|move|ult)$/.test(c.kind)), id = c => c.kind === 'basic' ? null : c.id; _cb.foes.filter(a => a !== foe).forEach(a => { a.dead = true; }); o.orders = (_cb.orders || []).length;
            o.same = cards.every(c => { const g = attackGuess(f, c.kind, id(c), foe, [], true), q = attackGuessCard(f, c.kind, id(c), foe); return g > 0 ? !!q && q.lo === Math.max(1, Math.round(g)) && q.hi === q.lo && !q.ko : q === null; }); o.n = cards.length; o.bar = attackGuessOn(foe); o.after = (_cb.orders || []).length;
            const b0 = attackGuessCard(f, 'basic', null, null); f._cbMods = [{ C: CARD_CHANCE.heavy_blow, on: 'basic' }]; const b1 = attackGuessCard(f, 'basic', null, null); f._cbMods = []; o.mod = b1.hi > b0.hi; o.b0 = b0;
            foe.health = attackGuess(f, 'basic', null, foe, [], true) + 0.1; const near1 = attackGuessCard(f, 'basic', null, foe); o.nearly = !near1.ko && near1.hi < _cbHpShown(foe.health); foe.health = 1; o.ko = attackGuessCard(f, 'basic', null, foe); foe.health = 1e6;
            const two = _cb.foes.find(a => a !== foe); if (two) { two.dead = false; two.health = 1e6; foe.defenseShredded = 999; foe.defenseShredFactor = 0.25; f._two = 1; const near = [attackGuess(f, 'basic', null, foe, [], true), attackGuess(f, 'basic', null, two, [], true)].map(Math.round), q = attackGuessCard(f, 'basic', null, null), reach = _cb.foes.filter(a => { const P = cardBattlePreview(f, 'basic', null, a); return P && P.ok === 'now'; }).length; o.two = { near, q, reach }; foe.defenseShredded = 0; }
            const g = __go('sundew'), t = cardBattleCards(g.f).find(c => c.kind === 'move' && ATTACK_GUESS.second[c.id] && !ATTACK_GUESS.second[c.id].length); o.tool = t ? attackGuessCard(g.f, 'move', t.id, g.foe) : 'none'; return o; })()`);
        check('THE NUMBER ON THE CARD is the guess itself, whole; a MODIFY card moves it; KNOCKOUT when it would finish the enemy, and never all the health it shows when it would not; it gives no order', () => ok(C.same && C.n >= 3 && C.bar === 0 && C.orders === C.after && C.mod && C.ko && C.ko.ko === true && C.nearly, JSON.stringify(C)));
        check('enemies it reaches that differ: from the least to the most; a tool that does no damage has no number', () => ok((!C.two || (C.two.reach === 2 ? C.two.q.lo === Math.min(...C.two.near) && C.two.q.hi === Math.max(...C.two.near) : C.two.q.lo === C.two.q.hi && C.two.near.indexOf(C.two.q.hi) >= 0)) && (C.tool === null || C.tool === 'none'), JSON.stringify([C.two, C.tool])));
        const F = J(`(function(){ const G = __go('mimic', true), { foe, f } = G; let P = cardBattlePreview(f, 'basic', null, foe); if (!P || P.ok !== 'walk') return { err: P && P.text }; cardBattlePlay(f, 'basic', null, foe); return { g: attackGuessOn(foe), far: true }; })()`);
        check('TOO FAR: an attack that only walks closer this round takes nothing off', () => ok(F.far && F.g === 0, JSON.stringify(F)));
    }
    console.log(failures ? '\n' + failures + ' FAILED' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
