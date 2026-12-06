const condensed = "font-['Barlow_Condensed']"

export function RgArcGauge({
  progress,
  label,
  tone = 'active',
}: {
  progress: number
  label: string
  tone?: 'active' | 'muted'
}) {
  const size = 112
  const stroke = 8
  const radius = (size - stroke) / 2
  const circumference = Math.PI * radius
  const clamped = Math.min(1, Math.max(0, progress))
  const dash = circumference * clamped

  return (
    <div className="relative mx-auto flex size-28 items-center justify-center">
      <svg
        width={size}
        height={size / 2 + stroke}
        viewBox={`0 0 ${size} ${size / 2 + stroke}`}
        className="overflow-visible"
        aria-hidden="true"
      >
        <path
          d={`M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="text-rg-white/10"
        />
        <path
          d={`M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          className={tone === 'active' ? 'text-rg-red' : 'text-rg-muted'}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-1">
        <span
          className={`${condensed} whitespace-nowrap text-rg-stat font-black uppercase tabular-nums leading-none text-rg-white`}
        >
          {label}
        </span>
      </div>
    </div>
  )
}
