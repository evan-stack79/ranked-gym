import { useEffect, useState, type ReactNode } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { RestTimerProvider } from './context/RestTimerContext'
import { AuthBottomSheet } from './components/auth/AuthBottomSheet'
import { AuthV2Flow } from './components/auth/AuthV2Flow'
import { hasPendingPostSignup } from './components/auth/authV2Session'
import { LEGAL_PRIVACY_PATH, LEGAL_TERMS_PATH } from './components/legal/legalRoutes'
import { AppLayout } from './components/layout/AppLayout'
import { AppBootScreen } from './components/ui/AppBootScreen'
import { BootIssueScreen, RecoverableRetryBar } from './components/ui/BootIssueScreen'
import { OfflineBanner } from './components/ui/OfflineBanner'
import { SupabaseConfigBanner } from './components/ui/SupabaseConfigBanner'
import { useOnlineStatus } from './hooks/useOnlineStatus'
import { usePwaLifecycle } from './hooks/usePwaUpdate'
import { GlobalOnboardingScreen } from './components/onboarding/GlobalOnboardingScreen'
import { SportsOnboardingScreen } from './components/onboarding/SportsOnboardingScreen'
import { HomeView } from './components/home/HomeView'
import { SleepView } from './components/home/SleepView'
import { TrainScreenContainer } from './components/training/TrainScreenContainer'
import { NutritionView } from './components/nutrition/NutritionView'
import { ProfileView } from './components/profile/ProfileView'
import { hasCompletedNutritionOnboarding } from './services/nutritionStorage'
import type { TabId } from './types'
import { safeWarn } from './utils/safeLog'
import { getTrainingState } from './services/trainingStorage'
import { endSessionLiveActivity } from './services/restTimerLiveActivity'
import { isSportsOnboardingEnabled } from './backend/trainingFeatureFlags'
import { OPEN_BETA_FEEDBACK_EVENT } from './services/betaFeedbackNav'
import { canOpenBetaFeedback } from './services/betaFeedbackAccess'

type AppPhase = 'loading' | 'onboarding' | 'sports' | 'main'

function resolveLaunchPhase(): AppPhase {
  try {
    return hasCompletedNutritionOnboarding() ? 'main' : 'onboarding'
  } catch (error) {
    safeWarn('[app] resolveLaunchPhase failed, defaulting to onboarding', error)
    return 'onboarding'
  }
}

function renderActiveView(
  tab: TabId,
  onStartTraining: (routineId: string) => void,
  onOpenTraining: () => void,
  onOpenNutrition: () => void,
  onOpenHistory: () => void,
  launchRoutineId: string | null,
  resumeActiveWorkout: boolean,
  onLaunchConsumed: () => void,
  onAfterSession: () => void,
  openActivitySheet: boolean,
  openHistory: boolean,
  handleTabChange: (tab: TabId) => void,
) {
  switch (tab) {
    case 'home':
      return (
        <HomeView
          onStartTraining={onStartTraining}
          onOpenTraining={onOpenTraining}
          onOpenNutrition={onOpenNutrition}
          onOpenHistory={onOpenHistory}
          onOpenProfile={() => handleTabChange('profile')}
          onOpenSleepTab={() => handleTabChange('sleep')}
        />
      )
    case 'training':
      return (
        <TrainScreenContainer
          launchRoutineId={launchRoutineId}
          resumeActiveWorkout={resumeActiveWorkout}
          onLaunchConsumed={onLaunchConsumed}
          onGoToLobby={onAfterSession}
          openActivitySheet={openActivitySheet}
          openHistory={openHistory}
        />
      )
    case 'nutrition':
      return <NutritionView />
    case 'sleep':
      return <SleepView />
    case 'profile':
      return <ProfileView />
  }
}

/** Shell minimal (boot / gate). `showBrandHeader` défaut = comportement historique. */
function SessionChrome({
  showBrandHeader = true,
  children,
}: {
  showBrandHeader?: boolean
  children: ReactNode
}) {
  return (
    <div className="relative flex h-[100dvh] min-h-0 flex-col mesh-bg font-sans">
      <main className="relative z-10 mx-auto min-h-0 w-full max-w-lg flex-1 overflow-y-auto">
        {showBrandHeader ? (
          <header
            data-app-brand-header="1"
            style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
          >
            <div className="relative">
              <div
                aria-hidden="true"
                data-brand-header-bg="1"
                data-brand-header-bg-mode="transparent"
                className="pointer-events-none absolute inset-0 -z-10 bg-transparent"
              />
              <div className="mx-auto flex max-w-lg items-center justify-center px-4 py-3">
                <span className="text-[17px] font-semibold tracking-tight text-white">
                  Ranked <span className="text-[#FF0702]">Gym</span>
                </span>
              </div>
            </div>
          </header>
        ) : null}
        <div
          className="px-5 py-8"
          style={
            showBrandHeader
              ? undefined
              : {
                  paddingTop: 'max(2rem, calc(env(safe-area-inset-top, 0px) + 1rem))',
                }
          }
        >
          {children}
        </div>
      </main>
    </div>
  )
}

