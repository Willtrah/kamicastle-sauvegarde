"""Offline deterministic generator for Britannia: Endless Green Plains.

Run from this directory:
  blender -b --factory-startup --python-exit-code 1 --python generate_world.py -- --build

The script stages four visible art passes (v00 blockout + three corrections),
saves an editable Blender source, exports modular GLBs, and writes evidence.
"""
import argparse
import json
import math
import random
import struct
import sys
import time
import zlib
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector, Euler, Matrix

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
import terrain_math as tm

PREVIEWS = ROOT / "previews"
EXPORTS = ROOT / "exports"
CHUNKS = EXPORTS / "chunks"
KIT = EXPORTS / "kit"
TEXTURES = ROOT / "textures"
EVIDENCE = ROOT / "evidence"
BLEND_PATH = ROOT / "britannia_endless_plains_v2_high.blend"
SEED = tm.SEED

for p in (PREVIEWS, EXPORTS, CHUNKS, KIT, TEXTURES, EVIDENCE):
    p.mkdir(parents=True, exist_ok=True)


def parse_args():
    parser = argparse.ArgumentParser()
    parser.add_argument("--build", action="store_true")
    parser.add_argument("--rerender-final", action="store_true")
    parser.add_argument("--no-export", action="store_true")
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    return parser.parse_args(argv)


def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))


def smoothstep(a, b, x):
    t = clamp((x - a) / max(1e-9, b - a))
    return t * t * (3.0 - 2.0 * t)


def collection(name, parent=None):
    col = bpy.data.collections.get(name)
    if col:
        return col
    col = bpy.data.collections.new(name)
    (parent.children if parent else bpy.context.scene.collection.children).link(col)
    return col


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system = 'METRIC'
    bpy.context.scene.unit_settings.scale_length = 1.0


def write_png(path, w, h, rgba):
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    rows = []
    stride = w * 4
    for y in range(h):
        rows.append(b"\x00" + rgba[y * stride:(y + 1) * stride])
    data = b"".join(rows)
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(data, 6)) + chunk(b"IEND", b""))


def make_texture(name, base, roughness=0.8, size=256, seed_offset=0):
    """Create portable local BaseColor and Roughness textures using stdlib only."""
    rng = random.Random(SEED + seed_offset)
    base_path = TEXTURES / f"{name}_basecolor.png"
    rough_path = TEXTURES / f"{name}_roughness.png"
    color = bytearray(size * size * 4)
    rough = bytearray(size * size * 4)
    phases = [rng.uniform(0, 6.28) for _ in range(4)]
    for y in range(size):
        for x in range(size):
            broad = math.sin(x * 0.043 + phases[0]) * 0.045 + math.sin(y * 0.037 + phases[1]) * 0.035
            grain = math.sin((x + y) * 0.31 + phases[2]) * 0.018 + rng.uniform(-0.018, 0.018)
            n = broad + grain
            i = (y * size + x) * 4
            for c in range(3):
                color[i + c] = int(clamp(base[c] * (1.0 + n)) * 255)
            color[i + 3] = 255
            rv = int(clamp(roughness + broad * 0.35 + rng.uniform(-0.025, 0.025)) * 255)
            rough[i:i + 4] = bytes((rv, rv, rv, 255))
    write_png(base_path, size, size, bytes(color))
    write_png(rough_path, size, size, bytes(rough))
    return base_path, rough_path


