import bpy
import bmesh
import math
import os
from mathutils import Euler, Vector

OBJ_PATH = r"C:\Users\jawad\Downloads\R6 model.obj"
OUT_DIR = r"c:\Users\jawad\Documents\3D\AnimeMovement"
PREVIEW_DIR = r"C:\Users\jawad\.gemini\antigravity\brain\508e9a8c-ef54-4dda-a6a8-2de875c77414\scratch"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(PREVIEW_DIR, exist_ok=True)


# ------------------------------------------------------------------------------
# Smooth math helpers for AAA biomechanics (anticipation, ease, overshoot)
# ------------------------------------------------------------------------------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def lerp(a, b, t):
    return a + (b - a) * t

def smoothstep(t):
    t = clamp(t)
    return t * t * (3.0 - 2.0 * t)

def ease_out_expo(t):
    t = clamp(t)
    return 1.0 if t >= 1.0 else 1.0 - math.pow(2.0, -10.0 * t)

def ease_in_cubic(t):
    t = clamp(t)
    return t * t * t

def ease_out_back(t, s=1.70158):
    t = clamp(t) - 1.0
    return 1.0 + t * t * ((s + 1.0) * t + s)

def sample_curve(points, frame):
    """Piecewise smoothstep/linear interpolation across (frame, value_tuple) control points."""
    if frame <= points[0][0]:
        return points[0][1]
    if frame >= points[-1][0]:
        return points[-1][1]
    for i in range(len(points) - 1):
        f0, v0 = points[i]
        f1, v1 = points[i + 1]
        if f0 <= frame <= f1:
            u = (frame - f0) / max(1e-6, (f1 - f0))
            su = smoothstep(u)
            return tuple(lerp(a, b, su) for a, b in zip(v0, v1))
    return points[-1][1]


# ------------------------------------------------------------------------------
# Build clean, centered, rigid-weighted R6 character
# ------------------------------------------------------------------------------
def build_clean_r6_character():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.obj_import(filepath=OBJ_PATH)
    scene = bpy.context.scene
    scene.render.fps = 60

    mesh_obj = [o for o in scene.objects if o.type == "MESH"][0]
    mesh_obj.name = "R6Character"

    bpy.context.view_layer.objects.active = mesh_obj
    mesh_obj.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Center at (0,0,0) with feet at Z=0, facing -Y (Blender front)
    for v in mesh_obj.data.vertices:
        x = v.co.x - 53.0674
        y = v.co.y + 27.697
        z = v.co.z - 10.1788
        v.co.x = -x
        v.co.y = -y
        v.co.z = z
    mesh_obj.data.update()

    # Fix material so Alpha doesn't turn geometry invisible
    if mesh_obj.data.materials:
        mat = mesh_obj.data.materials[0]
        if mat.use_nodes:
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if bsdf:
                for link in list(mat.node_tree.links):
                    if link.to_socket == bsdf.inputs.get("Alpha"):
                        mat.node_tree.links.remove(link)
                bsdf.inputs["Alpha"].default_value = 1.0
                bsdf.inputs["Roughness"].default_value = 0.65

    # Partition vertices by connected islands + attach bevel caps to nearest main block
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

    main_blocks = []
    small_islands = []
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

    # Build Armature with exact R6 joint pivots
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = "AnimeR6Rig"
    arm = arm_obj.data
    arm.name = "AnimeR6Armature"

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


def reset_pose_bones(arm_obj):
    for pb in arm_obj.pose.bones:
        pb.location = (0.0, 0.0, 0.0)
        pb.rotation_mode = 'XYZ'
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.scale = (1.0, 1.0, 1.0)


LIMB_BONES = {"Left Arm", "Right Arm", "Left Leg", "Right Leg"}


def bake_procedural_action(arm_obj, action_name, frame_end, eval_fn, step=2):
    """Evaluates a high-precision biomechanical function every `step` frames + last frame."""
    reset_pose_bones(arm_obj)
    action = bpy.data.actions.new(name=action_name)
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

    for f in frames:
        scene.frame_set(f)
        poses = eval_fn(f, frame_end)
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

    for fc in action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'
            kp.handle_left_type = 'AUTO_CLAMPED'
            kp.handle_right_type = 'AUTO_CLAMPED'

    return action


