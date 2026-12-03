import bpy, math, os, json

OUT_DIR = "C:/Users/jawad/Documents/Codex/2026-12-02/va/work/JRPG_DojoApproach_20261203"
OUT_GLB = os.path.join(OUT_DIR, "JRPG_DojoApproach.glb")
SAND_IMAGE = "C:/Users/jawad/Documents/Codex/2026-12-02/va/work/JRPG_EmberLobby_sandstone.png"

os.makedirs(OUT_DIR, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 1.0

groups = {key: [] for key in ("stone", "gold", "cyan")}
mats = {}

def basic(name, color, metal=0.0, rough=0.5, emission=None, strength=0.0):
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

def sandstone(path):
    mat = basic("MAT_Approach_Generated_Sandstone", (0.72, 0.60, 0.40), 0.0, 0.82)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    image = bpy.data.images.load(path, check_existing=True)
    image.pack()
    node = mat.node_tree.nodes.new("ShaderNodeTexImage")
    node.name = "Generated_Sandstone_Albedo"
    node.image = image
    mat.node_tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    return mat

mats["stone"] = sandstone(SAND_IMAGE)
mats["gold"] = basic("MAT_Approach_Aged_Gold", (0.68, 0.43, 0.12), 0.65, 0.29)
mats["cyan"] = basic("MAT_Approach_Cyan_Energy", (0.02, 0.34, 0.43), 0.12, 0.24, (0.02, 0.64, 0.84), 1.4)

def finish(obj, name, key, bevel=0.0):
    obj.name = name
    obj.data.materials.clear()
    obj.data.materials.append(mats[key])
    if bevel:
        mod = obj.modifiers.new("Soft_Cut_Stone_Edges", "BEVEL")
        mod.width = min(bevel, min(obj.dimensions) * 0.2)
        mod.segments = 2
    groups[key].append(obj)
    return obj

def box(name, loc, dims, key, bevel=0.0, rot_z=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(0, 0, rot_z))
    obj = bpy.context.object
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(obj, name, key, bevel)

# Four thick, beveled slabs bridge the dojo threshold to the existing lobby steps.
# Source -Y becomes Roblox +Z, so the path's spawn-facing end is the source -Y end.
centers_y = (-1.65, -0.55, 0.55, 1.65)
for index, y in enumerate(centers_y, start=1):
    box("Approach_Paver_%02d" % index, (0, y, 0.09), (3.4, 0.80, 0.18), "stone", 0.055)
    box("Paver_Rune_%02d" % index, (0, y, 0.198), (0.50, 0.09, 0.035), "cyan", 0.018,
        math.radians(45 if index % 2 else -45))

# Gold edge tracks make the route readable without creating collidable lips.
for x in (-1.55, 1.55):
    box("Gold_Wayfinding_Track", (x, 0, 0.195), (0.055, 4.03, 0.035), "gold", 0.015)

# A wider, shallow threshold plate visually ties the pavers to the raised dojo deck.
box("Dojo_Threshold", (0, 2.16, 0.075), (3.9, 0.40, 0.15), "stone", 0.045)
box("Threshold_Cyan_Marker", (0, 2.16, 0.173), (0.72, 0.10, 0.035), "cyan", 0.015)

def uv_world(obj, scale=0.34):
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

export_objects = [
    join_group("stone", "ApproachStone", True),
    join_group("gold", "ApproachGold", False),
    join_group("cyan", "ApproachCyanRunes", False),
]

all_vertices = []
meshes = []
for obj in export_objects:
    world_vertices = [obj.matrix_world @ vertex.co for vertex in obj.data.vertices]
    all_vertices.extend(world_vertices)
    meshes.append({
        "name": obj.name,
        "triangles": sum(len(poly.vertices) - 2 for poly in obj.data.polygons),
        "dimensions_m": [round(value, 4) for value in obj.dimensions],
        "material": obj.data.materials[0].name,
    })

mins = [min(vertex[axis] for vertex in all_vertices) for axis in range(3)]
maxs = [max(vertex[axis] for vertex in all_vertices) for axis in range(3)]
bounds = [round(maxs[axis] - mins[axis], 4) for axis in range(3)]
metadata = {
    "mesh_count": len(export_objects),
    "meshes": meshes,
    "bounds_m": bounds,
    "expected_studs_at_1m_equals_3_571_studs": [round(value * 3.571, 2) for value in bounds],
    "materials": ["Generated sandstone texture", "aged gold inlay", "cyan energy runes"],
    "orientation": "Spawn-facing path runs toward source -Y, expected Roblox +Z.",
    "geometry_notes": "Four closed, beveled stone pavers and a low threshold; all groups triangulated, no n-gons.",
}
with open(os.path.join(OUT_DIR, "JRPG_DojoApproach_metadata.json"), "w", encoding="utf-8") as handle:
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
