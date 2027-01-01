# THE ATTACK EMBLEMS' prints, img/attack/*.webp: the lit picture and its own light (scenes.py), the light in the element's colour, a dark rim so it reads on any floor. python bake.py, then node tools/images.js
import bpy, sys, os, numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as gf, maximum_filter
H = os.path.dirname(os.path.abspath(__file__)); lin = lambda h: np.array([(lambda x: x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4)(int(h[i:i+2], 16) / 255) for i in (1, 3, 5)])
def load(f): im = bpy.data.images.load(f); w, h = im.size; a = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1].copy()
OUT = os.environ.get('OUT', H + '/out'); _mem = {}
def _ld(n, k):
    if (n, k) not in _mem: _mem[n, k] = load(f'{OUT}/{n}.{k}.exr')
    return _mem[n, k]
def layers(n, col, k=1.0):   # premultiplied light, and how solid
    a, b = _ld(n, 'a'), _ld(n, 'b'); c = lin(col); c = c / max(c.max(), .001) ; L = b[..., :3].mean(-1, keepdims=True) * k; hot = np.clip((L - 1.6) / 7, 0, 1) ; E = L * c * .9 + hot * 2.2 * (.35 + .65 * c); return a[..., :3] + E, a[..., 3:], L * c
def tone(x): x = np.clip(x, 0, None); y = 1 - np.exp(-x * 1.25); return np.where(y <= .0031308, y * 12.92, 1.055 * np.clip(y, 1e-6, 1) ** (1 / 2.4) - .055)
def pic(n, col, size, back=None, k=1.0, rim=5):
    rgb, al, L = layers(n, col, k); z = rgb.shape[0] / 512
    if back: r2, a2, L2 = layers(back, '#ffc23a', .8); r2 = r2 * (1 - .35 * np.clip(gf(al, (9 * z, 9 * z, 0)), 0, 1)); rgb = rgb + r2 * (1 - al); al = al + a2 * (1 - al); L = L + L2 * (1 - al)
    g = sum(gf(L, (s * z, s * z, 0)) * q for s, q in ((7, .16), (20, .2))); rgb = rgb + g * .8; o = np.clip(maximum_filter(gf(al[..., 0], 1.2 * z), size=int(rim * 2 * z) | 1), 0, 1); o = gf(o, 1.0 * z)[..., None]; gl = np.clip(g.max(-1, keepdims=True) * 1.5, 0, .85)
    out_a = np.maximum(np.maximum(al, o * .92), gl); col3 = tone(rgb); dk = np.array([.02, .035, .08]); body = al; c3 = np.where(out_a > 1e-4, (col3 * np.maximum(body, 0) + (dk * (1 - np.clip(gl * 1.1, 0, 1)) + tone(g * 3) * np.clip(gl * 1.1, 0, 1)) * (1 - body)), 0); im = np.clip(np.concatenate([c3, out_a], -1), 0, 1); im = Image.fromarray((im * 255).astype('uint8')); return im.resize((size, size), Image.LANCZOS)

COL = dict(fire="#ff3300", electric="#ffee33", ice="#99ddff", flux="#9933ff", core="#00ccaa", toxic="#66ff66", blossom="#ff7ab8", water="#2f8cff", ground="#d9a765", rock="#ffa52e", metal="#9db8e8", none="#dfe9ff")
def trim(im, size=176, at=70):   # its empty edges off, square, so it fills its place
    a = np.asarray(im)[..., 3] > at; y, x = np.where(a.any(1))[0], np.where(a.any(0))[0]; w = max(x[-1] - x[0], y[-1] - y[0]) * 1.07; cx, cy = (x[0] + x[-1]) / 2, (y[0] + y[-1]) / 2; b = [int(round(v)) for v in (cx - w / 2, cy - w / 2, cx + w / 2, cy + w / 2)]; return im.crop(b).resize((size, size), Image.LANCZOS)
def save(n, im): im = trim(im); im.save(f'{H}/../../../img/attack/{n}.webp', 'WEBP', quality=88, method=6, alpha_quality=92)
if __name__ == '__main__':
    os.makedirs(H + '/../../../img/attack', exist_ok=True)
    for e, c in COL.items():
        for t in ('slashing', 'piercing', 'projectile', 'crushing', 'earthquake'): save(f'{t}-{e}', pic(t, c, 384))
        if e != 'none': save('elemental-' + e, pic('el_' + e, c, 384, None, .8))
    for n, c, k in (('ult', '#ffc23a', .8), ('go', '#ffc93a', 1), ('back', '#8fc4ff', 1), ('done', '#5dff8e', 1), ('undo', '#8fc4ff', 1), ('surrender', '#ff6a4a', 1), ('endturn', '#ffc93a', 1), ('switch', '#19e6c1', .8), ('instinct', '#ffb800', .3), ('noinstinct', '#5c86c8', .13), ('up', '#3dff7e', 1), ('down', '#ff4a4a', 1)): save(n, pic(n, c, 384, None, k))
