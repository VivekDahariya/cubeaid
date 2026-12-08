/**
 * Live reference-net test for CubeAid.
 * 1. Fold check: for every centre face, places each face's stickers into the net
 *    exactly as the app draws them (same rotation code), then checks every pair
 *    of stickers that meet across a face boundary belongs to the SAME physical
 *    corner/edge piece. Ground truth: the verified 3D mapping in VirtualCube.tsx.
 * 2. Live colours: painted stickers appear in the net; unpainted ones stay
 *    empty (drawn grey), only each face's fixed centre is filled.
 * Run from the project root:  node scripts/verify-live-net.cjs
 */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')

const root = process.cwd()
const outDir = path.join(root, 'node_modules', '.cache', 'cubeaid-verify-live-net')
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
const { getReferenceNetLayout, rotateGridClockwise } = require(path.join(outDir, 'utils', 'cubeNet.js'))
const { COLOR_TO_FACE_LETTER } = require(path.join(outDir, 'constants', 'colors.js'))

const vc = fs.readFileSync('src/components/solve/VirtualCube.tsx', 'utf8')
const match = vc.match(/function getFaceletCubieMapping\(\)[\s\S]*?\n}\n/)
if (!match) { console.error('FAIL could not find getFaceletCubieMapping'); process.exit(1) }
const mapping = new Function(`${ts.transpileModule(match[0], { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText}; return getFaceletCubieMapping`)()()
const samePiece = (a, b) => mapping[a].x === mapping[b].x && mapping[a].y === mapping[b].y && mapping[a].z === mapping[b].z

const ORDER = 'URFDLB'
const FACES = ['green', 'red', 'blue', 'orange', 'white', 'yellow']
// Net position of each slot, in units of faces (column, row) — same as the component
const SLOT_POS = { top: [1, 0], left: [0, 1], center: [1, 1], right: [2, 1], far: [3, 1], bottom: [1, 2] }

let passed = 0, failed = 0
const check = (ok, name, detail = '') => { ok ? passed++ : failed++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : '- ' + detail) }

/** Lay out a net into a 12×9 sticker canvas. `gridOf(face)` gives a face's 9 entries. */
function buildCanvas(centerFace, gridOf) {
  const net = getReferenceNetLayout(centerFace)
  const canvas = Array.from({ length: 9 }, () => Array(12).fill(null))
  for (const [slot, [col, row]] of Object.entries(SLOT_POS)) {
    const grid = rotateGridClockwise(gridOf(net[slot]), net.quarterTurns[slot])
    grid.forEach((v, i) => { canvas[row * 3 + Math.floor(i / 3)][col * 3 + (i % 3)] = v })
  }
  return canvas
}

// 1. Fold check using facelet indices instead of colours (exact, no luck involved)
for (const center of FACES) {
  const indexGrid = (face) => Array.from({ length: 9 }, (_, i) => ORDER.indexOf(COLOR_TO_FACE_LETTER[face]) * 9 + i)
  const c = buildCanvas(center, indexGrid)
  const seams = [] // [a, b] pairs of stickers meeting across a fold in the net
  for (let k = 0; k < 3; k++) {
    seams.push([c[2][3 + k], c[3][3 + k]]) // top | centre
    seams.push([c[5][3 + k], c[6][3 + k]]) // centre | bottom
    seams.push([c[3 + k][2], c[3 + k][3]]) // left | centre
    seams.push([c[3 + k][5], c[3 + k][6]]) // centre | right
    seams.push([c[3 + k][8], c[3 + k][9]]) // right | far
  }
  const bad = seams.filter(([a, b]) => !samePiece(a, b))
  check(bad.length === 0, `${center}-centred net: all 15 seams join stickers of the same piece`, `${bad.length} wrong seams`)
}

// 2. Live colours: paint only the green face; every other face must show its own solved colour
const painted = { green: ['red', 'blue', 'white', 'orange', 'green', 'yellow', 'red', 'blue', 'white'] }
const facesData = Object.fromEntries(FACES.map((f) => [f, painted[f] ?? Array(9).fill(null).map((_, i) => (i === 4 ? f : null))]))
const net = getReferenceNetLayout('red')
const shown = (slot) => rotateGridClockwise(facesData[net[slot]], net.quarterTurns[slot])
const greenShown = shown('left') // green sits left of red
const greenOk = [...greenShown].sort().join() === [...painted.green].sort().join()
const othersSolid = ['center', 'right', 'far', 'top', 'bottom'].every((slot) => shown(slot).every((s, i) => (i === 4 ? s === net[slot] : s === null)))
check(greenOk && othersSolid, 'painted green stickers appear; unpainted faces stay empty except their centre', JSON.stringify({ greenShown }))

console.log(`\nRESULT: ${passed} passed, ${failed} failed`)
process.exitCode = failed ? 1 : 0
