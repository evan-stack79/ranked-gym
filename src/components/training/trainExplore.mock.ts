import type { WorkoutNote } from '../../types/training'
import { nowInParis } from '../../utils/parisTime'
import { getLocalWeekBounds } from '../../utils/weekBounds'
import { dedupeWorkoutNotes, noteDurationMin, noteVolumeKg } from '../../utils/workoutHistory'
import { sportLabelForNote } from '../../utils/trainHub'

import muscu from '../../assets/photos/train/explore/muscu.jpg'
import course from '../../assets/photos/train/explore/course.jpg'
import boxe from '../../assets/photos/train/explore/boxe.jpg'
import velo from '../../assets/photos/train/explore/velo.jpg'
import seancePush from '../../assets/photos/train/explore/seance-push.jpg'
import seanceFractionne from '../../assets/photos/train/explore/seance-fractionne.jpg'
import programmeForce from '../../assets/photos/train/explore/programme-force.jpg'
import seanceHautDuCorps from '../../assets/photos/train/explore/seance-haut-du-corps.jpg'
import boxeRing from '../../assets/photos/train/explore/boxe-ring.jpg'
import mobiliteSol from '../../assets/photos/train/explore/mobilite-sol.jpg'
import poidsDuCorpsSol from '../../assets/photos/train/explore/poids-du-corps-sol.jpg'
import courseSilhouette from '../../assets/photos/train/explore/course-silhouette.jpg'

export const TRAIN_EXPLORE_PILLS = [
  'POUR TOI',
  'EXPLORER',
  'PROGRAMMES',
  'MES SÉANCES',
] as const

export type TrainExplorePill = (typeof TRAIN_EXPLORE_PILLS)[number]

export type ExploreSportId =
  | 'muscu'
  | 'course'
  | 'poids-du-corps'
  | 'boxe'
  | 'velo'
  | 'mobilite'

export type ExploreSportCard = {
  id: ExploreSportId
  label: string
  photo: string
  objectPosition: string
  sportId: string
  mirror?: boolean
}

export type ExploreRankCard = {
  id: string
  title: string
  meta: string
  photo: string
  objectPosition: string
  sportId: string
}

export type ExploreProgrammeTint = 'red' | 'card' | 'black'

export type ExploreProgrammeWeek = {
  id: string
  title: string
  meta: string
  photo: string
  objectPosition: string
}

export type ExploreProgramme = {
  id: string
  titleLines: [string, string]
  subtitle: string
  sessionsLabel: string
  sessionsCount: number
  tint: ExploreProgrammeTint
  photo: string
  objectPosition: string
  detailObjectPosition?: string
  mirror?: boolean
  inProgress?: { label: string; progress: number }
  updatedLabel?: string
  description: string
  weeks: ExploreProgrammeWeek[]
}

export type ExploreHistorySport =
  | 'Muscu'
  | 'Course'
  | 'Boxe'
  | 'Mobilité'
  | 'Vélo'
  | 'Poids du corps'

export type ExploreHistoryCard = {
  id: string
  metric: string
  meta: string
  sport: ExploreHistorySport
}

export type ExploreHistoryGroup = {
  id: string
  title: string
  cards: ExploreHistoryCard[]
}

export const explorePhotos = {
  muscu,
  course,
  boxe,
  velo,
  seancePush,
  seanceFractionne,
  programmeForce,
  seanceHautDuCorps,
  boxeRing,
  mobiliteSol,
  poidsDuCorpsSol,
  courseSilhouette,
} as const

export const pourToiHero = {
  photo: seanceHautDuCorps,
  objectPosition: '50% 30%',
  titleLines: ['PRÊT POUR', 'TON PUSH ?'] as const,
  meta: '35 min · Muscu',
}

export const pourToiRankCards: ExploreRankCard[] = [
  {
    id: 'fractionne',
    title: 'FRACTIONNÉ',
    meta: '28 min · Course',
    photo: seanceFractionne,
    objectPosition: '50% 62%',
    sportId: 'course-a-pied',
  },
  {
    id: 'haut-du-corps',
    title: 'HAUT DU CORPS',
    meta: '40 min · Muscu',
    photo: seancePush,
    objectPosition: '50% 40%',
    sportId: 'musculation',
  },
  {
    id: 'cardio-boxe',
    title: 'CARDIO BOXE',
    meta: '30 min · Boxe',
    photo: boxe,
    objectPosition: '50% 55%',
    sportId: 'boxe',
  },
]

