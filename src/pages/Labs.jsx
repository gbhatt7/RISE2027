import { useMemo, useState } from "react"
import LabCard from "../components/cards/LabCard"
import Grid from "../components/ui/Grid"
import PageHero from "../components/ui/PageHero"
import Section from "../components/ui/Section"
import labs from "../data/labs.json"

export default function Labs() {
  const [query, setQuery] = useState("")

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return labs
    return labs.filter((lab) =>
      [lab.name, lab.description, ...lab.tags, ...lab.faculty.map((f) => f.name)].join(" ").toLowerCase().includes(needle),
    )
  }, [query])

  return (
    <>
      <PageHero
        title="Research labs"
        scene="robot"
        subtitle="IIIT-Bangalore labs and centres working across AI, systems, hardware and society."
      />

      <Section surface="solid" spacing="md">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-muted" aria-live="polite">
            {shown.length} of {labs.length} labs
          </p>
          <label className="block w-full sm:max-w-sm">
            <span className="mb-1.5 block text-[15px] text-muted">Search by topic, lab or faculty</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try “radar” or “speech”"
              className="form-control"
            />
          </label>
        </div>
        {shown.length ? (
          <Grid cols={2} gap="lg">
            {shown.map((lab) => (
              <LabCard key={lab.name} lab={lab} />
            ))}
          </Grid>
        ) : (
          <p className="rounded-lg bg-[#f4f0f9] p-10 text-center text-muted">No labs match that search. Try a broader term.</p>
        )}
      </Section>
    </>
  )
}
