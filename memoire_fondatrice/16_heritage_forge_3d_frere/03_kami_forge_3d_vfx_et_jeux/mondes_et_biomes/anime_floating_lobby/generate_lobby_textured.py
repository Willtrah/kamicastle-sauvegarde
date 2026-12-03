"""
Anime RPG Floating Island Lobby — Textured Edition Generator
Blender 4.5+ Python script.
Applies all 12 stylized hand-painted Anime RPG textures with per-face
material assignment, tuned UV tiling, and exports .blend, .glb, .fbx + renders.
"""
import argparse
import math
import random
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector, Euler


SEED = 2026

# Material indices (0..11)
MAT_STONE_FLOOR = 0
MAT_GRASS = 1
MAT_CLIFF_ROCK = 2
MAT_WALL_PLASTER = 3
MAT_DARK_WOOD = 4
MAT_WOOD_PLANKS = 5
MAT_ROOF_TILES = 6
MAT_RED_WOOD = 7
MAT_GOLDEN_METAL = 8
MAT_STONE_BRICKS = 9
MAT_ORNAMENTAL = 10
MAT_MAGIC_STONE = 11

MAT_SPECS = [
    ("Mat_01_StoneFloor", "01_STONE_FLOOR.png", 0.78, 0.0, 0.22),
    ("Mat_02_Grass", "02_GRASS.png", 0.85, 0.0, 0.085),
    ("Mat_03_CliffRock", "03_CLIFF_ROCK.png", 0.82, 0.0, 0.14),
    ("Mat_04_WallPlaster", "04_WALL_PLASTER.png", 0.80, 0.0, 0.30),
    ("Mat_05_DarkWood", "05_DARK_WOOD.png", 0.68, 0.0, 0.35),
    ("Mat_06_WoodPlanks", "06_WOOD_PLANKS.png", 0.72, 0.0, 0.32),
    ("Mat_07_RoofTiles", "07_ROOF_TILES.png", 0.52, 0.05, 0.32),
    ("Mat_08_RedPaintedWood", "08_RED_PAINTED_WOOD.png", 0.45, 0.0, 0.35),
    ("Mat_09_GoldenMetal", "09_GOLDEN_METAL.png", 0.28, 0.85, 0.45),
    ("Mat_10_StoneBricks", "10_STONE_BRICKS.png", 0.78, 0.0, 0.28),
    ("Mat_11_OrnamentalPattern", "11_ORNAMENTAL_PATTERN.png", 0.50, 0.15, 0.38),
    ("Mat_12_MagicStone", "12_MAGIC_STONE.png", 0.55, 0.15, 0.28),
]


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


def create_textured_materials(tex_dir: Path):
    materials = []
    for mat_name, filename, roughness, metallic, _uv_scale in MAT_SPECS:
        mat = bpy.data.materials.new(name=mat_name)
        mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Specular IOR Level" in bsdf.inputs:
            bsdf.inputs["Specular IOR Level"].default_value = 0.35

        tex_path = tex_dir / filename
        if not tex_path.is_file():
            raise FileNotFoundError(f"Missing texture: {tex_path}")
        tex_node = nt.nodes.new("ShaderNodeTexImage")
        img = bpy.data.images.load(str(tex_path), check_existing=True)
        img.colorspace_settings.name = "sRGB"
        img.pack()
        tex_node.image = img

        nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
        materials.append(mat)
    return materials


def finalize_mesh(bm, name, collection, materials, location=(0, 0, 0), rotation=(0, 0, 0), smooth=False):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    for m in materials:
        mesh.materials.append(m)

    # Box-projected UVs scaled per material slot for consistent texel density
    uv_layer = mesh.uv_layers.new(name="UVMap")
    for poly in mesh.polygons:
        n = poly.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        m_idx = poly.material_index if 0 <= poly.material_index < len(MAT_SPECS) else 0
        uv_scale = MAT_SPECS[m_idx][4]
        for loop_idx in poly.loop_indices:
            v = mesh.vertices[mesh.loops[loop_idx].vertex_index].co
            if az >= ax and az >= ay:
                uv_layer.data[loop_idx].uv = (v.x * uv_scale, v.y * uv_scale)
            elif ax >= ay and ax >= az:
                uv_layer.data[loop_idx].uv = (v.y * uv_scale, v.z * uv_scale)
            else:
                uv_layer.data[loop_idx].uv = (v.x * uv_scale, v.z * uv_scale)

    if smooth:
        for poly in mesh.polygons:
            poly.use_smooth = True

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")
    collection.objects.link(obj)
    return obj


def _assign_mat(faces, mat_idx):
    for f in faces:
        f.material_index = mat_idx


def add_box(bm, center, size, rot_z=0.0, mat_idx=0):
    sx, sy, sz = size
    mat_scale = Matrix.Diagonal((sx, sy, sz, 1.0))
    mat_rot = Matrix.Rotation(rot_z, 4, "Z")
    mat_loc = Matrix.Translation(Vector(center))
    res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat_loc @ mat_rot @ mat_scale)
    verts = set(res["verts"])
    faces = [f for f in bm.faces if all(v in verts for v in f.verts)]
    _assign_mat(faces, mat_idx)


def add_cylinder(bm, center, radius_bottom, radius_top, height, segments=16, rot_euler=(0, 0, 0), mat_idx=0):
    mat_rot = Euler(rot_euler, "XYZ").to_matrix().to_4x4()
    mat_loc = Matrix.Translation(Vector(center))
    res = bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segments,
        radius1=radius_bottom,
        radius2=radius_top,
        depth=height,
        matrix=mat_loc @ mat_rot,
    )
    verts = set(res["verts"])
    faces = [f for f in bm.faces if all(v in verts for v in f.verts)]
    _assign_mat(faces, mat_idx)


def add_stair_flight(bm, start_pos, end_pos, width, step_height=0.28, cheek_walls=True,
                     cheek_width=0.6, cheek_extra_h=0.6, tread_mat=MAT_STONE_FLOOR, cheek_mat=MAT_STONE_BRICKS):
    p0 = Vector(start_pos)
    p1 = Vector(end_pos)
    delta = p1 - p0
    horiz = Vector((delta.x, delta.y, 0.0))
    horiz_len = horiz.length
    rise = delta.z
    if horiz_len < 0.1:
        return
    num_steps = max(2, int(math.ceil(abs(rise) / step_height)))
    angle = math.atan2(horiz.y, horiz.x)
    step_run = horiz_len / num_steps
    dir_xy = horiz.normalized()

    for i in range(num_steps):
        t = (i + 0.5) / num_steps
        step_top_z = p0.z + rise * ((i + 1) / num_steps)
        base_z = min(p0.z, p1.z) - 0.5
        h = step_top_z - base_z
        cx = p0.x + dir_xy.x * (horiz_len * t)
        cy = p0.y + dir_xy.y * (horiz_len * t)
        cz = base_z + h * 0.5
        add_box(bm, (cx, cy, cz), (step_run * 1.02, width, h), rot_z=angle, mat_idx=tread_mat)

    if cheek_walls:
        perp = Vector((-dir_xy.y, dir_xy.x, 0.0))
        for side in (-1.0, 1.0):
            offset = perp * (side * (width * 0.5 + cheek_width * 0.5))
            segs = 4
            for s in range(segs):
                st = (s + 0.5) / segs
                sx = p0.x + dir_xy.x * (horiz_len * st) + offset.x
                sy = p0.y + dir_xy.y * (horiz_len * st) + offset.y
                top_z = p0.z + rise * ((s + 1) / segs) + cheek_extra_h
                b_z = min(p0.z, p1.z) - 0.5
                sh = top_z - b_z
                add_box(bm, (sx, sy, b_z + sh * 0.5), (horiz_len / segs * 1.02, cheek_width, sh), rot_z=angle, mat_idx=cheek_mat)


