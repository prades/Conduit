// ─────────────────────────────────────────────────────────
//  THE WALL-THICKNESS PASS: the building is spaced out so every wall between two rooms is a solid band ONE TILE thick
// ─────────────────────────────────────────────────────────
// js/facilitymap.js is the SKETCH layout: rooms touch, so a wall between two of them is a line. This pass runs once at load, before the map is compiled, and makes the building as it is BUILT:
//   - rooms are slid apart so that wherever two rooms shared a solid wall there is now a one-tile gap: the wall's thickness (a wall is a band of solid between the rooms' edges);
//   - every room keeps its interior size (the hallway stays six tiles wide); the facility simply gets a little bigger;
//   - a door between two such rooms is a one-tile tunnel through the band (it is cut into one room's outline, so the existing door logic is unchanged);
//   - props, decor, fixtures and ramps move with their room; doors, windows and the stairs are re-placed by hand below.
// Glass (the lab's and the show room's windows) and the open stair mouth stay a thin line: no band there.
// Everything is in sketch pixels (20 to a tile). The table below is the whole layout change: edit it and nothing else.

// THE HEXAGON GROUND FLOOR, WHILE IT IS BUILT (docs/FACILITY.md, "The hexagon ground floor"; js/hexfloormap.js, made by tools/hexfloor.js): with ?hexfloor in the address the floor stands IN PLACE OF
// today's ground floor, before the building pass (js/facilitygrow.js) runs. Today's rooms it has no place for go, with everything that names them; the rooms it takes the ids of (the Crystal Chamber,
// the Server Room, the Warehouse, the hallway, the Lounge) get its outlines, and everything that stood in them goes but what it keeps (the hallway's door and steps down into the arena) and the
// rooms' floor looks; its own new rooms, ways, stairs and the Experiment Lab's new place are added. Without the switch the map is exactly as it was. (Here, not in the data file: that one holds data only.)
function hexFloorApply(M, H) {
    const gone = new Set(H.removes), repl = new Set(H.replaces), keep = new Set(H.keep), byId = new Map(H.rooms.map(r => [r.id, r]));
    M.rooms = M.rooms.filter(r => !gone.has(r.id)).map(r => repl.has(r.id) ? Object.assign({}, r, { objects: [] }, byId.get(r.id)) : r);
    for (const r of H.rooms) if (!repl.has(r.id)) M.rooms.push(Object.assign({}, r));
    const rn = H.rename || {}; for (const k of Object.keys(M)) if (Array.isArray(M[k])) for (const o of M[k]) if (o && keep.has(o.id) && Array.isArray(o.rooms)) o.rooms = o.rooms.map(r => rn[r] || r);   /* (what is kept names the floor where it named a room that goes) */
    const drop = new Set(H.drop || []); for (const k of Object.keys(M)) if (Array.isArray(M[k])) M[k] = M[k].filter(o => !o || !drop.has(o.id));
    const hit = id => gone.has(id) || repl.has(id);
    const names = o => [o.room, o.toRoom, o.via].concat(o.rooms || []).filter(x => typeof x === "string");
    for (const k of Object.keys(M)) {
        if (k === "rooms" || k === "levels" || !Array.isArray(M[k])) continue;
        M[k] = M[k].filter(o => !o || typeof o !== "object" || keep.has(o.id) || (k === "floors" ? !gone.has(o.room) : k === "interiors" ? !gone.has(o.id) : !names(o).some(hit)));
    }
    if (M.candidates) for (const k of Object.keys(M.candidates)) if (Array.isArray(M.candidates[k])) M.candidates[k] = M.candidates[k].filter(o => !names(o).some(hit));
    for (const k of ["interiors", "openings", "connections", "portals", "props", "stations", "pickups"]) for (const e of H[k] || []) M[k].push(Object.assign({}, e, e.poly ? { poly: e.poly.map(q => q.slice()) } : {}));   /* (props and stations: its furnishing; pickups: the mech's parts by its mech bay, 2026-12-05) */
    // THE CARD SHOP'S COUNTER (docs/CARD-SHOP.md, stage 2): the kiosk the Stocker stands behind is a station (js/stations.js STATION_KINDS.card_shop); added here, not in the made map (furnishing.json has today's stations only)
    if (M.props.some(p => p.id === "hx_pay_kiosk_1") && !M.stations.some(s => s.id === "st_card_shop")) M.stations.push({ id: "st_card_shop", room: "lab_hallway", prop: "hx_pay_kiosk_1", kind: "card_shop" });
    // (and what named what went: a station of a prop that is gone, a doorway whose other end is gone, a connection of an opening, a portal or a ramp that is gone)
    const props = new Set(M.props.map(p => p.id)), ports = new Set(M.portals.map(p => p.id));
    M.stations = M.stations.filter(s => (!s.prop || props.has(s.prop)) && s.kind !== "junction");   /* (THE MAIN POWER JUNCTION is decoration for now: the floor is powered from the start, the switch of 2026-12-12; its prop stays, lit) */
    M.portals = M.portals.filter(p => ports.has(p.to));
    const ops = new Set(M.openings.map(o => o.id)), ramps = new Set(M.ramps.map(r => r.id)); ports.clear(); for (const p of M.portals) ports.add(p.id);
    M.connections = M.connections.filter(c => (!c.opening || ops.has(c.opening)) && (!c.portal || ports.has(c.portal)) && (!c.ramp || ramps.has(c.ramp)));
    // (a part of the map of its own whose every way in is gone: left out too, with all it holds)
    const group = new Map(); for (const i of M.interiors) { const k = String(i.offset); if (!group.has(k)) group.set(k, []); group.get(k).push(i.id); }
    const cut = new Set(); for (const ids of group.values()) if (!M.portals.some(p => ids.includes(p.room))) for (const id of ids) cut.add(id);
    if (cut.size) { M.rooms = M.rooms.filter(r => !cut.has(r.id)); M.interiors = M.interiors.filter(i => !cut.has(i.id));
        for (const k of Object.keys(M)) if (k !== "rooms" && k !== "levels" && Array.isArray(M[k])) M[k] = M[k].filter(o => !o || typeof o !== "object" || !names(o).some(id => cut.has(id)));
        const pk = new Set(M.props.map(p => p.id)); M.stations = M.stations.filter(s => !s.prop || pk.has(s.prop)); M._hexCut = Array.from(cut); }
    for (const i of M.interiors) if (i.under && gone.has(i.under)) i.under = H.rooms[0].id;   /* (a part of the map drawn under a room that went: under the one floor now) */
    for (const r of M.relays || []) { if (Array.isArray(r.powers)) r.powers = r.powers.filter(id => M.rooms.some(q => q.id === id)); if (Array.isArray(r.feeds)) r.feeds = r.feeds.filter(id => M.props.some(q => q.id === id)); }   /* (a relay that stays no longer names a room or a prop that went) */
    M._hexFloor = new Set(H.rooms.map(r => r.id));
    return M;
}

