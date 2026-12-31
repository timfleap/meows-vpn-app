"""Рояль из записей (fetch-piano.sh): note(высота, сила, длина) и дорожка Piano с общим залом."""
import os, sys
sys.path.append("../23-censor-2")
from fx import *
BASE = {"C": 0, "D#": 3, "F#": 6, "A": 9}; C = {}
def raw(m, v):
    c = [(abs((o + 1) * 12 + b - m), (o + 1) * 12 + b, f"{n}{o}") for o in range(9) for n, b in BASE.items() if os.path.exists(f"out/piano/{n}{o}v{v}.mp3")]; _, p, name = min(c)
    if (name, v) not in C: C[name, v] = load(f"out/piano/{name}v{v}.mp3")
    x = C[name, v]; r = 2 ** ((m - p) / 12); return np.interp(np.arange(0, min(len(x), 9 * SR * r), r), np.arange(len(x)), x)
def note(m, v=8, d=3., rel=.35): # d — сколько держим клавишу, дальше струну глушат
    x = raw(m, v)[:int((d + rel) * SR)]; n = min(len(x), int(rel * SR)); x = x.copy(); x[-n:] *= np.linspace(1, 0, n) ** 2; return x
class Piano:
    def __init__(p, N): p.N = N; p.dry = np.zeros((2, N))
    def play(p, q, m, v=8, a=1., d=3., rel=.35):
        x = note(m, v, d, rel) * a; i = int(max(0, q) * SR); x = x[:max(0, p.N - i)]; pan = np.clip((m - 62) / 60, -.45, .45); p.dry[0, i:i + len(x)] += x * (1 - pan); p.dry[1, i:i + len(x)] += x * (1 + pan)
    def out(p, wet=.35, d=2.2, br=4200): return p.dry + wet * np.stack([verb(p.dry.mean(0), d, br, s)[:p.N] for s in (11, 12)])
