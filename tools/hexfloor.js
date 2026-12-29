// node tools/hexfloor.js: makes js/hexfloormap.js, THE HEXAGON GROUND FLOOR while it is built (docs/FACILITY.md, "The hexagon ground floor"), from its rooms
// (design/maps/hex-ground-floor/rooms.json, made by rooms.py from the approved draft 5, in tiles). With ?hexfloor in the address the game has this floor IN PLACE OF today's ground floor
// (js/facilitymap.js hexFloorApply): where today's is, its south wall on the arena's north side as today's hallway's, so the hallway's door and steps down into the arena and the arena's Cold
// Storage door stay where they are (the owner, 2026-11-28: "It's nothing more than what it is today ... the cold storage door is exactly where it is today almost"). Without it nothing changes.
// Stage 1: the rooms, the ways between them, the stairs down to the Experiment Lab (now reached only by them) and up to the Observation Deck. No props yet; the stairs up in area 5 lead nowhere yet.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/maps/hex-ground-floor/rooms.json'), 'utf8'));
const PX = 20, BOTTOM = Math.max(...R.rooms.flatMap(r => r.polygon.map(p => p[1])));
const PLACE = [0, 760 - BOTTOM * PX];   // (sketch px: its south wall on y = 760, the arena's north side, as today's hallway's; x as drawn, so its south wall runs over the arena's door and the notch by the stairs up over the Cold Storage's)
const px = p => [Math.round((p[0] * PX + PLACE[0]) * 100) / 100, Math.round((p[1] * PX + PLACE[1]) * 100) / 100];
// ONE FLOOR (the owner, 2026-11-28: "the facility needs to be one whole area now ... we're getting rid of the rooms idea"): one room, today's hallway's id (so its door and steps down into the
// arena hold), every edge a wall; `hangout`: the Main Hallway's area, where the followers keep to (js/party.js partyRoomCells), in sketch px
const ONE = 'lab_hallway';
const rooms = [{ id: ONE, label: 'Facility', level: 0, status: 'placed', wall_material: 'solid', hex_floor: true, polygon: R.floor.map(px), edge_kinds: R.floor.map(() => 'wall'), hangout: R.hangout.map(px) }];
// THE CARRIERS' AREAS (the owner, 2026-12-06: "the carriers are movable. They move around and hang out around the server room and the experiment lab"): the outlines of the areas the
// Circuit's robots keep to (js/circuit.js CIRCUIT.robots `area`), in sketch px, as `hangout`
rooms[0].zones = {}; for (const id of ['front_lobby', 'hx_lab']) { const z = R.rooms.find(r => r.id === id); if (z) rooms[0].zones[id] = z.polygon.map(px); }
// THE AREAS' NAMES ON SCREEN (the room tag, js/facilitynet.js facilityZoneName; the switch, 2026-12-12): each area of the floor by its outline and the name the approved draft gives it (the
// Warehouse is THE CARD SHOP since 2026-12-05: docs/CARD-SHOP.md). The order is the draft's; the first area a spot is in names it. The agent's, PROVISIONAL.
const AREA_NAME = { show_room: 'Card Shop' };
rooms[0].areas = R.rooms.map(r => ({ id: r.id, label: AREA_NAME[r.id] || r.label, poly: r.polygon.map(px) }));
const ch = rooms[0]; ch.objects = [{ id: 'crystal', type: 'objective', at: [108, 224], radius: 40, status: 'placed' }];   // (the Crystal: put on its hex by the furnishing, below)
const openings = [], connections = [];
// the stairs: down from the stairs hallway (8) to the Experiment Lab, a stairwell in each floor; up from the far end of the way to the Observation Deck (7) to the deck (provisional spots)
const portals = [
  // THE EXPERIMENT LAB is a bay of the floor now (rooms.py LAB): no stairs to it. Its stairwell down to the Cold Storage (portal_lab_cold, today's id) went 2026-12-12, the healing bay in its place till 2026-12-26, open floor since
  // (the owner: "Move the healing pad to the experiment lab. Made room for it, remove stairs to cold storage"): the Cold Storage is reached by the arena's freezer door only, and its own end of
  // the stairs (portal_cold_lab) and their flight (cold_lab_stairs) are dropped below, so nothing there leads nowhere
  // (THE OBSERVATION DECK is today's room, joined to the floor by its own door and steps: the owner, 2026-11-29, "the old observation deck that looks out to the arena. I want that to connect")
];
// what goes: today's ground-floor rooms the floor has no place for (Teleport Room 1 and the Security Room, removed by the owner; the narrow passage; Teleport Room 2 and its stair room, replaced by
// the stairs up in area 5); and everything in today's rooms the floor takes the ids of (their props, lights, doors), but what `keep` names: the hallway's door and steps down into the arena
const removes = ['teleport_room_1', 'security_room', 'lab_passage', 'teleport_stair_room', 'teleport_room_2', 'crystal_chamber', 'front_lobby', 'show_room', 'lounge', 'experiment_lab'];   // (and today's rooms the one floor takes the place of)
const replaces = rooms.filter(r => r.id.slice(0, 3) !== 'hx_').map(r => r.id);
// (and THE OBSERVATION DECK's door and steps up, today's from Teleport Room 1: kept, opening from the floor's foyer; `rename`: the room they name that went is the floor)
const keep = ['door_arena_hallway', 'conn_arena_hallway', 'r_arena_steps', 'door_teleport_1_deck', 'conn_teleport_1_deck', 'r_deck_door_steps'], rename = { teleport_room_1: ONE };
// the Experiment Lab is in the floor's way (drawn where areas 7 and 8 are): it goes to a part of the map of its own, reached by its stairs (192 tiles west: nothing else is out there)
const interiors = [];   // (the Experiment Lab is a bay of the floor: no part of the map of its own)
// THE FURNISHING (approved 2026-11-28; design/maps/hex-ground-floor/furnishing.py writes furnishing.json in the game's own frame): its pieces, the stations of today's pieces it brings back
// (the junction, the mech bay (in the Experiment Lab's bay since 2026-12-05), the charger, the tuning bench, by today's ids) and the Crystal on its hex (the electrical domain's door beside the junction went with the domain, 2026-12-11: docs/DOMAINS.md)
const FUR = JSON.parse(fs.readFileSync(path.join(ROOT, 'design/maps/hex-ground-floor/furnishing.json'), 'utf8'));
const one = o => { const q = Object.assign({}, o); if (q.room) q.room = ONE; if (q.rooms) q.rooms = q.rooms.map(() => ONE); delete q.corner; return q; };   // (the furnishing's zones are the one floor)
const props = (FUR.pools || []).map(one).concat(FUR.props.map(one)), stations = FUR.stations.map(one), pickups = (FUR.pickups || []).map(one);   // (pickups: the mech's legs and core by the mech bay in the Experiment Lab's bay, 2026-12-05: docs/CARD-SHOP.md §1.1)   // (the pools first: water, kind pool, walkable only where frozen)
// a pot moved a hex along its wall (2026-12-29): the palm by the Way to the Observation Deck stood in front of THE CARRIERS' DOOR (js/circuit.js CIRCUIT.hall)
const SHIFT = { hx_plant_9: [-10, 17.32] }; for (const p of props) { const d = SHIFT[p.id]; if (d) p.poly = p.poly.map(q => [Math.round((q[0] + d[0]) * 100) / 100, Math.round((q[1] + d[1]) * 100) / 100]); }
portals.push(...FUR.portals.map(one)); connections.push(...FUR.connections.map(one));
if (FUR.crystal) ch.objects[0].at = FUR.crystal.map(v => Math.round(v));
const out = { place: PLACE, rooms, interiors, openings, connections, portals, props, stations, pickups, removes, replaces, keep, rename, drop: ['sign_4', 'portal_cold_lab', 'cold_lab_stairs'] };   // (drop: the deck's sign where its door now stands; the Cold Storage's end of the stairs up to the lab and their flight, gone 2026-12-12)
const J = o => JSON.stringify(o);
const text = '// GENERATED by tools/hexfloor.js from design/maps/hex-ground-floor/rooms.json (docs/FACILITY.md, "The hexagon ground floor"). Do not edit: change the rooms and run the tool.\n' +
  'const HEX_FLOOR_MAP = {\n' + Object.keys(out).map(k => '    ' + k + ': ' + (Array.isArray(out[k]) && typeof out[k][0] === 'object' ? '[\n' + out[k].map(x => '        ' + J(x)).join(',\n') + '\n    ]' : J(out[k]))).join(',\n') + '\n};\n';
fs.writeFileSync(path.join(ROOT, 'js/hexfloormap.js'), text);
console.log('js/hexfloormap.js: one floor of ' + rooms[0].polygon.length + ' corners, ' + portals.length + ' stairs ends; placed at ' + PLACE.join(', '));
