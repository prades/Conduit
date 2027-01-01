# WHAT FILLS A GROWING CARD'S PICTURE (docs/CARD-WORDS.md "A card that grows fills up"; the owner, 2027-01-01: "A: picture fills (Recommended)"): each element's own stuff, its surface lit from its own shape with the status tiles' tools
# (design/battle/status-tiles/lib.py). Each picture is 260 by 126 in card px, its top edge at the top, saved at 2x in img/cardfill/. python3 -I design/cards/fills/bake.py [names], then node tools/images.js
import sys, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); TILES = os.path.join(ROOT, 'design/battle/status-tiles'); OUTDIR = os.path.join(ROOT, 'img/cardfill'); os.makedirs(OUTDIR, exist_ok=True)
L = open(os.path.join(TILES, 'lib.py')).read()
def rep(a, b):
    global L; assert L.count(a) == 1, a; L = L.replace(a, b)
rep("X0, Y0, W, H = -14, -12, 250, 64", "X0, Y0, W, H = 0, 0, 260, 126"); rep("os.path.join(HERE, '../../../img/status', name + '.webp'), quality=88, method=6, alpha_quality=92", "os.path.join(OUTDIR, name + '.webp'), quality=86, method=6, alpha_quality=90")
exec(L)
B = open(os.path.join(TILES, 'bake.py')).read(); exec(B[B.index('def voro('):B.index('def frost(')])   # (the facets the ice and the coals are cut from)
def wave(a, p, ph): return a * np.sin(X / p + ph)
def bub(h, L):
    for x, y, r in L: q = np.hypot(X - x, Y - y); h = np.maximum(h, np.where(q < r, h + np.sqrt(np.clip(r * r - q * q, 0, None)) * .7, h))
    return h
def toxic():
    o = new(); top = 13 + wave(3.2, 21, .6) + wave(1.8, 9, 2) ; d = top - Y; rr = np.random.default_rng(5)
    for x, r in [(34, 8), (92, 11), (150, 7), (214, 12)]: d = smin(d, np.hypot(X - x, (Y - top) * 1.25 + 1) - r, 7)   # (it heaves up)
    h = dome(d, 9) + 1.1 * noise(7, 34, 16); h = bub(h, [(20 + 222 * rr.random(), 26 + 92 * rr.random() ** 1.1, 1.6 + 6.5 * rr.random() ** 2.2) for _ in range(44)])
    n = normal(h, .95); dif = lit(n, (-.5, -.85, .7)); c = mix(rgb('#0c4206'), rgb('#4cc81a'), np.clip(dif * 1.15 - .1, 0, 1)); c = mix(c, rgb('#0a3a08'), .62 * step(20, 126, Y)); c = mix(c, rgb('#c8ff58'), .6 * step(9, 0, -d) * step(.1, .7, .5 - n[1] * .5))
    over(o, c, cover(d)); m = cover(d); add(o, rgb('#f6ffdc'), np.clip(spec(n, (-.45, -.9, .75), 60) * 1.2 + .35 * spec(n, (.6, -.3, .8), 24), 0, 1) * m); return o
def water():
    o = new(); top = 11 + wave(3.6, 24, .2) + wave(1.6, 10, 1.4); d = top - Y; rr = np.random.default_rng(8); rip = .9 * noise(3, 30, 9) + .5 * noise(4, 12, 5)
    h = dome(d, 5) + rip; n = normal(h, 1.1); dif = lit(n, (-.4, -.9, .7)); c = mix(rgb('#0b3f9c'), rgb('#4fb4ff'), np.clip(dif * 1.1 - .05, 0, 1)); c = mix(c, rgb('#062a70'), .7 * step(16, 126, Y))
    sh = np.zeros(X.shape)
    for x, w, k in [(50, 16, .5), (96, 9, .35), (168, 22, .5), (226, 10, .35)]: u = X - x + (Y - top) * .55; sh = np.maximum(sh, k * step(w, w * .25, np.abs(u)) * step(118, 8, Y))
    c = mix(c, rgb('#a7e2ff'), sh * .55); over(o, c, cover(d) * .97); ca = step(.18, .02, np.abs(noise(11, 17, 11, 2))); add(o, rgb('#d9f5ff'), cover(d) * ca * .22 * step(126, 20, Y))
    add(o, rgb('#ffffff'), cover(d) * np.exp(-((Y - top - 1.3) / 1.5) ** 2) * .95)
    for _ in range(26):
        x, y, r = 8 + 246 * rr.random(), 26 + 92 * rr.random(), 1.2 + 4.2 * rr.random() ** 2; q = np.hypot(X - x, Y - y); rg = np.exp(-((q - r) / .55) ** 2); add(o, rgb('#e8f9ff'), rg * .8); add(o, rgb('#ffffff'), np.exp(-(np.hypot(X - x + r * .4, Y - y + r * .4) / (r * .28 + .2)) ** 2)); over(o, rgb('#bfe9ff'), (q < r) * .14)
    return o
