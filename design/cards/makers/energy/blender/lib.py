# the card studio's real pictures: Blender (Cycles). Shared: metals, paint, glass, stone, fire, labels, lights, camera, print
import bpy, bmesh, math, random, re, sys, os, time
from math import sin, cos, pi, radians as rad
from mathutils import Vector, Matrix, noise
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/out'; os.makedirs(OUT, exist_ok=True)
W, H = 900, 1050
def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]; return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (1,)
def start(seed=1):
    bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(seed); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; return s
def world(col='#000000', k=1.0, grad=None):
    n = bpy.context.scene.world.node_tree; bg = n.nodes.get('Background') or n.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = hexc(col); bg.inputs[1].default_value = k
    o = n.nodes.get('World Output') or n.nodes.new('ShaderNodeOutputWorld'); n.links.new(bg.outputs[0], o.inputs[0])
    if grad:
        tc = n.nodes.new('ShaderNodeTexCoord'); sp = n.nodes.new('ShaderNodeSeparateXYZ'); r = n.nodes.new('ShaderNodeValToRGB'); n.links.new(tc.outputs['Generated'], sp.inputs[0]); hz = n.nodes.new('ShaderNodeMath'); hz.operation = 'MULTIPLY_ADD'; hz.inputs[1].default_value = .5; hz.inputs[2].default_value = .5; n.links.new(sp.outputs[2], hz.inputs[0]); n.links.new(hz.outputs[0], r.inputs[0]); ramp(r, grad); n.links.new(r.outputs[0], bg.inputs[0])
def ramp(node, stops):
    e = node.color_ramp.elements
    while len(e) > 1: e.remove(e[-1])
    e[0].position = stops[0][0]; e[0].color = hexc(stops[0][1]) if isinstance(stops[0][1], str) else stops[0][1]
    for p, c in stops[1:]:
        q = e.new(p); q.color = hexc(c) if isinstance(c, str) else c
def mat(name, col='#888888', metal=0, rough=.4, coat=0, trans=0, ior=1.45, emit=None, ek=1, sss=0, bump=None, brush=0, wear=None, grime=None, img=None, sheen=0, alpha=1, var=0, rvar=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; N, L = t.nodes, t.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); I = b.inputs
    I['Base Color'].default_value = hexc(col); I['Metallic'].default_value = metal; I['Roughness'].default_value = rough; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .06; I['Transmission Weight'].default_value = trans; I['IOR'].default_value = ior; I['Alpha'].default_value = alpha
    if sheen: I['Sheen Weight'].default_value = sheen
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.4, .25, .15)
    if emit: I['Emission Color'].default_value = hexc(emit); I['Emission Strength'].default_value = ek
    tc = N.new('ShaderNodeTexCoord'); cur = None
    def nz(sc, det=6, r=.6, vec=None, dist=0):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det; n.inputs['Roughness'].default_value = r; n.inputs['Distortion'].default_value = dist; L.new(vec or tc.outputs['Object'], n.inputs['Vector']); return n
    def mixc(fac, a, bcol):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(fac, x.inputs[0])
        if a is None: x.inputs[6].default_value = hexc(col)
        else: L.new(a, x.inputs[6])
        x.inputs[7].default_value = hexc(bcol); return x.outputs[2]
    if img:
        i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(img, check_existing=True); L.new(tc.outputs['UV'], i.inputs[0]); cur = i.outputs[0]
    if var:
        n = nz(3.1, 5); r = N.new('ShaderNodeValToRGB'); ramp(r, [(.35, (0, 0, 0, 1)), (.7, (var, var, var, 1))]); L.new(n.outputs[0], r.inputs[0]); cur = mixc(r.outputs[0], cur, '#000000')
    if wear:   # worn edges: (colour, how far, scale of the breakup)
        bv = N.new('ShaderNodeBevel'); bv.inputs[0].default_value = wear[1]; bv.samples = 8; g = N.new('ShaderNodeNewGeometry'); d = N.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; L.new(bv.outputs[0], d.inputs[0]); L.new(g.outputs['Normal'], d.inputs[1])
        n = nz(wear[2], 8, .7); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; L.new(n.outputs[0], a.inputs[0]); a.inputs[1].default_value = .22; L.new(d.outputs['Value'], a.inputs[2]); r = N.new('ShaderNodeValToRGB'); ramp(r, [(1.045 / 1.3, (1, 1, 1, 1)), (1.075 / 1.3, (0, 0, 0, 1))]); q = N.new('ShaderNodeMath'); q.operation = 'DIVIDE'; q.inputs[1].default_value = 1.3; L.new(a.outputs[0], q.inputs[0]); L.new(q.outputs[0], r.inputs[0]); cur = mixc(r.outputs[0], cur, wear[0])
        mm = N.new('ShaderNodeMath'); mm.operation = 'MAXIMUM'; mm.inputs[1].default_value = metal; L.new(r.outputs[0], mm.inputs[0]); L.new(mm.outputs[0], I['Metallic'])
    if grime:   # (colour, amount, scale)
        n = nz(grime[2], 9, .72, dist=.4); r = N.new('ShaderNodeValToRGB'); ramp(r, [(.42, (0, 0, 0, 1)), (.72, (grime[1],) * 3 + (1,))]); L.new(n.outputs[0], r.inputs[0]); cur = mixc(r.outputs[0], cur, grime[0])
    if cur: L.new(cur, I['Base Color'])
    if rvar:
        n = nz(7, 8, .7); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .75; r.inputs[3].default_value = max(0, rough - rvar); r.inputs[4].default_value = rough + rvar; L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], I['Roughness'])
    if brush:
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = {1: (1, 60, 60), 2: (60, 1, 60), 3: (60, 60, 1)}[int(brush)]; L.new(tc.outputs['Object'], mp.inputs[0]); n = nz(9, 4, .7, mp.outputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .01; L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], I['Normal'])
        r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = max(.03, rough - .1); r.inputs[4].default_value = rough + .14; L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], I['Roughness'])
    if bump:   # [(scale, strength, distance), ...]
        prev = None
        for sc, st, di in bump:
            n = nz(sc, 8, .65); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = st; bp.inputs['Distance'].default_value = di; L.new(n.outputs[0], bp.inputs['Height'])
            if prev: L.new(prev, bp.inputs['Normal'])
            prev = bp.outputs[0]
        L.new(prev, I['Normal'])
    return m
