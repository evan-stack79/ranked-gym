export type HomeStatusPills = {
  rankLabel: string
  streakDays: number
  readinessPercent: number
}

export type HomeHero = {
  kind: 'active'
  badge: string
  title: string
  volumeLabel: string
  exerciseTags: string[]
  ctaLabel: string
}

export type HomePreview = {
  title: string
  subline: string
}

export type HomeRecentItem = {
  id: string
  title: string
  meta: string
  imageSrc: string | null
}

export type HomeWeekBar = {
  id: string
  label: string
  status: 'today' | 'done' | 'empty'
  /** 0–1 relative height for the detailed week chart */
  volumeRatio: number
  tonnageKg: number
}

export type HomeWeekVolume = {
  sessionCount: number
  tonnageLabel: string
  deltaPercentLabel: string
  deltaPositive: boolean
  bars: HomeWeekBar[]
}

export type HomeMuscleGroup = {
  id: string
  name: string
  readyPercent: number
}

export type HomeRecovery = {
  readyCount: number
  recoveringCount: number
  groups: HomeMuscleGroup[]
}

export type HomeFuel = {
  waterLabel: string
  waterProgress: number
  proteinLabel: string
  proteinProgress: number
  caloriesLabel: string
  caloriesProgress: number
}

export type HomeCrowdLevel = 'calme' | 'moyen' | 'pointe'

export type HomeNextSession = {
  kind: 'planned'
  title: string
  dateLabel: string
  gymName: string
  crowdLevel: HomeCrowdLevel
  crowdLabel: string
}

export type HomeProgram = {
  title: string
  percentLabel: string
  progress: number
  subline: string
}

export type HomeScreenData = {
  greeting: string
  status: HomeStatusPills
  hero: HomeHero
  preview: HomePreview
  recentCount: number
  recent: HomeRecentItem[]
  week: HomeWeekVolume
  recovery: HomeRecovery
  fuel: HomeFuel
  nextSession: HomeNextSession
  program: HomeProgram
}

export const homeScreenActive: HomeScreenData = {
  greeting: 'Salut Evan',
  status: {
    rankLabel: 'Or II',
    streakDays: 5,
    readinessPercent: 84,
  },
  hero: {
    kind: 'active',
    badge: "AUJOURD'HUI",
    title: 'Upper A',
    volumeLabel: '6 exos · 18 séries · ~52 min',
    exerciseTags: ['Développé couché', 'Row barre', 'Élévations lat.'],
    ctaLabel: 'Lancer la séance',
  },
  preview: {
    title: 'Mon programme',
    subline: '2/3 routines prêtes',
  },
  recentCount: 8,
  recent: [
    {
      id: 'r1',
      title: 'Séance musculation du soir',
      meta: 'Hier · 52 min',
      imageSrc: null,
    },
    {
      id: 'r2',
      title: 'Push A',
      meta: 'Lun. · 41 min',
      imageSrc: null,
    },
    {
      id: 'r3',
      title: 'Legs',
      meta: 'Sam. · 58 min',
      imageSrc: null,
    },
    {
      id: 'r4',
      title: 'Pull B',
      meta: 'Ven. · 47 min',
      imageSrc: null,
    },
  ],
  week: {
    sessionCount: 3,
    tonnageLabel: '12 480 kg',
    deltaPercentLabel: '+18 %',
    deltaPositive: true,
    bars: [
      { id: 'mon', label: 'L', status: 'done', volumeRatio: 0.72, tonnageKg: 4100 },
      { id: 'tue', label: 'M', status: 'empty', volumeRatio: 0.08, tonnageKg: 0 },
      { id: 'wed', label: 'M', status: 'done', volumeRatio: 0.9, tonnageKg: 5200 },
      { id: 'thu', label: 'J', status: 'today', volumeRatio: 0.55, tonnageKg: 3180 },
      { id: 'fri', label: 'V', status: 'empty', volumeRatio: 0.08, tonnageKg: 0 },
      { id: 'sat', label: 'S', status: 'empty', volumeRatio: 0.08, tonnageKg: 0 },
      { id: 'sun', label: 'D', status: 'empty', volumeRatio: 0.08, tonnageKg: 0 },
    ],
  },
  recovery: {
    readyCount: 4,
    recoveringCount: 2,
    groups: [
      { id: 'chest', name: 'Pecs', readyPercent: 100 },
      { id: 'back', name: 'Dos', readyPercent: 100 },
      { id: 'shoulders', name: 'Épaules', readyPercent: 92 },
      { id: 'arms', name: 'Bras', readyPercent: 100 },
      { id: 'quads', name: 'Quadri', readyPercent: 48 },
      { id: 'hams', name: 'Ischios', readyPercent: 36 },
    ],
  },
  fuel: {
    waterLabel: '1,5 L / 2 L',
    waterProgress: 0.75,
    proteinLabel: '128 / 160 g',
    proteinProgress: 0.8,
    caloriesLabel: '1 840 / 2 400 kcal',
    caloriesProgress: 0.77,
  },
  nextSession: {
    kind: 'planned',
    title: 'Lower B',
    dateLabel: 'ven. 4 · 18:00',
    gymName: 'Basic-Fit Paris Bastille',
    crowdLevel: 'calme',
    crowdLabel: 'Calme',
  },
  program: {
    title: 'Programme',
    percentLabel: '66 %',
    progress: 0.66,
    subline: '2 / 3 séances prévues',
  },
}
