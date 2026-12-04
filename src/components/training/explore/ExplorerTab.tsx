import { explorerFeatured, explorerSports } from '../trainExplore.mock'

const condensed = "font-['Barlow_Condensed']"
const photoFilter = 'saturate-[.68] contrast-[1.05] brightness-[1.02]'
const veloFilter = 'saturate-50 contrast-[1.06] brightness-100'

const featuredGrad =
  'linear-gradient(to top, rgba(29,31,32,0.94) 0%, rgba(29,31,32,0.55) 36%, rgba(29,31,32,0) 68%)'
const sportGrad =
  'linear-gradient(to top, rgba(29,31,32,0.88) 0%, rgba(29,31,32,0.40) 38%, rgba(29,31,32,0) 70%)'

export function ExplorerTab() {
  return (
    <div>
      <article
        className="relative mx-4 mt-5 h-[370px] w-[358px] max-w-[calc(100%-2rem)] overflow-hidden rounded-[22px] bg-rg-card"
        aria-label="CARDIO BOXE"
      >
        <img
          src={explorerFeatured.photo}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover ${photoFilter}`}
          style={{ objectPosition: explorerFeatured.objectPosition }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: featuredGrad }}
          aria-hidden="true"
        />
        <span
          className={`${condensed} absolute left-4 top-4 flex h-7 items-center rounded-full border border-white/18 bg-white/18 px-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-rg-white backdrop-blur-[14px]`}
        >
          {explorerFeatured.badge}
        </span>
        <div className="absolute bottom-[18px] left-[18px] right-[18px]">
          {explorerFeatured.blurbLines.map((line) => (
            <p key={line} className="text-[15px] leading-[1.3] text-rg-white/70">
              {line}
            </p>
          ))}
          <h2
            className={`${condensed} mt-2 text-[54px] font-black uppercase leading-[0.92] tracking-[0.02em] text-rg-white`}
          >
            <span className="block">{explorerFeatured.titleLines[0]}</span>
            <span className="block">{explorerFeatured.titleLines[1]}</span>
          </h2>
        </div>
      </article>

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
              >
                <img
                  src={sport.photo}
                  alt=""
                  className={`absolute inset-0 h-full w-full object-cover ${filter}`}
                  style={{ objectPosition: sport.objectPosition }}
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: sportGrad }}
                  aria-hidden="true"
                />
                <p
                  className={`${condensed} absolute bottom-4 left-[18px] text-[30px] font-black uppercase tracking-[0.02em] text-rg-white`}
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
