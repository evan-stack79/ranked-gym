import { useEffect, useRef, useState, type ReactNode } from 'react'
import { isAccueilGalleryEnabled } from '../../backend/accueilGalleryFeatureFlag'
import { useAuth } from '../../context/AuthContext'
import { BrandMark } from '../brand/BrandMark'
import { BottomNav } from './BottomNav'
import { NavDebugBadge } from './NavDebugBadge'
import { PlayMenu } from './PlayMenu'
import { StreakCelebrationHost } from '../streak/StreakCelebrationHost'
import { RankUpCelebrationHost } from '../ranked/RankUpCelebrationHost'
import { SleepMorningHost } from '../home/SleepMorningHost'
import { RestTimerOverlay, REST_BAR_CONTENT_PAD } from '../training/RestTimerOverlay'
import { useRestTimerContext, type RestPresetSec } from '../../context/RestTimerContext'
import type { TabId } from '../../types'
import { useAdaptiveBottomNav } from '../../hooks/useAdaptiveBottomNav'
import { shouldShowBrandHeader } from './shouldShowBrandHeader'

interface AppLayoutProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  onStartTraining?: () => void
  hasActiveWorkout?: boolean
  hideBottomNav?: boolean
  children: ReactNode
}

export function AppLayout({
  activeTab,
  onTabChange,
  onStartTraining = () => onTabChange('training'),
  hasActiveWorkout = false,
  hideBottomNav = false,
  children,
}: AppLayoutProps) {
  const shellRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const { streakCelebration } = useAuth()
  const {
    state,
    isBarVisible,
    readyBarEnabled,
    chromeHidden,
    contentFullBleed,
    start,
    pause,
    resume,
    skip,
    dismiss,
  } = useRestTimerContext()
  const [playMenuOpen, setPlayMenuOpen] = useState(false)

  const streakCelebrationActive = Boolean(streakCelebration)
  const showHeader = shouldShowBrandHeader(activeTab, chromeHidden, contentFullBleed)
  const { mode: bottomNavMode, keyboardOpen, expand } = useAdaptiveBottomNav({ mainRef, resetKey: activeTab })
  const showBottomNav = !chromeHidden && !hideBottomNav && !keyboardOpen
  const bottomNavObscured = streakCelebrationActive
  const showReadyBar = !chromeHidden && activeTab === 'training' && readyBarEnabled
  const floatingPillNav = isAccueilGalleryEnabled()
  const sleepTab = activeTab === 'sleep'
  /** Train hub (TrainScreenUI) + Mon créneau full-bleed + immersive chrome. */
  const edgeToEdge = chromeHidden || contentFullBleed || activeTab === 'training' || activeTab === 'home'

  useEffect(() => {
    if (floatingPillNav) {
      document.documentElement.dataset.bottomNavPreview = 'floating-pill'
    } else {
      delete document.documentElement.dataset.bottomNavPreview
    }
    return () => {
      delete document.documentElement.dataset.bottomNavPreview
    }
  }, [floatingPillNav])

  /**
   * Accueil (HomeScreenContainer) ne clearait pas `data-cold-launch-landing`.
   * Tant que l’attribut reste, l’animation fill sur [data-bottom-nav-host]
   * piège le stacking de la nav fixed (pilule invisible / non cliquable sur iOS).
   */
  useEffect(() => {
    const clearColdLandingNavLock = () => {
      delete document.documentElement.dataset.coldLaunchLanding
    }

    if (
      document.documentElement.dataset.coldLaunchLanding === '1' &&
      document.documentElement.dataset.coldLaunchPlayed === '1'
    ) {
      clearColdLandingNavLock()
    }

    let clearTimer: number | undefined
    const onColdLanding = () => {
      window.clearTimeout(clearTimer)
      // delay 120ms + duration 220ms — puis retirer le sélecteur CSS.
      clearTimer = window.setTimeout(clearColdLandingNavLock, 360)
    }
    window.addEventListener('ranked-gym:cold-launch-landing', onColdLanding)
    return () => {
      window.clearTimeout(clearTimer)
      window.removeEventListener('ranked-gym:cold-launch-landing', onColdLanding)
    }
  }, [])

  useEffect(() => {
    if (!showBottomNav || bottomNavObscured) setPlayMenuOpen(false)
  }, [showBottomNav, bottomNavObscured])

  const handleTabChange = (tab: TabId) => {
    setPlayMenuOpen(false)
    onTabChange(tab)
  }

  const handleStartTraining = () => {
    setPlayMenuOpen(false)
    onStartTraining()
  }

  return (
    <div
      ref={shellRef}
      className="relative flex h-[100dvh] min-h-0 w-full max-w-none flex-col overflow-hidden mesh-bg font-sans"
      data-app-shell="1"
      data-app-shell-width="full"
      data-streak-celebration-active={streakCelebrationActive ? '' : undefined}
      inert={streakCelebrationActive ? true : undefined}
    >
      {/*
        Barre marque HORS du conteneur de scroll (`main`) : elle reste visible
        pendant le scroll sans dépendre de `position: sticky` (souvent cassé
        sur iOS PWA quand un ancêtre scroll/overflow est en jeu).
      */}
      {showHeader ? (
        <header
          className="sticky top-0 z-30 shrink-0"
          data-app-brand-header="1"
          aria-hidden={streakCelebrationActive ? true : undefined}
          /* Safe-area seule — pas de padding fixe empilé par-dessus (Dynamic Island). */
          style={{
            paddingTop: 'var(--app-safe-area-top, env(safe-area-inset-top, 0px))',
          }}
        >
          {/*
            Fond vraiment transparent — logo seul, safe-area top.
            Jamais backdrop-filter / opacity / filter sur un ancêtre du logo/texte.
          */}
          <div className="relative">
            <div
              aria-hidden="true"
              data-brand-header-bg="1"
              data-brand-header-bg-mode="transparent"
              className="pointer-events-none absolute inset-0 -z-10 bg-transparent"
            />
            <div className="mx-auto flex max-w-lg items-center justify-center px-4 pb-2 pt-0">
              <div data-cold-launch-target="compact">
                <BrandMark variant="compact" />
              </div>
            </div>
          </div>
        </header>
      ) : null}

      {/*
        Accueil edit chrome (OK / + Ajouter) portals here — outside
        [data-app-scroll-main], same pin strategy as the brand header.
        Host stays zero-height in the flex column; the portaled bar is fixed
        so entering/leaving edit does not resize `main`.
      */}
      <div data-app-top-pin-host="1" className="relative z-40 shrink-0" />

      <main
        ref={mainRef}
        className={`relative z-10 min-h-0 w-full flex-1 overflow-x-clip overflow-y-auto overscroll-y-none [-webkit-overflow-scrolling:touch] ${
          edgeToEdge ? 'max-w-none' : ''
        }`}
        style={
          edgeToEdge
            ? { paddingBottom: 0 }
            : {
                paddingBottom:
                  bottomNavObscured
                    ? '1.5rem'
                    : isBarVisible
                      ? `calc(var(--app-bottom-nav) + ${REST_BAR_CONTENT_PAD} + var(--app-safe-area-bottom, env(safe-area-inset-bottom, 0px)) + 1.75rem)`
                      : 'calc(var(--app-bottom-nav) + var(--app-safe-area-bottom, env(safe-area-inset-bottom, 0px)) + 1.75rem)',
              }
        }
        aria-hidden={streakCelebrationActive ? true : undefined}
        data-app-scroll-main="1"
        data-app-full-bleed={contentFullBleed ? '1' : undefined}
      >
        <div
          className={
            edgeToEdge
              ? 'relative h-full min-h-full w-full max-w-none px-0 py-0'
              : sleepTab
                ? 'mx-auto w-full max-w-lg px-5'
                : 'mx-auto w-full max-w-lg px-5 py-8'
          }
          style={
            edgeToEdge || showHeader
              ? undefined
              : sleepTab
                ? {
                    /* Sommeil : même safe-area que les autres onglets, sans py-8 empilé. */
                    paddingTop:
                      'max(0.75rem, calc(var(--app-safe-area-top, env(safe-area-inset-top, 0px)) + 0.35rem))',
                  }
                : {
                    /* Pas de barre marque : le contenu gère l’encoche iOS (safe-area). */
                    paddingTop: 'max(2rem, calc(env(safe-area-inset-top, 0px) + 1rem))',
                  }
          }
          data-app-content-pad={
            contentFullBleed
              ? 'full-bleed'
              : sleepTab
                ? 'sleep'
                : showHeader
                  ? 'brand'
                  : 'default'
          }
        >
          {children}
        </div>
      </main>

      {!chromeHidden ? (
        <>
          <RestTimerOverlay
            showReadyBar={showReadyBar}
            state={state}
            onPreset={(sec: RestPresetSec) => {
              const target = state.target ?? {
                exerciseId: 'quick-rest',
                setIndex: 0,
                exerciseName: 'Repos libre',
                setLabel: `${sec}s`,
              }
              start(sec, {
                ...target,
                setLabel: target.exerciseId === 'quick-rest' ? `${sec}s` : target.setLabel,
              })
            }}
            onSkip={skip}
            onDismiss={dismiss}
            onPause={pause}
            onResume={resume}
          />
          {showBottomNav ? (
            <div
              data-bottom-nav-host
              className={bottomNavObscured ? 'pointer-events-none invisible' : undefined}
              inert={bottomNavObscured ? true : undefined}
              aria-hidden={bottomNavObscured ? true : undefined}
            >
              <PlayMenu
                open={playMenuOpen}
                hasActiveWorkout={hasActiveWorkout}
                onClose={() => setPlayMenuOpen(false)}
                onStartTraining={handleStartTraining}
                onTabChange={handleTabChange}
              />
              <BottomNav
                activeTab={activeTab}
                onTabChange={handleTabChange}
                onStartTraining={handleStartTraining}
                hasActiveWorkout={hasActiveWorkout}
                compact={bottomNavMode === 'compact'}
                onExpand={expand}
                playMenuOpen={playMenuOpen}
                onTogglePlayMenu={() => setPlayMenuOpen((open) => !open)}
              />
            </div>
          ) : null}
        </>
      ) : null}
      <NavDebugBadge
        activeTab={activeTab}
        showBottomNav={showBottomNav}
        chromeHidden={chromeHidden}
        hideBottomNav={hideBottomNav}
        keyboardOpen={keyboardOpen}
        streakCelebrationActive={streakCelebrationActive}
        bottomNavObscured={bottomNavObscured}
        edgeToEdge={edgeToEdge}
      />
      <StreakCelebrationHost shellRef={shellRef} />
      <RankUpCelebrationHost />
      <SleepMorningHost />
    </div>
  )
}
