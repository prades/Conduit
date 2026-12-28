from lib import *
def conc(n, c='#8d8a82', boards=0, **k):   # poured concrete: the boards it was cast in, its holes, its stains
    m = mat(n, c, 0, .82, bump=[(26, .5, .02), (3.2, .35, .06)], grime=('#4d4a42', .75, 1.1), **k)
    if boards:
        t = m.node_tree; N, L = t.nodes, t.links; b = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (rad(90), 0, 0); L.new(tc.outputs['Object'], mp.inputs[0]); br = N.new('ShaderNodeTexBrick'); br.offset = .37; br.inputs['Scale'].default_value = boards; br.inputs['Brick Width'].default_value = 3.4; br.inputs['Row Height'].default_value = .5; br.inputs['Mortar Size'].default_value = .012; br.inputs['Color1'].default_value = (.35, .35, .35, 1); br.inputs['Color2'].default_value = (.75, .75, .75, 1); br.inputs['Mortar'].default_value = (0, 0, 0, 1); L.new(mp.outputs[0], br.inputs[0])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .8; bp.inputs['Distance'].default_value = .05; L.new(br.outputs[0], bp.inputs['Height']); o = b.inputs['Normal'].links[0].from_socket; L.new(o, bp.inputs['Normal']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m
