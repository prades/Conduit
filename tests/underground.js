// THE UNDERGROUND (docs/SEWER-DUNGEON.md §7, "As built: The Underground"; js/sewerdungeonmap.js from design/sewer-dungeon/trace.js by tools/sewerdungeon.js; js/facilitygrow.js undergroundApply;
// js/facilityplay.js, THE UNDERGROUND and THE TWO WATER LEVELS; view3d/sewerdress.js, HEX TILES).
// ASKED (the owner, 2026-12-07): "Hey, can we add the new sewer layout and make sure it has the hexagon layout, and then we're going to call it the underground." Chosen: "Keep shape, hex tiles";
// "Replace for everyone"; "Layout only" and "The two water levels". This suite holds:
//   THE MAP          the made map fresh; the sewer dungeon's rooms in for everyone and valid; the old Sewers gone and nothing naming them; ?oldsewers puts them back (the old suites' switch)
//   THE WAY DOWN     the arena's culvert labelled THE UNDERGROUND to the West Entrance, and back; the subway's stairs to the Subway Exit; the name shown on coming down
//   THE NAMES        a piece with no place name is The Underground; the squad holds it as one place; the 3D view builds every piece of it (none left to the 2D)
//   THE WATER        HIGH as found; no water controls: no station on a switch or valve, none in The Underground, no class (a Technomancer with the mech neither) changes it (the owner, 2026-12-07:
//                    only a scripted fight changes it, the FLOOD story, not built; the mech's charges "a throwaway piece of game dynamic"); the machinery kept for FLOOD: a culvert shut opens
//                    the West Channel's bed (the far side reached), opened shuts it; the drain; the reset on coming down
//   THE SAVE         the water kept; a game saved before (none), and nonsense, as found; an old record's mech charges (`used`) ignored; a game saved standing in the old Sewers loads by the way down
//   THE OLD QUEST    put away: not under way, not on the plate or in QUESTS, the bench with nothing to analyse; what was earned stays
//   IN A BROWSER     the 3D view: every piece built, the hex tiles over their floors, no error
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
async function boot(store, search) {
    const sb = makeBrowserSandbox(store || {}, search || undefined), errs = []; sb.console = Object.assign({}, console, { error: (...a) => errs.push(a.map(String).join(' ')) });
    const context = vm.createContext(sb);
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) { errs.push(rel + ': ' + e.message); } }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    run(`facilityBlackoutSet(false); gameState.running = true; crystal.health = crystal.maxHealth = 1e7; canvas.width = 1280; canvas.height = 860; innerWidth = 1100; health = 1e6;
        _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; classPickerOpen = false;
        globalThis.__put = (x, y) => { player.x = player.targetX = player.visualX = x; player.y = player.targetY = player.visualY = y; player.fpPath = null; };
        globalThis.__tick = (n) => { for (let i = 0; i < n; i++) { frame++; if (player.invuln > 0) player.invuln--; techAbilityTick(); facilityTutorialTick(); for (const a of actors.slice()) if (!a.dead) updateNPC(a); updateStatusEffects(); actors = actors.filter(a => !a.dead || a.isFollower); } };
        globalThis.__room = () => { const r = facilityRoomAt(player.x, player.y, _fp.F); return r ? r.id : null; };
        globalThis.__byProp = (prop) => { const q = FACILITY_MAP.props.find(o => o.id === prop), r = q.rect.map(t => t / 20), cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2; let best = null, bd = 1e9; for (let x = Math.floor(cx) - 4; x <= Math.ceil(cx) + 4; x++) for (let y = Math.floor(cy) - 4; y <= Math.ceil(cy) + 4; y++) { const d = Math.hypot(x - cx, y - cy); if (d < bd && facilityWalkable(x, y, _fp.F)) { bd = d; best = [x, y]; } } if (best) __put(best[0], best[1]); return best; };
        globalThis.__mid = (id) => { const s = _fp.F.solids.find(q => q.id === id), c = []; for (let x = Math.ceil(s.bb[0]); x <= Math.floor(s.bb[2]); x++) for (let y = Math.ceil(s.bb[1]); y <= Math.floor(s.bb[3]); y++) if (facilityPointInPoly(x, y, s.poly) && !facilityDeckAt(_fp.F, x, y)) c.push([x, y]); return c[Math.floor(c.length / 2)]; };
        globalThis.__walk = (id) => { const c = __mid(id); return facilityWalkable(c[0], c[1], _fp.F); };
        globalThis.__reach = (room) => { const c = partyRoomCells(room)[0]; return !!(c && facilityPath(player.x, player.y, c[0], c[1])); };
        globalThis.__through = (id) => { const p = _fp.portals.find(q => q.id === id); __put((p.rect[0] + p.rect[2]) / 2, (p.rect[1] + p.rect[3]) / 2); _fp.portalCool = 0; __tick(70); return __room(); };`);
    return { run, J, errs };
}

