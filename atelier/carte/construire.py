"""Construit la carte : Voronoï déformé autour des chefs-lieux, découpé sur les côtes Natural Earth."""
import json,math,subprocess,os
import numpy as np
from shapely.geometry import shape,MultiPoint,Point,box,Polygon,mapping,LineString
from shapely.ops import voronoi_diagram,unary_union,transform
from shapely import STRtree,segmentize
from shapely.prepared import prep
import pyproj
from provinces import PROV,NEUTRE
GEO='/home/claude/geo/'
P=pyproj.Transformer.from_crs(4326,'+proj=lcc +lat_1=33 +lat_2=53 +lat_0=43 +lon_0=17 +units=km +ellps=WGS84',always_xy=True)
pr=lambda lo,la:P.transform(lo,la)
X0,Y0,X1,Y1=-2230,-1610,2560,1760   # cadre en km
rng=np.random.default_rng(1119)
G=[rng.random((64,64)) for _ in range(8)]
def bruit(x,y,ech,k):
    g=G[k]; u=(np.asarray(x)+9000)/ech; v=(np.asarray(y)+9000)/ech
    i=np.floor(u).astype(int); j=np.floor(v).astype(int); f=u-i; h=v-j
    f=f*f*(3-2*f); h=h*h*(3-2*h)
    a=g[i%64,j%64]; b=g[(i+1)%64,j%64]; c=g[i%64,(j+1)%64]; d=g[(i+1)%64,(j+1)%64]
    return (a*(1-f)+b*f)*(1-h)+(c*(1-f)+d*f)*h-.5
lx,ly=pr(35.7,32.6); lx2,ly2=pr(36.6,35.8)
def fin(x,y): # 1 au Levant, 0 ailleurs
    d=np.minimum(np.hypot(np.asarray(x)-lx,np.asarray(y)-ly),np.hypot(np.asarray(x)-lx2,np.asarray(y)-ly2))
    return np.clip((620-d)/380,0,1)
def tordre(x,y,z=None):
    x=np.asarray(x,float); y=np.asarray(y,float); w=fin(x,y)
    A=(1-w)*62+w*13; B=(1-w)*36+w*7
    # échelles fixes, amplitude variable : la carte reste continue
    dx=A*bruit(x,y,120,0)*(1-w)+w*A*bruit(x,y,26,1)+B*bruit(x,y,55,2)*(1-w)+w*B*bruit(x,y,12,3)
    dy=A*bruit(x,y,120,4)*(1-w)+w*A*bruit(x,y,26,5)+B*bruit(x,y,55,6)*(1-w)+w*B*bruit(x,y,12,7)
    return x+dx+(1-w)*9*bruit(x,y,17,2),y+dy+(1-w)*9*bruit(x,y,17,6)
S=[];own=[]
for p in PROV:
    for q in p['pts']: S.append(pr(*q)); own.append(p['id'])
for q in NEUTRE: S.append(pr(*q)); own.append('_')
S=np.array(S)
V=voronoi_diagram(MultiPoint(S),envelope=box(X0-900,Y0-900,X1+900,Y1+900))
cells=list(V.geoms); t=STRtree(cells); grp={}
for s,o in zip(S,own):
    k=[i for i in t.query(Point(s)) if cells[i].contains(Point(s))][0]; grp.setdefault(o,[]).append(cells[k])
# densifier chaque arête de façon identique des deux côtés (segmentize est symétrique à même longueur)
feats=[]
def dens(g):
    out=[]
    for poly in (g.geoms if g.geom_type=='MultiPolygon' else [g]):
        c=list(poly.exterior.coords); r=[]
        for a,b in zip(c,c[1:]):
            flip=a>b; p,q=(b,a) if flip else (a,b); L=math.hypot(q[0]-p[0],q[1]-p[1]); mid=((p[0]+q[0])/2,(p[1]+q[1])/2)
            n=max(1,int(L/4)); pts=[(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n) for i in range(n+1)]
            if flip: pts.reverse()
            r+=pts[:-1]
        r=np.array(r); x,y=tordre(r[:,0],r[:,1]); x=np.round(x,3); y=np.round(y,3)
        out.append([[float(a),float(b)] for a,b in zip(x,y)]+[[float(x[0]),float(y[0])]])
    return out