export const explorerFeatured = {
  photo: boxe,
  objectPosition: '50% 40%',
  badge: 'NOUVEAU',
  blurbLines: ['Intensité haute, sans matériel.', '30 minutes à fond.'] as const,
  titleLines: ['CARDIO', 'BOXE'] as const,
  sportId: 'boxe',
}

export const explorerSports: ExploreSportCard[] = [
  { id: 'muscu', label: 'MUSCU', photo: muscu, objectPosition: '50% 38%', sportId: 'musculation' },
  { id: 'course', label: 'COURSE', photo: course, objectPosition: '22% 40%', sportId: 'course-a-pied' },
  {
    id: 'poids-du-corps',
    label: 'POIDS DU CORPS',
    photo: poidsDuCorpsSol,
    objectPosition: '50% 60%',
    sportId: 'calisthenics',
  },
  { id: 'boxe', label: 'BOXE', photo: boxeRing, objectPosition: '50% 32%', sportId: 'boxe' },
  { id: 'velo', label: 'VÉLO', photo: velo, objectPosition: '72% 40%', sportId: 'velo' },
  { id: 'mobilite', label: 'MOBILITÉ', photo: mobiliteSol, objectPosition: '50% 45%', sportId: 'stretching' },
]

export const exploreProgrammes: ExploreProgramme[] = [
  {
    id: 'force-4w',
    titleLines: ['4 SEMAINES', 'DE FORCE'],
    subtitle: 'Muscu · Intermédiaire',
    sessionsLabel: '12 SÉANCES',
    sessionsCount: 12,
    tint: 'red',
    photo: programmeForce,
    objectPosition: '60% 40%',
    description:
      'Force maximale et hypertrophie sur 4 semaines. Charges progressives, technique propre.',
    weeks: [
      {
        id: 'f-w1',
        title: 'SEMAINE 1',
        meta: 'Volume · 45 min',
        photo: seancePush,
        objectPosition: '50% 40%',
      },
      {
        id: 'f-w2',
        title: 'SEMAINE 2',
        meta: 'Intensité · 50 min',
        photo: programmeForce,
        objectPosition: '60% 40%',
      },
      {
        id: 'f-w3',
        title: 'SEMAINE 3',
        meta: 'Pic · 55 min',
        photo: seanceHautDuCorps,
        objectPosition: '50% 30%',
      },
    ],
  },
  {
    id: '5k-6w',
    titleLines: ['5 KM EN', '6 SEMAINES'],
    subtitle: 'Course · Débutant',
    sessionsLabel: '18 SÉANCES',
    sessionsCount: 18,
    tint: 'card',
    photo: course,
    objectPosition: '40% 40%',
    detailObjectPosition: '30% 40%',
    mirror: true,
    updatedLabel: '18 SÉANCES · MIS À JOUR 28 NOV.',
    description:
      'Passe de la marche au 5 km sans te blesser. Trois sorties par semaine, progression douce.',
    weeks: [
      {
        id: 'r-w1',
        title: 'SEMAINE 1',
        meta: 'Reprise · 25 min',
        photo: course,
        objectPosition: '22% 40%',
      },
      {
        id: 'r-w2',
        title: 'SEMAINE 2',
        meta: 'Endurance · 28 min',
        photo: seanceFractionne,
        objectPosition: '50% 62%',
      },
      {
        id: 'r-w3',
        title: 'SEMAINE 3',
        meta: 'Intervalles · 30 min',
        photo: courseSilhouette,
        objectPosition: '50% 62%',
      },
    ],
  },
  {
    id: 'boxe-fond',
    titleLines: ['FONDAMENTAUX', 'BOXE'],
    subtitle: 'Boxe · Tous niveaux',
    sessionsLabel: '9 SÉANCES',
    sessionsCount: 9,
    tint: 'black',
    photo: boxeRing,
    objectPosition: '50% 35%',
    mirror: true,
    description:
      'Garde, déplacements et enchaînements. Travail technique + cardio, sans sparring obligatoire.',
    weeks: [
      {
        id: 'b-w1',
        title: 'SEMAINE 1',
        meta: 'Garde · 30 min',
        photo: boxe,
        objectPosition: '50% 40%',
      },
      {
        id: 'b-w2',
        title: 'SEMAINE 2',
        meta: 'Jab · 32 min',
        photo: boxeRing,
        objectPosition: '50% 32%',
      },
      {
        id: 'b-w3',
        title: 'SEMAINE 3',
        meta: 'Cardio · 35 min',
        photo: boxe,
        objectPosition: '50% 55%',
      },
    ],
  },
  {
    id: 'mobilite-14',
    titleLines: ['MOBILITÉ', '14 JOURS'],
    subtitle: 'Mobilité · Tous niveaux',
    sessionsLabel: '14 SÉANCES',
    sessionsCount: 14,
    tint: 'card',
    photo: mobiliteSol,
    objectPosition: '50% 62%',
    mirror: true,
    description:
      'Deux semaines pour ouvrir hanches, épaules et rachis. Sessions courtes, tous les jours.',
    weeks: [
      {
        id: 'm-w1',
        title: 'SEMAINE 1',
        meta: 'Hanches · 20 min',
        photo: mobiliteSol,
        objectPosition: '50% 45%',
      },
      {
        id: 'm-w2',
        title: 'SEMAINE 2',
        meta: 'Épaules · 22 min',
        photo: poidsDuCorpsSol,
        objectPosition: '50% 60%',
      },
      {
        id: 'm-w3',
        title: 'JOUR 14',
        meta: 'Full body · 25 min',
        photo: mobiliteSol,
        objectPosition: '50% 62%',
      },
    ],
  },
]

