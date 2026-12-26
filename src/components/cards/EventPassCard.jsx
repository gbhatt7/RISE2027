import { EVENT_DATE_LABEL, EVENT_VENUE_LABEL } from "../../config/site"
import Badge from "../ui/Badge"
import Box from "../ui/Box"
import Button from "../ui/Button"
import Grid from "../ui/Grid"

function formatDesignationSummary(registration) {
  if (registration.designation === "student") {
    const parts = ["Student", registration.degree, registration.specialization].filter(Boolean)
    return parts.join(" · ")
  }
  const label = registration.designation === "academia" ? "Academia" : "Industry"
  return [label, registration.role, registration.organization].filter(Boolean).join(" · ")
}

/** Reusable user profile & digital event pass card showing live payment confirmation status. */
export default function EventPassCard({ registration, showPrint = true, actions }) {
  const isConfirmed =
    registration.paymentConfirmed !== undefined
      ? Boolean(registration.paymentConfirmed)
      : registration.paymentStatus === "paid"

  const registeredDate = registration.createdAt
    ? new Date(registration.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : ""

  return (
    <Box variant="modal" radius="2xl" padding="xl" accent="brand" className="text-left">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-5">
        <div>
          {isConfirmed ? (
            <Badge variant="pill" className="mb-2 border-emerald-300 bg-emerald-50 text-emerald-700">
              PAID · PAYMENT CONFIRMED (₹{registration.amount})
            </Badge>
          ) : (
            <Badge variant="pill" className="mb-2 border-amber-300 bg-amber-50 text-amber-800">
              PAYMENT PENDING · NOT CONFIRMED (₹{registration.amount})
            </Badge>
          )}
          <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-ink">{registration.name}</h2>
          <p className="mt-1 text-sm font-medium text-accent">{formatDesignationSummary(registration)}</p>
        </div>
        <div className="rounded-xl border border-rule bg-paper px-4 py-2.5 text-right">
          <span className="block font-mono text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
            Registration ID
          </span>
          <span className="font-mono text-lg font-bold tracking-wide text-ink">{registration.registrationId}</span>
        </div>
      </div>

      <div
        className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
          isConfirmed
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : "border-amber-200 bg-amber-50 text-amber-900"
        }`}
      >
        <span className="font-semibold">
          {isConfirmed ? "✓ Payment Status: Paid & Confirmed" : "⚠ Payment Status: Pending Verification"}
        </span>
        <span className="text-xs">
          {isConfirmed ? "Entry pass active for RISE 2027" : "Awaiting payment confirmation by organizer"}
        </span>
      </div>

      <Grid cols="2-sm" gap="md" className="mt-6 text-sm">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">Email</p>
          <p className="mt-1 break-all font-medium text-ink">{registration.email}</p>
        </div>
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">Mobile</p>
          <p className="mt-1 font-medium text-ink">{registration.mobile}</p>
        </div>
        {registration.designation === "student" ? (
          <>
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">
                Degree & Specialization
              </p>
              <p className="mt-1 font-medium text-ink">
                {registration.degree} — {registration.specialization}
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">
                College / University
              </p>
              <p className="mt-1 font-medium text-ink">{registration.organization || "—"}</p>
            </div>
          </>
        ) : (
          <>
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">Organization</p>
              <p className="mt-1 font-medium text-ink">{registration.organization}</p>
            </div>
            <div>
              <p className="font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">Role / Title</p>
              <p className="mt-1 font-medium text-ink">{registration.role}</p>
            </div>
          </>
        )}
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">Event Schedule</p>
          <p className="mt-1 font-medium text-ink">
            {EVENT_DATE_LABEL} · {EVENT_VENUE_LABEL}
          </p>
        </div>
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">
            Payment Reference
          </p>
          <p className="mt-1 font-medium text-ink">
            {registration.paymentMethod?.toUpperCase()} ({registration.paymentRef})
          </p>
          <p className="mt-0.5 font-mono text-xs text-muted">{registration.transactionId}</p>
        </div>
      </Grid>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-5">
        <p className="text-xs text-muted">Registered on {registeredDate}</p>
        <div className="flex flex-wrap gap-3 print:hidden">
          {showPrint ? (
            <Button variant="secondary" onClick={() => window.print()} className="px-5 py-2 text-sm">
              Print / Save Pass
            </Button>
          ) : null}
          {actions}
        </div>
      </div>
    </Box>
  )
}
