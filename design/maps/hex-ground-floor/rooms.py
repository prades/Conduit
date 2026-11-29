# THE HEXAGON GROUND FLOOR's rooms (docs/FACILITY.md, "The hexagon ground floor"): the approved draft 5 (draft-5-chosen.json, in tiles) cut into the game's rooms.
# Each cut is a straight line between two areas: "open" where the areas run into each other with no wall, "wall" where the owner drew one. Every edge on the outline is a wall.
# Writes rooms.json (tiles); tools/hexfloor.js makes js/hexfloormap.js from it. Run: python3 rooms.py (needs shapely).
import json, math, os
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union, polygonize
from shapely import set_precision
HERE = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(HERE, 'draft-5-chosen.json')))
O = [tuple(p) for p in d['outline']]; (A, P1), (J, LEND) = [tuple(map(tuple, w)) for w in d['walls']]
k = 1 / math.sqrt(3)
def at(x, y):   # the outline's corner nearest (x, y)
    i = min(range(len(O)), key=lambda i: math.hypot(O[i][0] - x, O[i][1] - y)); assert math.hypot(O[i][0] - x, O[i][1] - y) < 0.2, (x, y); return i
def left_x(y):   # the outline's west side between corners 28 and 29, and 27 and 28
    for i, j in ((at(0, 5.68), at(6.47, 16.89)), (at(6.47, 16.89), at(0.03, 28.05))):
        if min(O[i][1], O[j][1]) <= y <= max(O[i][1], O[j][1]): return O[i][0] + (y - O[i][1]) * (O[j][0] - O[i][0]) / (O[j][1] - O[i][1])
def east(y):   # where the line across at y meets the outline's east side
    xs = [p0[0] + (y - p0[1]) * (p1[0] - p0[0]) / (p1[1] - p0[1]) for p0, p1 in zip(O, O[1:] + O[:1]) if p0[1] != p1[1] and min(p0[1], p1[1]) <= y <= max(p0[1], p1[1])]
    return (max(xs), y)
Q = O[at(8.31, 24.89)]   # the blocked wedge's south-west corner (after R, J, P1)
assert abs(Q[0] - 8.31) < 0.1, Q
CUTS = [   # (from, to, kind)
    (O[at(8.79, 5.44)], A, 'open'),                                   # 1 and 8 | 2: the way from the Crystal Chamber and the stairs hallway into the Server Room
    ((left_x(A[1]), A[1]), A, 'open'),                   # 1 | 8
    (A, P1, 'wall'),                                     # 8 | 2: the diagonal wall
    ((left_x(Q[1]), Q[1]), Q, 'open'),                   # 8 | 7: the hallway into the way to the Observation Deck
    (J, LEND, 'wall'),                                   # 2 | 6: the lounge wall
    (LEND, east(LEND[1]), 'open'),                       # 2 and 4 | 6 and 5
    (O[at(34.35, 12.94)], (O[at(34.35, 12.94)][0], LEND[1]), 'open'),                  # 2 | 4: from the blocked-off notch's south-east corner
    (O[at(36.39, 29.19)], (O[at(36.39, 29.19)][0], LEND[1]), 'open'),                # 6 | 5: from the notch in the south wall
]
LOUNGE = (P1[0] + 3.2, 16.0, LEND[0] - 0.4, LEND[1])    # the Lounge: north of the lounge wall (its size provisional)
CUTS += [((LOUNGE[0], LOUNGE[1]), (LOUNGE[2], LOUNGE[1]), 'open'), ((LOUNGE[0], LOUNGE[1]), (LOUNGE[0], LOUNGE[3]), 'open'), ((LOUNGE[2], LOUNGE[1]), (LOUNGE[2], LOUNGE[3]), 'open')]
AREAS = [   # id, label, a point inside
    # (the areas the owner named after today's rooms take those rooms' ids, so what the game knows of them, the Crystal's room, the hallway's door down to the arena, holds; the others are new, hx_)
    ('crystal_chamber', 'Crystal Chamber', (5, 6)), ('front_lobby', 'Server Room', (20, 6)), ('show_room', 'Warehouse', (41, 8)),
    ('hx_stairs_up', 'Stairs Up', (43, 25)), ('lab_hallway', 'Main Hallway', (25, 25)), ('hx_observation_way', 'Way to the Observation Deck', (5, 29)),
    ('hx_stairs_hallway', 'Stairs Hallway', (7, 18)), ('lounge', 'Lounge', (24, 18)),
]
def ext(a, b, e=0.02):   # a cut a little longer at both ends, so it meets the outline
    dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); return LineString([(a[0] - dx / L * e, a[1] - dy / L * e), (b[0] + dx / L * e, b[1] + dy / L * e)])