(async () => {
    group('THE MAP: THE SEWER DUNGEON\'S, FOR EVERYONE, IN PLACE OF THE OLD SEWERS');
    check('js/sewerdungeonmap.js is what tools/sewerdungeon.js makes of the trace now (never edited by hand)', () => {
        const T = require(path.join(ROOT, 'tools/sewerdungeon.js')); same(rd(T.OUT) === T.text(), true, 'the made map is stale: run node tools/sewerdungeon.js');
    });
    const G = await boot({});
    check('with nothing in the address its 53 pieces are in the map (the West Entrance among them, and the banned cave behind GRAFT\'s garden, 2027-01-02; its battle area\'s three, js/facilitymap.js UNDER_STAGE_MAP, not counted), each with hex tiles, and the map has no error', () => {
        const r = G.J(`({ n: _fp.F.rooms.filter(r => r.id.slice(0, 3) === 'sd_' && !r.raw.stage).length, hex: _fp.F.rooms.filter(r => r.id.slice(0, 3) === 'sd_').every(r => r.raw.hex_tiles === true), ent: _fp.F.byId.has('sd_west_entrance'), on: SEWER_DUNGEON_ON, old: OLD_SEWERS_ON, errors: facilityValidate(_fp.F).errors })`);
        same(r.on, true, 'SEWER_DUNGEON_ON'); same(r.old, false, 'OLD_SEWERS_ON'); same(r.n, 53, 'its pieces'); same(r.ent, true, 'the West Entrance'); same(r.hex, true, 'a piece without hex tiles'); same(r.errors.join(' | '), '', 'the map\'s errors');
    });
    check('the old Sewers are gone: no room `sewers`, and nothing in the map names it (props, decor, portals, connections, stations, pickups, rubble, the relays); the subway is drawn under the arena', () => {
        const r = G.J(`(function(){ const M = FACILITY_MAP, out = []; for (const k of Object.keys(M)) if (Array.isArray(M[k])) for (const o of M[k]) { if (!o || typeof o !== 'object') continue; const n = [o.room, o.toRoom, o.via, o.under].concat(o.rooms || [], o.powers || []); if (n.includes('sewers') || (k === 'rooms' && o.id === 'sewers')) out.push(k + ':' + o.id); }
            return { named: out, room: _fp.F.byId.has('sewers'), under: M.interiors.filter(i => /^subway_/.test(i.id)).map(i => i.under), relay: M.relays.find(r => r.id === 'relay_armory').powers.includes('sd_west_walk_n'), old: M._oldSewers }; })()`);
        same(r.room, false, 'the room is there'); same(r.named.join(), '', 'still naming it'); same(r.under.join(), 'arena,arena', 'the subway is under'); same(r.relay, true, 'the Armory Relay does not power it'); ok(Array.isArray(r.old) && r.old.length === 4, 'where the old Sewers lay is not kept');
    });
    const SD = await boot({}, '?sewerdungeon'), OLD = await boot({}, '?oldsewers&tutorial=skip');   /* (OLD: the old Sewers, ?oldsewers, the suites' switch, on the tests' own game on the hexagon floor since 2026-12-12 (on the old floor from the switch till then)) */
    check('?sewerdungeon does nothing now: with it the same rooms and the start where it is without it; with ?oldsewers the room `sewers`, its culvert labelled SEWERS, no piece of The Underground, and no error', () => {
        same(SD.J(`_fp.F.rooms.map(r => r.id).join()`), G.J(`_fp.F.rooms.map(r => r.id).join()`), 'the rooms'); same(SD.J(`__room()`), G.J(`__room()`), 'the start');
        const o = OLD.J(`({ s: _fp.F.byId.has('sewers'), sd: _fp.F.rooms.some(r => r.id.slice(0, 3) === 'sd_'), lab: _fp.F.portals.find(p => p.id === 'portal_arena_sewers').label, e: facilityValidate(_fp.F).errors.length })`);
        same(JSON.stringify(o), JSON.stringify({ s: true, sd: false, lab: 'SEWERS', e: 0 }), 'the old Sewers');
    });

    group('THE WAY DOWN');
    check('the arena\'s culvert reads THE UNDERGROUND and comes out at the West Entrance ("From the Arena"), a door in the back of its alcove; back through it, the arena', () => {
        const r = G.J(`(function(){ const a = _fp.portals.find(p => p.id === 'portal_arena_sewers'), b = _fp.portals.find(p => p.id === 'portal_underground_arena'); const o = { a: [a.room, a.label, a.to], b: [b.room, b.label, b.to, b.kind] };
            o.down = __through('portal_arena_sewers'); o.name = facilityZoneName(); o.said = floatingTexts.some(t => t.text === 'THE UNDERGROUND'); o.up = __through('portal_underground_arena'); return o; })()`);
        same(JSON.stringify(r.a), JSON.stringify(['arena', 'THE UNDERGROUND', 'portal_underground_arena']), 'the arena\'s culvert'); same(JSON.stringify(r.b), JSON.stringify(['sd_west_entrance', 'ARENA', 'portal_arena_sewers', 'door']), 'its end down there');
        same(r.down, 'sd_west_entrance', 'down the culvert'); same(r.name, 'West Entrance', 'the room tag'); same(r.said, true, 'THE UNDERGROUND not shown on coming down'); same(r.up, 'arena', 'back up');
    });
    check('the subway: its stairs up read THE UNDERGROUND and come out at the Subway Exit; its stairs down from there reach the platform', () => {
        const r = G.J(`(function(){ const s = _fp.portals.find(p => p.id === 'portal_subway_sewers'); return { s: [s.label, s.to], down: __through('portal_underground_subway'), up: __through('portal_subway_sewers') }; })()`);
        same(JSON.stringify(r.s), JSON.stringify(['THE UNDERGROUND', 'portal_underground_subway']), 'the subway\'s stairs up'); same(r.down, 'subway_platform', 'down to the subway'); same(r.up, 'sd_subway_exit', 'up to the Subway Exit');
    });

    group('THE NAMES, THE SQUAD, THE 3D VIEW');
    check('a piece with no place name of its own is The Underground (none is "Sewers"); the others keep theirs (Round Junction, West Channel)', () => {
        const r = G.J(`({ none: facilityRoomName('sd_sw_plaza'), ring: facilityRoomName('sd_junction_ring_w'), west: facilityRoomName('sd_west_walk_n'), sewers: _fp.F.rooms.filter(r => r.id.slice(0, 3) === 'sd_' && /sewer/i.test(r.label)).length })`);
        same(r.none, 'The Underground', 'an unnamed piece'); same(r.ring, 'Round Junction', 'the ring'); same(r.west, 'West Channel', 'the walkway'); same(r.sewers, 0, 'pieces still called Sewers');
    });
    check('the squad holds it as one place, The Underground; a follower that was holding the old Sewers holds it', () => {
        const r = G.J(`(function(){ const f = followers[0]; f.post = 'sewers'; partyPlacePosted(); return { place: partyPlaceOf('sd_junction_ring_w'), name: partyRoomName('underground'), post: f.post, at: partyPlaceOf(partyRoomAt(f.x, f.y)) }; })()`);
        same(JSON.stringify(r), JSON.stringify({ place: 'underground', name: 'The Underground', post: 'underground', at: 'underground' }), 'the place');
    });
    check('the 3D view builds every piece of it (view3d/gamemap.js VIEW3D_ROOMS), none left to the 2D; the record carries its hex tiles', () => {
        const src = rd('view3d/gamemap.js'); ok(/filter\(r => r\.id\.slice\(0, 3\) === 'sd_'\)/.test(src), 'the view does not take every sd_ room'); ok(/room\.raw\.hex_tiles\) rec\.hexTiles = true/.test(src), 'the record has no hexTiles');
        ok(/r\.hexTiles/.test(rd('view3d/sewerdress.js')) && /hexFloorUV\(geo\)/.test(rd('view3d/sewerdress.js')), 'the sewer look lays no hex tiles');
    });

    group('THE TWO WATER LEVELS: CHANGED BY NO PLAYER (ONLY THE FLOOD STORY WILL, NOT BUILT)');
    const WATER = `[['sd_culvert_north', 'sd_culvert_west', 'sd_culvert_drain'].map(undergroundWaterLevel).join(), sewerDungeonDrained()]`;
    check('as found: every water HIGH (nothing walks in it), the pool full; no water control: no station of that kind, none in The Underground, none on a switch or valve; the switches and valves still there as scenery', () => {
        const r = G.J(`({ lv: ['sd_culvert_north', 'sd_culvert_west', 'sd_culvert_drain'].map(undergroundWaterLevel), walk: __walk('sd_west_channel_water'), drained: sewerDungeonDrained(), kind: typeof STATION_KINDS.water_control, gen: SEWER_DUNGEON_MAP.stations.length,
            st: _fp.stations.filter(s => (s.room.slice(0, 3) === 'sd_' && !['blackjack', 'roulette', 'holdem', 'no_refunds', 'rubble'].includes(s.kind))   /* (rubble: the heap in the way to GRAVEL, used as a station is, 2027-01-01: tests/gravelway.js) */ || /valve|switch|drain/.test(s.prop)).map(s => s.id), props: ['sd_valve_north', 'sd_valve_west', 'sd_valve_pool', 'sd_valve_drain'].filter(id => FACILITY_MAP.props.some(o => o.id === id)).length,
            gone: ['undergroundControlVerb', 'undergroundControlCan', 'undergroundControlUse', 'undergroundCharges'].filter(n => typeof globalThis[n] === 'function'), ug: typeof UNDERGROUND })`);
        same(r.lv.join(), 'high,high,high', 'the levels'); same(r.walk, false, 'the West Channel walked at HIGH'); same(r.drained, false, 'the pool');
        same(r.kind, 'undefined', 'a water_control kind'); same(r.gen, 0, 'stations in the made map'); same(r.st.join(), '', 'a station in The Underground or on a valve'); same(r.props, 4, 'the switches and valves (scenery)');
        same(r.gone.join(), '', 'the control and charge functions'); same(r.ug, 'undefined', 'UNDERGROUND (its charges)');
    });
    check('no class changes it by any station: each class (the Technomancer with the spider mech too), at each switch and valve, finds nothing to use there, and pressing E changes nothing; no station\'s code calls the water machinery', () => {
        const r = G.J(`(function(){ const out = [], before = JSON.stringify(${WATER}), was = playerClassKey, hadMech = classPerks.has('mech'); for (const k of Object.keys(CLASSES)) { playerClassKey = k; if (k === 'technomancer') classPerks.add('mech');
                for (const v of ['sd_valve_north', 'sd_valve_west', 'sd_valve_pool', 'sd_valve_drain']) { if (!__byProp(v)) { out.push(v + ': no floor by it'); continue; } const n = stationNearest(); if (n && (n.room.slice(0, 3) === 'sd_' || n.prop === v)) out.push(k + '@' + v + ': ' + n.id); stationUse(); if (JSON.stringify(${WATER}) !== before) out.push(k + '@' + v + ': the water changed'); } }
            playerClassKey = was; if (!hadMech) classPerks.delete('mech'); return { out, after: ${WATER} }; })()`);
        same(r.out.join(' | '), '', 'a station or a change'); same(JSON.stringify(r.after), JSON.stringify(['high,high,high', false]), 'the water');
        for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js') && f !== 'facilityplay.js')) ok(!/sewerDungeonCulvertToggle|sewerDungeonDrain\(|_sdCulvertSet/.test(rd('js/' + f)), 'js/' + f + ' changes the water');
    });
    check('KEPT FOR THE FLUSH FIGHT (FACILITY-CIRCUIT.md §0): with the West Channel HIGH its bed is not walked (the far side reached over THE BRIDGE); its culvert shut (LOW), its bed is floor, its switch thrown; opened (HIGH) again, it is shut', () => {
        const r = G.J(`(function(){ undergroundPlace(); const o = { before: [__walk('sd_west_channel_water'), __reach('sd_junction_ring_w'), __reach('sd_west_walk_s')] };
            o.did = sewerDungeonCulvertToggle('sd_culvert_west'); o.low = [undergroundWaterLevel('sd_culvert_west'), __walk('sd_west_channel_water'), __reach('sd_junction_ring_w'), __reach('sd_west_walk_s'), facilityPropState('sd_valve_west')];
            o.did2 = sewerDungeonCulvertToggle('sd_culvert_west'); o.high = [undergroundWaterLevel('sd_culvert_west'), __walk('sd_west_channel_water'), __reach('sd_junction_ring_w'), facilityPropState('sd_valve_west')]; return o; })()`);
        same(JSON.stringify(r.before), '[false,true,true]', 'at HIGH (over the bridge)'); same(r.did, true, 'shut'); same(JSON.stringify(r.low), JSON.stringify(['low', true, true, true, 'thrown']), 'at LOW');
        same(r.did2, true, 'opened'); same(JSON.stringify(r.high), JSON.stringify(['high', false, true, 'up']), 'HIGH again');
    });
    check('THE BRIDGE (the owner, 2026-12-18: "a permanent bridge to help players cross the underground channel", "2: the middle"; 2026-12-29: "larger and more polished"): over the West Channel\'s middle stretch, four tiles wide, from the north walkway to the south one at their height (a deck laid over the water since 2026-12-29, tests/bridges.js); with every water HIGH, from the West Entrance it reaches the south bank, the West Hall, Southwest Storage and the Round Junction', () => {
        const r = G.J(`(function(){ undergroundPlace(); const b = _fp.F.decks.find(d => d.id === 'sd_west_bridge'), lv = ['sd_culvert_north', 'sd_culvert_west', 'sd_culvert_drain'].map(undergroundWaterLevel).join(), n = FACILITY_MAP.rooms.find(x => x.id === 'sd_west_walk_n2');
            return { there: !!b, over: b && b.room, wide: b && b.x1 - b.x0, level: b && b.h === facilityHeightAt(b.x0 + 1.5, b.y0 - 1, _fp.F), ways: _fp.F.connections.filter(c => c.deck === 'sd_west_bridge').map(c => c.rooms.find(x => x !== b.room)).sort().join(), lv, label: n.label,
                reach: ['sd_west_walk_n2', 'sd_west_walk_s2', 'sd_west_hall', 'sd_sw_storage', 'sd_junction_ring_w'].map(__reach), bed: __walk('sd_west_channel2_water') }; })()`);
        same(r.there, true, 'the bridge'); same(r.over, 'sd_west_channel2', 'over'); same(r.wide, 4, 'its width'); same(r.level, true, 'at the walkways\' height'); same(r.label, 'West Channel', 'its place name');
        same(r.ways, 'sd_west_walk_n2,sd_west_walk_s2', 'the walkways it joins'); same(r.lv, 'high,high,high', 'the water');
        same(JSON.stringify(r.reach), '[true,true,true,true,true]', 'reached from the West Entrance'); same(r.bed, false, 'the water beside it walked at HIGH');
    });
    check('THE CASINO (the owner, 2026-12-18: the Northwest Gallery, "Grow the room north", "Room and scenery"): the gallery named The Casino, grown north; ACE (his piece\'s kind still jackpot) behind his counter, a roulette table and five slot machines on its north wall, each drawn from its casino model; reached from the West Entrance up its flight; ACE\'s counter, the roulette table and the hold\'em table stations (his blackjack and the wheel, 2026-12-18; hold\'em, 2026-12-24), the slot machines scenery', () => {
        const r = G.J(`(function(){ undergroundPlace(); const room = FACILITY_MAP.rooms.find(x => x.id === 'sd_nw_gallery'), ys = room.polygon.map(q => q[1]), mine = FACILITY_MAP.props.filter(o => o.room === 'sd_nw_gallery' && /^sd_casino_/.test(o.id));
            return { label: room.label, deep: (Math.max(...ys) - Math.min(...ys)) / 20, kinds: mine.map(o => o.kind).sort().join(), fam: [...new Set(mine.map(o => PS_FAMILY[o.kind]))].join(), drawn: mine.every(o => typeof PROP_ATLAS !== 'undefined' && PROP_ATLAS.casino && Object.keys(PROP_ATLAS.casino.cells).some(n => n.split('.')[0] === o.kind)),
                reach: __reach('sd_nw_gallery'), st: _fp.stations.filter(st => st.room === 'sd_nw_gallery').map(st => st.prop + ':' + st.kind).join() }; })()`);
        same(r.label, 'The Casino', 'its name'); ok(r.deep >= 8, 'grown north: ' + r.deep + ' tiles deep');
        same(r.kinds, 'casino_counter,holdem_table,jackpot,roulette_table,slot_machine,slot_machine,slot_machine,slot_machine,slot_machine', 'its pieces'); same(r.fam, 'casino', 'their sheet'); same(r.drawn, true, 'each drawn from its model');
        same(r.reach, true, 'reached from the West Entrance'); same(r.st, 'sd_casino_counter:blackjack,sd_casino_roulette:roulette,sd_casino_holdem:holdem', 'the stations in it');
    });
    check('ACE\'S BLACKJACK (he was JACKPOT till 2026-12-29; the owner, 2026-12-18: "JACKPOT deals it", "Conduit-style deck", "Win credits, bet shards", "21 plus elements"): his counter opens the table; the deck is 1 to 11 in the six element suits; he hits to 17; a bust loses the bet, a win gives the shards back and pays credits, two-card 21 half as much again, one suit double, a tie the shards back; no bet without the shards; the credits saved', () => {
        const r = G.J(`(function(){ const o = {}; const d = bjDeck(); o.deck = [d.length, Math.min(...d.map(c => c.n)), Math.max(...d.map(c => c.n)), [...new Set(d.map(c => c.s))].sort().join()];
            const C = (n, s) => ({ n, s: s || 'fire' }), S = (y, h, b) => { const e = bjSettle(y, h, b); return [e.result, e.shards, e.credits].join(':'); };
            o.settle = [S([C(10), C(5), C(9)], [C(10), C(7)], 10), S([C(10, 'ice'), C(9)], [C(10), C(7)], 10), S([C(10, 'ice'), C(11)], [C(10), C(7)], 10), S([C(10), C(9)], [C(10, 'ice'), C(7)], 10), S([C(10, 'ice'), C(8)], [C(10), C(8)], 10), S([C(10, 'ice'), C(6)], [C(10), C(8)], 10), S([C(10, 'ice'), C(6)], [C(10), C(8), C(9)], 10)];
            shardCount = 5; o.poor = bjDeal(10).ok; shardCount = 100; casinoCredits = 0; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
            o.deal = bjDeal(25, rnd).ok; o.after = shardCount; bjStand(); const s = bjState(); o.dealer = bjValue(s.him) >= 17; o.end = s.over; o.paid = shardCount === 75 + s.end.shards && casinoCredits === s.end.credits;
            casinoCredits = 42; o.saved = facilitySaveCollect().casino.credits; casinoApply({ credits: 'x' }); o.bad = casinoCredits; casinoApply({ credits: 9 }); o.load = casinoCredits;
            const st = _fp.stations.find(x => x.id === 'st_casino_blackjack'); o.kind = STATION_KINDS.blackjack.verb; o.open = !!(st && STATION_KINDS.blackjack.use(st).ok) && bjOpen; bjClose(); o.shut = bjOpen; return o; })()`);
        same(JSON.stringify(r.deck), JSON.stringify([66, 1, 11, 'core,electric,fire,flux,ice,toxic']), 'the deck');
        same(r.settle.join(' '), 'lose:0:0 win:10:10 win:10:15 win:10:20 push:10:0 lose:0:0 win:10:10', 'bust, win, blackjack, one suit, tie, lose, he busts');
        same(r.poor, false, 'a bet without the shards'); same(r.deal, true, 'a bet'); same(r.after, 75, 'the bet taken'); same(r.dealer && r.end && r.paid, true, 'he hits to 17, the hand settled and paid');
        same([r.saved, r.bad, r.load].join(), '42,0,9', 'the credits saved, a bad save read as none'); same(r.kind, 'PLAY BLACKJACK', 'its verb'); same(r.open, true, 'the counter opens the table'); same(r.shut, false, 'closed');
    });
    check('ACE\'S FACE (the owner, 2026-12-29: "Old score board ascii", "A", three big characters; "His name isn\'t Jackpot", then ACE): every mood three characters of his bulbs, each seven bulbs wide and inside its reel; the table\'s four moods among them; a hand\'s end changes his mood once; no sign of his old name at the table', () => {
        const r = G.J(`(function(){ const o = {}; o.moods = Object.keys(ACE_MOODS).length; o.short = Object.entries(ACE_MOODS).filter(q => q[1].length !== 3 || [...q[1]].some(c => !ACE_CH[c])).map(q => q[0]).join();
            o.wide = Object.entries(ACE_CH).filter(q => q[1][1].some(w => w.length !== ACE_NX) || q[1][0] + q[1][1].length > ACE_NY).map(q => q[0]).join(); o.four = Object.values(BJ_MOODS).filter(m => !ACE_MOODS[m]).join();
            shardCount = 100; const n = aceView().n; bjDeal(10, () => 0.3); const mid = aceView().n; if (!bjState().over) bjStand(); o.turn = [mid - n <= 1, aceView().n - n, aceView().mood === BJ_MOODS[bjState().mood], aceView().credits === casinoCredits].join();
            o.name = STATION_KINDS.blackjack.name; o.why = bjSettle([{ n: 5, s: 'ice' }], [{ n: 10, s: 'ice' }], 10).why; return o; })()`);
        same(r.moods, 14, 'his moods'); same(r.short, '', 'a mood without its three characters'); same(r.wide, '', 'a character too big for its reel'); same(r.four, '', 'a mood of the table he has not'); same(r.turn, 'true,1,true,true', 'his mood at a hand\'s end'); same(r.name, "ACE'S TABLE", 'his table'); same(r.why, 'ACE WINS', 'his win');
    });
    check('THE ROULETTE WHEEL (the owner, 2026-12-18: "Elements", "Nobody", "Bet one element"): the table opens the wheel; its slots the six elements and HOUSE; a bet on one element; the ball landing on it gives the shards back and pays five times the bet in credits, elsewhere the bet is lost; no bet on HOUSE, on nothing, or without the shards', () => {
        const r = G.J(`(function(){ const o = { slots: rlSlots().join() }; shardCount = 100; casinoCredits = 0; const at = k => () => (k + 0.5) / 7;
            o.win = [rlSpin('ice', 10, at(rlSlots().indexOf('ice'))).win, shardCount, casinoCredits]; o.lose = [rlSpin('ice', 10, at(rlSlots().indexOf('house'))).land, shardCount, casinoCredits];
            o.no = [rlSpin('house', 10).ok, rlSpin(null, 10).ok, rlSpin('fire', 7).ok]; shardCount = 5; o.poor = rlSpin('fire', 10).ok;
            const st = _fp.stations.find(x => x.id === 'st_casino_roulette'); o.verb = STATION_KINDS.roulette.verb; o.open = !!(st && STATION_KINDS.roulette.use(st).ok) && rlOpen && !bjOpen; rlClose(); o.shut = rlOpen; return o; })()`);
        same(r.slots, 'fire,electric,ice,flux,core,toxic,house', 'the slots'); same(r.win.join(), 'true,100,50', 'a win'); same(r.lose.join(), 'house,90,50', 'a loss');
        same(r.no.join() + ',' + r.poor, 'false,false,false,false', 'bets refused'); same(r.verb, 'PLAY ROULETTE', 'its verb'); same(r.open, true, 'the table opens the wheel'); same(r.shut, false, 'closed');
    });
    check('THE BANNED SHELF (the owner, 2026-12-19: "Pick any, fixed price", "~100 credits", "As many as you buy", "Deck refused"): ACE\'s counter sells the four banned cards (OVERDRAFT was a fifth from 2026-12-29 to 2027-01-02) for 100 credits each, as many as you pay for; a deck holding one is refused by a robot upstairs, not in The Underground', () => {
        const r = G.J(`(function(){ const o = { shelf: casinoShelf().join() }; const id = 'house_rules', had = tacticOwned(id); casinoCredits = 50; o.poor = casinoBuy(id).why; casinoCredits = 250;
            o.buy = [casinoBuy(id).ok, casinoBuy(id).ok, casinoBuy(id).ok, tacticOwned(id) - had, casinoCredits].join(); o.not = casinoBuy('focus').why;
            const d = deckActive(), was = d.cards['tactic:' + id]; d.cards['tactic:' + id] = 1; undergroundPlace(); o.under = circuitDeckBanned();
            __through('portal_underground_arena'); o.up = circuitDeckBanned(); const rb = _ci.robots.find(q => !q.lead); if (rb) { __put(rb.x + 0.5, rb.y); o.refused = circuitChallenge(rb.id); } else o.refused = 'no robot';
            if (was) d.cards['tactic:' + id] = was; else delete d.cards['tactic:' + id]; o.clean = circuitDeckBanned(); tacticAdd(id, had - tacticOwned(id)); return o; })()`);
        same(r.shelf, 'sure_thing,all_nighter,house_rules,cash_out', 'the shelf'); same(r.poor, 'NEED 100 CREDITS', 'without the credits'); same(r.buy, 'true,true,false,2,50', 'two bought, the third refused');
        same(r.not, 'NOT ON THE SHELF', 'a card not banned'); same(r.under, false, 'in The Underground: allowed'); same(r.up, true, 'upstairs: refused'); same(r.refused, false, 'a robot challenge upstairs'); same(r.clean, false, 'the card out of the deck: allowed');
    });
    check('  …and the central channel\'s culvert shut (LOW, its bed floor); the pool drained (its bed floor), not twice', () => {
        const r = G.J(`(function(){ const o = { north: [sewerDungeonCulvertToggle('sd_culvert_north'), undergroundWaterLevel('sd_culvert_north'), __walk('sd_central_channel_water')] };
            o.drain = [sewerDungeonDrain(), sewerDungeonDrained(), __walk('sd_drain_pool_water'), undergroundWaterLevel('sd_culvert_drain')]; o.again = sewerDungeonDrain(); return o; })()`);
        same(JSON.stringify(r.north), JSON.stringify([true, 'low', true]), 'the central channel'); same(JSON.stringify(r.drain), JSON.stringify([true, true, true, 'low']), 'the drain'); same(r.again, false, 'drained twice');
    });
    check('THE RESET: coming down from the arena the water is HIGH again everywhere, the pool full, the switches up', () => {
        const r = G.J(`(function(){ __through('portal_underground_arena'); const o = { up: [undergroundWaterLevel('sd_culvert_north'), sewerDungeonDrained()] }; __through('portal_arena_sewers');
            o.down = [['sd_culvert_north', 'sd_culvert_west', 'sd_culvert_drain'].map(undergroundWaterLevel).join(), sewerDungeonDrained(), __walk('sd_central_channel_water'), __walk('sd_drain_pool_water'), facilityPropState('sd_valve_north')]; return o; })()`);
        same(JSON.stringify(r.up), JSON.stringify(['low', true]), 'gone up: as left'); same(JSON.stringify(r.down), JSON.stringify(['high,high,high', false, false, false, 'up']), 'come down');
    });

    group('THE SAVE');
    const SV = G.J(`(function(){ sewerDungeonCulvertToggle('sd_culvert_west'); sewerDungeonDrain(); const c = partyRoomCells('sd_west_channel')[3]; __put(c[0], c[1]); _fp.saveReady = true; return facilitySaveCollect(); })()`);
    check('kept: the culverts shut, the pool drained (no mech charges); put back, the water as it was and you on the bed you stood on', () => {
        same(JSON.stringify(SV.underground), JSON.stringify({ shut: ['sd_culvert_west'], drained: 1 }), 'the record');
    });
    const RE = await boot({ conduit_fp_save: JSON.stringify(SV) }), OLDUSED = await boot({ conduit_fp_save: JSON.stringify(Object.assign({}, SV, { underground: Object.assign({}, SV.underground, { used: 2 }) })) });
    check('  …loaded: the West Channel LOW, the pool drained, you in the West Channel\'s bed; a record of the first build with its mech charges spent (`used`) loads the same, and saved again has no `used`', () => {
        const q = `({ lv: undergroundWaterLevel('sd_culvert_west'), dr: sewerDungeonDrained(), room: __room() })`, r = RE.J(q);
        same(JSON.stringify(r), JSON.stringify({ lv: 'low', dr: true, room: 'sd_west_channel' }), 'loaded'); same(JSON.stringify(OLDUSED.J(q)), JSON.stringify(r), 'an old record with `used`');
        same(JSON.stringify(OLDUSED.J(`(function(){ _fp.saveReady = true; return facilitySaveCollect().underground; })()`)), JSON.stringify({ shut: ['sd_culvert_west'], drained: 1 }), 'saved again');
        same(RE.errs.concat(OLDUSED.errs).join(' | '), '', 'errors');
    });
    const OLDSV = Object.assign({}, SV); delete OLDSV.underground; const BAD = Object.assign({}, SV, { underground: { shut: ['nope', 7], drained: 'x', used: 99 } }), BAD2 = Object.assign({}, SV, { underground: 'junk' });
    const RO = await boot({ conduit_fp_save: JSON.stringify(Object.assign(OLDSV, { at: [0, 0] })) }), RB = await boot({ conduit_fp_save: JSON.stringify(BAD) }), RB2 = await boot({ conduit_fp_save: JSON.stringify(BAD2) });
    check('a game saved before (no record), and a record that is nonsense: the water as found (or only what makes sense), no error', () => {
        same(JSON.stringify(RO.J(WATER)), JSON.stringify(['high,high,high', false]), 'saved before');
        same(JSON.stringify(RB.J(WATER)), JSON.stringify(['high,high,high', false]), 'nonsense');
        same(JSON.stringify(RB2.J(WATER)), JSON.stringify(['high,high,high', false]), 'junk');
        same(RO.errs.concat(RB.errs, RB2.errs).join(' | '), '', 'errors');
    });
    // a game saved in the old Sewers (with ?oldsewers, as the game was): standing on their north ledge, the quest line under way, a follower holding them
    const OS = OLD.J(`(function(){ const p = _fp.portals.find(q => q.room === 'sewers'); __put(p.ax, p.ay); __tick(30); const Q = questState('purify'); Q.discoveredAt = 5; Q.turnedInAt = 9; Q.moduleAt = 10; Q.installedAt = 11; Q.cycleLeft = 900;
        followers[0].post = 'sewers'; _fp.saveReady = true; return facilitySaveCollect(); })()`);
    const LO = await boot({ conduit_fp_save: JSON.stringify(OS) });
    check('a game saved standing in the old Sewers loads in the arena in front of the culvert down, its follower holding them holding The Underground, no error', () => {
        const r = LO.J(`(function(){ const a = _fp.portals.find(p => p.id === 'portal_arena_sewers'); return { room: __room(), at: Math.hypot(player.x - a.ax, player.y - a.ay) < 0.01, post: followers.find(f => f.post) ? followers.find(f => f.post).post : null }; })()`);
        same(JSON.stringify(r), JSON.stringify({ room: 'arena', at: true, post: 'underground' }), 'where it loads'); same(LO.errs.join(' | '), '', 'errors');
    });

    const OSW = await boot({}, '?oldsewers');   /* (the old Sewers, the suites' switch: what their purification opened waits for it) */
    group('THE OLD SEWER QUEST LINE, PUT AWAY');
    check('with its room gone it is not under way, not on the plate, not in QUESTS, not marked, and the bench has nothing to analyse; what was earned stays; twenty seconds of play throw nothing', () => {
        const r = LO.J(`(function(){ const Q = questState('purify'), o = { active: questActive('purify'), obj: questObjective(), box: questBoxSections().map(s => s.id).filter(id => id === 'purify'), bench: [questBenchVerb(), questBenchCan().ok], kept: [Q.discoveredAt, Q.installedAt, Q.cycleLeft] };
            Q.purifiedAt = 1; o.done = questDone('purify'); o.active2 = questActive('purify'); Q.purifiedAt = 0; for (let i = 0; i < 1200; i++) _simStep(false); _simStep(true); o.kept2 = [Q.discoveredAt, Q.purifiedAt, Q.cycleLeft]; return o; })()`);
        same(r.active, false, 'under way'); same(r.obj, null, 'on the plate'); same(r.box.length, 0, 'in QUESTS'); same(JSON.stringify(r.bench), JSON.stringify(['NOTHING TO ANALYSE', false]), 'the bench');
        same(JSON.stringify(r.kept), JSON.stringify([5, 11, 900]), 'the record'); same(r.done, true, 'earned, not kept'); same(r.active2, false, 'a finished one under way'); same(JSON.stringify(r.kept2), JSON.stringify([5, 0, 900]), 'marked or run while put away');
        same(LO.errs.join(' | '), '', 'errors');
    });
    check('the one afloat in Round Junction\'s pool (the owner, 2026-12-29: "The explosive flask is supposed to be floating in the water"): in the water, no FLUX MOVE; seen and shot over the railing from the walkway, which is still not walked through', () => {
        const r = G.J(`(function(){ const F = _fp.F, s = F.solids.find(q => q.id === 'sd_pup_flask'), c = hazardCentre(s); return { room: s.room, flux: !!fluxObject(s.id), far: hazardTarget(s).farR, sees: facilitySees(-204, 308, c[0], c[1], F), shot: facilityShotReach(-204, 308, c[0], c[1], F) >= Math.hypot(-204 - c[0], 308 - c[1]) - 1, step: facilityCanStep(-204, 307.4, -204, 306, F) }; })()`);
        same(JSON.stringify(r), JSON.stringify({ room: 'sd_junction_nest', flux: false, far: 9, sees: true, shot: true, step: false }), 'the floating flask');
    });
    check('WHAT THE PURIFICATION OPENED, OPEN FROM THE START (the owner, 2026-12-07: "Open from the start"): in a new game Series 2 is on sale, BLOOM\'s cards and breeding are ready, Side Quest sells his toxic and BLOOM Player cards (the arena\'s tanks and the ant raids went with the creatures, 2026-12-11); with ?oldsewers they wait for the purification as before', () => {
        const q = `(function(){ return { pack2: equipPackLocked(EQUIP_PACK2), bloom: convertReady(), side: sqStock().length, lounge: sqSewersDone(), open: purifyOpen() }; })()`;
        const r = G.J(q);
        same(JSON.stringify(r), JSON.stringify({ pack2: false, bloom: true, side: 0, lounge: true, open: true }), 'a new game (Side Quest\'s six Player cards out for now, the owner, 2026-12-21)');
        const o = OSW.J(q);
        same(JSON.stringify([o.pack2, o.bloom, o.side, o.lounge, o.open]), JSON.stringify([true, false, 0, false, false]), 'the old Sewers, before the purification');
    });
    check('a new game: fifteen seconds of play in The Underground and in the arena throw nothing; the room tag reads its pieces\' names', () => {
        const r = G.J(`(function(){ undergroundPlace(); for (let i = 0; i < 900; i++) _simStep(false); _simStep(true); const n = facilityZoneName(); const a = _fp.portals.find(p => p.id === 'portal_arena_sewers'); __put(a.ax, a.ay + 2); for (let i = 0; i < 900; i++) _simStep(false); _simStep(true); return n; })()`);
        ok(/West|Underground|Channel/.test(r), 'the tag: ' + r); same(G.errs.join(' | '), '', 'errors');
    });

    group('IN A REAL BROWSER: THE 3D VIEW (?engine=3d&battles=cards, the players\' game off the web)');
    const P = realPage('dev&engine=3d&battles=cards', `(function wait(n) {
        var ready = typeof STARTUP !== 'undefined' && (STARTUP.state === 'done' || STARTUP.state === 'failed') && typeof VIEW3D !== 'undefined' && (VIEW3D.state === 'ready' || VIEW3D.state === 'failed');
        if (!ready && n < 1200) return setTimeout(function () { wait(n + 1); }, 100);
        var out = { view: VIEW3D.state };
        try { facilityBlackoutSet(false); gameState.running = true; if (_fp.tut && _fp.tut.script) { _fp.tut.script.step = TUT_STEPS.length; _fp.tut.script.doneAt = 3; }
          var V = VIEW3D.view, step = function (k) { for (var i = 0; i < k; i++) { if (V && V.dry) V.dry(i < k - 1); render(); } };
          undergroundPlace(); step(3); out.showing = view3dShowing(); out.room = (facilityRoomAt(player.x, player.y, _fp.F) || {}).id;
          var sd = _fp.F.rooms.filter(function (r) { return r.id.slice(0, 3) === 'sd_'; }); out.pieces = sd.filter(function (r) { return !r.raw.stage; }).length; out.unbuilt = sd.filter(function (r) { return !V.covers(r.id); }).map(function (r) { return r.id; });
          var L = V.world.sewerLook; out.lookErr = V.world.sewerLookError || null; out.hex = L ? L.checks.hexTiles : null;
          sewerDungeonCulvertToggle('sd_culvert_west'); step(3); out.low = undergroundWaterLevel('sd_culvert_west'); sewerDungeonCulvertToggle('sd_culvert_west'); step(3);
          var c = partyRoomCells('sd_nw_gallery'), A = V.world.bodega && V.world.bodega.ace; out.bodega = V.world.bodegaError || null; out.ace = !!A;
          if (A) { player.x = player.targetX = player.visualX = c[60][0]; player.y = player.targetY = player.visualY = c[60][1]; player.fpPath = null; casinoCredits = 64; step(110); aceFeel('angry'); step(4); out.turning = A.reels.map(function (q) { return q.blur.visible; }).join(); step(170); out.face = [A.mood, A.had(), A.reels.map(function (q) { return q.land.visible; }).join()].join(); }
        } catch (e) { out.threw = String(e && e.stack || e).slice(0, 600); }
        out.errs = window.__errs.slice(0, 6); var pre = document.createElement('pre'); pre.id = '__ep'; pre.style.display = 'none'; pre.textContent = JSON.stringify(out); document.body.appendChild(pre);
    })(0);`);
    check('the view shows at the West Entrance; every piece of The Underground is built (none left to the 2D), the hex tiles laid over the floors, the water turned LOW and back, no error', () => {
        if (P === null) { console.log('       (no Chromium here: not run)'); return; }
        ok(!P.none, 'the page left no result'); same(P.threw || '', '', 'it threw'); same((P.errs || []).join(), '', 'page errors'); same(P.view, 'ready', 'the view'); same(P.lookErr, null, 'the sewer look failed');
        same(P.showing, true, 'the view is not showing in ' + P.room); same(P.pieces, 53, 'its pieces'); same(P.unbuilt.join(), '', 'pieces not built'); ok(P.hex >= 40, 'the hex tiles laid over ' + P.hex + ' floors'); same(P.low, 'low', 'the water');
    });
    check('THE CASINO, a bodega (view3d/bodega.js) and ACE\'s scoreboard over his counter (view3d/ace.js): built with no error; the table leaves him angry and his three reels turn, then land on it; YOU shows your credits', () => {
        if (P === null) { console.log('       (no Chromium here: not run)'); return; }
        same(P.bodega, null, 'the casino failed'); same(P.ace, true, 'no scoreboard'); same(P.turning, 'true,true,true', 'his reels turning'); same(P.face, 'ANGRY,64,true,true,true', 'his mood, your credits, the reels landed');
    });

    console.log('\n' + (failures ? failures + ' FAILING' : 'all passed'));
    failLoudExit(failures);
})().catch(failLoudCatch);

