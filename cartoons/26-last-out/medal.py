"""Убирает с медали буквы, которые выдумала нейросеть: вместо них звезда. -> img/medal-2.png"""
import cv2,numpy as np
P="/home/user/paint/img/medal-"; im=cv2.imread(P+"1.png").astype(np.float32); H,W=im.shape[:2]; Y,X=np.mgrid[:H,:W]; c=(381,848)
m=np.clip((150-np.hypot(X-c[0],Y-c[1]))/12,0,1)[...,None]; b=cv2.GaussianBlur(im,(0,0),26); star=np.zeros((H,W),np.float32); p=np.array([[c[0]+(88 if i%2==0 else 38)*np.sin(i*np.pi/5),c[1]-(88 if i%2==0 else 38)*np.cos(i*np.pi/5)] for i in range(10)])
cv2.fillPoly(star,[np.round(p).astype(int)],1); star=cv2.GaussianBlur(star,(0,0),1.2)[...,None]; o=im*(1-m)+b*m; o=o+star*34+(cv2.GaussianBlur(star,(0,0),4)[...,None]-np.roll(cv2.GaussianBlur(star,(0,0),4)[...,None],(5,5),(0,1)))*60
cv2.imwrite(P+"2.png",np.clip(o,0,255)); cv2.imwrite("out/m.jpg",np.clip(o,0,255)[500:1100])
