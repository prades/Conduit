# img/status/*.webp, a battle tile's status textures: python3 design/battle/status-tiles/bake.py [names], then node tools/images.js. About a minute for all.
# The owner, 2027-01-01: "you need to have textures on the [roster] tiles [...] if there's a status on it and they need to work together if you're like poisoned and frozen, they need to not match, but they need to fix on top of each other".
# So each status is a material of its own in a place of its own, and any of them stack: slime from the top, ice from the ends, coals along the foot, water over the glass, lightning round the rim, claws at its right, cuts at its left...
import sys
from lib import *
IN = cover(tile())
def slime(iced):   # POISONED: slime hung over its top, dripping; with SLOWED the drips are frozen into points
    o = new(); wob = noise(3, 16, 9)
    # its wash in the glass: deep at the top
    over(o, rgb('#3c9a12'), IN * (.62 * step(40, -2, Y) + .10))
    edge = Y - (2.6 + 2.2 * wob)   # the band over the top rim
    band = np.maximum(edge, -(Y + 5.2 + .9 * noise(8, 22, 9))); ends = np.maximum(np.abs(X - 111) - 111, 0); band = np.maximum(band, tile(grow=5.0)); d = band
    drips = [(47, 15, 3.0), (59, 4, 2.2), (73, 9, 2.6), (95, 6, 2.0), (108, 13, 2.4), (127, 31, 3.0), (139, 12, 2.1), (152, 48.5, 3.1), (165, 20, 2.4), (178, 9, 2.0), (190, 27, 2.8), (203, 11, 2.0), (215, 37, 3.0), (224, 17, 2.2)]
    for i, (x, y, r) in enumerate(drips):
        if iced: d = smin(d, capsule(x, -2, x - .2, y * 1.02, r * 1.25, .25), 2.2)   # (frozen where they hung: points)
        else: d = smin(d, capsule(x, -2, x, y, r * .62, r * .5), 3.2); d = smin(d, np.hypot(X - x, (Y - y) * .86) - r, 2.4)
    h = dome(d, 3.4)
    for bx, by, br in [(66, .5, 1.5), (87, 1.2, 1.1), (118, -.5, 1.6), (146, .6, 1.2), (171, 0, 1.5), (197, .6, 1.3), (127, 27, 1.0), (215, 32, 1.1)]: h = np.maximum(h, np.where(np.hypot(X - bx, Y - by) < br, h + np.sqrt(np.clip(br ** 2 - (X - bx) ** 2 - (Y - by) ** 2, 0, None)) * .75, h))   # bubbles in it
    if iced: h = h + .10 * noise(21, 2.2, 3, 2)
    n = normal(h, .95); k = np.clip(h / 3.4, 0, 1); dif = lit(n, (-.5, -.8, .7)); c = mix(rgb('#0f4a06'), rgb('#46bd17'), np.clip(dif * 1.15 - .12, 0, 1)); c = mix(c, rgb('#b9ff4a'), .55 * (1 - k) * step(.1, .6, n[1] * .9 + .35))   # (light through its thin lower edge)
    sh = blur(cover(d), 1.3); over(o, rgb('#041002'), np.roll(sh, int(1.6 * S), 0) * .55 * IN)
    if iced: c = mix(c, rgb('#a9f0c4'), .38 * step(.0, .8, noise(33, 5, 6)) + .15)
    over(o, c, cover(d) * (.97 if not iced else .95))
    s = spec(n, (-.45, -.9, .75), 60) * 1.25 + .45 * spec(n, (.6, -.3, .8), 24) * (1 - k * .5); m = cover(d); add(o, rgb('#f4ffd8'), np.clip(s, 0, 1) * m)
    if iced: add(o, rgb('#e8fbff'), .8 * m * step(.45, .9, noise(5, 1.6, 1.6, 1)) * step(.2, -.6, n[1]))
    return o
