# Non nobis

L'Ordre du Temple, de 1119 à 1306, puis le procès jusqu'en 1314. On peut partir de 1119, de 1152, de 1188 ou de 1306. Et six récits à part : les cathares, l'ordre du Christ et la mer au Portugal, la flotte de La Rochelle, la traversée vers l'Amérique, Oak Island et Rennes-le-Château. À la fin, le jeu écrit la chronique illustrée de votre Ordre, que l'on peut garder. Un jeu de gestion historique au tour par tour, avec des batailles sur une grille en relief. En français, pensé pour iPad, jouable au navigateur.

**Jouer : https://samousse7.github.io/non-nobis/**

## Jouer sans connexion

1. Sur iPad ou iPhone, ouvrez l'adresse dans Safari, puis Partager, « Sur l'écran d'accueil ».
2. Ouvrez le jeu une fois depuis cette icône, avec une connexion, et laissez l'écran titre ouvert jusqu'à « Prêt hors connexion » (environ 45 Mo).
3. Ensuite, avion ou métro, tout marche : la carte, les batailles, le son.

Le jeu s'ouvre en plein écran et la partie est mieux gardée : Safari peut effacer les données d'un site qu'on n'a pas visité depuis une semaine. Une partie commencée dans Safari ne passe pas toujours dans l'icône : copiez la sauvegarde depuis le menu, puis collez-la de l'autre côté. Quand le jeu change, seuls les fichiers modifiés sont téléchargés.

La partie reste sur l'appareil. Pour en changer, copiez la sauvegarde depuis le menu du jeu.

## Ce qui est vrai, ce qui ne l'est pas

Chaque événement porte sa mention : avéré, débattu, légende ou fiction. Le codex donne les sources. Les récits sur les cathares et sur le Portugal suivent l'histoire de près. Les quatre autres jouent avec des légendes modernes et le disent à chaque page : aucune preuve ne relie les templiers à l'Amérique, à Oak Island ou à Rennes-le-Château. Les visages des personnages sont inventés, comme leurs qualités chiffrées.

## Dans le dépôt

- À la racine, le jeu, sans étape de compilation : `index.html`, `js/`, `css/`, `img/`, `son/`, `data/`
- `atelier/blender/` : personnages, visages, décors et scènes, écrits en Python pour Blender
- `atelier/carte/` : fabrication de la carte. Son relief en option vient de `atelier/blender/carte_monde.py`
- `atelier/enligne/` : le mode sans connexion. `sw.js` et `polices/` sont fabriqués par `fabrique.py`. **Après toute retouche d'un fichier du jeu, lancez `python3 atelier/enligne/fabrique.py .`**, sinon les appareils déjà prêts hors connexion gardent l'ancienne version
- `atelier/son/` : composition des thèmes musicaux
- `atelier/test/` : parties et combats automatiques, avec Node (`node atelier/test/histo.js 20`)

## Crédits

Côtes et fleuves : Natural Earth, domaine public. Relief des cartes : GEBCO_08, mis en image par la NASA (Visible Earth), domaine public, hauteurs exagérées. Le relief du Razès est sculpté à la main. Forme de base des têtes : MakeHuman, CC0, retravaillée. Musique originale, sauf le thème du Portugal, arrangé d'après la cantiga 166 d'Alphonse X (XIIIe siècle). Polices : Grenze et Grenze Gotisch, licence OFL.
