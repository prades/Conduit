# THE ATTACK EMBLEMS: one real 3D emblem for each type of hit. python scenes.py <name> ...   two pictures each: lit steel (a) and its own light alone (b), put together and coloured by bake.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../cards/makers/energy/blender'))
from lib import *
OUT = os.environ.get('OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')); os.makedirs(OUT, exist_ok=True); S = int(os.environ.get('S', '384')); N = int(os.environ.get('N', '40'))
def steel(n='steel', col='#c6d0e2', r=.27, **k): return mat(n, col, 1, r, **k)
def dark(n='dark', col='#4a556e', r=.36, **k): return mat(n, col, 1, r, **k)
def G(k=9): m = glow('GLOW', '#ffffff', k); m['g'] = k; return m
def blade(P, w, d, m, tw=None, parent=None, flat=(0, -1, 0)):   # a blade along points: a ridge down each face, its width w(t) across, d(t) thick
    P = [Vector(p) for p in P]; n = len(P); V = []; F = []
    for i, p in enumerate(P):
        t = i / (n - 1); T = (P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized(); f = Vector(flat); f = (f - T * f.dot(T)).normalized(); s = T.cross(f); r = tw(t) if tw else 0; W, D = w(t), d(t); V += [p + s * W, p + f * D + s * W * r, p - s * W, p - f * D + s * W * r]
    for i in range(n - 1):
        for j in range(4): a = i * 4 + j; b = i * 4 + (j + 1) % 4; F.append((a, b, b + 4, a + 4))
    F += [(3, 2, 1, 0), tuple(range(4 * n - 4, 4 * n))]; me = bpy.data.meshes.new('bl'); me.from_pydata([tuple(v) for v in V], [], F); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.calc_face_angle(0) > rad(28): e.smooth = False
    bm.to_mesh(me); bm.free(); return obj('blade', me, m, True, parent)
def arc(c, r, a0, a1, n=40, y=0, sq=1): return [(c[0] + r * cos(rad(a0 + (a1 - a0) * i / n)), y, c[1] + sq * r * sin(rad(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def spike(a, b, r, m, n=4, back=.18, tw=0, parent=None):   # a cut spike from a to b
    a, b = Vector(a), Vector(b); L = (b - a).length; o = lathe([(0, 0), (r, L * back), (0, L)], m, n, parent, crease=True); o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons)); o.location = a; o.rotation_euler = ((b - a).to_track_quat('Z', 'Y') @ Matrix.Rotation(rad(tw), 3, 'Z').to_quaternion()).to_euler(); return bev(o, r * .05, 2, 10)
fang = lambda t: max(.004, sin(pi * min(1, t ** .8)) ** .8)
def slashing():
    st, g = steel(), G(10)
    for i, (off, r, a0, a1) in enumerate(((-.5, 1.8, 86, 6), (0, 1.9, 90, 0), (.5, 1.8, 84, 4))):
        c = (-.98 + off * .8, -.98 + off * .8); P = arc(c, r, a0, a1, 48, y=-.05 * i); q = [(c[0] + (x - c[0]) * .93, y + .09, c[1] + (z - c[1]) * .93) for x, y, z in P]
        blade(P, lambda t: .16 * fang(t) + .002, lambda t: .11 * fang(t) + .002, st, lambda t: .3); blade(q, lambda t: .13 * fang(t) + .002, lambda t: .03, g)
def piercing():
    st, dk, g = steel(), dark(), G(9); D = Vector((.76, -.3, .66)).normalized(); s = D.cross(Vector((0, -1, 0))).normalized(); c = -D * .28; R = grp(c); R.rotation_euler = D.to_track_quat('Y', 'Z').to_euler()
    o = lathe([(.7, -.09), (.98, -.13), (1.06, 0), (.98, .13), (.7, .09), (.7, -.09)], dk, 8, R, crease=True); o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons)); o.rotation_euler = (rad(90), 0, rad(22.5)); bev(o, .03, 2, 10)
    o = lathe([(.56, -.05), (.7, -.05), (.7, .05), (.56, .05), (.56, -.05)], g, 48, R); o.rotation_euler = (rad(90), 0, 0)
    for i in range(8): a = i * pi / 4; spike((.6 * sin(a), -.02, .6 * cos(a)), (.36 * sin(a), -.42, .36 * cos(a)), .1, dk, 4, .1, 45, R)
    Q = [-D * 1.62 + D * (3.3 * i / 60) for i in range(61)]; w = lambda t: (.1 if t < .56 else .1 + .34 * min(1, (t - .56) / .05) if t < .61 else .44 * (1 - (t - .61) / .39)) + .003
    blade(Q, w, lambda t: min(.2, w(t) * .5), st)
    for k in (-1, 1): P = [-D * (.55 + 1.05 * i / 16) + s * k * (.26 + .05 * i / 16) for i in range(17)]; blade(P, lambda t: .075 * (1 - t) + .003, lambda t: .05 * (1 - t) + .003, g)
def projectile():
    st, dk, g = steel(), dark(), G(10); c = Vector((.5, -.1, .5)); D = Vector((.707, 0, .707)); s = Vector((.707, 0, -.707))
    ball(.56, dk, c); ball(.44, g, c + D * .02 + Vector((0, -.2, 0)))
    for a in (0, 60, 120): o = lathe([(.6, -.075), (.68, -.05), (.68, .05), (.6, .075), (.6, -.075)], st, 64, None, tuple(c)); o.rotation_euler = (rad(90 if a == 0 else 62), 0, rad(a)); 
    for k, L, W in ((0, 1.95, .25), (-1, 1.45, .17), (1, 1.45, .17)):
        a = c - D * .52 + s * .42 * k; Q = [a - D * L * i / 20 + s * .04 * k * i / 20 for i in range(21)]; blade(Q, lambda t: W * (1 - t) ** .9 + .003, lambda t: .11 * (1 - t) + .003, st if k else g, None)
    for k in (-1, 1): a = c - D * .3 + s * .68 * k; blade([a - D * 1.0 * i / 14 for i in range(15)], lambda t: .07 * (1 - t) + .003, lambda t: .04 * (1 - t) + .003, g)
def crushing():
    st, dk, g = steel(), dark(), G(9); wd = mat('grip', '#39415a', .3, .5); T = grp((.22, -.2, .34), (0, 128, 0), 1.02)   # its face down to the left, the grip down to the right
    box((1.5, .98, .92), st, (0, 0, 0), b=.13, parent=T, seg=4)
    for k in (-1, 1): box((.2, 1.1, 1.05), dk, (.6 * k, 0, 0), b=.06, parent=T)
    box((.36, 1.05, .99), g, (0, 0, 0), b=.02, parent=T); box((.2, 1.1, 1.04), dk, (0, 0, 0), b=.04, parent=T); lathe([(0, .3), (.14, .3), (.14, 1.5), (.2, 1.54), (.2, 1.72), (0, 1.76)], wd, 24, T)
    p = Vector((-.62, .3, -.62)); ball(.3, g, p, sub=4)   # where it lands: a burst, and what it breaks
    for i in range(12): a = i * 2 * pi / 12 + .12; L = (.98, .6)[i % 2]; d = Vector((cos(a), 0, sin(a))); spike(p + d * .15, p + d * L, .17, g, 4)
    for a, L in ((150, .8), (197, .92), (225, 1.0), (254, .92), (300, .84)): d = Vector((cos(rad(a)), 0, sin(rad(a)))); spike(p + d * .42 + Vector((0, -.15, 0)), p + d * L + Vector((0, -.15, 0)), .12, st, 4)
def earthquake():
    st = mat('stone', '#5b6276', .55, .5, bump=[(5, .35, .05), (18, .25, .02)], wear=('#d3dcec', .03, 9)); g = G(9); R = random.Random(4)
    for x, h, w, y, l in ((.16, 2.2, .33, 0, 7), (-.42, 1.5, .29, -.12, -13), (.66, 1.28, .26, -.14, 24), (-.9, .92, .25, -.22, -34), (1.06, .74, .2, -.24, 42)):
        a = Vector((x, y, -.95)); d = Vector((sin(rad(l)), 0, cos(rad(l)))); s = Vector((d.z, 0, -d.x)); P = []
        for q, rr in ((0, 1), (.55, .82)): P += [a + d * h * q + s * w * rr * cos(k) + Vector((0, 1, 0)) * w * rr * sin(k) for k in (.3, 1.6, 2.9, 4.2, 5.4)]
        P += [a + d * h + s * w * .1, a + d * h * .9 + s * w * .3]; hull(P, st, b=.02)
    for x, l in ((-.14, -4), (.45, 15), (-.7, -23), (.88, 32)): blade([(x, .05, -1.0), (x + .3 * sin(rad(l)), .05, -.3), (x + .7 * sin(rad(l)), .05, .25)], lambda t: .13 * (1 - t) + .004, lambda t: .1, g)
    for i in range(5): x = -1.12 + .56 * i; hull([Vector((x + R.uniform(-.3, .3), -.35 + R.uniform(-.2, .2), -1.12 + R.uniform(-.13, .13))) for _ in range(14)], st, b=.02)
    for x, z, r in ((-.95, .42, .11), (.98, .5, .13), (-.5, 1.05, .08), (.62, 1.12, .09)): rock(r, st, int(x * 9), n=14, loc=(x, -.1, z), b=.01)
def ult():   # behind an Ultimate's emblem: a gold burst
    gd = mat('gold', '#ffc64a', 1, .38); g = G(5); P = star(18, 1.62, 1.12)[0]
    for i in range(18): a = i * pi / 9; L = 1.66 if i % 2 == 0 else 1.36; spike((.9 * sin(a), .3, .9 * cos(a)), (L * sin(a), .3, L * cos(a)), .15, gd, 4, .1, 45)
    o = lathe([(.98, -.08), (1.1, -.08), (1.1, .08), (.98, .08), (.98, -.08)], g, 96, None, (0, .32, 0), (90, 0, 0)); o = lathe([(.86, -.1), (.99, -.12), (.99, .12), (.86, .1), (.86, -.1)], gd, 96, None, (0, .25, 0), (90, 0, 0))
def C(n, col, r=.16, k=.0, **q): return mat(n, col, q.pop('metal', 0), r, coat=1, emit=col, ek=k, **q)
def el_fire():
    a, b, g = C('f1', '#e02a00', k=.12), C('f2', '#ff7a10', k=.2), G(5); p1 = "M12.8 1.4 C13.4 5.4 18 7.4 19.6 12.2 C21.4 17.8 17.6 22.7 12 22.7 C6.4 22.7 2.9 18.4 4.2 13.2 C4.8 10.8 6.3 9.4 6.8 7.2 C8.4 8.1 9.2 9.4 9.3 10.9 C11.1 8.4 12.5 5.2 12.8 1.4 Z"; p2 = "M12.5 10.2 C12.9 12.9 16 14 16 17.3 C16 19.8 14.2 21.4 12 21.4 C9.8 21.4 8 19.8 8 17.5 C8 15.4 9.4 14.6 9.8 13 C10.8 13.6 11.2 14.3 11.3 15 C12.1 13.8 12.5 12.1 12.5 10.2 Z"
    ce = lambda p, m, k: [[((x - 12) * k, (y - m) * k) for x, y in q] for q in svgpts(p)]
    slab(ce(p1, 12.2, .125), .1, a, b=.2, s=1, seg=8); slab(ce(p2, 12.2, .165), .1, b, b=.16, s=1, loc=(0, -.28, .3), seg=8); slab(ce(p2, 12.2, .1), .08, g, b=.09, s=1, loc=(0, -.5, -.08), seg=6)
def el_electric():
    y, g = C('e', '#ffd21a', .14, metal=.75), G(6); slab(BOLT, .22, y, b=.12, s=.0122, seg=2, rot=(0, 8, 0)); slab(BOLT, .1, g, b=.02, s=.0136, loc=(0, .2, 0), rot=(0, 8, 0))
def el_ice():
    m, g = C('i', '#9fdcff', .08, .1, trans=.35, ior=1.3), G(6)
    for i in range(6):
        a = i * pi / 3; d = Vector((sin(a), 0, cos(a))); o = spike(d * .28, d * 1.38, .24, m, 6, .62); s = Vector((d.z, 0, -d.x))
        for k in (-1, 1): spike(d * .62, d * .98 + s * .36 * k, .1, m, 6, .5)
    hull([Vector((.38 * sin(i * pi / 3 + .52), y, .38 * cos(i * pi / 3 + .52))) for i in range(6) for y in (-.12, .2)] + [Vector((.2 * sin(i * pi / 3 + .52), -.32, .2 * cos(i * pi / 3 + .52))) for i in range(6)], g, b=.02)
def el_flux():
    m, g, dk = C('x', '#8a2be2', .12, .12, metal=.3), G(6), C('xd', '#2a0a55', .1, .02)
    for k, (mm, w) in enumerate(((m, .3), (m, .3))):
        P = [((1.38 * (1 - t) ** .9 + .12) * cos(rad(200 + 180 * k + 420 * t)), -.35 * t, (1.38 * (1 - t) ** .9 + .12) * sin(rad(200 + 180 * k + 420 * t))) for t in [i / 80 for i in range(81)]]; blade(P, lambda t: w * (sin(pi * min(1, t * .9 + .02)) ** .7) * (1 - .6 * t) + .004, lambda t: .17 * (1 - .5 * t) * min(1, t * 9 + .05), mm, None)
        q = [(x * .93, y + .16, z * .93) for x, y, z in P[:62]]; blade(q, lambda t: .3 * (sin(pi * min(1, t * .9 + .02)) ** .7) * (1 - .6 * t) + .004, lambda t: .03, g)
    ball(.24, g, (0, -.42, 0))
def el_core():
    m, g = C('c', '#00b896', .16, .03, metal=.8), G(6); slab(hexa(1.36, .84), .34, m, b=.1, s=1, seg=3); slab(hexa(.86, .76), .3, g, b=.01, s=1); ball(.5, C('cb', '#19e6c0', .06, .5), (0, -.12, 0))
    for i in range(6): a = i * pi / 3; box((.3, .5, .2), m, (1.0 * sin(a + pi / 6), 0, 1.0 * cos(a + pi / 6)), (0, math.degrees(a + pi / 6), 0), .04)
def el_toxic():
    m, g = C('t', '#4fd83a', .07, .1, trans=.25, ior=1.25), G(6); d = [(0, 1.42)] + [(.92 * sin(pi * t) ** .8 * (.35 + .65 * t) * 1.02, 1.42 - 2.62 * t) for t in [i / 30 for i in range(1, 30)]] + [(0, -1.2)]; lathe(d[::-1], m, 64)
    for x, z, r in ((-.34, -.52, .27), (.3, -.18, .19), (.22, -.76, .15), (-.1, .2, .12)): ball(r, g, (x, -.62 + abs(x) * .3 + (.1 if z > 0 else 0), z), sub=4)
    ball(.17, m, (.95, 0, .72), sub=4); ball(.11, m, (-.92, 0, .6), sub=4)
def el_blossom():
    m, c, g = C('b', '#ff6fb2', .3, .06, sss=.2), C('bg', '#ffc93a', .25, .25), G(3)
    p = "M12 12.6 C8 10.8 6.3 7.2 7.6 4 C8.5 1.8 10.8 1 12 2.7 C13.2 1 15.5 1.8 16.4 4 C17.7 7.2 16 10.8 12 12.6 Z"; q = [[((x - 12) * .132, (y - 12) * .132) for x, y in s] for s in svgpts(p)]
    for i in range(5): a = i * 72; H = grp((0, 0, 0), (0, a, 0)); slab(q, .06, m, b=.11, s=1, parent=H, rot=(-14, 0, 0), loc=(0, .02 * (i % 2), 0), seg=8); slab([[(-.035, -.36), (.035, -.36), (.02, -.86), (-.02, -.86)]], .02, g, b=.012, s=1, parent=H, loc=(0, -.17, 0), rot=(-14, 0, 0))
    ball(.36, c, (0, -.14, 0))
    for i in range(9): a = i * 2 * pi / 9; ball(.07, c, (.42 * cos(a), -.26, .42 * sin(a)), sub=3)
def el_water():
    m, g = C('w', '#1f7dff', .06, .08, trans=.2, ior=1.3), G(5); d = "M1.6 17 C2.8 8.6 8 2.6 14.6 2.6 C19.2 2.6 22.2 5.4 22.4 9.2 C20.8 7.4 18 7.2 16.4 8.8 C14.6 10.6 15.2 13.4 17.6 14.4 C19.4 15.2 21.2 14.8 22.6 14 C21.6 19.2 17.4 22 12.4 22 C7.6 22 3.4 20.6 1.6 17 Z"; q = [[((x - 12) * .13, (y - 12.4) * .13) for x, y in s] for s in svgpts(d)]; slab(q, .16, m, b=.19, s=1, seg=8)
    P = arc((.25, -.35), 1.28, 172, 88, 30, y=-.3); blade(P, lambda t: .085 * fang(t) + .003, lambda t: .05, g); P = [(-1.05 + 2.1 * t, -.31, -.72 + .13 * sin(t * 9)) for t in [i / 30 for i in range(31)]]; blade(P, lambda t: .075 * fang(t) + .003, lambda t: .05, g)
    for x, z, r in ((1.2, .92, .13), (.98, .28, .1), (1.42, .5, .08)): ball(r, m, (x, -.1, z), sub=4)
def _chunks(L, m, g, seed):
    for i, (x, y, z, r) in enumerate(L): rock(r, m, seed + i, n=16, loc=(x, y, z), b=r * .06)
def el_ground():
    m = mat('gr', '#a57a45', 0, .75, bump=[(4, .5, .06), (15, .4, .03)], wear=('#e6c592', .03, 8)); g = G(7); _chunks([(-.62, 0, -.55, .7), (.66, .05, -.5, .68), (.02, -.12, .42, .74), (-1.12, -.2, .42, .24), (1.12, -.2, .5, .27), (.55, -.3, 1.2, .16), (-.55, -.2, 1.24, .13)], m, g, 21); ball(.42, g, (0, .1, -.2), sub=4)
def el_rock():
    m = C('rk', '#f0951c', .12, .1, metal=.25); g = G(6); _chunks([(-.66, 0, -.6, .72), (.7, .05, -.56, .7), (.03, -.1, .5, .78)], m, g, 40); ball(.34, g, (0, .15, -.18), sub=4)
def el_metal():
    st = steel('ing', '#8fa3c6', .24); g = G(2)
    def ing(x, z, y): V = [(-.62, -.4, 0), (.62, -.4, 0), (.62, .4, 0), (-.62, .4, 0), (-.44, -.24, .62), (.44, -.24, .62), (.44, .24, .62), (-.44, .24, .62)]; hull([Vector(v) for v in V], st, loc=(x, y, z), rot=(0, 0, 14), b=.05)
    ing(-.7, -.95, 0); ing(.7, -.95, 0); ing(0, -.2, -.05); box((1.7, .1, .14), g, (0, -.05, -.28), b=.01); box((.14, .1, .5), g, (0, -.05, -.62), b=.01)
def _chev(k, x, m, g, sc=1):   # a forged arrowhead, pointing right (k 1) or left
    q = [[(-.62, -1.02), (-.1, -1.02), (.72, 0), (-.1, 1.02), (-.62, 1.02), (.14, 0)]]; f = lambda s_: [[(x + k * a * s_, b * s_) for a, b in (q[0] if k > 0 else q[0][::-1])]]
    slab(f(sc), .16, m, b=.09, s=1, seg=2); slab(f(sc * 1.0), .06, g, b=.02, s=1, loc=(-k * .13, .2, 0))
def go(): st, g = steel(), G(8); _chev(1, .5, st, g); _chev(1, -.42, st, g, .82)
def back(): st, g = steel(), G(5); _chev(-1, 0, st, g, 1.1)
def done(): st, g = steel(), G(8); q = [[(-1.25, .05), (-.82, -.42), (-.3, .16), (.86, -1.02), (1.28, -.58), (-.28, 1.0)]]; slab(q, .16, st, b=.09, s=1, seg=2); slab(q, .06, g, b=.02, s=1, loc=(-.12, .2, -.1))
def _ribbon(P, w):   # a flat band along points, w to each side
    L, R = [], []
    for i, (x, z) in enumerate(P):
        a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]; dx, dz = b[0] - a[0], b[1] - a[1]; d = max(1e-6, (dx * dx + dz * dz) ** .5); L.append((x - dz / d * w, z + dx / d * w)); R.append((x + dz / d * w, z - dx / d * w))
    return L + R[::-1]
