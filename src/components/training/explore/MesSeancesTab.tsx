import {
  Activity,
  Bike,
  Dumbbell,
  Footprints,
  PersonStanding,
  Swords,
  type LucideIcon,
} from 'lucide-react'
import type { WorkoutNote } from '../../../types/training'
import {
  buildMesSeancesGroups,
  type ExploreHistorySport,
} from '../trainExplore.mock'

const condensed = "font-['Barlow_Condensed']"

const SPORT_ICON: Record<ExploreHistorySport, LucideIcon> = {
  Muscu: Dumbbell,
  Course: Footprints,
  Boxe: Swords,
  Mobilité: Activity,
  Vélo: Bike,
  'Poids du corps': PersonStanding,
}

export type MesSeancesTabProps = {
  notes?: WorkoutNote[]
}

export function MesSeancesTab({ notes }: MesSeancesTabProps) {
  const groups = buildMesSeancesGroups(notes)

  return (
    <div>
      {groups.map((group, index) => (
        <section
          key={group.id}
          className={index === 0 ? 'mt-6' : 'mt-7'}
          aria-labelledby={`mes-seances-${group.id}`}
        >
          <h2
            id={`mes-seances-${group.id}`}
            className={`${condensed} px-4 text-[22px] font-extrabold uppercase tracking-[0.02em] text-rg-white`}
          >
            {group.title}
          </h2>
          <ul className="mt-3 flex flex-col gap-3 px-4">
            {group.cards.map((card) => {
              const Icon = SPORT_ICON[card.sport]
              return (
                <li
                  key={card.id}
                  className="flex h-[100px] items-center overflow-hidden rounded-[22px] bg-rg-card"
                >
                  <div className="flex h-full w-[70px] shrink-0 items-center justify-center text-rg-white">
                    <Icon className="size-[50px]" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1 pr-[18px]">
                    <p
                      className={`${condensed} text-[32px] font-black uppercase leading-none tracking-[0.02em] text-rg-white`}
                    >
                      {card.metric}
                    </p>
                    <p className="mt-1.5 text-[15px] text-rg-white/55">{card.meta}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
