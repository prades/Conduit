# REAL RUINS BEHIND GLYPH'S GEM (the owner, 2026-12-28: "Can we make the glyph cards have real pictures of ruins in the background"). The photographs are Poly Haven's 360 degree panoramas, CC0 (free for any use, no credit
# owed): PLACES names each one, https://polyhaven.com/a/<id>. A card-shaped view is taken out of the panorama, darkened to the hour after sunset, and lit from each side in the gem half's own colour (the wall that was behind it).
# python place.py <folder of panoramas> <out.jpg> <pair> <place ...>    e.g. fire+ice abbey cloister
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter as gf, grey_opening, label, find_objects
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cut import gem, ART
Image.MAX_IMAGE_PIXELS = None
PLACES = {  # id, where to look (0 to 1 across the panorama), up (degrees), how wide (degrees, top to bottom), how bright
    'abbey': ('bellapais_abbey_ruins', .345, 16, 100, 1.0), 'rose': ('bellapais_abbey_ruins', .1, 15, 92, 1.0), 'cloister': ('bellapais_abbey_cloister', .565, 14, 104, .9), 'colosseum': ('colosseum', .87, 17, 96, .8),
    'roofless': ('roofless_ruins', .43, 14, 98, 1.1), 'cellar': ('drachenfels_cellar', .575, 6, 100, .9), 'castle': ('monkstown_castle', .1, 14, 100, .8) }
GEM = .84   # (how big the gem stands, of what it was: more of the place is seen)
def view(folder, place, w=720, h=840):
    pid, yaw, up, fov, k = PLACES[place]; im = np.asarray(Image.open(f'{folder}/h-{pid}.jpg').convert('RGB').resize((4096, 2048), Image.LANCZOS), np.float32) / 255; H, W, _ = im.shape
    f = h / 2 / np.tan(np.radians(fov / 2)); y, x = np.mgrid[0:h, 0:w]; X, Y, Z = (x - w / 2) / f, -(y - h / 2) / f, np.ones((h, w)); a = np.radians(up); Y, Z = Y * np.cos(a) + Z * np.sin(a), Z * np.cos(a) - Y * np.sin(a)
    u = (np.arctan2(X, Z) / 2 / np.pi + yaw) % 1 * W; v = (0.5 - np.arctan2(Y, np.hypot(X, Z)) / np.pi) * H
    o = np.stack([map_coordinates(im[..., c], [v, u], order=1, mode='grid-wrap') for c in range(3)], -1)
    if pid == 'bellapais_abbey_ruins':   # (the sky through its little windows reads as pale tiles hanging in the wall by the gem: those are dark)
        L, n = label(o.min(-1) > .55); m = np.zeros((h, w), np.float32)
        for i, b in enumerate(find_objects(L)):
            q = L[b] == i + 1; c = tuple(slice(max(0, z.start - 9), z.stop + 9) for z in b)
            if 30 < q.sum() < 9000 and b[0].start > 2 and np.median(o[c].min(-1)[L[c] != i + 1]) < .36: m[b] = np.maximum(m[b], q)   # (in the wall, never a patch of the sky itself)
        m = np.clip(gf(m, 2.5) * 2.6, 0, 1)[..., None]; o = o * (1 - m) + np.stack([gf(grey_opening(o[..., c], 90), 3) for c in range(3)], -1) * .45 * m
    return o, k
