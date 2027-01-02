# NO REFUNDS MOVES (the owner, 2027-01-02: "actual moving hands and gestures that would be real casual and have the camera pan and like another coworker"): the normal raccoon on bones, his hands jointed, talking on his break; the camera a coworker walking up.
# STILLS="0,2.3" python rac_anim.py <out dir> : single moments; FR="0-107" python rac_anim.py <out dir> : frames, 12 a second. Needs v/lines.json (voice.py).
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

canM, cb = mat('can', '#ffffff', .28, .9); pic(canM, cb, 'can.png', crop=(1, 2, 0, -1))
# ── a real RE-FRESH can, BURNT ORANGE (the owner, 2027-01-02: "It also needs to have like actual soda cans ... his own brand of soda cans as well"): the studio's own can (../../../studio/canlib.py: pressed aluminium, a lid with its tab) in its approved label (node ../../../studio/labels.js lab fire) ──
import sys, types; sys.path.insert(0, os.path.normpath(HERE + '/../../../studio')); sys.path.insert(0, HERE); import canlib
def sodacan(loc, rot=(0, 0, 0), par=None, opened=False, spin=0):      # 0.066 across, 0.114 high, placed by its middle, its name turned by 'spin'
    root = canlib.build(types.SimpleNamespace(labels=HERE + '/lab', el='fire', dry=True, open=opened, part='all', swell=0, tab=0)); Hh = link(bpy.data.objects.new('canH', None), par); Hh.location = loc; Hh.rotation_euler = rot; root.parent = Hh; root.scale = (.066,) * 3; root.location = (0, 0, -.057); root.rotation_euler = (0, 0, spin); return Hh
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

# ══ NO REFUNDS RUNS (the owner, 2027-01-02: "whenever he's talking about like gaining energy he's like running through like a field of exploding fire, hydrants of soda or our streets"; "If possible, 3-D like effects too"; "Only bill for what the soda is call for", read as: only what this soda calls for, so the hydrants pour the orange one) ══
# The normal raccoon on four legs, on bones, bounding down a street in slow motion with his can in his mouth, and the hydrants going off behind him. The run, the street, the slow motion and the camera are the agent's.
# STILLS="0,1.5" python rac_run.py <out dir> : single moments; FR="0-41" python rac_run.py <out dir> : frames, 12 a second.
from mathutils import Matrix, Euler, Quaternion
import time
FPS = 12; END = 3.5; I3 = Matrix.Identity(3); UP = Vector((0, 0, 1))
# ── the street: he runs along +x down the middle of the road ──
pave = slabs(); tar = rough_wall('tar', '#2b2c30', 0, 120, .5); kerb = rough_wall('kerb', '#c23a2a', .2, 40, .2); line_, _ = mat('line', '#e8e2cc', .7)
box(60, 3.2, .2, (10, 0, -.1), tar, 0)
for sg in (-1, 1):
    box(60, .2, .2, (10, sg * 1.7, -.03), kerb, .02); box(60, 2.2, .2, (10, sg * 2.9, -.03), pave, 0)
    if sg < 0: continue      # no buildings on the camera's side: the sun comes from there
    box(60, .3, 5, (10, sg * 4.1, 2.5), rough_wall('st%d' % sg, '#efe4cc', .35), 0); box(60, .32, 1.05, (10, sg * 4.095, .525), rough_wall('bd%d' % sg, '#2f9c96', .6), 0); box(60, .34, .06, (10, sg * 4.09, 1.07), rough_wall('tr%d' % sg, '#f4ecd8', 0), .01)
    for i in range(12): x = -14 + i * 4.2 + (1.3 if sg < 0 else 0); box(1.5, .08, 2.1, (x, sg * 3.93, 1.75), mat('sh%d%d' % (i, sg > 0), ('#3d6f8c', '#8c5a3d', '#4a4f57', '#7a8c3d')[i % 4], .5, .3)[0], .01)
