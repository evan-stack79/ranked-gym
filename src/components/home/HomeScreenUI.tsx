import type { CSSProperties, ReactNode } from 'react'
import {
  Activity,
  ChevronRight,
  Droplets,
  Dumbbell,
  Flame,
  MapPin,
  Medal,
  NotebookPen,
  Settings2,
  TrendingUp,
} from 'lucide-react'
import heroPhoto from '../../assets/photos/train/photo-bench-thumb.jpg'
import previewPhoto from '../../assets/photos/train/photo-creneau-thumb.jpg'
import {
  homeScreenActive,
  type HomeCrowdLevel,
  type HomeScreenData,
} from './homeScreen.mock'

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
  onOpenRecovery?: () => void
  onOpenCrowd?: () => void
}

const materialCardStyle: CSSProperties = {
  background: 'linear-gradient(160deg, #2a2c2e 0%, #202224 100%)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
}

function MaterialCard({
  children,
  className = '',
  as: Tag = 'div',
  onClick,
  type,
  'aria-label': ariaLabel,
}: {
  children: ReactNode
  className?: string
  as?: 'div' | 'section' | 'button' | 'article'
  onClick?: () => void
  type?: 'button'
  'aria-label'?: string
}) {
  const shared = `rounded-rg-card p-rg-card ${className}`
  if (Tag === 'button') {
    return (
      <button
        type={type ?? 'button'}
        onClick={onClick}
        aria-label={ariaLabel}
        className={`${shared} text-left`}
        style={materialCardStyle}
      >
        {children}
      </button>
    )
  }
  return (
    <Tag className={shared} style={materialCardStyle} aria-label={ariaLabel}>
      {children}
    </Tag>
  )
}

function MicroLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-medium tracking-[0.06em] text-rg-muted uppercase">
      {children}
    </p>
  )
}

function ThinProgressBar({
  progress,
  label,
  tone = 'red',
}: {
  progress: number
  label: string
  tone?: 'red' | 'white'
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
        className={`h-full rounded-full ${tone === 'red' ? 'bg-rg-red' : 'bg-rg-white'}`}
        style={{ width: `${clamped * 100}%` }}
      />
    </div>
  )
}

