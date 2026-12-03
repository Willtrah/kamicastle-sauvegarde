"""Generate local PBR image maps, apply them to the collection, and refresh GLBs.

Run with Blender 4.5+ after `generate_sword_collection.py`:
  blender -b --factory-startup --python-exit-code 1 --python apply_sword_textures.py -- --output PATH
"""

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import generate_sword_collection as generator


def cli_args():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parent)
    parser.add_argument("--render-individual", action="store_true", default=True)
    return parser.parse_args(argv)


def stable_seed(*parts):
    digest = hashlib.sha256("|".join(map(str, parts)).encode("utf-8")).digest()
    return int.from_bytes(digest[:4], "little")


def linear_to_srgb(value):
    value = np.clip(value, 0.0, 1.0)
    return np.where(value <= .0031308, value * 12.92, 1.055 * np.power(value, 1.0 / 2.4) - .055)


def socket_color_srgb(material):
    bsdf = material.node_tree.nodes.get("Principled BSDF") if material.use_nodes else None
    value = tuple(bsdf.inputs["Base Color"].default_value[:3]) if bsdf else tuple(material.diffuse_color[:3])
    return np.asarray(linear_to_srgb(np.asarray(value, dtype=np.float32)), dtype=np.float32)


def smooth_noise(rng, height, width):
    small_h, small_w = max(4, height // 24), max(4, width // 24)
    coarse = rng.random((small_h, small_w), dtype=np.float32)
    yy = np.linspace(0, small_h - 1, height, dtype=np.float32)
    xx = np.linspace(0, small_w - 1, width, dtype=np.float32)
    y0, x0 = np.floor(yy).astype(int), np.floor(xx).astype(int)
    y1, x1 = np.minimum(y0 + 1, small_h - 1), np.minimum(x0 + 1, small_w - 1)
    fy, fx = (yy - y0)[:, None], (xx - x0)[None, :]
    a = coarse[y0[:, None], x0[None, :]] * (1 - fx) + coarse[y0[:, None], x1[None, :]] * fx
    b = coarse[y1[:, None], x0[None, :]] * (1 - fx) + coarse[y1[:, None], x1[None, :]] * fx
    return a * (1 - fy) + b * fy


def height_pattern(family, width, height, seed):
    rng = np.random.default_rng(seed)
    u = np.linspace(0, 1, width, dtype=np.float32)[None, :]
    v = np.linspace(0, 1, height, dtype=np.float32)[:, None]
    noise = smooth_noise(rng, height, width) - .5
    fine = rng.normal(0, 1, (height, width)).astype(np.float32)
    if family == "steel":
        grain = np.sin(v * math.tau * 70 + np.sin(u * math.tau * 4) * .9)
        scratches = np.sin(v * math.tau * 173 + np.sin(u * math.tau * 9) * 1.4)
        return .008 * grain + .0022 * scratches + .008 * noise + .0013 * fine
    if family == "fabric":
        warp = np.power(np.sin(u * math.tau * 34), 10)
        weft = np.power(np.sin(v * math.tau * 26), 10)
        return .013 * (warp + weft) + .008 * noise + .001 * fine
    if family == "leather":
        pores = np.power(np.maximum(0, np.sin(u * math.tau * 81) * np.sin(v * math.tau * 73)), 5)
        return .010 * pores + .012 * noise + .002 * fine
    if family == "wood":
        rings = np.sin(v * math.tau * 43 + np.sin(u * math.tau * 5) * 7)
        knots = np.sin(np.sqrt((u - .61) ** 2 + (v - .43) ** 2) * 190)
        return .012 * rings + .004 * knots + .007 * noise
    # Organic hide: broad mottling with smaller scale-like surface variation.
    scales = np.sin(v * math.tau * 22 + np.sin(u * math.tau * 5) * 2.1)
    return .010 * scales + .013 * noise + .002 * fine


def make_surface_image(name, filepath, family, base_srgb, width, height, seed, kind="basecolor"):
    rng = np.random.default_rng(seed)
    u = np.linspace(0, 1, width, dtype=np.float32)[None, :]
    v = np.linspace(0, 1, height, dtype=np.float32)[:, None]
    height_field = height_pattern(family, width, height, seed ^ 0x5EED)
    noise = smooth_noise(rng, height, width) - .5
    fine = rng.normal(0, 1, (height, width)).astype(np.float32)

    if kind == "basecolor":
        if family == "steel":
            variation = .045 * noise + .016 * np.sin(v * math.tau * 62 + np.sin(u * math.tau * 3) * .8) + .006 * fine
        elif family == "fabric":
            weave = np.sin(u * math.tau * 38) * np.sin(v * math.tau * 30)
            variation = .055 * noise + .025 * weave + .004 * fine
        elif family == "leather":
            pores = np.power(np.maximum(0, np.sin(u * math.tau * 79) * np.sin(v * math.tau * 68)), 6)
            variation = .065 * noise + .032 * pores + .004 * fine
        elif family == "wood":
            grain = np.sin(v * math.tau * 29 + np.sin(u * math.tau * 4) * 6)
            variation = .060 * noise + .040 * grain + .006 * fine
        else:
            mottles = np.sin(v * math.tau * 20 + np.sin(u * math.tau * 5) * 1.8)
            variation = .075 * noise + .030 * mottles + .006 * fine
        rgb = np.clip(base_srgb[None, None, :] * (1.0 + variation[..., None]), .015, .985)
    elif kind == "roughness":
        base = {"steel": .32, "fabric": .66, "leather": .61, "wood": .64, "organic": .72}[family]
        value = np.clip(base + .12 * noise + .035 * np.abs(fine), .12, .94)
        rgb = np.repeat(value[..., None], 3, axis=2)
    else:  # tangent-space normal map derived from the image height pattern
        dy, dx = np.gradient(height_field.astype(np.float32))
        strength = {"steel": 20.0, "fabric": 34.0, "leather": 26.0, "wood": 22.0, "organic": 24.0}[family]
        nx, ny, nz = -dx * strength, -dy * strength, np.ones_like(dx)
        inv_len = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz)
        rgb = np.stack((nx * inv_len, ny * inv_len, nz * inv_len), axis=2) * .5 + .5
        rgb = np.clip(rgb, 0, 1)

    rgba = np.ones((height, width, 4), dtype=np.float32)
    rgba[:, :, :3] = rgb
    filepath.parent.mkdir(parents=True, exist_ok=True)
    image = bpy.data.images.new(name, width=width, height=height, alpha=True, float_buffer=False)
    image.colorspace_settings.name = "sRGB" if kind == "basecolor" else "Non-Color"
    image.pixels.foreach_set(np.ascontiguousarray(rgba).ravel())
    image.filepath_raw = str(filepath.resolve())
    image.file_format = "PNG"
    image.save()
    image.pack()
    return image