def undo():   # the battle's UNDO: an arrow turned back on itself (slab's second number counts down)
    st, g = steel(), G(6); c = [(.3 + .64 * cos(rad(t)), .2 + .64 * sin(rad(t))) for t in range(-90, 91, 9)]; P = [(-.42, -.44), (-.2, -.44)] + c + [(-.3, .84), (-.78, .84)]; q = _ribbon(P, .29); hd = [(-.32, -1.24), (-.32, .36), (-1.38, -.44)]
    for d, m, y, b, dx in ((.16, st, 0, .08, 0), (.06, g, .2, .02, .12)): slab([[(x + dx, z) for x, z in q]], d, m, b=b, s=1, loc=(0, y, 0), seg=2); slab([[(x + dx, z) for x, z in hd]], d, m, b=b, s=1, loc=(0, y - (.03 if m is st else 0), 0), seg=2)
def surrender():   # a flag on its pole, blown to the right
    st, g, dk = steel(), G(6), dark(); w = lambda x: .12 * sin(x * 3.1 + .4); X = [-.8 + 2.15 * i / 24 for i in range(25)]; top = [(x, -1.2 + w(x)) for x in X]; bot = [(x, .3 + w(x)) for x in X]; q = top + [(.92, -.45 + w(.92))] + bot[::-1]
    slab([q], .1, st, b=.07, s=1, seg=2); slab([[(x + .1, z + .1) for x, z in q]], .05, g, b=.02, s=1, loc=(0, .2, 0)); slab([[(-1.1, -1.25), (-.76, -1.25), (-.76, 1.35), (-1.1, 1.35)]], .16, dk, b=.07, s=1, seg=2, loc=(0, -.06, 0)); ball(.24, st, (-.93, -.06, 1.34), sub=4)
