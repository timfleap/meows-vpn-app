"""Музыка серии 3: только рояль. Тема деда — шкатулка в фа мажоре, тема мальчика — три одинаковые ноты. На «Без звука» музыка обрывается."""
import sys
sys.path.append("../41-tuner")
from piano import *
Am, Dm, E7, F, Bb, C, Gm = (45, 52, 57, 60, 64), (38, 45, 53, 57, 62), (40, 47, 56, 59, 62), (41, 48, 57, 60, 65), (34, 46, 53, 58, 62), (36, 48, 55, 60, 64), (43, 50, 55, 58, 62)
BOX = ((0, 72), (2, 69), (3, 67), (5, 64), (6, 72), (8, 68), (9, 69), (11, 65), (12, 72), (14, 69), (15, 67), (17, 64))
def build(D, S, L, N):
    p, end = Piano(N), lambda i: L[i]["end"]; tt = np.arange(N) / SR
    def arp(a, b, ch, beat, v=5, lvl=.5, up=(0, 1, 2, 3, 4, 3, 2, 1)): # спокойные переборы
        q, i = a, 0
        while q < b - .1: c = ch[i // len(up) % len(ch)]; k = i % len(up); p.play(q, c[up[k]], v, lvl * (1 if k == 0 else .72), min(beat * (6 if k == 0 else 2.2), b - q + .1), .5); q += beat; i += 1
    def waltz(a, b, ch, beat, mel=(), up=0, v=.7, vary=0): # up — выше, как шкатулка; vary — одна нота мелодии чуть не та
        q, i = a, 0
        while q < b - .1:
            c = ch[i // 3 % len(ch)]
            if i % 3 == 0: p.play(q, c[0] + up, 5, v, min(beat * 2.6, b - q + .1))
            else: [p.play(q, m + up, 5, v * .57, beat * .55) for m in c[2:]]
            q += beat; i += 1
        for n, (k, m) in enumerate(mel):
            if a + k * beat < b - .05: p.play(a + k * beat, m + 12 * (up > 0) + (vary if n % 5 == 3 else 0), 5, v * .86, beat * 1.6)
    def pulse(a, b, m, beat, v0=.25, v1=.8, vel=5): # низкая нота стучит всё громче
        for q in np.arange(a, b - .05, beat): k = (q - a) / max(.1, b - a); [p.play(q, n, vel if k < .7 else 8, (v0 + (v1 - v0) * k) * (1 if n == m else .6), beat * .9, .2) for n in (m, m + 12)]
    hit = lambda q, a=1., notes=(21, 28, 33), v=13: [p.play(q, m, v, a / len(notes) ** .5, 4.5, 1.5) for m in notes]
    sting = lambda q, a=.35, notes=(88, 89, 94): [p.play(q + i * .02, m, 8, a, 3., 1.) for i, m in enumerate(notes)]
    line = lambda a, beat, ms, v=5, lvl=.6, d=1.8: [p.play(a + i * beat, m, v, lvl, beat * d, .4) for i, m in enumerate(ms) if m]
    boy = lambda a, lvl=.6: line(a, .32, (76, 76, 76, 0, 77, 77, 77, 0, 76, 74, 71), 5, lvl, 2.6)
    # крючок: двое, один врёт; объятия под шкатулку; два обвинения
    hit(.02, .8, (26, 33, 38), 8); arp(.35, S["open"] - .1, (Dm, Bb), .25, 5, .46); waltz(S["open"] + .05, S["sill"] - .05, (F, C, F, Dm), .3, BOX, 12, .55); hit(S["sill"] + .05, .6, (28, 34, 40), 8); pulse(S["sill"] + .5, S["dsad"] - .1, 28, .5, .25, .4)
    waltz(S["dsad"] + .1, S["hsad"] - .05, (Dm, Gm, E7), .33, ((0, 74), (2, 73), (3, 74), (5, 77), (6, 76), (8, 73)), 0, .62); hit(S["hsad"] + .05, .4, (33, 40), 5); boy(S["hsad"] + .15, .55)
    # как слышно ложь: мелодия ползёт вверх по полутонам
    p.play(S["falsh"] + .1, 88, 5, .3, 2.); line(S["wave"] + .15, .3, (57, 57, 57, 57, 58, 59, 60, 61), 5, .7); [p.play(S["wave2"] + .1 + d, m, 8, .5, 2.2, .8) for d, m in ((0, 69), (.28, 70))]; pulse(S["both"] + .1, S["where"] - .1, 33, .4, .3, .55); hit(S["where"] + .05, .5, (33, 40), 5)
    hit(S["ded1"] + .05, .4, (38, 45), 5); hit(S["host1"] + .05, .4, (33, 40), 5); pulse(S["wait"] + .1, S["flat"] - .1, 33, .33, .3, .7); hit(S["never"] + .1, .9, (26, 32, 38)); sting(S["never"] + .1, .3)
    # семь камертонов — семь ступеней; восьмой ноты нет
    arp(S["turnw"] + .2, S["wall7"], (Am, E7), .24, 5, .4); [p.play(S["wall7"] + .2 + i * .11, m, 8, .5, 1.6, .6) for i, m in enumerate((57, 59, 60, 62, 64, 65, 68))]; waltz(S["gift"] + .15, S["hold"] - .2, (F, C, F), .31, BOX, 12, .5, 1); pulse(S["hold"] + .1, S["tags"] - .1, 33, .45, .3, .55); line(S["tags"] + .05, .22, (57, 56, 55, 54, 53, 52, 51), 5, .5)
    s = S["sing"] + .2; [p.play(s + i * .1, m, 5, .4 + .03 * i, 3.4, 1.) for i, m in enumerate((45, 57, 64, 69, 76, 81, 88, 93))]; [p.play(s + .95 + i * .16, (81, 88, 93, 88)[i % 4], 5, .3 * (1 - i / 16), 1.6, .6) for i in range(13)]; hit(S["sing2"] + .05, .6, (28, 35), 8)
    pulse(S["hook8"] + .1, S["name"], 28, .5, .3, .6); q = S["name"] + .62; hit(q, 1.15, (21, 27, 33)); sting(q, .38); line(q + .9, .3, (62, 64, 62), 5, .5, 3)
    # «да» или «ад»
    arp(S["da"] + 1., S["shift"] - .1, (Dm,), .25, 5, .35); pulse(S["shift"] + .1, S["la"] - .1, 33, .33, .3, .8); [hit(S[k] + .08, .45 + .12 * i, (26, 33 + i), 8) for i, k in enumerate(("la", "re", "aa", "dd"))]; q = S["ad"] + .05; hit(q, 1.3, (21, 27, 33)); sting(q, .42)
    hit(S["notin"] + .1, .45, (28, 35), 5); hit(S["run"] + .17, 1., (22, 28, 34)); sting(S["run"] + .17, .34); pulse(S["run"] + .7, S["who"] - .1, 33, .25, .4, .9); pulse(S["who"] + .05, S["sit"] - .1, 28, .28, .35, .8)
    # ловушка: в кадре токката, потом тишина; похвала под шкатулку, где одна нота не та
    line(S["sit"] + .15, .27, (50, 57, 53, 57, 50, 57, 52, 56), 5, .6, .7); waltz(S["praise"] + .25, S["beat"] - .05, (F, C, F, Dm), .29, BOX, 12, .62, 1); hit(S["beat"] + .1, .9, (26, 32, 38)); pulse(S["beat"] + .5, S["turnb"], 33, .25, .3, .6); pulse(S["turnb"] + .1, S["smile"] - .6, 33, .5, .3, .55)
    line(S["smile"] + .15, .34, (84, 81, 79, 76), 5, .5, 2); pulse(S["turn2"] + .05, S["lips"] + .75, 33, .3, .35, 1.05); q = S["drop"] + .1; hit(q, .8, (26, 32, 38), 8); line(q + .8, .3, (81, 80, 79, 78, 77), 5, .45, 2)
    hit(S["deaf"] + .2, 1.3, (21, 27, 33)); sting(S["deaf"] + .2, .42); pulse(S["reads"] + .2, S["ears10"] - .1, 28, .33, .5, .8)
    # мальчик, Лиза, «мне нужен слух»
    hit(S["ears10"] + .05, .45, (33, 40), 5); boy(S["ears10"] + .15, .55); arp(S["boy"] + .1, S["lizam"] - .1, (F, Dm, E7), .27, 5, .42); hit(S["lizam"] + .1, .4, (33, 40), 5); arp(S["lizam"] + .5, S["lizak"] - .1, (Am, Dm), .3, 5, .36); [p.play(S["lizak"] + d, m, 5, .5, 2., .6) for d, m in ((.1, 33), (.1, 45), (1.36, 40), (1.36, 52), (1.78, 33), (1.78, 45), (2., 60), (2.2, 64))]
    pulse(S["why"] + .05, S["sluh"] - .1, 33, .33, .3, .7); hit(S["sluh"] + .1, .6, (28, 34, 40), 8); waltz(S["sluh"] + .5, S["sluh2"], (Dm, E7), .36, ((0, 74), (2, 73)), 0, .45); hit(S["sluh2"] + .1, .7, (26, 33), 8); line(S["sluh2"] + .3, .25, (57, 56, 55, 54, 53, 52), 5, .55)
    hit(S["shout"] + .4, 1.2); sting(S["shout"] + .4, .36); pulse(S["shout"] + .6, S["lock"] - .05, 33, .17, .5, 1.25); hit(S["lock"] + .12, 1.3, (21, 28, 34)); line(S["yours"] + .2, .5, (40, 39), 5, .5, 2.4); hit(end(68) + .02, 1., (21, 27, 34)); sting(end(68) + .02, .3)
    [p.play(S["hook9"] + .1 + i * .12, m, 5, .5, 3., 1.) for i, m in enumerate((57, 69, 81))]; hit(S["title"] + .1, .95, (21, 28, 33))
    pad = sum(np.sin(2 * np.pi * f * tt + i) * a for i, (f, a) in enumerate(((55, 1), (55.4, .7), (82.4, .45), (110.3, .2)))) * (.8 + .2 * np.sin(tt * .9)); g = np.zeros(N)
    for a, b, v in ((0, S["open"], .6), (S["sill"], S["dsad"], .7), (S["where"], S["flat"], .7), (S["hook8"], S["behind"], .8), (S["run"], S["sit"], .8), (S["turnb"], S["lips"] + .9, .6), (S["reads"], S["ears10"], .8), (S["why"], S["lock"] + 1, .9), (S["yours"], S["title"] + 3, .8)): g = np.maximum(g, v * np.interp(tt, [a, a + .6, b - .2, b], [0, 1, 1, 0]))
    m = p.out(.48, 2.9); return m / np.sqrt((m ** 2).mean()) * .05, np.stack([pad * g, pad * g]) * .007
