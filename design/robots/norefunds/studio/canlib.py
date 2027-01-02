# A RE-FRESH can's parts (can.py, man.py): build(a) makes it, standing on z = 0, 1.72 high, 1 across, its front to -y
import bpy, math, random
def mat(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for n, v in k.items(): b.inputs[n.replace('_', ' ')].default_value = v
    return m, b
def build(a):
    rnd = random.Random(11)
    alu, _ = mat('alu', Base_Color=(.80, .82, .85, 1), Metallic=1, Roughness=.20)
    n = alu.node_tree.nodes; nt = alu.node_tree.links; tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 2, 160); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 3; bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .03; nt.new(tc.outputs['Object'], mp.inputs[0]); nt.new(mp.outputs[0], no.inputs[0]); nt.new(no.outputs[0], bu.inputs['Height']); nt.new(bu.outputs[0], _.inputs['Normal'])
    dark, _ = mat('dark', Base_Color=(.01, .005, .02, 1), Roughness=.5); edge, _ = mat('edge', Base_Color=(.35, .37, .40, 1), Metallic=1, Roughness=.35)
    water, wb = mat('water', Base_Color=(1, 1, 1, 1), Roughness=0.0, IOR=1.33); wb.inputs['Transmission Weight'].default_value = 1
    lab, lb = mat('label', Metallic=0, Roughness=.22); n = lab.node_tree.nodes; L = lab.node_tree.links
    ti = n.new('ShaderNodeTexImage'); ti.image = bpy.data.images.load(f'{a.labels}/label_{a.el}.png'); tm = n.new('ShaderNodeTexImage'); tm.image = bpy.data.images.load(f'{a.labels}/metal_{a.el}.png'); tm.image.colorspace_settings.name = 'Non-Color'
    mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .38; L.new(ti.outputs[0], lb.inputs['Base Color']); L.new(tm.outputs[0], mu.inputs[0]); L.new(mu.outputs[0], lb.inputs['Metallic']); lb.inputs['Coat Weight'].default_value = .5; lb.inputs['Coat Roughness'].default_value = .06
    root = bpy.data.objects.new('can', None); bpy.context.scene.collection.objects.link(root)
    def add(o): bpy.context.scene.collection.objects.link(o); o.parent = root; return o
    H, R, SEG = 1.72, .5, 160
    def bulge(z): t = max(0, min(1, (z - .12) / (H - .30))); return 1 + a.swell * .13 * math.sin(math.pi * t) ** .8
    def lathe(name, prof, m, uv=None, smooth=True):
        V, F = [], []
        for r, z in prof:
            for i in range(SEG): t = i / SEG * 2 * math.pi; V.append((math.sin(t) * r * bulge(z) * 1, -math.cos(t) * r * bulge(z), z))
        for j in range(len(prof) - 1):
            for i in range(SEG): k = (i + 1) % SEG; F.append((j * SEG + i, j * SEG + k, (j + 1) * SEG + k, (j + 1) * SEG + i))
        me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.materials.append(m)
        if uv:
            u = me.uv_layers.new(); z0, z1 = uv
            for p in me.polygons:
                i = p.index % SEG
                for li, c in zip(p.loop_indices, (0, 1, 1, 0)): z = me.vertices[me.loops[li].vertex_index].co.z; u.data[li].uv = ((.5 + (i + c) / SEG) % 1.0 if (i + c) != SEG / 2 or c == 0 else 1.0, (z - z0) / (z1 - z0))
        for p in me.polygons: p.use_smooth = smooth
        return add(bpy.data.objects.new(name, me))
    z0, z1 = .085, 1.505; body = [(R, z0 + (z1 - z0) * i / 40) for i in range(41)]
    if a.part != 'lid':
        lathe('label', body, lab, (z0, z1))
        lathe('foot', [(0, .12), (.30, .07), (.385, .012), (.405, 0), (.425, .008), (.445, .03), (.485, .062), (R, z0)], alu)
        lathe('neck', [(R, z1), (.497, 1.525), (.487, 1.55), (.470, 1.58), (.452, 1.61), (.440, 1.635), (.434, 1.655), (.434, 1.667)], alu)
    dz = a.swell * .075; lid = lambda r: dz * math.cos(min(1, r / .385) * math.pi / 2)
    if a.part != 'body':
        prof = [(.434, 1.667), (.450, 1.672), (.458, 1.685), (.458, 1.706), (.450, 1.718), (.438, 1.721), (.428, 1.716), (.422, 1.700), (.412, 1.640), (.400, 1.628), (.388, 1.632), (.380, 1.650), (.370, 1.655)]
        lathe('rim', prof, alu)
        # the lid's plate, with the pressed hollow the tab lies over; the mouth cut out of it when it is open
        V, F, NR, NA = [], [], 30, 160; mx, my = 0, -.175
        def inm(x, y, k=1): return ((x - mx) / (.135 * k)) ** 2 + ((y - my) / (.155 * k)) ** 2 < 1
        def hz(r, t):
            x, y = math.sin(t) * r, -math.cos(t) * r; z = 1.655 + lid(r); q = (x / .20) ** 2 + ((y + .05) / .315) ** 2; z -= .014 * max(0, min(1, (1.12 - q) / .18)); e = math.sqrt(((x - mx) / .135) ** 2 + ((y - my) / .155) ** 2); z -= .006 * math.exp(-((e - 1) / .045) ** 2); return x, y, z
        for j in range(NR * 3 + 1):
            r = .370 * j / (NR * 3)
            for i in range(NA * 2): V.append(hz(r, i / (NA * 2) * 2 * math.pi))
        M2 = NA * 2
        for j in range(NR * 3):
            for i in range(M2):
                k = (i + 1) % M2; f = (j * M2 + i, j * M2 + k, (j + 1) * M2 + k, (j + 1) * M2 + i); c = [sum(V[q][d] for q in f) / 4 for d in (0, 1)]
                if not (a.open and inm(*c)): F.append(f)
        me = bpy.data.meshes.new('plate'); me.from_pydata(V, [], F); me.materials.append(alu); [setattr(p, 'use_smooth', True) for p in me.polygons]; add(bpy.data.objects.new('plate', me))
        if a.open:
            bpy.ops.mesh.primitive_circle_add(vertices=64, radius=1, fill_type='NGON', location=(0, my, 1.52)); o = bpy.context.object; o.scale = (.37, .2, 1); o.data.materials.append(dark); o.parent = root
            # the flap, pushed down inside, and a bright cut edge
            bpy.ops.mesh.primitive_circle_add(vertices=64, radius=1, fill_type='NGON', location=(0, my + .11, 1.52)); o = bpy.context.object; o.scale = (.125, .12, 1); o.rotation_euler.x = math.radians(84); o.data.materials.append(edge); o.parent = root
            bpy.ops.mesh.primitive_torus_add(major_segments=96, minor_segments=8, major_radius=1, minor_radius=.05, location=(0, my, 1.637 + dz)); o = bpy.context.object; o.scale = (.135, .155, .10); o.data.materials.append(alu); o.parent = root
        # the tab: a rounded plate with a finger hole, rolled edges, on its rivet
        def ell(cx, cy, rx, ry, p, n=72): return [(cx + math.copysign(abs(math.sin(t)) ** (2 / p), math.sin(t)) * rx, cy - math.copysign(abs(math.cos(t)) ** (2 / p), math.cos(t)) * ry) for t in [i / n * 2 * math.pi for i in range(n)]]
        cu = bpy.data.curves.new('tab', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .0075; cu.bevel_depth = .0075; cu.bevel_resolution = 4
        for pts in (ell(0, .060, .108, .195, 2.6), ell(0, .135, .066, .072, 2.3), ell(0, -.068, .050, .016, 2)):
            s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
            for q, p in zip(s.points, pts): q.co = (p[0], p[1], 0, 1)
        cu.materials.append(alu); tab = add(bpy.data.objects.new('tab', cu)); piv = bpy.data.objects.new('piv', None); add(piv); piv.location = (0, -.01, 1.668 + dz); tab.parent = piv; tab.location = (0, .01, .004); piv.rotation_euler.x = math.radians(78 * a.tab)
        for r, z, h in ((.040, 1.652, .03), (.028, 1.668, .022)):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=(0, -.005, z + dz)); o = bpy.context.object; o.scale = (r, r, h); o.data.materials.append(alu); o.parent = root; bpy.ops.object.shade_smooth()
    if not a.dry and a.part != 'lid':
        # cold: beads of water, most of them tiny, kept off one another; a few have run
        me = bpy.data.meshes.new('bead'); bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=1); src = bpy.context.object.data; src.materials.append(water); [setattr(p, 'use_smooth', True) for p in src.polygons]; bpy.data.objects.remove(bpy.context.object); put = []
        def bead(t, z, r, tall=1):
            for T, Z, Q in put:
                if (((t - T + math.pi) % (2 * math.pi) - math.pi) * R) ** 2 + (z - Z) ** 2 < (r + Q) ** 2 * 1.05: return
            put.append((t, z, r)); rr = R * bulge(z)
            if z > z1: rr = .497 - (z - 1.525) * .5
            o = add(bpy.data.objects.new('b', src)); o.location = (math.sin(t) * rr, -math.cos(t) * rr, z); o.scale = (r, r * .62, r * tall); o.rotation_euler.z = t
        for _ in range(34): bead(rnd.uniform(-1.7, 1.7), rnd.uniform(.15, 1.45), rnd.uniform(.020, .032), rnd.uniform(1.0, 1.35))
        for _ in range(190): bead(rnd.uniform(-1.8, 1.8), rnd.uniform(.1, 1.52), rnd.uniform(.009, .018), rnd.uniform(1, 1.2))
        for _ in range(1300): bead(rnd.uniform(-1.8, 1.8), rnd.uniform(.09, 1.60), rnd.uniform(.0025, .0068))
    return root
