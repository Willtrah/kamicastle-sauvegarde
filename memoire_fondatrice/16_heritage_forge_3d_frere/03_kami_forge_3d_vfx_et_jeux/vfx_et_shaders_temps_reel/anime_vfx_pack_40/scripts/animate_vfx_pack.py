"""Generate and animate a 40-effect anime VFX library in Blender 4.5.

Run with Blender, for example:
    blender -b --factory-startup --python animate_vfx_pack.py -- --effect composite

The script prefers 4x4 flipbook atlases in assets/flipbooks/fx_01.png ...
fx_40.png, then falls back to assets/fx_01.png ... fx_40.png. A missing image
is replaced with an original, deterministic procedural effect.
"""

from __future__ import annotations

import argparse
import json
import math
import random
import re
import sys
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = ROOT / "assets"
OUTPUT_DIR = ROOT / "output"
EFFECT_COUNT = 40
SOURCE_FPS = 24
FPS = 120
SOURCE_FRAME_END = 64


def retime_frame(source_frame):
    """Keep the original 24 FPS timing when the scene runs at 120 FPS."""
    return 1 + (source_frame - 1) * (FPS // SOURCE_FPS)


FRAME_END = retime_frame(SOURCE_FRAME_END)

MOTION_FAMILIES = {
    "fire_projectile": "projectile", "ice_projectile": "projectile",
    "wind_projectile": "projectile", "projectile_trail": "projectile", "beam": "projectile",
    "fire_slash": "slash", "lightning_slash": "slash", "water_slash": "slash",
    "dark_slash": "slash", "sword_trail": "slash", "wind_slash": "slash", "crescent_slash": "slash",
    "fire_ring": "orbit", "lightning_ring": "orbit", "energy_orb": "orbit",
    "energy_orbit": "orbit", "portal": "orbit", "magic_circle": "orbit",
    "rune_circle": "orbit", "rune_burst": "orbit", "orbiting_rings": "orbit", "shield": "orbit",
    "fire_vortex": "vortex", "wind_vortex": "vortex", "shadow_vortex": "vortex",
    "dust_vortex": "vortex", "ribbon_trails": "vortex",
    "water_wave": "wave", "water_splash": "wave", "shockwave": "wave",
    "energy_wings": "aura", "blue_flame_aura": "aura", "fire_aura": "aura",
    "ultimate_aura": "aura", "healing_pulse": "aura",
    "poison_cloud": "float", "floating_flames": "float", "petal_burst": "float",
    "bubble_cluster": "float", "energy_bloom": "float", "mist": "float",
    "lightning_arc": "flicker", "lightning_burst": "flicker", "lightning_field": "flicker",
    "lightning_impact": "flicker", "light_flash": "flicker", "graphic_flash": "flicker",
}


def motion_family(effect_type):
    return MOTION_FAMILIES.get(str(effect_type).lower(), "impact")

# Original names and palettes make the no-image fallback easy to identify.
EFFECTS = [
    ("EmberBurst", "flame", (1.00, 0.20, 0.035)),
    ("BlueChidori", "lightning", (0.18, 0.62, 1.00)),
    ("AquaSpiral", "water", (0.08, 0.74, 1.00)),
    ("FrostBloom", "ice", (0.55, 0.92, 1.00)),
    ("VoidPortal", "portal", (0.48, 0.18, 1.00)),
    ("SolarHalo", "halo", (1.00, 0.68, 0.08)),
    ("WindCrescent", "wind", (0.38, 1.00, 0.74)),
    ("ShadowSlash", "slash", (0.38, 0.22, 0.72)),
    ("ThunderNova", "lightning", (1.00, 0.84, 0.10)),
    ("RosePetal", "petal", (1.00, 0.20, 0.48)),
    ("MagmaCrack", "crack", (1.00, 0.24, 0.04)),
    ("MoonArc", "slash", (0.58, 0.72, 1.00)),
    ("SpiritFlame", "flame", (0.20, 1.00, 0.80)),
    ("PoisonMist", "mist", (0.46, 1.00, 0.08)),
    ("ImpactRing", "ring", (1.00, 0.92, 0.58)),
    ("CrimsonSeal", "rune", (1.00, 0.08, 0.19)),
    ("Starfall", "shards", (1.00, 0.74, 0.18)),
    ("TidalCrown", "water", (0.08, 0.42, 1.00)),
    ("SakuraCyclone", "petal", (1.00, 0.40, 0.65)),
    ("CrystalLance", "ice", (0.48, 0.88, 1.00)),
    ("BlackHole", "portal", (0.24, 0.10, 0.42)),
    ("GoldenRoar", "ring", (1.00, 0.52, 0.08)),
    ("JadeDragon", "wind", (0.16, 1.00, 0.52)),
    ("ArcaneGlyph", "rune", (0.46, 0.30, 1.00)),
    ("DemonClaw", "slash", (0.85, 0.03, 0.16)),
    ("CometTrail", "shards", (0.16, 0.70, 1.00)),
    ("SmokePhantom", "mist", (0.64, 0.58, 0.82)),
    ("EarthRupture", "crack", (0.80, 0.34, 0.10)),
    ("RadiantCross", "rune", (1.00, 0.96, 0.72)),
    ("VioletSurge", "lightning", (0.70, 0.24, 1.00)),
    ("PhoenixWing", "flame", (1.00, 0.42, 0.06)),
    ("GlacierShatter", "ice", (0.32, 0.84, 1.00)),
    ("AbyssTendrils", "mist", (0.30, 0.08, 0.58)),
    ("PrismBurst", "shards", (0.22, 0.95, 1.00)),
    ("WindTunnel", "wind", (0.56, 1.00, 0.92)),
    ("MeteorImpact", "crack", (1.00, 0.36, 0.06)),
    ("CelestialGate", "portal", (0.90, 0.62, 1.00)),
    ("HealingPulse", "halo", (0.20, 1.00, 0.62)),
    ("NightmareBurst", "ring", (0.78, 0.08, 0.28)),
    ("FinalFlash", "shards", (1.00, 0.90, 0.24)),
]


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--effect", default="composite", help="composite, 1-40, fx_01, or an effect name")
    parser.add_argument("--output-dir", type=Path, default=OUTPUT_DIR)
    parser.add_argument("--frame", type=int, default=retime_frame(18))
    parser.add_argument("--resolution", type=int, default=1600)
    parser.add_argument("--render-animation", action="store_true", help="render the complete timeline to an H.264 MP4")
    parser.add_argument("--animation-resolution", type=int, default=640, help="width used by --render-animation")
    parser.add_argument("--animation-samples", type=int, default=16, help="Eevee render samples used by --render-animation")
    parser.add_argument("--no-render", action="store_true", help="save the .blend without rendering a preview")
    return parser.parse_args(argv)


def safe_name(name):
    return "".join(c if c.isalnum() or c in "_-" else "_" for c in name)


def hex_color(c, alpha=1.0):
    return (c[0], c[1], c[2], alpha)


def srgb_to_linear(v):
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def make_emission(name, color, strength=5.0, alpha=1.0, image=None):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = hex_color(color, alpha)
    mat.use_nodes = True
    mat.surface_render_method = "DITHERED"
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (520, 20)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (220, 20)
    bsdf.inputs["Base Color"].default_value = hex_color(color)
    bsdf.inputs["Roughness"].default_value = 0.8
    bsdf.inputs["Emission Color"].default_value = hex_color(color)
    bsdf.inputs["Emission Strength"].default_value = strength
    bsdf.inputs["Alpha"].default_value = alpha
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    alpha_socket = bsdf.inputs["Alpha"]
    emission_socket = bsdf.inputs["Emission Strength"]
    if image is not None:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = image
        tex.interpolation = "Linear"
        tex.extension = "CLIP"
        tex.location = (-300, 60)
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        # Keep a separate animated multiplier so the source PNG alpha is preserved
        # while the effect fades in and out on the timeline.
        fade = nt.nodes.new("ShaderNodeMath")
        fade.operation = "MULTIPLY"
        fade.location = (-20, -120)
        fade.inputs[1].default_value = alpha
        nt.links.new(tex.outputs["Alpha"], fade.inputs[0])
        nt.links.new(fade.outputs["Value"], alpha_socket)
        alpha_socket = fade.inputs[1]
    return mat, alpha_socket, emission_socket


def place_in_collection(obj, collection):
    for existing in tuple(obj.users_collection):
        existing.objects.unlink(obj)
    collection.objects.link(obj)
    return obj


def parent_keep_transform(obj, parent):
    world = obj.matrix_world.copy()
    obj.parent = parent
    obj.matrix_world = world


def new_curve(name, points, radius, material, collection, cyclic=False):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 1
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for p, co in zip(spline.points, points):
        p.co = (co[0], co[1], co[2] if len(co) > 2 else 0.03, 1.0)
    spline.use_cyclic_u = cyclic
    obj = bpy.data.objects.new(name, curve)
    collection.objects.link(obj)
    curve.materials.append(material)
    return obj


def add_mesh(name, verts, faces, material, collection):
    mesh = bpy.data.meshes.new(name + "Mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    if material:
        mesh.materials.append(material)
    return obj


def add_ellipsoid(name, loc, scale, material, collection, parent):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=1, location=loc)
    obj = place_in_collection(bpy.context.object, collection)
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(material)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    parent_keep_transform(obj, parent)
    return obj


def add_triangle_shard(name, x, y, angle, length, width, material, collection, parent, z=0.1):
    # A tapered ink-sharp triangle with a tiny extrusion for readable silhouette.
    bx, by = math.cos(angle), math.sin(angle)
    px, py = -by, bx
    tip = (x + bx * length, y + by * length, z)
    left = (x + px * width * 0.5, y + py * width * 0.5, z)
    right = (x - px * width * 0.5, y - py * width * 0.5, z)
    obj = add_mesh(name, [tip, left, right], [(0, 1, 2)], material, collection)
    parent_keep_transform(obj, parent)
    return obj


def generate_procedural_effect(index, collection, root):
    name, kind, color = EFFECTS[index]
    rng = random.Random(7400 + index * 97)
    mat, _, _ = make_emission(f"M_{index + 1:02d}_{name}", color, strength=5.8, alpha=0.93)
    white, _, _ = make_emission(f"M_{index + 1:02d}_{name}_Core", (1.0, 0.93, 0.78), strength=9.0, alpha=0.98)
    accent = tuple(min(1.0, ch * 0.64 + 0.28) for ch in color)
    rim, _, _ = make_emission(f"M_{index + 1:02d}_{name}_Rim", accent, strength=3.8, alpha=0.7)

    def ring(radius, material=mat, width=0.022, eccentricity=1.0, phase=0.0, n=48):
        points = []
        for i in range(n):
            a = math.tau * i / n + phase
            points.append((math.cos(a) * radius, math.sin(a) * radius * eccentricity, 0.04))
        obj = new_curve(f"FX_{index + 1:02d}_{name}_Ring", points, width, material, collection, True)
        parent_keep_transform(obj, root)
        return obj

    def arc(radius, start, end, material=mat, width=0.03, yscale=1.0, steps=24):
        points = []
        for i in range(steps + 1):
            t = i / steps
            a = start + (end - start) * t
            points.append((radius * math.cos(a), radius * yscale * math.sin(a), 0.05))
        obj = new_curve(f"FX_{index + 1:02d}_{name}_Arc", points, width, material, collection)
        parent_keep_transform(obj, root)
        return obj

    if kind in ("portal", "halo", "ring"):
        ring(0.47, rim, 0.035, 0.88)
        ring(0.69, mat, 0.018, 0.92, 0.12)
        arc(0.83, -0.15, 2.6, white, 0.012, 0.86)
        for i in range(12):
            a = math.tau * i / 12 + 0.11
            r0, r1 = 0.54, 0.72 if i % 3 == 0 else 0.64
            new_curve_obj = new_curve(
                f"FX_{index + 1:02d}_{name}_Tick_{i:02d}",
                [(math.cos(a) * r0, math.sin(a) * r0, 0.08), (math.cos(a) * r1, math.sin(a) * r1, 0.08)],
                0.018, white if i % 3 == 0 else rim, collection)
            parent_keep_transform(new_curve_obj, root)
        add_ellipsoid("Core", (0, 0, 0.01), (0.20, 0.20, 0.09), mat, collection, root)
    elif kind == "lightning":
        for branch in range(7):
            a = math.tau * branch / 7 + rng.uniform(-0.15, 0.15)
            ux, uy = math.cos(a), math.sin(a)
            px, py = -uy, ux
            length = rng.uniform(0.55, 0.95)
            points = [(0.04 * ux, 0.04 * uy, 0.07)]
            for k in range(1, 8):
                t = k / 8
                wiggle = rng.uniform(-0.13, 0.13)
                points.append((ux * length * t + px * wiggle, uy * length * t + py * wiggle, 0.07 + 0.004 * k))
            points.append((ux * length, uy * length, 0.10))
            obj = new_curve(f"FX_{index + 1:02d}_{name}_Bolt_{branch:02d}", points, 0.028 if branch == 0 else 0.016, white if branch == 0 else mat, collection)
            parent_keep_transform(obj, root)
            if branch in (1, 3, 5):
                j = 4
                origin = Vector(points[j])
                side = Vector((-uy, ux, 0))
                tip = origin + Vector((ux, uy, 0)) * 0.26 + side * rng.choice((-1, 1)) * 0.22
                branch_obj = new_curve(f"FX_{index + 1:02d}_{name}_Fork_{branch:02d}", [origin, tip], 0.014, mat, collection)
                parent_keep_transform(branch_obj, root)
        ring(0.16, rim, 0.025)
    elif kind in ("flame", "mist", "water"):
        count = 7 if kind != "mist" else 11
        for i in range(count):
            a = math.tau * i / count + rng.uniform(-0.16, 0.16)
            radius = rng.uniform(0.20, 0.65)
            x, y = math.cos(a) * radius, math.sin(a) * radius
            if kind == "flame":
                length = rng.uniform(0.48, 0.94)
                width = rng.uniform(0.15, 0.28)
                add_triangle_shard(f"FX_{index + 1:02d}_{name}_Tongue_{i:02d}", x, y, a + math.pi / 2, length, width, white if i % 3 == 0 else mat, collection, root, 0.1 + i * 0.001)
            elif kind == "water":
                pts = [(x, y, 0.04), (x + math.cos(a) * 0.18, y + math.sin(a) * 0.18, 0.05), (x + math.cos(a + 0.45) * 0.46, y + math.sin(a + 0.45) * 0.46, 0.06)]
                obj = new_curve(f"FX_{index + 1:02d}_{name}_Jet_{i:02d}", pts, 0.036 if i % 3 == 0 else 0.022, white if i % 3 == 0 else mat, collection)
                parent_keep_transform(obj, root)
            else:
                scale = rng.uniform(0.18, 0.40)
                add_ellipsoid(f"FX_{index + 1:02d}_{name}_Puff_{i:02d}", (x, y, 0.02 + i * .003), (scale, scale * rng.uniform(.72, 1.2), .08), mat if i % 2 else rim, collection, root)
        if kind != "mist":
            ring(0.20, white, 0.035)
    elif kind in ("ice", "shards"):
        count = 9 if kind == "ice" else 14
        for i in range(count):
            a = math.tau * i / count + rng.uniform(-0.12, 0.12)
            r = rng.uniform(0.20, 0.50)
            length = rng.uniform(0.34, 0.82)
            width = rng.uniform(0.10, 0.25)
            add_triangle_shard(f"FX_{index + 1:02d}_{name}_Shard_{i:02d}", math.cos(a) * r, math.sin(a) * r, a + rng.uniform(-0.4, 0.4), length, width, white if i % 4 == 0 else mat, collection, root)
        ring(0.20, rim, 0.018)
    elif kind in ("wind", "petal"):
        for i in range(6 if kind == "wind" else 10):
            a = math.tau * i / (6 if kind == "wind" else 10) + rng.uniform(-0.1, 0.1)
            if kind == "wind":
                pts = []
                for step in range(18):
                    t = step / 17
                    radius = 0.16 + 0.72 * t
                    theta = a + t * (1.4 if i % 2 else -1.25)
                    pts.append((radius * math.cos(theta), radius * .72 * math.sin(theta), 0.03 + i * .002))
                obj = new_curve(f"FX_{index + 1:02d}_{name}_Gust_{i:02d}", pts, 0.020 if i % 2 else 0.029, white if i == 0 else mat, collection)
                parent_keep_transform(obj, root)
            else:
                x, y = math.cos(a) * rng.uniform(.30, .67), math.sin(a) * rng.uniform(.30, .67)
                shard = add_triangle_shard(f"FX_{index + 1:02d}_{name}_Petal_{i:02d}", x, y, a, rng.uniform(.18, .35), rng.uniform(.09, .18), mat if i % 2 else rim, collection, root)
                shard.rotation_euler.z = a
        ring(0.12, white, 0.028)
    elif kind in ("slash", "crack"):
        if kind == "slash":
            for i in range(3):
                ang = -0.85 + i * 0.13
                obj = arc(0.96 - i * .13, ang, ang + 1.8, white if i == 1 else mat, 0.045 if i == 1 else 0.025, 0.58 + i * .04)
                obj.rotation_euler.z = -0.55
        else:
            for ray in range(9):
                a = math.tau * ray / 9 + rng.uniform(-.13, .13)
                points = [(0.12 * math.cos(a), .12 * math.sin(a), .06)]
                steps = rng.randint(3, 5)
                for k in range(1, steps + 1):
                    t = k / steps
                    wiggle = rng.uniform(-.14, .14)
                    points.append((.88 * t * math.cos(a) - wiggle * math.sin(a), .88 * t * math.sin(a) + wiggle * math.cos(a), .07))
                obj = new_curve(f"FX_{index + 1:02d}_{name}_Fracture_{ray:02d}", points, 0.022 if ray else 0.04, white if ray == 0 else mat, collection)
                parent_keep_transform(obj, root)
            ring(.18, rim, .024)
    elif kind == "rune":
        ring(.72, mat, .022, .84)
        ring(.54, rim, .016, .9, .06)
        for i in range(8):
            a = math.tau * i / 8
            r1, r2 = (.35, .63) if i % 2 == 0 else (.43, .69)
            pts = [(math.cos(a) * r1, math.sin(a) * r1, .05), (math.cos(a + .28) * .52, math.sin(a + .28) * .52, .06), (math.cos(a + .48) * r2, math.sin(a + .48) * r2, .06)]
            obj = new_curve(f"FX_{index + 1:02d}_{name}_Rune_{i:02d}", pts, .015, white if i % 2 == 0 else mat, collection)
            parent_keep_transform(obj, root)
        add_triangle_shard("GlyphCore", -.10, -.10, math.pi / 4, .30, .26, white, collection, root)
    else:
        # A compact burst is the catch-all for future additions to EFFECTS.
        ring(.36, rim, .03)

    # Additional spark points keep even restrained motifs legible at thumbnail size.
    for i in range(4):
        a = math.tau * (i + index % 4 * .2) / 4
        r = 0.78 + rng.uniform(-.04, .08)
        add_triangle_shard(f"FX_{index + 1:02d}_{name}_Spark_{i:02d}", math.cos(a) * r, math.sin(a) * r, a, .12, .07, white, collection, root, .14)


def animate_flipbook_uv(material, texture_node, frame_count=16, columns=4, rows=4):
    """Step through the cells of a packed ImageGen flipbook across the scene."""
    tree = material.node_tree
    nodes = tree.nodes
    uv = nodes.new("ShaderNodeTexCoord")
    uv.name = "FX_FlipbookUV"
    uv.location = (-900, 220)
    scale = nodes.new("ShaderNodeVectorMath")
    scale.name = "FX_FlipbookCellScale"
    scale.operation = "SCALE"
    # Sample only the inner 84% of each tile. This avoids filtering into a
    # neighboring frame when an ImageGen halo approaches a cell boundary.
    scale.inputs[3].default_value = 1.0 / columns * 0.84
    scale.location = (-680, 220)
    cell_offset = nodes.new("ShaderNodeVectorMath")
    cell_offset.name = "FX_FrameOffset"
    cell_offset.operation = "ADD"
    cell_offset.location = (-450, 220)
    texture_node.location = (-210, 220)
    tree.links.new(uv.outputs["UV"], scale.inputs[0])
    tree.links.new(scale.outputs["Vector"], cell_offset.inputs[0])
    tree.links.new(cell_offset.outputs["Vector"], texture_node.inputs["Vector"])

    gutter = (1.0 / columns - scale.inputs[3].default_value) * 0.5
    for frame_index in range(frame_count):
        column = frame_index % columns
        top_row = frame_index // columns
        bottom_row = rows - 1 - top_row
        cell_offset.inputs[1].default_value = (
            column / columns + gutter,
            bottom_row / rows + gutter,
            0.0,
        )
        timeline_frame = round(1 + frame_index * (FRAME_END - 1) / max(1, frame_count - 1))
        cell_offset.inputs[1].keyframe_insert("default_value", frame=timeline_frame)

    if tree.animation_data and tree.animation_data.action:
        for curve in tree.animation_data.action.fcurves:
            if 'nodes["FX_FrameOffset"]' in curve.data_path:
                for key in curve.keyframe_points:
                    key.interpolation = "CONSTANT"


def build_sprite(index, collection, root, sprite_path, effect_type, flipbook=False):
    name, _, color = EFFECTS[index]
    image = bpy.data.images.load(str(sprite_path), check_existing=True)
    image.alpha_mode = "STRAIGHT"
    # Embed the rendered sprite in the .blend while retaining the loose PNG beside it.
    image.pack()
    mat, alpha_socket, emission_socket = make_emission(f"M_{index + 1:02d}_{name}_Sprite", color, 4.5, 1.0, image)
    if flipbook:
        image.name = f"FX_{index + 1:02d}_{name}_Flipbook_4x4"
        image.colorspace_settings.name = "sRGB"
        texture_node = next(node for node in mat.node_tree.nodes if node.type == "TEX_IMAGE")
        texture_node.interpolation = "Linear"
        animate_flipbook_uv(mat, texture_node)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
    obj = place_in_collection(bpy.context.object, collection)
    obj.name = f"FX_{index + 1:02d}_{name}_Sprite"
    obj.scale = (1.45, 1.45, 1.0)
    obj.data.materials.append(mat)
    parent_keep_transform(obj, root)
    family = motion_family(effect_type)
    if family == "flicker":
        # Electric and flash motifs strobe several times before the final fade.
        opacity_keys = ((1, 0.0, 0.0), (5, 0.6, 3.0), (7, 1.0, 7.0), (9, 0.08, 0.5),
                        (11, 1.0, 7.5), (14, 0.12, 0.6), (18, 1.0, 7.0), (21, 0.34, 1.6),
                        (25, 1.0, 7.5), (31, 0.55, 2.8), (38, 0.92, 5.0), (52, 0.48, 2.6), (64, 0.0, 0.0))
    elif family in {"orbit", "vortex"}:
        # Circular effects pulse while their contents rotate continuously.
        opacity_keys = ((1, 0.0, 0.0), (7, 1.0, 5.6), (18, 0.94, 4.8), (31, 1.0, 5.4),
                        (49, 0.72, 3.4), (58, 0.34, 1.6), (64, 0.0, 0.0))
    else:
        opacity_keys = ((1, 0.0, 0.0), (7, 1.0, 5.8), (18, 0.96, 4.8), (31, 0.88, 4.0),
                        (49, 0.62, 2.8), (58, 0.30, 1.3), (64, 0.0, 0.0))
    for source_frame, alpha, glow in opacity_keys:
        frame = retime_frame(source_frame)
        alpha_socket.default_value = alpha
        alpha_socket.keyframe_insert("default_value", frame=frame)
        emission_socket.default_value = glow
        emission_socket.keyframe_insert("default_value", frame=frame)
    return image, obj


def add_motion_motes(index, effect_type, color, collection, root):
    """Add small keyed meshes so every illustrated effect has moving sub-elements."""
    family = motion_family(effect_type)
    count = {"orbit": 3, "projectile": 4, "slash": 4, "wave": 5,
             "vortex": 4, "float": 5, "aura": 4, "flicker": 5, "impact": 6}[family]
    rng = random.Random(19031 + index * 137)
    mat, alpha_socket, emission_socket = make_emission(
        f"M_{index + 1:02d}_MotionMotes", color, strength=5.2, alpha=1.0)
    # Motes brighten with the hero pose and scatter or orbit independently of the card.
    for source_frame, alpha, glow in ((1, 0.0, 0.0), (10, 0.68, 4.2), (22, 0.82, 5.2),
                                      (38, 0.68, 4.2), (52, 0.26, 1.7), (64, 0.0, 0.0)):
        frame = retime_frame(source_frame)
        alpha_socket.default_value = alpha
        alpha_socket.keyframe_insert("default_value", frame=frame)
        emission_socket.default_value = glow
        emission_socket.keyframe_insert("default_value", frame=frame)

    source_frames = (1, 10, 22, 38, 52, 64)
    life = (0.04, 0.72, 1.0, 0.82, 0.40, 0.015)
    direction = -1.0 if index % 2 else 1.0
    for mote_index in range(count):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=1.0, location=(0, 0, 0.08))
        mote = place_in_collection(bpy.context.object, collection)
        mote.name = f"FX_{index + 1:02d}_Mote_{mote_index + 1:02d}"
        mote.data.materials.append(mat)
        parent_keep_transform(mote, root)
        angle = math.tau * mote_index / count + index * 0.173
        base_size = rng.uniform(0.014, 0.026)
        for source_frame, visibility in zip(source_frames, life):
            t = (source_frame - 1) / 57.0
            if family == "orbit":
                orbit_angle = angle + direction * math.tau * 1.15 * t
                radius = 0.56 + 0.07 * math.sin(math.tau * t + angle)
                x, y = radius * math.cos(orbit_angle), radius * math.sin(orbit_angle)
            elif family in {"projectile", "slash"}:
                radius = 0.12 + 0.46 * t
                x = -direction * radius * 0.55 + math.cos(angle) * radius * 0.55
                y = math.sin(angle) * radius + 0.10 * math.sin(math.tau * t + angle)
            elif family == "wave":
                x = math.cos(angle) * (0.18 + 0.38 * t)
                y = -0.22 + 0.62 * t + 0.08 * math.sin(math.tau * t + angle)
            elif family in {"vortex", "float", "aura"}:
                orbit_angle = angle + direction * math.tau * 0.72 * t
                radius = 0.18 + 0.36 * t
                x = math.cos(orbit_angle) * radius
                y = -0.12 + 0.55 * t + math.sin(orbit_angle) * radius * 0.55
            else:  # impact, ice shards, and electric sparks fly away from the core
                radius = 0.05 + 0.67 * t
                x = math.cos(angle) * radius
                y = math.sin(angle) * radius + 0.12 * t
            frame = retime_frame(source_frame)
            mote.location = (x, y, 0.10 + 0.006 * mote_index)
            mote.keyframe_insert("location", frame=frame)
            size = max(0.001, base_size * visibility)
            mote.scale = (size, size * rng.uniform(0.78, 1.22), size * 0.62)
            mote.keyframe_insert("scale", frame=frame)
            mote.rotation_euler.z = angle + direction * t * math.tau
            mote.keyframe_insert("rotation_euler", frame=frame)
        if mote.animation_data and mote.animation_data.action:
            for fcurve in mote.animation_data.action.fcurves:
                for key in fcurve.keyframe_points:
                    key.interpolation = "BEZIER"
    return count


