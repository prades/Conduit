# motherwall's card itself: poured concrete round a window, a steel rim, an enamel plate for the words (seen dead on)
from lib import *
import s_mother_mats as M
def rr(w, h, r, x=0, y=0, n=12, s=1):
    P = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)): P += [(x + cx + r * cos(rad(a0 + 90 * i / n)), -(y + cy + r * sin(rad(a0 + 90 * i / n)))) for i in range(n + 1)]
    return P[::s]
start(2); world('#c8d4dc', .35)
C = M.conc('c', '#a39e94', 1.6); S = mat('s', '#b8bfc6', 1, .28, brush=1, wear=('#f0f4f8', .02, 9), grime=('#3a2a18', .4, 4)); E = mat('e', '#4e5a1c', 0, .34, coat=.5, wear=('#6b6e70', .03, 9), grime=('#23260a', .5, 2.2), bump=[(70, .12, .003)])
wx, wy, ww, wh = 0, .47, 3.24, 3.74
slab([rr(3.6, 5.04, .42), rr(ww, wh, .3, wx, wy, s=-1)], .4, C, .05, 1, None, (0, 0, 0), seg=4); slab([rr(ww + .05, wh + .05, .32, wx, wy), rr(ww - .06, wh - .06, .27, wx, wy, s=-1)], .44, S, .02, 1, None, (0, -.02, 0)); slab([rr(3.24, .86, .2, 0, -1.95)], .1, E, .035, 1, None, (0, -.24, 0), seg=5)
for x, z in ((-1.5, -1.64), (1.5, -1.64), (-1.5, -2.26), (1.5, -2.26)): lathe([(0, .035), (.035, .035), (.05, .02), (.052, 0)], S, 32, None, (x, -.31, z), (90, 0, 0)); box((.07, .012, .012), mat('k', '#1a1c1e', 0, .6), (x, -.35, z), (0, random.uniform(0, 180), 0), 0)
light((-4, -6, 6), (0, 0, 0), 2, '#ffffff', 700); light((5, -5, 0), (0, 0, 0), 2, '#ffe6c0', 160, size2=5); light((0, -4, 7), (0, 0, 1), 5, '#ffffff', 200, size2=.6)
c = camera((0, -10, 0), (0, 0, 0)); c.data.type = 'ORTHO'; c.data.ortho_scale = 3.6; s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = 1080, 1512; s.cycles.samples = 96; s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = OUT + '/mwframe.png'; bpy.ops.render.render(write_still=True); print('RENDERED frame')
