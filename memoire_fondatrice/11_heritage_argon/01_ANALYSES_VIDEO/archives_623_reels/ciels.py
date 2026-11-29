# Ciels de papier decoupe, generes par script (secours local, sans service externe).
# Usage : python ciels.py <nuit|glace|sakura|nacre> <largeur> <hauteur> <sortie.png>
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SS = 2


def hexa(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


class Scene:
    def __init__(s, W, H, seed):
        s.W, s.H = W, H
        s.vert = H > W
        s.U = min(H, W * 0.75)
        s.rng = np.random.default_rng(seed)
        s.img = np.zeros((H, W, 3), np.float32)
        s.yy, s.xx = np.mgrid[0:H, 0:W].astype(np.float32)
        s.fine = s.rng.normal(0, 1, (H, W)).astype(np.float32)
        c = s.rng.normal(0, 1, (H // 3, W // 14)).astype(np.float32)
        c = np.asarray(Image.fromarray(c).resize((W, H), Image.BICUBIC))
        c2 = s.rng.normal(0, 1, (H // 40, W // 40)).astype(np.float32)
        c2 = np.asarray(Image.fromarray(c2).resize((W, H), Image.BICUBIC))
        s.fibre = c
        s.mott = c2

    # ---------- masques
    def mask(s, fn):
        im = Image.new('L', (s.W * SS, s.H * SS), 0)
        fn(ImageDraw.Draw(im), SS)
        return im.resize((s.W, s.H), Image.LANCZOS)

    def poly(s, pts):
        return s.mask(lambda d, k: d.polygon([(x * k, y * k) for x, y in pts], fill=255))

    # ---------- fond
    def backdrop(s, top, bot, power=1.0):
        t = (s.yy / s.H) ** power
        s.img = top[None, None, :] * (1 - t[..., None]) + bot[None, None, :] * t[..., None]

    def glow(s, cx, cy, rx, ry, col, strength, power=2.0):
        d = ((s.xx - cx) / rx) ** 2 + ((s.yy - cy) / ry) ** 2
        g = np.exp(-d ** (power / 2))
        s.img += col[None, None, :] * (g * strength)[..., None]

    # ---------- collage d'une couche de papier
    def paste(s, mask, top, bot=None, shadow=(6, 10, 14, 0.5), rim=0.06, alpha=1.0, mod=None, col=None):
        m = np.asarray(mask, np.float32) / 255
        if shadow:
            dx, dy, bl, st = shadow
            b = mask.filter(ImageFilter.GaussianBlur(bl))
            sh = Image.new('L', mask.size, 0)
            sh.paste(b, (int(dx), int(dy)))
            shn = np.asarray(sh, np.float32) / 255
            s.img *= (1 - st * shn * alpha)[..., None]
        if col is None:
            if bot is None:
                bot = top
            ys = np.where(m.max(axis=1) > 0.02)[0]
            if len(ys) == 0:
                return
            y0, y1 = ys[0], ys[-1]
            t = np.clip((s.yy - y0) / max(1, (y1 - y0)), 0, 1)[..., None]
            col = top[None, None, :] * (1 - t) + bot[None, None, :] * t
        tex = 1 + 0.045 * np.roll(s.mott, int(s.rng.integers(0, s.W)), axis=1) + 0.03 * np.roll(s.fibre, int(s.rng.integers(0, s.H)), axis=0)
        col = col * tex[..., None]
        if mod is not None:
            col = col * mod[..., None]
        if rim:
            k = max(2, int(s.U / 480))
            sh2 = Image.new('L', mask.size, 0)
            sh2.paste(mask, (k, k + 1))
            edge = np.clip(m - np.asarray(sh2, np.float32) / 255, 0, 1)
            col = col + rim * edge[..., None]
            sh3 = Image.new('L', mask.size, 0)
            sh3.paste(mask, (-k, -k))
            edge2 = np.clip(m - np.asarray(sh3, np.float32) / 255, 0, 1)
            col = col * (1 - 0.35 * edge2[..., None])
        a = (m * alpha)[..., None]
        s.img = s.img * (1 - a) + col * a

    # ---------- formes
    def ridge(s, base, amp, kind='doux', f=1.0):
        n = 400
        x = np.linspace(-0.02, 1.02, n) * s.W
        a = x / s.U * f
        r = s.rng
        if kind == 'doux':
            y = (0.6 * np.sin(2 * np.pi * (0.33 * a + r.random())) + 0.3 * np.sin(2 * np.pi * (0.8 * a + r.random()))
                 + 0.12 * np.sin(2 * np.pi * (1.9 * a + r.random())))
        else:
            kx = [a.min() - 0.2]
            while kx[-1] < a.max() + 0.2:
                kx.append(kx[-1] + r.uniform(0.05, 0.13))
            kx = np.array(kx)
            ky = np.where(np.arange(len(kx)) % 2 == 0, r.uniform(-1.0, -0.2, len(kx)), r.uniform(0.2, 1.0, len(kx)))
            y = np.interp(a, kx, ky) + 0.5 * np.sin(2 * np.pi * (0.35 * a + r.random()))
            y = y / 1.3
        return x, s.H * base + s.U * amp * y

    def ridge_mask(s, x, y):
        pts = list(zip(x, y)) + [(s.W * 1.05, s.H * 1.05), (-s.W * 0.05, s.H * 1.05)]
        return s.poly(pts)

    def disc(s, cx, cy, r):
        return s.mask(lambda d, k: d.ellipse([(cx - r) * k, (cy - r) * k, (cx + r) * k, (cy + r) * k], fill=255))

    def star_pts(s, cx, cy, r, n=5, inner=0.45, rot=0.0):
        p = []
        for i in range(n * 2):
            rr = r if i % 2 == 0 else r * inner
            an = rot - math.pi / 2 + i * math.pi / n
            p.append((cx + rr * math.cos(an), cy + rr * math.sin(an)))
        return p

    def threads(s, items, col, alpha=0.45):
        w = max(1.2, s.U / 900)

        def fn(d, k):
            for cx, cy in items:
                d.line([(cx * k, -5), (cx * k, cy * k)], fill=255, width=int(round(w * k)))
        s.paste(s.mask(fn), col, shadow=None, rim=0, alpha=alpha)

    def side_x(s, n, inner=0.30):
        """abscisses sur les cotes : gauche [0.03, inner], droite [1-inner, 0.97]"""
        r = s.rng
        xs = []
        for i in range(n):
            u = r.uniform(0.03, inner)
            xs.append(u if i % 2 == 0 else 1 - u)
        return xs

    def finish(s, bottom_dark=0.55, vign=0.38, tint=None):
        H, W = s.H, s.W
        # avant-scene dans l'ombre : le tiers bas s'eteint
        t = np.clip((s.yy / H - 0.60) / 0.40, 0, 1)
        s.img *= (1 - bottom_dark * t ** 1.3)[..., None]
        # centre calme : leger voile sombre au centre bas
        d = ((s.xx - W / 2) / (W * 0.42)) ** 2 + ((s.yy - H * 0.74) / (H * 0.36)) ** 2
        s.img *= (1 - 0.22 * np.exp(-d))[..., None]
        # vignette de theatre
        d = ((s.xx - W / 2) / (W * 0.78)) ** 2 + ((s.yy - H * 0.42) / (H * 0.80)) ** 2
        s.img *= (1 - vign * np.clip(d, 0, 1.6) ** 1.4 / 1.6)[..., None]
        # grain de papier
        g = 1 + 0.030 * s.fine + 0.022 * s.fibre
        s.img *= g[..., None]
        if tint is not None:
            s.img = s.img * 0.96 + tint[None, None, :] * 0.04
        out = (np.clip(s.img, 0, 1) * 255 + 0.5).astype(np.uint8)
        return Image.fromarray(out)


def stars_on_threads(s, cols, n, ymax, size=(0.010, 0.024), points=5):
    r = s.rng
    xs = s.side_x(n, inner=0.33 if not s.vert else 0.42)
    items = []
    for x in xs:
        edge = min(x, 1 - x)
        y = r.uniform(0.05, ymax) * (0.55 + 0.45 * (1 - edge / 0.45))
        items.append((x * s.W, y * s.H, r.uniform(*size) * s.U, r.uniform(-0.3, 0.3)))
    # quelques petites, tres haut, vers le centre
    for i in range(max(3, n // 5)):
        items.append((r.uniform(0.36, 0.64) * s.W, r.uniform(0.03, 0.13) * s.H, size[0] * 0.8 * s.U, r.uniform(-0.3, 0.3)))
    s.threads([(x, y - sz * 0.9) for x, y, sz, _ in items], cols[0], 0.35)
    for ci, c in enumerate(cols):
        sub = items[ci::len(cols)]

        def fn(d, k, sub=sub):
            for x, y, sz, rot in sub:
                d.polygon([(px * k, py * k) for px, py in s.star_pts(x, y, sz, points, 0.45 if points == 5 else 0.36, rot)], fill=255)
        s.paste(s.mask(fn), c, c * 0.86, shadow=(4, 6, 5, 0.45), rim=0.10)
    return items


def hills(s, layers, kind='doux'):
    for base, amp, top, bot, f in layers:
        x, y = s.ridge(base, amp, kind, f)
        s.paste(s.ridge_mask(x, y), hexa(top), hexa(bot), shadow=(0, -int(s.U / 110), int(s.U / 70), 0.55), rim=0.05)


# =============================================================== NUIT
def nuit(W, H):
    s = Scene(W, H, 11)
    s.backdrop(hexa('#0B0A1C'), hexa('#2A1E4E'), 1.3)
    hz = 0.575
    # deux grands lés de papier de ciel, tres discrets
    for b, c in ((0.20, '#15123A'), (0.40, '#1E1746')):
        x, y = s.ridge(b, 0.035, 'doux', 0.5)
        s.paste(s.ridge_mask(x, y), hexa(c), hexa('#2C1F52'), shadow=(0, -8, 22, 0.35), rim=0.02, alpha=0.85)
    # lueur ambre a l'horizon
    s.glow(W * 0.5, H * hz, W * 0.75, H * 0.13, hexa('#F2B84B'), 0.55)
    s.glow(W * 0.30, H * (hz + 0.01), W * 0.28, H * 0.07, hexa('#FFE9A8'), 0.35)
    # lune pale
    mx, my = (0.20, 0.21) if not s.vert else (0.27, 0.16)
    R = 0.092 * s.U
    s.glow(W * mx, H * my, R * 3.2, R * 3.2, hexa('#8C86C8'), 0.30)
    s.paste(s.disc(W * mx, H * my, R * 1.13), hexa('#3A3470'), shadow=(0, 0, 18, 0.3), rim=0.03, alpha=0.55)
    s.paste(s.disc(W * mx, H * my, R), hexa('#F6EFD9'), hexa('#D9D2C4'), shadow=(7, 9, 9, 0.5), rim=0.08)
    for dx, dy, rr in ((-0.35, -0.25, 0.22), (0.30, 0.10, 0.30), (-0.15, 0.45, 0.16), (0.42, -0.45, 0.11)):
        s.paste(s.disc(W * mx + dx * R, H * my + dy * R, rr * R), hexa('#CFC8BC'), hexa('#DDD6C8'), shadow=None, rim=0, alpha=0.75)
    # etoiles decoupees sur fils
    stars_on_threads(s, [hexa('#FFE9A8'), hexa('#FBF4E6'), hexa('#F2B84B')], 22 if not s.vert else 16, 0.46)
    # collines
    hills(s, [
        (hz, 0.030, '#6A4E9A', '#4A377E', 1.0),
        (hz + 0.045, 0.036, '#4B3A86', '#34296A', 0.8),
        (hz + 0.105, 0.040, '#35296C', '#241C52', 0.7),
        (hz + 0.175, 0.042, '#261E57', '#19143D', 0.6),
        (hz + 0.255, 0.040, '#1B1642', '#120E2C', 0.55),
        (hz + 0.345, 0.036, '#141033', '#0E0B20', 0.5),
    ])
    return s.finish(tint=hexa('#171226'))


# =============================================================== GLACE
def crystal(d, k, cx, by, h, w, lean):
    tipx = cx + lean * h
    pts = [(cx - w / 2, by), (cx - w / 2 + lean * h * 0.8, by - h * 0.8), (tipx, by - h), (cx + w / 2 + lean * h * 0.8, by - h * 0.8), (cx + w / 2, by)]
    d.polygon([(x * k, y * k) for x, y in pts], fill=255)


def crystal_face(d, k, cx, by, h, w, lean):
    tipx = cx + lean * h
    pts = [(cx + w * 0.08, by), (cx + w * 0.08 + lean * h * 0.8, by - h * 0.8), (tipx, by - h), (cx + w / 2 + lean * h * 0.8, by - h * 0.8), (cx + w / 2, by)]
    d.polygon([(x * k, y * k) for x, y in pts], fill=255)


def glace(W, H):
    s = Scene(W, H, 23)
    s.backdrop(hexa('#06101F'), hexa('#123A5C'), 1.2)
    hz = 0.575
    r = s.rng
    # aurore : bandes de papier calque turquoise
    bands = [(0.10, 0.060, '#2FD8C4', '#1A8FA0', 0.42), (0.19, 0.050, '#59F0CF', '#1FA8A8', 0.36),
             (0.29, 0.042, '#3ACBE0', '#1B7FA8', 0.30), (0.05, 0.035, '#8FF5DE', '#35C2B8', 0.28)]
    for base, th, c1, c2, al in bands:
        n = 300
        x = np.linspace(-0.03, 1.03, n) * W
        a = x / s.U
        p1, p2 = r.random(), r.random()
        yt = H * base + s.U * (0.050 * np.sin(2 * np.pi * (0.42 * a + p1)) + 0.020 * np.sin(2 * np.pi * (1.1 * a + p2)))
        # l'aurore remonte au centre pour degager le chateau
        yt = yt - s.U * 0.05 * np.exp(-((x / W - 0.5) / 0.22) ** 2)
        thick = s.U * th * (1.0 + 0.5 * np.sin(2 * np.pi * (0.6 * a + p2 * 3)))
        thick = thick * (0.55 + 0.45 * np.clip(np.abs(x / W - 0.5) / 0.3, 0, 1))
        pts = list(zip(x, yt)) + list(zip(x[::-1], (yt + thick)[::-1]))
        m = s.poly(pts)
        g = m.filter(ImageFilter.GaussianBlur(s.U / 28))
        s.img += hexa(c1)[None, None, :] * (np.asarray(g, np.float32) / 255 * 0.16)[..., None]
        pl = 1 + 0.10 * np.sin(s.xx / s.U * 2 * np.pi * 26 + 3 * np.sin(s.yy / s.U * 5))
        s.paste(m, hexa(c1), hexa(c2), shadow=(5, 9, 10, 0.30), rim=0.10, alpha=al, mod=pl)
    # lueur froide a l'horizon
    s.glow(W * 0.5, H * hz, W * 0.7, H * 0.10, hexa('#3FB6D8'), 0.30)
    # petites etoiles de givre sur fils (cotes)
    stars_on_threads(s, [hexa('#E8F6FA'), hexa('#BFE9F2')], 12 if not s.vert else 10, 0.40, size=(0.008, 0.016), points=4)
    # montagnes : neige puis roche
    defs = [
        (hz - 0.010, 0.060, '#DCEFF6', '#A9D3E6', '#5E9CC4', '#3E78A8', 1.0),
        (hz + 0.055, 0.058, '#CFE6F0', '#8FC0DA', '#3F7AAE', '#2A5C90', 0.85),
        (hz + 0.130, 0.050, '#A9CFE2', '#6FA6C8', '#28588C', '#1B4274', 0.75),
        (hz + 0.215, 0.044, '#6E9FC2', '#4A7DA6', '#183E6C', '#102D54', 0.65),
        (hz + 0.305, 0.038, '#3F6E98', '#2A547C', '#0F2A4C', '#0A1D38', 0.6),
    ]
    for base, amp, s1, s2, r1, r2, f in defs:
        x, y = s.ridge(base, amp, 'pic', f)
        # centre plus bas : les grands pics sont sur les cotes
        y = y + s.U * 0.035 * np.exp(-((x / W - 0.5) / 0.20) ** 2) - s.U * 0.03 * (np.abs(x / W - 0.5) * 2) ** 2
        s.paste(s.ridge_mask(x, y), hexa(s1), hexa(s2), shadow=(0, -int(s.U / 110), int(s.U / 70), 0.5), rim=0.07)
        a = x / s.U
        zig = s.U * (0.016 + 0.014 * np.abs(((a * 9 + r.random()) % 1) * 2 - 1) + 0.010 * np.abs(((a * 23) % 1) * 2 - 1))
        s.paste(s.ridge_mask(x, y + zig), hexa(r1), hexa(r2), shadow=(2, -4, 5, 0.35), rim=0.03)
    # cristaux : gerbes dans les coins bas, sur les cotes
    for side in (0, 1):
        cl = []
        for i in range(7):
            u = r.uniform(0.0, 0.17)
            cx = (u if side == 0 else 1 - u) * W
            h = r.uniform(0.10, 0.26) * s.U * (1 - u * 2.2)
            cl.append((cx, H * r.uniform(0.93, 1.02), h, h * r.uniform(0.16, 0.24), r.uniform(-0.22, 0.22) + (0.12 if side == 0 else -0.12)))
        cl.sort(key=lambda c: c[2], reverse=True)
        for c in cl:
            s.paste(s.mask(lambda d, k, c=c: crystal(d, k, *c)), hexa('#9FE3EE'), hexa('#2E7FAE'), shadow=(5, 5, 8, 0.45), rim=0.14, alpha=0.92)
            s.paste(s.mask(lambda d, k, c=c: crystal_face(d, k, *c)), hexa('#4FB3D4'), hexa('#1C5E8E'), shadow=None, rim=0, alpha=0.75)
    return s.finish(bottom_dark=0.50, tint=hexa('#0E1C30'))


# =============================================================== SAKURA
def branch(s, x, y, ang, L, w, depth, segs, tips, curve):
    n = 7
    for i in range(n):
        ang += s.rng.normal(0, 0.10) + curve
        nx, ny = x + math.cos(ang) * L / n, y + math.sin(ang) * L / n
        segs.append((x, y, nx, ny, w))
        x, y = nx, ny
        w *= 0.90
        if depth > 0 and i in (2, 4, 5):
            sg = 1 if s.rng.random() < 0.5 else -1
            branch(s, x, y, ang + sg * s.rng.uniform(0.45, 0.95), L * s.rng.uniform(0.45, 0.65), w * 0.7, depth - 1, segs, tips, -curve * 0.5)
        if depth <= 1 and i >= 2:
            tips.append((x, y))
    tips.append((x, y))


def blossom(d, k, x, y, r, rot):
    for i in range(5):
        an = rot + i * 2 * math.pi / 5
        px, py = x + math.cos(an) * r * 0.62, y + math.sin(an) * r * 0.62
        d.ellipse([(px - r * 0.52) * k, (py - r * 0.52) * k, (px + r * 0.52) * k, (py + r * 0.52) * k], fill=255)


def sakura(W, H):
    s = Scene(W, H, 37)
    s.backdrop(hexa('#1C0B26'), hexa('#7A2E63'), 1.25)
    hz = 0.575
    r = s.rng
    for b, c in ((0.22, '#2A1036'), (0.41, '#451A4C')):
        x, y = s.ridge(b, 0.03, 'doux', 0.5)
        s.paste(s.ridge_mask(x, y), hexa(c), hexa('#7A2E63'), shadow=(0, -8, 22, 0.30), rim=0.02, alpha=0.8)
    # soleil bas, decale a gauche du centre
    sx, sy = (0.30, hz - 0.012) if not s.vert else (0.26, hz - 0.012)
    s.glow(W * 0.5, H * hz, W * 0.75, H * 0.14, hexa('#F08A8E'), 0.50)
    s.glow(W * sx, H * sy, s.U * 0.30, s.U * 0.22, hexa('#FFD6A0'), 0.55)
    R = 0.050 * s.U
    s.paste(s.disc(W * sx, H * sy, R * 1.35), hexa('#F7A8A0'), shadow=None, rim=0.03, alpha=0.5)
    s.paste(s.disc(W * sx, H * sy, R), hexa('#FFF0CF'), hexa('#FFD9A8'), shadow=(4, 6, 8, 0.35), rim=0.08)
    # vallee
    hills(s, [
        (hz, 0.028, '#E79AB8', '#C46C98', 1.0),
        (hz + 0.045, 0.034, '#C96A98', '#A24A80', 0.8),
        (hz + 0.105, 0.040, '#A0467E', '#7C2F66', 0.7),
        (hz + 0.180, 0.042, '#782C63', '#57204D', 0.6),
        (hz + 0.262, 0.040, '#541E4B', '#3A1538', 0.55),
        (hz + 0.350, 0.036, '#3A1438', '#240D26', 0.5),
    ])
    # branches de cerisier sur les cotes (haut gauche, haut droit)
    for side in (0, 1):
        segs, tips = [], []
        starts = [(-0.02, 0.10, 0.28, 0.46), (-0.02, 0.33, -0.05, 0.34), (0.10, -0.02, 0.95, 0.30)]
        if s.vert:
            starts = [(-0.03, 0.08, 0.35, 0.50), (-0.03, 0.27, 0.05, 0.40), (0.14, -0.02, 1.05, 0.30)]
        for bx, by, ang, L in starts:
            x0 = bx * W if side == 0 else (1 - bx) * W
            a0 = ang if side == 0 else math.pi - ang
            branch(s, x0, by * H, a0, L * s.U * r.uniform(0.9, 1.15), 0.020 * s.U, 2, segs, tips, 0.03 if side == 0 else -0.03)

        def fn(d, k):
            for x1, y1, x2, y2, w in segs:
                d.line([(x1 * k, y1 * k), (x2 * k, y2 * k)], fill=255, width=max(2, int(w * k)))
                rr = w * k / 2
                d.ellipse([x2 * k - rr, y2 * k - rr, x2 * k + rr, y2 * k + rr], fill=255)
        s.paste(s.mask(fn), hexa('#3A1830'), hexa('#22101E'), shadow=(6, 9, 8, 0.45), rim=0.05)
        fl = []
        for tx, ty in tips:
            for _ in range(int(r.integers(2, 5))):
                fl.append((tx + r.normal(0, 0.028) * s.U, ty + r.normal(0, 0.028) * s.U, r.uniform(0.011, 0.021) * s.U, r.uniform(0, 6.28)))
        # ne pas envahir le centre
        lim = 0.36 if not s.vert else 0.46
        fl = [f for f in fl if (f[0] / W < lim if side == 0 else f[0] / W > 1 - lim)]
        r.shuffle(fl)
        cols = [('#B84C80', '#9A3A6C'), ('#E88AB0', '#D06C98'), ('#F8C2D4', '#EFA0BE'), ('#FCE4EA', '#F6C6D6')]
        n = len(fl)
        cut = [0, int(n * 0.28), int(n * 0.58), int(n * 0.85), n]
        for ci, (c1, c2) in enumerate(cols):
            sub = fl[cut[ci]:cut[ci + 1]]
            s.paste(s.mask(lambda d, k, sub=sub: [blossom(d, k, *f) for f in sub]), hexa(c1), hexa(c2), shadow=(4, 6, 5, 0.40), rim=0.07)
            cen = s.mask(lambda d, k, sub=sub: [d.ellipse([(f[0] - f[2] * 0.2) * k, (f[1] - f[2] * 0.2) * k, (f[0] + f[2] * 0.2) * k, (f[1] + f[2] * 0.2) * k], fill=255) for f in sub])
            s.paste(cen, hexa('#F2B84B') if ci >= 2 else hexa('#7A2450'), shadow=None, rim=0, alpha=0.85)
    return s.finish(bottom_dark=0.55, tint=hexa('#2A1030'))


# =============================================================== NACRE
def cloud(d, k, cx, by, w, h, rng, n=7):
    d.rounded_rectangle([(cx - w / 2) * k, (by - h * 0.38) * k, (cx + w / 2) * k, by * k], radius=h * 0.19 * k, fill=255)
    for i in range(n):
        u = (i + 0.5) / n
        px = cx - w / 2 + w * (0.10 + 0.80 * u)
        rr = h * (0.26 + 0.34 * math.sin(math.pi * u) * rng.uniform(0.7, 1.15))
        py = by - h * 0.30
        d.ellipse([(px - rr) * k, (py - rr) * k, (px + rr) * k, (py + rr) * k], fill=255)


def cloud_band(s, base, amp, top, bot, f, sh=0.5):
    r = s.rng
    n = int(14 * f * max(1.0, s.W / s.U))
    xs = np.linspace(-0.05, 1.05, n) * s.W
    items = [(x + r.normal(0, s.W / n * 0.25), s.H * base + r.normal(0, amp * s.U * 0.5), r.uniform(0.7, 1.4) * amp * s.U * 3.2) for x in xs]

    def fn(d, k):
        for x, y, rr in items:
            d.ellipse([(x - rr) * k, (y - rr * 0.62) * k, (x + rr) * k, (y + rr * 0.9) * k], fill=255)
        d.rectangle([-10, (s.H * base + amp * s.U * 0.6) * k, s.W * k + 10, s.H * k * 1.05], fill=255)
    s.paste(s.mask(fn), hexa(top), hexa(bot), shadow=(0, -int(s.U / 100), int(s.U / 60), sh), rim=0.06)


def nacre(W, H):
    s = Scene(W, H, 53)
    s.backdrop(hexa('#0E0C1E'), hexa('#3A3460'), 1.2)
    hz = 0.575
    r = s.rng
    for b, c in ((0.24, '#17142E'), (0.43, '#262245')):
        x, y = s.ridge(b, 0.03, 'doux', 0.5)
        s.paste(s.ridge_mask(x, y), hexa(c), hexa('#3A3460'), shadow=(0, -8, 22, 0.30), rim=0.02, alpha=0.8)
    s.glow(W * 0.5, H * hz, W * 0.75, H * 0.12, hexa('#C9B8F0'), 0.32)
    # poussiere d'etoiles en trous d'epingle
    pts = [(r.uniform(0, W), r.uniform(0, H * 0.5), r.uniform(0.0012, 0.003) * s.U) for _ in range(90)]
    s.paste(s.mask(lambda d, k: [d.ellipse([(x - q) * k, (y - q) * k, (x + q) * k, (y + q) * k], fill=255) for x, y, q in pts]), hexa('#F4ECFF'), shadow=None, rim=0, alpha=0.7)
    # grande planete nacree, en haut a droite
    px, py, R = (0.765 * W, 0.255 * H, 0.275 * s.U) if not s.vert else (0.70 * W, 0.19 * H, 0.34 * s.U)
    s.glow(px, py, R * 2.2, R * 2.2, hexa('#BFA8E8'), 0.26)
    tilt = -0.36
    ct, st = math.cos(tilt), math.sin(tilt)
    ring = lambda sc, wd: s.mask(lambda d, k: None) if False else ring_mask(s, px, py, R * sc, R * sc * 0.26, tilt, wd * R)
    # anneau arriere
    rm_full = ring_mask(s, px, py, R * 1.62, R * 0.40, tilt, R * 0.10)
    half_back = np.asarray(rm_full, np.float32) * (((s.xx - px) * st * -1 + (s.yy - py) * ct) < 0)
    s.paste(Image.fromarray(half_back.astype(np.uint8)), hexa('#B9A9D8'), hexa('#8E86BC'), shadow=(6, 9, 9, 0.35), rim=0.05, alpha=0.9)
    # disque
    dm = s.disc(px, py, R)
    xr = ((s.xx - px) * ct + (s.yy - py) * st) / R
    yr = (-(s.xx - px) * st + (s.yy - py) * ct) / R
    v = yr * 3.4 + 0.22 * np.sin(xr * 3.1 + 1.0) + 0.10 * np.sin(xr * 7.3)
    idx = np.floor(v)
    frac = v - idx
    ph = idx * 0.19 + 0.05 * xr
    col = np.stack([0.84 + 0.13 * np.cos(2 * np.pi * (ph + o)) for o in (0.0, 0.36, 0.68)], axis=-1).astype(np.float32)
    col = col * hexa('#FFF6EC')[None, None, :]
    # ombre portee de chaque bande de papier perle sur la suivante
    col *= (1 - 0.20 * np.exp(-frac / 0.06))[..., None]
    col += (0.05 * np.exp(-(1 - frac) / 0.05))[..., None]
    # volume : limbe sombre en bas a droite, eclat en haut a gauche
    dd = np.sqrt(np.clip(((s.xx - px) / R) ** 2 + ((s.yy - py) / R) ** 2, 0, 1))
    lit = 0.60 + 0.46 * np.clip(1 - np.sqrt(((s.xx - px) / R + 0.38) ** 2 + ((s.yy - py) / R + 0.42) ** 2) / 1.55, 0, 1)
    col *= (lit * (1 - 0.25 * dd ** 4))[..., None]
    col += (0.10 * np.exp(-(((s.xx - px) / R + 0.40) ** 2 + ((s.yy - py) / R + 0.45) ** 2) / 0.05))[..., None]
    s.paste(dm, None, shadow=(10, 14, 16, 0.5), rim=0.06, col=col)
    # anneau avant
    half_front = np.asarray(rm_full, np.float32) * (((s.xx - px) * st * -1 + (s.yy - py) * ct) >= 0)
    s.paste(Image.fromarray(half_front.astype(np.uint8)), hexa('#F1E6F6'), hexa('#C6BBE4'), shadow=(5, 9, 8, 0.45), rim=0.09)
    # petite lune de perle, a gauche
    lx, ly, lr = (0.14 * W, 0.17 * H, 0.034 * s.U) if not s.vert else (0.17 * W, 0.33 * H, 0.04 * s.U)
    s.paste(s.disc(lx, ly, lr), hexa('#F6EEF4'), hexa('#C9C0E0'), shadow=(5, 7, 7, 0.45), rim=0.08)
    # nuages flottants sur les cotes
    fl = [(0.11, 0.40, 0.20, 0.060, '#CFC6EA', '#9E97CC'), (0.24, 0.30, 0.13, 0.040, '#E6DDF4', '#B8AFDC'),
          (0.90, 0.50, 0.19, 0.055, '#BDB4E0', '#8C86BE'), (0.06, 0.52, 0.15, 0.045, '#A9A2D2', '#7F79B2')]
    if s.vert:
        fl = [(0.16, 0.42, 0.26, 0.070, '#CFC6EA', '#9E97CC'), (0.30, 0.27, 0.17, 0.045, '#E6DDF4', '#B8AFDC'),
              (0.86, 0.47, 0.24, 0.065, '#BDB4E0', '#8C86BE'), (0.08, 0.52, 0.18, 0.050, '#A9A2D2', '#7F79B2')]
    for cx, cy, w, h, c1, c2 in fl:
        s.paste(s.mask(lambda d, k: cloud(d, k, cx * W, cy * H, w * s.U * 1.6, h * s.U * 1.6, r)), hexa(c1), hexa(c2), shadow=(7, 11, 10, 0.42), rim=0.08)
    # mer de nuages opalins
    for base, amp, top, bot, f in [
        (hz + 0.010, 0.016, '#C8BEEA', '#9A92CC', 1.5),
        (hz + 0.055, 0.020, '#A8A0D8', '#7C76B4', 1.2),
        (hz + 0.115, 0.024, '#8580BC', '#5E5A98', 1.0),
        (hz + 0.190, 0.027, '#625E9C', '#444078', 0.85),
        (hz + 0.275, 0.028, '#444078', '#2C2A56', 0.75),
        (hz + 0.365, 0.028, '#2E2B58', '#1A1836', 0.65),
    ]:
        cloud_band(s, base, amp, top, bot, f)
    return s.finish(bottom_dark=0.55, tint=hexa('#1C1A36'))


def ring_mask(s, cx, cy, a, b, tilt, wd):
    ct, st = math.cos(tilt), math.sin(tilt)

    def fn(d, k):
        for rr_a, rr_b, fill in ((a, b, 255), (a - wd, b - wd * b / a * 1.6, 0)):
            pts = []
            for i in range(240):
                t = 2 * math.pi * i / 240
                x, y = rr_a * math.cos(t), rr_b * math.sin(t)
                pts.append(((cx + x * ct - y * st) * k, (cy + x * st + y * ct) * k))
            d.polygon(pts, fill=fill)
    return s.mask(fn)


if __name__ == '__main__':
    name, W, H, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    im = {'nuit': nuit, 'glace': glace, 'sakura': sakura, 'nacre': nacre}[name](W, H)
    im.save(out)
    print('ok', out, im.size)
