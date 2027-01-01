"""Музыка серии 2: только рояль и тихий низкий гул. Чужого — первые ноты токкаты ре минор (И. С. Бах, общественное достояние)."""
import sys
sys.path.append("../41-tuner")
from piano import *
Am, Dm, E7, F, Bb, C, Gm = (45, 52, 57, 60, 64), (38, 45, 53, 57, 62), (40, 47, 56, 59, 62), (41, 48, 57, 60, 65), (34, 46, 53, 58, 62), (36, 48, 55, 60, 64), (43, 50, 55, 58, 62)
def build(D, S, L, N):
    p, end, at = Piano(N), lambda i: L[i]["end"], lambda i: L[i]["start"]; tt = np.arange(N) / SR
    def arp(a, b, ch, beat, v=5, lvl=.5, up=(0, 1, 2, 3, 4, 3, 2, 1)): # спокойные переборы
        q, i = a, 0
        while q < b - .1: c = ch[i // len(up) % len(ch)]; k = i % len(up); p.play(q, c[up[k]], v, lvl * (1 if k == 0 else .72), min(beat * (6 if k == 0 else 2.2), b - q + .1), .5); q += beat; i += 1
    def waltz(a, b, ch, beat, mel=(), up=0, v=.7): # up — сдвиг аккордов вверх: шкатулка
        q, i = a, 0
        while q < b - .1:
            c = ch[i // 3 % len(ch)]
            if i % 3 == 0: p.play(q, c[0] + up, 5, v, min(beat * 2.6, b - q + .1))
            else: [p.play(q, m + up, 5, v * .57, beat * .55) for m in c[2:]]
            q += beat; i += 1
        for k, m in mel: p.play(a + k * beat, m, 5, v * .86, beat * 1.6)
    def pulse(a, b, m, beat, v0=.25, v1=.8, vel=5): # низкая нота стучит всё громче
        for q in np.arange(a, b - .05, beat): k = (q - a) / max(.1, b - a); [p.play(q, n, vel if k < .7 else 8, (v0 + (v1 - v0) * k) * (1 if n == m else .6), beat * .9, .2) for n in (m, m + 12)]
    hit = lambda q, a=1., notes=(21, 28, 33), v=13: [p.play(q, m, v, a / len(notes) ** .5, 4.5, 1.5) for m in notes]
    sting = lambda q, a=.35, notes=(88, 89, 94): [p.play(q + i * .02, m, 8, a, 3., 1.) for i, m in enumerate(notes)]
    line = lambda a, beat, ms, v=5, lvl=.6, d=1.8: [p.play(a + i * beat, m, v, lvl, beat * d, .4) for i, m in enumerate(ms) if m]
    # крючок: повязка, деньги, дверь
    hit(.02, .5, (33, 40), 8); arp(.3, S["face0"] - .1, (Am, Dm), .3, 5, .36); hit(S["face0"], .45, (26, 33), 8); pulse(S["face0"] + .5, S["nota"] - .1, 33, .5, .3, .5); pulse(S["nota"] + .1, S["door"] - .2, 33, .25, .3, .95); hit(S["door"] + .02, 1.15); sting(S["door"] + .02, .34)
    # вниз: бас спускается по ступеням
    line(S["down"] + .05, .42, (45, 44, 43, 42, 41, 40, 39, 38, 37, 36, 35)); line(S["down"] + .26, .42, (57, 56, 55, 54, 53, 52, 51, 50, 49, 48), 5, .32, .6); hit(S["steel"] + .05, .7, (28, 34, 40), 8)
    arp(S["nokey"] + .1, S["keys"] + .2, (Am, E7), .24); arp(S["opens"], S["four"], (Dm, E7), .21); [p.play(S["four"] + .1 + i * .11, m, 8, .5, .5) for i, m in enumerate((58, 57, 60, 59))]
    for q in (.75, 1.05): hit(S["tries"] + q, .5, (26, 32), 8)
    sting(S["left"] + .1, .2, (81, 88)); pulse(S["left"] + .5, S["who"], 33, .4, .3, .5); pulse(S["who"] + .1, S["fork"] - .2, 28, .5, .3, .5); hit(S["fork"] + .1, .75, (22, 28, 34)); sting(S["fork"] + .1, .26)
    pulse(S["cold"] + .2, S["clock"], 28, .45, .3, .45); pulse(S["clock"] + .1, S["knock"] - .1, 33, .5, .35, .85); hit(S["old"] + .1, .45, (28, 35), 5); arp(S["taken"], S["lie"] - .1, (Am, Bb), .3, 5, .42)
    waltz(S["lie"] + .1, S["blind1"] - .1, (Dm, Gm, E7, Am), .3, ((0, 74), (2, 73), (3, 74), (5, 77), (6, 76), (8, 74), (9, 73), (11, 69), (12, 74), (14, 76))); pulse(S["blind1"] + .1, S["stop"] - .1, 33, .3, .3, .8); hit(at(27), 1.1, (21, 27, 33)); hit(S["told"] + .1, .6, (26, 32, 38), 8); sting(S["told"] + .9, .3)
    # память и шифр
    arp(S["dark"] + .5, S["s1"] - .1, (F, C, Dm, Am), .25, 5, .42); pulse(S["stave"], S["bah"] - .15, 33, .3, .25, .9)
    q = at(41) + .06; hit(q, .9, (26, 38, 45)); [p.play(q + d, m + k, 13 if k else 8, .5, h, .5) for d, m, h in ((.12, 69, .1), (.21, 67, .1), (.30, 69, .8)) for k in (0, 12)]; [p.play(q + .95 + i * .075, m + k, 8, .5, .1 if i < 5 else 1.2, .4) for i, m in enumerate((67, 65, 64, 62, 61, 62)) for k in (0, 12)]
    arp(q + 1.7, S["more"], (Dm, Gm, Dm), .27, 5, .32); pulse(S["more"] + .2, S["tap"], 28, .5, .3, .5); hit(S["tap"] + .05, .5, (26, 33), 5)
    waltz(S["pipes"] + .05, S["money"] - .1, (F, C, F, Dm), .31, ((0, 72), (2, 69), (3, 67), (5, 64), (6, 72), (8, 68), (9, 69)), 12, .5); arp(S["money"] + .1, S["you"] - .2, (Dm, Am), .34, 5, .5)
    # выбор, ответ, четыре ноты
    hit(S["you"] + .1, .6, (26, 33), 8); hit(S["play"] + .05, .9); pulse(S["play"] + .6, S["if2"], 33, .4, .35, .7); pulse(S["if2"], S["ans"] - .1, 33, .25, .5, 1.05); hit(S["da"] + .15, 1., (21, 28, 34)); sting(S["da"] + .15, .32); pulse(S["hold"] + .1, S["p4"] - .1, 28, .22, .25, .5); hit(S["clunk"] + .08, .7, (28, 35, 40), 8)
    # мальчик: тема стука — три одинаковые ноты
    arp(S["three"] + .1, S["all"] - .2, (Am, F, Dm, E7), .29, 5, .4); [p.play(S[k] + d, m, 5, .7, .9, .5) for k, d, m in (("three", .3, 76), ("three", .6, 76), ("three", .9, 76), ("boy", .5, 77), ("boy", .8, 77), ("boy", 1.1, 77), ("boy", 1.7, 76), ("ten", .3, 74), ("ten", .6, 74), ("ten", .9, 74), ("ten", 1.5, 71))]
    pulse(S["all"] + .2, S["ask"], 33, .28, .3, .8); pulse(S["ask"] + .1, S["ded"] + 1.1, 33, .3, .25, .8); hit(S["ded"] + 1.2, 1.1); sting(S["ded"] + 1.2, .36); hit(S["save"] + .1, .45, (28, 35), 5); hit(S["warn"] + .25, 1., (22, 28, 34)); sting(S["warn"] + .25, .3)
    pulse(S["ajar"] + .05, S["arkasha"] - .1, 33, .17, .3, 1.15); [p.play(S["ajar"] + .3 + i * .17, m, 8, .2 + .022 * i, .5) for i, m in enumerate((57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69))]
    [p.play(S["arkasha"] + .1 + i * .09, m, 8, .55, 3., .8) for i, m in enumerate((41, 48, 53, 57, 60, 65, 69, 72))]; waltz(S["arkasha"] + .95, S["wait"] + 1.2, (F, C, F), .36, ((0, 72), (2, 69), (3, 67), (5, 64), (6, 72), (8, 68)), 12, .5); hit(end(68) - .1, .9, (21, 27, 34)); sting(end(68) - .1, .26)
    hit(S["title"] + .1, .9, (21, 28, 33)); [p.play(S["title"] + .9 + i * .55, m + k, 8 if k else 5, a, 2.5, 1.2) for i, m in enumerate((74, 76, 74)) for k, a in ((0, .7), (-24, .4))]   # ре-ми-ре: дед
    pad = sum(np.sin(2 * np.pi * f * tt + i) * a for i, (f, a) in enumerate(((55, 1), (55.4, .7), (82.4, .45), (110.3, .2)))) * (.8 + .2 * np.sin(tt * .9)); g = np.zeros(N)
    for a, b, v in ((0, S["down"], .6), (S["steel"], S["opens"], .7), (S["who"], S["knock"], .7), (S["whot"], S["lie"], .8), (S["stop"], S["dark"], 1.), (S["more"], S["pipes"], .4), (S["you"], S["ans"], .7), (S["da"], S["three"], .4), (S["all"], S["arkasha"], .9), (S["wait"], S["title"] + 3, .8)): g = np.maximum(g, v * np.interp(tt, [a, a + .8, b - .3, b], [0, 1, 1, 0]))
    m = p.out(.42, 2.6); return m / np.sqrt((m ** 2).mean()) * .05, np.stack([pad * g, pad * g]) * .008
