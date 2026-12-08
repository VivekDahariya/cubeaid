/**
 * 3D move-animation test for CubeAid.
 * For every move (U U' U2 ... B2) on random cubes: takes the 3D cubies of the
 * "before" state, rotates the moving layer EXACTLY as the animation's last
 * frame does (same getLayerTurn/isInLayer code, same three.js Euler rotation),
 * and checks the resulting picture equals the solver's "after" state.
 * A layer turning the wrong way, or the wrong layer turning, fails this test.
 * Run from the project root:  node scripts/verify-animation.cjs
 */
const fs = require('fs')
const path = require('path')
const ts = require('typescript')
const THREE = require('three')
const { Cube, initSolver } = require('rubik-solver')

const root = process.cwd()
const outDir = path.join(root, 'node_modules', '.cache', 'cubeaid-verify-animation')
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
const { getLayerTurn, isInLayer } = require(path.join(outDir, 'utils', 'cubeLayers.js'))
const { parseMove } = require(path.join(outDir, 'utils', 'moveDescriptions.js'))

const vc = fs.readFileSync('src/components/solve/VirtualCube.tsx', 'utf8')
const match = vc.match(/function getFaceletCubieMapping\(\)[\s\S]*?\n}\n/)
if (!match) { console.error('FAIL could not find getFaceletCubieMapping'); process.exit(1) }
const mapping = new Function(`${ts.transpileModule(match[0], { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText}; return getFaceletCubieMapping`)()()
const NORMAL = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] }

/** Picture of the cube: "x,y,z|normal" -> sticker letter, as the 3D view draws it */
function picture(facelets) {
  const out = new Map()
  mapping.forEach(({ x, y, z, dir }, i) => out.set(`${x},${y},${z}|${NORMAL[dir]}`, facelets[i]))
  return out
}
/** Rotate the moving layer like the animation's final frame */
function turnPicture(before, turn) {
  const euler = new THREE.Euler()
  euler[turn.axis] = turn.angle
  const out = new Map()
  for (const [key, letter] of before) {
    const [pos, nrm] = key.split('|').map((s) => s.split(',').map(Number))
    if (!isInLayer(pos, turn)) { out.set(key, letter); continue }
    const p = new THREE.Vector3(...pos).applyEuler(euler).toArray().map(Math.round).map((v) => v + 0)
    const n = new THREE.Vector3(...nrm).applyEuler(euler).toArray().map(Math.round).map((v) => v + 0)
    out.set(`${p}|${n}`, letter)
  }
  return out
}
const same = (a, b) => a.size === b.size && [...a].every(([k, v]) => b.get(k) === v)

initSolver()
let passed = 0, failed = 0
const check = (ok, name, detail = '') => { ok ? passed++ : failed++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : '- ' + detail) }
const faces = 'URFDLB', suffix = ['', "'", '2']
for (const face of faces) {
  for (const s of suffix) {
    const notation = face + s
    const move = parseMove(notation)
    let bad = 0
    for (let i = 0; i < 30; i++) {
      const scramble = Array.from({ length: 20 }, () => faces[(Math.random() * 6) | 0] + suffix[(Math.random() * 3) | 0]).join(' ')
      const before = new Cube().move(scramble).asString()
      const after = new Cube().move(scramble).move(notation).asString()
      if (!same(turnPicture(picture(before), getLayerTurn(move)), picture(after))) bad++
    }
    check(bad === 0, `${notation.padEnd(2)} animation ends exactly on the solver's after-state (30 cubes)`, `${bad}/30 mismatched`)
  }
}
console.log(`\nRESULT: ${passed} passed, ${failed} failed`)
process.exitCode = failed ? 1 : 0
