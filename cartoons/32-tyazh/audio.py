"""Музыка и шумы, всё синтезом: тихий бит на складе, тишина перед тяжем, драйв на арене. -> out/mix.wav"""
import sys, wave; sys.path.insert(0, "../06-last-call")
from synth import *
DROP, LAND, BUSY, TAKE, GRAB, TOP, SPIN, LIFT, HIT, OUT, END = 3.5, 4.12, 5.6, 7.6, 9.8, 10.6, 12., 15., 15.42, 16.8, 20.6
N = int(END * SR); out = {k: np.zeros(N) for k in ("bass", "mus", "fx")}
def put(bus, x, at, g=1.):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]; out[bus][i:i + len(x)] += x * g
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick(): t = tl(.3); return fade(np.tanh(3 * glide(46 + 190 * np.exp(-t * 32)) * np.exp(-t * 10)), .001, .04)
def clap(): t = tl(.25); return noise(.25, 700, 8000) * (np.exp(-t * 22) + .7 * np.exp(-np.maximum(0, t - .012) * 60) * (t > .012))
def hat(d=.05): return noise(d, 7000, 17000) * np.exp(-tl(d) * 70)
def sub(m, d): t = tl(d); return fade(np.tanh(2.6 * glide(hz(m) * (1 + 1.2 * np.exp(-t * 38)))) * np.exp(-t * 1.4), .002, .06)
def saw(m, d, hi=3500):   # три расстроенные пилы
    t = tl(d); return fade(norm(band(sum(2 * ((hz(m) * k * t + i * .3) % 1) - 1 for i, k in enumerate((.994, 1, 1.007))), 90, hi)), .004, .05)