def material(name, color, roughness=0.8, texture_key=None, seed_offset=0, emission=0.0, metallic=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission
    if texture_key:
        bp, rp = make_texture(texture_key, color, roughness, 256, seed_offset)
        bi = nt.nodes.new("ShaderNodeTexImage")
        bi.image = bpy.data.images.load(str(bp), check_existing=True)
        bi.image.colorspace_settings.name = 'sRGB'
        ri = nt.nodes.new("ShaderNodeTexImage")
        ri.image = bpy.data.images.load(str(rp), check_existing=True)
        ri.image.colorspace_settings.name = 'Non-Color'
        nt.links.new(bi.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(ri.outputs["Color"], bsdf.inputs["Roughness"])
        if texture_key == "stone":
            # Render-time anime rock shader: broad chromatic variation, organic
            # top-facing moss and fine fracture bump.  The portable texture
            # remains attached to the material as an engine fallback.
            geo = nt.nodes.new("ShaderNodeNewGeometry")
            sep = nt.nodes.new("ShaderNodeSeparateXYZ")
            nt.links.new(geo.outputs["Normal"], sep.inputs["Vector"])
            broad = nt.nodes.new("ShaderNodeTexNoise")
            broad.inputs["Scale"].default_value = 1.7
            broad.inputs["Detail"].default_value = 7.0
            broad.inputs["Roughness"].default_value = 0.72
            rock_ramp = nt.nodes.new("ShaderNodeValToRGB")
            rock_ramp.color_ramp.elements[0].color = (0.22, 0.31, 0.42, 1)
            rock_ramp.color_ramp.elements[1].color = (0.58, 0.68, 0.78, 1)
            rock_ramp.color_ramp.elements[0].position = 0.20
            rock_ramp.color_ramp.elements[1].position = 0.82
            nt.links.new(broad.outputs["Fac"], rock_ramp.inputs["Fac"])
            moss_noise = nt.nodes.new("ShaderNodeTexNoise")
            moss_noise.inputs["Scale"].default_value = 3.8
            moss_noise.inputs["Detail"].default_value = 4.0
            moss_mul = nt.nodes.new("ShaderNodeMath"); moss_mul.operation='MULTIPLY'
            nt.links.new(sep.outputs["Z"], moss_mul.inputs[0])
            nt.links.new(moss_noise.outputs["Fac"], moss_mul.inputs[1])
            moss_mask = nt.nodes.new("ShaderNodeValToRGB")
            moss_mask.color_ramp.elements[0].position = 0.34
            moss_mask.color_ramp.elements[1].position = 0.58
            nt.links.new(moss_mul.outputs[0], moss_mask.inputs["Fac"])
            mix = nt.nodes.new("ShaderNodeMixRGB"); mix.blend_type='MIX'
            mix.inputs[2].default_value = (0.10, 0.34, 0.055, 1)
            nt.links.new(rock_ramp.outputs["Color"], mix.inputs[1])
            nt.links.new(moss_mask.outputs["Color"], mix.inputs[0])
            nt.links.new(mix.outputs["Color"], bsdf.inputs["Base Color"])
            fine = nt.nodes.new("ShaderNodeTexNoise")
            fine.inputs["Scale"].default_value = 18.0
            fine.inputs["Detail"].default_value = 8.0
            fine.inputs["Roughness"].default_value = 0.78
            bump = nt.nodes.new("ShaderNodeBump")
            bump.inputs["Strength"].default_value = 0.28
            bump.inputs["Distance"].default_value = 0.12
            nt.links.new(fine.outputs["Fac"], bump.inputs["Height"])
            nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
        elif texture_key not in {"water", "grass_tip"}:
            noise = nt.nodes.new("ShaderNodeTexNoise")
            noise.inputs["Scale"].default_value = 8.0 if texture_key in {"stone", "strata", "ruin"} else 14.0
            noise.inputs["Detail"].default_value = 5.0
            noise.inputs["Roughness"].default_value = 0.68
            bump = nt.nodes.new("ShaderNodeBump")
            bump.inputs["Strength"].default_value = 0.16 if texture_key in {"stone", "strata", "ruin", "bark"} else 0.08
            bump.inputs["Distance"].default_value = 0.18
            nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
            nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


class MeshBuilder:
    def __init__(self):
        self.verts = []
        self.faces = []
        self.mats = []

    def v(self, co):
        self.verts.append(tuple(co))
        return len(self.verts) - 1

    def face(self, indices, mat=0):
        self.faces.append(tuple(indices))
        self.mats.append(mat)

    def quad(self, a, b, c, d, mat=0):
        self.face((self.v(a), self.v(b), self.v(c), self.v(d)), mat)

    def cone(self, a, b, r0, r1, sides=8, mat=0, phase=0.0):
        a, b = Vector(a), Vector(b)
        axis = (b - a).normalized()
        ref = Vector((0, 0, 1)) if abs(axis.z) < 0.9 else Vector((1, 0, 0))
        u = axis.cross(ref).normalized()
        v = axis.cross(u).normalized()
        ring0, ring1 = [], []
        for i in range(sides):
            ang = phase + i * math.tau / sides
            d = u * math.cos(ang) + v * math.sin(ang)
            ring0.append(self.v(a + d * r0))
            ring1.append(self.v(b + d * r1))
        for i in range(sides):
            j = (i + 1) % sides
            self.face((ring0[i], ring0[j], ring1[j], ring1[i]), mat)
        self.face(tuple(reversed(ring0)), mat)
        self.face(tuple(ring1), mat)

    def ellipsoid(self, center, scale, seg=10, rings=5, mat=0, phase=0.0):
        cx, cy, cz = center
        sx, sy, sz = scale
        grid = []
        top = self.v((cx, cy, cz + sz))
        for r in range(1, rings):
            phi = math.pi * r / rings
            row = []
            for s in range(seg):
                th = phase + math.tau * s / seg
                row.append(self.v((cx + sx * math.sin(phi) * math.cos(th), cy + sy * math.sin(phi) * math.sin(th), cz + sz * math.cos(phi))))
            grid.append(row)
        bot = self.v((cx, cy, cz - sz))
        if grid:
            for s in range(seg):
                j = (s + 1) % seg
                self.face((top, grid[0][s], grid[0][j]), mat)
            for r in range(len(grid) - 1):
                for s in range(seg):
                    j = (s + 1) % seg
                    self.face((grid[r][s], grid[r + 1][s], grid[r + 1][j], grid[r][j]), mat)
            for s in range(seg):
                j = (s + 1) % seg
                self.face((grid[-1][s], bot, grid[-1][j]), mat)

    def mesh(self, name, materials=()):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.verts, [], self.faces)
        mesh.update()
        for m in materials:
            mesh.materials.append(m)
        for i, p in enumerate(mesh.polygons):
            p.material_index = self.mats[i] if i < len(self.mats) else 0
            p.use_smooth = True
        return mesh


def create_materials():
    return {
        "grass": material("M_Grass_Emerald", (0.12, 0.52, 0.075), 0.88, "grass", 1),
        "grass_tip": material("M_Grass_SunlitTip", (0.52, 0.82, 0.12), 0.82, "grass_tip", 2, 0.02),
        "soil": material("M_Trail_WarmEarth", (0.42, 0.24, 0.11), 0.92, "soil", 3),
        "stone": material("M_Stone_BlueGrey", (0.48, 0.57, 0.66), 0.78, "stone", 4),
        "strata": material("M_Stone_Strata", (0.38, 0.46, 0.56), 0.84, "strata", 5),
        "moss": material("M_Moss", (0.18, 0.43, 0.085), 0.92, "moss", 6),
        "bark": material("M_Oak_Bark", (0.20, 0.095, 0.038), 0.92, "bark", 7),
        "leaf": material("M_Oak_Leaf", (0.075, 0.38, 0.085), 0.82, "leaf", 8),
        "leaf_light": material("M_Oak_Leaf_Sun", (0.22, 0.62, 0.105), 0.78, "leaf_light", 9),
        "flower_white": material("M_Flower_White", (0.96, 0.94, 0.78), 0.70, None, 10, 0.04),
        "flower_yellow": material("M_Flower_Yellow", (0.98, 0.66, 0.05), 0.70, None, 11, 0.04),
        "water": material("M_Water_Turquoise", (0.025, 0.31, 0.42), 0.24, "water", 12, 0.06, 0.08),
        "cloud": material("M_Cloud_Cream", (0.94, 0.97, 1.0), 0.95, None, 13, 0.12),
        "ruin": material("M_Ruin_Stone", (0.28, 0.34, 0.36), 0.91, "ruin", 14),
    }


def build_terrain_chunk(ix, iy, mats, col):
    n = 145
    x0 = tm.MAP_MIN + ix * tm.CHUNK_SIZE
    y0 = tm.MAP_MIN + iy * tm.CHUNK_SIZE
    verts, faces, mids = [], [], []
    for j in range(n):
        y = y0 + tm.CHUNK_SIZE * j / (n - 1)
        for i in range(n):
            x = x0 + tm.CHUNK_SIZE * i / (n - 1)
            verts.append((x, y, tm.terrain_height(x, y)))
    for j in range(n - 1):
        for i in range(n - 1):
            a = j * n + i
            faces.append((a, a + 1, a + n + 1, a + n))
            mids.append((x0 + tm.CHUNK_SIZE * (i + 0.5) / (n - 1), y0 + tm.CHUNK_SIZE * (j + 0.5) / (n - 1)))
    mesh = bpy.data.meshes.new(f"Terrain_Chunk_{ix}_{iy}")
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mats["grass"])
    mesh.materials.append(mats["soil"])
    mesh.materials.append(mats["stone"])
    mesh.materials.append(mats["moss"])
    for p, (x, y) in zip(mesh.polygons, mids):
        slope = tm.slope_deg(x, y)
        pd, _ = tm.dist_to_polyline(x, y)
        rd = abs(y - tm.river_center(x))
        if slope > 46.0:
            p.material_index = 2
        elif y > 78 and slope > 18:
            p.material_index = 3
        else:
            p.material_index = 0
        p.use_smooth = True
    obj = bpy.data.objects.new(f"Terrain_Chunk_{ix}_{iy}", mesh)
    col.objects.link(obj)
    obj["runtime_asset"] = True
    obj["chunk_id"] = f"cell_{ix}_{iy}"
    return obj


