# NO REFUNDS, A NORMAL RACCOON IN A 3D CITY GAME (the owner, 2027-01-02: "I want my guy to look like a normal raccoon", as the goat of a goat game is a normal goat), by his machine.
# (the machine and the corner: (the owner, 2027-01-02: "Now start from scratch, make him look like a prop in a 3d game like gta"): a worn soda machine on a sunny street corner, Blender's Cycles. The manner only: no other game's mark or brand.)
# python prop.py <out.png> [--cam hero|front|close] [--w --h --s]; needs Blender's Python package (bpy) and tex/ (node tex.js tex)
import sys; sys.dont_write_bytecode = True
import bpy, math, argparse, random, os
import numpy as np
from mathutils import Vector
A = argparse.ArgumentParser(); A.add_argument('out'); A.add_argument('--w', type=int, default=1280); A.add_argument('--h', type=int, default=800); A.add_argument('--s', type=int, default=64); A.add_argument('--cam', default='stand'); A.add_argument('--th', type=int, default=4)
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


# ── the raccoon: his nose to +x, 0.75 long with his tail, built of rounded lumps melted into one skin, then fur; his body, head, legs and tail placed by the pose ──
from mathutils import Matrix, Euler
HP0 = Vector((-.15, 0, .255)); PV = Vector((.27, 0, .235))      # his hips and the root of his neck as he stands
def legs_stand(s, fx=0, hx=0):
    return ([((.185 + fx * .3, s * .078, .17), (.042,) * 3, 'lu'), ((.19 + fx * .7, s * .078, .11), (.034,) * 3, 'lm'), ((.197 + fx, s * .078, .055), (.03, .03, .04), 'll'), ((-.13 + hx * .3, s * .10, .18), (.09, .06, .11), 'lu'), ((-.135 + hx * .8, s * .105, .08), (.036, .034, .06), 'lm')],
            [((.215 + fx, s * .08, .02), 0, 0, False), ((-.10 + hx, s * .105, .02), 0, 0, True)])
def legs_sit(s):
    return ([((.13, s * .075, .36), (.04,) * 3, 'lu'), ((.17, s * .07, .31), (.033,) * 3, 'lm'), ((.2, s * .065, .27), (.03,) * 3, 'll'), ((-.06, s * .12, .11), (.1, .06, .09), 'lu')], [((.228, s * .06, .243), 0, -45, False), ((.06, s * .125, .02), s * 12, 0, True)])
def legs_tall(s):
    return ([((.14, s * .07, .58), (.04,) * 3, 'lu'), ((.2, s * .065, .62), (.033,) * 3, 'lm'), ((.26, s * .06, .66), (.03,) * 3, 'll'), ((-.02, s * .09, .2), (.07, .055, .1), 'lu'), ((-.02, s * .095, .09), (.035, .033, .06), 'lm')], [((.298, s * .06, .692), 0, 55, False), ((.02, s * .095, .02), s * 10, 0, True)])
def legs_drink(s):      # on his break: one paw holds his can by his chin, the other is out, making his point
    hind = [((-.06, s * .12, .11), (.1, .06, .09), 'lu')]; hf = ((.06, s * .125, .02), s * 12, 0, True)
    if s > 0: return (hind + [((.17, .085, .36), (.04,) * 3, 'lu'), ((.21, .095, .352), (.033,) * 3, 'lm'), ((.252, .112, .336), (.03,) * 3, 'll')], [((.287, .124, .33), 0, 64, False), hf])
    return (hind + [((.14, -.082, .37), (.04,) * 3, 'lu'), ((.185, -.105, .357), (.033,) * 3, 'lm'), ((.23, -.135, .345), (.03,) * 3, 'll')], [((.262, -.158, .338), -35, 14, False), hf])