def add_curved_japanese_roof(bm, center, width, depth, height, eave_overhang=2.2, curve_lift=0.9,
                             ridge_height=0.8, rot_z=0.0, roof_mat=MAT_ROOF_TILES, ridge_mat=MAT_DARK_WOOD, finial_mat=MAT_GOLDEN_METAL):
    mat_rot = Matrix.Rotation(rot_z, 4, "Z")
    mat_loc = Matrix.Translation(Vector(center))
    xform = mat_loc @ mat_rot

    hx = width * 0.5 + eave_overhang
    hy = depth * 0.5 + eave_overhang
    nx = 8
    ny = 6

    def roof_point(u, v_signed):
        av = abs(v_signed)
        slope = (1.0 - av) ** 1.65
        corner_lift = curve_lift * (abs(u) ** 2.2) * (av ** 1.8)
        z = height * slope + corner_lift
        x = u * hx * (1.0 + 0.05 * (av ** 2) * (abs(u) ** 2))
        y = v_signed * hy
        return Vector((x, y, z))

    thickness = 0.35
    top_grid = {}
    bot_grid = {}
    for ix in range(nx + 1):
        u = -1.0 + 2.0 * (ix / nx)
        for iy in range(-ny, ny + 1):
            v = iy / ny
            pt = roof_point(u, v)
            top_grid[(ix, iy)] = bm.verts.new(xform @ (pt + Vector((0, 0, thickness))))
            bot_grid[(ix, iy)] = bm.verts.new(xform @ pt)

    for ix in range(nx):
        for iy in range(-ny, ny):
            f_top = bm.faces.new((
                top_grid[(ix, iy)],
                top_grid[(ix + 1, iy)],
                top_grid[(ix + 1, iy + 1)],
                top_grid[(ix, iy + 1)],
            ))
            f_top.material_index = roof_mat
            f_bot = bm.faces.new((
                bot_grid[(ix, iy)],
                bot_grid[(ix, iy + 1)],
                bot_grid[(ix + 1, iy + 1)],
                bot_grid[(ix + 1, iy)],
            ))
            f_bot.material_index = ridge_mat

    for ix in range(nx):
        f1 = bm.faces.new((bot_grid[(ix, -ny)], bot_grid[(ix + 1, -ny)], top_grid[(ix + 1, -ny)], top_grid[(ix, -ny)]))
        f1.material_index = finial_mat
        f2 = bm.faces.new((bot_grid[(ix + 1, ny)], bot_grid[(ix, ny)], top_grid[(ix, ny)], top_grid[(ix + 1, ny)]))
        f2.material_index = finial_mat

    for iy in range(-ny, ny):
        f3 = bm.faces.new((bot_grid[(0, iy + 1)], bot_grid[(0, iy)], top_grid[(0, iy)], top_grid[(0, iy + 1)]))
        f3.material_index = finial_mat
        f4 = bm.faces.new((bot_grid[(nx, iy)], bot_grid[(nx, iy + 1)], top_grid[(nx, iy + 1)], top_grid[(nx, iy)]))
        f4.material_index = finial_mat

    ridge_w = width + eave_overhang * 1.9
    ridge_z = height + thickness + ridge_height * 0.45
    rx_segs = 6
    for s in range(rx_segs):
        u0 = -1.0 + 2.0 * (s + 0.5) / rx_segs
        lift = 0.45 * (abs(u0) ** 3)
        p = xform @ Vector((u0 * ridge_w * 0.5, 0.0, ridge_z + lift))
        add_box(bm, p, (ridge_w / rx_segs * 1.04, 0.65, ridge_height), rot_z=rot_z, mat_idx=ridge_mat)

    for side in (-1.0, 1.0):
        hp = xform @ Vector((side * (ridge_w * 0.5 + 0.35), 0.0, ridge_z + 0.85))
        add_box(bm, hp, (0.7, 0.75, ridge_height * 1.3), rot_z=rot_z, mat_idx=finial_mat)


def add_torii_gate(bm, center, width=6.0, height=7.5, rot_z=0.0):
    mat_rot = Matrix.Rotation(rot_z, 4, "Z")
    mat_loc = Matrix.Translation(Vector(center))
    xform = mat_loc @ mat_rot

    pillar_r = max(0.28, width * 0.055)
    span = width * 0.5
    pillar_h = height * 0.86

    for side in (-1.0, 1.0):
        p_plinth = xform @ Vector((side * span, 0.0, 0.45))
        add_cylinder(bm, p_plinth, pillar_r * 1.75, pillar_r * 1.45, 0.9, segments=10, rot_euler=(0, 0, rot_z), mat_idx=MAT_STONE_BRICKS)
        p_pil = xform @ Vector((side * span, 0.0, 0.9 + pillar_h * 0.5))
        add_cylinder(bm, p_pil, pillar_r * 1.1, pillar_r * 0.85, pillar_h, segments=12, rot_euler=(0, 0, rot_z), mat_idx=MAT_RED_WOOD)

    nuki_z = height * 0.66
    add_box(bm, xform @ Vector((0.0, 0.0, nuki_z)), (width + pillar_r * 5.0, pillar_r * 1.1, pillar_r * 1.3), rot_z=rot_z, mat_idx=MAT_RED_WOOD)

    strut_h = height * 0.22
    add_box(bm, xform @ Vector((0.0, 0.0, nuki_z + strut_h * 0.5)), (pillar_r * 1.3, pillar_r * 1.2, strut_h), rot_z=rot_z, mat_idx=MAT_GOLDEN_METAL)

    kasagi_w = width + pillar_r * 8.5
    segs = 7
    for i in range(segs):
        u = -1.0 + 2.0 * ((i + 0.5) / segs)
        lift = (height * 0.08) * (u ** 2)
        kz = height * 0.92 + lift
        add_box(bm, xform @ Vector((u * kasagi_w * 0.46, 0.0, kz - pillar_r * 0.55)),
                (kasagi_w / segs * 1.05, pillar_r * 1.9, pillar_r * 1.0), rot_z=rot_z, mat_idx=MAT_RED_WOOD)
        add_box(bm, xform @ Vector((u * kasagi_w * 0.5, 0.0, kz + pillar_r * 0.35)),
                (kasagi_w / segs * 1.08, pillar_r * 2.5, pillar_r * 1.1), rot_z=rot_z, mat_idx=MAT_DARK_WOOD)


