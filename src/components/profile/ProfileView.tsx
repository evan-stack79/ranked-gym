import { useCallback, useEffect, useState } from 'react'
import { SettingsScreen } from '../settings/SettingsScreen'
import { PersonalInformationScreen } from '../settings/PersonalInformationScreen'
import { SecurityScreen } from '../settings/SecurityScreen'
import { CameraHeartRateScreen } from '../settings/CameraHeartRateScreen'
import { NeedToTalkScreen } from '../settings/NeedToTalkScreen'
import { BetaFeedbackScreen } from '../settings/BetaFeedbackScreen'
import { EnergyRecoveryInfo } from '../settings/EnergyRecoveryInfo'
import {
  HealthSituationsForm,
  healthSituationsFromProfile,
  serverLocksFromProfile,
  type ClearableSafetyField,
  type HealthSituationsValue,
  type ServerHealthLocks,
} from '../settings/HealthSituationsForm'
import { FullProfileScreen } from './FullProfileScreen'
import { RankedScreens } from '../ranked/RankedScreens'
import { BoutiquePartenairesScreen } from '../rewards/BoutiquePartenairesScreen'
import { ProScreenContainer } from '../pro/ProScreenContainer'
import { EngagementSixPercentPage } from '../pro/EngagementSixPercentPage'
import { useAuth } from '../../context/AuthContext'
import {
  getCalorieProfile,
  saveCalorieProfile,
} from '../../services/nutritionStorage'
import { clearNutritionSafetyFlag } from '../../services/convexNutritionService'
import {
  AGE_CONTACT_US_EVENT,
  isAgeContactUsNeeded,
} from '../../services/ageContactNotice'
import { AGE_CONTACT_US_MESSAGE, M_INFO_1 } from '../../content/safetyCopy'
import { ContactUsBlock } from '../common/ContactUsBlock'
import {
  disciplineFromLabel,
  getDiscipline,
  getStoredDisciplineId,
  type AppDisciplineId,
} from '../../data/disciplines'
import { resolveGhostModeEnabled } from '../../services/ghostModeStorage'
import {
  ProfileNavigationProvider,
  useProfileNavigation,
} from '../../navigation/profileNavigation'
import {
  OPEN_BETA_FEEDBACK_EVENT,
  consumeBetaFeedbackPendingOpen,
  setBetaFeedbackPrefillPage,
  type OpenBetaFeedbackDetail,
} from '../../services/betaFeedbackNav'
import { canOpenBetaFeedback } from '../../services/betaFeedbackAccess'
import { confirmSignOutClearingAvisQueue } from '../../services/avisBetaLogoutWarn'

