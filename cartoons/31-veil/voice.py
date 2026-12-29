"""Голоса серий 2–5: громкость ровняем по словам (тихое слово не тонет), добавляем разборчивость, раскладываем по местам."""
import sys
sys.path[:0] = ["../23-censor-2"]
from fx import *
ROOM = {"mic": (.03, .5), "hall": (.07, 1.3), "room": (.045, .6), "dine": (.055, .8), "box": (.05, .22), "stone": (.075, 1.2), "door": (.09, 1.)}   # доля эха и его длина
CHAIN = {"e": "highpass=f=70,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=2600:t=q:w=.9:g=4.5,equalizer=f=8000:t=q:w=.8:g=2", "a": "highpass=f=110,equalizer=f=300:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=.9:g=4,equalizer=f=9000:t=q:w=.8:g=1.5"}
BASE = "highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=.9:g=3.5,equalizer=f=9000:t=q:w=.8:g=1.5"
rms = lambda x: float(np.sqrt((np.asarray(x) ** 2).mean()) + 1e-9)
def loud(x): e = np.sqrt(np.convolve(x ** 2, np.ones(1440) / 1440, "same")); q = e[e > .25 * e.max()]; return rms(q)   # громкость без тишины внутри слова
def level(x, l, pre):   # усиление ведём плавно от слова к слову
    n = np.arange(len(x)) / SR; at, k = [], []
    for w in l["words"]:
        a, b = w["t"] - l["start"] + pre, w["e"] - l["start"] + pre; q = x[int(a * SR):int(b * SR)]
        if len(q) > 600: at += [a + .02, b - .02]; k += [np.clip(.16 / loud(q), .35, 8)] * 2
    x = x * np.interp(n, at, k); e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same")) + 1e-6; return x * np.minimum(1, (.2 / e) ** .5)   # и мягкий компрессор сверху
def speak(m, D, PLACE):
    raw, prev = {}, {}; where = {i: p for p, q in PLACE.items() for i in q}
    for i, l in enumerate(D["lines"]):
        f, a, b = l["src"]; who = l["who"]; key = (f, D["speed"].get(who, 1))
        if key not in raw: raw[key] = load(f"voice/{f}.mp3", CHAIN.get(who, BASE) + f",atempo={key[1]}")
        pre = min(.07, l["start"], max(0, a - prev.get(key, 0))); prev[key] = b; x = fade(raw[key][int((a - pre) * SR):int((b + .05) * SR)], .008, .05); x = level(x, l, pre); q = l["start"] - pre
        m.add(m.vox, q, x); m.wide(m.vox, q, x, *ROOM[where.get(i, "mic")])
