// THE SEWER DUNGEON, TRACED (docs/SEWER-DUNGEON.md): the owner's skeleton (skeleton-2026-11-20.png) traced by hand, shape for shape, on a grid of 80 tiles across by 72 down laid over the
// picture's map (its top-left at pixel 95, 70; a tile 12.44 px). Every point is in tiles; walls run on diagonals and at part tiles as the picture draws them. A draft: the agent's
// reading of the picture, for the owner to check against it (node trace.js prints the overlay's drawing for ImageMagick). Supersedes layout.js (the rectangles).
// lvl: its floor's height in storeys, the agent's reading of the picture (0 the walkways; -2 a channel's bed; -1 the rooms the picture's stairs go down to and the drain; 1 the gallery and wing the
// stairs go up to; 2 the High Ledge)
// kind: water (a channel), drain (floor at LOW, under water at HIGH), walk (a walkway or passage), bridge (a walkway across a channel, its sides rails over the water), floor (a room), upper (a floor a storey up), ring (the junction's walkway), nest (its dam)
const C = [43, 47], disc = (r, n, a0, a1) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([+(C[0] + Math.cos(a) * r).toFixed(2), +(C[1] + Math.sin(a) * r).toFixed(2)]); } return p; };
const RO = 12, RI = 9.5, PI = Math.PI;
// THE RING, UNIFORM (the owner, 2026-11-21, of the ring as first built, its outer edge an arc of many short pieces and its inner sixteen flat sides: "This tunnel is bad, make it uniform. Dont use
// reference make this area completely uniform"): its outer edge is sixteen flat sides too, each over its inner one, so the walkway is one width all the way round (RO - RI). What meets it lies
// on one of those sides: a point of a side is given by its x (the two sides either side of north) or sits on the east, west or south-west side.
const RV = RO / Math.cos(PI / 16), OUTER = []; for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * 2 * PI; OUTER.push([+(C[0] + Math.cos(a) * RV).toFixed(2), +(C[1] + Math.sin(a) * RV).toFixed(2)]); }
const ang = p => { const a = Math.atan2(p[1] - C[1], p[0] - C[0]); return a < 0 ? a + 2 * PI : a; };
const side = k => [OUTER[(k + 15) % 16], OUTER[k % 16]];   // (side k: centred on angle k / 16 of a turn; 0 east, 4 south, 8 west, 12 north)
const onSide = (k, t) => { const [a, b] = side(k); return [+(a[0] + (b[0] - a[0]) * t).toFixed(2), +(a[1] + (b[1] - a[1]) * t).toFixed(2)]; };
const atX = (k, x) => { const [a, b] = side(k); return onSide(k, (x - a[0]) / (b[0] - a[0])); }, atY = (k, y) => { const [a, b] = side(k); return onSide(k, (y - a[1]) / (b[1] - a[1])); };
const K = { wwA: atX(10, 35.5), wwB: [38.5, 35.5], top: [C[0], C[1] - RO], bot: [C[0], C[1] + RO], weA: atX(13, 46.5), weB: atX(13, 49.5), plA: atY(8, 44.5), plB: atY(8, 47.5), puA: atY(0, 44.5), puB: atY(0, 49.5),   // (cut on the game's half-tile lines, as what meets it is)
  sdA: onSide(6, 0.14), sdB: onSide(6, 0.86) };   // (the Subway passage: nearly the whole of the ring's south-west side, so it is wide enough to walk)
// the outer edge from angle a0 to a1 (going round with the angle): its corners between, and the given points that lie on its sides, in order
function outer(a0, a1, extra) { const span = a => { let d = a - a0; while (d < -1e-9) d += 2 * PI; return d; }, tot = span(a1) || 2 * PI;
  return OUTER.concat(extra).map(p => ({ p, d: span(ang(p)) })).filter(o => o.d > 1e-6 && o.d < tot - 1e-6).sort((x, y) => x.d - y.d).map(o => o.p); }
