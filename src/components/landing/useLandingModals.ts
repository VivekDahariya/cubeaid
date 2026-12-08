import { useState } from 'react'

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
