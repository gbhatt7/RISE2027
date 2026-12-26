import { ABOUT_STATS } from "../../config/site"
import Eyebrow from "../ui/Eyebrow"
import Section from "../ui/Section"

export default function AboutSection() {
  return (
    <Section id="about" surface="solid" spacing="lg">
      <div className="grid gap-10 md:grid-cols-[1.15fr_0.85fr] md:items-end">
        <div>
          <Eyebrow className="mb-4">01 / About RISE 2027</Eyebrow>
          <h2 className="max-w-2xl font-display text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-ink">
            Where curiosity meets <span className="text-accent">real-world impact.</span>
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
            RISE (Research, Innovation, Society &amp; Entrepreneurship) is IIIT-Bangalore&apos;s flagship annual open
            house that brings together researchers, industry leaders, students, and innovators. Explore cutting-edge
            research across labs, interact with scholars, and discover opportunities for collaboration.
          </p>
        </div>

        <div className="grid grid-cols-3 divide-x divide-rule border-y border-rule bg-panel">
          {ABOUT_STATS.map((stat) => (
            <div key={stat.label} className="p-4 sm:p-6">
              <p className="font-display text-3xl font-semibold tracking-[-0.06em] text-accent tabular-nums sm:text-5xl">
                {stat.value}
              </p>
              <p className="mt-1.5 text-xs font-medium text-muted sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}
