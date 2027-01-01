# python3 audio.py — живые звуки без музыки и голоса: кафе, смех, булка по плитке, метроном ленинградского радио, печка, ветер, хруст хлеба.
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
def band(d, lo, hi, soft=.35):  # шум в полосе частот, края плавные
    n = int(d * SR); f = np.fft.rfftfreq(n, 1 / SR); g = np.exp(-(np.log(np.maximum(f, 1) / np.sqrt(lo * hi)) / (np.log(hi / lo) / 2 + soft)) ** 4); x = np.fft.irfft(np.fft.rfft(R.standard_normal(n)) * g, n); return x / (x.std() + 1e-9)
def env(d, a, r): t = T(d); return np.clip(t / max(a, .004), 0, 1) * np.clip((d - t) / max(r, .004), 0, 1)
def bed(x, a, b, v, fi=.3, fo=.3, o=0):  # кусок долгой записи от a до b с плавными краями
    d = b - a; y = np.resize(x[int(o * SR):], int(d * SR)); put(a, np.stack([y, np.roll(y, 1300)], 1) * env(d, fi, fo)[:len(y), None], v)
CAFE = load('cafe', hi=7000, lo=90); WIND = load('wind-4', lo=110, hi=620); SHOT, SHOT2 = load('camera-2', lo=200), load('camera-1', 0, .42, lo=200)
GROUP, GIRL, GUY = load('laugh-group'), load('laugh-girl'), load('laugh-guy'); STEP = [load(f'footstep_wood_00{i}', lo=170, hi=5000) for i in range(4)]; CLOTH = [load(f'cloth{i}', lo=220, hi=2600, fi=.07) for i in (1, 2, 3, 4)]
SOFT = [load(f'impactSoft_medium_00{i}') for i in range(3)]; HIT, ROLL, CRACK = load('bun', .85, 1.1, lo=70), load('bun', 1.0, 3.6, lo=90, hi=1500, fi=.05, fo=.5), load('break', .95, 2.1, lo=200, fo=.2)
BR = [load('breath', a, a + .6, fi=.05, fo=.2) for a in (0, 1.22, 2.42)]
TICK = room(load('clock_tick-1', 0, .12, lo=420, hi=6500, fo=.06), .35, .12)
def laugh(t, x, v=.1, pan=0, a=0, d=9, k=1, hi=None, off=.25):  # какой смех, с какой секунды, сколько, во сколько раз выше
    y = pitch(x, k)[int(a * SR):int((a + d) * SR)].copy(); m = min(len(y), int(off * SR)); y[-m:] *= np.linspace(1, 0, m); put(t, spec(y, cut(150, hi)) if hi else y, v, pan)
def photo(t, v=.1, pan=0, two=False): put(t, SHOT2 if two else SHOT, v, pan)
_n = [0]
def step(t, v=.1, pan=0, k=1): _n[0] += 1; put(t, pitch(STEP[_n[0] % 4], k), v, pan)
def cloth(t, v=.05, pan=0, i=None, k=1): _n[0] += 1; put(t, pitch(CLOTH[_n[0] % 4 if i is None else i], k), v, pan)
def thud(t, v=.2, k=1): _n[0] += 1; put(t, pitch(SOFT[_n[0] % 3], k), v)
def breath(t, d=.9, v=.04, up=True): _n[0] += 1; x = pitch(BR[_n[0] % 3], 1 if up else .82); put(t, spec(x, cut(180, 3800 if up else 2200)), v * .7)  # живой вдох или выдох
def sniff(t, v=.05, n=2):  # прерывистый вдох сквозь слёзы
    for i in range(n + 1): x = pitch(BR[i % 3], 1.22 + .05 * i)[:int((.17 if i < n else .42) * SR)].copy(); m = min(len(x), 2400); x[-m:] *= np.linspace(1, 0, m); put(t + i * .24, x, v * (.6 + .2 * i))
    for i in range(n): d = .26 + .06 * i; x = T(d) / d; put(t + i * .36, band(d, 700, 2600) * np.sin(np.pi * x ** 1.4) ** 2, v * (1 - .2 * i))
def heart(t, v=.3):
    for k, a in [(0, 1), (.2, .7)]: x = T(.3); put(t + k, np.sin(2 * np.pi * (48 * x + 14 * (1 - np.exp(-x * 30)) / 30)) * np.exp(-x * 15) * np.clip(x / .006, 0, 1), v * a)