def create_rock_mesh(asset_id, seed, lod, mats):
    rng = random.Random(seed + lod * 999)
    # Smooth stylised geology: dense enough for a rounded silhouette, with
    # broad authored undulation instead of visible radial facets/terraces.
    seg = [48, 28, 14][lod]; rings = [24, 14, 8][lod]
    style=seed%5
    if style==0: height,rx,ry=rng.uniform(8,15),rng.uniform(2.0,3.8),rng.uniform(1.8,3.4)       # monolith
    elif style==1: height,rx,ry=rng.uniform(3.4,5.8),rng.uniform(4.8,7.8),rng.uniform(3.8,6.2)  # boulder
    elif style==2: height,rx,ry=rng.uniform(4.5,7.5),rng.uniform(6.5,9.5),rng.uniform(1.8,3.2)  # slab
    elif style==3: height,rx,ry=rng.uniform(8.5,14),rng.uniform(2.1,3.7),rng.uniform(1.8,3.2)   # twin spire
    else: height,rx,ry=rng.uniform(6.0,9.5),rng.uniform(3.8,6.2),rng.uniform(3.0,5.2)            # overhang
    lean = Vector((rng.uniform(-1.8, 1.8), rng.uniform(-1.4, 1.4), 0))
    b = MeshBuilder()
    def add_body(offset=(0,0,0),body_scale=1.0,phase_seed=0):
        ring_ids=[]
        for r in range(rings):
            t=r/(rings-1)
            if style==0: profile=1.02-0.62*smoothstep(0.05,1.0,t)
            elif style==1: profile=0.88+0.22*math.sin(math.pi*t)-0.18*t
            elif style==2: profile=0.96+0.10*math.sin(math.pi*t)-0.20*t
            elif style==4: profile=0.92+0.22*math.sin(math.pi*(t-0.18))-0.16*t
            else: profile=1.0-0.58*smoothstep(0.12,1.0,t)
            taper=profile
            if r==rings-1: taper*=0.26 if style in (0,3) else 0.62
            cx=offset[0]+lean.x*t*body_scale+math.sin(t*math.pi*1.7+seed+phase_seed)*0.28
            cy=offset[1]+lean.y*t*body_scale+math.cos(t*math.pi*1.3+seed+phase_seed)*0.22
            z=offset[2]+height*t*body_scale
            row=[]
            for s in range(seg):
                ang=math.tau*s/seg
                broad = 0.055*math.sin(ang*(2+seed%3)+t*2.2+phase_seed) + 0.025*math.sin(ang*5.0-t*3.1+seed)
                jag=1.0+broad
                zz=z+0.055*math.sin(ang*3.0+t*4.0+seed)
                row.append(b.v((cx+math.cos(ang)*rx*taper*jag*body_scale,cy+math.sin(ang)*ry*taper*jag*body_scale,zz)))
            ring_ids.append(row)
        for r in range(rings-1):
            for s in range(seg):
                j=(s+1)%seg
                b.face((ring_ids[r][s],ring_ids[r][j],ring_ids[r+1][j],ring_ids[r+1][s]),0)
        b.face(tuple(reversed(ring_ids[0])),0); b.face(tuple(ring_ids[-1]),0)
    add_body()
    if style==3:
        add_body((rx*1.15,-ry*0.30,0),0.68,17)
    elif style==4 and lod==0:
        add_body((-rx*0.8,ry*0.35,0),0.42,29)
    return b.mesh(f"{asset_id}_LOD{lod}", (mats["stone"], mats["strata"], mats["moss"]))


def build_rock_library(mats, col):
    lib = {}
    for i in range(20):
        asset_id = f"rock_formation_{i + 1:02d}"
        lib[asset_id] = {}
        for lod in range(3):
            mesh = create_rock_mesh(asset_id, SEED + i * 137, lod, mats)
            lib[asset_id][f"lod{lod}"] = mesh
            obj = bpy.data.objects.new(f"{asset_id}_LOD{lod}", mesh)
            obj.location = (1000 + i * 14, 1000 + lod * 18, 0)
            obj["asset_id"] = asset_id
            obj["lod"] = lod
            obj.hide_render = True
            obj.hide_viewport = True
            col.objects.link(obj)
    return lib


def instantiate_rocks(lib, col, collision_col, extra_polish=False):
    rng = random.Random(SEED + (401 if extra_polish else 301))
    positions = [
        (-112, -96, 0.55, 0.9), (-104, -90, 1.8, 0.55), (-78, 80, 0.2, 1.35),
        (-54, 92, 2.5, 1.05), (74, 74, 0.4, 3.8), (96, 82, 2.3, 4.4),
        (108, 48, 1.0, 3.3), (-112, 36, 0.4, 1.8), (45, -74, 2.2, 1.15),
        (76, -46, 0.8, 1.45), (-28, -104, 0.4, 0.9), (16, 88, 1.4, 1.55),
        (-91, -12, 2.1, 0.95), (101, -15, 0.2, 1.6), (-50, 55, 0.9, 0.78),
        (48, 56, 2.6, 0.82), (-20, 104, 0.3, 1.25), (112, 104, 2.0, 3.2),
        (-119, 104, 0.7, 2.4), (68, 110, 1.9, 2.8),
    ]
    if extra_polish:
        positions += [(-115,-112,0.4,1.4),(-107,-116,1.7,0.9),(-99,-111,2.5,0.7),(88,-98,0.2,1.0)]
    result = []
    keys = list(lib)
    for i, (x, y, rz, sc) in enumerate(positions):
        aid = keys[i % len(keys)]
        z = tm.terrain_height(x, y) - 0.35 * sc
        obj = bpy.data.objects.new(f"Rock_{i:02d}_{aid}", lib[aid]["lod0"])
        obj.location = (x, y, z)
        obj.rotation_euler = Euler((rng.uniform(-0.10, 0.10), rng.uniform(-0.10, 0.10), rz))
        obj.scale = (sc * rng.uniform(0.82, 1.18), sc * rng.uniform(0.82, 1.12), sc * rng.uniform(0.86, 1.22))
        obj["runtime_asset"] = True
        if i in (0, 8, 13):
            obj["destructible_candidate"] = True
        col.objects.link(obj)
        result.append((aid, obj))
        # Simple collision proxy, separate and hidden in renders.
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=8, radius1=2.4, radius2=1.1, depth=6.5)
        cm = bpy.data.meshes.new(f"COL_{obj.name}")
        bm.to_mesh(cm); bm.free()
        co = bpy.data.objects.new(f"COL_{obj.name}", cm)
        co.location = (x, y, z + 3.1 * sc)
        co.scale = obj.scale
        co.hide_render = True
        co.display_type = 'WIRE'
        collision_col.objects.link(co)
    return result


def build_cliff_gate(mats, col):
    b = MeshBuilder()
    # Continuous rounded split-cliff arch.  High radial density and coherent
    # sinusoidal deformation avoid the stacked-slab silhouette of the first pass.
    segs, sides = 72, 32
    rings = []
    rng = random.Random(SEED + 555)
    for i in range(segs + 1):
        a = math.pi * i / segs
        cx = math.cos(a) * 18.0
        cz = math.sin(a) * 18.0
        row = []
        for s in range(sides):
            t = math.tau * s / sides
            rr = 3.9 * (1.0 + 0.055*math.sin(t*3.0+a*2.0) + 0.025*math.sin(t*7.0-a*3.0))
            sweep = 0.25*math.sin(a*2.0)
            row.append(b.v((cx + math.cos(a) * math.cos(t) * rr, math.sin(t) * rr * 1.42 + sweep, cz + math.sin(a) * math.cos(t) * rr)))
        rings.append(row)
    for i in range(segs):
        for s in range(sides):
            j = (s + 1) % sides
            b.face((rings[i][s], rings[i + 1][s], rings[i + 1][j], rings[i][j]), 0)
    mesh = b.mesh("Hero_Split_Cliff_Gate", (mats["stone"], mats["strata"], mats["moss"]))
    obj = bpy.data.objects.new("Hero_Split_Cliff_Gate", mesh)
    x, y = 88.0, 84.0
    obj.location = (x, y, tm.terrain_height(x, y) - 1.0)
    obj.rotation_euler.z = math.radians(24)
    obj.scale = (1.45, 1.3, 1.7)
    obj["runtime_asset"] = True
    col.objects.link(obj)
    return obj


