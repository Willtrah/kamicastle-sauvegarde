"""Master reproducible generator for dbz_wasteland_v1 (2000x2000m DBZ Anime Desert Map).
Run:
  blender --background --python-exit-code 1 --python generate_map.py -- --tag v01
  blender --background --python-exit-code 1 --python generate_map.py -- --tag v03 --export
"""
import argparse
import json
import math
import random
import sys
from pathlib import Path

MAP_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(MAP_DIR))

import bpy
import bmesh
from mathutils import Vector, Euler

import terrain_math as tm
import lib_rocks as lr
import lib_foliage as lf
import lib_materials as lm
import lib_terrain as lt

TEX_DIR = MAP_DIR / "textures"
PREVIEWS_DIR = MAP_DIR / "previews"
EXPORTS_DIR = MAP_DIR / "exports"
KIT_DIR = EXPORTS_DIR / "kit"
CHUNKS_DIR = EXPORTS_DIR / "chunks"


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


def build_stylized_sky_and_clouds(col_review):
    """Create DBZ anime gradient sky shader + sculpted flat-bottomed stylized cumulus clouds."""
    scene = bpy.context.scene
    world = bpy.data.worlds.new("DBZ_Anime_Sky")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 1.15

    tc = nt.nodes.new("ShaderNodeTexCoord")
    # In World shaders, Generated.Z is 0..1 vertically? No, Geometry.Incoming points toward camera;
    # negate Incoming.Z so horizon=0.0, zenith=+1.0!
    geom = nt.nodes.new("ShaderNodeNewGeometry")
    vec_math = nt.nodes.new("ShaderNodeVectorMath")
    vec_math.operation = "SCALE"
    vec_math.inputs["Scale"].default_value = -1.0
    nt.links.new(geom.outputs["Incoming"], vec_math.inputs[0])

    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(vec_math.outputs["Vector"], sep.inputs["Vector"])

    # Sky gradient: warm dusty horizon (Z=0.0) -> bright azure (Z=0.14) -> deep DBZ cobalt zenith (Z=0.65)
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    cr = ramp.color_ramp
    cr.interpolation = "LINEAR"
    cr.elements[0].position = 0.00
    cr.elements[0].color = (0.86, 0.71, 0.54, 1.0)  # Warm desert horizon glow
    cr.elements[1].position = 0.65
    cr.elements[1].color = (0.04, 0.22, 0.72, 1.0)  # Deep DBZ cobalt zenith
    e1 = cr.elements.new(0.06)
    e1.color = (0.36, 0.69, 0.98, 1.0)              # Bright cerulean lower sky
    e2 = cr.elements.new(0.24)
    e2.color = (0.11, 0.43, 0.90, 1.0)              # Vivid anime sky blue

    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    # Stylized flat-bottomed cumulus cloud formations in sky ring (REVIEW only, excluded from GLB export)
    cmat = bpy.data.materials.new("Mat_Anime_Cloud")
    cmat.use_nodes = True
    cnt = cmat.node_tree
    cnt.nodes.clear()
    cout = cnt.nodes.new("ShaderNodeOutputMaterial")
    cdiff = cnt.nodes.new("ShaderNodeBsdfDiffuse")
    cs2r = cnt.nodes.new("ShaderNodeShaderToRGB")
    ccr = cnt.nodes.new("ShaderNodeValToRGB")
    ccr.color_ramp.elements[0].position = 0.35
    ccr.color_ramp.elements[0].color = (0.64, 0.77, 0.94, 1.0)  # Soft sky-blue cloud shadow
    ccr.color_ramp.elements[1].position = 0.55
    ccr.color_ramp.elements[1].color = (1.0, 0.98, 0.94, 1.0)   # Bright sunlit cream cloud
    cemis = cnt.nodes.new("ShaderNodeEmission")
    cemis.inputs["Strength"].default_value = 1.05
    cnt.links.new(cdiff.outputs["BSDF"], cs2r.inputs["Shader"])
    cnt.links.new(cs2r.outputs["Color"], ccr.inputs["Fac"])
    cnt.links.new(ccr.outputs["Color"], cemis.inputs["Color"])
    cnt.links.new(cemis.outputs["Emission"], cout.inputs["Surface"])

    rng = random.Random(555)
    for ci in range(16):
        ang = (2.0 * math.pi * ci) / 16.0 + rng.uniform(-0.12, 0.12)
        dist = rng.uniform(2250.0, 2750.0)
        z_base = rng.uniform(520.0, 740.0)
        bm = bmesh.new()
        n_puffs = rng.randint(4, 6)
        for p in range(n_puffs):
            sub = bmesh.new()
            bmesh.ops.create_icosphere(sub, subdivisions=3, radius=1.0)
            px = (p - n_puffs * 0.5) * rng.uniform(75.0, 110.0)
            py = rng.uniform(-45.0, 45.0)
            pz = rng.uniform(0.0, 60.0) if (p != 0 and p != n_puffs - 1) else 0.0
            rx = rng.uniform(80.0, 130.0)
            ry = rng.uniform(60.0, 95.0)
            rz = rng.uniform(55.0, 88.0)
            for v in sub.verts:
                co = v.co
                co.x = co.x * rx + px
                co.y = co.y * ry + py
                co.z = max(-8.0, co.z * rz + pz)  # Flat anime cumulus bottom!
            tmp = bpy.data.meshes.new("_cld")
            sub.to_mesh(tmp)
            sub.free()
            bm.from_mesh(tmp)
            bpy.data.meshes.remove(tmp)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        cmesh = bpy.data.meshes.new(f"Anime_Cloud_{ci:02d}")
        bm.to_mesh(cmesh)
        bm.free()
        for poly in cmesh.polygons:
            poly.use_smooth = True
        cmesh.materials.append(cmat)
        cobj = bpy.data.objects.new(f"Anime_Cloud_{ci:02d}", cmesh)
        cobj.location = (math.cos(ang) * dist, math.sin(ang) * dist, z_base)
        cobj.rotation_euler = Euler((0.0, 0.0, ang + math.pi * 0.5))
        col_review.objects.link(cobj)


