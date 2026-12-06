const POST_SIGNUP_KEY = 'rg-auth-v2-post-signup-email'

export function readPostSignupEmail(): string | null {
  try {
    return sessionStorage.getItem(POST_SIGNUP_KEY)
  } catch {
    return null
  }
}

export function writePostSignupEmail(email: string) {
  try {
    sessionStorage.setItem(POST_SIGNUP_KEY, email)
  } catch {
    /* ignore */
  }
}

export function clearPostSignupEmail() {
  try {
    sessionStorage.removeItem(POST_SIGNUP_KEY)
  } catch {
    /* ignore */
  }
}

export function hasPendingPostSignup(): boolean {
  return Boolean(readPostSignupEmail())
}
