import json,math
from PIL import Image,ImageDraw,ImageFilter
src=Image.open('/tmp/claude-0/gentube/pantin-01.jpg').convert('RGB')
W,H=src.size
# 1. fond blanc -> transparent (clair et peu saturé), bord adouci
px=src.load(); a=Image.new('L',(W,H),0); pa=a.load()
for y in range(H):
    for x in range(W):
        r,g,b=px[x,y]; mx=max(r,g,b); mn=min(r,g,b)
        fond = mn>200 and (mx-mn)<38
        pa[x,y]=0 if fond else 255
a=a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
rgba=src.copy(); rgba.putalpha(a)
J={'cou':(660,298),'bassin':(660,525),'epauleG':(588,332),'coudeG':(522,392),'mainG':(446,452),
   'epauleD':(733,332),'coudeD':(800,392),'mainD':(878,447),
   'hancheG':(615,528),'genouG':(603,603),'piedG':(588,738),'hancheD':(707,528),'genouD':(718,603),'piedD':(748,733)}
def capsule(p,q,w):
    m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m);d.line([p,q],fill=255,width=w)
    for c in (p,q): d.ellipse([c[0]-w/2,c[1]-w/2,c[0]+w/2,c[1]+w/2],fill=255)
    return m
def poly(pts):
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(pts,fill=255);return m
P={
 'tete':   (poly([(440,10),(840,10),(840,302),(700,302),(660,312),(620,302),(440,302)]),'cou','cou'),
 'torse':  (poly([(578,300),(742,300),(768,345),(762,420),(760,500),(748,568),(572,568),(560,500),(530,545),(520,470),(545,440),(556,345)]),'bassin','cou'),
 'brasG':  (capsule(J['epauleG'],J['coudeG'],62),'epauleG','coudeG'),
 'avbrasG':(capsule(J['coudeG'],J['mainG'],58),'coudeG','mainG'),
 'brasD':  (capsule(J['epauleD'],J['coudeD'],62),'epauleD','coudeD'),
 'avbrasD':(capsule(J['coudeD'],J['mainD'],58),'coudeD','mainD'),
 'jambeG': (capsule(J['hancheG'],J['genouG'],66),'hancheG','genouG'),
 'tibiaG': (capsule(J['genouG'],J['piedG'],86),'genouG','piedG'),
 'jambeD': (capsule(J['hancheD'],J['genouD'],66),'hancheD','genouD'),
 'tibiaD': (capsule(J['genouD'],J['piedD'],86),'genouD','piedD'),
}
out={}
for k,(m,piv,bout) in P.items():
    al=Image.composite(a,Image.new('L',(W,H),0),m)
    piece=src.copy(); piece.putalpha(al); bb=al.getbbox(); piece=piece.crop(bb)
    piece.save(f'{k}.png')
    p=J[piv]; q=J[bout]
    ang=math.degrees(math.atan2(q[0]-p[0],q[1]-p[1])) if k!='tete' else 180.0
    out[k]={'x':bb[0],'y':bb[1],'w':bb[2]-bb[0],'h':bb[3]-bb[1],'pivot':p,'angle':round(ang,1)}
json.dump({'articulations':J,'pieces':out},open('pieces.json','w'),indent=1)
rgba.save('pantin-detoure.png'); print(json.dumps(out)[:400])
