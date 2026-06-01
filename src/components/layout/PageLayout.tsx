import type { ReactNode } from 'react'
import { Footer } from './Footer'

interface PageLayoutProps {
  children: ReactNode
  /** Optional header slot (e.g. landing nav) rendered above main */
  header?: ReactNode
  /** Hide footer on compact screens like solve mode */
  showFooter?: boolean
}

/** Consistent page wrapper with min-height, optional header, and centered footer */
export function PageLayout({ children, header, showFooter = true }: PageLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 to-slate-100">
      {header}
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
      {showFooter && <Footer />}
    </div>
  )
}
