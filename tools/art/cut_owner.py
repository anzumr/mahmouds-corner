"""Mahmoud's print from the collage: straightened, clean white border, the bag still hanging out of the frame. The photo itself is only scaled."""
import cv2
from common import *
S = 3; c = cv2.imread(str(ROOT / 'tools/art/source/collage.jpg'))
u=cv2.resize(c,None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4); k=S/3.132      # coordinates below were read off a 1400 px copy
q=np.float32([(133,487),(804,464),(824,1156),(155,1177)])*k                      # the picture inside the print, short of the note taped over its right edge
w,h=int(np.linalg.norm(q[1]-q[0])),int(np.linalg.norm(q[3]-q[0])); B=round(34*k); drop=int(190*k)
M=cv2.getPerspectiveTransform(q,np.float32([(B,B),(B+w,B),(B+w,B+h),(B,B+h)])); W,H=w+2*B,h+2*B+drop
warp=cv2.warpPerspective(u,M,(W,H),flags=cv2.INTER_CUBIC)
# the bag, found by colour model from a rough outline
o=np.float32([(655,845),(640,900),(600,1000),(470,1075),(380,1040),(322,1090),(345,1200),(352,1330),(430,1360),(560,1385),(660,1372),(690,1290),(684,1150),(664,1000),(660,900)])*k
o=cv2.perspectiveTransform(o[None],M)[0].astype(np.int32); g=np.full((H,W),cv2.GC_BGD,np.uint8); t=np.zeros((H,W),np.uint8); cv2.fillPoly(t,[o],1)
g[cv2.dilate(t,np.ones((25,25)))>0]=cv2.GC_PR_BGD; g[t>0]=cv2.GC_PR_FGD; g[cv2.erode(t,np.ones((41,41)))>0]=cv2.GC_FGD
cv2.grabCut(warp,g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
bag=((g==1)|(g==3)).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(bag); bag=(l==1+st[1:,4].argmax()).astype(np.uint8)
bag=cv2.morphologyEx(cv2.morphologyEx(bag,cv2.MORPH_CLOSE,np.ones((9,9))),cv2.MORPH_OPEN,np.ones((9,9)))
bag=cv2.GaussianBlur(bag.astype(np.float32),(0,0),2.2); bag=np.clip((bag-.45)/.4,0,1)
out=np.zeros((H,W,4),np.float32); out[:h+2*B,:]=(255,255,255,255); out[B:B+h,B:B+w,:3]=warp[B:B+h,B:B+w]
a=bag[...,None]; a[:B+h-2]=0                                                     # above the border the bag is already in the picture
out[...,:3]=out[...,:3]*(1-a)+warp*a; out[...,3]=np.maximum(out[...,3],a[...,0]*255)
im=Image.fromarray(cv2.cvtColor(out.astype(np.uint8),cv2.COLOR_BGRA2RGBA)); im=im.crop(im.getbbox()); print(im.size)
im.save(ROOT / 'src/assets/photos/mahmoud.webp', quality=88, method=6)
