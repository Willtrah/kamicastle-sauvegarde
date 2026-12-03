"""
Yuji Itadori's Black Flash (Kokusen / 黒閃) - 3D Animated GLB Generator.
Constructs full volumetric 3D scene matching anime Jujutsu Kaisen visual hallmarks:
- Multiple violent jagged black-crimson lightning bolts converging on the fist impact point
- Spatial distortion shockwave rings expanding outwards
- Incandescent blood-red & obsidian void blades piercing the air
- Fine high-voltage cursed energy filaments buzzing around the strike
- 120 FPS high-speed kinetic punch impact timing (0.000001s distortion snap + delayed violent shockwave)
"""
import os
import math
import numpy as np

import pygltflib
from pygltflib import (
    GLTF2, Scene, Node, Mesh, Primitive, Buffer, BufferView, Accessor,
    Material, PbrMetallicRoughness, Animation, AnimationChannel,
    AnimationChannelTarget, AnimationSampler, Image as GltfImage,
    Texture, Sampler,
    ARRAY_BUFFER, ELEMENT_ARRAY_BUFFER, FLOAT, UNSIGNED_INT,
    VEC2, VEC3, VEC4, SCALAR
)

DIR = r"C:\Users\jawad\Documents\gemini\yuji-black-flash-vfx"
GLB_PATH = os.path.join(DIR, "yuji_black_flash_vfx.glb")

class GLBBuilder:
    def __init__(self):
        self.gltf = GLTF2()
        self.gltf.scene = 0
        self.gltf.scenes = [Scene(name="BlackFlashScene", nodes=[])]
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
        rem = len(self.bin_data) % 4
        if rem != 0:
            self.bin_data.extend(b'\x00' * (4 - rem))
        offset = len(self.bin_data)
        length = len(data_bytes)
        self.bin_data.extend(data_bytes)
        bv_idx = len(self.gltf.bufferViews)
        bv = BufferView(buffer=0, byteOffset=offset, byteLength=length, target=target)
        self.gltf.bufferViews.append(bv)
        return bv_idx

    def add_accessor(self, bv_idx, comp_type, count, type_str, min_val=None, max_val=None):
        acc_idx = len(self.gltf.accessors)
        acc = Accessor(
            bufferView=bv_idx,
            byteOffset=0,
            componentType=comp_type,
            count=count,
            type=type_str,
            min=min_val,
            max=max_val
        )
        self.gltf.accessors.append(acc)
        return acc_idx

    def add_image_texture(self, file_path):
        with open(file_path, "rb") as f:
            png_bytes = f.read()
        bv_idx = self.add_buffer_view(png_bytes)
        img_idx = len(self.gltf.images)
        self.gltf.images.append(GltfImage(bufferView=bv_idx, mimeType="image/png"))
        tex_idx = len(self.gltf.textures)
        self.gltf.textures.append(Texture(sampler=0, source=img_idx))
        return tex_idx

    def add_material(self, name, tex_idx=None, base_col=None, emissive_factor=None, alpha_mode="BLEND"):
        pbr = PbrMetallicRoughness(metallicFactor=0.1, roughnessFactor=0.4)
        if tex_idx is not None:
            pbr.baseColorTexture = {"index": tex_idx}
        if base_col is not None:
            pbr.baseColorFactor = base_col
        else:
            pbr.baseColorFactor = [1.0, 1.0, 1.0, 1.0]

        mat = Material(
            name=name,
            pbrMetallicRoughness=pbr,
            doubleSided=True,
            alphaMode=alpha_mode
        )
        if emissive_factor is not None:
            mat.emissiveFactor = emissive_factor
            if tex_idx is not None:
                mat.emissiveTexture = {"index": tex_idx}

        mat_idx = len(self.gltf.materials)
        self.gltf.materials.append(mat)
        return mat_idx

    def build_mesh(self, name, positions, normals, uvs, indices, mat_idx):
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
            attributes={"POSITION": pos_acc, "NORMAL": norm_acc, "TEXCOORD_0": uv_acc},
            indices=idx_acc,
            material=mat_idx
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

    def add_animation(self, name, samplers_data):
        channels = []
        samplers = []
        for item in samplers_data:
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
                target=AnimationChannelTarget(node=item['node_id'], path=item['path'])
            ))

        self.gltf.animations.append(Animation(name=name, channels=channels, samplers=samplers))

    def save(self, filepath):
        self.gltf.buffers[0].byteLength = len(self.bin_data)
        rem = len(self.bin_data) % 4
        if rem != 0:
            self.bin_data.extend(b'\x00' * (4 - rem))
            self.gltf.buffers[0].byteLength = len(self.bin_data)
        self.gltf.set_binary_blob(bytes(self.bin_data))
        self.gltf.save(filepath)
        print(f"Exported Yuji Black Flash GLB -> {filepath} ({os.path.getsize(filepath):,} bytes)")

