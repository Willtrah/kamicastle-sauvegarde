"""art.py — an hourglass, drawn in letters.
points + normals -> light -> one letter per cell.   python art.py out.mp4"""
import sys
import subprocess
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from pygments.lexers import PythonLexer
from pygments.token import Comment, Keyword, Name, Number, Operator, String

HERE = Path(__file__).parent
W, H, FPS, DUR = 1080, 1920, 30, 20.0
VIEW_H = 1300                        # top: the render. bottom: this file
CW, CH = 8, 13                       # one letter = 8 x 13 px
COLS, ROWS = W // CW, VIEW_H // CH
CX, CY, SCALE, CAM_D, TILT = W / 2, 585, 415, 7.0, 0.22
TAU = 2 * np.pi
HANDLE = "@louis_rlee"

RAMP = ".:;-=+!i{}()[]oa0$&%@"
CHARSET = RAMP + "|/\\_*x'`,~·"
IX = {c: i for i, c in enumerate(CHARSET)}
RAMP_IX = np.array([IX[c] for c in RAMP])


# — geometry: an hourglass — two plates, three pillars, one glass —

PLATE_R, PLATE_IN, PLATE_OUT, FLOOR = 0.62, 0.98, 1.10, -1.10
PILLAR_D, NECK, BULB, GLASS_H = 0.52, 0.05, 0.36, 0.97
SIDES = 12
PLATE, PILLAR, GLASS = 0, 1, 2


def glass_r(y):
    s = np.clip(np.abs(y) / GLASS_H, 0, 1)
    bulb = np.maximum(np.sin(np.pi * s ** 0.85), 0) ** 0.6
    return NECK + BULB * bulb + 0.12 * s ** 6


def pillar_r(y):
    u = np.abs(y)
    collar = 0.022 * np.exp(-((u - 0.86) / 0.035) ** 2)
    knot = 0.016 * np.exp(-(y / 0.05) ** 2)
    return 0.032 + collar + knot + 0.008 * np.cos(y * 18) ** 2


def revolve(r_of_y, y0, y1, ny, nth):
    y, a = [g.ravel() for g in np.meshgrid(
        np.linspace(y0, y1, ny), np.linspace(0, TAU, nth, endpoint=False))]
    r = r_of_y(y)
    dr = (r_of_y(y + 1e-3) - r_of_y(y - 1e-3)) / 2e-3
    p = np.stack([r * np.cos(a), y, r * np.sin(a)], 1)
    n = np.stack([np.cos(a), -dr, np.sin(a)], 1)
    return p, n / np.linalg.norm(n, axis=1, keepdims=True), a


def plate(y_lo, y_hi):
    """a 12-sided slab: flat facets so the light snaps as it turns"""
    a = np.linspace(0, TAU, 360, endpoint=False)
    c = (np.floor(a / (TAU / SIDES)) + 0.5) * TAU / SIDES
    rr = PLATE_R * np.cos(np.pi / SIDES) / np.cos(a - c)
    P, N = [], []
    for y in np.linspace(y_lo, y_hi, 6):
        P.append(np.stack([rr * np.cos(a), 0 * a + y, rr * np.sin(a)], 1))
        N.append(np.stack([np.cos(c), 0 * a, np.sin(c)], 1))
    for f in np.linspace(0.02, 1, 40):
        for y, up in ((y_hi, 1.0), (y_lo, -1.0)):
            P.append(np.stack([f * rr * np.cos(a), 0 * a + y, f * rr * np.sin(a)], 1))
            N.append(np.tile([0, up, 0], (len(a), 1)))
    return np.concatenate(P), np.concatenate(N), np.tile(a, len(P))


def build():
    P, N, A, K, I = [], [], [], [], []

    def add(p, n, a, kind, pid=0):
        P.append(p), N.append(n), A.append(a)
        K.append(np.full(len(p), kind)), I.append(np.full(len(p), pid))

    add(*plate(FLOOR, -PLATE_IN), PLATE)
    add(*plate(PLATE_IN, PLATE_OUT), PLATE)
    for k in range(3):
        phi = -np.pi / 2 + k * TAU / 3
        p, n, _ = revolve(pillar_r, -PLATE_IN, PLATE_IN, 190, 28)
        p = p + [PILLAR_D * np.cos(phi), 0, PILLAR_D * np.sin(phi)]
        add(p, n, np.full(len(p), phi), PILLAR, k)
    add(*revolve(glass_r, -GLASS_H, GLASS_H, 180, 260), GLASS)
    return [np.concatenate(x) for x in (P, N, A, K, I)]


