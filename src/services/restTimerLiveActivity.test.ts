/** @vitest-environment jsdom */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const start = vi.fn(async () => ({ activityId: 'a1' }))
const update = vi.fn(async () => {})
const end = vi.fn(async () => {})
const isAvailable = vi.fn(async () => ({ available: true }))
const isNativePlatform = vi.fn(() => true)
const getPlatform = vi.fn(() => 'ios')

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: () => isNativePlatform(),
    getPlatform: () => getPlatform(),
  },
  registerPlugin: () => ({ start, update, end, isAvailable }),
}))

const basePayload = {
  phase: 'seance' as const,
  sessionName: 'Séance Push',
  sessionStartDate: 1_700_000_000_000,
  exerciseName: 'Développé couché',
  setIndex: 3,
  setCount: 4,
  weightKg: 80,
  reps: 8,
  nextLabel: '',
  exoIndex: 1,
  exoCount: 6,
  totalKg: 6240,
}

describe('restTimerLiveActivity bridge', () => {
  beforeEach(() => {
    vi.resetModules()
    start.mockClear()
    update.mockClear()
    end.mockClear()
    isAvailable.mockClear()
    isAvailable.mockResolvedValue({ available: true })
    isNativePlatform.mockReset()
    getPlatform.mockReset()
    isNativePlatform.mockReturnValue(true)
    getPlatform.mockReturnValue('ios')
  })

  it('forwards start/update/end session payload to the native plugin on iOS', async () => {
    const mod = await import('./restTimerLiveActivity')
    await mod.startSessionLiveActivity(basePayload)
    expect(start).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: 'seance',
        sessionName: 'Séance Push',
        setIndex: 3,
        setCount: 4,
        weightKg: 80,
        reps: 8,
        totalKg: 6240,
      }),
    )

    await mod.updateSessionLiveActivity({
      phase: 'repos',
      restStartDate: 1_700_000_010_000,
      restEndDate: 1_700_000_100_000,
      nextLabel: 'Ensuite : série 4 sur 4 • 80 kg × 8',
    })
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        phase: 'repos',
        restStartDate: 1_700_000_010_000,
        restEndDate: 1_700_000_100_000,
        sessionName: 'Séance Push',
      }),
    )

    await mod.endSessionLiveActivity(true)
    expect(end).toHaveBeenCalledWith({ immediate: true })
  })

  it('no-ops on web', async () => {
    isNativePlatform.mockReturnValue(false)
    getPlatform.mockReturnValue('web')
    const mod = await import('./restTimerLiveActivity')
    await mod.startSessionLiveActivity(basePayload)
    expect(start).not.toHaveBeenCalled()
  })

  it('builds next rest label and session start from draft elapsed', async () => {
    const mod = await import('./restTimerLiveActivity')
    expect(
      mod.buildNextRestLabel({ setIndex0: 2, setCount: 4, weightKg: 80, reps: 8 }),
    ).toBe('Ensuite : série 4 sur 4 • 80 kg × 8')

    const startMs = mod.sessionStartDateFromDraft(
      {
        routineId: 'r1',
        sportId: 'musculation',
        startedAt: 1_000_000,
        updatedAt: 1_000_000,
        elapsedActiveMs: 30_000,
        runningSince: 1_060_000,
        paused: false,
      },
      1_090_000,
    )
    // liveElapsed = 30_000 + (1_090_000 - 1_060_000) = 60_000 → start = now - 60_000
    expect(startMs).toBe(1_030_000)
  })
})
