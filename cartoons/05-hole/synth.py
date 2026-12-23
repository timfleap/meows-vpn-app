"""Простые синтезаторы звуков: всё считается формулами, чужих сэмплов нет."""
import numpy as np
SR = 48000; rng = np.random.default_rng(5)
def smooth(x, n): c = np.cumsum(np.insert(x, 0, 0)); y = (c[n:] - c[:-n]) / n; return np.pad(y, (n // 2, len(x) - len(y) - n // 2))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def tl(d): return np.arange(int(d * SR)) / SR
def noise(d, n=1): x = rng.standard_normal(int(d * SR)); return norm(smooth(x, n)) if n > 1 else norm(x)
def sweep(f0, f1, d, dec=0.): t = tl(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec) * np.minimum(1, t * 200) * np.minimum(1, (d - t) * 60)
def kick(): t = tl(.34); return np.sin(2 * np.pi * (44 * t + 9 * (1 - np.exp(-t * 26)) / 2)) * np.exp(-t * 10)
def boom(d=1.8): t = tl(d); return np.tanh(2 * np.sin(2 * np.pi * (38 * t + 5 * (1 - np.exp(-t * 9)))) * np.exp(-t * 2.6)) + .4 * noise(d, 40) * np.exp(-t * 6)
def whoosh(d=.42): t = tl(d); return noise(d, 14) * np.sin(np.pi * t / d) ** 3
def blip(f=880, d=.12): t = tl(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 32)
def thud(): t = tl(.25); return np.sin(2 * np.pi * 115 * t) * np.exp(-t * 26) + .5 * noise(.25, 20) * np.exp(-t * 40)
def bell(f, d=2.6): t = tl(d); return sum(np.sin(2 * np.pi * f * k * t) * a for k, a in ((1, 1), (2.01, .35), (3.9, .12))) * np.exp(-t * 1.7) * np.minimum(1, t * 90)
def pluck(f, d=.5): t = tl(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (5 + 3 * k)) / k for k in range(1, 6)) * np.minimum(1, t * 400)
def creak(d=.4): t = tl(d); return np.sign(np.sin(2 * np.pi * np.cumsum(34 + 26 * np.sin(t * 17)) / SR)) * smooth(rng.standard_normal(len(t)), 6) * np.sin(np.pi * t / d)
def choir(f, d):   # «а-а»: расстроенные голоса с медленной атакой
    t = tl(d); x = sum(np.sin(2 * np.pi * f * q * k * t + 3 * np.sin(2 * np.pi * (4.6 + q) * t) * .05 * k) / k ** 1.6 for q in (.994, 1, 1.007) for k in (1, 2, 3, 4)); return norm(x) * np.clip(t / (d * .3), 0, 1) * np.clip((d - t) / (d * .3), 0, 1)
