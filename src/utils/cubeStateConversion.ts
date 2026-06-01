import type { CubeColor, CubeFaces, FaceKey } from '../types/cube'
import {
  COLOR_TO_FACE_LETTER,
  CUBEJS_FACE_ORDER,
} from '../constants/colors'

/** Map a 3×3 face grid to 9 facelet letters via direct color lookup. */
function faceGridToLetters(grid: (CubeColor | null)[]): string[] {
  return grid.map((color) => {
    if (!color) return '?'
    return COLOR_TO_FACE_LETTER[color]
  })
}

/**
 * Build the 54-character facelet string required by the solver.
 * Face order: U R F D L B — White, Red, Green, Yellow, Orange, Blue.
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

  // Concatenate in standard solver face order
  return CUBEJS_FACE_ORDER.map((key) => faceLetters[key].join('')).join('')
}

/**
 * Parse a 54-char facelet string back into our six face grids.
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
