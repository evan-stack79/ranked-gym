/** @vitest-environment jsdom */
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { WelcomeScreen } from './WelcomeScreen'
import {
  AUTH_LOGO_SRC,
  WELCOME_BRAND,
  WELCOME_CTA_LOGIN,
  WELCOME_CTA_START,
  WELCOME_HERO_SRC,
  WELCOME_TAGLINE_L1,
  WELCOME_TAGLINE_L2,
  WELCOME_TITLE,
} from './welcomeCopy'

async function renderWelcome(onStart = vi.fn(), onLogin = vi.fn()) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  await act(async () => {
    root.render(<WelcomeScreen onStart={onStart} onLogin={onLogin} />)
  })
  return {
    host,
    onStart,
    onLogin,
    async cleanup() {
      await act(async () => {
        root.unmount()
      })
      host.remove()
    },
  }
}

describe('WelcomeScreen', () => {
  it('affiche le copy auth-v2 sur photo floutée + panthère', async () => {
    const { host, cleanup } = await renderWelcome()
    expect(host.querySelector('[data-welcome-screen]')).toBeTruthy()
    expect(host.textContent).toContain(WELCOME_BRAND)
    expect(host.textContent).toContain(WELCOME_TAGLINE_L1)
    expect(host.textContent).toContain(WELCOME_TAGLINE_L2)
    expect(host.textContent).toContain(WELCOME_TITLE)
    expect(host.textContent).toContain(WELCOME_CTA_START)
    expect(host.textContent).toContain(WELCOME_CTA_LOGIN)
    expect(host.textContent).toContain('Déjà un compte ?')
    expect(host.textContent).not.toContain('Récupération des données')
    expect(host.textContent).not.toContain('Chargement')

    const imgs = [...host.querySelectorAll('img')]
    expect(imgs.some((img) => img.getAttribute('src') === WELCOME_HERO_SRC)).toBe(true)
    expect(imgs.some((img) => img.getAttribute('src') === AUTH_LOGO_SRC)).toBe(true)

    await cleanup()
  })

  it('COMMENCER et Se connecter appellent les handlers', async () => {
    const { host, onStart, onLogin, cleanup } = await renderWelcome()
    const start = [...host.querySelectorAll('button')].find(
      (el) => el.textContent === WELCOME_CTA_START,
    )
    const login = [...host.querySelectorAll('button')].find(
      (el) => el.textContent === WELCOME_CTA_LOGIN,
    )
    expect(start).toBeTruthy()
    expect(login).toBeTruthy()
    await act(async () => {
      start?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onStart).toHaveBeenCalledTimes(1)
    await act(async () => {
      login?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onLogin).toHaveBeenCalledTimes(1)
    await cleanup()
  })
})