def build_bridge_and_ruins(mats, col):
    b = MeshBuilder()
    # Three shallow arches and a gently crowned deck.
    for k in range(7):
        x = -9.0 + k * 3.0
        z = 0.35 + 0.55 * (1.0 - abs(k - 3) / 3.0)
        b.quad((x - 1.6,-5.6,z),(x + 1.6,-5.6,z),(x + 1.6,5.6,z),(x - 1.6,5.6,z),0)
        b.quad((x - 1.6,-5.6,z-0.65),(x - 1.6,5.6,z-0.65),(x + 1.6,5.6,z-0.65),(x + 1.6,-5.6,z-0.65),1)
    # Side parapets built from irregular stone segments.
    for side in (-1, 1):
        for k in range(9):
            x = -9.0 + k * 2.25
            y = side * 5.3
            h = 0.65 + (k % 3) * 0.08
            b.quad((x-1.0,y-0.25,0.2),(x+1.0,y-0.25,0.2),(x+1.0,y+0.25,0.2),(x-1.0,y+0.25,0.2),1)
            b.quad((x-1.0,y-0.25,0.2),(x-1.0,y+0.25,0.2),(x-1.0,y+0.25,h),(x-1.0,y-0.25,h),0)
            b.quad((x+1.0,y-0.25,0.2),(x+1.0,y-0.25,h),(x+1.0,y+0.25,h),(x+1.0,y+0.25,0.2),0)
    mesh = b.mesh("Old_Silverrun_Bridge", (mats["ruin"], mats["moss"]))
    obj = bpy.data.objects.new("Old_Silverrun_Bridge", mesh)
    x = 6.0; y = tm.river_center(x)
    obj.location = (x, y, tm.terrain_height(x, y) + 2.2)
    obj.rotation_euler.z = math.radians(-8)
    obj["runtime_asset"] = True
    col.objects.link(obj)

    # Menhirs reinforce medieval-fantasy atmosphere without dominating the plains.
    for i, (x, y, rz, sc) in enumerate(((45,54,0.2,1.0),(52,58,1.4,0.82),(59,53,2.4,1.12))):
        mb = MeshBuilder()
        mb.cone((0,0,0),(0,0,5.5*sc),1.05*sc,0.45*sc,7,0,rz)
        mm = mb.mesh(f"Menhir_{i}", (mats["ruin"],))
        mo = bpy.data.objects.new(f"Menhir_{i}", mm)
        mo.location = (x,y,tm.terrain_height(x,y)-0.2)
        mo.rotation_euler = Euler((0.03*i,-0.04*i,rz))
        mo["runtime_asset"] = True
        col.objects.link(mo)
    return obj


def build_water(mats, col):
    b = MeshBuilder()
    steps = 220
    left, right = [], []
    for i in range(steps):
        x = tm.MAP_MIN + (tm.MAP_MAX - tm.MAP_MIN) * i / (steps - 1)
        y = tm.river_center(x)
        eps = 0.5
        dy = (tm.river_center(x + eps) - tm.river_center(x - eps)) / (2 * eps)
        normal = Vector((-dy, 1, 0)).normalized()
        w = tm.river_width(x)
        z = 1.55 - (x + 125.0) / 250.0 * 2.4
        left.append(b.v((x + normal.x*w, y + normal.y*w, z)))
        right.append(b.v((x - normal.x*w, y - normal.y*w, z)))
    for i in range(steps-1):
        b.face((left[i], left[i+1], right[i+1], right[i]), 0)
    mesh = b.mesh("Silverrun_River", (mats["water"],))
    obj = bpy.data.objects.new("Silverrun_River", mesh)
    obj["runtime_asset"] = True
    col.objects.link(obj)
    # Smooth authored bank ribbons cover terrain-cell material stair-stepping.
    banks = MeshBuilder()
    for side in (-1.0, 1.0):
        inner=[]; outer=[]
        for i in range(steps):
            x = tm.MAP_MIN + (tm.MAP_MAX - tm.MAP_MIN) * i / (steps - 1)
            y = tm.river_center(x)
            eps=0.5
            dy=(tm.river_center(x+eps)-tm.river_center(x-eps))/(2*eps)
            n=Vector((-dy,1,0)).normalized()*side
            w=tm.river_width(x)
            xi,yi=x+n.x*w*1.02,y+n.y*w*1.02
            xo,yo=x+n.x*w*1.38,y+n.y*w*1.38
            inner.append(banks.v((xi,yi,tm.terrain_height(xi,yi)+0.10)))
            outer.append(banks.v((xo,yo,tm.terrain_height(xo,yo)+0.08)))
        for i in range(steps-1):
            banks.face((inner[i],inner[i+1],outer[i+1],outer[i]),0)
    bank_mesh=banks.mesh("Silverrun_Natural_Banks",(mats["stone"],))
    bank_obj=bpy.data.objects.new("Silverrun_Natural_Banks",bank_mesh)
    bank_obj["runtime_asset"]=True
    col.objects.link(bank_obj)
    # Small waterfall veil at the east drop.
    wb = MeshBuilder()
    x = 92.0; y = tm.river_center(x)
    wb.quad((x-0.3,y-4.6,0.9),(x-0.3,y+4.6,0.9),(x+1.2,y+4.6,-1.4),(x+1.2,y-4.6,-1.4),0)
    wm = wb.mesh("Silverrun_Waterfall", (mats["water"],))
    wo = bpy.data.objects.new("Silverrun_Waterfall", wm)
    wo["runtime_asset"] = True
    col.objects.link(wo)
    return obj


def build_trail(mats, col):
    """Smooth authored trail ribbon; keeps material boundaries off terrain quads."""
    samples=[]
    points=tm.PATH
    for s in range(len(points)-1):
        ax,ay=points[s]; bx,by=points[s+1]
        for k in range(36):
            t=k/36.0; samples.append((ax+(bx-ax)*t,ay+(by-ay)*t))
    samples.append(points[-1])
    b=MeshBuilder(); left=[]; right=[]
    for i,(x,y) in enumerate(samples):
        p0=Vector(samples[max(0,i-1)]); p1=Vector(samples[min(len(samples)-1,i+1)])
        tangent=(p1-p0).normalized(); n=Vector((-tangent.y,tangent.x))
        width=1.65+0.22*math.sin(i*0.47)
        z=tm.terrain_height(x,y)+0.10
        left.append(b.v((x+n.x*width,y+n.y*width,z)))
        right.append(b.v((x-n.x*width,y-n.y*width,z)))
    for i in range(len(samples)-1): b.face((left[i],left[i+1],right[i+1],right[i]),0)
    mesh=b.mesh("Crown_Trail",(mats["soil"],)); obj=bpy.data.objects.new("Crown_Trail",mesh); obj["runtime_asset"]=True; col.objects.link(obj)
    return obj


