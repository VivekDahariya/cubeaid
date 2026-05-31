import Cube from 'cubejs'
import type { CubeFaces } from '../types/cube'
import { convertToCubeJsString } from './cubeStateConversion'
import { parseSolution } from './moveDescriptions'
import type { ParsedMove } from '../types/cube'

// Load solve.js side effects (adds initSolver and solve to Cube)
// import 'cubejs/lib/solve.js'

let solverReady = false
let solverInitPromise: Promise<void> | null = null

/**
 * Initialize the cubejs Kociemba solver (takes ~4-5 seconds on first call).
 * Safe to call multiple times — subsequent calls return immediately.
 */
export function initSolver(): Promise<void> {
  if (solverReady) return Promise.resolve()
  if (solverInitPromise) return solverInitPromise

  solverInitPromise = new Promise((resolve) => {
    // initSolver is CPU-heavy; yield to UI thread first
    setTimeout(() => {
      Cube.initSolver()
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
 * Generate a step-by-step solution for the given cube faces.
 * Returns parsed moves ready for the solve UI.
 */
export async function generateSolution(faces: CubeFaces): Promise<ParsedMove[]> {
  await initSolver()

  const faceletString = convertToCubeJsString(faces)
  const cube = Cube.fromString(faceletString)

  if (cube.isSolved()) {
    return []
  }

  const algorithm = cube.solve()
  return parseSolution(algorithm)
}

/**
 * Build a cubejs Cube instance from our face data.
 */
export function createCubeFromFaces(faces: CubeFaces): InstanceType<typeof Cube> {
  return Cube.fromString(convertToCubeJsString(faces))
}

/**
 * Apply a sequence of moves to a facelet string and return the result.
 */
export function applyMoves(initialFacelets: string, moves: ParsedMove[]): string {
  const cube = Cube.fromString(initialFacelets)
  for (const move of moves) {
    cube.move(move.notation)
  }
  return cube.asString()
}

export { Cube }
