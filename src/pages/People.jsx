import { useMemo, useState } from "react"
import ScholarCard from "../components/cards/ScholarCard"
import ScholarModal from "../components/modals/ScholarModal"
import Grid from "../components/ui/Grid"
import PageHero from "../components/ui/PageHero"
import Section from "../components/ui/Section"
import { EXTERNAL_LINKS } from "../config/site"
import peopleData from "../data/people.json"
import { filterScholars, sortByName } from "../utils"

const SORTED_SCHOLARS = sortByName(peopleData)

export default function People() {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(null)

  const scholars = useMemo(() => filterScholars(SORTED_SCHOLARS, query), [query])

  return (
    <>
      <PageHero
        eyebrow="04 / People"
        title="Our Research"
        accent="Scholars"
        subtitle="A repository of our MS by Research and PhD scholars at IIIT-Bangalore"
      >
        <p className="mt-3 text-sm text-muted sm:text-base">
          Explore the comprehensive institute directories on the{" "}
          <a
            className="font-semibold text-accent underline underline-offset-4 hover:text-ink"
            href={EXTERNAL_LINKS.iiitbMsr}
            target="_blank"
            rel="noreferrer"
          >
            IIIT-B MSR
          </a>{" "}
          and{" "}
          <a
            className="font-semibold text-accent underline underline-offset-4 hover:text-ink"
            href={EXTERNAL_LINKS.iiitbPhd}
            target="_blank"
            rel="noreferrer"
          >
            IIIT-B PhD
          </a>{" "}
          pages.
        </p>
      </PageHero>

      <Section surface="solid" spacing="md">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink sm:text-3xl">
              Scholars <span className="text-accent">Directory</span>
            </h2>
            <p className="mt-1 text-sm text-muted">{scholars.length} scholars shown</p>
          </div>
          <label className="block w-full sm:max-w-xs">
            <span className="sr-only">Search scholars</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or research area"
              className="form-control"
            />
          </label>
        </div>

        {scholars.length === 0 ? (
          <p className="rounded-2xl border border-rule bg-panel p-10 text-center text-muted">
            No scholars match that search.
          </p>
        ) : (
          <Grid cols={4} gap="md">
            {scholars.map((person) => (
              <ScholarCard key={person.name} person={person} onReadMore={setSelected} />
            ))}
          </Grid>
        )}
      </Section>

      <ScholarModal scholar={selected} onClose={() => setSelected(null)} />
    </>
  )
}
