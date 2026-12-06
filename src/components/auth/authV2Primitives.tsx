import type { ReactNode } from 'react'
import { AUTH_LOGO_SRC, WELCOME_BRAND } from './welcomeCopy'

/** Fond photo full-bleed : blur 18–24, inset −60, overlay sombre. */
export function AuthBlurredHero({
  src,
  alt = '',
  variant = 'welcome',
}: {
  src: string
  alt?: string
  variant?: 'welcome' | 'choice' | 'privacy'
}) {
  return (
    <div className={`auth-v2-hero auth-v2-hero--${variant}`} aria-hidden={alt ? undefined : true}>
      <img className="auth-v2-hero__img" src={src} alt={alt} decoding="async" />
      <div className="auth-v2-hero__overlay" />
    </div>
  )
}

export function AuthWordmark({
  size = 'md',
  subtitle,
  row = false,
}: {
  size?: 'sm' | 'md' | 'lg'
  subtitle?: string
  row?: boolean
}) {
  const logoClass =
    size === 'lg'
      ? 'auth-v2-logo auth-v2-logo--lg'
      : size === 'sm'
        ? 'auth-v2-logo auth-v2-logo--sm'
        : 'auth-v2-logo'
  return (
    <div className={row ? 'auth-v2-wordmark auth-v2-wordmark--row' : 'auth-v2-wordmark'}>
      <img className={logoClass} src={AUTH_LOGO_SRC} alt="" decoding="async" />
      <div className="auth-v2-wordmark__text">
        <p className="auth-v2-brand">{WELCOME_BRAND}</p>
        {subtitle ? <p className="auth-v2-subtitle">{subtitle}</p> : null}
      </div>
    </div>
  )
}

export function AuthCircleIconButton({
  label,
  onClick,
  children,
  className = '',
}: {
  label: string
  onClick: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      className={`auth-v2-circle-btn ${className}`.trim()}
      aria-label={label}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export function AuthPillButton({
  children,
  onClick,
  disabled,
  variant = 'red',
  type = 'button',
  className = '',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  variant?: 'red' | 'white' | 'glass' | 'ghost'
  type?: 'button' | 'submit'
  className?: string
}) {
  return (
    <button
      type={type}
      className={`auth-v2-pill auth-v2-pill--${variant}${disabled ? ' auth-v2-pill--off' : ''} ${className}`.trim()}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

export function AuthField({
  value,
  onChange,
  placeholder,
  type = 'text',
  autoComplete,
  rightSlot,
  name,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  type?: string
  autoComplete?: string
  rightSlot?: ReactNode
  name?: string
}) {
  return (
    <label className="auth-v2-field">
      <input
        className="auth-v2-field__input"
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
      />
      {rightSlot}
    </label>
  )
}
