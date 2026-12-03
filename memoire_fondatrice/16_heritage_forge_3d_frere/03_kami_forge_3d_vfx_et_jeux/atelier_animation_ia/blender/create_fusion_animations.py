import bpy
import bmesh
import math
import os
from mathutils import Euler, Vector

OBJ_PATH = r"C:\Users\jawad\Downloads\R6 model.obj"
OUT_DIR = r"c:\Users\jawad\Documents\3D\AnimeMovement"
PREVIEW_DIR = r"C:\Users\jawad\.gemini\antigravity\brain\508e9a8c-ef54-4dda-a6a8-2de875c77414\scratch"
LUA_OUT_PATH = os.path.join(PREVIEW_DIR, "fusion_keyframes.lua")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(PREVIEW_DIR, exist_ok=True)


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lerp(a, b, t):
    return a + (b - a) * t


def ease_smooth(t):
    t = clamp(t)
    return t * t * (3.0 - 2.0 * t)


def ease_snap(t):
    t = clamp(t)
    return 1.0 - (1.0 - t) ** 4


def ease_coil(t):
    t = clamp(t)
    return 4 * t * t * t if t < 0.5 else 1 - ((-2 * t + 2) ** 3) / 2


def sample_curve(points, frame):
    if frame <= points[0][0]:
        return points[0][1]
    if frame >= points[-1][0]:
        return points[-1][1]
    for i in range(len(points) - 1):
        p0, p1 = points[i], points[i + 1]
        f0, v0 = p0[0], p0[1]
        f1, v1 = p1[0], p1[1]
        ease_fn = p1[2] if len(p1) > 2 else ease_smooth
        if f0 <= frame <= f1:
            u = ease_fn((frame - f0) / max(1e-6, (f1 - f0)))
            return tuple(lerp(a, b, u) for a, b in zip(v0, v1))
    return points[-1][1]


def build_clean_r6_character(name_prefix="R6", color=None):
    bpy.ops.wm.obj_import(filepath=OBJ_PATH)
    scene = bpy.context.scene
    scene.render.fps = 60

    meshes = [o for o in bpy.context.selected_objects if o.type == "MESH"]
    mesh_obj = meshes[0]
    mesh_obj.name = f"{name_prefix}_Mesh"

    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = mesh_obj
    mesh_obj.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    for v in mesh_obj.data.vertices:
        x = v.co.x - 53.0674
        y = v.co.y + 27.697
        z = v.co.z - 10.1788
        v.co.x = -x
        v.co.y = -y
        v.co.z = z
    mesh_obj.data.update()

    if color is not None:
        mat = bpy.data.materials.new(name=f"{name_prefix}_Mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Base Color"].default_value = (*color, 1.0)
            bsdf.inputs["Roughness"].default_value = 0.55
        mesh_obj.data.materials.clear()
        mesh_obj.data.materials.append(mat)
    elif mesh_obj.data.materials:
        mat = mesh_obj.data.materials[0]
        if mat.use_nodes:
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if bsdf:
                for link in list(mat.node_tree.links):
                    if link.to_socket == bsdf.inputs.get("Alpha"):
                        mat.node_tree.links.remove(link)
                bsdf.inputs["Alpha"].default_value = 1.0
                bsdf.inputs["Roughness"].default_value = 0.65

    bm = bmesh.new()
    bm.from_mesh(mesh_obj.data)
    bm.verts.ensure_lookup_table()
    visited = set()
    islands = []
    for v in bm.verts:
        if v.index in visited:
            continue
        stack = [v]
        comp = []
        while stack:
            cur = stack.pop()
            if cur.index in visited:
                continue
            visited.add(cur.index)
            comp.append(cur.index)
            for e in cur.link_edges:
                ov = e.other_vert(cur)
                if ov.index not in visited:
                    stack.append(ov)
        islands.append(comp)

    part_names = ["Head", "Torso", "Left Arm", "Right Arm", "Left Leg", "Right Leg"]
    vgroups = {name: mesh_obj.vertex_groups.new(name=name) for name in part_names}

    def island_center(comp):
        n = len(comp)
        return Vector((
            sum(bm.verts[i].co.x for i in comp) / n,
            sum(bm.verts[i].co.y for i in comp) / n,
            sum(bm.verts[i].co.z for i in comp) / n,
        ))

    main_blocks, small_islands = [], []
    for comp in islands:
        c = island_center(comp)
        zs = [bm.verts[i].co.z for i in comp]
        if len(comp) >= 20 and (max(zs) - min(zs)) > 0.3:
            if c.z > 4.02:
                target = "Head"
            elif abs(c.x) > 1.02:
                target = "Left Arm" if c.x > 0 else "Right Arm"
            elif c.z < 2.02:
                target = "Left Leg" if c.x >= 0 else "Right Leg"
            else:
                target = "Torso"
            main_blocks.append((target, c, comp))
        else:
            small_islands.append((c, comp))

    for target, c, comp in main_blocks:
        vgroups[target].add(comp, 1.0, 'REPLACE')
    for c, comp in small_islands:
        if c.z > 4.02:
            target = "Head"
        else:
            body_blocks = [(t, mc) for (t, mc, _) in main_blocks if t != "Head"]
            target = min(body_blocks, key=lambda item: (item[1] - c).length)[0]
        vgroups[target].add(comp, 1.0, 'REPLACE')
    bm.free()

    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = f"{name_prefix}_Rig"
    arm = arm_obj.data
    arm.name = f"{name_prefix}_Armature"
    for b in list(arm.edit_bones):
        arm.edit_bones.remove(b)

    def add_bone(name, head, tail, parent=None):
        b = arm.edit_bones.new(name)
        b.head = Vector(head)
        b.tail = Vector(tail)
        b.roll = 0.0
        if parent:
            b.parent = parent
        return b

    root = add_bone("HumanoidRootPart", (0, 0, 2.5), (0, 0, 3.5))
    torso = add_bone("Torso", (0, 0, 2.05), (0, 0, 4.0), root)
    add_bone("Head", (0, 0, 4.05), (0, 0, 5.15), torso)
    add_bone("Left Arm", (1.5, 0, 3.72), (1.5, 0, 4.42), torso)
    add_bone("Right Arm", (-1.5, 0, 3.72), (-1.5, 0, 4.42), torso)
    add_bone("Left Leg", (0.5, 0, 2.0), (0.5, 0, 2.7), root)
    add_bone("Right Leg", (-0.5, 0, 2.0), (-0.5, 0, 2.7), root)
    bpy.ops.object.mode_set(mode='OBJECT')

    mesh_obj.parent = arm_obj
    mod = mesh_obj.modifiers.new(name="Armature", type='ARMATURE')
    mod.object = arm_obj
    mod.use_vertex_groups = True

    return scene, arm_obj, mesh_obj


