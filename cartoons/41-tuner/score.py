"""Музыка серии: только рояль и тихий низкий гул. Всё сыграно здесь, кроме первых нот «К Элизе» (Бетховен, общественное достояние)."""
from piano import *
Am, Dm, E7, F, Bb, C, G7 = (45, 52, 57, 60, 64), (38, 45, 53, 57, 62), (40, 47, 56, 59, 62), (41, 48, 57, 60, 65), (34, 46, 53, 58, 62), (36, 48, 55, 60, 64), (43, 47, 53, 59, 62)
def build(D, S, L, N):
    p, end = Piano(N), lambda i: L[i]["end"]; T = D["total"]
    def arp(a, b, ch, beat, v=5, lvl=.5, up=(0, 1, 2, 3, 4, 3, 2, 1)): # спокойные переборы
        q, i = a, 0
        while q < b - .1: c = ch[i // len(up) % len(ch)]; k = i % len(up); p.play(q, c[up[k]], v, lvl * (1 if k == 0 else .72), min(beat * (6 if k == 0 else 2.2), b - q + .1), .5); q += beat; i += 1
    def waltz(a, b, ch, beat, mel=()):
        q, i = a, 0
        while q < b - .1:
            c = ch[i // 3 % len(ch)]
            if i % 3 == 0: p.play(q, c[0], 5, .7, min(beat * 2.6, b - q + .1))
            else: [p.play(q, m, 5, .4, beat * .55) for m in c[2:]]
            q += beat; i += 1
        for k, m in mel: p.play(a + k * beat, m, 5, .6, beat * 1.6)
    def pulse(a, b, m, beat, v0=.25, v1=.8, vel=5): # низкая нота стучит всё громче
        for q in np.arange(a, b - .05, beat): k = (q - a) / max(.1, b - a); [p.play(q, n, vel if k < .7 else 8, (v0 + (v1 - v0) * k) * (1 if n == m else .6), beat * .9, .2) for n in (m, m + 12)]
    def hit(q, a=1., notes=(21, 28, 33), v=13): [p.play(q, m, v, a / len(notes) ** .5, 4.5, 1.5) for m in notes]      # удар — низкие струны рояля
    def sting(q, a=.35, notes=(88, 89, 94)): [p.play(q + i * .02, m, 8, a, 3., 1.) for i, m in enumerate(notes)]      # высокий холодный аккорд
    hit(.02, .45, (33, 40), 8); pulse(S["liza0"], S["bad"], 33, .55, .3, .5); hit(S["host0"], .5, (26, 33), 8); sting(S["ark0"] + .05, .3); pulse(S["word0"], S["blank"], 33, .275, .3, .8); hit(end(5) + .02, 1.)
    waltz(S["intro"] + .1, S["wife"] - .15, (Dm, G7, C, F, Dm, E7, Am, Am), .33, ((0, 74), (2, 77), (3, 76), (5, 74), (6, 72), (8, 76), (9, 69), (12, 74), (14, 77), (15, 74), (17, 71), (18, 72), (21, 69)))
    [p.play(end(11) - .22 + i * .03, m, 13, .42, 1.6, .5) for i, m in enumerate((38, 50, 57, 62, 65))]
    arp(S["phone"] + .3, S["back0"], (Am, F, Dm, E7), .21); arp(S["liza1"] + .4, S["liza2"] + 1., (Am, Dm), .42, 5, .42); sting(S["host2"], .16, (82, 88)); hit(S["liza2"], .3, (28, 40), 5)
    [p.play(S["check"] + .35 + i * .16, m, 8, .5, 2.4) for i, m in enumerate((45, 52, 57, 61, 64, 69))]; [p.play(S["strings"] + .5 + i * .05, m, 8, .34, 2.) for i, m in enumerate((57, 61, 64, 69, 73, 76))]
    pulse(S["turn"] + .1, S["again"] + .8, 33, .5, .3, .62); sting(S["sly"], .28); hit(S["week"], .35, (28, 35), 5)
    pulse(S["stave"], S["beda"] - .05, 33, .3, .25, 1.); hit(end(40) + .04, 1.2); sting(end(40) + .04, .4)
    pulse(S["hush"], S["g1"] - .3, 28, .5, .3, .6); hit(S["loom"] + .1, .55, (26, 32), 8); sting(S["wink"] + .2, .16, (81, 88))
    hit(S["gde"] + .3, .5, (28, 40), 8); pulse(S["noeyes"] + .3, S["d1"] - .3, 28, .5, .3, .4); hit(end(53) - .3, .7, (26, 33, 38)); hit(S["eye"] + .1, .8, (21, 27, 34)); sting(S["eye"] + .1, .34); pulse(S["eye"] + .6, S["lid"], 21, .4, .4, .8)
    arp(S["lid"] + .2, S["past"] - .2, (Am, Bb, E7, Am), .27, 5, .5); [p.play(S["past"] - .1 + i * .19, m, 5, .55, 1.) for i, m in enumerate((88, 87, 88, 87, 88, 83, 86, 84, 81))]; arp(S["past"], S["now"] - .1, (Am,), .38, 5, .4); hit(S["now"] + .1, 1.05); sting(S["now"] + .1, .34)
    pulse(S["done"] + .3, S["lock"], 33, .42, .35, .85); hit(S["no"], 1., (26, 32, 38)); pulse(S["sit"] + .3, S["ask"] - .2, 28, .5, .35, .5)
    hit(S["where"] + .3, .95, (21, 28, 34)); pulse(S["maestro"] + .3, S["shut"], 28, .36, .35, .95); hit(S["shut"] + .35, 1., (22, 28, 34)); pulse(S["shut"] + 1., S["need"], 33, .24, .4, 1.1); hit(S["need"], .7, (21, 33)); hit(end(72) - .3, 1.0); sting(end(72) - .3, .3)
    for i, (m, q) in enumerate(zip((70, 76, 74, 69), (.9, 1.45, 2., 2.55))): [p.play(end(72) + q, m + k, 8, a, 2.5, 1.) for k, a in ((0, .7), (12, .35), (-24, .5))]
    hit(S["title"] + .1, .9, (21, 28, 33)); [p.play(S["title"] + 1.4 + i * .5, m, 5, .7, 2.5, 1.2) for i, m in enumerate((82, 88, 86))]    # последней ноты слова нет: история не закончена
    tt = np.arange(N) / SR; pad = sum(np.sin(2 * np.pi * f * tt + i) * a for i, (f, a) in enumerate(((55, 1), (55.4, .7), (82.4, .45), (110.3, .2)))) * (.8 + .2 * np.sin(tt * .9)); g = np.zeros(N)
    for a, b, v in ((0, S["intro"], .6), (S["liza1"], S["check"], .5), (S["turn"], S["beda"] - .1, .8), (S["plea"], S["floor"], .8), (S["eye"], S["lid"], 1.), (S["now"], S["sit"], .9), (S["sit"], S["title"] + 3, 1.)): g = np.maximum(g, v * np.interp(tt, [a, a + .8, b - .3, b], [0, 1, 1, 0]))
    m = p.out(.42, 2.6); return m / np.sqrt((m ** 2).mean()) * .05, np.stack([pad * g, pad * g]) * .012
