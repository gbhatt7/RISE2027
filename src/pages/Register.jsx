import { useEffect, useId, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import EventPassCard from "../components/cards/EventPassCard"
import Button from "../components/ui/Button"
import FormField from "../components/ui/FormField"
import PageHero from "../components/ui/PageHero"
import RadioGroup from "../components/ui/RadioGroup"
import {
  DESIGNATION_OPTIONS,
  EXTERNAL_LINKS,
  PAYMENT_METHODS,
  PAYMENT_UPI_ID,
  REGISTRATION_FEE,
  SPECIALIZATION_SUGGESTIONS,
  STUDENT_DEGREES,
} from "../config/site"
import {
  createRegistration,
  fetchUserProfile,
  getSavedUserPass,
  getSavedUserToken,
  loginUserProfile,
  saveUserSession,
} from "../services/registrationService"
import { cn } from "../utils"

const INITIAL_FORM = {
  name: "",
  email: "",
  mobile: "",
  designation: "student",
  degree: "",
  specialization: "",
  organization: "",
  role: "",
  paymentMethod: "upi",
  paymentRef: "",
}

const STEPS = ["Your details", "Payment", "Your pass"]
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateDetails(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = "Enter your full name."
  if (!EMAIL.test(form.email.trim())) errors.email = "Enter an email like you@example.com."
  if (form.mobile.replace(/\D/g, "").length < 10) errors.mobile = "Enter a 10-digit mobile number."
  if (form.designation === "student") {
    if (!form.degree) errors.degree = "Choose your degree."
    if (!form.specialization.trim()) errors.specialization = "Enter your field of study."
  } else {
    if (!form.organization.trim()) errors.organization = "Enter your organisation."
    if (!form.role.trim()) errors.role = "Enter your role."
  }
  return errors
}

/** Text input wired to a FormField. Extra props go to the input. */
function TextField({ label, hint, error, optional, className, onValue, ...input }) {
  return (
    <FormField label={label} hint={hint} error={error} required={!optional} optional={optional} className={className}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          type="text"
          required={!optional}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className="form-control"
          onChange={(e) => onValue(e.target.value)}
          {...input}
        />
      )}
    </FormField>
  )
}

function Progress({ step }) {
  return (
    <ol aria-label="Registration progress" className="mb-10 grid grid-cols-3 gap-2 sm:gap-3">
      {STEPS.map((label, i) => {
        const n = i + 1
        return (
          <li
            key={label}
            aria-current={step === n ? "step" : undefined}
            className={cn("border-t-4 pt-2.5 text-[15px]", step >= n ? "border-[#ffc021] text-ink" : "border-rule text-muted", step === n && "font-semibold")}
          >
            {n}. {label}
            {step > n ? <span className="sr-only"> (done)</span> : null}
          </li>
        )
      })}
    </ol>
  )
}

