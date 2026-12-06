import { Check, Minus, Plus } from 'lucide-react'
import type { SleepProfileData } from '../home/sleepScreenModel'

const condensed = "font-['Barlow_Condensed']"

export type SleepProfileSectionUIProps = SleepProfileData & {
  status?: 'ready' | 'loading' | 'error'
  ctaLabel?: 'NOTER MA NUIT' | 'MODIFIER'
  ctaTone?: 'red' | 'neutral'
  onGoalInc?: () => void
  onGoalDec?: () => void
  onLogNight?: () => void
  onEditNight?: (dateKey: string) => void
  onRetry?: () => void
}

function GoalStepper({
  goalLabel,
  onGoalInc,
  onGoalDec,
}: {
  goalLabel: string
  onGoalInc?: () => void
  onGoalDec?: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-rg-stack">
      <div className="flex items-baseline gap-rg-day">
        <span className="text-rg-label uppercase text-rg-muted">Objectif</span>
        <span
          className={`${condensed} text-rg-num font-black uppercase tabular-nums text-rg-white`}
        >
          {goalLabel}
        </span>
      </div>
      <div className="flex items-center gap-rg-day">
        <button
          type="button"
          onClick={onGoalDec}
          className="inline-flex size-8 items-center justify-center rounded-full bg-rg-card text-rg-white"
          aria-label="Diminuer l'objectif"
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onGoalInc}
          className="inline-flex size-8 items-center justify-center rounded-full bg-rg-card text-rg-white"
          aria-label="Augmenter l'objectif"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

function FollowDots({ dots }: { dots: boolean[] }) {
  return (
    <div className="flex items-center gap-rg-day" aria-hidden="true">
      {dots.map((filled, index) => (
        <span
          key={`dot-${index}`}
          className={
            filled
              ? 'size-2 rounded-full bg-rg-white'
              : 'size-2 rounded-full border border-rg-white/20'
          }
        />
      ))}
    </div>
  )
}

export function SleepProfileSectionUI({
  status = 'ready',
  averageLabel,
  goalLabel,
  goalReached,
  loggedCount,
  goalHitCount,
  windowDays,
  dots,
  nights,
  ctaLabel = 'NOTER MA NUIT',
  ctaTone = 'red',
  onGoalInc,
  onGoalDec,
  onLogNight,
  onEditNight,
  onRetry,
}: SleepProfileSectionUIProps) {
  if (status === 'loading') {
    return (
      <section
        className="flex flex-col gap-rg-stack"
        aria-busy="true"
        aria-label="Sommeil, chargement"
      >
        <div className="h-5 w-24 rounded-rg-btn bg-rg-card motion-safe:animate-pulse" />
        <div className="h-10 w-32 rounded-rg-btn bg-rg-card motion-safe:animate-pulse" />
        <div className="h-8 w-full rounded-rg-btn bg-rg-card motion-safe:animate-pulse" />
        <div className="h-16 w-full rounded-rg-card bg-rg-card motion-safe:animate-pulse" />
        <div className="h-16 w-full rounded-rg-card bg-rg-card motion-safe:animate-pulse" />
        <div className="h-16 w-full rounded-rg-card bg-rg-card motion-safe:animate-pulse" />
      </section>
    )
  }

  if (status === 'error') {
    return (
      <section className="flex flex-col gap-rg-stack" role="alert">
        <p className={`${condensed} font-black uppercase text-rg-white`}>SOMMEIL</p>
        <p className="text-rg-muted">Impossible de charger le sommeil.</p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className={`inline-flex min-h-11 items-center self-start rounded-rg-btn bg-rg-red px-rg-card text-rg-label ${condensed} font-black uppercase text-rg-white`}
          >
            RÉESSAYER
          </button>
        ) : null}
      </section>
    )
  }

  const hasNights = nights.length > 0 && averageLabel != null
  const pillClass =
    ctaTone === 'red'
      ? `inline-flex min-h-11 items-center self-start rounded-rg-btn bg-rg-red px-rg-card text-rg-label ${condensed} font-black uppercase text-rg-white`
      : `inline-flex min-h-11 items-center self-start rounded-rg-btn bg-rg-white px-rg-card text-rg-label ${condensed} font-black uppercase text-rg-black`
  const pillText = ctaLabel === 'MODIFIER' ? 'MODIFIER' : `+ ${ctaLabel}`

  return (
    <section className="flex flex-col gap-rg-stack">
      <p className={`${condensed} font-black uppercase text-rg-white`}>SOMMEIL</p>

      {hasNights ? (
        <div className="flex flex-wrap items-end gap-rg-stack">
          <div>
            <p
              className={`${condensed} text-rg-stat font-black uppercase tabular-nums text-rg-white`}
            >
              {averageLabel}
            </p>
            <p className="text-rg-label uppercase text-rg-muted">Moyenne 7 j</p>
          </div>
          {goalReached ? (
            <span
              className={`inline-flex items-center rounded-rg-btn bg-rg-red px-rg-day py-1 text-rg-label ${condensed} font-black uppercase text-rg-white`}
            >
              Objectif
            </span>
          ) : null}
        </div>
      ) : (
        <p className="text-rg-muted">Aucune nuit notée</p>
      )}

      <GoalStepper
        goalLabel={goalLabel}
        onGoalInc={onGoalInc}
        onGoalDec={onGoalDec}
      />

      <div className="flex flex-col gap-rg-day">
        <p
          className={`${condensed} text-rg-label font-black uppercase text-rg-white`}
        >
          {loggedCount} / {windowDays} nuits notées
        </p>
        <p
          className={`${condensed} text-rg-label font-black uppercase text-rg-white`}
        >
          Objectif {goalHitCount} fois
        </p>
        <FollowDots dots={dots} />
      </div>

      {hasNights ? (
        <ul className="flex flex-col gap-rg-stack">
          {nights.map((night) => (
            <li key={night.dateKey}>
              <button
                type="button"
                onClick={() => onEditNight?.(night.dateKey)}
                className="flex w-full items-center gap-rg-stack rounded-rg-card bg-rg-card p-rg-card text-left"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-rg-micro text-rg-muted">{night.dayLabel}</p>
                  <p
                    className={`${condensed} text-rg-num font-black uppercase tabular-nums text-rg-white`}
                  >
                    {night.durationLabel}
                  </p>
                  <p className="text-rg-micro text-rg-muted">
                    {night.scheduleLabel}
                  </p>
                </div>
                {night.reachedGoal ? (
                  <Check className="size-4 shrink-0 text-rg-white" aria-hidden="true" />
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <button
        type="button"
        onClick={onLogNight}
        className={pillClass}
        aria-label={
          ctaLabel === 'MODIFIER' ? 'Modifier la nuit' : 'Noter ma nuit'
        }
      >
        {pillText}
      </button>
    </section>
  )
}