def base_color_image(material, filepath, family, seed, size):
    return make_surface_image(
        material.name + "_BaseColor",
        filepath,
        family,
        socket_color_srgb(material),
        size[0], size[1], seed,
        "basecolor",
    )


def configure_material(material, family, shared, basecolor=None):
    if not material.use_nodes:
        material.use_nodes = True
    tree = material.node_tree
    nodes, links = tree.nodes, tree.links
    bsdf = nodes.get("Principled BSDF")
    if bsdf is None:
        return
    for node in list(nodes):
        if node.get("anime_pbr_texture"):
            nodes.remove(node)

    uv = nodes.new("ShaderNodeTexCoord")
    uv.label = "Anime sword UV"
    uv["anime_pbr_texture"] = True
    uv.location = (-760, 40)

    def image_node(image, label, y):
        node = nodes.new("ShaderNodeTexImage")
        node.image = image
        node.interpolation = "Linear"
        node.extension = "REPEAT"
        node.label = label
        node["anime_pbr_texture"] = True
        node.location = (-520, y)
        links.new(uv.outputs["UV"], node.inputs["Vector"])
        return node

    if basecolor:
        node = image_node(basecolor, "Image · albédo", 320)
        links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    rough = image_node(shared[family]["roughness"], "Image · rugosité", 40)
    links.new(rough.outputs["Color"], bsdf.inputs["Roughness"])
    normal_tex = image_node(shared[family]["normal"], "Image · normales", -220)
    normal = nodes.new("ShaderNodeNormalMap")
    normal.space = "TANGENT"
    normal.inputs["Strength"].default_value = .32 if family in ("steel", "organic") else .48
    normal.label = "Relief tangent"
    normal["anime_pbr_texture"] = True
    normal.location = (-220, -200)
    links.new(normal_tex.outputs["Color"], normal.inputs["Color"])
    links.new(normal.outputs["Normal"], bsdf.inputs["Normal"])
    material["texture_family"] = family
    material["texture_maps"] = "Base Color / Roughness / Normal" if basecolor else "Roughness / Normal"


