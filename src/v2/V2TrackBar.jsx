import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { loginUserProfile } from "../services/registrationService"

/** Look up an existing pass, or start a registration. */
export default function V2TrackBar() {
  const [email, setEmail] = useState("")
  const [regId, setRegId] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError("")
    if (!email.trim() || !regId.trim()) {
      setError("Enter your email, and your registration ID or mobile number.")
      return
    }
    setLoading(true)
    try {
      await loginUserProfile({ email, registrationId: regId, mobile: regId })
      navigate("/register?tab=pass")
    } catch (err) {
      setError(err.message || "No registration matches those details.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="v2-wrap pt-20 sm:pt-28">
      <div className="rounded-lg bg-[#a4dbf5] v2-day p-6 text-slate-950 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.025em] text-slate-950">
              Find your pass
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
              Already registered? Enter your email and your registration ID or mobile number.
            </p>
          </div>

          <div>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Registered email"
                aria-label="Registered email"
                className="min-h-13 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-4 text-base text-slate-900 outline-none placeholder:text-slate-500 focus:bg-white"
              />
              <input
                type="text"
                value={regId}
                onChange={(e) => setRegId(e.target.value)}
                placeholder="ID or mobile"
                aria-label="Registration ID or Mobile"
                className="min-h-13 rounded-md border border-slate-300 bg-white px-4 text-base text-slate-900 outline-none placeholder:text-slate-500 focus:bg-white sm:w-44"
              />
              <button
                type="submit"
                disabled={loading}
                className="v2-button min-h-13"
              >
                {loading ? "Opening" : "Open my pass"}
              </button>
            </form>
            {error ? <p className="mt-2.5 text-[15px] font-medium text-rose-700">{error}</p> : null}
          </div>
        </div>
      </div>
    </section>
  )
}
