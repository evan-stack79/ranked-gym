import { explorerFeatured, explorerSports } from '../trainExplore.mock'

const condensed = "font-['Barlow_Condensed']"
const photoFilter = 'saturate-[.68] contrast-[1.05] brightness-[1.02]'
const veloFilter = 'saturate-50 contrast-[1.06] brightness-100'

export type ExplorerTabProps = {
  onLaunchSport?: (sportId: string) => void
}

export function ExplorerTab({ onLaunchSport }: ExplorerTabProps) {
  return (
    <div>
      <div className="mt-5 px-4">
        <article
          className="relative h-[370px] w-full overflow-hidden rounded-[22px] bg-rg-card"
          aria-label="CARDIO BOXE"
          role="button"
          tabIndex={0}
          onClick={() => onLaunchSport?.(explorerFeatured.sportId)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onLaunchSport?.(explorerFeatured.sportId)
            }
          }}
        >
          <img
            src={explorerFeatured.photo}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover ${photoFilter}`}
            style={{ objectPosition: '50% 28%' }}
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-rg-black/85 via-rg-black/30 to-transparent"
            aria-hidden="true"
          />
          <span
            className={`${condensed} absolute left-4 top-4 flex h-7 items-center rounded-full border border-white/18 bg-white/18 px-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-rg-white backdrop-blur-[14px]`}
          >
            {explorerFeatured.badge}
          </span>
          <div className="absolute bottom-[18px] left-[18px] right-[18px]">
            {explorerFeatured.blurbLines.map((line) => (
              <p key={line} className="text-[15px] leading-[1.3] text-rg-white/55">
                {line}
              </p>
            ))}
            <h2
              className={`${condensed} mt-2 text-[56px] font-black uppercase leading-[0.9] tracking-[0.02em] text-rg-white`}
            >
              <span className="block">{explorerFeatured.titleLines[0]}</span>
              <span className="block">{explorerFeatured.titleLines[1]}</span>
            </h2>
          </div>
        </article>
      </div>

      <section className="mt-7" aria-labelledby="par-sport">
        <h2
          id="par-sport"
          className={`${condensed} px-4 text-[26px] font-black uppercase tracking-[0.02em] text-rg-white`}
        >
          PAR SPORT
        </h2>
        <div className="mt-3.5 flex flex-col gap-3.5 px-4">
          {explorerSports.map((sport) => {
            const filter = sport.id === 'velo' ? veloFilter : photoFilter
            return (
              <article
                key={sport.id}
                className="relative h-[170px] w-full overflow-hidden rounded-[22px] bg-rg-card"
                aria-label={sport.label}
                role="button"
                tabIndex={0}
                onClick={() => onLaunchSport?.(sport.sportId)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onLaunchSport?.(sport.sportId)
                  }
                }}
              >
                <img
                  src={sport.photo}
                  alt=""
                  className={`absolute inset-0 h-full w-full object-cover ${filter}`}
                  style={{ objectPosition: sport.objectPosition }}
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-rg-black/75 via-rg-black/10 to-transparent"
                  aria-hidden="true"
                />
                <p
                  className={`${condensed} absolute bottom-[18px] left-[18px] text-[30px] font-black uppercase tracking-[0.02em] text-rg-white`}
                >
                  {sport.label}
                </p>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