function crowdTone(level: HomeCrowdLevel): string {
  if (level === 'calme') return 'text-rg-white'
  if (level === 'moyen') return 'text-rg-white'
  return 'text-rg-red'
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
  onOpenRecovery,
  onOpenCrowd,
}: HomeScreenUIProps) {
  const {
    status,
    hero,
    preview,
    recent,
    week,
    recovery,
    fuel,
    nextSession,
    program,
  } = data

  return (
    <div
      className={`${embedded ? 'min-h-full' : 'min-h-[100dvh]'} bg-rg-black text-rg-white`}
    >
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
            <div
              className="mt-rg-stack flex flex-wrap gap-rg-day"
              aria-label="Statut du jour"
            >
              <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-rg-white/10 bg-rg-card px-2.5 text-xs font-medium text-rg-white">
                <Medal className="size-3.5 text-rg-red" aria-hidden="true" />
                <span className="tabular-nums">{status.rankLabel}</span>
              </span>
              <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-rg-white/10 bg-rg-card px-2.5 text-xs font-medium text-rg-white">
                <Flame className="size-3.5 text-rg-red" aria-hidden="true" />
                <span className="tabular-nums">{status.streakDays} j</span>
              </span>
              <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-rg-white/10 bg-rg-card px-2.5 text-xs font-medium text-rg-white">
                <Activity className="size-3.5 text-rg-red" aria-hidden="true" />
                <span className="tabular-nums">Forme {status.readinessPercent} %</span>
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-rg-day">
            {onSettings ? (
              <button
                type="button"
                onClick={onSettings}
                className="flex size-10 items-center justify-center rounded-full border border-rg-white/10 bg-rg-card text-rg-white"
                aria-label="Réglages"
              >
                <Settings2 className="size-5" aria-hidden="true" />
              </button>
            ) : null}
            {onNotes ? (
              <button
                type="button"
                onClick={onNotes}
                className="flex size-10 items-center justify-center rounded-full border border-rg-white/10 bg-rg-card text-rg-white"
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
            <article
              className="relative aspect-[3/4] w-[86%] shrink-0 snap-start overflow-hidden rounded-rg-card"
              style={{
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)',
              }}
            >
              <button
                type="button"
                onClick={onOpenHero}
                className="absolute inset-0 z-0"
                aria-label={`${hero.title}, ${hero.volumeLabel}`}
              />
              <img
                src={heroPhoto}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-100 saturate-110"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-rg-black via-rg-black/55 to-transparent"
                aria-hidden="true"
              />
              <div className="pointer-events-none absolute left-rg-screen top-rg-screen z-10">
                <span className="rounded-rg-btn bg-rg-red px-3 py-1 text-[11px] font-bold tracking-wide text-rg-white uppercase">
                  {hero.badge}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-rg-day px-rg-screen pb-rg-card">
                <h3 className="text-3xl font-semibold leading-none tracking-tight text-rg-white">
                  {hero.title}
                </h3>
                <p className="text-sm font-medium tabular-nums text-rg-white/90">
                  {hero.volumeLabel}
                </p>
                <div className="flex flex-wrap gap-rg-day">
                  {hero.exerciseTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-rg-white/15 bg-rg-black/40 px-2.5 py-1 text-[11px] text-rg-white"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    onLaunch?.()
                  }}
                  className="relative z-10 inline-flex min-h-11 items-center justify-center gap-1 self-stretch rounded-rg-btn bg-rg-red px-5 py-2.5 text-sm font-bold text-rg-white"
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
              className="relative aspect-[3/4] w-[72%] shrink-0 snap-start overflow-hidden rounded-rg-card text-left"
              style={{ border: '1px solid rgba(255,255,255,0.08)' }}
              aria-label={`${preview.title}, ${preview.subline}`}
            >
              <img
                src={previewPhoto}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-100 saturate-110"
              />
              <div className="absolute inset-0 bg-rg-black/45" aria-hidden="true" />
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

        <MaterialCard as="section" aria-label="Volume et activité de la semaine">
          <div className="flex items-start justify-between gap-rg-stack">
            <div>
              <MicroLabel>Volume & activité</MicroLabel>
              <p className="mt-rg-day text-3xl font-semibold tabular-nums tracking-tight text-rg-white">
                {week.sessionCount}
                <span className="ml-1 text-base font-medium text-rg-muted">
                  séances
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold tabular-nums text-rg-white">
                {week.tonnageLabel}
              </p>
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                  week.deltaPositive
                    ? 'bg-rg-red/15 text-rg-red'
                    : 'bg-rg-white/10 text-rg-muted'
                }`}
              >
                <TrendingUp className="size-3" aria-hidden="true" />
                {week.deltaPercentLabel}
                <span className="text-rg-muted"> vs sem. passée</span>
              </span>
            </div>
          </div>
          <div
            className="mt-rg-stack flex h-24 gap-rg-day"
            role="list"
            aria-label="Tonnage sur 7 jours"
          >
            {week.bars.map((bar) => {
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
                  aria-label={`${bar.label}, ${statusLabel}, ${bar.tonnageKg} kg`}
                >
                  <div
                    className="relative flex w-full flex-1 items-end justify-center"
                    aria-hidden="true"
                  >
                    <div className="absolute inset-x-[35%] top-0 bottom-0 border-l border-dashed border-rg-white/10" />
                    <div
                      className={`relative z-[1] w-2 rounded-full ${
                        bar.status === 'empty' ? 'bg-rg-white/10' : 'bg-rg-red'
                      }`}
                      style={{
                        height: `${Math.max(8, Math.round(bar.volumeRatio * 100))}%`,
                      }}
                    />
                  </div>
                  <span
                    className={`text-rg-micro tabular-nums ${
                      bar.status === 'today' ? 'text-rg-white' : 'text-rg-muted'
                    }`}
                  >
                    {bar.label}
                  </span>
                </div>
              )
            })}
          </div>
        </MaterialCard>

        <div className="grid grid-cols-2 gap-rg-stack">
          <MaterialCard
            as="button"
            onClick={onOpenRecovery}
            aria-label={`Récupération musculaire, ${recovery.readyCount} prêts, ${recovery.recoveringCount} en récupération`}
            className="flex min-h-[11rem] flex-col"
          >
            <MicroLabel>Récupération</MicroLabel>
            <p className="mt-rg-day text-2xl font-semibold tabular-nums tracking-tight text-rg-white">
              {recovery.readyCount}
              <span className="text-base font-medium text-rg-muted"> / 6 prêts</span>
            </p>
            <ul className="mt-rg-stack space-y-1.5">
              {recovery.groups.slice(0, 4).map((group) => (
                <li
                  key={group.id}
                  className="flex items-center justify-between gap-2 text-[11px]"
                >
                  <span className="text-rg-muted">{group.name}</span>
                  <span
                    className={`tabular-nums font-medium ${
                      group.readyPercent >= 90 ? 'text-rg-white' : 'text-rg-red'
                    }`}
                  >
                    {group.readyPercent}%
                  </span>
                </li>
              ))}
            </ul>
          </MaterialCard>

          <MaterialCard
            as="button"
            onClick={onOpenWater}
            aria-label={`Carburant du jour, eau ${fuel.waterLabel}, protéines ${fuel.proteinLabel}, calories ${fuel.caloriesLabel}`}
            className="flex min-h-[11rem] flex-col"
          >
            <div className="flex items-center gap-1.5">
              <Droplets className="size-3.5 text-rg-red" aria-hidden="true" />
              <MicroLabel>Carburant</MicroLabel>
            </div>
            <div className="mt-rg-stack flex flex-1 flex-col justify-end gap-rg-stack">
              <div>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="text-[11px] text-rg-muted">Eau</span>
                  <span className="text-[11px] font-medium tabular-nums text-rg-white">
                    {fuel.waterLabel}
                  </span>
                </div>
                <ThinProgressBar
                  progress={fuel.waterProgress}
                  label={`Eau ${fuel.waterLabel}`}
                  tone="white"
                />
              </div>
              <div>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="text-[11px] text-rg-muted">Protéines</span>
                  <span className="text-[11px] font-medium tabular-nums text-rg-white">
                    {fuel.proteinLabel}
                  </span>
                </div>
                <ThinProgressBar
                  progress={fuel.proteinProgress}
                  label={`Protéines ${fuel.proteinLabel}`}
                  tone="red"
                />
              </div>
              <div>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="text-[11px] text-rg-muted">Calories</span>
                  <span className="max-w-[58%] text-right text-[10px] font-medium leading-tight tabular-nums text-rg-white">
                    {fuel.caloriesLabel}
                  </span>
                </div>
                <ThinProgressBar
                  progress={fuel.caloriesProgress}
                  label={`Calories ${fuel.caloriesLabel}`}
                  tone="red"
                />
              </div>
            </div>
          </MaterialCard>
        </div>

        <MaterialCard
          as="button"
          onClick={onOpenCrowd ?? onOpenSessions}
          aria-label={`Prochaine séance ${nextSession.title}, ${nextSession.dateLabel}, ${nextSession.gymName}, affluence ${nextSession.crowdLabel}`}
        >
          <div className="flex items-start justify-between gap-rg-stack">
            <div className="min-w-0 flex-1">
              <MicroLabel>Prochaine séance</MicroLabel>
              <p className="mt-rg-day text-2xl font-semibold tracking-tight text-rg-white">
                {nextSession.title}
              </p>
              <p className="text-sm text-rg-muted tabular-nums">{nextSession.dateLabel}</p>
              <p className="mt-rg-day flex items-center gap-1.5 text-sm text-rg-muted">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{nextSession.gymName}</span>
              </p>
            </div>
            <div className="shrink-0 rounded-full border border-rg-white/10 bg-rg-black/40 px-3 py-2 text-center">
              <p className="text-[10px] tracking-wide text-rg-muted uppercase">Affluence</p>
              <p
                className={`mt-0.5 text-sm font-semibold ${crowdTone(nextSession.crowdLevel)}`}
              >
                {nextSession.crowdLabel}
              </p>
            </div>
          </div>
          <div className="mt-rg-stack">
            <span className="inline-flex min-h-10 items-center rounded-rg-btn bg-rg-black px-4 py-2 text-sm text-rg-white">
              Voir mes séances
            </span>
          </div>
        </MaterialCard>

        <MaterialCard
          as="button"
          onClick={onOpenProgram}
          aria-label={`${program.title}, ${program.percentLabel}`}
        >
          <div className="flex items-baseline justify-between gap-rg-stack">
            <div>
              <MicroLabel>Programme</MicroLabel>
              <p className="mt-rg-day text-lg font-semibold tracking-tight text-rg-white">
                {program.title}
              </p>
            </div>
            <p className="text-lg font-semibold tabular-nums text-rg-white">
              {program.percentLabel}
            </p>
          </div>
          <p className="mt-1 text-sm text-rg-muted">{program.subline}</p>
          <div className="mt-rg-stack">
            <ThinProgressBar
              progress={program.progress}
              label={`Programme ${program.percentLabel}`}
              tone="red"
            />
          </div>
        </MaterialCard>

        <section aria-labelledby="home-recent-title">
          <div className="flex items-center justify-between gap-rg-stack">
            <h2 id="home-recent-title" className="text-lg font-semibold text-rg-white">
              Récent
            </h2>
            <button
              type="button"
              onClick={onOpenRecent}
              className="inline-flex min-h-10 items-center gap-1"
              aria-label={`Voir l'historique, ${data.recentCount} séances`}
            >
              <span className="text-sm tabular-nums text-rg-white">{data.recentCount}</span>
              <ChevronRight className="size-4 text-rg-muted" aria-hidden="true" />
            </button>
          </div>
          <div className="-mx-rg-screen mt-rg-stack flex gap-rg-stack overflow-x-auto px-rg-screen [scrollbar-width:none]">
            {recent.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={onOpenRecent}
                className="w-[140px] shrink-0 text-left"
                aria-label={`${item.title}, ${item.meta}`}
              >
                <div
                  className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-rg-card"
                  style={materialCardStyle}
                >
                  {item.imageSrc ? (
                    <img
                      src={item.imageSrc}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Dumbbell className="size-7 text-rg-muted" aria-hidden="true" />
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
      </main>
    </div>
  )
}
