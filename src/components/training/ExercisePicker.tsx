import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  ListFilter,
  Search,
  X,
} from 'lucide-react'
import type { CatalogExercise } from '../../data/exerciseCatalog'
import {
  countExerciseMatches,
  searchExercises,
} from '../../utils/exerciseSearch'
import { BRAND_MARK_COMPACT_SRC } from '../brand/BrandMark'
import { ExercisePickerThumb } from './ExercisePickerThumb'
import { getTrainingState } from '../../services/trainingStorage'

export type ExercisePickerMode = 'first' | 'add'

export interface ExercisePickerProps {
  mode: ExercisePickerMode
  onBack: () => void
  onSelect: (exercise: CatalogExercise) => void
  onCreateCustom: (name: string) => void
}

const INITIAL_LIMIT = 8

type MuscleChipId = 'tous' | 'pecs' | 'dos' | 'jambes' | 'epaules' | 'bras'

const MUSCLE_CHIPS: Array<{ id: MuscleChipId; label: string; muscles: string[] }> = [
  { id: 'tous', label: 'TOUS', muscles: [] },
  { id: 'pecs', label: 'PECS', muscles: ['Pectoraux'] },
  { id: 'dos', label: 'DOS', muscles: ['Dos'] },
  {
    id: 'jambes',
    label: 'JAMBES',
    muscles: ['Quadriceps', 'Fessiers', 'Ischios', 'Mollets'],
  },
  { id: 'epaules', label: 'ÉPAULES', muscles: ['Épaules'] },
  { id: 'bras', label: 'BRAS', muscles: ['Biceps', 'Triceps'] },
]

const PHOTO_BY_CANONICAL_ID: Record<string, string> = {
  bench_press: '/exercises/bench-press.jpg',
  back_squat: '/exercises/back-squat.jpg',
  deadlift: '/exercises/deadlift.jpg',
  incline_bench_press: '/exercises/incline-bench-press.jpg',
  overhead_press: '/exercises/overhead-press.jpg',
}

/**
 * Sélecteur d’exercice plein écran — démarrage vide ou bouton +.
 * Pas de « Séance libre », pas de bascule programme, pas de bottom nav.
 */
