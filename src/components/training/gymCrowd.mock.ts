import type { GymCrowdCardUIProps, GymCrowdLevel } from './GymCrowdCardUI'

export type GymCrowdReadyMock = Extract<GymCrowdCardUIProps, { state: 'ready' }>

const noop = () => undefined

export const gymCrowdLoading = { state: 'loading' } as const satisfies GymCrowdCardUIProps

export const gymCrowdError = {
  state: 'error',
  onRetry: noop,
} as const satisfies GymCrowdCardUIProps

export const gymCrowdEmpty = {
  state: 'empty',
  onChooseGym: noop,
} as const satisfies GymCrowdCardUIProps

export const gymCrowdReadyCalme = {
  state: 'ready',
  gymName: 'Basic-Fit Paris Bastille',
  level: 'calme' satisfies GymCrowdLevel,
  activeCount: 3,
  onOpenMaps: noop,
  onEditGym: noop,
} as const satisfies GymCrowdReadyMock

export const gymCrowdReadyMoyenne = {
  state: 'ready',
  gymName: 'Basic-Fit Paris Bastille',
  level: 'moyenne' satisfies GymCrowdLevel,
  activeCount: 0,
  onOpenMaps: noop,
  onEditGym: noop,
} as const satisfies GymCrowdReadyMock

export const gymCrowdReadyPointe = {
  state: 'ready',
  gymName: 'Basic-Fit Paris Bastille',
  level: 'pointe' satisfies GymCrowdLevel,
  activeCount: null,
  onOpenMaps: noop,
  onEditGym: noop,
} as const satisfies GymCrowdReadyMock

export const gymCrowdFixtureCards = [
  { id: 'loading', props: gymCrowdLoading },
  { id: 'error', props: gymCrowdError },
  { id: 'empty', props: gymCrowdEmpty },
  { id: 'ready-calme', props: gymCrowdReadyCalme },
  { id: 'ready-moyenne', props: gymCrowdReadyMoyenne },
  { id: 'ready-pointe', props: gymCrowdReadyPointe },
] as const