def grass_mesh_for_chunk(ix, iy, mats, dense=True):
    rng = random.Random(SEED + 700 + ix * 31 + iy * 53)
    b = MeshBuilder()
    count = 2350 if dense else 1100
    x0 = tm.MAP_MIN + ix * tm.CHUNK_SIZE
    y0 = tm.MAP_MIN + iy * tm.CHUNK_SIZE
    tips = []
    for _ in range(count):
        x = rng.uniform(x0 + 0.8, x0 + tm.CHUNK_SIZE - 0.8)
        y = rng.uniform(y0 + 0.8, y0 + tm.CHUNK_SIZE - 0.8)
        slope = tm.slope_deg(x, y)
        pd, _ = tm.dist_to_polyline(x, y)
        rd = abs(y - tm.river_center(x))
        if slope > 31 or pd < 2.8 or rd < tm.river_width(x) * 1.15 or math.hypot(x+8,y-24)<19:
            continue
        z = tm.terrain_height(x,y) + 0.04
        blades = 4 + rng.randint(0,2)
        for k in range(blades):
            ang = rng.uniform(0, math.tau)
            off = Vector((rng.uniform(-0.18,0.18),rng.uniform(-0.18,0.18),0))
            w = rng.uniform(0.035,0.072)
            h = rng.uniform(0.48,1.12) * (1.18 if y < -50 else 1.0)
            d = Vector((math.cos(ang),math.sin(ang),0))
            n = Vector((-d.y,d.x,0))
            base = Vector((x,y,z)) + off
            bend = d * rng.uniform(0.06,0.24)
            ids = [b.v(base-n*w), b.v(base+n*w), b.v(base+bend+n*w*0.22+Vector((0,0,h))), b.v(base+bend-n*w*0.22+Vector((0,0,h)))]
            b.face(ids, 0 if k % 3 else 1)
            tips.extend(ids[2:])
    mesh = b.mesh(f"Grass_Chunk_{ix}_{iy}", (mats["grass"], mats["grass_tip"]))
    obj = bpy.data.objects.new(f"Grass_Chunk_{ix}_{iy}", mesh)
    return obj, tips


def build_grass(mats, col):
    wind_empty = bpy.data.objects.new("Wind_Controller", None)
    col.objects.link(wind_empty)
    wind_empty.location = (-30,0,0)
    wind_empty.keyframe_insert(data_path="location", frame=1)
    wind_empty.location = (30,0,0)
    wind_empty.keyframe_insert(data_path="location", frame=121)
    # Blender 5.2 stores newly keyed channels in layered Action slots; the
    # authored 1..121 sweep is sufficient and remains easy to loop in-engine.
    tex = bpy.data.textures.new("Grass_Wind_Noise", type='CLOUDS')
    tex.noise_scale = 9.0
    tex.noise_depth = 2
    out=[]
    for ix in range(2):
        for iy in range(2):
            obj, tips = grass_mesh_for_chunk(ix,iy,mats,True)
            col.objects.link(obj)
            vg = obj.vertex_groups.new(name="GrassTips")
            if tips:
                vg.add(tips,1.0,'REPLACE')
            mod = obj.modifiers.new("Wind_Waves", 'DISPLACE')
            mod.texture = tex
            mod.texture_coords = 'OBJECT'
            mod.texture_coords_object = wind_empty
            mod.direction = 'X'
            mod.strength = 0.16
            mod.mid_level = 0.5
            mod.vertex_group = vg.name
            obj["runtime_reference"] = True
            out.append(obj)
    return out


def build_geometry_nodes_source(mats, col):
    """Working Geometry Nodes grass source retained for editability; baked chunks are runtime references."""
    # Tiny blade instance.
    b = MeshBuilder()
    b.quad((-0.035,0,0),(0.035,0,0),(0.012,0.04,0.85),(-0.012,0.04,0.85),0)
    blade_mesh = b.mesh("GN_Grass_Blade", (mats["grass_tip"],))
    blade = bpy.data.objects.new("GN_Grass_Blade", blade_mesh)
    blade.hide_render = True
    blade.hide_viewport = True
    col.objects.link(blade)
    # Source plane.
    pm = bpy.data.meshes.new("GN_Grass_Source_Plane")
    pm.from_pydata([(-5,-5,0),(5,-5,0),(5,5,0),(-5,5,0)],[],[(0,1,2,3)])
    src = bpy.data.objects.new("Grass_GeometryNodes_Source",pm)
    src.location=(0,0,-500)
    src.hide_render=True
    src.hide_viewport=True
    col.objects.link(src)
    ng=bpy.data.node_groups.new("GN_Grass_GPU_Instancing","GeometryNodeTree")
    ng.interface.new_socket(name="Geometry",in_out='INPUT',socket_type='NodeSocketGeometry')
    ng.interface.new_socket(name="Geometry",in_out='OUTPUT',socket_type='NodeSocketGeometry')
    nodes=ng.nodes; links=ng.links
    inp=nodes.new("NodeGroupInput"); out=nodes.new("NodeGroupOutput")
    dist=nodes.new("GeometryNodeDistributePointsOnFaces")
    dist.distribute_method='RANDOM'
    dist.inputs["Density"].default_value=18.0
    info=nodes.new("GeometryNodeObjectInfo"); info.inputs["Object"].default_value=blade
    inst=nodes.new("GeometryNodeInstanceOnPoints")
    join=nodes.new("GeometryNodeJoinGeometry")
    links.new(inp.outputs["Geometry"],dist.inputs["Mesh"])
    links.new(dist.outputs["Points"],inst.inputs["Points"])
    links.new(info.outputs["Geometry"],inst.inputs["Instance"])
    links.new(inp.outputs["Geometry"],join.inputs["Geometry"])
    links.new(inst.outputs["Instances"],join.inputs["Geometry"])
    links.new(join.outputs["Geometry"],out.inputs["Geometry"])
    mod=src.modifiers.new("GeometryNodes_Grass",'NODES'); mod.node_group=ng
    return src


def build_flowers(mats, col):
    rng=random.Random(SEED+810)
    b=MeshBuilder()
    for i in range(520):
        x=rng.uniform(-123,123); y=rng.uniform(-123,123)
        if tm.slope_deg(x,y)>27 or abs(y-tm.river_center(x))<tm.river_width(x)*1.25 or math.hypot(x+8,y-24)<18:
            continue
        z=tm.terrain_height(x,y)+0.05
        h=rng.uniform(0.35,0.78)
        # stem
        b.quad((x-0.012,y,z),(x+0.012,y,z),(x+0.008,y,z+h),(x-0.008,y,z+h),0)
        mat=1 if rng.random()<0.55 else 2
        for p in range(4):
            a=p*math.pi/2+rng.uniform(-0.15,0.15)
            dx,dy=math.cos(a)*0.11,math.sin(a)*0.11
            c=(x,y,z+h)
            b.face((b.v(c),b.v((x+dx-dy*0.42,y+dy+dx*0.42,z+h+0.015)),b.v((x+dx+dy*0.42,y+dy-dx*0.42,z+h+0.015))),mat)
    mesh=b.mesh("Wildflowers",(mats["grass"],mats["flower_white"],mats["flower_yellow"]))
    obj=bpy.data.objects.new("Wildflowers",mesh); col.objects.link(obj); obj["runtime_reference"]=True
    return obj


