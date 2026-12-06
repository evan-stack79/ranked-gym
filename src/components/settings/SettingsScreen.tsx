import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Dumbbell,
  EyeOff,
  FileText,
  Gift,
  HandHeart,
  Heart,
  HeartPulse,
  Info,
  LifeBuoy,
  Lock,
  LogOut,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Ruler,
  Shield,
  Trash2,
  Trophy,
  UserRound,
} from 'lucide-react'
import { isCameraHeartRateEnabled } from '../../native/cameraHeartRate'
import { Avatar } from '../ui/Avatar'
import { uploadUserAvatar } from '../../services/avatarService'
import { IosSheet } from '../ui/IosSheet'
import { DisciplinePicker } from '../discipline/DisciplinePicker'
import { AppVersionFooter } from './AppVersionFooter'
import { ProPassCard } from './ProPassCard'
import { SettingsMenuRow } from './SettingsMenuRow'
import { DeleteAccountSheet } from './DeleteAccountSheet'
import {
  disciplineFromLabel,
  getDiscipline,
  type AppDisciplineId,
} from '../../data/disciplines'
import { BETA_FEEDBACK_SETTINGS_LABEL } from '../../content/betaFeedbackCopy'
import { canOpenBetaFeedback } from '../../services/betaFeedbackAccess'
import { loadProfileStats } from '../../services/profileStats'
import { getRankFromLevel } from '../../utils/rank'
import { LEGAL_PRIVACY_PATH, LEGAL_TERMS_PATH } from '../legal/legalRoutes'

export type SettingsSheet = 'payment' | 'preferences' | 'sport' | null

export type SettingsMenuId =
  | 'personal'
  | 'privacy'
  | 'payment'
  | 'preferences'
  | 'cameraHeartRate'
  | 'needToTalk'
  | 'healthSituations'
  | 'energyInfo'
  | 'giveFeedback'
  | 'ranked'
  | 'boutiquePartenaires'
  | 'pro'
  | 'proEngagement'

interface SettingsScreenProps {
  username: string
  avatarUrl?: string | null
  email?: string
  isAuthenticated: boolean
  profileDiscipline?: string
  createdAt?: string | null
  xp?: number
  level?: number
  currentStreak?: number
  ghostModeEnabled?: boolean
  ghostSaving?: boolean
  onGhostModeChange?: (enabled: boolean) => void
  onViewProfile?: () => void
  onOpenPersonalInfo?: () => void
  onOpenSecurity?: () => void
  onOpenCameraHeartRate?: () => void
  onOpenNeedToTalk?: () => void
  onOpenHealthSituations?: () => void
  onOpenEnergyInfo?: () => void
  onOpenGiveFeedback?: () => void
  onOpenRanked?: () => void
  onOpenBoutiquePartenaires?: () => void
  onOpenPro?: () => void
  onOpenProEngagement?: () => void
  onRequireAuth?: () => void
  onTryPro?: () => void
  onDisciplineChange?: (disciplineLabel: string) => void
  onSignOut?: () => void
  showSignOut?: boolean
  userId?: string
  onAvatarUpdated?: (url: string) => void
}

function formatMemberSince(createdAt?: string | null): string | null {
  if (!createdAt) return null
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return null
  const monthYear = date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
  return `Membre depuis ${monthYear}`
}

function formatStatNumber(value: number): string {
  return Math.max(0, Math.floor(value || 0)).toLocaleString('fr-FR')
}

function SettingsToggle({
  checked,
  onChange,
  disabled = false,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  disabled?: boolean
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`settings-v2-toggle ${checked ? 'is-on' : ''}`}
    >
      <span className="settings-v2-toggle__knob" />
    </button>
  )
}

