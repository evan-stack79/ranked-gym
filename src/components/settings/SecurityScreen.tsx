import { useState, type FormEvent } from 'react'
import { KeyRound, Loader2, LogOut, Trash2 } from 'lucide-react'
import { GhostModeToggle } from '../profile/GhostModeToggle'
import { IosSheet } from '../ui/IosSheet'
import {
  ProfileSubScreenHeader,
  SettingsActionRow,
} from './ProfileSubScreenChrome'
import { YourDataMealsEraseCard } from './YourDataMealsEraseCard'
import { changePassword } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import { toUserFacingError } from '../../utils/userFacingError'
import { DeleteAccountSheet } from './DeleteAccountSheet'
export {
  ACCOUNT_DELETE_CONFIRM_LABEL,
  ACCOUNT_DELETE_JURISTE_WARNING,
  ACCOUNT_DELETE_MANAGE_SUBSCRIPTION_LABEL,
} from './accountDeleteCopy'

interface SecurityScreenProps {
  onBack: () => void
  ghostModeEnabled: boolean
  ghostSaving?: boolean
  onGhostModeChange: (enabled: boolean) => void
  onSignOut: () => void
}

export function SecurityScreen({
  onBack,
  ghostModeEnabled,
  ghostSaving = false,
  onGhostModeChange,
  onSignOut,
}: SecurityScreenProps) {
  const { user } = useAuth()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordOk, setPasswordOk] = useState<string | null>(null)

  const resetPasswordForm = () => {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordError(null)
    setPasswordOk(null)
  }

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault()
    setPasswordError(null)
    setPasswordOk(null)

    if (!user?.email) {
      setPasswordError('Reconnecte-toi.')
      return
    }
    if (newPassword.length < 6) {
      setPasswordError('6 caractères minimum.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Les 2 mots de passe sont différents.')
      return
    }

    setPasswordBusy(true)
    try {
      await changePassword(user.email, currentPassword, newPassword)
      setPasswordOk('Mot de passe mis à jour.')
      resetPasswordForm()
      window.setTimeout(() => {
        setPasswordOpen(false)
        setPasswordOk(null)
      }, 1200)
    } catch (err) {
      const raw = toUserFacingError(err, 'Mot de passe pas changé. Réessaie.')
      setPasswordError(
        raw.toLowerCase().includes('invalid login')
          ? 'Ancien mot de passe incorrect.'
          : raw || 'Mot de passe pas changé. Réessaie.',
      )
    } finally {
      setPasswordBusy(false)
    }
  }


  return (
    <div className="flex flex-col gap-6 ios-fade-up pb-4">
      <ProfileSubScreenHeader
        title="Compte et vie privée"
        subtitle="Mot de passe, Mode Furtif, données"
        onBack={onBack}
      />

      <div className="space-y-3">
        <GhostModeToggle
          enabled={ghostModeEnabled}
          onChange={onGhostModeChange}
          disabled={ghostSaving}
        />
        <p className="px-1 text-[13px] leading-relaxed text-[#ACB4BA]">
          Mode Furtif : personne ne voit où tu es ni qui tu es dans le fil.
        </p>
      </div>

      <YourDataMealsEraseCard />

      <div className="overflow-hidden rounded-2xl border border-[#25282A] bg-[#141416]/80">
        <div className="border-b border-[#25282A]">
          <SettingsActionRow
            icon={KeyRound}
            label="Changer mon mot de passe"
            onClick={() => {
              resetPasswordForm()
              setPasswordOpen(true)
            }}
          />
        </div>
        <SettingsActionRow
          icon={LogOut}
          label="Se déconnecter"
          showChevron={false}
          onClick={() => {
            onSignOut()
          }}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#FF453A]/25 bg-[#FF453A]/08">
        <SettingsActionRow
          icon={Trash2}
          label="Supprimer mon compte"
          danger
          showChevron={false}
          onClick={() => {
            setDeleteOpen(true)
          }}
        />
      </div>

      <IosSheet
        open={passwordOpen}
        onClose={() => {
          if (!passwordBusy) setPasswordOpen(false)
        }}
        dismissible={!passwordBusy}
        title="Changer mon mot de passe"
        leading={<KeyRound className="mt-0.5 h-5 w-5 text-[#ACB4BA]" />}
      >
        <form onSubmit={(e) => void handleChangePassword(e)} className="space-y-3 pb-2">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-[#ACB4BA]">
              Ancien mot de passe
            </span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={passwordBusy}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-3.5 text-[16px] text-white outline-none focus:border-[#FF0702]/45 disabled:opacity-50"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-[#ACB4BA]">
              Nouveau mot de passe
            </span>
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={passwordBusy}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-3.5 text-[16px] text-white outline-none focus:border-[#FF0702]/45 disabled:opacity-50"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-[#ACB4BA]">
              Confirmer le nouveau mot de passe
            </span>
            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={passwordBusy}
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-3.5 text-[16px] text-white outline-none focus:border-[#FF0702]/45 disabled:opacity-50"
            />
          </label>

          {passwordError ? (
            <p className="rounded-xl border border-[#FF453A]/30 bg-[#FF453A]/10 px-3 py-2 text-[13px] text-[#FF907F]">
              {passwordError}
            </p>
          ) : null}
          {passwordOk ? (
            <p className="rounded-xl border border-[#30D158]/30 bg-[#30D158]/10 px-3 py-2 text-[13px] text-[#30D158]">
              {passwordOk}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={passwordBusy}
            className="btn-brand ios-press flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-[15px] font-semibold text-white disabled:opacity-50"
          >
            {passwordBusy ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                Mise à jour…
              </>
            ) : (
              'Enregistrer le mot de passe'
            )}
          </button>
        </form>
      </IosSheet>

      <DeleteAccountSheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => {
          setDeleteOpen(false)
          onSignOut()
        }}
      />
    </div>
  )
}
