"""Procedural DBZ Anime 3D Rock, Cliff, Mesa, Arch, Cave & Destructible Kit (v3 AAA).
Upgrades:
- 3.5x tighter UV density (~10-14m per 1024px tile) so rock grain & fractures are razor sharp.
- Per-vertex Color Attribute ('Col') baking height gradients, cavity/base AO, and subtle strata tinting.
- EdgeSplit + smooth normals for chiseled anime facets without grid blockiness.
"""
import math
import random
from mathutils import Vector, noise
import bpy
import bmesh


def _ridged3(v: Vector, offset: Vector, octaves: int = 3) -> float:
    amp = 1.0
    freq = 1.0
    tot = 0.0
    norm = 0.0
    for i in range(octaves):
        n = noise.noise(v * freq + offset + Vector((i * 19.1, i * 31.7, i * 7.3)))
        r = 1.0 - abs(n)
        tot += (r * r) * amp
        norm += amp
        amp *= 0.5
        freq *= 2.05
    return tot / norm if norm > 0 else 0.0


def _stepped_ledge(z_val: float, x_val: float, y_val: float, step: float = 8.5, dip_x: float = 0.05, dip_y: float = -0.03) -> float:
    """Subtle non-periodic geological erosion notch (no repeating birthday-cake rings)."""
    z_t = z_val + x_val * dip_x + y_val * dip_y
    return noise.noise(Vector((x_val * 0.02, y_val * 0.02, z_t * 0.09))) * 0.45


def _apply_cleavage_planes(p: Vector, planes: list, strength: float = 0.78) -> Vector:
    res = p.copy()
    for pd, pcut in planes:
        proj = res.dot(pd)
        if proj > pcut:
            res -= pd * (proj - pcut) * strength
    return res


def _assign_cylindrical_uvs(bm: bmesh.types.BMesh, uv_scale: float = 0.085, u_repeats: float = 6.0, is_tunnel: bool = False):
    """High-density continuous cylindrical UVs (zero diagonal seam, sharp 1024px rock texels)."""
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        n = face.normal
        if abs(n.z) > 0.72 and not is_tunnel:
            for loop in face.loops:
                co = loop.vert.co
                loop[uv_layer].uv = (co.x * uv_scale, co.y * uv_scale)
        else:
            angles = [math.atan2(loop.vert.co.y, loop.vert.co.x) for loop in face.loops]
            base_a = angles[0]
            for loop, ang in zip(face.loops, angles):
                da = ang - base_a
                if da > math.pi:
                    ang -= 2.0 * math.pi
                elif da < -math.pi:
                    ang += 2.0 * math.pi
                co = loop.vert.co
                u = (ang / (2.0 * math.pi)) * u_repeats
                v = co.z * uv_scale
                loop[uv_layer].uv = (u, v)


def _paint_rock_vertex_colors(mesh: bpy.types.Mesh, z_min: float = 0.0, z_max: float = 60.0):
    """Add per-vertex 'Col' (RGBA) matching terrain cliff terracotta-ochre with base AO grounding (no cake stripes)."""
    if "Col" in mesh.color_attributes:
        col_attr = mesh.color_attributes["Col"]
    else:
        col_attr = mesh.color_attributes.new(name="Col", type="BYTE_COLOR", domain="CORNER")

    span = max(1.0, z_max - z_min)
    verts = mesh.vertices
    for poly in mesh.polygons:
        n = poly.normal
        up_tint = 0.92 + 0.12 * max(-0.4, n.z)
        for li in poly.loop_indices:
            v = verts[mesh.loops[li].vertex_index]
            co = v.co
            h_t = max(0.0, min(1.0, (co.z - z_min) / span))
            base_ao = 0.78 + 0.22 * min(1.0, h_t / 0.16)
            org_var = 0.96 + 0.06 * noise.noise(co * 0.045)
            val = base_ao * up_tint * org_var
            r = max(0.0, min(1.0, val * 0.98))
            g = max(0.0, min(1.0, val * 0.90))
            b = max(0.0, min(1.0, val * 0.82))
            col_attr.data[li].color = (r, g, b, 1.0)


