import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { ParsedMove } from '../../types/cube'
import { FACE_LETTER_TO_COLOR, COLOR_INFO } from '../../constants/colors'
import type { CubeColor } from '../../types/cube'
import { Cube } from '../../utils/solver'

interface VirtualCubeProps {
  /** Initial facelet string from user input */
  faceletString: string
  /** Moves applied up to and including current step */
  appliedMoves: ParsedMove[]
}

/** Map cubejs face letter to 3D axis normal direction */
const FACE_NORMALS: Record<string, THREE.Vector3> = {
  U: new THREE.Vector3(0, 1, 0),
  D: new THREE.Vector3(0, -1, 0),
  F: new THREE.Vector3(0, 0, 1),
  B: new THREE.Vector3(0, 0, -1),
  R: new THREE.Vector3(1, 0, 0),
  L: new THREE.Vector3(-1, 0, 0),
}

/** Get sticker color hex for a cubie face */
function getStickerHex(faceLetter: string): string {
  const color = FACE_LETTER_TO_COLOR[faceLetter] as CubeColor
  return COLOR_INFO[color]?.hex ?? '#64748b'
}

/** Parse facelet string into a 3D color map for 27 cubies */
function buildCubieColors(faceletString: string): Map<string, Partial<Record<'U' | 'D' | 'F' | 'B' | 'R' | 'L', string>>> {
  // Apply facelet string to get colors at each position
  // We use the facelet indices to determine which cubie shows which color
  const cube = Cube.fromString(faceletString)
  const str = cube.asString()

  const cubieMap = new Map<string, Partial<Record<'U' | 'D' | 'F' | 'B' | 'R' | 'L', string>>>()

  // Map facelet index to 3D cubie position and face direction
  // Each facelet belongs to exactly one cubie at a specific face
  const faceletToCubie = getFaceletCubieMapping()

  for (let fi = 0; fi < 6; fi++) {
    for (let si = 0; si < 9; si++) {
      const faceletIndex = fi * 9 + si
      const letter = str[faceletIndex]
      const hex = getStickerHex(letter)
      const { x, y, z, dir } = faceletToCubie[faceletIndex]
      const key = `${x},${y},${z}`
      if (!cubieMap.has(key)) cubieMap.set(key, {})
      cubieMap.get(key)![dir] = hex
    }
  }

  return cubieMap
}

/** Precomputed mapping from facelet index to cubie position and outward face */
function getFaceletCubieMapping(): { x: number; y: number; z: number; dir: 'U' | 'D' | 'F' | 'B' | 'R' | 'L' }[] {
  const mapping: { x: number; y: number; z: number; dir: 'U' | 'D' | 'F' | 'B' | 'R' | 'L' }[] = []

  // U face (y=1): rows z from 1 to -1, cols x from -1 to 1
  const uRows = [1, 0, -1]
  const uCols = [-1, 0, 1]
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      mapping.push({ x: uCols[c], y: 1, z: uRows[r], dir: 'U' })
    }
  }

  // R face (x=1)
  const rRows = [1, 0, -1]
  const rCols = [1, 0, -1] // z from 1 to -1
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      mapping.push({ x: 1, y: rRows[r], z: rCols[c], dir: 'R' })
    }
  }

  // F face (z=1)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      mapping.push({ x: uCols[c], y: rRows[r], z: 1, dir: 'F' })
    }
  }

  // D face (y=-1)
  const dRows = [-1, 0, 1]
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      mapping.push({ x: uCols[c], y: -1, z: dRows[r], dir: 'D' })
    }
  }

  // L face (x=-1)
  const lCols = [-1, 0, 1]
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      mapping.push({ x: -1, y: rRows[r], z: lCols[c], dir: 'L' })
    }
  }

  // B face (z=-1)
  const bCols = [1, 0, -1]
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      mapping.push({ x: bCols[c], y: rRows[r], z: -1, dir: 'B' })
    }
  }

  return mapping
}

