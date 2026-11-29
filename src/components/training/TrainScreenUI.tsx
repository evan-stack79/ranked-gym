import {
  Check,
  Clock,
  Dumbbell,
  History,
  Home,
  Play,
  Salad,
  Settings2,
  Trophy,
  User,
  X,
} from 'lucide-react'
import {
  trainScreenDays,
  trainScreenHero,
  trainScreenSessions,
  trainScreenStats,
  type TrainSession,
} from './trainScreen.mock'

const navItemsLeft = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'train', label: 'Train', icon: Dumbbell, active: true },
  { id: 'trophy', label: 'Classement', icon: Trophy },
] as const

const navItemsRight = [
  { id: 'nutrition', label: 'Nutrition', icon: Salad },
  { id: 'history', label: 'Historique', icon: History },
  { id: 'profile', label: 'Profil', icon: User },
] as const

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
              <p className="text-rg-num font-black tabular-nums text-rg-white">
                {session.exercisesDone}
              </p>
              <p className="text-rg-micro text-rg-muted">
                exos
                <br />
                faits
              </p>
            </div>
            <div>
              <p className="text-rg-num font-black tabular-nums text-rg-white">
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
    <div className="min-h-[100dvh] bg-rg-black px-rg-screen text-rg-white">
      <main
        className="flex flex-col gap-rg-stack"
        style={{ paddingBottom: 'calc(5.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {/* Hero */}
        <section className="relative overflow-hidden bg-rg-black pt-rg-screen" aria-labelledby="train-screen-title">
          <p
            className="pointer-events-none absolute inset-x-0 top-0 text-center text-rg-hero font-black uppercase text-rg-white/10"
            aria-hidden="true"
          >
            {trainScreenHero.watermark}
          </p>

          <header className="relative flex items-center justify-center">
            <h1 id="train-screen-title" className="text-rg-label uppercase text-rg-white">
              TRAIN
            </h1>
            <button
              type="button"
              className="absolute right-0 flex size-10 items-center justify-center rounded-full bg-rg-card text-rg-white"
              aria-label="Réglages"
            >
              <Settings2 className="size-5" aria-hidden="true" />
            </button>
          </header>

          <div className="relative mt-rg-stack">
            <h2 className="text-rg-title font-black uppercase text-rg-white">
              <span className="block">{trainScreenHero.titleDay}</span>
              <span className="block">{trainScreenHero.titleFocus}</span>
            </h2>
            <div className="mt-rg-stack flex items-center gap-rg-card text-rg-muted">
              <span className="flex items-center gap-rg-day">
                <Clock className="size-4" aria-hidden="true" />
                <span>{trainScreenHero.duration}</span>
              </span>
              <span className="flex items-center gap-rg-day">
                <Dumbbell className="size-4" aria-hidden="true" />
                <span>{trainScreenHero.exerciseCount}</span>
              </span>
            </div>
          </div>
        </section>

        {/* Day selector */}
        <div className="flex gap-rg-day" aria-label="Jours de la semaine">
          {trainScreenDays.map((day) => {
            const active = day.active
            return (
              <button
                key={day.id}
                type="button"
                aria-current={active ? 'date' : undefined}
                aria-label={`${day.label} ${day.dayNumber}${day.done ? ', séance faite' : ''}`}
                className={`flex min-w-0 flex-1 flex-col items-center gap-rg-day rounded-rg-day py-rg-card ${
                  active
                    ? 'bg-rg-white text-rg-black'
                    : 'bg-rg-card/80 text-rg-muted'
                }`}
              >
                <span className="text-rg-micro uppercase">{day.label}</span>
                <span className="text-rg-num font-black tabular-nums">{day.dayNumber}</span>
                <span
                  className={`size-1 rounded-full ${day.done ? 'bg-rg-muted' : 'bg-transparent'}`}
                  aria-hidden="true"
                />
              </button>
            )
          })}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-rg-stack">
          {trainScreenStats.map((stat) => (
            <div
              key={stat.id}
              className="min-w-0 rounded-rg-card bg-rg-card p-rg-card"
              style={{ containerType: 'inline-size' }}
            >
              <p className="text-rg-label uppercase tracking-widest text-rg-muted">{stat.label}</p>
              <p
                className="font-black tabular-nums text-rg-white"
                style={{
                  fontSize: 'min(var(--text-rg-stat), calc(100cqi / 1.85))',
                  lineHeight: 'var(--text-rg-stat--line-height)',
                  letterSpacing: 'var(--text-rg-stat--letter-spacing)',
                }}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Sessions */}
        <div className="flex flex-col gap-rg-stack">
          {trainScreenSessions.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
        </div>
      </main>

      {/* Bottom bar */}
      <nav
        className="fixed inset-x-0 bottom-0 bg-rg-black px-rg-screen pt-rg-stack"
        aria-label="Navigation principale"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="flex items-center justify-between">
          {navItemsLeft.map((item) => {
            const Icon = item.icon
            const active = 'active' in item && item.active
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`flex size-12 items-center justify-center rounded-rg-nav ${
                  active ? 'bg-rg-white/20 text-rg-white' : 'bg-rg-black text-rg-muted'
                }`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </button>
            )
          })}

          <button
            type="button"
            aria-label="Lancer la séance"
            className="flex size-12 items-center justify-center rounded-full bg-rg-red text-rg-white ring-8 ring-rg-red/25"
          >
            <Play className="size-5 fill-current" aria-hidden="true" />
          </button>

          {navItemsRight.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                className="flex size-12 items-center justify-center rounded-rg-nav bg-rg-black text-rg-muted"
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
