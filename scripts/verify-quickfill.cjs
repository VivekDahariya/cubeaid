/**
 * Quick Fill (scramble notation) test for CubeAid.
 * Compiles the REAL src/ code and checks parseScramble() / scrambleToFaces():
 *   - good notation parses and is normalised; bad notation is rejected with a message
 *   - one known move (U) gives the standard facelet string
 *   - scramble followed by its inverse returns the solved cube
 *   - random scrambles produce cubes that validateCube accepts and the solver solves
 * Run from the project root:  node scripts/verify-quickfill.cjs
 */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const root = process.cwd()
const outDir = path.join(root, 'node_modules', '.cache', 'cubeaid-verify-quickfill')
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
const { parseScramble, scrambleToFaces, MAX_SCRAMBLE_MOVES, SCRAMBLE_EXAMPLE } = require(path.join(outDir, 'utils', 'scramble.js'))
const { validateCube } = require(path.join(outDir, 'utils', 'cubeValidation.js'))
const { generateSolution, initSolver } = require(path.join(outDir, 'utils', 'solver.js'))
const { convertToCubeJsString } = require(path.join(outDir, 'utils', 'cubeStateConversion.js'))
const { isCubeComplete } = require(path.join(outDir, 'utils', 'faceHelpers.js'))

let passed = 0, failed = 0
const check = (ok, name, detail = '') => { ok ? passed++ : failed++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : '- ' + detail) }
const movesOf = (s) => { const r = parseScramble(s); return r.ok ? r.moves.join(' ') : 'ERROR: ' + r.error }
const inverse = (moves) => moves.slice().reverse().map((m) => (m.endsWith('2') ? m : m.endsWith("'") ? m[0] : m + "'"))

async function main() {
  // --- parsing: accepted forms
  check(movesOf(SCRAMBLE_EXAMPLE) === "U R2 B D' L2 F", 'example parses unchanged', movesOf(SCRAMBLE_EXAMPLE))
  check(movesOf("R2' U'2 F") === 'R2 U2 F', 'R2\' and U\'2 normalise to half turns', movesOf("R2' U'2 F"))
  check(movesOf("R’ U") === "R' U", 'curly apostrophe accepted', movesOf("R’ U"))
  check(movesOf("RUR'U'") === "R U R' U'", 'compact notation without spaces', movesOf("RUR'U'"))
  check(movesOf("R, U,\nF2") === 'R U F2', 'commas and line breaks separate moves', movesOf("R, U,\nF2"))
  // --- parsing: rejected forms (each must say which text is wrong)
  for (const [bad, culprit] of [['', null], ['   ', null], ['u', 'u'], ['Rw', 'Rw'], ['x', 'x'], ['M', 'M'], ['R3', 'R3'], ['R 2', '2'], ["R''", "R''"], ['R U X', 'X'], ['hello', 'hello']]) {
    const r = parseScramble(bad)
    check(!r.ok && (culprit === null || r.error.includes('"' + culprit + '"')), `rejects ${JSON.stringify(bad)}`, r.ok ? 'was accepted' : r.error)
  }
  const long = Array(MAX_SCRAMBLE_MOVES + 1).fill('R').join(' ')
  check(!parseScramble(long).ok, 'rejects more than the move limit')
  check(parseScramble(Array(MAX_SCRAMBLE_MOVES).fill('R').join(' ')).ok, 'accepts exactly the move limit')

  await initSolver()
  // --- one known move: standard Kociemba facelets after a single U turn
  const u = convertToCubeJsString(await scrambleToFaces(['U']))
  const expectedU = 'UUUUUUUUU' + 'BBBRRRRRR' + 'RRRFFFFFF' + 'DDDDDDDDD' + 'FFFLLLLLL' + 'LLLBBBBBB'
  check(u === expectedU, 'single U gives the standard facelet string', u)
  check(isCubeComplete(await scrambleToFaces(['R'])), 'every sticker is filled (no empty squares)')
  const centres = await scrambleToFaces(["F", "R'", 'U2'])
  check(['green', 'red', 'blue', 'orange', 'white', 'yellow'].every((k) => centres[k][4] === k), 'centres stay on their own faces')

  // --- random scrambles
  const letters = 'URFDLB', suffix = ['', "'", '2']
  const randomMoves = () => Array.from({ length: 1 + ((Math.random() * 30) | 0) }, () => letters[(Math.random() * 6) | 0] + suffix[(Math.random() * 3) | 0])
  let inverseOk = 0, validOk = 0
  for (let i = 0; i < 100; i++) {
    const m = randomMoves()
    const faces = await scrambleToFaces(m)
    if (validateCube(faces).valid) validOk++
    const back = convertToCubeJsString(await scrambleToFaces([...m, ...inverse(m)]))
    if (back === 'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB') inverseOk++
  }
  check(validOk === 100, '100 random scrambles all pass validateCube', `${validOk}/100`)
  check(inverseOk === 100, '100 random scrambles undone by their inverse give the solved cube', `${inverseOk}/100`)

  // --- the solver really solves the filled cube (generateSolution replays and verifies internally)
  let solvedOk = 0
  for (let i = 0; i < 10; i++) {
    const faces = await scrambleToFaces(randomMoves())
    try { await generateSolution(faces); solvedOk++ } catch (e) { console.log('   solver error:', e.message) }
  }
  check(solvedOk === 10, '10 random scrambles are solved by the solver', `${solvedOk}/10`)
  const scrambled = await scrambleToFaces(['R', 'U', "R'", "U'"])
  const solution = await generateSolution(scrambled)
  check(solution.length > 0, 'a non-trivial scramble gives a non-empty solution', String(solution.length))
  check((await generateSolution(await scrambleToFaces(['R', "R'"]))).length === 0, 'scramble that cancels out gives an already-solved cube')

  console.log(`RESULT: ${passed} passed, ${failed} failed`)
  process.exit(failed ? 1 : 0)
}
main()
