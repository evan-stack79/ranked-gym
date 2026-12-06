import { AuthCircleIconButton, AuthPillButton } from './authV2Primitives'
import {
  AUTH_LOGO_SRC,
  AUTH_REMINDERS_CTA,
  AUTH_REMINDERS_LATER,
  AUTH_REMINDERS_SECTION,
  AUTH_REMINDERS_SUB,
  AUTH_REMINDERS_TIME_DEFAULT,
  AUTH_REMINDERS_TIME_LABEL,
  AUTH_REMINDERS_TITLE,
} from './welcomeCopy'

type AuthRemindersScreenProps = {
  onBack: () => void
  onDone: () => void
}

/** Auth-v2 étape 6 — notifications (LocalNotifications OK ; heure / Plus tard = TODO). */
export function AuthRemindersScreen({ onBack, onDone }: AuthRemindersScreenProps) {
  const activate = async () => {
    try {
      const { LocalNotifications } = await import('@capacitor/local-notifications')
      await LocalNotifications.requestPermissions()
    } catch {
      /* web / plugin absent */
    }
    onDone()
  }

  const later = () => {
    // TODO: reporter les rappels de séance (pas de nouveau backend).
    onDone()
  }

  return (
    <div
      className="auth-v2-screen auth-v2-screen--solid"
      data-auth-step="reminders"
      role="dialog"
      aria-modal="true"
    >
      <div className="auth-v2-screen__safe auth-v2-reminders">
        <div className="auth-v2-topbar auth-v2-reminders__top">
          <AuthCircleIconButton label="Retour" onClick={onBack}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path
                d="M10 3L5 8l5 5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </AuthCircleIconButton>
          <div className="auth-v2-progress" aria-hidden>
            <div className="auth-v2-progress__fill" style={{ width: '88%' }} />
          </div>
          <span className="auth-v2-topbar__spacer" />
        </div>
        <h1 className="auth-v2-title auth-v2-reminders__title">{AUTH_REMINDERS_TITLE}</h1>
        <p className="auth-v2-reminders__sub">{AUTH_REMINDERS_SUB}</p>
        <div className="auth-v2-glass auth-v2-notif-preview">
          <div className="auth-v2-notif-preview__head">
            <img src={AUTH_LOGO_SRC} alt="" className="auth-v2-notif-preview__icon" />
            <span className="auth-v2-notif-preview__app">Ranked Gym</span>
            <span className="auth-v2-notif-preview__time">il y a 2 min</span>
          </div>
          <p className="auth-v2-notif-preview__title">Ta séance PUSH est prête !</p>
          <p className="auth-v2-notif-preview__body">
            Développé couché · Développé épaules · Élévations latérales
          </p>
        </div>
        <p className="auth-v2-reminders__section">{AUTH_REMINDERS_SECTION}</p>
        <button
          type="button"
          className="auth-v2-field auth-v2-reminders__time"
          onClick={() => {
            // TODO: sélecteur d’heure de rappel de séance (défaut 18:00).
          }}
        >
          <span>{AUTH_REMINDERS_TIME_LABEL}</span>
          <span className="auth-v2-reminders__time-value">{AUTH_REMINDERS_TIME_DEFAULT}</span>
        </button>
        <div className="auth-v2-reminders__actions">
          <AuthPillButton variant="red" onClick={() => void activate()}>
            {AUTH_REMINDERS_CTA}
          </AuthPillButton>
          <button type="button" className="auth-v2-text-link auth-v2-reminders__later" onClick={later}>
            {AUTH_REMINDERS_LATER}
          </button>
        </div>
      </div>
    </div>
  )
}
