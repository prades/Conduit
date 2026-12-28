from lib import *
from PIL import Image
def steel(n, c='#c6d0da', r=.2, br=1, **k): return mat(n, c, 1, r, brush=br, rvar=0, **k)
def decal(m, img, ink='#0b1016'):   # engraved into the metal: a black-on-white picture
    t = m.node_tree; N, L = t.nodes, t.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(img); i.image.colorspace_settings.name = 'Non-Color'; i.extension = 'EXTEND'; tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['UV'], i.inputs[0]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(i.outputs[0], x.inputs[0]); x.inputs[6].default_value = hexc(ink); s = b.inputs['Base Color']
    if s.is_linked: L.new(s.links[0].from_socket, x.inputs[7])
    else: x.inputs[7].default_value = s.default_value
    L.new(x.outputs[2], s); y = N.new('ShaderNodeMath'); y.operation = 'MULTIPLY'; y.inputs[1].default_value = b.inputs['Metallic'].default_value; L.new(i.outputs[0], y.inputs[0]); L.new(y.outputs[0], b.inputs['Metallic']); return m
def crystal(r, h, tip, m, loc, rot, seed=0, parent=None, taper=.9):
    R = random.Random(seed); P = []; f = [R.uniform(.86, 1.12) for _ in range(6)]; T = (R.uniform(-.25, .25) * r, R.uniform(-.25, .25) * r)
    for i in range(6): a = i * pi / 3 + .2; P += [(r * f[i] * cos(a) * taper, r * f[i] * sin(a) * taper, 0), (r * f[i] * cos(a), r * f[i] * sin(a), h * .3), (r * f[i] * cos(a) * .97, r * f[i] * sin(a) * .97, h - tip * R.uniform(.75, 1.15))]
    P += [(T[0], T[1], h), (T[0] + .12 * r, T[1], h * .995)]; return hull(P, m, parent, loc, rot, .018 * r / .5)
def icemat(col='#dff3ff', r=.03, dens=.35, tint='#5fb8ff'):
    m = mat('ice', col, 0, r, 0, 1, 1.31, bump=[(2.2, .12, .06), (14, .05, .02)]); t = m.node_tree; o = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'); a = t.nodes.new('ShaderNodeVolumeAbsorption'); a.inputs[0].default_value = hexc(tint); a.inputs[1].default_value = dens; t.links.new(a.outputs[0], o.inputs['Volume']); return m
def lab(c1='#0b2036', c2='#02050a'):
    start(7); world('#0a1420', .35); sweep(mat('paper', c2, 0, .8, bump=[(1.6, .1, .05)]), 40, 14, 20, 4, 7, -2.62)
