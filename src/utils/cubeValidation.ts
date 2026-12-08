import type { CubeColor, CubeFaces, ValidationResult } from '../types/cube'
import { COLOR_TO_FACE_LETTER, FACE_ENTRY_ORDER } from '../constants/colors'
import { convertToCubeJsString } from './cubeStateConversion'
import { findPieceErrors } from './cubePieces'

/** Count stickers of each color across all faces */
function countColors(faces: CubeFaces): Record<CubeColor, number> {
  const counts: Record<CubeColor, number> = {
    green: 0,
    red: 0,
    blue: 0,
    orange: 0,
    white: 0,
    yellow: 0,
  }

  for (const faceKey of FACE_ENTRY_ORDER) {
    for (const sticker of faces[faceKey]) {
      if (sticker) counts[sticker]++
    }
  }

  return counts
}

/**
 * Run validation on the manually entered cube.
 * Checks stickers, centers and colour counts first. If those pass, checks that
 * the stickers form real, unique pieces with a possible twist, flip and parity
 * (see cubePieces.ts) so impossible cubes never reach the solver.
 */
export function validateCube(faces: CubeFaces): ValidationResult {
  const reasons: string[] = []

  // 1. All stickers filled
  let emptyCount = 0

  for (const faceKey of FACE_ENTRY_ORDER) {
    for (let i = 0; i < 9; i++) {
      if (faces[faceKey][i] === null) {
        emptyCount++
      }
    }
  }

  if (emptyCount > 0) {
    reasons.push(
      emptyCount === 54
        ? 'Incomplete Cube'
        : 'Some Squares Are Empty',
    )
  }

  // 2. Correct center colors
  for (const faceKey of FACE_ENTRY_ORDER) {
    const center = faces[faceKey][4]

    if (center !== faceKey) {
      reasons.push('Duplicate Center Colors Detected')
      break
    }
  }

  // 3. Correct sticker counts
  const counts = countColors(faces)

  for (const color of FACE_ENTRY_ORDER) {
    const count = counts[color]
    const label =
      color.charAt(0).toUpperCase() + color.slice(1)

    if (count < 9) {
      reasons.push(`9 ${label} Stickers Required`)
    } else if (count > 9) {
      reasons.push(`Too Many ${label} Stickers`)
    }
  }

  // 4. Piece checks. Only run once every square is filled with the right
  // counts; otherwise they would just repeat the problems listed above.
  if (reasons.length === 0) {
    reasons.push(...findPieceErrors(convertToCubeJsString(faces)))
  }

  return {
    valid: reasons.length === 0,
    reasons: [...new Set(reasons)],
  }
}

/** Map a color to its face letter (exported for tests) */
export { COLOR_TO_FACE_LETTER }