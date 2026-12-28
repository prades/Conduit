# GLYPH's split gem: one half of it at a time, full of its element. python s_split.py <element|base> <L|R> : linear light to out/split-<el>-<side>.npy (Q=.8 N=56 for the final, Q=.3 N=14 for a look; s_split_print.py adds two halves into a card's picture)
import sys; A = sys.argv[:]
from lib import *
def nodes(m): return m.node_tree.nodes, m.node_tree.links
def absorb(m, col, d):
    N, L = nodes(m); a = N.new('ShaderNodeVolumeAbsorption'); a.inputs[0].default_value = hexc(col); a.inputs[1].default_value = d; L.new(a.outputs[0], next(n for n in N if n.type == 'OUTPUT_MATERIAL').inputs['Volume']); return m
def glass(n, tint, d, col='#ffffff', ior=1.4, rough=.03, bump=[(3, .12, .05)]): return absorb(mat(n, col, 0, rough, 0, 1, ior, bump=bump), tint, d)
def molten(name, cols, sc=1.6, k=9, seed=0, lo=.36, dist=1.4):
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = nodes(m); N.clear(); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (seed, seed * 2.3, 0); L.new(tc.outputs['Object'], mp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 7; n.inputs['Roughness'].default_value = .62; n.inputs['Distortion'].default_value = dist; L.new(mp.outputs[0], n.inputs[0])
    r = N.new('ShaderNodeValToRGB'); ramp(r, [(.34, cols[0]), (.45, cols[1]), (.56, cols[2]), (.7, cols[3])]); L.new(n.outputs[0], r.inputs[0]); s = N.new('ShaderNodeMapRange'); s.inputs[1].default_value = lo; s.inputs[2].default_value = .7; s.inputs[3].default_value = .4; s.inputs[4].default_value = k; L.new(n.outputs[0], s.inputs[0]); e = N.new('ShaderNodeEmission'); L.new(r.outputs[0], e.inputs[0]); L.new(s.outputs[0], e.inputs[1]); o = N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], o.inputs[0]); return m
def crystal(r, h, tip, m, loc, rot, seed=0, parent=None, taper=.9):
    R = random.Random(seed); P = []; f = [R.uniform(.86, 1.12) for _ in range(6)]; T = (R.uniform(-.25, .25) * r, R.uniform(-.25, .25) * r)
    for i in range(6): a = i * pi / 3 + .2; P += [(r * f[i] * cos(a) * taper, r * f[i] * sin(a) * taper, 0), (r * f[i] * cos(a), r * f[i] * sin(a), h * .3), (r * f[i] * cos(a) * .97, r * f[i] * sin(a) * .97, h - tip * R.uniform(.75, 1.15))]
    P += [(T[0], T[1], h), (T[0] + .12 * r, T[1], h * .995)]; return hull(P, m, parent, loc, rot, .018 * r / .5)
def bolt(R, a, b, amp, n):
    if n == 0: return [a]
    m = (a + b) / 2 + Vector((R.gauss(0, 1), R.gauss(0, .5), R.gauss(0, .5))) * amp; return bolt(R, a, m, amp * .55, n - 1) + bolt(R, m, b, amp * .55, n - 1)
GEM = (0, 0, .28); GR = (0, 7, 14); CUT = Vector((1, 0, .34)).normalized(); P0 = []
for r, z in ((.78, 2.0), (1.55, .95), (1.62, .5), (.0, -2.25)):
    for i in range(8): a = i * pi / 4 + (pi / 8 if z == .5 else 0); P0.append((r * cos(a), r * sin(a) * .8, z))