def add_portal_arch(bm, center, width=6.5, height=9.0, rot_z=0.0):
    mat_rot = Matrix.Rotation(rot_z, 4, "Z")
    mat_loc = Matrix.Translation(Vector(center))
    xform = mat_loc @ mat_rot

    add_box(bm, xform @ Vector((0, 0, 0.25)), (width + 4.2, 3.8, 0.5), rot_z=rot_z, mat_idx=MAT_STONE_BRICKS)
    add_box(bm, xform @ Vector((0, 0, 0.60)), (width + 3.0, 2.8, 0.3), rot_z=rot_z, mat_idx=MAT_MAGIC_STONE)

    pylon_w = width * 0.22
    pylon_d = 1.8
    span = width * 0.5 + pylon_w * 0.5
    pylon_h = height * 0.85

    for side in (-1.0, 1.0):
        add_box(bm, xform @ Vector((side * span, 0, 1.4)), (pylon_w * 1.25, pylon_d * 1.2, 1.6), rot_z=rot_z, mat_idx=MAT_STONE_BRICKS)
        add_box(bm, xform @ Vector((side * span, 0, 0.75 + pylon_h * 0.5)), (pylon_w, pylon_d, pylon_h), rot_z=rot_z, mat_idx=MAT_MAGIC_STONE)
        add_box(bm, xform @ Vector((side * (width * 0.5 - 0.15), 0, 0.75 + pylon_h * 0.48)), (0.65, 1.1, pylon_h * 0.92), rot_z=rot_z, mat_idx=MAT_GOLDEN_METAL)
        add_box(bm, xform @ Vector((side * (span + pylon_w * 0.55), 0, height * 0.72)), (pylon_w * 0.8, 1.0, 1.4), rot_z=rot_z, mat_idx=MAT_GOLDEN_METAL)

    crown_w = width + pylon_w * 3.6
    segs = 9
    for i in range(segs):
        u = -1.0 + 2.0 * ((i + 0.5) / segs)
        lift = (height * 0.11) * (u ** 2)
        z_base = height * 0.88 + lift
        add_box(bm, xform @ Vector((u * crown_w * 0.48, 0, z_base)),
                (crown_w / segs * 1.06, 2.1, 0.85), rot_z=rot_z, mat_idx=MAT_MAGIC_STONE)
        add_box(bm, xform @ Vector((u * crown_w * 0.52, 0, z_base + 0.95)),
                (crown_w / segs * 1.08, 2.6, 0.75), rot_z=rot_z, mat_idx=MAT_ROOF_TILES)

    add_box(bm, xform @ Vector((0, 0, height * 0.98)), (1.8, 2.3, 1.8), rot_z=rot_z, mat_idx=MAT_GOLDEN_METAL)


def add_accessible_building(bm, center, width, depth, wall_h, door_w=2.8, door_h=3.4, rot_z=0.0,
                            two_story=False, veranda=False, awning=False, sacred=False):
    mat_rot = Matrix.Rotation(rot_z, 4, "Z")
    mat_loc = Matrix.Translation(Vector(center))
    xform = mat_loc @ mat_rot

    wt = 0.45
    found_h = 0.55 if veranda else 0.35
    pad = 1.6 if veranda else 0.4
    pillar_mat = MAT_RED_WOOD if sacred else MAT_DARK_WOOD
    floor_mat = MAT_WOOD_PLANKS if (veranda or not sacred) else MAT_STONE_FLOOR

    add_box(bm, xform @ Vector((0, 0, found_h * 0.5)), (width + pad * 2, depth + pad * 2, found_h), rot_z=rot_z, mat_idx=floor_mat)
    add_box(bm, xform @ Vector((0, -depth * 0.5 - pad - 0.5, found_h * 0.28)), (door_w + 1.4, 1.1, found_h * 0.55), rot_z=rot_z, mat_idx=MAT_STONE_FLOOR)

    add_box(bm, xform @ Vector((0, depth * 0.5 - wt * 0.5, found_h + wall_h * 0.5)), (width, wt, wall_h), rot_z=rot_z, mat_idx=MAT_WALL_PLASTER)
    side_len = depth - wt * 2
    for sx in (-1.0, 1.0):
        add_box(bm, xform @ Vector((sx * (width * 0.5 - wt * 0.5), 0, found_h + wall_h * 0.5)), (wt, side_len, wall_h), rot_z=rot_z, mat_idx=MAT_WALL_PLASTER)

    seg_w = (width - door_w) * 0.5
    if seg_w > 0.2:
        for sx in (-1.0, 1.0):
            wx = sx * (door_w * 0.5 + seg_w * 0.5)
            add_box(bm, xform @ Vector((wx, -depth * 0.5 + wt * 0.5, found_h + wall_h * 0.5)), (seg_w, wt, wall_h), rot_z=rot_z, mat_idx=MAT_WALL_PLASTER)
    lintel_h = wall_h - door_h
    if lintel_h > 0.15:
        add_box(bm, xform @ Vector((0, -depth * 0.5 + wt * 0.5, found_h + door_h + lintel_h * 0.5)), (door_w, wt, lintel_h), rot_z=rot_z, mat_idx=MAT_ORNAMENTAL if sacred else MAT_DARK_WOOD)

    for sx in (-1.0, 1.0):
        for sy in (-1.0, 1.0):
            add_box(bm, xform @ Vector((sx * (width * 0.5), sy * (depth * 0.5), found_h + wall_h * 0.5)), (0.55, 0.55, wall_h + 0.1), rot_z=rot_z, mat_idx=pillar_mat)

    if awning:
        add_box(bm, xform @ Vector((0, -depth * 0.5 - 1.1, found_h + door_h + 0.45)), (width * 0.95, 2.2, 0.28), rot_z=rot_z, mat_idx=MAT_ORNAMENTAL)

    if veranda:
        for sx in (-1.0, 1.0):
            for sy in (-1.0, 1.0):
                px = sx * (width * 0.5 + pad * 0.78)
                py = sy * (depth * 0.5 + pad * 0.78)
                add_cylinder(bm, xform @ Vector((px, py, found_h + wall_h * 0.5)), 0.24, 0.22, wall_h, segments=8, rot_euler=(0, 0, rot_z), mat_idx=pillar_mat)

    roof_base_z = found_h + wall_h
    if two_story:
        add_curved_japanese_roof(bm, xform @ Vector((0, 0, roof_base_z - 0.3)), width + 1.0, depth + 1.0,
                                 height=1.8, eave_overhang=1.8, curve_lift=0.6, ridge_height=0.3, rot_z=rot_z)
        u_w, u_d, u_h = width * 0.72, depth * 0.72, wall_h * 0.78
        u_z = roof_base_z + 1.1
        add_box(bm, xform @ Vector((0, 0, u_z + u_h * 0.5)), (u_w, u_d, u_h), rot_z=rot_z, mat_idx=MAT_ORNAMENTAL if sacred else MAT_WALL_PLASTER)
        add_curved_japanese_roof(bm, xform @ Vector((0, 0, u_z + u_h)), u_w, u_d,
                                 height=2.8, eave_overhang=2.0, curve_lift=0.85, ridge_height=0.7, rot_z=rot_z)
    else:
        add_curved_japanese_roof(bm, xform @ Vector((0, 0, roof_base_z)), width + (pad * 1.4 if veranda else 0.4),
                                 depth + (pad * 1.4 if veranda else 0.4),
                                 height=3.0, eave_overhang=2.0, curve_lift=0.8, ridge_height=0.65, rot_z=rot_z)


