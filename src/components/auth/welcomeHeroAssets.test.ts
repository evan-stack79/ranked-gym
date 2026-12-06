import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('auth-v2 public assets', () => {
  it('expose les 3 photos CSP-safe et le logo panthère sous public/auth-v2', () => {
    const files = [
      'public/auth-v2/welcome-hero.jpg',
      'public/auth-v2/choice-hero.jpg',
      'public/auth-v2/privacy-hero.jpg',
      'public/auth-v2/logo-panthere.png',
    ]
    for (const file of files) {
      expect(existsSync(file), file).toBe(true)
      expect(readFileSync(file).byteLength).toBeGreaterThan(1000)
    }
    const png = readFileSync('public/auth-v2/logo-panthere.png')
    expect(png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(
      true,
    )
  })
})
