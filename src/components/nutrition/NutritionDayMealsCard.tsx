import { useId, useState, type ComponentType } from 'react'
import { Apple, Beef, ChevronDown, Croissant, Plus, UtensilsCrossed } from 'lucide-react'
import type { BodyMorphology, MealEntry, MealType } from '../../types/nutrition'
import { isFoodAddV3Enabled } from '../../backend/foodAddV3FeatureFlag'
import {
  formatGramsCountLabel,
  formatPiecesCountLabel,
} from '../../../convex/lib/foodAddQuantity'
import { mealCalorieBudget } from '../../utils/portionGuide'
import { StaticKcalNumber } from '../motion'

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

const MEAL_ROW_LABELS: Record<MealType, string> = {
  breakfast: 'Petit-déjeuner',
  lunch: 'Déjeuner',
  dinner: 'Dîner',
  snack: 'Collation',
}

const MEAL_ICONS: Record<MealType, ComponentType<{ className?: string; strokeWidth?: number }>> = {
  breakfast: Croissant,
  lunch: UtensilsCrossed,
  dinner: Beef,
  snack: Apple,
}

/**
 * Affiche la portion d’un repas.
 * V3 OFF (= d33b724) : Math.round pièces, puis grammes, puis portionLabel.
 * V3 ON : virgule / pluriel ≥2 ; grams live prioritaire sur portionLabel stale (B111-11).
 */
export function formatMealPortionLabel(
  meal: Pick<MealEntry, 'grams' | 'pieces' | 'portionLabel'>,
): string | null {
  if (isFoodAddV3Enabled()) {
    if (typeof meal.pieces === 'number' && Number.isFinite(meal.pieces) && meal.pieces > 0) {
      return formatPiecesCountLabel(meal.pieces)
    }
    if (typeof meal.grams === 'number' && Number.isFinite(meal.grams) && meal.grams > 0) {
      return formatGramsCountLabel(meal.grams)
    }
    if (typeof meal.portionLabel === 'string' && meal.portionLabel.trim()) {
      return meal.portionLabel.trim()
    }
    return null
  }

  // d33b724 V3-OFF — inchangé (B111-13).
  if (typeof meal.pieces === 'number' && Number.isFinite(meal.pieces) && meal.pieces > 0) {
    const n = Math.round(meal.pieces)
    return n === 1 ? '1 pièce' : `${n} pièces`
  }
  if (typeof meal.grams === 'number' && Number.isFinite(meal.grams) && meal.grams > 0) {
    const g = meal.grams
    const label = Number.isInteger(g) ? String(g) : g.toFixed(1).replace(/\.0$/, '')
    return `${label} g`
  }
  if (typeof meal.portionLabel === 'string' && meal.portionLabel.trim()) {
    return meal.portionLabel.trim()
  }
  return null
}

interface NutritionDayMealsCardProps {
  meals: MealEntry[]
  onAddMeal: (mealType: MealType) => void
  /** Ouvre l’édition existante (EditMealSheet). */
  onEditMeal?: (meal: MealEntry) => void
  /** Masque le bouton + (TCA / mineurs). */
  hideAdd?: boolean
  /** V3 ON — name + quantité seulement (pas de kcal). */
  hideNutritionNumbers?: boolean
  /** Affiche « x / y kcal » + anneau rouge si cibles repas actives. */
  hasMealTargets?: boolean
  targetCalories?: number
  morphology?: BodyMorphology
}

function MealProgressRing({
  progress,
  Icon,
  showBudget,
}: {
  progress: number
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>
  showBudget: boolean
}) {
  const r = 26.5
  const c = 2 * Math.PI * r
  const clamped = Math.min(1, Math.max(0, progress))
  return (
    <div className="nutrition-v4-meal__ring" aria-hidden>
      <svg viewBox="0 0 60 60" className="nutrition-v4-meal__ring-svg">
        <circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="3.5"
        />
        {showBudget ? (
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke="#ff0702"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={`${c * clamped} ${c}`}
            transform="rotate(-90 30 30)"
          />
        ) : null}
      </svg>
      <span className="nutrition-v4-meal__icon-wrap">
        <Icon className="nutrition-v4-meal__icon" strokeWidth={1.75} />
      </span>
    </div>
  )
}

