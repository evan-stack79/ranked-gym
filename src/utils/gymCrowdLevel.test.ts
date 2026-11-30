import { describe, expect, it } from 'vitest'
import { getGymCrowdLevel } from './gymCrowdLevel'

/** Mardi 18 novembre 2025 (jour de semaine). */
const TUE = { y: 2025, m: 10, d: 18 } as const
/** Samedi 22 novembre 2025. */
const SAT = { y: 2025, m: 10, d: 22 } as const
/** Dimanche 23 novembre 2025. */
const SUN = { y: 2025, m: 10, d: 23 } as const

function localDate(
  parts: { y: number; m: number; d: number },
  hour: number,
  minute = 0,
): Date {
  return new Date(parts.y, parts.m, parts.d, hour, minute)
}

describe('getGymCrowdLevel', () => {
  it('mardi : bornes pointe 16:59 / 17:00 / 20:59 / 21:00', () => {
    expect(getGymCrowdLevel(localDate(TUE, 16, 59))).toBe('calme')
    expect(getGymCrowdLevel(localDate(TUE, 17, 0))).toBe('pointe')
    expect(getGymCrowdLevel(localDate(TUE, 20, 59))).toBe('pointe')
    expect(getGymCrowdLevel(localDate(TUE, 21, 0))).toBe('moyenne')
  })

  it('mardi : une heure par plage moyenne et calme', () => {
    expect(getGymCrowdLevel(localDate(TUE, 7, 30))).toBe('moyenne')
    expect(getGymCrowdLevel(localDate(TUE, 12, 30))).toBe('moyenne')
    expect(getGymCrowdLevel(localDate(TUE, 21, 30))).toBe('moyenne')
    expect(getGymCrowdLevel(localDate(TUE, 10, 0))).toBe('calme')
    expect(getGymCrowdLevel(localDate(TUE, 15, 0))).toBe('calme')
    expect(getGymCrowdLevel(localDate(TUE, 22, 0))).toBe('calme')
  })

  it('samedi 11:00 → moyenne ; dimanche 18:00 → calme', () => {
    expect(getGymCrowdLevel(localDate(SAT, 11, 0))).toBe('moyenne')
    expect(getGymCrowdLevel(localDate(SUN, 18, 0))).toBe('calme')
  })
})
