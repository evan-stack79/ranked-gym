import type { TrainingState, WorkoutNote, Weekday } from '../../types/training'
import { todayKey } from '../../utils/calories'
import { getTodayWorkout } from '../../utils/todayWorkout'
import {
  deriveTodayHubCard,
  deriveWeekStrip,
  deriveWeeklySummary,
  hubActiveMinutes,
  resolveSessionKind,
  type TodayHubCard,
  type WeekDayCell,
  type WeeklySummary,
} from '../../utils/trainHub'
import { dedupeWorkoutNotes } from '../../utils/workoutHistory'
import { nowInParis } from '../../utils/parisTime'
import type {
  TrainDay,
  TrainGauge,
  TrainHero,
  TrainSession,
  TrainStat,
} from './trainScreen.mock'

const DAY_SHORT = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'] as const
const DAY_LONG = [
  'DIMANCHE',
  'LUNDI',
  'MARDI',
  'MERCREDI',
  'JEUDI',
  'VENDREDI',
  'SAMEDI',
] as const

function pad2(n: number): string {
  return String(Math.max(0, Math.round(n))).padStart(2, '0')
}

function dateFromKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1, 12, 0, 0, 0)
}

function longDayLabel(date: Date): string {
  return DAY_LONG[date.getDay() as Weekday] ?? 'JOUR'
}

function focusFromTitle(title: string | null | undefined): string {
  const t = title?.trim()
  if (!t) return 'REPOS'
  return t.toUpperCase()
}

function countWeekSets(notes: WorkoutNote[]): number {
  let sets = 0
  for (const note of notes) {
    if (resolveSessionKind(note) !== 'strength') continue
    for (const ex of note.exercises ?? []) {
      sets += ex.sets?.length ?? 0
    }
  }
  return sets
}

function noteExoSeries(note: WorkoutNote): { exercises: number; series: number } {
  const exercises = (note.exercises ?? []).filter((e) => (e.sets?.length ?? 0) > 0).length
  const series = (note.exercises ?? []).reduce((acc, e) => acc + (e.sets?.length ?? 0), 0)
  return { exercises, series }
}

function headerLabel(date: Date, focus: string): string {
  const short = DAY_SHORT[date.getDay() as Weekday] ?? 'JOUR'
  return `${short}. ${date.getDate()} · ${focus}`
}

function plannedForDate(state: TrainingState, date: Date) {
  return getTodayWorkout(state, date)
}

function hubCardForDate(state: TrainingState, date: Date, todayKeyStr: string): TodayHubCard {
  const key = todayKey(date)
  if (key === todayKeyStr) return deriveTodayHubCard(state, date)
  const planned = plannedForDate(state, date)
  if (planned) {
    return {
      cta: 'open_train',
      title: planned.title,
      sportLabel: planned.sessionKind === 'strength' ? 'Musculation' : planned.title,
      summaryLine:
        planned.sessionKind === 'strength' && planned.exerciseCount > 0
          ? `${planned.exerciseCount} exercice${planned.exerciseCount > 1 ? 's' : ''}`
          : planned.time
            ? `Prévue à ${planned.time}`
            : null,
      routineId: planned.sessionKind === 'strength' ? planned.routineId : null,
      canLaunchRoutine: false,
      openTarget: 'activity',
      sportId: planned.sportId,
      sessionKind: planned.sessionKind,
    }
  }
  return {
    cta: 'choose_activity',
    title: 'Repos',
    sportLabel: 'Multisport',
    summaryLine: null,
    routineId: null,
    canLaunchRoutine: false,
    openTarget: 'activity',
    sportId: null,
    sessionKind: null,
  }
}

function buildHero(card: TodayHubCard, date: Date): TrainHero {
  const isRepos = card.cta === 'choose_activity' || !card.title.trim() || card.title === 'Aucune séance'
  const focus = isRepos ? 'REPOS' : focusFromTitle(card.title)
  const day = longDayLabel(date)
  const dayNum = date.getDate()
  let metaLine: string | null = null
  if (!isRepos) {
    if (card.summaryLine) {
      metaLine = card.summaryLine.toUpperCase().replace(/\s*·\s*/g, ' · ')
    } else if (card.sportLabel) {
      metaLine = card.sportLabel.toUpperCase()
    }
  }
  return {
    watermark: focus,
    titleDay: `${day} ${dayNum}`,
    titleFocus: focus,
    duration: metaLine?.includes('MIN') ? metaLine : card.summaryLine ?? '',
    exerciseCount: '',
    metaLine,
  }
}

function buildDays(weekStrip: WeekDayCell[], selectedDateKey: string): TrainDay[] {
  return weekStrip.map((cell) => ({
    id: cell.dateKey,
    label: DAY_SHORT[cell.weekday] ?? cell.shortLabel.toUpperCase(),
    dayNumber: cell.dayNumber,
    done: cell.hasSession,
    active: cell.dateKey === selectedDateKey,
  }))
}

function buildStats(summary: WeeklySummary, weekNotes: WorkoutNote[]): TrainStat[] {
  const sessions = summary.sessionCount
  const series = countWeekSets(weekNotes)
  const minutes = Math.round(
    weekNotes.reduce((acc, n) => acc + hubActiveMinutes(n), 0),
  )
  return [
    { id: 'seances', label: 'SÉANCES', value: pad2(sessions) },
    { id: 'series', label: 'SÉRIES', value: pad2(series) },
    { id: 'minutes', label: 'MINUTES', value: String(minutes) },
  ]
}

