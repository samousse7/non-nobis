from modele import *
import random
PAS=.25
def mt(nom,c1,c2,ech=9,bump=.35,rug=.95):
    k=(nom,)
    if k in MATS: return MATS[k]
    m=bpy.data.materials.new(nom); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rug
    g=nt.nodes.new('ShaderNodeNewGeometry'); a=nt.nodes.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=ech; a.inputs['Detail'].default_value=5; nt.links.new(g.outputs['Position'],a.inputs['Vector'])
    r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[1].position=.66; r.color_ramp.elements[0].color=hexa(c1); r.color_ramp.elements[1].color=hexa(c2); nt.links.new(a.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
    p=nt.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value=bump; p.inputs['Distance'].default_value=.05; nt.links.new(a.outputs['Fac'],p.inputs['Height']); nt.links.new(p.outputs[0],b.inputs['Normal']); MATS[k]=m; return m
SOL=dict(sable=('#e0bd7c','#cda25c','#b98a4c','#a37741'),herbe=('#b7b356','#8f9a42','#9b7a45','#83643a'),terre=('#b98d58','#a1764a','#8d653c','#785433'),roche=('#a9a396','#8b867d','#8a8478','#6f6a62'),route=('#d6bd8d','#c4a873','#a88654','#8d6f45'),dalle=('#d5cbb5','#bdb29b','#a89d87','#8c826f'),pre=('#8fae4e','#6d9540','#8a6a3e','#725633'))
def bloc(sol,var,dessus):
    """un gradin de terrain : 1 x 1 x PAS, dessus à z=0"""
    t1,t2,f1,f2=SOL[sol]; cote=mt('c_'+sol,f1,f2,7,.6); haut=mt('h_'+sol,t1,t2,6 if sol!='roche' else 4,.45); random.seed(var*77+len(sol))
    dx=Matrix.Translation(Vector((var*3.7,var*1.9,0)))
    if dessus: boite((0,0,-PAS*.5-.02),(PAS-.04,1.004,1.004),cote); boite((0,0,-.028),(.056,1.004,1.004),haut)
    else: boite((0,0,-PAS*.5),(PAS+.006,1.004,1.004),cote)
    R=lambda a=-.4,b=.4: random.uniform(a,b)
    if not dessus:
        for _ in range(5 if sol in('roche','dalle') else 3): x=random.choice([(R(),.5),(.5,R())]); boule((x[0],x[1],-random.uniform(.05,.2)),(.07,.07,.04),cote,seg=10)
        return
    if sol=='herbe' or sol=='pre':
        for _ in range(9 if sol=='pre' else 7): x,y=R(-.44,.44),R(-.44,.44); [tube([(x+.012*i,y,0),(x+.03*i,y+R(-.02,.02),.07+R(0,.04))],[.012,.002],tissu(t1 if i else t2),5) for i in(-1,0,1)]
    if sol=='roche':
        for _ in range(4): boule((R(),R(),.0),(R(.07,.15),R(.07,.13),.045),haut,seg=8)
    if sol in('terre','sable'):
        for _ in range(3): boule((R(),R(),.0),(.03,.035,.02),cote,seg=8)
    if sol=='dalle':
        for i in range(3):
            for j in range(3): boite((-.333+.333*i,-.333+.333*j,.006),(.03+.008*((i*j+var)%3),.305,.305),haut)
    if sol=='route': [boite((R(-.4,.4),g*.22,.0),(.006,.3,.09),cote) for g in(-1,1)]
def eau(var):
    m=mat('eau','#2f7fae',0,.12); m2=mat('eau2','#8fd0ea',0,.2); boite((0,0,-PAS*.5-.03),(PAS-.06,1.004,1.004),m); random.seed(var)
    for _ in range(4): x,y=random.uniform(-.35,.35),random.uniform(-.4,.4); tube(lisser([(x-.12,y,-.058),(x,y+.03,-.056),(x+.12,y,-.058)]),.008,m2,5,plat=.4)
def feuillage(c,r,m,n=9,a=.62):
    boule(c,(r,r,r*.8),m,seg=14)
    for i in range(n): t=i*2.4; z=1-2*(i+.5)/n; q=math.sqrt(1-z*z); boule(V(c)+V(q*math.cos(t),q*math.sin(t),z*.75)*r*a,r*.52,m,seg=12)
def accessoire(n):
    B=C['bois'](); P=mt('pierre','#cfc4ac','#ab9f87',8,.5); P2=mt('pierre2','#a59d8d','#857e70',6,.6); random.seed(hash(n)%99 if False else sum(map(ord,n)))
    if n=='palmier':
        tube(lisser([(0,0,0),(.05,.02,.6),(.02,.05,1.2),(.1,.05,1.75)],6),[.085,.08,.075,.072,.07,.068,.066,.064,.062,.06,.058,.056,.056,.056,.056,.056,.056,.056,.058],C['cuir']('#9a6f42'),12)
        for i in range(10): a=i*.63; L=.62+.1*(i%3); tube(lisser([(.1,.05,1.75),(.1+.45*L*math.cos(a),.05+.45*L*math.sin(a),1.93-.06*(i%2)),(.1+L*math.cos(a),.05+L*math.sin(a),1.62-.12*(i%2))],5),[.02,.05,.065,.07,.072,.07,.062,.05,.035,.02,.006],tissu('#4f9a45' if i%2 else '#3c7f3a'),10,plat=.28)
        [boule((.1+.09*math.cos(a),.05+.09*math.sin(a),1.68),.045,tissu('#a5572a'),seg=8) for a in(0,1.4,2.6,4,5.2)]
    if n=='olivier':
        tube(lisser([(0,0,0),(.06,.03,.25),(-.02,.02,.5),(.03,0,.72)]),[.12,.105,.095,.09,.085,.08]+[.075]*10,C['cuir']('#7d6650'),12); m=tissu('#8fa05a','#6f8547'); feuillage((.05,.02,.98),.36,m,11); feuillage((-.22,.1,.86),.22,m,6)
    if n=='pin':
        tube([(0,0,0),(0,0,.5)],[.09,.07],C['cuir']('#6a4a30'),10); [tour([(.35+.32*i,.42-.09*i,.42-.09*i),(.72+.34*i,.06,.06)],tissu('#3f7a4a' if i%2 else '#33693f'),14,pli=lambda a,z,t:.12*(1-t)*math.sin(a*7)) for i in range(4)]
    if n=='rocher': [boule((x,y,z),r,P2,seg=9) for x,y,z,r in((0,0,.18,(.36,.32,.3)),(.2,-.18,.12,(.2,.2,.2)),(-.2,.2,.1,(.2,.18,.17)),(-.05,-.05,.42,(.2,.2,.18)))]
    if n=='buisson': feuillage((0,0,.16),.25,tissu('#7c9445','#5f7a38'),9); feuillage((.2,.15,.1),.15,tissu('#8fa552','#6f8a40'),6)
    if n=='roseaux':
        for i in range(16): x,y=random.uniform(-.38,.38),random.uniform(-.38,.38); h=random.uniform(.4,.75); tube(lisser([(x,y,-.05),(x+.02,y,h*.6),(x+random.uniform(-.1,.1),y+.05,h)]),[.014]*8+[.006]*3,tissu('#7f9a4a' if i%2 else '#a3ab58'),6); i%4 or tube([(x+.02,y,h*.72),(x+.03,y,h*.95)],.026,C['cuir']('#7a4a28'),8)
    if n=='colonne': tour([(0,.24,.24),(.09,.24,.24),(.1,.17,.17),(.95,.15,.15)],P,20); boule((0,0,.95),(.15,.15,.05),P,seg=14); tube([(.42,-.2,.13),(.1,-.42,.13)],.13,P,14)
    if n=='muret': [boite((-.33+.333*i,0,.1+.18*k),(.17,.3,.32),P2 if (i+k)%2 else P) for i in range(3) for k in range(2 if i!=2 else 1)]; boule((.36,.24,.06),.1,P2,seg=8)
    if n=='tente':
        for i,c in enumerate(('#c8453d','#f2e8cd')*4): a=i*math.pi/4; f=lambda q,r,z:(r*math.cos(q),r*math.sin(q),z); objet([f(a,.47,0),f(a+math.pi/4,.47,0),f(a+math.pi/4,.45,.5),f(a,.45,.5),(0,0,1.12)],[(0,1,2,3),(3,2,4)],tissu(c),lisse=False)
        boule((0,0,1.15),.05,C['or_'](),seg=10)
    if n=='puits': tour([(0,.33,.33),(.36,.33,.33),(.36,.24,.24),(.05,.24,.24)],P,20); [tube([(0,g*.3,.3),(0,g*.3,.85)],.03,B,8) for g in(1,-1)]; tube([(0,-.36,.83),(0,.36,.83)],.035,B,8); tube([(0,0,.8),(0,0,.5)],.01,tissu('#e8ddc0'),5); tour([(.38,.07,.07),(.5,.09,.09)],B,12)
    if n=='jarres': [tour(lisser([(0,.09*q,.09*q),(.14*q,.16*q,.16*q),(.32*q,.13*q,.13*q),(.4*q,.06*q,.06*q),(.44*q,.08*q,.08*q)]),mt('argile','#c97a45','#a85f33',10,.3),18).__setattr__('location',Vector(M[-1]@Vector((x,y,0)))) for x,y,q in((-.15,.1,1.15),(.18,.18,.9),(.08,-.2,1.0))]
    if n=='caisses': [boite((x,y,z+.15),(.3,.32,.32),B,axe=(0,0,1),haut=(1,a,0)) for x,y,z,a in((-.16,.1,0,.2),(.2,-.1,0,-.1),(0,.02,.3,.5))]
    if n=='banniere_t' or n=='banniere_e':
        tube([(0,0,0),(0,0,1.75)],.025,B,8); cs=('#1a1824','#eef0f5') if n[-1]=='t' else ('#5b3d94','#e8b63c')
        for k,c in enumerate(cs): v=[];f=[];[(v.extend([(.02,.02+i*.07,1.7-.34*k+.02*math.sin(i)),(.02+.03*math.sin(i*1.2),.02+i*.07,1.7-.34*(k+1)+.02*math.sin(i))]),i and f.append((2*i-2,2*i-1,2*i+1,2*i))) for i in range(9)]; objet(v,f,tissu(c),epais=.01)
        boule((0,0,1.78),.04,C['or_'](),seg=10)
    if n=='creneau': boite((0,0,.17),(.34,.98,.98),P); [boite((x,y,.45),(.24,.36,.36),P) for x,y in((-.3,-.3),(.3,.3),(-.3,.3),(.3,-.3))]
    if n=='decombres': [boite((random.uniform(-.34,.34),random.uniform(-.34,.34),.07+random.uniform(0,.12)),(.18,.24,.2),P if i%2 else P2,axe=(random.uniform(-.4,.4),random.uniform(-.4,.4),1),haut=(1,random.uniform(-1,1),0)) for i in range(9)]
    if n=='echelle': [tube([(-.42,g*.16,-.95),(.3,g*.16,.18)],.028,B,8) for g in(1,-1)]; [tube([(-.42+.72*t,-.16,-.95+1.13*t),(-.42+.72*t,.16,-.95+1.13*t)],.02,B,6) for t in np.linspace(.06,.95,8)]
    if n=='charrette':
        boite((0,0,.36),(.08,.62,.86),B); [boite((0,g*.3,.48),(.2,.03,.84),B) for g in(1,-1)]; [tube([V(.0+.25*math.cos(t),g*.37,.26+.25*math.sin(t)) for t in np.linspace(0,2*math.pi,25)],.03,C['cuir']('#5a3a22'),8,bouts=False) for g in(1,-1)]; [tube([V(-.24*math.cos(t),g*.37,.26-.24*math.sin(t)),V(.24*math.cos(t),g*.37,.26+.24*math.sin(t))],.015,B,6) for g in(1,-1) for t in(0,1.05,2.1)]; feuillage((-.05,0,.5),.24,tissu('#d9b65c','#b8923f'),8)
ACC=['palmier','olivier','pin','rocher','buisson','roseaux','colonne','muret','tente','puits','jarres','caisses','banniere_t','banniere_e','creneau','decombres','echelle','charrette']