for i in range(30): box(.9, .1, .004, (-16 + i * 1.8, 0, .002), line_, 0)
# ── palms along the street (the owner, 2027-01-02, circling the empty sky down the street: "Empty space add trees here") ──
po.hide_render = True; tr_ = random.Random(7); trunkM, _ = mat('trunk', '#8a6a48', .9); FRM = [mat('frond%d' % i, c, .5)[0] for i, c in enumerate(('#3f8a2c', '#4f9a30', '#357a2a'))]
def palm(x, y, h):
    P = link(bpy.data.objects.new('palmT', None)); P.location = (x, y, .07); P.rotation_euler = (0, 0, tr_.uniform(0, 6.3)); lean = tr_.uniform(.1, .5)
    tube([(0, 0, -.1), (lean * .2, 0, h * .35), (lean * .6, 0, h * .7), (lean, 0, h)], .15, trunkM, P, taper=[1.3, 1, .8, .7]); ball((.2, .2, .17), (lean, 0, h), trunkM, P, n=16)
    V, F = [], []
    for k in range(12):
        th = k * 6.283 / 12 + tr_.uniform(-.2, .2); Lf = tr_.uniform(1.7, 2.4); rise = tr_.uniform(.15, .75) if k % 3 else tr_.uniform(.8, 1.2); d = Vector((math.cos(th), math.sin(th), 0)); side = Vector((-d.y, d.x, 0))
        for j in range(26):
            u = j / 26; p = Vector((lean, 0, h)) + d * Lf * u + UP_ * Lf * (rise * u - 1.05 * u * u); p2 = Vector((lean, 0, h)) + d * Lf * (u + .03) + UP_ * Lf * (rise * (u + .03) - 1.05 * (u + .03) ** 2); ln = .42 * (math.sin(pi * min(1, u * 1.05 + .03)) ** .5 + .1)
            for sg in (-1, 1): n0 = len(V); V += [tuple(p), tuple(p2), tuple(p + side * sg * ln + d * ln * .25 - UP_ * ln * .45)]; F.append((n0, n0 + 1, n0 + 2))
    me = bpy.data.meshes.new('fronds'); me.from_pydata(V, [], F); me.materials.append(tr_.choice(FRM)); link(bpy.data.objects.new('fronds', me), P)
UP_ = Vector((0, 0, 1))
for i in range(14): palm(-21 + i * 2.1 + tr_.uniform(-.4, .4), -3.1 - tr_.uniform(0, .9), tr_.uniform(3.6, 5.6))
for i in range(5): palm(-26 - i * 1.6, tr_.uniform(-2.5, 2.5), tr_.uniform(4, 6))      # and where the street ends
for i in range(7): palm(-17 + i * 4.2 + 2.1, 3.45, tr_.uniform(4.2, 5.4))
# ── the hydrants: squat, yellow, a red cap; each goes off in the orange soda ──
hyY = enamel('hyY', '#e8b820', wear=.5)[0]; hyR = enamel('hyR', '#c4302b', wear=.6)[0]
sodaM = mat('soda', '#ff8a12', .06, 0, 1, emit='#ff7a08', es=.45)[0]; foamM = mat('foam', '#fff1d8', .3, emit='#fff1d8', es=.5)[0]; wetM, _ = mat('wet', '#1a1206', .04, 0, 1)
HY = []; hr = random.Random(4)
def hydrant(x, y, t0):
    P = link(bpy.data.objects.new('hy', None)); P.location = (x, y, .07)
    cyl(.15, .03, (0, 0, .015), hyY, P); cyl(.1, .42, (0, 0, .24), hyY, P, r2=.095); cyl(.125, .03, (0, 0, .46), hyY, P); ball((.1, .1, .07), (0, 0, .475), hyY, P, n=24)
    for sg in (-1, 1): cyl(.048, .09, (0, sg * .12, .3), hyR, P, rot=(pi / 2, 0, 0), n=8)
    cyl(.058, .08, (.12 if y < 0 else -.12, 0, .3), hyR, P, rot=(0, pi / 2, 0), n=8)
    cap = link(bpy.data.objects.new('capE', None), P); ball((.075, .075, .05), (0, 0, 0), hyR, cap, n=24); cyl(.022, .05, (0, 0, .055), hyR, cap, n=5); cap.rotation_mode = 'XYZ'
    core = cyl(.105, 1, (0, 0, 0), sodaM, P, r2=.07, bev=0, n=20); pud = cyl(1, .006, (0, 0, -.064), wetM, P, bev=0, n=28)
    B = []
    for i in range(46):      # the lumps of soda thrown up: when each leaves, how fast, which way it drifts, its size
        B.append(dict(o=ball(1, (0, 0, 0), foamM if i % 5 == 0 else sodaM, P, n=14), tau=hr.uniform(0, 1) ** 1.3 * 2.2, vz=hr.uniform(5.2, 7.6), vx=hr.gauss(0, .5), vy=hr.gauss(0, .5), r=hr.uniform(.04, .11), top=i < 12))
    HY.append(dict(P=P, t0=t0, cap=cap, core=core, pud=pud, B=B, x=x, y=y, sp=(hr.uniform(-5, 5), hr.uniform(-5, 5))))