def endturn():   # an arrow run up against its bar
    st, g = steel(), G(8); q = [(-1.3, -.34), (-.42, -.34), (-.42, -1.02), (.66, 0), (-.42, 1.02), (-.42, .34), (-1.3, .34)]; bar = [(.86, -1.1), (1.26, -1.1), (1.26, 1.1), (.86, 1.1)]
    for d, m, y, b, dx in ((.16, st, 0, .09, 0), (.06, g, .2, .02, -.12)): slab([[(x + dx, z) for x, z in q]], d, m, b=b, s=1, loc=(0, y, 0), seg=2); slab([[(x + dx, z) for x, z in bar]], d, m, b=b, s=1, loc=(0, y, 0), seg=2)
def switch():   # the hand's two layouts: two cards trading places, an arrow over them and one under
    st, dk, g = steel(), dark(), G(7); R = lambda w, h, r=.13: [(x * (w - r) + r * cos(rad(t)), y * (h - r) + r * sin(rad(t))) for x, y, a in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for t in range(a, a + 91, 15)]
    def turn(P, deg, x, z): c, s_ = cos(rad(deg)), sin(rad(deg)); return [(x + a * c - b * s_, z + a * s_ + b * c) for a, b in P]
    for x, z, t, y, m in ((-.44, -.08, -10, .22, dk), (.44, .1, 10, -.12, st)): slab([turn(R(.6, .88, .15), t, x, z)], .1, m, b=.07, s=1, loc=(0, y, 0), seg=2); slab([turn(R(.4, .36, .07), t, x + .04, z - .24)], .05, g if m is st else st, b=.02, s=1, loc=(0, y - .16, 0), seg=2)
    for k in (1, -1):   # (over: to the right; under: to the left)
        A = [(k * 1.42 * cos(rad(t)), k * 1.3 * sin(rad(t))) for t in range(-158, -37, 8)]; e = (k * 1.42 * cos(rad(-38)), k * 1.3 * sin(rad(-38))); T = (k * .62, k * .78); n = (-T[1], T[0]); H = [(e[0] + n[0] * .4 * j - T[0] * .05, e[1] + n[1] * .4 * j - T[1] * .05) for j in (1, -1)]; hd = [H[0], (e[0] + T[0] * .58, e[1] + T[1] * .58), H[1]]
        for d, m, y, b in ((.13, st, -.3, .06), (.05, g, -.1, .02)): o = (0, 0) if m is st else (k * .05, k * .05); slab([[(a + o[0], c + o[1]) for a, c in _ribbon(A, .15)]], d, m, b=b, s=1, loc=(0, y, 0), seg=2); slab([[(a + o[0], c + o[1]) for a, c in hd]], d, m, b=b, s=1, loc=(0, y - (.02 if m is st else 0), 0), seg=2)
