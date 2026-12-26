import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import Button from "../ui/Button"
import PassTicket, { isPaid } from "./PassTicket"

const METHOD = { upi: "UPI", card: "Card", netbanking: "Net banking" }

/**
 * A copy of the pass that sits outside the page and only exists on paper. While it is mounted,
 * printing (from the button or the browser menu) prints this and hides everything else.
 */
function PrintablePass({ registration }) {
  useEffect(() => {
    const root = document.documentElement
    root.classList.add("print-pass-only")
    let title = ""
    const before = () => {
      title = document.title
      document.title = `RISE 2027 pass ${registration.registrationId}`
    }
    const after = () => {
      if (title) document.title = title
    }
    window.addEventListener("beforeprint", before)
    window.addEventListener("afterprint", after)
    return () => {
      root.classList.remove("print-pass-only")
      window.removeEventListener("beforeprint", before)
      window.removeEventListener("afterprint", after)
    }
  }, [registration.registrationId])

  return createPortal(
    <div className="pass-print" aria-hidden="true">
      <PassTicket registration={registration} />
      <p className="pass-print-note">Bring this pass and a photo ID to the registration desk.</p>
    </div>,
    document.body,
  )
}

/** The pass with its registration details and actions. */
export default function EventPassCard({ registration, showPrint = true, actions }) {
  const [copied, setCopied] = useState(false)
  const registered = registration.createdAt
    ? new Date(registration.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : ""
  const details = [
    ["Email", registration.email],
    ["Mobile", registration.mobile],
    ["Payment", [METHOD[registration.paymentMethod], registration.paymentRef].filter(Boolean).join(", ") || "Not given"],
    ["Registered on", registered],
  ]

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(registration.registrationId)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard blocked: the ID is on the pass and can be selected.
    }
  }

  return (
    <div className="bg-panel text-left text-ink">
      <PassTicket registration={registration} />
      {isPaid(registration) ? null : (
        <p className="mt-4 rounded-lg bg-[#fff4d1] px-4 py-3 text-ink">
          Your place is saved. The pass changes to paid once the organisers confirm your ₹{registration.amount}.
        </p>
      )}
      <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {details.map(([label, value]) => (
          <div key={label} className="min-w-0 border-t border-rule pt-3">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-0.5 font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        {showPrint ? <Button onClick={() => window.print()}>Print or save as PDF</Button> : null}
        <Button variant="secondary" onClick={copyId}>
          <span aria-live="polite">{copied ? "Copied" : "Copy registration ID"}</span>
        </Button>
        {actions}
      </div>
      {showPrint ? <PrintablePass registration={registration} /> : null}
    </div>
  )
}
