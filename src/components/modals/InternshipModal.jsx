import { useId } from "react"
import { EXTERNAL_LINKS } from "../../config/site"
import Box from "../ui/Box"
import Eyebrow from "../ui/Eyebrow"
import Grid from "../ui/Grid"
import { ExternalIcon } from "../ui/Icons"
import Modal from "../ui/Modal"

const OPPORTUNITIES = [
  {
    icon: "💼",
    title: "Summer Internship",
    description: "Summer internship opportunities to work with IIIT-B's research groups and labs.",
    href: EXTERNAL_LINKS.summerInternship,
  },
  {
    icon: "🔬",
    title: "MS & PhD Admissions",
    description: "Research-focused programmes for those who wish to pursue advanced research.",
    href: EXTERNAL_LINKS.msPhdAdmissions,
  },
]

export default function InternshipModal({ open, onClose }) {
  const titleId = useId()

  return (
    <Modal open={open} onClose={onClose} ariaLabelledBy={titleId} className="max-w-3xl">
      <Box variant="modal" radius="2xl" padding="xl" accent="brand">
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-rule bg-paper text-xl text-muted hover:border-accent hover:text-ink"
          aria-label="Close"
        >
          ×
        </button>
        <Eyebrow className="mb-3">Research Opportunities</Eyebrow>
        <h1 id={titleId} className="font-display pr-10 text-[clamp(1.5rem,3vw,2rem)] font-bold tracking-[-0.03em] text-ink">
          Internships & <span className="text-accent">MS-PhD Admissions</span>
        </h1>
        <p className="mt-3 text-sm font-semibold sm:text-base">
          <span className="gradient-gold">28+ summer internships available</span>{" "}
          <span className="text-ink">at IIIT-B — application process announced during the event.</span>
        </p>
        <p className="mt-1.5 mb-7 text-sm text-muted">
          Explore academic and research opportunities at IIIT-Bangalore
        </p>
        <Grid cols="2-sm" gap="md">
          {OPPORTUNITIES.map((item) => (
            <Box key={item.title} as="article" variant="subtle" radius="lg" padding="sm">
              <div className="mb-3 text-3xl" aria-hidden="true">
                {item.icon}
              </div>
              <h2 className="font-display text-lg font-bold text-ink">{item.title}</h2>
              <p className="mt-2 mb-4 text-sm leading-relaxed text-muted">{item.description}</p>
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                Learn More <ExternalIcon size={15} />
              </a>
            </Box>
          ))}
        </Grid>
      </Box>
    </Modal>
  )
}
