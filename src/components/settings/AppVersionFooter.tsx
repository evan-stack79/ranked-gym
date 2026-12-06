import { usePwaUpdate } from '../../hooks/usePwaUpdate'

/**
 * Pastille de version discrète + bouton « Mettre à jour » seulement
 * quand un nouveau service worker est en attente.
 */
export function AppVersionFooter() {
  const { buildLabel, updateReady, applyUpdate } = usePwaUpdate()

  return (
    <div className="flex flex-col items-center gap-2 px-2 pt-2" data-testid="app-version-footer">
      <p
        className="text-center text-[12px] leading-none tracking-wide text-white/35"
        data-testid="app-build-version"
      >
        Ranked Gym · {buildLabel}
      </p>
      {updateReady ? (
        <button
          type="button"
          onClick={applyUpdate}
          className="ios-press rounded-lg px-3 py-2 text-[13px] font-medium text-[#ACB4BA] active:text-white"
          data-testid="app-update-button"
        >
          Mettre à jour
        </button>
      ) : null}
    </div>
  )
}
