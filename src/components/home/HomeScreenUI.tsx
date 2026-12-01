import {
  ChevronRight,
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
  onAddWater?: () => void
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
  onAddWater,
  onOpenSessions,
  onOpenProgram,
}: HomeScreenUIProps) {
  const {
    firstName,
    avatarSrc,
    subtitle,
    hero,
    preview,
    recent,
    week,
    water,
    series,
    nextSession,
    program,
  } = data
  const initial = firstName.trim().charAt(0).toUpperCase() || '?'

  return (
    <div
      className={`${embedded ? 'min-h-full' : 'min-h-[100dvh]'} bg-rg-black text-rg-white`}
    >
      <div
        className="sticky top-0 z-30 bg-rg-black"
        style={{ height: 'env(safe-area-inset-top, 0px)' }}
        aria-hidden="true"
      />

      <header className="flex items-center justify-between gap-rg-stack px-rg-screen pt-rg-screen pb-rg-stack">
        <div className="flex min-w-0 flex-1 items-center gap-rg-stack">
          <div className="size-12 shrink-0 overflow-hidden rounded-full bg-rg-card">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <span
                className={`flex h-full w-full items-center justify-center ${condensed} font-black uppercase text-rg-white`}
                aria-hidden="true"
              >
                {initial}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xl text-rg-white/70">Salut,</p>
            <h1
              className={`${condensed} text-4xl font-black uppercase leading-none text-rg-white`}
            >
              {firstName}
            </h1>
            <p className="mt-rg-day text-sm text-rg-muted">{subtitle}</p>
          </div>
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

      <main
        className="flex flex-col gap-rg-stack px-rg-screen"
        style={{
          paddingBottom: embedded
            ? 'calc(var(--app-bottom-nav, 5.5rem) + env(safe-area-inset-bottom, 0px) + 1rem)'
            : 'calc(2rem + env(safe-area-inset-bottom, 0px))',
        }}
      >
        <section>
          <h2 className="sr-only">Séance du jour</h2>
          <div
            className="-mx-rg-screen flex gap-rg-stack overflow-x-auto snap-x snap-mandatory px-rg-screen [scrollbar-width:none]"
            aria-label="Séance du jour"
          >
            <article className="relative aspect-[3/4] w-2/3 shrink-0 snap-start overflow-hidden rounded-rg-card">
              <button
                type="button"
                onClick={onOpenHero}
                className="absolute inset-0 z-0"
                aria-label={`${hero.title}, ${hero.meta}`}
              />
              <img
                src={heroPhoto}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-rg-black to-transparent"
                aria-hidden="true"
              />
              <div className="pointer-events-none absolute left-rg-card top-rg-card z-10">
                <span
                  className={`rounded-rg-btn bg-rg-red px-rg-card py-1 text-rg-label ${condensed} font-black uppercase text-rg-white`}
                >
                  {hero.badge}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-rg-stack p-rg-card">
                <div className="flex items-center gap-rg-stack">
                  <div className="size-12 shrink-0 overflow-hidden rounded-rg-nav">
                    <img
                      src={heroPhoto}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`${condensed} line-clamp-2 text-rg-num font-black uppercase leading-none text-rg-white`}
                    >
                      {hero.title}
                    </p>
                    <p className="text-rg-micro text-rg-muted">{hero.meta}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    onLaunch?.()
                  }}
                  className={`relative z-10 inline-flex min-h-11 items-center justify-center gap-1 self-start rounded-rg-btn bg-rg-red px-5 ${condensed} font-black uppercase text-rg-white`}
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
              className="relative aspect-[3/4] w-2/3 shrink-0 snap-start overflow-hidden rounded-rg-card text-left"
              aria-label={`${preview.title}, ${preview.meta}`}
            >
              <img
                src={previewPhoto}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 bg-rg-black/40"
                aria-hidden="true"
              />
              <div
                className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-rg-black to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-rg-stack p-rg-card">
                <div className="flex items-center gap-rg-stack">
                  <div className="size-12 shrink-0 overflow-hidden rounded-rg-nav">
                    <img
                      src={previewPhoto}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`${condensed} line-clamp-2 text-rg-num font-black uppercase leading-none text-rg-white`}
                    >
                      {preview.title}
                    </p>
                    <p className="text-rg-micro text-rg-muted">{preview.meta}</p>
                  </div>
                </div>
              </div>
            </button>
          </div>
        </section>

        <section aria-labelledby="home-recent-title">
          <div className="flex items-center justify-between gap-rg-stack">
            <h2
              id="home-recent-title"
              className="text-rg-label uppercase text-rg-muted"
            >
              Récent
            </h2>
            <button
              type="button"
              onClick={onOpenRecent}
              className="inline-flex min-h-11 items-center gap-1 text-rg-label tabular-nums text-rg-muted"
              aria-label={`Voir l'historique, ${data.recentCount} séances`}
            >
              {data.recentCount} ›
            </button>
          </div>
          <div className="-mx-rg-screen mt-rg-stack flex gap-rg-stack overflow-x-auto px-rg-screen [scrollbar-width:none]">
            {recent.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={onOpenRecent}
                className="w-32 shrink-0 text-left"
                aria-label={`${item.title}, ${item.meta}`}
              >
                <div className="aspect-[3/4] w-full overflow-hidden rounded-rg-card">
                  <img
                    src={item.imageSrc}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <p
                  className={`mt-rg-day ${condensed} line-clamp-2 text-rg-label font-black uppercase text-rg-white`}
                >
                  {item.title}
                </p>
                <p className="line-clamp-2 text-rg-micro text-rg-muted">
                  {item.meta}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section
          className="rounded-rg-card border border-rg-white/10 bg-gradient-to-b from-rg-card to-rg-black p-rg-card"
          aria-labelledby="home-week-title"
        >
          <div className="mb-3 space-y-1">
            <p
              id="home-week-title"
              className="text-rg-label uppercase tracking-widest text-rg-muted"
            >
              Séances de la semaine
            </p>
            <p
              className={`${condensed} text-rg-stat font-black uppercase tabular-nums text-rg-white`}
            >
              {week.count}
            </p>
            <p className="mt-1 text-rg-micro text-rg-muted">
              {week.totalsLabel}
            </p>
            {week.streakDays > 0 ? (
              <p
                className={`${condensed} text-rg-label font-black uppercase text-rg-white`}
              >
                {week.streakDays} JOURS D&apos;AFFILÉE
              </p>
            ) : null}
          </div>
          <div
            className="flex items-end gap-rg-day"
            role="list"
            aria-label="Répartition de la semaine"
          >
            {week.bars.map((bar) => {
              const statusLabel =
                bar.status === 'today'
                  ? "aujourd'hui"
                  : bar.status === 'done'
                    ? 'faite'
                    : 'vide'
              const barHeight = `${Math.max(0.5, bar.heightRatio) * 100}%`
              const ariaLabel = bar.splitLabel
                ? `${bar.dayName}, ${statusLabel}, ${bar.splitLabel.toLowerCase()}`
                : `${bar.dayName}, ${statusLabel}`
              return (
                <div
                  key={bar.id}
                  role="listitem"
                  className="flex flex-1 flex-col items-center gap-rg-day"
                  aria-label={ariaLabel}
                >
                  {bar.splitLabel ? (
                    <span
                      className="text-[10px] uppercase text-rg-muted"
                      aria-hidden="true"
                    >
                      {bar.splitLabel}
                    </span>
                  ) : (
                    <span className="text-[10px]" aria-hidden="true">
                      &nbsp;
                    </span>
                  )}
                  <div className="flex h-16 w-full items-end justify-center">
                    {bar.status === 'today' ? (
                      <div
                        className="w-2/3 rounded-full bg-rg-red shadow-[inset_0_0_24px_0] shadow-rg-red/30"
                        style={{ height: barHeight }}
                        aria-hidden="true"
                      />
                    ) : bar.status === 'done' ? (
                      <div
                        className="w-2/3 rounded-full bg-rg-white/70"
                        style={{ height: barHeight }}
                        aria-hidden="true"
                      />
                    ) : (
                      <div
                        className="h-2 w-2/3 rounded-full border border-rg-white/20 bg-transparent"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <span
                    className={
                      bar.status === 'today'
                        ? 'text-xs font-bold text-rg-white'
                        : 'text-xs text-rg-muted'
                    }
                    aria-hidden="true"
                  >
                    {bar.dayLetter}
                  </span>
                </div>
              )
            })}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-rg-stack">
          <article className="relative flex flex-col justify-between gap-rg-stack rounded-rg-card border border-rg-white/10 p-rg-card">
            <button
              type="button"
              onClick={onOpenWater}
              className="absolute inset-0 z-0"
              aria-label={`Eau, ${water.valueLabel}`}
            />
            {water.goalReached ? (
              <span
                className={`absolute right-rg-card top-rg-card z-10 rounded-rg-btn bg-rg-red px-rg-card py-1 text-rg-label ${condensed} font-black uppercase text-rg-white`}
              >
                OBJECTIF
              </span>
            ) : null}
            <div className="relative z-10">
              <p
                className={`${condensed} text-rg-num font-black uppercase tabular-nums text-rg-white`}
              >
                Eau
              </p>
              <p
                className={`${condensed} text-rg-num font-black uppercase tabular-nums text-rg-white`}
              >
                {water.valueLabel}
              </p>
            </div>
            <div className="relative z-10" aria-hidden="true">
              <div className="mx-auto h-3 w-6 rounded-t-rg-nav bg-rg-card" />
              <div className="relative mx-auto h-28 w-16 overflow-hidden rounded-rg-nav bg-rg-card">
                <div
                  className="absolute inset-x-0 bottom-0 bg-rg-white/80 transition-[height] duration-500 ease-out motion-reduce:transition-none"
                  style={{ height: `${water.fillRatio * 100}%` }}
                >
                  <svg
                    viewBox="0 0 64 8"
                    preserveAspectRatio="none"
                    className="absolute inset-x-0 -top-2 h-2 w-full text-rg-white/80"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 4 C8 0 8 8 16 4 C24 0 24 8 32 4 C40 0 40 8 48 4 C56 0 56 8 64 4 V8 H0 Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onAddWater?.()
              }}
              className={`relative z-10 inline-flex min-h-11 items-center justify-center self-center rounded-rg-btn bg-rg-white px-rg-card text-rg-label ${condensed} font-black uppercase text-rg-black`}
              aria-label="Ajouter 250 ml d'eau"
            >
              +250 ML
            </button>
          </article>

          <div className="flex flex-col justify-between rounded-rg-card bg-rg-card p-rg-card">
            <p className={`${condensed} font-black uppercase text-rg-white`}>
              Séries du jour
            </p>
            <RgArcGauge
              progress={series.progress}
              label={series.valueLabel}
              tone="active"
            />
            <p className="text-center text-rg-micro text-rg-muted">
              {series.subline}
            </p>
          </div>
        </div>

        <article className="relative min-h-56 overflow-hidden rounded-rg-card">
          <button
            type="button"
            onClick={onOpenSessions}
            className="absolute inset-0 z-0"
            aria-label={`Prochaine séance, ${nextSession.title}, ${nextSession.countdownLabel}`}
          />
          <img
            src={nextSession.imageSrc}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-rg-black via-rg-black/40 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full min-h-56 flex-col justify-end gap-rg-day p-rg-card">
            <p className="text-rg-label uppercase tracking-widest text-rg-muted">
              Prochaine séance
            </p>
            <p
              className={`${condensed} text-rg-stat font-black uppercase leading-none text-rg-white`}
            >
              {nextSession.countdownLabel}
            </p>
            <p
              className={`${condensed} text-rg-title font-black uppercase leading-none text-rg-white`}
            >
              {nextSession.title}
            </p>
            <p className="text-rg-micro text-rg-muted">{nextSession.meta}</p>
            {nextSession.isToday ? (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  onLaunch?.()
                }}
                className={`inline-flex min-h-11 items-center gap-1 self-start rounded-rg-btn bg-rg-red px-5 ${condensed} font-black uppercase text-rg-white`}
                aria-label="Lancer"
              >
                LANCER
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  onOpenSessions?.()
                }}
                className={`inline-flex min-h-11 items-center self-start rounded-rg-btn bg-rg-white px-5 ${condensed} font-black uppercase text-rg-black`}
                aria-label="Voir la séance"
              >
                VOIR
              </button>
            )}
          </div>
        </article>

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
