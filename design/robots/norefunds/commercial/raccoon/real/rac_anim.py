# NO REFUNDS MOVES (the owner, 2027-01-02: "actual moving hands and gestures that would be real casual and have the camera pan and like another coworker"): the normal raccoon on bones, his hands jointed, talking on his break; the camera a coworker walking up.
# STILLS="0,2.3" python rac_anim.py <out dir> : single moments; FR="0-161" python rac_anim.py <out dir> : frames, 12 a second. INS=1 : the piece in the middle (64 frames) where the background bursts. Needs v/lines.json (voice.py), tex/ (tex.js) and, for INS, plate/ and tex/slice_o.png (node mont.js plate tex).
# The finished clip: this file's frames 0-57, the INS frames, rac_run.py's frames, then this file's frames 58-161; its sound is snd.py.
# (the still pictures: (the owner, 2027-01-02: "I want my guy to look like a normal raccoon", as the goat of a goat game is a normal goat), by his machine.
# (the machine and the corner: (the owner, 2027-01-02: "Now start from scratch, make him look like a prop in a 3d game like gta"): a worn soda machine on a sunny street corner, Blender's Cycles. The manner only: no other game's mark or brand.)
# python prop.py <out.png> [--cam hero|front|close] [--w --h --s]; needs Blender's Python package (bpy) and tex/ (node tex.js tex)
import sys; sys.dont_write_bytecode = True
import bpy, math, argparse, random, os
import numpy as np
from mathutils import Vector
A = argparse.ArgumentParser(); A.add_argument('out'); A.add_argument('--w', type=int, default=1280); A.add_argument('--h', type=int, default=800); A.add_argument('--s', type=int, default=64); A.add_argument('--cam', default='x'); A.add_argument('--th', type=int, default=4)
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
    sodacan((-.25, -.47, .225), (pi / 2, 0, rad(78)), P)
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
    sodacan((.28, .18, 1.95), (0, 0, rad(200)), P)
    box(.8, .5, .05, (0, .05, 1.91), dark, .01, P)       # the grille on his top
    tube([(.3, .4, .2), (.5, .5, .06), (.9, .56, .05), (1.25, .58, .3)], .012, rubber, P)
canM, cb = mat('can', '#ffffff', .28, .9); pic(canM, cb, 'can.png', crop=(1, 2, 0, -1))
# ── a real RE-FRESH can, BURNT ORANGE (the owner, 2027-01-02: "It also needs to have like actual soda cans ... his own brand of soda cans as well"): the studio's own can (../../../studio/canlib.py: pressed aluminium, a lid with its tab) in its approved label (node ../../../studio/labels.js lab fire) ──
import sys, types; sys.path.insert(0, os.path.normpath(HERE + '/../../../studio')); sys.path.insert(0, HERE); import canlib
def sodacan(loc, rot=(0, 0, 0), par=None, opened=False, spin=0):      # 0.066 across, 0.114 high, placed by its middle, its name turned by 'spin'
    root = canlib.build(types.SimpleNamespace(labels=HERE + '/lab', el='fire', dry=True, open=opened, part='all', swell=0, tab=0)); Hh = link(bpy.data.objects.new('canH', None), par); Hh.location = loc; Hh.rotation_euler = rot; root.parent = Hh; root.scale = (.066,) * 3; root.location = (0, 0, -.057); root.rotation_euler = (0, 0, spin); return Hh

# ── the corner he stands on ──
box(16, 3.6, .2, (0, -.9, -.1), slabs(), 0); box(16, .2, .2, (0, -2.8, -.1), rough_wall('kerb', '#c23a2a', .2, 40, .2), .02); box(16, 7, .2, (0, -6.4, -.27), rough_wall('tar', '#2b2c30', 0, 120, .5), 0)
box(16, .3, 4.4, (0, .75, 2.2), rough_wall('stucco', '#efe4cc', .35), 0); box(16, .32, 1.05, (0, .745, .525), rough_wall('band', '#2f9c96', .6), 0); box(16, .34, .06, (0, .74, 1.07), rough_wall('trim', '#f4ecd8', 0), .01)
shut, _ = mat('shut', '#74858c', .45, .6)
for i in range(33): box(2.3, .04, .07, (-3.0, .585, .06 + i * .08), shut, .012)
box(2.5, .1, .12, (-3.0, .58, 2.74), steel, .01); [box(.1, .1, 2.8, (x, .58, 1.4), steel, .01) for x in (-4.2, -1.8)]
cyl(.055, 4.4, (2.05, .53, 2.2), rough_wall('pipe', '#efe4cc', .4), bev=0); box(.4, .16, .55, (2.75, .52, 1.45), mat('meter', '#8b9094', .5, .7)[0], .015); tube([(2.75, .52, 1.18), (2.75, .52, .6), (2.75, .55, .1)], .018, steel)
b1 = box(.55, .42, .36, (-1.05, -.02, .18), kraft, .012, rot=(0, 0, rad(14))); box(.4, .3, .26, (-1.0, -.04, .49), kraft, .012, rot=(0, rad(5), rad(-20)))
o = ball((.27, .25, .2), (1.12, .05, .19), bag, n=72); t = bpy.data.textures.new('c', 'CLOUDS'); t.noise_scale = .1; t.noise_depth = 3; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = .1; ball((.06, .05, .08), (1.12, .05, .4), bag, n=16)
for x, y, t in ((.12, -1.95, 20), (-.6, -1.45, 110), (1.75, -.7, -40)): sodacan((x, y, .033), (pi / 2, 0, rad(t)), None, False, rad(t * 3))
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


