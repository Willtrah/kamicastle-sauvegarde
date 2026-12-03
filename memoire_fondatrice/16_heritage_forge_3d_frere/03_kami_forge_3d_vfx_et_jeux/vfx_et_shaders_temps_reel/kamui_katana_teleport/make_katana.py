import bpy, math, random
from pathlib import Path
from array import array
from mathutils import Vector
IMAGE = Path(r'C:\Users\jawad\Downloads\Planche d’effets VFX de katana anime.png')
OUT = Path(r'C:\Users\jawad\Documents\Codex\2026-12-02\va\work\Katana_Clash_60fps.glb')
if not IMAGE.exists(): raise FileNotFoundError(str(IMAGE))
rng=random.Random(42)
src=bpy.data.images.load(str(IMAGE),check_existing=True)
w,h=src.size; pixels=array('f',[0])*(w*h*4); src.pixels.foreach_get(pixels)
scene=bpy.data.scenes.new('Katana GLB 60fps'); bpy.context.window.scene=scene
for old_scene in list(bpy.data.scenes):
    if old_scene != scene: bpy.data.scenes.remove(old_scene, do_unlink=True)
scene.render.fps=60; scene.frame_start=1; scene.frame_end=90
root=bpy.data.objects.new('Katana Clash',None); scene.collection.objects.link(root)
# Crop atlas and bake black into alpha; no procedural shader dependencies.
regions={'sparks':(.015,.14,.185,.43),'flash':(.19,.13,.355,.45),'rays':(.36,.14,.52,.44),'slash':(.005,.57,.20,.91),'halo':(.205,.57,.35,.88),'ring':(.365,.57,.52,.88),'shock':(.53,.57,.675,.88)}
def texture(kind):
    a,b,c,d=regions[kind]; x0,x1=int(a*w),int(c*w); y0,y1=int((1-d)*h),int((1-b)*h); W,H=x1-x0,y1-y0
    data=array('f');
    for y in range(y0,y1):
        for x in range(x0,x1):
            i=(y*w+x)*4; r,g,b=pixels[i:i+3]; peak=max(r,g,b); alpha=max(0,min(1,(peak-.025)/.85)); edge=min(1,(x-x0)/5,(x1-1-x)/5,(y-y0)/5,(y1-1-y)/5); den=max(peak,.001); data.extend((r/den,g/den,b/den,alpha*edge))
    im=bpy.data.images.new(kind,W,H,alpha=True); im.pixels.foreach_set(data); im.update(); im.pack(); return im,W/H

def mat(name,color,im=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; m.use_backface_culling=False
    if hasattr(m,'surface_render_method'): m.surface_render_method='DITHERED'
    elif hasattr(m,'blend_method'): m.blend_method='BLEND'
    n=m.node_tree.nodes; l=m.node_tree.links; p=n.get('Principled BSDF'); p.inputs['Base Color'].default_value=(*color,1); p.inputs['Roughness'].default_value=1; p.inputs['Emission Color'].default_value=(*color,1); p.inputs['Emission Strength'].default_value=1
    if im:
        t=n.new('ShaderNodeTexImage'); t.image=im; l.new(t.outputs['Color'],p.inputs['Base Color']); l.new(t.outputs['Color'],p.inputs['Emission Color']); l.new(t.outputs['Alpha'],p.inputs['Alpha'])
    return m
assets={}
for k in regions:
    im,aspect=texture(k); assets[k]=(mat(k,(1,1,1),im),aspect)
def mesh_obj(name,verts,material,uv=False):
    mesh=bpy.data.meshes.new(name); mesh.from_pydata(verts,[],[(0,1,2,3)]); mesh.update(); mesh.materials.append(material)
    if uv:
        layer=mesh.uv_layers.new(); coords=[(0,0),(1,0),(1,1),(0,1)]
        for loop in mesh.loops: layer.data[loop.index].uv=coords[loop.vertex_index]
    ob=bpy.data.objects.new(name,mesh); scene.collection.objects.link(ob); ob.parent=root; return ob

def key(ob,f,pos,scale,angle):
    ob.location=pos; ob.scale=scale; ob.rotation_euler=(0,0,angle)
    for prop in ('location','scale','rotation_euler'): ob.keyframe_insert(data_path=prop,frame=f)

def sprite(kind,start,life,size,angle,spin,z):
    m,a=assets[kind]; ob=mesh_obj(kind,[(-a/2,-.5,0),(a/2,-.5,0),(a/2,.5,0),(-a/2,.5,0)],m,True)
    for f,s in [(1,0),(start-1,0),(start,.25),(start+max(1,life//4),1),(start+max(2,life*3//4),1.4),(start+life,0),(90,0)]:
        key(ob,f,(0,0,z),(size*s,size*s,size*s),angle+spin*max(0,min(1,(f-start)/life)))
F=20
for k,delay,life,size,ang,spin,z in [('flash',0,8,2,0,.1,.18),('halo',0,16,2.4,0,0,.03),('rays',0,12,3,0,.2,.08),('ring',1,22,3.8,0,.6,.01),('shock',3,28,4.4,0,-.4,.02),('slash',-3,13,3.1,.4,1.3,.05),('slash',-1,14,2.8,3.5,-1.2,.06),('sparks',0,15,2.4,.2,.3,.1)]: sprite(k,F+delay,life,size,ang,spin,z)
materials=[mat('Gold',(1,.35,.035)),mat('White hot',(1,.95,.7)),mat('Ice',(0.3,.7,1))]
for i in range(110):
    ob=mesh_obj('Spark %03d'%i,[(-.5,0,0),(0,-.045,0),(.5,0,0),(0,.045,0)],rng.choices(materials,[5,3,2])[0]); a=rng.uniform(0,math.tau); speed=rng.uniform(.035,.15); vx,vy=math.cos(a)*speed,math.sin(a)*speed; start=F+rng.randint(0,5); life=rng.randint(12,40); length=rng.uniform(.12,.48); z=.2+i*.0004
    for f in [1,start-1]: key(ob,f,(0,0,z),(0,0,0),a)
    for t in sorted(set(range(0,life,2))|{life}):
        u=t/life; s=(1-u)**.7*(.8+.2*math.cos(t*1.7+i)); key(ob,start+t,(vx*t,vy*t-.0014*t*t,z),(length*s,s,s),math.atan2(vy-.0028*t,vx))
    key(ob,90,ob.location,(0,0,0),ob.rotation_euler.z)
# Camera for Blender preview only; not included in GLB.
cam=bpy.data.objects.new('Preview Camera',bpy.data.cameras.new('Preview Camera')); scene.collection.objects.link(cam); cam.location=(0,0,10); cam.data.type='ORTHO'; cam.data.ortho_scale=9; scene.camera=cam
scene.world=bpy.data.worlds.new('Black'); scene.world.color=(0,0,0); scene.render.resolution_x=1080; scene.render.resolution_y=1080; scene.render.resolution_percentage=100
# Export all animated objects as one scene-wide animation.
bpy.ops.object.select_all(action='DESELECT')
for ob in [root,*root.children]: ob.select_set(True)
bpy.context.view_layer.objects.active=root; scene.frame_set(1)
props=bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
opts=dict(filepath=str(OUT),export_format='GLB',use_selection=True,export_animations=True,export_frame_range=True,export_frame_step=1,export_force_sampling=True)
if 'export_animation_mode' in props: opts['export_animation_mode']='SCENE'
elif 'export_nla_strips' in props: opts['export_nla_strips']=False
bpy.ops.export_scene.gltf(**{k:v for k,v in opts.items() if k in props})
scene.frame_set(F+4)
print('GLB exported:',OUT)
