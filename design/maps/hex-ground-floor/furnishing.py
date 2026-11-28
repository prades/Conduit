# THE HEXAGON GROUND FLOOR'S FURNISHING (docs/FACILITY.md, "The hexagon ground floor"; the layout approved 2026-11-28, "Good to go"; the new pieces' drafts approved, "Sure"): every piece on
# hexes of the game's floor grid (js/cardbattle.js THE HEXES), in the game's own frame: the rooms' corners as the game snaps them (js/facility.js _facP), so nothing drifts off its hex or into a wall.
# Writes furnishing.json (the props, stations and the electrical domain's door, in sketch px, for tools/hexfloor.js) and furnishing.png (the plan, drawn from the same data). Run: python3 furnishing.py
import json, math, os
from shapely.geometry import Polygon, Point, LineString
HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(HERE, 'rooms.json')))
PLACE = 760 - max(p[1] for r in R['rooms'] for p in r['polygon']) * 20   # (tools/hexfloor.js: its south wall on y = 760)
snapw = lambda v: math.floor(v) + 0.5   # (a corner as the game snaps it: Math.round(px / 20 - 0.5) + 0.5)
ROOMS = {r['id']: Polygon([(snapw(p[0]), snapw(p[1] + PLACE / 20)) for p in r['polygon']]) for r in R['rooms']}
# THE FLOOR IS ONE (rooms.json `floor`: the owner, 2026-11-28, "we're getting rid of the rooms idea"): the areas are the furnishing's zones only, each kept inside the one floor's outline
FLOORP = Polygon([(snapw(p[0]), snapw(p[1] + PLACE / 20)) for p in R['floor']]).buffer(0)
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
POOLS = [dict(q, poly=Polygon([W2(p) for p in q['polygon']]).intersection(FLOORP.buffer(-0.02)), backw=[W2(p) for p in q['back']]) for q in R['pools']]
DOORL = LineString([W2(p) for p in R['top_door']])
FANCY = []   # (kind, x, y, face)
for q in POOLS:   # fountains: on the pool's hexes nearest its back wall, three hexes apart
    bw = LineString(q['backw']); hs = []
    x0_, y0_, x1_, y1_ = q['poly'].bounds
    for rr in range(int(y0_ / H) - 1, int(y1_ / H) + 2):
        for qq in range(int(x0_) - 1, int(x1_) + 2):
            x = qq + (rr % 2) * 0.5; y = rr * H
            if q['poly'].contains(Point(x, y)) and 0.45 < bw.distance(Point(x, y)) < 1.25 and q['poly'].exterior.distance(Point(x, y)) > 0.4: hs.append((bw.project(Point(x, y)), x, y))
    hs.sort(); last = -9
    for t_, x, y in hs:
        if t_ - last < 3.0 or t_ < 1.5 or t_ > bw.length - 1.5: continue
        last = t_; pb = bw.interpolate(t_); FANCY.append(('hexfountain', x, y, math.atan2(x - pb.x, y - pb.y))); TAKEN.add((round(x, 2), round(y, 2)))
# THE STAIRS (the owner, 2026-11-28, of the hexagon steps: "Can we just make them normal looking stairs but run along the wall?"): three straight flights along area 5's south, south-east
# and north-east walls, a landing in each corner between them, the last landing the top-floor door's (near where the owner drew its line)
STAIRZ = ROOMS['hx_stairs_up']; STAIRS = []   # (kind, outline, face)
_SW = [W2(p) for p in ((38.4, 32.6), (46.3, 32.6), (49.8, 26.5), (45.9, 19.7))]; _SW = [min(FLOORP.exterior.coords, key=lambda c: math.hypot(c[0] - p[0], c[1] - p[1])) for p in _SW]   # (the walls' corners, as the floor has them)
FL_L, FL_W, LAND_R = 4.6, 2.6, 1.9
def _inw(m, u):
    n = (-u[1], u[0]); return n if FLOORP.contains(Point(m[0] + n[0] * 0.5, m[1] + n[1] * 0.5)) else (u[1], -u[0])
