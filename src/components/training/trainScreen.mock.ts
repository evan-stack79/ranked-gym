export type TrainDay = {
  id: string
  label: string
  dayNumber: number
  done: boolean
  active: boolean
}

export type TrainStat = {
  id: string
  label: string
  value: string
}

export type TrainSessionStatus = 'validee' | 'ratee' | 'a-venir'

export type TrainSession = {
  id: string
  status: TrainSessionStatus
  headerLabel: string
  exercisesDone?: string
  seriesDone?: string
  upcomingCopy?: string
}

export const trainScreenDays: TrainDay[] = [
  { id: 'lun-23', label: 'LUN', dayNumber: 23, done: true, active: false },
  { id: 'mar-24', label: 'MAR', dayNumber: 24, done: false, active: false },
  { id: 'mer-25', label: 'MER', dayNumber: 25, done: true, active: false },
  { id: 'jeu-26', label: 'JEU', dayNumber: 26, done: false, active: true },
  { id: 'ven-27', label: 'VEN', dayNumber: 27, done: false, active: false },
  { id: 'sam-28', label: 'SAM', dayNumber: 28, done: false, active: false },
  { id: 'dim-29', label: 'DIM', dayNumber: 29, done: false, active: false },
]

export const trainScreenStats: TrainStat[] = [
  { id: 'seances', label: 'SÉANCES', value: '03' },
  { id: 'series', label: 'SÉRIES', value: '42' },
  { id: 'minutes', label: 'MINUTES', value: '165' },
]

export const trainScreenSessions: TrainSession[] = [
  {
    id: 'upper-lun-23',
    status: 'validee',
    headerLabel: 'LUN. 23 · UPPER',
    exercisesDone: '06',
    seriesDone: '18',
  },
  {
    id: 'lower-mer-25',
    status: 'ratee',
    headerLabel: 'MER. 25 · LOWER',
    exercisesDone: '02',
    seriesDone: '05',
  },
  {
    id: 'upper-jeu-26',
    status: 'a-venir',
    headerLabel: 'JEU. 26 · UPPER',
    upcomingCopy: 'Ce soir, 45 min. On y va.',
  },
]

export const trainScreenHero = {
  watermark: 'UPPER',
  titleDay: 'JEUDI 26',
  titleFocus: 'UPPER',
  duration: '45 min',
  exerciseCount: '6 exos',
} as const
