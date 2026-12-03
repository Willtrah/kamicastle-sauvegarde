"""Local Blender 5.2 generator: Nyoibo prop, sleeve, animations and previews."""
import json, math, os, sys, random
from pathlib import Path
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from extension_controller import BASE_LENGTH, CAP_LENGTH, RADIUS, set_length
random.seed(48)
ROOT.mkdir(parents=True, exist_ok=True)
(ROOT / "renders").mkdir(exist_ok=True)
(ROOT / "textures").mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'BLENDER_EEVEE'
S.render.resolution_x = 1100
S.render.resolution_y = 720
S.render.resolution_percentage = 100
S.render.image_settings.file_format = 'PNG'
S.render.film_transparent = False
S.render.engine = 'BLENDER_EEVEE'
S.render.image_settings.color_mode = 'RGBA'
S.render.filepath = str(ROOT / 'renders' / 'tmp.png')
S.render.film_transparent = False
S.world = bpy.data.worlds.new('Review_World')
S.world.color = (0.22, 0.24, 0.28)
S.view_settings.view_transform = 'AgX'

def collection(name):
    c=bpy.data.collections.new(name); S.collection.children.link(c); return c

STAFF=collection('01_Staff_Runtime')
SLEEVE=collection('02_Scabbard_Runtime')
MARKERS=collection('03_Sockets_and_Hitbox')
VFX=collection('04_VFX_Optional')
STAGE=collection('90_Review_Only')

def move(obj, col):
    for c in list(obj.users_collection): c.objects.unlink(obj)
    col.objects.link(obj)
    return obj