function ProfileViewContent() {
  const {
    user,
    profile,
    signOut,
    isAuthenticated,
    requireAuth,
    refreshProfile,
    patchProfile,
    updateDiscipline,
    updateGhostMode,
  } = useAuth()
  const { route, navigate, goBack } = useProfileNavigation()
  const [ghostSaving, setGhostSaving] = useState(false)
  const [disciplineId, setDisciplineId] = useState<AppDisciplineId>(() =>
    disciplineFromLabel(profile?.discipline) || getStoredDisciplineId(),
  )
  const [healthValue, setHealthValue] = useState<HealthSituationsValue>(() =>
    healthSituationsFromProfile(getCalorieProfile()),
  )
  const [serverHealthLocks, setServerHealthLocks] = useState<ServerHealthLocks>(() =>
    serverLocksFromProfile(getCalorieProfile()),
  )
  const [healthMessage, setHealthMessage] = useState<string | null>(null)
  const [showAgeContact, setShowAgeContact] = useState(() => isAgeContactUsNeeded())

  useEffect(() => {
    const refresh = () => setShowAgeContact(isAgeContactUsNeeded())
    window.addEventListener(AGE_CONTACT_US_EVENT, refresh)
    return () => window.removeEventListener(AGE_CONTACT_US_EVENT, refresh)
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      void refreshProfile()
    }
  }, [isAuthenticated, refreshProfile])

  useEffect(() => {
    const openFeedback = (page?: string) => {
      if (!canOpenBetaFeedback()) return
      if (page) setBetaFeedbackPrefillPage(page)
      if (!isAuthenticated) {
        requireAuth(() => navigate('giveFeedback'))
        return
      }
      navigate('giveFeedback')
    }

    if (consumeBetaFeedbackPendingOpen()) {
      openFeedback()
    }

    const onOpenFeedback = (event: Event) => {
      const detail = (event as CustomEvent<OpenBetaFeedbackDetail>).detail
      openFeedback(detail?.page?.trim())
    }
    window.addEventListener(OPEN_BETA_FEEDBACK_EVENT, onOpenFeedback)
    return () => window.removeEventListener(OPEN_BETA_FEEDBACK_EVENT, onOpenFeedback)
  }, [isAuthenticated, navigate, requireAuth])

  useEffect(() => {
    if (profile?.discipline) {
      setDisciplineId(disciplineFromLabel(profile.discipline))
    }
  }, [profile?.discipline])

  useEffect(() => {
    const needsAuth =
      route === 'fullProfile' || route === 'personalInfo' || route === 'security'
    if (needsAuth && (!isAuthenticated || !user)) {
      goBack()
    }
  }, [route, isAuthenticated, user, goBack])

  useEffect(() => {
    if (route === 'healthSituations') {
      const profile = getCalorieProfile()
      setHealthValue(healthSituationsFromProfile(profile))
      setServerHealthLocks(serverLocksFromProfile(profile))
      setHealthMessage(null)
    }
  }, [route])

  const handleGhostModeChange = async (enabled: boolean) => {
    setGhostSaving(true)
    try {
      await updateGhostMode(enabled)
    } finally {
      setGhostSaving(false)
    }
  }

  const handleHealthChange = useCallback((next: HealthSituationsValue) => {
    setHealthValue(next)
    const current = getCalorieProfile()
    saveCalorieProfile({
      ...current,
      ...next,
      healthAnswerUpdatedAt: Date.now(),
    })
  }, [])

  const handleClearSafetyField = useCallback(
    async (field: ClearableSafetyField): Promise<boolean> => {
      try {
        const result = await clearNutritionSafetyFlag(field)
        if (result.cleared) {
          setServerHealthLocks((prev) => ({ ...prev, [field]: false }))
        }
        return result.cleared
      } catch {
        return false
      }
    },
    [],
  )

  if (route === 'personalInfo') {
    if (!isAuthenticated || !user) return null
    return (
      <PersonalInformationScreen
        onBack={goBack}
        onOpenFullProfile={() => navigate('fullProfile')}
      />
    )
  }

  if (route === 'security') {
    if (!isAuthenticated || !user) return null
    return (
      <SecurityScreen
        onBack={goBack}
        ghostModeEnabled={resolveGhostModeEnabled(profile)}
        ghostSaving={ghostSaving}
        onGhostModeChange={(enabled) => {
          void handleGhostModeChange(enabled)
        }}
        onSignOut={() => {
          if (!confirmSignOutClearingAvisQueue()) return
          void signOut()
        }}
      />
    )
  }

  if (route === 'cameraHeartRate') {
    return <CameraHeartRateScreen onBack={goBack} />
  }

  if (route === 'needToTalk') {
    return <NeedToTalkScreen onBack={goBack} />
  }

  if (route === 'giveFeedback') {
    if (!canOpenBetaFeedback()) {
      goBack()
      return null
    }
    if (!isAuthenticated || !user) {
      requireAuth(() => navigate('giveFeedback'))
      goBack()
      return null
    }
    return (
      <BetaFeedbackScreen
        onBack={goBack}
        onOpenNeedToTalk={() => navigate('needToTalk')}
        onOpenProfile={() => navigate('personalInfo')}
      />
    )
  }

  if (route === 'energyInfo') {
    return (
      <section className="ios-fade-up space-y-4 pb-8">
        <button
          type="button"
          onClick={goBack}
          className="ios-press rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-[13px] font-semibold text-[#ACB4BA]"
        >
          Retour
        </button>
        <EnergyRecoveryInfo />
      </section>
    )
  }

  if (route === 'healthSituations') {
    return (
      <section className="ios-fade-up space-y-4 pb-8">
        <button
          type="button"
          onClick={goBack}
          className="ios-press rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-[13px] font-semibold text-[#ACB4BA]"
        >
          Retour
        </button>
        <h1 className="text-[28px] font-bold tracking-tight text-white">Situations de santé</h1>
        {showAgeContact ? (
          <ContactUsBlock message={AGE_CONTACT_US_MESSAGE} testIdPrefix="age-contact" />
        ) : null}
        <HealthSituationsForm
          value={healthValue}
          onChange={handleHealthChange}
          onOpenNeedToTalk={() => navigate('needToTalk')}
          sex={getCalorieProfile().sex}
          serverLocks={serverHealthLocks}
          isAuthenticated={isAuthenticated}
          onClearSafetyField={handleClearSafetyField}
          onMessage={setHealthMessage}
        />
        {healthMessage ? (
          <p className="text-[13px] text-[#FF9F0A]" data-testid="health-safety-message">
            {healthMessage}
          </p>
        ) : null}
        {healthValue.healthAnswer === 'prefer_not' ? (
          <p className="text-[12px] text-[#ACB4BA]">{M_INFO_1}</p>
        ) : null}
      </section>
    )
  }

  if (route === 'fullProfile') {
    if (!isAuthenticated || !user) return null
    return <FullProfileScreen onBack={goBack} />
  }

  if (route === 'ranked') {
    // M3 / CA5 — barème public accessible sans auth ; actions compétitives restent gated.
    if (!isAuthenticated || !user) {
      return (
        <RankedScreens
          onBack={goBack}
          initialRoute="method"
          requireAuthForActions={() => requireAuth(() => navigate('ranked'))}
        />
      )
    }
    return <RankedScreens onBack={goBack} />
  }

  if (route === 'boutiquePartenaires') {
    // RP-F09 — boutique hors hub Ranked ; auth required (entry gated in Settings).
    if (!isAuthenticated || !user) {
      return (
        <div className="flex flex-col gap-4 pb-4 ios-fade-up">
          <SettingsScreen
            username="Invité"
            isAuthenticated={false}
            xp={0}
            currentStreak={0}
            onRequireAuth={() => requireAuth(() => navigate('boutiquePartenaires'))}
            onOpenRanked={() => navigate('ranked')}
            onOpenBoutiquePartenaires={() =>
              requireAuth(() => navigate('boutiquePartenaires'))
            }
          />
        </div>
      )
    }
    return <BoutiquePartenairesScreen onBack={goBack} />
  }

  if (route === 'proEngagement') {
    return <EngagementSixPercentPage onBack={goBack} />
  }

  if (route === 'pro') {
    if (!isAuthenticated || !user) {
      return (
        <div className="flex flex-col gap-4 pb-4 ios-fade-up">
          <SettingsScreen
            username="Invité"
            isAuthenticated={false}
            xp={0}
            currentStreak={0}
            onRequireAuth={() => requireAuth(() => navigate('pro'))}
            onOpenPro={() => requireAuth(() => navigate('pro'))}
            onOpenProEngagement={() => navigate('proEngagement')}
            onOpenRanked={() => navigate('ranked')}
            onOpenBoutiquePartenaires={() =>
              requireAuth(() => navigate('boutiquePartenaires'))
            }
          />
        </div>
      )
    }
    return <ProScreenContainer onBack={goBack} />
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="ios-fade-up">
        <SettingsScreen
          username="Invité"
          isAuthenticated={false}
          xp={0}
          level={1}
          currentStreak={0}
          ghostModeEnabled={false}
          onRequireAuth={() => requireAuth(() => undefined)}
          onViewProfile={() => requireAuth(() => navigate('personalInfo'))}
          onOpenPersonalInfo={() => requireAuth(() => navigate('personalInfo'))}
          onOpenSecurity={() => requireAuth(() => navigate('security'))}
          onOpenCameraHeartRate={() => navigate('cameraHeartRate')}
          onOpenNeedToTalk={() => navigate('needToTalk')}
          onOpenHealthSituations={() => navigate('healthSituations')}
          onOpenEnergyInfo={() => navigate('energyInfo')}
          onOpenGiveFeedback={() => requireAuth(() => navigate('giveFeedback'))}
          onOpenRanked={() => navigate('ranked')}
          onOpenBoutiquePartenaires={() =>
            requireAuth(() => navigate('boutiquePartenaires'))
          }
          onOpenPro={() => requireAuth(() => navigate('pro'))}
          onOpenProEngagement={() => navigate('proEngagement')}
        />
      </div>
    )
  }

  const username = profile?.pseudo || user.displayName
  const discipline = getDiscipline(disciplineId)

  return (
    <div className="ios-fade-up">
      <SettingsScreen
        username={username}
        avatarUrl={profile?.avatar_url}
        email={user.email}
        isAuthenticated
        profileDiscipline={profile?.discipline ?? discipline.label}
        createdAt={profile?.created_at}
        xp={profile?.xp ?? 0}
        level={profile?.level ?? 1}
        currentStreak={profile?.current_streak ?? 0}
        ghostModeEnabled={resolveGhostModeEnabled(profile)}
        ghostSaving={ghostSaving}
        onGhostModeChange={(enabled) => {
          void handleGhostModeChange(enabled)
        }}
        userId={user.id}
        onViewProfile={() => navigate('personalInfo')}
        onOpenPersonalInfo={() => navigate('personalInfo')}
        onOpenSecurity={() => navigate('security')}
        onOpenCameraHeartRate={() => navigate('cameraHeartRate')}
        onOpenNeedToTalk={() => navigate('needToTalk')}
        onOpenHealthSituations={() => navigate('healthSituations')}
        onOpenEnergyInfo={() => navigate('energyInfo')}
        onOpenGiveFeedback={() => navigate('giveFeedback')}
        onOpenRanked={() => navigate('ranked')}
        onOpenBoutiquePartenaires={() => navigate('boutiquePartenaires')}
        onOpenPro={() => navigate('pro')}
        onOpenProEngagement={() => navigate('proEngagement')}
        onRequireAuth={() => requireAuth(() => undefined)}
        onDisciplineChange={(label) => {
          setDisciplineId(disciplineFromLabel(label))
          void updateDiscipline(label)
        }}
        onAvatarUpdated={(url) => {
          patchProfile({ avatar_url: url })
          void refreshProfile()
        }}
        onSignOut={() => {
          if (!confirmSignOutClearingAvisQueue()) return
          void signOut()
        }}
        showSignOut
      />
    </div>
  )
}

export function ProfileView() {
  return (
    <ProfileNavigationProvider>
      <ProfileViewContent />
    </ProfileNavigationProvider>
  )
}