LIMB_BONES = {"Left Arm", "Right Arm", "Left Leg", "Right Leg"}


def reset_pose_bones(arm_obj):
    for pb in arm_obj.pose.bones:
        pb.location = (0.0, 0.0, 0.0)
        pb.rotation_mode = 'XYZ'
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.scale = (1.0, 1.0, 1.0)


def bake_action(arm_obj, name, frame_end, eval_fn, step=2):
    reset_pose_bones(arm_obj)
    action = bpy.data.actions.new(name=name)
    action.use_fake_user = True
    if not arm_obj.animation_data:
        arm_obj.animation_data_create()
    arm_obj.animation_data.action = action

    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = frame_end

    frames = list(range(1, frame_end + 1, step))
    if frames[-1] != frame_end:
        frames.append(frame_end)

    sampled_for_lua = []
    for f in frames:
        scene.frame_set(f)
        poses = eval_fn(f, frame_end)
        t_sec = round((f - 1) / 60.0, 4)
        pose_record = {}
        for bname, (loc, rot_deg) in poses.items():
            pb = arm_obj.pose.bones.get(bname)
            if not pb:
                continue
            pb.rotation_mode = 'XYZ'
            if loc is not None:
                dx, dy_fwd, dz_up = loc
                pb.location = Vector((dx, dz_up, dy_fwd))
                pb.keyframe_insert(data_path="location", frame=f)
            if rot_deg is not None:
                fwd_deg, yaw_deg, side_deg = rot_deg
                pitch = -fwd_deg if bname in LIMB_BONES else fwd_deg
                pb.rotation_euler = Euler((math.radians(pitch), math.radians(yaw_deg), math.radians(side_deg)), 'XYZ')
                pb.keyframe_insert(data_path="rotation_euler", frame=f)
            pose_record[bname] = (loc, rot_deg)
        sampled_for_lua.append((t_sec, pose_record))

    for fc in action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'
            kp.handle_left_type = 'AUTO_CLAMPED'
            kp.handle_right_type = 'AUTO_CLAMPED'
    return action, sampled_for_lua


def eval_sample(tracks, f):
    out = {}
    out["HumanoidRootPart"] = (
        sample_curve(tracks["hrp_loc"], f),
        sample_curve(tracks["hrp_rot"], f) if "hrp_rot" in tracks else (0, 0, 0),
    )
    for b in ("Torso", "Head", "Left Arm", "Right Arm", "Left Leg", "Right Leg"):
        out[b] = (None, sample_curve(tracks[b], f))
    return out


# ==============================================================================
# CO-OP FIST BUMP ANIMATIONS (Naruto & Sasuke facing each other -> fist bump!)
# ==============================================================================