def voro(seed, cell, jitter=.9, sx=1., sy=1.):   # facets: nearest and second, and a random number a cell
    r = np.random.default_rng(seed); gx, gy = int(W / (cell * sx)) + 4, int(H / (cell * sy)) + 4; px = (np.arange(gx)[None, :] + .5 + jitter * (r.random((gy, gx)) - .5)) * cell * sx + X0 - cell * sx; py = (np.arange(gy)[:, None] + .5 + jitter * (r.random((gy, gx)) - .5)) * cell * sy + Y0 - cell * sy
    ix = np.floor((X - X0) / (cell * sx)).astype(int) + 1; iy = np.floor((Y - Y0) / (cell * sy)).astype(int) + 1; f1 = np.full(X.shape, 1e9); f2 = f1.copy(); who = np.zeros(X.shape, int); cx = np.zeros(X.shape); cy = np.zeros(X.shape)
    for dj in (-1, 0, 1):
        for di in (-1, 0, 1):
            a = np.clip(iy + dj, 0, gy - 1); b = np.clip(ix + di, 0, gx - 1); d = np.hypot((X - px[a, b]) / sx, (Y - py[a, b]) / sy); t = d < f1; f2 = np.where(t, f1, np.minimum(f2, d)); who = np.where(t, a * gx + b, who); cx = np.where(t, px[a, b], cx); cy = np.where(t, py[a, b], cy); f1 = np.where(t, d, f1)
    return f1, f2, who, cx, cy, r
