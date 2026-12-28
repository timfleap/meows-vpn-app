import sys,time,torch,os
from diffusers import StableDiffusionXLPipeline, AutoencoderKL, DPMSolverSinglestepScheduler
torch.set_num_threads(4); t0=time.time()
STY="detailed digital illustration, cinematic night scene, deep navy blue shadows, warm golden light, "
NEG="photo, 3d render, anime, text, letters, watermark, signature, frame, border, extra fingers, deformed hands, extra limbs, blurry, collage"
P={
"vault":"huge round steel bank vault door standing wide open, looking into dark room full of open metal deposit boxes, piles of glittering diamonds spilled on floor, low angle",
"bread":"close-up of half-eaten salami sandwich with a bite taken, lying on dark forest ground on wet leaves, flashlight beam, low angle",
"city":"old european city street at night, tall office building with lit windows, wet cobblestones, street lamps, fog, a parked car",
"door":"massive closed round steel vault door with big wheel handle at the end of dark concrete underground corridor, cold blue light",
"trader":"back view of silhouette of a man in long coat and hat with briefcase, standing in elegant building lobby in front of elevator, golden light",
"gang":"four dark silhouettes of men in black with flashlights walking down dark underground corridor, light beams, seen from behind, fog",
"boxes":"wall of hundreds of small metal safe deposit boxes, many doors broken open and hanging, scattered papers and diamonds on floor, flashlight beam",
"road":"car with red tail lights parked on the side of empty highway next to dark forest at night, fog, moon",
"bag":"torn black garbage bag spilling papers and small envelopes on forest ground among trees, early morning mist, sun rays",
"lab":"gloved hand holding tweezers over evidence bag on police laboratory table, microscope, cold blue light, dark room",
"cell":"back view of silhouette of man sitting on bench in dark prison cell, bars, single beam of light from small window",
"gems":"many large sparkling cut diamonds scattered on black velvet cloth, one bright golden light, dark background, macro still life",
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