def naruto_fistbump(f, total):
    # Naruto extends RIGHT arm horizontally forward to meet Sasuke's extended LEFT arm!
    return eval_sample({
        "hrp_loc": [
            (1, (0, 0, -0.15)),
            (22, (0, -0.15, -0.32), ease_coil),
            (46, (0, 0.55, -0.18), ease_snap),
            (62, (0, 0.45, -0.20), ease_smooth),
            (86, (0, 0.52, -0.18)),
            (132, (0, 0, -0.15), ease_smooth),
        ],
        "Torso": [
            (1, (10, 14, 0)),
            (22, (8, -22, 4), ease_coil),
            (46, (22, 24, -4), ease_snap),
            (62, (16, 18, -2), ease_smooth),
            (86, (20, 22, -4)),
            (132, (12, 16, 0), ease_smooth),
        ],
        "Head": [
            (1, (-6, -12, 0)),
            (22, (-4, 18, -4)),
            (46, (-14, -20, 4), ease_snap),
            (86, (-12, -18, 4)),
            (132, (-8, -14, 0), ease_smooth),
        ],
        "Right Arm": [
            (1, (32, 10, 16)),
            (22, (-26, 8, 22), ease_coil),
            (46, (92, -6, 10), ease_snap),     # Extended forward fist!
            (54, (86, -4, 10), ease_snap),     # Impact micro-recoil
            (64, (92, -6, 10), ease_smooth),
            (92, (92, -6, 10)),
            (132, (42, 12, 18), ease_smooth),
        ],
        "Left Arm": [
            (1, (40, -10, -16)),
            (22, (28, -8, -22)),
            (46, (-22, 12, -26), ease_snap),
            (92, (-18, 10, -24)),
            (132, (46, -12, -18), ease_smooth),
        ],
        "Left Leg": [
            (1, (10, 6, -6)),
            (46, (18, 6, -8), ease_snap),
            (92, (18, 6, -8)),
            (132, (14, 6, -8), ease_smooth),
        ],
        "Right Leg": [
            (1, (-12, -8, 6)),
            (46, (-20, -8, 8), ease_snap),
            (92, (-20, -8, 8)),
            (132, (-16, -8, 8), ease_smooth),
        ],
    }, f)


def sasuke_fistbump(f, total):
    # Sasuke facing Naruto extends LEFT arm (which sits directly opposite Naruto's RIGHT arm!)
    return eval_sample({
        "hrp_loc": [
            (1, (0, 0, -0.08)),
            (22, (0, -0.12, -0.18), ease_coil),
            (46, (0, 0.45, -0.10), ease_snap),
            (62, (0, 0.38, -0.12), ease_smooth),
            (86, (0, 0.44, -0.10)),
            (132, (0, 0, -0.08), ease_smooth),
        ],
        "Torso": [
            (1, (6, -16, 0)),
            (22, (6, 20, -4), ease_coil),
            (46, (18, -24, 4), ease_snap),
            (62, (14, -18, 2), ease_smooth),
            (86, (16, -22, 4)),
            (132, (8, -16, 0), ease_smooth),
        ],
        "Head": [
            (1, (-4, 14, 0)),
            (22, (-4, -16, 4)),
            (46, (-12, 20, -4), ease_snap),
            (86, (-10, 18, -4)),
            (132, (-6, 14, 0), ease_smooth),
        ],
        "Left Arm": [
            (1, (30, -10, -14)),
            (22, (-24, -8, -20), ease_coil),
            (46, (92, 6, -10), ease_snap),     # Extended forward fist touching Naruto's Right fist!
            (54, (86, 4, -10), ease_snap),
            (64, (92, 6, -10), ease_smooth),
            (92, (92, 6, -10)),
            (132, (36, -10, -16), ease_smooth),
        ],
        "Right Arm": [
            (1, (22, 8, 12)),
            (22, (14, 10, 16)),
            (46, (-20, -10, 20), ease_snap),
            (92, (-16, -8, 18)),
            (132, (24, 8, 14), ease_smooth),
        ],
        "Left Leg": [
            (1, (-10, 6, -6)),
            (46, (-18, 6, -8), ease_snap),
            (92, (-18, 6, -8)),
            (132, (-14, 6, -6), ease_smooth),
        ],
        "Right Leg": [
            (1, (10, -6, 6)),
            (46, (18, -6, 8), ease_snap),
            (92, (18, -6, 8)),
            (132, (14, -6, 6), ease_smooth),
        ],
    }, f)


# ==============================================================================
# KURAMA x SUSANOO — MAJESTIC ATTIRE (GIANT ARMORED TITAN RIG @ 60 FPS)
# ==============================================================================

def ks_idle(f, total):
    u = (f - 1) / (total - 1) * math.tau
    b = math.sin(u)
    bl = math.sin(u - 0.5)
    return {
        "HumanoidRootPart": ((0, 0, -0.20 + 0.05 * b), (0, 0, 0)),
        "Torso":     (None, (18.0 + 2.5 * b, 12.0, -2.0)),
        "Head":      (None, (-12.0 - 2.0 * bl, -12.0, 2.0)),
        "Left Arm":  (None, (34.0 + 3.5 * bl, -14.0, -26.0)),
        "Right Arm": (None, (28.0 + 3.5 * bl, 16.0, 28.0)),
        "Left Leg":  (None, (16.0 + 2.0 * b, 8.0, -12.0)),
        "Right Leg": (None, (-18.0 - 2.0 * b, -10.0, 12.0)),
    }


def ks_m1_1_claw(f, total):
    return eval_sample({
        "hrp_loc": [(1,(0,0,-0.20)), (6,(0,-0.15,-0.32),ease_coil), (13,(0,0.58,-0.18),ease_snap), (30,(0,0,-0.20),ease_smooth)],
        "Torso":     [(1,(18,12,-2)), (6,(14,-34,6),ease_coil), (13,(28,44,-10),ease_snap), (30,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-12,-12,2)), (6,(-8,28,-6)), (13,(-18,-36,8)), (30,(-12,-12,2),ease_smooth)],
        "Right Arm": [(1,(28,16,28)), (6,(45,-48,54),ease_coil), (13,(105,36,-18),ease_snap), (30,(28,16,28),ease_smooth)],
        "Left Arm":  [(1,(34,-14,-26)), (13,(-28,16,-32),ease_snap), (30,(34,-14,-26),ease_smooth)],
        "Left Leg":  [(1,(16,8,-12)), (13,(32,12,-14)), (30,(16,8,-12),ease_smooth)],
        "Right Leg": [(1,(-18,-10,12)), (13,(-36,-12,14)), (30,(-18,-10,12),ease_smooth)],
    }, f)


