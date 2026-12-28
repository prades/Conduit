from lib import *
def conc(n, c='#8d8a82', boards=0, **k):   # poured concrete: the boards it was cast in, its holes, its stains
    m = mat(n, c, 0, .82, bump=[(26, .5, .02), (3.2, .35, .06)], grime=('#4d4a42', .75, 1.1), **k)
    if boards:
        t = m.node_tree; N, L = t.nodes, t.links; b = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (rad(90), 0, 0); L.new(tc.outputs['Object'], mp.inputs[0]); br = N.new('ShaderNodeTexBrick'); br.offset = .37; br.inputs['Scale'].default_value = boards; br.inputs['Brick Width'].default_value = 3.4; br.inputs['Row Height'].default_value = .5; br.inputs['Mortar Size'].default_value = .012; br.inputs['Color1'].default_value = (.35, .35, .35, 1); br.inputs['Color2'].default_value = (.75, .75, .75, 1); br.inputs['Mortar'].default_value = (0, 0, 0, 1); L.new(mp.outputs[0], br.inputs[0])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .8; bp.inputs['Distance'].default_value = .05; L.new(br.outputs[0], bp.inputs['Height']); o = b.inputs['Normal'].links[0].from_socket; L.new(o, bp.inputs['Normal']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m
RY = (90, 0, 0)   # a lathe turned to face the camera
def inside(el, g):   # what powers the place
    if el == 'core': slab(hexa(.5, .3), .3, mat('nut', '#0fa391', .8, .2, coat=.6), .05, 1, g, seg=6); slab(hexa(.535, .47), .15, mat('gold', '#f0b040', 1, .2), .02, 1, g); ball(.27, glow('c', '#5cffe0', 9), (0, 0, 0), g); return '#3cffd8', 130
    if el == 'metal':
        m = mat('gear', '#c9d4ea', 1, .2, brush=3, wear=('#ffffff', .03, 6)); slab(gear(11, .56, .44, .2), .24, m, .025, 1, g, rot=(0, 8, 0)); slab(gear(8, .27, .2, .09), .3, mat('br', '#e0a040', 1, .22), .015, 1, g, (.0, -.12, 0)); slab(gear(9, .3, .23, .1), .2, m, .02, 1, g, (.62, .1, .42), (0, 10, 0)); ball(.1, glow('c', '#a8c8ff', 26), (0, 0, 0), g); return '#8fb4ff', 150
    # (ROCK's own look in the game: blue-grey slate, amber grown through it)
    st = mat('slate', '#5b6b84', 0, .62, bump=[(6, .6, .05), (24, .4, .012)], grime=('#1f2633', .5, 3)); m = mat('amb', '#de9000', 0, .16, .5, 0, 1.5, emit='#ffaa00', ek=.1)
    rock(.6, st, 5, 20, .95, b=.02, parent=g, loc=(0, .06, -.06)); rock(.26, st, 8, 16, 1, b=.012, parent=g, loc=(.46, -.12, -.44)); rock(.2, st, 9, 16, 1, b=.012, parent=g, loc=(-.48, -.1, -.46))
    for x, z, h, r, t in ((.02, .0, .62, .17, 6), (-.24, -.08, .4, .12, -32), (.27, -.04, .44, .13, 36), (-.06, -.3, .26, .1, -8), (.2, -.34, .2, .08, 28)):
        o = grp((x, -.42, z), (18, t, 0)); o.parent = g; lathe([(0, -.2), (r, -.2), (r * .94, h * .55), (0, h)], m, 6, o)
    return '#ffa02a', 14
def scene(el):
    start(5); world('#8fa3b0', .16); C = conc('wall', '#96928a', 1.0); S = mat('st', '#a9b0b6', 1, .28, brush=2, grime=('#3a2a18', .5, 2.4), wear=('#e8eef2', .04, 5)); E = mat('enamel', '#7f8f2c', 0, .3, coat=.6, wear=('#6b6e70', .05, 5), grime=('#2c2a10', .6, 1.6)); Y = mat('must', '#d9a21b', 0, .32, coat=.5, wear=('#6b6e70', .04, 6)); X, Z = -.38, .12
    circ = lambda r, n=96, s=1: [(r * cos(s * 2 * pi * i / n), r * sin(s * 2 * pi * i / n)) for i in range(n)]
    slab([[(-9, -9), (9, -9), (9, 9), (-9, 9)], circ(2.2, 96, -1)], 1.5, C, .05, 1, None, (X, .75, Z), seg=3)
    for x, z in ((-2.55, 2.55), (2.5, 2.7), (-2.6, -2.3), (2.75, -2.5)): lathe([(0, .02), (.07, .02), (.085, .0), (.1, .0)], mat('hole', '#1a1916', 0, .9), 24, None, (x, -.012, z), RY)
    lathe([(2.24, -1.5), (1.93, -1.5), (1.93, .0), (1.97, .1), (2.06, .1), (2.08, .16), (2.4, .16), (2.44, .12), (2.44, -.05)], S, 160, None, (X, 0, Z), RY)
    for i in range(20): a = i * pi / 10 + .08; lathe([(0, .1), (.062, .1), (.075, .085), (.075, 0)], S, 6, None, (X + 2.245 * cos(a), -.15, Z + 2.245 * sin(a)), RY)
    # the door, swung open on its hinge
    h = grp((X + 2.62, -.42, Z), (0, 0, 112)); d = grp((-2.62, 0, 0)); d.parent = h
    lathe([(0, .5), (1.5, .5), (1.56, .46), (1.62, .3), (1.84, .3), (1.9, .24), (1.9, -.1), (2.2, -.1), (2.24, -.14), (2.24, -.44), (2.2, -.48), (0, -.48)], E, 160, d, (0, 0, 0), (-90, 0, 0)); lathe([(1.86, .2), (1.93, .2), (1.93, -.05), (1.86, -.05)], S, 160, d, (0, 0, 0), (-90, 0, 0))
    for i in range(8): a = i * pi / 4 + pi / 8; box((.34, .2, .3), S, (1.86 * cos(a), .1, 1.86 * sin(a)), (0, -math.degrees(a), 0), .04, d)
    w = grp((0, .62, 0)); w.parent = d; lathe([(.62 + .06 * cos(a), .06 * sin(a)) for a in [i * pi / 8 for i in range(17)]], Y, 72, w, (0, .16, 0), RY, crease=False); [box((1.2, .07, .09), Y, (0, .14, 0), (0, k * 60, 0), .03, w) for k in range(3)]; lathe([(0, .3), (.15, .3), (.18, .26), (.18, -.2), (0, -.2)], S, 48, w, (0, 0, 0), (-90, 0, 0))
    for z in (-1.05, 1.05): box((.5, .62, .42), S, (X + 2.56, -.2, Z + z), b=.05); lathe([(0, -.32), (.15, -.32), (.15, .32), (0, .32)], S, 40, None, (X + 2.66, -.48, Z + z))
    # inside: a vault of ribs, a rug, shelves of tins, a lamp, a round chair
    V = conc('vault', '#b7a68a', 0); fl = -1.62; plane((9, 12), conc('fl', '#8a7a62'), (0, 6.4, fl)); [slab(arch(3.3, 2.75, 3.2), .5, V, .06, 1, None, (X, 2.4 + i * 1.35, .1)) for i in range(4)]; slab(arch(3.4, 3.05, 3.2), 7, V, .02, 1, None, (X, 5, .1)); plane((8, 9), mat('back', '#c8641e', 0, .6, bump=[(20, .1, .01)]), (X, 7.0, 1), (90, 0, 0)); [slab(arch(r, r - .3, 3.0), .05, mat('sup%d' % k, c, 0, .5), .01, 1, None, (X, 6.95 - .02 * k, -.4)) for k, (r, c) in enumerate(((2.3, '#5a2412'), (1.95, '#e8a02a'), (1.6, '#f3e2bd')))]
    p = grid(4.6, 4.2, 40, 40, mat('rb', '#c97a16', 0, .9), lambda x, y: .03 * noise.noise(Vector((x * 2, y * 2, 0)))); p.location = (X, 3.4, fl + .05); shag(p, mat('rug', '#e9962a', 0, .7, sheen=.4), 5000, .2, .012, 7, .07, clump=.4)
    wd = mat('wd', '#6a3517', 0, .4, coat=.3, bump=[(4, .1, .02)], var=.4); q = random.Random(3); tn = [mat('t%d' % i, c, 0, .35, coat=.3) for i, c in enumerate(['#c93a1a', '#f0c23a', '#2f7d74', '#f3e6c8', '#d9771e'])]
    for z in (-.55, .22, .98):
        box((1.25, .5, .07), wd, (X - 1.62, 4.0, z), b=.01)
        for i in range(5): r = q.uniform(.095, .125); hh = q.uniform(.27, .4); c = tn[q.randrange(5)]; lathe([(0, 0), (r, 0), (r, .04)], S, 24, None, (X - 2.08 + i * .245, 3.86, z + .035)); lathe([(r, .04), (r, hh)], c, 24, None, (X - 2.08 + i * .245, 3.86, z + .035)); lathe([(r, hh), (r, hh + .03), (r * .9, hh + .01), (0, hh + .01)], S, 24, None, (X - 2.08 + i * .245, 3.86, z + .035))
    tube([(X + 1.12, 3.6, 3), (X + 1.12, 3.6, 1.5)], .015, S, smooth=False); ball(.3, glow('lamp', '#ffbe62', 3), (X + 1.12, 3.6, 1.28)); lamp((X + 1.12, 3.2, 1.2), '#ffae4a', 90, .3)
    c = grp((X + 1.4, 3.3, -.82), (0, 0, 28)); O = mat('chair', '#f4ead2', 0, .18, coat=.9); lathe([(0, -.72)] + [(.72 * sin(a), -.72 * cos(a)) for a in [i * pi / 40 for i in range(1, 27)]] + [(.6 * sin(a), -.62 * cos(a)) for a in [i * pi / 40 for i in range(26, 0, -1)]] + [(0, -.62)], O, 64, c, (0, 0, 0), (62, 0, 0), crease=False); ball(.55, mat('cush', '#e0561a', 0, .8, sheen=.5, bump=[(30, .2, .01)]), (0, .06, -.02), c, 5, (1, .75, .95)); lathe([(0, -.85), (.4, -.85), (.4, -.8), (.07, -.74), (.07, -.6), (0, -.6)], S, 48, c)
    # the power: a drum, a glass, the element in it, pipes away
    g = grp((X, 1.95, -.05), (0, 0, 0), (1.32, 1.32, 1.12)); lathe([(0, -1.62), (.98, -1.62), (1.0, -1.58), (1.0, -1.32), (.86, -1.24), (.86, -.86), (.92, -.82), (.92, -.68), (.8, -.62), (0, -.62)], E, 128, g); lathe([(.93, -.8), (.95, -.8), (.95, -.7), (.93, -.7)], S, 128, g); lathe([(.0, 1.2), (.0, .92), (.6, .92), (.66, .86), (.66, .74), (.55, .7), (0, .7)][::-1], S, 96, g); [tube([(.72 * cos(a), .72 * sin(a), -.66), (.8 * cos(a), .8 * sin(a), .02), (.6 * cos(a), .6 * sin(a), .78)], .035, S, g) for a in [i * pi / 3 + .26 for i in range(6)]]
    gl = mat('glass', '#ffffff', 0, .02, 0, 1, 1.05); lathe([(.62, -.62), (.74, -.35), (.76, 0), (.7, .4), (.56, .72)], gl, 96, g, crease=False)
    for s in (-1, 1): lathe([(0, .0), (.19, .0), (.21, .03), (.21, .09), (.17, .1), (.165, .07), (0, .07)], S, 48, g, (.36 * s, -.82, -1.05), RY); lathe([(0, .073), (.16, .073)], mat('dial', '#f6eed6', 0, .4), 48, g, (.36 * s, -.82, -1.05), RY); box((.015, .012, .13), mat('nd', '#d0200a', 0, .4), (.36 * s + .03 * s, -.9, -1.02), (0, 38 * s, 0), 0, g)
    tube([(0, 0, 1.1), (0, 0, 1.7), (0, .5, 2.3), (0, 2.4, 2.35)], .16, Y, g); tube([(-.7, .2, -1.1), (-1.5, .3, -1.1), (-1.9, .6, -1.0), (-1.95, 1.4, .2), (-1.95, 1.5, 3)], .1, Y, g)
    e = grp((0, 0, .02)); e.parent = g; col, k = inside(el, e); lamp((X, .75, .05), col, k * .22, .5); lamp((X, 2.3, .4), col, k * .3, .3)
    light((-5, -7, 5), (0, 0, 0), 2.5, '#dfeaf4', 900, size2=2.5); light((5, -5, 1), (2, 0, 0), 2, '#ffdcb0', 380, size2=4); light((X, 3.2, 2.6), (X, 3.2, -1), 2, '#ffb45a', 260); light((X - .2, .9, 1.7), (X, 4, -.6), 1.6, '#ffc87a', 120)
    camera((-.2, -10.5, .3), (.12, 0, .08), 63, 5.6, (X, 1.4, 0)); shoot('motherwall-' + el, 160, exposure=.3, bloom=(.92, .22), film='Khronos PBR Neutral')
scene(sys.argv[1])
