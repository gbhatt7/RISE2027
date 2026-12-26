import Badge from "../ui/Badge"
import Box from "../ui/Box"

/** Reusable research lab card displaying faculty contacts and research focus tags. */
export default function LabCard({ lab }) {
  return (
    <Box as="article" variant="glass" radius="xl" accent="brand" interactive className="flex flex-col">
      <h3 className="font-display text-2xl leading-snug font-bold tracking-[-0.025em] text-ink">{lab.name}</h3>

      <p className="mt-3 leading-relaxed text-muted">{lab.description}</p>

      <h4 className="mt-5 text-sm font-semibold text-ink">
        Faculty
      </h4>
      <ul className="mt-1.5 space-y-1">
        {lab.faculty.map((member) => (
          <li key={member.email} className="flex flex-col gap-0.5 text-sm sm:flex-row sm:flex-wrap sm:gap-x-2">
            <span className="font-medium text-ink">{member.name}</span>
            <a href={`mailto:${member.email}`} className="break-all text-accent hover:underline">
              {member.email}
            </a>
          </li>
        ))}
      </ul>

      <h4 className="mt-5 text-sm font-semibold text-ink">
        Research areas
      </h4>
      <div className="mt-3 flex flex-wrap gap-2">
        {lab.tags.map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>
    </Box>
  )
}
