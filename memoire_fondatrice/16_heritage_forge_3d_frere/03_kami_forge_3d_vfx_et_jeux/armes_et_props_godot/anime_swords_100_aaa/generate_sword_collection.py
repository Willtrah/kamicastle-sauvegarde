"""Generate a 100-piece anime sword collection with local Blender only.

Run with Blender 4.5+:
  blender -b --factory-startup --python-exit-code 1 --python generate_sword_collection.py -- --output PATH --render --render-individual

The catalog is hand-curated data. This script builds original meshes from those
design cues; it does not fetch models, textures, or other external assets.
"""

import argparse
import json
import math
import os
import re
import sys
from pathlib import Path

import bpy
from mathutils import Vector


ROOT_DIR = Path(__file__).resolve().parent
PALETTE = {
    "steel": "#BBC4C8",
    "edge": "#E3E7E8",
    "gold": "#C9A84D",
    "dark": "#2A2B31",
    "leather": "#453A35",
    "ivory": "#E4DFD4",
}


def cli_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output", type=Path, default=ROOT_DIR)
    p.add_argument("--catalog", type=Path, default=ROOT_DIR / "catalog.json")
    p.add_argument("--seed", type=int, default=41)
    p.add_argument("--max-assets", type=int, default=0, help="Build only the first N entries for the vertical slice")
    p.add_argument("--render", action="store_true", help="Render contact sheets and hero previews")
    p.add_argument("--render-only", action="store_true", help="Refresh previews from an existing saved .blend")
    p.add_argument("--render-individual", action="store_true", help="Render a close three-quarter QA view for every weapon")
    return p.parse_args(argv)


def srgb_to_linear(v):
    v /= 255.0
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def color(hex_color):
    value = hex_color.lstrip("#")
    if len(value) != 6:
        value = "BBC4C8"
    rgb = [srgb_to_linear(int(value[i:i + 2], 16)) for i in (0, 2, 4)]
    return (*rgb, 1.0)


def slug(value):
    value = value.lower().replace("ō", "o").replace("ū", "u").replace("ā", "a")
    value = value.replace("’", "").replace("'", "").replace("&", "and")
    value = re.sub(r"[^a-z0-9]+", "_", value).strip("_")
    return value or "anime_sword"


def collection(name, parent=None):
    c = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(c)
    return c


def move_to_collection(obj, col):
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    col.objects.link(obj)


def root_empty(name, col, kind):
    o = bpy.data.objects.new(name, None)
    col.objects.link(o)
    o.empty_display_type = "PLAIN_AXES"
    o.empty_display_size = 0.13
    o["asset_role"] = kind
    return o


def parent_to(obj, root):
    obj.parent = root
    obj.matrix_parent_inverse.identity()


def material(name, hex_color, metallic=0.0, roughness=0.45, emission=0.0):
    # Reuse an existing named material when rebuilding selected assets in an
    # already textured scene; this preserves its linked image maps.
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color = color(hex_color)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color(hex_color)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.12 if metallic < 0.35 else 0.04
    if emission > 0.0 and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = color(hex_color)
        bsdf.inputs["Emission Strength"].default_value = emission
    return m


def create_material_set(entry):
    name = slug(entry["id"])
    blade = entry.get("blade_color", PALETTE["steel"])
    accent = entry.get("accent_color", PALETTE["gold"])
    grip = entry.get("grip_color", PALETTE["leather"])
    wrap = PALETTE["ivory"] if entry.get("motif") == "scale" or grip.lower() in ("#ffffff", "#f0eee7", "#eeece4") else accent
    blade_metallic, blade_roughness = .86, .24
    if entry.get("motif") == "scale":
        blade_metallic, blade_roughness = .16, .60
        grip = "#3E4B51"
        wrap = "#D8D0BD"
    if entry.get("id") == "berserk-dragon-slayer":
        blade = "#353B3E"
        blade_metallic, blade_roughness = .46, .60
        grip, wrap = "#282522", "#514A42"
    elif entry.get("id") == "fate-excalibur":
        blade, accent = "#D4BC58", "#A97A22"
        grip, wrap = "#62491D", "#D5BE78"
        blade_metallic, blade_roughness = .72, .32
    elif entry.get("id") == "one-piece-yoru":
        grip, wrap = "#211917", "#6E2824"
    return {
        "blade": material(f"M_{name}_blade", blade, blade_metallic, blade_roughness),
        "edge": material(f"M_{name}_edge", PALETTE["edge"], 0.92, 0.16),
        "metal": material(f"M_{name}_metal", accent, 0.82, 0.25),
        "accent": material(f"M_{name}_accent", accent, 0.62, 0.29),
        "grip": material(f"M_{name}_grip", grip, 0.04, 0.66),
        "wrap": material(f"M_{name}_wrap", wrap, 0.06, 0.58),
        "dark": material(f"M_{name}_dark", PALETTE["dark"], 0.48, 0.39),
        "scale": material(f"M_{name}_scale", "#354C55", 0.02, 0.76),
        "wood": material(f"M_{name}_wood", blade, 0.0, 0.62),
        "gem": material(f"M_{name}_gem", accent, 0.25, 0.23, 0.12 if entry.get("motif") in ("lightning", "flame", "ice", "crystal") else 0.0),
    }


def add_uv(mesh_obj):
    """Give solid-color meshes a deterministic, non-empty planar UV map."""
    mesh = mesh_obj.data
    if not mesh.vertices or mesh.uv_layers:
        return
    mins = [min(v.co[i] for v in mesh.vertices) for i in range(3)]
    maxs = [max(v.co[i] for v in mesh.vertices) for i in range(3)]
    axes = sorted(range(3), key=lambda i: maxs[i] - mins[i], reverse=True)[:2]
    spans = [max(maxs[i] - mins[i], 1e-5) for i in axes]
    uv = mesh.uv_layers.new(name="UVMap")
    for loop in mesh.loops:
        co = mesh.vertices[loop.vertex_index].co
        uv.data[loop.index].uv = ((co[axes[0]] - mins[axes[0]]) / spans[0], (co[axes[1]] - mins[axes[1]]) / spans[1])


