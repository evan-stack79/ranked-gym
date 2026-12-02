import { useState, type ReactNode } from 'react'
import {
  ChevronRight,
  NotebookPen,
  Pencil,
  Settings2,
  WifiOff,
} from 'lucide-react'
import heroPhoto from '../../assets/photos/train/photo-bench-thumb.jpg'
import previewPhoto from '../../assets/photos/train/photo-creneau-thumb.jpg'
import { RgArcGauge } from '../ui/RgArcGauge'
import {
  homeScreenActive,
  type HomeScreenData,
  type HomeWidgetStatus,
} from './homeScreen.mock'

const condensed = "font-['Barlow_Condensed']"

export type HomeWidgetId =
  | 'seance'
  | 'recent'
  | 'seances_semaine'
  | 'eau'
  | 'series_jour'
  | 'prochaine_seance'
  | 'programme'
  | 'sommeil'

const DEFAULT_WIDGETS: HomeWidgetId[] = [
  'seance',
  'recent',
  'seances_semaine',
  'eau',
  'series_jour',
  'prochaine_seance',
  'programme',
  'sommeil',
]

export type HomeScreenUIProps = {
  embedded?: boolean
  data?: HomeScreenData
  status?: 'ready' | 'loading' | 'error'
  widgets?: {
    week?: HomeWidgetStatus
    water?: HomeWidgetStatus
    series?: HomeWidgetStatus
    nextSession?: HomeWidgetStatus
  }
  visibleWidgets?: HomeWidgetId[]
  sleepCard?: ReactNode
  loadingRecentImages?: string[]
  onSettings?: () => void
  onEdit?: () => void
  onNotes?: () => void
  onLaunch?: () => void
  onOpenHero?: () => void
  onOpenPreview?: () => void
  onOpenRecent?: () => void
  onOpenWater?: () => void
  onAddWater?: () => void
  onOpenSessions?: () => void
  onOpenProgram?: () => void
  onRetry?: () => void
  onRetryWidget?: (id: 'week' | 'water' | 'nextSession') => void
}

const ghostCase =
  'rounded-rg-card border border-rg-white/5 bg-rg-white/[0.04] rg-ghost-sheen'
const ghostLine =
  'border border-rg-white/5 bg-rg-white/[0.04] rg-ghost-sheen'

function BlurRevealImage({
  src,
  className = '',
}: {
  src: string
  className?: string
}) {
  const [ready, setReady] = useState(false)
  return (
    <img
      src={src}
      alt=""
      onLoad={() => setReady(true)}
      className={`${className} transition duration-500 ${
        ready ? 'scale-100 blur-0' : 'scale-110 blur-xl'
      }`}
    />
  )
}

