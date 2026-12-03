import bpy
import math
import os

# Reset scene
bpy.ops.wm.read_factory_settings(use_empty=True)

# Create a collection for Gryphon
col = bpy.data.collections.new("Gryphon_Shanks_Sword")
bpy.context.scene.collection.children.link(col)

def create_material(name, color, roughness=0.3, metallic=0.9, emission_color=(0,0,0,1), emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs['Base Color'].default_value = color
        bsdf.inputs['Roughness'].default_value = roughness
        bsdf.inputs['Metallic'].default_value = metallic
        if 'Emission Color' in bsdf.inputs:
            bsdf.inputs['Emission Color'].default_value = emission_color
            bsdf.inputs['Emission Strength'].default_value = emission_strength
    return mat

# Materials
mat_steel = create_material("Steel_Blade", (0.85, 0.88, 0.92, 1.0), roughness=0.2, metallic=0.95)
mat_edge = create_material("Hamon_Edge", (0.95, 0.98, 1.0, 1.0), roughness=0.1, metallic=0.98)
mat_gold = create_material("Ornament_Gold", (1.0, 0.78, 0.18, 1.0), roughness=0.25, metallic=0.9)
mat_dark_gold = create_material("Dark_Gold", (0.7, 0.52, 0.12, 1.0), roughness=0.35, metallic=0.85)
mat_leather_wrap = create_material("Green_Leather", (0.1, 0.35, 0.22, 1.0), roughness=0.7, metallic=0.05)
mat_leather_base = create_material("Dark_Handle", (0.05, 0.15, 0.1, 1.0), roughness=0.8, metallic=0.0)
mat_sheath_wood = create_material("Sheath_Black", (0.05, 0.05, 0.06, 1.0), roughness=0.4, metallic=0.1)
mat_ruby = create_material("Ruby_Gem", (0.85, 0.05, 0.1, 1.0), roughness=0.15, metallic=0.3)

parts = []

# --- 1. LAME (Curved Pirate Saber / Cutlass) ---
# Shanks' Gryphon has a single-edged curved cutlass blade with distinct spine & edge
blade_mesh = bpy.data.meshes.new("BladeMesh")
blade_obj = bpy.data.objects.new("Blade", blade_mesh)
col.objects.link(blade_obj)
parts.append(blade_obj)

# Build blade profiles along curve
verts = []
faces = []

# 12 cross-sections along blade curve
num_slices = 14
curve_factor = 0.04
length = 4.2
base_width = 0.26
thickness = 0.05

for i in range(num_slices):
    t = i / (num_slices - 1)
    z = t * length
    y_curve = math.pow(t, 1.7) * 0.45  # Backward curve
    
    # Width tapers slightly then tapers sharply at point
    if t < 0.75:
        w = base_width * (1.0 - t * 0.1)
        th = thickness * (1.0 - t * 0.15)
    else:
        tip_t = (t - 0.75) / 0.25
        w = base_width * 0.925 * (1.0 - tip_t * 0.85)
        th = thickness * 0.85 * (1.0 - tip_t * 0.8)

    # 4 vertices per slice: Spine (Back), Left flank, Edge (Front), Right flank
    # Back is -Y, Edge is +Y
    p_spine = (0, y_curve - w * 0.4, z)
    p_left  = (-th, y_curve, z)
    p_edge  = (0, y_curve + w * 0.6, z)
    p_right = (th, y_curve, z)

    verts.extend([p_spine, p_left, p_edge, p_right])

# Connect slices with quad faces
for i in range(num_slices - 1):
    base = i * 4
    n_base = (i + 1) * 4
    # Face 0: spine to left
    faces.append((base + 0, n_base + 0, n_base + 1, base + 1))
    # Face 1: left to edge
    faces.append((base + 1, n_base + 1, n_base + 2, base + 2))
    # Face 2: edge to right
    faces.append((base + 2, n_base + 2, n_base + 3, base + 3))
    # Face 3: right to spine
    faces.append((base + 3, n_base + 3, n_base + 0, base + 0))

# Cap base & tip
faces.append((0, 3, 2, 1))
last = (num_slices - 1) * 4
# Tip point
tip_pt_idx = len(verts)
verts.append((0, math.pow(1.0, 1.7) * 0.45 + 0.06, length + 0.2))
faces.append((last + 0, last + 1, tip_pt_idx))
faces.append((last + 1, last + 2, tip_pt_idx))
faces.append((last + 2, last + 3, tip_pt_idx))
faces.append((last + 3, last + 0, tip_pt_idx))

blade_mesh.from_pydata(verts, [], faces)
blade_mesh.update()
blade_obj.data.materials.append(mat_steel)

# Habaki (Blade collar at base)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.01, 0.06))
habaki = bpy.context.active_object
habaki.name = "Habaki"
habaki.scale = (0.09, 0.16, 0.12)
habaki.data.materials.append(mat_gold)
col.objects.link(habaki)
bpy.context.scene.collection.objects.unlink(habaki)
parts.append(habaki)

# --- 2. GARDE (Tsuba / Pirate D-Guard / Shanks' Large Oval Crossguard) ---
# Shanks' Gryphon features a magnificent golden oval guard + curved knuckle bow
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.38, depth=0.06, location=(0, 0, -0.01))
guard = bpy.context.active_object
guard.name = "Crossguard_Oval"
guard.scale = (0.75, 1.15, 1.0)
guard.data.materials.append(mat_gold)
col.objects.link(guard)
bpy.context.scene.collection.objects.unlink(guard)
parts.append(guard)

