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
    flame(p0 - dw * .05, p0 + u * 5, 4.6, 1.85, k=7, tur=1.15, scale=1.35, seed=3, wid=[(0, .2), (.1, .34), (.4, .66), (.75, .66), (1, .2)])
    flame(p0 - dw * .12, p0 + dw * 3, 1.5, .32, ('#ffffff', '#cfe6ff', '#4a8cff', '#1230c8'), 14, .3, 1.2, seed=5, wid=[(0, .8), (.2, .85), (.6, .5), (1, 0)])
    sparks(p0 + dw * .8, u, 110, .34, 3.0, glow('sp', '#ffb040', 34), .12, 8, .008)
    haze((14, 7, 12), (1, 3.4, 4), '#ff7a30', .05, .4, .35)
    light((-6, -5, 5), (-1, 0, .5), 2.2, '#fff3e4', 700, size2=6); light((-5, 3, 2), (-1, 0, .5), 1.4, '#ffd9b0', 700, size2=7); light((1, -3, 8), (0, 0, 2), 5, '#ffe6d0', 420, size2=2); light((2.5, 3.5, 2.4), (2, 6, 1.2), 1.5, '#ff5a10', 900); light((5, -5, -2), (-1, 0, 0), 2, '#ff6a1a', 260, size2=4); lamp(p0 + u * 1.5 + Vector((0, 0, .1)), '#ff8a2a', 260, .5); light((-2, -7, 1.5), (-.5, 0, 1.4), 5, '#fff0e0', 160, size2=5)
    camera((.1, -10.6, .2), (.2, 0, .72), 62, 5, (-.6, -.9, 1), roll=-2)
    shoot('grudge-fire', 160, exposure=.05, film='Khronos PBR Neutral')
def paint(img): return mat('paint', '#e8480c', 0, .3, coat=.8, img=HERE + '/tex/' + img, wear=('#8e9299', .05, 7), grime=('#2a0f04', .55, 2.2))
def rock_():   # a breaker, going through a boulder
    stage('rock'); O = paint('grudge_d.png'); S = steel('#c9ced6', .2, 3, grime=('#5b2c10', .3, 3)); D = steel('#5a5f68', .3, 3); R = mat('rubber', '#141416', 0, .6, bump=[(60, .25, .01)]); C = steel('#e9edf2', .1)
    g = grp((.1, 0, .06), (0, 11, 0), .95); lathe([(0, -1.6), (.1, -1.1), (.2, -.5), (.2, 1.0), (0, 1.0)], C, 6, g); lathe([(0, .7), (.34, .7), (.4, .76), (.4, 1.0), (.34, 1.06), (.34, 1.14), (.46, 1.2), (.46, 1.36), (0, 1.36)], D, 48, g)
    lathe([(.42, 1.32), (.62, 1.5), (.72, 1.62), (.74, 1.7), (.74, 2.78), (.7, 2.86), (.5, 2.94), (0, 2.96)], O, 128, g, crease=False).rotation_euler = (0, 0, rad(-14)); lathe([(.3, 2.9), (.36, 2.94), (.36, 3.14), (.0, 3.2)], D, 48, g)
    for s in (-1, 1): lathe([(0, 0), (.1, 0), (.1, .72), (0, .72)], S, 32, g, (0, 0, 3.06), (0, 90 * s, 0)); q = lathe([(0, .66), (.17, .66), (.2, .7)] + [(.2 if k % 2 else .175, .74 + k * .045) for k in range(20)] + [(.2, 1.68), (.15, 1.74), (0, 1.74)], R, 40, g, (0, 0, 3.06), (0, 90 * s, 0)); tube([(.3 * s, 0, 1.55), (.66 * s, -.1, 1.7), (.68 * s, -.1, 2.7), (.3 * s, 0, 3.0)], .06, S, g) if 0 else None
    tube([(.1, .3, 2.9), (.3, .8, 3.1), (1.4, 1.2, 3.0), (3.2, 1.4, 3.6)], .09, R, g)
    st = mat('stone', '#8a4a16', 0, .75, bump=[(7, .6, .05), (28, .4, .015)], grime=('#e8a23a', .7, 2.6)); A = mat('amber', '#e09000', 0, .14, .45, .1, 1.5, emit='#ffa400', ek=.16)
    for s, sd in ((-1, 3), (1, 7)): rock(1.55, st, sd, 22, .85, [(.6, .16), (.14, .04)], 5, loc=(1.36 * s - .3, .1, -1.75), rot=(0, 10 * s, 20 * s))
    rock(1.0, A, 4, 24, 1.1, loc=(-.3, .45, -1.35)); R_ = random.Random(6); p = Vector((-.22, -.2, -.75))
    for i in range(110):
        a = R_.uniform(-1.35, 1.35); d = R_.random() ** .7 * 3.1; v = Vector((sin(a), R_.uniform(-.8, .3), cos(a) * .9)); r = R_.choice([.02, .03, .045, .07, .11, .17]) * R_.uniform(.8, 1.3) * (1 - d * .12); rock(r, A if i % 7 == 0 else st, i, 11, 1, loc=tuple(p + v * d), rot=(R_.uniform(0, 360),) * 3)
    haze((9, 5, 5), (-.2, 1.6, -.9), '#ffc878', .16, .3, .5); lamp((-.3, -.9, -.5), '#ffd27a', 20, .3)
    light((-6, -5, 5), (-.3, 0, .3), 2.2, '#fff3e4', 760, size2=6); light((5, 3, 2.5), (.3, 0, .5), 1.4, '#ffc07a', 760, size2=6); light((2.4, 3.6, .2), (0, 6, .6), 1.6, '#ffa52a', 800); light((4.5, -5, 0), (0, 0, 0), 2, '#ffb060', 200, size2=4); light((-1, -7, 2), (0, 0, 1), 5, '#fff0e0', 150)
    camera((-.2, -10.8, .1), (.1, 0, .72), 62, 6, (-.1, -.5, 0), roll=2); shoot('grudge-rock', 160, exposure=.05, film='Khronos PBR Neutral')
