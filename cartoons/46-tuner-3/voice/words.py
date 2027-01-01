"""Время слов: ответ ElevenLabs (*.json) + паузы из записи -> words.txt. Запускался один раз, из папки ролика."""
import json, re, subprocess
ORDER = "n n d d n n d h n n n n n t d h n n n n n n d d n n n n n n n n n n n n n n n n n n n n n n n n t d d n t n n n n n n h n n n t d d h n d".split()
PER = {"h": 0, "d": 0, "n": 0}
def rows(who):
    f = f"voice/{who}"; W = json.load(open(f + ".json"))
    r = subprocess.run(["ffmpeg", "-i", f + ".mp3", "-af", "silencedetect=-38dB:0.2", "-f", "null", "-"], capture_output=True, text=True).stderr
    G = list(zip(map(float, re.findall(r"silence_start: (-?[\d.]+)", r)), map(float, re.findall(r"silence_end: ([\d.]+)", r)))); tag, out = False, [[]]
    for w, a, b in W:
        if w.startswith("["): tag = not w.endswith("]"); continue
        if tag: tag = not w.endswith("]"); continue
        if not out[-1]: a = next((e - .03 for s, e in G if a - .4 <= e <= a + .3), a)   # реплика начинается там, где кончилась тишина
        for s, e in G:
            if s - .05 <= a < e < b: a = e - .03                # слово начинается там, где кончилась тишина
            if a < s < b <= e + .3: b = s + .05                 # и кончается там, где тишина началась
        out[-1].append("%s %.2f %.2f" % (w, a, b))
        if w[-1] in ".?!:": out.append([])
    return [";".join(q) for q in out if q]
R = {"n": rows("arkady"), "h": rows("host"), "d": rows("ded")}; I = {k: iter(v) for k, v in R.items()}
with open("voice/words.txt", "w") as f:
    for who in ORDER: f.write(f"{who} {next(I['n' if who == 't' else who])}\n")
print({k: len(list(v)) for k, v in I.items()}, "осталось лишних")
