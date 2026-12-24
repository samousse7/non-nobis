# id | nom | chef-lieu | lon,lat[;lon,lat...] | royaume | richesse | options (o=ouvert occident, e=ouvert orient, p=port, m=montagne, d=désert)
T = """
idf|Île-de-France|Paris|2.35,48.86|roi|4|o
orl|Orléanais|Orléans|1.95,47.95|roi|3|o
ber|Berry|Bourges|2.2,47.0|roi|3|o
ver|Vermandois|Saint-Quentin|3.35,49.75|roi|3|o
pic|Picardie|Amiens|2.1,49.85|roi|3|o
rem|Rémois|Reims|4.15,49.3|roi|4|o
cha|Champagne|Troyes|4.15,48.4;4.9,48.5|champagne|5|o
blo|Blésois et Chartrain|Blois|1.25,47.75;1.3,48.4|blois|3|o
fla|Flandre|Bruges|3.1,51.0;3.8,50.95|flandre|5|op
art|Artois|Arras|2.5,50.45|flandre|4|o
nor|Haute-Normandie|Rouen|1.0,49.4|angleterre|4|op
bno|Basse-Normandie|Caen|-0.5,48.9;-1.3,49.2|angleterre|3|op
mai|Maine|Le Mans|0.1,48.05|anjou|3|o
anj|Anjou|Angers|-0.55,47.45|anjou|4|o
tou|Touraine|Tours|0.7,47.2|anjou|3|o
bre|Bretagne|Rennes|-2.0,48.15;-1.8,47.3|bretagne|3|op
bbr|Basse-Bretagne|Quimper|-4.0,48.2|bretagne|1|op
poi|Poitou|Poitiers|0.2,46.5;-1.0,46.75|aquitaine|3|o
sai|Aunis et Saintonge|Saintes|-0.75,45.85|aquitaine|4|op
lim|Limousin|Limoges|1.45,45.8|aquitaine|2|o
per|Périgord|Périgueux|0.75,45.05|aquitaine|2|o
guy|Guyenne|Bordeaux|-0.6,44.75|aquitaine|4|op
gas|Gascogne|Auch|0.3,43.6;-0.9,43.7|aquitaine|2|om
auv|Auvergne|Clermont|3.15,45.6|aquitaine|2|om
niv|Nivernais|Nevers|3.5,47.15;3.4,46.4|bourgogne|2|o
bou|Bourgogne|Dijon|4.8,47.4|bourgogne|4|o
mac|Mâconnais|Cluny|4.5,46.45|bourgogne|3|o
que|Quercy et Rouergue|Cahors|1.6,44.45;2.6,44.35|toulouse|2|om
toul|Toulousain|Toulouse|1.45,43.5|toulouse|4|o
car|Carcassès|Carcassonne|2.35,43.2|toulouse|3|o
lan|Bas-Languedoc|Saint-Gilles|3.3,43.55;4.2,43.95|toulouse|4|op
rou|Roussillon|Perpignan|2.7,42.6|barcelone|3|op
pro|Provence|Marseille|5.4,43.6;6.4,43.8|barcelone|4|op
val|Valentinois|Valence|5.0,44.65|empire|3|o
dau|Viennois|Vienne|5.6,45.2|empire|3|om
lyo|Lyonnais|Lyon|4.55,45.75|empire|4|o
com|Comté de Bourgogne|Besançon|6.1,47.1|empire|3|o
lor|Lorraine|Metz|6.1,48.7|empire|3|o
sav|Savoie|Chambéry|6.4,45.6|empire|2|om
jer|Jérusalem|Jérusalem|35.17,31.78|jerusalem|3|e
jaf|Jaffa|Jaffa|34.85,31.98|jerusalem|3|ep
nap|Samarie|Naplouse|35.27,32.22|jerusalem|3|e
heb|Hébron|Saint-Abraham|35.05,31.45|jerusalem|2|e
jeri|Vallée du Jourdain|Jéricho|35.5,31.88|jerusalem|1|ed
ces|Césarée|Césarée|34.93,32.47|jerusalem|2|ep
acr|Acre|Saint-Jean-d'Acre|35.08,32.92|jerusalem|5|ep
gal|Galilée|Tibériade|35.5,32.75|jerusalem|3|e
tyr|Tyr|Tyr|35.27,33.2|fatimides|5|ep
sid|Sidon|Sidon|35.43,33.5|jerusalem|3|ep
bey|Beyrouth|Beyrouth|35.58,33.9|jerusalem|3|epm
mon|Outre-Jourdain|Montréal|35.65,30.55;35.75,31.2;35.0,29.7|jerusalem|2|ed
asc|Ascalon|Ascalon|34.6,31.65|fatimides|3|ep
gaz|Gaza|Gaza|34.42,31.38|fatimides|2|e
sin|Sinaï|El-Arich|33.8,30.9;33.9,29.4|fatimides|1|ed
tri|Tripoli|Tripoli|35.9,34.38|tripoli|4|ep
tor|Tortose|Tortose|36.0,34.95|tripoli|2|ep
cra|La Bocquée|Le Crac|36.3,34.65|tripoli|2|em
lat|Lattaquié|Laodicée|35.95,35.5|antioche|3|ep
ant|Antioche|Antioche|36.1,36.1|antioche|5|ep
ama|Marche de l'Amanus|Bagras|36.3,36.6|antioche|2|em
har|Outre-Oronte|Harim|36.62,36.18|antioche|2|e
maa|Pays de Maarat|Maarat|36.6,35.6|antioche|2|e
cil|Cilicie|Tarse|34.6,36.95;35.7,37.3;35.5,36.7|armenie|3|em
tur|Turbessel|Turbessel|37.4,36.95|edesse|2|e
ede|Édesse|Édesse|38.7,37.25;38.1,37.6|edesse|4|e
dam|Damas|Damas|36.3,33.45|damas|5|e
hau|Hauran|Bosra|36.4,32.6|damas|2|e
baa|Bekaa|Baalbek|36.15,33.98|damas|2|em
hom|Homs|Homs|36.85,34.65|damas|3|e
ham|Hama|Hama|36.85,35.15|damas|3|e
ale|Alep|Alep|37.2,36.2|alep|5|e
raq|Rahba et Raqqa|Raqqa|39.1,35.8|alep|1|ed
hrn|Diyar Mudar|Harran|39.2,36.75|alep|2|e
mar|Diyar Bakr|Mardin|40.6,37.5|alep|3|em
mos|Mossoul|Mossoul|42.9,36.4;41.6,36.2|mossoul|5|e
cai|Le Caire|Le Caire|31.2,30.0|fatimides|5|e
dmt|Damiette|Damiette|31.7,31.0;32.5,30.7|fatimides|4|ep
ale2|Alexandrie|Alexandrie|29.9,30.9|fatimides|5|ep
chy|Chypre|Nicosie|33.1,35.05;34.4,35.6|byzance|4|ep
lon|Essex et Kent|Londres|0.1,51.4;1.2,51.2|angleterre|5|p
win|Wessex|Winchester|-1.7,51.1|angleterre|4|p
exe|Devon et Cornouailles|Exeter|-3.9,50.7|angleterre|2|p
mer|Mercie|Coventry|-1.7,52.6|angleterre|3|
nrw|Est-Anglie|Norwich|0.7,52.5|angleterre|4|p
yor|Yorkshire|York|-1.4,54.0|angleterre|3|p
dur|Northumbrie|Durham|-2.0,55.0|angleterre|2|p
wal|Galles|Aberffraw|-3.8,52.4|galles|1|m
eco|Écosse|Dunfermline|-3.4,56.0;-3.2,56.9|ecosse|2|p
hig|Highlands|Inverness|-4.9,57.1|ecosse|1|m
lei|Leinster|Dublin|-6.8,53.1|irlande|2|p
mun|Munster|Cashel|-8.7,52.3|irlande|2|
con|Connacht|Tuam|-8.8,53.7|irlande|1|
uls|Ulster|Armagh|-6.9,54.6|irlande|1|
bra|Brabant|Louvain|4.7,50.8|empire|4|
hol|Hollande|Utrecht|5.0,52.2;6.3,53.0|empire|3|p
lie|Pays de Liège|Liège|5.7,50.2|empire|3|
col|Rhénanie|Cologne|6.8,50.95|empire|5|
wes|Westphalie|Münster|7.9,51.9|empire|3|
bruc|Saxe|Brunswick|10.5,52.2|empire|3|
brm|Brême et Holstein|Brême|9.3,53.4|empire|2|p
thu|Thuringe|Erfurt|10.9,51.0|empire|3|
mis|Misnie|Meissen|13.2,51.2|empire|2|
fra|Franconie|Wurtzbourg|10.1,49.9|empire|3|
may|Palatinat|Mayence|8.0,49.7|empire|4|
sou|Souabe|Ulm|9.5,48.4|empire|3|
als|Alsace|Strasbourg|7.5,48.3|empire|4|
bav|Bavière|Ratisbonne|12.0,48.6|empire|4|
aut|Autriche|Melk|15.6,48.3|empire|3|
car2|Carinthie|Villach|14.3,46.9|empire|2|m
boh|Bohême|Prague|14.4,49.9|empire|4|
mor|Moravie|Olomouc|17.0,49.4|empire|2|
jur|Transjurane|Lausanne|7.3,46.6|empire|2|m
zur|Haute-Souabe|Zurich|8.9,47.0|empire|3|m
tri2|Trentin|Trente|11.3,46.6|empire|2|m
pie|Piémont|Turin|7.7,44.8|empire|3|
lom|Lombardie|Milan|9.4,45.4|empire|5|
gen|Gênes|Gênes|8.8,44.45|genes|5|p
vro|Marche de Vérone|Vérone|11.2,45.4|empire|4|
ven|Venise|Venise|12.6,45.7|venise|5|p
rom|Romagne|Ravenne|11.7,44.4|empire|3|p
tos|Toscane|Florence|11.4,43.4|empire|4|
pis|Pise|Pise|10.4,43.8|pise|5|p
spo|Spolète et Ancône|Spolète|13.2,43.0|empire|2|p
rme|Patrimoine de saint Pierre|Rome|12.4,42.0|pape|4|p
cap|Capoue et Naples|Capoue|14.4,41.2|normands|4|p
pou|Pouille|Bari|16.3,41.0;18.0,40.3|normands|4|p
cal|Calabre|Mileto|16.3,39.1|normands|2|p
sic|Sicile|Palerme|14.2,37.6|normands|5|p
sar|Sardaigne|Cagliari|9.0,40.1|pise|2|p
cor|Corse|Bonifacio|9.1,42.2|pise|1|pm
galc|Galice|Saint-Jacques|-8.0,42.9|leon|3|p
por|Comté de Portugal|Coimbra|-8.1,40.7|leon|2|p
leo|León|León|-5.6,42.4|leon|3|
cas|Castille|Burgos|-3.6,42.3|leon|3|
tol|Tolède|Tolède|-4.0,40.2|leon|3|
nav|Navarre|Pampelune|-1.7,42.7|aragon|2|m
ara|Aragon|Huesca|-0.2,42.3|aragon|2|m
sar2|Saragosse|Saragosse|-1.0,41.4|aragon|4|
bar|Catalogne|Barcelone|1.9,41.7|barcelone|4|p
ler|Lérida et Tortosa|Lérida|0.6,41.2|almoravides|3|
vlc|Valence d'Espagne|Valence|-0.7,39.4|almoravides|4|p
mur|Murcie|Murcie|-1.5,38.1|almoravides|3|p
gre|Grenade|Grenade|-3.3,37.2|almoravides|4|pm
cor2|Cordoue|Cordoue|-4.6,38.0|almoravides|4|
sev|Séville|Séville|-6.0,37.2|almoravides|5|p
bad|Badajoz|Badajoz|-6.6,38.8|almoravides|2|
lis|Lisbonne|Lisbonne|-8.7,39.0|almoravides|4|p
alg|Algarve|Silves|-8.1,37.6|almoravides|3|p
baL|Baléares|Majorque|2.9,39.6;1.4,38.95;4.1,39.95|almoravides|3|p
fes|Fès|Fès|-5.0,34.0|almoravides|4|
tle|Tlemcen|Tlemcen|-1.0,34.7|almoravides|3|
bjy|Bougie|Bougie|4.5,36.0|hammadides|3|p
mah|Ifriqiya|Mahdia|9.8,35.7|zirides|3|p
trp|Tripolitaine|Tripoli de Barbarie|13.3,32.4|zirides|2|p
cyr|Cyrénaïque|Barqa|21.5,32.3;25,31.4|fatimides|1|pd
sla|Seeland et Scanie|Roskilde|12.0,55.6;13.7,55.8|danemark|3|p
jut|Jutland|Ribe|9.2,56.0|danemark|2|p
sue|Suède|Linköping|15.0,58.0|suede|1|
gni|Grande-Pologne|Gniezno|17.3,52.4|pologne|3|
sil|Silésie|Wrocław|16.8,51.0|pologne|3|
maz|Mazovie|Płock|20.6,52.6|pologne|2|
crc|Petite-Pologne|Cracovie|20.6,50.4|pologne|3|
pom|Poméranie|Kolberg|16.5,53.9|pologne|1|p
pru|Prusse|Truso|21.0,54.2|baltes|1|
obo|Obodrites|Mecklembourg|12.2,53.6|baltes|1|
est|Hongrie du Danube|Esztergom|18.8,47.7|hongrie|4|
pec|Transdanubie|Pécs|17.6,46.6|hongrie|3|
pla|Grande Plaine|Várad|21.0,47.1|hongrie|3|
tra|Transylvanie|Gyulafehérvár|24.0,46.3|hongrie|2|m
cro|Croatie|Zagreb|16.0,45.4|hongrie|2|
dal|Dalmatie|Zara|16.7,43.7|hongrie|2|pm
bos|Bosnie|Vrhbosna|18.1,44.3|hongrie|1|m
ser|Rascie|Ras|20.7,43.4|serbie|2|m
dio|Dioclée|Scutari|19.4,42.5|serbie|1|m
bul|Bulgarie|Sardique|23.5,42.8|byzance|2|m
pars|Paristrion|Dristra|27.0,43.5|byzance|2|
thr|Thrace|Andrinople|26.2,41.7|byzance|3|
cst|Constantinople|Constantinople|28.4,41.3|byzance|5|p
the|Macédoine|Thessalonique|23.0,40.9|byzance|5|p
dyr|Dyrrachium|Dyrrachium|20.1,41.2|byzance|3|pm
lar|Thessalie|Larissa|22.3,39.5|byzance|2|
nic|Épire|Nicopolis|20.8,39.4|byzance|2|m
ath|Hellade|Thèbes|23.3,38.3|byzance|4|p
mod|Péloponnèse|Corinthe|22.2,37.4|byzance|3|p
cre|Crète|Chandax|24.9,35.2|byzance|3|p
rho|Rhodes et Cibyrrhéotes|Rhodes|28.3,36.6|byzance|2|p
smy|Thracésiens|Smyrne|27.8,38.4|byzance|4|p
nce|Bithynie|Nicée|29.5,40.1|byzance|3|
paph|Paphlagonie|Amastris|33.2,41.4|byzance|2|m
atl|Pamphylie|Attalie|30.7,37.1|byzance|2|p
trb|Trébizonde|Trébizonde|39.5,40.7|byzance|3|pm
ico|Sultanat d'Iconium|Iconium|32.5,38.0|rum|3|
dor|Phrygie|Dorylée|30.9,39.3|rum|2|
anc|Galatie|Ancyre|33.3,39.8|danichmend|2|
cap2|Cappadoce|Césarée de Cappadoce|35.4,38.7|danichmend|3|
seb|Sébaste|Sébaste|36.9,39.8|danichmend|3|m
mel|Mélitène|Mélitène|38.2,38.5|danichmend|3|m
erz|Théodosiopolis|Erzurum|41.2,39.9|turcs|2|m
ahl|Vaspourakan|Akhlat|42.9,38.7|turcs|2|m
geo|Géorgie|Koutaïssi|42.8,42.1;44.5,41.8|georgie|3|m
azb|Azerbaïdjan|Tabriz|46.0,38.3|turcs|3|m
bag|Irak|Bagdad|44.3,33.4|abbassides|5|
hil|Djéziré|Hît|42.0,34.2|abbassides|1|d
vaq|Valachie|Coumans|25.5,44.7|coumans|1|
mol|Moldavie|Coumans|27.6,47.0|coumans|1|
hal|Galicie|Halytch|24.3,49.2|rus|2|
vol|Volhynie|Vladimir|25.4,51.0|rus|2|
kie|Kiev|Kiev|30.3,50.3|rus|4|
pol|Polotsk|Polotsk|28.0,54.3|rus|2|
smo|Smolensk|Smolensk|32.5,54.3|rus|2|
tch|Tchernigov|Tchernigov|33.0,51.8|rus|2|
lit|Lituanie|Kernavė|24.0,55.3;24.5,57.3|baltes|1|
cou|Steppe des Coumans|Coumans|33.0,47.8;38.5,48.0|coumans|1|
cri|Crimée|Cherson|34.2,45.3|byzance|2|p
cauc|Alanie|Maghas|41.0,44.2;45.5,43.5|coumans|1|m
hau2|Haute-Égypte|Assiout|31.0,28.0|fatimides|3|
"""
PROV=[]
for l in T.strip().splitlines():
    i,n,c,pts,r,w,o=l.split('|')
    PROV.append(dict(id=i,nom=n,ville=c,pts=[tuple(map(float,p.split(','))) for p in pts.split(';')],royaume=r,richesse=int(w),opt=o))
ids=[p['id'] for p in PROV]; assert len(ids)==len(set(ids)),[i for i in ids if ids.count(i)>1]
# terres sans nom (désert, steppe lointaine)
NEUTRE=[(-8.0,31.8),(7.5,59.8),(38.5,33.5),(37.5,32.0),(38.0,30.5),(36.8,29.0),(40.5,31.8),(43.5,31.0),(39.3,34.6),(27.5,29.3),(23,28.5),(18,29.5),(12,30),(6,32.5),(1,32.8),(-4,31.5),(38,53),(38,57),(32,58),(27.5,58.5),(43,49),(48,46),(48,34),(49,37),(33.5,27),(48.5,41),(44,28.5),(49,31),(12,62),(20,62),(27,62),(48,52),(17.5,31.0),(-9.5,28.5)]
if __name__=='__main__': print(len(PROV),sum('o' in p['opt'] for p in PROV),sum('e' in p['opt'] for p in PROV),sorted({p['royaume'] for p in PROV}))
