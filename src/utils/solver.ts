import { Cube, initSolver as initRubikSolver, solve } from 'rubik-solver'
import type { CubeFaces, ParsedMove } from '../types/cube'
import { convertToCubeJsString } from './cubeStateConversion'
import { parseSolution } from './moveDescriptions'

let solverReady = false
let solverInitPromise: Promise<void> | null = null

/**
 * Initialize the Kociemba solver lookup tables (~1–2s on first call).
 * rubik-solver's initSolver is synchronous; we wrap it in a Promise so the
 * UI can show a loading state without blocking the main thread upfront.
 */
export function initSolver(): Promise<void> {
  if (solverReady) return Promise.resolve()
  if (solverInitPromise) return solverInitPromise

  solverInitPromise = new Promise((resolve) => {
    setTimeout(() => {
      initRubikSolver()
      solverReady = true
      resolve()
    }, 50)
  })

  return solverInitPromise
}

/** Whether the solver lookup tables have been computed */
export function isSolverReady(): boolean {
  return solverReady
}

/**
 * Generate a step-by-step solution for the manually entered cube faces.
 * Accepts our face-grid data, converts to a 54-char facelet string,
 * and returns parsed moves ready for the solve UI.
 */
export async function generateSolution(
  faces: CubeFaces,
): Promise<ParsedMove[]> {
  await initSolver()

  const faceletString = convertToCubeJsString(faces)
  const cube = Cube.fromString(faceletString)

  if (cube.isSolved()) {
    return []
  }

  const algorithm = solve(cube)

  if (!algorithm) {
    throw new Error('No solution found')
  }

  return parseSolution(algorithm)
}

/** Build a Cube instance from our painted face data */
export function createCubeFromFaces(faces: CubeFaces): Cube {
  return Cube.fromString(convertToCubeJsString(faces))
}

/** Apply a sequence of moves to a facelet string and return the updated string */
export function applyMoves(initialFacelets: string, moves: ParsedMove[]): string {
  const cube = Cube.fromString(initialFacelets)
  for (const move of moves) {
    cube.move(move.notation)
  }
  return cube.asString()
}

export { Cube }