def assign_materials_to_kit(rock_lib: dict, foliage_lib: dict, mats: dict):
    """Attach clean baked materials to each kit mesh."""
    strata_assets = {
        "pillar_tall_a", "pillar_twisted_b", "pillar_split_c",
        "mesa_hero_a", "mesa_stepped_b", "cliff_wall_a", "cliff_corner_b",
        "arch_giant_a", "arch_bridge_b", "cave_passage_a", "outcrop_strata_b",
    }
    for key, bundle in rock_lib.items():
        mat = mats["rock_strata"] if key in strata_assets else mats["rock_fractured"]
        for lod_k in ("lod0", "lod1", "lod2"):
            m = bundle[lod_k]
            m.materials.clear()
            m.materials.append(mat)

    for key, bundle in foliage_lib.items():
        m = bundle["lod0"]
        m.materials.clear()
        m.materials.append(mats["foliage_bark"])
        m.materials.append(mats["foliage_leaf"])


def build_placements() -> list:
    """Deterministic placement list of all hero landmarks, cliffs, outcrops, destructibles & foliage."""
    rng = random.Random(tm.SEED)
    placements = []  # dicts: asset_id, name, col_type, pos(x,y,z), rot(x,y,z), scale(x,y,z), zone_id

    def place(asset_id, name, col_type, x, y, rot_z=0.0, scale=1.0, z_offset=-0.8, zone_id="zone_central_arena", align_slope=0.0, tilt=(0.0, 0.0), footprint_r=0.0):
        # Sample 8 perimeter heights when footprint_r > 0 so cliffs/horizon rocks NEVER float on slopes!
        z_samples = [tm.terrain_height(x, y)]
        if footprint_r > 0.0:
            for k_s in range(8):
                ang_s = (2.0 * math.pi * k_s) / 8.0
                z_samples.append(tm.terrain_height(x + math.cos(ang_s) * footprint_r, y + math.sin(ang_s) * footprint_r))
        z = min(z_samples) + z_offset
        if isinstance(scale, (int, float)):
            sc = (float(scale), float(scale), float(scale))
        else:
            sc = tuple(float(v) for v in scale)
        rx, ry = tilt
        if align_slope > 0.0:
            n = tm.terrain_normal(x, y)
            rx += -n.y * align_slope
            ry += n.x * align_slope
        placements.append({
            "asset_id": asset_id,
            "name": name,
            "col_type": col_type,
            "zone_id": zone_id,
            "position": [round(x, 3), round(y, 3), round(z, 3)],
            "rotation": [round(rx, 4), round(ry, 4), round(rot_z, 4)],
            "scale": [round(sc[0], 3), round(sc[1], 3), round(sc[2], 3)],
        })

    # 1. ICONIC HERO LANDMARKS (Central Arena, Canyon Arch, Cave Pass, Highlands - scaled for 4km world!)
    place("pillar_tall_a", "Hero_Pillar_Arena_NW", "STRUCTURE", -240.0, 165.0, rot_z=0.4, scale=(1.55, 1.55, 1.55), z_offset=-3.0, zone_id="zone_central_arena", footprint_r=22.0)
    place("pillar_twisted_b", "Hero_Pillar_Arena_SE", "STRUCTURE", 275.0, -140.0, rot_z=2.1, scale=(1.60, 1.60, 1.62), z_offset=-3.0, zone_id="zone_central_arena", footprint_r=22.0)
    place("pillar_split_c", "Hero_Pillar_Arena_NE", "STRUCTURE", 230.0, 245.0, rot_z=-0.9, scale=(1.45, 1.45, 1.45), z_offset=-3.0, zone_id="zone_central_arena", footprint_r=22.0)

    # Giant Canyon Natural Rock Arch spanning main canyon at (660, 90)
    place("arch_giant_a", "Hero_Giant_Arch", "STRUCTURE", 660.0, 90.0, rot_z=math.radians(-18), scale=(1.75, 1.65, 1.70), z_offset=-12.0, zone_id="zone_winding_canyon", footprint_r=45.0)
    place("arch_bridge_b", "Hero_North_Arch_Bridge", "STRUCTURE", 580.0, 720.0, rot_z=math.radians(32), scale=(1.75, 1.55, 1.65), z_offset=-10.0, zone_id="zone_winding_canyon", footprint_r=30.0)
    place("arch_bridge_b", "Hero_West_Canyon_Arch", "STRUCTURE", -1140.0, -80.0, rot_z=math.radians(12), scale=(1.65, 1.50, 1.60), z_offset=-10.0, zone_id="zone_crater_basin", footprint_r=30.0)

    # Mountain Cave Passage at (-740, 110)
    place("cave_passage_a", "Hero_Cave_Passage", "STRUCTURE", -740.0, 110.0, rot_z=0.0, scale=(1.55, 1.55, 1.50), z_offset=-2.0, zone_id="zone_cave_pass")

    # Hero Mesas & Cliff Walls framing the sculpted plateau rims
    place("mesa_hero_a", "Hero_Summit_Mesa_Cap", "STRUCTURE", -280.0, 720.0, rot_z=0.25, scale=(3.20, 3.20, 1.98), z_offset=-86.0, zone_id="zone_mesa_highlands")
    place("mesa_stepped_b", "Hero_West_Mesa_Cap", "STRUCTURE", -760.0, 820.0, rot_z=-0.4, scale=(3.55, 3.55, 2.30), z_offset=-114.0, zone_id="zone_mesa_highlands")
    place("mesa_stepped_b", "Hero_Canyon_Overlook_Mesa", "STRUCTURE", 210.0, 880.0, rot_z=0.5, scale=(3.00, 3.00, 1.48), z_offset=-72.0, zone_id="zone_mesa_highlands")

    mesa_flank_cliffs = [
        ("cliff_wall_a", -415.0, 600.0, 0.72, 1.85, "zone_mesa_highlands"),
        ("cliff_corner_b", -210.0, 565.0, -0.35, 1.75, "zone_mesa_highlands"),
        ("cliff_wall_a", -630.0, 680.0, 0.55, 2.05, "zone_mesa_highlands"),
        ("cliff_corner_b", -880.0, 680.0, -0.85, 1.95, "zone_mesa_highlands"),
    ]
    for idx, (cid, cx, cy, rz, sc, zid) in enumerate(mesa_flank_cliffs):
        place(cid, f"Mesa_Flank_Cliff_{idx:02d}", "STRUCTURE", cx, cy, rot_z=rz, scale=(sc, sc, sc * 1.15), z_offset=-8.0, zone_id=zid, footprint_r=38.0)

    # Mesa Highlands & Canyon Pillar Forest
    highland_pillars = [
        ("pillar_tall_a", -510.0, 510.0, 1.75, 1.75),
        ("pillar_twisted_b", -80.0, 420.0, 1.45, 1.55),
        ("pillar_split_c", -540.0, 1020.0, 1.95, 1.85),
        ("pillar_tall_a", -90.0, 1080.0, 1.70, 1.80),
        ("pillar_twisted_b", -960.0, 520.0, 1.85, 1.75),
        ("pillar_split_c", 380.0, -280.0, 1.70, 1.75),
        ("pillar_tall_a", 920.0, -110.0, 1.85, 1.90),
        ("pillar_twisted_b", 960.0, 350.0, 1.75, 1.80),
        ("pillar_tall_a", -1250.0, -580.0, 1.95, 2.0),
        ("pillar_split_c", 1180.0, -980.0, 1.85, 1.95),
    ]
    for idx, (pid, px, py, s_xy, s_z) in enumerate(highland_pillars):
        zid = "zone_winding_canyon" if px > 320 else "zone_mesa_highlands"
        place(pid, f"Landmark_Pillar_{idx:02d}", "STRUCTURE", px, py, rot_z=rng.uniform(0, 6.28), scale=(s_xy, s_xy, s_z), z_offset=-8.0, zone_id=zid, footprint_r=38.0)

    # Stratified Cliff Buttresses lining the canyon bends, cave ridge flanks, and full gorge walls!
    cliff_spots = [
        ("cliff_wall_a", 440.0, -440.0, 0.45, 1.80, "zone_winding_canyon"),
        ("cliff_corner_b", 920.0, -520.0, -0.7, 1.75, "zone_winding_canyon"),
        ("cliff_wall_a", 450.0, 130.0, 0.25, 1.65, "zone_winding_canyon"),
        ("cliff_corner_b", 860.0, 200.0, 2.4, 1.80, "zone_winding_canyon"),
        ("cliff_wall_a", 340.0, 580.0, -0.35, 1.75, "zone_winding_canyon"),
        ("cliff_wall_a", -930.0, 120.0, 0.05, 1.65, "zone_cave_pass"),
        ("cliff_corner_b", -540.0, 100.0, 3.05, 1.60, "zone_cave_pass"),
        ("cliff_wall_a", -980.0, -560.0, 0.9, 1.50, "zone_crater_basin"),
    ]
    for idx, (cid, cx, cy, rz, sc, zid) in enumerate(cliff_spots):
        place(cid, f"Cliff_Buttress_{idx:02d}", "STRUCTURE", cx, cy, rot_z=rz, scale=(sc, sc, sc), z_offset=-8.0, zone_id=zid, footprint_r=42.0)

    # Extra 3D sculpted cliff walls & talus hugging the winding canyon sides for AAA silhouette depth
    canyon_wall_idx = 0
    for si in range(10, len(tm.CANYON_SAMPLES) - 10, 5):
        px, py = tm.CANYON_SAMPLES[si]
        nx_p, ny_p = tm.CANYON_SAMPLES[min(len(tm.CANYON_SAMPLES) - 1, si + 1)]
        dx, dy = nx_p - px, ny_p - py
        ln = max(1e-5, math.hypot(dx, dy))
        tx, ty = dx / ln, dy / ln
        perp_x, perp_y = -ty, tx
        c_ang = math.atan2(dy, dx)
        for side in (-1.0, 1.0):
            wx = px + perp_x * side * 116.0
            wy = py + perp_y * side * 116.0
            # Keep clear of Giant Arch, North Bridge, and Cam_CanyonArch sightline!
            if math.hypot(wx - 660.0, wy - 90.0) < 130.0 or math.hypot(wx - 580.0, wy - 720.0) < 95.0:
                continue
            if 610.0 <= wx <= 770.0 and -280.0 <= wy <= 160.0:
                continue
            cid = "cliff_wall_a" if canyon_wall_idx % 2 == 0 else "cliff_corner_b"
            sc = rng.uniform(1.30, 1.65)
            place(cid, f"Canyon_Wall_3D_{canyon_wall_idx:02d}", "STRUCTURE", wx, wy, rot_z=c_ang + (0.0 if side > 0 else math.pi), scale=(sc, sc * 0.85, sc * 1.15), z_offset=-14.0, zone_id="zone_winding_canyon", footprint_r=36.0)
            canyon_wall_idx += 1

    # 2. OUTER BADLANDS HORIZON SPIRES (R = 1350..1720m framing 4km skyline)
    for i in range(24):
        ang = (2.0 * math.pi * i) / 24.0 + rng.uniform(-0.1, 0.1)
        rad = rng.uniform(1350.0, 1720.0)
        hx, hy = math.cos(ang) * rad, math.sin(ang) * rad
        asset = rng.choice(["pillar_tall_a", "pillar_split_c", "cliff_wall_a", "cliff_corner_b"])
        sc = rng.uniform(2.0, 2.9)
        place(asset, f"Horizon_Formation_{i:02d}", "STRUCTURE", hx, hy, rot_z=rng.uniform(0, 6.28), scale=(sc, sc, sc * rng.uniform(1.0, 1.3)), z_offset=-14.0, zone_id="zone_outer_badlands", footprint_r=78.0)

    # 3. OUTCROPS & TALUS BOULDER CLUSTERS
    for i in range(14):
        ang = (2.0 * math.pi * i) / 14.0 + rng.uniform(-0.15, 0.15)
        r = rng.uniform(128.0, 158.0)
        ox, oy = -600.0 + math.cos(ang) * r, -460.0 + math.sin(ang) * r
        asset = rng.choice(["outcrop_jagged_a", "outcrop_strata_b", "boulder_cluster_a"])
        sc = rng.uniform(1.1, 1.8)
        place(asset, f"Crater_Rim_Rock_{i:02d}", "PROPS", ox, oy, rot_z=ang + 1.57, scale=(sc, sc, sc), z_offset=-1.2, zone_id="zone_crater_basin", align_slope=0.35)

    anchor_zones = [
        (-240.0, 165.0, "zone_central_arena"),
        (275.0, -140.0, "zone_central_arena"),
        (230.0, 245.0, "zone_central_arena"),
        (-280.0, 720.0, "zone_mesa_highlands"),
        (660.0, 90.0, "zone_winding_canyon"),
        (-740.0, 110.0, "zone_cave_pass"),
        (0.0, 0.0, "zone_central_arena"),
    ]
    outcrop_idx = 0
    for ax, ay, zid in anchor_zones:
        count = 10 if (ax, ay) != (0.0, 0.0) else 18
        for _ in range(count):
            ang = rng.uniform(0, 6.28)
            dist = rng.uniform(40.0, 130.0) if (ax, ay) != (0.0, 0.0) else rng.uniform(210.0, 420.0)
            px, py = ax + math.cos(ang) * dist, ay + math.sin(ang) * dist
            if math.hypot(px - (-140), py - (-60)) < 38.0 or math.hypot(px - 140, py - 60) < 38.0:
                continue
            if math.hypot(px - 660.0, py - 90.0) < 95.0:
                continue
            if abs(px - (-740.0)) < 50.0 and abs(py - 110.0) < 115.0:
                continue
            if tm.terrain_slope_deg(px, py) > 36.0:
                continue
            asset = rng.choice(["outcrop_jagged_a", "outcrop_strata_b", "boulder_cluster_a"])
            sc = rng.uniform(0.9, 1.75)
            place(asset, f"Outcrop_{outcrop_idx:03d}", "PROPS", px, py, rot_z=rng.uniform(0, 6.28), scale=(sc, sc, sc * rng.uniform(0.85, 1.2)), z_offset=-1.0, zone_id=zid, align_slope=0.3)
            outcrop_idx += 1

    # 4. DESTRUCTIBLE COMBAT ROCKS
    destructible_spots = [
        (-85.0, 55.0, "destructible_rock_a", "zone_central_arena"),
        (78.0, -68.0, "destructible_spire_b", "zone_central_arena"),
        (-25.0, -145.0, "destructible_boulder_c", "zone_central_arena"),
        (185.0, 22.0, "destructible_rock_a", "zone_central_arena"),
        (-190.0, -28.0, "destructible_spire_b", "zone_central_arena"),
        (45.0, 155.0, "destructible_boulder_c", "zone_central_arena"),
        (-500.0, -420.0, "destructible_rock_a", "zone_crater_basin"),
        (-650.0, -520.0, "destructible_spire_b", "zone_crater_basin"),
        (640.0, -65.0, "destructible_rock_a", "zone_winding_canyon"),
        (690.0, 210.0, "destructible_boulder_c", "zone_winding_canyon"),
        (-285.0, 670.0, "destructible_boulder_c", "zone_mesa_highlands"),
        (-235.0, 760.0, "destructible_spire_b", "zone_mesa_highlands"),
    ]
    for idx, (dx, dy, did, zid) in enumerate(destructible_spots):
        sc = rng.uniform(1.05, 1.55)
        place(did, f"Destructible_{idx:02d}_{did}", "DESTRUCTIBLE", dx, dy, rot_z=rng.uniform(0, 6.28), scale=(sc, sc, sc), z_offset=-0.4, zone_id=zid)

    # 5. RARE STYLIZED DESERT VEGETATION
    foliage_clusters = [
        (-205.0, 135.0, "zone_central_arena"),
        (235.0, -115.0, "zone_central_arena"),
        (-185.0, -135.0, "zone_central_arena"),
        (-205.0, 128.0, "zone_central_arena"),
        (-680.0, -15.0, "zone_cave_pass"),
        (-705.0, 240.0, "zone_cave_pass"),
        (580.0, -210.0, "zone_winding_canyon"),
        (710.0, 160.0, "zone_winding_canyon"),
        (-440.0, -370.0, "zone_crater_basin"),
        (-210.0, 640.0, "zone_mesa_highlands"),
        (115.0, -245.0, "zone_central_arena"),
        (-145.0, 310.0, "zone_central_arena"),
    ]
    f_idx = 0
    for fx, fy, zid in foliage_clusters:
        # 1 gnarled deadwood tree or large bush at cluster center + 4..6 agaves/grass tufts around it
        if tm.terrain_slope_deg(fx, fy) < 22.0:
            tree_id = "dry_twisted_tree_a" if f_idx % 2 == 0 else "scrub_bush_a"
            sc = rng.uniform(1.1, 1.55) if tree_id == "dry_twisted_tree_a" else rng.uniform(1.0, 1.4)
            place(tree_id, f"Foliage_Main_{f_idx:03d}", "FOLIAGE", fx, fy, rot_z=rng.uniform(0, 6.28), scale=sc, z_offset=-0.15, zone_id=zid)
            f_idx += 1
        for _ in range(5):
            ang = rng.uniform(0, 6.28)
            r = rng.uniform(2.5, 14.0)
            gx, gy = fx + math.cos(ang) * r, fy + math.sin(ang) * r
            if tm.terrain_slope_deg(gx, gy) > 24.0:
                continue
            fid = rng.choice(["scrub_bush_a", "desert_agave_a", "tuft_grass_a", "tuft_grass_a"])
            sc = rng.uniform(0.8, 1.4)
            place(fid, f"Foliage_Sub_{f_idx:03d}", "FOLIAGE", gx, gy, rot_z=rng.uniform(0, 6.28), scale=sc, z_offset=-0.1, zone_id=zid)
            f_idx += 1

    return placements


