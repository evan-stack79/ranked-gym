import { useEffect, useRef } from 'react'
import { animate } from 'motion/mini'
import { CheckSquare, Dumbbell, Timer } from 'lucide-react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { getRankFromLevel } from '../../utils/rank'
import { XP_PER_LEVEL } from '../../services/streakService'
import { BRAND_MARK_COMPACT_SRC } from '../brand/BrandMark'

export type BravoShineStats = {
  title: string
  durationMin: number
  volumeKg: number
  prCount: number
  level?: number
  xp?: number
  setCount?: number
  bestSet?: {
    name: string
    weightKg: number
    reps: number
  }
  sessionXp?: number
}

interface BravoShineProps {
  stats: BravoShineStats
  onContinue: () => void
  /** Test override. */
  forceReducedMotion?: boolean
}

const CONFETTI = [
  { left: '8%', top: '12%', rot: -18, dark: false },
  { left: '18%', top: '6%', rot: 24, dark: true },
  { left: '28%', top: '16%', rot: -8, dark: false },
  { left: '38%', top: '4%', rot: 32, dark: true },
  { left: '48%', top: '11%', rot: -22, dark: false },
  { left: '58%', top: '5%', rot: 12, dark: false },
  { left: '68%', top: '14%', rot: -30, dark: true },
  { left: '78%', top: '7%', rot: 18, dark: false },
  { left: '88%', top: '15%', rot: -12, dark: true },
  { left: '12%', top: '28%', rot: 28, dark: true },
  { left: '22%', top: '34%', rot: -16, dark: false },
  { left: '72%', top: '30%', rot: 20, dark: false },
  { left: '82%', top: '36%', rot: -26, dark: true },
  { left: '42%', top: '32%', rot: 8, dark: true },
  { left: '62%', top: '38%', rot: -10, dark: false },
]

/**
 * Fin de séance — « Bravo ! » spring entry + single 1.2 s shine.
 * No calorie copy (TCA-safe).
 */
