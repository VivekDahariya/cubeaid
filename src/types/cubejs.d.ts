/** Type declarations for the cubejs CommonJS library */
declare module 'cubejs' {
  interface CubeState {
    center: number[]
    cp: number[]
    co: number[]
    ep: number[]
    eo: number[]
  }

  class Cube {
    constructor(other?: Cube | CubeState)
    init(state: Cube | CubeState): void
    identity(): void
    toJSON(): CubeState
    asString(): string
    clone(): Cube
    randomize(): Cube
    isSolved(): boolean
    move(algorithm: string | number | number[]): void
    solve(maxDepth?: number): string

    static fromString(str: string): Cube
    static random(): Cube
    static inverse(algorithm: string | number | number[]): string | number[]
    static initSolver(): void
    static scramble(): string
  }

  export = Cube
}

declare module 'cubejs/lib/cube.js' {
  import Cube from 'cubejs'
  export = Cube
}

declare module 'cubejs/lib/solve.js' {
  // Side-effect module that adds solve methods to Cube
}
