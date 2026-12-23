"""Слова и время: python3 count.py. Темп наших голосов около 2 слов в секунду, звёздочка — сцена, где речь не влезает."""
import re
words = lambda x: len(re.findall(r"[А-Яа-яЁё0-9-]+", x))
for n in range(1, 7):
    s = open(f"script/{n}.md").read(); sc = re.split(r"^### ", s, flags=re.M)[1:]; at = [int(q[0]) * 60 + int(q[2:4]) for q in sc] ; at.append(at[-1] + 2); L = [t for _, t in re.findall(r"^\*\*(.+?):\*\* (.+)$", s, re.M)]
    row = [f"{a // 60}:{a % 60:02d} {w}/{b - a}с{'*' if w / 2.2 > b - a else ''}" for q, a, b in zip(sc, at, at[1:]) for w in [sum(words(t) for t in re.findall(r"^\*\*.+?:\*\* (.+)$", q, re.M))]]
    print(f"{n}: слов {sum(map(words, L))}, знаков {sum(map(len, L))}, реплик {len(L)}, длина {at[-1]} с |", ", ".join(row), "| длинные:", [p.strip() for t in L for p in re.split(r"[.!?…]", t) if words(p) > 10])
