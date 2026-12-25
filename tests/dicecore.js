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

    console.log('\nTHE SIX FAMILY DICE');
    check('golem solid d6 stone block, spine-leg solid d8, elemental solid d8, mollusk solid d10 shell, jelly solid d10 gel, drone solid d12 gunmetal; faces are effects, counts match the die', () => {
        const f = J(`Object.fromEntries(Object.entries(DICE_FAMILIES).map(([k, v]) => [k, { sides: v.sides, n: v.faces.length, faces: v.faces }]))`);
        same(f.golem.sides, 6, 'golem sides'); same(f.mollusk.sides, 10, 'mollusk sides'); same(f.drone.sides, 12, 'drone sides'); same(f.spineleg.sides, 8, 'spine-leg sides');
        same(f.elemental.sides, 8, 'elemental sides'); same(f.jelly.sides, 10, 'jelly sides');
        for (const k of Object.keys(f)) same(f[k].n, f[k].sides, k + ' face count');
        same(f.elemental.faces.filter(x => x === 'surge').length, 0, 'SURGE left the die (survival formula: elemental BRACE is CHARGE)');
        same(f.elemental.faces.filter(x => x === 'phase').length, 2, 'elemental BALANCED: core PHASE + primary PHASE');
        same(f.elemental.faces.filter(x => x === 'steady').length, 1, 'elemental base STEADY x1 (tick/upgrade parity)');
        same(f.spineleg.faces.filter(x => x === 'double').length, 0, 'DOUBLE only from RECKLESS flex');
        ok(!Object.values(f).some(v => v.faces.some(x => /^\d+$/.test(x))), 'a numeric face');
    });
    check('COIL counts: one each (mollusk provisional trade), every family names a signature and a flaw', () => {
        const s = J(`Object.fromEntries(Object.entries(DICE_FAMILIES).map(([k, v]) => [k, { coil: v.faces.filter(x => x === 'coil').length, sig: v.faces.includes(v.signature), flaw: !!v.flaw }]))`);
        same(s.golem.coil, 1, 'golem COIL'); same(s.mollusk.coil, 1, 'mollusk COIL'); same(s.drone.coil, 1, 'drone COIL'); same(s.spineleg.coil, 1, 'spine-leg COIL');
        same(s.elemental.coil, 1, 'elemental COIL'); same(s.jelly.coil, 1, 'jelly COIL');
        for (const k of Object.keys(s)) ok(s[k].sig && s[k].flaw, k + ' signature/flaw');
    });
    check('forms map to families by body plan; an unevolved follower is UNFORMED', () => {
        same(run(`diceCoreOf({ evolved: 'hammerslug' }).family`), 'mollusk', 'Hammer Slug');
        for (const id of ['igloo','adobe','hydrastone','rotshard']) same(run(`diceCoreOf({ evolved: '${id}' }).family`), 'golem', id + ' is golem (owner 2026-12-24)');
        for (const id of ['sundew','voidstar','hornshell','dustjaw','hammerslug']) same(run(`diceCoreOf({ evolved: '${id}' }).family`), 'mollusk', id + ' is mollusk d10 (real species table)');
        same(run(`diceCoreOf({ evolved: 'coralcrab' }).family`), 'golem', 'Stonepetal moved spine-legged -> golem (owner 2026-12-24)');
        same(run(`diceCoreOf({ evolved: 'hovershell' }).family`), 'jelly', 'Manta Ray moved mollusk -> jelly soft-gel d10 (owner 2026-12-24)');
        // dice family follows EQUIP_FORM_SUBCLASS for every form (drone d12, expert 2026-12-24)
        const mismatch = J(`Object.entries(EQUIP_FORM_SUBCLASS).filter(([id, sub]) => DICE_FORM_FAMILY[id] !== (sub === 'spinelegged' ? 'spineleg' : sub)).map(([id]) => id)`);
        same(mismatch.join(), '', 'dice mapping follows real species table: ' + mismatch.join());
        const counts = J(`Object.values(EQUIP_FORM_SUBCLASS).reduce((n, s) => (n[s] = (n[s] || 0) + 1, n), {})`);
        same(JSON.stringify(counts), JSON.stringify({ spinelegged: 6, drone: 4, jelly: 4, elemental: 4, mollusk: 5, golem: 5 }), 'species counts');
        for (const id of ['staticorb','rimestar','divepod','thermite']) {
            same(run(`equipSubclassOf({ evolved: '${id}' })`), 'drone', id + ' is drone');
            same(run(`diceCoreOf({ evolved: '${id}' }).family`), 'drone', id + ' drone d12'); }
        same(run(`equipSubclassOf({ evolved: 'igloo' })`), 'golem', 'roster species igloo golem');
        same(run(`equipSubclassOf({ evolved: 'rotshard' })`), 'golem', 'roster species rotshard golem');
        same(run(`diceCoreOf({ evolved: 'quillstone' }).family`), 'spineleg', 'Quillstone');
        same(run(`diceCoreOf({ evolved: 'jellyram' }).family`), 'jelly', 'Jelly Ram');
        same(run(`diceCoreOf({ evolved: 'thunderhead' }).family`), 'elemental', 'Thunderhead');
        same(run(`diceCoreOf({}).unformed`), true, 'unevolved unformed');
        // owner playtest 2026-12-24 "it's all d8s": a robot egg's destined form picks its shape, not the elemental default
        same(run(`diceCoreOf({ circuitEggOf: 'jellyram' }).family`), 'jelly', 'robot egg of Jelly Ram is the d10');
        same(run(`diceCoreOf({ circuitEggOf: 'hammerslug' }).family`), 'mollusk', 'robot egg of Hammer Slug is the d10');
        same(run(`diceCoreOf({ circuitEggOf: 'jellyram' }).unformed`), false, 'destined egg is formed');
        same(run(`diceCoreOf({ element: 'core', role: 'brawler' }).family`), 'jelly', 'unevolved core brawler destined Jelly Ram d10');
        same(run(`diceCoreOf({ element: 'core', role: 'camper' }).family`), 'mollusk', 'unevolved core technician destined Hammer Slug d10');
        ok(/dc-shapes/.test(rd('js/dicecore.js')) && /THE SHAPES/.test(rd('js/dicecore.js')) && /"golem", "spineleg", "elemental", "mollusk", "jelly", "drone"/.test(rd('js/dicecore.js')), 'inspect panel shows all six shapes side by side');
        const unmapped = J(`Object.keys(EVOLUTIONS).filter(id => !DICE_FORM_FAMILY[id])`);
        same(unmapped.join(), '', 'every form mapped (provisional): ' + unmapped.join());
    });

    check('real dice proportions (owner 2026-12-24: solid dice, no long skinny one): d6 cube, both d8s the same regular octahedron, d10 trapezohedron, each about as tall as wide', () => {
        const dims = J(`Object.fromEntries(['golem','mollusk','spineleg','elemental','jelly','drone'].map(k => { const g = _diceGeom(k);
            const ext = [0,1,2].map(m => Math.max(...g.v.map(v => v[m])) - Math.min(...g.v.map(v => v[m])));
            return [k, { ext, faces: g.f.length, verts: g.v.length }]; }))`);
        same(dims.golem.faces, 6, 'golem d6 faces'); same(dims.mollusk.faces, 10, 'mollusk d10 faces'); same(dims.drone.faces, 12, 'drone d12 faces'); same(dims.spineleg.faces, 8, 'spine d8 faces');
        same(dims.elemental.faces, 8, 'elemental d8 faces'); same(dims.jelly.faces, 10, 'd10 faces');
        for (const k of Object.keys(dims)) { const e = dims[k].ext;
            ok(Math.max(...e) / Math.min(...e) < 1.12, k + ' is long/skinny: ' + e.join('x')); }
        same(dims.spineleg.ext.join(), dims.elemental.ext.join(), 'both d8s identical proportions');
        ok(/view3dThree\(\)/.test(rd('js/dicecore.js')) && /function view3dThree\(\) \{ return _view3dLoad\(VIEW3D_FILES\[0\]\); \}/.test(rd('js/view3d.js')) && /WebGLRenderer/.test(rd('js/dicecore.js')), 'die is drawn by the game Three.js');
        ok(!/1\.55|orbiting shards/.test(rd('js/dicecore.js')), 'stretched crystal / shards are gone');
    });

    console.log('\nTHE TUNING SWAP (edit outside battle)');
    check('the slot weights a face the die has; signature/COIL/double/surge and foreign faces are refused', () => {
        same(run(`diceCoreSwapOk('mollusk', 'block')`), true, 'weight BLOCK');
        same(run(`diceCoreSwapOk('mollusk', 'shell')`), false, 'not the signature');
        same(run(`diceCoreSwapOk('spineleg', 'double')`), false, 'not DOUBLE DAMAGE');
        same(run(`diceCoreSwapOk('elemental', 'surge')`), false, 'not SURGE');
        same(run(`diceCoreSwapOk('jelly', 'coil')`), false, 'not COIL');
        same(run(`diceCoreSwapOk('jelly', 'block', 'cautious')`), false, 'not a face its CAUTIOUS die has');
        same(run(`diceCoreSwapOk('jelly', 'wobble', 'tank')`), true, 'TANK jelly can weight WOBBLE');
        same(run(`diceCoreSwapOk('mollusk', 'steady', 'balanced')`), false, 'not its own slot face');
    });
    check('setting a swap changes exactly the tuning slot; clearing restores the die as born', () => {
        const out = J(`(function(){ const a = { evolved: 'igloo', element: 'ice', playStyle: 'tank' }; const before = diceCoreOf(a).faces;
            diceCoreSetSwap(a, 'power'); const after = diceCoreOf(a).faces;
            diceCoreSetSwap(a, null); const cleared = diceCoreOf(a).faces;
            return { before, after, cleared, swap: a.diceCoreSwap || null }; })()`);
        same(out.after.filter(x => x === 'power').length, 2, 'POWER weighted to two');
        same(out.after.filter(x => x === 'block').length, 2, 'its soft flex BRACE slot traded (tank golem d6)');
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
    check('battle wiring: rolls in cardbattle, dice picture on roster + battle plate, no ticks', () => {
        ok(/_cbDiceRound/.test(rd('js/cardbattle.js')) && /diceScheduledRound/.test(rd('js/cardbattle.js')), 'scheduled rolls wired');
        ok(!/diceChipButton/.test(rd('js/commandcenter.js')) && /cc-dicebtn/.test(rd('js/commandcenter.js')) && !/sb-dice/.test(rd('js/party.js')) && /ui-dice/.test(rd('js/unitinfo.js')) && /cf-dice/.test(rd('js/cardfan.js')), 'no dice icon on command-center roster cards; creature view + battle roster/mini squad only, item slots free');
        ok(/function _diceIcon/.test(rd('js/dicecore.js')) && /_diceIcon\(cv\.getContext/.test(rd('js/dicecore.js')), 'solid per-family dice icon (d6 cube / d8 octahedron / d10 trapezohedron), not a flat glyph');
        ok(/diceChipButton/.test(rd('js/cardfan.js')), 'battle plate die');
        ok(!/diceTick|cf-dticks|diceUpgradesReady/.test(rd('js/cardbattle.js') + rd('js/circuitcards.js') + rd('js/cardfan.js') + rd('js/dicecore.js') + rd('game.html')), 'creature Instinct ticks gone (the owner, 2026-12-25: the 2 energy upgrade replaces them)');
        ok(/DICE_ENERGY_ART_ON = false/.test(rd('js/dicecore.js')) && /diceEnergyArt/.test(rd('js/dicecore.js')), 'salvaged energy art hidden in dice UI, helper/art preserved');
        ok(!/a miss/.test(rd('js/dicecore.js')), 'STEADY/COIL never called a miss');
        ok(!/AUTO-SELECT|diceAutoUpgrade|DICE_AUTO|dc-auto/.test(rd('js/dicecore.js') + rd('js/cardbattle.js') + rd('game.html')), 'no auto-select anywhere (owner: behavior is just the type of dice you get)');
        ok(/diceTraitBadge/.test(rd('js/unitinfo.js')) && /ui-trait/.test(rd('js/unitinfo.js')), 'trait word+glyph under the name on the creature card');
        ok(/diceTraitBadge\(f, "cf-trait", true\)/.test(rd('js/cardfan.js')) && /\.cf-trait \{ position: absolute; left:/.test(rd('game.html')), 'trait glyph bottom-left on the battle mini-roster, die bottom-right');
        ok(/diceLiveLabel\(a\)/.test(rd('js/cardbattle.js')) && /diceLiveColor\(a\)/.test(rd('js/cardbattle.js')), 'battle pin: ability only, category-coloured');
        ok(/dc-behavior/.test(rd('js/dicecore.js')) && /LOCKED IN BATTLE/.test(rd('js/dicecore.js')) && /dc-tabs/.test(rd('js/dicecore.js')) && /dc-cat/.test(rd('js/dicecore.js')), 'behavior selector at top (outside battle), category-left rows, stacked copy tabs');
    });

    console.log('\\nTHE BATTLE SLICE');
    check('scheduled rounds: first live round 3 (end of round 2), then every two turns', () => {
        const out = J(`[1,2,3,4,5,6,7].map(r => diceScheduledRound(r))`);
        same(out.join(), 'false,false,true,false,true,false,true', 'roll rounds');
    });
    check('AN UPGRADE turns one face into the colour picked: STEADY first, then FUMBLE, then one of the colour it has most of; never its unique face or COIL; the species\' own face of that colour; gone with the battle', () => {
        const out = J(`(function(){ diceBattleBegin(3); const n = (u, c) => diceFacesOf(u).filter(f => diceCategoryOf(f, diceCoreOf(u).family) === c).length;
            const a = { evolved: 'hammerslug', element: 'core', role: 'brawler', playStyle: 'balanced' }, r = { evolved: 'quillstone', element: 'fire', role: 'brawler', playStyle: 'aggressive' }, t = { evolved: 'igloo', element: 'ice', role: 'camper', playStyle: 'tank' };
            const o = {}; o.opts = diceUpgradeOptions(a).map(x => x.id + ':' + x.from + '>' + x.face); const a0 = n(a, 'aggression'); diceUpgradeApply(a, 'aggression'); o.a = [diceFacesOf(a).includes('steady'), n(a, 'aggression') - a0, diceFacesOf(a).length];
            o.r = diceUpgradeOptions(r).find(x => x.id === 'escape').from; o.t = diceUpgradeOptions(t).find(x => x.id === 'aggression').from;
            let k = 0; while (diceUpgradeApply(t, 'aggression') && k < 20) k++; o.full = [k, diceFacesOf(t).join(), diceUpgradeOptions(t).some(x => x.id === 'aggression')];
            diceBattleEnd(); o.after = diceFacesOf(a).includes('steady'); return o; })()`);
        same(out.opts.join(), 'aggression:steady>venombite,escape:steady>retract,movement:steady>shedshell,brace:steady>block', 'the four builds of a BALANCED HAMMER SLUG');
        same(out.a.join(), 'false,1,10', 'STEADY gone, one more AGGRESSION, still ten faces'); same(out.r, 'fumble', 'a RECKLESS die: FUMBLE goes first'); same(out.t, 'block', 'a TANK golem: one of its BLOCKs');
        same(out.full.join('|'), '3|power,power,power,power,coil,anchor|false', 'every face but COIL and ANCHOR can be turned, then no more'); same(out.after, true, 'the battle over: the die as born');
    });
    check('bonus rolls stack uncapped beside the scheduled face and can land COIL; multipliers multiply', () => {
        const out = J(`(function(){ diceBattleBegin(3);
            const a = { evolved: 'quillstone', element: 'fire', role: 'brawler', playStyle: 'aggressive' };
            const faces = diceFacesOf(a); const at = face => () => (faces.indexOf(face) + 0.5) / faces.length;
            diceRoll(a, false, at('pierce')); diceBonusRoll(a, at('coil')); diceBonusRoll(a, at('double'));
            const live = diceLiveFaces(a).map(f => f.face), mult = diceDamageMult(a);
            diceBattleRound(4); const expired = diceLiveFaces(a).length;
            diceBattleEnd(); return { live, mult, expired }; })()`);
        same(out.live.join(), 'pierce,coil,double', 'three faces live together');
        same(out.mult, 1.5 * 2, 'regular multipliers stack');
        same(out.expired, 0, 'base faces last 1 round');
    });
    check('CHARGE/COIL-mage grant matching-colour energy through the hook; COIL-tech clears recharge', () => {
        const out = J(`(function(){ diceBattleBegin(3); const got = []; let tech = 0;
            diceBattleHooks({ energy: (u, n) => got.push(u.element + ':' + n), tech: () => tech++ });
            const mage = { evolved: 'thunderhead', element: 'electric', role: 'sniper' };
            const faces = diceFacesOf(mage); const at = face => () => (faces.indexOf(face) + 0.5) / faces.length;
            diceRoll(mage, false, at('charge')); diceBonusRoll(mage, at('coil'));
            const techU = { evolved: 'jellyram', element: 'water', role: 'camper' };
            const tf = diceFacesOf(techU); diceRoll(techU, false, () => (tf.indexOf('coil') + 0.5) / tf.length);
            diceBattleEnd(); return { got, tech }; })()`);
        same(out.got.join(), 'electric:1,electric:1', 'CHARGE (elemental BRACE) +1 and COIL-mage +1, its colour');
        same(out.tech, 1, 'COIL-technician recharge hook');
    });

    check('roll cards work in round 1 (a bonus face, before any scheduled roll)', () => {
        same(J(`(function(){ diceBattleBegin(1); const a = { evolved: 'quillstone', element: 'fire', role: 'brawler', playStyle: 'aggressive' }; diceBonusRoll(a, () => 0.01); const n = diceLiveFaces(a).length; diceBattleEnd(); return n; })()`), 1, 'live at once');
    });
    check('THE COLOUR LINK: the same colour shares; the best number counts, never the product; a drawback is not shared, DOUBLE only as POWER; the same face makes its own stronger once; FUMBLE, COIL, STEADY and the unique face link nobody', () => {
        const out = J(`(function(){ const o = {}, got = []; diceBattleHooks({ energy: (u, n) => got.push(u.element + n) });
            const mk = (evolved, playStyle, role) => ({ evolved, playStyle, role: role || 'brawler', element: 'core', health: 50, maxHealth: 50 });
            const put = (u, face) => { diceStateOf(u).faces = [{ face, until: 3, bonus: false }]; return u; };
            const go = L => { diceBattleBegin(3); L.forEach(([u, f]) => put(u, f)); const k = diceLinkAll(L.map(x => x[0])); const r = { n: k.map(x => x.cat + x.units.length).join(), faces: L.map(x => diceLiveFaces(x[0]).map(f => f.face).join('+')), dealt: L.map(x => +diceDamageMult(x[0]).toFixed(3)), taken: L.map(x => +diceIncomingCut(x[0], null).toFixed(3)), tiles: L.map(x => diceStrideOf(x[0])) }; diceBattleEnd(); return r; };
            const g = () => mk('igloo', 'tank'), m = () => mk('hammerslug', 'tank'), s = () => mk('quillstone', 'aggressive'), e = () => mk('embercowl', 'balanced', 'sniper');
            o.brace = go([[g(), 'block'], [m(), 'drawin']]); o.dbl = go([[s(), 'double'], [g(), 'power']]); o.shed = go([[m(), 'shedshell'], [s(), 'stride']]); o.ret = go([[m(), 'retract'], [s(), 'autotomy']]);
            o.same = go([[g(), 'block'], [g(), 'block'], [g(), 'block']]); o.none = [go([[s(), 'fumble'], [g(), 'power']]).n, go([[s(), 'coil'], [g(), 'coil']]).n, go([[m(), 'steady'], [e(), 'steady']]).n, go([[g(), 'anchor'], [m(), 'shell']]).n, go([[g(), 'block'], [s(), 'pierce']]).n];
            got.length = 0; o.en = go([[e(), 'charge'], [g(), 'block']]); o.got = got.slice(); return o; })()`);
        same(JSON.stringify(out.brace), JSON.stringify({ n: 'brace2', faces: ['block+drawin', 'drawin+block'], dealt: [1, 1], taken: [0.7, 0.7], tiles: [0, 0] }), 'BLOCK and DRAW-IN: both block and pull, x0.7 (not x0.6)');
        same(out.dbl.dealt.join(), '2,1.25', 'DOUBLE keeps its x2, its partner gets POWER'); same(out.shed.tiles.join() + '|' + out.shed.taken.join(), '2,2|1.15,1', 'SHED SHELL shares its speed, not its open shell');
        same(out.ret.dealt.join() + '|' + out.ret.taken.join(), '0.5,1|0.55,0.55', 'RETRACT shares its cut, not its weak attacks'); same(out.same.taken.join(), '0.6,0.6,0.6', 'three BLOCKs: each 0.10 deeper, once'); same(out.none.join('|'), '||||', 'nothing to link');
        same(out.got.join(), 'core1', 'a shared CHARGE: +1 energy of its own element to the one it is shared with');
    });
    console.log('\nBEHAVIOR TRAITS = THE PLAY STYLES (owner 2026-12-24)');
    check('survival-face formula layouts exact (owner 2026-12-25): unique+COIL locked normal, species core + behavior flex exactly 2, no mini-ultimate', () => {
        const L = J(`DICE_TRAIT_LAYOUTS`);
        const want = {
            golem: { tank: 'power,block,block,block,coil,anchor', cautious: 'power,block,settle,settle,coil,anchor', reckless: 'power,block,double,fumble,coil,anchor', balanced: 'power,block,steady,block,coil,anchor' },
            spineleg: { tank: 'pierce,pierce,autotomy,stride,moltguard,moltguard,coil,flurry', cautious: 'pierce,pierce,autotomy,stride,autotomy,autotomy,coil,flurry', reckless: 'pierce,pierce,autotomy,stride,double,fumble,coil,flurry', balanced: 'pierce,pierce,autotomy,stride,steady,pierce,coil,flurry' },
            elemental: { tank: 'power,phase,driftfront,charge,charge,charge,coil,burst', cautious: 'power,phase,driftfront,charge,phase,phase,coil,burst', reckless: 'power,phase,driftfront,charge,double,fumble,coil,burst', balanced: 'power,phase,driftfront,charge,steady,phase,coil,burst' },
            mollusk: { tank: 'venombite,retract,shedshell,block,drawin,block,drawin,block,coil,shell', cautious: 'venombite,retract,shedshell,block,drawin,block,retract,retract,coil,shell', reckless: 'venombite,retract,shedshell,block,drawin,block,double,fumble,coil,shell', balanced: 'venombite,retract,shedshell,block,drawin,block,steady,drawin,coil,shell' },
            jelly: { tank: 'stinghit,wobble,wobble,drift,absorb,absorb,absorb,absorb,coil,sting', cautious: 'stinghit,wobble,wobble,drift,absorb,absorb,wobble,wobble,coil,sting', reckless: 'stinghit,wobble,wobble,drift,absorb,absorb,double,fumble,coil,sting', balanced: 'stinghit,wobble,wobble,drift,absorb,absorb,steady,wobble,coil,sting' },
            drone: { tank: 'pierce,power,pierce,evade,stride,stride,overcharge,overcharge,overcharge,overcharge,coil,lockon', cautious: 'pierce,power,pierce,evade,stride,stride,overcharge,overcharge,evade,evade,coil,lockon', reckless: 'pierce,power,pierce,evade,stride,stride,overcharge,overcharge,double,fumble,coil,lockon', balanced: 'pierce,power,pierce,evade,stride,stride,overcharge,overcharge,steady,power,coil,lockon' },
        };
        for (const fam of Object.keys(want)) for (const tr of Object.keys(want[fam])) {
            same(L[fam][tr].join(), want[fam][tr], fam + '/' + tr);
            same(L[fam][tr].filter(x => x === 'coil').length, 1, fam + '/' + tr + ' one COIL');
            if (tr === 'reckless') { same(L[fam][tr].filter(x => x === 'fumble').length, 1, fam + ' reckless exactly one hurtful FUMBLE');
                same(L[fam][tr].filter(x => x === 'double').length, 1, fam + ' reckless DOUBLE'); }
            if (tr === 'balanced') same(L[fam][tr].filter(x => x === 'steady').length, 1, fam + ' balanced exactly one STEADY');
            else same(L[fam][tr].filter(x => x === 'steady').length, 0, fam + '/' + tr + ' no STEADY filler');
            if (tr === 'cautious') ok(!L[fam][tr].includes('double'), fam + ' cautious never DOUBLE');
        }
        const sig = J(`Object.fromEntries(Object.entries(DICE_FAMILIES).map(([k, v]) => [k, v.signature]))`);
        for (const fam of Object.keys(want)) for (const tr of Object.keys(want[fam]))
            ok(L[fam][tr].includes(sig[fam]), fam + '/' + tr + ' unique face kept, normal strength');
        // formula invariants: category counts = core + flex; mollusk MOVEMENT is SHED SHELL, elemental BRACE is CHARGE
        const cats = J(`Object.fromEntries(Object.entries(DICE_TRAIT_LAYOUTS).map(([fam, by]) => [fam, Object.fromEntries(Object.entries(by).map(([tr, faces]) =>
            [tr, faces.reduce((n, f) => (n[diceCategoryOf(f, fam)] = (n[diceCategoryOf(f, fam)] || 0) + 1, n), {})]))]))`);
        same(cats.mollusk.tank.brace, 5, 'tank mollusk: core BRACE 3 + flex 2');
        same(cats.golem.cautious.escape, 2, 'cautious golem buys ESCAPE it was not born with');
        same(cats.drone.reckless.aggression, 5, 'reckless drone: core AGGRESSION 3 + DOUBLE/FUMBLE');
        ok(run(`DICE_TRAIT_LAYOUTS.mollusk.balanced.includes('shedshell')`), 'mollusk MOVEMENT = SHED SHELL');
        ok(run(`DICE_TRAIT_LAYOUTS.elemental.tank.includes('charge') && !DICE_TRAIT_LAYOUTS.elemental.tank.includes('block')`), 'elemental BRACE charges, never blocks');
        same(run(`diceFaceLabel('shedshell')`), 'SHED SHELL', 'battle shows ability only');
        same(run(`diceFaceColor('shedshell', 'mollusk')`), '#62e884', 'movement green trim/colour');
        ok(!/BEDROCK|MANTLE|UPLINK|SIGNATURE ·/.test(rd('js/dicecore.js')), 'no mini-ultimate built; unique face is just another face');
    });
    check('trait source is the play style: defensive->CAUTIOUS, balanced->BALANCED, aggressive->RECKLESS, tank->TANK', () => {
        same(run(`diceTraitOf({ playStyle: 'defensive' })`), 'cautious', 'defensive');
        same(run(`diceTraitOf({ playStyle: 'balanced' })`), 'balanced', 'balanced');
        same(run(`diceTraitOf({ playStyle: 'aggressive' })`), 'reckless', 'aggressive');
        same(run(`diceTraitOf({ playStyle: 'tank' })`), 'tank', 'tank');
        same(run(`diceTraitOf({ personality: 'cautious' })`), 'cautious', 'personality fallback');
        same(run(`diceTraitOf({})`), 'balanced', 'unset is balanced');
        same(run(`DICE_TRAITS[diceTraitOf({ playStyle: 'tank' })].label`), 'TANK', 'label');
    });
    check('TANK BRACE roll gains energy, CAUTIOUS BRACE does not', () => {
        const out = J(`(function(){ diceBattleBegin(3); const got = []; diceBattleHooks({ energy: (u, n) => got.push(u.element + ':' + n) });
            for (const ps of ['tank', 'defensive']) { const u = { evolved: 'hammerslug', element: 'core', role: 'brawler', playStyle: ps }, f = diceFacesOf(u); diceRoll(u, false, () => (f.indexOf('block') + 0.5) / f.length); }
            diceBattleEnd(); return got; })()`);
        same(out.join(), 'core:1', 'only TANK BRACE gains energy');
    });
    check('ANCHOR signature: rooted, cannot be displaced (push/knockback/pull refuse while live)', () => {
        const out = J(`(function(){ diceBattleBegin(3);
            const u = { evolved: 'igloo', element: 'ice', role: 'camper', playStyle: 'balanced', health: 50, maxHealth: 50, x: 0, y: 0 };
            const f = diceFacesOf(u); const face = diceRoll(u, false, () => (f.indexOf('anchor') + 0.5) / f.length);
            const anchored = diceAnchored(u), kb = applyKnockback(u, { x: -1, y: 0 }, 0.28), pull = vortexPullImmune(u);
            diceBattleRound(4); const expired = diceAnchored(u);
            diceBattleEnd(); return { face, anchored, kb, pull, expired, vx: u.kbVX || 0 }; })()`);
        same(out.face, 'anchor', 'rolled ANCHOR'); same(out.anchored, true, 'anchored live');
        same(out.kb, false, 'knockback refused'); same(out.pull, true, 'pull immune'); same(out.vx, 0, 'not moved');
        same(out.expired, false, 'anchor lasts the round');
        ok(/diceAnchored\(t\)/.test(rd('js/cardbattle.js')), 'battle push refuses anchored');
    });
    check('LOCK-ON signature: PHASE/WOBBLE avoidance does not apply, +15 accuracy provisional', () => {
        const out = J(`(function(){ diceBattleBegin(3);
            const u = { evolved: 'divepod', element: 'water', role: 'camper', playStyle: 'balanced', health: 50, maxHealth: 50, x: 0, y: 0 };
            const f = diceFacesOf(u); const face = diceRoll(u, false, () => (f.indexOf('lockon') + 0.5) / f.length);
            const t = { evolved: 'jellyram', element: 'core', role: 'brawler', playStyle: 'balanced', health: 50, maxHealth: 50, x: 1, y: 0 };
            const tf = diceFacesOf(t); diceRoll(t, false, () => (tf.indexOf('wobble') + 0.5) / tf.length);
            const cutLocked = diceIncomingCut(t, u), cutPlain = diceIncomingCut(t, null);
            diceBattleEnd(); return { face, locked: true, cutLocked, cutPlain, acc: DICE_LOCKON_ACC }; })()`);
        same(out.face, 'lockon', 'rolled LOCK-ON'); same(out.cutLocked, 1, 'WOBBLE bypassed');
        same(out.cutPlain, 0.8, 'WOBBLE cuts without lock-on'); same(out.acc, 0.15, '+15 accuracy provisional');
        ok(/diceLockOn\(source\)/.test(rd('js/helpers.js')) && /diceLockOn\(u\)/.test(rd('js/cardbattle.js')), 'lock-on wired phase + accuracy');
    });
    console.log('\nTEMPER IS A CARD (owner 2026-12-24: "Temper was supposed to be a card")');
    check('no TEMPER upgrade; TEMPER card in Series 2 pack only, MODIFY, cost 1 provisional', () => {
        ok(!run(`DICE_BUILDS.some(o => o.id === 'temper')`), 'TEMPER still an upgrade');
        const c = J(`(function(){ const C = CARD_CHANCE.temper; return { name: C.name, cost: C.cost, dice: !!C.dice, type: tacticType('temper'),
            p1: equipPackTactics(EQUIP_PACK).some(x => x.id === 'tactic:temper'), p2: equipPackTactics(EQUIP_PACK2).some(x => x.id === 'tactic:temper') }; })()`);
        same(c.name, 'TEMPER', 'card name'); same(c.cost, 1, 'cost 1 (provisional)'); same(c.dice, true, 'dice-effect card');
        same(c.type, 'modify', 'MODIFY type'); same(c.p1, false, 'not in pack 1'); same(c.p2, true, 'in Series 2 (pack 2)');
        ok(/C\.temper/.test(rd('js/circuitcards.js')), 'robots can play it if in deck');
    });
    check('TEMPER card: POWER stronger, duplicates stack, STEADY->POWER, FUMBLE toward neutral, no face gains POWER, guard cuts deeper, expires', () => {
        const out = J(`(function(){ diceBattleBegin(3);
            const mk = (style) => ({ evolved: 'igloo', element: 'ice', role: 'brawler', playStyle: style });
            const a = mk('aggressive'), af = diceFacesOf(a), at = (f, face) => () => (f.indexOf(face) + 0.5) / f.length;
            diceRoll(a, false, at(af, 'power')); const m0 = diceDamageMult(a);
            const r1 = diceTemperApply(a), m1 = diceDamageMult(a);
            const r2 = diceTemperApply(a), m2 = diceDamageMult(a);
            const b = mk('balanced'), bf = diceFacesOf(b); diceRoll(b, false, at(bf, 'steady'));
            const rb = diceTemperApply(b), mb = diceDamageMult(b), bl = diceLiveLabel(b);
            const c = mk('aggressive'), cf = diceFacesOf(c); diceRoll(c, false, at(cf, 'fumble'));
            const rc = diceTemperApply(c), mc = diceDamageMult(c); diceTemperApply(c); const mc2 = diceDamageMult(c);
            const d = mk('tank'); const rd2 = diceTemperApply(d), md = diceDamageMult(d);
            const e = { evolved: 'hammerslug', element: 'core', role: 'brawler', playStyle: 'tank' }, ef = diceFacesOf(e);
            diceRoll(e, false, at(ef, 'block')); const cut0 = diceIncomingCut(e); const re = diceTemperApply(e), cut1 = diceIncomingCut(e);
            diceBattleRound(4); const expired = diceDamageMult(a);
            diceBattleEnd(); return { m0, m1, m2, r1, r2, rb, mb, bl, rc, mc, mc2, rd2, md, cut0, cut1, re, expired }; })()`);
        same(out.m0, 1.25, 'POWER x1.25'); same(out.m1, 1.5, 'TEMPER: stronger POWER x1.5'); same(out.m2, 1.75, 'duplicate stacks +0.25');
        same(out.rb.face, 'power', 'STEADY becomes POWER'); same(out.mb, 1.5, '...tempered POWER'); ok(/POWER TEMPERED/.test(out.bl), 'label says TEMPERED');
        same(out.mc, 1, 'hurtful FUMBLE x0.75 + TEMPER = x1.0'); same(out.mc2, 1.25, 'second copy x1.25; recoil unchanged');
        same(out.rd2.gained, true, 'no live face gains POWER'); same(out.md, 1.25, 'gained POWER x1.25');
        same(out.cut0, 0.7, 'BLOCK cut'); same(out.cut1, 0.6, 'tempered BLOCK cuts deeper');
        same(out.expired, 1, 'temper lasts the round only');
    });
    check('hurtful FUMBLE recoil (owner+expert 2026-12-24): x0.75, 10% max HP once a round, floor 1 HP, TEMPER does not shrink it', () => {
        const out = J(`(function(){ diceBattleBegin(3);
            const u = { evolved: 'quillstone', element: 'fire', role: 'brawler', playStyle: 'aggressive', health: 100, maxHealth: 100, x: 0, y: 0 };
            const f = diceFacesOf(u); diceRoll(u, false, () => (f.indexOf('fumble') + 0.5) / f.length);
            const mult = diceDamageMult(u), r1 = diceFumbleRecoil(u), hp1 = u.health, r2 = diceFumbleRecoil(u);
            const v = { evolved: 'quillstone', element: 'fire', role: 'brawler', playStyle: 'aggressive', health: 5, maxHealth: 100, x: 0, y: 0 };
            diceRoll(v, false, () => (f.indexOf('fumble') + 0.5) / f.length); diceTemperApply(v);
            const vm = diceDamageMult(v), rv = diceFumbleRecoil(v), vhp = v.health;
            const w = { evolved: 'quillstone', element: 'fire', role: 'brawler', playStyle: 'aggressive', health: 100, maxHealth: 100, x: 0, y: 0 };
            const rw = diceFumbleRecoil(w);   // no live FUMBLE / no attack: no recoil
            diceBattleEnd(); return { mult, r1, hp1, r2, vm, rv, vhp, rw, whp: w.health }; })()`);
        same(out.mult, 0.75, 'FUMBLE x0.75'); same(out.r1, 10, 'recoil 10% max HP'); same(out.hp1, 90, 'hp after');
        same(out.r2, 0, 'once a round'); same(out.vm, 1, 'TEMPER x1.0'); same(out.rv, 4, 'recoil floors at 1 HP, TEMPER unchanged');
        same(out.vhp, 1, 'never self-KO'); same(out.rw, 0, 'no live face no recoil'); same(out.whp, 100, 'untouched');
        ok(/diceFumbleRecoil\(source\)/.test(rd('js/helpers.js')), 'recoil wired into applyDamage (attacking)');
    });
    console.log(failures ? `\n${failures} FAILING\n` : '\nall passing\n');
    failLoudExit(failures);
})().catch(failLoudCatch);