def add_arched_bridge(bm, start_pos, end_pos, width=4.2, arch_height=1.8, rail_height=0.95):
    p0 = Vector(start_pos)
    p1 = Vector(end_pos)
    delta = p1 - p0
    horiz = Vector((delta.x, delta.y, 0.0))
    length = horiz.length
    if length < 0.5:
        return
    angle = math.atan2(horiz.y, horiz.x)
    dir_xy = horiz.normalized()
    perp = Vector((-dir_xy.y, dir_xy.x, 0.0))

    segs = max(8, int(length / 1.6))
    deck_thick = 0.55

    for i in range(segs):
        t0 = i / segs
        t1 = (i + 1) / segs
        tm = (t0 + t1) * 0.5
        z_arch = 4.0 * arch_height * tm * (1.0 - tm)
        z_mid = p0.z + delta.z * tm + z_arch
        z_next = p0.z + delta.z * t1 + 4.0 * arch_height * t1 * (1.0 - t1)
        z_prev = p0.z + delta.z * t0 + 4.0 * arch_height * t0 * (1.0 - t0)
        seg_len = length / segs * 1.06

        cx = p0.x + dir_xy.x * (length * tm)
        cy = p0.y + dir_xy.y * (length * tm)
        pitch = math.atan2(z_next - z_prev, length / segs)
        mat_loc = Matrix.Translation(Vector((cx, cy, z_mid - deck_thick * 0.5)))
        mat_rot = Matrix.Rotation(angle, 4, "Z") @ Matrix.Rotation(-pitch, 4, "Y")
        mat_scale = Matrix.Diagonal((seg_len, width, deck_thick, 1.0))
        res = bmesh.ops.create_cube(bm, size=1.0, matrix=mat_loc @ mat_rot @ mat_scale)
        verts = set(res["verts"])
        _assign_mat([f for f in bm.faces if all(v in verts for v in f.verts)], MAT_WOOD_PLANKS)

        for side in (-1.0, 1.0):
            rx = cx + perp.x * (side * (width * 0.5 - 0.18))
            ry = cy + perp.y * (side * (width * 0.5 - 0.18))
            rm_loc = Matrix.Translation(Vector((rx, ry, z_mid + rail_height)))
            res_r = bmesh.ops.create_cube(bm, size=1.0, matrix=rm_loc @ mat_rot @ Matrix.Diagonal((seg_len, 0.22, 0.18, 1.0)))
            rv = set(res_r["verts"])
            _assign_mat([f for f in bm.faces if all(v in rv for v in f.verts)], MAT_RED_WOOD)

            mm_loc = Matrix.Translation(Vector((rx, ry, z_mid + rail_height * 0.5)))
            res_m = bmesh.ops.create_cube(bm, size=1.0, matrix=mm_loc @ mat_rot @ Matrix.Diagonal((seg_len, 0.16, 0.14, 1.0)))
            mv = set(res_m["verts"])
            _assign_mat([f for f in bm.faces if all(v in mv for v in f.verts)], MAT_DARK_WOOD)

            if i % 2 == 0 or i == segs - 1:
                add_box(bm, (rx, ry, z_mid + rail_height * 0.55), (0.28, 0.28, rail_height + 0.25), rot_z=angle, mat_idx=MAT_RED_WOOD)
                add_box(bm, (rx, ry, z_mid + rail_height + 0.25), (0.34, 0.34, 0.22), rot_z=angle, mat_idx=MAT_GOLDEN_METAL)

    for end_pt in (p0, p1):
        add_box(bm, (end_pt.x, end_pt.y, end_pt.z - 0.7), (2.2, width + 1.2, 1.4), rot_z=angle, mat_idx=MAT_STONE_BRICKS)
        for side in (-1.0, 1.0):
            px = end_pt.x + perp.x * (side * (width * 0.5 + 0.85))
            py = end_pt.y + perp.y * (side * (width * 0.5 + 0.85))
            add_box(bm, (px, py, end_pt.z + 0.65), (1.0, 1.0, 1.3), rot_z=angle, mat_idx=MAT_STONE_BRICKS)


def add_floating_rock_body(bm, center_xy, radius_x, radius_y, top_z, bottom_z, seed_val=1,
                           rim_segments=24, rings=5, top_mat=MAT_GRASS, cliff_mat=MAT_CLIFF_ROCK):
    rng = random.Random(seed_val)
    cx, cy = center_xy

    ring_verts = []
    for r_idx in range(rings):
        t = r_idx / (rings - 1)
        if t < 0.25:
            scale = 1.0 - 0.08 * (t / 0.25)
        else:
            scale = 0.92 * ((1.0 - (t - 0.25) / 0.75) ** 0.82)
        scale = max(0.06, scale)
        z_base = top_z + (bottom_z - top_z) * (t ** 1.15)

        row = []
        for s in range(rim_segments):
            ang = 2.0 * math.pi * (s / rim_segments)
            n1 = math.sin(ang * 3.0 + seed_val) * 0.12
            n2 = math.cos(ang * 7.0 - seed_val * 1.7) * 0.07
            jitter = rng.uniform(-0.06, 0.08)
            r_mod = scale * (1.0 + n1 + n2 + jitter)
            vx = cx + math.cos(ang) * radius_x * r_mod
            vy = cy + math.sin(ang) * radius_y * r_mod
            vz = z_base + (rng.uniform(-1.4, 1.2) if 0 < r_idx < rings - 1 else 0.0)
            row.append(bm.verts.new((vx, vy, vz)))
        ring_verts.append(row)

    top_center = bm.verts.new((cx, cy, top_z))
    for s in range(rim_segments):
        s_next = (s + 1) % rim_segments
        f = bm.faces.new((top_center, ring_verts[0][s], ring_verts[0][s_next]))
        f.material_index = top_mat

    for r_idx in range(rings - 1):
        for s in range(rim_segments):
            s_next = (s + 1) % rim_segments
            f = bm.faces.new((
                ring_verts[r_idx][s],
                ring_verts[r_idx + 1][s],
                ring_verts[r_idx + 1][s_next],
                ring_verts[r_idx][s_next],
            ))
            f.material_index = cliff_mat

    bot_tip = bm.verts.new((cx + rng.uniform(-2.0, 2.0), cy + rng.uniform(-2.0, 2.0), bottom_z - 3.5))
    for s in range(rim_segments):
        s_next = (s + 1) % rim_segments
        f = bm.faces.new((ring_verts[-1][s], bot_tip, ring_verts[-1][s_next]))
        f.material_index = cliff_mat


