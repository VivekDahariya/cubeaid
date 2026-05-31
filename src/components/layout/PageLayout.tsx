import type { ReactNode } from 'react'
// import { Footer } from './Footer'

interface PageLayoutProps {
  children: ReactNode
  /** Hide footer on compact screens like solve mode */
  showFooter?: boolean
}

/** Consistent page wrapper with min-height and optional footer */
export function PageLayout({ children, showFooter = true }: PageLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 to-slate-100">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      {showFooter && <div>Footer Placeholder</div>}
    </div>
  )
}