# every cut's end that lies on the outline's edge made a corner of it, so the cuts meet the outline exactly (no cut need run past its end)
def _insert(V, q):
    for i in range(len(V)):
        p0, p1 = V[i], V[(i + 1) % len(V)]
        if any(math.hypot(q[0] - v[0], q[1] - v[1]) < 1e-6 for v in (p0, p1)): return V
        if LineString([p0, p1]).distance(Point(q)) < 1e-6: return V[:i + 1] + [q] + V[i + 1:]
    return V
for a_, b_, _ in CUTS: O = _insert(_insert(O, a_), b_)
# the outline and every cut, noded where they meet, made into faces (a cut may end at another cut's end, inside the floor)
lines = set_precision(unary_union([LineString(O + [O[0]])] + [LineString([a, b]) for a, b, _ in CUTS]), 1e-6)   # (on a fine grid, so cuts meeting at a point inside the floor share it)
pieces = [p for p in polygonize(lines) if Polygon(O).buffer(1e-6).contains(p)]
def on(seg, p, q, tol=0.05):   # the edge p-q lies along the cut seg
    s = LineString(seg); return s.distance(Point(p)) < tol and s.distance(Point(q)) < tol
rooms = []
for rid, label, pt in AREAS:
    hits = [p for p in pieces if p.contains(Point(pt))]; assert len(hits) == 1, (rid, len(hits))
    P = hits[0]; V = list(P.exterior.coords)[:-1]
    if P.exterior.is_ccw: V = V[::-1]
    def kinds_of(V):
        out = []
        for i in range(len(V)):
            p, q = V[i], V[(i + 1) % len(V)]; kind = 'wall'
            for a, b, ck in CUTS:
                if on((a, b), p, q): kind = ck; break
            out.append(kind)
        return out
    kinds = kinds_of(V)
    merged = True   # a corner on a straight run is taken out when the two edges either side of it are of one kind
    while merged:
        merged = False
        for i in range(len(V)):
            p0, p1, p2 = V[i - 1], V[i], V[(i + 1) % len(V)]
            if kinds[i - 1] == kinds[i] and abs((p1[0] - p0[0]) * (p2[1] - p1[1]) - (p1[1] - p0[1]) * (p2[0] - p1[0])) < 1e-6:
                V = V[:i] + V[i + 1:]; kinds = kinds[:i] + kinds[i + 1:]; kinds[i - 1] = kinds[i - 1]; merged = True; break
    rooms.append({'id': rid, 'label': label, 'polygon': [[round(x, 3), round(y, 3)] for x, y in V], 'edge_kinds': kinds})
left = [p for p in pieces if not any(p.contains(Point(pt)) for _, _, pt in AREAS)]
assert not left, 'pieces with no area: %d' % len(left)
json.dump({'rooms': rooms, 'lounge': LOUNGE}, open(os.path.join(HERE, 'rooms.json'), 'w'), indent=1)
for r in rooms: print(r['id'], len(r['polygon']), 'corners', round(Polygon(r['polygon']).area), 'tiles', r['edge_kinds'].count('open'), 'open edges')

