import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { TrainingState, WorkoutNote } from '../../types/training'
import {
  buildHomeScreenData,
  computeTrainingStreakDays,
} from './homeScreenModel'

const NOW = new Date(2026, 11, 1, 18, 0) // mardi 1 déc 2026 18:00 local

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
})

afterEach(() => {
  vi.useRealTimers()
})

function emptyState(overrides: Partial<TrainingState> = {}): TrainingState {
  return {
    primarySportId: 'musculation',
    favoriteSportIds: ['musculation'],
    stepsToday: 0,
    stepsDateKey: '2026-11-30',
    healthLinked: false,
    notificationsEnabled: false,
    templates: [],
    schedule: [],
    completed: [],
    workoutNotes: [],
    routines: [
      {
        id: 'upper',
        label: 'Upper',
        subtitle: 'Haut du corps',
        accent: '#FF0702',
        updatedAt: 1,
        exercises: [
          {
            id: 'ex-1',
            name: 'Développé',
            sets: [
              { reps: 8, weightKg: 60, done: true },
              { reps: 8, weightKg: 60, done: true },
            ],
          },
        ],
      },
      {
        id: 'lower',
        label: 'Lower',
        subtitle: 'Bas du corps',
        accent: '#FF0702',
        updatedAt: 1,
        exercises: [
          {
            id: 'ex-2',
            name: 'Squat',
            sets: [
              { reps: 8, weightKg: 80, done: false },
              { reps: 8, weightKg: 80, done: false },
            ],
          },
        ],
      },
    ],
    lastSelectedRoutineId: null,
    lastSelectedSportId: null,
    activeWorkoutDraft: null,
    lastVoluntaryRoute: 'train-hub',
    ...overrides,
  }
}

function note(
  partial: Partial<WorkoutNote> & Pick<WorkoutNote, 'id' | 'dateKey' | 'title'>,
): WorkoutNote {
  return {
    createdAt: Date.parse(`${partial.dateKey}T12:00:00`),
    estimatedKcal: 200,
    exercises: [
      {
        id: `ex-${partial.id}`,
        name: 'Exo',
        sets: [{ reps: 8, weightKg: 40, done: true }],
      },
    ],
    ...partial,
  }
}

function build(
  state: TrainingState,
  overrides: Partial<Parameters<typeof buildHomeScreenData>[0]> = {},
) {
  return buildHomeScreenData({
    state,
    now: NOW,
    firstName: 'Evan',
    avatarSrc: null,
    waterMl: 0,
    waterGoalMl: 2000,
    recentPhotos: ['p1', 'p2', 'p3'],
    nextPhoto: 'next',
    heroPhoto: 'hero',
    ...overrides,
  })
}

