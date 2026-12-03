import bpy
import math
import json
import os
import sys
from mathutils import Vector

BASE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(BASE, "assets", "textures")
OUT_BLEND = os.path.join(BASE, "LaChambreDesMarees.blend")
OUT_GLB = os.path.join(BASE, "assets", "la-chambre-des-marees.glb")
OUT_COLLIDERS = os.path.join(BASE, "assets", "colliders.json")
OUT_RENDER = os.path.join(BASE, "assets", "pump-hall-preview.png")

def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for collection in list(bpy.data.collections):
        if collection.name != "Collection":
            bpy.data.collections.remove(collection)
    root = bpy.context.scene.collection
    for child in list(root.children):
        root.children.unlink(child)
    global COL_ENV, COL_INTERACTIVE, COL_CREATURE, COL_GUIDES, COL_LIGHTS
    COL_ENV = bpy.data.collections.new("01_ENVIRONMENT")
    COL_INTERACTIVE = bpy.data.collections.new("02_GAMEPLAY_PROPS")
    COL_CREATURE = bpy.data.collections.new("03_THE_WATCHER_RIG")
    COL_GUIDES = bpy.data.collections.new("04_COLLISION_GUIDES")
    COL_LIGHTS = bpy.data.collections.new("05_LIGHTING")
    for coll in (COL_ENV, COL_INTERACTIVE, COL_CREATURE, COL_GUIDES, COL_LIGHTS):
        root.children.link(coll)

def move_to(obj, coll):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    coll.objects.link(obj)
    return obj

def set_parent_keep_world(obj, parent):
    matrix = obj.matrix_world.copy()
    obj.parent = parent
    obj.matrix_world = matrix
    return obj

def texture_material(name, image_file, roughness, metallic, bump_scale=28, bump_strength=.12):
    image_path = os.path.join(ASSETS, image_file)
    image = bpy.data.images.load(image_path, check_existing=True)
    image.pack()
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = (.08, .14, .14, 1)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    tex = nodes.new("ShaderNodeTexImage")
    tex.name = name + " | généré"
    tex.image = image
    tex.extension = "REPEAT"
    uv = nodes.new("ShaderNodeTexCoord")
    links.new(uv.outputs["UV"], tex.inputs["Vector"])
    links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = bump_scale
    noise.inputs["Detail"].default_value = 4
    noise.inputs["Roughness"].default_value = .76
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_strength
    bump.inputs["Distance"].default_value = .028
    links.new(uv.outputs["Object"], noise.inputs["Vector"])
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat

def simple_material(name, color, metallic=0, roughness=.6, emission=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*color, 1)
        bsdf.inputs["Emission Strength"].default_value = emission
    return mat

def water_material():
    mat = bpy.data.materials.new("EAU | nappe noire, sédiments et reflets")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (.012, .075, .085, 1)
    bsdf.inputs["Roughness"].default_value = .16
    bsdf.inputs["Metallic"].default_value = .56
    bsdf.inputs["Alpha"].default_value = .72
    bsdf.inputs["Transmission Weight"].default_value = .12
    mat.surface_render_method = "DITHERED"
    noise = mat.node_tree.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 7
    bump = mat.node_tree.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .22
    bump.inputs["Distance"].default_value = .05
    mat.node_tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    mat.node_tree.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat

COLLIDERS = []
def add_collider(x1, y1, x2, y2, label="wall"):
    COLLIDERS.append({"minX": min(x1, x2), "maxX": max(x1, x2),
                      "minY": min(y1, y2), "maxY": max(y1, y2), "tag": label})

