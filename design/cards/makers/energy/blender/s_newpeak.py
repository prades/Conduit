# NEWPEAK's energy card: its flat striped pyramid and nothing else, printed properly: white card stock, the stripes pressed into it in coloured foil (seen dead on, in the card's own 360 x 504)
# python s_newpeak.py toxic|flux|ice  ->  final/newpeak-<element>.png, 720 x 1008
from lib import *
el = sys.argv[1]; c = {'toxic': '#3cc41a', 'flux': '#7c3cff', 'ice': '#2b98f2'}[el]
B = [[0, .269], [.307, .464], [.506, .627], [.674, .764], [.816, .878], [.934, .975]]; W, H, T = 3.07, 2.48, .99   # as the approved draft: 192 x 155 at y 62 of 225 x 315, times 1.6
start(2); world('#eef3f6', .55)
paper = mat('paper', '#fbfcfb', 0, .55, bump=[(260, .10, .004), (60, .06, .004)]); foil = mat('foil', c, .8, .24, coat=.6, bump=[(180, .05, .002)])
box((6, .2, 8), paper, (0, .1, 0))
for a, b in B:
    y = lambda t: ((T * 100 + t * H * 100) - 252) / 100
    slab([[(-W / 2 * a - .001, y(a)), (-W / 2 * b, y(b)), (W / 2 * b, y(b)), (W / 2 * a + .001, y(a))]], .035, foil, .012, 1, None, (0, -.006, 0), seg=4)
light((-3.5, -5, 4.5), (0, 0, .2), 2.4, '#ffffff', 380); light((-1.1, -2.6, 1.5), (-.5, 0, .5), 1.4, '#ffffff', 26); light((4.5, -6, 1), (0, 0, 0), .7, '#ffffff', 60, size2=6); light((0, -5, -5), (0, 0, 0), 4, '#ffffff', 70)
c = camera((0, -10, 0), (0, 0, 0)); c.data.type = 'ORTHO'; c.data.ortho_scale = 3.6; s = bpy.context.scene; q = float(os.environ.get('Q', .667)); s.render.resolution_x, s.render.resolution_y = round(1080 * q), round(1512 * q); s.cycles.samples = int(os.environ.get('N', 64)); s.cycles.use_denoising = True; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.render.filepath = OUT + '/newpeak-' + el + '.png'; bpy.ops.render.render(write_still=True); print('RENDERED newpeak-' + el)
