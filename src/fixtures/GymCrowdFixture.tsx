import { useState } from 'react'
import { GymCrowdCardUI } from '../components/training/GymCrowdCardUI'
import { GymPickerSheetUI } from '../components/training/GymPickerSheetUI'
import {
  gymCrowdEmpty,
  gymCrowdError,
  gymCrowdLoading,
  gymCrowdReadyCalme,
  gymCrowdReadyMoyenne,
  gymCrowdReadyPointe,
} from '../components/training/gymCrowd.mock'

const condensed = "font-['Barlow_Condensed']"

export function GymCrowdFixture() {
  const [pickerOpen, setPickerOpen] = useState(false)

  return (
    <div className="flex min-h-[100dvh] flex-col gap-rg-stack bg-rg-black px-rg-screen py-rg-screen text-rg-white">
      <h1 className={`${condensed} text-rg-title font-black uppercase text-rg-white`}>
        Affluence
      </h1>

      <GymCrowdCardUI {...gymCrowdLoading} />
      <GymCrowdCardUI
        {...gymCrowdError}
        onRetry={() => console.info('[gym-crowd] retry')}
      />
      <GymCrowdCardUI
        {...gymCrowdEmpty}
        onChooseGym={() => {
          console.info('[gym-crowd] choose gym')
          setPickerOpen(true)
        }}
      />
      <GymCrowdCardUI
        {...gymCrowdReadyCalme}
        onOpenMaps={() => console.info('[gym-crowd] open maps calme')}
        onEditGym={() => {
          console.info('[gym-crowd] edit gym calme')
          setPickerOpen(true)
        }}
      />
      <GymCrowdCardUI
        {...gymCrowdReadyMoyenne}
        onOpenMaps={() => console.info('[gym-crowd] open maps moyenne')}
        onEditGym={() => {
          console.info('[gym-crowd] edit gym moyenne')
          setPickerOpen(true)
        }}
      />
      <GymCrowdCardUI
        {...gymCrowdReadyPointe}
        onOpenMaps={() => console.info('[gym-crowd] open maps pointe')}
        onEditGym={() => {
          console.info('[gym-crowd] edit gym pointe')
          setPickerOpen(true)
        }}
      />

      <button
        type="button"
        onClick={() => setPickerOpen(true)}
        className={`${condensed} min-h-12 rounded-rg-btn bg-rg-white px-4 font-black uppercase text-rg-black`}
      >
        Ouvrir « Choisir ma salle »
      </button>

      <GymPickerSheetUI
        open={pickerOpen}
        saving={false}
        initialName="Basic-Fit Paris Bastille"
        onClose={() => {
          console.info('[gym-crowd] picker close')
          setPickerOpen(false)
        }}
        onSubmit={(name, placeInput) => {
          console.info('[gym-crowd] picker submit', { name, placeInput })
          setPickerOpen(false)
        }}
      />
    </div>
  )
}
