#!/usr/bin/env bash
# Бесплатные модели для рисовки и оживления (≈17 ГБ). Папка: ${PAINT:-/home/user/paint}
set -euo pipefail
P=${PAINT:-/home/user/paint}; cp "$(dirname "$0")"/*.{py,txt} "$P"/ 2>/dev/null || { mkdir -p "$P"; cp "$(dirname "$0")"/*.{py,txt} "$P"/; }; cd "$P"
[ -d venv ] || python3 -m venv --system-site-packages venv; venv/bin/pip -q install torch diffusers transformers accelerate safetensors gguf sentencepiece protobuf opencv-python-headless fonttools brotli imageio
HF=https://huggingface.co; get() { mkdir -p "$(dirname "$2")"; [ -s "$2" ] || { curl -fL --retry 5 -C - -o "$2.part" "$HF/$1" && mv "$2.part" "$2"; }; }
X=Lykon/dreamshaper-xl-lightning/resolve/main   # картины
for f in model_index.json scheduler/scheduler_config.json {text_encoder,text_encoder_2,unet,vae}/config.json {tokenizer,tokenizer_2}/{merges.txt,vocab.json,special_tokens_map.json,tokenizer_config.json}; do get $X/$f xl/$f; done
for f in text_encoder/model text_encoder_2/model unet/diffusion_pytorch_model; do get $X/$f.fp16.safetensors xl/$f.safetensors; done
V=madebyollin/sdxl-vae-fp16-fix/resolve/main; get $V/config.json vae/config.json; get $V/diffusion_pytorch_model.safetensors vae/diffusion_pytorch_model.safetensors
L=Lightricks/LTX-Video/resolve/main; get $L/ltxv-2b-0.9.8-distilled.safetensors ltx/m.safetensors   # движение
get city96/t5-v1_1-xxl-encoder-gguf/resolve/main/t5-v1_1-xxl-encoder-Q5_K_M.gguf t5/t5.gguf; get $L/text_encoder/config.json t5/config.json
for f in spiece.model tokenizer_config.json special_tokens_map.json; do get $L/tokenizer/$f t5/$f; done
