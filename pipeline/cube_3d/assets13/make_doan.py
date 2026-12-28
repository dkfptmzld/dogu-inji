# 도안 2장: 대리님 영상 장면에서 종이를 반듯하게 펴고 바탕을 하얗게
import cv2,numpy as np,sys
S=sys.argv[1]
def rd(p): return cv2.imdecode(np.fromfile(p,np.uint8),1)
def go(img,q,out,keep=None):
    h,w=img.shape[:2]; k=w/1500; W,H=1000,1414
    M=cv2.getPerspectiveTransform(np.float32(q)*k,np.float32([[0,0],[W,0],[W,H],[0,H]])); im=cv2.warpPerspective(img,M,(W,H),flags=cv2.INTER_CUBIC)
    bg=cv2.medianBlur(cv2.resize(im,(250,354)),101); bg=cv2.resize(bg,(W,H)).astype(np.float32)
    x=np.clip(im.astype(np.float32)/bg*255,0,255)
    hsv=cv2.cvtColor(x.astype(np.uint8),cv2.COLOR_BGR2HSV); sat=hsv[...,1].astype(np.float32); d=255-x.min(2)
    m=np.clip((np.maximum(sat,d)-26)/30,0,1); m=cv2.GaussianBlur(m,(0,0),1.2)
    if keep: a=np.zeros((H,W),np.float32); x0,y0,x1,y1=keep; a[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]=1; m*=a
    r=x*m[...,None]+255*(1-m[...,None]); hs=cv2.cvtColor(r.astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); hs[...,1]=np.clip(hs[...,1]*1.25,0,255); r=cv2.cvtColor(hs.astype(np.uint8),cv2.COLOR_HSV2BGR)
    cv2.imencode('.png',r)[1].tofile(out); return r
f4=rd(S+'/f4.png'); f2=rd(S+'/f2.png')
a=go(f4,[[162,66],[660,128],[607,822],[20,780]],S+'/doan1.png',(.1,.05,.95,.93))
b=go(f2,[[70,146],[524,164],[531,776],[22,797]],S+'/doan2.png',(.2,.08,.9,.84))
cv2.imwrite(S+'/doan.png',cv2.resize(np.hstack([a,b]),None,fx=.6,fy=.6))