# ------------------------------------------------------------------------------
# SERIOUS AAA BIOMECHANICAL CHOREOGRAPHY FUNCTIONS (60 FPS)
# ------------------------------------------------------------------------------

def anim_idle(f, total):
    u = (f - 1) / (total - 1) * math.tau
    breath = math.sin(u)
    breath_lag = math.sin(u - 0.55)
    weight = math.sin(u * 0.5)
    return {
        "HumanoidRootPart": ((0.03 * weight, 0.0, -0.18 + 0.05 * breath), (0, 0, 0)),
        "Torso":            (None, (8.0 + 2.2 * breath, -18.0 + 1.5 * weight, 2.0 + 1.0 * weight)),
        "Head":             (None, (-7.5 - 1.8 * breath_lag, 18.0 - 1.5 * weight, -2.0)),
        "Left Arm":         (None, (24.0 + 4.5 * breath_lag, 12.0, -16.0 - 3.0 * breath_lag)),
        "Right Arm":        (None, (-18.0 - 4.0 * breath_lag, -14.0, 14.0 + 3.0 * breath_lag)),
        "Left Leg":         (None, (-16.0 - 2.0 * breath, 8.0, -4.0)),
        "Right Leg":        (None, (22.0 + 2.5 * breath, -6.0, 4.0)),
    }


def anim_walk(f, total):
    u = (f - 1) / (total - 1) * math.tau
    s = math.sin(u)
    c = math.cos(u)
    bob = -0.12 + 0.10 * abs(math.sin(u))
    return {
        "HumanoidRootPart": ((0.04 * c, 0.0, bob), (0, 0, 0)),
        "Torso":            (None, (10.0 + 2.0 * math.cos(u * 2), -10.0 * s, 2.5 * c)),
        "Head":             (None, (-8.0 - 1.5 * math.cos(u * 2), 9.0 * s, -2.0 * c)),
        "Left Arm":         (None, (-36.0 * s, -6.0 * c, -10.0 - 3.0 * abs(s))),
        "Right Arm":        (None, (36.0 * s, 6.0 * c, 10.0 + 3.0 * abs(s))),
        "Left Leg":         (None, (42.0 * s, 0, -2.0)),
        "Right Leg":        (None, (-42.0 * s, 0, 2.0)),
    }


def anim_run(f, total):
    # Explosive Naruto / Shonen sprint: 2 full strides per 32-frame cycle? No, 1 clean cycle = 32 frames (2 steps!)
    u = (f - 1) / (total - 1) * math.tau
    s = math.sin(u)
    c = math.cos(u)
    s2 = math.sin(u * 2.0)
    # Double-frequency vertical bounce (2 ground contacts per cycle)
    bob = -0.22 + 0.16 * abs(c)
    arm_flutter = math.sin(u * 2.0 - 0.5) * 8.0
    return {
        "HumanoidRootPart": ((0.05 * s, 0.0, bob), (0, 0, 0)),
        "Torso":            (None, (40.0 + 3.0 * s2, -11.0 * s, 3.5 * c)),
        "Head":             (None, (-33.0 - 2.5 * s2, 10.0 * s, -3.0 * c)),
        "Left Arm":         (None, (-108.0 + arm_flutter - 6.0 * s, -6.0 * s, -22.0 - 4.0 * abs(c))),
        "Right Arm":        (None, (-108.0 + arm_flutter + 6.0 * s, 6.0 * s, 22.0 + 4.0 * abs(c))),
        "Left Leg":         (None, (68.0 * s + 6.0 * math.sin(u * 2), 0, -3.0)),
        "Right Leg":        (None, (-68.0 * s + 6.0 * math.sin(u * 2), 0, 3.0)),
    }


