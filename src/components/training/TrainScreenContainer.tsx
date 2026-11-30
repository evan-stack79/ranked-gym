import { GymCrowdCardContainer } from './GymCrowdCardContainer'
import { TrainingView } from './TrainingView'

type TrainScreenContainerProps = {
  launchRoutineId?: string | null
  resumeActiveWorkout?: boolean
  onLaunchConsumed?: () => void
  onGoToLobby?: () => void
  openActivitySheet?: boolean
  openHistory?: boolean
}

/**
 * Onglet Train principal — look TrainScreenUI (DA) alimenté par les données
 * métier via TrainingView (trainHub + lancement / reprise inchangés).
 * Affluence : GymCrowdCardContainer (Convex), slot sous la carte du jour.
 */
export function TrainScreenContainer({
  launchRoutineId = null,
  resumeActiveWorkout = false,
  onLaunchConsumed,
  onGoToLobby,
  openActivitySheet = false,
  openHistory = false,
}: TrainScreenContainerProps) {
  return (
    <TrainingView
      launchRoutineId={launchRoutineId}
      resumeActiveWorkout={resumeActiveWorkout}
      onLaunchConsumed={onLaunchConsumed}
      onGoToLobby={onGoToLobby}
      openActivitySheet={openActivitySheet}
      openHistory={openHistory}
      affluence={<GymCrowdCardContainer />}
    />
  )
}
