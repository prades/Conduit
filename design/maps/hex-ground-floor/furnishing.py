# THE HEXAGON GROUND FLOOR'S FURNISHING (docs/FACILITY.md, "The hexagon ground floor"; the layout approved 2026-11-28, "Good to go"; the new pieces' drafts approved, "Sure"): every piece on
# hexes of the game's floor grid (js/cardbattle.js THE HEXES), in the game's own frame: the rooms' corners as the game snaps them (js/facility.js _facP), so nothing drifts off its hex or into a wall.
# Writes furnishing.json (the props and stations, in sketch px, for tools/hexfloor.js) and furnishing.png (the plan, drawn from the same data). Run: python3 furnishing.py
import json, math, os
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import unary_union
HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(HERE, 'rooms.json')))
PLACE = 760 - max(p[1] for r in R['rooms'] for p in r['polygon']) * 20   # (tools/hexfloor.js: its south wall on y = 760)
snapw = lambda v: math.floor(v) + 0.5   # (a corner as the game snaps it: Math.round(px / 20 - 0.5) + 0.5)
ROOMS = {r['id']: Polygon([(snapw(p[0]), snapw(p[1] + PLACE / 20)) for p in r['polygon']]) for r in R['rooms']}
# THE FLOOR IS ONE (rooms.json `floor`: the owner, 2026-11-28, "we're getting rid of the rooms idea"): the areas are the furnishing's zones only, each kept inside the one floor's outline
FLOORP = Polygon([(snapw(p[0]), snapw(p[1] + PLACE / 20)) for p in R['floor']]).buffer(0)
WEDGE = Polygon([(snapw(p[0]), snapw(p[1] + PLACE / 20)) for p in R['wedge']]).buffer(0) if R.get('wedge') else None   # (the blocked wedge: an island in the floor, a raised bed on it)
if WEDGE is not None: FLOORP = FLOORP.difference(WEDGE)
for _k in list(ROOMS):
    _g = ROOMS[_k].intersection(FLOORP); ROOMS[_k] = _g if _g.geom_type == 'Polygon' else max(_g.geoms, key=lambda q: q.area)
FACE, WIDE = {}, []   # (a piece's facing, by its first hex; the wide pieces set along a wall)
def inward(x, y):   # the way into the floor from the wall nearest a point: (nx, ny), and how far the wall is
    q = FLOORP.exterior.interpolate(FLOORP.exterior.project(Point(x, y))); d = math.hypot(x - q.x, y - q.y) or 1; return ((x - q.x) / d, (y - q.y) / d), d
OFF = (0.5, PLACE / 20 + 0.5)   # (a point of the drawn plan, in draft tiles, to the game's world tiles)
DY = 0
H = math.sqrt(3) / 2
def hx(x, y):   # the nearest hex middle of the floor's grid, in world tiles
    r = round(y / H); best = None
    for rr in (r - 1, r, r + 1):
        cx = round(x - (rr % 2) * 0.5) + (rr % 2) * 0.5; cy = rr * H; d = math.hypot(cx - x, cy - y)
        if best is None or d < best[0]: best = (d, cx, cy)
    return best[1], best[2]
# kind: R today's piece back (a station or furniture the old rooms had), X the new six-sided cargo already built, N a new six-sided piece to model, C a new corner piece shaped to a 60 or 120 degree corner
P = []
def hexes_of(pts):   # a piece's hexes: its first point snapped, the rest kept in the same hex offsets (rows a hex apart, x a hex apart along a row)
    x0, y0 = hx(*pts[0]); r0 = round((y0 + DY) / H); out = []
    for (x, y) in pts:
        dr = round((y - pts[0][1]) / H); r = r0 + dr; xx = x0 + round(x - pts[0][0] - ((r % 2) - (r0 % 2)) * 0.5) + ((r % 2) - (r0 % 2)) * 0.5
        out.append((xx, r * H - DY))
    return out
TAKEN = set()
def ok_at(room, hs, wall):
    poly = ROOMS[room]
    for (x, y) in hs:
        pt = Point(x, y)
        if not poly.contains(pt) or poly.exterior.distance(pt) < wall or (round(x, 2), round(y, 2)) in TAKEN: return False
    return True
def add(room, kind, label, pts, wall=0.42):
    pts = [(x + OFF[0], y + OFF[1]) for (x, y) in pts]; hs = hexes_of(pts); best = None
    for ring in range(0, 4):   # the nearest shift, in hexes, that puts every hex of it on floor, off the walls and on no other piece
        for dq in range(-ring, ring + 1):
            for dr in range(-ring, ring + 1):
                if max(abs(dq), abs(dr)) != ring: continue
                cand = []
                for (x, y) in hs:
                    r = round((y + DY) / H) + dr; cx = x + dq + ((r % 2) - ((r - dr) % 2)) * 0.5; cand.append((cx, r * H - DY))
                if ok_at(room, cand, wall): best = cand; break
            if best: break
        if best: break
    if not best: print('NO ROOM FOR', room, label); return
    for (x, y) in best: TAKEN.add((round(x, 2), round(y, 2)))
    P.append((room, kind, label, best))
# ── THE RULES (the owner, 2026-11-28, of the first placement: "it looks pretty bad", asked: "Too scattered, Not against walls, Rooms too empty"): the equipment lines the walls in unbroken runs,
# hex after hex, each room with its own run (racks in the Server Room, pallet racks in the Warehouse, the hallway's vending and benches), its corners filled; the stations and the owner's
# diagonal racks first; the middles kept open for battles; nothing within reach of a doorway, a stairwell or the arena's door.
# THE FANCY FLOOR (the owner, 2026-11-28, on the plan: two pools, each with fountains on its back wall, and "a spiral staircase in spirit ... hexagonal steps as it ascends", "It should go against
# the wall", up to "where the top floor door should be"; of the pools: "You can walk through the pool if you freeze it"): nothing else stands in a pool or on the stairs
W2 = lambda p: (p[0] + OFF[0], p[1] + OFF[1])
# A POOL AGAINST ITS WALL (the owner, 2026-12-25, of the Main Hallway's west pool and its cascade: "I need this display with all the hexagons on it to be moved to the wall along with the
# river. It should match up perfectly"): a pool's back edge is drawn by hand on the plan, but the game snaps the floor's corners to the tiles (FLOORP), so the hand line drifted off its wall
# (the west pool's by about 6 degrees: a tile out from the wall at its north end, through the wall's corner at its south end). The back is laid on the floor's own wall it runs along: its two
# corners slid along the pool's sides onto that wall's line, so the floor's outline cuts the water at the wall and the cascade (below) stands on it
def _wall_of(a, b):   # the floor's wall edge a hand-drawn back line runs along: (a point on it, its direction), the nearest edge of a like direction
    ex = list(FLOORP.exterior.coords); L = math.dist(a, b); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); m = Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); best = None
    for p, q in zip(ex, ex[1:]):
        l = math.dist(p, q)
        if l < 1: continue
        e = ((q[0] - p[0]) / l, (q[1] - p[1]) / l)
        if abs(e[0] * u[1] - e[1] * u[0]) > 0.2: continue   # (within about 11 degrees)
        d = LineString([p, q]).distance(m)
        if best is None or d < best[0]: best = (d, p, e)
    return best[1], best[2]
def _onto(p, side, w0, e):   # p slid along the pool's side (from `side` through p) until it meets the wall's line
    dx, dy = p[0] - side[0], p[1] - side[1]; den = dx * e[1] - dy * e[0]
    t = ((w0[0] - side[0]) * e[1] - (w0[1] - side[1]) * e[0]) / den; return (side[0] + dx * t, side[1] + dy * t)
def _wall_run(w0, e):   # the floor's wall edges on that line (a wall can be two edges in a row), and how far along it they reach
    ex = list(FLOORP.exterior.coords); off = lambda v: abs((v[0] - w0[0]) * e[1] - (v[1] - w0[1]) * e[0]) < 1e-6
    onl = [(p, r) for p, r in zip(ex, ex[1:]) if math.dist(p, r) > 1e-6 and off(p) and off(r)]
    ts = [(v[0] - w0[0]) * e[0] + (v[1] - w0[1]) * e[1] for pr in onl for v in pr]; return onl, min(ts), max(ts)
def _pool(q):
    pts = [W2(p) for p in q['polygon']]; bw = [W2(p) for p in q['back']]; w0, e = _wall_of(bw[0], bw[-1]); n = len(pts); _, t0, t1 = _wall_run(w0, e)
    ia, ib = (min(range(n), key=lambda i: math.dist(pts[i], bw[k])) for k in (0, -1))
    for i, j in ((ia, ib), (ib, ia)):   # (each back corner along its other side: the neighbour that is not the other back corner; one that lands past the wall's end, on the wall's end)
        side = pts[(i - 1) % n] if (i - 1) % n != j else pts[(i + 1) % n]; p = _onto(pts[i], side, w0, e)
        t = (p[0] - w0[0]) * e[0] + (p[1] - w0[1]) * e[1]; t = min(max(t, t0), t1); pts[i] = (w0[0] + e[0] * t, w0[1] + e[1] * t)
    return dict(q, poly=Polygon(pts).intersection(FLOORP.buffer(-0.02, join_style=2)), backw=[pts[ia], pts[ib]], wall=(w0, e))
