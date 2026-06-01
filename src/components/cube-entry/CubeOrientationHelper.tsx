import { COLOR_INFO } from '../../constants/colors'

type NetColor = keyof typeof COLOR_INFO

function NetSquare({ color }: { color: NetColor }) {
  return (
    <div
      className="h-[18px] w-[18px] rounded-sm border border-slate-300/70 shadow-sm"
      style={{ backgroundColor: COLOR_INFO[color].hex }}
      aria-hidden="true"
    />
  )
}

/** Compact cube-net reference for fixed global orientation */
export function CubeOrientationReference() {
  return (
    <div className="rounded-lg border border-slate-200/80 bg-white/60 px-3 py-2">
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        Reference
      </p>
      <div className="flex flex-col items-center gap-0.5 text-[10px] text-slate-600">
        <div className="flex items-center gap-1">
          <NetSquare color="white" />
          <span>White</span>
        </div>
        <div className="flex items-center gap-1">
          <NetSquare color="orange" />
          <span>Orange</span>
          <NetSquare color="green" />
          <span>Green</span>
          <NetSquare color="red" />
          <span>Red</span>
          <NetSquare color="blue" />
          <span>Blue</span>
        </div>
        <div className="flex items-center gap-1">
          <NetSquare color="yellow" />
          <span>Yellow</span>
        </div>
      </div>
    </div>
  )
}

/** One-line orientation warning banner */
export function OrientationWarningBanner() {
  return (
    <p
      className="rounded-md border border-amber-200/80 bg-amber-50 px-2.5 py-1.5 text-xs leading-snug text-amber-800"
      role="note"
    >
      <span aria-hidden="true">⚠ </span>
      Keep cube orientation fixed while entering faces.
    </p>
  )
}