def rocks():
    o = new(); f1, f2, who, cx, cy, r = voro(31, 23, .8, 1.2, .82); rn = r.random((who.max() + 1, 5)); top = 11 + 5 * np.sin(cx / 19 + 1.1); on = cy > top + 4 * (rn[who, 0] - .5); e = f2 - f1
    over(o, rgb('#0c0e15'), np.where(Y > 15 + 4 * np.sin(X / 19 + 1.1), 1, 0)); body = on * step(.9, 2.2, e); g1, g2, w2, _, _, r2 = voro(77, 9.5, .95, 1.25, .8); rm = r2.random((w2.max() + 1, 3))
    rx, ry = (X - cx) / 14, (Y - cy) / 10; sl = (rx * .9 + (rm[w2, 1] - .5) * 1.5, ry * .9 + (rm[w2, 2] - .55) * 1.5); q = np.sqrt(sl[0] ** 2 + sl[1] ** 2 + 1); n = (sl[0] / q, sl[1] / q, 1 / q); dif = lit(n, (-.5, -.85, .6))
    amber = rn[who, 4] > .90; c = mix(rgb('#23262f'), rgb('#b9c0cf'), np.clip(dif * 1.25 - .15, 0, 1)); ca = mix(rgb('#8a4200'), rgb('#ffd65a'), np.clip(dif * 1.35 - .05, 0, 1)); c = np.where(amber[..., None], ca, c); c = c * (1 - .42 * step(20, 126, Y))[..., None] * (1 + .10 * noise(5, 1.6, 1.6, 2))[..., None]
    over(o, c, body); add(o, rgb('#ffffff'), body * (.5 * spec(n, (-.5, -.85, .7), 22) + .22 * step(.7, .05, g2 - g1))); add(o, rgb('#ffb62e'), np.where(amber, body * .28, 0) + blur(np.where(amber & on, .55, 0), 4) * .35); return o
def ice():
    o = new(); nz = noise(4, 26, 26); f1, f2, who, cx, cy, r = voro(12, 17, .95, 1., 1.15); rn = r.random((who.max() + 1, 3)); top = 26 + 7 * np.sin(cx / 24); on = cy > top + 9 * (rn[who, 0] - .5)
    rr = np.random.default_rng(3); d = np.full(X.shape, 1e9); sh = np.zeros(X.shape)   # spikes standing up out of it
    for i in range(30):
        x = -4 + 268 * (i + .5) / 30 + rr.normal(0, 3); a = -np.pi / 2 + rr.normal(0, .2); ln = 26 + 26 * rr.random() ** 1.3; w = 6.2 + 5 * rr.random(); y = 52; p = (X - x) * np.cos(a) + (Y - y) * np.sin(a); q = -(X - x) * np.sin(a) + (Y - y) * np.cos(a); di = np.maximum(np.abs(q) - w * np.clip(1 - p / ln, 0, 1) * np.minimum(1, .9 + p), np.maximum(-p, p - ln)); t = di < d; sh = np.where(t, np.where(q < -w * .12, .98, np.where(q < w * .2, .62, .30)) + .1 * rr.random(), sh); d = np.minimum(d, di)
    c = mix(rgb('#3c8ccc'), rgb('#f4fdff'), np.clip(sh, 0, 1)); over(o, c, cover(d, .25) * .93); add(o, rgb('#ffffff'), cover(d) * np.exp(-((d + .5) / .5) ** 2) * .5)
    e = f2 - f1; sl = (rn[who, 1] - .5) * 1.5, (rn[who, 2] - .6) * 1.5; q = np.sqrt(sl[0] ** 2 + sl[1] ** 2 + 1); n = (sl[0] / q, sl[1] / q, 1 / q); dif = lit(n, (-.5, -.8, .6)); c = mix(rgb('#2b76bb'), rgb('#e2f7ff'), np.clip(dif * 1.35 - .18, 0, 1)); c = mix(c, rgb('#1b5796'), .42 * step(40, 126, Y)); under = np.maximum(on, Y > 50); over(o, c, under * .96); add(o, rgb('#ffffff'), under * (.55 * step(1.3, .1, e) + .8 * spec(n, (-.5, -.8, .7), 26))); add(o, rgb('#eafaff'), under * .20 * step(.0, 1., noise(6, 14, 14, 3)) + .30 * np.exp(-((Y - 50 - 6 * np.sin(X / 24)) / 9) ** 2) * under * step(-.2, .8, noise(16, 2, 2, 2))); return o

