import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  ABOUT_STATS,
  EVENT_DATE,
  EVENT_DATE_LABEL,
  EVENT_VENUE_LABEL,
  EXTERNAL_LINKS,
  HERO_SHORTCUTS,
  KEYNOTE_SPEAKER,
} from "../../config/site"
import peopleData from "../../data/people.json"
import { assetUrl, getCountdownParts } from "../../utils"
import Container from "../ui/Container"
import Eyebrow from "../ui/Eyebrow"
import { ArrowRightIcon, CalendarIcon, ClockIcon, ExternalIcon, PinIcon } from "../ui/Icons"

const COUNTDOWN_FIELDS = [
  ["days", "Days"],
  ["hours", "Hrs"],
  ["minutes", "Min"],
  ["seconds", "Sec"],
]

const AVATAR_SCHOLARS = peopleData.filter((p) => p.photo).slice(0, 4)

function useCountdown(targetTimestamp) {
  const [parts, setParts] = useState(() => getCountdownParts(targetTimestamp))

  useEffect(() => {
    const id = setInterval(() => {
      setParts(getCountdownParts(targetTimestamp))
    }, 1000)
    return () => clearInterval(id)
  }, [targetTimestamp])

  return parts
}

export default function HeroSection({ onOpenInternships }) {
  const countdown = useCountdown(EVENT_DATE)

  return (
    <section id="home" className="relative isolate px-4 pt-24 pb-8 sm:px-8 sm:pt-28">
      <Container>
        <div className="rounded-[28px] border border-rule bg-panel p-5 shadow-[0_24px_72px_rgba(29,23,38,0.08)] sm:p-8 lg:p-9">
          <div className="grid items-stretch gap-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-8">
            {/* Left architectural column — zero overlap with dark chamfer stage */}
            <div className="flex flex-col justify-between py-1">
              <div>
                <Eyebrow>IIIT-Bangalore · 14 March 2027</Eyebrow>

                <h1 className="mt-5 flex flex-wrap items-baseline gap-x-3 font-display leading-[0.86]">
                  <span className="text-[clamp(4rem,7.4vw,6.75rem)] font-extrabold tracking-[-0.075em] text-ink">
                    RISE
                  </span>
                  <span className="gradient-text text-[clamp(2rem,3.8vw,3.5rem)] font-bold tracking-[-0.055em]">
                    2027
                  </span>
                </h1>

                <p className="mt-3 text-sm font-medium text-muted">
                  Research, Innovation, Society &amp; Entrepreneurship
                </p>

                <h2 className="mt-5 max-w-md font-display text-[clamp(1.75rem,3vw,2.65rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-ink">
                  An open house for <span className="text-accent">curious minds.</span>
                </h2>

                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-[15px]">
                  Explore working research labs, talk with student scholars, and experience how AI is accelerating
                  discovery across IIIT-Bangalore.
                </p>

                {/* Frontline / APX style pill CTA row */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to="/register"
                    className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-ink py-1.5 pr-2 pl-6 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(29,23,38,0.2)] transition hover:-translate-y-0.5 hover:bg-accent"
                  >
                    <span>Register Now</span>
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-ink transition-transform group-hover:translate-x-0.5">
                      <ArrowRightIcon size={15} />
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={onOpenInternships}
                    className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-rule bg-paper px-5 text-sm font-semibold text-ink transition hover:border-accent hover:bg-[#efe8f8] hover:text-accent"
                  >
                    Internships &amp; MS-PhD
                  </button>
                </div>
              </div>

              {/* APX-inspired bottom-left stacked scholar avatars & metrics */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
                <Link to="/people" className="group flex items-center gap-3">
                  <div className="flex -space-x-2.5">
                    {AVATAR_SCHOLARS.map((scholar) => (
                      <img
                        key={scholar.name}
                        src={assetUrl(scholar.photo)}
                        alt={scholar.name}
                        className="h-9 w-9 rounded-full border-2 border-panel object-cover shadow-xs transition group-hover:border-accent/40"
                      />
                    ))}
                  </div>
                  <div className="text-left">
                    <span className="block font-display text-sm font-bold text-ink group-hover:text-accent">
                      30+ Scholars →
                    </span>
                    <span className="block text-xs text-muted">Meet MS &amp; PhD presenters</span>
                  </div>
                </Link>

                <div className="flex items-center gap-4 text-left">
                  {ABOUT_STATS.slice(0, 2).map((stat) => (
                    <div key={stat.label} className="border-l border-rule pl-3.5">
                      <span className="font-display block text-lg leading-none font-bold text-ink tabular-nums">
                        {stat.value}
                      </span>
                      <span className="mt-1 block font-mono text-[10px] tracking-wider text-muted uppercase">
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right APX x Frontline chamfered dark hero stage */}
            <div className="relative flex flex-col justify-end">
              <div className="chamfer-stage relative isolate flex min-h-[420px] flex-col justify-between overflow-hidden bg-[#17122b] p-5 text-white shadow-[0_24px_60px_rgba(23,18,43,0.28)] sm:min-h-[480px] sm:p-7 lg:min-h-[530px]">
                <img
                  src="/assets/rise-editorial.webp"
                  alt="RISE 2027 futuristic glass ribbon artwork"
                  fetchPriority="high"
                  className="absolute inset-0 -z-10 size-full object-cover object-[54%_50%]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-[linear-gradient(155deg,rgba(15,23,42,0.58)_0%,rgba(23,18,43,0.18)_42%,rgba(15,23,42,0.92)_100%)]"
                />

                {/* Top badges inside dark viewport */}
                <div className="flex flex-wrap items-center justify-between gap-3 lg:pl-8">
                  <div className="rounded-xl border border-white/15 bg-[#120d24]/75 px-3 py-1.5 backdrop-blur-md">
                    <img
                      src="/assets/all-logos/iiitb-trademark-logo-full-white.png"
                      alt="IIIT-Bangalore"
                      className="h-5 w-auto object-contain sm:h-6"
                    />
                  </div>
                  <div className="rounded-xl border border-white/40 bg-white/95 px-2.5 py-1 shadow-sm">
                    <img
                      src="/assets/iiclogo-1.webp"
                      alt="Institution Innovation Council"
                      className="h-5 w-auto object-contain sm:h-6"
                    />
                  </div>
                </div>

                {/* Live Countdown Clock + Event Date/Location bar */}
                <div className="mt-auto space-y-3 pt-16 sm:pr-44 lg:pr-52">
                  <div className="inline-flex flex-wrap items-center gap-3 rounded-full border border-white/15 bg-[#120d24]/70 px-3.5 py-1.5 text-xs text-slate-200 backdrop-blur-md">
                    <a
                      href={EXTERNAL_LINKS.calendar}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium hover:text-white"
                    >
                      <CalendarIcon size={13} />
                      <time dateTime="2027-03-14">{EVENT_DATE_LABEL}</time>
                    </a>
                    <span aria-hidden="true" className="text-white/30">
                      •
                    </span>
                    <a
                      href={EXTERNAL_LINKS.map}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium hover:text-white"
                    >
                      <PinIcon size={13} />
                      {EVENT_VENUE_LABEL}
                    </a>
                  </div>

                  <div className="rounded-2xl border border-white/15 bg-[#120d24]/75 p-3.5 backdrop-blur-xl sm:p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-purple-200 uppercase">
                        <ClockIcon size={13} /> Countdown to RISE 2027
                      </span>
                      <span className="font-mono text-[10px] text-emerald-300 uppercase">Live</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {COUNTDOWN_FIELDS.map(([key, label]) => (
                        <div
                          key={key}
                          className="rounded-xl border border-white/10 bg-white/[0.06] px-2 py-2 text-center"
                        >
                          <span className="font-display block text-xl font-bold tracking-tight text-white tabular-nums sm:text-2xl">
                            {countdown[key]}
                          </span>
                          <span className="block font-mono text-[9px] tracking-[0.14em] text-purple-200/80 uppercase">
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* APX-style floating Keynote spotlight card tucked cleanly in bottom-right */}
              <Link
                to="/#keynote"
                className="group mt-3 flex items-center gap-3 rounded-2xl border border-rule bg-panel p-3 shadow-[0_14px_38px_rgba(23,18,43,0.14)] transition hover:-translate-y-0.5 hover:border-accent sm:absolute sm:right-4 sm:bottom-4 sm:mt-0 sm:w-[248px] lg:right-3 lg:bottom-3"
              >
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#ded1ec]">
                  <img
                    src={KEYNOTE_SPEAKER.photo}
                    alt={KEYNOTE_SPEAKER.name}
                    className="h-full w-full object-cover object-[center_35%]"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] font-semibold tracking-[0.12em] text-accent uppercase">
                    Keynote
                  </span>
                  <span className="block truncate font-display text-sm font-bold text-ink">
                    {KEYNOTE_SPEAKER.name}
                  </span>
                  <span className="block truncate text-[11px] text-muted">{KEYNOTE_SPEAKER.role}</span>
                </span>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-white transition group-hover:bg-accent">
                  <ExternalIcon size={14} />
                </span>
              </Link>
            </div>
          </div>

          {/* Frontline / Editorial 3-column numbered shortcut strip */}
          <div className="mt-7 grid divide-y divide-rule border-t border-rule sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {HERO_SHORTCUTS.map((item, i) => (
              <Link
                key={item.to}
                to={item.to}
                className={`group flex items-center justify-between gap-4 py-4 transition-colors hover:bg-paper/80 sm:px-5 ${
                  i === 0 ? "sm:pl-1" : ""
                } ${i === HERO_SHORTCUTS.length - 1 ? "sm:pr-1" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 font-mono text-xs font-semibold text-accent">{item.number}</span>
                  <div>
                    <span className="block font-display text-base font-semibold text-ink group-hover:text-accent">
                      {item.title}
                    </span>
                    <span className="block text-xs text-muted">{item.text}</span>
                  </div>
                </div>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-rule bg-paper text-ink transition group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                  <ExternalIcon size={15} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
