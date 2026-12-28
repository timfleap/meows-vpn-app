"""Оживление картины: объёмная камера по карте глубины, ветер, дождь, искры, снег, туман. Кадр 1080x1920."""
import numpy as np, cv2
W, H = 1080, 1920; X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); rng = np.random.default_rng(7)
def noise(w, h, s, seed): r = np.random.default_rng(seed); n = sum(cv2.resize(r.random((max(2, int(h / s * 2 ** i)), max(2, int(w / s * 2 ** i)))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) / 2 ** i for i in range(4)); return (n - n.min()) / (n.max() - n.min())
FOG = noise(W * 2, H, 700, 3); FLOW = [noise(W, H, 260, s) - .5 for s in (5, 6)]; GRAIN = [cv2.GaussianBlur(np.random.default_rng(s).normal(0, 1, (H, W)).astype(np.float32), (0, 0), .8) for s in range(6)]
def blob(*p):   # пятна (x, y, rx, ry, сила) в долях кадра: где дует ветер
    m = np.zeros((H, W), np.float32)
    for x, y, a, b, k in p: m = np.maximum(m, k * np.exp(-(((X / W - x) / a) ** 2 + ((Y / H - y) / b) ** 2)))
    return m
def fit(im, up=True):
    h, w = im.shape[:2]; k = max(W / w, H / h); im = cv2.resize(im, (int(np.ceil(w * k)), int(np.ceil(h * k))), interpolation=cv2.INTER_LANCZOS4 if up else cv2.INTER_CUBIC); y, x = (im.shape[0] - H) // 2, (im.shape[1] - W) // 2; return im[y:y + H, x:x + W]
class Shot:
    def __init__(s, img, depth, *, cam=(0, 0, 1.06, 1.14), par=34, wind=None, amp=9, clouds=0, sky=.18, red=.35, fx=(), pivot=(.5, .45), gain=1., cut=.42):
        im = fit(cv2.imread(img)).astype(np.float32) / 255; b = cv2.GaussianBlur(im, (0, 0), 1.6); s.im = np.clip(im + .55 * (im - b), 0, 1)
        d = fit(np.load(depth).astype(np.float32), False); d = (d - d.min()) / (d.max() - d.min()); s.d = cv2.GaussianBlur(d, (0, 0), 5)
        # два слоя: ближний план с мягким краем и фон, дорисованный под ним
        m = cv2.GaussianBlur((cv2.dilate(d, np.ones((5, 5))) > cut).astype(np.float32), (0, 0), 1.6); s.m = m; q = (W // 4, H // 4); hole = cv2.dilate((cv2.resize(m, q) > .02).astype(np.uint8), np.ones((5, 5)))
        fill = lambda v, w: cv2.GaussianBlur(v * w, (0, 0), 40) / (cv2.GaussianBlur(w, (0, 0), 40) + 1e-4); s.df = m * s.d + (1 - m) * fill(d, m); s.db = (1 - m) * s.d + m * np.minimum(fill(d, 1 - m), cut)
        b = cv2.inpaint((cv2.resize(s.im, q, interpolation=cv2.INTER_AREA) * 255).astype(np.uint8), hole, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255; h = cv2.GaussianBlur(cv2.resize(hole.astype(np.float32), (W, H)), (0, 0), 3)[..., None]; s.bg = s.im * (1 - h) + cv2.resize(b, (W, H), interpolation=cv2.INTER_CUBIC) * h
        s.cam, s.par, s.wind, s.amp, s.clouds, s.red, s.fx, s.pivot, s.gain = cam, par, wind, amp, clouds, red, fx, pivot, gain; s.far = np.clip((sky - s.d) / sky, 0, 1); s.near = np.clip((s.d - .3) / .5, 0, 1)
    def warp(s, d, t, T, e, sky):
        dx, dy, z0, z1 = s.cam; z = z0 + (z1 - z0) * e; px, py = s.pivot[0] * W, s.pivot[1] * H; dep = d - .5; zz = z * (1 + dep * (z1 - z0) * e * 1.4); mx = (X - px) / zz + px + dep * s.par * dx * (e - .5) * 2; my = (Y - py) / zz + py + dep * s.par * dy * (e - .5) * 2
        if s.wind is not None: ph = X * .012 + Y * .017; w = s.wind * s.amp; mx = mx + w * (np.sin(ph - T * 7.5) + .5 * np.sin(ph * 2.3 - T * 12)); my = my + w * .45 * np.sin(ph * 1.4 - T * 9)
        if s.clouds and sky: mx = mx - s.far * s.clouds * t + s.far * FLOW[0] * min(46, s.clouds) * np.sin(T * .9); my = my + s.far * FLOW[1] * min(40, s.clouds) * np.sin(T * .8 + 1)
        return mx.astype(np.float32), my.astype(np.float32)
    def frame(s, t, dur, T, i):
        k = t / dur; e = k * k * (3 - 2 * k) * .5 + k * .5; r = lambda im, p: cv2.remap(im, *p, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT); p = s.warp(s.df, t, T, e, False); a = np.clip(r(s.m, p), 0, 1)[..., None]
        o = r(s.bg, s.warp(s.db, t, T, e, True)) * (1 - a) + r(s.im, p) * a
        for f in s.fx: o = f(o, t, T, s)
        return grade(o, s.red, T, i, s.gain)
def grade(o, red, T, i, gain):   # холодные тени, багровый свет, виньетка, зерно
    o = np.clip(o * gain, 0, 1); l = (o @ np.array([.11, .59, .3], np.float32))[..., None]; hot = np.clip((l - .22) / .5, 0, 1); tint = np.array([.30, .27, 1.18], np.float32)
    warm = np.clip((o[..., 2:3] - o[..., 0:1]) * 3 + .25, 0, 1); o = o * (1 - red * hot * warm) + l * tint * red * hot * warm; o = o + (1 - hot) * np.array([.030, .014, -.004], np.float32)
    o = np.clip(o, 0, 1); o = o * o * (3 - 2 * o) * .45 + o * .55; v = 1 - .55 * np.clip((((X / W - .5) / .75) ** 2 + ((Y / H - .47) / .72) ** 2) - .25, 0, 1); return np.clip(o * v[..., None] * (1 + .025 * np.sin(T * 11) * red) + GRAIN[i % 6][..., None] * .014, 0, 1)
def _add(o, m, c, a): return np.clip(o + m[..., None] * np.array(c, np.float32) * a, 0, 1)
def rain(a=.5, n=170, slant=.16):
    P = rng.random((n, 4))
    def f(o, t, T, s):
        m = np.zeros((H, W), np.float32)
        for x, y, z, _ in P: L = 40 + 110 * z; yy = ((y + T * (1.5 + z)) % 1.15) * H - 80; xx = (x * 1.3 * W - yy * slant) % (W + 100); cv2.line(m, (int(xx), int(yy)), (int(xx - L * slant), int(yy + L)), .25 + .5 * float(z), 1 + int(z * 2), cv2.LINE_AA)
        return _add(o, cv2.GaussianBlur(m, (0, 0), 1.1), (.85, .8, .95), a)
    return f
def embers(n=70, a=1., c=(.12, .45, 1.)):
    P = rng.random((n, 5))
    def f(o, t, T, s):
        m = np.zeros((H, W), np.float32)
        for x, y, z, p, q in P: yy = ((y - T * (.12 + .25 * z)) % 1.1) * H; xx = (x * W + 70 * np.sin(T * (1 + p) + q * 6) + T * 90 * z) % W; cv2.circle(m, (int(xx), int(yy)), int(1 + 4 * z * z), .5 + .5 * float(np.sin(T * 9 + q * 20)) ** 2, -1, cv2.LINE_AA)
        return _add(_add(o, cv2.GaussianBlur(m, (0, 0), 9), c, 1.6 * a), m, (.5, .8, 1.), a)
    return f
def snow(n=130, a=.8, wind=.12):
    P = rng.random((n, 5))
    def f(o, t, T, s):
        m = np.zeros((H, W), np.float32)
        for x, y, z, p, q in P: yy = ((y + T * (.10 + .22 * z)) % 1.05) * H; xx = (x * W + 40 * np.sin(T * (1 + p) + q * 6) - T * W * wind * (.5 + z)) % W; cv2.circle(m, (int(xx), int(yy)), int(1 + 6 * z ** 3), .45 + .5 * float(1 - z), -1, cv2.LINE_AA)
        return _add(o, cv2.GaussianBlur(m, (0, 0), 1.6), (.95, .92, 1.), a)
    return f
def fog(a=.35, v=70, y0=.45, c=(.42, .34, .62)):
    ramp = np.clip((Y / H - y0) / .3, 0, 1) * np.clip((1.1 - Y / H) / .25, 0, 1)
    def f(o, t, T, s): x = int((T * v) % W); m = np.clip(FOG[:, x:x + W] - .38, 0, 1) * 1.6 * ramp * (1 - .75 * s.near); m = m[..., None] * a; return o * (1 - m) + np.array(c, np.float32) * m
    return f
def glow(x, y, r, a=.35, c=(.12, .16, 1.), hz=1.3):   # дышащий багровый свет
    m = np.exp(-(((X / W - x) * W) ** 2 + ((Y / H - y) * H) ** 2) / r ** 2)
    return lambda o, t, T, s: _add(o, m, c, a * (.75 + .25 * np.sin(T * hz * 6.28) + .12 * np.sin(T * 17)))
def flash(at, a=.8, d=5.): return lambda o, t, T, s: o + (1 - o) * a * float(np.exp(-(t - at) * d)) if t >= at else o
