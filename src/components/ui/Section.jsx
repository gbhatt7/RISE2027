import { cn } from "../../utils"
import Container from "./Container"
import Eyebrow from "./Eyebrow"
import SectionTitle from "./SectionTitle"

const SURFACES = {
  tint: "bg-paper border-t border-rule/80",
  panel: "bg-panel border-t border-rule/80",
  solid: "bg-paper",
}

const SPACINGS = {
  md: "py-14 md:py-18",
  lg: "py-16 md:py-22",
}

/** Reusable editorial page section wrapper with optional eyebrow, title, and divider surface. */
export default function Section({
  id,
  eyebrow,
  title,
  accent,
  subtitle,
  surface = "tint",
  spacing = "lg",
  containerSize = "lg",
  className,
  children,
}) {
  return (
    <section
      id={id}
      className={cn(SURFACES[surface], "scroll-mt-24 px-5 sm:px-8", SPACINGS[spacing], className)}
    >
      <Container size={containerSize}>
        {eyebrow ? <Eyebrow className="mb-4">{eyebrow}</Eyebrow> : null}
        {title ? (
          <SectionTitle accent={accent} subtitle={subtitle}>
            {title}
          </SectionTitle>
        ) : null}
        {children}
      </Container>
    </section>
  )
}
