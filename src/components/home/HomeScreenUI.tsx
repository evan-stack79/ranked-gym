import {
  ChevronRight,
  Dumbbell,
  GlassWater,
  NotebookPen,
  Settings2,
} from 'lucide-react'
import heroPhoto from '../../assets/photos/train/photo-bench-thumb.jpg'
import previewPhoto from '../../assets/photos/train/photo-creneau-thumb.jpg'
import { RgArcGauge } from '../ui/RgArcGauge'
import { homeScreenActive, type HomeScreenData } from './homeScreen.mock'

const condensed = "font-['Barlow_Condensed']"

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
      <main
        className="flex flex-col gap-rg-stack px-rg-screen"
        style={{
          paddingBottom: embedded
            ? 'calc(var(--app-bottom-nav, 5.5rem) + env(safe-area-inset-bottom, 0px) + 1rem)'
            : 'calc(2rem + env(safe-area-inset-bottom, 0px))',
        }}
      >
        <header
          className="flex items-start justify-between gap-rg-stack"
          style={{
            paddingTop:
              'max(var(--spacing-rg-screen, 16px), env(safe-area-inset-top, 0px))',
          }}
        >
          <div className="min-w-0 flex-1">
            <h1
              className={`${condensed} text-rg-title font-black uppercase text-rg-white`}
            >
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
        </header>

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
              <span className="rounded-rg-btn bg-rg-red px-3 py-1 text-rg-label uppercase text-rg-white shadow-lg shadow-rg-red/40">
                {hero.badge}
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-rg-day px-rg-screen pb-rg-card">
              <h2
                className={`${condensed} text-rg-title font-black uppercase leading-none text-rg-white`}
              >
                {hero.title}
              </h2>
              <p className="text-rg-muted">{hero.subline}</p>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  onLaunch?.()
                }}
                className={`relative z-10 inline-flex min-h-10 items-center gap-1 self-start rounded-rg-btn bg-rg-red px-5 py-2 ${condensed} font-black uppercase text-rg-white`}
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
              <h2
                className={`${condensed} text-rg-num font-black uppercase text-rg-white`}
              >
                {preview.title}
              </h2>
              <p className="text-rg-muted">{preview.subline}</p>
            </div>
          </button>
        </div>

        <section aria-labelledby="home-recent-title">
          <div className="flex items-center justify-between gap-rg-stack">
            <h2
              id="home-recent-title"
              className={`${condensed} text-rg-num font-black uppercase text-rg-white`}
            >
              Récent
            </h2>
            <button
              type="button"
              onClick={onOpenRecent}
              className="inline-flex min-h-10 items-center gap-1"
              aria-label={`Voir l'historique, ${data.recentCount} séances`}
            >
              <span className="text-rg-label tabular-nums text-rg-white">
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
                <p
                  className={`mt-rg-day ${condensed} line-clamp-2 break-words text-rg-label font-black uppercase text-rg-white`}
                >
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
          <p
            id="home-week-title"
            className="text-rg-label uppercase tracking-widest text-rg-muted"
          >
            Séances de la semaine
          </p>
          <p
            className={`${condensed} text-rg-stat font-black uppercase tabular-nums text-rg-white`}
          >
            {data.weekCount}
          </p>
          <div
            className="mt-rg-stack flex gap-rg-day"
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
              return (
                <div
                  key={bar.id}
                  role="listitem"
                  className="flex flex-1 flex-col items-center gap-rg-day"
                  aria-label={`${bar.label}, ${statusLabel}`}
                >
                  <div
                    className={`h-12 w-full rounded-rg-day ${
                      bar.status === 'today'
                        ? 'bg-rg-red'
                        : bar.status === 'done'
                          ? 'bg-rg-white'
                          : 'bg-rg-black'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-rg-micro text-rg-muted" aria-hidden="true">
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
            <p
              className={`${condensed} text-rg-label font-black uppercase text-rg-white`}
            >
              Eau
            </p>
            <p
              className={`${condensed} text-rg-num font-black uppercase tabular-nums text-rg-white`}
            >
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
            <p
              className={`${condensed} text-rg-label font-black uppercase text-rg-white`}
            >
              Séries du jour
            </p>
            <RgArcGauge
              progress={series.progress}
              label={series.valueLabel}
              tone="active"
            />
            <p className="text-center text-rg-micro text-rg-muted">{series.subline}</p>
          </div>
        </div>

        <section
          className="rounded-rg-card bg-rg-card p-rg-card"
          aria-labelledby="home-next-title"
        >
          <p
            id="home-next-title"
            className="text-rg-label uppercase tracking-widest text-rg-muted"
          >
            Prochaine séance
          </p>
          <p
            className={`${condensed} mt-rg-day text-rg-num font-black uppercase text-rg-white`}
          >
            {nextSession.title}
          </p>
          <p className="text-rg-muted">{nextSession.dateLabel}</p>
          <button
            type="button"
            onClick={onOpenSessions}
            className="mt-rg-stack inline-flex min-h-10 items-center rounded-rg-btn bg-rg-black px-4 py-2 text-rg-white"
            aria-label="Voir mes séances"
          >
            Voir mes séances
          </button>
        </section>

        <button
          type="button"
          onClick={onOpenProgram}
          className="flex items-center justify-between gap-rg-stack rounded-rg-card bg-rg-card p-rg-card text-left"
          aria-label={`${program.title}, ${program.percentLabel}`}
        >
          <div className="min-w-0 flex-1">
            <p
              className={`${condensed} text-rg-num font-black uppercase text-rg-white`}
            >
              {program.title}
            </p>
            <p className="text-rg-muted">{program.subline}</p>
          </div>
          <RgArcGauge
            progress={program.progress}
            label={program.percentLabel}
            tone="active"
          />
        </button>
      </main>
    </div>
  )
}
