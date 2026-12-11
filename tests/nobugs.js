// NO BUGS, NO CLONES, NO WILD CREATURES (2026-12-11; the owner: "Bugs and clones are gone in this new game. No predators"; "The insect creatures, The ants too, Only insect clones";
// "All of it goes", of the Ant Nest, the queens and the raids; "Now, everywhere"; of the Mutator, "Keep, no clone"; docs/HEXAGON-SWITCH-PLAN.md). The suites that held them are in git history
// (tests/antmoves.js, antraids.js, beetle.js, bugs3d.js, clonecards.js, clones.js, clonesquad.js, nest.js, population.js, prey.js).
//   THE GAME       no creature's code, spawner, raid or boss on the page or in it (Predator, SPECIES, spawnCreature, the spawn tables, BOSS_ENCOUNTERS, RAID, the Ant Nest's ways); after a while of
//                  play on the old floor, on the hexagon floor (?hexfloor), in the 2D game (?engine=2d) and on the website's background (?attract) nothing is in the world but you, yours and a robot's
//                  forms; no clone code (makeClone, the Clone Bay, the DNA splices, the clone cards); the Mutator is still a class with its serum and its laboratory
//   THE MAP        no room, doorway, prop, light or decor of the Ant Nest; the arena's south rubble stays, its hole leading nowhere
//   A FIGHT        is with a robot's form (js/circuit.js): a card battle starts with one and with nothing else
//   OLD SAVES      a game saved with clones (live, waiting, the Mutator's waiting), DNA, a clone's body or capsule, the bosses' and the Nest's records, a spot in the Ant Nest, a follower holding a room
//                  of it and a Mutator at its clone step loads with no error: the clones and the DNA are gone, a follower's body and capsule kept, the player where the game begins, the follower with
//                  the squad again, the Mutator at its serum step
//   THE CODES      "Kylie" and "frommatt" give nothing now and say so; "water" still gives its egg
//   THE TUTORIAL   the old tutorial's DEFEND THE CRYSTAL is cut (the owner, 2026-12-11): its reward paid as POST YOUR FOLLOWERS is done; a game saved at it loads at EVOLVE, paid once
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
process.on('unhandledRejection', () => {});
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
const NEST = /^(nest_(area|t\d|brood|shelf|stream|burrow|deep|larder|down|down_low|choke|cracked|boulder|resin_seal|stream_water|tunnel_up)|antnest_|open_nest|conn_nest|conn_arena_nest|portal_arena_nest|portal_nest_arena|r_nest_down|ledge_nest_shelf|rubble_nest|chest_nest|st_chest_nest)/;
const GONE_FILES = ['js/predator.js', 'js/bugs3d.js', 'js/beetle3d.js', 'js/antraids.js', 'js/nestways.js', 'js/facilityspawn.js', 'js/population.js', 'js/bosses.js', 'js/clone.js', 'view3d/attacks_enemy.js'];
const GONE_NAMES = ['Predator', 'SPECIES', 'PREDATOR_TYPES', 'spawnCreature', 'facilitySpawnCreature', 'facilitySpawnTick', 'SPAWN_TABLES', 'BOSS_ENCOUNTERS', 'bossTick', 'RAID', 'raidTick', 'NEST_WAYS', 'drawBug3D',
    'makeClone', 'cloneMenuOpen', 'CLONE_COSTS', 'CLONE_UPGRADES', 'getDNA', 'addDNA', 'onPredatorDeath', 'DMG_RACE', 'CARD_ART_RACES', 'ABILITY_DEFS', 'FP_NEST_ROOMS', 'mutatorClone', 'partyClone', 'TUT_STRAY'];
