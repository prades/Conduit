# GLYPH's three ideas (stones: A carved stones; rooms: B the block; gem: C the split gem, picked: s_split.py). signs.json: the elements' signs as outlines
from lib import *
import json
SG = json.load(open(HERE + '/signs.json'))
def nodes(m): return m.node_tree.nodes, m.node_tree.links
def lava(name='lava', cols=('#1a0300', '#c81e00', '#ff6a00', '#ffd23a'), sc=1.6, k=9, seed=0):   # molten: dark crust, bright cracks
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = nodes(m); N.clear(); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (seed, seed * 2.3, 0); L.new(tc.outputs['Object'], mp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 7; n.inputs['Roughness'].default_value = .62; n.inputs['Distortion'].default_value = 1.4; L.new(mp.outputs[0], n.inputs[0])
    r = N.new('ShaderNodeValToRGB'); ramp(r, [(.34, cols[0]), (.45, cols[1]), (.56, cols[2]), (.7, cols[3])]); L.new(n.outputs[0], r.inputs[0]); s = N.new('ShaderNodeMapRange'); s.inputs[1].default_value = .36; s.inputs[2].default_value = .7; s.inputs[3].default_value = .4; s.inputs[4].default_value = k; L.new(n.outputs[0], s.inputs[0]); e = N.new('ShaderNodeEmission'); L.new(r.outputs[0], e.inputs[0]); L.new(s.outputs[0], e.inputs[1]); o = N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], o.inputs[0]); return m
def crystal(r, h, tip, m, loc, rot, seed=0, parent=None, taper=.9):
    R = random.Random(seed); P = []; f = [R.uniform(.86, 1.12) for _ in range(6)]; T = (R.uniform(-.25, .25) * r, R.uniform(-.25, .25) * r)
    for i in range(6): a = i * pi / 3 + .2; P += [(r * f[i] * cos(a) * taper, r * f[i] * sin(a) * taper, 0), (r * f[i] * cos(a), r * f[i] * sin(a), h * .3), (r * f[i] * cos(a) * .97, r * f[i] * sin(a) * .97, h - tip * R.uniform(.75, 1.15))]
    P += [(T[0], T[1], h), (T[0] + .12 * r, T[1], h * .995)]; return hull(P, m, parent, loc, rot, .018 * r / .5)
def icemat(col='#dff3ff', r=.03, dens=.35, tint='#5fb8ff'):
    m = mat('ice', col, 0, r, 0, 1, 1.31, bump=[(2.2, .12, .06), (14, .05, .02)]); t = m.node_tree; o = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'); a = t.nodes.new('ShaderNodeVolumeAbsorption'); a.inputs[0].default_value = hexc(tint); a.inputs[1].default_value = dens; t.links.new(a.outputs[0], o.inputs['Volume']); return m
FC = ('#ffe9a0', '#ffb01e', '#ff4a04', '#a01000')
def jag(R0, n, seed, sx=1, sy=1, j=.07):
    R = random.Random(seed); return [(R0 * sx * cos(a) * (1 + R.uniform(-j, j)), R0 * sy * sin(a) * (1 + R.uniform(-j, j))) for a in [i * 2 * pi / n + pi / 6 + R.uniform(-.06, .06) for i in range(n)]]
