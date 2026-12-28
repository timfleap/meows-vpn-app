"""Закрывает приоткрытую дверь на img/lock-2.png: левая створка выпрямляется и отражается, свет из щели убран. -> img/lock-4.png"""
import os, cv2, numpy as np
P = os.environ.get("PAINT", "/home/user/paint") + "/img/lock-"; im = cv2.imread(P + "2.png"); ox, oy = 190, 320; o = im.astype(np.float32)
src = np.float32([[103, 86], [217, 103], [217, 580], [103, 586]]) + np.float32([ox, oy]); w, h = 98, 502
leaf = cv2.warpPerspective(im, cv2.getPerspectiveTransform(src, np.float32([[0, 0], [w, 0], [w, h], [0, h]])), (w, h), flags=cv2.INTER_CUBIC).astype(np.float32); x, y = ox + 103, oy + 85
o[y - 34:y - 8, x + 130:x + 205] = o[y - 34:y - 8, x + 40:x + 115]   # край открытой створки над рамой
o[y:y + h, x:x + w] = leaf; o[y:y + h, x + w:x + 2 * w] = leaf[:, ::-1]; o[y:y + h, x + w - 2:x + w + 2] *= .25
fy = y + h + 3; f = o[fy:]; l = cv2.GaussianBlur(f.mean(2), (0, 0), 14); ref = np.percentile(l, 35, axis=1)[:, None]; f *= np.clip(ref * 1.1 / (l + 1e-3), .2, 1)[..., None]
b = cv2.GaussianBlur(f, (0, 0), 1); s = f.mean(2, keepdims=True); o[fy:] = s * .75 * np.float32([1.05, 1, .95]) + f * .25
Y, X = np.mgrid[:im.shape[0], :im.shape[1]]; d = np.hypot(X - (ox + 385), Y - (oy + 328))[..., None]; red = np.float32([40, 40, 255]); o += red * np.exp(-(d / 70) ** 2) * .55; o = np.where(d < 9, red, o)   # красный огонёк замка
cv2.imwrite(P + "4.png", np.clip(o, 0, 255).astype(np.uint8))
