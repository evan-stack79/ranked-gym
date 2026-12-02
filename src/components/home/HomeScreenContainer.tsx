import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import hero01 from '../../assets/photos/creneau/v9/hero-01.jpg'
import hero03 from '../../assets/photos/creneau/v9/hero-03.jpg'
import hero05 from '../../assets/photos/creneau/v9/hero-05.jpg'
import hero07 from '../../assets/photos/creneau/v9/hero-07.jpg'
import { useAuth } from '../../context/AuthContext'
import { getTodayWaterMl } from '../../services/nutritionStorage'
import {
  addHydrationEntry,
  fetchHydrationToday,
  HYDRATION_CHANGED_EVENT,
} from '../../services/hydration/hydrationService'
import { getTrainingState } from '../../services/trainingStorage'
import { localDayKey } from '../../shared/hydration'
import {
  getHomeGreetingSubtitle,
  resolveDisplayFirstName,
} from '../../utils/homeGreeting'
import { safeWarn } from '../../utils/safeLog'
import {
  getUserWaterGoalMl,
  WATER_GOAL_CHANGED_EVENT,
} from '../../utils/userWaterGoal'
import { HomeScreenUI } from './HomeScreenUI'
import { WaterGoalSheet } from './WaterGoalSheet'
import { homeScreenRepos, type HomeScreenData, type HomeWidgetStatus } from './homeScreen.mock'
import { buildHomeScreenData } from './homeScreenModel'

const RECENT_PHOTOS = [hero03, hero01, hero07]
const NEXT_PHOTO = hero05

type ScreenStatus = 'ready' | 'loading' | 'error'

type LaunchRefs = {
  heroRoutineId: string | null
  heroCanStart: boolean
  nextRoutineId: string | null
}

function fallbackData(firstName: string, avatarSrc: string | null): HomeScreenData {
  return {
    ...homeScreenRepos,
    firstName: firstName || 'Champion',
    avatarSrc,
    subtitle: getHomeGreetingSubtitle(new Date()),
  }
}