def glow(name, col, k):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = hexc(col); e.inputs[1].default_value = k; o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0], o.inputs[0]); return m
def obj(name, me, m=None, smooth=True, parent=None):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if smooth and hasattr(me, 'polygons'): me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if parent: o.parent = parent
    return o
def place(o, loc=(0, 0, 0), rot=(0, 0, 0), sc=1):
    o.location = loc; o.rotation_euler = [rad(a) for a in rot]; o.scale = (sc,) * 3 if isinstance(sc, (int, float)) else sc; return o
def grp(loc=(0, 0, 0), rot=(0, 0, 0), sc=1): o = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(o); return place(o, loc, rot, sc)
def bev(o, w=.02, seg=3, ang=35):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = rad(ang); b.harden_normals = False; o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
def lathe(pts, m, seg=96, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), crease=True, sc=1, urep=1):   # pts [(r, z)]: turned about z; its uv: round and up
    me = bpy.data.meshes.new('l'); bm = bmesh.new(); uv = bm.loops.layers.uv.new(); z0, z1 = pts[0][1], pts[-1][1]; Ls = [0]
    for a, b in zip(pts, pts[1:]): Ls.append(Ls[-1] + math.dist(a, b))
    V = [[bm.verts.new((r * cos(2 * pi * i / seg), r * sin(2 * pi * i / seg), z)) for i in range(seg)] if r > 1e-6 else [bm.verts.new((0, 0, z))] for r, z in pts]
    for k in range(len(pts) - 1):
        A, B = V[k], V[k + 1]
        for i in range(seg):
            j = (i + 1) % seg; f = [A[i % len(A)], A[j % len(A)], B[j % len(B)], B[i % len(B)]]; q = []; [q.append(v) for v in f if v not in q]
            if len(q) < 3: continue
            F = bm.faces.new(q)
            for lp in F.loops: up = lp.vert in B; ii = (i + 1) if (lp.vert is A[j % len(A)] or lp.vert is B[j % len(B)]) else i; lp[uv].uv = (ii / seg * urep, Ls[k + 1 if up else k] / Ls[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if crease:
        for e in bm.edges:
            if len(e.link_faces) == 2 and e.calc_face_angle(0) > rad(34): e.smooth = False
    bm.to_mesh(me); bm.free(); return place(obj('lathe', me, m, True, parent), loc, rot, sc)
def box(size, m, loc=(0, 0, 0), rot=(0, 0, 0), b=.03, parent=None, seg=3):
    me = bpy.data.meshes.new('b'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts); bm.to_mesh(me); bm.free(); o = place(obj('box', me, m, True, parent), loc, rot)
    return bev(o, b, seg) if b else o
def ball(r, m, loc=(0, 0, 0), parent=None, sub=5, sc=1):
    me = bpy.data.meshes.new('s'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); bm.to_mesh(me); bm.free(); return place(obj('ball', me, m, True, parent), loc, sc=sc)
def tube(P, r, m, parent=None, cyc=False, smooth=True, res=10, taper=None):   # a pipe along points
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True; s = c.splines.new('NURBS' if smooth else 'POLY'); s.points.add(len(P) - 1)
    for i, p in enumerate(P): s.points[i].co = tuple(p) + (1,); s.points[i].radius = taper(i / (len(P) - 1)) if taper else 1
    if smooth: s.order_u = 4; s.use_endpoint_u = True; s.resolution_u = res
    s.use_cyclic_u = cyc; c.materials.append(m); o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o)
    if parent: o.parent = parent
    return o
def svgpts(d, n=10):   # an svg path (M L H V C Z, absolute) as outlines
    out, cur, c = [], [], (0, 0)
    for k, a in re.findall(r'([MLHVCZ])([^MLHVCZ]*)', d):
        v = [float(x) for x in re.findall(r'-?\d*\.?\d+', a)]
        if k == 'M': cur = []; out.append(cur); c = (v[0], v[1]); cur.append(c); v = v[2:]; k = 'L'
        if k == 'L':
            for i in range(0, len(v), 2): c = (v[i], v[i+1]); cur.append(c)
        elif k == 'H':
            for x in v: c = (x, c[1]); cur.append(c)
        elif k == 'V':
            for y in v: c = (c[0], y); cur.append(c)
        elif k == 'C':
            for i in range(0, len(v), 6):
                p = [c, (v[i], v[i+1]), (v[i+2], v[i+3]), (v[i+4], v[i+5])]
                for j in range(1, n + 1): t = j / n; cur.append(tuple((1-t)**3*p[0][q] + 3*(1-t)**2*t*p[1][q] + 3*(1-t)*t*t*p[2][q] + t**3*p[3][q] for q in (0, 1)))
                c = p[3]
    for q in out:
        while len(q) > 2 and math.dist(q[0], q[-1]) < 1e-4: q.pop()
    return out
def slab(d, depth, m, b=.04, s=.01, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), sc=1, seg=5, side=None):   # a flat shape made solid, its edges rounded: stands in x and z, faces -y
    c = bpy.data.curves.new('s', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = depth / 2; c.bevel_depth = b; c.bevel_resolution = seg; c.offset = -b
    for P in (svgpts(d) if isinstance(d, str) else d):
        q = c.splines.new('POLY'); q.points.add(len(P) - 1); q.use_cyclic_u = True
        for i, (x, y) in enumerate(P): q.points[i].co = (x * s, -y * s, 0, 1)
    c.materials.append(m); o = bpy.data.objects.new('s', c); bpy.context.collection.objects.link(o)
    if parent: o.parent = parent
    o.matrix_basis = Matrix.LocRotScale(Vector(loc), (Matrix.Rotation(rad(rot[2]), 3, 'Z') @ Matrix.Rotation(rad(rot[1]), 3, 'Y') @ Matrix.Rotation(rad(rot[0] + 90), 3, 'X')).to_quaternion(), Vector((sc, sc, sc)) if isinstance(sc, (int, float)) else Vector(sc)); return o
def hull(P, m, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), b=.02, sc=1):   # a cut stone: the skin round some points
    me = bpy.data.meshes.new('h'); bm = bmesh.new(); [bm.verts.new(p) for p in P]; r = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=[v for v in r['geom_interior'] if isinstance(v, bmesh.types.BMVert)], context='VERTS'); bmesh.ops.dissolve_limit(bm, angle_limit=rad(4), verts=bm.verts, edges=bm.edges); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = place(obj('hull', me, m, bool(b), parent), loc, rot, sc); return bev(o, b, 2, 12) if b else o
