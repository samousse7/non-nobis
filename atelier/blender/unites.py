from modele import *
MAN=lambda:C['maille']()
def st(**k): k.setdefault('jambes',C['maille']()); return k
semis=lambda u,t:4 if min(math.hypot((u-a)*.62,(t-b)*1.15) for a,b in ((-.5,.16),(.5,.16),(0,.34),(-.46,.52),(.46,.52),(0,.74)))<.1 else 8
pals=lambda u,t:2 if int((u+1)*4.5)%2 else 4
STYLES={
 # l'Ordre, avant la Règle (habit séculier), après 1129 (manteau blanc), après 1147 (croix rouge)
 'chev0':lambda:st(tunique=C['maille'](),manches=MAN(),camail=C['maille'](),coiffe=['maille','nasal'],surcot=tissu('#96604a','#7d4b38'),cape=tissu('#6f7486','#5a5e70'),arme='epee',ecu=beaucent,ourlet=.26,ourlet2=.36,barbe='#4a2f1c'),
 'chev1':lambda:st(tunique=C['maille'](),manches=MAN(),camail=C['maille'](),coiffe=['maille','nasal'],surcot=tissu('#e4e5ea','#cdd2de'),cape=tissu('#eceef4','#d3d8e6'),arme='epee',ecu=beaucent,ourlet=.26,ourlet2=.34,barbe='#5a3a22',bl=.5),
 'chev2':lambda:st(tunique=C['maille'](),manches=MAN(),camail=C['maille'](),coiffe=['maille','nasal'],surcot=tissu('#e8e9ee','#d2d7e2'),cape=tissu('#eceef4','#d3d8e6'),arme='epee',ecu=croix,ourlet=.26,ourlet2=.3,barbe='#5a3a22',bl=.6,croix=1,croixcape=1),
 'serg':lambda:st(tunique=tissu('#3a3644','#2b2834'),manches=tissu('#4a4453','#38333f'),camail=C['maille'](),coiffe=['maille','sergent'],jambes=tissu('#6b5844','#574634'),arme='lance',ecu=lambda u,t:1 if t>.36 else 0,ourlet=.3,barbe='#6b4526',ll=1.5),
 'arba':lambda:st(tunique=tissu('#a98a58','#8d7144'),manches=tissu('#8d7144','#775d36'),camail=C['maille'](),coiffe=['maille','sergent'],jambes=tissu('#5b4a3c','#4a3b2f'),arme='arbalete',ourlet=.34,barbe='#7a4a22'),
 'infi':lambda:st(tunique=tissu('#b3a184','#957f60'),manches=tissu('#b3a184','#957f60'),cape=tissu('#5d4a3e','#46372e'),coiffe=['tonsure'],ct=['#5a3a22'],jambes=tissu('#54463a'),arme='croixbois',ourlet=.1,barbe='#5a3a22',bl=.8,besace=1),
 'pele':lambda:st(tunique=tissu('#b89a6a','#9d8053'),manches=tissu('#b89a6a','#9d8053'),cape=tissu('#7f6b86','#69576f'),coiffe=['chapeau'],jambes=tissu('#7a6650'),arme='baton',ourlet=.26,barbe='#8a8078',besace=1),
 # adversaires
 'fant':lambda:st(tunique=tissu('#2f8f62','#1f744c'),manches=tissu('#e8dcc0','#d4c5a2'),coiffe=['turban'],ct=['#f6efdc','#2f8f62'],jambes=tissu('#e8dcc0','#cdbd98'),arme='lance',ecu=lambda u,t:4 if abs(math.hypot(u,(2*t-1))-.62)<.1 else 3,rond=True,ourlet=.26,barbe='#231a18',peau='#c98f62',ceinture=C['rouge'](),ll=1.5),
 'arch':lambda:st(tunique=tissu('#c9793a','#a95f28'),manches=tissu('#c9793a','#a95f28'),coiffe=['turban'],ct=['#3f5fae','#2d468a'],jambes=tissu('#efe4c8','#d5c7a2'),arme='arc',ourlet=.28,barbe='#1d1614',peau='#a96f48',ceinture=tissu('#3f5fae')),
 'bedo':lambda:st(tunique=tissu('#e9dcc0','#c5a878'),manches=tissu('#e9dcc0','#cdb78c'),coiffe=['keffieh'],ct=['#f7f1e2'],cape=tissu('#8a5a3c','#6e442b'),jambes=tissu('#d8c8a4'),arme='sabre',ourlet=.2,barbe='#1d1614',peau='#b87d52',ceinture=tissu('#b0402e')),
 'ghul':lambda:st(tunique=tissu('#9c2f4a','#7e2038'),manches=C['maille'](),lames=1,coiffe=['ghulam'],jambes=tissu('#7e2038','#651629'),arme='masse',ecu=lambda u,t:6 if math.hypot(u,(2*t-1))>.72 else 4 if math.hypot(u,(2*t-1))>.58 else 6,rond=True,ourlet=.28,barbe='#1d1614',peau='#c98f62'),
 'emir':lambda:st(tunique=tissu('#5b3d94','#472c78'),manches=C['maille'](),lames=1,coiffe=['emir'],cape=tissu('#7a4fae','#5e3a90'),jambes=tissu('#f0e6cc','#d9caa2'),arme='sabre',ecu=lambda u,t:4 if .5<math.hypot(u,(2*t-1))<.66 or math.hypot(u,(2*t-1))>.86 else 5,rond=True,ourlet=.24,barbe='#1d1614',bl=.5,peau='#c98f62',ceinture=C['or_']()),
 'turc':lambda:st(tunique=tissu('#b8403a','#95302c'),manches=tissu('#b8403a','#95302c'),coiffe=['turc'],ct=['#6b4a30','#d8a53c'],jambes=tissu('#4a5a8a','#3a4872'),arme='arc',ourlet=.36,barbe='#1d1614',peau='#c98f62',ceinture=C['or_']()),
 'tcop':lambda:st(tunique=tissu('#e9e6da','#cfcab8'),manches=tissu('#8a6a44','#745636'),coiffe=['turc'],ct=['#4b3a2c','#3a3644'],jambes=tissu('#5b4a3c'),arme='arc',ourlet=.36,barbe='#3a2718',peau='#d3a071'),
 'cav0':lambda:{**STYLES['chev0'](),'arme':'lance','ll':1.9,'fanion':['#1a1824','#fbfbf8'],'ourlet':.36,'ourlet2':.4},
 'cav1':lambda:{**STYLES['chev1'](),'arme':'lance','ll':1.9,'fanion':['#1a1824','#fbfbf8'],'ourlet':.36,'ourlet2':.4},
 'cav2':lambda:{**STYLES['chev2'](),'arme':'lance','ll':1.9,'fanion':['#1a1824','#fbfbf8'],'ourlet':.36,'ourlet2':.4},
 # grands noms et renforts du second chapitre
 'sala':lambda:st(pl=.018,tunique=tissu('#e0a92c','#c48c18'),manches=C['maille'](),lames=1,coiffe=['turban'],ct=['#fbf7ea','#2a2430'],cape=tissu('#2b2836','#1d1b27'),jambes=tissu('#f0e6cc','#d9caa2'),arme='sabre',ecu=lambda u,t:4 if math.hypot(u,(2*t-1))<.5 or math.hypot(u,(2*t-1))>.84 else 1,rond=True,ourlet=.24,barbe='#1b1412',bl=.5,peau='#cb9468',ceinture=C['rouge']()),
 'nura':lambda:st(pl=.018,tunique=tissu('#eceadf','#d0ccba'),manches=tissu('#2f7d57','#205f40'),coiffe=['turban'],ct=['#fbf7ea','#2f7d57'],cape=tissu('#23694a','#174d35'),jambes=tissu('#d8cfae','#beb48f'),arme='sabre',ecu=lambda u,t:3 if math.hypot(u,(2*t-1))<.7 else 4,rond=True,ourlet=.2,barbe='#17110f',bl=.2,peau='#a8714a',ceinture=tissu('#205f40')),
 'zeng':lambda:st(pl=.018,tunique=tissu('#6d1a28','#4f101c'),manches=C['maille'](),lames=1,coiffe=['ghulam','emir'],cape=tissu('#24212e','#16141d'),jambes=tissu('#3a3340','#2a2530'),arme='masse',ecu=lambda u,t:1 if .3<math.hypot(u,(2*t-1))<.8 else 4,rond=True,ourlet=.26,barbe='#8b868a',bl=.7,peau='#c08a60',ceinture=C['or_']()),
 'mame':lambda:st(tunique=tissu('#d99a22','#b87c12'),manches=C['maille'](),lames=1,coiffe=['ghulam'],jambes=tissu('#7e2038','#651629'),arme='lance',ll=1.85,fanion=['#e0a92c','#1a1824'],ourlet=.36,barbe='#1d1614',peau='#c98f62',ceinture=C['cuir']()),
 # le procès : gens du roi de France, gens du roi d'Aragon
 'sroi':lambda:st(tunique=tissu('#3059bd','#22428f'),manches=C['maille'](),camail=C['maille'](),coiffe=['maille','sergent'],jambes=tissu('#4a4a5c','#393949'),arme='lance',ecu=semis,ourlet=.28,barbe='#5a3a22',bl=0,ceinture=C['or_'](),ll=1.6),
 'aroi':lambda:st(tunique=tissu('#4c78cf','#375ca8'),manches=tissu('#6b5844','#574634'),camail=C['maille'](),coiffe=['maille','sergent'],jambes=tissu('#5b4a3c','#4a3b2f'),arme='arbalete',ourlet=.34,barbe='#7a4a22',bl=0,ceinture=C['or_']()),
 'croi':lambda:st(tunique=C['maille'](),manches=MAN(),camail=C['maille'](),coiffe=['maille','nasal'],surcot=tissu('#2f55b5','#213d8c'),cape=tissu('#1d2f66','#14224d'),arme='epee',ecu=semis,ourlet=.26,ourlet2=.3,barbe='#6b4526',bl=.2,ceinture=C['or_']()),
 'arag':lambda:st(tunique=tissu('#dfa62c','#bd8718'),manches=tissu('#b4252f','#8f1a24'),coiffe=['maille','sergent'],jambes=tissu('#7a4a30','#613a25'),arme='lance',ecu=pals,ourlet=.3,barbe='#2a1c16',ll=1.5),
 'carg':lambda:st(tunique=C['maille'](),manches=MAN(),camail=C['maille'](),coiffe=['maille','nasal'],surcot=tissu('#e2ad33','#c08c1c'),cape=tissu('#ab2230','#861823'),arme='epee',ecu=pals,ourlet=.26,ourlet2=.3,barbe='#2a1c16',bl=.4,ceinture=C['cuir']()),
 'hosp':lambda:st(tunique=C['maille'](),manches=MAN(),camail=C['maille'](),coiffe=['maille','nasal'],surcot=tissu('#2a2834','#1c1a24'),cape=tissu('#262430','#181620'),arme='epee',ecu=lambda u,t:0 if (abs(u)<.16 or abs(t-.4)<.075) else 1,ourlet=.26,ourlet2=.3,barbe='#6b4526',bl=.4,croix=1,croixcape=1,blanche=1),
 'roi':lambda:st(tunique=C['maille'](),manches=MAN(),camail=C['maille'](),coiffe=['couronne'],surcot=tissu('#f0ede2','#d8d3c2'),cape=tissu('#b01f33','#8a1425'),arme='epee',ecu=lambda u,t:4 if (abs(u)<.16 or abs(t-.4)<.075) else 0,ourlet=.26,ourlet2=.3,barbe='#a8762f',bl=0,ceinture=C['or_']()),
 # le siècle d'Acre : Teutoniques, Mongols, mamelouks du sultan
 'teut':lambda:st(tunique=C['maille'](),manches=MAN(),camail=C['maille'](),coiffe=['heaume'],surcot=tissu('#eeeef0','#d6dae4'),cape=tissu('#f2f3f6','#d8dce8'),arme='epee',ecu=lambda u,t:1 if (abs(u)<.17 or abs(t-.4)<.08) else 0,ourlet=.26,ourlet2=.3,barbe='#5a3a22',bl=.4,croix=1,croixcape=1,noire=1),
 'cteu':lambda:{**STYLES['teut'](),'arme':'lance','ll':1.9,'fanion':['#fbfbf8','#1a1824','#fbfbf8'],'ourlet':.36,'ourlet2':.4},
 'mong':lambda:st(tunique=tissu('#34597f','#24425f'),manches=tissu('#8a5a34','#6d4425'),lames=1,lamec=C['cuir']('#8d4a2a'),coiffe=['mongol'],jambes=tissu('#5a4a3a','#463829'),arme='arc',ourlet=.36,barbe='#1d1614',peau='#c98f62',ceinture=C['rouge']()),
 'bahr':lambda:st(tunique=tissu('#e2b21f','#bd8f12'),manches=C['maille'](),lames=1,lamec=mat('lam','#aab2c0',.6,.35,.35,50,'#5d6678'),coiffe=['bahri'],cape=tissu('#7c1f2c','#5d1420'),jambes=tissu('#7e2038','#651629'),arme='masse',ecu=lambda u,t:6 if math.hypot(u,(2*t-1))>.8 else 1 if abs(math.hypot(u*1.15,(2*t-1))-.36)<.13 or math.hypot(u+.42,(2*t-1)+.34)<.17 else 4,rond=True,ourlet=.28,barbe='#1d1614',peau='#c98f62'),
 # après le Temple : l'Ordre du Christ, les cavaliers de Grenade
 'chri':lambda:st(tunique=C['maille'](),manches=mat('plate','#c4cbd8',.7,.3),camail=C['maille'](),coiffe=['bacinet'],surcot=tissu('#f3f3f1','#dadde4'),cape=tissu('#f4f4f2','#dcdfe6'),jambes=mat('plate','#c4cbd8',.7,.3),gants=mat('plate','#c4cbd8',.7,.3),arme='epee',ecu=lambda u,t:0 if (abs(u)<.05 and abs(t-.42)<.25 or abs(t-.42)<.024 and abs(u)<.5) else 2 if (abs(u)<.17 and abs(t-.42)<.3 or abs(t-.42)<.085 and abs(u)<.62) else 0,ourlet=.32,ourlet2=.34,barbe='#5a3a22',bl=.3,croix=1,croixcape=1,christ=1),
 'cchr':lambda:{**STYLES['chri'](),'arme':'lance','ll':1.9,'fanion':['#c3122b','#fbfbf8'],'ourlet':.36,'ourlet2':.4},
 'gine':lambda:st(tunique=tissu('#b3262f','#8c1a22'),manches=tissu('#f0e6cc','#d9caa2'),coiffe=['turban'],ct=['#fbf7ea','#b3262f'],cape=tissu('#efe6cf','#d3c5a0'),jambes=tissu('#8a5a34','#6d4425'),arme='lance',ll=1.6,adarga=1,ecu=lambda u,t:6 if math.hypot(u,(2*t-1))>.86 else 4 if math.hypot(u,(2*t-1))<.24 else 7,ourlet=.36,barbe='#1d1614',peau='#c08a60',ceinture=C['or_']()),
 'mang':lambda:STYLES['fant'](),
 # les récits : routiers de 1209, croisés du Nord, bonshommes, matelots
 'riba':lambda:st(tunique=tissu('#7d6a4c','#5f4f37'),manches=tissu('#a08a66','#83704f'),coiffe=['turc'],ct=['#5b4632','#6d3b30'],jambes=tissu('#5b4a3c','#453729'),arme='masse',ourlet=.36,barbe='#3a2718',ceinture=C['cuir']()),
 'crus':lambda:st(tunique=C['maille'](),manches=MAN(),camail=C['maille'](),coiffe=['maille','nasal'],surcot=tissu('#a9adb8','#8c91a0'),cape=tissu('#5b2434','#431a27'),arme='epee',ecu=lambda u,t:2 if (abs(u)<.14 or abs(t-.42)<.07) else 8,ourlet=.26,ourlet2=.3,barbe='#6b4526',croix=1),
 'scru':lambda:st(tunique=tissu('#8b8f9b','#6f7480'),manches=tissu('#6b5844','#574634'),camail=C['maille'](),coiffe=['maille','sergent'],jambes=tissu('#54463a','#41362c'),arme='lance',ecu=lambda u,t:2 if (abs(u)<.14 or abs(t-.42)<.07) else 8,ourlet=.3,barbe='#5a3a22',ll=1.6,croix=1),
 'parf':lambda:st(tunique=tissu('#2b2933','#1e1c25'),manches=tissu('#2b2933','#1e1c25'),cape=tissu('#23212a','#17151c'),coiffe=[],jambes=tissu('#2b2933'),arme='baton',ourlet=.1,barbe='#8a8078',ceinture=C['cuir']('#5b4a38')),
 'dame':lambda:st(tunique=tissu('#7a4238','#5f322a'),manches=tissu('#7a4238','#5f322a'),cape=tissu('#4a5a48','#374536'),coiffe=['voile'],ct=['#efe6d2'],jambes=tissu('#54463a'),arme='baton',ourlet=.08,barbe='#8a8078'),
 'mari':lambda:st(tunique=tissu('#4f6c86','#3b5369'),manches=tissu('#d8cfb8','#bfb499'),coiffe=['turc'],ct=['#8a2f2a','#8a2f2a'],jambes=tissu('#a08a64','#83704f'),arme='sabre',ourlet=.4,barbe='#3a2718',ceinture=tissu('#8a2f2a')),
}
MONTES={'cteu':(('#4a3a34','#34261f'),'#15101a','#f4f4f4'),'mong':(('#c79a5c','#a87c42'),'#2a1c14','#8c2b2f'),'cchr':(('#7c4a2c','#5f361e'),'#22150f','#f4f4f4'),'gine':(('#c9c4b8','#a29c90'),'#5a5148','#b3262f'),'mame':(('#d9d6cf','#b3aea4'),'#3a3236','#b87c12'),'cav0':(('#8a5a36','#6e4427'),'#2a1c14','#3a3644'),'cav1':(('#a3a8b4','#7d8494'),'#3b3e49','#f4f4f4'),'cav2':(('#a3a8b4','#7d8494'),'#3b3e49','#f4f4f4'),'turc':(('#6b3f24','#512c17'),'#1d1210','#d8a53c'),'tcop':(('#b98d58','#9d7342'),'#3a271a','#3a3644')}
PG,PD=(.03,.11,.05),(-.02,-.11,.05)
DEF=dict(lean=0,twist=0,dz=0,vole=0,nuque=0,tire=0,av=.5,face=(1,-.28,.05),vise=(1,0,.05))
def entre(a,b,k):
    """pose intermédiaire entre a et b"""
    o={}
    for q in set(a)|set(b):
        x,y=a.get(q,DEF.get(q,b.get(q))),b.get(q,DEF.get(q,a.get(q)))
        o[q]=x if isinstance(x,bool) else tuple(float(i)*(1-k)+float(j)*k for i,j in zip(x,y)) if isinstance(x,(tuple,list)) else x*(1-k)+y*k
    return o
