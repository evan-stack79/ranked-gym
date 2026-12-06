import type { ReactNode } from 'react'
import { HomeScreenUI } from '../components/home/HomeScreenUI'
import {
  homeScreenActive,
  homeScreenNextToday,
  homeScreenRepos,
  homeScreenWaterGoal,
} from '../components/home/homeScreen.mock'

const handlers = {
  onEdit: () => console.info('[home-ui] edit'),
  onNotes: () => console.info('[home-ui] notes'),
  onLaunch: () => console.info('[home-ui] launch'),
  onOpenHero: () => console.info('[home-ui] open-hero'),
  onOpenPreview: () => console.info('[home-ui] open-preview'),
  onOpenRecent: () => console.info('[home-ui] open-recent'),
  onOpenWater: () => console.info('[home-ui] open-water'),
  onAddWater: () => console.info('[home-ui] add-water'),
  onOpenSessions: () => console.info('[home-ui] open-sessions'),
  onOpenProgram: () => console.info('[home-ui] open-program'),
  onRetry: () => console.info('[home-ui] retry'),
  onRetryWidget: (id: 'week' | 'water' | 'nextSession') =>
    console.info('[home-ui] retry-widget', id),
}

const links = [
  { etat: 'actif', label: 'Actif' },
  { etat: 'objectif', label: 'Objectif' },
  { etat: 'aujourdhui', label: "Aujourd'hui" },
  { etat: 'repos', label: 'Repos' },
  { etat: 'chargement', label: 'Chargement' },
  { etat: 'chargement-sans-photo', label: 'Chargement sans photo' },
  { etat: 'erreur', label: 'Erreur' },
  { etat: 'eau-chargement', label: 'Eau chargement' },
  { etat: 'eau-erreur', label: 'Eau erreur' },
  { etat: 'semaine-erreur', label: 'Semaine erreur' },
  { etat: 'seance-erreur', label: 'Séance erreur' },
] as const

function FixtureShell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-rg-black">
      <nav
        className="flex flex-wrap gap-rg-stack px-rg-screen pt-rg-screen"
        aria-label="États Accueil fixture"
      >
        {links.map((link) => (
          <a
            key={link.etat}
            href={`/home-ui-fixture?etat=${link.etat}`}
            className="text-rg-label text-rg-muted underline"
          >
            {link.label}
          </a>
        ))}
      </nav>
      {children}
    </div>
  )
}

export function HomeScreenFixture() {
  const etat = new URLSearchParams(window.location.search).get('etat')

  let screen
  switch (etat) {
    case 'objectif':
      screen = <HomeScreenUI data={homeScreenWaterGoal} {...handlers} />
      break
    case 'aujourdhui':
      screen = <HomeScreenUI data={homeScreenNextToday} {...handlers} />
      break
    case 'repos':
      screen = <HomeScreenUI data={homeScreenRepos} {...handlers} />
      break
    case 'chargement':
      screen = (
        <HomeScreenUI
          data={homeScreenActive}
          status="loading"
          loadingRecentImages={homeScreenActive.recent.map((item) => item.imageSrc)}
          {...handlers}
        />
      )
      break
    case 'chargement-sans-photo':
      screen = (
        <HomeScreenUI data={homeScreenActive} status="loading" {...handlers} />
      )
      break
    case 'erreur':
      screen = (
        <HomeScreenUI
          data={homeScreenActive}
          status="error"
          {...handlers}
          onRetry={() => {
            window.location.search = '?etat=chargement'
          }}
        />
      )
      break
    case 'eau-chargement':
      screen = (
        <HomeScreenUI
          data={homeScreenActive}
          widgets={{ water: 'loading' }}
          {...handlers}
        />
      )
      break
    case 'eau-erreur':
      screen = (
        <HomeScreenUI
          data={homeScreenActive}
          widgets={{ water: 'error' }}
          {...handlers}
        />
      )
      break
    case 'semaine-erreur':
      screen = (
        <HomeScreenUI
          data={homeScreenActive}
          widgets={{ week: 'error' }}
          {...handlers}
        />
      )
      break
    case 'seance-erreur':
      screen = (
        <HomeScreenUI
          data={homeScreenActive}
          widgets={{ nextSession: 'error' }}
          {...handlers}
        />
      )
      break
    case 'actif':
    default:
      screen = <HomeScreenUI data={homeScreenActive} {...handlers} />
      break
  }

  return <FixtureShell>{screen}</FixtureShell>
}
