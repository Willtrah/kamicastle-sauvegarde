"""Shared deterministic terrain heightfield & zone math for dbz_wasteland_v1 (4000x4000m).
Includes Catmull-Rom smoothed winding main canyon + western branch canyon,
organic radial-warped horizon mountain ring, stepped sandstone mesas, impact craters,
cave corridor, and accessible summit ramp.
"""
import math
from mathutils import Vector, noise

SEED = 7771986
MAP_MIN = -2000.0
MAP_MAX = 2000.0
CHUNK_SIZE = 1000.0
CHUNKS_PER_SIDE = 4

# Main winding canyon centerline across the full 4km span (SE -> NE)
CANYON_CONTROL = [
    (920.0, -2060.0),
    (740.0, -1480.0),
    (560.0, -920.0),
    (820.0, -410.0),
    (660.0, 90.0),     # Giant Arch crosses here!
    (510.0, 540.0),
    (790.0, 1020.0),
    (1060.0, 1520.0),
    (1310.0, 2060.0),
]

# Secondary western badland canyon tributary
WEST_CANYON_CONTROL = [
    (-1150.0, -1420.0),
    (-1020.0, -820.0),
    (-1180.0, -240.0),
    (-1040.0, 380.0),
    (-1240.0, 980.0),
    (-1480.0, 1580.0),
]


def _catmull_rom_samples(ctrl_pts, subdivs=12):
    pts = [ctrl_pts[0]] + list(ctrl_pts) + [ctrl_pts[-1]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        for s in range(subdivs):
            t = s / subdivs
            t2 = t * t
            t3 = t2 * t
            x = 0.5 * (
                (2.0 * p1[0])
                + (-p0[0] + p2[0]) * t
                + (2.0 * p0[0] - 5.0 * p1[0] + 4.0 * p2[0] - p3[0]) * t2
                + (-p0[0] + 3.0 * p1[0] - 3.0 * p2[0] + p3[0]) * t3
            )
            y = 0.5 * (
                (2.0 * p1[1])
                + (-p0[1] + p2[1]) * t
                + (2.0 * p0[1] - 5.0 * p1[1] + 4.0 * p2[1] - p3[1]) * t2
                + (-p0[1] + 3.0 * p1[1] - 3.0 * p2[1] + p3[1]) * t3
            )
            out.append((x, y))
    out.append(ctrl_pts[-1])
    return out


CANYON_SAMPLES = _catmull_rom_samples(CANYON_CONTROL, subdivs=10)
WEST_CANYON_SAMPLES = _catmull_rom_samples(WEST_CANYON_CONTROL, subdivs=10)

# Impact craters: (cx, cy, radius, depth, rim_height)
CRATERS = [
    (-600.0, -460.0, 135.0, 34.0, 17.0),   # Primary colossal meteor crater
    (-370.0, -640.0, 56.0, 15.0, 7.0),     # Secondary crater 1
    (-820.0, -290.0, 48.0, 13.0, 6.0),     # Secondary crater 2
    (360.0, -560.0, 52.0, 14.0, 6.5),      # Arena SE skirmish crater
    (-210.0, -410.0, 26.0, 7.5, 3.6),      # Small ki blast crater
    (280.0, 1080.0, 72.0, 18.0, 9.0),      # Northern highland crater
]

# Flat-topped mesas / plateaus integrated into terrain base: (cx, cy, rx, ry, rot_rad, height)
TERRAIN_MESAS = [
    (-280.0, 720.0, 185.0, 150.0, 0.25, 86.0),    # Hero Summit Mesa (goal)
    (-760.0, 820.0, 210.0, 170.0, -0.4, 114.0),   # Upper West Mesa
    (210.0, 880.0, 155.0, 128.0, 0.5, 72.0),      # Canyon Overlook Mesa
    (-980.0, -960.0, 235.0, 185.0, 0.15, 78.0),   # Southwest Badland Plateau
    (1120.0, -640.0, 225.0, 180.0, -0.3, 88.0),   # Southeast Canyon Rim Plateau
    (1180.0, 860.0, 210.0, 165.0, 0.22, 96.0),    # Northeast Badland Plateau
]

CAVE_CENTER = (-740.0, 110.0)


def smoothstep(edge0: float, edge1: float, x: float) -> float:
    if edge1 == edge0:
        return 0.0
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3.0 - 2.0 * t)


def fbm(x: float, y: float, octaves: int = 4, lacunarity: float = 2.05, gain: float = 0.5, seed_offset: float = 0.0) -> float:
    amp = 1.0
    freq = 1.0
    total = 0.0
    norm = 0.0
    for i in range(octaves):
        v = noise.noise(Vector((x * freq + seed_offset + i * 17.3, y * freq - seed_offset + i * 31.7, 0.37 * i)))
        total += v * amp
        norm += amp
        amp *= gain
        freq *= lacunarity
    return total / norm if norm > 0.0 else 0.0


