# GLYPH's cards' pictures: two halves (s_split.py) into one, their lights added (what both have, the room, taken off once), then the film: Khronos PBR Neutral, bloom, grain.
# python s_split_print.py <tag|.> [fire+ice ...]: these pairs, or all 55, into ../art/glyph-<a>-<b>.webp, in the elements' order (js/config.js ELEMENTS)
import os, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
HERE = os.path.dirname(os.path.abspath(__file__)); D = HERE + '/out/split-'
def neutral(c):
    x = c.min(-1, keepdims=True); c = c - np.where(x < .08, x - 6.25 * x * x, .04); p = c.max(-1, keepdims=True); d = .24; n = 1 - d * d / (p + d - .76); q = c * n / np.maximum(p, 1e-6); g = 1 - 1 / (.15 * (p - n) + 1); return np.where(p < .76, c, q * (1 - g) + n * g)
def pic(a, b, tag='', ex=.1):
    r = lambda n: np.load(D + n + tag + '.npy').astype(np.float32); c = np.maximum(r(a + '-L') + r(b + '-R') - r('base-L'), 0) * 2 ** ex; c = np.clip(neutral(c), 0, 1); a = np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
    h, w = a.shape[:2]; br = np.clip(a - .9 * .72, 0, 1); z = w / 900; q = sum(gf(br, (R * z, R * z, 0)) * k for R, k in ((5, .5), (18, .8), (60, 1.1))); a = 1 - (1 - a) * (1 - np.clip(q * .3, 0, 1)); yy, xx = np.mgrid[0:h, 0:w]; v = 1 - .2 * np.clip((((xx / w - .5) ** 2 + (yy / h - .5) ** 2) * 2.2) - .15, 0, 1); a *= v[..., None]; a += np.random.default_rng(1).normal(0, .008, (h, w, 1)); return Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'))
if __name__ == '__main__':
    E = 'fire electric ice flux core toxic blossom water ground rock metal'.split(); tag = '' if sys.argv[1] == '.' else sys.argv[1]
    for a, b in [x.split('+') for x in sys.argv[2:]] or [(a, b) for i, a in enumerate(E) for b in E[i + 1:]]: pic(a, b, tag).resize((720, 840), Image.LANCZOS).save(f'{HERE}/../art/glyph-{a}-{b}.webp', quality=84, method=6)
