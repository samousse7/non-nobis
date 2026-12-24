import json,sys
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.path import Path
from matplotlib.patches import PathPatch
import numpy as np, hashlib
C=json.load(open('carte.json'))
A=[]
for a in C['arcs']:
    v=np.array(a).reshape(-1,2); A.append(np.cumsum(v,0))
def draw(ax,lab):
    pr={p['id']:p for p in C['provinces']}
    for i,ps in C['formes'].items():
        vs=[];cs=[]
        for poly in ps:
            for ring in poly:
                pts=[]
                for a in ring:
                    s=A[a] if a>=0 else A[~a][::-1]; pts+=list(s if not pts else s[1:])
                vs+=pts; cs+=[1]+[2]*(len(pts)-2)+[79]
        r=pr.get(i,{}).get('r','_'); h=int(hashlib.md5(r.encode()).hexdigest(),16)
        col='#ddd' if r=='_' else plt.cm.tab20(h%20)
        ax.add_patch(PathPatch(Path(vs,cs),fc=col,ec='k',lw=.5))
    for s,l in C['fleuves']:
        v=np.cumsum(np.array(l).reshape(-1,2),0); ax.plot(v[:,0],v[:,1],'b',lw=.7)
    for p in C['provinces']:
        ax.plot(*p['v'],'k.',ms=2)
        if lab: ax.annotate(p['nom'],p['c'],ha='center',fontsize=lab,clip_on=True)
    ax.set_aspect('equal')
f,ax=plt.subplots(figsize=(20,14)); draw(ax,5); ax.set_xlim(0,C['l']);ax.set_ylim(C['h'],0); f.savefig('/tmp/a.png',dpi=95,bbox_inches='tight')
f,axs=plt.subplots(1,2,figsize=(20,12)); 
for ax in axs: draw(ax,8)
P={p['id']:p for p in C['provinces']}
x,y=P['jer']['c']; axs[0].set_xlim(x-1700,x+2300);axs[0].set_ylim(y+1500,y-4700)
x,y=P['ber']['c']; axs[1].set_xlim(x-5000,x+4500);axs[1].set_ylim(y+5800,y-5200)
f.savefig('/tmp/b.png',dpi=95,bbox_inches='tight')