for o,cs in grp.items():
    polys=[]
    for c in cs: polys+=dens(c)
    feats.append(dict(type='Feature',properties=dict(id=o),geometry=dict(type='MultiPolygon',coordinates=[[r] for r in polys])))
json.dump(dict(type='FeatureCollection',features=feats),open('/tmp/cells.geojson','w'))
# terres
cadre=box(X0,Y0,X1,Y1)
def proj(g): return transform(lambda x,y,z=None:pr(x,y),g)
def charge(f,b=(-30,15,75,72)):
    out=[]
    for ft in json.load(open(GEO+f))['features']:
        if not ft['geometry']: continue
        g=shape(ft['geometry']).intersection(box(*b))
        if not g.is_empty: out.append((ft['properties'],g))
    return out
land=unary_union([g for _,g in charge('ne_10m_land.geojson')]).buffer(0)
lacs=[(p,g) for p,g in charge('ne_10m_lakes.geojson') if (p.get('scalerank') or 0)<=6]
# retirer les lacs de barrage modernes
MOD=('Reservoir','Barrag','Baraj','Buhayrat','Vodokhr','Vdskh','Asad','Nasser','Keban','Atat','Kuyb','Rybin','Tsiml','Kakh','Kremen','Tharthar','Mosul','Hammar','Qadisiyah','Bratsk','Gorki','Saratov','Volgograd','Ivank','Kaniv','Kiev','Kyiv','Dnipr','Krasn','Razz')
lacs=[g for p,g in lacs if not any(m.lower() in ((p.get('name') or '')+(p.get('name_alt') or '')+(p.get('featurecla') or '')).lower() for m in MOD)]
L=unary_union(lacs); 
landp=proj(segmentize(land,.5)).buffer(0); Lp=proj(L).buffer(0)
terre=landp.difference(Lp).intersection(cadre)
json.dump(dict(type='FeatureCollection',features=[dict(type='Feature',properties={},geometry=mapping(terre))]),open('/tmp/terre.geojson','w'))
LEV={p['id'] for p in PROV if 'e' in p['opt'] and p['id'] not in('mos','raq','cai','ale2','dmt','chy')}
js="this.properties.id"
exp='('+json.dumps(sorted(LEV))+'.indexOf(id)>=0?0.45:2.2)'
cmd=['npx','mapshaper','-i','/tmp/cells.geojson','snap','snap-interval=0.01','name=prov','-dissolve2','id','-clip','/tmp/terre.geojson','-filter-islands','min-area=90','remove-empty','-simplify','variable','interval='+exp,'visvalingam','weighted','keep-shapes','planar','-clean','-o','/tmp/prov.topo.json','format=topojson','quantization=24000']
r=subprocess.run(cmd,cwd='..',capture_output=True,text=True); print(r.stderr[-1500:])
T=json.load(open('/tmp/prov.topo.json')); print(len(T['arcs']),sum(len(a) for a in T['arcs']),os.path.getsize('/tmp/prov.topo.json'))
# fleuves
NOMS=['Seine','Loire','Garonne','Dordogne','Rhône','Rhone','Saône','Saone','Marne','Rhine','Rhein','Meuse','Maas','Moselle','Danube','Donau','Duna','Dunav','Dunărea','Dunarea','Dunaj','Elbe','Labe','Oder','Odra','Vistula','Wisla','Wisła','Po','Tiber','Tevere','Ebro','Tajo','Tejo','Duero','Douro','Guadalquivir','Guadiana','Nile','Nil','Jordan','Euphrates','Firat','Fırat','Al Furat','Tigris','Dicle','Dijlah','Orontes','Asi','Dnieper','Dnipro','Dnepr','Dniester','Dnister','Tisza','Tisa','Sava','Drava','Thames','Severn','Weser','Main','Don','Volga','Kizilirmak','Kızılırmak','Sakarya','Vardar','Maritsa','Evros','Marica','Allier','Cher','Prut','Desna','Garonne','Rosetta','Damietta','Tyne','Nahr al Asi','Ceyhan','Seyhan']
fl=[]
riv=charge('ne_10m_rivers_lake_centerlines.geojson'); seen=set()
for p,g in riv:
    n=(p.get('name') or ''); ne=(p.get('name_en') or ''); fr=(p.get('name_fr') or '')
    sr=p.get('scalerank') or 9
    if not(n in NOMS or ne in NOMS or any(n.startswith(k+' ') for k in ('Nahr','Nile','Rosetta','Damietta'))): continue
    q=proj(g).intersection(cadre).intersection(terre.buffer(2))
    if q.is_empty: continue
    seen.add(ne or n)
    lines=[q] if q.geom_type=='LineString' else [h for h in q.geoms if h.geom_type=='LineString']
    for l in lines:
        c=l.centroid; tol=.7 if fin(c.x,c.y)>.5 else 3.2
        l=l.simplify(tol)
        if l.length>14: fl.append((sr,[[float(x),float(y)] for x,y in l.coords]))
