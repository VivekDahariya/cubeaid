/**
 * Cube-validation test for CubeAid (piece checks before solving).
 * Compiles the REAL src/ code and checks validateCube():
 *   - 200 random real cubes must be ACCEPTED
 *   - every face entered rotated 90/180/270 must be REJECTED (or, if the
 *     rotation happens to give a real cube, the solver must actually solve it)
 *   - twisted corner, flipped edge, swapped pieces: REJECTED with a clear reason
 *   - the state that froze the solver (yellow rotated 180) is rejected instantly
 * Run from the project root:  node scripts/verify-validation.cjs
 */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const root = process.cwd()
const outDir = path.join(root, 'node_modules', '.cache', 'cubeaid-verify-validation')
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
const { validateCube } = require(path.join(outDir, 'utils', 'cubeValidation.js'))
const { generateSolution, initSolver, Cube } = require(path.join(outDir, 'utils', 'solver.js'))
const { parseCubeJsString } = require(path.join(outDir, 'utils', 'cubeStateConversion.js'))

let passed = 0, failed = 0
const check = (ok, name, detail = '') => { ok ? passed++ : failed++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : '- ' + detail) }
const validate = (state) => validateCube(parseCubeJsString(state))
const randomState = () => {
  const faces = 'URFDLB', suffix = ['', "'", '2']
  return new Cube().move(Array.from({ length: 25 }, () => faces[(Math.random() * 6) | 0] + suffix[(Math.random() * 3) | 0]).join(' ')).asString()
}
/** Rotate one face's 3×3 grid clockwise `quarterTurns` times (as a mis-entered face). */
function rotateFace(state, faceIndex, quarterTurns) {
  const s = state.split('')
  let grid = s.slice(faceIndex * 9, faceIndex * 9 + 9)
  for (let t = 0; t < quarterTurns; t++) grid = [6, 3, 0, 7, 4, 1, 8, 5, 2].map((i) => grid[i])
  s.splice(faceIndex * 9, 9, ...grid)
  return s.join('')
}
const swap = (state, pairs) => { const s = state.split(''); for (const [a, b] of pairs) [s[a], s[b]] = [s[b], s[a]]; return s.join('') }

async function main() {
  await initSolver()
  const solved = new Cube().asString()

  // 1. Real cubes accepted
  let accepted = 0
  for (let i = 0; i < 200; i++) if (validate(randomState()).valid) accepted++
  check(accepted === 200 && validate(solved).valid, 'solved + 200/200 random real cubes accepted', `${accepted}/200`)

  // 2. Rotated faces rejected (or genuinely solvable)
  let rotatedCases = 0, rotatedProblems = 0
  for (let i = 0; i < 20; i++) {
    const state = randomState()
    for (let face = 0; face < 6; face++) for (let turns = 1; turns <= 3; turns++) {
      rotatedCases++
      const bad = rotateFace(state, face, turns)
      if (validate(bad).valid) {
        try { const v = Cube.fromString(bad); const moves = await generateSolution(parseCubeJsString(bad)); for (const m of moves) v.move(m.notation); if (!v.isSolved()) rotatedProblems++ }
        catch { rotatedProblems++ }
      }
    }
  }
  check(rotatedProblems === 0, `${rotatedCases} rotated-face entries all rejected or truly solvable`, `${rotatedProblems} slipped through`)

  // 3. Specific impossible cubes, each with its expected reason
  const twisted = solved.split(''); [twisted[8], twisted[9], twisted[20]] = [twisted[9], twisted[20], twisted[8]]
  const cases = [
    ['twisted corner', twisted.join(''), 'Twisted'],
    ['flipped edge', swap(solved, [[7, 19]]), 'Flipped'],
    ['two edges swapped', swap(solved, [[7, 5], [19, 10]]), 'Swapped'],
  ]
  for (const [name, state, expected] of cases) {
    const r = validate(state)
    check(!r.valid && r.reasons.some((x) => x.includes(expected)), `${name} rejected`, JSON.stringify(r))
  }

  // 4. The state that froze the solver: same scramble as the manual test, yellow rotated 180
  const frozen = rotateFace(new Cube().move("R U F' L2 D B' R2 U'").asString(), 3, 2)
  const t0 = Date.now()
  const r = validate(frozen)
  check(!r.valid && r.reasons.some((x) => /Duplicate|Impossible/.test(x)) && Date.now() - t0 < 1000, 'previously-freezing state rejected instantly (duplicate/impossible pieces)', JSON.stringify(r))
  console.log('     reasons shown to user:', r.reasons.join(' | '))

  console.log(`\nRESULT: ${passed} passed, ${failed} failed`)
  process.exitCode = failed ? 1 : 0
}
main().catch((e) => { console.error('TEST SCRIPT ERROR:', e); process.exitCode = 1 })