# ── the raccoon on bones: sat up on his break, his nose to +x ──
from mathutils import Matrix, Euler, Quaternion
import json
HP0 = Vector((-.15, 0, .255)); PV = Vector((.27, 0, .235)); FPS = 12; I3 = Matrix.Identity(3); deg = math.degrees
ENVOBJ = list(sc.objects)
RC = link(bpy.data.objects.new('RC', None)); RC.location = (.12, -.8, 0); RC.rotation_euler = (0, 0, rad(-90))
Mb = Euler((0, -rad(62), 0)).to_matrix(); Ob = Vector((-.12, 0, .15)); bp = lambda p: Ob + Mb @ (Vector(p) - HP0); Oh = bp(PV); hq = lambda p: Oh + (Vector(p) - PV)
P, LU, ARMS = [], [], {}
def E(c, r, M=I3, cat='b', bone='hips'): bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, radius=1, location=tuple(c), rotation=tuple(M.to_euler())); o = bpy.context.object; o.scale = r; P.append(o); LU.append((np.array(c, 'f4'), np.array(M, 'f4'), np.array(r, 'f4'), cat, bone))
for i, (c, r) in enumerate((((-.15, 0, .255), (.165, .145, .155)), ((-.02, 0, .25), (.17, .143, .152)), ((.1, 0, .23), (.16, .132, .14)), ((.19, 0, .215), (.125, .115, .12)), ((.27, 0, .23), (.09, .085, .09)))): E(bp(c), r, Mb, 'b', 'hips' if i < 1 else 'spine')
E(hq((.36, 0, .25)), (.092, .098, .082), I3, 'h', 'head'); E(hq((.462, 0, .226)), (.07, .036, .032), Euler((0, rad(8), 0)).to_matrix(), 'h', 'head'); E(hq((.40, 0, .215)), (.06, .058, .04), I3, 'h', 'head')
toe, _ = mat('toe', '#241f1d', .55); claw, _ = mat('claw', '#0d0b0a', .3)
for s in (-1, 1):
    sx = '.L' if s > 0 else '.R'
    E(hq((.352, s * .085, .222)), (.055, .045, .05), I3, 'h', 'head'); E(hq((.328, s * .074, .334)), (.015, .03, .042), Euler((rad(-s * 16), 0, 0)).to_matrix(), 'h', 'head')
    E((-.06, s * .12, .11), (.1, .06, .09), I3, 'lu'); M = Euler((0, 0, rad(s * 12))).to_matrix(); c = Vector((.06, s * .125, .02)); E(c, (.06, .031, .019), M, 'f')
    for k in range(-2, 3):
        Mk = M @ Euler((0, 0, rad(k * 8))).to_matrix(); tc = c + M @ Vector((.043, k * .0112, -.004)) + Mk @ Vector((.013 - abs(k) * .002, 0, 0)); ball((.0125, .0058, .0054), tuple(tc), toe, RC, tuple(Mk.to_euler()), 16); ball((.0036, .0015, .0018), tuple(tc + Mk @ Vector((.0135, 0, -.0022))), claw, RC, tuple(Mk.to_euler()), 10)
    # an arm: shoulder, elbow, wrist, and the palm of his hand
    S = Vector((.12, s * .085, .40)); El = Vector((.192, s * .115, .272)); Wr = Vector((.345, s * .09, .232));      # arms long enough to reach his mouth (0.31; at 0.21 the can stopped at his chin)
    d = (Wr - El).normalized(); n = (Vector((0, 0, -1)) - d * d.dot(Vector((0, 0, -1)))).normalized(); ac = n.cross(d)
    E(S.lerp(El, .3), (.045,) * 3, I3, 'lu', 'armU' + sx); E(S.lerp(El, .68), (.04,) * 3, I3, 'lu', 'armU' + sx); E(El, (.037,) * 3, I3, 'lm', 'armL' + sx); E(El.lerp(Wr, .34), (.033,) * 3, I3, 'lm', 'armL' + sx); E(El.lerp(Wr, .67), (.03,) * 3, I3, 'lm', 'armL' + sx); E(Wr, (.028,) * 3, I3, 'll', 'armL' + sx)
    E(Wr + d * .024, (.03, .027, .013), Matrix((d, ac, n)).transposed(), 'f', 'hand' + sx); ARMS[s] = (S, El, Wr, d, n, ac)
