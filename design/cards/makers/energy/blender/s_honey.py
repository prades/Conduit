from lib import *
def comb(col, lit, R=.62):   # a window of honeycomb, lit from behind
    wax = mat('wax', '#e8a93a', 0, .35, sss=.4, coat=.3, bump=[(6, .15, .03)]); br = mat('brass', '#d9992e', 1, .25); w = R * sqrt3; q = random.Random(2)
    for j in range(-5, 6):
        for i in range(-4, 5):
            x = (i + (j & 1) / 2) * w; z = j * R * 1.5; slab(hexa(R * .985, R * .86), .5, wax, .035, 1, None, (x, 3, z), seg=3)
            k = lit * q.choice([.25, .5, .8, 1.1, 1.5]); m = mat('c', col[q.randrange(len(col))], 0, .12, coat=1, emit=col[q.randrange(len(col))], ek=k, bump=[(3, .1, .05)]); o = slab(hexa(R * .9), .1, m, .03, 1, None, (x, 3.05 + q.uniform(-.06, .06), z), seg=2)
sqrt3 = math.sqrt(3)
def scene(el):
    start(8); world('#1a1206', .25); col, lit, key = {'toxic': (['#e88a10', '#ffb01e', '#c96a06', '#7fbf1a', '#f2a512'], .55, '#8dff2a')}[el]; comb(col, lit)
    # moss
    p = grid(11, 8, 90, 66, mat('soil', '#23300c', 0, .9), lambda x, y: .28 * noise.noise(Vector((x * .7, y * .7, 3))) + .1 * noise.noise(Vector((x * 2.2, y * 2.2, 3)))); p.location = (0, -.6, -2.5); shag(p, mat('moss', '#4f8a1e', 0, .6, sss=0, sheen=.4), 9000, .26, .009, 8, .09, clump=.2)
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
    shroom((.0, -.1, -.52), (4, -4, 0), .98, 1); shroom((-1.75, .55, -1.62), (0, -14, 30), .42, 2); shroom((1.85, -.6, -1.9), (0, 12, 70), .33, 3)
    # spores
    q = random.Random(9); sp = glow('sp', '#d8ff6a', 9); [ball(q.uniform(.008, .026), sp, (q.uniform(-3, 3), q.uniform(-3, 2), q.uniform(-2, 3.2)), sub=2) for _ in range(90)]
    haze((12, 5, 10), (0, 1.2, 1), '#ffd98a', .02, .5, .3)
    light((-4.5, -5, 5), (0, 0, .5), 1.4, '#fff2d2', 380, size2=3); light((4.5, 1, 3), (0, 0, .5), 1.4, key, 260, size2=4); light((-3.5, 2, 2.5), (0, 0, 1), 1, '#ffc040', 300, size2=4); light((0, -5, -1.6), (0, 0, .8), 3, key, 60, size2=1); lamp((0, 1.7, .4), '#ffb52a', 90, .8)
    camera((.1, -11, -.35), (0, 0, .12), 64, 3.4, (0, -1.2, .6)); shoot('honeybane-' + el, 160, exposure=.1, bloom=(.9, .3), film='Khronos PBR Neutral')
scene(sys.argv[1])
