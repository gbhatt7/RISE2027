/** Ownlea-inspired 3-column crisp geometric illustration grid. */
const PILLARS = [
  {
    title: "AI & Data Science",
    description:
      "Multimodal perception, 3D vision-language models, speech recognition for Indian languages, and scalable neuro-symbolic AI.",
    svg: (
      <svg viewBox="0 0 120 120" className="h-24 w-24" fill="none" aria-hidden="true">
        <polygon points="60,18 96,38 60,58 24,38" fill="#6366f1" />
        <polygon points="24,38 60,58 60,98 24,78" fill="#312e81" />
        <polygon points="96,38 60,58 60,98 96,78" fill="#a5b4fc" />
        <circle cx="60" cy="24" r="7" fill="#f59e0b" />
      </svg>
    ),
  },
  {
    title: "Systems & Hardware",
    description:
      "5G/6G intelligent reflecting surfaces, custom LLM accelerators, radar sensing, wearables, and industrial robotics.",
    svg: (
      <svg viewBox="0 0 120 120" className="h-24 w-24" fill="none" aria-hidden="true">
        <rect x="26" y="34" width="68" height="52" rx="10" fill="#fbbf24" />
        <polygon points="26,44 60,22 94,44 60,64" fill="#0f172a" />
        <circle cx="60" cy="43" r="8" fill="#38bdf8" />
        <rect x="44" y="68" width="32" height="10" rx="4" fill="#fff" />
      </svg>
    ),
  },
  {
    title: "Society & Policy",
    description:
      "Open digital public infrastructure (MOSIP), inclusive accessibility technologies, e-health systems, and web science ethics.",
    svg: (
      <svg viewBox="0 0 120 120" className="h-24 w-24" fill="none" aria-hidden="true">
        <polygon points="22,68 48,54 74,68 48,82" fill="#f43f5e" />
        <polygon points="48,50 74,36 100,50 74,64" fill="#3b82f6" />
        <polygon points="46,82 72,68 98,82 72,96" fill="#10b981" />
        <circle cx="60" cy="36" r="8" fill="#0f172a" />
      </svg>
    ),
  },
]

export default function V2Pillars() {
  return (
    <section id="v2-pillars" className="mx-auto w-full max-w-[1380px] px-4 py-6 sm:px-8">
      <div className="rounded-[28px] border border-slate-200 bg-white px-6 py-12 shadow-[0_20px_60px_rgba(15,23,42,0.04)] sm:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-sm font-semibold tracking-[0.14em] text-indigo-600 uppercase">
            Research Pillars
          </p>
          <h2 className="mt-2 font-display text-4xl font-bold tracking-[-0.03em] text-slate-950 sm:text-[44px]">
            Three Frontiers at IIIT-Bangalore
          </h2>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article key={pillar.title} className="flex flex-col items-center rounded-2xl border border-slate-100 bg-slate-50/70 p-8 text-center transition hover:-translate-y-1 hover:border-indigo-200 hover:bg-white hover:shadow-lg">
              <div className="mb-5">{pillar.svg}</div>
              <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-slate-950">
                {pillar.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-slate-500">{pillar.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
