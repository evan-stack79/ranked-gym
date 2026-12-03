import heroJour from '../../assets/photos/accueil/seance-jour.jpg'
import heroSuivante from '../../assets/photos/accueil/seance-suivante.jpg'
import recent1 from '../../assets/photos/accueil/recent-1.jpg'
import recent2 from '../../assets/photos/accueil/recent-2.jpg'
import recent3 from '../../assets/photos/accueil/recent-3.jpg'

export type HomeHero =
  | {
      kind: 'active'
      badge: string
      title: string
      meta: string
      ctaLabel: string
    }
  | {
      kind: 'repos'
      title: string
      subline: string
    }

export type HomePreview = {
  title: string
  meta: string
}

export type HomeRecentItem = {
  id: string
  title: string
  meta: string
  imageSrc: string
}

export type HomeWeekBar = {
  id: string
  dayName: string
  dayLetter: string
  status: 'today' | 'done' | 'empty'
  heightRatio: number
  splitLabel: 'UPPER' | 'LOWER' | null
}

export type HomeWeek = {
  count: number
  /** Séances prévues cette semaine (null = inconnu → on n’affiche que le count). */
  plannedCount: number | null
  totalsLabel: string
  streakDays: number
  bars: HomeWeekBar[]
  /** Absent côté produit → « — ». */
  activeTimeLabel: string | null
  /** Séries cumulées si connues, sinon null → « — ». */
  setsLabel: string | null
  /** Absent côté produit → « — ». */
  volumeLabel: string | null
}

export type HomeWater = {
  valueLabel: string
  /** Partie gauche du chiffre (ex. « 1,5 ») ; « — » si pas d’objectif / vide. */
  amountLabel: string
  /** Partie droite (ex. « 2,5 L ») ; null si pas d’objectif. */
  goalLabel: string | null
  fillRatio: number
  goalReached: boolean
}

export type HomeSleepBar = {
  id: string
  /** 0–1 vs objectif ; 0 = pas de donnée. */
  ratio: number
  isLatest: boolean
}

export type HomeSleepTile = {
  valueLabel: string
  bars: HomeSleepBar[]
}

export type HomeWeightTile = {
  /** null → « — » (aucun stockage poids côté UI). */
  valueLabel: string | null
  /** null → pas de pastille delta. */
  deltaLabel: string | null
  /** Points normalisés 0–1 pour la courbe ; vide → courbe plate pointillée. */
  points: number[]
}

export type HomeSeries =
  | {
      kind: 'active'
      valueLabel: string
      progress: number
      subline: string
    }
  | {
      kind: 'empty'
      subline: string
    }

export type HomeNextSession =
  | {
      kind: 'planned'
      title: string
      countdownLabel: string
      meta: string
      isToday: boolean
      imageSrc: string
    }
  | {
      kind: 'none'
      title: string
    }

export type HomeProgram = {
  title: string
  percentLabel: string
  progress: number
  subline: string
  /** Affichage tuile (ex. « 2/3 ») ; dérivé du modèle programme. */
  fractionLabel: string
  fractionSublabel: string
}

export type HomeWidgetStatus = 'ready' | 'loading' | 'error'

export type HomeScreenData = {
  firstName: string
  avatarSrc: string | null
  /** Initiales avatar (ex. « EL ») quand pas de photo. */
  avatarInitials: string
  subtitle: string
  hero: HomeHero
  heroImageSrc: string
  preview: HomePreview
  previewImageSrc: string
  recentCount: number
  recent: HomeRecentItem[]
  week: HomeWeek
  water: HomeWater
  sleep: HomeSleepTile
  weight: HomeWeightTile
  series: HomeSeries
  nextSession: HomeNextSession
  program: HomeProgram
}