def _create_lod_and_collision(obj_lod0: bpy.types.Object, convex_collision: bool = True, col_decimate: float = 0.09):
    mesh0 = obj_lod0.data

    def make_decimated(suffix, ratio):
        m_copy = mesh0.copy()
        m_copy.name = f"{obj_lod0.name}_{suffix}"
        tmp = bpy.data.objects.new(m_copy.name, m_copy)
        bpy.context.scene.collection.objects.link(tmp)
        mod = tmp.modifiers.new("Dec", "DECIMATE")
        mod.ratio = ratio
        bpy.context.view_layer.objects.active = tmp
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.context.scene.collection.objects.unlink(tmp)
        bpy.data.objects.remove(tmp)
        return m_copy

    lod1_mesh = make_decimated("LOD1", 0.44)
    lod2_mesh = make_decimated("LOD2", 0.18)

    if convex_collision:
        bm = bmesh.new()
        bm.from_mesh(mesh0)
        res = bmesh.ops.convex_hull(bm, input=bm.verts)
        geom = set(res["geom"])
        del_verts = [v for v in bm.verts if v not in geom]
        bmesh.ops.delete(bm, geom=del_verts, context="VERTS")
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        col_mesh = bpy.data.meshes.new(f"COL_{obj_lod0.name}")
        bm.to_mesh(col_mesh)
        bm.free()
    else:
        col_mesh = make_decimated("COL", col_decimate)
        col_mesh.name = f"COL_{obj_lod0.name}"

    return {"lod0": mesh0, "lod1": lod1_mesh, "lod2": lod2_mesh, "col": col_mesh}


def _finalize_with_edge_split(
    bm: bmesh.types.BMesh,
    name: str,
    split_deg: float = 40.0,
    convex_collision: bool = True,
    col_decimate: float = 0.09,
    z_min: float = 0.0,
    z_max: float = 60.0,
) -> dict:
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    _paint_rock_vertex_colors(mesh, z_min=z_min, z_max=z_max)
    obj = bpy.data.objects.new(name, mesh)
    mod_es = obj.modifiers.new("EdgeSplit", "EDGE_SPLIT")
    mod_es.split_angle = math.radians(split_deg)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod_es.name)
    bpy.context.scene.collection.objects.unlink(obj)
    return _create_lod_and_collision(obj, convex_collision=convex_collision, col_decimate=col_decimate)


def build_eroded_pillar(name: str, height: float, base_r: float, seed: int, variant: str = "tall") -> dict:
    rng = random.Random(seed)
    off = Vector((rng.uniform(-50, 50), rng.uniform(-50, 50), rng.uniform(-50, 50)))
    bm = bmesh.new()

    n_rings = 28
    n_segs = 22
    rings = []

    lean_x = rng.uniform(-0.12, 0.12) * height
    lean_y = rng.uniform(-0.12, 0.12) * height
    lobe_angles = [rng.uniform(0, 6.28) for _ in range(5)]

    for iz in range(n_rings + 1):
        t = iz / n_rings
        z = -12.0 + t * (height + 12.0)

        if variant == "tall":
            profile = 1.42 * max(0.0, 1.0 - t * 1.15) ** 2.0 + 0.56 + 0.28 * math.exp(-((t - 0.85) / 0.14) ** 2)
        elif variant == "twisted":
            profile = 1.32 * max(0.0, 1.0 - t * 1.1) ** 1.8 + 0.54 + 0.22 * math.sin(t * math.pi * 1.8)
        else:
            profile = 1.38 * max(0.0, 1.0 - t * 1.1) ** 1.9 + 0.62 + 0.24 * math.exp(-((t - 0.82) / 0.18) ** 2)

        cx = lean_x * (t ** 1.2)
        cy = lean_y * (t ** 1.2)

        ring = []
        for ia in range(n_segs):
            ang = 2.0 * math.pi * (ia / n_segs)
            ca, sa = math.cos(ang), math.sin(ang)

            poly_facet = 1.0 + 0.22 * abs(math.cos(ang * 2.5 + 0.4)) - 0.14 * math.cos(ang * 4.0 + t * 0.6)
            for la in lobe_angles[:2]:
                poly_facet += 0.12 * max(0.0, math.cos(ang - la)) ** 3

            p_sample = Vector((ca * 1.1, sa * 1.1, t * 2.2))
            rig = _ridged3(p_sample, off, octaves=3)
            ledge = _stepped_ledge(z, ca * base_r, sa * base_r, step=height / 4.2) * 0.075

            r = base_r * profile * poly_facet * (0.84 + 0.26 * rig + ledge)
            vx = cx + ca * r
            vy = cy + sa * r
            vz = z

            if t > 0.86:
                vz += (vx * 0.12 - vy * 0.08) * ((t - 0.86) / 0.14)
            if variant == "split" and t > 0.66:
                cleft = math.exp(-(vx / (base_r * 0.26)) ** 2)
                vz -= cleft * height * 0.22 * ((t - 0.66) / 0.34)

            ring.append(bm.verts.new((vx, vy, vz)))
        rings.append(ring)

    for iz in range(n_rings):
        for ia in range(n_segs):
            ia2 = (ia + 1) % n_segs
            bm.faces.new((rings[iz][ia], rings[iz][ia2], rings[iz + 1][ia2], rings[iz + 1][ia]))

    bot_c = bm.verts.new((0.0, 0.0, -12.0))
    top_cx = sum(v.co.x for v in rings[-1]) / n_segs
    top_cy = sum(v.co.y for v in rings[-1]) / n_segs
    top_cz = sum(v.co.z for v in rings[-1]) / n_segs + 0.6
    top_c = bm.verts.new((top_cx, top_cy, top_cz))
    for ia in range(n_segs):
        ia2 = (ia + 1) % n_segs
        bm.faces.new((bot_c, rings[0][ia2], rings[0][ia]))
        bm.faces.new((top_c, rings[-1][ia], rings[-1][ia2]))

    _assign_cylindrical_uvs(bm, uv_scale=0.085, u_repeats=6.0)
    return _finalize_with_edge_split(bm, name, split_deg=40.0, convex_collision=True, z_min=0.0, z_max=height)


