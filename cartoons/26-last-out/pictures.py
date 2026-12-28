import sys,time,torch,os
from diffusers import StableDiffusionXLPipeline, AutoencoderKL, DPMSolverSinglestepScheduler
torch.set_num_threads(4); t0=time.time()
STY="detailed digital illustration, cinematic night scene, deep navy blue shadows, warm golden light, "
NEG="gun, weapon, soldier, blood, logo, photo, 3d render, anime, text, letters, watermark, signature, frame, border, extra fingers, deformed hands, extra limbs, blurry, collage"
P={
'crowd':'crowd of people silhouettes running away down wide dark modern corridor, seen from behind, long shadows, red emergency light',
'boy':'back view of teenage boy in dark work vest standing still, blurred running crowd silhouettes around him, dramatic backlight',
'hall':'huge modern glass concert hall building at night, bright entrance, crowd of people walking in, early spring, wet asphalt',
'stage':'inside big concert hall, thousands of audience silhouettes seen from behind, bright stage lights, haze',
'cloak':'back of head and shoulders of teenager in dark work vest, facing away, looking at long rows of hanging winter coats in cloakroom, silhouette, warm lamps',
'card':'blank white plastic key card on black lanyard hanging on a hook, dark wall, one spotlight, macro',
'dead':'dark narrow corridor ending with blank concrete wall, dead end, two closed doors on sides, one flickering lamp',
'shout':'silhouette of teenage boy with raised arm pointing to the side in front of running crowd, big dark foyer, strong backlight',
'lock':'closed heavy grey steel double doors, fully shut, end of dark underground corridor, glowing red light on wall beside, symmetrical',
'open':'heavy double doors wide open, bright golden light bursting in, silhouettes of many people running out through doorway',
'last':'one single small human silhouette far away in the middle of huge empty dark hall, long shadow, bright doorway behind, dropped coats on floor, wide shot',
'smoke':'empty dark corridor filled with grey smoke, faint orange glow far away, abandoned coats on floor',
'street':'crowd of people outside at night hugging each other in relief, blue emergency lights in fog, silhouettes, wet street',
'home':'mother and father sitting at kitchen table at night waiting, heads bowed in hands, phone on table, seen from behind, dark silhouettes, one warm lamp',
'candles':'sea of burning candles and red carnation flowers on ground at night, memorial, soft bokeh, people standing silhouettes',
'medal':'plain silver round medal with ribbon in open red velvet box on dark table, one spotlight, macro',
'flats':'tall apartment block at night, almost all windows dark, single warm lit window, light snow',
'club':'back view of one single person sitting on gaming chair facing away, one glowing blue monitor, dark empty computer club at night, silhouette',
'choice':'teenage boy silhouette standing in bright doorway between dark corridor and golden light, seen from behind, centered',
}
jobs=[a.split(":") for a in sys.argv[2:]]; W,H=map(int,sys.argv[1].split("x"))
vae=AutoencoderKL.from_pretrained("vae",torch_dtype=torch.bfloat16)
p=StableDiffusionXLPipeline.from_pretrained("xl",vae=vae,torch_dtype=torch.bfloat16); p.unet.to(memory_format=torch.channels_last); p.set_progress_bar_config(disable=True)
p.scheduler=DPMSolverSinglestepScheduler.from_config(p.scheduler.config,use_karras_sigmas=True,lower_order_final=True) if 0 else p.scheduler
print("load",round(time.time()-t0),flush=True)
os.makedirs("img",exist_ok=True)
for k,s in jobs:
    t=time.time(); im=p(STY+P[k],negative_prompt=NEG,width=W,height=H,num_inference_steps=int(os.environ.get("STEPS",5)),guidance_scale=2.0,generator=torch.Generator().manual_seed(int(s))).images[0]
    im.save(f"img/{k}-{s}.png"); print(k,s,round(time.time()-t),flush=True)
