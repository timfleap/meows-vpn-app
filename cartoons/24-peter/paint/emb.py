"""prompts.txt -> emb.pt: текстовый кодировщик T5 читает описания движения."""
import torch,gguf,sys,numpy as np; from transformers import T5Config,T5EncoderModel,AutoTokenizer
torch.set_num_threads(4); P=dict(l.rstrip("\n").split("|",1) for l in open("prompts.txt") if "|" in l); c=T5Config.from_json_file("t5/config.json")
with torch.device("meta"): m=T5EncoderModel(c)
N=lambda n: n.replace("enc.blk.","encoder.block.").replace("token_embd","shared").replace("enc.output_norm","encoder.final_layer_norm")
K={"attn_q":"layer.0.SelfAttention.q","attn_k":"layer.0.SelfAttention.k","attn_v":"layer.0.SelfAttention.v","attn_o":"layer.0.SelfAttention.o","attn_rel_b":"layer.0.SelfAttention.relative_attention_bias","attn_norm":"layer.0.layer_norm","ffn_gate":"layer.1.DenseReluDense.wi_0","ffn_up":"layer.1.DenseReluDense.wi_1","ffn_down":"layer.1.DenseReluDense.wo","ffn_norm":"layer.1.layer_norm"}
sd={}
for t in gguf.GGUFReader("t5/t5.gguf").tensors:
    n=N(t.name)
    for a,b in K.items():
        if f".{a}." in n: n=n.replace(a,b); break
    x=torch.from_numpy(np.array(gguf.quants.dequantize(t.data,t.tensor_type))).to(torch.bfloat16); sd[n]=x
sd["encoder.embed_tokens.weight"]=sd["shared.weight"]; r=m.load_state_dict(sd,strict=False,assign=True); print("нет:",r.missing_keys[:5],"лишние:",r.unexpected_keys[:5]); m.eval()
T=AutoTokenizer.from_pretrained("t5",use_fast=False); out={}
for k,s in P.items():
    q=T(s,max_length=128,padding="max_length",truncation=True,return_tensors="pt")
    with torch.no_grad(): out[k]=(m(q.input_ids,attention_mask=q.attention_mask)[0],q.attention_mask); print(k,out[k][0].std().item(),int(q.attention_mask.sum()))
torch.save(out,"emb.pt")
