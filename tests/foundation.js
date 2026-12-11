// THE FOUNDATION: the facility is the whole game (ASKED: "we need to get rid of the old systems, like the build feature, the different zones, and the nests, and the batteries, and the turrets. The shield
// generators, all of that stuff from the old system needs to go away, including the tunnel. We need to completely make this game our foundation.")
//   NOTHING OF THE OLD STRIP GAME IS LEFT: not its files, not its names, not its page chrome, not its saves.
//   THE PAGE BOOTS THE FACILITY: the squad of three in the Crystal Chamber, every element online, the one save key.
//   THE NEW RULES: a kill counts and pays XP (the crystals and DNA a creature paid on the spot went with the creatures on 2026-12-11, the owner: "Bugs and clones are gone in this new game");
//   a recruit is made at LEVEL_START; a follower's ultimate works within its reach, not a zone; fire bombs stop at the facility's walls; the settings are kept under the facility's own keys.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { FOE } = require('./testfoe.js');
process.on('unhandledRejection', () => {});
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

// The files and the names of the old systems: none may exist or be mentioned by the game's code.
const OLD_FILES = ['zones', 'world', 'waves', 'wavedata', 'power', 'kits', 'kitui', 'buildmenu', 'modules', 'camp', 'raids', 'nightraids', 'breakout', 'formations', 'ultra', 'infest', 'mass', 'clonework', 'codex',
    'labwall', 'wallunit', 'autoplay', 'squads', 'ui', 'dev', 'rng', 'save', 'shieldcells', 'broods', 'nethud', 'indexart', 'predator_randomizer'].map(f => 'js/' + f + '.js');
const OLD_NAMES = ['spawnPredatorForZone', 'generateSegment', 'ensureWorldTo', 'zonePredators', 'ZONE_LENGTH', 'nightNumber', 'activeDayZones', 'getZoneIndex', 'nextZoneToTake', 'applyZoneDifficulty', 'predatorLevelFor',
    'savePylons', 'saveNests', 'saveShards', 'saveSession', 'saveGame', 'facilityMode', 'isHomePortal', 'SYNTHETIC_SPECIES', 'maybeApplyEliteDef', 'environmentalHazards', 'spawnHazardsForDay', 'PYLON_KINDS', 'PYLON_BUILD_COST',
    'workerTick', 'awardWorkXp', 'workXpScale', '_modChoices', 'pendingElements', 'ELEMENT_LADDER', 'activatePendingElement', 'MAX_LIVE_PREDATORS', 'buildMode', 'toggleBuild', 'openMidGameShop', 'squadOf', 'rollInfestSettle',
    'hurtEquipmentInRadius', 'fireTurretThrow', 'fireAimTap', 'SUPER_REPAIR', 'CLONE_JOBS', 'canWorkMass', 'cloneJob'];

