"""Находит реплики story.json в готовой озвучке (voice/eleven.mp3): сравнивает её с черновым голосом Silero (DTW по спектру).
Сначала нужен draft_voice.py. Результат — voice/lines.json: начало и конец каждой реплики в секундах."""
import json, subprocess
import numpy as np

SR, HOP, WIN, N = 16000, 320, 640, 1024
def load(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout, "<i2") / 32768
def mel():
    m = np.linspace(2595 * np.log10(1 + 80 / 700), 2595 * np.log10(1 + 7600 / 700), 42); f = 700 * (10 ** (m / 2595) - 1) / SR * N; k = np.arange(N // 2 + 1)
    return np.maximum(0, np.minimum((k - f[:-2, None]) / (f[1:-1] - f[:-2])[:, None], (f[2:, None] - k) / (f[2:] - f[1:-1])[:, None]))
def feats(x):
    x = x / np.abs(x).max(); fr = np.lib.stride_tricks.sliding_window_view(np.pad(x, WIN // 2), WIN)[::HOP] * np.hanning(WIN); L = np.log(np.abs(np.fft.rfft(fr, N)) ** 2 @ mel().T + 1e-4)
    d = np.cos(np.pi * np.outer(np.arange(14), np.arange(40) + .5) / 40); c = L @ d.T; c = (c - c.mean(0)) / c.std(0); return np.hstack([c, np.gradient(c, axis=0) * 1.5]), L.mean(1)
ref, new = load("out/draft.wav"), load("voice/eleven.mp3"); T = json.load(open("out/draft.json")); (A, _), (B, e) = feats(ref), feats(new); n, m = len(A), len(B)
C = np.sqrt(np.maximum(0, (A ** 2).sum(1)[:, None] + (B ** 2).sum(1)[None] - 2 * A @ B.T)); D = np.full((n + 1, m + 1), np.inf); D[0, 0] = 0
for s in range(2, n + m + 1):   # по диагоналям — так считается векторно
    i = np.arange(max(1, s - m), min(n, s - 1) + 1); j = s - i; D[i, j] = C[i - 1, j - 1] + np.minimum(D[i - 1, j - 1], np.minimum(D[i - 1, j], D[i, j - 1]) + .6)
i, j, path = n, m, {}
while i > 0 and j > 0:
    path.setdefault(i - 1, []).append(j - 1); k = np.argmin([D[i - 1, j - 1], D[i - 1, j] + .6, D[i, j - 1] + .6]); i, j = [(i - 1, j - 1), (i - 1, j), (i, j - 1)][k]
at = lambda t, f: f(path[min(n - 1, int(t * SR / HOP))]) * HOP / SR
rms = np.sqrt(np.convolve(new ** 2, np.ones(320) / 320, "same"))[::160]; quiet = rms < rms.max() * .035   # шаг 10 мс
runs, a = [], None
for k, q in enumerate(np.append(quiet, False)):
    if q and a is None: a = k
    if not q and a is not None:
        if k - a >= 5: runs.append((a / 100, k / 100))
        a = None
L = T["lines"]; cut = [(0, next((r[1] for r in runs if r[0] < .05), 0))]
for p, q in zip(L, L[1:]):   # граница реплик — ближайшая к найденному месту пауза, лучше длинная
    c = (at(p["end"] - .05, max) + at(q["start"] + .05, min)) / 2; r = min(runs, key=lambda r: max(0, r[0] - c, c - r[1]) - .12 * min(.5, r[1] - r[0])); cut.append(r if max(r[0] - c, c - r[1]) < .3 else (c, c))
cut.append((next((r[0] for r in runs if r[1] >= len(new) / SR - .05), len(new) / SR), 0)); out = []
for k, l in enumerate(L):
    s, z = cut[k][1], cut[k + 1][0]; ia, ib = int(l["start"] * 50), int(l["end"] * 50); cost = np.mean([C[i, path[i][0]] for i in range(ia, min(n, ib))]); out.append({"start": round(s, 3), "end": round(z, 3)}); print(f'{s:6.2f} {z:6.2f}  пауза {cut[k + 1][1] - z:5.2f}  ×{(z - s) / (l["end"] - l["start"]):.2f}  {cost:.1f}  {l["text"]}')
json.dump(out, open("voice/lines.json", "w"))
