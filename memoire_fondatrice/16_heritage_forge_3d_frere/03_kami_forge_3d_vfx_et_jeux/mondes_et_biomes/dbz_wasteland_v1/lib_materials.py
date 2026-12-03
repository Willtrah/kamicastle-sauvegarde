"""AAA Stylized DBZ Desert Materials & High-Detail 1024px Procedural Texture Baker.
Features:
- 1024x1024 BaseColor, Normal, and Roughness maps baked seamlessly via 4D torus mapping.
- Rich rock craft: dual-scale fracture crevices with chipped bevel highlights, vertical weathering
  streaks, angular rock facets, and crisp mineral sandstone grain (zero cake stripes).
- Rich ground craft: patchy domain-warped wind ripples, compacted hardpan, scattered desert
  pebbles/gravel, subtle dry-clay cracks, and fine sand grit (zero monotonous corduroy).
- Baked 512x512 gnarled desert bark and stylized foliage leaf textures.
"""
from pathlib import Path
import math
import bpy
import bmesh


def _set_cycles_bake(scene, samples=6):
    scene.render.engine = "CYCLES"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "OPTIX"
        prefs.get_devices()
        has_gpu = any(d.type in ("OPTIX", "CUDA") for d in prefs.devices)
        if has_gpu:
            for d in prefs.devices:
                d.use = d.type in ("OPTIX", "CUDA")
            scene.cycles.device = "GPU"
        else:
            scene.cycles.device = "CPU"
    except Exception:
        scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = False
    scene.render.bake.margin = 8


