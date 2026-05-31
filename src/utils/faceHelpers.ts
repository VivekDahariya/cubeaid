import type { CubeColor, FaceKey, FaceStickers } from '../types/cube'
import { FACE_ENTRY_ORDER } from '../constants/colors'

/**
 * Create an empty face with the center sticker pre-filled and locked.
 */
export function createEmptyFace(centerColor: CubeColor): FaceStickers {
  const face: FaceStickers = Array(9).fill(null)
  face[4] = centerColor
  return face
}

/**
 * Create a fresh cube with all six faces initialized (centers only).
 */
export function createEmptyCube(): Record<FaceKey, FaceStickers> {
  return Object.fromEntries(
    FACE_ENTRY_ORDER.map((key) => [key, createEmptyFace(key)]),
  ) as Record<FaceKey, FaceStickers>
}

/**
 * Check whether every non-center sticker on a face has been painted.
 */
export function isFaceComplete(face: FaceStickers): boolean {
  return face.every((sticker, index) => index === 4 || sticker !== null)
}

/**
 * Check whether all six faces have every sticker filled.
 */
export function isCubeComplete(faces: Record<FaceKey, FaceStickers>): boolean {
  return FACE_ENTRY_ORDER.every((key) => isFaceComplete(faces[key]))
}
