"""Звук пробы: начало готового микса части 1 + щелчок часов, мягкий удар на каждой склейке и звуковой знак Бабайки."""
import re, sys, wave
sys.path.insert(0, "../06-last-call")
from synth import *
TOTAL, CUT = 36.8, 33.25; N = int(TOTAL * SR); raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "../06-last-call/out/mix.wav", "-t", str(CUT), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
old = np.frombuffer(raw, "<f4").reshape(-1, 2).T.astype(float); mix = np.zeros((2, N)); n = old.shape[1]; k = int(.12 * SR); old[:, -k:] *= np.linspace(1, 0, k); mix[:, :n] = old
def add(at, x, v=1., pan=0.): i = int(at * SR); x = x[:N - i]; mix[0, i:i + len(x)] += x * v * min(1, 1 - pan); mix[1, i:i + len(x)] += x * v * min(1, 1 + pan)
def wide(at, x, v, d=2.6, br=5000): add(at, verb(x, d, br, 1), v, -1); add(at, verb(x, d, br, 2), v, 1)
def drum(): t = tl(.5); return fade(np.tanh(1.6 * glide(46 + 60 * np.exp(-t * 26)) * np.exp(-t * 9)) + .16 * noise(.5, 200, 1800) * np.exp(-t * 60), .002, .1)
def clack(): t = tl(.09); return noise(.09, 900, 7000) * np.exp(-t * 90) + .8 * np.sin(2 * np.pi * 210 * t) * np.exp(-t * 60)
def bell(f, d=2.2): t = tl(d); return sum(a * np.sin(2 * np.pi * f * q * t) * np.exp(-t * w) for q, a, w in ((1, 1, 2.6), (2.01, .45, 4), (4.07, .28, 8), (6.8, .12, 14)))  # музыкальная шкатулка
plan = {a: float(b) for a, b in re.findall(r"\['(\w+)', ([\d.]+)\]", open("src/main.js").read())}
for s, t in plan.items():
    if t and s != "sting": add(t - .01, drum(), .2)
add(1.72, clack(), .1); add(1.95, clack(), .34); add(1.96, drum(), .34)
for q, p in ((17.4, -.4), (17.7, .4), (18.02, 0)): add(q, drum(), .17, p)
# знак канала: темнота, щёлк глазами, скрип улыбки, удар и три ноты сломанной шкатулки
add(CUT, fade(cluster(3.5, 41), .05, 1.2), .2); add(CUT, boom(2.2), .3); add(33.45, clack(), .14); wide(33.42, breath(.9, 2400), .1, 1.6); wide(34.15, creak(.45, 90), .16, 1.2); add(34.2, crack(9, .3), .16); add(34.55, boom(2.2), .55)
for q, f in ((34.62, 659.3), (34.92, 622.3), (35.3, 466.2)): wide(q, bell(f * (1 - .004 * (f < 500))), .055, 2.2, 7000)
out = np.tanh(mix * 1.02) * .97; fo = int(.5 * SR); out[:, -fo:] *= np.linspace(1, 0, fo)
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype("<i2").tobytes())
print(f"{TOTAL} с, склеек {len(plan) - 1}, средний план {TOTAL / len(plan):.2f} с")