def _create_bake_plane():
    bm = bmesh.new()
    v0 = bm.verts.new((0.0, 0.0, 0.0))
    v1 = bm.verts.new((1.0, 0.0, 0.0))
    v2 = bm.verts.new((1.0, 1.0, 0.0))
    v3 = bm.verts.new((0.0, 1.0, 0.0))
    f = bm.faces.new((v0, v1, v2, v3))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    f.loops[0][uv_layer].uv = (0.0, 0.0)
    f.loops[1][uv_layer].uv = (1.0, 0.0)
    f.loops[2][uv_layer].uv = (1.0, 1.0)
    f.loops[3][uv_layer].uv = (0.0, 1.0)
    mesh = bpy.data.meshes.new("_BakePlane")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("_BakePlane", mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def _seamless_torus_coord(nt, uv_socket, scale_u=1.0, scale_v=1.0):
    """Map UV [0,1]^2 onto seamless 4D torus coordinates (cos u, sin u, cos v, sin v)."""
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(uv_socket, sep.inputs["Vector"])

    def cs_pair(val_socket):
        m = nt.nodes.new("ShaderNodeMath")
        m.operation = "MULTIPLY"
        m.inputs[1].default_value = 2.0 * math.pi
        nt.links.new(val_socket, m.inputs[0])
        c = nt.nodes.new("ShaderNodeMath")
        c.operation = "COSINE"
        nt.links.new(m.outputs["Value"], c.inputs[0])
        s = nt.nodes.new("ShaderNodeMath")
        s.operation = "SINE"
        nt.links.new(m.outputs["Value"], s.inputs[0])
        return c.outputs["Value"], s.outputs["Value"]

    cu, su = cs_pair(sep.outputs["X"])
    cv, sv = cs_pair(sep.outputs["Y"])

    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    mu = nt.nodes.new("ShaderNodeMath")
    mu.operation = "MULTIPLY"
    mu.inputs[1].default_value = scale_u
    nt.links.new(cu, mu.inputs[0])

    mv = nt.nodes.new("ShaderNodeMath")
    mv.operation = "MULTIPLY"
    mv.inputs[1].default_value = scale_u
    nt.links.new(su, mv.inputs[0])

    mz = nt.nodes.new("ShaderNodeMath")
    mz.operation = "MULTIPLY"
    mz.inputs[1].default_value = scale_v
    nt.links.new(cv, mz.inputs[0])

    nt.links.new(mu.outputs["Value"], comb.inputs["X"])
    nt.links.new(mv.outputs["Value"], comb.inputs["Y"])
    nt.links.new(mz.outputs["Value"], comb.inputs["Z"])
    return comb.outputs["Vector"], sv


def _build_rock_strata_shader(mat, fractured=False):
    """AAA 1024px DBZ sandstone shader: angular rock slabs, dual-scale cracks + chipped highlights,
    vertical weathering streaks, crisp mineral pores, normal relief, and roughness contrast.
    """
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = 0.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tc = nt.nodes.new("ShaderNodeTexCoord")
    vec3, sv = _seamless_torus_coord(nt, tc.outputs["UV"], scale_u=1.6, scale_v=1.6)
    # Vertically stretched coord for desert wind/rain runoff streaks along cliff faces
    vec_streak, sv_streak = _seamless_torus_coord(nt, tc.outputs["UV"], scale_u=3.4, scale_v=0.75)

    # 1. Broad rock slab tonal blotches + angular faceted variation
    n_broad = nt.nodes.new("ShaderNodeTexNoise")
    n_broad.noise_dimensions = "4D"
    n_broad.inputs["Scale"].default_value = 2.6 if not fractured else 3.4
    n_broad.inputs["Detail"].default_value = 8.0
    n_broad.inputs["Roughness"].default_value = 0.65
    nt.links.new(vec3, n_broad.inputs["Vector"])
    nt.links.new(sv, n_broad.inputs["W"])

    # 2. Vertical weathering streaks
    n_streak = nt.nodes.new("ShaderNodeTexNoise")
    n_streak.noise_dimensions = "4D"
    n_streak.inputs["Scale"].default_value = 3.2
    n_streak.inputs["Detail"].default_value = 7.0
    n_streak.inputs["Roughness"].default_value = 0.60
    nt.links.new(vec_streak, n_streak.inputs["Vector"])
    nt.links.new(sv_streak, n_streak.inputs["W"])

    # 3. Angular chipped rock planes (Voronoi Smooth F1 / F1 warped)
    vor_slab = nt.nodes.new("ShaderNodeTexVoronoi")
    vor_slab.voronoi_dimensions = "4D"
    vor_slab.feature = "F1"
    vor_slab.inputs["Scale"].default_value = 4.5 if not fractured else 6.0
    vor_slab.inputs["Randomness"].default_value = 0.85
    nt.links.new(vec3, vor_slab.inputs["Vector"])
    nt.links.new(sv, vor_slab.inputs["W"])

    # 4. Dual-scale rock fracture crevices (major cleavage + crisp secondary cracks)
    vor_maj = nt.nodes.new("ShaderNodeTexVoronoi")
    vor_maj.voronoi_dimensions = "4D"
    vor_maj.feature = "DISTANCE_TO_EDGE"
    vor_maj.inputs["Scale"].default_value = 3.2 if not fractured else 4.8
    nt.links.new(vec3, vor_maj.inputs["Vector"])
    nt.links.new(sv, vor_maj.inputs["W"])

    vor_min = nt.nodes.new("ShaderNodeTexVoronoi")
    vor_min.voronoi_dimensions = "4D"
    vor_min.feature = "DISTANCE_TO_EDGE"
    vor_min.inputs["Scale"].default_value = 9.5 if not fractured else 13.0
    nt.links.new(vec3, vor_min.inputs["Vector"])
    nt.links.new(sv, vor_min.inputs["W"])

    # Crack color mask with dark crevice AND subtle brighter chipped edge bevel!
    crack_maj_ramp = nt.nodes.new("ShaderNodeValToRGB")
    cr_m = crack_maj_ramp.color_ramp
    cr_m.elements[0].position = 0.0
    cr_m.elements[0].color = (0.26, 0.20, 0.17, 1.0)  # Deep fracture shadow
    cr_m.elements[1].position = 0.14
    cr_m.elements[1].color = (0.94, 0.94, 0.94, 1.0)
    e_edge = cr_m.elements.new(0.055)
    e_edge.color = (1.18, 1.10, 1.02, 1.0)            # Sun-worn chipped edge highlight!
    nt.links.new(vor_maj.outputs["Distance"], crack_maj_ramp.inputs["Fac"])

    crack_min_ramp = nt.nodes.new("ShaderNodeValToRGB")
    crack_min_ramp.color_ramp.elements[0].position = 0.0
    crack_min_ramp.color_ramp.elements[0].color = (0.42, 0.34, 0.30, 1.0)
    crack_min_ramp.color_ramp.elements[1].position = 0.045 if not fractured else 0.065
    crack_min_ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    nt.links.new(vor_min.outputs["Distance"], crack_min_ramp.inputs["Fac"])

    # 5. High-frequency mineral sandstone grain & pores
    n_grain = nt.nodes.new("ShaderNodeTexNoise")
    n_grain.noise_dimensions = "4D"
    n_grain.inputs["Scale"].default_value = 34.0
    n_grain.inputs["Detail"].default_value = 12.0
    n_grain.inputs["Roughness"].default_value = 0.76
    nt.links.new(vec3, n_grain.inputs["Vector"])
    nt.links.new(sv, n_grain.inputs["W"])

    # Combine broad variation + vertical streaks + slab facets + fine grain
    m_bs = nt.nodes.new("ShaderNodeMix")
    m_bs.data_type = "FLOAT"
    m_bs.inputs["Factor"].default_value = 0.42
    nt.links.new(n_broad.outputs["Fac"], m_bs.inputs["A"])
    nt.links.new(n_streak.outputs["Fac"], m_bs.inputs["B"])

    m_sl = nt.nodes.new("ShaderNodeMix")
    m_sl.data_type = "FLOAT"
    m_sl.inputs["Factor"].default_value = 0.24
    nt.links.new(m_bs.outputs["Result"], m_sl.inputs["A"])
    nt.links.new(vor_slab.outputs["Distance"], m_sl.inputs["B"])

    m_gr = nt.nodes.new("ShaderNodeMix")
    m_gr.data_type = "FLOAT"
    m_gr.inputs["Factor"].default_value = 0.30
    nt.links.new(m_sl.outputs["Result"], m_gr.inputs["A"])
    nt.links.new(n_grain.outputs["Fac"], m_gr.inputs["B"])

    # Rich cohesive DBZ terracotta-ochre sandstone palette (matches terrain!)
    col_ramp = nt.nodes.new("ShaderNodeValToRGB")
    cr = col_ramp.color_ramp
    cr.interpolation = "LINEAR"
    if not fractured:
        cr.elements[0].position = 0.16
        cr.elements[0].color = (0.27, 0.115, 0.045, 1.0)
        cr.elements[1].position = 0.86
        cr.elements[1].color = (0.52, 0.285, 0.118, 1.0)
        e1 = cr.elements.new(0.46)
        e1.color = (0.40, 0.195, 0.078, 1.0)
    else:
        cr.elements[0].position = 0.16
        cr.elements[0].color = (0.22, 0.09, 0.036, 1.0)
        cr.elements[1].position = 0.86
        cr.elements[1].color = (0.47, 0.245, 0.098, 1.0)
        e1 = cr.elements.new(0.48)
        e1.color = (0.35, 0.165, 0.065, 1.0)
    nt.links.new(m_gr.outputs["Result"], col_ramp.inputs["Fac"])

    # Multiply major cracks+chipped edges & minor cracks
    mul1 = nt.nodes.new("ShaderNodeMix")
    mul1.data_type = "RGBA"
    mul1.blend_type = "MULTIPLY"
    mul1.inputs["Factor"].default_value = 0.72
    nt.links.new(col_ramp.outputs["Color"], mul1.inputs["A"])
    nt.links.new(crack_maj_ramp.outputs["Color"], mul1.inputs["B"])

    mul2 = nt.nodes.new("ShaderNodeMix")
    mul2.data_type = "RGBA"
    mul2.blend_type = "MULTIPLY"
    mul2.inputs["Factor"].default_value = 0.52
    nt.links.new(mul1.outputs["Result"], mul2.inputs["A"])
    nt.links.new(crack_min_ramp.outputs["Color"], mul2.inputs["B"])
    nt.links.new(mul2.outputs["Result"], bsdf.inputs["Base Color"])

    # Roughness contrast: wind-worn chipped rock (0.72) vs dusty crevices (0.95)
    rough_ramp = nt.nodes.new("ShaderNodeValToRGB")
    rough_ramp.color_ramp.elements[0].position = 0.0
    rough_ramp.color_ramp.elements[0].color = (0.95, 0.95, 0.95, 1.0)
    rough_ramp.color_ramp.elements[1].position = 0.35
    rough_ramp.color_ramp.elements[1].color = (0.74, 0.74, 0.74, 1.0)
    nt.links.new(vor_maj.outputs["Distance"], rough_ramp.inputs["Fac"])
    nt.links.new(rough_ramp.outputs["Color"], bsdf.inputs["Roughness"])

    # Crisp high-detail Normal map combining cracks, slab facets, and sandstone grit
    h_crk = nt.nodes.new("ShaderNodeMix")
    h_crk.data_type = "FLOAT"
    h_crk.inputs["Factor"].default_value = 0.45
    nt.links.new(crack_maj_ramp.outputs["Color"], h_crk.inputs["A"])
    nt.links.new(crack_min_ramp.outputs["Color"], h_crk.inputs["B"])

    h_tot = nt.nodes.new("ShaderNodeMix")
    h_tot.data_type = "FLOAT"
    h_tot.inputs["Factor"].default_value = 0.52
    nt.links.new(h_crk.outputs["Result"], h_tot.inputs["A"])
    nt.links.new(m_gr.outputs["Result"], h_tot.inputs["B"])

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.75 if not fractured else 0.85
    bump.inputs["Distance"].default_value = 0.06
    nt.links.new(h_tot.outputs["Result"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])


def _build_sand_shader(mat):
    """AAA 1024px Desert Ground: patchy wind-swept sand dunes, compacted hardpan,
    scattered desert pebbles/gravel, subtle dry cracks, and crisp sand grit.
    """
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = 0.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tc = nt.nodes.new("ShaderNodeTexCoord")
    vec3, sv = _seamless_torus_coord(nt, tc.outputs["UV"], scale_u=1.8, scale_v=1.8)

    # 1. Broad desert surface patches (breaks up uniform ripples!)
    n_patch = nt.nodes.new("ShaderNodeTexNoise")
    n_patch.noise_dimensions = "4D"
    n_patch.inputs["Scale"].default_value = 2.2
    n_patch.inputs["Detail"].default_value = 7.0
    n_patch.inputs["Roughness"].default_value = 0.62
    nt.links.new(vec3, n_patch.inputs["Vector"])
    nt.links.new(sv, n_patch.inputs["W"])

    # 2. Organic domain-warped wind ripples (integer periodic u*7 + v*4, heavily warped & masked by patch)
    sep_uv = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["UV"], sep_uv.inputs["Vector"])

    mu = nt.nodes.new("ShaderNodeMath")
    mu.operation = "MULTIPLY"
    mu.inputs[1].default_value = 2.0 * math.pi * 7.0
    nt.links.new(sep_uv.outputs["X"], mu.inputs[0])

    mv = nt.nodes.new("ShaderNodeMath")
    mv.operation = "MULTIPLY"
    mv.inputs[1].default_value = 2.0 * math.pi * 4.0
    nt.links.new(sep_uv.outputs["Y"], mv.inputs[0])

    add_uv = nt.nodes.new("ShaderNodeMath")
    add_uv.operation = "ADD"
    nt.links.new(mu.outputs["Value"], add_uv.inputs[0])
    nt.links.new(mv.outputs["Value"], add_uv.inputs[1])

    warp_m = nt.nodes.new("ShaderNodeMath")
    warp_m.operation = "MULTIPLY"
    warp_m.inputs[1].default_value = 6.5
    nt.links.new(n_patch.outputs["Fac"], warp_m.inputs[0])

    add_w = nt.nodes.new("ShaderNodeMath")
    add_w.operation = "ADD"
    nt.links.new(add_uv.outputs["Value"], add_w.inputs[0])
    nt.links.new(warp_m.outputs["Value"], add_w.inputs[1])

    r_sin = nt.nodes.new("ShaderNodeMath")
    r_sin.operation = "SINE"
    nt.links.new(add_w.outputs["Value"], r_sin.inputs[0])

    wave_norm = nt.nodes.new("ShaderNodeMapRange")
    wave_norm.inputs["From Min"].default_value = -1.0
    wave_norm.inputs["From Max"].default_value = 1.0
    nt.links.new(r_sin.outputs["Value"], wave_norm.inputs["Value"])

    # Mask ripples so only ~55% of ground has wind ripples, rest is compacted earth/pebbles
    ripple_mask = nt.nodes.new("ShaderNodeMapRange")
    ripple_mask.clamp = True
    ripple_mask.inputs["From Min"].default_value = 0.38
    ripple_mask.inputs["From Max"].default_value = 0.65
    nt.links.new(n_patch.outputs["Fac"], ripple_mask.inputs["Value"])

    # 3. Scattered desert pebbles & gravel (Voronoi F1, crisp small stones!)
    vor_peb = nt.nodes.new("ShaderNodeTexVoronoi")
    vor_peb.voronoi_dimensions = "4D"
    vor_peb.feature = "F1"
    vor_peb.inputs["Scale"].default_value = 24.0
    nt.links.new(vec3, vor_peb.inputs["Vector"])
    nt.links.new(sv, vor_peb.inputs["W"])

    peb_ramp = nt.nodes.new("ShaderNodeValToRGB")
    peb_ramp.color_ramp.elements[0].position = 0.0
    peb_ramp.color_ramp.elements[0].color = (1.0, 1.0, 1.0, 1.0)
    peb_ramp.color_ramp.elements[1].position = 0.26
    peb_ramp.color_ramp.elements[1].color = (0.0, 0.0, 0.0, 1.0)
    nt.links.new(vor_peb.outputs["Distance"], peb_ramp.inputs["Fac"])

    # 4. Subtle dry hardpan crack lines in non-rippled compacted patches
    vor_crk = nt.nodes.new("ShaderNodeTexVoronoi")
    vor_crk.voronoi_dimensions = "4D"
    vor_crk.feature = "DISTANCE_TO_EDGE"
    vor_crk.inputs["Scale"].default_value = 10.0
    nt.links.new(vec3, vor_crk.inputs["Vector"])
    nt.links.new(sv, vor_crk.inputs["W"])

    crk_ramp = nt.nodes.new("ShaderNodeValToRGB")
    crk_ramp.color_ramp.elements[0].position = 0.0
    crk_ramp.color_ramp.elements[0].color = (0.48, 0.40, 0.35, 1.0)
    crk_ramp.color_ramp.elements[1].position = 0.04
    crk_ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    nt.links.new(vor_crk.outputs["Distance"], crk_ramp.inputs["Fac"])

    # 5. Crisp fine mineral sand grain
    n_grain = nt.nodes.new("ShaderNodeTexNoise")
    n_grain.noise_dimensions = "4D"
    n_grain.inputs["Scale"].default_value = 42.0
    n_grain.inputs["Detail"].default_value = 12.0
    n_grain.inputs["Roughness"].default_value = 0.78
    nt.links.new(vec3, n_grain.inputs["Vector"])
    nt.links.new(sv, n_grain.inputs["W"])

    # Mix compacted earth (grain) -> patchy wind ripples
    m_rip = nt.nodes.new("ShaderNodeMix")
    m_rip.data_type = "FLOAT"
    nt.links.new(ripple_mask.outputs["Result"], m_rip.inputs["Factor"])
    nt.links.new(n_grain.outputs["Fac"], m_rip.inputs["A"])
    nt.links.new(wave_norm.outputs["Result"], m_rip.inputs["B"])

    m_base = nt.nodes.new("ShaderNodeMix")
    m_base.data_type = "FLOAT"
    m_base.inputs["Factor"].default_value = 0.35
    nt.links.new(m_rip.outputs["Result"], m_base.inputs["A"])
    nt.links.new(n_patch.outputs["Fac"], m_base.inputs["B"])

    # Rich DBZ warm golden-ochre desert ground palette
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.16
    ramp.color_ramp.elements[0].color = (0.34, 0.18, 0.075, 1.0)
    ramp.color_ramp.elements[1].position = 0.86
    ramp.color_ramp.elements[1].color = (0.52, 0.31, 0.135, 1.0)
    nt.links.new(m_base.outputs["Result"], ramp.inputs["Fac"])

    # Tint scattered pebbles (darker terracotta/sienna specks in gravel patches)
    peb_col = nt.nodes.new("ShaderNodeMix")
    peb_col.data_type = "RGBA"
    peb_col.inputs["B"].default_value = (0.28, 0.13, 0.055, 1.0)
    # Only show pebbles strongly in non-rippled gravel patches
    inv_rip = nt.nodes.new("ShaderNodeMath")
    inv_rip.operation = "SUBTRACT"
    inv_rip.inputs[0].default_value = 0.75
    nt.links.new(ripple_mask.outputs["Result"], inv_rip.inputs[1])

    peb_fac = nt.nodes.new("ShaderNodeMath")
    peb_fac.operation = "MULTIPLY"
    peb_fac.use_clamp = True
    nt.links.new(peb_ramp.outputs["Color"], peb_fac.inputs[0])
    nt.links.new(inv_rip.outputs["Value"], peb_fac.inputs[1])

    nt.links.new(peb_fac.outputs["Value"], peb_col.inputs["Factor"])
    nt.links.new(ramp.outputs["Color"], peb_col.inputs["A"])

    # Apply subtle dry earth cracks in compacted areas
    crk_mul = nt.nodes.new("ShaderNodeMix")
    crk_mul.data_type = "RGBA"
    crk_mul.blend_type = "MULTIPLY"
    nt.links.new(inv_rip.outputs["Value"], crk_mul.inputs["Factor"])
    nt.links.new(peb_col.outputs["Result"], crk_mul.inputs["A"])
    nt.links.new(crk_ramp.outputs["Color"], crk_mul.inputs["B"])
    nt.links.new(crk_mul.outputs["Result"], bsdf.inputs["Base Color"])

    bsdf.inputs["Roughness"].default_value = 0.89

    # Crisp normal combining ripples + pebbles + sand grit
    h1 = nt.nodes.new("ShaderNodeMix")
    h1.data_type = "FLOAT"
    h1.inputs["Factor"].default_value = 0.45
    nt.links.new(m_rip.outputs["Result"], h1.inputs["A"])
    nt.links.new(n_grain.outputs["Fac"], h1.inputs["B"])

    h2 = nt.nodes.new("ShaderNodeMix")
    h2.data_type = "FLOAT"
    nt.links.new(peb_fac.outputs["Value"], h2.inputs["Factor"])
    nt.links.new(h1.outputs["Result"], h2.inputs["A"])
    h2.inputs["B"].default_value = 1.0

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.48
    bump.inputs["Distance"].default_value = 0.04
    nt.links.new(h2.outputs["Result"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])


