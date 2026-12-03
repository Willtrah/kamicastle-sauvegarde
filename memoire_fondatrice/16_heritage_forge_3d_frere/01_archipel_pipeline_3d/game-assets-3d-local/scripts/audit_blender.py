"""Run: blender -b map.blend --python-exit-code 1 --python audit_blender.py -- report.json
Counts scene mesh objects and unique source meshes; evaluated triangle counts include
modifiers but not all collection/geometry-node instances. Not a runtime profiler.
"""
import sys, json, math
from pathlib import Path
import bpy
from mathutils import Vector

scene=bpy.context.scene
objs=[o for o in scene.objects if o.type=='MESH']
deps=bpy.context.evaluated_depsgraph_get()
report={'scope':'all scene mesh objects, including review/collision meshes; no runtime claim','objects':[], 'warnings':[], 'errors':[]}
unique={o.data.as_pointer():o.data for o in objs}
report['unique_source_meshes']=len(unique)
report['mesh_objects']=len(objs)
report['source_triangles_unique']=0
for m in unique.values():
    m.calc_loop_triangles(); report['source_triangles_unique']+=len(m.loop_triangles)
report['evaluated_triangles_sum']=0
for o in objs:
    ev=o.evaluated_get(deps); mesh=ev.to_mesh()
    try:
        mesh.calc_loop_triangles(); n=len(mesh.loop_triangles)
        report['evaluated_triangles_sum']+=n
        box=[ev.matrix_world @ Vector(v) for v in ev.bound_box]
        flags=[]
        if not n: flags.append('empty mesh')
        if not mesh.uv_layers: flags.append('no UV layer (review material needs)')
        if not mesh.materials: flags.append('no material slots (review purpose)')
        if any(abs(x)<1e-8 for x in o.scale): flags.append('zero scale')
        if o.matrix_world.to_3x3().determinant()<0: flags.append('negative determinant (review normals/export)')
        degenerate=sum(1 for p in mesh.polygons if p.area<=1e-12)
        if degenerate: flags.append(f'{degenerate} near-zero-area polygons')
        if any(not math.isfinite(v) for point in box for v in point): flags.append('nonfinite bounds')
        report['objects'].append({'name':o.name,'collections':[c.name for c in o.users_collection], 'triangles_evaluated':n,'uv_layers':len(mesh.uv_layers),'materials':[m.name if m else None for m in mesh.materials], 'bounds_world':{'min':[min(v[i] for v in box) for i in range(3)],'max':[max(v[i] for v in box) for i in range(3)]},'flags':flags})
    finally: ev.to_mesh_clear()
report['materials_scene_meshes']=len({m.name for o in objs for m in o.data.materials if m})
report['images']=[]
for im in bpy.data.images:
    if im.source not in {'FILE','GENERATED','TILED','SEQUENCE','MOVIE'}: continue
    report['images'].append({'name':im.name,'source':im.source,'size':list(im.size),'packed':bool(im.packed_file),'color_space':im.colorspace_settings.name})
    if im.source=='FILE' and not im.packed_file and not Path(bpy.path.abspath(im.filepath,library=im.library)).is_file(): report['warnings'].append(f'Missing image file: {im.name}')
if not objs: report['errors'].append('No mesh objects in scene')
report['status']='FAIL' if report['errors'] else 'REVIEW_REQUIRED'
report['warnings'].append('Counts do not measure draw calls, visibility, all instances, texture residency, navigation or visual quality. Review flags and test actual export/runtime.')
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
output=json.dumps(report,indent=2,allow_nan=False)
if args: Path(args[0]).write_text(output+'\n',encoding='utf-8')
else: print(output)
if report['errors']: raise RuntimeError('Scene audit failed')
