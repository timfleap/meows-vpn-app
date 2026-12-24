"""Звук сериала «Лишний»: шины, шумы квартиры, мотив шкатулки, сведение. Всё синтезом, чужих сэмплов нет."""
import json, sys, wave
sys.path.insert(0, "../06-last-call")
from synth import *
MOTIF = (440., 659.3, 523.3, 493.9)   # ровно четыре ноты: по числу настоящей семьи
class Mix:
    def __init__(s, timing="out/timing.json"):
        s.T = json.load(open(timing)); s.N = int(s.T["total"] * SR); s.tt = np.arange(s.N) / SR; s.vox, s.bg, s.hits = (np.zeros((2, s.N)) for _ in range(3)); s.hush = np.ones(s.N); s.L = s.T["lines"]
        ids = [q["id"] for q in s.T["shots"]]; s.S = {q["id"]: q["start"] for q in s.T["shots"]}; s.E = {a: s.S[b] if b else s.T["total"] for a, b in zip(ids, ids[1:] + [None])}
    def own(s, shot): return [l for l in s.L if l["shot"] == shot]
    def word(s, shot, n, k): return s.own(shot)[n]["words"][k]["t"]
    def a(s, shot, n=0): return s.own(shot)[n]["start"]
    def z(s, shot, n=0): return s.own(shot)[n]["end"]
    def add(s, bus, at, x, v=1., pan=0.):
        i = int(max(0, at) * SR)
        if i < s.N: x = x[:s.N - i]; bus[0, i:i + len(x)] += x * v * min(1, 1 - pan); bus[1, i:i + len(x)] += x * v * min(1, 1 + pan)
    def wide(s, bus, at, x, v, d=1.2, br=5000): s.add(bus, at, verb(x, d, br, 1), v, -1); s.add(bus, at, verb(x, d, br, 2), v, 1)
    def hit(s, at, x, v=1., pan=0., room=.25, d=.5): s.add(s.hits, at, x, v, pan); s.wide(s.hits, at, x, v * room, d)
    def bed(s, x, a, b, v, up=.4, dn=.4): x = x[:int((b - a) * SR)] * np.clip(np.arange(min(len(x), int((b - a) * SR))) / SR / max(up, .005), 0, 1); n = min(len(x), int(max(dn, .005) * SR)); x[-n:] *= np.linspace(1, 0, n); s.add(s.bg, a, x, v)
    def quiet(s, a, b, k=.97): s.hush *= 1 - k * np.clip((s.tt - a) * 20, 0, 1) * np.clip((b - s.tt) * 20, 0, 1)
    def motif(s, at, step=.62, v=.05, notes=MOTIF, d=2.6): [(s.add(s.hits, at + i * step, chime(f), v, .3 * (-1) ** i), s.wide(s.hits, at + i * step, chime(f), v * .5, d)) for i, f in enumerate(notes) if f]
    def save(s, path="out/mix.wav", gap=4.6):   # фон под репликой тише голоса на 13 дБ
        n = int(.12 * SR) // 48; env = np.interp(np.arange(s.N), np.arange(len(s.vox[0][::48])) * 48, np.convolve(np.abs(s.vox).max(0)[::48], np.ones(n) / n, "same")); duck = 1 - .45 * np.minimum(1, env * 12); fon = (s.bg + s.hits) * s.hush; s.report = []
        for l in s.L:
            i, j = int(l["start"] * SR), int(l["end"] * SR); p = lambda x: np.sqrt((x[:, i:j] ** 2).mean()) + 1e-9; r = p(s.vox) / p(fon * duck); duck *= 1 - (1 - np.clip(r / gap, .2, 1)) * np.clip((s.tt - l["start"] + .12) / .12, 0, 1) * np.clip((l["end"] + .18 - s.tt) / .18, 0, 1); s.report.append((l["shot"], l["who"], db(s.vox[:, i:j]), round(db(s.vox[:, i:j]) - db((fon * duck)[:, i:j]), 1)))
        mix = np.tanh((s.vox * 1.1 + fon * duck) * 1.05) * .95
        with wave.open(path, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
        s.mix = mix; return mix
db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1)
def lvl(y, r=.15): return y * np.clip(r / np.sqrt(np.mean(y[np.abs(y) > min(.015, .15 * np.abs(y).max())] ** 2) + 1e-9), .3, 14)
def voice(f, p=1., tempo=1.): return load(f, f"asetrate={int(44100 * p)},aresample={SR},atempo={tempo / p:.4f}" if p != 1 or tempo != 1 else "anull")
def modes(fs, d=.6, k=9.): t = tl(d); return fade(sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k * (1 + i * .5)) for i, (f, a) in enumerate(fs)), .0008, .05)
def chime(f): return modes([(f, 1), (f * 2.01, .35), (f * 3.93, .22), (f * 6.8, .08)], 2.6, 2.4)                      # нота шкатулки
def clink(f=2300): return modes([(f, 1), (f * 1.52, .6), (f * 2.31, .4), (f * 3.17, .25)], .5, 13) + np.pad(noise(.012, 2000, 12000) * .4, (0, int(.5 * SR) - int(.012 * SR)))   # ложка
def dish(f=1150): return modes([(f, 1), (f * 2.17, .7), (f * 3.4, .35)], .5, 16) * .8 + np.pad(noise(.03, 200, 3000) * np.exp(-tl(.03) * 90), (0, int(.5 * SR) - int(.03 * SR)))    # тарелка о тарелку
def knock(f=150): t = tl(.16); return np.sin(2 * np.pi * f * t) * np.exp(-t * 42) + .4 * noise(.16, 200, 2500) * np.exp(-t * 70)                                             # дерево
def click(): return np.concatenate([crack(2, .02), np.zeros(int(.05 * SR)), crack(1, .01) * .6])
def tick(i=0): return modes([(2900 if i % 2 else 2400, .5), (5200, .3)], .06, 90) + .5 * noise(.06, 800, 6000) * np.exp(-tl(.06) * 220)
def fridge(d): t = tl(d); return norm((np.sin(2 * np.pi * 50 * t) + .8 * np.sin(2 * np.pi * 100 * t + .4) + .45 * np.sin(2 * np.pi * 200 * t) + .22 * np.sin(2 * np.pi * 300 * t)) * (1 + .08 * np.sin(2 * np.pi * 1.7 * t)) + .25 * noise(d, 80, 900))
def wind(d, hi=600): t = tl(d); return noise(d, 90, hi) * (.55 + .3 * np.sin(t * .9) + .15 * np.sin(t * 2.3 + 1))
def pad(d, f=(110, 164.8, 220.6, 329)): t = tl(d); return norm(sum(np.sin(2 * np.pi * q * (1 + .0025 * np.sin(t * (.4 + .13 * i))) * t + i) / (1 + i * .35) for i, q in enumerate(f)))
def cloth(d=.3): t = tl(d); return noise(d, 900, 7000) * np.sin(np.pi * t / d) ** 2
def step(): t = tl(.25); return np.sin(2 * np.pi * 78 * t) * np.exp(-t * 26) + .25 * noise(.25, 100, 900) * np.exp(-t * 30)
