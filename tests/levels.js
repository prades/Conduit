// LEVELS AND STATS — one system for every unit (the followers, and a robot's forms, which are followers of the red side).
//
// THE REPORTED CASE: "There needs to be a level and stats system like in
// Pokémon for all entities. All followers have a base stat modified by their
// personalities, then the predators and clones should have a similar system and
// they should have the level and type of npc visible next to their health
// bars." — "This will replace the current combat system."
//
// Asked: XP from kills; cap 100, since build 2026-11-17gj 10 with the base stats at the cap (the owner, 2026-12-05); a death costs some XP (since 2026-11-01 none). js/levels.js.
//
// REMOVED 2026-12-12 (the checks, after the things they checked): every creature and the whole clone system went on 2026-12-11 (build 2026-11-17jw; the owner: "Bugs and clones are gone
// in this new game. No predators"; docs/CHANGELOG.md). With them went this suite's checks of the arena's creature level (creatureLevel) and the recruit's tie to it (RECRUIT_BEHIND), a
// creature made at the arena's level, a creature's armour by class, a creature set past the cap, "stronger creatures are worth more" by class, the three CLONES checks, the clone's label and
// the clone's save. Re-pointed at what is there now: the recruit's level (LEVEL_START), a unit's numbers × its level's factor, armour and the label on a robot's form (tests/testfoe.js
// __foe, js/circuit.js circuitRival), worth by level, and the tag over the health bar of a follower and of a robot's form. Until then those checks printed FAIL unseen: the KEEPING IT block
// threw on makeClone outside a check, the rejection was swallowed and node exited 0. Now an unhandled rejection or uncaught error fails the suite.
//
// THE FIXTURE: the page boots the facility (js/init.js). Its tutorial director puts every follower at TUT.followerLevel on each tick (js/tutorial.js), which
// would hide the level system under test, so the fixture switches that off (TUT.followerLevel = 0). Units that have to stand still stand on open arena floor (__O).
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
// A throw outside a check fails the suite loudly (it was swallowed: process.on('unhandledRejection', () => {}), and node exited 0 with checks unrun).
process.on('unhandledRejection', e => { console.log('\n  FAIL unhandled rejection — ' + (e && e.stack || e)); process.exitCode = 1; });
process.on('uncaughtException', e => { console.log('\n  FAIL uncaught error — ' + (e && e.stack || e)); process.exitCode = 1; process.exit(1); });

let failures = 0;
function check(name, fn) {
    try { fn(); console.log('  ok   ' + name); }
    catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); }
}
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-9);

async function boot(store) {
    const sb = makeBrowserSandbox(store || {});
    const context = vm.createContext(sb); vm.runInContext(FOE, context);
    for (const rel of scriptOrder()) {
        try { vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), context, { filename: rel }); } catch (e) { console.log('  (load ' + rel + ': ' + e.message + ')'); }
    }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = src => vm.runInContext(src, context);
    run(`gameState.running = true; facilityBlackoutSet(false); TUT.followerLevel = 0;   // (the tutorial's levelling is off: the level system itself is under test)
         globalThis.__O = { x: 30, y: 50 };   // open arena floor: x 26..48 at y 49..52 (js/facilitymap.js)
         player.x = player.targetX = player.visualX = __O.x + 4; player.y = player.targetY = player.visualY = __O.y + 1; player.fpPath = null; render();`);
    return run;
}

