# Non nobis

L'Ordre du Temple, de 1119 à 1187, puis le procès de 1306 à 1314. Et cinq récits à part : les cathares, la flotte de La Rochelle, la traversée vers l'Amérique, Oak Island et Rennes-le-Château. Un jeu de gestion historique au tour par tour, avec des batailles sur une grille en relief. En français, pensé pour iPad, jouable au navigateur.

**Jouer : https://samousse7.github.io/non-nobis/**

Sur iPad ou iPhone, ouvrez l'adresse dans Safari, puis Partager, « Sur l'écran d'accueil ». Le jeu s'ouvre alors en plein écran et la partie est mieux gardée : Safari peut effacer les données d'un site qu'on n'a pas visité depuis une semaine.

La partie reste sur l'appareil. Pour en changer, copiez la sauvegarde depuis le menu du jeu.

## Ce qui est vrai, ce qui ne l'est pas

Chaque événement porte sa mention : avéré, débattu, légende ou fiction. Le codex donne les sources. Le récit sur les cathares suit l'histoire de près. Les quatre autres jouent avec des légendes modernes et le disent à chaque page : aucune preuve ne relie les templiers à l'Amérique, à Oak Island ou à Rennes-le-Château. Les visages des personnages sont inventés, comme leurs qualités chiffrées.

## Dans le dépôt

- À la racine, le jeu, sans étape de compilation : `index.html`, `js/`, `css/`, `img/`, `son/`, `data/`
- `atelier/blender/` : personnages, visages, décors et scènes, écrits en Python pour Blender
- `atelier/carte/` : fabrication de la carte
- `atelier/son/` : composition des thèmes musicaux
- `atelier/test/` : parties et combats automatiques, avec Node (`node atelier/test/histo.js 20`)

## Crédits

Côtes et fleuves : Natural Earth, domaine public. Relief des cartes des récits : GEBCO_08, mis en image par la NASA (Visible Earth), domaine public, hauteurs exagérées. Le relief du Razès est sculpté à la main. Forme de base des têtes : MakeHuman, CC0, retravaillée. Polices : Grenze et Grenze Gotisch, licence OFL.
