"""Подтягивает края слов к настоящим паузам в записи: out/words_raw.txt -> voice/words.txt."""
import sys; sys.path.insert(0, "../25-diamonds")
import numpy as np, plan as p
x = p.load("voice/fuad.mp3"); e = np.array([np.sqrt((x[i:i + 480] ** 2).mean()) for i in range(0, len(x) - 480, 240)]); q = list(e < .02 * np.percentile(e, 98) + .003) + [False]; S, s = [], None
for i, b in enumerate(q):
    if b and s is None: s = i
    if not b and s is not None:
        if i - s >= 24: S.append((s * .005, i * .005))
        s = None
W = [[a, float(b), float(c)] for a, b, c in (l.split() for l in open("out/words_raw.txt"))]; end = {}
for a, b in S:
    k = min(range(1, len(W)), key=lambda i: abs(W[i][1] - b) + (.15 if W[i - 1][0][-1] not in ".,!?:»" else 0))
    if abs(W[k][1] - b) < .4: W[k][1] = b; end[k - 1] = a
for i, w in enumerate(W):
    w[2] = end.get(i, W[i + 1][1] - .02 if i + 1 < len(W) else S[-1][0]); need = .1 + .05 * len(w[0])
    if w[2] - w[1] < need: w[1] = max(W[i - 1][1] + .08, w[2] - need) if i else 0; W[i - 1][2] = min(W[i - 1][2], w[1])
assert all(a[1] < b[1] for a, b in zip(W, W[1:])); open("voice/words.txt", "w").write("".join(f"{w} {a:.3f} {b:.3f}\n" for w, a, b in W))
