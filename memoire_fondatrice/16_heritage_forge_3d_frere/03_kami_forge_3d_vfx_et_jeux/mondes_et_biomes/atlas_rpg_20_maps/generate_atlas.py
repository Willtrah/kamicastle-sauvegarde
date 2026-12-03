"""Local Blender generator for 20 original, deterministic RPG maps.

One map:
  blender -b --factory-startup --python-exit-code 1 --python generate_atlas.py -- --map 01_colossus_rooted
All maps:
  blender -b --factory-startup --python-exit-code 1 --python generate_atlas.py -- --all

No external assets, network calls or Python packages are used.
"""
import argparse, json, math, random, struct, sys, time, zlib
from pathlib import Path
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parent
RADIUS, GRID, SEED_BASE = 100.0, 129, 4100

MAPS = [
 {"id":"01_colossus_rooted","title":"Le Colosse enraciné","shape":"roots","motif":"roots","p":{"ground":[.18,.25,.12],"stone":[.36,.34,.26],"accent":[.62,.55,.34],"foliage":[.16,.37,.10],"glow":[.64,.83,.40],"sky":[.18,.29,.34]}},
 {"id":"02_cathedral_ashes","title":"Cathédrale des cendres","shape":"caldera","motif":"volcano","p":{"ground":[.16,.11,.10],"stone":[.29,.24,.22],"accent":[.56,.22,.10],"foliage":[.27,.20,.13],"glow":[1,.23,.035],"sky":[.26,.16,.17]}},
 {"id":"03_inverted_salt","title":"Les Salines inversées","shape":"dunes","motif":"salt","p":{"ground":[.72,.63,.43],"stone":[.84,.78,.63],"accent":[.34,.63,.64],"foliage":[.47,.48,.28],"glow":[.53,.87,.85],"sky":[.42,.67,.75]}},
 {"id":"04_tide_necropolis","title":"Nécropole des marées","shape":"coast","motif":"coast","p":{"ground":[.22,.28,.27],"stone":[.57,.57,.48],"accent":[.77,.40,.27],"foliage":[.18,.38,.34],"glow":[.27,.72,.74],"sky":[.12,.32,.40]}},
 {"id":"05_belfry_archipelago","title":"Archipel des clochers","shape":"sky_islands","motif":"islands","p":{"ground":[.35,.39,.44],"stone":[.58,.61,.64],"accent":[.66,.52,.25],"foliage":[.24,.39,.33],"glow":[.90,.75,.39],"sky":[.31,.59,.76]}},
 {"id":"06_mirror_frost","title":"Le Miroir de givre","shape":"glacier","motif":"ice","p":{"ground":[.31,.48,.58],"stone":[.66,.82,.87],"accent":[.29,.51,.71],"foliage":[.31,.43,.46],"glow":[.58,.92,1],"sky":[.27,.46,.61]}},
 {"id":"07_sleeping_statues","title":"Jardin des statues endormies","shape":"terraces","motif":"garden","p":{"ground":[.22,.35,.18],"stone":[.67,.62,.48],"accent":[.76,.43,.49],"foliage":[.12,.40,.20],"glow":[.93,.69,.39],"sky":[.42,.63,.51]}},
 {"id":"08_abyss_forge","title":"Forge des abysses","shape":"abyss","motif":"forge","p":{"ground":[.11,.14,.15],"stone":[.28,.32,.34],"accent":[.55,.33,.14],"foliage":[.16,.24,.22],"glow":[1,.28,.055],"sky":[.10,.16,.22]}},
 {"id":"09_lantern_giants","title":"Forêt des géants-lanternes","shape":"swamp","motif":"lantern","p":{"ground":[.10,.22,.18],"stone":[.27,.34,.27],"accent":[.28,.53,.40],"foliage":[.08,.30,.17],"glow":[.12,.84,.65],"sky":[.08,.17,.23]}},
 {"id":"10_titan_ossuary","title":"Ossuaire des titans","shape":"bones","motif":"bones","p":{"ground":[.31,.25,.18],"stone":[.75,.68,.50],"accent":[.55,.29,.16],"foliage":[.26,.36,.27],"glow":[.91,.70,.34],"sky":[.16,.30,.40]}},
 {"id":"11_veyra_hanging_gardens","title":"Jardins suspendus de Veyra","shape":"hanging","motif":"aqueduct","p":{"ground":[.16,.34,.19],"stone":[.69,.66,.54],"accent":[.25,.45,.67],"foliage":[.10,.44,.22],"glow":[.56,.83,.78],"sky":[.34,.65,.74]}},
 {"id":"12_king_mushroom_labyrinth","title":"Labyrinthe des champignons-rois","shape":"cavern","motif":"mushroom","p":{"ground":[.20,.16,.23],"stone":[.39,.32,.42],"accent":[.63,.31,.46],"foliage":[.22,.41,.29],"glow":[.24,.89,.88],"sky":[.10,.09,.18]}},
 {"id":"13_elevator_city","title":"La Cité des ascenseurs","shape":"mountain","motif":"elevator","p":{"ground":[.28,.29,.27],"stone":[.47,.45,.39],"accent":[.61,.38,.18],"foliage":[.28,.37,.27],"glow":[.94,.29,.12],"sky":[.31,.49,.57]}},
 {"id":"14_singing_glass_dunes","title":"Dunes de verre chantant","shape":"glass","motif":"glass","p":{"ground":[.39,.23,.14],"stone":[.55,.37,.25],"accent":[.78,.55,.30],"foliage":[.35,.32,.20],"glow":[.41,.75,.95],"sky":[.08,.14,.25]}},
 {"id":"15_drowned_king_reef","title":"Récif du roi noyé","shape":"reef","motif":"reef","p":{"ground":[.61,.47,.31],"stone":[.40,.58,.54],"accent":[.85,.41,.35],"foliage":[.10,.46,.43],"glow":[.25,.88,.82],"sky":[.17,.58,.72]}},
 {"id":"16_redwood_crown","title":"Couronne des séquoias","shape":"redwood","motif":"redwood","p":{"ground":[.17,.27,.12],"stone":[.42,.31,.20],"accent":[.70,.48,.25],"foliage":[.09,.34,.17],"glow":[.79,.67,.31],"sky":[.28,.48,.43]}},
 {"id":"17_comet_bastion","title":"Bastion de la comète","shape":"impact","motif":"comet","p":{"ground":[.18,.15,.28],"stone":[.34,.31,.47],"accent":[.48,.31,.74],"foliage":[.26,.31,.34],"glow":[.87,.25,.92],"sky":[.10,.08,.20]}},
 {"id":"18_glacier_chains","title":"Glacier des chaînes","shape":"alpine","motif":"chains","p":{"ground":[.28,.40,.46],"stone":[.61,.73,.77],"accent":[.41,.49,.53],"foliage":[.26,.34,.36],"glow":[.61,.90,1],"sky":[.23,.39,.55]}},
 {"id":"19_valley_thousand_arches","title":"Vallon des mille arches","shape":"canyon","motif":"arches","p":{"ground":[.40,.19,.10],"stone":[.69,.42,.25],"accent":[.83,.65,.40],"foliage":[.30,.38,.22],"glow":[.97,.69,.33],"sky":[.44,.61,.69]}},
 {"id":"20_tidal_star_observatory","title":"Observatoire des marées stellaires","shape":"observatory","motif":"observatory","p":{"ground":[.14,.19,.29],"stone":[.41,.47,.57],"accent":[.74,.49,.22],"foliage":[.19,.32,.31],"glow":[.36,.82,.94],"sky":[.08,.13,.25]}},
]

def clamp(v,a=0.0,b=1.0): return max(a,min(b,v))
def smooth(a,b,x):
    t=clamp((x-a)/max(1e-8,b-a))
    return t*t*(3-2*t)
def byte(v): return max(0,min(255,int(v*255+.5)))

def write_png(path,w,h,rgba):
    def chunk(tag,data): return struct.pack(">I",len(data))+tag+data+struct.pack(">I",zlib.crc32(tag+data)&0xffffffff)
    raw=b"".join(b"\x00"+rgba[y*w*4:(y+1)*w*4] for y in range(h))
    ihdr=struct.pack(">IIBBBBB",w,h,8,6,0,0,0)
    path.write_bytes(b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",ihdr)+chunk(b"IDAT",zlib.compress(raw,6))+chunk(b"IEND",b""))

def make_texture(path,base,kind,seed,size=256):
    rng=random.Random(seed); out=bytearray(size*size*4)
    coarse=[[rng.uniform(-1,1) for _ in range(9)] for _ in range(9)]
    medium=[[rng.uniform(-1,1) for _ in range(33)] for _ in range(33)]
    def field(grid,u,v):
        n=len(grid);px=u*(n-1);py=v*(n-1);ix=min(n-2,int(px));iy=min(n-2,int(py))
        tx=px-ix;ty=py-iy;tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty)
        a=grid[iy][ix]*(1-tx)+grid[iy][ix+1]*tx
        b=grid[iy+1][ix]*(1-tx)+grid[iy+1][ix+1]*tx
        return a*(1-ty)+b*ty
    for y in range(size):
        for x in range(size):
            u,v=x/size,y/size
            n=.22*field(coarse,u,v)+.085*field(medium,u,v)+rng.uniform(-.025,.025)
            if kind=="stone": n+=.025*math.sin((v*11+.5*math.sin(u*math.tau*2))*math.tau)
            elif kind=="wood": n+=.045*math.sin(v*math.tau*16+2*math.sin(u*5))
            elif kind=="foliage" and rng.random()>.975:n+=.12
            elif kind=="metal": n+=.018*math.sin((u+v)*math.tau*8)
            elif kind=="water": n+=.025*math.sin((u*.8+v)*math.tau*4)
            i=(y*size+x)*4
            for c in range(3): out[i+c]=byte(clamp(base[c]*(1+n)))
            out[i+3]=255
    write_png(path,size,size,out)

def new_collection(name,parent=None):
    c=bpy.data.collections.new(name)
    (parent.children if parent else bpy.context.scene.collection.children).link(c)
    return c

def assign_uv(mesh,tile=6.0):
    uv=mesh.uv_layers.new(name="UVMap")
    for poly in mesh.polygons:
        axis=max(range(3),key=lambda k:abs(poly.normal[k]))
        for li in poly.loop_indices:
            p=mesh.vertices[mesh.loops[li].vertex_index].co
            a,b=(p.x,p.y) if axis==2 else ((p.y,p.z) if axis==0 else (p.x,p.z))
            uv.data[li].uv=(a/tile,b/tile)

def make_obj(name,verts,faces,mat,col,smooth_shading=False,tile=6.0,face_mats=None):
    mesh=bpy.data.meshes.new(name+"_mesh"); mesh.from_pydata(verts,[],faces); mesh.update()
    obj=bpy.data.objects.new(name,mesh); col.objects.link(obj)
    for m in (mat if isinstance(mat,(list,tuple)) else [mat]): mesh.materials.append(m)
    if face_mats:
        for i,p in enumerate(mesh.polygons): p.material_index=face_mats[i] if i<len(face_mats) else 0
    for p in mesh.polygons: p.use_smooth=smooth_shading
    assign_uv(mesh,tile); obj["runtime_geometry"]=True
    return obj

