"""Run in Blender background: source controller checks + fresh GLB reimport."""
import json, sys, math
from pathlib import Path
import bpy
from mathutils import Vector

ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT))
from extension_controller import set_length, step_length, BASE_LENGTH, RADIUS

bpy.ops.wm.open_mainfile(filepath=str(ROOT/'Goku_Nyoibo.blend'))
assert len([a for a in bpy.data.actions if a.name in (
    'Rest','Draw_From_Back','Fast_Spin','Extension_Magic','Retract',
    'Attack_Horizontal','Attack_Vertical','Attack_Extension',
    'Defensive_Spin','Return_To_Scabbard')])==10
results=[]
for length,mode in ((1.8,'tip'),(7.0,'tip'),(4.0,'both'),(.3,'tip'),(1.8,'tip')):
    out=set_length(bpy,length,mode)
    shaft=bpy.data.objects['Nyoibo_Shaft']; me=shaft.data
    zs=[v.co.z for v in me.vertices]
    assert max(zs)-min(zs)==length-2*.022 or abs((max(zs)-min(zs))-(length-2*.022))<1e-5
    assert abs(out['hitbox_length']-length)<1e-6
    assert abs(out['hitbox_radius']-(RADIUS+.006))<1e-6
    assert abs(bpy.data.objects['SOCKET_TIP_A'].location.z-out['min_z'])<1e-6
    assert abs(bpy.data.objects['SOCKET_TIP_B'].location.z-out['max_z'])<1e-6
    assert max(abs((v.co.x*v.co.x+v.co.y*v.co.y)**.5-RADIUS) for v in me.vertices)<1e-5
    uvs=[uv.uv.y for uv in me.uv_layers.active.data]
    assert abs((max(uvs)-min(uvs))-(length-2*.022)/.25)<1e-4
    results.append({'length_m':length,'mode':mode,'endpoints_m':[out['min_z'],out['max_z']],
                    'hitbox_length_m':out['hitbox_length'],'uv_tile_span':max(uvs)-min(uvs)})
assert abs(step_length(1.8,7,13,0.1)-3.1)<1e-6
assert abs(step_length(7,1.8,20,0.1)-5)<1e-6

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(ROOT/'Goku_Nyoibo.glb'))
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
assert len(meshes)==3
assert all(o.data.uv_layers for o in meshes)
assert any(m.name.startswith('Nyoibo_Crimson') for o in meshes for m in o.data.materials)
imgs=[i for i in bpy.data.images if i.size[0]>0]
assert len(imgs)>=2
actions=[a.name for a in bpy.data.actions]
assert len(actions)>=10

scene=bpy.context.scene
scene.render.engine='BLENDER_EEVEE'
scene.render.resolution_x=1100;scene.render.resolution_y=720;scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('Review_World');scene.world.color=(.25,.25,.25)
light=bpy.data.lights.new('Review_Area','AREA');light.energy=800;light.size=3
lo=bpy.data.objects.new('Review_Area',light);scene.collection.objects.link(lo);lo.location=(2,-3,3)
lo.rotation_euler=(Vector((0,0,0))-lo.location).to_track_quat('-Z','Y').to_euler()
cdata=bpy.data.cameras.new('Reimport_Camera');cam=bpy.data.objects.new('Reimport_Camera',cdata);scene.collection.objects.link(cam)
scene.camera=cam;cdata.type='ORTHO';cdata.ortho_scale=3.1;cam.location=(2.5,-3,1.3)
cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.filepath=str(ROOT/'renders'/'08_glb_reimport.png')
bpy.ops.render.render(write_still=True)

report={'status':'pass','controller_cases':results,'glb_reimport_meshes':len(meshes),
        'glb_reimport_images':[i.name for i in imgs],
        'glb_reimport_actions':actions,'reimport_render':'renders/08_glb_reimport.png'}
(ROOT/'validation.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('NYOIBO_VALIDATION',json.dumps(report))
