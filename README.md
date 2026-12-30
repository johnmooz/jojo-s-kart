# Jojo's Kart

Jeu de course de karts en 3D. Page de présentation avec tous les liens : https://johnmooz.github.io/jojo-s-kart/

| Version | Fichier ou adresse |
|---|---|
| Navigateur | https://johnmooz.github.io/jojo-s-kart/jeu/ |
| iPhone, iPad, Android | https://johnmooz.github.io/jojo-s-kart/jeu/installer.html |
| Android (APK) | `Jojos_Kart_Android.apk` |
| Casque Quest | `Jojos_Kart_Quest.apk` |
| PC Windows | `Jojos_Kart_Windows.zip` |

- 10 pilotes, 15 véhicules (karts, motos, tracteur, baignoire, soucoupe…), chacun avec sa particularité
- 48 circuits en 12 coupes ; seule la Coupe Cosmos est à débloquer, par un podium aux coupes Croissant, Boussole et Tempête
- 50, 100 et 150 cc ; finir les 4 coupes d'origine (Croissant, Boussole, Tempête, Cosmos) sur le podium dans ces trois vitesses débloque 200 cc et Reverse (circuits à l'envers)
- Grand Prix (points et podium), entraînement seul contre la montre ou avec 3, 6 ou 9 ordinateurs, bataille de ballons dans 3 arènes
- En ligne jusqu'à 8 joueurs, gratuit et sans compte : l'hôte crée la partie et partage un code de 4 lettres ou un lien (Grand Prix, course simple, bataille, ordinateurs en option)
- Deux objets en réserve ; banane, faux cadeau, boule de neige et canard se tiennent derrière le kart, et se lancent devant ou derrière
- 8 sortes d'ennemis sur la route (plante carnivore, crache-feu, crache-glace, bidon à huile, Gloupi, tornade, geysers, tentacule), que les tirs assomment ; on peut les retirer
- Menu « Armes et objets » qui explique chaque objet et chaque ennemi ; choix des objets avant une course (en Grand Prix, seulement pour une coupe déjà gagnée en or à cette vitesse)
- Présentation filmée de chaque circuit, feu tricolore au départ, podium mis en scène
- Pièces à ramasser : un peu plus de vitesse, et des chocs plus courts
- 24 objets, une musique par circuit, bruitages synthétisés
- Clavier, manette ou écran tactile ; commandes modifiables dans Options

## Commandes par défaut

| Action | Clavier | Manette |
|---|---|---|
| Accélérer | ↑ ou Z | A ou RT |
| Freiner, reculer | ↓ ou S | B ou LT |
| Tourner | ← → ou Q D | Stick gauche ou croix |
| Déraper | Maj | RB |
| Sauter, figure | Espace | X |
| Objet | E ou Entrée | LB |
| Lancer dans l'autre sens | R | Stick haut ou bas + LB |
| Vue arrière | C | Y |
| Pause | Échap ou P | Start |

Astuces : garder le dérapage pour charger un turbo (bleu, orange, rose), sauter au bout d'un tremplin pour une figure, accélérer quand le feu passe à l'orange pour un départ turbo.

## Fichiers

- `index.html` : page de présentation ; `captures/` : ses images
- `jeu/` : le jeu, sans étape de construction. `js/data.js` contient les pilotes, véhicules, coupes et circuits ; `js/sim.js` la conduite et les adversaires ; `js/ennemis.js` et `js/ennemis3d.js` les ennemis ; `js/monde.js` et `js/themes.js` les décors ; `js/image.js` les effets d'image (Haute et Ultra) ; `js/vr.js` la réalité virtuelle ; `js/reseau.js` la connexion en ligne ; `js/son.js` les musiques et bruitages ; `sw.js` le jeu sans internet
- `sources/` : applications. Après un changement dans `jeu/`, relancer `sources/windows/construire.sh` et `sources/construire-apk.sh CLE MOT_DE_PASSE`, et augmenter `versionCode` dans les deux `AndroidManifest.xml`. La clé de signature n'est pas dans le dépôt : sans elle, une mise à jour ne s'installe pas par-dessus l'ancienne version.

three.js et PeerJS (licence MIT), polices Lilita One et Fredoka (licence OFL).

## Application iPhone et iPad

`Jojos_Kart_iPhone.ipa` est fabriqué par `python3 ios/construire-ipa.py` (Python et Pillow, sans Mac). Après une modification de `jeu/`, augmenter `version` dans `ios/app.json` et relancer ce script. L'IPA n'est pas signé : Sideloadly ou AltStore le signe à l'installation. `ios/programme-ios` est `ios/Application.swift` compilé avec Xcode ; il ne change pas quand le jeu change.