def ridged_fbm(x: float, y: float, octaves: int = 4, seed_offset: float = 11.0) -> float:
    amp = 1.0
    freq = 1.0
    total = 0.0
    norm = 0.0
    for i in range(octaves):
        n = noise.noise(Vector((x * freq + seed_offset + i * 23.1, y * freq + i * 13.7, 1.13 * i)))
        r = 1.0 - abs(n)
        r = r * r
        total += r * amp
        norm += amp
        amp *= 0.5
        freq *= 2.1
    return total / norm if norm > 0.0 else 0.0


def dist_to_polyline(x: float, y: float, pts):
    best_d2 = 1e18
    best_t = 0.0
    total_segs = len(pts) - 1
    for i in range(total_segs):
        ax, ay = pts[i]
        bx, by = pts[i + 1]
        dx, dy = bx - ax, by - ay
        l2 = dx * dx + dy * dy
        if l2 < 1e-8:
            t = 0.0
        else:
            t = max(0.0, min(1.0, ((x - ax) * dx + (y - ay) * dy) / l2))
        px, py = ax + t * dx, ay + t * dy
        d2 = (x - px) ** 2 + (y - py) ** 2
        if d2 < best_d2:
            best_d2 = d2
            best_t = (i + t) / total_segs
    return math.sqrt(best_d2), best_t


def terrace_strata(h: float, step: float = 18.0, sharpness: float = 0.65) -> float:
    q = h / step
    base = math.floor(q)
    frac = q - base
    steep = smoothstep(0.15, 0.85, frac)
    blended = frac * (1.0 - sharpness) + steep * sharpness
    return (base + blended) * step


