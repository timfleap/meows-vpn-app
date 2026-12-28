"""Звук без голоса: шторм и дождь синтезом (../23-censor-2/fx.py), музыка и удары из ../22-censor-1/sound -> out/mix.wav."""
import sys, wave; sys.path[:0] = ["../23-censor-2", "."]
from fx import *
from plan import CUTS, TOT
D = "../22-censor-1/sound/"; N = int(TOT * SR); tt = np.arange(N) / SR; S = dict(CUTS); m = Mix(N); O = [k for k, _ in CUTS]; E = lambda k: ([t for _, t in CUTS] + [TOT])[O.index(k) + 1]
m.wind([(0, S["map"]), (S["men"], TOT)], .13); m.add(m.bg, 0, noise(TOT, 1800, 9000)[:N] * np.interp(tt, [0, S["map"], S["map"] + .05, S["men"], S["men"] + .1, S["ship"], TOT], [.05, .05, .012, .012, .05, .04, .02]))
m.boom(.02, .8, 2.2); m.steps(.5, 2.2, .75, .22); m.heart(S["face"] + .1, E("face"), .7, .7); m.paper(S["map"] + .05, .5, .5); m.scratch(S["map"] + .4, E("map") - .1, .2)
for i, q in enumerate(np.arange(S["men"] + .1, E("eyes") - .1, .46)): m.wood(q, .55, 60); m.clack(q + .02, .25)
for q in (.0, 1.1): m.whoosh(S["ship"] + q, 1.2, .5, 200, 2600)
m.hit(S["ship"] + .3, creak(1.1, 55), .35); m.ding(S["city"] + .1, 196, .28, 1.6); m.ding(S["city"] + 1.2, 196, .22, 1.6)
mus = np.zeros(N)
def put(at, x, v): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; mus[i:i + len(x)] += x * v
def one(n): y = load(D + n + ".mp3"); return y / np.sqrt(np.convolve(y ** 2, np.ones(4800) / 4800, "same").max())
th = load(D + "theme.mp3"); put(0, fade(th[int(80 * SR):int((80 + TOT) * SR)], .4, .8) / (np.abs(th).max() + 1e-9), .75)   # струнная часть темы
R, B, T, P, ST = (one(n) for n in ("riser", "braam", "tremolo", "drop", "sting")); R = fade(R[:int(1.86 * SR)], .05, .03)
put(.05, fade(T[int(.4 * SR):int(2.7 * SR)], .5, .1), .07); put(S["face"] - 1.86, R, .13); put(S["face"], B, .25); put(S["map"], ST, .12); put(S["men"], P, .24); put(S["eyes"], ST, .14); put(S["ship"] - 1.86, R, .18); put(S["ship"], B, .3); put(S["city"], P, .3); put(S["city"], B, .16)
fx = m.bg + m.hits; mix = np.tanh((fx * .5 + mus * 1.1) * 1.15) * .9 * np.clip((TOT - tt) / .5, 0, 1)
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
print("шумы %.3f музыка %.3f" % (np.sqrt((fx ** 2).mean()), np.sqrt((mus ** 2).mean())))
