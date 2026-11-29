import { Check, Dumbbell, Home, Play, Salad, Settings2, User, X } from 'lucide-react'
import {
  trainScreenDays,
  trainScreenHero,
  trainScreenSessions,
  trainScreenStats,
  type TrainSession,
} from './trainScreen.mock'

const condensed = "font-['Barlow_Condensed']"

const visibleDays = trainScreenDays.filter((day) => day.dayNumber >= 24 && day.dayNumber <= 28)

const navTabs = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'train', label: 'Train', icon: Dumbbell, active: true },
  { id: 'nutrition', label: 'Nutrition', icon: Salad },
  { id: 'profile', label: 'Profil', icon: User },
] as const

const gaugeTiles = [
  { id: 'volume', label: 'Volume hebdo', valueLabel: '85%', progress: 0.85 },
  { id: 'regularite', label: 'Régularité', valueLabel: '100%', progress: 1 },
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
          stroke="#ffffff"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-1">
        <span className={`${condensed} text-rg-num font-black tabular-nums text-rg-white`}>
          {label}
        </span>
      </div>
    </div>
  )
}

function SessionStatusIcon({ status }: { status: TrainSession['status'] }) {
  if (status === 'validee') {
    return (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rg-black text-rg-white">
        <Check className="size-5" strokeWidth={2.5} aria-hidden="true" />
      </span>
    )
  }

  if (status === 'ratee') {
    return (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rg-black text-rg-muted">
        <X className="size-5" strokeWidth={2.5} aria-hidden="true" />
      </span>
    )
  }

  return (
    <span
      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-rg-muted"
      aria-hidden="true"
    />
  )
}

function SessionCard({ session }: { session: TrainSession }) {
  return (
    <article className="rounded-rg-card bg-rg-card p-rg-card">
      <p className="text-rg-micro uppercase text-rg-muted">{session.headerLabel}</p>
      <div className="mt-rg-stack flex items-center gap-rg-stack">
        <SessionStatusIcon status={session.status} />
        {session.status === 'a-venir' ? (
          <p className="text-rg-muted">{session.upcomingCopy}</p>
        ) : (
          <div className="flex gap-rg-card">
            <div>
              <p className={`${condensed} text-rg-num font-black tabular-nums text-rg-white`}>
                {session.exercisesDone}
              </p>
              <p className="text-rg-micro text-rg-muted">
                exos
                <br />
                faits
              </p>
            </div>
            <div>
              <p className={`${condensed} text-rg-num font-black tabular-nums text-rg-white`}>
                {session.seriesDone}
              </p>
              <p className="text-rg-micro text-rg-muted">
                séries
                <br />
                faites
              </p>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

export function TrainScreenUI() {
  return (
    <div className="min-h-[100dvh] bg-rg-black text-rg-white">
      <main
        className="flex flex-col gap-rg-stack px-rg-screen"
        style={{ paddingBottom: 'calc(6.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {/* Hero poster */}
        <section
          className="relative -mx-rg-screen flex min-h-[340px] flex-col items-center justify-end overflow-hidden pb-6 text-center"
          aria-labelledby="train-screen-title"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 120% 80% at 50% 0%, #2a2c2e 0%, #1d1f20 55%, #1d1f20 100%), linear-gradient(180deg, #2a2c2e 0%, #1d1f20 70%, #1d1f20 100%)',
          }}
        >
          <p
            className={`pointer-events-none absolute inset-x-0 top-8 text-center text-[120px] font-black leading-none text-rg-white/[0.06] ${condensed} uppercase`}
            aria-hidden="true"
          >
            UPPER
          </p>

          <header className="relative z-10 flex w-full items-center justify-center px-rg-screen pt-rg-screen">
            <h1 id="train-screen-title" className="text-rg-label uppercase text-rg-white">
              TRAIN
            </h1>
            <button
              type="button"
              className="absolute right-rg-screen flex size-10 items-center justify-center rounded-full bg-rg-card text-rg-white"
              aria-label="Réglages"
            >
              <Settings2 className="size-5" aria-hidden="true" />
            </button>
          </header>

          <div className="relative z-10 mt-auto flex flex-col items-center px-rg-screen">
            <h2
              className={`${condensed} text-rg-title font-black uppercase leading-none text-rg-white`}
            >
              <span className="block">{trainScreenHero.titleDay}</span>
              <span className="block">{trainScreenHero.titleFocus}</span>
            </h2>
            <p
              className={`${condensed} mt-rg-stack text-rg-label font-bold uppercase tracking-widest text-rg-muted`}
            >
              45 MIN · 6 EXOS
            </p>
          </div>
        </section>

        {/* Day selector — 5 cards MAR→SAM */}
        <div className="flex gap-rg-day" aria-label="Jours de la semaine">
          {visibleDays.map((day) => {
            const active = day.active
            return (
              <button
                key={day.id}
                type="button"
                aria-current={active ? 'date' : undefined}
                aria-label={`${day.label} ${day.dayNumber}${day.done ? ', séance faite' : ''}`}
                className={`flex min-h-[84px] min-w-0 flex-1 flex-col items-center justify-center gap-rg-day rounded-rg-day ${
                  active ? 'bg-rg-white text-rg-black' : 'bg-rg-card text-rg-muted'
                }`}
              >
                <span className="text-rg-micro uppercase">{day.label}</span>
                <span
                  className={`${condensed} text-3xl font-black tabular-nums leading-none`}
                >
                  {day.dayNumber}
                </span>
                <span
                  className={`size-1 rounded-full ${day.done ? 'bg-rg-muted' : 'bg-transparent'}`}
                  aria-hidden="true"
                />
              </button>
            )
          })}
        </div>

        {/* Stats + arc gauges */}
        <section className="flex flex-col gap-rg-stack" aria-label="Statistiques">
          <div className="grid grid-cols-3 gap-rg-stack">
            {trainScreenStats.map((stat) => (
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
            {gaugeTiles.map((tile) => (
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

        {/* Sessions */}
        <div className="flex flex-col gap-rg-stack">
          {trainScreenSessions.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </div>
      </main>

      {/* Bottom bar — 4 tabs + red center */}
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
    </div>
  )
}
