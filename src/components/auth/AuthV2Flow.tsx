import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { signInWithGoogle } from '../../services/convexAuthService'
import { LEGAL_PRIVACY_PATH, LEGAL_TERMS_PATH } from '../legal/legalRoutes'
import { openAuthForgotSheet } from './AuthBottomSheet'
import { AuthChoiceScreen } from './AuthChoiceScreen'
import { AuthEmailScreen } from './AuthEmailScreen'
import { AuthPrivacyScreen } from './AuthPrivacyScreen'
import { AuthRemindersScreen } from './AuthRemindersScreen'
import { AuthVerifyEmailScreen } from './AuthVerifyEmailScreen'
import { WelcomeScreen } from './WelcomeScreen'
import {
  clearPostSignupEmail,
  readPostSignupEmail,
} from './authV2Session'

export type AuthV2Step =
  | 'welcome'
  | 'choice'
  | 'signup'
  | 'login'
  | 'verify'
  | 'privacy'
  | 'reminders'
  | 'done'

type AuthV2FlowProps = {
  /** Étape post-signup (utilisateur déjà authentifié). */
  postSignup?: boolean
  onPostSignupComplete?: () => void
  onOpenLegal: (path: typeof LEGAL_TERMS_PATH | typeof LEGAL_PRIVACY_PATH) => void
}

/** Orchestrateur auth-v2 (étapes 1–6) sans changer la logique Convex. */
export function AuthV2Flow({
  postSignup = false,
  onPostSignupComplete,
  onOpenLegal,
}: AuthV2FlowProps) {
  const { isAuthOpen, closeAuth, clearAuthMessages } = useAuth()
  const [step, setStep] = useState<AuthV2Step>(() => {
    if (postSignup) {
      const email = readPostSignupEmail()
      return email ? 'verify' : 'privacy'
    }
    if (typeof window !== 'undefined') {
      const panel = new URLSearchParams(window.location.search).get('authPanel')
      if (panel === 'signup') return 'signup'
      if (panel === 'login') return 'login'
    }
    return 'welcome'
  })
  const [verifyEmail, setVerifyEmail] = useState(() => readPostSignupEmail() ?? '')

  useEffect(() => {
    if (postSignup) return
    if (!isAuthOpen) return
    const params = new URLSearchParams(window.location.search)
    const panel = params.get('authPanel')
    clearAuthMessages()
    if (panel === 'signup') {
      setStep('signup')
      return
    }
    if (panel === 'login') {
      setStep('login')
      return
    }
    // openAuth() externe depuis l’accueil → choix ; ne pas écraser login/signup déjà affichés
    setStep((current) => (current === 'welcome' ? 'choice' : current))
  }, [isAuthOpen, postSignup, clearAuthMessages])

  const goWelcome = useCallback(() => {
    clearAuthMessages()
    setStep('welcome')
    closeAuth()
  }, [clearAuthMessages, closeAuth])

  const goChoice = useCallback(() => {
    clearAuthMessages()
    setStep('choice')
  }, [clearAuthMessages])

  const goLogin = useCallback(() => {
    clearAuthMessages()
    setStep('login')
  }, [clearAuthMessages])

  const onApple = () => {
    // TODO: Sign in with Apple — pas de support backend côté client pour l’instant.
  }

  const onGoogle = async () => {
    // TODO: brancher Google Sign-In réel ; stub AUTH_GOOGLE_DISABLED.
    try {
      await signInWithGoogle('')
    } catch {
      /* AUTH_GOOGLE_DISABLED attendu */
    }
  }

  if (step === 'welcome') {
    return <WelcomeScreen onStart={goChoice} onLogin={goLogin} />
  }

  if (step === 'choice') {
    return (
      <AuthChoiceScreen
        onClose={goWelcome}
        onApple={onApple}
        onGoogle={() => void onGoogle()}
        onEmail={() => {
          clearAuthMessages()
          setStep('signup')
        }}
        onOpenTerms={() => onOpenLegal(LEGAL_TERMS_PATH)}
        onOpenPrivacy={() => onOpenLegal(LEGAL_PRIVACY_PATH)}
      />
    )
  }

  if (step === 'signup' || step === 'login') {
    return (
      <AuthEmailScreen
        mode={step}
        onBack={() => {
          clearAuthMessages()
          setStep('choice')
        }}
        onSignupSuccess={(email) => {
          setVerifyEmail(email)
          setStep('verify')
        }}
        onForgotPassword={
          step === 'login'
            ? () => {
                openAuthForgotSheet()
              }
            : undefined
        }
        onCreateAccount={
          step === 'login'
            ? () => {
                clearAuthMessages()
                setStep('signup')
              }
            : undefined
        }
      />
    )
  }

  if (step === 'verify') {
    return (
      <AuthVerifyEmailScreen
        email={verifyEmail || readPostSignupEmail() || ''}
        onBack={() => {
          if (postSignup) {
            onPostSignupComplete?.()
            return
          }
          setStep('signup')
        }}
        onVerified={() => setStep('privacy')}
      />
    )
  }

  if (step === 'privacy') {
    return (
      <AuthPrivacyScreen
        onOpenTerms={() => onOpenLegal(LEGAL_TERMS_PATH)}
        onOpenPrivacy={() => onOpenLegal(LEGAL_PRIVACY_PATH)}
        onContinue={() => setStep('reminders')}
      />
    )
  }

  if (step === 'reminders') {
    return (
      <AuthRemindersScreen
        onBack={() => setStep('privacy')}
        onDone={() => {
          clearPostSignupEmail()
          closeAuth()
          onPostSignupComplete?.()
          setStep('done')
        }}
      />
    )
  }

  return null
}
