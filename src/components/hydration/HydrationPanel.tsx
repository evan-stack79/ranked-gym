import { useCallback, useEffect, useMemo, useState } from 'react'
import { Droplets } from 'lucide-react'
import { localDayKey } from '../../shared/hydration'
import { hydrationDayKeyForHv } from '../../services/horairesVariables/waterDay'
import { HV_WATER_DAY_PHRASE } from '../../horaires-variables/constants'
import { isHvModeActive } from '../../services/horairesVariables/storage'
import {
  addHydrationEntry,
  fallbackHydrationHistory,
  fetchHydrationToday,
  flushHydrationPendingQueue,
  HYDRATION_CHANGED_EVENT,
  onHydrationAccountChanged,
  type HydrationToday,
  undoLastHydrationEntry,
} from '../../services/hydration/hydrationService'
import { loadBottleShapeUrl } from '../../services/hydration/bottleShapeStorage'
import {
  getMemorizedRemainingMl,
  hasMemorizedRemainingMl,
  setMemorizedRemainingMl,
} from '../../services/hydration/containerLevelStorage'
import { getCalorieProfile } from '../../services/nutritionStorage'
import { isMinorOrUnknownAge } from '../../services/nutritionSafetyRules'
import { useAuth } from '../../context/AuthContext'
import { BottleFlowV3, type BottleFlowCommit } from './BottleFlowV3'
import {
  bottleScreenLabelForMode,
  capacityForMode,
  kindForMode,
} from '../../utils/hydrationModeDisplay'
import { HydrationConseilCard } from './HydrationConseilCard'
import type { HydrationDay, HydrationSex } from '../../hydration-week-engine'

/** Bouteille SVG maquette v4 — remplissage = drunkMl / goalMl. */
function NutritionBottleSvg({ fillRatio }: { fillRatio: number }) {
  const ratio = Math.min(1, Math.max(0, fillRatio))
  const liquidTop = 118 - ratio * 86
  const waveY = liquidTop
  return (
    <svg
      className="nutrition-v4-eau__bottle"
      width="92"
      height="128"
      viewBox="0 0 92 128"
      aria-hidden
    >
      <defs>
        <linearGradient id="nutrition-v4-eau-liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff2a24" />
          <stop offset="100%" stopColor="#c90400" />
        </linearGradient>
        <clipPath id="nutrition-v4-eau-body">
          <path d="M28 28 h36 v8 c10 6 14 16 14 28 v46 c0 10-8 18-18 18 H32 c-10 0-18-8-18-18 V64 c0-12 4-22 14-28 V28 z" />
        </clipPath>
        <filter id="nutrition-v4-eau-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect x="34" y="8" width="24" height="12" rx="3" fill="#3b3d40" />
      <path
        d="M28 28 h36 v8 c10 6 14 16 14 28 v46 c0 10-8 18-18 18 H32 c-10 0-18-8-18-18 V64 c0-12 4-22 14-28 V28 z"
        fill="rgba(29,31,32,0.55)"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="2"
      />
      {ratio > 0.01 ? (
        <g clipPath="url(#nutrition-v4-eau-body)" filter="url(#nutrition-v4-eau-glow)">
          <path
            d={`M10 ${waveY + 6}
              C 28 ${waveY - 4}, 44 ${waveY + 10}, 82 ${waveY}
              L 82 128 L 10 128 Z`}
            fill="url(#nutrition-v4-eau-liquid)"
          />
        </g>
      ) : null}
    </svg>
  )
}

interface HydrationPanelProps {
  onOpenSettings?: () => void
  className?: string
}

/**
 * Nutrition › Hydratation v3 —
 * carte Eau → plein écran (niveau mémorisé → boire ; sinon régler).
 */