def new_mesh(name, verts, faces, col, mats, face_mats=None, root=None, smooth=False):
    mesh = bpy.data.meshes.new(name + "Mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    for m in mats:
        mesh.materials.append(m)
    if face_mats:
        for i, poly in enumerate(mesh.polygons):
            poly.material_index = face_mats[i] if i < len(face_mats) else 0
    for poly in mesh.polygons:
        poly.use_smooth = smooth
    add_uv(obj)
    if root:
        parent_to(obj, root)
    return obj


def bevel(obj, width, segments=2):
    if width <= 0:
        return
    mod = obj.modifiers.new("Soft crafted edges", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(26)
    norm = obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    norm.keep_sharp = True


def cube(name, loc, scale, mat, col, root, bevel_width=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.dimensions = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    move_to_collection(o, col)
    o.data.materials.append(mat)
    if bevel_width:
        bevel(o, bevel_width, 3)
    add_uv(o)
    parent_to(o, root)
    return o


def cylinder(name, loc, radius, depth, mat, col, root, vertices=24, rotation=(0, 0, 0), bevel_width=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rotation)
    o = bpy.context.object
    o.name = name
    move_to_collection(o, col)
    o.data.materials.append(mat)
    if bevel_width:
        bevel(o, bevel_width, 2)
    add_uv(o)
    parent_to(o, root)
    return o


def sphere(name, loc, scale, mat, col, root, segments=16, rings=8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    move_to_collection(o, col)
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = True
    add_uv(o)
    parent_to(o, root)
    return o


def torus(name, loc, major, minor, mat, col, root, rotation=(0, 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=24, minor_segments=8, location=loc, rotation=rotation)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    move_to_collection(o, col)
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = True
    add_uv(o)
    parent_to(o, root)
    return o


def curve(name, points, radius, mat, col, root, cyclic=False):
    if len(points) < 2:
        return None
    data = bpy.data.curves.new(name + "Curve", "CURVE")
    data.dimensions = "3D"
    data.resolution_u = 1
    data.bevel_depth = radius
    data.bevel_resolution = 2
    spline = data.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for p, co in zip(spline.points, points):
        p.co = (co[0], co[1], co[2], 1)
    spline.use_cyclic_u = cyclic
    obj = bpy.data.objects.new(name, data)
    col.objects.link(obj)
    obj.data.materials.append(mat)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.object
    obj.select_set(False)
    add_uv(obj)
    if root:
        parent_to(obj, root)
    return obj


PROFILE = {
    "katana": (0.068, 0.88, 0.81),
    "nodachi": (0.087, 1.12, 0.90),
    "cleaver": (0.205, 0.89, 0.95),
    "broad_greatsword": (0.162, 1.00, 0.93),
    "rapier": (0.030, 0.91, 0.58),
    "saber": (0.065, 0.96, 0.78),
    "short_blade": (0.071, 0.59, 0.72),
    "segmented": (0.082, 0.92, 0.82),
    "saw": (0.098, 0.84, 0.85),
    "wavy": (0.067, 0.86, 0.79),
    "flexible": (0.034, 1.06, 0.55),
    "twin": (0.060, 0.82, 0.72),
    "spear_sword": (0.049, 1.07, 0.64),
    "wooden": (0.055, 0.73, 0.72),
    "mechanical": (0.158, 1.18, 0.91),
}


def blade_mesh(entry, col, root, mats, xoff=0.0, twin_scale=1.0, name_suffix=""):
    kind = entry.get("shape", "katana")
    max_width, length, handle_ratio = PROFILE.get(kind, PROFILE["katana"])
    if kind == "twin":
        max_width, length, handle_ratio = PROFILE["twin"]
        if entry["id"] == "demon-slayer-tengen":
            max_width, length = .145, .80
        elif entry["id"] == "naruto-hiramekarei":
            max_width, length = .074, .86
        elif entry["id"] == "naruto-kiba":
            max_width, length = .058, .88
        elif entry["id"] == "fate-kanshou-bakuya":
            # Kanshō is heavier and shorter; Bakuya is longer and slimmer.
            max_width, length = ((.092, .76) if name_suffix == "_L" else (.067, .91))
    if kind == "short_blade":
        length *= 0.93
    if "Dragon Slayer" in entry.get("name", ""):
        length *= 1.28
        max_width *= 2.00
    elif entry.get("id") == "fate-excalibur":
        length *= .96
        max_width *= 1.24
    elif entry.get("id") == "naruto-samehada":
        length *= .95
        max_width *= 1.55
    elif entry.get("id") == "one-piece-yoru":
        length *= .96
        max_width *= 1.24
    # Hero silhouettes that were too easy to confuse with the shared base profile.
    silhouette_overrides = {
        "naruto-hiramekarei": (.145, .94),
        "naruto-shibuki": (.255, 1.00),
        "one-piece-yoru": (.300, 1.18),
        "black-clover-demon-slayer": (.350, .94),
        "black-clover-demon-dweller": (.205, 1.02),
        "black-clover-demon-destroyer": (.275, .96),
        "bleach-zabimaru": (.092, 1.00),
        "bleach-ashisogi-jizo": (.150, .88),
        "bleach-hyorinmaru": (.075, .98),
        "bleach-ryujin-jakka": (.078, .96),
        "bleach-wabisuke": (.090, .84),
        "demon-slayer-shinobu": (.046, .90),
        "demon-slayer-obanai": (.082, .92),
        "fate-ea": (.205, .88),
        "inuyasha-tessaiga": (.335, .91),
        "gundam-destiny-excalibur": (.255, 1.44),
        "soul-eater-excalibur": (.100, .72),
        "overlord-takemikazuchi-mk8": (.100, 1.00),
        "attack-on-titan-kenny-blades": (.062, .72),
        "one-piece-wado-ichimonji": (.060, .88),
        "one-piece-enma": (.078, .92),
        "one-piece-sandai-kitetsu": (.070, .82),
        "one-piece-shusui": (.103, .86),
        "one-piece-ame-no-habakiri": (.057, 1.03),
        "one-piece-gryphon": (.078, .79),
        "one-piece-ace": (.084, .91),
        "one-piece-kikoku": (.088, 1.10),
        "one-piece-durandal": (.031, 1.02),
        "one-piece-yubashiri": (.055, .84),
        "one-piece-nidai-kitetsu": (.082, .94),
        "sao-excalibur": (.132, 1.08),
        "fate-caliburn": (.084, .94),
        "black-clover-demon-dweller": (.230, 1.13),
        "black-clover-demon-destroyer": (.335, .91),
        "samurai-champloo-mugen": (.084, .73),
        "samurai-champloo-jin": (.061, .96),
    }
    if entry["id"] in silhouette_overrides:
        max_width, length = silhouette_overrides[entry["id"]]
    length *= twin_scale
    max_width *= twin_scale
    handle_len = 0.28 if kind not in ("short_blade", "rapier") else 0.20
    if entry.get("id") == "berserk-dragon-slayer":
        handle_len = .39
    handle_len *= twin_scale
    guard_z = handle_len + 0.018
    blade_start = guard_z + 0.022
    blade_len = length
    tip_z = blade_start + blade_len
    motif = entry.get("motif", "plain")
    steel_like = kind != "wooden"
    verts, faces, face_mats = [], [], []
    signature_notches = {
        "one-piece-sandai-kitetsu": ((.24, .20, .018), (.49, .27, .020), (.72, .24, .018), (.88, .18, .016)),
        "one-piece-nidai-kitetsu": ((.19, .23, .017), (.41, .18, .016), (.65, .25, .020), (.83, .20, .016)),
        "black-clover-demon-destroyer": ((.16, .18, .020), (.34, .24, .022), (.56, .19, .019), (.77, .23, .022)),
        "samurai-champloo-mugen": ((.22, .25, .018), (.48, .30, .020), (.73, .22, .018)),
    }

    def apply_signature_notches(factor, px, t):
        if abs(px) < .36:
            return factor
        for j, (notch_t, amount, radius) in enumerate(signature_notches.get(sword_id, ())):
            if (px > 0) == (j % 2 == 0):
                factor *= 1.0 - amount * math.exp(-((t - notch_t) / radius) ** 2)
        return factor

    # Forged section: the bevel rolls into a ridge, with two recessed fuller lanes
    # on most straight blades. The faceted section is actual geometry, not a decal.
    n_rings = 64
    xs = [-.5, -.475, -.44, -.395, -.34, -.285, -.23, -.18, -.13, -.075, 0.0,
          .075, .13, .18, .23, .285, .34, .395, .44, .475, .5]
    n_cross = len(xs) * 2
    narrow_section = kind in ("rapier", "flexible", "spear_sword")

    def section_depth(u):
        a = abs(u)
        if entry.get("id") == "kenshin-sakabato" and u > .42:
            # Keep the forward edge broad and blunt; the reverse edge remains the cutting edge.
            return .82 if u < .46 else (.68 if u < .49 else .56)
        if kind == "wooden":
            return .62 if a < .39 else max(.08, 1.0 - (a - .39) / .11)
        if kind == "cleaver":
            if a < .28:
                return .96
            if a < .40:
                return .82
            if a < .46:
                return .42
            return max(.035, 1.0 - (a - .43) / .07)
        if narrow_section:
            return .72 if a < .09 else (.86 if a < .22 else (.56 if a < .40 else max(.035, 1.0 - (a - .40) / .10)))
        if kind in ("katana", "nodachi", "saber", "wavy", "short_blade", "twin"):
            if a < .035:
                return .98
            if a < .095:  # recessed fuller
                return .70
            if a < .155:
                return .88
            if a < .23:  # shinogi ridge
                return 1.0
            if a < .34:
                return .78
            if a < .43:
                return .48
            return max(.035, 1.0 - (a - .43) / .07)
        if a < .09:
            return 1.0
        if a < .22:
            return .92
        if a < .34:
            return .76
        if a < .43:
            return .45
        return max(.035, 1.0 - (a - .43) / .07)
    for ri in range(n_rings + 1):
        t = ri / n_rings
        if t < 0.22:
            taper = 0.82 + 0.18 * t / 0.22
        elif t < 0.80:
            taper = 1.0
        else:
            taper = max(0.018, (1.0 - t) / 0.20)
        if kind == "cleaver" and t > 0.82:
            taper = max(0.48, taper)
        if kind == "broad_greatsword" and "Dragon Slayer" in entry.get("name", ""):
            taper = max(0.90, taper)
        sword_id = entry.get("id", "")
        if kind == "saw":
            taper *= 1.0 + 0.12 * max(0.0, math.sin(t * math.pi * 22))
        if sword_id == "fate-excalibur":
            # A broad shoulder and elegant distal point, instead of a uniform slab.
            taper *= .66 + .38 * math.sin(min(1.0, t * 5.2) * math.pi * .5)
            if t > .76:
                taper *= max(.025, (1.0 - t) / .24)
        elif sword_id in ("sao-excalibur", "sao-blue-rose-sword", "sao-osmanthus-blade") and t > .80:
            taper *= max(.06, (1.0 - t) / .20)
        elif sword_id == "naruto-samehada" and t > .80:
            taper *= max(.18, .62 - .42 * (t - .80) / .20)
        elif sword_id == "one-piece-yoru":
            if t < .32:
                taper *= .84 + .16 * min(1.0, t * 3.125)
            if t > .72:
                taper *= max(.025, (1.0 - t) / .28)
        if "Dragon Slayer" in entry.get("name", ""):
            # Keep its infamous blunt, chipped cleaver profile.
            taper = max(.82, taper)
        w = max_width * taper
        if sword_id == "bleach-zabimaru":
            curve_x = .034 * math.sin(t * math.pi * 5.0) + .006 * math.sin(t * math.pi * 11.0)
        elif sword_id == "one-piece-enma":
            curve_x = .022 * math.sin(t * math.pi * 1.4) + .008 * math.sin(t * math.pi * 3.2)
        elif sword_id == "one-piece-sandai-kitetsu":
            curve_x = .012 * math.sin(t * math.pi * 1.1)
        elif sword_id == "one-piece-ame-no-habakiri":
            curve_x = .009 * math.sin(t * math.pi * .85)
        elif sword_id == "one-piece-yubashiri":
            curve_x = .017 * math.sin(t * math.pi * 1.3)
        elif sword_id == "one-piece-nidai-kitetsu":
            curve_x = .014 * math.sin(t * math.pi * 1.4) + .007 * math.sin(t * math.pi * 3.0)
        elif sword_id == "fate-kanshou-bakuya":
            curve_x = (-.030 if name_suffix == "_L" else .023) * math.sin(t * math.pi * 1.25)
        elif sword_id == "samurai-champloo-mugen":
            curve_x = .034 * math.sin(t * math.pi * 1.75) + .007 * math.sin(t * math.pi * 4.0)
        elif sword_id == "samurai-champloo-jin":
            curve_x = .008 * math.sin(t * math.pi * .75)
        elif sword_id == "black-clover-demon-dweller":
            curve_x = .026 * math.sin(t * math.pi * 1.1)
        elif sword_id == "bleach-wabisuke":
            if t < .58:
                curve_x = .008 * math.sin(t * math.pi * 1.7)
            elif t < .64:
                curve_x = .008 + .039 * (t - .58) / .06
            elif t < .72:
                curve_x = .047 + .018 * (t - .64) / .08
            elif t < .88:
                curve_x = .065
            else:
                curve_x = .065 * (1.0 - (t - .88) / .12)
        elif sword_id == "demon-slayer-obanai":
            curve_x = .031 * math.sin(t * math.pi * 3.0) + .009 * math.sin(t * math.pi * 8.0)
        elif sword_id == "bleach-hyorinmaru":
            curve_x = .025 * math.sin(t * math.pi * 1.7)
        elif sword_id == "bleach-ryujin-jakka":
            curve_x = .011 * math.sin(t * math.pi * 4.0)
        elif sword_id == "inuyasha-tessaiga":
            curve_x = .014 * math.sin(t * math.pi * 1.4)
        elif sword_id == "attack-on-titan-kenny-blades":
            curve_x = .032 * math.sin(t * math.pi * 1.2) + .008 * math.sin(t * math.pi * 3.2)
        elif kind in ("katana", "nodachi", "saber"):
            curve_x = 0.027 * math.sin(t * math.pi * 0.72)
        elif kind == "wavy":
            curve_x = 0.018 * math.sin(t * math.pi * 3.6)
        elif kind == "flexible":
            curve_x = 0.038 * math.sin(t * math.pi * 3.0)
        else:
            curve_x = 0.0
        if kind == "saw":
            curve_x += 0.005 * math.sin(t * math.pi * 20)
        if entry["id"] == "naruto-kiba":
            curve_x += .009 * math.sin(t * math.pi * 6) * math.cos(t * math.pi * 3)
        cz = blade_start + t * blade_len
        thickness = (0.0048 if narrow_section else 0.0105) * twin_scale
        if kind in ("cleaver", "broad_greatsword", "mechanical"):
            thickness *= 1.20
        # Front and reverse faces share the same true diamond / fuller section.
        for px in xs:
            side_factor = 1.0
            if "Dragon Slayer" in entry.get("name", "") and px > .38:
                for j, (chip_t, amount, radius) in enumerate(((.26, .46, .024), (.44, .40, .019), (.64, .50, .026), (.81, .43, .021), (.92, .32, .018))):
                    if j % 2 == 0:
                        side_factor *= 1.0 - amount * math.exp(-((t - chip_t) / radius) ** 2)
            side_factor = apply_signature_notches(side_factor, px, t)
            verts.append((xoff + curve_x + px * w * side_factor, -section_depth(px) * thickness, cz))
        for px in reversed(xs):
            side_factor = 1.0
            if "Dragon Slayer" in entry.get("name", "") and px < -.38:
                for j, (chip_t, amount, radius) in enumerate(((.26, .46, .024), (.44, .40, .019), (.64, .50, .026), (.81, .43, .021), (.92, .32, .018))):
                    if j % 2 == 1:
                        side_factor *= 1.0 - amount * math.exp(-((t - chip_t) / radius) ** 2)
            if sword_id == "inuyasha-tessaiga" and abs(px) > .38:
                for j, (chip_t, amount, radius) in enumerate(((.30, .30, .024), (.43, .22, .020), (.57, .34, .025), (.72, .24, .021), (.84, .32, .023))):
                    if (px > 0) == (j % 2 == 0):
                        side_factor *= 1.0 - amount * math.exp(-((t - chip_t) / radius) ** 2)
            side_factor = apply_signature_notches(side_factor, px, t)
            verts.append((xoff + curve_x + px * w * side_factor, section_depth(px) * thickness, cz))
    for r in range(n_rings):
        for c in range(n_cross):
            a = r * n_cross + c
            b = r * n_cross + (c + 1) % n_cross
            faces.append((a, b, b + n_cross, a + n_cross))
            cross_index = c if c < len(xs) else n_cross - 1 - c
            local = xs[min(cross_index, len(xs) - 1)]
            is_edge_bevel = abs(local) >= .44
            reverse_edge = sword_id == "kenshin-sakabato" and local < -.44
            blunt_spine = sword_id == "kenshin-sakabato" and local > .44
            face_mats.append(1 if (is_edge_bevel and steel_like and (not blunt_spine or reverse_edge)) else (0 if steel_like else 4))
    faces.append(tuple(range(n_cross - 1, -1, -1)))
    face_mats.append(0 if steel_like else 4)
    faces.append(tuple(n_rings * n_cross + i for i in range(n_cross)))
    face_mats.append(1 if steel_like else 4)
    blade_mats = [mats["blade"], mats["edge"], mats["metal"], mats["accent"], mats["wood"]]
    obj = new_mesh(f"Blade{name_suffix}", verts, faces, col, blade_mats, face_mats, root, smooth=True)
    obj["profile"] = kind
    obj["nominal_blade_length_m"] = round(blade_len, 3)
    return obj, blade_start, blade_len, max_width, handle_len, guard_z, tip_z, xoff + 0.0


def polygon_plate(name, points, z, depth, mat, col, root, bevel_width=0.0):
    n = len(points)
    verts = [(x, y, z - depth * 0.5) for x, y in points] + [(x, y, z + depth * 0.5) for x, y in points]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, j + n, i + n))
    obj = new_mesh(name, verts, faces, col, [mat], None, root)
    if bevel_width:
        bevel(obj, bevel_width, 3)
    return obj


def scale_plate(name, x, y, z, sx, sz, mat, col, root, rotation=0.0):
    # Domed, overlapping scale with a raised center and exposed tapered edge.
    pts = [(-.72, .24), (-.70, .02), (-.56, -.30), (-.31, -.62), (0, -.82),
           (.31, -.62), (.56, -.30), (.70, .02), (.72, .24), (.52, .47), (0, .70), (-.52, .47)]
    c, s = math.cos(rotation), math.sin(rotation)
    front = [(x + px * sx * c - pz * sz * s, y - .002, z + px * sx * s + pz * sz * c) for px, pz in pts]
    n = len(pts)
    verts = front + [(x, y - .0025, z)] + [(vx, vy + .005, vz) for vx, vy, vz in front]
    center, back_start = n, n + 1
    faces = []
    for i in range(n):
        faces.append((i, (i + 1) % n, center))
    faces.append(tuple(back_start + i for i in reversed(range(n))))
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, back_start + j, back_start + i))
    return new_mesh(name, verts, faces, col, [mat], None, root, smooth=True)


def polygon_plate_xz(name, points, y, depth, mat, col, root, bevel_width=0.0):
    """Beveled cast-metal plate in the sword's visible X/Z plane."""
    n = len(points)
    verts = [(x, y - depth * .5, z) for x, z in points] + [(x, y + depth * .5, z) for x, z in points]
    faces = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, j + n, i + n))
    obj = new_mesh(name, verts, faces, col, [mat], None, root)
    if bevel_width:
        bevel(obj, bevel_width, 3)
    return obj


