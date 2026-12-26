import { useState } from "react"
import { Link } from "react-router-dom"
import InternshipModal from "../components/modals/InternshipModal"
import { RiseMark } from "../components/ui/Icons"
import V2Hero from "./V2Hero"
import V2Mission from "./V2Mission"
import V2Navbar from "./V2Navbar"
import V2Pillars from "./V2Pillars"
import V2Programme from "./V2Programme"
import V2Showcase from "./V2Showcase"
import V2TrackBar from "./V2TrackBar"
import "./v2.css"

/**
 * Standalone V2 design preview featuring Ownlea-style isometric centered hero,
 * ball-morphing animated navbar, and clean white studio sections at `/v2`.
 */
export default function V2Home() {
  const [internshipsOpen, setInternshipsOpen] = useState(false)

  return (
    <div id="top" className="min-h-svh bg-[#f7f7fa] text-slate-950">
      <V2Navbar />
      <main>
        <V2Hero onOpenInternships={() => setInternshipsOpen(true)} />
        <V2TrackBar />
        <V2Mission />
        <V2Pillars />
        <V2Showcase />
        <V2Programme />
      </main>
      <footer className="mx-auto w-full max-w-[1380px] px-4 pb-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-6 py-5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-slate-950">
            <RiseMark size={20} /> IIIT-Bangalore · RISE 2027
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/register" className="font-medium hover:text-slate-950">
              Register
            </Link>
            <Link to="/register?tab=pass" className="font-medium hover:text-slate-950">
              My Pass
            </Link>
            <Link to="/admin" className="font-medium hover:text-slate-950">
              Admin Mode
            </Link>
            <Link to="/" className="font-semibold text-indigo-700 hover:underline">
              Switch to Classic V1
            </Link>
          </div>
        </div>
      </footer>
      <InternshipModal open={internshipsOpen} onClose={() => setInternshipsOpen(false)} />
    </div>
  )
}
