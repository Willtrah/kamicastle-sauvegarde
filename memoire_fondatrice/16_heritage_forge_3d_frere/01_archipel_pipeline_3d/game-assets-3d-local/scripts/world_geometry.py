"""Deterministic geometry helpers. Standard library only, metres, Z-up."""
import math
import random


def smooth(t):
    t = min(1., max(0., t))
    return t*t*(3-2*t)


def lattice(x, y, seed):
    n = (x*374761393 + y*668265263 + seed*1274126177) & 0xffffffff
    n = ((n ^ (n >> 13))*1274126177) & 0xffffffff
    return ((n ^ (n >> 16))/0xffffffff)*2-1


def noise(x, y, seed):
    i, j = math.floor(x), math.floor(y)
    u, v = smooth(x-i), smooth(y-j)
    a = lattice(i,j,seed)*(1-u)+lattice(i+1,j,seed)*u
    b = lattice(i,j+1,seed)*(1-u)+lattice(i+1,j+1,seed)*u
    return a*(1-v)+b*v


def height(x, y, size, seed):
    """Arena mask and ridged relief. Not hydraulic erosion."""
    r = math.hypot(x, y)/size
    edge = smooth((r-.17)/.23)
    broad = noise(x/45,y/45,seed)
    ridge = (1-abs(noise(x/24,y/24,seed+7)))**3
    detail = noise(x/7,y/7,seed+13)
    return size*(.002*broad + edge*(.023*broad+.020*ridge+.003*detail))


def terrain(size, resolution, seed):
    if not (32 <= size <= 1000 and 8 <= resolution <= 256):
        raise ValueError('size 32..1000, resolution 8..256 required')
    n=resolution+1
    verts=[]
    for j in range(n):
        y = size*(j/resolution-.5)
        for i in range(n):
            x=size*(i/resolution-.5)
            verts.append((x,y,height(x,y,size,seed)))
    faces=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i)
           for j in range(resolution) for i in range(resolution)]
    return verts,faces


def mesa(radius, tall, seed, kind='mesa', sides=24):
    """Closed layered irregular mesh, material index per face. No primitives."""
    if radius<=0 or tall<=0 or sides<8: raise ValueError('invalid dimensions')
    profiles={
      'mesa':[(0,1.12),(.08,1.04),(.18,.84),(.37,.79),(.40,.86),(.52,.81),(.74,.67),(.79,.76),(.94,.69),(1,.57)],
      'spire':[(0,1.12),(.11,.87),(.28,.65),(.49,.54),(.54,.62),(.72,.40),(.91,.25),(1,.12)],
      'slab':[(0,1),(.12,1.08),(.30,.87),(.57,.74),(.63,.86),(.86,.64),(1,.49)],
      'boulder':[(0,.62),(.16,.91),(.39,1),(.66,.83),(.88,.52),(1,.20)]}
    profile=profiles[kind]; rng=random.Random(seed)
    phase=rng.uniform(0,math.tau); lean=rng.uniform(-.22,.22)
    eccentric=rng.uniform(.65,1.0); verts=[]; faces=[]; bands=[]
    shape=[1+.14*math.sin(3*i*math.tau/sides+phase)+.08*math.cos(5*i*math.tau/sides-phase)+rng.uniform(-.06,.06) for i in range(sides)]
    for j,(z,r) in enumerate(profile):
        for i in range(sides):
            a=i*math.tau/sides
            rad=radius*r*shape[i]*(1+.035*math.sin(a*7+j*.9))
            zz=tall*(z+.012*math.sin(2*a+phase)*math.sin(math.pi*z))
            verts.append((rad*math.cos(a)+radius*lean*z,rad*math.sin(a)*eccentric,zz))
    for j in range(len(profile)-1):
        for i in range(sides):
            k=(i+1)%sides
            faces.append((j*sides+i,j*sides+k,(j+1)*sides+k,(j+1)*sides+i))
            bands.append(2 if j in (3,6) else (1 if j%3==0 else 0))
    # Triangulated caps with consistent winding, robust for irregular outlines.
    bottom=len(verts); verts.append((0,0,0)); top=len(verts); verts.append((radius*lean,0,tall))
    offset=(len(profile)-1)*sides
    for i in range(sides):
        k=(i+1)%sides
        faces.extend([(bottom,k,i),(top,offset+i,offset+k)]); bands.extend([2,1])
    return verts,faces,bands


def landmarks(size, seed):
    """Authored asymmetric anchors, deliberately outside central arena."""
    rng=random.Random(seed)
    anchors=[(-.34,.23,.087,.25,'mesa'),(-.22,.36,.065,.17,'mesa'),(.32,.23,.073,.29,'spire'),(.39,.05,.058,.17,'spire'),(.18,-.34,.083,.15,'mesa'),(-.37,-.24,.07,.11,'slab'),(.37,-.30,.046,.09,'slab'),(-.02,.41,.043,.15,'spire')]
    return [{'x':x*size,'y':y*size,'radius':r*size,'height':h*size,'kind':k,'seed':rng.randrange(2**30),'rotation':rng.uniform(0,math.tau)} for x,y,r,h,k in anchors]