interface CubieProps {
  position: [number, number, number]
  colors: Partial<Record<'U' | 'D' | 'F' | 'B' | 'R' | 'L', string>>
}

/** Single cubie (small cube with colored sticker faces) */
function Cubie({ position, colors }: CubieProps) {
  const s = 0.95 // sticker size relative to gap
  const faces: { dir: 'U' | 'D' | 'F' | 'B' | 'R' | 'L'; rot: [number, number, number]; pos: [number, number, number] }[] = [
    { dir: 'U', rot: [-Math.PI / 2, 0, 0], pos: [0, 0.5, 0] },
    { dir: 'D', rot: [Math.PI / 2, 0, 0], pos: [0, -0.5, 0] },
    { dir: 'F', rot: [0, 0, 0], pos: [0, 0, 0.5] },
    { dir: 'B', rot: [0, Math.PI, 0], pos: [0, 0, -0.5] },
    { dir: 'R', rot: [0, Math.PI / 2, 0], pos: [0.5, 0, 0] },
    { dir: 'L', rot: [0, -Math.PI / 2, 0], pos: [-0.5, 0, 0] },
  ]

  return (
    <group position={position}>
      {/* Core black cubie body */}
      <mesh>
        <boxGeometry args={[0.98, 0.98, 0.98]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Colored stickers on each visible face */}
      {faces.map(({ dir, rot, pos }) =>
        colors[dir] ? (
          <mesh key={dir} position={pos} rotation={rot}>
            <planeGeometry args={[s, s]} />
            <meshStandardMaterial color={colors[dir]} />
          </mesh>
        ) : null,
      )}
    </group>
  )
}

interface CubeGroupProps {
  cubieColors: Map<string, Partial<Record<'U' | 'D' | 'F' | 'B' | 'R' | 'L', string>>>
  highlightMove: ParsedMove | null
}

/** Animated cube group — rotates the active face layer for the current move */
function CubeGroup({ cubieColors, highlightMove }: CubeGroupProps) {
  const groupRef = useRef<THREE.Group>(null)
  const animRef = useRef({ progress: 1, active: false, axis: new THREE.Vector3(), angle: 0 })

  useFrame((_, delta) => {
    if (!groupRef.current || !highlightMove) return
    const anim = animRef.current

    if (anim.progress >= 1 && highlightMove) {
      // Start new animation when move changes
      anim.progress = 0
      anim.active = true
      anim.axis = FACE_NORMALS[highlightMove.face].clone()
      anim.angle = (highlightMove.turns * Math.PI) / 2
    }

    if (anim.active && anim.progress < 1) {
      anim.progress = Math.min(1, anim.progress + delta * 2.5)
    }
  })

  const cubies = Array.from(cubieColors.entries())

  return (
    <group ref={groupRef} rotation={[-0.3, 0.6, 0]}>
      {cubies.map(([key, colors]) => {
        const [x, y, z] = key.split(',').map(Number)
        return <Cubie key={key} position={[x, y, z]} colors={colors} />
      })}
    </group>
  )
}

/** 3D Rubik's Cube visualization using Three.js */
export function VirtualCube({ faceletString, appliedMoves }: VirtualCubeProps) {
  const currentFacelets = useMemo(() => {
    const cube = Cube.fromString(faceletString)
    for (const move of appliedMoves) {
      cube.move(move.notation)
    }
    return cube.asString()
  }, [faceletString, appliedMoves])

  const cubieColors = useMemo(() => buildCubieColors(currentFacelets), [currentFacelets])
  const highlightMove = appliedMoves.length > 0 ? appliedMoves[appliedMoves.length - 1] : null

  return (
    <div className="h-64 w-full rounded-2xl bg-slate-900 sm:h-80">
      <Canvas camera={{ position: [4, 4, 4], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 10, 5]} intensity={1} />
        <CubeGroup cubieColors={cubieColors} highlightMove={highlightMove} />
        <OrbitControls enablePan={false} minDistance={4} maxDistance={10} />
      </Canvas>
    </div>
  )
}