def instantiate_scene(placements: list, rock_lib: dict, foliage_lib: dict, cols: dict):
    """Instantiate mesh data blocks (true instancing!) plus collision proxies."""
    full_lib = {**rock_lib, **foliage_lib}
    for p in placements:
        aid = p["asset_id"]
        bundle = full_lib[aid]
        mesh_lod0 = bundle["lod0"]
        obj = bpy.data.objects.new(p["name"], mesh_lod0)
        obj.location = Vector(p["position"])
        obj.rotation_euler = Euler(p["rotation"], "XYZ")
        obj.scale = Vector(p["scale"])
        obj["asset_id"] = aid
        obj["zone_id"] = p["zone_id"]
        if p["col_type"] == "DESTRUCTIBLE":
            obj["destructible"] = True
        cols[p["col_type"]].objects.link(obj)

        # Link collision proxy if asset has one
        if bundle.get("col") is not None:
            cobj = bpy.data.objects.new(f"COL_{p['name']}", bundle["col"])
            cobj.location = Vector(p["position"])
            cobj.rotation_euler = Euler(p["rotation"], "XYZ")
            cobj.scale = Vector(p["scale"])
            cobj.display_type = "WIRE"
            cols["COLLISION"].objects.link(cobj)


def setup_markers(col_mrk):
    """Create spawn, goal, and landmark metadata empties (non-mesh markers for gameplay)."""
    markers = [
        ("spawn_fighter_1", "spawn", "zone_central_arena", (-140.0, -60.0)),
        ("spawn_fighter_2", "spawn", "zone_central_arena", (140.0, 60.0)),
        ("spawn_canyon_south", "spawn", "zone_winding_canyon", (590.0, -780.0)),
        ("goal_summit_mesa", "goal", "zone_mesa_highlands", (-280.0, 720.0)),
        ("landmark_giant_arch", "landmark", "zone_winding_canyon", (660.0, 90.0)),
        ("landmark_crater_center", "landmark", "zone_crater_basin", (-600.0, -460.0)),
        ("landmark_cave_portal", "landmark", "zone_cave_pass", (-740.0, 110.0)),
    ]
    out = []
    for mid, kind, zid, (mx, my) in markers:
        mz = tm.terrain_height(mx, my)
        emp = bpy.data.objects.new(mid, None)
        emp.empty_display_type = "PLAIN_AXES"
        emp.empty_display_size = 5.0
        emp.location = (mx, my, mz + 1.0)
        emp["marker_kind"] = kind
        emp["zone_id"] = zid
        col_mrk.objects.link(emp)
        out.append({"id": mid, "kind": kind, "zone_id": zid, "position": [round(mx, 3), round(my, 3), round(mz + 1.0, 3)]})
    return out


