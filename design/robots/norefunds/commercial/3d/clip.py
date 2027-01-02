# the moving test: python clip.py <out dir> <from> <to> (24 a second); scene.py built once, then every picture
import os, sys, json, math; os.environ['CLIP'] = '1'; OUT, F0, F1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ONLY = [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else None; sys.argv = ['scene.py', 'x.png', 'B', '--w', os.environ.get('W', '1280'), '--h', os.environ.get('H', '720'), '--s', os.environ.get('S', '20'), '--th', '2']
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scene.py')).read().replace("os.path.abspath(__file__)", repr(os.path.abspath(__file__))))
LN = json.load(open(HERE + '/../ad/v3/lines.json')); AT = {0: .42, 1: 1.30}; CUT, END = 1.17, 3.6; os.makedirs(OUT, exist_ok=True)
sg = lambda x, p, q: max(0, min(1, (x - p) / (q - p))); ss = lambda x: x * x * (3 - 2 * x)
def voice(t):
    for i, t0 in AT.items():
        if t0 <= t < t0 + LN[i]['d']: f = (t - t0) * 30; j = int(f); m = LN[i]['m']; p, q = m[min(j, len(m) - 1)], m[min(j + 1, len(m) - 1)]; k = f - j; return mix(p[0], q[0], k) ** .8, mix(p[1], q[1], k)
    return 0, 1
CANS = [o for o in sc.collection.objects if o.name.startswith('can')]; C0 = [o.location.z for o in CANS]; ENV = [0]
r = sc.render; r.use_persistent_data = True
for n in (ONLY or range(F0, F1)):
    t = n / 24; o, w = voice(t); sp = sum(voice(t - q / 24)[0] for q in range(3)) / 3; d = t - .29; wide = t < CUT
    z = 3.2 * (1 - sg(t, 0, .29) ** 1.7) if d < 0 else abs(math.sin(min(d * 11, math.pi))) * .16 * math.exp(-d * 3); M.location.z = z; M.rotation_euler = (0, math.radians(-1.2 + (5 if d < 0 else 5 * math.exp(-d * 6) * math.cos(d * 24)) + sp * 1.2 * math.sin(t * 13)), math.radians(16 - (0 if wide else 5))); q = 1 if d < 0 else 1 - .13 * math.exp(-d * 11) * math.cos(d * 30); M.scale = (1 + (1 - q) * .6, 1 + (1 - q) * .6, q)
    for c, z0, k in zip(CANS, C0, range(9)): e = d - .02 * k; c.location.z = z0 + (abs(math.sin(min(e * 12, math.pi))) * .22 * math.exp(-e * 2) if e > 0 else 0)
    RIG['sea'].inputs['Location'].default_value = (t * .05, -t * .35, t * .1); RIG['foam'].inputs[1].default_value = 2.6 + .25 * math.sin(t * 1.3)
    for i_, P_ in enumerate(RIG['palms']): P_.rotation_euler = (.03 * math.sin(t * 2.1 + i_), .05 * math.sin(t * 1.7 + i_ * 2), .03 * math.sin(t * 1.3 + i_))
    bl = max(0, 1 - abs(t - 1.98) / .085); wk = ss(sg(t, 2.86, 2.95)) * (1 - ss(sg(t, 3.28, 3.40))); base = .78 if wide else mix(.34, .30, sg(t, 2.5, 2.9)); la = mix(base, -.985, bl); lb = mix(mix(base + .08, -.985, bl), -.985, wk)
    act(o * 1.05 if o > .04 else .05 + .0 * t, .150 + .075 * w if o > .04 else .205, (la, lb), (0 if wide else -.25 * (1 - sg(t, 1.3, 1.6)), .1), (.035 * sp + (.03 if wide else 0), .018 * (0 if wide else 1) + .03 * wk * -1, -.10 if wide else .05), (sp * -.10 + .03, math.sin(t * 5.2) * .05 + .05 * wk, -.12 + math.sin(t * 3.1) * .07), sp * .02)
    for o_, c_ in zip(RIG['lash'], (la, lb)): o_.hide_render = c_ > -.8
    for o_, c_ in zip(RIG['pup'], (la, lb)): o_.scale = (1, 1 if c_ > -.5 else .5, 1)
    sh = 0 if d < 0 else .05 * math.exp(-d * 9) * math.sin(d * 70)
    if wide: k = ss(sg(t, .3, CUT)); shoot((mix(-.62, -.40, k), mix(-4.9, -4.15, k), .62 + sh), (.10, 0, 1.0 + sh), 37, 2.4, (-.1, -.42, 1.1))
    else: k = sg(t, CUT, END); shoot((mix(-.16, -.02, k), mix(-2.45, -2.12, k), 1.17 + .008 * math.sin(t * 2.2)), (.03, -.2, 1.245), 46, 4.0)
    if not os.path.exists(f'{OUT}/{n:04d}.png'): r.filepath = f'{OUT}/{n:04d}.png'; bpy.ops.render.render(write_still=True)
