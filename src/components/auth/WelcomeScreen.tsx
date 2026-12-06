import {
  AuthBlurredHero,
  AuthPillButton,
  AuthWordmark,
} from './authV2Primitives'
import {
  WELCOME_CTA_LOGIN,
  WELCOME_CTA_LOGIN_PREFIX,
  WELCOME_CTA_START,
  WELCOME_HERO_SRC,
  WELCOME_TAGLINE_L1,
  WELCOME_TAGLINE_L2,
} from './welcomeCopy'

type WelcomeScreenProps = {
  onStart: () => void
  onLogin: () => void
}

/** Auth-v2 étape 1 — Bienvenue (pixel match etape-1). */
export function WelcomeScreen({ onStart, onLogin }: WelcomeScreenProps) {
  return (
    <div
      className="auth-v2-screen welcome-screen"
      data-welcome-screen
      data-auth-step="welcome"
    >
      <AuthBlurredHero src={WELCOME_HERO_SRC} variant="welcome" />
      <div className="auth-v2-screen__safe welcome-screen__body">
        <div className="auth-v2-welcome__stack">
          <AuthWordmark size="lg" />
          <h1 className="auth-v2-title auth-v2-welcome__tagline">
            <span>{WELCOME_TAGLINE_L1}</span>
            <span>{WELCOME_TAGLINE_L2}</span>
          </h1>
          <div className="auth-v2-welcome__actions">
            <AuthPillButton variant="white" onClick={onStart}>
              {WELCOME_CTA_START}
            </AuthPillButton>
            <p className="auth-v2-welcome__login">
              {WELCOME_CTA_LOGIN_PREFIX}{' '}
              <button
                type="button"
                className="auth-v2-text-link auth-v2-text-link--strong"
                onClick={onLogin}
              >
                {WELCOME_CTA_LOGIN}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