def build_desert_mesa(name: str, rx: float, ry: float, height: float, seed: int, stepped: bool = False) -> dict:
    rng = random.Random(seed)
    off = Vector((rng.uniform(-40, 40), rng.uniform(-40, 40), rng.uniform(-40, 40)))
    bm = bmesh.new()

    n_rings = 20
    n_segs = 36
    rings = []

    for iz in range(n_rings + 1):
        t = iz / n_rings
        z = -14.0 + t * (height + 14.0)

        talus = 1.28 * max(0.0, 1.0 - t / 0.34) ** 1.6
        if stepped:
            step_shelf = 0.88 if t < 0.52 else 0.66
            if 0.48 <= t <= 0.56:
                step_shelf = 0.88 - ((t - 0.48) / 0.08) * 0.22
        else:
            step_shelf = 0.94 - 0.14 * t
        profile = step_shelf + talus * 0.30

        ring = []
        for ia in range(n_segs):
            ang = 2.0 * math.pi * (ia / n_segs)
            ca, sa = math.cos(ang), math.sin(ang)

            rib = math.cos(ang * 7.0 + 0.4) * 0.11 + math.cos(ang * 13.0 - 0.9) * 0.06
            p_sample = Vector((ca * 1.8, sa * 1.8, t * 1.9))
            rig = _ridged3(p_sample, off, octaves=3)
            ledge = _stepped_ledge(z, ca * rx, sa * ry, step=height / 3.8) * 0.05

            scale_mod = profile * (0.86 + 0.22 * rig + rib + ledge)
            ring.append(bm.verts.new((ca * rx * scale_mod, sa * ry * scale_mod, z)))
        rings.append(ring)

    for iz in range(n_rings):
        for ia in range(n_segs):
            ia2 = (ia + 1) % n_segs
            bm.faces.new((rings[iz][ia], rings[iz][ia2], rings[iz + 1][ia2], rings[iz + 1][ia]))

    inner_rings = [rings[-1]]
    for sub in (0.65, 0.30):
        iring = []
        for v in rings[-1]:
            n_val = noise.noise(Vector((v.co.x * 0.03, v.co.y * 0.03, 1.5)) + off) * 0.55
            iring.append(bm.verts.new((v.co.x * sub, v.co.y * sub, height + n_val)))
        inner_rings.append(iring)
    for k in range(len(inner_rings) - 1):
        r_out, r_in = inner_rings[k], inner_rings[k + 1]
        for ia in range(n_segs):
            ia2 = (ia + 1) % n_segs
            bm.faces.new((r_out[ia], r_out[ia2], r_in[ia2], r_in[ia]))
    top_c = bm.verts.new((0.0, 0.0, height + 0.3))
    bot_c = bm.verts.new((0.0, 0.0, -14.0))
    for ia in range(n_segs):
        ia2 = (ia + 1) % n_segs
        bm.faces.new((top_c, inner_rings[-1][ia], inner_rings[-1][ia2]))
        bm.faces.new((bot_c, rings[0][ia2], rings[0][ia]))

    _assign_cylindrical_uvs(bm, uv_scale=0.075, u_repeats=12.0)
    return _finalize_with_edge_split(bm, name, split_deg=42.0, convex_collision=False, col_decimate=0.08, z_min=0.0, z_max=height)