def rock(r, m, seed=0, n=26, flat=1, rough=None, sub=0, **k):
    R = random.Random(seed); P = []
    for _ in range(n): v = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized() * r * R.uniform(.82, 1.08); v.z *= flat; P.append(v)
    o = hull(P, m, b=k.pop('b', r * .03), **k)
    if rough:
        s = o.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = sub or 5
        for sc, st in rough: T = bpy.data.textures.new('n', 'CLOUDS'); T.noise_scale = sc; T.noise_depth = 5; q = o.modifiers.new('d', 'DISPLACE'); q.texture = T; q.strength = st; q.texture_coords = 'LOCAL'
    return o
def plane(size, m, loc=(0, 0, 0), rot=(0, 0, 0)):
    me = bpy.data.meshes.new('p'); a = size / 2 if isinstance(size, (int, float)) else size[0] / 2; b = size / 2 if isinstance(size, (int, float)) else size[1] / 2; me.from_pydata([(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[i], 'uv', q) for i, q in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]; return place(obj('plane', me, m, False), loc, rot)
def sweep(m, w=30, d=10, h=16, r=4, y=6, z=0):   # a studio's paper sweep: floor, a curve, a wall
    P = [(-d, 0)] + [(y - r + r * sin(a), r - r * cos(a)) for a in [i * pi / 32 for i in range(17)]] + [(y, h)]; me = bpy.data.meshes.new('w'); V = [(x, a, b + z) for a, b in P for x in (-w / 2, w / 2)]; me.from_pydata(V, [], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(P) - 1)]); return obj('sweep', me, m)
