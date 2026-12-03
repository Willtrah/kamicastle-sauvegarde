"""
Generator script to produce emerald_lightning_vfx.glb with full animations,
rich cross-quad / 3D volumetric ribbons, emissive cel-shaded textures, and PBR properties.
Works natively in Windows 3D Viewer, Blender, Three.js, Babylon.js, Unity, Unreal, Godot.
"""
import os
import math
import struct
import numpy as np
from PIL import Image, ImageDraw

import pygltflib
from pygltflib import (
    GLTF2, Scene, Node, Mesh, Primitive, Buffer, BufferView, Accessor,
    Material, PbrMetallicRoughness, Animation, AnimationChannel,
    AnimationChannelTarget, AnimationSampler, Image as GltfImage,
    Texture, Sampler,
    ARRAY_BUFFER, ELEMENT_ARRAY_BUFFER, FLOAT, UNSIGNED_INT,
    VEC2, VEC3, VEC4, SCALAR
)

OUTPUT_DIR = r"C:\Users\jawad\Documents\gemini\emerald-lightning-vfx"
GLB_PATH = os.path.join(OUTPUT_DIR, "emerald_lightning_vfx.glb")

# ---------- Procedural High-Res Texture Generation ----------
def generate_bolt_texture(width=512, height=1024):
    """
    Creates a high-contrast glowing neon emerald electric bolt texture with mint-white core.
    """
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    pixels = np.zeros((height, width, 4), dtype=np.uint8)

    y_coords, x_coords = np.mgrid[0:height, 0:width]
    norm_x = (x_coords / width) * 2.0 - 1.0  # -1 to 1

    # Distance to center axis with subtle jagged variance
    dist = np.abs(norm_x)

    # Core mint-white: 0 to 0.35
    core_mask = np.clip(1.0 - (dist / 0.35), 0.0, 1.0)
    # Emerald neon rim: 0.2 to 0.85
    rim_mask = np.clip(1.0 - (dist / 0.85), 0.0, 1.0)

    # Taper ends (fade at top and bottom slightly)
    taper = np.sin((y_coords / height) * np.pi) ** 0.3

    r = (core_mask * 198 + (1.0 - core_mask) * rim_mask * 10).astype(np.uint8)
    g = (core_mask * 255 + (1.0 - core_mask) * rim_mask * 245).astype(np.uint8)
    b = (core_mask * 226 + (1.0 - core_mask) * rim_mask * 115).astype(np.uint8)
    a = (rim_mask * taper * 255).astype(np.uint8)

    pixels[..., 0] = r
    pixels[..., 1] = g
    pixels[..., 2] = b
    pixels[..., 3] = a

    return Image.fromarray(pixels, "RGBA")

def generate_spear_texture(width=256, height=512):
    """
    Creates an asymmetric cel-shaded diamond spear / blade texture.
    """
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    pixels = np.zeros((height, width, 4), dtype=np.uint8)

    y_coords, x_coords = np.mgrid[0:height, 0:width]
    ny = y_coords / height  # 0 at base, 1 at tip
    nx = np.abs((x_coords / width) * 2.0 - 1.0)

    # Diamond profile: max width at ny = 0.22
    max_w = np.where(ny < 0.22, 0.05 + 0.95 * (ny / 0.22), 1.0 - ((ny - 0.22) / 0.78))
    max_w = np.maximum(max_w, 0.001)

    norm_dist = nx / max_w
    mask = (norm_dist <= 1.0).astype(np.float32)

    # Core vs rim
    inner_core = np.clip(1.0 - norm_dist / 0.45, 0.0, 1.0) * mask

    r = (inner_core * 180 + (1.0 - inner_core) * mask * 0).astype(np.uint8)
    g = (inner_core * 255 + (1.0 - inner_core) * mask * 240).astype(np.uint8)
    b = (inner_core * 210 + (1.0 - inner_core) * mask * 110).astype(np.uint8)
    a = (mask * 255).astype(np.uint8)

    pixels[..., 0] = r
    pixels[..., 1] = g
    pixels[..., 2] = b
    pixels[..., 3] = a

    return Image.fromarray(pixels, "RGBA")