def cube(name, loc, size, mat, coll=None, bevel=0, collider=False, smooth=False):
    if coll is None: coll=COL_ENV
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if mat:
        obj.data.materials.append(mat)
    if smooth:
        for face in obj.data.polygons:
            face.use_smooth = True
    if bevel:
        mod = obj.modifiers.new("Arêtes usées", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.profile = .5
    move_to(obj, coll)
    if collider:
        add_collider(loc[0]-size[0]/2, loc[1]-size[1]/2,
                     loc[0]+size[0]/2, loc[1]+size[1]/2, name)
    return obj

def surface(name, x1, y1, x2, y2, z, mat, repeat=3, coll=None, flip=False):
    if coll is None: coll=COL_ENV
    verts = [(x1,y1,z),(x2,y1,z),(x2,y2,z),(x1,y2,z)]
    mesh = bpy.data.meshes.new(name + "_mesh")
    mesh.from_pydata(verts, [], [(3,2,1,0) if flip else (0,1,2,3)])
    mesh.update()
    uv = mesh.uv_layers.new(name="UVMap")
    width, depth = (x2-x1)/repeat, (y2-y1)/repeat
    coords = [(0,0),(width,0),(width,depth),(0,depth)]
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            uv.data[li].uv = coords[vi]
    obj = bpy.data.objects.new(name, mesh)
    coll.objects.link(obj)
    obj.data.materials.append(mat)
    return obj

def cylinder(name, loc, radius, depth, mat, coll=None, axis="Z", vertices=24, bevel=0, collider=False):
    if coll is None: coll=COL_ENV
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    obj = bpy.context.object
    obj.name = name
    if axis == "X":
        obj.rotation_euler[1] = math.pi/2
    elif axis == "Y":
        obj.rotation_euler[0] = math.pi/2
    if mat:
        obj.data.materials.append(mat)
    for face in obj.data.polygons:
        face.use_smooth = len(face.vertices) == 4 or len(face.vertices) > 6
    if bevel:
        mod = obj.modifiers.new("Finition", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    move_to(obj, coll)
    if collider:
        add_collider(loc[0]-radius, loc[1]-radius, loc[0]+radius, loc[1]+radius, name)
    return obj

def between(name, a, b, radius, mat, coll=None, vertices=12):
    if coll is None: coll=COL_ENV
    va, vb = Vector(a), Vector(b)
    direction = vb-va
    obj = cylinder(name, (va+vb)/2, radius, direction.length, mat, coll, "Z", vertices)
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Vector((0,0,1)).rotation_difference(direction.normalized())
    return obj

def torus(name, loc, major, minor, mat, coll=None, axis="Z"):
    if coll is None: coll=COL_ENV
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=32, minor_segments=8, location=loc)
    obj = bpy.context.object
    obj.name = name
    if axis == "X":
        obj.rotation_euler[1] = math.pi/2
    elif axis == "Y":
        obj.rotation_euler[0] = math.pi/2
    obj.data.materials.append(mat)
    for p in obj.data.polygons:
        p.use_smooth = True
    move_to(obj, coll)
    return obj

def curve_pipe(name, points, radius, mat, coll=None):
    if coll is None: coll=COL_ENV
    curve = bpy.data.curves.new(name + "_curve", "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 2
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    spline = curve.splines.new("POLY")
    spline.points.add(len(points)-1)
    for p, co in zip(spline.points, points):
        p.co = (*co, 1)
    obj = bpy.data.objects.new(name, curve)
    coll.objects.link(obj)
    obj.data.materials.append(mat)
    return obj

def openings_for(side, holes):
    return sorted(holes.get(side, []), key=lambda h: h[0])

WALL_T = .36
def wall_segment(name, axis, fixed, start, end, height, mat, collider=True):
    if end <= start: return
    if axis == "XCONST":
        loc = (fixed, (start+end)/2, height/2)
        size = (WALL_T, end-start, height)
        if collider: add_collider(fixed-WALL_T/2, start, fixed+WALL_T/2, end, name)
    else:
        loc = ((start+end)/2, fixed, height/2)
        size = (end-start, WALL_T, height)
        if collider: add_collider(start, fixed-WALL_T/2, end, fixed+WALL_T/2, name)
    cube(name, loc, size, mat, bevel=.018)

def wall_with_gaps(name, axis, fixed, start, end, height, mat, gaps):
    cursor = start
    for a,b in sorted(gaps, key=lambda gap: gap[0]):
        a = max(start, a); b = min(end, b)
        if a > cursor: wall_segment(name, axis, fixed, cursor, a, height, mat)
        cursor = max(cursor, b)
    if cursor < end: wall_segment(name, axis, fixed, cursor, end, height, mat)

def room(name, x1, y1, x2, y2, height, holes=None, floor_mat=None, ceiling=True):
    holes = holes or {}
    surface(name+"_DECK", x1, y1, x2, y2, -.06, floor_mat or MAT_FLOOR, repeat=2.2)
    cube(name+"_FOUNDATION", ((x1+x2)/2,(y1+y2)/2,-.25), (x2-x1,y2-y1,.38), MAT_DARK, bevel=.05)
    wall_with_gaps(name+"_WEST", "XCONST", x1, y1, y2, height, MAT_WALL, holes.get("west", []))
    wall_with_gaps(name+"_EAST", "XCONST", x2, y1, y2, height, MAT_WALL, holes.get("east", []))
    wall_with_gaps(name+"_SOUTH", "YCONST", y1, x1, x2, height, MAT_WALL, holes.get("south", []))
    wall_with_gaps(name+"_NORTH", "YCONST", y2, x1, x2, height, MAT_WALL, holes.get("north", []))
    if ceiling:
        surface(name+"_CEILING", x1+.18, y1+.18, x2-.18, y2-.18, height, MAT_CEILING, repeat=4, flip=True)
        for xx in range(math.ceil(x1+2), math.floor(x2), 4):
            cube(name+"_CEILING_RIB", (xx,(y1+y2)/2,height-.1), (.14,y2-y1-.6,.18), MAT_TRIM, bevel=.035)

def corridor(name, x1, y1, x2, y2, height=3.25, horizontal=True):
    surface(name+"_FLOOR",x1,y1,x2,y2,-.06,MAT_FLOOR,repeat=2.2)
    cube(name+"_FOUNDATION",((x1+x2)/2,(y1+y2)/2,-.25),(x2-x1,y2-y1,.38),MAT_DARK,bevel=.04)
    if horizontal:
        wall_segment(name+"_WALL_A","YCONST",y1,x1,x2,height,MAT_WALL)
        wall_segment(name+"_WALL_B","YCONST",y2,x1,x2,height,MAT_WALL)
        for xx in range(math.ceil(x1+1),math.floor(x2),5):
            cube(name+"_RIB",(xx,(y1+y2)/2,height-.1),(.12,y2-y1-.3,.2),MAT_TRIM,bevel=.025)
    else:
        wall_segment(name+"_WALL_A","XCONST",x1,y1,y2,height,MAT_WALL)
        wall_segment(name+"_WALL_B","XCONST",x2,y1,y2,height,MAT_WALL)
        for yy in range(math.ceil(y1+1),math.floor(y2),5):
            cube(name+"_RIB",((x1+x2)/2,yy,height-.1),(x2-x1-.3,.12,.2),MAT_TRIM,bevel=.025)
    surface(name+"_CEILING",x1,y1,x2,y2,height,MAT_CEILING,repeat=4,flip=True)

def light_fixture(name, loc, color, size=.32, power=85):
    cube(name,(loc[0],loc[1],loc[2]),(size,size*.45,.09),MAT_EMERGENCY if color=="red" else MAT_CYAN,bevel=.035)
    data=bpy.data.lights.new(name+"_light","POINT")
    data.energy=power
    data.color=(1,.12,.045) if color=="red" else (.24,.72,.84)
    data.shadow_soft_size=1.5
    obj=bpy.data.objects.new(name+"_POINT",data)
    COL_LIGHTS.objects.link(obj)
    obj.location=(loc[0],loc[1],loc[2]-.16)

def text_label(name, body, loc, size, mat, rotation=(math.pi/2,0,0), coll=None):
    if coll is None: coll=COL_ENV
    data=bpy.data.curves.new(name+"_font","FONT")
    data.body=body
    data.size=size
    data.extrude=.003
    data.align_x="CENTER"
    data.align_y="CENTER"
    obj=bpy.data.objects.new(name,data)
    coll.objects.link(obj)
    obj.location=loc
    obj.rotation_euler=rotation
    obj.data.materials.append(mat)
    return obj

def parent_to_root(obj, root):
    matrix=obj.matrix_world.copy()
    obj.parent=root
    obj.matrix_world=matrix
    return obj

def interact_root(name, loc, kind):
    root=bpy.data.objects.new(name,None)
    COL_INTERACTIVE.objects.link(root)
    root.location=loc
    root.empty_display_type="CIRCLE"
    root.empty_display_size=.55
    root["kind"]=kind
    root["interactable"]=True
    return root

def console(name, loc, mat_body, mat_light, kind):
    root=interact_root(name,loc,kind)
    x,y,z=loc
    parent_to_root(cube(name+"_CABINET",(x,y,z+.7),(.95,.75,1.4),mat_body,COL_INTERACTIVE,.08,collider=False),root)
    parent_to_root(cube(name+"_SCREEN",(x+.02,y-.39,z+1.02),(.67,.05,.38),MAT_SCREEN,COL_INTERACTIVE,.035),root)
    parent_to_root(cube(name+"_SCREEN_GLOW",(x+.02,y-.425,z+1.02),(.52,.018,.22),mat_light,COL_INTERACTIVE,.018),root)
    parent_to_root(cylinder(name+"_DIAL",(x+.23,y-.45,z+.52),.13,.05,MAT_BRASS,COL_INTERACTIVE,"Y",24),root)
    for i in range(3):
        parent_to_root(cylinder(name+"_BUTTON_"+str(i),(x-.25+i*.18,y-.45,z+.52),.045,.04,mat_light,COL_INTERACTIVE,"Y",12),root)
    parent_to_root(cube(name+"_PLINTH",(x,y,z+.1),(1.2,.95,.2),MAT_TRIM,COL_INTERACTIVE,.05),root)
    return root

def pickup(name, loc, kind, color_mat):
    root=interact_root(name,loc,kind)
    x,y,z=loc
    parent_to_root(cube(name+"_CASE",(x,y,z+.22),(.45,.35,.32),MAT_TRIM,COL_INTERACTIVE,.07),root)
    parent_to_root(cube(name+"_CORE",(x+.01,y-.19,z+.23),(.22,.025,.11),color_mat,COL_INTERACTIVE,.015),root)
    parent_to_root(torus(name+"_RING",(x,y,z+.4),.18,.018,color_mat,COL_INTERACTIVE),root)
    return root

def bolt_row(name, axis, fixed, start, end, z, mat, spacing=1.0, forward=True):
    values=[]
    v=start
    while v<=end:
        values.append(v);v+=spacing
    for i,v in enumerate(values):
        if axis=="XCONST": cylinder(name+"_"+str(i),(fixed,v,z),.055,.035,mat,COL_ENV,"X",12)
        else: cylinder(name+"_"+str(i),(v,fixed,z),.055,.035,mat,COL_ENV,"Y",12)

def build_airlock():
    # Circular pressure door mounted on the interior of the entry bulkhead.
    cylinder("AIRLOCK_HATCH_LEAF",(.30,5,1.86),1.27,.13,MAT_STEEL,COL_ENV,"X",48,.025)
    torus("AIRLOCK_HATCH_RIM",(.21,5,1.86),1.42,.09,MAT_BRASS,COL_ENV,"X")
    torus("AIRLOCK_HATCH_SEAL",(.37,5,1.86),1.22,.035,MAT_RUBBER,COL_ENV,"X")
    for i in range(12):
        angle=math.tau*i/12
        cylinder("AIRLOCK_BOLT_"+str(i),(.17,5+math.cos(angle)*1.43,1.86+math.sin(angle)*1.43),.075,.055,MAT_BRASS,COL_ENV,"X",12)
    cylinder("AIRLOCK_WHEEL_HUB",(.20,5,1.86),.18,.08,MAT_BRASS,COL_ENV,"X",24)
    torus("AIRLOCK_HANDWHEEL",(.14,5,1.86),.45,.045,MAT_BRASS,COL_ENV,"X")
    for i in range(4):
        angle=math.tau*i/4
        between("AIRLOCK_SPOKE_"+str(i),(.14,5,1.86),(.14,5+math.cos(angle)*.43,1.86+math.sin(angle)*.43),.025,MAT_BRASS,COL_ENV)
    text_label("AIRLOCK_STENCIL","ST-LAZARE / B3",(.46,5,3.35),.20,MAT_CYAN)
    for side in (-1,1):
        cube("AIRLOCK_BUTTRESS",(.55,5+side*1.72,1.7),(.3,.18,2.4),MAT_TRIM,bevel=.035)

def build_lockers():
    for i in range(9):
        x=10.4+i*2.15
        y=5.1
        cube("LOCKER_BODY_"+str(i),(x,y,1.05),(1.25,1.05,2.1),MAT_STEEL,bevel=.06,collider=True)
        cube("LOCKER_DOOR_"+str(i),(x,y-.55,1.12),(1.08,.06,1.82),MAT_STEEL,bevel=.035)
        cube("LOCKER_VENT_"+str(i),(x,y-.59,.56),(.52,.025,.13),MAT_DARK,bevel=.012)
        cylinder("LOCKER_HANDLE_"+str(i),(x+.39,y-.62,1.1),.065,.08,MAT_BRASS,COL_ENV,"Y",12)
    # A single ajar locker is a small, readable story beat.
    cube("OPEN_LOCKER_DOOR",(21.6,4.35,1.08),(.95,.07,1.78),MAT_STEEL,bevel=.035)
    for i,x in enumerate((13.5,23.5,29.0)):
        light_fixture("LOCKER_RED_LIGHT_"+str(i),(x,6.0,2.95),"red",.3,55)
    # Fuse pickup and the first audio reel.
    pickup("PICKUP_FUSE_MAIN",(23.5,4.2,.05),"fuse",MAT_AMBER)
    pickup("PICKUP_LOG_01",(16.2,4.35,.05),"log",MAT_CYAN)
    for x in (11,17,25,30):
        curve_pipe("LOCKER_CEILING_CABLE_"+str(x),[(x,5.9,3.05),(x+.4,5.9,2.9),(x+1,5.9,2.95)],.035,MAT_RUBBER)

def build_pump_room():
    # Thick ribs and tall columns give the hall its scale.
    for x in (33.4,49):
        for y in (1,14.7):
            cube("PUMP_HALL_COLUMN",(x,y,2.95),(.72,.72,5.9),MAT_TRIM,bevel=.08,collider=True)
            for z in (.48,2.9,5.55):
                torus("COLUMN_COLLAR",(x,y,z),.49,.045,MAT_BRASS)
    # Three vertical pump trains, with flanged pipework and service valves.
    for i,(x,y) in enumerate(((38.1,4.0),(44.0,4.3),(46.0,10.5))):
        cube("PUMP_BASE_"+str(i),(x,y,.28),(2.4,2.2,.55),MAT_DARK,bevel=.09,collider=True)
        cylinder("PUMP_BODY_"+str(i),(x,y,1.85),.72,2.65,MAT_STEEL,COL_ENV,"Z",36,.035,True)
        torus("PUMP_FLANGE_LOWER_"+str(i),(x,y,.72),.78,.09,MAT_BRASS)
        torus("PUMP_FLANGE_UPPER_"+str(i),(x,y,2.7),.76,.08,MAT_BRASS)
        cylinder("PUMP_MOTOR_"+str(i),(x,y,3.25),.48,.5,MAT_TRIM,COL_ENV,"Z",32)
        for j in range(8):
            a=math.tau*j/8
            cylinder("PUMP_BOLT_"+str(i)+"_"+str(j),(x+math.cos(a)*.78,y+math.sin(a)*.78,1.1),.055,.06,MAT_BRASS,COL_ENV,"Z",10)
        between("PUMP_RETURN_"+str(i),(x,y,2.8),(x+(.5 if i%2 else -.5),y,4.2),.12,MAT_COPPER)
        curve_pipe("PUMP_HOSE_"+str(i),[(x,y,3.5),(x+.35,y+.5,4.05),(x+.5,y+1.4,4.15),(x+1.4,y+1.4,4.15)],.07,MAT_RUBBER)
        cylinder("PUMP_GAUGE_"+str(i),(x+.5,y-.56,2.15),.19,.075,MAT_CYAN,COL_ENV,"Y",32)
    # A broad basin, glossy water, grates and chain-driven service walkway.
    surface("PUMP_BASIN_WATER",39.1,7.2,45.4,12.6,.105,MAT_WATER,repeat=2)
    for x in (39.0,40.5,42.0,43.5,45.0):
        cube("BASIN_GRATE",(x,7.0,.07),(.1,5.2,.08),MAT_TRIM,bevel=.015)
    for x in (40,44,48):
        cube("CATWALK_BEAM",(x,13.3,2.48),(.18,5.0,.26),MAT_STEEL,bevel=.03)
    cube("CATWALK_DECK",(44,13.2,2.64),(9,5,.22),MAT_FLOOR,bevel=.035)
    for x in (39.6,48.4):
        for y in (11,13,15.2):
            between("CATWALK_POST",(x,y,2.74),(x,y,3.85),.045,MAT_BRASS)
        curve_pipe("CATWALK_RAIL",[(x,10.9,3.75),(x,15.3,3.75)],.045,MAT_BRASS)
    for x in (38,42,46,49):
        curve_pipe("OVERHEAD_STEAM_LINE_"+str(x),[(x,1.2,5.4),(x,6.5,5.4),(x,9.0,5.15),(x,15,5.15)],.12,MAT_COPPER)
        for y in (3.0,8.0,13.0):
            torus("STEAM_LINE_COUPLING",(x,y,5.4),.15,.035,MAT_BRASS)
    for i,(x,y) in enumerate(((34.5,2.2),(47.0,3.0),(35,13.3),(48,7.8))):
        light_fixture("PUMP_BEACON_"+str(i),(x,y,5.4),"red" if i==0 else "cyan",.38,100)
    # Relay and batteries.
    console("RELAY_PUMP_01",(35.3,8.1,.04),MAT_STEEL,MAT_AMBER,"relay")
    pickup("PICKUP_BATTERY_01",(48.0,2.0,.04),"battery",MAT_CYAN)
    pickup("PICKUP_LOG_02",(41.0,14.7,.04),"log",MAT_AMBER)
    cube("PUMP_CONTROL_GUARD",(35.5,9.25,.95),(.35,.25,1.6),MAT_TRIM,bevel=.05,collider=True)

def build_cafeteria():
    surface("MESS_HALL_FLOOD",50.3,2.0,63.8,12.8,.12,MAT_WATER,repeat=2)
    for row,y in enumerate((4.3,9.2)):
        for col,x in enumerate((53.3,58.4,62.2)):
            flipped=(row==1 and col==1)
            angle=math.radians(5 if flipped else 0)
            table=cube("MESS_TABLE_"+str(row)+"_"+str(col),(x,y,1.0),(2.15,.92,.16),MAT_STEEL,bevel=.06,collider=True)
            table.rotation_euler.z=angle
            for dx in (-.87,.87):
                for dy in (-.32,.32):
                    cylinder("TABLE_LEG",(x+dx,y+dy,.5),.055,.98,MAT_TRIM,COL_ENV,"Z",12)
            for side in (-1,1):
                cube("MESS_BENCH",(x,y+side*.78,.43),(1.7,.32,.13),MAT_WALL,bevel=.035,collider=True)
                for dx in (-.65,.65):
                    cylinder("BENCH_LEG",(x+dx,y+side*.78,.21),.035,.42,MAT_TRIM,COL_ENV,"Z",10)
    # A tilted chair trapped under a pipe and half-submerged paper.
    chair=cube("SUNKEN_CHAIR",(56.1,6.3,.52),(.54,.56,.11),MAT_BRASS,bevel=.035,collider=True)
    chair.rotation_euler.x=.12
    cube("SUNKEN_CHAIR_BACK",(56.1,6.56,.86),(.55,.1,.76),MAT_TRIM,bevel=.035)
    for x in (52,58,63):
        light_fixture("MESS_EMERGENCY_"+str(x),(x,12.1,3.0),"red",.34,72)
    curve_pipe("MESS_CEILING_PIPE",[(50.8,2.2,3.0),(54,2.2,2.86),(58,2.2,2.86),(63,2.2,3.0)],.08,MAT_COPPER)
    console("RELAY_MESS_02",(60.7,7.1,.04),MAT_STEEL,MAT_CYAN,"relay")
    pickup("PICKUP_BATTERY_02",(52.3,11.3,.04),"battery",MAT_CYAN)
    pickup("PICKUP_LOG_03",(59.4,4.6,.04),"log",MAT_AMBER)
    # Narrow support posts make the flooded room feel partially collapsed.
    for x,y in ((51.4,1.7),(63.2,1.7),(51.4,12.2),(63.2,12.2)):
        cube("MESS_SUPPORT",(x,y,1.55),(.38,.38,3.1),MAT_TRIM,bevel=.06,collider=True)

def build_archive():
    for row,y in enumerate((20.1,23.1,26.1)):
        for x in (35.0,39.3,43.5,46.1):
            cube("ARCHIVE_SHELF_FRAME",(x,y,1.52),(3.25,.32,3.0),MAT_TRIM,bevel=.035,collider=True)
            for z in (.25,.94,1.62,2.31,2.89):
                cube("ARCHIVE_SHELF",(x,y-.02,z),(3.15,.52,.085),MAT_STEEL,bevel=.018)
            for i in range(7):
                xx=x-1.28+i*.4
                height=.34+(i%3)*.06
                cube("WATERLOGGED_FOLDER",(xx,y-.22,.35+(i%4)*.68+height/2),(.26,.26,height),MAT_WALL,bevel=.018)
    # Loose files: paper sheets, a case, and the archive keycard.
    for i in range(5):
        sheet=cube("FLOATING_ARCHIVE_SHEET_"+str(i),(34.5+i*.55,27.0,.22+i*.035),(.34,.45,.018),MAT_PAPER,bevel=.002)
        sheet.rotation_euler.z=math.radians(9*i)
    pickup("PICKUP_ARCHIVE_KEY",(36.8,25.9,.05),"keycard",MAT_AMBER)
    pickup("PICKUP_TAPE_FINAL",(45.6,25.8,.05),"log",MAT_CYAN)
    for x in (33.4,47):
        light_fixture("ARCHIVE_LAMP_"+str(x),(x,27.1,2.85),"red",.32,58)
    cube("ARCHIVE_TABLE",(43,19.5,.84),(2.6,1.2,.12),MAT_STEEL,bevel=.045,collider=True)
    for x in (42,44):
        cylinder("ARCHIVE_TABLE_LEG",(x,19.5,.4),.06,.8,MAT_TRIM,COL_ENV,"Z",10)

def build_signal_room():
    # Central array: stacked rings around a deep-water viewport.
    surface("SIGNAL_WATER_RING",17,25,25,32,.14,MAT_WATER,repeat=1.8)
    cylinder("SIGNAL_PLATFORM",(21,28.5,.42),3.7,.72,MAT_STEEL,COL_ENV,"Z",64,.08,True)
    torus("SIGNAL_PLATFORM_RIM",(21,28.5,.81),3.52,.11,MAT_BRASS)
    cylinder("SIGNAL_CORE",(21,28.5,1.35),1.24,1.35,MAT_TRIM,COL_ENV,"Z",48,.055)
    for h,r in ((1.55,1.75),(2.05,2.1),(2.65,2.52),(3.35,2.95)):
        torus("ANTENNA_RESONATOR",(21,28.5,h),r,.075,MAT_CYAN)
    for i in range(8):
        a=math.tau*i/8
        x=21+math.cos(a)*2.95;y=28.5+math.sin(a)*2.95
        between("ANTENNA_SUPPORT",(x,y,1.0),(21+math.cos(a)*1.0,28.5+math.sin(a)*1.0,3.8),.07,MAT_COPPER)
        cylinder("ANTENNA_BOLT",(x,y,.83),.09,.075,MAT_BRASS,COL_ENV,"Z",12)
    for i in range(3):
        a=math.tau*i/3-math.pi/2
        x=21+math.cos(a)*5.0;y=28.5+math.sin(a)*5.0
        console("RELAY_SIGNAL_"+str(i+1),(x,y,.04),MAT_STEEL,MAT_CYAN if i!=0 else MAT_AMBER,"relay")
    torus("FINAL_HATCH_RIM",(27.7,24.0,1.85),1.4,.08,MAT_BRASS,COL_ENV,"Y")
    # A dark, blue emissive pressure window as a one-sided in-world vista.
    cube("ABYSSAL_VIEWPORT",(27.72,24.0,1.82),(.10,2.55,2.45),MAT_GLASS,bevel=.08)
    for x in (15.3,26.6):
        light_fixture("SIGNAL_RED_LAMP_"+str(x),(x,33.2,3.0),"red",.35,65)
    curve_pipe("SIGNAL_CABLES_A",[(21,28.5,3.8),(21,28.5,5.55),(18,28.5,5.9),(15,28.5,5.9)],.06,MAT_RUBBER)
    curve_pipe("SIGNAL_CABLES_B",[(21,28.5,3.8),(21,28.5,5.55),(24,28.5,5.9),(27,28.5,5.9)],.06,MAT_COPPER)
    light_fixture("SIGNAL_CROWN",(21,28.5,5.45),"cyan",.65,150)

def build_environment():
    room("ENTRY_AIRLOCK",0,0,8,10,3.8,{"east":[(3.5,6.5)]})
    room("LOCKER_GALLERY",8,3.5,32,6.5,3.25,{"west":[(3.5,6.5)],"east":[(3.5,6.5)]})
    room("PUMP_HALL",32,0,50,16,6.0,{"west":[(3.5,6.5)],"east":[(3.5,7.5)],"north":[(38,42)]})
    room("FLOODED_MESS",50,1,64,13,3.35,{"west":[(3.5,7.5)],"north":[(57,60)]})
    room("ARCHIVE_VAULT",32,18,48,28,3.4,{"south":[(38,42)],"east":[(17.5,20.5)],"west":[(22.5,25.5)]})
    room("SIGNAL_CHAMBER",14,22,28,34,5.8,{"east":[(22.5,25.5)]})
    corridor("ENTRY_SERVICE_SPINE",8,3.5,32,6.5,3.25,True)
    corridor("PUMP_ARCHIVE_CONNECTOR",38,16,42,18,3.4,False)
    corridor("MESS_ARCHIVE_RETURN",57,13,60,20,3.35,False)
    corridor("MESS_ARCHIVE_SPINE",48,17.5,60,20.5,3.35,True)
    corridor("ARCHIVE_SIGNAL_SPINE",28,22.5,32,25.5,3.4,True)
    # Low underfloor grilles are safe to cross but mark deep water.
    surface("ENTRY_PUDDLE",1.3,1.0,6.8,8.9,.12,MAT_WATER,repeat=2.5)
    build_airlock()
    build_lockers()
    build_pump_room()
    build_cafeteria()
    build_archive()
    build_signal_room()
    # Service grilles, rusted flanges and hanging cables establish scale.
    for x in (11,18,25,31,34,48,54,61):
        curve_pipe("CEILING_CABLE_"+str(x),[(x,5.9,3.05),(x+.4,5.9,2.9),(x+.8,5.9,3.05)],.045,MAT_RUBBER)
    for y in (2,8,14):
        cube("PUMP_WALL_SERVICE_PANEL",(32.18,y,2.1),(.12,1.2,1.5),MAT_STEEL,bevel=.03)
        for i in range(3):
            cylinder("PANEL_FASTENER",(32.08,y-.37+i*.37,2.65),.04,.04,MAT_BRASS,COL_ENV,"X",10)
    for xx in (33,49):
        wall=between("PUMP_PIPE_STAND",(xx,2,.25),(xx,2,5.2),.08,MAT_TRIM)
    text_label("PUMP_HALL_STENCIL","SALLE DES POMPES  /  04", (40, .25, 3.2), .34, MAT_CYAN)

def create_light(name, loc, energy, color, size=1.5, kind="AREA", target=None):
    data=bpy.data.lights.new(name+"_DATA",kind)
    data.energy=energy
    data.color=color
    if kind=="AREA": data.shape="DISK";data.size=size
    elif kind=="POINT": data.shadow_soft_size=size
    obj=bpy.data.objects.new(name,data)
    COL_LIGHTS.objects.link(obj)
    obj.location=loc
    if target:
        direction=Vector(target)-Vector(loc)
        obj.rotation_euler=direction.to_track_quat("-Z","Y").to_euler()
    return obj

def create_monster():
    root=bpy.data.objects.new("VEILLEUR_ROOT",None)
    COL_CREATURE.objects.link(root)
    root.location=(45.0,8.0,0.0)
    root.empty_display_type="PLAIN_AXES"
    root.empty_display_size=.6
    root["character"]="Le Veilleur"
    root["height_m"]=2.42

    arm_data=bpy.data.armatures.new("Veilleur_Anatomie")
    arm=bpy.data.objects.new("VEILLEUR_ARMATURE",arm_data)
    COL_CREATURE.objects.link(arm)
    arm.parent=root
    bpy.context.view_layer.objects.active=arm
    arm.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bones={}
    def bone(name, head, tail, parent=None):
        b=arm_data.edit_bones.new(name);b.head=head;b.tail=tail
        if parent:b.parent=arm_data.edit_bones[parent]
        bones[name]=b
    bone("root",(0,0,.03),(0,0,.34))
    bone("pelvis",(0,0,.78),(0,0,1.16),"root")
    bone("spine",(0,0,1.02),(0,0,1.72),"pelvis")
    bone("neck",(0,0,1.69),(0,0,1.93),"spine")
    bone("head",(0,0,1.89),(0,0,2.23),"neck")
    bone("arm_L_upper",(0,-.28,1.66),(0,-.37,1.18),"spine")
    bone("arm_L_lower",(0,-.37,1.18),(.05,-.42,.58),"arm_L_upper")
    bone("arm_R_upper",(0,.28,1.66),(0,.37,1.18),"spine")
    bone("arm_R_lower",(0,.37,1.18),(.05,.42,.58),"arm_R_upper")
    bone("leg_L_upper",(0,-.14,.91),(0,-.18,.50),"pelvis")
    bone("leg_L_lower",(0,-.18,.50),(.05,-.19,.09),"leg_L_upper")
    bone("leg_R_upper",(0,.14,.91),(0,.18,.50),"pelvis")
    bone("leg_R_lower",(0,.18,.50),(.05,.19,.09),"leg_R_upper")
    bpy.ops.object.mode_set(mode="OBJECT")
    MAT_MONSTER=texture_material("VEILLEUR | ciré noir noyé","veilleur-oilskin.png",.84,.08,36,.18)
    parts=[]
    def sphere_part(name, loc, scale, material, group, segments=20):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=12, radius=1, location=loc)
        o=bpy.context.object;o.name=name;o.scale=scale
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        o.data.materials.append(material)
        for p in o.data.polygons:p.use_smooth=True
        vg=o.vertex_groups.new(name=group);vg.add(list(range(len(o.data.vertices))),1.0,"REPLACE")
        move_to(o,COL_CREATURE);parts.append(o);return o
    def cone_part(name, a, b, radius_a, radius_b, material, group, vertices=18):
        va,vb=Vector(a),Vector(b);direction=vb-va
        bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=radius_a,radius2=radius_b,depth=direction.length,location=(va+vb)/2)
        o=bpy.context.object;o.name=name
        o.rotation_mode="QUATERNION";o.rotation_quaternion=Vector((0,0,1)).rotation_difference(direction.normalized())
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        o.data.materials.append(material)
        for p in o.data.polygons:
            if len(p.vertices)==4:p.use_smooth=True
        vg=o.vertex_groups.new(name=group);vg.add(list(range(len(o.data.vertices))),1.0,"REPLACE")
        move_to(o,COL_CREATURE);parts.append(o);return o

    # A tapered, ragged wet coat is the primary silhouette.
    cone_part("Veilleur_Manteau",(0,0,.10),(0,0,1.22),.48,.25,MAT_MONSTER,"spine",32)
    sphere_part("Veilleur_Torse",(0,0,1.46),(.34,.46,.54),MAT_MONSTER,"spine",24)
    sphere_part("Veilleur_Epaules",(0,0,1.73),(.32,.54,.22),MAT_MONSTER,"spine",20)
    sphere_part("Veilleur_Hanche",(0,0,1.03),(.34,.44,.28),MAT_MONSTER,"pelvis",20)
    for i in range(8):
        y=-.42+i*.12
        x=.08+(.05 if i%2 else -.04)
        cone_part("Manteau_Lamelle_"+str(i),(x,y,.17),(x*.7,y,1.13),.07,.025,MAT_MONSTER,"spine",8)
    # Long, asymmetrical arms with articulated elbows and hanging hands.
    for side,sgn in (("L",-1),("R",1)):
        g1="arm_"+side+"_upper";g2="arm_"+side+"_lower"
        shoulder=(0,sgn*.34,1.69);elbow=(.02,sgn*.44,1.2);wrist=(.12,sgn*.48,.6)
        cone_part("Bras_"+side+"_haut",shoulder,elbow,.19,.125,MAT_MONSTER,g1,16)
        sphere_part("Coude_"+side,elbow,(.14,.14,.15),MAT_MONSTER,g1,16)
        cone_part("Bras_"+side+"_avant",elbow,wrist,.125,.075,MAT_MONSTER,g2,16)
        sphere_part("Main_"+side,(.16,sgn*.49,.48),(.1,.14,.22),MAT_RUBBER,g2,16)
        for finger in range(3):
            yy=sgn*(.40+finger*.09)
            end=(.28,yy,.12-(finger%2)*.08)
            cone_part("Doigt_"+side+"_"+str(finger),(.17,sgn*.48,.43),end,.035,.012,MAT_RUBBER,g2,8)
    # Long legs, mismatched boots and trailing suit straps.
    for side,sgn in (("L",-1),("R",1)):
        g1="leg_"+side+"_upper";g2="leg_"+side+"_lower"
        hip=(0,sgn*.17,.94);knee=(.03,sgn*.2,.49);ankle=(.12,sgn*.21,.09)
        cone_part("Cuisse_"+side,hip,knee,.19,.13,MAT_MONSTER,g1,16)
        sphere_part("Genou_"+side,knee,(.14,.14,.16),MAT_RUBBER,g1,16)
        cone_part("Jambe_"+side,knee,ankle,.12,.085,MAT_MONSTER,g2,16)
        sphere_part("Botte_"+side,(.25,sgn*.21,.11),(.26,.16,.12),MAT_STEEL,g2,16)
    # Head: featureless shell, cracked glass visor and one warm glint.
    sphere_part("Tete_Vide",(.10,0,2.04),(.24,.23,.31),MAT_RUBBER,"head",24)
    sphere_part("Visiere_Fissuree",(.306,0,2.035),(.055,.175,.20),MAT_SCREEN,"head",20)
    cube_eye=cube("Visiere_Fissure",( .354,0,2.04),(.018,.012,.27),MAT_AMBER,COL_CREATURE,.004)
    bpy.context.view_layer.objects.active=cube_eye
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    vg=cube_eye.vertex_groups.new(name="head");vg.add(list(range(len(cube_eye.data.vertices))),1.0,"REPLACE")
    cube_eye.parent=arm
    mod=cube_eye.modifiers.new("Armature","ARMATURE");mod.object=arm
    parts.append(cube_eye)
    # Cable tendons and a torn shoulder harness.
    for sgn in (-1,1):
        tendon=curve_pipe("Tendon_"+str(sgn),[(.15,sgn*.2,1.94),(.25,sgn*.34,1.63),(.17,sgn*.34,1.28),(.12,sgn*.43,.78)],.022,MAT_COPPER,COL_CREATURE)
        tendon.parent=root
    # Join the weighted pieces into one draw call; preserve bone vertex groups.
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.join()
    mesh=bpy.context.object;mesh.name="VEILLEUR_SKINNED_MESH"
    mesh.parent=arm
    arm_mod=mesh.modifiers.new("Veilleur_Skeleton","ARMATURE");arm_mod.object=arm
    # Parenting after the join retains the rest mesh in the armature's local space.
    root_mod=arm_data.bones.get("root");root_mod.use_deform=False

    def action(name, frames, pose_fn, loop=True):
        arm.animation_data_create()
        act=bpy.data.actions.new(name)
        arm.animation_data.action=act
        arm.animation_data.action_slot=act.slots.new(id_type="OBJECT",name=arm.name) if hasattr(act,"slots") else None
        for f in frames:
            bpy.context.scene.frame_set(f)
            phase=(f-frames[0])/max(1,frames[-1]-frames[0])
            poses=pose_fn(phase,f)
            for pb in arm.pose.bones:
                pb.rotation_mode="XYZ"
                pb.rotation_euler=poses.get(pb.name,(0,0,0))
                pb.keyframe_insert(data_path="rotation_euler",frame=f,group=pb.name)
        act.name=name
        if loop:
            for fc in getattr(act,"fcurves",[]):
                fc.modifiers.new("CYCLES")
        track=arm.animation_data.nla_tracks.new()
        track.name=name
        strip=track.strips.new(name,frames[0],act)
        strip.action_frame_start=frames[0]
        strip.action_frame_end=frames[-1]
        strip.blend_type="REPLACE"
        strip.extrapolation="NOTHING"
        arm.animation_data.action=None

    def pose_idle(t,f):
        sway=math.sin(t*math.tau)
        return {"spine":(.025*sway,.035*sway,0),"neck":(-.025,.06*sway,0),"head":(.07*math.sin(t*math.tau*1.7),.11*math.sin(t*math.tau),0),
                "arm_L_upper":(.05,.04,.05),"arm_R_upper":(.02,-.04,-.08),"arm_L_lower":(0,0,.03),"arm_R_lower":(.02,0,-.08)}
    def pose_walk(t,f):
        s=math.sin(t*math.tau)
        return {"spine":(.05,.04*s,.025),"head":(.04,.08*math.sin(t*math.tau*.5),0),
                "arm_L_upper":(.20*s,.06,.12),"arm_R_upper":(-.20*s,-.06,-.12),
                "arm_L_lower":(-.18,0,.04),"arm_R_lower":(-.08,0,-.04),
                "leg_L_upper":(-.34*s,0,0),"leg_R_upper":(.34*s,0,0),
                "leg_L_lower":(.20*max(0,s),0,0),"leg_R_lower":(.20*max(0,-s),0,0)}
    def pose_search(t,f):
        sweep=math.sin(t*math.tau)
        reach=max(0,math.sin(t*math.tau*2))
        return {"spine":(.07,.12*sweep,.04),"neck":(-.04,.10*sweep,0),"head":(.04,.25*sweep,0),
                "arm_L_upper":(.32*reach,.05,.18),"arm_L_lower":(-.48*reach,0,.06),
                "arm_R_upper":(.05,.12,-.12),"arm_R_lower":(.10,0,-.04)}
    def pose_hunt(t,f):
        s=math.sin(t*math.tau)
        return {"spine":(.22,.05*s,0),"neck":(.16,.06*s,0),"head":(.1,.06*s,0),
                "arm_L_upper":(.52*s,.16,.25),"arm_R_upper":(-.48*s,-.12,-.26),
                "arm_L_lower":(-.22,0,.08),"arm_R_lower":(-.30,0,-.06),
                "leg_L_upper":(-.52*s,0,0),"leg_R_upper":(.52*s,0,0),
                "leg_L_lower":(.35*max(0,s),0,0),"leg_R_lower":(.35*max(0,-s),0,0)}
    action("Veilleur_Idle",list(range(1,61,6)),pose_idle)
    action("Veilleur_Walk",list(range(1,31,3)),pose_walk)
    action("Veilleur_Search",list(range(1,73,6)),pose_search)
    action("Veilleur_Hunt",list(range(1,25,2)),pose_hunt)
    bpy.context.scene.frame_set(1)
    return root,arm,mesh

