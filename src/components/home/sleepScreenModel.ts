/**
 * Modèle pur Accueil / Profil sommeil.
 * Reçoit `now` — ne lit pas l’horloge.
 */

import { computeTibHours } from '../../sleep-engine'
import type { SleepNightEntry } from '../../services/sleepStorage'
import { averageTibHours } from '../../utils/sleepStats'
import {
  durationPartsFromHours,
  formatClockHm,
  frenchDayLetter,
  shiftDateKey,
  todayDateKey,
} from '../../utils/sleepTimeFormat'
import type { SleepNightBar } from './SleepCardUI'

const EMPTY_MESSAGE = 'Aucune nuit notée'
const WINDOW_DAYS = 7 as const
const BAR_MAX_HOURS = 10

const WEEKDAY_SHORT = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'] as const

/** Props SleepCardUI hors handlers et status. */
export type SleepCardData = {
  hasNight: boolean
  durationLabel: string | null
  scheduleLabel: string | null
  goalRatio: number
  bars: SleepNightBar[]
  emptyMessage: string
  ctaLabel: 'NOTER MA NUIT' | 'MODIFIER'
  ctaTone: 'red' | 'neutral'
}

export type SleepProfileNightRow = {
  dateKey: string
  dayLabel: string
  durationLabel: string
  scheduleLabel: string
  reachedGoal: boolean
}

export type SleepProfileData = {
  averageLabel: string | null
  goalHours: number
  goalLabel: string
  goalReached: boolean
  loggedCount: number
  goalHitCount: number
  windowDays: 7
  dots: boolean[]
  nights: SleepProfileNightRow[]
}

/** `7 H 20` / `7 H` — jamais `7h20`. */
export function formatSleepDurationLabel(hours: number): string {
  const { hours: h, minutes: m } = durationPartsFromHours(hours)
  if (m === 0) return `${h} H`
  return `${h} H ${String(m).padStart(2, '0')}`
}

function nightTibHours(night: SleepNightEntry): number | null {
  const tib = computeTibHours(night.bedtime, night.waketime)
  if (tib == null || tib <= 0) return null
  return tib
}

function sortNightsNewestFirst(nights: SleepNightEntry[]): SleepNightEntry[] {
  return [...nights].sort(
    (a, b) => b.dateKey.localeCompare(a.dateKey) || b.createdAt.localeCompare(a.createdAt),
  )
}

/** Une entrée par dateKey (la plus récente gagne). */
function nightsByDateKey(nights: SleepNightEntry[]): Map<string, SleepNightEntry> {
  const map = new Map<string, SleepNightEntry>()
  for (const night of sortNightsNewestFirst(nights)) {
    if (!map.has(night.dateKey)) map.set(night.dateKey, night)
  }
  return map
}

/** 7 derniers jours calendaires locaux, du plus ancien au `dateKey` de `now`. */
function windowDateKeys(now: Date): string[] {
  const endKey = todayDateKey(now)
  const keys: string[] = []
  for (let i = WINDOW_DAYS - 1; i >= 0; i -= 1) {
    keys.push(shiftDateKey(endKey, -i))
  }
  return keys
}

function profileDayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const weekday = new Date(y, (m ?? 1) - 1, d ?? 1).getDay()
  return `${WEEKDAY_SHORT[weekday] ?? ''} ${d}`
}

function scheduleLabelFor(night: SleepNightEntry): string {
  return `${formatClockHm(night.bedtime)} → ${formatClockHm(night.waketime)}`
}

export function buildSleepCardData(input: {
  nights: SleepNightEntry[]
  goalHours: number
  now: Date
}): SleepCardData {
  const { nights, goalHours, now } = input
  const today = todayDateKey(now)
  const yesterday = shiftDateKey(today, -1)
  const sorted = sortNightsNewestFirst(nights)
  const latest = sorted[0] ?? null
  const latestTib = latest ? nightTibHours(latest) : null

  const hasNight = latest != null
  const durationLabel =
    hasNight && latestTib != null ? formatSleepDurationLabel(latestTib) : null
  const scheduleLabel = hasNight && latest ? scheduleLabelFor(latest) : null

  const keys = windowDateKeys(now)
  const byKey = nightsByDateKey(nights)

  let recentKey: string | null = null
  for (let i = keys.length - 1; i >= 0; i -= 1) {
    const key = keys[i]!
    const night = byKey.get(key)
    if (night && nightTibHours(night) != null) {
      recentKey = key
      break
    }
  }

  const bars: SleepNightBar[] = keys.map((key) => {
    const night = byKey.get(key)
    const tib = night ? nightTibHours(night) : null
    return {
      dayLetter: frenchDayLetter(key) as SleepNightBar['dayLetter'],
      ratio: tib != null ? Math.min(1, tib / BAR_MAX_HOURS) : null,
      isRecent: recentKey != null && key === recentKey,
    }
  })

  const loggedLatestWake =
    latest != null && (latest.dateKey === today || latest.dateKey === yesterday)

  return {
    hasNight,
    durationLabel,
    scheduleLabel,
    goalRatio: goalHours / BAR_MAX_HOURS,
    bars,
    emptyMessage: EMPTY_MESSAGE,
    ctaLabel: loggedLatestWake ? 'MODIFIER' : 'NOTER MA NUIT',
    ctaTone: hasNight ? 'neutral' : 'red',
  }
}

export function buildSleepProfileData(input: {
  nights: SleepNightEntry[]
  goalHours: number
  now: Date
}): SleepProfileData {
  const { nights, goalHours, now } = input
  const keys = windowDateKeys(now)
  const byKey = nightsByDateKey(nights)
  const windowNights = keys
    .map((key) => byKey.get(key))
    .filter((n): n is SleepNightEntry => n != null)

  const average = averageTibHours(windowNights)
  const averageLabel =
    average != null ? formatSleepDurationLabel(average) : null
  const goalReached = average != null && average >= goalHours

  const dots = keys.map((key) => byKey.has(key))
  const loggedCount = windowNights.length
  const goalHitCount = windowNights.filter((night) => {
    const tib = nightTibHours(night)
    return tib != null && tib >= goalHours
  }).length

  const nightRows: SleepProfileNightRow[] = sortNightsNewestFirst(nights).flatMap(
    (night) => {
      const tib = nightTibHours(night)
      if (tib == null) return []
      return [
        {
          dateKey: night.dateKey,
          dayLabel: profileDayLabel(night.dateKey),
          durationLabel: formatSleepDurationLabel(tib),
          scheduleLabel: scheduleLabelFor(night),
          reachedGoal: tib >= goalHours,
        },
      ]
    },
  )

  return {
    averageLabel,
    goalHours,
    goalLabel: formatSleepDurationLabel(goalHours),
    goalReached,
    loggedCount,
    goalHitCount,
    windowDays: WINDOW_DAYS,
    dots,
    nights: nightRows,
  }
}