def light(loc, to, size, col='#ffffff', k=100, shape='RECTANGLE', size2=None, spread=180, vis=False):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = k; l.color = hexc(col)[:3]; l.shape = shape; l.size = size; l.spread = rad(spread)
    if shape in ('RECTANGLE', 'ELLIPSE'): l.size_y = size2 or size
    o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = vis; return o
def lamp(loc, col, k, r=.1): l = bpy.data.lights.new('p', 'POINT'); l.energy = k; l.color = hexc(col)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); bpy.context.collection.objects.link(o); o.location = loc; return o
def camera(loc, to, lens=70, f=None, focus=None, roll=0, shift=(0, 0)):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.sensor_width = 36; c.sensor_fit = 'HORIZONTAL'; c.shift_x, c.shift_y = shift; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); o.location = loc; q = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y'); o.rotation_euler = (q @ Matrix.Rotation(rad(roll), 3, 'Z').to_quaternion()).to_euler()
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = (Vector(focus or to) - Vector(loc)).length
    bpy.context.scene.camera = o; return o
def flame(loc, to, length, rad_, cols=('#fff6d8', '#ffc02e', '#ff5a08', '#8a0c00'), k=60, tur=1.0, scale=1.6, core=None, seed=0, wid=None, dens=0):   # fire: light from a shape torn by noise. +z of its box is where it goes
    me = bpy.data.meshes.new('f'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bm.to_mesh(me); bm.free(); o = obj('fire', me, None, False); d = Vector(to) - Vector(loc); o.location = Vector(loc) + d.normalized() * length / 2; o.rotation_euler = d.to_track_quat('Z', 'X').to_euler(); o.scale = (rad_, rad_, length / 2)
    m = bpy.data.materials.new('fire'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); N, L = t.nodes, t.links; tc = N.new('ShaderNodeTexCoord')
    def M(op, a, b=None, c=None, cl=False):
        n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = cl
        for i, x in enumerate((a, b, c)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: L.new(x, n.inputs[i])
        return n.outputs[0]
    sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0]); T = M('MULTIPLY_ADD', sp.outputs[2], .5, .5)   # 0 at the root, 1 at the tip
    mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (seed * 3.1, seed, -seed * 1.7); mp.inputs['Scale'].default_value = (scale, scale, scale * length / rad_ / 2 * .42); L.new(tc.outputs['Object'], mp.inputs[0])
    def nz(s, de): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = de; n.inputs['Roughness'].default_value = .55; n.inputs['Distortion'].default_value = .6; L.new(mp.outputs[0], n.inputs[0]); return n
    n1 = nz(1.1, 3); va = N.new('ShaderNodeVectorMath'); va.operation = 'SUBTRACT'; L.new(n1.outputs[1], va.inputs[0]); va.inputs[1].default_value = (.5, .5, .5); vs = N.new('ShaderNodeVectorMath'); vs.operation = 'SCALE'; L.new(va.outputs[0], vs.inputs[0]); L.new(M('MULTIPLY', M('POWER', T, .8), 1.15 * tur), vs.inputs['Scale']); vv = N.new('ShaderNodeVectorMath'); vv.operation = 'ADD'; L.new(tc.outputs['Object'], vv.inputs[0]); L.new(vs.outputs[0], vv.inputs[1])
    s2 = N.new('ShaderNodeSeparateXYZ'); L.new(vv.outputs[0], s2.inputs[0]); r = M('SQRT', M('ADD', M('POWER', M('ABSOLUTE', s2.outputs[0]), 2), M('POWER', M('ABSOLUTE', s2.outputs[1]), 2)))
    wr = N.new('ShaderNodeFloatCurve'); cu = wr.mapping.curves[0]; P = wid or [(0, .18), (.12, .3), (.45, .62), (.75, .5), (1, .0)]
    cu.points[0].location = P[0]; cu.points[1].location = P[-1]; [cu.points.new(*p) for p in P[1:-1]]; wr.mapping.update(); L.new(T, wr.inputs[1])
    q = M('SUBTRACT', 1, M('DIVIDE', r, M('MAXIMUM', wr.outputs[0], .001))); n2 = nz(2.6, 6); q = M('ADD', q, M('MULTIPLY', M('SUBTRACT', n2.outputs[0], .55), M('MULTIPLY_ADD', T, 2.4 * tur, .15))); q = M('MULTIPLY', q, 1, cl=True)
    q = M('MULTIPLY', q, M('LESS_THAN', T, .985)); cr = N.new('ShaderNodeValToRGB'); ramp(cr, [(0, cols[3]), (.28, cols[2]), (.6, cols[1]), (1, cols[0])]); L.new(M('SUBTRACT', M('MULTIPLY', q, 1.55), M('MULTIPLY', T, .42)), cr.inputs[0]); e = N.new('ShaderNodeEmission'); L.new(cr.outputs[0], e.inputs[0]); L.new(M('MULTIPLY', M('POWER', q, 1.7), k / rad_), e.inputs[1]); out = N.new('ShaderNodeOutputMaterial'); sh = e.outputs[0]
    if dens: ab = N.new('ShaderNodeVolumeAbsorption'); L.new(M('MULTIPLY', q, dens / rad_), ab.inputs[1]); ad = N.new('ShaderNodeAddShader'); L.new(sh, ad.inputs[0]); L.new(ab.outputs[0], ad.inputs[1]); sh = ad.outputs[0]
    L.new(sh, out.inputs['Volume']); o.data.materials.append(m); return o
