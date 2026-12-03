"""Génère un monstre sculpté en maillage continu dans Blender 4.5+.

Lancer : blender -b --python creer_le_veilleur.py
Les cartes de peau utilisées sont des images, stockées dans ./Textures/.
"""

import bpy
import math
from pathlib import Path
from mathutils import Vector

OUT = Path(__file__).resolve().parent
TEX = OUT / "Textures"
BLEND_PATH = OUT / "Le_Veilleur_des_Failles.blend"
GLB_PATH = OUT / "Le_Veilleur_des_Failles.glb"
PREVIEW_PATH = OUT / "Le_Veilleur_des_Failles.png"
CLAY_PATH = OUT / "Veilleur_argile_neutre.png"
FACE_PATH = OUT / "Veilleur_visage_detail.png"
BACK_PATH = OUT / "Veilleur_dos_detail.png"


def reset_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    for collection in list(bpy.data.collections):
        if collection.users == 0:
            bpy.data.collections.remove(collection)
    for material in list(bpy.data.materials):
        if material.users == 0:
            bpy.data.materials.remove(material)
    for mesh in list(bpy.data.meshes):
        if mesh.users == 0:
            bpy.data.meshes.remove(mesh)


def collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def move_object(obj, col):
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def material(name, color, roughness=0.7, metallic=0.0, emission=None, emission_power=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1.0)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_power
    return mat