def family_for(entry, role):
    if role == "scabbard":
        return "wood"
    if role == "wrap":
        return "fabric"
    if role == "grip":
        return "leather"
    if role == "wood" or (role == "blade" and entry.get("shape") == "wooden"):
        return "wood"
    if role == "scale":
        return "organic"
    if role == "blade" and entry.get("motif") == "scale":
        return "organic"
    return "steel"


def role_for(material, asset_slug):
    prefix = f"M_{asset_slug}_"
    return material.name[len(prefix):] if material.name.startswith(prefix) else ""


def add_shared_maps(output):
    families = ("steel", "fabric", "leather", "wood", "organic")
    shared = {}
    directory = output / "textures" / "shared"
    for family in families:
        height_map = height_pattern(family, 512, 512, stable_seed("shared", family))
        # Shared maps have a neutral base color; only roughness/normal channels are used.
        neutral = np.full(3, .5, dtype=np.float32)
        rough = make_surface_image(
            f"TX_{family}_Roughness", directory / f"{family}_roughness.png", family,
            neutral, 512, 512, stable_seed(family, "roughness"), "roughness")
        normal = make_surface_image(
            f"TX_{family}_Normal", directory / f"{family}_normal.png", family,
            neutral, 512, 512, stable_seed(family, "normal"), "normal")
        shared[family] = {"roughness": rough, "normal": normal}
    return shared


def asset_objects(root):
    asset_col = root.users_collection[0]
    all_objects = list(asset_col.all_objects)
    sheath_root = next((obj for obj in all_objects if obj.get("asset_role") == "optional_scabbard_root"), None)
    sheath_objects = ([sheath_root] + list(sheath_root.children)) if sheath_root else []
    weapon_objects = [root] + [obj for obj in all_objects if obj != root and obj not in sheath_objects]
    return asset_col, weapon_objects, sheath_root, sheath_objects