def ks_m1_2_sword(f, total):
    return eval_sample({
        "hrp_loc": [(1,(0,0,-0.20)), (8,(0,-0.20,-0.34),ease_coil), (15,(0,0.68,-0.16),ease_snap), (32,(0,0,-0.20),ease_smooth)],
        "Torso":     [(1,(18,12,-2)), (8,(14,46,-10),ease_coil), (15,(28,-54,12),ease_snap), (32,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-12,-12,2)), (8,(-8,-38,8)), (15,(-20,44,-10)), (32,(-12,-12,2),ease_smooth)],
        "Right Arm": [(1,(28,16,28)), (8,(78,-62,48),ease_coil), (15,(82,78,-34),ease_snap), (32,(28,16,28),ease_smooth)],
        "Left Arm":  [(1,(34,-14,-26)), (8,(62,24,-34)), (15,(-34,18,-36),ease_snap), (32,(34,-14,-26),ease_smooth)],
        "Left Leg":  [(1,(16,8,-12)), (15,(-32,12,-14)), (32,(16,8,-12),ease_smooth)],
        "Right Leg": [(1,(-18,-10,12)), (15,(34,-12,14)), (32,(-18,-10,12),ease_smooth)],
    }, f)


def ks_m1_3_tail_sweep(f, total):
    return eval_sample({
        "hrp_loc": [(1,(0,0,-0.20)), (7,(0,0,-0.38),ease_coil), (17,(0,0.42,-0.26),ease_snap), (34,(0,0,-0.20),ease_smooth)],
        "hrp_rot": [(1,(0,0,0)), (7,(0,-35,0),ease_coil), (17,(0,190,0),ease_snap), (26,(0,340,0)), (34,(0,360,0),ease_smooth)],
        "Torso":     [(1,(18,12,-2)), (10,(36,-25,-12)), (18,(34,28,12)), (34,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-12,-12,2)), (18,(-18,-15,0)), (34,(-12,-12,2))],
        "Left Arm":  [(1,(34,-14,-26)), (17,(52,-30,-62)), (34,(34,-14,-26))],
        "Right Arm": [(1,(28,16,28)), (17,(48,30,62)), (34,(28,16,28))],
        "Left Leg":  [(1,(16,8,-12)), (17,(42,10,-22)), (34,(16,8,-12))],
        "Right Leg": [(1,(-18,-10,12)), (17,(42,-10,22)), (34,(-18,-10,12))],
    }, f)


def ks_m1_4_cleave(f, total):
    return eval_sample({
        "hrp_loc": [(1,(0,0,-0.20)), (10,(0,-0.25,0.22),ease_coil), (19,(0,0.88,-0.36),ease_snap), (38,(0,0,-0.20),ease_smooth)],
        "Torso":     [(1,(18,12,-2)), (10,(-18,0,0),ease_coil), (19,(48,18,-4),ease_snap), (38,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-12,-12,2)), (10,(14,0,0)), (19,(-28,-14,4)), (38,(-12,-12,2),ease_smooth)],
        "Right Arm": [(1,(28,16,28)), (10,(162,10,18),ease_coil), (19,(12,-8,8),ease_snap), (38,(28,16,28),ease_smooth)],
        "Left Arm":  [(1,(34,-14,-26)), (10,(148,-16,-18),ease_coil), (19,(-22,12,-34),ease_snap), (38,(34,-14,-26),ease_smooth)],
        "Left Leg":  [(1,(16,8,-12)), (19,(42,8,-16)), (38,(16,8,-12),ease_smooth)],
        "Right Leg": [(1,(-18,-10,12)), (19,(-44,-8,16)), (38,(-18,-10,12),ease_smooth)],
    }, f)


def ks_uppercut(f, total):
    return eval_sample({
        "hrp_loc": [(1,(0,0,-0.20)), (8,(0,0,-0.52),ease_coil), (17,(0,0.52,0.58),ease_snap), (34,(0,0,-0.20),ease_smooth)],
        "Torso":     [(1,(18,12,-2)), (8,(38,-22,-6),ease_coil), (17,(-22,34,10),ease_snap), (34,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-12,-12,2)), (8,(-18,14,4)), (17,(22,-22,-8)), (34,(-12,-12,2),ease_smooth)],
        "Left Arm":  [(1,(34,-14,-26)), (8,(-42,10,-28),ease_coil), (17,(146,-18,-10),ease_snap), (34,(34,-14,-26),ease_smooth)],
        "Right Arm": [(1,(28,16,28)), (17,(-24,-10,28)), (34,(28,16,28))],
        "Left Leg":  [(1,(16,8,-12)), (8,(42,6,-12)), (17,(-24,6,-10)), (34,(16,8,-12))],
        "Right Leg": [(1,(-18,-10,12)), (8,(38,-6,12)), (17,(28,-8,10)), (34,(-18,-10,12))],
    }, f)


