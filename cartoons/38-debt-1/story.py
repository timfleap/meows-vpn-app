"""python3 story.py: голоса по ролям -> out/voice.wav (по сценарию) + out/timing.js(on) со словами и планами."""
import difflib, json, re, subprocess, numpy as np
from script import L
SR = 48000; TEMPO = dict(s=1.04, h=1.06, a=1.0, v=1.0); GAP = .26
FIX = dict(title=2.5, sneeze=2.7, panic=5.2, fin=3.8)
TAIL = dict(yard=.35, yard2=.3, yard3=.25, hook=.2, hook2=.55, kitchen=.4, goon=.35, pocket=.5, stop=.6, stop2=.5, call=.6, call3=.5, bus2=.5, hall=.3, host=.5, gosha2=.4, ask2=.6, field=.4, rule=.3, smile=.4, run=1.3, sneeze2=.6, board=.35, still=.5, run2=.9, trip=.45, sleeve=.5, cross=.5, count=.5, split2=.5, ledger=.3, ruble=.8, why=.3, end=.7)
LEAD = dict(hook=.15, kitchen=.3, stop=.2, stop2=.5, bus=.6, hall=.3, field=.4, clock=.2, count=.4, ledger=.3, end=.4, ruble=.15)
FX = dict(h="highpass=f=260,lowpass=f=4200,acompressor=threshold=-22dB:ratio=4:makeup=3,aecho=.8:.55:70|140:.28|.16", tel="highpass=f=420,lowpass=f=3000,acompressor=threshold=-24dB:ratio=5:makeup=4", s="highpass=f=60,equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=.9:g=2.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2")
n = lambda s: re.sub(r"[^а-я0-9]", "", s.lower().replace("ё", "е")); X, P = {}, {}
def seg(k):   # слова сценария ↔ слова распознавания
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"voice/{k}.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float); W = json.load(open(f"voice/{k}.json")); idx = [i for i, l in enumerate(L) if l[1] == k]; S = [(i, w) for i in idx for w in L[i][2].split()]
    A, B = [n(w) for _, w in S], [n(w[0]) for w in W]; T = [None] * len(S); sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    for t, a, b, c, d in sm.get_opcodes():
        if t == "equal" or (t == "replace" and b - a == d - c):
            for j in range(b - a): T[a + j] = W[c + j][1:]
        elif t == "replace":
            lo, hi = W[c][1], W[d - 1][2]; ln = [len(q) + 1 for q in A[a:b]]; cs = np.cumsum([0] + ln) / sum(ln) * (hi - lo) + lo
            for j in range(b - a): T[a + j] = [cs[j], cs[j + 1]]
    bad = [S[i][1] for i in range(len(S)) if T[i] is None]
    if bad: print("НЕ НАЙДЕНО", k, bad)
    for i in range(len(T)):
        if T[i] is None: p = T[i - 1][1] if i else 0; T[i] = [p, p + .12]
    h = 240; e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); q = e < .03 * np.percentile(e, 99); f = lambda t: int(t * SR / h); ends = {}
    for i in idx:
        t = [T[j] for j in range(len(S)) if S[j][0] == i]; a, b = f(t[0][0]), f(t[-1][1]); a = min(max(a, 0), len(q) - 1); b = min(b, len(q) - 1)
        while a < b and q[a]: a += 1
        while a > 0 and not (q[a - 1] and q[max(0, a - 4)]): a -= 1
        while b < len(q) - 1 and not q[b:b + 8].all(): b += 1
        a = max(0, a - 3); b = min(len(q), b + 6); P[i] = (a * h / SR, b * h / SR, t); X[i] = x[a * h:b * h].copy(); j0 = next(j for j in range(len(S)) if S[j][0] == i)
        if j0:   # хвост предыдущей фразы в начале куска глушим по самому тихому месту между словами
            lo, hi = f(T[j0 - 1][1]) - 24, f(t[0][0]) + 12; lo = max(lo, a) if hi > a else a; sm = np.convolve(e, np.ones(9) / 9, "same"); c = lo + int(np.argmin(sm[lo:hi])) if hi > lo + 2 else a
            if c > a: k0 = (c - a) * h; X[i][:k0] = 0; X[i][k0:k0 + 480] *= np.linspace(0, 1, 480); (c - a) * h / SR > .15 and print("срезан хвост", round((c - a) * h / SR, 2), L[i][2][:30])
for k in {l[1] for l in L if l[1]}: seg(k)
R = lambda v: v / (np.sqrt((v[np.abs(v) > .02] ** 2).mean()) + 1e-9) * .16
t = 0; shots, lines, buf = [], [], []
for i, (sh, who, tx) in enumerate(L):
    shots.append(dict(id=sh, start=round(t, 3), lines=[]))
    if not who: t += FIX[sh]; continue
    t += LEAD.get(sh, .06); a, b, tm = P[i]; k = TEMPO[who]; fx = FX["tel"] if sh in ("call", "call2") else FX.get(who, FX["s"]); s = X[i]; m = min(240, len(s) // 4); s[:m] *= np.linspace(0, 1, m); s[-m:] *= np.linspace(1, 0, m)
    y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={k},{fx},apad=pad_dur={.35 if who == 'h' else 0}", "-ar", str(SR), "-f", "f32le", "-"], input=s.astype("<f4").tobytes(), capture_output=True).stdout, np.float32).astype(float)
    buf.append((t, R(y))); ws = [dict(w=w, t=round(t + max(0, (p[0] - a) / k), 3), e=round(t + (p[1] - a) / k, 3)) for w, p in zip(tx.split(), tm)]; e = t + (b - a) / k; lines.append(dict(who=who, start=round(t, 3), end=round(e, 3), words=ws)); shots[-1]["lines"].append([round(t, 3), round(e, 3)]); t = e + TAIL.get(sh, GAP)
for i, s in enumerate(shots): s["end"] = shots[i + 1]["start"] if i + 1 < len(shots) else round(t, 3)
v = np.zeros(int((t + .5) * SR))
for a, y in buf: j = int(a * SR); y = y[:len(v) - j]; v[j:j + len(y)] += y
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "out/voice.wav"], input=v.astype("<f4").tobytes(), check=True)
D = dict(total=round(t, 2), shots=shots, lines=lines); json.dump(D, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(D, ensure_ascii=False))
print("total", D["total"]); print(*(f'{s["id"]} {round(s["end"] - s["start"], 1)}' for s in shots), sep=" | ")