def setup_lighting_and_render(col_lgt):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.filter_size = 1.5
    try:
        scene.render.anisotropic_filter = "FILTER_8"
    except Exception:
        pass
    scene.eevee.taa_render_samples = 48
    scene.eevee.use_taa_reprojection = True
    try:
        scene.eevee.use_raytracing = False
        scene.eevee.shadow_resolution_scale = 1.5
    except Exception:
        pass
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"

    # Cinematic DBZ Sun (balanced so desert ground keeps saturated ochre color, not white blowout!)
    sun_data = bpy.data.lights.new("DBZ_Sun_Key", type="SUN")
    sun_data.energy = 3.2
    sun_data.color = (1.0, 0.90, 0.74)
    sun_data.angle = math.radians(1.4)
    sun_obj = bpy.data.objects.new("DBZ_Sun_Key", sun_data)
    sun_obj.rotation_euler = Euler((math.radians(52), math.radians(16), math.radians(-46)))
    col_lgt.objects.link(sun_obj)

    # Subtle cool sky bounce fill sun
    fill_data = bpy.data.lights.new("DBZ_Sky_Fill", type="SUN")
    fill_data.energy = 0.55
    fill_data.color = (0.58, 0.76, 1.0)
    fill_data.use_shadow = False
    fill_obj = bpy.data.objects.new("DBZ_Sky_Fill", fill_data)
    fill_obj.rotation_euler = Euler((math.radians(125), math.radians(-20), math.radians(135)))
    col_lgt.objects.link(fill_obj)

    # Subtle aerial perspective Mist Pass via Compositor (compatible check)
    try:
        scene.view_layers[0].use_pass_mist = True
        scene.world.mist_settings.use_mist = True
        scene.world.mist_settings.start = 240.0
        scene.world.mist_settings.depth = 1650.0
        scene.world.mist_settings.falloff = "QUADRATIC"
    except Exception as e:
        print("Mist pass skipped:", e)