export function SettingsScreen({
  username,
  avatarUrl,
  isAuthenticated,
  profileDiscipline,
  createdAt,
  xp = 0,
  level = 1,
  currentStreak = 0,
  ghostModeEnabled = false,
  ghostSaving = false,
  onGhostModeChange,
  onViewProfile,
  onOpenPersonalInfo,
  onOpenSecurity,
  onOpenCameraHeartRate,
  onOpenNeedToTalk,
  onOpenHealthSituations,
  onOpenEnergyInfo,
  onOpenGiveFeedback,
  onOpenRanked,
  onOpenBoutiquePartenaires,
  onOpenPro,
  onOpenProEngagement,
  onRequireAuth,
  onTryPro,
  onDisciplineChange,
  onSignOut,
  showSignOut = false,
  userId,
  onAvatarUpdated,
}: SettingsScreenProps) {
  const showGiveFeedback = canOpenBetaFeedback()
  const showHeartRate = isCameraHeartRateEnabled()
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const [sheet, setSheet] = useState<SettingsSheet>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarError, setAvatarError] = useState<string | null>(null)
  const [sessionCount, setSessionCount] = useState(0)
  // TODO: brancher les préférences notifications (persistance / push).
  const [notificationsOn, setNotificationsOn] = useState(true)
  const [disciplineId, setDisciplineId] = useState<AppDisciplineId>(() =>
    disciplineFromLabel(profileDiscipline) || 'musculation',
  )

  const displayAvatarUrl = avatarPreview || avatarUrl || null
  const canEditAvatar = Boolean(userId && isAuthenticated)
  const memberSince = formatMemberSince(createdAt)
  const rankLabel = getRankFromLevel(level).label
  const disciplineLabel = getDiscipline(disciplineId).label
  const displaySessions = !isAuthenticated
    ? 0
    : Math.max(0, Math.floor(Number.isFinite(sessionCount) ? sessionCount : 0))
  const displayXp = !isAuthenticated
    ? 0
    : Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0))
  const displayStreak = !isAuthenticated
    ? 0
    : Math.max(0, Math.floor(Number.isFinite(currentStreak) ? currentStreak : 0))

  useEffect(() => {
    if (profileDiscipline) {
      setDisciplineId(disciplineFromLabel(profileDiscipline))
    }
  }, [profileDiscipline])

  useEffect(() => {
    let cancelled = false
    if (!isAuthenticated) {
      setSessionCount(0)
      return
    }
    void loadProfileStats({
      userId: userId ?? null,
      streakDays: currentStreak,
    }).then((stats) => {
      if (!cancelled) setSessionCount(stats.sessionCount)
    })
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, userId, currentStreak])

  const openAvatarPicker = () => {
    if (!canEditAvatar || avatarUploading) return
    setAvatarError(null)
    avatarInputRef.current?.click()
  }

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !userId) return

    const localPreview = URL.createObjectURL(file)
    setAvatarPreview(localPreview)
    setAvatarUploading(true)
    setAvatarError(null)

    try {
      const { publicUrl } = await uploadUserAvatar(userId, file)
      setAvatarPreview(publicUrl)
      onAvatarUpdated?.(publicUrl)
    } catch (err) {
      setAvatarPreview(null)
      setAvatarError(err instanceof Error ? err.message : 'Photo pas envoyée. Réessaie.')
    } finally {
      setAvatarUploading(false)
      URL.revokeObjectURL(localPreview)
    }
  }

  const handleTryPro = () => {
    if (!isAuthenticated) {
      onRequireAuth?.()
      return
    }
    if (onOpenPro) {
      onOpenPro()
      return
    }
    if (onTryPro) {
      onTryPro()
      return
    }
    setSheet('payment')
  }

  const openPersonal = () => {
    if (!isAuthenticated) {
      onRequireAuth?.()
      return
    }
    ;(onOpenPersonalInfo ?? onViewProfile)?.()
  }

  const openSecurity = () => {
    if (!isAuthenticated) {
      onRequireAuth?.()
      return
    }
    onOpenSecurity?.()
  }

  const requireThen = (fn?: () => void) => {
    if (!isAuthenticated) {
      onRequireAuth?.()
      return
    }
    fn?.()
  }

  return (
    <div className="settings-v2" data-testid="settings-v2">
      <div className="settings-v2-hero">
        <div className="settings-v2-hero__bg" aria-hidden>
          <img
            src="/cesar-perez_13967665_developpe-couche.jpg"
            alt=""
            className="settings-v2-hero__photo"
            draggable={false}
          />
        </div>
        <div className="settings-v2-hero__glow" aria-hidden />
        <div className="settings-v2-hero__fade" aria-hidden />

        <div className="settings-v2-hero__top">
          <button
            type="button"
            className="settings-v2-icon-btn ios-press"
            aria-label="Retour"
            onClick={() => {
              // TODO: retour hors racine Profil (déjà à la racine de l’onglet).
            }}
          >
            <ChevronLeft className="h-5 w-5 text-white" strokeWidth={2.25} />
          </button>
          <button
            type="button"
            className="settings-v2-icon-btn ios-press"
            aria-label="Plus d’options"
            onClick={() => {
              // TODO: menu contextuel Profil (…).
            }}
          >
            <MoreHorizontal className="h-5 w-5 text-white" strokeWidth={2.25} />
          </button>
        </div>

        <div className="settings-v2-hero__identity">
          <div className="relative mx-auto w-fit">
            <button
              type="button"
              onClick={canEditAvatar ? openAvatarPicker : openPersonal}
              disabled={avatarUploading}
              className="settings-v2-avatar-btn ios-press relative rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#ff0702]/55 disabled:opacity-100"
              aria-label={canEditAvatar ? 'Changer la photo de profil' : `Avatar de ${username}`}
            >
              <Avatar
                username={username}
                imageUrl={displayAvatarUrl}
                size="xl"
                loading={avatarUploading}
                className="settings-v2-avatar"
              />
              {canEditAvatar ? (
                <span className="settings-v2-avatar-edit" aria-hidden>
                  <Pencil className="h-3.5 w-3.5" strokeWidth={2.5} />
                </span>
              ) : null}
            </button>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => void handleAvatarChange(e)}
              tabIndex={-1}
            />
          </div>

          <p className="settings-v2-pseudo">{username}</p>
          {memberSince ? <p className="settings-v2-member">{memberSince}</p> : null}
          <span className="settings-v2-rank">{rankLabel}</span>
          {avatarError ? (
            <p className="mt-2 text-[12px] leading-snug text-[#FF453A]">{avatarError}</p>
          ) : null}
        </div>
      </div>

      <div className="settings-v2-body">
        <div className="settings-v2-stats" aria-label="Statistiques profil">
          <div className="settings-v2-stats__col">
            <p className="settings-v2-stats__value">{formatStatNumber(displaySessions)}</p>
            <p className="settings-v2-stats__label">SÉANCES</p>
          </div>
          <div className="settings-v2-stats__col settings-v2-stats__col--center">
            <p className="settings-v2-stats__label settings-v2-stats__label--red">RANG</p>
            <p className="settings-v2-stats__xp">{formatStatNumber(displayXp)}</p>
            <p className="settings-v2-stats__label">POINTS</p>
          </div>
          <div className="settings-v2-stats__col">
            <p className="settings-v2-stats__value">
              {formatStatNumber(displayStreak)}
              <span className="settings-v2-stats__unit">j</span>
            </p>
            <p className="settings-v2-stats__label">SÉRIE</p>
          </div>
        </div>

        <ProPassCard onTryFree={handleTryPro} />

        <section className="settings-v2-section">
          <p className="settings-v2-section__title">COMPTE</p>
          <div className="settings-v2-card">
            <SettingsMenuRow icon={UserRound} label="Mon profil" onClick={openPersonal} />
            <SettingsMenuRow
              icon={Shield}
              label="Compte et vie privée"
              onClick={openSecurity}
            />
            <SettingsMenuRow
              icon={Heart}
              label="Situations de santé"
              onClick={() => onOpenHealthSituations?.()}
            />
            <SettingsMenuRow
              icon={CreditCard}
              label="Paiement"
              onClick={() => {
                if (!isAuthenticated) {
                  onRequireAuth?.()
                  return
                }
                setSheet('payment')
              }}
            />
          </div>
        </section>

        <section className="settings-v2-section">
          <p className="settings-v2-section__title">RANKED</p>
          <div className="settings-v2-card">
            <SettingsMenuRow
              icon={Trophy}
              label="Ranked Force / Discipline"
              onClick={() => onOpenRanked?.()}
            />
            <SettingsMenuRow
              icon={Gift}
              label="Boutique partenaires"
              onClick={() => requireThen(onOpenBoutiquePartenaires)}
            />
            <SettingsMenuRow
              icon={HandHeart}
              label="Notre engagement 6 %"
              onClick={() => onOpenProEngagement?.()}
            />
          </div>
        </section>

        <section className="settings-v2-section">
          <p className="settings-v2-section__title">PRÉFÉRENCES</p>
          <div className="settings-v2-card">
            <SettingsMenuRow
              icon={Dumbbell}
              label="Sport principal"
              onClick={() => setSheet('sport')}
              trailing={
                <span className="settings-v2-row__meta">
                  {disciplineLabel}
                  <ChevronRight className="h-5 w-5 shrink-0 text-white/35" strokeWidth={2} />
                </span>
              }
            />
            <SettingsMenuRow
              icon={Ruler}
              label="Unités"
              onClick={() => {
                // TODO: sélecteur d’unités (kg · kcal) — pas encore branché.
              }}
              trailing={
                <span className="settings-v2-row__meta">
                  kg · kcal
                  <ChevronRight className="h-5 w-5 shrink-0 text-white/35" strokeWidth={2} />
                </span>
              }
            />
            <SettingsMenuRow
              icon={Bell}
              label="Notifications"
              showChevron={false}
              trailing={
                <SettingsToggle
                  checked={notificationsOn}
                  label="Notifications"
                  onChange={(next) => {
                    setNotificationsOn(next)
                    // TODO: brancher les préférences notifications.
                  }}
                />
              }
            />
            <SettingsMenuRow
              icon={EyeOff}
              label="Mode Furtif"
              showChevron={false}
              trailing={
                <SettingsToggle
                  checked={ghostModeEnabled}
                  disabled={ghostSaving || !isAuthenticated}
                  label="Mode Furtif"
                  onChange={(next) => {
                    if (!isAuthenticated) {
                      onRequireAuth?.()
                      return
                    }
                    onGhostModeChange?.(next)
                  }}
                />
              }
            />
            {showHeartRate ? (
              <SettingsMenuRow
                icon={HeartPulse}
                label="Mesurer mon pouls"
                onClick={() => onOpenCameraHeartRate?.()}
              />
            ) : null}
          </div>
        </section>

        <section className="settings-v2-section">
          <p className="settings-v2-section__title">AIDE &amp; LÉGAL</p>
          <div className="settings-v2-card">
            {showGiveFeedback ? (
              <SettingsMenuRow
                icon={MessageCircle}
                label={BETA_FEEDBACK_SETTINGS_LABEL}
                onClick={() => requireThen(onOpenGiveFeedback)}
              />
            ) : null}
            <SettingsMenuRow
              icon={LifeBuoy}
              label="Besoin d’en parler ?"
              onClick={() => onOpenNeedToTalk?.()}
            />
            <SettingsMenuRow
              icon={Info}
              label="À propos"
              onClick={() => onOpenEnergyInfo?.()}
            />
            <SettingsMenuRow
              icon={FileText}
              label="Conditions d’utilisation"
              href={LEGAL_TERMS_PATH}
            />
            <SettingsMenuRow
              icon={Lock}
              label="Politique de confidentialité"
              href={LEGAL_PRIVACY_PATH}
            />
          </div>
        </section>

        {(showSignOut || isAuthenticated) && onSignOut ? (
          <button type="button" onClick={onSignOut} className="settings-v2-logout ios-press">
            <LogOut className="h-[22px] w-[22px]" strokeWidth={1.85} />
            Se déconnecter
          </button>
        ) : null}

        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="settings-v2-delete ios-press"
          >
            <Trash2 className="h-[22px] w-[22px]" strokeWidth={1.85} />
            Supprimer mon compte
          </button>
        ) : null}

        <AppVersionFooter />
      </div>

      <IosSheet
        open={sheet === 'payment'}
        onClose={() => setSheet(null)}
        title="Paiement"
        subtitle="Pass Pro"
        leading={<CreditCard className="mt-0.5 h-5 w-5 text-[#ACB4BA]" />}
      >
        <div className="space-y-4 pb-2">
          <ProPassCard onTryFree={handleTryPro} onDismiss={() => setSheet(null)} />
          <p className="text-center text-[12px] text-[#717C83]">
            Paiement sûr · tu arrêtes quand tu veux
          </p>
        </div>
      </IosSheet>

      <IosSheet
        open={sheet === 'sport' || sheet === 'preferences'}
        onClose={() => setSheet(null)}
        title="Sport principal"
        subtitle="Discipline affichée sur ton profil"
        leading={<Dumbbell className="mt-0.5 h-5 w-5 text-[#ACB4BA]" />}
      >
        <div className="space-y-4 pb-2">
          <DisciplinePicker
            value={disciplineId}
            onChange={(id) => {
              setDisciplineId(id)
              onDisciplineChange?.(getDiscipline(id).label)
              setSheet(null)
            }}
            compact
          />
        </div>
      </IosSheet>

      <DeleteAccountSheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => {
          setDeleteOpen(false)
          onSignOut?.()
        }}
      />
    </div>
  )
}
