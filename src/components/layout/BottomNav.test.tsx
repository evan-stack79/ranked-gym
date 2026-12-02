/** @vitest-environment jsdom */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BottomNav } from './BottomNav'

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
})

describe('BottomNav centre', () => {
  it('dock : 4 onglets (sans Sommeil), + centré, libellés', async () => {
    await act(async () => {
      root.render(
        <BottomNav
          activeTab="home"
          onTabChange={vi.fn()}
          hasActiveWorkout={false}
          floatingPill={false}
        />,
      )
    })
    const tabs = [...host.querySelectorAll('[data-nav-tab]')].map((el) =>
      el.getAttribute('data-nav-tab'),
    )
    expect(tabs).toEqual(['home', 'training', 'nutrition', 'profile'])
    expect(host.querySelector('[data-nav-tab="sleep"]')).toBeNull()
    expect(host.querySelector('[aria-current="page"]')?.getAttribute('aria-label')).toBe(
      'Accueil',
    )
    expect(host.textContent).toMatch(/Accueil/)
    expect(host.textContent).not.toMatch(/Sommeil/)
    expect(host.querySelector('[data-bottom-nav-variant="dock"]')).toBeTruthy()
    expect(host.querySelector('[data-nav-bubble]')).toBeNull()
    expect(host.querySelector('[data-nav-center="add"]')?.getAttribute('aria-label')).toBe(
      'Ajouter',
    )
    // + size class (origin) — no giant ring / red glow classes
    const add = host.querySelector('[data-nav-center] span')
    expect(add?.className).toMatch(/h-14/)
    expect(add?.className).not.toMatch(/shadow-\[/)
  })

  it('dock : aucun onglet actif quand activeTab=sleep', async () => {
    await act(async () => {
      root.render(
        <BottomNav
          activeTab="sleep"
          onTabChange={vi.fn()}
          hasActiveWorkout={false}
          floatingPill={false}
        />,
      )
    })
    expect(host.querySelector('[aria-current="page"]')).toBeNull()
    expect(host.querySelectorAll('[data-nav-tab]')).toHaveLength(4)
  })

  it('centre fermé : aria Ajouter, data-nav-center=add', async () => {
    await act(async () => {
      root.render(
        <BottomNav
          activeTab="training"
          onTabChange={vi.fn()}
          hasActiveWorkout={false}
          floatingPill={false}
        />,
      )
    })
    expect(host.textContent).toContain('Ajouter')
    expect(host.querySelector('[data-nav-center="add"]')).toBeTruthy()
    expect(host.textContent).not.toContain('Lancer')
    expect(host.querySelector('[data-bottom-nav-variant="dock"]')).toBeTruthy()
  })

  it('centre : ouvre le play menu au lieu d’appeler onStartTraining', async () => {
    const onStartTraining = vi.fn()
    const onTogglePlayMenu = vi.fn()
    await act(async () => {
      root.render(
        <BottomNav
          activeTab="home"
          onTabChange={vi.fn()}
          onStartTraining={onStartTraining}
          onTogglePlayMenu={onTogglePlayMenu}
          hasActiveWorkout={false}
          floatingPill
        />,
      )
    })
    const center = host.querySelector('[data-nav-center="add"]') as HTMLButtonElement
    expect(center).toBeTruthy()
    expect(center.getAttribute('aria-label')).toBe('Ajouter')
    await act(async () => {
      center.click()
    })
    expect(onTogglePlayMenu).toHaveBeenCalledTimes(1)
    expect(onStartTraining).not.toHaveBeenCalled()
  })

  it('centre ouvert : croix × au-dessus du voile, pilule dessous (pas cliquable)', async () => {
    const onTabChange = vi.fn()
    await act(async () => {
      root.render(
        <BottomNav
          activeTab="home"
          onTabChange={onTabChange}
          onTogglePlayMenu={vi.fn()}
          playMenuOpen
          hasActiveWorkout={false}
          floatingPill
        />,
      )
    })
    const center = host.querySelector('[data-nav-center="close"]')
    expect(center).toBeTruthy()
    expect(center?.getAttribute('aria-label')).toBe('Fermer')
    expect(center?.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelector('[data-bottom-nav-center-layer]')).toBeTruthy()
    expect(center?.closest('[data-bottom-nav-center-layer]')).toBeTruthy()
    const nav = host.querySelector('[data-play-menu-open="true"]') as HTMLElement
    expect(nav).toBeTruthy()
    expect(nav.className).toMatch(/\bz-50\b/)
    expect(nav.className).not.toMatch(/z-\[70\]/)
    expect(nav.style.pointerEvents).toBe('none')
    const homeTab = host.querySelector('[data-nav-tab="home"]') as HTMLButtonElement
    expect(homeTab.tabIndex).toBe(-1)
    await act(async () => {
      homeTab.click()
    })
    // Onglets sous le voile : pas de navigation (le voile ferme le menu à la place).
    expect(onTabChange).not.toHaveBeenCalled()
  })

  it('floating pill : 4 onglets + aria-labels, centre Ajouter, pas de Sommeil', async () => {
    await act(async () => {
      root.render(
        <BottomNav
          activeTab="training"
          onTabChange={vi.fn()}
          hasActiveWorkout={false}
          floatingPill
        />,
      )
    })
    const nav = host.querySelector('[data-bottom-nav-variant="floating-pill"]')
    expect(nav).toBeTruthy()
    expect(host.querySelector('[aria-label="Accueil"]')).toBeTruthy()
    expect(host.querySelector('[aria-label="Sport"]')).toBeTruthy()
    expect(host.querySelector('[aria-label="Repas"]')).toBeTruthy()
    expect(host.querySelector('[aria-label="Profil"]')).toBeTruthy()
    expect(host.querySelector('[aria-label="Sommeil"]')).toBeNull()
    expect(host.querySelector('[aria-label="Ajouter"]')).toBeTruthy()
    expect(host.querySelector('[data-nav-center="add"]')).toBeTruthy()
    expect(host.querySelector('[aria-current="page"]')?.getAttribute('aria-label')).toBe('Sport')
    // No visible tab labels in the pill (aria-label only)
    expect(host.textContent).not.toMatch(/Accueil|Sport|Repas|Sommeil|Profil/)
  })

  it('floating pill : liquid-glass bubble slides to active tab (skips centre +)', async () => {
    const tabLeft: Record<string, number> = {
      home: 8,
      training: 72,
      nutrition: 200,
      profile: 264,
    }
    const rect = (left: number, width: number, height = 44) =>
      ({
        x: left,
        y: 0,
        top: 0,
        left,
        bottom: height,
        right: left + width,
        width,
        height,
        toJSON: () => ({}),
      }) satisfies DOMRect

    const gbr = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.classList.contains('bottom-nav-pill__track')) return rect(0, 320)
      const tabId = this.getAttribute('data-nav-tab')
      if (tabId && tabId in tabLeft) return rect(tabLeft[tabId]!, 56)
      return rect(0, 0)
    })

    try {
      await act(async () => {
        root.render(
          <BottomNav
            activeTab="home"
            onTabChange={vi.fn()}
            hasActiveWorkout={false}
            floatingPill
          />,
        )
      })

      const bubble = host.querySelector('[data-nav-bubble]') as HTMLElement | null
      expect(bubble).toBeTruthy()
      expect(bubble?.getAttribute('aria-hidden')).toBe('true')
      expect(bubble?.getAttribute('data-ready')).toBe('true')
      expect(host.querySelector('[data-nav-center="add"]')).toBeTruthy()
      expect(host.querySelectorAll('[data-nav-tab]')).toHaveLength(4)
      expect(host.querySelector('[data-nav-tab="sleep"]')).toBeNull()

      // home: left 8 + (56-36)/2 = 18
      expect(bubble!.style.transform).toBe('translate3d(18px, -50%, 0)')

      await act(async () => {
        root.render(
          <BottomNav
            activeTab="profile"
            onTabChange={vi.fn()}
            hasActiveWorkout={false}
            floatingPill
          />,
        )
      })

      expect(host.querySelector('[aria-current="page"]')?.getAttribute('aria-label')).toBe('Profil')
      // profile: left 264 + (56-36)/2 = 274
      expect((host.querySelector('[data-nav-bubble]') as HTMLElement).style.transform).toBe(
        'translate3d(274px, -50%, 0)',
      )

      await act(async () => {
        root.render(
          <BottomNav
            activeTab="sleep"
            onTabChange={vi.fn()}
            hasActiveWorkout={false}
            floatingPill
          />,
        )
      })

      expect(host.querySelector('[aria-current="page"]')).toBeNull()
      expect((host.querySelector('[data-nav-bubble]') as HTMLElement).getAttribute('data-ready')).toBe(
        'false',
      )
    } finally {
      gbr.mockRestore()
    }
  })
})
