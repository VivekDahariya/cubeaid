import type { FaceKey } from '../../types/cube'
import { FACE_ORIENTATION_INSTRUCTIONS } from '../../constants/colors'

interface FaceOrientationCardProps {
  faceKey: FaceKey
}

function instructionLines(faceKey: FaceKey): [string, string] {
  const text = FACE_ORIENTATION_INSTRUCTIONS[faceKey]

  if (faceKey === 'white' || faceKey === 'yellow') {
    const dot = text.indexOf('. ')
    if (dot > 0) {
      return [text.slice(0, dot + 1), text.slice(dot + 2)]
    }
  }

  const andIdx = text.indexOf(' and ')
  if (andIdx > 0) {
    return [text.slice(0, andIdx), text.slice(andIdx + 1)]
  }

  return [text, '']
}

/** Compact per-face hold instruction */
export function FaceOrientationCard({ faceKey }: FaceOrientationCardProps) {
  const [line1, line2] = instructionLines(faceKey)

  return (
    <div className="flex max-h-20 items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/80 px-3 py-2">
      <div
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white text-slate-500 shadow-sm"
        aria-hidden="true"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Orientation
        </p>
        <p className="text-xs leading-snug text-slate-700">{line1}</p>
        {line2 && <p className="text-xs leading-snug text-slate-600">{line2}</p>}
      </div>
    </div>
  )
}
