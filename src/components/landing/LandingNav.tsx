interface LandingNavProps {
  onContacts: () => void
  onWhatsNew: () => void
}

const LOGO_COLORS = ['#22c55e', '#ef4444', '#3b82f6', '#f97316']

/** Lightweight top nav — logo left, secondary links right */
export function LandingNav({ onContacts, onWhatsNew }: LandingNavProps) {
  return (
    <header className="w-full shrink-0">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5" aria-hidden="true">
            {LOGO_COLORS.map((color) => (
              <div
                key={color}
                className="h-5 w-5 rounded-sm shadow-sm sm:h-6 sm:w-6 sm:rounded-md"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <span className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
            CubeAid
          </span>
        </div>

        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onContacts}
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:px-3 sm:py-2 sm:text-sm"
          >
            Contacts
          </button>
          <button
            type="button"
            onClick={onWhatsNew}
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:px-3 sm:py-2 sm:text-sm"
          >
            What&apos;s New
          </button>
        </nav>
      </div>
    </header>
  )
}
