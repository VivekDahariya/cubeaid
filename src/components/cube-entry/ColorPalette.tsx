import type { CubeColor } from '../../types/cube'
import { ALL_COLORS, COLOR_INFO } from '../../constants/colors'

interface ColorPaletteProps {
  selectedColor: CubeColor | null
  onSelect: (color: CubeColor) => void
}

/** Color picker — behaves like a pixel-art brush selector */
export function ColorPalette({ selectedColor, onSelect }: ColorPaletteProps) {
  return (
    <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
      {ALL_COLORS.map((color) => {
        const info = COLOR_INFO[color]
        const isSelected = selectedColor === color
        return (
          <button
            key={color}
            onClick={() => onSelect(color)}
            className={`flex flex-col items-center gap-1 rounded-xl p-2 transition-all ${
              isSelected
                ? 'ring-2 ring-slate-900 ring-offset-2 scale-105'
                : 'hover:scale-105 opacity-80 hover:opacity-100'
            }`}
            aria-label={`Select ${info.label}`}
            aria-pressed={isSelected}
          >
            <div
              className="h-10 w-10 rounded-lg border-2 border-slate-300 shadow-sm sm:h-12 sm:w-12"
              style={{ backgroundColor: info.hex }}
            />
            <span className="text-xs font-medium text-slate-600">{info.label}</span>
          </button>
        )
      })}
    </div>
  )
}