function WeekBars({
  bars,
}: {
  bars: HomeScreenData['week']['bars']
}) {
  return (
    <div
      className="flex items-end gap-rg-day"
      role="list"
      aria-label="Répartition de la semaine"
    >
      {bars.map((bar) => {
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
  )
}

function WidgetRetry({
  label,
  onRetry,
}: {
  label: string
  onRetry?: () => void
}) {
  return (
    <div className="relative z-10 flex flex-col gap-rg-stack">
      <p className="text-sm text-rg-muted">{label}</p>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onRetry?.()
        }}
        className="inline-flex min-h-11 items-center self-start text-sm text-rg-white underline"
      >
        Réessayer
      </button>
    </div>
  )
}

export function HomeScreenUI({
  embedded = false,
  data = homeScreenActive,
  status = 'ready',
  widgets,
  visibleWidgets = DEFAULT_WIDGETS,
  sleepCard,
  loadingRecentImages,
  onSettings,
  onEdit,
  onNotes,
  onLaunch,
  onOpenHero,
  onOpenPreview,
  onOpenRecent,
  onOpenWater,
  onAddWater,
  onOpenSessions,
  onOpenProgram,
  onRetry,
  onRetryWidget,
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
  const weekStatus = widgets?.week ?? 'ready'
  const waterStatus = widgets?.water ?? 'ready'
  const seriesStatus = widgets?.series ?? 'ready'
  const nextStatus = widgets?.nextSession ?? 'ready'
  const show = (id: HomeWidgetId) => visibleWidgets.includes(id)

  const header = (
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
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="flex size-10 items-center justify-center rounded-full bg-rg-card text-rg-white"
            aria-label="Modifier l'accueil"
          >
            <Pencil className="size-5" aria-hidden="true" />
          </button>
        ) : onSettings ? (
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
  )

  const mainPad = {
    paddingBottom: embedded
      ? 'calc(var(--app-bottom-nav, 5.5rem) + env(safe-area-inset-bottom, 0px) + 1rem)'
      : 'calc(2rem + env(safe-area-inset-bottom, 0px))',
  }

  if (status === 'loading') {
    const recentImages = loadingRecentImages ?? []
    return (
      <div
        className={`${embedded ? 'min-h-full' : 'min-h-[100dvh]'} bg-rg-black text-rg-white`}
      >
        <div
          className="sticky top-0 z-30 bg-rg-black"
          style={{ height: 'env(safe-area-inset-top, 0px)' }}
          aria-hidden="true"
        />
        {header}
        <main
          className="flex flex-col gap-rg-stack px-rg-screen"
          style={mainPad}
          aria-busy="true"
        >
          <span className="sr-only">Chargement de l&apos;accueil</span>
          <div className="relative h-0.5 w-full overflow-hidden">
            <div className="h-0.5 w-1/3 bg-rg-red rg-load-bar" />
          </div>
          <div className="-mx-rg-screen flex gap-rg-stack overflow-hidden px-rg-screen">
            <div className="w-2/3 shrink-0">
              <div className="aspect-[3/4] overflow-hidden rounded-rg-card">
                <BlurRevealImage
                  src={heroPhoto}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-rg-stack space-y-2">
                <div className={`h-3 w-2/3 rounded-full ${ghostLine}`} />
                <div className={`h-3 w-1/3 rounded-full ${ghostLine}`} />
              </div>
            </div>
            <div className={`aspect-[3/4] w-2/3 shrink-0 ${ghostCase}`} />
          </div>
          <div>
            <div className={`mb-rg-stack h-4 w-32 rounded-full ${ghostLine}`} />
            <div className="-mx-rg-screen flex gap-rg-stack overflow-hidden px-rg-screen">
              {Array.from({ length: 3 }, (_, index) => {
                const src = recentImages[index]
                return (
                  <div key={`recent-load-${index}`} className="w-32 shrink-0">
                    {src ? (
                      <div className="aspect-[3/4] overflow-hidden rounded-rg-card">
                        <BlurRevealImage
                          src={src}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className={`aspect-[3/4] w-full ${ghostCase}`} />
                    )}
                    <div className={`mt-rg-day h-3 w-2/3 rounded-full ${ghostLine}`} />
                  </div>
                )
              })}
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div
        className={`${embedded ? 'min-h-full' : 'min-h-[100dvh]'} flex flex-col bg-rg-black text-rg-white`}
      >
        <div
          className="sticky top-0 z-30 bg-rg-black"
          style={{ height: 'env(safe-area-inset-top, 0px)' }}
          aria-hidden="true"
        />
        {header}
        <main
          className="flex flex-1 flex-col items-center justify-center px-8 text-center"
          style={mainPad}
        >
          <WifiOff className="size-10 text-rg-muted" aria-hidden="true" />
          <p
            className={`${condensed} mt-rg-stack text-2xl font-black uppercase text-rg-white`}
          >
            PAS DE CONNEXION
          </p>
          <p className="mt-rg-day text-sm text-rg-muted">
            Vérifie ton internet et réessaie.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className={`mt-6 h-14 w-full rounded-full bg-rg-red ${condensed} font-black uppercase text-rg-white`}
          >
            RÉESSAYER
          </button>
        </main>
      </div>
    )
  }

  const seanceBlock = (
    <section>
      <h2 className="sr-only">Séance du jour</h2>
      <div
        className="-mx-rg-screen flex gap-rg-stack overflow-x-auto snap-x snap-mandatory px-rg-screen [scrollbar-width:none]"
        aria-label="Séance du jour"
      >
        <article className="relative aspect-[3/4] w-2/3 shrink-0 snap-start overflow-hidden rounded-rg-card">
          {hero.kind === 'active' ? (
            <>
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
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenHero}
                className="absolute inset-0 z-0"
                aria-label={`${hero.title}, ${hero.subline}`}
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
              <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-rg-day p-rg-card">
                <p
                  className={`${condensed} text-rg-hero font-black uppercase leading-none text-rg-white`}
                >
                  {hero.title}
                </p>
                <p className="text-rg-muted">{hero.subline}</p>
              </div>
            </>
          )}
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
  )

  const recentBlock = (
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
      {recent.length === 0 ? (
        <p className="mt-rg-stack text-rg-muted">Aucune séance pour l&apos;instant</p>
      ) : (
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
      )}
    </section>
  )

  const weekBlock =
    weekStatus === 'loading' ? (
      <section
        className="rounded-rg-card border border-rg-white/10 bg-gradient-to-b from-rg-card to-rg-black p-rg-card"
        aria-busy="true"
      >
        <p className="mb-3 text-rg-label uppercase tracking-widest text-rg-muted">
          Séances de la semaine
        </p>
        <div className="flex items-end gap-rg-day">
          {Array.from({ length: 7 }, (_, index) => (
            <div
              key={`week-load-${index}`}
              className="flex flex-1 flex-col items-center gap-rg-day"
            >
              <div className={`h-8 w-2/3 ${ghostCase}`} />
              <div className={`h-2 w-2 rounded-full ${ghostLine}`} />
            </div>
          ))}
        </div>
      </section>
    ) : weekStatus === 'error' ? (
      <section className="flex min-h-[13rem] flex-col justify-between rounded-rg-card border border-rg-white/10 bg-gradient-to-b from-rg-card to-rg-black p-rg-card">
        <p className="text-rg-label uppercase tracking-widest text-rg-muted">
          Séances de la semaine
        </p>
        <WidgetRetry
          label="Semaine indisponible."
          onRetry={() => onRetryWidget?.('week')}
        />
      </section>
    ) : (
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
          {week.count === 0 ? (
            <p className="text-rg-muted">Pas encore de séance cette semaine</p>
          ) : (
            <>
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
            </>
          )}
        </div>
        <WeekBars bars={week.bars} />
      </section>
    )

  const waterBlock =
    waterStatus === 'loading' ? (
      <article className="relative flex flex-col items-center justify-center gap-rg-stack rounded-rg-card border border-rg-white/10 p-rg-card">
        <p
          className={`${condensed} self-start text-rg-num font-black uppercase tabular-nums text-rg-white`}
        >
          Eau
        </p>
        <div className="flex flex-col items-center" aria-hidden="true">
          <div className={`mx-auto h-3 w-6 rounded-t-rg-nav ${ghostLine}`} />
          <div className={`h-28 w-16 rounded-rg-nav ${ghostCase}`} />
        </div>
      </article>
    ) : waterStatus === 'error' ? (
      <article className="relative flex min-h-[17rem] flex-col justify-between gap-rg-stack rounded-rg-card border border-rg-white/10 p-rg-card">
        <p
          className={`${condensed} text-rg-num font-black uppercase tabular-nums text-rg-white`}
        >
          Eau
        </p>
        <WidgetRetry
          label="Eau indisponible."
          onRetry={() => onRetryWidget?.('water')}
        />
      </article>
    ) : (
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
    )

  const seriesBlock =
    seriesStatus === 'loading' ? (
      <div className="flex flex-col items-center justify-center rounded-rg-card bg-rg-card p-rg-card">
        <p className={`${condensed} self-start font-black uppercase text-rg-white`}>
          Séries du jour
        </p>
        <div
          className={`size-28 rounded-full border border-rg-white/5 bg-rg-white/[0.04] rg-ghost-sheen`}
          aria-hidden="true"
        />
      </div>
    ) : series.kind === 'empty' ? (
      <div className="flex flex-col justify-between rounded-rg-card bg-rg-card p-rg-card">
        <p className={`${condensed} font-black uppercase text-rg-white`}>
          Séries du jour
        </p>
        <RgArcGauge progress={0} label="" tone="muted" />
        <p className="text-center text-rg-micro text-rg-muted">{series.subline}</p>
      </div>
    ) : (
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
    )

  const nextBlock =
    nextStatus === 'loading' ? (
      <div className={`min-h-56 ${ghostCase}`} aria-busy="true" />
    ) : nextStatus === 'error' ? (
      <article className="relative flex min-h-56 flex-col justify-between rounded-rg-card border border-rg-white/10 p-rg-card">
        <p className="text-rg-label uppercase tracking-widest text-rg-muted">
          Prochaine séance
        </p>
        <WidgetRetry
          label="Séance indisponible."
          onRetry={() => onRetryWidget?.('nextSession')}
        />
      </article>
    ) : nextSession.kind === 'none' ? (
      <button
        type="button"
        onClick={onOpenSessions}
        className="relative rounded-rg-card border border-rg-white/10 p-rg-card text-left"
        aria-label={`Prochaine séance, ${nextSession.title}`}
      >
        <p className="text-rg-label uppercase tracking-widest text-rg-muted">
          Prochaine séance
        </p>
        <p className="mt-rg-day text-rg-muted">{nextSession.title}</p>
      </button>
    ) : (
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
    )

  const programBlock = (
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
  )

  const rendered: ReactNode[] = []
  let eauSeriesDone = false
  let bottomIndex = 0
  const rise = (key: string, node: ReactNode) => {
    const delay = bottomIndex * 60
    bottomIndex += 1
    return (
      <div
        key={key}
        className="rg-rise-in"
        style={{ animationDelay: `${delay}ms` }}
      >
        {node}
      </div>
    )
  }
  for (const id of visibleWidgets) {
    if (id === 'seance' && show('seance'))
      rendered.push(<div key="seance">{seanceBlock}</div>)
    if (id === 'recent' && show('recent'))
      rendered.push(<div key="recent">{recentBlock}</div>)
    if (id === 'seances_semaine' && show('seances_semaine'))
      rendered.push(rise('week', weekBlock))
    if ((id === 'eau' || id === 'series_jour') && !eauSeriesDone) {
      if (!show('eau') && !show('series_jour')) continue
      eauSeriesDone = true
      const both = show('eau') && show('series_jour')
      rendered.push(
        rise(
          'eau-series',
          <div className={both ? 'grid grid-cols-2 gap-rg-stack' : undefined}>
            {show('eau') ? waterBlock : null}
            {show('series_jour') ? seriesBlock : null}
          </div>,
        ),
      )
    }
    if (id === 'prochaine_seance' && show('prochaine_seance'))
      rendered.push(rise('next', nextBlock))
    if (id === 'programme' && show('programme'))
      rendered.push(rise('program', programBlock))
    if (id === 'sommeil' && show('sommeil') && sleepCard)
      rendered.push(rise('sleep', sleepCard))
  }

  return (
    <div
      className={`${embedded ? 'min-h-full' : 'min-h-[100dvh]'} bg-rg-black text-rg-white`}
    >
      <div
        className="sticky top-0 z-30 bg-rg-black"
        style={{ height: 'env(safe-area-inset-top, 0px)' }}
        aria-hidden="true"
      />
      {header}
      <main className="flex flex-col gap-rg-stack px-rg-screen" style={mainPad}>
        {rendered}
      </main>
    </div>
  )
}
