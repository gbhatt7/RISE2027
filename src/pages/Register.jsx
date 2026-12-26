import { useEffect, useId, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import EventPassCard from "../components/cards/EventPassCard"
import Badge from "../components/ui/Badge"
import Box from "../components/ui/Box"
import Button from "../components/ui/Button"
import Container from "../components/ui/Container"
import FormField from "../components/ui/FormField"
import Grid from "../components/ui/Grid"
import PageHero from "../components/ui/PageHero"
import RadioGroup from "../components/ui/RadioGroup"
import Section from "../components/ui/Section"
import {
  DESIGNATION_OPTIONS,
  PAYMENT_METHODS,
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
  upiId: "",
  cardName: "",
  cardNumber: "",
  cardExpiry: "",
  cardCvv: "",
  bankName: "",
  paymentConfirmed: true,
}

function validateStepOne(form) {
  const errors = {}
  if (form.name.trim().length < 2) errors.name = "Please enter your full name."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Enter an email address in the format you@example.com."
  }
  if (form.mobile.replace(/\D/g, "").length < 10) {
    errors.mobile = "Enter a valid 10-digit mobile number."
  }
  if (form.designation === "student") {
    if (!form.degree) errors.degree = "Please select your degree level (UG, PG, or PhD)."
    if (!form.specialization.trim()) errors.specialization = "Please enter your specialization."
  } else {
    if (!form.organization.trim()) {
      errors.organization =
        form.designation === "academia"
          ? "Please enter your institution or university."
          : "Please enter your company or organization."
    }
    if (!form.role.trim()) errors.role = "Please enter your role or title."
  }
  return errors
}

function validateStepTwo(form) {
  const errors = {}
  if (form.paymentMethod === "upi") {
    if (!/^[\w.-]+@[\w.-]+$/.test(form.upiId.trim())) {
      errors.upiId = "Enter a valid UPI ID (e.g. name@okaxis)."
    }
  } else if (form.paymentMethod === "card") {
    if (!form.cardName.trim()) errors.cardName = "Enter the cardholder name."
    if (form.cardNumber.replace(/\D/g, "").length < 12) errors.cardNumber = "Enter a valid card number."
    if (!/^\d{2}\/\d{2}$/.test(form.cardExpiry.trim())) errors.cardExpiry = "Use MM/YY format."
    if (!/^\d{3,4}$/.test(form.cardCvv.trim())) errors.cardCvv = "Enter 3 or 4 digits."
  } else if (form.paymentMethod === "netbanking") {
    if (!form.bankName) errors.bankName = "Please select your bank."
  }
  return errors
}

function getPaymentRef(form) {
  if (form.paymentMethod === "upi") return form.upiId.trim()
  if (form.paymentMethod === "card") {
    const digits = form.cardNumber.replace(/\D/g, "")
    return `•••• ${digits.slice(-4) || "0000"}`
  }
  return form.bankName
}

