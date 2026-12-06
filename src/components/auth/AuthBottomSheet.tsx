import { useEffect, useState, type FormEvent } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { IosSheet } from '../ui/IosSheet'

/**
 * Feuille auth réservée au reset mot de passe (forgot / recovery).
 * Login / signup auth-v2 = écrans plein écran (AuthV2Flow) — pas de feuille.
 */
export function AuthBottomSheet() {
  const {
    isAuthOpen,
    closeAuth,
    authLoading,
    authError,
    authInfo,
    isPasswordRecovery,
    requestPasswordReset,
    confirmPasswordRecovery,
    clearAuthMessages,
  } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)

  const panel = isPasswordRecovery ? 'recovery' : forgotOpen ? 'forgot' : null
  const open = isPasswordRecovery || (isAuthOpen && forgotOpen)
  const dismissible = !authLoading && !isPasswordRecovery

  useEffect(() => {
    if (isPasswordRecovery) {
      setPassword('')
      setConfirmPassword('')
      clearAuthMessages()
      return
    }
    if (!isAuthOpen) {
      setForgotOpen(false)
      setEmail('')
      setPassword('')
      setConfirmPassword('')
      clearAuthMessages()
      return
    }
    const raw = new URLSearchParams(window.location.search).get('authPanel')
    if (raw === 'forgot') setForgotOpen(true)
  }, [isAuthOpen, isPasswordRecovery, clearAuthMessages])

  useEffect(() => {
    const onForgot = () => setForgotOpen(true)
    window.addEventListener('ranked-gym:auth-forgot', onForgot)
    return () => window.removeEventListener('ranked-gym:auth-forgot', onForgot)
  }, [])

  if (!panel) return null

  const title = panel === 'forgot' ? 'Mot de passe oublié' : 'Nouveau mot de passe'
  const subtitle =
    panel === 'forgot'
      ? 'Demande un lien de réinitialisation'
      : 'Choisis un mot de passe sécurisé'

  const handleForgot = (event: FormEvent) => {
    event.preventDefault()
    void requestPasswordReset(email)
  }

  const handleRecovery = (event: FormEvent) => {
    event.preventDefault()
    void confirmPasswordRecovery(password, confirmPassword)
  }

  return (
    <IosSheet
      open={open}
      onClose={() => {
        if (isPasswordRecovery) {
          closeAuth()
          return
        }
        setForgotOpen(false)
        clearAuthMessages()
      }}
      dismissible={dismissible}
      title={title}
      subtitle={subtitle}
      leading={<span className="mt-0.5 text-[15px] font-bold text-[#FF0702]">RG</span>}
    >
      <div className="space-y-4 pb-3">
        {panel === 'forgot' && (
          <>
            <p className="text-[13px] leading-relaxed text-[#ACB4BA]">
              Indique ton email. Si un compte existe, tu recevras un lien pour choisir un nouveau mot
              de passe.
            </p>

            <form onSubmit={handleForgot} className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-[#ACB4BA]">Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="toi@email.com"
                  disabled={authLoading}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-3.5 text-[16px] text-white placeholder:text-[#596166] outline-none focus:border-[#FF0702]/45 disabled:opacity-50"
                />
              </label>

              {authError && (
                <p className="px-0.5 text-[13px] leading-snug text-[#FF907F]" role="alert" data-auth-error="1">
                  {authError}
                </p>
              )}
              {authInfo && (
                <p className="px-0.5 text-[13px] leading-snug text-[#30D158]" role="status">
                  {authInfo}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="btn-brand ios-press flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 py-3.5 text-[16px] font-semibold text-white disabled:opacity-50"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Envoi…
                  </>
                ) : (
                  'Envoyer le lien'
                )}
              </button>
            </form>

            <button
              type="button"
              className="w-full text-center text-[13px] font-medium text-[#ACB4BA] underline-offset-2 hover:text-white hover:underline"
              disabled={authLoading}
              onClick={() => {
                clearAuthMessages()
                setForgotOpen(false)
              }}
            >
              Retour à la connexion
            </button>
          </>
        )}

        {panel === 'recovery' && (
          <>
            <p className="text-[13px] leading-relaxed text-[#ACB4BA]">
              Ton lien est valide. Définis un nouveau mot de passe pour retrouver l’accès.
            </p>

            <form onSubmit={handleRecovery} className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-[#ACB4BA]">
                  Nouveau mot de passe
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Au moins 6 caractères"
                    disabled={authLoading}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-3.5 pr-12 text-[16px] text-white placeholder:text-[#596166] outline-none focus:border-[#FF0702]/45 disabled:opacity-50"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#ACB4BA]"
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-[#ACB4BA]">
                  Confirmer le mot de passe
                </span>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Retape le mot de passe"
                    disabled={authLoading}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-3.5 pr-12 text-[16px] text-white placeholder:text-[#596166] outline-none focus:border-[#FF0702]/45 disabled:opacity-50"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#ACB4BA]"
                    aria-label={
                      showConfirmPassword ? 'Masquer la confirmation' : 'Afficher la confirmation'
                    }
                    onClick={() => setShowConfirmPassword((v) => !v)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </label>

              {authError && (
                <p className="px-0.5 text-[13px] leading-snug text-[#FF907F]" role="alert" data-auth-error="1">
                  {authError}
                </p>
              )}
              {authInfo && (
                <p className="px-0.5 text-[13px] leading-snug text-[#30D158]" role="status">
                  {authInfo}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="btn-brand ios-press flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 py-3.5 text-[16px] font-semibold text-white disabled:opacity-50"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Enregistrement…
                  </>
                ) : (
                  'Enregistrer'
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </IosSheet>
  )
}

/** Ouvre la feuille « mot de passe oublié » (style inchangé). */
export function openAuthForgotSheet() {
  window.dispatchEvent(new Event('ranked-gym:auth-forgot'))
}
