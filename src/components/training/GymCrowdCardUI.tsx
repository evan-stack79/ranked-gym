import { ChevronRight, MapPin } from 'lucide-react'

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

const levelLabel: Record<GymCrowdLevel, string> = {
  calme: 'CRÉNEAU CALME',
  moyenne: 'AFFLUENCE MOYENNE',
  pointe: 'HEURE DE POINTE',
}

const mapsPillClass = `${condensed} flex shrink-0 items-center gap-1 rounded-full bg-rg-white/10 px-3.5 py-2 text-xs font-black uppercase tracking-wider text-rg-white hover:bg-rg-white/15`

const choosePillClass = `${condensed} flex shrink-0 items-center gap-1 rounded-full bg-rg-red px-3.5 py-2 text-xs font-black uppercase tracking-wider text-rg-white shadow-[0_4px_12px_rgba(255,7,2,0.35)]`

function StatusIcon() {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rg-white/5">
      <MapPin className="size-4 text-rg-white/70" aria-hidden="true" />
    </span>
  )
}

export function GymCrowdCardUI(props: GymCrowdCardUIProps) {
  if (props.state === 'loading') {
    return (
      <section
        aria-label="Affluence salle"
        aria-busy="true"
        className="flex items-center justify-between gap-3 rounded-rg-card bg-rg-card p-rg-card"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="size-11 shrink-0 animate-pulse rounded-full bg-rg-white/10 motion-reduce:animate-none" />
          <div className="flex min-w-0 flex-1 flex-col gap-rg-day">
            <div className="h-2.5 w-2/3 animate-pulse rounded-rg-btn bg-rg-white/10 motion-reduce:animate-none" />
            <div className="h-4 w-4/5 animate-pulse rounded-rg-btn bg-rg-white/10 motion-reduce:animate-none" />
          </div>
        </div>
        <div
          className="h-8 w-20 shrink-0 rounded-full bg-rg-white/10"
          aria-hidden="true"
        />
      </section>
    )
  }

  if (props.state === 'error') {
    return (
      <section
        aria-label="Affluence salle"
        className="flex items-center justify-between gap-3 rounded-rg-card bg-rg-card p-rg-card"
      >
        <div className="flex min-w-0 items-center gap-3">
          <StatusIcon />
          <div className="min-w-0">
            <p className="text-rg-micro uppercase tracking-wider text-rg-muted">
              MA SALLE
            </p>
            <p className="text-sm text-rg-muted">Affluence indisponible.</p>
          </div>
        </div>
        <button type="button" onClick={props.onRetry} className={mapsPillClass}>
          RÉESSAYER
        </button>
      </section>
    )
  }

  if (props.state === 'empty') {
    return (
      <section
        aria-label="Affluence salle"
        className="flex items-center justify-between gap-3 rounded-rg-card bg-rg-card p-rg-card"
      >
        <div className="flex min-w-0 items-center gap-3">
          <StatusIcon />
          <div className="min-w-0">
            <p className="text-rg-micro uppercase tracking-wider text-rg-muted">
              MA SALLE
            </p>
            <p
              className={`${condensed} truncate text-xl font-black uppercase leading-tight text-rg-white`}
            >
              AUCUNE SALLE
            </p>
          </div>
        </div>
        <button type="button" onClick={props.onChooseGym} className={choosePillClass}>
          CHOISIR
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </button>
      </section>
    )
  }

  const slot = levelLabel[props.level]
  const pointe = props.level === 'pointe'

  return (
    <section
      aria-label="Affluence salle"
      className="flex items-center justify-between gap-3 rounded-rg-card bg-rg-card p-rg-card"
    >
      <div className="flex min-w-0 items-center gap-3">
        <StatusIcon />
        <button
          type="button"
          onClick={props.onEditGym}
          aria-label="Changer de salle"
          className="min-w-0 text-left"
        >
          <p className="text-rg-micro uppercase tracking-wider text-rg-muted">
            MA SALLE ·{' '}
            <span className={pointe ? 'text-rg-red' : undefined}>{slot}</span>
          </p>
          <p
            className={`${condensed} truncate text-xl font-black uppercase leading-tight text-rg-white`}
          >
            {props.gymName}
          </p>
        </button>
      </div>
      <button
        type="button"
        onClick={props.onOpenMaps}
        aria-label="Ouvrir l'affluence en direct sur Google Maps"
        className={mapsPillClass}
      >
        MAPS
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </button>
    </section>
  )
}