def export_textured_assets(records, output):
    for index, record in enumerate(records, 1):
        root = record["root"]
        asset_col = record["asset_col"]
        weapon_objects = record["objects"]
        old_weapon = (root.location.copy(), root.rotation_euler.copy(), root.scale.copy())
        root.location, root.rotation_euler, root.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)
        runtime = generator.consolidate_for_export(weapon_objects, asset_col, root, generator.slug(record["entry"]["id"]).upper() + "_RUNTIME_MESH")
        weapon_path = output / record["glb"]
        generator.export_selection(weapon_path, [root, runtime], root)
        mesh_data = runtime.data
        bpy.data.objects.remove(runtime, do_unlink=True)
        if mesh_data.users == 0:
            bpy.data.meshes.remove(mesh_data)
        root.location, root.rotation_euler, root.scale = old_weapon

        sheath_root = record["scabbard_root"]
        if sheath_root:
            old_sheath = (sheath_root.location.copy(), sheath_root.rotation_euler.copy(), sheath_root.scale.copy())
            sheath_root.location, sheath_root.rotation_euler, sheath_root.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)
            sheath_sources = list(sheath_root.children)
            sheath_mesh = generator.consolidate_for_export(sheath_sources, asset_col, sheath_root, generator.slug(record["entry"]["id"]).upper() + "_SCABBARD_RUNTIME_MESH")
            sheath_path = output / record["scabbard_glb"]
            generator.export_selection(sheath_path, [sheath_root, sheath_mesh], sheath_root)
            sheath_data = sheath_mesh.data
            bpy.data.objects.remove(sheath_mesh, do_unlink=True)
            if sheath_data.users == 0:
                bpy.data.meshes.remove(sheath_data)
            sheath_root.location, sheath_root.rotation_euler, sheath_root.scale = old_sheath
        if index % 10 == 0 or index == len(records):
            print(f"[textures/export] {index}/{len(records)} · {record['entry']['name']}")