def mat(name, color, rough=.38, emission=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=0
    if emission:
        p.inputs['Emission Color'].default_value=(*color,1)
        p.inputs['Emission Strength'].default_value=emission
    return m

red=mat('Nyoibo_Crimson_Satin',(0.62,.018,.025),.46)
red_dark=mat('Scabbard_Red_Lacquer',(.33,.012,.017),.47)
cord_mat=mat('Back_Cord_Warm_Tan',(.35,.16,.065),.76)
white=mat('Anime_White_Flash',(1,.91,.75),.25,1.8)
vred=mat('Anime_Red_Trail',(1,.07,.035),.3,1.5)
dust=mat('Impact_Dust_Warm',(.63,.42,.27),.9)
clay=mat('Review_Clay',(.48,.50,.53),.82)

# A local color/roughness pair gives restrained chroma and satin variation.
def image_tex(name, kind):
    size=256; img=bpy.data.images.new(name,width=size,height=size,alpha=True)
    px=[0.0]*(size*size*4)
    for y in range(size):
        for x in range(size):
            i=(y*size+x)*4
            broad=math.sin(2*math.pi*y/size)*.014 + math.sin(6*math.pi*y/size)*.004
            fine=(random.random()-.5)*.006
            if kind=='color':
                px[i:i+4]=(.62+broad+fine,.018+broad*.15,.025+broad*.12,1)
            else:
                v=.46+broad*.55+fine; px[i:i+4]=(v,v,v,1)
    img.pixels.foreach_set(px)
    img.filepath_raw=str(ROOT/'textures'/(name+'.png')); img.file_format='PNG'; img.save()
    return img

ci=image_tex('Nyoibo_BaseColor','color'); ri=image_tex('Nyoibo_Roughness','rough')
nodes=red.node_tree.nodes; links=red.node_tree.links; p=nodes.get('Principled BSDF')
for label,img,input_name in [('Color',ci,'Base Color'),('Roughness',ri,'Roughness')]:
    n=nodes.new('ShaderNodeTexImage'); n.label=label; n.image=img; n.location=(-420,100 if label=='Color' else -130)
    if label=='Roughness': img.colorspace_settings.name='Non-Color'
    links.new(n.outputs['Color'],p.inputs[input_name])

def empty(name,col,loc=(0,0,0),parent=None):
    o=bpy.data.objects.new(name,None); col.objects.link(o); o.location=loc; o.empty_display_type='SPHERE'; o.empty_display_size=.045
    if parent:o.parent=parent
    return o

pivot=empty('SOCKET_Hand_Grip',MARKERS)
back=empty('SOCKET_Back_Attach',MARKERS,(0,0,0))
back['recommended_axis']='Z; tune to character skeleton'
for n,z in [('SOCKET_TIP_A',-.9),('SOCKET_TIP_B',.9)]:empty(n,MARKERS,(0,0,z),pivot)

def lathe(name,profile,col,material,segments=32,closed=True,uv_scale=.25):
    verts=[]; faces=[]
    for z,r in profile:
        for j in range(segments):
            a=2*math.pi*j/segments; verts.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(len(profile)-1):
        for j in range(segments):
            j2=(j+1)%segments
            faces.append((i*segments+j,i*segments+j2,(i+1)*segments+j2,(i+1)*segments+j))
    if closed:
        faces.append(tuple(reversed(tuple(range(segments)))))
        faces.append(tuple((len(profile)-1)*segments+j for j in range(segments)))
    me=bpy.data.meshes.new(name+'_Mesh');me.from_pydata(verts,[],faces);me.update()
    o=bpy.data.objects.new(name,me);col.objects.link(o);o.data.materials.append(material)
    for poly in me.polygons:poly.use_smooth=len(poly.vertices)==4
    uv=me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi=me.loops[li].vertex_index; ring=vi//segments; j=vi%segments
            uv.data[li].uv=(j/segments,profile[ring][0]/uv_scale)
    return o

# Shaft has only two axial rings. Its UV V coordinate is rebuilt at each extension.
shaft=lathe('Nyoibo_Shaft',[(-.9+CAP_LENGTH,RADIUS),(.9-CAP_LENGTH,RADIUS)],STAFF,red,48,False)
shaft.parent=pivot
shaft['current_length_m']=BASE_LENGTH;shaft['extension_mode']='tip'
shaft['diameter_m']=2*RADIUS
cap_profile=[(0,.006),(.002,.009),(.006,.0137),(.012,RADIUS),(.022,RADIUS)]
cap_a=lathe('Nyoibo_End_A',cap_profile,STAFF,red,48,True);cap_a.parent=pivot;cap_a.location.z=-.9
cap_b=lathe('Nyoibo_End_B',[(-z,r) for z,r in reversed(cap_profile)],STAFF,red,48,True);cap_b.parent=pivot;cap_b.location.z=.9

# Short open sleeve: the staff is carried through it, with no invented metal trim.
outer=.023;inner=.019;half=.255
profile=[(-half,inner),(-half,outer),(-half+.008,outer),(-half+.012,.0215),
         (half-.012,.0215),(half-.008,outer),(half,outer),(half,inner)]
sleeve=lathe('Scabbard_Open_Sleeve',profile,SLEEVE,red_dark,40,False)
sleeve.location=(.13,0,.05)

def tube_curve(name,points,radius,col,material):
    cv=bpy.data.curves.new(name,'CURVE');cv.dimensions='3D';cv.resolution_u=5
    cv.bevel_depth=radius;cv.bevel_resolution=2
    sp=cv.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
    for b,xyz in zip(sp.bezier_points,points):b.co=xyz;b.handle_left_type='AUTO';b.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,cv);col.objects.link(o);o.data.materials.append(material)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False)
    return bpy.data.objects[name]

# Cord is fixed to the sleeve at two seated points. Between them it forms a natural back loop.
for side in (-1,1):
    tube_curve('Back_Cord_'+('L' if side<0 else 'R'),[(.13,side*.021,-.19),(.05,side*.10,-.16),(-.06,side*.19,.0),(.04,side*.12,.18),(.13,side*.021,.23)],.004,SLEEVE,cord_mat)

hit=empty('HITBOX_Dynamic',MARKERS,parent=pivot)
hit['shape']='capsule';hit['length_m']=1.8;hit['radius_m']=RADIUS+.006
hit['axis_z_min_m']=-.9;hit['axis_z_max_m']=.9

# Optional independent effect meshes. Runtime can toggle each collection/object.
def ring(name,z,r,material):
    pts=[(r*math.cos(i*2*math.pi/16),r*math.sin(i*2*math.pi/16),z) for i in range(17)]
    o=tube_curve(name,pts,.004,VFX,material);o.hide_render=True;return o
ring('VFX_Shock_Ring',.45,.16,white)
for j in range(8):
    a=2*math.pi*j/8; r=.055+.014*(j%3)
    pts=[(r*math.cos(a),r*math.sin(a),-.4),((r+.045)*math.cos(a+.15),(r+.045)*math.sin(a+.15),.0),((r+.085)*math.cos(a+.22),(r+.085)*math.sin(a+.22),.48)]
    o=tube_curve('VFX_SpeedLine_%02d'%j,pts,.0015 if j%2 else .0025,VFX,white if j%3==0 else vred);o.hide_render=True