_lands = []
for k in range(3):
    a, b = _SW[k], _SW[k + 1]; L = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); n = _inw(m, u)
    c = (m[0] + n[0] * (FL_W / 2 + 0.08) + u[0] * (0.35 if k == 0 else 0), m[1] + n[1] * (FL_W / 2 + 0.08) + u[1] * (0.35 if k == 0 else 0))
    STAIRS.append(('wallstair' + str(k), [(c[0] + u[0] * sx * FL_L / 2 + n[0] * sy * FL_W / 2, c[1] + u[1] * sx * FL_L / 2 + n[1] * sy * FL_W / 2) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))], math.atan2(-u[1], u[0])))
    # the landing at this flight's top: in the corner at b (the last: a little short of the wall's end, the door's)
    if k < 2:
        b2 = _SW[k + 2]; L2 = math.hypot(b2[0] - b[0], b2[1] - b[1]); u2 = ((b2[0] - b[0]) / L2, (b2[1] - b[1]) / L2); bi = (u2[0] - u[0], u2[1] - u[1]); bl = math.hypot(*bi); lc = (b[0] + bi[0] / bl * (LAND_R + 0.25), b[1] + bi[1] / bl * (LAND_R + 0.25)); STAIRS.append(('stairland' + str(k + 1), HEXP(lc[0], lc[1], LAND_R) if False else [(lc[0] + LAND_R * math.sin(i * math.pi / 3), lc[1] + LAND_R * math.cos(i * math.pi / 3)) for i in range(6)], None))
    else:
        lc = (b[0] - u[0] * (LAND_R + 0.2) + n[0] * (LAND_R * 0.87 + 0.1), b[1] - u[1] * (LAND_R + 0.2) + n[1] * (LAND_R * 0.87 + 0.1)); STAIRS.append(('hextopdoor', [(lc[0] + LAND_R * math.sin(i * math.pi / 3), lc[1] + LAND_R * math.cos(i * math.pi / 3)) for i in range(6)], math.atan2(n[0], n[1])))
for kind, poly, f in STAIRS:   # nothing else stands on them or right beside them
    pg = Polygon(poly).buffer(0.5); x0_, y0_, x1_, y1_ = pg.bounds
    for rr in range(int(y0_ / H) - 1, int(y1_ / H) + 2):
        for qq in range(int(x0_) - 1, int(x1_) + 2):
            hp = (qq + (rr % 2) * 0.5, rr * H)
            if pg.contains(Point(*hp)): TAKEN.add((round(hp[0], 2), round(hp[1], 2)))
# THE STATIONS AND ANCHORS (draft-tile hints, as approved)
add('crystal_chamber', 'R', 'Crystal in its tank', [(5.4, 6.6)])
add('front_lobby', 'R', 'junction (the electrical domain\'s door beside it)', [(18.5, 0.9)])
add('front_lobby', 'N', 'stair door down to the electrical domain', [(19.5, 0.9)])
# (the four diagonal rows in the middle are gone: the owner, 2026-11-28, "All of the computers need to be aligning the walls, not just stacked in the middle of the room")
add('show_room', 'R', 'mech bay', [(41.5, 9.2), (42.5, 9.2), (41.0, 10.1), (42.0, 10.1), (43.0, 10.1), (41.5, 11.0), (42.5, 11.0)])
add('lab_hallway', 'R', 'charger', [(35.4, 20.9)])
add('lab_hallway', 'R', 'sentry', [(35.4, 25.5)])
add('crystal_chamber', 'R', 'sentry', [(8.6, 9.6)])
# THE LOUNGE (small: laid by hand along its wall): three sofas against the lounge wall, a coffee table before each, the coffee machine and the whiteboard at its ends, plants
for x in (18.6, 22.4, 26.2):
    add('lounge', 'N', 'sofa', [(x, 19.2), (x + 1, 19.2)])
    add('lounge', 'N', 'coffee table', [(x + 0.5, 18.0)])
