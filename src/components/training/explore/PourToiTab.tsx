import { Bookmark, Calendar, Ellipsis, Play } from 'lucide-react'
import { pourToiHero, pourToiRankCards } from '../trainExplore.mock'

const condensed = "font-['Barlow_Condensed']"
const photoFilter = 'saturate-[.68] contrast-[1.05] brightness-[1.02]'
const hideScrollbar =
  '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'

const heroBottomGrad =
  'linear-gradient(to top, rgba(29,31,32,0.96) 0%, rgba(29,31,32,0.75) 34%, rgba(29,31,32,0) 66%)'
const heroTopGrad =
  'linear-gradient(to bottom, rgba(29,31,32,0.30) 0%, rgba(29,31,32,0) 22%)'
const rankGrad =
  'linear-gradient(to top, rgba(29,31,32,1) 0%, rgba(29,31,32,0.55) 50%, rgba(29,31,32,0) 100%)'

export type PourToiTabProps = {
  onLaunch?: () => void
  onPlan?: () => void
  onLaunchSport?: (sportId: string) => void
  title?: string
  meta?: string
}

export function PourToiTab({ onLaunch, onPlan, onLaunchSport, title, meta }: PourToiTabProps) {
  const titleLines =
    title && title.trim()
      ? title
          .trim()
          .split(/\n+/)
          .map((line) => line.trim())
          .filter(Boolean)
      : [...pourToiHero.titleLines]
  const metaText = meta && meta.trim() ? meta.trim() : pourToiHero.meta

  return (
    <div>
      <article
        className="relative mx-4 mt-5 h-[480px] w-[358px] max-w-[calc(100%-2rem)] overflow-hidden rounded-[22px] bg-rg-card"
        aria-label="Séance du jour"
      >
        <img
          src={pourToiHero.photo}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover ${photoFilter}`}
          style={{ objectPosition: pourToiHero.objectPosition }}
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

        <div className="absolute right-[14px] top-[14px] flex gap-2.5">
          <button
            type="button"
            inert
            aria-label="Enregistrer"
            className="flex size-10 items-center justify-center rounded-full border border-white/14 bg-[rgba(29,31,32,0.5)] text-rg-white backdrop-blur-[14px]"
          >
            <Bookmark className="size-5" strokeWidth={2} aria-hidden="true" />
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

        <div className="absolute bottom-[146px] left-4 right-4 text-center">
          <h2
            className={`${condensed} text-[50px] font-black uppercase leading-[0.92] tracking-[0.02em] text-rg-white`}
          >
            {titleLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
          <p className="mt-2.5 text-[15px] text-rg-white/70">{metaText}</p>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onLaunch}
            // TODO(Lancer) — branché via onLaunch quand fourni
            className={`${condensed} flex h-[54px] items-center justify-center gap-2 rounded-[14px] bg-rg-red text-[16px] font-black uppercase tracking-[0.08em] text-rg-white`}
          >
            <Play className="size-[18px] fill-rg-white text-rg-white" aria-hidden="true" />
            LANCER LA SÉANCE
          </button>
          <button
            type="button"
            onClick={onPlan}
            className={`${condensed} flex h-[54px] items-center justify-center gap-2 rounded-[14px] border border-white/10 bg-rg-black text-[16px] font-black uppercase tracking-[0.08em] text-rg-white`}
          >
            <Calendar className="size-[18px]" strokeWidth={2} aria-hidden="true" />
            PLANIFIER
          </button>
        </div>
      </article>

      <section className="mt-7" aria-labelledby="pour-ton-rang">
        <div className="flex items-end justify-between px-4">
          <h2
            id="pour-ton-rang"
            className={`${condensed} text-[26px] font-black uppercase tracking-[0.02em] text-rg-white`}
          >
            POUR TON RANG
          </h2>
          <button
            type="button"
            inert
            className={`${condensed} text-[11px] font-extrabold uppercase tracking-[0.08em] text-rg-white/55`}
          >
            TOUT VOIR ›
          </button>
        </div>
        <div className={`mt-3 flex gap-3 overflow-x-auto px-4 ${hideScrollbar}`}>
          {pourToiRankCards.map((card) => (
            <article
              key={card.id}
              className="relative h-[190px] w-[140px] shrink-0 overflow-hidden rounded-[22px] bg-rg-card"
              aria-label={card.title}
              role="button"
              tabIndex={0}
              onClick={() => onLaunchSport?.(card.sportId)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onLaunchSport?.(card.sportId)
                }
              }}
            >
              <img
                src={card.photo}
                alt=""
                className={`absolute inset-0 h-full w-full object-cover ${photoFilter}`}
                style={{ objectPosition: card.objectPosition }}
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{ background: rankGrad }}
                aria-hidden="true"
              />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p
                  className={`${condensed} text-[20px] font-black uppercase leading-[0.95] tracking-[0.02em] text-rg-white`}
                >
                  {card.title}
                </p>
                <p className="mt-1.5 text-[12px] text-rg-white/70">{card.meta}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