def heap(seed, sz, top, draw, back='#0a0d16'):   # things lying on one another from the foot up, each lit by itself: draw(dst, x, y, r, rr)
    o = new(); rr = np.random.default_rng(seed); rows = int((126 - top) / (sz * .8)) + 3; over(o, rgb(back), step(top + sz * .9, top + sz * 1.15, Y - 4.2 * np.sin(X / 30 + 1.3)))   # (dark between them)
    for j in range(rows):   # (the far ones first: the heap's top is the back of it)
        y = top + sz * .55 + j * sz * .8
        for i in range(int(260 / sz) + 2): draw(o, (i + .5 * (j % 2) - .3) * sz + rr.normal(0, sz * .14), y + 4.2 * np.sin(i * sz / 30 + 1.3) * (j < 3) + rr.normal(0, sz * .12), sz * (.92 + .2 * rr.random()), rr)
    return o
def box(x, y, r):   # the part of the picture a thing of size r covers (the rest is not worked out)
    a, b, c, d = max(0, int((y - r - Y0) * S)), min(H * S, int((y + r - Y0) * S)), max(0, int((x - r - X0) * S)), min(W * S, int((x + r - X0) * S)); return (slice(a, b), slice(c, d)) if b > a and d > c else None
def put(o, q, c, a):
    a = np.clip(a, 0, 1); o[0][q] = np.clip(c, 0, 1) * a[..., None] + o[0][q] * (1 - a[..., None]); o[1][q] = a + o[1][q] * (1 - a)
def ball(o, x, y, r, dark, lightc, rim, gl=46):   # a glass ball: dark at its heart, light round its foot, a window of sky on it
    q = box(x, y, r * .62 + 2)
    if not q: return
    R = r * .56; u, v = (X[q] - x) / R, (Y[q] - y) / R; d = np.hypot(u, v); n3 = np.sqrt(np.clip(1 - d * d, 0, 1)); a = step(1.03, .97, d); put(o, q, rgb('#02060d') * 1., .5 * step(1.22, .9, np.hypot(u, v - .12)))
    k = np.clip(-.45 * u - .7 * v + .55 * n3, 0, 1); c = mix(rgb(dark), rgb(lightc), np.clip(k * 1.1 + .1, 0, 1)); c = mix(c, rgb(rim), .8 * step(.55, 1, d) * step(-.2, .8, .4 * u + .8 * v)); s = np.exp(-(((u + .34) / .24) ** 2 + ((v + .46) / .16) ** 2) * 1.2); put(o, q, c + s[..., None] * 1.1, a)
def core(): return heap(4, 21, 9, lambda o, x, y, r, rr: ball(o, x, y, r, *(('#04363f', '#4fe6dc', '#c9fff6') if rr.random() < .86 else ('#3a2c04', '#ffd94a', '#fff3b0'))))   # CORE: energy put by, in beads, a gold one here and there
def hexchip(o, x, y, r, rr):   # an energy chip, lying at an angle: its edge, its face, a smaller six-sided rim on it
    q = box(x, y, r * .75)
    if not q: return
    t, sq = rr.random() * 1.05, .62 + .36 * rr.random(); R = r * .6; x1, y1 = X[q] - x, (Y[q] - y) / sq; c0, s0 = np.cos(t), np.sin(t)
    def hx(dy, k): u, v = x1 * c0 + (y1 - dy) * s0, -x1 * s0 + (y1 - dy) * c0; return np.maximum(np.abs(u) * .866 + np.abs(v) * .5, np.abs(v)) - R * k * .866
    put(o, q, rgb('#0a0702'), .55 * step(2.2, -1, hx(3.4, 1.06))); e = np.minimum(hx(2.2, 1), hx(1.1, 1)); put(o, q, mix(rgb('#5e3a02'), rgb('#b97a10'), step(-R, R, x1)), step(.3, -.3, e))
    f = hx(0, 1); sh = np.clip(.62 - .5 * x1 / R - .45 * y1 / R + .1 * rr.normal(), 0, 1); c = mix(rgb('#c98306'), rgb('#ffe47a'), sh); i = hx(0, .66); c = mix(c, rgb('#fff6c8'), .85 * np.exp(-((f + 1.0) / .55) ** 2) * step(.2, .7, sh)); c = mix(c, rgb('#8a5204'), .75 * np.exp(-((i) / .6) ** 2)); c = mix(c, rgb('#fffbe0'), .7 * np.exp(-((i + 1.1) / .5) ** 2) * sh); put(o, q, c, step(.3, -.3, f))
