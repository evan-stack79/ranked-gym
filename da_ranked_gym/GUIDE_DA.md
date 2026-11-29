# GUIDE DA — Ranked Gym

## Écran de référence visuelle (absolu)

**`src/components/training/TrainScreenUI.tsx`** (fixture `/train-ui-fixture`) est l’**écran de référence visuelle absolu** de Ranked Gym.

C’est la source de vérité pour le look produit. Tout nouvel écran, composant ou polish doit se caler sur cet écran (et sur `design/train.md`), pas inventer une autre palette, typo ou densité.

### Ce que la référence impose

| Élément | Règle |
| --- | --- |
| Tokens | Uniquement `rg-*` (voir `@theme` dans `src/index.css`) |
| Fond | `bg-rg-black` (`#1d1f20`) |
| Cartes | `bg-rg-card` (`#2a2c2e`), bordures arrondies **24px** (`rounded-rg-card` / `--radius-rg-card`) |
| Accent | `#ff0702` (`rg-red`) sur les éléments actifs et CTA |
| Typo display | **Barlow Condensed** (700–900) sur titres et gros chiffres |
| Photo héros | Pleine couleur vive ; fondu bas uniquement dans `bg-rg-black` ; pas de grayscale / voile gris en haut |

### Photo héros

- Couleur naturelle, vive (`opacity-100`, `saturate-110`).
- Aucun filtre grayscale, sépia, ni overlay gris sur le haut.
- Transition bas : `from-rg-black via-rg-black/50 to-transparent` pour fusionner dans le fond `#1d1f20`.
- Titres blancs condensés + `drop-shadow` pour la lisibilité ; bandeau haut optionnel `from-rg-black/65` pour le label « TRAIN ».

### Accents `#ff0702`

Rouge marque unique pour :

- jour actif, points de séances validées ;
- strokes de jauges ;
- carte séance du jour / CTA « LANCER » ;
- bouton Play central de la barre.

Pas d’autres couleurs d’accent (vert, jaune, bleu, violet, etc.) sur les surfaces product inspirées de cette DA.

### Liens

- Composant référence : `src/components/training/TrainScreenUI.tsx`
- Fiche Train : `design/train.md`
- Tokens thème : `src/index.css` (`@theme`)
- Règles agent : `.cursorrules`
