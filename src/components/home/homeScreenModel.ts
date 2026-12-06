import type { TrainingState, WorkoutNote } from '../../types/training'
import {
  deriveGalleryHeroCards,
  deriveGalleryRecent,
  formatGalleryRecentMeta,
} from '../../utils/accueilGallery'
import {
  deriveNextSessionTile,
  deriveProgramTileModel,
  deriveSetsTileModel,
  deriveWeekSessionBars,
} from '../../utils/accueilWidgetTiles'
import { todayKey } from '../../utils/calories'
import { getHomeGreetingSubtitle } from '../../utils/homeGreeting'
import { MAX_RESOLVED_DURATION_MIN } from '../../utils/sessionClock'
import { getTodayWorkout } from '../../utils/todayWorkout'
import { dedupeWorkoutNotes } from '../../utils/workoutHistory'
import { formatWaterMl } from '../../utils/waterGoal'
import type {
  HomeHero,
  HomeNextSession,
  HomePreview,
  HomeRecentItem,
  HomeScreenData,
  HomeSeries,
  HomeWater,
  HomeWeek,
  HomeWeekBar,
} from './homeScreen.mock'
import {
  homeSleepEmpty,
  homeWeightEmpty,
} from './homeScreen.mock'

const DAY_NAMES = [
  'dimanche',
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
] as const

function dateFromKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1, 12, 0, 0, 0)
}

function notesForDay(notes: WorkoutNote[], dateKey: string): WorkoutNote[] {
  return notes.filter((n) => n.dateKey === dateKey)
}

function countSetsInNote(note: WorkoutNote): number {
  let n = 0
  for (const ex of note.exercises ?? []) {
    n += ex.sets?.length ?? 0
  }
  return n
}

function dayVolume(notes: WorkoutNote[]): number {
  let minutes = 0
  for (const note of notes) {
    if (
      note.durationMin != null &&
      note.durationMin > 0 &&
      note.durationMin <= MAX_RESOLVED_DURATION_MIN
    ) {
      minutes += note.durationMin
    }
  }
  if (minutes > 0) return minutes
  return notes.reduce((sum, note) => sum + countSetsInNote(note), 0)
}

function splitFromTitle(title: string | null | undefined): 'UPPER' | 'LOWER' | null {
  if (!title) return null
  const lower = title.toLowerCase()
  if (lower.includes('upper')) return 'UPPER'
  if (lower.includes('lower')) return 'LOWER'
  return null
}

function parseHourFromTime(time: string | null | undefined): number | null {
  if (!time) return null
  const match = time.trim().match(/^(\d{1,2}):(\d{2})/)
  if (!match) return null
  const hour = Number(match[1])
  return Number.isFinite(hour) ? hour : null
}

function daysBetweenKeys(fromKey: string, toKey: string): number {
  const from = dateFromKey(fromKey)
  const to = dateFromKey(toKey)
  return Math.round((to.getTime() - from.getTime()) / 86_400_000)
}

function buildHeroAndPreview(
  state: TrainingState,
  now: Date,
): {
  hero: HomeHero
  preview: HomePreview
  heroRoutineId: string | null
  heroCanStart: boolean
} {
  const cards = deriveGalleryHeroCards(state, now)
  const session = cards.find((c) => c.id === 'session')
  const program = cards.find((c) => c.id === 'program')

  const preview: HomePreview = {
    title: 'MON PROGRAMME',
    meta: program?.secondary ?? '',
  }

  if (session?.cta === 'start') {
    const secondary = session.secondary
    const sep = secondary.indexOf(' · ')
    const titlePart = sep >= 0 ? secondary.slice(0, sep) : secondary
    const metaPart = sep >= 0 ? secondary.slice(sep + 3) : ''
    const badge =
      session.progressPercent > 0
        ? `${session.progressPercent} %`
        : "AUJOURD'HUI"
    return {
      hero: {
        kind: 'active',
        badge,
        title: titlePart.toUpperCase(),
        meta: metaPart,
        ctaLabel: 'LANCER',
      },
      preview,
      heroRoutineId: session.routineId,
      heroCanStart: Boolean(session.routineId),
    }
  }

  return {
    hero: {
      kind: 'repos',
      title: 'REPOS',
      subline: session?.secondary ?? 'Pas de séance prévue',
    },
    preview,
    heroRoutineId: session?.routineId ?? null,
    heroCanStart: false,
  }
}

