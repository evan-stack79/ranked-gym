import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import heroJour from '../../assets/photos/accueil/seance-jour.jpg'
import heroSuivante from '../../assets/photos/accueil/seance-suivante.jpg'
import recent1 from '../../assets/photos/accueil/recent-1.jpg'
import recent2 from '../../assets/photos/accueil/recent-2.jpg'
import recent3 from '../../assets/photos/accueil/recent-3.jpg'
import { useAuth } from '../../context/AuthContext'
import { getTodayWaterMl } from '../../services/nutritionStorage'
import {
  addHydrationEntry,
  fetchHydrationToday,
  HYDRATION_CHANGED_EVENT,
} from '../../services/hydration/hydrationService'
import {
  formatTstHoursLabel,
} from '../../services/sleepEngineAdapter'
import {
  getRecentSleepNights,
  getSleepGoalHours,
  SLEEP_CHANGED_EVENT,
} from '../../services/sleepStorage'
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
import {
  homeScreenRepos,
  homeSleepEmpty,
  homeWeightEmpty,
  type HomeScreenData,
  type HomeSleepTile,
  type HomeWidgetStatus,
} from './homeScreen.mock'
import { buildHomeScreenData } from './homeScreenModel'

const RECENT_PHOTOS = [recent1, recent2, recent3]
const NEXT_PHOTO = heroSuivante
const HERO_PHOTO = heroJour

type ScreenStatus = 'ready' | 'loading' | 'error'

type LaunchRefs = {
  heroRoutineId: string | null
  heroCanStart: boolean
  nextRoutineId: string | null
}

function buildSleepTile(): HomeSleepTile {
  const nights = getRecentSleepNights(7)
  const goal = getSleepGoalHours()
  const goalSafe = goal > 0 ? goal : 8

  if (nights.length === 0) return homeSleepEmpty

  // Chronologique ancien → récent pour les 7 barres (pad à gauche).
  const ordered = [...nights].reverse()
  const bars = Array.from({ length: 7 }, (_, index) => {
    const offset = 7 - ordered.length
    const night = index >= offset ? ordered[index - offset] : null
    const tst = night?.tstHours ?? null
    const isLatest = index === 6 && night != null
    return {
      id: night?.id ?? `empty-${index}`,
      ratio: tst != null && tst > 0 ? Math.min(1, tst / goalSafe) : 0,
      isLatest,
    }
  })

  const latest = nights[0]
  const valueLabel =
    latest?.tstHours != null ? formatTstHoursLabel(latest.tstHours).toUpperCase() : '—'

  return { valueLabel, bars }
}

function fallbackData(firstName: string, avatarSrc: string | null): HomeScreenData {
  return {
    ...homeScreenRepos,
    firstName: firstName || 'Champion',
    avatarSrc,
    avatarInitials: firstName.trim().slice(0, 2).toUpperCase() || '?',
    subtitle: getHomeGreetingSubtitle(new Date()),
    weight: homeWeightEmpty,
    sleep: homeSleepEmpty,
  }
}

export function HomeScreenContainer({
  onStartTraining,
  onOpenTraining,
  onOpenHistory,
  onEdit,
  onOpenProfile,
  onOpenSleepTab,
  sleepCard,
}: {
  onStartTraining: (routineId: string) => void
  onOpenTraining: () => void
  onOpenHistory: () => void
  onEdit?: () => void
  onOpenProfile?: () => void
  onOpenSleepTab?: () => void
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
  const [sleepTick, setSleepTick] = useState(0)
  const [addBusy, setAddBusy] = useState(false)
  const [coldEntering, setColdEntering] = useState(() => {
    if (typeof document === 'undefined') return false
    return document.documentElement.dataset.coldLaunchLanding === '1'
  })

  const launchRef = useRef<LaunchRefs>({
    heroRoutineId: null,
    heroCanStart: false,
    nextRoutineId: null,
  })
  const cancelledRef = useRef(false)

  useEffect(() => {
    const onColdLanding = () => setColdEntering(true)
    window.addEventListener('ranked-gym:cold-launch-landing', onColdLanding)
    return () => window.removeEventListener('ranked-gym:cold-launch-landing', onColdLanding)
  }, [])

  useEffect(() => {
    if (!coldEntering) return
    delete document.documentElement.dataset.coldLaunchLanding
    const t = window.setTimeout(() => setColdEntering(false), 320)
    return () => window.clearTimeout(t)
  }, [coldEntering])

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

    let sleepTile = homeSleepEmpty
    try {
      sleepTile = buildSleepTile()
    } catch (err) {
      safeWarn('homeScreen', err)
      sleepTile = homeSleepEmpty
    }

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
        heroPhoto: HERO_PHOTO,
      })
      if (cancelledRef.current) return
      launchRef.current = {
        heroRoutineId: built.heroRoutineId,
        heroCanStart: built.heroCanStart,
        nextRoutineId: built.nextRoutineId,
      }
      setData({
        ...built.data,
        sleep: sleepTile,
        weight: homeWeightEmpty,
      })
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
    const sync = () => setSleepTick((n) => n + 1)
    window.addEventListener(SLEEP_CHANGED_EVENT, sync)
    return () => {
      window.removeEventListener(SLEEP_CHANGED_EVENT, sync)
    }
  }, [])

  useEffect(() => {
    cancelledRef.current = false
    void readAll()
    return () => {
      cancelledRef.current = true
    }
  }, [readAll, trainingTick, waterTick, sleepTick])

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
    setSleepTick((n) => n + 1)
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
        onOpenProfile={onOpenProfile}
        onOpenSleep={onOpenSleepTab ?? onOpenTraining}
        onOpenWeight={onOpenProfile}
        onEditShortcuts={onEdit}
        onAddShortcut={onEdit}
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