# Guard ornamental rim
bpy.ops.mesh.primitive_torus_add(major_segments=20, minor_segments=8, major_radius=0.4, minor_radius=0.035, location=(0,0,-0.01))
guard_rim = bpy.context.active_object
guard_rim.name = "Guard_Rim"
guard_rim.scale = (0.75, 1.15, 1.0)
guard_rim.data.materials.append(mat_dark_gold)
col.objects.link(guard_rim)
bpy.context.scene.collection.objects.unlink(guard_rim)
parts.append(guard_rim)

# Knuckle Bow (D-Guard arc from crossguard to pommel)
# Using a curved path/torus segment or multi-segment cylinder
bow_verts = []
bow_faces = []
bow_segs = 12
r_tube = 0.038
bow_h = 1.35
bow_y = 0.42

for i in range(bow_segs + 1):
    ang = math.pi * (i / bow_segs)
    # semi-ellipse profile in Y-Z
    zy = -math.sin(ang) * bow_y
    zz = - (i / bow_segs) * bow_h
    # outward bulge
    y_pos = zy - 0.12 * math.sin(ang)
    
    # circle of 6 points around tube
    for k in range(6):
        c_ang = 2 * math.pi * (k / 6)
        vx = math.cos(c_ang) * r_tube
        vy = y_pos + math.sin(c_ang) * r_tube * 0.8
        vz = zz
        bow_verts.append((vx, vy, vz))

for i in range(bow_segs):
    b = i * 6
    nb = (i + 1) * 6
    for k in range(6):
        nk = (k + 1) % 6
        bow_faces.append((b + k, nb + k, nb + nk, b + nk))

bow_mesh = bpy.data.meshes.new("KnuckleBowMesh")
bow_mesh.from_pydata(bow_verts, [], bow_faces)
bow_mesh.update()
bow_obj = bpy.data.objects.new("KnuckleBow", bow_mesh)
bow_obj.data.materials.append(mat_gold)
col.objects.link(bow_obj)
parts.append(bow_obj)

# --- 3. POIGNÉE (Grip) ---
# Ergonomic textured pirate saber hilt
bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.075, depth=1.2, location=(0, 0, -0.65))
grip = bpy.context.active_object
grip.name = "Handle_Grip"
grip.scale = (0.75, 1.1, 1.0)
grip.data.materials.append(mat_leather_wrap)
col.objects.link(grip)
bpy.context.scene.collection.objects.unlink(grip)
parts.append(grip)

# Decorative Gold Rings around grip (Pirate wrapping bands)
for ring_i in range(5):
    z_pos = -0.22 - ring_i * 0.21
    bpy.ops.mesh.primitive_torus_add(major_segments=14, minor_segments=6, major_radius=0.088, minor_radius=0.016, location=(0, 0, z_pos))
    ring_obj = bpy.context.active_object
    ring_obj.name = f"Grip_Band_{ring_i+1}"
    ring_obj.scale = (0.75, 1.1, 1.0)
    ring_obj.data.materials.append(mat_gold)
    col.objects.link(ring_obj)
    bpy.context.scene.collection.objects.unlink(ring_obj)
    parts.append(ring_obj)

# --- 4. POMMEAU (Pommel) ---
# Shanks' spherical/crown gold pommel with engraved cap
bpy.ops.mesh.primitive_uv_sphere_add(segments=14, ring_count=8, radius=0.15, location=(0, 0, -1.33))
pommel = bpy.context.active_object
pommel.name = "Pommel_Ball"
pommel.scale = (0.85, 1.1, 0.9)
pommel.data.materials.append(mat_gold)
col.objects.link(pommel)
bpy.context.scene.collection.objects.unlink(pommel)
parts.append(pommel)

# Pommel Jewel / Cap
bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.07, depth=0.06, location=(0, 0, -1.45))
pommel_cap = bpy.context.active_object
pommel_cap.name = "Pommel_Gem"
pommel_cap.data.materials.append(mat_ruby)
col.objects.link(pommel_cap)
bpy.context.scene.collection.objects.unlink(pommel_cap)
parts.append(pommel_cap)

# --- 5. FOURREAU (Saya / Sheath) ---
# A stylish pirate sheath beside the sword
sheath_verts = []
sheath_faces = []
sheath_slices = 14

