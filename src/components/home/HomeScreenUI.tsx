import {
  ChevronRight,
  Dumbbell,
  GlassWater,
  NotebookPen,
  Settings2,
} from 'lucide-react'
import heroPhoto from '../../assets/photos/train/photo-bench-thumb.jpg'
import previewPhoto from '../../assets/photos/train/photo-creneau-thumb.jpg'
import { homeScreenActive, type HomeScreenData } from './homeScreen.mock'

export type HomeScreenUIProps = {
  embedded?: boolean
  data?: HomeScreenData
  onSettings?: () => void
  onNotes?: () => void
  onLaunch?: () => void
  onOpenHero?: () => void
  onOpenPreview?: () => void
  onOpenRecent?: () => void
  onOpenWater?: () => void
  onOpenSessions?: () => void
  onOpenProgram?: () => void
}

function ThinProgressBar({
  progress,
  label,
}: {
  progress: number
  label: string
}) {
  const clamped = Math.min(1, Math.max(0, progress))
  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded-full bg-rg-white/10"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      aria-label={label}
    >
      <div
        className="h-full rounded-full bg-rg-red"
        style={{ width: `${clamped * 100}%` }}
      />
    </div>
  )
}

export function HomeScreenUI({
  embedded = false,
  data = homeScreenActive,
  onSettings,
  onNotes,
  onLaunch,
  onOpenHero,
  onOpenPreview,
  onOpenRecent,
  onOpenWater,
  onOpenSessions,
  onOpenProgram,
}: HomeScreenUIProps) {
  const { hero, preview, recent, weekBars, water, series, nextSession, program } = data

  return (
    <div
      className={`${embedded ? 'min-h-full' : 'min-h-[100dvh]'} bg-rg-black text-rg-white`}
    >
      {/* Opaque safe-area shield — content never scrolls under the status bar / clock */}
      <div
        className="sticky top-0 z-30 bg-rg-black"
        style={{ height: 'env(safe-area-inset-top, 0px)' }}
        aria-hidden="true"
      />

      <header className="sticky top-[env(safe-area-inset-top,0px)] z-20 bg-rg-black px-rg-screen pb-rg-stack pt-rg-screen">
        <div className="flex items-start justify-between gap-rg-stack">
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-semibold tracking-tight text-rg-white">
              {data.greeting}
            </h1>
            <p className="mt-rg-day text-rg-muted">{data.subtitle}</p>
          </div>
          <div className="flex shrink-0 items-center gap-rg-day">
            {onSettings ? (
              <button
                type="button"
                onClick={onSettings}
                className="flex size-10 items-center justify-center rounded-full bg-rg-card text-rg-white"
                aria-label="Réglages"
              >
                <Settings2 className="size-5" aria-hidden="true" />
              </button>
            ) : null}
            {onNotes ? (
              <button
                type="button"
                onClick={onNotes}
                className="flex size-10 items-center justify-center rounded-full bg-rg-card text-rg-white"
                aria-label="Voir mes séances"
              >
                <NotebookPen className="size-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main
        className="flex flex-col gap-rg-stack px-rg-screen"
        style={{
          paddingBottom: embedded
            ? 'calc(var(--app-bottom-nav, 5.5rem) + env(safe-area-inset-bottom, 0px) + 1rem)'
            : 'calc(2rem + env(safe-area-inset-bottom, 0px))',
        }}
      >
        <section aria-labelledby="home-seance-du-jour-title">
          <h2
            id="home-seance-du-jour-title"
            className="mb-rg-stack text-lg font-semibold text-rg-white"
          >
            Séance du jour
          </h2>
          <div
            className="-mx-rg-screen flex gap-rg-stack overflow-x-auto snap-x snap-mandatory px-rg-screen [scrollbar-width:none]"
            aria-label="Séance du jour"
          >
            <article className="relative aspect-[3/4] w-[82%] shrink-0 snap-start overflow-hidden rounded-rg-card">
              <button
                type="button"
                onClick={onOpenHero}
                className="absolute inset-0 z-0"
                aria-label={`${hero.title}, ${hero.subline}`}
              />
              <img
                src={heroPhoto}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-100 saturate-110"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-rg-black via-rg-black/50 to-transparent"
                aria-hidden="true"
              />
              <div className="pointer-events-none absolute left-rg-screen top-rg-screen z-10">
                <span className="rounded-rg-btn bg-rg-red px-3 py-1 text-rg-label uppercase text-rg-white">
                  {hero.badge}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-rg-day px-rg-screen pb-rg-card">
                <h3 className="text-3xl font-semibold leading-none tracking-tight text-rg-white">
                  {hero.title}
                </h3>
                <p className="text-rg-muted">{hero.subline}</p>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    onLaunch?.()
                  }}
                  className="relative z-10 inline-flex min-h-10 items-center gap-1 self-start rounded-rg-btn bg-rg-red px-5 py-2 text-sm font-bold uppercase tracking-wide text-rg-white"
                  aria-label={hero.ctaLabel}
                >
                  {hero.ctaLabel}
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            </article>

            <button
              type="button"
              onClick={onOpenPreview}
              className="relative aspect-[3/4] w-[82%] shrink-0 snap-start overflow-hidden rounded-rg-card text-left"
              aria-label={`${preview.title}, ${preview.subline}`}
            >
              <img
                src={previewPhoto}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-100 saturate-110"
              />
              <div
                className="absolute inset-0 bg-rg-black/40"
                aria-hidden="true"
              />
              <div
                className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-rg-black via-rg-black/50 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-rg-day px-rg-screen pb-rg-card">
                <h3 className="text-xl font-semibold tracking-tight text-rg-white">
                  {preview.title}
                </h3>
                <p className="text-rg-muted">{preview.subline}</p>
              </div>
            </button>
          </div>
        </section>

        <section aria-labelledby="home-recent-title">
          <div className="flex items-center justify-between gap-rg-stack">
            <h2
              id="home-recent-title"
              className="text-lg font-semibold text-rg-white"
            >
              Récent
            </h2>
            <button
              type="button"
              onClick={onOpenRecent}
              className="inline-flex min-h-10 items-center gap-1"
              aria-label={`Voir l'historique, ${data.recentCount} séances`}
            >
              <span className="text-sm tabular-nums text-rg-white">
                {data.recentCount}
              </span>
              <ChevronRight className="size-4 text-rg-muted" aria-hidden="true" />
            </button>
          </div>
          <div className="-mx-rg-screen mt-rg-stack flex gap-rg-stack overflow-x-auto px-rg-screen [scrollbar-width:none]">
            {recent.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={onOpenRecent}
                className="w-[150px] shrink-0 text-left"
                aria-label={`${item.title}, ${item.meta}`}
              >
                <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-rg-card bg-rg-card">
                  {item.imageSrc ? (
                    <img
                      src={item.imageSrc}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Dumbbell className="size-8 text-rg-muted" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-rg-day line-clamp-2 break-words text-sm font-medium text-rg-white">
                  {item.title}
                </p>
                <p className="line-clamp-2 text-rg-micro text-rg-muted">{item.meta}</p>
              </button>
            ))}
          </div>
        </section>

        <section
          className="rounded-rg-card bg-rg-card p-rg-card"
          aria-labelledby="home-week-title"
        >
          <p id="home-week-title" className="text-sm font-medium text-rg-muted">
            Séances de la semaine
          </p>
          <p className="mt-rg-day text-4xl font-semibold tabular-nums tracking-tight text-rg-white">
            {data.weekCount}
          </p>
          <div
            className="mt-rg-stack flex h-16 gap-rg-day"
            role="list"
            aria-label="Répartition de la semaine"
          >
            {weekBars.map((bar) => {
              const statusLabel =
                bar.status === 'today'
                  ? "aujourd'hui"
                  : bar.status === 'done'
                    ? 'faite'
                    : 'vide'
              const fillClass =
                bar.status === 'empty'
                  ? 'bg-rg-white/10'
                  : 'bg-rg-red'
              const fillHeight =
                bar.status === 'empty'
                  ? '22%'
                  : bar.status === 'today'
                    ? '100%'
                    : '72%'
              return (
                <div
                  key={bar.id}
                  role="listitem"
                  className="flex flex-1 flex-col items-center gap-rg-day"
                  aria-label={`${bar.label}, ${statusLabel}`}
                >
                  <div
                    className="flex w-full flex-1 items-end justify-center"
                    aria-hidden="true"
                  >
                    <div
                      className={`w-1.5 min-h-1.5 rounded-full ${fillClass}`}
                      style={{ height: fillHeight }}
                    />
                  </div>
                  <span
                    className={`text-rg-micro ${
                      bar.status === 'today' ? 'text-rg-white' : 'text-rg-muted'
                    }`}
                    aria-hidden="true"
                  >
                    {bar.label}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-rg-stack">
          <button
            type="button"
            onClick={onOpenWater}
            className="flex min-h-[10rem] flex-col justify-between rounded-rg-card bg-rg-card p-rg-card text-left"
            aria-label={`Eau, ${water.valueLabel}`}
          >
            <p className="text-sm font-medium text-rg-white">Eau</p>
            <p className="text-2xl font-semibold tabular-nums tracking-tight text-rg-white">
              {water.valueLabel}
            </p>
            <div className="grid grid-cols-4 gap-rg-day" aria-hidden="true">
              {Array.from({ length: water.glassesTotal }, (_, index) => (
                <GlassWater
                  key={`glass-${index}`}
                  className={`size-5 ${
                    index < water.glassesFilled ? 'text-rg-white' : 'text-rg-muted'
                  }`}
                />
              ))}
            </div>
          </button>

          <div className="flex min-h-[10rem] flex-col justify-between rounded-rg-card bg-rg-card p-rg-card">
            <p className="text-sm font-medium text-rg-white">Séries du jour</p>
            <p className="text-2xl font-semibold tabular-nums tracking-tight text-rg-white">
              {series.valueLabel}
            </p>
            <ThinProgressBar
              progress={series.progress}
              label={series.subline}
            />
            <p className="text-rg-micro text-rg-muted">{series.subline}</p>
          </div>
        </div>

        <section
          className="rounded-rg-card bg-rg-card p-rg-card"
          aria-labelledby="home-next-title"
        >
          <p id="home-next-title" className="text-sm font-medium text-rg-muted">
            Prochaine séance
          </p>
          <p className="mt-rg-day text-2xl font-semibold tracking-tight text-rg-white">
            {nextSession.title}
          </p>
          <p className="text-rg-muted">{nextSession.dateLabel}</p>
          <button
            type="button"
            onClick={onOpenSessions}
            className="mt-rg-stack inline-flex min-h-10 items-center rounded-rg-btn bg-rg-black px-4 py-2 text-sm text-rg-white"
            aria-label="Voir mes séances"
          >
            Voir mes séances
          </button>
        </section>

        <button
          type="button"
          onClick={onOpenProgram}
          className="flex flex-col gap-rg-stack rounded-rg-card bg-rg-card p-rg-card text-left"
          aria-label={`${program.title}, ${program.percentLabel}`}
        >
          <div className="flex items-baseline justify-between gap-rg-stack">
            <p className="text-lg font-semibold tracking-tight text-rg-white">
              {program.title === 'PROGRAMME' ? 'Programme' : program.title}
            </p>
            <p className="text-lg font-semibold tabular-nums text-rg-white">
              {program.percentLabel}
            </p>
          </div>
          <p className="text-rg-muted">{program.subline}</p>
          <ThinProgressBar
            progress={program.progress}
            label={`Programme, ${program.percentLabel}`}
          />
        </button>
      </main>
    </div>
  )
}
