"""Blender reference controller for a constant-diameter Nyoibo.

Coordinates are metres, Z is the pole axis, and (0,0,0) is the hand pivot.
Call set_length after importing Goku_Nyoibo.blend. Engine ports should copy
the endpoint and hitbox math, while updating their own mesh and collider APIs.
"""
from mathutils import Vector

BASE_LENGTH = 1.80
CAP_LENGTH = 0.022
RADIUS = 0.0165


def endpoints(length, mode="tip"):
    if length < 0.15:
        raise ValueError("length must be at least 0.15 m")
    if mode == "tip":
        return -BASE_LENGTH / 2, -BASE_LENGTH / 2 + length
    if mode == "both":
        return -length / 2, length / 2
    raise ValueError("mode must be 'tip' or 'both'")


def set_length(bpy, length, mode="tip"):
    """Move fixed-profile ends and rewrite shaft UVs with stable 0.25 m density."""
    lo, hi = endpoints(length, mode)
    shaft = bpy.data.objects["Nyoibo_Shaft"]
    bottom = bpy.data.objects["Nyoibo_End_A"]
    top = bpy.data.objects["Nyoibo_End_B"]
    z0, z1 = lo + CAP_LENGTH, hi - CAP_LENGTH
    mesh = shaft.data
    half = len(mesh.vertices) // 2
    for i, v in enumerate(mesh.vertices):
        v.co.z = z0 if i < half else z1
    for poly in mesh.polygons:
        for loop_idx in poly.loop_indices:
            loop = mesh.loops[loop_idx]
            uv = mesh.uv_layers.active.data[loop_idx].uv
            uv.y = mesh.vertices[loop.vertex_index].co.z / 0.25
    mesh.update()
    # 0.5 mm seating overlap avoids a bright seam at grazing angles.
    bottom.location.z = lo + 0.0005
    top.location.z = hi - 0.0005
    for name, z in (("SOCKET_TIP_A", lo), ("SOCKET_TIP_B", hi)):
        bpy.data.objects[name].location.z = z
    hitbox = bpy.data.objects["HITBOX_Dynamic"]
    hitbox.location.z = (lo + hi) / 2
    hitbox["length_m"] = length
    hitbox["radius_m"] = RADIUS + 0.006
    hitbox["axis_z_min_m"] = lo
    hitbox["axis_z_max_m"] = hi
    shaft["current_length_m"] = length
    shaft["extension_mode"] = mode
    return {"min_z": lo, "max_z": hi, "hitbox_length": length, "hitbox_radius": RADIUS + 0.006}


def step_length(current, target, speed_m_per_s, dt):
    if speed_m_per_s <= 0 or dt < 0:
        raise ValueError("speed must be positive and dt nonnegative")
    delta = speed_m_per_s * dt
    return max(target, current - delta) if target < current else min(target, current + delta)