def build_cliff_buttress(name: str, width: float, depth: float, height: float, seed: int, corner: bool = False) -> dict:
    rng = random.Random(seed)
    off = Vector((rng.uniform(-40, 40), rng.uniform(-40, 40), rng.uniform(-40, 40)))
    bm = bmesh.new()

    nz = 18
    n_segs = 28
    rings = []
    for iz in range(nz + 1):
        t = iz / nz
        z = -18.0 + t * (height + 18.0)
        taper = 1.24 * max(0.0, 1.0 - t / 0.32) ** 1.4 + (0.86 if t < 0.85 else 0.90)
        ring = []
        for ia in range(n_segs):
            ang = 2.0 * math.pi * (ia / n_segs)
            ca, sa = math.cos(ang), math.sin(ang)
            if corner:
                bx = ca * width * 0.5 + abs(sa) * width * 0.16
                by = sa * depth * 0.5 + (ca * depth * 0.14)
            else:
                bx = ca * width * 0.5
                by = sa * depth * 0.5

            p_sample = Vector((ca * 1.6, sa * 1.6, t * 1.8))
            rig = _ridged3(p_sample, off, octaves=3)
            ledge = _stepped_ledge(z, bx, by, step=height / 4.0) * 0.065
            flute = math.cos(ang * 6.0) * 0.11
            mod = taper * (0.84 + 0.24 * rig + ledge + flute)
            ring.append(bm.verts.new((bx * mod, by * mod, z)))
        rings.append(ring)

    for iz in range(nz):
        for ia in range(n_segs):
            ia2 = (ia + 1) % n_segs
            bm.faces.new((rings[iz][ia], rings[iz][ia2], rings[iz + 1][ia2], rings[iz + 1][ia]))

    top_c = bm.verts.new((0.0, 0.0, height + 0.5))
    bot_c = bm.verts.new((0.0, 0.0, -18.0))
    for ia in range(n_segs):
        ia2 = (ia + 1) % n_segs
        bm.faces.new((top_c, rings[-1][ia], rings[-1][ia2]))
        bm.faces.new((bot_c, rings[0][ia2], rings[0][ia]))

    _assign_cylindrical_uvs(bm, uv_scale=0.085, u_repeats=9.0)
    return _finalize_with_edge_split(bm, name, split_deg=42.0, convex_collision=False, col_decimate=0.09, z_min=0.0, z_max=height)