def add_cliff_buttress_ring(bm, center_xy, radius_x, radius_y, top_z, count=20, seed_val=10):
    rng = random.Random(seed_val)
    cx, cy = center_xy
    for i in range(count):
        ang = 2.0 * math.pi * (i / count) + rng.uniform(-0.10, 0.10)
        rx = cx + math.cos(ang) * (radius_x * rng.uniform(0.92, 1.02))
        ry = cy + math.sin(ang) * (radius_y * rng.uniform(0.92, 1.02))
        h = rng.uniform(12.0, 26.0)
        w = rng.uniform(5.0, 10.5)
        top_offset = rng.uniform(-2.2, -0.4)
        add_cylinder(
            bm,
            (rx, ry, top_z + top_offset - h * 0.5),
            radius_bottom=w * 0.12,
            radius_top=w * 0.52,
            height=h,
            segments=7,
            rot_euler=(rng.uniform(-0.12, 0.12), rng.uniform(-0.12, 0.12), ang),
            mat_idx=MAT_CLIFF_ROCK,
        )


def build_map(tex_dir: Path):
    clear_scene()
    materials = create_textured_materials(tex_dir)

    col_terrain = get_or_create_collection("TERRAIN")
    col_structure = get_or_create_collection("STRUCTURE")
    col_bridges = get_or_create_collection("BRIDGES_PATHS")
    col_reserved = get_or_create_collection("RESERVED_SLOTS")
    col_review = get_or_create_collection("REVIEW")

    # 1. MAIN FLOATING ISLAND TERRAIN (Grass top + Cliff rock sides/underside)
    bm_island = bmesh.new()
    add_floating_rock_body(bm_island, (0, 0), radius_x=74.0, radius_y=72.0, top_z=-3.2, bottom_z=-38.0, seed_val=SEED, rim_segments=36, rings=6, top_mat=MAT_GRASS)
    add_cliff_buttress_ring(bm_island, (0, 0), radius_x=72.0, radius_y=70.0, top_z=-2.8, count=32, seed_val=SEED + 1)

    add_floating_rock_body(bm_island, (42, 38), radius_x=22.0, radius_y=20.0, top_z=13.6, bottom_z=-8.0, seed_val=SEED + 2, rim_segments=18, rings=4, top_mat=MAT_GRASS)
    add_cliff_buttress_ring(bm_island, (42, 38), radius_x=20.5, radius_y=18.5, top_z=13.2, count=12, seed_val=SEED + 3)

    add_floating_rock_body(bm_island, (0, 50), radius_x=28.0, radius_y=19.0, top_z=4.2, bottom_z=-4.0, seed_val=SEED + 4, rim_segments=20, rings=3, top_mat=MAT_GRASS)
    add_floating_rock_body(bm_island, (42, -8), radius_x=23.0, radius_y=23.0, top_z=2.2, bottom_z=-5.0, seed_val=SEED + 5, rim_segments=20, rings=3, top_mat=MAT_GRASS)
    add_floating_rock_body(bm_island, (-42, 10), radius_x=25.0, radius_y=22.0, top_z=1.6, bottom_z=-5.0, seed_val=SEED + 6, rim_segments=20, rings=3, top_mat=MAT_GRASS)
    add_floating_rock_body(bm_island, (-20, -38), radius_x=26.0, radius_y=22.0, top_z=-3.1, bottom_z=-11.0, seed_val=SEED + 7, rim_segments=18, rings=3, top_mat=MAT_GRASS)

    finalize_mesh(bm_island, "MainIsland_Terrain_Rock", col_terrain, materials, smooth=False)

    # 2. CENTRAL CIRCULAR PLAZA & SPAWN PLATFORM
    bm_plaza = bmesh.new()
    add_cylinder(bm_plaza, (0, 0, -1.4), 24.0, 23.0, 2.8, segments=36, mat_idx=MAT_STONE_FLOOR)
    add_cylinder(bm_plaza, (0, 0, 0.1), 23.2, 23.0, 0.25, segments=36, mat_idx=MAT_STONE_BRICKS)

    open_angles = [90, -11, 166, -120, 42, -90]
    for i in range(36):
        ang_deg = i * 10.0 - 180.0
        is_open = any(abs((ang_deg - oa + 180) % 360 - 180) < 16.0 for oa in open_angles)
        if not is_open:
            rad = math.radians(ang_deg)
            bx = math.cos(rad) * 22.3
            by = math.sin(rad) * 22.3
            add_box(bm_plaza, (bx, by, 0.55), (0.6, 3.6, 1.1), rot_z=rad, mat_idx=MAT_STONE_BRICKS)

    add_cylinder(bm_plaza, (0, 0, 0.22), 7.8, 7.5, 0.44, segments=16, mat_idx=MAT_STONE_BRICKS)
    add_cylinder(bm_plaza, (0, 0, 0.62), 5.8, 5.5, 0.36, segments=16, mat_idx=MAT_MAGIC_STONE)
    add_cylinder(bm_plaza, (0, 0, 0.82), 3.6, 3.6, 0.06, segments=24, mat_idx=MAT_GOLDEN_METAL)
    for ang_deg in (0, 90, 180, 270):
        rad = math.radians(ang_deg)
        sx0, sy0 = math.cos(rad) * 7.8, math.sin(rad) * 7.8
        sx1, sy1 = math.cos(rad) * 5.6, math.sin(rad) * 5.6
        add_stair_flight(bm_plaza, (sx0, sy0, 0.0), (sx1, sy1, 0.8), width=3.8, step_height=0.22, cheek_walls=False)

    finalize_mesh(bm_plaza, "Plaza_Central_Spawn", col_structure, materials)

    # 3. GRAND GUILD HALL
    bm_guild = bmesh.new()
    add_box(bm_guild, (0, 44, 4.5), (44.0, 32.0, 1.0), mat_idx=MAT_STONE_BRICKS)
    add_stair_flight(bm_guild, (0, 21.5, 0.0), (0, 26.0, 2.5), width=12.0, step_height=0.28, cheek_walls=True, cheek_width=1.0, cheek_extra_h=0.8)
    add_box(bm_guild, (0, 27.5, 1.25), (14.4, 3.4, 2.5), mat_idx=MAT_STONE_FLOOR)
    add_stair_flight(bm_guild, (0, 29.0, 2.5), (0, 33.5, 5.0), width=11.0, step_height=0.28, cheek_walls=True, cheek_width=1.0, cheek_extra_h=0.8)

    gx, gy, gz = 0.0, 48.0, 5.0
    gw, gd, gh = 32.0, 22.0, 11.5
    add_box(bm_guild, (gx, gy, gz + 0.35), (gw + 4.0, gd + 6.0, 0.7), mat_idx=MAT_WOOD_PLANKS)
    add_stair_flight(bm_guild, (gx, gy - gd * 0.5 - 4.2, gz), (gx, gy - gd * 0.5 - 2.6, gz + 0.7), width=10.0, step_height=0.24, cheek_walls=True, cheek_width=0.7)

    add_box(bm_guild, (gx, gy + gd * 0.5 - 0.4, gz + 0.7 + gh * 0.5), (gw, 0.8, gh), mat_idx=MAT_WALL_PLASTER)
    for sx in (-1.0, 1.0):
        add_box(bm_guild, (gx + sx * (gw * 0.5 - 0.4), gy, gz + 0.7 + gh * 0.5), (0.8, gd - 1.6, gh), mat_idx=MAT_WALL_PLASTER)

    door_w, door_h = 8.0, 6.5
    seg_w = (gw - door_w) * 0.5
    for sx in (-1.0, 1.0):
        add_box(bm_guild, (gx + sx * (door_w * 0.5 + seg_w * 0.5), gy - gd * 0.5 + 0.4, gz + 0.7 + gh * 0.5), (seg_w, 0.8, gh), mat_idx=MAT_WALL_PLASTER)
    add_box(bm_guild, (gx, gy - gd * 0.5 + 0.4, gz + 0.7 + door_h + (gh - door_h) * 0.5), (door_w, 0.8, gh - door_h), mat_idx=MAT_ORNAMENTAL)

    col_h = gh * 0.66
    for px in (-13.0, -7.5, -4.6, 4.6, 7.5, 13.0):
        add_cylinder(bm_guild, (px, gy - gd * 0.5 - 2.0, gz + 0.7 + col_h * 0.5), 0.55, 0.42, col_h, segments=12, mat_idx=MAT_RED_WOOD)

    for px in (-8.5, 8.5):
        for py_off in (-5.0, 0.0, 5.0):
            add_cylinder(bm_guild, (px, gy + py_off, gz + 0.7 + gh * 0.5), 0.45, 0.36, gh, segments=10, mat_idx=MAT_DARK_WOOD)
    add_box(bm_guild, (gx, gy + 7.5, gz + 1.15), (14.0, 5.0, 0.9), mat_idx=MAT_ORNAMENTAL)
    add_stair_flight(bm_guild, (gx, gy + 3.6, gz + 0.7), (gx, gy + 5.1, gz + 1.6), width=5.0, step_height=0.25, cheek_walls=False, tread_mat=MAT_WOOD_PLANKS)
    for sx in (-1.0, 1.0):
        add_box(bm_guild, (gx + sx * 12.2, gy + 1.0, gz + 5.2), (6.0, 16.0, 0.45), mat_idx=MAT_WOOD_PLANKS)
        add_stair_flight(bm_guild, (gx + sx * 12.2, gy - 8.5, gz + 0.7), (gx + sx * 12.2, gy - 4.0, gz + 5.2), width=2.8, step_height=0.28, cheek_walls=False, tread_mat=MAT_WOOD_PLANKS)

    add_curved_japanese_roof(bm_guild, (gx, gy - 0.8, gz + 0.7 + gh * 0.65), gw + 2.5, gd + 4.5,
                             height=2.2, eave_overhang=2.8, curve_lift=1.0, ridge_height=0.4)
    add_box(bm_guild, (gx, gy, gz + 0.7 + gh + 1.4), (gw * 0.76, gd * 0.72, 2.8), mat_idx=MAT_ORNAMENTAL)
    add_curved_japanese_roof(bm_guild, (gx, gy, gz + 0.7 + gh + 2.8), gw * 0.78, gd * 0.74,
                             height=5.5, eave_overhang=3.4, curve_lift=1.5, ridge_height=1.2)

    finalize_mesh(bm_guild, "Guild_Hall_Complex", col_structure, materials)

    # 4. DIMENSIONAL PORTAL ZONE
    bm_portals = bmesh.new()
    px, py, pz = 42.0, -8.0, 3.0
    add_cylinder(bm_portals, (px, py, pz - 0.6), 21.0, 20.5, 1.2, segments=32, mat_idx=MAT_STONE_BRICKS)
    add_cylinder(bm_portals, (px + 2.0, py, pz + 0.20), 16.5, 16.2, 0.60, segments=32, mat_idx=MAT_STONE_FLOOR)

    add_portal_arch(bm_portals, (px + 11.5, py, pz + 0.5), width=8.5, height=12.0, rot_z=math.radians(-90))
    for ang_deg in (-52, -26, 26, 52):
        rad = math.radians(ang_deg)
        ax = px + math.cos(rad) * 12.5
        ay = py + math.sin(rad) * 12.5
        face_ang = math.atan2(py - ay, (px - 6.0) - ax) - math.pi * 0.5
        add_portal_arch(bm_portals, (ax, ay, pz + 0.5), width=5.6, height=8.2, rot_z=face_ang)

    add_stair_flight(bm_portals, (21.5, -4.2, 0.0), (27.5, -5.4, 3.0), width=8.5, step_height=0.28, cheek_walls=True, cheek_width=0.8, cheek_extra_h=0.65)
    add_box(bm_portals, (24.5, -4.8, 1.0), (7.0, 9.0, 2.0), rot_z=math.radians(-11), mat_idx=MAT_STONE_BRICKS)

    finalize_mesh(bm_portals, "Portal_Zone_Arches", col_structure, materials)

    # 5. DOJO & TRAINING COURTYARD
    bm_dojo = bmesh.new()
    dx, dy, dz = -40.0, 10.0, 2.5
    add_box(bm_dojo, (dx, dy, dz - 0.5), (30.0, 28.0, 1.0), mat_idx=MAT_STONE_FLOOR)
    for sy in (-1.0, 1.0):
        add_box(bm_dojo, (dx + 1.0, dy + sy * 12.5, dz + 0.35), (26.0, 3.0, 0.7), mat_idx=MAT_WOOD_PLANKS)
        add_box(bm_dojo, (dx + 1.0, dy + sy * 13.6, dz + 0.9), (26.0, 1.2, 1.8), mat_idx=MAT_STONE_BRICKS)
    add_box(bm_dojo, (dx + 1.5, dy, dz + 0.05), (16.0, 14.0, 0.12), mat_idx=MAT_WOOD_PLANKS)

    add_accessible_building(bm_dojo, (-54.5, dy, dz), width=16.0, depth=13.0, wall_h=5.2,
                            door_w=6.0, door_h=4.0, rot_z=math.radians(90), two_story=False, veranda=True)

    add_stair_flight(bm_dojo, (-21.5, 5.2, 0.0), (-26.5, 6.6, 2.5), width=7.5, step_height=0.26, cheek_walls=True, cheek_width=0.75)
    add_torii_gate(bm_dojo, (-25.5, 6.3, 2.5), width=7.0, height=7.2, rot_z=math.radians(74))

    finalize_mesh(bm_dojo, "Dojo_Training_Courtyard", col_structure, materials)

    # 6. COMMERCIAL DISTRICT
    bm_comm = bmesh.new()
    cx, cy, cz = -20.0, -38.0, -2.5
    add_box(bm_comm, (cx, cy, cz - 0.5), (38.0, 30.0, 1.0), mat_idx=MAT_STONE_FLOOR)
    add_box(bm_comm, (cx + 2.0, cy + 11.0, cz + 0.5), (32.0, 8.0, 1.0), mat_idx=MAT_STONE_BRICKS)

    shops = [
        ((-33.0, -31.5, cz), 8.2, 6.8, 4.0, math.radians(-12), True, True),
        ((-22.5, -27.5, cz + 0.8), 8.5, 6.6, 4.2, math.radians(0), False, True),
        ((-10.5, -29.5, cz + 0.8), 7.8, 6.4, 4.0, math.radians(18), True, False),
        ((-32.0, -46.5, cz), 9.0, 7.2, 4.2, math.radians(-168), False, True),
        ((-11.5, -46.5, cz), 8.4, 6.8, 4.0, math.radians(168), True, True),
    ]
    for pos, sw, sd, sh, rz, two_s, awn in shops:
        add_accessible_building(bm_comm, pos, width=sw, depth=sd, wall_h=sh,
                                door_w=2.6, door_h=3.1, rot_z=rz, two_story=two_s, veranda=False, awning=awn)

    add_stair_flight(bm_comm, (-11.0, -19.0, 0.0), (-14.5, -24.5, -1.7), width=6.0, step_height=0.25, cheek_walls=True, cheek_width=0.6)
    add_box(bm_comm, (-35.5, -15.0, -0.4), (5.0, 16.0, 1.0), rot_z=math.radians(6), mat_idx=MAT_STONE_FLOOR)
    add_stair_flight(bm_comm, (-34.5, -25.0, -2.5), (-35.2, -19.0, 0.0), width=4.4, step_height=0.28, cheek_walls=True, cheek_width=0.5)
    add_stair_flight(bm_comm, (-35.8, -10.5, 0.0), (-36.5, -3.5, 2.5), width=4.4, step_height=0.28, cheek_walls=True, cheek_width=0.5)

    finalize_mesh(bm_comm, "Commercial_District", col_structure, materials)

    # 7. UPPER SANCTUARY / SHRINE
    bm_shrine = bmesh.new()
    sx, sy, sz = 42.0, 38.0, 14.5
    add_box(bm_shrine, (sx, sy, sz - 0.5), (26.0, 24.0, 1.0), mat_idx=MAT_STONE_BRICKS)
    add_box(bm_shrine, (sx + 2.0, sy + 2.0, sz + 0.35), (18.0, 16.0, 0.7), mat_idx=MAT_STONE_FLOOR)

    add_accessible_building(bm_shrine, (sx + 3.0, sy + 3.0, sz + 0.7), width=12.0, depth=10.5, wall_h=5.2,
                            door_w=3.6, door_h=3.8, rot_z=math.radians(-45), two_story=True, veranda=True, sacred=True)
    add_cylinder(bm_shrine, (sx + 3.0, sy + 3.0, sz + 16.5), 0.35, 0.08, 4.5, segments=8, mat_idx=MAT_GOLDEN_METAL)

    add_stair_flight(bm_shrine, (16.0, 14.5, 0.0), (24.0, 21.8, 7.0), width=6.5, step_height=0.28, cheek_walls=True, cheek_width=0.75, cheek_extra_h=0.7)
    add_box(bm_shrine, (25.5, 23.2, 6.4), (8.5, 6.5, 1.2), rot_z=math.radians(42), mat_idx=MAT_STONE_FLOOR)
    add_stair_flight(bm_shrine, (27.2, 24.8, 7.0), (35.0, 31.8, 14.5), width=6.0, step_height=0.28, cheek_walls=True, cheek_width=0.75, cheek_extra_h=0.7)

    add_torii_gate(bm_shrine, (16.2, 14.7, 0.0), width=6.6, height=7.2, rot_z=math.radians(-48))
    add_torii_gate(bm_shrine, (25.5, 23.2, 7.0), width=6.0, height=6.8, rot_z=math.radians(-48))
    add_torii_gate(bm_shrine, (35.2, 32.0, 14.5), width=5.6, height=6.4, rot_z=math.radians(-48))

    add_stair_flight(bm_shrine, (19.5, 34.0, 5.0), (23.5, 26.0, 7.0), width=4.0, step_height=0.28, cheek_walls=True, cheek_width=0.5)

    finalize_mesh(bm_shrine, "Upper_Sanctuary_Shrine", col_structure, materials)

    # 8. SECONDARY FLOATING ISLANDS & CONNECTING BRIDGES
    bm_islets = bmesh.new()
    bm_bridges = bmesh.new()

    add_floating_rock_body(bm_islets, (0, -76), radius_x=15.0, radius_y=13.0, top_z=0.9, bottom_z=-19.0, seed_val=SEED + 20, rim_segments=20, rings=5, top_mat=MAT_GRASS)
    add_cliff_buttress_ring(bm_islets, (0, -76), radius_x=14.0, radius_y=12.0, top_z=0.6, count=10, seed_val=SEED + 21)
    add_cylinder(bm_islets, (0, -76, 1.15), 11.5, 11.0, 0.5, segments=24, mat_idx=MAT_STONE_FLOOR)
    add_torii_gate(bm_islets, (0, -68.0, 1.4), width=5.0, height=6.0, rot_z=0.0)
    for sx_i in (-3.2, 3.2):
        for sy_i in (-3.2, 3.2):
            add_cylinder(bm_islets, (sx_i, -78.0 + sy_i, 3.5), 0.32, 0.28, 4.2, segments=10, mat_idx=MAT_RED_WOOD)
    add_curved_japanese_roof(bm_islets, (0, -78.0, 5.6), 7.2, 7.2, height=2.6, eave_overhang=1.8, curve_lift=0.8, ridge_height=0.6)

    add_box(bm_bridges, (0, -34.0, -0.4), (7.5, 22.0, 0.8), mat_idx=MAT_WOOD_PLANKS)
    add_arched_bridge(bm_bridges, (0, -44.5, 0.0), (0, -64.5, 1.2), width=4.6, arch_height=2.2)

    add_floating_rock_body(bm_islets, (78, -14), radius_x=13.0, radius_y=12.0, top_z=4.4, bottom_z=-15.0, seed_val=SEED + 30, rim_segments=18, rings=4, top_mat=MAT_GRASS)
    add_cliff_buttress_ring(bm_islets, (78, -14), radius_x=12.0, radius_y=11.0, top_z=4.0, count=8, seed_val=SEED + 31)
    add_cylinder(bm_islets, (78, -14, 4.65), 9.5, 9.0, 0.5, segments=20, mat_idx=MAT_STONE_FLOOR)
    add_cylinder(bm_islets, (78, -14, 5.1), 5.5, 5.2, 0.4, segments=16, mat_idx=MAT_MAGIC_STONE)
    add_torii_gate(bm_islets, (71.5, -13.0, 4.9), width=4.8, height=5.8, rot_z=math.radians(90))
    add_arched_bridge(bm_bridges, (58.0, -10.0, 3.0), (68.5, -12.5, 4.9), width=4.0, arch_height=1.6)

    add_floating_rock_body(bm_islets, (-76, 12), radius_x=12.0, radius_y=11.5, top_z=3.9, bottom_z=-16.0, seed_val=SEED + 40, rim_segments=18, rings=4, top_mat=MAT_GRASS)
    add_cliff_buttress_ring(bm_islets, (-76, 12), radius_x=11.0, radius_y=10.5, top_z=3.5, count=8, seed_val=SEED + 41)
    add_cylinder(bm_islets, (-76, 12, 4.15), 8.5, 8.2, 0.5, segments=20, mat_idx=MAT_STONE_FLOOR)
    add_box(bm_islets, (-77, 12, 4.6), (5.0, 5.0, 0.4), mat_idx=MAT_WOOD_PLANKS)
    add_arched_bridge(bm_bridges, (-60.5, 10.5, 2.5), (-68.0, 12.0, 4.4), width=3.8, arch_height=1.5)

    add_box(bm_bridges, (-30.0, 30.0, 3.4), (5.0, 14.0, 0.8), rot_z=math.radians(-48), mat_idx=MAT_STONE_FLOOR)
    add_stair_flight(bm_bridges, (-36.0, 23.0, 2.5), (-22.0, 35.0, 5.0), width=4.4, step_height=0.28, cheek_walls=True, cheek_width=0.5)

    add_box(bm_bridges, (14.0, -29.0, -0.2), (24.0, 4.8, 0.9), rot_z=math.radians(17), mat_idx=MAT_STONE_FLOOR)
    add_stair_flight(bm_bridges, (26.0, -25.0, 3.0), (2.0, -32.5, -2.5), width=4.4, step_height=0.28, cheek_walls=True, cheek_width=0.5)

    finalize_mesh(bm_islets, "Secondary_Floating_Islets", col_terrain, materials)
    finalize_mesh(bm_bridges, "Bridges_And_Secondary_Paths", col_bridges, materials)

    # 9. SPACES RESERVED FOR FUTURE DECORATION
    bm_res = bmesh.new()
    for ang_deg in (20, 130, -50, -155):
        rad = math.radians(ang_deg)
        rx, ry = math.cos(rad) * 16.5, math.sin(rad) * 16.5
        add_box(bm_res, (rx, ry + 1.5, 0.25), (3.6, 0.4, 0.5), rot_z=rad, mat_idx=MAT_STONE_BRICKS)
        add_box(bm_res, (rx, ry - 1.5, 0.25), (3.6, 0.4, 0.5), rot_z=rad, mat_idx=MAT_STONE_BRICKS)
        add_box(bm_res, (rx + 1.6, ry, 0.25), (0.4, 2.6, 0.5), rot_z=rad, mat_idx=MAT_STONE_BRICKS)
        add_box(bm_res, (rx - 1.6, ry, 0.25), (0.4, 2.6, 0.5), rot_z=rad, mat_idx=MAT_STONE_BRICKS)
        add_box(bm_res, (rx, ry, 0.12), (2.8, 2.6, 0.2), rot_z=rad, mat_idx=MAT_GRASS)

    for sx_p in (-8.2, 8.2):
        add_box(bm_res, (sx_p, 23.0, 0.65), (2.4, 2.4, 1.3), mat_idx=MAT_STONE_BRICKS)
        add_box(bm_res, (sx_p, 23.0, 1.45), (1.8, 1.8, 0.3), mat_idx=MAT_GOLDEN_METAL)

    for mx, my in ((-23.0, -36.5), (-15.5, -36.5), (-23.0, -40.5), (-15.5, -40.5)):
        add_box(bm_res, (mx, my, -2.4), (3.2, 2.2, 0.2), mat_idx=MAT_WOOD_PLANKS)

    for ox, oy in ((37.0, 35.0), (41.0, 31.0)):
        add_box(bm_res, (ox, oy, 15.0), (1.6, 1.6, 1.0), mat_idx=MAT_STONE_BRICKS)

    finalize_mesh(bm_res, "Reserved_Decoration_Slots", col_reserved, materials)

    # 10. REVIEW CAMERAS & CELESTIAL DAYLIGHT RIG
    setup_review_rig(col_review)


