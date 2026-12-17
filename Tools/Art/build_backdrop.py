# CURIO ISLES: renders the layered 3D backdrops (far mountains, rolling hills with trees, near hills) in Blender.
#   "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --python Tools\Art\build_backdrop.py -- [outdir]
# Reuses the scene, lights and helpers of build_sprites.py. Each layer is one wide transparent PNG whose origin pixel is
# the ground line at its centre; backdrops.json records it so the game can place and parallax the layers.
# (CLAUDE.md: Art pipeline)
import sys, os, math, json, shutil, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(args[0]) if args else os.path.abspath('Content/Art/Sprites')
sys.argv = sys.argv[:sys.argv.index('--') + 1] + [OUT, '__none__']   # import the helpers without rendering sprites
import build_sprites as bs   # noqa: E402
import bpy                   # noqa: E402
from mathutils import Vector  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402

sc, cam, cam_d = bs.sc, bs.cam, bs.cam_d
sc.cycles.samples = 40
PPM, W, H = 80, 2560, 1152


def gradient_mat(name, top, base, zmin, zmax, rough=0.75):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    bs.setin(b, 'Roughness', rough)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = zmin
    mr.inputs['From Max'].default_value = zmax
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*bs.rgb(base), 1)
    ramp.color_ramp.elements[1].color = (*bs.rgb(top), 1)
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m


def hill(x, y, rx, ry, rz, top, base, sink=0.35):
    z0 = -rz * sink
    m = gradient_mat('h', top, base, -rz, rz)
    bs.sphere((x, y, z0), 1.0, m, scale=(rx, ry, rz))
    return lambda dx: z0 + rz * math.sqrt(max(0.0, 1 - (dx / rx) ** 2))   # surface height at x offset dx


def tree_at(x, y, z, s, leaf_mats):
    bs.cone((x, y, z + 0.55 * s), 0.17 * s, 0.11 * s, 1.1 * s, bs.BARK)
    r = random.Random(int(x * 100))
    spots = [(0, 0, 1.5, 0.7), (-0.5, 0.1, 1.2, 0.48), (0.5, 0.1, 1.25, 0.52), (0.1, -0.2, 1.9, 0.5)]
    for k, (dx, dy, dz, rr) in enumerate(spots):
        bs.sphere((x + dx * s, y + dy * s, z + dz * s), rr * s, leaf_mats[k % len(leaf_mats)])


VIVID = [bs.material('vleaf1', '#3fb83f', rough=0.5), bs.material('vleaf2', '#5fd04a', rough=0.5), bs.material('vleaf3', '#2f9a3a', rough=0.5)]
DARK = [bs.material('dleaf1', '#2e8f3c', rough=0.55), bs.material('dleaf2', '#3aa245', rough=0.55)]
meta = {}


def layer_far():
    peaks = [(-13, 9, 5.5, 3.5, 5.0), (-6, 11, 6.5, 4, 6.2), (2, 10, 5.0, 3.2, 4.6), (9, 12, 7.0, 4.2, 6.6), (16, 10, 5.0, 3.4, 4.8), (-19, 10, 5.0, 3.4, 4.4)]
    for (x, y, rx, ry, rz) in peaks:
        hill(x, y, rx, ry, rz, '#9cc7f5', '#6c9fe0', sink=0.45)


def layer_mid():
    rnd = random.Random(11)
    xs = [-17, -10, -3.5, 3.5, 10, 17]
    for i, x in enumerate(xs):
        rx, rz = 7.5 + rnd.uniform(-1, 1.5), 2.6 + rnd.uniform(-0.4, 0.9)
        surf = hill(x, 4.5 + (i % 2) * 1.6, rx, 3.0, rz, '#9cec5c', '#3fb34a', sink=0.4)
        for t in range(2):
            dx = rnd.uniform(-0.55, 0.55) * rx
            tree_at(x + dx, 4.5 + (i % 2) * 1.6, surf(dx) - 0.15, rnd.uniform(0.75, 1.25), VIVID)


def layer_near():
    rnd = random.Random(5)
    for x in (-15, -5.5, 6.5, 16):
        rx, rz = 5.5 + rnd.uniform(0, 2), 1.7 + rnd.uniform(0, 0.8)
        surf = hill(x, 0.5, rx, 2.4, rz, '#7be047', '#2c9a3c', sink=0.45)
        tree_at(x + rnd.uniform(-1, 1), 0.3, surf(0) - 0.1, rnd.uniform(1.1, 1.5), DARK)
        bs.sphere((x + 2.6, -0.8, surf(2.6) - 0.05), 0.45, VIVID[1], scale=(1.3, 0.9, 0.9))


def render_layer(name, builder, tilt_deg, base_z=4.8):
    before = set(bpy.data.objects.keys())
    builder()
    objs = [bpy.data.objects[k] for k in bpy.data.objects.keys() if k not in before]
    t = math.radians(tilt_deg)
    cam.rotation_euler = (math.radians(90) - t, 0, 0)
    cam.location = Vector((0, 0, base_z)) + Vector((0, -math.cos(t), math.sin(t))) * 80
    cam_d.ortho_scale = W / PPM
    cam_d.clip_end = 400
    sc.render.resolution_x, sc.render.resolution_y = W, H
    bpy.context.view_layer.update()
    o = world_to_camera_view(sc, cam, Vector((0, 0, 0)))
    sc.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
    meta[name] = {'file': name + '.png', 'w': W, 'h': H, 'ppm': PPM, 'ax': round(o.x * W, 1), 'ay': round((1 - o.y) * H, 1)}
    for ob in objs:
        bpy.data.objects.remove(ob, do_unlink=True)


render_layer('bg_far', layer_far, 4, base_z=5.2)
render_layer('bg_mid', layer_mid, 12, base_z=4.2)
render_layer('bg_near', layer_near, 20, base_z=3.4)
with open(os.path.join(OUT, 'backdrops.json'), 'w') as f:
    json.dump(meta, f, indent=1)
print('backdrops done')
