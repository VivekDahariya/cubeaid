/**
 * Solver verification test for CubeAid.
 * Compiles the REAL src/ code (utils, constants, types) with the project's own
 * TypeScript into node_modules/.cache, then runs generateSolution() against:
 *   - a solved cube, 100 random scrambles (solution must actually solve them)
 *   - 3 physically impossible cubes (must be rejected, not "solved")
 * Run from the project root:  node scripts/verify-solver.cjs
 */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const root = process.cwd()
const outDir = path.join(root, 'node_modules', '.cache', 'cubeaid-verify')
fs.rmSync(outDir, { recursive: true, force: true })
for (const dir of ['utils', 'constants', 'types']) {
  for (const f of fs.readdirSync(path.join(root, 'src', dir)).filter((n) => n.endsWith('.ts'))) {
    const code = fs.readFileSync(path.join(root, 'src', dir, f), 'utf8')
    const js = ts.transpileModule(code, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    }).outputText
    fs.mkdirSync(path.join(outDir, dir), { recursive: true })
    fs.writeFileSync(path.join(outDir, dir, f.replace(/\.ts$/, '.js')), js)
  }
}

const { generateSolution, initSolver, Cube } = require(path.join(outDir, 'utils', 'solver.js'))
const { parseCubeJsString, solvedFaceletString } = require(path.join(outDir, 'utils', 'cubeStateConversion.js'))

let passed = 0, failed = 0
const pass = (name) => { passed++; console.log('PASS', name) }
const fail = (name, why) => { failed++; console.log('FAIL', name, '-', why) }

/** Independently replay the app's returned moves on the original state. */
function solvesIt(state, moves) {
  const cube = Cube.fromString(state)
  for (const m of moves) cube.move(m.notation)
  return cube.isSolved()
}

async function main() {
  await initSolver()
  const solved = solvedFaceletString()

  // 1. Solved cube -> zero moves
  const zero = await generateSolution(parseCubeJsString(solved))
  zero.length === 0 ? pass('solved cube returns 0 moves') : fail('solved cube', `${zero.length} moves`)

  // 2. Random valid scrambles -> returned solution must really solve the cube
  const faces = 'URFDLB', suffix = ['', "'", '2']
  let ok = 0
  for (let i = 0; i < 100; i++) {
    const scramble = Array.from({ length: 25 }, () => faces[(Math.random() * 6) | 0] + suffix[(Math.random() * 3) | 0]).join(' ')
    const state = Cube.fromString(solved).move(scramble).asString()
    try {
      const moves = await generateSolution(parseCubeJsString(state))
      if (solvesIt(state, moves)) ok++
      else fail('scramble', scramble)
    } catch (e) { fail('scramble threw', `${scramble} -> ${e.message}`) }
  }
  ok === 100 ? pass('100/100 random scrambles solved') : fail('random scrambles', `${ok}/100 solved`)

  // 3. Impossible cubes -> must be rejected
  const swapStickers = (pairs) => { const s = solved.split(''); for (const [a, b] of pairs) [s[a], s[b]] = [s[b], s[a]]; return s.join('') }
  const twisted = solved.split(''); [twisted[8], twisted[9], twisted[20]] = [twisted[9], twisted[20], twisted[8]]
  const impossible = {
    'twisted corner': twisted.join(''),
    'flipped edge': swapStickers([[7, 19]]),
    'edge swap (parity)': swapStickers([[7, 5], [19, 10]]),
  }
  for (const [name, state] of Object.entries(impossible)) {
    try {
      const moves = await generateSolution(parseCubeJsString(state))
      fail(`${name} rejected`, `returned ${moves.length} moves instead of an error`)
    } catch (e) { pass(`${name} rejected ("${e.message}")`) }
  }

  console.log(`\nRESULT: ${passed} passed, ${failed} failed`)
  process.exitCode = failed ? 1 : 0
}
main().catch((e) => { console.error('TEST SCRIPT ERROR:', e); process.exitCode = 1 })