function game(search, store) {
    const sb = makeBrowserSandbox({}); if (search) sb.location = Object.assign({}, sb.location, { search });
    if (store) for (const k of Object.keys(store)) sb.localStorage.setItem(k, store[k]);
    const context = vm.createContext(sb), errs = [];
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) { errs.push(rel + ': ' + e.message); } }
    const run = s => vm.runInContext(s, context);
    try { run(FOE); } catch (e) { errs.push('the tests\' enemy: ' + e.message); }
    return { run, J: s => JSON.parse(run('JSON.stringify(' + s + ')')), errs };
}
// a while of play: every unit's step, the facility's tick, the game's own death sweep; anything that is not you, yours or a robot's form, and anything thrown
const PLAY = n => `(function(){ let err = ''; const odd = new Set();
    try { gameState.running = true; for (let i = 0; i < ${n}; i++) { frame++; if (typeof facilityTutorialTick === 'function') facilityTutorialTick(); for (const a of actors.slice()) if (!a.dead) updateNPC(a);
        for (const a of actors) if (a && !a.dead && !(a.isFollower === true) && a !== player) odd.add(String(a.speciesName || a.className || a.type || '?')); } } catch (e) { err = String(e && e.stack || e).slice(0, 300); }
    return { err, odd: [...odd].join() }; })()`;