def ks_downslam(f, total):
    return eval_sample({
        "hrp_loc": [(1,(0,0,-0.20)), (10,(0,0.18,1.15),ease_coil), (19,(0,0.72,-0.52),ease_snap), (26,(0,0.72,-0.50)), (38,(0,0,-0.20),ease_smooth)],
        "Torso":     [(1,(18,12,-2)), (10,(-22,0,0),ease_coil), (19,(56,0,0),ease_snap), (26,(56,0,0)), (38,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-12,-12,2)), (10,(18,0,0)), (19,(-34,0,0),ease_snap), (38,(-12,-12,2))],
        "Left Arm":  [(1,(34,-14,-26)), (10,(155,-14,-16),ease_coil), (19,(24,14,-12),ease_snap), (38,(34,-14,-26))],
        "Right Arm": [(1,(28,16,28)), (10,(155,14,16),ease_coil), (19,(24,-14,12),ease_snap), (38,(28,16,28))],
        "Left Leg":  [(1,(16,8,-12)), (10,(48,8,-12)), (19,(40,12,-16)), (38,(16,8,-12))],
        "Right Leg": [(1,(-18,-10,12)), (10,(48,-8,12)), (19,(-42,-12,16)), (38,(-18,-10,12))],
    }, f)


def ks_skill1_majestic_slash(f, total):
    # Two giant Susanoo blade wave slashes!
    return eval_sample({
        "hrp_loc": [(1,(0,0,-0.20)), (14,(0,-0.22,-0.36),ease_coil), (26,(0,0.68,-0.20),ease_snap), (42,(0,0.48,-0.32)), (58,(0,1.02,-0.18),ease_snap), (78,(0,0,-0.20),ease_smooth)],
        "Torso":     [(1,(18,12,-2)), (14,(16,-48,10),ease_coil), (26,(32,54,-14),ease_snap), (42,(18,-56,14),ease_coil), (58,(36,56,-12),ease_snap), (78,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-12,-12,2)), (26,(-18,-42,8)), (42,(-10,42,-8)), (58,(-22,-46,10)), (78,(-12,-12,2),ease_smooth)],
        "Right Arm": [(1,(28,16,28)), (14,(145,-48,46),ease_coil), (26,(24,78,-36),ease_snap), (42,(132,42,-28),ease_coil), (58,(18,-72,42),ease_snap), (78,(28,16,28),ease_smooth)],
        "Left Arm":  [(1,(34,-14,-26)), (26,(-24,18,-36)), (42,(44,-22,-32)), (58,(-32,20,-42)), (78,(34,-14,-26),ease_smooth)],
        "Left Leg":  [(1,(16,8,-12)), (26,(38,10,-16)), (58,(42,12,-18)), (78,(16,8,-12),ease_smooth)],
        "Right Leg": [(1,(-18,-10,12)), (26,(-38,-10,16)), (58,(-44,-12,18)), (78,(-18,-10,12),ease_smooth)],
    }, f)


def ks_skill2_rampage(f, total):
    # Grabs foe with 9 tails, whips & slams repeatedly left-right-ground, then hurls!
    return eval_sample({
        "hrp_loc": [(1,(0,0,-0.20)), (16,(0,0.45,-0.32),ease_snap), (38,(0,0.35,-0.24)), (58,(0,0.38,-0.28)), (78,(0,0.40,-0.22)), (98,(0,0.65,0.12),ease_snap), (120,(0,0,-0.20),ease_smooth)],
        "Torso":     [(1,(18,12,-2)), (16,(32,0,0),ease_snap), (38,(26,-48,-16),ease_coil), (58,(34,52,18),ease_snap), (78,(28,-46,-14),ease_coil), (98,(-14,48,-10),ease_snap), (120,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-12,-12,2)), (16,(-22,0,0)), (38,(-16,32,8)), (58,(-18,-36,-8)), (98,(12,-24,4)), (120,(-12,-12,2),ease_smooth)],
        "Left Arm":  [(1,(34,-14,-26)), (16,(88,24,-18),ease_snap), (38,(54,-18,-44)), (58,(78,24,-18)), (98,(112,-14,-34),ease_snap), (120,(34,-14,-26),ease_smooth)],
        "Right Arm": [(1,(28,16,28)), (16,(88,-24,18),ease_snap), (38,(76,-24,18)), (58,(52,18,44)), (98,(112,14,34),ease_snap), (120,(28,16,28),ease_smooth)],
        "Left Leg":  [(1,(16,8,-12)), (16,(38,12,-18)), (58,(42,14,-18)), (120,(16,8,-12),ease_smooth)],
        "Right Leg": [(1,(-18,-10,12)), (16,(-38,-12,18)), (58,(-42,-14,18)), (120,(-18,-10,12),ease_smooth)],
    }, f)


