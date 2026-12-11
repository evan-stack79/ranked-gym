import { useState, type ReactNode } from 'react'
import {
  Bell,
  CalendarDays,
  Droplets,
  Moon,
  Plus,
  Scale,
  SquarePen,
  WifiOff,
} from 'lucide-react'
import {
  homeScreenActive,
  type HomeScreenData,
  type HomeWidgetStatus,
} from './homeScreen.mock'

const condensed = "font-['Barlow_Condensed']"
const bebas = "font-['Barlow_Condensed']"

/** DA exception (Evan) : bleu uniquement sur le remplissage EAU. */
const WATER_FILL =
  'linear-gradient(180deg, #4fb3ff 0%, #1e7bd6 100%)'
const WATER_CREST = '#b8e4ff'

export type HomeWidgetId =
  | 'seance'
  | 'recent'
  | 'seances_semaine'
  | 'eau'
  | 'series_jour'
  | 'prochaine_seance'
  | 'programme'
  | 'sommeil'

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
  onOpenSleep?: () => void
  onOpenWeight?: () => void
  onOpenProfile?: () => void
  onOpenSessions?: () => void
  onOpenProgram?: () => void
  onEditShortcuts?: () => void
  onAddShortcut?: () => void
  onRetry?: () => void
  onRetryWidget?: (id: 'week' | 'water' | 'nextSession') => void
}

const ghostCase =
  'rounded-rg-card border border-rg-white/5 bg-rg-white/[0.04] rg-ghost-sheen'
const ghostLine =
  'border border-rg-white/5 bg-rg-white/[0.04] rg-ghost-sheen'

const tileShell =
  'relative h-[92px] w-[66px] shrink-0 overflow-hidden rounded-[18px] bg-rg-card text-left'
const tileSheen =
  'pointer-events-none absolute inset-x-0 top-0 h-[15%] bg-gradient-to-b from-rg-white/15 to-transparent'
const tileIconWrap =
  'flex size-5 items-center justify-center rounded-full bg-rg-white/[0.06]'
const tileLabel = `${condensed} text-[9px] font-extrabold uppercase leading-none tracking-[0.12em] text-rg-white`
const tileValue = `${bebas} text-[21px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`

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

