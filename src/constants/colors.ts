import type { CubeColor, FaceKey } from '../types/cube'

/**
 * Fixed cube orientation used throughout CubeAid.
 * Green = Front, Red = Right, Blue = Back, Orange = Left, White = Up, Yellow = Down
 */

/** cubejs face letter for each color */
export const COLOR_TO_FACE_LETTER: Record<CubeColor, string> = {
  white: 'U',
  red: 'R',
  green: 'F',
  yellow: 'D',
  orange: 'L',
  blue: 'B',
}

/** Reverse mapping: cubejs letter → our color key */
export const FACE_LETTER_TO_COLOR: Record<string, CubeColor> = {
  U: 'white',
  R: 'red',
  F: 'green',
  D: 'yellow',
  L: 'orange',
  B: 'blue',
}

/** Display metadata for each sticker color */
export const COLOR_INFO: Record<
  CubeColor,
  { label: string; hex: string; tailwind: string; emoji: string }
> = {
  green: { label: 'Green', hex: '#22c55e', tailwind: 'bg-cube-green', emoji: '🟩' },
  red: { label: 'Red', hex: '#ef4444', tailwind: 'bg-cube-red', emoji: '🟥' },
  blue: { label: 'Blue', hex: '#3b82f6', tailwind: 'bg-cube-blue', emoji: '🟦' },
  orange: { label: 'Orange', hex: '#f97316', tailwind: 'bg-cube-orange', emoji: '🟧' },
  white: { label: 'White', hex: '#f8fafc', tailwind: 'bg-cube-white', emoji: '⬜' },
  yellow: { label: 'Yellow', hex: '#eab308', tailwind: 'bg-cube-yellow', emoji: '🟨' },
}

/** Ordered list of all colors for the palette */
export const ALL_COLORS: CubeColor[] = [
  'green',
  'red',
  'blue',
  'orange',
  'white',
  'yellow',
]

/** Face entry order — users must fill faces in this exact sequence */
export const FACE_ENTRY_ORDER: FaceKey[] = [
  'green',
  'red',
  'blue',
  'orange',
  'white',
  'yellow',
]

/** Human-readable titles for each face entry step */
export const FACE_TITLES: Record<FaceKey, string> = {
  green: 'Fill Green-Centered Face',
  red: 'Fill Red-Centered Face',
  blue: 'Fill Blue-Centered Face',
  orange: 'Fill Orange-Centered Face',
  white: 'Fill White-Centered Face',
  yellow: 'Fill Yellow-Centered Face',
}

/** cubejs face string order: U, R, F, D, L, B */
export const CUBEJS_FACE_ORDER: FaceKey[] = [
  'white',
  'red',
  'green',
  'yellow',
  'orange',
  'blue',
]

/** Valid corner piece color triplets (sorted for comparison) */
export const VALID_CORNERS: string[][] = [
  ['F', 'R', 'U'],
  ['F', 'L', 'U'],
  ['B', 'L', 'U'],
  ['B', 'R', 'U'],
  ['F', 'R', 'D'],
  ['F', 'L', 'D'],
  ['B', 'L', 'D'],
  ['B', 'R', 'D'],
]

/** Valid edge piece color pairs (sorted for comparison) */
export const VALID_EDGES: string[][] = [
  ['R', 'U'],
  ['F', 'U'],
  ['L', 'U'],
  ['B', 'U'],
  ['R', 'D'],
  ['F', 'D'],
  ['L', 'D'],
  ['B', 'D'],
  ['F', 'R'],
  ['F', 'L'],
  ['B', 'L'],
  ['B', 'R'],
]

/** Placeholder contact info — replace with real values later */
export const CONTACT_INFO = {
  email: 'hello@cubeaid.example.com',
  instagram: '@cubeaid_official',
}
