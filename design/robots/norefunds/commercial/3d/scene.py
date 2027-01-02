# NO REFUNDS IN 3D (Blender's Cycles): python scene.py <out.png> <A|B> [--w --h --s --cam hero|close|can]
# A: the cartoon face on the machine's lit screen. B: the man himself, a solid head behind the glass.
import sys; sys.dont_write_bytecode = True
import bpy, math, argparse, random, os, types
import numpy as np
from mathutils import Vector
A = argparse.ArgumentParser(); A.add_argument('out'); A.add_argument('ver'); A.add_argument('--w', type=int, default=1280); A.add_argument('--h', type=int, default=720); A.add_argument('--s', type=int, default=64); A.add_argument('--cam', default='hero'); A.add_argument('--th', type=int, default=4); A.add_argument('--open', type=float, default=.8)
a = A.parse_args(); HERE = os.path.dirname(os.path.abspath(__file__)); TEX = HERE + '/tex/'
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rnd = random.Random(5)
RIG = {}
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
dark, _ = mat('dark', '#15171d', .42, 0, .25); rubber, _ = mat('rubber', '#0c0d10', .65); hole, _ = mat('hole', '#030304', .9)
chrome, cb = mat('chrome', '#cfd4da', .13, 1); steel, _ = mat('steel', '#9aa2ab', .32, 1); gold, _ = mat('gold', '#ffb52a', .2, 1)
tapeM, tb = mat('tape', '#9aa1a9', .36, .55); q = N(tapeM, 'ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 26; q.inputs['Detail'].default_value = 4; bu = N(tapeM, 'ShaderNodeBump'); bu.inputs['Strength'].default_value = .5; bu.inputs['Distance'].default_value = .01; LK(tapeM, q.outputs[0], bu.inputs['Height']); LK(tapeM, bu.outputs[0], tb.inputs['Normal'])
glass, _ = mat('glass', '#ffffff', .02, 0, 0, trans=1, ior=1.12)

# ── the machine: 1 wide, 1.9 high, its front to -y ──
def machine(par):
    W, H, D = 1.0, 1.9, .76; f = -D / 2
    if a.ver == 'A': box(W, D, H, (0, 0, H / 2 + .09), blue, .045, par)
    else:   # the same cabinet with a real room behind the glass: a back, two sides, a top, a lower half
        box(W, .30, H, (0, D / 2 - .15, H / 2 + .09), blue, .045, par); box(.115, D, H, (-W / 2 + .0575, 0, H / 2 + .09), blue, .03, par); box(.115, D, H, (W / 2 - .0575, 0, H / 2 + .09), blue, .03, par); box(W - .02, D, .33, (0, 0, H + .09 - .165), blue, .045, par); box(W - .02, D, .70, (0, 0, .35 + .09), blue, .045, par)
    box(W + .025, D + .025, .15, (0, 0, .17), blueDk, .02, par)
    for s in (-1, 1):
        m, b = mat('side', '#ffffff', .35, 0, .5); pic(m, b, '0003.jpg'); quad(D - .09, 1.25, (s * (W / 2 + .0015), 0, 1.02), m, par, (math.pi / 2, 0, s * math.pi / 2))
        for k in range(7): box(.012, .34, .016, (s * (W / 2 + .001), .05, .30 + k * .034), hole, .004, par)
    for x in (-.4, .4):
        for y in (-.28, .28): cyl(.04, .11, (x, y, .05), rubber, par, r2=.03)
    # its sign: a lit box in a bright frame
    zs = H + .09 - .165; box(W - .05, .09, .235, (0, f - .015, zs), chrome, .028, par); m, b = mat('sign', '#fff3c8', .25, 0, .6); t = pic(m, b, '0000.jpg', (1, .4, 0, .6), 1.15); quad(W - .115, .175, (0, f - .0615, zs), m, par)
    for x in (-1, 1): cyl(.011, .012, (x * (W / 2 - .045), f - .062, zs + .09), steel, par, (math.pi / 2, 0, 0), 6)
    # the screen: a size too big, hung a little crooked on bolts and tape
    S = link(bpy.data.objects.new('screen', None), par); S.location = (0, f, 1.235); S.rotation_euler.y = math.radians(1.1); w, h = .745, .825; bz = .058
    for (ww, hh, x, z) in ((w + bz * 2, bz, 0, h / 2 + bz / 2), (w + bz * 2, bz, 0, -h / 2 - bz / 2), (bz, h + bz * 2, -w / 2 - bz / 2, 0), (bz, h + bz * 2, w / 2 + bz / 2, 0)): box(ww, .10, hh, (x, -.03, z), dark, .016, S)
    for (ww, hh, x, z) in ((w + .01, .012, 0, h / 2), (w + .01, .012, 0, -h / 2), (.012, h, -w / 2, 0), (.012, h, w / 2, 0)): box(ww, .05, hh, (x, -.045, z), chrome, .004, S)
    for x in (-1, 1):
        for z in (-.38, 0, .38): cyl(.014, .016, (x * (w / 2 + bz / 2), -.083, z), steel, S, (math.pi / 2, rnd.random(), 0), 6)
    for (x, z, r, L) in ((-.43, .415, .62, .25), (.43, .40, -.55, .25), (.44, -.40, .5, .22)):
        n = 14; V = []; [V.append((L * (i / n - .5), -.004 * math.sin(i * 1.3) - .003, s * .034 + .0015 * math.sin(i * 7 + s))) for i in range(n + 1) for s in (-1, 1)]; me = bpy.data.meshes.new('tp'); me.from_pydata(V, [], [(i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1) for i in range(n)]); me.materials.append(tapeM); o = link(bpy.data.objects.new('tp', me), S); o.location = (x, -.088, z); o.rotation_euler.y = r; smooth(o); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .003
    if a.ver == 'A':
        m, b = mat('face', '#000000', .07, 0, 1, spec=.6); pic(m, b, '0001.jpg', (812 / 1600, 1, 0, 0), 1.0, False); n = 24; V = []; UV = []
        for j in range(n + 1):
            for i in range(n + 1): u, v = i / n, j / n; V.append(((u - .5) * w, -.018 - .020 * (1 - (2 * u - 1) ** 2) * (1 - (2 * v - 1) ** 2) ** .8, (v - .5) * h)); UV.append((u, v))
        me = bpy.data.meshes.new('crt'); me.from_pydata(V, [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]); u = me.uv_layers.new(); [setattr(u.data[l.index], 'uv', UV[l.vertex_index]) for l in me.loops]; me.materials.append(m); smooth(link(bpy.data.objects.new('crt', me), S))
    else:
        bm, bb = mat('back', '#ff3f98', .6); tc = N(bm, 'ShaderNodeTexCoord'); se = N(bm, 'ShaderNodeSeparateXYZ'); LK(bm, tc.outputs['Object'], se.inputs[0]); at = N(bm, 'ShaderNodeMath', operation='ARCTAN2'); LK(bm, se.outputs[1], at.inputs[0]); LK(bm, se.outputs[0], at.inputs[1]); mu = N(bm, 'ShaderNodeMath', operation='MULTIPLY'); mu.inputs[1].default_value = 12; LK(bm, at.outputs[0], mu.inputs[0]); si = N(bm, 'ShaderNodeMath', operation='SINE'); LK(bm, mu.outputs[0], si.inputs[0]); gt = N(bm, 'ShaderNodeMath', operation='GREATER_THAN'); gt.inputs[1].default_value = 0; LK(bm, si.outputs[0], gt.inputs[0]); mx = N(bm, 'ShaderNodeMix', data_type='RGBA'); mx.inputs[6].default_value = lin('#ff2f8c'); mx.inputs[7].default_value = lin('#ff86be'); LK(bm, gt.outputs[0], mx.inputs['Factor']); LK(bm, mx.outputs[2], bb.inputs['Base Color']); LK(bm, mx.outputs[2], bb.inputs['Emission Color']); bb.inputs['Emission Strength'].default_value = .4
        quad(w + .06, h + .08, (0, D - .33, 0), bm, S); ym, _ = mat('yl', '#ffd21f', .5); bpy.ops.mesh.primitive_circle_add(vertices=96, radius=.30, fill_type='NGON', rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.location = (0, D - .335, .0); o.parent = S; o.data.materials.append(ym)
        g = quad(w, h, (0, -.03, 0), glass, S); g.visible_shadow = False; H3 = link(bpy.data.objects.new('head', None), S); H3.location = (-.01, .275, -.035); H3.scale = (.635,) * 3; man(H3)
        for (loc, e, c, sx, sy) in (((0, .0, h / 2 - .01), 7, (1, .93, .85), .5, .12), ((-.34, .0, .05), 2.6, (1, .78, .88), .08, .5), ((.34, .0, .05), 3.2, (.7, .85, 1), .08, .5)):
            l = bpy.data.lights.new('in', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = e; l.color = c; o = link(bpy.data.objects.new('in', l), S); o.location = loc; o.rotation_euler = (Vector((0, .15, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; o.visible_glossy = False; o.visible_transmission = False
    # eleven flavour buttons, lit from inside
    KC = ['#ff4a10', '#ffc800', '#4fc0ff', '#8a1fff', '#00b894', '#4fe024', '#ff6ab4', '#1f6bff', '#a8682a', '#7f8ca6', '#dfe4ea']; box(W - .10, .03, .215, (0, f - .004, .665), dark, .02, par)
    for i, c in enumerate(KC):
        r = 0 if i < 6 else 1; n = 5 if r else 6; x = ((i - 6 if r else i) - (n - 1) / 2) * .140; m, b = mat('k', c, .22, 0, .6, c, .55, sss=.25); box(.118, .06, .070, (x, f - .024, .712 - r * .094), m, .017, par); cyl(.0, .0, (9, 9, -9), m, bev=0) if 0 else None
    # the mouth it gives from
    box(.74, .05, .255, (0, f - .01, .40), chrome, .03, par); box(.655, .07, .175, (0, f - .004, .40), hole, .02, par); m, b = mat('flap', '#20242c', .3, 0, .6); fl = box(.645, .014, .150, (0, f - .052, .405), m, .01, par, (math.radians(-14), 0, 0)); pm, pb = mat('push', '#b8c0c8', .35, .3); t = pic(pm, pb, '0002.jpg', (1, .4, 0, .6), 0, False); LK(pm, t.outputs[0], pb.inputs['Alpha']); quad(.30, .0675, (0, f - .0605, .405), pm, par, (math.pi / 2 - math.radians(-14) - math.radians(28), 0, 0))
    tube([(.44, f + .02, 1.7), (.53, f + .04, 1.66), (.56, f + .12, 1.2), (.54, f + .1, .5), (.60, f - .02, .04), (.86, f - .20, .016), (1.15, f + .1, .016), (1.5, .5, .016)], .012, rubber, par)

# ── the man: origin between his eyes, front to -y, 1 = 400 of the drawing's points ──
def man(R):
    ax, ay, az, p, zc = .475, .43, .53, 2.45, .055; wide, opn = .215, a.open; RIG['R'] = R; RIG['rest'] = R.location.copy()
    skin, sb = mat('skin', '#ffbd86', .48, sss=.35, spec=.3); at = N(skin, 'ShaderNodeAttribute', attribute_name='m'); mx = N(skin, 'ShaderNodeMix', data_type='RGBA'); mx.inputs[6].default_value = lin('#ffbd86'); mx.inputs[7].default_value = lin('#5a0a20'); LK(skin, at.outputs['Fac'], mx.inputs['Factor']); LK(skin, mx.outputs[2], sb.inputs['Base Color'])
    front = lambda x, z: -ay * max(0, 1 - abs(x / ax) ** p - abs((z - zc) / az) ** p) ** (1 / p); up = lambda x: -.195 + .055 * (x / wide) ** 2 + .018 * (x / wide); low = lambda x: up(x) - .235 * opn * max(0, 1 - abs(x / wide) ** 3.2) ** .62
    nu, nv = 900, 560; u = np.linspace(0, 2 * np.pi, nu, endpoint=False); v = np.linspace(.002, np.pi - .002, nv); U, Vv = np.meshgrid(u, v); dx, dy, dz = np.sin(Vv) * np.sin(U), -np.sin(Vv) * np.cos(U), np.cos(Vv); r = (np.abs(dx / ax) ** p + np.abs(dy / ay) ** p + np.abs(dz / az) ** p) ** (-1 / p); X, Y, Z = dx * r, dy * r, dz * r + zc
    X0, Y0, Z0 = X, Y, Z
    def calc(op, wd):
        Y, Z = Y0.copy(), Z0
        X = X0 * (1 - .10 * np.clip((-.12 - Z) / .35, 0, 1) ** 1.5)   # a jaw a little narrower than his temples
        Y -= .072 * np.exp(-(X / .050) ** 2 - ((Z + .075) / .050) ** 2) * (Y < 0) + .024 * np.exp(-((X) / .026) ** 2 - ((Z - .0) / .07) ** 2) * (Y < 0)   # his nose, a soft wedge, never a button
        Y -= .018 * (np.exp(-((X - .25) / .10) ** 2 - ((Z + .15) / .08) ** 2) + np.exp(-((X + .25) / .10) ** 2 - ((Z + .15) / .08) ** 2)) * (Y < 0) * op
        xx = np.clip(np.abs(X) / wd, 0, 1); upz = -.195 + .055 * (X / wd) ** 2 + .018 * (X / wd); loz = upz - .235 * op * np.clip(1 - xx ** 3.2, 0, 1) ** .62; dist = np.minimum(upz - Z, Z - loz); dist = np.where((np.abs(X) < wd) & (Y < 0), dist, -1); k = np.clip(dist / .010, 0, 1); k = k * k * (3 - 2 * k); Y = Y + .20 * k; lip = np.exp(-(np.clip(np.abs(dist + .012), 0, 1) / .010) ** 2) * (Y < 0) * (np.abs(X) < wd * 1.05); Y = Y - .006 * lip
        return np.stack([X, Y, Z], -1).reshape(-1, 3), np.clip(k * 1.4 - .25, 0, 1).reshape(-1).astype('f4')
    V, MK = calc(opn, wide)
    i, j = np.meshgrid(np.arange(nu), np.arange(nv - 1)); i2 = (i + 1) % nu; F = np.stack([j * nu + i, (j + 1) * nu + i, (j + 1) * nu + i2, j * nu + i2], -1).reshape(-1, 4)
    me = bpy.data.meshes.new('face'); me.from_pydata(V.tolist(), [], F.tolist()); q = me.attributes.new('m', 'FLOAT', 'POINT'); q.data.foreach_set('value', MK); RIG['face'] = (me, calc); me.materials.append(skin); smooth(link(bpy.data.objects.new('face', me), R))
    for s in (-1, 1): ball((.055, .05, .095), (s * .485, .0, -.01), skin, R, (0, s * .15, 0)); ball((.03, .03, .055), (s * .502, -.035, -.01), mat('earin', '#e08a5c', .55)[0], R, (0, s * .15, 0))
    # teeth and a tongue
    tm, _ = mat('teeth', '#fffaf0', .18, 0, .4, sss=.1); n = 40
    def teeth(op, wd, n=n, front=front):
        VV = []
        for i in range(n + 1): q = i / n * 2 - 1; x = q * wd * .95; u_ = -.195 + .055 * q * q * .9 + .018 * q; y = front(x, u_) + .040; h = .068 * min(1, op * 1.6) * (1 - .35 * abs(q) ** 3); VV += [(x, y, u_ + .02), (x, y - .004, u_ - h * .5), (x, y + .004, u_ - h), (x, y + .03, u_ - h), (x, y + .03, u_ + .02)]
        return VV
    VV = teeth(opn, wide)
    FF = [(i * 5 + q, i * 5 + q + 1, i * 5 + q + 6, i * 5 + q + 5) for i in range(n) for q in range(4)]; me = bpy.data.meshes.new('teeth'); me.from_pydata(VV, [], FF); me.materials.append(tm); RIG['teeth'] = (me, teeth); smooth(link(bpy.data.objects.new('teeth', me), R))
    RIG['tongue'] = ball((.125, .13, .075), (.005, front(0, -.38) + .165, low(0) + .035), mat('tongue', '#ff5f7e', .35, 0, .3, sss=.3)[0], R, (.35, 0, 0))
    # eyes: big, wide set; lids half down (he is selling); catchlights
    wm, _ = mat('white', '#ffffff', .12, 0, 1); pm, _ = mat('pup', '#120818', .08, 0, 1); hl, _ = mat('hl', '#ffffff', .5, emit='#ffffff', es=2.2); hm, _ = mat('hair', '#1d0e2b', .62, spec=.25)
    for s in (-1, 1):
        ex, ez = s * .185, .035; ey = front(ex, ez); E = link(bpy.data.objects.new('eye', None), R); E.location = (ex, ey + .035, ez); E.rotation_euler = (0, 0, s * .22); ball((.098, .075, .122), (0, 0, 0), wm, E); PP = link(bpy.data.objects.new('pp', None), E); RIG.setdefault('pup', []).append(PP); ball((.050, .030, .068), (-s * .014, -.056, -.006), pm, PP); ball((.016, .010, .020), (-s * .014 - .016, -.086, .022), hl, PP, n=24); ball((.008, .006, .010), (-s * .014 + .018, -.085, -.030), hl, PP, n=16)
        nu2, nv2 = 64, 26   # the lid: a shell over the eye, its edge a fold
        def lid(cut, s=s, nu2=nu2, nv2=nv2):
            VV = []
            for jj in range(nv2 + 1): zz = 1 - (1 - cut) * jj / nv2; rr = math.sqrt(max(0, 1 - zz * zz)); [VV.append((math.sin(t) * rr * .107, -math.cos(t) * rr * (.088 + .016 * max(0, min(1, (.3 - cut) / .5))), zz * .131 + (-.018 * s * math.sin(t) * rr if jj else 0))) for t in [q / nu2 * 2 * math.pi for q in range(nu2)]]
            return VV
        VV = lid(.30 if s < 0 else .36)
        me = bpy.data.meshes.new('lid'); me.from_pydata(VV, [], [(jj * nu2 + i, (jj + 1) * nu2 + i, (jj + 1) * nu2 + (i + 1) % nu2, jj * nu2 + (i + 1) % nu2) for jj in range(nv2) for i in range(nu2)]); me.materials.append(mat('lid', '#f0a56c', .5, sss=.2, spec=.3)[0]); RIG.setdefault('lids', []).append((me, lid)); o = smooth(link(bpy.data.objects.new('lid', me), E)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .012; q.offset = 1; q = o.modifiers.new('b', 'BEVEL'); q.width = .004; q.segments = 2; q.limit_method = 'ANGLE'
        la_ = [(x, -.106 * math.sqrt(max(0, 1 - (x / .112) ** 2 - ((.012 - 5 * x * x) / .131) ** 2)) - .012, .012 - 5 * x * x) for x in (-.098, -.07, -.035, 0, .035, .07, .098)]; la_ = tube(la_, .011, hm, E, [.4, .9, 1.1, 1.1, 1.1, .9, .4]); la_.hide_render = True; RIG.setdefault('lash', []).append(la_)
        hi = .035 if s > 0 else 0; pts = [(s * .075, .185 + hi), (s * .15, .222 + hi), (s * .24, .222 + hi), (s * .325, .165 + hi * .7)]; o = tube([(x - s * .2, front(x, z) - .018, z - .2) for x, z in pts], .036, hm, R, [1.05, 1.25, 1.0, .35]); o.location = (s * .2, 0, .2); RIG.setdefault('brow', []).append(o)
    # the hair: fat sculpted locks, matt; swept up off his brow and over, long behind
    ball((.50, .40, .36), (0, .07, .46), hm, R)
    hr = random.Random(8)   # a mane swept from his right up and over to his left: locks laid one on another, each its own way
    for i in range(30):
        q = i / 29; y = mix(-.33, .40, q ** 1.15); H = .015 + .47 * math.sin(math.pi * min(1, .015 + q * .74)) + hr.uniform(-.02, .03); j1, j2, j3 = hr.uniform(-.04, .05), hr.uniform(-.05, .05), hr.uniform(-.10, .06); rr = hr.uniform(.050, .074); wv = .018 * (i % 2)
        tube([(-.45 + j1, y * .62 - .02, .36), (-.52 + j1, y - .03 - wv, .42 + H * .55), (-.27 + j2, y - .055 - wv, .42 + H * 1.10), (.06 + j2, y - .045, .42 + H * 1.13), (.38, y + .01 - wv, .43 + H * .88 + j3 * .5), (.55 + j3 * .5, y + .07, .42 + H * .42 + j3), (.60 + j3, y + .12, .44 + j3)], rr, hm, R, [.5, 1, 1.12, 1.12, .95, .6, .06])
    for s in (-1, 1):
        for i in range(8):
            q = i / 7; y = mix(-.08, .30, q); o_ = rnd.uniform(-.02, .03); tube([(s * .40, y * .6, .42), (s * (.515 + o_), y, .16), (s * (.53 + o_), y + .02, -.14), (s * (.49 + o_), y - .01, -.42), (s * (.56 + o_ * 2), y - .03, -.66 - .05 * math.sin(i * 2)), (s * (.66 + o_), y - .02, -.76)], .066, hm, R, [.8, 1, 1.1, 1, .7, .12])
        tube([(s * .43, -.17, .36), (s * .472, -.155, .22), (s * .482, -.13, .08), (s * .475, -.11, -.05)], .05, hm, R, [1, 1, .7, .1])
    # the band: yellow with a pink stripe, a knot, two tails
    bm, bb = mat('band', '#ffc81a', .7, spec=.2); uvn = N(bm, 'ShaderNodeTexCoord'); se = N(bm, 'ShaderNodeSeparateXYZ'); LK(bm, uvn.outputs['UV'], se.inputs[0]); cr = N(bm, 'ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; cr.color_ramp.elements[0].color = lin('#ffc81a'); e = cr.color_ramp.elements.new(.36); e.color = lin('#ff2f8c'); e = cr.color_ramp.elements.new(.64); e.color = lin('#ffc81a'); cr.color_ramp.elements[-1].color = lin('#ffc81a'); LK(bm, se.outputs[1], cr.inputs[0]); LK(bm, cr.outputs[0], bb.inputs['Base Color'])
    n = 160; VV, UV = [], []; ring = 10
    for i in range(n):
        t = i / n * 2 * math.pi; c, s_ = math.cos(t), math.sin(t); rr = (abs(s_ / (ax * 1.0)) ** 2.5 + abs(c / (ay * 1.0)) ** 2.5) ** (-1 / 2.5)
        for j in range(ring): v = j / (ring - 1); z = .345 + (v - .5) * .135 - .03 * s_; bul = .030 + .016 * math.sin(math.pi * v); sh = max(0, 1 - abs((z - zc) / az) ** p) ** (1 / p); VV.append((s_ * (rr * sh + bul), -c * (rr * sh + bul), z)); UV.append((i / n * 8, v))
    me = bpy.data.meshes.new('band'); me.from_pydata(VV, [], [(i * ring + j, ((i + 1) % n) * ring + j, ((i + 1) % n) * ring + j + 1, i * ring + j + 1) for i in range(n) for j in range(ring - 1)]); ul = me.uv_layers.new(); [setattr(ul.data[l.index], 'uv', UV[l.vertex_index]) for l in me.loops]; me.materials.append(bm); o = smooth(link(bpy.data.objects.new('band', me), R)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .02
    ball((.055, .06, .065), (.515, -.05, .335), mat('knot', '#ffc81a', .7)[0], R)
    for pts in ([(.53, -.06, .33), (.60, -.10, .30), (.66, -.09, .20), (.70, -.12, .10)], [(.53, -.05, .31), (.575, -.11, .22), (.585, -.12, .08), (.62, -.15, -.03)]):
        VV, UV, m_ = [], [], 16
        for i in range(m_ + 1):
            t = i / m_; B = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3]; P = [sum(b * p_[d] for b, p_ in zip(B, pts)) for d in range(3)]; w = .03 + .035 * t; VV += [(P[0] - w * .9, P[1], P[2] - w * .5), (P[0] + w * .9, P[1] - .012 * math.sin(t * 9), P[2] + w * .5)]; UV += [(t, 0), (t, 1)]
        me = bpy.data.meshes.new('tail'); me.from_pydata(VV, [], [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(m_)]); ul = me.uv_layers.new(); [setattr(ul.data[l.index], 'uv', UV[l.vertex_index]) for l in me.loops]; me.materials.append(bm); o = smooth(link(bpy.data.objects.new('tail', me), R)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .016
    # the collar, the shirt and the chain under his chin
    teal, _ = mat('teal', '#0fbfb4', .42, 0, .15); pk, _ = mat('pk', '#ff2f8c', .42, 0, .15); ball((.62, .36, .42), (0, .05, -.93), teal, R); ball((.20, .20, .24), (0, .0, -.55), skin, R) if 0 else cyl(.17, .3, (0, .03, -.55), mat('neck', '#f0a56c', .5, sss=.3)[0], R)
    ball((.20, .10, .22), (0, -.235, -.78), mat('shirt', '#fff6e0', .7)[0], R); [tube([(s * .17, -.02, -.52), (s * .27, -.20, -.60), (s * .17, -.33, -.74), (s * .05, -.35, -.92)], .062, pk, R, [.8, 1.1, 1, .5]) for s in (-1, 1)]
    for i in range(17): t = (i / 16 - .5) * 2.3; bpy.ops.mesh.primitive_torus_add(major_segments=28, minor_segments=10, major_radius=.034, minor_radius=.0125); o = bpy.context.object; o.location = (math.sin(t) * .235, -.16 - .205 * math.cos(t), -.56 - .17 * math.cos(t)); o.rotation_euler = (math.pi / 2 + (.9 if i % 2 else -.2), 0, t); o.parent = R; o.data.materials.append(gold); smooth(o)
mix = lambda p, q, k: p + (q - p) * k
def setco(me, V): me.vertices.foreach_set('co', np.asarray(V, 'f4').reshape(-1)); me.update()
def act(op=.8, wd=.215, lid=(.30, .36), look=(0, 0), brow=(0, 0, 0), head=(0, 0, 0), up=0):   # one moment of his face
    me, f = RIG['face']; V, K_ = f(max(.05, op), wd); setco(me, V); me.attributes['m'].data.foreach_set('value', K_); me, f = RIG['teeth']; setco(me, f(max(.05, op), wd)); g = RIG['tongue']; g.location.z = -.195 - .235 * op + .035 - (.12 if op < .35 else 0); g.scale = (.125 * wd / .215, .13, .075)
    for (me, f), c in zip(RIG['lids'], lid): setco(me, f(c))
    for o in RIG['pup']: o.location = (look[0] * .030, 0, look[1] * .025)
    for o, s in zip(RIG['brow'], (-1, 1)): o.location.z = .2 + brow[0] + brow[1] * s; o.rotation_euler.y = brow[2] * s
    R = RIG['R']; R.rotation_euler = head; R.location = RIG['rest'] + Vector((0, 0, up))

# ── the lot at dusk ──
def world():
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); se = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], se.inputs[0]); nt.links.new(se.outputs[2], cr.inputs[0]); nt.links.new(cr.outputs[0], nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value = .75
    E = cr.color_ramp.elements; E[0].position = 0; E[0].color = lin('#ff7a3c'); E[1].position = 1; E[1].color = lin('#150a30')
    for p_, c in ((.07, '#ff4f6a'), (.17, '#c22a80'), (.36, '#54208a')): e = E.new(p_); e.color = lin(c)
    # the sand: soft dunes, wind ripples, grains; it runs down under the water
    g, gb = mat('sand', '#f2bf86', .85, spec=.25); tc = N(g, 'ShaderNodeTexCoord'); se = N(g, 'ShaderNodeSeparateXYZ'); LK(g, tc.outputs['Object'], se.inputs[0]); mr = N(g, 'ShaderNodeMapRange'); LK(g, se.outputs[2], mr.inputs[0]); mr.inputs[1].default_value = -.10; mr.inputs[2].default_value = -.01; mr.inputs[3].default_value = 1; mr.inputs[4].default_value = 0
    mx = N(g, 'ShaderNodeMix', data_type='RGBA'); mx.inputs[6].default_value = lin('#f2bf86'); mx.inputs[7].default_value = lin('#9a6248'); LK(g, mr.outputs[0], mx.inputs['Factor']); n1 = N(g, 'ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 260; n1.inputs['Detail'].default_value = 3; LK(g, tc.outputs['Object'], n1.inputs['Vector']); m2 = N(g, 'ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); m2.inputs['Factor'].default_value = .35; LK(g, mx.outputs[2], m2.inputs[6]); LK(g, n1.outputs[0], m2.inputs[7]); LK(g, m2.outputs[2], gb.inputs['Base Color']); r2 = N(g, 'ShaderNodeMapRange'); LK(g, mr.outputs[0], r2.inputs[0]); r2.inputs[3].default_value = .88; r2.inputs[4].default_value = .12; LK(g, r2.outputs[0], gb.inputs['Roughness'])
    bu = N(g, 'ShaderNodeBump'); bu.inputs['Distance'].default_value = .004; bu.inputs['Strength'].default_value = .6; LK(g, n1.outputs[0], bu.inputs['Height']); LK(g, bu.outputs[0], gb.inputs['Normal'])
    nx, ny = 620, 420; X, Y = np.meshgrid(np.linspace(-11, 11, nx), np.linspace(-5.2, 7, ny)); R_ = np.random.default_rng(4); Z = np.zeros_like(X)
    for f_, am in ((.5, .030), (1.1, .022), (2.3, .012), (4.5, .006)):
        for _ in range(5): th = R_.uniform(0, 6.28); Z += am * .5 * np.sin(f_ * 2.2 * (X * math.cos(th) + Y * math.sin(th)) + R_.uniform(0, 6.28))
    Z += .006 * np.sin(Y * 34 + X * 5 + 2.2 * np.sin(X * 1.7 + Y) + 1.2 * np.sin(X * 4.1)) * np.clip(1 - np.abs(np.sin(X * .8 + Y * .6)), .15, 1); Z *= np.clip((np.hypot(X, Y * .9) - .55) / 1.2, .12, 1); Z -= np.clip((Y - 1.5) / 3.6, 0, 3) ** 1.3 * .34
    for (cx, cy, rr, hh) in SANDY: q = np.hypot(X - cx, Y - cy); Z += hh * np.exp(-((q - rr) / (rr * .55)) ** 2)
    me = bpy.data.meshes.new('sand'); i, j = np.meshgrid(np.arange(nx - 1), np.arange(ny - 1)); me.from_pydata(np.stack([X, Y, Z], -1).reshape(-1, 3).tolist(), [], np.stack([j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i], -1).reshape(-1, 4).tolist()); me.materials.append(g); smooth(link(bpy.data.objects.new('sand', me)))
    # the sea: long low swells, the sun's road on it, foam where it meets the sand
    wm, wb = mat('sea', '#0a5a72', .10, spec=.8); tc = N(wm, 'ShaderNodeTexCoord'); mp = N(wm, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.55, 2.2, 1); LK(wm, tc.outputs['Object'], mp.inputs[0]); RIG['sea'] = mp; n1 = N(wm, 'ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 1.5; n1.inputs['Detail'].default_value = 7; LK(wm, mp.outputs[0], n1.inputs['Vector']); bu = N(wm, 'ShaderNodeBump'); bu.inputs['Distance'].default_value = .10; bu.inputs['Strength'].default_value = .9; LK(wm, n1.outputs[0], bu.inputs['Height']); LK(wm, bu.outputs[0], wb.inputs['Normal'])
    se = N(wm, 'ShaderNodeSeparateXYZ'); LK(wm, tc.outputs['Object'], se.inputs[0]); n2 = N(wm, 'ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .8; n2.inputs['Detail'].default_value = 9; LK(wm, tc.outputs['Object'], n2.inputs['Vector']); ad = N(wm, 'ShaderNodeMath', operation='MULTIPLY_ADD'); LK(wm, n2.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = 2.6; LK(wm, se.outputs[1], ad.inputs[2]); RIG['foam'] = ad; cr = N(wm, 'ShaderNodeValToRGB'); mr = N(wm, 'ShaderNodeMapRange'); LK(wm, ad.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = 3; mr.inputs[2].default_value = 8; LK(wm, mr.outputs[0], cr.inputs[0]); E = cr.color_ramp.elements; E[0].position = 0; E[0].color = (1,) * 4; E[1].position = 1; E[1].color = (0, 0, 0, 1)
    for p_, v in ((.20, 1), (.25, .12), (.34, .0), (.40, .75), (.43, .05), (.60, 0), (.64, .45), (.66, 0)): e = E.new(p_); e.color = (v, v, v, 1)
    mx = N(wm, 'ShaderNodeMix', data_type='RGBA'); mx.inputs[6].default_value = lin('#0a5a72'); mx.inputs[7].default_value = lin('#fff3ea'); LK(wm, cr.outputs[0], mx.inputs['Factor']); LK(wm, mx.outputs[2], wb.inputs['Base Color']); r2 = N(wm, 'ShaderNodeMapRange'); LK(wm, cr.outputs[0], r2.inputs[0]); r2.inputs[3].default_value = .10; r2.inputs[4].default_value = .7; LK(wm, r2.outputs[0], wb.inputs['Roughness']); bpy.ops.mesh.primitive_plane_add(size=160, location=(0, 81.5, -.13)); o = bpy.context.object; o.data.transform(__import__('mathutils').Matrix.Translation((0, 80, 0))); o.location = (0, 1.5, -.13); o.data.materials.append(wm)
    sm, _ = mat('sun', '#000000', emit='#ffc14a', es=3.2); bpy.ops.mesh.primitive_circle_add(vertices=96, radius=4.9, fill_type='NGON', rotation=(math.pi / 2, 0, 0), location=(-8.4, 44, 2.5)); bpy.context.object.data.materials.append(sm)
    hm, _ = mat('hills', '#4a1a5e', .9); [ball((w_, 1, h_), (x, 46, -.1), hm, n=32) for x, w_, h_ in ((15, 8, 2.1), (20, 7, 3.1), (26, 8, 1.7))]
    for row, (y, z, c) in enumerate(((2.6, 3.0, '#ffb347'), (4.6, 3.5, '#ff5fa8'), (7.0, 4.0, '#39e0d0'))):   # strings of bulbs, out of focus
        m, _ = mat('bulb', '#000000', emit=c, es=11)
        for i in range(26): x = (i - 12.5) * .62; ball(.045, (x, y, z - .55 * (1 - ((i % 13) / 6 - 1) ** 2)), m, n=12)
    # palms: a ringed trunk that leans, fronds of separate leaves, three coconuts
    tk, _ = mat('trunk', '#8a5a3c', .8); nut, _ = mat('nut', '#4a2a1a', .55); lf, lb = mat('leaf', '#2f9a4a', .42, sss=.15, spec=.4); rp = random.Random(6); RIG['palms'] = []
    def palm(x, y, lean, hgt, k=1, turn=0):
        P = link(bpy.data.objects.new('palm', None)); P.location = (x, y, -.15); c = lambda q: (lean * q * q, 0, hgt * q); n = 20
        for i in range(n): q = i / n; a_, b_ = Vector(c(q)), Vector(c(q + 1 / n)); d_ = b_ - a_; o = cyl(.105 * k * (1.25 - .55 * q), d_.length * 1.12, (a_ + b_) / 2, tk, P, n=18, r2=.130 * k * (1.25 - .55 * q), bev=.006); o.rotation_euler = d_.to_track_quat('Z', 'Y').to_euler()
        T_ = link(bpy.data.objects.new('crown', None), P); T_.location = c(1); RIG['palms'].append(T_)
        for i in range(3): ball(.10 * k, (math.cos(i * 2.1 + 4) * .13 * k, math.sin(i * 2.1 + 4) * .13 * k, -.08), nut, T_, n=20)
        for i in range(13):
            az_ = i / 13 * 2 * math.pi + turn + rp.uniform(-.15, .15); L = (1.25 + rp.uniform(-.15, .2)) * k; rise = rp.uniform(.25, .75); dr = rp.uniform(.9, 1.35); VV, FF = [], []; sp_ = lambda q: Vector((L * q, 0, L * (rise * q - dr * q * q))); m_ = 30
            for h in range(1, m_):
                q = h / m_; B0 = sp_(q); tan = (sp_(q + .01) - B0).normalized(); ln = L * .36 * math.sin(math.pi * min(1, .12 + q * .86)) ** .8; w2 = L * .020
                for sd in (-1, 1): tip = B0 + Vector((tan.x * ln * .55, sd * ln * .8, tan.z * ln * .55 - ln * .42)); mid = B0 + (tip - B0) * .5 + Vector((0, 0, ln * .07)); b0 = len(VV); VV += [B0 - tan * w2, B0 + tan * w2, mid + tan * w2 * .9, mid - tan * w2 * .9, tip]; FF += [(b0, b0 + 1, b0 + 2, b0 + 3), (b0 + 3, b0 + 2, b0 + 4)]
            me = bpy.data.meshes.new('fr'); me.from_pydata(VV, [], FF); me.materials.append(lf); o = link(bpy.data.objects.new('fr', me), T_); o.rotation_euler = (0, 0, az_); tb = tube([tuple(sp_(q / 5)) for q in range(6)], .016 * k, lf, T_, [1.3, 1, .8, .6, .4, .1]); tb.rotation_euler = (0, 0, az_)
    palm(2.75, 2.1, -.55, 2.55, 1.15, .3); palm(-4.3, 4.2, .75, 3.0, 1.2, 1); palm(4.9, 4.4, .5, 2.9, 1.1, 2)
    # his surfboard, stood in the sand
    bm_, bb_ = mat('board', '#fff3dc', .18, 0, 1); tc = N(bm_, 'ShaderNodeTexCoord'); se = N(bm_, 'ShaderNodeSeparateXYZ'); LK(bm_, tc.outputs['Object'], se.inputs[0]); mr = N(bm_, 'ShaderNodeMapRange'); mu = N(bm_, 'ShaderNodeMath', operation='MULTIPLY_ADD'); LK(bm_, se.outputs[2], mu.inputs[0]); mu.inputs[1].default_value = .22; LK(bm_, se.outputs[0], mu.inputs[2]); LK(bm_, mu.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = -1; mr.inputs[2].default_value = 1; cr = N(bm_, 'ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; LK(bm_, mr.outputs[0], cr.inputs[0]); LK(bm_, cr.outputs[0], bb_.inputs['Base Color']); E = cr.color_ramp.elements; E[0].color = lin('#fff3dc'); E[1].position = .66; E[1].color = lin('#fff3dc')
    for p_, c_ in ((.36, '#ff2f8c'), (.45, '#ffc81a'), (.54, '#12c4b8')): e = E.new(p_); e.color = lin(c_)
    bd = ball((.27, .045, 1.05), (-2.05, 1.15, .86), bm_, rot=(-.10, .13, .12)); cyl(.0001, .0001, (0, 0, -9), nut, bev=0)
def area(loc, at, sx, sy, e, col=(1, 1, 1)): l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = e; l.color = col; o = link(bpy.data.objects.new('a', l)); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
import canlib
LAB = os.environ.get('LABELS', HERE + '/labels')
def can(el, loc, h=.30, turn=0, roll=0, pitch=0): r = canlib.build(types.SimpleNamespace(labels=LAB, el=el, swell=0, part='all', open=False, tab=0, dry=False)); r.scale = (h / 1.72,) * 3; r.location = loc; r.rotation_euler = (math.radians(pitch), math.radians(roll), math.radians(turn)); return r

CANP = (('fire', -.80, -1.0, -4, 0, 5), ('toxic', -1.24, -.62, 16, 0, -6), ('electric', 1.0, -1.02, 30, 90, 0), ('flux', 1.32, -.30, -10, 0, 7)); SANDY = [(x, y, .15, .035) for _, x, y, *_r in CANP] + [(x, y, .09, .05) for x, y in ((-.46, -.16), (.31, -.38), (-.31, .38), (.46, .16))]
world(); M = link(bpy.data.objects.new('M', None)); M.rotation_euler = (0, math.radians(-1.2), math.radians(16)); machine(M)
[can(e_, (x, y, .10 if ro else -.02), .46, tu, ro, pi_) for e_, x, y, tu, ro, pi_ in CANP]; nut = ball(.13, (1.60, .52, .07), mat('nut2', '#5a3320', .6)[0], M)   # (his cable goes into a coconut)
area((-2.4, -3.2, 3.2), (0, 0, 1.1), 1.6, 1.6, 120, (1, .93, .86)); area((2.9, -1.2, 2.2), (.2, 0, 1.1), .5, 2.6, 95, (.55, .78, 1)); area((-3.4, 1.2, 2.4), (0, 0, 1.2), .5, 2.0, 70, (1, .35, .62)); area((2.0, 2.4, 2.8), (0, 0, 1.4), .6, 2.2, 150, (1, .62, .28)); area((0, -3.4, .7), (0, 0, .5), 2.4, .5, 22, (1, .7, .85))
cam = bpy.data.cameras.new('c'); co = link(bpy.data.objects.new('c', cam)); sc.camera = co
CAMS = {'hero': ((-.55, -4.7, .62), (.10, 0, .99), 37, 2.4), 'close': ((.12, -2.25, 1.20), (.035, -.2, 1.255), 50, 4.2), 'can': ((-1.15, -2.0, .22), (-.58, -.70, .30), 50, 2.2)}
def shoot(loc, at, lens, fs, foc=None):
    co.location = loc; co.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.dof.use_dof = True; cam.dof.aperture_fstop = fs * .35; cam.dof.focus_distance = (Vector(foc or at) - Vector(loc)).length
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = a.w, a.h; r.threads_mode = 'FIXED'; r.threads = a.th; sc.cycles.samples = a.s; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .03; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 7; sc.cycles.transmission_bounces = 5; sc.cycles.sample_clamp_indirect = 6; sc.cycles.caustics_refractive = False; sc.cycles.caustics_reflective = False; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; r.image_settings.file_format = 'PNG'
if not os.environ.get('CLIP'):
    shoot(*CAMS[a.cam], (-.1, -.42, 1.1) if a.cam == 'hero' else None); [act(a.open, brow=(0, .015, 0), head=(0, .03, -.10)) if a.ver == 'B' else 0]; r.filepath = os.path.abspath(a.out); bpy.ops.render.render(write_still=True)
