/** @vitest-environment jsdom */
import { readFileSync } from 'node:fs'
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
    expect(host.textContent).toMatch(/Train/)
    expect(host.textContent).not.toMatch(/Sommeil/)
    expect(host.querySelector('[data-bottom-nav-variant="dock"]')).toBeTruthy()
    expect(host.querySelector('[data-nav-bubble]')).toBeNull()
    expect(host.querySelector('[data-nav-center="add"]')?.getAttribute('aria-label')).toBe(
      'Ajouter',
    )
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
    expect(center.className).toMatch(/\bsize-14\b/)
    expect(center.className).toMatch(/bg-rg-red/)
    expect(center.className).toMatch(/shadow-\[0_6px_16px_rgb\(0_0_0_\/_0\.55\)\]/)
    expect(center.className).not.toMatch(/\bring/)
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
    expect(onTabChange).not.toHaveBeenCalled()
  })

  it('floating pill : labels visibles (Train pas Sport), 4 onglets, bouton +', async () => {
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
    const nav = host.querySelector('[data-bottom-nav-variant="floating-pill"]') as HTMLElement
    expect(nav).toBeTruthy()
    expect(nav.getAttribute('data-bottom-nav-edge')).toBe('floating')
    expect(nav.className).toMatch(/\binset-x-rg-screen\b/)
    expect(nav.className).toMatch(/\bh-16\b/)
    expect(nav.className).toMatch(/\brounded-full\b/)
    expect(nav.className).toMatch(/bg-rg-card\/86/)
    expect(nav.style.bottom).toMatch(/13px/)
    expect(host.querySelector('[aria-label="Accueil"]')).toBeTruthy()
    expect(host.querySelector('[aria-label="Train"]')).toBeTruthy()
    expect(host.querySelector('[aria-label="Sport"]')).toBeNull()
    expect(host.querySelector('[aria-label="Repas"]')).toBeTruthy()
    expect(host.querySelector('[aria-label="Profil"]')).toBeTruthy()
    expect(host.querySelector('[aria-label="Sommeil"]')).toBeNull()
    expect(host.querySelector('[aria-label="Ajouter"]')).toBeTruthy()
    expect(host.querySelector('[data-nav-center="add"]')).toBeTruthy()
    expect(host.querySelector('[aria-current="page"]')?.getAttribute('aria-label')).toBe('Train')
    // Labels visibles dans la pilule
    expect(host.textContent).toMatch(/Accueil/)
    expect(host.textContent).toMatch(/Train/)
    expect(host.textContent).toMatch(/Repas/)
    expect(host.textContent).toMatch(/Profil/)
    expect(host.textContent).not.toMatch(/Sport/)
    expect(host.textContent).not.toMatch(/Sommeil/)
  })

  it('floating pill : bulle 200 ms suit l’onglet actif ; pas de bulle si sleep', async () => {
    const tabLeft: Record<string, number> = {
      home: 4,
      training: 75,
      nutrition: 210,
      profile: 281,
    }
    const tabSize = { width: 71, height: 54 }
    const rect = (left: number, width: number, height = 56) =>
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
      if (this.classList.contains('bottom-nav-pill__track')) return rect(0, 358, 56)
      const tabId = this.getAttribute('data-nav-tab')
      if (tabId && tabId in tabLeft) return rect(tabLeft[tabId]!, tabSize.width, tabSize.height)
      return rect(0, 0, 0)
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
      // Transition 200 ms (pas le ressort 350 ms) — déclarée dans index.css
      const pillCss = readFileSync('src/index.css', 'utf8')
      const bubbleBlock = pillCss.slice(
        pillCss.indexOf('.bottom-nav-pill__bubble'),
        pillCss.indexOf('.xp-fill'),
      )
      expect(bubbleBlock).toMatch(/transform 200ms/)
      expect(bubbleBlock).not.toMatch(/350ms/)
      expect(host.querySelector('[data-nav-center="add"]')).toBeTruthy()
      expect(host.querySelectorAll('[data-nav-tab]')).toHaveLength(4)
      expect(host.querySelector('[data-nav-tab="sleep"]')).toBeNull()

      expect(bubble!.style.width).toBe('71px')
      expect(bubble!.style.height).toBe('54px')
      expect(bubble!.style.transform).toBe('translate3d(4px, -50%, 0)')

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
      expect((host.querySelector('[data-nav-bubble]') as HTMLElement).style.transform).toBe(
        'translate3d(281px, -50%, 0)',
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