def chips(): return heap(9, 23, 9, hexchip, '#2a1802')   # NO ELEMENT: energy chips, heaped
def petal(o, x, y, r, rr):
    q = box(x, y, r * .8)
    if not q: return
    t = rr.random() * 6.283; u, v = ((X[q] - x) * np.cos(t) + (Y[q] - y) * np.sin(t)) / r, (-(X[q] - x) * np.sin(t) + (Y[q] - y) * np.cos(t)) / r; w = .36 * np.sqrt(np.clip(1 - (u / .66) ** 2, 0, 1)) * (1 + .35 * u); notch = .13 * np.exp(-((v) / .1) ** 2) * (u > 0); d = np.where(np.abs(u) < .66 - notch, np.abs(v) - w, 1)
    tone = rr.random(); cup = np.clip(.55 - v * np.sign(np.cos(t)) * 1.5 + .2 * u, 0, 1); a, b = ('#b0245f', '#ffb3d2') if tone < .62 else ('#d65d96', '#fff0f6') if tone < .9 else ('#7d1443', '#f2689f'); c = mix(rgb(a), rgb(b), cup); c = mix(c, rgb('#8c1a4c'), .5 * np.exp(-(v / .025) ** 2) * step(.5, -.5, u)); c = mix(c, rgb('#ffffff'), .6 * np.exp(-((d + .035) / .022) ** 2) * cup)
    put(o, q, rgb('#3a0620'), .42 * step(.1, -.08, d)); put(o, q, c, step(.02, -.02, d))
def bloom():   # BLOSSOM: petals, drifted deep
    o = heap(6, 16, 8, petal, '#7a1845'); rr = np.random.default_rng(3)
    for _ in range(60): petal(o, 260 * rr.random(), 16 + 110 * rr.random(), 17 + 5 * rr.random(), rr)
    return o
def fire():   # FIRE: coals, the same cut facets as the ice, light in their cracks, and the flames off them
    o = new(); rr = np.random.default_rng(11); base = 34 + 4 * np.sin(X / 23 + .7); nz = noise(21, 10, 24)
    for lay, (cols, hh, al) in enumerate([(('#a31800', '#ff5a10'), 1.0, .95), (('#ff6a10', '#ffb02a'), .74, .95), (('#ffc53a', '#fff6c0'), .42, .95)]):
        f = np.full(X.shape, 1e9)
        for i in range(15):
            x = -6 + 272 * (i + .5) / 15 + rr.normal(0, 4); ht = (17 + 15 * rr.random()) * hh; w = (9.5 + 4 * rr.random()) * (.55 + .45 * hh); t = np.clip((base + 6 - Y) / ht, 0, 1.2); f = smin(f, np.abs(X - x - 4.5 * np.sin(t * 2.6 + i) * t - 1.6 * nz * t) - w * np.clip(1 - t, 0, 1) ** .8 * (1 + .35 * np.sin(t * 3.1)) + (t >= 1) * 9 * (t - 1), 2.2)
        f = np.where(Y > base + 6, -5, f); over(o, mix(rgb(cols[0]), rgb(cols[1]), step(base - 24 * hh, base + 8, Y)), cover(f, .5) * al)
    f1, f2, who, cx, cy, r = voro(44, 15, .9, 1.15, .9); rn = r.random((who.max() + 1, 4)); on = cy > np.interp(cx, [-40, 300], [36, 36]) + 4 * np.sin(cx / 23 + .7) + 5 * (rn[who, 0] - .5); e = f2 - f1; sl = (rn[who, 1] - .5) * 1.6, (rn[who, 2] - .62) * 1.6; q = np.sqrt(sl[0] ** 2 + sl[1] ** 2 + 1); n = (sl[0] / q, sl[1] / q, 1 / q)
    c = mix(rgb('#1a0d0c'), rgb('#6f3a2c'), np.clip(lit(n, (-.45, -.85, .6)) * 1.1 - .05, 0, 1)); heat = np.clip(1.15 - (Y - base) / 74, .28, 1) * (.72 + .28 * noise(8, 26, 22)); hot = step(4.6, .3, e); c = mix(c, rgb('#ff4a08'), hot * heat * .95); c = mix(c, rgb('#ffe27a'), step(2.1, .2, e) * heat); c = mix(c, rgb('#ff7a20'), .55 * (rn[who, 3] > .8) * heat)
    over(o, c, np.where(on, 1, 0)); add(o, rgb('#ffb648'), np.where(on, .10 * heat, 0))
    for _ in range(34): x, y, s = 260 * rr.random(), 3 + 34 * rr.random(), .6 + 1.1 * rr.random(); add(o, rgb('#ffd060'), np.exp(-(((X - x) / s) ** 2 + ((Y - y) / s) ** 2)))
    return o
