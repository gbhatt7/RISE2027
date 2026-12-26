import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { loginUserProfile } from "../services/registrationService"

/** Espad-inspired "Track / Find Your Pass With One Click" interactive pill bar. */
export default function V2TrackBar() {
  const [email, setEmail] = useState("")
  const [regId, setRegId] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError("")
    if (!email.trim()) {
      navigate("/register")
      return
    }
    setLoading(true)
    try {
      await loginUserProfile({ email, registrationId: regId, mobile: regId })
      navigate("/register?tab=pass")
    } catch (err) {
      setError(err.message || "No pass found — click Register to create one.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-[1380px] px-4 py-6 sm:px-8">
      <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="font-mono text-sm font-semibold tracking-[0.14em] text-rose-600 uppercase">
              Instant Pass Check
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold tracking-[-0.03em] text-slate-950 sm:text-[42px]">
              Verify Your Pass{" "}
              <span className="font-normal text-slate-400">With One Click</span>
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
              Already registered for RISE 2027? Enter your email and Registration ID (or mobile number) to open your
              verified entry pass, or leave blank to start a new registration.
            </p>
          </div>

          <div className="rounded-[24px] bg-[linear-gradient(135deg,#0f294a_0%,#1e3a8a_55%,#4338ca_100%)] p-5 sm:p-7">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-2.5 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:items-center sm:rounded-full"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter registered email (or leave blank)"
                aria-label="Registered email"
                className="min-h-11 flex-1 rounded-full bg-slate-50 px-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:bg-white"
              />
              <input
                type="text"
                value={regId}
                onChange={(e) => setRegId(e.target.value)}
                placeholder="Reg ID / Mobile"
                aria-label="Registration ID or Mobile"
                className="min-h-11 rounded-full bg-slate-50 px-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:bg-white sm:w-44"
              />
              <button
                type="submit"
                disabled={loading}
                className="min-h-11 cursor-pointer rounded-full bg-rose-600 px-6 text-xs font-bold tracking-wider text-white uppercase transition hover:bg-rose-700"
              >
                {loading ? "Checking..." : email.trim() ? "Find Pass" : "Register"}
              </button>
            </form>
            {error ? <p className="mt-2.5 text-xs font-medium text-rose-200">{error}</p> : null}
          </div>
        </div>
      </div>
    </section>
  )
}
