import benchThumb from '../../assets/photos/train/photo-bench-thumb.jpg'
import creneauThumb from '../../assets/photos/train/photo-creneau-thumb.jpg'

export type HomeHero = {
  kind: 'active'
  badge: string
  title: string
  meta: string
  ctaLabel: string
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
  label: string
  status: 'today' | 'done' | 'empty'
}

export type HomeWater = {
  valueLabel: string
  glassesFilled: number
  glassesTotal: number
}

export type HomeSeries = {
  kind: 'active'
  valueLabel: string
  progress: number
  subline: string
}

export type HomeNextSession = {
  kind: 'planned'
  title: string
  dateLabel: string
}

export type HomeProgram = {
  title: string
  percentLabel: string
  progress: number
  subline: string
}

export type HomeScreenData = {
  firstName: string
  avatarSrc: string | null
  subtitle: string
  hero: HomeHero
  preview: HomePreview
  recentCount: number
  recent: HomeRecentItem[]
  weekCount: number
  weekBars: HomeWeekBar[]
  water: HomeWater
  series: HomeSeries
  nextSession: HomeNextSession
  program: HomeProgram
}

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
      imageSrc: benchThumb,
    },
    {
      id: 'r2',
      title: 'Push A',
      meta: 'Lun. · 41 min',
      imageSrc: creneauThumb,
    },
    {
      id: 'r3',
      title: 'Legs',
      meta: 'Sam. · 58 min',
      imageSrc: benchThumb,
    },
    {
      id: 'r4',
      title: 'Pull B',
      meta: 'Ven. · 47 min',
      imageSrc: creneauThumb,
    },
  ],
  weekCount: 3,
  weekBars: [
    { id: 'mon', label: 'L', status: 'done' },
    { id: 'tue', label: 'M', status: 'empty' },
    { id: 'wed', label: 'M', status: 'done' },
    { id: 'thu', label: 'J', status: 'today' },
    { id: 'fri', label: 'V', status: 'empty' },
    { id: 'sat', label: 'S', status: 'empty' },
    { id: 'sun', label: 'D', status: 'empty' },
  ],
  water: {
    valueLabel: '1,5 L / 2 L',
    glassesFilled: 6,
    glassesTotal: 8,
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
    dateLabel: 'ven. 4 · 18:00',
  },
  program: {
    title: 'PROGRAMME',
    percentLabel: '66 %',
    progress: 0.66,
    subline: '2 / 3 routines',
  },
}
