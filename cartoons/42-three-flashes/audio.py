# python3 audio.py — только шумы, без музыки: свою музыку владелец кладёт сверху. Скрипов, скрежета и жужжания нет.
import json, wave
import numpy as np
SR = 48000; D = json.load(open('out/timing.json')); S = {s['id']: s['start'] for s in D['shots']}; E = {s['id']: s['start'] + s['d'] for s in D['shots']}; N = int(D['total'] * SR); R = np.random.default_rng(7); L = np.zeros((N, 2))
def put(t, x, v=1, pan=0):
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: L[i:i + n] += x[:n] * v
def T(d): return np.arange(int(d * SR)) / SR
def band(d, lo, hi, soft=.35, stereo=False):  # шум в полосе частот, края плавные
    n = int(d * SR); f = np.fft.rfftfreq(n, 1 / SR); g = np.exp(-(np.log(np.maximum(f, 1) / np.sqrt(lo * hi)) / (np.log(hi / lo) / 2 + soft)) ** 4)
    def one(): x = np.fft.irfft(np.fft.rfft(R.standard_normal(n)) * g, n); return x / (x.std() + 1e-9)
    return np.stack([one(), one()], 1) if stereo else one()
def env(d, a, r): t = T(d); return np.clip(t / a, 0, 1) * np.clip((d - t) / r, 0, 1)
def slow(d, k=.5, lo=.5): n = int(d * SR); p = np.interp(np.linspace(0, d * k, n), np.arange(int(d * k) + 3), R.uniform(lo, 1, int(d * k) + 3)); return p
# ——— площадь: ветер, гул толпы, бубенцы вдалеке
def town(a, b, crowd=1, fi=.25, fo=.25):
    d = b - a; e = env(d, fi, fo)[:, None]; put(a, band(d, 140, 420, stereo=True) * e * slow(d)[:, None], .022)
    m = sum(band(d, c * .85, c * 1.18) * np.maximum(0, slow(d, 3.2 + i * .37, -.5)) for i, c in enumerate([260, 340, 430, 560, 720, 950, 1300])); m2 = sum(band(d, c * .85, c * 1.18) * np.maximum(0, slow(d, 3.5 + i * .31, -.5)) for i, c in enumerate([280, 370, 480, 610, 800, 1050, 1500])); put(a, np.stack([m, m2], 1) * e, .014 * crowd)
def laugh(t, f=300, n=6, v=.05, pan=0):  # смешок толпы: мягкие слоги «ха»
    for i in range(n): d = .15; x = T(d); p = f * (1.12 - .035 * i); y = sum(np.sin(2 * np.pi * p * k * x + k) * a for k, a in [(1, .6), (2, .8), (3, .7), (4, .35), (5, .15)]) * np.sin(np.pi * x / d) ** 1.4 + band(d, 900, 2600) * .12 * np.exp(-x * 24); put(t + i * .165 + R.uniform(-.012, .012), y, v * (1 - i * .09), pan)
def step(t, v=.1, pan=0): d = .2; x = T(d); put(t, (band(d, 180, 900) * np.exp(-x * 26) * np.clip(x / .012, 0, 1) + np.sin(2 * np.pi * 70 * x) * np.exp(-x * 34) * .9), v, pan)
def click(t, v=.16): x = T(.05); put(t, np.sin(2 * np.pi * 1450 * x) * np.exp(-x * 190) * .6 + np.sin(2 * np.pi * 520 * x) * np.exp(-x * 120) * .7, v)
def flash(t, v=.1, f=880):  # вспышка: щелчок и лёгкий светлый выдох. Без нот, чтобы не спорить с музыкой
    click(t, v * 1.3); d = .55; x = T(d); put(t, band(d, 1600 * f / 880, 5200 * f / 880, stereo=True) * (np.exp(-x * 8) * np.clip(x / .02, 0, 1))[:, None], v * .5)
