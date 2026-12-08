import { useState, type ReactNode } from 'react'
import { SoftBlurIn, StaticKcalNumber } from '../motion'

export type CalorieRingLockReason = 'tca' | 'health' | 'flag_off' | 'none'

interface NutritionCalorieRingProps {
  remainingCalories: number
  consumedCalories: number
  targetCalories: number
  progress: number
  onOpenSetup: () => void
  /** Si true : lien « Définir mon objectif » sous la bascule. */
  allowGoalSetup?: boolean
  /** Cause sans cible — tca/health : pas de lien, pas de chiffres d’objectif. */
  lockReason?: CalorieRingLockReason
  /** Macros (et contenu) rendus entre la jauge et la bascule CONSOMMÉ / RESTANT. */
  children?: ReactNode
}

// SAFETY (PM / Vérificateur): kcal renders via StaticKcalNumber — never CountUpNumber.

const RING_RADIUS = 84
const RING_CX = 100
const RING_CY = 100
const RING_SWEEP = 270
const RING_ROTATION = 135
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const RING_DASH = (RING_SWEEP / 360) * RING_CIRCUMFERENCE

function formatKcal(value: number) {
  return Math.round(Math.abs(value)).toLocaleString('fr-FR')
}

export function NutritionCalorieRing({
  remainingCalories,
  consumedCalories,
  targetCalories,
  progress,
  onOpenSetup,
  allowGoalSetup = false,
  lockReason = 'none',
  children,
}: NutritionCalorieRingProps) {
  const [mode, setMode] = useState<'remaining' | 'consumed'>('remaining')
  const hasTarget = Number.isFinite(targetCalories) && targetCalories > 0
  const hideGoalFigures = lockReason === 'tca' || lockReason === 'health'
  const safeConsumed = Number.isFinite(consumedCalories) ? Math.max(0, consumedCalories) : 0
  const safeRemaining = Number.isFinite(remainingCalories) ? remainingCalories : 0
  const isOverTarget = hasTarget && safeRemaining < 0
  const consumedProgress = hasTarget
    ? Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : safeConsumed / targetCalories))
    : 0
  const remainingProgress = hasTarget
    ? Math.min(1, Math.max(0, Math.max(0, safeRemaining) / targetCalories))
    : 0
  const ringProgress = hasTarget
    ? mode === 'remaining'
      ? remainingProgress
      : consumedProgress
    : 0

  // Sans cible : centre = consommées (pas de « Sans objectif » / panthère).
  const centerValue = !hasTarget
    ? safeConsumed
    : mode === 'remaining'
      ? safeRemaining
      : safeConsumed
  const centerLabel = !hasTarget
    ? 'CONSOMMÉES'
    : mode === 'remaining'
      ? isOverTarget
        ? 'DÉPASSÉES'
        : 'RESTANTES'
      : 'CONSOMMÉES'

  const showLeft = hasTarget
  const leftValue = mode === 'remaining' ? safeConsumed : Math.max(0, safeRemaining)
  const leftLabel = mode === 'remaining' ? 'CONSOMMÉES' : 'RESTANTES'
  const rightValueLabel = !hasTarget || hideGoalFigures ? '—' : formatKcal(targetCalories)
  const rightLabel = 'OBJECTIF'

  return (
    <div
      className="nutrition-v4-ring"
      data-testid="nutrition-calorie-ring"
      data-calorie-ring-mode="ring"
      data-calorie-mode={mode}
      data-calorie-lock={allowGoalSetup ? 'setup' : lockReason}
      data-calorie-has-target={hasTarget ? '1' : '0'}
    >
      <div className="nutrition-v4-ring__gauge-row">
        <div className={`nutrition-v4-ring__side ${showLeft ? '' : 'is-empty'}`}>
          {showLeft ? (
            <>
              <p className="nutrition-v4-ring__side-value">
                <SoftBlurIn>
                  <span className="tabular-nums">{formatKcal(leftValue)}</span>
                </SoftBlurIn>
              </p>
              <p className="nutrition-v4-ring__side-label">{leftLabel}</p>
            </>
          ) : null}
        </div>

        <div className="nutrition-v4-ring__gauge">
          <svg
            viewBox="0 0 200 200"
            preserveAspectRatio="xMidYMin meet"
            className="nutrition-v4-ring__svg"
            role="img"
            aria-label="Calories du jour"
          >
            <circle
              cx={RING_CX}
              cy={RING_CY}
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.10)"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${RING_DASH} ${RING_CIRCUMFERENCE - RING_DASH}`}
              transform={`rotate(${RING_ROTATION} ${RING_CX} ${RING_CY})`}
            />
            {ringProgress > 0 ? (
              <circle
                className="nutrition-v4-ring__progress"
                cx={RING_CX}
                cy={RING_CY}
                r={RING_RADIUS}
                fill="none"
                stroke="#ff0702"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(0.01, RING_DASH * ringProgress)} ${RING_CIRCUMFERENCE}`}
                transform={`rotate(${RING_ROTATION} ${RING_CX} ${RING_CY})`}
              />
            ) : null}
          </svg>
          <div className="nutrition-v4-ring__center">
            <p
              className={`nutrition-v4-ring__center-value tabular-nums ${
                isOverTarget && mode === 'remaining' ? 'is-over' : ''
              }`}
            >
              <StaticKcalNumber value={Math.abs(centerValue)} />
            </p>
            <p className="nutrition-v4-ring__center-label">{centerLabel}</p>
            {hasTarget ? (
              <span className="sr-only">
                {mode === 'remaining' ? 'kcal restantes' : 'kcal consommées'}
              </span>
            ) : (
              <span className="sr-only">kcal consommées</span>
            )}
          </div>
        </div>

        <div className="nutrition-v4-ring__side">
          <p className="nutrition-v4-ring__side-value">
            <span className="tabular-nums">{rightValueLabel}</span>
          </p>
          <p className="nutrition-v4-ring__side-label">{rightLabel}</p>
        </div>
      </div>

      {children}

      <div className="nutrition-v4-toggle" role="group" aria-label="Affichage calories">
        <button
          type="button"
          className={`nutrition-v4-toggle__btn ${mode === 'consumed' ? 'is-active' : ''}`}
          aria-pressed={mode === 'consumed'}
          onClick={() => setMode('consumed')}
        >
          CONSOMMÉ
        </button>
        <button
          type="button"
          className={`nutrition-v4-toggle__btn ${mode === 'remaining' ? 'is-active' : ''}`}
          aria-pressed={mode === 'remaining'}
          onClick={() => setMode('remaining')}
        >
          RESTANT
        </button>
      </div>

      {allowGoalSetup && !hideGoalFigures ? (
        <button
          type="button"
          onClick={onOpenSetup}
          className="ios-press nutrition-v4-ring__define"
          data-testid="define-calorie-goal"
        >
          Définir mon objectif
        </button>
      ) : null}
    </div>
  )
}
