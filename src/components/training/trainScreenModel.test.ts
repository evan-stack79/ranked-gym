import { describe, expect, it } from 'vitest'
import type { TrainingState } from '../../types/training'
import { buildTrainScreenModel } from './trainScreenModel'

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
    ],
    lastSelectedRoutineId: null,
    lastSelectedSportId: null,
    activeWorkoutDraft: null,
    lastVoluntaryRoute: 'train-hub',
    ...overrides,
  }
}

describe('buildTrainScreenModel', () => {
  it('lundi 30 nov 2026 Paris → LUNDI 30, semaine 30 nov–6 déc, pas JEUDI 26', () => {
    // 2026-11-30 10:00 UTC = 11:00 Europe/Paris (CET)
    const now = new Date('2026-11-30T10:00:00.000Z')
    const model = buildTrainScreenModel(emptyState(), { now })

    expect(model.todayDateKey).toBe('2026-11-30')
    expect(model.hero.titleDay).toBe('LUNDI 30')
    expect(model.hero.titleFocus).toBe('REPOS')
    expect(model.days.map((d) => d.dayNumber)).toEqual([30, 1, 2, 3, 4, 5, 6])
    expect(model.days[0]?.label).toBe('LUN')
    expect(model.days[0]?.active).toBe(true)
    expect(model.days.some((d) => d.dayNumber === 26 && d.active)).toBe(false)
  })

  it('sélectionne un autre jour de la semaine et met à jour le héros', () => {
    const now = new Date('2026-11-30T10:00:00.000Z')
    const model = buildTrainScreenModel(emptyState(), {
      now,
      selectedDateKey: '2026-12-02',
    })
    expect(model.selectedDateKey).toBe('2026-12-02')
    expect(model.hero.titleDay).toBe('MERCREDI 2')
    expect(model.days.find((d) => d.id === '2026-12-02')?.active).toBe(true)
    expect(model.days.find((d) => d.id === '2026-11-30')?.active).toBe(false)
  })

  it('affiche la séance planifiée du jour (pas de mock 03/42/165)', () => {
    const now = new Date('2026-11-30T10:00:00.000Z')
    const state = emptyState({
      schedule: [
        {
          id: 'sch-upper',
          title: 'Upper',
          templateId: 'tpl-upper',
          days: [1], // lundi
          time: '18:00',
          enabled: true,
          sportId: 'musculation',
        },
      ],
    })
    const model = buildTrainScreenModel(state, { now })
    expect(model.hero.titleFocus).toBe('UPPER')
    expect(model.stats.find((s) => s.id === 'seances')?.value).toBe('00')
    const upcoming = model.sessions.find((s) => s.status === 'a-venir')
    expect(upcoming?.headerLabel).toContain('LUN. 30')
    expect(upcoming?.ctaLabel).toBe('LANCER')
  })
})