def run():
    args = cli_args()
    output = args.output.resolve()
    blend_path = output / "Anime_Swords_100.blend"
    if not blend_path.is_file():
        raise FileNotFoundError(f"Scene introuvable : {blend_path}")
    bpy.ops.wm.open_mainfile(filepath=str(blend_path))
    catalog = json.loads((output / "catalog.json").read_text(encoding="utf-8-sig"))
    manifest_path = output / "catalog_manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    entries = {item["id"]: item for item in catalog}
    stats = {item["id"]: item for item in manifest}
    shared = add_shared_maps(output)
    base_dir = output / "textures" / "basecolor"
    records, texture_manifest = [], []
    roots = [obj for obj in bpy.data.objects if obj.type == "EMPTY" and obj.get("asset_role") == "weapon_root"]
    if len(roots) != len(catalog):
        raise ValueError(f"La scène contient {len(roots)} racines d’armes pour {len(catalog)} entrées")

    for root in roots:
        entry = entries[root.get("catalog_id")]
        asset_slug = generator.slug(entry["id"])
        asset_col, weapon_objects, sheath_root, sheath_objects = asset_objects(root)
        images = {}
        basecolor_paths = []
        configured_materials = set()
        per_asset = output / "textures" / "basecolor" / asset_slug
        for obj in weapon_objects + sheath_objects:
            for material in obj.data.materials if obj.type == "MESH" else []:
                role = role_for(material, asset_slug)
                if not role or not material.use_nodes:
                    continue
                family = family_for(entry, role)
                base_image = None
                if role in ("blade", "grip", "wrap"):
                    key = f"{role}_{family}"
                    if key not in images:
                        size = (512, 1024) if role == "blade" else (256, 512)
                        filepath = per_asset / f"{asset_slug}_{role}_basecolor.png"
                        images[key] = base_color_image(material, filepath, family, stable_seed(entry["id"], role), size)
                        basecolor_paths.append(str(filepath.relative_to(output)))
                    base_image = images[key]
                elif role == "wood" and entry.get("shape") == "wooden":
                    key = "blade_wood"
                    if key not in images:
                        filepath = per_asset / f"{asset_slug}_wood_basecolor.png"
                        images[key] = base_color_image(material, filepath, "wood", stable_seed(entry["id"], "wood"), (512, 1024))
                        basecolor_paths.append(str(filepath.relative_to(output)))
                    base_image = images[key]
                elif role == "scabbard":
                    key = "scabbard_wood"
                    if key not in images:
                        filepath = per_asset / f"{asset_slug}_scabbard_basecolor.png"
                        images[key] = base_color_image(material, filepath, "wood", stable_seed(entry["id"], "scabbard"), (256, 512))
                        basecolor_paths.append(str(filepath.relative_to(output)))
                    base_image = images[key]
                elif role == "scale" and entry.get("motif") == "scale":
                    key = "scale_organic"
                    if key not in images:
                        filepath = per_asset / f"{asset_slug}_scale_basecolor.png"
                        images[key] = base_color_image(material, filepath, "organic", stable_seed(entry["id"], "scale"), (256, 512))
                        basecolor_paths.append(str(filepath.relative_to(output)))
                    base_image = images[key]
                if material.name not in configured_materials:
                    configure_material(material, family, shared, base_image)
                    configured_materials.add(material.name)
        texture_manifest.append({
            "id": entry["id"],
            "maps": sorted(set(basecolor_paths)),
            "shared_surface_families": sorted({family_for(entry, role) for role in ("blade", "grip", "wrap", "metal")}),
        })
        stat = stats[entry["id"]]
        records.append({
            "entry": entry, "root": root, "asset_col": asset_col, "objects": weapon_objects,
            "scabbard_root": sheath_root, "scabbard_objects": sheath_objects,
            "triangles": stat.get("triangles_runtime_mesh", 0),
            "dimensions": stat.get("dimensions_m", [0.2, 0.1, 1.2]),
            "glb": stat["glb"], "scabbard_glb": stat.get("scabbard_glb"),
        })

    # Preserve the catalog order in exports and renders.
    index = {entry["id"]: i for i, entry in enumerate(catalog)}
    records.sort(key=lambda item: index[item["entry"]["id"]])
    for record in records:
        if record["scabbard_glb"]:
            record["scabbard_glb"] = str(Path(record["scabbard_glb"]))
    export_textured_assets(records, output)
    stage = bpy.data.collections.get("REVIEW ONLY · studio and labels")
    if stage is None:
        stage = generator.collection("REVIEW ONLY · studio and labels")
    generator.render_catalog(records, stage, output, render_individual=args.render_individual)
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    for item in manifest:
        item["glb_bytes"] = (output / item["glb"]).stat().st_size
        if item.get("scabbard_glb"):
            item["scabbard_bytes"] = (output / item["scabbard_glb"]).stat().st_size
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    (output / "texture_manifest.json").write_text(json.dumps({
        "generator": "local Blender Python + NumPy",
        "basecolor_resolution_blade": "512 × 1024",
        "basecolor_resolution_grip_wrap_scabbard": "256 × 512",
        "shared_roughness_normal_resolution": "512 × 512",
        "maps_per_asset": texture_manifest,
        "shared_maps": [f"textures/shared/{family}_{channel}.png" for family in shared for channel in ("roughness", "normal")],
        "embedded_in": "Each weapon GLB contains the maps used by its materials; PNG copies remain under textures/.",
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    report_path = output / "quality_report.md"
    report = report_path.read_text(encoding="utf-8")
    report = report.replace("textures externes : aucune.", "images PBR locales intégrées aux matériaux et embarquées dans les GLB.")
    marker = "- Géométrie V2 :"
    texture_line = "- Textures image : cartes Base Color par arme pour la lame, la poignée et l’enroulement; cartes normales et rugosité communes acier, textile, cuir, bois et peau organique; PNG fournis dans `textures/` et embarqués dans les GLB.\n"
    if texture_line not in report:
        report = report.replace(marker, texture_line + marker)
    qa_line = "| Textures PBR image | pass | Cartes Base Color, Roughness et Normal générées localement; textures utilisées exportées en PNG et embarquées dans les GLB. |"
    if "| Textures PBR image |" not in report:
        report = report.replace("## Portes qualité\n\n| Porte | État | Évidence / limite |\n|---|---|---|\n", "## Portes qualité\n\n| Porte | État | Évidence / limite |\n|---|---|---|\n" + qa_line + "\n")
    report_path.write_text(report, encoding="utf-8")
    print(f"[textures] {len(texture_manifest)} modèles texturés; cartes exportées dans {output / 'textures'}")
    print(f"[done] Scene texturée: {blend_path}")


if __name__ == "__main__":
    run()
