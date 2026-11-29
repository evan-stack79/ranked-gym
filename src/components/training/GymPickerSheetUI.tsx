import { useEffect, useState } from 'react'
import { IosSheet } from '../ui/IosSheet'

const condensed = "font-['Barlow_Condensed']"

export type GymPickerSheetUIProps = {
  open: boolean
  initialName?: string
  initialPlaceInput?: string
  saving: boolean
  error?: string
  onClose: () => void
  onSubmit: (name: string, placeInput: string) => void
}

export function GymPickerSheetUI({
  open,
  initialName = '',
  initialPlaceInput = '',
  saving,
  error,
  onClose,
  onSubmit,
}: GymPickerSheetUIProps) {
  const [name, setName] = useState(initialName)
  const [placeInput, setPlaceInput] = useState(initialPlaceInput)

  useEffect(() => {
    if (!open) return
    setName(initialName)
    setPlaceInput(initialPlaceInput)
  }, [open, initialName, initialPlaceInput])

  const trimmedName = name.trim()
  const canSubmit = trimmedName.length > 0 && !saving

  return (
    <IosSheet
      open={open}
      onClose={onClose}
      title="Ma salle"
      dismissible={!saving}
      footer={
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => onSubmit(trimmedName, placeInput.trim())}
          className={`${condensed} min-h-12 w-full rounded-rg-btn bg-rg-red font-black uppercase text-rg-white shadow-[0_4px_12px_rgba(255,7,2,0.35)] disabled:opacity-40`}
        >
          {saving ? 'ENREGISTREMENT…' : 'ENREGISTRER'}
        </button>
      }
    >
      <div className="flex flex-col gap-rg-stack">
        <label className="flex flex-col gap-rg-day">
          <span className="text-rg-micro uppercase tracking-widest text-rg-muted">
            Nom de la salle
          </span>
          <input
            type="text"
            value={name}
            maxLength={60}
            required
            disabled={saving}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex. Basic-Fit Bastille"
            className="w-full rounded-rg-day bg-rg-black px-rg-card py-3 text-rg-white placeholder:text-rg-muted"
          />
        </label>

        <label className="flex flex-col gap-rg-day">
          <span className="text-rg-micro uppercase tracking-widest text-rg-muted">
            Lien Google Maps ou Place ID (optionnel)
          </span>
          <input
            type="text"
            value={placeInput}
            maxLength={500}
            disabled={saving}
            onChange={(event) => setPlaceInput(event.target.value)}
            placeholder="https://maps.google.com/…"
            className="w-full rounded-rg-day bg-rg-black px-rg-card py-3 text-rg-white placeholder:text-rg-muted"
          />
        </label>

        <p className="text-sm text-rg-muted">
          Colle le lien Google Maps de ta salle. Aucune API payante.
        </p>

        {error ? <p className="text-sm text-rg-muted">{error}</p> : null}
      </div>
    </IosSheet>
  )
}
