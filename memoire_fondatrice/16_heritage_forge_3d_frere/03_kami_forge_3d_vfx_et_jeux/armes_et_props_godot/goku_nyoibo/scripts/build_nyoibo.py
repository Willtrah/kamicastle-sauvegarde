import bpy
import bmesh
import math
import os
import json
from mathutils import Vector, Euler, Matrix

# ==============================================================================
# GOKU NYOIBO (POWER POLE) - AAA ANIME GAME ASSET GENERATOR
# ==============================================================================
OUTPUT_DIR = r"c:\Users\jawad\Documents\3D\assets\props\goku_nyoibo"
TEX_DIR = os.path.join(OUTPUT_DIR, "textures")
RENDER_DIR = os.path.join(OUTPUT_DIR, "renders")
os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(TEX_DIR, exist_ok=True)
os.makedirs(RENDER_DIR, exist_ok=True)

# Dimensions (meters, Dragon Ball anime proportions)
POLE_LENGTH = 1.45          # 145 cm resting length
POLE_RADIUS = 0.016         # 3.2 cm diameter
CAP_HEIGHT = 0.014          # Subtle rounded end cap height
SCABBARD_LENGTH = 1.15      # Scabbard covers ~80% of resting pole
SCABBARD_RADIUS = 0.022     # Slightly wider than pole

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def get_or_create_collection(name, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col

def link_to_collection(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)

def set_smooth_shading(obj):
    if obj.type != 'MESH':
        return
    for poly in obj.data.polygons:
        poly.use_smooth = True

# ==============================================================================
# 1. MATERIALS & TEXTURES (ANIME AAA CEL-SHADED + GLB PBR COMPATIBLE)
# ==============================================================================
def create_nyoibo_material():
    mat = bpy.data.materials.new(name="M_Nyoibo_Lacquer_Red")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (600, 0)

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (250, 0)
    # Intense Dragon Ball crimson/vermilion red
    bsdf.inputs["Base Color"].default_value = (0.72, 0.022, 0.022, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.05
    bsdf.inputs["Roughness"].default_value = 0.28
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.45
        bsdf.inputs["Coat Roughness"].default_value = 0.15
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.55

    # Subtle procedural lacquer micro-variation (no cheap plastic look)
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    tex_coord.location = (-600, 0)

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.location = (-350, 100)
    noise.inputs["Scale"].default_value = 45.0
    noise.inputs["Detail"].default_value = 4.0
    noise.inputs["Roughness"].default_value = 0.55

    ramp_col = nt.nodes.new("ShaderNodeValToRGB")
    ramp_col.location = (-80, 180)
    ramp_col.color_ramp.elements[0].position = 0.3
    ramp_col.color_ramp.elements[0].color = (0.64, 0.018, 0.018, 1.0)
    ramp_col.color_ramp.elements[1].position = 0.75
    ramp_col.color_ramp.elements[1].color = (0.78, 0.028, 0.024, 1.0)

    ramp_rough = nt.nodes.new("ShaderNodeValToRGB")
    ramp_rough.location = (-80, -40)
    ramp_rough.color_ramp.elements[0].position = 0.25
    ramp_rough.color_ramp.elements[0].color = (0.24, 0.24, 0.24, 1.0)
    ramp_rough.color_ramp.elements[1].position = 0.8
    ramp_rough.color_ramp.elements[1].color = (0.34, 0.34, 0.34, 1.0)

    nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp_col.inputs["Fac"])
    nt.links.new(noise.outputs["Fac"], ramp_rough.inputs["Fac"])
    nt.links.new(ramp_col.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(ramp_rough.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    return mat

def create_scabbard_material():
    mat = bpy.data.materials.new(name="M_Nyoibo_Scabbard")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (400, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (100, 0)
    # Classic dark crimson-brown leather/lacquer scabbard
    bsdf.inputs["Base Color"].default_value = (0.22, 0.035, 0.03, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.48
    bsdf.inputs["Metallic"].default_value = 0.02
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat

def create_strap_material():
    mat = bpy.data.materials.new(name="M_Nyoibo_Strap_Cord")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (400, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (100, 0)
    # Classic cream/off-white woven cord
    bsdf.inputs["Base Color"].default_value = (0.78, 0.71, 0.58, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.78
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat

def create_vfx_material(name, color, strength=5.0, alpha=0.85):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    mat.blend_method = 'BLEND' if hasattr(mat, 'blend_method') else 'OPAQUE'
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (400, 0)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (100, 0)
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = strength
    if "Alpha" in bsdf.inputs:
        bsdf.inputs["Alpha"].default_value = alpha
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat

# ==============================================================================
# 2. GEOMETRY: NYOIBO POLE (CLEAN TOPOLOGY, SUBTLE CHAMFERED ENDS, UVs)
# ==============================================================================
def build_nyoibo_mesh(col, mat):
    bm = bmesh.new()
    segs = 32
    half_len = POLE_LENGTH / 2.0
    shaft_half = half_len - CAP_HEIGHT

    # Create rings along Z: bottom cap -> shaft -> top cap
    # Bottom cap (rounded/chamfered dome)
    z_levels = [
        (-half_len, 0.0001),
        (-half_len + 0.002, POLE_RADIUS * 0.55),
        (-half_len + 0.006, POLE_RADIUS * 0.88),
        (-shaft_half, POLE_RADIUS),
        (-shaft_half * 0.5, POLE_RADIUS),
        (0.0, POLE_RADIUS),
        (shaft_half * 0.5, POLE_RADIUS),
        (shaft_half, POLE_RADIUS),
        (half_len - 0.006, POLE_RADIUS * 0.88),
        (half_len - 0.002, POLE_RADIUS * 0.55),
        (half_len, 0.0001),
    ]

    rings = []
    for z, r in z_levels:
        ring = []
        for i in range(segs):
            ang = (2.0 * math.pi * i) / segs
            v = bm.verts.new((r * math.cos(ang), r * math.sin(ang), z))
            ring.append(v)
        rings.append(ring)

    bm.verts.ensure_lookup_table()

    # Bridge rings
    for r_idx in range(len(rings) - 1):
        r1 = rings[r_idx]
        r2 = rings[r_idx + 1]
        for i in range(segs):
            ni = (i + 1) % segs
            bm.faces.new((r1[i], r1[ni], r2[ni], r2[i]))

    # Cap tiny pole tips
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Goku_Nyoibo_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("Goku_Nyoibo", mesh)
    link_to_collection(obj, col)
    obj.data.materials.append(mat)
    set_smooth_shading(obj)

    # Clean cylindrical UV projection
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.cylinder_project(direction='ALIGN_TO_OBJECT', radius=POLE_RADIUS, correct_aspect=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)

    return obj

# ==============================================================================
# 3. RIGGING: NON-UNIFORM MAGICAL EXTENSION ARMATURE
# ==============================================================================
def rig_nyoibo(pole_obj, col):
    arm_data = bpy.data.armatures.new("Nyoibo_Armature")
    arm_obj = bpy.data.objects.new("Nyoibo_Rig", arm_data)
    link_to_collection(arm_obj, col)

    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')

    eb = arm_data.edit_bones
    # Root / Hand Grip
    b_root = eb.new("Root_Grip")
    b_root.head = (0, 0, 0)
    b_root.tail = (0, 0, 0.15)

    # Bottom Tip Bone (controls -Z extension)
    b_bot = eb.new("Tip_Bottom")
    b_bot.head = (0, 0, -POLE_LENGTH / 2.0)
    b_bot.tail = (0, 0, -POLE_LENGTH / 2.0 - 0.12)
    b_bot.parent = b_root

    # Top Tip Bone (controls +Z extension)
    b_top = eb.new("Tip_Top")
    b_top.head = (0, 0, POLE_LENGTH / 2.0)
    b_top.tail = (0, 0, POLE_LENGTH / 2.0 + 0.12)
    b_top.parent = b_root

    bpy.ops.object.mode_set(mode='OBJECT')
    arm_obj.select_set(False)

    # Parent pole to armature
    pole_obj.parent = arm_obj
    mod = pole_obj.modifiers.new(name="Armature", type='ARMATURE')
    mod.object = arm_obj

    # Vertex groups for clean non-uniform extension (preserves diameter & cap proportions!)
    vg_bot = pole_obj.vertex_groups.new(name="Tip_Bottom")
    vg_top = pole_obj.vertex_groups.new(name="Tip_Top")
    vg_root = pole_obj.vertex_groups.new(name="Root_Grip")

    for v in pole_obj.data.vertices:
        z = v.co.z
        if z < -0.05:
            vg_bot.add([v.index], 1.0, 'REPLACE')
        elif z > 0.05:
            vg_top.add([v.index], 1.0, 'REPLACE')
        else:
            vg_root.add([v.index], 1.0, 'REPLACE')

    # Add Socket Empties for game engine attachment
    sockets = {
        "Socket_Hand_Grip": (0, 0, 0),
        "Socket_Tip_Top": (0, 0, POLE_LENGTH / 2.0),
        "Socket_Tip_Bottom": (0, 0, -POLE_LENGTH / 2.0),
        "Socket_Back_Mount": (0, 0.04, 0.1),
    }
    for s_name, loc in sockets.items():
        emp = bpy.data.objects.new(s_name, None)
        emp.empty_display_type = 'PLAIN_AXES'
        emp.empty_display_size = 0.05
        emp.location = loc
        link_to_collection(emp, col)
        if s_name == "Socket_Tip_Top":
            emp.parent = arm_obj
            emp.parent_type = 'BONE'
            emp.parent_bone = "Tip_Top"
        elif s_name == "Socket_Tip_Bottom":
            emp.parent = arm_obj
            emp.parent_type = 'BONE'
            emp.parent_bone = "Tip_Bottom"
        else:
            emp.parent = arm_obj

    return arm_obj

# ==============================================================================
# 4. SCABBARD & DORSAL STRAP
# ==============================================================================
def build_scabbard(col, mat_scab, mat_strap):
    # Scabbard tube (open top, closed rounded bottom)
    bm = bmesh.new()
    segs = 32
    bot_z = -POLE_LENGTH / 2.0 - 0.02
    top_z = bot_z + SCABBARD_LENGTH

    z_rings = [
        (bot_z, 0.0001),
        (bot_z + 0.015, SCABBARD_RADIUS * 0.85),
        (bot_z + 0.04, SCABBARD_RADIUS),
        (top_z - 0.02, SCABBARD_RADIUS),
        (top_z, SCABBARD_RADIUS * 1.12),       # Subtle rimmed lip
        (top_z + 0.005, SCABBARD_RADIUS * 1.12),
        (top_z + 0.005, SCABBARD_RADIUS * 0.88), # Inner lip
        (top_z - 0.05, SCABBARD_RADIUS * 0.88),
    ]
    rings = []
    for z, r in z_rings:
        ring = []
        for i in range(segs):
            ang = (2.0 * math.pi * i) / segs
            ring.append(bm.verts.new((r * math.cos(ang), r * math.sin(ang), z)))
        rings.append(ring)

    for idx in range(len(rings) - 1):
        r1, r2 = rings[idx], rings[idx + 1]
        for i in range(segs):
            ni = (i + 1) % segs
            bm.faces.new((r1[i], r1[ni], r2[ni], r2[i]))
    bm.faces.new(list(reversed(rings[0])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new("Goku_Nyoibo_Scabbard_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    scab_obj = bpy.data.objects.new("Goku_Nyoibo_Scabbard", mesh)
    link_to_collection(scab_obj, col)
    scab_obj.data.materials.append(mat_scab)
    set_smooth_shading(scab_obj)

    # Dorsal strap / cord (smooth Bezier curve wrapped around scabbard)
    curve_data = bpy.data.curves.new("Dorsal_Strap_Curve", type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.bevel_depth = 0.006
    curve_data.bevel_resolution = 4

    spline = curve_data.splines.new('NURBS')
    pts = [
        (0.0, SCABBARD_RADIUS + 0.004, top_z - 0.15, 1.0),
        (0.08, 0.12, top_z - 0.05, 1.0),
        (0.14, 0.22, 0.05, 1.0),
        (0.06, 0.14, bot_z + 0.25, 1.0),
        (0.0, SCABBARD_RADIUS + 0.004, bot_z + 0.20, 1.0),
    ]
    spline.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        spline.points[i].co = p
    spline.use_endpoint_u = True

    strap_obj = bpy.data.objects.new("Nyoibo_Dorsal_Strap", curve_data)
    link_to_collection(strap_obj, col)
    strap_obj.data.materials.append(mat_strap)

    return scab_obj, strap_obj

# ==============================================================================
# 5. AAA ANIME VFX (TOGGLEABLE COLLECTION)
# ==============================================================================
def build_vfx(col):
    mat_trail_red = create_vfx_material("M_VFX_Trail_Red", (0.95, 0.08, 0.05), strength=8.0, alpha=0.75)
    mat_trail_white = create_vfx_material("M_VFX_Trail_White", (1.0, 0.95, 0.9), strength=12.0, alpha=0.85)
    mat_shock = create_vfx_material("M_VFX_Shockwave", (1.0, 0.85, 0.5), strength=10.0, alpha=0.65)

    # 1. Motion Trail Arc (Red)
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.85, minor_radius=0.015,
        major_segments=48, minor_segments=8,
        location=(0, 0, 0)
    )
    trail_red = bpy.context.active_object
    trail_red.name = "VFX_Motion_Trail_Red"
    trail_red.scale = (1.0, 1.0, 0.25)
    trail_red.data.materials.append(mat_trail_red)
    link_to_collection(trail_red, col)
    set_smooth_shading(trail_red)

    # 2. Motion Trail Core (White)
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.88, minor_radius=0.006,
        major_segments=48, minor_segments=8,
        location=(0, 0, 0)
    )
    trail_white = bpy.context.active_object
    trail_white.name = "VFX_Motion_Trail_White"
    trail_white.scale = (1.0, 1.0, 0.15)
    trail_white.data.materials.append(mat_trail_white)
    link_to_collection(trail_white, col)
    set_smooth_shading(trail_white)

    # 3. Impact Shockwave Ring
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.35, minor_radius=0.018,
        major_segments=32, minor_segments=8,
        location=(0, 0, POLE_LENGTH / 2.0 + 0.5)
    )
    shock = bpy.context.active_object
    shock.name = "VFX_Impact_Shockwave"
    shock.data.materials.append(mat_shock)
    link_to_collection(shock, col)
    set_smooth_shading(shock)

    # 4. Anime Speed Lines (6 sharp cones around pole)
    for i in range(6):
        ang = (2.0 * math.pi * i) / 6.0
        r = 0.14
        bpy.ops.mesh.primitive_cone_add(
            vertices=6, radius1=0.008, radius2=0.0005, depth=0.9,
            location=(r * math.cos(ang), r * math.sin(ang), 0.2)
        )
        line = bpy.context.active_object
        line.name = f"VFX_SpeedLine_{i+1:02d}"
        line.data.materials.append(mat_trail_white)
        link_to_collection(line, col)

    # Hide VFX by default for clean base renders
    col.hide_render = True
    col.hide_viewport = True

# ==============================================================================
# 6. ANIMATIONS (10 COMBAT & EXTENSION ACTIONS)
# ==============================================================================
def create_animations(arm_obj):
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.animation_data_create()

    def make_action(name, keyframes):
        act = bpy.data.actions.new(name=name)
        arm_obj.animation_data.action = act
        for frame, bone_transforms in keyframes.items():
            bpy.context.scene.frame_set(frame)
            for b_name, (loc, rot_deg) in bone_transforms.items():
                pb = arm_obj.pose.bones[b_name]
                pb.location = loc
                pb.rotation_mode = 'XYZ'
                pb.rotation_euler = tuple(math.radians(a) for a in rot_deg)
                pb.keyframe_insert(data_path="location", frame=frame)
                pb.keyframe_insert(data_path="rotation_euler", frame=frame)
        # Reset pose
        for pb in arm_obj.pose.bones:
            pb.location = (0, 0, 0)
            pb.rotation_euler = (0, 0, 0)
        return act

    # 1. Idle
    make_action("01_Idle", {
        1:  {"Root_Grip": ((0, 0, 0), (0, 0, 0))},
        30: {"Root_Grip": ((0, 0, 0.01), (1, 0, 0))},
        60: {"Root_Grip": ((0, 0, 0), (0, 0, 0))},
    })
    # 2. Draw from back
    make_action("02_Draw_From_Back", {
        1:  {"Root_Grip": ((0, 0.15, 0.2), (-35, 0, 25))},
        15: {"Root_Grip": ((0.1, 0.05, 0.35), (15, 20, 0))},
        25: {"Root_Grip": ((0, 0, 0), (0, 0, 0))},
    })
    # 3. Fast Spin
    make_action("03_Fast_Spin", {
        1:  {"Root_Grip": ((0, 0, 0), (0, 0, 0))},
        10: {"Root_Grip": ((0, 0, 0), (180, 0, 0))},
        20: {"Root_Grip": ((0, 0, 0), (360, 0, 0))},
    })
    # 4. Magic Extend (+3.0m top, +1.0m bottom along bone local +Y)
    make_action("04_Magic_Extend", {
        1:  {"Tip_Top": ((0, 0, 0), (0, 0, 0)), "Tip_Bottom": ((0, 0, 0), (0, 0, 0))},
        18: {"Tip_Top": ((0, 3.0, 0), (0, 0, 0)), "Tip_Bottom": ((0, 1.0, 0), (0, 0, 0))},
    })
    # 5. Magic Retract
    make_action("05_Magic_Retract", {
        1:  {"Tip_Top": ((0, 3.0, 0), (0, 0, 0)), "Tip_Bottom": ((0, 1.0, 0), (0, 0, 0))},
        15: {"Tip_Top": ((0, 0, 0), (0, 0, 0)), "Tip_Bottom": ((0, 0, 0), (0, 0, 0))},
    })
    # 6. Attack Horizontal
    make_action("06_Attack_Horizontal", {
        1:  {"Root_Grip": ((0, 0, 0), (90, 0, -60))},
        8:  {"Root_Grip": ((0, -0.2, 0), (90, 0, 75))},
        20: {"Root_Grip": ((0, 0, 0), (0, 0, 0))},
    })
    # 7. Attack Vertical
    make_action("07_Attack_Vertical", {
        1:  {"Root_Grip": ((0, 0, 0.1), (-45, 0, 0))},
        9:  {"Root_Grip": ((0, -0.15, -0.1), (85, 0, 0))},
        22: {"Root_Grip": ((0, 0, 0), (0, 0, 0))},
    })
    # 8. Attack Extend
    make_action("08_Attack_Extend", {
        1:  {"Root_Grip": ((0, 0, 0), (90, 0, 0)), "Tip_Top": ((0, 0, 0), (0, 0, 0))},
        10: {"Root_Grip": ((0, -0.3, 0), (90, 0, 0)), "Tip_Top": ((0, 4.5, 0), (0, 0, 0))},
        24: {"Root_Grip": ((0, 0, 0), (0, 0, 0)), "Tip_Top": ((0, 0, 0), (0, 0, 0))},
    })
    # 9. Defensive Spin
    make_action("09_Defensive_Spin", {
        1:  {"Root_Grip": ((0, -0.25, 0), (0, 0, 0))},
        12: {"Root_Grip": ((0, -0.25, 0), (0, 360, 0))},
        24: {"Root_Grip": ((0, -0.25, 0), (0, 720, 0))},
    })
    # 10. Sheathe to Back
    make_action("10_Sheathe_To_Back", {
        1:  {"Root_Grip": ((0, 0, 0), (0, 0, 0))},
        15: {"Root_Grip": ((0.1, 0.05, 0.35), (15, 20, 0))},
        28: {"Root_Grip": ((0, 0.15, 0.2), (-35, 0, 25))},
    })

    # Set default Idle action
    arm_obj.animation_data.action = bpy.data.actions["01_Idle"]

# ==============================================================================
# 7. STUDIO LIGHTING & 7 QUALITY-GATE RENDERS
# ==============================================================================
def setup_studio(col):
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items else 'BLENDER_EEVEE'
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.image_settings.file_format = 'PNG'

    # Dark anime studio background
    world = bpy.data.worlds.new("Studio_World")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.04, 0.045, 0.06, 1.0)
        bg.inputs[1].default_value = 1.0

    # Key, Fill, Rim Lights
    lights = [
        ("Key_Light", 'AREA', (2.0, -2.5, 2.2), (55, 0, 38), 180.0, (1.0, 0.96, 0.9)),
        ("Fill_Light", 'AREA', (-2.2, -1.8, 1.0), (70, 0, -48), 75.0, (0.7, 0.82, 1.0)),
        ("Rim_Light", 'AREA', (0.0, 2.5, 1.8), (-60, 0, 180), 220.0, (1.0, 0.85, 0.7)),
    ]
    for name, ltype, loc, rot, energy, col_rgb in lights:
        ld = bpy.data.lights.new(name=name, type=ltype)
        ld.energy = energy
        ld.color = col_rgb
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        lo.rotation_euler = tuple(math.radians(a) for a in rot)
        link_to_collection(lo, col)

    cam_data = bpy.data.cameras.new("Render_Cam")
    cam_obj = bpy.data.objects.new("Render_Cam", cam_data)
    link_to_collection(cam_obj, col)
    scene.camera = cam_obj
    return cam_obj

def point_camera(cam_obj, loc, target=(0, 0, 0)):
    cam_obj.location = loc
    direction = Vector(target) - Vector(loc)
    rot_quat = direction.to_track_quat('-Z', 'Y')
    cam_obj.rotation_euler = rot_quat.to_euler()

def render_all_gates(cam_obj, arm_obj, scab_obj, strap_obj, vfx_col):
    scene = bpy.context.scene

    # 1. Full Pole
    scab_obj.hide_render = True
    strap_obj.hide_render = True
    vfx_col.hide_render = True
    point_camera(cam_obj, (1.85, -1.85, 0.2), (0, 0, 0))
    scene.render.filepath = os.path.join(RENDER_DIR, "01_Full_Pole.png")
    bpy.ops.render.render(write_still=True)

    # 2. Closeup on Ends
    point_camera(cam_obj, (0.14, -0.14, POLE_LENGTH / 2.0 + 0.04), (0, 0, POLE_LENGTH / 2.0 - 0.01))
    scene.render.filepath = os.path.join(RENDER_DIR, "02_Ends_Closeup.png")
    bpy.ops.render.render(write_still=True)

    # 3. Pole with Scabbard & Strap
    scab_obj.hide_render = False
    strap_obj.hide_render = False
    point_camera(cam_obj, (1.95, -1.95, 0.25), (0, 0.05, 0))
    scene.render.filepath = os.path.join(RENDER_DIR, "03_Pole_With_Scabbard.png")
    bpy.ops.render.render(write_still=True)

    # 4. Equipped Pose (angled combat stance)
    scab_obj.hide_render = True
    strap_obj.hide_render = True
    arm_obj.pose.bones["Root_Grip"].rotation_mode = 'XYZ'
    arm_obj.pose.bones["Root_Grip"].rotation_euler = (math.radians(55), math.radians(15), math.radians(-20))
    point_camera(cam_obj, (1.5, -1.5, 0.4), (0, 0, 0))
    scene.render.filepath = os.path.join(RENDER_DIR, "04_Equipped_Pose.png")
    bpy.ops.render.render(write_still=True)

    # 5. Extended Version (+3.5m along bone local +Y)
    arm_obj.pose.bones["Root_Grip"].rotation_euler = (math.radians(75), 0, 0)
    arm_obj.pose.bones["Tip_Top"].location = (0, 3.5, 0)
    point_camera(cam_obj, (3.2, -3.2, 0.9), (0, -1.4, 0.3))
    scene.render.filepath = os.path.join(RENDER_DIR, "05_Extended_Pole.png")
    bpy.ops.render.render(write_still=True)

    # 6. Speed / VFX Version
    arm_obj.pose.bones["Tip_Top"].location = (0, 1.2, 0)
    arm_obj.pose.bones["Root_Grip"].rotation_euler = (math.radians(65), 0, math.radians(20))
    vfx_col.hide_render = False
    point_camera(cam_obj, (1.9, -1.9, 0.6), (0, 0, 0.1))
    scene.render.filepath = os.path.join(RENDER_DIR, "06_Speed_VFX.png")
    bpy.ops.render.render(write_still=True)

    # 7. Cinematic Hero Presentation
    vfx_col.hide_render = True
    scab_obj.hide_render = False
    strap_obj.hide_render = False
    arm_obj.pose.bones["Tip_Top"].location = (0, 0, 0)
    arm_obj.pose.bones["Root_Grip"].rotation_euler = (0, 0, 0)
    point_camera(cam_obj, (0.95, -1.15, 0.55), (0, 0, 0.1))
    scene.render.filepath = os.path.join(RENDER_DIR, "07_Cinematic_Hero.png")
    bpy.ops.render.render(write_still=True)

# ==============================================================================
# 8. EXPORT BLEND & GLBS
# ==============================================================================
def export_assets(arm_obj, pole_obj, scab_obj, strap_obj):
    # Save master .blend
    blend_path = os.path.join(OUTPUT_DIR, "Goku_Nyoibo.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)

    # Export Goku_Nyoibo.glb (Rig + Pole + Sockets + Animations)
    bpy.ops.object.select_all(action='DESELECT')
    arm_obj.select_set(True)
    pole_obj.select_set(True)
    for obj in bpy.data.objects:
        if obj.name.startswith("Socket_"):
            obj.select_set(True)

    glb_pole_path = os.path.join(OUTPUT_DIR, "Goku_Nyoibo.glb")
    bpy.ops.export_scene.gltf(
        filepath=glb_pole_path,
        use_selection=True,
        export_format='GLB',
        export_animations=True,
        export_nla_strips=True,
        export_apply=False
    )

    # Export Goku_Nyoibo_Scabbard.glb
    bpy.ops.object.select_all(action='DESELECT')
    scab_obj.select_set(True)
    strap_obj.select_set(True)
    glb_scab_path = os.path.join(OUTPUT_DIR, "Goku_Nyoibo_Scabbard.glb")
    bpy.ops.export_scene.gltf(
        filepath=glb_scab_path,
        use_selection=True,
        export_format='GLB',
        export_apply=True
    )

def main():
    clear_scene()
    col_asset = get_or_create_collection("Goku_Nyoibo_Asset")
    col_scab = get_or_create_collection("Goku_Nyoibo_Scabbard")
    col_vfx = get_or_create_collection("VFX")
    col_studio = get_or_create_collection("Studio_Review")

    mat_pole = create_nyoibo_material()
    mat_scab = create_scabbard_material()
    mat_strap = create_strap_material()

    pole_obj = build_nyoibo_mesh(col_asset, mat_pole)
    arm_obj = rig_nyoibo(pole_obj, col_asset)
    scab_obj, strap_obj = build_scabbard(col_scab, mat_scab, mat_strap)
    build_vfx(col_vfx)
    create_animations(arm_obj)

    cam_obj = setup_studio(col_studio)
    render_all_gates(cam_obj, arm_obj, scab_obj, strap_obj, col_vfx)
    export_assets(arm_obj, pole_obj, scab_obj, strap_obj)
    print("NYOIBO_BUILD_COMPLETE")

if __name__ == "__main__":
    main()