POSES = {
    'drink': dict(BP=62, hip=(-.12, 0, .15), HY=14, HP=4, legs=legs_drink, held=((.316, .128, .398), -20), tail=[(-.25, 0, .09), (-.31, .06, .065), (-.34, .14, .058), (-.33, .22, .056), (-.29, .29, .056), (-.23, .34, .056)], at=((.12, -.8, 0), -90), cam=((.78, -3.0, .45), (.12, -.88, .33), 55, 4)),
    'stand': dict(BP=0, hip=(-.15, 0, .255), HY=34, HP=0, legs=lambda s: legs_stand(s), tail=[(-.29, 0, .27), (-.36, 0, .245), (-.43, .012, .21), (-.50, .025, .18), (-.565, .03, .165), (-.625, .03, .165)], at=((.95, -1.3, 0), -160), cam=((.42, -3.15, .36), (.98, -1.3, .2), 56, 4)),
    'face': dict(BP=0, hip=(-.15, 0, .255), HY=34, HP=4, legs=lambda s: legs_stand(s), tail=[(-.29, 0, .27), (-.36, 0, .245), (-.43, .012, .21), (-.50, .025, .18), (-.565, .03, .165), (-.625, .03, .165)], at=((.95, -1.3, 0), -160), cam=((.2, -2.3, .3), (.6, -1.45, .25), 85, 5.6)),
    'walk': dict(BP=0, hip=(-.15, 0, .255), HY=24, HP=6, can=1, legs=lambda s: legs_stand(s, .055 * s, -.05 * s), tail=[(-.29, 0, .28), (-.36, 0, .275), (-.43, 0, .27), (-.50, .01, .27), (-.565, .02, .28), (-.625, .03, .3)], at=((.2, -1.45, 0), -165), cam=((-.75, -3.5, .34), (.1, -1.47, .2), 56, 4)),
    'sit': dict(BP=62, hip=(-.12, 0, .15), HY=38, HP=2, legs=legs_sit, tail=[(-.25, 0, .09), (-.33, .04, .065), (-.40, .10, .058), (-.44, .18, .056), (-.45, .26, .056), (-.43, .33, .056)], at=((.9, -1.25, 0), -150), cam=((.35, -2.9, .42), (.84, -1.28, .3), 52, 4)),
    'tall': dict(BP=78, hip=(-.02, 0, .26), HY=-76, HP=8, legs=legs_tall, tail=[(-.12, 0, .2), (-.2, 0, .12), (-.28, .02, .075), (-.36, .05, .058), (-.44, .07, .056), (-.5, .08, .06)], at=((.31, -.80, 0), 90), cam=((2.45, -1.75, .62), (.36, -.68, .5), 50, 5.6))}
