import type { ReactNode } from 'react'
import {
  SleepCardUI,
  type SleepNightBar,
} from '../components/home/SleepCardUI'

const goalRatio = 0.8

const emptyBars: SleepNightBar[] = [
  { dayLetter: 'L', ratio: null, isRecent: false },
  { dayLetter: 'M', ratio: null, isRecent: false },
  { dayLetter: 'M', ratio: null, isRecent: false },
  { dayLetter: 'J', ratio: null, isRecent: false },
  { dayLetter: 'V', ratio: null, isRecent: false },
  { dayLetter: 'S', ratio: null, isRecent: false },
  { dayLetter: 'D', ratio: null, isRecent: false },
]

const activeBars: SleepNightBar[] = [
  { dayLetter: 'L', ratio: 0.72, isRecent: false },
  { dayLetter: 'M', ratio: null, isRecent: false },
  { dayLetter: 'M', ratio: 0.81, isRecent: false },
  { dayLetter: 'J', ratio: 0.68, isRecent: false },
  { dayLetter: 'V', ratio: null, isRecent: false },
  { dayLetter: 'S', ratio: 0.75, isRecent: false },
  { dayLetter: 'D', ratio: 0.733, isRecent: true },
]

const handlers = {
  onOpenProfile: () => console.info('[sleep-card] open-profile'),
  onLogNight: () => console.info('[sleep-card] log-night'),
  onRetry: () => console.info('[sleep-card] retry'),
}

const links = [
  { etat: 'actif', label: 'Actif' },
  { etat: 'vide', label: 'Vide' },
  { etat: 'chargement', label: 'Chargement' },
  { etat: 'erreur', label: 'Erreur' },
] as const

export function SleepCardFixture() {
  const etat = new URLSearchParams(window.location.search).get('etat') ?? 'actif'

  let card: ReactNode
  switch (etat) {
    case 'vide':
      card = (
        <SleepCardUI
          hasNight={false}
          durationLabel={null}
          scheduleLabel={null}
          goalRatio={goalRatio}
          bars={emptyBars}
          emptyMessage="Aucune nuit notée"
          ctaLabel="NOTER MA NUIT"
          ctaTone="red"
          {...handlers}
        />
      )
      break
    case 'chargement':
      card = (
        <SleepCardUI
          status="loading"
          hasNight={false}
          durationLabel={null}
          scheduleLabel={null}
          goalRatio={goalRatio}
          bars={emptyBars}
          emptyMessage="Aucune nuit notée"
          ctaLabel="NOTER MA NUIT"
          ctaTone="red"
        />
      )
      break
    case 'erreur':
      card = (
        <SleepCardUI
          status="error"
          hasNight={false}
          durationLabel={null}
          scheduleLabel={null}
          goalRatio={goalRatio}
          bars={emptyBars}
          emptyMessage="Aucune nuit notée"
          ctaLabel="NOTER MA NUIT"
          ctaTone="red"
          onRetry={handlers.onRetry}
        />
      )
      break
    case 'actif':
    default:
      card = (
        <SleepCardUI
          hasNight
          durationLabel="7 H 20"
          scheduleLabel="23:10 → 6:30"
          goalRatio={goalRatio}
          bars={activeBars}
          emptyMessage="Aucune nuit notée"
          ctaLabel="MODIFIER"
          ctaTone="neutral"
          {...handlers}
        />
      )
      break
  }

  return (
    <div className="min-h-[100dvh] bg-rg-black px-rg-screen pt-rg-screen text-rg-white">
      <div className="mb-rg-stack rounded-rg-card bg-rg-card p-rg-card">
        <p className="text-rg-label uppercase text-rg-muted">Programme</p>
        <p
          className={`font-['Barlow_Condensed'] text-rg-num font-black uppercase text-rg-white`}
        >
          2 / 3 routines
        </p>
      </div>

      {card}

      <nav
        className="mt-rg-stack flex flex-wrap gap-rg-stack pb-rg-screen"
        aria-label="États de la carte sommeil"
      >
        {links.map((link) => (
          <a
            key={link.etat}
            href={`/sleep-card-fixture?etat=${link.etat}`}
            className="text-rg-label text-rg-muted underline"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </div>
  )
}
