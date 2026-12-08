import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { ParsedMove } from '../../types/cube'
import { FACE_LETTER_TO_COLOR, COLOR_INFO } from '../../constants/colors'
import type { CubeColor } from '../../types/cube'
import { Cube } from '../../utils/solver'
import { getLayerTurn, getTurnDurationSeconds, isInLayer } from '../../utils/cubeLayers'

interface VirtualCubeProps {
  /** Initial facelet string from user input */
  faceletString: string
  /** Moves the user has already completed before the current step */
  appliedMoves: ParsedMove[]
  /** The move to animate for the current step (null = show the cube still) */
  currentMove: ParsedMove | null
  /** Change this number to play the current move's animation again */
  replayKey: number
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

  // U face (y=1), viewed from above with Back at the top of the grid:
  // row 0 is the back row (z=-1), row 2 is the front row (z=1). cols x from -1 to 1
  const uRows = [-1, 0, 1]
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
  // D face viewed from below with Front at the top of the grid:
  // row 0 is the front row (z=1), row 2 is the back row (z=-1)
  const dRows = [1, 0, -1]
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
  /** Facelets before the move: what the user's physical cube looks like now */
  beforeFacelets: string
  /** Facelets after the move: shown once the turn animation has finished */
  afterFacelets: string
  /** The move to animate, or null to just show `beforeFacelets` */
  move: ParsedMove | null
}

/**
 * Starting view of the cube (radians around x, y, z). Tilted slightly toward
 * the camera so the top face is clearly visible (U/D moves are easy to follow)
 * and turned so the right face shows too. Measured share of the view:
 * top ≈ 0.66, front ≈ 0.70, right ≈ 0.27 (previous view: 0.38, 0.92, 0.07).
 */
const CUBE_VIEW_ROTATION: [number, number, number] = [0.15, 0.5, 0]

/**
 * Lighting for true sticker colours. Three.js lights are physically based, so
 * weak lights made every colour ~40% as bright as its hex value (yellow looked
 * ochre). With these values and tone mapping off (Canvas `flat`), visible faces
 * are lit at ~77-100%: real colours with gentle shading between faces.
 */
const AMBIENT_LIGHT_INTENSITY = 2.2
const DIRECTIONAL_LIGHT_INTENSITY = 1.2

/** Short pause so the user sees the starting state before the layer turns */
const START_DELAY_SECONDS = 0.35

/** True when the OS/browser asks for reduced motion; then we skip the animation */
function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
}

/** Smooth start and stop for the layer turn (0 → 1) */
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

/**
 * The cube, animating one move: it starts in the "before" state, rotates only
 * the moving layer, then switches to the "after" state (which looks identical
 * to the finished rotation) and holds it.
 * Mounted with a `key` per step/replay, so every step starts fresh.
 */
function CubeGroup({ beforeFacelets, afterFacelets, move }: CubeGroupProps) {
  const [done, setDone] = useState(() => move === null || prefersReducedMotion())
  const layerRef = useRef<THREE.Group>(null)
  const elapsedRef = useRef(0)
  const turn = useMemo(() => (move ? getLayerTurn(move) : null), [move])
  const duration = move ? getTurnDurationSeconds(move.turns) : 0

  const cubieColors = useMemo(
    () => buildCubieColors(done ? afterFacelets : beforeFacelets),
    [done, beforeFacelets, afterFacelets],
  )

  useFrame((_, delta) => {
    if (done || !turn || !layerRef.current) return
    elapsedRef.current += delta
    const progress = Math.min(1, Math.max(0, (elapsedRef.current - START_DELAY_SECONDS) / duration))
    // Only the moving layer's group rotates; every other cubie stays still
    layerRef.current.rotation[turn.axis] = turn.angle * easeInOut(progress)
    if (progress >= 1) setDone(true)
  })

  const cubies = Array.from(cubieColors.entries()).map(([key, colors]) => {
    const [x, y, z] = key.split(',').map(Number) as [number, number, number]
    return { key, position: [x, y, z] as [number, number, number], colors }
  })
  const moving = !done && turn ? cubies.filter((c) => isInLayer(c.position, turn)) : []
  const still = !done && turn ? cubies.filter((c) => !isInLayer(c.position, turn)) : cubies

  return (
    <group rotation={CUBE_VIEW_ROTATION}>
      {still.map((c) => (
        <Cubie key={c.key} position={c.position} colors={c.colors} />
      ))}
      {moving.length > 0 && (
        <group ref={layerRef}>
          {moving.map((c) => (
            <Cubie key={c.key} position={c.position} colors={c.colors} />
          ))}
        </group>
      )}
    </group>
  )
}

/** Apply a list of moves to a facelet string */
function applyMoves(facelets: string, moves: ParsedMove[]): string {
  const cube = Cube.fromString(facelets)
  for (const move of moves) cube.move(move.notation)
  return cube.asString()
}

/** 3D Rubik's Cube visualization using Three.js */
export function VirtualCube({ faceletString, appliedMoves, currentMove, replayKey }: VirtualCubeProps) {
  const beforeFacelets = useMemo(() => applyMoves(faceletString, appliedMoves), [faceletString, appliedMoves])
  const afterFacelets = useMemo(
    () => (currentMove ? applyMoves(beforeFacelets, [currentMove]) : beforeFacelets),
    [beforeFacelets, currentMove],
  )

  return (
    <div className="h-64 w-full rounded-2xl bg-slate-900 sm:h-80">
      <Canvas flat camera={{ position: [4, 4, 4], fov: 45 }}>
        <ambientLight intensity={AMBIENT_LIGHT_INTENSITY} />
        <directionalLight position={[5, 10, 5]} intensity={DIRECTIONAL_LIGHT_INTENSITY} />
        <CubeGroup
          key={`${beforeFacelets}|${currentMove?.notation ?? ''}|${replayKey}`}
          beforeFacelets={beforeFacelets}
          afterFacelets={afterFacelets}
          move={currentMove}
        />
        <OrbitControls enablePan={false} minDistance={4} maxDistance={10} />
      </Canvas>
    </div>
  )
}
