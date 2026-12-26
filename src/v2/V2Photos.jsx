import auditorium from "./assets/past/auditorium.webp"
import breakTime from "./assets/past/break.webp"
import desk from "./assets/past/desk.webp"
import lab from "./assets/past/lab.webp"
import poster from "./assets/past/poster.webp"

const SMALL = [
  [lab, "A lab demonstration", "Two visitors talk with a researcher beside a workstation"],
  [auditorium, "The main auditorium before the opening", "Auditorium with the RISE 2025 title slide on the stage screen"],
  [desk, "Volunteers at the registration desk", "Student volunteers at laptops along the registration desk"],
  [breakTime, "Conversations over the break", "Visitors sitting in groups in a large hall"],
]

/** Photographs from the 2025 edition. */
export default function V2Photos() {
  return (
    <section id="v2-photos" className="v2-wrap v2-section">
      <h2 className="v2-title">RISE 2025 in pictures</h2>
      <div className="mt-10 grid gap-x-6 gap-y-8 lg:grid-cols-2">
        <figure className="flex flex-col">
          <img src={poster} alt="A scholar explains a research poster to three visitors" loading="lazy" className="aspect-[3/2] w-full rounded-lg object-cover lg:aspect-auto lg:h-0 lg:min-h-0 lg:grow" />
          <figcaption className="mt-2.5 text-slate-700">A scholar presents work on reading chart images</figcaption>
        </figure>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6">
          {SMALL.map(([src, caption, alt]) => (
            <figure key={caption}>
              <img src={src} alt={alt} loading="lazy" className="aspect-[3/2] w-full rounded-lg object-cover" />
              <figcaption className="mt-2.5 leading-snug text-slate-700">{caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