def _round(x, z, r, n=20): return [(x + r * cos(rad(360 * i / n)), z + r * sin(rad(360 * i / n))) for i in range(n)]
def _letter(P, g):   # a letter's pieces: steel behind, lit in front
    st = steel()
    for d, m, y, b, k in ((.2, st, 0, .1, 1), (.07, g, .24, .03, 0)): slab(P[k], d, m, b=b, s=1, loc=(0, y if k else -y, 0), seg=2)
def instinct():   # "!" a MOVE that earns Instinct (over the creature moved)
    f = lambda w: [[(-.3 - w, -1.3 - w), (.3 + w, -1.3 - w), (.14 + w, .4 + w), (-.14 - w, .4 + w)], _round(0, .98, .24 + w)]
    _letter((f(0), f(.13)), G(9))
def noinstinct():   # "?" one that earns none
    c = [(.56 * cos(rad(t)), -.7 + .56 * sin(rad(t))) for t in range(170, 415, 10)] + [(.05, -.02), (0, .16), (0, .42)]
    f = lambda w: [_ribbon([(c[0][0] + .0, c[0][1] + w)] + c[1:-1] + [(0, .42 + w)], .17 + w), _round(0, .98, .22 + w)]
    _letter((f(0), f(.13)), G(6))
def up():
    st, g = steel(), G(9)
    for z, sc in ((.42, 1), (-.52, .86)): q = [[(a * sc, b * sc) for a, b in ((-1.02, .5), (0, -.42), (1.02, .5), (1.02, 0), (0, -.98), (-1.02, 0))]]; slab(q, .16, g, b=.05, s=1, loc=(0, 0, z), seg=2)
