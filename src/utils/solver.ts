import { Cube, initSolver as initRubikSolver, solve } from 'rubik-solver'
import type { CubeFaces, ParsedMove } from '../types/cube'
import { convertToCubeJsString } from './cubeStateConversion'
import { parseSolution } from './moveDescriptions'
import { findPieceErrors } from './cubePieces'
import { findShortSolution } from './shortSolution'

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

  // Never hand an impossible cube to the solver: on some impossible states
  // its search never finishes and would freeze the page.
  const pieceErrors = findPieceErrors(faceletString)
  if (pieceErrors.length > 0) {
    throw new Error('Cube state is impossible: ' + pieceErrors.join('; '))
  }

  const cube = Cube.fromString(faceletString)

  if (cube.isSolved()) {
    return []
  }

  // Kociemba returns the first solution it finds, which can be long for a cube
  // that is only a few turns from solved. Try the provably shortest first.
  const shortSolution = findShortSolution(cube)
  const algorithm = shortSolution ? shortSolution.join(' ') : solve(cube)

  if (!algorithm) {
    throw new Error('No solution found')
  }

  // Independent check: replay the solver's moves on a fresh copy of the
  // user's cube. rubik-solver still returns a move list for physically
  // impossible cubes (twisted corner, flipped edge, parity error), so a
  // returned algorithm is not proof that it solves this cube.
  const verificationCube = Cube.fromString(faceletString)
  verificationCube.move(algorithm)
  if (!verificationCube.isSolved()) {
    throw new Error('Cube state is impossible: solution does not solve it')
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