def frost():   # SLOWED (the cold one): ice grown in from both ends, needles over the glass, icicles under it (the owner, 2027-01-01, of this ice: "This direction"; of the planks tried after it: "Eww")
    o = new(); nz = noise(4, 10, 10); fine = noise(6, 2.2, 2.2, 2)
    # how far in from the ends and the lower corners the ice reaches (px of ice, above 0: there)
    u = X - (Y - 22) * T9; L = 46 - u - 10 * step(30, 0, Y); R = u - 196 + 14 * step(12, 44, Y); B = 9 * step(30, 46, Y) * (1 - .55 * np.exp(-((u - 118) / 46) ** 2)) - 3; reach = np.maximum(np.maximum(L * .55, R * .6), B + 2.2 * (Y - 41)) + 5.5 * nz
    # its breath over the glass
    over(o, rgb('#bfeaff'), IN * np.clip(.16 + .030 * (reach + 16), .10, .58)); add(o, rgb('#ffffff'), IN * .34 * step(.25, .95, fine) * np.clip(.35 + .05 * (reach + 8), 0, 1))
    # crystals: facets, each its own slope
    f1, f2, who, cx, cy, r = voro(12, 6.5, .95, 1., .9); rn = r.random((who.max() + 1, 3)); uc = cx - (cy - 22) * T9
    Lc = 46 - uc - 10 * step(30, 0, cy); Rc = uc - 196 + 14 * step(12, 44, cy); Bc = 9 * step(30, 46, cy) * (1 - .55 * np.exp(-((uc - 118) / 46) ** 2)) - 3; rcell = np.maximum(np.maximum(Lc * .55, Rc * .6), Bc + 2.2 * (cy - 41)) + 7 * (rn[who, 0] - .5)
    on = (rcell > 1.5) & (tile(grow=3.2) < 0); e = f2 - f1; a = np.where(on, 1, 0) * step(-.02, .25, e + .1); sl = (rn[who, 1] - .5) * 1.5, (rn[who, 2] - .6) * 1.5; q = np.sqrt(sl[0] ** 2 + sl[1] ** 2 + 1); n = (sl[0] / q, sl[1] / q, 1 / q)
    dif = lit(n, (-.5, -.8, .6)); c = mix(rgb('#3f8fd0'), rgb('#dff6ff'), np.clip(dif * 1.35 - .18, 0, 1)); over(o, c, a * .80); add(o, rgb('#ffffff'), a * (.55 * step(.5, .05, e) + .9 * spec(n, (-.5, -.8, .7), 26)))
    # needles reaching in over the glass
    rr = np.random.default_rng(9); d = np.full(X.shape, 1e9); sh = np.zeros(X.shape)
    def needle(x, y, ang, ln, w):
        nonlocal d, sh; ca, sa = np.cos(ang), np.sin(ang); p = (X - x) * ca + (Y - y) * sa; q = -(X - x) * sa + (Y - y) * ca; t = np.clip(p / ln, 0, 1); di = np.maximum(np.abs(q) - w * (1 - t) * np.minimum(1, .5 + 2.5 * t), np.maximum(-p, p - ln)); new_ = di < d; sh = np.where(new_, np.where(q < 0, .95, .42) if abs(np.sin(ang)) < .9 else np.where(q > 0, .95, .42), sh); d = np.minimum(d, di)
    for i in range(17): y = -3 + 50 * rr.random(); needle(18 + 10 * rr.random() + (y - 22) * T9, y, rr.normal(0, .42), 18 + 22 * rr.random(), 1.1 + 1.1 * rr.random())
    for i in range(15): y = -3 + 50 * rr.random(); needle(228 - 6 * rr.random() + (y - 22) * T9, y, np.pi + rr.normal(0, .42), 14 + 20 * rr.random(), 1. + 1.1 * rr.random())
    for i in range(22): x = 40 + 176 * rr.random(); needle(x, 46, -np.pi / 2 + rr.normal(0, .38), 6 + 9 * rr.random(), .9 + .7 * rr.random())
    c = mix(rgb('#5fb2e6'), rgb('#f4fdff'), sh); over(o, c, cover(d, .2) * .86)
    # icicles under its lower edge
    d2 = np.full(X.shape, 1e9)
    for x, ln, w in [(44, 7, 1.7), (51, 4, 1.2), (60, 8.5, 1.9), (69, 5, 1.3), (80, 7.2, 1.7), (91, 4, 1.2), (101, 8, 1.8), (110, 5, 1.3), (119, 6.6, 1.5), (226, 7, 1.6), (36, 5, 1.4)]: d2 = smin(d2, capsule(x + 3, 42.6, x + 3, 43 + ln, w, .15), .8)
    h = dome(d2, 1.7); n = normal(h, 1.2); over(o, mix(rgb('#58a9de'), rgb('#effbff'), np.clip(lit(n, (-.7, -.4, .6)) * 1.2, 0, 1)), cover(d2, .2) * .92); add(o, rgb('#ffffff'), cover(d2) * spec(n, (-.7, -.3, .8), 30))
    # hoarfrost along the whole rim
    rim = np.exp(-(tile() / 1.9) ** 2); add(o, rgb('#eefaff'), rim * (.38 + .62 * step(-.1, .7, noise(15, 1.5, 1.5, 2))) * .85)
    return o
