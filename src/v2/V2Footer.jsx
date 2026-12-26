import { Link } from "react-router-dom"
import { EVENT_DATE_LONG, EXTERNAL_LINKS } from "../config/site"
import { sponsors } from "../data/sponsors"
import { RiseMark } from "../components/ui/Icons"

const COLUMNS = [
  {
    title: "The event",
    links: [
      ["About RISE", "/#v2-about"],
      ["Programme", "/#v2-programme"],
      ["Keynote", "/#v2-mission"],
      ["Plan your visit", "/#v2-visit"],
    ],
  },
  {
    title: "Research",
    links: [
      ["Scholars directory", "/people"],
      ["Research labs", "/labs"],
      ["The question", "/#v2-cases"],
    ],
  },
  {
    title: "Attend",
    links: [
      ["Register", "/register"],
      ["My pass", "/register?tab=pass"],
      ["For organisers", "/admin"],
    ],
  },
]

/** Site-wide footer, on the dark side of the line. */
export default function V2Footer() {
  return (
    <footer className="bg-[#1b1233] text-[#ffffff]">
      <div className="mx-auto w-full max-w-[1320px] px-4 pt-16 pb-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 border-b border-[#4a3b75] pb-12">
          <p className="font-display text-xl font-semibold">Supported by</p>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-6">
            {sponsors.map((s) => (
              <img key={s.name} src={s.logo} alt={s.name} className="h-9 w-auto object-contain sm:h-11" />
            ))}
          </div>
        </div>
        <div className="grid gap-x-10 gap-y-10 py-12 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="sm:col-span-3 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-[-0.02em]">
              <RiseMark size={28} /> RISE 2027
            </Link>
            <p className="mt-3 max-w-xs leading-relaxed text-[#cfc5e6]">
              Research, Innovation, Society and Entrepreneurship at IIIT-Bangalore.
            </p>
            <p className="mt-3 text-[#cfc5e6]">{EVENT_DATE_LONG}</p>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="font-display text-lg font-semibold">{c.title}</p>
              <ul className="mt-2">
                {c.links.map(([label, to]) => (
                  <li key={label}>
                    <Link to={to} className="inline-flex min-h-9 items-center text-[#cfc5e6] underline-offset-4 hover:text-[#ffffff] hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 text-[15px] text-[#cfc5e6]">
          <p>International Institute of Information Technology Bangalore</p>
          <p className="flex flex-wrap gap-x-6">
            <a href={`mailto:${EXTERNAL_LINKS.contactEmail}`} className="underline-offset-4 hover:text-[#ffffff] hover:underline">
              {EXTERNAL_LINKS.contactEmail}
            </a>
            <a href={EXTERNAL_LINKS.iiitbWebsite} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-[#ffffff] hover:underline">
              iiitb.ac.in
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