for j in range(5):
    a=2*math.pi*j/5; r=.02+.013*j
    o=tube_curve('VFX_Impact_Ray_%02d'%j,[(0,0,.9),(r*math.cos(a),r*math.sin(a),.94),((r+.08)*math.cos(a), (r+.08)*math.sin(a),1.04)],.003,VFX,white if j%2 else vred);o.hide_render=True
for j in range(5):
    a=2*math.pi*j/5
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.012,location=(.1*math.cos(a),.1*math.sin(a),-.92))
    o=move(bpy.context.object,VFX);o.name='VFX_Dust_%02d'%j;o.data.materials.append(dust);o.hide_render=True

# Distinct prop-only action clips. Character pose animation is intentionally separate.
def action(name,keys,axis='Y'):
    pivot.animation_data_create()
    if pivot.animation_data.action:pivot.animation_data.action=None
    act=bpy.data.actions.new(name)
    pivot.animation_data.action=act
    pivot.rotation_mode='XYZ'
    for frame,rx,ry,rz,x,y,z in keys:
        pivot.rotation_euler=(rx,ry,rz);pivot.location=(x,y,z)
        pivot.keyframe_insert(data_path='rotation_euler',frame=frame)
        pivot.keyframe_insert(data_path='location',frame=frame)
    track=pivot.animation_data.nla_tracks.new();track.name=name
    strip=track.strips.new(name,keys[0][0],act);strip.action_frame_start=keys[0][0];strip.action_frame_end=keys[-1][0]
    track.mute=True
    return act

Z=(0,0,0,0,0,0,0)
actions={
 'Rest':[(1,0,0,0,0,0,0),(24,0,0,0,0,0,0)],
 'Draw_From_Back':[(1,0,.38,-.45,.13,-.12,.08),(10,-.3,.18,-.25,.09,-.04,.12),(22,0,0,0,0,0,0)],
 'Fast_Spin':[(1,0,0,0,0,0,0),(7,0,0,math.pi,0,0,0),(13,0,0,2*math.pi,0,0,0)],
 'Extension_Magic':[(1,0,0,0,0,0,0),(14,0,0,0,0,0,0)],
 'Retract':[(1,0,0,0,0,0,0),(8,0,0,0,0,0,0)],
 'Attack_Horizontal':[(1,0,-1.0,-.65,0,0,0),(6,0,-.4,0,.04,0,0),(11,0,.8,.65,.12,0,0),(18,0,0,0,0,0,0)],
 'Attack_Vertical':[(1,-1.0,0,0,0,0,.06),(8,.1,0,0,.04,0,0),(13,1.15,0,0,.08,0,-.1),(20,0,0,0,0,0,0)],
 'Attack_Extension':[(1,0,-.7,0,0,0,0),(6,0,0,0,0,0,0),(16,0,.3,0,.06,0,0),(22,0,0,0,0,0,0)],
 'Defensive_Spin':[(1,.25,0,0,0,0,0),(9,.25,0,math.pi,0,0,0),(17,.25,0,2*math.pi,0,0,0)],
 'Return_To_Scabbard':[(1,0,0,0,0,0,0),(12,-.3,.18,-.25,.09,-.04,.12),(24,0,.38,-.45,.13,-.12,.08)]
}
for n,k in actions.items():action(n,k)
S.frame_set(1)
pivot.animation_data.action=None
pivot.rotation_euler=(0,0,0)
pivot.location=(0,0,0)

# Extension itself is keyed in Blender source for visual proof; the runtime
# controller updates mesh endpoints and capsule continuously each frame.
def extension_handler(scene):
    length=scene.get('nyoibo_length_m',BASE_LENGTH)
    mode=scene.get('nyoibo_mode','tip')
    set_length(bpy,length,mode)
S['nyoibo_length_m']=BASE_LENGTH;S['nyoibo_mode']='tip'
S['nyoibo_speed_m_per_s']=13.0
S['nyoibo_instant_length_m']=7.0
S.keyframe_insert(data_path='["nyoibo_length_m"]',frame=1)
S['nyoibo_length_m']=7.0;S.keyframe_insert(data_path='["nyoibo_length_m"]',frame=14)
S['nyoibo_length_m']=7.0;S.keyframe_insert(data_path='["nyoibo_length_m"]',frame=22)
S['nyoibo_length_m']=BASE_LENGTH;S.keyframe_insert(data_path='["nyoibo_length_m"]',frame=30)
bpy.app.handlers.frame_change_post.append(extension_handler)
S.frame_set(1);set_length(bpy,BASE_LENGTH)