def join_static_environment():
    bpy.ops.object.mode_set(mode="OBJECT") if bpy.context.object and bpy.context.object.mode != "OBJECT" else None
    candidates=[o for o in COL_ENV.objects if o.type=="MESH" and o.parent is None]
    if len(candidates)<2:return
    for obj in candidates:
        bpy.context.view_layer.objects.active=obj
        obj.select_set(True)
        for modifier in list(obj.modifiers):
            try:bpy.ops.object.modifier_apply(modifier=modifier.name)
            except Exception as exc:print("Modifier skipped",obj.name,modifier.name,exc)
        obj.select_set(False)
    bpy.ops.object.select_all(action="DESELECT")
    for o in candidates:o.select_set(True)
    bpy.context.view_layer.objects.active=candidates[0]
    bpy.ops.object.join()
    bpy.context.object.name="ENVIRONMENT_STATIC_MERGED"
    bpy.context.object["asset_group"]="Saint-Lazare modular environment"

def setup_scene():
    scene=bpy.context.scene
    scene.unit_settings.system="METRIC"
    scene.render.engine="BLENDER_EEVEE_NEXT"
    scene.eevee.taa_render_samples=24
    scene.render.resolution_x=1440
    scene.render.resolution_y=810
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"
    scene.render.image_settings.color_mode="RGBA"
    scene.render.film_transparent=False
    scene.view_settings.view_transform="AgX"
    scene.render.filepath=OUT_RENDER
    world=bpy.data.worlds.new("Saint-Lazare | abyssal haze") if not bpy.data.worlds else bpy.data.worlds[0]
    scene.world=world;world.use_nodes=True
    world.node_tree.nodes["Background"].inputs["Color"].default_value=(.007,.019,.027,1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value=.22
    create_light("PUMP_KEY_CYAN",(42,7,5.65),1200,(.22,.55,.72),5,"AREA",(42,6,0))
    create_light("PUMP_RIM_RED",(34.5,2.5,4.8),480,(.92,.08,.035),3,"AREA",(40,7,1))
    create_light("ARCHIVE_SOFT",(40,23,3.0),360,(.12,.42,.48),4,"AREA",(40,23,0))
    create_light("SIGNAL_GLOW",(21,28.5,5.25),680,(.13,.64,.77),3,"AREA",(21,28.5,0))
    create_light("ENTRY_RED",(4,8.0,3.2),220,(.8,.06,.025),2,"AREA",(4,5,0))
    camera_data=bpy.data.cameras.new("CAMERA_PUMP_HALL")
    camera=bpy.data.objects.new("CAMERA_PUMP_HALL",camera_data)
    COL_LIGHTS.objects.link(camera)
    camera.location=(32.8,7.3,1.85)
    target=Vector((40.8,7.4,2.0))
    camera.rotation_euler=(target-Vector(camera.location)).to_track_quat("-Z","Y").to_euler()
    camera_data.lens=25
    scene.camera=camera
    scene.render.image_settings.file_format="PNG"
    scene.render.filepath=OUT_RENDER
    scene.render.resolution_percentage=85
    scene.render.resolution_x=1440;scene.render.resolution_y=810
    scene.world.color=(.01,.018,.025)

def build_materials():
    global MAT_WALL,MAT_FLOOR,MAT_MONSTER,MAT_STEEL,MAT_TRIM,MAT_DARK,MAT_BRASS,MAT_COPPER,MAT_RUBBER,MAT_CYAN,MAT_AMBER,MAT_EMERGENCY,MAT_CEILING,MAT_WATER,MAT_SCREEN,MAT_GLASS,MAT_PAPER
    MAT_WALL=texture_material("BÉTON | plaques de pression oxydées","concrete-rust.png",.74,.34,21,.14)
    MAT_FLOOR=texture_material("PONT | caillebotis acier noyé","steel-deck.png",.42,.72,42,.16)
    MAT_STEEL=simple_material("ACIER | bleu pétrole",(.075,.12,.13),.79,.38)
    MAT_TRIM=simple_material("STRUCTURE | acier vert-de-gris",(.035,.075,.075),.78,.44)
    MAT_DARK=simple_material("OMBRE | caoutchouc et fonte",(.012,.024,.026),.27,.73)
    MAT_BRASS=simple_material("CUIVRE | quincaillerie marine",(.31,.17,.075),.78,.32)
    MAT_COPPER=simple_material("TUBES | cuivre oxydé",(.18,.09,.047),.76,.36)
    MAT_RUBBER=simple_material("TUYAUX | caoutchouc mat",(.015,.031,.034),.04,.84)
    MAT_CYAN=simple_material("LUMIÈRE | signal froid",(.12,.67,.72),.15,.22,2.8)
    MAT_AMBER=simple_material("LUMIÈRE | ambre de secours",(.91,.31,.06),.12,.22,3.5)
    MAT_EMERGENCY=simple_material("LUMIÈRE | rouge d'alerte",(.52,.035,.012),.08,.26,2.5)
    MAT_CEILING=simple_material("PLAFOND | plaque insonorisante",(.018,.035,.039),.38,.8)
    MAT_WATER=water_material()
    MAT_SCREEN=simple_material("ÉCRAN | verre charbon",(.005,.025,.031),.65,.12)
    MAT_GLASS=simple_material("HUBLOT | eau abyssale",(.008,.055,.075),.42,.1,.5)
    MAT_PAPER=simple_material("ARCHIVES | papier gorgé d'eau",(.28,.29,.22),.02,.92)

def save_and_export(armature):
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
    bpy.ops.object.select_all(action="DESELECT")
    export_objects=[o for o in bpy.context.scene.objects if o.type in {"MESH","ARMATURE","EMPTY","CURVE"} and o.name not in {"CAMERA_PUMP_HALL"} and not o.name.startswith("COL_")]
    for o in export_objects:o.select_set(True)
    bpy.context.view_layer.objects.active=armature
    try:
        bpy.ops.export_scene.gltf(
            filepath=OUT_GLB,
            export_format="GLB",
            use_selection=True,
            export_animations=True,
            export_animation_mode="NLA_TRACKS",
            export_nla_strips_merged_animation_name="Veilleur",
            export_force_sampling=True,
            export_apply=True,
            export_extras=True,
            export_cameras=False,
            export_lights=False,
            export_image_format="AUTO"
        )
    except TypeError as exc:
        print("Exporter API fallback:",exc)
        bpy.ops.export_scene.gltf(filepath=OUT_GLB,export_format="GLB",use_selection=True,export_animations=True,export_nla_strips=True)
    with open(OUT_COLLIDERS,"w",encoding="utf-8") as f:
        json.dump({"coordinateSystem":"Blender XY; glTF maps Blender Y to Three Z=-Y","colliders":COLLIDERS},f,ensure_ascii=False,indent=2)
    print("COLLIDERS",len(COLLIDERS))
    print("GLB",OUT_GLB)
    print("BLEND",OUT_BLEND)
    print("ANIMATIONS",[a.name for a in bpy.data.actions])

def main():
    clear_scene()
    build_materials()
    build_environment()
    monster_root,armature,monster_mesh=create_monster()
    join_static_environment()
    setup_scene()
    # Keep the selected rig visible in the editable Blender file and in the GLB source.
    save_and_export(armature)
    bpy.context.scene.frame_set(1)
    bpy.ops.render.render(write_still=True)
    print("RENDER",OUT_RENDER)

if __name__=="__main__":
    main()