def haze(size, loc, col='#ffffff', d=.03, an=.3, noise_=None):
    me = bpy.data.meshes.new('h'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts); bm.to_mesh(me); bm.free(); m = bpy.data.materials.new('haze'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); v = t.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Color'].default_value = hexc(col); v.inputs['Density'].default_value = d; v.inputs['Anisotropy'].default_value = an; o = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(v.outputs[0], o.inputs['Volume'])
    if noise_: tc = t.nodes.new('ShaderNodeTexCoord'); n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = noise_; n.inputs['Detail'].default_value = 5; n.inputs['Distortion'].default_value = .8; r = t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = .46; r.inputs[2].default_value = .78; r.inputs[4].default_value = d; t.links.new(tc.outputs['Object'], n.inputs[0]); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], v.inputs['Density'])
    return place(obj('haze', me, m, False), loc)
def sparks(p, dirn, n, spread, ln, m, grav=.35, seed=3, th=.008, start=0):
    R = random.Random(seed); c = bpy.data.curves.new('sp', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = th; c.bevel_resolution = 2; D = Vector(dirn).normalized()
    for i in range(n):
        v = (D + Vector((R.gauss(0, spread), R.gauss(0, spread), R.gauss(0, spread)))).normalized() * R.uniform(.55, 1.5); t0 = start + R.random() ** 1.5 * ln * .75; dt = R.uniform(.12, .5) * (ln * .35); s = c.splines.new('POLY'); s.points.add(7)
        for j in range(8): t = t0 + dt * j / 7; q = Vector(p) + v * t + Vector((0, 0, -grav * t * t)); s.points[j].co = tuple(q) + (1,); s.points[j].radius = (.25 + 1.2 * j / 7) * R.uniform(.8, 1.2) * (1 - .4 * t / ln)
    c.materials.append(m); o = bpy.data.objects.new('sp', c); bpy.context.collection.objects.link(o); return o
def shoot(name, samples=160, prev=False, look='AgX - Medium High Contrast', exposure=0, grade=None, bloom=(.9, .35), res=None, film='AgX'):
    s = bpy.context.scene; q = float(os.environ.get('Q', '1')); s.render.resolution_x, s.render.resolution_y = res or (W, H); s.render.resolution_percentage = int(100 * q); c = s.cycles; c.samples = int(os.environ.get('N', samples)); c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.max_bounces = 10; c.transmission_bounces = 10; c.glossy_bounces = 5; c.volume_bounces = 0; c.sample_clamp_indirect = 8; c.caustics_reflective = False
    s.view_settings.view_transform = film; look = look if film == 'AgX' else 'None'; s.view_settings.exposure = exposure
    try: s.view_settings.look = look
    except Exception as e: print('look', e)
    s.render.film_transparent = False; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_depth = '16'; f = f'{OUT}/{name}.raw.png'; s.render.filepath = f; t = time.time(); bpy.ops.render.render(write_still=True); print('RENDERED', name, round(time.time() - t, 1), 's'); develop(f, f'{OUT}/{name}.png', bloom)
def develop(f, g, bloom=(.9, .35), grain=.011):   # the print: light bleeding round what is bright, a little grain, a darker edge
    from PIL import Image; from scipy.ndimage import gaussian_filter as gf; im = bpy.data.images.load(f); w, h = im.size; a = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(a); im.colorspace_settings.name = 'Non-Color'; a = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1, :, :3].copy()
    th, k = bloom; br = np.clip(a - th * .72, 0, 1); z = w / 900; b = sum(gf(br, (r * z, r * z, 0)) * q for r, q in ((5, .5), (18, .8), (60, 1.1))); a = 1 - (1 - np.clip(a, 0, 1)) * (1 - np.clip(b * k, 0, 1)); yy, xx = np.mgrid[0:h, 0:w]; v = 1 - .2 * np.clip((((xx / w - .5) ** 2 + (yy / h - .5) ** 2) * 2.2) - .15, 0, 1); a *= v[..., None]; a += np.random.default_rng(1).normal(0, grain, (h, w, 1)); Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(g)
