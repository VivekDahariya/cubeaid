/**
 * CubeAid type definitions for cube colors, faces, and application state.
 */

/** The six sticker colors on a standard Rubik's Cube */
export type CubeColor = 'green' | 'red' | 'blue' | 'orange' | 'white' | 'yellow'

/** Face keys used internally — mapped to standard face letters (U/R/F/D/L/B) */
export type FaceKey = 'green' | 'red' | 'blue' | 'orange' | 'white' | 'yellow'

/** A single face stored as 9 stickers (row-major, index 4 = center) */
export type FaceStickers = (CubeColor | null)[]

/** All six faces keyed by color name */
export type CubeFaces = Record<FaceKey, FaceStickers>

/** Validation result returned after checking cube configuration */
export interface ValidationResult {
  valid: boolean
  reasons: string[]
}

/** Parsed move for step-by-step solving */
export interface ParsedMove {
  /** Standard notation, e.g. "R", "U'", "F2" */
  notation: string
  /** Human-readable description */
  description: string
  /** Face letter for 3D animation */
  face: 'U' | 'R' | 'F' | 'D' | 'L' | 'B'
  /** 1 = clockwise, -1 = counter-clockwise, 2 = double turn */
  turns: 1 | -1 | 2
}

/** Application flow stages */
export type AppStage =
  | 'landing'
  | 'entry'
  | 'validation'
  | 'validating'
  | 'invalid'
  | 'valid'
  | 'generating'
  | 'solve'
  | 'complete'
