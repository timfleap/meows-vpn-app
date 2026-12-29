"""Голоса: выравниваем громкость по словам (тихое слово не тонет), добавляем разборчивость, раскладываем по местам."""
from fx import *
ROOM = {"mic": (.03, .5), "hall": (.1, 1.5), "kit": (.05, .5), "dine": (.07, .8), "fire": (.07, .7), "door": (.12, 1.1)}
PLACE = [("mic", range(0, 5)), ("hall", (5, 6, 7)), ("mic", (8, 10, 11)), ("kit", (9,)), ("dine", (12, 13, 14, 16, 17, 18, 20, 21)), ("mic", (15, 19, 22, 23, 24, 25, 26, 27, 28, 29, 33)), ("fire", (30, 31, 32)), ("hall", (34, 35, 36))]
where = {i: p for p, q in PLACE for i in q}
CHAIN = "highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=.9:g=3.5,equalizer=f=9000:t=q:w=.8:g=1.5,atempo={}"
rms = lambda x: float(np.sqrt((np.asarray(x) ** 2).mean()) + 1e-9)
def loud(x): e = np.sqrt(np.convolve(x ** 2, np.ones(1440) / 1440, "same")); q = e[e > .25 * e.max()]; return rms(q)   # громкость без тишины внутри слова
def level(x, l, pre):   # усиление ведём плавно от слова к слову
    n = np.arange(len(x)) / SR; at, k = [], []
    for w in l["words"]:
        a, b = w["t"] - l["start"] + pre, w["e"] - l["start"] + pre; q = x[int(a * SR):int(b * SR)]
        if len(q) > 600: at += [a + .02, b - .02]; k += [np.clip(.16 / loud(q), .35, 7)] * 2
    x = x * np.interp(n, at, k); e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same")) + 1e-6; return x * np.minimum(1, (.2 / e) ** .5)   # и мягкий компрессор сверху
def speak(m, D):
    raw, prev = {}, {}
    for i, l in enumerate(D["lines"]):
        f, a, b = l["src"]; who = l["who"]; key = (f, D["speed"].get(who, 1))
        if key not in raw: raw[key] = load(f"voice/{f}.mp3", CHAIN.format(key[1]))
        pre = min(.07, l["start"], max(0, a - prev.get(key, 0))); prev[key] = b; x = fade(raw[key][int((a - pre) * SR):int((b + .05) * SR)], .008, .05); x = level(x, l, pre); q = l["start"] - pre
        m.add(m.vox, q, x); m.wide(m.vox, q, x, *ROOM[where[i]])
