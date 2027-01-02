// THE PHONE LAYOUT (js/phone.js, docs/PHONE.md). The owner, 2027-01-02: "Start the phone layout"; "you don't have to travel around the map. It just shows you the opponents you have unlocked
// and lets you play against them"; "modular so you click it and it pops up and hide the other stuff and also remove those HP bars at the very top"; "We're not changing the layout for the
// pads or the computer".
// Held here, STAGE 1 (the home screen): only with ?phone, and nothing of it without; the opponents open in the hallway's line then downstairs, two at the start and one more for each robot
// first beaten; a tap on an unlocked one starts its own card battle from anywhere, a locked one's does nothing; the home screen is up when no battle is on and down while one is; the old
// phone layout's pieces are hidden on the phone.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
async function game(q) {
    const context = vm.createContext(makeBrowserSandbox({}, q));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); facilityPlayStart(); facilityBlackoutSet(false); canvas.width = 390; canvas.height = 844; CARD_BATTLE.force3d = true; CARD_BATTLE.dice = false; for (let i = 0; i < 40; i++) _simStep(false);
        globalThis.__mine = () => cardBattleActive() && !!_cb.turn && _cb.turn.who === 'you' && !_cb.playing;
        globalThis.__till = (n, f) => { for (let i = 0; i < n; i++) { if (f()) return true; _simStep(false); } return f(); };`);
    return { run, J };
}

(async () => {
    const P = await game('?phone&hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'), N = await game('?hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip');

    group('THE SWITCH');
    check('only with ?phone: the address rule says so, never for the website\'s background, and without it nothing of the phone runs (the iPad\'s and the computer\'s game untouched)', () => {
        const cfg = rd('js/config.js'), i = cfg.indexOf('function enginePlan('), j = cfg.indexOf('const ENGINE_PLAN'), plan = new Function(cfg.slice(i, j) + '; return enginePlan;')();
        same([plan('https:', '').phone, plan('https:', '?phone').phone, plan('file:', '?phone&engine=3d').phone, plan('https:', '?attract&phone').phone, plan('https:', '?phonebook').phone, plan('https:', '?x=1&phone').phone], [false, true, true, false, false, true], 'the rule');
        same(N.J('[phoneOn(), phoneHomeUp(), phoneFight("carrier_fire"), phoneOpen("cards"), _ph.timer === null, _ph.el === null]'), [false, false, false, false, true, true], 'without the word'); N.run('phoneSync()'); same(N.run('_ph.el === null'), true, 'no screen made');
        same(P.J('[phoneOn(), _ph.timer !== null]'), [true, true], 'with it');
    });
    check('its file is loaded with the game and in its boot check; a real phone is still turned away (the gate is as it was)', () => {
        const g = rd('game.html'); ok(/<script src="js\/phone\.js\?v=/.test(g) && /"js\/phone\.js": "PHONE"/.test(g), 'in game.html, and in its boot check');
        ok(/if \(phone && !\/\[\?&\]\(attract\|anydevice\)\\b\/\.test\(q\)\) \{ window\.__phoneGate = true;/.test(g), 'the gate');
    });
    check('the old phone layout\'s pieces are hidden on the phone: the health bars at the very top (the owner), its NEW GAME chip, round menu, tool strip and the map\'s squad bar', () => {
        ok(/body\.phone #topHud, body\.phone #facilityNewChip, body\.phone #radialRoot, body\.phone #mixTool, body\.phone #squadBar \{ display: none !important; \}/.test(rd('game.html')), 'the rule');
    });

    group('WHO IS UNLOCKED');
    check('the order is the hallway\'s line of Carriers, then downstairs; two are open in a new game', () => {
        const o = P.J('phoneOrder()'); same(o.slice(0, 6), P.J('CIRCUIT.hall.line'), 'the hallway\'s line first'); same(o.slice(6), P.J('PHONE.after'), 'then downstairs'); ok(o.indexOf('snare') < 0, 'SNARE is not on it yet');
        same(P.J('[phoneUnlocked(), phoneLocked()]'), [o.slice(0, 2), o.length - 2], 'a new game');
    });
    check('each robot first beaten opens one more, in order; beaten twice opens no more; all beaten, all open', () => {
        const o = P.J('phoneOrder()');
        same(P.J(`(function(){ const was = JSON.stringify(_ci.rec.beaten), out = []; _ci.rec.beaten.carrier_fire = 1; out.push(phoneUnlocked().length); _ci.rec.beaten.carrier_fire = 1; out.push(phoneUnlocked().length); _ci.rec.beaten.carrier_ice = 1; out.push(phoneUnlocked()); for (const id of phoneOrder()) _ci.rec.beaten[id] = 1; out.push(phoneUnlocked().length, phoneLocked()); _ci.rec.beaten = JSON.parse(was); for (const r of _ci.robots) r.beaten = !!_ci.rec.beaten[r.id]; return out; })()`), [3, 3, o.slice(0, 4), o.length, 0], 'opened');
    });

    group('THE HOME SCREEN AND A BATTLE');
    check('up when nothing of a battle is on; it lists the unlocked opponents, how many are locked, and the four things to open', () => {
        P.run('phoneSync()'); same(P.J('[phoneHomeUp(), phoneBusy(), _ph.up]'), [true, false, true], 'up');
        const h = P.run('phoneHomeHTML()'); for (const id of P.J('phoneUnlocked()')) ok(h.indexOf('data-id="' + id + '"') > 0, 'no plate for ' + id); ok(h.indexOf('data-id="carrier_core"') < 0, 'a locked one is shown');
        ok(/WIN TO UNLOCK MORE \u00b7 9 LOCKED/.test(h), 'the locked line: ' + h.slice(-400)); for (const k of ['deck', 'cards', 'shop', 'roster']) ok(h.indexOf('data-open="' + k + '"') > 0, 'no button for ' + k);
    });
    check('a locked opponent\'s tap does nothing; an unlocked one\'s starts its own battle from wherever you are, and the home screen is down while it is on', () => {
        same(P.J('[phoneFight("brak"), phoneFight("nobody"), !!_ci.active]'), [false, false, false], 'locked, unknown');
        const r = P.J(`(function(){ player.x = player.targetX = player.visualX = 2; player.y = player.targetY = player.visualY = 2; const ok = phoneFight('carrier_fire'), busy = phoneBusy(); const got = __till(3000, __mine); phoneSync(); return { ok, busy, got, foes: (_cb.foes || []).length, up: phoneHomeUp(), shown: _ph.up, again: phoneFight('carrier_ice') }; })()`);
        same([r.ok, r.busy, r.got, r.up, r.shown, r.again], [true, true, true, false, false, false], 'the tap: ' + JSON.stringify(r)); ok(r.foes >= 1, 'its forms');
    });
    check('a robot of downstairs, once unlocked, is battled from the phone too', () => {
        const r = P.J(`(function(){ cardBattleReset(); if (typeof battleStageLeave === 'function') battleStageLeave(true); _ci.active = null; for (let i = 0; i < 60; i++) _simStep(false); for (const id of phoneOrder().slice(0, 6)) _ci.rec.beaten[id] = 1; const ok = phoneFight('brak'), got = __till(3000, __mine); return { ok, got, foes: (_cb.foes || []).map(f => f.evolved) }; })()`);
        same([r.ok, r.got], [true, true], 'BRAK: ' + JSON.stringify(r)); same(r.foes.slice().sort(), ['adobe', 'dustfeeler', 'dustjaw'], 'its three');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures ? 1 : 0);
})().catch(failLoudCatch);
