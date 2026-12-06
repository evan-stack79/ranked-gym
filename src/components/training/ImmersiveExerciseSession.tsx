import { useMemo, useRef, useState } from 'react'
import { Check, ChevronLeft, Minus, Pause, Play, Plus, Timer } from 'lucide-react'
import type { ExerciseEntry, WorkoutNote, WorkoutSet } from '../../types/training'
import {
  ClearableNumberInput,
  flushPendingClearableNumberInputs,
} from '../nutrition/ClearableNumberInput'
import {
  formatExerciseMuscles,
  resolveExerciseMedia,
} from '../../utils/exerciseMedia'
import { useRestTimerContext } from '../../context/RestTimerContext'
import {
  isSetReadyForAutoValidate,
  SET_EFFORT_MAX,
  SET_EFFORT_MIN,
  SET_REPS_MAX,
  SET_REPS_MIN,
  SET_WEIGHT_MAX_KG,
  SET_WEIGHT_MIN_KG,
  setFieldRangeError,
  workoutSessionSaveError,
} from '../../utils/autoValidateSet'
import {
  findLastPerformance,
  formatLastRepsAriaLabel,
  formatLastRepsPlaceholder,
  formatLastWeightAriaLabel,
  formatLastWeightPlaceholder,
  isSetLoadBlank,
  lastPerformanceToSetPatch,
} from '../../utils/lastPerformance'
import { CANONICAL_REST_SEC, resolveRestDuration } from '../../utils/restDuration'
import { RecoveryTimerPanel } from './RecoveryTimerPanel'

export interface ImmersiveExerciseSessionProps {
  exercises: ExerciseEntry[]
  activeIndex: number
  onActiveIndexChange: (index: number) => void
  sessionClockLabel: string
  sessionPaused: boolean
  onToggleSessionPause?: () => void
  onBack: () => void
  onUpdateSet: (
    exerciseId: string,
    setIndex: number,
    patch: Partial<WorkoutSet>,
    options?: { autoValidate?: boolean },
  ) => void
  onAddSet: (exerciseId: string) => void
  /** Ouvre le sélecteur pour ajouter un exercice à la suite. */
  onAddExercise?: () => void
  onValidateSet: (exercise: ExerciseEntry, setIndex: number, restSec: number) => void
  onFinishSession: () => void
  saving?: boolean
  /** Preferred rest length when idle (seconds). */
  restPrefSec?: number
  onRestPrefChange?: (sec: number) => void
  autoValidate?: boolean
  undoVisible?: boolean
  onUndoValidation?: () => void
  /** Séances complétées déjà chargées — hint « dernière fois » client-side. */
  history?: WorkoutNote[]
  /** Exclure une note (édition d’historique). */
  excludeHistoryNoteId?: string
}

function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

function formatEffort(set: WorkoutSet): string | null {
  if (set.rpe == null) return null
  return `${set.rpe}/10`
}

const FIELD =
  'rg-immersive__field w-full text-center tabular-nums text-white outline-none focus-visible:ring-1 focus-visible:ring-[#ff0702]/55'

const FIELD_ERROR =
  'rg-immersive__field rg-immersive__field--error w-full text-center tabular-nums text-white outline-none'

const LAST_PLACEHOLDER =
  'pointer-events-none absolute inset-0 flex items-center justify-center text-[28px] font-black tabular-nums text-white/35 font-[\'Barlow_Condensed\']'

const EMPTY_HISTORY: WorkoutNote[] = []

/**
 * Immersive single-exercise session canvas (bench-press reference layout).
 * Interactive controls stay in normal document flow; only the hero chrome overlays the photo.
 */
