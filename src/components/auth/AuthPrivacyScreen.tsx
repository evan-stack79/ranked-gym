import { useState } from 'react'
import { LEGAL_PRIVACY_PATH, LEGAL_TERMS_PATH } from '../legal/legalRoutes'
import {
  AuthBlurredHero,
  AuthPillButton,
  AuthWordmark,
} from './authV2Primitives'
import {
  AUTH_CONTINUE,
  AUTH_PRIVACY_BULLETS,
  AUTH_PRIVACY_CONSENT,
  AUTH_PRIVACY_HERO_SRC,
  AUTH_PRIVACY_SUB,
  AUTH_PRIVACY_TITLE,
} from './welcomeCopy'

type AuthPrivacyScreenProps = {
  onOpenTerms: () => void
  onOpenPrivacy: () => void
  onContinue: () => void
}

/** Auth-v2 étape 5 — consentement UI only (TODO persistance). */
export function AuthPrivacyScreen({
  onOpenTerms,
  onOpenPrivacy,
  onContinue,
}: AuthPrivacyScreenProps) {
  const [accepted, setAccepted] = useState(true)

  const continueWithConsent = () => {
    if (!accepted) return
    // TODO: persister le consentement Conditions / Politique (pas de backend dans ce PR).
    onContinue()
  }

  return (
    <div className="auth-v2-screen" data-auth-step="privacy" role="dialog" aria-modal="true">
      <AuthBlurredHero src={AUTH_PRIVACY_HERO_SRC} variant="privacy" />
      <div className="auth-v2-screen__safe auth-v2-privacy">
        <AuthWordmark size="sm" row />
        <div className="auth-v2-privacy__badge" aria-hidden>
          <ShieldCheck />
        </div>
        <h1 className="auth-v2-title auth-v2-privacy__title">{AUTH_PRIVACY_TITLE}</h1>
        <p className="auth-v2-privacy__sub">{AUTH_PRIVACY_SUB}</p>
        <ul className="auth-v2-privacy__list">
          {AUTH_PRIVACY_BULLETS.map((item) => (
            <li key={item}>
              <span className="auth-v2-privacy__check" aria-hidden>
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
        <p className="auth-v2-privacy__links">
          <button type="button" className="auth-v2-inline-link" onClick={onOpenTerms}>
            Conditions
          </button>
          {' et '}
          <button type="button" className="auth-v2-inline-link" onClick={onOpenPrivacy}>
            Politique de confidentialité
          </button>
          <span hidden>
            {LEGAL_TERMS_PATH}
            {LEGAL_PRIVACY_PATH}
          </span>
        </p>
        <button
          type="button"
          className="auth-v2-glass auth-v2-privacy__consent"
          onClick={() => setAccepted((v) => !v)}
          aria-pressed={accepted}
        >
          <span className="auth-v2-privacy__consent-text">{AUTH_PRIVACY_CONSENT}</span>
          <span
            className={`auth-v2-privacy__checkbox${accepted ? ' auth-v2-privacy__checkbox--on' : ''}`}
            aria-hidden
          >
            {accepted ? '✓' : ''}
          </span>
        </button>
        <AuthPillButton
          variant="white"
          disabled={!accepted}
          onClick={continueWithConsent}
          className="auth-v2-privacy__cta"
        >
          {AUTH_CONTINUE}
        </AuthPillButton>
      </div>
    </div>
  )
}

function ShieldCheck() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3l7 3v5c0 5-3.2 8.4-7 10-3.8-1.6-7-5-7-10V6l7-3z"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 12.2l2.3 2.3 4.7-4.8"
        stroke="#fff"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