function buildWeek(state: TrainingState, now: Date): HomeWeek {
  const barsSource = deriveWeekSessionBars(state, now)
  const notes = dedupeWorkoutNotes(state.workoutNotes ?? [])
  const todayPlan = getTodayWorkout(state, now)

  const volumes = barsSource.map((bar) => dayVolume(notesForDay(notes, bar.dateKey)))
  const maxVolume = Math.max(0, ...volumes)

  let totalMinutes = 0
  let totalSets = 0
  for (const bar of barsSource) {
    const dayNotes = notesForDay(notes, bar.dateKey)
    for (const note of dayNotes) {
      if (
        note.durationMin != null &&
        note.durationMin > 0 &&
        note.durationMin <= MAX_RESOLVED_DURATION_MIN
      ) {
        totalMinutes += note.durationMin
      }
      totalSets += countSetsInNote(note)
    }
  }

  const bars: HomeWeekBar[] = barsSource.map((bar, index) => {
    const dayNotes = notesForDay(notes, bar.dateKey)
    const volume = volumes[index] ?? 0
    const heightRatio = maxVolume > 0 && volume > 0 ? volume / maxVolume : 0
    const status: HomeWeekBar['status'] = bar.isToday
      ? 'today'
      : bar.count > 0
        ? 'done'
        : 'empty'

    let splitLabel: HomeWeekBar['splitLabel'] = null
    if (dayNotes.length > 0) {
      splitLabel = splitFromTitle(dayNotes[0]?.title)
    } else if (bar.isToday && todayPlan) {
      splitLabel = splitFromTitle(todayPlan.title)
    }

    const dayDate = dateFromKey(bar.dateKey)
    return {
      id: bar.dateKey,
      dayName: DAY_NAMES[dayDate.getDay()] ?? 'jour',
      dayLetter: bar.shortLabel,
      status,
      heightRatio,
      splitLabel,
    }
  })

  const count = barsSource.reduce((sum, bar) => sum + bar.count, 0)
  const parts: string[] = []
  if (totalMinutes > 0) parts.push(`${totalMinutes} min`)
  if (totalSets > 0) parts.push(`${totalSets} séries`)

  const setsLabel = totalSets > 0 ? String(totalSets) : null

  return {
    count,
    plannedCount: null,
    totalsLabel: parts.join(' · '),
    streakDays: computeTrainingStreakDays(state, now),
    bars,
    activeTimeLabel: null,
    setsLabel,
    volumeLabel: null,
  }
}

function buildWater(waterMl: number, waterGoalMl: number | null): HomeWater {
  if (waterGoalMl == null || waterGoalMl <= 0) {
    return {
      valueLabel: '—',
      amountLabel: '—',
      goalLabel: null,
      fillRatio: 0,
      goalReached: false,
    }
  }
  const valuePart = formatWaterMl(waterMl)
  const goalPart = formatWaterMl(waterGoalMl)
  const amountLabel = valuePart.replace(/\s*(L|ml)$/i, '')
  const goalLabel = goalPart
  return {
    valueLabel: `${valuePart} / ${goalPart}`,
    amountLabel,
    goalLabel,
    fillRatio: Math.min(1, waterMl / waterGoalMl),
    goalReached: waterMl >= waterGoalMl,
  }
}

function programFraction(done: number, planned: number): {
  fractionLabel: string
  fractionSublabel: string
} {
  if (planned <= 0) {
    return { fractionLabel: '—', fractionSublabel: 'ROUTINES' }
  }
  return {
    fractionLabel: `${done}/${planned}`,
    fractionSublabel: 'ROUTINES',
  }
}