def sign(el, S, grow=0):   # (its outlines made one, grown a little so that thin gaps stay open)
    from shapely.geometry import Polygon; from shapely.ops import unary_union
    if grow is None: pass
    else:
        u = unary_union([Polygon(q).buffer(0) for q in sign(el, S, None)]).buffer(grow); return [list(q.exterior.coords)[:-1] for q in (u.geoms if hasattr(u, 'geoms') else [u])]
    a = [p for q in SG[el] for p in q]; x0, x1 = min(p[0] for p in a), max(p[0] for p in a); y0, y1 = min(p[1] for p in a), max(p[1] for p in a); k = S / max(x1 - x0, y1 - y0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    return [[((x - cx) * k, (y - cy) * k) for x, y in q] for q in SG[el]]
# ── A: CARVED: each element's sign cut through a black stone, the element itself inside
def stones():
    start(3); world('#0a0b10', .3); sweep(mat('sand', '#101014', 0, .85, bump=[(9, .25, .05), (40, .3, .02)]), 40, 14, 20, 4, 7, -2.7)
    def stone(el, loc, rot, sc, seed):
        g = grp(loc, rot, sc); B = mat('bas', '#17181d', 0, .5, bump=[(1.7, .5, .12), (7, .5, .05), (30, .35, .015)], var=.25); S = sign(el, 1.95)
        slab([jag(1.62, 9, seed)] + [q[::-1] for q in S], .62, B, .06, 1, g, seg=4)
        slab([jag(1.55, 9, seed)], .3, B, .05, 1, g, (0, .5, 0), seg=3); W = mat('edge', '#f4f2ee', 0, .5, bump=[(8, .3, .03)]); slab([jag(1.66, 9, seed)], .1, W, .02, 1, g, (.05, .38, -.02))   # (a white seam: the logo's white side)
        if el == 'fire': slab(sign(el, 2.02), .1, lava(k=3.2, sc=1.7, cols=('#8a1000', '#ff4a00', '#ff8a00', '#ffd040')), .0, 1, g, (0, .2, 0))
        if el == 'ice':
            slab(sign(el, 2.02), .06, glow('ib', '#2f9cff', 1.7), .0, 1, g, (0, .2, 0)); [slab([q], .3, icemat('#f2faff', .05, .15, '#6fc4ff'), .09, 1, g, (0, -.08 - .05 * i, 0)) for i, q in enumerate(sign(el, 1.9, None))]
        return g
    a = stone('fire', (-.62, .55, .98), (3, 10, 11), 1.0, 4); c = stone('ice', (.74, -.75, -.98), (-7, -8, -9), 1.0, 11)
    flame((-.66, .1, 1.75), (-.5, .1, 4), 1.5, .5, FC, 4, .9, 1.1, seed=2, wid=[(0, .3), (.25, .7), (.55, .5), (.8, .2), (1, 0)]); sp = glow('sp', '#ff9a2a', 30); sparks((-.6, 0, 2.1), (.1, -.1, 1), 26, .5, 1.4, sp, .05, 5, .006)
    chip = icemat('#e8f7ff', .05, .1); R = random.Random(4); g = grp((.74, -1.05, -.98)); [crystal(R.uniform(.06, .15), R.uniform(.3, .8), .2, chip, (.9 + R.uniform(-.5, .6), -1.0 + R.uniform(-.5, .3), -2.72), (R.uniform(-28, 28), R.uniform(-28, 28), 0), i) for i in range(16)]
    for i in range(90): hull([(R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)) for _ in range(8)], chip if i % 2 else mat('c', '#17181d', 0, .5), None, (R.gauss(.2, 1.6), R.uniform(-2.6, .2), -2.68), b=0, sc=R.uniform(.012, .05))
    haze((14, 5, 9), (0, 3.4, 1), '#8aa0c8', .05, .4, .35); lamp((-.6, -1.0, 1.0), '#ff7a1a', 60, .3); lamp((.6, -1.6, -1.0), '#4fb0ff', 60, .3)
    light((-5, -3, 5), (0, 0, 0), 1.2, '#ffffff', 620, size2=5); light((5.5, -1.5, 2.5), (0, 0, 0), .8, '#ffffff', 900, size2=7); light((0, 4.2, 5), (0, 0, .4), 4, '#dfe8ff', 700, size2=1.5); light((0, -9, 2), (0, 0, 0), 5, '#ffffff', 170)
    camera((.7, -11.2, .9), (.06, 0, .36), 70, 5, (0, -.6, 0)); shoot('glyph-a', 150, exposure=.15, bloom=(.9, .3), film='Khronos PBR Neutral')
