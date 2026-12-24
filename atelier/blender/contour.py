import cv2,numpy as np
def finir(ch,ext=2.1):
    """Cerne sombre autour de la figurine et fines lignes entre les pièces, comme les plombs d'un vitrail."""
    a=cv2.imread(ch+'.png',-1); i=cv2.imread(ch+'_id.png',-1); h,w=a.shape[:2]
    c=i[...,:3].astype(np.int16); al=i[...,3]>127; e=np.zeros(al.shape,bool)
    for ax in(0,1): 
        df=np.abs(c-np.roll(c,1,ax)).max(2)>14; both=al&np.roll(al,1,ax); e|=df&both
    e=cv2.dilate(e.astype(np.uint8)*255,np.ones((2,2),np.uint8)); e=cv2.resize(e,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    rgb=a[...,:3].astype(np.float32); A=a[...,3].astype(np.float32)/255
    g=cv2.GaussianBlur(rgb*A[...,None],(0,0),1.2)/(cv2.GaussianBlur(A,(0,0),1.2)[...,None]+1e-3); rgb=np.clip(rgb+(rgb-g)*.55,0,255)          # netteté
    hsv=cv2.cvtColor(rgb.astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32); hsv[...,1]=np.clip(hsv[...,1]*1.16,0,255); rgb=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
    enc=np.array([26,16,18],np.float32); k=(e*.62)[...,None]; rgb=rgb*(1-k)+enc*k
    big=cv2.resize(A,(w*3,h*3),interpolation=cv2.INTER_CUBIC); r=int(ext*3); o=cv2.dilate(big,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))); o=cv2.resize(np.clip(o,0,1),(w,h),interpolation=cv2.INTER_AREA)
    out=np.maximum(A,o); col=(rgb*A[...,None]+enc*(1-A[...,None])); return np.dstack([col,out*255]).clip(0,255).astype(np.uint8)