def setup_review_rig(col_review):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.view_settings.view_transform = "AgX"

    world = bpy.data.worlds.new("Celestial_Sky_World")
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.55, 0.78, 0.96, 1.0)
        bg.inputs["Strength"].default_value = 0.95
    scene.world = world

    sun_data = bpy.data.lights.new("Celestial_Sun", type="SUN")
    sun_data.energy = 3.0
    sun_data.color = (1.0, 0.96, 0.88)
    sun_data.angle = math.radians(2.5)
    sun_obj = bpy.data.objects.new("Celestial_Sun", sun_data)
    sun_obj.rotation_euler = Euler((math.radians(48), math.radians(18), math.radians(-38)), "XYZ")
    col_review.objects.link(sun_obj)

    fill_data = bpy.data.lights.new("Celestial_Fill", type="SUN")
    fill_data.energy = 0.75
    fill_data.color = (0.72, 0.88, 1.0)
    fill_data.angle = math.radians(15.0)
    fill_obj = bpy.data.objects.new("Celestial_Fill", fill_data)
    fill_obj.rotation_euler = Euler((math.radians(115), math.radians(-10), math.radians(140)), "XYZ")
    col_review.objects.link(fill_obj)

    cam_specs = [
        ("Cam_Hero_3Quarter", (-128.0, -132.0, 56.0), (2.0, -4.0, -2.0), 30.0),
        ("Cam_TopDown", (0.0, -4.0, 245.0), (0.0, -4.0, 0.0), 34.0),
        ("Cam_Player_Spawn", (-4.0, -16.0, 3.2), (0.0, 40.0, 8.0), 28.0),
        ("Cam_Sanctuary_Portals", (-18.0, -26.0, 14.0), (42.0, 18.0, 10.0), 28.0),
        ("Cam_Dojo_Commercial", (-74.0, -74.0, 32.0), (-22.0, -12.0, 2.0), 30.0),
    ]
    for cname, loc, target, lens in cam_specs:
        cdata = bpy.data.cameras.new(cname)
        cdata.lens = lens
        cdata.clip_end = 1000.0
        cobj = bpy.data.objects.new(cname, cdata)
        cobj.location = Vector(loc)
        direction = Vector(target) - Vector(loc)
        cobj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        col_review.objects.link(cobj)