def boom(t, v=.5, f=52, d=1.6): x = T(d); put(t, np.sin(2 * np.pi * (f * x + 26 * (1 - np.exp(-x * 9)) / 9)) * np.exp(-x * 3.2) * np.clip(x / .006, 0, 1) + band(d, 40, 160) * np.exp(-x * 5) * .28, v)
def whoosh(t, d=1.2, lo=200, hi=1400, v=.12, peak=.7): x = T(d) / d; e = np.where(x < peak, (x / peak) ** 2.4, ((1 - x) / (1 - peak)) ** 1.6); y = band(d, lo, hi, stereo=True) * e[:, None]; put(t, y, v)
def heart(t, v=.3):
    for k, a in [(0, 1), (.2, .7)]: x = T(.3); put(t + k, np.sin(2 * np.pi * (48 * x + 14 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 15) * np.clip(x / .006, 0, 1), v * a)
def breath(t, d=.9, v=.05, up=True): x = T(d) / d; e = np.sin(np.pi * x ** (.8 if up else .55)) ** 2; put(t, band(d, 500 if up else 320, 1900 if up else 1200) * e, v)
def hush(a, b, v=.02, fi=.4, fo=.4): d = b - a; x = T(d); e = env(d, fi, fo); put(a, band(d, 45, 130, stereo=True) * e[:, None], v); put(a, band(d, 130, 320, stereo=True) * (e * slow(d))[:, None], v * .5)  # тишина в шлеме
def three(t, st, **k): [flash(t + i * st, **k) for i in range(3)]
town(0, E['hook'], .5, .15); three(.32, .5, v=.13)
town(S['walk'], E['raise'], 1.1, .1, .3)
for i in range(7): step(S['walk'] + .12 + i * .588, .13, (-1) ** i * .15)
for i in range(4): step(S['laugh'] + .2 + i * .588, .07, .3)
for t, f, p in [(.5, 290, -.4), (1.2, 390, .1), (2.0, 250, .4)]: laugh(S['walk'] + t, f, 5, .025, p)
for t, f, p in [(.15, 300, -.3), (.55, 410, .05), (1.35, 260, .4), (1.9, 360, -.1)]: laugh(S['laugh'] + t, f, 6, .05, p)
[click(S['laugh'] + 1.1 + i * .36, .08) for i in range(3)]; three(S['raise'] + 1.1, .55, v=.13)
for t, f, p in [(1.3, 280, .4), (1.9, 380, .2), (2.5, 240, .5)]: laugh(S['raise'] + t, f, 5, .035, p)
town(S['screen'], E['screen'], .8, .05, .2); three(S['screen'] + .25, .48, v=.07); laugh(S['screen'] + .4, 400, 7, .045, -.1); laugh(S['screen'] + .9, 290, 5, .04, .3)
town(S['eyes'], E['eyes'], .35, .2, .8); heart(S['eyes'] + .7, .22); heart(S['eyes'] + 1.6, .28); breath(S['eyes'] + 1.0, .9, .03, False)
whoosh(S['up'] - .1, 2.3, 180, 1500, .17, .88); boom(E['up'] - .02, .42, 46, 2.4)
hush(S['orbit'], S['hit'] + .35, .02, .8, .05)
for i in range(4): breath(S['orbit'] + .9 + i * 1.5, .8, .022, i % 2 == 0)
three(S['pals'] + .3, .36, v=.09, f=988); three(S['pals'] + 1.75, .36, v=.09, f=784)
for i in range(4): x = T(.16); put(S['alarm'] + .58 + i * .29, np.sin(2 * np.pi * 660 * x) * np.sin(np.pi * x / .16) ** .6, .09)
breath(S['alarm'] + .55, .4, .07); whoosh(S['hit'] - .5, .9, 250, 2200, .16, .92); H = S['hit'] + .35
boom(H, .8, 44, 2.4)
for i, v in enumerate([.5, .42, .36, .25, .2]): boom(H + .22 * (i + 1) + R.uniform(-.03, .03), v, 58 + i * 6, 1.1)
put(H, band(1.6, 300, 2400, stereo=True) * (np.exp(-T(1.6) * 3.4) * np.clip(T(1.6) / .004, 0, 1))[:, None], .1)
for i in range(26): t = H + .05 + R.uniform(0, 1) ** 1.5 * 2.2; x = T(.25); f = R.uniform(900, 2600); put(t, np.sin(2 * np.pi * f * x) * np.exp(-x * 32), .022, R.uniform(-.8, .8))
hush(H, E['rail'], .03, .3, .3); boom(S['torn'] + .62, .5, 70, .9); whoosh(S['torn'] + .6, 1.3, 160, 900, .1, .25)
for i in range(5): breath(S['torn'] + .1 + i * .36, .32, .06, i % 2 == 0)
for i in range(7): heart(S['torn'] + .3 + i * .72, .24)
click(S['unhook'] + .3, .32); boom(S['unhook'] + .32, .3, 84, .5); whoosh(S['leap'], 1.7, 150, 900, .11, .8); boom(S['leap'] + 1.62, .55, 60, .9)
for i in range(3): heart(S['hold'] + .35 + i * .95, .24)
breath(S['hold'] + .8, 1.0, .03); breath(S['hold'] + 2.0, .9, .04, False); boom(S['push'] + .42, .55, 50, 1.5); whoosh(S['push'] + .4, 1.5, 130, 800, .1, .2); boom(S['rail'] + .42, .5, 74, .8); breath(S['rail'] + .6, .5, .06); breath(S['rail'] + 1.1, .45, .05, False)
hush(S['blink'], E['tear'], .018, .2, .5); three(S['blink'] + 1.05, .56, v=.085, f=740); breath(S['blink'] + .2, .9, .03); breath(S['blink'] + 2.6, .8, .03, False); three(S['tear'] - .18, .56, v=.03, f=740); heart(S['tear'] + .5, .2); heart(S['tear'] + 1.3, .16)
town(S['back'], E['seen'], .45, .9, .6); breath(S['back'] + .8, 1.2, .04, False); laugh(S['back'] + 1.3, 280, 4, .014, .4)
for i in range(4): step(S['answer'] + .25 + i * .8, .1, .15)
three(S['answer'] + .75, .5, v=.11, f=740); breath(S['seen'] + .5, .6, .05)
town(S['lights'], E['lights'], .16, .5, .9); [click(S['lights'] + .5 + i * .07, .05) for i in range(8)]
for i in range(3): t = S['lights'] + 1.15 + i * .6; flash(t, .12, 740); flash(t + .015, .07, 932); flash(t + .03, .06, 1109); whoosh(t - .05, .5, 300, 1800, .035, .25)
hush(S['end'], D['total'], .022, .5, .5); three(S['end'] + .7, .55, v=.07, f=740); flash(S['end'] + 2.45, .13, 740); whoosh(S['end'] + 1.9, 1.5, 200, 1300, .05, .5)
w = int(.5 * SR); c = np.cumsum(np.pad((L ** 2).sum(1), (w, w))); p = (c[2 * w:] - c[:-2 * w]) / (2 * w); p = np.maximum(p, 0) ** .5; p = np.interp(np.arange(N), np.arange(N), p[:N]); L *= np.clip((p + .004) / .14, .05, 4)[:, None] ** -.48  # тихие места ближе к громким, чтобы слышно было с телефона
mix = L; mix[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR))[:, None]; mix[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))[:, None]; mix = np.tanh(mix * 1.5) * .9; print('пик %.2f' % np.abs(mix).max(), 'уровни:', ' '.join('%s %.0f' % (s['id'], 20 * np.log10(mix[int(s['start'] * SR):int((s['start'] + s['d']) * SR)].std() + 1e-9)) for s in D['shots']))
with wave.open('out/mix.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
