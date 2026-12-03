import { Dumbbell, Home, Moon, Play, Salad, User, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { isAccueilGalleryEnabled } from '../../backend/accueilGalleryFeatureFlag'
import type { TabId } from '../../types'

interface BottomNavProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  onStartTraining?: () => void
  hasActiveWorkout?: boolean
  compact?: boolean
  onExpand?: () => void
  /** Override preview flag — tests / capture harness. */
  floatingPill?: boolean
  /** Play menu (4 tuiles) ouvert — centre affiche ×. */
  playMenuOpen?: boolean
  /** Remplace l’aller direct Train : ouvre / ferme le menu. */
  onTogglePlayMenu?: () => void
}

const tabs: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'training', label: 'Sport', icon: Dumbbell },
  { id: 'nutrition', label: 'Repas', icon: Salad },
  { id: 'sleep', label: 'Sommeil', icon: Moon },
  { id: 'profile', label: 'Profil', icon: User },
]

/** Soft active bubble diameter — keep in sync with `.bottom-nav-pill__bubble` width. */
const PILL_BUBBLE_SIZE_PX = 36

export function BottomNav({
  activeTab,
  onTabChange,
  onStartTraining = () => onTabChange('training'),
  hasActiveWorkout = false,
  compact = false,
  onExpand,
  floatingPill,
  playMenuOpen = false,
  onTogglePlayMenu,
}: BottomNavProps) {
  const usePill = floatingPill ?? isAccueilGalleryEnabled()
  const togglePlayMenu = onTogglePlayMenu ?? onStartTraining

  if (usePill) {
    return (
      <FloatingPillBottomNav
        activeTab={activeTab}
        onTabChange={onTabChange}
        onTogglePlayMenu={togglePlayMenu}
        hasActiveWorkout={hasActiveWorkout}
        playMenuOpen={playMenuOpen}
      />
    )
  }

  const labelClass = `text-[10px] leading-tight transition-opacity duration-180 motion-reduce:transition-none ${compact ? 'invisible absolute opacity-0' : 'opacity-100'}`
  const centerLabel = playMenuOpen ? 'Fermer' : hasActiveWorkout ? 'Reprendre' : 'Lancer'
  const safeBottomPad =
    'var(--app-safe-area-bottom, env(safe-area-inset-bottom, 0px))'
  /** Hors du stacking context de la barre → au-dessus du voile PlayMenu (z-60). */
  const centralAction = (
    <button
      type="button"
      onClick={togglePlayMenu}
      className="ios-press flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1.5 text-[#ACB4BA] transition-colors duration-150"
      aria-label={centerLabel}
      aria-expanded={playMenuOpen}
      data-nav-center={playMenuOpen ? 'close' : hasActiveWorkout ? 'resume' : 'new'}
    >
      <span className={`flex items-center justify-center rounded-full border-4 border-[#171719] bg-[#FF0702] text-white transition-[height,width] duration-180 motion-reduce:transition-none ${compact ? 'h-12 w-12 -mt-1' : 'h-14 w-14 -mt-5'}`}>
        {playMenuOpen ? (
          <X className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <Play className="ml-0.5 h-5 w-5 fill-current" strokeWidth={2.25} aria-hidden="true" />
        )}
      </span>
      <span className={labelClass}>{centerLabel}</span>
    </button>
  )

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#38383D] bg-[#171719] px-1 pt-1.5 transition-[padding] duration-180 ease-out motion-reduce:transition-none"
        aria-label="Navigation principale"
        data-bottom-nav-mode={compact ? 'compact' : 'expanded'}
        data-bottom-nav-variant="dock"
        data-bottom-nav-edge="flush"
        data-play-menu-open={playMenuOpen ? 'true' : undefined}
        style={{
          /* Touche le bas de l’écran — un seul safe-area en padding interne (pas de bande noire). */
          paddingBottom: safeBottomPad,
          ...(playMenuOpen ? { pointerEvents: 'none' as const } : {}),
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) onExpand?.()
        }}
        onFocusCapture={onExpand}
      >
        <div className="flex items-end justify-between gap-0">
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id
            const item = (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (playMenuOpen) return
                  onTabChange(id)
                }}
                className={`ios-press flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1.5 transition-colors duration-150 ${isActive ? 'text-[#FF0702]' : 'text-[#ACB4BA]'}`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={label}
                data-nav-tab={id}
                tabIndex={playMenuOpen ? -1 : undefined}
              >
                <Icon className="h-[20px] w-[20px]" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
                <span className={labelClass}>{label}</span>
              </button>
            )
            return id === 'nutrition' ? (
              <div key="nutrition-group" className="contents">
                <div
                  className="min-h-11 min-w-0 flex-1"
                  aria-hidden="true"
                  data-nav-center-slot
                />
                {item}
              </div>
            ) : item
          })}
        </div>
      </nav>
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] px-1 pt-1.5"
        style={{ paddingBottom: safeBottomPad }}
        data-bottom-nav-center-layer
      >
        <div className="flex items-end justify-between gap-0">
          <div className="min-h-11 min-w-0 flex-1" aria-hidden="true" />
          <div className="min-h-11 min-w-0 flex-1" aria-hidden="true" />
          <div className="pointer-events-auto flex min-h-11 min-w-0 flex-1 items-end">
            {centralAction}
          </div>
          <div className="min-h-11 min-w-0 flex-1" aria-hidden="true" />
          <div className="min-h-11 min-w-0 flex-1" aria-hidden="true" />
          <div className="min-h-11 min-w-0 flex-1" aria-hidden="true" />
        </div>
      </div>
    </>
  )
}

