"""Rend toutes les planches : python planches.py unites|decor"""
import sys,os,json,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from modele import *; import unites as U, decor as Dc, contour, cv2, numpy as np
SORTIE=os.environ.get('SORTIE') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','img'); os.makedirs(SORTIE,exist_ok=True); UN=224
def lum(): soleil(6,3.1,(1,.95,.86),(.25,1.1,1.25)); soleil(30,.85,(.7,.8,1),(1.2,-.3,.5))
def ranger(L,nom,larg=2000,q=76):  # L : [(clé, image, ax, ay)] rognées puis rangées par étagères
    R=[]
    for k,im,ax,ay in L:
        ys,xs=np.where(im[...,3]>3); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; R.append([k,im[y0:y1,x0:x1],ax-x0,ay-y0])
    R.sort(key=lambda r:-r[1].shape[0]); x=y=h=0; P={}
    for r in R:
        H,W=r[1].shape[:2]
        if x+W+4>larg: x=0; y+=h+4; h=0
        P[r[0]]=[x,y,W,H,int(round(r[2])),int(round(r[3]))]; r.append((x,y)); x+=W+4; h=max(h,H)
    A=np.zeros((y+h,max(p[0]+p[2] for p in P.values()),4),np.uint8)
    for r in R: x,y=r[4]; A[y:y+r[1].shape[0],x:x+r[1].shape[1]]=r[1]
    cv2.imwrite(f'{SORTIE}/{nom}.webp',A,[cv2.IMWRITE_WEBP_QUALITY,q]); return P
def unites():
    """une planche par figurine, tête comprise"""
    J={}; t=time.time()
    for n in (sys.argv[2:] or [n for n in U.STYLES if n[:4] not in('chev','cav0','cav1','cav2','infi')]):
        RES=600 if n in U.MONTES or n=='mang' else 520; sc,co,d=scene(RES,UN); cadrer(co,d,RES,UN,.2); lum(); L=[]; tmp=f'/tmp/spr/u{os.getpid()}'
        for f in U.FRAMES:
            for dr in(0,1): U.monter(n,f,dr); rendre(sc,tmp,8); vider(); L.append((f+str(dr),contour.finir(tmp,3.6),RES/2,RES*.8))
        J[n]=ranger(L,n); print(n,round(time.time()-t),flush=True)
    noter(J)
def noter(J): p=f'{SORTIE}/unites.json'; o=json.load(open(p)) if os.path.exists(p) else {}; o.update(J); o['e']=2; json.dump(o,open(p,'w'),separators=(',',':'))
def voir(L,cam,hold=False):
    for o in L: o.visible_camera=cam; o.is_holdout=hold
def freres():
    """les frères : le corps d'un côté, puis peau, casques, barbes, chacun découpé par ce qui passe devant"""
    from bpy_extras.object_utils import world_to_camera_view as W2C
    J={}; t=time.time(); tmp=f'/tmp/spr/f{os.getpid()}'
    for n,suite in((q,s) for q,s in(('chev0',0),('chev1',0),('chev2',1),('cav0',0),('cav1',0),('cav2',1),('infi',1)) if q in (sys.argv[2:] or [q])):
        RES=600 if n in U.MONTES else 520; sc,co,d=scene(RES,UN); cadrer(co,d,RES,UN,.2); lum(); L={}; fam={'c':n[:4] if n!='infi' else 'infi'}['c'].rstrip('012')
        for f in U.FRAMES:
            for dr in(0,1):
                U.monter(n,f,dr,couches='infi' if n=='infi' else 'chev'); cl=[k for k in LAY if k not in('ct','tout')]; tete_=[o for k in cl for o in LAY[k]]; corps=[o for o in OBJS if o not in LAY['tout']]
                for o in tete_: voir([o],False)
                gen='poil' if n=='infi' else 'nasal'
                for k in cl:
                    for o in LAY[k]: o.hide_render=k not in('peau',gen)
                sc.render.use_border=False; rendre(sc,tmp,8); L.setdefault(n,[]).append((f+str(dr),contour.finir(tmp,3.6),RES/2,RES*.8))
                if suite and not os.environ.get('CORPS'):
                    x,y,_=W2C(sc,co,Vector(LAY['ct'])); w=112/RES; sc.render.use_border=True; sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=max(0,x-w),min(1,x+w),max(0,y-w*1.55),min(1,y+w)
                    voir(corps,True,True)
                    for k in cl:
                        for q in cl:
                            for o in LAY[q]: o.hide_render=q not in('peau',k)
                        if k!='peau': voir(LAY['peau'],True,True)
                        else: voir(LAY['peau'],True,False)
                        voir(LAY[k],True,False); rendre(sc,tmp,9); voir(LAY[k],False); im=contour.finir(tmp,2.6)
                        if (im[...,3]>8).sum()>12: L.setdefault('t_'+fam+'_'+k,[]).append((f+str(dr),im,RES/2,RES*.8))
                    voir(corps,True,False)
                for o in tete_: o.visible_camera=True; o.is_holdout=False
                vider(); LAY.clear()
        for k in L: J[k]=ranger(L[k],k,1500,78)
        print(n,round(time.time()-t),flush=True); noter(J)
def decor():
    RES=496; sc,co,d=scene(RES,UN); cadrer(co,d,RES,UN,.35); lum(); L=[]
    vl=sc.view_layers[0]; sc.cycles.samples=40
    for s in list(Dc.SOL)+['eau']:
        for v in range(3):
            for des in((1,0) if v<2 or s!='eau' else (1,)):
                if s=='eau': 
                    if not des: continue
                    Dc.eau(v)
                else: Dc.bloc(s,v,des)
                sc.render.filepath='/tmp/spr/b.png'; bpy.ops.render.render(write_still=True); vider(); im=cv2.imread('/tmp/spr/b.png',-1); L.append((f'{s}{v}{"h" if des else "c"}',im,RES/2,RES*.65))
    J={'blocs':ranger(L,'blocs',2600,86)}
    RES=640; sc,co,d=scene(RES,UN); cadrer(co,d,RES,UN,.24); lum(); L=[]
    for n in Dc.ACC: Dc.accessoire(n); rendre(sc,'/tmp/spr/d',26); vider(); L.append((n,contour.finir('/tmp/spr/d',3.6),RES/2,RES*.76))
    J['decor']=ranger(L,'decor',2800,86); J['e']=2; json.dump(J,open(f'{SORTIE}/decor.json','w'),separators=(',',':'))
if __name__=='__main__': {'unites':unites,'decor':decor,'freres':freres}[sys.argv[1]]()
