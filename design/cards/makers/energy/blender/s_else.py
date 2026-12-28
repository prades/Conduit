from lib import *
P = {'flux': dict(sky=[(.44, '#ff9ad0'), (.5, '#e05ad8'), (.58, '#7a2ad8'), (.74, '#2a0f7a'), (1, '#0a0530')], a='#f7ecff', b='#1a0838', sun='#ffc4e0', ball='#8a35ff', key='#ffe0f4', rim='#a04bff')}
def sea():   # the picture through the door
    pass
def scene(el):
    start(9); p = P[el]; world('#000000', .9, grad=p['sky'])
    # the floor: marble, chequered, away to the edge of the world
    m = mat('fl', '#ffffff', 0, .08, coat=.5); t = m.node_tree; N, L = t.nodes, t.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); ck = N.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = .72; L.new(tc.outputs['Object'], ck.inputs[0]); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .9; nz.inputs['Detail'].default_value = 10; nz.inputs['Distortion'].default_value = 2.4; L.new(tc.outputs['Object'], nz.inputs[0])
    def vein(c1, c2): r = N.new('ShaderNodeValToRGB'); ramp(r, [(.45, c1), (.5, c2), (.54, c1)]); L.new(nz.outputs[0], r.inputs[0]); return r.outputs[0]
    L.new(vein(p['a'], '#b79ad8'), ck.inputs[1]); L.new(vein(p['b'], '#5a35a0'), ck.inputs[2]); L.new(ck.outputs[0], b.inputs['Base Color']); fl = plane(240, m, (0, 100, -2.3), (0, 0, 0)); fl.rotation_euler = (0, 0, rad(24)); fl.location = (.3, 60, -2.3)
    # the sun, in bands, and the stars
    SC = ['#fff2a8', '#ffe08a', '#ffc27a', '#ff9f7a', '#ff7f8c', '#ff66a4', '#f552bc', '#e044d0'] if el == 'flux' else p['suns']; z1 = 26.95
    for i, c in enumerate(SC):
        z0 = z1 - 6.6; g_ = i * .36; slab(finer(0, z1 - g_ * 1.0, max(-26.9, z0 + .05)), .1, glow('sun', c, 1.0), 0, 1, None, (17, 150, 20)); z1 = z0
    st = glow('star', '#ffffff', 6); q = random.Random(4); [ball(q.uniform(.1, .32), st, (q.uniform(-60, 60), 152, q.uniform(32, 110)), sub=1) for _ in range(150)]
    # the door: a marble arch, standing by itself
    M = patt('mar', 'marble', '#fbf4ff', '#a68acb', 1.1, .14, .5); g = grp((-.55, .2, -.62), (0, 0, 13)); slab(arch(1.42, 1.12, 1.68), .62, M, .06, 1, g, seg=6); slab(arch(1.15, 1.06, 1.68), .72, mat('gold', '#f3bd5a', 1, .16), .025, 1, g); box((3.3, 1.1, .16), M, (0, 0, -1.68), b=.04, parent=g); box((3.7, 1.6, .14), M, (0, 0, -1.6 - .2), b=.04, parent=g) if 0 else None
    if el == 'flux':   # a whirl of light
        w = bpy.data.materials.new('whirl'); w.use_nodes = True; t = w.node_tree; t.nodes.clear(); N, L = t.nodes, t.links; tc = N.new('ShaderNodeTexCoord'); vm = N.new('ShaderNodeVectorRotate'); vm.rotation_type = 'Z_AXIS'; L.new(tc.outputs['Object'], vm.inputs['Vector']); ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L.new(tc.outputs['Object'], ln.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 3.4; L.new(ln.outputs['Value'], mu.inputs[0]); L.new(mu.outputs[0], vm.inputs['Angle']); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.2, .7, 1); L.new(vm.outputs[0], mp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.5; n.inputs['Detail'].default_value = 8; n.inputs['Distortion'].default_value = .5; L.new(mp.outputs[0], n.inputs[0]); r = N.new('ShaderNodeValToRGB'); ramp(r, [(.3, '#12042e'), (.43, '#5a14d8'), (.52, '#b04bff'), (.6, '#ff8af0'), (.7, '#ffffff')]); L.new(n.outputs[0], r.inputs[0]); sub = N.new('ShaderNodeMapRange'); L.new(ln.outputs['Value'], sub.inputs[0]); sub.inputs[1].default_value = 0; sub.inputs[2].default_value = 1.6; sub.inputs[3].default_value = 7; sub.inputs[4].default_value = .8; e = N.new('ShaderNodeEmission'); L.new(r.outputs[0], e.inputs[0]); L.new(sub.outputs[0], e.inputs[1]); o = N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0], o.inputs[0])
        d = slab(arch(1.1, .001, 1.68), .02, w, 0, 1, g); lamp(g.matrix_world @ Vector((-.55, -1.4, -.6)), '#b04bff', 160, .8)

    # a ball of chrome on the floor, and a wire pyramid in the air
    ball(.72, mat('chr', '#d9c2ff' if el == 'flux' else '#ffffff', 1, .03), (1.75, -.9, -1.58), sub=6); T = [Vector((0, 0, .75)), Vector((.6, .35, -.35)), Vector((-.6, .35, -.35)), Vector((0, -.69, -.35))]; k = grp((1.55, .3, 1.2), (18, -14, 20)); wire = glow('w', '#5ff3ff', 7); [tube([a, b_], .022, wire, k, smooth=False) for i, a in enumerate(T) for b_ in T[i + 1:]]
    light((-6, -6, 6), (-.5, 0, 0), 2, p['key'], 620, size2=2); light((6, 5, 4), (0, 0, 0), 3, p['sun'], 900, size2=3); light((-5, 4, 2), (-.5, 0, 0), 1.4, p['rim'], 500, size2=5)
    camera((.35, -9.6, -.55), (.3, 0, .12), 56, None); shoot('elsewhere-' + el, 128, exposure=0, bloom=(.86, .4), film='Khronos PBR Neutral')
def sqrt_(x): return math.sqrt(max(0, x))
def finer(_, z1, z0): zs = [z0 + (z1 - z0) * i / 12 for i in range(13)]; return [[(sqrt_(729 - z * z), -z) for z in zs] + [(-sqrt_(729 - z * z), -z) for z in zs[::-1]]]
scene(sys.argv[1])