def electric():   # ELECTRIC: charged yellow crystal, and the arcs jumping along its top
    o = new(); rr = np.random.default_rng(17); f1, f2, who, cx, cy, r = voro(19, 18, .95, .82, 1.25); rn = r.random((who.max() + 1, 4)); top = 22 + 5 * np.sin(cx / 21 + 2); on = cy > top + 9 * (rn[who, 0] - .5); d = np.full(X.shape, 1e9); sh = np.zeros(X.shape)
    for i in range(24):   # (points standing up out of it)
        x = -4 + 268 * (i + .5) / 24 + rr.normal(0, 3); a = -np.pi / 2 + rr.normal(0, .26); ln = 20 + 22 * rr.random(); w = 6.5 + 4 * rr.random(); p = (X - x) * np.cos(a) + (Y - 46) * np.sin(a); s = -(X - x) * np.sin(a) + (Y - 46) * np.cos(a); dd = np.abs(s) - w * np.clip(1 - p / ln, 0, 1); dd = np.where(p < -14, 9, np.where(p > ln, 9, dd)); m = dd < d; near = m & (dd < .4); sh = np.where(near, np.where(s < -.12 * w, .95, .42) - .25 * np.clip(1 - p / ln, 0, 1), sh); d = np.where(near, dd, np.minimum(d, np.where(dd < .4, dd, d)))
    over(o, mix(rgb('#7a5200'), rgb('#fff3a0'), sh), cover(d, .25)); e = f2 - f1; sl = (rn[who, 1] - .5) * 1.7, (rn[who, 2] - .6) * 1.7; q = np.sqrt(sl[0] ** 2 + sl[1] ** 2 + 1); n = (sl[0] / q, sl[1] / q, 1 / q); dif = lit(n, (-.5, -.8, .6)); c = mix(rgb('#a86a00'), rgb('#fff04a'), np.clip(dif * 1.35, 0, 1)); c = mix(c, rgb('#fffbd8'), .8 * step(1.5, .2, e)); c = mix(c, rgb('#8a4a00'), .4 * step(50, 126, Y)); over(o, c, np.where(on, 1, 0)); add(o, rgb('#ffffff'), np.where(on, .55 * spec(n, (-.5, -.8, .6), 26), 0))
    def arc(x1, y1, x2, y2, w):
        k = 9; px = np.linspace(x1, x2, k); py = np.linspace(y1, y2, k) + np.r_[0, rr.normal(0, 4.6, k - 2), 0]; dd = np.full(X.shape, 1e9)
        for i in range(k - 1): dd = np.minimum(dd, capsule(px[i], py[i], px[i + 1], py[i + 1], 0, 0))
        add(o, rgb('#7fd0ff'), .6 * np.exp(-(dd / (w * 3.2)) ** 2)); add(o, rgb('#ffffff'), np.exp(-(dd / w) ** 2))
    for x in (8, 74, 138, 196): arc(x, 20 + 8 * rr.random(), x + 52, 16 + 12 * rr.random(), .8)
    return o
