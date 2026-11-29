# Écran Train — fiche design

## Direction artistique

Palette **Noir & Rouge** uniquement :

| Token | Hex | Rôle |
| --- | --- | --- |
| `rg-black` | `#1d1f20` | Fond écran, surfaces sombres |
| `rg-card` | `#2a2c2e` | Cartes, tuiles, jours inactifs |
| `rg-red` | `#ff0702` | Accent actif unique (jour sélectionné, points validés, jauges, bordure séance du jour, Play central) |
| `rg-white` | `#ffffff` | Titres, chiffres, texte sur rouge |
| `rg-muted` | `rgba(255,255,255,0.55)` | Labels secondaires |

## Photo héros

- Photo **en pleine couleur**, vive et lumineuse (`opacity-100`, `saturate-110`).
- **Aucun** filtre grayscale, sépia, ni voile gris/noir sur le haut de l’image.
- Transition uniquement en bas : dégradé `from-rg-black via-rg-black/50 to-transparent` pour fondre dans `#1d1f20`.
- Titres blancs (`JEUDI 26` / `UPPER`) en Barlow Condensed ultra-gras avec `drop-shadow` pour la lisibilité sur la photo.

## Éléments actifs en rouge `#ff0702`

- Jour actif (ex. JEU 26) : fond `bg-rg-red`, texte blanc, halo rouge léger.
- Points des séances déjà validées sous le strip de jours : `bg-rg-red` (jamais un autre accent).
- Jauges SVG en arc : stroke `#ff0702`, pourcentages en blanc condensé.
- Carte séance du jour (à venir) : `bg-rg-red/12` + `border-rg-red/60`.
- Bouton central « Lancer la séance » : rond `bg-rg-red` + halo — seul CTA rouge de la barre.

## Typo

Titres et gros chiffres : **Barlow Condensed** 700–900 (`font-['Barlow_Condensed']`) sur `text-rg-hero` / `text-rg-title` / `text-rg-stat` / `text-rg-num` et équivalents.