add('lounge', 'N', 'coffee machine', [(17.8, 16.8)])
add('lounge', 'R', 'whiteboard', [(29.4, 17.2)])
add('lounge', 'R', 'plant', [(29.4, 19.2)])
add('lounge', 'R', 'beanbags', [(20.5, 16.6), (24.3, 16.6)])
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
for (a, b) in (((-1.9, 16.1), (0.3, 17.7)), ((3.5, 31.4), (7, 32.6))):   # (the lab bay's stairwell down to the Cold Storage, and the deck's)   # the stairwells (tools/hexfloor.js portals), kept clear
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
# THE EXPERIMENT LAB'S BAY (the owner, 2026-11-28: smaller, "It doesn't have all that junk in it anymore"; asked what stays: "Stations + Cold stairs"): its four stations against its walls, nothing else
wall_consoles('hx_lab', labels=['serum hood'], limit=1)
def once(area, labels, step=2):   # each piece once, on the hexes against the area's walls, a few apart
    hs = ring(area, 0.8); i = 0
    for lab in labels:
        while i < len(hs) and (round(hs[i][0], 2), round(hs[i][1], 2)) in TAKEN: i += 1
        if i >= len(hs): print('NO ROOM FOR', area, lab); break
        x, y = hs[i]; TAKEN.add((round(x, 2), round(y, 2))); P.append((area, 'R', lab, [(x, y)])); i += step
once('hx_lab', ['sequencer chamber', 'clone bay chamber', 'analysis cabinet'])
run('crystal_chamber', 'R', [None, 'generator', None, None, None, 'floodlight', None, None], 'corner relay cabinet')
# THE SERVER ROOM'S MIDDLE (the owner, 2026-11-28: "servers are going to stay in little rows in the middle. Just make sure that they're not taking up the hallway"): short rows of four down the floor's
# 60 degree line in its north block, an aisle between rows and a hex's gap from the wall racks; nothing in the way through, the room's south strip from the west openings to the Warehouse and the Lounge
LANE = Polygon([(9.0 + OFF[0], 4.5 + OFF[1]), (13.5 + OFF[0], 9.5 + OFF[1]), (35 + OFF[0], 12.0 + OFF[1]), (35 + OFF[0], 20 + OFF[1]), (14 + OFF[0], 20 + OFF[1]), (9.0 + OFF[0], 12.5 + OFF[1])])
for x0 in (14.6, 17.0, 19.4, 21.8, 24.2):
    pts = [(x0 + 0.5 * i, 3.0 + H * i) for i in range(4)]
    if any(LANE.contains(Point(x + OFF[0], y + OFF[1])) for (x, y) in pts): continue
    add('front_lobby', 'N', 'server racks (a row in the middle)', pts)
run('front_lobby', 'N', ['server racks (a diagonal row)'], 'corner cooling unit')
run('front_lobby', 'N', ['server racks (a diagonal row)'], None)   # (a second pass: the hexes the first left by the walls)
run('show_room', 'N', ['pallet racks'], 'corner shelving')
run('lab_hallway', 'R', ['vending machine', 'cooler', 'bin', 'plant', 'floodlight', 'plant'], 'corner planter')
run('hx_stairs_hallway', 'R', ['plant', None, 'floodlight', None], 'corner planter')
run('hx_observation_way', 'R', ['plant', None, 'floodlight', None], 'corner planter')
# the Warehouse's floor: crates and barrels stacked against its racks, a cart and a locker by the way in
add('show_room', 'X', 'six-sided crates', [(39.0, 3.0), (40.0, 3.0), (39.5, 3.9)])
add('show_room', 'X', 'six-sided barrels', [(45.5, 4.6), (46.0, 5.5)])
add('show_room', 'R', 'cart', [(38.0, 16.5)])
add('show_room', 'R', 'locker', [(44.5, 17.0)])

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
S = 22; W = 54 * S; Hh = 40 * S; T = lambda p: ((p[0] - OFF[0] + 2) * S, (p[1] - OFF[1] + 2) * S)   # (world tiles to the picture)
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
    for q in range(-1, 52):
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
NAMES = {'crystal_chamber': '1 CRYSTAL CHAMBER', 'front_lobby': '2 SERVER ROOM', 'show_room': '4 WAREHOUSE', 'hx_stairs_up': '5 STAIRS UP', 'lab_hallway': '6 MAIN HALLWAY', 'hx_observation_way': '7 TO THE DECK', 'hx_stairs_hallway': '8 STAIRS DOWN', 'lounge': 'LOUNGE'}
LBL = {'crystal_chamber': (5, 1.2), 'front_lobby': (19, 10.5), 'show_room': (42, 4), 'hx_stairs_up': (42, 22.5), 'lab_hallway': (22, 27.5), 'hx_observation_way': (5, 27.0), 'hx_stairs_hallway': (6, 14.2), 'lounge': (23.5, 15.4)}
for rid, (x, y) in LBL.items():
    p = T((x + OFF[0], y + OFF[1])); o.append(f'<text x="{p[0]:.0f}" y="{p[1]:.0f}" font-family="DejaVu Sans" font-size="12" font-weight="bold" text-anchor="middle" fill="#cfe0ff" opacity="0.85">{NAMES[rid]}</text>')
