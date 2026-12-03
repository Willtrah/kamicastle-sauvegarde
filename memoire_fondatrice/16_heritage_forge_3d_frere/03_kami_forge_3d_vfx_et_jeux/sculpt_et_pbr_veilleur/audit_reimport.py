"""Importe le GLB dans une scène vierge et rend un contrôle visuel."""
from pathlib import Path
import json
import bpy
from mathutils import Vector

OUT=Path(__file__).resolve().parent
GLB=OUT/"Le_Veilleur_des_Failles.glb"
PREVIEW=OUT/"Veilleur_GLTF_reimport.png"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(GLB))
creatures=[o for o in bpy.context.scene.objects if o.type=='MESH']
if not creatures:
    raise RuntimeError("Le GLB ne contient aucun maillage importable")
all_points=[o.matrix_world @ Vector(corner) for o in creatures for corner in o.bound_box]
mins=[min(p[i] for p in all_points) for i in range(3)]
maxs=[max(p[i] for p in all_points) for i in range(3)]
mesh_names=[o.name for o in creatures]
source_triangles=0
for o in creatures:
    o.data.calc_loop_triangles()
    source_triangles+=len(o.data.loop_triangles)

floor_mat=bpy.data.materials.new("Reimport | floor")
floor_mat.diffuse_color=(.012,.016,.02,1)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.035))
bpy.context.object.data.materials.append(floor_mat)
world=bpy.data.worlds.new("Reimport | night")
world.use_nodes=True
world.node_tree.nodes["Background"].inputs["Color"].default_value=(.006,.009,.014,1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value=.22
bpy.context.scene.world=world

def area(name,pos,color,energy,size,target=(0,.3,1.3)):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=energy; data.color=color; data.shape='DISK'; data.size=size
    ob=bpy.data.objects.new(name,data); ob.location=pos; bpy.context.scene.collection.objects.link(ob)
    ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
area("Key",(-4.2,-4.5,5.3),(.58,.72,1.0),1000,3.5)
area("Rim",(2.5,2.2,4.2),(1,.22,.11),1200,2.8)
area("Fill",(4,-3.3,1.8),(.34,.50,.66),260,3.0)
data=bpy.data.cameras.new("Reimport camera")
cam=bpy.data.objects.new("Reimport camera",data); bpy.context.scene.collection.objects.link(cam)
cam.location=(2.8,-7.6,3.4)
cam.rotation_euler=(Vector((0,.3,1.28))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=58
scene=bpy.context.scene; scene.camera=cam
scene.render.engine='CYCLES'; scene.cycles.samples=16; scene.cycles.use_denoising=True
scene.render.resolution_x=850; scene.render.resolution_y=850; scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'; scene.render.filepath=str(PREVIEW)
scene.view_settings.view_transform='AgX'; scene.view_settings.look='AgX - Medium High Contrast'
bpy.ops.render.render(write_still=True)
report={
    "scope":"Fresh Blender scene GLB import; image render and structural counts only",
    "mesh_objects":len(creatures),"mesh_names":mesh_names,
    "triangles":source_triangles,"bounds_min":mins,"bounds_max":maxs,
    "dimensions":[maxs[i]-mins[i] for i in range(3)],
    "materials":sorted({m.name for o in creatures for m in o.data.materials if m}),
    "images_imported":len([im for im in bpy.data.images if im.source=='FILE']),
    "preview":str(PREVIEW)
}
(OUT/"reimport_report.json").write_text(json.dumps(report,indent=2)+"\n",encoding='utf-8')
print(json.dumps(report,indent=2))
