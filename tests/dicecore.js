// THE DICE CORE (js/dicecore.js; docs/DICE-CORE.md).
//
// THE OWNER, 2026-12-24: the dice core within the roster in both instances (the Command Center roster and the bottom squad roster), a button
// on the follower pop-up ("inspect dice soul or whatever we called it. Dice core"), and a 3D model of the die you can check out — rotatable,
// icons on faces, not a flat list only. Both rosters open the same INFO pop-out (js/unitinfo.js), so the button lives there once.
// This suite checks the data (the four family dice, the form mapping, the tuning swap's rules, the save round-trip) against the real scripts,
// and the wiring by source. The panel itself is screenshotted from play.html by hand (the branch report), not here.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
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
    const J = s => JSON.parse(run(`JSON.stringify(${s})`));

    console.log('\nTHE FOUR FAMILY DICE');
    check('mollusk solid d6, spine-leg solid d8, elemental solid d8 with the +3 SURGE, jelly solid d10; faces are effects, counts match the die', () => {
        const f = J(`Object.fromEntries(Object.entries(DICE_FAMILIES).map(([k, v]) => [k, { sides: v.sides, n: v.faces.length, faces: v.faces }]))`);
        same(f.mollusk.sides, 6, 'mollusk sides'); same(f.spineleg.sides, 8, 'spine-leg sides');
        same(f.elemental.sides, 8, 'elemental sides'); same(f.jelly.sides, 10, 'jelly sides');
        for (const k of Object.keys(f)) same(f[k].n, f[k].sides, k + ' face count');
        same(f.elemental.faces.filter(x => x === 'surge').length, 1, 'one SURGE, on the elemental');
        same(f.spineleg.faces.filter(x => x === 'double').length, 1, 'one DOUBLE DAMAGE');
        ok(!Object.values(f).some(v => v.faces.some(x => /^\d+$/.test(x))), 'a numeric face');
    });
    check('COIL counts: one each (mollusk provisional trade), every family names a signature and a flaw', () => {
        const s = J(`Object.fromEntries(Object.entries(DICE_FAMILIES).map(([k, v]) => [k, { coil: v.faces.filter(x => x === 'coil').length, sig: v.faces.includes(v.signature), flaw: !!v.flaw }]))`);
        same(s.mollusk.coil, 1, 'mollusk COIL'); same(s.spineleg.coil, 1, 'spine-leg COIL');
        same(s.elemental.coil, 1, 'elemental COIL'); same(s.jelly.coil, 1, 'jelly COIL');
        for (const k of Object.keys(s)) ok(s[k].sig && s[k].flaw, k + ' signature/flaw');
    });
    check('forms map to families by body plan; an unevolved follower is UNFORMED', () => {
        same(run(`diceCoreOf({ evolved: 'hammerslug' }).family`), 'mollusk', 'Hammer Slug');
        same(run(`diceCoreOf({ evolved: 'quillstone' }).family`), 'spineleg', 'Quillstone');
        same(run(`diceCoreOf({ evolved: 'jellyram' }).family`), 'jelly', 'Jelly Ram');
        same(run(`diceCoreOf({ evolved: 'thunderhead' }).family`), 'elemental', 'Thunderhead');
        same(run(`diceCoreOf({}).unformed`), true, 'unevolved unformed');
        const unmapped = J(`Object.keys(EVOLUTIONS).filter(id => !DICE_FORM_FAMILY[id])`);
        same(unmapped.join(), '', 'every form mapped (provisional): ' + unmapped.join());
    });

    check('real dice proportions (owner 2026-12-24: solid dice, no long skinny one): d6 cube, both d8s the same regular octahedron, d10 trapezohedron, each about as tall as wide', () => {
        const dims = J(`Object.fromEntries(['mollusk','spineleg','elemental','jelly'].map(k => { const g = _diceGeom(k);
            const ext = [0,1,2].map(m => Math.max(...g.v.map(v => v[m])) - Math.min(...g.v.map(v => v[m])));
            return [k, { ext, faces: g.f.length, verts: g.v.length }]; }))`);
        same(dims.mollusk.faces, 6, 'd6 faces'); same(dims.spineleg.faces, 8, 'spine d8 faces');
        same(dims.elemental.faces, 8, 'elemental d8 faces'); same(dims.jelly.faces, 10, 'd10 faces');
        for (const k of Object.keys(dims)) { const e = dims[k].ext;
            ok(Math.max(...e) / Math.min(...e) < 1.12, k + ' is long/skinny: ' + e.join('x')); }
        same(dims.spineleg.ext.join(), dims.elemental.ext.join(), 'both d8s identical proportions');
        ok(/vendor\/three\.min\.js/.test(rd('js/dicecore.js')) && /WebGLRenderer/.test(rd('js/dicecore.js')), 'die is drawn by the game Three.js');
        ok(!/1\.55|orbiting shards/.test(rd('js/dicecore.js')), 'stretched crystal / shards are gone');
    });

    console.log('\nTHE TUNING SWAP (edit outside battle)');
    check('the slot weights a face the die has; signature/COIL/double/surge and foreign faces are refused', () => {
        same(run(`diceCoreSwapOk('mollusk', 'block')`), true, 'weight BLOCK');
        same(run(`diceCoreSwapOk('mollusk', 'shell')`), false, 'not the signature');
        same(run(`diceCoreSwapOk('spineleg', 'double')`), false, 'not DOUBLE DAMAGE');
        same(run(`diceCoreSwapOk('elemental', 'surge')`), false, 'not SURGE');
        same(run(`diceCoreSwapOk('jelly', 'coil')`), false, 'not COIL');
        same(run(`diceCoreSwapOk('jelly', 'block')`), false, 'not a face it has');
        same(run(`diceCoreSwapOk('mollusk', 'steady')`), false, 'not its own slot face');
    });
    check('setting a swap changes exactly the tuning slot; clearing restores the die as born', () => {
        const out = J(`(function(){ const a = { evolved: 'hammerslug', element: 'core' }; const before = diceCoreOf(a).faces;
            diceCoreSetSwap(a, 'block'); const after = diceCoreOf(a).faces;
            diceCoreSetSwap(a, null); const cleared = diceCoreOf(a).faces;
            return { before, after, cleared, swap: a.diceCoreSwap || null }; })()`);
        same(out.after.filter(x => x === 'block').length, 3, 'BLOCK weighted to three');
        same(out.after.filter(x => x === 'steady').length, 0, 'its STEADY traded');
        same(out.cleared.join(), out.before.join(), 'cleared is as born'); same(out.swap, null, 'swap cleared');
    });
    check('the swap survives the follower record round-trip; an illegal saved swap is dropped', () => {
        const out = J(`(function(){ const a = { evolved: 'jellyram', element: 'core', personality: 'stoic', role: 'brawler', stats: applyPersonality('stoic'), level: 9, diceCoreSwap: 'absorb' };
            const rec = followerRecord(a); const back = followerBuild(Object.assign({}, rec, { personality: 'stoic', role: 'brawler' }));
            const bad = followerBuild(Object.assign({}, rec, { personality: 'stoic', role: 'brawler', dice: 'double' }));
            return { recDice: rec.dice, backSwap: back.diceCoreSwap || null, badSwap: bad.diceCoreSwap || null }; })()`);
        same(out.recDice, 'absorb', 'record keeps it'); same(out.backSwap, 'absorb', 'restored');
        same(out.badSwap, null, 'illegal dropped');
    });

    console.log('\nTHE WIRING (both rosters, one pop-out)');
    check('the INSPECT DICE CORE button is on the INFO pop-out; both rosters open that pop-out', () => {
        ok(/INSPECT DICE CORE/.test(rd('js/unitinfo.js')) && /diceCorePanel\(info\.unit/.test(rd('js/unitinfo.js')), 'button + panel in unitinfo');
        ok(/unitInfoOpen\(r\.unit\)/.test(rd('js/commandcenter.js')), 'command roster opens it');
        ok(/unitInfoOpen\(f\)|unitInfoOpen\(hit\.f\)/.test(rd('js/party.js')), 'bottom squad roster opens it');
        ok(/js\/dicecore\.js/.test(rd('game.html')), 'dicecore.js is loaded');
    });
    check('battle wiring: rolls in cardbattle, dice picture on roster + battle plate, ticks on the follower', () => {
        ok(/_cbDiceRound/.test(rd('js/cardbattle.js')) && /diceScheduledRound/.test(rd('js/cardbattle.js')), 'scheduled rolls wired');
        ok(!/cc-dice|diceChipButton/.test(rd('js/commandcenter.js')) && !/sb-dice/.test(rd('js/party.js')) && /ui-dice/.test(rd('js/unitinfo.js')) && /cf-dice/.test(rd('js/cardfan.js')), 'no dice icon on command-center roster cards; creature view + battle roster/mini squad only, item slots free');
        ok(/function _diceIcon/.test(rd('js/dicecore.js')) && /_diceIcon\(cv\.getContext/.test(rd('js/dicecore.js')), 'solid per-family dice icon (d6 cube / d8 octahedron / d10 trapezohedron), not a flat glyph');
        ok(/diceChipButton/.test(rd('js/cardfan.js')) && /cf-dticks/.test(rd('js/cardfan.js')), 'battle plate die + follower ticks');
        ok((rd('js/cardbattle.js').match(/diceTick\(t, 1, "block"\)/g)||[]).length >= 2, 'holding BLOCK gives a creature tick, both sides');
        ok(/diceTick\(lander, 1, "status"\)/.test(rd('js/cardbattle.js')) && /diceTick\(f, 1, "combo"\)/.test(rd('js/cardbattle.js')) && /diceTick\(a, 1, "combo"\)/.test(rd('js/circuitcards.js')), 'landing a status + same-element combo give creature ticks, both sides');
        ok(!/signature[^\n]*diceTick|diceTick\([^)]*"signature"/.test(rd('js/dicecore.js')) && /diceTick\(u, 1, "walk"\)/.test(rd('js/cardbattle.js')), 'moving closer ticks; signature face gives no tick');
        ok(/diceTick\(u, 1, "coil"\)/.test(rd('js/dicecore.js')), 'COIL tick yes, signature no');
        ok(/face === "steady" && !bonus/.test(rd('js/dicecore.js')) && /if \(!bonus\) diceTick\(u, 1, "coil"\)/.test(rd('js/dicecore.js')), 'bonus roll no tick');
        ok(/DICE_ENERGY_ART_ON = false/.test(rd('js/dicecore.js')) && /diceEnergyArt/.test(rd('js/dicecore.js')), 'salvaged energy art hidden in dice UI, helper/art preserved');
        ok(!/a miss/.test(rd('js/dicecore.js')), 'STEADY/COIL never called a miss');
    });

    console.log('\\nTHE BATTLE SLICE');
    check('scheduled rounds: first live round 3 (end of round 2), then every two turns', () => {
        const out = J(`[1,2,3,4,5,6,7].map(r => diceScheduledRound(r))`);
        same(out.join(), 'false,false,true,false,true,false,true', 'roll rounds');
    });
    check('STEADY tick, 3 ticks an upgrade, manual + AUTO-SELECT by behaviour, duration 2, ticks reset', () => {
        const out = J(`(function(){ diceBattleBegin(3);
            const a = { evolved: 'hammerslug', element: 'core', role: 'brawler', playStyle: 'defensive' };
            const faces = diceFacesOf(a); const k = faces.indexOf('steady');
            const f1 = diceRoll(a, false, () => (k + 0.5) / faces.length);
            diceTick(a, 2, 'ko');
            const ready = diceUpgradesReady(a), beh = diceBehaviourOf(a);
            const auto = diceAutoUpgrade(a); const ups = diceStateOf(a).upgrades.slice();
            const dur = diceDurationOf(a);
            diceBattleEnd(); const after = diceTicksOf(a);
            return { f1, ready, beh, auto, ups, dur, after }; })()`);
        same(out.f1, 'steady', 'rolled STEADY'); same(out.ready, 1, 'STEADY+2 ticks = upgrade ready');
        same(out.beh, 'cautious', 'defensive is cautious'); same(out.auto, true, 'auto-select applied');
        same(out.ups.join(), 'longface', 'cautious auto-picks LONG FACE'); same(out.dur, 2, 'faces last 2 rounds');
        same(out.after, 0, 'ticks reset after battle');
    });
    check('bonus rolls stack uncapped beside the scheduled face and can land COIL; multipliers multiply', () => {
        const out = J(`(function(){ diceBattleBegin(3);
            const a = { evolved: 'quillstone', element: 'fire', role: 'brawler', playStyle: 'aggressive' };
            const faces = diceFacesOf(a); const at = face => () => (faces.indexOf(face) + 0.5) / faces.length;
            diceRoll(a, false, at('power')); diceBonusRoll(a, at('coil')); diceBonusRoll(a, at('double'));
            const live = diceLiveFaces(a).map(f => f.face), mult = diceDamageMult(a);
            diceBattleRound(4); const expired = diceLiveFaces(a).length;
            diceBattleEnd(); return { live, mult, expired }; })()`);
        same(out.live.join(), 'power,coil,double', 'three faces live together');
        same(out.mult, 1.25 * 1.5 * 2, 'regular multipliers stack');
        same(out.expired, 0, 'base faces last 1 round');
    });
    check('CHARGE/SURGE/COIL-mage grant matching-colour energy through the hook; COIL-tech clears recharge', () => {
        const out = J(`(function(){ diceBattleBegin(3); const got = []; let tech = 0;
            diceBattleHooks({ energy: (u, n) => got.push(u.element + ':' + n), tech: () => tech++ });
            const mage = { evolved: 'thunderhead', element: 'electric', role: 'sniper' };
            const faces = diceFacesOf(mage); const at = face => () => (faces.indexOf(face) + 0.5) / faces.length;
            diceRoll(mage, false, at('surge')); diceBonusRoll(mage, at('coil'));
            const techU = { evolved: 'jellyram', element: 'water', role: 'camper' };
            const tf = diceFacesOf(techU); diceRoll(techU, false, () => (tf.indexOf('coil') + 0.5) / tf.length);
            diceBattleEnd(); return { got, tech }; })()`);
        same(out.got.join(), 'electric:3,electric:1', 'SURGE +3 and COIL-mage +1, its colour');
        same(out.tech, 1, 'COIL-technician recharge hook');
    });

    check('bonus face is upgrade-linked; roll cards work in round 1', () => {
        const out = J(`(function(){ diceBattleBegin(1);
            const a = { evolved: 'quillstone', element: 'fire', role: 'brawler', playStyle: 'aggressive' };
            const r1 = diceBonusRoll(a, () => 0.01); const live1 = diceLiveFaces(a).length;
            diceTick(a, 3, 'ko'); const up = diceUpgradeApply(a, 'bonusface');
            diceBattleRound(3); diceRoll(a, false, () => 0.01);
            const live3 = diceLiveFaces(a).map(f => f.face + (f.bonus ? '+' : ''));
            diceBattleEnd(); return { r1, live1, up, live3 }; })()`);
        same(out.live1, 1, 'round-1 bonus face live before any scheduled roll');
        same(out.up, true, 'BONUS FACE upgrade taken');
        same(out.live3.length, 2, 'scheduled roll + upgrade bonus face stack');
    });
    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    failLoudExit(failures);
})().catch(failLoudCatch);