export const mesSeancesMockGroups: ExploreHistoryGroup[] = [
  {
    id: 'cette-semaine',
    title: 'CETTE SEMAINE',
    cards: [
      { id: 'ms-1', metric: '6 480 KG', meta: 'Jeu. 3 déc. · Muscu', sport: 'Muscu' },
      { id: 'ms-2', metric: '5,2 KM', meta: 'Mar. 1 déc. · Course', sport: 'Course' },
      { id: 'ms-3', metric: '310 KCAL', meta: 'Lun. 30 nov. · Boxe', sport: 'Boxe' },
    ],
  },
  {
    id: 'semaine-derniere',
    title: 'SEMAINE DERNIÈRE',
    cards: [
      { id: 'ms-4', metric: '0:20', meta: 'Sam. 28 nov. · Mobilité', sport: 'Mobilité' },
      { id: 'ms-5', metric: '9 120 KG', meta: 'Jeu. 26 nov. · Muscu', sport: 'Muscu' },
      { id: 'ms-6', metric: '8,4 KM', meta: 'Lun. 23 nov. · Course', sport: 'Course' },
    ],
  },
  {
    id: 'plus-ancien',
    title: 'PLUS ANCIEN',
    cards: [
      { id: 'ms-7', metric: '22,1 KM', meta: 'Ven. 13 nov. · Vélo', sport: 'Vélo' },
      {
        id: 'ms-8',
        metric: '0:42',
        meta: 'Mer. 11 nov. · Poids du corps',
        sport: 'Poids du corps',
      },
    ],
  },
]

function formatMetricFromNote(note: WorkoutNote): string {
  const distance =
    note.details?.kind === 'endurance' && Number.isFinite(note.details.distanceKm)
      ? note.details.distanceKm
      : null
  if (distance != null && distance > 0) {
    return `${distance.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} KM`
  }
  const volume = noteVolumeKg(note)
  if (volume > 0) {
    return `${Math.round(volume).toLocaleString('fr-FR')} KG`
  }
  const mins = noteDurationMin(note)
  const m = Math.max(0, Math.floor(mins))
  const h = Math.floor(m / 60)
  const rem = m % 60
  return `${h}:${String(rem).padStart(2, '0')}`
}

