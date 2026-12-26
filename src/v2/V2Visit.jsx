import { EXTERNAL_LINKS } from "../config/site"
import { faqs } from "../data/faq"

/** Practical information: travel, contact and common questions. */
export default function V2Visit() {
  return (
    <section id="v2-visit" className="v2-wrap v2-section">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <h2 className="v2-title">Plan your visit</h2>
          <address className="mt-6 text-lg leading-relaxed text-slate-700 not-italic">
            IIIT-Bangalore, 26/C, Electronics City
            <br />
            Hosur Road, Bengaluru 560100
          </address>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={EXTERNAL_LINKS.map} target="_blank" rel="noreferrer" className="v2-button">
              Get directions
            </a>
            <a href={`mailto:${EXTERNAL_LINKS.contactEmail}`} className="v2-button v2-button-line">
              Email the organisers
            </a>
          </div>
        </div>
        <div className="border-t-2 border-slate-950">
          {faqs.map((f) => (
            <details key={f.question} className="faq-details border-b border-slate-300">
              <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-4 py-3 font-display text-xl font-semibold tracking-[-0.01em]">
                {f.question}
                <svg viewBox="0 0 20 20" className="faq-chevron size-5 shrink-0 transition-transform" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m4 7 6 6 6-6" />
                </svg>
              </summary>
              <p className="max-w-2xl pb-5 text-lg leading-relaxed text-slate-700">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
