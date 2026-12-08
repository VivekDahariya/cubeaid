import { Cube } from 'rubik-solver'

/**
 * Shortest-solution search for nearly-solved cubes.
 *
 * Kociemba's two-phase solver stops at the first solution it finds, so a
 * cube one turn from solved can come back with 8 moves. This does a
 * meet-in-the-middle search instead: every cube reachable from the user's
 * cube in up to HALF_DEPTH moves is matched against every cube that is up to
 * HALF_DEPTH moves from solved. Combining the two halves gives the PROVABLY
 * shortest solution whenever one of 2 × HALF_DEPTH moves or fewer exists.
 * Cubes that need more moves return null and the caller uses Kociemba.
 */

/** Moves searched from each side; solutions up to 2 × this are found optimally */
export const HALF_DEPTH = 4
export const MAX_SHORT_SOLUTION_MOVES = HALF_DEPTH * 2

const MOVES = ['U', "U'", 'U2', 'R', "R'", 'R2', 'F', "F'", 'F2', 'D', "D'", 'D2', 'L', "L'", 'L2', 'B', "B'", 'B2']

function inverseMove(move: string): string {
  return move.endsWith('2') ? move : move.endsWith("'") ? move[0] : move + "'"
}

/** Every cube within `depth` moves of `start`, mapped to the shortest move list reaching it */
function reachableStates(start: Cube, depth: number): Map<string, string[]> {
  const seen = new Map<string, string[]>()
  seen.set(start.asString(), [])
  let frontier: { cube: Cube; path: string[] }[] = [{ cube: start, path: [] }]

  for (let level = 0; level < depth; level++) {
    const next: { cube: Cube; path: string[] }[] = []
    for (const { cube, path } of frontier) {
      for (const move of MOVES) {
        const child = cube.clone().move(move)
        const key = child.asString()
        if (seen.has(key)) continue
        const childPath = [...path, move]
        seen.set(key, childPath)
        next.push({ cube: child, path: childPath })
      }
    }
    frontier = next
  }
  return seen
}

/** Cubes within HALF_DEPTH moves of solved. Independent of the user's cube, so built once. */
let solvedNeighbourhood: Map<string, string[]> | null = null

/**
 * Find a shortest solution of at most MAX_SHORT_SOLUTION_MOVES moves,
 * or null if the cube needs more. The solver tables must be initialised
 * first (initSolver). The cube passed in is not modified.
 */
export function findShortSolution(cube: Cube): string[] | null {
  if (solvedNeighbourhood === null) {
    solvedNeighbourhood = reachableStates(new Cube(), HALF_DEPTH)
  }
  const fromUser = reachableStates(cube.clone(), HALF_DEPTH)

  let best: string[] | null = null
  for (const [key, forwardPath] of fromUser) {
    const backwardPath = solvedNeighbourhood.get(key)
    if (!backwardPath) continue
    const total = forwardPath.length + backwardPath.length
    if (best === null || total < best.length) {
      // user cube -> shared state -> solved: undo the path that led from solved to the shared state
      best = [...forwardPath, ...backwardPath.slice().reverse().map(inverseMove)]
    }
  }
  return best
}
