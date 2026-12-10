type PasswordResetEmailInput = {
  toEmail: string
  resetLink: string
  /** Stable per reset attempt. Retries of the same attempt must reuse it. */
  idempotencyKey: string
}

type ConfirmationCodeEmailInput = {
  toEmail: string
  code: string
  /** Stable per issued code. Retries of the same code must reuse it. */
  idempotencyKey: string
}

export type PasswordResetEmailResult =
  | {
      ok: true
      provider: 'resend'
      messageId?: string
    }
  | {
      ok: false
      code:
        | 'EMAIL_PROVIDER_NOT_CONFIGURED'
        | 'EMAIL_PROVIDER_REJECTED'
        | 'EMAIL_PROVIDER_NETWORK'
        | 'EMAIL_PROVIDER_UNKNOWN'
    }

/** Published Resend template aliases. Copy lives in Resend, not in this file. */
export const PASSWORD_RESET_TEMPLATE_ID = 'password-reset'
export const EMAIL_CONFIRMATION_TEMPLATE_ID = 'email-confirmation-code'

const RESEND_EMAILS_URL = 'https://api.resend.com/emails'
const MAX_SEND_ATTEMPTS = 3

function readEnv(name: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
  return proc?.env?.[name]
}

export function isPasswordResetEmailConfigured(): boolean {
  const apiKey = readEnv('RESEND_API_KEY')?.trim()
  const from = readEnv('AUTH_EMAIL_FROM')?.trim()
  return Boolean(apiKey && from)
}

function classifyEmailError(error: unknown): PasswordResetEmailResult {
  const message = error instanceof Error ? error.message.toLowerCase() : String(error ?? '').toLowerCase()
  if (
    message.includes('fetch') ||
    message.includes('network') ||
    message.includes('timeout') ||
    message.includes('connection')
  ) {
    return { ok: false, code: 'EMAIL_PROVIDER_NETWORK' }
  }
  return { ok: false, code: 'EMAIL_PROVIDER_UNKNOWN' }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function retryDelayMs(attempt: number, retryAfterHeader: string | null): number {
  const seconds = retryAfterHeader != null ? Number(retryAfterHeader) : NaN
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, 10_000)
  }
  return 250 * 2 ** attempt
}

function shouldRetryStatus(status: number): boolean {
  return status === 429 || status >= 500
}

async function fitIdempotencyKey(key: string): Promise<string> {
  const trimmed = key.trim()
  if (trimmed.length > 0 && trimmed.length <= 256) return trimmed
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(trimmed))
  const hex = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  return `resend-${hex}`
}

async function postTemplateEmail(input: {
  templateId: string
  variables: Record<string, string>
  toEmail: string
  idempotencyKey: string
}): Promise<PasswordResetEmailResult> {
  const apiKey = readEnv('RESEND_API_KEY')?.trim()
  const from = readEnv('AUTH_EMAIL_FROM')?.trim()
  if (!apiKey || !from) {
    return { ok: false, code: 'EMAIL_PROVIDER_NOT_CONFIGURED' }
  }

  const idempotencyKey = await fitIdempotencyKey(input.idempotencyKey)
  const body = JSON.stringify({
    from,
    to: [input.toEmail],
    template: {
      id: input.templateId,
      variables: input.variables,
    },
  })

  let lastStatus = 0
  for (let attempt = 0; attempt < MAX_SEND_ATTEMPTS; attempt += 1) {
    let response: Response
    try {
      response = await fetch(RESEND_EMAILS_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body,
      })
    } catch (error) {
      if (attempt < MAX_SEND_ATTEMPTS - 1) {
        await sleep(retryDelayMs(attempt, null))
        continue
      }
      return classifyEmailError(error)
    }

    if (response.ok) {
      const payload = (await response.json().catch(() => null)) as { id?: unknown } | null
      const messageId = typeof payload?.id === 'string' ? payload.id : undefined
      if (messageId) {
        console.info(`[resend] sent template=${input.templateId} id=${messageId}`)
      }
      return { ok: true, provider: 'resend', messageId }
    }

    lastStatus = response.status
    if (shouldRetryStatus(response.status) && attempt < MAX_SEND_ATTEMPTS - 1) {
      await sleep(retryDelayMs(attempt, response.headers.get('retry-after')))
      continue
    }
    console.info(`[resend] rejected template=${input.templateId} status=${response.status}`)
    return { ok: false, code: 'EMAIL_PROVIDER_REJECTED' }
  }

  console.info(`[resend] rejected template=${input.templateId} status=${lastStatus}`)
  return { ok: false, code: 'EMAIL_PROVIDER_REJECTED' }
}

export async function sendPasswordResetEmail(
  input: PasswordResetEmailInput,
): Promise<PasswordResetEmailResult> {
  return postTemplateEmail({
    templateId: PASSWORD_RESET_TEMPLATE_ID,
    variables: { RESET_LINK: input.resetLink },
    toEmail: input.toEmail,
    idempotencyKey: input.idempotencyKey,
  })
}

export async function sendEmailConfirmationCode(
  input: ConfirmationCodeEmailInput,
): Promise<PasswordResetEmailResult> {
  return postTemplateEmail({
    templateId: EMAIL_CONFIRMATION_TEMPLATE_ID,
    variables: { CONFIRMATION_CODE: input.code },
    toEmail: input.toEmail,
    idempotencyKey: input.idempotencyKey,
  })
}