PTS, NRM, ANG, KIND, PID = build()
SEED = np.random.default_rng(7).random(len(PTS))


# — time: build, then pour, then spin —

FILL, DONE = (6.5, 7.6), 7.6


def draw_order():
    """when each point appears: the base sweeps round from the front,
    the pillars rise, the lid closes, then the glass blows out of its neck"""
    p, a, k = PTS, ANG, KIND
    sweep = np.abs(np.angle(np.exp(1j * (a - np.pi / 2)))) / np.pi
    plate_t = 0.3 + 1.5 * sweep + np.where(p[:, 1] > 0, 3.2, 0.0)
    pillar_t = 2.0 + 1.5 * (p[:, 1] + PLATE_IN) / (2 * PLATE_IN) + PID * 0.15
    glass_t = 4.9 + 1.5 * np.abs(p[:, 1]) / GLASS_H + 0.12 * a / TAU
    return np.select([k == PLATE, k == PILLAR], [plate_t, pillar_t], glass_t)


T0 = draw_order()


def spin(t):
    u = max(t - DONE, 0)
    return TAU / 12 * (u - 1.2 * (1 - np.exp(-u / 1.2)))


def lights(t):
    key = np.array([-0.45, 0.75, 0.55])
    rim = np.array([np.cos(t * 0.9), 0.5, np.sin(t * 0.9)])
    return key / np.linalg.norm(key), rim / np.linalg.norm(rim)


# — sand: the top heap drains through the neck into a cone below —

def sand(t):
    top = np.clip((t - FILL[0]) / (FILL[1] - FILL[0]), 0, 1)
    flow = np.clip((t - DONE - 0.3) / (DUR - DONE), 0, 1) * 0.85
    f_top, f_bot = top * (1 - flow), flow
    P, N = [], []

    def heap(base, height, rmax, pw):
        rf, a = [g.ravel() for g in np.meshgrid(
            np.linspace(0, 1, 30), np.linspace(0, TAU, 150, endpoint=False))]
        y = base + height * (1 - rf) ** pw
        slope = -height * pw * (1 - rf) ** (pw - 1 + 1e-6) / rmax
        P.append(np.stack([rf * rmax * np.cos(a), y, rf * rmax * np.sin(a)], 1))
        N.append(np.stack([-slope * np.cos(a), 0 * a + 1, -slope * np.sin(a)], 1))

    def wall(y0, y1):
        if y1 - y0 < 0.01:
            return
        p, n, _ = revolve(lambda y: glass_r(y) * 0.95, y0, y1, int(80 * (y1 - y0)) + 2, 150)
        P.append(p), N.append(n)

    if f_top > 0.01:
        level = 0.03 + 0.52 * f_top
        dip = 0.10 * (flow > 0)
        heap(level - dip, dip, glass_r(level) * 0.95, 1.0)
        wall(0.03, level)
    floor = -GLASS_H + 0.03
    base = floor + 0.30 * f_bot
    cone = 0.22 * min(1, f_bot * 3)
    if f_bot > 0.005:
        heap(base, cone, glass_r(base) * 0.95, 1.3)
        wall(floor, base)
    stream = np.zeros((0, 3))
    if 0 < flow < 0.85 and f_top > 0.02:
        y = np.linspace(0.03, base + cone, 70)
        j = np.random.default_rng(int(t * FPS)).normal(0, 0.006, (70, 2))
        stream = np.stack([j[:, 0], y, j[:, 1]], 1)
    if not P:
        return np.zeros((0, 3)), np.zeros((0, 3)), stream
    p, n = np.concatenate(P), np.concatenate(N)
    return p, n / np.linalg.norm(n, axis=1, keepdims=True), stream


# — camera + light —

def rot_y(p, a):
    c, s = np.cos(a), np.sin(a)
    return np.stack([c * p[:, 0] + s * p[:, 2], p[:, 1], -s * p[:, 0] + c * p[:, 2]], 1)


def rot_x(p, a):
    c, s = np.cos(a), np.sin(a)
    return np.stack([p[:, 0], c * p[:, 1] - s * p[:, 2], s * p[:, 1] + c * p[:, 2]], 1)


def rot_z(p, a):
    c, s = np.cos(a), np.sin(a)
    return np.stack([c * p[:, 0] - s * p[:, 1], s * p[:, 0] + c * p[:, 1], p[:, 2]], 1)