(async () => {
    const run = await boot();
    // A follower of a personality, placed (dx, dy from the arena's origin) and held still.
    const FOL = (pers, dx, dy) => `(function(){ spawnFollowerAtCrystal('fire'); const f = followers[followers.length - 1];
        f.returningToCrystal = false; f.x = __O.x + ${dx}; f.y = __O.y + ${dy}; f.moveSpeed = 0; f._fpPath = null;
        ${pers ? `f.personality = '${pers}'; f.stats = applyPersonality('${pers}'); f.role = assignRole(f.stats); initFollowerLevel(f);` : ''}
        return f; })()`;

    console.log('\nTHE CURVE');
    check('×0.75 at level 5, ×1 at level 10 (the cap, the base); total XP to a level is its cube', () => {
        ok(near(run('levelFactor(5)'), 0.75) && near(run('levelFactor(10)'), 1) && near(run('levelFactor(2)'), 0.6), 'levelFactor');
        same(run('xpForLevel(10)'), 1000, 'xp for 10'); same(run('levelFromXp(1000)'), 10, 'level at 1000'); same(run('levelFromXp(999)'), 9, 'level at 999');
        same(run('levelFromXp(1e12)'), 10, 'the cap');
    });

    console.log('\nFOLLOWERS (base stats × personality, then the level)');
    check('THE ASK: a new follower is level 5 with its personality\'s stats at three quarters (×0.75: the base is the level-10 numbers since build 2026-11-17gj; they were its stats exactly), its max health a quarter up on that', () => {
        const r = run(`(function(){ const f = ${FOL('aggressive', 2, 0)};
            return { lv: f.level, xp: f.xp, st: f.stats, base: applyPersonality('aggressive'), hp: f.maxHealth, pw: f.power }; })()`);
        same(r.lv, 5, 'level'); same(r.xp, 125, 'xp');
        same(JSON.stringify(r.st), JSON.stringify(run(`levelledStats(${JSON.stringify(r.base)}, 5)`)), 'stats (the base at level 5: ×0.75, rounded, never under 1)'); same(r.st.speed, r.base.speed, 'the speed stat is not levelled');
        same(r.hp, Math.round(r.st.hp * run('FOLLOWER_HP_MULT')), 'max health (the hp stat, and a quarter more: FOLLOWER_HP_MULT)'); same(r.pw, r.st.attack, 'power');
    });
    check('THE ASK: gaining levels raises every levelled stat in proportion — but not its walking speed or its role', () => {
        const r = run(`(function(){ const evoFor = evolutionFor; evolutionFor = () => null; try { const f = ${FOL('cunning', 2, 0)}; /* evolving at its level multiplies its stats (x1.25, js/evolution.js), and every element and role has a form: switched off for the check */ const sp = f.moveSpeed, role = f.role, b = Object.assign({}, f.base);
            f.health = 5; const h0 = f.health, m0 = f.maxHealth;
            gainXp(f, xpForLevel(10) - f.xp);
            return { lv: f.level, atk: f.stats.attack, def: f.stats.defense, hp: f.maxHealth, health: f.health, h0, m0, b, sp, sp2: f.moveSpeed, role, role2: f.role, speed: f.stats.speed, evo: f.evolved || null }; } finally { evolutionFor = evoFor; } })()`);
        same(r.evo, null, 'it evolved');
        same(r.lv, 10, 'level');
        same(r.atk, Math.round(r.b.attack * 1), 'attack at 10, the cap (×1: the base, the owner 2026-12-05)');
        same(r.def, Math.round(r.b.defense * 1), 'defense at 10');
        same(r.hp, Math.round(Math.round(r.b.hp * 1) * run('FOLLOWER_HP_MULT')), 'max hp at 10 (x1, and a quarter more: FOLLOWER_HP_MULT)');
        same(r.health, r.h0 + (r.hp - r.m0), 'the new max health is added to its current health');
        same(r.sp2, r.sp, 'walking speed'); same(r.role2, r.role, 'role'); same(r.speed, r.b.speed, 'the speed stat');
    });
    check('a recruit joins at level 5 (LEVEL_START: it came a little behind the arena\'s creatures until they went, 2026-12-11)', () => {
        same(run('recruitLevel()'), run('LEVEL_START'), 'recruitLevel'); same(run('LEVEL_START'), 5, 'LEVEL_START');
        const lv = run(`(function(){ spawnFollowerAtCrystal('fire'); return followers[followers.length - 1].level; })()`);
        same(lv, run('recruitLevel()'), 'a recruit made at the Crystal');
    });
    check('it stops at level 10, the cap (the owner, 2026-12-05; 100 until build 2026-11-17gj), and a saved follower above it comes back at it', () => {
        same(run(`(function(){ const f = ${FOL('', 2, 0)}; gainXp(f, 1e12); return f.level; })()`), 10, 'level');
        same(run('LEVEL_CAP'), 10, 'LEVEL_CAP'); same(run('LEVEL_BASE'), 10, 'LEVEL_BASE: the base stats are the stats at the cap'); same(run('levelFactor(10)'), 1, 'levelFactor at the cap');
        ok(Math.abs(run('levelFactor(5)') - 0.75) < 1e-9, 'a recruit at 5: ×0.75, got ' + run('levelFactor(5)'));
        const r = run(`(function(){ const f = ${FOL('', 2, 0)}; initFollowerLevel(f, { level: 25, xp: 20000 }); return { lv: f.level, xp: f.xp, max: xpProgress(f).max, txt: xpText(xpProgress(f)) }; })()`);
        same(r.lv, 10, 'a level-25 save'); same(r.xp, 20000, 'its XP kept'); same(r.max + ':' + r.txt, 'true:MAX LEVEL', 'read as maxed');
    });

    console.log('\nA ROBOT\'S FORM (a follower of the red side: tests/testfoe.js __foe)');
    check('its numbers are its base numbers (its level-10 numbers) × its level\'s factor, as a follower\'s', () => {
        const r = run(`(function(){ const p = __foe(__O.x, __O.y, { level: 7, exact: true, armour: true }); p.dead = true;
            return { lv: p.level, hp: p.maxHealth, pw: p.power, atk: p.stats.attack, base: p.base, team: p.team }; })()`);
        same(r.team, 'red', 'the red side'); same(r.lv, 7, 'the level it was given');
        same(r.atk, Math.max(1, Math.round(r.base.attack * run('levelFactor(7)'))), 'attack'); same(r.pw, r.atk, 'power');
        same(r.hp, Math.round(Math.max(1, Math.round(r.base.hp * run('levelFactor(7)'))) * run('FOLLOWER_HP_MULT')), 'health');
    });

    console.log('\nDEFENSE (every unit now)');
    check('a level-5 follower against a level-5 bite: the same ×0.625 it always took (its defense 10 at the base is 7.5 at level 5, and the bite\'s reference scales with it)', () => {
        const r = run(`(function(){ const f = ${FOL('', 2, 0)}; f.stats.defense = 10 * levelFactor(5); const p = __foe(__O.x, __O.y, { exact: true }); p.level = 5; p.dead = true;
            return defenseMult(f, p); })()`);
        ok(near(r, 10 / 16), 'mult ' + r);
    });
    check('a higher-level attacker punches through more of it', () => {
        const r = run(`(function(){ const f = ${FOL('', 2, 0)}; f.stats.defense = 10; const a = { level: 5 }, b = { level: 40 }; return [defenseMult(f, a), defenseMult(f, b)]; })()`);
        ok(r[1] > r[0], 'level 40 ' + r[1] + ' vs level 5 ' + r[0]);
    });
    check('an enemy\'s armour cuts your damage too (a robot\'s form with its DEF)', () => {
        const r = run(`(function(){ const p = __foe(__O.x, __O.y, { exact: true, armour: true }); p.dead = false; p.health = p.maxHealth = 1e6;
            const f = ${FOL('', 2, 0)}; const h0 = p.health; applyDamage(p, 100, f); const took = h0 - p.health; p.dead = true; return { took, mult: defenseMult(p, f) }; })()`);
        ok(r.mult < 1 && Math.abs(r.took - 100 * r.mult) < 1.5, JSON.stringify(r));
    });

    console.log('\nXP FROM KILLS');
    const KILL = (cls, setup) => run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k] = [];
        const killer = ${FOL('', 0, 0)}, ally = ${FOL('', 1, 1)}, far = ${FOL('', 15, 0)};
        const p = __foe(__O.x + 0.5, __O.y + 0.5, { exact: true }); p.update = () => {};
        p.lastAttacker = killer; ${setup || ''}
        const x0 = [killer.xp, ally.xp, far.xp]; p.health = 0; p.dead = true; render();
        return { worth: killXp(p), lv: p.level, k: killer.xp - x0[0], a: ally.xp - x0[1], f: far.xp - x0[2] }; })()`);
    check('THE ASK: the killer gets 60% and the ally fighting beside it 40%; one far away nothing (one outside the squad: a follower holding a room)', () => {
        const r = KILL('scout', 'far.post = "arena";');
        ok(near(r.k, r.worth * 0.6, 1e-6) && near(r.a, r.worth * 0.4, 1e-6) && r.f === 0, JSON.stringify(r));
        same(r.worth, Math.round(run('XP_YIELD.scout') * r.lv / 5), 'a scout is worth its yield × level / 5');
    });
    check('…alone, the killer gets it all', () => {
        const r = KILL('scout', 'ally.x = __O.x + 15; ally.post = "arena"; far.post = "arena";');
        ok(near(r.k, r.worth, 1e-6), JSON.stringify(r));
    });
    check('THE SQUAD SHARES (asked: "the experience is shared throughout the squad"): a kill by a member of the squad of three feeds the rest of it wherever they are: the killer 60%, the ally beside it and the one far away share the rest', () => {
        const r = KILL('scout');
        ok(near(r.k, r.worth * 0.6, 1e-6) && near(r.a, r.worth * 0.2, 1e-6) && near(r.f, r.worth * 0.2, 1e-6), JSON.stringify(r));
    });
    check('…a kill by you (your gun) feeds the whole squad wherever they are (half of it, shared); a follower outside the squad, far away, gets none of it', () => {
        const all = KILL('scout', 'p.lastAttacker = player;'), out = KILL('scout', 'p.lastAttacker = player; far.post = "arena";');
        ok(near(all.k, all.worth * 0.5 / 3, 1e-6) && near(all.a, all.worth * 0.5 / 3, 1e-6) && near(all.f, all.worth * 0.5 / 3, 1e-6), JSON.stringify(all));
        ok(out.f === 0 && near(out.k + out.a, out.worth * 0.5, 1e-6), JSON.stringify(out));
    });
    check('…a kill by a follower outside the squad (holding a room) is shared only with those near it, as before', () => {
        const r = KILL('scout', 'killer.post = "arena";');
        ok(near(r.k, r.worth * 0.6, 1e-6) && near(r.a, r.worth * 0.4, 1e-6) && r.f === 0, JSON.stringify(r));
    });
    check('…a kill with no unit\'s last blow (your gun, an effect) goes to the units near it (half of it)', () => {
        const r = KILL('scout', 'p.lastAttacker = { x: __O.x, y: __O.y - 2 };');
        ok(r.k > 0 && near(r.k + r.a, r.worth * 0.5, 1e-6), JSON.stringify(r));
    });
    check('a higher-level enemy is worth more (its yield × level / 5; the yield by a creature\'s class went with the creatures)', () => {
        const lo = KILL('scout', 'p.level = 5;'), hi = KILL('scout', 'p.level = 10;');
        ok(hi.worth > lo.worth && hi.worth === lo.worth * 2, JSON.stringify([lo.worth, hi.worth]));
    });
    check('enough kills level a follower up, and it says so', () => {
        const r = run(`(function(){ const f = ${FOL('', 2, 0)}; const n0 = floatingTexts.length; gainXp(f, xpForLevel(6) - f.xp + 1);
            return { lv: f.level, said: floatingTexts.slice(n0).some(t => /LEVEL 6/.test(t.text)) }; })()`);
        ok(r.lv === 6 && r.said, JSON.stringify(r));
    });

    console.log('\nDYING');
    check('THE ASK (the owner, 2026-11-01): a follower that dies comes back with its level, ALL its XP and its HP stat, as it fell (it lost a quarter of its progress and one HP stat)', () => {
        const r = run(`(function(){ actors = actors.filter(a => !a.isFollower); followers.length = 0;
            const f = ${FOL('', 2, 0)}; gainXp(f, xpForLevel(12) - f.xp + 400); const lv = f.level, xp = f.xp, baseHp = f.base.hp;
            f.health = 0; f.dead = true;
            for (let i = 0; i < 400 && !followers.some(x => !x.dead); i++) { gameState.running = true; crystal.health = crystal.maxHealth; render(); }
            const g = followers.find(x => !x.dead);
            return g ? { lv, xp, lv2: g.level, xp2: g.xp, baseHp, baseHp2: g.base.hp } : null; })()`);
        ok(r, 'it never came back');
        same(r.lv2, r.lv, 'level after dying');
        same(r.xp2, r.xp, 'xp after dying');
        same(r.baseHp2, r.baseHp, 'the HP stat wore down');
    });

    console.log('\nXP PROGRESS (the bars and the cards: js/levels.js xpProgress, js/draw.js drawXpBar)');
    // ASKED: "they will not evolve. I need to see the progress. Add a progress experience bar or something so I know what's going on." A recruit needs 875 XP to reach level 10 and the XP was only a line on the INFO page.
    const XP = (lv, into, extra) => run(`(function(){ const f = ${FOL('', 2, 0)}; f.level = ${lv}; f.xp = xpForLevel(${lv}) + ${into}; ${extra || ''} const p = xpProgress(f); f.dead = true; return p; })()`);
    check('xpProgress: how far through its level a unit is (into of ask), what is left, and for a follower that has not evolved how far it is from evolving (the recruit level to level 8: energy cards, build 2026-11-09s)', () => {
        const a = XP(5, 0), b = XP(6, 85), c = XP(7, 100);
        same(a.into, 0, 'a recruit has no XP in its level'); same(a.ask, 91, 'level 5 asks 216 - 125'); same(a.frac, 0, 'frac'); same(a.toNext, 91, 'to next'); same(a.evo.level, 8, 'it evolves at 8'); same(a.evo.levels, 3, 'three levels to go'); same(a.evo.toGo, 387, '512 - 125'); same(a.evo.frac, 0, 'no way along'); same(a.evo.next, false, 'not on its next level');
        same(b.into, 85, 'level 6 with 85'); same(b.ask, 127, '343 - 216'); ok(near(b.frac, 85 / 127), 'frac'); same(b.toNext, 42, 'to next'); same(b.evo.levels, 2, 'two levels'); same(b.evo.toGo, 211, '512 - 301'); ok(near(b.evo.frac, (301 - 125) / 387), 'along the way from level 5 to 8');
        same(c.evo.levels, 1, 'one level to go: the last before it evolves'); same(c.evo.toGo, 512 - (343 + 100), '69');
    });
    check('…an evolved follower has no evolution to wait for; a follower re-rolled to another element evolves on its next level-up, whatever its level; the top level is a full bar; something with no level has nothing', () => {
        const ev = XP(9, 50, "f.evolved = 'seeper';"), rr = XP(6, 100, 'f._evoOnLevelUp = true;'), top = run(`(function(){ const f = ${FOL('', 2, 0)}; f.level = LEVEL_CAP; f.xp = xpForLevel(LEVEL_CAP); const p = xpProgress(f); f.dead = true; return p; })()`);
        same(ev.evo, null, 'an evolved follower'); same(ev.into, 50, 'but it still levels'); same(rr.evo.next, true, 're-rolled: its next level'); same(rr.evo.level, 7, 'the next level'); same(rr.evo.levels, 1, 'one level'); same(rr.evo.toGo, rr.toNext, 'the XP it still needs for it'); ok(near(rr.evo.frac, rr.frac), 'the same bar as its level');
        same(top.max, true, 'the top level'); same(top.frac, 1, 'a full bar'); same(top.evo.toGo, 0, 'one that has not evolved by then is due now');
        same(run('xpProgress(null)'), null, 'nobody'); same(run('xpProgress({})'), null, 'no level'); same(run('xpProgress({ level: 5, xp: 125 }).evo'), null, 'a unit that is not a follower does not evolve');
    });
    check('…the words the cards say: the XP in this level, and what evolving still takes', () => {
        const t = (lv, into, extra) => run(`(function(){ const f = ${FOL('', 2, 0)}; f.level = ${lv}; f.xp = xpForLevel(${lv}) + ${into}; ${extra || ''} const p = xpProgress(f); f.dead = true; return [xpText(p), xpEvoText(p)]; })()`);
        same(t(6, 100).join(' | '), '100 / 127 XP | EVOLVES AT LV 8 · 2 LEVELS · 196 XP TO GO', 'level 6'); same(t(7, 85).join(' | '), '85 / 169 XP | EVOLVES AT LV 8 · 1 LEVEL · 84 XP TO GO', 'level 7: one level');
        same(t(6, 100, 'f._evoOnLevelUp = true;')[1], 'EVOLVES ON ITS NEXT LEVEL · ' + (run('xpForLevel(7)') - run('xpForLevel(6)') - 100) + ' XP TO GO', 're-rolled'); same(t(9, 0, "f.evolved = 'seeper';")[1], '', 'evolved: nothing to say'); same(run('xpText(null) + xpEvoText(null)'), '', 'nobody');
    });
    check('the bar in the world: a slab under each follower\'s health bar (3 px), as long as its level is done, and a follower about to evolve breathes lighter; an empty one draws no fill', () => {
        const r = run(`(function(){ const ops = [], g = { fillStyle: '', beginPath() { ops.push(['b']); }, moveTo(x, y) { ops.push(['m', x, y]); }, lineTo(x, y) { ops.push(['l', x, y]); }, closePath() {}, fill() { ops.push(['f', this.fillStyle]); } };
            const mk = (lv, into) => { const f = ${FOL('', 2, 0)}; f.level = lv; f.xp = xpForLevel(lv) + into; f.dead = true; return f; }, out = {};
            drawXpBar(100, 50, 28, 3, mk(7, 84.5), g); out.half = ops.filter(o => o[0] === 'f').map(o => o[1]); out.edge = ops.filter(o => o[0] === 'l').map(o => o[1]).slice(-3);   // the fill's own top right corner is the third from the last point
            ops.length = 0; drawXpBar(100, 50, 28, 3, mk(7, 0), g); out.empty = ops.filter(o => o[0] === 'f').map(o => o[1]);
            ops.length = 0; frame = 0; drawXpBar(100, 50, 28, 3, mk(9, 100), g); out.soon0 = ops.filter(o => o[0] === 'f').map(o => o[1]); ops.length = 0; frame = 26; drawXpBar(100, 50, 28, 3, mk(9, 100), g); out.soon1 = ops.filter(o => o[0] === 'f').map(o => o[1]);
            ops.length = 0; drawXpBar(100, 50, 28, 3, null, g); out.nobody = ops.length; out.col = [XP_BAR_COL, XP_BAR_SOON]; return out; })()`);
        same(r.half.join(), '#05070f,' + r.col[0], 'the dark slab, then the fill'); ok(near(r.edge[0], 100 + 2 + 26 * 84.5 / 169, 1e-6), 'the fill\'s edge is half way (115): ' + r.edge); same(r.empty.join(), '#05070f', 'an empty bar has no fill'); same(r.nobody, 0, 'nobody: nothing');
        ok(new Set([r.soon0[1], r.soon1[1]]).size === 2 && [r.soon0[1], r.soon1[1]].includes(r.col[1]), 'a follower one level from evolving breathes: ' + r.soon0 + ' / ' + r.soon1);
    });
    check('…it is drawn over nothing on the map since 2026-12-21 (the owner: "They don\'t really need any sort of bar"): not a follower of yours out of a card battle, not an enemy (a robot\'s form)', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); canvas.width = 1280; canvas.height = 860; const fs = [${FOL('', 3, 1)}, ${FOL('', 4, 1)}]; fs.forEach((f, i) => { f.x = player.x + 1 + i; f.y = player.y + 1; });
            const foe = __foe(crystal.x, crystal.y, { exact: true }); foe.x = player.x - 1; foe.y = player.y - 1; foe.update = () => {};
            const seen = []; const was = drawXpBar; drawXpBar = (x, y, w, h, u) => seen.push(u); try { render(); } finally { drawXpBar = was; }
            const o = { mine: fs.every(f => seen.includes(f)), foe: seen.includes(foe), only: seen.every(u => u.isFollower && u.team === 'green') }; fs.forEach(f => f.dead = true); foe.dead = true; return o; })()`);
        same(r.mine, false, 'a follower on the map has none'); same(r.foe, false, 'an enemy has none'); same(r.only, true, 'only followers');
    });

    console.log('\nTHE LABEL');
    check('THE ASK: a follower of yours on the map says its name alone (the owner, 2026-12-21: "maybe just something that says their name": its class unevolved, no level); a robot\'s form "Lv n <ITS FORM>" (an ant\'s and a clone\'s went with them, 2026-12-11)', () => {
        const r = run(`(function(){ const f = ${FOL('aggressive', 2, 0)}; const p = __foe(__O.x, __O.y, { form: 'quillstone', level: 4, exact: true }); p.dead = true;
            const said = []; const keep = drawPlate; drawPlate = (t, col, x, y, chip) => { if (!chip) said.push(t); return true; };
            try { drawUnitTag(f, 0, 0, ctx); drawUnitTag(p, 0, 0, ctx); } finally { drawPlate = keep; }
            return { said, p: p.level, name: EVOLUTIONS.quillstone.name, role: roleLabel(f.role) }; })()`);
        same(r.said[0], r.role, 'follower');
        same(r.said[1], 'Lv 4 ' + r.name, 'a robot\'s form');
    });
    check('it is drawn over every unit: a follower\'s (no health bar under it on the map since 2026-12-21) and over a robot\'s form\'s health bar', () => {
        const src = fs.readFileSync(path.join(ROOT, 'js/draw.js'), 'utf8');
        ok(/drawHealthBar\(px-14, py-76[^\n]*\n[^\n]*\n[^\n]*\n\s*if \(!_bare && !_bvHud && typeof drawUnitTag === "function"\) drawUnitTag\(actor, px, py - /.test(src), 'not called with the health bar (js/draw.js _drawVirus)');
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); canvas.width = 1280; canvas.height = 860; const f = ${FOL('', 3, 1)}; f.x = player.x + 1; f.y = player.y + 1;
            const foe = __foe(player.x - 1, player.y - 1, { exact: true }); foe.update = () => {};
            // (an enemy that near starts the battle view, which hides every tag on purpose: its health on the roster, js/battleview.js battleHidesUnitHud; held off for this one frame)
            const tags = [], bars = []; const wt = drawUnitTag, wb = drawHealthBar, wh = battleHidesUnitHud;
            drawUnitTag = function (u) { tags.push(u); return wt.apply(this, arguments); }; drawHealthBar = function () { bars.push(arguments[7]); return wb.apply(this, arguments); }; battleHidesUnitHud = () => false;
            try { render(); } finally { drawUnitTag = wt; drawHealthBar = wb; battleHidesUnitHud = wh; }
            const o = { mine: tags.includes(f), foe: tags.includes(foe), foeBars: bars.filter(b => b === false).length, myBars: bars.filter(b => b === true).length }; f.dead = true; foe.dead = true; return o; })()`);
        same(r.mine, true, 'a follower has its tag'); same(r.foe, true, 'a robot\'s form has its tag'); ok(r.foeBars >= 1, 'an enemy\'s health bar drawn: ' + r.foeBars); same(r.myBars, 0, 'no follower\'s health bar on the map');
    });
    check('A FOLLOWER ON THE MAP SHOWS ONLY ITS NAME (the owner, 2026-12-21: "The followers should not have ultimate bars that charge up on the world map [...] maybe just something that says their name"): no health, XP or Ultimate bar, no blinking ▲; its own name, else its form\'s; in a card battle its bars as before', () => {
        const r = run(`(function(){ actors = actors.filter(a => !(!!a && !!a.isRival)); canvas.width = 1280; canvas.height = 860; const f = ${FOL('', 1, 1)}; f.x = player.x + 1; f.y = player.y + 1; f.evolved = 'quillstone'; f.ultimateCharge = 100;
            const o = {}; const wt = drawPlate, wb = drawHealthBar, wx = drawXpBar, wh = battleHidesUnitHud, wf = ctx.fillText, wc = cardBattleActive, wu = followerUltimate; followerUltimate = a => a && a.evolved ? FORM_ULTIMATES[a.evolved] || {} : null;   /* (its Ultimate open, whatever its energy: the ▲ is asked of both) */
            const shot = () => { const p = [], b = [], x = [], t = []; drawPlate = function (s, col, cx, y, chip) { if (!chip) p.push(s); return wt.apply(this, arguments); }; drawHealthBar = function () { b.push(arguments[7]); return wb.apply(this, arguments); }; drawXpBar = function (a1, a2, a3, a4, u) { x.push(u === f); return wx.apply(this, arguments); };
                ctx.fillText = function (s) { t.push(String(s)); return wf.apply(this, arguments); }; battleHidesUnitHud = () => false;
                try { _drawVirus(f, 300, 300, ctx); } finally { drawPlate = wt; drawHealthBar = wb; drawXpBar = wx; ctx.fillText = wf; battleHidesUnitHud = wh; }
                return { plates: p, bars: b.length, xp: x.length, up: t.includes('\u25b2') }; };
            o.map = shot(); f.nick = 'Sparky'; o.nick = shot(); delete f.nick; f.evolved = null; o.egg = shot();
            f.evolved = 'quillstone'; cardBattleActive = () => true; try { o.battle = shot(); } finally { cardBattleActive = wc; }
            followerUltimate = wu; o.name = EVOLUTIONS.quillstone.name; o.role = roleLabel(f.role); f.dead = true; return o; })()`);
        same(r.map.bars + ',' + r.map.xp + ',' + r.map.up, '0,0,false', 'on the map: no health bar, no XP bar, no ▲ (its Ultimate full)');
        same(r.map.plates.join('|'), r.name, 'its form\'s name, no level');
        same(r.nick.plates.join('|'), 'SPARKY', 'its own name');
        same(r.egg.plates.join('|'), r.role, 'unevolved: its class');
        ok(r.battle.bars >= 1 && r.battle.xp >= 1 && r.battle.up, 'in a card battle its bars as before: ' + JSON.stringify(r.battle));
    });

    console.log('\nKEEPING IT (the facility\'s save, js/facilitysave.js)');
    {
        const store = {};
        const a = await boot(store);
        a(`(function(){ spawnFollowerAtCrystal('fire'); const f = followers[followers.length - 1]; gainXp(f, xpForLevel(14) - f.xp + 50);
            globalThis.__want = { uid: f.uid, f: [f.level, f.xp] }; facilitySaveWrite(); })()`);
        const want = a('__want');
        const b = await boot(store);
        check('levels and XP survive a refresh — followers', () => {
            const got = b(`(function(){ const f = followers.find(x => x.uid === ${want.uid}); return f ? [f.level, f.xp] : null; })()`);
            same(JSON.stringify(got), JSON.stringify(want.f), 'follower');
        });
    }

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures || process.exitCode ? 1 : 0);
})().catch(e => { console.log('\n  FAIL the suite threw — ' + (e && e.stack || e)); process.exit(1); });
