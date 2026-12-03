import bpy, math, os, json
from mathutils import Vector

OUT_DIR = "C:/Users/jawad/Documents/Codex/2026-12-02/va/work/JRPG_EmberLobby_20261203"
OUT_GLB = os.path.join(OUT_DIR, "JRPG_EmberLobby_Gate.glb")
SAND_IMAGE = "C:/Users/jawad/Documents/Codex/2026-12-02/va/work/JRPG_EmberLobby_sandstone.png"
PORTAL_IMAGE = "C:/Users/jawad/Documents/Codex/2026-12-02/va/work/JRPG_EmberLobby_portal.png"

os.makedirs(OUT_DIR, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 1.0

groups = {k: [] for k in ("platform", "steps", "structure", "dark", "gold", "violet", "cyan", "portal")}
mats = {}

def basic(name, color, metal=0, rough=.6, emission=None, strength=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    bs=m.node_tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value=(*color,1)
    bs.inputs["Metallic"].default_value=metal
    bs.inputs["Roughness"].default_value=rough
    if emission:
        try:
            bs.inputs["Emission Color"].default_value=(*emission,1)
            bs.inputs["Emission Strength"].default_value=strength
        except Exception: pass
    return m

def texmat(name, path, rough=.8, glow=0):
    m=basic(name,(.72,.60,.4),0,rough)
    bs=m.node_tree.nodes.get("Principled BSDF")
    t=m.node_tree.nodes.new("ShaderNodeTexImage"); t.name=name+"_Albedo"
    t.image=bpy.data.images.load(path,check_existing=True); t.image.pack()
    m.node_tree.links.new(t.outputs["Color"],bs.inputs["Base Color"])
    if glow:
        try:
            m.node_tree.links.new(t.outputs["Color"],bs.inputs["Emission Color"])
            bs.inputs["Emission Strength"].default_value=glow
        except Exception: pass
    return m

mats["platform"]=texmat("MAT_Generated_Sandstone_Platform",SAND_IMAGE,.86)
mats["steps"]=texmat("MAT_Generated_Sandstone_Steps",SAND_IMAGE,.86)
mats["structure"]=texmat("MAT_Generated_Sandstone_Shrine",SAND_IMAGE,.82)
mats["dark"]=basic("MAT_Obsidian_Inlay",(.025,.032,.065),.38,.32)
mats["gold"]=basic("MAT_Aged_Champagne_Gold",(.62,.32,.085),.72,.28)
mats["violet"]=basic("MAT_Portal_Violet_Emission",(.30,.025,.8),.12,.25,(.38,.015,1),2.0)
mats["cyan"]=basic("MAT_Portal_Cyan_Emission",(.015,.42,.62),.1,.22,(.01,.72,1),2.5)
mats["portal"]=texmat("MAT_Generated_Portal_Vortex",PORTAL_IMAGE,.2,1.25)

def finish(obj,name,key,bevel=0,smooth=False):
    obj.name=name
    obj.data.materials.clear(); obj.data.materials.append(mats[key])
    if bevel:
        b=obj.modifiers.new("Chiseled_Edges","BEVEL")
        b.width=min(bevel,min(obj.dimensions)*.22); b.segments=2
    if smooth:
        for p in obj.data.polygons: p.use_smooth=True
    groups[key].append(obj); return obj

def box(name,loc,dims,key,bevel=.06):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object; o.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,name,key,bevel)

def cylinder(name,loc,r,depth,key,vertices=96,bevel=.05):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=depth,location=loc)
    return finish(bpy.context.object,name,key,bevel)

def torus(name,loc,r,minor,key,rotation=(0,0,0),segments=80,minor_segments=10):
    bpy.ops.mesh.primitive_torus_add(major_segments=segments,minor_segments=minor_segments,
        major_radius=r,minor_radius=minor,location=loc,rotation=rotation)
    return finish(bpy.context.object,name,key,0,True)

def cone(name,loc,r1,r2,depth,key,vertices=8):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=r1,radius2=r2,depth=depth,location=loc)
    return finish(bpy.context.object,name,key,.025)

def ico(name,loc,r,scale,key):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=loc)
    o=bpy.context.object; o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(o,name,key,0)

