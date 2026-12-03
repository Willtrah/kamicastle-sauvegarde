"""Procedural Stylized DBZ Desert Vegetation Kit (bmesh custom geometry).
Includes gnarled deadwood desert trees, hardy scrub bushes, desert agave, and dry grass tufts.
"""
import math
import random
from mathutils import Vector, Matrix
import bpy
import bmesh


def _finalize_foliage_mesh(bm: bmesh.types.BMesh, name: str, uv_scale: float = 0.4) -> bpy.types.Mesh:
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        for loop in face.loops:
            co = loop.vert.co
            loop[uv_layer].uv = (co.x * uv_scale + co.y * uv_scale, co.z * uv_scale)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    return mesh


def _loft_branch(bm: bmesh.types.BMesh, pts: list, radii: list, segs: int = 7, mat_index: int = 0):
    rings = []
    for i, (pt, rad) in enumerate(zip(pts, radii)):
        if i < len(pts) - 1:
            tang = (pts[i + 1] - pt).normalized()
        else:
            tang = (pt - pts[i - 1]).normalized()
        up = Vector((0, 0, 1)) if abs(tang.z) < 0.9 else Vector((1, 0, 0))
        side1 = tang.cross(up).normalized()
        side2 = tang.cross(side1).normalized()
        ring = []
        for k in range(segs):
            a = 2.0 * math.pi * (k / segs)
            v = pt + (side1 * math.cos(a) + side2 * math.sin(a)) * rad
            ring.append(bm.verts.new(v))
        rings.append(ring)

    for i in range(len(rings) - 1):
        for k in range(segs):
            k2 = (k + 1) % segs
            f = bm.faces.new((rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k]))
            f.material_index = mat_index

    tip = bm.verts.new(pts[-1] + (pts[-1] - pts[-2]).normalized() * radii[-1] * 0.6)
    for k in range(segs):
        k2 = (k + 1) % segs
        f = bm.faces.new((tip, rings[-1][k], rings[-1][k2]))
        f.material_index = mat_index


def _add_leaf_tuft(bm: bmesh.types.BMesh, center: Vector, scale: Vector, rng: random.Random, mat_index: int = 1):
    """Add a sculpted spiky stylized anime foliage cluster (faceted organic volume, not a sphere)."""
    sub = bmesh.new()
    bmesh.ops.create_icosphere(sub, subdivisions=1, radius=1.0)
    for v in sub.verts:
        p = v.co.copy()
        j = 0.72 + rng.uniform(0.0, 0.55)
        v.co = Vector((p.x * scale.x * j, p.y * scale.y * j, p.z * scale.z * j)) + center
    for f in sub.faces:
        f.material_index = mat_index
    tmp = bpy.data.meshes.new("_tmp_leaf")
    sub.to_mesh(tmp)
    sub.free()
    bm.from_mesh(tmp)
    bpy.data.meshes.remove(tmp)


def build_dry_twisted_tree(name: str, seed: int = 2001) -> dict:
    rng = random.Random(seed)
    bm = bmesh.new()

    # Gnarled wind-swept trunk
    trunk_pts = [
        Vector((0.0, 0.0, -0.3)),
        Vector((0.15, -0.08, 1.1)),
        Vector((0.55, 0.25, 2.3)),
        Vector((0.85, 0.55, 3.5)),
        Vector((1.35, 0.70, 4.5)),
    ]
    trunk_rad = [0.46, 0.34, 0.25, 0.18, 0.09]
    _loft_branch(bm, trunk_pts, trunk_rad, segs=8, mat_index=0)

    # Secondary gnarled branches
    branches = [
        ([trunk_pts[2], Vector((-0.25, 0.55, 3.1)), Vector((-0.95, 0.85, 3.8))], [0.18, 0.11, 0.05]),
        ([trunk_pts[3], Vector((1.55, -0.15, 4.1)), Vector((2.15, -0.35, 4.5))], [0.14, 0.09, 0.04]),
        ([trunk_pts[3], Vector((0.45, 1.35, 4.2)), Vector((0.35, 1.85, 4.7))], [0.13, 0.08, 0.04]),
    ]
    for bpts, brad in branches:
        _loft_branch(bm, bpts, brad, segs=6, mat_index=0)
        _add_leaf_tuft(bm, bpts[-1], Vector((0.85, 0.75, 0.48)), rng, mat_index=1)
    _add_leaf_tuft(bm, trunk_pts[-1], Vector((1.05, 0.90, 0.55)), rng, mat_index=1)

    mesh = _finalize_foliage_mesh(bm, name)
    return {"lod0": mesh, "lod1": mesh, "lod2": mesh, "col": None}


