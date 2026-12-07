import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type TouchEvent } from 'react'
import { Ellipsis, Flame, Pencil, RotateCcw, ScanBarcode, Search, Sparkles, Trash2, X } from 'lucide-react'
import type { BodyMorphology, CalorieProfile, MealEntry, MealType } from '../../types/nutrition'
import { MEAL_TYPE_LABELS } from '../../utils/calories'
import {
  addMealToDate,
  getJournalForDate,
  getMealJournal,
  removeMealFromDate,
  saveJournalForDate,
  updateMealOnDate,
} from '../../services/nutritionStorage'
import { getNutritionTarget, hasMealTargets } from '../../services/nutritionActivity'
import { isCalorieGoalEnabled } from '../../backend/calorieGoalFeatureFlag'
import { isFoodAddV3Enabled } from '../../backend/foodAddV3FeatureFlag'
import {
  canAccessFoodAdd,
  canAccessFoodAddV3,
  canShowMealJournal,
  needsAgePrompt,
} from '../../services/foodAddAccess'
import { AgeRequiredPrompt } from './AgeRequiredPrompt'
import { readHealthDeclarations } from '../../services/nutritionSafetyRules'
import { isConvexDomainActive } from '../../backend/adapter'
import {
  addFoodSnapshotViaConvex,
  checkFoodAddAccessViaConvex,
} from '../../services/convexNutritionService'
import type { FoodAddV3Selection } from './AddFoodScreenV3'
import { M_CAL_2, M_INFO_1 } from '../../content/safetyCopy'
import { NeedToTalkScreen } from '../settings/NeedToTalkScreen'
import { SafetyNote } from './SafetyNote'
import {
  WATER_GOAL_CHANGED_EVENT,
} from '../../utils/userWaterGoal'
import {
  listPersonalFoods,
  mapAccessError,
  mapFoodAddQuantityError,
  searchOpenFoodFacts,
  setPersonalFoodFavorite,
  type OpenFoodFactsProduct,
  type OpenFoodFactsSearchHit,
} from '../../services/alimentsService'
import {
  foodAddQuantityUserMessage,
  formatGramsCountLabel,
  formatPiecesCountLabel,
  validateFoodQuantity,
} from '../../../convex/lib/foodAddQuantity'
import { useAuth } from '../../context/AuthContext'
import { NutritionCalorieRing } from './NutritionCalorieRing'
import { NutritionCalendarSheet } from './NutritionCalendarSheet'
import { NutritionMacrosRow } from './NutritionMacrosRow'
import { HydrationPanel } from '../hydration/HydrationPanel'
import { WaterSettingsSheet } from '../hydration/WaterSettingsSheet'
import type { NutritionQuickActionId } from './NutritionQuickActions'
import { formatMealPortionLabel, NutritionDayMealsCard } from './NutritionDayMealsCard'
import { NutritionPlanCard } from './NutritionPlanCard'
import { WeightPaceCard } from './WeightPaceCard'
import { MealBudgetsCard } from './MealBudgetsCard'
import { BarcodeScanner } from './BarcodeScanner'
import { ScannedProductSheet } from './ScannedProductSheet'
import { EditMealSheet } from './EditMealSheet'
import {
  MealPhotoAnalyzer,
  type MealPhotoAnalyzerHandle,
} from './MealPhotoAnalyzer'
import { AddFoodScreenV3 } from './AddFoodScreenV3'
import { AddFoodScreenLegacy } from './AddFoodScreenLegacy'
import { IosSheet } from '../ui/IosSheet'
import { SectionSkeleton } from '../ui/AppBootScreen'
import { BlurInText, Reveal } from '../motion'
import {
  dateFromKey,
  formatNutritionDate,
  shiftDateKey,
} from '../../utils/nutritionDate'
import { todayKey } from '../../utils/calories'
import { persistScannedProductSelection } from './persistScannedProductSelection'
import {
  primaryOffTagForCategory,
  type FoodCategoryId,
} from '../../utils/foodCategories'
import {
  buildFoodNutritionSnapshot,
  mealEntryFromSnapshot,
} from '../../utils/foodJournalSnapshot'

type DashboardToast = {
  message: string
  variant: 'success' | 'error'
  actionLabel?: string
  onAction?: () => void
}


function nutritionHeaderDate(dateKey: string): string {
  const raw = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(dateFromKey(dateKey))
  return raw.toLocaleUpperCase('fr-FR')
}

function shortAddDateLabel(dateKey: string): string {
  const today = todayKey()
  if (dateKey === today) return 'Aujourd’hui'
  if (dateKey === shiftDateKey(today, -1)) return `Hier, ${formatNutritionDate(dateKey)}`
  return formatNutritionDate(dateKey)
}

interface NutritionDashboardProps {
  profile: CalorieProfile
  onChangeProfile: (profile: CalorieProfile) => void
  onOpenSetup: () => void
}

