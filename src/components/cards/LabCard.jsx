import Badge from "../ui/Badge"
import Box from "../ui/Box"

/** Reusable research lab card displaying faculty contacts and research focus tags. */
export default function LabCard({ lab }) {
  return (
    <Box as="article" variant="glass" radius="xl" accent="brand" interactive className="flex flex-col">
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden="true"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-rule bg-[#f2ecfa] text-2xl"
        >
          {lab.icon}
        </span>
        <h3 className="font-display text-xl font-semibold leading-snug tracking-[-0.025em] text-ink">
          {lab.name}
        </h3>
      </div>

      <p className="mt-3.5 text-sm leading-relaxed text-muted">{lab.description}</p>

      <h4 className="mt-5 border-y border-rule py-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
        Faculty
      </h4>
      <ul className="mt-3 space-y-1.5">
        {lab.faculty.map((member) => (
          <li key={member.email} className="flex flex-col gap-0.5 text-sm sm:flex-row sm:flex-wrap sm:gap-x-2">
            <span className="font-medium text-ink">{member.name}</span>
            <a href={`mailto:${member.email}`} className="break-all text-accent hover:underline">
              {member.email}
            </a>
          </li>
        ))}
      </ul>

      <h4 className="mt-5 border-y border-rule py-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
        Research Areas
      </h4>
      <div className="mt-3 flex flex-wrap gap-2">
        {lab.tags.map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>
    </Box>
  )
}