export function HomeScreenContainer({
  onStartTraining,
  onOpenTraining,
  onOpenHistory,
  onEdit,
  sleepCard,
}: {
  onStartTraining: (routineId: string) => void
  onOpenTraining: () => void
  onOpenHistory: () => void
  onEdit?: () => void
  sleepCard?: ReactNode
}) {
  const { user, profile } = useAuth()
  const firstName = resolveDisplayFirstName({
    firstName: user?.firstName,
    displayName: user?.displayName,
    pseudo: profile?.pseudo,
  })
  const avatarSrc = profile?.avatar_url ?? null

  const [status, setStatus] = useState<ScreenStatus>('loading')
  const [data, setData] = useState<HomeScreenData>(() =>
    fallbackData(firstName, avatarSrc),
  )
  const [waterWidget, setWaterWidget] = useState<HomeWidgetStatus>('loading')
  const [waterGoalOpen, setWaterGoalOpen] = useState(false)
  const [trainingTick, setTrainingTick] = useState(0)
  const [waterTick, setWaterTick] = useState(0)
  const [addBusy, setAddBusy] = useState(false)

  const launchRef = useRef<LaunchRefs>({
    heroRoutineId: null,
    heroCanStart: false,
    nextRoutineId: null,
  })
  const cancelledRef = useRef(false)

  const readAll = useCallback(async () => {
    let localMl: number | null = null
    try {
      localMl = getTodayWaterMl()
    } catch (err) {
      safeWarn('homeScreen', err)
      localMl = null
    }

    let hydrationDrunk: number | null = null
    let hydrationGoal: number | null = null
    let hydrationFailed = false
    try {
      const today = await fetchHydrationToday(localDayKey())
      if (cancelledRef.current) return
      hydrationDrunk = today.drunkMl
      hydrationGoal = today.goalMl
    } catch (err) {
      hydrationFailed = true
      if (localMl == null) {
        safeWarn('homeScreen', err)
      }
    }
    if (cancelledRef.current) return

    if (localMl == null && hydrationFailed) {
      setWaterWidget('error')
    } else {
      setWaterWidget('ready')
    }

    const waterMl =
      localMl == null
        ? Math.max(0, hydrationDrunk ?? 0)
        : Math.max(localMl, hydrationDrunk ?? 0)
    const userGoal = getUserWaterGoalMl()
    const waterGoalMl = userGoal ?? hydrationGoal

    try {
      const state = getTrainingState()
      const built = buildHomeScreenData({
        state,
        now: new Date(),
        firstName,
        avatarSrc,
        waterMl,
        waterGoalMl,
        recentPhotos: RECENT_PHOTOS,
        nextPhoto: NEXT_PHOTO,
      })
      if (cancelledRef.current) return
      launchRef.current = {
        heroRoutineId: built.heroRoutineId,
        heroCanStart: built.heroCanStart,
        nextRoutineId: built.nextRoutineId,
      }
      setData(built.data)
      setStatus('ready')
    } catch (err) {
      safeWarn('homeScreen', err)
      if (cancelledRef.current) return
      setStatus('error')
    }
  }, [avatarSrc, firstName])

  useEffect(() => {
    const sync = () => setTrainingTick((n) => n + 1)
    window.addEventListener('ranked-gym:backup-restored', sync)
    window.addEventListener('ranked-gym:discipline-changed', sync)
    window.addEventListener('ranked-gym:training-changed', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.removeEventListener('ranked-gym:backup-restored', sync)
      window.removeEventListener('ranked-gym:discipline-changed', sync)
      window.removeEventListener('ranked-gym:training-changed', sync)
      window.removeEventListener('focus', sync)
    }
  }, [])

  useEffect(() => {
    const sync = () => setWaterTick((n) => n + 1)
    window.addEventListener(WATER_GOAL_CHANGED_EVENT, sync)
    window.addEventListener('ranked-gym:water-changed', sync)
    window.addEventListener(HYDRATION_CHANGED_EVENT, sync)
    return () => {
      window.removeEventListener(WATER_GOAL_CHANGED_EVENT, sync)
      window.removeEventListener('ranked-gym:water-changed', sync)
      window.removeEventListener(HYDRATION_CHANGED_EVENT, sync)
    }
  }, [])

  useEffect(() => {
    cancelledRef.current = false
    void readAll()
    return () => {
      cancelledRef.current = true
    }
  }, [readAll, trainingTick, waterTick])

  const handleLaunchOrHero = useCallback(() => {
    const { heroCanStart, heroRoutineId } = launchRef.current
    if (heroCanStart && heroRoutineId) {
      onStartTraining(heroRoutineId)
      return
    }
    onOpenTraining()
  }, [onOpenTraining, onStartTraining])

  const handleRetry = useCallback(() => {
    setStatus('loading')
    setWaterWidget('loading')
    setTrainingTick((n) => n + 1)
    setWaterTick((n) => n + 1)
  }, [])

  const handleRetryWidget = useCallback((id: 'week' | 'water' | 'nextSession') => {
    if (id === 'water') {
      setWaterWidget('loading')
      setWaterTick((n) => n + 1)
    }
  }, [])

  const handleAddWater = useCallback(async () => {
    if (addBusy) return
    setAddBusy(true)
    try {
      await addHydrationEntry({
        amountMl: 250,
        source: 'glass',
        userId: user?.id ?? null,
      })
      setWaterTick((n) => n + 1)
    } catch (err) {
      safeWarn('homeScreen', err)
    } finally {
      setAddBusy(false)
    }
  }, [addBusy, user?.id])

  return (
    <>
      <HomeScreenUI
        embedded
        status={status}
        widgets={{
          week: 'ready',
          water: waterWidget,
          series: 'ready',
          nextSession: 'ready',
        }}
        loadingRecentImages={RECENT_PHOTOS}
        data={data}
        onRetry={handleRetry}
        onRetryWidget={handleRetryWidget}
        onAddWater={() => {
          void handleAddWater()
        }}
        onEdit={onEdit}
        sleepCard={sleepCard}
        onNotes={onOpenTraining}
        onLaunch={handleLaunchOrHero}
        onOpenHero={handleLaunchOrHero}
        onOpenPreview={onOpenTraining}
        onOpenSessions={onOpenTraining}
        onOpenProgram={onOpenTraining}
        onOpenRecent={onOpenHistory}
        onOpenWater={() => setWaterGoalOpen(true)}
      />
      <WaterGoalSheet
        open={waterGoalOpen}
        onClose={() => {
          setWaterGoalOpen(false)
          setWaterTick((n) => n + 1)
        }}
      />
    </>
  )
}
