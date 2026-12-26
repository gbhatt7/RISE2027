import { useState } from "react"
import { workshops } from "../../data/workshops"
import WorkshopCard from "../cards/WorkshopCard"
import Grid from "../ui/Grid"
import Section from "../ui/Section"

const TRACK_FILTERS = ["All tracks", "Talk", "Discussion", "Workshop"]

export default function WorkshopsSection() {
  const [filter, setFilter] = useState("All tracks")

  const visibleWorkshops = workshops.filter((item) => {
    if (filter === "All tracks") return true
    return item.type.toLowerCase().includes(filter.toLowerCase())
  })

  return (
    <Section
      id="workshops"
      eyebrow="04 / Workshops"
      title="Workshops &"
      accent="Sessions"
      subtitle="Explore diverse research tracks and interactive demonstrations across departments"
      surface="panel"
    >
      <div role="group" aria-label="Filter workshop tracks" className="mb-6 flex flex-wrap gap-2">
        {TRACK_FILTERS.map((option) => {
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
                  : "border-rule bg-paper text-muted hover:border-accent hover:text-accent"
              }`}
            >
              {option}
            </button>
          )
        })}
      </div>

      <Grid cols={3} gap="md" aria-live="polite">
        {visibleWorkshops.map((workshop) => (
          <WorkshopCard key={workshop.title} workshop={workshop} />
        ))}
      </Grid>
    </Section>
  )
}
