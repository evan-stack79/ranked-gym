import type { TabId } from '../../types'

/** Barre marque Ranked Gym : sticky sur Nutrition. Train utilise TrainScreenUI (héros full-bleed). */
export function shouldShowBrandHeader(activeTab: TabId, chromeHidden = false): boolean {
  if (chromeHidden) return false
  return activeTab === 'nutrition'
}