export function NutritionDayMealsCard({
  meals,
  onAddMeal,
  onEditMeal,
  hideAdd = false,
  hideNutritionNumbers = false,
  hasMealTargets = false,
  targetCalories = 0,
  morphology = 'mesomorph',
}: NutritionDayMealsCardProps) {
  const baseId = useId()
  const [openTypes, setOpenTypes] = useState<Partial<Record<MealType, boolean>>>({})

  const mealsByType = MEAL_ORDER.reduce(
    (acc, type) => {
      acc[type] = meals.filter((meal) => meal.mealType === type)
      return acc
    },
    {} as Record<MealType, MealEntry[]>,
  )

  const kcalByType = MEAL_ORDER.reduce(
    (acc, type) => {
      acc[type] = mealsByType[type].reduce((sum, meal) => sum + (meal.calories ?? 0), 0)
      return acc
    },
    {} as Record<MealType, number>,
  )

  const toggle = (type: MealType) => {
    setOpenTypes((prev) => ({ ...prev, [type]: !prev[type] }))
  }

  return (
    <section aria-label="Mes repas" className="nutrition-v4-meals">
      <div className="nutrition-v4-meals__card">
        <ul>
          {MEAL_ORDER.map((type, index) => {
            const items = mealsByType[type]
            const kcal = kcalByType[type]
            const hasItems = items.length > 0
            const expanded = Boolean(openTypes[type]) && hasItems
            const panelId = `${baseId}-panel-${type}`
            const headerId = `${baseId}-header-${type}`
            const Icon = MEAL_ICONS[type]
            const budget =
              hasMealTargets && targetCalories > 0
                ? mealCalorieBudget(targetCalories, type, morphology)
                : 0
            const showBudget = budget > 0
            const ringProgress = showBudget ? kcal / budget : 0
            const foodsPreview = items.map((m) => m.name).join(', ')

            return (
              <li key={type} className="nutrition-v4-meal">
                {index > 0 ? <div className="nutrition-v4-meal__rule" /> : null}
                <div className="nutrition-v4-meal__row">
                  <MealProgressRing
                    progress={ringProgress}
                    Icon={Icon}
                    showBudget={showBudget && hasItems}
                  />

                  {hasItems ? (
                    <button
                      type="button"
                      id={headerId}
                      data-meal-toggle={type}
                      onClick={() => toggle(type)}
                      className="ios-press nutrition-v4-meal__main"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                    >
                      <span className="nutrition-v4-meal__title-row">
                        <span className="nutrition-v4-meal__title">{MEAL_ROW_LABELS[type]}</span>
                        <ChevronDown
                          className={`nutrition-v4-meal__chevron ${expanded ? 'is-open' : ''}`}
                          strokeWidth={2.25}
                          aria-hidden
                        />
                      </span>
                      {hideNutritionNumbers ? (
                        <span className="nutrition-v4-meal__kcal tabular-nums">
                          {items.length} aliment{items.length > 1 ? 's' : ''}
                        </span>
                      ) : showBudget ? (
                        <span className="nutrition-v4-meal__kcal tabular-nums">
                          <StaticKcalNumber value={kcal} /> / {Math.round(budget)} kcal
                        </span>
                      ) : (
                        <span className="nutrition-v4-meal__kcal tabular-nums">
                          <StaticKcalNumber value={kcal} /> kcal
                        </span>
                      )}
                      {foodsPreview ? (
                        <span className="nutrition-v4-meal__foods">{foodsPreview}</span>
                      ) : null}
                    </button>
                  ) : (
                    <div className="nutrition-v4-meal__main">
                      <span className="nutrition-v4-meal__title-row">
                        <span className="nutrition-v4-meal__title">{MEAL_ROW_LABELS[type]}</span>
                        <ChevronDown
                          className="nutrition-v4-meal__chevron"
                          strokeWidth={2.25}
                          aria-hidden
                        />
                      </span>
                      {hideNutritionNumbers ? null : showBudget ? (
                        <span className="nutrition-v4-meal__kcal tabular-nums">
                          0 / {Math.round(budget)} kcal
                        </span>
                      ) : (
                        <span className="nutrition-v4-meal__kcal tabular-nums">
                          <StaticKcalNumber value={0} /> kcal
                        </span>
                      )}
                      <span className="nutrition-v4-meal__foods">Rien de noté</span>
                    </div>
                  )}

                  {hideAdd ? null : (
                    <button
                      type="button"
                      data-meal-add={type}
                      onClick={(e) => {
                        e.stopPropagation()
                        onAddMeal(type)
                      }}
                      className={`ios-press nutrition-v4-meal__add ${hasItems ? 'is-filled' : ''}`}
                      aria-label={`Ajouter un aliment · ${MEAL_ROW_LABELS[type]}`}
                    >
                      <Plus className="h-5 w-5" strokeWidth={2.25} />
                    </button>
                  )}
                </div>

                {hasItems ? (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={headerId}
                    hidden={!expanded}
                    className="motion-reduce:transition-none"
                  >
                    <ul className="nutrition-v4-meal__panel" data-meal-panel={type}>
                      {items.map((meal) => {
                        const portion = formatMealPortionLabel(meal)
                        return (
                          <li key={meal.id}>
                            <button
                              type="button"
                              onClick={() => onEditMeal?.(meal)}
                              className="ios-press nutrition-v4-meal__item"
                              aria-label={`Modifier ${meal.name}`}
                            >
                              <span className="nutrition-v4-meal__item-name">{meal.name}</span>
                              <span className="nutrition-v4-meal__item-meta">
                                {hideNutritionNumbers
                                  ? portion ?? ''
                                  : meal.calories == null
                                    ? (portion ?? '')
                                    : `${Math.round(meal.calories).toLocaleString('fr-FR')} kcal${
                                        portion ? ` · ${portion}` : ''
                                      }`}
                                {meal.syncRejected ? (
                                  <span
                                    className="nutrition-v4-meal__sync-fail"
                                    data-meal-sync-rejected
                                  >
                                    Pas enregistré
                                  </span>
                                ) : null}
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
