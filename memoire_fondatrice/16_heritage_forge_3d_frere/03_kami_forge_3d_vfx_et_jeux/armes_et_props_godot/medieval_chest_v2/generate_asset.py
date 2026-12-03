"""Medieval chest V2 - semi-realistic hero prop. Blender 5.x, local only.
Run: blender --background --python-exit-code 1 --python generate_asset.py -- <iter_tag> [tex_res]
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import stage

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ITER = argv[0] if argv else "iter0"
TEX = int(argv[1]) if len(argv) > 1 else 2048
OUT_TEX = os.path.join(HERE, "textures")
OUT_REN = os.path.join(HERE, "renders")
os.makedirs(OUT_TEX, exist_ok=True)
os.makedirs(OUT_REN, exist_ok=True)

rng = random.Random(1337)

# ---------------- dimensions (meters, Z up, front = -Y) ----------------
W, D, H = 0.92, 0.56, 0.46      # body
T = 0.028                        # wall board thickness
RY, RZ = D / 2 + 0.012, 0.19     # lid ellipse radii (lid overhangs 12mm)
LT = 0.030                       # lid stave thickness
STRAP_X = 0.28
IRON_T = 0.006
PIVOT = Vector((0, D / 2 + IRON_T + 0.011, H))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
COL = bpy.data.collections.new("CHEST")
scene.collection.children.link(COL)

# ======================= mesh helpers =======================

def make_obj(name, verts, faces, mat=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    COL.objects.link(o)
    if mat:
        me.materials.append(mat)
    return o


def extrude(poly, d0, d1, mapf, nseg=1, name="part", mat=None, strip_caps=False):
    """poly: list of (u,v); extrusion coordinate w from d0..d1; mapf(u,v,w)->Vector."""
    n = len(poly)
    verts, faces = [], []
    for s in range(nseg + 1):
        w = d0 + (d1 - d0) * s / nseg
        for (u, v) in poly:
            verts.append(mapf(u, v, w))
    for s in range(nseg):
        a, b = s * n, (s + 1) * n
        for i in range(n):
            j = (i + 1) % n
            faces.append((a + i, a + j, b + j, b + i))
    last = nseg * n
    if strip_caps:  # poly = outer(m) + inner reversed(m)
        m = n // 2
        for i in range(m - 1):
            faces.append((i, i + 1, n - 2 - i, n - 1 - i))
            faces.append((last + n - 1 - i, last + n - 2 - i, last + i + 1, last + i))
    else:
        faces.append(tuple(reversed(range(n))))
        faces.append(tuple(last + i for i in range(n)))
    return make_obj(name, verts, faces, mat)


def apply_mods(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    old = o.data
    o.modifiers.clear()
    o.data = me
    bpy.data.meshes.remove(old)


def bevel(o, width, segs=2, angle=30):
    m = o.modifiers.new("Bevel", 'BEVEL')
    m.width = width
    m.segments = segs
    m.limit_method = 'ANGLE'
    m.angle_limit = math.radians(angle)
    m.profile = 0.6
    apply_mods(o)


def set_gpos(o, origin, L, Wd, Tn, seed_off=None):
    """Board-local grain coordinates: x along board, y across, z through thickness,
    shifted to a virtual pith location with slight tilt so rings form cathedrals."""
    if seed_off is None:
        seed_off = (rng.uniform(-5, 5), rng.uniform(-0.18, 0.18), rng.uniform(0.06, 0.30),
                    rng.uniform(-0.06, 0.06), rng.uniform(-0.05, 0.05))
    ox, oy, oz, sy, sz = seed_off
    me = o.data
    at = me.attributes.new("gpos", 'FLOAT_VECTOR', 'POINT')
    vals = []
    for v in me.vertices:
        d = v.co - origin
        u, w, t = d.dot(L), d.dot(Wd), d.dot(Tn)
        vals += [u + ox, w + oy + u * sy, t + oz + u * sz]
    at.data.foreach_set("vector", vals)


def warp(o, origin, L, Tn, length, bow, twist=0.0, Wd=None, width=1.0):
    for v in o.data.vertices:
        d = v.co - origin
        u = d.dot(L) / (length / 2)
        off = bow * (1 - u * u)
        if Wd is not None:
            off += twist * u * (d.dot(Wd) / (width / 2))
        v.co += Tn * off


def board(name, mat, origin, L, Wd, Tn, length, width, thick, nseg=8, bev=0.0035, bow=0.0008):
    """Box board centred at origin; outer face = +Tn*thick/2."""
    hw, ht = width / 2, thick / 2
    poly = [(-hw, -ht), (hw, -ht), (hw, ht), (-hw, ht)]
    mapf = lambda u, v, w: origin + Wd * u + Tn * v + L * w
    o = extrude(poly, -length / 2, length / 2, mapf, nseg, name, mat)
    bevel(o, bev, 2)
    set_gpos(o, origin, L, Wd, Tn)
    warp(o, origin, L, Tn, length, rng.uniform(-bow, bow), rng.uniform(-bow, bow) * 0.7, Wd, width)
    return o


def plate(name, mat, poly_xz, y0, y1, bev=0.0015):
    """Flat plate on front/back faces: poly in (x,z), thickness along Y."""
    o = extrude(poly_xz, y0, y1, lambda u, v, w: Vector((u, w, v)), 1, name, mat)
    bevel(o, bev, 2, 40)
    return o


def plate_side(name, mat, poly_yz, x0, x1, bev=0.0015):
    o = extrude(poly_yz, x0, x1, lambda u, v, w: Vector((w, u, v)), 1, name, mat)
    bevel(o, bev, 2, 40)
    return o


def cylinder_x(name, mat, cx, cy, cz, r, length, n=16, bev=0.0012):
    poly = [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    o = extrude(poly, cx - length / 2, cx + length / 2, lambda u, v, w: Vector((w, cy + u, cz + v)), 1, name, mat)
    bevel(o, bev, 2, 40)
    return o


# ---- rivets: single batched mesh of seated domes ----
RIVETS = {}

def add_rivet(group, p, n, r=0.0062, h=0.0038):
    RIVETS.setdefault(group, []).append((Vector(p), Vector(n).normalized(), r, h))


def build_rivets(group, mat):
    verts, faces = [], []
    seg, rings = 10, 4
    for (p, n, r, h) in RIVETS.get(group, []):
        rot = n.to_track_quat('Z', 'Y').to_matrix()
        base = len(verts)
        p0 = p - n * 0.0008          # seat slightly into plate: no floating
        for k in range(rings):
            a = (math.pi / 2) * k / rings
            rr, zz = r * math.cos(a), h * math.sin(a)
            for i in range(seg):
                t = 2 * math.pi * i / seg
                verts.append(p0 + rot @ Vector((rr * math.cos(t), rr * math.sin(t), zz)))
        verts.append(p0 + rot @ Vector((0, 0, h)))
        top = len(verts) - 1
        for k in range(rings - 1):
            for i in range(seg):
                j = (i + 1) % seg
                a, b = base + k * seg, base + (k + 1) * seg
                faces.append((a + i, a + j, b + j, b + i))
        last = base + (rings - 1) * seg
        for i in range(seg):
            faces.append((last + i, last + (i + 1) % seg, top))
        faces.append(tuple(base + seg - 1 - i for i in range(seg)))
    if not verts:
        return None
    me = bpy.data.meshes.new("Rivets_" + group)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    o = bpy.data.objects.new("Rivets_" + group, me)
    COL.objects.link(o)
    me.materials.append(mat)
    return o


# ======================= materials (procedural, multilayer) =======================

class G:
    def __init__(s, mat):
        s.nt = mat.node_tree
        s.nt.nodes.clear()
        s.x = 0

    def n(s, t, **props):
        nd = s.nt.nodes.new(t)
        nd.location = (s.x, 0); s.x += 60
        for k, v in props.items():
            setattr(nd, k, v)
        return nd

    def put(s, sock, val):
        if isinstance(val, bpy.types.NodeSocket):
            s.nt.links.new(val, sock)
        elif isinstance(val, (tuple, list)):
            dv = sock.default_value
            if len(dv) == 4 and len(val) == 3:
                val = tuple(val) + (1,)
            sock.default_value = val
        else:
            sock.default_value = val

    def math(s, op, a, b=0.0, c=None, clamp=False):
        nd = s.n('ShaderNodeMath', operation=op, use_clamp=clamp)
        s.put(nd.inputs[0], a); s.put(nd.inputs[1], b)
        if c is not None:
            s.put(nd.inputs[2], c)
        return nd.outputs[0]

    def vm(s, op, a, b=None):
        nd = s.n('ShaderNodeVectorMath', operation=op)
        s.put(nd.inputs[0], a)
        if b is not None:
            if op == 'SCALE':
                s.put(nd.inputs['Scale'], b)
            else:
                s.put(nd.inputs[1], b)
        return nd.outputs['Value'] if op in ('LENGTH', 'DOT_PRODUCT', 'DISTANCE') else nd.outputs['Vector']

    def noise(s, vec, scale=1.0, detail=4.0, rough=0.5, dist=0.0):
        nd = s.n('ShaderNodeTexNoise')
        s.put(nd.inputs['Vector'], vec)
        nd.inputs['Scale'].default_value = scale
        nd.inputs['Detail'].default_value = detail
        nd.inputs['Roughness'].default_value = rough
        nd.inputs['Distortion'].default_value = dist
        return nd.outputs['Fac']

    def voronoi(s, vec, scale=1.0):
        nd = s.n('ShaderNodeTexVoronoi')
        s.put(nd.inputs['Vector'], vec)
        nd.inputs['Scale'].default_value = scale
        return nd.outputs['Distance'], nd.outputs['Color']

    def mr(s, x, a, b, c=0.0, d=1.0, clamp=True):
        nd = s.n('ShaderNodeMapRange', clamp=clamp)
        s.put(nd.inputs['Value'], x)
        nd.inputs['From Min'].default_value = a
        nd.inputs['From Max'].default_value = b
        nd.inputs['To Min'].default_value = c
        nd.inputs['To Max'].default_value = d
        return nd.outputs['Result']

    def mix(s, fac, a, b, blend='MIX'):
        nd = s.n('ShaderNodeMix', data_type='RGBA', blend_type=blend)
        ins = {i.identifier: i for i in nd.inputs}
        s.put(ins['Factor_Float'], fac)
        s.put(ins['A_Color'], a)
        s.put(ins['B_Color'], b)
        return [o for o in nd.outputs if o.identifier == 'Result_Color'][0]

    def ramp(s, x, stops):
        nd = s.n('ShaderNodeValToRGB')
        s.put(nd.inputs['Fac'], x)
        els = nd.color_ramp.elements
        while len(els) < len(stops):
            els.new(0.5)
        for e, (pos, col) in zip(els, stops):
            e.position = pos
            e.color = tuple(col) + (1,)
        return nd.outputs['Color']

    def ao(s, dist):
        nd = s.n('ShaderNodeAmbientOcclusion', only_local=True, samples=16)
        nd.inputs['Distance'].default_value = dist
        return nd.outputs['AO']

    def edge(s, radius, lo=0.995, hi=0.80):
        bv = s.n('ShaderNodeBevel', samples=8)
        bv.inputs['Radius'].default_value = radius
        geo = s.n('ShaderNodeNewGeometry')
        d = s.vm('DOT_PRODUCT', bv.outputs['Normal'], geo.outputs['Normal'])
        return s.mr(d, lo, hi, 0, 1)

    def out(s, color, rough, metal, height, bump_strength, bump_dist):
        p = s.n('ShaderNodeBsdfPrincipled')
        s.put(p.inputs['Base Color'], color)
        s.put(p.inputs['Roughness'], rough)
        mv = s.n('ShaderNodeMath', operation='ADD', label='METAL', name='METAL')
        s.put(mv.inputs[0], metal); mv.inputs[1].default_value = 0.0
        s.nt.links.new(mv.outputs[0], p.inputs['Metallic'])
        b = s.n('ShaderNodeBump')
        b.inputs['Strength'].default_value = bump_strength
        b.inputs['Distance'].default_value = bump_dist
        s.put(b.inputs['Height'], height)
        s.nt.links.new(b.outputs['Normal'], p.inputs['Normal'])
        o = s.n('ShaderNodeOutputMaterial')
        s.nt.links.new(p.outputs[0], o.inputs[0])
        return p


def wood_material(name, tint=(1, 1, 1)):
    m = bpy.data.materials.new(name); m.use_nodes = True
    g = G(m)
    attr = g.n('ShaderNodeAttribute', attribute_name='gpos')
    gp = attr.outputs['Vector']
    # growth rings around a tilted virtual pith (axis = board length)
    r = g.vm('LENGTH', g.vm('MULTIPLY', gp, (0, 1, 1)))
    warpn = g.noise(g.vm('MULTIPLY', gp, (1.6, 7, 7)), 1.0, 5, 0.55)
    r2 = g.math('ADD', r, g.math('MULTIPLY', g.math('SUBTRACT', warpn, 0.5), 0.03))
    ring = g.math('MULTIPLY', g.math('SINE', g.math('MULTIPLY', r2, 2 * math.pi * 115)), 0.5)
    ring = g.math('ADD', ring, 0.5)
    late = g.mr(ring, 0.62, 1.0, 0, 1)
    fib = g.noise(g.vm('MULTIPLY', gp, (1.2, 240, 240)), 1.0, 3, 0.6)
    streak = g.noise(g.vm('MULTIPLY', gp, (0.35, 38, 38)), 1.0, 3, 0.5)
    broad = g.noise(g.vm('MULTIPLY', gp, (0.8, 2.5, 2.5)), 1.0, 2, 0.5)
    kd, kc = g.voronoi(g.vm('MULTIPLY', gp, (1.3, 9, 9)), 1.0)
    gate = g.mr(kc, 0.82, 0.86, 0, 1)
    knot = g.math('MULTIPLY', g.mr(kd, 0.02, 0.16, 1, 0), gate)
    ao = g.ao(0.07)
    edge = g.math('MULTIPLY', g.edge(0.004), g.mr(g.noise(gp, 30, 4), 0.38, 0.62, 0, 1))
    weather = g.noise(g.vm('MULTIPLY', gp, (0.5, 1.6, 1.6)), 1.0, 3)

    base = g.ramp(g.math('ADD', broad, g.math('MULTIPLY', g.math('SUBTRACT', streak, 0.5), 0.7)),
                  [(0.0, (0.040 * tint[0], 0.017 * tint[1], 0.006 * tint[2])),
                   (0.5, (0.110 * tint[0], 0.050 * tint[1], 0.019 * tint[2])),
                   (1.0, (0.200 * tint[0], 0.100 * tint[1], 0.040 * tint[2]))])
    c = g.mix(g.math('MULTIPLY', late, 0.7), base, (0.030, 0.012, 0.005))
    k = g.mr(fib, 0.3, 0.7, 0.72, 1.22)
    c = g.vm('SCALE', c, k)
    c = g.mix(g.mr(weather, 0.5, 0.78, 0, 0.30), c, (0.080, 0.060, 0.042))
    c = g.mix(g.math('MULTIPLY', knot, 0.9), c, (0.032, 0.016, 0.008))
    c = g.mix(g.math('MULTIPLY', edge, 0.6), c, (0.20, 0.145, 0.09))
    c = g.vm('SCALE', c, g.mr(ao, 0.2, 1.0, 0.12, 1.0))

    rough = g.math('ADD', 0.74, g.math('MULTIPLY', late, 0.08))
    rough = g.math('ADD', rough, g.math('MULTIPLY', g.math('SUBTRACT', fib, 0.5), 0.12))
    rough = g.math('SUBTRACT', rough, g.math('MULTIPLY', edge, 0.14))
    rough = g.math('ADD', rough, g.math('MULTIPLY', g.math('SUBTRACT', 1.0, ao), 0.12), clamp=True)

    h = g.math('ADD', g.math('MULTIPLY', late, 0.45), g.math('MULTIPLY', fib, 0.45))
    h = g.math('ADD', h, g.math('MULTIPLY', streak, 0.25))
    h = g.math('SUBTRACT', h, g.math('MULTIPLY', knot, 0.35))
    g.out(c, rough, 0.0, h, 0.30, 0.0015)
    return m


def metal_material(name, kind='iron'):
    m = bpy.data.materials.new(name); m.use_nodes = True
    g = G(m)
    p = g.n('ShaderNodeTexCoord').outputs['Object']
    broad = g.noise(p, 6, 3)
    fine = g.noise(p, 90, 8, 0.6)
    hd, _ = g.voronoi(p, 55)
    ao = g.ao(0.025)
    edge = g.math('MULTIPLY', g.edge(0.003, 0.995, 0.90), g.mr(g.noise(p, 45, 4), 0.35, 0.6, 0.3, 1))
    patch = g.mr(g.noise(p, 4, 4), 0.58, 0.72, 0, 0.6)
    cav = g.math('MULTIPLY', g.mr(ao, 0.97, 0.7, 0, 1), g.mr(g.noise(p, 18, 6), 0.42, 0.62, 0, 1))
    rust = g.math('ADD', cav, patch, clamp=True)
    if kind == 'iron':
        base = g.ramp(broad, [(0.2, (0.060, 0.057, 0.054)), (0.8, (0.120, 0.112, 0.104))])
        edgec, rustc = (0.42, 0.40, 0.37), g.ramp(fine, [(0.3, (0.075, 0.030, 0.012)), (0.75, (0.20, 0.090, 0.035))])
        rust_amt, r0 = 1.0, 0.58
    else:  # aged brass/bronze
        base = g.ramp(broad, [(0.2, (0.50, 0.33, 0.12)), (0.8, (0.72, 0.52, 0.24))])
        edgec, rustc = (0.85, 0.68, 0.38), g.ramp(fine, [(0.3, (0.035, 0.035, 0.022)), (0.75, (0.07, 0.075, 0.045))])
        rust_amt, r0 = 0.45, 0.48
    c = g.vm('SCALE', base, g.mr(fine, 0.3, 0.7, 0.85, 1.12))
    c = g.mix(g.math('MULTIPLY', edge, 0.85), c, edgec)
    rust = g.math('MULTIPLY', rust, rust_amt)
    c = g.mix(rust, c, rustc)
    c = g.vm('SCALE', c, g.mr(ao, 0.3, 1, 0.35, 1))
    metal = g.math('MULTIPLY', g.math('SUBTRACT', 1.0, rust, clamp=True), (0.55 if kind == 'iron' else 0.75))
    rough = g.math('ADD', r0, g.math('MULTIPLY', g.math('SUBTRACT', broad, 0.5), 0.25))
    rough = g.math('ADD', rough, g.math('MULTIPLY', fine, 0.08))
    rough = g.math('SUBTRACT', rough, g.math('MULTIPLY', edge, 0.22))
    rough = g.math('ADD', rough, g.math('MULTIPLY', rust, 0.42), clamp=True)
    h = g.math('ADD', g.math('MULTIPLY', hd, 0.35), g.math('MULTIPLY', fine, 0.3))
    h = g.math('ADD', h, g.math('MULTIPLY', rust, 0.35))
    g.out(c, rough, metal, h, 0.22, 0.0008)
    return m


M_WOOD = wood_material("M_Wood")
M_WOOD_END = wood_material("M_WoodEnd", (0.92, 0.95, 1.0))
M_IRON = metal_material("M_Iron", 'iron')
M_BRASS = metal_material("M_Brass", 'brass')

X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
body_parts, lid_parts = [], []

# ======================= BODY WOOD =======================
GAP = 0.0022
heights = [0.148, 0.162, 0.150]
s = sum(heights); heights = [h * H / s for h in heights]
for side, sgn in (("Front", -1), ("Back", 1)):
    z = 0.0
    for i, hb in enumerate(heights):
        hb_j = hb
        zc = z + hb_j / 2
        org = Vector((0, sgn * (D / 2 - T / 2), zc))
        body_parts.append(board(f"Board_{side}_{i}", M_WOOD, org, X, Z, Y * sgn, W, hb_j - GAP, T))
        z += hb_j
for side, sgn in (("Left", -1), ("Right", 1)):
    z = 0.0
    for i, hb in enumerate(heights):
        org = Vector((sgn * (W / 2 - T / 2), 0, z + hb / 2))
        body_parts.append(board(f"Board_{side}_{i}", M_WOOD, org, Y, Z, X * sgn, D - 2 * T - 0.001, hb - GAP, T))
        z += hb
# bottom boards
nb = 4
bw = (D - 2 * T) / nb
for i in range(nb):
    org = Vector((0, -D / 2 + T + bw * (i + 0.5), 0.012))
    body_parts.append(board(f"Board_Bottom_{i}", M_WOOD, org, X, Y, Z, W - 2 * T - 0.001, bw - GAP, 0.022, nseg=4))
# corner posts (inside)
for sx in (-1, 1):
    for sy in (-1, 1):
        org = Vector((sx * (W / 2 - T - 0.025), sy * (D / 2 - T - 0.025), H / 2 - 0.004))
        body_parts.append(board("Post", M_WOOD_END, org, Z, X, Y, H - 0.01, 0.05, 0.05, nseg=3, bow=0.0003))
# top rim on walls (inner ledge where lid seats)
# ======================= LID WOOD =======================

def ell(t, e=0.0):
    p = Vector((0, RY * math.cos(t), H + RZ * math.sin(t)))
    n = Vector((0, math.cos(t) / RY, math.sin(t) / RZ)).normalized()
    return p + n * e, n

NST = 7
ts = [math.pi * i / NST for i in range(NST + 1)]
# vary stave widths subtly
for i in range(1, NST):
    ts[i] += rng.uniform(-0.035, 0.035)
gap_a = 0.0012 / 0.24
LL = W + 0.012
for i in range(NST):
    ta, tb = ts[i] + (gap_a if i > 0 else 0), ts[i + 1] - (gap_a if i < NST - 1 else 0)
    m = 6
    outer = [ell(ta + (tb - ta) * k / (m - 1))[0] for k in range(m)]
    inner = [ell(ta + (tb - ta) * k / (m - 1), -LT)[0] for k in range(m)]
    poly = [(p.y, p.z) for p in outer] + [(p.y, p.z) for p in reversed(inner)]
    o = extrude(poly, -LL / 2, LL / 2, lambda u, v, w: Vector((w, u, v)), 8, f"Lid_Stave_{i}", M_WOOD, strip_caps=True)
    bevel(o, 0.0035, 2, 25)
    tm = (ta + tb) / 2
    pm, nm = ell(tm, -LT / 2)
    tan = Vector((0, -math.sin(tm) * RY, math.cos(tm) * RZ)).normalized()
    set_gpos(o, pm, X, tan, nm)
    warp(o, pm, X, nm, LL, rng.uniform(-0.0008, 0.0008))
    lid_parts.append(o)

# lid end caps (recessed between stave ends)
for sx in (-1, 1):
    pts = []
    for k in range(25):
        t = math.pi * k / 24
        p, _ = ell(t, -LT + 0.001)
        pts.append((p.y, p.z))
    x0, x1 = sx * (W / 2 - 0.036), sx * (W / 2 - 0.009)
    o = extrude(pts, min(x0, x1), max(x0, x1), lambda u, v, w: Vector((w, u, v)), 1, "Lid_EndCap", M_WOOD_END)
    bevel(o, 0.003, 2, 30)
    set_gpos(o, Vector((0, 0, H + 0.08)), Y, Z, X)
    lid_parts.append(o)

# ======================= IRONWORK =======================

def sweep_lid_strap(name, x0, width, t0=0.0, t1=math.pi, e0=0.0003, th=IRON_T, n=48):
    verts, faces = [], []
    for i in range(n + 1):
        t = t0 + (t1 - t0) * i / n
        pi_, nn = ell(t, e0)
        po, _ = ell(t, e0 + th)
        verts += [pi_ + X * (x0 - width / 2), pi_ + X * (x0 + width / 2), po + X * (x0 + width / 2), po + X * (x0 - width / 2)]
    for i in range(n):
        a, b = i * 4, (i + 1) * 4
        for k in range(4):
            faces.append((a + k, a + (k + 1) % 4, b + (k + 1) % 4, b + k))
    faces.append((0, 1, 2, 3)); L = n * 4
    faces.append((L + 3, L + 2, L + 1, L))
    o = make_obj(name, verts, faces, M_IRON)
    bevel(o, 0.0016, 2, 40)
    return o

for sx in (-1, 1):
    x0 = sx * STRAP_X
    lid_parts.append(sweep_lid_strap("Lid_Strap", x0, 0.05))
    for k in range(1, 12):
        t = math.pi * k / 12
        p, nn = ell(t, 0.0003 + IRON_T)
        add_rivet("lid", p + X * x0, nn)
# lid lower edge trim bands (front & back), thin, along X
for tside in (0.0, math.pi):
    t0, t1 = (0.0, 0.16) if tside == 0 else (math.pi - 0.16, math.pi)
    for (xa, xb) in ((-W / 2 - 0.004, -STRAP_X - 0.026), (-STRAP_X + 0.026, STRAP_X - 0.026), (STRAP_X + 0.026, W / 2 + 0.004)):
        if tside == math.pi and xa < 0 < xb:
            # split around hasp
            for (a, b) in ((xa, -0.03), (0.03, xb)):
                lid_parts.append(sweep_lid_strap("Lid_Band", (a + b) / 2, b - a, t0, t1, 0.0003, 0.004, 6))
            continue
        lid_parts.append(sweep_lid_strap("Lid_Band", (xa + xb) / 2, xb - xa, t0, t1, 0.0003, 0.004, 6))
        for xr in ((xa + 0.03), (xb - 0.03)):
            p, nn = ell((t0 + t1) / 2, 0.0043)
            add_rivet("lid", p + X * xr, nn, 0.005, 0.003)

# body straps front/back
for sgn in (-1, 1):
    y_in = sgn * D / 2
    for sx in (-1, 1):
        x0 = sx * STRAP_X
        y0, y1 = sorted((y_in, y_in + sgn * IRON_T))
        poly = [(x0 - 0.025, 0.004), (x0 + 0.025, 0.004), (x0 + 0.025, H - 0.004), (x0 - 0.025, H - 0.004)]
        body_parts.append(plate("Body_Strap", M_IRON, poly, y0, y1))
        zz = 0.035
        while zz < H - 0.02:
            add_rivet("body", (x0, y_in + sgn * IRON_T, zz), (0, sgn, 0))
            zz += 0.078
# corner brackets
CB = 0.088
for sx in (-1, 1):
    for sy in (-1, 1):
        for top in (False, True):
            z0 = H - 0.004 if top else 0.004
            dz = -1 if top else 1
            ex = sx * (W / 2 + IRON_T)   # wrap over side bracket thickness
            # front/back leaf in (x,z)
            pts = [(0, 0), (CB, 0), (CB, 0.032), (0.032, CB), (0, CB)]
            poly = [(ex - sx * u, z0 + dz * v) for (u, v) in pts]
            y_in = sy * D / 2
            y0, y1 = sorted((y_in, y_in + sy * IRON_T))
            body_parts.append(plate("Corner_Leaf", M_IRON, poly, y0, y1))
            # side leaf in (y,z)
            ey = sy * (D / 2 + IRON_T)
            poly2 = [(ey - sy * u, z0 + dz * v) for (u, v) in pts]
            xin = sx * W / 2
            x0, x1 = sorted((xin, xin + sx * IRON_T))
            body_parts.append(plate_side("Corner_Leaf", M_IRON, poly2, x0, x1))
            for (u, v) in ((0.022, 0.022), (0.066, 0.016), (0.016, 0.066)):
                add_rivet("body", (sx * (W / 2 - u + 0.004), y_in + sy * IRON_T, z0 + dz * v), (0, sy, 0), 0.0052, 0.0032)
                add_rivet("body", (sx * (W / 2 + IRON_T), sy * (D / 2 - u + 0.004), z0 + dz * v), (sx, 0, 0), 0.0052, 0.0032)

# hinges: body knuckles (2 outer) + lid knuckle (middle) per strap
for sx in (-1, 1):
    x0 = sx * STRAP_X
    for off in (-0.029, 0.029):
        body_parts.append(cylinder_x("Hinge_Knuckle", M_IRON, x0 + off, PIVOT.y, PIVOT.z, 0.0105, 0.024))
    lid_parts.append(cylinder_x("Hinge_Knuckle_Lid", M_IRON, x0, PIVOT.y, PIVOT.z, 0.0105, 0.032))
    body_parts.append(cylinder_x("Hinge_Pin", M_IRON, x0, PIVOT.y, PIVOT.z, 0.004, 0.088, 8, 0.0006))

# lock plate (aged brass, focal point) with keyhole recess
LZ1, LZ0 = H - 0.012, H - 0.188
lp = [(-0.074, LZ1), (0.074, LZ1), (0.074, LZ0 + 0.055), (0.036, LZ0 + 0.014), (0, LZ0), (-0.036, LZ0 + 0.014), (-0.074, LZ0 + 0.055)]
lock = plate("Lock_Plate", M_BRASS, lp, -D / 2 - 0.008, -D / 2, 0.002)
# inner raised boss
boss_poly = [(0.026 * math.cos(2 * math.pi * i / 20), H - 0.120 + 0.03 * math.sin(2 * math.pi * i / 20)) for i in range(20)]
boss = plate("Lock_Boss", M_BRASS, boss_poly, -D / 2 - 0.0115, -D / 2 - 0.0075, 0.0018)
kz = H - 0.112
kp = [(0.0075 * math.cos(math.radians(a)), kz + 0.0075 * math.sin(math.radians(a))) for a in range(-65, 246, 15)]
kp += [(-0.0055, kz - 0.026), (0.0055, kz - 0.026)]
cutter = extrude(kp, -D / 2 - 0.02, -D / 2 - 0.0035, lambda u, v, w: Vector((u, w, v)), 1, "KeyCut", M_BRASS)
for tgt in (boss, lock):
    bm_ = tgt.modifiers.new("Bool", 'BOOLEAN'); bm_.operation = 'DIFFERENCE'; bm_.object = cutter; bm_.solver = 'EXACT'
    apply_mods(tgt)
bpy.data.objects.remove(cutter)
body_parts += [lock, boss]
for (xr, zr) in ((-0.06, LZ1 - 0.014), (0.06, LZ1 - 0.014), (-0.058, LZ0 + 0.05), (0.058, LZ0 + 0.05), (0, LZ0 + 0.012)):
    add_rivet("body", (xr, -D / 2 - 0.008, zr), (0, -1, 0), 0.0058, 0.0036)
# staple (loop the hasp drops over)
st = bpy.data.curves.new("Staple", 'CURVE'); st.dimensions = '3D'
sp = st.splines.new('BEZIER'); sp.bezier_points.add(2)
for bp, co in zip(sp.bezier_points, [(0, -D / 2 - 0.008, H - 0.034), (0, -D / 2 - 0.030, H - 0.044), (0, -D / 2 - 0.008, H - 0.056)]):
    bp.co = co; bp.handle_left_type = bp.handle_right_type = 'AUTO'
st.bevel_depth = 0.0032; st.bevel_resolution = 2; st.resolution_u = 6
so = bpy.data.objects.new("Lock_Staple", st); COL.objects.link(so)
me = bpy.data.meshes.new_from_object(so.evaluated_get(bpy.context.evaluated_depsgraph_get()))
bpy.data.objects.remove(so)
so = bpy.data.objects.new("Lock_Staple", me); COL.objects.link(so); me.materials.clear(); me.materials.append(M_IRON)
body_parts.append(so)

# hasp on lid
HY0, HY1 = -D / 2 - 0.0165, -D / 2 - 0.009
hp = [(-0.024, H + 0.016), (0.024, H + 0.016), (0.024, H - 0.060), (0.014, H - 0.074), (0, H - 0.080), (-0.014, H - 0.074), (-0.024, H - 0.060)]
hasp = plate("Hasp", M_IRON, hp, HY0, HY1, 0.0015)
slot = extrude([(-0.0045, H - 0.030), (0.0045, H - 0.030), (0.0045, H - 0.060), (-0.0045, H - 0.060)], HY0 - 0.01, HY1 + 0.01,
               lambda u, v, w: Vector((u, w, v)), 1, "SlotCut", M_IRON)
bm_ = hasp.modifiers.new("Bool", 'BOOLEAN'); bm_.operation = 'DIFFERENCE'; bm_.object = slot; bm_.solver = 'EXACT'
apply_mods(hasp); bpy.data.objects.remove(slot)
lid_parts.append(hasp)
lid_parts.append(cylinder_x("Hasp_Knuckle", M_IRON, 0, HY0 + 0.001, H + 0.016, 0.0065, 0.05))
add_rivet("lid", (0, HY0, H - 0.008), (0, -1, 0), 0.005, 0.003)

# side handles
for sx in (-1, 1):
    xo = sx * (W / 2)
    x0, x1 = sorted((xo, xo + sx * IRON_T))
    hp2 = [(-0.075, H - 0.165), (0.075, H - 0.165), (0.075, H - 0.085), (0.04, H - 0.072), (-0.04, H - 0.072), (-0.075, H - 0.085)]
    body_parts.append(plate_side("Handle_Plate", M_IRON, hp2, x0, x1))
    for (yy, zz) in ((-0.06, H - 0.15), (0.06, H - 0.15), (-0.06, H - 0.095), (0.06, H - 0.095)):
        add_rivet("body", (xo + sx * IRON_T, yy, zz), (sx, 0, 0), 0.0052, 0.0032)
    # eye loops (curve) + hanging ring handle
    cu = bpy.data.curves.new("Handle", 'CURVE'); cu.dimensions = '3D'
    xh = xo + sx * (IRON_T + 0.016)
    for (ya, yb) in ((-0.042, -0.042), (0.042, 0.042)):
        spl = cu.splines.new('BEZIER'); spl.bezier_points.add(2)
        for bp, co in zip(spl.bezier_points, [(xo + sx * IRON_T * 0.4, ya, H - 0.108), (xh + sx * 0.006, ya, H - 0.120), (xo + sx * IRON_T * 0.4, ya, H - 0.132)]):
            bp.co = co; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    spl = cu.splines.new('BEZIER'); spl.bezier_points.add(3)
    for bp, co in zip(spl.bezier_points, [(xh, -0.042, H - 0.122), (xh + sx * 0.004, -0.050, H - 0.185), (xh + sx * 0.004, 0.050, H - 0.185), (xh, 0.042, H - 0.122)]):
        bp.co = co; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    cu.bevel_depth = 0.0055; cu.bevel_resolution = 2; cu.resolution_u = 8
    ho = bpy.data.objects.new("Handle", cu); COL.objects.link(ho)
    me = bpy.data.meshes.new_from_object(ho.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(ho)
    ho = bpy.data.objects.new("Handle", me); COL.objects.link(ho); me.materials.clear(); me.materials.append(M_IRON)
    body_parts.append(ho)

r = build_rivets("body", M_IRON);  body_parts.append(r)
r = build_rivets("lid", M_IRON);   lid_parts.append(r)

# ======================= join, shading, UV =======================

def join(parts, name):
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = o.data.name = name
    for poly in o.data.polygons:
        poly.use_smooth = True
    o.data.set_sharp_from_angle(angle=math.radians(40))
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.003, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    return o

body = join(body_parts, "Chest_Body")
lid = join(lid_parts, "Chest_Lid")
# lid pivot on hinge axis
lid.data.transform(Matrix.Translation(-PIVOT))
lid.location = PIVOT
lid.parent = body

# ======================= bake =======================
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.render.bake.margin = 16


def bake_object(o, tag):
    imgs = {}
    for key, cs in (("basecolor", 'sRGB'), ("roughness", 'Non-Color'), ("metallic", 'Non-Color'), ("normal", 'Non-Color')):
        im = bpy.data.images.new(f"{tag}_{key}", TEX, TEX, alpha=False, float_buffer=False)
        im.colorspace_settings.name = cs
        imgs[key] = im
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    mats = [s.material for s in o.material_slots]

    def target(im):
        for m in mats:
            nt = m.node_tree
            n = nt.nodes.get("BAKE_T") or nt.nodes.new('ShaderNodeTexImage')
            n.name = "BAKE_T"; n.image = im
            nt.nodes.active = n

    target(imgs["basecolor"]); scene.cycles.samples = 24
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, use_clear=True)
    target(imgs["roughness"]); scene.cycles.samples = 12
    bpy.ops.object.bake(type='ROUGHNESS', use_clear=True)
    target(imgs["normal"]); scene.cycles.samples = 4
    bpy.ops.object.bake(type='NORMAL', normal_space='TANGENT', use_clear=True)
    links = []
    for m in mats:
        nt = m.node_tree
        p = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
        links.append(nt.links.new(nt.nodes["METAL"].outputs[0], p.inputs['Emission Color']))
        p.inputs['Emission Strength'].default_value = 1.0
    target(imgs["metallic"]); scene.cycles.samples = 4
    bpy.ops.object.bake(type='EMIT', use_clear=True)
    for m, l in zip(mats, links):
        m.node_tree.links.remove(l)
    for k, im in imgs.items():
        im.filepath_raw = os.path.join(OUT_TEX, f"{tag}_{k}.png")
        im.file_format = 'PNG'
        im.save()
    # export material from baked images
    fm = bpy.data.materials.new(f"M_{tag}")
    fm.use_nodes = True
    nt = fm.node_tree
    p = nt.nodes["Principled BSDF"]
    def tex(im, sock=None):
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = im
        if sock is not None:
            nt.links.new(n.outputs['Color'], sock)
        return n
    tex(imgs["basecolor"], p.inputs['Base Color'])
    tex(imgs["roughness"], p.inputs['Roughness'])
    tex(imgs["metallic"], p.inputs['Metallic'])
    nm = nt.nodes.new('ShaderNodeNormalMap')
    tex(imgs["normal"], nm.inputs['Color'])
    nt.links.new(nm.outputs['Normal'], p.inputs['Normal'])
    o.data.materials.clear()
    o.data.materials.append(fm)
    for poly in o.data.polygons:
        poly.material_index = 0
    return imgs

bake_object(body, "Chest_Body")
bake_object(lid, "Chest_Lid")

# ======================= stats, save, export =======================

def tris(o):
    o.data.calc_loop_triangles()
    return len(o.data.loop_triangles)

stats = {o.name: tris(o) for o in (body, lid)}
print("TRIS", stats, "TOTAL", sum(stats.values()))
bpy.ops.object.select_all(action='DESELECT')
body.select_set(True); lid.select_set(True)
glb = os.path.join(HERE, "medieval_chest_v2.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', use_selection=True, export_yup=True, export_apply=True)
print("EXPORTED", glb, os.path.getsize(glb))

# ======================= renders =======================
cam = stage.setup_stage(scene, samples=64)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "medieval_chest_v2.blend"))
for v in ("front34", "rear34", "lock", "side"):
    stage.render_view(scene, cam, v, os.path.join(OUT_REN, f"{ITER}_{v}.png"))
bpy.context.view_layer.material_override = stage.clay_material()
for v in ("front34", "rear34"):
    stage.render_view(scene, cam, v, os.path.join(OUT_REN, f"{ITER}_clay_{v}.png"))
bpy.context.view_layer.material_override = None
# open-lid pose test
lid.rotation_euler.x = math.radians(-100)
stage.render_view(scene, cam, "front34", os.path.join(OUT_REN, f"{ITER}_open.png"))
print("DONE")






