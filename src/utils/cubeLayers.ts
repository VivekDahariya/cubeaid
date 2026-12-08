import type { ParsedMove } from '../types/cube'

/**
 * Geometry of a single face turn, shared by the 3D animation and its test.
 *
 * The 3D cube uses one cubie per integer position (-1, 0, 1) on each axis:
 * +x = Right, +y = Up, +z = Front. A face turn rotates the 9 cubies of one
 * outer layer (e.g. R = every cubie with x = 1) around that axis.
 */
export type Axis = 'x' | 'y' | 'z'

export interface LayerTurn {
  /** Axis the layer rotates around */
  axis: Axis
  /** Which outer layer moves: +1 (U, R, F) or -1 (D, L, B) */
  layer: 1 | -1
  /** Total rotation in radians, right-hand rule around the positive axis */
  angle: number
}

const FACE_LAYERS: Record<ParsedMove['face'], { axis: Axis; layer: 1 | -1 }> = {
  U: { axis: 'y', layer: 1 },
  D: { axis: 'y', layer: -1 },
  R: { axis: 'x', layer: 1 },
  L: { axis: 'x', layer: -1 },
  F: { axis: 'z', layer: 1 },
  B: { axis: 'z', layer: -1 },
}

const AXIS_INDEX: Record<Axis, 0 | 1 | 2> = { x: 0, y: 1, z: 2 }

/**
 * Work out which layer a move turns and by how much.
 *
 * "Clockwise" in cube notation means clockwise while looking AT that face.
 * Looking at a face means looking against its outward normal, and a clockwise
 * turn seen that way is a negative (right-hand rule) rotation about the
 * outward normal. U, R, F face the positive axis; D, L, B face the negative
 * axis, which flips the sign once more.
 */
export function getLayerTurn(move: Pick<ParsedMove, 'face' | 'turns'>): LayerTurn {
  const { axis, layer } = FACE_LAYERS[move.face]
  const clockwiseQuarter = (-layer * Math.PI) / 2
  // turns: 1 = clockwise, -1 = counter-clockwise, 2 = half turn
  return { axis, layer, angle: move.turns * clockwiseQuarter }
}

/** Whether a cubie at `position` belongs to the layer that turns */
export function isInLayer(position: readonly [number, number, number], turn: LayerTurn): boolean {
  return position[AXIS_INDEX[turn.axis]] === turn.layer
}

/** Animation length: a half turn travels twice as far, so it gets a little longer */
export function getTurnDurationSeconds(turns: ParsedMove['turns']): number {
  return turns === 2 ? 0.8 : 0.5
}
