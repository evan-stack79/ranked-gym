import type { ReactNode } from 'react'
import {
  Check,
  ChevronRight,
  Dumbbell,
  Flame,
  Home,
  Play,
  Salad,
  Settings2,
  User,
  X,
} from 'lucide-react'
import { GymCrowdCardUI } from './GymCrowdCardUI'
import { gymCrowdReadyCalme } from './gymCrowd.mock'
import {
  trainScreenDays,
  trainScreenGauges,
  trainScreenHero,
  trainScreenSessions,
  trainScreenStats,
  type TrainDay,
  type TrainGauge,
  type TrainHero,
  type TrainSession,
  type TrainStat,
} from './trainScreen.mock'

const condensed = "font-['Barlow_Condensed']"

const HERO_PHOTO =
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80'

const navTabs = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'train', label: 'Train', icon: Dumbbell, active: true },
  { id: 'nutrition', label: 'Nutrition', icon: Salad },
  { id: 'profile', label: 'Profil', icon: User },
] as const

function ArcGauge({ progress, label }: { progress: number; label: string }) {
  const size = 112
  const stroke = 8
  const radius = (size - stroke) / 2
  const circumference = Math.PI * radius
  const clamped = Math.min(1, Math.max(0, progress))
  const dash = circumference * clamped

  return (
    <div className="relative mx-auto flex size-28 items-center justify-center">
      <svg
        width={size}
        height={size / 2 + stroke}
        viewBox={`0 0 ${size} ${size / 2 + stroke}`}
        className="overflow-visible"
        aria-hidden="true"
      >
        <path
          d={`M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d={`M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke="#ff0702"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-1">
        <span
          className={`${condensed} text-5xl font-black tabular-nums leading-none text-rg-white`}
        >
          {label}
        </span>
      </div>
    </div>
  )
}

function SessionStatusIcon({ status }: { status: TrainSession['status'] }) {
  if (status === 'validee') {
    return (
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rg-black text-rg-white">
        <Check className="size-5" strokeWidth={2.5} aria-hidden="true" />
      </span>
    )
  }

  if (status === 'ratee') {
    return (
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rg-black text-rg-muted">
        <X className="size-5" strokeWidth={2.5} aria-hidden="true" />
      </span>
    )
  }

  return (
    <span
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rg-red text-rg-white shadow-[0_0_16px_rgba(255,7,2,0.5)]"
      aria-hidden="true"
    >
      <Flame className="size-5" strokeWidth={2.5} fill="currentColor" />
    </span>
  )
}

function SessionCard({
  session,
  onLaunch,
}: {
  session: TrainSession
  onLaunch?: () => void
}) {
  const isToday = session.status === 'a-venir'
  const [dateLabel, sessionName = ''] = session.headerLabel.split(' · ')
  const cta = session.ctaLabel ?? 'LANCER'

  return (
    <article
      className={`rounded-rg-card p-rg-card ${
        isToday
          ? 'border border-rg-red/50 bg-gradient-to-r from-rg-red/20 via-rg-red/10 to-rg-card'
          : 'bg-rg-card'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <SessionStatusIcon status={session.status} />
          <div className="min-w-0">
            <p className="text-rg-micro uppercase text-rg-muted">{dateLabel}</p>
            <p
              className={`${condensed} text-2xl font-black uppercase leading-none text-rg-white`}
            >
              {sessionName}
            </p>
          </div>
        </div>

        {isToday ? (
          <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
            {session.metaLine ? (
              <p className="text-[11px] font-semibold uppercase tracking-wider text-rg-white/75">
                {session.metaLine}
              </p>
            ) : null}
            <button
              type="button"
              onClick={onLaunch}
              className={`${condensed} flex items-center gap-1 rounded-full bg-rg-red px-4 py-1.5 text-sm font-black uppercase tracking-wider text-rg-white shadow-[0_4px_12px_rgba(255,7,2,0.35)]`}
            >
              {cta}
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-4 border-l border-rg-white/10 pl-4 text-right">
            <div>
              <p className={`${condensed} text-rg-num font-black tabular-nums text-rg-white`}>
                {session.exercisesDone}
              </p>
              <p className="text-rg-micro uppercase text-rg-muted">EXOS</p>
            </div>
            <div>
              <p className={`${condensed} text-rg-num font-black tabular-nums text-rg-white`}>
                {session.seriesDone}
              </p>
              <p className="text-rg-micro uppercase text-rg-muted">SÉRIES</p>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

export type TrainScreenUIProps = {
  /** When true, hide the fixture bottom nav — AppLayout BottomNav is used instead. */
  embedded?: boolean
  days?: TrainDay[]
  hero?: TrainHero
  stats?: TrainStat[]
  gauges?: TrainGauge[]
  sessions?: TrainSession[]
  /** Carte Affluence live (Container). Fixture QA garde le mock si absent. */
  affluence?: ReactNode
  onSelectDay?: (dayId: string) => void
  onLaunch?: () => void
  onSettings?: () => void
  onPlayNav?: () => void
}

export function TrainScreenUI({
  embedded = false,
  days = trainScreenDays,
  hero = trainScreenHero,
  stats = trainScreenStats,
  gauges = trainScreenGauges,
  sessions = trainScreenSessions,
  affluence,
  onSelectDay,
  onLaunch,
  onSettings,
  onPlayNav,
}: TrainScreenUIProps) {
  const heroMeta = hero.metaLine ?? null

  return (
    <div className={`${embedded ? 'min-h-full' : 'min-h-[100dvh]'} bg-rg-black text-rg-white`}>
      <main
        className="flex flex-col gap-rg-stack px-rg-screen"
        style={{
          paddingBottom: embedded
            ? 'calc(var(--app-bottom-nav, 5.5rem) + env(safe-area-inset-bottom, 0px) + 1rem)'
            : 'calc(6.5rem + env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* Hero photo — full-bleed under status bar; overscroll bleed above */}
        <div className="relative -mx-rg-screen">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-full h-[50vh] overflow-hidden"
          >
            <img
              src={HERO_PHOTO}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-100 saturate-110"
            />
          </div>
          <section
            className="relative min-h-[380px] overflow-hidden"
            aria-labelledby="train-screen-title"
          >
            <img
              src={HERO_PHOTO}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-100 saturate-110"
            />
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-rg-black/65 via-transparent to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-rg-black via-rg-black/50 to-transparent"
              aria-hidden="true"
            />

            <div className="relative z-10 flex min-h-[380px] flex-col">
              <header
                className="relative flex w-full items-center justify-center px-rg-screen"
                style={{
                  paddingTop:
                    'max(var(--spacing-rg-screen, 16px), env(safe-area-inset-top, 0px))',
                }}
              >
                <h1 id="train-screen-title" className="text-rg-label uppercase text-rg-white">
                  TRAIN
                </h1>
                <button
                  type="button"
                  onClick={onSettings}
                  className="absolute right-rg-screen flex size-10 items-center justify-center rounded-full bg-rg-card/80 text-rg-white"
                  aria-label="Réglages"
                >
                  <Settings2 className="size-5" aria-hidden="true" />
                </button>
              </header>

              <div className="mt-auto flex flex-col items-center px-rg-screen pb-6 text-center">
                <h2
                  className={`${condensed} text-rg-title font-black uppercase leading-none text-rg-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]`}
                >
                  <span className="block">{hero.titleDay}</span>
                  <span className="block">{hero.titleFocus}</span>
                </h2>
                {heroMeta ? (
                  <p
                    className={`${condensed} mt-rg-stack text-rg-label font-bold uppercase tracking-widest text-rg-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]`}
                  >
                    {heroMeta}
                  </p>
                ) : null}
              </div>
            </div>
          </section>
        </div>

        {/* Day selector — semaine réelle (7 jours) */}
        <div className="flex gap-rg-day" aria-label="Jours de la semaine">
          {days.map((day) => {
            const active = day.active
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => onSelectDay?.(day.id)}
                aria-current={active ? 'date' : undefined}
                aria-label={`${day.label} ${day.dayNumber}${day.done ? ', séance faite' : ''}`}
                className={`flex min-h-[84px] min-w-0 flex-1 flex-col items-center justify-center gap-rg-day rounded-rg-day ${
                  active
                    ? 'bg-rg-red text-rg-white shadow-[0_0_20px_rgba(255,7,2,0.35)]'
                    : 'bg-rg-card text-rg-muted'
                }`}
              >
                <span className="text-rg-micro uppercase">{day.label}</span>
                <span
                  className={`${condensed} text-3xl font-black tabular-nums leading-none`}
                >
                  {day.dayNumber}
                </span>
                <span
                  className={`size-1 rounded-full ${
                    day.done ? 'bg-rg-red' : 'bg-transparent'
                  }`}
                  aria-hidden="true"
                />
              </button>
            )
          })}
        </div>

        {/* Stats + arc gauges */}
        <section className="flex flex-col gap-rg-stack" aria-label="Statistiques">
          <div className="grid grid-cols-3 gap-rg-stack">
            {stats.map((stat) => (
              <div key={stat.id} className="min-w-0 text-center">
                <p
                  className={`${condensed} text-rg-stat font-black tabular-nums leading-none text-rg-white`}
                >
                  {stat.value}
                </p>
                <p className="mt-rg-day text-rg-micro uppercase tracking-widest text-rg-muted">
                  {stat.id === 'minutes' ? 'MIN' : stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-rg-stack">
            {gauges.map((tile) => (
              <div
                key={tile.id}
                className="flex flex-col items-center rounded-rg-card bg-rg-card p-4"
              >
                <ArcGauge progress={tile.progress} label={tile.valueLabel} />
                <p className="mt-rg-stack text-rg-micro uppercase tracking-widest text-rg-muted">
                  {tile.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Sessions + affluence — gap régulier, pas de marge négative / clip */}
        <div className="flex flex-col gap-rg-stack">
          {sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onLaunch={session.status === 'a-venir' ? onLaunch : undefined}
            />
          ))}
          {affluence ?? (
            <GymCrowdCardUI
              {...gymCrowdReadyCalme}
              onOpenMaps={() => undefined}
              onEditGym={() => undefined}
            />
          )}
        </div>
      </main>

      {/* Bottom bar — fixture only (embedded uses AppLayout BottomNav) */}
      {!embedded ? (
        <nav
          className="fixed inset-x-0 bottom-0 bg-rg-black px-rg-screen pt-rg-stack"
          aria-label="Navigation principale"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="flex items-center justify-between">
            {navTabs.slice(0, 2).map((item) => {
              const Icon = item.icon
              const active = 'active' in item && item.active
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  aria-current={active ? 'page' : undefined}
                  className={`flex size-12 items-center justify-center rounded-rg-nav ${
                    active ? 'bg-rg-white/15 text-rg-white' : 'text-rg-muted'
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </button>
              )
            })}

            <button
              type="button"
              aria-label="Lancer la séance"
              onClick={onPlayNav ?? onLaunch}
              className="flex size-14 items-center justify-center rounded-full bg-rg-red text-rg-white shadow-[0_0_24px_rgba(255,7,2,0.5)]"
            >
              <Play className="size-6 fill-current" aria-hidden="true" />
            </button>

            {navTabs.slice(2).map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  className="flex size-12 items-center justify-center rounded-rg-nav text-rg-muted"
                >
                  <Icon className="size-5" aria-hidden="true" />
                </button>
              )
            })}
          </div>
        </nav>
      ) : null}
    </div>
  )
}
