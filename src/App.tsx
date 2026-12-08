import { useEffect } from 'react'
import { CubeProvider } from './context/CubeContext'
import { useCube } from './context/useCube'
import { LandingPage } from './components/landing/LandingPage'
import {
  CubeEntryPage,
  ValidationPromptPage,
  ValidatingPage,
  InvalidCubePage,
  ValidCubePage,
  GeneratingPage,
} from './components/cube-entry/CubeEntryFlow'
import { SolvePage, CompletionPage } from './components/solve/SolvePage'
import { initSolver } from './utils/solver'

/** Route-like stage renderer based on current app stage */
function AppRouter() {
  const { stage } = useCube()

  switch (stage) {
    case 'landing':
      return <LandingPage />
    case 'entry':
      return <CubeEntryPage />
    case 'validation':
      return <ValidationPromptPage />
    case 'validating':
      return <ValidatingPage />
    case 'invalid':
      return <InvalidCubePage />
    case 'valid':
      return <ValidCubePage />
    case 'generating':
      return <GeneratingPage />
    case 'solve':
      return <SolvePage />
    case 'complete':
      return <CompletionPage />
    default:
      return <LandingPage />
  }
}

/** Root application — wraps everything in CubeProvider */
function App() {
  // Pre-warm solver lookup tables in the background after load
  useEffect(() => {
    const timer = setTimeout(() => {
      initSolver().catch(() => {
        // Solver init failure is handled when user requests a solution
      })
    }, 2000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <CubeProvider>
      <AppRouter />
    </CubeProvider>
  )
}

export default App
