import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  KG_PER_LB,
  WEIGHT_KG_MAX,
  WEIGHT_KG_MIN,
  clampWeightKg,
  kgToLbDisplay,
  lbToKgStorage,
} from '../../services/nutritionSafetyRules'
import { vibrate } from '../../utils/haptics'
import { playWheelTickSound } from '../../utils/wheelTickSound'

const RADIUS = 440
const DEG_PER_STEP = 1.75
const KG_STEP = 0.1
/** Arc length ≈ 13.4 px per 0.1 kg. */
const PX_PER_KG_STEP = (RADIUS * Math.PI * DEG_PER_STEP) / 180
const PX_PER_LB = PX_PER_KG_STEP / KG_STEP / KG_PER_LB
const TICK_MIN_MS = 35
const VISIBLE_HALF_DEG = 42

export type ArcWeightUnit = 'kg' | 'lb'

export interface ArcWeightRulerProps {
  valueKg: number | null
  onChange: (kg: number) => void
  unit: ArcWeightUnit
  minKg?: number
  maxKg?: number
  className?: string
  'aria-label'?: string
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function roundKg(v: number): number {
  return Math.round(v * 10) / 10
}

function snapKg(v: number, min: number, max: number): number {
  return clampWeightKg(roundKg(Math.min(max, Math.max(min, v))))
}

/** French display: « 77,1 » / integer lb. */
export function formatArcWeight(v: number, unit: ArcWeightUnit): string {
  if (!Number.isFinite(v)) return '—'
  if (unit === 'lb') return String(Math.round(v))
  const rounded = roundKg(v)
  return rounded.toFixed(1).replace('.', ',')
}

/**
 * Arc weight ruler — fixed red needle, ticks scroll under it.
 * Empty value: first drag seeds mid range (140 kg), like NumberWheel.
 */
export function ArcWeightRuler({
  valueKg,
  onChange,
  unit,
  minKg = WEIGHT_KG_MIN,
  maxKg = WEIGHT_KG_MAX,
  className = '',
  'aria-label': ariaLabel = 'Poids',
}: ArcWeightRulerProps) {
  const midKg = roundKg((minKg + maxKg) / 2)

  const [visualKg, setVisualKg] = useState(() =>
    valueKg == null ? midKg : snapKg(valueKg, minKg, maxKg),
  )
  const visualKgRef = useRef(visualKg)
  const valueRef = useRef(valueKg)
  const seededFromEmpty = useRef(false)
  const dragging = useRef(false)
  const lastX = useRef(0)
  const lastEmitted = useRef(valueKg == null ? -1 : snapKg(valueKg, minKg, maxKg))
  const lastTickAt = useRef(0)
  const accumPx = useRef(0)

  useEffect(() => {
    valueRef.current = valueKg
    if (dragging.current) return
    if (valueKg == null) return
    const next = snapKg(valueKg, minKg, maxKg)
    visualKgRef.current = next
    setVisualKg(next)
    lastEmitted.current = next
  }, [valueKg, minKg, maxKg])

  const fireTick = useCallback(() => {
    const now = performance.now()
    if (now - lastTickAt.current < TICK_MIN_MS) return
    lastTickAt.current = now
    vibrate(8)
    playWheelTickSound()
  }, [])

  const emitKg = useCallback(
    (kg: number, withFeedback: boolean) => {
      const next = snapKg(kg, minKg, maxKg)
      visualKgRef.current = next
      setVisualKg(next)
      if (lastEmitted.current !== next) {
        lastEmitted.current = next
        if (withFeedback) fireTick()
      }
      if (valueRef.current !== next) onChange(next)
    },
    [fireTick, minKg, maxKg, onChange],
  )

  const seedMidIfEmpty = useCallback(() => {
    if (valueRef.current != null || seededFromEmpty.current) return
    seededFromEmpty.current = true
    emitKg(midKg, true)
  }, [emitKg, midKg])

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragging.current = true
    seededFromEmpty.current = false
    lastX.current = e.clientX
    accumPx.current = 0
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    const dx = e.clientX - lastX.current
    lastX.current = e.clientX
    if (Math.abs(dx) < 0.5 && valueRef.current == null && !seededFromEmpty.current) return
    if (valueRef.current == null && !seededFromEmpty.current) seedMidIfEmpty()

    // Drag right → lower weight (ticks move right under fixed needle).
    accumPx.current += -dx
    const withFeedback = !prefersReducedMotion()
    if (unit === 'kg') {
      while (accumPx.current >= PX_PER_KG_STEP) {
        accumPx.current -= PX_PER_KG_STEP
        emitKg(visualKgRef.current + KG_STEP, withFeedback)
      }
      while (accumPx.current <= -PX_PER_KG_STEP) {
        accumPx.current += PX_PER_KG_STEP
        emitKg(visualKgRef.current - KG_STEP, withFeedback)
      }
    } else {
      while (accumPx.current >= PX_PER_LB) {
        accumPx.current -= PX_PER_LB
        emitKg(lbToKgStorage(kgToLbDisplay(visualKgRef.current) + 1), withFeedback)
      }
      while (accumPx.current <= -PX_PER_LB) {
        accumPx.current += PX_PER_LB
        emitKg(lbToKgStorage(kgToLbDisplay(visualKgRef.current) - 1), withFeedback)
      }
    }
  }

