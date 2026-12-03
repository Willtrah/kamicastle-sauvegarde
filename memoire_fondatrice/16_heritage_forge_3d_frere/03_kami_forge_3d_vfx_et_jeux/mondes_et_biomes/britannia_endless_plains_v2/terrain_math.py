"""Deterministic source-space terrain and route math for Britannia slice."""
import math
import random

SEED = 7319
MAP_MIN = -125.0
MAP_MAX = 125.0
CHUNK_SIZE = 125.0


def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))


def smoothstep(a, b, x):
    t = clamp((x - a) / max(1e-9, b - a))
    return t * t * (3.0 - 2.0 * t)


def _hash(ix, iy, seed=SEED):
    n = ix * 374761393 + iy * 668265263 + seed * 1442695041
    n = (n ^ (n >> 13)) * 1274126177
    return ((n ^ (n >> 16)) & 0xFFFFFFFF) / 4294967295.0


def value_noise(x, y, seed_offset=0):
    ix, iy = math.floor(x), math.floor(y)
    fx, fy = x - ix, y - iy
    sx, sy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    s = SEED + int(seed_offset * 7919)
    a = _hash(ix, iy, s)
    b = _hash(ix + 1, iy, s)
    c = _hash(ix, iy + 1, s)
    d = _hash(ix + 1, iy + 1, s)
    return ((a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy) * 2.0 - 1.0


def fbm(x, y, octaves=5, seed_offset=0.0):
    total = 0.0
    amp = 0.5
    freq = 1.0
    norm = 0.0
    for i in range(octaves):
        total += value_noise(x * freq, y * freq, seed_offset + i * 11.31) * amp
        norm += amp
        freq *= 2.03
        amp *= 0.5
    return total / max(norm, 1e-9)


def ridged(x, y, octaves=4, seed_offset=0.0):
    return 1.0 - abs(fbm(x, y, octaves, seed_offset))


def river_center(x):
    return -12.0 + math.sin((x + 42.0) * 0.023) * 17.0 + math.sin((x - 20.0) * 0.057) * 4.5


def river_width(x):
    return 4.8 + 1.15 * math.sin(x * 0.031 + 0.7)


PATH = [(-98.0, -88.0), (-68.0, -52.0), (-42.0, -4.0), (-7.0, 24.0),
        (25.0, 38.0), (55.0, 62.0), (86.0, 82.0)]


def dist_to_polyline(x, y, points=PATH):
    best = 1e18
    best_t = 0.0
    for i in range(len(points) - 1):
        ax, ay = points[i]
        bx, by = points[i + 1]
        dx, dy = bx - ax, by - ay
        l2 = dx * dx + dy * dy
        t = 0.0 if l2 == 0 else clamp(((x - ax) * dx + (y - ay) * dy) / l2)
        px, py = ax + dx * t, ay + dy * t
        d = math.hypot(x - px, y - py)
        if d < best:
            best = d
            best_t = (i + t) / (len(points) - 1)
    return best, best_t


def terrain_height(x, y):
    # Macro rolling plains, anisotropic so hills feel geological rather than uniformly noisy.
    h = 4.2
    h += fbm((x + 30.0) * 0.0065, (y - 10.0) * 0.0050, 5, 1.1) * 10.0
    h += fbm((x - y) * 0.013, (x + y) * 0.008, 3, 6.7) * 2.2
    h += math.sin((x + 35.0) * 0.018) * 1.8

    # Crown Arena: a broad, gently crowned combat meadow.
    ar = math.hypot((x + 8.0) / 1.1, (y - 24.0) / 0.9)
    arena = 1.0 - smoothstep(27.0, 47.0, ar)
    crown = 5.8 + fbm(x * 0.026, y * 0.026, 2, 17.0) * 0.55
    h = h * (1.0 - arena * 0.82) + crown * arena * 0.82

    # Highwatch shelf and northern geological uplift.
    north = smoothstep(48.0, 112.0, y)
    shelf_shape = (0.62 + 0.38 * ridged(x * 0.009, y * 0.007, 4, 25.0))
    h += north * shelf_shape * 25.0
    east_wall = smoothstep(48.0, 105.0, x) * smoothstep(35.0, 92.0, y)
    h += east_wall * (11.0 + ridged(x * 0.015, y * 0.013, 3, 42.0) * 10.0)

    # Accessible southwest-to-northeast route is softened rather than flattened unnaturally.
    pd, pt = dist_to_polyline(x, y)
    if pd < 8.5:
        route_h = 2.0 + pt * 25.0 + math.sin(pt * math.pi * 2.0) * 1.5
        mask = 1.0 - smoothstep(3.2, 8.5, pd)
        h = h * (1.0 - mask * 0.62) + route_h * mask * 0.62

    # Silverrun: shallow carved banks and a descending bed.
    ry = river_center(x)
    d = abs(y - ry)
    rw = river_width(x)
    bank = 1.0 - smoothstep(rw * 0.65, rw * 2.8, d)
    bed = 1.0 - smoothstep(rw * 0.15, rw * 0.95, d)
    flow = 1.4 - (x + 125.0) / 250.0 * 2.4
    h -= bank * 1.9
    h = h * (1.0 - bed * 0.88) + flow * bed * 0.88

    # Restrained drainage-like cuts near the highlands.
    gully = abs(math.sin((x * 0.019 + y * 0.011) + fbm(x * 0.018, y * 0.018, 2, 88.0)))
    gmask = smoothstep(55.0, 118.0, y) * (1.0 - smoothstep(0.03, 0.18, gully))
    h -= gmask * 2.6
    return h


def normal(x, y, eps=0.65):
    hx0, hx1 = terrain_height(x - eps, y), terrain_height(x + eps, y)
    hy0, hy1 = terrain_height(x, y - eps), terrain_height(x, y + eps)
    nx, ny, nz = hx0 - hx1, hy0 - hy1, 2.0 * eps
    length = math.sqrt(nx * nx + ny * ny + nz * nz)
    return nx / length, ny / length, nz / length


def slope_deg(x, y):
    return math.degrees(math.acos(clamp(normal(x, y)[2], -1.0, 1.0)))


def route_check(start=(-92.0, -88.0), goal=(83.0, 79.0), step=3.0, max_slope=42.0):
    import heapq
    def cell(p): return (round(p[0] / step), round(p[1] / step))
    def world(c): return c[0] * step, c[1] * step
    sc, gc = cell(start), cell(goal)
    queue = [(0.0, sc)]
    came = {sc: None}
    score = {sc: 0.0}
    iterations = 0
    while queue and iterations < 90000:
        iterations += 1
        _, cur = heapq.heappop(queue)
        if abs(cur[0] - gc[0]) <= 1 and abs(cur[1] - gc[1]) <= 1:
            path = []
            while cur is not None:
                path.append(world(cur))
                cur = came[cur]
            return True, list(reversed(path)), iterations
        cx, cy = world(cur)
        ch = terrain_height(cx, cy)
        for dx, dy in ((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
            nxt = cur[0] + dx, cur[1] + dy
            nx, ny = world(nxt)
            if nx < MAP_MIN + 2 or nx > MAP_MAX - 2 or ny < MAP_MIN + 2 or ny > MAP_MAX - 2:
                continue
            nh = terrain_height(nx, ny)
            dist = math.hypot(nx - cx, ny - cy)
            slope = math.degrees(math.atan2(abs(nh - ch), dist))
            if slope > max_slope:
                continue
            river_d = abs(ny - river_center(nx))
            if river_d < river_width(nx) * 0.7 and not (-2.0 < nx < 14.0):
                continue
            new = score[cur] + dist + slope * 0.12
            if new < score.get(nxt, 1e18):
                score[nxt] = new
                came[nxt] = cur
                heapq.heappush(queue, (new + math.hypot(goal[0] - nx, goal[1] - ny), nxt))
    return False, [], iterations


def seeded_rng(offset=0):
    return random.Random(SEED + offset * 1009)
