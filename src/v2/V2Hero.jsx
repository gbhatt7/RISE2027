import { useCallback, useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { EVENT_DATE, EVENT_DATE_LABEL, EVENT_VENUE_LABEL, EXTERNAL_LINKS } from "../config/site"
import { cn, getCountdownParts } from "../utils"
import { CalendarIcon, PinIcon } from "../components/ui/Icons"
import { scholarByName } from "./scholars"
import { CALL_LABEL, STOPS } from "./theme"

const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
const isWide = () => window.innerWidth >= 768

/** Where the line rests: both sides, or mostly one of them. */
const BOTH = 50
const REST = { ally: 90, adversary: 10 }
const sideAt = (x) => (x < 25 ? "adversary" : "ally")

/** Lean of the line in CSS pixels, half the distance between its top and bottom ends. Matches v2.css. */
const slantNow = () => (isWide() ? 72 : 30)

/** While a stop is open the line cuts through it; after a call it moves to show the other side. */
function lineForStop(call, hero) {
  if (call === "ally") return -12
  if (call === "adversary") return 112
  const wide = isWide()
  const y = wide ? 0.62 : Math.min(0.5, (window.innerHeight * 0.3) / hero.height)
  return (wide ? 31 : 50) - ((slantNow() * (1 - 2 * y)) / hero.width) * 100
}

/** Everything written on the floor. Drawn once per side; only the live copy is reachable by keyboard. */
function Lettering({ live, hidden, x, done, days, flat, onKey, onWalk, onOpenInternships }) {
  const tabIndex = live ? undefined : -1
  const key = (value, label) => (
    <button
      type="button"
      tabIndex={tabIndex}
      aria-pressed={value === "ally" ? x > 75 : x < 25}
      title={`Show the ${value} side`}
      onClick={() => onKey(value)}
      className={`v2-key v2-key-${value} pointer-events-auto`}
    >
      {label}
    </button>
  )

  return (
    <div aria-hidden={live ? undefined : true} inert={hidden}>
      <div className="v2-headline pointer-events-none relative mx-auto flex flex-col items-center px-4 pt-24 text-center text-slate-950 md:absolute md:inset-0 md:justify-center md:pt-0 md:pb-4">
        <p className="font-display text-lg font-medium text-slate-700 sm:text-xl">RISE 2027, the research scholars&apos; open house</p>
        <h1 className="mt-2 font-display text-[clamp(3.1rem,min(5.8vw,10svh),5.6rem)] leading-[1.06] tracking-[-0.045em]">
          <span className="block font-light">Is AI your</span>{" "}
          <span className="mt-[0.06em] block font-bold">{key("ally", "ally")} or</span>{" "}
          <span className="mt-[0.08em] block font-bold">{key("adversary", "adversary?")}</span>
        </h1>
        <div className="pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link to="/register" tabIndex={tabIndex} className="v2-button">
            Register
          </Link>
          <button type="button" tabIndex={tabIndex} onClick={onWalk} className="v2-button v2-button-line bg-[var(--v2-page)]">
            {done === 0 ? "Explore the question" : done < STOPS.length ? `Continue, ${done} of ${STOPS.length} answered` : "See your answers"}
          </button>
        </div>
        <div className="pointer-events-auto mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-base font-medium text-slate-700">
          <a href={EXTERNAL_LINKS.calendar} target="_blank" rel="noreferrer" tabIndex={tabIndex} className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
            <CalendarIcon size={16} />
            <time dateTime="2027-03-14">{EVENT_DATE_LABEL}</time>
            {days !== "0" ? <span>({days} days to go)</span> : null}
          </a>
          <a href={EXTERNAL_LINKS.map} target="_blank" rel="noreferrer" tabIndex={tabIndex} className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
            <PinIcon size={16} /> {EVENT_VENUE_LABEL}
          </a>
        </div>
      </div>
      <div className="v2-headline pointer-events-none absolute inset-x-8 bottom-9 hidden items-end justify-between xl:flex">
        <p className="max-w-[230px] text-[15px] leading-snug text-slate-600">
          {flat ? "Choose a topic to compare both sides." : "Drag the line to change sides. Select a scene to look closer."}
        </p>
        <button
          type="button"
          tabIndex={tabIndex}
          onClick={onOpenInternships}
          className="pointer-events-auto min-h-11 cursor-pointer text-[15px] font-semibold text-slate-950 underline underline-offset-4"
        >
          28+ internships and MS-PhD
        </button>
      </div>
    </div>
  )
}

function StopCard({ stop, call, done, onCall, onNext, onClose, onMeet }) {
  const headingRef = useRef(null)
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), [stop.id])

  const against = call === "ally" ? ["adversary"] : call === "adversary" ? ["ally"] : ["ally", "adversary"]
  const people = stop.scholars.map(scholarByName).filter(Boolean)

  return (
    <div
      role="dialog"
      aria-label={stop.name}
      className="v2-day v2-card pointer-events-auto absolute inset-x-3 top-[42svh] z-20 rounded-lg bg-white p-5 text-slate-950 sm:p-8 md:inset-x-auto md:top-1/2 md:right-[5vw] md:w-[min(46vw,540px)] md:-translate-y-1/2 lg:right-[7vw]"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-[15px] font-medium text-slate-600">
          {stop.name}, {STOPS.indexOf(stop) + 1} of {STOPS.length}
        </p>
        <button type="button" onClick={onClose} aria-label="Close and return to the overview" className="-mr-2 grid size-11 cursor-pointer place-items-center rounded-full text-slate-700 hover:bg-slate-100">
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="m4 4 12 12M16 4 4 16" />
          </svg>
        </button>
      </div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-2 text-balance font-display text-2xl leading-[1.15] font-bold tracking-[-0.025em] outline-none sm:text-[36px]"
      >
        {stop.situation}
      </h2>

      {call ? (
        <>
          <div className="mt-5 grid gap-2" aria-live="polite">
            {against.map((value) => (
              <div key={value} className={`v2-side-${value} rounded p-4 sm:p-5`}>
                <p className="text-[15px] opacity-80">{call === "depends" ? `As an ${value}` : `You said ${call}. The case for ${value}:`}</p>
                <p className={`mt-1 leading-snug font-medium ${against.length > 1 ? "text-base" : "text-lg sm:text-xl"}`}>{stop[value]}</p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-[15px] text-slate-600">Scholars working near this question</p>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            {people.map((person) => (
              <button
                key={person.name}
                type="button"
                aria-haspopup="dialog"
                onClick={() => onMeet(person.name, people)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-base font-medium underline-offset-4 hover:underline"
              >
                <img src={person.portrait} alt="" className="size-9 rounded-full object-cover" />
                {person.name}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[15px] text-slate-600">
            Related lab:{" "}
            <Link to="/labs" className="font-medium text-slate-950 underline underline-offset-4">
              {stop.lab}
            </Link>
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={onNext} className="v2-button">
              {done < STOPS.length ? "Next question" : "See your answers"}
            </button>
            <button type="button" onClick={() => onCall(null)} className="v2-button v2-button-line">
              Change answer
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {["ally", "adversary"].map((value) => (
              <button key={value} type="button" onClick={() => onCall(value)} className={`v2-key v2-key-${value} v2-key-big`}>
                {CALL_LABEL[value]}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={() => onCall("depends")} className="v2-button v2-button-line">
              It depends
            </button>
            <p className="text-[15px] text-slate-600">Drag the line to compare both sides.</p>
          </div>
        </>
      )}
    </div>
  )
}

export default function V2Hero({ side, onSideChange, calls, setCall, open, onOpen, onMeet, onFinish, onOpenInternships }) {
  const heroRef = useRef(null)
  const hostRef = useRef(null)
  const worldRef = useRef(null)
  const labelsRef = useRef({})
  const openRef = useRef(onOpen)
  const glideRef = useRef(0)
  const xRef = useRef(BOTH)
  const restRef = useRef(BOTH)
  const [x, setX] = useState(BOTH)
  const [hovered, setHovered] = useState(null)
  const [status, setStatus] = useState("loading")

  const stop = STOPS.find((s) => s.id === open)
  const done = STOPS.filter((s) => calls[s.id]).length
  const days = getCountdownParts(EVENT_DATE).days
  const call = stop ? calls[stop.id] : null

  // The line ------------------------------------------------------------------
  const place = useCallback((value) => {
    xRef.current = value
    setX(value)
    worldRef.current?.setLine(value, slantNow())
  }, [])

  const glideTo = useCallback(
    (target) => {
      cancelAnimationFrame(glideRef.current)
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        place(target)
        return
      }
      const from = xRef.current
      const start = performance.now()
      const step = (now) => {
        const t = clamp((now - start) / 900, 0, 1)
        place(from + (target - from) * (1 - (1 - t) ** 4))
        if (t < 1) glideRef.current = requestAnimationFrame(step)
      }
      glideRef.current = requestAnimationFrame(step)
    },
    [place],
  )
  useEffect(() => () => cancelAnimationFrame(glideRef.current), [])

  const settle = useCallback(
    (target) => {
      restRef.current = target
      onSideChange(sideAt(target))
      glideTo(target)
    },
    [glideTo, onSideChange],
  )
  /** Press a word to fill the floor with that side; press it again to see both. */
  const pressKey = (value) => settle(restRef.current === REST[value] ? BOTH : REST[value])

  // The header switch
  useEffect(() => {
    if (sideAt(restRef.current) === side) return
    restRef.current = REST[side]
    if (!openRef.current.stop) glideTo(REST[side])
  }, [side, glideTo])

  const startDrag = (event) => {
    if (event.button !== 0) return
    event.preventDefault()
    cancelAnimationFrame(glideRef.current)
    event.currentTarget.setPointerCapture(event.pointerId)
    const rect = heroRef.current.getBoundingClientRect()
    const offset = event.clientX - (xRef.current / 100) * rect.width
    const handle = event.currentTarget
    const move = (e) => place(clamp(((e.clientX - offset) / rect.width) * 100, 3, 97))
    const end = () => {
      handle.removeEventListener("pointermove", move)
      handle.removeEventListener("pointerup", end)
      handle.removeEventListener("pointercancel", end)
      if (openRef.current.stop) return
      restRef.current = xRef.current
      onSideChange(sideAt(xRef.current))
    }
    handle.addEventListener("pointermove", move)
    handle.addEventListener("pointerup", end)
    handle.addEventListener("pointercancel", end)
  }

  const onHandleKey = (event) => {
    const step = event.shiftKey ? 15 : 5
    const next = { ArrowLeft: x - step, ArrowDown: x - step, ArrowRight: x + step, ArrowUp: x + step, Home: 3, End: 97 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    cancelAnimationFrame(glideRef.current)
    place(clamp(next, 3, 97))
    if (stop) return
    restRef.current = xRef.current
    onSideChange(sideAt(xRef.current))
  }

  // The world -----------------------------------------------------------------
  useEffect(() => {
    openRef.current = { pick: onOpen, stop: open }
  }, [onOpen, open])

  // three.js is only downloaded when this page opens.
  useEffect(() => {
    let cancelled = false
    import("./world/createWorld")
      .then(({ createWorld }) => {
        if (cancelled) return
        worldRef.current = createWorld(hostRef.current, {
          labels: labelsRef.current,
          onPick: (id) => openRef.current.pick(id),
          onHover: setHovered,
          reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        })
        worldRef.current.setLine(xRef.current, slantNow())
        setStatus("ready")
      })
      .catch(() => {
        // No WebGL: the stops stay usable as a plain list of buttons.
        if (!cancelled) setStatus("flat")
      })
    const onResize = () => worldRef.current?.setLine(xRef.current, slantNow())
    window.addEventListener("resize", onResize)
    return () => {
      cancelled = true
      window.removeEventListener("resize", onResize)
      worldRef.current?.dispose()
      worldRef.current = null
    }
  }, [])

  useEffect(() => {
    if (status === "ready") worldRef.current?.setCalls(calls)
  }, [calls, status])

  useEffect(() => {
    if (status === "ready") worldRef.current?.focus(open)
  }, [open, status])

  // Visiting a stop cuts it in two; calling it shows the side you argued against.
  useEffect(() => {
    glideTo(open ? lineForStop(call, heroRef.current.getBoundingClientRect()) : restRef.current)
  }, [open, call, glideTo])

  useEffect(() => {
    if (!open) return undefined
    // An open profile handles Escape first
    const onKey = (e) => e.key === "Escape" && !document.querySelector("dialog[open]") && onOpen(null)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onOpen])

  const goNext = () => {
    const from = STOPS.findIndex((s) => s.id === open)
    const next = [...STOPS.slice(from + 1), ...STOPS.slice(0, from + 1)].find((s) => !calls[s.id])
    if (next) onOpen(next.id)
    else onFinish()
  }
  const firstOpenStop = STOPS.find((s) => !calls[s.id]) || STOPS[0]
  const lettering = {
    hidden: Boolean(stop),
    x,
    done,
    days,
    flat: status === "flat",
    onKey: pressKey,
    onOpenInternships,
    onWalk: () => (done === STOPS.length ? onFinish() : onOpen(firstOpenStop.id)),
  }
  const lightShare = clamp(Math.round(x), 0, 100)

  return (
    <section
      ref={heroRef}
      id="v2-hero"
      style={{ "--x": x }}
      className={cn("v2-hero v2-day relative isolate w-full overflow-hidden", stop && "is-open", status === "flat" && "is-flat")}
    >
      <div aria-hidden="true" className="v2-split absolute inset-0 -z-20 bg-[#1b1233]" />
      <div ref={hostRef} aria-hidden="true" className={cn("v2-world absolute inset-0 -z-10", status === "ready" ? "opacity-100" : "opacity-0")} />

      <div className="pointer-events-none absolute inset-0 z-[5]">
        <Lettering {...lettering} live={side === "ally"} />
      </div>
      <div className="v2-split v2-night pointer-events-none absolute inset-0 z-[5]">
        <Lettering {...lettering} live={side !== "ally"} />
      </div>

      <div className="v2-pins absolute inset-0 z-[6]" inert={Boolean(stop)}>
        {STOPS.map((s) => (
          <button
            key={s.id}
            type="button"
            ref={(el) => {
              labelsRef.current[s.id] = el
            }}
            onClick={() => onOpen(s.id)}
            onFocus={() => worldRef.current?.hover(s.id)}
            onBlur={() => worldRef.current?.hover(null)}
            onPointerEnter={() => worldRef.current?.hover(s.id)}
            data-hot={hovered === s.id || undefined}
            data-call={calls[s.id]}
            className="v2-pin"
          >
            <span>{s.name}</span>
            {calls[s.id] ? <span className="sr-only">, your call: {CALL_LABEL[calls[s.id]]}</span> : null}
          </button>
        ))}
      </div>

      <div aria-hidden="true" className="v2-line pointer-events-none absolute inset-0 z-[7]" />
      <div
        role="slider"
        tabIndex={0}
        aria-label="Line between ally and adversary"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={lightShare}
        aria-valuetext={`${lightShare}% ally, ${100 - lightShare}% adversary`}
        onPointerDown={startDrag}
        onKeyDown={onHandleKey}
        className="v2-grip z-[8]"
      >
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <path d="M28 2a26 26 0 0 0-4.500 51.600L32.500 2.400A26 26 0 0 0 28 2Z" fill="#ffc021" />
          <path d="M32.500 2.400a26 26 0 0 1-9 51.200Z" fill="#8a1c4f" />
          <path d="m18 21-7 7 7 7" fill="none" stroke="#241c30" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m38 21 7 7-7 7" fill="none" stroke="#ffffff" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {stop ? (
        <StopCard
          stop={stop}
          call={call}
          done={done}
          onCall={(value) => setCall(stop.id, value)}
          onNext={goNext}
          onClose={() => onOpen(null)}
          onMeet={onMeet}
        />
      ) : null}
    </section>
  )
}
