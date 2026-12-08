import { useMemo, useState } from 'react'
import { PageLayout } from '../layout/PageLayout'
import { Button } from '../ui/Button'
import { VirtualCube } from './VirtualCube'
import { useCube } from '../../context/useCube'

/** Step-by-step solve screen with 3D cube and move instructions */
export function SolvePage() {
  const {
    solution,
    currentStep,
    nextStep,
    previousStep,
    faceletString,
    setStage,
  } = useCube()

  const totalSteps = solution.length
  const currentMove = solution[currentStep]
  // Moves the user has already completed BEFORE this step. The 3D cube shows
  // the state their physical cube should be in right now, so they can compare
  // it and then perform the current move. (Including the current move here
  // would show the cube one move ahead of the user.)
  const appliedMoves = useMemo(
    () => solution.slice(0, currentStep),
    [solution, currentStep],
  )

  // Bumped by the "Replay Move" button to play the current move's animation again
  const [replayCount, setReplayCount] = useState(0)

  const isLastStep = currentStep === totalSteps - 1

  const handleNext = () => {
    if (isLastStep) {
      setStage('complete')
    } else {
      nextStep()
    }
  }

  return (
    <PageLayout showFooter={false}>
      <div className="flex flex-col gap-6">
        {/* Step header */}
        <div className="text-center">
          <p className="text-sm font-medium text-slate-500">
            Step {currentStep + 1} of {totalSteps}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {currentMove.description}
          </h1>
          <p className="mt-2 font-mono text-lg text-slate-600">{currentMove.notation}</p>
        </div>

        {/* 3D virtual cube */}
        <VirtualCube
          faceletString={faceletString}
          appliedMoves={appliedMoves}
          currentMove={currentMove}
          replayKey={replayCount}
        />
        <div className="-mt-3 flex justify-center">
          <Button variant="ghost" onClick={() => setReplayCount((n) => n + 1)} className="py-1.5 text-xs">
            ↻ Replay Move
          </Button>
        </div>

        {/* User instructions */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-center text-sm text-slate-600">
          <p className="font-medium text-slate-800">Follow The Virtual Cube</p>
          <p>Complete The Move Then Continue</p>
          <p>Keep Cube Orientation Same</p>
        </div>

        {/* Step controls */}
        <div className="flex flex-col items-center gap-4">
          <p className="font-semibold text-slate-700">
            Step {currentStep + 1} / {totalSteps}
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={previousStep}
              disabled={currentStep === 0}
            >
              Previous Step
            </Button>
            <Button onClick={handleNext}>
              {isLastStep ? 'Finish' : 'Next Step'}
            </Button>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}

/** Completion screen after all steps are done */
export function CompletionPage() {
  const { solution, resetAll, startNewCube } = useCube()

  return (
    <PageLayout>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="text-6xl">🎉</div>
        <h1 className="text-4xl font-bold text-slate-900">Cube Solved</h1>
        <p className="text-xl text-slate-600">
          Solved in {solution.length} {solution.length === 1 ? 'Step' : 'Steps'}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={resetAll}>Return Home</Button>
          <Button variant="secondary" onClick={startNewCube}>
            Solve Another Cube
          </Button>
        </div>
      </div>
    </PageLayout>
  )
}
