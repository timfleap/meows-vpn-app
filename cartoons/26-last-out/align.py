"""Время каждого слова: распознавание (Whisper) + сверка с voice/text.txt -> out/words_raw.txt, потом snap.py."""
import difflib, os, re, subprocess, sys, numpy as np, torch
from transformers import WhisperProcessor, WhisperForConditionalGeneration as Wh
torch.set_num_threads(2); SR = 16000; x = np.frombuffer(subprocess.run("ffmpeg -v error -i voice/fuad.mp3 -ac 1 -ar 16000 -f f32le -".split(), capture_output=True).stdout, "<f4"); M = "openai/whisper-small"
P = WhisperProcessor.from_pretrained(M, local_files_only=True); m = Wh.from_pretrained(M, local_files_only=True, attn_implementation="eager")
e = np.array([np.sqrt((x[i:i + 320] ** 2).mean()) for i in range(0, len(x) - 320, 160)]); q = e < .02 * np.percentile(e, 98) + .003; cuts = [0]
while cuts[-1] < len(x) / SR - 24:   # режем по паузам, куски до 24 с
    lo, hi = int((cuts[-1] + 14) * 100), int((cuts[-1] + 24) * 100); best = max(range(lo, min(hi, len(q))), key=lambda k: next((n for n in range(200) if not (q[max(0, k - n)] and q[min(len(q) - 1, k + n)])), 200)); cuts.append(best / 100)
cuts.append(len(x) / SR); R = []
for a, b in zip(cuts, cuts[1:]):
    f = P(x[int(a * SR):int(b * SR)], sampling_rate=SR, return_tensors="pt", return_attention_mask=True)
    with torch.no_grad(): o = m.generate(f.input_features, attention_mask=f.attention_mask, language="ru", task="transcribe", return_token_timestamps=True, num_frames=torch.tensor([int((b - a) * 100)]))
    ids, ts = o["sequences"][0], o["token_timestamps"][0]; w = None
    for i, t in zip(ids.tolist(), ts.tolist()):
        if i >= P.tokenizer.convert_tokens_to_ids("<|endoftext|>"): continue
        s = P.tokenizer.convert_ids_to_tokens([i])[0]
        if s.startswith("Ġ") or w is None: w = [[], a + t, a + t]; R.append(w)
        w[0].append(i); w[2] = a + t
    print(round(a, 1), round(b, 1), P.decode(ids, skip_special_tokens=True), flush=True)
n = lambda s: re.sub(r"[^а-я0-9]", "", s.lower().replace("ё", "е")); H = [(n(P.tokenizer.decode(w[0])), w[1]) for w in R]; H = [h for h in H if h[0]]; S = open("voice/text.txt").read().split(); K = [n(s) for s in S]; st = [None] * len(S)
for op, a, b, c, d in difflib.SequenceMatcher(None, K, [h[0] for h in H], autojunk=False).get_opcodes():
    if op == "equal" or (op == "replace" and b - a == d - c):
        for i in range(b - a): st[a + i] = H[c + i][1]
known = [i for i in range(len(S)) if st[i] is not None]; print("нет времени:", [S[i] for i in range(len(S)) if st[i] is None]); L = [len(k) + 1 for k in K]
for i in range(len(S)):
    if st[i] is None:
        a = max([k for k in known if k < i], default=None); b = min([k for k in known if k > i], default=None); ta = st[a] if a is not None else 0; tb = st[b] if b is not None else len(x) / SR; a = a if a is not None else 0; b = b or len(S); st[i] = ta + (tb - ta) * sum(L[a:i]) / sum(L[a:b])
en = [min(st[i + 1] if i + 1 < len(S) else len(x) / SR, st[i] + .12 + .09 * L[i]) for i in range(len(S))]
open("out/words_raw.txt", "w").write("\n".join(f"{w} {a:.3f} {b:.3f}" for w, a, b in zip(S, st, en)) + "\n")
