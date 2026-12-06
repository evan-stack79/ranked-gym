/** @vitest-environment jsdom */
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { AuthBottomSheet, openAuthForgotSheet } from './AuthBottomSheet'
import { AuthStateProvider } from '../../context/AuthContext'
import { buildAuthContextValue } from '../../test/authFixtureValue'

async function renderSheet(overrides: Parameters<typeof buildAuthContextValue>[0] = {}) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  const value = buildAuthContextValue({
    isAuthOpen: true,
    closeAuth: vi.fn(),
    signInWithEmail: vi.fn(),
    ...overrides,
  })
  await act(async () => {
    root.render(
      <AuthStateProvider value={value}>
        <AuthBottomSheet />
      </AuthStateProvider>,
    )
  })
  return {
    value,
    async cleanup() {
      await act(async () => {
        root.unmount()
      })
      host.remove()
    },
  }
}

describe('AuthBottomSheet', () => {
  it('ne montre plus login/signup en feuille (auth-v2 plein écran)', async () => {
    const { cleanup } = await renderSheet({
      isAuthenticated: false,
      isAuthOpen: true,
    })
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    expect(document.body.textContent).not.toMatch(/créer un compte/i)
    await cleanup()
  })

  it('ouvre le flux mot de passe oublié sans restyler', async () => {
    const { cleanup } = await renderSheet({ isAuthOpen: true })
    await act(async () => {
      openAuthForgotSheet()
    })
    expect(document.body.textContent).toContain('Mot de passe oublié')
    expect(document.body.textContent).toContain('Envoyer le lien')
    await cleanup()
  })

  it('affiche une erreur compacte sous le champ en forgot', async () => {
    const { cleanup } = await renderSheet({
      isAuthOpen: true,
      authError: 'Email ou mot de passe incorrect.',
    })
    await act(async () => {
      openAuthForgotSheet()
    })
    const err = document.querySelector('[data-auth-error="1"]')
    expect(err?.textContent).toBe('Email ou mot de passe incorrect.')
    expect(err?.className).not.toMatch(/border-\[#FF453A\]/)
    await cleanup()
  })
})
