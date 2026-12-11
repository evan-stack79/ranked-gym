import { Capacitor, registerPlugin } from '@capacitor/core'
import { safeWarn } from '../utils/safeLog'
import type { ActiveWorkoutDraft, ExerciseEntry } from '../types/training'
import { liveElapsedMs } from '../utils/sessionClock'

export type SessionLivePhase = 'seance' | 'repos' | 'pause'

export type SessionLiveActivityPayload = {
  phase: SessionLivePhase
  sessionName: string
  /** Epoch ms — now − liveElapsedMs (hors pause). */
  sessionStartDate: number
  restStartDate?: number
  restEndDate?: number
  exerciseName: string
  exerciseImageKey?: string
  setIndex: number
  setCount: number
  weightKg: number
  reps: number
  nextLabel: string
  exoIndex: number
  exoCount: number
  totalKg: number
}

type RestTimerLiveActivityNative = {
  start: (options: SessionLiveActivityPayload) => Promise<{ activityId?: string }>
  update: (options: SessionLiveActivityPayload) => Promise<void>
  end: (options?: { immediate?: boolean }) => Promise<void>
  isAvailable: () => Promise<{ available: boolean }>
}

const RestTimerLiveActivityWeb: RestTimerLiveActivityNative = {
  async start() {
    return {}
  },
  async update() {},
  async end() {},
  async isAvailable() {
    return { available: false }
  },
}

/**
 * Pont Capacitor React → Swift (Dynamic Island / Live Activity).
 * JS name must match RestTimerLiveActivityPlugin.jsName ("RestTimerLiveActivity").
 */
const RestTimerLiveActivity = registerPlugin<RestTimerLiveActivityNative>('RestTimerLiveActivity', {
  web: () => RestTimerLiveActivityWeb,
})

let availabilityCache: boolean | null = null
let lastPayload: SessionLiveActivityPayload | null = null

export function isNativeIosShell(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios'
}

export async function isRestLiveActivityAvailable(): Promise<boolean> {
  if (availabilityCache != null) return availabilityCache
  if (!isNativeIosShell()) {
    availabilityCache = false
    return false
  }
  try {
    const { available } = await RestTimerLiveActivity.isAvailable()
    availabilityCache = available
    return available
  } catch {
    availabilityCache = false
    return false
  }
}

function sanitizePayload(payload: SessionLiveActivityPayload): SessionLiveActivityPayload {
  const next: SessionLiveActivityPayload = {
    phase: payload.phase,
    sessionName: payload.sessionName || 'Séance',
    sessionStartDate: Math.round(payload.sessionStartDate),
    exerciseName: payload.exerciseName || 'Exercice',
    setIndex: Math.max(1, Math.round(payload.setIndex)),
    setCount: Math.max(1, Math.round(payload.setCount)),
    weightKg: Number.isFinite(payload.weightKg) ? payload.weightKg : 0,
    reps: Math.max(0, Math.round(payload.reps)),
    nextLabel: payload.nextLabel ?? '',
    exoIndex: Math.max(1, Math.round(payload.exoIndex)),
    exoCount: Math.max(1, Math.round(payload.exoCount)),
    totalKg: Math.max(0, Math.round(payload.totalKg)),
  }
  if (payload.exerciseImageKey) next.exerciseImageKey = payload.exerciseImageKey
  if (payload.restStartDate != null) next.restStartDate = Math.round(payload.restStartDate)
  if (payload.restEndDate != null) next.restEndDate = Math.round(payload.restEndDate)
  return next
}

export async function startSessionLiveActivity(payload: SessionLiveActivityPayload): Promise<void> {
  if (!(await isRestLiveActivityAvailable())) return
  const body = sanitizePayload(payload)
  lastPayload = body
  try {
    await RestTimerLiveActivity.start(body)
  } catch (error) {
    safeWarn('[liveActivity] start failed', error)
  }
}

export async function updateSessionLiveActivity(
  patch: Partial<SessionLiveActivityPayload>,
): Promise<void> {
  if (!(await isRestLiveActivityAvailable())) return
  const merged = sanitizePayload({
    phase: 'seance',
    sessionName: 'Séance',
    sessionStartDate: Date.now(),
    exerciseName: '',
    setIndex: 1,
    setCount: 1,
    weightKg: 0,
    reps: 0,
    nextLabel: '',
    exoIndex: 1,
    exoCount: 1,
    totalKg: 0,
    ...lastPayload,
    ...patch,
  })
  // Clearing rest dates when leaving repos.
  if (merged.phase !== 'repos') {
    delete merged.restStartDate
    delete merged.restEndDate
  }
  lastPayload = merged
  try {
    await RestTimerLiveActivity.update(merged)
  } catch (error) {
    safeWarn('[liveActivity] update failed', error)
  }
}

