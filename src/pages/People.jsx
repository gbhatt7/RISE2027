import { useMemo, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import PageHero from "../components/ui/PageHero"
import { EXTERNAL_LINKS } from "../config/site"
import Portrait from "../v2/Portrait"
import ScholarProfile from "../v2/ScholarProfile"
import { PROGRAMMES, SCHOLARS, SUPERVISORS, YEARS, findScholars, programmeLine } from "../v2/scholars"
import { TOPICS } from "../v2/theme"

const LINK = "font-medium text-ink underline underline-offset-4 hover:text-accent"
const PAGE = 40

function Select({ label, value, onChange, all, options, className = "" }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="mb-2 block text-[15px] font-semibold">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="form-control text-ellipsis">
        <option value="">{all}</option>
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}

/**
 * The scholars directory: the single place that lists everyone. Filters and the open profile live in the
 * URL, so a link such as /people?supervisor=Madhav+Rao can be shared.
 */
export default function People() {
  const [params, setParams] = useSearchParams()
  const [limit, setLimit] = useState(PAGE)
  const navigate = useNavigate()

  const query = params.get("q") || ""
  const programme = params.get("programme") || ""
  const year = params.get("year") || ""
  const supervisor = params.get("supervisor") || ""
  const topicId = params.get("topic") || ""
  const filtered = Boolean(query || programme || year || supervisor || topicId)

  // Everything except the programme, so its tabs can show how many each one holds
  const matching = useMemo(
    () => findScholars({ query, year, supervisor, topic: TOPICS.find((t) => t.id === topicId) }),
    [query, year, supervisor, topicId],
  )
  const shown = useMemo(() => (programme ? matching.filter((s) => s.programme === programme) : matching), [matching, programme])

  const update = (changes) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [name, value] of Object.entries(changes)) {
          if (value) next.set(name, value)
          else next.delete(name)
        }
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  const filter = (name) => (value) => {
    setLimit(PAGE)
    update({ [name]: value })
  }
  const clear = () => {
    setLimit(PAGE)
    setParams({}, { replace: true, preventScrollReset: true })
  }

  const open = SCHOLARS.find((s) => s.slug === params.get("scholar"))

  return (
    <>
      <PageHero title="Research scholars" scene="review" subtitle="PhD and MS by Research scholars at IIIT-Bangalore, the faculty who supervise them, and what they are working on.">
        <p className="mt-3 text-muted">
          Programmes and supervisors are from the institute&apos;s{" "}
          <a className={LINK} href={EXTERNAL_LINKS.iiitbPhd} target="_blank" rel="noreferrer">
            PhD
          </a>
          ,{" "}
          <a className={LINK} href={EXTERNAL_LINKS.iiitbMsr} target="_blank" rel="noreferrer">
            MS by Research
          </a>{" "}
          and{" "}
          <a className={LINK} href={EXTERNAL_LINKS.iiitbIntegratedPhd} target="_blank" rel="noreferrer">
            Integrated PhD
          </a>{" "}
          lists.
        </p>
      </PageHero>

      <section className="v2-wrap py-14 sm:py-20">
        <search className="grid items-end gap-x-4 grid-cols-2 gap-y-5 lg:grid-cols-[1.5fr_1.2fr_1.2fr_0.7fr]">
          <label className="col-span-2 block min-w-0 lg:col-span-1">
            <span className="mb-2 block text-[15px] font-semibold">Search</span>
            <input type="search" value={query} onChange={(e) => filter("q")(e.target.value)} placeholder="Name, supervisor or research area" className="form-control" />
          </label>
          <Select className="col-span-2 lg:col-span-1" label="Supervisor" value={supervisor} onChange={filter("supervisor")} all="Any supervisor" options={SUPERVISORS.map((s) => [s, `Prof ${s}`])} />
          <Select label="Research topic" value={topicId} onChange={filter("topic")} all="Any topic" options={TOPICS.map((t) => [t.id, t.label])} />
          <Select label="Year" value={year} onChange={filter("year")} all="Any year" options={YEARS.map((y) => [String(y), y])} />
        </search>
        {topicId ? <p className="mt-3 text-[15px] text-muted">Topics cover the scholars who have written a research summary.</p> : null}

        <div role="group" aria-label="Filter by programme" className="v2-tabs mt-7">
          <button type="button" aria-pressed={!programme} onClick={() => filter("programme")("")}>
            All {matching.length}
          </button>
          {PROGRAMMES.map((p) => (
            <button key={p} type="button" aria-pressed={programme === p} onClick={() => filter("programme")(p)}>
              {p} {matching.filter((s) => s.programme === p).length}
            </button>
          ))}
        </div>

        <p className="mt-6 flex flex-wrap items-center gap-x-4 text-muted">
          <span aria-live="polite">
            {shown.length} {shown.length === 1 ? "scholar" : "scholars"}
          </span>
          {filtered ? (
            <button type="button" onClick={clear} className={`${LINK} min-h-9 cursor-pointer`}>
              Clear filters
            </button>
          ) : null}
        </p>

        {shown.length ? (
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
            {shown.slice(0, limit).map((s) => (
              <li key={s.name}>
                <button type="button" aria-haspopup="dialog" onClick={() => update({ scholar: s.slug })} className="v2-face">
                  <Portrait person={s} />
                  <span className="v2-face-name">{s.name}</span>
                  <span className="v2-face-note">{programmeLine(s)}</span>
                  {s.supervisor || s.coSupervisor ? (
                    <span className="v2-face-note">
                      {s.supervisor ? "Supervisor" : "Co-supervisor"}: Prof {s.supervisor || s.coSupervisor}
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-lg">No scholars match these filters. Try a shorter search, or clear the filters.</p>
        )}

        {shown.length > limit ? (
          <div className="mt-12 text-center">
            <button type="button" onClick={() => setLimit((n) => n + PAGE)} className="v2-button v2-button-line">
              Show {Math.min(PAGE, shown.length - limit)} more
            </button>
          </div>
        ) : null}
      </section>

      <ScholarProfile
        name={open?.name}
        list={shown.includes(open) ? shown : SCHOLARS}
        onSelect={(name) => update({ scholar: SCHOLARS.find((s) => s.name === name).slug })}
        onClose={() => update({ scholar: "" })}
        onOpenStop={(id) => navigate(`/?question=${id}`)}
        onSupervisor={(name) => {
          setLimit(PAGE)
          setParams({ supervisor: name }, { replace: true, preventScrollReset: true })
        }}
      />
    </>
  )
}