export function BravoShine({ stats, onContinue, forceReducedMotion }: BravoShineProps) {
  const reducedHook = usePrefersReducedMotion()
  const reduced = forceReducedMotion ?? reducedHook
  const bravoRef = useRef<HTMLHeadingElement>(null)
  const dotRef = useRef<HTMLSpanElement>(null)
  const statsRef = useRef<HTMLDivElement>(null)

  const hasRank =
    typeof stats.level === 'number' &&
    Number.isFinite(stats.level) &&
    typeof stats.xp === 'number' &&
    Number.isFinite(stats.xp)
  const level = hasRank ? Math.max(1, Math.floor(stats.level!)) : 1
  const xp = hasRank ? Math.max(0, Math.floor(stats.xp!)) : 0
  const xpInLevel = xp % XP_PER_LEVEL
  const xpToNext = XP_PER_LEVEL - xpInLevel
  const progress = xpInLevel / XP_PER_LEVEL
  const currentRank = hasRank ? getRankFromLevel(level).label : null
  const nextRank = hasRank ? getRankFromLevel(level + 1).label : null
  const showSessionXp =
    typeof stats.sessionXp === 'number' && Number.isFinite(stats.sessionXp)
  const setCount =
    typeof stats.setCount === 'number' && Number.isFinite(stats.setCount)
      ? Math.max(0, Math.floor(stats.setCount))
      : null

  useEffect(() => {
    const bravo = bravoRef.current
    const dot = dotRef.current
    const statsEl = statsRef.current
    if (!bravo || !dot || !statsEl) return

    let cancelled = false
    const timers: number[] = []

    const run = async () => {
      if (reduced) {
        await animate(bravo, { opacity: 1 }, { duration: 0.2 })
        if (cancelled) return
        dot.style.transform = 'scaleX(1)'
        await animate(statsEl, { opacity: 1 }, { duration: 0.2 })
        return
      }

      animate(
        bravo,
        { opacity: [0, 1], transform: ['scale(0.94)', 'scale(1)'] },
        { type: 'spring', visualDuration: 0.3, bounce: 0.25 },
      )
      await new Promise<void>((r) => {
        timers.push(window.setTimeout(r, 250))
      })
      if (cancelled) return

      animate(
        dot,
        { transform: ['scaleX(0)', 'scaleX(1)'] },
        { duration: 0.3, ease: [0.23, 1, 0.32, 1] },
      )
      bravo.classList.add('rg-bravo-shine')

      await new Promise<void>((r) => {
        timers.push(window.setTimeout(r, 500))
      })
      if (cancelled) return

      animate(
        statsEl,
        { opacity: [0, 1], transform: ['translateY(8px)', 'translateY(0)'] },
        { duration: 0.3, ease: [0.23, 1, 0.32, 1] },
      )
    }

    void run()

    return () => {
      cancelled = true
      for (const id of timers) window.clearTimeout(id)
      bravo.classList.remove('rg-bravo-shine')
    }
  }, [reduced])

  return (
    <div
      className="rg-bravo fixed inset-0 z-[9999] flex h-[100dvh] w-screen flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Séance terminée"
      data-rg-bravo-shine
      data-rg-motion={reduced ? 'reduced' : 'on'}
    >
      <div className="rg-bravo__rays" aria-hidden />
      {CONFETTI.map((c, i) => (
        <span
          key={i}
          className={`rg-bravo__confetti ${c.dark ? 'is-dark' : ''}`}
          style={{ left: c.left, top: c.top, transform: `rotate(${c.rot}deg)` }}
          aria-hidden
        />
      ))}

      <div
        className="relative z-[1] flex flex-1 flex-col items-center px-5 text-center"
        style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}
      >
        <p className="rg-bravo__eyebrow">Séance terminée</p>
        <h1
          ref={bravoRef}
          className="rg-bravo-title rg-bravo__headline"
          style={{ opacity: 0 }}
        >
          Bravo&nbsp;!
        </h1>
        <span
          ref={dotRef}
          className="sr-only"
          style={{ transform: 'scaleX(0)', transformOrigin: 'center' }}
          aria-hidden
        />

        <div className="rg-bravo__emblem-wrap mt-4">
          <span className="rg-bravo__hex rg-bravo__hex--a" aria-hidden />
          <span className="rg-bravo__hex rg-bravo__hex--b" aria-hidden />
          <svg
            className="rg-bravo__shield"
            width="130"
            height="147"
            viewBox="0 0 130 147"
            aria-hidden
          >
            <defs>
              <linearGradient id="rg-bravo-shield-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34373a" />
                <stop offset="100%" stopColor="#1d1f20" />
              </linearGradient>
            </defs>
            <path
              d="M65 4 L122 24 V78 C122 112 96 136 65 143 C34 136 8 112 8 78 V24 Z"
              fill="url(#rg-bravo-shield-fill)"
              stroke="#ffffff"
              strokeWidth="5"
            />
            <path
              d="M42 108 L65 122 L88 108"
              fill="none"
              stroke="#ff0702"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M48 98 L65 108 L82 98"
              fill="none"
              stroke="#ff0702"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <img
            src={BRAND_MARK_COMPACT_SRC}
            alt=""
            className="rg-bravo__panther"
            width={64}
            height={64}
            draggable={false}
          />
        </div>

        {showSessionXp ? (
          <p className="rg-bravo__xp-pill">+{Math.floor(stats.sessionXp!)} XP</p>
        ) : null}

        {hasRank && currentRank && nextRank ? (
          <div className="rg-bravo__rank mt-4 w-full max-w-[320px]">
            <div className="rg-bravo__rank-labels">
              <span>{currentRank}</span>
              <span>{nextRank}</span>
            </div>
            <div className="rg-bravo__rank-track" aria-hidden>
              <span style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }} />
            </div>
            <p className="rg-bravo__rank-hint">
              {xpToNext} XP avant le niveau {level + 1}
            </p>
          </div>
        ) : null}

        <div
          ref={statsRef}
          className="rg-bravo__cards mt-6"
          style={{ opacity: 0 }}
        >
          <div className="rg-bravo__card rg-bravo__card--left">
            <Dumbbell className="h-[22px] w-[22px]" strokeWidth={2} aria-hidden />
            <b>{Math.round(stats.volumeKg).toLocaleString('fr-FR')} kg</b>
            <span>VOLUME</span>
          </div>
          <div className="rg-bravo__card rg-bravo__card--center">
            <Timer className="h-[22px] w-[22px]" strokeWidth={2} aria-hidden />
            <b>
              {stats.durationMin}&nbsp;min
            </b>
            <span>DURÉE</span>
          </div>
          <div className="rg-bravo__card rg-bravo__card--right">
            <CheckSquare className="h-[22px] w-[22px]" strokeWidth={2} aria-hidden />
            <b>{setCount == null ? '' : setCount}</b>
            <span>SÉRIE</span>
          </div>
        </div>

        {stats.bestSet ? (
          <p className="rg-bravo__best mt-5">
            Meilleure série · {stats.bestSet.name} {Math.round(stats.bestSet.weightKg)} kg ×{' '}
            {stats.bestSet.reps}
          </p>
        ) : null}
      </div>

      <div
        className="relative z-[1] flex flex-col items-center gap-3 px-6"
        style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          onClick={onContinue}
          className="rg-bravo__continue ios-press"
        >
          Continuer
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="rg-bravo__share ios-press"
        >
          Partager ma séance
        </button>
      </div>
    </div>
  )
}