# Raised plaza with a shallow stair approach facing +Y in Blender.
cylinder("Lobby_Platform",(0,0,.22),4.5,.44,"platform",96,.07)
for i,(y,z) in enumerate(((4.9,.31),(5.9,.22),(6.9,.12)),1):
    box("Lobby_Entry_Step_%02d"%i,(0,y,z),(3.15,1.0,.22),"steps",.055)

# Shrine columns, feet, capitals, and stepped crown.
for side in (-1,1):
    x=side*2.72
    box("Shrine_Pillar_%s"%side,(x,0,2.90),(1.04,1.28,5.02),"structure",.12)
    box("Shrine_Foot_%s"%side,(x,0,.67),(1.55,1.72,.50),"structure",.09)
    box("Shrine_Capital_%s"%side,(x,0,5.24),(1.55,1.62,.50),"structure",.08)
    box("Front_Pillar_Inlay_%s"%side,(x,.665,2.82),(.12,.045,3.65),"gold",.02)
box("Shrine_Lintel",(0,0,5.38),(7.12,1.50,.90),"structure",.12)
box("Shrine_Crown",(0,0,5.97),(7.75,1.82,.34),"structure",.08)
cone("Crown_Crystal_Stone",(0,0,6.56),.63,.18,.92,"structure",8)
box("Crown_Gold_Line",(0,.94,6.00),(5.35,.065,.07),"gold",.02)

# Obsidian backing and front plaque.
box("Portal_Obsidian_Backplate",(0,-.55,3.02),(5.90,.24,4.92),"dark",.08)
box("Front_Name_Plaque",(0,.86,5.58),(3.24,.20,.62),"dark",.075)
box("Plaque_Gold_Upper_Rim",(0,.985,5.91),(3.20,.055,.055),"gold",.015)
box("Plaque_Gold_Lower_Rim",(0,.985,5.25),(3.20,.055,.055),"gold",.015)
bpy.ops.object.text_add(location=(0,.995,5.56))
label=bpy.context.object; label.name="RIFT_GATE_LABEL"
label.data.body="RIFT GATE"; label.data.align_x="CENTER"; label.data.align_y="CENTER"
label.data.size=.34; label.data.extrude=.006
label.rotation_euler=(math.pi/2,0,math.pi)
bpy.ops.object.convert(target="MESH")
finish(bpy.context.object,"RIFT_GATE_LABEL","gold",0)

# Energy rings face +Y, toward the existing spawn after GLB axis conversion.
torus("Portal_Outer_Ring",(0,.60,3.02),2.28,.13,"violet",(-math.pi/2,0,0),96,12)
torus("Portal_Inner_Ring",(0,.70,3.02),2.04,.045,"cyan",(-math.pi/2,0,0),96,8)

# Watertight, triangulated vortex disc with explicit radial UVs.
n=96; r=2.035; thickness=.045
front_y=thickness/2; back_y=-thickness/2
ring=[(r*math.cos(-2*math.pi*i/n),front_y,r*math.sin(-2*math.pi*i/n)) for i in range(n)]
back=[(x,back_y,z) for x,_,z in ring]
verts=ring+back+[(0,front_y,0),(0,back_y,0)]
front_center=2*n; back_center=2*n+1
faces=[]
for i in range(n):
    j=(i+1)%n
    faces.append([front_center,i,j])
    faces.append([back_center,n+j,n+i])
    faces.append([i,n+i,n+j,j])
mesh=bpy.data.meshes.new("PortalVortex_DiscMesh")
mesh.from_pydata(verts,[],faces); mesh.update()
uv=mesh.uv_layers.new(name="VortexUV")
for loop in mesh.loops:
    v=mesh.vertices[loop.vertex_index].co
    uv.data[loop.index].uv=(.5+v.x/(2*r),.5+v.z/(2*r))
disc=bpy.data.objects.new("Generated_Portal_Vortex",mesh); scene.collection.objects.link(disc)
disc.location=(0,.50,3.02); finish(disc,"Generated_Portal_Vortex","portal",0)

for i in range(12):
    a=2*math.pi*i/12; x=2.29*math.cos(a); z=3.02+2.29*math.sin(a)
    ico("Portal_Rim_Node_%02d"%i,(x,.78,z),.135,(1,.65,1.35),"cyan" if i%3==0 else "violet")