export function AppShell() {
  const [phase, setPhase] = useState<AppPhase>('loading')
  const [activeTab, setActiveTab] = useState<TabId>('home')
  const [launchRoutineId, setLaunchRoutineId] = useState<string | null>(null)
  const [resumeActiveWorkout, setResumeActiveWorkout] = useState(false)
  const [openActivitySheet, setOpenActivitySheet] = useState(false)
  const [openHistory, setOpenHistory] = useState(false)
  const [hasActiveWorkout, setHasActiveWorkout] = useState(() => Boolean(getTrainingState().activeWorkoutDraft))
  const { openAuth, isAuthenticated, isLoading, bootIssue, retryHydrate } = useAuth()
  const [postSignupGate, setPostSignupGate] = useState(() => hasPendingPostSignup())
  const online = useOnlineStatus()
  usePwaLifecycle()

  useEffect(() => {
    if (isAuthenticated && hasPendingPostSignup()) {
      setPostSignupGate(true)
    }
  }, [isAuthenticated])

  const openLegal = (path: typeof LEGAL_TERMS_PATH | typeof LEGAL_PRIVACY_PATH) => {
    window.location.assign(path)
  }

  useEffect(() => {
    if (isLoading) {
      setPhase('loading')
      return
    }

    if (!isAuthenticated) {
      setPhase('loading')
      return
    }

    setPhase(resolveLaunchPhase())
  }, [isLoading, isAuthenticated])

  useEffect(() => {
    const syncOnboardingPhase = () => {
      try {
        if (hasCompletedNutritionOnboarding()) {
          setPhase((current) => (current === 'onboarding' ? 'main' : current))
        }
      } catch (error) {
        safeWarn('[app] syncOnboardingPhase failed', error)
        setPhase('onboarding')
      }
    }

    window.addEventListener('ranked-gym:profile-changed', syncOnboardingPhase)
    window.addEventListener('ranked-gym:backup-restored', syncOnboardingPhase)
    return () => {
      window.removeEventListener('ranked-gym:profile-changed', syncOnboardingPhase)
      window.removeEventListener('ranked-gym:backup-restored', syncOnboardingPhase)
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) {
      setActiveTab('home')
      setLaunchRoutineId(null)
      setResumeActiveWorkout(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    const onOpenFeedback = () => {
      if (!canOpenBetaFeedback()) return
      if (!isAuthenticated) {
        openAuth()
        return
      }
      setActiveTab('profile')
    }
    window.addEventListener(OPEN_BETA_FEEDBACK_EVENT, onOpenFeedback)
    return () => window.removeEventListener(OPEN_BETA_FEEDBACK_EVENT, onOpenFeedback)
  }, [isAuthenticated, openAuth])

  useEffect(() => {
    const syncActiveWorkout = () => {
      const hasDraft = Boolean(getTrainingState().activeWorkoutDraft)
      setHasActiveWorkout(hasDraft)
      if (!hasDraft) {
        void endSessionLiveActivity(true)
      }
    }
    window.addEventListener('ranked-gym:training-changed', syncActiveWorkout)
    window.addEventListener('focus', syncActiveWorkout)
    return () => {
      window.removeEventListener('ranked-gym:training-changed', syncActiveWorkout)
      window.removeEventListener('focus', syncActiveWorkout)
    }
  }, [])

  const handleTabChange = (tab: TabId) => {
    if (!isAuthenticated) {
      openAuth()
      return
    }
    setActiveTab(tab)
  }

  const handleStartTraining = (routineId: string) => {
    if (!isAuthenticated) {
      openAuth()
      return
    }
    setLaunchRoutineId(routineId)
    setResumeActiveWorkout(false)
    setActiveTab('training')
  }

  const handleOpenTraining = () => {
    if (!isAuthenticated) {
      openAuth()
      return
    }
    setLaunchRoutineId(null)
    setResumeActiveWorkout(false)
    setOpenHistory(false)
    setActiveTab('training')
  }

  const handleOpenHistory = () => {
    if (!isAuthenticated) {
      openAuth()
      return
    }
    setLaunchRoutineId(null)
    setResumeActiveWorkout(false)
    setOpenActivitySheet(false)
    setOpenHistory(true)
    setActiveTab('training')
  }

  const handleStartFromNav = () => {
    if (!isAuthenticated) {
      openAuth()
      return
    }
    const activeDraft = getTrainingState().activeWorkoutDraft
    if (activeDraft) {
      setLaunchRoutineId(activeDraft.routineId)
      setResumeActiveWorkout(true)
      setOpenActivitySheet(false)
      setActiveTab('training')
      return
    }
    setLaunchRoutineId(null)
    setResumeActiveWorkout(false)
    setOpenActivitySheet(true)
    setActiveTab('training')
  }

  const handleOpenNutrition = () => {
    if (!isAuthenticated) {
      openAuth()
      return
    }
    setActiveTab('nutrition')
  }

  const handleLaunchConsumed = () => {
    setLaunchRoutineId(null)
    setResumeActiveWorkout(false)
    setOpenActivitySheet(false)
    setOpenHistory(false)
  }

  const handleOnboardingComplete = () => {
    if (
      isSportsOnboardingEnabled() &&
      getTrainingState().sportsOnboardingComplete !== true
    ) {
      setPhase('sports')
      return
    }
    setPhase('main')
    setActiveTab('home')
  }

  const handleSportsComplete = () => {
    setPhase('main')
    setActiveTab('home')
  }

  if (isLoading) {
    return (
      <>
        <SupabaseConfigBanner />
        {!online ? <OfflineBanner /> : null}
        <SessionChrome showBrandHeader={false}>
          <AppBootScreen />
        </SessionChrome>
        <AuthBottomSheet />
      </>
    )
  }

  if (!isAuthenticated) {
    return (
      <>
        <SupabaseConfigBanner />
        {!online ? <OfflineBanner /> : null}
        <AuthV2Flow onOpenLegal={openLegal} />
        <AuthBottomSheet />
      </>
    )
  }

  if (postSignupGate && hasPendingPostSignup()) {
    return (
      <>
        <SupabaseConfigBanner />
        {!online ? <OfflineBanner /> : null}
        <AuthV2Flow
          postSignup
          onOpenLegal={openLegal}
          onPostSignupComplete={() => setPostSignupGate(false)}
        />
        <AuthBottomSheet />
      </>
    )
  }

  if (bootIssue === 'blocking') {
    return (
      <>
        <SupabaseConfigBanner />
        {!online ? <OfflineBanner /> : null}
        <SessionChrome showBrandHeader={false}>
          <BootIssueScreen kind="blocking" onRetry={() => void retryHydrate()} />
        </SessionChrome>
        <AuthBottomSheet />
      </>
    )
  }

  if (phase === 'onboarding') {
    return (
      <>
        <SupabaseConfigBanner />
        {!online ? <OfflineBanner /> : null}
        <GlobalOnboardingScreen onComplete={handleOnboardingComplete} />
        <AuthBottomSheet />
      </>
    )
  }

  if (phase === 'sports') {
    return (
      <>
        <SupabaseConfigBanner />
        {!online ? <OfflineBanner /> : null}
        <SportsOnboardingScreen onComplete={handleSportsComplete} />
        <AuthBottomSheet />
      </>
    )
  }

  return (
    <>
      <SupabaseConfigBanner />
      {!online ? <OfflineBanner /> : null}
      <AppLayout
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onStartTraining={handleStartFromNav}
        hasActiveWorkout={hasActiveWorkout}
      >
        {bootIssue === 'recoverable' ? (
          <RecoverableRetryBar onRetry={() => void retryHydrate()} />
        ) : null}
        {renderActiveView(
          activeTab,
          handleStartTraining,
          handleOpenTraining,
          handleOpenNutrition,
          handleOpenHistory,
          launchRoutineId,
          resumeActiveWorkout,
          handleLaunchConsumed,
          () => setActiveTab('home'),
          openActivitySheet,
          openHistory,
          handleTabChange,
        )}
      </AppLayout>
      <AuthBottomSheet />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <RestTimerProvider>
        <AppShell />
      </RestTimerProvider>
    </AuthProvider>
  )
}
