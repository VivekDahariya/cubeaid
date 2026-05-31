import { CubeProvider, useCube } from './context/CubeContext'
import { LandingPage } from './components/landing/LandingPage'
import { CubeEntryPage } from './components/cube-entry/CubeEntryFlow'
import { initSolver } from './utils/solver'

function AppRouter() {
  const { stage } = useCube()

  switch (stage) {
    case 'landing':
      return <LandingPage />
    case 'entry':
      return <CubeEntryPage />
    default:
      return <div>STAGE: OTHER</div>
  }
}

function App() {
  return (
    <CubeProvider>
      <AppRouter />
    </CubeProvider>
  )
}

export default App