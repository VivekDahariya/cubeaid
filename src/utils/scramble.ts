import type { CubeFaces } from '../types/cube'
import { Cube, initSolver } from './solver'
import { parseCubeJsString } from './cubeStateConversion'

/** Longest scramble Quick Fill accepts (a normal scramble is 20-25 moves) */
export const MAX_SCRAMBLE_MOVES = 100

/** Example shown in the Quick Fill help text */
export const SCRAMBLE_EXAMPLE = "U R2 B D' L2 F"

export type ScrambleParseResult =
  | { ok: true; moves: string[] }
  | { ok: false; error: string }

/** One or more moves written together, e.g. "R", "U'", "F2", "R2'", "RUR'" */
const TOKEN_PATTERN = /^(?:[URFDLB](?:2'|'2|2|')?)+$/
const MOVE_PATTERN = /([URFDLB])(2'|'2|2|')?/g

/**
 * Parse scramble notation into a clean move list.
 * Moves are U R F D L B (a clockwise quarter turn of that face), optionally
 * followed by ' (counter-clockwise) or 2 (half turn). A half turn written
 * R2' or R'2 is normalised to R2. Separators: spaces, commas or line breaks.
 * Anything else (lowercase, wide moves like Rw, slice moves M/E/S, cube
 * rotations x/y/z) is rejected with a message naming the offending text.
 */
export function parseScramble(input: string): ScrambleParseResult {
  const normalised = input.replace(/[’‘′`´]/g, "'").trim()
  if (normalised === '') {
    return { ok: false, error: 'Type a scramble first, for example: ' + SCRAMBLE_EXAMPLE }
  }

  const tokens = normalised.split(/[\s,]+/).filter((t) => t !== '')
  const moves: string[] = []

  for (const token of tokens) {
    if (!TOKEN_PATTERN.test(token)) {
      return {
        ok: false,
        error: `"${token}" is not a valid move. Use only U R F D L B (capital letters), optionally followed by ' or 2.`,
      }
    }
    for (const match of token.matchAll(MOVE_PATTERN)) {
      const suffix = match[2]
      moves.push(match[1] + (suffix === undefined ? '' : suffix === "'" ? "'" : '2'))
    }
  }

  if (moves.length > MAX_SCRAMBLE_MOVES) {
    return {
      ok: false,
      error: `Too many moves (${moves.length}). The limit is ${MAX_SCRAMBLE_MOVES}.`,
    }
  }

  return { ok: true, moves }
}

/**
 * Apply moves to a solved cube (White up, Green front) with the same cube
 * library the solver uses, and return the six face grids in entry format.
 * The result is always a physically real cube.
 */
export async function scrambleToFaces(moves: string[]): Promise<CubeFaces> {
  await initSolver()
  const cube = new Cube()
  cube.move(moves.join(' '))
  return parseCubeJsString(cube.asString())
}