const emptyWeekBars: HomeWeekBar[] = [
  {
    id: 'mon',
    dayName: 'lundi',
    dayLetter: 'L',
    status: 'empty',
    heightRatio: 0,
    splitLabel: null,
  },
  {
    id: 'tue',
    dayName: 'mardi',
    dayLetter: 'M',
    status: 'empty',
    heightRatio: 0,
    splitLabel: null,
  },
  {
    id: 'wed',
    dayName: 'mercredi',
    dayLetter: 'M',
    status: 'empty',
    heightRatio: 0,
    splitLabel: null,
  },
  {
    id: 'thu',
    dayName: 'jeudi',
    dayLetter: 'J',
    status: 'empty',
    heightRatio: 0,
    splitLabel: null,
  },
  {
    id: 'fri',
    dayName: 'vendredi',
    dayLetter: 'V',
    status: 'empty',
    heightRatio: 0,
    splitLabel: null,
  },
  {
    id: 'sat',
    dayName: 'samedi',
    dayLetter: 'S',
    status: 'empty',
    heightRatio: 0,
    splitLabel: null,
  },
  {
    id: 'sun',
    dayName: 'dimanche',
    dayLetter: 'D',
    status: 'empty',
    heightRatio: 0,
    splitLabel: null,
  },
]

const emptySleepBars: HomeSleepBar[] = emptyWeekBars.map((bar) => ({
  id: bar.id,
  ratio: 0,
  isLatest: false,
}))

/** Poids / volume / temps actif : états vides propres (pas de fausse valeur). */
export const homeWeightEmpty: HomeWeightTile = {
  valueLabel: null,
  deltaLabel: null,
  points: [],
}

export const homeSleepEmpty: HomeSleepTile = {
  valueLabel: '—',
  bars: emptySleepBars,
}

export const homeScreenActive: HomeScreenData = {
  firstName: 'Evan',
  avatarSrc: null,
  avatarInitials: 'EL',
  subtitle: 'Une séance ce soir ?',
  hero: {
    kind: 'active',
    badge: "AUJOURD'HUI",
    title: 'UPPER A',
    meta: '6 exos · 18 séries · ~52 min',
    ctaLabel: 'LANCER',
  },
  heroImageSrc: heroJour,
  preview: {
    title: 'LOWER B',
    meta: 'SAMEDI',
  },
  previewImageSrc: heroSuivante,
  recentCount: 8,
  recent: [
    {
      id: 'r1',
      title: 'DÉVELOPPÉ COUCHÉ',
      meta: 'Hier · 4 exos · 52 min',
      imageSrc: recent1,
    },
    {
      id: 'r2',
      title: 'FULL BODY',
      meta: 'Lun. · 7 exos · 61 min',
      imageSrc: recent2,
    },
    {
      id: 'r3',
      title: 'LOWER A',
      meta: 'Sam. · 6 exos · 48 min',
      imageSrc: recent3,
    },
  ],
  week: {
    count: 3,
    plannedCount: 4,
    totalsLabel: '146 min · 52 séries',
    streakDays: 5,
    activeTimeLabel: null,
    setsLabel: '52',
    volumeLabel: null,
    bars: [
      {
        id: 'mon',
        dayName: 'lundi',
        dayLetter: 'L',
        status: 'done',
        heightRatio: 0.55,
        splitLabel: 'UPPER',
      },
      {
        id: 'tue',
        dayName: 'mardi',
        dayLetter: 'M',
        status: 'done',
        heightRatio: 0.7,
        splitLabel: 'LOWER',
      },
      {
        id: 'wed',
        dayName: 'mercredi',
        dayLetter: 'M',
        status: 'empty',
        heightRatio: 0,
        splitLabel: null,
      },
      {
        id: 'thu',
        dayName: 'jeudi',
        dayLetter: 'J',
        status: 'today',
        heightRatio: 1,
        splitLabel: 'UPPER',
      },
      {
        id: 'fri',
        dayName: 'vendredi',
        dayLetter: 'V',
        status: 'empty',
        heightRatio: 0,
        splitLabel: null,
      },
      {
        id: 'sat',
        dayName: 'samedi',
        dayLetter: 'S',
        status: 'empty',
        heightRatio: 0,
        splitLabel: null,
      },
      {
        id: 'sun',
        dayName: 'dimanche',
        dayLetter: 'D',
        status: 'empty',
        heightRatio: 0,
        splitLabel: null,
      },
    ],
  },
  water: {
    valueLabel: '1,5 L / 2,5 L',
    amountLabel: '1,5',
    goalLabel: '2,5 L',
    fillRatio: 0.6,
    goalReached: false,
  },
  sleep: {
    valueLabel: '7 H 20',
    bars: [
      { id: 'n1', ratio: 0.72, isLatest: false },
      { id: 'n2', ratio: 0.85, isLatest: false },
      { id: 'n3', ratio: 0.55, isLatest: false },
      { id: 'n4', ratio: 0.9, isLatest: false },
      { id: 'n5', ratio: 0.68, isLatest: false },
      { id: 'n6', ratio: 0.78, isLatest: false },
      { id: 'n7', ratio: 0.92, isLatest: true },
    ],
  },
  weight: homeWeightEmpty,
  series: {
    kind: 'active',
    valueLabel: '12',
    progress: 0.67,
    subline: '12 / 18 séries',
  },
  nextSession: {
    kind: 'planned',
    title: 'LOWER B',
    countdownLabel: 'DANS 3 J',
    meta: '6 exos · ~50 min · ven. 4 · 18:00',
    isToday: false,
    imageSrc: heroSuivante,
  },
  program: {
    title: 'PROGRAMME',
    percentLabel: '66 %',
    progress: 0.66,
    subline: '2 / 3 routines',
    fractionLabel: '2/3',
    fractionSublabel: 'ROUTINES',
  },
}

