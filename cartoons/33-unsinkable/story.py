"""python3 story.py: голос -> out/voice.wav (паузы короче, темп чуть бодрее) + out/timing.js(on) со словами и планами."""
import json, subprocess, numpy as np
SR, TEMPO, GAP = 48000, 1.07, .26
W = """Море .32 .68|трижды .8 1.36|пыталось 1.44 1.84|забрать 1.92 2.32|эту 2.4 2.56|женщину. 2.64 3.6|Тысяча 4.24 4.56|девятьсот 4.72 5.04|одиннадцатый 5.2 5.68|год. 5.76 6.32|Она 6.56 6.8|стюардесса 7.227 7.84|на 7.92 7.96|огромном 8 8.56|лайнере. 8.64 9.4|В 9.68 9.76|борт 9.84 10.08|врезается 10.12 10.64|военный 10.72 11.12|крейсер. 11.2 11.96|Выжила. 12.24 13|Через 13.344 13.6|семь 13.64 13.84|месяцев 13.92 14.72|новый 14.88 15.12|корабль. 15.2 15.94|«Титаник». 15.96 16.8|В 17.107 17.12|шлюпке 17.2 17.6|ей 17.68 17.84|бросили 17.96 18.24|на 18.32 18.4|руки 18.48 18.64|чужого 18.72 19.12|младенца. 19.16 20.08|Выжили 20.32 20.72|оба. 20.88 21.44|Ещё 21.92 22.16|четыре 22.24 22.56|года. 22.64 23.307|Третий 23.333 23.6|корабль 23.68 24.24|близнец 24.32 24.8|«Титаника». 24.84 25.76|Взрыв! 25.84 26.6|Шлюпку 26.64 27.04|тянет 27.12 27.44|прямо 27.56 27.76|под 27.84 27.92|винты. 28 28.76|Она 28.8 28.96|прыгает... 29.04 29.96|и 30 30.08|снова 30.16 30.48|выживает. 30.56 31.604|А 31.761 31.801|потом... 31.841 32.641|вернулась 32.721 33.121|работать 33.201 33.601|в 33.681 33.761|море. 33.881 34.601|Её 34.721 34.921|звали 34.961 35.441|Вайолет 35.521 36.001|Джессоп. 36.081 36.881|Мисс 36.961 37.281|Непотопляемая. 37.361 38.5"""
W = [(a, float(b), float(c)) for a, b, c in (q.split(" ") for q in W.split("|"))]
SHOT = [("hook", 0), ("liner", 6), ("deck", 10), ("ram", 15), ("live1", 20), ("night", 21), ("titanic", 26), ("boat", 27), ("live2", 35), ("britannic", 37), ("blast", 44), ("screw", 45), ("jump", 50), ("live3", 52), ("back", 55), ("name", 61)]   # план начинается со слова N
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "voice/raw.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(float)
h = 480; e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)]); q = e < .035 * e.max(); cuts, i = [], 0
while i < len(q):   # тишина длиннее GAP сжимается до GAP, на повороте чуть длиннее
    if not q[i]: i += 1; continue
    j = i
    while j < len(q) and q[j]: j += 1
    a, b = i * h, j * h; keep = int((GAP if i else .12) * SR)
    if b - a > keep: m = (a + b) // 2 if i else a; d = b - a - keep; cuts.append((max(a, m - d // 2), max(a, m - d // 2) + d))
    i = j
out, p = [], 0
for a, b in cuts: out.append(x[p:a].copy()); p = b
out.append(x[p:].copy())
for s in out: n = min(240, len(s)); s[:n] *= np.linspace(0, 1, n) if n else 1; s[len(s) - n:] *= np.linspace(1, 0, n) if n else 1
def tm(t): return (t - sum(max(0, min(t, b / SR) - a / SR) for a, b in cuts)) / TEMPO + .1
y = np.concatenate(out); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={TEMPO},highpass=f=60,equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=.9:g=3,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,adelay=100", "-ar", str(SR), "out/voice.wav"], input=y.astype("<f4").tobytes(), check=True)
def on(t):   # точное начало слова по звуку: ближайший конец тишины
    k = int(t * 100); r = [i for i in range(max(1, k - 12), min(len(q), k + 25)) if q[i - 1] and not q[i]]; return min(r, key=lambda i: abs(i - k)) / 100 if r else t
words = [dict(w=a, t=round(tm(b), 3), e=round(tm(c), 3)) for a, b, c in W]
shots = [dict(id=s, start=0 if not n else round(tm(on(W[n][1])) - .06, 3)) for s, n in SHOT]
lines, cur = [], []
for w in words:
    cur.append(w)
    if w["w"][-1] in ".!" and w["w"] != "потом..." and w["w"] != "прыгает...": lines.append(dict(who="n", start=cur[0]["t"], end=cur[-1]["e"], words=cur)); cur = []
D = dict(total=round(tm(38.5) + 1.5, 2), shots=shots, lines=lines); json.dump(D, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(D, ensure_ascii=False))
print("cut", round(sum(b - a for a, b in cuts) / SR, 2), "total", D["total"]); print(*(f'{s["id"]} {s["start"]}' for s in shots), sep=" | ")
