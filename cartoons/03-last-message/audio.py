"""Саундтрек синтезом (гул, пульс, огонь, поезд, морзянка, взрыв) + голос -> out/mix.wav. Чужих сэмплов нет."""
import json, wave
import numpy as np

SR = 48000
T = json.load(open("out/timing.json"))
N = int(T["total"] * SR); tt = np.arange(N) / SR
S = {s["id"]: s["start"] for s in T["shots"]}
rng = np.random.default_rng(5)
with wave.open("out/voice.wav") as w:
    voice = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]

def smooth(x, n): c = np.cumsum(np.insert(x, 0, 0)); y = (c[n:] - c[:-n]) / n; return np.pad(y, (n // 2, len(x) - len(y) - n // 2))
def norm(x): return x / (np.abs(x).max() + 1e-9)
low = norm(smooth(smooth(rng.standard_normal(N), 160), 160)); mid = norm(smooth(rng.standard_normal(N), 18)); hiss = rng.standard_normal(N) * .3
def gate(a, b, fa=.25, fb=.35): return np.clip((tt - a) / fa, 0, 1) * np.clip((b - tt) / fb, 0, 1)
def add(at, x, v=1.):
    i = int(at * SR)
    if i < N: x = x[:N - i]; mix[i:i + len(x)] += x * v
def tl(d): return np.arange(int(d * SR)) / SR
def boom(f=52, d=1.6, dec=3.): t = tl(d); return np.sin(2 * np.pi * (f * t + 18 * (1 - np.exp(-t * 9)) / 9 * 2)) * np.exp(-t * dec)
def whoosh(d=.5): t = tl(d); return norm(smooth(rng.standard_normal(len(t)), 30)) * np.sin(np.pi * np.minimum(1, t / d)) ** 3

mix = np.zeros(N); BANG = S["tick"] + 1.95 + .22
# гул: минорный аккорд, растёт к взрыву; после — светлее
def pad(fs, a, b, v): 
    global mix
    x = sum(np.sin(2 * np.pi * f * tt + p) * (1 + .3 * np.sin(2 * np.pi * (.11 + i * .05) * tt)) for i, f in enumerate(fs) for p in (0, 1.7) ) / len(fs)
    mix += x * gate(a, b, 1.2, .9) * v
pad([55, 82.4, 110, 130.8], 0, BANG, .11); pad([51.9, 77.8, 103.8], S["clock"], BANG, .1)
pad([43.7, 87.3, 103.8], S["ruins"] - .5, S["stop"] + .5, .11); pad([65.4, 98, 130.8, 164.8, 196], S["stop"] - .2, S["museum"] + .6, .1); pad([55, 110, 130.8, 164.8, 246.9], S["museum"], T["total"], .1)
# огонь и толпа
crack = np.zeros(N); idx = rng.integers(0, N, 1500); crack[idx] = rng.standard_normal(1500); crack = np.convolve(crack, np.exp(-np.arange(500) / 70) * rng.standard_normal(500), "same")
fire = low * .5 + mid * .16 + np.clip(crack, -1.5, 1.5) * .22
for a, b, v in [(0, S["map"], .34), (S["map"], S["cut"], .12), (S["cut"], S["crowd"], .32), (S["crowd"], S["train"], .26), (S["office"], S["tick"], .07), (S["ruins"], S["stop"], .2), (S["back"], S["title"] + .3, .32)]: mix += fire * gate(a, b, .12, .15) * v
def steps(a, b, rate, v):
    for q in np.arange(a, b, 1 / rate): t = tl(.09); add(q, norm(smooth(rng.standard_normal(len(t)), 40)) * np.exp(-t * 55), v)
steps(.1, S["map"], 3.05, .3); steps(S["warn"], S["warn"] + .75, 3.05, .22); steps(S["leave"], S["leave"] + 1, 1.8, .2); steps(S["back"], S["title"], 1.9, .28)
# пульс до взрыва
for q in np.arange(S["cut"], S["tick"] + .1, .8): add(q, boom(46, .3, 14), .34); add(q + .2, boom(42, .3, 16), .2)
# поезд: пыхтение, гудок
def chuff(a, b, rate, v):
    for q in np.arange(a, b, 1 / rate): t = tl(.2); add(q, (smooth(rng.standard_normal(len(t)), 9)) * np.exp(-t * 16) * np.minimum(1, t * 90), v)
chuff(S["train"], S["route"], 6.2, .8); chuff(S["stop"], S["stop"] + .7, 3, .5)
def whistle(d): t = tl(d); e = np.minimum(1, t * 9) * np.minimum(1, (d - t) * 6); return sum(np.sin(2 * np.pi * f * (1 + .004 * np.sin(2 * np.pi * 5 * t)) * t) for f in (392, 466, 587, 698)) / 4 * e
add(S["train"] + .1, whistle(.9), .13); hs = tl(1.5); add(S["stop"], smooth(rng.standard_normal(len(hs)), 4) * np.exp(-hs * 1.8), .22)
# часы и морзянка
def tick(v, f=2100): t = tl(.03); return np.sin(2 * np.pi * f * t) * np.exp(-t * 190) * v
for a, b in [(S["clock"], S["office"]), (S["tick"], BANG - .05), (S["museum"], S["back"])]:
    for j, q in enumerate(np.arange(a + .1, b, .5)): add(q, tick(1, 2100 if j % 2 else 1650), .22)
PAT = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0]
for n in range(int(S["key"] * 8.5) + 1, int(S["tick"] * 8.5)):
    if PAT[n % 14]: v = .16 if n / 8.5 < S["gram"] else .06; add(n / 8.5, tick(1, 1300), v * 1.6); t = tl(.085); add(n / 8.5, np.sin(2 * np.pi * 640 * t) * np.minimum(1, t * 300) * np.minimum(1, (.085 - t) * 300), v * .5)
# переходы и удары
for s in ("map", "cut", "crowd", "warn", "train", "route", "clock", "stop", "museum", "back"): add(S[s] - .22, whoosh(), .3)
for s, v in (("ship", .5), ("cut", .5), ("clock", .55), ("tick", .5), ("ruins2", .35), ("title", .4)): add(S[s] + .05, boom(48, 1.5), v)
# взрыв: полсекунды тишины перед ним, потом грохот и звон в ушах
mix *= 1 - gate(BANG - .5, BANG, .1, .001)
t = tl(3.6); add(BANG, np.tanh(3 * (norm(smooth(rng.standard_normal(len(t)), 60)) + .6 * norm(smooth(rng.standard_normal(len(t)), 9)) * np.exp(-t * 5))) * np.exp(-t * 1.5) + boom(38, 3.6, 1.3), .95)
t = tl(3.2); add(BANG + .25, np.sin(2 * np.pi * 3150 * t) * np.exp(-t * 1.5) * np.minimum(1, t * 6), .05)
# голос: чуть теплее, музыка под ним тише
voice = voice + .25 * smooth(voice, 60); env = smooth(np.abs(voice), 9600)
out = voice * .95 + mix * (1 - .45 * np.minimum(1, env * 14)); out *= np.minimum(1, (T["total"] - tt) / .8)
with wave.open("out/mix.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.tanh(out) * 32000).astype("<i2").tobytes())
for n, x in (("голос", voice[env > .02]), ("фон под голосом", mix[env > .02] * .55)): print(n, round(20 * np.log10(np.sqrt((x ** 2).mean())), 1), "дБ")
