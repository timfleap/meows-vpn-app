"""python voices.py МОДЕЛЬ h v a s: голос каждой роли одним заходом -> voice/<роль>.wav (в git лежат mp3: ffmpeg -i h.wav -b:a 128k h.mp3). Нужны qwen-tts и папка с Qwen3-TTS-12Hz-1.7B-VoiceDesign."""
import sys, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
from script import L
D = {"h": "Elderly Russian man, sixty, cold deep commanding voice, like a merciless judge speaking through a loudspeaker. Slow, calm, menacing, precise. Native Russian, clear diction.",
"s": "Russian man, about thirty, low velvety chest voice, tired and honest storyteller telling a grim true thriller story from his life. Quiet, tense, dramatic, serious, intriguing. Native Russian, no accent, clear diction, natural pace.",
"a": "Cocky Russian man, thirty five, loud brash rough street voice; mocking first, then panicking in terror. Native Russian, very emotional.",
"v": "Russian woman, thirty, low calm serious voice, strong, restrained emotion, almost a whisper. Native Russian, no accent."}
torch.set_num_threads(4); m = Qwen3TTSModel.from_pretrained(sys.argv[1], device_map="cpu", dtype=torch.bfloat16)
for k in sys.argv[2:]:
    torch.manual_seed(7); w, sr = m.generate_voice_design(text="\n\n".join(x[2] for x in L if x[1] == k), language="Russian", instruct=D[k]); sf.write(f"voice/{k}.wav", w[0], sr)
