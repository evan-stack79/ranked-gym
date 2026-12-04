import muscu from '../../assets/photos/train/explore/muscu.jpg'
import course from '../../assets/photos/train/explore/course.jpg'
import poidsDuCorps from '../../assets/photos/train/explore/poids-du-corps.jpg'
import boxe from '../../assets/photos/train/explore/boxe.jpg'
import velo from '../../assets/photos/train/explore/velo.jpg'
import mobilite from '../../assets/photos/train/explore/mobilite.jpg'
import seancePush from '../../assets/photos/train/explore/seance-push.jpg'
import seanceFractionne from '../../assets/photos/train/explore/seance-fractionne.jpg'
import programmeForce from '../../assets/photos/train/explore/programme-force.jpg'

export type TrainExploreActivity = {
  id: string
  label: string
  photo: string
}

export type TrainExploreSession = {
  id: string
  title: string
  meta: string
  photo: string
}

export type TrainExploreProgramme = {
  title: string
  meta: string
  photo: string
}

export const TRAIN_EXPLORE_PILLS = [
  'POUR TOI',
  'EXPLORER',
  'PROGRAMMES',
  'MES SÉANCES',
] as const

export type TrainExplorePill = (typeof TRAIN_EXPLORE_PILLS)[number]

export const trainExploreActivities: TrainExploreActivity[] = [
  { id: 'muscu', label: 'MUSCU', photo: muscu },
  { id: 'course', label: 'COURSE', photo: course },
  { id: 'poids-du-corps', label: 'POIDS DU CORPS', photo: poidsDuCorps },
  { id: 'boxe', label: 'BOXE', photo: boxe },
  { id: 'velo', label: 'VÉLO', photo: velo },
  { id: 'mobilite', label: 'MOBILITÉ', photo: mobilite },
]

export const trainExploreSessions: TrainExploreSession[] = [
  {
    id: 'push-express',
    title: 'PUSH EXPRESS',
    meta: '35 min · Muscu',
    photo: seancePush,
  },
  {
    id: 'fractionne',
    title: 'FRACTIONNÉ',
    meta: '28 min · Course',
    photo: seanceFractionne,
  },
  {
    id: 'cardio-boxe',
    title: 'CARDIO BOXE',
    meta: '30 min · Boxe',
    photo: boxe,
  },
]

export const trainExploreProgramme: TrainExploreProgramme = {
  title: '4 SEMAINES DE FORCE',
  meta: '12 séances · Muscu',
  photo: programmeForce,
}

export const trainExploreObjectPosition: Record<string, string> = {
  muscu: '50% 72%',
  course: '28% 40%',
  'poids-du-corps': '45% 62%',
  boxe: '50% 48%',
  velo: '58% 38%',
  mobilite: '50% 42%',
  'push-express': '50% 40%',
  fractionne: '62% 66%',
  'cardio-boxe': '50% 55%',
  programme: '50% 40%',
}
