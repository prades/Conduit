# motherwall's card in every type's layout: poured concrete with windows cut in it, a steel rim round each, olive enamel plates for the words (seen dead on, in the card's own 360 x 504)
# python s_mwlayouts.py <layout>  ->  out/mw-<layout>.png (its windows clear), out/mw-room.png (the shelter's wall behind a product), out/mw-plate.png (the enamel alone)
import sys; from math import acos, tan; from lib import *
import s_mother_mats as M
t = sys.argv[1]
U = lambda P, s=1: [((x - 180) / 100, (y - 252) / 100) for x, y in P][::s]
def rp(P, r, n=9):   # a polygon, its corners rounded; clockwise on the card
    out = []
    for i, p in enumerate(P):
        rr_ = p[2] if len(p) > 2 else r; a, b, c = Vector(P[i - 1][:2]), Vector(p[:2]), Vector(P[(i + 1) % len(P)][:2]); u, v = (a - b), (c - b); la, lc = u.length, v.length; u.normalize(); v.normalize()
        ang = acos(max(-1, min(1, u.dot(v)))); d = min(rr_ / tan(ang / 2) if ang > .01 else 0, la * .48, lc * .48)
        if d < .4 or abs(ang - pi) < .02: out.append((b.x, b.y)); continue
        A, B = b + u * d, b + v * d
        for k in range(n + 1): s = k / n; q = A * (1 - s) ** 2 + b * 2 * s * (1 - s) + B * s * s; out.append((q.x, q.y))
    return out
def grow(P, d):   # a closed outline moved out by d
    o = []; P = [p for i, p in enumerate(P) if (Vector(p) - Vector(P[i - 1])).length > .6]; n = len(P)
    for i in range(n):
        a, b, c = Vector(P[i - 1]), Vector(P[i]), Vector(P[(i + 1) % n]); u, v = (b - a), (c - b)
        if u.length < 1e-6 or v.length < 1e-6: continue
        nu, nv = Vector((u.y, -u.x)).normalized(), Vector((v.y, -v.x)).normalized(); m = nu + nv
        if m.length < 1e-3: m = nu
        m.normalize(); o.append(tuple(b + m * (d / max(.5, m.dot(nu)))))
    return o
box4 = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
circ = lambda x, y, r, n=72: [(x + r * cos(2 * pi * i / n), y + r * sin(2 * pi * i / n)) for i in range(n)]
hexp = lambda x, y, r: [(x + r * sin(i * pi / 3), y - r * cos(i * pi / 3)) for i in range(6)]
arc = lambda dy, x0, x1, n=26: [(x0 + (x1 - x0) * i / n, (lambda s: 312 * (1 - s) ** 2 + 2 * 214 * s * (1 - s) + 312 * s * s)((x0 + (x1 - x0) * i / n) / 360) + dy) for i in range(n + 1)]
W, P, H, S = [], [], [], []   # windows, plates, punched holes, screws
if t == 'plain': W = [rp(box4(18, 18, 342, 250), 28)]; P = [rp(box4(18, 266, 342, 486), 18)]; S = [(32, 280), (328, 280), (32, 472), (328, 472)]
if t == 'energy': W = [rp(box4(18, 18, 342, 392), 28)]; P = [rp(box4(18, 404, 342, 490), 18)]; S = [(31, 417), (329, 417), (31, 477), (329, 477)]
if t == 'modify':
    P = [rp([(18, 18), (342, 18), (342, 280), (230, 280, 6), (211, 308, 7), (149, 308, 7), (130, 280, 6), (18, 280)], 24), rp(box4(18, 458, 342, 492), 12)]
    W = [rp([(18, 296), (120, 296, 8), (139, 324, 8), (221, 324, 8), (240, 296, 8), (342, 296), (342, 444), (18, 444)], 16)]; S = [(32, 266), (328, 266)]
if t == 'twice': W = [rp([(18, 18), (228, 18), (121, 268), (18, 268)], 20), rp([(252, 18), (342, 18), (342, 268), (145, 268)], 20)]; P = [rp(box4(18, 284, 342, 486), 18)]; S = [(32, 298), (328, 298), (32, 472), (328, 472)]
if t == 'team': W = [circ(65, 162, 43), circ(295, 162, 43), circ(180, 146, 62)]; P = [rp(box4(18, 226, 342, 486), 18)]; S = [(32, 240), (328, 240), (32, 472), (328, 472)]
if t == 'direct':
    W = [rp([(18, 18), (114, 18), (114, 208, 8), (133, 252, 8), (114, 296, 8), (114, 486), (18, 486)], 18)]; P = [rp([(130, 18), (342, 18), (342, 486), (130, 486), (130, 300, 8), (150, 252, 8), (130, 204, 8)], 18)]; S = [(328, 32), (328, 472), (144, 472)]
