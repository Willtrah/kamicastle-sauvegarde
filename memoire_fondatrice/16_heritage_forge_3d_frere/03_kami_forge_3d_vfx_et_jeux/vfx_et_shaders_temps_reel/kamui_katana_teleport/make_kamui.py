import bpy, math, random, os
from array import array
from math import sin, cos, pi

PATH = r"C:\Users\jawad\Downloads\Planche VFX de vortex lumineux en noir et blanc.png"
OUT = r"C:\Users\jawad\Documents\Codex\2026-12-02\va\work\Kamui_Blanc_60FPS.glb"
if not os.path.isfile(PATH):
    raise FileNotFoundError(PATH)

source = bpy.data.images.load(PATH, check_existing=True)
w, h = source.size
pixels = array('f', [0]) * (w * h * 4)
source.pixels.foreach_get(pixels)

scene = bpy.data.scenes.new('Kamui Blanc 60 FPS')
bpy.context.window.scene = scene
for old_scene in list(bpy.data.scenes):
    if old_scene != scene:
        bpy.data.scenes.remove(old_scene, do_unlink=True)
scene.render.fps = 60
scene.frame_start = 1
scene.frame_end = 180
scene.render.engine = 'CYCLES'
scene.render.resolution_x = 1080
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.film_transparent = True

# Crops use normalized coordinates measured from the top left of the supplied atlas.
def material(name, box, opacity):
    x0, y0, x1, y1 = box
    a, b, c, d = int(x0 * w), int((1 - y1) * h), int(x1 * w), int((1 - y0) * h)
    data = array('f')
    for y in range(b, d):
        for x in range(a, c):
            i = 4 * (y * w + x)
            v = max(pixels[i:i + 3])
            alpha = max(0, min(1, (v - .035) / .965)) ** 1.25
            edge = min(1, (x - a) / 8, (c - 1 - x) / 8, (y - b) / 8, (d - 1 - y) / 8)
            data.extend((1, 1, 1, alpha * opacity * edge))
    im = bpy.data.images.new(name, c - a, d - b, alpha=True)
    im.pixels.foreach_set(data)
    im.update()
    im.pack()
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    if hasattr(m, 'surface_render_method'):
        m.surface_render_method = 'DITHERED'
    n = m.node_tree.nodes
    l = m.node_tree.links
    n.clear()
    tex = n.new('ShaderNodeTexImage')
    tex.image = im
    p = n.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value = (1, 1, 1, 1)
    p.inputs['Emission Color'].default_value = (1, 1, 1, 1)
    p.inputs['Emission Strength'].default_value = 1
    p.inputs['Roughness'].default_value = 1
    l.new(tex.outputs['Alpha'], p.inputs['Alpha'])
    out = n.new('ShaderNodeOutputMaterial')
    l.new(p.outputs[0], out.inputs[0])
    return m

spiral = material('Spirale blanche', (.005, .12, .216, .535), .8)
inner = material('Spirale fine', (.835, .55, .998, .92), .65)
trail = material('Vent courbe', (.385, .15, .535, .51), .7)
flash = material('Flash', (.19, .56, .325, .89), .85)
objects = []

def plane(name, mat):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [], [(0, 1, 2, 3)])
    mesh.update()
    uv = mesh.uv_layers.new()
    for i, co in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = co
    o = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(o)
    mesh.materials.append(mat)
    objects.append(o)
    return o

def key(o, f, x, y, z, s, angle, stretch=1):
    o.location = (x, y, z)
    o.scale = (max(.00001, s * stretch), max(.00001, s), max(.00001, s))
    o.rotation_euler = (0, 0, angle)
    for p in ('location', 'scale', 'rotation_euler'):
        o.keyframe_insert(data_path=p, frame=f)

def envelope(f):
    t = (f - 1) / 179
    return min(1, t / .15, max(0, (1 - t) / .22))

for j, (mat, size) in enumerate([(spiral, 4.4), (inner, 2.7), (spiral, 1.35)]):
    o = plane('Vortex_%02d' % j, mat)
    for f in range(1, 181):
        t = (f - 1) / 179
        e = envelope(f)
        angle = 2 * pi * (.7 * t + 2.6 * t * t) * (1 + j * .35) + j * 1.7
        key(o, f, 0, 0, -j * .13, size * e * (1 + .035 * sin(t * 24 + j)), angle)

rng = random.Random(23)
for j in range(30):
    o = plane('Aspiration_%02d' % j, trail)
    start = rng.randint(5, 125)
    life = rng.randint(30, 48)
    a = rng.uniform(0, 2 * pi)
    radius = rng.uniform(2.0, 3.4)
    size = rng.uniform(.25, .65)
    key(o, 1, 0, 0, 0, 0, 0)
    for f in range(start, min(180, start + life) + 1):
        t = (f - start) / life
        r = radius * (1 - t) ** 1.4
        theta = a + 2 * pi * (.25 * t + 1.15 * t * t)
        s = size * min(1, t * 8, (1 - t) * 5) * envelope(f)
        key(o, f, r * cos(theta), r * sin(theta), .15 - .8 * t, s, theta + pi / 2, 1.8)
    key(o, min(180, start + life + 1), 0, 0, -.8, 0, 0)
    key(o, 180, 0, 0, -.8, 0, 0)

o = plane('Flash fermeture', flash)
for f, s in [(1, 0), (153, 0), (160, .8), (165, .25), (174, 0), (180, 0)]:
    key(o, f, 0, 0, .3, s, 0)

# Camera for preview; only VFX meshes are exported.
camdata = bpy.data.cameras.new('Camera Kamui')
cam = bpy.data.objects.new('Camera Kamui', camdata)
scene.collection.objects.link(cam)
cam.location = (0, 0, 10)
camdata.type = 'ORTHO'
camdata.ortho_scale = 7
scene.camera = cam
scene.frame_set(70)
for o in objects:
    o.select_set(True)
bpy.context.view_layer.objects.active = objects[0]
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True,
                           export_animations=True, export_animation_mode='SCENE',
                           export_force_sampling=True, export_frame_range=True)
print('GLB exported:', OUT)
