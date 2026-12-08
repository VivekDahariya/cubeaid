/**
 * Short-solution test for CubeAid (nearly-solved cubes get SHORT solutions).
 * Compiles the REAL src/ code and checks generateSolution():
 *   - one turn from solved -> exactly 1 move (it used to return 8)
 *   - k-move scrambles (k <= 8) never get more than k moves, and every
 *     solution is replayed on the cube and must really solve it
 *   - lengths are checked against an independent brute-force search (<= 4 moves),
 *     so "short" is proven to be "shortest", not just short
 *   - never longer than plain Kociemba
 *   - deep scrambles still fall back to Kociemba and are solved
 *   - timing of the first and later calls
 * Run from the project root:  node scripts/verify-short-solution.cjs
 */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const root = process.cwd()
const outDir = path.join(root, 'node_modules', '.cache', 'cubeaid-verify-short')
fs.rmSync(outDir, { recursive: true, force: true })
for (const dir of ['utils', 'constants', 'types']) {
  for (const f of fs.readdirSync(path.join(root, 'src', dir)).filter((n) => n.endsWith('.ts'))) {
    const js = ts.transpileModule(fs.readFileSync(path.join(root, 'src', dir, f), 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    }).outputText
    fs.mkdirSync(path.join(outDir, dir), { recursive: true })
    fs.writeFileSync(path.join(outDir, dir, f.replace(/\.ts$/, '.js')), js)
  }
}
const { generateSolution, initSolver, Cube } = require(path.join(outDir, 'utils', 'solver.js'))
const { scrambleToFaces } = require(path.join(outDir, 'utils', 'scramble.js'))
const { convertToCubeJsString } = require(path.join(outDir, 'utils', 'cubeStateConversion.js'))
const { solve } = require(path.join(root, 'node_modules', 'rubik-solver'))

let passed = 0, failed = 0
const check = (ok, name, detail = '') => { ok ? passed++ : failed++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : '- ' + detail) }
const letters = 'URFDLB', suffix = ['', "'", '2']
const MOVES = letters.split('').flatMap((l) => suffix.map((s) => l + s))
const randomMoves = (n) => {
  const out = []
  while (out.length < n) { const m = MOVES[(Math.random() * 18) | 0]; if (!out.length || out[out.length - 1][0] !== m[0]) out.push(m) }
  return out
}
/** Independent reference: plain depth-limited DFS, shortest solution length (null if > maxDepth) */
function bruteForceLength(startString, maxDepth) {
  const solved = new Cube().asString()
  const dfs = (cube, depth, last) => {
    if (cube.asString() === solved) return true
    if (depth === 0) return false
    for (const m of MOVES) { if (m[0] === last) continue; if (dfs(cube.clone().move(m), depth - 1, m[0])) return true }
    return false
  }
  for (let d = 0; d <= maxDepth; d++) if (dfs(Cube.fromString(startString), d, '')) return d
  return null
}
const replaySolves = (faces, solution) => {
  const cube = Cube.fromString(convertToCubeJsString(faces))
  for (const m of solution) cube.move(m.notation)
  return cube.isSolved()
}

async function main() {
  await initSolver()

  // One turn from solved: every single move, every cube must give exactly 1 move
  let oneMoveOk = 0
  for (const m of MOVES) {
    const faces = await scrambleToFaces([m])
    const sol = await generateSolution(faces)
    if (sol.length === 1 && replaySolves(faces, sol)) oneMoveOk++
  }
  check(oneMoveOk === 18, 'all 18 single-turn cubes are solved in exactly 1 move (was 8)', `${oneMoveOk}/18`)

  // k-move scrambles
  for (const k of [2, 3, 4, 5, 6, 7, 8]) {
    let ok = 0, total = 15
    for (let i = 0; i < total; i++) {
      const faces = await scrambleToFaces(randomMoves(k))
      const sol = await generateSolution(faces)
      if (sol.length <= k && replaySolves(faces, sol)) ok++
    }
    check(ok === total, `${total} random ${k}-move scrambles: solution <= ${k} moves and really solves`, `${ok}/${total}`)
  }

  // Shortest, proven against an independent search
  let optimal = 0
  const totalOpt = 30
  for (let i = 0; i < totalOpt; i++) {
    const faces = await scrambleToFaces(randomMoves(1 + (i % 4)))
    const sol = await generateSolution(faces)
    if (sol.length === bruteForceLength(convertToCubeJsString(faces), 4)) optimal++
  }
  check(optimal === totalOpt, `${totalOpt} cubes (1-4 moves): length equals the independent brute-force shortest`, `${optimal}/${totalOpt}`)

  // Never longer than Kociemba alone
  let notLonger = 0
  const totalK = 20
  for (let i = 0; i < totalK; i++) {
    const faces = await scrambleToFaces(randomMoves(3 + (i % 6)))
    const sol = await generateSolution(faces)
    const kociemba = solve(Cube.fromString(convertToCubeJsString(faces))).split(' ').length
    if (sol.length <= kociemba) notLonger++
  }
  check(notLonger === totalK, `${totalK} cubes: never longer than Kociemba alone`, `${notLonger}/${totalK}`)

  // Deep scrambles fall back to Kociemba and still solve
  let deepOk = 0
  const totalDeep = 8
  for (let i = 0; i < totalDeep; i++) {
    const faces = await scrambleToFaces(randomMoves(25))
    const sol = await generateSolution(faces)
    if (sol.length > 0 && replaySolves(faces, sol)) deepOk++
  }
  check(deepOk === totalDeep, `${totalDeep} deep 25-move scrambles still solved (Kociemba fallback)`, `${deepOk}/${totalDeep}`)

  // Solved cube stays 0 moves
  check((await generateSolution(await scrambleToFaces(['R', "R'"]))).length === 0, 'already-solved cube still gives 0 moves')

  // Timing
  const slowFaces = await scrambleToFaces(randomMoves(25))
  const t0 = Date.now(); await generateSolution(slowFaces); const dt = Date.now() - t0
  const times = []
  for (let i = 0; i < 5; i++) { const f = await scrambleToFaces(randomMoves(25)); const t = Date.now(); await generateSolution(f); times.push(Date.now() - t) }
  console.log(`   timing: 25-move cube (search + Kociemba) ${dt} ms; five more: ${times.join(', ')} ms`)
  check(Math.max(...times) < 4000, 'worst-case time for a deep scramble stays under 4 s', `${Math.max(...times)} ms`)

  console.log(`RESULT: ${passed} passed, ${failed} failed`)
  process.exit(failed ? 1 : 0)
}
main()