def ks_skill3_bijudama(f, total):
    # Charges huge Bijudama between cupped Susanoo hands/mouth, then blasts forward!
    return eval_sample({
        "hrp_loc": [(1,(0,0,-0.20)), (20,(0,-0.18,-0.38),ease_coil), (64,(0,-0.22,-0.40)), (80,(0,0.48,-0.22),ease_snap), (108,(0,0,-0.20),ease_smooth)],
        "Torso":     [(1,(18,12,-2)), (20,(36,0,0),ease_coil), (64,(38,0,0)), (80,(-12,0,0),ease_snap), (108,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-12,-12,2)), (20,(14,0,0)), (64,(18,0,0)), (80,(-26,0,0),ease_snap), (108,(-12,-12,2),ease_smooth)],
        "Left Arm":  [(1,(34,-14,-26)), (20,(88,28,-14),ease_coil), (64,(96,24,-10)), (80,(108,-28,-42),ease_snap), (108,(34,-14,-26),ease_smooth)],
        "Right Arm": [(1,(28,16,28)), (20,(88,-28,14),ease_coil), (64,(96,-24,10)), (80,(108,28,42),ease_snap), (108,(28,16,28),ease_smooth)],
        "Left Leg":  [(1,(16,8,-12)), (20,(36,12,-18)), (80,(28,10,-14)), (108,(16,8,-12),ease_smooth)],
        "Right Leg": [(1,(-18,-10,12)), (20,(-36,-12,18)), (80,(-28,-10,14)), (108,(-18,-10,12),ease_smooth)],
    }, f)


def ks_skill4_armor_guard(f, total):
    # Crossed Susanoo arms impenetrable X-guard counter stance
    return eval_sample({
        "hrp_loc": [(1,(0,0,-0.20)), (12,(0,-0.12,-0.34),ease_snap), (96,(0,-0.12,-0.34)), (114,(0,0,-0.20),ease_smooth)],
        "Torso":     [(1,(18,12,-2)), (12,(24,0,0),ease_snap), (96,(24,0,0)), (114,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-12,-12,2)), (12,(-18,0,0),ease_snap), (96,(-18,0,0)), (114,(-12,-12,2),ease_smooth)],
        "Left Arm":  [(1,(34,-14,-26)), (12,(78,52,-18),ease_snap), (96,(78,52,-18)), (114,(34,-14,-26),ease_smooth)],
        "Right Arm": [(1,(28,16,28)), (12,(78,-52,18),ease_snap), (96,(78,-52,18)), (114,(28,16,28),ease_smooth)],
        "Left Leg":  [(1,(16,8,-12)), (12,(32,12,-16)), (96,(32,12,-16)), (114,(16,8,-12),ease_smooth)],
        "Right Leg": [(1,(-18,-10,12)), (12,(-34,-12,16)), (96,(-34,-12,16)), (114,(-18,-10,12),ease_smooth)],
    }, f)


def ks_skill4_riposte(f, total):
    # Colossal Majestic Counter riposte cleave!
    return eval_sample({
        "hrp_loc": [(1,(0,-0.12,-0.34)), (8,(0,-0.28,0.18),ease_coil), (16,(0,0.95,-0.24),ease_snap), (36,(0,0,-0.20),ease_smooth)],
        "Torso":     [(1,(24,0,0)), (8,(-14,-48,12),ease_coil), (16,(44,58,-14),ease_snap), (36,(18,12,-2),ease_smooth)],
        "Head":      [(1,(-18,0,0)), (16,(-26,-44,8)), (36,(-12,-12,2),ease_smooth)],
        "Right Arm": [(1,(78,-52,18)), (8,(168,-44,44),ease_coil), (16,(16,74,-28),ease_snap), (36,(28,16,28),ease_smooth)],
        "Left Arm":  [(1,(78,52,-18)), (16,(-32,20,-38),ease_snap), (36,(34,-14,-26),ease_smooth)],
        "Left Leg":  [(1,(32,12,-16)), (16,(44,12,-18)), (36,(16,8,-12),ease_smooth)],
        "Right Leg": [(1,(-34,-12,16)), (16,(-46,-12,18)), (36,(-18,-10,12),ease_smooth)],
    }, f)


