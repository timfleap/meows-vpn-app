"""Убираем ложные подписи художника и кадрируем картины перед оживлением."""
import cv2, numpy as np
def fix(a, b, boxes, crop):
    im = cv2.imread(f"img/{a}.png"); H, W = im.shape[:2]; m = np.zeros((H, W), np.uint8)
    for x0, y0, x1, y1 in boxes: m[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = 255
    if boxes: im = cv2.inpaint(im, m, 7, cv2.INPAINT_TELEA)
    x, y, w = crop; w = int(w * W); h = w * H // W; cv2.imwrite(f"img/{b}.png", im[int(y * H):int(y * H) + h, int(x * W):int(x * W) + w])
fix("ship-1", "ship-f", [(.86, .975, 1, 1)], (0, 0, .97)); fix("city-3", "city-f", [(.02, .955, .36, 1), (.8, .965, .99, 1)], (0, 0, .965)); fix("map-2", "map-f", [], (.28, .24, .62))
