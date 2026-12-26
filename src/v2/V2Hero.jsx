import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { EVENT_DATE, EVENT_DATE_LABEL, EVENT_VENUE_LABEL, EXTERNAL_LINKS } from "../config/site"
import { getCountdownParts } from "../utils"
import { ArrowRightIcon, CalendarIcon, PinIcon } from "../components/ui/Icons"
import isometricCourtyard from "./assets/rise-v2-isometric.jpg"

const CLOCK_UNITS = [
  ["days", "Days"],
  ["hours", "Hrs"],
  ["minutes", "Min"],
  ["seconds", "Sec"],
]

export default function V2Hero({ onOpenInternships }) {
  const [countdown, setCountdown] = useState(() => getCountdownParts(EVENT_DATE))

  useEffect(() => {
    const id = setInterval(() => setCountdown(getCountdownParts(EVENT_DATE)), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <section
      id="v2-hero"
      className="relative isolate flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-white px-5 pt-20 pb-24 text-center"
    >
      {/* Full-bleed connected 3D isometric AI + IIIT-B campus complex */}
      <img
        src={isometricCourtyard}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full object-cover object-center select-none md:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-28 bg-gradient-to-t from-white via-white/90 to-transparent md:block"
      />

      {/* Scaled-up (~125% presence) centered lockup + Countdown Clock + CTA */}
      <div className="relative z-10 mx-auto flex max-w-[500px] flex-col items-center rounded-[36px] bg-white/90 px-6 py-6 backdrop-blur-xs md:translate-y-14 md:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.96)_48%,rgba(255,255,255,0.78)_72%,transparent_100%)] md:px-5 md:py-5 md:backdrop-blur-none">
        <div className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-slate-200/95 bg-white px-4 py-1.5 font-mono text-xs font-medium text-slate-700 shadow-xs sm:text-[13px]">
          <a
            href={EXTERNAL_LINKS.calendar}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-slate-900 hover:text-amber-600"
          >
            <CalendarIcon size={14} />
            <time dateTime="2027-03-14">{EVENT_DATE_LABEL}</time>
          </a>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <a
            href={EXTERNAL_LINKS.map}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-slate-950"
          >
            <PinIcon size={14} /> {EVENT_VENUE_LABEL}
          </a>
        </div>

        <h1 className="mt-3 font-display text-[clamp(2.85rem,4.9vw,4.45rem)] leading-[0.95] tracking-[-0.045em] text-slate-950">
          <span className="block font-normal text-slate-800">Open House</span>
          <span className="mt-0.5 block font-extrabold">
            RISE <span className="text-amber-500">2027</span>
          </span>
        </h1>

        <p className="mt-2.5 max-w-md text-sm font-medium text-slate-700 sm:text-base">
          AI accelerating research, innovation &amp; discovery at IIIT-Bangalore.
        </p>

        {/* Bold 125%-scale Countdown Clock */}
        <div className="mt-4 grid grid-cols-4 gap-2.5 sm:gap-3">
          {CLOCK_UNITS.map(([key, label]) => (
            <div
              key={key}
              className="min-w-[70px] rounded-2xl border border-slate-200/95 bg-white px-3 py-2.5 shadow-[0_10px_26px_rgba(15,23,42,0.08)] sm:min-w-[84px] sm:px-4 sm:py-3"
            >
              <span className="font-display block text-2xl font-bold tracking-tight text-slate-950 tabular-nums sm:text-3xl">
                {countdown[key]}
              </span>
              <span className="mt-0.5 block font-mono text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase sm:text-[11px]">
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Ownlea-style centered pill CTA */}
        <div className="mt-5 flex flex-col items-center gap-1.5">
          <Link
            to="/register"
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-slate-200 bg-white px-7 text-sm font-semibold text-slate-950 shadow-[0_12px_28px_rgba(15,23,42,0.1)] transition hover:-translate-y-0.5 hover:border-slate-950 hover:bg-slate-950 hover:text-white sm:text-base"
          >
            <span>Explore &amp; Register</span>
            <ArrowRightIcon size={16} />
          </Link>

          <button
            type="button"
            onClick={onOpenInternships}
            className="cursor-pointer py-1 text-xs font-semibold text-slate-700 transition hover:text-amber-600 sm:text-sm"
          >
            28+ Internships &amp; MS-PhD →
          </button>
        </div>
      </div>
    </section>
  )
}
