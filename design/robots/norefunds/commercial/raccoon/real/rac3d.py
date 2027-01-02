# NO REFUNDS, A NORMAL RACCOON IN A 3D CITY GAME (the owner, 2027-01-02: "I want my guy to look like a normal raccoon", as the goat of a goat game is a normal goat), by his machine.
# (the machine and the corner: (the owner, 2027-01-02: "Now start from scratch, make him look like a prop in a 3d game like gta"): a worn soda machine on a sunny street corner, Blender's Cycles. The manner only: no other game's mark or brand.)
# python prop.py <out.png> [--cam hero|front|close] [--w --h --s]; needs Blender's Python package (bpy) and tex/ (node tex.js tex)
import sys; sys.dont_write_bytecode = True
import bpy, math, argparse, random, os
import numpy as np
from mathutils import Vector
A = argparse.ArgumentParser(); A.add_argument('out'); A.add_argument('--w', type=int, default=1280); A.add_argument('--h', type=int, default=800); A.add_argument('--s', type=int, default=64); A.add_argument('--cam', default='rac'); A.add_argument('--th', type=int, default=4)
a = A.parse_args(); HERE = os.path.dirname(os.path.abspath(__file__)); TEX = HERE + '/tex/'
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rnd = random.Random(5); pi = math.pi; rad = math.radians
def lin(h, k=1): h = h.lstrip('#'); return tuple(k * ((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)
def mat(name, col='#888888', rough=.4, metal=0, coat=0, emit=None, es=0, sss=0, trans=0, ior=1.45, spec=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = lin(col); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .05; I['IOR'].default_value = ior; I['Specular IOR Level'].default_value = spec
    if emit: I['Emission Color'].default_value = lin(emit); I['Emission Strength'].default_value = es
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.03, .012, .008); I['Subsurface Scale'].default_value = 1
    if trans: I['Transmission Weight'].default_value = trans
    return m, b
def N(m, t, **k):
    n = m.node_tree.nodes.new(t)
    for q, v in k.items(): setattr(n, q, v)
    return n
LK = lambda m, x, y: m.node_tree.links.new(x, y)
def link(o, par=None): sc.collection.objects.link(o); o.parent = par; return o
def smooth(o): [setattr(p, 'use_smooth', True) for p in o.data.polygons]; return o
def box(w, d, h, loc, m, r=.02, par=None, rot=(0, 0, 0), seg=5):
    x, y, z = w / 2, d / 2, h / 2; V = [(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]; F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new('b'); me.from_pydata(V, [], F); me.materials.append(m); o = link(bpy.data.objects.new('b', me), par); o.location = loc; o.rotation_euler = rot; smooth(o)
    if r: q = o.modifiers.new('b', 'BEVEL'); q.width = r; q.segments = seg; o.modifiers.new('w', 'WEIGHTED_NORMAL')
    return o
def cyl(r, h, loc, m, par=None, rot=(0, 0, 0), n=32, r2=None, bev=.004):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h); o = bpy.context.object; o.location = loc; o.rotation_euler = rot; o.parent = par; o.data.materials.append(m); smooth(o)
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 3; q.limit_method = 'ANGLE'
    o.modifiers.new('w', 'WEIGHTED_NORMAL'); return o
def ball(r, loc, m, par=None, rot=(0, 0, 0), n=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n // 2, radius=1); o = bpy.context.object; o.scale = r if isinstance(r, tuple) else (r, r, r); o.location = loc; o.rotation_euler = rot; o.parent = par; o.data.materials.append(m); return smooth(o)
def quad(w, h, loc, m, par=None, rot=(math.pi / 2, 0, 0)):   # a picture standing up, its front to -y
    me = bpy.data.meshes.new('q'); me.from_pydata([(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[i], 'uv', c) for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]; me.materials.append(m); o = link(bpy.data.objects.new('q', me), par); o.location = loc; o.rotation_euler = rot; return o
def tube(pts, r, m, par=None, taper=None, res=6, flat=1):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = res; c.resolution_u = 14; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 4
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = r * (taper[i] if taper else 1)
    c.materials.append(m); return link(bpy.data.objects.new('t', c), par)
def pic(m, b, file, crop=(1, 1, 0, 0), emit=0, base=True):
    t = N(m, 'ShaderNodeTexImage'); t.image = bpy.data.images.load(TEX + file, check_existing=True); u = N(m, 'ShaderNodeTexCoord'); mp = N(m, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (crop[0], crop[1], 1); mp.inputs['Location'].default_value = (crop[2], crop[3], 0); LK(m, u.outputs['UV'], mp.inputs[0]); LK(m, mp.outputs[0], t.inputs[0])
    if base: LK(m, t.outputs[0], b.inputs['Base Color'])
    if emit: LK(m, t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    return t

# ── what it is made of ──
def enamel(name, col, under='#5b6168', wear=.5):   # old enamel: a clear coat over paint, worn to the metal along its edges, a little dirty low down
    m, b = mat(name, col, .32, 0, .7); g = N(m, 'ShaderNodeNewGeometry'); bv = N(m, 'ShaderNodeBevel', samples=6); bv.inputs['Radius'].default_value = .016; d = N(m, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); LK(m, bv.outputs[0], d.inputs[0]); LK(m, g.outputs['True Normal'], d.inputs[1])
    no = N(m, 'ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 17; no.inputs['Detail'].default_value = 8; tc = N(m, 'ShaderNodeTexCoord'); LK(m, tc.outputs['Object'], no.inputs['Vector'])
    x = N(m, 'ShaderNodeMath', operation='SUBTRACT'); x.inputs[0].default_value = 1; LK(m, d.outputs['Value'], x.inputs[1]); y = N(m, 'ShaderNodeMath', operation='MULTIPLY_ADD'); LK(m, x.outputs[0], y.inputs[0]); y.inputs[1].default_value = 3.2 * wear; LK(m, no.outputs[0], y.inputs[2]); r = N(m, 'ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .70; r.color_ramp.elements[1].position = .73; LK(m, y.outputs[0], r.inputs[0])
    mx = N(m, 'ShaderNodeMix', data_type='RGBA'); LK(m, r.outputs[0], mx.inputs['Factor']); mx.inputs[6].default_value = lin(col); mx.inputs[7].default_value = lin(under); LK(m, mx.outputs[2], b.inputs['Base Color']); LK(m, r.outputs[0], b.inputs['Metallic'])
    n2 = N(m, 'ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 5; n2.inputs['Detail'].default_value = 10; LK(m, tc.outputs['Object'], n2.inputs['Vector']); mr = N(m, 'ShaderNodeMapRange'); LK(m, n2.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = .35; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = .2; mr.inputs[4].default_value = .5; LK(m, mr.outputs[0], b.inputs['Roughness']); m['mix'] = 1; m['_'] = mx.name; return m, b
blue, _ = enamel('blue', '#2f74c8'); blueDk, _ = enamel('blueDk', '#1d4a86')
red, _ = enamel('red', '#c4302b', wear=.62); cream, _ = enamel('cream', '#e6dcc2', wear=.5)
dark, _ = mat('dark', '#15171d', .42, 0, .25); hole, _ = mat('hole', '#030304', .9); rubber, _ = mat('rubber', '#0c0d10', .7)
chrome, _ = mat('chrome', '#cfd4da', .2, 1); steel, _ = mat('steel', '#8d949c', .4, 1); brass, _ = mat('brass', '#c9962c', .3, 1); kraft, _ = mat('kraft', '#a98355', .85); bag, _ = mat('bag', '#0d0d11', .22, 0, .6)
def lightbox(name, file, e): m, b = mat(name, '#ffffff', .1, 0, 1); pic(m, b, file, emit=e); return m
def decal(name, file, rough=.4, coat=.3): m, b = mat(name, '#ffffff', rough, 0, coat); pic(m, b, file); return m
def glow(name, col, e): return mat(name, '#050505', .3, emit=col, es=e)[0]
def rough_wall(name, col, dirt=.5, scale=150, bump=.14):   # painted stucco or concrete: grainy, patchy, dirty near the ground
    m, b = mat(name, col, .88); tc = N(m, 'ShaderNodeTexCoord'); n = N(m, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6; LK(m, tc.outputs['Object'], n.inputs['Vector']); bu = N(m, 'ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .02; LK(m, n.outputs[0], bu.inputs['Height']); LK(m, bu.outputs[0], b.inputs['Normal'])
    n2 = N(m, 'ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.6; n2.inputs['Detail'].default_value = 9; LK(m, tc.outputs['Object'], n2.inputs['Vector']); g = N(m, 'ShaderNodeNewGeometry'); sp = N(m, 'ShaderNodeSeparateXYZ'); LK(m, g.outputs['Position'], sp.inputs[0])
    mr = N(m, 'ShaderNodeMapRange'); LK(m, sp.outputs['Z'], mr.inputs[0]); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = dirt; mr.inputs[4].default_value = 0
    ad = N(m, 'ShaderNodeMath', operation='MULTIPLY_ADD'); LK(m, n2.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .5; LK(m, mr.outputs[0], ad.inputs[2]); ad.use_clamp = True
    mx = N(m, 'ShaderNodeMix', data_type='RGBA'); LK(m, ad.outputs[0], mx.inputs['Factor']); mx.inputs[6].default_value = lin(col); mx.inputs[7].default_value = lin(col, .32); LK(m, mx.outputs[2], b.inputs['Base Color']); return m
def slabs():   # the pavement: cast slabs with dark joins
    m, b = mat('pave', '#b4ada0', .9); tc = N(m, 'ShaderNodeTexCoord'); br = N(m, 'ShaderNodeTexBrick'); br.offset = 0; br.inputs['Color1'].default_value = lin('#b9b2a4'); br.inputs['Color2'].default_value = lin('#a9a294'); br.inputs['Mortar'].default_value = lin('#3c3830'); br.inputs['Scale'].default_value = 1; br.inputs['Mortar Size'].default_value = .012; br.inputs['Brick Width'].default_value = 1.2; br.inputs['Row Height'].default_value = 1.2; LK(m, tc.outputs['Object'], br.inputs['Vector'])
    n = N(m, 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.inputs['Detail'].default_value = 10; LK(m, tc.outputs['Object'], n.inputs['Vector']); mx = N(m, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mx.inputs['Factor'].default_value = .75; LK(m, br.outputs['Color'], mx.inputs[6]); cr = N(m, 'ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .3; cr.color_ramp.elements[0].color = (.42, .4, .36, 1); cr.color_ramp.elements[1].position = .7; LK(m, n.outputs[0], cr.inputs[0]); LK(m, cr.outputs[0], mx.inputs[7]); LK(m, mx.outputs[2], b.inputs['Base Color'])
    n3 = N(m, 'ShaderNodeTexNoise'); n3.inputs['Scale'].default_value = 90; LK(m, tc.outputs['Object'], n3.inputs['Vector']); bu = N(m, 'ShaderNodeBump'); bu.inputs['Strength'].default_value = .3; bu.inputs['Distance'].default_value = .01; LK(m, n3.outputs[0], bu.inputs['Height']); LK(m, bu.outputs[0], b.inputs['Normal']); return m

# ── him: 1 wide, 0.8 deep, 1.9 high, his front to -y ──
def machine(P):
    box(1.0, .8, 1.84, (0, 0, .97), red, .03, P)
    for x in (-.42, .42):
        for y in (-.32, .32): cyl(.04, .07, (x, y, .03), rubber, P)
    box(.98, .05, 1.74, (0, -.415, .99), cream, .02, P); box(.96, .04, .09, (0, -.405, .10), dark, .01, P)
    for z in (.45, 1.0, 1.55): box(.03, .03, .16, (-.497, -.425, z), chrome, .008, P)     # the door's hinges
    # the lit picture
    quad(.60, 1.26, (-.16, -.4412, 1.19), lightbox('front', 'front.png', 1.25), P)
    for z in (.545, 1.835): box(.66, .03, .03, (-.16, -.448, z), chrome, .006, P)
    for x in (-.475, .155): box(.03, .03, 1.32, (x, -.448, 1.19), chrome, .006, P)
    # where the can drops
    box(.62, .03, .25, (-.16, -.437, .32), hole, .01, P); box(.56, .012, .19, (-.16, -.455, .335), dark, .008, P, rot=(rad(-9), 0, 0)); box(.64, .04, .03, (-.16, -.452, .195), steel, .008, P)
    cyl(.033, .12, (-.25, -.47, .225), canM, P, rot=(pi / 2, 0, rad(78)), bev=.003)
    x0 = .33
    box(.27, .035, .115, (x0, -.442, 1.745), dark, .01, P); quad(.24, .08, (x0, -.4602, 1.745), lightbox('led', 'led.png', 5), P)
    quad(.25, .17, (x0, -.4412, 1.555), decal('sign', 'sign.png', .7, 0), P, rot=(pi / 2, rad(4), 0))
    cols = ['#e8342b', '#ff8f1f', '#19c2c9', None, '#ffc93a', None]
    for i, c in enumerate(cols):
        x = x0 + (-.066, .066)[i % 2]; z = 1.37 - (i // 2) * .088; box(.118, .02, .068, (x, -.444, z), steel, .006, P); box(.098, .012, .048, (x, -.456, z), glow('bt%d' % i, c, 1.6) if c else dark, .006, P)
        if not c: box(.016, .006, .016, (x + .03, -.463, z - .012), glow('so%d' % i, '#ff2010', 6), 0, P)
    box(.10, .012, .14, (x0 - .065, -.445, .985), steel, .006, P); box(.009, .014, .052, (x0 - .065, -.45, 1.0), hole, 0, P)
    box(.11, .034, .07, (x0 + .065, -.45, .99), dark, .008, P); box(.08, .006, .012, (x0 + .065, -.468, .975), glow('bill', '#30ff70', 5), 0, P)
    box(.125, .012, .16, (x0, -.444, .80), dark, .006, P)
    for i in range(12): box(.027, .012, .027, (x0 + (i % 3 - 1) * .035, -.452, .856 - (i // 3) * .037), steel, .004, P)
    box(.10, .02, .075, (x0 - .065, -.445, .62), steel, .008, P); box(.07, .022, .036, (x0 - .065, -.45, .608), hole, 0, P); cyl(.021, .022, (x0 + .08, -.45, .63), chrome, P, rot=(pi / 2, 0, 0))
    # he locks his takings twice
    box(.06, .012, .10, (x0 + .10, -.446, .47), steel, .005, P); box(.08, .036, .066, (x0 + .10, -.47, .405), brass, .01, P); tube([(x0 + .075, -.47, .43), (x0 + .075, -.47, .475), (x0 + .10, -.47, .492), (x0 + .125, -.47, .475), (x0 + .125, -.47, .43)], .0075, chrome, P)
    quad(.22, .11, (x0, -.4412, .30), decal('sticker', 'sticker.png', .45, .2), P, rot=(pi / 2, rad(-6), 0))
    quad(.74, 1.76, (.5006, 0, .98), decal('side', 'side.png', .36, .6), P, rot=(pi / 2, 0, pi / 2))
    cyl(.033, .12, (.28, .18, 1.95), canM, P, bev=.003)
    box(.8, .5, .05, (0, .05, 1.91), dark, .01, P)       # the grille on his top
    tube([(.3, .4, .2), (.5, .5, .06), (.9, .56, .05), (1.25, .58, .3)], .012, rubber, P)
canM, cb = mat('can', '#ffffff', .28, .9); pic(canM, cb, 'can.png', crop=(1, 2, 0, -1))

# ── the corner he stands on ──
box(16, 3.6, .2, (0, -.9, -.1), slabs(), 0); box(16, .2, .2, (0, -2.8, -.1), rough_wall('kerb', '#c23a2a', .2, 40, .2), .02); box(16, 7, .2, (0, -6.4, -.27), rough_wall('tar', '#2b2c30', 0, 120, .5), 0)
box(16, .3, 4.4, (0, .75, 2.2), rough_wall('stucco', '#efe4cc', .35), 0); box(16, .32, 1.05, (0, .745, .525), rough_wall('band', '#2f9c96', .6), 0); box(16, .34, .06, (0, .74, 1.07), rough_wall('trim', '#f4ecd8', 0), .01)
shut, _ = mat('shut', '#74858c', .45, .6)
for i in range(33): box(2.3, .04, .07, (-3.0, .585, .06 + i * .08), shut, .012)
box(2.5, .1, .12, (-3.0, .58, 2.74), steel, .01); [box(.1, .1, 2.8, (x, .58, 1.4), steel, .01) for x in (-4.2, -1.8)]
cyl(.055, 4.4, (2.05, .53, 2.2), rough_wall('pipe', '#efe4cc', .4), bev=0); box(.4, .16, .55, (2.75, .52, 1.45), mat('meter', '#8b9094', .5, .7)[0], .015); tube([(2.75, .52, 1.18), (2.75, .52, .6), (2.75, .55, .1)], .018, steel)
b1 = box(.55, .42, .36, (-1.05, -.02, .18), kraft, .012, rot=(0, 0, rad(14))); box(.4, .3, .26, (-1.0, -.04, .49), kraft, .012, rot=(0, rad(5), rad(-20)))
o = ball((.27, .25, .2), (1.12, .05, .19), bag, n=72); t = bpy.data.textures.new('c', 'CLOUDS'); t.noise_scale = .1; t.noise_depth = 3; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = .1; ball((.06, .05, .08), (1.12, .05, .4), bag, n=16)
for x, y, t in ((.12, -1.95, 20), (-.6, -1.45, 110), (1.75, -.7, -40)): cyl(.033, .12, (x, y, .033), canM, rot=(pi / 2, 0, rad(t)), bev=.003)
M = link(bpy.data.objects.new('M', None)); M.rotation_euler = (0, rad(.8), rad(-3)); machine(M)

# ── the sun, and a palm out of shot that throws its shadow on the wall ──
SUN = Vector((-2.5, -3.0, 4.0)); q = (Vector((0, 0, 0)) - SUN).to_track_quat('-Z', 'Y').to_euler()
l = bpy.data.lights.new('s', 'SUN'); l.energy = 4.4; l.angle = rad(1.4); l.color = (1, .93, .8); so = link(bpy.data.objects.new('s', l)); so.location = SUN; so.rotation_euler = q
V, F = [], []
for k in range(9):
    th = rad(-170 + k * 41 + rnd.uniform(-10, 10)); L = rnd.uniform(1.9, 2.6); bend = rnd.uniform(-.5, .5)
    for j in range(34):
        t = j / 34; ang = th + bend * t; p = Vector((math.cos(ang), math.sin(ang), 0)) * L * t; p2 = Vector((math.cos(ang), math.sin(ang), 0)) * L * (t + .022); ln = .5 * (math.sin(pi * min(1, t * 1.05)) ** .5 + .12)
        for sgn in (-1, 1):
            tip = p + Vector((math.cos(ang + sgn * 1.0), math.sin(ang + sgn * 1.0), 0)) * ln; n0 = len(V); V += [tuple(p), tuple(p2), tuple(tip)]; F.append((n0, n0 + 1, n0 + 2))
me = bpy.data.meshes.new('palm'); me.from_pydata(V, [], F); me.materials.append(rubber); po = link(bpy.data.objects.new('palm', me)); po.location = Vector((1.75, .6, 2.55)) + SUN.normalized() * 6; po.rotation_euler = q; po.visible_camera = False
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.42, .66, 1, 1); bg.inputs[1].default_value = 1.15


# ── the raccoon: his nose to +x, 0.75 long with his tail, built of rounded lumps melted into one skin, then fur ──
def raccoon(par):
    P = []
    PV = np.array((.27, 0, .235), 'f4'); cy, sy = math.cos(HY), math.sin(HY)
    def turn(p, k=1): p = np.asarray(p, 'f4') - PV; q = np.stack([p[..., 0] * cy - k * p[..., 1] * sy, k * p[..., 0] * sy + p[..., 1] * cy, p[..., 2]], -1); return q + PV     # his head turned on his neck (k=-1: back again)
    def E(c, r, rot=(0, 0, 0), hd=0):
        if hd: c = tuple(turn(c)); rot = (rot[0], rot[1], rot[2] + HY)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, radius=1, location=c, rotation=rot); o = bpy.context.object; o.scale = r; P.append(o)
    E((-.15, 0, .255), (.165, .145, .155)); E((.02, 0, .245), (.19, .14, .15)); E((.17, 0, .21), (.135, .12, .125)); E((.27, 0, .23), (.09, .085, .09))
    E((.36, 0, .25), (.092, .098, .082), hd=1); E((.462, 0, .226), (.07, .036, .032), (0, rad(8), 0), 1); E((.40, 0, .215), (.06, .058, .04), hd=1)
    for s in (-1, 1):
        E((.352, s * .085, .222), (.055, .045, .05), hd=1); E((.328, s * .074, .332), (.016, .03, .04), (rad(-s * 16), 0, 0), 1)
        for z, r in ((.17, .042), (.11, .034), (.055, .03)): E((.185 + (.17 - z) * .1, s * .078, z), (r, r, r * 1.3))
        E((.215, s * .08, .02), (.048, .032, .02))
        E((-.13, s * .10, .18), (.09, .06, .11)); E((-.135, s * .105, .08), (.036, .034, .06)); E((-.10, s * .105, .02), (.065, .033, .02))
    TL = [(-.29, 0, .27), (-.36, 0, .245), (-.43, .012, .21), (-.50, .025, .18), (-.565, .03, .165), (-.625, .03, .165)]
    for i, c in enumerate(TL): r = (.062, .06, .058, .054, .048, .036)[i]; E(c, (r * 1.15, r, r))
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in P]; bpy.context.view_layer.objects.active = P[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0065; sm = o.modifiers.new('s', 'SMOOTH'); sm.factor = 1; sm.iterations = 9
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); R = link(bpy.data.objects.new('raccoon', me), par); smooth(R)
    n = len(me.vertices); co = np.empty(n * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); x, y, z = co.T; ay = np.abs(y)
    ch = turn(co, -1); xh, yh, zh = ch.T; ayh = np.abs(yh)
    def blob(c, r): d = np.sqrt((((ch - np.array(c, 'f4')) / np.array(r, 'f4')) ** 2).sum(1)); return np.clip((1.12 - d) / .28, 0, 1)
    def both(c, r): return np.maximum(blob(c, r), blob((c[0], -c[1], c[2]), r))
    def ss(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
    mix = lambda L, v, m: L * (1 - m) + v * m
    # how light his coat is at each point (0 black, 1 white), and how long
    L = np.full(n, .46, 'f4'); Ln = np.full(n, .66, 'f4'); body = x < .27
    L = mix(L, .34, ss(z, .33, .41) * body); L = mix(L, .7, (1 - ss(z, .13, .18)) * (ay < .11) * (x > -.22) * (x < .26)); Ln = mix(Ln, .75, ss(z, .33, .41) * body)
    leg = (1 - ss(z, .07, .13)); L = mix(L, .2, leg); Ln = mix(Ln, .2, leg); foot = 1 - ss(z, .025, .045); L = mix(L, .36, foot); Ln = mix(Ln, .1, foot)
    # his tail: five dark rings and a dark tip
    T = np.array(TL, 'f4'); seg = T[1:] - T[:-1]; sl = np.linalg.norm(seg, axis=1); cum = np.concatenate([[0], np.cumsum(sl)]); best = np.full(n, 9., 'f4'); sarc = np.zeros(n, 'f4')
    for i in range(len(seg)):
        t = np.clip(((co - T[i]) @ seg[i]) / (sl[i] ** 2), 0, 1); d = np.linalg.norm(co - (T[i] + t[:, None] * seg[i]), axis=1); k = d < best; best[k] = d[k]; sarc[k] = cum[i] + t[k] * sl[i]
    tail = ss(-x, .27, .31) * (best < .11); ring = ((sarc / .078) % 1 < .44) | (sarc > cum[-1] - .03); L = mix(L, np.where(ring, .07, .72), tail); Ln = mix(Ln, 1, tail)
    # his head: pale, a white muzzle and brows, the black mask, a dark line down his nose, pale-rimmed ears
    hd = ss(xh, .27, .31) * (x > .18); L = mix(L, .54, hd); Ln = mix(Ln, .3, hd); ck = both((.345, .112, .215), (.06, .045, .05)); L = mix(L, .8, ck); Ln = mix(Ln, .8, ck)
    mz = blob((.478, 0, .21), (.066, .055, .04)); L = mix(L, .96, mz); Ln = mix(Ln, .08, mz); br = both((.40, .048, .316), (.042, .042, .02)); L = mix(L, .93, br)
    mk = np.maximum(both((.418, .057, .27), (.043, .048, .03)), both((.385, .09, .252), (.042, .032, .03))); L = mix(L, .04, mk); Ln = mix(Ln, .13, mk)
    st = (ayh < .015) * ss(xh, .37, .40) * ss(zh, .232, .245) * (x > .18); L = mix(L, .16, st * .9)
    er = both((.328, .074, .335), (.026, .042, .05)); L = mix(L, .7, er); L = mix(L, .2, er * (1 - ss(zh, .312, .334))); Ln = mix(Ln, .1, er)
    li = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', li); uv = me.uv_layers.new(name='pat'); uv.data.foreach_set('uv', np.stack([np.clip(L[li], .01, .99), np.full(len(li), .5, 'f4')], 1).ravel())
    g = R.vertex_groups.new(name='len'); [g.add([i], float(w), 'REPLACE') for i, w in enumerate(np.clip(Ln, .02, 1))]
    # what his coat is made of
    def coat(m):
        u = N(m, 'ShaderNodeUVMap'); u.uv_map = 'pat'; sp = N(m, 'ShaderNodeSeparateXYZ'); LK(m, u.outputs[0], sp.inputs[0]); cr = N(m, 'ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .03; e[0].color = lin('#0b0908'); e[1].position = .97; e[1].color = lin('#f1ebdd')
        for p, c in ((.22, '#2a211a'), (.5, '#6e6254'), (.74, '#a8977f')): q = e.new(p); q.color = lin(c)
        LK(m, sp.outputs[0], cr.inputs[0]); return cr
    skin, sb = mat('skin', '#555555', .8); LK(skin, coat(skin).outputs[0], sb.inputs['Base Color'])
    fur = bpy.data.materials.new('fur'); fur.use_nodes = True; nt = fur.node_tree; [nt.nodes.remove(q) for q in list(nt.nodes) if q.type != 'OUTPUT_MATERIAL']; out = [q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'][0]; hb = N(fur, 'ShaderNodeBsdfHairPrincipled'); hb.parametrization = 'COLOR'; hb.inputs['Roughness'].default_value = .5; hb.inputs['Radial Roughness'].default_value = .7; LK(fur, hb.outputs[0], out.inputs[0])
    hi = N(fur, 'ShaderNodeHairInfo'); tip = N(fur, 'ShaderNodeMapRange'); LK(fur, hi.outputs['Intercept'], tip.inputs[0]); tip.inputs[1].default_value = .55; tip.inputs[2].default_value = 1; tip.inputs[3].default_value = 1; tip.inputs[4].default_value = .45
    rn = N(fur, 'ShaderNodeMapRange'); LK(fur, hi.outputs['Random'], rn.inputs[0]); rn.inputs[3].default_value = .62; rn.inputs[4].default_value = 1.3; mu = N(fur, 'ShaderNodeMath', operation='MULTIPLY'); LK(fur, tip.outputs[0], mu.inputs[0]); LK(fur, rn.outputs[0], mu.inputs[1])
    hs = N(fur, 'ShaderNodeHueSaturation'); LK(fur, coat(fur).outputs[0], hs.inputs['Color']); LK(fur, mu.outputs[0], hs.inputs['Value']); LK(fur, hs.outputs[0], hb.inputs['Color'])
    me.materials.append(skin); me.materials.append(fur)
    R.modifiers.new('fur', 'PARTICLE_SYSTEM'); ps = R.particle_systems[0]; s = ps.settings; s.type = 'HAIR'; s.count = FUR[0]; s.hair_length = float(os.environ.get('HL', .0095)); s.hair_step = 5; s.render_step = 4; s.emit_from = 'FACE'; s.use_emit_random = True
    VS = float(os.environ.get('VS', .019)); s.normal_factor = .42 * VS; s.object_align_factor = (-.8 * VS, 0, -.32 * VS); s.factor_random = .12 * VS; s.effector_weights.gravity = 0; s.child_type = 'INTERPOLATED'; s.rendered_child_count = FUR[1]; s.child_percent = 4; s.clump_factor = .2; s.roughness_1 = .01; s.roughness_2 = .018; s.roughness_endpoint = .012
    s.root_radius = 1; s.tip_radius = .15; s.radius_scale = .0016; s.material = 2; ps.vertex_group_length = 'len'
    # his nose, his eyes, his whiskers
    wet, _ = mat('wet', '#07060a', .12, 0, 1); eye, _ = mat('eye', '#0a0604', .03, 0, 1); wh, _ = mat('whisk', '#f3efe6', .4)
    HE = link(bpy.data.objects.new('head', None), par); HE.location = tuple(PV); HE.rotation_euler = (0, 0, HY); hp = lambda p: tuple(np.array(p, 'f4') - PV)
    ball((.02, .021, .016), hp((.53, 0, .237)), wet, HE, n=24)
    for sg in (-1, 1):
        ball(.013, hp((.431, sg * .045, .277)), eye, HE, n=24)
        for k in range(5): a = rad(-24 + k * 12); tube([hp((.492, sg * .027, .216)), hp((.49, sg * .06, .216 + math.sin(a) * .024)), hp((.475, sg * (.105 + .008 * (k % 2)), .213 + math.sin(a) * .06))], .00042, wh, HE, res=2)
    if os.environ.get('MEASURE'):
        dg = bpy.context.evaluated_depsgraph_get(); dg.update(); pp = R.evaluated_get(dg).particle_systems[0].particles; ll = sorted((Vector(q.hair_keys[-1].co) - Vector(q.hair_keys[0].co)).length for q in pp); print('FURLEN', len(ll), round(ll[len(ll) // 2], 4), round(ll[-1], 4)); sys.exit()
    return R
FUR = (int(os.environ.get('FUR', 14000)), int(os.environ.get('KIDS', 34))); HY = rad(float(os.environ.get('HY', 34)))
RC = link(bpy.data.objects.new('RC', None)); RC.location = (.95, -1.3, 0); RC.rotation_euler = (0, 0, rad(-160)); raccoon(RC)
cyl(.033, .12, (.3, -1.72, .06), canM, bev=.003)

cam = bpy.data.cameras.new('c'); co = link(bpy.data.objects.new('c', cam)); sc.camera = co
CAMS = {'rac': ((.42, -3.15, .36), (.98, -1.3, .2), 56, 4), 'face': ((.2, -2.3, .3), (.6, -1.45, .25), 85, 5.6), 'wide': ((2.45, -4.5, 1.1), (.3, -.4, .8), 40, 8)}
loc, at, lens, fs = CAMS[a.cam]; co.location = loc; co.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.dof.use_dof = True; cam.dof.aperture_fstop = fs; cam.dof.focus_distance = (Vector(at) - Vector(loc)).length
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = a.w, a.h; r.threads_mode = 'FIXED'; r.threads = a.th; sc.cycles.samples = a.s; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.sample_clamp_indirect = 6; sc.cycles.caustics_refractive = False; sc.cycles.caustics_reflective = False; sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'
try: sc.view_settings.look = 'Medium High Contrast'
except Exception as e: print('look:', e)
r.filepath = os.path.abspath(a.out); bpy.ops.render.render(write_still=True)
