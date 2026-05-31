import type { CubeColor, CubeFaces, ValidationResult } from '../types/cube'
import {
  COLOR_TO_FACE_LETTER,
  FACE_ENTRY_ORDER,
  VALID_CORNERS,
  VALID_EDGES,
} from '../constants/colors'
import { convertToCubeJsString } from './cubeStateConversion'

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

/** cubejs facelet indices for each of the 12 edges (two facelets per edge) */
const EDGE_FACELETS: [number, number][] = [
  [5, 28], [7, 19], [3, 10], [1, 37], // U edges
  [32, 50], [25, 16], [34, 43], [41, 52], // D edges
  [21, 23], [12, 14], [39, 48], [30, 46], // middle edges
]

/** cubejs facelet indices for each of the 8 corners (three facelets per corner) */
const CORNER_FACELETS: [number, number, number][] = [
  [2, 20, 18], [0, 9, 38], [6, 36, 11], [8, 29, 45],
  [26, 24, 15], [17, 27, 35], [33, 44, 42], [47, 53, 51],
]

function getFaceletLetters(faces: CubeFaces): string {
  return convertToCubeJsString(faces)
}

/**
 * Validate corner orientation sum — must be divisible by 3 for a solvable cube.
 */
function validateCornerOrientation(facelets: string): boolean {
  let sum = 0
  for (const [a, b, c] of CORNER_FACELETS) {
    const letters = [facelets[a], facelets[b], facelets[c]]
    // Find which letter is U or D to determine orientation
    let ori = 0
    for (let i = 0; i < 3; i++) {
      if (letters[i] === 'U' || letters[i] === 'D') {
        ori = i
        break
      }
    }
    sum += ori
  }
  return sum % 3 === 0
}

/**
 * Validate edge orientation sum — must be even for a solvable cube.
 */
function validateEdgeOrientation(facelets: string): boolean {
  let sum = 0
  for (const [a, b] of EDGE_FACELETS) {
    if (facelets[a] === 'U' || facelets[a] === 'D') {
      sum += 0
    } else if (facelets[b] === 'U' || facelets[b] === 'D') {
      sum += 1
    }
  }
  return sum % 2 === 0
}

/**
 * Validate permutation parity — corner and edge permutations must share parity.
 */
function validatePermutationParity(facelets: string): boolean {
  // Build corner permutation by matching found triplets to valid corners
  const cornerPerm: number[] = []
  for (const indices of CORNER_FACELETS) {
    const letters = indices.map((i) => facelets[i]).sort().join('')
    const idx = VALID_CORNERS.findIndex(
      (c) => c.slice().sort().join('') === letters,
    )
    if (idx === -1) return false
    cornerPerm.push(idx)
  }

  const edgePerm: number[] = []
  for (const indices of EDGE_FACELETS) {
    const letters = indices.map((i) => facelets[i]).sort().join('')
    const idx = VALID_EDGES.findIndex(
      (e) => e.slice().sort().join('') === letters,
    )
    if (idx === -1) return false
    edgePerm.push(idx)
  }

  const cornerParity = permutationParity(cornerPerm)
  const edgeParity = permutationParity(edgePerm)
  return cornerParity === edgeParity
}

/** Count inversions to determine permutation parity (0 = even, 1 = odd) */
function permutationParity(perm: number[]): number {
  let inversions = 0
  for (let i = 0; i < perm.length; i++) {
    for (let j = i + 1; j < perm.length; j++) {
      if (perm[i] > perm[j]) inversions++
    }
  }
  return inversions % 2
}

/**
 * Run all validation rules on the manually entered cube.
 * Returns valid=true only when every check passes.
 */
export function validateCube(faces: CubeFaces): ValidationResult {
  const reasons: string[] = []

  // 1. All stickers filled
  let emptyCount = 0
  for (const faceKey of FACE_ENTRY_ORDER) {
    for (let i = 0; i < 9; i++) {
      if (faces[faceKey][i] === null) emptyCount++
    }
  }
  if (emptyCount > 0) {
    reasons.push(emptyCount === 54 ? 'Incomplete Cube' : 'Some Squares Are Empty')
  }

  // 2. Correct center colors
  for (const faceKey of FACE_ENTRY_ORDER) {
    const center = faces[faceKey][4]
    if (center !== faceKey) {
      reasons.push('Duplicate Center Colors Detected')
      break
    }
  }

  // 3. Correct sticker counts (9 of each color)
  const counts = countColors(faces)
  for (const color of FACE_ENTRY_ORDER) {
    const count = counts[color]
    const label = color.charAt(0).toUpperCase() + color.slice(1)
    if (count < 9) {
      reasons.push(`9 ${label} Stickers Required`)
    } else if (count > 9) {
      reasons.push(`Too Many ${label} Stickers`)
    }
  }

  // Stop here if basic checks fail — advanced checks need complete data
  if (reasons.length > 0) {
    return { valid: false, reasons: [...new Set(reasons)] }
  }

  const facelets = getFaceletLetters(faces)

  // 4. Valid edge combinations
  for (const indices of EDGE_FACELETS) {
    const pair = indices.map((i) => facelets[i]).sort().join('')
    const valid = VALID_EDGES.some((e) => e.slice().sort().join('') === pair)
    if (!valid) {
      reasons.push('Invalid Edge Pair')
      break
    }
  }

  // 5. Valid corner combinations
  for (const indices of CORNER_FACELETS) {
    const triple = indices.map((i) => facelets[i]).sort().join('')
    const valid = VALID_CORNERS.some((c) => c.slice().sort().join('') === triple)
    if (!valid) {
      reasons.push('Invalid Corner Orientation')
      break
    }
  }

  // 6. Solvability parity checks
  if (reasons.length === 0) {
    if (!validateCornerOrientation(facelets)) {
      reasons.push('Invalid Corner Orientation')
    }
    if (!validateEdgeOrientation(facelets)) {
      reasons.push('Invalid Edge Pair')
    }
    if (!validatePermutationParity(facelets)) {
      reasons.push('Invalid Cube State')
    }
  }

  return {
    valid: reasons.length === 0,
    reasons: [...new Set(reasons)],
  }
}

/** Map a color to its cubejs letter (exported for tests) */
export { COLOR_TO_FACE_LETTER }
