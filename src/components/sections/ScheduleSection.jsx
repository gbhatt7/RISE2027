import { useState } from "react"
import { EVENT_DATE_LONG } from "../../config/site"
import { schedule } from "../../data/schedule"
import Box from "../ui/Box"
import { PinIcon } from "../ui/Icons"
import Section from "../ui/Section"

const FILTER_OPTIONS = ["All sessions", "Morning", "Afternoon"]

function isAfternoon(time) {
  return time.includes("PM") && !time.startsWith("11:")
}

export default function ScheduleSection() {
  const [filter, setFilter] = useState("All sessions")

  const visibleItems = schedule.filter((item) => {
    if (filter === "All sessions") return true
    if (filter === "Afternoon") return isAfternoon(item.time)
    return !isAfternoon(item.time)
  })

  return (
    <Section
      id="schedule"
      eyebrow="03 / Programme"
      title="Event"
      accent="Schedule"
      subtitle={`${EVENT_DATE_LONG} — From the morning keynote to afternoon poster conversations`}
    >
      <div role="group" aria-label="Filter schedule by time of day" className="mb-6 flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((option) => {
          const active = filter === option
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(option)}
              className={`min-h-10 cursor-pointer rounded-lg border px-4 text-sm font-semibold transition ${
                active
                  ? "border-accent bg-accent text-white"
                  : "border-rule bg-panel text-muted hover:border-accent hover:text-accent"
              }`}
            >
              {option}
            </button>
          )
        })}
      </div>

      <Box variant="glass" radius="2xl" padding="none" className="divide-y divide-rule overflow-hidden" aria-live="polite">
        {visibleItems.map((item) => (
          <article
            key={item.title}
            className="grid gap-2 p-5 transition-colors hover:bg-[#f9f6fc] sm:grid-cols-[205px_1fr_auto] sm:items-center sm:gap-6 sm:px-7"
          >
            <span className="font-mono text-xs font-semibold tracking-wider text-accent sm:text-sm">
              {item.time}
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-ink">{item.title}</h3>
              <p className="mt-1 text-sm text-muted">{item.description}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted sm:justify-end sm:text-sm">
              <PinIcon size={14} className="text-accent shrink-0" />
              {item.location}
            </span>
          </article>
        ))}
      </Box>
    </Section>
  )
}
