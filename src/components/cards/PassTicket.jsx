import { EVENT_DATE_LONG, EVENT_VENUE_LABEL } from "../../config/site"
import { RiseMark } from "../ui/Icons"

export function isPaid(registration) {
  return registration.paymentConfirmed !== undefined ? Boolean(registration.paymentConfirmed) : registration.paymentStatus === "paid"
}

function affiliation(r) {
  if (r.designation === "student") return [r.degree, r.specialization].filter(Boolean).join(", ")
  return [r.role, r.organization].filter(Boolean).join(", ")
}

const KIND = { student: "Student", academia: "Academia", industry: "Industry" }

/** The entry pass itself: light half for the person, dark half for the desk. Used on screen and in print. */
export default function PassTicket({ registration }) {
  const paid = isPaid(registration)

  return (
    <article className="pass-ticket" aria-label={`Entry pass for ${registration.name}`}>
      <div className="pass-main">
        <div className="pass-brand">
          <RiseMark size={26} />
          <span>RISE 2027</span>
          <span className="pass-host">IIIT-Bangalore Research Open House</span>
        </div>
        <div>
          <p className="pass-name">{registration.name}</p>
          <p className="pass-role">
            {KIND[registration.designation] || "Visitor"}
            {affiliation(registration) ? `, ${affiliation(registration)}` : ""}
          </p>
          {registration.designation === "student" && registration.organization ? <p className="pass-org">{registration.organization}</p> : null}
        </div>
        <dl className="pass-facts">
          <div>
            <dt>Date</dt>
            <dd>{EVENT_DATE_LONG}</dd>
          </div>
          <div>
            <dt>Check-in</dt>
            <dd>From 8:30 am, Main Entrance</dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>{EVENT_VENUE_LABEL}</dd>
          </div>
        </dl>
      </div>
      <div className="pass-stub">
        <p className="pass-stub-title">Entry pass</p>
        <div>
          <p className="pass-label">Registration ID</p>
          <p className="pass-id">{registration.registrationId}</p>
        </div>
        <p className={paid ? "pass-status pass-status-paid" : "pass-status"}>
          {paid ? `Paid, ₹${registration.amount}` : `Payment pending, ₹${registration.amount}`}
        </p>
      </div>
    </article>
  )
}
