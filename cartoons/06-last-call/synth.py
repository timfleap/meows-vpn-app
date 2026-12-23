"""Синтез страшных звуков и обработка голоса: всё формулами, чужих сэмплов нет."""
import subprocess
import numpy as np
SR = 48000; rng = np.random.default_rng(13)
def tl(d): return np.arange(int(d * SR)) / SR
def norm(x): return x / (np.abs(x).max() + 1e-9)
def band(x, lo, hi):   # полосовой фильтр через спектр с мягкими краями
    f = np.fft.rfftfreq(len(x), 1 / SR); m = 1 / (1 + (lo / np.maximum(f, 1)) ** 6) * 1 / (1 + (f / hi) ** 6); return np.fft.irfft(np.fft.rfft(x) * m, len(x))
def noise(d, lo=20, hi=16000): return norm(band(rng.standard_normal(int(d * SR)), lo, hi))
def fade(x, a=.01, b=.05): n = len(x); i, j = max(1, int(a * SR)), max(1, int(b * SR)); y = x.copy(); y[:i] *= np.linspace(0, 1, min(i, n))[:n]; y[-j:] *= np.linspace(1, 0, min(j, n))[-n:]; return y
def glide(f): return np.sin(2 * np.pi * np.cumsum(f) / SR)
def verb(x, d=2.4, bright=5000, seed=1):   # зал: свёртка с затухающим шумом
    r = np.random.default_rng(seed); t = tl(d); h = band(r.standard_normal(len(t)), 120, bright) * np.exp(-t * 6.9 / d); h /= np.sqrt((h ** 2).sum()); n = len(x) + len(h); return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)
def boom(d=3.): t = tl(d); return fade(np.tanh(3 * glide(30 + 45 * np.exp(-t * 9)) * np.exp(-t * 1.7)) + .5 * noise(d, 30, 300) * np.exp(-t * 4), .002, .3)
def thunder(d=4.): t = tl(d); e = sum(np.exp(-np.maximum(0, t - q) * 3) * (t > q) * a for q, a in ((0, 1), (.35, .7), (.9, .8), (1.7, .4))); return fade(norm(noise(d, 25, 420) * e + .5 * noise(d, 400, 5000) * np.exp(-t * 14)), .004, 1)
def heart(): t = tl(.6); k = lambda q, a: a * np.sin(2 * np.pi * 52 * np.maximum(0, t - q)) * np.exp(-np.maximum(0, t - q) * 17) * (t > q); return np.tanh(2 * (k(0, 1) + k(.22, .7)))
def crack(n=7, d=.5):   # хруст: россыпь щелчков
    y = np.zeros(int((d + .1) * SR))
    for q in np.sort(rng.random(n)) * d: c = noise(.03, 700, 7000) * np.exp(-tl(.03) * 220) + .6 * np.sin(2 * np.pi * (180 + 300 * rng.random()) * tl(.03)) * np.exp(-tl(.03) * 130); i = int(q * SR); y[i:i + len(c)] += c * (.4 + .6 * rng.random())
    return y
def creak(d=1.2, f=70): t = tl(d); p = np.cumsum(f * (1 + .5 * np.sin(2 * np.pi * .9 * t) + .1 * rng.standard_normal(len(t)).cumsum() / 200)) / SR; return fade(band(((p % 1) < .06).astype(float) - .06, 250, 3500) * 6 * np.sin(np.pi * t / d), .02, .1)
def strings(d, f=(1244, 1318, 1396, 1480, 1568), up=1.): # визг скрипок
    t = tl(d); x = sum(np.sign(glide(q * (1 + (up - 1) * t / d) * (1 + .012 * np.sin(2 * np.pi * (6 + i) * t)))) for i, q in enumerate(f)); return norm(band(x, 700, 7000)) * (.75 + .25 * np.sign(np.sin(2 * np.pi * 13 * t)))
def cluster(d, f0=55, n=7): # низкий гул-кластер
    t = tl(d); return norm(sum(np.sin(2 * np.pi * f0 * (1 + .06 * i + .004 * np.sin(t * (.3 + .1 * i))) * t + i) / (1 + .25 * i) for i in range(n)) + .3 * noise(d, 40, 160))
def riser(d): t = tl(d); k = t / d; return norm(noise(d, 200, 9000) * k ** 3 + .6 * glide(80 + 900 * k ** 3) * k ** 2)
def breath(d=1.1, hi=3200): t = tl(d); return noise(d, 500, hi) * (np.sin(np.pi * np.clip(t / (d * .42), 0, 1)) ** 2 * .7 + np.sin(np.pi * np.clip((t - d * .5) / (d * .5), 0, 1)) ** 2)
def ring(): t = tl(1.); return fade((np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * .4 * (np.sin(2 * np.pi * 20 * t) > -.2), .01, .05)
def beep(f=1000, d=.12): return fade(np.sin(2 * np.pi * f * tl(d)), .004, .02)
def load(f, flt="anull"): r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", flt, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout; return np.frombuffer(r, "<i2") / 32768
def pitch(f, k): return load(f, f"asetrate={int(44100 * k)},aresample={SR},atempo={1 / k:.4f}")
