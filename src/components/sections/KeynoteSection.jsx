import { KEYNOTE_SPEAKER } from "../../config/site"
import Badge from "../ui/Badge"
import Box from "../ui/Box"
import Eyebrow from "../ui/Eyebrow"
import Section from "../ui/Section"

export default function KeynoteSection() {
  return (
    <Section id="keynote" eyebrow="02 / Keynote Speaker" title="Featured" accent="Keynote" surface="panel">
      <Box
        as="article"
        variant="glass"
        radius="2xl"
        padding="none"
        accent="brand"
        className="grid items-center gap-7 p-6 sm:p-8 md:grid-cols-[260px_1fr] md:gap-10 md:p-10"
      >
        <div className="relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-2xl border border-rule bg-[#ded1ec]">
          <img
            src={KEYNOTE_SPEAKER.photo}
            alt={KEYNOTE_SPEAKER.name}
            className="h-full w-full object-cover object-[center_35%]"
          />
        </div>

        <div className="text-center md:text-left">
          <Eyebrow className="justify-center md:justify-start">2027 Keynote Address · 10:30 AM</Eyebrow>
          <h3 className="mt-3 font-display text-2xl font-bold tracking-[-0.03em] text-ink md:text-3xl">
            {KEYNOTE_SPEAKER.name}
          </h3>
          <p className="mt-1 text-sm font-semibold text-accent md:text-base">{KEYNOTE_SPEAKER.role}</p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted md:text-[0.95rem]">{KEYNOTE_SPEAKER.bio}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
            {KEYNOTE_SPEAKER.tags.map((tag) => (
              <Badge key={tag} className="px-3 py-1">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </Box>
    </Section>
  )
}
