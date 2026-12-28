"""python render.py — весь ролик в out/peter.mp4; python render.py 0.5 3 … — отдельные кадры листом out/look.jpg. Картины лежат в PAINT/img."""
import os, sys, subprocess
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont
from anim import *
from plan import CUTS, SAY, TOT
PAINT = os.environ.get("PAINT", "/home/user/paint"); I = lambda n: (f"{PAINT}/img/{n}.png", f"{PAINT}/img/{n}.npy"); FPS = 25; cv2.setNumThreads(1)
class Clip:   # живой клип из vid.py: увеличение, резкость мазка, лёгкие дождь/искры/снег и общий цвет
    def __init__(s, name, fx=(), red=.35, push=.03, start=2, zoom=1.01, top=.42): s.v = np.load(f"{PAINT}/vid/{name}.npy", mmap_mode="r"); s.fx, s.red, s.push, s.start, s.zoom, s.top, s.near = fx, red, push, start, zoom, top, np.zeros((H, W), np.float32)
    def frame(s, t, dur, T, i):
        k = min(len(s.v) - 1, s.start + round(t * FPS)); im = cv2.resize(s.v[k][..., ::-1], (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32) / 255; z = s.zoom + s.push * t / dur; im = cv2.warpAffine(im, np.float32([[z, 0, W * (1 - z) / 2], [0, z, H * (1 - z) * s.top]]), (W, H), flags=cv2.INTER_CUBIC)
        o = np.clip(im + .7 * (im - cv2.GaussianBlur(im, (0, 0), 1.8)), 0, 1)
        for f in s.fx: o = f(o, t, T, s)
        return grade(o, s.red, T, i, 1.04)
MAKE = {
    "marsh": lambda: Clip("marsh-1", [rain(.3), glow(.82, .24, 420, .25)], .5), "face": lambda: Clip("face-1", [rain(.35, 90), embers(26, .5), flash(0, .18, 9)], .3),
    "map": lambda: Clip("map-1", [embers(14, .4)], .2, .06), "men": lambda: Clip("men-1", [rain(.45, 190, .2)], .4), "eyes": lambda: Clip("eyes-1", [embers(80, .8), flash(0, .18, 9)], .4, .15, 0, 1.05, 1),
    "ship": lambda: Clip("ship-2", [rain(.25), flash(0, .45, 8)], .4, .05, 1, 1.03, .9), "city": lambda: Clip("city-1", [snow(90, .6, .05), flash(0, .3, 8)], .3, .04)}
SHOTS = {}
F = lambda z, b=700: [ImageFont.truetype(f"{PAINT}/font/playfair-display-sc-{s}-{b}-normal.ttf", z) for s in ("cyrillic", "latin")]
def words(o, name, t, dur):   # спокойная надпись антиквой: проявляется и гаснет
    a = float(np.clip(t / .35, 0, 1) * np.clip((dur - t) / .2, 0, 1)); top, low = SAY[name]; im = Image.new("L", (W, H)); d = ImageDraw.Draw(im)
    for s, y, z in [(top, 1335, 104)] + [(q, 1455 + 84 * j, 66) for j, q in enumerate(low.split('\n'))]:
        f = F(z); L = [(c, f[0] if c.lower() in "абвгдеёжзийклмнопрстуфхцчшщъыьэюя" else f[1]) for c in s]; w = sum(q.getlength(c) + 2 for c, q in L); assert w < 980, (s, w); x = (W - w) / 2
        for c, q in L: d.text((x, y), c, font=q, fill=255, anchor="ls"); x += q.getlength(c) + 2
    m = np.asarray(im, np.float32) / 255; sh = np.clip(cv2.GaussianBlur(m, (0, 0), 16) * 1.9 + cv2.GaussianBlur(m, (0, 0), 5) * .7, 0, 1)[..., None] * a * .8; m = m[..., None] * a; return o * (1 - sh) * (1 - m) + np.array([.86, .94, 1.], np.float32) * m
def frame(i):
    T = i / FPS; k = max(j for j, (_, s) in enumerate(CUTS) if T >= s - 1e-6); n, s = CUTS[k]; e = CUTS[k + 1][1] if k + 1 < len(CUTS) else TOT
    if n not in SHOTS: SHOTS.clear(); SHOTS[n] = MAKE[n]()
    o = words(SHOTS[n].frame(T - s, e - s, T, i), n, T - s, e - s) * min(1, (T + .25) / .3, max(0, (TOT - T) / .5)); return (np.clip(o, 0, 1) * 255).astype(np.uint8)
def part(j):
    a, b = j; p = subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -c:v libx264 -crf 12 -preset veryfast -threads 1 -pix_fmt yuv420p out/p{a:04d}.mp4".split(), stdin=subprocess.PIPE)
    for i in range(a, b): p.stdin.write(frame(i).tobytes())
    p.stdin.close(); p.wait(); return f"out/p{a:04d}.mp4"
if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1:]: q = [cv2.resize(frame(round(float(x) * FPS)), (360, 640), interpolation=cv2.INTER_AREA) for x in sys.argv[1:]]; q += [q[0] * 0] * (-len(q) % 5); cv2.imwrite("out/look.jpg", np.vstack([np.hstack(q[r:r + 5]) for r in range(0, len(q), 5)])); sys.exit()
    N = round(TOT * FPS); c = [round(s * FPS) for _, s in CUTS] + [N]
    with Pool(4) as p: r = p.map(part, list(zip(c, c[1:])), chunksize=1)
    open("out/list.txt", "w").write("".join(f"file {os.path.basename(x)}\n" for x in r))
    subprocess.run("ffmpeg -v error -y -f concat -i out/list.txt -i out/mix.wav -c:v libx264 -crf 19 -maxrate 9M -bufsize 14M -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/peter.mp4".split(), check=True)