def down():
    g, dk = G(7), dark(); q = [[(-1, -1.05), (0, -1.25), (1, -1.05), (1, .1), (0, 1.25), (-1, .1)]]; slab(q, .16, dk, b=.09, s=1, seg=2); slab([[(-.16, -1.0), (.2, -.95), (-.02, -.35), (.36, -.2), (-.12, .9), (-.05, .1), (-.42, -.08)]], .1, g, b=.01, s=1, loc=(0, -.16, 0))
def build(n):
    s = start(3); globals()[n](); world('#000000', 1, [(0, '#0a0f1c'), (.42, '#2b3856'), (.52, '#7486ac'), (.62, '#dfe9ff'), (.8, '#8fa4cc'), (1, '#ffffff')]); s.world.node_tree.nodes['Background'].inputs[1].default_value = .8
    L = [light((-3.2, -4, 4.2), (0, 0, 0), 2.6, '#ffffff', 420), light((3.6, -2.6, .6), (0, 0, 0), 1.6, '#cfe0ff', 160, size2=3.4), light((0, 2.6, 3.4), (0, 0, .2), 3, '#ffffff', 300), light((-3.4, 1.6, -1.6), (0, 0, 0), 1.6, '#b7ccff', 200)]
    camera((-.9, -11, 1.9), (0, 0, 0), 108); s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = S; c = s.cycles; c.samples = N; c.use_denoising = True; c.max_bounces = 8; c.transmission_bounces = 8; c.sample_clamp_indirect = 6; c.caustics_reflective = False; c.caustics_refractive = False
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; s.render.image_settings.color_mode = 'RGBA'; gm = [m for m in bpy.data.materials if m.get('g')]
    def em(v):
        for m in gm: next(q for q in m.node_tree.nodes if q.type == 'EMISSION').inputs[1].default_value = m['g'] * v
    t = time.time(); em(0); s.render.filepath = f'{OUT}/{n}.a.exr'; bpy.ops.render.render(write_still=True)
    for l in L: l.data.energy = 0
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    for m in bpy.data.materials:
        if m.use_nodes:
            for q in m.node_tree.nodes:
                if q.type == 'BSDF_PRINCIPLED': q.inputs['Emission Strength'].default_value = 0
    em(1); s.render.filepath = f'{OUT}/{n}.b.exr'; bpy.ops.render.render(write_still=True); print('DONE', n, round(time.time() - t, 1))
for n in sys.argv[1:]: build(n)
