import { useState } from "react"
import { schedule } from "../data/schedule"
import { workshops } from "../data/workshops"
import { faqs } from "../data/faq"
import { sponsors } from "../data/sponsors"
import { PinIcon } from "../components/ui/Icons"

export default function V2Programme() {
  const [period, setPeriod] = useState("All")

  const filteredSchedule = schedule.filter((item) => {
    if (period === "All") return true
    const afternoon = item.time.includes("PM") && !item.time.startsWith("11:")
    return period === "Afternoon" ? afternoon : !afternoon
  })

  return (
    <section id="v2-programme" className="mx-auto w-full max-w-[1380px] space-y-8 px-4 pb-10 sm:px-8">
      {/* Schedule + Workshops Grid */}
      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div>
              <p className="font-mono text-sm font-semibold tracking-[0.14em] text-indigo-600 uppercase">
                14 March 2027
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold text-slate-950">Event Schedule</h2>
            </div>
            <div className="flex gap-1.5 rounded-full bg-slate-100 p-1">
              {["All", "Morning", "Afternoon"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPeriod(tab)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition ${
                    period === tab ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredSchedule.map((item) => (
              <div key={item.title} className="grid gap-2 py-4 sm:grid-cols-[185px_1fr] sm:items-start">
                <span className="font-mono text-sm font-semibold text-indigo-600">{item.time}</span>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-950">{item.title}</h3>
                  <p className="mt-0.5 text-sm text-slate-500">{item.description}</p>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                    <PinIcon size={13} /> {item.location}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="font-mono text-sm font-semibold tracking-[0.14em] text-rose-600 uppercase">
              Department Tracks
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-slate-950">Workshops &amp; Talks</h2>
            <div className="mt-5 grid gap-3">
              {workshops.map((w) => (
                <div key={w.title} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-600">{w.time}</span>
                    <span className="text-xl" aria-hidden="true">
                      {w.icon}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-950">{w.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">{w.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-display text-2xl font-bold text-slate-950">Quick FAQs</h2>
            <div className="mt-4 space-y-2.5">
              {faqs.map((f) => (
                <details key={f.question} className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5">
                  <summary className="cursor-pointer font-display text-base font-semibold text-slate-900">
                    {f.question}
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Partners Bar */}
      <div className="rounded-[28px] border border-slate-200 bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] tracking-[0.14em] text-indigo-300 uppercase">Our Partners</p>
            <p className="mt-1 font-display text-lg font-bold">Supported by Industry &amp; Research</p>
          </div>
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            {sponsors.map((s) => (
              <img key={s.name} src={s.logo} alt={s.name} className="h-8 w-auto object-contain sm:h-10" />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