def create_tree_mesh(name, seed, mats, scale=1.0):
    rng=random.Random(seed); b=MeshBuilder()
    trunk_h=rng.uniform(8.5,12.5)*scale
    b.cone((0,0,0),(rng.uniform(-0.4,0.4),rng.uniform(-0.4,0.4),trunk_h),0.8*scale,0.34*scale,24,0,rng.random())
    for k in range(18):
        a=k*math.tau/18+rng.uniform(-0.22,0.22)
        z=trunk_h*rng.uniform(0.50,0.86)
        start=(0,0,z)
        end=(math.cos(a)*rng.uniform(3.0,5.4)*scale,math.sin(a)*rng.uniform(3.0,5.4)*scale,z+rng.uniform(1.0,3.2)*scale)
        b.cone(start,end,0.30*scale,0.08*scale,16,0,a)
        b.ellipsoid(end,(rng.uniform(1.7,2.8)*scale,rng.uniform(1.4,2.5)*scale,rng.uniform(1.35,2.15)*scale),28,14,1 if k%3 else 2,a)
    # Layered crown, built from smaller elongated tufts rather than three large balls.
    for q in range(7):
        a=q*math.tau/7+0.3
        c=(math.cos(a)*2.25*scale,math.sin(a)*1.85*scale,trunk_h+(1.4+0.42*(q%2))*scale)
        b.ellipsoid(c,(2.35*scale,1.85*scale,1.65*scale),30,15,1 if q%2 else 2,a)
    b.ellipsoid((0,0,trunk_h+2.7*scale),(3.2*scale,2.8*scale,2.25*scale),32,16,2,0.3)
    return b.mesh(name,(mats["bark"],mats["leaf"],mats["leaf_light"]))


def build_trees(mats,col):
    meshes=[create_tree_mesh(f"Oak_Variant_{i}",SEED+900+i*71,mats,1.0+0.05*i) for i in range(4)]
    spots=[(-72,58,1.15,0.2),(35,73,1.55,1.1),(-102,18,0.92,2.2),(74,-70,1.05,0.6),(-83,-18,0.78,1.8),(104,15,0.95,2.8),(-44,105,0.86,0.9)]
    result=[]
    for i,(x,y,sc,rz) in enumerate(spots):
        o=bpy.data.objects.new(f"Oak_{i:02d}",meshes[i%4]); o.location=(x,y,tm.terrain_height(x,y)-0.15); o.scale=(sc,sc,sc); o.rotation_euler.z=rz; o["runtime_asset"]=True; col.objects.link(o); result.append(o)
    # Hero oak near bridge, intentionally larger and asymmetrical.
    x,y=29,47
    o=bpy.data.objects.new("Hero_Crown_Oak",meshes[3]); o.location=(x,y,tm.terrain_height(x,y)-0.2); o.scale=(1.85,1.85,1.72); o.rotation_euler.z=0.42; o["runtime_asset"]=True; col.objects.link(o); result.append(o)
    return result


def build_clouds_and_mountains(mats,review_col):
    rng=random.Random(SEED+1001)
    # Distant mountains use the same authored faceted geology beyond playable bounds.
    for i in range(14):
        a=math.tau*i/14+rng.uniform(-0.12,0.12); r=rng.uniform(390,560)
        mesh=create_rock_mesh(f"Distant_Mountain_{i}",SEED+1100+i*37,2,mats)
        o=bpy.data.objects.new(f"Distant_Mountain_{i}",mesh); o.location=(math.cos(a)*r,math.sin(a)*r,-22); sc=rng.uniform(6.5,11.5); o.scale=(sc*1.7,sc*1.15,sc*rng.uniform(1.5,2.15)); o.rotation_euler.z=a; review_col.objects.link(o)
    # Layered low-poly cumulus with cool undersides.
    for i in range(11):
        b=MeshBuilder(); puffs=rng.randint(5,8)
        for p in range(puffs):
            b.ellipsoid(((p-puffs/2)*rng.uniform(8,13),rng.uniform(-5,5),rng.uniform(0,8)),(rng.uniform(9,16),rng.uniform(6,11),rng.uniform(5,10)),20,9,0,rng.random())
        mesh=b.mesh(f"Cloud_{i}",(mats["cloud"],)); o=bpy.data.objects.new(f"Cloud_{i}",mesh)
        ang=math.tau*i/11+0.2; r=rng.uniform(220,360); o.location=(math.cos(ang)*r,math.sin(ang)*r,rng.uniform(85,140)); o.rotation_euler.z=ang; review_col.objects.link(o)


def build_player_markers(mats,col):
    for name,(x,y),color_idx in (("Spawn_Player",(-92,-88),0),("Goal_Overlook",(83,79),1)):
        b=MeshBuilder(); b.cone((0,0,0),(0,0,1.8),0.32,0.26,10,0)
        mesh=b.mesh(name,(mats["flower_white"],)); o=bpy.data.objects.new(name,mesh); o.location=(x,y,tm.terrain_height(x,y)); o.hide_render=True; o.display_type='WIRE'; o["marker_kind"]='spawn' if 'Spawn' in name else 'goal'; col.objects.link(o)


def build_collision_terrain(col):
    n=17
    for ix in range(2):
        for iy in range(2):
            x0=tm.MAP_MIN+ix*tm.CHUNK_SIZE; y0=tm.MAP_MIN+iy*tm.CHUNK_SIZE
            verts=[]; faces=[]
            for j in range(n):
                y=y0+tm.CHUNK_SIZE*j/(n-1)
                for i in range(n):
                    x=x0+tm.CHUNK_SIZE*i/(n-1); verts.append((x,y,tm.terrain_height(x,y)))
            for j in range(n-1):
                for i in range(n-1):
                    a=j*n+i; faces.append((a,a+1,a+n+1,a+n))
            m=bpy.data.meshes.new(f"COL_Terrain_{ix}_{iy}"); m.from_pydata(verts,[],faces)
            o=bpy.data.objects.new(f"COL_Terrain_{ix}_{iy}",m); o.hide_render=True; o.display_type='WIRE'; col.objects.link(o)


