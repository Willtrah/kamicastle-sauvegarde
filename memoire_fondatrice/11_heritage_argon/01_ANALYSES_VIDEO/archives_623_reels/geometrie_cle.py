# — geometry: an ornate golden key, bow on top —

BOW_Y, BOW_R, BOW_T = 0.62, 0.36, 0.065
SHAFT_R, SHAFT_TOP, SHAFT_END = 0.048, 0.20, -1.02
BIT_T = 0.045
BOW, ORN, SHAFT, BIT = 0, 1, 2, 3
PILLAR, GLASS = SHAFT, -1            # no glass in a key


def revolve(r_of_y, y0, y1, ny, nth):
    y, a = [g.ravel() for g in np.meshgrid(
        np.linspace(y0, y1, ny), np.linspace(0, TAU, nth, endpoint=False))]
    r = r_of_y(y)
    dr = (r_of_y(y + 1e-3) - r_of_y(y - 1e-3)) / 2e-3
    p = np.stack([r * np.cos(a), y, r * np.sin(a)], 1)
    n = np.stack([np.cos(a), -dr, np.sin(a)], 1)
    return p, n / np.linalg.norm(n, axis=1, keepdims=True), a


def torus(cy, R, r, nu, nv):
    """a ring facing the camera: the bow"""
    u, v = [g.ravel() for g in np.meshgrid(
        np.linspace(0, TAU, nu, endpoint=False),
        np.linspace(0, TAU, nv, endpoint=False))]
    n = np.stack([np.cos(v) * np.cos(u), np.cos(v) * np.sin(u), np.sin(v)], 1)
    p = np.stack([(R + r * np.cos(v)) * np.cos(u),
                  cy + (R + r * np.cos(v)) * np.sin(u), r * np.sin(v)], 1)
    return p, n, u


def ball(c, rad, n1=40, n2=24):
    """a bead of gold"""
    a, b = [g.ravel() for g in np.meshgrid(
        np.linspace(0, TAU, n1, endpoint=False), np.linspace(0.05, np.pi - 0.05, n2))]
    n = np.stack([np.sin(b) * np.cos(a), np.cos(b), np.sin(b) * np.sin(a)], 1)
    return np.asarray(c) + rad * n, n, a


def tube(a, b, rad, nl=120, nt=20):
    """a spoke between two points"""
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = (b - a) / np.linalg.norm(b - a)
    e1 = np.cross(d, [0, 0, 1.0])
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(d, e1)
    s, th = [g.ravel() for g in np.meshgrid(
        np.linspace(0, 1, nl), np.linspace(0, TAU, nt, endpoint=False))]
    n = np.cos(th)[:, None] * e1 + np.sin(th)[:, None] * e2
    return a + s[:, None] * (b - a) + rad * n, n, th


def slab(x0, x1, y0, y1, step=0.006):
    """a flat bit of metal: six faces, one normal per face"""
    P, N = [], []
    xs, ys = np.arange(x0, x1, step), np.arange(y0, y1, step)
    zs = np.arange(-BIT_T, BIT_T, step)
    for z, nz in ((BIT_T, 1), (-BIT_T, -1)):
        x, y = [g.ravel() for g in np.meshgrid(xs, ys)]
        P.append(np.stack([x, y, 0 * x + z], 1)), N.append(np.tile([0, 0, nz], (len(x), 1)))
    for x, nx in ((x0, -1), (x1, 1)):
        y, z = [g.ravel() for g in np.meshgrid(ys, zs)]
        P.append(np.stack([0 * y + x, y, z], 1)), N.append(np.tile([nx, 0, 0], (len(y), 1)))
    for y, ny in ((y0, -1), (y1, 1)):
        x, z = [g.ravel() for g in np.meshgrid(xs, zs)]
        P.append(np.stack([x, 0 * x + y, z], 1)), N.append(np.tile([0, ny, 0], (len(x), 1)))
    p = np.concatenate(P)
    return p, np.concatenate(N).astype(float), np.arctan2(p[:, 1], p[:, 0])