(async () => {
    const store = {};
    const context = vm.createContext(makeBrowserSandbox(store));
    const loadErrors = [];
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) { loadErrors.push(rel + ': ' + e.message.split('\n')[0]); } }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(FOE);   // (the tests' enemy: a robot's form, tests/testfoe.js)

    group('NOTHING OF THE OLD STRIP GAME IS LEFT');
    check('none of its files exists, and game.html loads no file that does not exist', () => {
        const gone = OLD_FILES.filter(f => fs.existsSync(path.join(ROOT, f))); same(gone.join(), '', 'still on disk');
        const order = scriptOrder(), missing = order.filter(f => !fs.existsSync(path.join(ROOT, f))); same(missing.join(), '', 'loaded but missing');
        const stale = order.filter(f => OLD_FILES.includes(f)); same(stale.join(), '', 'still loaded');
    });
    check('every file in js/ is loaded by the page (no dead file), in the order the page lists', () => {
        const all = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f).sort(), order = scriptOrder();
        const orphans = all.filter(f => !order.includes(f)); same(orphans.join(), '', 'in js/ but not loaded');
        ok(order.length === all.length, order.length + ' loaded, ' + all.length + ' on disk');
    });
    check('no file of the game names a thing of the old systems', () => {
        const hits = [];
        for (const f of scriptOrder().concat(['game.html'])) { const src = rd(f); for (const n of OLD_NAMES) if (new RegExp('(?<![\\w$.])' + n.replace(/\$/g, '\\$') + '(?![\\w$])').test(src)) hits.push(f + ':' + n); }
        same(hits.join(' '), '', 'still named');
    });
    check('the page has no other game to open, no wave line, no build button; the dock has none of the old game\'s buttons (its exact buttons are tests/toolbox.js\'s to check); the room tag is a plate, not a button', () => {
        const H = rd('game.html');
        ok(!/\?classic|CLASSIC GAME|facilityPlayChip/.test(H), 'the classic game is still on the page');
        ok(!/id="waveInfo"|id="btnBuild"|id="btnSquad"|id="padHud"|id="aimRing"/.test(H), 'old chrome is still on the page');
        const dock = H.slice(H.indexOf('id="dockScroll"'), H.indexOf('</div>', H.indexOf('id="dockScroll"')));
        const labels = [...dock.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map(m => m[1].replace(/<i class="top-bang"[^>]*>[^<]*<\/i>/g, '').replace(/<[^>]+>/g, '').trim());   // (QUESTS carries its "!" badge: js/questbox.js)
        ok(labels.length >= 3 && !labels.some(l => /^(BUILD|AUTO|SHOP|CRYSTAL|MODULES|SQUAD|COMMAND)\b/.test(l)), 'the dock has an old game\'s button: ' + labels.join('|'));
        const tag = (H.match(/<div id="zoneInfo"[^>]*>/) || [''])[0]; ok(tag && !/onclick|role="button"/.test(tag), 'the room tag is still a button: ' + tag);
    });
    check('every file evaluates, and the game state is the facility\'s: running, and nothing of nights or zones', () => {
        same(loadErrors.join(' | '), '', 'load errors');
        same(J('Object.keys(gameState)').join(), 'running', 'gameState');
        same(run('typeof world[0].pillar + typeof world[0].nest'), 'undefinedundefined', 'a floor tile carries no pylon or nest fields');
        same(J('[world[0].type, world[0].facility, typeof world[0].room]').join(), 'floor,true,string', 'a floor tile');
    });

    group('THE PAGE BOOTS THE FACILITY');
    check('the facility is up when the files have loaded: the squad of three beside the Crystal in its chamber, every element online, the starting crystals, and no creature out (none since 2026-12-11)', () => {
        const r = J(`(function(){ return { fp: facilityPlay, n: followers.length, room: facilityZoneName(), els: [...unlockedElements].sort().join(), shards: shardCount, start: STARTING_SHARDS, creatures: actors.filter(a => a.team !== 'green' && !a.isFollower && !a.dead).length, near: followers.every(f => Math.hypot(f.x - crystal.x, f.y - crystal.y) < 6) }; })()`);
        same(r.fp, true, 'facilityPlay'); same(r.n, 3, 'the squad'); same(r.room, 'Crystal Chamber', 'the room'); same(r.els, 'core,electric,fire,flux,ice,toxic', 'every element'); same(r.shards, r.start, 'the starting crystals');
        same(r.creatures, 0, 'creatures'); same(r.near, true, 'the squad is at the Crystal');
    });
    check('it writes only its own keys: conduit_fp_*; the save carries the crystals and the kill count, and puts them back', () => {
        run('toggleGfxLow(); togglePerfReadout(); toggleGfxLow(); togglePerfReadout(); shardCount = 137; lifetimeKills = 4; _fp.saveReady = true; facilitySaveWrite();');
        const keys = Object.keys(store); ok(keys.length >= 3, 'nothing was written: ' + keys.join()); same(keys.filter(k => !/^conduit_fp_/.test(k)).join(), '', 'a key that is not the facility\'s');
        ok(keys.includes('conduit_fp_gfx') && keys.includes('conduit_fp_perf') && keys.includes('conduit_fp_save'), 'the keys: ' + keys.join());
        const d = JSON.parse(store.conduit_fp_save); same(d.shards, 137, 'the crystals in the save'); same(d.kills, 4, 'the kills in the save');
        const r = J('(function(){ shardCount = 5; lifetimeKills = 0; facilitySaveApply(JSON.parse(localStorage.getItem("conduit_fp_save"))); return [shardCount, lifetimeKills]; })()'); same(r.join(), '137,4', 'put back');
        run('shardCount = STARTING_SHARDS; lifetimeKills = 0;');
    });

    group('A KILL');
    run('facilityBlackoutSet(false); alertActive = false;');
    check('a robot\'s form a follower kills counts and pays XP to the killer, and no crystals (a creature paid them on the spot till 2026-12-11: what pays shards now is open, docs/OPEN-QUESTIONS.md)', () => {
        const r = J(`(function(){ const f = followers.find(x => !x.dead), c = __foe(crystal.x + 3, crystal.y + 1); const o = { before: shardCount, kills0: lifetimeKills, xp0: f.xp };
            floatingTexts.length = 0; c.lastAttacker = f; applyDamage(c, 1e6, f); render(); render();
            o.after = shardCount; o.dead = c.dead; o.gone = !actors.includes(c); o.xp = f.xp; o.text = floatingTexts.map(t => t.text).join('|'); return o; })()`);
        same(r.after - r.before, 0, 'the crystals'); same(r.dead && r.gone, true, 'dead and swept'); ok(r.xp > r.xp0, 'XP to the killer'); ok(!/◆/.test(r.text), 'it said: ' + r.text);
    });
    check('a recruit is made at LEVEL_START (it was the arena\'s level less RECRUIT_BEHIND, never under LEVEL_START: the same)', () => {
        same(J('recruitLevel() === LEVEL_START'), true, 'recruitLevel');
    });

    group('AN ULTIMATE WORKS WITHIN ITS REACH');
    run(`globalThis.__foes = (f) => { __clearFoes(); const near = __foe(f.x + 4, f.y, { exact: true }), far = __foe(f.x + 40, f.y, { exact: true }); for (const c of [near, far]) { c.shielded = true; c.shieldAmount = 5; c._shieldMax = 5; c.moveSpeed = 0; } return [near, far]; };`);
    check('ULT_REACH is twelve tiles: the Ember Hood\'s METEOR RAIN (VOLCANIC ERUPTION until build 2026-11-15i) goes for the biggest enemy within it (never one out of it). The element Ultimates (the toxic smoke, the flux disorient, the EMP, the blizzard) are gone since build 2026-11-09b, and so are their effects and what only they set', () => {
        const r = J(`(function(){ const f = followers.find(x => !x.dead), o = { reach: ULT_REACH }; let [near, far] = __foes(f); const big = __foe(f.x + 6, f.y + 1, { exact: true }); far.health = far.maxHealth = 1e6; big.health = big.maxHealth = 500; near.health = 10;
            o.pick = ultBiggestFoe(f) === big; o.notFar = ultBiggestFoe(f) !== far; o.erupt = FORM_ULTIMATES.embercowl === ULT_METEOR_RAIN;
            o.gone = ['FOLLOWER_ULTIMATES', 'SMOKE_SCREEN_REACH', 'activeEmpEffect', 'FX_EMP_FRAMES', 'FX_FROST_ALPHA'].filter(k => (function(){ try { return eval('typeof ' + k) !== 'undefined'; } catch (e) { return false; } })());
            actors = actors.filter(a => a !== big); return o; })()`);
        same(r.reach, 12, 'ULT_REACH'); same(r.pick && r.notFar, true, 'the rain\'s target'); same(r.erupt, true, 'the Ember Hood\'s own');
        same(r.gone.join(), '', 'still defined');
        for (const [file, re] of [['js/elements.js', /blizzardField|smokeScreen|empGlow|_empBoost|disorientFF/], ['js/game.js', /smokeScreen|SMOKE_SCREEN/], ['js/npc.js', /_empBoost/], ['js/combat.js', /empGlow/]]) ok(!re.test(rd(file)), file + ' still has ' + re);
    });

    group('FIRE BOMBS STOP AT THE WALLS');
    check('a bomb is blocked where there is no floor (the facility\'s walls and props) up to FIRE_WALL_Z, and flies over a floor tile; the ground burns on floor only', () => {
        const r = J(`(function(){ const t = world.find(x => x.type === 'floor'); let off = null; for (let x = -200; x < 200 && off === null; x++) if (!getTile(x, -200)) off = x;
            return { wallZ: FIRE_WALL_Z, floor: _fireBlocked(t.x, t.y, 0), wall: _fireBlocked(off, -200, 0), high: _fireBlocked(off, -200, FIRE_WALL_Z + 1), lit: igniteFireTile(t.x, t.y, 3), has: fireTiles.has(t.x + ',' + t.y), notLit: igniteFireTile(off, -200, 3), lanes: typeof FIRE_LANE_MIN }; })()`);
        same(r.wallZ, 3, 'FIRE_WALL_Z'); same(r.floor, false, 'a floor tile blocks'); same(r.wall, true, 'no floor: a wall'); same(r.high, false, 'over it'); same(r.lit && r.has, true, 'floor burns'); same(r.notLit, false, 'nothing burns where there is no floor'); same(r.lanes, 'undefined', 'the lane is gone');
        run('fireTiles.clear();');
    });
    check('a fire follower\'s special lobs two bombs at its target, and the fire forms\' move three; the bombs are the only fire that flies (no turret throws one)', () => {
        const r = J(`(function(){ const f = followers.find(x => !x.dead), c = __foe(f.x + 3, f.y, { exact: true }); fireBombs.length = 0; const n = throwFireBombsAt(f, c, 2, 0.16, 10); return { n, bombs: fireBombs.length, src: fireBombs.every(b => b.src === f), nest: fireBombs.some(b => 'nestDmg' in b) }; })()`);
        same(r.n, 2, 'two bombs'); same(r.bombs, 2, 'in flight'); same(r.src, true, 'thrown by the follower'); same(r.nest, false, 'no nest damage on a bomb');
        const src = rd('js/firebombs.js'); ok(!/fireTurretThrow|fireAimTap|FIRE_LANE_|fireOnPylonDestroyed/.test(src), 'the turrets are gone from the fire bombs');
        run('fireBombs.length = 0; __clearFoes();');
    });

    group('WHAT IS KEPT');
    check('the Crystal heals while no alarm is up; a hit on the player costs it one hit and a knockback (no stun)', () => {
        const r = J(`(function(){ const o = {}; crystal.health = 100; alertActive = false; render(); o.healed = crystal.health > 100; alertActive = true; const h = crystal.health; render(); o.notInAlarm = crystal.health === h; alertActive = false;
            health = PLAYER_HITS; player.invuln = 0; const px = player.x; hurtPlayer(4, 0); o.hits = [PLAYER_HITS, health, player.invuln > 0]; o.stun = typeof playerStun; return o; })()`);
        same(r.healed, true, 'heals'); same(r.notInAlarm, true, 'not in an alarm'); same(r.hits[1], r.hits[0] - 1, 'one hit'); same(r.stun, 'undefined', 'no stun');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
