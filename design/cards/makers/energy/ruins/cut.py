# GLYPH'S GEM OFF ITS PLAIN WALL (the owner, 2026-12-28: "Can we make the glyph cards have real pictures of ruins in the background"): the finished split gem pictures (../art/glyph-<a>-<b>.webp) have a smooth lit wall and
# floor behind them; that room is worked out from the picture itself (a smooth surface fitted to what is not gem), and what differs from it is the gem, its sparks and its shards. gem(a, b) -> (colour, how solid 0..1, the room), floats 0..1.
import os, sys, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as gf, binary_fill_holes, binary_closing, label, maximum_filter
HERE = os.path.dirname(os.path.abspath(__file__)); ART = HERE + '/../art/glyph-%s-%s.webp'
def fit(im, ok, deg):   # a smooth surface through the pixels that are room, those far from it left out round by round
    h, w, _ = im.shape; yy, xx = np.mgrid[0:h, 0:w]; x, y = xx / w * 2 - 1, yy / h * 2 - 1; B = np.stack([x ** i * y ** j for i in range(deg + 1) for j in range(deg + 1 - i)], -1); s = np.s_[::6, ::6]; b, p, k = B[s].reshape(-1, B.shape[-1]), im[s].reshape(-1, 3), ok[s].reshape(-1).copy()
    for _ in range(9):
        c = np.linalg.lstsq(b[k], p[k], rcond=None)[0]; d = np.abs(b @ c - p).max(-1); k = ok[s].reshape(-1) & (d < max(0.03, np.percentile(d[k], 80)))
    return np.clip(B @ c, 0, 1)
def gem(a, b):
    im = np.asarray(Image.open(ART % (a, b)).convert('RGB'), np.float32) / 255; h, w, _ = im.shape; H = int(h * 0.888)   # (the wall meets the floor here)
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon([(150, 215), (205, 120), (310, 105), (480, 110), (560, 170), (592, 290), (415, 650), (325, 752), (290, 730)], fill=255); body = np.asarray(m) > 0
    room = np.empty_like(im); room[:H] = fit(im[:H], ~body[:H], 5); room[H:] = fit(im[H:], ~body[H:], 3)
    d = np.abs(im - room).max(-1); a0 = np.clip((gf(d, 0.7) - 0.05) / 0.11, 0, 1); a0[H - 3:H + 3] *= body[H - 3:H + 3]
    sharp = maximum_filter(np.abs(im - gf(im, (12, 12, 0))).max(-1), 11); a0 *= np.maximum(np.clip((gf(sharp, 3) - 0.05) / 0.06, 0, 1), np.maximum(gf(body.astype(np.float32), 8), np.clip((gf(d, 2) - 0.2) / 0.12, 0, 1)))   # (away from the gem only what has an edge: no smears of the wall's own light)
    core = binary_closing((a0 > 0.4) & body, iterations=7); core = binary_fill_holes(core); L, n = label(core); core = L == (1 + np.argmax([np.sum(L == i + 1) for i in range(n)])) if n else core
    return im, np.maximum(a0, gf(core.astype(np.float32), 0.8)), room
if __name__ == '__main__':
    out = []
    for p in sys.argv[2:]:
        im, al, room = gem(*p.split('+')); g = np.full_like(im, 0.55); g[::1, ::1] *= (((np.indices(al.shape) // 24).sum(0) % 2) * 0.25 + 0.75)[..., None]; out.append(np.concatenate([room, im * al[..., None] + g * (1 - al[..., None])], 1))
    Image.fromarray((np.concatenate(out, 1) * 255).astype(np.uint8)).save(sys.argv[1])