def export(path,cols,animations=False):
    bpy.ops.object.select_all(action='DESELECT')
    objects=[o for c in cols for o in c.objects if o.type=='MESH' or o.name.startswith('SOCKET_')]
    for o in objects:o.select_set(True)
    bpy.context.view_layer.objects.active=shaft if shaft in objects else objects[0]
    bpy.ops.export_scene.gltf(filepath=str(ROOT/path),export_format='GLB',use_selection=True,
        export_apply=True,export_animations=animations,export_nla_strips=animations)
    bpy.ops.object.select_all(action='DESELECT')

bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Goku_Nyoibo.blend'))
export('Goku_Nyoibo.glb',[STAFF,MARKERS],True)
export('Goku_Nyoibo_Scabbard.glb',[SLEEVE],False)
export('Goku_Nyoibo_VFX.glb',[VFX],False)

# Studio lighting and cameras are review-only, never exported.
def area(name,loc,energy,size):
    data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.shape='DISK';data.size=size
    o=bpy.data.objects.new(name,data);STAGE.objects.link(o);o.location=loc
    o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
area('Softbox_Key',(2.5,-2.5,3.0),650,3.5)
area('Softbox_Fill',(-2,1,1.2),400,2.5)
area('Softbox_Rim',(0,2,2),550,2.0)
camd=bpy.data.cameras.new('Review_Camera');cam=bpy.data.objects.new('Review_Camera',camd);STAGE.objects.link(cam);S.camera=cam
camd.type='ORTHO'
def camera(loc,target,scale):
    cam.location=loc;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();camd.ortho_scale=scale
def render(name):
    S.render.filepath=str(ROOT/'renders'/name);bpy.ops.render.render(write_still=True)
def visibility(scab=False,vfx=False):
    for o in SLEEVE.objects:o.hide_render=not scab
    for o in VFX.objects:o.hide_render=not vfx

visibility();camera((2.5,-3,1.3),(0,0,0),3.1);render('01_complete.png')
camera((.38,-.52,.92),(0,0,.87),.19);render('02_end_closeup.png')
visibility(scab=True);camera((2.3,-3,1.6),(.05,0,0),3.2);render('03_with_scabbard.png')
# Review-only torso volume stands in for a character to check back attachment scale.
bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=(.10,.11,0),radius=1)
torso=move(bpy.context.object,STAGE);torso.name='Review_Torso_Proxy';torso.scale=(.25,.14,.36);torso.data.materials.append(clay)
pivot.rotation_euler[1]=math.radians(22);pivot.location=(.23,-.08,0)
camera((1.9,-3,.8),(.10,0,0),3.2);render('04_equipped_proxy.png')
torso.hide_render=True;pivot.rotation_euler=(0,0,0);pivot.location=(0,0,0)
visibility();S['nyoibo_length_m']=7.0;set_length(bpy,7,'tip');camera((6,-8,2.6),(0,0,2.6),11.0);render('05_extended.png')
S['nyoibo_length_m']=BASE_LENGTH;set_length(bpy,BASE_LENGTH);visibility(vfx=True);camera((2.3,-3,1.4),(0,0,0),3.2);render('06_speed_vfx.png')
visibility(scab=True,vfx=True);camera((2.4,-3.5,2.3),(0,0,.15),3.1);render('07_cinematic.png')
visibility();set_length(bpy,BASE_LENGTH)

report={
 'blender_version':bpy.app.version_string,'unit':'metre','baseline_length_m':BASE_LENGTH,
 'diameter_m':2*RADIUS,'extension_test_m':7.0,
 'animation_actions':list(actions),'renders':[p.name for p in sorted((ROOT/'renders').glob('*.png'))],
 'meshes':{o.name:{'vertices':len(o.data.vertices),'polygons':len(o.data.polygons)} for o in bpy.data.objects if o.type=='MESH' and o.name!='Review_Torso_Proxy'},
 'engine':'not detected in workspace','seed':48,
}
(ROOT/'measurements.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('NYOIBO_DONE',json.dumps(report))
