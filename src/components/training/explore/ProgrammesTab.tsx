import { exploreProgrammes, type ExploreProgramme } from '../trainExplore.mock'

const condensed = "font-['Barlow_Condensed']"

function tintOverlay(tint: ExploreProgramme['tint']): string {
  if (tint === 'red') {
    return 'linear-gradient(to bottom, rgba(29,31,32,0.55) 0%, rgba(29,31,32,0.15) 50%, rgba(29,31,32,0.55) 100%)'
  }
  if (tint === 'card') {
    return 'linear-gradient(to bottom, rgba(29,31,32,0.5) 0%, rgba(29,31,32,0) 50%, rgba(29,31,32,0.4) 100%)'
  }
  return 'linear-gradient(to bottom, rgba(29,31,32,0.55) 0%, rgba(29,31,32,0) 50%, rgba(29,31,32,0.45) 100%)'
}

export type ProgrammesTabProps = {
  onOpenProgramme: (id: string) => void
}

export function ProgrammesTab({ onOpenProgramme }: ProgrammesTabProps) {
  return (
    <div className="mt-6 flex flex-col gap-4 px-4">
      {exploreProgrammes.map((programme) => (
        <button
          key={programme.id}
          type="button"
          onClick={() => onOpenProgramme(programme.id)}
          className="relative h-[280px] w-[358px] max-w-full overflow-hidden rounded-3xl bg-rg-card text-left"
          aria-label={programme.titleLines.join(' ')}
        >
          <img
            src={programme.photo}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover grayscale contrast-[1.08] brightness-[0.85] ${
              programme.mirror ? 'scale-x-[-1]' : ''
            }`}
            style={{ objectPosition: programme.objectPosition }}
          />
          {programme.tint === 'red' ? (
            <div className="absolute inset-0 bg-rg-red mix-blend-multiply" aria-hidden="true" />
          ) : null}
          {programme.tint === 'card' ? (
            <div
              className="absolute inset-0 bg-rg-card/60"
              aria-hidden="true"
            />
          ) : null}
          {programme.tint === 'black' ? (
            <div
              className="absolute inset-0 bg-rg-black/60"
              aria-hidden="true"
            />
          ) : null}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: tintOverlay(programme.tint) }}
            aria-hidden="true"
          />

          <div className="absolute left-5 top-5 right-5">
            <h2
              className={`${condensed} text-[36px] font-black uppercase leading-[0.95] tracking-[0.02em] text-rg-white`}
            >
              <span className="block">{programme.titleLines[0]}</span>
              <span className="block">{programme.titleLines[1]}</span>
            </h2>
            <p className="mt-2 text-[15px] text-rg-white/70">{programme.subtitle}</p>
          </div>

          <p
            className={`${condensed} absolute bottom-5 left-5 text-[13px] font-extrabold uppercase tracking-[0.12em] text-rg-white`}
          >
            {programme.sessionsLabel}
          </p>

          {programme.inProgress ? (
            <>
              <span
                className={`${condensed} absolute bottom-3.5 right-4 flex h-7 items-center rounded-full bg-rg-red px-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-rg-white`}
              >
                {programme.inProgress.label}
              </span>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/18" aria-hidden="true">
                <div
                  className="h-full bg-rg-red"
                  style={{ width: `${programme.inProgress.progress * 100}%` }}
                />
              </div>
            </>
          ) : null}
        </button>
      ))}
    </div>
  )
}