def raccoon(par, Q):
    Mb = Euler((0, -rad(Q['BP']), 0)).to_matrix(); Ob = Vector(Q['hip']); bp = lambda p: Ob + Mb @ (Vector(p) - HP0)
    Mh = Euler((0, -rad(Q['HP']), rad(Q['HY']))).to_matrix(); Oh = bp(PV); hq = lambda p: Oh + Mh @ (Vector(p) - PV); I3 = Matrix.Identity(3)
    P, LU = [], []
    def E(c, r, M=I3, cat='b'): bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, radius=1, location=tuple(c), rotation=tuple(M.to_euler())); o = bpy.context.object; o.scale = r; P.append(o); LU.append((np.array(c, 'f4'), np.array(M, 'f4'), np.array(r, 'f4'), cat))
    for c, r in (((-.15, 0, .255), (.165, .145, .155)), ((-.02, 0, .25), (.17, .143, .152)), ((.1, 0, .23), (.16, .132, .14)), ((.19, 0, .215), (.125, .115, .12)), ((.27, 0, .23), (.09, .085, .09))): E(bp(c), r, Mb)
    E(hq((.36, 0, .25)), (.092, .098, .082), Mh, 'h'); E(hq((.462, 0, .226)), (.07, .036, .032), Mh @ Euler((0, rad(8), 0)).to_matrix(), 'h'); E(hq((.40, 0, .215)), (.06, .058, .04), Mh, 'h')
    toe, _ = mat('toe', '#241f1d', .55); claw, _ = mat('claw', '#0d0b0a', .3)
    for s in (-1, 1):
        E(hq((.352, s * .085, .222)), (.055, .045, .05), Mh, 'h'); E(hq((.328, s * .074, .334)), (.015, .03, .042), Mh @ Euler((rad(-s * 16), 0, 0)).to_matrix(), 'h')
        lumps, feet = Q['legs'](s)
        for c, r, cat in lumps: E(c, r, I3, cat)
        for c, yaw, pitch, hind in feet:      # a foot: a pad and five dark toes, each with a claw
            M = Euler((0, -rad(pitch), rad(yaw))).to_matrix(); ln = .06 if hind else .044; E(c, (ln, .031, .019), M, 'f')
            for k in range(-2, 3):
                Mk = M @ Euler((0, 0, rad(k * (8 if hind else 13)))).to_matrix(); tc = Vector(c) + M @ Vector((ln * .72, k * (.0112 if hind else .0105), -.004)) + Mk @ Vector((.013 - abs(k) * .002, 0, 0))
                ball((.0125, .0058, .0054), tuple(tc), toe, par, tuple(Mk.to_euler()), 16); ball((.0036, .0015, .0018), tuple(tc + Mk @ Vector((.0135, 0, -.0022))), claw, par, tuple(Mk.to_euler()), 10)
    TL = Q['tail']
    for i, c in enumerate(TL): r = (.062, .06, .058, .054, .048, .036)[i]; E(c, (r * 1.15, r, r), I3, 't')
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in P]; bpy.context.view_layer.objects.active = P[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0065; sm = o.modifiers.new('s', 'SMOOTH'); sm.factor = 1; sm.iterations = 12
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); R = link(bpy.data.objects.new('raccoon', me), par); smooth(R)
    n = len(me.vertices); co = np.empty(n * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    # which lump each point of his skin belongs to, softly
    W = np.stack([np.exp(-3 * ((((co - c) @ M) / r) ** 2).sum(1)) for c, M, r, _ in LU]); W /= W.sum(0) + 1e-12; cats = [q[3] for q in LU]; gate = lambda k: W[[i for i, c in enumerate(cats) if c == k]].sum(0)
    ATT = {'b': (.46, .66), 'h': (.54, .44), 'lu': (.42, .55), 'lm': (.26, .26), 'll': (.2, .18), 'f': (.27, .1), 't': (.7, 1)}
    L = sum(W[i] * ATT[c][0] for i, c in enumerate(cats)).astype('f4'); Ln = sum(W[i] * ATT[c][1] for i, c in enumerate(cats)).astype('f4')
    def ss(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
    mix = lambda L, v, m: L * (1 - m) + v * m
    cb = (co - np.array(Ob, 'f4')) @ np.array(Mb, 'f4') + np.array(HP0, 'f4'); xb, yb, zb = cb.T; bw = ss(gate('b'), .3, .6)
    L = mix(L, .34, ss(zb, .33, .41) * bw); Ln = mix(Ln, .78, ss(zb, .33, .41) * bw); L = mix(L, .7, (1 - ss(zb, .13, .18)) * (np.abs(yb) < .11) * (xb > -.22) * (xb < .26) * bw)
    # his tail: dark rings and a dark tip
    T = np.array(TL, 'f4'); seg = T[1:] - T[:-1]; sl = np.linalg.norm(seg, axis=1); cum = np.concatenate([[0], np.cumsum(sl)]); best = np.full(n, 9., 'f4'); sarc = np.zeros(n, 'f4')
    for i in range(len(seg)):
        t = np.clip(((co - T[i]) @ seg[i]) / (sl[i] ** 2), 0, 1); d = np.linalg.norm(co - (T[i] + t[:, None] * seg[i]), axis=1); k = d < best; best[k] = d[k]; sarc[k] = cum[i] + t[k] * sl[i]
    tw = ss(gate('t'), .35, .6) * ss(sarc, .0, .03); ring = ((sarc / .078) % 1 < .44) | (sarc > cum[-1] - .03); L = mix(L, np.where(ring, .07, .72), tw)
    # his head: a white muzzle and brows, the black mask, a dark line down his nose, ears pale with a dark root
    ch = (co - np.array(Oh, 'f4')) @ np.array(Mh, 'f4') + np.array(PV, 'f4'); xh, yh, zh = ch.T; hw = ss(gate('h'), .3, .6)
    def blob(c, r): d = np.sqrt((((ch - np.array(c, 'f4')) / np.array(r, 'f4')) ** 2).sum(1)); return np.clip((1.12 - d) / .28, 0, 1) * hw
    def both(c, r): return np.maximum(blob(c, r), blob((c[0], -c[1], c[2]), r))
    ck = both((.345, .112, .215), (.06, .045, .05)); L = mix(L, .8, ck); Ln = mix(Ln, .85, ck)
    mz = blob((.478, 0, .21), (.066, .055, .04)); L = mix(L, .96, mz); Ln = mix(Ln, .17, mz); br = both((.40, .048, .316), (.042, .042, .02)); L = mix(L, .93, br)
    mk = np.maximum(both((.418, .057, .27), (.043, .048, .03)), both((.385, .09, .252), (.042, .032, .03))); L = mix(L, .04, mk); Ln = mix(Ln, .27, mk)
    st = (np.abs(yh) < .015) * ss(xh, .37, .40) * ss(zh, .232, .245) * hw; L = mix(L, .16, st * .9)
    er = both((.328, .074, .337), (.026, .042, .052)); L = mix(L, .78, er); L = mix(L, .16, er * (1 - ss(zh, .31, .335))); Ln = mix(Ln, .1, er)
    li = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', li); uv = me.uv_layers.new(name='pat'); uv.data.foreach_set('uv', np.stack([np.clip(L[li], .01, .99), np.full(len(li), .5, 'f4')], 1).ravel())
    g = R.vertex_groups.new(name='len'); [g.add([i], float(w), 'REPLACE') for i, w in enumerate(np.clip(Ln, .02, 1))]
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
    R.modifiers.new('fur', 'PARTICLE_SYSTEM'); ps = R.particle_systems[0]; s = ps.settings; s.type = 'HAIR'; s.count = FUR[0]; s.hair_step = 5; s.render_step = 4; s.emit_from = 'FACE'; s.use_emit_random = True
    VS = float(os.environ.get('VS', .019)); al = Mb @ Vector((-.8, 0, -.32)); s.normal_factor = .46 * VS; s.object_align_factor = tuple(al * VS); s.factor_random = .16 * VS; s.effector_weights.gravity = 0; s.child_type = 'INTERPOLATED'; s.rendered_child_count = FUR[1]; s.child_percent = 4; s.clump_factor = .2; s.roughness_1 = .01; s.roughness_2 = .018; s.roughness_endpoint = .012
    s.root_radius = 1; s.tip_radius = .15; s.radius_scale = .0016; s.material = 2; ps.vertex_group_length = 'len'
    # his nose, his eyes, his whiskers, and what he carries
    wet, _ = mat('wet', '#07060a', .14, 0, 1); eye, _ = mat('eye', '#120904', .03, 0, 1); wh, _ = mat('whisk', '#e9e4d8', .4)
    HE = link(bpy.data.objects.new('head', None), par); HE.location = Oh; HE.rotation_euler = Mh.to_euler(); hp = lambda p: tuple(Vector(p) - PV)
    ball((.017, .0185, .0135), hp((.529, 0, .2365)), wet, HE, n=24)
    for sg in (-1, 1):
        ball(.0115, hp((.4305, sg * .045, .277)), eye, HE, n=24)
        for k in range(6): a = rad(-26 + k * 10); tube([hp((.494, sg * .026, .214)), hp((.492, sg * .055, .214 + math.sin(a) * .02)), hp((.48, sg * (.098 + .008 * (k % 2)), .21 + math.sin(a) * .055))], .00028, wh, HE, res=2)
    if Q.get('can'): cyl(.033, .12, hp((.522, 0, .2)), canM, HE, rot=(pi / 2, 0, 0), bev=.003)
    if Q.get('held'): cyl(.033, .12, Q['held'][0], canM, par, rot=(0, rad(Q['held'][1]), 0), bev=.003)
    return R
FUR = (int(os.environ.get('FUR', 14000)), int(os.environ.get('KIDS', 34))); Q = POSES[a.cam]
RC = link(bpy.data.objects.new('RC', None)); RC.location = Q['at'][0]; RC.rotation_euler = (0, 0, rad(Q['at'][1])); raccoon(RC, Q)
cyl(.033, .12, (.3, -1.72, .06), canM, bev=.003)

cam = bpy.data.cameras.new('c'); co = link(bpy.data.objects.new('c', cam)); sc.camera = co
loc, at, lens, fs = Q['cam']; co.location = loc; co.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.dof.use_dof = True; cam.dof.aperture_fstop = fs; cam.dof.focus_distance = (Vector(at) - Vector(loc)).length
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = a.w, a.h; r.threads_mode = 'FIXED'; r.threads = a.th; sc.cycles.samples = a.s; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.sample_clamp_indirect = 6; sc.cycles.caustics_refractive = False; sc.cycles.caustics_reflective = False; sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'
try: sc.view_settings.look = 'Medium High Contrast'
except Exception as e: print('look:', e)
r.filepath = os.path.abspath(a.out); bpy.ops.render.render(write_still=True)