def build_natural_arch(name: str, span: float, height: float, thickness: float, seed: int) -> dict:
    rng = random.Random(seed)
    off = Vector((rng.uniform(-40, 40), rng.uniform(-40, 40), rng.uniform(-40, 40)))
    bm = bmesh.new()

    n_arc = 32
    n_prof = 14
    rings = []

    for ia in range(n_arc + 1):
        u = ia / n_arc
        ang = -0.10 * math.pi + u * 1.20 * math.pi
        cx = math.cos(ang) * (span * 0.5)
        cz = math.sin(ang) * height * (1.0 + 0.10 * math.sin(u * math.pi * 2.0))
        cy = math.sin(u * math.pi) * rng.uniform(-4.0, 4.0)

        tx = -math.sin(ang) * (span * 0.5)
        tz = math.cos(ang) * height
        tang = Vector((tx, 0.0, tz)).normalized()
        up_n = Vector((-tang.z, 0.0, tang.x)).normalized()
        side_y = Vector((0.0, 1.0, 0.0))

        foot_flare = 1.0 + 0.95 * math.exp(-((u - 0.05) / 0.16) ** 2) + 0.95 * math.exp(-((u - 0.95) / 0.16) ** 2)
        crest_var = 0.76 + 0.22 * math.cos(u * math.pi * 2.5)
        rad_scale = thickness * 0.5 * foot_flare * crest_var

        ring = []
        for ip in range(n_prof):
            pa = 2.0 * math.pi * (ip / n_prof)
            ca, sa = math.cos(pa), math.sin(pa)
            sq = 1.0 / max(abs(ca) ** 1.7 + abs(sa) ** 1.7, 0.32) ** 0.30
            p_sample = Vector((u * 3.8, ca * 1.2, sa * 1.2))
            rig = _ridged3(p_sample, off, octaves=3)
            r_local = rad_scale * sq * (0.78 + 0.36 * rig)
            pos = Vector((cx, cy, cz)) + up_n * (ca * r_local * 0.92) + side_y * (sa * r_local * 1.32)
            ring.append((bm.verts.new(pos), u, ip / n_prof))
        rings.append(ring)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    for ia in range(n_arc):
        for ip in range(n_prof):
            ip2 = (ip + 1) % n_prof
            v00, u0, p0 = rings[ia][ip]
            v01, _, p1 = rings[ia][ip2]
            v11, u1, _ = rings[ia + 1][ip2]
            v10, _, _ = rings[ia + 1][ip]
            f = bm.faces.new((v00, v01, v11, v10))
            p1_u = 1.0 if ip2 == 0 else p1
            # High-density UV repeats along arch span and cross-section
            f.loops[0][uv_layer].uv = (u0 * 10.0, p0 * 4.0)
            f.loops[1][uv_layer].uv = (u0 * 10.0, p1_u * 4.0)
            f.loops[2][uv_layer].uv = (u1 * 10.0, p1_u * 4.0)
            f.loops[3][uv_layer].uv = (u1 * 10.0, p0 * 4.0)

    c0 = bm.verts.new((sum(v[0].co.x for v in rings[0]) / n_prof, 0.0, rings[0][0][0].co.z - 4.0))
    c1 = bm.verts.new((sum(v[0].co.x for v in rings[-1]) / n_prof, 0.0, rings[-1][0][0].co.z - 4.0))
    for ip in range(n_prof):
        ip2 = (ip + 1) % n_prof
        bm.faces.new((c0, rings[0][ip2][0], rings[0][ip][0]))
        bm.faces.new((c1, rings[-1][ip][0], rings[-1][ip2][0]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _finalize_with_edge_split(bm, name, split_deg=42.0, convex_collision=False, col_decimate=0.10, z_min=0.0, z_max=height)


def build_cave_passage(name: str, inner_w: float, inner_h: float, length: float, seed: int) -> dict:
    rng = random.Random(seed)
    off = Vector((rng.uniform(-40, 40), rng.uniform(-40, 40), rng.uniform(-40, 40)))
    bm = bmesh.new()

    n_len = 26
    n_prof = 20
    inner_rings = []
    outer_rings = []

    for il in range(n_len + 1):
        u = il / n_len
        y = (u - 0.5) * length
        cx = math.sin(u * math.pi * 1.3) * 3.5
        mouth_flare = 1.0 + 0.42 * (math.exp(-(u / 0.14) ** 2) + math.exp(-((1.0 - u) / 0.14) ** 2))

        iring = []
        oring = []
        for ip in range(n_prof):
            t_p = ip / (n_prof - 1)
            pa = -0.15 * math.pi + t_p * 1.30 * math.pi
            ca, sa = math.cos(pa), math.sin(pa)
            iz = max(-6.0, sa * inner_h * mouth_flare)
            ix = cx + ca * (inner_w * 0.5) * mouth_flare

            p_sample = Vector((u * 3.5, ca * 1.3, sa * 1.3))
            rig = _ridged3(p_sample, off, octaves=3)
            in_disp = (rig - 0.35) * 2.6
            ix_f = ix - ca * in_disp * 0.5
            iz_f = iz - sa * in_disp * 0.4 if iz > 2.5 else iz

            ox_f = cx + ca * (inner_w * 0.5 * mouth_flare + 22.0 + rig * 8.0)
            oz_f = max(-8.0, sa * (inner_h * mouth_flare + 17.0 + rig * 9.0))
            y_jag = (rig - 0.35) * 4.8 if il in (0, n_len) else 0.0

            iring.append((bm.verts.new((ix_f, y + y_jag * 0.5, iz_f)), u, t_p))
            oring.append((bm.verts.new((ox_f, y + y_jag, oz_f)), u, t_p))
        inner_rings.append(iring)
        outer_rings.append(oring)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    for il in range(n_len):
        for ip in range(n_prof - 1):
            vi00, u0, t0 = inner_rings[il][ip]
            vi01, _, t1 = inner_rings[il][ip + 1]
            vi11, u1, _ = inner_rings[il + 1][ip + 1]
            vi10, _, _ = inner_rings[il + 1][ip]
            fi = bm.faces.new((vi01, vi00, vi10, vi11))
            fi.loops[0][uv_layer].uv = (u0 * 9.0, t1 * 6.0)
            fi.loops[1][uv_layer].uv = (u0 * 9.0, t0 * 6.0)
            fi.loops[2][uv_layer].uv = (u1 * 9.0, t0 * 6.0)
            fi.loops[3][uv_layer].uv = (u1 * 9.0, t1 * 6.0)

            vo00, _, _ = outer_rings[il][ip]
            vo01, _, _ = outer_rings[il][ip + 1]
            vo11, _, _ = outer_rings[il + 1][ip + 1]
            vo10, _, _ = outer_rings[il + 1][ip]
            fo = bm.faces.new((vo00, vo01, vo11, vo10))
            fo.loops[0][uv_layer].uv = (u0 * 9.0, t0 * 6.0)
            fo.loops[1][uv_layer].uv = (u0 * 9.0, t1 * 6.0)
            fo.loops[2][uv_layer].uv = (u1 * 9.0, t1 * 6.0)
            fo.loops[3][uv_layer].uv = (u1 * 9.0, t0 * 6.0)

        f_sk0 = bm.faces.new((inner_rings[il][0][0], outer_rings[il][0][0], outer_rings[il + 1][0][0], inner_rings[il + 1][0][0]))
        f_sk1 = bm.faces.new((outer_rings[il][-1][0], inner_rings[il][-1][0], inner_rings[il + 1][-1][0], outer_rings[il + 1][-1][0]))
        for f_s in (f_sk0, f_sk1):
            for l_s in f_s.loops:
                l_s[uv_layer].uv = (l_s.vert.co.y * 0.09, l_s.vert.co.z * 0.09)

    for ip in range(n_prof - 1):
        fm0 = bm.faces.new((outer_rings[0][ip][0], inner_rings[0][ip][0], inner_rings[0][ip + 1][0], outer_rings[0][ip + 1][0]))
        fm1 = bm.faces.new((inner_rings[-1][ip][0], outer_rings[-1][ip][0], outer_rings[-1][ip + 1][0], inner_rings[-1][ip + 1][0]))
        for fm in (fm0, fm1):
            for lm in fm.loops:
                lm[uv_layer].uv = (lm.vert.co.x * 0.09, lm.vert.co.z * 0.09)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _finalize_with_edge_split(bm, name, split_deg=42.0, convex_collision=False, col_decimate=0.12, z_min=0.0, z_max=inner_h + 15.0)


def build_fractured_rock(name: str, scale_xyz: tuple, seed: int, spire: bool = False) -> dict:
    rng = random.Random(seed)
    off = Vector((rng.uniform(-40, 40), rng.uniform(-40, 40), rng.uniform(-40, 40)))
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    sx, sy, sz = scale_xyz

    planes = []
    for _ in range(9):
        d = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-0.3, 1.0))).normalized()
        planes.append((d, rng.uniform(0.42, 0.80)))

    tilt = Vector((rng.uniform(-0.22, 0.22), rng.uniform(-0.22, 0.22), 0.0))

    for v in bm.verts:
        p = v.co.copy()
        if p.z < -0.52:
            p.z = -0.52 + (p.z + 0.52) * 0.2
        p = _apply_cleavage_planes(p, planes, strength=0.88)
        rig = _ridged3(p * 1.25, off, octaves=3)
        if spire:
            taper = 1.15 - max(0.0, (p.z + 0.5) * 0.38)
            p.x *= taper
            p.y *= taper
        disp = 0.84 + 0.28 * rig
        p.x = p.x * disp * sx + (p.z + 0.5) * tilt.x * sz
        p.y = p.y * disp * sy + (p.z + 0.5) * tilt.y * sz
        p.z = (p.z + 0.52) * sz * (0.92 + 0.16 * rig) - 0.8
        v.co = p

    _assign_cylindrical_uvs(bm, uv_scale=0.18, u_repeats=3.0)
    return _finalize_with_edge_split(bm, name, split_deg=35.0, convex_collision=True, z_min=0.0, z_max=sz * 1.1)


