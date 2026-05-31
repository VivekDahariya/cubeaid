interface ProgressSpinnerProps {
  label?: string
}

/** Animated loading indicator with optional label */
export function ProgressSpinner({ label }: ProgressSpinnerProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900"
        role="status"
        aria-label={label ?? 'Loading'}
      />
      {label && <p className="text-lg font-medium text-slate-700">{label}</p>}
    </div>
  )
}
