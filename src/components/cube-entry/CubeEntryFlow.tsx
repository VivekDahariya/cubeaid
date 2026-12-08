import { PageLayout } from '../layout/PageLayout'
import { Button } from '../ui/Button'
import { ProgressSpinner } from '../ui/ProgressSpinner'
import { FaceGrid } from './FaceGrid'
import { ColorPalette } from './ColorPalette'
import {
  CubeOrientationReference,
  OrientationWarningBanner,
} from './CubeOrientationHelper'
import { FaceOrientationCard } from './FaceOrientationCard'
import { QuickFill } from './QuickFill'
import { useCube } from '../../context/useCube'
import {
  FACE_ENTRY_ORDER,
  FACE_TITLES,
} from '../../constants/colors'
import { isFaceComplete } from '../../utils/faceHelpers'

function EntryNavigation({
  currentFaceIndex,
  isLastFace,
  canGoNext,
  canFinish,
  onPrevious,
  onClear,
  onNext,
}: {
  currentFaceIndex: number
  isLastFace: boolean
  canGoNext: boolean
  canFinish: boolean
  onPrevious: () => void
  onClear: () => void
  onNext: () => void
}) {
  return (
    <div className="flex flex-row flex-wrap items-center justify-center gap-2 sm:gap-3">
      <Button
        variant="secondary"
        onClick={onPrevious}
        disabled={currentFaceIndex === 0}
        className="px-4 py-2"
      >
        Previous
      </Button>

      <Button variant="ghost" onClick={onClear} className="px-4 py-2">
        Clear
      </Button>

      <Button
        onClick={onNext}
        disabled={!canGoNext && !canFinish}
        className="min-w-[120px] px-5 py-2 shadow-lg shadow-slate-900/25"
      >
        {isLastFace ? 'Check Cube' : 'Next Face'}
      </Button>
    </div>
  )
}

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

  const navProps = {
    currentFaceIndex,
    isLastFace,
    canGoNext,
    canFinish,
    onPrevious: goToPreviousFace,
    onClear: clearCurrentFace,
    onNext: handleNext,
  }

  return (
    <PageLayout showFooter={false}>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 py-2 sm:gap-4">
        {/* Header */}
        <header className="flex flex-col items-center gap-1 text-center">
          <div className="flex items-center gap-1.5">
            {FACE_ENTRY_ORDER.map((key, i) => (
              <div
                key={key}
                className={`rounded-full transition-all ${
                  i === currentFaceIndex
                    ? 'h-2.5 w-2.5 bg-slate-900 ring-2 ring-slate-900/20 ring-offset-1'
                    : i < currentFaceIndex
                      ? 'h-2 w-2 bg-green-500'
                      : 'h-2 w-2 bg-slate-300'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
          <p className="text-xs font-medium text-slate-500">
            Face {currentFaceIndex + 1} of {FACE_ENTRY_ORDER.length}
          </p>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            {FACE_TITLES[currentFaceKey]}
          </h1>
        </header>

        {/* Desktop: 2-column — cube left, tools right */}
        <div className="hidden lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-6">
          <div className="flex flex-col items-center gap-3">
            <FaceGrid face={faces[currentFaceKey]} onPaint={paintSticker} />
            <EntryNavigation {...navProps} />
          </div>

          <aside className="flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-white/50 p-3.5">
            <ColorPalette selectedColor={selectedColor} onSelect={setSelectedColor} />
            <FaceOrientationCard faceKey={currentFaceKey} />
            <CubeOrientationReference faceKey={currentFaceKey} faces={faces} />
            <OrientationWarningBanner />
          </aside>
        </div>

        {/* Mobile: single column — cube first */}
        <div className="flex flex-col items-center gap-3 lg:hidden">
          <div className="w-full max-w-xs">
            <ColorPalette selectedColor={selectedColor} onSelect={setSelectedColor} />
          </div>

          <FaceGrid face={faces[currentFaceKey]} onPaint={paintSticker} />

          <EntryNavigation {...navProps} />

          <div className="w-full max-w-xs space-y-2">
            <FaceOrientationCard faceKey={currentFaceKey} />
            <CubeOrientationReference faceKey={currentFaceKey} faces={faces} />
            <OrientationWarningBanner />
          </div>
        </div>

        <QuickFill />

        <div className="flex justify-center pt-1">
          <Button variant="ghost" onClick={() => setStage('landing')} className="py-1.5 text-xs">
            ← Back to Home
          </Button>
        </div>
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
