import { useState } from "react"
import { Link } from "react-router-dom"
import { KEYNOTE_SPEAKER } from "../config/site"

const TABS = [
  {
    id: "vision",
    label: "Vision & Impact",
    eyebrow: "Our Mission",
    title: "Bridging Curiosity & Impact",
    body: "RISE (Research, Innovation, Society & Entrepreneurship) brings researchers, industry leaders, and students into one open campus forum to turn bold ideas into working systems.",
    ctaLabel: "Explore Research Labs →",
    ctaTo: "/labs",
  },
  {
    id: "keynote",
    label: "Keynote Address",
    eyebrow: "10:30 AM · Main Auditorium",
    title: KEYNOTE_SPEAKER.name,
    body: `${KEYNOTE_SPEAKER.role}. ${KEYNOTE_SPEAKER.bio}`,
    ctaLabel: "See Full Schedule →",
    ctaHref: "#v2-programme",
  },
  {
    id: "internships",
    label: "28+ Internships",
    eyebrow: "Summer 2027 & Admissions",
    title: "MS, PhD & Summer Internships",
    body: "Over 28 summer research internships alongside MS by Research and PhD admission pathways are showcased across IIIT-Bangalore labs during the open house.",
    ctaLabel: "Register for RISE 2027 →",
    ctaTo: "/register",
  },
]

export default function V2Mission() {
  const [activeId, setActiveId] = useState("vision")
  const current = TABS.find((t) => t.id === activeId) || TABS[0]

  return (
    <section id="v2-mission" className="mx-auto w-full max-w-[1380px] px-4 py-6 sm:px-8">
      <div className="grid items-center gap-10 rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.05)] sm:p-10 lg:grid-cols-[0.95fr_1.05fr]">
        {/* Left Espad-inspired rounded photo card + angled pill & stacked tabs */}
        <div className="relative overflow-hidden rounded-[24px] bg-slate-900">
          <img
            src="/assets/glimpse/pic1.jpg"
            alt="RISE Auditorium at IIIT-Bangalore"
            className="aspect-[16/11] h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/85 via-slate-900/25 to-transparent" />

          <div className="absolute top-4 left-4 rounded-full bg-white/95 px-3.5 py-1 font-mono text-[11px] font-semibold text-slate-800 shadow-sm">
            IIIT-Bangalore Open House
          </div>

          <div className="absolute bottom-5 left-5 flex flex-col items-start gap-2">
            <span className="-rotate-3 rounded-full bg-rose-600 px-4 py-1.5 font-display text-sm font-bold text-white shadow-lg">
              RISE 2027 Highlights
            </span>
            <div className="mt-1 flex flex-wrap gap-2">
              {TABS.map((tab) => {
                const active = tab.id === activeId
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveId(tab.id)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-white text-slate-950 shadow-md"
                        : "bg-slate-950/80 text-white hover:bg-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right dynamic editorial panel */}
        <div className="lg:px-4">
          <span className="inline-block h-1.5 w-10 rounded-full bg-rose-600" />
          <p className="mt-4 font-mono text-sm font-semibold tracking-[0.14em] text-slate-400 uppercase">
            {current.eyebrow}
          </p>
          <h2 className="mt-2 font-display text-4xl font-bold tracking-[-0.03em] text-slate-950 sm:text-[44px]">
            {current.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">{current.body}</p>
          <div className="mt-7">
            {current.ctaTo ? (
              <Link
                to={current.ctaTo}
                className="inline-flex min-h-12 items-center rounded-full bg-slate-950 px-7 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                {current.ctaLabel}
              </Link>
            ) : (
              <a
                href={current.ctaHref}
                className="inline-flex min-h-12 items-center rounded-full bg-slate-950 px-7 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                {current.ctaLabel}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