# ONE FLOOR (the owner, 2026-11-28: "you don't need to separate the rooms. All the rooms, the facility needs to be one whole area now ... we're getting rid of the rooms idea"): the areas above
# are kept as the furnishing's zones only; the game's floor is ONE outline, the areas together, with the owner's two walls cut into it a tile thick (the Lounge's wall, taken from the hallway's side,
# and the diagonal by the stairs hallway, a tile across, taken from the stairs hallway's side), each joined to the outline at the blocked wedge. `hangout`: the Main Hallway's area, where the followers keep to.
from shapely.geometry import box as _box
# THE EXPERIMENT LAB, A BAY OF THE FLOOR (the owner, 2026-11-28: "The experiment lab needs to be its own room within the facility ... We're gonna make it smaller. It doesn't have all that junk in
# it anymore ... you don't have to walk into it or anything. It should be another room, part of the whole facility"; asked where: "A new bay off area 8"): a flat-topped hexagon, 5 tiles a
# side (provisional), its east corner the inward corner of the stairs hallway's west wall, so its two east sides lie along that wall and are open onto the hallway
_E = (O[at(6.47, 16.89)][0], O[at(6.47, 16.89)][1]); _s = 5.0; _c = (_E[0] - _s, _E[1])
LAB = [(_c[0] + _s * math.cos(math.radians(a_)), _c[1] - _s * math.sin(math.radians(a_))) for a_ in (0, 60, 120, 180, 240, 300)]
rooms.append({'id': 'hx_lab', 'label': 'Experiment Lab', 'polygon': [[round(x, 3), round(y, 3)] for x, y in LAB], 'edge_kinds': ['open', 'wall', 'wall', 'wall', 'wall', 'open']})
_all = unary_union([Polygon(r['polygon']).buffer(0.002) for r in rooms]).buffer(-0.002)
# THE WATER FEATURE'S PLACE (the owner, 2026-11-28, marking the plan: "the top trapezoid is going to be a water feature. It's going to have a back wall and then a fountain area or a pool area";
# "the wall is going to block off some of the server area now"): the lower part of the blocked-off area 3 is opened as floor (the pool lies in it and on into the Servers), and its back wall, a
# tile thick along y = 9, runs west from area 3 across the Servers' floor
POOL_A = [(17.6, 9.0), (36.63, 9.0), (34.35, 12.94), (19.87, 12.94)]
_n3 = Polygon([(26.0, 9.0), (36.63, 9.0), (34.35, 12.95), (28.39, 12.95)])
_all = _all.union(_n3.buffer(0.01)).buffer(0)
_bw = _box(17.6, 8.0, 26.8, 9.0)
# THE WAY TO THE OBSERVATION DECK (the owner, 2026-11-29: "I wanted the observation deck to be a part of the facility, the old observation deck that looks out to the arena. I want that to
# connect"): the notch between area 7 and the Main Hallway's west tip is floor, a foyer whose south wall lies on the floor's south line; the old deck stands just south of it, and its door
# and steps up (today's, from Teleport Room 1) open from this foyer (tools/hexfloor.js)
_ap = O[at(10.36, 28.45)]; _ys = max(p[1] for r in rooms for p in r['polygon'])
_g = 0.0   # (no wall between the foyer and the hallway's tip: the owner, 2026-11-29, of the strip first kept there, "Remove that column in the middle of it". The blocked wedge is then an island in the floor: `wedge`, below, a raised bed standing on it)
_c7 = O[at(7.73, 33.01)]; _ys = 33.72   # (area 7's south-east corner: the foyer's west wall runs on from it at 120 degrees exactly; its south wall a hair past the floor's south line, so both snap to one row)
_ty = _ap[1] + _g / (2 * k)
FOYER = [(_c7[0] + (_c7[1] - _ty) * k, _ty), (_c7[0] - (_ys - _c7[1]) * k, _ys), (_ap[0] - _g + (_ys - _ap[1]) * k, _ys)]
_all = _all.union(Polygon(FOYER).buffer(0.01)).buffer(0)
_lw = _box(J[0] - 1.6, J[1], LEND[0], J[1] + 1.0)                                  # the Lounge's wall
_dg = Polygon([(A[0] + 0.001, A[1]), (A[0] - 1.0, A[1]), (P1[0] - 1.0 + 0.6 * k, P1[1] + 0.6), (P1[0] + 0.001 + 0.6 * k, P1[1] + 0.6)])   # the diagonal wall, run on a little into the wedge
# THE WEDGE IS WALL AGAIN (the owner, 2026-11-29, of the low plinth the agent made of it: "you decided to lower the wall in the middle area that whole wall needs to be erected again"): a wall a
# tile thick runs from the wedge's south corner down the pool side of the deck's stairs to the floor's south line, so the wedge joins the outside: full wall all round, and the stairs' own wall
_u = (0.5, math.sqrt(3) / 2); _wn2 = (-math.sqrt(3) / 2, 0.5); _sa = (_ap[0] - _u[0] * 0.25, _ap[1] - _u[1] * 0.25); _sb = (_ap[0] + (33.9 - _ap[1]) * k, 33.9)
_tp = (_ap[0] - _u[0] * 0.6, _ap[1] - _u[1] * 0.6)   # (its top a little up the wedge's west side, so the two join along an edge)
# (its hallway face one straight line from the wedge's west point down: the owner, 2026-11-29, scribbling over the recess it left under the stairs: "Can't you make this the wall area, so
#  hallway doesn't have jagged areas under the stairs". The stairs hallway's wall runs on a tile past the wedge's point, then turns down along the stairs.)
_Q = O[at(8.31, 24.89)]; _QN = (_Q[0] - k, _Q[1] + 1.0)
_sw = Polygon([_Q, _sb, (_sb[0] - 2 * k, _sb[1]), _QN])
# (A THICK WALL, not a strip: a wall one tile thick on a slant came out ragged, its two faces and the blocks between poking past each other: the owner, 2026-11-29, "Still a big obtrusion on
#  both sides of the wall". It is two tiles thicker on the pool's side, a solid mass like the wedge it joins: the pool and the hallway's tip give up their west two tiles to it.)
_R = O[at(10.92, 29.42)]; _X = (_R[0] + 2 * k, _R[1] - 2.0); _SE = (_X[0] + (_sb[1] - _X[1]) * k, _sb[1])
_sw = _sw.union(Polygon([_R, _X, _SE, _sb]).buffer(0.005)).buffer(0)
_fl = _all.difference(_lw).difference(_dg).difference(_bw).difference(_sw)
if _fl.geom_type != 'Polygon': _fl = max(_fl.geoms, key=lambda g: g.area)
_V = list(_fl.exterior.coords)[:-1]
if _fl.exterior.is_ccw: _V = _V[::-1]
_m = True
while _m:   # corners on a straight run taken out
    _m = False
    for i in range(len(_V)):
        p0, p1, p2 = _V[i - 1], _V[i], _V[(i + 1) % len(_V)]
        if abs((p1[0] - p0[0]) * (p2[1] - p1[1]) - (p1[1] - p0[1]) * (p2[0] - p1[0])) < 1e-4 or math.hypot(p2[0] - p1[0], p2[1] - p1[1]) < 0.3: _V = _V[:i] + _V[i + 1:]; _m = True; break   # (and a corner with a stub of an edge after it)
