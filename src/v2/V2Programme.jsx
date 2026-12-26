import { useState } from "react"
import { EVENT_DATE_LONG, EXTERNAL_LINKS } from "../config/site"
import { schedule } from "../data/schedule"
import { workshops } from "../data/workshops"
import { WORKSHOP_QUESTIONS } from "./theme"

const STORE_KEY = "rise-v2-workshop"
const WORKSHOP_ROW = schedule.findIndex((s) => /workshop/i.test(s.title))

/** Full agenda. The workshop row opens so visitors can choose one of the parallel sessions. */
export default function V2Programme() {
  const [open, setOpen] = useState(true)
  const [pick, setPick] = useState(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY)
      return workshops.some((w) => w.title === saved) ? saved : null
    } catch {
      return null
    }
  })

  const choose = (title) => {
    const next = pick === title ? null : title
    setPick(next)
    try {
      if (next) localStorage.setItem(STORE_KEY, next)
      else localStorage.removeItem(STORE_KEY)
    } catch {
      // Private mode: the pick lasts for this visit.
    }
  }

  return (
    <section id="v2-programme" className="v2-wrap v2-section">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="v2-title">Programme</h2>
          <p className="mt-3 text-xl text-slate-700">{EVENT_DATE_LONG}</p>
        </div>
        <a href={EXTERNAL_LINKS.calendar} target="_blank" rel="noreferrer" className="v2-button v2-button-line">
          Add to calendar
        </a>
      </div>

      <ol className="mt-10 border-b border-slate-300">
        {schedule.map((item, i) => {
          const isWorkshops = i === WORKSHOP_ROW
          return (
            <li key={item.title} className="border-t border-slate-300 py-5 sm:py-6">
              <div className="grid gap-x-8 gap-y-1.5 md:grid-cols-[200px_minmax(0,1fr)_minmax(0,260px)] md:items-baseline">
                <p className="text-[17px] text-slate-600 tabular-nums">{item.time.replace(/ - /, " to ")}</p>
                <div>
                  <h3 className="font-display text-2xl leading-tight font-semibold tracking-[-0.02em]">{item.title}</h3>
                  <p className="mt-1.5 max-w-2xl text-slate-700">{item.description}</p>
                </div>
                <p className="text-slate-600">{item.location}</p>
              </div>

              {isWorkshops ? (
                <div className="mt-4 md:ml-[232px]">
                  <button type="button" aria-expanded={open} aria-controls="v2-workshops" onClick={() => setOpen((v) => !v)} className="min-h-11 cursor-pointer font-medium underline underline-offset-4">
                    {open ? "Hide sessions" : pick ? `Your session: ${pick}` : `Choose from ${workshops.length} sessions`}
                  </button>
                  <div id="v2-workshops" hidden={!open} className="mt-3">
                    <p className="text-slate-700">These run in parallel. Select the one you plan to attend.</p>
                    <div role="radiogroup" aria-label="Workshop sessions" className="mt-4 grid gap-3 lg:grid-cols-2">
                      {workshops.map((w, n) => (
                        <button key={w.title} type="button" role="radio" aria-checked={pick === w.title} onClick={() => choose(w.title)} className="v2-option">
                          <span className="flex items-start justify-between gap-4">
                            <span className="font-display text-lg leading-snug font-semibold">{w.title}</span>
                            <span aria-hidden="true" className="v2-radio" />
                          </span>
                          <span className="mt-2 text-[15px] leading-relaxed text-slate-700">{w.description}</span>
                          <span className="mt-3 text-[15px] leading-relaxed">
                            <span className="text-slate-600">A question to bring:</span> {WORKSHOP_QUESTIONS[n]}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