SLOW = .34; G = 9.8
def hydrants(t):
    for h in HY:
        T = (t - h['t0']) * SLOW; on = T > 0; h['core'].hide_render = not on; h['pud'].hide_render = not on
        c = h['cap']
        if on: c.location = (.25 * T * (1 if h['y'] < 0 else -1), .1 * T, .5 + 8.6 * T - .5 * G * T * T); c.rotation_euler = (h['sp'][0] * T, h['sp'][1] * T, 0); c.hide_render = c.location.z < -.1
        else: c.location = (0, 0, .5); c.rotation_euler = (0, 0, 0); c.hide_render = False
        for k in c.children: k.hide_render = c.hide_render
        if on:
            Tr = min(T, .62); H = 6.6 * Tr - .5 * G * Tr * Tr; h['core'].scale = (1 + .12 * math.sin(T * 40), 1 + .12 * math.cos(T * 33), max(.02, H)); h['core'].location = (0, 0, .5 + H / 2); rp = min(1.1, .25 + T * 1.1); h['pud'].scale = (rp, rp * .85, 1)
        for b in h['B']:
            o = b['o']; a_ = T - b['tau'] * SLOW if not b['top'] else T; show = on and a_ > 0; z = .5 + b['vz'] * a_ - .5 * G * a_ * a_ if show else 0
            if b['top'] and show: Tr = min(T, .62); z = .5 + 6.6 * Tr - .5 * G * Tr * Tr + .05 * math.sin(b['r'] * 90 + T * 30); a_ = min(T, .5)
            show = show and z > -.02; o.hide_render = not show
            if show: v = b['vz'] - G * a_; st = 1 + min(2.4, abs(v) * .3) * (0 if b['top'] else 1); o.location = (b['vx'] * a_ * (1.6 if b['top'] else 1), b['vy'] * a_ * (1.6 if b['top'] else 1), z); o.scale = (b['r'] / st ** .5, b['r'] / st ** .5, b['r'] * st) if not b['top'] else (b['r'] * 2.1,) * 3
