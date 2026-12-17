# CURIO ISLES: builds the 2.5D game art in Blender and renders it to transparent PNG sprites.
#   "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" -b --python Tools\Art\build_sprites.py -- [outdir] [only names...]
# Each asset is modelled in metres (1 Blender unit = 1 world metre in the game), lit from the upper left, rendered
# orthographically with a slight downward tilt (the 2.5D look), cropped to its pixels, and described in
# sprites.json: pixels per metre and the pixel where the asset's origin (its ground / pivot point) sits.
# (CLAUDE.md: Art pipeline)
import bpy, math, json, os, sys
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0]) if argv else os.path.abspath('Content/Art/Sprites')
ONLY = set(argv[1:])
os.makedirs(OUT, exist_ok=True)
TMP = os.path.join(OUT, '_tmp.png')
TILT = math.radians(22)   # steeper than a flat front view: tops and thickness show (the 2.5D look)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def rgb(hexstr):
    h = hexstr.lstrip('#')
    return tuple(lin(int(h[i:i + 2], 16) / 255.0) for i in (0, 2, 4))


def setin(node, name, value):
    if name in node.inputs:
        node.inputs[name].default_value = value


def material(name, hexcol, rough=0.5, coat=0.0, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    setin(b, 'Base Color', (*rgb(hexcol), 1))
    setin(b, 'Roughness', rough)
    setin(b, 'Metallic', metal)
    setin(b, 'Coat Weight', coat)
    setin(b, 'Coat Roughness', 0.08)
    return m


def wood(name, dark, light, grain=(0.5, 16, 16), rough=0.55):
    # Grain: noise stretched along the board, mapped through a two-brown ramp.
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    setin(b, 'Roughness', rough)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = grain
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 3.0
    nz.inputs['Detail'].default_value = 5.0
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.38
    ramp.color_ramp.elements[0].color = (*rgb(dark), 1)
    ramp.color_ramp.elements[1].position = 0.62
    ramp.color_ramp.elements[1].color = (*rgb(light), 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m


def finish(obj, mat, bevel=0.0, smooth=True):
    bpy.context.view_layer.objects.active = obj
    for o in bpy.context.selected_objects:
        o.select_set(False)
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
    if bevel > 0:
        md = obj.modifiers.new('bevel', 'BEVEL')
        md.width = bevel
        md.segments = 4
    obj.data.materials.append(mat)
    return obj


def cube(loc, dims, mat, bevel=0.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.scale = dims
    o.rotation_euler = rot
    return finish(o, mat, bevel, smooth=False)


def sphere(loc, r, mat, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=64, ring_count=32)
    o = bpy.context.active_object
    o.scale = scale
    return finish(o, mat)


def cone(loc, r1, r2, depth, mat, bevel=0.0):
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=depth, location=loc, vertices=64)
    return finish(bpy.context.active_object, mat, bevel)


def torus(loc, major, minor, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=major, minor_radius=minor, major_segments=72, minor_segments=20)
    o = bpy.context.active_object
    o.rotation_euler = rot
    return finish(o, mat)


# ------------------------------------------------------------------ materials
RED = material('red', '#e8423e', rough=0.22, coat=1.0)
CREAM = material('cream', '#fff1d6', rough=0.3, coat=0.6)
WHITE = material('white', '#ffffff', rough=0.2, coat=1.0)
BLACK = material('black', '#1b1830', rough=0.25, coat=0.8)
BROW = material('brow', '#3a1c14', rough=0.5)
WOOD_PLANK = wood('plank', '#b9763c', '#e0a566')
WOOD_POST = wood('post', '#a8652f', '#d39a5c', grain=(16, 16, 0.5))
WOOD_TABLE = wood('table', '#c98a4b', '#efc48c', rough=0.5)
WICKER = material('wicker', '#d99a52', rough=0.7)
WICKER_DARK = material('wicker2', '#b87a3a', rough=0.7)
RIM = material('rim', '#8d5427', rough=0.55)
HOLLOW = material('hollow', '#3a2210', rough=0.9)
BARK = material('bark', '#7a4b2a', rough=0.8)
LEAF1 = material('leaf1', '#4caf50', rough=0.55)
LEAF2 = material('leaf2', '#66c35a', rough=0.55)
LEAF3 = material('leaf3', '#3a9a49', rough=0.55)
LEAFG = material('leafg', '#3fb04b', rough=0.3, coat=0.7)
STEM = material('stem', '#6b4423', rough=0.6)
LIP = material('lip', '#d9620f', rough=0.4)
MOUTH = material('mouth', '#4a0c16', rough=0.35, coat=0.5)
TONGUE = material('tongue', '#ff6b82', rough=0.35, coat=0.6)
SWEAT = material('sweat', '#8fdcff', rough=0.1, coat=1.0)
GREY = material('grey', '#9aa3b8', rough=0.6)
PETAL = material('petal', '#ff7aa8', rough=0.4, coat=0.4)
YELLOW = material('yellow', '#ffcf3a', rough=0.4)


def orange_skin():
    # Orange peel: a warm orange with fine pores (Voronoi bump) that spin visibly when the fruit rolls.
    m = bpy.data.materials.new('orange')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    setin(b, 'Base Color', (*rgb('#ff8a1a'), 1))
    setin(b, 'Roughness', 0.32)
    setin(b, 'Coat Weight', 0.55)
    setin(b, 'Coat Roughness', 0.15)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    vo = nt.nodes.new('ShaderNodeTexVoronoi')
    vo.inputs['Scale'].default_value = 34.0
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.35
    bump.inputs['Distance'].default_value = 0.02
    nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
    nt.links.new(vo.outputs['Distance'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    # darker pores
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*rgb('#e86a08'), 1)
    ramp.color_ramp.elements[1].position = 0.55
    ramp.color_ramp.elements[1].color = (*rgb('#ff9a2a'), 1)
    nt.links.new(vo.outputs['Distance'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m


ORANGE = orange_skin()


def tube(points, r, mat):
    cu = bpy.data.curves.new('c', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 5
    cu.use_fill_caps = True
    sp = cu.splines.new('POLY')
    sp.points.add(len(points) - 1)
    for pt, (x, y, z) in zip(sp.points, points):
        pt.co = (x, y, z, 1)
    o = bpy.data.objects.new('c', cu)
    sc.collection.objects.link(o)
    cu.materials.append(mat)
    return o


def on_body(x, z, lift=0.0):
    # y on the front of the unit sphere at (x, z), pushed out by `lift`.
    return -math.sqrt(max(0.0, 1.0 - x * x - z * z)) - lift


PINS = {}   # a builder may add named model-space points here; they are reported in pixels in sprites.json


def cyl(loc, r, depth, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, vertices=40)
    o = bpy.context.active_object
    o.rotation_euler = rot
    return finish(o, mat, 0.012)


CLOUDW = material('cloudw', '#ffffff', rough=1.0)
setin(CLOUDW.node_tree.nodes['Principled BSDF'], 'Emission Color', (1, 1, 1, 1))
setin(CLOUDW.node_tree.nodes['Principled BSDF'], 'Emission Strength', 0.22)
RUBBER = material('rubber', '#c93a2e', rough=0.45, coat=0.5)


def cloud(seed, n):
    import random
    r = random.Random(seed)
    for i in range(n):
        x = (i - (n - 1) / 2) * 0.95
        h = 0.55 + 0.5 * math.sin(math.pi * (i + 0.5) / n)
        sphere((x, r.uniform(-0.15, 0.15), 0.35 * h), 0.55 * h + 0.25, CLOUDW)
    sphere((0, 0.1, 0.45), 0.7, CLOUDW)


def cloud1():
    cloud(1, 5)


def cloud2():
    cloud(2, 7)


def cloud3():
    cloud(3, 4)


def slingshot():
    # A chunky wooden Y: tapered trunk, two prongs, red rubber wraps on the tips.
    cone((0, 0, 0.42), 0.17, 0.12, 0.84, WOOD_POST, bevel=0.0)
    for sx in (-1, 1):
        ang = math.atan2(0.32, 0.6)
        cyl((sx * 0.16, 0, 1.18), 0.085, 0.68, WOOD_POST, rot=(0, sx * ang, 0))
        sphere((sx * 0.32, 0, 1.52), 0.1, WOOD_POST)
        torus((sx * 0.3, 0, 1.46), 0.1, 0.032, RUBBER, rot=(math.radians(90), 0, 0))
    PINS['tipL'] = (-0.32, 0, 1.52)
    PINS['tipR'] = (0.32, 0, 1.52)
    PINS['rest'] = (0, 0, 1.5)


def rock2():
    sphere((0, 0, 0.2), 0.42, GREY, scale=(1.0, 0.8, 0.5))
    sphere((0.4, 0.05, 0.12), 0.26, GREY, scale=(1.0, 0.8, 0.55))


# ------------------------------------------------------------------ assets: name -> (pixels per metre, builder)
def fruit_body():
    sphere((0, 0, 0), 1.0, ORANGE)


def _leaves():
    cone((0, 0.02, 1.0), 0.085, 0.055, 0.22, STEM)
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0, location=(sx * 0.3, 0.0, 1.1), segments=48, ring_count=24)
        o = bpy.context.active_object
        o.scale = (0.42, 0.09, 0.17)
        o.rotation_euler = (0, math.radians(-30 * sx), 0)
        finish(o, LEAFG)


def _eyes(r, pr, z, gap, sx_look=0.0, sz_look=0.0):
    for sx in (-1, 1):
        x = sx * gap
        sphere((x, on_body(x, z, 0.0) + 0.02, z), r, WHITE, scale=(1, 0.55, 1.15))
        sphere((x + sx_look, on_body(x, z, 0.0) - r * 0.55 + 0.0, z + sz_look), pr, BLACK, scale=(1, 0.5, 1.15))


def fruit_idle():
    _leaves()
    _eyes(0.27, 0.12, 0.2, 0.33, 0.03, 0.02)
    pts = []
    for i in range(13):
        x = -0.27 + 0.54 * i / 12
        z = -0.2 - 0.13 * (1 - (x / 0.27) ** 2)
        pts.append((x, on_body(x, z, 0.015), z))
    tube(pts, 0.04, BLACK)
    for sx in (-1, 1):
        x, z = sx * 0.56, -0.12
        sphere((x, on_body(x, z, -0.02), z), 0.12, material('cheek', '#ff6a5a', 0.5), scale=(1, 0.4, 0.7))


def fruit_scream():
    _leaves()
    # eyes bulging, pupils tiny
    _eyes(0.32, 0.07, 0.28, 0.33, 0.0, 0.0)
    # worried brows, raised, inner ends up
    for sx in (-1, 1):
        cube((sx * 0.34, on_body(sx * 0.34, 0.74, 0.02), 0.74), (0.4, 0.09, 0.09), BROW, bevel=0.04, rot=(0, math.radians(18 * sx), 0))
    # huge open mouth: orange lip, dark throat, tongue
    sphere((0, on_body(0, -0.3, -0.0) + 0.02, -0.3), 0.5, LIP, scale=(0.64, 0.26, 0.9))
    sphere((0, on_body(0, -0.3, 0.0) - 0.06, -0.3), 0.5, MOUTH, scale=(0.54, 0.2, 0.78))
    sphere((0, on_body(0, -0.3, 0.0) - 0.14, -0.55), 0.5, TONGUE, scale=(0.34, 0.1, 0.24))
    # sweat drops flying off
    for sx in (-1, 1):
        sphere((sx * 0.86, -0.5, 0.5), 0.09, SWEAT, scale=(1, 0.7, 1.3))
        cone((sx * 0.86, -0.5, 0.64), 0.075, 0.0, 0.2, SWEAT)


def fruit_ouch():
    _leaves()
    # squeezed eyes: > <
    for sx in (-1, 1):
        x = sx * 0.34
        pts = [(x - sx * 0.2, on_body(x - sx * 0.2, 0.34, 0.015), 0.34), (x + sx * 0.12, on_body(x + sx * 0.12, 0.22, 0.015), 0.22), (x - sx * 0.2, on_body(x - sx * 0.2, 0.1, 0.015), 0.1)]
        tube(pts, 0.045, BLACK)
    # wobbly mouth
    pts = []
    for i in range(11):
        x = -0.28 + 0.56 * i / 10
        z = -0.32 + 0.05 * (1 if i % 2 else -1)
        pts.append((x, on_body(x, z, 0.015), z))
    tube(pts, 0.04, BLACK)
    sphere((0.78, -0.35, 0.5), 0.09, SWEAT, scale=(1, 0.7, 1.3))


def grass_fg():
    import random
    rnd = random.Random(7)
    for k in range(16):
        x = -0.55 + 1.1 * k / 15 + rnd.uniform(-0.05, 0.05)
        h = rnd.uniform(0.35, 0.8)
        tilt = (x * 0.6) + rnd.uniform(-0.25, 0.25)
        bpy.ops.mesh.primitive_cone_add(radius1=0.045, radius2=0.0, depth=h, location=(x, rnd.uniform(-0.1, 0.1), h / 2), vertices=10)
        o = bpy.context.active_object
        o.rotation_euler = (0, tilt, 0)
        finish(o, LEAF1 if k % 2 else LEAF2)


def flower():
    tube([(0, 0, 0), (0.03, 0, 0.35), (0, 0, 0.7)], 0.025, LEAF3)
    for k in range(6):
        a = k * math.pi / 3
        sphere((math.cos(a) * 0.16, 0.0, 0.72 + math.sin(a) * 0.16), 0.11, PETAL, scale=(1, 0.4, 1))
    sphere((0, -0.03, 0.72), 0.09, YELLOW, scale=(1, 0.6, 1))


def rock():
    sphere((0, 0, 0.24), 0.5, GREY, scale=(1.0, 0.7, 0.55))


def plank():
    cube((0, 0, 0), (3.0, 0.55, 0.16), WOOD_PLANK, bevel=0.035)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cone((sx * 1.36, sy * 0.18, 0.085), 0.025, 0.025, 0.02, material('nail', '#5a5560', 0.4, metal=0.6))


def post():
    cube((0, 0, 0.5), (0.2, 0.3, 1.0), WOOD_POST, bevel=0.035)


def slab():
    cube((0, 0, 0), (4.0, 0.8, 0.3), WOOD_TABLE, bevel=0.05)


def basket():
    z0, z1, r0, r1 = 0.0, 0.55, 0.40, 0.55
    cone((0, 0, (z0 + z1) / 2), r0, r1, z1 - z0, WICKER)
    for k in range(5):
        t = (k + 0.5) / 5
        torus((0, 0, z0 + (z1 - z0) * t), r0 + (r1 - r0) * t + 0.01, 0.045, WICKER_DARK if k % 2 else WICKER)
    cone((0, 0, z1 - 0.01), r1 - 0.03, r1 - 0.03, 0.02, HOLLOW)
    torus((0, 0, z1), r1 + 0.005, 0.055, RIM)


def tree():
    cone((0, 0, 0.6), 0.17, 0.11, 1.2, BARK)
    sphere((0, 0, 1.55), 0.72, LEAF1)
    sphere((-0.52, 0.1, 1.25), 0.5, LEAF3)
    sphere((0.52, 0.1, 1.3), 0.55, LEAF3)
    sphere((0.1, -0.25, 1.95), 0.52, LEAF2)


def bush():
    sphere((0, 0, 0.32), 0.38, LEAF3)
    sphere((-0.38, 0, 0.24), 0.28, LEAF1)
    sphere((0.4, 0.02, 0.26), 0.3, LEAF2)


ASSETS = {
    'fruit_body': (260, fruit_body, None),
    'fruit_idle': (260, fruit_idle, None),
    'fruit_scream': (260, fruit_scream, None),
    'fruit_ouch': (260, fruit_ouch, None),
    'grass_fg': (220, grass_fg, None),
    'flower': (220, flower, None),
    'rock': (200, rock, None),
    'rock2': (200, rock2, None),
    'cloud1': (150, cloud1, None),
    'cloud2': (150, cloud2, None),
    'cloud3': (150, cloud3, None),
    'slingshot': (240, slingshot, None),
    'plank': (200, plank, None),
    'post': (200, post, None),
    'slab': (180, slab, None),
    'basket': (260, basket, None),
    'tree': (200, tree, None),
    'bush': (220, bush, None),
}

# ------------------------------------------------------------------ scene: world, lights, camera
sc.render.engine = 'CYCLES'
sc.cycles.device = 'CPU'
sc.cycles.samples = 56
sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGBA'
sc.render.image_settings.color_depth = '8'
sc.view_settings.view_transform = 'Standard'
sc.render.filepath = TMP

world = bpy.data.worlds.new('w')
world.use_nodes = True
bg = world.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (*rgb('#bfdcff'), 1)
bg.inputs['Strength'].default_value = 0.85
sc.world = world


def aim(obj, target=Vector((0, 0, 0))):
    d = target - obj.location
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


sun = bpy.data.lights.new('sun', 'SUN')
sun.energy = 3.4
sun.angle = math.radians(14)
sun.color = (1.0, 0.96, 0.88)
sun_o = bpy.data.objects.new('sun', sun)
sc.collection.objects.link(sun_o)
sun_o.location = (-4, -6, 8)
aim(sun_o)

fill = bpy.data.lights.new('fill', 'AREA')
fill.energy = 90
fill.size = 7
fill.color = (0.78, 0.88, 1.0)
fill_o = bpy.data.objects.new('fill', fill)
sc.collection.objects.link(fill_o)
fill_o.location = (6, -7, 2)
aim(fill_o)

rim = bpy.data.lights.new('rim', 'AREA')
rim.energy = 60
rim.size = 5
rim.color = (1.0, 0.85, 0.7)
rim_o = bpy.data.objects.new('rim', rim)
sc.collection.objects.link(rim_o)
rim_o.location = (3, 6, 6)
aim(rim_o)

cam_d = bpy.data.cameras.new('cam')
cam_d.type = 'ORTHO'
cam = bpy.data.objects.new('cam', cam_d)
sc.collection.objects.link(cam)
sc.camera = cam
cam.rotation_euler = (math.radians(90) - TILT, 0, 0)
DIST = 30.0
BACK = Vector((0, -math.cos(TILT), math.sin(TILT)))   # from the target towards the camera


def world_bbox(objs):
    pts = []
    for o in objs:
        for c in o.bound_box:
            pts.append(o.matrix_world @ Vector(c))
    return pts


def render_asset(name, ppm, builder, hide):
    before = set(bpy.data.objects.keys())
    builder()
    objs = [bpy.data.objects[k] for k in bpy.data.objects.keys() if k not in before]
    sc.render.resolution_percentage = 100
    pts = world_bbox(objs)
    centre = sum(pts, Vector()) / len(pts)
    cam.location = centre + BACK * DIST
    bpy.context.view_layer.update()
    inv = cam.matrix_world.inverted()
    loc = [inv @ p for p in pts]
    minx, maxx = min(p.x for p in loc), max(p.x for p in loc)
    miny, maxy = min(p.y for p in loc), max(p.y for p in loc)
    cx, cy = (minx + maxx) / 2, (miny + maxy) / 2
    cam.location += cam.matrix_world.to_3x3() @ Vector((cx, cy, 0))
    n = int(math.ceil(((max(maxx - minx, maxy - miny)) * ppm + 48) / 16.0) * 16)
    sc.render.resolution_x = sc.render.resolution_y = n
    cam_d.ortho_scale = n / ppm
    bpy.context.view_layer.update()
    from bpy_extras.object_utils import world_to_camera_view
    o2 = world_to_camera_view(sc, cam, Vector((0, 0, 0)))
    ox, oy = o2.x * n, o2.y * n   # origin, in pixels from the bottom-left of the canvas
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(TMP)
    img.colorspace_settings.name = 'Non-Color'
    w, h = img.size
    a = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)
    ys, xs = np.where(a[:, :, 3] > 0.02)
    x0, x1 = max(0, xs.min() - 2), min(w - 1, xs.max() + 2)
    y0, y1 = max(0, ys.min() - 2), min(h - 1, ys.max() + 2)
    crop = a[y0:y1 + 1, x0:x1 + 1].copy()
    ch, cw = crop.shape[:2]
    outimg = bpy.data.images.new(name, cw, ch, alpha=True)
    outimg.colorspace_settings.name = 'Non-Color'
    outimg.alpha_mode = 'STRAIGHT'
    outimg.pixels.foreach_set(crop.ravel())
    path = os.path.join(OUT, name + '.png')
    outimg.filepath_raw = path
    outimg.file_format = 'PNG'
    outimg.save()
    bpy.data.images.remove(img)
    bpy.data.images.remove(outimg)
    info = {'file': name + '.png', 'w': cw, 'h': ch, 'ppm': ppm, 'ax': round(float(ox - x0), 2), 'ay': round(float(ch - (oy - y0)), 2)}
    if PINS:
        info['pins'] = {}
        for k, v in PINS.items():
            q = world_to_camera_view(sc, cam, Vector(v))
            info['pins'][k] = [round(float(q.x * n - x0), 2), round(float(ch - (q.y * n - y0)), 2)]
        PINS.clear()
    for o in objs:
        bpy.data.objects.remove(o, do_unlink=True)
    return info, crop


meta = {}
crops = {}
for name, (ppm, builder, hide) in ASSETS.items():
    if ONLY and name not in ONLY:
        continue
    print('rendering', name)
    meta[name], crops[name] = render_asset(name, ppm, builder, hide)

if not ONLY:
    meta['_meta'] = {'ycomp': round(1.0 / math.cos(TILT), 4), 'tilt_deg': round(math.degrees(TILT), 1)}
    with open(os.path.join(OUT, 'sprites.json'), 'w') as f:
        json.dump(meta, f, indent=1)
if os.path.exists(TMP):
    os.remove(TMP)

# ------------------------------------------------------------------ contact sheet for a quick look
if not ONLY:
    SW, SH = 1700, 560
    sheet = np.zeros((SH, SW, 4), np.float32)
    top, bot = np.array([0.50, 0.78, 0.97]), np.array([1.0, 0.95, 0.80])
    for yy in range(SH):
        t = yy / SH
        sheet[yy, :, :3] = (top * (1 - t) + bot * t)
        sheet[yy, :, 3] = 1
    sheet[SH - 90:, :, :3] = np.array([0.37, 0.68, 0.35])
    cursor = 40
    ground = SH - 90

    def paste(name, x, scale=1.0):
        crop = crops[name]
        m = meta[name]
        ch, cw = crop.shape[:2]
        ax, ay = m['ax'], m['ay']
        y_top = int(ground - (ch - (ch - ay)) - 0)  # origin sits on the ground line
        y0 = int(ground - ay)
        x0 = int(x - ax)
        for yy in range(ch):
            for_row = crop[ch - 1 - yy]   # crop rows are bottom-up
            ty = y0 + yy
            if ty < 0 or ty >= SH:
                continue
            xs0, xs1 = max(0, x0), min(SW, x0 + cw)
            if xs1 <= xs0:
                continue
            src = for_row[xs0 - x0:xs1 - x0]
            al = src[:, 3:4]
            sheet[ty, xs0:xs1, :3] = sheet[ty, xs0:xs1, :3] * (1 - al) + src[:, :3] * al

    def paste_c(name, x, lift):
        # place by centre on a given height above the ground
        m = meta[name]
        ch = crops[name].shape[0]
        global ground
        g = ground
        ground = g - lift
        paste(name, x)
        ground = g

    paste('tree', 120)
    paste('bush', 330)
    paste('rock', 1180)
    paste('basket', 1500)
    paste('flower', 1320)
    paste('grass_fg', 1620)
    paste_c('fruit_body', 560, 330)
    paste_c('fruit_idle', 560, 330)
    paste_c('fruit_body', 900, 330)
    paste_c('fruit_scream', 900, 330)
    out_img = bpy.data.images.new('sheet', SW, SH, alpha=True)
    out_img.colorspace_settings.name = 'Non-Color'
    sheet = np.flipud(sheet)   # image rows are bottom-up
    out_img.pixels.foreach_set(sheet.ravel())
    sp = os.path.join(OUT, '_model_sheet.png')
    out_img.filepath_raw = sp
    out_img.file_format = 'PNG'
    out_img.save()
    print('sheet', sp)
