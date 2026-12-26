import { SplitScene } from "../../v2/scenes"
import Container from "./Container"

/** Header for the inner pages. `scene` adds one of the 3D scenes, split between its light and dark side. */
export default function PageHero({ title, accent, subtitle, scene, children }) {
  return (
    <section className="border-b border-rule bg-paper px-4 pt-28 pb-12 sm:px-8 sm:pt-32 sm:pb-14">
      <Container className="flex items-center justify-between gap-12">
        <div className="min-w-0 max-w-3xl">
          <h1 className="font-display text-[clamp(2.6rem,5.4vw,4.75rem)] leading-[1.02] font-bold tracking-[-0.045em] text-balance text-ink">
            {title} {accent}
          </h1>
          {subtitle ? <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{subtitle}</p> : null}
          {children}
        </div>
        {scene ? <SplitScene id={scene} className="hidden w-[340px] shrink-0 rounded-lg border border-rule lg:block" /> : null}
      </Container>
    </section>
  )
}
