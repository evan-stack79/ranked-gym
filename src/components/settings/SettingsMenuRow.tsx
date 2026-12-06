import type { LucideIcon } from 'lucide-react'
import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

interface SettingsMenuRowProps {
  icon: LucideIcon
  label: string
  onClick?: () => void
  href?: string
  showChevron?: boolean
  trailing?: ReactNode
  danger?: boolean
}

/** Ligne menu Réglages — h56, icône 22, séparateur géré par le parent. */
export function SettingsMenuRow({
  icon: Icon,
  label,
  onClick,
  href,
  showChevron = true,
  trailing,
  danger = false,
}: SettingsMenuRowProps) {
  const className = `settings-v2-row ios-press flex w-full items-center gap-3 px-4 text-left ${
    danger ? 'settings-v2-row--danger' : ''
  }`
  const body = (
    <>
      <Icon
        className={`h-[22px] w-[22px] shrink-0 ${danger ? 'text-[#ff0702]' : 'text-white'}`}
        strokeWidth={1.85}
      />
      <span
        className={`min-w-0 flex-1 text-[17px] font-semibold ${
          danger ? 'text-[#ff0702]' : 'text-white'
        }`}
      >
        {label}
      </span>
      {trailing}
      {showChevron && !trailing ? (
        <ChevronRight
          className="h-5 w-5 shrink-0 text-white/35"
          strokeWidth={2}
          aria-hidden
        />
      ) : null}
    </>
  )

  if (href) {
    return (
      <a href={href} className={className}>
        {body}
      </a>
    )
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {body}
    </button>
  )
}
