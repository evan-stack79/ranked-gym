import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  EMAIL_CONFIRMATION_TEMPLATE_ID,
  PASSWORD_RESET_TEMPLATE_ID,
  isPasswordResetEmailConfigured,
  sendEmailConfirmationCode,
  sendPasswordResetEmail,
} from '../../convex/lib/passwordResetMailer'

function stubProcessEnv(env: Record<string, string | undefined>) {
  vi.stubGlobal('process', { ...process, env: { ...env } })
}

const configured = {
  RESEND_API_KEY: 're_test_key',
  AUTH_EMAIL_FROM: 'Ranked Gym <noreply@mail.rankedgym.app>',
}

describe('resend template mailer', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('stays unconfigured without the sending key and the from address', () => {
    stubProcessEnv({})
    expect(isPasswordResetEmailConfigured()).toBe(false)
  })

  it('posts the password-reset template variables and idempotency key', async () => {
    stubProcessEnv(configured)
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => null },
      json: async () => ({ id: 'email_reset_1' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await sendPasswordResetEmail({
      toEmail: 'a@example.com',
      resetLink: 'https://rankedgym.app/auth/reset-password?token=abc',
      idempotencyKey: 'password-reset:outbox1',
    })

    expect(result).toEqual({ ok: true, provider: 'resend', messageId: 'email_reset_1' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.headers).toMatchObject({
      Authorization: 'Bearer re_test_key',
      'Idempotency-Key': 'password-reset:outbox1',
    })
    const body = JSON.parse(String(init.body))
    expect(body.from).toBe(configured.AUTH_EMAIL_FROM)
    expect(body.to).toEqual(['a@example.com'])
    expect(body.template).toEqual({
      id: PASSWORD_RESET_TEMPLATE_ID,
      variables: { RESET_LINK: 'https://rankedgym.app/auth/reset-password?token=abc' },
    })
    expect(body.html).toBeUndefined()
    expect(body.text).toBeUndefined()
  })

  it('posts CONFIRMATION_CODE on the confirmation template', async () => {
    stubProcessEnv(configured)
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => null },
      json: async () => ({ id: 'email_code_1' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await sendEmailConfirmationCode({
      toEmail: 'a@example.com',
      code: '042317',
      idempotencyKey: 'email-code:hash',
    })

    expect(result.ok).toBe(true)
    const body = JSON.parse(String((fetchMock.mock.calls[0] as [string, RequestInit])[1].body))
    expect(body.template).toEqual({
      id: EMAIL_CONFIRMATION_TEMPLATE_ID,
      variables: { CONFIRMATION_CODE: '042317' },
    })
  })

  it('retries a 500 once and does not retry a 400', async () => {
    stubProcessEnv(configured)
    const ok = {
      ok: true,
      status: 200,
      headers: { get: () => null },
      json: async () => ({ id: 'email_retry_1' }),
    }
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        headers: { get: () => null },
        json: async () => ({}),
      })
      .mockResolvedValueOnce(ok)
    vi.stubGlobal('fetch', fetchMock)

    const sent = await sendPasswordResetEmail({
      toEmail: 'a@example.com',
      resetLink: 'https://rankedgym.app/reset',
      idempotencyKey: 'password-reset:retry',
    })
    expect(sent.ok).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    const firstKey = (fetchMock.mock.calls[0] as [string, RequestInit])[1].headers
    const secondKey = (fetchMock.mock.calls[1] as [string, RequestInit])[1].headers
    expect(firstKey).toMatchObject({ 'Idempotency-Key': 'password-reset:retry' })
    expect(secondKey).toMatchObject({ 'Idempotency-Key': 'password-reset:retry' })

    fetchMock.mockReset()
    fetchMock.mockResolvedValue({
      ok: false,
      status: 422,
      headers: { get: () => null },
      json: async () => ({}),
    })
    const rejected = await sendPasswordResetEmail({
      toEmail: 'a@example.com',
      resetLink: 'https://rankedgym.app/reset',
      idempotencyKey: 'password-reset:bad',
    })
    expect(rejected).toEqual({ ok: false, code: 'EMAIL_PROVIDER_REJECTED' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