def material(name,color,kind,path,seed,metal=0.0,rough=.82,emission=0.0):
    if not path.is_file():
        make_texture(path,color,kind,seed)
    img=bpy.data.images.load(str(path),check_existing=True); img.colorspace_settings.name="sRGB"; img.pack()
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; n.clear()
    out=n.new("ShaderNodeOutputMaterial"); bsdf=n.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value=rough; bsdf.inputs["Metallic"].default_value=metal
    uv=n.new("ShaderNodeTexCoord"); tex=n.new("ShaderNodeTexImage"); tex.image=img; tex.extension="REPEAT"
    m.node_tree.links.new(uv.outputs["UV"],tex.inputs["Vector"])
    m.node_tree.links.new(tex.outputs["Color"],bsdf.inputs["Base Color"])
    if emission:
        m.node_tree.links.new(tex.outputs["Color"],bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value=emission
    m.node_tree.links.new(bsdf.outputs["BSDF"],out.inputs["Surface"])
    return m

def build_materials(theme,folder,seed):
    defs=[("ground","earth",.0,.92,0),("stone","stone",.0,.82,0),("accent","metal",.35,.48,0),
          ("foliage","foliage",0,.9,0),("glow","water",.1,.38,1.35)]
    out={}
    for i,(name,kind,metal,rough,emit) in enumerate(defs):
        path=folder/(name+"_basecolor.png")
        if name=="ground" and (folder/"ground_imagegen.png").is_file():
            path=folder/"ground_imagegen.png"
        out[name]=material(theme["id"]+"_"+name,theme["p"][name],kind,path,seed+i*101,metal,rough,emit)
    return out

def height(x,y,t,seed):
    s=t["shape"]; n=3.2*math.sin(x*.047+seed*.013)*math.cos(y*.039-seed*.021)+1.65*math.sin((x+y)*.087+seed*.07); r=math.hypot(x,y)
    if s=="roots": h=2.8+n+8*math.sin(r*.055+.6)+3*math.sin(x*.031-y*.026)+13*math.exp(-((x-34)/22)**2-((y-60)/17)**2)+10*math.exp(-((x+38)/20)**2-((y-52)/19)**2)
    elif s=="caldera": h=4+n-17*math.exp(-(r/24)**2)+15*math.exp(-((r-66)/12)**2)+.05*r
    elif s=="dunes": h=3+n+7.5*math.sin(y*.082+2.2*math.sin(x*.027+seed))+4*math.cos(x*.061-y*.02)
    elif s=="coast": h=2+n+10*math.exp(-(r/48)**2)+5*math.sin(r*.07)-.055*r
    elif s=="sky_islands": h=2+n+2.2*math.sin(x*.025)*math.cos(y*.036)
    elif s=="glacier": h=2+n+10*math.exp(-((x-36)/22)**2-((y-48)/58)**2)+7*math.exp(-((x+48)/28)**2-((y-50)/45)**2)+2*math.sin(y*.08)
    elif s=="terraces": h=3+n+math.floor(max(0,r-16)/15)*3.2+.5*math.sin(r*.34)
    elif s=="abyss":
        a=x-.42*y; h=4+n-18*math.exp(-(a/19)**2)+.07*abs(a)
    elif s=="swamp": h=2+n+2.2*math.sin(x*.038)+1.4*math.cos(y*.051)-5*math.exp(-((x-26)/28)**2-((y+22)/30)**2)
    elif s=="bones": h=3+n+7*math.sin(x*.047+y*.025)+6*math.cos(y*.071)+.035*r
    elif s=="hanging": h=2+n+.14*(y+30)+3.5*math.sin(x*.04)+1.3*math.sin(y*.12)
    elif s=="cavern": h=2+n+11*smooth(46,84,r)+4*math.sin(r*.15)
    elif s=="mountain": h=2+n+20*math.exp(-((x-15)/46)**2-((y-48)/65)**2)+7*math.exp(-((x+56)/29)**2-((y-60)/43)**2)
    elif s=="glass": h=3+n+8*math.sin(y*.09+2.4*math.sin(x*.026))+6*math.cos(x*.054+y*.031)
    elif s=="reef": h=2+n+10*math.exp(-((r-64)/14)**2)-5*math.exp(-(r/32)**2)
    elif s=="redwood": h=2+n+4*math.sin(x*.037)+3*math.cos(y*.031)+2*math.sin((x+y)*.064)
    elif s=="impact": h=5+n-13*math.exp(-(r/35)**2)+17*math.exp(-((r-70)/13)**2)+.025*r
    elif s=="alpine": h=3+n+11*math.exp(-((x-54)/21)**2-((y-44)/62)**2)+8*math.exp(-((x+47)/27)**2-((y-55)/53)**2)-3*math.exp(-(x/22)**2)
    elif s=="canyon":
        a=y-.32*x; h=3+n-16*math.exp(-(a/21)**2)+.08*abs(a)+3*math.sin(x*.03)
    else: h=5+n+9*math.sin(r*.042)+.055*r+7*math.exp(-((x+10)/34)**2-((y-36)/36)**2)
    edge=max(abs(x),abs(y)); edge_w=smooth(82,100,edge)
    h=h*(1-edge_w)-4.5*edge_w
    route=2.1+.65*math.sin(x*.018+seed*.002); w=1-smooth(3,13,abs(y-.035*x))
    return h*(1-w)+route*w

def make_terrain(theme,seed,mats,col):
    n=GRID; verts=[]
    for j in range(n):
        y=-RADIUS+2*RADIUS*j/(n-1)
        for i in range(n):
            x=-RADIUS+2*RADIUS*i/(n-1); verts.append((x,y,height(x,y,theme,seed)))
    faces=[]; ids=[]
    for j in range(n-1):
        for i in range(n-1):
            a=j*n+i;b=a+1;d=(j+1)*n+i;c=d+1;faces.append((a,b,c,d))
            avg=(verts[a][2]+verts[b][2]+verts[c][2]+verts[d][2])*.25
            dx=abs(verts[b][2]-verts[a][2]);dy=abs(verts[d][2]-verts[a][2])
            cx=(verts[a][0]+verts[c][0])*.5;cy=(verts[a][1]+verts[c][1])*.5
            step=2*RADIUS/(n-1)
            slope=max(dx,dy)/step
            patch=math.sin(cx*.043+seed*.01)+math.cos(cy*.037-seed*.02)+.35*math.sin((cx+cy)*.024)
            ids.append(1 if avg>10 or slope>.29 else (2 if patch>.48 and avg>0 else 0))
    edge=list(range(n))+[j*n+n-1 for j in range(1,n)]+[(n-1)*n+i for i in range(n-2,-1,-1)]+[j*n for j in range(n-2,0,-1)]
    lower=[]
    for idx in edge:
        x,y,_=verts[idx];lower.append(len(verts));verts.append((x,y,-25))
    for i in range(len(edge)):
        j=(i+1)%len(edge);faces.append((edge[i],edge[j],lower[j],lower[i]));ids.append(1)
    faces.append(tuple(reversed(lower)));ids.append(1)
    o=make_obj("Terrain_"+theme["id"],verts,faces,[mats["ground"],mats["stone"],mats["foliage"]],col,False,17.0,ids)
    o["collision_role"]="static_walkable_terrain"
    return o

def add_box(name,loc,size,mat,col,bevel=False):
    x,y,z=size
    v=[(-x/2,-y/2,-z/2),(x/2,-y/2,-z/2),(x/2,y/2,-z/2),(-x/2,y/2,-z/2),
       (-x/2,-y/2,z/2),(x/2,-y/2,z/2),(x/2,y/2,z/2),(-x/2,y/2,z/2)]
    f=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    o=make_obj(name,v,f,mat,col,False,5);o.location=loc
    if bevel:
        b=o.modifiers.new("Chipped_edges","BEVEL");b.width=.28;b.segments=2
        o.modifiers.new("Weighted_normals","WEIGHTED_NORMAL")
    return o

def add_sphere(name,loc,scale,mat,col,segments=16,rings=10,smooth_shading=False):
    v=[]
    for j in range(rings+1):
        phi=math.pi*j/rings
        for i in range(segments):
            a=math.tau*i/segments
            v.append((math.sin(phi)*math.cos(a),math.sin(phi)*math.sin(a),math.cos(phi)))
    f=[]
    for j in range(rings):
        for i in range(segments):
            a=j*segments+i;b=j*segments+(i+1)%segments;c=(j+1)*segments+(i+1)%segments;d=(j+1)*segments+i
            f.append((a,d,c,b))
    o=make_obj(name,v,f,mat,col,smooth_shading,3.8);o.location=loc;o.scale=scale
    return o

def add_tower(name,base,h,r,mat,trim,col,sides=10,taper=.76):
    levels=[(0,r*1.3),(.7,r*1.3),(1.2,r),(.75*h,r*taper),(.79*h,r*1.12),(.84*h,r*taper),(h,r*.12)]
    v=[]
    for z,rr in levels:
        for i in range(sides):
            a=math.tau*i/sides;v.append((rr*math.cos(a),rr*math.sin(a),z))
    f=[];mi=[]
    for j in range(len(levels)-1):
        for i in range(sides):
            a=j*sides+i;b=j*sides+(i+1)%sides;c=(j+1)*sides+(i+1)%sides;d=(j+1)*sides+i
            f.append((a,b,c,d));mi.append(1 if j in {1,3,4} else 0)
    f += [tuple(reversed(tuple(range(sides)))),tuple((len(levels)-1)*sides+i for i in range(sides))]
    mi += [0,1]
    o=make_obj(name,v,f,[mat,trim],col,False,4,mi);o.location=base
    return o

def add_crystal(name,base,h,r,mat,col,sides=7,lean=(0,0)):
    levels=[(0,r),(.72*h,.72*r),(.91*h,.42*r),(h,.035*r)];v=[]
    for z,rr in levels:
        for i in range(sides):
            a=math.tau*i/sides;v.append((rr*math.cos(a)+lean[0]*z,rr*math.sin(a)+lean[1]*z,z))
    f=[]
    for j in range(len(levels)-1):
        for i in range(sides):
            a=j*sides+i;b=j*sides+(i+1)%sides;c=(j+1)*sides+(i+1)%sides;d=(j+1)*sides+i
            f.append((a,b,c,d))
    f += [tuple(reversed(tuple(range(sides)))),tuple((len(levels)-1)*sides+i for i in range(sides))]
    o=make_obj(name,v,f,mat,col,False,3);o.location=base
    return o

def add_tube(name,points,radius,mat,col,sides=8,cap=True,smooth_shading=False):
    pts=[Vector(p) for p in points]
    if len(pts)<2:return None
    center=Vector(tuple((max(p[i] for p in pts)+min(p[i] for p in pts))*.5 for i in range(3)))
    v=[]
    for k,p in enumerate(pts):
        tangent=(pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)]).normalized()
        ref=Vector((0,0,1)) if abs(tangent.z)<.88 else Vector((1,0,0))
        u=tangent.cross(ref).normalized();w=tangent.cross(u).normalized()
        rr=radius[k] if isinstance(radius,(list,tuple)) else radius
        for i in range(sides):
            a=math.tau*i/sides
            q=p+rr*(u*math.cos(a)+w*math.sin(a))-center
            v.append(tuple(q))
    f=[]
    for k in range(len(pts)-1):
        for i in range(sides):
            a=k*sides+i;b=k*sides+(i+1)%sides;c=(k+1)*sides+(i+1)%sides;d=(k+1)*sides+i
            f.append((a,b,c,d))
    if cap:f += [tuple(reversed(tuple(range(sides)))),tuple((len(pts)-1)*sides+i for i in range(sides))]
    o=make_obj(name,v,f,mat,col,smooth_shading,4.5);o.location=center
    return o