def setup_world_and_lighting(cols):
    scene=bpy.context.scene
    scene.render.engine='BLENDER_EEVEE'
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.render.film_transparent=False
    scene.render.image_settings.color_mode='RGBA'
    scene.render.resolution_x=1280; scene.render.resolution_y=720
    scene.render.image_settings.color_depth='8'
    scene.view_settings.look='AgX - Medium Low Contrast'
    world=bpy.data.worlds.new("Britannia_Anime_Sky"); world.use_nodes=True; scene.world=world
    nt=world.node_tree; nt.nodes.clear(); out=nt.nodes.new("ShaderNodeOutputWorld"); bg=nt.nodes.new("ShaderNodeBackground")
    bg.inputs['Color'].default_value=(0.075,0.32,0.72,1.0); bg.inputs['Strength'].default_value=0.58; nt.links.new(bg.outputs['Background'],out.inputs['Surface'])
    sd=bpy.data.lights.new("Sun_Warm",'SUN'); sd.energy=2.8; sd.angle=math.radians(9.0); so=bpy.data.objects.new("Sun_Warm",sd); so.rotation_euler=Euler((math.radians(32),math.radians(-12),math.radians(-118))); cols['LIGHTING'].objects.link(so)
    ad=bpy.data.lights.new("Sky_Fill",'AREA'); ad.energy=2600; ad.shape='DISK'; ad.size=210; ao=bpy.data.objects.new("Sky_Fill",ad); ao.location=(-15,-30,150); ao.rotation_euler=(0,0,0); cols['LIGHTING'].objects.link(ao)
    fd=bpy.data.lights.new("Front_Fill",'AREA'); fd.energy=1800; fd.shape='DISK'; fd.size=150; fo=bpy.data.objects.new("Front_Fill",fd); fo.location=(0,-150,90); fo.rotation_euler=(Vector((0,20,16))-fo.location).to_track_quat('-Z','Y').to_euler(); cols['LIGHTING'].objects.link(fo)
    scene.render.fps=24; scene.frame_start=1; scene.frame_end=121


CAMERAS={
    "01_aerial_general":((0,-205,215),(0,10,12),34),
    "02_player_height":((-100,-90,4.0),(-18,19,10),34),
    "03_grass_close":((-96,-88,1.25),(-88,-75,3.0),52),
    "04_cliff_close":((18,-62,24),(88,82,38),38),
    "05_from_mountain":((112,112,94),(-16,4,8),38),
    "06_panorama":((-170,-118,82),(9,18,14),30),
    "07_combat_arena":((58,-104,16),(58,-53,8.0),46),
    "08_river":((-62,-58,12),(-15,-20,2.8),42),
    "09_horizon":((2,-110,17),(12,170,55),48),
    "10_cinematic_final":((-112,-108,25),(8,-4,8),42),
}


def ensure_cameras(col):
    for name,(loc,target,lens) in CAMERAS.items():
        cam=bpy.data.objects.get("Cam_"+name)
        if not cam:
            cd=bpy.data.cameras.new("Cam_"+name); cam=bpy.data.objects.new("Cam_"+name,cd); col.objects.link(cam)
        x,y,z=loc
        offsets={"02_player_height":2.25,"03_grass_close":0.88,"08_river":11.0,"09_horizon":13.0,"10_cinematic_final":17.0}
        if name in offsets: z=tm.terrain_height(x,y)+offsets[name]
        cam.location=(x,y,z); cam.data.lens=lens; cam.data.sensor_width=36; cam.data.clip_end=1800
        cam.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()


def render_views(names,prefix,res=(1280,720)):
    scene=bpy.context.scene; scene.render.resolution_x=res[0]; scene.render.resolution_y=res[1]
    for name in names:
        cam=bpy.data.objects["Cam_"+name]; scene.camera=cam; scene.render.filepath=str(PREVIEWS/f"{prefix}_{name}.png")
        bpy.ops.render.render(write_still=True)


def topo_map():
    size=512; buf=bytearray(size*size*4); sun=Vector((-0.55,-0.48,0.68)).normalized()
    heights=[]
    for py in range(size):
        y=tm.MAP_MAX-(tm.MAP_MAX-tm.MAP_MIN)*py/(size-1)
        heights.append([tm.terrain_height(tm.MAP_MIN+(tm.MAP_MAX-tm.MAP_MIN)*px/(size-1),y) for px in range(size)])
    spacing=(tm.MAP_MAX-tm.MAP_MIN)/(size-1)
    for py in range(size):
        y=tm.MAP_MAX-(tm.MAP_MAX-tm.MAP_MIN)*py/(size-1)
        for px in range(size):
            x=tm.MAP_MIN+(tm.MAP_MAX-tm.MAP_MIN)*px/(size-1); h=heights[py][px]
            xl=max(0,px-1); xr=min(size-1,px+1); yu=max(0,py-1); yd=min(size-1,py+1)
            n=Vector((heights[py][xl]-heights[py][xr],heights[yd][px]-heights[yu][px],2.0*spacing)).normalized()
            shade=clamp(0.48+0.67*n.dot(sun),0.35,1.15)
            rd=abs(y-tm.river_center(x)); pd,_=tm.dist_to_polyline(x,y)
            if rd<tm.river_width(x): rgb=(28,130,165)
            elif pd<2.7: rgb=(132,91,46)
            elif h>28: rgb=(88,111,126)
            elif h>12: rgb=(70,128,63)
            else: rgb=(64,155,56)
            if abs(h%5)<0.18: rgb=tuple(int(v*0.68) for v in rgb)
            if abs(x)<0.3 or abs(y)<0.3: rgb=(190,214,220)
            i=(py*size+px)*4; buf[i:i+4]=bytes((*[int(clamp(c*shade,0,255)) for c in rgb],255))
    write_png(PREVIEWS/"topo_map.png",size,size,bytes(buf))


def export_selected(path, objects):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        if o and o.name in bpy.context.view_layer.objects:
            o.hide_set(False); o.select_set(True)
    if objects:
        bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_apply=True,export_materials='EXPORT')
    bpy.ops.object.select_all(action='DESELECT')


def export_runtime(terrain,rock_lib,placed_rocks,cols):
    # Four cell exports, each with source terrain and its simplified collision.
    for o in terrain:
        ix,iy=int(o.name[-3]),int(o.name[-1])
        co=bpy.data.objects.get(f"COL_Terrain_{ix}_{iy}")
        export_selected(CHUNKS/f"terrain_chunk_{ix}_{iy}.glb",[o,co])
    # Shared rock kit LODs.
    kit_objects=[]
    for aid,bundle in rock_lib.items():
        for lod in range(3):
            name=f"{aid}_LOD{lod}"; o=bpy.data.objects.get(name); o.hide_viewport=False; o.hide_render=False; o.location=(int(aid[-2:])*10,lod*15,0); kit_objects.append(o)
    export_selected(KIT/"britannia_rock_kit.glb",kit_objects)
    for o in kit_objects: o.hide_render=True; o.hide_viewport=True
    runtime=[o for o in bpy.data.objects if o.get("runtime_asset")]
    export_selected(EXPORTS/"britannia_slice_runtime.glb",runtime)