def render_camera(name, loc, target, lens, filepath, col_lgt):
    scene = bpy.context.scene
    cam_data = bpy.data.cameras.get(name) or bpy.data.cameras.new(name)
    cam_data.lens = lens
    cam_data.clip_start = 0.5
    cam_data.clip_end = 5000.0
    cam_obj = bpy.data.objects.get(name) or bpy.data.objects.new(name, cam_data)
    if cam_obj.name not in col_lgt.objects:
        col_lgt.objects.link(cam_obj)
    cam_obj.location = Vector(loc)
    direction = Vector(target) - Vector(loc)
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam_obj
    scene.render.filepath = str(filepath)
    bpy.ops.render.render(write_still=True)


def render_all_angles(tag: str, cols: dict):
    """Render 7 distinct beauty views + 2 clay silhouette views."""
    # Hide collision wire/mesh proxies during beauty renders
    cols["COLLISION"].hide_render = True
    cols["MARKERS"].hide_render = True

    views = [
        ("Cam_TopDown", (0, -60, 3550), (0, 0, 0), 28, f"{tag}_top_down.png"),
        ("Cam_ArenaWide", (-265, -225, 22), (90, 75, 32), 26, f"{tag}_arena_wide.png"),
        ("Cam_CanyonArch", (710, -210, -14), (650, 140, 34), 25, f"{tag}_canyon_arch.png"),
        ("Cam_MesaAerial", (75, 200, 185), (-400, 730, 82), 26, f"{tag}_mesa_aerial.png"),
        ("Cam_CraterRim", (-830, -640, 68), (-590, -290, 18), 26, f"{tag}_crater_basin.png"),
        ("Cam_CavePass", (-740, -30, 20), (-740, 260, 24), 24, f"{tag}_cave_pass.png"),
        ("Cam_DetailRock", (-185, 108, 13), (-240, 165, 24), 34, f"{tag}_detail_rock.png"),
    ]
    for cname, loc, tgt, lens, fname in views:
        # Disable distance aerial haze for the 1780m orthographic-like TopDown view so terrain stays crisp
        haze_nodes = []
        if cname == "Cam_TopDown":
            for m in bpy.data.materials:
                if m.use_nodes and m.node_tree:
                    for nd in m.node_tree.nodes:
                        if nd.bl_idname == "ShaderNodeMapRange" and nd.inputs["From Max"].default_value > 1000.0:
                            haze_nodes.append((nd, nd.inputs["To Max"].default_value))
                            nd.inputs["To Max"].default_value = 0.0
        render_camera(cname, loc, tgt, lens, PREVIEWS_DIR / fname, cols["LIGHTING"])
        for nd, old_val in haze_nodes:
            nd.inputs["To Max"].default_value = old_val

    # Clay pass (override all meshes temporarily with neutral matte clay)
    clay_mat = bpy.data.materials.new("_ClayOverride")
    clay_mat.use_nodes = True
    bsdf = clay_mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.62, 0.59, 0.55, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.85

    saved_mats = {}
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH" and not obj.name.startswith("Anime_Cloud"):
            saved_mats[obj.name] = list(obj.data.materials)
            obj.data.materials.clear()
            obj.data.materials.append(clay_mat)

    render_camera("Cam_ArenaWide", (-265, -225, 22), (90, 75, 32), 26, PREVIEWS_DIR / f"{tag}_clay_arena.png", cols["LIGHTING"])
    render_camera("Cam_MesaAerial", (75, 200, 185), (-400, 730, 82), 26, PREVIEWS_DIR / f"{tag}_clay_mesa.png", cols["LIGHTING"])

    # Restore materials
    for obj_name, mlist in saved_mats.items():
        obj = bpy.data.objects.get(obj_name)
        if obj:
            obj.data.materials.clear()
            for m in mlist:
                obj.data.materials.append(m)
    bpy.data.materials.remove(clay_mat)