def guard_outline(style, rx, ry):
    if style in ("round", "ring"):
        return [(rx * math.cos(2 * math.pi * i / 48), ry * math.sin(2 * math.pi * i / 48)) for i in range(48)]
    if style == "hex":
        return [(rx * math.cos(math.pi / 3 * i), ry * math.sin(math.pi / 3 * i)) for i in range(6)]
    if style == "cross":
        return [(-rx, -ry * .20), (-rx * .78, -ry * .52), (-rx * .10, -ry * .28), (rx * .55, -ry), (rx * .78, -ry * .74), (rx * .35, -ry * .12), (rx, ry * .28), (rx * .82, ry * .58), (rx * .12, ry * .30), (-rx * .52, ry), (-rx * .78, ry * .75), (-rx * .34, ry * .08)]
    if style in ("wing", "butterfly"):
        return [(-rx, 0), (-rx * .94, -ry * .24), (-rx * .62, -ry * .16), (-rx * .80, -ry * .82), (-rx * .45, -ry * .62), (0, -ry * .20), (rx * .45, -ry * .62), (rx * .80, -ry * .82), (rx * .62, -ry * .16), (rx * .94, -ry * .24), (rx, 0), (rx * .65, ry * .22), (rx * .46, ry * .62), (0, ry * .18), (-rx * .46, ry * .62), (-rx * .65, ry * .22)]
    if style in ("flame", "demonic", "dragon"):
        pts = []
        for i in range(16):
            a = 2 * math.pi * i / 16
            rad = 1.0 if i % 2 == 0 else (0.62 if style == "flame" else 0.70)
            pts.append((rx * math.cos(a) * rad, ry * math.sin(a) * rad))
        return pts
    if style == "ornate":
        return [(rx * math.cos(i * math.pi / 8) * (1 if i % 2 == 0 else .76), ry * math.sin(i * math.pi / 8) * (1 if i % 2 == 0 else .82)) for i in range(16)]
    if style == "blossom":
        return [(rx * math.cos(i * math.pi / 12) * (1 if i % 2 == 0 else .74), ry * math.sin(i * math.pi / 12) * (1 if i % 2 == 0 else .74)) for i in range(24)]
    return [(-rx, -ry * .28), (-rx * .82, -ry), (0, -ry * .54), (rx * .82, -ry), (rx, -ry * .28), (rx * .72, ry * .58), (0, ry), (-rx * .72, ry * .58)]


def build_guard(entry, col, root, mats, xoff, guard_z, scale=1.0):
    style = entry.get("guard", "round")
    if style == "none":
        return
    rx = (0.118 if entry.get("shape") in ("cleaver", "broad_greatsword", "mechanical") else 0.098) * scale
    ry = 0.072 * scale
    if entry.get("id") == "fate-excalibur":
        rx, ry = .165 * scale, .090 * scale
    elif entry.get("id") == "one-piece-yoru":
        rx, ry = .178 * scale, .118 * scale
    outline = guard_outline(style, rx, ry)
    if entry.get("id") == "demon-slayer-shinobu":
        # A clearly winged butterfly guard, with scalloped outer wings and a narrow body.
        normalized = [(-1.00, .02), (-.88, .34), (-.98, .74), (-.58, .62), (-.28, .34),
                      (-.12, .13), (0, .08), (.12, .13), (.28, .34), (.58, .62),
                      (.98, .74), (.88, .34), (1.00, .02), (.68, -.18), (.54, -.62),
                      (.20, -.48), (0, -.22), (-.20, -.48), (-.54, -.62), (-.68, -.18)]
        outline = [(x * rx, z * ry) for x, z in normalized]
    if entry.get("id") == "fate-excalibur":
        # Swept, upward-curving wing guard with a sculpted central saddle.
        normalized = [(-1.00, -.18), (-.93, .00), (-.76, .28), (-.54, .58), (-.30, .77),
                      (0.0, .34), (.30, .77), (.54, .58), (.76, .28), (.93, .00), (1.00, -.18),
                      (.84, -.42), (.58, -.52), (.28, -.30), (0.0, -.16), (-.28, -.30), (-.58, -.52), (-.84, -.42)]
        outline = [(x * rx, z * ry) for x, z in normalized]
    elif entry.get("id") == "overlord-takemikazuchi-mk8":
        # A forged eight-branch crest, with tapered arms rather than a stock star.
        normalized = [(-1.00, -.18), (-.70, -.08), (-.53, -.88), (-.24, -.42), (0, -1.00),
                      (.24, -.42), (.53, -.88), (.70, -.08), (1.00, -.18), (.70, .12),
                      (.53, .88), (.22, .45), (0, .90), (-.22, .45), (-.53, .88), (-.70, .12)]
        outline = [(x * rx, z * ry) for x, z in normalized]
    elif entry.get("id") == "bleach-ashisogi-jizo":
        # Small insect carapace with a central brow and two swept shoulder lobes.
        normalized = [(-1.00, -.08), (-.72, -.36), (-.46, -.26), (-.52, -.86), (-.18, -.56),
                      (0, -.28), (.18, -.56), (.52, -.86), (.46, -.26), (.72, -.36), (1.00, -.08),
                      (.64, .18), (.35, .50), (0, .36), (-.35, .50), (-.64, .18)]
        outline = [(x * rx, z * ry) for x, z in normalized]
    elif entry.get("id") == "one-piece-yoru":
        # One solid, gothic cross guard with flared ends, rather than detached bars.
        normalized = [(-1.00, -.18), (-.72, -.30), (-.28, -.16), (-.20, -.66),
                      (0.0, -.92), (.20, -.66), (.28, -.16), (.72, -.30), (1.00, -.18),
                      (.92, .05), (.60, .18), (.26, .08), (.17, .50), (0.0, .78),
                      (-.17, .50), (-.26, .08), (-.60, .18), (-.92, .05)]
        outline = [(x * rx, z * ry) for x, z in normalized]
    points = [(xoff + x, guard_z + z) for x, z in outline]
    depth = .028 * scale
    polygon_plate_xz("Guard_cast_" + style, points, 0, depth, mats["metal"], col, root, 0.004 * scale)
    front_y = -depth * .5 - .002 * scale
    rim_points = [(xoff + x, front_y, guard_z + z) for x, z in outline]
    curve("Guard_perimeter_bead", rim_points, .0032 * scale, mats["accent"], col, root, cyclic=True)
    if style in ("round", "ring", "ornate", "hex", "butterfly"):
        torus("Guard_raised_rim", (xoff, front_y, guard_z), rx * .66, 0.0048 * scale, mats["accent"], col, root, rotation=(math.pi / 2, 0, 0), scale=(1, ry / rx, 0.82))
    sphere("Guard_center_gem", (xoff, -0.026 * scale, guard_z), (0.025 * scale, 0.012 * scale, 0.025 * scale), mats["gem"], col, root, 20, 10)
    for side in (-1, 1):
        sphere("Guard_rivet", (xoff + side * rx * 0.58, front_y - .003 * scale, guard_z), (0.008 * scale, 0.004 * scale, 0.008 * scale), mats["dark"], col, root, 12, 8)
    # Swept cast quillons give the generic guards a readable, structural silhouette.
    if style not in ("ring", "round", "butterfly") and entry.get("id") != "one-piece-yoru":
        for side in (-1, 1):
            pts = [(xoff, front_y - .002, guard_z),
                   (xoff + side * rx * .42, front_y - .002, guard_z - ry * .10),
                   (xoff + side * rx * .79, front_y - .002, guard_z + ry * .13),
                   (xoff + side * rx * .98, front_y - .002, guard_z + ry * .36)]
            curve("Guard_swept_quillon", pts, .008 * scale, mats["metal"], col, root)
    if entry.get("id") == "fate-excalibur":
        # Broad winged crossguard, gold filigree grooves and terminal jewels.
        for side in (-1, 1):
            curve("Excalibur_guard_filament", [(xoff + side * .025, front_y - .004, guard_z - .006),
                  (xoff + side * .078, front_y - .004, guard_z + .015),
                  (xoff + side * .125, front_y - .004, guard_z + .034)], .0035 * scale, mats["gem"], col, root)
            curve("Excalibur_swept_wing", [(xoff + side * .012, front_y - .008, guard_z),
                  (xoff + side * .055, front_y - .009, guard_z + .052 * scale),
                  (xoff + side * .112, front_y - .007, guard_z + .073 * scale),
                  (xoff + side * .158 * scale, front_y - .005, guard_z + .048 * scale)], .009 * scale, mats["metal"], col, root)
            sphere("Excalibur_guard_terminal", (xoff + side * .141 * scale, front_y - .006, guard_z + .031 * scale),
                   (.014 * scale, .008 * scale, .014 * scale), mats["gem"], col, root, 16, 8)
    if entry.get("id") == "one-piece-yoru":
        # Garnet boss and short engraved rays anchor the guard to the blade.
        sphere("Yoru_guard_garnet", (xoff, front_y - .010, guard_z), (.030 * scale, .010 * scale, .030 * scale), mats["gem"], col, root, 20, 12)
        for side in (-1, 1):
            curve("Yoru_guard_rib", [(xoff + side * .035 * scale, front_y - .006, guard_z),
                  (xoff + side * .085 * scale, front_y - .006, guard_z + .012 * scale),
                  (xoff + side * .138 * scale, front_y - .004, guard_z + .022 * scale)], .0025 * scale, mats["accent"], col, root)
    if entry.get("id") == "demon-slayer-shinobu":
        # Raised veins make the butterfly silhouette read as two wings.
        for side in (-1, 1):
            curve("Shinobu_butterfly_vein", [(xoff, front_y - .006, guard_z),
                  (xoff + side * rx * .42, front_y - .006, guard_z + ry * .18),
                  (xoff + side * rx * .78, front_y - .006, guard_z + ry * .62)], .0035 * scale, mats["accent"], col, root)
            curve("Shinobu_butterfly_lower_vein", [(xoff + side * rx * .14, front_y - .006, guard_z - ry * .02),
                  (xoff + side * rx * .48, front_y - .006, guard_z - ry * .36),
                  (xoff + side * rx * .70, front_y - .006, guard_z - ry * .56)], .0028 * scale, mats["metal"], col, root)
    if entry.get("id") == "soul-eater-excalibur":
        # Layered feather plates around the short blade's pale wing guard.
        for side in (-1, 1):
            for i in range(3):
                zoff = (i - 1) * .023 * scale
                feather = [(xoff + side * .028 * scale, guard_z + zoff),
                           (xoff + side * .078 * scale, guard_z + zoff + .018 * scale),
                           (xoff + side * .144 * scale, guard_z + zoff + .039 * scale),
                           (xoff + side * .096 * scale, guard_z + zoff - .004 * scale)]
                polygon_plate_xz("Excalibur_feather_plate", feather, front_y - .003 * scale, .006 * scale, mats["accent" if i == 1 else "metal"], col, root, .001 * scale)
        sphere("Excalibur_feather_medallion", (xoff, front_y - .009 * scale, guard_z), (.022 * scale, .008 * scale, .025 * scale), mats["gem"], col, root, 16, 8)
    if entry.get("id") == "bleach-hyorinmaru":
        # Dragon brow and swept horns integrated into the guard center.
        sphere("Hyorinmaru_dragon_brow", (xoff, front_y - .010 * scale, guard_z), (.034 * scale, .012 * scale, .025 * scale), mats["metal"], col, root, 20, 10)
        for side in (-1, 1):
            curve("Hyorinmaru_dragon_horn", [(xoff + side * .018 * scale, front_y - .012 * scale, guard_z + .010 * scale),
                  (xoff + side * .046 * scale, front_y - .012 * scale, guard_z + .039 * scale),
                  (xoff + side * .074 * scale, front_y - .010 * scale, guard_z + .035 * scale)], .0055 * scale, mats["accent"], col, root)
            sphere("Hyorinmaru_dragon_eye", (xoff + side * .012 * scale, front_y - .021 * scale, guard_z + .002 * scale), (.004 * scale, .003 * scale, .004 * scale), mats["gem"], col, root, 10, 6)
    if entry.get("id") == "overlord-takemikazuchi-mk8":
        for i in range(8):
            angle = i * math.tau / 8
            x1, z1 = math.cos(angle) * rx * .20, math.sin(angle) * ry * .20
            x2, z2 = math.cos(angle) * rx * .76, math.sin(angle) * ry * .76
            curve("Takemikazuchi_guard_spoke", [(xoff + x1, front_y - .005, guard_z + z1),
                  (xoff + x2, front_y - .005, guard_z + z2)], .0032 * scale, mats["accent"], col, root)