function buildGauges(
  weekStrip: WeekDayCell[],
  weekNotes: WorkoutNote[],
  now: Date,
  state: TrainingState,
): TrainGauge[] {
  const today = todayKey(now)
  const elapsedDays = weekStrip.filter((d) => d.dateKey <= today).length
  const doneDays = weekStrip.filter((d) => d.hasSession && d.dateKey <= today).length
  const regularity = elapsedDays > 0 ? doneDays / elapsedDays : 0

  let plannedCount = 0
  for (const cell of weekStrip) {
    if (plannedForDate(state, dateFromKey(cell.dateKey))) plannedCount += 1
  }
  const target = Math.max(plannedCount, 4)
  const volume = Math.min(1, weekNotes.length / target)

  return [
    {
      id: 'volume',
      label: 'Volume hebdo',
      valueLabel: `${Math.round(volume * 100)}%`,
      progress: volume,
    },
    {
      id: 'regularite',
      label: 'Régularité',
      valueLabel: `${Math.round(regularity * 100)}%`,
      progress: regularity,
    },
  ]
}

function buildSessions(
  state: TrainingState,
  weekStrip: WeekDayCell[],
  weekNotes: WorkoutNote[],
  todayKeyStr: string,
): TrainSession[] {
  const notesByDay = new Map<string, WorkoutNote>()
  for (const note of weekNotes) {
    if (!notesByDay.has(note.dateKey)) notesByDay.set(note.dateKey, note)
  }

  const sessions: TrainSession[] = []

  for (const cell of weekStrip) {
    const date = dateFromKey(cell.dateKey)
    const note = notesByDay.get(cell.dateKey)
    const planned = plannedForDate(state, date)

    if (note) {
      const { exercises, series } = noteExoSeries(note)
      const focus = focusFromTitle(
        note.title || (note.routineId ? note.routineId : 'SÉANCE'),
      )
      sessions.push({
        id: note.id,
        status: 'validee',
        headerLabel: headerLabel(date, focus),
        exercisesDone: pad2(exercises),
        seriesDone: pad2(series),
      })
      continue
    }

    if (cell.dateKey < todayKeyStr && planned) {
      sessions.push({
        id: `missed-${cell.dateKey}`,
        status: 'ratee',
        headerLabel: headerLabel(date, focusFromTitle(planned.title)),
        exercisesDone: '00',
        seriesDone: '00',
      })
      continue
    }

    if (cell.dateKey === todayKeyStr) {
      const card = deriveTodayHubCard(state, date)
      if (card.cta === 'choose_activity' && !planned) {
        sessions.push({
          id: `repos-${cell.dateKey}`,
          status: 'a-venir',
          headerLabel: headerLabel(date, 'REPOS'),
          upcomingCopy: 'Pas de séance prévue',
          metaLine: null,
          ctaLabel: 'LANCER',
        })
      } else {
        const focus = focusFromTitle(card.title === 'Aucune séance' ? 'REPOS' : card.title)
        const meta =
          card.summaryLine?.toUpperCase().replace(/\s*·\s*/g, ' · ') ??
          (planned?.exerciseCount
            ? `${planned.exerciseCount} EXOS`
            : null)
        sessions.push({
          id: `today-${cell.dateKey}`,
          status: 'a-venir',
          headerLabel: headerLabel(date, focus),
          upcomingCopy: card.summaryLine ?? undefined,
          metaLine: meta,
          ctaLabel: card.cta === 'resume' ? 'REPRENDRE' : 'LANCER',
        })
      }
    }
  }

  return sessions
}

export type TrainScreenModel = {
  days: TrainDay[]
  hero: TrainHero
  stats: TrainStat[]
  gauges: TrainGauge[]
  sessions: TrainSession[]
  todayCard: TodayHubCard
  selectedDateKey: string
  todayDateKey: string
  weekStrip: WeekDayCell[]
}

/**
 * Props TrainScreenUI à partir du state métier (trainHub / agenda / notes).
 * `selectedDateKey` = jour affiché (défaut = aujourd’hui Paris).
 */
export function buildTrainScreenModel(
  state: TrainingState,
  options?: {
    now?: Date
    selectedDateKey?: string | null
  },
): TrainScreenModel {
  const now = nowInParis(options?.now ?? new Date())
  const todayDateKey = todayKey(now)
  const weekStrip = deriveWeekStrip(state.workoutNotes, now)
  const selectedDateKey =
    options?.selectedDateKey && weekStrip.some((d) => d.dateKey === options.selectedDateKey)
      ? options.selectedDateKey
      : todayDateKey
  const selectedDate = dateFromKey(selectedDateKey)
  const summary = deriveWeeklySummary(state.workoutNotes, 'all', now)
  const weekNotes = dedupeWorkoutNotes(state.workoutNotes).filter((n) =>
    weekStrip.some((d) => d.dateKey === n.dateKey),
  )
  const card = hubCardForDate(state, selectedDate, todayDateKey)

  return {
    days: buildDays(weekStrip, selectedDateKey),
    hero: buildHero(card, selectedDate),
    stats: buildStats(summary, weekNotes),
    gauges: buildGauges(weekStrip, weekNotes, now, state),
    sessions: buildSessions(state, weekStrip, weekNotes, todayDateKey),
    todayCard: deriveTodayHubCard(state, now),
    selectedDateKey,
    todayDateKey,
    weekStrip,
  }
}
