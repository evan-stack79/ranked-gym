export type SleepNightBar = {
  dayLetter: 'L' | 'M' | 'J' | 'V' | 'S' | 'D'
  ratio: number | null
  isRecent: boolean
}

export type SleepCardUIProps = {
  status?: 'ready' | 'loading' | 'error'
  hasNight: boolean
  durationLabel: string | null
  scheduleLabel: string | null
  goalRatio: number
  bars: SleepNightBar[]
  emptyMessage: string
  ctaLabel: 'NOTER MA NUIT' | 'MODIFIER'
  ctaTone: 'red' | 'neutral'
  onOpenProfile?: () => void
  onLogNight?: () => void
  onRetry?: () => void
}

const condensed = "font-['Barlow_Condensed']"

function SleepBars({
  bars,
  goalRatio,
}: {
  bars: SleepNightBar[]
  goalRatio: number
}) {
  return (
    <div className="relative">
      <div className="relative h-12">
        <div
          className="pointer-events-none absolute inset-x-0 z-[1] h-px bg-rg-white/30"
          style={{ bottom: `${goalRatio * 100}%` }}
          aria-hidden="true"
        />
        <div className="flex h-full items-end gap-rg-day">
          {bars.map((bar, index) => (
            <div
              key={`${bar.dayLetter}-${index}`}
              className="flex h-full flex-1 items-end justify-center"
            >
              {bar.ratio == null ? (
                <div
                  className="h-0.5 w-full bg-rg-white/20"
                  aria-hidden="true"
                />
              ) : (
                <div
                  className={`w-1.5 ${
                    bar.isRecent ? 'bg-rg-red' : 'bg-rg-white/60'
                  } rounded-t`}
                  style={{ height: `${bar.ratio * 100}%` }}
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-rg-day flex gap-rg-day">
        {bars.map((bar, index) => (
          <span
            key={`${bar.dayLetter}-label-${index}`}
            className={`flex-1 text-center text-rg-micro ${
              bar.isRecent ? 'text-rg-white' : 'text-rg-muted'
            }`}
            aria-hidden="true"
          >
            {bar.dayLetter}
          </span>
        ))}
      </div>
    </div>
  )
}

export function SleepCardUI({
  status = 'ready',
  hasNight,
  durationLabel,
  scheduleLabel,
  goalRatio,
  bars,
  emptyMessage,
  ctaLabel,
  ctaTone,
  onOpenProfile,
  onLogNight,
  onRetry,
}: SleepCardUIProps) {
  if (status === 'loading') {
    return (
      <article
        className="rounded-rg-card border border-rg-white/10 bg-rg-card p-rg-card motion-safe:animate-pulse"
        aria-busy="true"
        aria-label="Sommeil, chargement"
      >
        <div className="h-3 w-16 rounded-rg-btn bg-rg-black/40" />
        <div className="mt-rg-stack h-8 w-24 rounded-rg-btn bg-rg-black/40" />
        <div className="mt-rg-stack h-12 rounded-rg-btn bg-rg-black/40" />
        <div className="mt-rg-stack h-11 w-36 self-start rounded-rg-btn bg-rg-black/40" />
      </article>
    )
  }

  if (status === 'error') {
    return (
      <article className="rounded-rg-card border border-rg-white/10 bg-gradient-to-b from-rg-card to-rg-black p-rg-card">
        <p className="text-rg-label uppercase text-rg-muted">Sommeil</p>
        <p className="mt-rg-stack text-rg-muted">
          Impossible de charger le sommeil.
        </p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className={`mt-rg-stack inline-flex min-h-11 items-center rounded-rg-btn bg-rg-red px-rg-card text-rg-label ${condensed} font-black uppercase text-rg-white`}
          >
            RÉESSAYER
          </button>
        ) : null}
      </article>
    )
  }

  const pillClass =
    ctaTone === 'red'
      ? `relative z-10 inline-flex min-h-11 items-center self-start rounded-rg-btn bg-rg-red px-rg-card text-rg-label ${condensed} font-black uppercase text-rg-white`
      : `relative z-10 inline-flex min-h-11 items-center self-start rounded-rg-btn bg-rg-white px-rg-card text-rg-label ${condensed} font-black uppercase text-rg-black`

  const pillText =
    ctaLabel === 'MODIFIER' ? 'MODIFIER' : `+ ${ctaLabel}`

  return (
    <article className="relative rounded-rg-card border border-rg-white/10 bg-gradient-to-b from-rg-card to-rg-black p-rg-card">
      <button
        type="button"
        onClick={onOpenProfile}
        className="absolute inset-0 z-0"
        aria-label="Sommeil"
      />
      <div className="relative z-10 flex flex-col gap-rg-stack">
        <p className="text-rg-label uppercase text-rg-muted">Sommeil</p>

        {hasNight ? (
          <div>
            <p
              className={`${condensed} text-rg-stat font-black uppercase tabular-nums text-rg-white`}
            >
              {durationLabel}
            </p>
            {scheduleLabel ? (
              <p className="text-rg-micro text-rg-muted">{scheduleLabel}</p>
            ) : null}
          </div>
        ) : (
          <div>
            <p
              className={`${condensed} text-rg-stat font-black uppercase text-rg-muted`}
              aria-hidden="true"
            >
              —
            </p>
            <p className="text-rg-muted">{emptyMessage}</p>
          </div>
        )}

        <SleepBars bars={bars} goalRatio={goalRatio} />

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onLogNight?.()
          }}
          className={pillClass}
          aria-label={
            ctaLabel === 'MODIFIER' ? 'Modifier la nuit' : 'Noter ma nuit'
          }
        >
          {pillText}
        </button>
      </div>
    </article>
  )
}
