# python3 audio.py — живые звуки без музыки и голоса: фонарик, «пик-пик-пик», затворы телефонов, смех, шаги. Записи лежат в sfx/.
# Музыку владелец кладёт сверху. Скрипов, скрежета и жужжания быть не должно.
import json, wave
import numpy as np
from sfx import SR, cut, load, pitch, room, spec
D = json.load(open('out/timing.json')); S = {s['id']: s['start'] for s in D['shots']}; E = {s['id']: s['start'] + s['d'] for s in D['shots']}; N = int(D['total'] * SR); R = np.random.default_rng(7); L = np.zeros((N, 2))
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
    for k, o in [(0, 1.5), (1, 8)]: x = FAIR[int((o + a % 5) * SR):][:int(d * SR)]; y = np.zeros((len(x), 2)); y[:, k] = x * env(d, fi, fo)[:len(x)]; put(a, y, .05 * crowd)
FAIR = load('fair', hum=True, lo=140, hi=6500); GROUP, GIRL, GUY = load('laugh-group'), load('laugh-girl'), load('laugh-guy'); TORCH, SHOT, SHOT2 = load('torch', .18, .34, lo=500, fo=.08), load('camera-2', lo=200), load('camera-1', 0, .42, lo=200); STEP = [load(f'step-{i}', lo=300, hi=7000) for i in range(4)]; BIT = [load(f'bit-{i}', hi=6000) for i in range(4)]; HELM = load('helmet', hum=True, lo=260, hi=2600); _e = np.sqrt(np.maximum(np.convolve(HELM ** 2, np.hanning(4801) / np.hanning(4801).sum(), 'same'), 0)); HELM *= np.clip(_e / _e.max() * 1.6, 0, 1) ** 1.3  # между вдохами тишина, без шума эфира
def laugh(t, x, v=.1, pan=0, a=0, d=9, k=1, hi=None):  # живой смех: какой, с какой секунды, сколько, во сколько раз выше
    y = pitch(x, k)[int(a * SR):int((a + d) * SR)].copy(); m = min(len(y), int(.25 * SR)); y[-m:] *= np.linspace(1, 0, m); put(t, spec(y, cut(150, hi)) if hi else y, v, pan)
def photo(t, v=.1, pan=0, two=False): put(t, SHOT2 if two else SHOT, v, pan)
def air(a, b, v, k=1, o=0, fi=.3, fo=.3): d = b - a; x = pitch(HELM, k)[int(o * SR):][:int(d * SR)].copy(); put(a, x * env(len(x) / SR, fi, fo)[:len(x)], v)  # дыхание в шлеме
_n = [0]
def step(t, v=.1, pan=0): _n[0] += 1; put(t, STEP[_n[0] % 4], v * .8, pan)
def click(t, v=.16, pan=0): put(t, TORCH, v, pan)
def bubble(t, f=600, v=.08, pan=0): d = .09; x = T(d); put(t, np.sin(2 * np.pi * (f * x + f * 5 * x ** 2)) * np.exp(-x * 42) * np.clip(x / .003, 0, 1), v, pan)  # смайлик лопнул
PIK = 1046.5  # «пик» — нота до, музыка в до мажоре или ля миноре ляжет чисто
def pik(t, v=.1, f=PIK, pan=0, far=0, d=.15):  # far: 0 — рядом, 1 — с неба
    x = T(d); y = (np.sin(2 * np.pi * f * x) + .18 * np.sin(4 * np.pi * f * x)) * np.clip(x / .006, 0, 1) * np.clip((d - x) / .05, 0, 1); put(t, room(y, .7, .1 + .12 * far) if far else y, v * (1.3 if far else 1), pan)
def flash(t, v=.1, f=PIK, far=0, on=.24): 
    if not far: click(t - .03, v * 1.9); click(t + on, v * .9)
    pik(t, v, f, far=far)
