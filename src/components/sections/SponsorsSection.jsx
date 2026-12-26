import { sponsors } from "../../data/sponsors"
import Box from "../ui/Box"
import Section from "../ui/Section"

export default function SponsorsSection() {
  return (
    <Section id="sponsors" eyebrow="07 / Partners" title="Our" accent="Partners" subtitle="Proudly supported by" spacing="md">
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {sponsors.map((sponsor) => (
          <Box
            key={sponsor.name}
            variant="dark"
            radius="xl"
            padding="none"
            className="flex min-h-28 items-center justify-center px-6 py-5 transition hover:-translate-y-0.5"
          >
            <img src={sponsor.logo} alt={sponsor.name} className="max-h-11 w-auto object-contain sm:max-h-12" />
          </Box>
        ))}
      </div>
    </Section>
  )
}
