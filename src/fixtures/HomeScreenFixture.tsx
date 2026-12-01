import { HomeScreenUI } from '../components/home/HomeScreenUI'
import {
  homeScreenActive,
  homeScreenNextToday,
  homeScreenWaterGoal,
} from '../components/home/homeScreen.mock'

const handlers = {
  onNotes: () => console.info('[home-ui] notes'),
  onLaunch: () => console.info('[home-ui] launch'),
  onOpenHero: () => console.info('[home-ui] open-hero'),
  onOpenPreview: () => console.info('[home-ui] open-preview'),
  onOpenRecent: () => console.info('[home-ui] open-recent'),
  onOpenWater: () => console.info('[home-ui] open-water'),
  onAddWater: () => console.info('[home-ui] add-water'),
  onOpenSessions: () => console.info('[home-ui] open-sessions'),
  onOpenProgram: () => console.info('[home-ui] open-program'),
}

export function HomeScreenFixture() {
  const etat = new URLSearchParams(window.location.search).get('etat')

  switch (etat) {
    case 'objectif':
      return <HomeScreenUI data={homeScreenWaterGoal} {...handlers} />
    case 'aujourdhui':
      return <HomeScreenUI data={homeScreenNextToday} {...handlers} />
    default:
      return <HomeScreenUI data={homeScreenActive} {...handlers} />
  }
}
