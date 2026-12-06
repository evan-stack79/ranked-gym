import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { RootErrorBoundary } from './components/ui/RootErrorBoundary.tsx'
import { AppColdLaunch } from './components/brand/AppColdLaunch.tsx'
import { ColdLaunchAccueilFixture } from './fixtures/ColdLaunchAccueilFixture.tsx'
import { NutritionUxFixture } from './fixtures/NutritionUxFixture.tsx'
import { AuthWelcomeLoggedInFixture } from './fixtures/AuthWelcomeLoggedInFixture.tsx'
import { AuthWelcomeSheetFixture } from './fixtures/AuthWelcomeSheetFixture.tsx'
import { NutritionAiErrorFixture } from './fixtures/NutritionAiErrorFixture.tsx'
import { TrainUxFixture } from './fixtures/TrainUxFixture.tsx'
import { TrainScreenUI } from './components/training/TrainScreenUI.tsx'
import { GymCrowdFixture } from './fixtures/GymCrowdFixture.tsx'
import { HomeScreenFixture } from './fixtures/HomeScreenFixture.tsx'
import { SleepCardFixture } from './fixtures/SleepCardFixture.tsx'
import { SleepProfileFixture } from './fixtures/SleepProfileFixture.tsx'
import { WaterGoalFixture } from './fixtures/WaterGoalFixture.tsx'
import { WaterSettingsBv2Fixture } from './fixtures/WaterSettingsBv2Fixture.tsx'
import HydrationV2Fixture from './fixtures/HydrationV2Fixture.tsx'
import HydrationV3Fixture from './fixtures/HydrationV3Fixture.tsx'
import { HeightWeightFixture } from './fixtures/HeightWeightFixture.tsx'
import { InscriptionFixture } from './fixtures/InscriptionFixture.tsx'
import { AddFoodScreenFixture } from './fixtures/AddFoodScreenFixture.tsx'
import { CreneauV9Fixture } from './fixtures/CreneauV9Fixture.tsx'
import { CreneauLayoutFixture } from './fixtures/CreneauLayoutFixture.tsx'
import { TrainV2Fixture } from './fixtures/TrainV2Fixture.tsx'
import { YourDataMealsEraseFixture } from './fixtures/YourDataMealsEraseFixture.tsx'
import { LegalDocumentScreen } from './components/legal/LegalDocumentScreen.tsx'
import { legalKindFromPath } from './components/legal/legalRoutes.ts'
import { ConvexClientProvider } from './lib/ConvexClientProvider.tsx'
import { initSecureAuthStorage } from './services/secureAuthStorage'
import { initSecureLocalStore } from './services/secureLocalStore'
import { getActiveAuthBackend } from './backend/authFeatureFlag.ts'
import { ConvexResetPasswordScreen } from './components/auth/ConvexResetPasswordScreen.tsx'

