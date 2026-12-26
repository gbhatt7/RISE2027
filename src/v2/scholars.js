import people from "../data/people.json"
import { assetUrl, sortByName } from "../utils"

/** Small square portraits; anyone without one falls back to the photo from people.json. */
const thumbs = import.meta.glob("./assets/scholars/*.webp", { eager: true, import: "default" })
const slug = (name) => name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "")

export const SCHOLARS = sortByName(people).map((person) => ({
  ...person,
  slug: slug(person.name),
  portrait: thumbs[`./assets/scholars/${slug(person.name)}.webp`] || assetUrl(person.photo),
}))

export const scholarByName = (name) => SCHOLARS.find((s) => s.name === name)

const guides = (s) => [s.supervisor, s.coSupervisor, s.administrator].filter(Boolean)
const newestFirst = (a, b) => b - a

export const PROGRAMMES = ["PhD", "MS by Research", "Integrated PhD"]
export const YEARS = [...new Set(SCHOLARS.map((s) => s.year).filter(Boolean))].sort(newestFirst)
export const SUPERVISORS = [...new Set(SCHOLARS.flatMap(guides))].sort((a, b) => a.localeCompare(b))

/** "PhD, 2024", or the plain role for the few who are not on the institute's current lists. */
export const programmeLine = (s) => (s.programme ? `${s.programme}, ${s.year}` : s.role)

/** Every filter is optional. Each word of the query has to appear somewhere in the record. */
export function findScholars({ query = "", programme, year, supervisor, topic }) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return SCHOLARS.filter((s) => {
    if (programme && s.programme !== programme) return false
    if (year && String(s.year) !== String(year)) return false
    if (supervisor && !guides(s).includes(supervisor)) return false
    if (topic && !topic.match.test(s.about || "")) return false
    if (!words.length) return true
    const text = [s.name, s.programme, s.role, s.about, s.links?.email, ...guides(s)].join(" ").toLowerCase()
    return words.every((w) => text.includes(w))
  })
}
