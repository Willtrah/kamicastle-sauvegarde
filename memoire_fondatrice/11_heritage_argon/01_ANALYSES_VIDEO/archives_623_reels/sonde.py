import bpy, bmesh
print("VERSION", bpy.app.version_string)
print("--- gltf export props")
for p in bpy.ops.export_scene.gltf.get_rna_type().properties:
    if any(k in p.identifier for k in ("color", "normal", "yup", "extras", "selection", "camera", "light", "material", "format", "texcoord", "attributes", "apply", "anim", "tangent", "unlit", "vertex")):
        extra = ""
        if p.type == 'ENUM':
            extra = [e.identifier for e in p.enum_items]
        print(p.identifier, p.type, getattr(p, "default", None), extra)
print("--- bake props")
for p in bpy.ops.object.bake.get_rna_type().properties:
    extra = [e.identifier for e in p.enum_items] if p.type == 'ENUM' else ""
    print(p.identifier, p.type, extra)
print("--- bake settings")
print([p.identifier for p in bpy.context.scene.render.bake.bl_rna.properties])
print("--- engines", [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items])
# test bisect on concave ngon
bm = bmesh.new()
pts = [(0,0),(2,0),(2,2),(1.5,2),(1.5,0.5),(0.5,0.5),(0.5,2),(0,2)]
vs = [bm.verts.new((x,y,0)) for x,y in pts]
bm.faces.new(vs)
for gy in (1.0, 1.5):
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], dist=1e-6, plane_co=(0,gy,0), plane_no=(0,1,0))
print("faces apres coupe", len(bm.faces), "aire", sum(f.calc_area() for f in bm.faces), "attendu", 2*2-1*1.5)
w = bpy.data.worlds.new("w")
print("world light_settings", [p.identifier for p in w.light_settings.bl_rna.properties])
m = bpy.data.materials.new("m")
print("use_nodes" , hasattr(m, "use_nodes"), m.node_tree is not None)