(async () => {
    group('THE GAME: nothing of the creatures or the clones');
    const old = game('');
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    check('their scripts are gone from the page and the repository, and nothing of theirs is defined', () => {
        same(scriptOrder().filter(f => GONE_FILES.indexOf(f) >= 0).join(), '', 'their scripts on the page');
        for (const f of GONE_FILES) ok(!fs.existsSync(path.join(ROOT, f)), f + ' is still there');
        same(old.J(`${JSON.stringify(GONE_NAMES)}.filter(n => { try { return typeof (0, eval)(n) !== 'undefined'; } catch (e) { return false; } }).join()`), '', 'defined still');
        same(old.errs.join(' | '), '', 'scripts that threw');
        for (const k of ['ant', 'beetle', 'mantis', 'spider', 'scorpion', 'moth']) ok(!fs.existsSync(path.join(ROOT, 'img/catalog/creature-' + k + '-scout.jpg')), 'its catalog picture: ' + k);
        ok(!/creature:|boss:nest|boss:sewer_cistern|THE ANT QUEEN/.test(rd('catalog.html')), 'the catalog lists a creature or a boss');
    });
    check('the Mutator is still a class, with its serum, its laboratory and its six Player cards; no class grows clones and no Player card speaks of one', () => {
        const r = old.J(`({ cls: !!CLASSES.mutator, serum: typeof serumSplash + typeof serumHoodUse, rule: 'clone' in CLASS_RULES, cards: EQUIP_PLAYER_CARDS.filter(c => c[2] === 'mutator').map(c => c[0]).join(),
            text: EQUIP_PLAYER_CARDS.filter(c => c[2] === 'mutator').map(c => equipPlayerKitText('mutator', Object.assign({ el: c[3] }, c[4])) + ' ' + _equipKitShort('mutator', Object.assign({ el: c[3] }, c[4]))).join(' | ') })`);
        same(r.cls, true, 'the class'); same(r.serum, 'functionfunction', 'the serum and the hood'); same(r.rule, false, 'the clone rule');
        same(r.cards, 'ash_surgeon,plague_doctor,spark_geneticist,cryo_geneticist,splicer,core_shaper,herbalist', 'its cards');
        ok(!/CLONE|BITE/.test(r.text), 'a card speaks of a clone or its bites: ' + r.text);
    });
    check('a while of play on the old floor puts nothing in the world but you and yours, and throws nothing', () => {
        old.run('facilityBlackoutSet(false)'); const r = old.J(PLAY(900)); same(r.err, '', 'thrown'); same(r.odd, '', 'in the world');
    });
    for (const [label, q] of [['the hexagon floor (?hexfloor)', '?hexfloor&tutorial=skip'], ['the 2D game (?engine=2d)', '?engine=2d'], ['the website\'s background (?attract)', '?attract'], ['the test chamber (?testchamber)', '?testchamber']]) {
        const g = game(q);
        for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
        check(label + ': the game starts and plays a while, nothing in the world but you, yours and a robot\'s forms', () => {
            same(g.errs.join(' | '), '', 'scripts that threw');
            const r = g.J(PLAY(600)); same(r.err, '', 'thrown'); same(r.odd, '', 'in the world');
        });
    }
    check('the test chamber has no enemy maker (what its enemies are now is the owner\'s: docs/OPEN-QUESTIONS.md)', () => {
        const tc = rd('js/testchamber.js'); ok(!/data-act="enemy"|testChamberEnemy\(|ADD ENEMIES/.test(tc), 'the enemy maker is still in it');
    });

    group('THE MAP: nothing of the Ant Nest');
    check('no room, interior, doorway, prop, chest, light, decor, opening, ramp, rubble or relay of it; the arena\'s south rubble stays, with no doorway behind it', () => {
        const r = old.J(`(function(F, M){ const ids = [], re = ${NEST.toString()};
            for (const k of ['rooms', 'portals', 'solids', 'decor', 'openings', 'connections', 'ramps', 'interiors', 'floors', 'stations', 'pickups', 'rubble', 'ledges']) for (const x of (F[k] || M[k] || [])) { if (!x) continue;
                if ((x.id && re.test(x.id) && !(x.room === 'sewers')) || (x.room && re.test(x.room)) || (Array.isArray(x.rooms) && x.rooms.some(r => re.test(r)))) ids.push(k + ':' + (x.id || x.room)); }
            for (const rl of (M.relays || [])) for (const p of rl.powers || []) if (re.test(p)) ids.push('relay:' + rl.id + '>' + p);
            return { ids: ids.join(), rubble: (F.rubble || M.rubble || []).some(x => x.id === 'rubble_arena_south'), door: (F.portals || []).some(p => p.rubble === 'rubble_arena_south') }; })(_fp.F, FACILITY_MAP)`);
        same(r.ids, '', 'left in the map'); same(r.rubble, true, 'the arena\'s south rubble'); same(r.door, false, 'a doorway behind it');
    });

    group('A FIGHT: only with a robot\'s form');
    check('a card battle may start with a robot\'s form, and with nothing else that is not yours', () => {
        const r = old.J(`(function(){ CARD_BATTLE.force3d = true; CARD_BATTLE.on = true; const f = __foe(player.x + 2, player.y), odd = { team: 'red', health: 10, maxHealth: 10, x: player.x + 1, y: player.y, dead: false };
            const o = { rival: _cbFoeOk(f), odd: _cbFoeOk(odd), enemy: isEnemyUnit(f), oddEnemy: isEnemyUnit(odd) }; __clearFoes(); return o; })()`);
        same(r.rival, true, 'a robot\'s form'); same(r.odd, false, 'anything else of the red side'); same(r.enemy, true, 'a robot\'s form is an enemy unit'); same(r.oddEnemy, true, 'the red side is the enemy\'s');
    });

    group('OLD SAVES: clones, DNA, bosses, the Nest');
    const base = game('');
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    base.run(`facilityBlackoutSet(false); _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; classPickerOpen = false; playerClassKey = 'mutator'; classSeen.add('mutator'); _fp.saveReady = true;
        followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; actors = actors.filter(a => a === player); spawnFollowerAtCrystal('fire'); followers[0].post = 'nest_deep'; followers[0].stance = 'hold';`);
    const saved = base.J('facilitySaveCollect()');
    saved.at = [30, 132];   // (inside the Ant Nest's cavern, 112 tiles south of the arena's south rock: where it was)
    saved.clones = [{ sp: 'mantis', cls: 'tank', level: 10, xp: 0, nm: 'Emotional Support 💚', pr: 1, up: { armor: 2 }, inv: 9 }, { sp: 'ant', cls: 'scout', level: 4, xp: 0, wait: 600 }];
    saved.dna = { ant_scout: 4, beetle_tank: 2 };
    saved.classes = Object.assign({}, saved.classes || {}, { clone: { sp: 'beetle', cls: 'striker', level: 5 } });
    saved.bodies = [{ sp: 'ant', cls: 'tank', level: 5, x: 3, y: 3, up: {}, inv: 4 }, { k: 'f', rec: { element: 'ice', role: 'sniper', level: 6 }, level: 6, x: 4, y: 4 }];
    saved.capsules = [{ kind: 'clone', sp: 'ant', cls: 'scout', level: 3 }, { kind: 'follower', rec: { element: 'fire', role: 'brawler', level: 5 }, level: 5 }];
    saved.bosses = { nest: { state: 'armed', outcome: null, started: 0, defeated: 0 }, sewer_cistern: { state: 'resolved', outcome: 'calm', started: 1, defeated: 0 } };
    saved.nestWays = ['nest_cracked', 'nest_resin_seal']; saved.raid = { nextAt: 100, n: 2 };
    saved.script = Object.assign({}, saved.script, { cv: 2, cstep: 1 });   // (a Mutator at GROW YOUR CLONE, the stages as they were)
    ok((saved.followers || []).some(f => f.post === 'nest_deep'), 'the follower holding the Nest is not in the save');
    const L = game('', { conduit_fp_save: JSON.stringify(saved) });
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    check('the game starts from it with no script thrown, and reads it', () => { same(L.errs.join(' | '), '', 'scripts that threw'); same(L.J('!!facilitySaveLoad()'), true, 'read'); });
    check('every clone is gone (live, waiting, the Mutator\'s waiting one), and every clone\'s body and capsule; a follower\'s body and capsule are kept; no DNA', () => {
        const r = L.J(`({ live: actors.filter(a => a && a.isClone).length, waiting: respawnQueue.filter(e => e && (e.isClone || e.speciesName)).length, bodies: fallenBodies.map(b => b.kind + ':' + (b.rec && b.rec.element)).join(),
            caps: specimenCarried.map(s => s.kind).join(), dna: typeof getDNA, kept: facilitySaveCollect() })`);
        same(r.live, 0, 'live clones'); same(r.waiting, 0, 'clones waiting'); same(r.bodies, 'follower:ice', 'the bodies'); same(r.caps, 'follower', 'the capsules'); same(r.dna, 'undefined', 'the DNA store');
        ok(!('clones' in r.kept) && !('dna' in r.kept) && !('bosses' in r.kept) && !('nestWays' in r.kept), 'the next save still writes them: ' + Object.keys(r.kept).join());
        ok(!(r.kept.classes && 'clone' in r.kept.classes), 'the next save writes a waiting clone');
    });
    check('the player stands where the game begins (its spot in the Nest is no floor now); the follower that held the Nest follows again; the Mutator is at its serum step', () => {
        const r = L.J(`(function(){ const rm = facilityRoomAt(player.x, player.y, _fp.F); return { stand: facilityStandOk(player.x, player.y), room: rm ? rm.id : null, posts: followers.map(f => (f.post || '-') + ':' + f.stance).join(),
            cls: playerClassKey, step: (TUT_CLASS_STAGES.mutator[_fp.tut.script.cstep] || {}).id || 'done' }; })()`);
        same(r.stand, true, 'on floor'); ok(r.room && !NEST.test(r.room), 'in the room ' + r.room); same(r.posts, '-:follow', 'the follower that held the Nest');
        same(r.cls, 'mutator', 'the class'); same(r.step, 'serum', 'the Mutator\'s stage');
    });
    check('the game runs on from it with nothing thrown', () => { const r = L.J(PLAY(300)); same(r.err, '', 'thrown'); same(r.odd, '', 'in the world'); });
    check('a save is read the same however deep its records, and a broken one is left alone', () => {
        const r = L.J(`(function(){ const d = facilitySaveRetired({ v: 1, clones: [{ sp: 'ant' }], dna: { ant_scout: 2 }, bosses: {}, nestWays: [], raid: {}, classes: { clone: { sp: 'ant' }, seen: ['mutator'] }, bodies: [{ sp: 'ant' }, null, { k: 'f', rec: {} }], capsules: [{ kind: 'clone' }, 'x'] });
            return { keys: Object.keys(d).sort().join(), wait: d.classes.clone, bodies: d.bodies.length, caps: d.capsules.length, junk: [facilitySaveRetired(null), facilitySaveRetired('x')].join() }; })()`);
        same(r.keys, 'bodies,capsules,classes,v', 'what is kept'); same(r.wait, null, 'a waiting clone'); same(r.bodies, 1, 'the bodies'); same(r.caps, 0, 'the capsules'); same(r.junk, ',x', 'broken records');
    });

    group('THE CODES AND THE OLD TUTORIAL');
    check('"Kylie" and "frommatt" are still codes and give nothing now, saying so; "water" still gives its egg', () => {
        const r = L.J(`(function(){ gameState.running = true; const n0 = followers.length, a = redeemTry('Kylie'), b = redeemTry(' frommatt '), w = redeemTry('WATER'); return { a: a.ok + ':' + a.why, b: b.ok, w: w.ok, more: followers.length - n0, clone: actors.some(x => x && x.isClone) }; })()`);
        same(r.a, 'false:THIS CODE GIVES NOTHING FOR NOW', 'Kylie'); same(r.b, false, 'frommatt'); same(r.w, true, 'water'); same(r.more, 1, 'followers made'); same(r.clone, false, 'a clone made');
    });
    check('the old tutorial\'s DEFEND THE CRYSTAL is cut (the owner, 2026-12-11): no such step; POST YOUR FOLLOWERS done pays its reward and EVOLVE A FOLLOWER is next (here the reward evolves them at once, in the old game, and the tutorial is over)', () => {
        const g = game(''); g.run('facilityBlackoutSet(false)');
        const r = g.J(`(function(){ const S = _fp.tut.script, pi = TUT_STEPS.findIndex(s => s.id === 'position'); S.step = pi; const xp0 = new Map(followers.map(f => [f, f.xp])), c = followers.filter(f => !f.dead);
            facilityDirectorTick(); const before = S.step; for (let i = 0; i < 2; i++) { c[i].stance = 'hold'; c[i].x = crystal.x + 1; c[i].y = crystal.y + 1; } facilityDirectorTick();
            return { ids: TUT_STEPS.map(s => s.id).join(), before: before === pi, past: S.step > pi, next: TUT_STEPS[pi + 1].id, paid: followers.filter(f => !f.dead).every(f => f.xp - xp0.get(f) >= TUT.reward - 1e-6), gone: [typeof tutAssaultStart, typeof tutAssaultText, 'waves' in TUT, 'countdown' in TUT].join() }; })()`);
        same(r.ids, 'supplies,junction,module,repair,recruit,position,evolve', 'the steps'); same(r.before, true, 'POST passed before two were posted'); same(r.past, true, 'POST not passed'); same(r.next, 'evolve', 'the step after POST');
        same(r.paid, true, 'the reward paid as POST is done'); same(r.gone, 'undefined,undefined,false,false', 'the assault\'s code');
    });
    check('a game saved at DEFEND THE CRYSTAL (its id, or an older save\'s index) loads at EVOLVE A FOLLOWER (or past it, the reward evolving them) with its reward paid then, once; one saved at POST YOUR FOLLOWERS is not paid on loading', () => {
        const b = game(''); b.run(`facilityBlackoutSet(false); _fp.saveReady = true; for (const f of followers) { f.level = 7; f.xp = xpForLevel(7); }`);
        const sv = b.J('facilitySaveCollect()'), xp = sv.followers.map(f => f.xp), mk = sc => JSON.stringify(Object.assign({}, sv, { script: Object.assign({}, sv.script, sc) }));
        const out = {};
        for (const [k, sc] of [['sid', { sid: 'assault' }], ['index', { sid: undefined, step: 5 }], ['post', { sid: 'position' }]]) {
            const g = game('', { conduit_fp_save: mk(sc) });
            out[k] = g.J(`(function(){ const S = _fp.tut.script; const a = { step: (TUT_STEPS[S.step] || {}).id || 'done', xp: followers.map(f => f.xp) }; facilitySaveWrite(); const d = facilitySaveLoad(); a.saved = d.script.sid; return a; })()`);
            out[k].errs = g.errs.join(' | ');
        }
        same(out.sid.errs + out.index.errs + out.post.errs, '', 'scripts that threw');
        ok(out.sid.step === 'evolve' || out.sid.step === 'done', 'saved at its id: the step: ' + out.sid.step); ok(out.sid.xp.length === xp.length && out.sid.xp.every((v, i) => v - xp[i] >= 400 - 1e-6), 'saved at its id: the reward: ' + out.sid.xp + ' from ' + xp); ok(out.sid.saved === 'evolve' || out.sid.saved === 'done', 'written back at EVOLVE or past it, so paid once: ' + out.sid.saved);
        ok(out.index.step === 'evolve' || out.index.step === 'done', 'an older save, by index: the step: ' + out.index.step); ok(out.index.xp.every((v, i) => v - xp[i] >= 400 - 1e-6), 'an older save, by index: the reward');
        same(out.post.step, 'position', 'saved at POST'); ok(out.post.xp.every((v, i) => v === xp[i]), 'saved at POST: nothing paid on loading');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
