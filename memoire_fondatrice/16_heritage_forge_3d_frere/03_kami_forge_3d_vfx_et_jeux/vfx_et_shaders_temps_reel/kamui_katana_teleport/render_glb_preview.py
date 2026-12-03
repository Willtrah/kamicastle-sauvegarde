import bpy, math, sys

glb = sys.argv[-2]
out = sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
scene = bpy.context.scene
scene.frame_set(70 if 'Kamui' in glb else 10)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 8
scene.render.resolution_x = 768
scene.render.resolution_y = 768
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
cam_data = bpy.data.cameras.new('Preview')
cam = bpy.data.objects.new('Preview', cam_data)
scene.collection.objects.link(cam)
cam.location = (0, 0, 10)
cam_data.type = 'ORTHO'
cam_data.ortho_scale = 9
scene.camera = cam
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = out
bpy.ops.render.render(write_still=True)