const INNER = []; for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * 2 * PI; INNER.push([+(C[0] + Math.cos(a) * RI / Math.cos(PI / 16)).toFixed(2), +(C[1] + Math.sin(a) * RI / Math.cos(PI / 16)).toFixed(2)]); }   // (its flat sides touch the circle of radius RI)
// the inner edge between two of the ring's cuts (north, at angle 1.5 PI, and south, at 0.5 PI), going from a0 to a1: the cut's point, the sixteen-gon's corners between, the other cut's point
function inner(a0, a1) { const cut = a => [C[0], +(C[1] + Math.sin(a) * RI).toFixed(2)], dir = a1 < a0 ? -1 : 1, lo = Math.min(a0, a1), hi = Math.max(a0, a1); let pts = INNER.map((p, i) => ({ p, a: (i + 0.5) / 16 * 2 * PI })).flatMap(o => [o, { p: o.p, a: o.a - 2 * PI }]).filter(o => o.a > lo + 1e-6 && o.a < hi - 1e-6).sort((x, y) => dir * (x.a - y.a)).map(o => o.p); return [cut(a0)].concat(pts, [cut(a1)]); }
// (the West Channel widened twice, to 5 tiles (\"Maybe make that channel a little bit wider as well\"), the south walkway and what hangs off it moved south with it: the owner, 2026-11-21, walking the bare rooms: "This channel needs to be wider at the entrance")
// (the walkways along the channels a tile wider, 3 tiles each: the owner, 2026-11-22: "I would like to see more walking space on these sidewalks in the sewer [...] alongside the channels")
const SHAPES = [
  // (the water comes down with the tunnel: the owner, 2026-11-21, of the entrance tunnel's two flights: "it should affect the water level. It should slope down too". Three stretches of water, `wl` flights
  // above the main channel's, a fall between each where the walkways' flights stand)
  { id: 'west_channel', lvl: -2, wl: 2, kind: 'water', p: [[2.5, 16.5], [5.5, 16.5], [5.5, 18.5], [11.5, 18.5], [11.5, 16.5], [18.5, 16.5], [18.5, 19.5], [12.5, 19.5], [12.5, 21.5], [2.5, 21.5]] },
  // THE BRIDGE (the owner, 2026-12-18: "We need to add a permanent bridge to help players cross the underground channel"; asked where, of three spots: "2: the middle"): a walkway two tiles wide
  // straight across the West Channel's middle stretch, at its walkways' height, north bank to south bank, so the far side is reached with the water up. It was a piece of its own that cut the
  // stretch in two; since 2026-12-29 (the owner: "Make the original bridge next to the entrance larger and more polished") it is laid over the water like the others, BRIDGES below, and the stretch is whole.
  { id: 'west_channel2', lvl: -2, wl: 1, kind: 'water', p: [[18.5, 16.2], [28.5, 16.2], [28.5, 21.2], [18.5, 21.2]] },
  { id: 'west_channel3', lvl: -2, wl: 0, kind: 'water', p: [[28.5, 16.2], [29.5, 16.2], [29.5, 18.5], [35.2, 18.5], [35.2, 16.2], [38.4, 16.2], [38.4, 21.2], [35.2, 21.2], [28.5, 21.2]] },
  // (A THIRD FLOODED STAIRCASE, east of THE BRIDGE: the bridge cut the West Channel's bed in two till 2026-12-29, so a drained bed east of it (and the Central Channel's) would be reached by no flight. The same
  // staircase as the two west of it, on the north bank of the last stretch, from the walkway's edge down eastwards. The agent's, provisional, 2026-12-18.)
  { id: 'channel_steps3', lvl: 0, kind: 'steps', p: [[29.5, 16.5], [31.5, 16.5], [31.5, 18.5], [29.5, 18.5]] },
  { id: 'channel_stair3', lvl: -2, wl: 0, kind: 'steps', p: [[31.5, 16.5], [35.2, 16.5], [35.2, 18.5], [31.5, 18.5]] },   // (it runs on into the Central Channel: no walkway crosses its mouth. The owner, 2026-11-21, standing on the walkway that did: "This platform shouldn't exist, it should be cut off here")
  // (TURNED TO RUN ALONG THE CHANNEL: the owner, 2026-11-22, circling the staircase where it stuck out into the channel and drawing its treads along the bank: "Rotate the stairs like this". A landing
  // on the walkway's edge, then one flight two tiles wide down the north bank westwards to the bed (a doorway a tile wide is not walked through: the game's own rule); how long it is is the agent's.)
  { id: 'channel_steps', lvl: 2, kind: 'steps', p: [[5.5, 16.5], [7.5, 16.5], [7.5, 18.5], [5.5, 18.5]] },   // (and turned end for end: the owner, of the flight going down westwards: "The other way 180". The landing is its west end, the flight goes down eastwards)
  { id: 'channel_stair', lvl: -2, wl: 2, kind: 'steps', p: [[7.5, 16.5], [11.5, 16.5], [11.5, 18.5], [7.5, 18.5]] },
  // (A SECOND STAIRCASE, on the south bank: the owner, 2026-11-22, asked how the banks are crossed with the landing at the channel's head gone: "Stairs on both banks". So the way across is the bed:
  // shut the west culvert, go down one staircase, cross, and up the other. The same staircase, further east so the two do not pinch the channel between them; where it stands is the agent's.)
  { id: 'channel_steps_s', lvl: 2, kind: 'steps', p: [[12.5, 19.5], [14.5, 19.5], [14.5, 21.5], [12.5, 21.5]] },
  { id: 'channel_stair_s', lvl: -2, wl: 2, kind: 'steps', p: [[14.5, 19.5], [18.5, 19.5], [18.5, 21.5], [14.5, 21.5]] },   // (THE FLOODED STAIRCASE: steps from the north walkway down into the channel. The owner, 2026-11-21: "There should also be a flooded staircase that leads into the channel in the entrance tunnel"; where it stands is the picture's, the hatched block by the key)
  // (NO LANDING at the West Channel's head: the owner, 2026-11-22, of the culvert under it: "get rid of the walkway behind it and make this a proper pipe, water pipe". The channel ends against a
  // wall with its culvert in it; the two banks no longer meet there.)
  // (THE CENTRAL CHANNEL TWO TILES WIDER, 8 where it was 6: the owner, 2026-12-29: "Yeah the fish are getting stuck could you make the channel bigger". It grows to the west, its west walkway moving with it at its own width
  // (3 tiles: "more walking space on these sidewalks") and the Northwest Wing behind that giving up two empty tiles of its east end; straight down to Round Junction, whose shape stays: it narrowed on a slant before it at first, a cliff from this camera; the owner, the same day, circling it: "jagged ugly". How much and where: the agent's.)
  { id: 'central_channel', lvl: -2, kind: 'water', p: [[38.4, 0], [46.2, 0], K.weA, OUTER[12], K.top, OUTER[11], K.wwB, [38.4, 21.2], [38.4, 16.2]] },
  // THE DRAIN TUNNEL AND ITS POOL (the owner, 2026-11-22: "the area right above the purification chamber is a another channel that goes into another room that's like a pool. And the player can drain
  // that pool and then walk around on the bottom part of it"): a side channel off the main one's east walkway into a pool room, both under water till they are drained, then floor (kind `drain`).
  // The pool's shape and size are the agent's; the picture's winding tunnel is a straight one now.
  // (OPENED UP: the owner, 2026-11-22, circling the walled-in tunnel: "we need to like open up this entire area so that the player can interact with the pool area or see what's going on in that room
  // before they know how to interact with it". A walkway runs along the tunnel's north side and on along the pool's, a rail over the water; the tunnel and the pool have no wall on their near sides.)
  // (ONE OPEN HALL: the owner, 2026-11-22, of the walkway alone: "No, I'm saying you need to open up the wall, or that area above the purification module, and make that whole area opened up with
  // the pool and the new other channel". Floor all round the tunnel and the pool, the whole space above the Purification Chamber, and that chamber's north wall open onto it.)
  // (BIGGER: the owner, 2026-11-22, of the hall as first opened: "Make it bigger". The pool is an L, 16 tiles along its south and an arm 9 wide running 7 north; the hall runs to the map's east
  // edge and up beside the East Rubble's room. Its shape is the agent's.)
  // (REDONE, SIMPLER: the owner, 2026-11-22: "let's just make it to where the new room with a pool is only accessible [...] through the purification module room, and you could still see a small channel of
  // water that leads to the pool, and a walkway on the other side or both sides of the channel, and then along around the pool, and then it would have a drain on the west side there on the wall".
  // One room north of the Purification Chamber, entered only from it: a small channel in from the main one (looked down from the main walkway over a rail, no way across), a walkway each side of it and
  // all round a plain rectangular pool; the drain on the west wall.)
  // (AN L: the owner, 2026-11-22: "You need to make the room look like an L shaped, but the base is a large rectangle, bulky rectangle. That should be the pool, and then leading up to it is a slimmer
  // channel with two walkways on either side, not necessarily connected to each other". The slim channel runs east with a walkway each side; at its end the pool, a bulky rectangle 8 by 10, stands
  // north of it, a walkway round it: the two channel walkways meet only by going round the pool.)
  { id: 'drain_walk', lvl: 0, kind: 'walk', p: [[57.5, 32.5], [67.5, 32.5], [67.5, 34.5], [57.5, 34.5]] },
  { id: 'drain_west', lvl: 0, kind: 'walk', p: [[67.5, 24.5], [69.5, 24.5], [69.5, 34.5], [67.5, 34.5]] },
  { id: 'drain_north', lvl: 0, kind: 'walk', p: [[69.5, 24.5], [79.5, 24.5], [79.5, 26.5], [69.5, 26.5]] },
  { id: 'drain_east', lvl: 0, kind: 'walk', p: [[77.5, 26.5], [79.5, 26.5], [79.5, 36.5], [77.5, 36.5]] },
  { id: 'drain_south', lvl: 0, kind: 'walk', p: [[57.5, 36.5], [79.5, 36.5], [79.5, 40.5], [57.5, 40.5]] },
  { id: 'low_drain', lvl: -1, kind: 'drain', p: [[57.5, 34.5], [69.5, 34.5], [69.5, 36.5], [57.5, 36.5]] },   // (its west end cut off: the owner, 2026-11-22, circling it on the plan: "Cut this out". It no longer reaches the main channel: the drain stands at its head)
  { id: 'drain_pool', lvl: -2, kind: 'drain', p: [[69.5, 26.5], [77.5, 26.5], [77.5, 36.5], [69.5, 36.5]] },
  { id: 'central_walk_w', lvl: 0, kind: 'walk', p: [[35.2, 0], [38.4, 0], [38.4, 16.2], [35.2, 16.2]] },   // (north of the West Channel's mouth)
  { id: 'central_walk_w_s', lvl: 0, kind: 'walk', p: [[35.2, 21.2], [38.4, 21.2], K.wwB, [35.2, 35.5]] },   // (south of it)
  { id: 'central_walk_e', lvl: 0, kind: 'walk', p: [[46.2, 0], [49.6, 0], K.weB, K.weA] },
  // THE ENTRANCE TUNNEL COMES DOWN TWO FLIGHTS (the owner, 2026-11-21: "I want the entrance tunnel to have two sets of stairs before it reaches the main tunnel and channel"): each bank's walkway is
  // three stretches, the entrance's two flights up from the main tunnel's, a flight between each; where the flights stand along it is the agent's
  { id: 'west_walk_n', lvl: 2, kind: 'walk', p: [[2.5, 13.4], [18.5, 13.4], [18.5, 16.2], [2.5, 16.2]] },
  // THE WEST ENTRANCE, FROM THE ARENA (the picture's; THE UNDERGROUND, the owner, 2026-12-07: "Replace for everyone"): the way down from the arena's culvert comes out here, a doorway in the back of
  // an alcove two tiles square off the north walkway's west end, beside the west culvert's button. Where it stands and its size are the agent's, provisional (the open question of where you arrive).
  { id: 'west_entrance', lvl: 2, kind: 'walk', p: [[0.5, 14.5], [2.5, 14.5], [2.5, 16.5], [0.5, 16.5]] },
  { id: 'west_walk_n2', lvl: 1, kind: 'walk', p: [[18.5, 13.4], [28.5, 13.4], [28.5, 16.2], [18.5, 16.2]] },
  { id: 'west_walk_n3', lvl: 0, kind: 'walk', p: [[28.5, 13.4], [35.2, 13.4], [35.2, 16.2], [28.5, 16.2]] },
  { id: 'west_walk_s', lvl: 2, kind: 'walk', p: [[2.5, 21.2], [18.5, 21.2], [18.5, 24.4], [2.5, 24.4]] },
  { id: 'west_walk_s2', lvl: 1, kind: 'walk', p: [[18.5, 21.2], [28.5, 21.2], [28.5, 24.4], [18.5, 24.4]] },
  { id: 'west_walk_s3', lvl: 0, kind: 'walk', p: [[28.5, 21.2], [35.2, 21.2], [35.2, 24.4], [28.5, 24.4]] },
  // THE CASINO (the owner, 2026-12-18: "beginning adding a casino in the room directly to the left of the main entrance"; asked which room, "A: Northwest Gallery"; asked how it fits, "Grow the
  // room north"): the gallery, a storey up off the north walkway by its flight, grown north into the empty ground above it, about 15 tiles by 9. Its new shape is the agent's, provisional.
  // (It was [[1.5, 12.2], [3, 10.8], [13.5, 10.8], [16.2, 12.6], [29.5, 12.6], [29.5, 13.4], [1.5, 13.4]]: three tiles deep.)
  // (Its ledge east along the walkway, a tile deep, went only to the secret door of the room beside it: gone with that door, 2027-01-01, GRAFT's garden below.)
  { id: 'nw_gallery', lvl: 3, kind: 'floor', p: [[1.5, 13.4], [1.5, 6], [3, 4.5], [14, 4.5], [16, 6], [16, 13.4]] },
  // GRAFT'S GARDEN (the owner, 2027-01-01: "You should have the room right next to the casino and we should have that room accessible because it's currently not accessible and it should be open. It
  // should be like a mall corner where like it has an open floor and everybody anybody could just step right into is lavish underground garden"): the Northwest Wing, which was shut behind a secret
  // door a storey up, is down at the main tunnel's height and open along its whole east side (the Central Channel's walkway) and its south (the West Channel's): no wall, no door, no step at the corner;
  // off the tunnel's middle stretch, a flight higher, wide steps come down into it right where THE BRIDGE lands. Grown west towards the Casino. Its shape and height are the agent's, provisional. A
  // planter (graft_planter) stands between the steps and the corner, where the walkway's own flight runs, whose height the garden's floor does not share.
  // (It was [[23.6, 4], [25.2, 2.5], [32.6, 2.5], [34.2, 4], [34.2, 5.4], [34.9, 5.9], [34.9, 7.9], [34.4, 9.6], [34.4, 13], [31, 13], [31, 11], [29.5, 11], [29.5, 11.5], [28.5, 11.5], [28.5, 12.6], [26.5, 12.6], [26.5, 11.5], [25, 11.5], [23.6, 11]] at lvl 3.)
  { id: 'nw_wing', lvl: 0, kind: 'floor', p: [[19.5, 4.5], [21.5, 2.5], [35.5, 2.5], [35.5, 13.5], [19.5, 13.5]] },
  // THE BANNED CAVE (docs/SECRET-ROOMS.md §4; the owner, 2027-01-02: "It needs to be a cave filled with monitors that are glitching out", "Within grafts area", "Add the cave walls from the arena dark slate", "Too
  // symmetrical", "No that looks like you can't even walk in there.."): in by a hole in the garden's north wall, between the old tree and the pond. It stands far off in the map (off, tiles), so nothing of it is seen
  // over the garden's wall; the hole and the neck's foot are a pair of portals (tools/sewerdungeon.js). A neck of rock two tiles wide, then an open floor that runs off to the right. rock: its walls are the arena's
  // stacked rock, which stands only on straight edges, so its outline goes in steps. Dressed by view3d/bannedcave.js. Its shape and size are the agent's, provisional.
  { id: 'banned_cave', lvl: 0, kind: 'floor', rock: true, off: [0, -100], p: [[22.5, 2.5], [22.5, -0.5], [20.5, -0.5], [20.5, -1.5], [18.5, -1.5], [18.5, -3.5], [17.5, -3.5], [17.5, -7.5], [18.5, -7.5], [18.5, -9.5], [20.5, -9.5], [20.5, -10.5], [24.5, -10.5], [24.5, -9.5], [26.5, -9.5], [26.5, -11.5], [30.5, -11.5], [30.5, -10.5], [32.5, -10.5], [32.5, -8.5], [33.5, -8.5], [33.5, -4.5], [32.5, -4.5], [32.5, -3.5], [30.5, -3.5], [30.5, -1.5], [27.5, -1.5], [27.5, -0.5], [24.5, -0.5], [24.5, 2.5]] },
  { id: 'west_cell', lvl: -1, kind: 'floor', p: [[2.5, 25.4], [3.5, 24.4], [11.5, 24.4], [11.5, 30.5], [14, 30.5], [14, 33], [9, 33], [9, 26.5], [3.5, 26.5], [2.5, 26]] },   // (its passage to the West Hall one width, 2.5 tiles, square-cornered: as traced it was too thin to walk)
  { id: 'hall_stair', lvl: 2, kind: 'walk', p: [[14.5, 24.4], [16.5, 24.4], [16.5, 29.5], [14.5, 29.5]] },
  { id: 'west_hall', lvl: -1, kind: 'floor', p: [[14, 30.5], [15, 29.5], [27, 29.5], [27.5, 30], [27.5, 34], [26, 35.5], [15, 35.5], [14, 34.5]] },
  // (no passage from the West Hall's east side up to the Central Channel's walkway: the owner, 2026-11-21, circling it on the overlay: "No hallway here")
  { id: 'hall_south', lvl: -1, kind: 'walk', p: [[23.5, 35.5], [25, 35.5], [25, 41.5], [23.5, 41.5]] },
  { id: 'sw_storage', lvl: -1, kind: 'floor', p: [[14.5, 43.5], [16, 42], [16, 40.5], [17, 39.5], [20, 39.5], [20.5, 41.5], [22.5, 41.5], [22.5, 48], [15.5, 48], [14.5, 47]] },
  { id: 'sw_plaza', lvl: -1, kind: 'floor', p: [[22.5, 41.5], [26.5, 41.5], [26.5, 40.3], [29.6, 40.3], [29.6, 48], [22.5, 48]] },
  { id: 'plaza_ring', lvl: -1, kind: 'walk', p: [[29.6, 44.8], K.plA, K.plB, [29.6, 47.2]] },
  { id: 'south_loop', lvl: -1, kind: 'walk', p: [[24, 48], [26.5, 48], [26.5, 51.5], [28.5, 53.5], [28.5, 58], [26.5, 58], [26.5, 54.5], [24, 52]] },
  { id: 'subway_exit', lvl: -1, kind: 'floor', p: [[15, 61], [17, 59], [24, 59], [25, 58], [28.5, 58], [28.5, 64], [15.5, 64], [14.5, 63]] },
  { id: 'subway_diag', lvl: -1, kind: 'walk', p: [[28.5, +(K.sdB[1] + (K.sdB[0] - 28.5)).toFixed(2)], K.sdB, K.sdA, [28.5, +(K.sdA[1] + (K.sdA[0] - 28.5)).toFixed(2)]] },   // (straight south-west from the ring's side to the Subway Exit's east wall, one width all along: the owner, 2026-11-21, "I can't navigate through it")
  { id: 'junction_ring_w', lvl: -1, kind: 'ring', p: [K.bot].concat(outer(PI / 2, PI * 1.5, [K.sdA, K.sdB, K.plA, K.plB, K.wwA, [35.5, 35.5], K.wwB]).filter(q => q !== OUTER[10]), [K.top], inner(PI * 1.5, PI / 2)) },
  { id: 'junction_ring_e', lvl: -1, kind: 'ring', p: [K.top].concat(outer(PI * 1.5, PI / 2, [K.weA, K.weB, K.puA, K.puB]), [K.bot], inner(PI / 2, -PI / 2)) },
  // (A POOL, A BOWL: the owner, 2026-11-22: "can you make the actual circular junction pool, like actually make it have a large you know, bowl area?"; asked, "Water, drains to walk". The middle of the
  // Round Junction is a round pool, its bed a bowl; its water goes with the Central Channel's when the north culvert is shut, and the bowl is walked. It was the dry floor called the Toxic Nest.)
  { id: 'junction_nest', lvl: -2, wl: 0, kind: 'water', bowl: { r0: RI, r1: 3 }, p: INNER.slice() },
  { id: 'pur_pass', lvl: 0, kind: 'walk', p: [K.puA, [60.5, 44.8], [61.5, 45.5], [64.5, 45.5], [64.5, 48.5], [61.5, 48.5], [60.5, 49.2], K.puB] },
  { id: 'purification', lvl: 0, kind: 'floor', p: [[64.5, 42.5], [65.5, 41.5], [66.5, 40.5], [70, 40.5], [71, 41.5], [76.5, 41.5], [77.5, 42.5], [77.5, 50.5], [76.5, 51.5], [66, 51.5], [64.5, 50]] },
  { id: 'ne_door', lvl: 0, kind: 'walk', p: [[49.6, 6.5], [52.5, 6.5], [52.5, 9], [49.6, 9]] },
  { id: 'ne_offices', lvl: 0, kind: 'floor', p: [[52.5, 3.8], [54, 2.6], [64, 2.6], [64.8, 3.4], [64.8, 10.6], [58, 10.6], [58, 9], [52.5, 9]] },   // (its south-west corner square, and the High Ledge Room's two north corners: the owner, 2026-11-22, asked of the corner where three rooms' slanted walls met in a tangle: "Square those corners")
  { id: 'ne_crack', lvl: 0, kind: 'walk', p: [[60, 10.6], [62, 10.6], [62, 13.8], [60, 13.8]] },
  { id: 'high_ledge', lvl: 2, kind: 'upper', p: [[51, 13], [62.5, 13], [62.5, 15], [64.8, 15], [64.8, 18.5], [63.5, 20], [63.5, 21], [57.5, 21], [57.5, 23], [55, 23], [53.5, 21.5], [51, 21.5]] },
  { id: 'hl_approach', lvl: 0, kind: 'walk', p: [[49.6, 22], [51, 22], [51, 24], [49.6, 24]] },
  { id: 'hl_foot', lvl: 0, kind: 'floor', p: [[51, 21.5], [53.5, 21.5], [55, 23], [57.5, 23], [57.5, 24], [51, 24]], note: 'the launcher stands here and throws you up to the ledge' },
  { id: 'er_approach', lvl: 0, kind: 'walk', p: [[49.6, 26.5], [54, 26.5], [54, 28.5], [49.6, 28.5]] },
  { id: 'east_rubble', lvl: 0, kind: 'floor', p: [[54, 26], [55, 25], [58.5, 25], [59, 25.6], [60, 25.6], [60.8, 24.5], [63, 24.5], [63.5, 23.5], [66, 23.5], [66.5, 24.5], [66.5, 30.5], [65.5, 31.2], [61, 31.2], [60, 30.5], [55.5, 30.5], [54, 29]] },
];
// THE STAIRS (the owner, 2026-11-21: "I see a lot of places where stairs are there, but you're not putting them in"): every flight the picture draws, found on a second pass over it enlarged.
// p: its outline; from, to: the heights it joins (storeys); note: what it is. The agent's reading of the picture's hatching; where a flight goes is its guess from what lies at each end.
const STAIRS = [
  { id: 'st_channel_n', from: 0, to: -2, p: [[9.3, 16.2], [11.7, 16.2], [11.7, 18.6], [9.3, 18.6]], note: 'the flooded staircase: from the north walkway down into the West Channel' },
  { id: 'st_entrance_1', from: 2, to: 1, p: [[18.5, 13.4], [20.5, 13.4], [20.5, 24.4], [18.5, 24.4]], note: 'the entrance tunnel\'s first flight down, on both banks' },
  { id: 'st_entrance_2', from: 1, to: 0, p: [[28.5, 13.4], [30.5, 13.4], [30.5, 24.4], [28.5, 24.4]], note: 'its second flight down, to the main tunnel\'s height' },
  { id: 'st_cell', from: 0, to: -1, p: [[4.5, 24.4], [7, 24.4], [7, 26.4], [4.5, 26.4]], note: 'from the south walkway by the entrance down into the room under it (the owner asked for this way in; where it stands is the agent\'s)' },
  { id: 'st_hall', from: 0, to: -1, p: [[14.5, 24.4], [16.5, 24.4], [16.5, 27.5], [14.5, 27.5]], note: 'from the south walkway down to the West Hall' },
  // (no flight between the south-west plaza and the ring: the owner, 2026-11-21, circling it on the overlay: "Not stairs")
  { id: 'st_subway', from: -1, to: -1, p: [[31, 58.3], [33.6, 54.6], [34.8, 56.2], [32.2, 59.8]], note: 'the diagonal flight between the Subway Exit\'s passage and the ring (both read as a storey down now: how far it rises is not clear)' },
  { id: 'st_offices', from: 0, to: 0, p: [[49.6, 6.5], [52.5, 6.5], [52.5, 9], [49.6, 9]], note: 'steps at the Offices\' locked door (how far they rise is not clear from the picture)' },
  { id: 'st_ledge', from: 2, to: 0, p: [[55, 21], [57.5, 21], [57.5, 23.6], [55, 23.6]], note: 'inside the High Ledge Room, down to its foot' },
  { id: 'st_rubble', from: 0, to: 0, p: [[49, 26.5], [53.8, 26.5], [53.8, 29], [49, 29]], note: 'steps on the approach to the East Rubble (how far they rise is not clear)' },
  { id: 'st_bank_w', from: 0, to: -2, p: [[39.3, 0], [40.4, 0], [40.4, 36], [39.3, 36]], note: 'the stepped bank along the Central Channel\'s west side, down to the water' },
  { id: 'st_bank_e', from: 0, to: -2, p: [[46.2, 0], [47.4, 0], [47.4, 36], [46.2, 36]], note: 'the stepped bank along its east side' },
  { id: 'st_ring', from: -1, to: -2, p: [[33.5, 45.11], [35.6, 45.11], [35.6, 48.89], [33.5, 48.89]], note: 'the ring\'s steps down to the nest (built as two flights, west and east: this the west one)' },
  { id: 'st_ramp_w', from: 0, to: -1, p: [[37.2, 33], [40.4, 33], [40.4, 36.4], [37.2, 36.4]], note: 'the stepped curve where the Central Channel\'s west walkway comes down onto the ring' },
  { id: 'st_ramp_e', from: 0, to: -1, p: [[46.2, 33], [49.6, 33], [49.6, 36.4], [46.2, 36.4]], note: 'the same on its east side' },
  { id: 'st_pur', from: -1, to: 0, p: [[54.3, 44.5], [55.6, 44.5], [55.6, 49.5], [54.3, 49.5]], note: 'steps up from the ring to the Purification Chamber\'s passage' },
];
// ON THE GAME'S GRID: the game's tiles are the squares between the half-tile lines, and its playable map moves every wall onto those lines (a doorway traced a little off them was moved shut:
// the south bank could not be reached). So every point of the trace is put on the nearest half-tile line here, once, for the map, the joins and the pictures alike; but not the ring's own
// corners and cuts (OUTER, INNER, K), which are not square to the grid and are kept as they are so the ring stays one width.
const RING_PTS = OUTER.concat(INNER, Object.values(K)), isRing = q => RING_PTS.some(r => Math.abs(r[0] - q[0]) < 0.011 && Math.abs(r[1] - q[1]) < 0.011) || Math.abs(q[0] - C[0]) < 0.011;
const half = v => Math.floor(v) + 0.5, snap = q => isRing(q) ? q : [half(q[0]), half(q[1])];
for (const s of SHAPES) s.p = s.p.map(snap).filter((q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 0.01);
for (const s of STAIRS) s.p = s.p.map(snap);
// THE CUTOFF VALVES (the owner, 2026-11-21: the water "should have cutoff valves at the end of each channel, or at the beginning of the top of the map, or the very north, and then where the west channel meets
// the main channel"): one at the Central Channel's north end, one where the West Channel runs into it. room: the walkway it stands on; at: its tile. THESE ARE THE WATER PANELS (the owner, 2026-11-22: "that's the panels that we're talking about. The eventual design will be on the walls. There's already 3D
// designs for it"): each stands against its walkway's wall for now, a stand-in till the approved model is mounted on the wall (docs/SEWER-PROPS.md).
const VALVES = [   // (THE KIT'S PIECES, placed: the owner, 2026-11-22, of the first 3D pass: "Rooms and props together"; the cutoff valves "Sluice switch + gate", and "Rubble heap, Secret door, Floor
  // drains". kind: a kind of the approved kit (docs/SEWER-PROPS.md §10); r: its tiles [x0, y0, x1, y1]. Where each stands is the agent's.)
  // THE CULVERTS (the owner, 2026-11-22, circling the Central Channel's north end with its gate standing in the water: "I want giant openings Calverts I think it's what they're called"; asked, at
  // "Every channel end", an "Arch"; and of the gates: "Just forget about the thing that sits in the water [...] let's just make a button that closes the pipe or the door from inside"). A culvert is a
  // thin slab on the wall line the channel ends against, as wide as the channel; its button is the kit's sluice switch on a wall near it. The sluice gates are gone, and with them the cutoff at the
  // West Channel's mouth (no wall there to hold a culvert: ask). Where each button stands is the agent's.
  { id: 'culvert_north', room: 'central_channel', kind: 'culvert', r: [38.5, 0.5, 46.5, 0.7], note: 'the Central Channel comes in here, at the map\'s north' },
  { id: 'valve_north', room: 'central_walk_w', kind: 'sluice_switch_turned', r: [35.5, 0.5, 36.5, 1.5], note: 'the north culvert\'s button, on the walkway\'s wall' },
  { id: 'culvert_west', room: 'west_channel', kind: 'culvert', r: [2.5, 16.5, 2.7, 21.5], note: 'the West Channel comes in here, under the entrance landing' },
  { id: 'valve_west', room: 'west_walk_n', kind: 'sluice_switch', r: [3.5, 13.5, 4.5, 14.5], note: 'the west culvert\'s button, on the north walkway\'s wall' },
  { id: 'culvert_drain', room: 'low_drain', kind: 'culvert', r: [57.5, 34.5, 57.7, 36.5], note: 'the small channel comes in here, in the pool room\'s west wall' },
  { id: 'valve_pool', room: 'drain_walk', kind: 'sluice_switch', r: [59.5, 32.5, 60.5, 33.5], note: 'the pool room culvert\'s button, on its north wall' },
  { id: 'valve_drain', room: 'drain_walk', kind: 'drain_valve_turned', r: [57.5, 32.5, 58.5, 33.5], note: 'the drain, on the pool room\'s west wall' },
  { id: 'rubble_east', room: 'er_approach', kind: 'rubble_heap', r: [52.5, 26.5, 53.5, 28.5], note: 'the rubble in the way to East Rubble' },
  // (THE SECRET DOOR into the Northwest Wing, secret_nw, gone 2027-01-01: that room is GRAFT's garden, open to the walkways)
  // GRAFT'S GARDEN AND HIS GREENHOUSE LAB (the owner, 2027-01-01, above at nw_wing; the lab's look their round 1 of 2026-12-19: a greenhouse, and the old purification console rewired). Its models:
  // design/props/models/graftlab.js. All of it stands at the two walls or well inside, so both open sides are floor from end to end. Where each stands is the agent's, provisional.
  { id: 'graft_tree', room: 'nw_wing', kind: 'graft_tree', r: [21.5, 4.5, 24.5, 7.5], note: 'the old tree in the corner of the two walls' },
  { id: 'graft_pond', room: 'nw_wing', kind: 'graft_pond', r: [25.5, 2.5, 29.5, 5.5], note: 'the pond, a pipe out of the north wall running into it' },
  { id: 'graft_planter', room: 'nw_wing', kind: 'graft_planter', r: [28.5, 12.5, 30.5, 13.5], note: 'a low box of flowers beside the steps' },
  { id: 'graft_console', room: 'nw_wing', kind: 'graft_console', r: [30.5, 2.5, 33.5, 3.5], note: 'the old purification console, a gene sequencer now' },
  { id: 'graft_mister', room: 'nw_wing', kind: 'graft_mister', r: [33.5, 2.5, 34.5, 3.5], note: 'the humidifier' },
  { id: 'graft_bed_w', room: 'nw_wing', kind: 'graft_bed', r: [19.5, 7.5, 20.5, 10.5], note: 'a planting bed under grow lights, at the west wall' },
  { id: 'graft_bed_c', room: 'nw_wing', kind: 'graft_bed', r: [25.5, 8.5, 28.5, 9.5], note: 'a planting bed in the middle, before the steps' },
  { id: 'graft_bed_e', room: 'nw_wing', kind: 'graft_bed', r: [31.5, 6.5, 32.5, 9.5], note: 'a planting bed on the open side' },
  // THE BANNED CAVE's pieces (docs/SECRET-ROOMS.md §4): what stands in it and is walked round; all drawn by view3d/bannedcave.js. Lopsided, with open floor between them. Where each stands is the agent's, provisional.
  { id: 'cave_scrap', room: 'nw_wing', kind: 'cave_scrap', r: [22.5, 2.5, 24.5, 3.5], note: 'old scrap the soil has taken back, over the hole to the banned cave' },
  { id: 'cave_crystal', room: 'banned_cave', kind: 'cave_crystal', r: [18.5, -8.5, 21.5, -5.5], note: 'the dark cluster crystal, grown up through the floor; it speaks' },
  { id: 'cave_heap_n', room: 'banned_cave', kind: 'cave_heap', r: [26.5, -11.5, 29.5, -10.5], note: 'dead monitors heaped against the back wall' },
  { id: 'cave_heap_e', room: 'banned_cave', kind: 'cave_heap', r: [31.5, -7.5, 33.5, -5.5], note: 'a big dead monitor on its side and two small ones' },
  { id: 'cave_heap_w', room: 'banned_cave', kind: 'cave_heap', r: [18.5, -3.5, 20.5, -2.5], note: 'dead monitors by the way in' },
  { id: 'cave_heap_m', room: 'banned_cave', kind: 'cave_heap', r: [24.5, -6.5, 25.5, -5.5], note: 'a dead monitor out on the floor' },
  { id: 'cave_heap_s', room: 'banned_cave', kind: 'cave_heap', r: [29.5, -4.5, 30.5, -3.5], note: 'a smashed monitor on its back' },
  { id: 'floor_drain_1', room: 'drain_pool', kind: 'floor_drain', r: [71.5, 29.5, 72.5, 30.5], note: 'a floor drain in the pool\'s bed' },
  { id: 'floor_drain_2', room: 'drain_pool', kind: 'floor_drain', r: [74.5, 32.5, 75.5, 33.5], note: 'a floor drain in the pool\'s bed' },
  // THE CASINO'S SCENERY (the owner, 2026-12-12: "a roulette table and maybe some slot machines on the wall", its owner JACKPOT "a slot machine himself", interviewed: "Bolted in place" behind his
  // counter; the games "Scenery for now"; 2026-12-18: "Room and scenery"). Its models: design/props/models/casino.js. Where each stands is the agent's, provisional.
  { id: 'casino_jackpot', room: 'nw_gallery', kind: 'jackpot', r: [7.5, 4.5, 9.5, 5.5], note: 'ACE, the casino\'s owner (called JACKPOT till 2026-12-29, his id kept): an old scoreboard hung over his counter in the 3D view (view3d/ace.js; scenery: he does not talk yet)' },
  { id: 'casino_counter', room: 'nw_gallery', kind: 'casino_counter', r: [6.5, 6.5, 10.5, 7.5], note: 'ACE\'s counter, the cashier' },
  { id: 'casino_roulette', room: 'nw_gallery', kind: 'roulette_table', r: [3.5, 9.5, 6.5, 11.5], note: 'the roulette table (scenery)' },
  { id: 'casino_slot_1', room: 'nw_gallery', kind: 'slot_machine', r: [3.5, 4.5, 4.5, 5.5], note: 'a slot machine on the north wall (scenery)' },
  { id: 'casino_slot_2', room: 'nw_gallery', kind: 'slot_machine', r: [4.5, 4.5, 5.5, 5.5], note: 'a slot machine on the north wall (scenery)' },
  { id: 'casino_slot_3', room: 'nw_gallery', kind: 'slot_machine', r: [11.5, 4.5, 12.5, 5.5], note: 'a slot machine on the north wall (scenery)' },
  { id: 'casino_slot_4', room: 'nw_gallery', kind: 'slot_machine', r: [12.5, 4.5, 13.5, 5.5], note: 'a slot machine on the north wall (scenery)' },
  { id: 'casino_slot_5', room: 'nw_gallery', kind: 'slot_machine', r: [13.5, 4.5, 14.5, 5.5], note: 'a slot machine on the north wall (scenery)' },
  // HIT AND STAND'S CLINIC (the owner, 2026-12-26: "line down the middle": a strip of tape splits the old office, HIT's half a greasy garage, STAND's a spotless ward, the one table right on the line;
  // their door opens after your first loss in The Underground: js/clinic.js). Its models: design/props/models/clinic.js (the tape is the table's own). The way in from the High Ledge Room is shut the
  // kit's own way, a secret door that reads as the wall, and opens with the door. What stands where is the agent's, provisional.
  { id: 'clinic_door', room: 'ne_door', kind: 'clinic_door', r: [51.5, 6.5, 52.5, 9.5], note: 'the clinic\'s door, shut until you lose down here' },
  { id: 'clinic_crack', room: 'ne_crack', kind: 'secret_door', r: [60.5, 12.5, 62.5, 13.5], note: 'the way into the clinic from the High Ledge Room, shut until its door opens' },
  { id: 'clinic_table', room: 'ne_offices', kind: 'clinic_table', r: [57.5, 5.5, 59.5, 6.5], note: 'the one table, right on the line of tape' },
  { id: 'clinic_bench', room: 'ne_offices', kind: 'garage_bench', r: [54.5, 2.5, 57.5, 3.5], note: 'HIT\'s workbench and its tools on the wall' },
  { id: 'clinic_drums', room: 'ne_offices', kind: 'garage_drums', r: [52.5, 4.5, 53.5, 5.5], note: 'HIT\'s oil drums and tyres' },
  { id: 'clinic_cabinet', room: 'ne_offices', kind: 'ward_cabinet', r: [59.5, 2.5, 61.5, 3.5], note: 'STAND\'s medicine cabinet' },
  { id: 'clinic_bed', room: 'ne_offices', kind: 'ward_bed', r: [62.5, 2.5, 64.5, 3.5], note: 'STAND\'s bed, made' },
  // NO REFUNDS (the owner, 2026-12-28, interviewed: "NO REFUNDS: Southwest Storage", among the crates near Brak; "Machine C, patched up"): the canteen's old vending machine, against the north wall of the
  // room's little alcove (js/norefunds.js; its model design/props/models/norefunds.js). The tile, and the crate beside it, are the agent's, provisional.
  { id: 'norefunds', room: 'sw_storage', kind: 'refresh_machine', r: [18.5, 39.5, 19.5, 40.5], note: 'NO REFUNDS, the canteen\'s old vending machine: buys your cards, sells RE-FRESH cans' },
  // THE FLASK IN ROUND JUNCTION'S POOL (the owner, 2026-12-29, of SUDS's quest: "Put an explosive barrel next to the area in the water that will automatically spawn it, or wait"; "Barrel: the explosive flask"):
  // js/hazards.js; set off, the big MUD PUP comes up at once (js/mudpup.js). "The explosive flask is supposed to be floating in the water": it does
  // (view3d/mudpups.js afloat). FLUX MOVE does not reach it there. The tile is the agent's.
  { id: 'pup_flask', room: 'junction_nest', kind: 'hazard_explosive', r: [41.5, 51.5, 42.5, 52.5], note: 'an explosive flask floating in the pool, near where the big MUD PUP climbs out' },
  // SIDE QUEST'S THREE BLOCKED DRAINS (the owner, 2026-12-29: "Drains: by class", "Drains: spread out", one in each far corner; js/league.js; models design/props/models/league.js). The tiles are the agent's.
  { id: 'league_rust', room: 'west_cell', kind: 'league_rust', r: [2.5, 24.5, 3.5, 26.5], note: 'a drain sealed with solid rust, for a Brawler to smash' },
  { id: 'league_grease', room: 'high_ledge', kind: 'league_grease', r: [52.5, 13.5, 54.5, 14.5], note: 'a drain stuffed with old grease, for a Mage to blast' },
  { id: 'league_pump', room: 'drain_north', kind: 'league_pump', r: [73.5, 24.5, 75.5, 25.5], note: 'a jammed pump, for a Technician to set going' },
  { id: 'norefunds_crate', room: 'sw_storage', kind: 'crate', r: [17.5, 39.5, 18.5, 40.5], note: 'a crate beside him' },
];
// THE BRIDGES (the owner, 2026-12-29: "I would like some makeshift bridges across the channel and maybe one more structurally fit or structurally incorporated one"; of four shown, the raft in its second
// place and the stone one beside it: "Only spot I really need"; the planks: "This too yes"; the fourth, sheet iron by Round Junction, left out; then "Make the original bridge next to the entrance larger and
// more polished"): decks laid over the water, not pieces of their own: a channel runs on whole under them, so the MUD PUPS swim through. r: the tiles walked on, bank to bank (along x, or along y with
// axis: 'y'); from, to: the walkways they join; kind: how it is made (view3d/channelbridges.js); rise: how high the way over it lies against the walkways, [how far across, 0 to 1; how much higher, in the
// map's heights], straight between. How wide, how high and what of: THE AGENT'S, PROVISIONAL. They keep clear of the two broken railings the MUD PUPS climb out by.
const ARCH = h => [[0, 0], [0.08, 0.1], [0.2, 0.55], [0.35, 0.9], [0.5, 1], [0.65, 0.9], [0.8, 0.55], [0.92, 0.1], [1, 0]].map(([t, k]) => [t, +(k * h).toFixed(3)]);
const BRIDGES = [
  { id: 'west_bridge', kind: 'grand', over: 'west_channel2', axis: 'y', from: 'west_walk_n2', to: 'west_walk_s2', r: [21.5, 16.5, 25.5, 21.5], rise: ARCH(0.42), note: 'THE BRIDGE by the West Entrance: a stone arch with a balustrade and four lanterns; two tiles wide till 2026-12-29, four since' },
  { id: 'bridge_planks', kind: 'planks', over: 'central_channel', from: 'central_walk_w', to: 'central_walk_e', r: [38.5, 3.5, 46.5, 5.5], rise: [[0, 0], [0.5, -0.16], [1, 0]], note: 'scaffold planks and an old door over two pipes, sagging in the middle' },
  { id: 'bridge_stone', kind: 'stone', over: 'central_channel', from: 'central_walk_w', to: 'central_walk_e', r: [38.5, 13.5, 46.5, 16.5], rise: ARCH(0.4), note: 'the West Channel\'s north walkway carried on over the water: the one built with the place' },
  { id: 'bridge_drums', kind: 'drums', over: 'west_channel3', axis: 'y', from: 'central_walk_w', to: 'central_walk_w_s', r: [36.5, 16.5, 38.5, 21.5], rise: [[0, 0], [0.04, 0], [0.26, -0.56], [0.74, -0.56], [0.96, 0], [1, 0]], note: 'pallets lashed on floating oil drums, a ramp down at each end; over the West Channel\'s mouth, where the west walkway breaks off, so that bank can be walked from end to end' },   // (first drawn straight across the channel at y 22.5, its end jammed in the corner by the West Channel: the owner, 2026-12-29: "Bad spot but god design")
];
module.exports = { VALVES, BRIDGES, snap, STAIRS, SHAPES, W: 80, H: 72, C, RO, RI };
if (require.main === module) {
  const S = +(process.argv[2] || 3), T = 995 / 80 * S, COL = { water: '0,220,255', drain: '0,255,160', walk: '255,230,0', floor: '255,255,255', upper: '255,150,0', ring: '255,230,0', nest: '255,0,255' };
  const mid = p => [p.reduce((a, q) => a + q[0], 0) / p.length * T, p.reduce((a, q) => a + q[1], 0) / p.length * T];
  if (process.argv[3] === 'stairs') { console.log(STAIRS.map(s => `fill rgba(255,40,40,0.45) stroke rgba(255,60,60,1) stroke-width 3 polygon ${s.p.map(q => (q[0] * T).toFixed(1) + ',' + (q[1] * T).toFixed(1)).join(' ')}`).join(' ')); return; }
  if (process.argv[3] === 'levels') { console.log(SHAPES.filter(s => !/ring_e/.test(s.id)).map(s => { const m = mid(s.p); return `fill black stroke black stroke-width 4 text ${m[0] - 14},${m[1] + 8} '${s.lvl > 0 ? '+' + s.lvl : s.lvl}' fill white stroke none text ${m[0] - 14},${m[1] + 8} '${s.lvl > 0 ? '+' + s.lvl : s.lvl}'`; }).join(' ')); return; }
  console.log(SHAPES.map(s => `fill rgba(${COL[s.kind]},0.28) stroke rgba(${COL[s.kind]},1) stroke-width 3 polygon ${s.p.map(q => (q[0] * T).toFixed(1) + ',' + (q[1] * T).toFixed(1)).join(' ')}`).join(' '));
}