def grip_and_fittings(entry, col, root, mats, xoff, handle_len, guard_z, scale=1.0):
    kind = entry.get("shape", "katana")
    grip_r = 0.026 * scale if kind not in ("broad_greatsword", "cleaver", "mechanical") else 0.034 * scale
    base = cylinder("Tsuka_core", (xoff, 0, handle_len * 0.49), grip_r, handle_len * 0.88, mats["grip"], col, root, 28, bevel_width=0.0025 * scale)
    base.location.z = handle_len * 0.50
    base.dimensions.z = handle_len * 1.14
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    # Crossed silk wrap creates the characteristic lozenge rhythm on the grip.
    if kind not in ("wooden", "mechanical"):
        turns = 7 if kind not in ("short_blade", "rapier") else 5
        # Two raised woven ribbons create true open diamonds over the leather core.
        for phase in (0.0, math.pi):
            ribbon_verts, ribbon_faces = [], []
            steps, band_half = 220, min(.0045 * scale, handle_len * .030)
            r0, r1 = grip_r * .99, grip_r + .0028 * scale
            for i in range(steps + 1):
                t = i / steps
                a = t * turns * math.tau + phase
                z = handle_len * .08 + t * handle_len * .82
                # Surface-normal direction across the helical ribbon.
                dtheta = turns * math.tau * grip_r
                dz = handle_len * .82
                norm = math.sqrt(dtheta * dtheta + dz * dz)
                circ = dz / norm
                axial = -dtheta / norm
                for radial in (r0, r1):
                    for side in (-1, 1):
                        theta = a + side * band_half * circ / max(grip_r, 1e-5)
                        zz = z + side * band_half * axial
                        ribbon_verts.append((xoff + radial * math.cos(theta), radial * math.sin(theta), zz))
            for i in range(steps):
                p = i * 4
                q = p + 4
                ribbon_faces.extend(((p, p + 1, q + 1, q), (p + 2, q + 2, q + 3, p + 3),
                                     (p, q, q + 2, p + 2), (p + 1, p + 3, q + 3, q + 1)))
            wrap_obj = new_mesh("Tsuka_woven_ito", ribbon_verts, ribbon_faces, col, [mats["wrap"]], None, root)
            bevel(wrap_obj, .00055 * scale, 2)
        for z in (handle_len * .08, handle_len * .91):
            torus("Tsuka_end_collar", (xoff, 0, z), grip_r * .97, .0032 * scale, mats["metal"], col, root, scale=(1, 1, .7))
    else:
        for z in (handle_len * .12, handle_len * .88):
            torus("Handle_ferrule", (xoff, 0, z), grip_r * .98, .0035 * scale, mats["metal"], col, root, scale=(1, 1, .7))
    cylinder("Habaki", (xoff, 0, guard_z + 0.028 * scale), grip_r * 1.38, 0.048 * scale, mats["metal"], col, root, 20, bevel_width=0.003 * scale)
    cylinder("Pommel", (xoff, 0, 0.037 * scale), grip_r * 1.32, 0.070 * scale, mats["metal"], col, root, 20, bevel_width=0.006 * scale)
    sphere("Pommel_gem", (xoff, -grip_r * 1.10, 0.035 * scale), (grip_r * .42, .008 * scale, grip_r * .42), mats["gem"], col, root, 16, 8)
    if entry.get("motif") in ("chain", "dragon"):
        points = []
        for i in range(24):
            t = i / 23
            points.append((xoff + .06 * scale * math.sin(t * math.pi * 2), -.028 * scale, .02 * scale - t * .16 * scale))
        curve("Pommel_dangle", points, .003 * scale, mats["accent"], col, root)


def add_motif(entry, col, root, mats, xoff, blade_start, blade_len, width, scale=1.0):
    motif = entry.get("motif", "plain")
    kind = entry.get("shape", "katana")
    y = -(.014 if kind in ("cleaver", "broad_greatsword", "mechanical") else .011) * scale
    z0 = blade_start + blade_len * .16
    z1 = blade_start + blade_len * .88
    accent = mats["gem"] if motif in ("lightning", "flame", "ice", "crystal") else mats["accent"]
    if motif == "plain" or entry.get("id") == "one-piece-yoru":
        return
    if motif in ("lightning", "poison", "rune"):
        points = []
        steps = 9
        for i in range(steps):
            t = i / (steps - 1)
            offset = ((-1) ** i) * width * (0.18 if motif == "lightning" else 0.09)
            points.append((xoff + offset, y, z0 + t * (z1 - z0)))
        curve(f"Blade_inlay_{motif}", points, .0034 * scale, accent, col, root)
        if motif == "poison":
            for t in (0.28, 0.46, 0.64, 0.82):
                zz = z0 + t * (z1 - z0)
                curve("Poison_barb", [(xoff - width * .30, y, zz - .025 * scale), (xoff, y - .001, zz), (xoff + width * .24, y, zz + .018 * scale)], .0028 * scale, mats["dark"], col, root)
    elif motif in ("wave", "branch", "dragon", "wood"):
        for side in (-1, 1):
            pts = []
            for i in range(25):
                t = i / 24
                amp = width * (0.24 if motif in ("branch", "dragon") else 0.34)
                if motif == "wave":
                    x = xoff + side * (amp * .45 + amp * .42 * math.sin(t * math.pi * 4))
                elif motif == "wood":
                    x = xoff + side * amp * (0.22 + 0.05 * math.sin(t * math.pi * 13))
                else:
                    x = xoff + side * amp * (0.45 + .22 * math.sin(t * math.pi * 3))
                pts.append((x, y, z0 + t * (z1 - z0)))
            curve(f"Blade_line_{motif}", pts, (.0026 if motif == "wood" else .0032) * scale, mats["accent"], col, root)
            if motif in ("branch", "dragon"):
                for t in (.28, .48, .68, .84):
                    z = z0 + t * (z1 - z0)
                    x = xoff + side * width * .18
                    curve("Branch_vein", [(x, y, z), (x + side * width * .20, y, z + .035 * scale), (x + side * width * .29, y, z + .070 * scale)], .0027 * scale, mats["gem"], col, root)
    elif motif in ("blossom", "ice", "crystal", "gear"):
        count = 5 if motif == "blossom" else 4
        for i in range(count):
            t = .25 + i * (.52 / max(1, count - 1))
            z = z0 + t * (z1 - z0)
            s = (0.010 if motif in ("ice", "crystal") else .013) * scale
            x = xoff + (0.0 if i % 2 == 0 else width * .10)
            pts = [(x - s, y, z), (x, y - .004 * scale, z + s * 1.6), (x + s, y, z), (x, y - .004 * scale, z - s * 1.6)]
            polygon_plate("Blade_mark_" + motif, pts, 0, 0, mats["gem"], col, root) if False else None
            curve("Blade_glyph", [pts[0], pts[1], pts[2], pts[3], pts[0]], .0025 * scale, accent, col, root)
            if motif == "gear":
                sphere("Gear_pin", (x, y - .005 * scale, z), (.008 * scale, .003 * scale, .008 * scale), mats["metal"], col, root, 12, 6)
    elif motif == "scale":
        # Irregular stagger and varied rotation break the mechanical tile grid.
        for row in range(20):
            t = .075 + row * .044 + .006 * math.sin(row * 1.71)
            z = blade_start + t * blade_len
            stagger = .060 * math.sin(row * 1.37)
            for col_index, base_offset in enumerate((-.34, 0.0, .34)):
                phase = row * 1.11 + col_index * 2.37
                offset = base_offset + stagger + .025 * math.sin(phase)
                sx = width * (.205 + .024 * math.sin(phase * 1.7))
                sz = blade_len * (.029 + .005 * math.cos(phase * 1.3))
                color_mat = mats["dark"] if (row + col_index * 2) % 7 == 0 else (mats["edge"] if (row * 3 + col_index) % 17 == 0 else mats["scale"])
                scale_plate("Samehada_domed_scale", xoff + width * offset, -.011 * scale, z, sx, sz, color_mat, col, root, .18 * math.sin(phase))
    elif motif == "chain":
        count = 14 if entry.get("id") == "bleach-zabimaru" else 8
        for i in range(count):
            t = i / max(1, count - 1)
            z = z0 + t * (z1 - z0)
            side = -1 if i % 2 else 1
            offset = (.42 + .035 * math.sin(t * math.pi * 5.0)) if entry.get("id") == "bleach-zabimaru" else (.55 + .10 * math.sin(t * math.pi * 5.0))
            x = xoff + side * width * offset
            torus("Blade_chain_link", (x, -.007 * scale, z), .009 * scale, .002 * scale, mats["metal"], col, root,
                  rotation=(math.pi / 2, 0, side * .25), scale=(1, 1.55, .7))


