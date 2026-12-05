import { ChevronLeft, ChevronRight, Ellipsis, Play, Plus } from 'lucide-react'
import type { ExploreProgramme } from '../trainExplore.mock'

const condensed = "font-['Barlow_Condensed']"
const photoFilter = 'saturate-[.68] contrast-[1.05] brightness-[1.02]'

const heroBottomGrad =
  'linear-gradient(to top, rgba(29,31,32,1) 0%, rgba(29,31,32,0.7) 30%, rgba(29,31,32,0) 62%)'
const heroTopGrad =
  'linear-gradient(to bottom, rgba(29,31,32,0.35) 0%, rgba(29,31,32,0) 20%)'

export type ProgrammeDetailProps = {
  programme: ExploreProgramme
  onBack: () => void
  onLaunch?: () => void
}

export function ProgrammeDetail({ programme, onBack, onLaunch }: ProgrammeDetailProps) {
  const sessionsRight = `${programme.sessionsCount} SÉANCES`

  return (
    <div className="min-h-full bg-rg-black text-rg-white">
      <div
        className="flex flex-col"
        style={{
          paddingBottom:
            'calc(var(--app-bottom-nav, 5.5rem) + env(safe-area-inset-bottom, 0px) + 1rem)',
        }}
      >
        <div className="relative h-[470px] w-full overflow-hidden">
          <img
            src={programme.photo}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover ${photoFilter} ${
              programme.mirror ? 'scale-x-[-1]' : ''
            }`}
            style={{
              objectPosition: programme.detailObjectPosition ?? programme.objectPosition,
            }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: heroBottomGrad }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: heroTopGrad }}
            aria-hidden="true"
          />

          <div
            className="absolute left-4 right-4 flex items-center justify-between"
            style={{ top: 'calc(env(safe-area-inset-top, 0px) + 7px)' }}
          >
            <button
              type="button"
              onClick={onBack}
              aria-label="Retour"
              className="flex size-10 items-center justify-center rounded-full border border-white/14 bg-[rgba(29,31,32,0.5)] text-rg-white backdrop-blur-[14px]"
            >
              <ChevronLeft className="size-5" strokeWidth={2} aria-hidden="true" />
            </button>
            <div className="flex gap-2.5">
              <button
                type="button"
                inert
                aria-label="Ajouter"
                className="flex size-10 items-center justify-center rounded-full border border-white/14 bg-[rgba(29,31,32,0.5)] text-rg-white backdrop-blur-[14px]"
              >
                <Plus className="size-5" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                inert
                aria-label="Plus d’options"
                className="flex size-10 items-center justify-center rounded-full border border-white/14 bg-[rgba(29,31,32,0.5)] text-rg-white backdrop-blur-[14px]"
              >
                <Ellipsis className="size-5" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="absolute bottom-2 left-4 right-4">
            <h1
              className={`${condensed} text-[56px] font-black uppercase leading-[0.92] tracking-[0.02em] text-rg-white`}
            >
              <span className="block">{programme.titleLines[0]}</span>
              <span className="block">{programme.titleLines[1]}</span>
            </h1>
            <p className="mt-2.5 text-[15px] text-rg-white/70">{programme.subtitle}</p>
            <p
              className={`${condensed} mt-2 text-[12px] font-extrabold uppercase tracking-[0.12em] text-rg-white/55`}
            >
              {programme.updatedLabel ?? programme.sessionsLabel}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLaunch}
          className={`${condensed} mx-4 mt-[18px] flex h-14 items-center justify-center gap-2 rounded-full border border-white/8 bg-rg-card text-[18px] font-black uppercase tracking-[0.08em] text-rg-white`}
        >
          <Play className="size-[18px] fill-rg-red text-rg-red" aria-hidden="true" />
          COMMENCER
        </button>

        <p className="mx-4 mt-[18px] text-[15px] leading-[1.4] text-rg-white/70">
          {programme.description}{' '}
          <span className={`${condensed} text-[13px] font-extrabold uppercase tracking-[0.08em] text-rg-white`}>
            PLUS
          </span>
        </p>

        <section className="mt-7" aria-labelledby="dans-ce-programme">
          <div className="flex items-end justify-between px-4">
            <h2
              id="dans-ce-programme"
              className={`${condensed} text-[26px] font-black uppercase tracking-[0.02em] text-rg-white`}
            >
              DANS CE PROGRAMME
            </h2>
            <span
              className={`${condensed} text-[11px] font-extrabold uppercase tracking-[0.08em] text-rg-white/55`}
            >
              {sessionsRight}
            </span>
          </div>
          <ul className="mt-3.5 flex flex-col gap-3.5 px-4">
            {programme.weeks.map((week) => (
              <li key={week.id} className="flex items-center gap-3.5">
                <div className="relative h-[94px] w-[168px] shrink-0 overflow-hidden rounded-2xl bg-rg-card">
                  <img
                    src={week.photo}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover ${photoFilter}`}
                    style={{ objectPosition: week.objectPosition }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`${condensed} text-[20px] font-black uppercase tracking-[0.02em] text-rg-white`}
                  >
                    {week.title}
                  </p>
                  <p className="mt-1.5 text-[13px] text-rg-white/55">{week.meta}</p>
                </div>
                <ChevronRight
                  className="size-[18px] shrink-0 text-rg-white/35"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
