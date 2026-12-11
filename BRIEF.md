# AlcoTrack — Brief Projet

## Vision

Application Android minimaliste pour suivre sa consommation d'alcool au quotidien, avec un retour visuel immédiat via un calendrier coloré.

## Écran principal : calendrier annuel

- Une ligne par mois (janv → déc)
- 31 cases par ligne, une par jour du mois
- Les jours inexistants pour le mois (ex. 31 en avril) sont grisés/inactifs
- Les jours futurs sont affichés neutres (non remplis)

## Code couleur (UA = Unité d'Alcool)

| Consommation | Couleur  |
|--------------|----------|
| 0 UA    | Vert     |
| 1 – 2 UA     | Jaune    |
| 3 – 6 UA     | Orange   |
| 7 UA et +    | Rouge    |
| Non renseigné | Neutre (gris clair) |

## Interaction

- Tap sur un jour → ouvre un dialog de saisie du nombre de UA pour ce jour
- La couleur de la case se met à jour immédiatement
- Tap long sur un jour → reset / suppression de la valeur

## Contraintes techniques

- **Plateforme** : Android natif (Kotlin + Jetpack Compose)
- **Stockage** : local uniquement (Room), pas de backend
- **Min SDK** : 26 (Android 8.0)
- **Pas de compte, pas de sync** : privacy-first
- **Pas de notifications**