function initialsFromName(firstName: string): string {
  const parts = firstName.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]!.charAt(0)}${parts[1]!.charAt(0)}`.toUpperCase()
  }
  return firstName.trim().slice(0, 2).toUpperCase() || '?'
}

function buildSeries(state: TrainingState, now: Date): HomeSeries {
  const model = deriveSetsTileModel(state, now)
  if (model.doneSets === 0 && !model.showRing) {
    return { kind: 'empty', subline: 'Rien de prévu' }
  }
  return {
    kind: 'active',
    valueLabel: String(model.doneSets),
    progress: model.showRing ? model.progress : 1,
    subline: model.plannedSets
      ? `${model.doneSets} / ${model.plannedSets} séries`
      : `${model.doneSets} séries`,
  }
}

function buildNextSession(
  state: TrainingState,
  now: Date,
  nextPhoto: string,
): { nextSession: HomeNextSession; nextRoutineId: string | null } {
  const next = deriveNextSessionTile(state, now)
  if (next.routineId == null && !next.canStart) {
    return {
      nextSession: { kind: 'none', title: 'Aucune séance prévue' },
      nextRoutineId: null,
    }
  }

  const today = todayKey(now)
  const isToday = next.dateKey === today
  let countdownLabel: string
  if (isToday) {
    const planned =
      parseHourFromTime(getTodayWorkout(state, now)?.time) ??
      parseHourFromTime(next.subtitle.match(/(\d{1,2}:\d{2})/)?.[1])
    countdownLabel =
      planned != null && planned >= 17 ? 'CE SOIR' : "AUJOURD'HUI"
  } else if (next.dateKey) {
    const n = Math.max(1, daysBetweenKeys(today, next.dateKey))
    countdownLabel = `DANS ${n} J`
  } else {
    countdownLabel = "AUJOURD'HUI"
  }

  return {
    nextSession: {
      kind: 'planned',
      title: next.title.toUpperCase(),
      countdownLabel,
      meta: next.subtitle,
      isToday,
      imageSrc: nextPhoto,
    },
    nextRoutineId: next.routineId,
  }
}

/**
 * Jours d'entraînement consécutifs (notes validées uniquement).
 * Ne compte jamais les jours d'ouverture d'app ni une série profil.
 */
export function computeTrainingStreakDays(state: TrainingState, now: Date): number {
  const days = new Set(
    dedupeWorkoutNotes(state.workoutNotes ?? [])
      .map((note) => note.dateKey)
      .filter((key): key is string => Boolean(key)),
  )
  const today = todayKey(now)
  const yesterday = todayKey(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1),
  )

  let cursor: string
  if (days.has(today)) cursor = today
  else if (days.has(yesterday)) cursor = yesterday
  else return 0

  let count = 0
  while (days.has(cursor)) {
    count += 1
    const prev = dateFromKey(cursor)
    prev.setDate(prev.getDate() - 1)
    cursor = todayKey(prev)
  }
  return count
}

export function buildHomeScreenData(input: {
  state: TrainingState
  now: Date
  firstName: string
  avatarSrc: string | null
  waterMl: number
  waterGoalMl: number | null
  recentPhotos: string[]
  nextPhoto: string
  heroPhoto: string
}): {
  data: HomeScreenData
  heroRoutineId: string | null
  heroCanStart: boolean
  nextRoutineId: string | null
} {
  const {
    state,
    now,
    avatarSrc,
    waterMl,
    waterGoalMl,
    recentPhotos,
    nextPhoto,
    heroPhoto,
  } = input
  const firstName = input.firstName.trim() || 'Champion'
  const { hero, preview, heroRoutineId, heroCanStart } = buildHeroAndPreview(
    state,
    now,
  )

  const recentItems = deriveGalleryRecent(state, now, recentPhotos.length)
  const recent: HomeRecentItem[] = []
  const usedPhotos = new Set<string>()
  for (let i = 0; i < recentItems.length; i += 1) {
    const item = recentItems[i]
    const imageSrc = recentPhotos[i]
    if (!item || !imageSrc || usedPhotos.has(imageSrc)) continue
    usedPhotos.add(imageSrc)
    recent.push({
      id: item.id,
      title: item.title,
      meta: formatGalleryRecentMeta(item),
      imageSrc,
    })
  }

  const programModel = deriveProgramTileModel(state, now)
  const { nextSession, nextRoutineId } = buildNextSession(state, now, nextPhoto)
  const fraction = programFraction(
    programModel.doneSessions,
    programModel.plannedSessions,
  )
  const week = buildWeek(state, now)
  week.plannedCount =
    programModel.plannedSessions > 0 ? programModel.plannedSessions : null

  const previewFromNext =
    nextSession.kind === 'planned'
      ? {
          title: nextSession.title,
          meta: nextSession.countdownLabel,
        }
      : preview

  return {
    data: {
      firstName,
      avatarSrc,
      avatarInitials: initialsFromName(firstName),
      subtitle: getHomeGreetingSubtitle(now),
      hero,
      heroImageSrc: heroPhoto,
      preview: previewFromNext,
      previewImageSrc: nextPhoto,
      recentCount: deriveGalleryRecent(state, now, 50).length,
      recent,
      week,
      water: buildWater(waterMl, waterGoalMl),
      sleep: homeSleepEmpty,
      weight: homeWeightEmpty,
      series: buildSeries(state, now),
      nextSession,
      program: {
        title: 'PROGRAMME',
        percentLabel: `${programModel.percent} %`,
        progress: programModel.percent / 100,
        subline: programModel.label,
        fractionLabel: fraction.fractionLabel,
        fractionSublabel: fraction.fractionSublabel,
      },
    },
    heroRoutineId,
    heroCanStart,
    nextRoutineId,
  }
}