def add_special_geometry(entry, col, root, mats, blade_info, scale=1.0):
    obj, blade_start, blade_len, width, handle_len, guard_z, tip_z, xoff = blade_info
    kind = entry.get("shape", "katana")
    name = entry.get("name", "")
    # A true opening in the broad executioner's blade, not a painted circle.
    if "Kubikirib" in name or "Kubikiribōchō" in name:
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=width * .22, depth=.15, location=(xoff, 0, blade_start + blade_len * .82), rotation=(math.pi / 2, 0, 0))
        cutter = bpy.context.object
        mod = obj.modifiers.new("Cut through blade", "BOOLEAN")
        mod.operation = "DIFFERENCE"
        mod.object = cutter
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(cutter, do_unlink=True)
        torus("Hole_reinforcement", (xoff, -.012, blade_start + blade_len * .82), width * .23, .004, mats["metal"], col, root, rotation=(math.pi / 2, 0, 0), scale=(1, 1.0, .74))
    if kind == "segmented":
        # Curved vertebra plates overlap the red core so each joint reads as attached armor.
        for i in range(14):
            t = .13 + i * .052
            z = blade_start + blade_len * t
            center_x = xoff + .034 * math.sin(t * math.pi * 5.0) + .006 * math.sin(t * math.pi * 11.0)
            w = width * (.58 + .04 * math.sin(i * 1.13))
            side = -1 if i % 2 else 1
            center_x += side * width * .055
            points = [(center_x - w * .50, z - .027 * scale),
                      (center_x + w * .50, z - .027 * scale),
                      (center_x + w * .46, z - .007 * scale),
                      (center_x + side * w * .30, z + .025 * scale),
                      (center_x - w * .36, z + .025 * scale)]
            polygon_plate_xz("Zabimaru_vertebra", points, -.016 * scale, .014 * scale,
                             mats["metal" if i % 3 else "dark"], col, root, .0015 * scale)
            for side in (-1, 1):
                sphere("Vertebra_pin", (center_x + side * w * .38, -.022 * scale, z), (.004 * scale, .0025 * scale, .004 * scale), mats["edge"], col, root, 10, 6)
    if kind == "mechanical":
        # Compact gear housing and reinforced blade-root panels.
        cube("Mechanical_power_housing", (xoff + width * .78, 0, blade_start + .12), (width * .52, .11, .26), mats["dark"], col, root, .016)
        cube("Mechanical_blade_spine", (xoff, -.012, blade_start + blade_len * .46), (width * .16, .014, blade_len * .69), mats["accent"], col, root, .008)
        for i in range(4):
            z = blade_start + .045 + i * .047
            cube("Mechanical_housing_rib", (xoff + width * .78, -.061, z), (width * .49, .010, .012), mats["metal"], col, root, .003)
        torus("Mechanical_gear", (xoff + width * .78, -.067, blade_start + .15), .032, .007, mats["metal"], col, root, rotation=(math.pi / 2, 0, 0))
        if "GN Sword" in name:
            cylinder("GN_cannon", (xoff + width * 1.20, -.016, handle_len * .52), .028, .21, mats["metal"], col, root, 16, rotation=(math.pi / 2, 0, 0))
    if kind == "wooden":
        for i in range(5):
            t = .16 + i * .15
            z = blade_start + blade_len * t
            curve("Toyako_grain", [(xoff - width * .32, -.006, z), (xoff, -.009, z + .012), (xoff + width * .32, -.006, z + .018)], .0018, mats["accent"], col, root)
        for z in (blade_start + .03, blade_start + blade_len - .04):
            torus("Wooden_guard_band", (xoff, 0, z), width * .47, .003, mats["dark"], col, root, scale=(1, .3, .7))
    if "Lostvayne" in name:
        for i in range(3):
            z = blade_start + blade_len * (.72 + i * .065)
            cube("Lostvayne_tip_notch", (xoff, -.002, z), (width * .75, .008, .016), mats["dark"], col, root, .002)
    if "Shibuki" in name:
        # Thin folded paper tags sit almost flush to the blade face and are tied on.
        for i in range(6):
            t = .22 + i * .105
            z = blade_start + blade_len * t
            side = -1 if i % 2 else 1
            x = xoff + side * width * (.40 + .020 * (i % 3))
            cube("Explosive_seal", (x, -.012, z), (.050, .010, .074), mats["wrap"], col, root, .0012)
            cube("Seal_red_mark", (x, -.018, z), (.006, .002, .055), mats["gem"], col, root, .00035)
            cube("Seal_tie", (x - side * .009, -.019, z), (.038, .002, .006), mats["accent"], col, root, .0003)
            sphere("Seal_knot", (x, -.020, z - .038), (.009, .004, .008), mats["accent"], col, root, 10, 6)
    if entry.get("id") == "naruto-hiramekarei":
        # Broad paired cheek plates fan out around the sealed central lock.
        fan_center = 0.0
        z0 = blade_start + blade_len * .43
        for side in (-1, 1):
            pts = [(fan_center + side * width * .08, z0 - blade_len * .12),
                   (fan_center + side * width * .46, z0 - blade_len * .04),
                   (fan_center + side * width * 1.34, z0 + blade_len * .10),
                   (fan_center + side * width * 1.20, z0 + blade_len * .31),
                   (fan_center + side * width * .62, z0 + blade_len * .26),
                   (fan_center + side * width * .20, z0 + blade_len * .16)]
            polygon_plate_xz("Hiramekarei_fan_cheek", pts, -.012, .014, mats["accent"], col, root, .003)
            curve("Hiramekarei_fan_ridge", [(fan_center + side * width * .12, -.022, z0 - blade_len * .08),
                  (fan_center + side * width * .66, -.022, z0 + blade_len * .11),
                  (fan_center + side * width * 1.12, -.022, z0 + blade_len * .25)], .0045, mats["metal"], col, root)
    if entry.get("id") == "bleach-ashisogi-jizo":
        # Three insect-like prongs break the plain sword point.
        for side in (-1, 1):
            pts = [(xoff + side * width * .20, tip_z - blade_len * .19),
                   (xoff + side * width * .41, tip_z - blade_len * .10),
                   (xoff + side * width * .82, tip_z + blade_len * .035),
                   (xoff + side * width * .48, tip_z - blade_len * .025),
                   (xoff + side * width * .18, tip_z - blade_len * .08)]
            polygon_plate_xz("Ashisogi_insect_prong", pts, -.012, .014, mats["metal"], col, root, .002)
        polygon_plate_xz("Ashisogi_center_prong",
             [(xoff - width * .14, tip_z - blade_len * .11), (xoff, tip_z + blade_len * .07),
              (xoff + width * .14, tip_z - blade_len * .11)], -.013, .016, mats["accent"], col, root, .002)
    if entry.get("id") == "bleach-hyorinmaru":
        # The dragon-marked katana carries a visible linked tail and crescent finial.
        for i in range(12):
            t = i / 11
            z = -.025 - t * .24
            x = .040 * math.sin(t * math.pi * 2.2)
            torus("Hyorinmaru_tail_link", (x, -.018, z), .009, .0022, mats["metal"], col, root,
                  rotation=(math.pi / 2, 0, 0), scale=(1, 1.6, .72))
        polygon_plate_xz("Hyorinmaru_crescent_finial",
             [(-.014, -.25), (.020, -.235), (.036, -.265), (.018, -.296), (-.014, -.286)],
             -.018, .012, mats["accent"], col, root, .002)
    if entry.get("id") == "bleach-ryujin-jakka":
        # Three low, swept flame tongues rise from the upper spine.
        for i, t in enumerate((.68, .77, .86)):
            z = blade_start + blade_len * t
            side = -1 if i % 2 else 1
            pts = [(xoff + side * width * .18, z),
                   (xoff + side * width * .42, z + blade_len * .035),
                   (xoff + side * width * .32, z + blade_len * .10),
                   (xoff + side * width * .12, z + blade_len * .045)]
            polygon_plate_xz("Ryujin_jakka_flame_tongue", pts, -.010, .008, mats["accent"], col, root, .001)
    if "Totsuka" in name:
        sphere("Sake_jar_hilt", (xoff, .005, handle_len * .42), (.060, .067, .092), mats["accent"], col, root, 20, 12)
        torus("Sake_jar_lip", (xoff, 0, handle_len * .54), .045, .007, mats["metal"], col, root, scale=(1, 1, .6))
    if "Samehada" in name:
        # Hooked ivory teeth are separate wedge meshes, set between the hide scales.
        for i in range(8):
            t = .21 + i * .095
            z = blade_start + blade_len * t
            side = -1 if i % 2 else 1
            reach = width * (.64 + .04 * math.sin(i * 2.7))
            base = width * .39
            pts = [(xoff + side * base, z - .012 * scale),
                   (xoff + side * reach, z + .013 * scale),
                   (xoff + side * (base * 1.04), z + .043 * scale)]
            polygon_plate_xz("Samehada_ivory_tooth", pts, -.011 * scale, .012 * scale, mats["edge"], col, root, .0015 * scale)
    if "Dragon Slayer" in name:
        # Longitudinal grind lanes, hammer scars, and dark forged-in pitting.
        for side in (-1, 1):
            x = xoff + side * width * .27
            curve("Dragonslayer_grind_line", [(x, -.012 * scale, blade_start + .07 * blade_len),
                  (x * .98 + xoff * .02, -.012 * scale, blade_start + .52 * blade_len),
                  (x * .94 + xoff * .06, -.012 * scale, blade_start + .91 * blade_len)], .0024 * scale, mats["dark"], col, root)
        for i, t in enumerate((.18, .31, .49, .63, .78, .89)):
            z = blade_start + t * blade_len
            side = -1 if i % 2 else 1
            x = xoff + side * width * (.31 + .04 * (i % 3))
            patch_x = xoff + side * width * .18
            abrasion = [(patch_x - width * .035, z - .020 * scale),
                        (patch_x + side * width * .050, z - .006 * scale),
                        (patch_x + side * width * .014, z + .024 * scale),
                        (patch_x - side * width * .024, z + .010 * scale)]
            polygon_plate_xz("Dragonslayer_abrasion", abrasion, -.011 * scale, .004 * scale, mats["dark"], col, root, .0005 * scale)
            curve("Dragonslayer_hammer_scar", [(x, -.012 * scale, z - .021 * scale),
                  (x - side * .019 * scale, -.0125 * scale, z),
                  (x + side * .012 * scale, -.012 * scale, z + .016 * scale)], .0032 * scale, mats["dark"], col, root)
        for i in range(6):
            z = blade_start + blade_len * (.11 + i * .105)
            side = -1 if i % 2 else 1
            sphere("Dragonslayer_forge_pit", (xoff + side * width * .18, -.0145 * scale, z),
                   (.007 * scale, .0025 * scale, .004 * scale), mats["dark"], col, root, 10, 6)
        # Heavy steel bolster and riveted tang furniture.
        for side in (-1, 1):
            sphere("Dragonslayer_guard_pin", (xoff + side * width * .28, -.015, blade_start + .045 * blade_len),
                   (.009, .003, .009), mats["metal"], col, root, 12, 8)
    if entry.get("id") == "fate-excalibur":
        # A long central fuller, paired gold edge inlays and a pommel jewel set.
        curve("Excalibur_sacred_fuller", [(xoff, -.014, blade_start + .04 * blade_len),
              (xoff, -.014, blade_start + .60 * blade_len), (xoff, -.010, blade_start + .93 * blade_len)],
              .0036, mats["metal"], col, root)
        for side in (-1, 1):
            curve("Excalibur_edge_inlay", [(xoff + side * width * .38, -.008, blade_start + .12 * blade_len),
                  (xoff + side * width * .34, -.008, blade_start + .48 * blade_len),
                  (xoff + side * width * .24, -.006, blade_start + .84 * blade_len)], .0022, mats["accent"], col, root)
        for i in range(3):
            z = blade_start + blade_len * (.25 + i * .22)
            sphere("Excalibur_rune_stud", (xoff, -.0145, z), (.006, .0028, .006), mats["gem"], col, root, 12, 8)
    if entry.get("id") == "one-piece-yoru":
        # Black greatblade with a deep central rib and the iconic cross silhouette.
        curve("Yoru_spine_ridge", [(xoff, -.018, blade_start + .04 * blade_len),
              (xoff, -.019, blade_start + .55 * blade_len), (xoff, -.012, tip_z - .025)], .0022, mats["dark"], col, root)
        for side in (-1, 1):
            curve("Yoru_inset_etch", [(xoff + side * width * .32, -.008, blade_start + .12 * blade_len),
                  (xoff + side * width * .30, -.008, blade_start + .80 * blade_len)], .0013, mats["dark"], col, root)
    if entry.get("id") == "gundam-destiny-excalibur":
        # Symmetric anti-ship rails and armor ribs distinguish this long mecha blade from GN Sword.
        for side in (-1, 1):
            x = xoff + side * width * .33
            curve("AntiShip_reinforcement_rail", [(x, -.025, blade_start + .06 * blade_len),
                  (x + side * width * .06, -.025, blade_start + .46 * blade_len),
                  (x + side * width * .02, -.022, blade_start + .92 * blade_len)], .010, mats["metal"], col, root)
            for i, t in enumerate((.16, .32, .52, .72)):
                z = blade_start + blade_len * t
                cube("AntiShip_armor_rib", (x, -.028, z), (width * .20, .018, .046 if i % 2 == 0 else .032), mats["accent"], col, root, .004)
        cylinder("AntiShip_pivot_hub", (xoff, -.028, guard_z + .055), .047, .052, mats["metal"], col, root, 24,
                 rotation=(math.pi / 2, 0, 0), bevel_width=.006)
    if entry.get("id") == "overlord-takemikazuchi-mk8":
        for side in (-1, 1):
            x = xoff + side * width * .18
            curve("Takemikazuchi_raised_rail", [(x, -.010, blade_start + .08 * blade_len),
                  (x + side * width * .025, -.011, blade_start + .50 * blade_len),
                  (x + side * width * .018, -.009, blade_start + .92 * blade_len)], .0055, mats["accent"], col, root)
            for i, t in enumerate((.20, .42, .65, .86)):
                z = blade_start + blade_len * t
                cube("Takemikazuchi_rail_bridge",
                     (x + side * width * .055, -.012, z),
                     (width * .20, .008, .016), mats["metal"], col, root, .002)
        for i in range(4):
            z = handle_len * (.16 + i * .18)
            torus("Takemikazuchi_segmented_ferrule", (xoff, 0, z), .030 + i * .001, .004, mats["accent"], col, root,
                  scale=(1, 1, .72))
    if "Ea" == name:
        # Three real polygonal rotor barrels and two raised helices form a rotary relic.
        for i in range(3):
            z = blade_start + blade_len * (.20 + i * .28)
            cylinder("Ea_rotary_barrel", (xoff, 0, z), width * (.45 - .055 * i), blade_len * .22,
                     mats["blade" if i != 1 else "accent"], col, root, 12,
                     rotation=(0, 0, i * math.pi / 8), bevel_width=.006)
        for side in (-1, 1):
            points = []
            for i in range(80):
                t = i / 79
                a = t * math.pi * 6 + (0 if side < 0 else math.pi)
                radius = width * (.39 + .035 * math.sin(t * math.pi * 4))
                points.append((xoff + radius * math.cos(a), -radius * .58 - .010, blade_start + blade_len * (.08 + .84 * t)))
            curve("Ea_twisted_fluting", points, .008, mats["metal"], col, root)
    if "Tessaiga" in name:
        for i in range(10):
            t = .15 + i * .068
            z = blade_start + blade_len * t
            side = 1
            size = 1.0 + .22 * math.sin(i * 2.1)
            pts = [(side * width * .34, z - .016), (side * width * (.70 * size), z + .006),
                   (side * width * .46, z + blade_len * (.065 + .01 * math.sin(i)))]
            pts = [(xoff + x, z) for x, z in pts]
            polygon_plate_xz("Tessaiga_irregular_fang", pts, -.011, .009, mats["edge"], col, root, .001)


