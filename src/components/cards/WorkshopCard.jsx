import Badge from "../ui/Badge"
import Box from "../ui/Box"
import Eyebrow from "../ui/Eyebrow"

/** Reusable workshop/session track card. */
export default function WorkshopCard({ workshop }) {
  return (
    <Box as="article" variant="glass" accent={workshop.color} interactive className="flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <Eyebrow>{workshop.type}</Eyebrow>
        <span className="text-2xl" aria-hidden="true">
          {workshop.icon}
        </span>
      </div>
      <h3 className="mt-4 font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-ink">
        {workshop.title}
      </h3>
      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{workshop.description}</p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-4 text-xs text-muted">
        <Badge variant="pill">{workshop.time}</Badge>
        <span className="font-mono text-[11px] uppercase tracking-wider">{workshop.type}</span>
      </div>
    </Box>
  )
}