# ---------- Geometry Builders ----------
def build_violent_lightning_bolt(control_pts, width_fn, seg_count=100):
    from scipy.interpolate import interp1d
    pts_arr = np.array(control_pts)
    t_orig = np.linspace(0, 1, len(pts_arr))
    interp = interp1d(t_orig, pts_arr, axis=0, kind='cubic')

    t_vals = np.linspace(0, 1, seg_count + 1)
    sampled = interp(t_vals)

    positions = []
    normals = []
    uvs = []
    indices = []

    # 3 Cross planes (0, 60, 120 deg) for 3D fullness
    angles = [0.0, math.pi / 3.0, 2.0 * math.pi / 3.0]
    for angle in angles:
        base_v = len(positions)
        for i, t in enumerate(t_vals):
            p = sampled[i]
            if i < seg_count:
                tangent = sampled[i + 1] - p
            else:
                tangent = p - sampled[i - 1]
            t_len = np.linalg.norm(tangent)
            tangent = tangent / t_len if t_len > 1e-6 else np.array([0, 1, 0])

            arbitrary = np.array([math.cos(angle), 0.0, math.sin(angle)])
            side = np.cross(tangent, arbitrary)
            s_len = np.linalg.norm(side)
            side = side / s_len if s_len > 1e-6 else np.array([1, 0, 0])
            norm = np.cross(side, tangent)
            norm /= np.linalg.norm(norm)

            hw = width_fn(t) * 0.5
            p_l = p - side * hw
            p_r = p + side * hw

            positions.extend([p_l.tolist(), p_r.tolist()])
            normals.extend([norm.tolist(), norm.tolist()])
            uvs.extend([[0.0, float(t)], [1.0, float(t)]])

            if i < seg_count:
                v0 = base_v + i * 2
                indices.extend([v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2])
                indices.extend([v0, v0 + 2, v0 + 1, v0 + 1, v0 + 2, v0 + 3])

    return positions, normals, uvs, indices

def build_cupped_distortion_ring(inner_r=0.6, outer_r=2.8, theta_segs=96, rad_segs=24):
    positions = []
    normals = []
    uvs = []
    indices = []

    for r_idx in range(rad_segs + 1):
        tr = r_idx / rad_segs
        radius = inner_r + tr * (outer_r - inner_r)
        # Parabolic cup elevation
        dish_y = 0.02 + 0.32 * (tr ** 2.2)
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

def build_3d_blade(length=2.2, width=0.18):
    positions = []
    normals = []
    uvs = []
    indices = []

    for angle in [0.0, math.pi / 2.0]:
        base_v = len(positions)
        hw = width * 0.5
        c = math.cos(angle)
        s = math.sin(angle)
        y_sh = length * 0.22

        p0 = [0.0, 0.0, 0.0]
        p1 = [-hw * c, y_sh, -hw * s]
        p2 = [hw * c, y_sh, hw * s]
        p3 = [0.0, length, 0.0]
        norm = [-s, 0.0, c]

        positions.extend([p0, p1, p2, p3])
        normals.extend([norm, norm, norm, norm])
        uvs.extend([[0.5, 0.0], [0.0, 0.22], [1.0, 0.22], [0.5, 1.0]])

        indices.extend([base_v + 0, base_v + 2, base_v + 1])
        indices.extend([base_v + 1, base_v + 2, base_v + 3])
        indices.extend([base_v + 0, base_v + 1, base_v + 2])
        indices.extend([base_v + 1, base_v + 3, base_v + 2])

    return positions, normals, uvs, indices