def generate_ring_texture(size=512):
    """
    Creates the cupped swirling emerald vortex ring texture with crescent streaks.
    """
    pixels = np.zeros((size, size, 4), dtype=np.uint8)
    y, x = np.mgrid[0:size, 0:size]
    cx = (x / size) * 2.0 - 1.0
    cy = (y / size) * 2.0 - 1.0
    r = np.sqrt(cx*cx + cy*cy)
    angle = np.arctan2(cy, cx)

    # Ring band between 0.55 and 0.95
    band_center = 0.76
    band_width = 0.18
    energy = np.exp(-((r - band_center) / band_width) ** 2)

    # Swirl pattern
    swirl = np.sin(angle * 4.0 - r * 8.0) * 0.35 + np.cos(angle * 2.0 + 1.2) * 0.25
    energy = np.clip(energy * (0.75 + swirl), 0.0, 1.0)
    energy = np.where((r < 0.35) | (r > 0.98), 0.0, energy)

    r_col = (energy * 40 + energy**2 * 180).astype(np.uint8)
    g_col = (energy * 255).astype(np.uint8)
    b_col = (energy * 120 + energy**2 * 100).astype(np.uint8)
    a_col = (np.clip(energy * 1.6, 0.0, 1.0) * 255).astype(np.uint8)

    pixels[..., 0] = r_col
    pixels[..., 1] = g_col
    pixels[..., 2] = b_col
    pixels[..., 3] = a_col

    return Image.fromarray(pixels, "RGBA")

def generate_black_shard_texture(width=256, height=512):
    """
    Creates the dark obsidian blade / shard texture for high-contrast negative space.
    """
    pixels = np.zeros((height, width, 4), dtype=np.uint8)
    y_coords, x_coords = np.mgrid[0:height, 0:width]
    ny = y_coords / height
    nx = np.abs((x_coords / width) * 2.0 - 1.0)

    max_w = np.where(ny < 0.22, 0.06 + 0.94 * (ny / 0.22), 1.0 - ((ny - 0.22) / 0.78))
    max_w = np.maximum(max_w, 0.001)

    norm_dist = nx / max_w
    mask = (norm_dist <= 1.0).astype(np.float32)

    pixels[..., 0] = (mask * 3).astype(np.uint8)
    pixels[..., 1] = (mask * 8).astype(np.uint8)
    pixels[..., 2] = (mask * 6).astype(np.uint8)
    pixels[..., 3] = (mask * 250).astype(np.uint8)

    return Image.fromarray(pixels, "RGBA")

