"""Реплики клиента: Qwen3-TTS (Voice Design), открытая демо-страница на Hugging Face. python3 voice.py имя "текст" "описание голоса" """
import json, sys, urllib.request as U
B = "https://qwen-qwen3-tts.hf.space/gradio_api"; name, text, how = sys.argv[1:4]
r = U.Request(B + "/call/generate_voice_design", json.dumps({"data": [text, "Russian", how]}).encode(), {"content-type": "application/json"}); i = json.load(U.urlopen(r, timeout=40))["event_id"]
s = U.urlopen(B + "/call/generate_voice_design/" + i, timeout=170).read().decode(); assert "event: complete" in s, s[-400:]
d = json.loads(s.split("event: complete\ndata: ")[1].split("\n")[0]); open(f"voice/{name}.wav", "wb").write(U.urlopen(d[0]["url"]).read()); print(name, d[1])
