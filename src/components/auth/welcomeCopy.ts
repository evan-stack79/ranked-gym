/** Copy Accueil déconnecté — auth-v2 étape 1 (README pack). */

export const WELCOME_BRAND = 'RANKED GYM'

export const WELCOME_TAGLINE_L1 = 'MONTE EN RANG.'
export const WELCOME_TAGLINE_L2 = 'SÉANCE APRÈS SÉANCE.'

/** Alias tests / App — concat DOM sans espace entre les deux lignes. */
export const WELCOME_TITLE = `${WELCOME_TAGLINE_L1}${WELCOME_TAGLINE_L2}`

export const WELCOME_CTA_START = 'COMMENCER'
export const WELCOME_CTA_LOGIN_PREFIX = 'Déjà un compte ?'
export const WELCOME_CTA_LOGIN = 'Se connecter'

/** Photos full-bleed CSP-safe (public/, pas pexels.com). */
export const WELCOME_HERO_SRC = '/pexels-7671462.jpg'
export const AUTH_CHOICE_HERO_SRC = '/pexels-1552103.jpg'
export const AUTH_PRIVACY_HERO_SRC = '/auth-v2/privacy-hero.jpg'
export const AUTH_LOGO_SRC = '/auth-v2/logo-panthere.png'

export const AUTH_LOGIN_CREATE_PREFIX = 'Pas encore de compte ?'
export const AUTH_LOGIN_CREATE = 'Créer un compte'

/** Conservé pour ConvexResetPasswordScreen (ne pas restyler). */
export const WELCOME_HERO_WEBP = '/auth-welcome-hero.webp'
export const WELCOME_HERO_PNG = '/auth-welcome-hero.png'
export const WELCOME_HERO_WIDTH = 851
export const WELCOME_HERO_HEIGHT = 1847

export const AUTH_CHOICE_SUBTITLE = 'Ton classement t’attend.'
export const AUTH_CHOICE_APPLE = 'Continuer avec Apple'
export const AUTH_CHOICE_GOOGLE = 'Continuer avec Google'
export const AUTH_CHOICE_EMAIL = 'Continuer avec un e-mail'
export const AUTH_CHOICE_LEGAL =
  'En continuant, tu acceptes les Conditions et la Politique de confidentialité.'

export const AUTH_SIGNUP_TITLE = 'CRÉE TON COMPTE'
export const AUTH_LOGIN_TITLE = 'CONNEXION'
export const AUTH_FIELD_PSEUDO = 'Pseudo'
export const AUTH_FIELD_EMAIL = 'E-mail'
export const AUTH_FIELD_PASSWORD = 'Mot de passe'
export const AUTH_CONTINUE = 'CONTINUER'
export const AUTH_VERIFY_TITLE = 'VÉRIFIE TON E-MAIL'
export const AUTH_VERIFY_SUB_PREFIX = 'On a envoyé un code à'
export const AUTH_VERIFY_CTA = 'VÉRIFIER'
export const AUTH_VERIFY_RESEND_PREFIX = 'Renvoyer dans'
export const AUTH_PRIVACY_TITLE = 'TES DONNÉES RESTENT À TOI'
export const AUTH_PRIVACY_SUB =
  'On les utilise uniquement pour faire tourner ton compte et tes séances.'
export const AUTH_PRIVACY_BULLETS = [
  'Jamais vendues',
  'Supprimables à tout moment',
  'Exportables quand tu veux',
] as const
export const AUTH_PRIVACY_CONSENT =
  'J’ai compris et j’accepte les Conditions et la Politique de confidentialité.'
export const AUTH_REMINDERS_TITLE = 'ACTIVE TES RAPPELS DE SÉANCE'
export const AUTH_REMINDERS_SUB =
  'Un rappel avant chaque séance, avec l’aperçu du programme.'
export const AUTH_REMINDERS_SECTION = 'RAPPEL DE SÉANCE'
export const AUTH_REMINDERS_TIME_LABEL = 'Heure du rappel'
export const AUTH_REMINDERS_TIME_DEFAULT = '18:00'
export const AUTH_REMINDERS_CTA = 'ACTIVER LES NOTIFICATIONS'
export const AUTH_REMINDERS_LATER = 'Plus tard'
