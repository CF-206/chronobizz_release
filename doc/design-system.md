# ChronoBizz — système de design

Extrait des maquettes déposées dans `doc/maquettes/` (connexion, pointage, tableau de bord équipe).
Toute nouvelle page doit réutiliser ces jetons : pas de couleur ni de police inventée.

## 1. Couleurs

| Jeton | Valeur | Usage |
|---|---|---|
| `navy` | `#1C3A5B` | titres, texte principal, bord du bouton rond |
| `navy-soft` | `#4A6482` | texte secondaire, légendes de graphiques |
| `orange` | `#F7931E` | action principale, bordures de carte, accent |
| `orange-dark` | `#D97A0B` | état pressé / bord bas des boutons |
| `green` | `#2FA35B` | présent, journée complète |
| `amber` | `#F2A33C` | retard, journée incomplète |
| `red` | `#E04F4F` | absent, erreur |
| `sky` | `#D7ECF8` | fond haut du dégradé |
| `sky-light` | `#F1F9FD` | fond bas du dégradé |
| `grid` | `rgba(28, 58, 91, 0.10)` | quadrillage technique du fond |

Le fond de l'application est un dégradé vertical `sky → sky-light` surmonté d'un quadrillage
(`background-image` avec deux `linear-gradient` répétés tous les 40 px).

## 2. Typographie

- Titres / libellés d'action : **Barlow Condensed** 700, `letter-spacing: 0.04em`, souvent en majuscules.
- Texte courant : **Inter** 400/500/600, 15–16 px.
- Chiffres mis en avant (heures) : Barlow Condensed 700, 40–56 px, `font-variant-numeric: tabular-nums`.

## 3. Formes

- Carte : fond blanc, rayon `14px`, bordure `1.5px solid rgba(247, 148, 30, 0.45)`,
  ombre `0 8px 24px rgba(28, 58, 91, 0.08)`, **coin supérieur droit coupé** (`clip-path`,
  encoche de 18 px) sur les cartes de statistiques.
- Bouton principal : fond orange, texte blanc Barlow Condensed 700 majuscules,
  rayon `12px`, bord bas `2px solid orange-dark` (effet de profondeur légère).
- Bouton de pointage : cercle de 240 px, anneau extérieur navy 10 px, disque orange
  dégradé, icône horloge-engrenage blanche, libellé **POINTER** en dessous.
- Pastille d'état : point de 8 px (`green` prêt / `amber` en pause / `navy` en poste / `red` terminé)
  suivi d'un libellé.

## 4. Navigation

Barre fixe en bas, 5 entrées, icônes `lucide-react` :

| Ordre | Icône | Destination | Visible pour |
|---|---|---|---|
| 1 | `Settings` | Paramètres (E9) | admin |
| 2 | `Factory` | Équipe (E6) | responsable, admin |
| 3 | `Clock` | Pointage (E2) | tous |
| 4 | `ChartColumn` | Classement (E4) | tous |
| 5 | `UserRound` | Profil | tous |

L'entrée active est soulignée d'un trait orange de 3 px avec un point centré.

## 5. Graphiques (Recharts)

- Barres : équipe en `orange`, moi en `navy`, rayon de coin 3 px, pas de grille verticale.
- Donut : `green` / `amber` / `red`, épaisseur 22 px, total au centre en Barlow Condensed.

## 6. Règles d'écriture

- Tous les libellés sont en français, en minuscules sauf les titres condensés.
- Les durées s'affichent `7 h 45` (jamais `7.75`), les minutes seules `45 min`.
- Une erreur affiche un message utile, pas un code : « Mot de passe incorrect », pas « 401 ».