def add_animation(root, index, mode, effect_type, base_location):
    """Give each VFX family a different transform choreography, not just a fade."""
    family = motion_family(effect_type)
    frames = (1, 9, 20, 36, 49, 64)
    if mode == "composite":
        scales = (0.10, 0.88, 1.00, 0.96, 0.84, 0.035)
        scale_base = 1.0
        distance = 0.48
    else:
        scales = (0.08, 1.05, 1.55, 1.42, 1.16, 0.001)
        scale_base = 1.0
        distance = 1.0
    phase = (index % 5) * 0.035
    direction = -1.0 if index % 2 else 1.0

    # Per-family paths and shape changes: projectiles travel, slashes sweep,
    # rings spin, waves roll, clouds rise, and impacts kick outward.
    paths = {
        "projectile": {
            "offsets": ((-0.9, -0.14), (-0.52, -0.06), (0.0, 0.0), (0.28, 0.12), (0.58, 0.20), (1.0, 0.28)),
            "angles": (-0.62, -0.38, -0.10, 0.16, 0.32, 0.52),
            "sx": (0.62, 1.05, 1.35, 1.25, 0.92, 0.10), "sy": (0.78, 0.82, 0.78, 0.82, 0.72, 0.10),
        },
        "slash": {
            "offsets": ((-0.66, -0.42), (-0.42, -0.27), (0.0, 0.0), (0.24, 0.18), (0.53, 0.35), (0.90, 0.54)),
            "angles": (-0.92, -0.62, -0.08, 0.28, 0.54, 0.82),
            "sx": (0.72, 1.10, 1.48, 1.45, 1.08, 0.10), "sy": (0.82, 0.78, 0.66, 0.76, 0.78, 0.10),
        },
        "orbit": {
            "offsets": ((0, 0), (0, 0), (0, 0), (0, 0), (0, 0), (0, 0)),
            "angles": (0, 0.45, 1.75, 3.55, 4.75, math.tau),
            "sx": (0.82, 1.00, 1.08, 0.98, 1.08, 0.72), "sy": (0.82, 1.00, 1.08, 0.98, 1.08, 0.72),
        },
        "vortex": {
            "offsets": ((0, -0.08), (0, -0.02), (0, 0.04), (0, 0.12), (0, 0.16), (0, 0.28)),
            "angles": (0, 0.65, 2.10, 4.70, 5.85, math.tau * 1.55),
            "sx": (0.68, 0.95, 1.10, 1.03, 0.98, 0.28), "sy": (0.74, 1.05, 1.16, 1.08, 1.00, 0.24),
        },
        "wave": {
            "offsets": ((-0.40, -0.06), (-0.24, -0.02), (0, 0), (0.28, 0.08), (0.52, 0.15), (0.82, 0.26)),
            "angles": (-0.12, -0.05, 0.02, 0.10, 0.18, 0.28),
            "sx": (0.24, 0.72, 1.10, 1.48, 1.32, 0.10), "sy": (0.55, 0.82, 1.02, 1.16, 1.00, 0.10),
        },
        "aura": {
            "offsets": ((0, 0), (0, 0.02), (0, 0.08), (0, 0.04), (0, 0.07), (0, 0)),
            "angles": (0, 0.08, -0.10, 0.08, -0.05, 0),
            "sx": (0.58, 0.95, 1.28, 0.92, 1.18, 0.62), "sy": (0.56, 0.82, 1.18, 0.90, 1.06, 0.55),
        },
        "float": {
            "offsets": ((0, -0.10), (0.12, 0.02), (-0.08, 0.22), (0.10, 0.34), (-0.12, 0.48), (0.04, 0.68)),
            "angles": (0, 0.12, -0.16, 0.18, -0.18, 0.30),
            "sx": (0.60, 0.88, 1.02, 0.98, 0.86, 0.12), "sy": (0.62, 0.90, 1.06, 1.02, 0.88, 0.10),
        },
        "flicker": {
            "offsets": ((0, 0), (-0.08, 0.04), (0.06, -0.04), (-0.07, 0.06), (0.08, -0.03), (0, 0)),
            "angles": (0, 0.12, -0.18, 0.15, -0.12, 0.04),
            "sx": (0.72, 1.00, 0.86, 1.16, 0.76, 0.06), "sy": (0.72, 1.00, 0.92, 1.06, 0.80, 0.06),
        },
        "impact": {
            "offsets": ((0, -0.12), (0, 0.03), (0, 0.12), (0, 0.02), (0, -0.12), (0, -0.24)),
            "angles": (0, 0.10, -0.07, 0.12, -0.08, 0),
            "sx": (0.08, 1.16, 0.84, 1.04, 0.70, 0.04), "sy": (0.08, 1.08, 0.90, 1.12, 0.72, 0.04),
        },
    }
    path = paths[family]
    for i, source_frame in enumerate(frames):
        frame = retime_frame(source_frame)
        offset_x, offset_y = path["offsets"][i]
        root.location = (base_location.x + offset_x * distance,
                         base_location.y + offset_y * distance,
                         base_location.z)
        root.keyframe_insert("location", frame=frame)
        scale = scales[i] * scale_base
        root.scale = (scale * path["sx"][i], scale * path["sy"][i], scale)
        root.keyframe_insert("scale", frame=frame)
        angle = path["angles"][i] * direction if family not in {"projectile", "slash", "wave", "aura", "flicker", "impact"} else path["angles"][i]
        if family in {"flicker", "impact"}:
            angle += math.sin(source_frame * 1.7 + index) * 0.08
        root.rotation_euler = (0.0, 0.0, angle + phase)
        root.keyframe_insert("rotation_euler", frame=frame)
    if root.animation_data and root.animation_data.action:
        for fcurve in root.animation_data.action.fcurves:
            for key in fcurve.keyframe_points:
                key.interpolation = "LINEAR" if fcurve.data_path == "rotation_euler" and family in {"orbit", "vortex"} else "BEZIER"
    return family


