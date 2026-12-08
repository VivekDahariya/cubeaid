import { useState, type FormEvent } from 'react'
import { Button } from '../ui/Button'
import { useCube } from '../../context/useCube'
import { SCRAMBLE_EXAMPLE, parseScramble, scrambleToFaces } from '../../utils/scramble'

interface Status {
  kind: 'success' | 'error'
  text: string
}

/**
 * Quick Fill: type a scramble and all six faces fill in at once.
 * It only fills the grids. The user still reviews each face and presses
 * Check Cube, so the normal validation and solver run on the result.
 */
export function QuickFill() {
  const { loadFaces } = useCube()
  const [text, setText] = useState('')
  const [status, setStatus] = useState<Status | null>(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const parsed = parseScramble(text)
    if (!parsed.ok) {
      setStatus({ kind: 'error', text: parsed.error })
      return
    }

    setBusy(true)
    setStatus(null)
    try {
      loadFaces(await scrambleToFaces(parsed.moves))
      const count = parsed.moves.length
      setStatus({
        kind: 'success',
        text: `Filled all 6 faces from ${count} ${count === 1 ? 'move' : 'moves'}. Look through each face with Next Face, then press Check Cube.`,
      })
    } catch {
      setStatus({ kind: 'error', text: 'Could not fill the faces from that scramble.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      aria-label="Quick Fill"
      className="mx-auto w-full max-w-xl rounded-xl border border-slate-200/80 bg-white/50 p-3.5"
    >
      <h2 className="text-sm font-bold text-slate-900">Quick Fill (optional)</h2>
      <p className="mt-0.5 text-xs text-slate-600">
        Skip the painting: type a scramble and all six faces fill in for you. Replaces anything
        already filled in.
      </p>

      <ul className="mt-2 space-y-1 text-xs text-slate-600">
        <li>
          <span className="font-semibold text-slate-800">Moves:</span> U R F D L B turn that face
          clockwise (Up, Right, Front, Down, Left, Back).
        </li>
        <li>
          <span className="font-semibold text-slate-800">Add </span>
          <code className="rounded bg-slate-100 px-1">&apos;</code> for counter-clockwise (
          <code className="rounded bg-slate-100 px-1">R&apos;</code>) or{' '}
          <code className="rounded bg-slate-100 px-1">2</code> for a half turn (
          <code className="rounded bg-slate-100 px-1">R2</code>).
        </li>
        <li>
          <span className="font-semibold text-slate-800">Format:</span> capital letters separated
          by spaces. Example:{' '}
          <code className="rounded bg-slate-100 px-1">{SCRAMBLE_EXAMPLE}</code>
        </li>
        <li>Starts from a solved cube with White on top and Green in front.</li>
      </ul>

      <form onSubmit={handleSubmit} className="mt-2.5 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={SCRAMBLE_EXAMPLE}
          aria-label="Scramble moves"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
        />
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setText(SCRAMBLE_EXAMPLE)}
            className="px-3 py-2"
          >
            Use Example
          </Button>
          <Button type="submit" disabled={busy} className="px-4 py-2">
            {busy ? 'Filling…' : 'Fill Faces'}
          </Button>
        </div>
      </form>

      {status && (
        <p
          role={status.kind === 'error' ? 'alert' : 'status'}
          className={`mt-2 text-xs font-medium ${
            status.kind === 'error' ? 'text-red-700' : 'text-green-700'
          }`}
        >
          {status.text}
        </p>
      )}
    </section>
  )
}
