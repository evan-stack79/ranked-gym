import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { vibrate } from '../../utils/haptics'
import { playWheelTickSound } from '../../utils/wheelTickSound'

const STEP = 0.1
/** Fixed row centers relative to mid-band (spec). */
const ROW_YS = [-162, -86, 0, 86, 162] as const
const TICK_MIN_MS = 35
const FRICTION = 0.972
const MIN_VELOCITY = 0.12
const MAX_VELOCITY = 95
const VELOCITY_SCALE = 3.4
const PX_PER_STEP = 86

export interface WeightWheelPickerProps {
  valueKg: number | null
  onChange: (kg: number) => void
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

export function formatWheelKgParts(v: number): { whole: string; dec: string } {
  const [whole, dec = '0'] = roundKg(v).toFixed(1).split('.')
  return { whole: whole!, dec }
}

/**
 * Vertical weight wheel — 5 rows at −162/−86/0/+86/+162, 0.1 kg steps.
 * Empty: first drag seeds mid range (like NumberWheel).
 */
export function WeightWheelPicker({
  valueKg,
  onChange,
  minKg = 35,
  maxKg = 250,
  className = '',
  'aria-label': ariaLabel = 'Poids objectif',
}: WeightWheelPickerProps) {
  const list = useMemo(() => {
    const items: number[] = []
    for (let v = minKg; v <= maxKg + 1e-9; v = roundKg(v + STEP)) {
      items.push(roundKg(v))
    }
    return items
  }, [minKg, maxKg])
  const midIndex = Math.floor(list.length / 2)

  const findIndex = useCallback(
    (v: number | null): number => {
      if (v == null || !Number.isFinite(v)) return -1
      let best = 0
      let bestDist = Infinity
      for (let i = 0; i < list.length; i += 1) {
        const d = Math.abs(list[i]! - v)
        if (d < bestDist) {
          bestDist = d
          best = i
        }
      }
      return best
    },
    [list],
  )

  const offsetForIndex = (i: number) => -i * PX_PER_STEP

  const [offset, setOffset] = useState(() => {
    const idx = findIndex(valueKg)
    return idx < 0 ? 0 : offsetForIndex(idx)
  })
  const offsetRef = useRef(offset)
  const valueRef = useRef(valueKg)
  const dragging = useRef(false)
  const seededFromEmpty = useRef(false)
  const lastY = useRef(0)
  const lastT = useRef(0)
  const velocity = useRef(0)
  const raf = useRef<number | null>(null)
  const lastEmitted = useRef(findIndex(valueKg))
  const lastTickAt = useRef(0)

  useEffect(() => {
    valueRef.current = valueKg
    if (dragging.current) return
    const idx = findIndex(valueKg)
    if (idx < 0) {
      offsetRef.current = 0
      setOffset(0)
      lastEmitted.current = -1
      return
    }
    const next = offsetForIndex(idx)
    offsetRef.current = next
    setOffset(next)
    lastEmitted.current = idx
  }, [valueKg, findIndex])

  const stopRaf = () => {
    if (raf.current != null) {
      cancelAnimationFrame(raf.current)
      raf.current = null
    }
  }

  const fireTick = useCallback(() => {
    const now = performance.now()
    if (now - lastTickAt.current < TICK_MIN_MS) return
    lastTickAt.current = now
    vibrate(8)
    playWheelTickSound()
  }, [])

  const emitIndex = useCallback(
    (idx: number, withFeedback: boolean) => {
      const clamped = Math.min(list.length - 1, Math.max(0, idx))
      const next = list[clamped]!
      if (lastEmitted.current !== clamped) {
        lastEmitted.current = clamped
        if (withFeedback) fireTick()
      }
      if (valueRef.current !== next) onChange(next)
    },
    [fireTick, list, onChange],
  )

  const indexFromOffset = (off: number) => {
    const raw = Math.round(-off / PX_PER_STEP)
    return Math.min(list.length - 1, Math.max(0, raw))
  }

  const seedMidIfEmpty = useCallback(() => {
    if (valueRef.current != null || seededFromEmpty.current) return
    seededFromEmpty.current = true
    const midOff = offsetForIndex(midIndex)
    offsetRef.current = midOff
    setOffset(midOff)
    emitIndex(midIndex, true)
  }, [emitIndex, midIndex])

  const snapToNearest = useCallback(
    (withFeedback: boolean) => {
      const idx = indexFromOffset(offsetRef.current)
      const snapped = offsetForIndex(idx)
      offsetRef.current = snapped
      setOffset(snapped)
      emitIndex(idx, withFeedback)
    },
    [emitIndex, list.length],
  )

  const runMomentum = useCallback(() => {
    stopRaf()
    if (prefersReducedMotion()) {
      snapToNearest(true)
      return
    }
    let v = velocity.current * VELOCITY_SCALE
    if (v > MAX_VELOCITY) v = MAX_VELOCITY
    if (v < -MAX_VELOCITY) v = -MAX_VELOCITY
    velocity.current = v

    const stepFrame = () => {
      if (dragging.current) return
      let speed = velocity.current
      if (Math.abs(speed) < MIN_VELOCITY) {
        snapToNearest(true)
        return
      }
      speed *= FRICTION
      velocity.current = speed
      let next = offsetRef.current + speed
      const minOff = offsetForIndex(list.length - 1)
      const maxOff = offsetForIndex(0)
      if (next > maxOff) {
        next = maxOff
        velocity.current = 0
      } else if (next < minOff) {
        next = minOff
        velocity.current = 0
      }
      offsetRef.current = next
      setOffset(next)
      emitIndex(indexFromOffset(next), true)
      raf.current = requestAnimationFrame(stepFrame)
    }
    raf.current = requestAnimationFrame(stepFrame)
  }, [emitIndex, list.length, snapToNearest])

  useEffect(() => () => stopRaf(), [])

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragging.current = true
    seededFromEmpty.current = false
    stopRaf()
    lastY.current = e.clientY
    lastT.current = performance.now()
    velocity.current = 0
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    const now = performance.now()
    const dy = e.clientY - lastY.current
    const dt = Math.max(1, now - lastT.current)
    if (Math.abs(dy) > 2) seedMidIfEmpty()
    lastY.current = e.clientY
    lastT.current = now
    velocity.current = dy / dt
    let next = offsetRef.current + dy
    const minOff = offsetForIndex(list.length - 1)
    const maxOff = offsetForIndex(0)
    next = Math.min(maxOff, Math.max(minOff, next))
    offsetRef.current = next
    setOffset(next)
    emitIndex(indexFromOffset(next), true)
  }

