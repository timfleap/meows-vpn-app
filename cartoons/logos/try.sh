#!/bin/bash
# ./try.sh — пробные светлые аватарки, лист out/l.jpg: крупно и в круге, как в ленте
cd "$(dirname "$0")"; BL=${BL:-/tmp/claude-0/s/792254161747/scratchpad/bl/bin/python}; export SCALE=${SCALE:-40} SPP=${SPP:-12}
for n in blanket popcorn play; do $BL babayka.py $n > out/$n.log 2>&1 & done; wait; grep -h -A8 Traceback out/{blanket,popcorn,play}.log
python3 -c "
from PIL import Image, ImageDraw
S=Image.new('RGB',(1500,620),'white')
for i,n in enumerate(('blanket','popcorn','play')):
    a=Image.open('out/light-%s.png'%n).convert('RGB'); S.paste(a.resize((490,490)),(i*500,0)); x=i*500
    for q in (110,56): m=Image.new('L',(q*4,q*4)); ImageDraw.Draw(m).ellipse((0,0,q*4-1,q*4-1),fill=255); S.paste(a.resize((q,q),3),(x+20,500),m.resize((q,q),3)); x+=140
S.save('out/l.jpg')"
