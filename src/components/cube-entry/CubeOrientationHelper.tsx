import { COLOR_INFO } from '../../constants/colors'
import type { CubeColor, CubeFaces, FaceKey } from '../../types/cube'
import { getReferenceNetLayout, rotateGridClockwise, type NetSlot } from '../../utils/cubeNet'

type NetColor = keyof typeof COLOR_INFO

/** One sticker in the reference net; `null` = not painted yet (empty grey square) */
function NetSquare({ color }: { color: NetColor | null }) {
  if (!color) {
    return (
      <div
        className="h-4 w-4 rounded-[2px] border border-slate-400 bg-slate-200"
        aria-hidden="true"
      />
    )
  }
  return (
    <div
      className="h-4 w-4 rounded-[2px] border border-slate-300/70"
      style={{ backgroundColor: COLOR_INFO[color].hex }}
      aria-hidden="true"
    />
  )
}

/**
 * Cross-shaped cube net centred on the face being painted.
 * Shows the user's painted stickers live; a sticker not painted yet is an
 * empty grey square. Centres are fixed, so every face always shows its colour.
 */
export function CubeOrientationReference({ faceKey, faces }: { faceKey: FaceKey; faces: CubeFaces }) {
  const net = getReferenceNetLayout(faceKey)
  const label = (color: CubeColor) => COLOR_INFO[color].label

  // 4 columns × 3 rows: the centre face sits in column 2, row 2
  const slots: { slot: NetSlot; column: number; row: number }[] = [
    { slot: 'top', column: 2, row: 1 },
    { slot: 'left', column: 1, row: 2 },
    { slot: 'center', column: 2, row: 2 },
    { slot: 'right', column: 3, row: 2 },
    { slot: 'far', column: 4, row: 2 },
    { slot: 'bottom', column: 2, row: 3 },
  ]

  return (
    <div className="rounded-lg border border-slate-200/80 bg-white/60 px-3 py-2">
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
        Reference
      </p>
      <div
        className="mx-auto grid w-fit grid-cols-4 gap-1"
        role="img"
        aria-label={`Cube net with ${label(net.center)} in the centre. Above: ${label(net.top)}, left: ${label(net.left)}, right: ${label(net.right)}, below: ${label(net.bottom)}.`}
      >
        {slots.map(({ slot, column, row }) => {
          const faceColor = net[slot]
          // Turn the painted grid so it lines up with its neighbours in the net
          const stickers = rotateGridClockwise(faces[faceColor], net.quarterTurns[slot])
          return (
            <div
              key={slot}
              style={{ gridColumn: column, gridRow: row }}
              className={
                slot === 'center'
                  ? 'grid grid-cols-3 gap-[2px] rounded-[3px] p-[2px] ring-2 ring-slate-900'
                  : 'grid grid-cols-3 gap-[2px] p-[2px]'
              }
            >
              {stickers.map((sticker, index) => (
                <NetSquare key={index} color={sticker} />
              ))}
            </div>
          )
        })}
      </div>
      <p className="mt-1.5 text-center text-[10px] leading-snug text-slate-500">
        Your grid's top edge touches <span className="font-semibold">{label(net.top)}</span>
        {' · '}left: {label(net.left)} · right: {label(net.right)} · bottom: {label(net.bottom)}
      </p>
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
