"""python3 story.py: голос -> out/voice.wav (паузы короче, темп чуть бодрее) + out/timing.js(on) со словами и планами."""
import json, subprocess, numpy as np
SR, TEMPO, GAP = 48000, 1.08, .27
W = """Говорят, .16 .88|этот 1.04 1.36|маленький 1.44 1.92|ключ 2 2.56|мог 2.64 2.8|спасти 2.88 3.28|«Титаник». 3.36 4.08|Апрель 4.8 5.2|тысяча 5.36 5.68|девятьсот 5.76 6.08|двенадцатого. 6.16 7.24|Перед 7.52 7.76|самым 7.8 8.08|рейсом 8.16 8.64|одного 8.72 9.04|офицера 9.08 9.6|снимают 9.68 10.08|с 10.12 10.16|корабля. 10.24 10.96|Он 11.2 11.28|сходит 11.36 11.68|на 11.76 11.84|берег... 11.92 12.52|и 12.8 12.88|забывает 12.96 13.44|отдать 13.52 13.84|ключ. 13.92 14.56|От 14.8 14.88|шкафчика 14.96 15.44|с 15.48 15.52|биноклями. 15.6 16.44|«Титаник» 16.784 17.52|уходит 17.6 18|без 18.08 18.16|него. 18.24 18.96|Ночь. 19.36 20.04|Атлантика. 20.24 21.28|Дозорный 21.6 22.08|всматривается 22.12 22.8|в 22.84 22.88|темноту... 22.96 23.76|голыми 24 24.32|глазами. 24.4 25.24|Айсберг! 25.6 26.44|Поздно. 26.8 27.56|Потом 27.904 28.08|его 28.16 28.32|спросили: 28.36 29.16|с 29.36 29.44|биноклем 29.56 30|вы 30.08 30.16|бы 30.24 30.32|заметили 30.4 30.88|раньше? 30.96 31.64|Да. 31.92 32.4|Насколько? 32.64 33.56|Настолько, 33.92 34.6|чтобы 34.72 34.96|обойти. 35.04 35.8|Того 36.144 36.32|офицера 36.36 36.88|звали 36.96 37.28|Дэвид 37.36 37.68|Блэр. 37.76 38.36|А 38.56 38.64|его 38.72 38.8|ключ... 38.88 39.44|продали 39.6 40|за 40.08 40.16|девяносто 40.24 40.8|тысяч 40.88 41.2|фунтов. 41.28 41.9"""
W = [(a, float(b), float(c)) for a, b, c in (q.split(" ") for q in W.split("|"))]
SHOT = [("key", 0), ("dock", 7), ("order", 11), ("off", 19), ("pocket", 23), ("locker", 27), ("sail", 31), ("night", 35), ("nest", 37), ("eyes", 41), ("berg", 43), ("hit", 44), ("court", 45), ("ask", 48), ("yes", 54), ("howmuch", 55), ("miss", 56), ("name", 59), ("sold", 64)]   # план начинается со слова N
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
    if w["w"][-1] in ".!?" and not w["w"].endswith("..."): lines.append(dict(who="n", start=cur[0]["t"], end=cur[-1]["e"], words=cur)); cur = []
D = dict(total=round(tm(41.9) + 1.3, 2), shots=shots, lines=lines); json.dump(D, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(D, ensure_ascii=False))
print("cut", round(sum(b - a for a, b in cuts) / SR, 2), "total", D["total"]); print(*(f'{s["id"]} {s["start"]}' for s in shots), sep=" | ")
