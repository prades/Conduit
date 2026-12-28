// EASED BACK TO REST (js/cardbattle.js cardBattleRest; the owner, 2026-12-28: "3. Yes", asked whether every follower should ease back to rest after attacking instead of freezing in the attack pose):
// in a card battle a follower's body, its turn over, plays its attack's motion on to its end and stands at rest; every form, a robot's too; nothing of a hit changes. The game logic in the sandbox, on
// the battle tests' own set-up (tests/cardbattle.js: its helpers are read from it).
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
const CB = rd('tests/cardbattle.js');
function helper(start) { const i = CB.indexOf("run(`" + start); if (i < 0) throw new Error('tests/cardbattle.js: no helper block starting ' + start); return CB.slice(i + 5, CB.indexOf("`);", i)); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({})); vm.runInContext(FOE, context);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run('gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 1280; canvas.height = 860;');
    for (const h of ['globalThis.__cell', 'globalThis.__live', '/* a battle of one follower', 'globalThis.__sp = (n) => { const r = __p', 'globalThis.__deck = ', 'globalThis.__rob = ']) run(helper(h));
    // its attack played, then its motion each frame once its turn is over (held: another's turn, or yours to order), until it rests
    run(`globalThis.__rest = (form, kind, id) => { CARD_BATTLE.leave = 1e6; const A = __shaped(form, [[1, 0]]); if (!A) return null; const f = A.f, a = A.foes[0]; a.canAct = false; a.moveSpeed = a.baseMoveSpeed = 0; _cb.round = 2;
            const p = __card(f, kind, id, a, A.foes), o = { played: p.played, hurt: p.hurt, end: [f.state, +(f.attackAnim || 0).toFixed(2)], q: [] };
            for (let i = 0; i < 60 && f.state === 'attack'; i++) { __live(1); o.q.push(+(f.attackAnim || 0).toFixed(3)); if (cardBattleTurnInfo() && cardBattleTurnInfo().actor === f) o.own = 1; }
            o.state = f.state; o.at = f.attackAnim || 0; return o; };`);
    const FORMS = J('Object.keys(EVOLUTIONS).filter(k => EVOLUTIONS[k].element && DMG_ULT[k] && k !== "staticorb")');

    group('YOUR FOLLOWERS, EVERY FORM');
    const all = FORMS.map(k => [k, J(`__rest('${k}', 'basic', null)`)]);
    if (process.env.SHOW) for (const [k, r] of all) console.log(k, JSON.stringify(r));
    check('all thirty-three play their everyday attack, and each is at rest within half a second of its turn', () => { same(FORMS.length, 33, 'the forms');
        for (const [k, r] of all) { ok(r && r.played, k + ' did not attack'); ok(r.state !== 'attack', k + ' is left in its attack: ' + JSON.stringify(r)); same(r.at, 0, k + '\'s motion'); ok(r.q.length <= 30, k + ' takes ' + r.q.length + ' frames'); } });
    check('its motion goes on from where its turn left it, never back and never faster than the game\'s own, slower and slower: it eases', () => { let n = 0;
        for (const [k, r] of all) { const q = [r.end[1]].concat(r.q.slice(0, -1)); if (r.end[0] !== 'attack' || q.length < 4) continue; n++; let last = 0.181; for (let i = 1; i < q.length; i++) { const d = q[i] - q[i - 1]; ok(d > 0.02 && d <= last + 0.002, k + ' steps ' + q.join()); last = d; } }
        ok(n >= 20, 'only ' + n + ' were still in their attack as their turn ended'); });
    const more = FORMS.map(k => [k, J(`(function(){ const A = __shaped('${k}', [[1, 0]]), C = A ? cardBattleCards(A.f) : []; return C.filter(c => c.kind === 'move' || c.kind === 'ult').map(c => [c.name, __rest('${k}', c.kind, c.id)]); })()`)]);
    if (process.env.SHOW) for (const [k, L] of more) for (const [n, r] of L) console.log(k, n, JSON.stringify(r));
    check('their second attacks and Ultimates too: at rest after, and no everyday attack played afterwards that never began in its turn', () => { let n = 0;
        for (const [k, L] of more) for (const [name, r] of L) { if (!r || !r.played) continue; n++; ok(r.state !== 'attack', k + ' is left in ' + name + ': ' + JSON.stringify(r)); ok(!(r.end[0] === 'attack' && r.end[1] === 0 && r.q.length > 1), k + ' plays its everyday attack after ' + name + ': ' + JSON.stringify(r)); }
        ok(n >= 34, 'only ' + n + ' played'); });

    group('A ROBOT\'S FORMS, AND WHAT IS LEFT ALONE');
    check('a robot\'s form, its turn over, comes to rest the same way', () => {
        const r = J(`(function(){ const A = __rob('brak', ['quillstone', 'dustjaw']), o = []; for (const R of A.L) { _cb.turn = { who: 'you', t0: _cbF() }; R.state = 'attack'; R.attackAnim = 2.0; let n = 0; while (R.state === 'attack' && n < 60) { frame++; updateNPC(R); n++; } o.push([R.isRival === true, R.state, R.attackAnim, n]); } return o; })()`);
        for (const x of r) { same(x[0], true, 'a robot\'s'); same(x[1], 'idle', 'its state'); same(x[2], 0, 'its motion'); ok(x[3] > 8 && x[3] <= 30, x[3] + ' frames'); } });
    check('one in its own turn is left alone; one not attacking is not touched; you are not', () => {
        const r = J(`(function(){ const A = __shaped('quillstone', [[1, 0]]), f = A.f, o = {}; f.state = 'attack'; f.attackAnim = 2; _cb.turn = { who: 'act', f, walk: [[0, 0]] }; cardBattleRest(f); o.own = f.attackAnim; _cb.turn = { who: 'you' }; f.state = 'wander'; f.attackAnim = 0; cardBattleRest(f); o.idle = [f.state, f.attackAnim]; const p = { state: 'attack', attackAnim: 2 }; cardBattleRest(p); o.not = p.attackAnim; cardBattleRest(null); return o; })()`);
        same(r.own, 2, 'its own turn'); same(r.idle.join(), 'wander,0', 'not attacking'); same(r.not, 2, 'no follower'); });

    console.log(''); if (failures) { console.log(failures + ' FAILING'); process.exit(1); } console.log('attackrest: all passing');
})();