function SectionHeader({
  id,
  title,
  actionLabel,
  onAction,
  actionAria,
}: {
  id: string
  title: string
  actionLabel: string
  onAction?: () => void
  actionAria: string
}) {
  return (
    <div className="flex items-end justify-between gap-rg-stack">
      <h2
        id={id}
        className={`${bebas} text-[26px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
      >
        {title}
      </h2>
      <button
        type="button"
        onClick={onAction}
        className={`${condensed} inline-flex min-h-11 items-center text-[11px] font-extrabold uppercase tracking-[0.08em] text-rg-white/55`}
        aria-label={actionAria}
      >
        {actionLabel}
      </button>
    </div>
  )
}

function WeekStrip({ bars }: { bars: HomeScreenData['week']['bars'] }) {
  return (
    <div
      className="mt-2.5 flex w-fit items-start gap-[5px]"
      role="list"
      aria-label="Semaine"
    >
      {bars.map((bar) => {
        const done = bar.status === 'done'
        // Point rouge = séance déjà faite (pas le jour courant vide).
        const showDot = bar.status === 'done'
        return (
          <div
            key={bar.id}
            role="listitem"
            className="flex w-[22px] flex-col items-center gap-1"
            aria-label={`${bar.dayName}${bar.status === 'today' ? ", aujourd'hui" : ''}${done ? ', séance faite' : ''}`}
          >
            <span
              className={
                bar.status === 'today'
                  ? `${condensed} flex size-6 items-center justify-center rounded-full bg-rg-white text-[12px] font-extrabold uppercase leading-none text-rg-black`
                  : `${condensed} flex size-6 items-center justify-center text-[12px] font-extrabold uppercase leading-none text-rg-white/55`
              }
              aria-hidden="true"
            >
              {bar.dayLetter}
            </span>
            <span
              className={
                showDot
                  ? 'size-1.5 rounded-full bg-rg-red'
                  : 'size-1.5 rounded-full bg-transparent'
              }
              aria-hidden="true"
            />
          </div>
        )
      })}
    </div>
  )
}

function WeekBars({ bars }: { bars: HomeScreenData['week']['bars'] }) {
  return (
    <div
      className="flex h-[72px] items-end gap-[7.5px]"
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
        const barHeight = `${Math.max(0.18, bar.heightRatio) * 100}%`
        return (
          <div
            key={bar.id}
            role="listitem"
            className="flex h-full flex-1 flex-col items-center justify-end"
            aria-label={`${bar.dayName}, ${statusLabel}`}
          >
            {bar.status === 'empty' ? (
              <span
                className="mb-1 size-1.5 rounded-full bg-rg-white/20"
                aria-hidden="true"
              />
            ) : (
              <div
                className={
                  bar.status === 'today'
                    ? 'w-[7px] rounded-full bg-rg-red'
                    : 'w-[7px] rounded-full bg-rg-white/70'
                }
                style={{ height: barHeight }}
                aria-hidden="true"
              />
            )}
            <span
              className={`${condensed} mt-2 text-[10px] font-extrabold uppercase tracking-[0.08em] ${
                bar.status === 'today' ? 'text-rg-white' : 'text-rg-white/55'
              }`}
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

function WaterTile({
  water,
  status,
  onOpen,
  onRetry,
}: {
  water: HomeScreenData['water']
  status: HomeWidgetStatus
  onOpen?: () => void
  onRetry?: () => void
}) {
  if (status === 'loading') {
    return (
      <div className={tileShell} aria-busy="true">
        <div className={tileSheen} aria-hidden="true" />
        <div className={`m-2 h-3 w-8 rounded-full ${ghostLine}`} />
        <div className={`mx-auto mt-4 h-8 w-10 ${ghostCase}`} />
      </div>
    )
  }
  if (status === 'error') {
    return (
      <div className={`${tileShell} p-2`}>
        <WidgetRetry label="Eau indisponible." onRetry={onRetry} />
      </div>
    )
  }

  const showFill = water.goalLabel != null && water.fillRatio > 0
  // Cap fill under the header band so « EAU » stays above the crest.
  const fillPct = Math.round(
    Math.min(0.62, Math.max(0, water.fillRatio)) * 100,
  )

  return (
    <button
      type="button"
      onClick={onOpen}
      className={tileShell}
      aria-label={`Eau, ${water.valueLabel}`}
      data-tile="eau"
    >
      <div className={tileSheen} aria-hidden="true" />
      {showFill ? (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 opacity-[0.85]"
          style={{ height: `${fillPct}%` }}
          aria-hidden="true"
        >
          <div className="absolute inset-0" style={{ background: WATER_FILL }} />
          <svg
            viewBox="0 0 66 8"
            preserveAspectRatio="none"
            className="absolute inset-x-0 -top-[3px] h-2 w-full"
            aria-hidden="true"
          >
            <path
              d="M0 5 C8 1 14 7 22 4 C30 1 36 7 44 4 C52 1 58 6 66 3 V8 H0 Z"
              fill={WATER_CREST}
            />
          </svg>
        </div>
      ) : null}
      <div className="relative z-10 flex h-full flex-col p-2">
        <span className={tileIconWrap} aria-hidden="true">
          <Droplets className="size-3 text-rg-white" strokeWidth={2} />
        </span>
        <span className={`mt-1 ${tileLabel}`}>EAU</span>
        <span className={`mt-auto flex items-baseline gap-0.5 pb-0.5 ${tileValue}`}>
          <span>{water.amountLabel}</span>
          {water.goalLabel ? (
            <span className={`${condensed} text-[9px] font-bold tracking-[0.04em] text-rg-white/80`}>
              / {water.goalLabel}
            </span>
          ) : null}
        </span>
      </div>
    </button>
  )
}

function SleepTile({
  sleep,
  onOpen,
}: {
  sleep: HomeScreenData['sleep']
  onOpen?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={tileShell}
      aria-label={`Sommeil, ${sleep.valueLabel}`}
      data-tile="sommeil"
    >
      <div className={tileSheen} aria-hidden="true" />
      <div className="relative z-10 flex h-full flex-col p-2">
        <span className={tileIconWrap} aria-hidden="true">
          <Moon className="size-3 text-rg-white" strokeWidth={2} />
        </span>
        <span className={`mt-1.5 ${tileLabel}`}>SOMMEIL</span>
        <span className={`mt-1 ${tileValue}`}>{sleep.valueLabel}</span>
        <div
          className="relative mt-auto flex h-5 items-end gap-[2px]"
          aria-hidden="true"
        >
          <span className="absolute inset-x-0 top-0 border-t border-dotted border-rg-white/35" />
          {sleep.bars.map((bar) => (
            <span
              key={bar.id}
              className={
                bar.isLatest && bar.ratio > 0
                  ? 'w-[3px] rounded-sm bg-rg-red'
                  : bar.ratio > 0
                    ? 'w-[3px] rounded-sm bg-rg-white/35'
                    : 'w-[3px] rounded-sm bg-rg-white/12'
              }
              style={{
                height: `${Math.max(bar.ratio > 0 ? 0.25 : 0.12, bar.ratio) * 100}%`,
              }}
            />
          ))}
        </div>
      </div>
    </button>
  )
}

function WeightTile({
  weight,
  onOpen,
}: {
  weight: HomeScreenData['weight']
  onOpen?: () => void
}) {
  const empty = weight.valueLabel == null
  const points = weight.points
  const w = 50
  const h = 18
  let path = ''
  if (points.length >= 2) {
    path = points
      .map((p, i) => {
        const x = (i / (points.length - 1)) * w
        const y = h - p * (h - 2) - 1
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
      })
      .join(' ')
  }
  const last = points.length > 0 ? points[points.length - 1]! : null

  return (
    <button
      type="button"
      onClick={onOpen}
      className={tileShell}
      aria-label={empty ? 'Poids, non renseigné' : `Poids, ${weight.valueLabel} kg`}
      data-tile="poids"
    >
      <div className={tileSheen} aria-hidden="true" />
      {weight.deltaLabel ? (
        <span
          className={`${condensed} absolute right-1.5 top-1.5 z-10 rounded-full bg-rg-black/60 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.06em] text-rg-white`}
        >
          {weight.deltaLabel}
        </span>
      ) : null}
      <div className="relative z-10 flex h-full flex-col p-2">
        <span className={tileIconWrap} aria-hidden="true">
          <Scale className="size-3 text-rg-white" strokeWidth={2} />
        </span>
        <span className={`mt-1.5 ${tileLabel}`}>POIDS</span>
        <span className={`mt-1 flex items-baseline gap-0.5 ${tileValue}`}>
          <span>{empty ? '—' : weight.valueLabel}</span>
          {!empty ? (
            <span className={`${condensed} text-[9px] font-bold text-rg-white/55`}>
              KG
            </span>
          ) : null}
        </span>
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="mt-auto h-[18px] w-full"
          aria-hidden="true"
        >
          {points.length >= 2 ? (
            <>
              <path
                d={path}
                fill="none"
                stroke="rgba(255,255,255,0.85)"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {last != null ? (
                <circle
                  cx={w}
                  cy={h - last * (h - 2) - 1}
                  r="2.2"
                  fill="var(--color-rg-red, #ff0702)"
                />
              ) : null}
            </>
          ) : (
            <line
              x1="0"
              y1={h / 2}
              x2={w}
              y2={h / 2}
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
          )}
        </svg>
      </div>
    </button>
  )
}

function ProgramTile({
  program,
  onOpen,
}: {
  program: HomeScreenData['program']
  onOpen?: () => void
}) {
  // Demi-cercle 180° ouvert vers le bas (∩) : 9 h → 3 h via le haut.
  // En SVG (y↓), sweep=1 (horaire) de gauche à droite passe par le sommet.
  // viewBox paddé du demi-stroke pour ne pas clipper les caps arrondis.
  const r = 22
  const stroke = 4
  const pad = stroke / 2 + 0.5
  const cx = 33
  const cy = pad + r
  const vbH = cy + pad
  const circ = Math.PI * r
  const progress = Math.min(1, Math.max(0, program.progress))
  const dash = `${circ * progress} ${circ}`
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`

  return (
    <button
      type="button"
      onClick={onOpen}
      className={tileShell}
      aria-label={`${program.title}, ${program.fractionLabel} ${program.fractionSublabel}`}
      data-tile="programme"
    >
      <div className={tileSheen} aria-hidden="true" />
      <div className="relative z-10 flex h-full flex-col p-2">
        <span className={tileIconWrap} aria-hidden="true">
          <CalendarDays className="size-3 text-rg-white" strokeWidth={2} />
        </span>
        <span className={`mt-1 ${tileLabel}`}>PROGRAMME</span>
        <div
          className="relative -mx-1 mt-0.5 w-[calc(100%+8px)] shrink-0"
          style={{ height: vbH }}
        >
          <svg
            viewBox={`0 0 66 ${vbH}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <path
              d={arc}
              fill="none"
              stroke="rgba(255,255,255,0.10)"
              strokeWidth={stroke}
              strokeLinecap="round"
            />
            {progress > 0 ? (
              <path
                d={arc}
                fill="none"
                stroke="var(--color-rg-red, #ff0702)"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={dash}
              />
            ) : null}
          </svg>
          {/* Chiffre sur la ligne des deux bouts, dans le creux, sans toucher le trait. */}
          <span
            className={`absolute left-1/2 ${bebas} text-[15px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
            style={{ top: cy, transform: 'translate(-50%, -100%)' }}
          >
            {program.fractionLabel}
          </span>
        </div>
        <span
          className={`${condensed} mt-auto text-center text-[8px] font-extrabold uppercase tracking-[0.12em] text-rg-white/55`}
        >
          {program.fractionSublabel}
        </span>
      </div>
    </button>
  )
}

function AddShortcutTile({ onAdd }: { onAdd?: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className="flex h-[92px] w-[66px] shrink-0 flex-col items-center justify-center gap-1 rounded-[18px] border border-dashed border-rg-white/35 bg-transparent text-rg-white"
      aria-label="Ajouter un raccourci"
      data-tile="ajouter"
    >
      <Plus className="size-5" strokeWidth={1.75} aria-hidden="true" />
      <span className={`${condensed} text-[9px] font-extrabold uppercase tracking-[0.12em]`}>
        AJOUTER
      </span>
    </button>
  )
}

export function HomeScreenUI({
  embedded = false,
  data = homeScreenActive,
  status = 'ready',
  widgets,
  sleepCard: _sleepCard,
  loadingRecentImages,
  onSettings,
  onEdit,
  onNotes,
  onLaunch,
  onOpenHero,
  onOpenPreview,
  onOpenRecent,
  onOpenWater,
  onOpenSleep,
  onOpenWeight,
  onOpenProfile,
  onOpenSessions,
  onOpenProgram,
  onEditShortcuts,
  onAddShortcut,
  onRetry,
  onRetryWidget,
}: HomeScreenUIProps) {
  void _sleepCard
  const {
    firstName,
    avatarSrc,
    avatarInitials,
    hero,
    heroImageSrc,
    preview,
    previewImageSrc,
    recent,
    week,
    water,
    sleep,
    weight,
    program,
  } = data
  const weekStatus = widgets?.week ?? 'ready'
  const waterStatus = widgets?.water ?? 'ready'
  const initials =
    avatarInitials.trim() ||
    firstName.trim().slice(0, 2).toUpperCase() ||
    '?'

  const mainPad = {
    paddingBottom: embedded
      ? 'calc(var(--app-bottom-nav, 5.5rem) + env(safe-area-inset-bottom, 0px) + 1rem)'
      : 'calc(2rem + env(safe-area-inset-bottom, 0px))',
  }

  const headerActions = (
    <div className="flex shrink-0 items-center gap-2 pt-1">
      {onEdit || onSettings || onNotes ? (
        <div className="flex items-center rounded-full border border-rg-white/10 bg-rg-card/70">
          {onEdit || onSettings ? (
            <button
              type="button"
              onClick={onEdit ?? onSettings}
              className="flex size-9 items-center justify-center text-rg-white"
              aria-label="Modifier l'accueil"
            >
              <SquarePen className="size-[18px]" aria-hidden="true" />
            </button>
          ) : null}
          {onNotes ? (
            <button
              type="button"
              onClick={onNotes}
              className="flex size-9 items-center justify-center text-rg-white"
              aria-label="Notifications"
            >
              <Bell className="size-[18px]" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
      {onOpenProfile ? (
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Profil"
          className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-rg-card"
        >
          {avatarSrc ? (
            <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
          ) : (
            <span
              className={`${condensed} text-[12px] font-extrabold uppercase tracking-[0.06em] text-rg-white`}
              aria-hidden="true"
            >
              {initials}
            </span>
          )}
        </button>
      ) : (
        <div className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-rg-card">
          {avatarSrc ? (
            <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
          ) : (
            <span
              className={`${condensed} text-[12px] font-extrabold uppercase tracking-[0.06em] text-rg-white`}
              aria-hidden="true"
            >
              {initials}
            </span>
          )}
        </div>
      )}
    </div>
  )

  const header = (
    <header className="flex items-start justify-between gap-rg-stack px-rg-screen pt-rg-screen">
      <div className="min-w-0 flex-1">
        <p className="text-[15px] leading-none text-rg-white/55">Salut,</p>
        <h1
          className={`${bebas} mt-1 truncate text-[52px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
        >
          {firstName}
        </h1>
      </div>
      {headerActions}
    </header>
  )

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
        <main className="flex flex-col gap-5 px-rg-screen pt-3" style={mainPad} aria-busy="true">
          <span className="sr-only">Chargement de l&apos;accueil</span>
          <div className="relative h-0.5 w-full overflow-hidden">
            <div className="h-0.5 w-1/3 bg-rg-red rg-load-bar" />
          </div>
          <div className={`h-8 w-full rounded-full ${ghostLine}`} />
          <div className="-mx-rg-screen flex gap-3 overflow-hidden px-rg-screen">
            <div className="h-[322px] w-[322px] shrink-0 overflow-hidden rounded-rg-card">
              <BlurRevealImage
                src={heroImageSrc}
                className="h-[210px] w-full object-cover"
              />
              <div className="space-y-2 p-rg-card">
                <div className={`h-3 w-1/3 rounded-full ${ghostLine}`} />
                <div className={`h-6 w-2/3 rounded-full ${ghostLine}`} />
              </div>
            </div>
            <div className={`h-[322px] w-[322px] shrink-0 ${ghostCase}`} />
          </div>
          <div className="flex gap-[7px]">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={`tile-load-${i}`} className={`h-[92px] w-[66px] shrink-0 ${ghostCase}`} />
            ))}
          </div>
          <div>
            <div className={`mb-3 h-5 w-40 rounded-full ${ghostLine}`} />
            <div className="-mx-rg-screen flex gap-3 overflow-hidden px-rg-screen">
              {Array.from({ length: 3 }, (_, index) => {
                const src = recentImages[index]
                return (
                  <div key={`recent-load-${index}`} className="h-[200px] w-[164px] shrink-0">
                    {src ? (
                      <div className="h-full w-full overflow-hidden rounded-rg-card">
                        <BlurRevealImage src={src} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <div className={`h-full w-full ${ghostCase}`} />
                    )}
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
        role="alert"
        className="fixed inset-0 z-[60] flex min-h-dvh flex-col items-center justify-center bg-rg-black px-6 text-center text-rg-white"
        style={{
          paddingTop: 'env(safe-area-inset-top, 0px)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        <WifiOff className="size-10 text-rg-muted" aria-hidden="true" />
        <p className={`${bebas} mt-rg-stack text-2xl font-black uppercase text-rg-white`}>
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
      </div>
    )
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
      <header className="flex items-start justify-between gap-rg-stack px-rg-screen pt-rg-screen">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] leading-none text-rg-white/55">Salut,</p>
          <h1
            className={`${bebas} mt-1 truncate text-[52px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
          >
            {firstName}
          </h1>
          <WeekStrip bars={week.bars} />
        </div>
        {headerActions}
      </header>

      <main className="flex flex-col gap-5 px-rg-screen pt-3" style={mainPad}>
        <section>
          <h2 className="sr-only">Séance du jour</h2>
          <div
            className="-mx-rg-screen flex gap-3 overflow-x-auto snap-x snap-mandatory px-rg-screen [scrollbar-width:none] [scroll-padding-inline:var(--spacing-rg-screen,16px)]"
            aria-label="Séance du jour"
          >
            <article className="relative flex min-h-[388px] w-[322px] shrink-0 snap-start flex-col overflow-hidden rounded-rg-card bg-rg-card">
              {hero.kind === 'active' ? (
                <>
                  <button
                    type="button"
                    onClick={onOpenHero}
                    className="absolute inset-0 z-0"
                    aria-label={`${hero.title}, ${hero.meta}`}
                  />
                  <div className="relative h-[210px] w-full shrink-0">
                    <img
                      src={heroImageSrc}
                      alt=""
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-rg-card via-rg-card/80 to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="relative z-10 flex flex-1 flex-col gap-1.5 px-rg-card pb-rg-card pt-1">
                    <p
                      className={`${condensed} text-[11px] font-extrabold uppercase tracking-[0.12em] text-rg-red`}
                    >
                      {hero.badge}
                    </p>
                    <p
                      className={`${bebas} text-[46px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
                    >
                      {hero.title}
                    </p>
                    <p className="text-[13px] leading-snug text-rg-white/55">{hero.meta}</p>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        onLaunch?.()
                      }}
                      className={`relative z-10 mt-auto flex h-[54px] w-full items-center justify-center rounded-[14px] bg-rg-red ${condensed} text-[16px] font-black uppercase tracking-[0.08em] text-rg-white`}
                      aria-label={hero.ctaLabel}
                    >
                      {hero.ctaLabel}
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
                  <div className="relative h-[210px] w-full shrink-0">
                    <img
                      src={heroImageSrc}
                      alt=""
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-rg-card via-rg-card/80 to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="relative z-10 flex flex-1 flex-col gap-1.5 px-rg-card pb-rg-card pt-1">
                    <p
                      className={`${bebas} text-[46px] font-black uppercase leading-none text-rg-white`}
                    >
                      {hero.title}
                    </p>
                    <p className="text-rg-white/55">{hero.subline}</p>
                  </div>
                </>
              )}
            </article>

            <button
              type="button"
              onClick={onOpenPreview}
              className="relative flex min-h-[388px] w-[322px] shrink-0 snap-start flex-col overflow-hidden rounded-rg-card bg-rg-card text-left"
              aria-label={`${preview.title}, ${preview.meta}`}
            >
              <div className="relative h-[210px] w-full shrink-0">
                <img
                  src={previewImageSrc}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-rg-card via-rg-card/80 to-transparent"
                  aria-hidden="true"
                />
              </div>
              <div className="relative z-10 flex flex-col gap-1.5 px-rg-card pb-rg-card pt-1">
                <p
                  className={`${condensed} text-[11px] font-extrabold uppercase tracking-[0.12em] text-rg-white/55`}
                >
                  {preview.meta}
                </p>
                <p
                  className={`${bebas} text-[46px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
                >
                  {preview.title}
                </p>
              </div>
            </button>
          </div>
        </section>

        <section aria-labelledby="home-shortcuts-title">
          <SectionHeader
            id="home-shortcuts-title"
            title="RACCOURCIS"
            actionLabel="MODIFIER ›"
            actionAria="Modifier les raccourcis"
            onAction={onEditShortcuts ?? onEdit}
          />
          {/* 390 − 2×16 = 358 ; 5×66 + 4×7 = 358 — tient sans scroll ni tuile coupée. */}
          <div className="mt-3 flex gap-[7px]">
            <WaterTile
              water={water}
              status={waterStatus}
              onOpen={onOpenWater}
              onRetry={() => onRetryWidget?.('water')}
            />
            <SleepTile sleep={sleep} onOpen={onOpenSleep ?? onOpenSessions} />
            <WeightTile weight={weight} onOpen={onOpenWeight} />
            <ProgramTile program={program} onOpen={onOpenProgram} />
            <AddShortcutTile onAdd={onAddShortcut ?? onEdit} />
          </div>
        </section>

        {weekStatus === 'loading' ? (
          <section className="rounded-rg-card bg-rg-card p-rg-card" aria-busy="true">
            <div className={`mb-3 h-5 w-40 rounded-full ${ghostLine}`} />
            <div className={`h-20 w-full ${ghostCase}`} />
          </section>
        ) : weekStatus === 'error' ? (
          <section className="rounded-rg-card bg-rg-card p-rg-card">
            <p className={`${bebas} text-[26px] font-black uppercase text-rg-white`}>
              CETTE SEMAINE
            </p>
            <WidgetRetry
              label="Semaine indisponible."
              onRetry={() => onRetryWidget?.('week')}
            />
          </section>
        ) : (
          <section aria-labelledby="home-week-title">
            <SectionHeader
              id="home-week-title"
              title="CETTE SEMAINE"
              actionLabel="VOIR TOUT ›"
              actionAria="Voir toute la semaine"
              onAction={onOpenSessions}
            />
            <div className="mt-3 rounded-rg-card bg-rg-card p-rg-card">
              <div className="flex items-start justify-between gap-rg-stack">
                <div>
                  <p className="flex items-baseline tabular-nums">
                    <span
                      className={`${bebas} text-[72px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
                    >
                      {week.count}
                    </span>
                    {week.plannedCount != null && week.plannedCount > 0 ? (
                      <span
                        className={`${bebas} text-[28px] font-black uppercase leading-none tracking-[0.02em] text-rg-white/55`}
                      >
                        {' '}
                        / {week.plannedCount}
                      </span>
                    ) : null}
                  </p>
                  <p
                    className={`${condensed} mt-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-rg-white/55`}
                  >
                    SÉANCES
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`${bebas} text-[28px] font-black uppercase leading-none tabular-nums text-rg-white`}
                  >
                    {week.streakDays > 0 ? `${week.streakDays} J` : '—'}
                  </p>
                  <p
                    className={`${condensed} mt-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-rg-white/55`}
                  >
                    SÉRIE
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <WeekBars bars={week.bars} />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-rg-stack border-t border-rg-white/8 pt-3">
                {(
                  [
                    ['temps actif', week.activeTimeLabel],
                    ['séries', week.setsLabel],
                    ['volume', week.volumeLabel],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <p
                      className={`${bebas} text-[22px] font-black uppercase leading-none tabular-nums text-rg-white`}
                    >
                      {value ?? '—'}
                    </p>
                    <p className="mt-1 text-[11px] leading-none text-rg-white/55">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section aria-labelledby="home-recent-title">
          <SectionHeader
            id="home-recent-title"
            title="RÉCENT"
            actionLabel="VOIR TOUT ›"
            actionAria={`Voir l'historique, ${data.recentCount} séances`}
            onAction={onOpenRecent}
          />
          {recent.length === 0 ? (
            <p className="mt-3 text-rg-muted">Aucune séance pour l&apos;instant</p>
          ) : (
            <div className="-mx-rg-screen mt-3 flex gap-3 overflow-x-auto px-rg-screen [scrollbar-width:none]">
              {recent.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={onOpenRecent}
                  className="relative h-[200px] w-[164px] shrink-0 overflow-hidden rounded-rg-card text-left"
                  aria-label={`${item.title}, ${item.meta}`}
                >
                  <img
                    src={item.imageSrc}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-rg-black via-rg-black/55 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3">
                    <p
                      className={`${bebas} text-[18px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-1.5 text-[12px] leading-snug text-rg-white/70">
                      {item.meta}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