function SignIn({ initialEmail, onSignedIn, onRegister }) {
  const [form, setForm] = useState({ email: initialEmail, mobile: "", registrationId: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const set = (name) => (value) => setForm((prev) => ({ ...prev, [name]: value }))

  const submit = async (event) => {
    event.preventDefault()
    if (!EMAIL.test(form.email.trim()) || (!form.mobile.trim() && !form.registrationId.trim())) {
      setError("Enter your email, and either your mobile number or your registration ID.")
      return
    }
    setError("")
    setLoading(true)
    try {
      onSignedIn((await loginUserProfile(form)).registration)
    } catch (err) {
      setError(err.message || "No registration matches those details.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h2 className="font-display text-3xl font-bold tracking-[-0.03em]">Open your pass</h2>
      <p className="mt-2 text-muted">Use the email you registered with, plus your mobile number or registration ID.</p>
      <div className="mt-8 grid gap-x-6 gap-y-6 sm:grid-cols-2">
        <TextField className="sm:col-span-2" label="Email" type="email" name="email" autoComplete="email" autoCapitalize="none" value={form.email} onValue={set("email")} />
        <TextField label="Mobile number" type="tel" name="mobile" autoComplete="tel" optional value={form.mobile} onValue={set("mobile")} />
        <TextField label="Registration ID" name="registrationId" autoCapitalize="characters" optional placeholder="RISE27-1001" value={form.registrationId} onValue={set("registrationId")} />
      </div>
      {error ? (
        <p role="alert" className="mt-5 font-medium text-[#b3123f]">
          {error}
        </p>
      ) : null}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "Opening" : "Open my pass"}
        </Button>
        <Button variant="ghost" onClick={onRegister}>
          I have not registered yet
        </Button>
      </div>
    </form>
  )
}

export default function Register() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get("tab") === "pass" ? "pass" : "register"

  const [step, setStep] = useState(1)
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [pass, setPass] = useState(() => getSavedUserPass())
  const [refreshing, setRefreshing] = useState(false)

  const suggestionsId = useId()
  const topRef = useRef(null)
  const formRef = useRef(null)
  const firstRender = useRef(true)

  // Bring the new step into view, but leave the page alone when it first opens.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    topRef.current?.scrollIntoView({ block: "start" })
    topRef.current?.focus({ preventScroll: true })
  }, [step])

  useEffect(() => {
    if (tab !== "pass" || !getSavedUserToken()) return undefined
    let cancelled = false
    fetchUserProfile().then((res) => {
      if (!cancelled) setPass(res.registration)
    })
    return () => {
      cancelled = true
    }
  }, [tab])

  const openTab = (next) => setSearchParams(next === "pass" ? { tab: "pass" } : {})
  const update = (name) => (value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSubmitError(null)
  }
  const field = (name) => ({ name, value: form[name], error: errors[name], onValue: update(name) })

  const continueToPayment = (event) => {
    event.preventDefault()
    const found = validateDetails(form)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) formRef.current?.querySelector(`[name="${first}"]`)?.focus()
    else setStep(2)
  }

  const complete = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setSubmitError(null)
    const student = form.designation === "student"
    try {
      const { registration } = await createRegistration({
        name: form.name,
        email: form.email,
        mobile: form.mobile,
        designation: form.designation,
        degree: student ? form.degree : "",
        specialization: student ? form.specialization : "",
        organization: form.organization,
        role: student ? "Student" : form.role,
        paymentMethod: form.paymentMethod,
        paymentRef: form.paymentRef.trim(),
      })
      setPass(registration)
      setStep(3)
    } catch (error) {
      setSubmitError({ message: error.message || "Could not complete your registration. Please try again.", exists: error.status === 409 })
    } finally {
      setSubmitting(false)
    }
  }

  const refresh = async () => {
    setRefreshing(true)
    setPass((await fetchUserProfile()).registration)
    setRefreshing(false)
  }
  const signOut = () => {
    saveUserSession(null)
    setPass(null)
  }
  const registerSomeoneElse = () => {
    setForm(INITIAL_FORM)
    setErrors({})
    setSubmitError(null)
    setStep(1)
    openTab("register")
  }

  const student = form.designation === "student"
  const summary = student
    ? ["Student", STUDENT_DEGREES.find((d) => d.value === form.degree)?.value, form.specialization, form.organization]
    : [DESIGNATION_OPTIONS.find((d) => d.value === form.designation)?.label, form.role, form.organization]

  return (
    <>
      <PageHero
        title={tab === "pass" ? "Your RISE 2027 pass" : "Register for RISE 2027"}
        scene="voice"
        subtitle={
          tab === "pass"
            ? "Print it, or save it as a PDF and show it at the registration desk."
            : `Entry is ₹${REGISTRATION_FEE} per person and registration is required for entry.`
        }
      >
        <div role="group" aria-label="Registration or pass" className="mt-7 inline-flex rounded-full border border-[#b9b0c6] p-1">
          {[
            ["register", "Register"],
            ["pass", "My pass"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => openTab(id)}
              className={cn("min-h-11 cursor-pointer rounded-full px-6 font-semibold transition-colors", tab === id ? "bg-ink text-white" : "text-muted hover:text-ink")}
            >
              {label}
            </button>
          ))}
        </div>
      </PageHero>

      <section className="px-4 py-14 sm:px-8 sm:py-20">
        <div ref={topRef} tabIndex={-1} className="mx-auto max-w-[760px] scroll-mt-28 outline-none">
          {tab === "pass" ? (
            pass ? (
              <>
                <EventPassCard
                  registration={pass}
                  actions={
                    <Button variant="ghost" onClick={refresh} disabled={refreshing}>
                      {refreshing ? "Checking" : "Check payment status"}
                    </Button>
                  }
                />
                <p className="mt-8 border-t border-rule pt-5 text-muted">
                  Not {pass.name}?{" "}
                  <button type="button" onClick={signOut} className="min-h-9 cursor-pointer font-medium text-ink underline underline-offset-4">
                    Sign out
                  </button>{" "}
                  or{" "}
                  <button type="button" onClick={registerSomeoneElse} className="min-h-9 cursor-pointer font-medium text-ink underline underline-offset-4">
                    register someone else
                  </button>
                  .
                </p>
              </>
            ) : (
              <SignIn initialEmail={form.email} onSignedIn={setPass} onRegister={() => openTab("register")} />
            )
          ) : (
            <>
              <Progress step={step} />

              {step === 1 ? (
                <form ref={formRef} onSubmit={continueToPayment} noValidate>
                  <h2 className="font-display text-3xl font-bold tracking-[-0.03em]">Your details</h2>
                  <div className="mt-8 grid items-start gap-x-6 gap-y-7 sm:grid-cols-2">
                    <TextField {...field("name")} className="sm:col-span-2" label="Full name" hint="As it should appear on your pass" autoComplete="name" />
                    <TextField {...field("email")} label="Email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="you@example.com" />
                    <TextField {...field("mobile")} label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" />
                    <div className="sm:col-span-2">
                      <RadioGroup legend="I am coming from" name="designation" options={DESIGNATION_OPTIONS} value={form.designation} onChange={update("designation")} required />
                    </div>
                    {student ? (
                      <>
                        <FormField label="Degree" required error={errors.degree}>
                          {({ id, describedBy, invalid }) => (
                            <select
                              id={id}
                              name="degree"
                              required
                              value={form.degree}
                              onChange={(e) => update("degree")(e.target.value)}
                              aria-invalid={invalid}
                              aria-describedby={describedBy}
                              className="form-control"
                            >
                              <option value="">Choose one</option>
                              {STUDENT_DEGREES.map((d) => (
                                <option key={d.value} value={d.value}>
                                  {d.label}
                                </option>
                              ))}
                            </select>
                          )}
                        </FormField>
                        <TextField {...field("specialization")} label="Field of study" list={suggestionsId} placeholder="AI and data science" />
                        <datalist id={suggestionsId}>
                          {SPECIALIZATION_SUGGESTIONS.map((item) => (
                            <option key={item} value={item} />
                          ))}
                        </datalist>
                        <TextField {...field("organization")} className="sm:col-span-2" label="College or university" optional autoComplete="organization" />
                      </>
                    ) : (
                      <>
                        <TextField {...field("organization")} label={form.designation === "academia" ? "Institution" : "Company"} autoComplete="organization" />
                        <TextField {...field("role")} label="Role" autoComplete="organization-title" placeholder={form.designation === "academia" ? "Assistant professor" : "Research engineer"} />
                      </>
                    )}
                  </div>
                  <div className="mt-10 border-t border-rule pt-6">
                    <Button type="submit" className="w-full sm:w-auto">
                      Continue to payment
                    </Button>
                  </div>
                </form>
              ) : null}

              {step === 2 ? (
                <form onSubmit={complete} noValidate>
                  <h2 className="font-display text-3xl font-bold tracking-[-0.03em]">Payment</h2>
                  <div className="mt-6 flex items-start justify-between gap-6 rounded-lg bg-[#f4f0f9] p-5 sm:p-6">
                    <div className="min-w-0">
                      <p className="font-display text-xl font-semibold break-words">{form.name}</p>
                      <p className="mt-1 break-words text-muted">
                        {form.email}, {form.mobile}
                      </p>
                      <p className="break-words text-muted">{summary.filter(Boolean).join(", ")}</p>
                      <button type="button" onClick={() => setStep(1)} className="mt-2 min-h-9 cursor-pointer font-medium underline underline-offset-4">
                        Edit details
                      </button>
                    </div>
                    <p className="shrink-0 text-right">
                      <span className="block text-sm text-muted">Entry fee</span>
                      <span className="font-display text-4xl font-bold tracking-[-0.03em]">₹{REGISTRATION_FEE}</span>
                    </p>
                  </div>

                  {PAYMENT_UPI_ID ? (
                    <p className="mt-6 text-lg">
                      Pay ₹{REGISTRATION_FEE} to <strong className="font-semibold">{PAYMENT_UPI_ID}</strong>, then add the transaction ID below.
                    </p>
                  ) : null}

                  <div className="mt-8 grid gap-y-7">
                    <RadioGroup legend="How are you paying?" name="paymentMethod" options={PAYMENT_METHODS} value={form.paymentMethod} onChange={update("paymentMethod")} required />
                    <TextField
                      {...field("paymentRef")}
                      label="Transaction ID"
                      optional
                      autoCapitalize="characters"
                      maxLength={60}
                      hint="The reference your bank or UPI app shows after payment. Never enter card numbers, a CVV or a PIN here."
                    />
                  </div>
                  <p className="mt-7 text-muted">
                    Your pass is created straight away and shows payment pending until the organisers confirm it. Questions? Write to{" "}
                    <a href={`mailto:${EXTERNAL_LINKS.contactEmail}`} className="font-medium text-ink underline underline-offset-4">
                      {EXTERNAL_LINKS.contactEmail}
                    </a>
                    .
                  </p>

                  {submitError ? (
                    <div role="alert" className="mt-6 rounded-lg border border-[#e8a7ba] bg-[#fdf0f4] p-4 text-[#8a0f33]">
                      <p className="font-medium">{submitError.message}</p>
                      {submitError.exists ? (
                        <button type="button" onClick={() => openTab("pass")} className="mt-1 min-h-9 cursor-pointer font-semibold underline underline-offset-4">
                          Open my pass
                        </button>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="mt-10 flex flex-col gap-3 border-t border-rule pt-6 sm:flex-row">
                    <Button type="submit" disabled={submitting}>
                      {submitting ? "Registering" : "Complete registration"}
                    </Button>
                    <Button variant="ghost" onClick={() => setStep(1)} disabled={submitting}>
                      Back
                    </Button>
                  </div>
                </form>
              ) : null}

              {step === 3 && pass ? (
                <>
                  <h2 className="font-display text-3xl font-bold tracking-[-0.03em]">You are registered, {pass.name.split(/\s+/)[0]}</h2>
                  <p className="mt-2 mb-8 text-lg text-muted">Save this pass or note the registration ID. You can open it again from My pass.</p>
                  <EventPassCard
                    registration={pass}
                    actions={
                      <Button variant="ghost" onClick={registerSomeoneElse}>
                        Register someone else
                      </Button>
                    }
                  />
                </>
              ) : null}
            </>
          )}
        </div>
      </section>
    </>
  )
}