def skin_material():
    mat = material("CHAIR | image peinte + normal map", (0.18, 0.19, 0.16), 0.78)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    texcoord = nodes.new("ShaderNodeTexCoord")
    texcoord.location = (-900, 0)

    albedo = bpy.data.images.load(str(TEX / "veilleur_peau_albedo.png"), check_existing=True)
    normal = bpy.data.images.load(str(TEX / "veilleur_peau_normal.png"), check_existing=True)
    rough = bpy.data.images.load(str(TEX / "veilleur_peau_roughness.png"), check_existing=True)
    height = bpy.data.images.load(str(TEX / "veilleur_peau_height.png"), check_existing=True)
    for image in (normal, rough, height):
        image.colorspace_settings.name = 'Non-Color'

    def image_node(image, label, y):
        node = nodes.new("ShaderNodeTexImage")
        node.image = image
        node.label = label
        node.location = (-620, y)
        links.new(texcoord.outputs["UV"], node.inputs["Vector"])
        return node

    albedo_node = image_node(albedo, "ALBEDO | image IA", 320)
    normal_node = image_node(normal, "NORMAL | dérivée de l’image", 30)
    rough_node = image_node(rough, "ROUGHNESS | image", -250)
    height_node = image_node(height, "HEIGHT | relief image", -500)
    links.new(albedo_node.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(rough_node.outputs["Color"], bsdf.inputs["Roughness"])

    normal_map = nodes.new("ShaderNodeNormalMap")
    normal_map.location = (-300, 30)
    normal_map.inputs["Strength"].default_value = 0.25
    links.new(normal_node.outputs["Color"], normal_map.inputs["Color"])
    bump = nodes.new("ShaderNodeBump")
    bump.location = (-80, -70)
    bump.inputs["Strength"].default_value = 0.075
    bump.inputs["Distance"].default_value = 0.008
    links.new(height_node.outputs["Color"], bump.inputs["Height"])
    links.new(normal_map.outputs["Normal"], bump.inputs["Normal"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    for image in (albedo, normal, rough, height):
        image.pack()
    return mat


def catmull(values, i, t):
    p0 = values[max(0, i - 1)]
    p1 = values[i]
    p2 = values[i + 1]
    p3 = values[min(len(values) - 1, i + 2)]
    return tuple(0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t +
                        (2*p0[k] - 5*p1[k] + 4*p2[k] - p3[k]) * t*t +
                        (-p0[k] + 3*p1[k] - 3*p2[k] + p3[k]) * t*t*t)
                 for k in range(len(p1)))


def loft_mesh(name, sections, col, mat, sides=24, steps=6, roughness=0.0, bumps=()):
    """Sweep hand-authored elliptical cross-sections along a curved anatomical path."""
    samples = []
    for i in range(len(sections) - 1):
        for j in range(steps):
            samples.append(catmull(sections, i, j / steps))
    samples.append(tuple(sections[-1]))
    centers = [Vector(s[:3]) for s in samples]
    verts, faces = [], []
    for i, section in enumerate(samples):
        center = centers[i]
        if i == 0:
            tangent = (centers[1] - centers[0]).normalized()
        elif i == len(centers) - 1:
            tangent = (centers[-1] - centers[-2]).normalized()
        else:
            tangent = (centers[i + 1] - centers[i - 1]).normalized()
        ref = Vector((0.0, 1.0, 0.0))
        if abs(tangent.dot(ref)) > 0.88:
            ref = Vector((0.0, 0.0, 1.0))
        u = tangent.cross(ref).normalized()
        v = tangent.cross(u).normalized()
        rx, ry = max(0.001, section[3]), max(0.001, section[4])
        for j in range(sides):
            angle = 2.0 * math.pi * j / sides
            radial = u * math.cos(angle) + v * math.sin(angle)
            offset = 0.0
            if roughness:
                z = center.z
                offset += roughness * (math.sin(angle * 7.0 + z * 11.0) +
                                       0.42 * math.sin(angle * 13.0 - z * 17.0) +
                                       0.22 * math.sin(angle * 19.0 + z * 31.0))
            for bx, by, bz, wx, wy, wz, amp in bumps:
                d2 = ((center.x + radial.x*rx*math.cos(angle) - bx) / wx) ** 2
                d2 += ((center.y + radial.y*ry*math.sin(angle) - by) / wy) ** 2
                d2 += ((center.z + radial.z*rx*math.cos(angle) - bz) / wz) ** 2
                offset += amp * math.exp(-d2 * 1.45)
            # Use two anisotropic axes; the radial bump is added in meters to both axes.
            pos = center + u * ((rx + offset) * math.cos(angle)) + v * ((ry + offset) * math.sin(angle))
            verts.append(tuple(pos))

    ring_count = len(samples)
    for i in range(ring_count - 1):
        a = i * sides
        b = (i + 1) * sides
        for j in range(sides):
            jn = (j + 1) % sides
            faces.append((a+j, a+jn, b+jn, b+j))
    faces.append(tuple(reversed(tuple(range(sides)))))
    last = (ring_count - 1) * sides
    faces.append(tuple(last + j for j in range(sides)))
    mesh = bpy.data.meshes.new(name + " | surface")
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mat)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    for poly in mesh.polygons:
        poly.use_smooth = True
    return obj


def oval_cutter(name, x, z, rx, rz, y_front, y_back, col):
    """Watertight ellipsoid construction tool for a true Boolean cavity."""
    center_y = (y_front + y_back) * 0.5
    depth = (y_back - y_front) * 0.5
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=1.0,
                                         location=(x, center_y, z))
    obj = bpy.context.object
    obj.name = name
    obj.scale = (rx, depth, rz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    move_object(obj, col)
    return obj


def apply_boolean(body, cutter, name):
    bpy.ops.object.select_all(action='DESELECT')
    body.select_set(True)
    bpy.context.view_layer.objects.active = body
    mod = body.modifiers.new(name, 'BOOLEAN')
    mod.operation = 'DIFFERENCE'
    mod.solver = 'EXACT'
    mod.object = cutter
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter, do_unlink=True)


def add_uvs(body):
    bpy.ops.object.select_all(action='DESELECT')
    body.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(island_margin=0.012, area_weight=0.2, correct_aspect=True)
    bpy.ops.object.mode_set(mode='OBJECT')