def build_cursed_lightning_arc(start, end, width=0.035, jag_amp=0.45, seed=123):
    rng = np.random.RandomState(seed)
    pts = [np.array(start), np.array(end)]
    amp = jag_amp
    for _ in range(4):
        new_pts = [pts[0]]
        for i in range(len(pts) - 1):
            mid = (pts[i] + pts[i + 1]) * 0.5
            jitter = (rng.rand(3) - 0.5) * amp
            jitter[1] *= 0.8
            mid += jitter
            new_pts.extend([mid, pts[i + 1]])
        pts = new_pts
        amp *= 0.55

    seg_count = len(pts) - 1
    positions = []
    normals = []
    uvs = []
    indices = []

    for plane_angle in [0.0, math.pi / 2.0]:
        base_v = len(positions)
        for i, p in enumerate(pts):
            t = i / seg_count
            tangent = pts[min(seg_count, i + 1)] - pts[max(0, i - 1)]
            t_len = np.linalg.norm(tangent)
            tangent = tangent / t_len if t_len > 1e-6 else np.array([0, 1, 0])

            arbitrary = np.array([math.cos(plane_angle), 0.0, math.sin(plane_angle)])
            side = np.cross(tangent, arbitrary)
            s_len = np.linalg.norm(side)
            side = side / s_len if s_len > 1e-6 else np.array([1, 0, 0])
            norm = np.cross(side, tangent)

            hw = width * 0.5 * (1.0 - 0.5 * t)
            p_l = p - side * hw
            p_r = p + side * hw

            positions.extend([p_l.tolist(), p_r.tolist()])
            normals.extend([norm.tolist(), norm.tolist()])
            uvs.extend([[0.0, t], [1.0, t]])

            if i < seg_count:
                v0 = base_v + i * 2
                indices.extend([v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2])
                indices.extend([v0, v0 + 2, v0 + 1, v0 + 1, v0 + 2, v0 + 3])

    return positions, normals, uvs, indices