U = X - (Y - 22) * T9
def embers(seed):   # BURNING: a crust of hot coals along the foot, the same cut facets as the ice, light in its cracks, flames off it
    o = new(); rr = np.random.default_rng(seed)
    over(o, rgb('#b8380a'), IN * np.clip(.10 + .62 * step(-4, 46, Y), 0, .66)); add(o, rgb('#ff7a1a'), IN * .30 * step(14, 46, Y))
    d = np.full(X.shape, 1e9); K = np.zeros(X.shape)   # flames: tongues leaning one way and the other, a hot heart in each
    for i in range(30):
        x = 2 + 226 * (i + .5) / 30 + rr.normal(0, 2); ln = 9 + 15 * rr.random() ** 1.3 + (7 if i % 4 == 1 else 0); w = 3.0 + 2.4 * rr.random(); t = np.clip((45 - Y) / ln, 0, 1.2); cx = x + (Y - 22) * T9 + np.sin(t * 3.6 + rr.random() * 6) * 2.3 * t + rr.normal(0, 2.2) * t; ww = w * np.sqrt(np.clip(1 - t, 0, 1)) * (.62 + .9 * np.clip(t, 0, 1) * (1 - np.clip(t, 0, 1)) * 2); di = np.where(t < 1, np.abs(X - cx) - ww, np.hypot(X - cx, Y - (45 - ln))); k = np.clip(-di / (w * .8), 0, 1) * (1 - .55 * np.clip(t, 0, 1)); m = cover(di, .3) * (Y < 43.5); col = mix(mix(rgb('#ff4a0c'), rgb('#ffa424'), step(.0, .42, k)), rgb('#fff4b4'), step(.32, .85, k)); over(o, col, m * (1 - .30 * np.clip(t, 0, 1)))
    f1, f2, who, cx, cy, r = voro(44, 7.5, .95, 1.15, .8); rn = r.random((who.max() + 1, 4)); uc = cx - (cy - 22) * T9; top = 37.5 - 4.5 * np.exp(-((uc - 6) / 26) ** 2) - 4.5 * np.exp(-((uc - 224) / 26) ** 2); on = (cy > top + 3.2 * (rn[who, 0] - .5)) & (tile(grow=2.6) < 0); e = f2 - f1; a = on * 1.
    sl = (rn[who, 1] - .5) * 1.7, (rn[who, 2] - .62) * 1.7; q = np.sqrt(sl[0] ** 2 + sl[1] ** 2 + 1); n = (sl[0] / q, sl[1] / q, 1 / q); hot = rn[who, 3]; dif = lit(n, (-.5, -.8, .6)); c = mix(rgb('#1c0d0a'), rgb('#7a4636'), np.clip(dif * 1.25 - .2, 0, 1)); c = mix(c, rgb('#ff5a10'), np.where(hot > .62, .75, .12) * (.5 + .5 * step(3.5, 0, f1)))
    over(o, c, a); cr = step(1.5, .05, e); add(o, rgb('#ff7a14'), a * cr); add(o, rgb('#ffe38a'), a * step(.7, .02, e) * .9); add(o, rgb('#ffd9b0'), a * .5 * spec(n, (-.5, -.8, .7), 30))
    add(o, rgb('#ff6a14'), np.exp(-(tile() / 1.5) ** 2) * step(20, 44, Y) * .8)
    for i in range(34): x, y, s = 4 + 224 * rr.random(), -8 + 42 * rr.random() ** .7, .35 + .75 * rr.random(); g = np.hypot(X - x, Y - y); add(o, rgb('#ff8a24'), np.exp(-(g / (s * 1.7)) ** 2) * .75); add(o, rgb('#fff0b0'), np.exp(-(g / (s * .7)) ** 2))
    return o