def build_weapon(entry, asset_col, materials):
    root = root_empty(slug(entry["id"]).upper() + "_ROOT", asset_col, "weapon_root")
    root["catalog_id"] = entry["id"]
    root["name"] = entry["name"]
    root["anime"] = entry["series"]
    root["wielder"] = entry["wielder"]
    root["design_note"] = entry["detail"]
    kind = entry.get("shape", "katana")
    blades = []
    paired = kind == "twin" or entry["id"] == "demon-slayer-inosuke"
    if paired:
        for side, suffix in ((-1, "_L"), (1, "_R")):
            subscale = 0.74 if entry["id"] in ("bleach-zangetsu-dual", "demon-slayer-tengen", "attack-on-titan-odm-blades") else 0.80
            if entry["id"] == "demon-slayer-inosuke":
                subscale = 0.82
            if entry["id"] == "attack-on-titan-kenny-blades":
                subscale = .66
            if entry["id"] == "naruto-hiramekarei":
                subscale = .98
            spread = .062 if entry["id"] == "naruto-hiramekarei" else (.072 if entry["id"] == "attack-on-titan-kenny-blades" else .095)
            blades.append(blade_mesh(entry, asset_col, root, materials, side * spread, subscale, suffix))
    else:
        blades.append(blade_mesh(entry, asset_col, root, materials))
    if entry["id"] == "naruto-hiramekarei":
        first = blades[0]
        build_guard(entry, asset_col, root, materials, 0.0, first[5], 1.0)
        grip_and_fittings(entry, asset_col, root, materials, 0.0, first[4], first[5], 1.0)
    for item in blades:
        _, blade_start, blade_len, width, handle_len, guard_z, tip_z, xoff = item
        subscale = .80 if paired else 1.0
        if entry["id"] != "naruto-hiramekarei":
            build_guard(entry, asset_col, root, materials, xoff, guard_z, subscale)
            grip_and_fittings(entry, asset_col, root, materials, xoff, handle_len, guard_z, subscale)
        add_motif(entry, asset_col, root, materials, xoff, blade_start, blade_len, width, subscale)
        if entry["id"] != "naruto-hiramekarei" or item is blades[0]:
            add_special_geometry(entry, asset_col, root, materials, item)
    if entry["id"] == "naruto-hiramekarei":
        cube("Hiramekarei_shared_lock", (0, -.024, .58), (.23, .046, .086), materials["accent"], asset_col, root, .015)
        torus("Hiramekarei_seal_ring", (0, -.052, .58), .040, .005, materials["metal"], asset_col, root, rotation=(math.pi / 2, 0, 0), scale=(1, 1.2, 1))
    root["asset_role"] = "weapon_root"
    return root


def build_scabbard(entry, asset_col, weapon_root, mats):
    if entry.get("shape") not in ("katana", "nodachi", "saber", "short_blade", "wavy", "wooden"):
        return None, []
    sheath_col = collection("Scabbard · " + entry["name"], asset_col)
    sheath_root = root_empty(slug(entry["id"]).upper() + "_SCABBARD_ROOT", sheath_col, "optional_scabbard_root")
    sheath_root.location = (0.24, 0.12, 0.0)
    length = PROFILE.get(entry.get("shape"), PROFILE["katana"])[1] * (0.93 if entry.get("shape") == "short_blade" else 1.0)
    grip_len = .20 if entry.get("shape") in ("short_blade", "saber") else .28
    start = grip_len + .07
    radius = .033 if entry.get("shape") in ("katana", "wavy", "wooden") else .040
    sheath_mat = material(f"M_{slug(entry['id'])}_scabbard", entry.get("grip_color", PALETTE["dark"]), .12, .48)
    # A tapered, twelve-sided sheath with a finished throat and end cap.
    verts, faces = [], []
    rings = 20
    for ri in range(rings + 1):
        t = ri / rings
        rad = radius * (1.0 - .15 * t)
        z = start + length * t
        curve_x = .027 * math.sin(t * math.pi * .72) if entry.get("shape") in ("katana", "nodachi") else 0.0
        for j in range(12):
            a = 2 * math.pi * j / 12
            verts.append((curve_x + rad * math.cos(a), rad * .70 * math.sin(a), z))
    for ri in range(rings):
        for j in range(12):
            a = ri * 12 + j
            b = ri * 12 + (j + 1) % 12
            faces.append((a, b, b + 12, a + 12))
    faces.extend([tuple(range(11, -1, -1)), tuple(rings * 12 + j for j in range(12))])
    sheath = new_mesh("Scabbard_body", verts, faces, sheath_col, [sheath_mat], None, sheath_root, smooth=True)
    torus("Scabbard_throat", (0, 0, start + .026), radius * .85, .0035, mats["metal"], sheath_col, sheath_root, scale=(1, .7, .8))
    torus("Scabbard_endcap", (0, 0, start + length - .016), radius * .82, .003, mats["metal"], sheath_col, sheath_root, scale=(1, .7, .8))
    for z in (start + length * .35, start + length * .65):
        torus("Scabbard_band", (0, 0, z), radius * .95, .0025, mats["accent"], sheath_col, sheath_root, scale=(1, .7, .7))
    objects = list(sheath_col.objects)
    # Keep the optional sheath beside the weapon in the master scene, with a matching scale later.
    return sheath_root, objects


