import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { AppStage, CubeFaces, FaceKey, FaceStickers, ParsedMove, ValidationResult } from '../types/cube'
import { FACE_ENTRY_ORDER } from '../constants/colors'
import { createEmptyCube } from '../utils/faceHelpers'
import { validateCube } from '../utils/cubeValidation'
import { convertToCubeJsString } from '../utils/cubeStateConversion'
//import { generateSolution, initSolver } from '../utils/solver'


const initSolver = async () => {}

const generateSolution = async () => []


interface CubeContextValue {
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
  faceletString: string
}

const CubeContext = createContext<CubeContextValue | null>(null)

export function CubeProvider({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState<AppStage>('landing')
  const [faces, setFaces] = useState<CubeFaces>(createEmptyCube)
  const [currentFaceIndex, setCurrentFaceIndex] = useState(0)
  const [selectedColor, setSelectedColor] = useState<FaceKey | null>('green')
  const [validation, setValidation] = useState<ValidationResult | null>(null)
  const [solution, setSolution] = useState<ParsedMove[]>([])
  const [currentStep, setCurrentStep] = useState(0)

  const currentFaceKey = FACE_ENTRY_ORDER[currentFaceIndex]

  const faceletString = useMemo(() => convertToCubeJsString(faces), [faces])

  /** Paint a sticker on the current face with the selected color */
  const paintSticker = useCallback(
    (index: number) => {
      if (index === 4 || !selectedColor) return // center is locked
      setFaces((prev) => {
        const updated = { ...prev }
        const face = [...prev[currentFaceKey]] as FaceStickers
        face[index] = selectedColor
        updated[currentFaceKey] = face
        return updated
      })
    },
    [currentFaceKey, selectedColor],
  )

  /** Clear all stickers on current face except the locked center */
  const clearCurrentFace = useCallback(() => {
    setFaces((prev) => {
      const updated = { ...prev }
      const face = [...prev[currentFaceKey]] as FaceStickers
      for (let i = 0; i < 9; i++) {
        if (i !== 4) face[i] = null
      }
      updated[currentFaceKey] = face
      return updated
    })
  }, [currentFaceKey])

  const goToNextFace = useCallback(() => {
    if (currentFaceIndex < FACE_ENTRY_ORDER.length - 1) {
      setCurrentFaceIndex((i) => i + 1)
    }
  }, [currentFaceIndex])

  const goToPreviousFace = useCallback(() => {
    if (currentFaceIndex > 0) {
      setCurrentFaceIndex((i) => i - 1)
    }
  }, [currentFaceIndex])

  /** Run validation with loading state */
  const startValidation = useCallback(async () => {
    setStage('validating')
    // Brief delay so the loading UI renders
    await new Promise((r) => setTimeout(r, 600))
    const result = validateCube(faces)
    setValidation(result)
    setStage(result.valid ? 'valid' : 'invalid')
  }, [faces])

  /** Generate solution after successful validation */
  const startSolutionGeneration = useCallback(async () => {
    setStage('generating')
    // Pre-warm solver in background on first use
    await initSolver()
    await new Promise((r) => setTimeout(r, 400))
    try {
      const moves = await generateSolution(faces)
      setSolution(moves)
      setCurrentStep(0)
      setStage(moves.length === 0 ? 'complete' : 'solve')
    } catch {
      setValidation({ valid: false, reasons: ['Invalid Cube State'] })
      setStage('invalid')
    }
  }, [faces])

  const resetToEntry = useCallback(() => {
    setStage('entry')
    setValidation(null)
  }, [])

  const resetAll = useCallback(() => {
    setFaces(createEmptyCube())
    setCurrentFaceIndex(0)
    setSelectedColor('green')
    setValidation(null)
    setSolution([])
    setCurrentStep(0)
    setStage('landing')
  }, [])

  /** Reset cube data and start a new solve session */
  const startNewCube = useCallback(() => {
    setFaces(createEmptyCube())
    setCurrentFaceIndex(0)
    setSelectedColor('green')
    setValidation(null)
    setSolution([])
    setCurrentStep(0)
    setStage('entry')
  }, [])

  const goToStep = useCallback(
    (step: number) => {
      setCurrentStep(Math.max(0, Math.min(step, solution.length - 1)))
    },
    [solution.length],
  )

  const nextStep = useCallback(() => {
    if (currentStep < solution.length - 1) {
      setCurrentStep((s) => s + 1)
    } else {
      setStage('complete')
    }
  }, [currentStep, solution.length])

  const previousStep = useCallback(() => {
    setCurrentStep((s) => Math.max(0, s - 1))
  }, [])

  const value = useMemo(
    () => ({
      stage,
      faces,
      currentFaceIndex,
      currentFaceKey,
      selectedColor,
      validation,
      solution,
      currentStep,
      setStage,
      setSelectedColor,
      paintSticker,
      clearCurrentFace,
      goToNextFace,
      goToPreviousFace,
      startValidation,
      startSolutionGeneration,
      resetToEntry,
      resetAll,
      startNewCube,
      goToStep,
      nextStep,
      previousStep,
      faceletString,
    }),
    [
      stage,
      faces,
      currentFaceIndex,
      currentFaceKey,
      selectedColor,
      validation,
      solution,
      currentStep,
      paintSticker,
      clearCurrentFace,
      goToNextFace,
      goToPreviousFace,
      startValidation,
      startSolutionGeneration,
      resetToEntry,
      resetAll,
      startNewCube,
      goToStep,
      nextStep,
      previousStep,
      faceletString,
    ],
  )

  return <CubeContext.Provider value={value}>{children}</CubeContext.Provider>
}

export function useCube(): CubeContextValue {
  const ctx = useContext(CubeContext)
  if (!ctx) throw new Error('useCube must be used within CubeProvider')
  return ctx
}
