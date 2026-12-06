import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  AuthCircleIconButton,
  AuthField,
  AuthPillButton,
} from './authV2Primitives'
import { clearPostSignupEmail, writePostSignupEmail } from './authV2Session'
import {
  AUTH_CONTINUE,
  AUTH_FIELD_EMAIL,
  AUTH_FIELD_PASSWORD,
  AUTH_FIELD_PSEUDO,
  AUTH_LOGIN_CREATE,
  AUTH_LOGIN_CREATE_PREFIX,
  AUTH_LOGIN_TITLE,
  AUTH_SIGNUP_TITLE,
} from './welcomeCopy'

type Mode = 'signup' | 'login'

type AuthEmailScreenProps = {
  mode: Mode
  onBack: () => void
  onSignupSuccess: (email: string) => void
  onForgotPassword?: () => void
  onCreateAccount?: () => void
}

/** Auth-v2 étape 3 — inscription (3 champs) ou login (2 champs), plein écran. */
export function AuthEmailScreen({
  mode,
  onBack,
  onSignupSuccess,
  onForgotPassword,
  onCreateAccount,
}: AuthEmailScreenProps) {
  const {
    signInWithEmail,
    signUpWithEmail,
    authLoading,
    authError,
    clearAuthMessages,
    isAuthenticated,
  } = useAuth()
  const [pseudo, setPseudo] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [pendingSignupEmail, setPendingSignupEmail] = useState<string | null>(null)

  useEffect(() => {
    if (pendingSignupEmail && isAuthenticated) {
      onSignupSuccess(pendingSignupEmail)
      setPendingSignupEmail(null)
    }
  }, [pendingSignupEmail, isAuthenticated, onSignupSuccess])

  useEffect(() => {
    if (authError && pendingSignupEmail) {
      setPendingSignupEmail(null)
      clearPostSignupEmail()
    }
  }, [authError, pendingSignupEmail])

  const filled =
    mode === 'signup'
      ? pseudo.trim().length > 0 && email.trim().length > 0 && password.length > 0
      : email.trim().length > 0 && password.length > 0

  const submit = async () => {
    if (!filled || authLoading) return
    clearAuthMessages()
    if (mode === 'signup') {
      const nextEmail = email.trim()
      writePostSignupEmail(nextEmail)
      setPendingSignupEmail(nextEmail)
      await signUpWithEmail(nextEmail, password, pseudo.trim())
      return
    }
    await signInWithEmail(email.trim(), password)
  }

  return (
    <div
      className="auth-v2-screen auth-v2-screen--solid"
      data-auth-step={mode}
      role="dialog"
      aria-modal="true"
    >
      <div className="auth-v2-screen__safe auth-v2-email">
        <div className="auth-v2-topbar auth-v2-email__topbar">
          <AuthCircleIconButton label="Retour" onClick={onBack} className="auth-v2-circle-btn--solid">
            <ChevronLeft />
          </AuthCircleIconButton>
        </div>
        <h1 className="auth-v2-title auth-v2-email__title">
          {mode === 'signup' ? AUTH_SIGNUP_TITLE : AUTH_LOGIN_TITLE}
        </h1>
        <form
          className="auth-v2-email__form"
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
        >
          {mode === 'signup' ? (
            <AuthField
              name="pseudo"
              value={pseudo}
              onChange={setPseudo}
              placeholder={AUTH_FIELD_PSEUDO}
              autoComplete="nickname"
            />
          ) : null}
          <AuthField
            name="email"
            value={email}
            onChange={setEmail}
            placeholder={AUTH_FIELD_EMAIL}
            type="email"
            autoComplete="email"
          />
          <AuthField
            name="password"
            value={password}
            onChange={setPassword}
            placeholder={AUTH_FIELD_PASSWORD}
            type={showPassword ? 'text' : 'password'}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            rightSlot={
              <button
                type="button"
                className="auth-v2-field__eye"
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                onClick={() => setShowPassword((v) => !v)}
              >
                <EyeIcon open={showPassword} />
              </button>
            }
          />
          {authError ? (
            <p className="auth-v2-error" data-auth-error="1">
              {authError}
            </p>
          ) : null}
          {mode === 'login' && onForgotPassword ? (
            <button
              type="button"
              className="auth-v2-forgot"
              onClick={onForgotPassword}
            >
              Mot de passe oublié ?
            </button>
          ) : null}
          <AuthPillButton
            type="submit"
            variant="red"
            disabled={!filled || authLoading}
            className="auth-v2-email__submit"
          >
            {AUTH_CONTINUE}
          </AuthPillButton>
          {mode === 'login' && onCreateAccount ? (
            <p className="auth-v2-email__switch">
              {AUTH_LOGIN_CREATE_PREFIX}{' '}
              <button
                type="button"
                className="auth-v2-text-link auth-v2-text-link--strong"
                onClick={onCreateAccount}
              >
                {AUTH_LOGIN_CREATE}
              </button>
            </p>
          ) : null}
        </form>
      </div>
    </div>
  )
}

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M10 3L5 8l5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M3 3l18 18M10.5 10.6a2 2 0 002.9 2.9M9.9 5.2A9.8 9.8 0 0112 5c5 0 8.5 3.5 10 7- .5 1.2-1.2 2.3-2.1 3.3M6.1 6.1C4.4 7.3 3.1 8.9 2 12c1.5 3.5 5 7 10 7 1.4 0 2.7-.3 3.9-.8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}