function requireRoot(): HTMLElement {
  const el = document.getElementById('root')
  if (!el) {
    throw new Error('Élément #root introuvable dans index.html')
  }
  return el
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function renderBootError(rootEl: HTMLElement, error: unknown) {
  rootEl.innerHTML = ''
  const panel = document.createElement('div')
  panel.setAttribute('role', 'alert')
  panel.setAttribute('data-boot-error-message', '1')
  panel.style.cssText =
    'min-height:100vh;background:#000000;color:#FF0702;font:800 18px/1.5 system-ui,sans-serif;padding:32px 20px;overflow-wrap:anywhere;'
  panel.textContent = `Erreur au démarrage : ${errorMessage(error)}`
  rootEl.appendChild(panel)
}

const rootEl = requireRoot()
const QA_FIXTURES_ENABLED =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_QA_FIXTURES === 'true'

/** TEMP: expose Train UI maquette on workers.dev / prod for phone QA. Remove after review. */
const TRAIN_UI_FIXTURE_ENABLED = true

function resolveBootTree() {
  if (typeof window === 'undefined') return <App />
  const path = window.location.pathname
  if (path === '/auth/reset-password' && getActiveAuthBackend() === 'convex') {
    return <ConvexResetPasswordScreen />
  }
  if (QA_FIXTURES_ENABLED && path === '/auth-reset-fixture') return <ConvexResetPasswordScreen />
  const legal = legalKindFromPath(path)
  if (legal) return <LegalDocumentScreen kind={legal} />
  if (QA_FIXTURES_ENABLED && path === '/accueil-fixture') return <ColdLaunchAccueilFixture />
  if (QA_FIXTURES_ENABLED && path === '/nutrition-fixture') return <NutritionUxFixture />
  if (QA_FIXTURES_ENABLED && path === '/add-food-fixture') return <AddFoodScreenFixture />
  if (QA_FIXTURES_ENABLED && path === '/your-data-meals-fixture') return <YourDataMealsEraseFixture />
  if (QA_FIXTURES_ENABLED && path === '/water-goal-fixture') return <WaterGoalFixture />
  if (QA_FIXTURES_ENABLED && path === '/water-settings-bv2-fixture')
    return <WaterSettingsBv2Fixture />
  if (QA_FIXTURES_ENABLED && path === '/hydration-v2-fixture') return <HydrationV2Fixture />
  if (QA_FIXTURES_ENABLED && path === '/hydration-v3-fixture') return <HydrationV3Fixture />
  if (QA_FIXTURES_ENABLED && path === '/height-weight-fixture') return <HeightWeightFixture />
  if (QA_FIXTURES_ENABLED && path === '/inscription-fixture') return <InscriptionFixture />
  if (QA_FIXTURES_ENABLED && path === '/train-fixture') return <TrainUxFixture />
  if ((QA_FIXTURES_ENABLED || TRAIN_UI_FIXTURE_ENABLED) && path === '/train-ui-fixture')
    return <TrainScreenUI />
  if (QA_FIXTURES_ENABLED && path === '/gym-crowd-fixture') return <GymCrowdFixture />
  if (QA_FIXTURES_ENABLED && path === '/home-ui-fixture') return <HomeScreenFixture />
  if (QA_FIXTURES_ENABLED && path === '/sleep-card-fixture') return <SleepCardFixture />
  if (QA_FIXTURES_ENABLED && path === '/sleep-profile-fixture') return <SleepProfileFixture />
  if (QA_FIXTURES_ENABLED && path === '/nutrition-ai-error-fixture') return <NutritionAiErrorFixture />
  if (QA_FIXTURES_ENABLED && path === '/auth-welcome-logged-in-fixture')
    return <AuthWelcomeLoggedInFixture />
  if (QA_FIXTURES_ENABLED && path === '/auth-welcome-sheet-fixture') return <AuthWelcomeSheetFixture />
  if (QA_FIXTURES_ENABLED && path === '/creneau-v9-fixture') return <CreneauV9Fixture />
  if (QA_FIXTURES_ENABLED && path === '/creneau-layout-fixture') return <CreneauLayoutFixture />
  if (QA_FIXTURES_ENABLED && path === '/train-v2-fixture') return <TrainV2Fixture />
  return <App />
}

function isColdLaunchPath() {
  if (typeof window === 'undefined') return true
  const path = window.location.pathname
  if (legalKindFromPath(path)) return false
  if (path === '/auth/reset-password') return false
  if (QA_FIXTURES_ENABLED && path === '/auth-reset-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/nutrition-ai-error-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/auth-welcome-sheet-fixture') return false
  // Motion / UX fixtures skip cold-launch gate for clean capture demos
  if (QA_FIXTURES_ENABLED && path === '/accueil-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/nutrition-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/add-food-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/water-goal-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/water-settings-bv2-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/hydration-v2-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/hydration-v3-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/height-weight-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/inscription-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/train-fixture') return false
  if ((QA_FIXTURES_ENABLED || TRAIN_UI_FIXTURE_ENABLED) && path === '/train-ui-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/gym-crowd-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/home-ui-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/sleep-card-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/sleep-profile-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/creneau-v9-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/creneau-layout-fixture') return false
  if (QA_FIXTURES_ENABLED && path === '/train-v2-fixture') return false
  return true
}

async function boot() {
  try {
    await initSecureAuthStorage()
    await initSecureLocalStore()
  } catch (error) {
    /* least-bad web fallback already used by storage adapters */
    console.error('[boot] secure storage initialization failed', error)
  }

  try {
    const { configureNativeStatusBar } = await import('./native/statusBar.ts')
    await configureNativeStatusBar()
  } catch (error) {
    console.warn('[boot] status bar configure skipped', error)
  }

  try {
    const tree = resolveBootTree()
    createRoot(rootEl).render(
      <StrictMode>
        <RootErrorBoundary>
          <ConvexClientProvider>
            {isColdLaunchPath() ? <AppColdLaunch>{tree}</AppColdLaunch> : tree}
          </ConvexClientProvider>
        </RootErrorBoundary>
      </StrictMode>,
    )
  } catch (error) {
    console.error('[boot] application initialization failed', error)
    renderBootError(rootEl, error)
  }
}

void boot()