# ---------- GLB Builder Class ----------
class GLBSceneBuilder:
    def __init__(self):
        self.gltf = GLTF2()
        self.gltf.scene = 0
        self.gltf.scenes = [Scene(nodes=[])]
        self.gltf.nodes = []
        self.gltf.meshes = []
        self.gltf.materials = []
        self.gltf.textures = []
        self.gltf.images = []
        self.gltf.samplers = [Sampler(magFilter=9729, minFilter=9987, wrapS=10497, wrapT=10497)]
        self.gltf.accessors = []
        self.gltf.bufferViews = []
        self.gltf.buffers = [Buffer(byteLength=0)]
        self.gltf.animations = []
        self.bin_data = bytearray()

    def add_buffer_view(self, data_bytes, target=None):
        remainder = len(self.bin_data) % 4
        if remainder != 0:
            self.bin_data.extend(b'\x00' * (4 - remainder))

        offset = len(self.bin_data)
        length = len(data_bytes)
        self.bin_data.extend(data_bytes)

        bv_idx = len(self.gltf.bufferViews)
        bv = BufferView(buffer=0, byteOffset=offset, byteLength=length, target=target)
        self.gltf.bufferViews.append(bv)
        return bv_idx

    def add_accessor(self, buffer_view_idx, component_type, count, type_str, min_val=None, max_val=None):
        acc_idx = len(self.gltf.accessors)
        acc = Accessor(
            bufferView=buffer_view_idx,
            byteOffset=0,
            componentType=component_type,
            count=count,
            type=type_str,
            min=min_val,
            max=max_val
        )
        self.gltf.accessors.append(acc)
        return acc_idx

    def add_image_texture(self, pil_image):
        import io
        buf = io.BytesIO()
        pil_image.save(buf, format="PNG")
        png_bytes = buf.getvalue()

        bv_idx = self.add_buffer_view(png_bytes)
        img_idx = len(self.gltf.images)
        self.gltf.images.append(GltfImage(bufferView=bv_idx, mimeType="image/png"))

        tex_idx = len(self.gltf.textures)
        self.gltf.textures.append(Texture(sampler=0, source=img_idx))
        return tex_idx

    def add_material(self, name, base_color_tex=None, base_color_factor=None, emissive_factor=None, emissive_tex=None, double_sided=True, alpha_mode="BLEND"):
        pbr = PbrMetallicRoughness(
            metallicFactor=0.0,
            roughnessFactor=0.85
        )
        if base_color_tex is not None:
            pbr.baseColorTexture = {"index": base_color_tex}
        if base_color_factor is not None:
            pbr.baseColorFactor = base_color_factor
        else:
            pbr.baseColorFactor = [1.0, 1.0, 1.0, 1.0]

        mat = Material(
            name=name,
            pbrMetallicRoughness=pbr,
            doubleSided=double_sided,
            alphaMode=alpha_mode
        )
        if emissive_factor is not None:
            mat.emissiveFactor = emissive_factor
        if emissive_tex is not None:
            mat.emissiveTexture = {"index": emissive_tex}

        mat_idx = len(self.gltf.materials)
        self.gltf.materials.append(mat)
        return mat_idx

    def build_mesh(self, name, positions, normals, uvs, indices, material_idx):
        pos_np = np.array(positions, dtype=np.float32)
        norm_np = np.array(normals, dtype=np.float32)
        uv_np = np.array(uvs, dtype=np.float32)
        idx_np = np.array(indices, dtype=np.uint32)

        min_pos = pos_np.min(axis=0).tolist()
        max_pos = pos_np.max(axis=0).tolist()

        pos_bv = self.add_buffer_view(pos_np.tobytes(), target=ARRAY_BUFFER)
        pos_acc = self.add_accessor(pos_bv, FLOAT, len(pos_np), VEC3, min_val=min_pos, max_val=max_pos)

        norm_bv = self.add_buffer_view(norm_np.tobytes(), target=ARRAY_BUFFER)
        norm_acc = self.add_accessor(norm_bv, FLOAT, len(norm_np), VEC3)

        uv_bv = self.add_buffer_view(uv_np.tobytes(), target=ARRAY_BUFFER)
        uv_acc = self.add_accessor(uv_bv, FLOAT, len(uv_np), VEC2)

        idx_bv = self.add_buffer_view(idx_np.tobytes(), target=ELEMENT_ARRAY_BUFFER)
        idx_acc = self.add_accessor(idx_bv, UNSIGNED_INT, len(idx_np), SCALAR)

        prim = Primitive(
            attributes={
                "POSITION": pos_acc,
                "NORMAL": norm_acc,
                "TEXCOORD_0": uv_acc
            },
            indices=idx_acc,
            material=material_idx
        )

        mesh_idx = len(self.gltf.meshes)
        self.gltf.meshes.append(Mesh(name=name, primitives=[prim]))
        return mesh_idx

    def add_node(self, name, mesh_idx=None, translation=None, rotation=None, scale=None, children=None):
        node_idx = len(self.gltf.nodes)
        node = Node(name=name)
        if mesh_idx is not None:
            node.mesh = mesh_idx
        if translation is not None:
            node.translation = translation
        if rotation is not None:
            node.rotation = rotation
        if scale is not None:
            node.scale = scale
        if children is not None:
            node.children = children

        self.gltf.nodes.append(node)
        return node_idx

    def add_animation(self, name, node_samplers):
        """
        node_samplers: list of dicts:
        {
           'node_id': node_idx,
           'path': 'translation' | 'rotation' | 'scale',
           'times': [float, ...],
           'values': [ [x,y,z] or [x,y,z,w], ... ],
           'interpolation': 'LINEAR'
        }
        """
        channels = []
        samplers = []

        for item in node_samplers:
            times = np.array(item['times'], dtype=np.float32)
            values = np.array(item['values'], dtype=np.float32)

            t_bv = self.add_buffer_view(times.tobytes())
            t_acc = self.add_accessor(t_bv, FLOAT, len(times), SCALAR, min_val=[float(times.min())], max_val=[float(times.max())])

            val_type = VEC4 if item['path'] == 'rotation' else VEC3
            v_bv = self.add_buffer_view(values.tobytes())
            v_acc = self.add_accessor(v_bv, FLOAT, len(values), val_type)

            sampler_idx = len(samplers)
            samplers.append(AnimationSampler(
                input=t_acc,
                output=v_acc,
                interpolation=item.get('interpolation', 'LINEAR')
            ))

            channels.append(AnimationChannel(
                sampler=sampler_idx,
                target=AnimationChannelTarget(
                    node=item['node_id'],
                    path=item['path']
                )
            ))

        anim = Animation(name=name, channels=channels, samplers=samplers)
        self.gltf.animations.append(anim)

    def save(self, filepath):
        self.gltf.buffers[0].byteLength = len(self.bin_data)
        rem = len(self.bin_data) % 4
        if rem != 0:
            self.bin_data.extend(b'\x00' * (4 - rem))
            self.gltf.buffers[0].byteLength = len(self.bin_data)

        self.gltf.set_binary_blob(bytes(self.bin_data))
        self.gltf.save(filepath)
        size_kb = os.path.getsize(filepath) / 1024
        print(f"Exported Animated GLB: {filepath} ({size_kb:.1f} KB)")

