"""Оживление картины (LTX-Video 2B на процессоре): python vid.py 576x1024 сцена:картина:кадров:зерно … -> vid/сцена-зерно.npy. Описания движения — prompts.txt, сначала emb.py."""
import sys,time,torch,os,numpy as np; from PIL import Image
from diffusers import LTXConditionPipeline,LTXVideoTransformer3DModel,AutoencoderKLLTXVideo,FlowMatchEulerDiscreteScheduler
from diffusers.pipelines.ltx.pipeline_ltx_condition import LTXVideoCondition
torch.set_num_threads(4); t0=time.time(); W,H=map(int,sys.argv[1].split("x")); E=torch.load("emb.pt"); B=torch.bfloat16
tr=LTXVideoTransformer3DModel.from_single_file("ltx/m.safetensors",torch_dtype=B); vae=AutoencoderKLLTXVideo.from_single_file("ltx/m.safetensors",torch_dtype=B); vae.enable_tiling() if W*H>500000 else 0
p=LTXConditionPipeline(scheduler=FlowMatchEulerDiscreteScheduler(),vae=vae,text_encoder=None,tokenizer=None,transformer=tr); print("load",round(time.time()-t0),tr.config.num_layers,flush=True); p.set_progress_bar_config(disable=True)
os.makedirs("vid",exist_ok=True)
for j in sys.argv[2:]:
    k,f,n,s=j.split(":"); t=time.time(); im=Image.open(f"img/{f}.png").convert("RGB"); w,h=im.size; r=max(W/w,H/h); im=im.resize((round(w*r),round(h*r)),Image.LANCZOS); x,y=(im.width-W)//2,(im.height-H)//2; im=im.crop((x,y,x+W,y+H)); e,m=E[k]
    v=p(conditions=[LTXVideoCondition(image=im,frame_index=0,strength=1.0)],prompt_embeds=e.to(B),prompt_attention_mask=m,width=W,height=H,num_frames=int(n),frame_rate=25,timesteps=[1000,993,987,981,975,909,725],guidance_scale=1.0,decode_timestep=.05,decode_noise_scale=.025,image_cond_noise_scale=0.,generator=torch.Generator().manual_seed(int(s)),output_type="np").frames[0]
    np.save(f"vid/{k}-{s}.npy",(v*255).astype("uint8")); print(j,round(time.time()-t),v.shape,flush=True)