def card(folder, a, b, place):
    im, al, room = gem(a, b); ph, k = view(folder, place); W3 = np.array([.3, .59, .11], np.float32); lin = ph ** 2.2; h, w, _ = lin.shape
    g = lambda z: np.asarray(Image.fromarray(np.uint8(np.clip(z, 0, 1) * 255)).resize((int(w * GEM), int(h * GEM)), Image.LANCZOS), np.float32) / 255; x0, y0 = int(w * (1 - GEM) * .5), int(h * (1 - GEM) * .62); im2, al2 = np.zeros_like(im), np.zeros_like(al); gh, gw = g(al).shape; im2[y0:y0 + gh, x0:x0 + gw] = g(im); al2[y0:y0 + gh, x0:x0 + gw] = g(al)
    al2[y0:y0 + 26, :] *= np.linspace(0, 1, 26)[:, None]   # (a flame cut off by the old picture's edge fades out)
    yy, xx = np.mgrid[0:h, 0:w] / np.array([h, w]).reshape(2, 1, 1); s = np.clip((xx - 0.3) / 0.4, 0, 1)[..., None]; s = s * s * (3 - 2 * s); r = room ** 2.2; pure = lambda z: (lambda m: (m / m.max()) ** 1.25)(z.reshape(-1, 3).mean(0)); ca, cb = pure(r[100:700, 20:240]), pure(r[100:700, 480:700])
    L = lin @ W3; lin = lin / np.percentile(L, 90); lin = lin * (1 + lin * .12) / (1 + lin * .55); lum = (lin @ W3)[..., None]; lin = np.clip(lum + (lin - lum) * .8, 0, None); lin = lin * np.clip(lum / .42, .25, 1) ** .55   # (the photograph's own colours, its darks deep)
    dusk = np.array([.62, .74, 1.0]); d = np.hypot((xx - .5) / .5, (yy - .52) / .62)[..., None]; near = np.clip(1.25 - d, 0, 1); ground = np.clip((yy - .62) / .3, 0, 1)[..., None]
    lit = (ca * (1 - s) + cb * s) * (.62 * near ** .8 + .5 * ground * near) ; bg = lin * (dusk * .30 + lit) * k * .74 * (1 - .35 * np.clip(d - .8, 0, 1)); bg *= 1 - .38 * gf(al2, 16)[..., None]; bg *= .62 + .38 * np.clip(yy / .42, 0, 1)[..., None]; bg = bg * (.55 + .45 * np.clip((bg @ W3)[..., None] / .10, 0, 1))
    out = np.clip(bg, 0, 1) ** (1 / 2.2); e = al2[..., None]; out = out * (1 - e) + im2 * e; halo = gf(im2 * e, (30, 30, 0)); return 1 - (1 - out) * (1 - np.clip(halo * .3, 0, 1))
# WHICH PLACE a pair stands in: the seven spread over the 55 so that no element keeps to one place (the agent's, provisional)
ELS = 'fire electric ice flux core toxic blossom water ground rock metal'.split()
def place_of(a, b): return ORDER[(ELS.index(a) + ELS.index(b)) % 7]
ORDER = ['castle', 'cellar', 'rose', 'roofless', 'cloister', 'abbey', 'colosseum']   # (fire+ice in the abbey, electric+metal in the arcade, as the owner circled)
if __name__ == '__main__':
    if sys.argv[1] == 'all':   # python place.py all <panoramas> <out folder> <n>/<of>: every pair's picture
        import glob; n, of = map(int, sys.argv[4].split('/')); os.makedirs(sys.argv[3], exist_ok=True); _v = view; seen = {}; view = lambda f, p: seen.setdefault(p, None) or seen.__setitem__(p, _v(f, p)) or seen[p]
        P = sorted((os.path.basename(f)[6:-5].split('-') for f in glob.glob(os.path.dirname(ART) + '/glyph-*.webp')), key=lambda q: place_of(*q))
        P = [q for q in P if not os.path.exists(f'{sys.argv[3]}/glyph-{q[0]}-{q[1]}.webp')]   # (only those not there)
        for a, b in P[n * len(P) // of:(n + 1) * len(P) // of]: Image.fromarray((card(sys.argv[2], a, b, place_of(a, b)) * 255).astype(np.uint8)).save(f'{sys.argv[3]}/glyph-{a}-{b}.webp', quality=88, method=5)
    else:
        a, b = sys.argv[3].split('+'); Image.fromarray((np.concatenate([card(sys.argv[1], *(q.split('+') if '+' in q else (a, b)), p) for q, p in ((z.split('@') if '@' in z else (sys.argv[3], z)) for z in sys.argv[4:])], 1) * 255).astype(np.uint8)).save(sys.argv[2], quality=93)
