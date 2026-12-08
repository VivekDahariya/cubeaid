/**
 * Reference-net test for CubeAid.
 * For every face, checks that the net's top/left/right/bottom neighbours are the
 * faces that physically touch that edge of the painted grid. Ground truth comes
 * from the (already verified) 3D facelet->cubie mapping in VirtualCube.tsx, not
 * from the table being tested. Also checks the net matches the user's reference
 * image for Red (Green | RED | Blue | Orange, White above, Yellow below).
 * Run from the project root:  node scripts/verify-net-layout.cjs
 */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const root = process.cwd()
const outDir = path.join(root, 'node_modules', '.cache', 'cubeaid-verify-net')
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
const { getReferenceNetLayout } = require(path.join(outDir, 'utils', 'cubeNet.js'))
const { COLOR_TO_FACE_LETTER, FACE_LETTER_TO_COLOR } = require(path.join(outDir, 'constants', 'colors.js'))

const vc = fs.readFileSync('src/components/solve/VirtualCube.tsx', 'utf8')
const match = vc.match(/function getFaceletCubieMapping\(\)[\s\S]*?\n}\n/)
if (!match) { console.error('FAIL could not find getFaceletCubieMapping'); process.exit(1) }
const mapping = new Function(`${ts.transpileModule(match[0], { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText}; return getFaceletCubieMapping`)()()

const ORDER = 'URFDLB'
/** Which face owns the other sticker on the same edge piece as facelet `index`. */
function touchingFace(index) {
  const { x, y, z } = mapping[index]
  const other = mapping.findIndex((m, j) => j !== index && m.x === x && m.y === y && m.z === z)
  return FACE_LETTER_TO_COLOR[ORDER[Math.floor(other / 9)]]
}

let passed = 0, failed = 0
const check = (ok, name, detail) => { ok ? passed++ : failed++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : '- ' + detail) }

for (const face of ['green', 'red', 'blue', 'orange', 'white', 'yellow']) {
  const net = getReferenceNetLayout(face)
  const base = ORDER.indexOf(COLOR_TO_FACE_LETTER[face]) * 9
  // Edge stickers of a 3×3 grid: 1 = top, 3 = left, 5 = right, 7 = bottom
  const truth = { top: touchingFace(base + 1), left: touchingFace(base + 3), right: touchingFace(base + 5), bottom: touchingFace(base + 7) }
  const shown = { top: net.top, left: net.left, right: net.right, bottom: net.bottom }
  const allSix = new Set([net.center, net.top, net.left, net.right, net.bottom, net.far]).size === 6
  check(JSON.stringify(truth) === JSON.stringify(shown) && allSix && net.center === face,
    `${face} net edges match the physical cube`, `expected ${JSON.stringify(truth)} got ${JSON.stringify(shown)} far=${net.far}`)
}
const red = getReferenceNetLayout('red')
check(red.left === 'green' && red.right === 'blue' && red.far === 'orange' && red.top === 'white' && red.bottom === 'yellow',
  'red net matches your reference image', JSON.stringify(red))

console.log(`\nRESULT: ${passed} passed, ${failed} failed`)
process.exitCode = failed ? 1 : 0