def anim_dash(f, total):
    # Multi-phase Shunpo Flash-Step:
    # f=1..5: deep coil anticipation
    # f=6..14: explosive thrust forward (overshoot!)
    # f=15..23: high-speed braking skid
    # f=24..36: snap back to martial guard
    root_loc = sample_curve([
        (1,  (0.0, 0.0, -0.18)),
        (5,  (0.0, -0.28, -0.62)),
        (11, (0.0, 1.45, -0.20)),
        (19, (0.0, 1.70, -0.36)),
        (27, (0.0, 0.40, -0.22)),
        (36, (0.0, 0.0, -0.18)),
    ], f)
    torso_rot = sample_curve([
        (1,  (8, -18, 2)),
        (5,  (52, -26, 0)),
        (11, (64, 24, -10)),
        (19, (14, 14, 0)),
        (27, (-8, -8, 0)),
        (36, (8, -18, 2)),
    ], f)
    head_rot = sample_curve([
        (1,  (-8, 18, -2)),
        (5,  (-40, 26, 0)),
        (11, (-50, -24, 10)),
        (19, (-12, -14, 0)),
        (27, (8, 8, 0)),
        (36, (-8, 18, -2)),
    ], f)
    l_arm = sample_curve([
        (1,  (24, 12, -16)),
        (5,  (-96, 0, -24)),
        (11, (-132, 0, -30)),
        (19, (-56, 0, -20)),
        (27, (14, 0, -14)),
        (36, (24, 12, -16)),
    ], f)
    r_arm = sample_curve([
        (1,  (-18, -14, 14)),
        (5,  (-102, 0, 24)),
        (11, (62, -16, 12)),
        (19, (48, 0, 20)),
        (27, (-14, 0, 14)),
        (36, (-18, -14, 14)),
    ], f)
    l_leg = sample_curve([
        (1,  (-16, 8, -4)),
        (5,  (58, 0, 0)),
        (11, (-76, 0, 0)),
        (19, (-28, 0, 0)),
        (27, (-12, 0, 0)),
        (36, (-16, 8, -4)),
    ], f)
    r_leg = sample_curve([
        (1,  (22, -6, 4)),
        (5,  (-38, 0, 0)),
        (11, (68, 0, 0)),
        (19, (62, 0, 0)),
        (27, (28, 0, 0)),
        (36, (22, -6, 4)),
    ], f)
    return {
        "HumanoidRootPart": (root_loc, (0, 0, 0)),
        "Torso": (None, torso_rot),
        "Head": (None, head_rot),
        "Left Arm": (None, l_arm),
        "Right Arm": (None, r_arm),
        "Left Leg": (None, l_leg),
        "Right Leg": (None, r_leg),
    }


def anim_backdash(f, total):
    root_loc = sample_curve([
        (1,  (0.0, 0.0, -0.18)),
        (4,  (0.0, 0.10, -0.50)),
        (14, (0.0, -1.15, 0.78)),
        (23, (0.0, -0.40, -0.35)),
        (32, (0.0, 0.0, -0.18)),
    ], f)
    torso_rot = sample_curve([
        (1,  (8, -18, 2)),
        (4,  (32, 0, 0)),
        (14, (-40, 14, -6)),
        (23, (26, -10, 0)),
        (32, (8, -18, 2)),
    ], f)
    head_rot = sample_curve([
        (1,  (-8, 18, -2)),
        (4,  (-24, 0, 0)),
        (14, (32, -14, 6)),
        (23, (-20, 10, 0)),
        (32, (-8, 18, -2)),
    ], f)
    l_arm = sample_curve([(1,(24,12,-16)), (4,(-60,0,-20)), (14,(70,0,-36)), (23,(-46,0,-22)), (32,(24,12,-16))], f)
    r_arm = sample_curve([(1,(-18,-14,14)), (4,(-60,0,20)), (14,(62,0,32)), (23,(34,0,18)), (32,(-18,-14,14))], f)
    l_leg = sample_curve([(1,(-16,8,-4)), (4,(40,0,0)), (14,(70,0,0)), (23,(-26,0,0)), (32,(-16,8,-4))], f)
    r_leg = sample_curve([(1,(22,-6,4)), (4,(40,0,0)), (14,(-26,0,0)), (23,(46,0,0)), (32,(22,-6,4))], f)
    return {
        "HumanoidRootPart": (root_loc, (0, 0, 0)),
        "Torso": (None, torso_rot),
        "Head": (None, head_rot),
        "Left Arm": (None, l_arm),
        "Right Arm": (None, r_arm),
        "Left Leg": (None, l_leg),
        "Right Leg": (None, r_leg),
    }


