interface MacroStat {
  label: string
  consumedG: number
  targetG: number
  /** Couleur de la barre (protéines rouge, glucides blanc, lipides gris). */
  barColor?: string
}

interface NutritionMacrosRowProps {
  protein: MacroStat
  carbs: MacroStat
  fat: MacroStat
}

function MacroColumn({ label, consumedG, targetG, barColor = '#ff0702' }: MacroStat) {
  const hasTarget = Number.isFinite(targetG) && targetG > 0
  const progress = hasTarget ? Math.min(Math.max(consumedG, 0) / targetG, 1) : 0
  const consumedLabel = Math.round(consumedG)
  const targetLabel = Math.round(targetG)

  return (
    <div className="nutrition-v4-macro">
      <p className="nutrition-v4-macro__label">{label}</p>
      {hasTarget ? (
        <div
          className="nutrition-v4-macro__track"
          role="progressbar"
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
        >
          <div
            className="nutrition-v4-macro__fill"
            style={{
              transform: `scaleX(${Math.max(0.02, progress)})`,
              background: barColor,
            }}
          />
        </div>
      ) : (
        <div className="nutrition-v4-macro__track nutrition-v4-macro__track--empty" aria-hidden />
      )}
      <p className="nutrition-v4-macro__value tabular-nums">
        {hasTarget ? `${consumedLabel} / ${targetLabel} g` : `${consumedLabel} g`}
      </p>
    </div>
  )
}

export function NutritionMacrosRow({ protein, carbs, fat }: NutritionMacrosRowProps) {
  return (
    <div className="nutrition-v4-macros">
      <MacroColumn {...protein} barColor={protein.barColor ?? '#ff0702'} />
      <MacroColumn {...carbs} barColor={carbs.barColor ?? '#ffffff'} />
      <MacroColumn {...fat} barColor={fat.barColor ?? '#8a8d90'} />
    </div>
  )
}