print(sorted(seen),len(fl),sum(len(a) for _,a in fl))
# étiquettes et voisins
sc,tr=T['transform']['scale'],T['transform']['translate']
arcs=[]
for a in T['arcs']:
    x=y=0; r=[]
    for d in a: x+=d[0]; y+=d[1]; r.append((x*sc[0]+tr[0],y*sc[1]+tr[1]))
    arcs.append(r)
W,H=X1-X0,Y1-Y0
def q(pt,s=8): return (round((pt[0]-X0)*s),round((Y1-pt[1])*s))   # unités de 125 m, y vers le bas
geoms={g['properties']['id']:g for g in T['objects'][list(T['objects'])[0]]['geometries']}
face={}
def rings(g): 
    A=g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]
    return A
out_p={}
for i,g in geoms.items():
    if not g.get('arcs'): continue
    out_p[i]=rings(g)
    for poly in rings(g):
        for ring in poly:
            for a in ring: face.setdefault(a if a>=0 else ~a,set()).add(i)
def poly_of(rs):
    ps=[]
    for poly in rs:
        rr=[]
        for ring in poly:
            c=[]
            for a in ring: s=arcs[a] if a>=0 else arcs[~a][::-1]; c+=s if not c else s[1:]
            rr.append(c)
        if len(rr[0])>3: ps.append(Polygon(rr[0],[r for r in rr[1:] if len(r)>3]).buffer(0))
    return unary_union(ps)
from shapely import maximum_inscribed_circle
data=[]
for p in PROV:
    if p['id'] not in out_p: print('absente',p['id']); continue
    P0=poly_of(out_p[p['id']]); big=max(P0.geoms,key=lambda g:g.area) if P0.geom_type=='MultiPolygon' else P0
    mic=maximum_inscribed_circle(big,tolerance=1); c=mic.coords[0]; rad=mic.length
    v=pr(*p['pts'][0]); 
    if not P0.contains(Point(v)): 
        from shapely.ops import nearest_points
        n=nearest_points(P0,Point(v))[0]; print('ville hors terre',p['id'],round(P0.distance(Point(v)),1)); v=(n.x,n.y)
    vois=sorted({o for a,f in face.items() if p['id'] in f for o in f if o not in(p['id'],'_')})
    data.append(dict(id=p['id'],nom=p['nom'],ville=p['ville'],r=p['royaume'],w=p['richesse'],o=p['opt'],c=q(c),rad=round(rad*8),v=q(v),aire=round(P0.area),vois=vois))
    if P0.area<150: print('petite',p['id'],P0.area)
