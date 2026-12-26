export default function SectionTitle({ children, accent, subtitle, as: Tag = "h2" }) {
  return (
    <div className="mb-10 md:mb-12">
      <Tag className="font-display text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-ink">
        {children} {accent ? <span className="text-accent">{accent}</span> : null}
      </Tag>
      {subtitle ? (
        <p className="mt-3 max-w-2xl text-[clamp(0.95rem,1.6vw,1.1rem)] leading-relaxed text-muted">{subtitle}</p>
      ) : null}
    </div>
  )
}
