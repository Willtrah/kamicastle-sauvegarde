from pathlib import Path
from PIL import Image

OUT = Path(r'C:\Users\jawad\Documents\Codex\2026-12-02\va\work\VFX_textures')
OUT.mkdir(parents=True, exist_ok=True)

def crop_alpha(path, name, box, mode, opacity=1.0, pad=8):
    src = Image.open(path).convert('RGB')
    w, h = src.size
    x0, y0, x1, y1 = box
    a, b, c, d = int(x0*w), int((1-y1)*h), int(x1*w), int((1-y0)*h)
    W, H = c-a, d-b
    out = Image.new('RGBA', (W,H))
    src_px, out_px = src.load(), out.load()
    for yy in range(H):
        y = b + yy
        for xx in range(W):
            x = a + xx
            r,g,bl = src_px[x,y]
            if mode == 'white':
                peak = max(r,g,bl)/255
                alpha = max(0,min(1,(peak-.035)/.965))**1.25
                edge = min(1,xx/pad,(W-1-xx)/pad,yy/pad,(H-1-yy)/pad)
                out_px[xx,yy] = (255,255,255,round(255*alpha*opacity*edge))
            else:
                peak = max(r,g,bl)/255
                alpha = max(0,min(1,(peak-.025)/.85))
                edge = min(1,xx/5,(W-1-xx)/5,yy/5,(H-1-yy)/5)
                if peak > 0:
                    rgb = tuple(round(255*max(0,min(1,(v/255)/peak))) for v in (r,g,bl))
                else:
                    rgb = (0,0,0)
                out_px[xx,yy] = (*rgb, round(255*alpha*edge))
    out.save(OUT/name, optimize=True)
    return out

kamui = r'C:\Users\jawad\Downloads\Planche VFX de vortex lumineux en noir et blanc.png'
for name, box, opacity in [
    ('Kamui_Spirale_blanc.png',(.005,.12,.216,.535),.8),
    ('Kamui_Spirale_fine.png',(.835,.55,.998,.92),.65),
    ('Kamui_Vent_courbe.png',(.385,.15,.535,.51),.7),
    ('Kamui_Flash.png',(.19,.56,.325,.89),.85),
]: crop_alpha(kamui,name,box,'white',opacity)

katana = r'C:\Users\jawad\Downloads\Planche d’effets VFX de katana anime.png'
regions = {
 'sparks':(.015,.14,.185,.43), 'flash':(.19,.13,.355,.45),
 'rays':(.36,.14,.52,.44), 'slash':(.005,.57,.20,.91),
 'halo':(.205,.57,.35,.88), 'ring':(.365,.57,.52,.88),
 'shock':(.53,.57,.675,.88),
}
for name,box in regions.items(): crop_alpha(katana,'Katana_'+name+'.png',box,'color')
print('Prepared',len(list(OUT.glob('*.png'))),'PNG textures in',OUT)
for p in sorted(OUT.glob('*.png')): print(p.name,p.stat().st_size)