def mouth_details(col, tooth_mat, dark_mat, eye_mat):
    # Deep vertical throat panel behind the torn opening.
    cx = 0.12
    outline = [(cx-.01,3.17),(cx+.14,3.12),(cx+.21,2.99),(cx+.17,2.84),
               (cx+.08,2.69),(cx-.03,2.70),(cx-.17,2.85),(cx-.19,3.00),(cx-.12,3.12)]
    verts = [(x,-0.125,z) for x,z in outline]
    faces = [tuple(range(len(verts)))]
    mesh = bpy.data.meshes.new("Fond de gueule | mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(dark_mat)
    mesh.update()
    obj = bpy.data.objects.new("Fond de gueule | cavité profonde", mesh)
    col.objects.link(obj)

    # Uneven inward-facing teeth line the vertical wound instead of forming a grin.
    tooth_rows = {
        -1: [(2.75,-.060),(2.84,.045),(2.94,-.050),(3.04,.035)],
         1: [(2.80,.050),(2.89,-.065),(3.00,.040),(3.10,-.045)]
    }
    for side, rows in tooth_rows.items():
        for i,(z,lean) in enumerate(rows):
            root_x = cx + side*0.215
            tip_x = cx + side*(0.045 + (0.018 if i%3==0 else 0.0))
            loft_mesh("Dent latérale décalée",
                      [(root_x,-0.29,z,0.033,0.027),
                       ((root_x+tip_x)/2,-0.375,z+lean*.42,0.021,0.018),
                       (tip_x,-0.37,z+lean,0.001,0.001)],
                      col,tooth_mat,sides=10,steps=4)

    # Tiny empty eye slits sit at the backs of the carved sockets; no cartoon eyeballs.
    for side in (-1, 1):
        x0 = cx + side*0.14
        slit = [(x0-.042,-.135,3.255),(x0+.020,-.135,3.27),
                (x0+.052,-.135,3.235),(x0+.004,-.135,3.195),(x0-.038,-.135,3.21)]
        sm=bpy.data.meshes.new("Fente orbitaire | mesh")
        sm.from_pydata(slit,[],[tuple(range(len(slit)))])
        sm.materials.append(eye_mat)
        sm.update()
        socket=bpy.data.objects.new("Fente vide dans l’orbite",sm)
        col.objects.link(socket)


def make_stage(studio):
    floor_mat = material("STUDIO | graphite mat", (0.014, 0.018, 0.024), 0.9)
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -0.035))
    floor = bpy.context.object
    floor.name = "Sol de présentation"
    move_object(floor, studio)
    floor.data.materials.append(floor_mat)

    world = bpy.data.worlds.new("Fond nuit") if not bpy.data.worlds else bpy.data.worlds[0]
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.008, 0.013, 0.021, 1.0)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.25

    bpy.ops.object.camera_add(location=(3.3, -9.6, 3.20))
    camera = bpy.context.object
    camera.name = "CAM | portrait"
    move_object(camera, studio)
    camera.rotation_euler = (Vector((0.0, 0.0, 1.90)) - camera.location).to_track_quat('-Z', 'Y').to_euler()
    camera.data.lens = 61
    bpy.context.scene.camera = camera

    def area(name, pos, color, energy, size, target=(0.0,0.0,1.9)):
        data = bpy.data.lights.new(name, 'AREA')
        data.energy, data.color, data.shape, data.size = energy, color, 'DISK', size
        obj = bpy.data.objects.new(name, data)
        obj.location = pos
        studio.objects.link(obj)
        obj.rotation_euler = (Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    area("KEY | acier froid", (-4.2,-4.5,6.2), (0.57,0.72,1.0), 850, 4.0)
    area("RIM | braise", (3.4,2.1,4.6), (1.0,0.25,0.13), 1100, 3.0)
    area("FILL | faible", (4.0,-4.0,2.5), (0.42,0.65,0.72), 260, 3.5)
    area("BACK | bleu nuit", (-1.6,3.0,3.7), (0.24,0.36,0.64), 950, 3.0)


