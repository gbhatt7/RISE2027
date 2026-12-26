import { useCallback, useEffect, useState } from "react"
import { useLocation, useNavigate, useSearchParams } from "react-router-dom"
import InternshipModal from "../components/modals/InternshipModal"
import ScholarProfile from "./ScholarProfile"
import V2Cases from "./V2Cases"
import V2Footer from "./V2Footer"
import V2Hero from "./V2Hero"
import V2About, { V2Facts, V2Keynote } from "./V2Mission"
import V2Navbar from "./V2Navbar"
import V2Photos from "./V2Photos"
import V2Pillars from "./V2Pillars"
import V2Programme from "./V2Programme"
import V2Showcase from "./V2Showcase"
import V2TrackBar from "./V2TrackBar"
import V2Visit from "./V2Visit"
import { STOPS } from "./theme"
import { useCalls } from "./useCalls"
import "./v2.css"

const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })

/**
 * The RISE 2027 home page, built around the theme "Is AI your ally or adversary?".
 * The opening screen is a live 3D research floor (see world/). The floor shows both sides at once; `side` is
 * the one that fills it when the line is pushed over, and it sets the rest of the page to day or night. `calls` are the visitor's answers, `stop` is the station being visited.
 */
export default function V2Home() {
  const [internshipsOpen, setInternshipsOpen] = useState(false)
  const [side, setSide] = useState("ally")
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  // A link such as /?question=paper opens that station
  const [stop, setStop] = useState(() => STOPS.find((s) => s.id === params.get("question"))?.id || null)
  const [meeting, setMeeting] = useState({ name: null, list: undefined })
  const { calls, setCall, resetCalls } = useCalls()

  const { hash } = useLocation()

  // Links from other pages, such as /#v2-programme
  useEffect(() => {
    if (!hash) return undefined
    const id = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" }), 80)
    return () => window.clearTimeout(id)
  }, [hash])

  useEffect(() => {
    if (params.has("question")) setParams({}, { replace: true })
  }, [params, setParams])

  const openInternships = useCallback(() => setInternshipsOpen(true), [])
  const openStop = useCallback((id) => {
    setStop(id)
    if (id && window.scrollY > 40) window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])
  const meet = useCallback((name, list) => setMeeting({ name, list }), [])
  const closeProfile = useCallback(() => setMeeting({ name: null, list: undefined }), [])
  const finish = useCallback(() => {
    setStop(null)
    scrollToId("v2-cases")
  }, [])

  return (
    <div id="top" className={`v2-page min-h-svh ${side === "ally" ? "v2-day" : "v2-night"}`}>
      <V2Navbar side={side} onSideChange={setSide} hidden={Boolean(stop)} />
      <main>
        <V2Hero
          side={side}
          onSideChange={setSide}
          calls={calls}
          setCall={setCall}
          open={stop}
          onOpen={openStop}
          onMeet={meet}
          onFinish={finish}
          onOpenInternships={openInternships}
        />
        <V2Facts />
        <V2About onOpenInternships={openInternships} />
        <V2Keynote />
        <V2Programme />
        <V2Photos />
        <V2Showcase onMeet={meet} />
        <V2Pillars />
        <V2Cases calls={calls} setCall={setCall} resetCalls={resetCalls} onOpen={openStop} />
        <V2TrackBar />
        <V2Visit />
      </main>
      <V2Footer />
      <ScholarProfile
        name={meeting.name}
        list={meeting.list}
        onSelect={(name) => setMeeting((m) => ({ ...m, name }))}
        onClose={closeProfile}
        onSupervisor={(name) => navigate(`/people?supervisor=${encodeURIComponent(name)}`)}
        onOpenStop={(id) => {
          closeProfile()
          openStop(id)
        }}
      />
      <div className="v2-day text-ink">
        <InternshipModal open={internshipsOpen} onClose={() => setInternshipsOpen(false)} />
      </div>
    </div>
  )
}