def camera(p, a):
    p = rot_x(rot_y(p, a), TILT)
    d = CAM_D - p[:, 2]
    return CX + SCALE * CAM_D * p[:, 0] / d, CY - SCALE * CAM_D * p[:, 1] / d, d, p


def shade(p, n, a, key, rim):
    n = rot_x(rot_y(n, a), TILT)
    v = np.array([0, 0, CAM_D]) - p
    v /= np.linalg.norm(v, axis=1, keepdims=True)
    h = v + key
    h /= np.linalg.norm(h, axis=1, keepdims=True)
    nv = (n * v).sum(1)
    return (np.clip(n @ key, 0, None), np.clip(n @ rim, 0, None) ** 3,
            np.clip((n * h).sum(1), 0, None) ** 40, (1 - np.abs(nv)) ** 2, nv, n)


def letters(b, n, edge, seed):
    i = np.clip(b * (len(RAMP) - 1) + (seed - 0.5) * 3, 0, len(RAMP) - 1)
    nx, ny = n[:, 0], n[:, 1]
    e = np.where(np.abs(nx) > 2 * np.abs(ny), IX["|"],
        np.where(np.abs(ny) > 2 * np.abs(nx), np.where(ny > 0, IX["_"], IX["-"]),
        np.where(nx * ny > 0, IX["\\"], IX["/"])))
    return np.where(edge, e, RAMP_IX[i.astype(int)])


def hash3(p):
    return np.modf(np.abs(np.sin(p @ [12.9898, 78.233, 37.719]) * 43758.5453))[0]


# — the grid: one letter per cell, nearest (or brightest) point wins —

class Grid:
    def __init__(s):
        s.ch = np.full(ROWS * COLS, -1)
        s.b = np.zeros(ROWS * COLS)
        s.d = np.full(ROWS * COLS, np.inf)


def splat(xs, ys, d, ch, b, by_light=False):
    g = Grid()
    c, r = np.floor(xs / CW).astype(int), np.floor(ys / CH).astype(int)
    ok = (c >= 0) & (c < COLS) & (r >= 0) & (r < ROWS) & (b > 0.02)
    cell = r[ok] * COLS + c[ok]
    o = np.argsort(b[ok] if by_light else -d[ok], kind="stable")
    g.ch[cell[o]], g.b[cell[o]], g.d[cell[o]] = ch[ok][o], b[ok][o], d[ok][o]
    return g


def over(top, under, keep=None):
    m = top.ch >= 0 if keep is None else keep
    for f in ("ch", "b", "d"):
        getattr(under, f)[m] = getattr(top, f)[m]
    return under


# — glints: star dust, three orbits, a shockwave, sparkles on the glass —

DUST = np.random.default_rng(3).uniform([-4, -2.6, -4], [4, 3.2, 1], (320, 3))
DUST_W = np.random.default_rng(4).uniform(0.6, 2.4, (320, 2))
ORBITS = [(1.55, 0.95, 0.0, 0.11), (1.75, -0.95, 1.0, -0.09), (1.35, 1.45, 2.1, 0.07)]


def glints(t):
    P, B, C = [], [], []
    p = rot_y(DUST, t * 0.04)
    tw = np.maximum(np.sin(t * DUST_W[:, 0] * 3 + DUST_W[:, 1] * 9), 0) ** 6
    P.append(p), B.append(min(t / 1.2, 1) * (0.08 + 0.4 * tw))
    C.append(np.where(tw > 0.7, IX["·"], IX["."]))

    fade = np.clip((t - DONE) / 1.5, 0, 1)
    phi = np.linspace(0, TAU, 760, endpoint=False)
    for R, tz, yaw, w in ORBITS if fade > 0 else []:
        ring = np.stack([R * np.cos(phi), 0 * phi, R * np.sin(phi)], 1)
        P.append(rot_y(rot_z(ring, tz), yaw + t * 0.15))
        comet = sum(np.exp(-(((phi - t * w * TAU - k * np.pi) + np.pi) % TAU - np.pi) ** 2 / 0.04)
                    for k in (0, 1))
        B.append(fade * (0.12 + 0.85 * comet))
        C.append(np.select([comet > 0.8, comet > 0.4], [IX["*"], IX["+"]], IX["."]))

    for k in range(3):
        u = (t - DONE - 0.2 * k) / 2.4
        if 0 < u < 1:
            R = 0.9 + 5.5 * u ** 0.8
            a = np.linspace(0, TAU, 1100, endpoint=False)
            ring = np.stack([R * np.cos(a), R * np.sin(a) - 0.1, 0 * a - 0.4], 1)
            hsh = hash3(ring * 9 + k)
            P.append(rot_x(ring, -TILT)), B.append((1 - u) ** 1.5 * (0.35 + 0.45 * hsh))
            C.append(np.array([IX[c] for c in "x&%*+"])[(hsh * 5).astype(int)])

    xs, ys, d, _ = camera(np.concatenate(P), 0.0)
    return splat(xs, ys, d, np.concatenate(C), np.concatenate(B))