def pas(ph):  # un pied : à terre il recule, en l'air il revient
    ph%=1
    if ph<.5: return (.2-.8*ph,.05+.03*max(0,ph-.36)/.14)
    q=(ph-.5)*2; return (-.2+.4*(q*q*(3-2*q)),.05+.085*math.sin(math.pi*q))
def poses(arme,ecu):
    B=dict(pg=PG,pd=PD); g=(.3,.2,.7) if ecu else (.12,.3,.6); sec=False
    if arme in('epee','sabre','masse'):
        r=dict(md=(.16,-.33,.66),mg=g,d=(.12,-.42,1),face=(1,-.28,.05)); A=[dict(md=(-.12,-.27,1.32),mg=(.26,.24,.78),d=(-.75,-.1,.7),lean=-.12,twist=-.35,pg=(.14,.11,.05),pd=(-.16,-.12,.05)),dict(md=(.47,-.1,.92),mg=(.05,.3,.72),d=(1,.15,.12),lean=.24,twist=.3,pg=(.24,.1,.05),pd=(-.2,-.12,.06),vole=.5),dict(md=(.4,.12,.6),mg=(0,.32,.7),d=(.75,.6,-.35),lean=.28,twist=.5,pg=(.24,.1,.05),pd=(-.2,-.12,.06),vole=.8)]
    elif arme=='lance':
        r=dict(md=(.14,-.34,.78),mg=g,d=(.05,-.04,1),av=.52,face=(1,-.28,.05)); A=[dict(md=(-.12,-.27,.86),mg=(.24,.24,.76),d=(1,.05,.08),av=.6,twist=-.4,pg=(.14,.11,.05),pd=(-.16,-.12,.05)),dict(md=(.42,-.14,.86),mg=(.1,.3,.72),d=(1,.03,-.02),av=.6,lean=.22,twist=.3,pg=(.26,.1,.05),pd=(-.22,-.12,.06),vole=.5),dict(md=(.3,-.2,.84),mg=(.16,.28,.72),d=(1,.05,.02),av=.6,lean=.12,pg=(.22,.1,.05),pd=(-.18,-.12,.06))]
    elif arme=='arc':
        sec=True; r=dict(md=(.1,-.3,.62),mg=(.22,.27,.66),d=(0,0,1),vise=(.8,.5,.1)); A=[dict(md=(.12,-.16,.95),mg=(.34,.16,.92),d=(1,0,0),vise=(1,.05,.1),tire=.45,twist=-.6),dict(md=(-.02,-.17,1.0),mg=(.45,.12,1.0),d=(1,0,0),vise=(1,.02,.12),tire=1,twist=-.75,lean=-.05),dict(md=(-.1,-.24,1.0),mg=(.45,.12,1.0),d=(1,0,0),vise=(1,.02,.12),tire=0,twist=-.75)]
    elif arme=='arbalete':
        sec=True; r=dict(md=(.16,-.16,.66),mg=(.3,.1,.7),d=(1,0,0),vise=(.8,.45,-.2),tire=1); A=[dict(md=(.12,-.12,.92),mg=(.36,.08,.94),d=(1,0,0),vise=(1,0,.03),tire=1,twist=-.35),dict(md=(.12,-.12,.95),mg=(.38,.07,.97),d=(1,0,0),vise=(1,0,.05),tire=1,twist=-.4,nuque=.08),dict(md=(.08,-.13,.97),mg=(.34,.07,1.0),d=(1,0,0),vise=(1,0,.12),tire=0,twist=-.4,lean=-.08)]
    else:
        r=dict(md=(.1,-.38,.76),mg=(.16,.26,.66),d=(0,-.05,1)); A=[dict(md=(.14,-.34,.9),mg=(.24,.24,.9),d=(0,-.05,1),lean=-.05),dict(md=(.12,-.36,1.14),mg=(.22,.34,1.24),d=(0,-.08,1),lean=-.1,nuque=-.25),dict(md=(.12,-.36,1.08),mg=(.34,.24,1.1),d=(0,-.05,1),nuque=-.15)]
    R={**B,**r}; bas={**R,'dz':-.02,'md':tuple(V(r['md'])+V(.01,0,-.024)),'mg':tuple(V(r['mg'])+V(0,.01,-.024)),'lean':.035,'vole':.06}
    P={'r0':R,'r1':entre(R,bas,.5),'r2':bas}
    for i in range(8):
        f=i/8; g1,g2=pas(f),pas(f+.5); s=math.cos(2*math.pi*f); P[f'm{i}']={**r,'pg':(g1[0],.1,g1[1]),'pd':(g2[0],-.1,g2[1]),'dz':-.012+.026*math.sin(2*math.pi*f)**2,'lean':.09,'twist':.13*s,'vole':.35+.1*math.sin(4*math.pi*f),'md':tuple(V(r['md'])-V(.06*s,0,-.01*abs(s))),'mg':tuple(V(r['mg'])+V(.05*s,0,0))}
    A=[{**B,**a} for a in A]; mi=.0 if sec else .45
    P.update(a0=entre(R,A[0],.55),a1=A[0],a2=entre(A[0],A[1],.6 if sec else .45),a3=A[1],a4=A[2] if sec else entre(A[1],A[2],.5),a5=entre(A[2],R,.2) if sec else A[2],a6=entre(A[2],R,.6))
    if sec: P['a5'].update(tire=0); P['a6'].update(tire=0 if arme=='arc' else 1)
    T={**B,**r,'lean':-.32,'dz':-.05,'md':(-.02,-.42,.82),'mg':(.1,.42,.86),'d':(.2,-.7,.7),'pg':(.16,.12,.05),'pd':(-.12,-.13,.05),'nuque':-.2,'vole':.2}
    P['t0']=entre(R,T,.55); P['t1']=T
    K_={**B,**r,'md':(-.05,-.42,.95),'mg':(.05,.42,.9),'d':(-.1,-1,.15),'face':(.95,.1,.1),'pg':(.05,.16,.04),'pd':(0,-.16,.04)}
    P['k0']=entre(T,K_,.4); P['k1']=entre(T,K_,.8); P['k']=K_
    for f in P: P[f]['jupe']=1.1 if f in('r0','r1','r2','k','k1') else 1.42 if f[0]=='m' else 1.3
    return P
