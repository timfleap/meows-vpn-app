"""Музыка и звук поездки -> out/mix.wav. Всё синтезировано: челеста, бас, щётки, бубенцы, звонок, шины по мокрому."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 48000; END = 11.; N = int(SR * END); R = np.random.default_rng(7); L, W = np.zeros(N + SR * 4), np.zeros(N + SR * 4)   # сухой звук и посыл в эхо
B = 60 / 132; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def band(x, a, b): return sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x)
def put(x, t, v, wet=.35): i = int(t * SR); L[i:i + len(x)] += x * v; W[i:i + len(x)] += x * v * wet
def celesta(m, d=1.6): t = np.arange(int(d * SR)) / SR; f = hz(m); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 3.2), (2, .25, 5), (4.01, .3, 9), (9.2, .08, 28))) * np.minimum(1, t / .002)
def bass(m, d=.42): t = np.arange(int(d * SR)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 9)) * np.exp(-t * 5) * np.minimum(1, t / .006)
def pad(ms, d): t = np.arange(int(d * SR)) / SR; e = np.minimum(1, t / .25) * np.minimum(1, (d - t) / .35); return band(sum(np.sin(2 * np.pi * hz(m) * (1 + c) * t + 5 * c) + .4 * np.sin(4 * np.pi * hz(m) * (1 + c) * t) for m in ms for c in (-.002, 0, .002)), 120, 2600) * e
def hiss(d, a, b, q): t = np.arange(int(d * SR)) / SR; return band(R.standard_normal(len(t)), a, b) * np.exp(-t * q) * np.minimum(1, t / .003)
def bells(d=.16): return hiss(d, 5200, 11000, 22) + .3 * hiss(d, 3000, 4200, 30)
def bell(f=2350): t = np.arange(int(1.1 * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 5), (1.51, .5, 7), (2.76, .35, 11)))
swing = lambda b: (int(b) + (b % 1) * (1.24 if b % 1 == .5 else 1)) * B
CH = [(48, (60, 64, 67, 71)), (45, (57, 60, 64, 67)), (50, (57, 60, 65, 69)), (43, (59, 62, 65, 71)), (48, (60, 64, 67, 72)), (48, (60, 64, 67, 72))]
MEL = [(0, 79), (.5, 76), (1, 79), (2, 84), (3, 83), (3.5, 81), (4, 79), (5, 76), (5.5, 77), (6, 76), (7, 72), (8, 77), (8.5, 81), (9, 84), (10, 86), (11, 84), (11.5, 81), (12, 83), (12.5, 79), (13, 74), (14, 77), (14.5, 79), (15, 83), (16, 84), (17, 79), (17.5, 76), (18, 79), (19, 81), (19.5, 83), (20, 84), (20.5, 88), (21, 91)]   # своя мелодия
for i, (b, c) in enumerate(CH):
    n = 4 * B; put(pad(c, n + .3), i * n, .028, .8)
    for k in range(4 if i < 5 else 1): put(bass(b + (0, 7, 12, 7)[k]), (i * 4 + k) * B, .34, .05); put(sum(celesta(m - 12, .5) for m in c[1:]), (i * 4 + k + .62) * B, .025) if k % 2 and i < 5 else None
for b, m in MEL: put(celesta(m), swing(b), .17, .5)
for h in range(44): put(bells(), swing(h / 2), .5 if h % 2 == 0 else .28, .2); put(hiss(.12, 1800, 7000, 30), swing(h / 2), .22, .2) if h % 4 == 2 else None
for k in (84, 88, 91, 96): put(celesta(k, 2.5), 21 * B, .06, .8)
for t in (5.42, 5.6): put(bell(), t, .1, .4)   # велосипедный звонок — когда едет на нас
x = band(R.standard_normal(N), 500, 4200) * (1 + .35 * np.sin(2 * np.pi * .7 * np.arange(N) / SR)); g = np.interp(np.arange(N) / SR, (0, .3, 2.75, 2.85, 5.25, 5.35, 7.9, 9.5, 11), (0, .032, .032, .05, .05, .028, .028, .012, .006)); L[:N] += x * g
for k in range(60): t = k * .19; put(hiss(.02, 2500, 6000, 260), t, .1 * float(np.interp(t, (0, 2.8, 2.9, 5.3, 5.4, 11), (.5, .5, 1, 1, .3, 0))), .1)   # трещотка втулки
t = np.arange(SR * 2) / SR; out = []
for s in (0, 1): ir = band(R.standard_normal(len(t)), 300, 6500) * np.exp(-t * 3.6); ir /= np.sqrt((ir ** 2).sum()); out.append(L[:N] + .8 * fftconvolve(W, ir)[:N])
y = np.stack(out, 1); y *= (np.interp(np.arange(N) / SR, (0, .02, END - .35, END), (0, 1, 1, 0)))[:, None]; y = np.tanh(y / np.abs(y).max() * 1.25) * .8; wavfile.write("out/mix.wav", SR, (y * 32767).astype(np.int16))
