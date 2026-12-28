from lib import *
def steel(c='#b9bec6', r=.24, br=0, **k): return mat('steel', c, 1, r, brush=br, **k)
def stage(el):
    start(4); c = {'fire': ('#ff5a10', '#ff8a2a'), 'rock': ('#ff9a24', '#ffc46a'), 'metal': ('#3d6cff', '#8fb4ff')}[el]
    world('#0a0503', .6); sweep(mat('paper', '#2a0f06', 0, .6, bump=[(2.2, .3, .08), (30, .08, .01)]), 40, 14, 20, 5, 6, -6); return c
def fire():
    c = stage('fire'); O = mat('paint', '#e8480c', 0, .3, coat=.8, img=HERE + '/tex/grudge.png', wear=('#8e9299', .05, 7), grime=('#2a0f04', .55, 2.2)); S = steel('#c9ced6', .2, 3, grime=('#5b2c10', .35, 3)); B = mat('brass', '#d79a3a', 1, .24, grime=('#4a2608', .6, 4), rvar=.1); R = mat('rubber', '#141416', 0, .62, bump=[(60, .25, .01)]); K = mat('black', '#0d0d10', 0, .3, coat=.5); C = steel('#e9edf2', .08)
    g = grp((-1.2, 0, -1.0), (0, 9, -4), .9)
    lathe([(0, -3.4), (.98, -3.4), (1.0, -3.36), (1.0, 1.02), (.985, 1.2), (.93, 1.38), (.82, 1.54), (.66, 1.66), (.5, 1.72), (.5, 1.78), (0, 1.78)], O, 128, g, crease=False)
    lathe([(0, 1.74), (.52, 1.74), (.54, 1.76), (.54, 1.86), (.5, 1.9), (.44, 1.9), (.44, 1.98), (.47, 2.0), (.47, 2.1), (.4, 2.14), (0, 2.14)], C, 96, g)
    # the head: a cast body, a knurled valve, a trigger
    h = grp((0, 0, 2.1), (0, 0, 0)); h.parent = g; lathe([(0, 0), (.36, 0), (.36, .12), (.3, .16), (.3, .5), (.34, .54), (.34, .72), (.2, .82), (0, .84)], B, 64, h)
    kn = lathe([(0, 0), (.27, 0), (.3, .03), (.3, .34), (.27, .37), (0, .37)], K, 64, h, (-.62, 0, .34), (0, -90, 0)); [box((.05, .055, .3), K, (.3 * cos(a) , .3 * sin(a), .185), (0, 0, math.degrees(a)), .012, kn) for a in [i * pi / 9 for i in range(18)]]; lathe([(0, 0), (.11, 0), (.11, .4), (0, .4)], B, 32, h, (-.26, 0, .34), (0, -90, 0))
    d = Vector((.86, -.62, .26)).normalized(); A = Vector((0, 0, .62)); P = [A + Vector((0, 0, 0)), A + Vector((.02, 0, .34)), A + Vector((.16, -.03, .62)), A + Vector((.44, -.12, .78)), A + d * .62 + Vector((0, 0, .5)), A + d * .85 + Vector((0, 0, .5))]; tube(P, .125, C, h)
    e = A + d * .66 + Vector((0, 0, .5)); q = d.to_track_quat('Z', 'X').to_euler(); b = grp(e); b.rotation_euler = q; b.parent = h
    lathe([(0, 0), (.2, 0), (.24, .03), (.24, .2), (.27, .22), (.27, .36), (.23, .4), (.23, .46)], B, 6, b); lathe([(.2, .4), (.25, .42), (.25, .95), (.34, 1.02), (.36, 1.06), (.36, 1.46), (.4, 1.48), (.4, 1.58), (.33, 1.58), (.31, 1.54), (.31, 1.1), (.0, 1.1)], S, 96, b)
    hole = glow('hole', '#ff7a1a', 5); [ball(.05, hole, (.252 * cos(a), .252 * sin(a), .72), b, 3, (.35, 1, 1.5)) .__setattr__('rotation_euler', (0, 0, a)) for a in [i * pi / 4 for i in range(8)]]
    box((.42, .3, .62), R, (.36, -.1, .34), (0, 18, -14), .09, h, 5); bpy.context.view_layer.update(); M = b.matrix_world; p0 = M @ Vector((0, 0, 1.5)); dw = (M.to_3x3() @ Vector((0, 0, 1))).normalized()
    # fire
    u = (dw + Vector((.1, 0, .16))).normalized()
    flame(p0 - dw * .05, p0 + u * 5, 4.4, 1.7, k=9, tur=1.15, scale=1.35, seed=3, wid=[(0, .2), (.1, .34), (.4, .66), (.75, .66), (1, .2)])
    flame(p0 - dw * .12, p0 + dw * 3, 1.5, .32, ('#ffffff', '#cfe6ff', '#4a8cff', '#1230c8'), 14, .3, 1.2, seed=5, wid=[(0, .8), (.2, .85), (.6, .5), (1, 0)])
    sparks(p0 + dw * .8, u, 110, .34, 3.0, glow('sp', '#ffb040', 34), .12, 8, .008)
    haze((14, 7, 12), (1, 3.4, 4), '#ff7a30', .05, .4, .35)
    light((-6, -5, 5), (-1, 0, .5), 2.2, '#fff3e4', 700, size2=6); light((-5, 3, 2), (-1, 0, .5), 1.4, '#ffd9b0', 700, size2=7); light((1, -3, 8), (0, 0, 2), 5, '#ffe6d0', 420, size2=2); light((2.5, 3.5, 2.4), (2, 6, 1.2), 1.5, '#ff5a10', 900); light((5, -5, -2), (-1, 0, 0), 2, '#ff6a1a', 260, size2=4); lamp(p0 + u * 1.5 + Vector((0, 0, .1)), '#ff8a2a', 260, .5); light((-2, -7, 1.5), (-.5, 0, 1.4), 5, '#fff0e0', 160, size2=5)
    camera((.1, -10.6, .2), (.2, 0, .72), 62, 5, (-.6, -.9, 1), roll=-2)
    shoot('grudge-fire', 160, exposure=0)
globals()[sys.argv[1]]()