def mesh_triangles(obj):
    if obj.type != "MESH":
        return 0
    return sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)


def measured_bounds(objects):
    points = []
    for obj in objects:
        if obj.type != "MESH":
            continue
        points.extend(obj.matrix_local @ vertex.co for vertex in obj.data.vertices)
    if not points:
        return [0.0, 0.0, 0.0]
    return [round(max(p[i] for p in points) - min(p[i] for p in points), 3) for i in range(3)]


def consolidate_for_export(source_objects, col, root, name):
    """Make a transient, modifier-applied runtime mesh; keep the editable source parts intact."""
    source_meshes = [obj for obj in source_objects if obj.type == "MESH"]
    copies = []
    for source in source_meshes:
        duplicate = source.copy()
        duplicate.data = source.data.copy()
        col.objects.link(duplicate)
        duplicate.parent = None
        duplicate.matrix_world = source.matrix_world.copy()
        bpy.ops.object.select_all(action="DESELECT")
        duplicate.select_set(True)
        bpy.context.view_layer.objects.active = duplicate
        bpy.ops.object.convert(target="MESH")
        copies.append(bpy.context.view_layer.objects.active)
    if not copies:
        raise ValueError(f"No meshes to export for {name}")
    bpy.ops.object.select_all(action="DESELECT")
    for obj in copies:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = copies[0]
    bpy.ops.object.join()
    merged = bpy.context.view_layer.objects.active
    merged.name = name
    merged.parent = root
    merged.matrix_parent_inverse.identity()
    add_uv(merged)
    return merged


def export_selection(filepath, objects, root, restore_transform=True):
    filepath.parent.mkdir(parents=True, exist_ok=True)
    saved = (root.location.copy(), root.rotation_euler.copy(), root.scale.copy())
    root.location = (0, 0, 0)
    root.rotation_euler = (0, 0, 0)
    root.scale = (1, 1, 1)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        if obj.name in bpy.context.view_layer.objects:
            obj.hide_set(False)
            obj.select_set(True)
    bpy.context.view_layer.objects.active = root
    bpy.ops.export_scene.gltf(
        filepath=str(filepath),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_materials="EXPORT",
    )
    bpy.ops.object.select_all(action="DESELECT")
    if restore_transform:
        root.location, root.rotation_euler, root.scale = saved
    return saved


def look_at(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat("-Z", "Y").to_euler()


def add_studio(col):
    world = bpy.data.worlds.new("Anime Swords · Studio World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.115, 0.14, 0.18, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.38
    bpy.context.scene.world = world
    cam_data = bpy.data.cameras.new("Catalog_Camera")
    cam = bpy.data.objects.new("Catalog_Camera", cam_data)
    col.objects.link(cam)
    cam.location = (0, -28, 6.0)
    look_at(cam, (0, 0, 6.0))
    bpy.context.scene.camera = cam
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = 16.3
    for name, loc, energy, size, target in (
        ("Key_softbox", (0, -8, 13), 2100, 8, (0, 0, 6)),
        ("Fill_softbox", (-8, -5, 5), 1300, 7, (0, 0, 6)),
        ("Rim_softbox", (0, 5, 9), 2400, 6, (0, 0, 6)),
    ):
        data = bpy.data.lights.new(name, "AREA")
        data.energy = energy
        data.shape = "DISK"
        data.size = size
        light = bpy.data.objects.new(name, data)
        col.objects.link(light)
        light.location = loc
        look_at(light, target)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = 2600
    scene.render.resolution_y = 2600
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "AgX"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.resolution_percentage = 100
    return cam


def text_object(name, body, loc, size, col):
    data = bpy.data.curves.new(name + "Font", "FONT")
    data.body = body
    data.size = size
    data.extrude = 0.0007
    obj = bpy.data.objects.new(name, data)
    col.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (math.pi / 2, 0, 0)
    mat = bpy.data.materials.get("M_Catalog_Label")
    if mat is None:
        mat = material("M_Catalog_Label", "#DBE2E8", .05, .58)
    obj.data.materials.append(mat)
    return obj


def render_catalog(assets, stage_col, output, render_heroes=True, render_individual=False):
    scene = bpy.context.scene
    for obj in list(stage_col.objects):
        if obj.type in ("CAMERA", "LIGHT", "FONT"):
            bpy.data.objects.remove(obj, do_unlink=True)
    cam = add_studio(stage_col)
    # Master contact sheet: 10 columns x 10 rows, with small French-readable labels.
    columns = min(10, max(3, math.ceil(math.sqrt(len(assets)))))
    rows = math.ceil(len(assets) / columns)
    for idx, record in enumerate(assets):
        col_idx, row = idx % columns, idx // columns
        x = (col_idx - (columns - 1) * 0.5) * 1.55
        z = 0.04 + row * 1.34
        record["root"].location = (x, 0, z)
        record["root"].scale = (.70, .70, .70)
        if record["scabbard_root"]:
            record["scabbard_root"].location = (x + .24, .12, z)
            record["scabbard_root"].scale = (.70, .70, .70)
        label = f"{idx + 1:03d}  {record['entry']['name'][:23]}"
        text_object("Label_" + slug(record["entry"]["id"]), label, (x - .68, -.08, z - .12), .074, stage_col)
    layout_width = (columns - 1) * 1.55 + 1.65
    layout_height = (rows - 1) * 1.34 + 1.22
    camera_scale = max(layout_width, layout_height) * 1.03
    center_z = ((rows - 1) * 1.34 + 1.05) * 0.5
    scene.camera.data.ortho_scale = camera_scale
    scene.camera.location = (0, -28, center_z)
    look_at(scene.camera, (0, 0, center_z))
    scene.render.resolution_x, scene.render.resolution_y = 2400, 2400
    scene.render.filepath = str(output / "preview_100_catalog.png")
    bpy.ops.render.render(write_still=True)

    if render_heroes:
        # Three full-size views cover the iconic fish-toothed, black katana, and giant slab silhouettes.
        want = ("naruto-samehada", "fate-excalibur", "berserk-dragon-slayer")
        for hero_id in want:
            record = next((r for r in assets if r["entry"]["id"] == hero_id), None)
            if record is None:
                continue
            all_asset_objects = []
            for r in assets:
                all_asset_objects.extend(r["objects"])
                all_asset_objects.extend(r["scabbard_objects"])
            for obj in all_asset_objects:
                obj.hide_render = True
            for obj in record["objects"]:
                obj.hide_render = False
            if record["scabbard_root"]:
                for obj in record["scabbard_objects"]:
                    obj.hide_render = True
            root = record["root"]
            old = (root.location.copy(), root.rotation_euler.copy(), root.scale.copy())
            root.location, root.rotation_euler, root.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)
            for obj in stage_col.objects:
                if obj.type == "FONT":
                    obj.hide_render = True
            hero_height = record["dimensions"][2]
            hero_center = hero_height * .50
            scene.camera.location = (2.6, -4.5, hero_center + .80)
            look_at(scene.camera, (0, 0, hero_center))
            scene.camera.data.ortho_scale = max(2.4, hero_height * 1.55)
            scene.render.resolution_x, scene.render.resolution_y = 1800, 1400
            scene.render.filepath = str(output / "previews" / f"hero_{slug(record['entry']['id'])}.png")
            Path(scene.render.filepath).parent.mkdir(parents=True, exist_ok=True)
            bpy.ops.render.render(write_still=True)
            root.location, root.rotation_euler, root.scale = old
            for obj in all_asset_objects:
                obj.hide_render = False
            for obj in stage_col.objects:
                if obj.type == "FONT":
                    obj.hide_render = False
        # Return to the overview camera after hero passes.
        scene.camera.location = (0, -28, center_z)
        look_at(scene.camera, (0, 0, center_z))
        scene.camera.data.ortho_scale = camera_scale
        scene.render.resolution_x, scene.render.resolution_y = 2400, 2400

    if render_individual:
        # Individual three-quarter closeups expose the bevels, guard construction,
        # wraps and signature details so the reviewer can judge every piece.
        per_asset = output / "previews" / "per_asset"
        per_asset.mkdir(parents=True, exist_ok=True)
        all_asset_objects = []
        for record in assets:
            all_asset_objects.extend(record["objects"])
            all_asset_objects.extend(record["scabbard_objects"])
        for label in stage_col.objects:
            if label.type == "FONT":
                label.hide_render = True
        camera_state = (scene.camera.location.copy(), scene.camera.rotation_euler.copy(), scene.camera.data.ortho_scale)
        render_path_state = scene.render.filepath
        lights = [o for o in stage_col.objects if o.type == "LIGHT"]
        light_states = [(o.location.copy(), o.rotation_euler.copy(), o.data.energy, o.data.size) for o in lights]
        for idx, record in enumerate(assets, 1):
            for obj in all_asset_objects:
                obj.hide_render = True
            for obj in record["objects"]:
                obj.hide_render = False
            for obj in record["scabbard_objects"]:
                obj.hide_render = True
            root = record["root"]
            old = (root.location.copy(), root.rotation_euler.copy(), root.scale.copy())
            root.location, root.rotation_euler, root.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)
            height = record["dimensions"][2]
            center_z = height * .50
            scene.camera.location = (height * 2.0, -height * 2.0, center_z + height * .72)
            look_at(scene.camera, (0, 0, center_z))
            scene.camera.data.ortho_scale = max(height * 1.48, max(record["dimensions"][0], record["dimensions"][1]) * 2.6)
            light_specs = (((-2.1, -3.2, center_z + 1.5), 780, 3.2),
                           ((2.8, -1.5, center_z + .2), 360, 2.6),
                           ((-.5, 2.2, center_z + 1.0), 950, 2.4))
            for light, (location, energy, size) in zip(lights, light_specs):
                light.location = location
                light.data.energy = energy
                light.data.shape = "DISK"
                light.data.size = size
                look_at(light, (0, 0, center_z))
            scene.render.resolution_x, scene.render.resolution_y = 960, 1200
            scene.render.filepath = str(per_asset / f"{idx:03d}_{slug(record['entry']['id'])}.png")
            bpy.ops.render.render(write_still=True)
            root.location, root.rotation_euler, root.scale = old
            if idx % 10 == 0 or idx == len(assets):
                print(f"[qa renders] {idx}/{len(assets)} · {record['entry']['name']}")
        for obj in all_asset_objects:
            obj.hide_render = False
        for label in stage_col.objects:
            if label.type == "FONT":
                label.hide_render = False
        scene.camera.location, scene.camera.rotation_euler, scene.camera.data.ortho_scale = camera_state
        for light, state in zip(lights, light_states):
            light.location, light.rotation_euler, light.data.energy, light.data.size = state
        scene.render.resolution_x, scene.render.resolution_y = 2400, 2400
        scene.render.filepath = render_path_state


def configure_scene():
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "AgX"
    scene.render.image_settings.color_mode = "RGBA"


