#!/usr/bin/env python3
"""Карты высот для объёмного героя: relief.py <папка Depth-Anything-V2-Small-hf> -> art/<слой>-h.png (R — старшие 8 бит, G — младшие)."""
import sys, torch, numpy as np
from pathlib import Path
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
from transformers import AutoModelForDepthEstimation, AutoImageProcessor
A = Path(__file__).parent / 'art'; m = AutoModelForDepthEstimation.from_pretrained(sys.argv[1]).eval(); p = AutoImageProcessor.from_pretrained(sys.argv[1])
# слой: толщина выпуклости и сила мелкого рельефа, px
for n, (R, B) in {'front-head': (118, 150), 'fear-head': (118, 150), 'back-head': (125, 60), 'side-head': (112, 130), 'front-body': (120, 110), 'back-body': (120, 90), 'side-body': (150, 90)}.items():
    s = Image.open(A / f'{n}.webp').convert('RGBA'); al = np.array(s.split()[3]) / 255; ys, xs = np.where(al > .5); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); k = max(x1 - x0, y1 - y0) // 2 + 14; cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    b = (cx - k, cy - k, cx + k, cy + k); c = s.crop(b); g = Image.new('RGBA', c.size, (120, 130, 140, 255)); g.alpha_composite(c)
    with torch.no_grad(): d = m(**p(images=g.convert('RGB').resize((770, 770)), return_tensors='pt')).predicted_depth[0].numpy()
    d = (d - d.min()) / (d.max() - d.min()); D = np.zeros((1024, 1024)); t = np.array(Image.fromarray(d.astype('f4')).resize((2 * k, 2 * k))); Y, X = np.mgrid[b[1]:b[3], b[0]:b[2]]; ok = (X >= 0) & (X < 1024) & (Y >= 0) & (Y < 1024); D[Y[ok], X[ok]] = t[ok]
    M = al > .5; pad = np.pad(M, 200, mode='edge') if 'body' in n else np.pad(M, 200); e = edt(pad)[200:-200, 200:-200]; r = min(e.max(), 125 if 'head' in n else 170); q = np.clip(e / r, 0, 1); z = R * np.sqrt(1 - (1 - q) ** 2)
    w = gf(M.astype(float), 38) + 1e-6; low = gf(D * M, 38) / w; z = z + (D - low) * B * np.clip(e / 14, 0, 1); z = np.where(M, z, 0); z = gf(z, 2.2) / np.maximum(gf(M.astype(float), 2.2), .3) * (al > .02)
    v = np.clip(z + 40, 0, 255.9) * 256; v = v.astype(int); Image.fromarray(np.dstack([v >> 8, v & 255, v * 0]).astype('uint8')).resize((512, 512), Image.NEAREST).save(A / f'{n}-h.png', optimize=True); print(n, x0, x1, y0, y1, z.max().round())