# Side lanterns and four rune crystals.
for side in (-1,1):
    x=side*3.86
    box("Lantern_Pedestal_%s"%side,(x,0,1.02),(.62,.74,1.40),"structure",.09)
    box("Lantern_Gold_Cap_%s"%side,(x,0,1.79),(.86,.92,.18),"gold",.04)
    cone("Lantern_Violet_Core_%s"%side,(x,.08,2.35),.27,.16,.86,"violet",6)
    box("Lantern_Cyan_Slit_%s"%side,(x,.40,2.35),(.085,.05,.62),"cyan",.018)
for i,(x,y) in enumerate(((-3.55,-2.85),(3.55,-2.85),(-3.55,2.85),(3.55,2.85))):
    cone("Platform_Rune_Crystal_%02d"%i,(x,y,.88),.30,.08,.90,"cyan" if i%2==0 else "violet",6)

# Fine platform filigree and stair edges.
torus("Platform_Gold_Perimeter",(0,0,.45),4.34,.060,"gold",segments=96,minor_segments=8)
torus("Platform_Cyan_Inlay",(0,0,.47),3.98,.027,"cyan",segments=96,minor_segments=8)
for side in (-1,1):
    box("Step_Gold_Edge_%s"%side,(side*1.45,5.40,.425),(.07,.90,.045),"gold",.01)

def uv_world(obj,scale=.24):
    if not obj.data.uv_layers: obj.data.uv_layers.new(name="GeneratedUV")
    uvdata=obj.data.uv_layers.active.data
    for poly in obj.data.polygons:
        n=poly.normal; axis=max(range(3),key=lambda k:abs(n[k]))
        axes=(1,2) if axis==0 else ((0,2) if axis==1 else (0,1))
        for li in poly.loop_indices:
            co=obj.data.vertices[obj.data.loops[li].vertex_index].co
            uvdata[li].uv=(co[axes[0]]*scale,co[axes[1]]*scale)

def join_group(key,name,textured=False):
    obs=groups[key]
    if not obs: return None
    for o in obs:
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active=o
        for mod in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); o.select_set(False)
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]
    if len(obs)>1: bpy.ops.object.join()
    merged=bpy.context.object; merged.name=name; merged.data.name=name+"_Mesh"
    merged.data.materials.clear(); merged.data.materials.append(mats[key])
    for p in merged.data.polygons: p.material_index=0
    if textured: uv_world(merged)
    return merged

export=[]
for key,name,textured in [
    ("platform","LobbyPlatform",True),("steps","LobbySteps",True),("structure","ShrineStructure",True),
    ("dark","PortalObsidian",False),("gold","GoldFiligree",False),("violet","PortalVioletEnergy",False),
    ("cyan","PortalCyanEnergy",False),("portal","PortalVortexSurface",False)]:
    o=join_group(key,name,textured)
    if o: export.append(o)

allv=[]; report=[]
for o in export:
    ws=[o.matrix_world@v.co for v in o.data.vertices]; allv.extend(ws)
    report.append({"name":o.name,"triangles":sum(len(p.vertices)-2 for p in o.data.polygons),
        "vertices":len(o.data.vertices),"dimensions_m":[round(x,4) for x in o.dimensions],
        "material":o.data.materials[0].name if o.data.materials else None})
mins=[min(v[i] for v in allv) for i in range(3)]; maxs=[max(v[i] for v in allv) for i in range(3)]
meta={"mesh_count":len(export),"meshes":report,"bounds_m":[round(maxs[i]-mins[i],4) for i in range(3)],
      "asymmetric_front":"entry steps and RIFT GATE plaque are on source +Y; expected Roblox -Z after GLB axis conversion",
      "textures":[SAND_IMAGE,PORTAL_IMAGE]}
with open(os.path.join(OUT_DIR,"JRPG_EmberLobby_metadata.json"),"w",encoding="utf-8") as f: json.dump(meta,f,indent=2)

bpy.ops.object.select_all(action="DESELECT")
for o in export: o.select_set(True)
bpy.context.view_layer.objects.active=export[0]
bpy.ops.export_scene.gltf(filepath=OUT_GLB,export_format="GLB",use_selection=True,
    export_apply=True,export_yup=True,export_cameras=False,export_lights=False,
    export_materials="EXPORT",export_image_format="AUTO",export_jpeg_quality=92,
    export_image_quality=92,export_extras=False)
print("EXPORT_PATH",OUT_GLB)
print("METADATA",json.dumps(meta))
print("GLB_BYTES",os.path.getsize(OUT_GLB))
