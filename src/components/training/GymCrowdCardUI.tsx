import { ChevronRight } from 'lucide-react'

const condensed = "font-['Barlow_Condensed']"

export type GymCrowdLevel = 'calme' | 'moyenne' | 'pointe'

export type GymCrowdCardUIProps =
  | { state: 'loading' }
  | { state: 'error'; onRetry: () => void }
  | { state: 'empty'; onChooseGym: () => void }
  | {
      state: 'ready'
      gymName: string
      level: GymCrowdLevel
      activeCount: number | null
      onOpenMaps: () => void
      onEditGym: () => void
    }

const levelCopy: Record<GymCrowdLevel, { label: string; className: string }> = {
  calme: { label: 'CRÉNEAU CALME', className: 'text-rg-white' },
  moyenne: { label: 'AFFLUENCE MOYENNE', className: 'text-rg-white' },
  pointe: { label: 'HEURE DE POINTE', className: 'text-rg-red' },
}

const redPillClass = `${condensed} flex shrink-0 items-center gap-1 rounded-full bg-rg-red px-4 py-1.5 text-sm font-black uppercase tracking-wider text-rg-white shadow-[0_4px_12px_rgba(255,7,2,0.35)]`

function formatActiveCount(count: number | null): string {
  if (count == null) return '—'
  return String(count).padStart(2, '0')
}

export function GymCrowdCardUI(props: GymCrowdCardUIProps) {
  if (props.state === 'loading') {
    return (
      <section
        aria-label="Affluence salle"
        aria-busy="true"
        className="flex flex-col gap-3 rounded-rg-card bg-rg-card p-rg-card"
      >
        <div className="flex flex-col gap-rg-stack">
          <div className="h-3 w-1/3 animate-pulse rounded-rg-btn bg-rg-white/10 motion-reduce:animate-none" />
          <div className="h-5 w-4/5 animate-pulse rounded-rg-btn bg-rg-white/10 motion-reduce:animate-none" />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="h-3 w-1/2 animate-pulse rounded-rg-btn bg-rg-white/10 motion-reduce:animate-none" />
          <div
            className="h-8 w-28 shrink-0 rounded-full bg-rg-white/10"
            aria-hidden="true"
          />
        </div>
      </section>
    )
  }

  if (props.state === 'error') {
    return (
      <section
        aria-label="Affluence salle"
        className="flex items-center justify-between gap-3 rounded-rg-card bg-rg-card p-rg-card"
      >
        <div className="min-w-0">
          <p className="text-rg-micro uppercase tracking-widest text-rg-muted">
            AFFLUENCE SALLE
          </p>
          <p className="mt-rg-day text-rg-muted">Affluence indisponible.</p>
        </div>
        <button
          type="button"
          onClick={props.onRetry}
          className={`${condensed} rounded-full bg-rg-white/15 px-4 py-1.5 text-sm font-black uppercase tracking-wider text-rg-white`}
        >
          RÉESSAYER
        </button>
      </section>
    )
  }

  if (props.state === 'empty') {
    return (
      <section
        aria-label="Affluence salle"
        className="flex flex-col rounded-rg-card bg-rg-card p-rg-card"
      >
        <p className="text-rg-micro uppercase tracking-widest text-rg-muted">
          AFFLUENCE SALLE
        </p>
        <p
          className={`${condensed} mt-rg-day text-2xl font-black uppercase leading-none text-rg-white`}
        >
          AUCUNE SALLE
        </p>
        <p className="mt-rg-day text-rg-muted">
          Choisis ta salle pour voir l&apos;affluence.
        </p>
        <div className="mt-3 flex items-center justify-end gap-3">
          <button type="button" onClick={props.onChooseGym} className={redPillClass}>
            CHOISIR MA SALLE
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    )
  }

  const slot = levelCopy[props.level]

  return (
    <section
      aria-label="Affluence salle"
      className="flex flex-col rounded-rg-card bg-rg-card p-rg-card"
    >
      <p className="text-rg-micro uppercase tracking-widest text-rg-muted">
        AFFLUENCE SALLE
      </p>
      <button
        type="button"
        onClick={props.onEditGym}
        aria-label="Changer de salle"
        className={`${condensed} mt-rg-day w-full text-left text-2xl font-black uppercase leading-none text-rg-white`}
      >
        {props.gymName}
      </button>

      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="min-w-0 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p
            className={`${condensed} text-rg-label font-black uppercase tracking-widest ${slot.className}`}
          >
            {slot.label}
          </p>
          <p className="flex items-baseline gap-rg-day">
            <span
              className={`${condensed} text-rg-num font-black tabular-nums text-rg-white`}
            >
              {formatActiveCount(props.activeCount)}
            </span>
            <span className="text-rg-micro uppercase text-rg-muted">EN SÉANCE</span>
          </p>
        </div>
        <button
          type="button"
          onClick={props.onOpenMaps}
          aria-label="Ouvrir l'affluence en direct sur Google Maps"
          className={redPillClass}
        >
          MAPS LIVE
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
