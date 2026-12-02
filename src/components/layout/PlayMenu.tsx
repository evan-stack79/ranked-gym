import { Dumbbell, HeartPulse, Moon, Salad } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import type { TabId } from '../../types'

const condensed = "font-['Barlow_Condensed']"

type PlayTileId = 'sleep' | 'bpm' | 'session' | 'nutrition'

/** Bottom row first (near thumb), then top — 40 ms stagger on open. */
const STAGGER: Record<PlayTileId, number> = {
  session: 0,
  nutrition: 1,
  sleep: 2,
  bpm: 3,
}

type PlayMenuProps = {
  open: boolean
  hasActiveWorkout?: boolean
  onClose: () => void
  onStartTraining: () => void
  onTabChange: (tab: TabId) => void
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return reduced
}

function PlayTile({
  id,
  label,
  icon,
  suggested,
  dimmed,
  badge,
  visible,
  reducedMotion,
  closing,
  onSelect,
}: {
  id: PlayTileId
  label: string
  icon: ReactNode
  suggested?: boolean
  dimmed?: boolean
  badge?: string
  visible: boolean
  reducedMotion: boolean
  closing: boolean
  onSelect: () => void
}) {
  const step = STAGGER[id]
  const openDelay = reducedMotion ? 0 : step * 40
  const closeDelay = reducedMotion ? 0 : (3 - step) * 20
  const delay = closing ? closeDelay : openDelay
  const durationMs = closing ? (reducedMotion ? 120 : 140) : reducedMotion ? 160 : 220

  return (
    <button
      type="button"
      data-play-tile={id}
      onClick={onSelect}
      className={`flex h-28 flex-col items-center justify-center gap-2.5 rounded-rg-card border border-white/10 bg-rg-card shadow-[0_10px_28px_rgb(0_0_0_/_0.35)] transition-[transform,opacity] ease-out active:scale-95 motion-reduce:transition-opacity ${
        suggested ? 'ring-2 ring-rg-red' : ''
      } ${dimmed ? 'opacity-40' : ''} ${
        visible
          ? 'translate-y-0 opacity-100'
          : reducedMotion
            ? 'translate-y-0 opacity-0'
            : 'translate-y-4 opacity-0'
      }`}
      style={{
        transitionDuration: `${durationMs}ms`,
        transitionDelay: `${delay}ms`,
      }}
    >
      <span className="flex size-11 items-center justify-center rounded-2xl bg-white/5">
        {icon}
      </span>
      <span
        className={`${condensed} text-[24px] font-black uppercase leading-none tracking-[0.06em] text-rg-white`}
      >
        {label}
      </span>
      {badge ? (
        <span
          className={`${condensed} text-rg-micro font-black uppercase tracking-[0.06em] text-rg-white`}
        >
          {badge}
        </span>
      ) : null}
    </button>
  )
}

export function PlayMenu({
  open,
  hasActiveWorkout = false,
  onClose,
  onStartTraining,
  onTabChange,
}: PlayMenuProps) {
  const reducedMotion = usePrefersReducedMotion()
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)
  const closing = mounted && !open

  useEffect(() => {
    if (open) {
      setMounted(true)
      const id = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setVisible(true))
      })
      return () => window.cancelAnimationFrame(id)
    }
    setVisible(false)
    if (!mounted) return
    const ms = reducedMotion ? 160 : 220
    const t = window.setTimeout(() => setMounted(false), ms)
    return () => window.clearTimeout(t)
  }, [open, mounted, reducedMotion])

  if (!mounted) return null

  const veilDuration = closing ? (reducedMotion ? 120 : 140) : reducedMotion ? 160 : 200

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[60]"
      data-play-menu={visible ? 'open' : 'closing'}
      aria-hidden={!visible}
    >
      <button
        type="button"
        aria-label="Fermer le menu"
        data-play-menu-veil
        onClick={onClose}
        className={`pointer-events-auto absolute inset-0 bg-rg-black/70 backdrop-blur-[7px] transition-opacity ease-out ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transitionDuration: `${veilDuration}ms` }}
      />

      <div
        className="pointer-events-none absolute inset-x-4 grid grid-cols-2 gap-3"
        style={{
          bottom:
            'calc(var(--app-bottom-nav) + var(--app-safe-area-bottom, env(safe-area-inset-bottom, 0px)) + 26px)',
        }}
        data-play-menu-grid
      >
        <div className="pointer-events-auto contents">
          <PlayTile
            id="sleep"
            label="Sommeil"
            icon={<Moon className="size-[26px] text-rg-white" strokeWidth={1.75} aria-hidden="true" />}
            visible={visible}
            reducedMotion={reducedMotion}
            closing={closing}
            onSelect={() => {
              onClose()
              onTabChange('sleep')
            }}
          />
          <PlayTile
            id="bpm"
            label="Bpm"
            icon={
              <HeartPulse
                className="size-[26px] text-rg-white"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            }
            visible={visible}
            reducedMotion={reducedMotion}
            closing={closing}
            onSelect={onClose}
          />
          <PlayTile
            id="session"
            label="Séance"
            icon={
              <Dumbbell className="size-[26px] text-rg-white" strokeWidth={1.75} aria-hidden="true" />
            }
            suggested={!hasActiveWorkout}
            dimmed={hasActiveWorkout}
            badge={hasActiveWorkout ? 'En cours' : undefined}
            visible={visible}
            reducedMotion={reducedMotion}
            closing={closing}
            onSelect={() => {
              onClose()
              onStartTraining()
            }}
          />
          <PlayTile
            id="nutrition"
            label="Repas"
            icon={<Salad className="size-[26px] text-rg-white" strokeWidth={1.75} aria-hidden="true" />}
            visible={visible}
            reducedMotion={reducedMotion}
            closing={closing}
            onSelect={() => {
              onClose()
              onTabChange('nutrition')
            }}
          />
        </div>
      </div>
    </div>
  )
}
