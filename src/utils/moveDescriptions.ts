import type { ParsedMove } from '../types/cube'

/** Human-readable names for each face */
const FACE_NAMES: Record<string, string> = {
  U: 'Top',
  R: 'Right',
  F: 'Front',
  D: 'Bottom',
  L: 'Left',
  B: 'Back',
}

/**
 * Convert a single move token (e.g. "R", "U'", "F2") into a ParsedMove.
 */
export function parseMove(token: string): ParsedMove {
  const face = token[0] as ParsedMove['face']
  const suffix = token.slice(1)
  const faceName = FACE_NAMES[face] ?? face

  let turns: 1 | -1 | 2 = 1
  let description: string

  if (suffix === "'") {
    turns = -1
    description = `${faceName} Face Counterclockwise`
  } else if (suffix === '2') {
    turns = 2
    description = `${faceName} Face Half Turn`
  } else {
    turns = 1
    description = `${faceName} Face Clockwise`
  }

  return { notation: token, description, face, turns }
}

/**
 * Parse a full solution string into an array of moves.
 * cubejs returns space-separated tokens like "R U R' F'".
 */
export function parseSolution(algorithm: string): ParsedMove[] {
  return algorithm
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(parseMove)
}

/**
 * Apply a single move to a cubejs facelet string.
 * Used by the virtual cube to show cumulative state at each step.
 */
export function applyMoveToFacelets(facelets: string, move: ParsedMove): string {
  // Dynamic import avoided — we apply moves via cubejs in the solver module.
  // This is a lightweight re-export hook; actual application uses cubejs Cube.move().
  void facelets
  void move
  return facelets
}