def ks_ult_majestic_destruction(f, total):
    # 12s (720f @ 60fps): eyes flare -> tail grab -> Chidori blade charge -> Bijudama form -> sword pierces Bijudama -> fire -> dissipation
    return eval_sample({
        "hrp_loc": [
            (1,   (0, 0, -0.20)),
            (95,  (0, 0, -0.32), ease_coil),      # 1.6s: eyes power flare
            (150, (0, 0.45, -0.24), ease_snap),   # 2.5s: tails grab enemy
            (250, (0, -0.10, -0.28), ease_smooth),# 4.2s: Chidori blade raise
            (370, (0, -0.18, -0.34), ease_coil),  # 6.2s: Cradle huge Bijudama
            (475, (0, 0.35, -0.22), ease_snap),   # 7.9s: Sword pierces Bijudama!
            (545, (0, 0.85, -0.16), ease_snap),   # 9.1s: Launch fused Bijudama!
            (635, (0, 0.25, -0.22), ease_smooth),
            (720, (0, 0, -0.20), ease_smooth),
        ],
        "Torso": [
            (1,   (18, 12, -2)),
            (95,  (-8, 0, 0), ease_coil),
            (150, (30, 0, 0), ease_snap),
            (250, (12, -38, 8), ease_smooth),
            (370, (32, 0, 0), ease_coil),
            (475, (36, 46, -10), ease_snap),
            (545, (42, -18, 6), ease_snap),
            (635, (20, 0, 0), ease_smooth),
            (720, (18, 12, -2), ease_smooth),
        ],
        "Head": [
            (1,   (-12, -12, 2)),
            (95,  (12, 0, 0)),
            (150, (-18, 0, 0)),
            (250, (-10, 32, -6)),
            (370, (14, 0, 0)),
            (475, (-22, -32, 8)),
            (545, (-26, 12, -4)),
            (720, (-12, -12, 2)),
        ],
        "Left Arm": [
            (1,   (34, -14, -26)),
            (95,  (42, -24, -46)),
            (150, (92, 24, -18), ease_snap),
            (250, (82, 16, -24)),
            (370, (98, 28, -12), ease_coil),      # Holds Bijudama sphere
            (475, (92, 20, -14)),
            (545, (112, -22, -42), ease_snap),
            (720, (34, -14, -26), ease_smooth),
        ],
        "Right Arm": [
            (1,   (28, 16, 28)),
            (95,  (42, 24, 46)),
            (150, (92, -24, 18), ease_snap),
            (250, (148, -42, 36), ease_coil),     # Raises giant blade with Chidori!
            (370, (152, -32, 30)),
            (475, (96, 24, -8), ease_snap),       # Thrusts Chidori sword straight into Bijudama!
            (545, (116, 28, 36), ease_snap),
            (720, (28, 16, 28), ease_smooth),
        ],
        "Left Leg": [
            (1,   (16, 8, -12)),
            (150, (38, 12, -16)),
            (370, (42, 14, -18)),
            (545, (44, 12, -18)),
            (720, (16, 8, -12)),
        ],
        "Right Leg": [
            (1,   (-18, -10, 12)),
            (150, (-38, -12, 16)),
            (370, (-42, -14, 18)),
            (545, (-44, -12, 18)),
            (720, (-18, -10, 12)),
        ],
    }, f)


FUSION_ANIMS = [
    ("Naruto_FistBump", 132, 4, naruto_fistbump, "Naruto"),
    ("Sasuke_FistBump", 132, 4, sasuke_fistbump, "Sasuke"),
    ("KS_Idle", 120, 6, ks_idle, "KS"),
    ("KS_M1_1_ClawSlash", 30, 2, ks_m1_1_claw, "KS"),
    ("KS_M1_2_SwordSlash", 32, 2, ks_m1_2_sword, "KS"),
    ("KS_M1_3_TailSweep", 34, 2, ks_m1_3_tail_sweep, "KS"),
    ("KS_M1_4_GiantVerticalCleave", 38, 2, ks_m1_4_cleave, "KS"),
    ("KS_Uppercut_ClawRise", 34, 2, ks_uppercut, "KS"),
    ("KS_Downslam_DoubleFist", 38, 2, ks_downslam, "KS"),
    ("KS_Skill1_MajesticSlash", 78, 3, ks_skill1_majestic_slash, "KS"),
    ("KS_Skill2_NineTailsRampage", 120, 4, ks_skill2_rampage, "KS"),
    ("KS_Skill3_ArmoredBijudama", 108, 4, ks_skill3_bijudama, "KS"),
    ("KS_Skill4_MajesticArmor", 114, 6, ks_skill4_armor_guard, "KS"),
    ("KS_Skill4_CounterRiposte", 36, 2, ks_skill4_riposte, "KS"),
    ("KS_Ult_MajesticDestruction", 720, 12, ks_ult_majestic_destruction, "KS"),
]


def setup_workbench(scene):
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.display.shading.light = 'STUDIO'
    scene.display.shading.color_type = 'MATERIAL'
    scene.render.resolution_x = 420
    scene.render.resolution_y = 420
    if not scene.world:
        scene.world = bpy.data.worlds.new("World")
    scene.world.use_nodes = False
    scene.world.color = (0.14, 0.14, 0.19)


def render_pair_preview(scene, naruto_arm, sasuke_arm, frame, filename):
    setup_workbench(scene)
    scene.frame_set(frame)
    cam_obj = bpy.data.objects.get("PreviewCam")
    if not cam_obj:
        cam_data = bpy.data.cameras.new("PreviewCam")
        cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
        scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj
    target = Vector((-0.6, 0.0, 3.0))
    cam_pos = Vector((-8.5, 0.0, 4.4))
    cam_obj.location = cam_pos
    cam_obj.rotation_euler = (target - cam_pos).to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = os.path.join(PREVIEW_DIR, filename)
    bpy.ops.render.render(write_still=True)


def render_single_preview(scene, arm_obj, frame, filename):
    setup_workbench(scene)
    scene.frame_set(frame)
    cam_obj = bpy.data.objects.get("PreviewCam")
    if not cam_obj:
        cam_data = bpy.data.cameras.new("PreviewCam")
        cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
        scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj
    torso_pb = arm_obj.pose.bones["Torso"]
    target = arm_obj.matrix_world @ torso_pb.head + Vector((0, 0, 0.4))
    cam_pos = target + Vector((6.2, -6.5, 1.8))
    cam_obj.location = cam_pos
    cam_obj.rotation_euler = (target - cam_pos).to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = os.path.join(PREVIEW_DIR, filename)
    bpy.ops.render.render(write_still=True)


