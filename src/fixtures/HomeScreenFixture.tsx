import { HomeScreenUI } from '../components/home/HomeScreenUI'
import { homeScreenActive } from '../components/home/homeScreen.mock'

export function HomeScreenFixture() {
  const etat = new URLSearchParams(window.location.search).get('etat')

  switch (etat) {
    default:
      return (
        <HomeScreenUI
          data={homeScreenActive}
          onSettings={() => console.info('[home-ui] settings')}
          onNotes={() => console.info('[home-ui] notes')}
          onLaunch={() => console.info('[home-ui] launch')}
          onOpenHero={() => console.info('[home-ui] open-hero')}
          onOpenPreview={() => console.info('[home-ui] open-preview')}
          onOpenRecent={() => console.info('[home-ui] open-recent')}
          onOpenWater={() => console.info('[home-ui] open-water')}
          onOpenSessions={() => console.info('[home-ui] open-sessions')}
          onOpenProgram={() => console.info('[home-ui] open-program')}
          onOpenRecovery={() => console.info('[home-ui] open-recovery')}
          onOpenCrowd={() => console.info('[home-ui] open-crowd')}
        />
      )
  }
}
