import Container from "./Container"
import Eyebrow from "./Eyebrow"

/** Shared editorial subpage hero header for People, Labs, Register, and Admin routes. */
export default function PageHero({ eyebrow, title, accent, subtitle, children }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-rule bg-paper px-5 pt-28 pb-12 sm:px-8 sm:pt-32 sm:pb-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(ellipse_at_85%_0%,rgba(167,139,250,0.22)_0%,transparent_68%),radial-gradient(ellipse_at_10%_20%,rgba(96,165,250,0.14)_0%,transparent_60%)]"
      />
      <Container>
        {eyebrow ? <Eyebrow className="mb-4">{eyebrow}</Eyebrow> : null}
        <h1 className="font-display text-[clamp(2.4rem,5.5vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.055em] text-ink">
          {title} {accent ? <span className="gradient-text">{accent}</span> : null}
        </h1>
        {subtitle ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{subtitle}</p>
        ) : null}
        {children}
      </Container>
    </section>
  )
}
