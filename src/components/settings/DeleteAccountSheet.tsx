import { useState, type FormEvent } from 'react'
import { Loader2, Trash2 } from 'lucide-react'
import { IosSheet } from '../ui/IosSheet'
import { deleteOwnAccount, signInWithEmail } from '../../services/authService'
import { useAuth } from '../../context/AuthContext'
import { toUserFacingError } from '../../utils/userFacingError'
import { getPurchasesAdapter } from '../../native/purchases'
import {
  ACCOUNT_DELETE_CONFIRM_LABEL,
  ACCOUNT_DELETE_JURISTE_WARNING,
  ACCOUNT_DELETE_MANAGE_SUBSCRIPTION_LABEL,
} from './accountDeleteCopy'

type DeleteAccountSheetProps = {
  open: boolean
  onClose: () => void
  /** Après wipe + signOut réussis. */
  onDeleted: () => void
}

/** Feuille « Supprimer mon compte » — même flux que SecurityScreen. */
export function DeleteAccountSheet({ open, onClose, onDeleted }: DeleteAccountSheetProps) {
  const { user, signOut } = useAuth()
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const handleDeleteAccount = async (event: FormEvent) => {
    event.preventDefault()
    setDeleteError(null)
    if (!user?.email) {
      setDeleteError('Reconnecte-toi.')
      return
    }
    if (!deletePassword) {
      setDeleteError('Confirme avec ton mot de passe.')
      return
    }

    setDeleteBusy(true)
    try {
      await signInWithEmail(user.email, deletePassword)
      await deleteOwnAccount(deletePassword)
      await signOut()
      onDeleted()
    } catch (err) {
      const raw = toUserFacingError(err, 'Compte pas supprimé. Réessaie.')
      setDeleteError(
        raw.toLowerCase().includes('invalid login')
          ? 'Mot de passe incorrect.'
          : raw.includes('delete_own_account') || raw.toLowerCase().includes('function')
            ? "Pas possible pour l'instant. Écris au support."
            : raw || 'Compte pas supprimé. Réessaie.',
      )
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <IosSheet
      open={open}
      onClose={() => {
        if (!deleteBusy) {
          setDeletePassword('')
          setDeleteError(null)
          onClose()
        }
      }}
      dismissible={!deleteBusy}
      title="Supprimer mon compte"
      subtitle="Pas de retour possible"
      leading={<Trash2 className="mt-0.5 h-5 w-5 text-[#FF453A]" />}
    >
      <form onSubmit={(e) => void handleDeleteAccount(e)} className="space-y-3 pb-2">
        <p className="text-[13px] leading-relaxed text-[#ACB4BA]">
          {ACCOUNT_DELETE_JURISTE_WARNING}
        </p>
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-[#ACB4BA]">
            Confirme avec ton mot de passe
          </span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            disabled={deleteBusy}
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-3.5 text-[16px] text-white outline-none focus:border-[#FF453A]/45 disabled:opacity-50"
          />
        </label>
        {deleteError ? (
          <p className="rounded-xl border border-[#FF453A]/30 bg-[#FF453A]/10 px-3 py-2 text-[13px] text-[#FF907F]">
            {deleteError}
          </p>
        ) : null}
        <button
          type="button"
          data-testid="account-delete-manage-subscription"
          disabled={deleteBusy}
          onClick={() => {
            void getPurchasesAdapter().manageSubscriptions()
          }}
          className="ios-press flex w-full items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] py-3.5 text-[15px] font-semibold text-white disabled:opacity-50"
        >
          {ACCOUNT_DELETE_MANAGE_SUBSCRIPTION_LABEL}
        </button>
        <button
          type="submit"
          data-testid="account-delete-confirm"
          disabled={deleteBusy}
          className="ios-press flex w-full items-center justify-center gap-2 rounded-2xl border border-[#FF453A]/40 bg-[#FF453A]/15 py-3.5 text-[15px] font-semibold text-[#FF907F] disabled:opacity-50"
        >
          {deleteBusy ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
              Suppression…
            </>
          ) : (
            ACCOUNT_DELETE_CONFIRM_LABEL
          )}
        </button>
      </form>
    </IosSheet>
  )
}