def beads():   # SOAKED: water standing on the glass in beads, some run down, a row hanging from the foot
    o = new(); rr = np.random.default_rng(61); over(o, rgb('#1f78d8'), IN * (.34 + .16 * step(6, 44, Y))); add(o, rgb('#8fd0ff'), IN * .10 * step(.2, .8, noise(3, 30, 10)))
    d = np.full(X.shape, 1e9); P = []
    for k in range(900):
        r = .8 + 3.6 * rr.random() ** 2.6; x, y = 46 + 178 * rr.random(), 1.5 + 41 * rr.random()
        if tile(np.array(x), np.array(y)) > -r * .7 or any((x - a) ** 2 + (y - b) ** 2 < (r + c + .9) ** 2 for a, b, c in P): continue
        P.append((x, y, r))
        if len(P) > 74: break
    for x, y, r in P: wob = 1 + .07 * np.sin(3 * np.arctan2(Y - y, X - x) + x); d = np.minimum(d, np.hypot(X - x, (Y - y) * .93) - r * wob)
    for x, y0, y1, r in [(118, 6, 25, 2.1), (168, -1, 17, 2.4), (207, 9, 33, 2.2), (141, 22, 41, 1.9)]: d = smin(d, np.minimum(capsule(x, y0, x + .4, y1, r * .30, r * .55), np.hypot(X - x - .4, (Y - y1) * .8) - r), 1.2)
    for i in range(15): x = 40 + 186 * (i + .5) / 15 + rr.normal(0, 3); r = 1.5 + 1.7 * rr.random(); d = smin(d, np.hypot(X - x - 3, (Y - 43.6 - r * .6) * .82) - r, 1.6)
    for x, y, r in [(52, -.6, 2.2), (64, -1, 3.0), (71, -.4, 1.7), (150, -.9, 2.6), (196, -.6, 2.0), (203, -1.1, 2.9), (222, 0, 2.2)]: d = smin(d, np.hypot((X - x) * .8, Y - y) - r, 1.5)
    h = dome(d, 3.2) * 1.05; n = normal(h, 1.); m = cover(d, .2); sh = np.roll(np.roll(m, int(1.1 * S), 0), int(.6 * S), 1); over(o, rgb('#031026'), sh * .40 * (1 - m)); g = np.clip(.5 + n[1] * .9 + n[0] * .25, 0, 1); c = mix(rgb('#0f4fa8'), rgb('#9fe0ff'), g); over(o, c, m * .86)
    add(o, rgb('#ffffff'), m * np.clip(1.6 * spec(n, (-.55, -.8, .75), 46), 0, 1)); add(o, rgb('#d8f4ff'), m * .75 * step(.25, .75, n[1]) * step(.95, .5, n[2])); add(o, rgb('#bfe8ff'), step(.45, .0, np.abs(d + .25)) * .55)
    return o
def bolt(rr, pts, w=.55):   # one arc along points: its light, its heart
    d = np.full(X.shape, 1e9)
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]): d = np.minimum(d, capsule(x1, y1, x2, y2, w * rr.uniform(.55, 1.5), w * rr.uniform(.55, 1.5)))
    return d