def build_boulder_cluster(name: str, seed: int) -> dict:
    rng = random.Random(seed)
    bm = bmesh.new()
    specs = [
        (Vector((0.0, 0.0, 0.0)), Vector((4.8, 3.8, 3.6)), 0.0),
        (Vector((3.6, -1.5, -0.3)), Vector((3.2, 2.8, 2.5)), 0.9),
        (Vector((-3.0, 2.0, -0.4)), Vector((2.9, 2.5, 2.1)), -0.7),
    ]
    for idx, (loc, sc, rot_z) in enumerate(specs):
        off = Vector((rng.uniform(-40, 40), rng.uniform(-40, 40), idx * 17.0))
        sub = bmesh.new()
        bmesh.ops.create_icosphere(sub, subdivisions=2, radius=1.0)
        planes = [(Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-0.2, 1.0))).normalized(), rng.uniform(0.45, 0.78)) for _ in range(6)]
        ca, sa = math.cos(rot_z), math.sin(rot_z)
        for v in sub.verts:
            p = _apply_cleavage_planes(v.co.copy(), planes, 0.85)
            if p.z < -0.5:
                p.z = -0.5
            rig = _ridged3(p * 1.3, off, octaves=2)
            p *= (0.82 + 0.28 * rig)
            px, py, pz = p.x * sc.x, p.y * sc.y, (p.z + 0.5) * sc.z - 0.8
            v.co = Vector((px * ca - py * sa + loc.x, px * sa + py * ca + loc.y, pz + loc.z))
        tmp_mesh = bpy.data.meshes.new("_tmp")
        sub.to_mesh(tmp_mesh)
        sub.free()
        bm.from_mesh(tmp_mesh)
        bpy.data.meshes.remove(tmp_mesh)

    _assign_cylindrical_uvs(bm, uv_scale=0.18, u_repeats=3.0)
    return _finalize_with_edge_split(bm, name, split_deg=35.0, convex_collision=True, z_min=0.0, z_max=4.0)


