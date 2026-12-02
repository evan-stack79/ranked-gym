import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import type { SleepNightEntry } from '../../services/sleepStorage'
import {
  buildSleepCardData,
  buildSleepProfileData,
  formatSleepDurationLabel,
} from './sleepScreenModel'

const NOW = new Date(2026, 11, 1, 18, 0) // mardi 1 déc 2026 18:00 local

function night(
  partial: Pick<SleepNightEntry, 'dateKey' | 'bedtime' | 'waketime'> &
    Partial<SleepNightEntry>,
): SleepNightEntry {
  return {
    id: partial.id ?? `sleep-${partial.dateKey}`,
    dateKey: partial.dateKey,
    bedtime: partial.bedtime,
    waketime: partial.waketime,
    tstHours: partial.tstHours ?? null,
    feelingLevel: partial.feelingLevel ?? null,
    source: partial.source ?? 'manual',
    createdAt: partial.createdAt ?? `${partial.dateKey}T08:00:00.000Z`,
  }
}

describe('formatSleepDurationLabel', () => {
  it('formate 7 h 20 en 7 H 20', () => {
    expect(formatSleepDurationLabel(7 + 20 / 60)).toBe('7 H 20')
  })

  it('omet les minutes à zéro', () => {
    expect(formatSleepDurationLabel(8)).toBe('8 H')
  })
})

describe('buildSleepCardData / buildSleepProfileData', () => {
  it('aucune nuit → vide', () => {
    const card = buildSleepCardData({ nights: [], goalHours: 8, now: NOW })
    const profile = buildSleepProfileData({ nights: [], goalHours: 8, now: NOW })

    expect(card.hasNight).toBe(false)
    expect(card.durationLabel).toBeNull()
    expect(card.scheduleLabel).toBeNull()
    expect(card.ctaTone).toBe('red')
    expect(card.ctaLabel).toBe('NOTER MA NUIT')
    expect(card.bars).toHaveLength(7)
    expect(card.bars.every((b) => b.ratio == null && !b.isRecent)).toBe(true)
    expect(card.goalRatio).toBe(0.8)

    expect(profile.averageLabel).toBeNull()
    expect(profile.loggedCount).toBe(0)
    expect(profile.goalHitCount).toBe(0)
    expect(profile.goalReached).toBe(false)
    expect(profile.dots).toEqual([false, false, false, false, false, false, false])
    expect(profile.nights).toEqual([])
  })

  it('nuit 30/11 → 01/12 (7 h 20) + objectif 8', () => {
    const nights = [
      night({ dateKey: '2026-12-01', bedtime: '23:10', waketime: '06:30' }),
    ]
    const card = buildSleepCardData({ nights, goalHours: 8, now: NOW })
    const profile = buildSleepProfileData({ nights, goalHours: 8, now: NOW })

    expect(card.hasNight).toBe(true)
    expect(card.durationLabel).toBe('7 H 20')
    expect(card.scheduleLabel).toBe('23:10 → 6:30')
    expect(card.ctaLabel).toBe('MODIFIER')
    expect(card.ctaTone).toBe('neutral')

    const withRatio = card.bars.filter((b) => b.ratio != null)
    expect(withRatio).toHaveLength(1)
    expect(withRatio[0]?.isRecent).toBe(true)
    expect(withRatio[0]?.ratio).toBeCloseTo(0.733, 2)

    expect(profile.averageLabel).toBe('7 H 20')
    expect(profile.goalReached).toBe(false)
    expect(profile.loggedCount).toBe(1)
    expect(profile.goalHitCount).toBe(0)
    expect(profile.goalLabel).toBe('8 H')
    expect(profile.nights).toHaveLength(1)
    expect(profile.nights[0]?.dayLabel).toBe('mar. 1')
    expect(profile.nights[0]?.reachedGoal).toBe(false)
  })

  it('5 nuits dans la fenêtre dont 4 ≥ 8 H', () => {
    const nights = [
      night({ dateKey: '2026-11-25', bedtime: '22:00', waketime: '06:00' }), // 8 H
      night({ dateKey: '2026-11-26', bedtime: '22:00', waketime: '07:00' }), // 9 H
      night({ dateKey: '2026-11-27', bedtime: '23:00', waketime: '07:00' }), // 8 H
      night({ dateKey: '2026-11-28', bedtime: '00:00', waketime: '07:00' }), // 7 H
      night({ dateKey: '2026-11-29', bedtime: '22:00', waketime: '06:30' }), // 8 H 30
    ]
    const profile = buildSleepProfileData({ nights, goalHours: 8, now: NOW })
    expect(profile.loggedCount).toBe(5)
    expect(profile.goalHitCount).toBe(4)
    expect(profile.dots.filter(Boolean)).toHaveLength(5)
  })

  it('nuit hors fenêtre : hors barres / moyenne, dans l’historique', () => {
    const nights = [
      night({ dateKey: '2026-12-01', bedtime: '23:10', waketime: '06:30' }),
      night({ dateKey: '2026-11-20', bedtime: '22:00', waketime: '06:00' }),
    ]
    const card = buildSleepCardData({ nights, goalHours: 8, now: NOW })
    const profile = buildSleepProfileData({ nights, goalHours: 8, now: NOW })

    const withRatio = card.bars.filter((b) => b.ratio != null)
    expect(withRatio).toHaveLength(1)
    expect(profile.loggedCount).toBe(1)
    expect(profile.averageLabel).toBe('7 H 20')
    expect(profile.nights.map((n) => n.dateKey)).toEqual([
      '2026-12-01',
      '2026-11-20',
    ])
  })

  it('le modèle ne contient pas new Date()', () => {
    const here = dirname(fileURLToPath(import.meta.url))
    const source = readFileSync(join(here, 'sleepScreenModel.ts'), 'utf8')
    expect(source).not.toMatch(/new Date\(\)/)
  })
})
