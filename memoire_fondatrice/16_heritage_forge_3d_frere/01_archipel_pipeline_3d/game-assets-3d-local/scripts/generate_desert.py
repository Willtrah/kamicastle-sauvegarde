"""Blender background starter. Creates NEW folder only. See --help after --."""
import argparse, json, math, random, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from world_geometry import terrain, mesa, height, landmarks
import bpy
from mathutils import Vector


def material(name, color, roughness=.87):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1)
    m.use_nodes=True; p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=roughness
    return m


def mesh(name, verts, faces, mats, bands=None, uv_scale=10, smooth=False):
    data=bpy.data.meshes.new(name); data.from_pydata(verts,[],faces); data.update()
    ob=bpy.data.objects.new(name,data); bpy.context.scene.collection.objects.link(ob)
    for m in mats: data.materials.append(m)
    for p in data.polygons:
        p.material_index=bands[p.index] if bands else 0; p.use_smooth=smooth
    # Per-face dominant-axis projection, suitable for tiling, NOT unique bake UVs.
    uv=data.uv_layers.new(name='TilingUV')
    for p in data.polygons:
        axis=max(range(3),key=lambda a:abs(p.normal[a])); axes=[a for a in range(3) if a!=axis]
        for li in p.loop_indices:
            co=data.vertices[data.loops[li].vertex_index].co
            uv.data[li].uv=(co[axes[0]]/uv_scale,co[axes[1]]/uv_scale)
    return ob


def camera(name, loc, target, lens=42):
    data=bpy.data.cameras.new(name); ob=bpy.data.objects.new(name,data)
    bpy.context.scene.collection.objects.link(ob); ob.location=loc
    ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
    data.lens=lens; data.clip_end=5000; return ob


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--output',required=True,type=Path); p.add_argument('--size',type=float,default=240)
    p.add_argument('--resolution',type=int,default=128); p.add_argument('--seed',type=int,default=41)
    p.add_argument('--render',action='store_true'); a=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    vs,fs=terrain(a.size,a.resolution,a.seed); s=a.size
    out=a.output.resolve(); out.mkdir(parents=True,exist_ok=False)
    # Reset only when invoked with factory startup for a new scene.
    if bpy.data.filepath: raise RuntimeError('Run with --factory-startup and no input .blend')
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
    scene=bpy.context.scene; scene.unit_settings.system='METRIC'
    sand=material('Sand | ochre',(.53,.32,.13)); sand_light=material('Sand | light',(.62,.40,.19)); sand_dark=material('Sand | dry channel',(.43,.23,.085))
    rock=[material('Sandstone | body',(.49,.23,.09)),material('Sandstone | pale ledge',(.65,.36,.15)),material('Sandstone | dark bed',(.31,.125,.043))]
    # Large-scale color areas rather than random per-polygon checkerboards.
    from world_geometry import noise
    bands=[]
    for f in fs:
        x,y,_=vs[f[0]]; v=noise(x/22,y/22,a.seed+30)
        bands.append(1 if v>.35 else (2 if v<-.4 else 0))
    ground=mesh('Terrain_Arena',vs,fs,[sand,sand_light,sand_dark],bands,smooth=True)
    exports=[ground]; rng=random.Random(a.seed); anchors=landmarks(s,a.seed)
    for i,rec in enumerate(anchors):
        x,y,r,h,k,seed,rot=(rec[key] for key in ('x','y','radius','height','kind','seed','rotation'))
        v,f,b=mesa(r,h,seed,k,32); ob=mesh(f'Hero_{k}_{i:02d}',v,f,rock,b)
        ob.location=(x,y,height(x,y,s,a.seed)-.025*s); ob.rotation_euler.z=rot; exports.append(ob)
        # Cluster talus away from the central combat space.
        for j in range(5):
            theta=rng.uniform(0,math.tau); dist=r*rng.uniform(1,1.55)
            xx=x+math.cos(theta)*dist; yy=y+math.sin(theta)*dist
            if math.hypot(xx,yy)<.24*s or max(abs(xx),abs(yy))>.47*s: continue
            rr=r*rng.uniform(.10,.24); hh=rr*rng.uniform(.7,1.5)
            v,f,b=mesa(rr,hh,rng.randrange(2**30),'boulder',12); ob=mesh(f'Talus_{i:02d}_{j:02d}',v,f,rock,b)
            ob.location=(xx,yy,height(xx,yy,s,a.seed)-rr*.2); ob.rotation_euler.z=theta; exports.append(ob)
    # Render-only scene lighting and views; not selected for GLB.
    scene.world=bpy.data.worlds.new('Desert daylight'); scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes.get('Background'); bg.inputs[0].default_value=(.24,.49,.8,1); bg.inputs[1].default_value=.55
    sun_data=bpy.data.lights.new('Sun','SUN'); sun_data.energy=3; sun_data.angle=math.radians(8)
    sun=bpy.data.objects.new('Sun',sun_data); scene.collection.objects.link(sun); sun.rotation_euler=(math.radians(28),math.radians(-38),math.radians(-25))
    cams=[camera('Hero',(.32*s,-.62*s,.27*s),(0,.1*s,.035*s),40),camera('Aerial',(0,-.015*s,1.15*s),(0,0,0),35),camera('Combat',(.015*s,-.18*s,.026*s),(-.22*s,.25*s,.10*s),30)]
    scene.camera=cams[0]; scene.render.engine='CYCLES'; scene.cycles.samples=24; scene.cycles.use_denoising=True
    scene.render.resolution_x=1200; scene.render.resolution_y=720; scene.render.resolution_percentage=100
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'desert.blend'))
    bpy.ops.object.select_all(action='DESELECT')
    for ob in exports: ob.select_set(True)
    bpy.context.view_layer.objects.active=ground
    bpy.ops.export_scene.gltf(filepath=str(out/'desert.glb'),export_format='GLB',use_selection=True)
    if not (out/'desert.glb').is_file(): raise RuntimeError('GLB export missing')
    if a.render:
        for cam in cams:
            scene.camera=cam; scene.render.filepath=str(out/(cam.name+'.png')); bpy.ops.render.render(write_still=True)
    data={'status':'prototype','seed':a.seed,'size_m':s,'mesh_objects':len(exports),'source_triangles':sum(sum(len(p.vertices)-2 for p in ob.data.polygons) for ob in exports),'anchors':anchors,'spawn_candidates_source_xyz':[[0,-s*.10,height(0,-s*.10,s,a.seed)+2],[0,s*.10,height(0,s*.10,s,a.seed)+2]],'not_implemented':['engine collisions','LOD','streaming','toon shader','baked textures','runtime','visual critique'],'uv':'tiling projection, not unique bake UVs'}
    (out/'starter-report.json').write_text(json.dumps(data,indent=2),encoding='utf-8')
    print('Prototype only:',out)

if __name__=='__main__': main()
