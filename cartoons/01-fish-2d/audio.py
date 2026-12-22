"""Музыка и звуки синтезом + голос -> out/mix.wav. Чужих сэмплов нет."""
import wave
import numpy as np

SR, DUR = 48000, 15
VOICE_AT = [.3, 3.95, 6.45, 9.1, 11.75]
mix, voice = np.zeros(SR * DUR), np.zeros(SR * DUR)
rng = np.random.default_rng(7)

def add(buf, at, x, vol=1.):
    i = int(at * SR); x = x[:max(0, len(buf) - i)]; buf[i:i + len(x)] += x * vol

def t_(d): return np.arange(int(d * SR)) / SR

def pluck(midi, d=.5):
    t = t_(d); f = 440 * 2 ** ((midi - 69) / 12)
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(8 * np.pi * f * t) * np.exp(-t * 25)) * np.exp(-t * 8) * np.minimum(1, t * 400)

def sweep(a, b, d, decay=3.):
    t = t_(d); f = a * (b / a) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay) * np.minimum(1, t * 200) * np.minimum(1, (d - t) * 100)

def whoosh(d=.45):
    n = np.convolve(rng.standard_normal(int(d * SR)), np.ones(24) / 24, "same")
    return n * np.sin(np.pi * t_(d) / d) ** 2

def groove(start, end, chords, beat=.25, vol=.16):
    pat, n = [0, 2, 1, 2, 3, 2, 1, 2], 0
    while start + n * beat < end - .05:
        ch = chords[n // 8 % len(chords)]; at = start + n * beat
        add(mix, at, pluck(ch[pat[n % 8]]), vol)
        if n % 4 == 0: add(mix, at, pluck(ch[0] - 24, .7), vol * 1.6)
        if n % 4 == 2: add(mix, at, rng.standard_normal(2000) * np.exp(-np.arange(2000) / 300), vol * .25)
        n += 1

major = [[72, 76, 79, 84], [69, 72, 76, 81], [65, 69, 72, 77], [67, 71, 74, 79]]
groove(0, 3.75, major)                                   # уют
for i, m in enumerate([67, 66, 65, 64]): add(mix, 3.8 + i * .22, pluck(m - 5, .8), .3)
groove(4.9, 6.2, [[57, 60, 64, 69]], .5, .13)            # грусть
add(mix, 6.15, whoosh(), .5)
groove(6.5, 7.9, [[67, 69, 71, 74]], .25, .12)           # ожидание
add(mix, 7.95, sweep(500, 1300, .14, 6), .5)             # нажатие
add(mix, 8.0, whoosh(.6), .8)
for i, m in enumerate([72, 76, 79, 84]): add(mix, 8.05 + i * .08, pluck(m, .9), .25)
for i in range(5): add(mix, 8.75 + i * .12, sweep(300 + i * 60, 900 + i * 90, .11, 5), .28)
groove(8.5, 13.5, major, .21, .17)                       # праздник
add(mix, 10.95, whoosh(.5), .6)
for i, m in enumerate([72, 79, 84, 88]): add(mix, 13.6 + i * .09, pluck(m, 1.2), .28)

for i, at in enumerate(VOICE_AT):
    with wave.open(f"out/vo/{i}.wav") as w:
        a = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768
    add(voice, at, a / np.abs(a).max(), .85)
env = np.convolve(np.abs(voice), np.ones(9600) / 9600, "same")
out = voice + mix * (1 - .5 * np.minimum(1, env * 12))   # музыка тише под голосом
out[-SR // 3:] *= np.linspace(1, 0, SR // 3)
with wave.open("out/mix.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.tanh(out * .9) * 32000).astype("<i2").tobytes())