def ice():
    lab(); S = steel('beam', '#c9d3dd', .17, 1); J = steel('jaw', '#d6dee6', .13, 3); D = steel('dark', '#59636e', .28, 1); K = mat('blk', '#0b0d10', 0, .35, coat=.4); g = grp((0, 0, 0), (0, 0, 0))
    # the beam, its scale engraved, and the two jaws
    box((13, .34, 1.02), S, (0, 0, -2.02), b=.035, parent=g); m = decal(steel('scale', '#d9e1e9', .16, 1), HERE + '/tex/ruler.png'); p = plane((13, .98), m, (0, -.1735, -2.02), (90, 0, 0)); p.parent = g; box((13, .1, .12), D, (0, -.15, -1.62), b=.02, parent=g)
    for s in (-1, 1):
        j = [[(1.02 * s, 1.55), (1.16 * s, 1.72), (1.5 * s, 1.5), (2.28 * s, -.62), (2.5 * s, -1.42), (2.5 * s, -2.66), (.98 * s, -2.66), (.98 * s, 1.0)]]; j = [[(x, -y) for x, y in q][::-s] for q in j]; slab(j, .5, J, .045, 1, g, (0, -.06, 0)); box((.05, .52, 2.5), steel('face', '#f2f6fa', .05, 3), (1.0 * s, -.06, .2), b=.01, parent=g)
        sc = lathe([(0, 0), (.2, 0), (.22, .02), (.22, .1), (.2, .12), (.16, .12), (.15, .08), (0, .08)], D, 48, g, (1.72 * s, -.31, -2.02), (90, 0, 0)); box((.05, .28, .05), K, (0, 0, .1), (0, 0, 32 * s), .005, sc)
    m = decal(steel('n', '#d6dee6', .13, 3), HERE + '/tex/kelvin.png'); p = plane((1.15, .23), m, (1.76, -.318, -1.36), (90, 0, 0)); p.parent = g
    I = icemat(); crystal(.72, 4.0, 1.25, I, (0, -.05, -1.45), (0, 3, 8), 3); crystal(.4, 2.5, .8, I, (-.52, -.42, -1.45), (6, -9, 40), 5); crystal(.36, 2.1, .7, I, (.55, -.38, -1.45), (5, 11, 10), 8); crystal(.26, 1.4, .5, I, (.12, -.72, -1.45), (12, 2, 0), 12)
    # frost and chips along the steel
    R = random.Random(3); fr = mat('frost', '#eaf7ff', 0, .5, sss=.3); chip = icemat('#e8f7ff', .05, .1)
    for i in range(520):
        x = R.gauss(0, 1.25); hull([(R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)) for _ in range(7)], fr if i % 3 else chip, None, (x, R.uniform(-.2, .16), -1.5 + abs(R.gauss(0, .035))), b=0, sc=R.uniform(.006, .035))
    for i in range(46): s = R.choice([-1, 1]); hull([(R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)) for _ in range(8)], chip, None, (R.gauss(0, 1.9), R.uniform(-1.4, -.3), R.uniform(-.8, 2.6)), b=0, sc=R.uniform(.008, .03))
    haze((14, 5, 9), (0, 3.2, 1), '#8fc8ff', .06, .4, .3)
    light((-4.5, -4, 5), (0, 0, 0), 1.4, '#eef7ff', 520, size2=6); light((5, -2, 3.5), (0, 0, 0), 1, '#cfe8ff', 520, size2=6); light((0, 3.6, 3.4), (0, 0, .4), 3, '#7cc4ff', 520, size2=3); light((0, -5, -2.2), (0, 0, -1), 6, '#bfe2ff', 60, size2=1); light((-1.5, 2.2, 1), (0, 7, 1.6), 2, '#1d74d8', 620); lamp((0, .7, -.7), '#6cc0ff', 90, .3); light((0, 2.4, .3), (0, 0, .2), 3, '#5fb8ff', 45, size2=4)
    camera((1.5, -10.4, 1.7), (0, 0, .02), 62, 3.2, (.1, -.7, .3), roll=0)
    shoot('kelvin-ice', 180, exposure=.1)
def fire():   # one cut, clean through a flame
    lab('#30100a', '#080304'); M = steel('blade', '#e6ecf2', .06, 1); D = steel('dark', '#8b949e', .22, 1); K = mat('blk', '#0b0d10', 0, .35, coat=.4)
    lathe([(0, -3), (.7, -3), (.7, -2.5), (.62, -2.42), (.62, -2.1), (.42, -1.98), (.42, -1.84), (.36, -1.8), (.32, -1.84), (.3, -1.95), (0, -1.95)], D, 96, None, (-.35, 0, 0))
    fc = ('#ffe9a0', '#ffb01e', '#ff4a04', '#a01000'); flame((-.35, 0, -1.92), (-.35, 0, 2), 2.35, 1.1, fc, 2.6, .4, 1.0, seed=2, wid=[(0, .26), (.2, .7), (.55, .92), (.8, .86), (1, .8)]); flame((-.35, 0, -1.9), (-.35, 0, 2), .9, .5, ('#bfe0ff', '#4a9aff', '#1a4ae0', '#0a1a80'), 7, .15, 1, seed=4, wid=[(0, .6), (.3, .85), (.7, .6), (1, 0)])
    flame((-.02, 0, .52), (.22, 0, 3), 2.75, 1.02, fc, 2.8, .6, 1.0, seed=6, wid=[(0, .86), (.15, .84), (.45, .56), (.8, .2), (1, 0)])
    b = grp((-.1, -.06, .4), (0, -9, 0)); slab([[(-2.05, -.02), (-1.2, -.3), (2.6, -.3), (2.6, .3), (-1.2, .27)]], .07, M, .012, 1, b, seg=2); slab([[(-2.0, .0), (-1.18, .27), (2.4, .3), (2.4, .12), (-1.0, .1)]], .012, steel('edge', '#ffffff', .03, 0), .0, 1, b, (0, -.052, 0)); m = decal(steel('n', '#e6ecf2', .06, 1), HERE + '/tex/kelvin.png'); p = plane((1.3, .26), m, (.55, -.0505, .1), (90, 0, 0)); p.parent = b
    box((3, .24, .72), D, (3.0, 0, 0), b=.05, parent=b); [box((.03, .27, .74), K, (1.72 + i * .1, 0, 0), b=.01, parent=b) for i in range(14)]
    haze((14, 5, 9), (0, 3.2, 1), '#ff8a5a', .05, .4, .3); lamp((-.35, -.9, -.9), '#ff8a2a', 90, .4); lamp((.1, -.9, 1.3), '#ff9a3a', 60, .4)
    light((-4.5, -5, 5), (0, 0, 0), 1.2, '#eef7ff', 480, size2=6); light((5, -3, 3.5), (1, 0, 0), 1, '#cfe8ff', 420, size2=6); light((.6, -12.5, 2.2), (.4, 0, .4), 9, '#dcebf8', 900, size2=2.2); light((-1.5, 2.2, .4), (0, 7, 1), 2, '#d83a10', 620)
    camera((.3, -10.4, .5), (.05, 0, .3), 62, 4, (0, -.1, .4)); shoot('kelvin-fire', 170, exposure=.05, film='Khronos PBR Neutral')