export default function Register() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get("tab") === "pass" ? "pass" : "register"

  const [step, setStep] = useState(1)
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [confirmedPass, setConfirmedPass] = useState(null)

  const [savedPass, setSavedPass] = useState(() => getSavedUserPass())
  const [profileSource, setProfileSource] = useState("")
  const [profileRefreshing, setProfileRefreshing] = useState(false)
  const [lookupForm, setLookupForm] = useState({ email: "", mobile: "", registrationId: "" })
  const [lookupError, setLookupError] = useState("")
  const [lookupLoading, setLookupLoading] = useState(false)

  const specializationListId = useId()
  const paymentConfirmId = useId()
  const stepHeadingRef = useRef(null)
  const formRef = useRef(null)

  useEffect(() => {
    stepHeadingRef.current?.focus()
  }, [step])

  useEffect(() => {
    if (activeTab !== "pass" || !getSavedUserToken()) return undefined
    let cancelled = false
    fetchUserProfile().then((res) => {
      if (!cancelled) {
        if (res.registration) setSavedPass(res.registration)
        setProfileSource(res.source)
      }
    })
    return () => {
      cancelled = true
    }
  }, [activeTab])

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
    if (submitError) setSubmitError("")
  }

  const switchTab = (tab) => {
    setSearchParams(tab === "pass" ? { tab: "pass" } : {})
  }

  const handleContinueToPayment = (event) => {
    event.preventDefault()
    const nextErrors = validateStepOne(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const firstInvalidKey = Object.keys(nextErrors)[0]
      formRef.current?.querySelector(`[name="${firstInvalidKey}"]`)?.focus()
      return
    }
    setErrors({})
    setStep(2)
  }

  const handleCompleteRegistration = async (event) => {
    event.preventDefault()
    const nextErrors = validateStepTwo(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const firstInvalidKey = Object.keys(nextErrors)[0]
      formRef.current?.querySelector(`[name="${firstInvalidKey}"]`)?.focus()
      return
    }

    setSubmitting(true)
    setSubmitError("")
    try {
      const payload = {
        name: form.name,
        email: form.email,
        mobile: form.mobile,
        designation: form.designation,
        degree: form.designation === "student" ? form.degree : "",
        specialization: form.designation === "student" ? form.specialization : "",
        organization: form.organization,
        role: form.designation === "student" ? "Student" : form.role,
        paymentMethod: form.paymentMethod,
        paymentRef: getPaymentRef(form),
        paymentConfirmed: form.paymentConfirmed,
      }
      const { registration, source } = await createRegistration(payload)
      setConfirmedPass(registration)
      setSavedPass(registration)
      setProfileSource(source)
      setStep(3)
    } catch (error) {
      if (error.status === 409 && error.payload?.registration) {
        setSavedPass(error.payload.registration)
      }
      setSubmitError(error.message || "Could not complete registration. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleLookup = async (event) => {
    event.preventDefault()
    setLookupError("")
    setLookupLoading(true)
    try {
      const { registration, source } = await loginUserProfile(lookupForm)
      setSavedPass(registration)
      setProfileSource(source)
    } catch (error) {
      setLookupError(error.message || "Registration not found.")
    } finally {
      setLookupLoading(false)
    }
  }

  const handleRefreshProfile = async () => {
    setProfileRefreshing(true)
    const res = await fetchUserProfile()
    if (res.registration) setSavedPass(res.registration)
    setProfileSource(res.source)
    setProfileRefreshing(false)
  }

  const startNewRegistration = () => {
    setForm(INITIAL_FORM)
    setErrors({})
    setSubmitError("")
    setConfirmedPass(null)
    setStep(1)
    switchTab("register")
  }

  return (
    <>
      <PageHero
        eyebrow="Participant Registration"
        title="Register for"
        accent="RISE 2027"
        subtitle="Complete your participant profile, confirm the ₹99 pass fee, and access your live user profile"
      >
        <div className="mt-6 inline-flex rounded-xl border border-rule bg-panel p-1 shadow-xs">
          <button
            type="button"
            onClick={() => switchTab("register")}
            className={cn(
              "cursor-pointer rounded-lg px-5 py-2 text-sm font-semibold transition",
              activeTab === "register" ? "bg-ink text-white" : "text-muted hover:text-ink",
            )}
          >
            New Registration
          </button>
          <button
            type="button"
            onClick={() => switchTab("pass")}
            className={cn(
              "cursor-pointer rounded-lg px-5 py-2 text-sm font-semibold transition",
              activeTab === "pass" ? "bg-ink text-white" : "text-muted hover:text-ink",
            )}
          >
            My Profile &amp; Pass {savedPass ? "✓" : ""}
          </button>
        </div>
      </PageHero>

      <Section surface="solid" spacing="md">
        <Container size="sm">
          {activeTab === "pass" ? (
            <div className="space-y-8">
              {savedPass ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-ink">My User Profile &amp; Pass</h2>
                      <p className="text-xs text-muted">
                        Synced to local storage {profileSource === "api" ? "from User Profile API" : "(browser session)"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        variant="secondary"
                        onClick={handleRefreshProfile}
                        disabled={profileRefreshing}
                        className="px-4 py-2 text-xs"
                      >
                        {profileRefreshing ? "Syncing..." : "Refresh Status"}
                      </Button>
                      <button
                        type="button"
                        onClick={() => {
                          saveUserSession(null)
                          setSavedPass(null)
                        }}
                        className="cursor-pointer text-sm font-medium text-muted underline underline-offset-4 hover:text-accent"
                      >
                        Logout / Switch User
                      </button>
                    </div>
                  </div>
                  <EventPassCard
                    registration={savedPass}
                    actions={
                      <Button variant="ghost" onClick={startNewRegistration} className="border border-rule">
                        Register Another Participant
                      </Button>
                    }
                  />
                </div>
              ) : (
                <Box variant="glass" radius="2xl" padding="xl">
                  <h2 className="font-display text-2xl font-bold text-ink">Sign In to Your RISE 2027 Profile</h2>
                  <p className="mt-2 text-sm text-muted">
                    Enter your registered email along with your mobile number or Registration ID to check your payment status and pass.
                  </p>
                  <form onSubmit={handleLookup} className="mt-6 space-y-5" noValidate>
                    <FormField label="Registered Email" required error={undefined}>
                      {({ id, describedBy }) => (
                        <input
                          id={id}
                          name="lookupEmail"
                          type="email"
                          required
                          autoComplete="email"
                          autoCorrect="off"
                          autoCapitalize="none"
                          value={lookupForm.email}
                          onChange={(e) => setLookupForm((p) => ({ ...p, email: e.target.value }))}
                          aria-describedby={describedBy}
                          placeholder="you@example.com"
                          className="form-control"
                        />
                      )}
                    </FormField>
                    <Grid cols="2-sm" gap="md">
                      <FormField label="Mobile Number" hint="Or provide Registration ID">
                        {({ id, describedBy }) => (
                          <input
                            id={id}
                            name="lookupMobile"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            value={lookupForm.mobile}
                            onChange={(e) => setLookupForm((p) => ({ ...p, mobile: e.target.value }))}
                            aria-describedby={describedBy}
                            placeholder="+91 98765 43210"
                            className="form-control"
                          />
                        )}
                      </FormField>
                      <FormField label="Registration ID" hint="Example: RISE26-1001">
                        {({ id, describedBy }) => (
                          <input
                            id={id}
                            name="lookupRegId"
                            type="text"
                            autoCorrect="off"
                            autoCapitalize="characters"
                            value={lookupForm.registrationId}
                            onChange={(e) => setLookupForm((p) => ({ ...p, registrationId: e.target.value }))}
                            aria-describedby={describedBy}
                            placeholder="RISE26-1001"
                            className="form-control"
                          />
                        )}
                      </FormField>
                    </Grid>
                    {lookupError ? (
                      <p role="status" className="text-sm font-medium text-rose-600">
                        {lookupError}
                      </p>
                    ) : null}
                    <Button type="submit" disabled={lookupLoading} className="w-full sm:w-auto">
                      {lookupLoading ? "Loading Profile..." : "Load My Profile & Pass"}
                    </Button>
                  </form>
                </Box>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <nav aria-label="Registration progress">
                <ol className="grid grid-cols-3 gap-2 sm:gap-4">
                  {[
                    { num: 1, label: "Details" },
                    { num: 2, label: "Payment (₹99)" },
                    { num: 3, label: "Pass Confirmed" },
                  ].map((item) => {
                    const current = step === item.num
                    const done = step > item.num
                    return (
                      <li
                        key={item.num}
                        aria-current={current ? "step" : undefined}
                        className={cn(
                          "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold sm:px-4 sm:text-sm",
                          current && "border-accent bg-[#f2ecfa] text-ink",
                          done && "border-emerald-300 bg-emerald-50 text-emerald-800",
                          !current && !done && "border-rule bg-panel text-muted",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                            current && "bg-accent text-white",
                            done && "bg-emerald-600 text-white",
                            !current && !done && "bg-[#eae3f2] text-muted",
                          )}
                        >
                          {done ? "✓" : item.num}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </li>
                    )
                  })}
                </ol>
              </nav>

              {step === 1 ? (
                <Box variant="glass" radius="2xl" padding="xl">
                  <h2 ref={stepHeadingRef} tabIndex={-1} className="font-display text-2xl font-bold text-ink outline-none">
                    Step 1: Participant Information
                  </h2>
                  <p className="mt-1.5 text-sm text-muted">
                    Tell us about yourself and your affiliation for RISE 2027 at IIIT-Bangalore.
                  </p>

                  <form ref={formRef} onSubmit={handleContinueToPayment} className="mt-6 space-y-6" noValidate>
                    <FormField label="Full Name" required error={errors.name}>
                      {({ id, describedBy, invalid }) => (
                        <input
                          id={id}
                          name="name"
                          type="text"
                          required
                          autoComplete="name"
                          enterKeyHint="next"
                          value={form.name}
                          onChange={(e) => updateField("name", e.target.value)}
                          aria-invalid={invalid ? "true" : "false"}
                          aria-describedby={describedBy}
                          placeholder="Enter your full name"
                          className="form-control"
                        />
                      )}
                    </FormField>

                    <Grid cols="2-sm" gap="md">
                      <FormField label="Email Address" hint="Format: you@example.com" required error={errors.email}>
                        {({ id, describedBy, invalid }) => (
                          <input
                            id={id}
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            enterKeyHint="next"
                            value={form.email}
                            onChange={(e) => updateField("email", e.target.value)}
                            aria-invalid={invalid ? "true" : "false"}
                            aria-describedby={describedBy}
                            placeholder="you@example.com"
                            className="form-control"
                          />
                        )}
                      </FormField>

                      <FormField label="Mobile Number" hint="10-digit mobile number for pass lookup" required error={errors.mobile}>
                        {({ id, describedBy, invalid }) => (
                          <input
                            id={id}
                            name="mobile"
                            type="tel"
                            inputMode="tel"
                            required
                            autoComplete="tel"
                            enterKeyHint="next"
                            value={form.mobile}
                            onChange={(e) => updateField("mobile", e.target.value)}
                            aria-invalid={invalid ? "true" : "false"}
                            aria-describedby={describedBy}
                            placeholder="+91 98765 43210"
                            className="form-control"
                          />
                        )}
                      </FormField>
                    </Grid>

                    <RadioGroup
                      legend="Designation"
                      name="designation"
                      options={DESIGNATION_OPTIONS}
                      value={form.designation}
                      onChange={(value) => updateField("designation", value)}
                      required
                    />

                    {form.designation === "student" ? (
                      <Box variant="highlight" radius="lg" padding="md" className="space-y-5">
                        <div>
                          <Badge className="mb-2">Student Degree Section</Badge>
                          <h3 className="font-display text-lg font-bold text-ink">Academic Details</h3>
                        </div>

                        <Grid cols="2-sm" gap="md">
                          <FormField label="Degree" required error={errors.degree}>
                            {({ id, describedBy, invalid }) => (
                              <select
                                id={id}
                                name="degree"
                                required
                                value={form.degree}
                                onChange={(e) => updateField("degree", e.target.value)}
                                aria-invalid={invalid ? "true" : "false"}
                                aria-describedby={describedBy}
                                className="form-control"
                              >
                                <option value="">Select degree level</option>
                                {STUDENT_DEGREES.map((deg) => (
                                  <option key={deg.value} value={deg.value}>
                                    {deg.label}
                                  </option>
                                ))}
                              </select>
                            )}
                          </FormField>

                          <FormField
                            label="Specialization"
                            hint="Pick a field or enter your own specialization"
                            required
                            error={errors.specialization}
                          >
                            {({ id, describedBy, invalid }) => (
                              <>
                                <input
                                  id={id}
                                  name="specialization"
                                  type="text"
                                  list={specializationListId}
                                  required
                                  value={form.specialization}
                                  onChange={(e) => updateField("specialization", e.target.value)}
                                  aria-invalid={invalid ? "true" : "false"}
                                  aria-describedby={describedBy}
                                  placeholder="e.g. Artificial Intelligence & Data Science"
                                  className="form-control"
                                />
                                <datalist id={specializationListId}>
                                  {SPECIALIZATION_SUGGESTIONS.map((item) => (
                                    <option key={item} value={item} />
                                  ))}
                                </datalist>
                              </>
                            )}
                          </FormField>
                        </Grid>

                        <FormField label="College / University" hint="Optional — helps us welcome visiting campuses">
                          {({ id, describedBy }) => (
                            <input
                              id={id}
                              name="organization"
                              type="text"
                              autoComplete="organization"
                              value={form.organization}
                              onChange={(e) => updateField("organization", e.target.value)}
                              aria-describedby={describedBy}
                              placeholder="e.g. IIIT-Bangalore"
                              className="form-control"
                            />
                          )}
                        </FormField>
                      </Box>
                    ) : (
                      <Box variant="highlight" radius="lg" padding="md" className="space-y-5">
                        <div>
                          <Badge className="mb-2">
                            {form.designation === "academia" ? "Academia Track" : "Industry Track"}
                          </Badge>
                          <h3 className="font-display text-lg font-bold text-ink">
                            {form.designation === "academia" ? "Academic Affiliation" : "Industry Affiliation"}
                          </h3>
                        </div>

                        <Grid cols="2-sm" gap="md">
                          <FormField
                            label={form.designation === "academia" ? "Institution / University" : "Company / Organization"}
                            required
                            error={errors.organization}
                          >
                            {({ id, describedBy, invalid }) => (
                              <input
                                id={id}
                                name="organization"
                                type="text"
                                required
                                autoComplete="organization"
                                value={form.organization}
                                onChange={(e) => updateField("organization", e.target.value)}
                                aria-invalid={invalid ? "true" : "false"}
                                aria-describedby={describedBy}
                                placeholder={
                                  form.designation === "academia" ? "e.g. IISc Bengaluru" : "e.g. Google DeepMind"
                                }
                                className="form-control"
                              />
                            )}
                          </FormField>

                          <FormField
                            label={form.designation === "academia" ? "Academic Role / Title" : "Job Title / Role"}
                            required
                            error={errors.role}
                          >
                            {({ id, describedBy, invalid }) => (
                              <input
                                id={id}
                                name="role"
                                type="text"
                                required
                                autoComplete="organization-title"
                                value={form.role}
                                onChange={(e) => updateField("role", e.target.value)}
                                aria-invalid={invalid ? "true" : "false"}
                                aria-describedby={describedBy}
                                placeholder={
                                  form.designation === "academia" ? "e.g. Assistant Professor" : "e.g. Senior ML Engineer"
                                }
                                className="form-control"
                              />
                            )}
                          </FormField>
                        </Grid>
                      </Box>
                    )}

                    <div className="flex justify-end pt-2">
                      <Button type="submit" enterKeyHint="next" className="w-full sm:w-auto">
                        Continue to Payment (₹{REGISTRATION_FEE}) →
                      </Button>
                    </div>
                  </form>
                </Box>
              ) : null}

              {step === 2 ? (
                <Box variant="glass" radius="2xl" padding="xl">
                  <h2 ref={stepHeadingRef} tabIndex={-1} className="font-display text-2xl font-bold text-ink outline-none">
                    Step 2: Payment &amp; Registration
                  </h2>
                  <p className="mt-1.5 text-sm text-muted">
                    Review your details and complete the ₹{REGISTRATION_FEE} RISE 2027 entry pass payment.
                  </p>

                  <Box variant="highlight" radius="lg" padding="md" className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-display text-lg font-bold text-ink">{form.name}</p>
                      <p className="text-sm text-muted">
                        {form.email} · {form.mobile}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-accent">
                        {form.designation === "student"
                          ? `Student · ${form.degree} · ${form.specialization}`
                          : `${form.designation === "academia" ? "Academia" : "Industry"} · ${form.role} · ${form.organization}`}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block text-xs text-muted">Pass Fee</span>
                      <span className="font-display text-3xl font-extrabold text-ink">₹{REGISTRATION_FEE}</span>
                    </div>
                  </Box>

                  <form ref={formRef} onSubmit={handleCompleteRegistration} className="mt-6 space-y-6" noValidate>
                    <RadioGroup
                      legend="Payment Method"
                      name="paymentMethod"
                      options={PAYMENT_METHODS}
                      value={form.paymentMethod}
                      onChange={(value) => updateField("paymentMethod", value)}
                      required
                    />

                    {form.paymentMethod === "upi" ? (
                      <FormField label="UPI ID" hint="Format: yourname@bank or yourname@upi" required error={errors.upiId}>
                        {({ id, describedBy, invalid }) => (
                          <input
                            id={id}
                            name="upiId"
                            type="text"
                            required
                            autoCorrect="off"
                            autoCapitalize="none"
                            value={form.upiId}
                            onChange={(e) => updateField("upiId", e.target.value)}
                            aria-invalid={invalid ? "true" : "false"}
                            aria-describedby={describedBy}
                            placeholder="alex@okaxis"
                            className="form-control"
                          />
                        )}
                      </FormField>
                    ) : null}

                    {form.paymentMethod === "card" ? (
                      <Box variant="subtle" radius="lg" padding="md" className="space-y-4">
                        <FormField label="Cardholder Name" required error={errors.cardName}>
                          {({ id, describedBy, invalid }) => (
                            <input
                              id={id}
                              name="cardName"
                              type="text"
                              required
                              autoComplete="cc-name"
                              value={form.cardName}
                              onChange={(e) => updateField("cardName", e.target.value)}
                              aria-invalid={invalid ? "true" : "false"}
                              aria-describedby={describedBy}
                              placeholder="Name on card"
                              className="form-control"
                            />
                          )}
                        </FormField>
                        <FormField label="Card Number" required error={errors.cardNumber}>
                          {({ id, describedBy, invalid }) => (
                            <input
                              id={id}
                              name="cardNumber"
                              type="text"
                              inputMode="numeric"
                              required
                              autoComplete="cc-number"
                              value={form.cardNumber}
                              onChange={(e) => updateField("cardNumber", e.target.value)}
                              aria-invalid={invalid ? "true" : "false"}
                              aria-describedby={describedBy}
                              placeholder="4242 4242 4242 4242"
                              className="form-control"
                            />
                          )}
                        </FormField>
                        <Grid cols="2-sm" gap="md">
                          <FormField label="Expiry (MM/YY)" required error={errors.cardExpiry}>
                            {({ id, describedBy, invalid }) => (
                              <input
                                id={id}
                                name="cardExpiry"
                                type="text"
                                inputMode="numeric"
                                required
                                autoComplete="cc-exp"
                                value={form.cardExpiry}
                                onChange={(e) => updateField("cardExpiry", e.target.value)}
                                aria-invalid={invalid ? "true" : "false"}
                                aria-describedby={describedBy}
                                placeholder="08/29"
                                className="form-control"
                              />
                            )}
                          </FormField>
                          <FormField label="CVV" required error={errors.cardCvv}>
                            {({ id, describedBy, invalid }) => (
                              <input
                                id={id}
                                name="cardCvv"
                                type="password"
                                inputMode="numeric"
                                required
                                autoComplete="cc-csc"
                                maxLength={4}
                                value={form.cardCvv}
                                onChange={(e) => updateField("cardCvv", e.target.value)}
                                aria-invalid={invalid ? "true" : "false"}
                                aria-describedby={describedBy}
                                placeholder="123"
                                className="form-control"
                              />
                            )}
                          </FormField>
                        </Grid>
                      </Box>
                    ) : null}

                    {form.paymentMethod === "netbanking" ? (
                      <FormField label="Select Bank" required error={errors.bankName}>
                        {({ id, describedBy, invalid }) => (
                          <select
                            id={id}
                            name="bankName"
                            required
                            value={form.bankName}
                            onChange={(e) => updateField("bankName", e.target.value)}
                            aria-invalid={invalid ? "true" : "false"}
                            aria-describedby={describedBy}
                            className="form-control"
                          >
                            <option value="">Choose your bank</option>
                            <option value="State Bank of India">State Bank of India</option>
                            <option value="HDFC Bank">HDFC Bank</option>
                            <option value="ICICI Bank">ICICI Bank</option>
                            <option value="Axis Bank">Axis Bank</option>
                            <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                          </select>
                        )}
                      </FormField>
                    ) : null}

                    <label
                      htmlFor={paymentConfirmId}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
                    >
                      <input
                        id={paymentConfirmId}
                        name="paymentConfirmed"
                        type="checkbox"
                        checked={form.paymentConfirmed}
                        onChange={(e) => updateField("paymentConfirmed", e.target.checked)}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-600"
                      />
                      <span>
                        <strong className="block font-semibold text-emerald-950">Payment Confirmation</strong>
                        <span className="text-xs text-emerald-800">
                          Keep checked to record payment as confirmed (stored in database for user profile &amp; admin verification).
                        </span>
                      </span>
                    </label>

                    {submitError ? (
                      <div role="status" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                        <p>{submitError}</p>
                        {savedPass ? (
                          <button
                            type="button"
                            onClick={() => switchTab("pass")}
                            className="mt-2 cursor-pointer font-semibold text-rose-950 underline underline-offset-4"
                          >
                            View My Profile &amp; Pass →
                          </button>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
                      <Button variant="secondary" onClick={() => setStep(1)} disabled={submitting}>
                        ← Edit Details
                      </Button>
                      <Button type="submit" disabled={submitting}>
                        {submitting ? "Processing Payment..." : `Pay ₹${REGISTRATION_FEE} & Register`}
                      </Button>
                    </div>
                  </form>
                </Box>
              ) : null}

              {step === 3 && confirmedPass ? (
                <div className="space-y-6">
                  <div ref={stepHeadingRef} tabIndex={-1} className="text-center outline-none">
                    <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-ink">
                      Registration Confirmed!
                    </h2>
                    <p className="mt-2 text-muted">
                      Your RISE 2027 profile is saved locally and in the registration database.
                    </p>
                  </div>
                  <EventPassCard
                    registration={confirmedPass}
                    actions={
                      <Button variant="primary" onClick={() => switchTab("pass")}>
                        Open My Profile &amp; Pass
                      </Button>
                    }
                  />
                </div>
              ) : null}
            </div>
          )}
        </Container>
      </Section>
    </>
  )
}