TL = [(-.25, 0, .09), (-.31, .06, .065), (-.34, .14, .058), (-.33, .22, .056), (-.29, .29, .056), (-.23, .34, .056)]
for i, c in enumerate(TL): r = (.062, .06, .058, .054, .048, .036)[i]; E(c, (r * 1.15, r, r), I3, 't')
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in P]; bpy.context.view_layer.objects.active = P[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0065; sm = o.modifiers.new('s', 'SMOOTH'); sm.factor = 1; sm.iterations = 12
me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); R = link(bpy.data.objects.new('raccoon', me), RC); smooth(R)
n_ = len(me.vertices); co = np.empty(n_ * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
W = np.stack([np.exp(-3 * ((((co - c) @ M) / r) ** 2).sum(1)) for c, M, r, _, _ in LU]); W /= W.sum(0) + 1e-12; cats = [q[3] for q in LU]; gate = lambda k: W[[i for i, c in enumerate(cats) if c == k]].sum(0)
ATT = {'b': (.46, .66), 'h': (.54, .44), 'lu': (.42, .55), 'lm': (.26, .26), 'll': (.2, .18), 'f': (.24, .1), 't': (.7, 1)}
L = sum(W[i] * ATT[c][0] for i, c in enumerate(cats)).astype('f4'); Ln = sum(W[i] * ATT[c][1] for i, c in enumerate(cats)).astype('f4')
def ss(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
mix = lambda L, v, m: L * (1 - m) + v * m
cb = (co - np.array(Ob, 'f4')) @ np.array(Mb, 'f4') + np.array(HP0, 'f4'); xb, yb, zb = cb.T; bw = ss(gate('b'), .3, .6)
L = mix(L, .34, ss(zb, .33, .41) * bw); Ln = mix(Ln, .78, ss(zb, .33, .41) * bw); L = mix(L, .7, (1 - ss(zb, .13, .18)) * (np.abs(yb) < .11) * (xb > -.22) * (xb < .26) * bw)
T = np.array(TL, 'f4'); seg = T[1:] - T[:-1]; sl = np.linalg.norm(seg, axis=1); cum = np.concatenate([[0], np.cumsum(sl)]); best = np.full(n_, 9., 'f4'); sarc = np.zeros(n_, 'f4')
for i in range(len(seg)):
    t = np.clip(((co - T[i]) @ seg[i]) / (sl[i] ** 2), 0, 1); dd = np.linalg.norm(co - (T[i] + t[:, None] * seg[i]), axis=1); k = dd < best; best[k] = dd[k]; sarc[k] = cum[i] + t[k] * sl[i]
tw = ss(gate('t'), .35, .6) * ss(sarc, .0, .03); ring = ((sarc / .078) % 1 < .44) | (sarc > cum[-1] - .03); L = mix(L, np.where(ring, .07, .72), tw)
ch = (co - np.array(Oh, 'f4')) + np.array(PV, 'f4'); xh, yh, zh = ch.T; hw = ss(gate('h'), .3, .6)
def blob(c, r): d = np.sqrt((((ch - np.array(c, 'f4')) / np.array(r, 'f4')) ** 2).sum(1)); return np.clip((1.12 - d) / .28, 0, 1) * hw
def both(c, r): return np.maximum(blob(c, r), blob((c[0], -c[1], c[2]), r))
ck = both((.345, .112, .215), (.06, .045, .05)); L = mix(L, .8, ck); Ln = mix(Ln, .85, ck)
mz = blob((.478, 0, .21), (.066, .055, .04)); L = mix(L, .96, mz); Ln = mix(Ln, .17, mz); br = both((.40, .048, .316), (.042, .042, .02)); L = mix(L, .93, br)
mk = np.maximum(both((.418, .057, .27), (.043, .048, .03)), both((.385, .09, .252), (.042, .032, .03))); L = mix(L, .04, mk); Ln = mix(Ln, .27, mk)
st = (np.abs(yh) < .015) * ss(xh, .37, .40) * ss(zh, .232, .245) * hw; L = mix(L, .16, st * .9)
er = both((.328, .074, .337), (.026, .042, .052)); L = mix(L, .78, er); L = mix(L, .16, er * (1 - ss(zh, .31, .335))); Ln = mix(Ln, .1, er)
li = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', li); uv = me.uv_layers.new(name='pat'); uv.data.foreach_set('uv', np.stack([np.clip(L[li], .01, .99), np.full(len(li), .5, 'f4')], 1).ravel())
g = R.vertex_groups.new(name='len'); [g.add([i], float(w), 'REPLACE') for i, w in enumerate(np.clip(Ln, .02, 1))]
bones = sorted(set(q[4] for q in LU))
for bn in bones:      # each bone takes the skin of its lumps
    w = W[[i for i, q in enumerate(LU) if q[4] == bn]].sum(0); vg = R.vertex_groups.new(name=bn); [vg.add([int(i)], float(w[i]), 'REPLACE') for i in np.nonzero(w > .01)[0]]
# ── his bones ──
ad = bpy.data.armatures.new('rig'); ARM = link(bpy.data.objects.new('rig', ad), RC); bpy.context.view_layer.objects.active = ARM; ARM.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
def bone(name, h, t, parent=None, z=None, connect=False):
    b = ad.edit_bones.new(name); b.head = h; b.tail = t
    if parent: b.parent = ad.edit_bones[parent]; b.use_connect = connect
    if z is not None: b.align_roll(Vector(z))
bone('hips', Ob, Ob + Vector((0, 0, .08))); chest = bp((.19, 0, .215)); sy = (chest - Ob).normalized(); bone('spine', Ob, chest, 'hips', (-sy.z, 0, sy.x)); bone('head', Oh, Oh + Vector((.1, 0, 0)), 'spine', (0, 0, 1)); bone('jaw', hq((.425, 0, .205)), hq((.52, 0, .198)), 'head', (0, 0, 1))
FK = {}
for s in (-1, 1):
    sx = '.L' if s > 0 else '.R'; S, El, Wr, d, n, ac = ARMS[s]; bone('armU' + sx, S, El, 'spine', n); bone('armL' + sx, El, Wr, 'armU' + sx, n, True); bone('hand' + sx, Wr, Wr + d * .045, 'armL' + sx, n, True)
    for k in range(5):      # five fingers, two joints each; 0 is his thumb
        j = k - 2; fan = Matrix.Rotation(rad(j * 9 - (24 if k == 0 else 0)) * s, 3, n); dr = fan @ d; kn = Wr + d * (.046 if k else .03) + ac * (j * .0098 * s) + n * .002; mid = kn + dr * .02; tip = mid + dr * .017
        bone('fa%d%s' % (k, sx), kn, mid, 'hand' + sx, n); bone('fb%d%s' % (k, sx), mid, tip, 'fa%d%s' % (k, sx), n, True); FK[(s, k)] = (kn, mid, tip, dr)
bpy.ops.object.mode_set(mode='OBJECT')
def bparent(o, bn): bl = ad.bones[bn]; o.parent = ARM; o.parent_type = 'BONE'; o.parent_bone = bn; o.matrix_parent_inverse = (bl.matrix_local @ Matrix.Translation((0, bl.length, 0))).inverted(); return o
for (s, k), (kn, mid, tip, dr) in FK.items():
    sx = '.L' if s > 0 else '.R'; n = ARMS[s][4]; Mf = Matrix((dr, n.cross(dr), n)).transposed(); e = tuple(Mf.to_euler())
    bparent(ball((.0135, .0062, .0056), tuple((kn + mid) / 2), toe, ARM, e, 16), 'fa%d%s' % (k, sx)); bparent(ball((.0115, .0056, .005), tuple((mid + tip) / 2), toe, ARM, e, 16), 'fb%d%s' % (k, sx)); bparent(ball((.0034, .0015, .0018), tuple(tip + dr * .002 - n * .001), claw, ARM, e, 10), 'fb%d%s' % (k, sx))
am = R.modifiers.new('arm', 'ARMATURE'); am.object = ARM
# ── his coat ──
def coat(m):
    u = N(m, 'ShaderNodeUVMap'); u.uv_map = 'pat'; sp = N(m, 'ShaderNodeSeparateXYZ'); LK(m, u.outputs[0], sp.inputs[0]); cr = N(m, 'ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .03; e[0].color = lin('#0b0908'); e[1].position = .97; e[1].color = lin('#f1ebdd')
    for p, c in ((.22, '#2a211a'), (.5, '#6e6254'), (.74, '#a8977f')): q = e.new(p); q.color = lin(c)
    LK(m, sp.outputs[0], cr.inputs[0]); return cr
skin, sb = mat('skin', '#555555', .8); LK(skin, coat(skin).outputs[0], sb.inputs['Base Color'])
fur = bpy.data.materials.new('fur'); fur.use_nodes = True; nt = fur.node_tree; [nt.nodes.remove(q) for q in list(nt.nodes) if q.type != 'OUTPUT_MATERIAL']; out = [q for q in nt.nodes if q.type == 'OUTPUT_MATERIAL'][0]; hb = N(fur, 'ShaderNodeBsdfHairPrincipled'); hb.parametrization = 'COLOR'; hb.inputs['Roughness'].default_value = .5; hb.inputs['Radial Roughness'].default_value = .7; LK(fur, hb.outputs[0], out.inputs[0])
hi = N(fur, 'ShaderNodeHairInfo'); tip_ = N(fur, 'ShaderNodeMapRange'); LK(fur, hi.outputs['Intercept'], tip_.inputs[0]); tip_.inputs[1].default_value = .55; tip_.inputs[2].default_value = 1; tip_.inputs[3].default_value = 1; tip_.inputs[4].default_value = .45
rn = N(fur, 'ShaderNodeMapRange'); LK(fur, hi.outputs['Random'], rn.inputs[0]); rn.inputs[3].default_value = .62; rn.inputs[4].default_value = 1.3; mu = N(fur, 'ShaderNodeMath', operation='MULTIPLY'); LK(fur, tip_.outputs[0], mu.inputs[0]); LK(fur, rn.outputs[0], mu.inputs[1])
hs = N(fur, 'ShaderNodeHueSaturation'); LK(fur, coat(fur).outputs[0], hs.inputs['Color']); LK(fur, mu.outputs[0], hs.inputs['Value']); LK(fur, hs.outputs[0], hb.inputs['Color'])
VS = .019
def furify(o, count, kids, al):
    o.data.materials.append(skin); o.data.materials.append(fur); o.modifiers.new('fur', 'PARTICLE_SYSTEM'); ps = o.particle_systems[0]; s = ps.settings; s.type = 'HAIR'; s.count = count; s.hair_step = 5; s.render_step = 4; s.emit_from = 'FACE'; s.use_emit_random = True
    s.normal_factor = .46 * VS; s.object_align_factor = tuple(Vector(al) * VS); s.factor_random = .16 * VS; s.effector_weights.gravity = 0; s.child_type = 'INTERPOLATED'; s.rendered_child_count = kids; s.child_percent = 4; s.clump_factor = .2; s.roughness_1 = .01; s.roughness_2 = .018; s.roughness_endpoint = .012
    s.root_radius = 1; s.tip_radius = .15; s.radius_scale = .0016; s.material = 2; ps.vertex_group_length = 'len'
furify(R, int(os.environ.get('FUR', 12000)), int(os.environ.get('KIDS', 30)), Mb @ Vector((-.8, 0, -.32)))
# ── his nose, eyes, whiskers, his jaw, and his can ──
wet, _ = mat('wet', '#07060a', .14, 0, 1); eye, _ = mat('eye', '#120904', .03, 0, 1); wh, _ = mat('whisk', '#e9e4d8', .4); gum, _ = mat('gum', '#2a070c', .5)
bparent(ball((.017, .0185, .0135), tuple(hq((.529, 0, .2365))), wet, ARM, n=24), 'head'); EYES = []
for sg in (-1, 1):
    EYES.append(bparent(ball(.0115, tuple(hq((.4305, sg * .045, .277))), eye, ARM, n=24), 'head'))
    for k in range(6): a_ = rad(-26 + k * 10); bparent(tube([tuple(hq((.494, sg * .026, .214))), tuple(hq((.492, sg * .055, .214 + math.sin(a_) * .02))), tuple(hq((.48, sg * (.098 + .008 * (k % 2)), .21 + math.sin(a_) * .055)))], .00028, wh, ARM, res=2), 'head')
bparent(ball((.04, .022, .008), tuple(hq((.478, 0, .2))), gum, ARM, n=20), 'head')
jw = ball((.05, .029, .012), tuple(hq((.476, 0, .1955))), skin, ARM, n=24); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); jw.data.materials.clear(); u2 = jw.data.uv_layers.new(name='pat'); u2.data.foreach_set('uv', np.tile(np.array([.93, .5], 'f4'), len(jw.data.loops))); g2 = jw.vertex_groups.new(name='len'); g2.add(list(range(len(jw.data.vertices))), .17, 'REPLACE'); furify(jw, 900, 24, (-.8, 0, -.5)); bparent(jw, 'jaw')
S, El, Wr, d, n, ac = ARMS[1]; cc = Wr + d * .03 + n * .043; Mc = Matrix((d, ac.cross(d), ac)).transposed(); CAN = bparent(sodacan(tuple(cc), tuple(Mc.to_euler()), ARM, True, rad(float(os.environ.get('SPIN', 270)))), 'hand.L')
# ── what he does: each part's places in time, eased between ──
LN = json.load(open(HERE + '/v/lines.json')); END = 13.5; SIPT = 12.9; SAY = ((2.5, LN[0]), (5.8, LN[1]), (8.7, LN[2]), (10.6, LN[3]))      # his lines: the owner's picks from the interview (2027-01-02) and the owner's own "Listen, don't take my word for it"
def track(keys):
    ts = [k[0] for k in keys]; vs = [np.array(k[1], 'f8').ravel() for k in keys]
    def f(t):
        if t <= ts[0]: return vs[0]
        for i in range(len(ts) - 1):
            if t <= ts[i + 1]: u = (t - ts[i]) / (ts[i + 1] - ts[i]); u = u * u * (3 - 2 * u); return vs[i] * (1 - u) + vs[i + 1] * u
        return vs[-1]
    return f
nrm = lambda v: Vector(v).normalized()
def hold(pos, d, up): d = nrm(d); return (tuple(pos), tuple(d), tuple(d.cross(nrm(up)).normalized()))        # his left hand round the can: the can stands along 'up'
def sipat(pitch, tilt=.6):      # where his left wrist must be for the can's rim to rest on his lower lip: the can leans back toward him by 'tilt', the lowest point of its rim at his lip, his head nodded by 'pitch'
    Mh = Euler((0, -rad(pitch), 0)).to_matrix(); ul = Vector((-math.sin(tilt), 0, math.cos(tilt))); pl = Vector((ul.z, 0, -ul.x)); canc = Oh + Mh @ (Vector((.527, 0, .201)) + pl * .034 - ul * .057 - PV); up = Mh @ ul; d = nrm((.7, -.68, .22)); d = (d - up * d.dot(up)).normalized(); n = d.cross(up).normalized(); return (tuple(canc - d * .03 - n * .043), tuple(d), tuple(n))
    mouth = Oh + Euler((0, -rad(pitch), 0)).to_matrix() @ (Vector((.518, 0, .2)) - PV); up = nrm((-.62, 0, .78)); d = nrm((.7, -.68, .22)); d = (d - up * d.dot(up)).normalized(); n = d.cross(up).normalized(); canc = mouth - up * .052 + Vector((.012, 0, 0)); return (tuple(canc - d * .03 - n * .043), tuple(d), tuple(n))
SIPN = -4; SIP = sipat(SIPN); LOW = hold((.275, .105, .33), (.85, -.35, .35), (.08, .04, 1)); LOOK = hold((.28, .10, .362), (.85, -.35, .3), (.16, -.12, 1)); OFF = hold((.322, .09, .366), (.95, -.25, .15), (.26, 0, .97)); OFF2 = hold((.326, .09, .372), (.95, -.25, .15), (.3, 0, .95))
HL = track([(0, SIP), (1.25, SIP), (1.8, LOOK), (4.3, LOOK), (4.7, LOW), (4.8, LOW), (5.2, LOOK), (5.65, LOW), (7.65, LOW), (8.15, OFF2), (8.45, OFF), (10.5, OFF), (10.95, LOW), (12.4, LOW), (SIPT, SIP), (END, SIP)])
R0 = ((.25, -.105, .295), nrm((.8, .1, -.55)), nrm((-.45, .1, -.88))); SO = ((.27, -.175, .36), nrm((.72, -.5, .42)), nrm((-.25, .15, .95))); PT = ((.285, -.035, .355), nrm((.45, .88, .1)), nrm((0, -.1, -1))); SO2 = ((.27, -.16, .35), nrm((.72, -.5, .42)), nrm((-.25, .15, .95)))
SH = ((.235, -.205, .35), nrm((.45, -.8, .38)), nrm((0, .1, 1))); SHb = ((.235, -.21, .365), nrm((.45, -.8, .42)), nrm((0, .1, 1))); LI = ((.27, -.13, .425), nrm((.22, -.05, .97)), nrm((.97, 0, -.22))); WV = ((.29, -.12, .41), nrm((.5, -.2, .85)), nrm((.85, .1, -.5))); YOU = ((.305, -.095, .385), nrm((1, .12, .05)), nrm((0, 0, -1))); YOU2 = ((.317, -.092, .386), nrm((1, .12, .05)), nrm((0, 0, -1)))
CALM1 = ((.29, -.15, .39), nrm((.35, -.1, .93)), nrm((.93, 0, -.35))); CALM2 = ((.3, -.15, .368), nrm((.5, -.1, .86)), nrm((.86, 0, -.5))); DOWN = ((.262, -.165, .275), nrm((.3, -.2, -.93)), nrm((.9, 0, .3))); DOWN2 = ((.262, -.165, .255), nrm((.3, -.2, -.93)), nrm((.9, 0, .3)))
HR = track([(0, R0), (2.55, R0), (3.0, PT), (3.75, PT), (4.15, R0), (4.4, R0), (4.7, SO), (5.1, R0), (5.75, R0), (6.0, LI), (6.4, LI), (6.65, WV), (6.9, YOU), (7.1, YOU2), (7.3, YOU), (7.6, YOU), (8.1, R0), (8.6, R0), (8.9, CALM1), (9.2, CALM2), (9.5, CALM1), (9.8, CALM2), (10.3, R0), (10.6, R0), (10.95, DOWN), (11.2, DOWN2), (11.45, DOWN), (11.9, DOWN), (12.4, R0), (END, R0)])
RELAX, OPEN, POINT, GRIP = (30, 22, 26, 30, 34, .6), (8, 2, 2, 4, 8, 1.4), (55, 0, 80, 85, 85, .5), (35, 50, 52, 52, 50, .8)
FR = track([(0, RELAX), (2.55, RELAX), (3.0, POINT), (3.75, POINT), (4.15, RELAX), (4.4, RELAX), (4.7, OPEN), (5.1, RELAX), (5.75, RELAX), (6.0, OPEN), (6.5, OPEN), (6.9, POINT), (7.6, POINT), (8.1, RELAX), (8.6, RELAX), (8.9, OPEN), (10.0, OPEN), (10.4, RELAX), (10.6, RELAX), (10.95, POINT), (11.9, POINT), (12.4, RELAX), (END, RELAX)])
HEAD = track([(0, (0, SIPN, 0)), (1.25, (0, SIPN, 0)), (1.8, (30, -8, 0)), (2.5, (32, -9, 3)), (3.0, (30, -6, -3)), (3.6, (32, -8, 2)), (4.2, (30, -6, 0)), (4.55, (18, 0, 0)), (4.8, (18, 0, 0)), (5.2, (34, -8, 0)), (5.65, (18, 0, 0)), (6.0, (17, -4, 0)), (6.6, (16, 0, 4)), (7.0, (20, 0, -3)), (7.3, (15, 0, 3)), (7.7, (18, 0, 0)), (8.2, (18, 2, 7)), (8.7, (18, 2, 7)), (9.2, (17, 0, -4)), (9.8, (19, 1, 4)), (10.4, (18, 0, 0)), (11.0, (24, -5, 0)), (11.6, (18, 2, 5)), (12.4, (16, 3, 0)), (SIPT, (0, SIPN, 0)), (END, (0, SIPN, 0))])      # turn, nod up, tilt
SPINE = track([(0, 3), (1.25, 3), (1.9, 0), (5.8, 0), (6.1, -5), (7.7, -4), (8.2, -2), (12.4, -1), (SIPT, 3), (END, 3)])
CAMK = track([(0, ((1.3, -3.05, .52), (-1.3, -.7, .6))), (.25, ((1.26, -3.03, .52), (-1.2, -.7, .6))), (1.3, ((.82, -2.6, .47), (.13, -.86, .38))), (END, ((.5, -2.2, .43), (.15, -.86, .39)))])
BLINK = (1.5, 3.4, 4.5, 5.45, 7.9, 9.9, 11.8)
def jawat(t):
    for T0, ln in SAY:
        i = (t - T0) * FPS
        if 0 <= i < len(ln['env']): e = ln['env']; j = int(i); return (e[j] * .6 + (e[j - 1] if j else 0) * .2 + (e[j + 1] if j + 1 < len(e) else 0) * .2)
    return 0
sipat_ = lambda t: max(1 if t < 1.25 else max(0, 1 - (t - 1.25) / .3), min(1, max(0, (t - SIPT + .25) / .25)))
SIPS = True; clock = lambda t: (t, t); MONT = None
if os.environ.get('INS'):      # the piece in the middle: he tells you what it does, and the street behind him bursts into fruit, soda and fire, all of it solid things in the scene
    HR0, FR0 = HR(4.8), FR(4.8); D = 5.3; END = D; MONT = (1.65, 3.4); SIPS = False; clock = lambda t: (4.8 + 1.1 * math.sin(pi * t / D), 4.8 + t); BLINK = (1.0, 4.05); SAY = ((.2, LN[4]), (2.45, LN[5]), (4.15, LN[6]))
    SWa = ((.3, -.04, .41), nrm((.8, .55, .15)), nrm((0, 0, -1))); SWb = ((.27, -.24, .41), nrm((.55, -.8, .15)), nrm((0, 0, -1))); SS1 = ((.3, -.14, .4), nrm((1, 0, .1)), nrm((0, .45, -.9))); SS2 = ((.3, -.14, .4), nrm((1, 0, .1)), nrm((0, -.45, -.9))); WIDE = (4, 0, 0, 0, 4, 1.9)      # a sweep of the arm for "Everywhere", a so-so hand for "For a while"
    HL = track([(0, LOW), (.6, LOOK), (1.6, LOOK), (2.0, LOW), (D, LOW)])
    HR = track([(0, HR0), (.3, SH), (.55, SHb), (.8, SH), (1.15, SO), (1.7, SO2), (2.3, SWa), (2.95, SWb), (3.15, SWb), (3.35, SS1), (3.55, SS2), (3.75, SS1), (3.95, SS2), (4.2, SH), (4.45, SO), (4.9, SO2), (D, SH)])
    FR = track([(0, FR0), (.3, OPEN), (2.2, OPEN), (2.4, WIDE), (3.0, WIDE), (3.3, OPEN), (D, OPEN)])
    HEAD = track([(0, (18, 0, 0)), (.5, (18, 2, 6)), (1.1, (18, 0, -3)), (1.8, (18, -2, 0)), (2.4, (12, 1, 0)), (3.0, (24, 1, 0)), (3.5, (18, -2, 4)), (3.9, (18, -2, -4)), (4.15, (18, 0, 0)), (4.5, (16, 4, 7)), (5.0, (18, 3, 7)), (D, (18, 0, 0))])      # he does not so much as look round at it
    SPINE = track([(0, 0), (D, 0)])
# ── the directed takes (the owner, 2027-01-02: "make his pauses shorter. Get a real director in ... a chipper sleazy racoon"): VOX=<dir of act2.py's takes> plays the same performance to the new recording: each line's moves squeezed to the new line's length, and every wait between lines cut to GAPK of what it was ──
W = lambda tn: tn; JAW = lambda tn: jawat(tn); ENDX = END; INSM = bool(os.environ.get('INS'))
if os.environ.get('VOX'):
    NL = json.load(open(HERE + '/' + os.environ['VOX'] + '/lines.json')); IDX = (4, 5, 6) if INSM else (0, 1, 2, 3); GAPK = .6; bo = [0.0, 1.25] if not INSM else [0.0]; bn = list(bo); SAYN = []
    for (T0, ln), i in zip(SAY, IDX): bn.append(bn[-1] + max(.12, (T0 - bo[-1]) * GAPK)); bo.append(T0); SAYN.append((bn[-1], NL[i])); bn.append(bn[-1] + NL[i]['d']); bo.append(T0 + ln['d'])
    bn.append(bn[-1] + (END - bo[-1]) * (.8 if not INSM else GAPK)); bo.append(END); W = lambda tn: float(np.interp(tn, bn, bo)); Wi = lambda to: float(np.interp(to, bo, bn)); ENDX = math.ceil(bn[-1] * FPS) / FPS
    def JAW(tn):
        for T0, ln in SAYN:
            i = (tn - T0) * FPS
            if 0 <= i < len(ln['env']): e = ln['env']; j = int(i); return (e[j] * .6 + (e[j - 1] if j else 0) * .2 + (e[j + 1] if j + 1 < len(e) else 0) * .2)
        return 0
    if MONT: m0 = round(Wi(MONT[0]) * FPS) / FPS; MONT = (m0, m0 + 21 / FPS)
    TIMES = dict(frames=int(round(ENDX * FPS)), lines=[[IDX[i], round(SAYN[i][0], 3)] for i in range(len(IDX))], mont=MONT and MONT[0], splice=None if INSM else int(round(Wi(4.8) * FPS))); print('TIMES', json.dumps(TIMES), flush=True)
pb = ARM.pose.bones; [setattr(b, 'rotation_mode', 'XYZ') for b in pb]; TG = {}
for s in (-1, 1):
    sx = '.L' if s > 0 else '.R'; e = link(bpy.data.objects.new('tg' + sx, None), RC); e.rotation_mode = 'QUATERNION'; TG[s] = e; c = pb['armL' + sx].constraints.new('IK'); c.target = e; c.chain_count = 2; c2 = pb['hand' + sx].constraints.new('COPY_ROTATION'); c2.target = e
cam = bpy.data.cameras.new('c'); co_ = link(bpy.data.objects.new('c', cam)); sc.camera = co_; cam.lens = 40; cam.dof.use_dof = True; cam.dof.aperture_fstop = 4
def settg(e, v): p, d, n = Vector(v[0:3]), Vector(v[3:6]).normalized(), Vector(v[6:9]); n = (n - d * n.dot(d)).normalized(); e.location = p; e.rotation_quaternion = Matrix((d.cross(n), d, n)).transposed().to_quaternion()
def apply(tn):
    t = W(tn); settg(TG[1], HL(t)); settg(TG[-1], HR(t)); h = HEAD(t); j = JAW(tn); sip = sipat_(t) if SIPS else 0; ct, nt = clock(t)
    pb['head'].rotation_euler = (rad(h[1] + j * 2.5), rad(h[2]), rad(h[0])); pb['jaw'].rotation_euler = (-rad(j * 19 + sip * 7), 0, 0); pb['spine'].rotation_euler = (rad(SPINE(t)[0] + .6 * math.sin(nt * 2.1)), 0, 0)
    fr = FR(t)
    for s, cur in ((1, GRIP), (-1, fr)):
        sx = '.L' if s > 0 else '.R'
        for k in range(5): c = rad(cur[k]); pb['fa%d%s' % (k, sx)].rotation_euler = (c, 0, rad((k - 2) * 5 * (cur[5] - 1)) * s); pb['fb%d%s' % (k, sx)].rotation_euler = (c * 1.1, 0, 0)
    bl = min((abs(t - b) for b in BLINK)); [setattr(e, 'scale', (.0115, .0115, .0115 * (.12 if bl < .06 else (.55 if bl < .13 else 1)))) for e in EYES]
    ck = CAMK(ct); loc = Vector(ck[0:3]) + Vector((math.sin(nt * 1.7) * .008, math.sin(nt * 1.3 + 1) * .006, math.sin(nt * 2.1 + 2) * .006)); at = Vector(ck[3:6]) + Vector((math.sin(nt * 1.1 + .5) * .012, 0, math.sin(nt * 1.9) * .01))
    co_.location = loc; co_.rotation_euler = (at - loc).to_track_quat('-Z', 'Y').to_euler(); cam.dof.focus_distance = (Vector((.3, -.85, .38)) - loc).length
# ── the montage, in 3D (the owner: "the background pops into like a fruity soda, soda, flavor, montage explosion, sort of vibe", "If possible, 3-D like effects too"): three cuts of 7 frames; the street goes, a drawn backdrop stands far behind, and fruit, soda and fire fly round him as solid things ──
MO = []; montage = lambda t: None
if MONT:
    mr = random.Random(12); UP = Vector((0, 0, 1)); Fw = Vector((-.344, .939, 0)); Rt = Vector((.939, .344, 0)); O = Vector((.12, -.8, .34)) + Fw * .42      # away from the camera, to its right, and the middle of the burst, behind him
    pm, pbs = mat('plate', '#000000', 1, spec=0); pt = N(pm, 'ShaderNodeTexImage'); LK(pm, pt.outputs[0], pbs.inputs['Emission Color']); pbs.inputs['Emission Strength'].default_value = 1; PL = [bpy.data.images.load(HERE + '/plate/%02d.png' % i) for i in range(21)]
    plate = quad(6.3 * 1.08, 3.94 * 1.08, (0, 0, -7), pm, co_, (0, 0, 0)); plate.visible_shadow = False
    rim = bpy.data.lights.new('rim', 'POINT'); rim.shadow_soft_size = .15; rimo = link(bpy.data.objects.new('rim', rim)); rimo.location = O + Fw * .25 + UP * .25
    def fruitmat(k, rind):
        m, b = mat('fr' + k, '#ffffff', .3, 0, .6); t = N(m, 'ShaderNodeTexImage'); t.image = bpy.data.images.load(TEX + 'slice_%s.png' % k); tc = N(m, 'ShaderNodeTexCoord'); LK(m, tc.outputs['Generated'], t.inputs[0]); LK(m, t.outputs[0], b.inputs['Base Color']); LK(m, t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .3; return m
    FM = {k: fruitmat(k, c) for k, c in (('o', '#f07a12'),)}
    soda = lambda n, c, e=.35: mat(n, c, .06, 0, 1, emit=c, es=e)[0]
    SO_ = {'o': soda('so', '#ff8a12'), 'c': soda('sc', '#fff1d0', .5), 'p': soda('sp', '#ff3f86'), 'g': soda('sg', '#8ee02a'), 'r': soda('sr', '#e0201a'), 'w': soda('sw', '#fff6ea', .6)}
    bub, _ = mat('bub', '#ffffff', 0, trans=1, ior=1.18); ember = mat('ember', '#000000', .5, emit='#ffc030', es=9)[0]; stem, _ = mat('stem', '#2f6a1e', .5); cherryM = mat('cherry', '#d2143c', .08, 0, 1, emit='#d2143c', es=.25)[0]
    def away():      # a way out from the burst: to the sides, up, and some toward the lens, but never across his face
        while True:
            a_, b_, c_ = mr.uniform(-1, 1), mr.uniform(-.45, .95), mr.uniform(-.25, .95)
            if abs(a_) > (.42 if c_ > .05 else .15) + max(0, c_) * .25: return (Rt * a_ + UP * b_ - Fw * c_).normalized()
    def fly(o, cut, d0=.22, far=(.5, 1.5), spin=3.0, grow=.0):
        o.rotation_mode = 'QUATERNION'; MO.append(dict(o=o, cut=cut, dir=away(), d0=d0, far=mr.uniform(*far), q=Euler((mr.uniform(0, 6.3), mr.uniform(0, 6.3), mr.uniform(0, 6.3))).to_quaternion(), ax=Vector((mr.uniform(-1, 1), mr.uniform(-1, 1), mr.uniform(-1, 1))).normalized(), spin=mr.uniform(-spin, spin), sc=Vector(o.scale), grow=grow, kind='fly')); return MO[-1]
    def disc(k, r): o = cyl(1, .24, (0, 0, 0), FM[k], n=40, bev=.03); o.scale = (r, r, r); return o
    def drop(m, r, cut, **kw): o = ball((r, r, r * mr.uniform(1.6, 2.6)), (0, 0, 0), m, n=16); e = fly(o, cut, spin=0, **kw); e['q'] = e['dir'].to_track_quat('Z', 'Y'); return e
    # cut 1: the orange goes off
    for r_ in (.13, .1, .085, .12, .1, .075, .09, .07, .11, .08, .1, .06): fly(disc('o', r_), 0, far=(.35, 1.15))
    for i in range(34): drop(SO_['o' if i % 4 else 'c'], mr.uniform(.012, .035), 0, far=(.4, 1.7))
    for i in range(26): rr = mr.uniform(.035, .085); o = ball((rr, rr, rr * mr.uniform(1.3, 2.4)), (0, 0, 0), SO_['o' if i % 5 else 'c'], n=20); e = fly(o, 0, d0=.12, far=(.2, .55), spin=0, grow=.3); e['q'] = e['dir'].to_track_quat('Z', 'Y')
    # cut 2: fizz: a wave of the orange soda comes up behind him, with foam on it, bubbles and orange slices (the owner: "Only bill for what the soda is call for", read as: only what this soda calls for; no limes, cherries or pink)
    for r_ in (.12, .11, .08, .09, .09, .08, .07, .1): fly(disc('o', r_), 1, far=(.4, 1.1))
    V_, F_ = [], []; NX, ND = 56, 8
    for j in range(ND):
        for i in range(NX): x = -2.6 + 5.2 * i / (NX - 1); d = 1.6 * j / (ND - 1); p = Rt * x + Fw * d + UP * (.07 * math.sin(5 * x + 1 + d * 2) + .045 * math.sin(9.3 * x + d) + d * .2 - (.5 if j == 0 else 0)); V_.append(tuple(p))
    F_ = [(j * NX + i, j * NX + i + 1, (j + 1) * NX + i + 1, (j + 1) * NX + i) for j in range(ND - 1) for i in range(NX - 1)]; wm = bpy.data.meshes.new('wave'); wm.from_pydata(V_, [], F_); wm.materials.append(SO_['o']); wave = smooth(link(bpy.data.objects.new('wave', wm))); sb = wave.modifiers.new('s', 'SUBSURF'); sb.levels = 1; sb.render_levels = 1
    for i in range(44): x = mr.uniform(-2.3, 2.3); d = mr.uniform(.0, .22); ball(mr.uniform(.035, .085), tuple(Rt * x + Fw * d + UP * (.07 * math.sin(5 * x + 1) + .045 * math.sin(9.3 * x) + mr.uniform(0, .05))), SO_['w'], wave, n=16)
    MO.append(dict(o=wave, cut=1, kind='wave'))
    for i in range(30): o = ball(mr.uniform(.018, .075), (0, 0, 0), bub, n=24); MO.append(dict(o=o, cut=1, kind='bub', p=O + Rt * mr.uniform(-1.5, 1.5) - Fw * mr.uniform(-.5, 1.1) + UP * mr.uniform(-.5, .5), v=mr.uniform(.35, .9), ph=mr.uniform(0, 6.3)))
    for i in range(18): drop(SO_['o' if i % 3 else 'c'], mr.uniform(.012, .03), 1, far=(.4, 1.5))
    # cut 3: everything's on fire: flames you could walk round, sparks, and oranges still flying
    fmesh = None
    def flame(h, w):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=1); o = bpy.context.object; me_ = o.data
        for v in me_.vertices:
            z = v.co.z
            if z > 0: k = (1 - z) ** 1.25; v.co.x = v.co.x * k + .16 * z * z; v.co.y *= k; v.co.z = z * 3.1
        o.scale = (w, w * .7, h / 4.1); o.data.materials.append(fireM); return smooth(o)
    fireM, fb_ = mat('fire', '#000000', .6, spec=0); tc = N(fireM, 'ShaderNodeTexCoord'); sx = N(fireM, 'ShaderNodeSeparateXYZ'); LK(fireM, tc.outputs['Generated'], sx.inputs[0]); cr = N(fireM, 'ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].position = .05; e[0].color = lin('#fff3a0'); e[1].position = .95; e[1].color = lin('#c2140a'); q = e.new(.32); q.color = lin('#ffb020'); q = e.new(.62); q.color = lin('#ff5a10'); LK(fireM, sx.outputs['Z'], cr.inputs[0]); LK(fireM, cr.outputs[0], fb_.inputs['Emission Color']); fb_.inputs['Emission Strength'].default_value = 3.2
    for i in range(17):
        a_ = -1.9 + 3.8 * i / 16 + mr.uniform(-.08, .08); near = i % 4 == 0 and abs(a_) > .9; d = (-.55 if near else mr.uniform(.05, .75)); h = mr.uniform(.55, 1.25) * (1.25 if abs(a_) > .8 else 1); o = flame(h, mr.uniform(.13, .22)); o.location = O + Rt * a_ + Fw * d - UP * .42; o.rotation_euler = (0, 0, math.atan2(Rt.y, Rt.x) + (pi if i % 2 else 0)); MO.append(dict(o=o, cut=2, kind='flame', sc=Vector(o.scale), ph=mr.uniform(0, 6.3), rz=o.rotation_euler.z))
    for i in range(34): o = ball(mr.uniform(.006, .016), (0, 0, 0), ember, n=10); MO.append(dict(o=o, cut=2, kind='bub', p=O + Rt * mr.uniform(-1.6, 1.6) - Fw * mr.uniform(-.6, 1.2) + UP * mr.uniform(-.4, .7), v=mr.uniform(.5, 1.5), ph=mr.uniform(0, 6.3)))
    for r_ in (.12, .09, .1, .08, .07, .08): fly(disc('o', r_), 2, far=(.5, 1.3))
    RIM = ((1, .55, .1), (1, .6, .15), (1, .3, .05)); CUTD = (MONT[1] - MONT[0]) / 3
    def montage(t):
        on = MONT[0] - 1e-6 <= t < MONT[1]; f = int(round((t - MONT[0]) * FPS)) if on else 0; cut = min(2, f // 7); u = (f - cut * 7) / 6
        for o in ENVOBJ:
            if o.type not in ('LIGHT', 'EMPTY') and o.name != 'palm': o.hide_render = on
        plate.hide_render = not on; rim.energy = (55 if cut < 2 else 80) * (1.5 - .5 * u) if on else 0
        if on: pt.image = PL[min(20, f)]; rim.color = RIM[cut]
        for m in MO:
            o = m['o']; show = on and m['cut'] == cut; o.hide_render = not show
            for c in o.children: c.hide_render = not show
            if not show: continue
            k = m['kind']; e_ = 1 - (1 - u) ** 2.2
            if k == 'fly': o.location = O + m['dir'] * (m['d0'] + m['far'] * (.18 + .82 * e_)); o.rotation_quaternion = Quaternion(m['ax'], m['spin'] * (.3 + u)) @ m['q']; o.scale = m['sc'] * (1 + m['grow'] * e_)
            elif k == 'wave': o.location = O - Fw * .08 + UP * (-.42 + .36 * e_) + Rt * (.25 * u)
            elif k == 'bub': o.location = m['p'] + UP * (m['v'] * u * .58) + Rt * (.03 * math.sin(m['ph'] + u * 5))
            elif k == 'flame': w = math.sin(m['ph'] + f * 2.4); o.scale = Vector((m['sc'].x * (1 + .12 * w), m['sc'].y, m['sc'].z * (.8 + .3 * e_ + .14 * math.sin(m['ph'] * 2 + f * 1.7)))); o.rotation_euler = (0, .12 * w, m['rz'])
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = a.w, a.h; r.threads_mode = 'FIXED'; r.threads = a.th; sc.cycles.samples = a.s; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .04; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.sample_clamp_indirect = 6; sc.cycles.caustics_refractive = False; sc.cycles.caustics_reflective = False; sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'
try: sc.view_settings.look = 'Medium High Contrast'
except Exception as e: print('look:', e)
os.makedirs(a.out, exist_ok=True)
if os.environ.get('STILLS'): jobs = [(float(t), a.out + '/s%05.2f.png' % float(t)) for t in os.environ['STILLS'].split(',')]
else: f0, f1 = (int(v) for v in os.environ.get('FR', '0-%d' % int(round(ENDX * FPS) - 1)).split('-')); jobs = [(f / FPS, a.out + '/%04d.png' % f) for f in range(f0, f1 + 1)]
import time
for t, fn in jobs:
    if os.path.exists(fn): continue
    montage(t)
    t0 = time.time(); apply(t); r.filepath = os.path.abspath(fn); bpy.ops.render.render(write_still=True); print('FRAME', fn, round(time.time() - t0, 1), flush=True)
