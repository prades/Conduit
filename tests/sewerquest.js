// THE SEWER PURIFICATION (docs/SEWER-QUEST.md): the water-sample puzzle (js/puzzles.js), the quest (js/quests.js), the Sewers' brood (js/facilityspawn.js FP_SPAWN_SEWERS), the boss (js/bosses.js).
// ASKED (the "Series 2, Sewers, bosses" brief): a sewer exploration area with a sample puzzle that has "exactly two intended solutions" (a Flux Technician's Telegrab that "actually retrieves the sample", and a
// traversal by the Kinetic Launcher: the user: "launch a fire technician, and it can break away rubble and create a path"); the purification quest's explicit states; "the sewer boss must not have to die for
// the player to complete the purification objective"; saves; "Do not award the module without the required cost or allow the player to collect duplicate rewards".
//   THE PUZZLE     (redone 2026-10-31: three ways, each on its own; route A, Telegrab, went with Telegrab 2026-11-06: two ways) the collapsed tunnel's broken-off floor behind the choke, the vial at its end; route B (the launcher carries the
//                  player over, the vial is taken on foot, the broken edge drops the player back down, a follower sent over waits and drops after); route C (a fire technician drills the choke from the ledge: the floor
//                  joins, the player walks in); the saves; leaving and coming back
//   THE QUEST      the reading at the culvert's doorway, the plate; the brood of toxic ants and their samples (three, no fourth); the bench (nothing before the samples, ANALYSE, BUY ◆300: too poor, bought once,
//                  not twice); the gate (sealed without the module; open for it)
//   THE QUEEN      armed asleep at her post beside the console, passed over by the auto-lock and the squad; a hit wakes her ROOTED (she turns, she does not chase); the leash; the install wakes her and she holds it
//                  (the archive's rules, 2026-10-31): her SPIT while you are close and her BOMB on its own 45 s timer (a still player is hit, a moving one is not), a sleep resetting both, a stun cancelling a wind-up;
//                  her WAVES of toxic nymphs every 30 s and their poison on you; a hit on you cancels no install; FRANTIC once at half her health (the waves stop, she roams, chases, is let go and roams on); the way
//                  in: lure, SLEEP (the potion), install; the cycle, the water clearing, the CALM outcome with her alive at her post, the brood and her nymphs thinned; the DEFEATED outcome; the saves (calm queen
//                  back, dead queen gone, an interrupted encounter re-armed, a mid-cycle countdown kept); the nest row unassigned
// 2026-12-12, THE SWITCH TO THE HEXAGON FLOOR (docs/HEXAGON-SWITCH-PLAN.md §(e)): every address's floor is the hexagon floor now. This suite tests the OLD ground floor (its rooms, doorways,
// relays, old tutorial or old Sewers), so it runs with ?hexfloor=off, the way back that still has it; what it holds is the old floor's, not what players get.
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

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?oldsewers&hexfloor=off')   /* (THE OLD SEWERS, gone from the game since 2026-12-07: THE UNDERGROUND in their place, tests/underground.js; their code is held here with the suites' switch, js/facilitymap.js OLD_SEWERS_ON) */);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} } try { vm.runInContext(FOE, context); } catch (e) {}
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    // A SEEDED Math.random in the sandbox (the owner, 2026-11-07: "Fix them next"): the Queen's checks drew on unseeded randomness and passed or failed at random on the same code; with a seed every run is the same
    run(`Math.random = (function(){ let s = 20261107; return function(){ s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; })();`);
    run(`facilityBlackoutSet(false); gameState.running = true; crystal.health = crystal.maxHealth = 1e7; canvas.width = 1280; canvas.height = 860; innerWidth = 1100; health = 1e6;
        _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; classPickerOpen = false; playerClassKey = 'gunslinger';   // (after the tutorial: the quest shows on the plate)
        globalThis.__site = () => _fp.F.launchSites.find(x => x.id === 'site_sewer_tunnel'); globalThis.__rub = () => _fp.F.rubble.find(x => x.id === 'rubble_sewer_bank'); globalThis.__pk = () => _fp.items.find(i => i.fp === 'pickup' && i.id === 'pk_sewer_sample');
        globalThis.__put = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
        globalThis.__putAside = (m) => { const c = _fpNearestCell((m.bb[0] + m.bb[2]) / 2, m.bb[3] + 3.5); __put(c[0], c[1]); };   // (on the dam, a few tiles south of the console: out of her spit's trigger, in her bomb's reach; west of it is the reservoir since 2026-11-01)
        globalThis.__vialBack = () => { const pk = __pk(), d = _fp.F.pickups.find(p => p.id === 'pk_sewer_sample'); pk.taken = false; pk.x = d.at[0]; pk.y = d.at[1]; pk.depth = pk.x + pk.y; invRemove('sewer_sample', invCount('sewer_sample')); };   // (a test's reset: the vial back where it lay, untaken; the game never does this)
        globalThis.__clearSquad = () => { actors = actors.filter(a => !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; selectedUnits.clear(); };
        // technicians of the elements given, fresh, in the squad, their abilities ready, at the player's side (no creatures: the puzzle alone)
        globalThis.__fresh = (els) => { actors = actors.filter(a => !(!!a && !!a.isRival) && !a.isClone && !a.isFollower); followers.length = 0; for (const k in followerByElement) followerByElement[k].length = 0; selectedUnits.clear(); floatingTexts.length = 0; techReset(); followerProjectiles = [];
            els.forEach((el, i) => { spawnFollowerAtCrystal(el); const f = followers[followers.length - 1]; f.returningToCrystal = false; f.spawnProtection = 1e9; f.health = f.maxHealth = 400; f.currentWill = 1e5; f.x = player.x - 1 - 0.3 * i; f.y = player.y + (i ? 0.3 : 0); f.role = 'camper'; });
            partyTick(); techAbilityTick(); followers.forEach(f => f._abReadyAt = frame); return followers.slice(); };
        globalThis.__step = (n) => { for (let i = 0; i < n; i++) { frame++; techAbilityTick(); facilityPickupTick(); for (const a of actors.slice()) if (!a.dead && a.isFollower) updateNPC(a); } };   // (the abilities and the pickups, the squad)
        globalThis.__walk = (n) => { for (let i = 0; i < n; i++) { frame++; techAbilityTick(); facilityPlayerStep(); facilityPickupTick(); for (const a of actors.slice()) if (!a.dead && a.isFollower) updateNPC(a); } };   // (and the player's own step: a walk, or a launcher's flight)
        globalThis.__tick = (n) => { for (let i = 0; i < n; i++) { frame++; if (player.invuln > 0) player.invuln--; techAbilityTick(); facilityTutorialTick(); for (const a of actors.slice()) if (!a.dead) updateNPC(a); updateStatusEffects(); actors = actors.filter(a => !a.dead || a.isFollower); } };   // (the whole facility tick: the quest, the boss, the brood, the statuses, everyone)
        globalThis.__kill = (a) => { a.health = 0; a.dead = true; a.deathProcessed = true; onPredatorDeath(a); actors = actors.filter(q => q !== a); };   // (as js/game.js does a death, once)
        globalThis.__st = (id) => _fp.stations.find(s => s.id === id);
        globalThis.__openWay = () => { const R = _fp.F.rubble.find(q => q.id === 'rubble_sewer_gate'); const h = Object.assign({}, _fp.rubbleHits || {}); h[R.id] = TECH_AB.drill.hits; techRubbleApply(h); const L = bossLair(bossEnc('sewer_cistern')); __put(R.work[0], R.work[1]); questTick(); const c = _fpNearestCell(L[0] - 4, L[1]); __put(c[0], c[1]); questTick(); return R; };   // (build 2026-11-06l: rubble, drilled, in the gate's place)
        // (build 2026-11-09tt: the queen is not there until the ambush; the checks of her below begin with it over, as it leaves her: asleep at her post, the three dead, you back from the Crystal)
        globalThis.__pastAmbush = () => { const Q = questState('purify'); Q.trioAt = Q.trioAt || 1; Q.trioKills = 3; Q.trioDeadAt = Q.trioDeadAt || 1; Q.queenOutAt = Q.queenOutAt || 1; return bossArm('sewer_cistern'); };
        globalThis.__near = (s) => { const g = _stApproach(s) || [s.x, s.y + 1.5]; __put(g[0], g[1]); return stationDist(s) <= STATION_RANGE; };
        globalThis.__Q = () => questState('purify'); globalThis.__B = () => bossState('sewer_cistern'); globalThis.__E = () => BOSS_ENCOUNTERS.sewer_cistern; globalThis.__boss = () => bossUnit('sewer_cistern'); globalThis.__lair = () => bossLair(BOSS_ENCOUNTERS.sewer_cistern);
        globalThis.__dl = () => { const b = __boss(), L = __lair(); return b ? Math.round(Math.hypot(b.x - L[0], b.y - L[1]) * 10) / 10 : null; };
        globalThis.__dm = () => { const b = __boss(), m = bossMount(BOSS_ENCOUNTERS.sewer_cistern); return b && m ? Math.round(Math.hypot(b.x - m.x, b.y - m.y) * 10) / 10 : null; };   // (its distance from the console)
        globalThis.__prog = () => _fp.channel ? frame - _fp.channel.t0 : null;   // (the install's progress, in frames)
        globalThis.__brood = () => facilityCreatures('sewers').filter(a => a.sewerBrood).length;
        globalThis.__plate = () => { facilityDrawObjective(); const c = objectiveCurrent(); return c ? c.title : ''; };   // (the objective's title: what the quest box shows at the top, js/questbox.js; the plate it was is hidden)
        // a world put back as a load does it: a new facility state, the save applied
        globalThis.__reload = (sv) => { const F = _fp.F; actors = actors.filter(a => !(!!a && !!a.isRival)); facilityTutorialStart(F); invReset(); facilitySaveApply(sv); _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; };
        globalThis.__freshRecords = () => { const F = _fp.F; actors = actors.filter(a => !(!!a && !!a.isRival)); facilityTutorialStart(F); invReset(); techReset(); _fp.quests = {}; _fp.bosses = {}; _fp.puzzles = {}; _fp.potion = null; _fp.sidequest = null; _fp.broodAt = undefined; bossShots = []; _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; };`);

    group('THE PUZZLE: THE WATER SAMPLE (js/puzzles.js; the map, js/facilitymap.js)');
    check('the map (the owner, 2026-11-07: "a little water sample is on the other side of the bank of the river"; "Ice or drill", "Launch over the river", "Pipe shortcut"): the vial lies on the SAMPLE BANK at the south bank\'s west end, four tiles across and five deep, its own stretch of floor (the river, the end wall and a rock fall drilled from the south ledge); the launcher site on the north ledge across the river carries the player onto it (no broken edge); the drain pipe runs from the bank to the north ledge, its ledge end shut; the built map validates; the table names the objects and three solutions', () => {
        const r = J(`(function(){ const s = __site(), r = __rub(), pk = __pk(), ch = _fp.F.solids.find(q => q.id === 'sewer_bank_rock'), D = PUZZLES.sewer_sample, c = p => _pComp(p[0], p[1]), pin = facilityPortal('portal_sewer_pipe_in'), pout = facilityPortal('portal_sewer_pipe_out');
            return { site: [s.pocket, s.rider, s.room, partyRoomAt(s.at[0], s.at[1]), partyRoomAt(s.land[0], s.land[1]), facilityStandOk(s.at[0], s.at[1]), facilityStandOk(s.land[0], s.land[1]), !!s.drop],
                apart: c(s.at) !== c(s.land), vialIn: c([pk.x, pk.y]) === c(s.land), vial: [pk.room, pk.items[0][0], pk.taken],
                width: (function(){ const cm = _fpComps(); let n = 0; for (let x = Math.round(s.land[0]) - 6; x <= Math.round(s.land[0]) + 6; x++) { const k = x + ',' + Math.round(s.land[1]); if (_fp.cellsP.has(k) && cm.get(k) === c(s.land)) n++; } return n; })(), cells: _fp.compSize.get(c(s.land)),
                walk: facilityPath(s.at[0], s.at[1], pk.x, pk.y) === null, rubble: [r.solid, !!r.inside, partyRoomAt(r.work[0], r.work[1]), c(r.work) === c(s.at), Math.abs(r.b[1] - r.a[1])], choke: [ch.kind, !!ch.open],
                pipe: [!!pin, !!pout, c([pin.ax, pin.ay]) === c(s.land), c([pout.ax, pout.ay]) === c(s.at), facilityPortalShut(pin), facilityPortalShut(pout)], errs: facilityValidate(_fp.F).errors,
                table: [D.objects.sample.id, D.objects.choke.id, D.objects.choke.solid, D.objects.site.id, D.objects.pipe.id, D.solutions.map(x => x.id).join(), Object.keys(D.contracts).join()], contractsFns: Object.values(D.contracts).every(c => c.fns && c.fns.length && c.fns.every(n => typeof globalThis[n] === 'function')), state: puzzleState('sewer_sample') }; })()`);
        same(r.site.join(), 'true,true,sewers,sewers,sewers,true,true,false', 'the site (a pocket site that carries the player, both points on floor, no broken edge)'); same(r.apart, true, 'the bank is not cut off'); same(r.vialIn, true, 'the vial is not on the bank'); same(r.vial.join(), 'sewers,sewer_sample,false', 'the vial');
        same(r.width, 4, 'the bank is not four tiles across'); same(r.cells, 22, 'the bank\'s cells (four by five, 2026-11-07: "make that side of the bank bigger", and the pipe\'s alcove)'); same(r.walk, true, 'the player can walk to the vial'); same(r.rubble.join(), 'sewer_bank_rock,false,sewers,true,5', 'the rock fall: its solid, drilled from the ledge, its work spot on the ledges\' stretch, five tiles (across the whole south ledge)'); same(r.choke.join(), 'rubble,false', 'the rock fall solid'); same(r.errs.length, 0, 'the validator: ' + r.errs);
        same(r.pipe.join(), 'true,true,true,true,false,true', 'the drain pipe: from the bank to the north ledge, its ledge end shut');
        same(r.table.join('|'), 'pk_sewer_sample|rubble_sewer_bank|sewer_bank_rock|site_sewer_tunnel|portal_sewer_pipe_in|ride,drill,ice|setup,ride,launch,pipe,drill,bridge,walk,pickup', 'the table'); same(r.contractsFns, true, 'a contract names no function'); same(JSON.stringify(r.state), JSON.stringify({ id: 'sewer_sample', solved: false, how: '', solvedAt: 0, sampleTaken: false, chokeOpen: false, launcherUp: false, inside: false, up: false }), 'the state before');
    });
    check('ROUTE A is gone with Telegrab (the owner, 2026-11-06: "Retire it now"): the flux technician\'s chip is FLUX MOVE, which moves the arena\'s objects and fetches nothing: a tap on the vial picks no object and takes nothing; a game saved with the puzzle solved "telegrab" loads, its record kept as it was and read as no row of the table', () => {
        const r = J(`(function(){ const o = {}; const s = __site(); __put(s.at[0] + 1, s.at[1]); const t = __fresh(['flux'])[0], pk = __pk(); o.ab = techAbilityOf(t).id;
            techChipTap(t); const scr = _techScr(pk.x, pk.y); techAimTap(scr.x, scr.y + TILE_H - 8); o.picked = techAim && techAim.flux ? techAim.flux.s : 'no aim'; techAimCancel(true); __step(5); o.taken = pk.taken;
            puzzleApply({ sewer_sample: { solvedAt: 5, how: 'telegrab' } }); o.rec = puzzleRecord('sewer_sample').how; o.sol = puzzleSolution('sewer_sample'); o.solved = puzzleState('sewer_sample').solved; o.saved = puzzleSnapshot().sewer_sample.how;
            _fp.puzzles = {}; return o; })()`);
        same(r.ab, 'flux_move', 'the flux technician\'s ability'); same(r.picked, null, 'the vial (or the choke) was picked to move'); same(r.taken, false, 'the vial was taken');
        same([r.rec, r.sol, r.solved, r.saved].join(), 'telegrab,,true,telegrab', 'the old record');
    });
    check('ROUTE B, the launcher over the river and the drain pipe back (the owner, 2026-11-07: "Launch over the river", "Pipe shortcut"): the pipe\'s ledge end does nothing from the ledge while shut; the electric technician sets the launcher up; you ride it over the river onto the bank and take the vial (solved "ride"); a follower sent over lands beside you; you walk into the pipe\'s mouth and come out on the north ledge, the grate swinging open; then it takes you back in from the ledge; the follower comes back through it; the save keeps the open grate', () => {
        const r = J(`(function(){ const o = {}; __vialBack(); const pk = __pk(); _fp.puzzles = {}; _fp.rubbleHits = {}; _fp.portalsOpen = new Set(); _fp.comp = null; _fp.edges.clear(); _fp.paths.clear();
            const s = __site(), pin = facilityPortal('portal_sewer_pipe_in'), pout = facilityPortal('portal_sewer_pipe_out'), cyc = () => FP_PORTAL.out + FP_PORTAL.hold + FP_PORTAL.in + 2;
            __put(pout.x, pout.y); _fp.portalCool = 0; __tick(2); o.shutRefused = [_fp.portal.phase, _pComp(player.x, player.y) === _pComp(s.at[0], s.at[1])];
            __put(s.at[0] + 2, s.at[1]); const fs = __fresh(['electric', 'core']), el = fs[0], co = fs[1];
            o.noLauncher = techSiteRide(s).why; const su = techSiteSetup(s); o.setup = su.ok ? su.tech === el : su.why; let n = 0; for (; n < 1500 && !techLauncherAt(s.id); n++) __step(1); o.installed = techLauncherAt(s.id);
            const ride = techSiteRide(s); o.ride = [ride.ok, ride.why || null]; for (n = 0; n < 600 && !player._flight; n++) __walk(1); for (; n < 1200 && player._flight; n++) __walk(1);
            o.landed = [Math.hypot(player.x - s.land[0], player.y - s.land[1]) < 0.3, _pComp(player.x, player.y) === _pComp(s.land[0], s.land[1]), _pComp(player.x, player.y) !== _pComp(s.at[0], s.at[1])]; o.upAlready = techSiteRide(s).why;
            o.send = techSiteLaunch(s, co).ok; for (n = 0; n < 900 && (co._launchLoad || co._flight); n++) __walk(1); o.sent = _pComp(co.x, co.y) === _pComp(player.x, player.y);
            __put(pk.x, pk.y); __walk(1); puzzleTick(); o.taken = [pk.taken, invCount('sewer_sample')]; o.state = puzzleState('sewer_sample'); o.sol = puzzleSolution('sewer_sample').id;
            __put(pin.x, pin.y); _fp.portalCool = 0; __tick(1); o.crawl = [_fp.portal.phase]; __tick(cyc()); o.crawl.push(_pComp(player.x, player.y) === _pComp(s.at[0], s.at[1]), facilityPortalShut(pout));
            for (n = 0; n < 900 && _pComp(co.x, co.y) !== _pComp(s.at[0], s.at[1]); n++) __tick(1); o.followerBack = n < 900;
            __tick(FP_PORTAL.cool + 2); __put(pout.x, pout.y); __tick(1); o.back = [_fp.portal.phase]; __tick(cyc()); o.back.push(_pComp(player.x, player.y) === _pComp(s.land[0], s.land[1]));
            const sv = facilitySaveCollect(); o.saved = [sv.pipes.join(), sv.launchers.includes(s.id), sv.taken.includes('pk_sewer_sample'), sv.puzzles.sewer_sample.how];
            __tick(FP_PORTAL.cool + 2); __put(pin.x, pin.y); __tick(cyc() + 1); return o; })()`);
        same(r.shutRefused.join(), 'idle,true', 'the shut grate took you in from the ledge'); same(r.noLauncher, 'NO LAUNCHER HERE YET', 'a ride with no launcher'); same(r.setup, true, 'the setup: ' + r.setup); same(r.installed, true, 'the launcher was not built');
        same(r.ride.join(), 'true,', 'the ride order'); same(r.landed.join(), 'true,true,true', 'the landing on the bank: ' + r.landed.join()); same(r.upAlready, 'YOU ARE UP THERE ALREADY', 'a ride from the bank'); same([r.send, r.sent].join(), 'true,true', 'the follower sent over');
        same(r.taken.join(), 'true,1', 'the vial'); same([r.state.solved, r.state.how, r.sol].join(), 'true,ride,ride', 'the solve');
        same(r.crawl.join(), 'out,true,false', 'the crawl back: out on the north ledge, the grate open'); same(r.followerBack, true, 'the follower did not come back through the pipe');
        same(r.back.join(), 'out,true', 'the open grate takes you back in from the ledge'); same(r.saved.join('|'), 'portal_sewer_pipe_out|true|true|ride', 'the save');
    });
    check('ROUTE D, the ice bridge (the owner, 2026-11-07: "Ice or drill"): an ice technician freezes a bridge from the north ledge across the river onto the bank; you walk over and take the vial: solved "ice"', () => {
        const r = J(`(function(){ const o = {}; __vialBack(); const pk = __pk(); _fp.puzzles = {}; const s = __site(), F = _fp.F, land = _pComp(s.land[0], s.land[1]);
            const B = F.solids.find(q => q.id === 'sewer_river_w').bb, y0 = Math.ceil(B[1]), y1 = Math.floor(B[3]), mid = Math.round((y0 + y1) / 2); let cx = null;
            for (let x = Math.ceil(B[0]); x < Math.floor(B[2]); x++) if (_pComp(x, y1 + 1) === land && _pComp(x + 1, y1 + 1) === land && facilityStandOk(x, y0 - 1) && facilityStandOk(x + 1, y0 - 1)) { cx = x; break; }
            o.fixture = cx; if (cx === null) return o; __put(cx + 1, y0 - 2); const t = __fresh(['ice'])[0]; t.x = cx; t.y = y0 - 1;
            o.before = _pComp(s.at[0], s.at[1]) === _pComp(pk.x, pk.y); techChipTap(t); o.ok = techAimPickSpot({ x: cx + 0.2, y: mid }); o.joined = _pComp(s.at[0], s.at[1]) === _pComp(pk.x, pk.y); o.path = !!facilityPath(player.x, player.y, pk.x, pk.y);
            __put(pk.x, pk.y); __step(1); puzzleTick(); o.taken = [pk.taken, invCount('sewer_sample')]; o.state = puzzleState('sewer_sample'); o.sol = puzzleSolution('sewer_sample').id; techReset(); o.thawed = _pComp(s.at[0], s.at[1]) !== _pComp(s.land[0], s.land[1]); return o; })()`);
        ok(r.fixture !== null, 'no column of the river with the north ledge and the bank on its two sides'); same(r.before, false, 'the bank was joined before'); same(r.ok, true, 'the pick'); same([r.joined, r.path].join(), 'true,true', 'the bridge did not join the bank');
        same(r.taken.join(), 'true,1', 'the vial'); same([r.state.solved, r.state.how, r.sol].join(), 'true,ice,ice', 'the solve'); same(r.thawed, true, 'the bank is cut off again once the ice is gone');
    });
    check('ROUTE C, the drill from the south ledge (the owner, 2026-11-07: "Ice or drill"): a fire technician alone is ordered from the rock fall\'s ring on the south ledge, drills six hits a second apart; the rock fall opens for good: the bank joins the ledge, the player walks on and takes the vial: solved "drill"; the save keeps the hits', () => {
        const r = J(`(function(){ const o = {}; __vialBack(); const pk = __pk(); _fp.puzzles = {}; _fp.rubbleHits = {}; const s = __site(), r = __rub(); __put(r.work[0] + 1, r.work[1]);
            const fs = __fresh(['fire']), fi = fs[0]; fi.x = r.work[0] + 1.5; fi.y = r.work[1]; o.before = [!facilitySolidIsOpen('sewer_bank_rock'), _techCanReach(fi, r), techRingFor(r).caption];
            const d = techRingAct(r, 'drill'); o.order = [d.ok, d.tech === fi, d.why || null]; const at = []; let last = 0, n = 0; for (; n < 1500 && !techRubbleOpen(r); n++) { __step(1); const h = _fp.rubbleHits[r.id] || 0; if (h !== last) { at.push(frame); last = h; } }
            o.hits = at.length; o.gaps = at.slice(1).every((f, i) => f - at[i] >= 50); o.open = [techRubbleOpen(r), facilitySolidIsOpen('sewer_bank_rock')]; o.joined = _pComp(r.work[0], r.work[1]) === _pComp(pk.x, pk.y); o.path = !!facilityPath(player.x, player.y, pk.x, pk.y);
            __put(pk.x, pk.y); __step(1); puzzleTick(); o.taken = [pk.taken, invCount('sewer_sample')]; o.state = puzzleState('sewer_sample'); o.sol = puzzleSolution('sewer_sample').id;
            const sv = facilitySaveCollect(); o.saved = [sv.rubble[r.id], sv.launchers.includes(s.id), sv.taken.includes('pk_sewer_sample'), sv.puzzles.sewer_sample.how]; return o; })()`);
        same(r.before.join('|'), 'true|true|ROCK FALL · 6 HITS TO DRILL THROUGH', 'before: ' + r.before.join('|')); same(r.order.join(), 'true,true,', 'the drill order: ' + r.order.join()); same(r.hits, 6, 'hits'); same(r.gaps, true, 'the hits are not a second apart');
        same(r.open.join(), 'true,true', 'the rock fall is not open'); same([r.joined, r.path].join(), 'true,true', 'the bank did not join the ledge'); same(r.taken.join(), 'true,1', 'the vial'); same([r.state.solved, r.state.how, r.sol].join(), 'true,drill,drill', 'the solve'); same(r.saved.join(), '6,true,true,drill', 'the save');
    });
    check('a load puts the drilled rock fall back (its six hits), the launcher, the open grate and the taken vial; the player leaves through the culvert and comes back: the way stays open and the vial stays taken (no second vial)', () => {
        const r = J(`(function(){ const o = {}; const sv = facilitySaveCollect(); __reload(sv); const s = __site(), pk = __pk();
            o.loaded = [facilitySolidIsOpen('sewer_bank_rock'), techRubbleOpen(__rub()), techLauncherAt(s.id), !facilityPortalShut(facilityPortal('portal_sewer_pipe_out')), pk.taken, puzzleState('sewer_sample').how, _pComp(__rub().work[0], __rub().work[1]) === _pComp(pk.x, pk.y)];
            const down = facilityPortal('portal_sewers_arena'), up = facilityPortal(down.to); __put(down.x, down.y); _fp.portalCool = 0; __tick(1); o.trip = [_fp.portal.phase]; __tick(FP_PORTAL.out + 1); o.trip.push(partyRoomAt(player.x, player.y)); __tick(FP_PORTAL.hold + FP_PORTAL.in + FP_PORTAL.cool + 2);
            __put(up.x, up.y); __tick(FP_PORTAL.out + 2); o.trip.push(partyRoomAt(player.x, player.y)); __tick(FP_PORTAL.hold + FP_PORTAL.in + 2);
            o.after = [facilitySolidIsOpen('sewer_bank_rock'), __pk().taken, _fp.items.filter(i => i.fp === 'pickup' && i.id === 'pk_sewer_sample').length, invCount('sewer_sample')]; return o; })()`);
        same(r.loaded.join(), 'true,true,true,true,true,drill,true', 'the load'); same(r.trip.join(), 'out,arena,sewers', 'the trip up and back'); same(r.after.join(), 'true,true,1,1', 'after the trip');
    });

    group('THE QUEST (js/quests.js): THE READING, AND THE LINE WAITING AT ITS SAMPLES');
    // THE BROOD, ITS ANT SAMPLES, THE QUEEN (js/bosses.js) AND THE AMBUSH went with the creatures, 2026-12-11 (the owner: "Bugs and clones are gone in this new game. No predators"; docs/SEWER-QUEST.md):
    // with ?oldsewers (this suite's switch, the only place the old line still is) it runs to its samples step and waits there. The bench, the gate, the install and the cycle are kept in the code, out of reach.
    check('arriving through the culvert the water-quality reading is taken (the quest begins; it is on the plate after the tutorial); no brood comes, nothing in the Sewers or the arena; the line waits at its samples', () => {
        const r = J(`(function(){ const o = {}; __freshRecords(); __clearSquad(); const p = _fp.portals.find(q => q.room === 'sewers'); __put(p.ax, p.ay); o.room = partyRoomAt(player.x, player.y);
            const of = _questOutfall(); o.outfallDist = Math.round(Math.hypot(of[0] - player.x, of[1] - player.y) * 10) / 10; o.before = [questObjective(), __plate()]; __tick(3);
            o.discovered = __Q().discoveredAt > 0; o.obj = questObjective().key; o.plate = __plate(); __tick(600); o.foes = actors.filter(a => a && !a.dead && a.team === 'red' && !a.isNeutralRecruit).length; o.still = questObjective().key; return o; })()`);
        same(r.room, 'sewers', 'not in the Sewers'); ok(r.outfallDist <= 6, 'the doorway is ' + r.outfallDist + ' from the outfall'); same(JSON.stringify(r.before), JSON.stringify([null, 'GAMBLER  ·  1/3  ·  GET YOUR GEAR']), 'before the reading: no quest, the class\'s stage on the plate');
        same([r.discovered, r.obj].join(), 'true,purify:samples', 'the reading'); same(r.plate, 'PURIFY THE SEWERS  ·  1/5  ·  COLLECT THE SAMPLES', 'the plate'); same(r.foes, 0, 'enemies came'); same(r.still, 'purify:samples', 'the line moved on with no samples');
    });

    console.log(failures ? `\n${failures} FAILING` : '\nall passing');
    process.exit(failures ? 1 : 0);
})();
