// EACH CLASS'S OWN STAGE AFTER THE TUTORIAL, AND ITS LOOP PLAYED THROUGH (docs/TUTORIAL.md, "The class stages"; js/tutorial.js TUT_CLASS_STAGES, and the class code that reports what the player did).
// ASKED (the brief, step 9): "Integrate each class into its tutorial progression and test the full loops." "Each class should have its own tutorial stage after the initial tutorial."
//   THE STAGES      the class's gear first (its station's perk, as before), then its loop: the Gunslinger's cameras, a flare and a hunt; the Technomancer's is its gear alone; the Mutator's clone, an upgrade and a serum
//                   (build 2026-11-17at: every personal weapon but the Gunslinger's machine gun went, and with them the Technomancer's punches and arcs and the Mutator's lash; no step has a training creature now)
//   THE FULL LOOPS  each stage played through with the game's own functions (the stations, the Clone Bay, the serum hood), from the class picker to the closing line
//   THE SAVE        the stage is kept by its step's number; a game saved before the steps went is read through the old lists (facilitySaveCStep, js/facilitysave.js)
// 2026-12-12, MOVED TO THE HEXAGON FLOOR (the owner, asked whether to move the suites still set up on the old ground floor: "Now"; docs/OPEN-QUESTIONS.md, "The capsule", item 3): from the
// switch until then this suite ran on the old floor, the way back; it runs on the tests' own game now, the hexagon floor ('?tutorial=skip'), its set-ups on the floor's rooms and areas. What
// only the old floor had is retired where it was checked, each with a dated note; a check that changed for the floor says so where it is.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`facilityBlackoutSet(false); gameState.running = true; crystal.health = crystal.maxHealth = 1e7; _fp.items = _fp.items.filter(i => !(i.fp === 'prop' && i.kind === 'sentry'));   // (no sentries; a Crystal that cannot fall)
        if (typeof facilitySpawnTick === 'function') facilitySpawnTick = () => {};   // (no arena spawner: the only creatures are the ones a check makes)
        globalThis.__frames = n => { for (let i = 0; i < n; i++) render(); };
        globalThis.__clear = () => { actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isNeutralRecruit); for (const f of followers) { f.x = crystal.x - 30; f.y = crystal.y; f.stance = 'hold'; f.job = { type: 'move', target: { x: f.x, y: f.y } }; }
            respawnQueue.length = 0; floatingTexts.length = 0; followerProjectiles.length = 0; playerAttackMode = false; gunHold = null; playerLockTarget = null; player.attackCooldown = 0; health = PLAYER_HITS; player.invuln = 0; player.fpPath = null; };
        // the tutorial is over and the class is chosen (through the picker's own classChoose): the stage begins
        globalThis.__stage = cls => { __clear(); invReset(); playerClassKey = null; classPerks = new Set(); weaponReset(); technoReset(); serumReset(); for (const id of Object.keys(_fp.relays)) _fp.relays[id].online = false; _fp.channel = null;
            const S = _fp.tut.script; S.step = TUT_STEPS.length; S.doneAt = 1; S.said = { complete: true }; S.cstep = 0; S.tally = {}; S.ck0 = undefined; S.cr0 = undefined; S.cstrayFor = undefined; classPickerOpen = false;
            player.x = player.targetX = player.visualX = crystal.x - 2; player.y = player.targetY = player.visualY = crystal.y + 5; classChoose(cls, true); __frames(2); return S; };
        globalThis.__at = s => { player.x = player.targetX = player.visualX = s.bb[2] + 0.9; player.y = player.targetY = player.visualY = (s.bb[1] + s.bb[3]) / 2; player.fpPath = null; };
        globalThis.__st = kind => _fp.stations.find(s => s.kind === kind);
        globalThis.__plate = () => { facilityDrawObjective(); const c = objectiveCurrent(); return c ? c.title : ''; };   // (the objective's title: what the quest box shows at the top, js/questbox.js; the plate it was is hidden)
        globalThis.__saidLine = (re) => dialogueLines().some(l => re.test(l.text));   // (the Crystal's lines in the dialogue box, js/dialogue.js)`);

    group('THE STAGES: after the tutorial, once a class is chosen, the class\'s own objectives (its gear first, then its loop)');
    check('every class has a stage; its first step is its gear (TUT_CLASS_STEP, as before); every step says what to do and how; the Gambler\'s has 3 steps (its hunt went with the creatures, 2026-12-11), the Technomancer\'s 1, its gear (its relay step went in build 2026-11-07qq: the junction turns every relay on; its punch and its arc with the gauntlet, build 2026-11-17at), the Mutator\'s 2 (its lash went in 2026-11-17at, its clone and its upgrade with the clones, 2026-12-11); no step asks for a training creature', () => {
        const r = J(`(function(){ const o = {}; for (const c of CLASS_ORDER) { const st = TUT_CLASS_STAGES[c]; playerClassKey = c; o[c] = { n: st.length, first: st[0] === TUT_CLASS_STEP, ids: st.map(s => s.id).join(), stray: st.filter(s => s.stray).map(s => s.id).join(), words: st.every(s => s.title && s.text().length > 20 && s.hint().length > 20 && typeof s.done === 'function') }; } playerClassKey = null; return o; })()`);
        same(Object.keys(r).join(), 'gunslinger,technomancer,mutator', 'the stages'); for (const c of Object.keys(r)) { same(r[c].first, true, c + ': the gear first'); same(r[c].words, true, c + ': a step without its words'); same(r[c].stray, '', c + ': a step that asks for a training creature'); }
        same(r.gunslinger.ids, 'perk,cctv,flare', 'the Gambler\'s'); same(r.technomancer.ids, 'perk', 'the Technomancer\'s'); same(r.mutator.ids, 'perk,serum', 'the Mutator\'s');
    });
    check('every step after the gear fits a page: its words and its hint wrap to three lines or fewer at 34 characters a line (the dialogue box on an iPad held upright, js/dialogue.js; the quest box is wider)', () => {
        const r = J(`(function(){ const out = []; for (const c of CLASS_ORDER) { playerClassKey = c; for (const st of TUT_CLASS_STAGES[c].slice(1)) { const t = uiWrap(st.text(), 34).length, h = uiWrap(st.hint(), 34).length; if (t > 3 || h > 3) out.push(c + ':' + st.id + ' ' + t + '/' + h); } } playerClassKey = null; return out; })()`);
        same(r.join(', '), '', 'too long for the plate (lines of words / hint)');
    });
    check('nothing is counted before the stage: not during the tutorial, not before a class is chosen; the stage begins when the class is chosen (its kills and relays count from there)', () => {
        const r = J(`(function(){ const S = _fp.tut.script, keep = [S.step, S.doneAt]; const o = {}; __clear(); invReset(); playerClassKey = null; S.tally = {}; S.step = 2; tutTally('flare'); o.during = tutCount('flare');
            S.step = TUT_STEPS.length; tutTally('flare'); o.noClass = tutCount('flare'); S.ck0 = undefined; S.doneAt = 1; __frames(2); o.noStage = S.ck0 === undefined;
            const S2 = __stage('gunslinger'); o.begun = [S2.ck0 === lifetimeKills, S2.cr0, S2.cstep]; tutTally('flare'); o.counted = tutCount('flare'); return o; })()`);
        same(r.during, 0, 'counted during the tutorial'); same(r.noClass, 0, 'counted with no class'); same(r.noStage, true, 'the stage began with no class'); same(r.counted, 1, 'counted once a class is chosen');   /* (the stage's start, where its counts begin, retired 2026-12-12: on the hexagon floor the class stages wait, paused (js/tutorial.js tutClassStage; tests/hexfloor.js)) */
    });
    // (Retired 2026-12-12, the move to the hexagon floor: the objective counting the stage's steps in the class's name ("GAMBLER · 1/3 · GET YOUR GEAR"), the step done said and the closing line.
    // On the hexagon floor the class stages wait, paused, kept as far as they got (the owner, 2026-12-12: they move to a lab in The Underground; js/tutorial.js tutClassStage; tests/hexfloor.js), so
    // nothing counts the steps; they ran only on the old floor, the capsule's.)
    // (Retired 2026-12-12, the move to the hexagon floor: THE FULL LOOPS, each class's stage played through (the Gambler's locker, CCTV and flare; the Technomancer's mech; the Mutator's coat
    // walk through the old floor's rooms and its serum), each closing with its stage's closing line. On the hexagon floor the stages wait, paused (above), and the Armory's locker, the Security
    // Room's console and the coat's trail of rooms are the old floor's. The Mutator's coat on the floor is checked in tests/hexfloor.js, the mech bay in tests/classswitch.js.)

    group('THE TRAINING CREATURE, THE COUNTS, THE SAVE');
    check('what is counted: a flare lit, a serum splashed (a clone grown and an upgrade bought till the clones went, 2026-12-11), each by the code that does it; no strike and no arc is (the lash and the gauntlet went in build 2026-11-17at), and a round from the machine gun counts nothing', () => {
        const r = J(`(function(){ const S = __stage('gunslinger'), o = {}; classGrant('machinegun'); weaponEquip('machinegun'); playerAmmo = PLAYER_AMMO_MAX; __frames(2);
            const e = __foe(player.x + 2, player.y, { level: 3, exact: true }); e.update = () => {}; e.health = e.maxHealth = 1e6; playerAttackMode = true;
            const t0 = JSON.stringify(S.tally), a0 = playerAmmo; o.shot = firePlayerShot(e); __frames(20); o.round = [a0 - playerAmmo, e.health < e.maxHealth, JSON.stringify(S.tally) === t0]; e.dead = true; __frames(1);
            invUse('flare'); o.flare = tutCount('flare');
            __stage('mutator'); invAdd('healing_serum', 1); invUse('healing_serum'); o.serum = tutCount('serum'); o.keys = Object.keys(S.tally).sort().join(); return o; })()`);
        same(r.shot, true, 'the round was not fired'); same(r.round.join(), '1,true,true', 'the round: one spent, it hit, and nothing was counted for it');
        same([r.flare, r.serum].join(), '1,1', 'a flare, a serum'); same(r.keys, 'serum', 'what the Mutator\'s stage counted');
        for (const [f, k] of [['js/serum.js', 'tutTally("serum")'], ['js/facilitytutorial.js', 'tutTally("flare")']]) ok(rd(f).includes(k), f + ' does not count ' + k);
        for (const f of ['js/technomancer.js', 'js/weapons.js', 'js/input.js', 'js/gunfire.js'])   /* (js/mutator.js too, till it went, 2026-12-11) */ ok(!/tutTally\((w \?|"(arc|lash|gauntlet|punch|strike)")/.test(rd(f)), f + ' still counts a strike or an arc');
    });
    check('the save keeps the stage: the step it is on, what it has counted and where its counts began; a reload puts the player back there', () => {
        const r = J(`(function(){ const S = __stage('mutator'); classGrant('labcoat'); __frames(2); S.cstep = 1; S.ck0 = lifetimeKills; S.cr0 = -1; __frames(2); tutTally('potion', 2); const d = JSON.parse(JSON.stringify(facilitySaveCollect()));   /* (the step and the count's start set by hand: on the hexagon floor the stage waits, paused, and does not step on by itself, 2026-12-12) */
            const o = { saved: [d.script.cstep, d.script.tally.potion, Number.isFinite(d.script.ck0), d.script.cr0, d.script.cv] }; S.cstep = 0; S.tally = {}; S.ck0 = undefined; S.cr0 = undefined;
            facilitySaveApply(d); o.back = [_fp.tut.script.cstep, tutCount('potion'), _fp.tut.script.cr0, playerClassKey]; return o; })()`);
        same(r.saved.join(), '1,2,true,-1,3', 'saved (cv 3: the steps as they are now)'); same(r.back.join(), '1,2,-1,mutator', 'restored');   /* (the plate after the reload retired 2026-12-12: the stages paused on the hexagon floor) */
    });
    check('a game saved before the steps went (no cv) is read through the old lists (facilitySaveCStep): a Technomancer past its gear has finished its stage (old 0,1,2,3 are 0,1,1,1); a Mutator anywhere from its clone to its serum is at the serum, one past it has finished (old 1,2,3,4,5 are 1,1,1,1,2); a Gambler at its hunt has finished (the clones and the creatures went, 2026-12-11); a save of 2026-11-17at (cv 2) by its own list; the stages put away are read the same way; a save of now (cv 3) is read as it is', () => {
        const r = J(`(function(){ const o = {}, map = (c, ns, old) => ns.map(n => facilitySaveCStep(c, n, old)).join();
            o.t = map('technomancer', [0, 1, 2, 3], true); o.m = map('mutator', [0, 1, 2, 3, 4, 5], true); o.g = map('gunslinger', [0, 1, 2, 3, 4], true);
            o.now = [map('technomancer', [0, 1], false), map('mutator', [0, 1, 2], false), map('gunslinger', [0, 1, 2, 3], false)].join(' '); o.v2 = [map('mutator', [0, 1, 2, 3, 4], 2), map('gunslinger', [0, 1, 2, 3, 4], 2), map('technomancer', [0, 1], 2)].join(' ');
            o.odd = [facilitySaveCStep('mutator', -3, true), facilitySaveCStep('mutator', undefined, true), facilitySaveCStep('mutator', 99, true), facilitySaveCStep('technomancer', 99, true)].join();
            // through a save: a Mutator at its serum by the old count (step 4 of 5), a Technomancer put away at its arc (2 of 3) and a Gunslinger put away at its flare (2)
            const S = __stage('mutator'); classGrant('labcoat'); __frames(2); const d = JSON.parse(JSON.stringify(facilitySaveCollect())); d.script.cstages = { technomancer: { cstep: 2, tally: {}, kills: 0, relays: 0 }, gunslinger: { cstep: 2, tally: {}, kills: 0, relays: 0 } };
            const old = JSON.parse(JSON.stringify(d)); delete old.script.cv; old.script.cstep = 4; facilitySaveApply(old); const A = _fp.tut.script; o.old = [A.cstep, A.cstages.technomancer.cstep, A.cstages.gunslinger.cstep]; o.oldPlate = __plate(); o.oldT = tutClassProgress('technomancer').join('/');
            const lash = JSON.parse(JSON.stringify(old)); lash.script.cstep = 3; facilitySaveApply(lash); o.lash = _fp.tut.script.cstep;
            const now = JSON.parse(JSON.stringify(d)); now.script.cstep = 1; now.script.cstages.technomancer.cstep = 1; facilitySaveApply(now); const B = _fp.tut.script; o.cv = [now.script.cv, B.cstep, B.cstages.technomancer.cstep, B.cstages.gunslinger.cstep]; o.nowPlate = __plate(); return o; })()`);
        same(r.t, '0,1,1,1', 'the Technomancer\'s old steps'); same(r.m, '0,1,1,1,1,2', 'the Mutator\'s old steps'); same(r.g, '0,1,2,3,3', 'the Gambler\'s (its hunt gone)'); same(r.v2, '0,1,1,1,2 0,1,2,3,3 0,1', 'a save of cv 2');
        same(r.now, '0,1 0,1,2 0,1,2,3', 'a save of now was read through the old lists'); same(r.odd, '0,0,2,1', 'a step that is no number, or past the end');
        same(r.old.join(), '1,1,2', 'the old save: the Mutator at its serum, the Technomancer finished, the Gambler where it was'); same(r.oldT, '1/1', 'the Technomancer\'s objectives from the old save');   /* (the plates from the saves retired 2026-12-12: the stages paused on the hexagon floor) */
        same(r.lash, 1, 'an old save at the lash'); same(r.cv.join(), '3,1,1,2', 'a save of now');
    });
    check('the director runs the stage (js/tutorial.js), and the class code reports to it; the game index says the stage follows the tutorial', () => {
        const t = rd('js/tutorial.js'); ok(/if \(S\.doneAt && playerClassKey\) tutClassTick\(\);/.test(t), 'the director does not run the stage');
        ok(/class's own stage|CLASS'S OWN STAGE|its own stage/i.test(rd('game.html')), 'the index does not mention the class stage');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
