import type { CubeColor, FaceStickers } from '../../types/cube'
import { COLOR_INFO } from '../../constants/colors'

interface FaceGridProps {
  face: FaceStickers
  onPaint: (index: number) => void
}

/** 3×3 sticker grid with locked center */
export function FaceGrid({ face, onPaint }: FaceGridProps) {
  return (
    <div className="mx-auto grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-800 p-3 shadow-xl sm:gap-2 sm:p-4">
      {face.map((sticker, index) => {
        const isCenter = index === 4
        const color = sticker as CubeColor | null
        const hex = color ? COLOR_INFO[color].hex : '#334155'

        return (
          <button
            key={index}
            onClick={() => onPaint(index)}
            disabled={isCenter}
            className={`aspect-square w-16 rounded-lg border-2 transition-transform sm:w-20 md:w-24 ${
              isCenter
                ? 'cursor-not-allowed border-slate-600 opacity-90'
                : 'cursor-pointer border-slate-600 hover:scale-105 active:scale-95'
            } ${!color && !isCenter ? 'bg-slate-700' : ''}`}
            style={color ? { backgroundColor: hex } : undefined}
            aria-label={
              isCenter
                ? `Center sticker: ${color ?? 'empty'}`
                : `Sticker ${index + 1}${color ? `: ${color}` : ': empty'}`
            }
          />
        )
      })}
    </div>
  )
}
