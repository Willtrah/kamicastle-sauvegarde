"""Planches de direction, pas du code produit. Pillow 12.0.0, polices locales.
Toutes les coordonnées de mise en page sont en pixels CSS ; suréchantillonnage ×2.
Les champs de la fiche sont des fixtures, jamais un catalogue réel.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math, json, argparse

ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'maquettes/assets'
OUT=ROOT/'planches'
OUT.mkdir(exist_ok=True)
S=2
FONTS={'title':'bricolage.ttf','text':'atkinson.ttf','bold':'atkinson-bold.ttf'}
INK='#17243a'; PAPER='#f5f7fb'; RED='#b8234b'; LIGHT='#f4f6fb'; MUTED='#bfd0e6'

def font(size,kind='text'):
    return ImageFont.truetype(str(ASSETS/FONTS[kind]),int(size*S))

class Board:
    def __init__(self,w,h,bg=None,light=False):
        self.w,self.h=w,h; self.light=light
        self.im=Image.new('RGBA',(w*S,h*S),PAPER if light else '#0d1d39')
        if bg:
            photo=Image.open(bg).convert('RGBA'); iw,ih=photo.size
            scale=max(w*S/iw,h*S/ih); nw,nh=round(iw*scale),round(ih*scale)
            photo=photo.resize((nw,nh),Image.Resampling.LANCZOS)
            cx=.50 if w>700 else .66
            left=max(0,min(nw-w*S,int((nw-w*S)*cx)))
            self.im.alpha_composite(photo.crop((left,(nh-h*S)//2,left+w*S,(nh-h*S)//2+h*S)))
        self.d=ImageDraw.Draw(self.im);self.boxes=[]
    def rect(self,box,fill,outline=None,width=1,r=0):
        b=tuple(round(x*S) for x in box)
        if r:self.d.rounded_rectangle(b,r*S,fill=fill,outline=outline,width=max(1,int(width*S)))
        else:self.d.rectangle(b,fill=fill,outline=outline,width=max(1,int(width*S)))
    def line(self,xy,fill,width=1):
        self.d.line([(round(x*S),round(y*S)) for x,y in xy],fill=fill,width=max(1,int(width*S)),joint='curve')
    def ellipse(self,box,fill=None,outline=None,width=1):self.d.ellipse(tuple(round(x*S) for x in box),fill,outline,max(1,int(width*S)))
    def polygon(self,xy,fill,outline=None,width=1):self.d.polygon([(round(x*S),round(y*S)) for x,y in xy],fill,outline,width=int(width*S))
    def text(self,xy,txt,size=16,fill=None,kind='text',maxw=None,lh=None):
        x,y=xy; fill=fill or (INK if self.light else LIGHT);f=font(size,kind);lh=lh or size*1.45
        lines=[]
        for para in str(txt).split('\n'):
            if maxw:
                cur=''
                for word in para.split(' '):
                    s=(cur+' '+word).strip()
                    if f.getlength(s)>maxw*S and cur:lines.append(cur);cur=word
                    else:cur=s
                lines.append(cur)
            else:lines.append(para)
        for i,line in enumerate(lines):
            tx=x
            for k,part in enumerate(line.split('≥')):
                if k:
                    self.line([(tx,y+i*lh+size*.12),(tx+size*.52,y+i*lh+size*.37),(tx,y+i*lh+size*.62)],fill,1)
                    self.line([(tx,y+i*lh+size*.78),(tx+size*.53,y+i*lh+size*.78)],fill,1);tx+=size*.72
                self.d.text((round(tx*S),round((y+i*lh)*S)),part,font=f,fill=fill,anchor='lt');tx+=f.getlength(part)/S
        if lines:self.boxes.append([x,y,x+max(f.getlength(l)/S for l in lines),y+lh*len(lines)])
        return y+len(lines)*lh
    def button(self,box,label,primary=False,size=16,selected=False,center=True):
        x,y,x2,y2=box
        fill=RED if primary else ('#e8eff9' if selected else ('#f5f7fb' if self.light else '#112944'))
        color=LIGHT if primary else (INK if selected or self.light else LIGHT)
        self.rect((x+2,y+3,x2+2,y2+3),'#283a55' if not self.light else '#a7b5c7')
        self.rect(box,fill,'#cf8396' if primary else ('#8ca3be' if self.light else '#5d7699'),r=2)
        tx=x+(x2-x-font(size,'bold').getlength(label)/S)/2 if center else x+15
        self.text((tx,y+(y2-y-size)/2-1),label,size,color,'bold')
    def icon(self,name,cx,cy,color=None,scale=1):
        c=color or (INK if self.light else LIGHT)
        def line(p,w=1.5):self.line([(cx+(x-12)*scale,cy+(y-12)*scale) for x,y in p],c,w*scale)
        def el(b):self.ellipse([cx+(b[0]-12)*scale,cy+(b[1]-12)*scale,cx+(b[2]-12)*scale,cy+(b[3]-12)*scale],None,c,1.5*scale)
        if name=='home':el((6,6,18,18));line([(2,18),(22,18)]);line([(12,1),(12,4)]);line([(3,5),(5,7)]);line([(21,5),(19,7)])
        elif name=='offres':line([(7,3),(21,3),(21,18)]);line([(3,7),(17,7),(17,21),(3,21),(3,7)])
        elif name=='profil':el((8,2,16,10));line([(4,22),(4,18),(7,14),(17,14),(20,18),(20,22)])
        elif name=='mail':line([(2,5),(22,5),(22,20),(2,20),(2,5),(12,13),(22,5)])
        elif name=='atelier':el((3,3,21,21));el((7,7,9,9));el((13,6,15,8));el((17,11,19,13))
        elif name=='salary':line([(2,5),(22,5),(22,19),(2,19),(2,5)]);el((9,9,15,15))
        elif name=='star':
            pts=[]
            for i in range(10):a=-math.pi/2+i*math.pi/5;r=6 if i%2==0 else 2.7;pts.append((17+math.cos(a)*r,7+math.sin(a)*r))
            line(pts+[pts[0]]);line([(1,20),(9,12)]);line([(6,23),(12,17)])
        elif name=='planet':el((5,5,19,19));line([(2,17),(5,10),(17,4),(22,6),(19,13),(7,20),(2,17)])
        elif name=='ice':line([(12,1),(12,23)]);line([(2,6),(22,18)]);line([(2,18),(22,6)]);line([(8,3),(12,7),(16,3)]);line([(8,21),(12,17),(16,21)])
        elif name=='flower':
            for i in range(5):a=i*math.tau/5;xx=cx+7*math.sin(a)*scale;yy=cy+7*math.cos(a)*scale;self.ellipse((xx-3*scale,yy-5*scale,xx+3*scale,yy+5*scale),c)
        elif name=='desk':line([(3,2),(21,2),(21,18),(3,18),(3,2)]);line([(12,2),(12,18)]);line([(3,10),(21,10)]);line([(7,22),(17,22)])
        elif name=='pause':line([(8,3),(8,21)],3);line([(16,3),(16,21)],3)
        elif name=='key':el((3,3,12,12));line([(11,11),(22,22)]);line([(15,15),(19,11)]);line([(18,18),(22,14)])
        elif name=='plus':line([(3,12),(21,12)]);line([(12,3),(12,21)])
    def save(self,name,quality=94):
        self.im.convert('RGB').save(OUT/name,quality=quality,subsampling=0)
        reduced=self.im.convert('RGB')
        if self.w>700:reduced=reduced.resize((self.w,self.h),Image.Resampling.LANCZOS)
        reduced.save(OUT/Path(name).with_suffix('.webp'),quality=92)
        return OUT/name

def rails(b,active='home',mobile=False):
    if mobile:
        b.rect((0,b.h-76,b.w,b.h),'#0c1c34');b.line([(0,b.h-76),(b.w,b.h-76)],'#7e9bc3')
        for name,label,cx in [('home','Aujourd’hui',43),('offres','Offres',119),('plus','',195),('atelier','Atelier',270),('profil','Profil',347)]:
            if name==active:b.rect((cx-34,b.h-69,cx+34,b.h-5),'#243d5b');b.rect((cx-22,b.h-4,cx+22,b.h-2),'#e45c81')
            if name=='plus':b.ellipse((cx-22,b.h-62,cx+22,b.h-18),RED)
            b.icon(name,cx,b.h-47,LIGHT,.9)
            if label:b.text((cx-font(12).getlength(label)/S/2,b.h-26),label,12,LIGHT)
        return
    fill='#e8edf4' if b.light else '#0c1b33';c=INK if b.light else LIGHT
    b.rect((0,0,184,b.h),fill);b.line([(184,0),(184,b.h)],'#65809f',.5)
    b.text((25,39),'Kami',45,c,'title');b.ellipse((124,40,130,46),'#dab671')
    b.text((25,94),'Veille emploi',14,'#53657e' if b.light else MUTED)
    y=155
    for name,label in [('home','Aujourd’hui'),('offres','Offres'),('salary','Salaires'),('atelier','Atelier'),('mail','Contacts'),('profil','Profil')]:
        if name==active:b.rect((18,y-5,165,y+43),'#1c3554' if b.light else '#eaf1fa');b.rect((19,y-5,22,y+43),RED)
        co=LIGHT if name==active and b.light else (INK if name==active else c)
        b.icon(name,39,y+18,co,.88);b.text((61,y+9),label,16,co,'bold' if name==active else 'text');y+=57
    b.rect((18,y+12,165,y+65),None,'#8198b5');b.ellipse((30,y+22,61,y+53),RED);b.icon('plus',45,y+37,LIGHT,.7);b.text((73,y+28),'Ajouter',16,c)
    b.line([(25,b.h-124),(158,b.h-124)],'#607693',.5)
    for j,(label,col) in enumerate([('Cut-out 2D','#d1ac69'),('Layout posing','#8faee2'),('Vidéo mapping','#b3a0d8')]):
        yy=b.h-102+j*28;b.ellipse((27,yy+4,33,yy+10),col);b.text((43,yy),label,13,c)

def top(b,mobile=False):
    if mobile:
        y=36;b.text((16,27),'Kami',21,None,'title')
        for j,n in enumerate(['star','planet','ice','flower','desk','pause','key']):
            x=96+j*42
            if j==0:b.rect((x-20,14,x+20,58),'#e8eff8',r=2)
            b.icon(n,x,y,INK if j==0 else LIGHT,.88)
        b.line([(16,71),(374,71)],'#7d96b277',.5);return
    
    if b.light:b.rect((901,18,1406,73),'#e9eef5')
    b.text((228,30),'Kami',28,None,'title');b.line([(228,87),(1398,87)],'#8b9db54c')
    for j,n in enumerate(['star','planet','ice','flower','desk']):
        x=935+j*49
        if j==0:b.rect((x-21,23,x+21,66),'#233b57' if b.light else '#e8eff8',r=2)
        b.icon(n,x,44,LIGHT if b.light and j==0 else (INK if j==0 else None))
    b.text((1194,34),'Ambiance',16);b.button((1289,23,1398,67),'Ma chambre',size=14)

def astrolabe(b,x,y,w=470):
    sc=w/470;c=INK if b.light else LIGHT
    for j,(lab,ww) in enumerate([('Astrolabe 3D',145),('Planète orbitale',146),('Hologramme du Nexus',170)]):
        xx=x+[0,151,303][j]*sc;b.button((xx,y,xx+ww*sc,y+43),lab,selected=j==0,size=12*sc)
    cx=x+w/2;cy=y+157
    b.ellipse((cx-174*sc,cy-66*sc,cx+174*sc,cy+66*sc),'#11263e','#8ba9cc',1)
    for rx,ry,angle,col in [(169,61,-20,'#adc6e6'),(122,83,31,'#91a7c7'),(49,101,22,'#d0b578')]:
        a=math.radians(angle);pts=[]
        for i in range(181):
            t=i*math.tau/180;xx=rx*math.cos(t);yy=ry*math.sin(t)
            pts.append((cx+(xx*math.cos(a)-yy*math.sin(a))*sc,cy+(xx*math.sin(a)+yy*math.cos(a))*sc))
        b.line(pts,col,.9)
    b.polygon([(cx-27,cy),(cx,cy-30),(cx+27,cy),(cx,cy+26)],'#9b3b58','#efb3bf')
    b.line([(cx,cy-30),(cx,cy+26)],'#edbdcc');b.line([(cx-27,cy),(cx+27,cy)],'#edbdcc');b.ellipse((cx-3,cy-3,cx+3,cy+3),'#f9d99b')
    for dx,dy,col in [(-112,-47,'#dcc18e'),(121,36,'#a5c5e8'),(-42,73,'#dc5779')]:b.ellipse((cx+dx*sc-6,cy+dy*sc-6,cx+dx*sc+6,cy+dy*sc+6),col)
    for dx,dy,label in [(0,67,'88 %   Studio Sillage'),(304,89,'72 %   Atelier du Rivage'),(0,218,'25 %   Studio des Ajoncs')]:
        xx=x+dx*sc;yy=y+dy*sc;b.rect((xx,yy,xx+165*sc,yy+28),'#0e223b');b.text((xx+7,yy+7),label,12*sc,LIGHT)
    b.rect((x+8,y+278,x+w-8,y+311),'#10253e');b.rect((x+8,y+278,x+11,y+311),RED)
    b.text((x+20,y+287),'Animatrice 2D cut-out   Studio Sillage   88 %',13*sc,LIGHT)
    for i in range(24):b.rect((x+35+i*(w-70)/24,y+328,x+35+(i+1)*(w-70)/24-3,y+331),'#d67c95' if i<21 else '#64758b')

def home(direction='A'):
    light=direction=='B';b=Board(1440,900,ASSETS/('plateau.webp' if light else 'chambre.webp'),light)
    rails(b);top(b)
    if direction=='A':
        x=236;b.text((x+3,151),'Kami',106,'#263b59','title');b.text((x,145),'Kami',106,'#f1f3eb','title')
        b.ellipse((x+7,151,x+14,158),'#dbb66b');b.ellipse((x+245,221,x+252,228),'#dbb66b')
        b.text((x,269),'Animation 2D · Layout Posing · Vidéo Mapping',15,MUTED)
        b.text((x,314),'Opportunités\ndu jour',61,LIGHT,'title',lh=62)
        b.text((x,462),'3 opportunités à explorer, dont 2 belles correspondances (3 nouvelles). Un prochain chapitre à dessiner.',18,MUTED,maxw=485,lh=26)
        b.button((x,551,x+190,601),'Explorer les offres',True)
        b.text((x+220,568),'Les salaires publiés',16,LIGHT);b.line([(x+220,593),(x+365,593)],'#98b2d3')
        for xx,label in [(x,'Entrer dans l’atelier'),(x+166,'Table lumineuse 24 ips'),(x+355,'Jeu Pose clé')]:b.text((xx,627),label,15,LIGHT)
        sy=687;sw=592
        b.rect((x+4,sy+5,x+sw+4,sy+113),'#091a32');b.rect((x,sy,x+sw,sy+108),'#11263e');b.line([(x,sy),(x+sw,sy)],'#91b5dc')
        for j,(lab,val) in enumerate([('Opportunités','3'),('Correspondances\n≥ 70 %','2'),('Meilleur score','88 %'),('Dernière veille','À actualiser')]):
            xx=x+18+j*145;b.text((xx,sy+15),lab,13,MUTED,lh=17);b.text((xx,sy+58),val,31 if j<3 else 15,'#edc0b4' if j==2 else LIGHT,'title' if j<3 else 'bold')
        b.text((x,831),'France',15,MUTED);b.text((x+65,825),'3',28,LIGHT,'title');b.text((x+112,832),'Voir les offres françaises',15,LIGHT)
        astrolabe(b,895,470,487)
    else:
        x=236
        b.polygon([(x+5,139),(1086,139),(1134,185),(1134,806),(x+5,806)],'#a5b4c5')
        b.polygon([(x,133),(1080,133),(1128,180),(1128,800),(x,800)],'#f5f7fb')
        b.polygon([(1080,133),(1080,181),(1128,181)],'#cad5e3')
        b.ellipse((x+23,152,x+31,160),'#ae8952');b.line([(x+44,156),(x+85,156)],'#7192bf',2)
        b.text((x+32,189),'Kami',71,INK,'title')
        b.text((x+258,214),'Animation 2D · Layout Posing\nVidéo Mapping',15,'#4e617c',lh=22)
        b.text((x+32,297),'Opportunités du jour',53,INK,'title')
        b.text((x+32,375),'3 opportunités à explorer, dont 2 belles correspondances (3 nouvelles). Un prochain chapitre à dessiner.',18,'#53647b',maxw=660,lh=26)
        b.button((x+32,460,x+222,510),'Explorer les offres',True)
        b.text((x+248,477),'Les salaires publiés',16,INK)
        for j,(lab,val) in enumerate([('Opportunités','3'),('Correspondances ≥ 70 %','2'),('Meilleur score','88 %'),('Dernière veille','À actualiser')]):
            yy=551+j*49;b.text((x+32,yy),lab,15,'#52647a');b.text((x+265,yy-2),val,25 if j<3 else 14,INK,'title' if j<3 else 'text')
        for j,label in enumerate(['Entrer dans l’atelier','Table lumineuse 24 ips','Jeu Pose clé']):
            yy=634+j*48;b.rect((1153,yy-9,1407,yy+30),'#f5f7fb');b.text((1165,yy),label,15,INK)
        astrolabe(b,707,540,383)
        b.text((x+32,827),'France   3     Voir les offres françaises',15,INK)
    b.save(f'direction-{direction}-accueil.jpg')
    return b

if __name__=='__main__':
    for d in ['A','B']:home(d)
    print('Planches A et B composées, 1440 × 900 CSS, densité 2.')