def export_runtime(out_dir: Path):
    exports_dir = out_dir / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)

    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH" and all(c.name != "REVIEW" for c in obj.users_collection):
            obj.select_set(True)

    glb_path = exports_dir / "anime_floating_lobby_textured.glb"
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
    )

    fbx_path = exports_dir / "anime_floating_lobby_textured.fbx"
    bpy.ops.export_scene.fbx(
        filepath=str(fbx_path),
        use_selection=True,
        apply_scale_options="FBX_SCALE_ALL",
        path_mode="COPY",
        embed_textures=True,
    )
    return glb_path, fbx_path


def render_previews(out_dir: Path):
    prev_dir = out_dir / "previews_textured"
    prev_dir.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    for obj in scene.objects:
        if obj.type == "CAMERA":
            scene.camera = obj
            scene.render.filepath = str(prev_dir / f"{obj.name}.png")
            bpy.ops.render.render(write_still=True)


def main():
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--render", action="store_true")
    parsed = parser.parse_args(args)

    out_dir = parsed.output.resolve()
    tex_dir = out_dir / "textures"
    build_map(tex_dir)

    blend_path = out_dir / "anime_floating_lobby_textured.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    glb_path, fbx_path = export_runtime(out_dir)

    if parsed.render:
        render_previews(out_dir)

    print(f"GENERATED_BLEND={blend_path}")
    print(f"GENERATED_GLB={glb_path}")
    print(f"GENERATED_FBX={fbx_path}")


if __name__ == "__main__":
    main()