def export_assets_and_chunks(rock_lib, foliage_lib, chunks_info, placements, markers, cols, mats_pbr):
    """Switch scene materials to clean Principled PBR, export kit + chunks + hero slice + manifest."""
    KIT_DIR.mkdir(parents=True, exist_ok=True)
    CHUNKS_DIR.mkdir(parents=True, exist_ok=True)

    # Swap render cel materials -> clean portable Principled PBR materials before export!
    assign_materials_to_kit(rock_lib, foliage_lib, mats_pbr)
    for ch in chunks_info:
        ch["obj"].data.materials.clear()
        ch["obj"].data.materials.append(mats_pbr["terrain_ground"])

    # Hide review/lighting/markers from exports
    cols["REVIEW"].hide_render = True
    cols["LIGHTING"].hide_render = True
    cols["MARKERS"].hide_render = True

    def export_selected(filepath: Path):
        bpy.ops.export_scene.gltf(
            filepath=str(filepath),
            export_format="GLB",
            export_image_format="WEBP",
            export_image_quality=88,
            export_image_webp_fallback=False,
            export_draco_mesh_compression_enable=True,
            export_draco_mesh_compression_level=6,
            use_selection=True,
            export_materials="EXPORT",
            export_texcoords=True,
            export_normals=True,
            export_apply=False,
        )

    # 1. Export each unique kit asset (LOD0, LOD1, LOD2, and COL) at origin
    full_lib = {**rock_lib, **foliage_lib}
    manifest_assets = []
    temp_col = bpy.data.collections.new("_TempExport")
    bpy.context.scene.collection.children.link(temp_col)

    for aid, bundle in full_lib.items():
        created = []
        for suffix, mkey in [("LOD0", "lod0"), ("LOD1", "lod1"), ("LOD2", "lod2"), ("COL", "col")]:
            mdata = bundle.get(mkey)
            if mdata is None:
                continue
            if suffix in ("LOD1", "LOD2") and mdata == bundle["lod0"]:
                continue
            oname = f"{aid}_{suffix}" if suffix != "COL" else f"COL_{aid}"
            o = bpy.data.objects.new(oname, mdata)
            temp_col.objects.link(o)
            created.append(o)

        bpy.ops.object.select_all(action="DESELECT")
        for o in created:
            o.select_set(True)
        out_glb = KIT_DIR / f"{aid}.glb"
        export_selected(out_glb)
        for o in created:
            bpy.data.objects.remove(o, do_unlink=True)

        bundle["lod0"].calc_loop_triangles()
        manifest_assets.append({
            "id": aid,
            "path": f"exports/kit/{aid}.glb",
            "lod0_tris": len(bundle["lod0"].loop_triangles),
            "destructible": aid.startswith("destructible_"),
        })

    bpy.data.collections.remove(temp_col)

    # 2. Export each terrain chunk (chunk mesh + collision mesh)
    manifest_cells = []
    for ch in chunks_info:
        bpy.ops.object.select_all(action="DESELECT")
        ch["obj"].select_set(True)
        ch["col_obj"].select_set(True)
        cpath = CHUNKS_DIR / f"{ch['id']}.glb"
        export_selected(cpath)

        # Assign placements owned by this chunk
        bmin = ch["bounds"]["min"]
        bmax = ch["bounds"]["max"]
        cell_instances = []
        for p in placements:
            px, py, _ = p["position"]
            if bmin[0] <= px < bmax[0] and bmin[1] <= py < bmax[1]:
                cell_instances.append({
                    "asset_id": p["asset_id"],
                    "position": p["position"],
                    "rotation": p["rotation"],
                    "scale": p["scale"],
                    "destructible": p["col_type"] == "DESTRUCTIBLE",
                })

        manifest_cells.append({
            "id": ch["id"],
            "bounds": ch["bounds"],
            "path": f"exports/chunks/{ch['id']}.glb",
            "instances": cell_instances,
        })

    # 3. Export representative Hero Playable Slice GLB (central 2000x2000m arena + landmarks & destructibles)
    bpy.ops.object.select_all(action="DESELECT")
    for ch in chunks_info:
        if ch["id"] in ("chunk_1_1", "chunk_1_2", "chunk_2_1", "chunk_2_2"):
            ch["obj"].select_set(True)
    for cname in ("STRUCTURE", "PROPS", "DESTRUCTIBLE", "FOLIAGE"):
        for o in cols[cname].objects:
            if abs(o.location.x) <= 1080.0 and abs(o.location.y) <= 1080.0:
                o.select_set(True)
    export_selected(EXPORTS_DIR / "dbz_wasteland_hero_slice.glb")

    # 4. Write world_manifest.json
    z_lo = min(c["bounds"]["min"][2] for c in manifest_cells) - 5.0
    z_hi = max(c["bounds"]["max"][2] for c in manifest_cells) + 5.0
    manifest = {
        "schema_version": 1,
        "map_id": "dbz_wasteland_v1",
        "seed": tm.SEED,
        "units": "meters",
        "coordinate_system": "Blender Z-up source",
        "rotation_convention": "Euler XYZ radians",
        "engine": "unknown_glb_interchange",
        "bounds": {"min": [-2000.0, -2000.0, round(z_lo, 2)], "max": [2000.0, 2000.0, round(z_hi, 2)]},
        "assets": manifest_assets,
        "cells": manifest_cells,
        "zones": [
            {"id": "zone_central_arena", "role": "Main Ground & Aerial Duel Plain"},
            {"id": "zone_crater_basin", "role": "Meteor/Ki Crater Bowl Arena"},
            {"id": "zone_winding_canyon", "role": "Sinuous Canyon & Giant Rock Arch"},
            {"id": "zone_mesa_highlands", "role": "Elevated Mesas & Pillar Perches"},
            {"id": "zone_cave_pass", "role": "Hollow Ridge Tunnel Shortcut"},
            {"id": "zone_outer_badlands", "role": "Perimeter Horizon Mountain Ring"},
        ],
        "connections": [
            {"from": "zone_central_arena", "to": "zone_crater_basin"},
            {"from": "zone_central_arena", "to": "zone_winding_canyon"},
            {"from": "zone_central_arena", "to": "zone_mesa_highlands"},
            {"from": "zone_crater_basin", "to": "zone_cave_pass"},
            {"from": "zone_cave_pass", "to": "zone_mesa_highlands"},
            {"from": "zone_winding_canyon", "to": "zone_mesa_highlands"},
            {"from": "zone_winding_canyon", "to": "zone_outer_badlands"},
        ],
        "markers": markers,
        "budgets": {"status": "provisional", "target_fps": 60, "chunk_size_m": 1000},
        "tests": {"visual": "inspected_blender_eevee", "engine": "not_tested", "navigation": "preliminary_grid_astar"},
    }
    (MAP_DIR / "world_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    bpy.ops.wm.save_as_mainfile(filepath=str(MAP_DIR / "map.blend"))
    print("Exported GLBs, manifest, and saved map.blend!")


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--tag", default="v01")
    parser.add_argument("--export", action="store_true")
    parser.add_argument("--reuse-textures", action="store_true")
    args = parser.parse_args(argv)

    clear_scene()
    cols = {
        "TERRAIN": get_or_create_collection("TERRAIN"),
        "STRUCTURE": get_or_create_collection("STRUCTURE"),
        "PROPS": get_or_create_collection("PROPS"),
        "DESTRUCTIBLE": get_or_create_collection("DESTRUCTIBLE"),
        "FOLIAGE": get_or_create_collection("FOLIAGE"),
        "COLLISION": get_or_create_collection("COLLISION"),
        "MARKERS": get_or_create_collection("MARKERS"),
        "LIGHTING": get_or_create_collection("LIGHTING"),
        "REVIEW": get_or_create_collection("REVIEW"),
    }

    # 1. Bake crisp 1024px shared base textures (or load existing if reusing)
    if args.reuse_textures and (TEX_DIR / "rock_strata_basecolor.png").is_file():
        baked = {
            k: {
                "basecolor": TEX_DIR / f"{k}_basecolor.png",
                "normal": TEX_DIR / f"{k}_normal.png",
                "roughness": (TEX_DIR / f"{k}_roughness.png") if (TEX_DIR / f"{k}_roughness.png").is_file() else None,
            }
            for k in ("rock_strata", "rock_fractured", "sand_plain", "foliage_bark", "foliage_leaf")
        }
    else:
        baked = lm.bake_all_base_textures(TEX_DIR)

    # 2. Build cel-shaded render materials & clean PBR export materials (all using vertex colors 'Col')
    mats_cel = {
        "rock_strata": lm.make_pbr_export_material("Mat_Rock_Strata_CEL", baked["rock_strata"], tile_uv=1.0, cel_mode=True, use_vertex_color=True, normal_strength=1.2),
        "rock_fractured": lm.make_pbr_export_material("Mat_Rock_Fractured_CEL", baked["rock_fractured"], tile_uv=1.0, cel_mode=True, use_vertex_color=True, normal_strength=1.25),
        "terrain_ground": lm.make_pbr_export_material("Mat_Terrain_Ground_CEL", baked["sand_plain"], tile_uv=1.0, cel_mode=True, use_vertex_color=True, normal_strength=1.05),
        "terrain_cliff": lm.make_pbr_export_material("Mat_Terrain_Cliff_CEL", baked["rock_strata"], tile_uv=1.0, cel_mode=True, use_vertex_color=True, normal_strength=1.2),
        "foliage_bark": lm.make_pbr_export_material("Mat_Foliage_Bark_CEL", baked["foliage_bark"], tile_uv=1.0, cel_mode=True, use_vertex_color=False),
        "foliage_leaf": lm.make_pbr_export_material("Mat_Foliage_Leaf_CEL", baked["foliage_leaf"], tile_uv=1.0, cel_mode=True, use_vertex_color=False),
    }
    mats_pbr = {
        "rock_strata": lm.make_pbr_export_material("Mat_Rock_Strata_PBR", baked["rock_strata"], tile_uv=1.0, cel_mode=False, use_vertex_color=True, normal_strength=1.2),
        "rock_fractured": lm.make_pbr_export_material("Mat_Rock_Fractured_PBR", baked["rock_fractured"], tile_uv=1.0, cel_mode=False, use_vertex_color=True, normal_strength=1.25),
        "terrain_ground": lm.make_pbr_export_material("Mat_Terrain_Ground_PBR", baked["sand_plain"], tile_uv=1.0, cel_mode=False, use_vertex_color=True, normal_strength=1.05),
        "terrain_cliff": lm.make_pbr_export_material("Mat_Terrain_Cliff_PBR", baked["rock_strata"], tile_uv=1.0, cel_mode=False, use_vertex_color=True, normal_strength=1.2),
        "foliage_bark": lm.make_pbr_export_material("Mat_Foliage_Bark_PBR", baked["foliage_bark"], tile_uv=1.0, cel_mode=False, use_vertex_color=False),
        "foliage_leaf": lm.make_pbr_export_material("Mat_Foliage_Leaf_PBR", baked["foliage_leaf"], tile_uv=1.0, cel_mode=False, use_vertex_color=False),
    }

    # 3. Generate Rock & Foliage Libraries + Terrain Chunks
    rock_lib = lr.generate_rock_library()
    foliage_lib = lf.generate_foliage_library()
    assign_materials_to_kit(rock_lib, foliage_lib, mats_cel)

    chunks_info = lt.build_terrain_chunks(cols["TERRAIN"], cols["COLLISION"], mats_cel["terrain_ground"], mats_cel["terrain_cliff"], n_verts=145, col_verts=33)

    # 4. Place instances & markers
    placements = build_placements()
    instantiate_scene(placements, rock_lib, foliage_lib, cols)
    markers = setup_markers(cols["MARKERS"])

    # 5. Sky, Clouds & Anime Lighting
    build_stylized_sky_and_clouds(cols["REVIEW"])
    setup_lighting_and_render(cols["LIGHTING"])

    # Save anime beauty render blend
    bpy.ops.wm.save_as_mainfile(filepath=str(MAP_DIR / "map_anime_render.blend"))

    # 6. Render all 7 angles + 2 clay views
    render_all_angles(args.tag, cols)

    # 7. Export GLBs + manifest if requested
    if args.export:
        export_assets_and_chunks(rock_lib, foliage_lib, chunks_info, placements, markers, cols, mats_pbr)


if __name__ == "__main__":
    main()
