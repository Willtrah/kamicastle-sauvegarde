import bpy, math, os
OUT=r'C:\Users\jawad\Documents\Codex\2026-12-02\genr\outputs'
ATLAS=os.path.join(OUT,'Teleportation_SpriteSheet.png')
os.makedirs(OUT,exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
sc=bpy.context.scene; sc.render.engine='BLENDER_EEVEE_NEXT'; sc.eevee.taa_render_samples=24
sc.render.resolution_x=960; sc.render.resolution_y=540; sc.render.resolution_percentage=100; sc.render.fps=24; sc.frame_start=1; sc.frame_end=72
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
sc.world.use_nodes=True; bg=sc.world.node_tree.nodes.get('Background'); bg.inputs['Color'].default_value=(.012,.013,.018,1); bg.inputs['Strength'].default_value=1
sc.use_nodes=True; nt=sc.node_tree; nt.nodes.clear(); rl=nt.nodes.new('CompositorNodeRLayers'); glow=nt.nodes.new('CompositorNodeGlare'); glow.glare_type='FOG_GLOW'; glow.quality='HIGH'; glow.threshold=1; glow.size=7; comp=nt.nodes.new('CompositorNodeComposite'); nt.links.new(rl.outputs['Image'],glow.inputs['Image']); nt.links.new(glow.outputs['Image'],comp.inputs['Image'])
bpy.ops.object.camera_add(location=(0,0,20)); cam=bpy.context.object; cam.data.type='ORTHO'; cam.data.ortho_scale=10; sc.camera=cam
# atlas transparent/emissive material
m=bpy.data.materials.new('Monochrome teleport flipbook'); m.use_nodes=True
try:m.surface_render_method='DITHERED'
except:pass
n=m.node_tree.nodes; n.clear(); l=m.node_tree.links; out=n.new('ShaderNodeOutputMaterial'); im=n.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(ATLAS,check_existing=True); im.interpolation='Linear'; im.extension='CLIP'; em=n.new('ShaderNodeEmission'); em.inputs['Strength'].default_value=1.6; tr=n.new('ShaderNodeBsdfTransparent'); mix=n.new('ShaderNodeMixShader'); l.new(im.outputs['Color'],em.inputs['Color']); l.new(im.outputs['Alpha'],mix.inputs[0]); l.new(tr.outputs[0],mix.inputs[1]); l.new(em.outputs[0],mix.inputs[2]); l.new(mix.outputs[0],out.inputs['Surface'])
def sprite(name,cell,size,x,y=0,z=0, keys=None, rot=0):
 c=cell%4; r=cell//4; a=.025
 u0=(c+a)/4; u1=(c+1-a)/4; v1=1-(r+a)/4; v0=1-(r+1-a)/4
 me=bpy.data.meshes.new(name); me.from_pydata([(-.5,-.5,0),(.5,-.5,0),(.5,.5,0),(-.5,.5,0)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
 for p in me.polygons:
  for li in p.loop_indices:
   idx=me.loops[li].vertex_index; uv.data[li].uv=[(u0,v0),(u1,v0),(u1,v1),(u0,v1)][idx]
 ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob); ob.location=(x,y,z); ob.rotation_euler[2]=rot; ob.scale=(size,size,1); me.materials.append(m)
 if keys:
  for f,s in keys: ob.scale=s; ob.keyframe_insert(data_path='scale',frame=f)
 return ob
def emission(nm,strength=5):
 ma=bpy.data.materials.new(nm); ma.diffuse_color=(1,1,1,1); ma.use_nodes=True; ns=ma.node_tree.nodes; ns.clear(); o=ns.new('ShaderNodeOutputMaterial'); e=ns.new('ShaderNodeEmission'); e.inputs['Color'].default_value=(.87,.93,1,1); e.inputs['Strength'].default_value=strength; ma.node_tree.links.new(e.outputs[0],o.inputs['Surface']); return ma
white=emission('White flash and streaks',6)
def bar(name, length, width, material, loc, angle=0, keys=None):
 bpy.ops.mesh.primitive_cube_add(size=1, location=loc); ob=bpy.context.object; ob.name=name; ob.dimensions=(length,width,.02); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); ob.rotation_euler[2]=angle; ob.data.materials.append(material)
 if keys:
  for fr,s in keys: ob.scale=s; ob.keyframe_insert(data_path='scale',frame=fr)
 return ob
# Arrival/departure anchor: human silhouettes are actual atlas cells, with no portal geometry.
# Departing fighter, then fast ink smear / white slash.
sprite('The fighter before blink',2,1.7,-2.25,0,.2,[(1,(1,1,1)),(9,(1,1,1)),(13,(.6,.6,1)),(16,(.001,.001,1))])
sprite('Departure afterimage',3,2.9,-1.7,0,.4,[(9,(.01,.01,1)),(12,(1,1,1)),(18,(.03,.03,1))],rot=0)
sprite('Long horizontal vanish smear',4,2.6,-1.85,0,.5,[(11,(.01,.01,1)),(14,(1,1,1)),(20,(.001,.001,1))])
sprite('Last glint left',7,.65,-2.25,0,.6,[(15,(.01,.01,1)),(18,(1,1,1)),(23,(.01,.01,1))])
# Arrival on right: compression snap, white silhouette in an ink burst, then calm.
sprite('Arrival snap',7,.85,2.25,0,.65,[(30,(.001,.001,1)),(33,(1,1,1)),(37,(.01,.01,1))])
sprite('Reappearing fighter impact',10,2.2,2.25,0,.2,[(31,(.001,.001,1)),(35,(1,1,1)),(40,(1,1,1)),(44,(.001,.001,1))])
sprite('Fighter settles',2,1.7,2.25,0,.3,[(35,(.001,.001,1)),(40,(1,1,1)),(72,(1,1,1))])
sprite('Arrival afterimage',11,2.45,2.15,0,.5,[(33,(.001,.001,1)),(37,(1,1,1)),(45,(.001,.001,1))])
# directional streaks rush from left anchor toward right, then collapse
for i in range(13):
 y=(i-6)*.17; length=1.2+(i%4)*.35; x=-1.9-(i%3)*.2
 ob=bar('Teleport speed streak %02d'%i,length,.012+(i%3)*.006,white,(x,y,.9+i*.002),0)
 for fr,scx in [(8,.01),(13,.55),(17,.01)]: ob.scale=(scx,1,1); ob.keyframe_insert(data_path='scale',frame=fr)
# short burst ticks hugging the two silhouettes; deliberately angular and non-circular
for center,frames,side in [(-2.25,(10,13,18),-1),(2.25,(33,36,43),1)]:
 for i in range(12):
  a=2*math.pi*i/12; x=center+math.cos(a)*(.72 if abs(math.cos(a))>.6 else .5); y=math.sin(a)*(.95 if abs(math.sin(a))>.5 else .65)
  ln=.22+(i%3)*.09; ob=bar('Impact ink shard',ln,.025,white,(x,y,1.1),a)
  for fr,sx in [(frames[0],.001),(frames[1],1),(frames[2],.001)]: ob.scale=(sx,sx,1); ob.keyframe_insert(data_path='scale',frame=fr)
# snap streak spanning the gap for a couple of frames, only to signal direction
for i in range(5):
 y=(i-2)*.13
 ob=bar('Blink trace',3.3,.018,white,(0,y,1.2+i*.01),0)
 for fr,sx in [(13,.001),(16,1),(19,.001)]: ob.scale=(sx,1,1); ob.keyframe_insert(data_path='scale',frame=fr)
# ease animation curves
for ob in bpy.data.objects:
 if ob.animation_data and ob.animation_data.action:
  for fc in ob.animation_data.action.fcurves:
   for kp in fc.keyframe_points: kp.interpolation='BEZIER'
sc.frame_set(1)
# save scene with its atlas embedded for portability
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'Teleportation_VFX.blend'))
sc.render.image_settings.file_format='FFMPEG'; sc.render.ffmpeg.format='MPEG4'; sc.render.ffmpeg.codec='H264'; sc.render.ffmpeg.constant_rate_factor='MEDIUM'; sc.render.ffmpeg.ffmpeg_preset='GOOD'; sc.render.filepath=os.path.join(OUT,'Teleportation_VFX.mp4')
bpy.ops.render.render(animation=True)
sc.render.image_settings.file_format='PNG'; sc.render.filepath=os.path.join(OUT,'Teleportation_VFX_preview.png'); sc.frame_set(36); bpy.ops.render.render(write_still=True)
