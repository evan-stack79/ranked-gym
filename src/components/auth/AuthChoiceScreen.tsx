import { LEGAL_PRIVACY_PATH, LEGAL_TERMS_PATH } from '../legal/legalRoutes'
import {
  AuthBlurredHero,
  AuthCircleIconButton,
  AuthPillButton,
} from './authV2Primitives'
import {
  AUTH_CHOICE_APPLE,
  AUTH_CHOICE_EMAIL,
  AUTH_CHOICE_GOOGLE,
  AUTH_CHOICE_HERO_SRC,
  AUTH_CHOICE_LEGAL,
  AUTH_CHOICE_SUBTITLE,
  AUTH_LOGO_SRC,
  WELCOME_BRAND,
} from './welcomeCopy'

type AuthChoiceScreenProps = {
  onClose: () => void
  onApple: () => void
  onGoogle: () => void
  onEmail: () => void
  onOpenTerms: () => void
  onOpenPrivacy: () => void
}

/** Auth-v2 étape 2 — Choix (plein écran, pas de feuille). */
export function AuthChoiceScreen({
  onClose,
  onApple,
  onGoogle,
  onEmail,
  onOpenTerms,
  onOpenPrivacy,
}: AuthChoiceScreenProps) {
  return (
    <div className="auth-v2-screen" data-auth-step="choice" role="dialog" aria-modal="true">
      <AuthBlurredHero src={AUTH_CHOICE_HERO_SRC} variant="choice" />
      <div className="auth-v2-screen__safe">
        <div className="auth-v2-topbar">
          <AuthCircleIconButton label="Fermer" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path
                d="M2 2l10 10M12 2L2 12"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </AuthCircleIconButton>
        </div>
        <div className="auth-v2-choice__brand">
          <img className="auth-v2-logo" src={AUTH_LOGO_SRC} alt="" decoding="async" />
          <p className="auth-v2-brand">{WELCOME_BRAND}</p>
          <p className="auth-v2-subtitle">{AUTH_CHOICE_SUBTITLE}</p>
        </div>
        <div className="auth-v2-choice__actions">
          <AuthPillButton variant="white" onClick={onApple} className="auth-v2-pill--social">
            <span className="auth-v2-social-row">
              <AppleGlyph />
              {AUTH_CHOICE_APPLE}
            </span>
          </AuthPillButton>
          <AuthPillButton variant="glass" onClick={onGoogle} className="auth-v2-pill--social">
            <span className="auth-v2-social-row">
              <GoogleGlyph />
              {AUTH_CHOICE_GOOGLE}
            </span>
          </AuthPillButton>
          <button type="button" className="auth-v2-text-link auth-v2-choice__email" onClick={onEmail}>
            {AUTH_CHOICE_EMAIL}
          </button>
          <p className="auth-v2-choice__legal">
            En continuant, tu acceptes les{' '}
            <button type="button" className="auth-v2-inline-link" onClick={onOpenTerms}>
              Conditions
            </button>{' '}
            et la{' '}
            <button type="button" className="auth-v2-inline-link" onClick={onOpenPrivacy}>
              Politique de confidentialité
            </button>
            .
            <span className="sr-only">{AUTH_CHOICE_LEGAL}</span>
          </p>
          <span hidden>
            {LEGAL_TERMS_PATH}
            {LEGAL_PRIVACY_PATH}
          </span>
        </div>
      </div>
    </div>
  )
}

function AppleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden>
      <path d="M12.7 4.6c-.7.8-1.8 1.4-2.8 1.3-.1-1 .4-2.1 1-2.8.7-.8 1.9-1.4 2.9-1.4.1 1-.3 2.1-1.1 2.9zM15.2 12.2c-.4.9-.8 1.7-1.4 2.4-.7.8-1.4 1.6-2.5 1.6-1 0-1.4-.7-2.6-.7-1.3 0-1.7.7-2.6.7-1.1 0-1.9-.9-2.6-1.7-1.5-1.8-2.6-5.1-1.1-7.3.7-1.1 1.9-1.8 3.2-1.8 1 0 1.9.7 2.6.7.6 0 1.7-.8 2.9-.7 1.2 0 2.3.6 2.9 1.6-2.6 1.4-2.2 5.1.2 6.2z" />
    </svg>
  )
}

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path
        fill="#fff"
        d="M17.6 9.2c0-.6-.1-1.2-.2-1.8H9v3.4h4.8c-.2 1.1-.9 2.1-1.9 2.7v2.2h3.1c1.8-1.7 2.6-4.1 2.6-6.5z"
      />
      <path
        fill="#fff"
        d="M9 18c2.4 0 4.5-.8 6-2.2l-3.1-2.2c-.8.6-1.9.9-2.9.9-2.3 0-4.2-1.5-4.9-3.6H.9v2.3C2.4 16.1 5.5 18 9 18z"
      />
      <path
        fill="#fff"
        d="M4.1 10.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V4.8H.9C.3 6.1 0 7.5 0 9s.3 2.9.9 4.2l3.2-2.3z"
      />
      <path
        fill="#fff"
        d="M9 3.6c1.3 0 2.5.5 3.4 1.4l2.6-2.6C13.5.9 11.4 0 9 0 5.5 0 2.4 1.9.9 4.8l3.2 2.3C4.8 5.1 6.7 3.6 9 3.6z"
      />
    </svg>
  )
}