  const onPointerUp = () => {
    dragging.current = false
    accumPx.current = 0
  }

  const selected = valueKg == null ? visualKg : snapKg(valueKg, minKg, maxKg)
  const ticks = useMemo(() => {
    const items: Array<{
      weight: number
      label: string | null
      kind: 'small' | 'half' | 'full'
      angle: number
    }> = []
    const minAngle = -VISIBLE_HALF_DEG
    const maxAngle = VISIBLE_HALF_DEG
    if (unit === 'kg') {
      const start = Math.floor((selected - 3) * 10) / 10
      const end = selected + 3
      for (let w = start; w <= end + 1e-9; w = roundKg(w + KG_STEP)) {
        const angle = ((w - selected) / KG_STEP) * DEG_PER_STEP
        if (angle < minAngle || angle > maxAngle) continue
        const tenths = Math.round(w * 10)
        let kind: 'small' | 'half' | 'full' = 'small'
        if (tenths % 10 === 0) kind = 'full'
        else if (tenths % 5 === 0) kind = 'half'
        items.push({
          weight: w,
          label: kind === 'full' ? String(Math.round(w)) : null,
          kind,
          angle,
        })
      }
    } else {
      const selLb = kgToLbDisplay(selected)
      for (let lb = selLb - 8; lb <= selLb + 8; lb += 1) {
        const angle = (lb - selLb) * DEG_PER_STEP * 2
        if (angle < minAngle || angle > maxAngle) continue
        items.push({ weight: lb, label: String(lb), kind: 'full', angle })
      }
    }
    return items
  }, [selected, unit])

  const vbW = 390
  const vbH = 160
  const cx = vbW / 2
  const apexY = 100
  const cy = apexY + RADIUS

  return (
    <div
      className={`rg-arc-ruler ${className}`.trim()}
      data-testid="arc-weight-ruler"
      aria-label={ariaLabel}
      aria-valuemin={minKg}
      aria-valuemax={maxKg}
      aria-valuenow={valueKg ?? undefined}
      role="slider"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <svg
        className="rg-arc-ruler__svg"
        viewBox={`0 0 ${vbW} ${vbH}`}
        width="100%"
        height="160"
        aria-hidden
      >
        <defs>
          <linearGradient id="rg-arc-fade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1d1f20" stopOpacity="1" />
            <stop offset="18%" stopColor="#1d1f20" stopOpacity="0" />
            <stop offset="82%" stopColor="#1d1f20" stopOpacity="0" />
            <stop offset="100%" stopColor="#1d1f20" stopOpacity="1" />
          </linearGradient>
        </defs>

        {ticks.map((t) => {
          const rad = (t.angle * Math.PI) / 180
          const len = t.kind === 'full' ? 60 : t.kind === 'half' ? 40 : 20
          const stroke = t.kind === 'full' ? 2.5 : 2
          const opacity = t.kind === 'full' ? 0.55 : t.kind === 'half' ? 0.45 : 0.35
          const x1 = cx + RADIUS * Math.sin(rad)
          const y1 = cy - RADIUS * Math.cos(rad)
          const x2 = cx + (RADIUS + len) * Math.sin(rad)
          const y2 = cy - (RADIUS + len) * Math.cos(rad)
          const lx = cx + (RADIUS + len + 14) * Math.sin(rad)
          const ly = cy - (RADIUS + len + 14) * Math.cos(rad)
          return (
            <g key={`${unit}-${t.kind}-${t.weight}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={`rgba(255,255,255,${opacity})`}
                strokeWidth={stroke}
                strokeLinecap="round"
              />
              {t.label != null && Math.abs(t.angle) > 2 ? (
                <text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="rgba(255,255,255,0.45)"
                  fontSize="16"
                  fontFamily="Barlow Condensed, Arial Narrow, sans-serif"
                  fontWeight="700"
                >
                  {t.label}
                </text>
              ) : null}
            </g>
          )
        })}

        <line
          x1={cx}
          y1={apexY + 4}
          x2={cx}
          y2={apexY - 92}
          stroke="rgba(255,7,2,0.10)"
          strokeWidth={18}
          strokeLinecap="round"
        />
        <line
          x1={cx}
          y1={apexY + 4}
          x2={cx}
          y2={apexY - 92}
          stroke="rgba(255,7,2,0.18)"
          strokeWidth={11}
          strokeLinecap="round"
        />
        <line
          x1={cx}
          y1={apexY + 4}
          x2={cx}
          y2={apexY - 92}
          stroke="#ff0702"
          strokeWidth={4}
          strokeLinecap="round"
        />

        <rect x="0" y="0" width={vbW} height={vbH} fill="url(#rg-arc-fade)" pointerEvents="none" />
      </svg>
    </div>
  )
}
