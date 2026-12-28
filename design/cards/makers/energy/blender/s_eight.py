from lib import *
C = {'fire': ('#ffb02a', '#ff5a1a'), 'electric': ('#fff04a', '#8a4bff'), 'ice': ('#d8f4ff', '#3aa2ff'), 'flux': ('#d8a0ff', '#8a35ff'), 'core': ('#8affe4', '#12c8a8'), 'toxic': ('#c8ff5a', '#4ac81a'), 'blossom': ('#ffd0ea', '#ff4fa4'), 'water': ('#a8e4ff', '#1f7aff'), 'ground': ('#ffe0a8', '#b97a3a'), 'rock': ('#ffd07a', '#e0760a'), 'metal': ('#ffffff', '#8fa8d8'), 'none': ('#ffffff', '#c8ccd8')}
def scene(el):
    start(10); a, b = C[el]; world('#ffd9a0', .3)
    # a stall's red paper, and paper fans, red and gold
    sweep(mat('paper', '#c40d16', 0, .55, bump=[(60, .1, .004)]), 40, 14, 22, 3, 5.2, -2.62)
    def fan(R, r0, n, c1, c2, loc, rot, dp=.2):
        V, Fc, me = [], [], bpy.data.meshes.new('fan')
        for i in range(2 * n): t = i * pi / n; q = dp if i % 2 else -dp; V += [(r0 * cos(t), q * .35, r0 * sin(t)), (R * (1 if i % 2 == 0 else .965) * cos(t), q, R * (1 if i % 2 == 0 else .965) * sin(t))]
        for i in range(2 * n): a_ = 2 * i; b_ = (2 * i + 2) % (4 * n); Fc.append((a_, a_ + 1, b_ + 1, b_))
        me.from_pydata(V, [], Fc); o = obj('fan', me, None, False); me.materials.append(mat('f1', c1, 0, .5, coat=.15)); me.materials.append(mat('f2', c2, 0, .42, coat=.25)); me.polygons.foreach_set('material_index', [(i // 2) % 2 for i in range(2 * n)]); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .012; place(o, loc, rot); return o
    fan(3.0, .5, 40, '#ffc31a', '#e3141c', (0, 3.1, .55), (0, 3, 0), .24); fan(1.05, .16, 24, '#fff3d0', '#e3141c', (-2.15, 1.9, 2.2), (0, 9, 6), .1); fan(.8, .13, 20, '#ffd21a', '#ffffff', (2.35, 1.7, -.5), (0, 0, -10), .08)
    # the big one: a paper tube in its label, ends in gold foil, a fuse
    L = mat('label', '#ffffff', 0, .3, coat=.35, img=HERE + '/tex/eight-%s.png' % el, bump=[(40, .06, .004)]); G = mat('gold', '#f4b63a', 1, .22, bump=[(9, .3, .02)]); R = mat('red', '#c8101a', 0, .4, coat=.3); fu = mat('fuse', '#3d8a3a', 0, .8, bump=[(50, .8, .02)])
    k = grp((-.1, .1, -.42), (0, -7, 0)); o = lathe([(1.45, -1.62), (1.45, 1.62)], L, 128, k); o.rotation_euler = (0, 0, rad(-90 - 60)); lathe([(1.45, 1.6), (1.5, 1.62), (1.52, 1.68), (1.5, 1.76), (1.4, 1.8), (1.2, 1.76), (.2, 1.72), (.16, 1.78), (0, 1.78)], G, 128, k); lathe([(1.2, -1.75), (1.5, -1.75), (1.53, -1.68), (1.47, -1.6)], G, 128, k)
    tip = Vector((.62, -.55, 3.0)); tube([(0, 0, 1.7), (0, 0, 2.05), (.18, -.1, 2.35), (.05, -.3, 2.6), (.35, -.45, 2.72), (.56, -.52, 2.86), tuple(tip)], .055, fu, k); bpy.context.view_layer.update(); T = k.matrix_world @ tip
    ball(.07, glow('hot', '#ffffff', 60), T, sub=3); s = glow('s', a, 26); s2 = glow('s2', b, 20); sparks(T, (0, -.1, .25), 170, 1.0, 1.15, s, .25, 5, .0075); sparks(T, (0, -.1, .3), 70, .9, 1.7, s2, .3, 6, .009); lamp(T + Vector((0, -.2, 0)), a, 110, .15)
    # little crackers on a plaited string, and confetti
    for i, (x, y, z, r1, r2) in enumerate([(-1.75, -1.3, -2.2, 82, 24), (-1.15, -1.75, -2.2, 84, -30), (1.25, -1.6, -2.2, 84, 38), (1.95, -1.05, -2.15, 80, -12), (.5, -2.05, -2.25, 86, 78), (2.05, -.6, -1.75, 60, 60), (-2.15, -.7, -1.9, 66, -50)]): q = lathe([(0, -.42), (.17, -.42), (.17, .42), (0, .42)], mat('c%d' % i, random.choice(['#d8121c', '#d8121c', '#ffd21a', b]), 0, .38, coat=.3), 40, None, (x, y, z), (r1, 0, r2)); lathe([(.171, .27), (.176, .28), (.176, .36), (.171, .37)], G, 40, q); lathe([(.171, -.37), (.176, -.36), (.176, -.28), (.171, -.27)], G, 40, q); tube([(0, 0, .42), (0, .02, .56), (.06, .05, .68), (.02, .08, .82)], .022, fu, q)
    cf = [mat('cf%d' % i, c, 0, .4, coat=.3) for i, c in enumerate([a, b, '#ffe11f', '#ffffff', '#e3141c'])]; Q = random.Random(5); [box((.12, .07, .004), Q.choice(cf), (Q.uniform(-2.7, 2.7), Q.uniform(-2.4, 1.4), Q.uniform(-1.8, 3.2)), (Q.uniform(0, 360), Q.uniform(0, 360), Q.uniform(0, 360)), 0) for _ in range(46)]
    light((-4.5, -6, 5), (0, 0, 0), 1.6, '#fff4e0', 620, size2=2.6); light((5, -4, 2), (0, 0, 0), 1.2, '#ffe0b0', 300, size2=5); light((0, .4, 6.5), (0, 3, 0), 4, '#ffd08a', 200, size2=1); light((-4, 1.5, 4), (0, 3.4, 1.0), 1.2, '#fff0d0', 420)
    camera((.35, -11.2, .9), (.05, 0, .3), 64, 5, (0, -1.3, -.2)); shoot('double8-' + el, 144, exposure=.1, bloom=(.93, .22), film='Khronos PBR Neutral')
scene(sys.argv[1])
