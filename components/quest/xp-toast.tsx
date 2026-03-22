'use client'

import { useEffect, useState } from 'react'

interface XpToastProps {
  xp: number
  questTitle: string
  ingredientName?: string | null
  ingredientTip?: string | null
  onDone: () => void
}

export function XpToast({ xp, questTitle, ingredientName, ingredientTip, onDone }: XpToastProps) {
  const [visible, setVisible] = useState(true)

  const duration = ingredientTip ? 5000 : 2800

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false)
      setTimeout(onDone, 300)
    }, duration)
    return () => clearTimeout(t)
  }, [onDone, duration])

  return (
    <div
      className={`
        fixed bottom-24 right-4 z-50 max-w-xs
        bg-quest-panel border border-quest-gold/60 rounded-xl shadow-[0_0_24px_rgba(201,168,76,0.3)]
        transition-all duration-300
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
      `}
    >
      {/* XP reward row */}
      <div className="flex items-center gap-3 px-4 pt-3 pb-2">
        <div className="text-xl animate-float">⚡</div>
        <div className="flex-1 min-w-0">
          <div className="font-sans text-sm font-semibold text-ice truncate">{questTitle}</div>
          <div className="font-mono text-base font-bold text-quest-gold">+{xp} XP</div>
        </div>
      </div>

      {/* Ingredient knowledge */}
      {ingredientName && ingredientTip && (
        <div className="mx-3 mb-3 rounded-lg bg-raised/60 border border-quest-gold/20 px-3 py-2.5">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-sm">🌿</span>
            <span className="font-mono text-xs font-semibold text-quest-gold tracking-wide">
              Ingredient Unlocked
            </span>
          </div>
          <div className="font-serif text-sm font-bold text-ice mb-1">{ingredientName}</div>
          <p className="font-sans text-xs text-mid leading-relaxed">{ingredientTip}</p>
        </div>
      )}
    </div>
  )
}
