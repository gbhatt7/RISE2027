import { useId } from "react"
import EventPassCard from "../cards/EventPassCard"
import Modal from "../ui/Modal"

/** Modal used in Admin Mode to inspect a single participant's complete registration record. */
export default function RegistrationDetailModal({ registration, onClose }) {
  const headingId = useId()

  return (
    <Modal open={Boolean(registration)} onClose={onClose} ariaLabelledBy={headingId} className="max-w-2xl">
      {registration ? (
        <div className="relative">
          <h1 id={headingId} className="sr-only">
            Registration details for {registration.name}
          </h1>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close"
            className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-slate-900/90 text-xl text-slate-300 hover:text-white"
          >
            ×
          </button>
          <EventPassCard registration={registration} />
        </div>
      ) : null}
    </Modal>
  )
}