export function ImmersiveExerciseSession({
  exercises,
  activeIndex,
  onActiveIndexChange,
  sessionClockLabel,
  sessionPaused,
  onToggleSessionPause,
  onBack,
  onUpdateSet,
  onAddSet,
  onAddExercise,
  onValidateSet,
  onFinishSession,
  saving = false,
  restPrefSec = CANONICAL_REST_SEC,
  onRestPrefChange,
  autoValidate = false,
  undoVisible = false,
  onUndoValidation,
  history = EMPTY_HISTORY,
  excludeHistoryNoteId,
}: ImmersiveExerciseSessionProps) {
  const rest = useRestTimerContext()
  const [finishError, setFinishError] = useState<string | null>(null)
  const safeIndex = Math.min(Math.max(0, activeIndex), Math.max(0, exercises.length - 1))
  const exercise = exercises[safeIndex]
  const media = useMemo(
    () =>
      resolveExerciseMedia({
        name: exercise?.name ?? '',
        canonicalExerciseId: exercise?.canonicalExerciseId,
      }),
    [exercise?.name, exercise?.canonicalExerciseId],
  )
  const muscleLine = formatExerciseMuscles(media.muscles)
  const [imgFailedFor, setImgFailedFor] = useState<string | null>(null)
  const showImage = Boolean(media.imageSrc) && imgFailedFor !== media.imageSrc
  const setsRef = useRef<WorkoutSet[]>(exercise?.sets ?? [])
  if (exercise) {
    setsRef.current = exercise.sets
  }

  const lastHints = useMemo(() => {
    if (!exercise || history.length === 0) return [] as Array<ReturnType<typeof findLastPerformance>>
    return exercise.sets.map((_, idx) =>
      findLastPerformance(history, exercise, idx, {
        excludeNoteId: excludeHistoryNoteId,
      }),
    )
  }, [exercise, history, excludeHistoryNoteId])

  if (!exercise) return null

  const pendingIdx = exercise.sets.findIndex((s) => !s.done)
  const validateIdx = pendingIdx >= 0 ? pendingIdx : Math.max(0, exercise.sets.length - 1)
  const progressLabel = `${safeIndex + 1}/${exercises.length}`
  const progressRatio =
    exercises.length > 0 ? Math.min(1, (safeIndex + 1) / exercises.length) : 0

  const restActive = rest.state.active || rest.state.finished
  const restSecResolved = resolveRestDuration({
    exerciseRestSec: exercise.targetRestSec,
    preferredRestSec: restPrefSec,
  })
  const restDisplaySec = rest.state.finished
    ? 0
    : rest.state.active
      ? rest.state.remainingSec
      : restSecResolved
  const showRecovery = autoValidate && restActive

  const tryAutoValidateSet = (idx: number) => {
    if (!autoValidate) return
    const merged = setsRef.current[idx]
    if (!merged || !isSetReadyForAutoValidate(merged)) return
    onValidateSet(
      { ...exercise, sets: setsRef.current.map((s) => ({ ...s })) },
      idx,
      restSecResolved,
    )
  }

  const patchSet = (
    idx: number,
    patch: Partial<WorkoutSet>,
    options?: { autoValidate?: boolean },
  ) => {
    const current = setsRef.current[idx]
    if (!current) return
    const merged = { ...current, ...patch }
    setsRef.current = setsRef.current.map((s, i) => (i === idx ? merged : s))
    // Frappe : maj seule. Auto-validate au blur / bouton Valider.
    onUpdateSet(exercise.id, idx, patch, { autoValidate: false })
    if (options?.autoValidate === false) return
    tryAutoValidateSet(idx)
  }

  const nudgeRest = (delta: number) => {
    if (rest.state.active && rest.state.target && !rest.state.finished) {
      const next = Math.max(15, Math.min(600, rest.state.remainingSec + delta))
      rest.start(next, rest.state.target)
      return
    }
    const next = Math.max(15, Math.min(600, restPrefSec + delta))
    onRestPrefChange?.(next)
  }

  const ringSize = 48
  const stroke = 3.5
  const radius = (ringSize - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - progressRatio)
  const displayName = exercise.name.trim() || 'Exercice'

  const runValidate = (idx: number) => {
    const flushOk = flushPendingClearableNumberInputs()
    if (!flushOk) {
      setFinishError('Corrige les poids / reps hors limites avant de valider.')
      return
    }
    const target = setsRef.current[idx]
    if (!target || target.done) return
    if (!isSetReadyForAutoValidate(target)) {
      setFinishError('Indique un poids et des reps valides avant de valider.')
      return
    }
    setFinishError(null)
    onValidateSet(
      { ...exercise, sets: setsRef.current.map((s) => ({ ...s })) },
      idx,
      restSecResolved,
    )
  }

  return (
    <section
      className="rg-immersive relative flex min-h-[100dvh] flex-col text-white"
      data-immersive-session
      data-exercise-slug={media.slug}
      data-canonical-exercise={media.canonicalExerciseId ?? ''}
      data-hero-image={showImage ? 'ready' : 'fallback'}
      data-recovery-active={showRecovery ? 'true' : 'false'}
    >
      <div
        className={`flex min-h-[100dvh] flex-col ${
          showRecovery ? 'pointer-events-none select-none' : ''
        }`}
        aria-hidden={showRecovery ? true : undefined}
        data-immersive-session-body
      >
      <div className="relative isolate shrink-0 overflow-hidden">
        <div className="rg-immersive__hero relative w-full overflow-hidden">
          {showImage ? (
            <img
              src={media.imageSrc!}
              alt={media.imageAlt || `Illustration — ${displayName}`}
              draggable={false}
              decoding="async"
              data-hero-photo
              className="pointer-events-none h-full w-full select-none object-cover object-[center_28%]"
              onError={() => setImgFailedFor(media.imageSrc)}
            />
          ) : (
            <div
              className="relative h-full w-full overflow-hidden"
              data-hero-fallback
              aria-hidden="true"
            >
              <div className="absolute inset-0 bg-[#1d1f20]" />
              <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_35%,#3a3a3c_0%,transparent_70%)] opacity-70" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,#252528_0%,#141416_45%,#0c0c0d_100%)] opacity-90" />
            </div>
          )}
          <div className="rg-immersive__hero-fade" aria-hidden="true" />
        </div>

        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 px-4"
          style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
        >
          <button
            type="button"
            onClick={onBack}
            className="rg-immersive__chrome-btn pointer-events-auto ios-press"
            aria-label="Retour à Train"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.25} />
          </button>

          <div
            className="rg-immersive__clock pointer-events-none"
            aria-live="polite"
            data-session-clock
          >
            <span className="rg-immersive__clock-dot" aria-hidden />
            {sessionClockLabel}
          </div>

          {onToggleSessionPause ? (
            <button
              type="button"
              onClick={onToggleSessionPause}
              className="rg-immersive__chrome-btn pointer-events-auto ios-press"
              aria-label={sessionPaused ? 'Reprendre la séance' : 'Mettre la séance en pause'}
            >
              {sessionPaused ? (
                <Play className="h-4 w-4 text-[#ff0702]" strokeWidth={2.5} fill="currentColor" />
              ) : (
                <Pause className="h-4 w-4 text-white" strokeWidth={2.5} />
              )}
            </button>
          ) : (
            <span className="h-10 w-10" />
          )}
        </div>
      </div>

      <div
        className="relative z-10 flex flex-1 flex-col px-4 pt-1"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <header className="mb-3">
          <p className="rg-immersive__badge">
            Exercice {safeIndex + 1} sur {exercises.length}
          </p>
          <h1 className="rg-immersive__title">{displayName}</h1>
          {muscleLine ? <p className="rg-immersive__muscles">{muscleLine}</p> : null}
        </header>

        <div className="rg-immersive__sets-card mb-3">
        <div className="rg-immersive__sets-head">
          <span>Série</span>
          <span>kg</span>
          <span>Reps</span>
          <span>Effort</span>
          <span className="sr-only">Validation</span>
        </div>

        <div className="space-y-2" role="list" aria-label="Séries">
          {exercise.sets.map((set, idx) => {
            const done = Boolean(set.done)
            const active = !done && idx === pendingIdx
            const upcoming = !done && idx !== pendingIdx
            const effortDone = formatEffort(set)
            const last = lastHints[idx] ?? null
            const showLastHint = Boolean(last && isSetLoadBlank(set))
            const applyLast = () => {
              if (!last || !isSetLoadBlank(set)) return
              patchSet(idx, lastPerformanceToSetPatch(last), { autoValidate: false })
            }

            return (
              <div
                key={idx}
                role="listitem"
                data-set-row={done ? 'done' : active ? 'active' : 'upcoming'}
                data-last-hint={showLastHint ? '1' : undefined}
                className={`rg-immersive__set-row relative ${upcoming ? 'opacity-45' : ''}`}
              >
                <span className="rg-immersive__set-idx">{idx + 1}</span>
                {(() => {
                  const weightErr =
                    showLastHint || !Number.isFinite(set.weightKg)
                      ? null
                      : setFieldRangeError('weight', set.weightKg)
                  const repsErr =
                    showLastHint ||
                    isSetLoadBlank(set) ||
                    !Number.isFinite(set.reps)
                      ? null
                      : setFieldRangeError('reps', set.reps)
                  const effortErr = setFieldRangeError('effort', set.rpe)
                  return (
                    <>
                      <div>
                        <ClearableNumberInput
                          value={
                            showLastHint || !Number.isFinite(set.weightKg)
                              ? null
                              : set.weightKg
                          }
                          onChange={(v) => {
                            // Vide → NaN (pas 0) : champ reste vide ; Valider/Terminer refusent.
                            patchSet(
                              idx,
                              { weightKg: v == null ? Number.NaN : v },
                              { autoValidate: false },
                            )
                          }}
                          onFocus={showLastHint ? applyLast : undefined}
                          onBlur={() => tryAutoValidateSet(idx)}
                          min={SET_WEIGHT_MIN_KG}
                          max={SET_WEIGHT_MAX_KG}
                          step={0.5}
                          required={!showLastHint}
                          clampOnBlur={false}
                          fieldKind="weight"
                          commitOnBlur
                          selectOnFocus
                          placeholder={
                            showLastHint && last
                              ? formatLastWeightPlaceholder(last.weightKg)
                              : undefined
                          }
                          placeholderClassName={LAST_PLACEHOLDER}
                          aria-label={
                            showLastHint && last
                              ? formatLastWeightAriaLabel(last.weightKg)
                              : `Série ${idx + 1} poids`
                          }
                          className={weightErr ? FIELD_ERROR : FIELD}
                        />
                        {weightErr ? (
                          <p
                            className="mt-0.5 text-center text-[10px] font-medium text-[#FF6961]"
                            role="alert"
                          >
                            {weightErr}
                          </p>
                        ) : null}
                      </div>
                      <div>
                        <ClearableNumberInput
                          value={
                            showLastHint || !Number.isFinite(set.reps)
                              ? null
                              : repsErr && set.reps === 0
                                ? 0
                                : set.reps === 0
                                  ? null
                                  : set.reps
                          }
                          onChange={(v) => {
                            patchSet(
                              idx,
                              { reps: v == null ? Number.NaN : Math.round(v) },
                              { autoValidate: false },
                            )
                          }}
                          onFocus={showLastHint ? applyLast : undefined}
                          onBlur={() => tryAutoValidateSet(idx)}
                          min={SET_REPS_MIN}
                          max={SET_REPS_MAX}
                          required={!showLastHint}
                          clampOnBlur={false}
                          fieldKind="reps"
                          commitOnBlur
                          selectOnFocus
                          placeholder={
                            showLastHint && last
                              ? formatLastRepsPlaceholder(last.reps)
                              : undefined
                          }
                          placeholderClassName={LAST_PLACEHOLDER}
                          aria-label={
                            showLastHint && last
                              ? formatLastRepsAriaLabel(last.reps)
                              : `Série ${idx + 1} reps`
                          }
                          className={repsErr ? FIELD_ERROR : FIELD}
                        />
                        {repsErr ? (
                          <p
                            className="mt-0.5 text-center text-[10px] font-medium text-[#FF6961]"
                            role="alert"
                          >
                            {repsErr}
                          </p>
                        ) : null}
                      </div>
                      {done && effortDone ? (
                        <div
                          className={`${FIELD} flex items-center justify-center text-[18px] text-white/55`}
                          aria-label={`Série ${idx + 1} effort ${effortDone}`}
                        >
                          {effortDone}
                        </div>
                      ) : (
                        <div>
                          <ClearableNumberInput
                            value={set.rpe ?? null}
                            onChange={(v) =>
                              patchSet(
                                idx,
                                {
                                  rpe: v != null ? Math.round(v) : undefined,
                                },
                                { autoValidate: false },
                              )
                            }
                            onBlur={() => tryAutoValidateSet(idx)}
                            min={SET_EFFORT_MIN}
                            max={SET_EFFORT_MAX}
                            required={false}
                            clampOnBlur={false}
                            fieldKind="effort"
                            selectOnFocus
                            commitOnBlur
                            deferAmbiguousIntegerPrefix
                            placeholder="1–10"
                            placeholderClassName="pointer-events-none absolute inset-0 flex items-center justify-center text-[18px] font-black text-white/35 font-['Barlow_Condensed']"
                            aria-label={`Série ${idx + 1} effort facultatif`}
                            className={`${effortErr ? FIELD_ERROR : FIELD} text-white/70`}
                          />
                          {effortErr ? (
                            <p
                              className="mt-0.5 text-center text-[10px] font-medium text-[#FF6961]"
                              role="alert"
                            >
                              {effortErr}
                            </p>
                          ) : null}
                        </div>
                      )}
                    </>
                  )
                })()}
                <div className="flex items-center justify-center">
                  {done ? (
                    <span
                      className="rg-immersive__validate is-done"
                      aria-label={`Série ${idx + 1} validée`}
                    >
                      <Check className="h-4 w-4 text-black" strokeWidth={3} />
                    </span>
                  ) : autoValidate ? (
                    <span
                      className={`rg-immersive__validate ${active ? 'is-active' : ''}`}
                      aria-hidden="true"
                    />
                  ) : (
                    <button
                      type="button"
                      className={`rg-immersive__validate ios-press ${active ? 'is-active' : ''}`}
                      aria-label={`Valider la série ${idx + 1}`}
                      disabled={!active && !(idx === validateIdx && pendingIdx < 0)}
                      onClick={() => runValidate(idx)}
                    />
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {undoVisible && onUndoValidation ? (
          <button
            type="button"
            onClick={onUndoValidation}
            className="ios-press mt-2 flex min-h-11 w-full items-center justify-center rounded-xl border border-white/12 text-[13px] font-semibold text-white/55"
            data-undo-validation
          >
            Annuler
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => onAddSet(exercise.id)}
          className="rg-immersive__add-set ios-press mt-3"
        >
          + Ajouter une série
        </button>
        </div>

        {showRecovery ? null : (
        <div
          className="rg-immersive__rest mt-3"
          role="timer"
          aria-label={
            restActive
              ? `Repos ${formatClock(restDisplaySec)}`
              : `Repos prévu ${formatClock(restDisplaySec)}`
          }
        >
          <Timer className="h-5 w-5 shrink-0 text-[#ff0702]" strokeWidth={2.25} />
          <p className="rg-immersive__rest-label">Repos</p>
          <span className="rg-immersive__rest-time">{formatClock(restDisplaySec)}</span>
          <button
            type="button"
            onClick={() => nudgeRest(-15)}
            className="rg-immersive__rest-btn ios-press"
            aria-label="Réduire le repos de 15 secondes"
          >
            <Minus className="h-4 w-4" strokeWidth={2.5} />
          </button>
          <button
            type="button"
            onClick={() => nudgeRest(15)}
            className="rg-immersive__rest-btn ios-press"
            aria-label="Augmenter le repos de 15 secondes"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
        )}

        {showRecovery ? null : (
          <>
            <div className="rg-immersive__band mt-3">
              <div
                className="relative flex h-12 w-12 shrink-0 items-center justify-center"
                aria-label={`Progression ${progressLabel}`}
              >
                <svg width={ringSize} height={ringSize} className="-rotate-90" aria-hidden="true">
                  <circle
                    cx={ringSize / 2}
                    cy={ringSize / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth={stroke}
                  />
                  <circle
                    cx={ringSize / 2}
                    cy={ringSize / 2}
                    r={radius}
                    fill="none"
                    stroke="#ff0702"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-['Barlow_Condensed'] text-[13px] font-extrabold tabular-nums text-white">
                  {progressLabel}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-['Barlow_Condensed'] text-[18px] font-extrabold uppercase tracking-wide text-white">
                  {displayName}
                </p>
                <div
                  className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1"
                  role="navigation"
                  aria-label="Exercices de la séance"
                >
                  {exercises.map((ex, i) => {
                    const current = i === safeIndex
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => onActiveIndexChange(i)}
                        className={`ios-press flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-[13px] font-bold tabular-nums ${
                          current ? 'bg-white text-black' : 'text-white/45'
                        }`}
                        aria-current={current ? 'true' : undefined}
                        aria-label={`Exercice ${i + 1}${ex.name ? ` ${ex.name}` : ''}`}
                      >
                        {i + 1}
                      </button>
                    )
                  })}
                  {onAddExercise ? (
                    <button
                      type="button"
                      onClick={onAddExercise}
                      className="ios-press flex h-7 w-7 items-center justify-center rounded-full border border-white/20 text-white/70"
                      aria-label="Ajouter un exercice"
                      data-add-exercise
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const flushOk = flushPendingClearableNumberInputs()
                const liveExercises = exercises.map((ex, i) =>
                  i === safeIndex
                    ? { ...ex, sets: setsRef.current.map((s) => ({ ...s })) }
                    : ex,
                )
                const gateErr = workoutSessionSaveError(liveExercises)
                if (!flushOk || gateErr) {
                  setFinishError(
                    gateErr ??
                      'Corrige les poids / reps hors limites avant de terminer.',
                  )
                  return
                }
                setFinishError(null)
                onFinishSession()
              }}
              disabled={saving}
              className="rg-immersive__finish ios-press mt-3 disabled:opacity-50"
            >
              {saving ? 'Synchro…' : 'Terminer la séance'}
            </button>
            {finishError ? (
              <p
                className="mt-1 text-center text-[12px] font-medium text-[#FF6961]"
                role="alert"
              >
                {finishError}
              </p>
            ) : null}
          </>
        )}
      </div>
      </div>

      {showRecovery ? <RecoveryTimerPanel /> : null}
    </section>
  )
}