def pick(m, d=.22, hi=2600): return saw(m, d, hi) * np.exp(-tl(d) * 14)
def whoosh(d, lo=250, hi=4500): return noise(d, lo, hi) * np.sin(np.pi * tl(d) / d) ** 2
def thud(): t = tl(1.1); return fade(np.tanh(4 * glide(34 + 70 * np.exp(-t * 14)) * np.exp(-t * 4)) + .6 * noise(1.1, 60, 900) * np.exp(-t * 16), .001, .2)
# склад: качающий бит со щипками, обрыв перед падением
q = .43
for i in range(8):
    t = i * q; put("bass", kick(), t, .6 * (i % 2 == 0)); put("mus", clap(), t, .3 * (i % 2)); [put("mus", hat(), t + j * q / 2, .12) for j in (0, 1)]
    put("mus", pick((57, 60, 64, 62, 57, 60, 65, 64)[i]), t, .42); put("mus", pick((69, 72)[i % 2], .18), t + q / 2, .2); put("bass", sub((33, 33, 29, 31)[i // 2], q * .8), t, .3)
for a in (.15, .38): put("fx", whoosh(.3), a, .12)
put("fx", whoosh(1.5, 200, 2500), 1.7, .2)
# тяж: свист вниз, удар, звон в тишине
t = tl(LAND - DROP - .1); put("fx", fade(np.sin(2 * np.pi * np.cumsum(1500 - 1500 * t) / SR), .02, .02), DROP + .1, .16); put("bass", thud(), LAND, 1.15); put("fx", crack(9, .5), LAND, .3); put("fx", noise(.5, 2500, 12000) * np.exp(-tl(.5) * 12), LAND, .4)
t = tl(1.2); put("fx", fade(np.sin(2 * np.pi * 3520 * t) * np.exp(-t * 3), .01, .2), LAND + .1, .04)
# все заняты: сверчок и насвистывание
for a in (5.75, 6.55): [put("fx", fade(np.sin(2 * np.pi * 4300 * tl(.05)), .01, .02), a + k * .075, .09) for k in range(3)]
for a, m, d in ((5.95, 81, .2), (6.18, 84, .2), (6.42, 83, .3), (6.95, 79, .16), (7.12, 81, .34)): t = tl(d); put("fx", fade(np.sin(2 * np.pi * np.cumsum(hz(m) * (1 + .012 * np.sin(2 * np.pi * 7 * t))) / SR) + .12 * noise(d, 1500, 5000), .03, .06), a, .13)
# шаги Улукбека, решимость, подмигивание
for k in range(3): put("bass", kick(), TAKE + .1 + k * .3, .6); put("fx", noise(.07, 150, 1500) * np.exp(-tl(.07) * 50), TAKE + .1 + k * .3, .3)
put("mus", saw(45, 1.3, 900) * np.linspace(.2, 1, int(1.3 * SR)), 8.5, .3); put("fx", fade(np.sin(2 * np.pi * 2093 * tl(.7)) * np.exp(-tl(.7) * 6) + .5 * np.sin(2 * np.pi * 3136 * tl(.7)) * np.exp(-tl(.7) * 8), .001, .1), 9.37, .2)
# хватает: гул энергии и разгон
put("fx", noise(.08, 300, 5000) * np.exp(-tl(.08) * 45), GRAB + .32, .5); t = tl(.8); put("bass", fade(np.tanh(3 * glide(40 + 60 * (t / .8) ** 2)), .05, .1), GRAB + .32, .45); put("fx", riser(SPIN - TOP), TOP, .75); put("fx", whoosh(.9), GRAB + .2, .3)
for i in range(16): put("mus", pick(57 + (0, 3, 7, 12)[i % 4], .12, 1200 + 260 * i), TOP + i * (SPIN - TOP) / 16, .3 + .04 * i)
# арена: драйв
b = .4; RT = (33, 33, 36, 31); MEL = ((0, 69), (.75, 72), (1.5, 76), (2, 74), (2.75, 72), (3.5, 74), (4, 76), (4.75, 79), (5.5, 81), (6, 79), (6.75, 76), (7.2, 79))
for i in range(8):
    t = SPIN + i * b
    if t > LIFT - .1: break
    put("bass", kick(), t, 1.); put("bass", sub(RT[i // 2], b * .9), t + b / 2, .6); put("mus", clap(), t, .42 * (i % 2)); [put("mus", hat(), t + j * b / 4, .2 if j == 2 else .09) for j in range(4)]; [put("mus", saw(RT[i // 2] + k, b * .45, 2600), t + b / 2, .16) for k in (24, 31, 36)]
for a, m in MEL: put("mus", saw(m, .3, 6000) * np.exp(-tl(.3) * 5), SPIN + a * b, .32)
for i in range(6): put("fx", whoosh(.5, 200, 2200), SPIN + i * .5 / (1 + i * .03), .3)
# рывок вверх: пауза, удар, аккорд держится
put("fx", whoosh(.5), LIFT - .05, .5); put("bass", thud(), HIT, 1.1); put("fx", noise(1.3, 3000, 14000) * np.exp(-tl(1.3) * 4), HIT, .3)
for m in (45, 57, 64, 69, 72, 76): put("mus", saw(m, 1.35, 5000) * np.exp(-tl(1.35) * 1.3), HIT, .3)
# выходит: тот же бит бодрее, хлопки в ладоши, точка
q = .4
for i in range(8):
    t = OUT + i * q; put("bass", kick(), t, .7 * (i % 2 == 0)); put("bass", sub((33, 33, 29, 31)[i // 2], q * .8), t, .4); put("mus", pick((69, 72, 76, 74, 69, 72, 77, 76)[i]), t, .42); put("mus", pick((57, 60)[i % 2], .2), t + q / 2, .3); put("mus", hat(), t + q / 2, .14)
r = np.random.default_rng(3)
for a in np.arange(OUT + .1, END - .5, .13): put("fx", noise(.06, 900, 6000) * np.exp(-tl(.06) * 70), a + r.uniform(-.02, .02), r.uniform(.1, .2))
for k in range(5): put("fx", noise(.07, 120, 1100) * np.exp(-tl(.07) * 50), OUT + .1 + k * .37, .25)
put("fx", fade(np.sin(2 * np.pi * 2637 * tl(.6)) * np.exp(-tl(.6) * 7), .001, .1), 19.2, .18)
for m in (45, 57, 64, 69, 73): put("mus", pick(m, .6, 4000), OUT + 8 * q, .4)
put("bass", kick(), OUT + 8 * q, .8)
wet = lambda x, d: x + .16 * norm(verb(x, d, 6000)[:N]) * np.abs(x).max(); mt = np.interp(np.arange(N) / SR, [0, 3.42, 3.5, 5.6, 5.7, END], [1, 1, 0, 0, 1, 1])
m = out["bass"] * .85 + wet(out["mus"], 1.) * mt * .85 + wet(out["fx"], 1.6) * .85; m = np.tanh(1.15 * m / np.percentile(np.abs(m), 99.9)) * .85; m[-int(.15 * SR):] *= np.linspace(1, 0, int(.15 * SR))
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype("<i2").tobytes())
print(" ".join(f"{a:.0f}:{20 * np.log10(np.sqrt((m[int(a * SR):int((a + 1) * SR)] ** 2).mean()) + 1e-9):.0f}" for a in np.arange(0, END - .7, 1.)), "дБ по секундам")