def anim_jump(f, total):
    root_loc = sample_curve([
        (1,  (0.0, 0.0, -0.15)),
        (6,  (0.0, 0.0, -0.58)),
        (15, (0.0, 0.0, 0.50)),
        (26, (0.0, 0.0, 0.28)),
        (36, (0.0, 0.0, 0.16)),
    ], f)
    torso_rot = sample_curve([(1,(14,0,0)), (6,(38,0,0)), (15,(14,-12,0)), (26,(18,-6,0)), (36,(16,-6,0))], f)
    head_rot  = sample_curve([(1,(-12,0,0)), (6,(-30,0,0)), (15,(-14,12,0)), (26,(-12,6,0)), (36,(-10,6,0))], f)
    l_arm = sample_curve([(1,(-38,0,-16)), (6,(-94,0,-26)), (15,(88,0,-38)), (26,(58,0,-40)), (36,(48,0,-36))], f)
    r_arm = sample_curve([(1,(-38,0,16)), (6,(-94,0,26)), (15,(56,0,34)), (26,(42,0,38)), (36,(34,0,34))], f)
    l_leg = sample_curve([(1,(22,0,0)), (6,(56,0,0)), (15,(78,0,-4)), (26,(66,0,-4)), (36,(56,0,-4))], f)
    r_leg = sample_curve([(1,(22,0,0)), (6,(48,0,0)), (15,(-40,0,4)), (26,(-30,0,4)), (36,(-24,0,4))], f)
    return {
        "HumanoidRootPart": (root_loc, (0, 0, 0)),
        "Torso": (None, torso_rot),
        "Head": (None, head_rot),
        "Left Arm": (None, l_arm),
        "Right Arm": (None, r_arm),
        "Left Leg": (None, l_leg),
        "Right Leg": (None, r_leg),
    }


def anim_double_jump(f, total):
    # Geppo kick stomp (f=1..5) -> smooth rapid 360 corkscrew tuck (f=6..26) -> heroic flare (f=27..36)
    root_loc = sample_curve([(1,(0,0,0)), (5,(0,0,-0.14)), (15,(0,0,0.42)), (26,(0,0,0.22)), (36,(0,0,0))], f)
    root_rot = sample_curve([(1,(0,0,0)), (5,(35,0,0)), (15,(185,20,10)), (25,(350,6,4)), (36,(360,0,0))], f)
    torso_rot = sample_curve([(1,(16,0,0)), (5,(34,0,0)), (15,(28,0,0)), (25,(20,0,0)), (36,(14,-6,0))], f)
    head_rot  = sample_curve([(1,(-12,0,0)), (5,(-20,0,0)), (15,(18,0,0)), (25,(-10,0,0)), (36,(-10,6,0))], f)
    l_arm = sample_curve([(1,(32,0,-26)), (5,(-82,0,-38)), (15,(48,0,-20)), (25,(60,0,-44)), (36,(38,0,-32))], f)
    r_arm = sample_curve([(1,(32,0,26)), (5,(-82,0,38)), (15,(48,0,20)), (25,(60,0,44)), (36,(32,0,32))], f)
    l_leg = sample_curve([(1,(48,0,0)), (5,(-58,0,0)), (15,(80,0,0)), (25,(50,0,-6)), (36,(48,0,-4))], f)
    r_leg = sample_curve([(1,(-22,0,0)), (5,(76,0,0)), (15,(80,0,0)), (25,(-32,0,6)), (36,(-24,0,4))], f)
    return {
        "HumanoidRootPart": (root_loc, root_rot),
        "Torso": (None, torso_rot),
        "Head": (None, head_rot),
        "Left Arm": (None, l_arm),
        "Right Arm": (None, r_arm),
        "Left Leg": (None, l_leg),
        "Right Leg": (None, r_leg),
    }


