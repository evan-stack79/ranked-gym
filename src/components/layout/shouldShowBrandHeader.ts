import type { TabId } from '../../types'

/**
 * Barre marque Ranked Gym : sticky sur Nutrition.
 * Train utilise TrainScreenUI (héros full-bleed) — pas de barre marque.
 * `contentFullBleed` masque aussi la barre (ex. Mon créneau).
 */
export function shouldShowBrandHeader(
  activeTab: TabId,
  chromeHidden = false,
  contentFullBleed = false,
): boolean {
  if (chromeHidden || contentFullBleed) return false
  if (activeTab === 'training') return false
  return activeTab === 'nutrition'
}
