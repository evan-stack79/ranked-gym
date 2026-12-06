import { Dumbbell, Home, Plus, Salad, User, X } from 'lucide-react'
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

/** Onglets de la barre — Sommeil s’ouvre via la tuile PlayMenu, pas ici. */
const tabs: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'training', label: 'Train', icon: Dumbbell },
  { id: 'nutrition', label: 'Repas', icon: Salad },
  { id: 'profile', label: 'Profil', icon: User },
]

const pillTabLabelClass =
  "font-['Barlow_Condensed'] text-[10px] font-extrabold uppercase leading-none tracking-[0.08em]"

/** Emplacement central réservé au bouton + (64 px). */
const PILL_CENTER_SLOT_PX = 64

export function BottomNav({
  activeTab,
  onTabChange,
  onStartTraining = () => onTabChange('training'),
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
        playMenuOpen={playMenuOpen}
      />
    )
  }

  const labelClass = `text-[10px] leading-tight transition-opacity duration-180 motion-reduce:transition-none ${compact ? 'invisible absolute opacity-0' : 'opacity-100'}`
  const centerLabel = playMenuOpen ? 'Fermer' : 'Ajouter'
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
      data-nav-center={playMenuOpen ? 'close' : 'add'}
    >
      <span className={`flex items-center justify-center rounded-full border-4 border-[#171719] bg-[#FF0702] text-white transition-[height,width] duration-180 motion-reduce:transition-none ${compact ? 'h-12 w-12 -mt-1' : 'h-14 w-14 -mt-5'}`}>
        {playMenuOpen ? (
          <X className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <Plus className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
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
        </div>
      </div>
    </>
  )
}

/** Floating glass pill — labels + active bubble + raised red +. */
function FloatingPillBottomNav({
  activeTab,
  onTabChange,
  onTogglePlayMenu,
  playMenuOpen,
}: {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  onTogglePlayMenu: () => void
  playMenuOpen: boolean
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({})
  const [bubble, setBubble] = useState({ x: 0, w: 0, h: 0, ready: false })

  useLayoutEffect(() => {
    const measure = () => {
      const track = trackRef.current
      const tab = tabRefs.current[activeTab]
      // Onglet hors barre (ex. sleep via PlayMenu) : aucun actif, pas de bulle.
      if (!track || !tab) {
        setBubble((prev) => (prev.ready ? { ...prev, ready: false } : prev))
        return
      }
      const trackRect = track.getBoundingClientRect()
      const tabRect = tab.getBoundingClientRect()
      setBubble({
        x: tabRect.left - trackRect.left,
        w: tabRect.width,
        h: tabRect.height,
        ready: true,
      })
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

  const centerLabel = playMenuOpen ? 'Fermer' : 'Ajouter'
  const pillBottom =
    'calc(13px + var(--app-safe-area-bottom, env(safe-area-inset-bottom, 0px)))'
  /**
   * Bouton central hors de `.bottom-nav-pill` (isolation + backdrop-filter =
   * stacking context) pour rester net au-dessus du voile PlayMenu (z-60).
   * Déborde de 4,5 px au-dessus de la pilule (h-16 / size-14).
   */
  const centralAction = (
    <button
      type="button"
      onClick={onTogglePlayMenu}
      className="ios-press bottom-nav-pill__center pointer-events-auto absolute left-1/2 top-[-4.5px] flex size-14 -translate-x-1/2 items-center justify-center rounded-full bg-rg-red text-rg-white shadow-[0_6px_16px_rgb(0_0_0_/_0.55)]"
      aria-label={centerLabel}
      aria-expanded={playMenuOpen}
      data-nav-center={playMenuOpen ? 'close' : 'add'}
    >
      {playMenuOpen ? (
        <X className="size-6" strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <Plus className="size-6" strokeWidth={2.5} aria-hidden="true" />
      )}
    </button>
  )

  return (
    <>
      <nav
        className="bottom-nav-pill fixed inset-x-rg-screen z-50 flex h-16 items-center rounded-full border border-white/10 bg-rg-card/86 p-1 shadow-[0_10px_28px_rgb(0_0_0_/_0.40)] backdrop-blur-[20px]"
        aria-label="Navigation principale"
        data-bottom-nav-mode="pill"
        data-bottom-nav-variant="floating-pill"
        data-bottom-nav-edge="floating"
        data-play-menu-open={playMenuOpen ? 'true' : undefined}
        style={{
          bottom: pillBottom,
          ...(playMenuOpen ? { pointerEvents: 'none' as const } : {}),
        }}
      >
        <div
          ref={trackRef}
          className="bottom-nav-pill__track relative flex h-full w-full items-stretch"
        >
          <span
            className="bottom-nav-pill__bubble"
            aria-hidden="true"
            data-nav-bubble
            data-ready={bubble.ready ? 'true' : 'false'}
            style={{
              width: bubble.w,
              height: bubble.h,
              transform: `translate3d(${bubble.x}px, -50%, 0)`,
              opacity: bubble.ready ? 1 : 0,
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
                className={`ios-press bottom-nav-pill__tab relative z-[1] flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-0.5 transition-colors duration-150 motion-reduce:transition-none ${
                  isActive ? 'text-rg-white' : 'text-rg-muted'
                }`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={label}
                data-nav-tab={id}
                tabIndex={playMenuOpen ? -1 : undefined}
              >
                <Icon
                  className="size-[22px]"
                  strokeWidth={isActive ? 2.2 : 1.75}
                  aria-hidden="true"
                />
                <span className={pillTabLabelClass}>{label}</span>
              </button>
            )
            return id === 'nutrition' ? (
              <div key="nutrition-group" className="contents">
                <div
                  className="shrink-0"
                  style={{ width: PILL_CENTER_SLOT_PX }}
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
        className="pointer-events-none fixed inset-x-rg-screen z-[70] h-16 p-1"
        style={{ bottom: pillBottom }}
        data-bottom-nav-center-layer
      >
        {centralAction}
      </div>
    </>
  )
}
