/** @vitest-environment jsdom */
import { act, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppLayout } from './AppLayout'
import { shouldShowBrandHeader } from './shouldShowBrandHeader'
import { AuthStateProvider, type AuthContextValue } from '../../context/AuthContext'
import { RestTimerProvider, useRestTimerContext } from '../../context/RestTimerContext'
import type { TabId } from '../../types'

vi.mock('../../assets/brand/panther-roaring.png', () => ({ default: 'panther.png' }))

function buildAuthValue(): AuthContextValue {
  return {
    user: null,
    profile: null,
    isAuthenticated: true,
    isLoading: false,
    bootIssue: null,
    retryHydrate: vi.fn(),
    isAuthOpen: false,
    authLoading: false,
    authError: null,
    authErrorCode: null,
    streakWeekBonus: null,
    clearStreakWeekBonus: vi.fn(),
    streakCelebration: null,
    clearStreakCelebration: vi.fn(),
    rankUpCelebration: null,
    clearRankUpCelebration: vi.fn(),
    refreshProfile: vi.fn(),
    patchProfile: vi.fn(),
    openAuth: vi.fn(),
    closeAuth: vi.fn(),
    requireAuth: vi.fn(),
    signInWithEmail: vi.fn(),
    signUpWithEmail: vi.fn(),
    isPasswordRecovery: false,
    authInfo: null,
    clearAuthMessages: vi.fn(),
    requestPasswordReset: vi.fn(),
    confirmPasswordRecovery: vi.fn(),
    updateDiscipline: vi.fn(),
    updateGhostMode: vi.fn(),
    signOut: vi.fn(),
  }
}

function renderLayout(activeTab: TabId): { root: Root; host: HTMLDivElement } {
  const host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  const ui: ReactElement = (
    <AuthStateProvider value={buildAuthValue()}>
      <RestTimerProvider>
        <AppLayout activeTab={activeTab} onTabChange={vi.fn()}>
          <div data-testid="page-body">contenu</div>
        </AppLayout>
      </RestTimerProvider>
    </AuthStateProvider>
  )
  act(() => {
    root.render(ui)
  })
  return { root, host }
}

describe('shouldShowBrandHeader', () => {
  it('masque Nutrition / Train / Accueil / Profil (plus de bannière)', () => {
    expect(shouldShowBrandHeader('nutrition')).toBe(false)
    expect(shouldShowBrandHeader('training')).toBe(false)
    expect(shouldShowBrandHeader('home')).toBe(false)
    expect(shouldShowBrandHeader('sleep')).toBe(false)
    expect(shouldShowBrandHeader('profile')).toBe(false)
  })

  it('reste masquée si chrome immersif (chromeHidden)', () => {
    expect(shouldShowBrandHeader('nutrition', true)).toBe(false)
    expect(shouldShowBrandHeader('training', true)).toBe(false)
  })

  it('reste masquée en plein écran contenu (contentFullBleed) — Mon créneau', () => {
    expect(shouldShowBrandHeader('training', false, true)).toBe(false)
    expect(shouldShowBrandHeader('nutrition', false, true)).toBe(false)
    expect(shouldShowBrandHeader('training', false, false)).toBe(false)
    expect(shouldShowBrandHeader('nutrition', false, false)).toBe(false)
  })
})

describe('AppLayout — barre marque sticky Nutrition', () => {
  let root: Root
  let host: HTMLDivElement

  beforeEach(() => {
    document.body.innerHTML = ''
  })

  afterEach(async () => {
    await act(async () => {
      root.unmount()
    })
    host.remove()
  })

  it('n’affiche pas la barre sur Nutrition (maquette v4, date + titre)', () => {
    ;({ root, host } = renderLayout('nutrition'))
    expect(host.querySelector('[data-app-brand-header]')).toBeNull()
    expect(host.querySelector('nav[aria-label="Navigation principale"]')).not.toBeNull()
  })

  it('n’affiche pas la barre sur Train (TrainScreenUI full-bleed)', () => {
    ;({ root, host } = renderLayout('training'))
    expect(host.querySelector('[data-app-brand-header]')).toBeNull()
    expect(host.querySelector('nav[aria-label="Navigation principale"]')).not.toBeNull()
  })

  it('n’affiche pas la barre sur Accueil (home) — edge-to-edge, safe-area au contenu', () => {
    ;({ root, host } = renderLayout('home'))
    expect(host.querySelector('[data-app-brand-header]')).toBeNull()
    expect(host.querySelector('nav[aria-label="Navigation principale"]')).not.toBeNull()
    // Accueil plein bord : pas de px-5 / paddingTop AppLayout (HomeScreenUI gère le safe-area).
    expect(host.querySelector('.mx-auto.w-full.max-w-lg')).toBeNull()
    const pad = host.querySelector('[data-app-content-pad]') as HTMLElement | null
    expect(pad).not.toBeNull()
    expect(pad?.className).toMatch(/max-w-none/)
    expect(pad?.style.paddingTop || '').not.toContain('safe-area-inset-top')
  })

  it('n’affiche pas la barre sur Profil', () => {
    ;({ root, host } = renderLayout('profile'))
    expect(host.querySelector('[data-app-brand-header]')).toBeNull()
    expect(host.querySelector('nav[aria-label="Navigation principale"]')).not.toBeNull()
  })

  it('retire data-cold-launch-landing coincé pour rendre la nav pilule', async () => {
    document.documentElement.dataset.coldLaunchLanding = '1'
    document.documentElement.dataset.coldLaunchPlayed = '1'
    ;({ root, host } = renderLayout('home'))
    expect(host.querySelector('nav[aria-label="Navigation principale"]')).not.toBeNull()
    expect(document.documentElement.dataset.coldLaunchLanding).toBeUndefined()
  })

  it('contentFullBleed : pas de barre marque, Tab Bar conservée, pad full-bleed', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    let setBleed: ((v: boolean) => void) | null = null

    function Probe() {
      const { setContentFullBleed, contentFullBleed } = useRestTimerContext()
      setBleed = setContentFullBleed
      return (
        <AppLayout activeTab="training" onTabChange={vi.fn()}>
          <div data-testid="page-body" data-bleed={contentFullBleed ? '1' : '0'}>
            créneau
          </div>
        </AppLayout>
      )
    }

    await act(async () => {
      root.render(
        <AuthStateProvider value={buildAuthValue()}>
          <RestTimerProvider>
            <Probe />
          </RestTimerProvider>
        </AuthStateProvider>,
      )
    })
    // TrainScreenUI: barre marque absente dès l'onglet Train
    expect(host.querySelector('[data-app-brand-header]')).toBeNull()
    expect(host.querySelector('nav[aria-label="Navigation principale"]')).not.toBeNull()

    await act(async () => {
      setBleed?.(true)
    })
    expect(host.querySelector('[data-app-brand-header]')).toBeNull()
    expect(host.querySelector('nav[aria-label="Navigation principale"]')).not.toBeNull()
    expect(host.querySelector('[data-app-content-pad="full-bleed"]')).not.toBeNull()
    expect(host.querySelector('[data-app-full-bleed="1"]')).not.toBeNull()

    await act(async () => {
      root.unmount()
    })
    host.remove()
  })
})
