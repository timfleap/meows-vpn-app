"""Клип из картинки через Wan 2.2 (Hugging Face Space). HF_TOKEN=… python3 generate.py кадр.png выход.mp4 "промпт" [секунды]"""
import os,sys,json,uuid,httpx
img,out,prompt=sys.argv[1:4]; dur=float(sys.argv[4]) if len(sys.argv)>4 else 2.5
U='https://zerogpu-aoti-wan2-2-fp8da-aoti-faster.hf.space/gradio_api'
tok=os.environ['HF_TOKEN']
c=httpx.Client(headers={'Authorization':'Bearer '+tok},timeout=httpx.Timeout(60,read=170),follow_redirects=True)
cfg=c.get(U.replace('/gradio_api','/config')).json()
fn=next(d['id'] for d in cfg['dependencies'] if d['api_name']=='generate_video')
p=c.post(U+'/upload',files={'files':('i.png',open(img,'rb'),'image/png')}).json()[0]
sh=uuid.uuid4().hex[:11]
neg='static, blurry, low quality, deformed, extra limbs, extra ears, text distortion, realistic, 3d'
data=[{'path':p,'meta':{'_type':'gradio.FileData'}},prompt,4,neg,dur,1,1,42,False]
r=c.post(U+'/queue/join',json={'data':data,'fn_index':fn,'session_hash':sh,'event_data':None,'trigger_id':None}); print(r.status_code,r.text[:200],'cookies',list(c.cookies.keys()))
with c.stream('GET',U+'/queue/data',params={'session_hash':sh}) as s:
    for l in s.iter_lines():
        if not l.startswith('data:'): continue
        m=json.loads(l[5:])
        if m['msg'] in('process_completed','close_stream','unexpected_error'):
            print(json.dumps(m,ensure_ascii=False)[:700])
            if m.get('success'):
                v=m['output']['data'][0]; v=v.get('video',v); 
                for _ in range(60):
                    g=c.get(v['url'])
                    if g.status_code==200: open(out,'wb').write(g.content); print('saved'); break
            break
