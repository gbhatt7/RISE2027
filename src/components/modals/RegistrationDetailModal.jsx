import { useId } from "react"
import EventPassCard from "../cards/EventPassCard"
import Modal from "../ui/Modal"

/** Modal used in Admin Mode to inspect a single participant's complete registration record. */
export default function RegistrationDetailModal({ registration, onClose }) {
  const headingId = useId()

  return (
    <Modal open={Boolean(registration)} onClose={onClose} ariaLabelledBy={headingId} className="max-w-3xl">
      {registration ? (
        <div className="relative rounded-lg bg-panel p-5 pt-16 sm:p-8 sm:pt-16">
          <h1 id={headingId} className="sr-only">
            Registration details for {registration.name}
          </h1>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close"
            className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full cursor-pointer bg-[#f4f0f9] text-xl text-ink hover:bg-ink hover:text-white"
          >
            ×
          </button>
          <EventPassCard registration={registration} />
        </div>
      ) : null}
    </Modal>
  )
}