def jag(rr, x1, y1, x2, y2, amp, seg): n = max(2, int(np.hypot(x2 - x1, y2 - y1) / seg)); return [(x1 + (x2 - x1) * i / n + (rr.normal(0, amp) if 0 < i < n else 0), y1 + (y2 - y1) * i / n + (rr.normal(0, amp) if 0 < i < n else 0)) for i in range(n + 1)]
def sparks(seed):   # STUNNED: lightning running round the rim and jumping across the glass
    o = new(); rr = np.random.default_rng(seed); over(o, rgb('#d99a00'), IN * np.clip(.06 + .6 * np.exp(-np.clip(-tile(), 0, None) / 4.5), 0, .6)); d = np.full(X.shape, 1e9); th = d.copy(); s = lambda u, v: (u + (v - 22) * T9, v)
    R = [(30, -1, 128, -1), (128, -1, 226, 0), (229, 4, 229, 40), (224, 45, 120, 45), (120, 45, 30, 45)]
    for x1, y1, x2, y2 in R: (a, b), (c, e) = s(x1, y1), s(x2, y2); d = np.minimum(d, bolt(rr, jag(rr, a, b, c, e, 2.0, 7), .62))
    for i in range(4):
        x = 52 + 46 * i + rr.normal(0, 9); P = jag(rr, *s(x, -1), *s(x + rr.normal(6, 18), 45), 3.4, 7.5); d = np.minimum(d, bolt(rr, P, .5)); a, b = P[len(P) // 2]; th = np.minimum(th, bolt(rr, jag(rr, a, b, a + rr.normal(0, 24), b + 13 * rr.choice([-1, 1]), 2.2, 5), .22))
    for g, c, k in [(d, '#ff9d12', 1.), (th, '#ff9d12', .7)]: add(o, rgb(c), np.exp(-np.clip(g, 0, None) / 1.3) * .6 * k); add(o, rgb('#ffe96a'), cover(g - .35, .3) * k); add(o, rgb('#ffffff'), cover(g + .12, .2) * k)
    for i in range(12): x, y = s(20 + 210 * rr.random(), rr.choice([-3, 46]) + rr.normal(0, 3)); g = np.minimum(np.abs(X - x) * 3.2 + np.abs(Y - y), np.abs(X - x) + np.abs(Y - y) * 3.2); add(o, rgb('#fff6b0'), np.clip(1 - g / 3.4, 0, 1) ** 1.2)
    return o
def gash(o, pts, w, seed):   # a tear through the glass: bent lips of bright metal, dark inside, red light in it
    rr = np.random.default_rng(seed); (x1, y1), (x2, y2) = pts; L = np.hypot(x2 - x1, y2 - y1); ca, sa = (x2 - x1) / L, (y2 - y1) / L; p = (X - x1) * ca + (Y - y1) * sa; q = -(X - x1) * sa + (Y - y1) * ca + 1.1 * np.sin(p / L * np.pi) + .45 * noise(seed, 5, 5, 2); t = np.clip(p / L, 0, 1); ww = w * np.sin(np.pi * np.clip(t, .0, 1) ** .8) ** .6 * (1 + .25 * noise(seed + 1, 3, 3, 2)); d = np.maximum(np.abs(q) - ww, np.maximum(-p, p - L)); lip = d - 1.5 * np.sin(np.pi * t) ** .5
    over(o, rgb('#050208'), np.clip(1 - lip / 2.4, 0, 1) * (lip > -.5) * .45); c = np.where((q > 0)[..., None], rgb('#ffe9df'), rgb('#8f5a50')); c = mix(c, c * .55, np.clip(.5 + .5 * np.sin(p * 2.1 + 3 * noise(seed + 2, 4, 4, 1)), 0, 1) * .5); over(o, c, cover(lip, .2)); over(o, rgb('#16050a'), cover(d, .2)); add(o, rgb('#ff2f14'), cover(d) * np.exp(-(q / (ww + .3)) ** 2 * 2.5) * .95); add(o, rgb('#ffb08a'), cover(d) * np.exp(-(q / (ww * .28 + .05)) ** 2) * .9)
def torn():   # SHREDDED: three claws right across its right half, chips of it flying
    o = new(); rr = np.random.default_rng(3); over(o, rgb('#a3200f'), IN * (.14 + .36 * np.exp(-((U - 168) / 46) ** 2)))
    for i, (a, b, w) in enumerate([((146, -5), (126, 42), 2.0), ((171, -7), (148, 50), 2.9), ((196, -5), (176, 46), 2.2)]): gash(o, (a, b), w, 50 + 7 * i)
    for i in range(20):
        x, y, r, a = 161 + rr.normal(0, 27), 22 + rr.normal(0, 17), .8 + 1.7 * rr.random(), rr.random() * 6; d = np.maximum(np.maximum(np.cos(a) * (X - x) + np.sin(a) * (Y - y), np.cos(a + 2.2) * (X - x) + np.sin(a + 2.2) * (Y - y)), np.cos(a + 4) * (X - x) + np.sin(a + 4) * (Y - y)) - r * .6; over(o, mix(rgb('#ff6a4a'), rgb('#ffe6dc'), step(-.5, .5, (X - x) * np.cos(a + 1) + (Y - y) * np.sin(a + 1))), cover(d, .2))
    return o
def cuts():   # BLEEDING: two clean cuts of light, and the red that runs from them
    o = new(); over(o, rgb('#8a0a1c'), IN * (.20 + .34 * np.exp(-((U - 88) / 44) ** 2) + .18 * step(20, 46, Y))); d = np.full(X.shape, 1e9)
    for x, y0, y1, r in [(66, 24, 47.5, 2.5), (77, 20, 34, 1.9), (90, 15, 45, 2.3), (99, 26, 36, 1.7), (110, 21, 49, 2.7), (122, 15, 28, 1.9), (133, 10, 40, 2.2)]: d = smin(d, capsule(x, y0, x, y1, r * .8, r * .5), 2.4); d = smin(d, np.hypot(X - x, (Y - y1) * .84) - r, 2.)
    for (x1, y1), (x2, y2), w in [((54, 28), (118, 8), 2.0), ((74, 32), (146, 10), 2.2)]: d = smin(d, capsule(x1, y1, x2, y2, w * .55, w * .55) + .9 * np.abs(((X - x1) * (x2 - x1) + (Y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2) - .5) * 2 - .3, 1.8)
    h = dome(d, 2.8); n = normal(h, 1.); over(o, rgb('#120004'), np.roll(blur(cover(d), 1.), int(1.2 * S), 0) * .5 * IN); dif = lit(n, (-.5, -.8, .7)); over(o, mix(rgb('#4f0010'), rgb('#e8122f'), np.clip(dif * 1.15 - .1, 0, 1)), cover(d) * .96); add(o, rgb('#ffe2e2'), cover(d) * np.clip(1.3 * spec(n, (-.45, -.9, .75), 55), 0, 1))
    for (x1, y1), (x2, y2), w in [((50, 29.5), (122, 6.8), 1.25), ((70, 33.5), (150, 8.8), 1.35)]:
        L2 = (x2 - x1) ** 2 + (y2 - y1) ** 2; t = ((X - x1) * (x2 - x1) + (Y - y1) * (y2 - y1)) / L2; q = np.abs((X - x1) * (y2 - y1) - (Y - y1) * (x2 - x1)) / np.sqrt(L2); ww = w * np.clip(1 - np.abs(2 * t - 1) ** 2.2, 0, 1); g = q - ww; on = (t > 0) & (t < 1); add(o, rgb('#ff3a4a'), on * np.exp(-np.clip(g, 0, None) / 1.3) * .8 * np.clip(ww / w, 0, 1)); over(o, rgb('#ff8f8a'), on * cover(g, .25) * .95)
    return o
def tears(seed):   # GLITCHED: the glass broken into slices that slip aside, magenta and cyan, and dead blocks
    o = new(); rr = np.random.default_rng(seed); over(o, rgb('#3b1470'), IN * .42); add(o, rgb('#7a5cff'), IN * .16 * (np.sin(Y * 2 * np.pi / 2.0) > .1)); y = -1.
    while y < 45:
        hgt = rr.choice([1.5, 2.5, 3.5, 5]); k = rr.random()
        if k < .55:
            dx = float(np.clip(rr.normal(0, 6), -7, 6)); b = (Y >= y) & (Y < y + hgt); sh = tile(X - dx, Y) < 0; e = b & (sh != (tile() < 0)); over(o, rgb('#ff2bd6') if dx < 0 else rgb('#2bf0ff'), e * .9); add(o, rgb("#ff2bd6"), b & sh & (np.abs(tile(X - dx, Y) + 1) < 1.)); add(o, rgb('#2bf0ff'), b & (np.abs(tile(X + dx, Y) + 1) < 1.))
        y += hgt
    for i in range(34):
        x, y, w, hh = rr.choice([40, 92, 150, 200]) + rr.normal(0, 22), rr.choice(np.arange(-3, 47, 2.5)), rr.choice([3, 5, 9, 16, 26]), rr.choice([1.25, 2.5, 2.5, 4]); m = (np.abs(X - x - (y - 22) * T9) < w / 2) & (Y >= y) & (Y < y + hh); c = ['#ffee55', '#2bf0ff', '#ff2bd6', '#ffffff', '#120a2c'][rr.choice(5, p=[.22, .28, .28, .06, .16])]; over(o, rgb(c), m * (.9 if w < 12 else .55))
    return o
def smoke(seed, n, bx, y0, y1, rmin, rmax, lo, hi, al):   # puffs of it, lit from above: round on round
    o = new(); rr = np.random.default_rng(seed); nz = noise(seed, 9, 9, 2); P = sorted([(rr.uniform(bx[0], bx[1]), rr.uniform(y0, y1), rr.uniform(rmin, rmax)) for _ in range(n)], key=lambda p: p[1])
    for x, y, r in P: q = np.hypot(X - x, Y - y) + .9 * nz; d = q - r; h = .95 * r * np.sqrt(np.clip(1 - (q / (r * 1.04)) ** 2, 0, 1)); nn = normal(h, 1.); m = step(.9, -r * .42, d); over(o, mix(rgb(lo), rgb(hi), np.clip(lit(nn, (-.45, -.85, .5)) * 1.15 - .05, 0, 1)), m * al)
    return o
def blind():   # BLINDED: thick grey smoke rolling in from its picture's side and over its head
    o = new(); over(o, rgb('#aab2c0'), IN * np.clip(.50 - .0016 * U, .10, .6)); a = smoke(8, 30, (-6, 62), -1, 46, 7, 12, '#596273', '#f1f4fa', .9); b = smoke(9, 34, (52, 236), -5, 1, 4.5, 8, '#596273', '#f1f4fa', .85); c = smoke(10, 30, (52, 236), 44, 50, 4.5, 7.5, '#596273', '#e6eaf2', .8)
    for q in (b, c, a): o[0] = q[0] + o[0] * (1 - q[1][..., None]); o[1] = q[1] + o[1] * (1 - q[1])
    return o
def night():   # ASLEEP: night in the glass, low cloud along the foot, stars, a moon at its end, Z's going up
    o = new(); rr = np.random.default_rng(77); over(o, rgb('#1a1466'), IN * .74); add(o, rgb('#5a4ae0'), IN * .34 * step(0, 46, Y))
    for i in range(38): x, y, s = 48 + 178 * rr.random(), 1 + 36 * rr.random(), .25 + .4 * rr.random(); g = np.hypot(X - x, Y - y); add(o, rgb('#e6ecff'), IN * np.exp(-(g / s) ** 2)); add(o, rgb('#9fb0ff'), IN * np.exp(-(g / (s * 3)) ** 2) * .4)
    d = np.maximum(np.hypot(X - 196, Y - 13) - 9.5, -(np.hypot(X - 191, Y - 10.5) - 8.6)); h = dome(d, 4); n = normal(h, .9); add(o, rgb('#ffe9a8'), np.exp(-np.clip(np.hypot(X - 197, Y - 14) - 7, 0, None) / 5) * .30 * IN); over(o, mix(rgb('#c98f2a'), rgb('#fff6cf'), np.clip(lit(n, (-.3, -.8, .7)) * 1.1, 0, 1)), cover(d))
    c = smoke(12, 54, (-6, 236), 42, 50, 5, 9, '#4038b4', '#d3daff', .9); k = cover(tile(grow=4)); c[0] *= k[..., None]; c[1] *= k; o[0] = c[0] + o[0] * (1 - c[1][..., None]); o[1] = c[1] + o[1] * (1 - c[1])
    for x, y, s in [(140, 2, 4.2), (154, -3, 5.6)]:
        z = np.minimum(np.minimum(capsule(x, y, x + s, y, .8, .8), capsule(x + s, y, x, y + s, .8, .8)), capsule(x, y + s, x + s, y + s, .8, .8)); over(o, rgb('#0a0838'), cover(z - .9, .4) * .8); h = dome(z, .8); over(o, mix(rgb('#7f95ff'), rgb('#ffffff'), lit(normal(h), (-.4, -.8, .6))), cover(z))
    return o
ALL = {'poisoned': lambda: slime(False), 'poisoned-iced': lambda: slime(True), 'slowed': frost, 'burning': lambda: embers(5), 'burning-2': lambda: embers(6), 'soaked': beads, 'stunned': lambda: sparks(7), 'stunned-2': lambda: sparks(19), 'shredded': torn, 'bleeding': cuts, 'glitched': lambda: tears(4), 'glitched-2': lambda: tears(15), 'blinded': blind, 'asleep': night}
if __name__ == '__main__':
    for n in sys.argv[1:] or ALL: save(ALL[n](), n)