def write_lua_table(records, out_path):
    # Compact Lua generator data readable directly in Studio Edit execute_luau
    lines = ["local FUSION_POSES = {"]
    for name, role, kfs in records:
        looped = "true" if name == "KS_Idle" else "false"
        prio = "Idle" if name == "KS_Idle" else "Action4"
        scale = 3.0 if role == "KS" else 1.0
        lines.append(f'  {{ name = "{name}", looped = {looped}, priority = "{prio}", scale = {scale}, frames = {{')
        for t_sec, poses in kfs:
            bone_strs = []
            for bname in ("HumanoidRootPart", "Torso", "Head", "Left Arm", "Right Arm", "Left Leg", "Right Leg"):
                if bname not in poses:
                    continue
                loc, rot = poses[bname]
                if loc is None:
                    loc_s = "nil"
                else:
                    loc_s = f"{{{round(loc[0],3)},{round(loc[1],3)},{round(loc[2],3)}}}"
                rot_s = f"{{{round(rot[0],2)},{round(rot[1],2)},{round(rot[2],2)}}}"
                bone_strs.append(f'["{bname}"]={{{loc_s},{rot_s}}}')
            lines.append(f'    {{ t = {t_sec}, b = {{{", ".join(bone_strs)}}} }},')
        lines.append("  }},")
    lines.append("}")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("Wrote compact Luau keyframe data:", out_path, "size:", os.path.getsize(out_path))


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 60

    # Naruto & Sasuke dual rig for fist-bump verification!
    _, naruto_arm, naruto_mesh = build_clean_r6_character("Naruto", color=(1.0, 0.55, 0.12))
    _, sasuke_arm, sasuke_mesh = build_clean_r6_character("Sasuke", color=(0.55, 0.22, 0.95))
    naruto_arm.location = Vector((0.0, 2.55, 0.0))
    sasuke_arm.location = Vector((0.0, -2.55, 0.0))
    sasuke_arm.rotation_euler = Euler((0.0, 0.0, math.pi), 'XYZ')

    # Kurama x Susanoo rig placed aside for single renders & FBX export
    _, ks_arm, ks_mesh = build_clean_r6_character("KuramaSusanoo", color=(0.88, 0.35, 0.15))
    ks_arm.location = Vector((14.0, 0.0, 0.0))

    lua_records = []
    nla_by_rig = {naruto_arm: [], sasuke_arm: [], ks_arm: []}

    for name, frame_end, step, fn, role in FUSION_ANIMS:
        target_arm = naruto_arm if role == "Naruto" else (sasuke_arm if role == "Sasuke" else ks_arm)
        act, kfs = bake_action(target_arm, name, frame_end, fn, step=step)
        nla_by_rig[target_arm].append((name, frame_end, act))
        lua_records.append((name, role, kfs))

    # Render Fist-Bump impact frame 50 with BOTH Naruto & Sasuke together!
    naruto_arm.animation_data.action = bpy.data.actions["Naruto_FistBump"]
    sasuke_arm.animation_data.action = bpy.data.actions["Sasuke_FistBump"]
    render_pair_preview(scene, naruto_arm, sasuke_arm, 48, "fusion_fistbump_impact.png")

    # Render KuramaSusanoo key action previews!
    ks_arm.animation_data.action = bpy.data.actions["KS_Skill1_MajesticSlash"]
    render_single_preview(scene, ks_arm, 26, "ks_skill1_slash.png")
    ks_arm.animation_data.action = bpy.data.actions["KS_Skill3_ArmoredBijudama"]
    render_single_preview(scene, ks_arm, 60, "ks_skill3_bijudama.png")
    ks_arm.animation_data.action = bpy.data.actions["KS_Ult_MajesticDestruction"]
    render_single_preview(scene, ks_arm, 475, "ks_ult_pierce.png")

    for rig, tracks in nla_by_rig.items():
        rig.animation_data.action = None
        for name, frame_end, act in tracks:
            tr = rig.animation_data.nla_tracks.new()
            tr.name = name
            st = tr.strips.new(name=name, start=1, action=act)
            st.frame_end = frame_end
            tr.mute = False

    bpy.ops.object.select_all(action='DESELECT')
    ks_arm.location = Vector((0.0, 0.0, 0.0))
    for obj in (naruto_arm, naruto_mesh, sasuke_arm, sasuke_mesh, ks_arm, ks_mesh):
        obj.select_set(True)
    bpy.context.view_layer.objects.active = ks_arm

    fbx_path = os.path.join(OUT_DIR, "Fusion_Moveset_AAA.fbx")
    bpy.ops.export_scene.fbx(
        filepath=fbx_path,
        use_selection=True,
        bake_anim=True,
        bake_anim_use_all_bones=True,
        bake_anim_use_nla_strips=True,
        bake_anim_use_all_actions=False,
        bake_anim_simplify_factor=0.0,
        add_leaf_bones=False,
        apply_scale_options='FBX_SCALE_ALL',
    )
    print("Exported Fusion FBX:", fbx_path)

    blend_path = os.path.join(OUT_DIR, "Fusion_Moveset.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print("Saved Fusion .blend:", blend_path)

    write_lua_table(lua_records, LUA_OUT_PATH)


main()