# ---------- Geometry Generators ----------
def create_cross_quad_ribbon(curve_points, width_fn, seg_count=120):
    """
    Creates an omnidirectional 3D ribbon composed of 2 orthogonal intersecting planes (cross-quad)
    along the 3D curve so it looks stellar from ANY viewing angle in 3D Viewer / Blender.
    """
    pts = []
    # Resample curve points uniformly
    t_vals = np.linspace(0, 1, seg_count + 1)
    curve_pts = np.array(curve_points)
    
    # Simple Catmull-Rom or cubic spline interpolation
    from scipy.interpolate import interp1d
    orig_t = np.linspace(0, 1, len(curve_points))
    interp_fn = interp1d(orig_t, curve_pts, axis=0, kind='cubic')
    sampled_pts = interp_fn(t_vals)

    positions = []
    normals = []
    uvs = []
    indices = []

    # Two cross planes at angles 0 rad and pi/2 rad
    angles = [0.0, math.pi / 2.0]

    for plane_idx, angle in enumerate(angles):
        base_v = len(positions)
        for i, t in enumerate(t_vals):
            p = sampled_pts[i]
            # Tangent
            if i < seg_count:
                tan = sampled_pts[i + 1] - p
            else:
                tan = p - sampled_pts[i - 1]
            tan_len = np.linalg.norm(tan)
            if tan_len > 1e-6:
                tan /= tan_len
            else:
                tan = np.array([0, 1, 0])

            # Normal and binormal
            arbitrary = np.array([math.cos(angle), 0.0, math.sin(angle)])
            side = np.cross(tan, arbitrary)
            side_len = np.linalg.norm(side)
            if side_len > 1e-6:
                side /= side_len
            else:
                side = np.array([1, 0, 0])
            norm = np.cross(side, tan)
            norm /= np.linalg.norm(norm)

            w = width_fn(t) * 0.5
            p_left = p - side * w
            p_right = p + side * w

            positions.append(p_left.tolist())
            positions.append(p_right.tolist())
            normals.append(norm.tolist())
            normals.append(norm.tolist())
            uvs.append([0.0, float(t)])
            uvs.append([1.0, float(t)])

            if i < seg_count:
                v0 = base_v + i * 2
                v1 = v0 + 1
                v2 = v0 + 2
                v3 = v0 + 3
                # Two sided triangles
                indices.extend([v0, v1, v2, v1, v3, v2])
                indices.extend([v0, v2, v1, v1, v2, v3])

    return positions, normals, uvs, indices

def create_spear_quad(length=2.0, width=0.15):
    """
    Creates a diamond spear mesh with cross-plane (4 vertices per plane, 2 orthogonal planes).
    """
    positions = []
    normals = []
    uvs = []
    indices = []

    angles = [0.0, math.pi / 2.0]
    for angle in angles:
        base_idx = len(positions)
        hw = width * 0.5
        c = math.cos(angle)
        s = math.sin(angle)

        # 0: base, 1: left shoulder, 2: right shoulder, 3: tip
        y_shoulder = length * 0.22
        p0 = [0.0, 0.0, 0.0]
        p1 = [-hw * c, y_shoulder, -hw * s]
        p2 = [hw * c, y_shoulder, hw * s]
        p3 = [0.0, length, 0.0]

        norm = [-s, 0.0, c]

        positions.extend([p0, p1, p2, p3])
        normals.extend([norm, norm, norm, norm])
        uvs.extend([
            [0.5, 0.0],
            [0.0, 0.22],
            [1.0, 0.22],
            [0.5, 1.0]
        ])

        # Faces front & back
        indices.extend([base_idx + 0, base_idx + 2, base_idx + 1])
        indices.extend([base_idx + 1, base_idx + 2, base_idx + 3])
        indices.extend([base_idx + 0, base_idx + 1, base_idx + 2])
        indices.extend([base_idx + 1, base_idx + 3, base_idx + 2])

    return positions, normals, uvs, indices

def create_cupped_vortex_ring(inner_r=0.70, outer_r=2.68, theta_segs=96, rad_segs=24):
    """
    3D parabolic dish / cupped vortex ring.
    """
    positions = []
    normals = []
    uvs = []
    indices = []

    for r_idx in range(rad_segs + 1):
        tr = r_idx / rad_segs
        radius = inner_r + tr * (outer_r - inner_r)
        # Parabolic cup
        dish_y = 0.02 + 0.30 * (tr ** 2.15)

        for th_idx in range(theta_segs + 1):
            theta = (th_idx / theta_segs) * 2.0 * math.pi
            x = radius * math.cos(theta)
            z = radius * math.sin(theta)

            positions.append([x, dish_y, z])
            normals.append([0.0, 1.0, 0.0])
            u = (x / (outer_r * 2.0)) + 0.5
            v = (z / (outer_r * 2.0)) + 0.5
            uvs.append([u, v])

    for r_idx in range(rad_segs):
        for th_idx in range(theta_segs):
            v0 = r_idx * (theta_segs + 1) + th_idx
            v1 = v0 + 1
            v2 = (r_idx + 1) * (theta_segs + 1) + th_idx
            v3 = v2 + 1
            indices.extend([v0, v1, v2, v1, v3, v2])
            indices.extend([v0, v2, v1, v1, v2, v3])

    return positions, normals, uvs, indices