# ---------- MAIN EXPORT PIPELINE ----------
def export_black_flash():
    print("Generating Yuji Itadori's Black Flash 3D VFX GLB (120 FPS)...")
    builder = GLBBuilder()

    # Textures
    tex_bolt_path = os.path.join(DIR, "textures_baked", "blackflash_bolt.png")
    tex_ring_path = os.path.join(DIR, "textures_baked", "blackflash_ring.png")
    tex_blade_path = os.path.join(DIR, "textures_baked", "blackflash_blade.png")
    tex_void_path = os.path.join(DIR, "textures_baked", "blackflash_void.png")

    tex_bolt = builder.add_image_texture(tex_bolt_path)
    tex_ring = builder.add_image_texture(tex_ring_path)
    tex_blade = builder.add_image_texture(tex_blade_path)
    tex_void = builder.add_image_texture(tex_void_path)

    # Materials
    # Main Black Flash Bolt: Void Black core + Incandescent Crimson Emission
    mat_bolt = builder.add_material(
        "Mat_BlackFlash_MainBolt",
        tex_idx=tex_bolt,
        emissive_factor=[2.8, 0.2, 0.4],  # Intense crimson bloom
        alpha_mode="BLEND"
    )

    # Distortion Shockwave Ring
    mat_ring = builder.add_material(
        "Mat_BlackFlash_ShockwaveRing",
        tex_idx=tex_ring,
        emissive_factor=[2.2, 0.15, 0.3],
        alpha_mode="BLEND"
    )

    # Crimson Impact Blades
    mat_blade = builder.add_material(
        "Mat_BlackFlash_CrimsonBlades",
        tex_idx=tex_blade,
        emissive_factor=[2.5, 0.2, 0.35],
        alpha_mode="BLEND"
    )

    # Obsidian Void Spikes (True spatial cut)
    mat_void = builder.add_material(
        "Mat_BlackFlash_VoidSpikes",
        tex_idx=tex_void,
        base_col=[0.005, 0.002, 0.003, 1.0],
        emissive_factor=[0.0, 0.0, 0.0],
        alpha_mode="BLEND"
    )

    # High Voltage Red-Black Arcs
    mat_arc = builder.add_material(
        "Mat_BlackFlash_CursedArcs",
        base_col=[1.0, 0.08, 0.15, 0.98],
        emissive_factor=[3.2, 0.3, 0.5],
        alpha_mode="BLEND"
    )

    # Dark Ground Pedestal
    mat_ground = builder.add_material(
        "Mat_DarkGround_Crater",
        base_col=[0.015, 0.008, 0.010, 1.0],
        emissive_factor=[0.02, 0.0, 0.005],
        alpha_mode="OPAQUE"
    )

    # 120 FPS Timeline Setup (0.75s duration -> 91 frames)
    # Jujutsu Kaisen timing: 
    # - t=0.0 to 0.02s: Cursed energy compression (instant spatial black snap)
    # - t=0.02s to 0.15s: Explosive Black Flash burst (peak frame)
    # - t=0.15s to 0.42s: Shockwave expansion & secondary jagged discharge
    # - t=0.42s to 0.75s: Dissipation into smoke/sparks
    fps = 120
    duration = 0.75
    total_frames = int(duration * fps)
    time_keys = [f / fps for f in range(total_frames + 1)]
    prog_keys = [t / duration for t in time_keys]

    anim_samplers = []
    root_children = []

    # 1. Ground Impact Pedestal
    hw = 8.0
    g_pos = [[-hw, -0.01, -hw], [hw, -0.01, -hw], [hw, -0.01, hw], [-hw, -0.01, hw]]
    g_norm = [[0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]]
    g_uv = [[0, 0], [1, 0], [1, 1], [0, 1]]
    g_idx = [0, 2, 1, 0, 3, 2]
    g_mesh = builder.build_mesh("GroundCrater", g_pos, g_norm, g_uv, g_idx, mat_ground)
    g_node = builder.add_node("GroundCraterNode", mesh_idx=g_mesh)
    root_children.append(g_node)

    # 2. Main Black Flash Lightning Bolts (Fist Impact Cluster)
    # Main central violent bolt
    bolt1_pts = [
        [ 0.00, 0.08,  0.00],
        [-0.18, 0.95,  0.05],
        [ 0.35, 1.85, -0.04],
        [ 0.72, 2.95,  0.08], # Sharp jagged deviation
        [ 0.22, 4.10, -0.02],
        [-0.45, 5.30,  0.06],
        [-0.12, 6.45, -0.03],
        [-0.30, 8.20,  0.00],
    ]

    def bolt_w(v):
        pinch = np.clip(v / 0.06, 0, 1)
        kink = 1.0 + 0.25 * math.sin(v * 42.0)
        thick = (0.09 + 0.12 * pinch + 0.28 * math.exp(-((v - 0.32) / 0.12)**2)) * kink
        return thick * (1.0 - 0.2 * (v**1.8))

    b1_pos, b1_norm, b1_uv, b1_idx = build_violent_lightning_bolt(bolt1_pts, bolt_w, seg_count=100)
    b1_mesh = builder.build_mesh("MainBlackBolt_1", b1_pos, b1_norm, b1_uv, b1_idx, mat_bolt)
    b1_node = builder.add_node("MainBlackBoltNode_1", mesh_idx=b1_mesh)
    root_children.append(b1_node)

    # Secondary twin angled black lightning bolt flanking the strike
    bolt2_pts = [
        [ 0.02, 0.10, -0.02],
        [ 0.45, 1.15,  0.22],
        [-0.30, 2.45,  0.35],
        [-0.65, 3.85,  0.15],
        [ 0.10, 5.20, -0.10],
        [ 0.55, 6.80, -0.25],
        [ 0.25, 7.90, -0.05],
    ]
    b2_pos, b2_norm, b2_uv, b2_idx = build_violent_lightning_bolt(bolt2_pts, lambda v: bolt_w(v) * 0.78, seg_count=90)
    b2_mesh = builder.build_mesh("SecondaryBlackBolt_2", b2_pos, b2_norm, b2_uv, b2_idx, mat_bolt)
    b2_node = builder.add_node("SecondaryBlackBoltNode_2", mesh_idx=b2_mesh)
    root_children.append(b2_node)

    # Animate Lightning (Extremely fast impact snap -> restrike -> fade)
    bolt1_scales = []
    bolt2_scales = []
    for p in prog_keys:
        # Snap in frame 0..0.04
        snap = np.clip(p / 0.04, 0.0, 1.0)
        # Violent restrike at p=0.34
        restrike = 1.0 + 0.35 * math.exp(-((p - 0.34) / 0.04)**2)
        fade = 1.0 - np.clip((p - 0.22) / (0.65 - 0.22), 0.0, 1.0)
        alpha = max(snap * fade * restrike, 0.001)
        sy = np.clip(p / 0.03, 0.01, 1.0)
        bolt1_scales.append([alpha, sy, alpha])
        bolt2_scales.append([alpha * 0.9, sy, alpha * 0.9])

    anim_samplers.append({'node_id': b1_node, 'path': 'scale', 'times': time_keys, 'values': bolt1_scales})
    anim_samplers.append({'node_id': b2_node, 'path': 'scale', 'times': time_keys, 'values': bolt2_scales})

    # 3. Spatial Distortion Shockwave Ring
    r_pos, r_norm, r_uv, r_idx = build_cupped_distortion_ring(inner_r=0.6, outer_r=2.8, theta_segs=96, rad_segs=24)
    r_mesh = builder.build_mesh("DistortionShockwaveMesh", r_pos, r_norm, r_uv, r_idx, mat_ring)
    r_node = builder.add_node("DistortionShockwaveNode", mesh_idx=r_mesh)
    root_children.append(r_node)

    ring_scales = []
    ring_rotations = []
    for p in prog_keys:
        snap = np.clip(p / 0.05, 0.0, 1.0)
        fade = 1.0 - np.clip((p - 0.26) / (0.95 - 0.26), 0.0, 1.0)
        # Explosive radial blast
        expand = 0.25 + 0.75 * (min(p / 0.18, 1.0)**0.4) + np.clip((p - 0.18) / 0.82, 0.0, 1.0) * 0.45
        alpha = max(snap * fade * 1.25, 0.001)
        ring_scales.append([expand * alpha, alpha, expand * alpha])

        angle = p * 2.2 # Fast kinetic swirl
        qy = math.sin(angle * 0.5)
        qw = math.cos(angle * 0.5)
        ring_rotations.append([0.0, qy, 0.0, qw])

    anim_samplers.append({'node_id': r_node, 'path': 'scale', 'times': time_keys, 'values': ring_scales})
    anim_samplers.append({'node_id': r_node, 'path': 'rotation', 'times': time_keys, 'values': ring_rotations})

    # 4. Crimson Impact Blades (Erupting radially from fist point)
    blade_specs = [
        (-25, 28, 2.75, 0.16, 0.20),
        (  5,  8, 2.20, 0.18, 0.22),
        ( 42, 18, 1.95, 0.15, 0.24),
        ( 88,  6, 2.35, 0.16, 0.18),
        (135,  4, 2.65, 0.17, 0.20),
        (182, 12, 2.40, 0.16, 0.18),
        (218, 32, 2.30, 0.15, 0.22),
        (265, 48, 2.50, 0.15, 0.20),
        (312, 16, 1.85, 0.14, 0.25),
        (340, 36, 2.10, 0.15, 0.22),
    ]

    for i, (az_deg, el_deg, length, width, r_off) in enumerate(blade_specs):
        az = math.radians(az_deg)
        el = math.radians(el_deg)
        dir_v = np.array([math.cos(az) * math.cos(el), math.sin(el), math.sin(az) * math.cos(el)])
        dir_v /= np.linalg.norm(dir_v)
        origin = np.array([dir_v[0] * r_off, 0.08 + dir_v[1] * r_off * 0.65, dir_v[2] * r_off])

        b_pos, b_norm, b_uv, b_idx = build_3d_blade(length=length, width=width)
        b_mesh = builder.build_mesh(f"CrimsonBladeMesh_{i}", b_pos, b_norm, b_uv, b_idx, mat_blade)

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

        b_node = builder.add_node(f"CrimsonBladeNode_{i}", mesh_idx=b_mesh, translation=origin.tolist(), rotation=rot)
        root_children.append(b_node)

        blade_scales = []
        for p in prog_keys:
            ext = np.clip(p / 0.10, 0.01, 1.0) * 1.10 - np.clip((p - 0.28) / (0.80 - 0.28), 0.0, 1.0) * 0.75
            ext = max(ext, 0.001)
            alpha = np.clip(p / 0.04, 0.01, 1.0) * (1.0 - np.clip((p - 0.30) / (0.85 - 0.30), 0.0, 1.0))
            alpha = max(alpha, 0.001)
            blade_scales.append([alpha, ext, alpha])

        anim_samplers.append({'node_id': b_node, 'path': 'scale', 'times': time_keys, 'values': blade_scales})

    # 5. Obsidian Void Spikes (Spatial Tears)
    void_specs = [
        (-60, 55, 2.45, 0.16, 0.14),
        (-10, 38, 1.85, 0.12, 0.18),
        ( 25,  5, 2.60, 0.13, 0.20),
        ( 65,  2, 2.75, 0.17, 0.16),
        (115,  8, 2.15, 0.14, 0.20),
        (160, 22, 1.95, 0.13, 0.18),
        (205, 14, 2.25, 0.15, 0.18),
        (248, 62, 2.10, 0.14, 0.15),
    ]

    for i, (az_deg, el_deg, length, width, r_off) in enumerate(void_specs):
        az = math.radians(az_deg)
        el = math.radians(el_deg)
        dir_v = np.array([math.cos(az) * math.cos(el), math.sin(el), math.sin(az) * math.cos(el)])
        dir_v /= np.linalg.norm(dir_v)
        origin = np.array([dir_v[0] * r_off, 0.08 + dir_v[1] * r_off * 0.65, dir_v[2] * r_off])

        v_pos, v_norm, v_uv, v_idx = build_3d_blade(length=length, width=width)
        v_mesh = builder.build_mesh(f"VoidSpikeMesh_{i}", v_pos, v_norm, v_uv, v_idx, mat_void)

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

        v_node = builder.add_node(f"VoidSpikeNode_{i}", mesh_idx=v_mesh, translation=origin.tolist(), rotation=rot)
        root_children.append(v_node)

        void_scales = []
        for p in prog_keys:
            ext = np.clip(p / 0.10, 0.01, 1.0) * 1.10 - np.clip((p - 0.28) / (0.80 - 0.28), 0.0, 1.0) * 0.75
            ext = max(ext, 0.001)
            alpha = np.clip(p / 0.04, 0.01, 1.0) * (1.0 - np.clip((p - 0.30) / (0.85 - 0.30), 0.0, 1.0))
            alpha = max(alpha, 0.001)
            void_scales.append([alpha, ext, alpha])

        anim_samplers.append({'node_id': v_node, 'path': 'scale', 'times': time_keys, 'values': void_scales})

    # 6. Violent Cursed Energy Filaments & Crackles
    arc_specs = [
        ([ 0.04, 0.12,  0.02], [ 0.25, 5.20, -0.05], 0.36, 0.028),
        ([-0.05, 0.90, -0.02], [ 0.35, 7.10,  0.05], 0.42, 0.024),
        ([ 0.12, 2.40,  0.04], [-0.28, 6.60, -0.03], 0.38, 0.022),
        ([-0.18, 0.20,  0.00], [-2.85, 2.65, -0.35], 0.55, 0.032),
        ([-0.22, 0.15,  0.10], [-2.95, 1.10,  0.35], 0.48, 0.026),
        ([ 0.18, 0.20,  0.00], [ 2.90, 2.15, -0.30], 0.52, 0.032),
        ([ 0.22, 0.15,  0.12], [ 2.55, 1.15,  0.55], 0.44, 0.026),
        ([ 0.08, 0.12,  0.22], [ 1.15, 0.30,  2.35], 0.40, 0.025),
    ]

    for i, (p_start, p_end, jag, w) in enumerate(arc_specs):
        a_pos, a_norm, a_uv, a_idx = build_cursed_lightning_arc(p_start, p_end, width=w, jag_amp=jag, seed=5000 + i)
        a_mesh = builder.build_mesh(f"CursedArcMesh_{i}", a_pos, a_norm, a_uv, a_idx, mat_arc)
        a_node = builder.add_node(f"CursedArcNode_{i}", mesh_idx=a_mesh)
        root_children.append(a_node)

        arc_scales = []
        for p in prog_keys:
            snap = np.clip(p / 0.04, 0.01, 1.0)
            fade = 1.0 - np.clip((p - 0.24) / (0.75 - 0.24), 0.0, 1.0)
            alpha = max(snap * fade, 0.001)
            # High frequency violent vibration
            jitter = 1.0 + 0.18 * math.sin(p * 70.0 + i * 2.0)
            arc_scales.append([alpha * jitter, alpha, alpha * jitter])

        anim_samplers.append({'node_id': a_node, 'path': 'scale', 'times': time_keys, 'values': arc_scales})

    # Root Node
    root_node_idx = builder.add_node("YujiBlackFlashRoot", children=root_children)
    builder.gltf.scenes[0].nodes.append(root_node_idx)

    # Attach Animation (120 FPS, 0.75s)
    builder.add_animation("BlackFlashStrike", anim_samplers)

    # Save
    builder.save(GLB_PATH)

if __name__ == "__main__":
    export_black_flash()
