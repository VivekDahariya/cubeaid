import { PageLayout } from '../layout/PageLayout'
import { Button } from '../ui/Button'
import { ProgressSpinner } from '../ui/ProgressSpinner'
import { FaceGrid } from './FaceGrid'
import { ColorPalette } from './ColorPalette'
import { useCube } from '../../context/CubeContext'
import {
  FACE_ENTRY_ORDER,
  FACE_TITLES,
} from '../../constants/colors'
import { isFaceComplete } from '../../utils/faceHelpers'

/** Step-by-step face entry flow — fixed order, no skipping */
export function CubeEntryPage() {
  const {
    faces,
    currentFaceIndex,
    currentFaceKey,
    selectedColor,
    setSelectedColor,
    paintSticker,
    clearCurrentFace,
    goToNextFace,
    goToPreviousFace,
    setStage,
  } = useCube()

  const isLastFace = currentFaceIndex === FACE_ENTRY_ORDER.length - 1
  const faceComplete = isFaceComplete(faces[currentFaceKey])
  const canGoNext = faceComplete && !isLastFace
  const canFinish = faceComplete && isLastFace

  const handleNext = () => {
    if (canFinish) {
      setStage('validation')
    } else if (canGoNext) {
      goToNextFace()
    }
  }

  return (
    <PageLayout>
      <div className="flex flex-col items-center gap-6">
        {/* Progress indicator */}
        <div className="flex items-center gap-2">
          {FACE_ENTRY_ORDER.map((key, i) => (
            <div
              key={key}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                i === currentFaceIndex
                  ? 'bg-slate-900 scale-125'
                  : i < currentFaceIndex
                    ? 'bg-green-500'
                    : 'bg-slate-300'
              }`}
              aria-hidden="true"
            />
          ))}
        </div>

        <p className="text-sm font-medium text-slate-500">
          Face {currentFaceIndex + 1} of {FACE_ENTRY_ORDER.length}
        </p>

        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          {FACE_TITLES[currentFaceKey]}
        </h1>

        <p className="max-w-sm text-center text-sm text-slate-500">
          Select a color below, then click squares to paint. The center sticker is locked.
        </p>

        <ColorPalette
          selectedColor={selectedColor}
          onSelect={setSelectedColor}
        />

        <FaceGrid face={faces[currentFaceKey]} onPaint={paintSticker} />

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            variant="secondary"
            onClick={goToPreviousFace}
            disabled={currentFaceIndex === 0}
          >
            Previous Face
          </Button>

          <Button variant="ghost" onClick={clearCurrentFace}>
            Clear Face
          </Button>

          <Button
            onClick={handleNext}
            disabled={!canGoNext && !canFinish}
          >
            {isLastFace ? 'Check Cube' : 'Next Face'}
          </Button>
        </div>

        <Button variant="ghost" onClick={() => setStage('landing')} className="mt-2">
          ← Back to Home
        </Button>
      </div>
    </PageLayout>
  )
}

/** Pre-validation screen before running checks */
export function ValidationPromptPage() {
  const { startValidation, setStage } = useCube()

  return (
    <PageLayout>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Check Cube Configuration</h1>
        <p className="max-w-md text-slate-600">
          We&apos;ll verify your cube has valid colors, correct piece combinations, and is solvable.
        </p>
        <Button onClick={startValidation} className="px-8 py-3 text-base">
          Validate Cube
        </Button>
        <Button variant="ghost" onClick={() => setStage('entry')}>
          ← Back to Filling
        </Button>
      </div>
    </PageLayout>
  )
}

/** Loading state while validation runs */
export function ValidatingPage() {
  return (
    <PageLayout showFooter={false}>
      <div className="flex flex-1 items-center justify-center">
        <ProgressSpinner label="Validating Cube…" />
      </div>
    </PageLayout>
  )
}

/** Shown when validation fails */
export function InvalidCubePage() {
  const { validation, resetToEntry } = useCube()

  return (
    <PageLayout>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="rounded-full bg-red-100 p-4">
          <svg className="h-10 w-10 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>

        <h1 className="text-3xl font-bold text-slate-900">Invalid Cube State</h1>

        <div className="max-w-md rounded-xl border border-red-200 bg-red-50 p-4 text-left">
          <p className="mb-2 font-medium text-red-800">Possible reasons:</p>
          <ul className="list-inside list-disc space-y-1 text-red-700">
            {(validation?.reasons ?? ['Unknown error']).map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>

        <Button onClick={resetToEntry}>Return To Filling</Button>
      </div>
    </PageLayout>
  )
}

/** Shown when validation passes */
export function ValidCubePage() {
  const { startSolutionGeneration, resetToEntry } = useCube()

  return (
    <PageLayout>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="rounded-full bg-green-100 p-4">
          <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-3xl font-bold text-slate-900">Cube Configuration Valid</h1>
        <p className="text-slate-600">Your cube is ready to be solved!</p>

        <Button onClick={startSolutionGeneration} className="px-8 py-3 text-base">
          Generate Solution
        </Button>
        <Button variant="ghost" onClick={resetToEntry}>
          ← Back to Filling
        </Button>
      </div>
    </PageLayout>
  )
}

/** Loading state while solution is generated */
export function GeneratingPage() {
  return (
    <PageLayout showFooter={false}>
      <div className="flex flex-1 items-center justify-center">
        <ProgressSpinner label="Generating Solution…" />
      </div>
    </PageLayout>
  )
}