describe('buildHomeScreenData', () => {
  it('état vide → hero repos, week vide, series empty, next none, pas de 0 % hors program', () => {
    const { data, heroCanStart } = build(emptyState())
    expect(data.hero.kind).toBe('repos')
    expect(data.week.count).toBe(0)
    expect(data.week.bars).toHaveLength(7)
    expect(data.week.bars.every((b) => b.status === 'empty' || b.status === 'today')).toBe(
      true,
    )
    expect(data.week.bars.filter((b) => b.status === 'empty')).toHaveLength(6)
    expect(data.week.bars.find((b) => b.status === 'today')).toBeTruthy()
    expect(data.series.kind).toBe('empty')
    expect(data.nextSession.kind).toBe('none')
    expect(heroCanStart).toBe(false)
    expect(JSON.stringify(data.hero)).not.toContain('0 %')
    expect(data.program.percentLabel).toMatch(/%/)
  })

  it('séance du jour prête → hero active, LANCER, badge AUJOURD’HUI', () => {
    const state = emptyState({
      schedule: [
        {
          id: 'sch-upper',
          title: 'Upper A',
          templateId: 'tpl-upper',
          days: [2], // mardi
          time: '18:00',
          enabled: true,
          sportId: 'musculation',
        },
      ],
      // Sets not marked done → progress 0 → badge AUJOURD'HUI (jamais « 0 % »)
      routines: [
        {
          id: 'upper',
          label: 'Upper',
          subtitle: 'Haut du corps',
          accent: '#FF0702',
          updatedAt: 1,
          exercises: [
            {
              id: 'ex-1',
              name: 'Développé',
              sets: [
                { reps: 8, weightKg: 60, done: false },
                { reps: 8, weightKg: 60, done: false },
              ],
            },
          ],
        },
      ],
    })
    const { data, heroCanStart, heroRoutineId } = build(state)
    expect(data.hero.kind).toBe('active')
    if (data.hero.kind === 'active') {
      expect(data.hero.ctaLabel).toBe('LANCER')
      expect(data.hero.badge).toBe("AUJOURD'HUI")
      expect(data.hero.badge).not.toBe('0 %')
    }
    expect(heroCanStart).toBe(true)
    expect(heroRoutineId).toBe('upper')
  })

  it('aujourd’hui est toujours status today', () => {
    const { data } = build(emptyState())
    const todayBars = data.week.bars.filter((b) => b.status === 'today')
    expect(todayBars).toHaveLength(1)
    expect(todayBars[0]?.dayName).toBe('mardi')
  })

  it('un jour à 60 min et un à 30 min → heightRatio 1 et 0.5', () => {
    const state = emptyState({
      workoutNotes: [
        note({
          id: 'n60',
          dateKey: '2026-11-30',
          title: 'Upper',
          durationMin: 60,
          exercises: [
            {
              id: 'e1',
              name: 'Exo',
              sets: [
                { reps: 8, weightKg: 40, done: true },
                { reps: 8, weightKg: 40, done: true },
              ],
            },
          ],
        }),
        note({
          id: 'n30',
          dateKey: '2026-12-01',
          title: 'Lower',
          durationMin: 30,
        }),
      ],
    })
    const { data } = build(state)
    const mon = data.week.bars.find((b) => b.dayName === 'lundi')
    const tue = data.week.bars.find((b) => b.dayName === 'mardi')
    expect(mon?.heightRatio).toBe(1)
    expect(tue?.heightRatio).toBe(0.5)
  })

  it('eau 1500/2000 → label, fillRatio 0.75, goalReached false', () => {
    const { data } = build(emptyState(), { waterMl: 1500, waterGoalMl: 2000 })
    expect(data.water.valueLabel).toBe('1,5 L / 2 L')
    expect(data.water.fillRatio).toBe(0.75)
    expect(data.water.goalReached).toBe(false)
  })

  it('eau 2000/2000 → goalReached true', () => {
    const { data } = build(emptyState(), { waterMl: 2000, waterGoalMl: 2000 })
    expect(data.water.goalReached).toBe(true)
    expect(data.water.fillRatio).toBe(1)
  })

  it('pas d’objectif → fillRatio 0 et label vide', () => {
    const { data } = build(emptyState(), { waterMl: 1500, waterGoalMl: null })
    expect(data.water.fillRatio).toBe(0)
    expect(data.water.valueLabel).toBe('—')
    expect(data.water.amountLabel).toBe('—')
    expect(data.water.goalLabel).toBeNull()
  })

  it('3 photos → au plus 3 vignettes, photos distinctes', () => {
    const state = emptyState({
      workoutNotes: [
        note({ id: 'a', dateKey: '2026-12-01', title: 'A', createdAt: 3 }),
        note({ id: 'b', dateKey: '2026-11-30', title: 'B', createdAt: 2 }),
        note({ id: 'c', dateKey: '2026-11-29', title: 'C', createdAt: 1 }),
        note({ id: 'd', dateKey: '2026-11-28', title: 'D', createdAt: 0 }),
      ],
    })
    const photos = ['p1', 'p2', 'p3']
    const { data } = build(state, { recentPhotos: photos })
    expect(data.recent.length).toBeLessThanOrEqual(3)
    expect(data.recent.length).toBe(3)
    const srcs = data.recent.map((r) => r.imageSrc)
    expect(new Set(srcs).size).toBe(srcs.length)
    expect(srcs.every((s) => photos.includes(s))).toBe(true)
  })

  it('prochaine séance dans 3 jours → DANS 3 J, isToday false', () => {
    const state = emptyState({
      schedule: [
        {
          id: 'sch-lower',
          title: 'Lower B',
          templateId: 'tpl-lower',
          days: [5], // vendredi 4 déc
          time: '18:00',
          enabled: true,
          sportId: 'musculation',
        },
      ],
    })
    const { data, nextRoutineId } = build(state)
    expect(data.nextSession.kind).toBe('planned')
    if (data.nextSession.kind === 'planned') {
      expect(data.nextSession.countdownLabel).toBe('DANS 3 J')
      expect(data.nextSession.isToday).toBe(false)
      expect(data.nextSession.title).toBe('LOWER B')
    }
    expect(nextRoutineId).toBe('lower')
  })
})

describe('computeTrainingStreakDays', () => {
  it('aucune séance → 0', () => {
    expect(computeTrainingStreakDays(emptyState(), NOW)).toBe(0)
  })

  it('29/11 + 30/11 + 01/12 → 3', () => {
    const state = emptyState({
      workoutNotes: [
        note({ id: '1', dateKey: '2026-11-29', title: 'A' }),
        note({ id: '2', dateKey: '2026-11-30', title: 'B' }),
        note({ id: '3', dateKey: '2026-12-01', title: 'C' }),
      ],
    })
    expect(computeTrainingStreakDays(state, NOW)).toBe(3)
  })

  it('29/11 + 30/11 sans 01/12 → 2 (part d’hier)', () => {
    const state = emptyState({
      workoutNotes: [
        note({ id: '1', dateKey: '2026-11-29', title: 'A' }),
        note({ id: '2', dateKey: '2026-11-30', title: 'B' }),
      ],
    })
    expect(computeTrainingStreakDays(state, NOW)).toBe(2)
  })

  it('28/11 + 30/11 seulement → 1 (trou le 29)', () => {
    const state = emptyState({
      workoutNotes: [
        note({ id: '1', dateKey: '2026-11-28', title: 'A' }),
        note({ id: '2', dateKey: '2026-11-30', title: 'B' }),
      ],
    })
    expect(computeTrainingStreakDays(state, NOW)).toBe(1)
  })

  it('dernière séance le 29/11 → 0', () => {
    const state = emptyState({
      workoutNotes: [note({ id: '1', dateKey: '2026-11-29', title: 'A' })],
    })
    expect(computeTrainingStreakDays(state, NOW)).toBe(0)
  })

  it('2 séances le même jour → compte 1 jour', () => {
    const state = emptyState({
      workoutNotes: [
        note({
          id: '1',
          dateKey: '2026-12-01',
          title: 'A',
          routineId: 'upper',
          createdAt: 1000,
        }),
        note({
          id: '2',
          dateKey: '2026-12-01',
          title: 'B',
          routineId: 'lower',
          createdAt: 2000,
        }),
      ],
    })
    expect(computeTrainingStreakDays(state, NOW)).toBe(1)
  })

  it('passage de mois 30/11 → 01/12 bien compté', () => {
    const state = emptyState({
      workoutNotes: [
        note({ id: '1', dateKey: '2026-11-30', title: 'A' }),
        note({ id: '2', dateKey: '2026-12-01', title: 'B' }),
      ],
    })
    expect(computeTrainingStreakDays(state, NOW)).toBe(2)
  })
})