def build_scrub_bush(name: str, seed: int = 2002) -> dict:
    rng = random.Random(seed)
    bm = bmesh.new()
    for i in range(5):
        ang = (2.0 * math.pi * i) / 5.0 + rng.uniform(-0.2, 0.2)
        dist = rng.uniform(0.3, 0.7)
        pts = [
            Vector((0.0, 0.0, -0.1)),
            Vector((math.cos(ang) * dist * 0.6, math.sin(ang) * dist * 0.6, 0.55)),
            Vector((math.cos(ang) * dist * 1.3, math.sin(ang) * dist * 1.3, 1.05 + rng.uniform(-0.1, 0.25))),
        ]
        _loft_branch(bm, pts, [0.09, 0.06, 0.03], segs=5, mat_index=0)
        _add_leaf_tuft(bm, pts[-1], Vector((0.68, 0.62, 0.42)), rng, mat_index=1)
    mesh = _finalize_foliage_mesh(bm, name)
    return {"lod0": mesh, "lod1": mesh, "lod2": mesh, "col": None}


def build_desert_agave(name: str, seed: int = 2003) -> dict:
    rng = random.Random(seed)
    bm = bmesh.new()
    n_blades = 11
    for i in range(n_blades):
        ang = (2.0 * math.pi * i) / n_blades + rng.uniform(-0.12, 0.12)
        pitch = 0.45 + (i % 3) * 0.28
        length = rng.uniform(1.1, 1.65)
        w = 0.16
        ca, sa = math.cos(ang), math.sin(ang)
        perp_x, perp_y = -sa, ca
        # Curved tapered succulent blade (4 segments)
        rows = []
        for s in range(4):
            t = s / 3.0
            r_out = t * length * math.cos(pitch)
            z = t * length * math.sin(pitch) - (t * t) * 0.28
            bw = w * (1.0 - t * 0.85)
            thick = 0.05 * (1.0 - t * 0.7)
            c = Vector((ca * r_out, sa * r_out, z))
            v_l = bm.verts.new(c - Vector((perp_x * bw, perp_y * bw, 0.0)))
            v_m = bm.verts.new(c + Vector((0.0, 0.0, thick)))
            v_r = bm.verts.new(c + Vector((perp_x * bw, perp_y * bw, 0.0)))
            rows.append((v_l, v_m, v_r))
        for s in range(3):
            f1 = bm.faces.new((rows[s][0], rows[s][1], rows[s + 1][1], rows[s + 1][0]))
            f2 = bm.faces.new((rows[s][1], rows[s][2], rows[s + 1][2], rows[s + 1][1]))
            f1.material_index = 1
            f2.material_index = 1

    mesh = _finalize_foliage_mesh(bm, name)
    return {"lod0": mesh, "lod1": mesh, "lod2": mesh, "col": None}


def build_tuft_grass(name: str, seed: int = 2004) -> dict:
    rng = random.Random(seed)
    bm = bmesh.new()
    for i in range(9):
        ang = (2.0 * math.pi * i) / 9.0 + rng.uniform(-0.2, 0.2)
        h = rng.uniform(0.7, 1.2)
        lean = rng.uniform(0.35, 0.75)
        ca, sa = math.cos(ang), math.sin(ang)
        px, py = -sa, ca
        bx, by = ca * 0.15, sa * 0.15
        v0 = bm.verts.new((bx - px * 0.07, by - py * 0.07, -0.05))
        v1 = bm.verts.new((bx + px * 0.07, by + py * 0.07, -0.05))
        v2 = bm.verts.new((bx + ca * lean * 0.5 - px * 0.04, by + sa * lean * 0.5 - py * 0.04, h * 0.55))
        v3 = bm.verts.new((bx + ca * lean * 0.5 + px * 0.04, by + sa * lean * 0.5 + py * 0.04, h * 0.55))
        vt = bm.verts.new((bx + ca * lean, by + sa * lean, h))
        f1 = bm.faces.new((v0, v1, v3, v2))
        f2 = bm.faces.new((v2, v3, vt))
        f1.material_index = 1
        f2.material_index = 1

    mesh = _finalize_foliage_mesh(bm, name)
    return {"lod0": mesh, "lod1": mesh, "lod2": mesh, "col": None}


def generate_foliage_library() -> dict:
    return {
        "dry_twisted_tree_a": build_dry_twisted_tree("dry_twisted_tree_a", 2001),
        "scrub_bush_a": build_scrub_bush("scrub_bush_a", 2002),
        "desert_agave_a": build_desert_agave("desert_agave_a", 2003),
        "tuft_grass_a": build_tuft_grass("tuft_grass_a", 2004),
    }