def electric():   # two points, one gap, one arc
    lab('#141040', '#05040f'); M = steel('tip', '#e2e8ee', .07, 1); D = steel('dark', '#9aa3ad', .2, 1); K = mat('blk', '#0b0d10', 0, .35, coat=.4); Y = glow('arc', '#fff0a0', 70); Y2 = glow('arc2', '#ffc81a', 26); G = .98
    for s in (-1, 1):
        g = grp((0, 0, .15), (0, 90 * s, 0)); lathe([(0, G), (.03, G + .04), (.42, G + 1.0), (.46, G + 1.06), (.46, G + 1.2), (.38, G + 1.24), (.38, G + 1.34), (.72, G + 1.38), (.78, G + 1.44), (.78, G + 4)], M, 128, g); [box((.035, .05, .62), D, (.78 * cos(a), .78 * sin(a), G + 1.86), (0, 0, math.degrees(a)), .012, g) for a in [i * pi / 30 for i in range(60)]]; lathe([(.8, G + 2.24), (.83, G + 2.26), (.83, G + 2.34), (.8, G + 2.36)], K, 128, g)
        box((.5, .5, 2.2), D, (s * 2.2, .0, -1.55), b=.04); 
    R = random.Random(12)
    def bolt(a, b, amp, n):
        if n == 0: return [a]
        m = (a + b) / 2 + Vector((R.gauss(0, .25), R.gauss(0, .6), R.gauss(0, 1))) * amp; return bolt(a, m, amp * .55, n - 1) + bolt(m, b, amp * .55, n - 1)
    A, B = Vector((-G, 0, .15)), Vector((G, 0, .15))
    for i, (am, r, m) in enumerate([(.14, .05, Y), (.3, .016, Y), (.42, .012, Y2), (.5, .011, Y2), (.34, .012, Y), (.6, .009, Y2), (.55, .008, Y2)]): tube(bolt(A, B, am, 6) + [B], r, m, smooth=False)
    for i in range(8): s = R.choice([-1, 1]); a = Vector((s * (G + R.uniform(-.75, .1)), 0, .15 + R.gauss(0, .1))); v = Vector((-s * R.uniform(-.5, .9), R.gauss(0, .5), R.choice([-1, 1]) * R.uniform(.35, 1.3))); tube(bolt(a, a + v, .16, 5) + [a + v], R.uniform(.004, .009), Y2, smooth=False, taper=lambda t: 1 - .8 * t)
    ball(.09, glow('w', '#ffffff', 90), A, sub=3); ball(.09, glow('w2', '#ffffff', 90), B, sub=3); lamp((0, -.4, .2), '#ffe06a', 190, .15); lamp((0, .6, .2), '#ffd23a', 120, .2)
    box((9, .6, .5), steel('rail', '#c9d3dd', .16, 1), (0, 0, -2.4), b=.03); m = decal(steel('scale', '#d9e1e9', .16, 1), HERE + '/tex/ruler.png'); plane((9, .46), m, (0, -.303, -2.4), (90, 0, 0)); sp = glow('sp', '#ffe06a', 22); sparks((0, 0, .15), (0, -.3, .3), 60, 1.2, 1.3, sp, .5, 4, .006)
    haze((12, 4, 8), (0, 1.6, .4), '#b0a0ff', .07, .3, .5); light((-4.5, -4, 5), (-1, 0, 0), 1.2, '#eef0ff', 480, size2=6); light((4.5, -4, 5), (1, 0, 0), 1.2, '#e4e8ff', 420, size2=6); light((0, -5, -2.6), (0, 0, 0), 5, '#a89aff', 90, size2=1); light((0, 2.4, .5), (0, 7, .9), 2, '#4a2ae0', 900)
    camera((.6, -10.4, 1.0), (0, 0, .05), 62, 4, (0, -.3, .15)); shoot('kelvin-electric', 170, exposure=.05)
globals()[sys.argv[1]]()