def metal():   # a grinder, and what comes off the steel
    stage('metal'); O = paint('grudge_h.png'); S = steel('#c9ced6', .2, 1); D = steel('#6a7078', .32, 3); R = mat('rubber', '#141416', 0, .6, bump=[(60, .25, .01)]); K = mat('blk', '#17181c', 0, .4, coat=.3); X = Vector((-.1, -.25, -.35))
    d = grp(X, (0, 0, -24)); disc = mat('disc', '#2a2622', 0, .7, bump=[(90, .7, .01)]); lathe([(0, -.035), (1.42, -.035), (1.45, 0), (1.42, .035), (0, .035)], disc, 160, d, (0, 0, 0), (90, 0, 0)); lathe([(.42, .04), (1.06, .04)], mat('lab', '#1a1b20', 0, .45), 128, d, (0, 0, 0), (90, 0, 0)); lathe([(.78, .041), (.98, .041)], mat('labo', '#ff5a10', 0, .45), 128, d, (0, 0, 0), (90, 0, 0)); lathe([(1.06, .04), (1.1, .041)], mat('labr', '#ffc21a', 0, .45), 128, d, (0, 0, 0), (90, 0, 0)); lathe([(.32, .0), (.32, .08), (.2, .14), (0, .14)], S, 48, d, (0, 0, 0), (90, 0, 0)); lathe([(0, 0), (.13, 0), (.13, .26), (0, .26)], S, 6, d, (0, 0, 0), (90, 0, 0))
    G = [[(1.62 * cos(rad(a)), -1.62 * sin(rad(a))) for a in range(18, 171, 3)] + [(.42 * cos(rad(a)), -.42 * sin(rad(a))) for a in range(170, 17, -8)]]; slab(G, .05, S, .012, 1, d, (0, .12, 0)); tube([(1.62 * cos(rad(a)), 0, 1.62 * sin(rad(a))) for a in range(18, 171, 9)], .055, S, d); slab([[(1.64 * cos(rad(a)), -1.64 * sin(rad(a))) for a in range(18, 171, 3)] + [(1.57 * cos(rad(a)), -1.57 * sin(rad(a))) for a in range(170, 17, -3)]], .3, S, .01, 1, d, (0, -.02, 0))
    h = grp((0, .52, 0), (0, 0, 0)); h.parent = d; lathe([(0, -.55), (.5, -.55), (.56, -.5), (.56, .1), (.46, .34), (0, .4)], D, 64, h, (0, 0, 0), (-90, 0, 0)); b = grp((.2, .08, .18), (0, 0, 0)); b.parent = h; q = Vector((.78, .2, .72)).normalized(); b.rotation_euler = q.to_track_quat('Z', 'X').to_euler()
    lathe([(0, 0), (.44, 0), (.5, .1), (.5, .3), (.56, .36), (.58, .44)], D, 64, b); lathe([(.58, .42), (.6, .5), (.6, 2.1), (.55, 2.2), (.46, 2.3), (.44, 4), (0, 4)], O, 96, b, crease=False).rotation_euler = (0, 0, rad(-118)); [box((.05, .3, .5), K, (.6 * cos(a), .6 * sin(a), .72), (0, 0, math.degrees(a)), .02, b) for a in [i * pi / 5 for i in range(10)]] if 0 else None
    # the beam it cuts, its hot edge
    B = steel('#8f9aa8', .3, 1, grime=('#2a1a12', .6, 2)); hot = glow('hot', '#ffb04a', 24); cx = X + Vector((-.15, 0, -1.36)); [box((6, 1.5, .2), B, (0 + s, .1, cx.z - .02), b=.02) for s in (0,)]; box((6, .2, 1.3), B, (0, .1, cx.z - .75), b=.02); box((6, 1.5, .2), B, (0, .1, cx.z - 1.4), b=.02); ball(.09, hot, tuple(cx + Vector((-.1, -.5, .1))), sub=3, sc=(3, 1, .5))
    p = tuple(cx + Vector((-.2, -.5, .1))); sp = glow('sp', '#ffb84a', 34); sw = glow('sw', '#fff2cf', 60); sparks(p, (-1, -.28, .34), 260, .15, 3.4, sp, .16, 8, .0085); sparks(p, (-1, -.5, .12), 120, .2, 3.2, sw, .14, 5, .007); sparks(p, (-.6, -.6, .5), 80, .45, 1.9, sp, .28, 9, .007); lamp(Vector(p) + Vector((-.3, -.5, .3)), '#ffa03a', 260, .2)
    haze((14, 6, 10), (-1, 1.6, .5), '#8fb4ff', .06, .4, .35)
    light((-6, -5, 6), (0, 0, 0), 2.2, '#eef4ff', 760, size2=5); light((5.5, 2.5, 3.5), (.3, 0, .5), 1.4, '#a8c4ff', 900, size2=6); light((-1.5, 3.6, 2.4), (-1, 6, 1.6), 1.8, '#2f62e8', 1000); light((4, -6, 0), (.6, 0, .3), 3, '#dfe8ff', 260, size2=5)
    camera((-.5, -10.6, .35), (.02, 0, .42), 62, 5, (-.2, -.5, -.6), roll=-3); shoot('grudge-metal', 160)
{'fire': fire, 'rock': rock_, 'metal': metal}[sys.argv[1]]()