def ground():   # GROUND: dug earth, lumps of it, gold in it
    o = new(); rr = np.random.default_rng(23); f1, f2, who, cx, cy, r = voro(61, 21, .9, 1.25, .85); rn = r.random((who.max() + 1, 5)); top = 13 + 6 * np.sin(cx / 26 + .4); on = cy > top + 5 * (rn[who, 0] - .5); e = f2 - f1; over(o, rgb('#1d1108'), np.where(Y > 18 + 5 * np.sin(X / 26 + .4), 1, 0))
    rx, ry = (X - cx) / 13, (Y - cy) / 10; gr = noise(71, 3.2, 2.6); g2 = noise(5, 9, 7); sl = rx * .95 + .55 * np.gradient(gr, 1 / S, axis=1) + (rn[who, 1] - .5) * .5, ry * 1.05 + .55 * np.gradient(gr, 1 / S, axis=0) + (rn[who, 2] - .55) * .5; q = np.sqrt(sl[0] ** 2 + sl[1] ** 2 + 1); n = (sl[0] / q, sl[1] / q, 1 / q); dif = lit(n, (-.5, -.85, .6)); gold = rn[who, 4] > .87
    c = mix(rgb('#2e1a0b'), rgb('#c68a4c'), np.clip(dif * 1.2 - .12 + .1 * g2, 0, 1)); cg = mix(rgb('#8a5200'), rgb('#ffe06a'), np.clip(dif * 1.45 - .1, 0, 1)); c = np.where(gold[..., None], cg, c); over(o, c, on * step(.5, 1.9, e + .5 * gr)); add(o, rgb('#fff6c8'), np.where(gold & on, .9 * spec(n, (-.5, -.85, .6), 30), 0))
    for _ in range(70):   # (crumbs)
        x, y, s = 260 * rr.random(), 10 + 114 * rr.random() ** .9, .8 + 1.5 * rr.random(); d = np.hypot(X - x, (Y - y) * 1.2) - s; over(o, mix(rgb('#3a2110'), rgb('#dba468'), step(y + s, y - s, Y)), cover(d) * (y > 20))
    return o
def plate(o, x, y, r, rr):   # a steel plate lying nearly flat: its face brushed, its edge bright, a bolt at each end
    w, h, a = r * (1.15 + .25 * rr.random()), r * .30, rr.normal(0, .17); q = box(x, y, w * .8)
    if not q: return
    c0, s0 = np.cos(a), np.sin(a); u, v = (X[q] - x) * c0 + (Y[q] - y) * s0, -(X[q] - x) * s0 + (Y[q] - y) * c0; D = lambda dy, g=0: np.hypot(np.maximum(np.abs(u) - w * .5 + 2 - g, 0), np.maximum(np.abs(v - dy) - h * .5 + 2 - g, 0)) - 2
    put(o, q, rgb('#05070c'), .6 * step(3, -1, D(3.6))); put(o, q, mix(rgb('#39414f'), rgb('#8b95a6'), step(-w * .5, w * .5, u)), step(.3, -.3, np.minimum(D(2.6), D(1.3)))); d = D(0); br = np.sin(v * 9 + 3 * np.sin(u * .09)) * .03; g = np.clip(.66 - .42 * u / (w * .5) * np.sign(rr.random() - .35) + br, 0, 1); c = mix(rgb('#6d7789'), rgb('#f4f8ff'), g ** 1.5)
    c = mix(c, rgb('#ffffff'), .9 * np.exp(-((d + .8) / .45) ** 2) * (v < 0)); 
    for bx in (-w * .5 + 4.6, w * .5 - 4.6): b = np.hypot(u - bx, v) - 1.5; c = mix(c, rgb('#2a303b'), step(.5, 0, b)); c = mix(c, rgb('#dfe7f5'), step(.3, -.5, b + .6) * (v < 0))
    put(o, q, c, step(.3, -.3, d))
def metal(): return heap(15, 25, 8, lambda o, x, y, r, rr: [plate(o, x, y + k * 7.2, r * 1.18, rr) for k in (0, 1, 2)])   # METAL: steel plates, stacked anyhow
ALL = dict(toxic=toxic, water=water, rocks=rocks, ice=ice, fire=fire, electric=electric, core=core, bloom=bloom, ground=ground, metal=metal, chips=chips)
if __name__ == '__main__':
    for n in sys.argv[1:] or ALL: save(ALL[n](), n)
