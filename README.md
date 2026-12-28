# Jojo's Kart

Jeu de course de karts en 3D, à jouer dans le navigateur : https://johnmooz.github.io/jojo-s-kart/

- 10 pilotes, 15 véhicules (karts, motos, tracteur, baignoire, soucoupe…), chacun avec sa particularité
- 16 circuits en 4 coupes ; la Coupe Cosmos s'ouvre après un podium dans les 3 premières
- 50, 100 et 150 cc ; finir les 4 coupes sur le podium dans ces trois vitesses débloque 200 cc et Reverse (circuits à l'envers)
- Grand Prix (points et podium), entraînement contre la montre ou avec adversaires, bataille de ballons dans 3 arènes
- En ligne jusqu'à 8 joueurs, gratuit et sans compte : l'hôte crée la partie et partage un code de 4 lettres ou un lien (Grand Prix, course simple, bataille, ordinateurs en option)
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
| Vue arrière | C | Y |
| Pause | Échap ou P | Start |

Astuces : garder le dérapage pour charger un turbo, sauter au bout d'un tremplin pour une figure, et vue arrière + objet pour lancer dans l'autre sens.

## Fichiers

`js/data.js` contient les pilotes, véhicules, coupes et circuits ; `js/sim.js` la conduite et les adversaires ; `js/reseau.js` la connexion en ligne ; `js/themes.js` l'ambiance de chaque monde ; `js/son.js` les musiques et bruitages.
three.js et PeerJS (licence MIT), polices Lilita One et Fredoka (licence OFL).