export function HydrationPanel({ onOpenSettings, className = '' }: HydrationPanelProps) {
  const { user } = useAuth()
  const [today, setToday] = useState<HydrationToday | null>(null)
  const [weekHistory, setWeekHistory] = useState<Array<{ dayKey: string; drunkMl: number }>>([])
  const [shapeUrl, setShapeUrl] = useState<string | null>(null)
  const [flowOpen, setFlowOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [levelTick, setLevelTick] = useState(0)
  const minorLocked = isMinorOrUnknownAge(getCalorieProfile().age)
  const userId = user?.id ?? null

  useEffect(() => {
    onHydrationAccountChanged(userId)
  }, [userId])

  const refresh = useCallback(async () => {
    const dayKey = isHvModeActive() ? hydrationDayKeyForHv() : localDayKey()
    const data = await fetchHydrationToday(dayKey)
    setToday(data)
    try {
      setWeekHistory(fallbackHydrationHistory(data.dayKey, userId))
    } catch {
      setWeekHistory([])
    }
    if (data.effectiveVisualMode === 'my_bottle' && data.myBottleHasShape) {
      setShapeUrl(await loadBottleShapeUrl())
    } else {
      setShapeUrl(null)
    }
  }, [userId])

  useEffect(() => {
    void refresh()
    void flushHydrationPendingQueue().then(() => refresh())
    const onChange = () => {
      void refresh()
    }
    const onOnline = () => {
      void flushHydrationPendingQueue().then(() => refresh())
    }
    window.addEventListener(HYDRATION_CHANGED_EVENT, onChange)
    window.addEventListener('online', onOnline)
    window.addEventListener('focus', onChange)
    return () => {
      window.removeEventListener(HYDRATION_CHANGED_EVENT, onChange)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('focus', onChange)
    }
  }, [refresh])

  const visualMode = today?.effectiveVisualMode ?? 'classic_2l'
  const myBottleMode = visualMode === 'my_bottle' && Boolean(shapeUrl)
  const kind = kindForMode(visualMode)
  const capacityMl = capacityForMode(visualMode, today?.myBottleVolumeMl)
  const bottleLabel = bottleScreenLabelForMode(visualMode)

  const memorized = useMemo(() => {
    void levelTick
    return {
      has: hasMemorizedRemainingMl(kind, userId),
      remaining: getMemorizedRemainingMl(kind, capacityMl, userId),
    }
  }, [kind, capacityMl, userId, levelTick])

  const handleCommit = useCallback(
    async (commit: BottleFlowCommit) => {
      if (!today || busy) return
      setBusy(true)
      try {
        const next = await addHydrationEntry({
          amountMl: commit.amountMl,
          source: 'slider',
          clientId: commit.clientId,
          userId,
        })
        setToday(next)
        setMemorizedRemainingMl(kind, commit.remainingAfterMl, capacityMl, userId)
        setLevelTick((n) => n + 1)
      } finally {
        setBusy(false)
      }
    },
    [today, busy, userId, kind, capacityMl],
  )

  const handleUndoCommit = useCallback(
    async (args: { amountMl: number; restoreRemainingMl: number }) => {
      setBusy(true)
      try {
        const next = await undoLastHydrationEntry(today?.dayKey ?? localDayKey())
        setToday(next)
        setMemorizedRemainingMl(kind, args.restoreRemainingMl, capacityMl, userId)
        setLevelTick((n) => n + 1)
      } finally {
        setBusy(false)
      }
    },
    [today?.dayKey, kind, capacityMl, userId],
  )

  const handleQuickAdd250 = useCallback(async () => {
    if (busy) return
    setBusy(true)
    try {
      const next = await addHydrationEntry({
        amountMl: 250,
        source: 'glass',
        userId,
      })
      setToday(next)
    } finally {
      setBusy(false)
    }
  }, [busy, userId])

  if (!today) {
    return (
      <section
        className={`nutrition-v4-eau ${className}`}
        data-hydration-panel="loading"
        data-testid="nutrition-eau-card"
      >
        <p className="nutrition-v4-eau__loading">Chargement…</p>
      </section>
    )
  }

  const goalMl = today.goalMl
  const remainingMl = Math.max(0, today.remainingMl ?? goalMl - today.drunkMl)
  const progress = goalMl > 0 ? Math.min(1, today.drunkMl / goalMl) : 0
  const pctOfGoal = goalMl > 0 ? Math.round((today.drunkMl / goalMl) * 100) : 0
  const profile = getCalorieProfile()
  const age = profile.age
  const sex: HydrationSex = profile.sex === 'female' ? 'female' : 'male'
  // Build 7-day window from local history. Two synthetic entries per day with volume
  // so the tip engine treats the day as « saisi » (≥2 entries) without inventing timestamps.
  const historyRows =
    weekHistory.length > 0
      ? weekHistory
      : [{ dayKey: today.dayKey, drunkMl: today.drunkMl }]
  const conseilDays: HydrationDay[] = historyRows.map((row, i) => {
    const vol = Math.max(0, row.drunkMl) / 1000
    const entries =
      vol > 0
        ? [
            { hour: 10, volumeL: vol / 2, kind: 'eau' },
            { hour: 16, volumeL: vol / 2, kind: 'eau' },
          ]
        : []
    return { dayIndex: i, entries }
  })

  return (
    <>
      <section
        className={`nutrition-v4-eau ${className}`}
        data-hydration-panel="1"
        data-hydration-mode={visualMode}
        data-hydration-v3="b"
        data-testid="nutrition-eau-card"
        aria-label="Eau"
      >
        {isHvModeActive() ? (
          <p className="nutrition-v4-eau__hv" data-hv-water-day>
            {HV_WATER_DAY_PHRASE}
          </p>
        ) : null}
        <div className="nutrition-v4-eau__row">
          <div className="nutrition-v4-eau__left">
            <button
              type="button"
              className="ios-press nutrition-v4-eau__drop"
              onClick={() => (onOpenSettings && !minorLocked ? onOpenSettings() : setFlowOpen(true))}
              data-hydration-settings={onOpenSettings && !minorLocked ? '' : undefined}
              aria-label={
                onOpenSettings && !minorLocked ? 'Changer de bouteille' : 'Ouvrir l’eau'
              }
            >
              <Droplets size={18} strokeWidth={1.75} aria-hidden />
            </button>
            <p className="nutrition-v4-eau__amount">
              <span className="nutrition-v4-eau__ml tabular-nums" data-hydration-drunk>
                {Math.round(remainingMl).toLocaleString('fr-FR')}
              </span>
              <span className="nutrition-v4-eau__ml-unit"> ml restants</span>
            </p>
            <p className="nutrition-v4-eau__pct">{pctOfGoal} % de l’objectif</p>
            <button
              type="button"
              onClick={() => void handleQuickAdd250()}
              disabled={busy}
              className="ios-press nutrition-v4-eau__add250"
              data-hydration-ajouter
            >
              + 250 ml
            </button>
          </div>
          <button
            type="button"
            className="ios-press nutrition-v4-eau__bottle-btn"
            onClick={() => setFlowOpen(true)}
            data-hydration-eau-card
            aria-label="Ajuster le niveau d’eau"
          >
            <NutritionBottleSvg fillRatio={progress} />
          </button>
        </div>
      </section>

      <HydrationConseilCard age={age} sex={sex} days={conseilDays} />

      <BottleFlowV3
        open={flowOpen}
        onClose={() => setFlowOpen(false)}
        capacityMl={capacityMl}
        kind={kind}
        title={bottleLabel}
        shapeUrl={myBottleMode ? shapeUrl : null}
        initialRemainingMl={memorized.remaining}
        hasMemorizedLevel={memorized.has}
        busy={busy}
        goalMl={goalMl}
        onCommitDrunk={handleCommit}
        onUndoCommit={handleUndoCommit}
        onMarkBottleRefilled={() => {
          setMemorizedRemainingMl(kind, capacityMl, capacityMl, userId)
          setLevelTick((n) => n + 1)
        }}
        onConfirmLevel={(ml) => {
          setMemorizedRemainingMl(kind, ml, capacityMl, userId)
          setLevelTick((n) => n + 1)
        }}
      />
    </>
  )
}
