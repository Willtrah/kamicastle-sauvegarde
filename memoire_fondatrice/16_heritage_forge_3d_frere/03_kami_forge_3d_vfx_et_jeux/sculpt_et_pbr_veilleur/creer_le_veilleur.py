"""Construit un quadrupède d'horreur en sweeps anatomiques fusionnés.

Lancer depuis ce dossier :
  blender -b --python-exit-code 1 --python creer_le_veilleur.py

Les formes majeures sont des sections dessinées à la main, remeshées puis
entaillées au booléen. La peau utilise les quatre cartes image locales.
"""
from pathlib import Path
import sys
import bpy
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parent))
import veilleur_tools as h

OUT = Path(__file__).resolve().parent
TEX = OUT / "Textures"
BLEND_PATH = OUT / "Le_Veilleur_des_Failles.blend"
GLB_PATH = OUT / "Le_Veilleur_des_Failles.glb"
PREVIEW_PATH = OUT / "Le_Veilleur_des_Failles.png"
CLAY_PATH = OUT / "Veilleur_argile_neutre.png"
FACE_PATH = OUT / "Veilleur_visage_detail.png"
BACK_PATH = OUT / "Veilleur_dos_detail.png"


def stage(col):
    floor_mat = h.material("Studio | ardoise", (0.012, 0.016, 0.022), .92)
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, -.035))
    floor = bpy.context.object
    floor.name = "Sol de présentation"
    h.move_object(floor, col)
    floor.data.materials.append(floor_mat)
    world = bpy.data.worlds.new("Nuit | studio") if not bpy.data.worlds else bpy.data.worlds[0]
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (.006,.009,.014,1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = .22

    def area(name, pos, color, energy, size, target=(0,.35,1.35)):
        data = bpy.data.lights.new(name, 'AREA')
        data.energy, data.color, data.shape, data.size = energy, color, 'DISK', size
        obj = bpy.data.objects.new(name, data)
        obj.location = pos
        col.objects.link(obj)
        obj.rotation_euler = (Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    area("KEY | acier", (-4.2,-4.5,5.3), (.58,.72,1.0), 1050, 3.5)
    area("RIM | rouille", (2.5,2.2,4.2), (1.0,.22,.11), 1250, 2.8)
    area("FILL | froid", (4.0,-3.3,1.8), (.34,.50,.66), 280, 3.0)
    area("BACK | lune", (-2.0,3.8,3.4), (.22,.34,.62), 900, 2.5)

    bpy.ops.object.camera_add(location=(2.8,-7.6,3.4))
    cam = bpy.context.object
    cam.name = "CAM | bête de trois-quarts"
    h.move_object(cam, col)
    cam.rotation_euler = (Vector((0,.30,1.28))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.lens = 58
    bpy.context.scene.camera = cam
    return cam


def extruded_plate(name, outline, depth, col, mat):
    """Angular faceted anatomy plate; outline entries are x, z, front y."""
    count=len(outline)
    verts=[(x,y,z) for x,z,y in outline]
    verts.extend((x,y+depth,z) for x,z,y in outline)
    faces=[tuple(reversed(range(count))),tuple(range(count,2*count))]
    for i in range(count):
        n=(i+1)%count
        faces.append((i,n,count+n,count+i))
    mesh=bpy.data.meshes.new(name+" | forme en plaque")
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(mat)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    col.objects.link(obj)
    bevel=obj.modifiers.new("Arête cassée",'BEVEL')
    bevel.width=.012
    bevel.segments=2
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    return obj


def add_eye_and_maw_details(col, tooth, void, eye, skin, cartilage):
    cx = -.20
    # Dark throat lies deep in the carved vertical split, behind the teeth.
    outline = [(cx-.015,2.59),(cx+.09,2.54),(cx+.14,2.34),
               (cx+.10,2.13),(cx+.035,1.98),(cx-.09,2.00),
               (cx-.15,2.15),(cx-.14,2.35),(cx-.09,2.54)]
    mesh = bpy.data.meshes.new("Gorge | fond sculpté")
    mesh.from_pydata([(x,-.835,z) for x,z in outline], [], [tuple(range(len(outline)))])
    mesh.materials.append(void)
    mesh.update()
    obj = bpy.data.objects.new("Gorge dans la fente", mesh)
    col.objects.link(obj)

    # Ten irregular, inward-leaning teeth make a broken vertical bite.
    rows = {
        -1: [(1.99,.045),(2.08,-.050),(2.19,.040),(2.30,-.055),(2.42,.035),(2.53,-.045)],
         1: [(2.01,-.045),(2.12,.055),(2.23,-.040),(2.34,.050),(2.45,-.035),(2.55,.025)]
    }
    for side, zrows in rows.items():
        for i,(z,offset) in enumerate(zrows):
            root = cx + side*(.128 + (.008 if i%2 else 0))
            tip = cx + side*(.018 + (.008 if i%3==0 else 0))
            h.loft_mesh("Dent | pointe irrégulière",
                [(root,-1.29,z,.047,.039),
                 ((root+tip)*.5,-1.37,z+offset*.45,.031,.026),
                 (tip,-1.41,z+offset,.001,.001)], col, tooth, sides=12, steps=5)

    # Deep empty sockets: flat black facets at the back make the cut depth legible.
    for x0, lean in ((-.465,-.035),(.08,.024)):
        eye_shape = [(x0-.090,2.66),(x0-.035,2.755),(x0+.055,2.722),
                     (x0+.092,2.635),(x0+.015,2.586),(x0-.068,2.612)]
        em = bpy.data.meshes.new("Fond d'orbite | facette")
        em.from_pydata([(x,-.84,z) for x,z in eye_shape], [], [tuple(range(len(eye_shape)))])
        em.materials.append(eye)
        em.update()
        eo = bpy.data.objects.new("Fond noir d'orbite", em)
        col.objects.link(eo)

    # Heavy asymmetric brow and cheek ridges, swept from hand-shaped sections.
    extruded_plate("Browbone cassé gauche",
        [(-.66,2.77,-1.20),(-.58,2.86,-1.30),(-.50,2.81,-1.34),
         (-.42,2.84,-1.32),(-.34,2.77,-1.24),(-.44,2.75,-1.22),(-.55,2.73,-1.20)],
        .32,col,cartilage)
    extruded_plate("Browbone tombant droit",
        [(-.16,2.77,-1.22),(-.08,2.85,-1.30),(.02,2.81,-1.32),
         (.13,2.69,-1.25),(.05,2.72,-1.24),(-.04,2.75,-1.28)],
        .32,col,cartilage)
    extruded_plate("Zygomatique tranchant gauche",
        [(-.56,2.44,-1.43),(-.43,2.38,-1.48),(-.46,2.25,-1.47),
         (-.62,2.17,-1.37),(-.70,2.23,-1.31)],.46,col,cartilage)
    extruded_plate("Zygomatique tranchant droit",
        [(-.04,2.40,-1.47),(.10,2.43,-1.44),(.22,2.31,-1.34),
         (.18,2.19,-1.27),(.02,2.23,-1.36)],.46,col,cartilage)


def main():
    h.reset_scene()
    body_col = h.collection("VEILLEUR | sculpture quadrupède")
    detail_col = h.collection("Face | dents et cavités")
    studio_col = h.collection("Studio | rendu")
    skin = h.skin_material()
    clay = h.material("Kératine | corne et griffes", (.026,.030,.032), .58)
    cartilage = h.material("Cartilage | os calciné", (.075,.082,.075), .82)
    tooth = h.material("Dents | ivoire fêlé", (.62,.48,.31), .36)
    void = h.material("Gorge | noir mat", (.0015,.001,.0015), .98)
    eye = h.material("Orbites | noir absolu", (.0008,.001,.0015), 1.0)
    review_clay = h.material("Revue | argile grise", (.33,.32,.30), .88)
    parts=[]

    # One low, continuous spinal mass: pelvis, hunch, neck and skull, drawn as rings.
    spine = [
        (0,.93,1.24,.28,.30),(0,.70,1.39,.43,.42),
        (0,.42,1.46,.52,.48),(-.01,.12,1.48,.55,.49),
        (-.015,-.18,1.53,.61,.53),(-.01,-.43,1.62,.68,.54),
        (-.015,-.60,1.74,.61,.50),(-.07,-.73,1.88,.43,.39),
        (-.13,-.84,2.02,.35,.34),(-.18,-.94,2.15,.42,.40),
        (-.20,-1.015,2.29,.49,.43),(-.20,-1.025,2.43,.45,.39),
        (-.18,-.97,2.55,.34,.30),(-.16,-.90,2.63,.22,.20),
        (-.15,-.84,2.66,.075,.075)
    ]
    bumps=[(-.36,-.18,1.75,.12,.16,.18,.07),(.37,-.16,1.82,.13,.14,.18,.08),
           (-.35,.20,1.42,.11,.14,.16,.055),(.34,.32,1.50,.11,.15,.15,.06),
           (.33,-.46,1.94,.13,.12,.14,.07),(-.37,-.47,1.90,.12,.12,.13,.06)]
    parts.append(h.loft_mesh("Colonne vivante | dos voûté",spine,body_col,skin,
                             sides=56,steps=8,roughness=.004,bumps=bumps))

    # Four bent load-bearing limbs, shaped as continuous anatomical sweeps.
    for side in (-1,1):
        s=float(side)
        fore=[(s*.43,-.39,1.82,.22,.23),(s*.58,-.46,1.66,.25,.24),
              (s*.70,-.47,1.42,.21,.205),(s*.66,-.68,1.16,.19,.19),
              (s*.82,-.79,.88,.17,.16),(s*.88,-.96,.56,.17,.15),
              (s*.91,-1.05,.34,.16,.14),(s*.91,-1.09,.24,.10,.085)]
        parts.append(h.loft_mesh("Avant-bras | gauche" if side<0 else "Avant-bras | droit",
                                 fore,body_col,skin,sides=32,steps=8,roughness=.006))
        # Three separate, tapered hooked digits are extensions of a palm sweep.
        for j,dx in enumerate((-.135,0,.135)):
            x=s*.91+dx
            claw=[(x,-1.06,.31,.069,.061),(x+dx*.16,-1.19,.20,.052,.045),
                  (x+dx*.24,-1.28,.08,.032,.027),(x+dx*.30,-1.34,.012,.001,.001)]
            parts.append(h.loft_mesh("Griffe antérieures articulées",claw,body_col,clay,
                                     sides=14,steps=6))

        hind=[(s*.33,.48,1.42,.22,.23),(s*.44,.28,1.20,.25,.24),
              (s*.49,.04,.91,.20,.19),(s*.47,.39,.61,.16,.16),
              (s*.49,.52,.35,.15,.14),(s*.49,.31,.20,.20,.17)]
        parts.append(h.loft_mesh("Cuisse repliée | gauche" if side<0 else "Cuisse repliée | droite",
                                 hind,body_col,skin,sides=30,steps=8,roughness=.005))
        rearfoot=[(s*.49,.34,.19,.18,.15),(s*.49,.10,.14,.22,.14),
                  (s*.49,-.06,.10,.16,.10)]
        parts.append(h.loft_mesh("Patte arrière fendue",rearfoot,body_col,skin,sides=26,steps=6))
        for toe in (-1,1):
            x=s*.49+toe*.105
            parts.append(h.loft_mesh("Griffe arrière",
                [(x,-.02,.10,.065,.06),(x,-.18,.065,.048,.045),
                 (x+toe*.025,-.29,.03,.001,.001)],body_col,clay,sides=12,steps=5))

    # Tail sweeps behind the pelvis then turns upward into a hooked bony blade.
    parts.append(h.loft_mesh("Queue | fouet osseux",
        [(0,.64,1.40,.29,.26),(.015,1.02,1.34,.26,.22),
         (.07,1.40,1.29,.22,.19),(.15,1.78,1.42,.17,.15),
         (.25,2.08,1.68,.125,.11),(.34,2.27,1.98,.09,.075),
         (.39,2.20,2.23,.001,.001)],body_col,skin,sides=28,steps=7,roughness=.006))

    # Ribs and dorsal plates follow the anatomy and join the same voxel sculpture.
    for side in (-1,1):
        s=float(side)
        for k,y0 in enumerate((-.40,-.13,.15,.40)):
            rib=[(s*.50,y0-.12,1.99-k*.055,.045,.045),
                 (s*.62,y0-.04,1.82-k*.055,.066,.052),
                 (s*.64,y0+.10,1.62-k*.055,.061,.048),
                 (s*.51,y0+.20,1.43-k*.055,.022,.02)]
            parts.append(h.loft_mesh("Arc costal saillante",rib,body_col,cartilage,
                                     sides=12,steps=5))
    for i,(y,z) in enumerate(((-.46,2.08),(-.12,2.08),(.20,1.99),(.50,1.91),(.79,1.73))):
        direction=-1 if i%2==0 else 1
        plate=[(0,y,z,.12,.10),(direction*.045,y+.11,z+.18,.075,.062),
               (direction*.11,y+.23,z+.34,.001,.001)]
        parts.append(h.loft_mesh("Épine dorsale brisée",plate,body_col,cartilage,
                                 sides=16,steps=6))
    # A few scapular blades break the profile without turning the creature into a horned demon.
    for side, path in [
        (-1,[(-.48,-.40,1.83,.14,.12),(-.73,-.28,1.95,.10,.08),(-.98,-.10,2.11,.001,.001)]),
        (1,[(.48,-.43,1.85,.14,.12),(.75,-.30,1.98,.095,.075),(1.05,-.10,2.19,.001,.001)])
    ]:
        parts.append(h.loft_mesh("Lame scapulaire",path,body_col,skin,sides=16,steps=6))

    # Join and voxel-remesh the major forms into one continuous sculpt surface.
    bpy.ops.object.select_all(action='DESELECT')
    for ob in parts: ob.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.join()
    sculpt=bpy.context.object
    sculpt.name="LE VEILLEUR | sculpt quadrupède"
    remesh=sculpt.modifiers.new("Fusion des masses anatomiques",'REMESH')
    remesh.mode='VOXEL'
    remesh.voxel_size=.022
    remesh.use_smooth_shade=True
    bpy.ops.object.modifier_apply(modifier=remesh.name)
    smooth=sculpt.modifiers.new("Détente légère du clay",'SMOOTH')
    smooth.factor=.20
    smooth.iterations=2
    bpy.ops.object.modifier_apply(modifier=smooth.name)

    # The face is cut into the skull, not painted on as a mask.
    mouth=h.oval_cutter("Cutter | fente verticale",-.20,2.285,.148,.34,-1.56,-.82,detail_col)
    h.apply_boolean(sculpt,mouth,"Entaille profonde de la gueule")
    for x,z,rx,rz in ((-.465,2.69,.13,.12),(.08,2.62,.105,.14)):
        cutter=h.oval_cutter("Cutter | orbite",x,z,rx,rz,-1.48,-.77,detail_col)
        h.apply_boolean(sculpt,cutter,"Creusement de l'orbite")
    for p in sculpt.data.polygons: p.use_smooth=True
    sculpt.data.validate(verbose=False,clean_customdata=False)
    sculpt.data.update()
    h.add_uvs(sculpt)
    add_eye_and_maw_details(detail_col,tooth,void,eye,skin,cartilage)

    # Export/render object is one Blender mesh object with several authored materials.
    bpy.ops.object.select_all(action='DESELECT')
    sculpt.select_set(True)
    for ob in list(detail_col.objects):
        if ob.type=='MESH': ob.select_set(True)
    bpy.context.view_layer.objects.active=sculpt
    bpy.ops.object.join()
    creature=bpy.context.object
    creature.name="LE VEILLEUR | maillage complet"
    creature.data.name="Veilleur | quadrupède entaillé"
    creature.data.validate(verbose=False,clean_customdata=False)
    creature.data.update()

    camera=stage(studio_col)
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=28
    scene.cycles.use_denoising=True
    scene.render.resolution_x=1100
    scene.render.resolution_y=1100
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.filepath=str(PREVIEW_PATH)
    scene.use_nodes=True
    scene.node_tree.nodes.clear()
    layers=scene.node_tree.nodes.new('CompositorNodeRLayers')
    glare=scene.node_tree.nodes.new('CompositorNodeGlare')
    glare.glare_type='FOG_GLOW'
    glare.threshold=1.8
    glare.size=7
    comp=scene.node_tree.nodes.new('CompositorNodeComposite')
    scene.node_tree.links.new(layers.outputs['Image'],glare.inputs['Image'])
    scene.node_tree.links.new(glare.outputs['Image'],comp.inputs['Image'])
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_PATH))

    bpy.ops.render.render(write_still=True)
    hero_loc=camera.location.copy(); hero_rot=camera.rotation_euler.copy()
    hero_lens=camera.data.lens; hero_samples=scene.cycles.samples
    # Face close-up checks the actual boolean cavities and fang construction.
    camera.location=(-.05,-5.3,2.66)
    camera.rotation_euler=(Vector((-.20,-.95,2.37))-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.lens=72
    scene.render.resolution_x=850; scene.render.resolution_y=850; scene.cycles.samples=16
    scene.render.filepath=str(FACE_PATH)
    bpy.ops.render.render(write_still=True)
    # Rear inspection shows the hunch, tail and spine plates.
    camera.location=(-2.2,7.3,3.0)
    camera.rotation_euler=(Vector((0,.50,1.35))-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.lens=58; scene.render.filepath=str(BACK_PATH)
    bpy.ops.render.render(write_still=True)
    # Clay render isolates silhouette and anatomy from the skin maps.
    camera.location=hero_loc; camera.rotation_euler=hero_rot; camera.data.lens=hero_lens
    scene.cycles.samples=12
    scene.view_layers[0].material_override=review_clay
    scene.render.filepath=str(CLAY_PATH)
    bpy.ops.render.render(write_still=True)
    scene.view_layers[0].material_override=None
    scene.cycles.samples=hero_samples
    scene.render.filepath=str(PREVIEW_PATH)
    bpy.ops.object.select_all(action='DESELECT')
    creature.select_set(True); bpy.context.view_layer.objects.active=creature
    bpy.ops.export_scene.gltf(filepath=str(GLB_PATH),export_format='GLB',use_selection=True,
        export_apply=True,export_materials='EXPORT',export_cameras=False,export_lights=False,export_yup=True)
    print("\nGénéré:",BLEND_PATH,GLB_PATH,PREVIEW_PATH)
    print("OBJETS MESH EXPORTÉS: 1 | DIMENSIONS:",tuple(round(v,3) for v in creature.dimensions))
    print("POLYGONES:",len(creature.data.polygons),"| MATÉRIAUX:",len(creature.data.materials))


if __name__ == '__main__':
    main()