def star(g, x, y, env):
    """a cross of light: - | / \\ fading out from a *"""
    c0, r0 = int(x // CW), int(y // CH)
    arms = [(1, 0, "-", 7), (-1, 0, "-", 7), (0, 1, "|", 4), (0, -1, "|", 4),
            (1, -1, "/", 3), (-1, 1, "/", 3), (1, 1, "\\", 3), (-1, -1, "\\", 3)]
    cells = [(c0, r0, "*", env)]
    for dc, dr, c, n in arms:
        cells += [(c0 + dc * i, r0 + dr * i, c, env * (1 - i / (n + 1)) ** 1.5)
                  for i in range(1, n + 1)]
    for c, r, ch, b in cells:
        if 0 <= c < COLS and 0 <= r < ROWS and b > g.b[r * COLS + c]:
            g.ch[r * COLS + c], g.b[r * COLS + c] = IX[ch], b


# — one frame —

STATE = {"stars": {}, "scroll": None}


def render(t):
    a, (key, rim) = spin(t), lights(t)
    age = t - T0
    on = age >= 0
    xs, ys, d, pc = camera(PTS, a)
    dif, rl, sp, fr, nv, n = shade(pc, NRM, a, key, rim)
    glass = KIND == GLASS
    flash = np.clip(1 - age / 0.4, 0, 1) ** 2 * on
    b_solid = (0.14 + 0.70 * dif + 0.35 * rl + 0.8 * sp + 0.2 * fr) * np.where(nv < 0, 0.35, 1)
    b_glass = 0.03 + 0.85 * fr ** 1.5 + 0.9 * sp + 0.2 * rl
    b_glass[(b_glass < 0.16) & (SEED > 0.12)] = 0
    b = np.where(glass, b_glass, b_solid) + 0.9 * flash
    ch = letters(b, n, np.abs(nv) < 0.2, SEED)
    scramble = np.random.default_rng(int(t * FPS)).integers(0, len(RAMP), len(b))
    ch = np.where(flash > 0.05, RAMP_IX[scramble], ch)

    sp_p, sp_n, stream = sand(t)
    sx, sy, sd, sc = camera(sp_p, a)
    s_dif, s_rl, _, _, _, s_n = shade(sc, sp_n, a, key, rim)
    s_b = 0.16 + 0.75 * s_dif + 0.2 * s_rl
    s_ch = letters(s_b, s_n, np.zeros(len(s_b), bool), hash3(sp_p * 40))
    fx, fy, fd, _ = camera(stream, a)
    f_ch = np.random.default_rng(int(t * FPS) + 1).choice([IX["|"], IX[":"], IX["!"]], len(fx))

    m = on & ~glass
    solid = splat(np.r_[xs[m], sx, fx], np.r_[ys[m], sy, fy], np.r_[d[m], sd, fd],
                  np.r_[ch[m], s_ch, f_ch], np.r_[b[m], s_b, 0.7 + 0 * fx])
    g = splat(xs[on & glass], ys[on & glass], d[on & glass],
              ch[on & glass], b[on & glass], by_light=True)
    front = (g.ch >= 0) & ((solid.ch < 0) | (g.d < solid.d))
    lit = np.maximum(solid.b * 0.8 + g.b * 0.5, g.b)
    take = front & (g.b >= solid.b * 0.8)
    solid.ch[take] = g.ch[take]
    solid.b = np.where(front, lit, solid.b)
    solid.d = np.where(front, g.d, solid.d)
    main = solid

    mirror = on & (np.arange(len(PTS)) % 3 == 0)
    mp = PTS[mirror] * [1, -1, 1] + [0, 2 * FLOOR, 0]
    rx, ry, rd, rc = camera(mp, a)
    r_dif, r_rl, _, r_fr, _, r_n = shade(rc, NRM[mirror] * [1, -1, 1], a, key, rim)
    r_b = np.where(glass[mirror], 0.6 * r_fr, 0.1 + 0.55 * r_dif + 0.3 * r_rl)
    r_b *= 0.17 * np.exp(-1.3 * (FLOOR - mp[:, 1]))
    base = splat(rx, ry, rd, letters(r_b * 3, r_n, False, SEED[mirror]), r_b)

    gl = glints(t)
    base = over(gl, base, (gl.ch >= 0) & (gl.b > base.b))
    show = (main.ch >= 0) & ~((gl.ch >= 0) & (gl.d < main.d) & (gl.b > main.b * 0.6))
    grid = over(main, base, show)

    new = on & (age < 0.12)
    if new.any() and t < DONE:
        c0, r0 = int(xs[new].mean() // CW), int(ys[new].mean() // CH)
        for c in range(max(c0 - 46, 0), min(c0 + 46, COLS), 2):
            if grid.ch[r0 * COLS + c] < 0 and 0 <= r0 < ROWS:
                grid.ch[r0 * COLS + c], grid.b[r0 * COLS + c] = IX["-"], 0.2
        for r in range(max(r0 - 30, 0), min(r0 + 30, ROWS), 2):
            if grid.ch[r * COLS + c0] < 0 and 0 <= c0 < COLS:
                grid.ch[r * COLS + c0], grid.b[r * COLS + c0] = IX["|"], 0.16
        star(grid, c0 * CW, r0 * CH, 0.55)

    for k in range(max(int((t - DONE) / 0.45) - 1, 0), int((t - DONE) / 0.45) + 1):
        u = (t - DONE - k * 0.45) / 0.6
        if t < DONE or not 0 <= u <= 1:
            continue
        if k not in STATE["stars"]:
            cand = np.flatnonzero(on & (KIND != PILLAR) & (sp > 0.4) & (nv > 0))
            cand = cand if len(cand) else np.flatnonzero(on & (nv > 0.5))
            STATE["stars"][k] = np.random.default_rng(k).choice(cand)
        i = STATE["stars"][k]
        star(grid, xs[i], ys[i], np.sin(np.pi * u))

    letters_n = int((main.ch >= 0).sum())
    return grid, np.degrees(a) % 360, letters_n, int((gl.ch >= 0).sum())


# — pixels: glyph atlas, glow, tint —

def font(name, size):
    """JetBrains Mono if it's in fonts/, else the system monospace"""
    for p in (HERE / "fonts" / name, "/System/Library/Fonts/Menlo.ttc",
              "C:/Windows/Fonts/consola.ttf", "DejaVuSansMono.ttf"):
        try:
            return ImageFont.truetype(str(p), size)
        except OSError:
            continue
    return ImageFont.load_default(size)


def atlas():
    f = font("JetBrainsMono-Medium.ttf", 13)
    out = np.zeros((len(CHARSET), CH, CW), np.float32)
    for i, c in enumerate(CHARSET):
        im = Image.new("L", (CW, CH))
        ImageDraw.Draw(im).text((CW / 2, CH / 2), c, font=f, fill=255, anchor="mm")
        out[i] = np.asarray(im) / 255
    return out


ATLAS = atlas()


def pixels(grid):
    ch = np.maximum(grid.ch, 0).reshape(ROWS, COLS)
    b = np.clip(grid.b * (grid.ch >= 0), 0, 1.6).reshape(ROWS, COLS)
    img = (ATLAS[ch] * b[..., None, None]).transpose(0, 2, 1, 3).reshape(ROWS * CH, COLS * CW)
    img = np.minimum(img, 1) ** 0.8
    glow = 0.55 * cv2.GaussianBlur(img, (0, 0), 5) + 0.35 * cv2.GaussianBlur(img, (0, 0), 18)
    img = np.clip(img + glow, 0, 1)
    rgb = img[..., None] * np.array([0.93, 0.95, 1.0])
    return (rgb * 255).astype(np.uint8)


# — the code panel: this very file, typed live —

PINK, RED, BLUE, PEACH = (255, 107, 139), (230, 57, 70), (130, 170, 255), (247, 169, 107)
WHITE, DIM, GREY = (226, 226, 230), (120, 120, 126), (88, 88, 94)
SRC = (HERE / "art.py").read_text().splitlines()
START = next(i for i, l in enumerate(SRC) if l.startswith("# — geometry"))
CPS, LH, PANEL = 165, 44, VIEW_H + 14


def colour(tt, val, nxt):
    if tt in Comment:
        return GREY
    if tt in String:
        return (205, 205, 210)
    if tt in Number:
        return PEACH
    if tt in Keyword or tt in Operator.Word:
        return PINK
    if tt in Name.Function or tt in Name.Builtin or (tt in Name and nxt.startswith("(")):
        return BLUE
    if val == "np":
        return (111, 168, 255)
    return WHITE if tt in Name else (200, 200, 205)


def tokens():
    toks = list(PythonLexer().get_tokens("\n".join(SRC)))
    lines, cur = [[]], None
    for j, (tt, val) in enumerate(toks):
        nxt = toks[j + 1][1] if j + 1 < len(toks) else ""
        for k, part in enumerate(val.split("\n")):
            if k:
                lines.append([])
            if part:
                lines[-1].append((part, colour(tt, part, nxt)))
    return lines


LINES = tokens()
COST = np.cumsum([0] + [len(l.strip()) + 3 for l in SRC[START:]])
F_CODE = font("JetBrainsMono-Regular.ttf", 28)
F_HUD = font("JetBrainsMono-Regular.ttf", 23)
CHAR_W = F_CODE.getlength("m")


def panel(d, t):
    typed = CPS * max(t - 0.2, 0)
    j = min(np.searchsorted(COST, typed, side="right") - 1, len(SRC) - START - 1)
    cur, k = START + j, int(typed - COST[j])
    target = cur - 7
    s = STATE["scroll"] = target if STATE["scroll"] is None else \
        STATE["scroll"] + (target - STATE["scroll"]) * 0.3
    for i in range(int(s) - 1, cur + 3):
        y = PANEL + 12 + (i - s) * LH
        if i < 0 or y < PANEL - LH or y > H:
            continue
        if i == cur:
            d.rectangle([0, y - 4, W, y + LH - 8], fill=(34, 13, 17))
        d.text((70, y), str(i + 1), font=F_CODE, fill=(150, 150, 156) if i == cur else (70, 70, 76),
               anchor="ra")
        if i > cur:
            continue
        limit = len(SRC[i]) - len(SRC[i].lstrip()) + k if i == cur else 10 ** 6
        x, used = 100, 0
        for txt, col in LINES[i]:
            txt = txt[:max(limit - used, 0)]
            d.text((x, y), txt, font=F_CODE, fill=col)
            x, used = x + CHAR_W * len(txt), used + len(txt)
        if i == cur:
            d.rectangle([x + 2, y + 2, x + 16, y + 33], fill=RED)


def compose(t):
    grid, rot, n_letters, n_glints = render(t)
    frame = np.zeros((H, W, 3), np.uint8)
    frame[:VIEW_H] = pixels(grid)
    frame[VIEW_H:] = (10, 10, 12)
    im = Image.fromarray(frame)
    d = ImageDraw.Draw(im)
    d.text((W - 24, 22), f"t {t:05.2f}s", font=F_HUD, fill=(232, 96, 112), anchor="ra")
    d.text((24, 1150), f"{HANDLE} · 2026", font=F_HUD, fill=DIM)
    d.text((24, 1182), f"rotation {rot:06.2f}°", font=F_HUD, fill=DIM)
    d.text((300, 1182), f"glints {n_glints:5d}", font=F_HUD, fill=DIM)
    d.text((24, 1214), f"letters {n_letters:,}", font=F_HUD, fill=DIM)
    d.text((14, 1262), "py art.py", font=F_HUD, fill=(150, 150, 156))
    d.text((W - 14, 1262), "running · 30 fps", font=F_HUD, fill=(150, 150, 156), anchor="ra")
    d.line([0, VIEW_H, W, VIEW_H], fill=(36, 36, 40), width=2)
    panel(d, t)
    out = np.asarray(im).copy()
    fade = np.linspace(1, 0, 70)[:, None, None]
    top = out[VIEW_H + 2:VIEW_H + 72].astype(float)
    out[VIEW_H + 2:VIEW_H + 72] = (top * (1 - fade) + np.array([10, 10, 12]) * fade).astype(np.uint8)
    return out


def main():
    if "--still" in sys.argv:
        for t in map(float, sys.argv[sys.argv.index("--still") + 1].split(",")):
            STATE["scroll"] = None
            Image.fromarray(compose(t)).save(f"still_{t:05.2f}.png")
        return
    out = sys.argv[1] if len(sys.argv) > 1 else "hourglass.mp4"
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264",
                           "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p", out],
                          stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)):
        ff.stdin.write(compose(i / FPS).tobytes())
    ff.stdin.close()
    ff.wait()


if __name__ == "__main__":
    main()
