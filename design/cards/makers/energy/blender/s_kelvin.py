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
globals()[sys.argv[1]]()
