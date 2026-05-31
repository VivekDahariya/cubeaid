import { PageLayout } from '../layout/PageLayout'
import { Button } from '../ui/Button'
import { useCube } from '../../context/CubeContext'
import {
  ContactsModal,
  WhatsNewModal,
  useLandingModals,
} from './LandingModals'

/** CubeAid landing page with hero, CTAs, and modals */
export function LandingPage() {
  const { setStage } = useCube()
  const modals = useLandingModals()

  return (
    <PageLayout>
      <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
        {/* Logo mark */}
        <div className="mb-8 flex gap-1">
          {['#22c55e', '#ef4444', '#3b82f6', '#f97316'].map((color) => (
            <div
              key={color}
              className="h-10 w-10 rounded-lg shadow-md"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        <h1 className="mb-3 text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl">
          CubeAid
        </h1>
        <p className="mb-2 text-xl font-medium text-slate-600">
          A Simple &amp; Accurate Rubik&apos;s Cube Solver
        </p>

        <div className="mb-10 mt-6 max-w-md space-y-1 text-slate-500">
          <p>No Camera.</p>
          <p>No Scanning Errors.</p>
          <p>Manual Cube Input.</p>
          <p>Accurate Solutions.</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button onClick={() => setStage('entry')} className="min-w-[160px] px-8 py-3 text-base">
            Start Solving
          </Button>
          <Button variant="secondary" onClick={modals.openContacts}>
            Contacts
          </Button>
          <Button variant="secondary" onClick={modals.openWhatsNew}>
            What&apos;s New
          </Button>
        </div>
      </div>

      <ContactsModal open={modals.contactsOpen} onClose={modals.closeContacts} />
      <WhatsNewModal open={modals.whatsNewOpen} onClose={modals.closeWhatsNew} />
    </PageLayout>
  )
}