def boom(t, v=.5, f=52, d=1.6): x = T(d); put(t, np.sin(2 * np.pi * (f * x + 26 * (1 - np.exp(-x * 9)) / 9)) * np.exp(-x * 3.2) * np.clip(x / .006, 0, 1) + band(d, 40, 160) * np.exp(-x * 5) * .28, v)
def whoosh(t, d=1.2, lo=200, hi=1400, v=.12, peak=.7): x = T(d) / d; e = np.where(x < peak, (x / peak) ** 2.4, ((1 - x) / (1 - peak)) ** 1.6); y = band(d, lo, hi, stereo=True) * e[:, None]; put(t, y, v)
def heart(t, v=.3):
    for k, a in [(0, 1), (.2, .7)]: x = T(.3); put(t + k, np.sin(2 * np.pi * (48 * x + 14 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 15) * np.clip(x / .006, 0, 1), v * a)
def breath(t, d=.9, v=.05, up=True): x = T(d) / d; e = np.sin(np.pi * x ** (.8 if up else .55)) ** 2; put(t, band(d, 500 if up else 320, 1900 if up else 1200) * e, v)
def hush(a, b, v=.02, fi=.4, fo=.4): d = b - a; x = T(d); e = env(d, fi, fo); put(a, band(d, 40, 240, .6, stereo=True) * (e * slow(d, .7, .3))[:, None], v * .7)  # тишина в шлеме
def three(t, st, **k): [flash(t + i * st, **k) for i in range(3)]
town(0, E['hook'], .5, .15); three(.32, .5, v=.16)
# площадь: шаги, смех, снимают на телефон
town(S['walk'], E['raise'], 1.1, .1, .3)
for i in range(7): step(S['walk'] + .12 + i * .588, .13, (-1) ** i * .15)
for i in range(4): step(S['laugh'] + .2 + i * .588, .07, .3)
laugh(S['walk'] + .25, GIRL, .09, -.45, a=.5, d=2.4); laugh(S['walk'] + 1.5, GUY, .08, .4, a=.3, d=2.2, k=1.07); photo(S['walk'] + .9, .07, -.5); photo(S['walk'] + 2.3, .07, .5, True)
laugh(S['laugh'] - .05, GROUP, .24, 0, d=2.9); [photo(S['laugh'] + 1.1 + i * .36, .2, -.1, i == 1) for i in range(3)]
three(S['raise'] + 1.1, .55, v=.16); laugh(S['raise'] + .5, GUY, .12, .35, a=.2, d=2.6); laugh(S['raise'] + 1.7, GIRL, .07, -.5, a=1.3, d=1.5, k=1.05); photo(S['raise'] + .35, .09, .5); photo(S['raise'] + 2.65, .1, -.4, True)
# экран телефона: смайлики лопаются, фонарик мигает, снимающая хихикает
town(S['screen'], E['screen'], .8, .05, .2); three(S['screen'] + .25, .48, v=.09); laugh(S['screen'] + .05, GIRL, .16, -.1, a=1.3, d=1.7)
for i, t in enumerate([.12, .42, .6, .88, 1.1, 1.36, 1.58]): bubble(S['screen'] + t, 520 + 45 * i, .09, (-1) ** i * .3)
town(S['eyes'], E['eyes'], .35, .2, .8); laugh(S['eyes'], GROUP, .05, .2, a=.6, d=2, hi=900); heart(S['eyes'] + .7, .22); heart(S['eyes'] + 1.6, .28); breath(S['eyes'] + 1.0, .9, .03, False)
whoosh(S['up'] - .1, 2.3, 180, 1500, .17, .88); boom(E['up'] - .02, .42, 46, 2.4)
# орбита: дыхание в шлеме, друзья перемигиваются и смеются по рации
hush(S['orbit'], S['hit'] + .35, .02, .8, .05); air(S['orbit'] + .5, S['alarm'] + .5, .045, .82, 0, .8, .4)
RAD = dict(hi=2600); three(S['pals'] + .3, .36, v=.11, on=.17); laugh(S['pals'] + .75, GUY, .1, -.3, a=.4, d=1.3, k=1.1, **RAD); three(S['pals'] + 1.75, .36, v=.11, f=PIK * 1.26, on=.17); laugh(S['pals'] + 2.0, GUY, .1, .3, a=.5, d=1.5, k=.93, **RAD)
for i in range(4): pik(S['alarm'] + .58 + i * .29, .13, 698.5, d=.17)
put(S['alarm'] + .5, load('gasp-1', hi=3000), .1); whoosh(S['hit'] - .5, .9, 250, 2200, .16, .92); H = S['hit'] + .35
boom(H, .7, 44, 2.4); put(H, load('boom', hi=3000, fo=.5), .4)
for i, v in enumerate([.5, .42, .36, .25, .2]): boom(H + .22 * (i + 1) + R.uniform(-.03, .03), v, 58 + i * 6, 1.1)
put(H, band(1.6, 300, 2400, stereo=True) * (np.exp(-T(1.6) * 3.4) * np.clip(T(1.6) / .004, 0, 1))[:, None], .08)
for i in range(16): put(H + .05 + R.uniform(0, 1) ** 1.5 * 2.2, pitch(BIT[i % 4], R.uniform(.8, 1.3)), .035, R.uniform(-.8, .8))
# уносит, друг отстёгивается и прыгает
hush(H, E['rail'], .03, .3, .3); boom(S['torn'] + .62, .5, 70, .9); whoosh(S['torn'] + .6, 1.3, 160, 900, .1, .25); air(S['torn'], S['unhook'] + .1, .1, 1.12, 0, .15, .3); air(S['leap'] + .2, E['hold'], .09, 1.05, 4, .3, .5)
for i in range(5): heart(S['torn'] + .3 + i * .72, .24)  # перед щелчком сердце замирает
put(S['unhook'] + .3, pitch(TORCH, .72), .45); whoosh(S['leap'], 1.7, 150, 900, .11, .8); boom(S['leap'] + 1.62, .55, 60, .9)
for i in range(3): heart(S['hold'] + .35 + i * .95, .24)
boom(S['push'] + .42, .55, 50, 1.5); whoosh(S['push'] + .4, 1.5, 130, 800, .1, .2); boom(S['rail'] + .42, .5, 74, .8); put(S['rail'] + .55, load('gasp-1', hi=2600), .09)
# три вспышки издалека
hush(S['blink'], E['tear'], .018, .2, .5); air(S['blink'], E['tear'], .035, .85, 3, .4, .6); three(S['blink'] + 1.05, .56, v=.1, far=.8); three(S['tear'] - .18, .56, v=.03, far=1); heart(S['tear'] + .5, .2); heart(S['tear'] + 1.3, .16)
# снова площадь: небо отвечает тем же «пик-пик-пик»
town(S['back'], E['seen'], .45, .9, .6); breath(S['back'] + .8, 1.2, .04, False); laugh(S['back'] + .9, GROUP, .05, .4, a=.3, d=1.7, hi=1500); photo(S['back'] + 1.9, .05, .5)
for i in range(4): step(S['answer'] + .25 + i * .8, .1, .15)
three(S['answer'] + .75, .5, v=.15, far=1)  # без «ох» и «вау» из толпы: решение владельца
town(S['lights'], E['lights'], .25, .5, .9); [click(S['lights'] + .45 + i * .075, .13, R.uniform(-.7, .7)) for i in range(8)]
for i in range(3):
    t = S['lights'] + 1.15 + i * .6; [click(t + R.uniform(-.04, .05), .12, p) for p in (-.7, -.35, 0, .35, .7)]; pik(t, .15, far=.4, d=.13)
laugh(S['lights'] + 2.3, GIRL, .05, -.4, a=1.4, d=1.2, k=1.05)  # уже добрый смех
hush(S['end'], D['total'], .022, .5, .5); three(S['end'] + .7, .55, v=.07, far=1); click(S['end'] + 2.42, .3); pik(S['end'] + 2.45, .13, far=1, d=.3)
w = int(.5 * SR); c = np.cumsum(np.pad((L ** 2).sum(1), (w, w))); p = (c[2 * w:] - c[:-2 * w]) / (2 * w); p = np.maximum(p, 0) ** .5; p = np.interp(np.arange(N), np.arange(N), p[:N]); L *= np.clip((p + .004) / .14, .12, 4)[:, None] ** -.48  # тихие места ближе к громким, чтобы слышно было с телефона
mix = L; mix[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR))[:, None]; mix[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))[:, None]; mix = np.tanh(mix * 1.5) * .9; print('пик %.2f' % np.abs(mix).max(), 'уровни:', ' '.join('%s %.0f' % (s['id'], 20 * np.log10(mix[int(s['start'] * SR):int((s['start'] + s['d']) * SR)].std() + 1e-9)) for s in D['shots']))
with wave.open('out/mix.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