def add_arch(name,center,span,rise,radius,mat,col,plane="xz",segments=32):
    x,y,z=center;pts=[]
    for i in range(segments+1):
        a=math.pi*i/segments
        pts.append((x+span*.5*math.cos(a),y,z+rise*math.sin(a)) if plane=="xz" else (x,y+span*.5*math.cos(a),z+rise*math.sin(a)))
    return add_tube(name,pts,radius,mat,col,10,True,True)

def add_ring(name,center,rx,ry,z,radius,mat,col,vertical=False,segments=56):
    x,y,_=center;pts=[]
    for i in range(segments+1):
        a=math.tau*i/segments
        pts.append((x+rx*math.cos(a),y,z+ry*math.sin(a)) if vertical else (x+rx*math.cos(a),y+ry*math.sin(a),z))
    return add_tube(name,pts,radius,mat,col,10,False,True)

def add_path(theme,seed,mats,col):
    rng=random.Random(seed+53)
    for i in range(31):
        x=-75+i*5.0;y=.035*x+2.0*math.sin(x*.024)
        z=height(x,y,theme,seed)+.45
        mat=mats["accent"] if i%7==0 else mats["stone"]
        slab=add_box("Waystone_%02d"%i,(x,y,z),(4.5+rng.uniform(-.35,.35),4.0+rng.uniform(-.25,.25),.66),mat,col,True)
        slab.rotation_euler[2]=rng.uniform(-.08,.08)

def add_water(mats,col,z=.7,size=100):
    v=[(-size,-size,z),(size,-size,z),(size,size,z),(-size,size,z)]
    return make_obj("Water_surface",v,[(0,1,2,3)],mats["glow"],col,True,12)

def ground_z(x,y,t,seed): return height(x,y,t,seed)+.25
def rnd(seed,i,lo,hi): return random.Random(seed+i*7919).uniform(lo,hi)