def run():
    args = cli_args()
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    exports_dir = output / "exports"
    exports_dir.mkdir(exist_ok=True)
    scabbards_dir = exports_dir / "scabbards"
    scabbards_dir.mkdir(exist_ok=True)
    with args.catalog.resolve().open("r", encoding="utf-8-sig") as f:
        catalog = json.load(f)
    if not isinstance(catalog, list) or not catalog:
        raise ValueError("catalog.json must be a non-empty JSON list")
    if len(catalog) != 100 and not args.max_assets:
        raise ValueError(f"Expected exactly 100 entries; got {len(catalog)}")
    if len({entry.get("id") for entry in catalog}) != len(catalog):
        raise ValueError("Catalog IDs must be unique")
    if args.render_only:
        source_scene = output / "Anime_Swords_100.blend"
        if not source_scene.is_file():
            raise FileNotFoundError(f"No saved scene to render: {source_scene}")
        bpy.ops.wm.open_mainfile(filepath=str(source_scene))
        stage_col = bpy.data.collections.get("REVIEW ONLY · studio and labels")
        if stage_col is None:
            stage_col = collection("REVIEW ONLY · studio and labels")
        entries_by_id = {entry["id"]: entry for entry in catalog}
        manifest_path = output / "catalog_manifest.json"
        saved_manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else []
        manifest_by_id = {entry["id"]: entry for entry in saved_manifest}
        roots = [o for o in bpy.data.objects if o.type == "EMPTY" and o.get("asset_role") == "weapon_root"]
        records = []
        for root in roots:
            entry = entries_by_id.get(root.get("catalog_id"))
            if not entry:
                continue
            asset_col = root.users_collection[0]
            all_objects = list(asset_col.all_objects)
            sheath_root = next((o for o in all_objects if o.get("asset_role") == "optional_scabbard_root"), None)
            sheath_objects = ([sheath_root] + list(sheath_root.children)) if sheath_root else []
            weapon_objects = [root] + [o for o in all_objects if o != root and o not in sheath_objects]
            stats = manifest_by_id.get(entry["id"], {})
            records.append({
                "entry": entry,
                "root": root,
                "objects": weapon_objects,
                "scabbard_root": sheath_root,
                "scabbard_objects": sheath_objects,
                "triangles": stats.get("triangles_runtime_mesh", 0),
                "dimensions": stats.get("dimensions_m", [0.2, 0.1, 1.2]),
                "glb": stats.get("glb"),
                "scabbard_glb": stats.get("scabbard_glb"),
            })
        if len(records) != len(catalog):
            raise ValueError(f"Saved scene has {len(records)} weapon roots; catalog has {len(catalog)} entries")
        order = {entry["id"]: index for index, entry in enumerate(catalog)}
        records.sort(key=lambda r: order[r["entry"]["id"]])
        render_catalog(records, stage_col, output, render_individual=args.render_individual)
        bpy.ops.wm.save_as_mainfile(filepath=str(source_scene))
        print(f"[done] Refreshed previews and saved scene: {source_scene}")
        return
    if args.max_assets:
        catalog = catalog[:args.max_assets]

    configure_scene()
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in list(bpy.data.collections):
        if col.users == 0:
            bpy.data.collections.remove(col)
    master_col = collection("ANIME SWORDS · 100 iconic blades")
    stage_col = collection("REVIEW ONLY · studio and labels")
    records = []
    manifest = []
    for index, entry in enumerate(catalog, 1):
        expected = ("id", "name", "series", "wielder", "shape", "guard", "blade_color", "accent_color", "grip_color", "motif", "detail")
        missing = [key for key in expected if key not in entry]
        if missing:
            raise ValueError(f"Catalog entry {index} is missing: {', '.join(missing)}")
        asset_col = collection(f"{index:03d} · {entry['name']} · {entry['series']}", master_col)
        mats = create_material_set(entry)
        root = build_weapon(entry, asset_col, mats)
        scabbard_root, scabbard_objects = build_scabbard(entry, asset_col, root, mats)
        # Child collections are not included by .objects; collect the weapon root and meshes,
        # while leaving any optional scabbard collection out of the weapon GLB.
        objects = [o for o in asset_col.all_objects if o not in scabbard_objects]
        if root not in objects:
            objects.insert(0, root)
        # Export LOD-independent game prop with stable pommel pivot, then export its optional matching sheath separately.
        for obj in objects:
            if obj.type == "MESH":
                for mod in list(obj.modifiers):
                    if mod.type in ("BEVEL", "WEIGHTED_NORMAL"):
                        # The GLB exporter applies these to its evaluated mesh.
                        pass
        fname = f"{index:03d}_{slug(entry['id'])}.glb"
        weapon_path = exports_dir / fname
        runtime_mesh = consolidate_for_export(objects, asset_col, root, slug(entry["id"]).upper() + "_RUNTIME_MESH")
        export_selection(weapon_path, [root, runtime_mesh], root)
        if scabbard_root:
            sheath_objs = list(scabbard_root.children)
            sheath_path = scabbards_dir / fname.replace(".glb", "_scabbard.glb")
            sheath_mesh = consolidate_for_export(sheath_objs, asset_col, scabbard_root, slug(entry["id"]).upper() + "_SCABBARD_RUNTIME_MESH")
            export_selection(sheath_path, [scabbard_root, sheath_mesh], scabbard_root)
            sheath_mesh_data = sheath_mesh.data
            bpy.data.objects.remove(sheath_mesh, do_unlink=True)
            if sheath_mesh_data.users == 0:
                bpy.data.meshes.remove(sheath_mesh_data)
        else:
            sheath_path = None
        source_triangles = sum(mesh_triangles(o) for o in objects)
        triangles = mesh_triangles(runtime_mesh)
        dimensions = measured_bounds([runtime_mesh])
        runtime_mesh_data = runtime_mesh.data
        bpy.data.objects.remove(runtime_mesh, do_unlink=True)
        if runtime_mesh_data.users == 0:
            bpy.data.meshes.remove(runtime_mesh_data)
        record = {
            "entry": entry,
            "root": root,
            "objects": objects,
            "scabbard_root": scabbard_root,
            "scabbard_objects": scabbard_objects,
            "triangles": triangles,
            "source_triangles": source_triangles,
            "dimensions": dimensions,
            "glb_bytes": weapon_path.stat().st_size,
            "glb": str(Path("exports") / fname),
            "scabbard_glb": str(Path("exports/scabbards") / fname.replace(".glb", "_scabbard.glb")) if scabbard_root else None,
            "scabbard_bytes": sheath_path.stat().st_size if sheath_path else None,
        }
        records.append(record)
        manifest.append({
            **entry,
            "index": index,
            "glb": record["glb"],
            "scabbard_glb": record["scabbard_glb"],
            "triangles_runtime_mesh": triangles,
            "triangles_editable_source": source_triangles,
            "dimensions_m": dimensions,
            "glb_bytes": record["glb_bytes"],
            "scabbard_bytes": record["scabbard_bytes"],
            "blender_collection": asset_col.name,
            "pivot": "pommel base; Blender +Z blade axis, glTF exported Y-up",
        })
        if index % 10 == 0 or index == len(catalog):
            print(f"[collection] {index}/{len(catalog)} · {entry['name']} · {triangles:,} runtime / {source_triangles:,} source triangles")

    # Arrange a small, editable gallery in the source scene.
    for i, rec in enumerate(records):
        col_idx, row = i % 10, i // 10
        x = (col_idx - 4.5) * 1.55
        z = .04 + row * 1.34
        rec["root"].location = (x, 0, z)
        rec["root"].scale = (.70, .70, .70)
        if rec["scabbard_root"]:
            rec["scabbard_root"].location = (x + .24, .12, z)
            rec["scabbard_root"].scale = (.70, .70, .70)

    if args.render or args.render_individual:
        render_catalog(records, stage_col, output, render_individual=args.render_individual)
    else:
        add_studio(stage_col)
    bpy.ops.wm.save_as_mainfile(filepath=str(output / "Anime_Swords_100.blend"))
    (output / "catalog_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    report_lines = [
        "# Revue qualité — Collection de 100 épées d’anime",
        "",
        f"- Entrées produites : **{len(records)}**",
        f"- Blender : **{bpy.app.version_string}**",
        f"- Seed : **{args.seed}** (la géométrie est déterministe)",
        f"- Exports d’armes : **{len(records)} GLB séparés**",
        f"- Exports de fourreaux : **{sum(1 for r in records if r['scabbard_root'])} GLB séparés**",
        f"- Triangles runtime : **{sum(r['triangles'] for r in records):,}** dans les maillages fusionnés et biseaux appliqués; source éditable avant modificateurs : **{sum(r['source_triangles'] for r in records):,}**.",
        f"- Dimensions source (X/Y/Z) : **{min(r['dimensions'][2] for r in records):.3f} à {max(r['dimensions'][2] for r in records):.3f} m en hauteur**; toutes les valeurs par arme sont dans `catalog_manifest.json`.",
        f"- Taille totale des GLB d’armes : **{sum(r['glb_bytes'] for r in records):,} octets**; fourreaux séparés : **{sum(r['scabbard_bytes'] or 0 for r in records):,} octets**.",
        "- Unités : mètres; pivot au bas du pommeau; axe de lame +Z dans Blender / +Y vertical en GLB.",
        "- Matériaux : Principled BSDF, palettes canoniques stylisées, acier, tranchant et ferrures séparés; textures externes : aucune.",
        "- Géométrie V2 : section de lame forgée avec biseaux et cannelures réelles, gardes X/Z épaisses, rubans de poignée maillés, écailles bombées et signatures spécifiques.",
        "- Décors de rendu et caméras : scène de revue seulement; les GLB ne les contiennent pas.",
        "- Formes atypiques (paire, fouet-lame, bois, mécanisme) : conservées comme ensembles d’objets dans les exports.",
        "- Fidélité des références : formes et couleurs interprétées depuis des connaissances générales; les 100 designs n’ont pas été comparés à des images de référence locales.",
        "- Statut moteur : GLB génériques exportés; aucune importation en Unity, Unreal, Godot ou Roblox n’a été exécutée.",
        "",
        "## Portes qualité",
        "",
        "| Porte | État | Évidence / limite |",
        "|---|---|---|",
        f"| Génération des {len(records)} modèles | pass | Une scène éditable et un GLB séparé par entrée. |",
        f"| Rendus de revue individuels | {'pass' if args.render_individual else 'not_tested'} | {len(records) if args.render_individual else 0} vues rapprochées en trois-quarts dans `previews/per_asset/`; la revue humaine par l’agent reste à consigner séparément. |",
        "| Réimport GLB | not_tested | Aucun import test n’est fait par le générateur. |",
        "| Intégration en jeu | not_tested | Aucun projet moteur n’a été trouvé dans le workspace. |",
        "",
        "Les triangles runtime comptent les maillages fusionnés après application des modificateurs. Les triangles source éditables avant modificateurs sont indiqués séparément. Le statut AAA désigne ici une cible de qualité visuelle; aucune certification de production studio ou d’intégration moteur n’est revendiquée.",
    ]
    (output / "quality_report.md").write_text("\n".join(report_lines) + "\n", encoding="utf-8")
    print(f"[done] Scene: {output / 'Anime_Swords_100.blend'}")
    print(f"[done] Manifest: {output / 'catalog_manifest.json'}")
    print(f"[done] Quality report: {output / 'quality_report.md'}")


if __name__ == "__main__":
    run()