def generate_rock_library() -> dict:
    return {
        "pillar_tall_a": build_eroded_pillar("pillar_tall_a", height=74.0, base_r=11.5, seed=101, variant="tall"),
        "pillar_twisted_b": build_eroded_pillar("pillar_twisted_b", height=66.0, base_r=10.0, seed=202, variant="twisted"),
        "pillar_split_c": build_eroded_pillar("pillar_split_c", height=60.0, base_r=12.0, seed=303, variant="split"),
        "mesa_hero_a": build_desert_mesa("mesa_hero_a", rx=42.0, ry=34.0, height=44.0, seed=404, stepped=False),
        "mesa_stepped_b": build_desert_mesa("mesa_stepped_b", rx=38.0, ry=30.0, height=50.0, seed=505, stepped=True),
        "cliff_wall_a": build_cliff_buttress("cliff_wall_a", width=66.0, depth=28.0, height=54.0, seed=606, corner=False),
        "cliff_corner_b": build_cliff_buttress("cliff_corner_b", width=54.0, depth=46.0, height=48.0, seed=707, corner=True),
        "arch_giant_a": build_natural_arch("arch_giant_a", span=98.0, height=58.0, thickness=21.0, seed=808),
        "arch_bridge_b": build_natural_arch("arch_bridge_b", span=58.0, height=34.0, thickness=14.0, seed=909),
        "cave_passage_a": build_cave_passage("cave_passage_a", inner_w=36.0, inner_h=24.0, length=98.0, seed=1010),
        "outcrop_jagged_a": build_fractured_rock("outcrop_jagged_a", (9.5, 7.2, 8.5), seed=1111, spire=True),
        "outcrop_strata_b": build_fractured_rock("outcrop_strata_b", (11.5, 8.5, 5.2), seed=1212, spire=False),
        "boulder_cluster_a": build_boulder_cluster("boulder_cluster_a", seed=1313),
        "destructible_rock_a": build_fractured_rock("destructible_rock_a", (3.8, 3.2, 4.2), seed=1414, spire=False),
        "destructible_spire_b": build_fractured_rock("destructible_spire_b", (2.6, 2.4, 7.8), seed=1515, spire=True),
        "destructible_boulder_c": build_fractured_rock("destructible_boulder_c", (2.8, 2.5, 2.2), seed=1616, spire=False),
    }
