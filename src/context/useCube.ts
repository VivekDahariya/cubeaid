import { useContext } from 'react'
import { CubeContext, type CubeContextValue } from './cubeContextValue'

/** Read the cube state and actions. Must be used inside <CubeProvider>. */
export function useCube(): CubeContextValue {
  const ctx = useContext(CubeContext)
  if (!ctx) throw new Error('useCube must be used within CubeProvider')
  return ctx
}