def load_catalog_if_any():
    catalog_path = ROOT / "metadata" / "vfx_catalog.json"
    if catalog_path.exists():
        try:
            data = json.loads(catalog_path.read_text(encoding="utf8"))
            if isinstance(data, dict):
                return data
        except Exception as exc:
            print(f"[VFX] Catalog could not be read, using built-in labels: {exc}")
    return None


def parse_palette_color(value):
    """Use the catalogue's middle swatch as the effect's dominant color."""
    if not isinstance(value, str) or not re.fullmatch(r"#[0-9A-Fa-f]{6}", value):
        return None
    rgb = [int(value[i:i + 2], 16) / 255.0 for i in (1, 3, 5)]
    return tuple(srgb_to_linear(channel) for channel in rgb)


TYPE_TO_FALLBACK = {
    "impact_burst": "shards", "energy_orb": "portal", "sword_trail": "slash",
    "lightning_arc": "lightning", "rune_circle": "rune", "wind_vortex": "wind",
    "beam": "lightning", "portal": "portal", "ground_crack": "crack",
    "petal_burst": "petal", "fire_burst": "flame", "water_slash": "water",
    "dark_slash": "slash", "shield": "halo", "projectile_trail": "wind",
    "star_burst": "shards", "poison_cloud": "mist", "glass_shards": "shards",
    "wind_slash": "wind", "fire_aura": "flame", "orbiting_rings": "ring",
    "graphic_flash": "rune", "implosion": "portal", "lightning_field": "lightning",
    "energy_bloom": "petal", "dust_vortex": "mist", "bubble_cluster": "mist",
    "magic_circle": "rune", "afterimage": "slash", "explosion": "ring",
    "floating_flame": "flame", "ice_spikes": "ice", "shockwave": "ring",
    "crescent_slash": "slash", "spark_cluster": "shards", "energy_wings": "wind",
    "lava_burst": "ring", "ribbon_trails": "wind", "wind_projectile": "lightning",
    "ultimate_aura": "halo", "fire_projectile": "flame", "fire_ring": "halo",
    "fire_slash": "slash", "meteor_explosion": "ring", "lightning_slash": "lightning",
    "lightning_ring": "ring", "lightning_burst": "lightning", "lightning_impact": "lightning",
    "blue_flame_aura": "flame", "ice_projectile": "ice", "ice_shards": "ice",
    "ice_burst": "ice", "water_splash": "water", "water_wave": "water",
    "light_flash": "shards", "energy_orbit": "portal", "floating_flames": "flame",
    "dust_impact": "mist", "rune_burst": "rune", "rainbow_burst": "shards",
}


