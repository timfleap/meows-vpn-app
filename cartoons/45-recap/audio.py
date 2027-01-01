"""Вставка n (1 или 2): пианино с длинной педалью и эхом, голоса из готовых серий, стук -> out/N.wav. Других шумов нет."""
import json, sys, wave
sys.path.append("../41-tuner"); import os; os.path.exists("out/piano") or os.symlink("../../41-tuner/out/piano", "out/piano")
from piano import *
n = sys.argv[1]; D = json.load(open("out/timing.json"))[n]; TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; m = Mix(N); P = Piano(N)
V = {"1": ("../41-tuner/voice/", "atempo=1.05"), "2": ("../44-tuner-2/voice/", "atempo=1.08")}[n]; raw = {}
for l in L:
    f, a, b = l["src"]; who = l["who"]; a = max(0, a - .05); q0 = l["start"] - .05
    if who not in raw: raw[who] = load(V[0] + f + ".mp3", *([V[1]] if who == "n" else []))
    x = lvl(fade(raw[who][int(a * SR):int((b + .06) * SR)], .008, .07))
    if who in "nh": m.add(m.vox, q0, .16 * lvl(band(x, 70, 230), .04))
    m.add(m.vox, q0, x); m.wide(m.vox, q0, x, .08, 1.8)
def sing(q, k, v=8, a=1., d=3.6): # нота, её октава и два тихих эха
    P.play(q, k, v, a, d, 1.6); P.play(q + .01, k + 12, 5, a * .16, d, 1.6); [P.play(q + .23 * i, k, 5, a * g, 2.4, 1.2) for i, g in ((1, .3), (2, .15), (3, .07))]
bass = lambda q, ks, a=.5, v=5, st=.0: [P.play(q + i * st, k, v, a, 4.5, 2.) for i, k in enumerate(ks)]
for q, k, v, who in D["notes"]: sing(q, k, 8, .95 if v == 13 else .8)
if n == "1":
    for (q, *_), k in zip(D["notes"], (45, 52, 57, 52, 45)): P.play(q, k, 5, .5, 3., 1.6)
    bass(2.95, (34, 46, 53)); bass(3.85, (38, 50)); bass(4.3, (33, 45, 52), .75); bass(4.72, (28, 40), .4); bass(5.55, (31, 43, 50)); bass(6.5, (36, 43), .4); bass(7.2, (38, 45, 53)); bass(8.16, (26, 38), .7)
    bass(9.9, (38, 45, 50, 57, 62), .42, 5, .13); [P.play(10.6 + i * .17, k, 5, .24, 1.6, 1.) for i, k in enumerate((88, 87, 88, 87, 88))]; bass(11.45, (21, 28, 33), .85, 8); bass(12.0, (40, 45), .35); sing(12.95, 81, 5, .5, 4.)
else:
    bass(.3, (33, 45), .6); bass(1.56, (41, 48), .45); bass(2.8, (21, 28, 33), .9, 8); [P.play(3.15 + i * .2, k, 5, .3, 1.6, 1.) for i, k in enumerate((81, 77, 74))]
    for q, ks in ((3.95, (43, 50)), (4.37, (41, 48)), (4.79, (45, 52)), (5.21, (44, 50))): bass(q, ks, .5)
    bass(5.74, (26, 38, 45, 50, 57, 62, 69), .55, 8, .03); bass(6.75, (45, 52, 57, 60, 64), .42, 5, .3); bass(9.4, (41, 48, 53, 57, 60, 65), .42, 5, .19); [P.play(9.75 + i * .3, 72, 5, .45, 1.8, 1.) for i in range(3)]
    bass(11.1, (38, 44, 53), .55); bass(12.75, (41, 48, 53, 57, 60, 65, 72), .46, 5, .1); bass(14.3, (21, 27, 33), .8, 8)
def knock(q, v, lo): x = glide(lo * 2 + 110 * np.exp(-tl(.3) * 55)) * np.exp(-tl(.3) * 24) + .3 * noise(.3, 200, 1500) * np.exp(-tl(.3) * 70); m.hit(q, x, v); m.wide(m.hits, q, x, v * .7, 2.2)
for q in D["knocks"]: knock(q, .55, 42 if n == "1" else 76)
mus = P.out(.8, 4.2); mus = mus / np.sqrt((mus ** 2).mean()) * .105; fon = m.hits; vox = m.vox; rms = lambda x: np.sqrt((x ** 2).mean()) + 1e-9
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); v = rms(vox[0, i:j]); g = np.clip((tt - l["start"] + .2) / .18, 0, 1) * np.clip((l["end"] + .25 - tt) / .25, 0, 1); mus *= 1 - (1 - np.clip(v / rms(mus[:, i:j]) / 2.7, .2, 1)) * g
mix = np.tanh((vox * (0 if "novox" in sys.argv else 1.25) + fon * .8 + mus) * 1.1) * .95 * np.clip((TOT - tt) / .6, 0, 1) ** .7
with wave.open(f"out/{n}{'-novox' if 'novox' in sys.argv else ''}.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(rms(x)); cut = lambda x, l: x[..., int(l["start"] * SR):int(l["end"] * SR)]; print(n, "голос минус пианино, дБ:", *("%.1f" % (db(cut(vox, l)) - db(cut(mus, l))) for l in L), "| пианино %.1f, весь звук %.1f, пик %.2f" % (db(mus), db(mix), np.abs(mix).max()))
