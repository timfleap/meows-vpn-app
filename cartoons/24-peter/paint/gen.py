"""Картины нейросетью на процессоре, бесплатно: python gen.py 768x1344 marsh:1 face2:2 … (имя:зерно) -> img/имя-зерно.png, ≈70 с на картину."""
import sys,time,torch,os
from diffusers import StableDiffusionXLPipeline, AutoencoderKL
torch.set_num_threads(4); t0=time.time()
STY="oil painting, thick visible brush strokes, dramatic crimson red sky, red rim light, dark teal shadows, "
NEG="photo, 3d render, anime, cartoon, text, letters, watermark, signature, frame, border, extra fingers, deformed hands, extra limbs, blurry, modern clothes, crown"
PETER="young tsar Peter the Great, long dark curly hair, thin dark moustache, shaved chin, dark green 18th century coat with red collar"
P={
"marsh":"back view of lone tall man in long 18th century coat, long dark curly hair, standing in vast desolate swamp, reeds, grey river, fog, enormous sky",
"face2":f"cinematic concept art, extreme close-up of face, {PETER}, wide intense dark eyes looking straight at viewer, half of face lit bright red, bright red sky background, wind, rain",
"map":"old parchment map of a star-shaped fortress on a river delta lying on a wooden table, brass compass, burning candle, inkwell, night, red light from window",
"men":"crowd of exhausted 18th century russian peasants in ragged shirts pulling a huge log with ropes through deep swamp mud, rain, low angle",
"eyes":f"{PETER}, waist-up, proud, looking up, wooden city under construction behind, smoke, sparks, embers",
"ship":"huge 18th century wooden warship with full white sails cutting stormy dark teal waves, low angle, spray, golden light on hull",
"city":"panorama of Saint Petersburg, wide Neva river, Peter and Paul fortress with tall thin golden spire, stone embankment, palaces, enormous blazing sunset sky, reflections, falling snow",
}
jobs=[a.split(":") for a in sys.argv[2:]]; W,H=map(int,sys.argv[1].split("x"))
vae=AutoencoderKL.from_pretrained("vae",torch_dtype=torch.bfloat16)
p=StableDiffusionXLPipeline.from_pretrained("xl",vae=vae,torch_dtype=torch.bfloat16); p.unet.to(memory_format=torch.channels_last); p.set_progress_bar_config(disable=True)
print("load",round(time.time()-t0),flush=True)
os.makedirs("img",exist_ok=True)
for k,s in jobs:
    t=time.time(); im=p(STY+P[k],negative_prompt=NEG,width=W,height=H,num_inference_steps=int(os.environ.get("STEPS",5)),guidance_scale=2.0,generator=torch.Generator().manual_seed(int(s))).images[0]
    im.save(f"img/{k}-{s}.png"); print(k,s,round(time.time()-t),flush=True)