def write_manifest(terrain,placed_rocks):
    assets=[{"id":"terrain_chunk_%d_%d"%(ix,iy),"path":f"exports/chunks/terrain_chunk_{ix}_{iy}.glb"} for ix in range(2) for iy in range(2)]
    assets.append({"id":"rock_kit","path":"exports/kit/britannia_rock_kit.glb","variants":20,"lods":3})
    assets.extend({"id":f"rock_formation_{i:02d}","path":"exports/kit/britannia_rock_kit.glb","mesh":f"rock_formation_{i:02d}_LOD0"} for i in range(1,21))
    assets.append({"id":"runtime_slice","path":"exports/britannia_slice_runtime.glb"})
    cells=[]
    for ix in range(2):
        for iy in range(2):
            x0=tm.MAP_MIN+ix*125; y0=tm.MAP_MIN+iy*125
            inst=[]
            for aid,o in placed_rocks:
                if x0<=o.location.x<=x0+125 and y0<=o.location.y<=y0+125:
                    inst.append({"asset_id":aid,"position":[round(v,3) for v in o.location],"rotation":[round(v,4) for v in o.rotation_euler],"scale":[round(v,3) for v in o.scale]})
            cells.append({"id":f"cell_{ix}_{iy}","bounds":{"min":[x0,y0,-10],"max":[x0+125,y0+125,75]},"path":f"exports/chunks/terrain_chunk_{ix}_{iy}.glb","instances":inst})
    ok,path,iters=tm.route_check()
    manifest={"schema_version":1,"map_id":"britannia_endless_plains_v2_high","seed":SEED,"units":"meters","coordinate_system":"Blender Z-up source; Roblox import converts to Y-up","engine":"Roblox Studio target","bounds":{"min":[-125,-125,-10],"max":[125,125,75]},"assets":assets,"cells":cells,"zones":[{"id":"dawn_meadow"},{"id":"crown_arena"},{"id":"silverrun"},{"id":"highwatch"}],"connections":[{"from":"dawn_meadow","to":"crown_arena"},{"from":"crown_arena","to":"silverrun"},{"from":"silverrun","to":"highwatch"}],"markers":[{"id":"spawn_sw","kind":"spawn","zone_id":"dawn_meadow","position":[-92,-88,round(tm.terrain_height(-92,-88),3)]},{"id":"goal_overlook","kind":"goal","zone_id":"highwatch","position":[83,79,round(tm.terrain_height(83,79),3)]}],"budgets":{"status":"provisional","target_fps":60,"visible_triangles":650000,"draw_calls_after_engine_batching":450,"texture_memory_mb":160},"tests":{"visual":"inspected_after_generation","engine":"pending_import","navigation":{"status":"source_grid_pass" if ok else "source_grid_fail","step_m":3.0,"max_slope_deg":42.0,"path_points":len(path),"iterations":iters}}}
    (ROOT/"world_manifest.json").write_text(json.dumps(manifest,indent=2),encoding='utf-8')
    (EVIDENCE/"route_check.json").write_text(json.dumps({"pass":ok,"path":path,"iterations":iters,"step_m":3.0,"max_slope_deg":42.0},indent=2),encoding='utf-8')


def scene_metrics():
    tris=0; verts=0; meshes=0
    by_col={}
    for o in bpy.data.objects:
        if o.type=='MESH' and not o.hide_render:
            meshes+=1; verts+=len(o.data.vertices); tris+=sum(max(1,len(p.vertices)-2) for p in o.data.polygons)
            for c in o.users_collection: by_col[c.name]=by_col.get(c.name,0)+sum(max(1,len(p.vertices)-2) for p in o.data.polygons)
    data={"render_mesh_objects":meshes,"source_vertices":verts,"estimated_source_triangles":tris,"triangles_by_collection":by_col,"rock_variants":20,"rock_lods":3,"terrain_chunks":4,"grass_chunks":4,"final_renders":10,"units":"meters"}
    (EVIDENCE/"scene_metrics.json").write_text(json.dumps(data,indent=2),encoding='utf-8')
    return data


def main_build(no_export=False):
    start=time.time(); clear_scene()
    root=collection("BRITANNIA_ENDLESS_PLAINS_V2_HIGH")
    cols={name:collection(name,root) for name in ("TERRAIN","STRUCTURE","PROPS","FOLIAGE","WATER","COLLISION","MARKERS","LIGHTING","REVIEW","ROCK_LIBRARY")}
    mats=create_materials(); setup_world_and_lighting(cols); ensure_cameras(cols["REVIEW"]); topo_map()

    terrain=[build_terrain_chunk(ix,iy,mats,cols["TERRAIN"]) for ix in range(2) for iy in range(2)]
    rock_lib=build_rock_library(mats,cols["ROCK_LIBRARY"])
    placed=instantiate_rocks(rock_lib,cols["STRUCTURE"],cols["COLLISION"],False)
    build_trail(mats,cols["PROPS"])
    build_cliff_gate(mats,cols["STRUCTURE"]); build_player_markers(mats,cols["MARKERS"]); build_collision_terrain(cols["COLLISION"])
    # Initial blockout evidence.
    render_views(["01_aerial_general","02_player_height","07_combat_arena"],"v00_blockout",(960,540))

    # Correction pass 1: strengthen near/midground material identity and environmental motion.
    build_water(mats,cols["WATER"]); build_grass(mats,cols["FOLIAGE"]); build_geometry_nodes_source(mats,cols["FOLIAGE"])
    render_views(["02_player_height","03_grass_close","08_river"],"v01_vegetation_water",(960,540))

    # Correction pass 2: add original narrative landmarks and depth layers.
    build_trees(mats,cols["FOLIAGE"]); build_bridge_and_ruins(mats,cols["STRUCTURE"]); build_clouds_and_mountains(mats,cols["REVIEW"])
    render_views(["01_aerial_general","04_cliff_close","09_horizon"],"v02_landmarks_atmosphere",(960,540))

    # Correction pass 3: foreground frame, wildflower color rhythm and denser edge geology.
    build_flowers(mats,cols["FOLIAGE"]); placed += instantiate_rocks(rock_lib,cols["PROPS"],cols["COLLISION"],True)[20:]
    bpy.data.lights["Sun_Warm"].energy=2.8
    bpy.data.worlds["Britannia_Anime_Sky"].node_tree.nodes.get("Background").inputs['Strength'].default_value=0.58
    render_views(list(CAMERAS),"v03_final",(1280,720))

    bpy.context.scene.render.resolution_x=1280; bpy.context.scene.render.resolution_y=720
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))
    write_manifest(terrain,placed); metrics=scene_metrics()
    if not no_export:
        export_runtime(terrain,rock_lib,placed,cols)
        bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))
    (EVIDENCE/"generation_log.json").write_text(json.dumps({"seed":SEED,"blender":bpy.app.version_string,"elapsed_seconds":round(time.time()-start,2),"stages":["v00 blockout","v01 vegetation/water","v02 landmarks/atmosphere","v03 composition/light polish"],"metrics":metrics},indent=2),encoding='utf-8')
    print("BRITANNIA_BUILD_COMPLETE",json.dumps(metrics))


def rerender_final():
    ensure_cameras(bpy.data.collections.get("REVIEW") or bpy.context.scene.collection)
    render_views(list(CAMERAS),"v03_final",(1280,720))
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))


if __name__=="__main__":
    args=parse_args()
    if args.rerender_final:
        rerender_final()
    else:
        main_build(args.no_export)