def create_jagged_arc_mesh(p_start, p_end, width=0.03, jag_amp=0.35, octaves=4, seed=123):
    rng = np.random.RandomState(seed)
    pts = [np.array(p_start), np.array(p_end)]
    amp = jag_amp
    for _ in range(octaves):
        new_pts = [pts[0]]
        for i in range(len(pts) - 1):
            a = pts[i]
            b = pts[i + 1]
            mid = (a + b) * 0.5
            jitter = (rng.rand(3) - 0.5) * amp
            jitter[1] *= 0.8
            mid += jitter
            new_pts.extend([mid, b])
        pts = new_pts
        amp *= 0.55

    # Cross quad ribbon along pts
    seg_count = len(pts) - 1
    positions = []
    normals = []
    uvs = []
    indices = []

    for plane_angle in [0.0, math.pi / 2.0]:
        base_v = len(positions)
        for i, p in enumerate(pts):
            t = i / seg_count
            if i < seg_count:
                tan = pts[i + 1] - p
            else:
                tan = p - pts[i - 1]
            tan_len = np.linalg.norm(tan)
            if tan_len > 1e-6:
                tan /= tan_len
            else:
                tan = np.array([0, 1, 0])

            arbitrary = np.array([math.cos(plane_angle), 0.0, math.sin(plane_angle)])
            side = np.cross(tan, arbitrary)
            side_len = np.linalg.norm(side)
            if side_len > 1e-6:
                side /= side_len
            else:
                side = np.array([1, 0, 0])

            norm = np.cross(side, tan)
            hw = width * 0.5 * (1.0 - 0.5 * t)  # Slight taper
            p_l = p - side * hw
            p_r = p + side * hw

            positions.extend([p_l.tolist(), p_r.tolist()])
            normals.extend([norm.tolist(), norm.tolist()])
            uvs.extend([[0.0, t], [1.0, t]])

            if i < seg_count:
                v0 = base_v + i * 2
                v1 = v0 + 1
                v2 = v0 + 2
                v3 = v0 + 3
                indices.extend([v0, v1, v2, v1, v3, v2])
                indices.extend([v0, v2, v1, v1, v2, v3])

    return positions, normals, uvs, indices

def create_ground_slate(size=14.0):
    hw = size * 0.5
    positions = [
        [-hw, -0.01, -hw],
        [ hw, -0.01, -hw],
        [ hw, -0.01,  hw],
        [-hw, -0.01,  hw]
    ]
    normals = [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]]
    uvs = [[0, 0], [1, 0], [1, 1], [0, 1]]
    indices = [0, 2, 1, 0, 3, 2]
    return positions, normals, uvs, indices