def anim_fall(f, total):
    u = (f - 1) / (total - 1) * math.tau
    s = math.sin(u)
    c = math.cos(u)
    return {
        "HumanoidRootPart": ((0, 0, 0), (0, 0, 0)),
        "Torso":     (None, (-19.0 + 3.0 * s, -4.0 * c, 3.0 * s)),
        "Head":      (None, (21.0 - 2.0 * s, 4.0 * c, -3.0 * s)),
        "Left Arm":  (None, (78.0 + 7.0 * s, 4.0 * c, -48.0 - 5.0 * c)),
        "Right Arm": (None, (70.0 - 7.0 * s, -4.0 * c, 46.0 + 5.0 * c)),
        "Left Leg":  (None, (35.0 + 6.0 * s, 0, -12.0)),
        "Right Leg": (None, (-24.0 - 5.0 * s, 0, 12.0)),
    }


def anim_land(f, total):
    root_loc = sample_curve([(1,(0,0,-0.15)), (6,(0,0,-0.94)), (13,(0,0,-0.84)), (24,(0,0,-0.32)), (36,(0,0,-0.18))], f)
    torso_rot = sample_curve([(1,(20,0,0)), (6,(58,-20,4)), (13,(50,-16,3)), (24,(22,-14,2)), (36,(8,-18,2))], f)
    head_rot  = sample_curve([(1,(-12,0,0)), (6,(-44,20,-4)), (13,(-38,16,-3)), (24,(-18,14,-2)), (36,(-8,18,-2))], f)
    l_arm = sample_curve([(1,(40,0,-30)), (6,(-120,0,-40)), (13,(-108,0,-34)), (24,(-26,0,-20)), (36,(24,12,-16))], f)
    r_arm = sample_curve([(1,(45,0,20)), (6,(50,12,12)), (13,(42,10,12)), (24,(16,0,16)), (36,(-18,-14,14))], f)
    l_leg = sample_curve([(1,(45,0,-8)), (6,(-62,0,-14)), (13,(-55,0,-12)), (24,(-22,0,-6)), (36,(-16,8,-4))], f)
    r_leg = sample_curve([(1,(-20,0,8)), (6,(82,0,12)), (13,(75,0,10)), (24,(34,0,6)), (36,(22,-6,4))], f)
    return {
        "HumanoidRootPart": (root_loc, (0, 0, 0)),
        "Torso": (None, torso_rot),
        "Head": (None, head_rot),
        "Left Arm": (None, l_arm),
        "Right Arm": (None, r_arm),
        "Left Leg": (None, l_leg),
        "Right Leg": (None, r_leg),
    }


def anim_slide(f, total):
    root_loc = sample_curve([(1,(0,0,-0.22)), (6,(0,0,-1.05)), (27,(0,0,-1.00)), (40,(0,0,-0.18))], f)
    torso_rot = sample_curve([(1,(20,0,0)), (6,(-48,22,10)), (27,(-45,20,8)), (40,(8,-18,2))], f)
    head_rot  = sample_curve([(1,(-15,0,0)), (6,(38,-22,-10)), (27,(36,-20,-8)), (40,(-8,18,-2))], f)
    l_arm = sample_curve([(1,(-45,0,-20)), (6,(-50,0,-36)), (27,(-46,0,-34)), (40,(24,12,-16))], f)
    r_arm = sample_curve([(1,(25,0,20)), (6,(54,0,22)), (27,(50,0,20)), (40,(-18,-14,14))], f)
    l_leg = sample_curve([(1,(35,0,0)), (6,(84,0,-4)), (27,(80,0,-4)), (40,(-16,8,-4))], f)
    r_leg = sample_curve([(1,(-15,0,0)), (6,(-36,0,10)), (27,(-32,0,8)), (40,(22,-6,4))], f)
    return {
        "HumanoidRootPart": (root_loc, (0, 0, 0)),
        "Torso": (None, torso_rot),
        "Head": (None, head_rot),
        "Left Arm": (None, l_arm),
        "Right Arm": (None, r_arm),
        "Left Leg": (None, l_leg),
        "Right Leg": (None, r_leg),
    }