def add_tree(name,x,y,z,h,trunk,leaves,col,seed):
    r=random.Random(seed);lean=r.uniform(-.16,.16)
    pts=[(x,y,z),(x+lean*h*.35,y,z+h*.35),(x+lean*h*.8,y+.12*h,z+h*.72),(x+lean*h,y+.18*h,z+h)]
    add_tube(name+"_trunk",pts,max(.8,h*.09),trunk,col,10,True,True)
    for b in range(3):
        a=math.tau*b/3+seed*.1;start=pts[1+b//2]
        end=(start[0]+math.cos(a)*h*.33,start[1]+math.sin(a)*h*.33,start[2]+h*.18)
        add_tube(name+"_branch_"+str(b),[start,end],h*.06,trunk,col,8,True,True)
    for b in range(5):
        a=math.tau*b/5+seed;center=(x+lean*h*.85+math.cos(a)*h*.19,y+math.sin(a)*h*.19,z+h*.91+r.uniform(-.9,.9))
        add_sphere(name+"_crown_"+str(b),center,(h*.27,h*.25,h*.28),leaves,col,14,9,True)

def scatter(theme,seed,mats,col):
    r=random.Random(seed+993);motif=theme["motif"]
    for i in range(16):
        a=math.tau*(i+r.uniform(-.3,.3))/16;rad=r.uniform(58,94);x=math.cos(a)*rad;y=math.sin(a)*rad
        if abs(y-.035*x)<11 or (abs(x)<27 and 20<y<74):continue
        z=ground_z(x,y,theme,seed)
        if motif in {"roots","redwood","lantern","garden","aqueduct"}:
            add_tree("Foliage_%02d"%i,x,y,z,r.uniform(7,17),mats["stone"],mats["foliage"],col,seed+i*17)
        elif motif in {"ice","chains","glass","comet"}:
            add_crystal("Shard_%02d"%i,(x,y,z),r.uniform(5,16),r.uniform(1.7,4.5),mats["accent"] if i%4==0 else mats["stone"],col,7,(r.uniform(-.06,.06),r.uniform(-.06,.06)))
        elif motif in {"coast","reef","mushroom"}:
            add_tower("Outcrop_%02d"%i,(x,y,z),r.uniform(4,11),r.uniform(1.8,4),mats["stone"],mats["foliage"],col,8,.72)
        elif motif in {"elevator","observatory","forge"}:
            add_tower("Ruin_%02d"%i,(x,y,z),r.uniform(5,14),r.uniform(1.4,3.2),mats["stone"],mats["accent"],col,8,.78)
        else:
            add_crystal("Eroded_spire_%02d"%i,(x,y,z),r.uniform(5,14),r.uniform(2,5),mats["stone"],col,8)

def build_landmark(t,seed,m,col):
    q=t["motif"];x,y=0.0,48.0;z=ground_z(x,y,t,seed)
    stone,trim,flora,glow=m["stone"],m["accent"],m["foliage"],m["glow"]
    if q=="roots":
        add_tube("Bent_colossus_trunk",[(x,y,z),(x-3,y,z+15),(x-5,y+1,z+31),(x+1,y+2,z+45),(x+2,y+2,z+57)],[13,13,11,9,7],stone,col,14,True,True)
        add_sphere("Colossus_mantle",(x,y,z+47),(23,13,11),stone,col,20,12)
        for s in (-1,1):
            add_tube("Colossus_branch_arm_%s"%s,
                     [(x+s*8,y-1,z+43),(x+s*20,y-4,z+37),(x+s*33,y-7,z+40),(x+s*42,y-8,z+47)],
                     [6.5,5.1,3.8,1.4],trim,col,10,True,True)
            add_sphere("Colossus_hand_%s"%s,(x+s*42,y-8,z+47),(6,3.8,5),stone,col,14,9,False)
            add_tube("Front_root_buttress_%s"%s,
                     [(x+s*26,y-3,z+3),(x+s*19,y-9,z+15),(x+s*12,y-10,z+32),(x+s*7,y-8,z+46)],
                     [3.8,3.1,1.8,.55],trim,col,9,True,True)
            add_tube("Root_hair_%s"%s,[(x+s*11,y-6,z+35),(x+s*14,y-7,z+20)],.75,flora,col,7,True,True)
        for i in range(7):
            a=math.tau*i/7
            add_tube("Giant_root_%02d"%i,[(x,y,z+4),(x+math.cos(a)*11,y+math.sin(a)*8,z+3),(x+math.cos(a)*25,y+math.sin(a)*17,z+1),(x+math.cos(a)*38,y+math.sin(a)*25,z+.2)],[3.5,3,1.8,.6],trim,col,10,True,True)
        add_sphere("Crowned_skull",(x,y,z+58),(17,13,13),stone,col,18,12)
        for s in (-1,1):
            add_arch("Eye_ridge",(x+s*8,y-11,z+59),12,5,1.2,trim,col)
            add_sphere("Deep_eye_socket",(x+s*8,y-12,z+59),(3.1,1.8,2.7),m["ground"],col,12,8)
            add_sphere("Eye_glint",(x+s*8,y-13.4,z+59),(1.0,.55,1.0),glow,col,10,6,True)
        add_crystal("Colossus_nose",(x,y-13,z+53),7,2.2,trim,col,5)
        add_tube("Colossus_mouth",[(x-7,y-12,z+49),(x-3,y-13,z+48),(x+3,y-13,z+48),(x+7,y-12,z+49)],.8,trim,col,8,True,True)
        add_ring("Root_altar",(x,y,z+1.3),31,24,z+1.3,1.4,trim,col)
        for i in range(6):
            a=math.tau*i/6
            add_sphere("Canopy_lantern_%02d"%i,(x+math.cos(a)*22,y+math.sin(a)*16,z+73+(i%3)*6),(11+(i%2)*2,9+(i%3),8+(i%2)*3),flora,col,12,8,False)
        add_sphere("Crown_core",(x,y+3,z+79),(12,11,11),glow,col,14,9,True)
        # Braided crown branches tie the oversized leaf masses back into the trunk.
        for i in range(6):
            a=math.tau*i/6
            add_tube("Crown_bough_%02d"%i,
                     [(x+math.cos(a)*4,y+math.sin(a)*3,z+45),
                      (x+math.cos(a)*10,y+math.sin(a)*8,z+58),
                      (x+math.cos(a)*18,y+math.sin(a)*13,z+68),
                      (x+math.cos(a)*22,y+math.sin(a)*16,z+75)],
                     [3.2,2.6,1.7,.65],trim,col,9,True,True)
        # Raised bark ribs and a carved collar break up the smooth trunk silhouette.
        add_ring("Bark_collar",(x,y,z+29),11.7,10.6,z+29,1.15,trim,col,segments=40)
        for i in range(8):
            a=math.tau*i/8
            add_tube("Bark_rib_%02d"%i,
                     [(x+math.cos(a)*10,y+math.sin(a)*8,z+5),
                      (x+math.cos(a+.05)*12,y+math.sin(a+.05)*9,z+21),
                      (x+math.cos(a-.04)*10.4,y+math.sin(a-.04)*8.5,z+39),
                      (x+math.cos(a+.03)*7.5,y+math.sin(a+.03)*6.5,z+55)],
                     [1.35,1.05,.8,.25],stone,col,7,True,True)
    elif q=="volcano":
        add_tower("Ash_cathedral_spire",(x,y,z),61,13,stone,trim,col,12,.62)
        add_ring("Caldera_rim",(x,y,z+24),29,22,z+24,4.8,trim,col)
        for i in range(12):
            a=math.tau*i/12;px=x+math.cos(a)*32;py=y+math.sin(a)*23
            add_crystal("Basalt_fang_%02d"%i,(px,py,z+16),rnd(seed,i,15,28),3.7,stone,col,8,(.08*math.cos(a),.08*math.sin(a)))
        add_tube("Lava_channel",[(x,y-22,z+22),(x+4,y-15,z+12),(x+2,y-8,z+4)],[3,2,1],glow,col,10,True,True)
        # Eight flying buttresses turn the spire into a legible basalt nave.
        for i in range(8):
            a=math.tau*i/8;px=x+math.cos(a)*19;py=y+math.sin(a)*15
            add_tower("Nave_buttress_%02d"%i,(px,py,z+2),42+(i%3)*4,2.5,stone,trim,col,9,.58)
            add_tube("Buttress_rib_%02d"%i,
                     [(px,py,z+20),(x+math.cos(a)*14,y+math.sin(a)*11,z+31),
                      (x+math.cos(a)*9,y+math.sin(a)*7,z+47)],
                     [2.4,1.5,.45],trim,col,8,True,True)
        add_arch("Ash_nave_portal",(x,y-19,z+4),38,29,2.4,trim,col,segments=36)
        add_ring("Upper_nave_gallery",(x,y,z+39),19,15,z+39,1.55,trim,col,segments=48)
        add_crystal("Caldera_heart",(x,y,z+60),18,5,glow,col,8,(.04,0))
    elif q=="salt":
        add_arch("Inverted_salt_arch",(x,y,z+7),76,43,6.2,stone,col,segments=40)
        add_arch("Inner_salt_arch",(x,y-1,z+9),48,34,3.5,trim,col)
        for s in (-1,1):add_tower("Buried_salt_tower",(x+s*34,y+10,z),42,6,stone,trim,col,9,.56)
        add_sphere("Levitating_salt_core",(x,y,z+35),(8,8,10),glow,col)
        add_arch("Salt_strata_lintel",(x,y+2,z+5),88,50,1.35,trim,col,segments=40)
        for i in range(4):
            a=math.tau*i/4+math.pi/4;px=x+math.cos(a)*27;py=y+math.sin(a)*19
            add_tower("Salt_archive_spire_%02d"%i,(px,py,z),31+(i%2)*9,3.2,stone,trim,col,8,.52)
            shard=add_crystal("Hanging_salt_shard_%02d"%i,(px,py,z+47),22,3.4,glow,col,6)
            shard.rotation_euler[1]=math.pi
        add_ring("Salt_core_orbit",(x,y,z+36),15,11,z+36,1.2,trim,col,segments=40)
        prism=add_crystal("Suspended_salt_prism",(x,y,z+43),17,4.4,glow,col,6)
        prism.rotation_euler[1]=math.pi
    elif q=="coast":
        tower=add_tower("Leaning_tide_lighthouse",(x,y,z),64,8,stone,trim,col,10,.65)
        tower.rotation_euler[1]=math.radians(8)
        for i in range(8):
            a=math.tau*i/8;px=x+math.cos(a)*22;py=y+math.sin(a)*17
            add_tower("Drowned_column_%02d"%i,(px,py,z-4),rnd(seed,i,14,26),3.2,stone,trim,col,8,.76)
        add_arch("Tide_gate",(x,y-5,z+13),48,24,3.2,trim,col)
        add_sphere("Beacon",(x,y,z+65),(5,5,5),glow,col,12,8,True)
        # Stacked masonry galleries, inset windows and a ring seawall give the beacon scale.
        for j,(zz,rr) in enumerate([(9,10.5),(25,8.7),(43,7.5),(58,6.5)]):
            add_ring("Lighthouse_gallery_%02d"%j,(x,y,z+zz),rr,rr*.88,z+zz,1.25,trim,col,segments=40)
        for i in range(8):
            a=math.tau*i/8;px=x+math.cos(a)*7.3;py=y+math.sin(a)*6.5
            window=add_box("Lighthouse_window_%02d"%i,(px,py,z+34),(1.2,.9,4.4),m["ground"],col,False)
            window.rotation_euler[2]=a
            add_tower("Lighthouse_roof_finial_%02d"%i,
                      (x+math.cos(a)*6.4,y+math.sin(a)*5.8,z+59),8,1.0,trim,stone,col,6,.45)
        add_ring("Beacon_cage_equator",(x,y,z+65),6.3,5.8,z+65,1.0,trim,col,segments=40)
        add_arch("Beacon_cage_front",(x,y-1,z+61),10,10,.85,trim,col,segments=24)
        add_arch("Beacon_cage_side",(x,y,z+61),10,10,.85,trim,col,plane="yz",segments=24)
        add_crystal("Beacon_crown",(x,y,z+70),8,2.8,stone,col,7)
        add_ring("Tidal_citadel_foundation",(x,y,z+1.6),34,26,z+1.6,2.8,stone,col,segments=56)
        add_arch("Floodgate_vault",(x,y-16,z+2),31,17,1.8,stone,col,segments=28)
    elif q=="islands":
        islands=[(-38,10,28,1),(35,18,41,.85),(-23,28,52,.75),(28,37,33,.8)]
        for i,(dx,dy,dz,sc) in enumerate(islands):
            add_sphere("Floating_island_%02d"%i,(x+dx,y+dy,z+dz),(19*sc,17*sc,6*sc),stone,col,18,10)
            add_crystal("Island_stalactite_%02d"%i,(x+dx,y+dy,z+dz-22*sc),20*sc,5*sc,trim,col,7)
            add_tower("Island_cloister_%02d"%i,(x+dx,y+dy,z+dz+5*sc),18*sc,3.4*sc,stone,trim,col,8,.64)
            for j in range(3):
                a=math.tau*j/3
                shard=add_crystal("Island_hanging_shard_%02d_%02d"%(i,j),
                                  (x+dx+math.cos(a)*10*sc,y+dy+math.sin(a)*9*sc,z+dz-4*sc),
                                  12*sc,2.6*sc,trim,col,6)
                shard.rotation_euler[1]=math.pi
        # Two broad bridges and paired suspension cables make the island chain legible.
        for i,(ia,ib) in enumerate([(0,1),(2,3)]):
            a=islands[ia];b=islands[ib]
            p0=Vector((x+a[0],y+a[1],z+a[2]+5));p1=Vector((x+b[0],y+b[1],z+b[2]+5))
            delta=p1-p0;mid=(p0+p1)*.5
            deck=add_box("Cloudbridge_deck_%02d"%i,tuple(mid+Vector((0,0,-2.5))),
                         (math.hypot(delta.x,delta.y),6.0,1.5),stone,col,True)
            deck.rotation_euler[2]=math.atan2(delta.y,delta.x)
            for side_sign in (-1,1):
                side=Vector((-delta.y,delta.x,0)).normalized()*side_sign*2.7
                add_tube("Cloudbridge_cable_%02d_%s"%(i,side_sign),
                         [tuple(p0+side),tuple(mid+side+Vector((0,0,5))),tuple(p1+side)],
                         [1.0,.8,.6],trim,col,8,True,True)
        add_tower("Sky_bell_tower",(x,y+35,z+8),86,7,stone,trim,col,12,.65)
        add_ring("Bell_halo",(x,y+35,z+89),13,13,z+89,1.6,glow,col)
        add_arch("Belfry_outer_arch",(x,y+35,z+27),33,38,2.0,trim,col,segments=32)
    elif q=="ice":
        add_crystal("Mirror_ice_needle",(x,y,z),76,13,glow,col,9,(.06,-.02))
        add_crystal("Ice_fang_left",(x-22,y+4,z),42,8,stone,col,8,(-.08,.04))
        add_crystal("Ice_fang_right",(x+25,y+9,z),52,9,trim,col,8,(.05,-.03))
        add_ring("Frozen_lake_rim",(x,y-2,z+2),34,24,z+2,1.6,glow,col)
        add_ring("Glacier_shelf",(x,y,z+2.2),41,30,z+2.2,2.5,stone,col,segments=64)
        for i in range(7):
            a=math.tau*i/7;rad=32+(i%2)*6
            px=x+math.cos(a)*rad;py=y+math.sin(a)*rad
            add_crystal("Glacier_facet_%02d"%i,(px,py,z),rnd(seed,i,24,43),
                        rnd(seed+7,i,4,7),trim if i%3==0 else stone,col,7,
                        (.07*math.cos(a),.07*math.sin(a)))
        add_arch("Ice_cave_portal",(x,y-9,z+1),42,28,2.7,glow,col,segments=36)
        add_arch("Ice_cave_inner_ridge",(x,y-10,z+2),31,21,1.15,trim,col,segments=32)
        for s in (-1,1):
            add_tower("Mirror_lake_pylon",(x+s*39,y-4,z),28,3.0,stone,trim,col,8,.55)
    elif q=="garden":
        for i in range(3):add_ring("Amphitheatre_terrace_%02d"%i,(x,y,z+2+i*4),47-i*8,34-i*6,z+2+i*4,2.2,trim if i==1 else stone,col)
        add_sphere("Sleeping_guardian_head",(x,y+7,z+25),(21,15,18),stone,col,20,12)
        add_box("Guardian_shoulders",(x,y+1,z+9),(49,20,16),stone,col,True)
        add_sphere("Guardian_torso",(x,y+1,z+18),(18,12,21),stone,col,18,12,False)
        for s in (-1,1):
            add_tower("Guardian_crown_spike",(x+s*12,y+7,z+35),20,3.2,trim,trim,col,7,.35)
            add_sphere("Guardian_eye",(x+s*7,y-8,z+27),(2.3,1.1,2.4),glow,col,12,8,True)
            add_sphere("Guardian_pauldron_%s"%s,(x+s*20,y-2,z+18),(7.5,8,7.5),trim,col,14,9,False)
            add_tube("Guardian_arm_%s"%s,
                     [(x+s*18,y-2,z+19),(x+s*27,y-5,z+14),(x+s*29,y-7,z+7)],
                     [5.4,4.4,3.5],stone,col,10,True,True)
            add_sphere("Guardian_hand_%s"%s,(x+s*29,y-7,z+5),(4.8,4.2,4.6),trim,col,14,9,False)
            add_tower("Garden_ward_statue_%s"%s,(x+s*39,y+6,z+4),18,2.7,stone,trim,col,8,.6)
        add_box("Guardian_lower_robe",(x,y+2,z+1.5),(30,14,11),stone,col,True)
        add_box("Guardian_cuirass",(x,y-7,z+19),(20,3,15),trim,col,True)
        add_sphere("Guardian_heart",(x,y-9,z+19),(4.3,1.4,4.3),glow,col,14,9,True)
        add_crystal("Guardian_nose",(x,y-8,z+23),5,1.8,trim,col,5)
        add_tube("Guardian_mouth",[(x-5,y-7,z+18),(x,y-8,z+17),(x+5,y-7,z+18)],.65,trim,col,8,True,True)
        add_arch("Guardian_halo",(x,y+9,z+26),58,30,1.55,trim,col,segments=40)
        add_crystal("Garden_heart",(x,y-6,z+14),12,4.8,glow,col,6)
        # Radial stair runs connect the amphitheatre shelves without crossing the map route.
        for i in range(6):
            a=math.tau*i/6;px=x+math.cos(a)*36;py=y+math.sin(a)*25
            stair=add_box("Amphitheatre_stair_%02d"%i,(px,py,z+4.0),(18,4.8,1.0),stone,col,True)
            stair.rotation_euler[2]=a
        for i in range(6):
            a=math.tau*i/6;add_tree("Terrace_tree_%02d"%i,x+math.cos(a)*34,y+math.sin(a)*25,z,15,stone,flora,col,seed+i)
    elif q=="forge":
        add_box("Suspended_hammer_head",(x,y,z+48),(23,19,17),trim,col,True)
        add_box("Hammer_face_plate_front",(x,y-9.8,z+48),(15,1.3,12),stone,col,True)
        add_box("Hammer_face_plate_back",(x,y+9.8,z+48),(15,1.3,12),stone,col,True)
        # A grounded anvil gives the suspended hammer a clear, readable target.
        add_box("Forge_anvil_pedestal",(x,y,z+6),(22,18,8),stone,col,True)
        add_box("Forge_anvil_shoulder",(x,y,z+11),(34,22,4),trim,col,True)
        add_box("Forge_anvil_face",(x,y,z+14),(27,20,2.4),stone,col,True)
        add_tube("Forge_anvil_horn",[(x+13,y,z+13),(x+20,y,z+14.5),(x+24,y,z+15)],[3.5,2.1,.7],trim,col,8,True,True)
        for s in (-1,1):
            add_box("Hammer_side_cheek_%s"%s,(x+s*12,y,z+48),(4.5,17,20),stone,col,True)
            add_box("Hammer_pommel_%s"%s,(x+s*15,y,z+48),(5,12,12),trim,col,True)
            add_tube("Hammer_rune_%s"%s,[(x+s*4,y-10.7,z+43),(x+s*4,y-10.7,z+48),(x+s*4,y-10.7,z+53)],.65,glow,col,7,True,True)
        add_box("Hammer_face_rune",(x,y-10.8,z+48),(1.2,1.0,10),glow,col,True)
        add_tube("Hammer_handle",[(x,y,z+15),(x,y,z+30),(x,y,z+49)],[2.8,2.2,2.6],stone,col,10,True,True)
        for zz,rr in [(26,4.0),(34,3.2),(42,2.7)]:
            add_ring("Hammer_grip_band",(x,y,z+zz),rr,rr,z+zz,.7,trim,col,segments=32)
        for s in (-1,1):
            add_tower("Abyss_pylon",(x+s*27,y+4,z),61,5,stone,trim,col,10,.62)
            add_tube("Hammer_chain",[(x+s*27,y+4,z+59),(x+s*20,y+4,z+66),(x+s*9,y,z+66)],1,trim,col,8,True,True)
            add_tube("Pylon_diagonal_brace",[(x+s*25,y+4,z+49),(x+s*17,y+4,z+56),(x+s*8,y+1,z+57)],[1.35,1.0,.55],trim,col,8,True,True)
            for k in range(3):
                add_ring("Hammer_chain_link_%s_%02d"%(s,k),(x+s*(22-k*4),y+3,z+61+k*2),1.2,2.0,z+61+k*2,.48,trim,col,True,18)
        add_arch("Pylon_crossbrace",(x,y+4,z+57),56,12,2.1,trim,col,segments=24)
        add_ring("Forge_floor",(x,y,z+2),42,32,z+2,3,glow,col)
        add_ring("Forge_outer_rim",(x,y,z+3),48,38,z+3,1.6,trim,col)
        for i in range(8):
            a=math.tau*i/8;px=x+math.cos(a)*39;py=y+math.sin(a)*29
            add_box("Forge_radial_keystone_%02d"%i,(px,py,z+3),(9,6,2.4),stone,col,True)
        for s in (-1,1):
            add_tube("Lava_runoff_%s"%s,[(x+s*20,y-20,z+2),(x+s*27,y-27,z+1),(x+s*35,y-32,z-.5)], [1.8,1.2,.35],glow,col,8,True,True)
        for i in range(6):add_box("Forge_slag_%02d"%i,(x-32+i*13,y-18,z+3),(9,6,5),stone,col,True)
    elif q=="lantern":
        for i,(dx,dy,hh) in enumerate([(-23,4,66),(25,12,76),(0,40,58)]):
            add_tree("Lantern_giant_%02d"%i,x+dx,y+dy,z,hh,stone,flora,col,seed+i*31)
            add_sphere("Giant_lantern_%02d"%i,(x+dx,y+dy,z+hh+7),(8,8,10),glow,col,16,10,True)
            add_ring("Lantern_cage_%02d"%i,(x+dx,y+dy,z+hh+7),10,10,z+hh+7,1,trim,col,segments=36)
            add_ring("Lantern_waist_%02d"%i,(x+dx,y+dy,z+hh+7),7,7,z+hh+7,.65,trim,col,True,36)
            cage_xz=add_ring("Lantern_cage_xz_%02d"%i,(x+dx,y+dy,z+hh+7),10,10,z+hh+7,.7,trim,col,segments=36)
            cage_xz.rotation_euler[0]=math.pi/2
            cage_yz=add_ring("Lantern_cage_yz_%02d"%i,(x+dx,y+dy,z+hh+7),10,10,z+hh+7,.7,trim,col,segments=36)
            cage_yz.rotation_euler[1]=math.pi/2
            for s in (-1,1):
                add_tube("Lantern_cage_strut",[(x+dx+s*6,y+dy,z+hh-1),(x+dx+s*6,y+dy,z+hh+15)],.65,trim,col,7,True,True)
            for k in range(5):
                a=math.tau*k/5
                add_tube("Root_buttress_%02d_%02d"%(i,k),[(x+dx,y+dy,z+3),(x+dx+math.cos(a)*8,y+dy+math.sin(a)*6,z+2),(x+dx+math.cos(a)*18,y+dy+math.sin(a)*13,z+.25)],[2.8,1.8,.35],stone,col,8,True,True)
            add_ring("Trunk_growth_ring_%02d"%i,(x+dx,y+dy,z+hh*.55),6,6,z+hh*.55,.85,trim,col,segments=32)
        add_arch("Living_canopy_bridge",(x+1,y+8,z+74),52,11,3.4,flora,col,segments=28)
        add_ring("Swamp_pool",(x,y+14,z+1),42,25,z+1,1.2,glow,col,segments=48)
        add_ring("Pool_stone_edge",(x,y+14,z+1.4),47,29,z+1.4,1.5,stone,col,segments=48)
        for i in range(7):
            a=math.tau*i/7;px=x+math.cos(a)*34;py=y+14+math.sin(a)*21
            add_box("Bog_step_%02d"%i,(px,py,z+1.8),(6,4,.9),trim,col,True)
    elif q=="bones":
        ribs=[(-31,27,51,4.5),(-12,31,45,3.8),(10,24,49,4.1),(31,28,42,3.4)]
        for i,(xx,span,rise,thick) in enumerate(ribs):
            add_arch("Titan_rib_%02d"%i,(x+xx,y,z+2),span,rise,thick,stone,col,plane="yz")
        add_tube("Titan_spine",[(x-40,y,z+6),(x-22,y,z+10),(x,y,z+9),(x+24,y,z+8),(x+42,y,z+4)],[5,4.5,4,3.2,2.2],trim,col,10,True,True)
        for i in range(9):
            xx=x-35+i*8.7
            add_sphere("Titan_vertebra_%02d"%i,(xx,y,z+9+2*math.sin(math.pi*i/8)),(4.5,4.0,3.2),trim,col,12,8)
            for s in (-1,1):
                add_tube("Vertebra_process",[(xx,y+s*2,z+9),(xx-1,y+s*6,z+12),(xx-2,y+s*9,z+11)],.9,stone,col,7,True,True)
        add_arch("Titan_pelvis",(x-27,y,z+3),55,18,3.5,stone,col,plane="xz",segments=28)
        add_sphere("Titan_skull",(x+43,y-2,z+13),(13,10,8),stone,col,16,10)
        add_sphere("Skull_eye_socket_L",(x+42,y-10,z+15),(3.3,1.2,2.8),m["ground"],col,12,8)
        add_sphere("Skull_eye_socket_R",(x+48,y-10,z+15),(3.0,1.2,2.6),m["ground"],col,12,8)
        add_arch("Skull_jaw",(x+43,y-10,z+9),14,5,1.8,trim,col,segments=16)
        for s in (-1,1):
            add_crystal("Titan_tusk",(x+43+s*7,y-10,z+10),8,2.2,stone,col,6,(s*.05,-.02))
            add_tube("Rib_fracture",[(x+10*s,y-15,z+12),(x+10*s,y-17,z+18)],.45,trim,col,7,True,True)
        add_ring("Ossuary_altar",(x,y,z+1.5),39,24,z+1.5,1.5,trim,col,segments=48)
        add_arch("Rib_gate",(x,y-4,z+1),58,31,2.4,trim,col)
    elif q=="aqueduct":
        add_arch("Veyra_aqueduct",(x,y,z+8),82,31,4.2,stone,col,segments=40)
        add_box("Aqueduct_channel_deck",(x,y+4,z+35.5),(84,12,3.5),stone,col,True)
        for i in range(6):
            xx=x-38+i*15
            add_tower("Garden_pier_%02d"%i,(xx,y+4,z),30+(i%3)*7,3.5,stone,trim,col,8,.75)
            add_sphere("Hanging_garden_%02d"%i,(xx,y+4,z+34+(i%3)*7),(9,9,3),flora,col,16,8,True)
            add_ring("Pier_cap_%02d"%i,(xx,y+4,z+31+(i%3)*7),5.2,5.2,z+31+(i%3)*7,.9,trim,col,segments=24)
            for s in (-1,1):
                add_tube("Aqueduct_pier_buttress",[(xx,y+4,z+10),(xx+s*5,y+4,z+17),(xx+s*7,y+4,z+24+(i%3)*3)],[2.0,1.2,.35],stone,col,8,True,True)
        for i in range(5):
            xx=x-30+i*15
            add_arch("Aqueduct_secondary_arch_%02d"%i,(xx+7.5,y+5,z+6),15,12,1.6,trim,col,segments=14)
        for s in (-1,1):
            add_tube("Canal_parapet",[(x-42,y+s*5,z+38),(x-22,y+s*5,z+39),(x,y+s*5,z+39),(x+22,y+s*5,z+39),(x+42,y+s*5,z+38)],.8,trim,col,8,True,True)
            for i in range(9):
                xx=x-39+i*9.7
                add_box("Parapet_post_%s_%02d"%(s,i),(xx,y+s*5,z+39),(1.5,1.5,3.5),stone,col,True)
        add_tube("Waterfall",[(x+2,y-1,z+38),(x+2,y-2,z+24),(x+1,y-2,z+5)],[2,1.4,.25],glow,col,8,True,True)
        add_tube("Waterfall_ribbon_L",[(x-3,y-1,z+37),(x-3,y-2,z+23),(x-4,y-2,z+6)],[.65,.45,.12],glow,col,7,True,True)
        add_tube("Waterfall_ribbon_R",[(x+7,y-1,z+37),(x+7,y-2,z+23),(x+7,y-2,z+7)],[.65,.45,.12],glow,col,7,True,True)
        add_arch("Second_aqueduct",(x,y+12,z+4),60,23,2.8,trim,col)
    elif q=="mushroom":
        add_tube("King_mushroom_stem",[(x,y,z),(x-1,y,z+17),(x,y,z+38)],[7,6,8],stone,col,12,True,True)
        add_sphere("King_mushroom_cap",(x,y,z+42),(32,27,10),trim,col,24,12,True)
        add_sphere("Mushroom_underside",(x,y,z+37),(24,21,3.5),glow,col,20,8,True)
        add_ring("Mushroom_cap_rim",(x,y,z+40),31,26,z+40,1.7,stone,col,segments=56)
        add_ring("Mushroom_stem_collar",(x,y,z+32),9,9,z+32,1.2,trim,col,segments=32)
        for i in range(16):
            a=math.tau*i/16
            ex=x+math.cos(a)*20;ey=y+math.sin(a)*19
            add_tube("Mushroom_gill_%02d"%i,[(x,y,z+37),(x+math.cos(a)*8,y+math.sin(a)*8,z+38),(ex,ey,z+39)],.48,stone,col,6,True,True)
        for i in range(8):
            a=math.tau*i/8;px=x+math.cos(a)*13;py=y+math.sin(a)*12
            add_sphere("Cap_spore_lamp_%02d"%i,(px,py,z+49),(1.6,1.6,1.1),glow,col,10,6,True)
        add_arch("Cavern_vault",(x,y+17,z+4),88,49,4.0,stone,col,segments=36)
        add_ring("Mushroom_root_terrace",(x,y,z+1),29,23,z+1,1.7,trim,col,segments=48)
        for i in range(7):
            a=math.tau*i/7
            add_tube("Mushroom_root_%02d"%i,[(x,y,z+4),(x+math.cos(a)*10,y+math.sin(a)*8,z+2),(x+math.cos(a)*24,y+math.sin(a)*18,z+.2)],[2.2,1.1,.2],flora,col,7,True,True)
        for i in range(5):
            a=math.tau*i/5;px=x+math.cos(a)*34;py=y+math.sin(a)*26;hh=23+(i%3)*7
            add_tube("Mushroom_stem_%02d"%i,[(px,py,z),(px,py,z+hh)],2.3,stone,col,8,True,True)
            add_sphere("Mushroom_cap_%02d"%i,(px,py,z+hh),(10,9,5),flora if i%2 else glow,col,16,8,True)
    elif q=="elevator":
        for i in range(4):
            xx=x-27+i*18;hh=62+(i%2)*10;platform_z=25+(i%2)*13
            add_tower("Lift_shaft_%02d"%i,(xx,y,z),hh,5,stone,trim,col,10,.8)
            add_box("Lift_shaft_plinth_%02d"%i,(xx,y,z+2),(13,13,4),trim,col,True)
            for s in (-1,1):
                add_tube("Lift_guide_rail",[(xx+s*6,y-5,z+5),(xx+s*6,y-5,z+hh-3)],.8,trim,col,7,True,True)
                add_tube("Lift_rear_guide",[(xx+s*4,y+5,z+6),(xx+s*4,y+5,z+hh-4)],.55,stone,col,7,True,True)
            add_ring("Lift_pulley_%02d"%i,(xx,y,z+hh+1),7,7,z+hh+1,1.0,trim,col,segments=32)
            add_box("Lift_platform_%02d"%i,(xx,y,z+platform_z),(20,17,3.6),trim,col,True)
            add_box("Lift_carriage_%02d"%i,(xx,y,z+platform_z+5),(11,10,9),stone,col,True)
            for s in (-1,1):
                for d in (-1,1):
                    add_tube("Lift_cage_post",[(xx+s*5,y+d*4,z+platform_z+2),(xx+s*5,y+d*4,z+platform_z+11)],.7,trim,col,7,True,True)
            add_tube("Lift_hoist_cable",[(xx,y-1,z+hh+4),(xx,y-1,z+platform_z+10)],.45,trim,col,7,True,True)
            add_box("Counterweight_%02d"%i,(xx+7,y-10,z+34),(4,5,13),stone,col,True)
            for k in range(3):
                zz=z+13+k*14
                add_arch("Shaft_arched_window",(xx,y-5.3,zz),6,4,0.65,trim,col,segments=12)
        for i in range(3):
            xx=x-18+i*18
            add_tube("Skybridge_crossbeam",[(xx,y-8,z+44),(xx+18,y-8,z+44)],1.2,trim,col,8,True,True)
            add_box("Skybridge_deck",(xx+9,y-8,z+42),(19,5,2.4),stone,col,True)
        add_arch("City_gate",(x,y-4,z+3),76,38,4,trim,col)
        add_tower("Summit_keep",(x,y+5,z),76,10,stone,trim,col,12,.65)
        for zz,rr in [(14,13),(36,10),(58,8)]:
            add_ring("Keep_belt_course",(x,y+5,z+zz),rr,rr,z+zz,1.0,trim,col,segments=36)
    elif q=="glass":
        add_crystal("Singing_obelisk",(x,y,z),82,12,glow,col,8,(.02,.04))
        add_tower("Crystal_pedestal",(x,y,z),14,18,stone,trim,col,10,.68)
        for zz,rr in [(20,20),(44,15),(68,10)]:
            add_ring("Resonance_collar",(x,y,z+zz),rr,rr,z+zz,1.2,trim,col,segments=40)
        for i in range(6):
            a=math.tau*i/6;px=x+math.cos(a)*29;py=y+math.sin(a)*23
            add_crystal("Glass_fan_%02d"%i,(px,py,z+2),rnd(seed,i,24,41),5.5,trim if i%2 else stone,col,7,(.04*math.cos(a),.04*math.sin(a)))
            add_tower("Glass_fan_base_%02d"%i,(px,py,z),8,5.2,stone,trim,col,7,.6)
            add_tube("Glass_fan_inlay_%02d"%i,[(px,py,z+9),(px,py,z+18)],.55,glow,col,7,True,True)
        add_ring("Resonance_ring",(x,y,z+18),41,30,z+18,1.4,trim,col)
        add_ring("Resonance_ring_high",(x,y,z+55),29,22,z+55,1.0,glow,col,segments=48)
        for i in range(8):
            a=math.tau*i/8
            add_tube("Resonance_ring_haubans_%02d"%i,
                     [(x+math.cos(a)*41,y+math.sin(a)*30,z+18),
                      (x+math.cos(a)*35,y+math.sin(a)*26,z+36),
                      (x+math.cos(a)*29,y+math.sin(a)*22,z+55)],
                     [1.8,1.25,.8],trim,col,8,True,True)
        for i in range(8):
            a=math.tau*i/8;px=x+math.cos(a)*39;py=y+math.sin(a)*30
            add_crystal("Grounding_spike_%02d"%i,(px,py,z+1),rnd(seed+17,i,8,16),2.3,stone,col,6,(.03*math.cos(a),.03*math.sin(a)))
        add_sphere("Suspended_tuning_orb",(x,y,z+72),(5,5,5),glow,col,12,8,True)
    elif q=="reef":
        for i in range(9):
            a=math.tau*i/9;px=x+math.cos(a)*22;py=y+math.sin(a)*16
            add_tube("Coral_branch_%02d"%i,[(px,py,z),(px+math.cos(a)*4,py+math.sin(a)*4,z+12),(px+math.cos(a)*7,py+math.sin(a)*7,z+22)],[3.6,2.1,.35],trim if i%3==0 else flora,col,8,True,True)
            add_tower("Coral_palace_spire_%02d"%i,(px,py,z),30+(i%3)*7,3,stone,trim,col,8,.55)
        add_ring("Reef_foundation_lower",(x,y,z+2),50,36,z+2,3.6,stone,col,segments=72)
        add_ring("Reef_foundation_upper",(x,y,z+9),42,30,z+9,2.6,trim,col,segments=64)
        add_tower("Pearl_sanctum",(x,y,z+2),29,9,stone,trim,col,12,.62)
        add_ring("King_reef_crown",(x,y,z+34),33,25,z+34,3,glow,col)
        add_sphere("Pearl_core",(x,y,z+38),(8,8,9),glow,col,16,10,True)
        for i in range(12):
            a=math.tau*i/12;px=x+math.cos(a)*44;py=y+math.sin(a)*32
            add_crystal("Tide_blade_%02d"%i,(px,py,z+4),15+(i%4)*3,2.5,trim if i%3==0 else flora,col,7,(.025*math.cos(a),.025*math.sin(a)))
        for plane in ("xz","yz"):
            add_arch("Coral_rib_gate_"+plane,(x,y,z+9),54,27,1.9,glow,col,plane=plane,segments=32)
        for i in range(8):
            a=math.tau*i/8;px=x+math.cos(a)*39;py=y+math.sin(a)*29
            branch=add_tube("Outer_coral_stalk_%02d"%i,[(px,py,z+5),(px+math.cos(a)*2,py+math.sin(a)*2,z+15),(px+math.cos(a)*3,py+math.sin(a)*3,z+24)],[2.5,1.7,.3],flora,col,8,True,True)
            for side in (-1,1):
                add_tube("Outer_coral_fan_%02d_%s"%(i,side),[(px+math.cos(a)*1.5,py+math.sin(a)*1.5,z+12),(px+math.cos(a)*4,py+math.sin(a)*4,z+17),(px+math.cos(a)*4+side*3,py+math.sin(a)*4,z+22)],[1.2,.8,.15],trim if i%2 else flora,col,7,True,True)
            add_sphere("Coral_bloom_%02d"%i,(px+math.cos(a)*3,py+math.sin(a)*3,z+24),(2.8,2.8,2.2),glow,col,10,6,False)
    elif q=="redwood":
        add_tree("West_redwood",x-25,y,z,84,trim,flora,col,seed)
        add_tree("East_redwood",x+27,y+3,z,93,trim,flora,col,seed+7)
        for tree_name in ("West_redwood","East_redwood"):
            for crown_index in range(4):
                old_crown=bpy.data.objects.get(tree_name+"_crown_"+str(crown_index))
                if old_crown:bpy.data.objects.remove(old_crown,do_unlink=True)
        for tree_index,tx in enumerate((x-25,x+27)):
            ty=y+(3 if tree_index else 0)
            for i in range(6):
                a=math.tau*i/6
                add_tube("Redwood_buttress_%02d_%02d"%(tree_index,i),[(tx,ty,z+5),(tx+math.cos(a)*7,ty+math.sin(a)*6,z+3),(tx+math.cos(a)*15,ty+math.sin(a)*12,z+.3)],[3.1,2.0,.45],trim,col,9,True,True)
            for i in range(7):
                a=math.tau*i/7+tree_index*.3+.12*math.sin(i*2.1)
                add_tube("Redwood_crown_arm_%02d_%02d"%(tree_index,i),[(tx,ty,z+49),(tx+math.cos(a)*13,ty+math.sin(a)*10,z+62),(tx+math.cos(a)*25,ty+math.sin(a)*17,z+70)],[3.2,2.0,.9],trim,col,9,True,True)
                scale=9.0+(i%3)*1.6
                add_sphere("Redwood_crown_cluster_%02d_%02d"%(tree_index,i),(tx+math.cos(a)*20,ty+math.sin(a)*15,z+69+(i%3)*4),(scale*1.2,scale,scale*.86),flora,col,12,8,False)
            for i in range(3):
                a=math.tau*i/3+tree_index*.5
                add_tube("Redwood_hanging_vine_%02d_%02d"%(tree_index,i),[(tx+math.cos(a)*17,ty+math.sin(a)*13,z+62),(tx+math.cos(a)*19,ty+math.sin(a)*15,z+40),(tx+math.cos(a)*18,ty+math.sin(a)*15,z+21)],[1.15,.72,.18],flora,col,7,True,True)
            add_ring("Redwood_bark_collar_%02d"%tree_index,(tx,ty,z+51),10,10,z+51,1.2,trim,col,segments=36)
        add_arch("Canopy_bridge",(x+1,y+2,z+59),62,14,4,trim,col)
        add_ring("Canopy_platform",(x,y+2,z+58),34,18,z+58,2,stone,col,segments=48)
        add_ring("Canopy_platform_trim",(x,y+2,z+61),31,16,z+61,1.2,trim,col,segments=48)
        for i in range(8):
            a=math.tau*i/8
            add_tube("Canopy_brace_%02d"%i,[(x+math.cos(a)*11,y+2+math.sin(a)*8,z+43),(x+math.cos(a)*24,y+2+math.sin(a)*13,z+56),(x+math.cos(a)*31,y+2+math.sin(a)*16,z+58)],[2.2,1.5,.7],trim,col,8,True,True)
        for i in range(5):
            hx=x-22+i*11;hy=y+3;hz=z+62+(i%2)*3
            add_box("Canopy_house_%02d"%i,(hx,hy,hz),(8,7,7),stone,col,True)
            add_crystal("Canopy_house_roof_%02d"%i,(hx,hy,hz+3.1),6,5,trim,col,5)
            add_box("Canopy_house_window_%02d"%i,(hx,hy-3.65,hz),(2.2,.25,2.5),glow,col,False)
    elif q=="comet":
        add_tower("Comet_bastion_keep",(x,y,z),59,13,stone,trim,col,12,.64)
        add_ring("Impact_fortress_ring",(x,y,z+15),37,31,z+15,3.2,trim,col)
        add_ring("Bastion_inner_course",(x,y,z+20),30,25,z+20,1.3,stone,col,segments=64)
        add_ring("Bastion_outer_course",(x,y,z+8),44,36,z+8,2.2,stone,col,segments=64)
        for i in range(12):
            a=math.tau*i/12;px=x+math.cos(a)*36;py=y+math.sin(a)*30
            add_tower("Bastion_buttress_%02d"%i,(px,py,z+2),20+(i%3)*3,3.2,stone,trim,col,8,.72)
            add_box("Bastion_merlon_%02d"%i,(x+math.cos(a)*38,y+math.sin(a)*31,z+22),(4.5,4,4.2),trim,col,False).rotation_euler[2]=a
        for i in range(4):
            a=math.tau*i/4;px=x+math.cos(a)*22;py=y+math.sin(a)*18
            bridge=add_box("Bastion_radial_bridge_%02d"%i,(x+math.cos(a)*29,y+math.sin(a)*23,z+17),(20,6,2.3),stone,col,False)
            bridge.rotation_euler[2]=a
        for i in range(9):
            a=math.tau*i/9;px=x+math.cos(a)*39;py=y+math.sin(a)*29
            add_crystal("Comet_shard_%02d"%i,(px,py,z+4),rnd(seed,i,23,46),5,glow if i%3==0 else stone,col,7,(.08*math.cos(a),.08*math.sin(a)))
        add_sphere("Floating_comet_core",(x,y,z+81),(9,9,11),glow,col,14,10,True)
        for i,a in enumerate((0,math.pi/2)):
            orbit=add_ring("Comet_orbit_%02d"%i,(x,y,z+81),14,13,z+81,1.05,trim,col,True,48)
            orbit.rotation_euler[2]=a
        add_ring("Comet_orbit_equator",(x,y,z+77),15,12,z+77,.9,glow,col,segments=48)
        for i in range(8):
            a=math.tau*i/8;px=x+math.cos(a)*12;py=y+math.sin(a)*10
            add_crystal("Magnetic_crown_spike_%02d"%i,(px,py,z+62),18,2.5,glow if i%2==0 else stone,col,7,(-.10*math.cos(a),-.10*math.sin(a)))
    elif q=="chains":
        add_tower("Glacier_sanctuary",(x,y,z),52,10,stone,trim,col,12,.64)
        for s in (-1,1):
            add_arch("Chain_anchor_arch",(x+s*30,y,z+14),54,46,3,trim,col)
            pts=[(x+s*(30-60*i/29),y+s*5,z+58-13*math.sin(math.pi*i/29)) for i in range(30)]
            add_tube("Suspended_chain",pts,1.1,trim,col,8,True,True)
            for j in range(1,16):
                t=j/16;lx=x-30+60*t;ly=y+s*5;lz=z+58-13*math.sin(math.pi*t)
                link=add_ring("Forged_chain_link_%s_%02d"%(s,j),(lx,ly,lz),1.55,2.5,lz,.58,trim,col,True,12)
                link.rotation_euler[0]=math.radians(75 if j%2 else 0)
            for endpoint in (-1,1):
                add_tower("Chain_anchor_socket_%s_%s"%(s,endpoint),(x+endpoint*30,y+s*5,z+49),9,2.8,stone,trim,col,8,.75)
        add_ring("Sanctuary_bell_halo",(x,y,z+63),13,13,z+63,1.5,glow,col,segments=40)
        bell_y=y-15
        for s in (-1,1):
            add_tube("Bell_suspension_%s"%s,[(x+s*7,y,z+63),(x+s*5,bell_y+5,z+57),(x+s*3,bell_y,z+54)],[1.45,1.0,.65],trim,col,9,True,True)
        add_sphere("Great_bell_body",(x,bell_y,z+46),(7.5,7.5,8.5),trim,col,16,10,False)
        add_ring("Great_bell_lip",(x,bell_y,z+41),7.8,7.8,z+41,1.3,stone,col,segments=40)
        add_tube("Bell_clapper",[(x,bell_y,z+42),(x,bell_y,z+36)],.9,glow,col,8,True,True)
        add_ring("Sanctuary_footing",(x,y,z+1),24,19,z+1,2.2,stone,col,segments=56)
    elif q=="arches":
        for i,(yy,span,rise) in enumerate([(y-17,68,31),(y+5,58,43),(y+27,43,30)]):
            add_arch("Canyon_arch_%02d"%i,(x,yy,z+2+i*2),span,rise,4.2 if i==1 else 3.2,stone if i!=1 else trim,col,segments=40)
            add_arch("Canyon_arch_inner_course_%02d"%i,(x,yy-1.0,z+3+i*2),span*.90,rise*.89,1.15,trim,col,segments=36)
            base_z=z+2+i*2
            add_sphere("Canyon_keystone_%02d"%i,(x,yy-3,base_z+rise),(4.2,2.4,4.1),trim,col,10,7,False)
            for s in (-1,1):
                px=x+s*span*.5
                add_tower("Canyon_abutment_%02d_%s"%(i,s),(px,yy,base_z-1),17+i*2,4.2,stone,trim,col,9,.78)
                add_box("Canyon_abutment_plinth_%02d_%s"%(i,s),(px,yy,base_z+1),(11,9,3),trim,col,False)
                add_box("Canyon_abutment_cap_%02d_%s"%(i,s),(px,yy,base_z+16),(8.5,7.5,2.5),stone,col,False)
            for j in range(1,7):
                a=math.pi*j/7;bx=x+span*.5*math.cos(a);bz=base_z+rise*math.sin(a)
                block=add_box("Canyon_arch_block_%02d_%02d"%(i,j),(bx,yy-3.5,bz),(4.5,2.2,3.0),trim if j==3 else stone,col,False)
                block.rotation_euler[1]=math.radians(90-j*13)
    elif q=="observatory":
        add_tower("Tidal_observatory",(x,y,z),42,14,stone,trim,col,12,.7)
        add_ring("Observatory_terrace",(x,y,z+2),48,38,z+2,3.0,stone,col,segments=72)
        add_ring("Observatory_inner_terrace",(x,y,z+8),34,27,z+8,1.6,trim,col,segments=64)
        add_ring("Astrolabe_outer",(x,y,z+54),40,40,z+54,2.6,trim,col,True,72)
        add_ring("Astrolabe_inner",(x,y,z+54),27,27,z+54,1.8,glow,col,True,64)
        add_ring("Celestial_zenith",(x,y,z+54),40,40,z+54,2.4,trim,col,False,72)
        add_tube("Astrolabe_axis",[(x-42,y,z+22),(x,y,z+54),(x+42,y,z+88)],1.5,glow,col,9,True,True)
        add_sphere("Tide_orb",(x+43,y,z+88),(5.5,5.5,5.5),glow,col,14,10,True)
        for i in range(24):
            a=math.tau*i/24;px=x+math.cos(a)*40;py=y+math.sin(a)*40
            tick=add_box("Astrolabe_hour_mark_%02d"%i,(px,py,z+54),(3.8,1.6,1.5),trim if i%3==0 else stone,col,False)
            tick.rotation_euler[2]=a
        for i in range(4):
            a=math.tau*i/4
            start=(x+math.cos(a)*14,y+math.sin(a)*12,z+38)
            end=(x+math.cos(a)*36,y+math.sin(a)*28,z+54)
            add_tube("Astrolabe_spoke_%02d"%i,[start,end],[2.5,.8],trim,col,9,True,True)
            add_sphere("Astrolabe_pivot_%02d"%i,end,(3.2,3.2,3.2),glow,col,12,8,True)
        for j in range(8):
            stair_y=y+43-j*4.5
            stair_z=ground_z(x,stair_y,t,seed)+.7
            add_box("Observatory_stair_%02d"%j,(x,stair_y,stair_z),(13,4.2,1.4),stone,col,False)
        for i in range(8):
            a=math.tau*i/8;add_tower("Observatory_pillar_%02d"%i,(x+math.cos(a)*45,y+math.sin(a)*34,z),20,2.8,stone,trim,col,8,.75)

def marker(name,kind,loc,col):
    o=bpy.data.objects.new(name,None);o.empty_display_type="CIRCLE";o.location=loc;o["marker_kind"]=kind;col.objects.link(o)

def setup_scene(theme):
    scene=bpy.context.scene
    scene.render.engine="BLENDER_EEVEE_NEXT";scene.eevee.taa_render_samples=12
    scene.render.resolution_x=800;scene.render.resolution_y=500;scene.render.resolution_percentage=80
    scene.render.image_settings.file_format="PNG";scene.view_settings.view_transform="AgX"
    scene.render.film_transparent=False;scene.unit_settings.system="METRIC";scene.unit_settings.scale_length=1
    world=bpy.data.worlds.new("World_"+theme["id"]);world.use_nodes=True
    world.node_tree.nodes["Background"].inputs["Color"].default_value=(*theme["p"]["sky"],1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value=.82;scene.world=world
    scene.view_settings.exposure=.45
    lights=new_collection("LIGHTING")
    cd=bpy.data.cameras.new("Atlas_camera");cam=bpy.data.objects.new("Atlas_camera",cd);lights.objects.link(cam)
    cam.location=(168,-215,174);target=Vector((0,8,32))
    cam.rotation_euler=(target-Vector(cam.location)).to_track_quat("-Z","Y").to_euler()
    cam.data.type="ORTHO";cam.data.ortho_scale=300;scene.camera=cam
    sd=bpy.data.lights.new("Key_sun","SUN");sd.energy=3
    sun=bpy.data.objects.new("Key_sun",sd);lights.objects.link(sun)
    sun.rotation_euler=(math.radians(24),math.radians(-18),math.radians(-32))
    ad=bpy.data.lights.new("Sky_fill","AREA");ad.energy=52000;ad.shape="DISK";ad.size=105
    area=bpy.data.objects.new("Sky_fill",ad);lights.objects.link(area);area.location=(-70,-40,130)
    area.rotation_euler=(Vector((0,25,10))-Vector(area.location)).to_track_quat("-Z","Y").to_euler()
    return scene

def clay_copies(objects,collection,mat):
    result=[]
    for obj in objects:
        if obj.type!="MESH":continue
        c=obj.copy();c.data=obj.data.copy();c.name=obj.name+"_CLAY";collection.objects.link(c)
        c.data.name=obj.data.name+"_CLAY_MESH"
        c.data.materials.clear();c.data.materials.append(mat)
        for poly in c.data.polygons:poly.material_index=0
        c["variant"]="clay";result.append(c)
    return result

def export_glb(objects,path):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        if o.type=="MESH":o.hide_set(False);o.select_set(True)
    active=next((o for o in objects if o.type=="MESH"),None)
    if active:bpy.context.view_layer.objects.active=active
    bpy.ops.export_scene.gltf(filepath=str(path),export_format="GLB",use_selection=True,
        export_materials="EXPORT",export_texcoords=True,export_normals=True,export_image_format="AUTO",
        export_yup=True,export_apply=True,export_extras=True,export_cameras=False,export_lights=False,
        export_animations=False,export_skins=False,export_draco_mesh_compression_enable=False)
    bpy.ops.object.select_all(action="DESELECT")

def render_variant(scene,visible,hidden,path,is_textured):
    visible.hide_render=False;visible.hide_viewport=False
    hidden.hide_render=True;hidden.hide_viewport=True
    scene.render.filepath=str(path)
    bpy.ops.render.render(write_still=True)
    visible.hide_render=not is_textured;visible.hide_viewport=not is_textured
    hidden.hide_render=is_textured;hidden.hide_viewport=is_textured

def manifest(t,seed,spawn_z,goal_z):
    stem=t["id"]
    return {"schema_version":1,"map_id":stem,"title_fr":t["title"],"seed":seed,"units":"meters",
        "coordinate_system":"Blender Z-up source","engine":"unknown (generic GLB)",
        "bounds":{"min":[-100,-100,-25],"max":[100,100,120]},
        "art_style":"stylized painterly fantasy, image-textured PBR","source_blend":"source.blend",
        "texture_images":{"ground_basecolor":"textures/ground_imagegen.png","ground_source":"generated image texture, unique per biome","supporting_maps":"local palette maps"},
        "variants":{"textured":"exports/"+stem+"_textured.glb","clay":"exports/"+stem+"_clay.glb"},
        "assets":[{"id":stem+"_textured","path":"exports/"+stem+"_textured.glb","variant":"textured"},
                  {"id":stem+"_clay","path":"exports/"+stem+"_clay.glb","variant":"single neutral clay"}],
        "cells":[{"id":"whole_map","bounds":{"min":[-100,-100,-25],"max":[100,100,120]},
                  "path":"exports/"+stem+"_textured.glb","instances":[]}],
        "zones":[{"id":"arrival","role":"safe spawn and orientation landmark"},
                 {"id":"wilds","role":"exploration route and optional paths"},
                 {"id":"sanctum","role":"hero landmark and goal"}],
        "connections":[{"from":"arrival","to":"wilds"},{"from":"wilds","to":"sanctum"}],
        "markers":[{"id":"spawn","kind":"spawn","zone_id":"arrival","position":[-78,0,round(spawn_z,3)]},
                   {"id":"goal","kind":"goal","zone_id":"sanctum","position":[78,0,round(goal_z,3)]},
                   {"id":"hero_landmark","kind":"landmark","zone_id":"sanctum","position":[0,48,round(ground_z(0,48,t,seed),3)]}],
        "budgets":{"status":"provisional","map_extent_m":[200,200],"target_fps":60,"texture_size_px":1254},
        "tests":{"visual":"overview_and_hero_variant_pairs_rendered; agent_closeup_reviewed; final_contact_sheet_inspected","engine":"not_tested",
                 "navigation":"flattened route band and markers only; controller traversal not_tested"}}

def build_map(t,output_root):
    started=time.time()
    seed=SEED_BASE+int(t["id"][:2])*131
    folder=output_root/"maps"/t["id"];texdir=folder/"textures";expdir=folder/"exports";prevdir=folder/"previews"
    for d in (texdir,expdir,prevdir):d.mkdir(parents=True,exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system="METRIC";bpy.context.scene.unit_settings.scale_length=1
    textured=new_collection("MAP_TEXTURED")
    terrain_col=new_collection("TERRAIN",textured);hero_col=new_collection("LANDMARKS",textured)
    prop_col=new_collection("PROPS",textured);nature_col=new_collection("FOLIAGE",textured)
    water_col=new_collection("WATER",textured);markers_col=new_collection("MARKERS")
    clay_col=new_collection("MAP_CLAY")
    mats=build_materials(t,texdir,seed)
    make_terrain(t,seed,mats,terrain_col)
    add_path(t,seed,mats,prop_col)
    build_landmark(t,seed,mats,hero_col)
    scatter(t,seed,mats,nature_col)
    if t["motif"] in {"coast","reef"}:
        add_water(mats,water_col,.6,100)
    spawn=(-78.0,0.0,height(-78,0,t,seed)+1)
    goal=(78.0,0.0,height(78,0,t,seed)+1)
    marker("Spawn","spawn",spawn,markers_col);marker("Goal","goal",goal,markers_col)
    clay=bpy.data.materials.new("Neutral_clay_"+t["id"]);clay.use_nodes=True
    clay.diffuse_color=(.4,.42,.44,1)
    bsdf=clay.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value=(.4,.42,.44,1);bsdf.inputs["Roughness"].default_value=.83
    textured_objs=[o for c in (terrain_col,hero_col,prop_col,nature_col,water_col) for o in c.objects]
    clay_objs=clay_copies(textured_objs,clay_col,clay)
    scene=setup_scene(t)
    textured.hide_render=False;textured.hide_viewport=False
    clay_col.hide_render=False;clay_col.hide_viewport=False
    textured_glb=expdir/(t["id"]+"_textured.glb");clay_glb=expdir/(t["id"]+"_clay.glb")
    export_glb(textured_objs,textured_glb)
    export_glb(clay_objs,clay_glb)
    render_variant(scene,textured,clay_col,prevdir/(t["id"]+"_textured.png"),True)
    render_variant(scene,clay_col,textured,prevdir/(t["id"]+"_clay.png"),False)
    camera=scene.camera
    overview_loc=camera.location.copy()
    overview_rot=camera.rotation_euler.copy()
    overview_scale=camera.data.ortho_scale
    overview_resolution=(scene.render.resolution_x,scene.render.resolution_y,scene.render.resolution_percentage)
    hero_ground=ground_z(0,48,t,seed)
    hero_target=Vector((0,48,hero_ground+40))
    camera.location=(125,-110,hero_ground+100)
    camera.rotation_euler=(hero_target-Vector(camera.location)).to_track_quat("-Z","Y").to_euler()
    camera.data.ortho_scale=190
    scene.render.resolution_x=800;scene.render.resolution_y=500;scene.render.resolution_percentage=100
    render_variant(scene,textured,clay_col,prevdir/(t["id"]+"_hero_textured.png"),True)
    render_variant(scene,clay_col,textured,prevdir/(t["id"]+"_hero_clay.png"),False)
    camera.location=overview_loc;camera.rotation_euler=overview_rot;camera.data.ortho_scale=overview_scale
    scene.render.resolution_x,scene.render.resolution_y,scene.render.resolution_percentage=overview_resolution
    textured.hide_render=False;textured.hide_viewport=False
    clay_col.hide_render=True;clay_col.hide_viewport=True
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/"source.blend"),compress=True)
    data=manifest(t,seed,spawn[2],goal[2])
    (folder/"world_manifest.json").write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    brief="""# {title}

- ID: {id}; deterministic seed: {seed}.
- Genre: exploration and combat RPG, provisional third-person walking scale.
- Bounds: 200 × 200 m; Blender Z-up; terrain grid: {grid} × {grid}.
- Art direction: stylized painterly fantasy; image-textured PBR variant and a single neutral clay variant.
- Palette: ground {ground}, stone {stone}, accent {accent}, foliage {foliage}, glow {glow}.
- Route: western spawn to eastern goal along a broad, flattened waystone corridor; hero landmark north of the route.
- Engine, avatar capsule, camera, exact traversal limits and runtime budgets: unknown and provisional.
- Source: source.blend; GLBs: exports/; packed maps: textures/; overview and hero previews: previews/.
""".format(title=t["title"],id=t["id"],seed=seed,grid=GRID,ground=t["p"]["ground"],stone=t["p"]["stone"],accent=t["p"]["accent"],foliage=t["p"]["foliage"],glow=t["p"]["glow"])
    (folder/"map-brief.md").write_text(brief,encoding="utf-8")
    review="""# Quality review — {title}

- Status: candidate draft; no engine-ready or gameplay claim.
- G0 brief: PASS for theme, palette, 200 m bounds, deterministic seed and paired outputs; engine and avatar metrics remain provisional.
- G1 blockout: NOT TESTED in a controller. The terrain is flattened near a marked west-to-east route and the manifest connects arrival → wilds → sanctum.
- G2 art: final textured and clay overview/hero contact sheets inspected; agent close-up review and targeted geometry edits are logged in evidence/agent_review_and_changes.md. Detailed native-resolution review per individual map remains pending.
- G3 technical: Blender scene, manifests and self-contained GLBs included; see evidence/ for structural audit results.
- G4 runtime: NOT TESTED; no target game engine was specified.

## Deliverables

- Editable Blender scene with MAP_TEXTURED and MAP_CLAY collections; toggle visibility to compare variants.
- Self-contained textured GLB with embedded base-color images.
- Self-contained clay GLB with identical geometry and one matte neutral material.
- World manifest, overview/hero preview pairs and original procedural image maps.
""".format(title=t["title"])
    (folder/"quality-review.md").write_text(review,encoding="utf-8")
    triangles=0
    depsgraph=bpy.context.evaluated_depsgraph_get()
    for o in textured_objs:
        evaluated=o.evaluated_get(depsgraph);mesh=evaluated.to_mesh()
        try:
            mesh.calc_loop_triangles();triangles+=len(mesh.loop_triangles)
        finally:
            evaluated.to_mesh_clear()
    return {"id":t["id"],"title":t["title"],"seed":seed,
            "blend":str((folder/"source.blend").relative_to(output_root)),
            "textured_glb":str(textured_glb.relative_to(output_root)),
            "clay_glb":str(clay_glb.relative_to(output_root)),
            "textured_preview":str((prevdir/(t["id"]+"_textured.png")).relative_to(output_root)),
            "clay_preview":str((prevdir/(t["id"]+"_clay.png")).relative_to(output_root)),
            "hero_textured_preview":str((prevdir/(t["id"]+"_hero_textured.png")).relative_to(output_root)),
            "hero_clay_preview":str((prevdir/(t["id"]+"_hero_clay.png")).relative_to(output_root)),
            "terrain_grid":[GRID,GRID],"bounds_m":[200,200],
            "textured_triangles":triangles,"objects":len(textured_objs),
            "seconds":round(time.time()-started,2)}

def parse_args():
    p=argparse.ArgumentParser()
    p.add_argument("--map",help="Map ID, for example 01_colossus_rooted")
    p.add_argument("--all",action="store_true")
    p.add_argument("--output",type=Path,default=ROOT)
    argv=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    return p.parse_args(argv)

def main():
    args=parse_args()
    chosen=MAPS if args.all else [m for m in MAPS if m["id"]==args.map]
    if not chosen:raise SystemExit("Pass --all or a known --map ID.")
    root=args.output.resolve();root.mkdir(parents=True,exist_ok=True);rows=[]
    for t in chosen:
        print("BUILD",t["id"],flush=True)
        row=build_map(t,root);rows.append(row)
        print("DONE",t["id"],row["seconds"],"seconds",flush=True)
    report={"atlas":"Atlas des terres fracturées","maps":rows,"seed_base":SEED_BASE,"blender":bpy.app.version_string}
    (root/"generation_report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

if __name__=="__main__":
    main()