// THE UNDERGROUND IN PLACE OF THE OLD SEWERS (docs/SEWER-DUNGEON.md, "As built: The Underground"; the owner, 2026-12-07: "Replace for everyone", and of the old Sewers, 2026-11-21: "Replace outright"):
// the sewer dungeon's rooms are in the map (js/facilitymap.js SEWER_DUNGEON_ON, js/sewerdungeonmap.js); this takes the old Sewers out, the room `sewers` and everything that names it (its water,
// bridges, gates, pumps, valves, the Nest's dam, the purifier mount, the sample, the launcher site, the rubble, the corrosive flask, its lights and dressing), and points what is kept at
// The Underground: the arena's culvert (portal_arena_sewers) comes out at its West Entrance, the subway's stairs up (portal_subway_sewers) at its Subway Exit, both named THE UNDERGROUND; the
// Armory Relay that powered the Sewers powers it (its pieces share one light, js/facilitystyle.js _fpLightKey); the subway is drawn under the arena. Where the old Sewers lay is kept
// (M._oldSewers, in sketch px as built) so a game saved standing in them is put by the way down (js/facilitysave.js). Here, not in the data file: that one holds data only.
function undergroundApply(M) {
    const OLD = "sewers", room = M.rooms.find(r => r.id === OLD), inter = (M.interiors || []).find(i => i.id === OLD); if (!room) return M;
    if (inter && Array.isArray(room.polygon)) { const o = inter.offset || [0, 0], xs = room.polygon.map(q => q[0] + o[0]), ys = room.polygon.map(q => q[1] + o[1]); M._oldSewers = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
    const names = o => [o.room, o.toRoom, o.via].concat(o.rooms || []).filter(x => typeof x === "string"), keep = new Set(["portal_arena_sewers", "portal_subway_sewers"]);
    M.rooms = M.rooms.filter(r => r.id !== OLD);
    for (const k of Object.keys(M)) {
        if (k === "rooms" || k === "levels" || !Array.isArray(M[k])) continue;
        M[k] = M[k].filter(o => !o || typeof o !== "object" || keep.has(o.id) || (k === "interiors" ? o.id !== OLD : !names(o).includes(OLD)));
    }
    if (M.candidates) for (const k of Object.keys(M.candidates)) if (Array.isArray(M.candidates[k])) M.candidates[k] = M.candidates[k].filter(o => !names(o).includes(OLD));
    for (const i of M.interiors) if (i.under === OLD) i.under = "arena";
    for (const p of M.portals) { if (p.id === "portal_arena_sewers") { p.to = "portal_underground_arena"; p.label = "THE UNDERGROUND"; } if (p.id === "portal_subway_sewers") { p.to = "portal_underground_subway"; p.label = "THE UNDERGROUND"; } }
    for (const r of M.relays || []) if (Array.isArray(r.powers) && r.powers.includes(OLD)) r.powers = r.powers.map(id => id === OLD ? "sd_west_walk_n" : id);
    // THE CASINO'S BLACKJACK (docs/FACILITY-CIRCUIT.md §0; the owner, 2026-12-18): JACKPOT's counter is a station (js/casino.js STATION_KINDS.blackjack)
    // THE RUBBLE IN THE WAY TO GRAVEL is used as a station is (js/techabilities.js STATION_KINDS.rubble; the owner, 2027-01-01, of the old press-and-hold ring on it: "It's using that old style [...] I'm mad if I see that in my game")
    if (M.props.some(p => p.id === "sd_rubble_east") && !M.stations.some(s => s.id === "st_ug_rubble")) M.stations.push({ id: "st_ug_rubble", room: "sd_er_approach", prop: "sd_rubble_east", kind: "rubble" });
    if (M.props.some(p => p.id === "sd_casino_counter") && !M.stations.some(s => s.id === "st_casino_blackjack")) M.stations.push({ id: "st_casino_blackjack", room: "sd_nw_gallery", prop: "sd_casino_counter", kind: "blackjack" });
    // NO REFUNDS (docs/FACILITY-CIRCUIT.md §0; the owner, 2026-12-28): the vending machine in Southwest Storage is a station (js/norefunds.js STATION_KINDS.no_refunds)
    if (M.props.some(p => p.id === "sd_norefunds") && !M.stations.some(s => s.id === "st_no_refunds")) M.stations.push({ id: "st_no_refunds", room: "sd_sw_storage", prop: "sd_norefunds", kind: "no_refunds" });
    if (M.props.some(p => p.id === "sd_casino_roulette") && !M.stations.some(s => s.id === "st_casino_roulette")) M.stations.push({ id: "st_casino_roulette", room: "sd_nw_gallery", prop: "sd_casino_roulette", kind: "roulette" });   // (its wheel: js/casino.js STATION_KINDS.roulette)
    // THE HOLD'EM TABLE (docs/FACILITY-CIRCUIT.md §0; the owner, 2026-12-24: a table on the map in the casino, the game zooms into it, and the table is "the
    // actual table that they use for the game"): its own oval poker-table model (design/props/models/casino.js holdem_table.4x3) east of JACKPOT's counter,
    // its station opens js/holdem.js, which zooms the camera into this table as the grey shadow-ball robots show up at its seats.
    const heProp = M.props.find(p => p.id === "sd_casino_holdem");
    if (!heProp) M.props.push({ id: "sd_casino_holdem", room: "sd_nw_gallery", shape: "rect", rect: [230, 170, 310, 230], status: "placed", kind: "holdem_table", note: "the hold'em table (js/holdem.js)" });
    else heProp.kind = "holdem_table";   // (a map made before the model existed drew it as the roulette table)
    if (!M.stations.some(s => s.id === "st_casino_holdem")) M.stations.push({ id: "st_casino_holdem", room: "sd_nw_gallery", prop: "sd_casino_holdem", kind: "holdem" });
    const props = new Set(M.props.map(p => p.id)); M.stations = M.stations.filter(s => !s.prop || props.has(s.prop));
    M._underground = true;
    return M;
}

(function () {
    if (typeof FACILITY_MAP === "undefined" || FACILITY_MAP._grown) return;
    const M = FACILITY_MAP, G = 20;   // G: one tile in sketch pixels, the wall's thickness
    M._grown = true;
    if (typeof SEWER_DUNGEON_ON !== "undefined" && SEWER_DUNGEON_ON && typeof SEWER_DUNGEON_MAP !== "undefined") undergroundApply(M);   // THE UNDERGROUND in place of the old Sewers, before anything below moves a room
    if (typeof HEX_FLOOR_ON !== "undefined" && HEX_FLOOR_ON && typeof HEX_FLOOR_MAP !== "undefined") hexFloorApply(M, HEX_FLOOR_MAP);   // THE HEXAGON GROUND FLOOR in place of today's, before anything below moves a room

    // THE FLUX TEST ROOM (js/facilitymap.js FLUX_LAB_MAP; js/fluxlab.js is the mode): put in the map only when the address carries ?fluxlab, before anything below carries it to its own part of the map. Without the
    // flag the map is exactly as it was.
    if (typeof FLUX_LAB_MAP !== "undefined" && typeof window !== "undefined" && window.location && /[?&]fluxlab\b/.test(window.location.search || "")) {
        const L = FLUX_LAB_MAP; M.rooms.push(L.room); M.interiors.push(L.interior);
        for (const k of ["portals", "connections", "props", "pickups", "floors", "decor"]) for (const e of L[k]) M[k].push(e);
        M._fluxLab = true;
    }
    // THE TEST CHAMBER (js/facilitymap.js TEST_CHAMBER_MAP; js/testchamber.js is the mode): put in the map only when the address carries ?testchamber, and not with the Flux test room (the two are
    // drawn in the same place). Without the flag the map is exactly as it was.
    if (typeof TEST_CHAMBER_MAP !== "undefined" && !M._fluxLab && typeof window !== "undefined" && window.location && /[?&]testchamber\b/.test(window.location.search || "")) {
        const L = TEST_CHAMBER_MAP; M.rooms.push(L.room); M.interiors.push(L.interior);
        for (const k of ["portals", "connections", "props", "pickups", "floors", "decor"]) for (const e of L[k]) M[k].push(e);
        M._testChamber = true;
    }

    // THE BATTLE STAGE (js/facilitymap.js BATTLE_STAGE_MAP; js/battlestage.js is the stage): put in the map with the hexagon floor (every address since 2026-12-12), before anything below carries it
    // to its own part of the map. The old floor (?hexfloor=off, the capsule's) keeps its battles on the map, as it was.
    if (typeof BATTLE_STAGE_MAP !== "undefined" && M._hexFloor && M._hexFloor.size) {
        const L = BATTLE_STAGE_MAP; M.rooms.push(Object.assign({}, L.room, { polygon: L.room.polygon.map(q => q.slice()) })); M.interiors.push(Object.assign({}, L.interior));
        for (const k of ["portals", "connections", "props", "pickups", "floors", "decor"]) for (const e of L[k]) M[k].push(Object.assign({}, e, e.at ? { at: e.at.slice() } : {}));
        M._battleStage = true;
        // THE UNDERGROUND'S BATTLE AREA, with it, where The Underground is in the map (js/facilitymap.js UNDER_STAGE_MAP)
        if (typeof UNDER_STAGE_MAP !== "undefined" && M.rooms.some(r => r.id === "sd_purification")) { const U = JSON.parse(JSON.stringify(UNDER_STAGE_MAP)); for (const r of U.rooms) { M.rooms.push(r); M.interiors.push({ id: r.id, under: "arena", offset: U.offset.slice() }); }
            for (const k of ["ramps", "props", "floors", "decor"]) for (const e of U[k]) M[k].push(e); M._underStage = true; }
    }

    // how far each room slides, in tiles: [x, y]. The hallway, the Lounge (the old lab's room) and the passage hold their ground (the hub); the others move away from them. The Experiment Lab (build 2026-11-13a),
    // drawn touching Teleport Room 1's west wall, slides two tiles west: one with Teleport Room 1, one for the band of wall between them.
    const SHIFT = {
        crystal_chamber: [-1, -1], teleport_room_1: [-1, 0], front_lobby: [-1, -1], security_room: [0, -1], show_room: [1, 0],
        teleport_stair_room: [0, 1], teleport_room_2: [1, 1], observation_deck: [0, 1], catwalks: [0, 1], catwalk_spur: [0, 1], arena: [0, 1], experiment_lab: [-2, 0],
    };
    // an INTERIOR (js/facilitymap.js `interiors`) is not slid but carried: to a part of the map of its own, `offset` sketch pixels from where the data draws it
    const INTERIOR = {}; for (const i of (M.interiors || [])) INTERIOR[i.id] = [i.offset[0] / G, i.offset[1] / G];
    const HEXR = M._hexFloor || new Set();   // (THE HEXAGON GROUND FLOOR's rooms, with ?hexfloor: js/facilitymap.js hexFloorApply. They are drawn where they stand, a tile off the arena; none slides or is re-drawn)
    const sh = (id) => INTERIOR[id] || (HEXR.has(id) ? null : SHIFT[id]) || [0, 0];
    const mv = (p, t) => [p[0] + t[0] * G, p[1] + t[1] * G];

    // outlines that are re-drawn rather than slid (their shapes change): Teleport Room 1 loses the nub beside the lab; the passage is one tile shorter; the hallway gives up a row at its
    // north-west corner and gains a column on its east side (against the show room's glass)
    const POLY = {
        teleport_room_1: [[165, 500], [350, 500], [350, 550], [290, 550], [290, 760], [165, 760]],
        teleport_stair_room: [[870, 620], [945, 620], [945, 760], [870, 760]],   // one row shorter, so its west wall ends where the hallway's does (no stub of wall beside the steps)
        lab_passage: [[310, 565], [410, 565], [410, 605], [310, 605]],
        lab_hallway: [[370, 410], [950, 410], [950, 600], [870, 600], [870, 760], [310, 760], [310, 630], [430, 630], [430, 640], [750, 640], [750, 530], [430, 530], [370, 530]],   // (its south side straight since build 2026-11-16e: the arena's Cold Storage alcove is cut into a wall two tiles thick, so the hallway gives up no tile behind it)
        // THE WALL BETWEEN THE WAREHOUSE AND TELEPORT ROOM 2 IS GONE, and the hole at the hallway's corner by the warehouse's glass is plugged (the owner, 2026-11-10: "simply remove one wall that is near the
        // teleporter room and the warehouse", "just plugging that hole that I circled", and of the picture: "This looks correct"; the HOLE of 2026-11-09). Teleport Room 2 takes that wall's band: its floor
        // runs north to the warehouse's edge, one row deeper, so its west wall (the stair room's band) runs up to the glass's corner and closes the gap that was left between the walls there. The line between
        // the warehouse and Teleport Room 2 is the warehouse floor's edge (`open`: nothing drawn) and Teleport Room 2's raised deck's (`deck_rail`: a fascia, posts and two rails, as the catwalks' edge).
        // Still solid: nobody walks or shoots across it (build 2026-11-09uu).
        teleport_room_2: [[965, 600], [1110, 600], [1110, 760], [965, 760]],   // (two rows shorter since build 2026-11-16e, its south wall in line with the hallway's and the stair room's: the owner, 2026-11-16, "less nooks"; "I don't even have use for the teleporter room number two")
        show_room: [[950, 275], [1110, 275], [1110, 600], [965, 600], [950, 600]],   // (its south edge in two: the part on Teleport Room 2, open, and the tile at its west end, the wall of the band beyond)
        // (the notch that was in its south side, x 580 to 680, for the arena's Cold Storage alcove: gone in build 2026-11-16e, the alcove in a wall two tiles thick)
    };
    const edgeKinds = (room) => room.edge_kinds;

    for (const r of M.rooms) {
        const t = sh(r.id);
        if (POLY[r.id] && !HEXR.has(r.id)) r.polygon = POLY[r.id].map(p => p.slice()); else r.polygon = r.polygon.map(p => mv(p, t));
        for (const o of (r.objects || [])) if (o.at) o.at = mv(o.at, t);
    }
    // the kinds of the edges of an outline re-drawn above (one for each edge, from its first point): the warehouse's and Teleport Room 2's shared line (build 2026-11-09uu)
    const EDGE = { teleport_room_2: ["deck_rail", "wall", "wall", "wall"], show_room: ["wall", "wall", "open", "wall", "wall"] };
    for (const r of M.rooms) if (EDGE[r.id] && !HEXR.has(r.id)) r.edge_kinds = EDGE[r.id].slice();
    for (const p of M.props) { const t = sh(p.room); if (p.rect) p.rect = [p.rect[0] + t[0] * G, p.rect[1] + t[1] * G, p.rect[2] + t[0] * G, p.rect[3] + t[1] * G]; if (p.at) p.at = mv(p.at, t); if (p.poly) p.poly = p.poly.map(q => mv(q, t)); }
    for (const d of (M.decor || [])) {
        const t = sh(d.room); if (!t[0] && !t[1]) continue;
        if (d.at) d.at = mv(d.at, t); if (Array.isArray(d.a)) d.a = mv(d.a, t); if (Array.isArray(d.b)) d.b = mv(d.b, t); if (Array.isArray(d.pipe)) d.pipe = mv(d.pipe, t);   // (a light's `a` is its strength, a number: only a wall decor's ends are points; an overflow grate's pipe moves with it)
        if (d.rect) d.rect = [d.rect[0] + t[0] * G, d.rect[1] + t[1] * G, d.rect[2] + t[0] * G, d.rect[3] + t[1] * G]; if (d.path) d.path = d.path.map(p => mv(p, t));
    }
    // decor that hung on a wall or lay on a floor that has moved: the hallway's north-west corner is one row smaller, and Teleport Room 1 lost the nub
    for (const d of (M.decor || [])) {
        if (d.room === "lab_hallway" && d.a && d.b && d.a[1] === 610 && d.b[1] === 610) { d.a = [d.a[0], 630]; d.b = [d.b[0], 630]; }   // the hallway's west-strip top wall is now at y = 31.5
        if (d.room === "lab_hallway" && d.path) d.path = d.path.map(q => q[0] < 430 && q[1] > 540 && q[1] < 645 ? [q[0], 645] : q);
        if (d.id === "debris_2") d.at = [310, 530];
    }
    for (const f of (M.fixtures || [])) { const t = sh(f.room); f.a = mv(f.a, t); f.b = mv(f.b, t); }
    for (const p of (M.pickups || [])) p.at = mv(p.at, sh(p.room));
    for (const s of (M.launchSites || [])) { s.at = mv(s.at, sh(s.room)); s.land = mv(s.land, sh(s.to)); if (s.dropTo) s.dropTo = mv(s.dropTo, sh(s.room)); if (s.drop) s.drop = mv(s.drop, sh(s.to)); }   // (a launcher site's points move with their rooms; a pocket site may have no broken section to drop through)
    for (const l of (M.ledges || [])) { l.at = mv(l.at, sh(l.room)); l.to = mv(l.to, sh(l.toRoom)); }   // (a ledge's two points move with their rooms)
    for (const r of (M.rubble || [])) { const t = sh(r.room); r.a = mv(r.a, t); r.b = mv(r.b, t); r.work = mv(r.work, t); }   // (and rubble with its room's edge)
    for (const p of (M.portals || [])) { const t = sh(p.room); p.rect = [p.rect[0] + t[0] * G, p.rect[1] + t[1] * G, p.rect[2] + t[0] * G, p.rect[3] + t[1] * G]; p.arrive = mv(p.arrive, t); }
    for (const e of (M.external_exits || [])) e.at = mv(e.at, sh(e.room));
    for (const c of ((M.candidates && M.candidates.connections) || [])) c.at = mv(c.at, sh(c.rooms[0]));
    for (const c of ((M.candidates && M.candidates.ramps) || [])) c.at = mv(c.at, [0, 1]);

    // windows: the show room's glass moves with it; the deck's glass with the deck and the arena; the lab's lower west pane now looks onto the shorter hallway corner
    for (const w of M.windows) {
        if (/^show_/.test(w.id)) { w.a = mv(w.a, [1, 0]); w.b = mv(w.b, [1, 0]); }
        else if (/^deck_window_arena/.test(w.id)) { w.a = mv(w.a, [0, 1]); w.b = mv(w.b, [0, 1]); }
        else if (w.id === "lab_window_west_lower") { w.a = [430, 630]; w.b = [430, 640]; }
    }

    // DOORS. `at` is where the opening is on room B's edge; `a`/`b` its ends. `via` is the room whose outline gets the one-tile tunnel, and `s` the way from B's edge to that room's edge.
    const DOORS = {
        door_chamber_teleport_1: { a: [205, 500], b: [245, 500], via: "crystal_chamber", s: [0, -1] },
        door_teleport_1_deck: { a: [230, 760], b: [270, 760], via: "observation_deck", s: [0, 1] },
        door_lobby_hallway_west: { a: [400, 410], b: [455, 410], via: "front_lobby", s: [0, -1] },
        door_lobby_hallway_east: { a: [750, 410], b: [790, 410], via: "front_lobby", s: [0, -1] },
        door_security_lobby: { a: [824, 295], b: [824, 335], via: "front_lobby", s: [-1, 0] },
        door_security_hallway: { a: [875, 410], b: [905, 410], via: "security_room", s: [0, -1] },
        door_showroom_hallway: { a: [950, 490], b: [950, 550] },
        door_arena_hallway: { a: [370, 760], b: [440, 760], via: "arena", s: [0, 1] },
        door_passage_teleport_1: { a: [310, 565], b: [310, 605], via: "teleport_room_1", s: [-1, 0] },
        door_lab_passage: { a: [430, 565], b: [430, 605], via: "lab_passage", s: [-1, 0] },
        door_crystal_hallway: { a: [370, 430], b: [370, 470], via: "crystal_chamber", s: [-1, 0] },
        open_stair_mouth: { a: [870, 630], b: [870, 760] },
        door_stair_teleport_2: { a: [965, 680], b: [965, 720], via: "teleport_stair_room", s: [-1, 0] },
        open_lab_stair: { a: [165, 630], b: [165, 690], via: "experiment_lab", s: [-1, 0] },   // THE EXPERIMENT LAB's staircase mouth in Teleport Room 1's west wall (build 2026-11-13a): the lab's floor runs through the band to it
    };
    if (HEXR.size) DOORS.door_teleport_1_deck = { a: [180, 760], b: [240, 760], via: "observation_deck", s: [0, 1] };   // (THE HEXAGON GROUND FLOOR: the deck's door on its foyer's south wall, three tiles wide since the owner's "Wider flights", 2026-11-29; two before)
    const eq = (p, q) => Math.abs(p[0] - q[0]) < 0.5 && Math.abs(p[1] - q[1]) < 0.5;
    const on = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) < 0.5 && r[0] >= Math.min(p[0], q[0]) - 0.5 && r[0] <= Math.max(p[0], q[0]) + 0.5 && r[1] >= Math.min(p[1], q[1]) - 0.5 && r[1] <= Math.max(p[1], q[1]) + 0.5;
    function tunnel(room, a, b, s) {   // cut a one-tile tunnel into `room`'s outline: its edge is G away from the opening, in direction s
        const a2 = [a[0] + s[0] * G, a[1] + s[1] * G], b2 = [b[0] + s[0] * G, b[1] + s[1] * G], P = room.polygon, ek = edgeKinds(room);
        for (let i = 0; i < P.length; i++) {
            const p = P[i], q = P[(i + 1) % P.length];
            if (!on(p, q, a2) || !on(p, q, b2)) continue;
            const d = (x) => Math.hypot(x[0] - p[0], x[1] - p[1]), first = d(a2) <= d(b2) ? [a2, a, b, b2] : [b2, b, a, a2];
            const ins = []; if (!eq(first[0], p)) ins.push(first[0]); ins.push(first[1], first[2]); if (!eq(first[3], q)) ins.push(first[3]);
            const seq = [p].concat(ins, [q]); P.splice(i + 1, 0, ...ins);
            if (ek) { const kinds = []; for (let j = 0; j + 1 < seq.length; j++) kinds.push(on(p, q, seq[j]) && on(p, q, seq[j + 1]) ? ek[i] : "wall"); ek.splice(i, 1, ...kinds); }   // (the tunnel's two sides and its end are plain wall)
            return true;
        }
        return false;
    }
    for (const o of M.openings) {
        const D = DOORS[o.id]; if (!D) continue;
        o.a = D.a.slice(); o.b = D.b.slice();
        if (D.via) { const room = M.rooms.find(r => r.id === D.via); if (!tunnel(room, D.a, D.b, D.s)) M._growErrors = (M._growErrors || []).concat("no edge of " + D.via + " for " + o.id); }
    }

    // a door or a flight of steps BETWEEN two rooms of one interior (the same offset: the subway's) is carried with them, as their outlines are
    const oneInterior = ids => !!(ids && ids.length > 1 && ids.every(id => INTERIOR[id] && INTERIOR[id][0] === INTERIOR[ids[0]][0] && INTERIOR[id][1] === INTERIOR[ids[0]][1]));
    for (const o of M.openings) if (!DOORS[o.id] && oneInterior(o.rooms)) { const t = INTERIOR[o.rooms[0]]; o.a = mv(o.a, t); o.b = mv(o.b, t); }
    for (const d of M.decks || []) { const t = INTERIOR[d.room]; if (t) d.rect = mv([d.rect[0], d.rect[1]], t).concat(mv([d.rect[2], d.rect[3]], t)); }   // (a bridge over a room's water is carried with the room)
    for (const r of M.ramps) if (r.zone && oneInterior(r.rooms)) { const t = INTERIOR[r.rooms[0]], z = r.zone, k = z.axis === "x" ? 0 : 1; r.zone = Object.assign({}, z, { rect: [z.rect[0] + t[0] * G, z.rect[1] + t[1] * G, z.rect[2] + t[0] * G, z.rect[3] + t[1] * G], c0: z.c0 + t[k] * G, c1: z.c1 + t[k] * G, ...(z.round ? { round: Object.assign({}, z.round, { c: [z.round.c[0] + t[0] * G, z.round.c[1] + t[1] * G] }) } : {}) }); }

    // RAMPS: the two flights of steps cross the new tunnels; the curved stair moves with the stair room
    for (const r of M.ramps) {
        if (r.id === "r_arena_steps") r.zone = { rect: [360, 715, 450, 855], axis: "y", c0: 725, c1: 825, steps: 5 };
        else if (r.id === "r_deck_door_steps") r.zone = HEXR.size ? { rect: [80, 660, 270, 855], axis: "y", c0: 660, c1: 780, steps: 6, square: { cx: 210, hw: 0.5 }, poly: [[60, 640], [198, 640], [267, 761], [267, 860], [60, 860]] }   /* (a quarter of a stepped pyramid, its top at the deck's door: six treads a tile deep, each wrapping round the one above, west into area 7 and north to the triangle's point; its outline only keeps it west of the wall by the pool) */   /* (its pool side three quarters of a tile short of the pool's edge: no square tread reaches over it; the stairs' wall stands on that strip) */   /* (THE HEXAGON GROUND FLOOR: the stairs fill the triangle between area 7 and the Main Hallway's tip, from its point down to the deck's door: the owner, 2026-11-29, "that triangle cutout ... that was supposed to be where the stairs are"; then "there's gonna be a triangular looking staircase": the whole triangle, by its outline) */ : { rect: [215, 715, 285, 855], axis: "y", c0: 725, c1: 825, steps: 5 };
        else if (r.id === "r_arena_bowl") { const t = sh("arena"), z = r.zone, m4 = q => [q[0] + t[0] * G, q[1] + t[1] * G, q[2] + t[0] * G, q[3] + t[1] * G]; r.zone = Object.assign({}, z, { rect: m4(z.rect), c0: z.c0 + t[0] * G, c1: z.c1 + t[0] * G, bowl: Object.assign({}, z.bowl, z.bowl.c ? { c: [z.bowl.c[0] + t[0] * G, z.bowl.c[1] + t[1] * G] } : { rect: m4(z.bowl.rect) }) }); }   // (THE ARENA'S BOWL moves with the arena; round since 2026-12-18, its middle `c`)
        else if (r.id === "r_teleport_stairs") { r.centre = mv(r.centre, [0, 1]); r.zone = Object.assign({}, r.zone, { rect: [870, 620, 945, 760] }); }
    }
})();
