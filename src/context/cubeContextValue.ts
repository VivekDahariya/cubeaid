import { createContext } from 'react'
import type { AppStage, CubeFaces, FaceKey, ParsedMove, ValidationResult } from '../types/cube'

/** Everything the cube context provides: app stage, painted faces, validation and solution state */
export interface CubeContextValue {
  stage: AppStage
  faces: CubeFaces
  currentFaceIndex: number
  currentFaceKey: FaceKey
  selectedColor: FaceKey | null
  validation: ValidationResult | null
  solution: ParsedMove[]
  currentStep: number
  setStage: (stage: AppStage) => void
  setSelectedColor: (color: FaceKey | null) => void
  paintSticker: (index: number) => void
  clearCurrentFace: () => void
  goToNextFace: () => void
  goToPreviousFace: () => void
  startValidation: () => Promise<void>
  startSolutionGeneration: () => Promise<void>
  resetToEntry: () => void
  resetAll: () => void
  startNewCube: () => void
  goToStep: (step: number) => void
  nextStep: () => void
  previousStep: () => void
  /** Replace all six faces at once (Quick Fill) and return to the first face */
  loadFaces: (faces: CubeFaces) => void
  faceletString: string
}

/** Shared React context; provided by CubeProvider (CubeContext.tsx), read with useCube() */
export const CubeContext = createContext<CubeContextValue | null>(null)
