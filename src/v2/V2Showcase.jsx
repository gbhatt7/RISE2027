import { Link } from "react-router-dom"

const CARDS = [
  {
    badge: "11:45 AM – 1:15 PM",
    title: "Parallel Department Workshops",
    description: "Six interactive sessions spanning AI/ML, CSE Fishbowl, Intelligent Reflecting Surfaces, CAS, MOSIP, and CPE.",
    image: "/assets/glimpse/pic7.jpg",
    to: "/#workshops",
    scrollTarget: "v2-programme",
  },
  {
    badge: "02:30 PM – 4:00 PM",
    title: "80+ Scholar Poster Demos",
    description: "Meet MS by Research and PhD scholars presenting live prototypes, hardware demos, and peer-reviewed findings.",
    image: "/assets/glimpse/pic2.jpg",
    to: "/people",
  },
  {
    badge: "20+ Centres",
    title: "Open Research Labs",
    description: "Step inside Radar Sensing, Robotics Studio, EHRC, ScaDS.ai, Web Science, and Connected Devices labs.",
    image: "/assets/glimpse/pic9.jpg",
    to: "/labs",
  },
]

const RIBBON_ITEMS = [
  "RISE 2027",
  "14 MARCH 2027",
  "IIIT-BANGALORE",
  "20+ RESEARCH LABS",
  "80+ POSTERS",
  "500+ PARTICIPANTS",
  "28+ INTERNSHIPS",
]

export default function V2Showcase() {
  return (
    <section id="v2-showcase" className="overflow-hidden py-8">
      <div className="mx-auto w-full max-w-[1380px] px-4 sm:px-8">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.05)] sm:p-10">
          {/* Espad "Why To Choose" 2-col header */}
          <div className="grid gap-6 md:grid-cols-[0.8fr_1.2fr] md:items-end">
            <div>
              <p className="font-mono text-sm font-semibold tracking-[0.12em] text-slate-400 uppercase">Why Attend</p>
              <h2 className="mt-1 font-display text-4xl font-bold tracking-[-0.03em] text-slate-950 sm:text-[42px]">
                RISE 2027{" "}
                <span className="text-rose-600 underline decoration-indigo-500/40 decoration-2 underline-offset-8">
                  Experience
                </span>
              </h2>
            </div>
            <p className="text-base leading-relaxed text-slate-500">
              From morning keynotes with Google DeepMind leadership to hands-on lab demonstrations and afternoon scholar
              poster sessions, every hour is designed for direct discovery and networking.
            </p>
          </div>

          {/* 3-Column Photo Cards */}
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {CARDS.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                onClick={(e) => {
                  if (card.scrollTarget) {
                    e.preventDefault()
                    document.getElementById(card.scrollTarget)?.scrollIntoView({ behavior: "smooth" })
                  }
                }}
                className="group relative isolate flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl bg-slate-950 p-6 text-white"
              >
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  className="absolute inset-0 -z-10 size-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950 via-slate-950/45 to-slate-950/20"
                />
                <span className="self-start rounded-full bg-white/95 px-3.5 py-1.5 font-mono text-xs font-semibold text-slate-900">
                  {card.badge}
                </span>
                <div>
                  <h3 className="font-display text-2xl font-bold">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{card.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Espad-inspired crossing angled marquee ribbons */}
      <div className="relative my-10 py-6">
        <div className="-rotate-2 overflow-hidden bg-slate-950 py-3 text-white shadow-lg">
          <div className="v2-marquee-track gap-8 font-mono text-xs font-semibold tracking-[0.18em] uppercase">
            {[...RIBBON_ITEMS, ...RIBBON_ITEMS, ...RIBBON_ITEMS].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-6">
                <span>{item}</span>
                <span className="text-indigo-400">|</span>
              </span>
            ))}
          </div>
        </div>
        <div className="mt-2 rotate-1 overflow-hidden bg-rose-600 py-2.5 text-white shadow-md">
          <div className="v2-marquee-track-reverse gap-8 font-mono text-xs font-semibold tracking-[0.18em] uppercase">
            {[...RIBBON_ITEMS, ...RIBBON_ITEMS, ...RIBBON_ITEMS].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-6">
                <span>{item}</span>
                <span className="text-rose-200">•</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
