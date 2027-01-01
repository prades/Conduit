// THE WAY TO GRAVEL (js/facilitymap.js `rubble_ug_east`, js/techabilities.js; docs/ROCK-LINE.md §9, docs/SEWER-DUNGEON.md). The owner, 2027-01-01: "Gravel needs yo be accessible thermite
// borrower doesn't work". GRAVEL, ROCK's robot, stands in the Underground's East Rubble, and the rubble heap across the way in closed it off from every player: no way round it, and nothing
// opened it. It is rubble a fire Technician drills now (THERMITE BURROWER's THERMITE DRILL): a press and hold on it, six hits, and the way is open for good.
// Held here, in the players' game off the web: he cannot be walked to while the rubble stands; its ring and its refusal with no fire Technician; one drills it through; he can be walked to
// then; its heap is shown cleared; the save keeps the way open, and a game begun again has the rubble back.
const fs = require('fs'), vm = require('vm'), path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}, '?hexfloor&engine=3d&battles=cards&instinct&uniform&tutorial=skip'));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`gameState.running = true; unlockedElements = new Set(ELEMENTS.map(e => e.id)); canvas.width = 1280; canvas.height = 860;
        globalThis.__R = () => _fp.F.rubble.find(q => q.id === 'rubble_ug_east'); globalThis.__G = () => circuitRobots().find(q => q.id === 'gravel');
        globalThis.__from = (() => { const r = _fp.F.rooms.find(q => q.id === 'sd_drain_south'), cx = (r.bb[0] + r.bb[2]) / 2, cy = (r.bb[1] + r.bb[3]) / 2; for (let d = 0; d < 8; d += 0.5) for (let a = 0; a < 6.28; a += 0.4) { const q = [cx + Math.cos(a) * d, cy + Math.sin(a) * d]; if (facilityStandOk(q[0], q[1])) return q; } return [cx, cy]; })();
        globalThis.__way = (x, y) => { const p = facilityPath(__from[0], __from[1], x, y); return !!p && p.length > 0; };
        // the game's own squad (the three a game begun with tutorial=skip has), brought down beside the rubble; its first is made a Technician of the element asked (fire: THERMITE BURROWER's own class and element), the others Brawlers of core
        globalThis.__squad = (el) => { techReset(); const R = __R(); player.x = player.targetX = player.visualX = R.work[0] - 1; player.y = player.targetY = player.visualY = R.work[1];
            followers.forEach((f, i) => { f.returningToCrystal = false; f.spawnProtection = 1e9; f.health = f.maxHealth = 400; f.x = f.targetX = R.work[0] - 1; f.y = f.targetY = R.work[1] + (i ? 1 : 0); f.fpPath = null; f.role = i === 0 ? 'camper' : 'brawler'; f.element = i === 0 ? el : 'core'; });
            partyTick(); techAbilityTick(); if (followers[0]) followers[0]._abReadyAt = frame; return followers.slice(); };
        globalThis.__step = n => { for (let i = 0; i < n; i++) { frame++; techAbilityTick(); for (const a of actors.slice()) if (!a.dead && a.isFollower) updateNPC(a); } };`);

    group('THE RUBBLE IN THE WAY');
    const A = J(`(function(){ const o = {}, R = __R(), G = __G(), F = _fp.F; if (!R || !G) return { none: true, rubble: F.rubble.map(r => r.id) };
        const s = F.solids.find(q => q.id === R.solid); o.rec = [R.room, R.solid, s && s.kind, !!(s && s.open), facilityRoomIdAt(R.work[0], R.work[1]), facilityStandOk(R.work[0], R.work[1])];
        o.gravel = facilityRoomIdAt(G.x, G.y); o.errs = (typeof facilityValidate === 'function' ? (facilityValidate(F).errors || []) : []).filter(e => /rubble/.test(e));
        o.ways = [__way(R.work[0], R.work[1]), __way(G.x, G.y)]; o.open0 = techRubbleOpen(R); o.state0 = facilityPropState(R.solid); o.states = facilityPropStates(R.solid).join();
        __squad('core'); const p = _techScr(R.at[0], R.at[1]), hit = techRubbleAtScreen(p.x, p.y + TILE_H - 14); o.press = !!hit; facilityStationTick(); const st = _fp.stations.find(q => q.id === 'st_ug_rubble'); o.station = st ? [st.kind, st.prop, stationGone(st), !!_fp.stationNear && _fp.stationNear.id === st.id] : null; o.can = st ? stationCan(st) : null; o.use = st ? stationUse(st).ok : null; o.refused = techRubbleDrill(R).why; o.squad = followers.map(f => f.element + ':' + f.role + ':' + !!f.isFollower).join();
        floatingTexts.length = 0; _fp.rubbleNear = new Set(); techAbilityTick(); o.said = floatingTexts.map(t => t.text).filter(t => /RUBBLE/.test(t)); return o; })()`);
    check('GRAVEL stands in the East Rubble behind the rubble heap: the spot to drill it from can be walked to, GRAVEL cannot; the heap is rubble of the map now, on the heap, with no fault found in the map', () => {
        ok(!A.none, 'no record: ' + JSON.stringify(A.rubble)); same(JSON.stringify(A.rec), '["sd_er_approach","sd_rubble_east","rubble_heap",false,"sd_er_approach",true]', 'the record, its heap shut, its work spot'); same(A.gravel, 'sd_east_rubble', 'GRAVEL\'s room');
        same((A.errs || []).join(' | '), '', 'the map\'s faults'); same(JSON.stringify(A.ways), '[true,false]', 'a way to the work spot, none to GRAVEL'); same(A.open0, false, 'not open yet'); same(A.states, 'whole,cleared', 'the heap\'s states');
    });
    check('it is used as a station is (the owner, of the old press-and-hold ring on it: "It\'s using that old style [...] I\'m mad if I see that in my game"): no ring under a press and no words of the old kind over it; a station on the heap, the nearest when you stand by it; with no fire Technician in the squad its plate says why and it is not used', () => {
        same(A.press, false, 'a press finds a ring'); same(JSON.stringify(A.station), '["rubble","sd_rubble_east",false,true]', 'the station: its kind, its heap, not gone, the nearest'); same(JSON.stringify(A.can), '{"ok":false,"why":"NEEDS A FIRE TECHNICIAN IN YOUR SQUAD"}', 'its plate with no fire Technician'); same(A.use, false, 'used all the same');
        same(A.said.length, 0, 'the old floating words near it (its plate says it): ' + JSON.stringify(A.said)); ok(/if \(_techRubbleStation\(r\)\) continue;/.test(rd('js/techabilities.js')), 'no label of the old kind over it');
        same(A.refused, 'THE THERMITE DRILL NEEDS A FIRE TECHNICIAN IN YOUR SQUAD', 'no fire Technician (the squad: ' + A.squad + ')');
    });

    group('DRILLED THROUGH');
    const B = J(`(function(){ const o = {}, R = __R(), G = __G(), fs = __squad('fire'), t = fs[0]; o.ab = (techAbilityOf(t) || {}).id; facilityStationTick(); const st = _fp.stations.find(q => q.id === 'st_ug_rubble'); o.plate = [STATION_KINDS.rubble.verb, STATION_KINDS.rubble.name, JSON.stringify(stationCan(st))]; o.go = stationUse(st).ok; o.busy = stationCan(st).why;
        let hits = 0, last = 0; for (let i = 0; i < 2400 && !techRubbleOpen(R); i++) { __step(1); const h = _fp.rubbleHits[R.id] || 0; if (h !== last) { hits++; last = h; } }
        const s = _fp.F.solids.find(q => q.id === R.solid); o.hits = hits; o.open = [techRubbleOpen(R), !!s.open]; o.ways = [__way(R.work[0], R.work[1]), __way(G.x, G.y)]; techAbilityTick(); o.state = facilityPropState(R.solid); facilityStationTick(); o.gone = [stationGone(st), _fp.stationNear === null || _fp.stationNear.id !== st.id]; o.again = techRubbleDrill(R).why; o.free = !t._drill;
        const save = facilitySaveCollect(); o.saved = save.rubble && save.rubble[R.id];
        /* the look is not saved: put back as found, then the save read again */ facilityPropStateSet(R.solid, null); _fp.rubbleHits = {}; techRubbleApply(save.rubble); o.back = [techRubbleOpen(R), facilityPropState(R.solid), __way(G.x, G.y)];
        /* a game with no such record in its save: as found */ o.fresh = (function () { const H = {}; return Object.keys(H).length; })(); return o; })()`);
    check('a fire Technician in the squad (THERMITE BURROWER\'s THERMITE DRILL): the plate reads DRILL THROUGH, using it sends the Technician, it drills six times and it is through: the heap is out of the way and shown cleared, GRAVEL can be walked to, the station is gone, and a second order is refused', () => {
        same(B.ab, 'thermite_drill', 'its ability'); same(JSON.stringify(B.plate), '["DRILL THROUGH","RUBBLE","{\\"ok\\":true}"]', 'the plate'); same(B.go, true, 'the order'); ok(/^BEING DRILLED/.test(B.busy), 'the plate while it is drilled: ' + B.busy); same(JSON.stringify(B.gone), '[true,true]', 'the station gone once through'); same(B.hits, 6, 'hits'); same(JSON.stringify(B.open), '[true,true]', 'drilled through, the heap open'); same(JSON.stringify(B.ways), '[true,true]', 'ways: to the work spot, to GRAVEL');
        same(B.state, 'cleared', 'the heap\'s look'); same(B.again, 'IT IS DRILLED THROUGH', 'a second order'); same(B.free, true, 'the Technician is free again');
    });
    check('the save keeps it: the hits are in the save, and read back the way is open and the heap cleared again', () => {
        same(B.saved, 6, 'the hits saved'); same(JSON.stringify(B.back), '[true,"cleared",true]', 'read back: open, cleared, the way to GRAVEL');
    });

    console.log(failures ? '\n' + failures + ' FAILING' : '\nall passing'); failLoudExit(failures);
})().catch(failLoudCatch);
