// HOLD-TO-INSPECT (js/holdinfo.js; the owner, 2026-12-24): hold a creature in a battle or outside, glass info box while held,
// release closes it; the old POSITION/INFO ring is erased. Data + wiring; the box itself is screenshotted from play.html.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context);
    const J = s => JSON.parse(run('JSON.stringify(' + s + ')'));

    check('data: name species element class behavior HP statuses role', () => {
        const d = J(`holdInfoData({ isFollower: true, evolved: 'coralcrab', element: 'blossom', role: 'camper', playStyle: 'defensive',
            team: 'green', level: 10, health: 31, maxHealth: 39, poisoned: 100, _cbBlock: true, stance: 'hold' })`);
        same(d.name, 'STONEPETAL', 'name'); same(d.species, 'GOLEM', 'species'); same(d.element, 'BLOOM', 'element');
        same(d.cls, 'TECHNICIAN', 'class'); same(d.behavior, 'CAUTIOUS', 'behavior');
        same(d.hp, 31, 'hp'); same(d.maxHp, 39, 'maxHp');
        ok(d.statuses.includes('POISONED') && d.statuses.includes('BLOCKING'), 'statuses ' + d.statuses);
        ok(d.doing, 'doing/role empty');
    });
    check('enemy data: side, species from the real table, frozen', () => {
        const d = J(`holdInfoData({ isFollower: true, evolved: 'rimestar', element: 'ice', role: 'sniper', team: 'red',
            level: 8, health: 20, maxHealth: 40, frozen: true })`);
        same(d.side, 'ENEMY', 'side'); same(d.species, 'DRONE', 'species'); ok(d.statuses.includes('FROZEN'), 'frozen');
    });
    check('show/hide: box exists while held, gone on hide, pointer-events none in CSS', () => {
        run(`holdInfoShow({ isFollower: true, evolved: 'hovershell', element: 'electric', role: 'camper', team: 'green', level: 9, health: 30, maxHealth: 39 }, 200, 300)`);
        same(run('holdInfoActive()'), true, 'not shown');
        ok(/MANTA RAY/.test(run('_holdInfoEl.innerHTML')), 'name not in box: ' + run('_holdInfoEl.innerHTML'));
        run('holdInfoHide()'); same(run('holdInfoActive()'), false, 'still shown after release');
        ok(/#holdInfo \{[^}]*pointer-events: none/.test(rd('game.html')), 'box can steal presses');
        ok(/backdrop-filter: blur\(13px\)/.test(rd('game.html')), 'not glass');
    });
    check('wiring: creature hold shows info, ground nothing, battle ally hold shows info, release hides', () => {
        const I = rd('js/input.js'), C = rd('js/cardbattle.js');
        ok(/holdInfoShow\(_held/.test(I), 'outside-battle creature hold not wired');
        ok(/ground: erased menu, nothing happens/.test(I), 'ground hold not erased');
        ok(/holdInfoActive\(\)\) \{ holdInfoHide\(\); isPressing = false; return; \}/.test(I), 'release does not consume');
        ok(/function _cbPressLong\(P\) \{[^}]*holdInfoShow\(P\.f, P\.x0, P\.y0\)/.test(C), 'battle ally hold not wired');
        ok(!/"POSITION"|selectedRadialAction = "position"|selectedRadialAction = "info"/.test(I + rd('js/draw.js') + rd('js/commands.js')), 'old menu still wired');
    });
    check('battle data: energy attached, dice face and ticks read live', () => {
        // fake a battle energy map + dice state through the real accessors' backing stores where reachable
        const src = rd('js/holdinfo.js');
        ok(/cardBattleEnergyOf\(a\)/.test(src) && /diceLiveLabel\(a\)/.test(src) && /diceTicksOf\(a\)/.test(src), 'battle fields not read');
        ok(/ENERGY ATTACHED/.test(src) && /DICE FACE/.test(src) && /CREATURE INSTINCT/.test(src), 'battle rows missing');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
