import type { TabId } from '../../types'

/**
 * Barre marque Ranked Gym : masquée sur tous les onglets (Repas inclus —
 * la page Nutrition commence sous la safe-area sans bannière panthère).
 * Signature inchangée pour les appels AppLayout / tests.
 */
export function shouldShowBrandHeader(
  activeTab: TabId,
  chromeHidden = false,
  contentFullBleed = false,
): boolean {
  if (chromeHidden || contentFullBleed) return false
  if (activeTab === 'training') return false
  if (activeTab === 'nutrition') return false
  return false
}