// the game's page in a real browser (software WebGL), as tests/engineplan.js runs it; its result is a hidden block (run once more if it left none: a loaded run's clock)
function findChromium() {
    const fromEnv = process.env.CHROMIUM_PATH; if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
    const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; let dirs = [];
    try { dirs = fs.readdirSync(base); } catch (e) { return null; }
    for (const d of dirs.filter(d => d.startsWith('chromium')).sort().reverse()) for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/headless_shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) { const p = path.join(base, d, rel); if (fs.existsSync(p)) return p; }
    for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return p;
    return null;
}
function realPage(query, post) { const r = onePage(query, post); return r && r.none ? onePage(query, post) : r; }
function onePage(query, post) {
    const bin = findChromium(); if (!bin) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ug-')), file = path.join(dir, 'game.html'), prof = path.join(dir, 'profile');
    fs.writeFileSync(file, rd('game.html').replace(/<head>/i, '<head><base href="file://' + ROOT + '/"><script>window.__errs = []; window.addEventListener("error", function (e) { window.__errs.push(String(e.message)); }); (function () { var ce = console.error; console.error = function () { window.__errs.push(Array.prototype.slice.call(arguments).join(" ")); ce.apply(console, arguments); }; })();</script>').replace(/<\/body>/i, () => '<script>' + post + '</script></body>')); let dom = '';
    try { dom = execFileSync(bin, ['--headless=new', '--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--user-data-dir=' + prof, '--window-size=1180,820', '--virtual-time-budget=60000', '--dump-dom', 'file://' + file + '?' + query], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { dom = (e && e.stdout) || ''; }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    const m = dom.match(/<pre id="__ep"[^>]*>([\s\S]*?)<\/pre>/); return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')) : { none: true };
}
