import { Link } from "react-router-dom"
import { SplitScene } from "./scenes"
import { CALL_LABEL, STOPS } from "./theme"

function summarise(ally, adversary, done) {
  if (done < 3) return "Where do you stand?"
  if (ally === adversary) return "You are evenly divided"
  return ally > adversary ? "You lean towards ally" : "You lean towards adversary"
}

/** All eight questions, each scene split between its light and dark side. Works without the 3D view. */
export default function V2Cases({ calls, setCall, resetCalls, onOpen }) {
  const count = (value) => STOPS.filter((s) => calls[s.id] === value).length
  const ally = count("ally")
  const adversary = count("adversary")
  const done = STOPS.filter((s) => calls[s.id]).length
  const share = done ? 50 + ((ally - adversary) / STOPS.length) * 36 : 50

  return (
    <section id="v2-cases" className="bg-slate-100">
      <div className="v2-wrap v2-section">
        <h2 className="v2-title" aria-live="polite">
          {summarise(ally, adversary, done)}
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-700 sm:text-xl">
          {done < STOPS.length
            ? "Eight situations close to the research in our labs. Move across a scene to see both sides, then give your answer."
            : "Bring your answers on 14 March and test them against the people doing the research."}
        </p>

        <ul className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {STOPS.map((s) => (
            <li key={s.id} className="flex flex-col">
              <button type="button" onClick={() => onOpen(s.id)} aria-label={`${s.name}: ${s.situation} See both arguments`} className="group flex flex-1 cursor-pointer flex-col text-left">
                <SplitScene id={s.id} side={{ ally: "ally", adversary: "adversary" }[calls[s.id]] ?? null} className="w-full rounded-lg" />
                <span className="mt-3 text-[15px] text-slate-600">{s.name}</span>
                <span className="mt-0.5 mb-4 font-display text-xl leading-snug font-semibold tracking-[-0.015em] underline-offset-4 group-hover:underline">
                  {s.situation}
                </span>
              </button>
              <div role="group" aria-label={`Your answer: ${s.situation}`} className="v2-segment bg-white">
                {["ally", "depends", "adversary"].map((value) => (
                  <button key={value} type="button" data-value={value} aria-pressed={calls[s.id] === value} onClick={() => setCall(s.id, calls[s.id] === value ? null : value)}>
                    {CALL_LABEL[value]}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>

        <div className="v2-lean relative mt-14 h-28 overflow-hidden rounded-lg sm:h-32" style={{ "--s": share }}>
          <div className="v2-side-ally absolute inset-0 flex items-center gap-4 px-5 sm:px-8">
            <span className="font-display text-5xl font-bold tracking-[-0.04em] tabular-nums sm:text-6xl">{ally}</span>
            <span className="font-display text-xl font-semibold">Ally</span>
          </div>
          <div className="v2-lean-right v2-side-adversary absolute inset-0 flex items-center justify-end gap-4 px-5 sm:px-8">
            <span className="font-display text-xl font-semibold">Adversary</span>
            <span className="font-display text-5xl font-bold tracking-[-0.04em] tabular-nums sm:text-6xl">{adversary}</span>
          </div>
        </div>
        <div className="mt-6 flex min-h-12 flex-wrap items-center gap-x-6 gap-y-3">
          {done ? (
            <>
              <Link to="/register" className="v2-button">
                Register to attend
              </Link>
              <button type="button" onClick={resetCalls} className="min-h-12 cursor-pointer font-medium underline underline-offset-4">
                Clear answers
              </button>
            </>
          ) : null}
        </div>
      </div>
    </section>
  )
}