FRAMES=['r0','r1','r2']+[f'm{i}' for i in range(8)]+[f'a{i}' for i in range(7)]+['t0','t1','k0','k1','k']
CHUTE={'k0':(-30,.14,.03),'k1':(-62,.36,.12),'k':(-86,.55,.2)}
# les visages des hommes du rang
G_=dict(cheveux='aucun'); OR=dict(teint='mat',poil='noir',yeux='brun',**G_)
VIS=dict(riba=dict(barbe='courte',poil='brun',teint='hale',**G_),crus=dict(barbe='pleine',poil='chatain',**G_),scru=dict(barbe='courte',poil='brun',**G_),parf=dict(barbe='longue',poil='gris',gris=.8,age=.8,cheveux='chauve'),dame=dict(barbe='rasee',poil='brun',age=.3,cheveux='aucun',teint='hale'),mari=dict(barbe='courte',poil='noir',teint='mat',**G_),serg=dict(barbe='courte',poil='chatain',**G_),arba=dict(barbe='pleine',poil='brun',teint='hale',**G_),pele=dict(barbe='longue',poil='gris',gris=.9,age=.9,cheveux='court'),fant=dict(barbe='courte',**OR),arch=dict(barbe='pointue',**{**OR,'teint':'brun'}),bedo=dict(barbe='pleine',**{**OR,'teint':'brun'}),ghul=dict(barbe='courte',**OR),emir=dict(barbe='pointue',**OR),turc=dict(barbe='naissante',**OR),tcop=dict(barbe='courte',poil='brun',teint='hale',**G_),sala=dict(barbe='courte',**OR),nura=dict(barbe='pointue',**{**OR,'teint':'fonce'}),zeng=dict(barbe='pleine',gris=.5,age=.7,**{**OR,'teint':'brun'}),mame=dict(barbe='courte',**OR),sroi=dict(barbe='naissante',poil='brun',**G_),aroi=dict(barbe='courte',poil='roux',**G_),croi=dict(barbe='naissante',poil='blond',**G_),arag=dict(barbe='pleine',poil='noir',teint='mat',**G_),carg=dict(barbe='pointue',poil='noir',teint='mat',**G_),hosp=dict(barbe='pleine',poil='chatain',**G_),roi=dict(barbe='courte',poil='blond',cheveux='court'),chev0=dict(barbe='pleine',poil='brun',**G_),infi=dict(barbe='pleine',poil='clair',cheveux='tonsure'))
for k in('chev1','chev2','cav0','cav1','cav2'): VIS[k]=VIS['chev0']
VIS.update(teut=dict(barbe='rasee',poil='blond',**G_),cteu=dict(barbe='rasee',poil='blond',**G_),mong=dict(barbe='naissante',**{**OR,'teint':'mat'}),bahr=dict(barbe='courte',**OR),chri=dict(barbe='courte',poil='brun',teint='hale',**G_),cchr=dict(barbe='courte',poil='brun',teint='hale',**G_),gine=dict(barbe='pointue',**OR),mang=dict(barbe='courte',**OR))
def machine(frame):
    """un mangonneau à contrepoids, son servant à côté ; la verge bascule vers l'avant (+X)"""
    B=mat('poutre','#7d5230',0,.75,.25,18,'#59381f'); F=C['fer'](); f=frame; ang={'a0':-34,'a1':-40,'a2':8,'a3':62,'a4':74,'a5':52,'a6':4,'t0':-26,'t1':-20,'k0':-10,'k1':20,'k':28}.get(f,-32); mort=f in('k0','k1','k'); pen={'t0':-5,'t1':-9,'k0':10,'k1':17,'k':22}.get(f,0)
    with pose_m(Matrix.Rotation(math.radians(pen),4,'X')@Matrix.Scale(.98,4)):
        for g in(1,-1):
            tube([(-.62,g*.3,.07),(.62,g*.3,.07)],.055,B,10)
            if f!='k' or g>0: tube([(-.48,g*.3,.1),(0,g*.2,.98)],.045,B,10); tube([(.48,g*.3,.1),(0,g*.2,.98)],.045,B,10); tube([(-.27,g*.255,.5),(.27,g*.255,.5)],.032,B,8)
            else: tube([(-.5,g*.34,.12),(.42,g*.55,.16)],.045,B,10); tube([(-.3,g*.5,.1),(.56,g*.36,.2)],.045,B,10)
        [tube([(x,-.36,.07),(x,.36,.07)],.045,B,8) for x in(-.5,.5)]; haut_=.98 if f!='k' else .5; tube([(0,-.27,haut_),(0,.27,haut_)],.038,F,10)
        a=math.radians(ang); d=V(-math.cos(a),0,math.sin(a)); o=V(0,0,haut_); L=lambda s:o+d*s  # d : du pivot vers la fronde, en arrière au repos
        tube([L(-.38),L(1.02)],[.062,.034],B,10); [tour([(-.03,.075,.075),(.03,.075,.075)],F,16).__setattr__('matrix_world',M[-1]@Matrix.Translation(Vector(L(s)))@V_rot(d)) for s in(.12,.5)]
        c=L(-.38); boite(c+V(0,0,-.2),(.3,.3,.3),B); [boite(c+V(0,0,-.2+z),(.05,.325,.325),F) for z in(-.12,.1)]; tube([c,c+V(0,0,-.05)],.03,F,8)
        b=L(1.02)
        if f in('r0','r1','r2','a0','a1','t0','t1') or f[0]=='m': tube([b,b+V(.16,0,-.09)],.01,tissu('#d8cba8'),6); boule(b+V(.2,0,-.1),.085,matiere_('pierre'),seg=12)
        elif f=='a2': tube([b,b+V(-.24,0,-.12)],.01,tissu('#d8cba8'),6); boule(b+V(-.28,0,-.14),.085,matiere_('pierre'),seg=12)
        elif not mort: tube([b,b+V(.2,0,.05)],.01,tissu('#d8cba8'),6)
    if mort: return
    with pose_m(Matrix.Translation(Vector((-.2,.62,0)))@Matrix.Rotation(-.5,4,'Z')@Matrix.Scale(.9,4)): s=STYLES['fant'](); s['vis']=VIS['fant']; [s.pop(q) for q in('arme','ecu')]; h=.12*(f in('a1','a2','a3')); perso(s,dict(pg=PG,pd=PD,md=(.3,-.12,.86+h),mg=(.3,.14,.9+h),d=(1,0,0),lean=.16-h,jupe=1.1))
