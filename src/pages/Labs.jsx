import LabCard from "../components/cards/LabCard"
import Grid from "../components/ui/Grid"
import PageHero from "../components/ui/PageHero"
import Section from "../components/ui/Section"
import labs from "../data/labs.json"

export default function Labs() {
  return (
    <>
      <PageHero
        eyebrow="03 / Research Showcase"
        title="Our Research"
        accent="Labs"
        subtitle="Explore IIIT-Bangalore's centres of excellence driving innovation across AI, systems, hardware, and society"
      />

      <Section surface="solid" spacing="md">
        <Grid cols={2} gap="lg">
          {labs.map((lab) => (
            <LabCard key={lab.name} lab={lab} />
          ))}
        </Grid>
      </Section>
    </>
  )
}
