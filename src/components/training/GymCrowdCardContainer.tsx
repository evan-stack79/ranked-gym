import { useCallback, useEffect, useState } from 'react'
import {
  fetchGymCrowd,
  fetchMyGym,
  saveMyGym,
  type MyGym,
} from '../../services/convexGymCrowdService'
import { getGymCrowdLevel } from '../../utils/gymCrowdLevel'
import { buildGymMapsUrl, parseGymPlaceInput } from '../../utils/gymMapsLink'
import { openExternalUrlSafely } from '../../utils/safeExternalNavigation'
import { safeWarn } from '../../utils/safeLog'
import { GymCrowdCardUI } from './GymCrowdCardUI'
import { GymPickerSheetUI } from './GymPickerSheetUI'

type CardState = 'loading' | 'error' | 'empty' | 'ready'

export function GymCrowdCardContainer() {
  const [cardState, setCardState] = useState<CardState>('loading')
  const [gym, setGym] = useState<MyGym | null>(null)
  const [activeCount, setActiveCount] = useState<number | null>(null)
  const [now, setNow] = useState(() => new Date())
  const [pickerOpen, setPickerOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | undefined>(undefined)

  const reload = useCallback(async () => {
    setCardState('loading')
    try {
      const nextGym = await fetchMyGym()
      if (!nextGym) {
        setGym(null)
        setActiveCount(null)
        setCardState('empty')
        return
      }
      const count = await fetchGymCrowd()
      setGym(nextGym)
      setActiveCount(count)
      setNow(new Date())
      setCardState('ready')
    } catch (err) {
      safeWarn('gymCrowd', err)
      setCardState('error')
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) return
      setNow(new Date())
      if (cardState !== 'ready') return
      void fetchGymCrowd()
        .then((count) => setActiveCount(count))
        .catch((err) => safeWarn('gymCrowd', err))
    }, 60_000)
    return () => window.clearInterval(id)
  }, [cardState])

  function openPicker() {
    setSaveError(undefined)
    setPickerOpen(true)
  }

  function openMaps() {
    if (!gym) return
    openExternalUrlSafely(buildGymMapsUrl(gym.gymName, gym.gymPlaceId))
  }

  async function onSubmit(name: string, placeInput: string) {
    setSaving(true)
    setSaveError(undefined)
    try {
      const { gymPlaceId } = parseGymPlaceInput(placeInput)
      await saveMyGym(name, gymPlaceId)
      setPickerOpen(false)
      await reload()
    } catch (err) {
      safeWarn('gymCrowd', err)
      setSaveError('Enregistrement impossible. Réessaie.')
    } finally {
      setSaving(false)
    }
  }

  let card
  if (cardState === 'loading') {
    card = <GymCrowdCardUI state="loading" />
  } else if (cardState === 'error') {
    card = <GymCrowdCardUI state="error" onRetry={() => void reload()} />
  } else if (cardState === 'empty') {
    card = <GymCrowdCardUI state="empty" onChooseGym={openPicker} />
  } else {
    card = (
      <GymCrowdCardUI
        state="ready"
        gymName={gym!.gymName}
        level={getGymCrowdLevel(now)}
        activeCount={activeCount}
        onOpenMaps={openMaps}
        onEditGym={openPicker}
      />
    )
  }

  return (
    <>
      {card}
      <GymPickerSheetUI
        open={pickerOpen}
        initialName={gym?.gymName ?? ''}
        initialPlaceInput={gym?.gymPlaceId ?? ''}
        saving={saving}
        error={saveError}
        onClose={() => {
          if (saving) return
          setPickerOpen(false)
          setSaveError(undefined)
        }}
        onSubmit={(name, placeInput) => void onSubmit(name, placeInput)}
      />
    </>
  )
}
