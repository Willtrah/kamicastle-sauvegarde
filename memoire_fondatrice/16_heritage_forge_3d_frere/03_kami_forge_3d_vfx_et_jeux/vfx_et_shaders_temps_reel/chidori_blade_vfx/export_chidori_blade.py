"""
Chidori Blade VFX (Chidorigatana / 千鳥刀) - 3D Animated GLB Generator (120 FPS).
Visual Specifications:
- ONLY the Chidori Lightning VFX (NO blade mesh included, fits directly onto any katana/sword).
- Standard Katana blade spine path: ~95cm length, gentle curve (Sori), tip at apex.
- Layer 1: Dense enveloping plasma sheath (enveloppe de foudre) clinging to the edge and sides.
- Layer 2: Spiral electric currents wrapping along the blade from hilt/habaki to kissaki (tip).
- Layer 3: High-frequency violent jagged discharge arcs erupting off the cutting edge and tip.
- Layer 4: Micro lightning crackles and spark bursts buzzing around the blade.
- 120 FPS looping electrical frenzy animation.
- Blinding pure white core with hyper-saturated cyan/azure electric corona.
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

DIR = r"C:\Users\jawad\Documents\gemini\chidori-blade-vfx"
GLB_PATH = os.path.join(DIR, "chidori_blade_vfx.glb")

class GLBBuilder:
    def __init__(self):
        self.gltf = GLTF2()
        self.gltf.scene = 0
        self.gltf.scenes = [Scene(name="ChidoriBladeScene", nodes=[])]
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
        pbr = PbrMetallicRoughness(metallicFactor=0.0, roughnessFactor=0.2)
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
        size_kb = os.path.getsize(filepath) / 1024
        print(f"Exported Chidori Blade VFX GLB -> {filepath} ({size_kb:.1f} KB)")

# ---------- Blade Path & Mesh Construction ----------
def get_katana_blade_curve(length=1.10, sori=0.035, seg_count=80):
    """
    Standard Katana blade profile along +Y axis:
    Y from 0.0 (habaki/collar at hilt) to length (~1.10m).
    Gentle curvature (sori) in the +Z direction (cutting edge facing -Z).
    """
    t_vals = np.linspace(0, 1, seg_count + 1)
    pts = []
    for t in t_vals:
        y = t * length
        # Sori curvature: parabolic curve peaking toward upper-mid blade
        z_curve = sori * math.sin(t * math.pi * 0.95)
        pts.append(np.array([0.0, y, z_curve]))
    return pts

def build_blade_plasma_sheath(blade_pts, width_profile_fn, angle_offset=0.0):
    """
    Builds a 3D cross-plane plasma lightning sheath hugging the blade spine.
    """
    seg_count = len(blade_pts) - 1
    positions = []
    normals = []
    uvs = []
    indices = []

    # 3 Cross planes for 3D fullness around blade
    angles = [angle_offset + 0.0, angle_offset + math.pi / 3.0, angle_offset + 2.0 * math.pi / 3.0]
    for angle in angles:
        base_v = len(positions)
        for i, p in enumerate(blade_pts):
            t = i / seg_count
            if i < seg_count:
                tangent = blade_pts[i + 1] - p
            else:
                tangent = p - blade_pts[i - 1]
            t_len = np.linalg.norm(tangent)
            tangent = tangent / t_len if t_len > 1e-6 else np.array([0, 1, 0])

            arbitrary = np.array([math.cos(angle), 0.0, math.sin(angle)])
            side = np.cross(tangent, arbitrary)
            s_len = np.linalg.norm(side)
            side = side / s_len if s_len > 1e-6 else np.array([1, 0, 0])
            norm = np.cross(side, tangent)
            norm /= np.linalg.norm(norm)

            hw = width_profile_fn(t) * 0.5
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

def build_helical_chidori_stream(blade_pts, radius=0.045, turns=4.5, phase=0.0, width=0.024):
    """
    Builds a swirling electric lightning helix wrapping around the blade.
    """
    seg_count = len(blade_pts) - 1
    helix_pts = []
    for i, p in enumerate(blade_pts):
        t = i / seg_count
        theta = t * turns * 2.0 * math.pi + phase
        r = radius * (1.0 + 0.25 * math.sin(t * 18.0))
        # Spiral in XZ plane around blade spine p
        hx = p[0] + r * math.cos(theta)
        hy = p[1]
        hz = p[2] + r * math.sin(theta)
        helix_pts.append(np.array([hx, hy, hz]))

    positions = []
    normals = []
    uvs = []
    indices = []

    for plane_a in [0.0, math.pi / 2.0]:
        base_v = len(positions)
        for i, p in enumerate(helix_pts):
            t = i / seg_count
            if i < seg_count:
                tan = helix_pts[i + 1] - p
            else:
                tan = p - helix_pts[i - 1]
            t_len = np.linalg.norm(tan)
            tan = tan / t_len if t_len > 1e-6 else np.array([0, 1, 0])

            arbitrary = np.array([math.cos(plane_a), 0.0, math.sin(plane_a)])
            side = np.cross(tan, arbitrary)
            s_len = np.linalg.norm(side)
            side = side / s_len if s_len > 1e-6 else np.array([1, 0, 0])
            norm = np.cross(side, tan)

            hw = width * 0.5 * (1.0 - 0.4 * t)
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

def build_crinkled_blade_arc(start_p, end_p, width=0.022, jag_amp=0.08, seed=42):
    rng = np.random.RandomState(seed)
    pts = [np.array(start_p), np.array(end_p)]
    amp = jag_amp
    for _ in range(4):
        new_pts = [pts[0]]
        for i in range(len(pts) - 1):
            mid = (pts[i] + pts[i + 1]) * 0.5
            mid += (rng.rand(3) - 0.5) * amp
            new_pts.extend([mid, pts[i + 1]])
        pts = new_pts
        amp *= 0.55

    seg_c = len(pts) - 1
    positions = []
    normals = []
    uvs = []
    indices = []

    for plane_a in [0.0, math.pi / 2.0]:
        base_v = len(positions)
        for i, p in enumerate(pts):
            t = i / seg_c
            tan = pts[min(seg_c, i + 1)] - pts[max(0, i - 1)]
            t_len = np.linalg.norm(tan)
            tan = tan / t_len if t_len > 1e-6 else np.array([0, 1, 0])

            arbitrary = np.array([math.cos(plane_a), math.sin(plane_a), 0.0])
            side = np.cross(tan, arbitrary)
            s_len = np.linalg.norm(side)
            side = side / s_len if s_len > 1e-6 else np.array([1, 0, 0])
            norm = np.cross(side, tan)

            hw = width * 0.5 * (1.0 - 0.5 * t)
            p_l = p - side * hw
            p_r = p + side * hw

            positions.extend([p_l.tolist(), p_r.tolist()])
            normals.extend([norm.tolist(), norm.tolist()])
            uvs.extend([[0.0, t], [1.0, t]])

            if i < seg_c:
                v0 = base_v + i * 2
                indices.extend([v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2])
                indices.extend([v0, v0 + 2, v0 + 1, v0 + 1, v0 + 2, v0 + 3])

    return positions, normals, uvs, indices

# ---------- MAIN EXPORT PIPELINE ----------
def export_chidori_blade():
    print("Generating Chidori Blade VFX (Chidorigatana) GLB (120 FPS)...")
    builder = GLBBuilder()

    # Load Baked Textures
    tex_sheath_path = os.path.join(DIR, "textures_baked", "chidori_sheath.png")
    tex_arc_path = os.path.join(DIR, "textures_baked", "chidori_arc.png")

    tex_sheath = builder.add_image_texture(tex_sheath_path)
    tex_arc = builder.add_image_texture(tex_arc_path)

    # Materials
    # Main Plasma Sheath (Blinding White core + hyper-vibrant cyan/azure emission)
    mat_sheath = builder.add_material(
        "Mat_Chidori_BladeSheath",
        tex_idx=tex_sheath,
        emissive_factor=[1.8, 3.6, 5.0], # Incandescent Chidori cyan/azure glow
        alpha_mode="BLEND"
    )

    # Secondary Outer Aura Sheath
    mat_aura = builder.add_material(
        "Mat_Chidori_OuterAura",
        tex_idx=tex_sheath,
        emissive_factor=[0.8, 2.5, 4.2],
        alpha_mode="BLEND"
    )

    # Helical Currents & Violent Discharge Arcs
    mat_current = builder.add_material(
        "Mat_Chidori_HelicalCurrent",
        tex_idx=tex_arc,
        emissive_factor=[2.2, 4.0, 5.5],
        alpha_mode="BLEND"
    )

    # Tip Blade Spark Burst
    mat_tip_sparks = builder.add_material(
        "Mat_Chidori_TipSparks",
        base_col=[0.85, 0.95, 1.0, 0.98],
        emissive_factor=[3.5, 5.0, 6.0],
        alpha_mode="BLEND"
    )

    # 120 FPS Looping Animation Setup (Duration = 0.60s seamless electrical loop -> 73 frames)
    fps = 120
    duration = 0.60
    total_frames = int(duration * fps)
    time_keys = [f / fps for f in range(total_frames + 1)]
    prog_keys = [t / duration for t in time_keys]

    anim_samplers = []
    root_children = []

    # Get Katana curve: ~1.05m length along +Y
    blade_pts = get_katana_blade_curve(length=1.05, sori=0.032, seg_count=70)

    # 1. INNER DENSE PLASMA SHEATH (Directly enveloping the cutting edge & sides)
    def inner_w(t):
        # Slightly wider at collar (habaki), razor tapered at tip (kissaki)
        base = 0.055 * (1.0 - 0.25 * t)
        electric_kink = 1.0 + 0.15 * math.sin(t * 36.0)
        return base * electric_kink

    s1_pos, s1_norm, s1_uv, s1_idx = build_blade_plasma_sheath(blade_pts, inner_w, angle_offset=0.0)
    s1_mesh = builder.build_mesh("Chidori_InnerSheath", s1_pos, s1_norm, s1_uv, s1_idx, mat_sheath)
    s1_node = builder.add_node("Chidori_InnerSheathNode", mesh_idx=s1_mesh)
    root_children.append(s1_node)

    # 2. OUTER EXPANDED JAGGED LIGHTNING SHEATH
    def outer_w(t):
        base = 0.095 * (1.0 - 0.20 * t)
        kink = 1.0 + 0.25 * math.sin(t * 28.0 + 1.2)
        return base * kink

    s2_pos, s2_norm, s2_uv, s2_idx = build_blade_plasma_sheath(blade_pts, outer_w, angle_offset=math.pi / 4.0)
    s2_mesh = builder.build_mesh("Chidori_OuterSheath", s2_pos, s2_norm, s2_uv, s2_idx, mat_aura)
    s2_node = builder.add_node("Chidori_OuterSheathNode", mesh_idx=s2_mesh)
    root_children.append(s2_node)

    # Animate sheaths: rapid high-voltage pulsation & vibration
    s1_scales = []
    s2_scales = []
    for p in prog_keys:
        # High frequency electrical chattering
        j1 = 1.0 + 0.09 * math.sin(p * 2.0 * math.pi * 18.0) + 0.05 * math.cos(p * 2.0 * math.pi * 32.0)
        j2 = 1.0 + 0.12 * math.cos(p * 2.0 * math.pi * 16.0) + 0.06 * math.sin(p * 2.0 * math.pi * 28.0)
        s1_scales.append([j1, 1.0, j1])
        s2_scales.append([j2, 1.0, j2])

    anim_samplers.append({'node_id': s1_node, 'path': 'scale', 'times': time_keys, 'values': s1_scales})
    anim_samplers.append({'node_id': s2_node, 'path': 'scale', 'times': time_keys, 'values': s2_scales})

    # 3. HELICAL LIGHTNING CURRENTS WRAPPING AROUND THE BLADE
    # Two intertwining twin currents spiraling up to the tip
    for helix_idx, phase in enumerate([0.0, math.pi]):
        h_pos, h_norm, h_uv, h_idx = build_helical_chidori_stream(blade_pts, radius=0.038, turns=5.0, phase=phase, width=0.022)
        h_mesh = builder.build_mesh(f"Chidori_Helix_{helix_idx}", h_pos, h_norm, h_uv, h_idx, mat_current)
        h_node = builder.add_node(f"Chidori_HelixNode_{helix_idx}", mesh_idx=h_mesh)
        root_children.append(h_node)

        h_scales = []
        for p in prog_keys:
            pulsing = 1.0 + 0.16 * math.sin(p * 2.0 * math.pi * 15.0 + helix_idx * math.pi)
            h_scales.append([pulsing, 1.0, pulsing])

        anim_samplers.append({'node_id': h_node, 'path': 'scale', 'times': time_keys, 'values': h_scales})

    # 4. VIOLENT DISCHARGE ARCS ERUPTING FROM CUTTING EDGE & SIDES
    # Arcs branching out from various heights along the blade
    arc_specs = [
        # (height_ratio along blade, reach_x, reach_z, jag)
        (0.15, -0.09, -0.08, 0.05),
        (0.28,  0.11,  0.06, 0.06),
        (0.42, -0.12,  0.09, 0.07),
        (0.55,  0.14, -0.07, 0.08),
        (0.68, -0.15, -0.10, 0.09),
        (0.80,  0.13,  0.09, 0.08),
        (0.92, -0.10,  0.12, 0.09),
        # Tip overcharging discharges (reaching beyond the sword tip)
        (0.98,  0.04, -0.02, 0.11),
        (1.00, -0.05,  0.03, 0.12),
        (1.00,  0.02,  0.08, 0.14),
    ]

    for a_idx, (t_ratio, rx, rz, jag) in enumerate(arc_specs):
        pt_idx = int(t_ratio * (len(blade_pts) - 1))
        origin = blade_pts[pt_idx]
        target = origin + np.array([rx, 0.06, rz])
        if t_ratio >= 0.95:
            # Tip extends upward past tip
            target[1] += 0.15

        pos, norm, uv, idx = build_crinkled_blade_arc(origin, target, width=0.020, jag_amp=jag, seed=100 + a_idx)
        mesh = builder.build_mesh(f"Chidori_Arc_{a_idx}", pos, norm, uv, idx, mat_current)
        node = builder.add_node(f"Chidori_ArcNode_{a_idx}", mesh_idx=mesh)
        root_children.append(node)

        # High speed intermittent crackle
        arc_scales = []
        for p in prog_keys:
            # Strobe on/off & rapid vibration (1000 birds chirping effect)
            strobe = 0.85 + 0.35 * math.sin(p * 2.0 * math.pi * 24.0 + a_idx * 1.7)
            flicker = 1.0 if math.sin(p * 2.0 * math.pi * 36.0 + a_idx * 3.1) > -0.7 else 0.05
            val = max(strobe * flicker, 0.01)
            arc_scales.append([val, val, val])

        anim_samplers.append({'node_id': node, 'path': 'scale', 'times': time_keys, 'values': arc_scales})

    # 5. BLINDING TIP SPARKS AT KISSAKI (Point of maximum electrical penetration)
    tip_pt = blade_pts[-1]
    for s_idx in range(6):
        theta = (s_idx / 6) * 2.0 * math.pi
        dest = tip_pt + np.array([0.07 * math.cos(theta), 0.16 + 0.04 * math.sin(theta), 0.07 * math.sin(theta)])
        pos, norm, uv, idx = build_crinkled_blade_arc(tip_pt, dest, width=0.016, jag_amp=0.06, seed=200 + s_idx)
        mesh = builder.build_mesh(f"TipSpark_{s_idx}", pos, norm, uv, idx, mat_tip_sparks)
        node = builder.add_node(f"TipSparkNode_{s_idx}", mesh_idx=mesh)
        root_children.append(node)

        sp_scales = []
        for p in prog_keys:
            jitter = 0.9 + 0.35 * math.sin(p * 2.0 * math.pi * 30.0 + s_idx * 2.0)
            sp_scales.append([jitter, jitter, jitter])

        anim_samplers.append({'node_id': node, 'path': 'scale', 'times': time_keys, 'values': sp_scales})

    # Root Node
    root_node_idx = builder.add_node("ChidoriBladeVFX_Root", children=root_children)
    builder.gltf.scenes[0].nodes.append(root_node_idx)

    # Attach Animation (120 FPS seamless loop)
    builder.add_animation("ChidoriBladeFrenzy", anim_samplers)

    # Save
    builder.save(GLB_PATH)

if __name__ == "__main__":
    export_chidori_blade()