function historySportFromNote(note: WorkoutNote): ExploreHistorySport {
  const id = (note.sportId ?? '').toLowerCase()
  if (id.includes('course') || id.includes('run') || note.details?.kind === 'endurance') {
    return 'Course'
  }
  if (id.includes('boxe') || id.includes('box')) return 'Boxe'
  if (id.includes('velo') || id.includes('cycl')) return 'Vélo'
  if (id.includes('mobil')) return 'Mobilité'
  if (id.includes('poids') || id.includes('bodyweight') || id.includes('calisthen')) {
    return 'Poids du corps'
  }
  if (id.includes('muscu') || id.includes('force') || note.sessionKind === 'strength') {
    return 'Muscu'
  }
  const label = sportLabelForNote(note).toLowerCase()
  if (label.includes('course') || label.includes('endurance')) return 'Course'
  if (label.includes('boxe')) return 'Boxe'
  if (label.includes('vélo') || label.includes('velo')) return 'Vélo'
  if (label.includes('mobil')) return 'Mobilité'
  if (label.includes('poids')) return 'Poids du corps'
  return 'Muscu'
}

function shortSportLabel(sport: ExploreHistorySport): string {
  return sport
}

function formatNoteMeta(note: WorkoutNote, sport: ExploreHistorySport): string {
  const [y, m, d] = note.dateKey.split('-').map(Number)
  const date = new Date(y, (m ?? 1) - 1, d ?? 1, 12, 0, 0, 0)
  const weekday = date.toLocaleDateString('fr-FR', { weekday: 'short' })
  const day = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
  const wd = weekday.replace(/\.$/, '')
  const capped = wd.charAt(0).toUpperCase() + wd.slice(1)
  return `${capped}. ${day} · ${shortSportLabel(sport)}`
}

function dateKeyToMs(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1, 12, 0, 0, 0).getTime()
}

/** Groupes MES SÉANCES : notes réelles si présentes, sinon mock. */
export function buildMesSeancesGroups(
  notes: WorkoutNote[] | undefined,
  now = new Date(),
): ExploreHistoryGroup[] {
  if (!notes?.length) return mesSeancesMockGroups

  const clean = dedupeWorkoutNotes(notes)
  if (!clean.length) return mesSeancesMockGroups

  const parisNow = nowInParis(now)
  const thisWeek = getLocalWeekBounds(parisNow)
  const lastWeekStart = new Date(thisWeek.start)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)
  const lastWeekEnd = new Date(thisWeek.start)
  lastWeekEnd.setMilliseconds(-1)

  const buckets: Record<'cette-semaine' | 'semaine-derniere' | 'plus-ancien', ExploreHistoryCard[]> =
    {
      'cette-semaine': [],
      'semaine-derniere': [],
      'plus-ancien': [],
    }

  for (const note of clean) {
    const ms = dateKeyToMs(note.dateKey)
    const sport = historySportFromNote(note)
    const card: ExploreHistoryCard = {
      id: note.id,
      metric: formatMetricFromNote(note),
      meta: formatNoteMeta(note, sport),
      sport,
    }
    if (ms >= thisWeek.start.getTime() && ms <= thisWeek.end.getTime()) {
      buckets['cette-semaine'].push(card)
    } else if (ms >= lastWeekStart.getTime() && ms <= lastWeekEnd.getTime()) {
      buckets['semaine-derniere'].push(card)
    } else {
      buckets['plus-ancien'].push(card)
    }
  }

  const groups: ExploreHistoryGroup[] = []
  if (buckets['cette-semaine'].length) {
    groups.push({
      id: 'cette-semaine',
      title: 'CETTE SEMAINE',
      cards: buckets['cette-semaine'],
    })
  }
  if (buckets['semaine-derniere'].length) {
    groups.push({
      id: 'semaine-derniere',
      title: 'SEMAINE DERNIÈRE',
      cards: buckets['semaine-derniere'],
    })
  }
  if (buckets['plus-ancien'].length) {
    groups.push({
      id: 'plus-ancien',
      title: 'PLUS ANCIEN',
      cards: buckets['plus-ancien'],
    })
  }
  return groups.length ? groups : mesSeancesMockGroups
}

export function findExploreProgramme(id: string): ExploreProgramme | undefined {
  return exploreProgrammes.find((p) => p.id === id)
}
