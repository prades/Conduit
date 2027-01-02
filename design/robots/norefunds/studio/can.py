# A RE-FRESH CAN, IN 3D (Blender's Cycles): python can.py <labels dir> <out.png> <flavour> [--view front|top] [--tab 0..1] [--open] [--dry] [--swell 0..1] [--w 840] [--h 1280] [--s 96] [--part all|lid|body]
# Pressed aluminium, its label printed so the metal shines through the colours, its lid with a real tab on a rivet, cold water beaded on it. The lid's moving parts are the same for every flavour.
import sys; sys.dont_write_bytecode = True
import bpy, os, math, argparse
from mathutils import Vector
A = argparse.ArgumentParser(); [A.add_argument(n) for n in ('labels', 'out', 'el')]; A.add_argument('--view', default='front'); A.add_argument('--tab', type=float, default=0); A.add_argument('--open', action='store_true'); A.add_argument('--dry', action='store_true'); A.add_argument('--swell', type=float, default=0); A.add_argument('--w', type=int, default=840); A.add_argument('--h', type=int, default=1280); A.add_argument('--s', type=int, default=96); A.add_argument('--part', default='all'); A.add_argument('--roll', type=float, default=0); A.add_argument('--turn', type=float, default=0)
a = A.parse_args(sys.argv[1:])
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import canlib; root = canlib.build(a)
root.rotation_euler = (0, math.radians(a.roll), math.radians(a.turn))
# the studio: two tall soft boxes, a top light, a warm kicker, a dark room to reflect
def area(loc, at, sx, sy, e, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = e; l.color = col; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
c = (0, 0, .95); area((-3.0, -2.4, 1.6), c, .9, 3.6, 150); area((3.3, -1.2, 1.3), c, .5, 3.4, 110, (.86, .93, 1)); area((0, -1.2, 4.4), c, 2.6, 1.6, 120); area((-1.6, 2.6, 2.4), c, 1.2, 3, 130); area((1.8, 2.4, 2.0), c, 1, 3, 110); area((.9, -4.6, 2.6), c, 2.4, 2.4, 170)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.20, .22, .30, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
el, dist, at = {'front': (17, 5.35, (0, 0, .885)), 'top': (38, 5.35, (0, 0, .90))}[a.view]; e = math.radians(el); co.location = (0, at[1] - math.cos(e) * dist, at[2] + math.sin(e) * dist); co.rotation_euler = (Vector(at) - co.location).to_track_quat('-Z', 'Y').to_euler()
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = a.w, a.h; r.film_transparent = True; r.threads_mode = "FIXED"; r.threads = 2; sc.cycles.samples = a.s; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 10; sc.cycles.transmission_bounces = 6; sc.cycles.film_transparent_glass = False; sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = a.out; bpy.ops.render.render(write_still=True)
