/** @vitest-environment jsdom */
import { act, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HomeScreenUI } from './HomeScreenUI'

describe('HomeScreenUI avatar', () => {
  let root: Root | null = null
  let host: HTMLDivElement | null = null

  afterEach(() => {
    act(() => {
      root?.unmount()
    })
    host?.remove()
    root = null
    host = null
  })

  function renderUi(ui: ReactElement) {
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
    act(() => {
      root!.render(ui)
    })
  }

  it('taper sur l’avatar appelle onOpenProfile', () => {
    const onOpenProfile = vi.fn()
    renderUi(<HomeScreenUI onOpenProfile={onOpenProfile} />)

    const avatar = host!.querySelector('button[aria-label="Profil"]') as HTMLButtonElement | null
    expect(avatar).toBeTruthy()

    act(() => {
      avatar!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(onOpenProfile).toHaveBeenCalledTimes(1)
  })

  it('reste un div si onOpenProfile est absent', () => {
    renderUi(<HomeScreenUI />)
    expect(host!.querySelector('button[aria-label="Profil"]')).toBeNull()
  })
})
