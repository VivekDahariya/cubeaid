import type { CubeColor } from '../../types/cube'
import { ALL_COLORS, COLOR_INFO } from '../../constants/colors'

interface ColorPaletteProps {
  selectedColor: CubeColor | null
  onSelect: (color: CubeColor) => void
}

/** Compact color picker with selected swatch and circular emoji buttons */
export function ColorPalette({ selectedColor, onSelect }: ColorPaletteProps) {
  const selected = selectedColor ? COLOR_INFO[selectedColor] : null

  return (
    <div className="w-full space-y-2.5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Selected Color
        </p>
        <div className="mt-1 flex min-h-[28px] items-center">
          {selected ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-800">
              <span
                className="h-3.5 w-3.5 rounded-full border border-slate-300/60"
                style={{ backgroundColor: selected.hex }}
              />
              {selected.label}
            </span>
          ) : (
            <span className="text-sm text-slate-400">Pick a color</span>
          )}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Colors
        </p>
        <div className="flex flex-wrap gap-2">
          {ALL_COLORS.map((color) => {
            const info = COLOR_INFO[color]
            const isSelected = selectedColor === color
            return (
              <button
                key={color}
                onClick={() => onSelect(color)}
                className={`flex h-12 w-12 items-center justify-center rounded-full text-xl transition-all sm:h-14 sm:w-14 ${
                  isSelected
                    ? 'ring-2 ring-slate-900 ring-offset-2 scale-105'
                    : 'hover:scale-105 opacity-90 hover:opacity-100'
                }`}
                style={{ backgroundColor: info.hex }}
                aria-label={`Select ${info.label}`}
                aria-pressed={isSelected}
              >
                <span className="drop-shadow-sm">{info.emoji}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