F = '/tmp/claude-0/s/315078044520/scratchpad/newco/w/fonts/makers/'
def patt(name, kind, c1, c2, sc, rough=.25, coat=.6, uv=False, rot=(0, 0, 0), k=0, metal=0, dist=0, c3=None):   # printed plastic: 'check', 'stripe', 'grid', 'dots', 'rings', 'marble'
    m = mat(name, c1, metal, rough, coat=coat); t = m.node_tree; N, L = t.nodes, t.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = [rad(a) for a in rot]; L.new(tc.outputs['UV' if uv else 'Object'], mp.inputs[0]); r = N.new('ShaderNodeValToRGB')
    if kind == 'check': n = N.new('ShaderNodeTexChecker'); n.inputs['Scale'].default_value = sc; n.inputs[1].default_value = hexc(c1); n.inputs[2].default_value = hexc(c2); o = n.outputs[0]
    elif kind in ('stripe', 'rings'): n = N.new('ShaderNodeTexWave'); n.wave_type = 'BANDS' if kind == 'stripe' else 'RINGS'; n.inputs['Scale'].default_value = sc; n.inputs['Distortion'].default_value = dist; n.inputs['Detail'].default_value = 2; ramp(r, [(.48, c1), (.52, c2)]); L.new(n.outputs[1], r.inputs[0]); o = r.outputs[0]
    elif kind == 'grid': n = N.new('ShaderNodeTexBrick'); n.offset = 0; n.squash = 1; n.inputs['Scale'].default_value = sc; n.inputs['Color1'].default_value = n.inputs['Color2'].default_value = hexc(c1); n.inputs['Mortar'].default_value = hexc(c2); n.inputs['Mortar Size'].default_value = .035; n.inputs['Brick Width'].default_value = .5; n.inputs['Row Height'].default_value = .5; o = n.outputs[0]
    elif kind == 'dots': n = N.new('ShaderNodeTexVoronoi'); n.inputs['Scale'].default_value = sc; n.inputs['Randomness'].default_value = .7; ramp(r, [(.3, c2), (.33, c1)]); L.new(n.outputs[0], r.inputs[0]); o = r.outputs[0]
    elif kind == 'marble': n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 10; n.inputs['Distortion'].default_value = 2.2; ramp(r, [(.42, c1), (.5, c2), (.56, c1)] + ([(.75, c3)] if c3 else [])); L.new(n.outputs[0], r.inputs[0]); o = r.outputs[0]
    L.new(mp.outputs[0], n.inputs[0]); L.new(o, b.inputs['Base Color'])
    if k: L.new(o, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = k
    return m
def shag(o, m, n=9000, ln=.3, r=.012, kids=6, curl=.05, seed=1, clump=.3):   # carpet, moss: strands on a mesh
    o.data.materials.append(m); md = o.modifiers.new('ps', 'PARTICLE_SYSTEM'); s = o.particle_systems[0].settings; o.particle_systems[0].seed = seed; s.type = 'HAIR'; s.count = n; s.hair_length = ln; s.hair_step = 4; s.display_step = s.render_step = 4; s.material = len(o.data.materials); s.root_radius = r / .01 * .01; s.tip_radius = r * .55; s.radius_scale = 1; s.brownian_factor = curl; s.normal_factor = .02; s.factor_random = ln * .09
    if kids: s.child_type = 'INTERPOLATED'; s.rendered_child_count = kids; s.child_percent = 1; s.clump_factor = clump; s.roughness_1 = curl; s.roughness_endpoint = curl * 1.2
    return o
def grid(w, h, nx, ny, m, f=None, loc=(0, 0, 0)):   # a sheet, its height by f(x, y)
    V = [(w * (i / nx - .5), h * (j / ny - .5)) for j in range(ny + 1) for i in range(nx + 1)]; me = bpy.data.meshes.new('g'); me.from_pydata([(x, y, f(x, y) if f else 0) for x, y in V], [], [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]); return place(obj('grid', me, m), loc)
def arch(R, r, leg, n=40): return [[(R * cos(pi * i / n), -R * sin(pi * i / n)) for i in range(n + 1)] + [(-R, leg)] + [(-r, leg)] + [(-r * cos(pi * i / n), -r * sin(pi * i / n)) for i in range(n + 1)] + [(r, leg), (R, leg)]]
def gear(n, R, r, hole=0): return [[((R if i % 4 in (1, 2) else r) * sin((i + .5) * pi / 2 / n), -(R if i % 4 in (1, 2) else r) * cos((i + .5) * pi / 2 / n)) for i in range(4 * n)]] + ([[(hole * sin(i * pi / 32), hole * cos(i * pi / 32)) for i in range(64)]] if hole else [])
def hexa(R, r=0, a0=0): f = lambda q, s: [(q * sin(a0 + s * i * pi / 3), -q * cos(a0 + s * i * pi / 3)) for i in range(6)]; return [f(R, 1)] + ([f(r, -1)] if r else [])
def petal(L, w, m, curl=.5, cup=.25, n=22, k=14, parent=None, rot=(0, 0, 0), tip=.0):   # one petal: a cupped, curling blade, thick
    P = []
    for j in range(n + 1):
        t = j / n; hw = w * (sin(pi * min(1, t * .93 + .035)) ** .62) * (.42 + .75 * t) * (1 - tip * t ** 6); a = curl * t ** 1.4; x = L * (sin(a) / curl if curl else t) if 0 else L * t * cos(a * .55); z = L * t * sin(a * .9)
        for i in range(k + 1): u = i / k * 2 - 1; P.append((hw * u, x - .06 * L * t * u * u, z + cup * hw * u * u + .018 * L * sin(u * 9) * t * (1 - abs(u))))
    me = bpy.data.meshes.new('p'); me.from_pydata(P, [], [(j*(k+1)+i, j*(k+1)+i+1, (j+1)*(k+1)+i+1, (j+1)*(k+1)+i) for j in range(n) for i in range(k)]); o = place(obj('petal', me, m, True, parent), (0, 0, 0), rot); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .03 * L; q = o.modifiers.new('u', 'SUBSURF'); q.levels = q.render_levels = 1; return o
def star(n, R, r, jit=0, seed=1):
    q = random.Random(seed); P = []
    for i in range(2 * n): d = R * (1 + q.uniform(-jit, jit)) if i % 2 == 0 else r; P.append((d * sin(i * pi / n), -d * cos(i * pi / n)))
    return [P]
BOLT = 'M34 -112L-66 14H-10L-34 112L72 -26H12L46 -112Z'