def apply_catalog_overrides(catalog):
    """Keep the image-sheet order and use the user's pack catalogue as source data."""
    if not catalog or not isinstance(catalog.get("assets"), list):
        return {}
    lookup = {}
    for row in catalog["assets"]:
        if not isinstance(row, dict):
            continue
        match = re.fullmatch(r"fx_(\d{2})", str(row.get("id", "")), re.IGNORECASE)
        if not match:
            continue
        index = int(match.group(1)) - 1
        if not 0 <= index < EFFECT_COUNT:
            continue
        old_name, old_kind, old_color = EFFECTS[index]
        name = str(row.get("name") or old_name)
        type_name = str(row.get("type") or old_kind).lower()
        palette = row.get("palette")
        color = parse_palette_color(palette[1]) if isinstance(palette, list) and len(palette) > 1 else None
        EFFECTS[index] = (name, TYPE_TO_FALLBACK.get(type_name, old_kind), color or old_color)
        lookup[index] = row
    return lookup


def resolve_effect(argument):
    token = argument.strip().lower()
    if token == "composite":
        return None
    if token.startswith("fx_"):
        token = token[3:]
    if token.isdigit():
        idx = int(token) - 1
        if 0 <= idx < EFFECT_COUNT:
            return idx
    normalized = re.sub(r"[^a-z0-9]", "", argument.strip().lower())
    for idx, (name, _, _) in enumerate(EFFECTS):
        if re.sub(r"[^a-z0-9]", "", name.lower()) == normalized:
            return idx
    raise ValueError(f"Unknown effect {argument!r}. Use composite, 1-40, fx_01, or an effect name from metadata/vfx_catalog.json.")


