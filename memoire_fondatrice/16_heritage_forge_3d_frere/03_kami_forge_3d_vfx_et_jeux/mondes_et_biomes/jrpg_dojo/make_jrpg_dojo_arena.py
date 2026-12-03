import bpy, math, os, json

OUT_DIR = "C:/Users/jawad/Documents/Codex/2026-12-02/va/work/JRPG_DojoArena_20261203"
OUT_GLB = os.path.join(OUT_DIR, "JRPG_DojoArena.glb")
SAND_IMAGE = "C:/Users/jawad/Documents/Codex/2026-12-02/va/work/JRPG_EmberLobby_sandstone.png"

os.makedirs(OUT_DIR, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 1.0

groups = {k: [] for k in ("floor", "stone", "dark", "gold", "cyan", "violet")}
mats = {}

def basic(name, color, metal=0.0, rough=0.55, emission=None, strength=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    if emission:
        try:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1)
            bsdf.inputs["Emission Strength"].default_value = strength
        except Exception:
            pass
    return mat

def texmat(name, path, rough=0.82):
    mat = basic(name, (0.72, 0.60, 0.40), 0.0, rough)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    image = bpy.data.images.load(path, check_existing=True)
    image.pack()
    node = mat.node_tree.nodes.new("ShaderNodeTexImage")
    node.name = name + "_Albedo"
    node.image = image
    mat.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    return mat

mats["floor"] = texmat("MAT_Dojo_Generated_Sandstone", SAND_IMAGE)
mats["stone"] = texmat("MAT_Dojo_Chiseled_Sandstone", SAND_IMAGE, 0.76)
mats["dark"] = basic("MAT_Dojo_Obsidian", (0.025, 0.033, 0.070), 0.42, 0.30)
mats["gold"] = basic("MAT_Dojo_Aged_Gold", (0.66, 0.39, 0.105), 0.68, 0.27)
mats["cyan"] = basic("MAT_Dojo_Cyan_Energy", (0.015, 0.31, 0.42), 0.12, 0.22, (0.015, 0.62, 0.82), 1.5)
mats["violet"] = basic("MAT_Dojo_Violet_Energy", (0.20, 0.035, 0.48), 0.16, 0.23, (0.33, 0.025, 0.85), 1.35)

def finish(obj, name, key, bevel=0.0, smooth=False):
    obj.name = name
    obj.data.materials.clear()
    obj.data.materials.append(mats[key])
    if bevel:
        mod = obj.modifiers.new("Hand_Cut_Edges", "BEVEL")
        mod.width = min(bevel, min(obj.dimensions) * 0.2)
        mod.segments = 2
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
    groups[key].append(obj)
    return obj

def box(name, loc, dims, key, bevel=0.035, rot_z=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(0, 0, rot_z))
    obj = bpy.context.object
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, name, key, bevel)

def cylinder(name, loc, radius, depth, key, vertices=96, bevel=0.025):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    return finish(bpy.context.object, name, key, bevel)

def torus(name, loc, radius, minor, key, segments=64, minor_segments=8):
    bpy.ops.mesh.primitive_torus_add(major_segments=segments, minor_segments=minor_segments,
        major_radius=radius, minor_radius=minor, location=loc)
    return finish(bpy.context.object, name, key, 0, True)

def cone(name, loc, lower_radius, upper_radius, depth, key, vertices=8):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=lower_radius, radius2=upper_radius,
        depth=depth, location=loc)
    return finish(bpy.context.object, name, key, 0.015)

