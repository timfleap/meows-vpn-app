# Записанные звуки: load('laugh-guy') — массив 48 кГц, громкость выровнена, посторонний гул вырезан
import subprocess
import numpy as np
SR = 48000
def spec(x, g):  # g(частоты) — усиление по частотам
    f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x) * g(f), len(x))
def cut(lo, hi, k=6):  # плавная полоса частот
    return lambda f: 1 / (1 + (lo / np.maximum(f, 1)) ** k) / (1 + (f / hi) ** k)
def unhum(x, lo=120, hi=4000, n=8):  # постоянные тона: пик в спектре самых тихих мест
    w = 4096; fr = np.stack([x[i:i + w] * np.hanning(w) for i in range(0, max(1, len(x) - w), w // 2)]) if len(x) > w * 3 else None
    if fr is None: return x
    s = np.percentile(np.abs(np.fft.rfft(fr)), 15, axis=0); f = np.fft.rfftfreq(w, 1 / SR); bg = np.array([np.median(s[max(0, i - 20):i + 21]) for i in range(len(s))]) + 1e-9
    top = [f[i] for i in np.argsort(-s / bg)[:n] if s[i] / bg[i] > 6 and lo < f[i] < hi]
    return spec(x, lambda q: np.prod([1 - np.exp(-((q - t) / 22) ** 2) for t in top], axis=0)) if top else x
def load(name, a=0, b=None, lo=None, hi=None, fi=.004, fo=.06, hum=False):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'sfx/{name}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(r, 'f4').astype(float); x = unhum(x) if hum else x; x = x[int(a * SR):int(b * SR) if b else None].copy()
    if lo or hi: x = spec(x, cut(lo or 20, hi or 20000))
    n, m = int(fi * SR), int(fo * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 1.5
    e = np.convolve(x ** 2, np.ones(2400) / 2400, 'same').max() ** .5; return x / (e + 1e-9)
def pitch(x, k): i = np.arange(0, len(x) - 1, k); return np.interp(i, np.arange(len(x)), x)  # k > 1 — выше и быстрее
def room(x, d=1.6, wet=.35, seed=3):  # мягкое эхо
    r = np.random.default_rng(seed); n = int(d * SR); t = np.arange(n) / SR; h = spec(r.standard_normal(n) * np.exp(-t * 5.5 / d), cut(250, 3800)); h /= (h ** 2).sum() ** .5; m = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m); y[:len(x)] += x * (1 - wet) / max(wet, .01); return y * wet