  const onPointerUp = () => {
    if (!dragging.current) return
    dragging.current = false
    runMomentum()
  }

  const centerIndex = indexFromOffset(offset)
  // Fractional scroll for smooth row motion between snaps
  const frac = offset - offsetForIndex(centerIndex)

  const rows = ROW_YS.map((y, i) => {
    const slot = i - 2
    const valueIndex = centerIndex + slot
    const value = list[valueIndex] ?? null
    return { y: y + frac, slot, value }
  })

  return (
    <div
      className={`rg-weight-wheel ${className}`.trim()}
      data-testid="weight-wheel-picker"
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={minKg}
      aria-valuemax={maxKg}
      aria-valuenow={valueKg ?? undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className="rg-weight-wheel__band" aria-hidden />
      <div className="rg-weight-wheel__stage">
        {rows.map((row) => {
          if (row.value == null) {
            return (
              <div
                key={`empty-${row.slot}`}
                className="rg-weight-wheel__row"
                style={{ transform: `translate(-50%, -50%) translateY(${row.y}px)` }}
              />
            )
          }
          const { whole, dec } = formatWheelKgParts(row.value)
          const sizeClass =
            row.slot === 0
              ? 'rg-weight-wheel__row--center'
              : Math.abs(row.slot) === 1
                ? 'rg-weight-wheel__row--near'
                : 'rg-weight-wheel__row--far'
          return (
            <div
              key={`${row.slot}-${row.value}`}
              className={`rg-weight-wheel__row ${sizeClass}`}
              style={{ transform: `translate(-50%, -50%) translateY(${row.y}px)` }}
            >
              <span className="rg-weight-wheel__whole">{whole}</span>
              <span className="rg-weight-wheel__comma">,</span>
              <span className="rg-weight-wheel__dec">{dec}</span>
              {row.slot === 0 ? <span className="rg-weight-wheel__unit">KG</span> : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
