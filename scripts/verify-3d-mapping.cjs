/**
 * 3D sticker-mapping test for CubeAid.
 * Extracts getFaceletCubieMapping() from the REAL VirtualCube.tsx, then checks
 * that after scrambling, every rendered corner and edge cubie shows a colour
 * combination that exists on a real cube. A wrong mapping draws impossible pieces.
 * Run from the project root:  node scripts/verify-3d-mapping.cjs
 */
const fs = require('fs')
const ts = require('typescript')
const { Cube, initSolver } = require('rubik-solver')

const src = fs.readFileSync('src/components/solve/VirtualCube.tsx', 'utf8')
const match = src.match(/function getFaceletCubieMapping\(\)[\s\S]*?\n}\n/)
if (!match) { console.error('FAIL could not find getFaceletCubieMapping in VirtualCube.tsx'); process.exit(1) }
const js = ts.transpileModule(match[0], { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText
const getFaceletCubieMapping = new Function(`${js}; return getFaceletCubieMapping`)()

initSolver()
const mapping = getFaceletCubieMapping()
// Real piece colour sets, taken from a solved cube's corners and edges
const sortKey = (letters) => [...letters].sort().join('')
const realCorners = new Set(['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'].map(sortKey))
const realEdges = new Set(['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'].map(sortKey))

let failed = 0
const faces = 'URFDLB', suffix = ['', "'", '2']
for (let i = 0; i < 50; i++) {
  const scramble = Array.from({ length: 25 }, () => faces[(Math.random() * 6) | 0] + suffix[(Math.random() * 3) | 0]).join(' ')
  const state = new Cube().move(scramble).asString()
  const cubies = {}
  mapping.forEach(({ x, y, z, dir }, i) => { (cubies[`${x},${y},${z}`] ??= []).push(state[i]) })
  for (const [pos, colours] of Object.entries(cubies)) {
    const ok = colours.length === 3 ? realCorners.has(sortKey(colours.join('')))
      : colours.length === 2 ? realEdges.has(sortKey(colours.join(''))) : true
    if (!ok) { failed++; if (failed <= 3) console.log(`FAIL impossible piece at (${pos}) colours ${colours.join('')} after: ${scramble}`) }
  }
}
console.log(failed === 0 ? 'PASS 50 scrambles: every rendered corner and edge is a real piece' : `FAIL ${failed} impossible pieces rendered`)
console.log(`\nRESULT: ${failed === 0 ? '1 passed, 0 failed' : '0 passed, 1 failed'}`)
process.exitCode = failed ? 1 : 0
