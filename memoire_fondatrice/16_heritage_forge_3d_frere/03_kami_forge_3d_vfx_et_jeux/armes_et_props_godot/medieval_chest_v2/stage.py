"""Shared neutral studio stage for consistent previews (not exported)."""
import bpy
from mathutils import Vector

VIEWS = {
    "front34": ((1.45, -1.85, 1.05), (0, 0, 0.33), 50),
    "rear34": ((-1.5, 1.8, 1.1), (0, 0, 0.33), 50),
    "side": ((-2.3, -0.55, 0.62), (0, 0, 0.33), 50),
    "lock": ((0.30, -0.95, 0.55), (0, -0.28, 0.39), 75),
}


def _coll():
    c = bpy.data.collections.get("STAGE")
    if not c:
        c = bpy.data.collections.new("STAGE")
        bpy.context.scene.collection.children.link(c)
    return c


def setup_stage(scene, samples=64, res=(1280, 1024)):
    c = _coll()
    scene.render.engine = 'CYCLES'
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for dt in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
            try:
                prefs.compute_device_type = dt
                prefs.get_devices()
                gpus = [d for d in prefs.devices if d.type == dt]
                if gpus:
                    for d in gpus:
                        d.use = True
                    scene.cycles.device = 'GPU'
                    print("STAGE: using", dt)
                    break
            except Exception:
                pass
    except Exception:
        pass
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.render.film_transparent = False
    try:
        scene.view_settings.view_transform = 'AgX'
        scene.view_settings.look = 'None'
    except Exception:
        pass
    world = bpy.data.worlds.new("STAGE_World")
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (0.25, 0.25, 0.25, 1)
    bg.inputs[1].default_value = 0.9
    scene.world = world

    me = bpy.data.meshes.new("STAGE_Floor")
    s = 15
    me.from_pydata([(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [], [(0, 1, 2, 3)])
    fl = bpy.data.objects.new("STAGE_Floor", me)
    c.objects.link(fl)
    m = bpy.data.materials.new("STAGE_FloorMat")
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (0.07, 0.07, 0.07, 1)
    p.inputs["Roughness"].default_value = 0.7
    me.materials.append(m)

    def area(name, loc, energy, size, color=(1, 1, 1)):
        ld = bpy.data.lights.new(name, 'AREA')
        ld.energy = energy
        ld.size = size
        ld.color = color
        o = bpy.data.objects.new(name, ld)
        o.location = loc
        c.objects.link(o)
        d = Vector((0, 0, 0.3)) - Vector(loc)
        o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    area("STAGE_Key", (2.4, -2.6, 3.0), 900, 2.5, (1.0, 0.97, 0.92))
    area("STAGE_Fill", (-3.0, -1.8, 1.4), 260, 3.0, (0.92, 0.96, 1.0))
    area("STAGE_Rim", (-0.8, 3.4, 2.6), 300, 2.0)

    cd = bpy.data.cameras.new("STAGE_Cam")
    cam = bpy.data.objects.new("STAGE_Cam", cd)
    c.objects.link(cam)
    scene.camera = cam
    return cam


def render_view(scene, cam, view, path):
    loc, tgt, lens = VIEWS[view]
    cam.location = loc
    cam.data.lens = lens
    d = Vector(tgt) - Vector(loc)
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("RENDERED", path)


def clay_material():
    m = bpy.data.materials.get("STAGE_Clay") or bpy.data.materials.new("STAGE_Clay")
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (0.5, 0.5, 0.5, 1)
    p.inputs["Roughness"].default_value = 0.95
    return m