# ── B: TWO ROOMS: a black block cut open: the first element upstairs, the second downstairs
def rooms():
    start(5); world('#ffffff', .25); sweep(mat('bg', '#d9d7d2', 0, .7), 40, 14, 20, 4, 7, -2.95); K = mat('blk', '#0b0b0d', 0, .42, bump=[(18, .12, .01)], coat=.25); Wh = mat('wh', '#f3f1ec', 0, .6, bump=[(14, .08, .01)]); Fl = mat('fl', '#e9e6df', 0, .12, coat=.8)
    g = grp((0, 0, 0), (0, 0, -16)); X, Y, Z = 2.35, 1.7, 2.75; o = [(-X, -Z), (X, -Z), (X, Z), (-X, Z)]
    def win(z0, z1): return [(-X + .34, -z1), (-X + .34, -z0), (X - .34, -z0), (X - .34, -z1)]
    slab([o, win(.17, 2.42), win(-2.42, -.17)], .3, K, .02, 1, g, (0, -Y, 0)); 
    for x in (-X + .1, X - .1): box((.2, 2 * Y, 2 * Z), K if x < 0 else Wh, (x, 0, 0), b=.01, parent=g)
    for z in (Z - .16, 0, -Z + .16): box((2 * X, 2 * Y, .32), K, (0, 0, z), b=.01, parent=g)
    box((2 * X, .2, 2 * Z), K, (0, Y, 0), b=.01, parent=g)
    for z0, z1 in ((.17, 2.42), (-2.42, -.17)):   # each room's own white skin
        c = (z0 + z1) / 2; box((2 * X - .5, .04, z1 - z0), Wh, (0, Y - .14, c), b=0, parent=g); box((2 * X - .5, 2 * Y - .4, .04), Fl, (0, 0, z0 + .02), b=0, parent=g); box((2 * X - .5, 2 * Y - .4, .04), Wh, (0, 0, z1 - .02), b=0, parent=g); [box((.04, 2 * Y - .4, z1 - z0), Wh, (s * (X - .24), 0, c), b=0, parent=g) for s in (-1, 1)]
    for z in (.21, -2.38): lathe([(0, 0), (.72, 0), (.72, .24), (.66, .3), (0, .3)], K, 96, g, (0, -.2, z))
    P = g.matrix_basis
    q = P @ Vector((0, -.2, .52)); flame(q, q + Vector((0, 0, 1)), 2.0, .95, ('#ffe28a', '#ffa010', '#ff4600', '#a01000'), 7.5, 1.15, 1.5, seed=6, wid=[(0, .34), (.2, .78), (.45, .62), (.75, .3), (1, 0)]); flame(q, q + Vector((0, 0, 1)), .7, .5, ('#bfe0ff', '#4a9aff', '#1a4ae0', '#0a1a80'), 7, .15, 1, seed=4, wid=[(0, .6), (.3, .85), (.7, .6), (1, 0)]); lamp(q + Vector((0, 0, .8)), '#ff7a1e', 60, .3)
    I = icemat(); [crystal(r, h, r * 1.5, I, (x, -.2 + y, -2.1), rot, s, g) for r, h, x, y, rot, s in [(.36, 1.62, 0, 0, (0, 2, 8), 3), (.22, 1.1, -.32, -.18, (7, -15, 40), 5), (.2, .95, .33, -.14, (6, 17, 10), 8), (.16, .62, .1, -.36, (16, 4, 0), 12)]]
    q = P @ Vector((0, 1.0, -1.2)); light(q, P @ Vector((0, -.2, -1.3)), 2.4, '#4fb4ff', 60, size2=1.4); lamp(P @ Vector((-1.2, -1.0, -.6)), '#8fd4ff', 34, .3); lamp(P @ Vector((1.3, -.9, -.6)), '#5fb8ff', 26, .3)
    light((-6, -6, 6), (0, 0, 0), 2, '#ffffff', 700); light((7, -3, 3), (0, 0, 0), 2, '#ffffff', 700, size2=6); light((0, -10, 3), (0, 0, 0), 6, '#ffffff', 160)
    camera((-.6, -14.5, 1.0), (.06, 0, .42), 77, 9, (0, -1, 0)); shoot('glyph-b', 150, exposure=.1, bloom=(.92, .25), film='Khronos PBR Neutral')
