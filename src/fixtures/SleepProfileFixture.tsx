import type { ReactNode } from 'react'
import { SleepProfileSectionUI } from '../components/profile/SleepProfileSectionUI'
import type { SleepProfileData } from '../components/home/sleepScreenModel'

const activeData: SleepProfileData = {
  averageLabel: '7 H 48',
  goalHours: 8,
  goalLabel: '8 H',
  goalReached: false,
  loggedCount: 5,
  goalHitCount: 4,
  windowDays: 7,
  dots: [true, true, false, true, true, false, true],
  nights: [
    {
      dateKey: '2026-12-01',
      dayLabel: 'mar. 1',
      durationLabel: '7 H 20',
      scheduleLabel: '23:10 → 6:30',
      reachedGoal: false,
    },
    {
      dateKey: '2026-11-30',
      dayLabel: 'lun. 30',
      durationLabel: '8 H 10',
      scheduleLabel: '22:50 → 7:00',
      reachedGoal: true,
    },
    {
      dateKey: '2026-11-29',
      dayLabel: 'dim. 29',
      durationLabel: '8 H',
      scheduleLabel: '23:00 → 7:00',
      reachedGoal: true,
    },
    {
      dateKey: '2026-11-27',
      dayLabel: 'ven. 27',
      durationLabel: '8 H 30',
      scheduleLabel: '22:30 → 7:00',
      reachedGoal: true,
    },
    {
      dateKey: '2026-11-26',
      dayLabel: 'jeu. 26',
      durationLabel: '8 H',
      scheduleLabel: '23:00 → 7:00',
      reachedGoal: true,
    },
  ],
}

const emptyData: SleepProfileData = {
  averageLabel: null,
  goalHours: 8,
  goalLabel: '8 H',
  goalReached: false,
  loggedCount: 0,
  goalHitCount: 0,
  windowDays: 7,
  dots: [false, false, false, false, false, false, false],
  nights: [],
}

const handlers = {
  onGoalInc: () => console.info('[sleep-profile] goal-inc'),
  onGoalDec: () => console.info('[sleep-profile] goal-dec'),
  onLogNight: () => console.info('[sleep-profile] log-night'),
  onEditNight: (dateKey: string) =>
    console.info('[sleep-profile] edit-night', dateKey),
  onRetry: () => console.info('[sleep-profile] retry'),
}

const links = [
  { etat: 'actif', label: 'Actif' },
  { etat: 'vide', label: 'Vide' },
  { etat: 'chargement', label: 'Chargement' },
  { etat: 'erreur', label: 'Erreur' },
] as const

export function SleepProfileFixture() {
  const etat = new URLSearchParams(window.location.search).get('etat') ?? 'actif'

  let section: ReactNode
  switch (etat) {
    case 'vide':
      section = (
        <SleepProfileSectionUI
          {...emptyData}
          ctaLabel="NOTER MA NUIT"
          ctaTone="red"
          {...handlers}
        />
      )
      break
    case 'chargement':
      section = (
        <SleepProfileSectionUI
          {...emptyData}
          status="loading"
          ctaLabel="NOTER MA NUIT"
          ctaTone="red"
        />
      )
      break
    case 'erreur':
      section = (
        <SleepProfileSectionUI
          {...emptyData}
          status="error"
          ctaLabel="NOTER MA NUIT"
          ctaTone="red"
          onRetry={handlers.onRetry}
        />
      )
      break
    case 'actif':
    default:
      section = (
        <SleepProfileSectionUI
          {...activeData}
          ctaLabel="MODIFIER"
          ctaTone="neutral"
          {...handlers}
        />
      )
      break
  }

  return (
    <div className="min-h-[100dvh] bg-rg-black px-rg-screen pt-rg-screen text-rg-white">
      {section}

      <nav
        className="mt-rg-stack flex flex-wrap gap-rg-stack pb-rg-screen"
        aria-label="États de la section sommeil profil"
      >
        {links.map((link) => (
          <a
            key={link.etat}
            href={`/sleep-profile-fixture?etat=${link.etat}`}
            className="text-rg-label text-rg-muted underline"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </div>
  )
}
