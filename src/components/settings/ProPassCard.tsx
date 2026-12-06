import { Crown } from 'lucide-react'

interface ProPassCardProps {
  onTryFree: () => void
  /** Conservé pour compat — plus de bouton X sur la maquette. */
  onDismiss?: () => void
}

/** Carte Ranked Pro Solo — maquette Réglages (VOIR, sans X). */
export function ProPassCard({ onTryFree }: ProPassCardProps) {
  return (
    <div className="settings-v2-pro">
      <div className="settings-v2-pro__inner">
        <div className="settings-v2-pro__body">
          <p className="settings-v2-pro__eyebrow">
            <Crown className="settings-v2-pro__crown" strokeWidth={2.25} aria-hidden />
            RANKED PRO SOLO
          </p>
          <p className="settings-v2-pro__title">
            PLUS JOLI.
            <br />
            PLUS CONFORTABLE.
          </p>
          <p className="settings-v2-pro__sub">
            14 jours d&apos;essai, puis 9,99&nbsp;€ / mois. Aucun bonus de rang.
          </p>
        </div>
        <button type="button" onClick={onTryFree} className="settings-v2-pro__cta ios-press">
          VOIR
        </button>
      </div>
    </div>
  )
}
