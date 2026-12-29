from lib import *
def scene(el):
    start(6); B, A, D = {'electric': ('#ff2f92', '#ffd400', '#ff7a00'), 'core': ('#6a22f0', 0, 0), 'ground': ('#0fb4cc', 0, 0)}[el]
    world('#ffffff', .5); sweep(mat('bg', B, 0, .5), 40, 14, 22, 3, 4.6, -2.35)
    Wt = mat('white', '#ffffff', 0, .25, coat=.6); Bk = mat('blk', '#15121f', 0, .25, coat=.6); T = mat('turq', '#12c8d8', 0, .2, coat=.8); Pu = mat('pur', '#6a35ff', 0, .2, coat=.8); Y = mat('yel', '#ffd400', 0, .16, coat=1); Or = mat('or', '#ff7a1a', 0, .2, coat=.8); Pk = mat('pk', '#ff5fb4', 0, .2, coat=.8)
    slab(star(14, 2.45, 1.72, .12, 3), .34, Wt, .05, 1, None, (.02, 1.35, .28), (0, 8, 0))
    slab(star(14, 2.62, 1.86, .12, 3), .2, Bk, .04, 1, None, (.12, 1.72, .2), (0, 8, 0))
    if el == 'electric': slab(BOLT, .62, mat('bolt', '#ffe800', 0, .14, coat=.7), .11, .0172, None, (0, -.1, .3), (0, 6, -9), seg=10); slab(BOLT, .5, mat('side', '#ff6a00', 0, .2, coat=.8), .06, .0188, None, (.08, .3, .27), (0, 6, -9), seg=8)
    if el == 'core':
        g = grp((0, -.05, .28), (0, 12, 0)); slab(hexa(1.62, 1.06), .7, mat('nut', '#00d8b4', 0, .12, coat=1), .16, 1, g, seg=10); slab(hexa(1.74, 1.2), .5, mat('side', '#ff2f92', 0, .2, coat=.8), .06, 1, g, (.09, .26, -.05)); ball(.86, mat('orb', '#c8fff0', 0, .1, coat=1, emit='#4affd8', ek=1.1), (0, -.02, 0), g, 6)
    if el == 'ground':   # a mesa, a slab of clay on a slab of clay
        q = random.Random(4); g = grp((0, -.1, -.95), (0, 3, 0)); cl = ['#7a3a18', '#c8682a', '#e89a4a', '#a34f1e', '#f2bd72', '#d07a34', '#ffd89a']; z = 0
        for i, c in enumerate(cl):
            w = [1.86, 1.72, 1.66, 1.42, 1.34, 1.12, 1.06][i]; h = [.5, .34, .42, .3, .44, .3, .36][i]; n = 40; Tp = [(-w + 2 * w * k / n, -(z + h + .035 * sin(k * .55 + i * 1.7) + (.12 * (k / n - .5) if i % 2 else -.1 * (k / n - .5)))) for k in range(n + 1)]; Bt = [(w * 1.04 - 2 * w * 1.04 * k / n, -(z - .02 + .03 * sin(k * .5 + i))) for k in range(n + 1)]; slab([Tp + Bt], 1.15 - i * .07, mat('cl%d' % i, c, 0, .3, coat=.5), .07, 1, g, (.03 * q.uniform(-1, 1), 0, 0), (0, 0, q.uniform(-3, 3)), seg=6); z += h - .02
    # the toys: checks, stripes, a grid, dots
    box((1.05, 1.05, 1.05), patt('chk', 'check', '#ffffff', '#15121f', 3.8), (-2.05, -.5, -1.83), (0, 0, 27), .05); lathe([(0, 0), (.55, 0), (.55, 1.5), (0, 1.5)], patt('st', 'stripe', '#12c8d8' if el != 'ground' else '#ff2f92', '#ffffff', 1.05, rot=(0, 90, 0)), 96, None, (2.2, -.15, -2.35)); ball(.5, Pk, (2.2, -.15, -.38))
    lathe([(0, 0), (.62, 0), (0, 1.35)], {'electric': Pu, 'core': Or, 'ground': Pk}[el], 96, None, (-1.05, -1.75, -2.35)); ball(.36, patt('dt', 'dots', '#ffd400', '#15121f', 5), (.12, -2.05, -1.99)); box((.95, .32, .95), patt('gr', 'grid', '#ffffff', '#6a35ff', 2.2, rot=(90, 0, 0)), (1.25, -1.35, -1.87), (0, 0, -24), .05)
    tube([(-2.75 + i * .16, .55, 1.7 + .24 * sin(i * 1.25)) for i in range(12)], .105, T if el != 'ground' else Y); tube([(1.35 + i * .13, -.35, -1.0 + .17 * sin(i * 1.3)) for i in range(11)], .085, Y) if 0 else None
    slab([[(cos(a) * .62, -sin(a) * .62) for a in [i * pi / 24 for i in range(25)]]], .3, patt('hs', 'stripe', '#15121f', '#ffffff', 1.6, rot=(0, 0, 90)), .04, 1, None, (2.25, .6, 1.62), (0, 34, 0)); place(lathe([(.3 + .1 * cos(a), .1 * sin(a)) for a in [i * pi / 12 for i in range(25)]], Or, 64), (-2.2, .4, -.45), (70, 20, 0)); slab([[(0, -.42), (.4, .3), (-.4, .3)]], .2, {'electric': Pu, 'core': Y, 'ground': Pu}[el], .03, 1, None, (-2.3, .5, .72), (0, 18, 0))
    light((-4.5, -6, 6.5), (0, 0, 0), 1.0, '#ffffff', 1150, size2=1.0); light((5.5, -5, 3), (0, 0, 0), 3, '#ffd8f0', 300, size2=5); light((-6, -2, 1), (0, 0, 0), 1, '#9fe8ff', 200, size2=6); light((0, -9, 5), (0, 0, .3), 5, '#ffffff', 420)
    camera((.5, -11.5, 1.55), (0, 0, .02), 68, 9, (0, -.3, .3)); shoot('morewatt-' + el, 128, exposure=-.1, bloom=(.97, .12), film='Khronos PBR Neutral')
scene(sys.argv[1])