def _build_foliage_shader(mat, is_leaf=False):
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = 0.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tc = nt.nodes.new("ShaderNodeTexCoord")
    scale_u = 3.5 if not is_leaf else 2.4
    scale_v = 0.8 if not is_leaf else 2.4
    vec3, sv = _seamless_torus_coord(nt, tc.outputs["UV"], scale_u=scale_u, scale_v=scale_v)

    n = nt.nodes.new("ShaderNodeTexNoise")
    n.noise_dimensions = "4D"
    n.inputs["Scale"].default_value = 6.0 if not is_leaf else 9.0
    n.inputs["Detail"].default_value = 9.0
    n.inputs["Roughness"].default_value = 0.7
    nt.links.new(vec3, n.inputs["Vector"])
    nt.links.new(sv, n.inputs["W"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    if not is_leaf:
        ramp.color_ramp.elements[0].position = 0.25
        ramp.color_ramp.elements[0].color = (0.16, 0.09, 0.045, 1.0)
        ramp.color_ramp.elements[1].position = 0.78
        ramp.color_ramp.elements[1].color = (0.36, 0.23, 0.13, 1.0)
    else:
        ramp.color_ramp.elements[0].position = 0.22
        ramp.color_ramp.elements[0].color = (0.18, 0.26, 0.09, 1.0)
        ramp.color_ramp.elements[1].position = 0.78
        ramp.color_ramp.elements[1].color = (0.42, 0.48, 0.18, 1.0)
    nt.links.new(n.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.84

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.55 if not is_leaf else 0.35
    bump.inputs["Distance"].default_value = 0.04
    nt.links.new(n.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])


def _bake_shader_maps(name: str, builder_fn, res: int, tex_dir: Path, bake_roughness: bool = True) -> dict:
    scene = bpy.context.scene
    _set_cycles_bake(scene, samples=4)
    plane = _create_bake_plane()
    mat = bpy.data.materials.new(f"_BakeSrc_{name}")
    mat.use_nodes = True
    builder_fn(mat)
    plane.data.materials.append(mat)

    bpy.ops.object.select_all(action="DESELECT")
    plane.select_set(True)
    bpy.context.view_layer.objects.active = plane

    passes = [("basecolor", "DIFFUSE", "sRGB"), ("normal", "NORMAL", "Non-Color")]
    if bake_roughness:
        passes.append(("roughness", "ROUGHNESS", "Non-Color"))

    paths = {"roughness": None}
    for pass_name, bake_type, cspace in passes:
        out_path = tex_dir / f"{name}_{pass_name}.png"
        img = bpy.data.images.new(f"{name}_{pass_name}", width=res, height=res, alpha=False)
        img.colorspace_settings.name = cspace

        img_node = mat.node_tree.nodes.new("ShaderNodeTexImage")
        img_node.image = img
        mat.node_tree.nodes.active = img_node

        if bake_type == "DIFFUSE":
            scene.render.bake.use_pass_direct = False
            scene.render.bake.use_pass_indirect = False
            scene.render.bake.use_pass_color = True

        bpy.ops.object.bake(type=bake_type)
        img.filepath_raw = str(out_path)
        img.file_format = "PNG"
        img.save()
        mat.node_tree.nodes.remove(img_node)
        paths[pass_name] = out_path

    bpy.data.objects.remove(plane, do_unlink=True)
    bpy.data.materials.remove(mat)
    return paths


def _load_image(path: Path, cspace: str):
    img = bpy.data.images.load(str(path), check_existing=True)
    img.colorspace_settings.name = cspace
    return img


def make_pbr_export_material(
    name: str,
    tex_paths: dict,
    tile_uv: float = 1.0,
    cel_mode: bool = False,
    use_vertex_color: bool = True,
    normal_strength: float = 1.15,
) -> bpy.types.Material:
    """Create crisp AAA material multiplying 1024px tileable BaseColor with 'Col' vertex colors."""
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (tile_uv, tile_uv, tile_uv)
    nt.links.new(tc.outputs["UV"], mapping.inputs["Vector"])

    tex_bc = nt.nodes.new("ShaderNodeTexImage")
    tex_bc.image = _load_image(tex_paths["basecolor"], "sRGB")
    tex_bc.extension = "REPEAT"
    nt.links.new(mapping.outputs["Vector"], tex_bc.inputs["Vector"])

    tex_nm = nt.nodes.new("ShaderNodeTexImage")
    tex_nm.image = _load_image(tex_paths["normal"], "Non-Color")
    tex_nm.extension = "REPEAT"
    nt.links.new(mapping.outputs["Vector"], tex_nm.inputs["Vector"])

    nmap = nt.nodes.new("ShaderNodeNormalMap")
    nmap.inputs["Strength"].default_value = normal_strength
    nt.links.new(tex_nm.outputs["Color"], nmap.inputs["Color"])

    if use_vertex_color:
        vcol = nt.nodes.new("ShaderNodeAttribute")
        vcol.attribute_name = "Col"
        vc_mul = nt.nodes.new("ShaderNodeMix")
        vc_mul.data_type = "RGBA"
        vc_mul.blend_type = "MULTIPLY"
        vc_mul.inputs["Factor"].default_value = 1.0
        nt.links.new(tex_bc.outputs["Color"], vc_mul.inputs["A"])
        nt.links.new(vcol.outputs["Color"], vc_mul.inputs["B"])
        albedo_out = vc_mul.outputs["Result"]
    else:
        albedo_out = tex_bc.outputs["Color"]

    if not cel_mode:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        bsdf.inputs["Metallic"].default_value = 0.0
        bsdf.inputs["Specular IOR Level"].default_value = 0.25
        nt.links.new(albedo_out, bsdf.inputs["Base Color"])
        if tex_paths.get("roughness") is not None:
            tex_rg = nt.nodes.new("ShaderNodeTexImage")
            tex_rg.image = _load_image(tex_paths["roughness"], "Non-Color")
            tex_rg.extension = "REPEAT"
            nt.links.new(mapping.outputs["Vector"], tex_rg.inputs["Vector"])
            nt.links.new(tex_rg.outputs["Color"], bsdf.inputs["Roughness"])
        else:
            bsdf.inputs["Roughness"].default_value = 0.88
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    else:
        diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
        diff.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
        nt.links.new(nmap.outputs["Normal"], diff.inputs["Normal"])

        s2rgb = nt.nodes.new("ShaderNodeShaderToRGB")
        nt.links.new(diff.outputs["BSDF"], s2rgb.inputs["Shader"])

        cel_ramp = nt.nodes.new("ShaderNodeValToRGB")
        cr = cel_ramp.color_ramp
        cr.interpolation = "LINEAR"
        cr.elements[0].position = 0.22
        cr.elements[0].color = (0.38, 0.22, 0.19, 1.0)
        cr.elements[1].position = 0.72
        cr.elements[1].color = (0.98, 0.93, 0.85, 1.0)
        e_mid = cr.elements.new(0.30)
        e_mid.color = (0.74, 0.62, 0.54, 1.0)
        e_hi = cr.elements.new(0.62)
        e_hi.color = (0.85, 0.75, 0.67, 1.0)
        nt.links.new(s2rgb.outputs["Color"], cel_ramp.inputs["Fac"])

        mul = nt.nodes.new("ShaderNodeMix")
        mul.data_type = "RGBA"
        mul.blend_type = "MULTIPLY"
        mul.inputs["Factor"].default_value = 1.0
        nt.links.new(albedo_out, mul.inputs["A"])
        nt.links.new(cel_ramp.outputs["Color"], mul.inputs["B"])

        lw = nt.nodes.new("ShaderNodeLayerWeight")
        lw.inputs["Blend"].default_value = 0.22
        rim_ramp = nt.nodes.new("ShaderNodeValToRGB")
        rim_ramp.color_ramp.elements[0].position = 0.76
        rim_ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
        rim_ramp.color_ramp.elements[1].position = 0.88
        rim_ramp.color_ramp.elements[1].color = (0.20, 0.14, 0.08, 1.0)
        nt.links.new(lw.outputs["Facing"], rim_ramp.inputs["Fac"])

        add_rim = nt.nodes.new("ShaderNodeMix")
        add_rim.data_type = "RGBA"
        add_rim.blend_type = "ADD"
        add_rim.inputs["Factor"].default_value = 0.55
        nt.links.new(mul.outputs["Result"], add_rim.inputs["A"])
        nt.links.new(rim_ramp.outputs["Color"], add_rim.inputs["B"])

        cam_data = nt.nodes.new("ShaderNodeCameraData")
        haze_map = nt.nodes.new("ShaderNodeMapRange")
        haze_map.clamp = True
        haze_map.inputs["From Min"].default_value = 650.0
        haze_map.inputs["From Max"].default_value = 3200.0
        haze_map.inputs["To Min"].default_value = 0.0
        haze_map.inputs["To Max"].default_value = 0.34
        nt.links.new(cam_data.outputs["View Z Depth"], haze_map.inputs["Value"])

        haze_mix = nt.nodes.new("ShaderNodeMix")
        haze_mix.data_type = "RGBA"
        haze_mix.blend_type = "MIX"
        haze_mix.inputs["B"].default_value = (0.72, 0.77, 0.85, 1.0)
        nt.links.new(haze_map.outputs["Result"], haze_mix.inputs["Factor"])
        nt.links.new(add_rim.outputs["Result"], haze_mix.inputs["A"])

        emis = nt.nodes.new("ShaderNodeEmission")
        emis.inputs["Strength"].default_value = 1.0
        nt.links.new(haze_mix.outputs["Result"], emis.inputs["Color"])
        nt.links.new(emis.outputs["Emission"], out.inputs["Surface"])

    return mat


def bake_all_base_textures(tex_dir: Path) -> dict:
    """Bake crisp 1024x1024 seamless textures for rocks/terrain and 512x512 for foliage."""
    tex_dir.mkdir(parents=True, exist_ok=True)
    baked = {}
    baked["rock_strata"] = _bake_shader_maps("rock_strata", lambda m: _build_rock_strata_shader(m, False), 1024, tex_dir, bake_roughness=True)
    baked["rock_fractured"] = _bake_shader_maps("rock_fractured", lambda m: _build_rock_strata_shader(m, True), 1024, tex_dir, bake_roughness=True)
    baked["sand_plain"] = _bake_shader_maps("sand_plain", _build_sand_shader, 1024, tex_dir, bake_roughness=False)
    baked["foliage_bark"] = _bake_shader_maps("foliage_bark", lambda m: _build_foliage_shader(m, False), 512, tex_dir, bake_roughness=False)
    baked["foliage_leaf"] = _bake_shader_maps("foliage_leaf", lambda m: _build_foliage_shader(m, True), 512, tex_dir, bake_roughness=False)
    return baked
