import { faqs } from "../../data/faq"
import { ChevronDownIcon } from "../ui/Icons"
import Section from "../ui/Section"

export default function FaqSection() {
  return (
    <Section id="faq" eyebrow="06 / FAQ" title="Frequently Asked" accent="Questions" containerSize="md" surface="panel">
      <div className="space-y-3">
        {faqs.map((item) => (
          <details
            key={item.question}
            className="faq-details overflow-hidden rounded-2xl border border-rule bg-paper transition open:border-accent/50 open:bg-panel"
          >
            <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-semibold text-ink sm:px-6 sm:py-5">
              <span>{item.question}</span>
              <ChevronDownIcon className="faq-chevron h-5 w-5 shrink-0 text-muted transition" />
            </summary>
            <p className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6">{item.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}
