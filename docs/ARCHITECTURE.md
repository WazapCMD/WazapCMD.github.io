# Fonctionnement du site

Site statique servi par GitHub Pages depuis la branche `main`. Chaque push met le site à jour.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Contenu de la page, balises de partage, versions des scripts (import map) |
| `css/site.css` | Toute la mise en forme de la page d'accueil |
| `js/main.js` | Défilement, navigation, compétences, certifications |
| `js/scene.js` | Baie 3D, caméra, lumière, qualité automatique |
| `js/objets.js` | Les trois objets de « Mes projets avec l'IA » |
| `js/oeil.js` | L'œil en caractères de L'Œil, dessiné dans une texture |
| `js/outils3d.js` | Fonctions communes : boîtes, câbles, fusion de géométries |
| `js/donnees.js` | Machines de chaque infrastructure |
| `js/terminal.js` | Commandes du terminal |
| `js/langue.js` | Choix de la langue et traduction de la page |
| `js/en.js` | Textes anglais |
| `carnet/` | Articles techniques, avec leurs propres feuilles de style |
| `vendor/`, `fonts/` | Three.js et polices, en copie locale |

## Défilement et 3D

Un seul canvas, fixe, sert à toute la page. Les sections 3D sont collées à l'écran pendant qu'on défile ; les sections de texte ont un fond blanc opaque et passent devant.

La scène a trois actes :

1. `film` : la baie s'assemble, se déplie, puis montre les compétences.
2. `objets` : les projets réalisés avec l'IA.
3. `final` : la baie remontée, avec une place libre, derrière le contact.

`main.js` traduit la position de défilement en nombres (`explose`, `actif`, `comp`…) et `scene.js` rejoint ces valeurs en douceur. Le défilement vertical n'est jamais bloqué. Dans l'acte `objets`, un geste horizontal change de projet.

## Langues

La page est écrite en français. L'anglais s'active avec le lien EN ou `?lang=en`, et le choix est gardé dans le navigateur. `langue.js` charge alors `en.js` et remplace chaque texte. Un visiteur français ne télécharge pas ce fichier.

Quand un texte français change, sa clé doit changer aussi dans `js/en.js` : sans traduction, le texte reste en français.

## Performances

- **Définition limitée** en nombre de pixels : 5,5 millions sur ordinateur, 1,6 million sur écran tactile, 0,6 million sans carte graphique. Un écran 4K ne coûte donc pas plus cher qu'un écran moyen.
- **Qualité automatique** : si les images restent trop lentes sur deux mesures de suite, la définition baisse par paliers. Si cela n'apporte rien, elle remonte.
- **Ombre** recalculée seulement quand quelque chose bouge.
- **Rendu en pause** quand la 3D n'est pas visible ou que l'onglet est caché.
- **Objets IA** préparés pendant un temps mort, avant d'arriver à leur section.
- **Positions des sections** mesurées une fois, pas à chaque image.

## Cas particuliers

- **Sans WebGL** : la 3D disparaît et toutes les fiches s'affichent en texte (classe `sans-3d`).
- **Contexte WebGL perdu** (veille, pilote graphique) : la scène se reconstruit seule.
- **Mouvement réduit** (`prefers-reduced-motion`) : pas d'animation d'assemblage, déplacements immédiats.
- **Petits écrans et téléphone couché** : mises en page dédiées.

## Modifier le site

Les navigateurs gardent les fichiers en cache. Après une modification, augmenter le numéro `?v=` du fichier dans `index.html`. Pour un module importé par un autre, le numéro est dans l'import map.

Pour ajouter une machine, compléter la liste de l'infrastructure dans `js/donnees.js`.

## Essais du 22 décembre 2026

| Essai | Résultat |
|---|---|
| 12 tailles d'écran, de 360×640 à 3440×1440, sous Chromium et Safari 27.2 | Aucun débordement ni erreur |
| Version anglaise, mêmes 12 tailles, sous Safari 27.2 | Aucun débordement, aucun texte oublié |
| Défilement complet en 1440×900 sous Chromium | 16,7 ms par image en médiane, 17,9 ms au maximum |
| Sans WebGL, contexte perdu, gestes horizontaux, terminal, sous Chromium et Safari | Conformes |
| Mouvement réduit, sous Chromium | Aucune erreur |
| Carnet en 375 et 1280 px | Aucun débordement ni lien interne cassé |

Ces essais ont été faits sur un Mac, en simulant les tailles d'écran. Firefox, Windows et un téléphone réel n'ont pas été testés.
