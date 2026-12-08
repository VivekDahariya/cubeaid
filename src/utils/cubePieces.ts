import type { CubeColor } from '../types/cube'
import { FACE_LETTER_TO_COLOR } from '../constants/colors'

/**
 * Piece-level ("cubie") validation of a 54-character facelet string.
 *
 * Colour counts alone cannot tell a real cube from an impossible one. A face
 * entered rotated keeps 9 of every colour but breaks pieces apart. Worse, the
 * rubik-solver search never finishes on some impossible states (for example
 * the same edge piece appearing twice) and would freeze the browser tab. So
 * every state must pass these checks BEFORE it reaches the solver.
 *
 * Facelet indices follow the solver's URFDLB convention:
 *   U = 0-8, R = 9-17, F = 18-26, D = 27-35, L = 36-44, B = 45-53,
 * each face read row by row from its top-left sticker.
 */

/** Sticker positions of the 8 corner slots: URF, UFL, ULB, UBR, DFR, DLF, DBL, DRB */
const CORNER_FACELETS = [
  [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
  [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51],
]
/** Colours of the 8 real corner pieces, U/D sticker first, then clockwise */
const CORNER_PIECES = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB']

/** Sticker positions of the 12 edge slots: UR UF UL UB DR DF DL DB FR FL BL BR */
const EDGE_FACELETS = [
  [5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25],
  [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14],
]
/** Colours of the 12 real edge pieces, in their reference (unflipped) order */
const EDGE_PIECES = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR']

const pieceName = (letters: string) =>
  [...letters].map((letter) => FACE_LETTER_TO_COLOR[letter] as CubeColor).join('-')

/** Number of swaps needed to sort a permutation, modulo 2 (0 = even, 1 = odd). */
function permutationParity(permutation: number[]): number {
  let parity = 0
  for (let i = 0; i < permutation.length; i++) {
    for (let j = i + 1; j < permutation.length; j++) {
      if (permutation[i] > permutation[j]) parity ^= 1
    }
  }
  return parity
}

/**
 * Check that the stickers form 8 real corners and 12 real edges, each exactly
 * once, with a possible total twist, total flip and permutation parity.
 * Returns user-facing reasons; an empty list means the cube can be solved.
 */
export function findPieceErrors(facelets: string): string[] {
  const reasons: string[] = []

  // ---- Corners: identify each piece and how it is twisted (0, 1 or 2) ----
  const cornerPieces: number[] = []
  let twistSum = 0
  for (const slot of CORNER_FACELETS) {
    const stickers = slot.map((index) => facelets[index])
    // Twist = which of the 3 positions holds the piece's White/Yellow sticker
    const twist = stickers.findIndex((letter) => letter === 'U' || letter === 'D')
    // Read the stickers starting from the White/Yellow one, going clockwise
    const reading = twist < 0 ? '' : stickers[twist] + stickers[(twist + 1) % 3] + stickers[(twist + 2) % 3]
    const piece = CORNER_PIECES.indexOf(reading)
    if (piece < 0) {
      reasons.push(`Impossible Corner: ${pieceName(stickers.join(''))}`)
      continue
    }
    cornerPieces.push(piece)
    twistSum += twist
  }

  // ---- Edges: identify each piece and whether it is flipped (0 or 1) ----
  const edgePieces: number[] = []
  let flipSum = 0
  for (const slot of EDGE_FACELETS) {
    const stickers = slot.map((index) => facelets[index]).join('')
    const unflipped = EDGE_PIECES.indexOf(stickers)
    const flipped = EDGE_PIECES.indexOf(stickers[1] + stickers[0])
    if (unflipped < 0 && flipped < 0) {
      reasons.push(`Impossible Edge: ${pieceName(stickers)}`)
      continue
    }
    edgePieces.push(unflipped >= 0 ? unflipped : flipped)
    flipSum += unflipped >= 0 ? 0 : 1
  }

  // Each real piece must appear exactly once
  const duplicates = (found: number[], names: string[]) =>
    names.filter((_, piece) => found.filter((p) => p === piece).length > 1)
  for (const name of duplicates(cornerPieces, CORNER_PIECES)) reasons.push(`Duplicate Corner: ${pieceName(name)}`)
  for (const name of duplicates(edgePieces, EDGE_PIECES)) reasons.push(`Duplicate Edge: ${pieceName(name)}`)

  // The orientation and parity rules only make sense once all pieces are real and unique
  if (reasons.length > 0) {
    reasons.push('A Face May Be Entered Rotated — Check Each Face Against The Reference')
    return reasons
  }

  // A real cube's corner twists always add up to a multiple of 3 ...
  if (twistSum % 3 !== 0) reasons.push('One Corner Is Twisted In Place')
  // ... and its edge flips always add up to an even number
  if (flipSum % 2 !== 0) reasons.push('One Edge Is Flipped In Place')
  // Any face turn swaps corners and edges together, so their parities always match
  if (permutationParity(cornerPieces) !== permutationParity(edgePieces)) {
    reasons.push('Two Pieces Are Swapped')
  }

  return reasons
}