def V_rot(d): return Vector((0,0,1)).rotation_difference(Vector(d)).to_matrix().to_4x4()
def matiere_(n): return mat(n,'#9a958c',0,.9,.5,14,'#6d6860')
def monter(nom,frame,direction,**plus):
    """direction 0 : vers le bas à droite de l'écran, 1 : vers le haut à droite"""
    if nom=='mang':
        with pose_m(Matrix.Rotation(math.radians(90 if direction==0 else 180),4,'Z')): machine(frame)
        return
    s=STYLES[nom](); s['vis']=VIS[nom]; s.update(plus); rz=Matrix.Rotation(math.radians(90 if direction==0 else 180),4,'Z')
    p=dict(poses(s['arme'],s.get('ecu'))[frame]); chute=frame in CHUTE
    if frame in('k','k1'): s.pop('arme',None)
    if nom=='infi': s['coiffe']=[]
    if nom in MONTES and not chute:
        robe,crin,tap=MONTES[nom]; i=int(frame[1]) if frame[0]=='m' else -1; ph=0 if i<0 else 2*math.pi*i/8+.6; n=frame; cab={'a0':.1,'a1':.18,'a2':.08,'t0':.18,'t1':.3}.get(frame,0); ech=Matrix.Scale(.86,4)
        for q in('pg','pd'): p.pop(q,None)
        if s['arme']=='lance':
            c=dict(md=(.2,-.27,.78),d=(1,.08,-.06),av=.66,lean=.18); b0=dict(md=(.12,-.29,.8),d=(1,.05,.3),av=.6); m0=dict(md=(.12,-.29,.8),d=(.75,.06,.62),av=.6); r0=dict(md=p['md'],d=p['d'],av=p.get('av',.5))
            if n in('a3','a4','a5'): p.update(c)
            elif n=='a1': p.update(b0)
            elif n=='a0': p.update(entre(m0,b0,.5))
            elif n=='a2': p.update(entre({**b0,'lean':0},c,.55))
            elif n=='a6': p.update(entre(c,{**m0,'lean':0},.6))
            elif n[0]=='m': p.update(m0)
        p['monte']=1; p['twist']=p.get('twist',0)*.6; b=.035*abs(math.sin(ph)) if i>=0 else 0
        with pose_m(rz@ech):
            cheval(robe,crin,C['cuir']('#3a2416') if nom not in('turc','mame','mong','gine') else C['rouge'](),ph,cab,tissu(tap)); 
            with pose_m(Matrix.Translation(Vector((-.02-cab*.25,0,.4+b+cab*.12)))@Matrix.Rotation(-cab*.5,4,'Y')): perso(s,p)
        return
    m=rz
    if chute: a,x,z=CHUTE[frame]; z+={'k0':.34,'k1':.12}.get(frame,0) if nom in MONTES else 0; m=rz@Matrix.Translation(Vector((x,0,z)))@Matrix.Rotation(math.radians(a),4,'Y')
    with pose_m(m): perso(s,p)
