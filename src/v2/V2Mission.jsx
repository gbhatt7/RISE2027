import { Link } from "react-router-dom"
import {
  ABOUT_STATS,
  EVENT_DATE_LONG,
  EVENT_VENUE_LABEL,
  EXTERNAL_LINKS,
  KEYNOTE_SPEAKER,
  REGISTRATION_FEE,
} from "../config/site"
import { AUDIENCES } from "./theme"
import { Scene } from "./scenes"

const LINK = "font-medium underline underline-offset-4 hover:text-indigo-600"

/** The facts a visitor needs before anything else. */
export function V2Facts() {
  const facts = [
    ["When", EVENT_DATE_LONG, "Check-in from 8:30 am", <a key="c" href={EXTERNAL_LINKS.calendar} target="_blank" rel="noreferrer" className={LINK}>Add to calendar</a>],
    ["Where", EVENT_VENUE_LABEL, "Electronics City, Bengaluru", <a key="m" href={EXTERNAL_LINKS.map} target="_blank" rel="noreferrer" className={LINK}>Get directions</a>],
    ["Entry", `₹${REGISTRATION_FEE} per person`, "Prior registration is required", <Link key="r" to="/register" className={LINK}>Register</Link>],
    ["Keynote", KEYNOTE_SPEAKER.name, KEYNOTE_SPEAKER.role, <a key="k" href="#v2-mission" className={LINK}>About the speaker</a>],
  ]
  return (
    <section aria-label="Event details" className="v2-wrap pt-14 sm:pt-20">
      <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(([label, value, note, action]) => (
          <div key={label} className="border-t-2 border-slate-950 pt-4">
            <dt className="text-slate-600">{label}</dt>
            <dd className="mt-1">
              <span className="block font-display text-[22px] leading-tight font-semibold tracking-[-0.015em]">{value}</span>
              <span className="mt-1.5 block text-slate-700">{note}</span>
              <span className="mt-3 block">{action}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Point({ to, title, text, onOpenInternships }) {
  const inner = (
    <>
      <span className="font-display text-lg leading-snug font-semibold underline-offset-4 group-hover:underline">{title}</span>
      <span className="mt-1 leading-relaxed text-slate-700">{text}</span>
    </>
  )
  const className = "group flex w-full cursor-pointer flex-col border-t border-slate-300 py-4 text-left"
  if (to === "internships")
    return (
      <button type="button" onClick={onOpenInternships} className={className}>
        {inner}
      </button>
    )
  return to.startsWith("#") ? (
    <a href={to} className={className}>
      {inner}
    </a>
  ) : (
    <Link to={to} className={className}>
      {inner}
    </Link>
  )
}

/** What RISE is, and what each kind of visitor gets from it. */
export default function V2About({ onOpenInternships }) {
  return (
    <section id="v2-about" className="v2-wrap v2-section">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div>
          <h2 className="v2-title">One day inside IIIT‑Bangalore&apos;s research</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-700 sm:text-xl">
            RISE stands for Research, Innovation, Society and Entrepreneurship. Labs open their doors, scholars present
            current work, and this year one question runs through all of it: is AI your ally or adversary?
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-6">
          {ABOUT_STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-[15px] leading-snug text-slate-600">{s.label}</dt>
              <dd className="font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-none font-bold tracking-[-0.04em]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-3">
        {AUDIENCES.map((a) => (
          <div key={a.id}>
            <Scene id={a.scene} className="-mb-2 max-w-[420px]" />
            <p className="text-slate-600">{a.label}</p>
            <h3 className="mt-1 mb-5 text-balance font-display text-[28px] leading-[1.1] font-bold tracking-[-0.03em]">{a.title}</h3>
            {a.points.map(([title, text, to]) => (
              <Point key={title} to={to} title={title} text={text} onOpenInternships={onOpenInternships} />
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

export function V2Keynote() {
  return (
    <section id="v2-mission" className="bg-[#5a358b] text-[#ffffff]">
      <div className="v2-wrap grid gap-10 py-20 sm:py-24 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:items-center lg:gap-20">
        <img src={KEYNOTE_SPEAKER.photo} alt={KEYNOTE_SPEAKER.name} loading="lazy" className="aspect-[4/5] w-full rounded-lg object-cover" />
        <div>
          <p className="text-lg text-[#e3d6f5]">Keynote, 10:30 to 11:30 am, Main Auditorium</p>
          <h2 className="v2-title mt-2">{KEYNOTE_SPEAKER.name}</h2>
          <p className="mt-3 font-display text-xl font-medium sm:text-2xl">{KEYNOTE_SPEAKER.role}</p>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#f0e8fa]">{KEYNOTE_SPEAKER.bio}</p>
        </div>
      </div>
    </section>
  )
}
