import type { CubeColor, FaceKey } from '../types/cube'
import { COLOR_TO_FACE_LETTER, FACE_LETTER_TO_COLOR } from '../constants/colors'

type FaceLetter = 'U' | 'R' | 'F' | 'D' | 'L' | 'B'
type Side = 'top' | 'right' | 'bottom' | 'left'

/** Sides of a grid in clockwise order; used to work out quarter turns */
const SIDES_CLOCKWISE: Side[] = ['top', 'right', 'bottom', 'left']

type EdgeNeighbours = Record<Side, FaceLetter>

/**
 * Which face touches each edge of a face's 3×3 sticker grid.
 *
 * This is the solver's facelet convention (Kociemba, URFDLB order): sticker 0
 * is the top-left of the grid exactly as the user paints it. For example, the
 * U (white) grid is read with B (blue) along its top edge, and the D (yellow)
 * grid with F (green) along its top edge. The entry instructions, the facelet
 * string and this reference net must all agree on this one table.
 */
const FACE_EDGE_NEIGHBOURS: Record<FaceLetter, EdgeNeighbours> = {
  U: { top: 'B', left: 'L', right: 'R', bottom: 'F' },
  R: { top: 'U', left: 'F', right: 'B', bottom: 'D' },
  F: { top: 'U', left: 'L', right: 'R', bottom: 'D' },
  D: { top: 'F', left: 'L', right: 'R', bottom: 'B' },
  L: { top: 'U', left: 'B', right: 'F', bottom: 'D' },
  B: { top: 'U', left: 'R', right: 'L', bottom: 'D' },
}

const ALL_FACE_LETTERS: FaceLetter[] = ['U', 'R', 'F', 'D', 'L', 'B']

/** The six positions in the cross-shaped net */
export type NetSlot = 'center' | 'top' | 'left' | 'right' | 'bottom' | 'far'

/** Colours of a cross-shaped cube net centred on the face being entered */
export interface ReferenceNetLayout {
  center: CubeColor
  top: CubeColor
  left: CubeColor
  right: CubeColor
  bottom: CubeColor
  /** The face opposite the centre; drawn to the right of `right` */
  far: CubeColor
  /**
   * Clockwise quarter turns (0-3) to apply to each face's painted grid so the
   * net reads like a real unfolded cube: every edge that touches another face
   * on the cube touches that same face in the net.
   */
  quarterTurns: Record<NetSlot, number>
}

/**
 * Quarter turns that move `fromSide` of a grid to `toSide`.
 * Example: a neighbour whose edge touching the centre is its `bottom` must be
 * turned so that edge becomes its `right` when it sits left of the centre.
 */
function quarterTurnsBetween(fromSide: Side, toSide: Side): number {
  return (SIDES_CLOCKWISE.indexOf(toSide) - SIDES_CLOCKWISE.indexOf(fromSide) + 4) % 4
}

/** The side of `face`'s grid that touches `neighbour` on the real cube */
function sideTouching(face: FaceLetter, neighbour: FaceLetter): Side {
  const side = SIDES_CLOCKWISE.find((s) => FACE_EDGE_NEIGHBOURS[face][s] === neighbour)
  if (!side) throw new Error(`${face} does not touch ${neighbour}`)
  return side
}

/**
 * Build the reference net for the face currently being painted.
 * The faces drawn above, left, right and below the centre are the faces that
 * physically touch those edges of the user's grid. The opposite face is the
 * only face that shares no edge with the centre; it is attached to the right
 * neighbour, along that neighbour's edge facing away from the centre.
 */
export function getReferenceNetLayout(face: FaceKey): ReferenceNetLayout {
  const centerLetter = COLOR_TO_FACE_LETTER[face] as FaceLetter
  const neighbours = FACE_EDGE_NEIGHBOURS[centerLetter]
  const touching = new Set<FaceLetter>([centerLetter, neighbours.top, neighbours.left, neighbours.right, neighbours.bottom])
  const farLetter = ALL_FACE_LETTERS.find((letter) => !touching.has(letter))
  if (!farLetter) throw new Error(`Invalid face adjacency for ${face}`)

  // Each neighbour is turned so its edge touching the centre faces the centre
  // (e.g. the face drawn above the centre must touch it with its bottom edge).
  const facing: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
  const turnToward = (slot: Side) => quarterTurnsBetween(sideTouching(neighbours[slot], centerLetter), facing[slot])

  return {
    center: face,
    top: FACE_LETTER_TO_COLOR[neighbours.top],
    left: FACE_LETTER_TO_COLOR[neighbours.left],
    right: FACE_LETTER_TO_COLOR[neighbours.right],
    bottom: FACE_LETTER_TO_COLOR[neighbours.bottom],
    far: FACE_LETTER_TO_COLOR[farLetter],
    quarterTurns: {
      center: 0,
      top: turnToward('top'),
      left: turnToward('left'),
      right: turnToward('right'),
      bottom: turnToward('bottom'),
      // The far face touches the right neighbour with its left edge in the net
      far: quarterTurnsBetween(sideTouching(farLetter, neighbours.right), 'left'),
    },
  }
}

/**
 * Rotate a 3×3 grid (stored row by row) clockwise by `quarterTurns`.
 * One clockwise turn: the left column becomes the top row, read bottom to top.
 */
export function rotateGridClockwise<T>(grid: T[], quarterTurns: number): T[] {
  let result = grid
  for (let turn = 0; turn < ((quarterTurns % 4) + 4) % 4; turn++) {
    result = [6, 3, 0, 7, 4, 1, 8, 5, 2].map((index) => result[index])
  }
  return result
}