export function ExercisePicker({
  mode,
  onBack,
  onSelect,
  onCreateCustom,
}: ExercisePickerProps) {
  const [query, setQuery] = useState('')
  const [chip, setChip] = useState<MuscleChipId>('tous')
  const [customOpen, setCustomOpen] = useState(false)
  const [customName, setCustomName] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const chipsRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  const sportIds = useMemo(() => {
    try {
      const state = getTrainingState()
      if (state.sportsUndecided) return undefined
      return state.favoriteSportIds
    } catch {
      return undefined
    }
  }, [])

  const searched = useMemo(
    () => searchExercises(query, { limit: 500, sportIds }),
    [query, sportIds],
  )

  const filtered = useMemo(() => {
    const def = MUSCLE_CHIPS.find((c) => c.id === chip)
    if (!def || def.muscles.length === 0) return searched
    return searched.filter((ex) =>
      ex.muscles.some((m) => def.muscles.includes(m)),
    )
  }, [searched, chip])

  const results = useMemo(() => filtered.slice(0, INITIAL_LIMIT), [filtered])
  const totalMatches = useMemo(() => {
    if (chip === 'tous' && !query.trim()) {
      return countExerciseMatches(query, sportIds)
    }
    return filtered.length
  }, [chip, filtered.length, query, sportIds])

  useEffect(() => {
    const t = window.setTimeout(() => searchRef.current?.focus(), 60)
    return () => window.clearTimeout(t)
  }, [])

  const title =
    mode === 'add' ? 'AJOUTER UN EXERCICE' : 'CHOISIS TON PREMIER EXERCICE'
  const subtitle =
    mode === 'add'
      ? 'Choisis un mouvement à ajouter.'
      : 'Choisis un mouvement pour commencer.'

  const submitCustom = () => {
    const name = customName.trim()
    if (!name) return
    onCreateCustom(name)
  }

  return (
    <section
      className="rg-ex-picker relative flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden text-white"
      data-exercise-picker
      data-picker-mode={mode}
      style={{
        paddingTop: 'max(0.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
      }}
    >
      <div className="relative flex h-11 shrink-0 items-center justify-center px-4">
        <button
          type="button"
          onClick={onBack}
          className="rg-ex-picker__icon-btn ios-press absolute left-4 top-1/2 -translate-y-1/2"
          aria-label="Retour"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.25} />
        </button>
        <p className="rg-ex-picker__nav-title">EXERCICES</p>
        <img
          src={BRAND_MARK_COMPACT_SRC}
          width={34}
          height={34}
          alt=""
          aria-hidden="true"
          className="absolute right-4 top-1/2 h-[34px] w-[34px] -translate-y-1/2 object-contain"
          draggable={false}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-4 pt-5">
        <header className="mb-4 shrink-0">
          <h1 className="rg-ex-picker__title">{title}</h1>
          <p className="rg-ex-picker__sub">{subtitle}</p>
        </header>

        <label
          className="rg-ex-picker__search mb-3 flex shrink-0 items-center gap-2.5 px-3.5"
          htmlFor={`${listId}-search`}
        >
          <Search className="h-5 w-5 shrink-0 text-white/55" aria-hidden="true" />
          <input
            ref={searchRef}
            id={`${listId}-search`}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un exercice"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            aria-label="Rechercher un exercice"
            aria-controls={listId}
            className="min-h-11 w-full bg-transparent text-[16px] text-white placeholder:text-white/40 outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                searchRef.current?.focus()
              }}
              className="ios-press flex min-h-11 min-w-11 items-center justify-center rounded-full text-white/55"
              aria-label="Effacer la recherche"
            >
              <X className="h-4 w-4" strokeWidth={2.5} />
            </button>
          ) : null}
        </label>

        <div
          ref={chipsRef}
          className="rg-ex-picker__chips mb-3 flex shrink-0 gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Filtrer par muscle"
        >
          {MUSCLE_CHIPS.map((c) => {
            const active = chip === c.id
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-chip={c.id}
                data-chip-active={active ? 'true' : 'false'}
                onClick={() => setChip(c.id)}
                className={`rg-ex-picker__chip ios-press ${active ? 'is-active' : ''}`}
              >
                {c.label}
              </button>
            )
          })}
        </div>

        <p
          className="rg-ex-picker__count mb-2 shrink-0"
          aria-live="polite"
          data-result-count
        >
          {totalMatches} RÉSULTAT{totalMatches === 1 ? '' : 'S'}
        </p>

        <ul
          id={listId}
          role="listbox"
          aria-label="Résultats d’exercices"
          className="rg-ex-picker__list min-h-0 flex-1 overflow-y-auto overscroll-contain pb-40 [-webkit-overflow-scrolling:touch]"
        >
          {results.map((ex, index) => (
            <ExerciseResultRow
              key={ex.id}
              exercise={ex}
              active={index === 0}
              onSelect={() => onSelect(ex)}
            />
          ))}
          {results.length === 0 ? (
            <li className="px-1 py-8 text-center text-[14px] text-white/55">
              Aucun exercice trouvé
            </li>
          ) : null}
        </ul>
      </div>

      <div className="rg-ex-picker__footer pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center px-4">
        <div className="rg-ex-picker__fade" aria-hidden />
        <button
          type="button"
          className="rg-ex-picker__filter ios-press pointer-events-auto"
          onClick={() => {
            chipsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
          }}
        >
          <ListFilter className="h-4 w-4" strokeWidth={2.25} aria-hidden />
          FILTRER
        </button>
        {customOpen ? (
          <div className="pointer-events-auto mb-3 mt-3 w-full max-w-sm space-y-2">
            <label className="block">
              <span className="sr-only">Nom de l’exercice personnalisé</span>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Nom de ton exercice"
                autoFocus
                className="min-h-11 w-full rounded-xl border border-white/12 bg-[#2a2c2e] px-3.5 text-[15px] text-white placeholder:text-white/40 outline-none focus-visible:border-[#ff0702]/55"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitCustom()
                }}
              />
            </label>
            <button
              type="button"
              onClick={submitCustom}
              disabled={!customName.trim()}
              className="ios-press flex min-h-11 w-full items-center justify-center rounded-xl bg-[#ff0702] text-[14px] font-semibold text-white disabled:opacity-40"
            >
              Créer et ajouter
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCustomOpen(true)
              setCustomName(query.trim())
            }}
            className="rg-ex-picker__custom ios-press pointer-events-auto"
          >
            <span className="text-[#ff0702]">+</span> Créer un exercice personnalisé
          </button>
        )}
      </div>
    </section>
  )
}

function ExerciseResultRow({
  exercise,
  active,
  onSelect,
}: {
  exercise: CatalogExercise
  active: boolean
  onSelect: () => void
}) {
  const photo = PHOTO_BY_CANONICAL_ID[exercise.id]
  const muscles = exercise.muscles.filter(Boolean).slice(0, 2).join(' · ')
  const equipment = exercise.equipment.toUpperCase()

  return (
    <li role="option" aria-selected={active} className="mb-2.5 last:mb-0">
      <button
        type="button"
        onClick={onSelect}
        data-exercise-id={exercise.id}
        data-result-active={active ? 'true' : 'false'}
        className={`rg-ex-picker__card ios-press ${active ? 'is-first' : ''}`}
      >
        <div className="rg-ex-picker__card-media">
          {photo ? (
            <img
              src={photo}
              alt=""
              className="h-full w-full object-cover"
              draggable={false}
            />
          ) : (
            <ExercisePickerThumb canonicalExerciseId={exercise.id} />
          )}
        </div>
        <div className="rg-ex-picker__card-body">
          <p className="rg-ex-picker__equip">
            <Dumbbell className="h-[15px] w-[15px] text-[#ff0702]" strokeWidth={2.4} />
            {equipment}
          </p>
          <p className="rg-ex-picker__name">{exercise.name}</p>
          {muscles ? <p className="rg-ex-picker__muscles">{muscles}</p> : null}
        </div>
        <ChevronRight
          className="mr-3 h-5 w-5 shrink-0 text-white/35"
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>
    </li>
  )
}
