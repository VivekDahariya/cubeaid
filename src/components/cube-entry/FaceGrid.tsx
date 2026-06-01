import { useEffect, useState } from 'react'
import type { CubeColor, FaceStickers } from '../../types/cube'
import { COLOR_INFO } from '../../constants/colors'

interface FaceGridProps {
  face: FaceStickers
  onPaint: (index: number) => void
}

/** 3×3 sticker grid — primary focus of the face-entry page */
export function FaceGrid({ face, onPaint }: FaceGridProps) {
  const [lastPainted, setLastPainted] = useState<number | null>(null)
  const [hovered, setHovered] = useState<number | null>(null)

  useEffect(() => {
    if (lastPainted === null) return
    const timer = setTimeout(() => setLastPainted(null), 450)
    return () => clearTimeout(timer)
  }, [lastPainted])

  const handlePaint = (index: number) => {
    onPaint(index)
    setLastPainted(index)
  }

  return (
    <div className="mx-auto grid grid-cols-3 gap-2 rounded-2xl bg-slate-800 p-3.5 shadow-2xl shadow-slate-900/30 ring-1 ring-slate-700/50 sm:gap-2.5 sm:p-4 lg:p-5">
      {face.map((sticker, index) => {
        const isCenter = index === 4
        const color = sticker as CubeColor | null
        const hex = color ? COLOR_INFO[color].hex : '#334155'
        const isHovered = hovered === index && !isCenter
        const justPainted = lastPainted === index

        return (
          <button
            key={index}
            onClick={() => handlePaint(index)}
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered(null)}
            disabled={isCenter}
            className={`aspect-square w-[4.75rem] rounded-xl border-2 transition-all duration-200 sm:w-[5.25rem] lg:w-[5.75rem] ${
              isCenter
                ? 'cursor-not-allowed border-slate-600 opacity-90'
                : 'cursor-pointer border-slate-600 hover:scale-[1.06] hover:border-slate-400 hover:shadow-lg active:scale-95'
            } ${!color && !isCenter ? 'bg-slate-700' : ''} ${
              isHovered ? 'shadow-md shadow-black/25' : ''
            } ${justPainted ? 'sticker-pop ring-2 ring-white/80' : ''}`}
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