# ── the raccoon on four legs, his nose to +x ──
RT = link(bpy.data.objects.new('RT', None)); RC = link(bpy.data.objects.new('RC', None), RT)      # RT only travels; RC bobs and tips on it
P_, LU = [], []
def E(c, r, M=I3, cat='b', bone='hips'): bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, radius=1, location=tuple(c), rotation=tuple(M.to_euler())); o = bpy.context.object; o.scale = r; P_.append(o); LU.append((np.array(c, 'f4'), np.array(M, 'f4'), np.array(r, 'f4'), cat, bone))
for i, (c, r) in enumerate((((-.15, 0, .255), (.165, .145, .155)), ((-.02, 0, .25), (.17, .143, .152)), ((.1, 0, .23), (.16, .132, .14)), ((.19, 0, .215), (.125, .115, .12)), ((.27, 0, .23), (.09, .085, .09)))): E(c, r, I3, 'b', 'hips' if i < 2 else 'chest')
E((.36, 0, .25), (.092, .098, .082), I3, 'h', 'head'); E((.462, 0, .226), (.07, .036, .032), Euler((0, rad(8), 0)).to_matrix(), 'h', 'head'); E((.40, 0, .215), (.06, .058, .04), I3, 'h', 'head')
toe, _ = mat('toe', '#241f1d', .55); claw, _ = mat('claw', '#0d0b0a', .3); LEG = {}; TOES = []
for s in (-1, 1):
    sx = '.L' if s > 0 else '.R'
    E((.352, s * .085, .222), (.055, .045, .05), I3, 'h', 'head'); E((.328, s * .074, .334), (.015, .03, .042), Euler((rad(-s * 16), 0, 0)).to_matrix(), 'h', 'head')
    for nm, J, lumps in (('f', (Vector((.18, s * .078, .2)), Vector((.168, s * .078, .115)), Vector((.197, s * .078, .04))), (((.042,) * 3, 'lu', 0, .25), ((.034,) * 3, 'lm', 1, .0), ((.031,) * 3, 'lm', 1, .5), ((.029,) * 3, 'll', 1, 1))),
                         ('h', (Vector((-.13, s * .1, .2)), Vector((-.085, s * .105, .105)), Vector((-.14, s * .105, .045))), (((.088, .06, .1), 'lu', 0, .15), ((.05, .042, .06), 'lu', 0, .7), ((.036, .034, .04), 'lm', 1, .4), ((.03,) * 3, 'll', 1, 1)))):
        for rr, cat, seg, u in lumps: E(J[seg].lerp(J[seg + 1], u), rr, I3, cat, nm + ('U', 'L')[seg] + sx)
        fc = J[2] + Vector((.03, 0, -.02)); E(fc, (.05, .031, .019), I3, 'f', nm + 'F' + sx); LEG[(nm, s)] = J
        for k in range(-2, 3): Mk = Euler((0, 0, rad(k * 8))).to_matrix(); tc_ = fc + Vector((.036, k * .0112, -.004)) + Mk @ Vector((.013 - abs(k) * .002, 0, 0)); TOES.append((ball((.0125, .0058, .0054), tuple(tc_), toe, None, tuple(Mk.to_euler()), 16), nm + 'F' + sx)); TOES.append((ball((.0036, .0015, .0018), tuple(tc_ + Mk @ Vector((.0135, 0, -.0022))), claw, None, tuple(Mk.to_euler()), 10), nm + 'F' + sx))
