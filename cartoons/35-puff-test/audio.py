"""python3 audio.py: вода, пузыри, «пуф», сдувание — всё синтез -> out/mix.wav"""
import sys, wave
sys.path[:0] = ["../23-censor-2"]
from fx import *
TOT = 12.0; N = int(TOT * SR); m = Mix(N); R = np.random.default_rng(5); BU, DE = 4.0, 7.35
m.add(m.bg, 0, noise(TOT, 60, 700) * (.6 + .4 * np.sin(tl(TOT) * 1.6)), .5)
def tone(f, d, k=0): t = tl(d); f = np.broadcast_to(f, t.shape); p = 2 * np.pi * np.cumsum(f) / SR; return np.sin(p) + k * np.sin(2 * p)
def blip(q, f=500, v=.12, d=.09): t = tl(d); m.hit(q, tone(f * (1 + 1.3 * t / d), d) * np.sin(np.pi * t / d) ** 2, v, R.uniform(-.4, .4))
def blub(a, b, n, v=.09): [blip(R.uniform(a, b), R.uniform(300, 1100), v * R.uniform(.5, 1), R.uniform(.05, .11)) for _ in range(n)]
blub(0, 12, 34, .06); [m.whoosh(q, .5, .1, 200, 1400) for q in (.2, .75, 1.35)]; [blip(q, 700, .12) for q in (1.3, 2.75, 3.15)]
[m.whoosh(3.45, .5, .12, 300, 1800), m.ding(3.98, 988, .1), m.ding(4.03, 1319, .1)]
d = .34; t = tl(d); m.hit(BU + .08, np.tanh(2 * tone(160 + 900 * (t / d) ** 1.6, d, .4)) * np.sin(np.pi * t / d) ** .7, .2); m.boom(BU + .3, .5, .9); m.hit(BU + .3, noise(.25, 300, 5000) * np.exp(-tl(.25) * 16), .35)
d = 1.1; t = tl(d); m.hit(BU + .38, tone(230 + 60 * np.sin(t * 48) * np.exp(-t * 3), d, .5) * np.exp(-t * 4), .22); blub(BU + .2, BU + 1.2, 22)
for i in range(7): t = tl(.13); m.hit(5.45 + i * .27, tone((900 - 40 * (i % 3) * 3) * (1 + .25 * np.sin(np.pi * t / .13)), .13, .3) * np.sin(np.pi * t / .13) ** 2, .1, .3)
d = 1.45; t = tl(d); f = np.interp(t, [0, .2, .9, d], [260, 420, 240, 90]) * (1 + .12 * np.sin(t * 13)); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + noise(d, 300, 5000) * .8; k = np.exp(-np.linspace(0, 1, 64) * 4); x = np.convolve(x, k / k.sum(), "same") * (.75 + .25 * np.sin(t * 120)); m.hit(DE + .05, fade(x, .03, .25), .2); blub(DE, DE + 1.8, 40)
for q, v in ((9.02, .16), (9.45, .11)): m.hit(q, noise(.38, 500, 3000) * np.sin(np.pi * tl(.38) / .38) ** 2, v)
[m.ding(10.4 + i * .09, f, .09, 5) for i, f in enumerate((784, 988, 1175, 1568))]
for q, f in ((10.6, 620), (10.85, 700), (11.1, 640)): t = tl(.15); m.hit(q, tone(f * (1 + .3 * np.sin(np.pi * t / .15)), .15, .4) * np.sin(np.pi * t / .15) ** 2, .11); m.hit(q + .1, tone(f * 1.6 * (1 + .3 * np.sin(np.pi * t / .15)), .15, .3) * np.sin(np.pi * t / .15) ** 2, .07, .3)
y = np.tanh(m.bg * .25 + m.hits * 1.6) * .8; y[:, -int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR))
w = wave.open("out/mix.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y.T, -1, 1) * 32767).astype("<i2").tobytes()); w.close(); print("пик", round(np.abs(y).max(), 2))