export async function endSessionLiveActivity(immediate = true): Promise<void> {
  if (!isNativeIosShell()) return
  lastPayload = null
  try {
    await RestTimerLiveActivity.end({ immediate })
  } catch (error) {
    safeWarn('[liveActivity] end failed', error)
  } finally {
    availabilityCache = null
  }
}

/** @deprecated Prefer startSessionLiveActivity — kept for test mocks. */
export async function startRestLiveActivity(payload: SessionLiveActivityPayload): Promise<void> {
  return startSessionLiveActivity(payload)
}

/** @deprecated Prefer updateSessionLiveActivity */
export async function updateRestLiveActivity(
  patch: Partial<SessionLiveActivityPayload>,
): Promise<void> {
  return updateSessionLiveActivity(patch)
}

/** @deprecated Prefer endSessionLiveActivity */
export async function endRestLiveActivity(immediate = true): Promise<void> {
  return endSessionLiveActivity(immediate)
}

export function sessionStartDateFromDraft(
  draft: ActiveWorkoutDraft | null | undefined,
  now = Date.now(),
): number {
  const elapsed = liveElapsedMs(draft, now)
  return now - Math.max(0, elapsed)
}

export function liftedKgFromExercises(exercises: ExerciseEntry[]): number {
  let total = 0
  for (const ex of exercises) {
    for (const set of ex.sets) {
      if (!set.done) continue
      if (!Number.isFinite(set.reps) || !Number.isFinite(set.weightKg)) continue
      total += set.reps * set.weightKg
    }
  }
  return Math.round(total)
}

export function buildNextRestLabel(input: {
  setIndex0: number
  setCount: number
  weightKg: number
  reps: number
}): string {
  const nextSet = Math.min(input.setIndex0 + 2, input.setCount)
  const w = Number.isFinite(input.weightKg) ? Math.round(input.weightKg) : 0
  const r = Number.isFinite(input.reps) ? Math.round(input.reps) : 0
  return `Ensuite : série ${nextSet} sur ${input.setCount} • ${w} kg × ${r}`
}

export function buildSessionLivePayload(input: {
  draft: ActiveWorkoutDraft | null | undefined
  sessionName: string
  exercises: ExerciseEntry[]
  activeExerciseIndex: number
  phase?: SessionLivePhase
  restStartDate?: number
  restEndDate?: number
  nextLabel?: string
  now?: number
}): SessionLiveActivityPayload {
  const now = input.now ?? Date.now()
  const draft = input.draft
  const exercises = input.exercises
  const exoCount = Math.max(1, exercises.length)
  const exoIndex = Math.min(Math.max(1, input.activeExerciseIndex + 1), exoCount)
  const exercise = exercises[Math.min(Math.max(0, input.activeExerciseIndex), exercises.length - 1)]
  const sets = exercise?.sets ?? []
  const setCount = Math.max(1, sets.length)
  let workingIdx = sets.findIndex((s) => !s.done)
  if (workingIdx < 0) workingIdx = Math.max(0, sets.length - 1)
  const working = sets[workingIdx]
  const setIndex = workingIdx + 1
  const weightKg = working && Number.isFinite(working.weightKg) ? working.weightKg : 0
  const reps = working && Number.isFinite(working.reps) ? working.reps : 0

  let phase: SessionLivePhase = input.phase ?? 'seance'
  if (!input.phase) {
    if (draft?.paused) phase = 'pause'
    else if (draft?.restTimer && draft.restTimer.endsAt > now) phase = 'repos'
  }

  const payload: SessionLiveActivityPayload = {
    phase,
    sessionName: input.sessionName || 'Séance',
    sessionStartDate: sessionStartDateFromDraft(draft, now),
    exerciseName: exercise?.name?.trim() || 'Exercice',
    setIndex,
    setCount,
    weightKg,
    reps,
    nextLabel: input.nextLabel ?? '',
    exoIndex,
    exoCount,
    totalKg: liftedKgFromExercises(exercises),
  }

  const imageKey = exercise?.canonicalExerciseId?.trim()
  if (imageKey) payload.exerciseImageKey = imageKey

  if (phase === 'repos') {
    if (input.restStartDate != null && input.restEndDate != null) {
      payload.restStartDate = input.restStartDate
      payload.restEndDate = input.restEndDate
    } else if (draft?.restTimer) {
      const totalMs = Math.max(1, draft.restTimer.totalSec) * 1000
      payload.restEndDate = draft.restTimer.endsAt
      payload.restStartDate = draft.restTimer.endsAt - totalMs
      if (!payload.nextLabel) {
        payload.nextLabel = buildNextRestLabel({
          setIndex0: draft.restTimer.target.setIndex,
          setCount,
          weightKg,
          reps,
        })
      }
    }
  }

  return payload
}
