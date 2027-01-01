# THE STATUSES' TEXTURES FOR A BATTLE TILE (docs/UI-STYLE.md "A status on its tile"): the tools, each surface lit from its own shape (numpy and Pillow alone).
# Units: CSS px of the tile (228 x 44, leaning 9 degrees); a picture runs from (-14,-12) to (236,52) about it (game.html .un-tx) and is saved at 2x, an iPad's
import os, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); S, OUT = 6, 2; X0, Y0, W, H = -14, -12, 250, 64; TW, TH, T9 = 228, 44, np.tan(np.radians(9))
ys, xs = np.mgrid[0:H * S, 0:W * S]; X = X0 + (xs + .5) / S; Y = Y0 + (ys + .5) / S
def noise(seed, cx, cy=None, oct=3, gain=.5):   # smooth noise about cells of cx px, -1..1
    cy = cy or cx; r = np.random.default_rng(seed); o = np.zeros(X.shape); a, t = 1., 0.
    for k in range(oct):
        n = (max(4, int(H / cy * 2 ** k) + 3), max(4, int(W / cx * 2 ** k) + 3)); im = Image.fromarray((r.random(n) * 255).astype('uint8')).resize((W * S, H * S), Image.BICUBIC); o += a * (np.asarray(im) / 127.5 - 1); t += a; a *= gain
    return np.clip(o / t * 1.6, -1, 1)
def blur(a, px):   # (a gaussian, one way then the other)
    r = max(1, int(px * S * 2.6)); k = np.exp(-.5 * (np.arange(-r, r + 1) / (px * S)) ** 2); k /= k.sum(); f = lambda v: np.convolve(np.pad(v, r, 'edge'), k, 'valid'); return np.apply_along_axis(f, 1, np.apply_along_axis(f, 0, a))
def step(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def tile(x=None, y=None, grow=0):   # signed distance to the tile's edge (inside: below 0)
    x = X if x is None else x; y = Y if y is None else y; u = x - (y - TH / 2) * T9 - TW / 2; v = y - TH / 2; r = 9; qx = np.abs(u) - (TW / 2 - r + grow); qy = np.abs(v) - (TH / 2 - r + grow); return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def capsule(x1, y1, x2, y2, r1, r2): dx, dy = x2 - x1, y2 - y1; t = np.clip(((X - x1) * dx + (Y - y1) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1); return np.hypot(X - x1 - t * dx, Y - y1 - t * dy) - (r1 + (r2 - r1) * t)
def dome(d, R): k = np.clip(-d / R, 0, 1); return R * np.sqrt(np.clip(1 - (1 - k) ** 2, 0, 1))
def normal(h, k=1.): gy, gx = np.gradient(h * k, 1 / S); n = np.sqrt(gx * gx + gy * gy + 1); return -gx / n, -gy / n, 1 / n
def lit(n, L): l = np.array(L, float); l /= np.linalg.norm(l); return np.clip(n[0] * l[0] + n[1] * l[1] + n[2] * l[2], 0, 1)
def spec(n, L, p): l = np.array(L, float); l /= np.linalg.norm(l); h = l + np.array([0, 0, 1.]); h /= np.linalg.norm(h); return np.clip(n[0] * h[0] + n[1] * h[1] + n[2] * h[2], 0, 1) ** p
def rgb(c): c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def mix(a, b, t): t = np.asarray(t)[..., None]; return a * (1 - t) + b * t
def over(dst, col, a):   # dst: [premultiplied rgb, alpha]
    a = np.clip(a, 0, 1); col = np.broadcast_to(col, X.shape + (3,)); dst[0] = col * a[..., None] + dst[0] * (1 - a[..., None]); dst[1] = a + dst[1] * (1 - a); return dst
def add(dst, col, a): dst[0] = dst[0] + np.asarray(col) * np.clip(a, 0, 1)[..., None]; dst[1] = np.maximum(dst[1], np.clip(a, 0, 1) * .9); return dst
def new(): return [np.zeros(X.shape + (3,)), np.zeros(X.shape)]
def save(dst, name):
    a = np.clip(dst[1], 0, 1); p = np.clip(dst[0], 0, 1); im = np.dstack([p, a]).reshape(H * OUT, S // OUT, W * OUT, S // OUT, 4).mean((1, 3)); al = im[..., 3:]; c = np.where(al > 1e-3, im[..., :3] / np.maximum(al, 1e-3), 0)
    Image.fromarray((np.clip(np.dstack([c, al]), 0, 1) * 255 + .5).astype('uint8'), 'RGBA').save(os.path.join(HERE, '../../../img/status', name + '.webp'), quality=88, method=6, alpha_quality=92)
EDGE = .22   # soft edge, px
def cover(d, e=EDGE): return step(e, -e, d)