def anim_wall_run(f, total):
    u = (f - 1) / (total - 1) * math.tau
    s = math.sin(u)
    c = math.cos(u)
    return {
        "HumanoidRootPart": ((0.05 * c, 0, -0.22 + 0.08 * abs(c)), (0, 0, 32)),
        "Torso":     (None, (34.0 + 3.0 * math.sin(u * 2), -12.0 * s, 0)),
        "Head":      (None, (-24.0, 18.0, -24.0)),
        "Left Arm":  (None, (-45.0 - 45.0 * s, 0, -24.0)),
        "Right Arm": (None, (-45.0 + 45.0 * s, 0, 22.0)),
        "Left Leg":  (None, (66.0 * s, 0, 0)),
        "Right Leg": (None, (-66.0 * s, 0, 0)),
    }


ANIMS = [
    ("AnimeIdle",       120, 4, anim_idle),
    ("AnimeWalk",        48, 2, anim_walk),
    ("AnimeRun",         32, 2, anim_run),
    ("AnimeDash",        36, 2, anim_dash),
    ("AnimeBackDash",    32, 2, anim_backdash),
    ("AnimeJump",        36, 2, anim_jump),
    ("AnimeDoubleJump",  36, 2, anim_double_jump),
    ("AnimeFall",        48, 3, anim_fall),
    ("AnimeLand",        36, 2, anim_land),
    ("AnimeSlide",       40, 2, anim_slide),
    ("AnimeWallRun",     32, 2, anim_wall_run),
]


def render_preview(scene, arm_obj, anim_name, frame, filename):
    scene.frame_set(frame)
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.display.shading.color_type = 'TEXTURE'
    scene.render.resolution_x = 380
    scene.render.resolution_y = 380

    if not scene.world:
        scene.world = bpy.data.worlds.new("World")
    scene.world.use_nodes = False
    scene.world.color = (0.85, 0.88, 0.92)

    cam_obj = bpy.data.objects.get("PreviewCam")
    if not cam_obj:
        cam_data = bpy.data.cameras.new("PreviewCam")
        cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
        scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    torso_pb = arm_obj.pose.bones["Torso"]
    target = arm_obj.matrix_world @ torso_pb.head + Vector((0, 0, 0.5))
    cam_pos = target + Vector((6.2, -6.8, 1.4))
    cam_obj.location = cam_pos
    cam_obj.rotation_euler = (target - cam_pos).to_track_quat('-Z', 'Y').to_euler()

    scene.render.filepath = os.path.join(PREVIEW_DIR, filename)
    bpy.ops.render.render(write_still=True)


def main():
    scene, arm_obj, mesh_obj = build_clean_r6_character()

    preview_frames = {
        "AnimeIdle": 30,
        "AnimeRun": 1,
        "AnimeDash": 11,
        "AnimeSlide": 12,
    }

    actions = []
    for name, frame_end, step, eval_fn in ANIMS:
        act = bake_procedural_action(arm_obj, name, frame_end, eval_fn, step=step)
        actions.append((name, frame_end, act))
        if name in preview_frames:
            render_preview(scene, arm_obj, name, preview_frames[name], f"v2_{name}.png")

    # Push all 11 dense 60 FPS actions into NLA tracks so they all export into ONE clean FBX
    arm_obj.animation_data.action = None
    for name, frame_end, act in actions:
        track = arm_obj.animation_data.nla_tracks.new()
        track.name = name
        strip = track.strips.new(name=name, start=1, action=act)
        strip.frame_end = frame_end
        track.mute = False

    bpy.ops.object.select_all(action='DESELECT')
    arm_obj.select_set(True)
    mesh_obj.select_set(True)
    bpy.context.view_layer.objects.active = arm_obj

    single_fbx = os.path.join(OUT_DIR, "AnimeMovementPack_AAA.fbx")
    bpy.ops.export_scene.fbx(
        filepath=single_fbx,
        use_selection=True,
        bake_anim=True,
        bake_anim_use_all_bones=True,
        bake_anim_use_nla_strips=True,
        bake_anim_use_all_actions=False,
        bake_anim_simplify_factor=0.0,
        add_leaf_bones=False,
        apply_scale_options='FBX_SCALE_ALL',
        path_mode='COPY',
        embed_textures=True,
    )
    print("Exported v2 SINGLE FBX:", single_fbx)

    blend_path = os.path.join(OUT_DIR, "AnimeMovementStudio.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print("Saved v2 .blend:", blend_path)


main()
