import { PageLayout } from '../layout/PageLayout'
import { Button } from '../ui/Button'
import { useCube } from '../../context/useCube'
import { ContactsModal, WhatsNewModal } from './LandingModals'
import { useLandingModals } from './useLandingModals'
import { LandingNav } from './LandingNav'

const LOGO_COLORS = ['#22c55e', '#ef4444', '#3b82f6', '#f97316']

/** CubeAid landing page with hero, primary CTA, and top nav for secondary actions */
export function LandingPage() {
  const { setStage } = useCube()
  const modals = useLandingModals()

  return (
    <PageLayout
      header={
        <LandingNav
          onContacts={modals.openContacts}
          onWhatsNew={modals.openWhatsNew}
        />
      }
    >
      <div className="flex flex-1 flex-col items-center justify-center py-6 text-center sm:py-10">
        {/* Hero logo mark */}
        <div className="mb-5 flex gap-1 sm:mb-6">
          {LOGO_COLORS.map((color) => (
            <div
              key={color}
              className="h-9 w-9 rounded-lg shadow-md sm:h-10 sm:w-10"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        <h1 className="mb-2 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          CubeAid
        </h1>
        <p className="mb-5 text-lg font-medium text-slate-600 sm:text-xl">
          A Simple &amp; Accurate Rubik&apos;s Cube Solver
        </p>

        <ul className="mb-8 max-w-sm space-y-0.5 text-sm text-slate-500 sm:mb-10 sm:text-base">
          <li>No Camera.</li>
          <li>No Scanning Errors.</li>
          <li>Manual Cube Input.</li>
          <li>Accurate Solutions.</li>
        </ul>

        <Button
          onClick={() => setStage('entry')}
          className="min-w-[180px] px-10 py-3.5 text-base shadow-lg shadow-slate-900/20"
        >
          Start Solving
        </Button>
      </div>

      <ContactsModal open={modals.contactsOpen} onClose={modals.closeContacts} />
      <WhatsNewModal open={modals.whatsNewOpen} onClose={modals.closeWhatsNew} />
    </PageLayout>
  )
}