# the key and the list
ky = 35.9 + OFF[1]
for i, (k, t) in enumerate([('R', "today's piece, back (a station or furniture of the old rooms)"), ('X', 'the six-sided cargo already built'), ('N', 'NEW six-sided piece (to model)'), ('C', 'NEW corner piece, shaped to fill a 60/120 degree corner')]):
    x0 = 1 + OFF[0] + (i % 2) * 26; p = T((x0, ky + (i // 2) * 1.1))
    o.append(f'<rect x="{p[0]:.0f}" y="{p[1] - 10:.0f}" width="14" height="14" fill="{COL[k]}"/><text x="{p[0] + 20:.0f}" y="{p[1] + 2:.0f}" font-family="DejaVu Sans" font-size="11" fill="#cfe0ff">{t}</text>')
o.append('</svg>'); open(os.path.join(HERE, 'furnishing.svg'), 'w').write('\n'.join(o))

# ═════════ THE GAME'S DATA (furnishing.json; tools/hexfloor.js puts it in js/hexfloormap.js) ═════════
# what each piece is in the game: a kind with a sheet (js/propsprites.js PS_FAMILY), one prop a hex (a row of racks is so many racks) or one for its hexes together (a sofa, the mech bay);
# today's pieces with their stations keep today's ids, so the game's stations and what names them hold (the junction opens the electrical domain's door, the mech bay, the charger, the tuning bench)
KIND = {   # label -> (kind, one prop a hex?, id for a station's prop, station kind)
    'generator': ('generator', 1), 'console': ('console', 1), 'tuning bench (was Teleport Room 1)': ('console', 0, 'console_2', 'tune_bench'), 'sentry': ('sentry', 1),
    'junction (the electrical domain\'s door beside it)': ('junction', 0, 'junction', 'junction'), 'stair door down to the electrical domain': ('hexhatch', 0),
    'server racks (a diagonal row)': ('hexrack', 1), 'server racks (a row in the middle)': ('hexrack', 1), 'sofa': ('hexsofa', 0), 'coffee table': ('hextable', 1), 'beanbags': ('beanbag', 1), 'coffee machine': ('hexcoffee', 1),
    'whiteboard': ('whiteboard_stand', 1), 'plant': ('plant', 1), 'pallet racks': ('hexpallet', 1), 'mech bay': ('mech_bay', 0, 'mech_bay', 'mech_bay'),
    'six-sided crates': ('hexcrate', 1), 'six-sided barrels': ('hexbarrel', 1), 'cart': ('cart', 1), 'locker': ('locker', 1),
    'staircase up (barred: the floor above is not built)': ('hexstairs', 0), 'floodlight': ('floodlight', 1), 'six-sided crate stack': ('hexcrate_stack', 1),
    'charger': ('charger', 0, 'charger_hall', 'charger'), 'vending machine': ('vending', 1), 'cooler': ('cooler', 1), 'bin': ('bin', 1), 'bench': ('hexbench', 0),
    'railing round the stairwell down': ('hexrail', 1),
    'serum hood': ('fume_hood', 0, 'lab_hood', 'serum_hood'), 'sequencer chamber': ('test_chamber', 0, 'chamber_1', 'sequencer'), 'clone bay chamber': ('test_chamber', 0, 'chamber_2', 'clone_bay'), 'analysis cabinet': ('cabinet', 0, 'cabinet_1', 'analysis_bench'),
}
SKIP = {'Crystal in its tank', 'relay node', 'stairs up to the deck (its stairwell)'}   # (the Crystal is the chamber's objective, moved onto its hex; the relay waits for the relays; the deck's stairs are its stairwell)
CORNER = {'corner relay cabinet': 'hexrelay', 'corner cooling unit': 'hexcool', 'corner shelving': 'hexshelf', 'corner floodlight': 'hexflood', 'corner planter': 'hexplanter'}
HEXP = lambda x, y, r=0.47: [(x + r * math.sin(i * math.pi / 3), y + r * math.cos(i * math.pi / 3)) for i in range(6)]
topx = lambda p: [round((p[0] - 0.5) * 20, 2), round((p[1] - 0.5) * 20 - PLACE + PLACE, 2)]   # (world tiles to sketch px, as a prop's outline is read: px / 20 + 0.5)
props, stations, used, ids = [], [], set(), {}
FRONTS = {'hexrack': -math.pi / 6, 'hexpallet': -math.pi / 6, 'hexcoffee': -math.pi / 6, 'vending': 0, 'cooler': 0, 'locker': 0, 'generator': 0}   # (a kind with a front, and where its model's front is: a hex piece's on its face 0, a sixth of a half turn from +z)
for area, label, rect, f in WIDE:
    kd = KIND[label]; pr = {'id': kd[2] if len(kd) > 2 else 'hx_console_w' + str(len(props)), 'room': area, 'shape': 'poly', 'poly': [topx(q) for q in list(rect.exterior.coords)[:-1]], 'status': 'placed', 'kind': kd[0], 'face': round(f, 4)}
    props.append(pr)
    if len(kd) > 3: stations.append({'id': 'st_' + kd[3], 'room': area, 'prop': kd[2], 'kind': kd[3]})
def pid(base): ids[base] = ids.get(base, 0) + 1; return 'hx_' + base + '_' + str(ids[base])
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
        pr = {'id': kd[2] if len(kd) > 2 else pid(kind), 'room': room, 'shape': 'poly', 'poly': [topx(q) for q in [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]], 'status': 'placed', 'kind': kind}
        props.append(pr)
        if len(kd) > 3: stations.append({'id': 'st_' + kd[3], 'room': room, 'prop': kd[2], 'kind': kd[3]})
# the electrical domain's door: in front of the hatch, shut until the junction is repaired (as today's, js/facilityportals.js)
hatch = next(p for p in props if p['kind'] == 'hexhatch'); hx0 = sum(q[0] for q in hatch['poly']) / 4 / 20 + 0.5; hy0 = sum(q[1] for q in hatch['poly']) / 4 / 20 + 0.5
door = {'id': 'portal_lobby_elec', 'room': 'front_lobby', 'rect': [topx((hx0 - 0.5, hy0 + 0.55))[0], topx((hx0 - 0.5, hy0 + 0.55))[1], topx((hx0 + 0.5, hy0 + 1.4))[0], topx((hx0 + 0.5, hy0 + 1.4))[1]],
        'arrive': topx((hx0, hy0 + 2.2)), 'to': 'portal_elec_lobby', 'label': 'ELECTRICAL DOMAIN', 'kind': 'stairs_down', 'needs': 'junction', 'well': True,
        'note': 'The stair door down to the electrical domain: the hooded hatch in the Server Room beside the junction. Shut until the junction is repaired.'}
json.dump({'pools': POOL_PROPS, 'props': props, 'stations': stations, 'crystal': crystal, 'portals': [door], 'connections': [{'id': 'conn_lobby_elec', 'rooms': ['front_lobby', 'elec_servers'], 'portal': 'portal_lobby_elec'}], 'cornerKinds': sorted(used)},
          open(os.path.join(HERE, 'furnishing.json'), 'w'), indent=1)
print(len(props), 'props,', len(stations), 'stations; corner kinds:', ' '.join(sorted(used)))

# CHECK: every computer (server rack, console, junction) stands against a wall (the owner, 2026-11-28: "All of the computers need to be aligning the walls")

for room, k, label, hs in P:
    if any(w in label for w in ('server racks (a diagonal', 'console', 'junction', 'tuning bench')):
        for (x, y) in hs:
            d = FLOORP.exterior.distance(Point(x, y))
            if d > 1.05: print('COMPUTER OFF THE WALL', room, label, round(x, 1), round(y, 1), round(d, 2))