# ---------- MAIN EXPORT PIPELINE ----------
def main():
    print("Beginning GLB VFX Export...")
    builder = GLBSceneBuilder()

    # 1. Textures
    tex_bolt_img = generate_bolt_texture()
    tex_spear_img = generate_spear_texture()
    tex_ring_img = generate_ring_texture()
    tex_shard_img = generate_black_shard_texture()

    tex_bolt = builder.add_image_texture(tex_bolt_img)
    tex_spear = builder.add_image_texture(tex_spear_img)
    tex_ring = builder.add_image_texture(tex_ring_img)
    tex_shard = builder.add_image_texture(tex_shard_img)

    # 2. Materials
    # Main Bolt: glowing neon emerald emissive
    mat_bolt = builder.add_material(
        name="Mat_Emerald_MainBolt",
        base_color_tex=tex_bolt,
        emissive_factor=[1.2, 2.0, 1.4],
        emissive_tex=tex_bolt,
        alpha_mode="BLEND"
    )

    # Bright Spears: high-clarity cel-shaded mint + emerald
    mat_spear = builder.add_material(
        name="Mat_Emerald_Spears",
        base_color_tex=tex_spear,
        emissive_factor=[1.0, 1.8, 1.2],
        emissive_tex=tex_spear,
        alpha_mode="BLEND"
    )

    # Black Shards: obsidian contrast blades
    mat_black = builder.add_material(
        name="Mat_Black_Shards",
        base_color_tex=tex_shard,
        base_color_factor=[0.01, 0.02, 0.01, 1.0],
        emissive_factor=[0.0, 0.0, 0.0],
        alpha_mode="BLEND"
    )

    # Vortex Ring: glowing layered swirling ring
    mat_ring = builder.add_material(
        name="Mat_Emerald_VortexRing",
        base_color_tex=tex_ring,
        emissive_factor=[0.8, 1.6, 0.9],
        emissive_tex=tex_ring,
        alpha_mode="BLEND"
    )

    # Arcs & Filaments
    mat_arc = builder.add_material(
        name="Mat_Emerald_Arcs",
        base_color_factor=[0.2, 1.0, 0.5, 0.95],
        emissive_factor=[0.8, 1.9, 1.0],
        alpha_mode="BLEND"
    )

    # Dark Ground Pedestal
    mat_ground = builder.add_material(
        name="Mat_Ground_Slate",
        base_color_factor=[0.015, 0.02, 0.025, 1.0],
        emissive_factor=[0.0, 0.02, 0.01],
        alpha_mode="OPAQUE"
    )

    # Animation Setup: Duration 0.72s (sampled at 60 fps -> 44 frames)
    duration = 0.72
    fps = 60
    total_frames = int(duration * fps)
    time_keys = [f / fps for f in range(total_frames + 1)]
    progress_keys = [t / duration for t in time_keys]

    anim_samplers = []
    root_children = []

    # --- Element 0: Ground ---
    g_pos, g_norm, g_uv, g_idx = create_ground_slate(12.0)
    g_mesh = builder.build_mesh("GroundSlate", g_pos, g_norm, g_uv, g_idx, mat_ground)
    g_node = builder.add_node("GroundSlateNode", mesh_idx=g_mesh)
    root_children.append(g_node)

    # --- Element 1: S-Curve Lightning Bolt ---
    bolt_spline = [
        [ 0.00, 0.06,  0.00],
        [ 0.22, 0.82,  0.03],
        [ 0.08, 1.48, -0.02],
        [ 0.56, 2.36,  0.04],  # S-crescent belly
        [ 0.14, 3.35,  0.00],
        [-0.26, 4.38, -0.03],  # upper S-knee
        [-0.02, 5.25,  0.02],
        [-0.34, 6.55,  0.00],
        [-0.16, 8.00,  0.00],
    ]

    def bolt_width_profile(v):
        pinch = np.clip(v / 0.05, 0, 1)
        bellyR = math.exp(-((v - 0.29) / 0.085)**2) * 0.32
        bellyL = math.exp(-((v - 0.54) / 0.10)**2) * 0.28
        neck = 1.0 - 0.32 * math.exp(-((v - 0.42) / 0.05)**2)
        base = (0.07 + 0.08 * pinch + bellyR + bellyL) * neck
        kink = 1.0 + 0.15 * math.sin(v * 34.0)
        return base * kink * (1.0 - 0.18 * (max(v, 0.0)**2))

    b_pos, b_norm, b_uv, b_idx = create_cross_quad_ribbon(bolt_spline, bolt_width_profile, seg_count=100)
    b_mesh = builder.build_mesh("MainBoltMesh", b_pos, b_norm, b_uv, b_idx, mat_bolt)
    b_node = builder.add_node("MainBoltNode", mesh_idx=b_mesh)
    root_children.append(b_node)

    # Animate Bolt scale (strike impact & pulse)
    bolt_scales = []
    for p in progress_keys:
        strike_in = np.clip(p / 0.05, 0.0, 1.0)
        re_strike = 1.0 + 0.25 * math.exp(-((p - 0.38) / 0.05)**2)
        fade_out = 1.0 - np.clip((p - 0.28) / (0.75 - 0.28), 0.0, 1.0)
        alpha = strike_in * fade_out * re_strike
        sy = np.clip(p / 0.04, 0.01, 1.0)  # Strike comes down instantly
        sx = max(alpha, 0.001)
        sz = max(alpha, 0.001)
        bolt_scales.append([sx, sy, sz])

    anim_samplers.append({
        'node_id': b_node,
        'path': 'scale',
        'times': time_keys,
        'values': bolt_scales
    })

    # --- Element 2: 3D Cupped Vortex Ring ---
    r_pos, r_norm, r_uv, r_idx = create_cupped_vortex_ring(inner_r=0.70, outer_r=2.68, theta_segs=80, rad_segs=20)
    r_mesh = builder.build_mesh("VortexRingMesh", r_pos, r_norm, r_uv, r_idx, mat_ring)
    r_node = builder.add_node("VortexRingNode", mesh_idx=r_mesh)
    root_children.append(r_node)

    ring_scales = []
    ring_rotations = []
    for p in progress_keys:
        strike_in = np.clip(p / 0.06, 0.0, 1.0)
        fade_out = 1.0 - np.clip((p - 0.28) / (0.96 - 0.28), 0.0, 1.0)
        expand = 0.35 + 0.65 * (min(p / 0.16, 1.0)**0.45) + np.clip((p - 0.16) / 0.84, 0.0, 1.0) * 0.35
        alpha = max(strike_in * fade_out, 0.001)
        sx = expand * alpha
        sz = expand * alpha
        sy = alpha
        ring_scales.append([sx, sy, sz])

        # Rotation around Y axis
        angle = p * 1.5
        qy = math.sin(angle * 0.5)
        qw = math.cos(angle * 0.5)
        ring_rotations.append([0.0, qy, 0.0, qw])

    anim_samplers.append({
        'node_id': r_node,
        'path': 'scale',
        'times': time_keys,
        'values': ring_scales
    })
    anim_samplers.append({
        'node_id': r_node,
        'path': 'rotation',
        'times': time_keys,
        'values': ring_rotations
    })

    # --- Element 3: Hero Bright Spears & Shattered Shards ---
    hero_specs = [
        (-18, 22, 2.55, 0.14, 0.22),
        (  1,  6, 1.95, 0.15, 0.20),
        ( 11,  5, 1.75, 0.13, 0.24),
        (127,  2, 2.30, 0.15, 0.22),
        (179,  5, 2.05, 0.16, 0.18),
        (202, 14, 2.15, 0.13, 0.22),
        (228, 38, 2.15, 0.13, 0.22),
        ( 28,  7, 1.45, 0.12, 0.26),
        ( 74,  6, 1.25, 0.11, 0.24),
        (148,  8, 1.55, 0.12, 0.22),
        (318, 28, 1.55, 0.11, 0.24),
    ]

    for i, (az_deg, el_deg, length, width, r_off) in enumerate(hero_specs):
        az = math.radians(az_deg)
        el = math.radians(el_deg)
        dir_v = np.array([math.cos(az) * math.cos(el), math.sin(el), math.sin(az) * math.cos(el)])
        dir_v /= np.linalg.norm(dir_v)

        origin = np.array([dir_v[0] * r_off, 0.07 + dir_v[1] * r_off * 0.65, dir_v[2] * r_off])

        s_pos, s_norm, s_uv, s_idx = create_spear_quad(length=length, width=width)
        s_mesh = builder.build_mesh(f"BrightSpear_{i}", s_pos, s_norm, s_uv, s_idx, mat_spear)

        # Orientation: align +Y with dir_v
        up = np.array([0, 1, 0])
        axis = np.cross(up, dir_v)
        axis_len = np.linalg.norm(axis)
        if axis_len > 1e-6:
            axis /= axis_len
            angle = math.acos(np.clip(np.dot(up, dir_v), -1.0, 1.0))
            half_a = angle * 0.5
            s = math.sin(half_a)
            rot = [axis[0] * s, axis[1] * s, axis[2] * s, math.cos(half_a)]
        else:
            rot = [0.0, 0.0, 0.0, 1.0]

        s_node = builder.add_node(f"BrightSpearNode_{i}", mesh_idx=s_mesh, translation=origin.tolist(), rotation=rot)
        root_children.append(s_node)

        # Animate extension
        spear_scales = []
        for p in progress_keys:
            ext = np.clip(p / 0.12, 0.01, 1.0) * 1.05 - np.clip((p - 0.28) / (0.82 - 0.28), 0.0, 1.0) * 0.70
            ext = max(ext, 0.001)
            alpha = np.clip(p / 0.05, 0.01, 1.0) * (1.0 - np.clip((p - 0.32) / (0.85 - 0.32), 0.0, 1.0))
            alpha = max(alpha, 0.001)
            spear_scales.append([alpha, ext, alpha])

        anim_samplers.append({
            'node_id': s_node,
            'path': 'scale',
            'times': time_keys,
            'values': spear_scales
        })

    # --- Element 4: Dark Contrast Shards ---
    dark_specs = [
        (-56, 62, 2.35, 0.15, 0.12),
        (-35, 42, 1.55, 0.10, 0.16),
        (  2,  4, 2.45, 0.11, 0.22),
        ( 54,  2, 2.55, 0.16, 0.18),
        ( 67,  4, 1.85, 0.08, 0.20),
        (156,  5, 1.55, 0.13, 0.18),
        (176,  7, 1.65, 0.12, 0.18),
        (214, 24, 1.60, 0.11, 0.18),
        (244, 54, 1.80, 0.12, 0.15),
    ]

    for i, (az_deg, el_deg, length, width, r_off) in enumerate(dark_specs):
        az = math.radians(az_deg)
        el = math.radians(el_deg)
        dir_v = np.array([math.cos(az) * math.cos(el), math.sin(el), math.sin(az) * math.cos(el)])
        dir_v /= np.linalg.norm(dir_v)
        origin = np.array([dir_v[0] * r_off, 0.07 + dir_v[1] * r_off * 0.65, dir_v[2] * r_off])

        sh_pos, sh_norm, sh_uv, sh_idx = create_spear_quad(length=length, width=width)
        sh_mesh = builder.build_mesh(f"DarkShard_{i}", sh_pos, sh_norm, sh_uv, sh_idx, mat_black)

        up = np.array([0, 1, 0])
        axis = np.cross(up, dir_v)
        axis_len = np.linalg.norm(axis)
        if axis_len > 1e-6:
            axis /= axis_len
            angle = math.acos(np.clip(np.dot(up, dir_v), -1.0, 1.0))
            half_a = angle * 0.5
            s = math.sin(half_a)
            rot = [axis[0] * s, axis[1] * s, axis[2] * s, math.cos(half_a)]
        else:
            rot = [0.0, 0.0, 0.0, 1.0]

        sh_node = builder.add_node(f"DarkShardNode_{i}", mesh_idx=sh_mesh, translation=origin.tolist(), rotation=rot)
        root_children.append(sh_node)

        shard_scales = []
        for p in progress_keys:
            ext = np.clip(p / 0.12, 0.01, 1.0) * 1.05 - np.clip((p - 0.28) / (0.82 - 0.28), 0.0, 1.0) * 0.70
            ext = max(ext, 0.001)
            alpha = np.clip(p / 0.05, 0.01, 1.0) * (1.0 - np.clip((p - 0.32) / (0.85 - 0.32), 0.0, 1.0))
            alpha = max(alpha, 0.001)
            shard_scales.append([alpha, ext, alpha])

        anim_samplers.append({
            'node_id': sh_node,
            'path': 'scale',
            'times': time_keys,
            'values': shard_scales
        })

    # --- Element 5: Crinkled Radial Lightning Arcs & Vertical Veins ---
    arc_specs = [
        ([ 0.04, 0.15, 0.02], [ 0.12, 4.90, 0.02], 0.28, 0.024),
        ([-0.04, 0.85, 0.01], [ 0.22, 6.80, 0.00], 0.34, 0.020),
        ([ 0.14, 2.20,-0.02], [-0.18, 6.40, 0.02], 0.30, 0.018),
        ([-0.14, 0.18,  0.00], [-2.55, 2.35, -0.30], 0.48, 0.028),
        ([-0.18, 0.14,  0.08], [-2.75, 0.95,  0.30], 0.42, 0.024),
        ([ 0.14, 0.18,  0.00], [ 2.60, 1.95, -0.25], 0.46, 0.028),
        ([ 0.18, 0.14,  0.10], [ 2.25, 0.95,  0.50], 0.38, 0.022),
    ]

    for i, (p_start, p_end, jag, w) in enumerate(arc_specs):
        a_pos, a_norm, a_uv, a_idx = create_jagged_arc_mesh(p_start, p_end, width=w, jag_amp=jag, seed=1000 + i)
        a_mesh = builder.build_mesh(f"LightningArc_{i}", a_pos, a_norm, a_uv, a_idx, mat_arc)
        a_node = builder.add_node(f"LightningArcNode_{i}", mesh_idx=a_mesh)
        root_children.append(a_node)

        arc_scales = []
        for p in progress_keys:
            strike_in = np.clip(p / 0.05, 0.01, 1.0)
            fade = 1.0 - np.clip((p - 0.26) / (0.76 - 0.26), 0.0, 1.0)
            alpha = max(strike_in * fade, 0.001)
            # Add electric vibration
            jitter = 1.0 + 0.12 * math.sin(p * 50.0 + i)
            arc_scales.append([alpha * jitter, alpha, alpha * jitter])

        anim_samplers.append({
            'node_id': a_node,
            'path': 'scale',
            'times': time_keys,
            'values': arc_scales
        })

    # Root Node
    root_node_idx = builder.add_node("EmeraldLightningRoot", children=root_children)
    builder.gltf.scenes[0].nodes.append(root_node_idx)

    # Attach Animation
    builder.add_animation("EmeraldLightningStrike", anim_samplers)

    # Save GLB
    builder.save(GLB_PATH)

if __name__ == "__main__":
    main()
