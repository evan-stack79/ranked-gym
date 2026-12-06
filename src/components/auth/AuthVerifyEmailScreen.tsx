import { useEffect, useRef, useState } from 'react'
import {
  requestEmailVerificationCode,
  verifyEmailVerificationCode,
} from '../../services/emailVerificationService'
import { AuthCircleIconButton, AuthPillButton } from './authV2Primitives'
import {
  AUTH_VERIFY_CTA,
  AUTH_VERIFY_RESEND_PREFIX,
  AUTH_VERIFY_SUB_PREFIX,
  AUTH_VERIFY_TITLE,
} from './welcomeCopy'

const RESEND_SECONDS = 30

type AuthVerifyEmailScreenProps = {
  email: string
  onBack: () => void
  onVerified: () => void
}

/** Auth-v2 étape 4 — code 6 chiffres (services existants, inchangés). */
export function AuthVerifyEmailScreen({
  email,
  onBack,
  onVerified,
}: AuthVerifyEmailScreenProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', ''])
  const [active, setActive] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS)
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    void requestEmailVerificationCode().catch(() => {
      /* provider absent en local — UI reste utilisable */
    })
  }, [])

  useEffect(() => {
    if (secondsLeft <= 0) return
    const id = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => window.clearTimeout(id)
  }, [secondsLeft])

  const code = digits.join('')
  const complete = code.length === 6 && /^\d{6}$/.test(code)

  const setDigitAt = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '')
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev]
        next[index] = ''
        return next
      })
      return
    }
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6 - index).split('')
      setDigits((prev) => {
        const next = [...prev]
        chars.forEach((c, i) => {
          next[index + i] = c
        })
        return next
      })
      const nextFocus = Math.min(index + chars.length, 5)
      setActive(nextFocus)
      inputsRef.current[nextFocus]?.focus()
      return
    }
    setDigits((prev) => {
      const next = [...prev]
      next[index] = cleaned
      return next
    })
    if (index < 5) {
      setActive(index + 1)
      inputsRef.current[index + 1]?.focus()
    }
  }

  const verify = async () => {
    if (!complete || busy) return
    setBusy(true)
    setError(null)
    try {
      await verifyEmailVerificationCode(code)
      onVerified()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Code incorrect. Réessaie.')
    } finally {
      setBusy(false)
    }
  }

  const resend = async () => {
    if (secondsLeft > 0 || busy) return
    setBusy(true)
    setError(null)
    try {
      await requestEmailVerificationCode()
      setSecondsLeft(RESEND_SECONDS)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Envoi impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="auth-v2-screen auth-v2-screen--solid"
      data-auth-step="verify"
      role="dialog"
      aria-modal="true"
    >
      <div className="auth-v2-screen__safe">
        <div className="auth-v2-topbar">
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
        </div>
        <h1 className="auth-v2-title auth-v2-verify__title">{AUTH_VERIFY_TITLE}</h1>
        <p className="auth-v2-verify__sub">
          {AUTH_VERIFY_SUB_PREFIX}
          <br />
          <strong>{email}.</strong>
        </p>
        <div className="auth-v2-otp" role="group" aria-label="Code à 6 chiffres">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                inputsRef.current[i] = el
              }}
              className={`auth-v2-otp__cell${active === i ? ' auth-v2-otp__cell--active' : ''}`}
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={6}
              value={d}
              aria-label={`Chiffre ${i + 1}`}
              onFocus={() => setActive(i)}
              onChange={(e) => setDigitAt(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !digits[i] && i > 0) {
                  setActive(i - 1)
                  inputsRef.current[i - 1]?.focus()
                }
              }}
            />
          ))}
        </div>
        {error ? (
          <p className="auth-v2-error" data-auth-error="1">
            {error}
          </p>
        ) : null}
        <div className="auth-v2-verify__actions">
          <AuthPillButton variant="red" disabled={!complete || busy} onClick={() => void verify()}>
            {AUTH_VERIFY_CTA}
          </AuthPillButton>
          <button
            type="button"
            className={`auth-v2-pill auth-v2-pill--ghost auth-v2-verify__resend${
              secondsLeft > 0 ? ' auth-v2-pill--off' : ''
            }`}
            disabled={secondsLeft > 0 || busy}
            onClick={() => void resend()}
          >
            {secondsLeft > 0
              ? `${AUTH_VERIFY_RESEND_PREFIX} ${secondsLeft} s`
              : 'Renvoyer le code'}
          </button>
        </div>
      </div>
    </div>
  )
}