def add_text(body, size, loc, material, collection, align="CENTER"):
    curve = bpy.data.curves.new("Text_" + safe_name(body), "FONT")
    curve.body = body
    curve.size = size
    curve.align_x = align
    curve.extrude = 0
    obj = bpy.data.objects.new("Text_" + safe_name(body), curve)
    obj.location = loc
    collection.objects.link(obj)
    obj.data.materials.append(material)
    return obj


def build_scene(args):
    catalog = load_catalog_if_any()
    catalog_rows = apply_catalog_overrides(catalog)
    chosen = resolve_effect(args.effect)
    output_dir = args.output_dir.resolve()
    output_dir.mkdir(parents=True, exist_ok=True)

    # This file intentionally creates a standalone scene and does not import or alter user scenes.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = args.resolution
    scene.render.resolution_y = int(args.resolution * 9 / 16)
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = FRAME_END
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    if scene.world is None:
        scene.world = bpy.data.worlds.new("AnimeVFX_World")
    scene.world.color = (0.008, 0.012, 0.035)
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "Medium High Contrast"
    scene.view_settings.exposure = 0
    scene.view_settings.gamma = 1
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.filepath = str(output_dir / "anime_vfx_preview.png")

    # Dark, clean backdrop with subtle emissive floor so sprite alpha reads clearly.
    root_collection = bpy.data.collections.new("AnimeVFX_40_Library")
    scene.collection.children.link(root_collection)
    backdrop_col = bpy.data.collections.new("Studio_Backdrop")
    scene.collection.children.link(backdrop_col)
    bg_mat = bpy.data.materials.new("Backdrop_Deep_Ink")
    bg_mat.diffuse_color = (0.012, 0.020, 0.055, 1)
    bg_mat.use_nodes = True
    bg_bsdf = bg_mat.node_tree.nodes.get("Principled BSDF")
    bg_bsdf.inputs["Base Color"].default_value = (0.012, 0.020, 0.055, 1)
    bg_bsdf.inputs["Roughness"].default_value = 1.0
    bg_bsdf.inputs["Emission Color"].default_value = (0.008, 0.014, 0.040, 1)
    bg_bsdf.inputs["Emission Strength"].default_value = 0.45
    bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, -0.42))
    bg = place_in_collection(bpy.context.object, backdrop_col)
    bg.name = "Infinite_Ink_Backdrop"
    bg.scale = (14, 8, 1)
    bg.data.materials.append(bg_mat)

    cam_data = bpy.data.cameras.new("VFX_Ortho_Camera")
    camera = bpy.data.objects.new("VFX_Ortho_Camera", cam_data)
    scene.collection.objects.link(camera)
    camera.location = (0, 0, 24)
    camera.rotation_euler = (0, 0, 0)
    cam_data.type = "ORTHO"
    scene.camera = camera

    # Lights are included for future physically shaded additions; emission artwork remains readable without them.
    for lname, loc, energy, size in (("Key", (0, 0, 12), 1100, 12), ("Fill", (-8, 6, 8), 500, 10)):
        data = bpy.data.lights.new(lname, "AREA")
        data.energy = energy
        data.shape = "DISK"
        data.size = size
        light = bpy.data.objects.new(lname, data)
        light.location = loc
        scene.collection.objects.link(light)

    text_mat, _, _ = make_emission("Label_Cool_White", (0.66, 0.79, 1.0), 0.7, 1.0)
    title_mat, _, _ = make_emission("Title_Warm_White", (0.94, 0.93, 0.89), 1.1, 1.0)
    records = []
    for idx, (name, kind, color) in enumerate(EFFECTS):
        group = bpy.data.collections.new(f"FX_{idx + 1:02d}_{name}")
        root_collection.children.link(group)
        empty = bpy.data.objects.new(f"FX_{idx + 1:02d}_{name}_ROOT", None)
        group.objects.link(empty)
        empty.empty_display_type = "CIRCLE"
        empty.empty_display_size = 0.25
        catalogue_row = catalog_rows.get(idx, {})
        effect_type = str(catalogue_row.get("type", kind))
        empty["effect_type"] = effect_type
        empty["animation_description"] = str(catalogue_row.get("animation", "Expanding anime energy burst with a short glow and fade."))

        sprite_path = ASSET_DIR / f"fx_{idx + 1:02d}.png"
        flipbook_path = ASSET_DIR / "flipbooks" / f"fx_{idx + 1:02d}.png"
        if flipbook_path.exists():
            build_sprite(idx, group, empty, flipbook_path, effect_type, flipbook=True)
            source = "imagegen_flipbook_4x4_16f"
        elif sprite_path.exists():
            build_sprite(idx, group, empty, sprite_path, effect_type)
            source = "static_sprite_fallback"
        else:
            generate_procedural_effect(idx, group, empty)
            source = "procedural"
        secondary_count = add_motion_motes(idx, effect_type, color, group, empty)

        if chosen is None:
            col = idx % 8
            row = idx // 8
            x = (col - 3.5) * 2.28
            y = (2 - row) * 2.12 - 0.05
            empty.location = (x, y, 0)
            label = f"{idx + 1:02d}  {name}"
            add_text(label, 0.15, (x, y - 0.76, 0.24), text_mat, group)
        else:
            if idx == chosen:
                empty.location = (0, 0, 0)
                cam_data.ortho_scale = 4.8
                add_text(name, 0.20, (0, -1.30, 0.25), title_mat, backdrop_col)
                group.hide_render = False
                label = name
            else:
                group.hide_render = True
                label = ""
        family = add_animation(empty, idx, "composite" if chosen is None else "single", effect_type, empty.location.copy())
        records.append({"id": f"fx_{idx + 1:02d}", "name": name, "kind": kind,
                        "motion_family": family, "secondary_motes": secondary_count,
                        "palette_rgb": list(color), "source": source, "collection": group.name})

    if chosen is None:
        cam_data.ortho_scale = 20.5
        add_text("ANIME VFX  /  40 EFFECT LIBRARY", 0.28, (0, 5.42, 0.25), title_mat, backdrop_col)
        add_text("16-POSE FLIPBOOKS  •  ANIMATED AT 120 FPS", 0.15, (0, 5.10, 0.25), text_mat, backdrop_col)
    else:
        # The library hierarchy remains inspectable; non-selected collections are hidden from render.
        cam_data.ortho_scale = 4.8

    scene.frame_set(args.frame)
    scene.render.filepath = str(output_dir / "anime_vfx_preview.png")
    scene["library_effect_count"] = EFFECT_COUNT
    scene["selected_effect"] = "composite" if chosen is None else f"fx_{chosen + 1:02d}"
    scene["asset_directory"] = str(ASSET_DIR)
    scene["animated_effect_count"] = EFFECT_COUNT
    scene["flipbook_count"] = sum(1 for i in range(EFFECT_COUNT) if (ASSET_DIR / "flipbooks" / f"fx_{i + 1:02d}.png").exists())
    scene["source_fps"] = SOURCE_FPS
    scene["animation_duration_seconds"] = (FRAME_END - 1) / FPS
    motion_families = sorted({row["motion_family"] for row in records})
    scene["motion_families"] = ", ".join(motion_families)
    scene["animation_note"] = f"All 40 effects use 16-pose 4x4 ImageGen flipbook atlases when available, stepped across frames 1-{FRAME_END}, with family-specific paths, animated alpha/emission, and moving secondary motes at {FPS} FPS."

    # Save the generated catalog beside the blend for reproducibility.
    catalog_out = output_dir / "vfx_manifest.json"
    catalog_out.write_text(json.dumps({"title": "Anime VFX Library", "count": EFFECT_COUNT, "animated_effect_count": EFFECT_COUNT, "animation_source": "4x4 flipbook sprite sheets with 16 poses, plus keyed Blender transforms and motes", "source_fps": SOURCE_FPS, "fps": FPS, "frame_start": 1, "frame_end": FRAME_END, "duration_seconds": (FRAME_END - 1) / FPS, "motion_families": motion_families, "flipbook_frame_count": 16, "flipbook_grid": "4x4", "flipbook_count": sum(1 for row in records if row["source"] == "imagegen_flipbook_4x4_16f"), "secondary_mote_count": sum(row["secondary_motes"] for row in records), "render_animation_requested": bool(args.render_animation), "animation_resolution": args.animation_resolution if args.render_animation else None, "animation_samples": args.animation_samples if args.render_animation else None, "effects": records, "optional_catalog_loaded": catalog is not None}, indent=2), encoding="utf8")
    blend_path = output_dir / "anime_vfx_library.blend"
    # Keep repeated generator runs from leaving stale .blend1 backups beside deliverables.
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))
    print(f"[VFX] Saved Blender scene: {blend_path}")
    print(f"[VFX] Flipbook atlases found: {scene['flipbook_count']}/40")

    if not args.no_render:
        bpy.ops.render.render(write_still=True)
        print(f"[VFX] Rendered preview: {scene.render.filepath}")
    if args.render_animation:
        if args.animation_resolution < 320 or args.animation_resolution > 4096:
            raise SystemExit("--animation-resolution must be between 320 and 4096")
        if args.animation_samples < 1 or args.animation_samples > 256:
            raise SystemExit("--animation-samples must be between 1 and 256")
        scene.render.resolution_x = args.animation_resolution
        scene.render.resolution_y = int(args.animation_resolution * 9 / 16)
        scene.eevee.taa_render_samples = args.animation_samples
        scene.render.image_settings.file_format = "FFMPEG"
        scene.render.ffmpeg.format = "MPEG4"
        scene.render.ffmpeg.codec = "H264"
        scene.render.ffmpeg.constant_rate_factor = "MEDIUM"
        scene.render.ffmpeg.ffmpeg_preset = "GOOD"
        video_path = output_dir / "anime_vfx_library"
        scene.render.filepath = str(video_path)
        bpy.ops.render.render(animation=True)
        print(f"[VFX] Rendered 120 FPS animation: {video_path}.mp4")


def main():
    args = parse_args()
    if not 1 <= args.frame <= FRAME_END:
        raise SystemExit(f"--frame must be between 1 and {FRAME_END}")
    if args.resolution < 640 or args.resolution > 4096:
        raise SystemExit("--resolution must be between 640 and 4096")
    if args.animation_resolution < 320 or args.animation_resolution > 4096:
        raise SystemExit("--animation-resolution must be between 320 and 4096")
    if args.animation_samples < 1 or args.animation_samples > 256:
        raise SystemExit("--animation-samples must be between 1 and 256")
    build_scene(args)


if __name__ == "__main__":
    main()
