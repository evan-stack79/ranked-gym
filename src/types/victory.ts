/** Stats affichées sur la carte Pump Check après une séance. */
export type VictorySessionStats = {
  title: string
  volumeKg: number
  durationMin: number
  prCount: number
  /** Rang profil — optionnel, jamais inventé. */
  level?: number
  /** XP profil — optionnel, jamais inventé. */
  xp?: number
  /** Nombre de séries (done) — optionnel. */
  setCount?: number
  /** Meilleure série de la séance — optionnel. */
  bestSet?: {
    name: string
    weightKg: number
    reps: number
  }
  /**
   * XP gagné pendant la séance — pastille « +XP » seulement si présent.
   * Ne jamais inventer une valeur.
   */
  sessionXp?: number
}