M4 = Matrix.LocRotScale(Vector(GEM), (Matrix.Rotation(rad(GR[2]), 3, 'Z') @ Matrix.Rotation(rad(GR[1]), 3, 'Y')).to_quaternion(), None)
def at(x, y, z): return M4 @ Vector((x, y, z))   # a spot in the gem, in the room
def half(s, m, sc=1, gap=.045, b=.025):   # one side of the cut (s: -1 left, 1 right); sc: a smaller one inside it
    o = hull(P0, m, b=0); me = o.data; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.scale(bm, vec=(sc, sc, sc), verts=bm.verts); r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=CUT * (gap * s), plane_no=CUT * s, clear_inner=True); bmesh.ops.contextual_create(bm, geom=[e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if b: bev(o, b, 3, 8)
    o.matrix_basis = M4; return o
def chips(R, s, ms, n=36, big=.06, box_=(1.3, .9)):   # what has broken off, on its own side
    for i in range(n): hull([(R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)) for _ in range(8)], ms[i % len(ms)], None, (s * (.55 + abs(R.gauss(.95, .75))), R.uniform(-1.4, 1.0), R.uniform(-2.0, 2.7)), b=0, sc=R.uniform(.012, big))
def light_in(s, col, k, back=1, k2=1.0):   # the element's own light: behind its half, on its wall, on its edge
    light((s * 3.6, 2.4, 1.5), (s * .5, 0, .2), 2, col, 400 * k, size2=4); light((s * 2.2, 2.0, .4), (s * 3.2, 7, .8), 1.6, col, 1200 * back, size2=3); lamp((s * 1.6, -1.0, .1), col, 45 * k * k2, .4)
# L: the left half (it has the gem's point); R: the right (it has its flat top). C: the middle of each; T: where things come out of the top; O: out of its side
def cracks(m, sc, col, w, depth, glow_=None, warp=.25):   # a dry ground's cracks: dark (or lit from within), and cut in
    N, L = nodes(m); b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc * 1.5; n.inputs['Detail'].default_value = 5; L.new(tc.outputs['Object'], n.inputs[0]); ad = N.new('ShaderNodeVectorMath'); ad.operation = 'MULTIPLY_ADD'; L.new(n.outputs[1], ad.inputs[0]); ad.inputs[1].default_value = (warp,) * 3; L.new(tc.outputs['Object'], ad.inputs[2])
    v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = sc; L.new(ad.outputs[0], v.inputs['Vector']); mr = N.new('ShaderNodeMapRange'); L.new(v.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = w; x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(mr.outputs[0], x.inputs[0]); x.inputs[6].default_value = hexc(col); I = b.inputs['Base Color']
    if I.is_linked: L.new(I.links[0].from_socket, x.inputs[7])
    else: x.inputs[7].default_value = I.default_value
    L.new(x.outputs[2], I); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = 1; u.inputs['Distance'].default_value = depth; m2 = N.new('ShaderNodeMapRange'); L.new(v.outputs[0], m2.inputs[0]); m2.inputs[2].default_value = w * 2.2; L.new(m2.outputs[0], u.inputs['Height']); J = b.inputs['Normal']
    if J.is_linked: L.new(J.links[0].from_socket, u.inputs['Normal'])
    L.new(u.outputs[0], J)
    if glow_: e = N.new('ShaderNodeMapRange'); L.new(v.outputs[0], e.inputs[0]); e.inputs[2].default_value = w * .8; e.inputs[3].default_value = glow_[1]; e.inputs[4].default_value = 0; b.inputs['Emission Color'].default_value = hexc(glow_[0]); L.new(e.outputs[0], b.inputs['Emission Strength'])
    return m
def spots(s): return (at(-.82, 0, .55), at(-.72, 0, 1.75), at(-1.5, 0, .9), at(-.1, 0, -1.1)) if s < 0 else (at(.68, 0, .85), at(.25, 0, 2.0), at(1.5, 0, .9), at(.72, 0, -.25))
def fire(s, R):
    C, T, O, F = spots(s); half(s, glass('hot', '#ff8a1e', .5, '#ffc070')); a = molten('mol', ('#a01400', '#ff5200', '#ff9200', '#ffd850'), 2.2, 3.4)
    half(s, a, .62, .24, .06); FC = ('#ffe9a0', '#ffb01e', '#ff4a04', '#a01000'); q = T + Vector((0, 0, -.35)); flame(q, q + Vector((s * .16, 0, 1)), 1.75, .66, FC, 5, .9, 1.2, seed=3, wid=[(0, .25), (.3, .8), (.6, .75), (.85, .4), (1, 0)]); sparks(T, (s * .5, -.2, 1), 60, .5, 2.2, glow('sp', '#ff9a2a', 30), .05, 5, .007)
    chips(R, s, [molten('ember', ('#a01400', '#ff5200', '#ff9200', '#ffd850'), 4, 9), mat('coal', '#1a1210', 0, .6)], 34); light_in(s, '#ff4a0a', 1)
def electric(s, R):
    C, T, O, F = spots(s); half(s, glass('yel', '#f4ec18', .5, '#fff27a')); Y = glow('arc', '#fff04a', 12); Y2 = glow('arc2', '#ffd800', 9); V = (T - F)
    for i in range(7): a = F + Vector((R.gauss(0, .1), R.gauss(0, .15), R.uniform(-.2, .3))); b = C + Vector((R.gauss(0, .38), R.gauss(0, .25), R.uniform(.2, .9))); tube(bolt(R, a, b, .2, 5) + [b], .022 if i < 2 else .01, Y if i < 3 else Y2, smooth=False)
    for i in range(9): a = (O if i % 2 else T) + Vector((R.gauss(0, .12), 0, R.gauss(0, .3))); v = Vector((s * R.uniform(.3, 1.3), R.uniform(-.5, .2), R.uniform(-.7, 1.1) if i % 2 else R.uniform(.3, .9))); tube(bolt(R, a, a + v, .16, 5) + [a + v], R.uniform(.006, .017), Y if i < 5 else Y2, smooth=False, taper=lambda t: 1 - .8 * t)
    ball(.13, glow('w', '#ffec7a', 24), F, sub=3); sparks(T, (s * .4, -.2, .9), 40, .9, 1.8, Y2, .3, 5, .006); chips(R, s, [glass('ych', '#ffcf1a', .5, '#ffe98a'), Y2], 26, .05); light_in(s, '#ffd21a', 1, 1.2)
def ice(s, R):
    C, T, O, F = spots(s); half(s, glass('ic', '#4fb4ff', .26, '#e2f3ff', 1.31, .03, [(2.2, .12, .06), (14, .05, .02)])); I = mat('fr', '#eaf7ff', 0, .22, sss=.35, bump=[(9, .15, .02)]); X = glass('ich', '#6fc4ff', .5, '#eef8ff', 1.31, .05)
    for r, h, dx, dz, lean, k in ((.17, 1.6, 0, 0, 6, 3), (.13, 1.2, .24, .05, 20, 5), (.12, 1.1, -.2, .1, -8, 7), (.09, .8, .1, -.05, 32, 9)): crystal(r, h, r * 1.5, I, F + Vector((s * dx, .05, dz + .1)), (0, s * lean, 0), k)
    for r, h, p, lean, k in ((.16, .85, O, 52, 2), (.11, .62, O + Vector((0, -.1, .28)), 34, 4), (.1, .5, O + Vector((0, -.1, -.3)), 74, 6), (.13, .6, T, 14, 8), (.09, .42, T + Vector((s * .3, -.1, -.05)), 30, 10)): crystal(r, h, r * 1.7, X, p - Vector((s * .12, 0, .08)), (0, s * lean, 0), k)
    chips(R, s, [X, I], 44); light_in(s, '#1f7cff', 1, 1.1)
def flux(s, R):
    C, T, O, F = spots(s); half(s, glass('vio', '#9a4aff', .4, '#e6d0ff')); c1, c2, w = glow('fx', '#b06aff', 12), glow('fx2', '#ff5fd0', 9), glow('fw', '#ffffff', 22); g = grp(C + Vector((0, 0, -.05)), (68, s * 22, 0))
    for i in range(4): tube([(r * cos(t), r * sin(t), .05 * sin(3 * t)) for t, r in [(i * pi / 2 + j * .11, .06 + .0165 * j) for j in range(36)]], .042, [c1, c2, c1, c2][i], parent=g, taper=lambda t: .35 + 1.1 * sin(pi * min(1, t + .1)))
    ball(.13, w, C + Vector((0, 0, -.05)), sub=3); [ball(R.uniform(.008, .026), w if i % 3 else c2, C + Vector((R.gauss(0, .33), R.gauss(0, .3), R.gauss(0, .5))), sub=2) for i in range(44)]
    X = glass('vch', '#9a4aff', .6, '#d9baff'); [tube([O + Vector((s * (.1 + r) - s * .3, .1 * sin(t), r2 * sin(t) + .05)) + Vector((s * r * cos(t), 0, 0)) for t in [k * pi / 24 for k in range(49)]], .013, c1 if j else c2, cyc=False) for j, (r, r2) in enumerate([(.16, .75), (.24, 1.05)])]
    chips(R, s, [X, c1, X, c2], 34, .05); light_in(s, '#7a2aff', 1.1, 1.3)
def core(s, R):
    C, T, O, F = spots(s); half(s, glass('teal', '#14e0b8', .36, '#c8fff2')); G = glow('cg', '#3dffd8', 9); K = mat('ck', '#0c1f22', .8, .3, coat=.5); g = grp(C, (90, 0, s * 8))
    for q in range(-3, 4):
        for r in range(-5, 4):
            x, y = .3 * (q + r / 2), .3 * r * .866; p = C + Vector((x, 0, y)); l = M4.inverted() @ p
            if l.dot(CUT) * s < .2 or abs(l.x) > 1.25 - max(0, l.z - .9) * .7 or l.z > 1.55 or (l.z < .4 and abs(l.x) > 1.2 * (l.z + 2.0) / 2.6): continue
            lathe([(.0, -.09), (.12, -.09), (.12, .09), (0, .09)], G if (q * 7 + r * 3) % 3 else glow('cw', '#eafffa', 9), 6, None, p, (90, 0, 30)); lathe([(.128, -.11), (.158, -.11), (.158, .11), (.128, .11)], K, 6, None, p, (90, 0, 30))
    for i in range(12): p = O + Vector((s * abs(R.gauss(.25, .45)), R.uniform(-.4, .4), R.uniform(-1.1, 1.6))); r = R.uniform(.05, .16); e = (R.uniform(50, 130), R.uniform(-40, 40), R.uniform(-40, 40)); lathe([(0, -.03), (r * .74, -.03), (r * .74, .03), (0, .03)], G, 6, None, p, e); lathe([(r * .8, -.04), (r, -.04), (r, .04), (r * .8, .04)], K, 6, None, p, e)
    chips(R, s, [G, K], 18, .035); light_in(s, '#00c8a0', 1, 1.1)
def toxic(s, R):
    C, T, O, F = spots(s); half(s, glass('tx', '#3fe020', .75, '#caff9a', 1.36, .02, [(1.4, .25, .1)])); S = molten('ooz', ('#0a3a00', '#1f9a08', '#5fe81e', '#d8ff5a'), 1.8, 2.6, dist=2.4); half(s, S, .6, .26, .1); B = mat('bub', '#e8ffd0', 0, .02, 0, 1, 1.12); [ball(R.uniform(.03, .1), B, C + Vector((R.gauss(0, .3), -.42 - R.uniform(0, .25), R.gauss(0, .5))), sub=3) for _ in range(22)]
    Z = mat('goo', '#4fdc14', 0, .06, coat=1, sss=.3, emit='#2fa80a', ek=.5); mb = bpy.data.metaballs.new('mb'); mb.resolution = mb.render_resolution = .035; mb.threshold = .5; o = bpy.data.objects.new('mb', mb); bpy.context.collection.objects.link(o); mb.materials.append(Z)
    def drop(p, r): e = mb.elements.new(); e.co = p; e.radius = r * 1.9
    def edge(t): return T.lerp(O, t) if t < 1 else O + Vector((-s * .35 * (t - 1), 0, -1.0 * (t - 1)))
    for i in range(26): drop(edge(i / 18) + Vector((R.gauss(0, .03), -.32 + R.gauss(0, .08), .03)), R.uniform(.11, .17))
    for t, h in ((.25, .55), (.55, .95), (.85, .7), (1.05, 1.15), (1.3, .5)):
        a = edge(t) + Vector((0, -.5, 0)); n = int(h / .05); [drop(a + Vector((0, -.03, -h * i / n)), .085 - .035 * i / n) for i in range(n)]; drop(a + Vector((0, -.03, -h)), .12); drop(a + Vector((0, -.03, -h - R.uniform(.35, .8))), .07)
    [ball(R.uniform(.03, .13), B if i % 2 else Z, T + Vector((s * R.uniform(-.1, 1.7), R.uniform(-.5, .4), R.uniform(-1.5, 1.0))), sub=3) for i in range(20)]; chips(R, s, [Z], 12, .04); light_in(s, '#2fd010', .9, .9)
def blossom(s, R):
    C, T, O, F = spots(s); half(s, glass('pk', '#ff5fae', .3, '#ffe0f0', 1.25)); Pm = [mat('p' + str(i), c, 0, .45, sss=.4, sheen=.4) for i, c in enumerate(('#ff6fb4', '#ff97ca', '#ffc4e0'))]; Y = mat('st', '#ffd23a', 0, .5, emit='#ffae1a', ek=.6); Gr = mat('gr', '#2f8a3a', 0, .5)
    def flower(p, r, rot, k=0):
        g = grp(p, rot)
        for lay, (n, sc, up) in enumerate(((6, 1, 24), (5, .72, 44), (4, .45, 62))): [petal(r * sc, r * sc * .62, Pm[(lay + k) % 3], .55, .3, 12, 8, g, (0, -up, 360 / n * i + 20 * lay)) for i in range(n)]
        [ball(r * .045, Y, (r * .1 * cos(a), r * .1 * sin(a), r * .28), g, sub=2) for a in [i * pi / 4 for i in range(8)]]
    flower(C + Vector((0, -.05, .0)), .6, (62, 0, s * 12)); flower(T + Vector((s * .12, -.2, -.02)), .34, (42, s * 24, 0), 1); flower(O + Vector((0, -.2, .15)), .42, (58, s * 44, 0), 2); flower(O + Vector((-s * .12, -.35, -.55)), .27, (74, s * 30, 0), 1)
    for i in range(24): petal(R.uniform(.09, .2), R.uniform(.07, .13), Pm[i % 3], .6, .4, 8, 6, None, (0, 0, 0)).matrix_basis = Matrix.LocRotScale(Vector((s * (.6 + abs(R.gauss(.9, .7))), R.uniform(-1.2, .8), R.uniform(-2, 2.6))), Matrix.Rotation(R.uniform(0, 6), 3, Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized()).to_quaternion(), None)
    light_in(s, '#ff3f9a', 1, 1.1)
def water(s, R):
    C, T, O, F = spots(s); half(s, glass('wa', '#1f7aff', .5, '#d6ecff', 1.33, .0, [(1.3, .5, .16), (4, .2, .05)])); half(s, molten('deep', ('#021a5a', '#0a4ad8', '#2f9aff', '#c8f0ff'), 1.5, 1.7, 3, dist=3.5), .6, .28, .1); W_ = glass('dr', '#5fb0ff', .5, '#f2faff', 1.33, .0, None); Fo = mat('foam', '#f4fbff', 0, .4, sss=.4)
    B = mat('bub', '#ffffff', 0, .0, 0, 1, 1.1); [ball(R.uniform(.02, .075), B, C + Vector((R.gauss(0, .3), -.45 - R.uniform(0, .2), R.gauss(-.1, .55))), sub=3) for _ in range(30)]
    mb = bpy.data.metaballs.new('mb'); mb.resolution = mb.render_resolution = .03; mb.threshold = .5; o = bpy.data.objects.new('mb', mb); bpy.context.collection.objects.link(o); mb.materials.append(W_)
    def drop(p, r): e = mb.elements.new(); e.co = p; e.radius = r * 1.9
    for j in range(9):   # a splash off its shoulder
        a = T.lerp(O, j / 8) + Vector((0, R.uniform(-.35, .1), -.02)); v = Vector((s * (.2 + .11 * j), R.uniform(-.25, .1), 1.05 - .08 * j)) * R.uniform(.55, 1.15); n = 15
        for i in range(n): t = i / n; drop(a + v * t + Vector((0, 0, -.55 * t * t)), .12 * (1 - .75 * t))
        e = a + v + Vector((0, 0, -.55)); drop(e, .075); drop(e + v * .22, .05)
    for i in range(20): drop(T.lerp(O, i / 19) + Vector((0, -.2, 0)), .13)
    [ball(R.uniform(.012, .07) , W_ if i % 4 else Fo, Vector((s * (.6 + abs(R.gauss(.8, .6))), R.uniform(-1.2, .5), R.uniform(-1.6, 2.7))), sub=3) for i in range(60)]; light_in(s, '#1464ff', 1.1, 1.2)
def ground(s, R):
    C, T, O, F = spots(s); m = mat('dirt', '#a8743c', 0, .95, bump=[(5, .5, .05), (28, .5, .02)], var=.2); N, L = nodes(m); b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')   # layers of dry earth, cracked
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.1; n.inputs['Detail'].default_value = 7; L.new(tc.outputs['Object'], n.inputs[0]); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .7; L.new(n.outputs[0], a.inputs[0]); L.new(sp.outputs[2], a.inputs[2]); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1.7; mr.inputs[2].default_value = 2.3; L.new(a.outputs[0], mr.inputs[0])
    r = N.new('ShaderNodeValToRGB'); ramp(r, [(0, '#3f2410'), (.2, '#7a4a20'), (.3, '#7a4a20'), (.312, '#d9a562'), (.36, '#d9a562'), (.372, '#5c3617'), (.47, '#6d411c'), (.482, '#b87838'), (.6, '#c78a45'), (.612, '#efcf98'), (.65, '#efcf98'), (.662, '#94602c'), (.78, '#a86f35'), (.792, '#d39a55'), (1, '#e2b06a')]); L.new(mr.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); cracks(m, 1.9, '#1c0e05', .045, .12)
    o = half(s, m, 1, .06, .04); q = o.modifiers.new('s', 'SUBSURF'); q.subdivision_type = 'SIMPLE'; q.levels = q.render_levels = 6; t = bpy.data.textures.new('n', 'CLOUDS'); t.noise_scale = .3; t.noise_depth = 4; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = .1; d.mid_level = .5
    D = [cracks(mat('d' + str(i), c, 0, .95, bump=[(6, .6, .06)], var=.3), 5, '#1c0e05', .05, .05) for i, c in enumerate(('#a8743c', '#7a4c22', '#d9a562'))]
    for i in range(50): rock(R.uniform(.08, .2) if i % 4 == 0 else R.uniform(.015, .06), D[i % 3], i, 12, loc=(s * (.6 + abs(R.gauss(.85, .65))), R.uniform(-1.2, .8), R.uniform(-2.1, 2.5)))
    for k in range(9): rock(R.uniform(.1, .2), D[k % 3], 60 + k, 11, loc=T.lerp(O, k / 8) + Vector((s * R.uniform(.05, .2), R.uniform(-.3, 0), R.uniform(.04, .2))))
    haze((3.0, 2.2, 2.4), (s * 1.9, .6, -.4), '#e0b070', .3, .2, 1.1); light_in(s, '#e8861e', .75, .7, 1.2); light((s * 4, -5, 2.5), C, 1.2, '#fff0d8', 420); light((-s * 1.5, -7, 3), C, 1.4, '#fff4e4', 260)
def rock_(s, R):
    C, T, O, F = spots(s); m = cracks(mat('slate', '#5b6a82', 0, .7, bump=[(3, .6, .07), (12, .5, .03), (40, .35, .01)], var=.25), 1.25, '#ffa81e', .028, .09, ('#ff9c0a', 1.7), .3); o = half(s, m, 1, .06, .05); q = o.modifiers.new('s', 'SUBSURF'); q.subdivision_type = 'SIMPLE'; q.levels = q.render_levels = 6; t = bpy.data.textures.new('n', 'CLOUDS'); t.noise_scale = .5; t.noise_depth = 3; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = .16; d.mid_level = .5
    X = glass('amb', '#ffa414', .55, '#ffd676', 1.45, .02, None); Gl = glow('ag', '#ffae1e', 3.2)   # amber, grown out of the cracks
    def bunch(p, k, n, L_, w, lean, sp_=26, tw=-14):
        ball(w * 1.1, Gl, p - Vector((s * w * .6, 0, 0)), sub=2)
        for j in range(n): f = 1 if j == 0 else R.uniform(.45, .8); a = 0 if j == 0 else R.uniform(-sp_, sp_); crystal(w * (1 if j == 0 else R.uniform(.55, .8)), L_ * f, w * 1.8, X, p + Vector((R.gauss(0, w * .55) * (j > 0), R.gauss(0, w * .5) * (j > 0), 0)), (tw + (0 if j == 0 else R.uniform(-22, 22)), s * (lean + a), 0), k * 9 + j)
    bunch(O + Vector((-s * .22, -.12, .05)), 1, 7, 1.2, .19, 60, 34); bunch(T + Vector((s * .3, -.08, -.16)), 2, 5, .95, .16, 20)
    Sm = [mat('s' + str(i), c, 0, .8, bump=[(6, .6, .06)], var=.2) for i, c in enumerate(('#5d6a7c', '#465160'))]
    for i in range(38): rock(R.uniform(.07, .19) if i % 4 == 0 else R.uniform(.015, .06), Sm[i % 2] if i % 5 else X, i, 12, loc=(s * (.6 + abs(R.gauss(.9, .65))), R.uniform(-1.2, .8), R.uniform(-2.1, 2.5)))
    light_in(s, '#ff9a1e', .8, .8, .8); light((s * 4, -5, 2.5), C, 1.2, '#dfe9ff', 420); light((-s * 1.5, -7, 3), C, 1.4, '#e8efff', 240)
def metal(s, R):
    C, T, O, F = spots(s); S = mat('st', '#cfd9e6', 1, .27, brush=2); D = mat('dk', '#a3afc0', 1, .3, brush=1); E = mat('ed', '#f2f6fb', 1, .09); half(s, S, 1, .045, .05)
    def blade(p, L_, w, lean, tw):   # a dagger: four long faces to a point, a dark collar where it comes out of the steel
        t = w * .42; g = grp(p, (tw, lean, 0)); hull([(x * k, y * k, z) for k, z in ((.8, 0), (1, L_ * .25), (.8, L_ * .68)) for x, y in ((-w, 0), (w, 0), (0, -t), (0, t))] + [(0, 0, L_)], S, g, b=.008); lathe([(0, .1), (w * 1.05, .1), (w * 1.05, .2), (w * .8, .24), (0, .24)], D, 6, g)
    for p, L_, w, l, tw in [(O, 1.2, .2, 60, 24), (O + Vector((-s * .08, -.18, .42)), 1.05, .18, 38, 20), (O + Vector((-s * .06, -.15, -.45)), .95, .17, 84, 24), (T + Vector((s * .32, .05, -.1)), 1.0, .18, 18, 18)]: blade(p - Vector((s * .2, 0, .1)), L_, w, s * l, tw)
    for x, z in ([(-.95, 1.05), (-1.12, .3), (-.42, .05), (-.55, -.6), (-.62, 1.3)] if s < 0 else [(.35, 1.5), (1.0, 1.05), (.35, .35), (1.15, .3), (.72, -.4)]):
        y = -1.21 + .3 * max(0, z - .9) + .2 * max(0, .5 - z) + .42 * max(0, abs(x) - .6); lathe([(0, 0), (.085, 0), (.085, .035), (.06, .06), (0, .068)], D, 24, None, at(x, y, z), (90, 0, 14))
    for i in range(26): slab([jag_(R, 6)], .03, S if i % 2 else D, .006, R.uniform(.04, .13), None, (s * (.6 + abs(R.gauss(.9, .65))), R.uniform(-1.2, .8), R.uniform(-2.1, 2.6)), (R.uniform(-60, 60), R.uniform(-60, 60), R.uniform(-60, 60)), seg=1)
    light_in(s, '#8aa4d8', 1.1, .9, .6); light((s * 6, -5, 1), C, 3, '#ffffff', 700, size2=7); light((-s * 3, -8, 3.5), C, 4, '#dfe9ff', 620, size2=6); light((s * 1.5, -6, -3.5), C, 4, '#a8c0f0', 260, size2=2)
def jag_(R, n): return [(cos(a) * R.uniform(.5, 1.1), sin(a) * R.uniform(.5, 1.1)) for a in [i * 2 * pi / n for i in range(n)]]
def go(el, side):
    s = -1 if side == 'L' else 1; start(9); world('#0a0b10', .35); sweep(mat('paper', '#111116', 0, .9), 40, 14, 20, 4, 7, -2.7); plane((30, 9), mat('mir', '#08080a', 0, .08, coat=1, bump=[(1.4, .05, .02)]), (0, 0, -2.68)); blk = mat('void', '#000000', 0, 1); blk.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0
    for q in (-1, 1):
        if el == 'base' or q != s: half(q, blk)
    if el != 'base': {'rock': rock_}.get(el, globals().get(el))(s, random.Random(8))
    box((.012, 1.2, 2.5), glow('seam', '#ffffff', 7), at(-.68 * .34 + .0, .3, .68), (0, 7 - 18.8, 14), 0); haze((14, 5, 9), (0, 3.4, 1), '#9ab0d8', .05, .4, .35)
    light((-4.5, -4, 5.5), (0, 0, .4), 1, '#ffffff', 420, size2=5); light((5, -3, 4), (0, 0, .4), 1, '#ffffff', 460, size2=6); light((0, 3, 5), (0, 0, .5), 4, '#ffffff', 420, size2=1.2); camera((.3, -11.2, .7), (0, 0, .42), 80, 6, (0, -.4, .3))
    sc = bpy.context.scene; q = float(os.environ.get('Q', '.4')); sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.resolution_percentage = int(100 * q); c = sc.cycles; c.samples = int(os.environ.get('N', '20')); c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.max_bounces = 10; c.transmission_bounces = 10; c.glossy_bounces = 5; c.volume_bounces = 0; c.sample_clamp_indirect = 8; c.caustics_reflective = False
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'; f = f'{OUT}/split-{el}-{side}{os.environ.get("TAG", "")}.exr'; sc.render.filepath = f; t = time.time(); bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(f); w, h = im.size; a = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(a); np.save(f[:-4] + '.npy', a.reshape(h, w, 4)[::-1, :, :3].astype(np.float16)); os.remove(f); print('RENDERED', el, side, round(time.time() - t, 1), 's')
if __name__ == '__main__': go(A[1], A[2])
