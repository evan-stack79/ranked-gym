import { TrainScreenUI } from './TrainScreenUI'

/**
 * Conteneur onglet Train principal — branche la maquette TrainScreenUI
 * (DA Noir & Rouge) dans AppLayout, sans la barre fixture (BottomNav app).
 */
export function TrainScreenContainer() {
  return <TrainScreenUI embedded />
}
