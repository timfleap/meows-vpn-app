"""Голос: вырезаем лишнюю фразу (слова с «-») и длинные паузы, чуть ускоряем -> out/voice.wav; планы и время слов -> out/timing.js."""
import json, re, subprocess, wave, numpy as np
SR, GAP, SPEED, HEAD, TAIL = 48000, .13, 1.15, .06, .9
LONG = {"долларов.": .22, "бутерброда.": .42, "Антверпен,": .3, "вниз.": .22, "пусты.": .3, "лесу.": .3, "бутерброд.": .32, "торговца.": .36, "лет.": .3}   # где пауза работает на напряжение
SHOTS = [("vault", "Они"), ("bread", "А"), ("city", "Антверпен,"), ("door", "Хранилище"), ("trader", "За"), ("gang", "В"), ("alarm", "Сигнализация"), ("boxes", "Больше"), ("road", "Идеальное"), ("bag", "Конверты"), ("dna", "А@67"), ("cell", "Ему"), ("gems", "А@78")]
COLOR = {"миллионов": "y", "сто": "y", "долларов.": "y", "бутерброда.": "r", "Антверпен,": "y", "неприступным.": "y", "торговец": "y", "камнями.": "y", "банда": "r", "молчала.": "r", "ста": "y", "Больше": "y", "ячеек": "y", "Идеальное": "g", "ограбление.": "g", "мусор": "r", "бутерброд.": "r", "надкусанный": "r", "ДНК": "r", "десять": "y", "лет.": "y", "нашли": "r", "не": "r"}
def load(f, af="anull"): return np.frombuffer(subprocess.run(f"ffmpeg -v error -i {f} -af {af} -ac 1 -ar {SR} -f f32le -".split(), capture_output=True, check=True).stdout, "<f4").astype(float)
def main():
    x = load("voice/fuad.mp3"); W = [(a, float(b), float(c)) for a, b, c in (l.split() for l in open("voice/words.txt"))]; H = 240
    e = np.array([np.sqrt((x[i:i + H * 2] ** 2).mean()) for i in range(0, len(x) - H * 2, H)]); quiet = e < .02 * np.percentile(e, 98) + .003; hop = H / SR
    out, words, t = [], [], 0.; i = 0
    while i < len(W):   # кусок от тишины до тишины
        if W[i][0][0] == "-": i += 1; continue
        j = i
        while j + 1 < len(W) and W[j + 1][0][0] != "-" and not re.search(r"[.!?]$", W[j][0]) and W[j][0] not in LONG: j += 1
        a, b = W[i][1], W[j][2]; s = pause(quiet, hop, W[i - 1], W[i])[1] - .05 if i else 0; f = pause(quiet, hop, W[j], W[j + 1])[0] + .06 if j + 1 < len(W) else len(x) / SR; s = max(0, s)
        if j + 1 == len(W): k = len(quiet) - 1; k -= int(np.argmin(quiet[::-1])); f = min(f, k * hop + .06)
        seg = x[int(s * SR):int(f * SR)].copy(); n = int(.012 * SR); seg[:n] *= np.linspace(0, 1, n); seg[-n * 2:] *= np.linspace(1, 0, n * 2)
        words += [[w, t + max(0, p - s), t + min(q, f) - s, w0] for w0, (w, p, q) in enumerate(W[i:j + 1], i)]; g = max(0, LONG.get(W[j][0], GAP) * SPEED - .11); out += [seg, np.zeros(int(g * SR))]; t += (len(seg) + int(g * SR)) / SR; i = j + 1
    y = np.concatenate(out); wr("out/_v.wav", y); y = load("out/_v.wav", f"atempo={SPEED}"); T = [[w, round(HEAD + a / SPEED, 3), round(HEAD + b / SPEED, 3), k] for w, a, b, k in words]
    total = round((HEAD + words[-1][2] / SPEED + TAIL) * 25) / 25; v = np.zeros(int(total * SR)); n = int(HEAD * SR); v[n:n + len(y)] = y[:len(v) - n]; wr("out/voice.wav", v)
    find = lambda q, k0: next(k for k in range(k0, len(T)) if (T[k][3] == int(q.split("@")[1]) if "@" in q else T[k][0] == q)); shots, k = [], 0
    for id, q in SHOTS: k = find(q, k); shots.append({"id": id, "start": 0 if not shots else round((T[k][1] - .1) * 25) / 25})
    D = {"total": total, "shots": shots, "words": [{"w": w, "a": a, "b": b, "c": COLOR.get(w, "")} for w, a, b, _ in T]}; json.dump(D, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("window.T=" + json.dumps(D, ensure_ascii=False)); print(total, [(s["id"], s["start"]) for s in shots])
def pause(quiet, hop, p, q):   # самая длинная тишина между двумя словами: (начало, конец)
    lo, hi = int((p[1] + .12) / hop), min(len(quiet), int((q[1] + .2) / hop)); best = (0, 0); k = lo
    while k < hi:
        n = k
        while n < len(quiet) and quiet[n]: n += 1
        if n - k > best[1] - best[0]: best = (k, n)
        k = max(n, k) + 1
    assert best[1] > best[0], (p, q); return best[0] * hop, best[1] * hop
def wr(f, y):
    with wave.open(f, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32000).astype("<i2").tobytes())
if __name__ == "__main__": main()