def tick(t, v=.16): put(t, TICK, v)
def fire(a, b, v): d = b - a; put(a, band(d, 90, 320) * env(d, 1, 1.2) * np.interp(T(d), np.arange(0, d + 1, .12), R.uniform(.35, 1, len(np.arange(0, d + 1, .12)))), v)  # печка тихо гудит огнём; запись костра скрипела, щелчки спорили с метрономом
# ——— кафе: пинают хлеб
bed(CAFE, 0, S['film'] + .9, .05, .05, .5)
put(S['kick'] + .6, HIT, .3); thud(S['kick'] + .6, .3); laugh(S['kick'] + .05, GUY, .07, 0, a=.5, d=1); laugh(S['kick'] + .75, GROUP, .17, .1, d=4.4); photo(S['kick'] + 1.35, .12, .4)
for t, v in [(.0, .24), (.75, .2), (1.15, .32), (1.6, .14), (2.05, .1)]: put(S['play'] + t, HIT, v * .7, -.2 + t * .2); thud(S['play'] + t, v * .7)
laugh(S['play'] + .9, GIRL, .11, .25, a=.4, d=2.4); laugh(S['play'] + 1.2, GUY, .1, -.4, a=.4, d=2); photo(S['play'] + .5, .09, .3, True)
put(S['roll'] - .1, ROLL, .17); laugh(S['roll'] + .3, GROUP, .05, 0, a=1, d=2.6, hi=1400)
cloth(S['kneel'] + .25, .06); cloth(S['kneel'] + .9, .06); thud(S['kneel'] + 1.5, .2, .8); breath(S['kneel'] + 1.2, .8, .025, False); cloth(S['kneel'] + 2.1, .05); laugh(S['kneel'] + .2, GUY, .05, .5, a=.3, d=2.4); photo(S['kneel'] + 2.35, .06, .5)
for i in range(3): put(S['dust'] + .05 + i * .38, spec(pitch(CLOTH[i % 2], .9), cut(300, 3000)) * np.minimum(1, np.arange(len(pitch(CLOTH[i % 2], .9))) / 4000), .05)
breath(S['dust'] + 1.45, .9, .04); laugh(S['dust'] + .6, GIRL, .03, .5, a=1.2, d=1.5, hi=1800)
laugh(S['film'] + .1, GUY, .17, -.1, a=.35, d=1.6, k=1.04); photo(S['film'] + .93, .24)
# звук уходит, остаётся стук метронома: крошки тогда и сейчас
bed(CAFE, S['crumbs'], S['table'] + .3, .03, .1, 1.5, 12); cloth(S['crumbs'] + .2, .03); M0 = S['days']
for k in range(-10, 16): tick(M0 + k, .2 + .08 * min(1, (k + 10) / 3))
fire(S['table'] - .4, S['days'] + 4, .006); bed(WIND, S['crumbs'] + 1, S['days'] + .5, .018, 1.5, .5)
laugh(S['table'] + 1.75, GIRL, .05, .3, a=1.3, d=.9, k=1.22)  # мама мазнула крошкой по носу
thud(S['halves'] + 1.05, .02, 1.2)  # кусок хлеба тихо сдвинули по столу, без шороха: он слышался как скрип
for t in (.15, .5, .85): thud(S['ate'] + t, .025, 1)
cloth(S['ate'] + 1.35, .03); cloth(S['ate'] + 2.05, .05, 0, 3); breath(S['ate'] + 2.2, .7, .025, False)
bed(WIND, S['days'], S['palm'] + 3, .026, 2.5, 1, 2)
for i in range(3): thud(S['night'] + .55 + i * 1.0, .012, 1.3)
breath(S['see'] + .25, .6, .05); heart(S['see'] + .7, .2); heart(S['see'] + 1.35, .22); sniff(S['see'] + 1.1, .03, 1)
cloth(S['share'] + .3, .03, .3, 2); sniff(S['share'] + .8, .05); cloth(S['share'] + 1.3, .035, -.2, 0); sniff(S['share'] + 2.1, .035, 1)
# утро: печка молчит, она зовёт, метроном стихает
for i, t in enumerate([.1, .42, .75, 1.02]): step(S['morning'] + t, .05, .2, 1.25)
for t in (1.3, 1.75, 2.2): cloth(S['morning'] + t, .045, -.1, 1)
cloth(S['palm'] + .95, .06, 0, 3); cloth(S['palm'] + 1.5, .05, 0, 0); breath(S['palm'] + 2.2, .7, .05); sniff(S['palm'] + 2.95, .05)
bed(WIND, S['palm'] + 2, S['back'] + .4, .028, 1, 1.2, 5); sniff(S['cry'] + .35, .07); breath(S['cry'] + .95, .7, .04, False); sniff(S['cry'] + 1.55, .07)
# ——— кафе: тишина, потом хлеб пополам
bed(CAFE, S['back'] - .2, S['end'] + 2.6, .032, 1.5, 1.5, 4); breath(S['back'] + .5, 1, .045, False); cloth(S['medal'] + .1, .05, 0, 3); heart(S['medal'] + .6, .22)
laugh(S['stop'] - .1, GUY, .13, 0, a=.35, d=.55, off=.12); laugh(S['stop'] - .1, GIRL, .05, .5, a=.35, d=.7); heart(S['stop'] + 1.0, .24); cloth(S['stop'] + .55, .03)
step(S['loaf'] - .75, .1); step(S['loaf'] - .35, .12); thud(S['loaf'] + .75, .2, .85); cloth(S['loaf'] + .3, .05); cloth(S['loaf'] + 1.2, .035, 0, 2); cloth(S['loaf'] + 1.9, .035, -.2, 0)
put(S['break'] + .42, CRACK, .3); cloth(S['break'] + 1.6, .035, 0, 2); breath(S['break'] + 2.1, .8, .03)
sniff(S['boy'] + .25, .07); cloth(S['boy'] + .55, .03, .2, 0); breath(S['boy'] + .8, .6, .03, False)
bed(WIND, S['end'], D['total'], .012, .6, .6, 1); [tick(S['end'] + 1.2 + i, .17) for i in range(3)]; laugh(S['end'] + 2.0, GIRL, .03, .3, a=1.3, d=1.2, k=1.22)
w = int(.5 * SR); c = np.cumsum(np.pad((L ** 2).sum(1), (w, w))); p = np.maximum((c[2 * w:] - c[:-2 * w]) / (2 * w), 0)[:N] ** .5; L *= np.clip((p + .004) / .14, .12, 4)[:, None] ** -.45  # тихие места ближе к громким, чтобы слышно было с телефона
mix = L; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))[:, None]; mix[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))[:, None]; mix = np.tanh(mix * 1.5) * .9; print('пик %.2f' % np.abs(mix).max(), 'уровни:', ' '.join('%s %.0f' % (s['id'], 20 * np.log10(mix[int(s['start'] * SR):int((s['start'] + s['d']) * SR)].std() + 1e-9)) for s in D['shots']))
with wave.open('out/mix.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
