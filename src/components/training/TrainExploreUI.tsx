import { useState } from 'react'
import { Calendar } from 'lucide-react'
import {
  TRAIN_EXPLORE_PILLS,
  trainExploreActivities,
  trainExploreObjectPosition,
  trainExploreProgramme,
  trainExploreSessions,
  type TrainExplorePill,
} from './trainExplore.mock'

const condensed = "font-['Barlow_Condensed']"
const photoFilter = 'saturate-[.68] contrast-[1.05] brightness-[1.02]'
const veloFilter = 'saturate-50 contrast-[1.06]'
const hideScrollbar =
  '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'

const programmeGradient =
  'linear-gradient(to top, rgba(29,31,32,1) 0%, rgba(29,31,32,0.82) 36%, rgba(29,31,32,0.08) 70%, rgba(29,31,32,0.15) 100%)'

export type TrainExploreUIProps = {
  onPlan?: () => void
}

export function TrainExploreUI({ onPlan }: TrainExploreUIProps) {
  const [pill, setPill] = useState<TrainExplorePill>('EXPLORER')
  const programmeLines = trainExploreProgramme.title.split(' DE ')

  return (
    <div className="min-h-full bg-rg-black text-rg-white">
      <div
        className="flex flex-col"
        style={{
          paddingBottom:
            'calc(var(--app-bottom-nav, 5.5rem) + env(safe-area-inset-bottom, 0px) + 1rem)',
        }}
      >
        <header
          className="flex min-h-12 items-center justify-between px-4"
          style={{
            paddingTop: 'calc(env(safe-area-inset-top, 0px) + 7px)',
          }}
        >
          <h1
            className={`${condensed} text-[44px] font-black uppercase leading-[0.9] tracking-[0.02em] text-rg-white`}
          >
            TRAIN
          </h1>
          <button
            type="button"
            onClick={onPlan}
            // TODO(Planifier)
            inert={onPlan ? undefined : true}
            aria-label="Planifier"
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-rg-card text-rg-white"
          >
            <Calendar className="size-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        <div className={`mt-4 flex gap-2.5 overflow-x-auto px-4 ${hideScrollbar}`}>
          {TRAIN_EXPLORE_PILLS.map((label) => {
            const active = pill === label
            return (
              <button
                key={label}
                type="button"
                onClick={() => setPill(label)}
                className={`${condensed} h-[38px] shrink-0 rounded-full px-[18px] text-[15px] font-extrabold uppercase tracking-[0.06em] ${
                  active
                    ? 'bg-rg-white text-rg-black'
                    : 'bg-rg-card text-rg-white/85'
                }`}
                aria-pressed={active}
              >
                {label}
              </button>
            )
          })}
        </div>

        <section className="mt-[34px]" aria-labelledby="train-explore-activities">
          <h2
            id="train-explore-activities"
            className={`${condensed} px-4 text-[32px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
          >
            TYPES D&apos;ACTIVITÉ
          </h2>
          <div
            className={`mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 ${hideScrollbar}`}
          >
            {trainExploreActivities.map((activity) => {
              const filter =
                activity.id === 'velo' ? veloFilter : photoFilter
              return (
                <div
                  key={activity.id}
                  className="w-[144px] shrink-0 snap-start"
                >
                  <div className="size-[144px] overflow-hidden rounded-[20px] bg-rg-card">
                    <img
                      src={activity.photo}
                      alt=""
                      className={`h-full w-full object-cover ${filter}`}
                      style={{
                        objectPosition:
                          trainExploreObjectPosition[activity.id] ?? '50% 50%',
                      }}
                    />
                  </div>
                  <p
                    className={`${condensed} mt-2.5 truncate text-[16px] font-extrabold uppercase tracking-[0.06em] text-rg-white`}
                  >
                    {activity.label}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        <section className="mt-[34px]" aria-labelledby="train-explore-sessions">
          <div className="px-4">
            <h2
              id="train-explore-sessions"
              className={`${condensed} text-[32px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
            >
              SÉANCES
            </h2>
            <p className="mt-[7px] text-[15px] leading-[1.25] text-rg-muted">
              Choisies pour toi
            </p>
          </div>
          <ul className="mt-[18px] flex flex-col gap-5 px-4">
            {trainExploreSessions.map((session) => (
              <li key={session.id} className="flex items-center gap-4">
                <div className="h-[104px] w-[184px] shrink-0 overflow-hidden rounded-2xl bg-rg-card">
                  <img
                    src={session.photo}
                    alt=""
                    className={`h-full w-full object-cover ${photoFilter}`}
                    style={{
                      objectPosition:
                        trainExploreObjectPosition[session.id] ?? '50% 50%',
                    }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`${condensed} truncate text-[22px] font-black uppercase tracking-[0.02em] text-rg-white`}
                  >
                    {session.title}
                  </p>
                  <p className="mt-1.5 text-[15px] leading-[1.25] text-rg-muted">
                    {session.meta}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-[34px]" aria-labelledby="train-explore-programmes">
          <div className="px-4">
            <h2
              id="train-explore-programmes"
              className={`${condensed} text-[32px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
            >
              PROGRAMMES
            </h2>
            <p className="mt-[7px] text-[15px] leading-[1.25] text-rg-muted">
              Pour progresser
            </p>
          </div>
          <article
            className="relative mx-4 mt-4 h-[240px] w-[358px] max-w-[calc(100%-2rem)] overflow-hidden rounded-3xl bg-rg-card"
            aria-label={trainExploreProgramme.title}
          >
            <img
              src={trainExploreProgramme.photo}
              alt=""
              className={`absolute inset-0 h-full w-full object-cover ${photoFilter}`}
              style={{
                objectPosition: trainExploreObjectPosition.programme,
              }}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: programmeGradient }}
              aria-hidden="true"
            />
            <div className="absolute bottom-5 left-5 right-5">
              <h3
                className={`${condensed} text-[40px] font-black uppercase leading-[0.92] tracking-[0.02em] text-rg-white`}
              >
                <span className="block">{programmeLines[0]}</span>
                <span className="block">
                  {programmeLines.length > 1
                    ? `DE ${programmeLines.slice(1).join(' DE ')}`
                    : null}
                </span>
              </h3>
              <p className="mt-2 text-[15px] leading-[1.25] text-rg-white">
                {trainExploreProgramme.meta}
              </p>
            </div>
          </article>
        </section>
      </div>
    </div>
  )
}