export function NutritionDashboard({
  profile,
  onChangeProfile,
  onOpenSetup,
}: NutritionDashboardProps) {
  const { user, requireAuth, profile: authProfile } = useAuth()
  const [tick, setTick] = useState(0)
  const [meals, setMeals] = useState<MealEntry[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [showNeedToTalk, setShowNeedToTalk] = useState(false)
  const [waterSettingsOpen, setWaterSettingsOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [journalDetailOpen, setJournalDetailOpen] = useState(false)
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey)
  const [calendarOpen, setCalendarOpen] = useState(false)

  const [showForm, setShowForm] = useState(false)
  /** V3 only — age prompt before Ajouter un aliment (never when flag OFF). */
  const [showV3AgeGate, setShowV3AgeGate] = useState(false)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [scannedProduct, setScannedProduct] = useState<OpenFoodFactsProduct | null>(null)
  const [editingMeal, setEditingMeal] = useState<MealEntry | null>(null)
  const [pendingMealType, setPendingMealType] = useState<MealType | null>(null)
  const [name, setName] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [calories, setCalories] = useState(350)
  const [proteinG, setProteinG] = useState<number | ''>('')
  const [carbsG, setCarbsG] = useState<number | ''>('')
  const [fatG, setFatG] = useState<number | ''>('')
  const [manualGrams, setManualGrams] = useState<number | ''>('')
  const [mealType, setMealType] = useState<MealType>('lunch')
  const [serverFoodAddDenied, setServerFoodAddDenied] = useState(false)
  const [searchHits, setSearchHits] = useState<OpenFoodFactsSearchHit[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [foodCategory, setFoodCategory] = useState<FoodCategoryId>('all')
  const [toast, setToast] = useState<DashboardToast | null>(null)
  const photoRef = useRef<MealPhotoAnalyzerHandle>(null)
  const journalRef = useRef<HTMLDivElement>(null)
  const swipeStart = useRef<{ x: number; y: number } | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const followTodayRef = useRef(true)

  const showToast = useCallback((message: string, variant: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current != null) window.clearTimeout(toastTimerRef.current)
    setToast({ message, variant })
    toastTimerRef.current = window.setTimeout(
      () => setToast(null),
      variant === 'error' ? 5200 : 3400,
    )
  }, [])

  const showUndoToast = useCallback((message: string, onUndo: () => void) => {
    if (toastTimerRef.current != null) window.clearTimeout(toastTimerRef.current)
    setToast({
      message,
      variant: 'success',
      actionLabel: 'Annuler',
      onAction: () => {
        onUndo()
        setToast(null)
        if (toastTimerRef.current != null) window.clearTimeout(toastTimerRef.current)
      },
    })
    toastTimerRef.current = window.setTimeout(() => setToast(null), 5000)
  }, [])

  useEffect(() => {
    setMeals(getJournalForDate(selectedDateKey).meals)
    setHydrated(true)
  }, [selectedDateKey])

  useEffect(() => {
    const sync = () => {
      const today = todayKey()
      if (followTodayRef.current && selectedDateKey !== today) {
        setSelectedDateKey(today)
        return
      }
      setMeals(getJournalForDate(selectedDateKey).meals)
      setTick((n) => n + 1)
    }
    window.addEventListener('ranked-gym:backup-restored', sync)
    window.addEventListener('ranked-gym:water-changed', sync)
    window.addEventListener(WATER_GOAL_CHANGED_EVENT, sync)
    window.addEventListener('ranked-gym:profile-changed', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.removeEventListener('ranked-gym:backup-restored', sync)
      window.removeEventListener('ranked-gym:water-changed', sync)
      window.removeEventListener(WATER_GOAL_CHANGED_EVENT, sync)
      window.removeEventListener('ranked-gym:profile-changed', sync)
      window.removeEventListener('focus', sync)
    }
  }, [selectedDateKey])

  useEffect(() => {
    if (!showForm) {
      setSearchHits([])
      setSearchError(null)
      setSearchLoading(false)
      return
    }

    const term = searchQuery.trim()
    const categoryTag = primaryOffTagForCategory(foodCategory)
    const needsRemote = term.length >= 2 || Boolean(categoryTag)

    if (!needsRemote) {
      setSearchError(null)
      setSearchLoading(false)
      let cancelled = false
      void listPersonalFoods({ limit: 12 })
        .then((items) => {
          if (cancelled) return
          setSearchHits(
            items.map((item) => ({
              barcode: item.barcode || item.foodKey,
              nom: item.nom,
              brands: item.brands ?? '',
              calories: item.calories,
              proteines: item.proteines,
              glucides: item.glucides,
              lipides: item.lipides,
              imageUrl: item.imageUrl,
              servingSize: null,
              categoriesTags: [],
              provenance: item.provenance,
              fetchedAt: item.fetchedAt,
              foodKey: item.foodKey,
              isFavorite: item.isFavorite,
            })),
          )
        })
        .catch(() => {
          if (cancelled) return
          setSearchHits([])
        })
      return () => {
        cancelled = true
      }
    }

    const controller = new AbortController()
    setSearchLoading(true)
    setSearchError(null)

    const timer = window.setTimeout(() => {
      void searchOpenFoodFacts(term, controller.signal, { categoryTag })
        .then((hits) => {
          if (controller.signal.aborted) return
          setSearchHits(hits)
        })
        .catch((err) => {
          if (controller.signal.aborted) return
          if (err instanceof DOMException && err.name === 'AbortError') return
          setSearchHits([])
          setSearchError('Recherche ratée. Réessaie.')
        })
        .finally(() => {
          if (!controller.signal.aborted) setSearchLoading(false)
        })
    }, term.length >= 2 ? 500 : 120)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [searchQuery, showForm, foodCategory])

  const nutrition = useMemo(() => {
    void tick
    return getNutritionTarget(profile)
  }, [profile, tick])

  const declarations = useMemo(() => readHealthDeclarations(profile), [profile])
  const calorieGoalEnabled = isCalorieGoalEnabled()
  const allowGoalSetup =
    calorieGoalEnabled &&
    !declarations.eatingDisorder &&
    !declarations.diabetes &&
    !declarations.pregnancy &&
    !declarations.breastfeeding &&
    !nutrition.showCalorieGoal
  const calorieLockReason = !calorieGoalEnabled
    ? ('flag_off' as const)
    : declarations.eatingDisorder
      ? ('tca' as const)
      : declarations.diabetes || declarations.pregnancy || declarations.breastfeeding
        ? ('health' as const)
        : ('none' as const)

  const totals = useMemo(() => {
    return meals.reduce(
      (acc, meal) => ({
        // Affichage agrégé : null local ne compte pas (pas d’invention à l’écriture).
        calories: acc.calories + (meal.calories ?? 0),
        protein: acc.protein + (meal.proteinG ?? 0),
        carbs: acc.carbs + (meal.carbsG ?? 0),
        fat: acc.fat + (meal.fatG ?? 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    )
  }, [meals])

  const targetCalories = nutrition.targetCalories
  const mealTargetsActive = hasMealTargets(nutrition)
  const remainingCalories = targetCalories > 0 ? targetCalories - totals.calories : 0
  const calorieProgress =
    targetCalories > 0 ? totals.calories / targetCalories : 0

  const dataDateKeys = useMemo(() => Object.keys(getMealJournal()), [tick])

  const resetForm = () => {
    setName('')
    setSearchQuery('')
    setCalories(350)
    setProteinG('')
    setCarbsG('')
    setFatG('')
    setManualGrams('')
    setSearchHits([])
    setSearchError(null)
    setSearchLoading(false)
    setFoodCategory('all')
    setShowForm(false)
  }

  const foodAddV3 = isFoodAddV3Enabled()
  // V3 : TCA même si healthAnswer prefer_not/none. OFF : legacy inchangé.
  const foodAddAllowed = foodAddV3
    ? canAccessFoodAddV3(profile) && !serverFoodAddDenied
    : canAccessFoodAdd(profile)
  const showMealJournal = foodAddV3
    ? canAccessFoodAddV3(profile)
    : canShowMealJournal(profile)

  const openAddFood = (type?: MealType) => {
    if (type) {
      setMealType(type)
      setPendingMealType(type)
    } else {
      setPendingMealType(null)
    }
    // V3 only: ask for age before opening Ajouter un aliment (flag OFF → nothing new).
    if (foodAddV3 && needsAgePrompt(profile)) {
      setShowV3AgeGate(true)
      return
    }
    if (!foodAddAllowed) return
    if (foodAddV3 && isConvexDomainActive() && user) {
      void checkFoodAddAccessViaConvex()
        .then((access) => {
          if (!access.ok) {
            setServerFoodAddDenied(true)
            showToast('Connecte-toi pour ajouter un repas.', 'error')
            return
          }
          setServerFoodAddDenied(false)
          setShowForm(true)
        })
        .catch(() => {
          // Hors ligne / session : ouvrir quand même ; l’écriture serveur refusera si besoin.
          setShowForm(true)
        })
      return
    }
    setShowForm(true)
  }

  const handleValidateFoodSelection = (
    items: FoodAddV3Selection[] | OpenFoodFactsSearchHit[],
  ) => {
    if (!foodAddAllowed) {
      showToast('Connecte-toi pour ajouter un repas.', 'error')
      return
    }
    const type = pendingMealType ?? mealType
    // Legacy path (hits bruts) : mealId créé plus bas. V3 Selection apporte déjà les ids.
    const selections: Array<
      Omit<FoodAddV3Selection, 'mealId' | 'selectionEventId'> & {
        mealId?: string
        selectionEventId?: string
      }
    > = Array.isArray(items) && items.length > 0 && 'hit' in items[0]!
      ? (items as FoodAddV3Selection[])
      : (items as OpenFoodFactsSearchHit[]).map((hit) => ({
          hit,
          unit: 'g' as const,
          grams: undefined,
        }))

    void (async () => {
      let journal = getJournalForDate(selectedDateKey)
      let added = 0
      for (const sel of selections) {
        const hit = sel.hit
        const snapshot = buildFoodNutritionSnapshot(hit)
        if (sel.unit === 'pieces' && sel.pieces != null) {
          snapshot.grams = undefined
          snapshot.portionLabel =
            sel.portionLabel?.trim() || formatPiecesCountLabel(sel.pieces)
        } else if (sel.grams != null) {
          snapshot.grams = sel.grams
          snapshot.portionLabel =
            sel.portionLabel?.trim() || formatGramsCountLabel(sel.grams)
        }
        // PC-07 : mealId fourni par l’écran (une fois), pas regeneré ici.
        const mealId = sel.mealId || crypto.randomUUID()
        const selectionEventId = sel.selectionEventId || crypto.randomUUID()
        const entry = {
          ...mealEntryFromSnapshot(snapshot, type),
          id: mealId,
          grams: sel.grams,
          pieces: sel.pieces,
          portionLabel: snapshot.portionLabel,
          entrySource: foodAddV3 ? ('v3' as const) : undefined,
          selectionEventId: foodAddV3 ? selectionEventId : undefined,
          // V3 : null si inconnu (jamais || 0). OFF : legacy inchangé.
          calories: foodAddV3
            ? sel.hit.calories == null
              ? null
              : snapshot.calories
            : snapshot.calories,
          proteinG: foodAddV3
            ? sel.hit.proteines == null
              ? null
              : snapshot.proteinG
            : snapshot.proteinG,
          carbsG: foodAddV3
            ? sel.hit.glucides == null
              ? null
              : snapshot.carbsG
            : snapshot.carbsG,
          fatG: foodAddV3
            ? sel.hit.lipides == null
              ? null
              : snapshot.fatG
            : snapshot.fatG,
        }

        // B111-14 / PC-06 : V3 en ligne — serveur d’abord ; refus → rien en local.
        if (foodAddV3 && isConvexDomainActive() && user) {
          try {
            await addFoodSnapshotViaConvex({
              mealId,
              dateKey: selectedDateKey,
              mealType: type,
              name: snapshot.name,
              portionLabel: snapshot.portionLabel,
              offCode: snapshot.offCode,
              imageUrl: snapshot.imageStorageId ? snapshot.imageUrl : undefined,
              imageStorageId: snapshot.imageStorageId as never,
              grams: sel.unit === 'pieces' ? undefined : (sel.grams ?? snapshot.grams),
              pieces: sel.pieces,
              selectionEventId,
              updatedAt: snapshot.updatedAt,
            })
          } catch (error: unknown) {
            const qtyMsg = mapFoodAddQuantityError(error)
            if (qtyMsg) showToast(qtyMsg, 'error')
            else {
              const access = mapAccessError(error)
              if (access) showToast(access.message, 'error')
              else showToast('Pas ajouté. Réessaie.', 'error')
            }
            continue
          }
          void persistScannedProductSelection(hit, user.id, (message) => {
            showToast(message, 'error')
          })
        } else if (user) {
          void persistScannedProductSelection(hit, user.id, (message) => {
            showToast(message, 'error')
          })
        }

        journal = addMealToDate(selectedDateKey, entry)
        added += 1
      }
      setMeals(journal.meals)
      setTick((n) => n + 1)
      setPendingMealType(null)
      resetForm()
      setJournalDetailOpen(true)
      if (added > 0) {
        showToast(added === 1 ? 'Ajouté !' : `${added} ajoutés !`)
      }
    })()
  }

  const selectDate = (dateKey: string) => {
    followTodayRef.current = dateKey === todayKey()
    setSelectedDateKey(dateKey)
    setJournalDetailOpen(false)
  }

  const handleDaySwipeStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.changedTouches[0]
    swipeStart.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleDaySwipeEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = swipeStart.current
    swipeStart.current = null
    if (!start) return
    const touch = event.changedTouches[0]
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) < 56 || Math.abs(dx) <= Math.abs(dy) * 1.2) return
    selectDate(shiftDateKey(selectedDateKey, dx < 0 ? 1 : -1))
  }

  const openScanner = (forMeal?: MealType) => {
    if (!foodAddAllowed) return
    if (forMeal) {
      setPendingMealType(forMeal)
      setMealType(forMeal)
    } else {
      setPendingMealType(null)
    }
    requireAuth(() => {
      setScannerOpen(true)
    })
  }

  const handleScannedProduct = useCallback(
    (product: OpenFoodFactsProduct) => {
      setScannerOpen(false)
      setScannedProduct(product)
      if (user) {
        void persistScannedProductSelection(product, user.id, (message) => {
          showToast(message, 'error')
        })
      }
    },
    [showToast, user],
  )

  const handleScanSave = (entry: {
    name: string
    mealType: MealType
    calories: number
    proteinG: number | null
    carbsG: number | null
    fatG: number | null
    grams: number
    pieces?: number
  }) => {
    if (!foodAddAllowed) {
      showToast('Connecte-toi pour ajouter un repas.', 'error')
      return
    }
    try {
      const journal = addMealToDate(selectedDateKey, {
        name: entry.name,
        mealType: entry.mealType,
        calories: entry.calories,
        proteinG: entry.proteinG ?? undefined,
        carbsG: entry.carbsG ?? undefined,
        fatG: entry.fatG ?? undefined,
        grams: entry.grams,
        pieces: entry.pieces,
      })
      const added = journal.meals[0]
      setMeals(journal.meals)
      setTick((n) => n + 1)
      setScannedProduct(null)
      setPendingMealType(null)
      resetForm()
      showUndoToast(
        foodAddV3
          ? `Ajouté au ${MEAL_TYPE_LABELS[entry.mealType]}`
          : `Ajouté au ${MEAL_TYPE_LABELS[entry.mealType]} · ${entry.calories} kcal`,
        () => {
          const next = removeMealFromDate(selectedDateKey, added.id)
          setMeals(next.meals)
          setTick((n) => n + 1)
        },
      )
    } catch {
      showToast('Pas ajouté. Réessaie.', 'error')
    }
  }

  const handleAdd = (event: FormEvent) => {
    event.preventDefault()
    if (!foodAddAllowed) {
      showToast('Connecte-toi pour ajouter un repas.', 'error')
      return
    }
    const trimmed = name.trim()
    // V3 court : name (+ quantité) suffit — ne pas exiger calories > 0.
    if (!trimmed) return
    if (!foodAddV3 && calories <= 0) return

    if (foodAddV3) {
      const qty = validateFoodQuantity({ unit: 'g', value: manualGrams })
      if (!qty.ok) {
        showToast(foodAddQuantityUserMessage(qty.reason, qty.unit), 'error')
        return
      }
    }

    const grams =
      foodAddV3 && typeof manualGrams === 'number' && Number.isFinite(manualGrams)
        ? manualGrams
        : undefined

    const journal = addMealToDate(selectedDateKey, {
      name: trimmed,
      mealType,
      calories: foodAddV3 ? null : Math.round(calories),
      proteinG: foodAddV3 ? null : proteinG === '' ? undefined : Number(proteinG),
      carbsG: foodAddV3 ? null : carbsG === '' ? undefined : Number(carbsG),
      fatG: foodAddV3 ? null : fatG === '' ? undefined : Number(fatG),
      grams,
      portionLabel: grams != null ? `${grams} g` : undefined,
    })
    setMeals(journal.meals)
    setTick((n) => n + 1)
    resetForm()
  }

  const handleRemove = (id: string) => {
    const snapshot = getJournalForDate(selectedDateKey)
    const journal = removeMealFromDate(selectedDateKey, id)
    setMeals(journal.meals)
    setTick((n) => n + 1)
    setEditingMeal(null)
    showUndoToast('Supprimé', () => {
      saveJournalForDate(snapshot)
      setMeals(snapshot.meals)
      setTick((n) => n + 1)
    })
  }

  const handleEditSave = (mealId: string, patch: Partial<MealEntry>) => {
    if (!foodAddAllowed) {
      showToast('Connecte-toi pour changer ça.', 'error')
      return
    }
    // Strict V3 seulement si la ligne est déjà marquée (jamais ?? 'v3').
    const current = meals.find((m) => m.id === mealId)
    const strictV3Row =
      current?.entrySource === 'v3' || patch.entrySource === 'v3'
    if (strictV3Row && patch.grams != null) {
      const checked = validateFoodQuantity({ unit: 'g', value: patch.grams })
      if (!checked.ok) {
        showToast(foodAddQuantityUserMessage(checked.reason, checked.unit), 'error')
        return
      }
      if (checked.unit !== 'g') return
      patch = {
        ...patch,
        grams: checked.grams,
        portionLabel: formatGramsCountLabel(checked.grams),
        pieces: undefined,
        entrySource: current?.entrySource ?? patch.entrySource,
      }
    }

    // Local d’abord ; la file renvoie (quantityRules via entrySource). PC-08 : hors ligne
    // = erreur passagère dans la file — jamais toast « refusée par le serveur » ici.
    const journal = updateMealOnDate(selectedDateKey, mealId, patch)
    setMeals(journal.meals)
    setTick((n) => n + 1)
    setEditingMeal(null)
  }

  const handleQuickAction = (id: NutritionQuickActionId) => {
    switch (id) {
      case 'scanner':
        // V3 court : pas de scanner (flag OFF → inchangé).
        if (foodAddV3) return
        openScanner()
        break
      case 'scan-ia':
        if (foodAddV3) return
        photoRef.current?.open()
        break
      case 'search':
        openAddFood()
        break
      case 'journal':
        setJournalDetailOpen(true)
        window.requestAnimationFrame(() => {
          journalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
        break
    }
  }

  const otherSafetyNotices = useMemo(
    () => nutrition.safetyNotices.filter((n) => n !== M_INFO_1 && n !== M_CAL_2),
    [nutrition.safetyNotices],
  )

  if (!hydrated) {
    return (
      <div className="flex flex-col gap-4 pt-2">
        <SectionSkeleton tall label="Repas" />
        <SectionSkeleton label="Eau" />
        <SectionSkeleton label="Repas" />
      </div>
    )
  }

  if (showNeedToTalk) {
    return <NeedToTalkScreen onBack={() => setShowNeedToTalk(false)} />
  }

  const streakDays = authProfile?.current_streak ?? 0

  return (
    <div className="nutrition-v4">
      <div className="nutrition-v4__inner">
        <header className="nutrition-v4__header">
          <div className="nutrition-v4__header-text">
            <button
              type="button"
              className="nutrition-v4__date"
              onClick={() => setCalendarOpen(true)}
              onTouchStart={handleDaySwipeStart}
              onTouchEnd={handleDaySwipeEnd}
              aria-label="Choisir une date"
            >
              {nutritionHeaderDate(selectedDateKey)}
            </button>
            <div className="nutrition-v4__title-row">
              <h1 className="nutrition-v4__title">
                <BlurInText as="span">NUTRITION</BlurInText>
              </h1>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="ios-press nutrition-v4__menu"
                aria-label="Menu repas"
              >
                <Ellipsis className="h-4 w-4" strokeWidth={2.25} />
              </button>
            </div>
          </div>
          <div className="nutrition-v4__streak" aria-label={`Série ${streakDays} jours`}>
            <Flame className="nutrition-v4__streak-icon" strokeWidth={2.25} aria-hidden />
            <span className="nutrition-v4__streak-value tabular-nums">{streakDays} J</span>
          </div>
        </header>

        <div
          onTouchStart={handleDaySwipeStart}
          onTouchEnd={handleDaySwipeEnd}
          className="touch-pan-y"
        >
          {/* Compteur kcal + macros, puis carte Eau avec vrai espacement. */}
          <div data-nutrition-calorie-block="1" className="nutrition-v4-summary">
            <Reveal>
              <NutritionCalorieRing
                remainingCalories={remainingCalories}
                consumedCalories={totals.calories}
                targetCalories={targetCalories}
                progress={calorieProgress}
                onOpenSetup={onOpenSetup}
                allowGoalSetup={allowGoalSetup}
                lockReason={calorieLockReason}
              >
                <NutritionMacrosRow
                  protein={{
                    label: 'Protéines',
                    consumedG: totals.protein,
                    targetG: nutrition.proteinG,
                    barColor: '#ff0702',
                  }}
                  carbs={{
                    label: 'Glucides',
                    consumedG: totals.carbs,
                    targetG: nutrition.carbsG,
                    barColor: '#ffffff',
                  }}
                  fat={{
                    label: 'Lipides',
                    consumedG: totals.fat,
                    targetG: nutrition.fatG,
                    barColor: '#8a8d90',
                  }}
                />
              </NutritionCalorieRing>
            </Reveal>
          </div>
          <div className="nutrition-v4-eau-wrap" data-nutrition-eau-spacer="1">
            <Reveal delayMs={60}>
              <HydrationPanel onOpenSettings={() => setWaterSettingsOpen(true)} />
            </Reveal>
          </div>
          {nutrition.showCalorieGoal ? (
            <div className="nutrition-v4-notices" data-testid="dashboard-estimation-notices">
              <p>{M_CAL_2}</p>
              {otherSafetyNotices.map((notice) => (
                <p key={notice}>{notice}</p>
              ))}
            </div>
          ) : otherSafetyNotices.length > 0 ? (
            <div className="nutrition-v4-notices" data-testid="dashboard-safety-notices">
              {otherSafetyNotices.map((notice) => (
                <p key={notice}>{notice}</p>
              ))}
            </div>
          ) : null}
          <SafetyNote onNeedToTalk={() => setShowNeedToTalk(true)} />
        </div>
        <WaterSettingsSheet
          open={waterSettingsOpen}
          onClose={() => setWaterSettingsOpen(false)}
        />

        {showMealJournal ? (
          <>
            <div className="nutrition-v4-section-head">
              <h2 className="nutrition-v4-section-head__title">REPAS</h2>
              <button
                type="button"
                className="nutrition-v4-section-head__link"
                onClick={() => setCalendarOpen(true)}
              >
                Historique
              </button>
            </div>
            <NutritionDayMealsCard
              meals={meals}
              onAddMeal={foodAddAllowed ? openAddFood : () => undefined}
              onEditMeal={foodAddAllowed ? setEditingMeal : () => undefined}
              hideAdd={!foodAddAllowed}
              hideNutritionNumbers={foodAddV3}
              hasMealTargets={mealTargetsActive}
              targetCalories={targetCalories}
              morphology={profile.morphology}
            />
          </>
        ) : null}

        <div className="nutrition-v4-section-head">
          <h2 className="nutrition-v4-section-head__title">ANALYSES</h2>
          <button
            type="button"
            className="nutrition-v4-section-head__link"
            onClick={() => setMenuOpen(true)}
          >
            Tout voir
          </button>
        </div>
        <div className="nutrition-v4-analyses">
          <div className="nutrition-v4-analyses__card">
            <p className="nutrition-v4-analyses__label">Dépense</p>
            <p className="nutrition-v4-analyses__empty">Pas encore de données</p>
          </div>
          <div className="nutrition-v4-analyses__card">
            <p className="nutrition-v4-analyses__label">Poids 7 jours</p>
            <p className="nutrition-v4-analyses__empty">Pas encore de données</p>
          </div>
        </div>

        <div ref={journalRef} className="scroll-mt-4">
          {showMealJournal && journalDetailOpen ? (
            <section className="space-y-3" aria-label="Détail">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[17px] font-semibold text-white">
                  <BlurInText as="span">Mes repas</BlurInText>
                </h2>
                <button
                  type="button"
                  onClick={() => setJournalDetailOpen(false)}
                  className="ios-press text-[12px] font-medium text-[#ACB4BA]"
                >
                  Masquer
                </button>
              </div>
              {meals.length === 0 ? (
                <p className="rounded-2xl border border-white/[0.08] bg-[#141416]/80 px-4 py-6 text-center text-[13px] text-[#ACB4BA]">
                  {foodAddV3
                    ? 'Rien mangé de noté. Cherche un aliment.'
                    : 'Rien de noté. Code-barres, photo ou recherche.'}
                </p>
              ) : (
                <ul className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141416]/92">
                  {meals.map((meal, index) => (
                    <li key={meal.id}>
                      {index > 0 ? <div className="mx-4 h-px bg-white/[0.06]" /> : null}
                      <article className="flex items-center gap-2 px-3.5 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-semibold text-white">{meal.name}</p>
                          <p className="mt-0.5 text-[12px] text-[#ACB4BA]">
                            {foodAddV3
                              ? [
                                  MEAL_TYPE_LABELS[meal.mealType],
                                  formatMealPortionLabel(meal),
                                ]
                                  .filter(Boolean)
                                  .join(' · ')
                              : meal.calories == null
                                ? // R4-01 : kcal vides → type seul (jamais « null kcal »).
                                  MEAL_TYPE_LABELS[meal.mealType]
                                : `${MEAL_TYPE_LABELS[meal.mealType]} · ${meal.calories} kcal${
                                    meal.proteinG != null ? ` · ${meal.proteinG} g P` : ''
                                  }`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingMeal(meal)}
                          className="flex h-11 w-11 items-center justify-center rounded-xl text-[#ACB4BA]"
                          aria-label="Modifier l’aliment"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(meal.id)}
                          className="flex h-11 w-11 items-center justify-center rounded-xl text-[#ACB4BA]"
                          aria-label="Supprimer le repas"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </article>
                    </li>
                  ))}
                </ul>
              )}
              {mealTargetsActive ? (
                <MealBudgetsCard
                  targetCalories={targetCalories}
                  morphology={profile.morphology}
                  meals={meals}
                />
              ) : null}
            </section>
          ) : null}
        </div>

        {advancedOpen ? (
          <div className="space-y-6 border-t border-white/8 pt-6">
            {nutrition.showCalorieGoal ? (
              <>
                <NutritionPlanCard profile={profile} onChange={onChangeProfile} />
                <WeightPaceCard profile={profile} />
              </>
            ) : null}
          </div>
        ) : null}
      </div>

      {foodAddAllowed ? (
        <div className="nutrition-v4-dock" role="group" aria-label="Raccourcis nutrition">
          <div className="nutrition-v4-dock__search">
            <button
              type="button"
              className="ios-press nutrition-v4-dock__search-main"
              onClick={() => handleQuickAction('search')}
            >
              <Search className="nutrition-v4-dock__search-icon" strokeWidth={1.85} aria-hidden />
              <span className="nutrition-v4-dock__search-label">Rechercher un aliment</span>
            </button>
            {!foodAddV3 ? (
              <button
                type="button"
                className="ios-press nutrition-v4-dock__barcode"
                aria-label="Scanner un code-barres"
                onClick={() => handleQuickAction('scanner')}
              >
                <ScanBarcode strokeWidth={1.85} aria-hidden />
              </button>
            ) : null}
          </div>
          {!foodAddV3 ? (
            <button
              type="button"
              className="ios-press nutrition-v4-dock__ai"
              onClick={() => handleQuickAction('scan-ia')}
              aria-label="Scan IA"
            >
              <Sparkles strokeWidth={2} aria-hidden />
            </button>
          ) : null}
        </div>
      ) : null}

      {!foodAddV3 ? (
        <MealPhotoAnalyzer
          ref={photoRef}
          variant="headless"
          onToast={showToast}
          onAnalyzed={(result) => {
            const journal = addMealToDate(selectedDateKey, {
              name: result.name,
              mealType: result.mealType,
              calories: result.calories,
              proteinG: result.proteines,
              carbsG: result.glucides,
              fatG: result.lipides,
            })
            setMeals(journal.meals)
            setTick((n) => n + 1)
            setJournalDetailOpen(true)
          }}
        />
      ) : null}

      {!foodAddV3 && foodAddAllowed ? (
        <BarcodeScanner
          open={scannerOpen && !showForm}
          onClose={() => setScannerOpen(false)}
          onProduct={handleScannedProduct}
        />
      ) : null}

      {foodAddV3 && showV3AgeGate ? (
        <AgeRequiredPrompt
          onAgeSubmit={(age) => {
            const next = { ...profile, age }
            onChangeProfile(next)
            setShowV3AgeGate(false)
            if (canAccessFoodAddV3(next)) {
              setShowForm(true)
            }
          }}
        />
      ) : null}

      {showForm && foodAddV3 && foodAddAllowed ? (
        <AddFoodScreenV3
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          searchLoading={searchLoading}
          searchError={searchError}
          searchHits={searchHits}
          category={foodCategory}
          onCategoryChange={setFoodCategory}
          onValidateSelection={handleValidateFoodSelection}
          name={name}
          onNameChange={setName}
          mealType={mealType}
          onMealTypeChange={setMealType}
          onSubmitManual={handleAdd}
          onClose={resetForm}
          manualGrams={manualGrams}
          onManualGramsChange={setManualGrams}
        />
      ) : null}

      {showForm && !foodAddV3 && foodAddAllowed ? (
        <AddFoodScreenLegacy
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          searchLoading={searchLoading}
          searchError={searchError}
          searchHits={searchHits}
          onSelectHit={(hit) => {
            handleScannedProduct(hit)
            setSearchQuery('')
            setSearchHits([])
          }}
          onToggleFavorite={(hit) => {
            if (!hit.foodKey) return
            requireAuth(() => {
              const next = !hit.isFavorite
              void setPersonalFoodFavorite(hit.foodKey!, next)
                .then((applied) => {
                  if (!applied) {
                    showToast('Favori pas changé. Réessaie.', 'error')
                    return
                  }
                  setSearchHits((prev) =>
                    prev.map((item) =>
                      item.foodKey === hit.foodKey ? { ...item, isFavorite: next } : item,
                    ),
                  )
                  showToast(next ? 'Ajouté aux favoris.' : 'Retiré des favoris.')
                })
                .catch(() => {
                  showToast('Favori pas changé. Réessaie.', 'error')
                })
            })
          }}
          onOpenScanner={() => openScanner()}
          scannerSlot={
            scannerOpen ? (
              <BarcodeScanner
                open={scannerOpen}
                onClose={() => setScannerOpen(false)}
                onProduct={handleScannedProduct}
              />
            ) : null
          }
          onToast={showToast}
          onPhotoAnalyzed={(result) => {
            const journal = addMealToDate(selectedDateKey, {
              name: result.name,
              mealType: result.mealType,
              calories: result.calories,
              proteinG: result.proteinG,
              carbsG: result.carbsG,
              fatG: result.fatG,
            })
            setMeals(journal.meals)
            setTick((n) => n + 1)
            resetForm()
            setJournalDetailOpen(true)
          }}
          name={name}
          onNameChange={setName}
          calories={calories}
          onCaloriesChange={setCalories}
          proteinG={proteinG}
          onProteinChange={setProteinG}
          carbsG={carbsG}
          onCarbsChange={setCarbsG}
          fatG={fatG}
          onFatChange={setFatG}
          mealType={mealType}
          onMealTypeChange={setMealType}
          onSubmitManual={handleAdd}
          onClose={resetForm}
        />
      ) : null}

      {!foodAddV3 ? (
        <ScannedProductSheet
          open={scannedProduct != null}
          product={scannedProduct}
          targetCalories={targetCalories}
          hasMealTargets={mealTargetsActive}
          morphology={profile.morphology as BodyMorphology}
          meals={meals}
          preferredMealType={pendingMealType}
          dateLabel={shortAddDateLabel(selectedDateKey)}
          onClose={() => {
            setScannedProduct(null)
            setPendingMealType(null)
          }}
          onRequestManualEntry={(product) => {
            setScannedProduct(null)
            setPendingMealType(null)
            setName(product.nom)
            setCalories(0)
            setProteinG(product.proteines ?? '')
            setCarbsG(product.glucides ?? '')
            setFatG(product.lipides ?? '')
            setShowForm(true)
          }}
          onSave={handleScanSave}
        />
      ) : null}

      <EditMealSheet
        open={editingMeal != null}
        meal={editingMeal}
        onClose={() => setEditingMeal(null)}
        onSave={handleEditSave}
        onDelete={handleRemove}
        hideNutritionNumbers={foodAddV3}
      />

      <NutritionCalendarSheet
        open={calendarOpen}
        selectedDateKey={selectedDateKey}
        dataDateKeys={dataDateKeys}
        onClose={() => setCalendarOpen(false)}
        onSelect={selectDate}
        onToday={() => selectDate(todayKey())}
      />

      <IosSheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="Repas"
        subtitle="Réglages"
      >
        <div className="space-y-2 pb-4">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false)
              onOpenSetup()
            }}
            className="ios-press flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-left"
          >
            <RotateCcw className="h-4 w-4 text-[#ACB4BA]" />
            <span className="text-[15px] font-medium text-white">Tout régler à nouveau</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false)
              setAdvancedOpen((v) => !v)
            }}
            className="ios-press flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-left"
          >
            <Ellipsis className="h-4 w-4 text-[#ACB4BA]" />
            <span className="text-[15px] font-medium text-white">
              {advancedOpen ? 'Cacher les calories' : 'Plan, rythme & jauge eau'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false)
              setJournalDetailOpen(true)
              window.requestAnimationFrame(() => {
                journalRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              })
            }}
            className="ios-press flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-left"
          >
            <span className="text-[15px] font-medium text-white">Voir le détail</span>
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="ios-press flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-[14px] text-[#ACB4BA]"
          >
            <X className="h-4 w-4" />
            Fermer
          </button>
        </div>
      </IosSheet>

      {toast ? (
        <div
          className={`fixed left-1/2 z-[120] flex max-w-[92%] -translate-x-1/2 items-center gap-3 rounded-2xl border px-4 py-3 text-[13px] font-medium shadow-lg ${
            toast.variant === 'error'
              ? 'bottom-[calc(var(--app-bottom-nav)+env(safe-area-inset-bottom,0px)+1rem)] border-[#FF453A]/40 bg-[#2C1014]/95 text-[#FF907F]'
              : 'bottom-[calc(var(--app-bottom-nav)+env(safe-area-inset-bottom,0px)+1rem)] border-white/15 bg-[#1D1F20]/95 text-white'
          }`}
          role={toast.variant === 'error' ? 'alert' : 'status'}
        >
          <span className="min-w-0 flex-1 text-left">{toast.message}</span>
          {toast.actionLabel && toast.onAction ? (
            <button
              type="button"
              onClick={toast.onAction}
              className="ios-press min-h-11 shrink-0 px-2 text-[14px] font-semibold text-[#64D2FF] underline"
            >
              {toast.actionLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
