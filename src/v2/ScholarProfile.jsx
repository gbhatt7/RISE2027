import { useEffect, useRef } from "react"
import Modal from "../components/ui/Modal"
import { SocialIcon } from "../components/ui/Icons"
import { externalHref } from "../utils"
import Portrait from "./Portrait"
import { SCHOLARS, programmeLine, scholarByName } from "./scholars"
import { STOPS } from "./theme"

const LINK_LABEL = { resume: "CV", email: "Email", linkedin: "LinkedIn", website: "Website", institute: "IIIT-B page" }

/**
 * The one scholar profile on the site. It opens over whatever page the visitor is on, so choosing a
 * name never moves them somewhere else. `list` is what Previous and Next step through.
 */
export default function ScholarProfile({ name, list = SCHOLARS, onSelect, onClose, onOpenStop, onSupervisor }) {
  const person = scholarByName(name)
  const headingRef = useRef(null)
  const bodyRef = useRef(null)
  const index = list.findIndex((s) => s.name === name)
  const step = (by) => onSelect(list[(index + by + list.length) % list.length].name)
  const stops = STOPS.filter((s) => s.scholars.includes(name))

  useEffect(() => {
    if (!name) return
    bodyRef.current?.scrollTo(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }, [name])

  const onKeyDown = (event) => {
    if (list.length < 2 || index < 0) return
    if (event.key === "ArrowRight") step(1)
    if (event.key === "ArrowLeft") step(-1)
  }

  return (
    <Modal open={Boolean(person)} onClose={onClose} ariaLabel={person ? `Profile of ${person.name}` : undefined} className="v2-day max-w-[820px] overflow-hidden rounded-lg text-slate-950">
      {person ? (
        <div className="flex max-h-[85vh] flex-col bg-white" onKeyDown={onKeyDown}>
          <div ref={bodyRef} className="min-h-0 overflow-y-auto p-6 sm:p-9">
            <div className="flex items-start gap-5 sm:gap-7">
              <Portrait key={person.name} person={person} className="size-24 shrink-0 rounded-lg sm:size-36" />
              <div className="min-w-0 flex-1 pt-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 ref={headingRef} tabIndex={-1} className="font-display text-[26px] leading-tight font-bold tracking-[-0.03em] outline-none sm:text-4xl">
                    {person.name}
                  </h2>
                  <button type="button" onClick={onClose} aria-label="Close profile" className="-mt-2 -mr-3 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-slate-700 hover:bg-slate-100">
                    <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                      <path d="m4 4 12 12M16 4 4 16" />
                    </svg>
                  </button>
                </div>
                <p className="mt-1 text-slate-600">
                  {programmeLine(person)}, {person.department}
                </p>
                <div className="mt-2 hidden flex-wrap gap-x-5 sm:flex">
                  <Links person={person} />
                </div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 sm:hidden">
              <Links person={person} />
            </div>
            <Supervision person={person} onSupervisor={onSupervisor} />
            {person.about ? <p className="mt-6 max-w-[68ch] text-[17px] leading-relaxed whitespace-pre-line text-slate-700">{person.about}</p> : null}
            {stops.length ? (
              <div className="mt-7 border-t border-slate-300 pt-5">
                <p className="text-[15px] text-slate-600">Works near this year&apos;s question</p>
                {stops.map((s) => (
                  <button key={s.id} type="button" onClick={() => onOpenStop(s.id)} className="mt-1 block min-h-9 cursor-pointer text-left font-medium underline underline-offset-4">
                    {s.situation}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          {list.length > 1 && index >= 0 ? (
            <div className="flex items-center justify-between gap-3 border-t border-slate-300 px-4 py-2.5 sm:px-7">
              <button type="button" onClick={() => step(-1)} className="min-h-11 cursor-pointer rounded-full px-3 font-semibold hover:bg-slate-100">
                Previous
              </button>
              <p className="text-[15px] text-slate-600 tabular-nums">
                {index + 1} of {list.length}
              </p>
              <button type="button" onClick={() => step(1)} className="min-h-11 cursor-pointer rounded-full px-3 font-semibold hover:bg-slate-100">
                Next
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </Modal>
  )
}

/** Who guides the work. Choosing a name lists everyone that person supervises. */
function Supervision({ person, onSupervisor }) {
  const rows = [
    ["Supervisor", person.supervisor],
    ["Co-supervisor", person.coSupervisor],
    ["Faculty administrator", person.administrator],
  ].filter(([, name]) => name)
  if (!rows.length) return null
  return (
    <dl className="mt-6 grid gap-x-8 gap-y-4 rounded-lg bg-slate-100 p-5 sm:grid-cols-2">
      {rows.map(([label, name]) => (
        <div key={label}>
          <dt className="text-[15px] text-slate-600">{label}</dt>
          <dd>
            <button type="button" onClick={() => onSupervisor(name)} title={`See all scholars with Prof ${name}`} className="min-h-9 cursor-pointer text-left font-display text-lg font-semibold underline-offset-4 hover:underline">
              Prof {name}
            </button>
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Links({ person }) {
  return Object.entries({ ...person.links, institute: person.institutePage }).map(([type, url]) =>
    url ? (
      <a
        key={type}
        href={type === "email" ? `mailto:${url}` : externalHref(url)}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-2 font-medium underline-offset-4 hover:underline"
      >
        <SocialIcon type={type === "institute" ? "website" : type} /> {LINK_LABEL[type] || type}
      </a>
    ) : null,
  )
}