TL = [(-.29, 0, .27), (-.36, 0, .265), (-.43, 0, .258), (-.50, 0, .25), (-.565, 0, .245), (-.63, 0, .245)]
for i, c in enumerate(TL): r = (.062, .06, .058, .054, .048, .036)[i]; E(c, (r * 1.15, r, r), I3, 't', 'tail%d' % (i // 2))
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in P_]; bpy.context.view_layer.objects.active = P_[0]; bpy.ops.object.join(); o = bpy.context.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0065; sm = o.modifiers.new('s', 'SMOOTH'); sm.factor = 1; sm.iterations = 12
me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); R = link(bpy.data.objects.new('raccoon', me), RC); smooth(R)
n_ = len(me.vertices); co = np.empty(n_ * 3, 'f4'); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
W = np.stack([np.exp(-3 * ((((co - c) @ M) / r) ** 2).sum(1)) for c, M, r, _, _ in LU]); W /= W.sum(0) + 1e-12; cats = [q[3] for q in LU]; gate = lambda k: W[[i for i, c in enumerate(cats) if c == k]].sum(0)
ATT = {'b': (.46, .66), 'h': (.54, .44), 'lu': (.42, .55), 'lm': (.26, .26), 'll': (.2, .18), 'f': (.24, .1), 't': (.7, 1)}
L = sum(W[i] * ATT[c][0] for i, c in enumerate(cats)).astype('f4'); Ln = sum(W[i] * ATT[c][1] for i, c in enumerate(cats)).astype('f4')
def ss(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
mix = lambda L, v, m: L * (1 - m) + v * m
xb, yb, zb = co.T; bw = ss(gate('b'), .3, .6)
L = mix(L, .34, ss(zb, .33, .41) * bw); Ln = mix(Ln, .78, ss(zb, .33, .41) * bw); L = mix(L, .7, (1 - ss(zb, .13, .18)) * (np.abs(yb) < .11) * (xb > -.22) * (xb < .26) * bw)
T_ = np.array(TL, 'f4'); seg = T_[1:] - T_[:-1]; sl = np.linalg.norm(seg, axis=1); cum = np.concatenate([[0], np.cumsum(sl)]); best = np.full(n_, 9., 'f4'); sarc = np.zeros(n_, 'f4')
for i in range(len(seg)):
    t = np.clip(((co - T_[i]) @ seg[i]) / (sl[i] ** 2), 0, 1); dd = np.linalg.norm(co - (T_[i] + t[:, None] * seg[i]), axis=1); k = dd < best; best[k] = dd[k]; sarc[k] = cum[i] + t[k] * sl[i]
tw = ss(gate('t'), .35, .6) * ss(sarc, .0, .03); ring = ((sarc / .078) % 1 < .44) | (sarc > cum[-1] - .03); L = mix(L, np.where(ring, .07, .72), tw)
ch = co; xh, yh, zh = ch.T; hw = ss(gate('h'), .3, .6)
def blob(c, r): d = np.sqrt((((ch - np.array(c, 'f4')) / np.array(r, 'f4')) ** 2).sum(1)); return np.clip((1.12 - d) / .28, 0, 1) * hw
def both(c, r): return np.maximum(blob(c, r), blob((c[0], -c[1], c[2]), r))
ck = both((.345, .112, .215), (.06, .045, .05)); L = mix(L, .8, ck); Ln = mix(Ln, .85, ck)
mz = blob((.478, 0, .21), (.066, .055, .04)); L = mix(L, .96, mz); Ln = mix(Ln, .17, mz); br = both((.40, .048, .316), (.042, .042, .02)); L = mix(L, .93, br)
mk = np.maximum(both((.418, .057, .27), (.043, .048, .03)), both((.385, .09, .252), (.042, .032, .03))); L = mix(L, .04, mk); Ln = mix(Ln, .27, mk)
st = (np.abs(yh) < .015) * ss(xh, .37, .40) * ss(zh, .232, .245) * hw; L = mix(L, .16, st * .9)
er = both((.328, .074, .337), (.026, .042, .052)); L = mix(L, .78, er); L = mix(L, .16, er * (1 - ss(zh, .31, .335))); Ln = mix(Ln, .1, er)
li = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', li); uv = me.uv_layers.new(name='pat'); uv.data.foreach_set('uv', np.stack([np.clip(L[li], .01, .99), np.full(len(li), .5, 'f4')], 1).ravel())
g = R.vertex_groups.new(name='len'); [g.add([i], float(w), 'REPLACE') for i, w in enumerate(np.clip(Ln, .02, 1))]
for bn in sorted(set(q[4] for q in LU)):
    w = W[[i for i, q in enumerate(LU) if q[4] == bn]].sum(0); vg = R.vertex_groups.new(name=bn); [vg.add([int(i)], float(w[i]), 'REPLACE') for i in np.nonzero(w > .01)[0]]
# ── his bones ──
ad = bpy.data.armatures.new('rig'); ARM = link(bpy.data.objects.new('rig', ad), RC); bpy.context.view_layer.objects.active = ARM; ARM.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
def bone(name, h, t, parent=None, z=None, connect=False):
    b = ad.edit_bones.new(name); b.head = h; b.tail = t
    if parent: b.parent = ad.edit_bones[parent]; b.use_connect = connect
    if z is not None: b.align_roll(Vector(z))
bone('hips', (-.15, 0, .255), (.04, 0, .25), None, (0, 0, 1)); bone('chest', (.04, 0, .25), (.27, 0, .235), 'hips', (0, 0, 1)); bone('head', (.27, 0, .235), (.37, 0, .235), 'chest', (0, 0, 1))
bone('tail0', TL[0], TL[2], 'hips', (0, 0, 1)); bone('tail1', TL[2], TL[4], 'tail0', (0, 0, 1), True); bone('tail2', TL[4], (-.68, 0, .245), 'tail1', (0, 0, 1), True)
for (nm, s), J in LEG.items():
    sx = '.L' if s > 0 else '.R'; bone(nm + 'U' + sx, J[0], J[1], 'chest' if nm == 'f' else 'hips', (0, 1, 0)); bone(nm + 'L' + sx, J[1], J[2], nm + 'U' + sx, (0, 1, 0), True); bone(nm + 'F' + sx, J[2], J[2] + Vector((.07, 0, 0)), nm + 'L' + sx, (0, 0, 1))
bpy.ops.object.mode_set(mode='OBJECT')
def bparent(o, bn): bl = ad.bones[bn]; o.parent = ARM; o.parent_type = 'BONE'; o.parent_bone = bn; o.matrix_parent_inverse = (bl.matrix_local @ Matrix.Translation((0, bl.length, 0))).inverted(); return o
[bparent(o, bn) for o, bn in TOES]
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
furify(R, int(os.environ.get('FUR', 12000)), int(os.environ.get('KIDS', 30)), Vector((-.8, 0, -.32)))
wet, _ = mat('wetn', '#07060a', .14, 0, 1); eye, _ = mat('eye', '#120904', .03, 0, 1); wh, _ = mat('whisk', '#e9e4d8', .4)
bparent(ball((.017, .0185, .0135), (.529, 0, .2365), wet, ARM, n=24), 'head')
for sg in (-1, 1):
    bparent(ball(.0115, (.4305, sg * .045, .277), eye, ARM, n=24), 'head')
    for k in range(6): a_ = rad(-26 + k * 10); bparent(tube([(.494, sg * .026, .214), (.492, sg * .055, .214 + math.sin(a_) * .02), (.48, sg * (.098 + .008 * (k % 2)), .21 + math.sin(a_) * .055)], .00028, wh, ARM, res=2), 'head')
bparent(sodacan((.522, 0, .2), (pi / 2, 0, 0), ARM, True, pi / 2), 'head')      # his can, in his mouth
# ── the bound: front feet land together, then the hind feet; the back folds and opens; slowed right down ──
PER = 1.0; V = .82; X0 = -1.2; pb = ARM.pose.bones; [setattr(b, 'rotation_mode', 'XYZ') for b in pb]; TG = {}
for (nm, s), J in LEG.items():
    sx = '.L' if s > 0 else '.R'; e = link(bpy.data.objects.new('tg' + nm + sx, None), RT); e.rotation_mode = 'XYZ'; TG[(nm, s)] = e; c = pb[nm + 'L' + sx].constraints.new('IK'); c.target = e; c.chain_count = 2; c2 = pb[nm + 'F' + sx].constraints.new('COPY_ROTATION'); c2.target = e
    e.rotation_euler = (0, 0, 0)
def footat(ph, x0, reach, lift=.105):      # a foot's place along him, its height and its tip, through one bound: .3 of it on the ground going back, the rest in the air coming forward
    ph %= 1
    if ph < .3: u = ph / .3; return x0 + reach - V * PER * .3 * u, 0, 0
    u = (ph - .3) / .7; back = x0 + reach - V * PER * .3; e_ = u * u * (3 - 2 * u); return back + (x0 + reach - back) * e_, lift * math.sin(pi * u) ** .8, 55 * math.sin(pi * min(1, u * 1.5)) * (1 - u)
cam = bpy.data.cameras.new('c'); co_ = link(bpy.data.objects.new('c', cam)); sc.camera = co_; cam.lens = 32; cam.dof.use_dof = True; cam.dof.aperture_fstop = 5.6
def apply(t):
    ph = t / PER; x = X0 + V * t; RT.location = (x, 0, 0); c2 = math.cos(2 * pi * (ph - .45))
    RC.location = (0, 0, .03 + .04 * math.cos(2 * pi * (ph - .9))); RC.rotation_euler = (0, rad(6 * math.cos(2 * pi * ph)), 0)
    pb['chest'].rotation_euler = (rad(-9 * c2), 0, 0); pb['hips'].rotation_euler = (rad(7 * c2), 0, 0); pb['head'].rotation_euler = (rad(4 + 5 * c2), 0, rad(14))
    for i in range(3): pb['tail%d' % i].rotation_euler = (rad((10, 12, 14)[i] * math.sin(2 * pi * (ph - .2 - i * .12)) + (6, 4, 2)[i]), 0, 0)
    for (nm, s), J in LEG.items():
        fx, fz, tip = footat(ph + (0 if nm == 'f' else .5) + (.05 if s > 0 else 0), J[2].x, .12 if nm == 'f' else .17); e = TG[(nm, s)]; e.location = (fx, J[2].y, J[2].z + fz); e.rotation_euler = (0, rad(tip), 0)
    hydrants(t)
    cx = x + 1.55 - .3 * t / END; loc = Vector((cx + math.sin(t * 1.7) * .01, -.82 + math.sin(t * 1.3 + 1) * .008, .17 + math.sin(t * 2.1 + 2) * .006)); at = Vector((x + .12, .0, .24 + .05 * t / END))
    co_.location = loc; co_.rotation_euler = (at - loc).to_track_quat('-Z', 'Y').to_euler(); cam.dof.focus_distance = (Vector((x + .3, 0, .22)) - loc).length
# the hydrants stand along both kerbs; they go off one after another, a wave that starts far behind him and passes him near the end
for i in range(22):
    hx = X0 - 7.5 + i * .62; hydrant(hx, (-2.0 if i % 2 else 2.0), -1.6 + (hx - (X0 - 7.5)) / 3.1)
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = a.w, a.h; r.threads_mode = 'FIXED'; r.threads = a.th; sc.cycles.samples = a.s; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .04; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.cycles.sample_clamp_indirect = 6; sc.cycles.caustics_refractive = False; sc.cycles.caustics_reflective = False; sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'
try: sc.view_settings.look = 'Medium High Contrast'
except Exception as e: print('look:', e)
os.makedirs(a.out, exist_ok=True)
if os.environ.get('STILLS'): jobs = [(float(t), a.out + '/s%05.2f.png' % float(t)) for t in os.environ['STILLS'].split(',')]
else: f0, f1 = (int(v) for v in os.environ.get('FR', '0-%d' % int(END * FPS - 1)).split('-')); jobs = [(f / FPS, a.out + '/%04d.png' % f) for f in range(f0, f1 + 1)]
for t, fn in jobs:
    if os.path.exists(fn): continue
    t0 = time.time(); apply(t); r.filepath = os.path.abspath(fn); bpy.ops.render.render(write_still=True); print('FRAME', fn, round(time.time() - t0, 1), flush=True)
