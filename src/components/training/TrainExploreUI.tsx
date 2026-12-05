import { useEffect, useRef, useState } from 'react'
import { Calendar } from 'lucide-react'
import type { WorkoutNote } from '../../types/training'
import { ExplorerTab } from './explore/ExplorerTab'
import { MesSeancesTab } from './explore/MesSeancesTab'
import { PourToiTab } from './explore/PourToiTab'
import { ProgrammeDetail } from './explore/ProgrammeDetail'
import { ProgrammesTab } from './explore/ProgrammesTab'
import {
  TRAIN_EXPLORE_PILLS,
  findExploreProgramme,
  type TrainExplorePill,
} from './trainExplore.mock'

const condensed = "font-['Barlow_Condensed']"
const hideScrollbar =
  '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'

export type TrainExploreUIProps = {
  onPlan?: () => void
  onLaunch?: () => void
  onLaunchSport?: (sportId: string) => void
  onOpenNote?: (id: string) => void
  notes?: WorkoutNote[]
  title?: string
  meta?: string
}

export function TrainExploreUI({
  onPlan,
  onLaunch,
  onLaunchSport,
  onOpenNote,
  notes,
  title,
  meta,
}: TrainExploreUIProps) {
  const [pill, setPill] = useState<TrainExplorePill>('POUR TOI')
  const [detail, setDetail] = useState<string | null>(null)
  const pillsRef = useRef<HTMLDivElement>(null)
  const pillBtnRefs = useRef<Partial<Record<TrainExplorePill, HTMLButtonElement | null>>>({})

  useEffect(() => {
    const el = pillBtnRefs.current[pill]
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }
  }, [pill])

  const programme = detail ? findExploreProgramme(detail) : undefined
  if (programme) {
    return (
      <ProgrammeDetail
        programme={programme}
        onBack={() => setDetail(null)}
        onLaunch={onLaunch}
      />
    )
  }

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

        <div
          ref={pillsRef}
          className={`mt-4 flex gap-2.5 overflow-x-auto px-4 ${hideScrollbar}`}
        >
          {TRAIN_EXPLORE_PILLS.map((label) => {
            const active = pill === label
            return (
              <button
                key={label}
                type="button"
                ref={(node) => {
                  pillBtnRefs.current[label] = node
                }}
                onClick={() => setPill(label)}
                className={`${condensed} h-[38px] shrink-0 rounded-full px-[18px] text-[15px] font-extrabold uppercase tracking-[0.06em] ${
                  active ? 'bg-rg-white text-rg-black' : 'bg-rg-card text-rg-white/85'
                }`}
                aria-pressed={active}
              >
                {label}
              </button>
            )
          })}
        </div>

        {pill === 'POUR TOI' ? (
          <PourToiTab
            onLaunch={onLaunch}
            onPlan={onPlan}
            onLaunchSport={onLaunchSport}
            title={title}
            meta={meta}
          />
        ) : null}
        {pill === 'EXPLORER' ? <ExplorerTab onLaunchSport={onLaunchSport} /> : null}
        {pill === 'PROGRAMMES' ? (
          <ProgrammesTab onOpenProgramme={(id) => setDetail(id)} />
        ) : null}
        {pill === 'MES SÉANCES' ? (
          <MesSeancesTab notes={notes} onOpenNote={onOpenNote} />
        ) : null}
      </div>
    </div>
  )
}
