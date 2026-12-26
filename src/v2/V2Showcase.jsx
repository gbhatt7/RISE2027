import { Link } from "react-router-dom"
import { SCHOLARS, scholarByName } from "./scholars"

/** A few faces from different fields. The full list lives on one page only, /people. */
const PREVIEW = [
  "Sayak Chowdhury",
  "Asilata Karandikar",
  "Kushagra Mehrotra",
  "Aparna Sharma",
  "Phani Pavan K",
  "Kanchan Kaur",
  "Reijul Sachdev",
  "Ashashree Sarma",
  "Suhan Roy",
  "Prateeth Rao",
]
  .map(scholarByName)
  .filter(Boolean)

/** Preview of the scholars. A face opens the shared profile over the page. */
export default function V2Showcase({ onMeet }) {
  return (
    <section id="v2-showcase" className="bg-slate-100">
      <div className="v2-wrap v2-section">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="v2-title">Meet the scholars</h2>
            <p className="mt-3 max-w-xl text-xl text-slate-700">MS by Research and PhD scholars at IIIT-Bangalore. Choose one to read about their work.</p>
          </div>
          <Link to="/people" className="v2-button">
            See all {SCHOLARS.length} scholars
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-5 sm:gap-x-6">
          {PREVIEW.map((s) => (
            <li key={s.name}>
              <button type="button" aria-haspopup="dialog" onClick={() => onMeet(s.name, PREVIEW)} className="v2-face">
                <img src={s.portrait} alt="" loading="lazy" />
                <span>{s.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
