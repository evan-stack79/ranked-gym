import hero03 from '../../assets/photos/creneau/v9/hero-03.jpg'
import hero01 from '../../assets/photos/creneau/v9/hero-01.jpg'
import hero05 from '../../assets/photos/creneau/v9/hero-05.jpg'
import hero07 from '../../assets/photos/creneau/v9/hero-07.jpg'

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
  totalsLabel: string
  streakDays: number
  bars: HomeWeekBar[]
}

export type HomeWater = {
  valueLabel: string
  fillRatio: number
  goalReached: boolean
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
}

export type HomeWidgetStatus = 'ready' | 'loading' | 'error'

export type HomeScreenData = {
  firstName: string
  avatarSrc: string | null
  subtitle: string
  hero: HomeHero
  preview: HomePreview
  recentCount: number
  recent: HomeRecentItem[]
  week: HomeWeek
  water: HomeWater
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

export const homeScreenActive: HomeScreenData = {
  firstName: 'Evan',
  avatarSrc: null,
  subtitle: 'Une séance ce soir ?',
  hero: {
    kind: 'active',
    badge: "AUJOURD'HUI",
    title: 'UPPER A',
    meta: '6 exos · 18 séries · ~52 min',
    ctaLabel: 'LANCER',
  },
  preview: {
    title: 'MON PROGRAMME',
    meta: '2/3 routines prêtes',
  },
  recentCount: 8,
  recent: [
    {
      id: 'r1',
      title: 'Séance musculation du soir',
      meta: 'Hier · 52 min',
      imageSrc: hero03,
    },
    {
      id: 'r2',
      title: 'Push A',
      meta: 'Lun. · 41 min',
      imageSrc: hero01,
    },
    {
      id: 'r3',
      title: 'Legs',
      meta: 'Sam. · 58 min',
      imageSrc: hero07,
    },
  ],
  week: {
    count: 3,
    totalsLabel: '146 min · 52 séries',
    streakDays: 4,
    bars: [
      {
        id: 'mon',
        dayName: 'lundi',
        dayLetter: 'L',
        status: 'done',
        heightRatio: 0.8,
        splitLabel: 'UPPER',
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
        status: 'done',
        heightRatio: 1,
        splitLabel: 'LOWER',
      },
      {
        id: 'thu',
        dayName: 'jeudi',
        dayLetter: 'J',
        status: 'today',
        heightRatio: 0.6,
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
    valueLabel: '1,5 L / 2 L',
    fillRatio: 0.75,
    goalReached: false,
  },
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
    imageSrc: hero05,
  },
  program: {
    title: 'PROGRAMME',
    percentLabel: '66 %',
    progress: 0.66,
    subline: '2 / 3 routines',
  },
}

export const homeScreenWaterGoal: HomeScreenData = {
  ...homeScreenActive,
  water: {
    valueLabel: '2 L / 2 L',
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
    imageSrc: hero05,
  },
}

export const homeScreenRepos: HomeScreenData = {
  firstName: 'Evan',
  avatarSrc: null,
  subtitle: 'Il est tard : repos.',
  hero: {
    kind: 'repos',
    title: 'REPOS',
    subline: 'Pas de séance prévue',
  },
  preview: {
    title: 'MON PROGRAMME',
    meta: '2/3 routines prêtes',
  },
  recentCount: 2,
  recent: [
    {
      id: 'r1',
      title: 'Séance musculation du soir',
      meta: 'Hier · 52 min',
      imageSrc: hero03,
    },
    {
      id: 'r2',
      title: 'Push A',
      meta: 'Lun. · 41 min',
      imageSrc: hero01,
    },
  ],
  week: {
    count: 0,
    totalsLabel: '',
    streakDays: 0,
    bars: emptyWeekBars,
  },
  water: {
    valueLabel: '0 L / 2 L',
    fillRatio: 0,
    goalReached: false,
  },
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
    percentLabel: '33 %',
    progress: 0.33,
    subline: '1 / 3 routines',
  },
}