# ── C: ONE STONE: a gem in two halves
def gem():
    start(9); world('#0a0b10', .35); sweep(mat('paper', '#111116', 0, .9), 40, 14, 20, 4, 7, -2.7); plane((30, 9), mat('mir', '#08080a', 0, .08, coat=1, bump=[(1.4, .05, .02)]), (0, 0, -2.68))
    P = []; R0 = 1.5
    for r, z in ((.78, 2.0), (1.55, .95), (1.62, .5), (.0, -2.25)):
        for i in range(8): a = i * pi / 4 + (pi / 8 if z == .5 else 0); P.append((r * cos(a), r * sin(a) * .8, z))
    def half(s, m):
        o = hull(P, m, b=0); me = o.data; bm = bmesh.new(); bm.from_mesh(me); n = Vector((1, 0, .34)).normalized(); r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=n * (.045 * s), plane_no=n * s, clear_inner=True); bmesh.ops.contextual_create(bm, geom=[e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); bev(o, .025, 3, 8); return place(o, (0, 0, .28), (0, 7, 14))
    g1 = mat('hot', '#ffb050', 0, .05, 0, 1, 1.4, bump=[(3, .12, .05)]); N, L = nodes(g1); a = N.new('ShaderNodeVolumeAbsorption'); a.inputs[0].default_value = hexc('#ff8a1e'); a.inputs[1].default_value = .55; L.new(a.outputs[0], next(n for n in N if n.type == 'OUTPUT_MATERIAL').inputs['Volume'])
    half(-1, g1); half(1, icemat('#dff2ff', .03, .5, '#4fb4ff'))
    slab([jag(.36, 9, 3)], .4, lava('mol', k=2.6, sc=2.2, cols=('#a01400', '#ff5200', '#ff9200', '#ffd850')), .1, 1, None, (-.6, .05, .55), (0, 12, 10), (1, 1, 2.1)); flame((-.72, .1, 1.35), (-.95, .1, 4), 1.7, .62, FC, 5, .9, 1.2, seed=3, wid=[(0, .25), (.3, .8), (.6, .75), (.85, .4), (1, 0)]); I = icemat('#ffffff', .02, .1); [crystal(r, h, r * 1.4, mat('fr', '#f2fbff', 0, .25, sss=.4), (x, y, z), rot, s) for r, h, x, y, z, rot, s in [(.17, 1.5, .62, .05, -.3, (0, 10, 0), 3), (.12, 1.0, .95, 0, .1, (8, 24, 0), 5), (.12, 1.0, .42, .1, .4, (0, -6, 0), 7)]]
    pl = plane((.05, .05), mat('x', '#000000')); 
    sm = glow('seam', '#ffffff', 7); s = box((.012, 1.5, 3.2), sm, (.0, .5, .5), (0, -11.8, 14), 0)
    R = random.Random(8); chip = icemat('#e8f7ff', .05, .1); hot = lava('hot2', k=12, sc=4)
    for i in range(70): s_ = 1 if i % 2 else -1; hull([(R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)) for _ in range(8)], chip if s_ > 0 else (hot if i % 4 else mat('coal', '#1a1210', 0, .6)), None, (s_ * abs(R.gauss(1.3, .9)), R.uniform(-1.4, 1.0), R.uniform(-2.2, 2.6)), b=0, sc=R.uniform(.012, .06))
    sp = glow('sp', '#ff9a2a', 30); sparks((-.8, 0, 1.4), (-.5, -.2, 1), 60, .5, 2.2, sp, .05, 5, .007)
    haze((14, 5, 9), (0, 3.4, 1), '#9ab0d8', .05, .4, .35); lamp((-1.2, -.6, .2), '#ff7a1a', 80, .4); light((3.6, 2.4, 1.5), (.5, 0, .2), 2, '#4fb4ff', 420, size2=4); light((-3.6, 2.4, 1.5), (-.5, 0, .2), 2, '#ff5a1a', 380, size2=4); light((2.2, 2.0, .4), (3.2, 7, .8), 1.6, '#1f7cff', 1300, size2=3); light((-2.2, 2.0, .4), (-3.2, 7, .8), 1.6, '#ff4a0a', 1100, size2=3)
    light((-4.5, -4, 5.5), (0, 0, .4), 1, '#ffffff', 420, size2=5); light((5, -3, 4), (0, 0, .4), 1, '#ffffff', 460, size2=6); light((0, 3, 5), (0, 0, .5), 4, '#ffffff', 420, size2=1.2)
    camera((.3, -11.2, .7), (0, 0, .42), 76, 5, (0, -.4, .3)); shoot('glyph-c', 150, exposure=.1, bloom=(.9, .3), film='Khronos PBR Neutral')
globals()[sys.argv[1]]()
