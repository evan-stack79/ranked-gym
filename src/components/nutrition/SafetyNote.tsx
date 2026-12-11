import { M_INFO_1, Q8_SCREEN_TITLE } from '../../content/safetyCopy'

interface SafetyNoteProps {
  /** Ouvre l’écran « Besoin d’en parler ? ». Si omis, seul le texte M_INFO_1 est affiché. */
  onNeedToTalk?: () => void
  /** data-testid du bouton de lien (défaut dashboard). */
  talkTestId?: string
}

/**
 * Affichage unique et sobre du repère de sécurité nutrition (M_INFO_1).
 * Petite taille, couleur atténuée — pas de bandeau / carte.
 */
export function SafetyNote({
  onNeedToTalk,
  talkTestId = 'dashboard-need-to-talk',
}: SafetyNoteProps) {
  return (
    <div className="nutrition-v4-safety" data-testid="safety-note">
      <p className="nutrition-v4-safety__text">{M_INFO_1}</p>
      {onNeedToTalk ? (
        <button
          type="button"
          onClick={onNeedToTalk}
          className="ios-press nutrition-v4-safety__talk"
          data-testid={talkTestId}
        >
          {Q8_SCREEN_TITLE}
        </button>
      ) : null}
    </div>
  )
}