/** Floating frosted pill — icons only, centered above home indicator. */
function FloatingPillBottomNav({
  activeTab,
  onTabChange,
  onTogglePlayMenu,
  hasActiveWorkout,
  playMenuOpen,
}: {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  onTogglePlayMenu: () => void
  hasActiveWorkout: boolean
  playMenuOpen: boolean
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({})
  const [bubbleX, setBubbleX] = useState(0)
  const [bubbleReady, setBubbleReady] = useState(false)

  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current
      const tab = tabRefs.current[activeTab]
      if (!track || !tab) return
      const trackRect = track.getBoundingClientRect()
      const tabRect = tab.getBoundingClientRect()
      const x = tabRect.left - trackRect.left + (tabRect.width - PILL_BUBBLE_SIZE_PX) / 2
      setBubbleX(x)
      setBubbleReady(true)
    }

    measure()
    const track = trackRef.current
    if (!track || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }

    const ro = new ResizeObserver(measure)
    ro.observe(track)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [activeTab])

  const centerLabel = playMenuOpen ? 'Fermer' : hasActiveWorkout ? 'Reprendre' : 'Lancer'
  const safeBottomPad =
    'var(--app-safe-area-bottom, env(safe-area-inset-bottom, 0px))'
  /**
   * Bouton central hors de `.bottom-nav-pill` (isolation + backdrop-filter =
   * stacking context) pour rester net au-dessus du voile PlayMenu (z-60).
   */
  const centralAction = (
    <button
      type="button"
      onClick={onTogglePlayMenu}
      className="ios-press bottom-nav-pill__center flex h-11 min-h-11 min-w-11 flex-1 items-center justify-center rounded-full px-0.5"
      aria-label={centerLabel}
      aria-expanded={playMenuOpen}
      data-nav-center={playMenuOpen ? 'close' : hasActiveWorkout ? 'resume' : 'new'}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FF0702] text-white shadow-[0_6px_18px_rgb(255_7_2_/_0.45)] ring-4 ring-[#000000]/55">
        {playMenuOpen ? (
          <X className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <Play className="ml-0.5 h-5 w-5 fill-current" strokeWidth={2.25} aria-hidden="true" />
        )}
      </span>
    </button>
  )

  return (
    <>
      <nav
        className="bottom-nav-pill fixed inset-x-0 bottom-0 z-50 rounded-none rounded-t-[28px] px-1.5 pt-1.5"
        aria-label="Navigation principale"
        data-bottom-nav-mode="pill"
        data-bottom-nav-variant="floating-pill"
        data-bottom-nav-edge="flush"
        data-play-menu-open={playMenuOpen ? 'true' : undefined}
        style={{
          /*
            IPA #131 (iPhone 17) : pill inset (vw minus side gutters) + bottom offset
            safe-area créait ~20–24 px de bandes noires L/R et une bande sous la tab.
            Flush bottom + full width ; safe-area une seule fois en padding interne.
          */
          paddingBottom: safeBottomPad,
          ...(playMenuOpen ? { pointerEvents: 'none' as const } : {}),
        }}
      >
        <div ref={trackRef} className="bottom-nav-pill__track relative flex items-center justify-between gap-0">
          <span
            className="bottom-nav-pill__bubble"
            aria-hidden="true"
            data-nav-bubble
            data-ready={bubbleReady ? 'true' : 'false'}
            style={{
              transform: `translate3d(${bubbleX}px, -50%, 0)`,
              opacity: bubbleReady ? 1 : 0,
            }}
          />
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id
            const item = (
              <button
                key={id}
                type="button"
                ref={(el) => {
                  tabRefs.current[id] = el
                }}
                onClick={() => {
                  if (playMenuOpen) return
                  onTabChange(id)
                }}
                className={`ios-press bottom-nav-pill__tab relative z-[1] flex h-11 min-h-11 min-w-0 flex-1 items-center justify-center rounded-full px-0.5 transition-colors duration-150 motion-reduce:transition-none ${
                  isActive ? 'text-[#FF0702]' : 'text-[#EBEBF5]'
                }`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={label}
                data-nav-tab={id}
                tabIndex={playMenuOpen ? -1 : undefined}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full">
                  <Icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.35 : 1.75} aria-hidden="true" />
                </span>
              </button>
            )
            return id === 'nutrition' ? (
              <div key="nutrition-group" className="contents">
                <div
                  className="h-11 min-h-11 min-w-11 flex-1"
                  aria-hidden="true"
                  data-nav-center-slot
                />
                {item}
              </div>
            ) : item
          })}
        </div>
      </nav>
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] px-1.5 pt-1.5"
        style={{ paddingBottom: safeBottomPad }}
        data-bottom-nav-center-layer
      >
        <div className="relative flex items-center justify-between gap-0">
          <div className="h-11 min-h-11 min-w-0 flex-1" aria-hidden="true" />
          <div className="h-11 min-h-11 min-w-0 flex-1" aria-hidden="true" />
          <div className="pointer-events-auto flex h-11 min-h-11 min-w-11 flex-1 items-center justify-center">
            {centralAction}
          </div>
          <div className="h-11 min-h-11 min-w-0 flex-1" aria-hidden="true" />
          <div className="h-11 min-h-11 min-w-0 flex-1" aria-hidden="true" />
          <div className="h-11 min-h-11 min-w-0 flex-1" aria-hidden="true" />
        </div>
      </div>
    </>
  )
}