def star_prism(name, center_x, center_y, center_z, outer_radius, inner_radius, thickness, points, key):
    outline = []
    for i in range(points * 2):
        angle = math.pi * i / points + math.pi / 2
        radius = outer_radius if i % 2 == 0 else inner_radius
        outline.append((center_x + math.cos(angle) * radius, center_y + math.sin(angle) * radius))
    count = len(outline)
    front_z = center_z + thickness / 2
    back_z = center_z - thickness / 2
    verts = [(x, y, front_z) for x, y in outline] + [(x, y, back_z) for x, y in outline]
    front_center = len(verts)
    verts.append((center_x, center_y, front_z))
    back_center = len(verts)
    verts.append((center_x, center_y, back_z))
    faces = []
    for i in range(count):
        j = (i + 1) % count
        faces.append((front_center, i, j))
        faces.append((back_center, count + j, count + i))
        faces.append((i, count + i, count + j, j))
    mesh = bpy.data.meshes.new(name + "_Mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    return finish(obj, name, key)

# Round raised sparring deck. Bottom is at Blender Z=0 for clean placement in Studio.
cylinder("Dojo_Foundation", (0, 0, 0.145), 4.90, 0.29, "floor", 128, 0.045)
cylinder("Dojo_Sandstone_Top", (0, 0, 0.345), 4.64, 0.13, "floor", 128, 0.03)

# Dark central seal and concentric energy filigree.
cylinder("Dojo_Seal_Inset", (0, 0, 0.455), 1.72, 0.10, "dark", 96, 0.018)
torus("Seal_Outer_Gold_Ring", (0, 0, 0.515), 1.54, 0.052, "gold", 72, 8)
torus("Seal_Inner_Cyan_Ring", (0, 0, 0.520), 1.12, 0.036, "cyan", 72, 8)
star_prism("Eightfold_Suncrest", 0, 0, 0.55, 1.02, 0.54, 0.075, 8, "gold")
star_prism("Inner_Chakra_Star", 0, 0, 0.607, 0.53, 0.30, 0.045, 8, "cyan")
cylinder("Seal_Center_Gem", (0, 0, 0.657), 0.19, 0.10, "violet", 12, 0.01)

# Faceted radial markers: sixteen inlaid slashes around the fighting circle.
for i in range(16):
    angle = 2 * math.pi * i / 16
    x = 3.47 * math.cos(angle)
    y = 3.47 * math.sin(angle)
    color_key = "cyan" if i % 4 == 0 else ("violet" if i % 4 == 2 else "gold")
    box("Rune_Inlay_%02d" % i, (x, y, 0.447), (0.56, 0.13, 0.035), color_key,
        0.018, angle + math.pi / 2)

# Outer rings add a readable arena boundary and catch the gate's gold/cyan palette.
torus("Outer_Gold_Arena_Rim", (0, 0, 0.37), 4.68, 0.080, "gold", 80, 8)
torus("Inner_Cyan_Arena_Rim", (0, 0, 0.48), 4.22, 0.034, "cyan", 80, 8)
torus("Seal_Whisper_Ring", (0, 0, 0.49), 2.03, 0.022, "violet", 72, 6)

# Four compact stone pillars frame the duel without blocking the center.
for i, angle in enumerate((0, math.pi / 2, math.pi, 3 * math.pi / 2)):
    x = 4.13 * math.cos(angle)
    y = 4.13 * math.sin(angle)
    box("Pillar_Foot_%02d" % i, (x, y, 0.55), (0.78, 0.78, 0.30), "stone", 0.075)
    box("Pillar_Shaft_%02d" % i, (x, y, 1.27), (0.52, 0.52, 1.24), "stone", 0.065)
    box("Pillar_Crown_%02d" % i, (x, y, 1.96), (0.82, 0.82, 0.20), "stone", 0.055)
    # Cyan faces the arena centre; each post gets a small vertical light seam.
    inset_x = x - math.cos(angle) * 0.274
    inset_y = y - math.sin(angle) * 0.274
    box("Pillar_Cyan_Seam_%02d" % i, (inset_x, inset_y, 1.27), (0.075, 0.06, 0.76), "cyan", 0.025, angle)
    cone("Pillar_Crystal_%02d" % i, (x, y, 2.29), 0.28, 0.055, 0.58,
        "violet" if i % 2 == 0 else "cyan", 8)

# A distinct double gold notch marks the spawn-facing edge (source -Y, expected Roblox +Z).
box("Entrance_Notch_Left", (-0.42, -4.43, 0.465), (0.46, 0.13, 0.055), "gold", 0.018)
box("Entrance_Notch_Right", (0.42, -4.43, 0.465), (0.46, 0.13, 0.055), "gold", 0.018)
cone("Entrance_Cyan_Keystone", (0, -4.42, 0.60), 0.22, 0.035, 0.30, "cyan", 6)

def uv_world(obj, scale=0.31):
    if not obj.data.uv_layers:
        obj.data.uv_layers.new(name="GeneratedUV")
    uv_data = obj.data.uv_layers.active.data
    for poly in obj.data.polygons:
        normal = poly.normal
        axis = max(range(3), key=lambda k: abs(normal[k]))
        axes = (1, 2) if axis == 0 else ((0, 2) if axis == 1 else (0, 1))
        for loop_index in poly.loop_indices:
            co = obj.data.vertices[obj.data.loops[loop_index].vertex_index].co
            uv_data[loop_index].uv = (co[axes[0]] * scale, co[axes[1]] * scale)

def join_group(key, name, textured=False):
    objects = groups[key]
    if not objects:
        return None
    for obj in objects:
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        triangulate = obj.modifiers.new("Triangulate_for_Roblox", "TRIANGULATE")
        triangulate.quad_method = "BEAUTY"
        triangulate.ngon_method = "BEAUTY"
        for modifier in list(obj.modifiers):
            bpy.ops.object.modifier_apply(modifier=modifier.name)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        obj.select_set(False)
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    if len(objects) > 1:
        bpy.ops.object.join()
    merged = bpy.context.object
    merged.name = name
    merged.data.name = name + "_Mesh"
    merged.data.materials.clear()
    merged.data.materials.append(mats[key])
    for poly in merged.data.polygons:
        poly.material_index = 0
    if textured:
        uv_world(merged)
    return merged

export_objects = []
for key, name, textured in [
    ("floor", "DojoStoneFloor", True),
    ("stone", "DojoPillars", True),
    ("dark", "DojoObsidianSeal", False),
    ("gold", "DojoGoldInlay", False),
    ("cyan", "DojoCyanRunes", False),
    ("violet", "DojoVioletCrystals", False),
]:
    merged = join_group(key, name, textured)
    if merged:
        export_objects.append(merged)

all_world_vertices = []
mesh_report = []
for obj in export_objects:
    world_vertices = [obj.matrix_world @ vertex.co for vertex in obj.data.vertices]
    all_world_vertices.extend(world_vertices)
    mesh_report.append({
        "name": obj.name,
        "triangles": sum(len(poly.vertices) - 2 for poly in obj.data.polygons),
        "vertices": len(obj.data.vertices),
        "dimensions_m": [round(value, 4) for value in obj.dimensions],
        "material": obj.data.materials[0].name if obj.data.materials else None,
    })

mins = [min(vertex[axis] for vertex in all_world_vertices) for axis in range(3)]
maxs = [max(vertex[axis] for vertex in all_world_vertices) for axis in range(3)]
bounds = [round(maxs[axis] - mins[axis], 4) for axis in range(3)]
metadata = {
    "mesh_count": len(export_objects),
    "meshes": mesh_report,
    "bounds_m": bounds,
    "expected_studs_at_1m_equals_3_571_studs": [round(value * 3.571, 2) for value in bounds],
    "asymmetric_front": "Two gold entrance notches and one cyan keystone sit on source -Y; expected Roblox +Z toward the DesertSpawn.",
    "textures": [SAND_IMAGE],
    "geometry_notes": "All mesh groups are closed, thick geometry; no n-gons; bevel modifiers are applied before export.",
}
with open(os.path.join(OUT_DIR, "JRPG_DojoArena_metadata.json"), "w", encoding="utf-8") as handle:
    json.dump(metadata, handle, indent=2)

bpy.ops.object.select_all(action="DESELECT")
for obj in export_objects:
    obj.select_set(True)
bpy.context.view_layer.objects.active = export_objects[0]
bpy.ops.export_scene.gltf(
    filepath=OUT_GLB,
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_cameras=False,
    export_lights=False,
    export_materials="EXPORT",
    export_image_format="AUTO",
    export_jpeg_quality=92,
    export_image_quality=92,
    export_extras=False,
)
print("EXPORT_PATH", OUT_GLB)
print("METADATA", json.dumps(metadata))
print("GLB_BYTES", os.path.getsize(OUT_GLB))