for i in range(sheath_slices):
    t = i / (sheath_slices - 1)
    z = t * (length * 1.02)
    y_curve = math.pow(t, 1.7) * 0.45
    sw = 0.16 * (1.0 - t * 0.15)
    sth = 0.07 * (1.0 - t * 0.15)
    
    # 8 points around elliptical cross section
    # Offset in X by +0.7m so it's beautifully displayed side-by-side
    x_off = 0.65
    for k in range(8):
        ang = 2 * math.pi * (k / 8)
        vx = x_off + math.cos(ang) * sth
        vy = y_curve + math.sin(ang) * sw
        vz = z - 0.05
        sheath_verts.append((vx, vy, vz))

for i in range(sheath_slices - 1):
    b = i * 8
    nb = (i + 1) * 8
    for k in range(8):
        nk = (k + 1) % 8
        sheath_faces.append((b + k, nb + k, nb + nk, b + nk))

# Cap bottom of sheath
b_last = (sheath_slices - 1) * 8
for k in range(6):
    sheath_faces.append((b_last, b_last + k + 1, b_last + k + 2))

sheath_mesh = bpy.data.meshes.new("SheathMesh")
sheath_mesh.from_pydata(sheath_verts, [], sheath_faces)
sheath_mesh.update()
sheath_obj = bpy.data.objects.new("Sheath", sheath_mesh)
sheath_obj.data.materials.append(mat_sheath_wood)
col.objects.link(sheath_obj)
parts.append(sheath_obj)

# Sheath gold fittings (Kojiri, Kurikata bands)
for band_z, b_scale in [(0.15, 1.05), (1.2, 1.02), (2.4, 0.98), (4.15, 0.88)]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.12 * b_scale, depth=0.15, location=(0.65, math.pow((band_z/length), 1.7)*0.45, band_z))
    s_band = bpy.context.active_object
    s_band.name = f"Sheath_Band_{band_z}"
    s_band.scale = (0.7, 1.4, 1.0)
    s_band.data.materials.append(mat_gold)
    col.objects.link(s_band)
    bpy.context.scene.collection.objects.unlink(s_band)
    parts.append(s_band)

# Select all sword parts and smooth shading appropriately
for p in parts:
    try:
        p.select_set(True)
        bpy.context.view_layer.objects.active = p
        bpy.ops.object.shade_smooth()
    except Exception as e:
        pass

# Setup lighting & camera for instant beautiful full view
# The sword spans Z from -1.45 to +4.4. Midpoint is at Z = 1.5.
# Let's frame the camera pointing directly towards (0.3, 0.2, 1.5)
cam_x, cam_y, cam_z = 3.2, -6.5, 2.2
target_x, target_y, target_z = 0.35, 0.2, 1.5

dx = target_x - cam_x
dy = target_y - cam_y
dz = target_z - cam_z

dist_xy = math.sqrt(dx*dx + dy*dy)
rot_z = -math.atan2(dx, dy)
rot_x = math.atan2(dz, dist_xy) + math.pi/2

bpy.ops.object.camera_add(location=(cam_x, cam_y, cam_z), rotation=(rot_x, 0, rot_z))
cam = bpy.context.active_object
cam.data.lens = 32
bpy.context.scene.camera = cam

bpy.ops.object.light_add(type='SUN', location=(5, -6, 8))
sun = bpy.context.active_object
sun.data.energy = 5.0
sun.data.color = (1.0, 0.95, 0.88)

bpy.ops.object.light_add(type='POINT', location=(-3.0, 2.5, 2.0))
rim_light = bpy.context.active_object
rim_light.data.energy = 150.0
rim_light.data.color = (0.7, 0.85, 1.0)

# Set world background if present
if not bpy.context.scene.world:
    bpy.context.scene.world = bpy.data.worlds.new("World")
try:
    bpy.context.scene.world.use_nodes = True
    bg = bpy.context.scene.world.node_tree.nodes.get('Background')
    if bg:
        bg.inputs['Color'].default_value = (0.04, 0.05, 0.07, 1.0)
except Exception:
    pass

# Export paths
export_dir = r"C:\Users\jawad\Documents\gemini\shanks_saber_gryphon"
os.makedirs(export_dir, exist_ok=True)

blend_path = os.path.join(export_dir, "gryphon_shanks.blend")
obj_path = os.path.join(export_dir, "gryphon_shanks.obj")
glb_path = os.path.join(export_dir, "gryphon_shanks.glb")

# Save .blend
bpy.ops.wm.save_as_mainfile(filepath=blend_path)
print(f"Saved BLEND: {blend_path}")

# Export OBJ
try:
    bpy.ops.wm.obj_export(filepath=obj_path)
except Exception:
    bpy.ops.export_scene.obj(filepath=obj_path)
print(f"Saved OBJ: {obj_path}")

# Export GLB / GLTF
try:
    bpy.ops.export_scene.gltf(filepath=glb_path, export_format='GLB')
    print(f"Saved GLB: {glb_path}")
except Exception as e:
    print(f"GLTF export skipped: {e}")

print("DONE_ALL_EXPORTS")
