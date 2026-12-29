from lib import *
def comb(col, lit, R=.62):   # a window of honeycomb, lit from behind
    wax = mat('wax', '#e8a93a', 0, .35, sss=.4, coat=.3, bump=[(6, .15, .03)]); br = mat('brass', '#d9992e', 1, .25); w = R * sqrt3; q = random.Random(2)
    for j in range(-5, 6):
        for i in range(-4, 5):
            x = (i + (j & 1) / 2) * w; z = j * R * 1.5; slab(hexa(R * .985, R * .86), .5, wax, .035, 1, None, (x, 3, z), seg=3)
            k = lit * q.choice([.25, .5, .8, 1.1, 1.5]); m = mat('c', col[q.randrange(len(col))], 0, .12, coat=1, emit=col[q.randrange(len(col))], ek=k, bump=[(3, .1, .05)]); o = slab(hexa(R * .9), .1, m, .03, 1, None, (x, 3.05 + q.uniform(-.06, .06), z), seg=2)
sqrt3 = math.sqrt(3)
def scene(el):
    start(8); world('#1a1206', .25); col, lit, key = {'toxic': (['#e88a10', '#ffb01e', '#c96a06', '#7fbf1a', '#f2a512'], .55, '#8dff2a'), 'blossom': (['#e88a10', '#ffb01e', '#e0406a', '#f26a9a', '#ffc24a', '#c93a2a'], .5, '#ff8ac0'), 'water': (['#e88a10', '#ffb01e', '#d97c08', '#f2a512', '#ffc24a', '#2f9cf0', '#c96a06'], .42, '#7ac8ff')}[el]; comb(col, lit)
    # moss
    if el != 'water' or 1: p = grid(11, 8, 90, 66, mat('soil', '#23300c', 0, .9), lambda x, y: .28 * noise.noise(Vector((x * .7, y * .7, 3))) + .1 * noise.noise(Vector((x * 2.2, y * 2.2, 3)))); p.location = (0, -.6, -2.5 - (.5 if el == 'water' else 0)); shag(p, mat('moss', '#4f8a1e', 0, .6, sss=0, sheen=.4), 9000, .26, .009, 8, .09, clump=.2)
    # the mushroom: cap, warts, gills, stem, ring, and what drips off it
    cap = mat('cap', '#46c81a', 0, .16, coat=1, sss=.25, bump=[(4, .06, .03)], var=.25); st = mat('stem', '#f3eed2', 0, .45, sss=.5, bump=[(9, .2, .02)]); wart = mat('wart', '#f8f4d8', 0, .5, sss=.5, bump=[(12, .4, .03)]); gill = mat('gill', '#f6efc8', 0, .5, sss=.4)
    def shroom(loc, rot, s, seed):
        g = grp(loc, rot, s); q = random.Random(seed); P = [(0, 1.28)] + [(1.72 * sin(a) ** .92, 1.28 * cos(a) ** .85 if cos(a) > 0 else 0) for a in [i * pi / 2 / 28 for i in range(1, 28)]] + [(1.74, -.02), (1.7, -.12), (1.6, -.14), (.3, .22), (0, .22)]
        lathe(P[::-1], cap, 128, g, (0, 0, 1.3), crease=False)
        for i in range(84): a = i * 2 * pi / 84; o = obj('gill', bpy.data.meshes.new('g'), gill, False, g); o.data.from_pydata([(.32 * cos(a), .32 * sin(a), 1.5), (1.62 * cos(a), 1.62 * sin(a), 1.17), (1.5 * cos(a), 1.5 * sin(a), 1.06), (.34 * cos(a), .34 * sin(a), 1.2)], [], [(0, 1, 2, 3)]); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .018
        lathe([(0, -1.9), (.52, -1.9), (.6, -1.6), (.5, -1.1), (.38, -.3), (.34, .6), (.36, 1.5), (0, 1.5)], st, 64, g, crease=False); lathe([(.36, .72), (.7, .5), (.78, .42), (.72, .44), (.36, .66)], st, 64, g, crease=False)
        for i in range(34):
            a = q.uniform(0, 2 * pi); b = q.uniform(.12, 1.32); x = 1.72 * sin(b) ** .92; z = 1.28 * cos(b) ** .85; r = q.uniform(.07, .19) * (1.1 - b * .35); n = Vector((x * cos(a) / 1.72 ** 2, x * sin(a) / 1.72 ** 2, z / 1.28 ** 2)).normalized(); o = rock(r, wart, i, 16, 1, b=r * .3, parent=g, loc=(x * cos(a), x * sin(a), z + 1.3)); o.rotation_euler = n.to_track_quat('Z', 'X').to_euler(); o.scale = (1, 1, .55)
        goo = mat('goo', '#b8ff3a', 0, .04, 0, .85, 1.42, emit='#6ad60a', ek=.55)
        for i in range(17):
            a = i * 2 * pi / 17 + q.uniform(-.1, .1); L = q.choice([.12, .2, .35, .55, .8]) ; r = q.uniform(.05, .085); x, y = 1.7 * cos(a), 1.7 * sin(a); o = lathe([(0, -L - r * 1.5)] + [(r * 1.35 * sin(t), -L - r * 1.35 * cos(t) * 1.1) for t in [k * pi / 16 for k in range(1, 12)]] + [(r * .55, -L * .55), (r * .8, -.1), (r * 1.7, .06), (0, .12)], goo, 24, g, (x, y, 1.26), crease=False)
        return g
    if el == 'toxic': shroom((.0, -.1, -.52), (4, -4, 0), .98, 1); shroom((-1.75, .55, -1.62), (0, -14, 30), .42, 2); shroom((1.85, -.6, -1.9), (0, 12, 70), .33, 3)
    def honey(P, r=.05, c='#ffa81a'): H = honey.m; [lathe([(0, -L - r * 1.4)] + [(r * 1.3 * sin(t), -L - r * 1.3 * cos(t)) for t in [k * pi / 14 for k in range(1, 10)]] + [(r * .5, -L * .5), (r * .8, -.08), (r * 1.6, .05), (0, .1)], H, 24, None, p, crease=False) for p, L in P]
    honey.m = mat('hon', '#ffb52a', 0, .04, 0, .85, 1.45, emit='#ff8a00', ek=.35)
    def bloom_(loc, rot, s, pal, seed=1, n=9):
        g = grp(loc, rot, s); q = random.Random(seed)
        def pm(k, c, c2):   # a petal's colour runs from its heart to its edge, with veins
            m = mat('pt%s' % k, c, 0, .38, sss=.35, coat=.25, sheen=.3); t = m.node_tree; N, L = t.nodes, t.links; b = next(x for x in N if x.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0]); r = N.new('ShaderNodeValToRGB'); ramp(r, [(.05, c2), (.5, c), (1, pal[2])]); L.new(sp.outputs[1], r.inputs[0]); w = N.new('ShaderNodeTexWave'); w.bands_direction = 'X'; w.inputs['Scale'].default_value = 5; w.inputs['Distortion'].default_value = 1.2; L.new(tc.outputs['Object'], w.inputs[0]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .75; mr.inputs[4].default_value = .3; L.new(w.outputs[1], mr.inputs[0]); L.new(mr.outputs[0], x.inputs[0]); L.new(r.outputs[0], x.inputs[6]); x.inputs[7].default_value = hexc(c2); L.new(x.outputs[2], b.inputs['Base Color']); return m
        A, B = pm(1, pal[0], pal[3]), pm(2, pal[1], pal[3])
        for ring, (ln, wd, tilt, m) in enumerate([(1.95, .62, 8, A), (1.6, .54, 24, B), (1.0, .34, 34, A)]): 
            for i in range(n): petal(ln * q.uniform(.94, 1.05), wd, m, .5 + ring * .1, .28, parent=g, rot=(tilt + q.uniform(-4, 4), q.uniform(-7, 7), 360 / n * (i + ring * .5) + q.uniform(-3, 3)))
        G = mat('sta', '#ffc21a', 0, .4, sss=.3); D_ = mat('sta2', '#d9760a', 0, .5); ball(.36, D_, (0, 0, .12), g, 4, (1, 1, .6)); [ball(.034, G, (r_ * cos(a), r_ * sin(a), .33 - r_ * r_ * 1.3 + q.uniform(0, .07)), g, 2) for k in range(150) for a, r_ in [(k * 2.39996, .41 * math.sqrt(k / 150))]]
        for i in range(26): a = i * 2.39996; r_ = q.uniform(.34, .5); tube([(.25 * cos(a), .25 * sin(a), .2), (r_ * cos(a), r_ * sin(a), .42), (r_ * 1.25 * cos(a), r_ * 1.25 * sin(a), .56)], .012, G, g); ball(.035, D_, (r_ * 1.25 * cos(a), r_ * 1.25 * sin(a), .57), g, 2)
        return g
    lf = mat('leaf', '#2f7a24', 0, .35, coat=.4, sss=.2, bump=[(5, .2, .03)])
    if el == 'blossom':
        P_ = ('#ff4a9c', '#ff7ab8', '#ffd6e8', '#e0207a'); g = bloom_((0, -.1, .42), (72, 0, 8), 1.06, P_); tube([(0, .1, .3), (.05, .35, -.6), (-.1, .3, -1.6), (0, .2, -2.6)], .09, lf); [petal(1.5, .4, lf, .7, .3, rot=r_).__setattr__('location', l_) for l_, r_ in (((.1, .2, -2.0), (40, 0, -62)), ((-.1, .2, -1.9), (36, 0, 66)))]
        bloom_((-2.0, .3, -1.65), (52, 0, 30), .36, ('#fff2d8', '#fff8ea', '#ffffff', '#ffb52a'), 3); bloom_((2.0, -.7, -1.75), (46, 0, -20), .4, ('#ff9a3a', '#ffb45a', '#ffd89a', '#d0400a'), 5); honey([((-1.05, -1.0, -.72), .5), ((-.42, -1.15, -1.02), .8), ((.36, -1.15, -1.05), .4), ((1.02, -1.0, -.7), .65), ((1.55, -.7, -.1), .35)], .06)
    if el == 'water':   # one drop, about to fall in
        W_ = mat('wat', '#eaf7ff', 0, .0, 0, 1, 1.33); t = W_.node_tree; a = t.nodes.new('ShaderNodeVolumeAbsorption'); a.inputs[0].default_value = hexc('#4fd0ff'); a.inputs[1].default_value = .7; t.links.new(a.outputs[0], next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Volume'])
        R0 = 1.3; prof = [(0, -R0)] + [(R0 * sin(t_), -R0 * cos(t_)) for t_ in [k * pi / 48 for k in range(1, 29)]]; r1, z1 = prof[-1]; prof += [(r1 * (1 - u) ** 1.35 * (1 + .18 * u), z1 + (3.35 - z1) * u ** .92 * .78) for u in [k / 26 for k in range(1, 26)]] + [(0, z1 + (3.35 - z1) * .78)]; lathe(prof, W_, 128, None, (0, -.2, .05), crease=False)
        k_ = petal(3.4, .95, lf, .9, .35, rot=(0, 0, 100)); k_.location = (2.9, .1, 2.62); k_.rotation_euler = (rad(-8), rad(6), rad(96))
        pw = mat('pool', '#1f7ae0', 0, .02, coat=1, trans=.35, ior=1.33); f_ = lambda x, y: .11 * cos(math.hypot(x, y) * 7.5) * math.exp(-math.hypot(x, y) * .75); grid(6.4, 4.4, 200, 140, pw, f_, (0, -.3, -2.02)); w_ = mat('wx', '#f0ad3a', 0, .3, sss=.4, coat=.4); [ball(.1 * random.uniform(.5, 1), W_, (random.uniform(-2.4, 2.4), random.uniform(-1.6, .6), random.uniform(-1.8, 1.8)), sub=4) for _ in range(16)]; light((0, 1.5, 3.6), (0, 2.9, .4), 3, '#8accff', 200, size2=1)
    # spores
    q = random.Random(9); sp = glow('sp', {'toxic': '#d8ff6a', 'blossom': '#ffd0e4', 'water': '#c8ecff'}[el], 9); [ball(q.uniform(.008, .026), sp, (q.uniform(-3, 3), q.uniform(-3, 2), q.uniform(-2, 3.2)), sub=2) for _ in range(90)]
    haze((12, 5, 10), (0, 1.2, 1), '#ffd98a', .02, .5, .3)
    light((-4.5, -5, 5), (0, 0, .5), 1.4, '#fff2d2', 380 if el == 'toxic' else 640, size2=3); light((1.5, -8, 1), (0, 0, .5), 4, '#ffffff', 0.1 if el == 'toxic' else 260); light((4.5, 1, 3), (0, 0, .5), 1.4, key, 260, size2=4); light((-3.5, 2, 2.5), (0, 0, 1), 1, '#ffc040', 300, size2=4); light((0, -5, -1.6), (0, 0, .8), 3, key, 60, size2=1); lamp((0, 1.7, .4), '#12b4f0' if el == 'water' else '#ffb52a', 36 if el == 'water' else 90, .8)
    camera((.1, -11, -.35), (0, 0, .12), 64, 3.4, (0, -1.2, .6)); shoot('honeybane-' + el, 160, exposure=.1, bloom=(.9, .3), film='Khronos PBR Neutral')
scene(sys.argv[1])