export const homeScreenWaterGoal: HomeScreenData = {
  ...homeScreenActive,
  water: {
    valueLabel: '2,5 L / 2,5 L',
    amountLabel: '2,5',
    goalLabel: '2,5 L',
    fillRatio: 1,
    goalReached: true,
  },
}

export const homeScreenNextToday: HomeScreenData = {
  ...homeScreenActive,
  nextSession: {
    kind: 'planned',
    title: 'LOWER B',
    countdownLabel: 'CE SOIR',
    meta: '6 exos · ~50 min · ven. 4 · 18:00',
    isToday: true,
    imageSrc: heroSuivante,
  },
}

export const homeScreenRepos: HomeScreenData = {
  firstName: 'Evan',
  avatarSrc: null,
  avatarInitials: 'EL',
  subtitle: 'Il est tard : repos.',
  hero: {
    kind: 'repos',
    title: 'REPOS',
    subline: 'Pas de séance prévue',
  },
  heroImageSrc: heroJour,
  preview: {
    title: 'MON PROGRAMME',
    meta: '2/3 routines prêtes',
  },
  previewImageSrc: heroSuivante,
  recentCount: 2,
  recent: [
    {
      id: 'r1',
      title: 'DÉVELOPPÉ COUCHÉ',
      meta: 'Hier · 4 exos · 52 min',
      imageSrc: recent1,
    },
    {
      id: 'r2',
      title: 'FULL BODY',
      meta: 'Lun. · 7 exos · 61 min',
      imageSrc: recent2,
    },
  ],
  week: {
    count: 0,
    plannedCount: null,
    totalsLabel: '',
    streakDays: 0,
    bars: emptyWeekBars,
    activeTimeLabel: null,
    setsLabel: null,
    volumeLabel: null,
  },
  water: {
    valueLabel: '—',
    amountLabel: '—',
    goalLabel: null,
    fillRatio: 0,
    goalReached: false,
  },
  sleep: homeSleepEmpty,
  weight: homeWeightEmpty,
  series: {
    kind: 'empty',
    subline: 'Rien de prévu',
  },
  nextSession: {
    kind: 'none',
    title: 'Aucune séance prévue',
  },
  program: {
    title: 'PROGRAMME',
    percentLabel: '0 %',
    progress: 0,
    subline: 'Pas encore de progression',
    fractionLabel: '—',
    fractionSublabel: 'ROUTINES',
  },
}