def build():
    P, N, A, K, I = [], [], [], [], []

    def add(p, n, a, kind, pid=0):
        P.append(p), N.append(n), A.append(a)
        K.append(np.full(len(p), kind)), I.append(np.full(len(p), pid))

    add(*torus(BOW_Y, BOW_R, BOW_T, 420, 48), BOW, 0)
    add(*torus(BOW_Y, 0.16, 0.034, 220, 28), BOW, 1)
    for k in range(4):                          # four spokes, a quatrefoil
        q = np.pi / 4 + k * np.pi / 2
        a = [0.18 * np.cos(q), BOW_Y + 0.18 * np.sin(q), 0]
        b = [0.31 * np.cos(q), BOW_Y + 0.31 * np.sin(q), 0]
        add(*tube(a, b, 0.026), BOW, 1)
    for k in range(8):                          # eight beads round the bow
        q = np.pi / 8 + k * np.pi / 4
        c = [0.47 * np.cos(q), BOW_Y + 0.47 * np.sin(q), 0]
        add(*ball(c, 0.045), ORN, k)
    add(*ball([0, BOW_Y + 0.52, 0], 0.07), ORN, 8)   # the crown bead
    collar = lambda y: SHAFT_R + 0.045 * np.exp(-((y - 0.23) / 0.035) ** 2)
    add(*revolve(collar, 0.14, 0.33, 120, 90), SHAFT, 1)
    add(*revolve(lambda y: SHAFT_R + 0 * y, SHAFT_END, SHAFT_TOP, 380, 60), SHAFT, 0)
    add(*ball([0, SHAFT_END, 0], SHAFT_R * 1.1), SHAFT, 0)
    for x0, x1, y0, y1 in ((0.04, 0.20, -0.98, -0.60), (0.20, 0.38, -0.98, -0.88),
                           (0.20, 0.31, -0.80, -0.72), (0.20, 0.40, -0.68, -0.60)):
        add(*slab(x0, x1, y0, y1), BIT, 0)
    return [np.concatenate(x) for x in (P, N, A, K, I)]


PTS, NRM, ANG, KIND, PID = build()
SEED = np.random.default_rng(7).random(len(PTS))


# — time: build from the bow to the teeth, then turn —

DONE = 7.6


def draw_order():
    """the bow sweeps round from the top, the beads pop in,
    the collar closes, the shaft runs down, the teeth fill in"""
    p, k = PTS, KIND
    s = ((np.arctan2(p[:, 1] - BOW_Y, p[:, 0]) - np.pi / 2) % TAU) / TAU
    bow_t = np.where(PID == 0, 0.3 + 2.0 * s, 1.6 + 1.0 * s)
    orn_t = 2.4 + 0.12 * PID
    shaft_t = np.where(PID == 1, 3.4 + 0.5 * (0.33 - p[:, 1]) / 0.19,
                       3.9 + 1.7 * (SHAFT_TOP - p[:, 1]) / (SHAFT_TOP - SHAFT_END))
    bit_t = 5.7 + 1.6 * (p[:, 0] - 0.04) / 0.36 + 0.2 * (p[:, 1] + 0.98) / 0.38
    return np.select([k == BOW, k == ORN, k == SHAFT], [bow_t, orn_t, shaft_t], bit_t)


T0 = draw_order()


def spin(t):
    u = max(t - DONE, 0)
    return TAU / 12 * (u - 1.2 * (1 - np.exp(-u / 1.2)))


def lights(t):
    key = np.array([-0.45, 0.75, 0.55])
    rim = np.array([np.cos(t * 0.9), 0.5, np.sin(t * 0.9)])
    return key / np.linalg.norm(key), rim / np.linalg.norm(rim)


def sand(t):
    """no sand in a key: nothing pours"""
    z = np.zeros((0, 3))
    return z, z, z


