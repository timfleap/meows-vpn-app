"""python3 words.py h v a s: слова с метками времени из voice/*.wav (faster-whisper) -> voice/*.json"""
import json, subprocess, sys, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=3)
for k in sys.argv[1:]:
    a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"voice/{k}.mp3", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    s, _ = m.transcribe(a, language="ru", beam_size=5, word_timestamps=True, condition_on_previous_text=False)
    w = [[x.word.strip(), round(x.start, 2), round(x.end, 2)] for q in s for x in q.words]; json.dump(w, open(f"voice/{k}.json", "w"), ensure_ascii=False); print(k, " ".join(x[0] for x in w), flush=True)