_exact = FOYER + [tuple(_c7), _X, _SE, _QN] + [tuple(p) for p in O]   # (the union leaves its corners a hair off: each put back exactly on its line)
_V = [next((e for e in _exact if math.hypot(p[0] - e[0], p[1] - e[1]) < 0.06), p) for p in _V]
_D = json.load(open(os.path.join(HERE, 'rooms.json')))
_D['rooms'] = rooms
_D['floor'] = [[round(x, 3), round(y, 3)] for x, y in _V]
_D['pools'] = [{'id': 'hx_pool_a', 'polygon': POOL_A, 'back': [POOL_A[0], POOL_A[1]]},   # (each with its back wall, where its fountains stand)
               {'id': 'hx_pool_b', 'polygon': [(16.52, 20.75), (20.8, 20.75), (13.38, 33.55), (10.92, 29.42)], 'back': [(16.52, 20.75), (10.92, 29.42)]}]
_D['top_door'] = [(45.65, 19.33), (42.2, 23.25)]   # (the owner: the thick line by the staircase "is actually where the top floor door should be")
_D['wedge'] = [[round(x, 3), round(y, 3)] for x, y in list(max(_fl.interiors, key=lambda r: Polygon(r).area).coords)[:-1]] if len(_fl.interiors) else None
_D['hangout'] = next(r['polygon'] for r in rooms if r['id'] == 'lab_hallway')
json.dump(_D, open(os.path.join(HERE, 'rooms.json'), 'w'), indent=1)
print('one floor:', len(_V), 'corners,', round(Polygon(_V).area), 'tiles; holes:', len(_fl.interiors))