def delta(line):
    r=[];px=py=0
    for pt in line:
        x,y=q(pt); r+=[x-px,y-py]; px,py=x,y
    return r
CH='''6.5,44.2;6.9,45.3;7.8,46.1;9.5,46.6;11,46.9;13,47.1;14.5,46.6|-1.2,42.95;0,42.75;1,42.65;2.2,42.45|2.7,45.0;3.4,44.5|3.7,45.3;4.1,44.9|6.0,46.7;6.7,47.1|6.9,47.9;7.1,48.4|8.8,44.5;10.5,44.1;12.5,43.2;13.6,42.3;14.9,41.2;16,40.1;16.4,39|-6.8,43;-4.3,43.05|-5.6,40.3;-3.8,41|-3.9,37.0;-2.9,37.1|-2.4,41.9;-1,40.4|-5.5,33;-4,33.6;-1,34.3|3,36.1;6,36.2|18.5,49.2;21,49.2;24,48.2;25.6,46.8;25.3,45.5;23,45.4|15.2,44.8;17,43.8;18.8,42.9;20.2,42.2;21,40.5;21.4,39.2|22.8,43;25.5,42.75|23.6,41.8;24.8,41.6|22.1,37.6;22.4,37|30,37.3;32.2,37.0;34.3,37.4;36,38;38,38.0;40,38.3|34,41.3;37,40.6;40,40.7;41.5,41|40.5,43.5;43,42.9;45.5,42.6|42,39.4;44,39.7|-4.6,57;-4,56.5|-3.8,52.9;-3.6,52.1|12.5,50.6;15.8,50.75|13.2,49;13.9,48.7|9.8,50.4;10.8,50.6'''
CL='''36.28,36.25;36.4,36.5;36.55,36.95|35.72,33.65;35.95,34.05;36.1,34.3|35.9,33.45;36.35,33.85;36.6,34.1|36.12,34.85;36.2,35.2;36.2,35.5|35.68,31.3;35.6,30.7;35.5,30.1|35.12,31.62;35.2,32.0;35.25,32.25|33.7,28.9;34.1,28.7;34.3,29.3|36.6,32.75;36.8,32.6|36.75,35.85;36.7,36.1|32.8,34.9;33.1,34.95|35.45,32.95;35.4,33.1'''
relief=[]
for src,pas,t0 in ((CH,46,130),(CL,8.5,34)):
    for ch in src.replace('\n','').split('|'):
        L=LineString([pr(*map(float,p.split(','))) for p in ch.split(';')]); n=max(2,int(L.length/pas))
        for k in range(n+1):
            for rang in (0,1):
                if rang and rng.random()<.45: continue
                c=L.interpolate(k/n*L.length); j=pas*.45
                x=c.x+rng.uniform(-j,j)*(1+rang*.5); y=c.y+rng.uniform(-j,j)*(.6+rang)
                if terre.contains(Point(x,y)): 
                    a,b=q((x,y)); relief.append([a,b,round(t0*rng.uniform(.75,1.25))])
relief.sort(key=lambda r:r[1])
ROUTE=[(5.2,43.1),(7.2,41.6),(9.9,38.6),(12.2,38.5),(15.0,38.45),(15.62,38.15),(15.8,37.2),(19.5,35.7),(24.5,34.3),(29,33.9),(33.2,33.7),(34.9,32.95)]
route=[q(pr(*p)) for p in ROUTE]
ids=[d['id'] for d in data]
topo=dict(l=W*8,h=H*8,arcs=[delta(a) for a in arcs],formes={i:r for i,r in out_p.items()},cotes=[a for a,f in face.items() if len(f)==1],faces={a:sorted(f) for a,f in face.items() if len(f)>1},fleuves=[[s,delta(l)] for s,l in fl],provinces=data,relief=relief,route=route)
json.dump(topo,open('carte.json','w'),ensure_ascii=False,separators=(',',':'))
print('carte.json',os.path.getsize('carte.json'),len(data))
