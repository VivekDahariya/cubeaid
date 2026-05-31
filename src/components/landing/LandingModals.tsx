import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { CONTACT_INFO } from '../../constants/colors'

interface ContactsModalProps {
  open: boolean
  onClose: () => void
}

/** Modal showing contact information */
export function ContactsModal({ open, onClose }: ContactsModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Contacts">
      <div className="space-y-4 text-slate-700">
        <div>
          <p className="text-sm font-medium text-slate-500">Email</p>
          <a
            href={`mailto:${CONTACT_INFO.email}`}
            className="text-slate-900 underline-offset-2 hover:underline"
          >
            {CONTACT_INFO.email}
          </a>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">Instagram</p>
          <p className="text-slate-900">{CONTACT_INFO.instagram}</p>
        </div>
      </div>
    </Modal>
  )
}

interface WhatsNewModalProps {
  open: boolean
  onClose: () => void
}

const FEATURES = [
  'No Camera Required',
  'No Scanning Errors',
  'Accurate Manual Input',
  'Smart Cube Validation',
  'Step-by-Step Guidance',
  'Interactive Cube Visualization',
  'Beginner Friendly',
]

/** Modal listing CubeAid key features */
export function WhatsNewModal({ open, onClose }: WhatsNewModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="What's New">
      <div>
        <h3 className="mb-3 font-semibold text-slate-900">Key Features</h3>
        <ul className="space-y-2">
          {FEATURES.map((feature) => (
            <li key={feature} className="flex items-center gap-2 text-slate-700">
              <span className="text-green-500">✓</span>
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  )
}

/** Hook to manage landing page modal state */
export function useLandingModals() {
  const [contactsOpen, setContactsOpen] = useState(false)
  const [whatsNewOpen, setWhatsNewOpen] = useState(false)
  return {
    contactsOpen,
    whatsNewOpen,
    openContacts: () => setContactsOpen(true),
    closeContacts: () => setContactsOpen(false),
    openWhatsNew: () => setWhatsNewOpen(true),
    closeWhatsNew: () => setWhatsNewOpen(false),
  }
}
