import json, os, subprocess
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from shapely.geometry import Point, box, Polygon
from shapely import affinity
from shapely.ops import unary_union
CH = " !'+-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"; R = '/home/user/Conduit/fonts/makers/'; out = {}
for src, dst, wght in (('f/Caprasimo.woff2', 'caprasimo', None), ('../newco/figtree.ttf', 'figtree-black', 900)):
    f = TTFont(src); f.flavor = None
    if wght and 'fvar' in f: f = instantiateVariableFont(f, {'wght': wght})
    f.save('/tmp/_f.ttf' if False else dst + '.ttf'); subprocess.run(['v/bin/pyftsubset', dst + '.ttf', '--text=' + CH + '.,&·?:×', '--flavor=woff2', '--layout-features=kern', '--output-file=' + R + dst + '.woff2'], check=True)
    c, h, u = f.getBestCmap(), f['hmtx'], f['head'].unitsPerEm; miss = [x for x in CH if ord(x) not in c]; out[dst] = [round(h[c[ord(x)]][0] * 1000 / u) if ord(x) in c else 600 for x in CH]; print(dst, 'missing', miss, os.path.getsize(R + dst + '.woff2'), [n.toUnicode() for n in f['name'].names if n.nameID in (13, 14)][:2])
# the blast door as one shape with its holes, 48 x 48 (A), and a simpler one for a small coin (a)
def path(g, n=1):
    P = list(g.geoms) if hasattr(g, 'geoms') else [g]; r = lambda c: 'M' + 'L'.join('%s %s' % tuple(('%.*f' % (n, v)).rstrip('0').rstrip('.') for v in p) for p in list(c.coords)[:-1]) + 'Z'
    return ''.join(r(p.exterior) + ''.join(r(i) for i in p.interiors) for p in P)
C = Point(24, 24); ring = lambda r, w: C.buffer(r + w / 2, 24).difference(C.buffer(r - w / 2, 24)); spoke = lambda L, w: unary_union([affinity.rotate(box(24 - L, 24 - w / 2, 24 + L, 24 + w / 2), a, origin=(24, 24)) for a in (0, 60, 120)])
A = C.buffer(23, 32).difference(ring(18.7, 1.7)).difference(unary_union([spoke(14.6, 4.3), ring(9.8, 3.8)]).difference(C.buffer(3.4, 16)))
a = C.buffer(23, 32).difference(unary_union([spoke(16.5, 5), ring(10.2, 4.6)]).difference(C.buffer(3.6, 16)))
out['door'], out['doorSmall'] = path(A.simplify(.06)), path(a.simplify(.06)); print(len(out['door']), len(out['doorSmall'])); json.dump(out, open('letters.json', 'w'))