POOLS = [_pool(q) for q in R['pools']]
DOORL = LineString([W2(p) for p in R['top_door']])
FANCY = []   # (kind, x, y, face)
# THE CASCADE WALLS (the owner, 2026-11-29: "Need to make the wall behind the pools to have a cascading water feature that has hexagon shaped metal parts that have a sheen"): each pool's back
# wall faced, its whole length, with a cascade (hexequip.js cascadewall: a honeycomb of six-sided metal plates, two stepped ledges of six-sided trays, water falling tier to tier into the pool),
# its back on the wall, its front to the pool, standing in the pool's water along its back edge: the model nearest its length stretched to it. In place of the fountains three hexes apart.
CASCADES = []   # (outline, face, size, stretch)
for q in POOLS:
    # (2026-12-25: along the stretch of its wall the water touches, its back on the wall's line: the floor's wall edges on that line, against the pool)
    (w0, e) = q['wall']; along = lambda p: (p[0] - w0[0]) * e[0] + (p[1] - w0[1]) * e[1]; onl = [LineString(pr) for pr in _wall_run(w0, e)[0]]
    touch = unary_union(onl).intersection(q['poly'].buffer(0.03, join_style=2)); ts = [along(c) for g in getattr(touch, 'geoms', [touch]) for c in g.coords]
    a = (w0[0] + e[0] * min(ts), w0[1] + e[1] * min(ts)); b = (w0[0] + e[0] * max(ts), w0[1] + e[1] * max(ts))
    L = math.dist(a, b); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    nn = (-u[1], u[0]); c_ = q['poly'].centroid
    if (c_.x - m[0]) * nn[0] + (c_.y - m[1]) * nn[1] < 0: nn = (-nn[0], -nn[1])   # (its front to the pool)
    D = 0.4; c = (m[0] + nn[0] * D / 2, m[1] + nn[1] * D / 2)   # (shallow: flat plates on a backdrop, the water just in front)
    rect = Polygon([(c[0] + u[0] * sx * L / 2 + nn[0] * sy * D / 2, c[1] + u[1] * sx * L / 2 + nn[1] * sy * D / 2) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    n_ = max(1, round(L)); CASCADES.append((rect, math.atan2(nn[0], nn[1]), '%dx1' % n_, round(L / n_, 4)))
# THE STAIRS (the owner, 2026-11-28, of the hexagon steps: "Can we just make them normal looking stairs but run along the wall?"): three straight flights along area 5's south, south-east
# and north-east walls, a landing in each corner between them, the last landing the top-floor door's (near where the owner drew its line)
STAIRZ = ROOMS['hx_stairs_up']; STAIRS = []   # (kind, outline, face)
_SW = [W2(p) for p in ((38.4, 32.6), (46.3, 32.6), (49.8, 26.5), (45.9, 19.7))]; _SW = [min(FLOORP.exterior.coords, key=lambda c: math.hypot(c[0] - p[0], c[1] - p[1])) for p in _SW]   # (the walls' corners, as the floor has them)
# ONE STAIRCASE, FITTED (the owner, 2026-11-28, of three separate flights and hexagon landings: "They're overlapping a little bit ... make it look clean, Mr. Architect"): the flights are strips
# STAIR_W wide flat against the three walls; at each corner the two strips meet on the lines square to their walls through one point (where their inner edges cross), and the landing is the
# kite between them, so nothing overlaps and nothing gaps; the slope is one all the way (each flight rises by its length's share of three tiles); the top landing runs on along the last
# wall, the top-floor door on it against the wall. Written to design/props/models/_hexstairdata.js (the model's measures, about the footprint's middle) for the one model, grandstair.
STAIR_W, STAIR_TOP, STAIR_START, TOP_LAND = 2.4, 3.0, 1.2, 2.4
def _inw(m, u):
    n = (-u[1], u[0]); return n if FLOORP.contains(Point(m[0] + n[0] * 0.5, m[1] + n[1] * 0.5)) else (u[1], -u[0])
def _unit(a, b): L = math.hypot(b[0] - a[0], b[1] - a[1]); return ((b[0] - a[0]) / L, (b[1] - a[1]) / L), L
_seg = []
for k in range(3):
    u, L = _unit(_SW[k], _SW[k + 1]); m = ((_SW[k][0] + _SW[k + 1][0]) / 2, (_SW[k][1] + _SW[k + 1][1]) / 2); _seg.append((u, L, _inw(m, u)))
def _foot(k):   # how far from corner k+1 (between wall k and wall k+1) the strips' shared lines stand, along each wall
    u0, u1 = _seg[k][0], _seg[k + 1][0]; th = math.acos(max(-1, min(1, -(u0[0] * u1[0] + u0[1] * u1[1])))); return STAIR_W / math.tan(th / 2)
d1, d2 = _foot(0), _foot(1)
_t = [(STAIR_START, _seg[0][1] - d1), (d1, _seg[1][1] - d2), (d2, _seg[2][1] - 0.25 - TOP_LAND)]   # each flight's stretch along its wall
_len = [b - a for a, b in _t]; _tot = sum(_len); _h = [0]
for L_ in _len: _h.append(_h[-1] + STAIR_TOP * L_ / _tot)
P_ = lambda k, t, w: (_SW[k][0] + _seg[k][0][0] * t + _seg[k][2][0] * w, _SW[k][1] + _seg[k][0][1] * t + _seg[k][2][1] * w)
flights = [dict(a=P_(k, _t[k][0], 0), b=P_(k, _t[k][1], 0), n=_seg[k][2], h0=_h[k], h1=_h[k + 1]) for k in range(3)]
lands = [dict(poly=[_SW[k + 1], P_(k, _t[k][1], 0), P_(k, _t[k][1], STAIR_W), P_(k + 1, _t[k + 1][0], 0)], h=_h[k + 1]) for k in range(2)]
lands[0]['poly'] = [_SW[1], P_(0, _t[0][1], 0), P_(0, _t[0][1], STAIR_W), P_(1, _t[1][0], 0)]; lands[1]['poly'] = [_SW[2], P_(1, _t[1][1], 0), P_(1, _t[1][1], STAIR_W), P_(2, _t[2][0], 0)]
_te = _t[2][1]; lands.append(dict(poly=[P_(2, _te, 0), P_(2, _te + TOP_LAND, 0), P_(2, _te + TOP_LAND, STAIR_W), P_(2, _te, STAIR_W)], h=STAIR_TOP, top=True))
door = dict(at=P_(2, _te + TOP_LAND / 2, 0.14), n=_seg[2][2])
_foot_poly = unary_union([Polygon([f['a'], f['b'], (f['b'][0] + f['n'][0] * STAIR_W, f['b'][1] + f['n'][1] * STAIR_W), (f['a'][0] + f['n'][0] * STAIR_W, f['a'][1] + f['n'][1] * STAIR_W)]).buffer(0.01) for f in flights] + [Polygon(l['poly']).buffer(0.01) for l in lands]).buffer(-0.005)
_bx = _foot_poly.bounds; _c = ((_bx[0] + _bx[2]) / 2, (_bx[1] + _bx[3]) / 2); rel = lambda q: [round(q[0] - _c[0], 4), round(q[1] - _c[1], 4)]
open(os.path.join(HERE, '..', '..', 'props', 'models', '_hexstairdata.js'), 'w').write(
    '// GENERATED by design/maps/hex-ground-floor/furnishing.py: the measures of the hexagon ground floor\'s staircase (the model grandstair, hexequip.js), about its footprint\'s middle; x the game\'s x, z its y. Do not edit.\n'
    'const HEX_WEDGE = ' + json.dumps([[round(q[0] - WEDGE.centroid.x * 0 - (WEDGE.bounds[0] + WEDGE.bounds[2]) / 2, 4), round(q[1] - (WEDGE.bounds[1] + WEDGE.bounds[3]) / 2, 4)] for q in list(WEDGE.exterior.coords)[:-1]] if WEDGE is not None else []) + ';\n'
    'const HEX_STAIR = ' + json.dumps({'w': STAIR_W, 'flights': [dict(a=rel(f['a']), b=rel(f['b']), n=[round(v, 5) for v in f['n']], h0=round(f['h0'], 4), h1=round(f['h1'], 4)) for f in flights],
                                      'lands': [dict(poly=[rel(q) for q in l['poly']], h=round(l['h'], 4), top=bool(l.get('top'))) for l in lands], 'door': dict(at=rel(door['at']), n=[round(v, 5) for v in door['n']])}) + ';\n')
STAIRS = [('grandstair', list(_foot_poly.exterior.coords)[:-1], None)]
for kind, poly, f in STAIRS:   # nothing else stands on it or right beside it
    pg = Polygon(poly).buffer(0.6); x0_, y0_, x1_, y1_ = pg.bounds
    for rr in range(int(y0_ / H) - 1, int(y1_ / H) + 2):
        for qq in range(int(x0_) - 1, int(x1_) + 2):
            hp = (qq + (rr % 2) * 0.5, rr * H)
            if pg.contains(Point(*hp)): TAKEN.add((round(hp[0], 2), round(hp[1], 2)))
print('staircase: flights', [round(v, 2) for v in _len], 'heights', [round(v, 2) for v in _h])
# THE STATIONS AND ANCHORS (draft-tile hints, as approved)
add('crystal_chamber', 'R', 'Crystal in its tank', [(5.4, 6.6)])
add('front_lobby', 'R', 'junction', [(18.5, 0.9)])
# (the stair door down to the electrical domain stood beside it, at (19.5, 0.9), till 2026-12-11: the domain deleted, the owner, "Delete the electricity domain", "Area and creatures": docs/DOMAINS.md)
# (the four diagonal rows in the middle are gone: the owner, 2026-11-28, "All of the computers need to be aligning the walls, not just stacked in the middle of the room")
# (THE MECH BAY stood here, in the Warehouse, till 2026-12-05: moved to the Experiment Lab's bay, below, when the Warehouse became the card shop: docs/CARD-SHOP.md §1.1)
# (THE HEALING BAY stood here, in the charging station's place in the Main Hallway, from 2026-12-11 till 2026-12-12: moved to the Experiment Lab's bay, below, where the stairwell down to the
# Cold Storage was: the owner, 2026-12-12, "Move the healing pad to the experiment lab. Made room for it, remove stairs to cold storage")
# (the two sentries taken out, the owner, 2026-12-06: "clean up the facility", the hex floor: floodlight towers and sentry turrets)
# THE LOUNGE (small: laid by hand along its wall): three sofas against the lounge wall, a coffee table before each, the coffee machine and the whiteboard at its ends, plants
# (the owner, 2026-11-29: "reassemble the lobby to where there's just couches along the wall facing outward, and then put some paintings up"; asked which is the lobby: "The Lounge"): four
# couches in a row along the Lounge's wall, their backs to it, facing out into the room, a painting on the wall over each; nothing else
for x in (17.9, 21.0, 24.1, 27.2):
    add('lounge', 'N', 'sofa', [(x, 19.2), (x + 1, 19.2)])
# THE WALL RUNS
WALLS = {}; OPENS = []
for r in R['rooms']:
    V = [(snapw(p[0]), snapw(p[1] + PLACE / 20)) for p in r['polygon']]
    for k, kind in enumerate(r['edge_kinds']):
        seg = LineString([V[k], V[(k + 1) % len(V)]])
        (WALLS.setdefault(r['id'], []) if kind == 'wall' else OPENS).append(seg)
for wl in json.load(open(os.path.join(HERE, 'draft-5-chosen.json')))['walls']:   # the owner's two walls inside the floor bound the rooms either side
    seg = LineString([(snapw(p[0]), snapw(p[1] + PLACE / 20)) for p in wl])
    for rid, poly in ROOMS.items():
        if poly.buffer(0.05).intersects(seg): WALLS.setdefault(rid, []).append(seg)
KEEP = list(OPENS) + [LineString([(19.0, 38.5), (22.5, 38.5)])]   # (the ways between rooms, and the arena's door: kept clear)
KEEP += [q['poly'] for q in POOLS] + [STAIRZ.intersection(FLOORP.buffer(0)).buffer(-0.0)] if False else [q['poly'] for q in POOLS]
for (a, b) in (((4.0, 28.4), (13.6, 33.9)),):   # (and the foyer to the Observation Deck's door: kept clear)   # (the deck's; the lab bay's stairwell down to the Cold Storage, ((-1.9, 16.1), (0.3, 17.7)), went 2026-12-12: the healing bay stood there till 2026-12-26)   # the stairwells (tools/hexfloor.js portals), kept clear
    KEEP.append(Polygon([(a[0] + OFF[0], a[1] + OFF[1]), (b[0] + OFF[0], a[1] + OFF[1]), (b[0] + OFF[0], b[1] + OFF[1]), (a[0] + OFF[0], b[1] + OFF[1])]))
def ring(room, clear=1.3):   # the free hexes against its walls, in order round the room
    poly = ROOMS[room]; W = WALLS.get(room, []); c = poly.centroid; out = []
    x0, y0, x1, y1 = poly.bounds
    for rr in range(int(y0 / H) - 1, int(y1 / H) + 2):
        for q in range(int(x0) - 1, int(x1) + 2):
            x = q + (rr % 2) * 0.5; y = rr * H; pt = Point(x, y)
            if not poly.contains(pt) or poly.exterior.distance(pt) < 0.42 or (round(x, 2), round(y, 2)) in TAKEN: continue
            dw = FLOORP.exterior.distance(pt)
            if dw > 1.0 or min(s.distance(pt) for s in KEEP) < clear: continue
            out.append((math.atan2(y - c.y, x - c.x), x, y))
    return [(x, y) for _, x, y in sorted(out)]
from shapely.ops import unary_union as _uu
_FLOOR = _uu([p.buffer(0.001) for p in ROOMS.values()]).buffer(-0.001); _OV = list(_FLOOR.exterior.coords)[:-1]
_INWARD = []   # the floor outline's corners that turn inward (a 60 or 120 degree corner of the floor, where a corner piece fits)
for k, v in enumerate(_OV):
    a2, b2 = _OV[k - 1], _OV[(k + 1) % len(_OV)]; da = (a2[0] - v[0], a2[1] - v[1]); db = (b2[0] - v[0], b2[1] - v[1]); bi = (da[0] / math.hypot(*da) + db[0] / math.hypot(*db), da[1] / math.hypot(*da) + db[1] / math.hypot(*db))
    if math.hypot(*bi) > 1e-6 and _FLOOR.contains(Point(v[0] + bi[0] * 0.2 / math.hypot(*bi), v[1] + bi[1] * 0.2 / math.hypot(*bi))): _INWARD.append(v)
def corner_of(x, y):   # is this hex in an inward corner of the floor
    return any(math.hypot(v[0] - x, v[1] - y) < 1.05 for v in _INWARD)
def run(room, kind, pattern, corner=None):   # line its walls: the pattern along the run, the corners with a corner piece
    for i, (x, y) in enumerate(ring(room)):
        if (round(x, 2), round(y, 2)) in TAKEN: continue
        lab = corner if (corner and corner_of(x, y)) else pattern[i % len(pattern)]
        if lab is None: continue
        TAKEN.add((round(x, 2), round(y, 2))); P.append((room, kind if lab != corner else 'C', lab, [(x, y)])); n_, _ = inward(x, y); FACE[(round(x, 2), round(y, 2))] = math.atan2(n_[0], n_[1])
# THE CRYSTAL CHAMBER'S MODULES (the owner, 2026-11-28: "It should have all the modules and stuff on against the wall ... right now they're like stacked up like they just got delivered"):
# its consoles are three tiles long, each set flat against a wall with its back to it, a gap between one and the next; the first is the tuning bench
def wall_consoles(area, gap=3.4, labels=None, limit=None):
    E = list(FLOORP.exterior.coords); zone = ROOMS[area].buffer(0.3); n = 0
    for a, b in zip(E, E[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
        if L < 3.2: continue
        t = (L - gap * max(0, int((L - 3.0) / gap))) / 2
        while t <= L - 1.5:
            m = (a[0] + u[0] * t, a[1] + u[1] * t); nn, _ = inward(m[0] + (-u[1]) * 0.3, m[1] + u[0] * 0.3)
            if not FLOORP.contains(Point(m[0] + nn[0] * 0.5, m[1] + nn[1] * 0.5)): nn = (-nn[0], -nn[1])
            c = (m[0] + nn[0] * 0.62, m[1] + nn[1] * 0.62); rect = Polygon([(c[0] + u[0] * sx * 1.35 + nn[0] * sy * 0.42, c[1] + u[1] * sx * 1.35 + nn[1] * sy * 0.42) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
            ok = zone.contains(Point(*c)) and FLOORP.buffer(0.02).contains(rect) and min(k_.distance(rect) for k_ in KEEP) > 1.0 and not any(rect.distance(Point(*h)) < 0.5 for h in TAKEN) and not any(w[2].distance(rect) < 0.3 for w in WIDE)
            if ok and (limit is None or n < limit):
                WIDE.append((area, labels[n] if labels else ('tuning bench (was Teleport Room 1)' if n == 0 else 'console'), rect, math.atan2(nn[0], nn[1]))); n += 1
                x0, y0, x1, y1 = rect.bounds
                for rr in range(int(y0 / H) - 1, int(y1 / H) + 2):
                    for q in range(int(x0) - 1, int(x1) + 2):
                        hxp = (q + (rr % 2) * 0.5, rr * H)
                        if rect.distance(Point(*hxp)) < 0.5: TAKEN.add((round(hxp[0], 2), round(hxp[1], 2)))
            t += gap
wall_consoles('crystal_chamber')
# THE EXPERIMENT LAB'S BAY (the owner, 2026-11-28: smaller, "It doesn't have all that junk in it anymore"; asked what stays: "Stations + Cold stairs"): its four stations against its walls, nothing else (the Cold stairs gone 2026-12-12)
wall_consoles('hx_lab', labels=['serum hood'], limit=1)
def once(area, labels, step=2):   # each piece once, on the hexes against the area's walls, a few apart
    hs = ring(area, 0.8); i = 0
    for lab in labels:
        while i < len(hs) and (round(hs[i][0], 2), round(hs[i][1], 2)) in TAKEN: i += 1
        if i >= len(hs): print('NO ROOM FOR', area, lab); break
        x, y = hs[i]; TAKEN.add((round(x, 2), round(y, 2))); P.append((area, 'R', lab, [(x, y)])); i += step
once('hx_lab', ['sequencer chamber', 'clone bay chamber', 'analysis cabinet'])
# THE MECH BAY, MOVED HERE (the owner, 2026-12-05: "the place where the mech suit Technomancer station is at. That needs to be moved to [...] the experiment lab"; docs/CARD-SHOP.md §1.1): the Technomancer's
# build pad against the bay's south wall, east of the analysis cabinet, two rows of hexes (three and two: the bay is small; the Warehouse's had three rows), clear of the stairwell down to the Cold
# Storage and of the way its stairs arrive (north of it). The legs' and the core's cases that went with today's Teleport Room 1 and Warehouse lie in the bay by it (PICKUPS, below). The agent's place.
def place(room, kind, label, hs):   # a piece on exactly these hexes (world tiles), or nothing and a word why
    if not ok_at(room, hs, 0.42): print('NO ROOM FOR', room, label); return
    for (x, y) in hs: TAKEN.add((round(x, 2), round(y, 2)))
    P.append((room, kind, label, hs))
place('hx_lab', 'R', 'mech bay', [(1.5, 27 * H), (2.5, 27 * H), (3.5, 27 * H), (2.0, 28 * H), (3.0, 28 * H)])
PICKUPS = [   # (world tiles; the items and the class as today's cases in js/facilitymap.js: pk_tele_legs, pk_tele_legs_2, pk_show_core, whose rooms the hexagon floor takes away)
    ('pk_hx_lab_legs', (2.4, 19.1), [['mech_leg', 2]], 'Two spider-mech legs in the Experiment Lab\'s bay, by the mech bay (Technomancer).'),
    ('pk_hx_lab_legs_2', (3.4, 19.7), [['mech_leg', 2]], 'Two more legs by them (Technomancer).'),
    ('pk_hx_lab_core', (0.6, 24.6), [['mech_core', 1]], 'A mech core, left beside the mech bay (Technomancer).'),
]
# THE HEALING BAY stood here from 2026-12-12 (seven hexes in the bay's west middle, where the stairwell down to the Cold Storage had been). REMOVED 2026-12-26 (the owner: "HEALING BAY: take it
# out", then "BAY'S SPOT: open floor"): every battle ends with a full heal. Its hexes are kept clear, so nothing below is put on them.
for (dx, dy) in ((0, 0), (1, 0), (0.5, H), (-0.5, H), (-1, 0), (-0.5, -H), (0.5, -H)): TAKEN.add((round(0.0 + dx, 2), round(24 * H + dy, 2)))
run('crystal_chamber', 'R', [None, 'generator', None, None, None, None, None, None], 'corner relay cabinet')
# THE SERVER ROOM'S MIDDLE (the owner, 2026-11-28: "servers are going to stay in little rows in the middle. Just make sure that they're not taking up the hallway"): short rows of four down the floor's
# 60 degree line in its north block, an aisle between rows and a hex's gap from the wall racks; nothing in the way through, the room's south strip from the west openings to the Warehouse and the Lounge
LANE = Polygon([(9.0 + OFF[0], 4.5 + OFF[1]), (13.5 + OFF[0], 9.5 + OFF[1]), (35 + OFF[0], 12.0 + OFF[1]), (35 + OFF[0], 20 + OFF[1]), (14 + OFF[0], 20 + OFF[1]), (9.0 + OFF[0], 12.5 + OFF[1])])
for x0 in (16.2, 19.6, 23.0):   # (three rows since the owner's "remove some of the servers ... make it easier to walk around ... Take them off of the walls. Just have a few server racks in the middle", 2026-11-29; five before, and racks round the walls)
    pts = [(x0 + 0.5 * i, 3.0 + H * i) for i in range(4)]
    if any(LANE.contains(Point(x + OFF[0], y + OFF[1])) for (x, y) in pts): continue
    add('front_lobby', 'N', 'server racks (a row in the middle)', pts)
run('front_lobby', 'N', [None], None)   # (its walls bare; the corners' cooling units taken out, the owner, 2026-12-06: "weird boxes in the server room ... on the corners ... totally messed up with their geometry"; "Remove them")
# THE CARD SHOP (the owner, 2026-12-05, docs/CARD-SHOP.md: "the warehouse [...] is now going to be called the card shop. And we filled the shelves with booster packs and booster boxes and displays,
# cutout displays for new packs and new sets"; its keeper the Stocker): the gift shop below, its shelves full of packs (giftshop.js), the mech bay gone to the Experiment Lab, the kiosk the shop's counter
# with the Stocker behind it, and the new pieces (sealed boxes, counter displays, cases, cut-outs) on its floor; THE COUNTER AND ITS PIECES below. Was:
# THE GIFT SHOP (the owner, 2026-11-29: "I'm liking the aesthetic of the whole building and its elegance. I think I might want to change this into a gift shop. Turn those racks into display
# shelves and rearrange them and add like a payment kiosk and some sort of display but keep the shelves blank"; before it, the same day, of the six-sided pallet racks: "I'd like them to be
# straight against the wall and maybe a few rows of them"): the Warehouse is a shop. Its pieces (design/props/models/giftshop.js): wall displays (display_shelf, 3 or 4 tiles long, a tile deep),
# each flat against a wall with its back to it, end to end along its walls; display islands (display_gondola) across its north half, an aisle between each (RACK_AISLE); the payment kiosk
# (pay_kiosk) against its south-east wall by the way in from the stairs; the centrepiece (feature_display) on the open floor west of the mech bay. Every shelf blank. The mech bay's floor and the
# way through its south side left clear; its corners bare (the shelving and the warehouse's crates, barrels, cart and locker gone; no corner planters, the owner's "the worst looking plants"). A piece against a slanted wall is turned to it (face) and
# keeps its own size (size: the model's, not its outline's box). The places and the numbers are the agent's, provisional.
RACKS = []   # (label, outline, face or None, size[, stretch, at]): the shop's pieces
RACK_D, RACK_BACK, RACK_GAP, RACK_AISLE = 0.9, 0.0, 0.15, 1.6   # (deep, off its wall, between two in a run, an aisle: a body and a hex's room to walk and fight)
def rack_rect(c, u, nn, L, D=RACK_D):   # c its middle, u along it, nn the way its front looks
    return Polygon([(c[0] + u[0] * sx * L / 2 + nn[0] * sy * D / 2, c[1] + u[1] * sx * L / 2 + nn[1] * sy * D / 2) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
def rack_ok(area, rect, near=RACK_GAP):
    return (ROOMS[area].buffer(0.3).contains(rect.centroid) and FLOORP.buffer(0.02).contains(rect) and min(k_.distance(rect) for k_ in KEEP) > 1.0
            and not any(rect.distance(Point(*h)) < 0.45 for h in TAKEN) and not any(w[2].distance(rect) < 0.3 for w in WIDE) and not any(r[1].distance(rect) < near for r in RACKS))
def rack_take(rect):   # the hexes under it, so nothing else is put there
    x0, y0, x1, y1 = rect.bounds
    for rr in range(int(y0 / H) - 1, int(y1 / H) + 2):
        for q in range(int(x0) - 1, int(x1) + 2):
            hxp = (q + (rr % 2) * 0.5, rr * H)
            if rect.distance(Point(*hxp)) < 0.45: TAKEN.add((round(hxp[0], 2), round(hxp[1], 2)))
def wall_racks(area, label='display shelf'):   # along each of its walls, from one end: a 4-long piece where it fits, else a 3-long, else a little further on
    E = list(FLOORP.exterior.coords); zone = ROOMS[area].buffer(0.3)
    for a, b in zip(E, E[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 3.2 or not zone.contains(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)): continue
        u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); nn, _ = inward(m[0] + (-u[1]) * 0.3, m[1] + u[0] * 0.3)
        if not FLOORP.contains(Point(m[0] + nn[0] * 0.5, m[1] + nn[1] * 0.5)): nn = (-nn[0], -nn[1])
        t = 0.1
        while t <= L - 3.0:
            for n_ in (4, 3):
                if t + n_ > L - 0.1: continue
                mid = (a[0] + u[0] * (t + n_ / 2), a[1] + u[1] * (t + n_ / 2)); c = (mid[0] + nn[0] * (RACK_BACK + RACK_D / 2), mid[1] + nn[1] * (RACK_BACK + RACK_D / 2))
                rect = rack_rect(c, u, nn, n_)
                if rack_ok(area, rect): RACKS.append((label, rect, math.atan2(nn[0], nn[1]), '%dx1' % n_)); rack_take(rect); t += n_ + RACK_GAP; break
            else: t += 0.25
def rack_rows(area, ys, y_max):   # rows across, along the floor's flat walls (world y), each an aisle from every other rack, from the walls and from the mech bay
    zone = ROOMS[area]; x0, _, x1, _ = zone.bounds; bay = [h for h in TAKEN]
    for y in ys:
        if y > y_max: continue
        x = x0 + 0.1; row = []
        while x <= x1 - 3.0:
            for n_ in (4, 3):
                rect = rack_rect((x + n_ / 2, y), (1, 0), (0, 1), n_)
                far = all(r[1].distance(rect) >= RACK_AISLE for r in RACKS if r not in row) and FLOORP.exterior.distance(rect) >= RACK_AISLE
                if far and rack_ok(area, rect) and not any(rect.distance(Point(*h)) < 1.6 for h in bay):
                    it = ('display island', rect, None, '%dx1' % n_); RACKS.append(it); row.append(it); rack_take(rect); x += n_ + RACK_GAP; break
            else: x += 0.25
# (its corners bare: the corner planters went everywhere, the owner, 2026-11-29, "the worst looking plants"; its corner shelving went with the Warehouse)
def wall_piece(area, label, size, near, L, D=0.8, off=0.0, behind=None):   # one piece against the wall nearest `near`, its middle there, flat against it with its back to it (off: so far out from it; behind: a piece of that label in the gap)
    E = list(FLOORP.exterior.coords); best = None
    for a, b in zip(E, E[1:]):
        Lw = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / Lw, (b[1] - a[1]) / Lw); t = max(L / 2 + 0.2, min(Lw - L / 2 - 0.2, (near[0] - a[0]) * u[0] + (near[1] - a[1]) * u[1]))
        m = (a[0] + u[0] * t, a[1] + u[1] * t); d = math.hypot(m[0] - near[0], m[1] - near[1])
        if Lw >= L + 0.4 and (best is None or d < best[0]): best = (d, a, u, t, m)
    _, a, u, t, m = best; nn, _ = inward(m[0] + (-u[1]) * 0.3, m[1] + u[0] * 0.3)
    if not FLOORP.contains(Point(m[0] + nn[0] * 0.5, m[1] + nn[1] * 0.5)): nn = (-nn[0], -nn[1])
    c = (m[0] + nn[0] * (RACK_BACK + off + D / 2), m[1] + nn[1] * (RACK_BACK + off + D / 2)); rect = rack_rect(c, u, nn, L, D)
    if rack_ok(area, rect):
        RACKS.append((label, rect, math.atan2(nn[0], nn[1]), size)); rack_take(rect)
        if behind:   # (the keeper in the gap between the counter and the wall, looking over it; on the floor, touching nothing)
            b = behind; c2 = (m[0] + nn[0] * off / 2, m[1] + nn[1] * off / 2); r2 = rack_rect(c2, u, nn, b[1], b[2])
            if FLOORP.buffer(0.02).contains(r2) and r2.distance(rect) > 0.05: RACKS.append((b[0], r2, math.atan2(nn[0], nn[1]), None)); rack_take(r2)
            else: print('NO ROOM FOR', area, b[0])
        return True
    print('NO ROOM FOR', area, label); return False
wall_piece('show_room', 'payment kiosk', '2x1', (46.6, 22.0), 2.0, off=0.8, behind=('stocker', 0.56, 0.5))   # (by the way in from the stairs: the south end of its south-east wall; since 2026-12-05 the counter, out from the wall, the Stocker behind it)
def centre_piece(area, label, at, R=0.72):   # a six-sided piece on the open floor, on the hex nearest `at`
    x, y = hx(*at); poly = Polygon([(x + R * math.sin(k * math.pi / 3 + math.pi / 6), y + R * math.cos(k * math.pi / 3 + math.pi / 6)) for k in range(6)])
    if rack_ok(area, poly, 1.2): RACKS.append((label, poly, None, None)); rack_take(poly); return True
    print('NO ROOM FOR', area, label); return False
centre_piece('show_room', 'feature display', (38.6, 14.7))   # (west of where the mech bay was, in sight from the way through)
# FITTED (the owner, 2026-11-29: "Make the shelves fitted against the walls"): each wall of the shop one run of shelving flush against it, from corner to corner, with no gap between pieces:
# a corner unit (display_corner, a kite made for the corner's angle) in each corner where two of its walls meet inward, the runs between them and up to the kiosk, each run the model nearest its
# length stretched to it (stretch). A run ends where the shop's wall does (an opening, the way through: kept clear as before). Supersedes the 3- and 4-long units with gaps.
def fitted_walls(area, label='display shelf'):
    zone = ROOMS[area].buffer(0.3); E = list(FLOORP.exterior.coords)[:-1]; n = len(E)
    ccw = Polygon(E).exterior.is_ccw
    mine = [k for k in range(n) if zone.contains(Point((E[k][0] + E[(k + 1) % n][0]) / 2, (E[k][1] + E[(k + 1) % n][1]) / 2)) and math.dist(E[k], E[(k + 1) % n]) >= 0.3]
    def corner_at(k):   # the corner at vertex k between segment k-1 and k: its angle inside the floor (degrees) and its bisector into the floor, or None where it turns outward
        a, c, b = E[(k - 1) % n], E[k], E[(k + 1) % n]; ua = ((a[0] - c[0]) / math.dist(a, c), (a[1] - c[1]) / math.dist(a, c)); ub = ((b[0] - c[0]) / math.dist(b, c), (b[1] - c[1]) / math.dist(b, c))
        cr = (c[0] - a[0]) * (b[1] - c[1]) - (c[1] - a[1]) * (b[0] - c[0]); inward = cr > 0 if ccw else cr < 0
        th = math.degrees(math.acos(max(-1, min(1, ua[0] * ub[0] + ua[1] * ub[1])))); bi = (ua[0] + ub[0], ua[1] + ub[1]); bl = math.hypot(*bi) or 1
        return (th, (bi[0] / bl, bi[1] / bl)) if inward else None
    trims = {}   # (segment, end): how far in from that end its run starts
    for k in mine:
        if (k - 1) % n not in mine: continue
        cn = corner_at(k)
        if not cn: continue
        th, bi = cn; tr = RACK_D / math.tan(math.radians(th) / 2); trims[(k, 0)] = trims[((k - 1) % n, 1)] = tr
        if th <= 160:   # a corner unit: its kite (the corner, the two runs' ends, the point where their fronts meet), its model's corner on the floor's corner, turned along the bisector
            c = E[k]; ua = ((E[(k - 1) % n][0] - c[0]), (E[(k - 1) % n][1] - c[1])); ub = ((E[(k + 1) % n][0] - c[0]), (E[(k + 1) % n][1] - c[1])); la = math.hypot(*ua); lb = math.hypot(*ub)
            pa = (c[0] + ua[0] / la * tr, c[1] + ua[1] / la * tr); pb = (c[0] + ub[0] / lb * tr, c[1] + ub[1] / lb * tr); pp = (c[0] + bi[0] * RACK_D / math.sin(math.radians(th) / 2), c[1] + bi[1] * RACK_D / math.sin(math.radians(th) / 2))
            kite = Polygon([c, pa, pp, pb]); ang = min((60, 90, 120, 150), key=lambda d: abs(d - th))
            RACKS.append(('display corner', kite, math.atan2(-bi[1], bi[0]), 'r%d' % ang, None, (c[0], c[1]))); rack_take(kite)
    kio = [r for r in RACKS if r[0] == 'payment kiosk']
    for k in mine:
        a, b = E[k], E[(k + 1) % n]; L = math.dist(a, b); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        nn, _ = inward(m[0] + (-u[1]) * 0.3, m[1] + u[0] * 0.3)
        if not FLOORP.contains(Point(m[0] + nn[0] * 0.5, m[1] + nn[1] * 0.5)): nn = (-nn[0], -nn[1])
        spans = [(trims.get((k, 0), 0.0), L - trims.get((k, 1), 0.0))]
        for _l, kr, *_ in kio:   # the kiosk on this wall: the run stops on either side of it
            ts = [((q[0] - a[0]) * u[0] + (q[1] - a[1]) * u[1]) for q in list(kr.exterior.coords)[:-1]]; ds = [abs((q[0] - a[0]) * nn[0] + (q[1] - a[1]) * nn[1]) for q in list(kr.exterior.coords)[:-1]]
            if min(ds) > RACK_D + 0.3 or max(ts) < 0 or min(ts) > L: continue   # (the counter stands out from its wall since 2026-12-05: its back within a shelf's depth of it)
            spans = [p for (t0, t1) in spans for p in ((t0, min(t1, min(ts))), (max(t0, max(ts)), t1)) if p[1] - p[0] > 0.05]
        for (t0, t1) in spans:
            def rect_of(t0, t1):
                mid = (a[0] + u[0] * (t0 + t1) / 2, a[1] + u[1] * (t0 + t1) / 2); return rack_rect((mid[0] + nn[0] * (RACK_BACK + RACK_D / 2), mid[1] + nn[1] * (RACK_BACK + RACK_D / 2)), u, nn, t1 - t0)
            def fits(r):   # on the floor, clear of the ways kept open, the stations' hexes and the other pieces (touching the corner units and the kiosk is the point)
                return (FLOORP.buffer(0.02).contains(r) and min(k_.distance(r) for k_ in KEEP) > 1.0 and not any(r.distance(Point(*h)) < 0.45 for h in STATION_HEXES)
                        and not any(r.intersection(q[1]).area > 0.01 for q in RACKS))
            while t1 - t0 >= 0.6 and not fits(rect_of(t0, t1)):   # (an end by the way through: in from it until clear, the end nearer the opening first)
                e0, e1 = rect_of(t0, t0 + 0.6), rect_of(t1 - 0.6, t1)
                if not fits(e0): t0 += 0.1
                elif not fits(e1): t1 -= 0.1
                else: break
            if t1 - t0 < 0.6 or not fits(rect_of(t0, t1)): continue
            Lr = t1 - t0; nr = max(1, min(10, round(Lr))); r = rect_of(t0, t1)
            RACKS.append((label, r, math.atan2(nn[0], nn[1]), '%dx1' % nr, round(Lr / nr, 4), None)); rack_take(r)
STATION_HEXES = [h for (room, k, label, hs) in P if room == 'show_room' and label == 'mech bay' for h in hs]   # (none since the mech bay went to the Experiment Lab, 2026-12-05)
fitted_walls('show_room')
rack_rows('show_room', [7.5 + 0.25 * k for k in range(21)], 12.6)   # (from the north wall down, a row wherever one fits an aisle from the last; the open floor below kept for the shop's pieces and battles)
# THE COUNTER AND ITS PIECES (docs/CARD-SHOP.md §4 step 1; the owner approved the pieces' drafts 2026-12-05, design/shop/): the kiosk is the counter, a counter display (E2) on it and the Stocker (C)
# behind it (wall_piece above); on the floor, each a small piece on its own, an aisle round it: sealed boxes (E1) and counter displays on their boxes (E2) by the counter and by the islands' ends,
# cases (E3) where the mech bay stood, a cut-out (F) on each side of the way in from the stairs. Places, counts and sizes the agent's, provisional (the owner: "Sizes and exact places are yours").
def floor_piece(area, label, at, L, D, look, near=0.75):   # its middle at `at`, its front looking toward `look` (a point); keeps `near` from every other piece, off the ways kept clear
    nn = (look[0] - at[0], look[1] - at[1]); d = math.hypot(*nn) or 1; nn = (nn[0] / d, nn[1] / d); u = (nn[1], -nn[0]); rect = rack_rect(at, u, nn, L, D)
    if rack_ok(area, rect, near): RACKS.append((label, rect, math.atan2(nn[0], nn[1]), None)); rack_take(rect); return True
    print('NO ROOM FOR', area, label, at); return False
for at, lab, L_, D_ in (((44.4, 19.4), 'counter display', 0.66, 0.42), ((43.6, 22.6), 'sealed box', 1.0, 0.5)):   # (by the counter: either side of the way up to it, faced to the shop)
    floor_piece('show_room', lab, at, L_, D_, (38.0, 20.0), 0.5)
for at, lab, L_, D_ in (((43.6, 8.4), 'sealed box', 1.0, 0.5), ((43.6, 10.9), 'counter display', 0.66, 0.42), ((45.6, 14.0), 'sealed box', 1.0, 0.5)):   # (by the islands' east ends)
    floor_piece('show_room', lab, at, L_, D_, (40.0, 16.5))
for at in ((42.4, 14.4), (44.2, 15.6)):   # (the cases: where the mech bay stood, in sight from the way through)
    floor_piece('show_room', 'case', at, 0.8, 0.8, (38.0, 22.0))
for at in ((37.6, 19.2), (41.2, 21.0)):   # (the cut-outs: either side of the way in from the stairs and the Lounge, faced to it)
    floor_piece('show_room', 'cut-out', at, 0.72, 0.5, (39.0, 25.0))
run('lab_hallway', 'R', ['vending machine', 'cooler', 'bin', 'plant', None, 'plant'], None)   # (no corner planters: the owner, 2026-11-29, of the agent's planters' leaves, "the worst looking plants")
# THE HALLWAY, DECLUTTERED (the owner, 2026-12-24: "clean up that hallway ... almost like they just moved in, it's so cluttered"; interior-design pass, flagship Circuit headquarters):
# the wall run repeated vending/cooler/bin four times over (12 human-amenity pieces crowding both walls and the palms). Now ONE repurposed amenity nook stays — the first
# vending machine + cooler, by the Lounge sofas, old human machines the robots keep as hangout furniture — and every bin and the other three sets go, so the avenue
# reads palms, pools and open floor. The plants keep their exact hexes (the palms, view3d/gamemap.js hx_plant_1..6); only the amenity pieces are dropped from P.
_kept_amenity = set()
def _hallway_keep(p):
    room, k, label, hs = p
    if room != 'lab_hallway' or label not in ('vending machine', 'cooler', 'bin'): return True
    if label in ('vending machine', 'cooler') and label not in _kept_amenity:
        _kept_amenity.add(label); return True
    return False
P[:] = [p for p in P if _hallway_keep(p)]
# THE BOARD'S WALL (docs/QUEST-LINE.md, Chapter 1; the owner, 2027-01-01: "BOARD SPOT: yes, there"): the nook's two machines along the same wall, by the palms (not at its far end, where the robots cut the corner), and THE BOARD, the Circuit's
# flip board (design/props/models/flipboard.js), on the wall between the west pool and the first palm, its back on the wall's face
BOARD = (21.05, 25.5, 25.25, 25.98)   # (x0, y0, x1, y1 in world tiles; the hallway's north wall is y 25.5)
for _i, _p in enumerate(P):
    if _p[0] == 'lab_hallway' and _p[2] in ('vending machine', 'cooler'):
        _to = (29.0 if _p[2] == 'vending machine' else 27.0, _p[3][0][1]); FACE[(round(_to[0], 2), round(_to[1], 2))] = FACE.get((round(_p[3][0][0], 2), round(_p[3][0][1], 2)), 0); P[_i] = (_p[0], _p[1], _p[2], [_to])
run('hx_stairs_hallway', 'R', ['plant', None, None, None], None)   # (no corner planters: the owner, 2026-11-29, of the agent's planters' leaves, "the worst looking plants")
run('hx_observation_way', 'R', ['plant', None, None, None], None)   # (no corner planters: the owner, 2026-11-29, of the agent's planters' leaves, "the worst looking plants")   # (the way to the Observation Deck: the old deck is the observatory, joined on by its door; area 7 is not it)
# (the Warehouse's crates, barrels, cart and locker went with it: the Gift Shop, above)

# CHECK: every hex on floor, in its room, a little off the walls; none two to a hex
seen = {}; bad = []
for room, k, label, hs in P:
    for (x, y) in hs:
        pt = Point(x, y); poly = ROOMS[room]
        if not poly.contains(pt) or poly.exterior.distance(pt) < 0.42: bad.append((room, label, round(x, 2), round(y, 2), round(poly.exterior.distance(pt), 2) if poly.contains(pt) else 'outside'))
        key = (round(x, 2), round(y, 2))
        if key in seen: bad.append(('twice', label, seen[key]))
        seen[key] = label
for b in bad: print('BAD', b)
print(len(P), 'pieces,', sum(len(h) for _, _, _, h in P), 'hexes;', {k: sum(1 for p in P if p[1] == k) for k in 'RXNC'})
# THE PICTURE
S = 22; W = 57 * S; Hh = 40 * S; T = lambda p: ((p[0] - OFF[0] + 5) * S, (p[1] - OFF[1] + 2) * S)   # (5: the Experiment Lab's bay in the picture, 2026-12-05)   # (world tiles to the picture)
COL = {'R': '#4fb3ff', 'X': '#ffb347', 'N': '#7ee08a', 'C': '#ff7ac8'}
o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{Hh}"><rect width="100%" height="100%" fill="#0b1226"/>']
# the floor as one (no border between rooms: they run into each other), its outline the outer walls, and the owner's two walls inside it
from shapely.ops import unary_union
FL = unary_union([p.buffer(0.001) for p in ROOMS.values()]).buffer(-0.001)
o.append('<polygon points="%s" fill="#3a4458" stroke="#e9f2f4" stroke-width="4" stroke-linejoin="round"/>' % ' '.join('%.1f,%.1f' % T(p) for p in FL.exterior.coords))
_W = json.load(open(os.path.join(HERE, 'draft-5-chosen.json')))['walls']
for wl in _W: o.append('<polyline points="%s" fill="none" stroke="#e9f2f4" stroke-width="4" stroke-linecap="round"/>' % ' '.join('%.1f,%.1f' % T((p[0] + OFF[0], p[1] + OFF[1])) for p in wl))
# the floor's hexes, faint
for rr in range(int(OFF[1] / H) - 2, int((34 + OFF[1]) / H) + 2):
    for q in range(-5, 52):
        cx = q + (rr % 2) * 0.5; cy = rr * H - DY
        if any(p.contains(Point(cx, cy)) for p in ROOMS.values()):
            pts = [T((cx + 0.5 * math.cos(math.pi / 6 + i * math.pi / 3) / math.cos(math.pi / 6) * 0.98, cy + 0.5 * math.sin(math.pi / 6 + i * math.pi / 3) / math.cos(math.pi / 6) * 0.98)) for i in range(6)]
            o.append('<polygon points="%s" fill="none" stroke="#56627a" stroke-width="0.8"/>' % ' '.join('%.1f,%.1f' % p for p in pts))
for n, (room, k, label, hs) in enumerate(P):
    for (x, y) in hs:
        pts = [T((x + 0.5 * math.cos(math.pi / 6 + i * math.pi / 3) / math.cos(math.pi / 6) * 0.9, y + 0.5 * math.sin(math.pi / 6 + i * math.pi / 3) / math.cos(math.pi / 6) * 0.9)) for i in range(6)]
        o.append('<polygon points="%s" fill="%s" stroke="#0b1226" stroke-width="1.5"/>' % (' '.join('%.1f,%.1f' % p for p in pts), COL[k]))
    cx = sum(h[0] for h in hs) / len(hs); cy = sum(h[1] for h in hs) / len(hs); p = T((cx, cy))
    o.append(f'<text x="{p[0]:.0f}" y="{p[1] + 4:.0f}" font-family="DejaVu Sans" font-size="11" font-weight="bold" text-anchor="middle" fill="#0b1226">{n + 1}</text>')
NAMES = {'crystal_chamber': '1 CRYSTAL CHAMBER', 'front_lobby': '2 SERVER ROOM', 'show_room': '4 CARD SHOP', 'hx_lab': 'EXPERIMENT LAB', 'hx_stairs_up': '5 STAIRS UP', 'lab_hallway': '6 MAIN HALLWAY', 'hx_observation_way': '7 TO THE DECK', 'hx_stairs_hallway': '8 STAIRS DOWN', 'lounge': 'LOUNGE'}
LBL = {'crystal_chamber': (5, 1.2), 'front_lobby': (19, 10.5), 'show_room': (42, 4), 'hx_stairs_up': (42, 22.5), 'lab_hallway': (22, 27.5), 'hx_observation_way': (5, 27.0), 'hx_stairs_hallway': (6, 14.2), 'lounge': (23.5, 15.4), 'hx_lab': (0.5, 15.0)}
for rid, (x, y) in LBL.items():
    p = T((x + OFF[0], y + OFF[1])); o.append(f'<text x="{p[0]:.0f}" y="{p[1]:.0f}" font-family="DejaVu Sans" font-size="12" font-weight="bold" text-anchor="middle" fill="#cfe0ff" opacity="0.85">{NAMES[rid]}</text>')
# the key and the list
ky = 35.9 + OFF[1]
for i, (k, t) in enumerate([('R', "today's piece, back (a station or furniture of the old rooms)"), ('X', 'the six-sided cargo already built'), ('N', 'NEW six-sided piece (to model)'), ('C', 'NEW corner piece, shaped to fill a 60/120 degree corner')]):
    x0 = 1 + OFF[0] + (i % 2) * 26; p = T((x0, ky + (i // 2) * 1.1))
    o.append(f'<rect x="{p[0]:.0f}" y="{p[1] - 10:.0f}" width="14" height="14" fill="{COL[k]}"/><text x="{p[0] + 20:.0f}" y="{p[1] + 2:.0f}" font-family="DejaVu Sans" font-size="11" fill="#cfe0ff">{t}</text>')
for _lab, _rect, _f, _sz, *_more in RACKS:   # (the Gift Shop's pieces, as they stand)
    o.append('<polygon points="%s" fill="#7ee08a" stroke="#0b1226" stroke-width="1.5"/>' % ' '.join('%.1f,%.1f' % T(q) for q in list(_rect.exterior.coords)[:-1]))
o.append('<polygon points="%s" fill="#ffce5e" stroke="#0b1226" stroke-width="1.5"/>' % ' '.join('%.1f,%.1f' % T(q) for q in [(BOARD[0], BOARD[1]), (BOARD[2], BOARD[1]), (BOARD[2], BOARD[3]), (BOARD[0], BOARD[3])]))   # (THE BOARD)
for _w in WIDE:   # (the long pieces set against the walls: the consoles)
    o.append('<polygon points="%s" fill="#4fb3ff" stroke="#0b1226" stroke-width="1.5"/>' % ' '.join('%.1f,%.1f' % T(q) for q in list(_w[2].exterior.coords)[:-1]))
o.append('</svg>'); open(os.path.join(HERE, 'furnishing.svg'), 'w').write('\n'.join(o))

# ═════════ THE GAME'S DATA (furnishing.json; tools/hexfloor.js puts it in js/hexfloormap.js) ═════════
# what each piece is in the game: a kind with a sheet (js/propsprites.js PS_FAMILY), one prop a hex (a row of racks is so many racks) or one for its hexes together (a sofa, the mech bay);
# today's pieces with their stations keep today's ids, so the game's stations and what names them hold (the junction, the mech bay, the tuning bench; the charger has no place since 2026-12-11)
KIND = {   # label -> (kind, one prop a hex?, id for a station's prop, station kind)
    'generator': ('generator', 1), 'console': ('console', 1), 'tuning bench (was Teleport Room 1)': ('console', 0, 'console_2', 'tune_bench'), 'sentry': ('sentry', 1),
    'junction': ('junction', 0, 'junction', 'junction'),
    'server racks (a diagonal row)': ('hexrack', 1), 'server racks (a row in the middle)': ('hexrack', 1), 'sofa': ('hexsofa', 0), 'sofa (facing north)': ('hexsofa', 0), 'telescope': ('telescope', 1), 'coffee table': ('hextable', 1), 'beanbags': ('beanbag', 1), 'coffee machine': ('hexcoffee', 1),
    'whiteboard': ('whiteboard_stand', 1), 'plant': ('plant', 1), 'pallet racks': ('hexpallet', 1), 'mech bay': ('mech_bay', 0, 'mech_bay', 'mech_bay'),
    'six-sided crates': ('hexcrate', 1), 'six-sided barrels': ('hexbarrel', 1), 'cart': ('cart', 1), 'locker': ('locker', 1),
    'staircase up (barred: the floor above is not built)': ('hexstairs', 0), 'floodlight': ('floodlight', 1), 'six-sided crate stack': ('hexcrate_stack', 1),
    'vending machine': ('vending', 1), 'cooler': ('cooler', 1), 'bin': ('bin', 1), 'bench': ('hexbench', 0),
    'railing round the stairwell down': ('hexrail', 1),
    'serum hood': ('fume_hood', 0, 'lab_hood', 'serum_hood'), 'sequencer chamber': ('test_chamber', 0, 'chamber_1', 'sequencer'), 'clone bay chamber': ('test_chamber', 0, 'chamber_2'), 'analysis cabinet': ('cabinet', 0, 'cabinet_1', 'analysis_bench'),
}
SKIP = {'Crystal in its tank', 'relay node', 'stairs up to the deck (its stairwell)'}   # (the Crystal is the chamber's objective, moved onto its hex; the relay waits for the relays; the deck's stairs are its stairwell)
CORNER = {'corner relay cabinet': 'hexrelay', 'corner cooling unit': 'hexcool', 'corner shelving': 'hexshelf', 'corner floodlight': 'hexflood', 'corner planter': 'hexplanter'}
HEXP = lambda x, y, r=0.47: [(x + r * math.sin(i * math.pi / 3), y + r * math.cos(i * math.pi / 3)) for i in range(6)]
topx = lambda p: [round((p[0] - 0.5) * 20, 2), round((p[1] - 0.5) * 20 - PLACE + PLACE, 2)]   # (world tiles to sketch px, as a prop's outline is read: px / 20 + 0.5)
props, stations, used, ids = [], [], set(), {}
CORNERS_USED = set()
FRONTS = {'hexrack': -math.pi / 6, 'hexpallet': -math.pi / 6, 'hexcoffee': -math.pi / 6, 'vending': 0, 'cooler': 0, 'locker': 0, 'generator': 0}   # (a kind with a front, and where its model's front is: a hex piece's on its face 0, a sixth of a half turn from +z)
for area, label, rect, f in WIDE:
    kd = KIND[label]; pr = {'id': kd[2] if len(kd) > 2 else 'hx_console_w' + str(len(props)), 'room': area, 'shape': 'poly', 'poly': [topx(q) for q in list(rect.exterior.coords)[:-1]], 'status': 'placed', 'kind': kd[0], 'face': round(f, 4)}
    props.append(pr)
    if len(kd) > 3: stations.append({'id': 'st_' + kd[3], 'room': area, 'prop': kd[2], 'kind': kd[3]})
def pid(base): ids[base] = ids.get(base, 0) + 1; return 'hx_' + base + '_' + str(ids[base])
SHOP = {'display shelf': 'display_shelf', 'display island': 'display_gondola', 'payment kiosk': 'pay_kiosk', 'feature display': 'feature_display', 'display corner': 'display_corner',
        'sealed box': 'box_sealed', 'counter display': 'box_counter', 'case': 'box_case', 'cut-out': 'cutout', 'stocker': 'stocker'}   # (the card shop's, 2026-12-05)
for label, rect, f, size, *more in RACKS:   # (the card shop's (was the Gift Shop's) pieces: the model's own size, turned to their wall when set against one; a run stretched to its length; a corner unit's origin on its corner)
    pr = {'id': pid(SHOP[label]), 'room': 'show_room', 'shape': 'poly', 'poly': [topx(q) for q in list(rect.exterior.coords)[:-1]], 'status': 'placed', 'kind': SHOP[label]}
    if size: pr['size'] = size
    if more and more[0] and abs(more[0] - 1) > 1e-4: pr['stretch'] = more[0]
    if len(more) > 1 and more[1]: pr['at'] = topx(more[1])
    if f is not None: pr['face'] = round(f, 4)
    props.append(pr)
POOL_PROPS = [{'id': q['id'], 'room': 'lab_hallway', 'shape': 'poly', 'poly': [topx(p) for p in list(q['poly'].exterior.coords)[:-1]], 'status': 'placed', 'kind': 'pool',
               'note': 'A pool of the fancy floor: water, not walkable; walkable where it is frozen (js/facility.js facilityIced).'} for q in POOLS]
for kind, poly, f in STAIRS:
    pr = {'id': pid(kind), 'room': 'lab_hallway', 'shape': 'poly', 'poly': [topx(q) for q in poly], 'status': 'placed', 'kind': kind}
    if f is not None: pr['face'] = round(f, 4)
    props.append(pr)
for kind, x, y, f in FANCY:
    pr = {'id': pid(kind), 'room': 'lab_hallway', 'shape': 'poly', 'poly': [topx(q) for q in HEXP(x, y)], 'status': 'placed', 'kind': kind}
    if f is not None: pr['face'] = round(f, 4)
    props.append(pr)
for rect, f, size, st in CASCADES:   # (the pools' cascade walls)
    pr = {'id': pid('cascadewall'), 'room': 'lab_hallway', 'shape': 'poly', 'poly': [topx(q) for q in list(rect.exterior.coords)[:-1]], 'status': 'placed', 'kind': 'cascadewall', 'size': size, 'face': round(f, 4)}
    if abs(st - 1) > 1e-4: pr['stretch'] = st
    props.append(pr)
FL = Polygon(ROOMS['crystal_chamber'])
from shapely.ops import unary_union
OUT = unary_union([p.buffer(0.001) for p in ROOMS.values()]).buffer(-0.001).exterior.coords[:-1]
crystal = None
for room, k, label, hs in P:
    if label in SKIP:
        if label == 'Crystal in its tank': crystal = topx(hs[0])
        continue
    if label in CORNER:   # its corner: the floor's corner nearest it; the piece's own corner set into it, turned so it opens along the corner's bisector
        x, y = hs[0]; V = min(range(len(OUT)), key=lambda i: math.hypot(OUT[i][0] - x, OUT[i][1] - y)); c = OUT[V]; a = OUT[V - 1]; b = OUT[(V + 1) % len(OUT)]
        da = (a[0] - c[0], a[1] - c[1]); db = (b[0] - c[0], b[1] - c[1]); la = math.hypot(*da); lb = math.hypot(*db); da = (da[0] / la, da[1] / la); db = (db[0] / lb, db[1] / lb)
        ang = math.degrees(math.acos(max(-1, min(1, da[0] * db[0] + da[1] * db[1])))); shape = 60 if ang < 90 else 120
        bi = (da[0] + db[0], da[1] + db[1]); bl = math.hypot(*bi); bi = (bi[0] / bl, bi[1] / bl)
        if not Polygon(OUT).contains(Point(c[0] + bi[0] * 0.3, c[1] + bi[1] * 0.3)): print('  (no corner to fill by', label, 'at', round(x, 1), round(y, 1), ': the wall turns outward there; left out)'); continue
        if (round(c[0], 2), round(c[1], 2)) in CORNERS_USED: continue   # (one piece a corner: two hexes by one corner once put two pieces in it; the outline has the same corner twice there)
        CORNERS_USED.add((round(c[0], 2), round(c[1], 2)))
        rr = round(math.degrees(math.atan2(bi[1], bi[0])) / 30) % 12; phi = math.radians(rr * 30)
        F = [(0, 0), (0.9 * math.cos(math.pi / 6), -0.45), (0.9 * math.cos(math.pi / 6), 0.45)] if shape == 60 else [(0, 0), (0.45, -0.78), (0.9, 0), (0.45, 0.78)]
        F = [(c[0] + bi[0] * 0.05 + px * math.cos(phi) - pz * math.sin(phi), c[1] + bi[1] * 0.05 + px * math.sin(phi) + pz * math.cos(phi)) for (px, pz) in F]
        kind = CORNER[label] + str(shape) + 'r' + str(rr); used.add(kind)
        props.append({'id': pid(CORNER[label][3:]), 'room': room, 'shape': 'poly', 'poly': [topx(q) for q in F], 'status': 'placed', 'kind': kind, 'corner': [shape, rr]}); continue
    kd = KIND[label]; kind = kd[0]
    if kd[1]:
        for (x, y) in hs:
            pr = {'id': pid(kind), 'room': room, 'shape': 'poly', 'poly': [topx(q) for q in HEXP(x, y)], 'status': 'placed', 'kind': kind}; f = FACE.get((round(x, 2), round(y, 2)))
            if f is not None and kind in FRONTS: pr['face'] = round(f + FRONTS[kind], 4)   # (turned to look into the floor from its wall)
            props.append(pr)
    else:
        xs = [h[0] for h in hs]; ys = [h[1] for h in hs]; x0, x1, y0, y1 = min(xs) - 0.47, max(xs) + 0.47, min(ys) - 0.45, max(ys) + 0.45
        if kind in ('hexsofa', 'hexbench'): y0, y1 = (y0 + y1) / 2 - 0.3, (y0 + y1) / 2 + 0.36
        if kind == 'hexsofa' and room == 'lounge': kind = 'hexsofaart'   # (the Lounge's: a painting on the wall over it)
        pr = {'id': kd[2] if len(kd) > 2 else pid(kind), 'room': room, 'shape': 'poly', 'poly': [topx(q) for q in [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]], 'status': 'placed', 'kind': kind}
        if kind == 'hexsofaart' or label == 'sofa (facing north)': pr['face'] = round(math.pi, 4)   # (its back to the south, looking north)
        props.append(pr)
        if len(kd) > 3: stations.append({'id': 'st_' + kd[3], 'room': room, 'prop': kd[2], 'kind': kd[3]})
props.append({'id': 'hx_board', 'room': 'lab_hallway', 'shape': 'poly', 'poly': [topx(q) for q in [(BOARD[0], BOARD[1]), (BOARD[2], BOARD[1]), (BOARD[2], BOARD[3]), (BOARD[0], BOARD[3])]], 'status': 'placed', 'kind': 'flipboard', 'face': 0,
              'note': "THE BOARD: the Circuit's flip board, the contestants' names and yours once you have signed (js/flipboard.js, js/story.js)"})
stations.append({'id': 'st_board', 'room': 'lab_hallway', 'prop': 'hx_board', 'kind': 'the_board'})
pickups = [{'id': i, 'room': 'hx_lab', 'at': topx(at), 'items': it, 'class': 'technomancer', 'note': n} for (i, at, it, n) in PICKUPS]   # (the mech's parts by the mech bay)
json.dump({'pools': POOL_PROPS, 'props': props, 'stations': stations, 'pickups': pickups, 'crystal': crystal, 'portals': [], 'connections': [],   # (the electrical domain's door and its connection went with the domain, 2026-12-11)
           'cornerKinds': sorted(used)},
          open(os.path.join(HERE, 'furnishing.json'), 'w'), indent=1)
print(len(props), 'props,', len(stations), 'stations; corner kinds:', ' '.join(sorted(used)))

# CHECK: every computer (server rack, console, junction) stands against a wall (the owner, 2026-11-28: "All of the computers need to be aligning the walls")

for room, k, label, hs in P:
    if any(w in label for w in ('server racks (a diagonal', 'console', 'junction', 'tuning bench')):
        for (x, y) in hs:
            d = FLOORP.exterior.distance(Point(x, y))
            if d > 1.05: print('COMPUTER OFF THE WALL', room, label, round(x, 1), round(y, 1), round(d, 2))
