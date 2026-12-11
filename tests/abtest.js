// The slow plumbing (js/abilities.js applySlow, tickSlowSpeed) against stub game state: DOM-free logic, so it runs for real.
// The insect ability machine this suite also exercised (the charge-up specials, the scout's escape leap, the wild ants' own specials) went with the creatures
// on 2026-12-11 (the owner: "Bugs and clones are gone in this new game. No predators"; docs/HEXAGON-SWITCH-PLAN.md); tests/nobugs.js holds that it is gone.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

const sandbox = { console, Math, Array, Object, String, Number, Set, Map, isFinite, isNaN, parseInt };
sandbox.globalThis = sandbox;
const ctx = vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(ROOT + '/js/abilities.js', 'utf8'), ctx, { filename: 'js/abilities.js' });
const run = s => vm.runInContext(s, ctx);

let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) {
    try { fn(); console.log('  ok   ' + name); }
    catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); }
}
function eq(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
function ok(c, m) { if (!c) throw new Error(m); }

group('slow plumbing (previously a no-op)');
check('applySlow records duration and factor', () => {
    const a = { moveSpeed: 0.02, baseMoveSpeed: 0.02, state: 'hunt' };
    run('applySlow')(a, 120, 0.25);
    eq(a.slowed, 120, 'frames'); eq(a.slowFactor, 0.25, 'factor');
});
check('tickSlowSpeed actually scales moveSpeed', () => {
    const a = { moveSpeed: 0.02, baseMoveSpeed: 0.02, state: 'hunt' };
    run('applySlow')(a, 60, 0.25);
    run('tickSlowSpeed')(a);
    eq(a.moveSpeed, 0.005, 'scaled speed');
});
check('speed is restored when the slow expires', () => {
    const a = { moveSpeed: 0.02, baseMoveSpeed: 0.02, state: 'hunt' };
    run('applySlow')(a, 1, 0.1);
    run('tickSlowSpeed')(a);
    ok(a.moveSpeed < 0.02, 'slowed');
    a.slowed = 0;
    run('tickSlowSpeed')(a);
    eq(a.moveSpeed, 0.02, 'restored');
    eq(a.slowFactor, 1, 'factor reset');
});
check('a full stun drops speed to zero, then recovers', () => {
    const a = { moveSpeed: 0.02, baseMoveSpeed: 0.02, state: 'hunt' };
    run('applySlow')(a, 30, 0);
    run('tickSlowSpeed')(a);
    eq(a.moveSpeed, 0, 'stunned');
    a.slowed = 0; run('tickSlowSpeed')(a);
    eq(a.moveSpeed, 0.02, 'recovered');
});
check('base speed is captured lazily for actors spawned without one', () => {
    const a = { moveSpeed: 0.05, state: 'hunt' };
    run('tickSlowSpeed')(a);
    eq(a.baseMoveSpeed, 0.05, 'captured');
});
check('attack state never latches a base speed of zero', () => {
    // Predators park moveSpeed at 0 while attacking. Capturing that as the base
    // would freeze them permanently once a slow expired.
    const a = { moveSpeed: 0, state: 'attack' };
    run('tickSlowSpeed')(a);
    eq(a.baseMoveSpeed, undefined, 'must not capture 0 from attack state');
    a.state = 'hunt'; a.moveSpeed = 0.03;
    run('tickSlowSpeed')(a);
    eq(a.baseMoveSpeed, 0.03, 'captured once moving again');
});
check('an actor first seen under a haste or slow still gets a base, and the factor', () => {
    // moveSpeed is only ever scaled by tickSlowSpeed from the base, so before
    // there is a base it is the unscaled speed. REPORTED: followers got no
    // haste — one that first moved while hasted (the EMP's boost), renewed every
    // few frames, was "slowed" forever and never captured a base at all.
    const a = { moveSpeed: 0.02, state: 'hunt', slowed: 12, slowFactor: 1.9 };
    run('tickSlowSpeed')(a);
    eq(a.baseMoveSpeed, 0.02, 'captured the unscaled speed');
    ok(Math.abs(a.moveSpeed - 0.038) < 1e-12, 'and hasted it: ' + a.moveSpeed);
});
check('tickSlowSpeed leaves an attacking actor parked at zero', () => {
    const a = { moveSpeed: 0, baseMoveSpeed: 0.02, state: 'attack' };
    run('tickSlowSpeed')(a);
    eq(a.moveSpeed, 0, 'still parked');
});
check('a refreshing slow source cannot latch a permanent freeze', () => {
    // A slow that is re-applied every few frames (a web, a blizzard) with a
    // chance of a 0% freeze: under "strongest wins" that freeze would stick forever.
    const a = { moveSpeed: 0.02, baseMoveSpeed: 0.02, state: 'hunt' };
    run('applySlow')(a, 90, 0.0);
    run('applySlow')(a, 40, 0.35);
    run('tickSlowSpeed')(a);
    ok(a.moveSpeed > 0, 'freeze latched permanently');
});

console.log(failures ? `\n${failures} FAILING\n` : `\nall passing\n`);
process.exit(failures ? 1 : 0);
