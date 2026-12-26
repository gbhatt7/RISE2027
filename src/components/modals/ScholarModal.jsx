import { useId } from "react"
import Box from "../ui/Box"
import Eyebrow from "../ui/Eyebrow"
import Modal from "../ui/Modal"

/** Modal displaying a scholar's full research bio. */
export default function ScholarModal({ scholar, onClose }) {
  const titleId = useId()

  return (
    <Modal open={Boolean(scholar)} onClose={onClose} ariaLabelledBy={titleId} className="max-w-lg">
      {scholar ? (
        <Box variant="modal" radius="xl" className="p-7 sm:p-8" accent="brand">
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="absolute top-3.5 right-3.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule bg-paper text-xl text-muted hover:border-accent hover:text-ink"
            aria-label="Close"
          >
            ×
          </button>
          <Eyebrow className="mb-2">{scholar.department}</Eyebrow>
          <h1 id={titleId} className="font-display pr-8 text-2xl font-bold tracking-[-0.025em] text-ink">
            {scholar.name}
          </h1>
          <p className="mt-1 mb-4 text-sm font-medium text-accent">{scholar.role}</p>
          <p className="text-sm leading-relaxed text-muted">{scholar.about}</p>
        </Box>
      ) : null}
    </Modal>
  )
}
