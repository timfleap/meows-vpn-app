#!/bin/bash
# ./try.sh секунды… — пробные кадры в два потока, лист out/try.jpg
cd "$(dirname "$0")"; BL=${BL:-/tmp/claude-0/s/792254161747/scratchpad/bl/bin/python}; rm -f out/stills/*.jpg; a=("$@"); h=$(( (${#a[@]} + 1) / 2 )); export SCALE=${SCALE:-45}
$BL render.py "${a[@]:0:h}" > out/try1.log 2>&1 & [ ${#a[@]} -gt 1 ] && $BL render.py "${a[@]:h}" > out/try2.log 2>&1 & wait; grep -h -A9 Traceback out/try?.log
python3 -c "
import glob
from PIL import Image
f=[Image.open(p) for p in sorted(glob.glob('out/stills/*.jpg'))];n=min(6,len(f));w,h=f[0].size;S=Image.new('RGB',(w*n,h*((len(f)+n-1)//n)));[S.paste(q,(i%n*w,i//n*h)) for i,q in enumerate(f)];S.save('out/try.jpg');print(S.size)"