if t == 'resonance':
    a = arc(-13, 18, 342); W = [rp([(18, 18, 28), (342, 18, 28)] + [(x, y, 12 if i in (0, len(a) - 1) else 3) for i, (x, y) in enumerate(a[::-1])], 8, 5)]; b = arc(5, 18, 342); P = [rp([(x, y, 3) for x, y in b] + [(342, 486, 18), (18, 486, 18)], 6, 5)]; S = [(32, 472), (328, 472)]
if t == 'worn': W = [rp(box4(38, 122, 198, 274), 16)]; P = [rp([(18, 18), (342, 18), (342, 486), (18, 486)], 24)]; H = [(306, 52, 13)]; S = [(32, 32), (32, 472), (328, 472)]
start(2); world('#c8d4dc', .35)
C = M.conc('c', '#a39e94', 1.6); Z = mat('s', '#b8bfc6', 1, .28, brush=1, wear=('#f0f4f8', .02, 9), grime=('#3a2a18', .4, 4)); E = mat('e', '#4e5a1c', 0, .34, coat=.5, wear=('#6b6e70', .03, 9), grime=('#23260a', .5, 2.2), bump=[(70, .12, .003)])
if t == 'room':   # the shelter inside: a curved orange wall, bands of brown and cream, one lamp
    for i, (r, c) in enumerate(((3.3, '#3f1a08'), (2.75, '#702a0a'), (2.2, '#a8430f'), (1.65, '#d9691c'), (1.1, '#f09a3a'))): lathe([(r, 0), (r - .02, .06), (0, .06)], mat('r%d' % i, c, 0, .55, coat=.15), 128, None, (0, -.12 * i, -.5), (90, 0, 0))
    box((9, .2, 9), mat('w', '#33160a', 0, .7), (0, .1, 0)); light((-1.5, -5, 4.5), (0, 0, -.3), 1.2, '#ffd9a0', 420); light((3.5, -5, -2), (0, 0, 0), 2, '#3fd0c0', 45)
elif t == 'plate': box((6, .2, 8), E, (0, 0, 0)); light((-4, -6, 6), (0, 0, 0), 2, '#ffffff', 700); light((5, -5, 0), (0, 0, 0), 2, '#ffe6c0', 160, size2=5)
else:
    plate = t == 'worn'; outer = rp(box4(0, 0, 360, 504), 42); ho = [circ(*h) for h in H]
    slab([U(outer)] + [U(w, -1) for w in W] + [U(h, -1) for h in ho], .4, C, .05, 1, None, (0, 0, 0), seg=4)
    for w in W: slab([U(grow(w, 4)), U(grow(w, -4), -1)], .44 if not plate else .62, Z, .02, 1, None, (0, -.02, 0))
    for p in P: slab([U(p)] + ([U(grow(w, 9), -1) for w in W] + [U(h, -1) for h in ho] if plate else []), .1, E, .035, 1, None, (0, -.24, 0), seg=5)
    for x, y, r in H: slab([U(circ(x, y, r + 8)), U(circ(x, y, r), -1)], .16, Z, .03, 1, None, (0, -.28, 0))
    for x, y in S: lathe([(0, .035), (.035, .035), (.05, .02), (.052, 0)], Z, 32, None, ((x - 180) / 100, -.31, (252 - y) / 100), (90, 0, 0)); box((.07, .012, .012), mat('k', '#1a1c1e', 0, .6), ((x - 180) / 100, -.35, (252 - y) / 100), (0, random.uniform(0, 180), 0), 0)
    light((-4, -6, 6), (0, 0, 0), 2, '#ffffff', 700); light((5, -5, 0), (0, 0, 0), 2, '#ffe6c0', 160, size2=5); light((0, -4, 7), (0, 0, 1), 5, '#ffffff', 200, size2=.6)
c = camera((0, -10, 0), (0, 0, 0)); c.data.type = 'ORTHO'; c.data.ortho_scale = 3.6; s = bpy.context.scene; q = float(os.environ.get('Q', 1)); s.render.resolution_x, s.render.resolution_y = int(1080 * q), int(1512 * q); s.cycles.samples = int(os.environ.get('N', 96)); s.cycles.use_denoising = True; s.render.film_transparent = True; s.view_settings.view_transform = 'Khronos PBR Neutral'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = OUT + '/mw-' + t + '.png'; bpy.ops.render.render(write_still=True); print('RENDERED mw-' + t)
