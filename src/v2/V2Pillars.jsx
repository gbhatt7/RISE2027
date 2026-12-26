import { useState } from "react"
import { Link } from "react-router-dom"
import { PILLAR_READINGS } from "./theme"

const PILLARS = [
  {
    title: "AI & Data Science",
    description: "Multimodal perception, 3D vision-language models, speech recognition for Indian languages, and scalable neuro-symbolic AI.",
  },
  {
    title: "Systems & Hardware",
    description: "5G/6G intelligent reflecting surfaces, custom LLM accelerators, radar sensing, wearables, and industrial robotics.",
  },
  {
    title: "Society & Policy",
    description: "Open digital public infrastructure (MOSIP), inclusive accessibility technologies, e-health systems, and web science ethics.",
  },
]

/** Both readings share the row. Point at, focus or press one to give it more room. */
function PillarRow({ pillar }) {
  const [lead, setLead] = useState(null)
  const share = { ally: 64, adversary: 36 }[lead] ?? 50

  return (
    <article className="grid gap-x-12 gap-y-5 border-t border-slate-300 py-8 lg:grid-cols-[0.7fr_1.3fr]">
      <div>
        <h3 className="font-display text-[28px] leading-tight font-semibold tracking-[-0.025em]">{pillar.title}</h3>
        <p className="mt-2.5 max-w-md leading-relaxed text-slate-700">{pillar.description}</p>
      </div>
      <div className="v2-pair overflow-hidden rounded-lg" style={{ "--s": share }} onPointerLeave={() => setLead(null)}>
        {["ally", "adversary"].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={lead === value}
            onPointerEnter={(e) => e.pointerType === "mouse" && setLead(value)}
            onClick={() => setLead(value)}
            onFocus={() => setLead(value)}
            onBlur={() => setLead(null)}
            className={`v2-pair-side v2-pair-${value} v2-side-${value}`}
          >
            <span className="text-[15px] opacity-80">{value === "ally" ? "As an ally" : "As an adversary"}</span>
            <span className="text-lg leading-snug font-medium sm:text-xl">{PILLAR_READINGS[pillar.title][value]}</span>
          </button>
        ))}
      </div>
    </article>
  )
}

export default function V2Pillars() {
  return (
    <section id="v2-pillars" className="v2-wrap v2-section">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <h2 className="v2-title">Research areas</h2>
        <Link to="/labs" className="v2-button v2-button-line">
          All research labs
        </Link>
      </div>
      {PILLARS.map((pillar) => (
        <PillarRow key={pillar.title} pillar={pillar} />
      ))}
    </section>
  )
}