def terrain_height(x: float, y: float) -> float:
    """Continuous deterministic heightfield H(x, y) across [-2000, 2000]^2 (4km x 4km)."""
    # 1. Base desert undulations & gentle wind-blown dune ridges
    macro = fbm(x * 0.0010, y * 0.0010, octaves=4, seed_offset=3.1) * 18.0
    dune = fbm(x * 0.0055, y * 0.0055, octaves=3, seed_offset=41.7) * 3.5
    h = 2.5 + macro + dune

    # 2. Central Fighting Plain flattening mask (around (0,0), radius ~380 m)
    r_center = math.hypot(x * 0.92, y * 1.05)
    arena_flat = 1.0 - smoothstep(240.0, 460.0, r_center)
    gentle_arena = 1.8 + fbm(x * 0.008, y * 0.008, octaves=2, seed_offset=9.5) * 2.0
    h = h * (1.0 - arena_flat * 0.86) + gentle_arena * (arena_flat * 0.86)

    # 3. Terraced Flat-Topped Mesas
    for idx, (mx, my, rx, ry, rot, mheight) in enumerate(TERRAIN_MESAS):
        ca, sa = math.cos(-rot), math.sin(-rot)
        lx = ca * (x - mx) - sa * (y - my)
        ly = sa * (x - mx) + ca * (y - my)
        warp = fbm(x * 0.007, y * 0.007, octaves=3, seed_offset=80.0 + idx * 7.0) * 0.20
        ell = math.hypot(lx / rx, ly / ry) + warp
        mesa_mask = 1.0 - smoothstep(0.76, 1.05, ell)
        if mesa_mask > 0.001:
            top_detail = fbm(x * 0.02, y * 0.02, octaves=2, seed_offset=12.0) * 1.4
            target_h = mheight + top_detail
            h = max(h, h * (1.0 - mesa_mask) + target_h * mesa_mask)

    # Accessible ramp leading up to Hero Summit Mesa (-280, 720) from southeast
    ramp_d, ramp_t = dist_to_polyline(x, y, [(20.0, 440.0), (-90.0, 575.0), (-205.0, 675.0)])
    if ramp_d < 68.0:
        ramp_mask = 1.0 - smoothstep(26.0, 68.0, ramp_d)
        ramp_h = 8.0 + ramp_t * 78.0
        h = h * (1.0 - ramp_mask * 0.80) + ramp_h * (ramp_mask * 0.80)

    # 4. Main Sinuous Deep Canyon carving (East)
    cd, ct = dist_to_polyline(x, y, CANYON_SAMPLES)
    w_var = 62.0 + 22.0 * math.sin(ct * 16.0) + fbm(x * 0.006, y * 0.006, octaves=2, seed_offset=55.0) * 18.0
    if cd < w_var * 2.2:
        trench = 1.0 - smoothstep(w_var * 0.48, w_var * 1.48, cd)
        rim = smoothstep(w_var * 0.9, w_var * 1.35, cd) * (1.0 - smoothstep(w_var * 1.35, w_var * 2.1, cd))
        canyon_floor = -48.0 + fbm(x * 0.012, y * 0.012, octaves=3, seed_offset=19.0) * 4.0
        h = h + rim * 34.0
        h = h * (1.0 - trench) + canyon_floor * trench

    # Secondary Western Canyon carving
    wcd, wct = dist_to_polyline(x, y, WEST_CANYON_SAMPLES)
    ww_var = 50.0 + 16.0 * math.cos(wct * 12.0)
    if wcd < ww_var * 2.1:
        wtrench = 1.0 - smoothstep(ww_var * 0.45, ww_var * 1.45, wcd)
        wrim = smoothstep(ww_var * 0.9, ww_var * 1.35, wcd) * (1.0 - smoothstep(ww_var * 1.35, ww_var * 2.0, wcd))
        wfloor = -32.0 + fbm(x * 0.012, y * 0.012, octaves=2, seed_offset=77.0) * 3.0
        h = h + wrim * 24.0
        h = h * (1.0 - wtrench) + wfloor * wtrench

    # 5. Cave Ridge Barrier around (-740, 110) with carved pass depression for Cave Passage mesh
    dx_c = x - CAVE_CENTER[0]
    dy_c = y - CAVE_CENTER[1]
    ridge_ell = math.hypot(dx_c / 240.0, dy_c / 82.0) + fbm(x * 0.009, y * 0.009, octaves=2, seed_offset=99.0) * 0.16
    ridge_mask = 1.0 - smoothstep(0.45, 1.15, ridge_ell)
    if ridge_mask > 0.001:
        ridge_h = 84.0 + ridged_fbm(x * 0.007, y * 0.007, octaves=3) * 26.0
        h = max(h, h * (1.0 - ridge_mask) + ridge_h * ridge_mask)
    corridor_dist = abs(dx_c)
    if abs(dy_c) < 125.0 and corridor_dist < 62.0:
        corridor_mask = (1.0 - smoothstep(32.0, 62.0, corridor_dist)) * (1.0 - smoothstep(70.0, 125.0, abs(dy_c)))
        floor_h = 4.5 + fbm(x * 0.014, y * 0.014, octaves=2) * 0.8
        h = h * (1.0 - corridor_mask) + floor_h * corridor_mask

    # 6. Impact Craters (bowls + raised jagged rims)
    for idx, (cx, cy, rad, depth, rim_h) in enumerate(CRATERS):
        dist = math.hypot(x - cx, y - cy)
        ang = math.atan2(y - cy, x - cx)
        radial_noise = fbm(math.cos(ang) * 2.2 + idx, math.sin(ang) * 2.2 + idx, octaves=3) * 0.16
        nd = dist / rad + radial_noise * 0.35
        if nd < 1.8:
            bowl = 1.0 - smoothstep(0.15, 0.96, nd)
            rim = math.exp(-((nd - 1.0) / 0.20) ** 2) * rim_h
            h = h - bowl * depth + rim

    # 7. Organic Radial-Warped Horizon Mountain Ring (outer badlands R > 1180..2000m)
    r_radial = math.hypot(x * 0.96, y * 0.98)
    ang_r = math.atan2(y, x)
    spur_warp = (
        fbm(x * 0.0013, y * 0.0013, octaves=3, seed_offset=64.0) * 340.0
        + math.sin(ang_r * 5.0 + 0.8) * 105.0
        + math.cos(ang_r * 3.0 - 0.5) * 85.0
    )
    r_eff = r_radial + spur_warp
    if r_eff > 1180.0:
        ring_t = smoothstep(1180.0, 2020.0, r_eff)
        mtn_noise = ridged_fbm(x * 0.0018, y * 0.0018, octaves=4, seed_offset=27.0)
        strata_mtn = terrace_strata(mtn_noise * 360.0 + 55.0, step=30.0, sharpness=0.6)
        canyon_protect = 1.0 - smoothstep(55.0, 150.0, cd)
        h += ring_t * strata_mtn * (1.0 - canyon_protect * 0.88)

    # 8. Subtle geological terracing on steep mid-elevations
    if h > 24.0:
        blend = smoothstep(24.0, 58.0, h) * 0.36
        h = h * (1.0 - blend) + terrace_strata(h, step=16.0, sharpness=0.55) * blend

    return h


def terrain_normal(x: float, y: float, eps: float = 2.5) -> Vector:
    hx1 = terrain_height(x + eps, y)
    hx0 = terrain_height(x - eps, y)
    hy1 = terrain_height(x, y + eps)
    hy0 = terrain_height(x, y - eps)
    n = Vector((hx0 - hx1, hy0 - hy1, 2.0 * eps))
    n.normalize()
    return n


def terrain_slope_deg(x: float, y: float) -> float:
    n = terrain_normal(x, y)
    return math.degrees(math.acos(max(-1.0, min(1.0, n.z))))
