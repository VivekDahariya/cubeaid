import type { CubeColor, CubeFaces, FaceKey } from '../types/cube'
import {
  COLOR_TO_FACE_LETTER,
  CUBEJS_FACE_ORDER,
} from '../constants/colors'

/**
 * Convert a user-entered 3×3 face grid into 9 cubejs facelet letters.
 *
 * Grid layout (row-major, user view with correct global orientation):
 *   [0][1][2]  ← top row (toward Up for side faces, toward Back for White face)
 *   [3][4][5]  ← center locked
 *   [6][7][8]  ← bottom row (toward Down for side faces, toward Front for White face)
 *
 * When entering White (Up): green is at the bottom of the grid (indices 6,7,8).
 * When entering Yellow (Down): green is at the top of the grid (indices 0,1,2).
 * Side faces (Green/Red/Blue/Orange): white is at the top, yellow at the bottom.
 */
function faceGridToLetters(grid: (CubeColor | null)[]): string[] {
  return grid.map((color) => {
    if (!color) return '?'
    return COLOR_TO_FACE_LETTER[color]
  })
}

/**
 * Build the 54-character facelet string required by cubejs.
 *
 * cubejs order: U R F D L B (9 stickers each, left-to-right top-to-bottom per face).
 * Our fixed orientation maps directly:
 *   White=U, Red=R, Green=F, Yellow=D, Orange=L, Blue=B
 */
export function convertToCubeJsString(faces: CubeFaces): string {
  const faceLetters: Record<FaceKey, string[]> = {
    green: faceGridToLetters(faces.green),
    red: faceGridToLetters(faces.red),
    blue: faceGridToLetters(faces.blue),
    orange: faceGridToLetters(faces.orange),
    white: faceGridToLetters(faces.white),
    yellow: faceGridToLetters(faces.yellow),
  }

  // Concatenate in cubejs face order
  return CUBEJS_FACE_ORDER.map((key) => faceLetters[key].join('')).join('')
}

/**
 * Parse a cubejs facelet string back into our six face grids.
 * Used by the 3D virtual cube to display the current state.
 */
export function parseCubeJsString(faceletString: string): CubeFaces {
  const result = {} as CubeFaces
  const letterToColor = Object.fromEntries(
    Object.entries(COLOR_TO_FACE_LETTER).map(([color, letter]) => [letter, color as CubeColor]),
  ) as Record<string, CubeColor>

  CUBEJS_FACE_ORDER.forEach((faceKey, faceIndex) => {
    const start = faceIndex * 9
    const slice = faceletString.slice(start, start + 9)
    result[faceKey] = slice.split('').map((letter) => letterToColor[letter] ?? null)
  })

  return result
}

/**
 * Build a solved cube facelet string (useful for testing).
 */
export function solvedFaceletString(): string {
  return 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB'
}
